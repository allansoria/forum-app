import { useState } from 'react'
import { Link } from 'react-router-dom'
import { getDisplayName, setDisplayName } from '../lib/identity'
import './Navbar.css'

export default function Navbar() {
  const [name, setNameState] = useState(getDisplayName())
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(name)

  function saveName(e) {
    e.preventDefault()
    const trimmed = draft.trim()
    if (!trimmed) return
    setDisplayName(trimmed)
    setNameState(trimmed)
    setEditing(false)
  }

  return (
    <header className="navbar">
      <div className="navbar-inner container">
        <Link to="/" className="navbar-brand">
          <span className="navbar-pin" aria-hidden="true" />
          The Reel Board
        </Link>

        <div className="navbar-actions">
          {editing ? (
            <form className="navbar-name-form" onSubmit={saveName}>
              <input
                autoFocus
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Your name"
                maxLength={40}
                aria-label="Your display name"
              />
              <button type="submit" className="btn btn-quiet navbar-name-save">
                Save
              </button>
            </form>
          ) : (
            <button
              type="button"
              className="btn btn-quiet navbar-name-badge"
              onClick={() => {
                setDraft(name)
                setEditing(true)
              }}
            >
              {name ? (
                <>
                  Posting as <strong>{name}</strong>
                </>
              ) : (
                'Set your name'
              )}
            </button>
          )}

          <Link to="/new" className="btn btn-primary navbar-new">
            + New Post
          </Link>
        </div>
      </div>
    </header>
  )
}
