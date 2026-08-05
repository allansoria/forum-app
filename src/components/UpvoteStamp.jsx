import { useState } from 'react'
import './UpvoteStamp.css'

export default function UpvoteStamp({ count, onUpvote }) {
  const [stamping, setStamping] = useState(false)

  function handleClick() {
    setStamping(true)
    onUpvote()
    window.setTimeout(() => setStamping(false), 220)
  }

  return (
    <button
      type="button"
      className={`upvote-stamp ${stamping ? 'is-stamping' : ''}`}
      onClick={handleClick}
      aria-label="Upvote this post"
    >
      <span className="upvote-stamp-mark">APPROVED</span>
      <span className="upvote-stamp-count">{count}</span>
    </button>
  )
}
