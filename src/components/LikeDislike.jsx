import { useState } from 'react'
import './LikeDislike.css'

function Stamp({ variant, mark, count, onClick, ariaLabel }) {
  const [stamping, setStamping] = useState(false)

  function handleClick() {
    setStamping(true)
    onClick()
    window.setTimeout(() => setStamping(false), 220)
  }

  return (
    <button
      type="button"
      className={`like-btn like-btn-${variant} ${stamping ? 'is-stamping' : ''}`}
      onClick={handleClick}
      aria-label={ariaLabel}
    >
      <span className="like-btn-mark">{mark}</span>
      <span className="like-btn-count">{count}</span>
    </button>
  )
}

export default function LikeDislike({ likeCount, dislikeCount, onLike, onDislike }) {
  return (
    <div className="like-dislike" role="group" aria-label="Like or dislike this post">
      <Stamp
        variant="like"
        mark="LIKED IT"
        count={likeCount}
        onClick={onLike}
        ariaLabel="Like this movie"
      />
      <Stamp
        variant="dislike"
        mark="PASS"
        count={dislikeCount}
        onClick={onDislike}
        ariaLabel="Dislike this movie"
      />
    </div>
  )
}
