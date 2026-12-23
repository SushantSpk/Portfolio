// Only absolute http(s) links count as real destinations. Placeholders such as "#contact"
// or empty strings are treated as missing so the page never shows a link that goes nowhere.
export function isExternalUrl(value) {
  return /^https?:\/\/\S+$/i.test(String(value ?? '').trim())
}

// Images may also be served from this site (paths starting with "/").
export function isImageUrl(value) {
  const url = String(value ?? '').trim()
  return isExternalUrl(url) || /^\/[^/]/.test(url)
}

export function initialsOf(name) {
  return String(name ?? '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('')
}
