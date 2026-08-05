// Light validation only — this can't guarantee the URL actually points
// to an image, just that it's a plausible http(s) link. The <img> tag's
// own onError handling covers the rest (see PostImage.jsx).
export function isLikelyUrl(value) {
  if (!value) return false
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}
