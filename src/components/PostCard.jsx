import { Link } from 'react-router-dom'
import LikeDislike from './LikeDislike'
import MovieRating from './MovieRating'
import TagChips from './TagChips'
import PostImage from './PostImage'
import { tagInfo, genreInfo } from '../lib/tags'
import { timeAgo } from '../lib/time'
import './PostCard.css'

export default function PostCard({ post, rotation, onLike, onDislike, onRate, onClickTag, onClickGenre }) {
  return (
    <article className="post-card" style={{ '--tilt': `${rotation}deg` }}>
      <span className="post-card-pin" aria-hidden="true" />
      <div className="post-card-body">
        <Link to={`/post/${post.id}`} className="post-card-title">
          {post.title}
        </Link>
        <TagChips tags={post.tags} lookup={tagInfo} onClickTag={onClickTag} />
        <TagChips tags={post.genres} lookup={genreInfo} onClickTag={onClickGenre} />
        <PostImage src={post.image_url} alt={post.title} size="card" />
        <p className="post-card-excerpt">{post.content}</p>
        <MovieRating
          average={post.ratingAverage}
          count={post.ratingCount}
          myRating={post.myRating}
          onRate={(score) => onRate(post, score)}
        />
        <div className="post-card-meta">
          <span className="post-card-author">{post.author_name}</span>
          <span className="post-card-dot">·</span>
          <span>{timeAgo(post.created_at)}</span>
          <span className="post-card-dot">·</span>
          <Link to={`/post/${post.id}#comments`} className="post-card-comments">
            {post.commentCount} {post.commentCount === 1 ? 'comment' : 'comments'}
          </Link>
        </div>
      </div>
      <LikeDislike
        likeCount={post.likeCount}
        dislikeCount={post.dislikeCount}
        onLike={() => onLike(post)}
        onDislike={() => onDislike(post)}
      />
    </article>
  )
}
