import { useState } from 'react'
import { getDisplayName, setDisplayName } from '../lib/identity'
import './CommentForm.css'

export default function CommentForm({ onSubmit }) {
  const [name, setName] = useState(getDisplayName())
  const [content, setContent] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!name.trim()) {
      setError('Add your name so people know who said it.')
      return
    }
    if (!content.trim()) {
      setError('Write something before pinning it up.')
      return
    }

    setSubmitting(true)
    try {
      setDisplayName(name)
      await onSubmit({ authorName: name.trim(), content: content.trim() })
      setContent('')
    } catch (err) {
      setError(err.message || 'Could not post that comment. Try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form className="comment-form" onSubmit={handleSubmit}>
      {error && <p className="comment-form-error">{error}</p>}
      <div className="comment-form-row">
        <input
          className="comment-form-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Your name"
          maxLength={40}
          aria-label="Your name"
        />
      </div>
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Add to the discussion…"
        rows={3}
        maxLength={2000}
        aria-label="Comment"
      />
      <div className="comment-form-actions">
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Pinning…' : 'Post comment'}
        </button>
      </div>
    </form>
  )
}
