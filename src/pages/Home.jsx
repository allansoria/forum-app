import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import PostCard from '../components/PostCard'
import { fetchPosts, likePost, dislikePost, rateMovie } from '../lib/posts'
import { getAuthorId } from '../lib/identity'
import { TAG_OPTIONS, GENRE_OPTIONS } from '../lib/tags'
import './Home.css'

// Deterministic per-post tilt so cards look pinned, not random-jittery
// on every re-render.
function tiltFor(id) {
  let hash = 0
  for (let i = 0; i < id.length; i++) hash = (hash * 31 + id.charCodeAt(i)) % 1000
  return (hash % 5) - 2 // -2..2 degrees
}

function applyRatingUpdate(post, score) {
  const hadRating = post.myRating > 0
  const newCount = hadRating ? post.ratingCount : post.ratingCount + 1
  const oldSum = post.ratingAverage * post.ratingCount
  const newSum = hadRating ? oldSum - post.myRating + score : oldSum + score
  return { ...post, myRating: score, ratingCount: newCount, ratingAverage: newSum / newCount }
}

export default function Home() {
  const [posts, setPosts] = useState(null)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [activeTag, setActiveTag] = useState(null)
  const [activeGenre, setActiveGenre] = useState(null)
  const [sortBy, setSortBy] = useState('newest') // 'newest' | 'top'
  const authorId = getAuthorId()

  async function load() {
    setError('')
    try {
      const data = await fetchPosts(authorId)
      setPosts(data)
    } catch (err) {
      setError(err.message || 'Could not load the board.')
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Post voting: unlimited clicks, no per-visitor tracking.
  async function handleLike(post) {
    setPosts((current) =>
      current.map((p) => (p.id === post.id ? { ...p, likeCount: p.likeCount + 1 } : p))
    )
    try {
      await likePost(post.id)
    } catch (err) {
      setPosts((current) =>
        current.map((p) => (p.id === post.id ? { ...p, likeCount: p.likeCount - 1 } : p))
      )
      setError(err.message || 'Could not save that.')
    }
  }

  async function handleDislike(post) {
    setPosts((current) =>
      current.map((p) => (p.id === post.id ? { ...p, dislikeCount: p.dislikeCount + 1 } : p))
    )
    try {
      await dislikePost(post.id)
    } catch (err) {
      setPosts((current) =>
        current.map((p) => (p.id === post.id ? { ...p, dislikeCount: p.dislikeCount - 1 } : p))
      )
      setError(err.message || 'Could not save that.')
    }
  }

  // Movie rating: one score per visitor, upserted.
  async function handleRate(post, score) {
    const previous = posts
    setPosts((current) =>
      current.map((p) => (p.id === post.id ? applyRatingUpdate(p, score) : p))
    )
    try {
      await rateMovie(post.id, authorId, score)
    } catch (err) {
      setPosts(previous)
      setError(err.message || 'Could not save your rating.')
    }
  }

  const trimmedQuery = query.trim().toLowerCase()
  const availableTags = posts
    ? TAG_OPTIONS.filter((tag) => posts.some((post) => post.tags?.includes(tag.value)))
    : []
  const availableGenres = posts
    ? GENRE_OPTIONS.filter((genre) => posts.some((post) => post.genres?.includes(genre.value)))
    : []

  const filteredPosts = posts
    ? posts.filter((post) => {
        const matchesQuery =
          !trimmedQuery ||
          post.title.toLowerCase().includes(trimmedQuery) ||
          post.content.toLowerCase().includes(trimmedQuery) ||
          post.author_name.toLowerCase().includes(trimmedQuery)
        const matchesTag = !activeTag || post.tags?.includes(activeTag)
        const matchesGenre = !activeGenre || post.genres?.includes(activeGenre)
        return matchesQuery && matchesTag && matchesGenre
      })
    : posts

  // fetchPosts already returns newest-first, so "newest" is a no-op sort;
  // "top" ranks by net score (likes minus dislikes), falling back to
  // recency on ties.
  const sortedPosts = filteredPosts
    ? sortBy === 'top'
      ? [...filteredPosts].sort(
          (a, b) =>
            b.likeCount - b.dislikeCount - (a.likeCount - a.dislikeCount) ||
            new Date(b.created_at) - new Date(a.created_at)
        )
      : filteredPosts
    : filteredPosts

  const isFiltering = Boolean(trimmedQuery || activeTag || activeGenre)

  function clearFilters() {
    setQuery('')
    setActiveTag(null)
    setActiveGenre(null)
  }

  return (
    <div className="container home">
      <div className="home-header">
        <div>
          <h1>The Reel Board</h1>
          <p className="home-subtitle">Reviews, rants, and recs — pin one up.</p>
        </div>
      </div>

      {posts && posts.length > 0 && (
        <div className="home-search">
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search posts by title, content, or author…"
            aria-label="Search posts"
            className="home-search-input"
          />
          <div className="home-sort" role="group" aria-label="Sort posts">
            <button
              type="button"
              className={`home-sort-btn ${sortBy === 'newest' ? 'is-active' : ''}`}
              onClick={() => setSortBy('newest')}
              aria-pressed={sortBy === 'newest'}
            >
              Newest
            </button>
            <button
              type="button"
              className={`home-sort-btn ${sortBy === 'top' ? 'is-active' : ''}`}
              onClick={() => setSortBy('top')}
              aria-pressed={sortBy === 'top'}
            >
              Top
            </button>
          </div>
          {isFiltering && (
            <span className="home-search-count">
              {filteredPosts.length} {filteredPosts.length === 1 ? 'result' : 'results'}
            </span>
          )}
        </div>
      )}

      {availableTags.length > 0 && (
        <div className="home-tag-filter" role="group" aria-label="Filter by post type">
          <span className="home-filter-label">Type</span>
          <button
            type="button"
            className={`home-tag-filter-chip ${!activeTag ? 'is-active' : ''}`}
            onClick={() => setActiveTag(null)}
          >
            All
          </button>
          {availableTags.map((tag) => (
            <button
              key={tag.value}
              type="button"
              className={`home-tag-filter-chip ${activeTag === tag.value ? 'is-active' : ''}`}
              style={{ '--tag-color': tag.color }}
              onClick={() => setActiveTag(activeTag === tag.value ? null : tag.value)}
              aria-pressed={activeTag === tag.value}
            >
              {tag.label}
            </button>
          ))}
        </div>
      )}

      {availableGenres.length > 0 && (
        <div className="home-tag-filter" role="group" aria-label="Filter by genre">
          <span className="home-filter-label">Genre</span>
          <button
            type="button"
            className={`home-tag-filter-chip ${!activeGenre ? 'is-active' : ''}`}
            onClick={() => setActiveGenre(null)}
          >
            All
          </button>
          {availableGenres.map((genre) => (
            <button
              key={genre.value}
              type="button"
              className={`home-tag-filter-chip ${activeGenre === genre.value ? 'is-active' : ''}`}
              style={{ '--tag-color': genre.color }}
              onClick={() => setActiveGenre(activeGenre === genre.value ? null : genre.value)}
              aria-pressed={activeGenre === genre.value}
            >
              {genre.label}
            </button>
          ))}
        </div>
      )}

      {error && <p className="home-error">{error}</p>}

      {posts === null && !error && <p className="home-loading">Loading the board…</p>}

      {posts && posts.length === 0 && (
        <div className="home-empty">
          <p>The board is empty.</p>
          <Link to="/new" className="btn btn-primary">
            Pin the first post
          </Link>
        </div>
      )}

      {posts && posts.length > 0 && filteredPosts.length === 0 && (
        <div className="home-empty">
          <p>{trimmedQuery ? `Nothing matches "${query.trim()}".` : 'Nothing pinned under that filter.'}</p>
          <button type="button" className="btn" onClick={clearFilters}>
            Clear filters
          </button>
        </div>
      )}

      {sortedPosts && sortedPosts.length > 0 && (
        <div className="home-feed">
          {sortedPosts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              rotation={tiltFor(post.id)}
              onLike={handleLike}
              onDislike={handleDislike}
              onRate={handleRate}
              onClickTag={(tag) => setActiveTag(tag)}
              onClickGenre={(genre) => setActiveGenre(genre)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
