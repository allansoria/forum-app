import { getAuthorId } from '../lib/identity'
import { timeAgo } from '../lib/time'
import './CommentList.css'

export default function CommentList({ comments, onDelete }) {
  const myId = getAuthorId()

  if (!comments.length) {
    return (
      <p className="comment-empty">
        No comments yet — be the first to say something.
      </p>
    )
  }

  return (
    <ul className="comment-list">
      {comments.map((comment) => (
        <li key={comment.id} className="comment-item">
          <div className="comment-item-header">
            <span className="comment-item-author">{comment.author_name}</span>
            <span className="post-card-dot">·</span>
            <span className="comment-item-time">{timeAgo(comment.created_at)}</span>
            {comment.author_id === myId && (
              <button
                type="button"
                className="btn btn-quiet comment-item-delete"
                onClick={() => onDelete(comment.id)}
              >
                Delete
              </button>
            )}
          </div>
          <p className="comment-item-content">{comment.content}</p>
        </li>
      ))}
    </ul>
  )
}
