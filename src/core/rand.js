// Deterministic pseudo-randomness. Particles are indexed, never accumulated,
// so the whole film scrubs backwards exactly.

/** Classic mulberry32: small, fast, good enough for scenery. */
export function mulberry32 (seed) {
  let a = seed >>> 0
  return function () {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Stable value in [0,1) for a given (index, salt). Same args, same answer. */
export function seededAt (index, salt) {
  let h = (index | 0) * 0x27d4eb2d
  h = (h ^ ((salt | 0) * 0x165667b1)) >>> 0
  h = Math.imul(h ^ (h >>> 13), 0x85ebca6b) >>> 0
  h = Math.imul(h ^ (h >>> 16), 0xc2b2ae35) >>> 0
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}
