import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { createPost } from '../lib/posts'
import { getAuthorId, getDisplayName, setDisplayName } from '../lib/identity'
import TagPicker from '../components/TagPicker'
import PostImage from '../components/PostImage'
import { TAG_OPTIONS, GENRE_OPTIONS } from '../lib/tags'
import { isLikelyUrl } from '../lib/validation'
import './PostForm.css'

export default function NewPost() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [name, setName] = useState(getDisplayName())
  const [tags, setTags] = useState([])
  const [genres, setGenres] = useState([])
  const [imageUrl, setImageUrl] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')

    if (!name.trim()) return setError('Add your name so people know who posted this.')
    if (!title.trim()) return setError('Give the post a title.')
    if (!content.trim()) return setError('Write something before pinning it up.')
    if (imageUrl.trim() && !isLikelyUrl(imageUrl.trim())) {
      return setError('That image link doesn\'t look like a valid http(s) URL.')
    }

    setSubmitting(true)
    try {
      setDisplayName(name)
      const post = await createPost({
        title: title.trim(),
        content: content.trim(),
        authorName: name.trim(),
        authorId: getAuthorId(),
        tags,
        genres,
        imageUrl: imageUrl.trim(),
      })
      navigate(`/post/${post.id}`)
    } catch (err) {
      setError(err.message || 'Could not pin that post. Try again.')
      setSubmitting(false)
    }
  }

  return (
    <div className="container">
      <div className="post-form-card">
        <h1>Pin a new post</h1>
        <form onSubmit={handleSubmit}>
          {error && <p className="post-form-error">{error}</p>}

          <div className="form-field">
            <label htmlFor="name">Your name</label>
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={40}
              placeholder="e.g. Zuko"
            />
          </div>

          <div className="form-field">
            <label htmlFor="title">Title</label>
            <input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={120}
              placeholder="What movie or topic is this about?"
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
              placeholder="Review it, ask about it, rant about it…"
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
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Pinning…' : 'Pin it up'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
