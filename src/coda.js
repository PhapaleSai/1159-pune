/**
 * After the wish. Nobody asks for a tap here: it is five past twelve, and the
 * film takes them once round Pune and sees him home. Scenes run on the clock, one after another, and the
 * last one stays under the closing page.
 */
const clamp01 = (x) => Math.max(0, Math.min(1, x))

export const CODA = [
  { scene: 'hill', secs: 7, tune: 'finale', cam: [1.00, 0.50, 0.50, 1.05, 0.50, 0.53] },
  { scene: 'fcroad', secs: 20, tune: 'ride', cam: [1.00, 0.50, 0.55, 1.06, 0.50, 0.58] },
  { scene: 'tea', secs: 20, tune: 'cafe', cam: [1.00, 0.50, 0.50, 1.04, 0.52, 0.49] },
  { scene: 'drop', secs: 11, tune: 'cafe', cam: [1.00, 0.50, 0.50, 1.05, 0.52, 0.55] },
  { scene: 'scold', secs: 32, tune: [[0, 'angry'], [0.33, 'sad'], [0.46, 'comic'], [0.68, 'joy']], cam: [1.00, 0.50, 0.50, 1.08, 0.54, 0.54] },
  { scene: 'family', secs: 20, tune: 'joy', cam: [1.00, 0.50, 0.50, 1.04, 0.50, 0.52] },
  { scene: 'room', secs: 11, tune: 'night', cam: [1.00, 0.50, 0.50, 1.10, 0.44, 0.56] },
  { scene: 'comedy', secs: 11, tune: 'comic', cam: [1.00, 0.50, 0.50, 1.07, 0.48, 0.52] },
  { scene: 'sleep', secs: 12, tune: 'lullaby', cam: [1.04, 0.48, 0.52, 1.14, 0.42, 0.56] }
]
export const CODA_S = CODA.reduce((a, c) => a + c.secs, 0)
const FOG_S = 0.8

/** Where the coda is, `t` seconds in; null before it has begun. */
export function codaAt (t) {
  if (!(t >= 0)) return null
  let i = 0
  let from = 0
  while (i < CODA.length - 1 && t >= from + CODA[i].secs) from += CODA[i++].secs
  const c = CODA[i]
  const into = Math.min(t - from, c.secs)
  const q = clamp01(into / c.secs)
  // the same fog as every other change of place; none before the first
  // (they are already there) and none after the last (the page takes over)
  const fog = Math.max(i ? 1 - into / FOG_S : 0, i < CODA.length - 1 ? 1 - (c.secs - into) / FOG_S : 0, 0)
  const [s0, x0, y0, s1, x1, y1] = c.cam
  // a scene that changes its mind changes its tune: [[from, name], ...]
  const tune = Array.isArray(c.tune) ? c.tune.findLast(([from]) => q >= from - 1e-9)[1] : c.tune
  return { scene: c.scene, tune, i, q, fog, cam: { scale: s0 + (s1 - s0) * q, x: x0 + (x1 - x0) * q, y: y0 + (y1 - y0) * q } }
}
