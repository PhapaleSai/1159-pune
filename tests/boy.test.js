import { test, expect } from 'vitest'
import { drawBoy } from '../src/layers/boy.js'
import { fakeCtx } from './helpers/fakeCtx.js'

test('he can walk, and the walk is a walk', () => {
  // Two legs that swap over, not a figure sliding across the floor with
  // its feet together. The test is that the gap between his feet opens
  // and closes as the stride goes round, and that both extremes happen.
  const feet = (phase) => {
    const ctx = fakeCtx()
    drawBoy(ctx, { x: 200, y: 400, h: 160, pose: 'walk', phase, clock: 0, reduced: false })
    const low = ctx.pathPoints.filter(([, py]) => py > 400 - 160 * 0.10)
    const xs = low.map(([px]) => px)
    return Math.max(...xs) - Math.min(...xs)
  }
  const spreads = [0, 0.25, 0.5, 0.75].map(feet)
  expect(Math.max(...spreads)).toBeGreaterThan(Math.min(...spreads) * 1.5)
  // and mid-stride the feet are genuinely apart, not a wobble
  expect(Math.max(...spreads)).toBeGreaterThan(160 * 0.18)
})

test('a walking boy is drawn with nothing non-finite in him', () => {
  for (const phase of [0, 0.3, 0.61, 0.99]) {
    const ctx = fakeCtx()
    drawBoy(ctx, { x: 200, y: 400, h: 160, pose: 'walk', phase, clock: 2, reduced: false })
    for (const [px, py] of ctx.pathPoints) {
      expect(Number.isFinite(px)).toBe(true)
      expect(Number.isFinite(py)).toBe(true)
    }
  }
})
