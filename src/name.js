/** Whoever is watching. Typed on the first page, kept on their own device. */
const MAX = 24

export function cleanName (raw) {
  const tidy = String(raw ?? '').replace(/[\p{Cc}\s]+/gu, ' ').trim()
  return [...tidy].slice(0, MAX).join('').trim()
}
