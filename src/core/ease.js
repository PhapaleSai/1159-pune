// Pure scalar helpers. Everything in the film is a function of t; these are the
// primitives that make that cheap.

export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x)

export const lerp = (a, b, u) => a + (b - a) * u

/** Clamped 0->1 progress of `x` between two edges, with smooth ends. */
export function smoothstep (edge0, edge1, x) {
  const u = clamp01((x - edge0) / (edge1 - edge0))
  return u * u * (3 - 2 * u)
}

/** Clamped linear 0->1 progress of `t` within [t0, t1]. */
export function range (t, t0, t1) {
  if (t1 === t0) return t >= t1 ? 1 : 0
  return clamp01((t - t0) / (t1 - t0))
}
