import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import LikeDislike from '../components/LikeDislike'
import MovieRating from '../components/MovieRating'
import TagChips from '../components/TagChips'
import PostImage from '../components/PostImage'
import CommentList from '../components/CommentList'
import CommentForm from '../components/CommentForm'
import {
  fetchPost,
  fetchComments,
  likePost,
  dislikePost,
  rateMovie,
  deletePost,
  createComment,
  deleteComment,
} from '../lib/posts'
import { getAuthorId } from '../lib/identity'
import { tagInfo, genreInfo } from '../lib/tags'
import { timeAgo } from '../lib/time'
import './PostDetail.css'

function applyRatingUpdate(post, score) {
  const hadRating = post.myRating > 0
  const newCount = hadRating ? post.ratingCount : post.ratingCount + 1
  const oldSum = post.ratingAverage * post.ratingCount
  const newSum = hadRating ? oldSum - post.myRating + score : oldSum + score
  return { ...post, myRating: score, ratingCount: newCount, ratingAverage: newSum / newCount }
}

export default function PostDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const authorId = getAuthorId()

  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [error, setError] = useState('')
  const [deleting, setDeleting] = useState(false)

  async function load() {
    setError('')
    try {
      const [postData, commentData] = await Promise.all([
        fetchPost(id, authorId),
        fetchComments(id),
      ])
      setPost(postData)
      setComments(commentData)
    } catch (err) {
      setError(err.message || 'Could not find that post.')
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  useEffect(() => {
    if (post && window.location.hash === '#comments') {
      document.getElementById('comments')?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [post])

  // Post voting: unlimited clicks, no per-visitor tracking.
  async function handleLike() {
    setPost((p) => ({ ...p, likeCount: p.likeCount + 1 }))
    try {
      await likePost(post.id)
    } catch (err) {
      setPost((p) => ({ ...p, likeCount: p.likeCount - 1 }))
      setError(err.message || 'Could not save that.')
    }
  }

  async function handleDislike() {
    setPost((p) => ({ ...p, dislikeCount: p.dislikeCount + 1 }))
    try {
      await dislikePost(post.id)
    } catch (err) {
      setPost((p) => ({ ...p, dislikeCount: p.dislikeCount - 1 }))
      setError(err.message || 'Could not save that.')
    }
  }

  // Movie rating: one score per visitor, upserted.
  async function handleRate(score) {
    const previous = post
    setPost((p) => applyRatingUpdate(p, score))
    try {
      await rateMovie(post.id, authorId, score)
    } catch (err) {
      setPost(previous)
      setError(err.message || 'Could not save your rating.')
    }
  }

  async function handleDeletePost() {
    if (!window.confirm('Take this post down? Comments go with it.')) return
    setDeleting(true)
    try {
      await deletePost(post.id)
      navigate('/')
    } catch (err) {
      setError(err.message || 'Could not delete that post.')
      setDeleting(false)
    }
  }

  async function handleAddComment({ authorName, content }) {
    const comment = await createComment({
      postId: post.id,
      content,
      authorName,
      authorId,
    })
    setComments((current) => [...current, comment])
  }

  async function handleDeleteComment(commentId) {
    if (!window.confirm('Delete this comment?')) return
    const previous = comments
    setComments((current) => current.filter((c) => c.id !== commentId))
    try {
      await deleteComment(commentId)
    } catch (err) {
      setComments(previous)
      setError(err.message || 'Could not delete that comment.')
    }
  }

  if (error && !post) {
    return (
      <div className="container">
        <p className="post-detail-error">{error}</p>
        <Link to="/" className="btn">
          Back to the board
        </Link>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="container">
        <p className="home-loading">Loading…</p>
      </div>
    )
  }

  const isOwner = post.author_id === authorId

  return (
    <div className="container post-detail">
      <Link to="/" className="post-detail-back">
        ← Back to the board
      </Link>

      {error && <p className="post-detail-error">{error}</p>}

      <article className="post-detail-card">
        <div className="post-detail-header">
          <div>
            <h1>{post.title}</h1>
            <TagChips tags={post.tags} lookup={tagInfo} />
            <TagChips tags={post.genres} lookup={genreInfo} />
            <div className="post-detail-meta">
              <span className="post-card-author">{post.author_name}</span>
              <span className="post-card-dot">·</span>
              <span>{timeAgo(post.created_at)}</span>
              {post.updated_at !== post.created_at && (
                <>
                  <span className="post-card-dot">·</span>
                  <span>edited</span>
                </>
              )}
            </div>
          </div>
          <LikeDislike
            likeCount={post.likeCount}
            dislikeCount={post.dislikeCount}
            onLike={handleLike}
            onDislike={handleDislike}
          />
        </div>

        <PostImage src={post.image_url} alt={post.title} size="detail" />

        <p className="post-detail-content">{post.content}</p>

        <div className="post-detail-rating">
          <span className="post-detail-rating-label">Rate this movie</span>
          <MovieRating
            average={post.ratingAverage}
            count={post.ratingCount}
            myRating={post.myRating}
            onRate={handleRate}
          />
        </div>

        {isOwner && (
          <div className="post-detail-owner-actions">
            <Link to={`/post/${post.id}/edit`} className="btn">
              Edit
            </Link>
            <button
              type="button"
              className="btn btn-danger"
              onClick={handleDeletePost}
              disabled={deleting}
            >
              {deleting ? 'Deleting…' : 'Delete'}
            </button>
          </div>
        )}
      </article>

      <section id="comments" className="post-detail-comments">
        <h2>
          {comments.length} {comments.length === 1 ? 'Comment' : 'Comments'}
        </h2>
        <CommentList comments={comments} onDelete={handleDeleteComment} />
        <CommentForm onSubmit={handleAddComment} />
      </section>
    </div>
  )
}
