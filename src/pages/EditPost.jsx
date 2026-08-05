import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { fetchPost, updatePost } from '../lib/posts'
import { getAuthorId } from '../lib/identity'
import TagPicker from '../components/TagPicker'
import PostImage from '../components/PostImage'
import { TAG_OPTIONS, GENRE_OPTIONS } from '../lib/tags'
import { isLikelyUrl } from '../lib/validation'
import './PostForm.css'

export default function EditPost() {
  const { id } = useParams()
  const navigate = useNavigate()
  const authorId = getAuthorId()

  const [post, setPost] = useState(null)
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tags, setTags] = useState([])
  const [genres, setGenres] = useState([])
  const [imageUrl, setImageUrl] = useState('')
  const [error, setError] = useState('')
  const [loadError, setLoadError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchPost(id)
      .then((data) => {
        setPost(data)
        setTitle(data.title)
        setContent(data.content)
        setTags(data.tags || [])
        setGenres(data.genres || [])
        setImageUrl(data.image_url || '')
      })
      .catch((err) => setLoadError(err.message || 'Could not find that post.'))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (!title.trim()) return setError('Give the post a title.')
    if (!content.trim()) return setError('The post needs some content.')
    if (imageUrl.trim() && !isLikelyUrl(imageUrl.trim())) {
      return setError('That image link doesn\'t look like a valid http(s) URL.')
    }

    setSubmitting(true)
    try {
      await updatePost(id, {
        title: title.trim(),
        content: content.trim(),
        tags,
        genres,
        imageUrl: imageUrl.trim(),
      })
      navigate(`/post/${id}`)
    } catch (err) {
      setError(err.message || 'Could not save your changes.')
      setSubmitting(false)
    }
  }

  if (loadError) {
    return (
      <div className="container">
        <div className="post-form-card">
          <p className="post-form-error">{loadError}</p>
          <Link to="/" className="btn">
            Back to the board
          </Link>
        </div>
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

  if (post.author_id !== authorId) {
    return (
      <div className="container">
        <div className="post-form-card">
          <h1>Not your post</h1>
          <p>You can only edit posts made from this browser.</p>
          <Link to={`/post/${id}`} className="btn">
            Back to post
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <div className="post-form-card">
        <h1>Edit post</h1>
        <form onSubmit={handleSubmit}>
          {error && <p className="post-form-error">{error}</p>}

          <div className="form-field">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
            />
          </div>

          <div className="form-field">
            <label htmlFor="content">Post</label>
            <textarea
              id="content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={8}
              maxLength={5000}
            />
          </div>

          <div className="form-field">
            <label htmlFor="imageUrl">Image URL (optional)</label>
            <input
              id="imageUrl"
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/poster.jpg"
            />
            <PostImage src={isLikelyUrl(imageUrl.trim()) ? imageUrl.trim() : ''} alt="Preview" size="card" />
          </div>

          <div className="form-field">
            <label>Post type (optional)</label>
            <TagPicker options={TAG_OPTIONS} value={tags} onChange={setTags} />
          </div>

          <div className="form-field">
            <label>Genre (optional)</label>
            <TagPicker options={GENRE_OPTIONS} value={genres} onChange={setGenres} />
          </div>

          <div className="post-form-actions">
            <Link to={`/post/${id}`} className="btn btn-quiet">
              Cancel
            </Link>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
