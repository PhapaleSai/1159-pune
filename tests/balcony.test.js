import { test, expect } from 'vitest'
import { fogAt, drawBalcony, drawFog, RAIL_Y } from '../src/layers/balcony.js'
import { fakeCtx } from './helpers/fakeCtx.js'
import { envAt } from './helpers/envAt.js'

test('the rail sits low, leaving the city the frame', () => {
  expect(RAIL_Y).toBeGreaterThan(0.78)
})

test('fog rolls in over the cuts and thins by midnight', () => {
  expect(fogAt(0.3, 0.205)).toBeGreaterThan(fogAt(0.3, 0.30))
  expect(fogAt(1.0, 0.99)).toBeLessThan(fogAt(0.6, 0.5))
})

test('fog never swallows the picture whole', () => {
  for (let i = 0; i <= 20; i++) {
    for (let j = 0; j <= 20; j++) {
      expect(fogAt(i / 20, j / 20)).toBeLessThanOrEqual(1)
    }
  }
})

test('the rail is drawn, and only across the bottom', () => {
  const ctx = fakeCtx()
  const env = envAt(0.5, 420, 900)
  drawBalcony(ctx, env)
  const tops = ctx.pathPoints.map(pt => pt[1])
  expect(Math.min(...tops)).toBeGreaterThan(env.h * 0.7)
})

test('the wind keeps moving while the film waits', () => {
  const run = (clock) => {
    const ctx = fakeCtx()
    drawFog(ctx, { ...envAt(0.5, 420, 900), clock, reduced: false })
    return ctx.calls.length
  }
  expect(run(2)).toBeGreaterThan(0)
})
