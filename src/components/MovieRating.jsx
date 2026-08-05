import { useState } from 'react'
import './MovieRating.css'

export default function MovieRating({ average, count, myRating, onRate }) {
  const [hovered, setHovered] = useState(0)
  const displayValue = hovered || myRating || 0

  return (
    <div className="movie-rating">
      <div
        className="movie-rating-stars"
        role="radiogroup"
        aria-label="Rate this movie, 1 to 5 stars"
        onMouseLeave={() => setHovered(0)}
      >
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            className={`movie-rating-star ${n <= displayValue ? 'is-filled' : ''}`}
            onMouseEnter={() => setHovered(n)}
            onClick={() => onRate(n)}
            role="radio"
            aria-checked={myRating === n}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
          >
            ★
          </button>
        ))}
      </div>
      <p className="movie-rating-summary">
        {count > 0 ? (
          <>
            <strong>{average.toFixed(1)}</strong> / 5 · {count} {count === 1 ? 'rating' : 'ratings'}
          </>
        ) : (
          <span>No ratings yet</span>
        )}
        {myRating > 0 && <span className="movie-rating-mine"> · you rated it {myRating}★</span>}
      </p>
    </div>
  )
}
