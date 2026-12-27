/** Popcorn that has popped: each one a different clump, buttery in the folds, a bit of husk left on. */
import { seededAt } from '../core/rand.js'

/** One piece, about `r` across its half. `lit` turns [r,g,b] into the colour the room makes it. */
export function drawPopcorn (ctx, x, y, r, seed, lit) {
  const turn = seededAt(seed, 601) * Math.PI * 2
  const lobe = (c, a, d, k) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x + Math.cos(turn + a) * r * d, y + Math.sin(turn + a) * r * d * 0.86, r * k, 0, Math.PI * 2); ctx.fill() }
  const n = 4 + Math.floor(seededAt(seed, 602) * 2)
  for (let i = 0; i < n; i++) lobe(lit([214, 164, 86]), i / n * Math.PI * 2, 0.60, 0.50 + 0.12 * seededAt(seed * 7 + i, 603))        // the shaded edge
  for (let i = 0; i < n; i++) lobe(lit(i % 2 ? [255, 250, 230] : [255, 240, 196]), i / n * Math.PI * 2, 0.50, 0.42 + 0.14 * seededAt(seed * 7 + i, 603))
  lobe(lit([250, 212, 122]), 0.6, 0.12, 0.26)
  lobe(lit([150, 84, 36]), 2.4, 0.16, 0.13)
}

/** A red and white striped tub, `s` across the top, its mouth at y. Heaped, unless it has been emptied. */
export function tub (ctx, x, y, s, lit, full = true) {
  if (full) {
    for (let row = 0; row < 4; row++) {
      const n = 7 - row * (row > 1 ? 2 : 1)
      for (let i = 0; i < n; i++) {
        const j = row * 10 + i
        drawPopcorn(ctx, x + s * (((i + 0.5) / n - 0.5) * (0.98 - row * 0.20) + (seededAt(j, 611) - 0.5) * 0.05), y - s * (0.02 + row * 0.115 + 0.04 * seededAt(j, 612)), s * 0.105, j, lit)
      }
    }
  }
  const top = s * 0.50
  const foot = s * 0.36
  const deep = s * 0.74
  const n = 7
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = lit(i % 2 ? [255, 248, 236] : [214, 40, 46])
    const [a, b] = [i / n * 2 - 1, (i + 1) / n * 2 - 1]
    ctx.beginPath(); ctx.moveTo(x + a * top, y); ctx.lineTo(x + b * top + 0.4, y); ctx.lineTo(x + b * foot + 0.4, y + deep); ctx.lineTo(x + a * foot, y + deep); ctx.closePath(); ctx.fill()
    ctx.beginPath(); ctx.arc(x + (a + b) / 2 * top, y, top / n, Math.PI, 0); ctx.fill()              // the scalloped lip
  }
  ctx.fillStyle = lit([255, 214, 84])
  ctx.fillRect(x - s * 0.36, y + s * 0.24, s * 0.72, s * 0.22)
  ctx.fillStyle = lit([176, 28, 36])
  ctx.font = `800 ${s * 0.145}px system-ui, sans-serif`
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText('POPCORN', x, y + s * 0.355)
}
