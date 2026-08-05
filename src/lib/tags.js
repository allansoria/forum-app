// Two independent, fixed vocabularies rather than free-form tagging,
// so the board doesn't fill up with near-duplicate tags. A post can
// carry any number from each — they're separate axes, not one list.
//
// Colors are kept dark/saturated enough to stay readable both as text
// on the cream paper background and as a filled chip with white text
// on the tan corkboard background — lighter tones (the old mustard,
// slate gray) looked washed out in both places.

export const TAG_OPTIONS = [
  { value: 'general', label: 'General', color: '#52525b' },
  { value: 'question', label: 'Question', color: '#1e3a5f' },
  { value: 'showcase', label: 'Showcase', color: '#8a5a08' },
  { value: 'discussion', label: 'Discussion', color: '#6b4423' },
  { value: 'announcement', label: 'Announcement', color: '#a02d23' },
]

export const GENRE_OPTIONS = [
  { value: 'action', label: 'Action', color: '#a02d23' },
  { value: 'comedy', label: 'Comedy', color: '#9a3412' },
  { value: 'horror', label: 'Horror', color: '#5c1a1a' },
  { value: 'drama', label: 'Drama', color: '#1e3a5f' },
  { value: 'sci-fi', label: 'Sci-Fi', color: '#155e63' },
  { value: 'thriller', label: 'Thriller', color: '#4c1d95' },
  { value: 'animation', label: 'Animation', color: '#14532d' },
  { value: 'documentary', label: 'Documentary', color: '#52525b' },
]

function makeLookup(options) {
  const map = Object.fromEntries(options.map((t) => [t.value, t]))
  return (value) => map[value] || { value, label: value, color: '#52525b' }
}

export const tagInfo = makeLookup(TAG_OPTIONS)
export const genreInfo = makeLookup(GENRE_OPTIONS)
