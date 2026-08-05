import { v4 as uuidv4 } from 'uuid'

const ID_KEY = 'corkboard_author_id'
const NAME_KEY = 'corkboard_display_name'

// Every browser gets a stable random id the first time it visits.
// This is how we know "you wrote this post" well enough to show
// edit/delete controls and stop double-upvoting — it is NOT real
// auth (someone could clear storage and lose/duplicate identity).
export function getAuthorId() {
  let id = localStorage.getItem(ID_KEY)
  if (!id) {
    id = uuidv4()
    localStorage.setItem(ID_KEY, id)
  }
  return id
}

export function getDisplayName() {
  return localStorage.getItem(NAME_KEY) || ''
}

export function setDisplayName(name) {
  localStorage.setItem(NAME_KEY, name.trim())
}

export function hasDisplayName() {
  return Boolean(getDisplayName())
}
