import { paletteAt } from '../../src/core/palette.js'
import { beatAt } from '../../src/core/beats.js'

export function envAt (t, overrides = {}) {
  const w = overrides.w ?? 390
  const h = overrides.h ?? 844
  return {
    t, w, h,
    p: paletteAt(t),
    beat: beatAt(t),
    reduced: false,
    horizonY: h * 0.46,
    frame: { x: w * 0.06, y: h * 0.10, w: w * 0.88, h: h * 0.52 },
    ...overrides
  }
}
