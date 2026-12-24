export function prefersReducedMotion (win = window) {
  return !!(win.matchMedia && win.matchMedia('(prefers-reduced-motion: reduce)').matches)
}
