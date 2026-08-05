import { useState } from 'react'
import './PostImage.css'

export default function PostImage({ src, alt, size = 'detail' }) {
  const [failed, setFailed] = useState(false)

  if (!src || failed) return null

  return (
    <img
      className={`post-image post-image-${size}`}
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  )
}
