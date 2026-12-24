// The camera. Without it the film is one static view with things changing in
// it -- a scrolling background, not a short film. These are the shots.
//
// Focus points are fractions of the viewport. The window across the street sits
// at roughly (0.46, 0.49): building 1 of layers/city.js, third column, second
// row. Keep these in step if that geometry moves.
import { lerp, smoothstep } from './core/ease.js'

const GAG_X = 0.46
const GAG_Y = 0.49

export const SHOTS = [
  { t: 0.00, scale: 1.00, x: 0.50, y: 0.50 },   // establishing: the whole window
  { t: 0.14, scale: 1.05, x: 0.50, y: 0.50 },   // a slow, almost unnoticed push
  { t: 0.26, scale: 1.12, x: 0.48, y: 0.50 },
  { t: 0.31, scale: 1.80, x: GAG_X, y: GAG_Y }, // in on his window
  { t: 0.42, scale: 1.92, x: GAG_X, y: GAG_Y }, // tighter as he reaches out
  { t: 0.46, scale: 2.10, x: GAG_X, y: GAG_Y + 0.01 }, // the anar goes off
  { t: 0.52, scale: 1.86, x: GAG_X, y: GAG_Y },
  { t: 0.58, scale: 1.10, x: 0.50, y: 0.50 },   // back out, and the quiet lands
  { t: 0.72, scale: 1.04, x: 0.52, y: 0.49 },
  { t: 0.86, scale: 1.14, x: 0.50, y: 0.47 },   // lean in for the last ten
  { t: 0.93, scale: 1.02, x: 0.50, y: 0.40 },   // and tilt up to the sky
  { t: 1.00, scale: 1.06, x: 0.50, y: 0.41 }
]

/** Pure function of t. Eased between shots, so moves start and stop softly. */
export function cameraAt (t) {
  if (t <= 0) return { ...SHOTS[0] }
  const last = SHOTS[SHOTS.length - 1]
  if (t >= 1) return { ...last }
  let i = 0
  while (i < SHOTS.length - 1 && SHOTS[i + 1].t <= t) i++
  const a = SHOTS[i], b = SHOTS[i + 1]
  const u = smoothstep(a.t, b.t, t)
  return {
    t,
    scale: lerp(a.scale, b.scale, u),
    x: lerp(a.x, b.x, u),
    y: lerp(a.y, b.y, u)
  }
}
