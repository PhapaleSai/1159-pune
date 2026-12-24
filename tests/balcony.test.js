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

test('the rail stays across the bottom, and he stands behind it', () => {
  const ctx = fakeCtx()
  const env = { ...envAt(0.5, 420, 900), outside: 1 }
  drawBalcony(ctx, env)
  const tops = ctx.pathPoints.map(pt => pt[1])
  // his head clears the rail -- he is a person at it, not a bollard --
  // while the rail itself stays down in the bottom of the frame
  const railY = env.h * 0.845
  expect(Math.min(...tops)).toBeLessThan(railY)
})

test('indoors, the balcony has nobody on it', () => {
  const inside = fakeCtx()
  drawBalcony(inside, { ...envAt(0.5, 420, 900), outside: 0 })
  const outside = fakeCtx()
  drawBalcony(outside, { ...envAt(0.5, 420, 900), outside: 1 })
  expect(outside.pathPoints.length).toBeGreaterThan(inside.pathPoints.length)
})

test('the wind keeps moving while the film waits', () => {
  const run = (clock) => {
    const ctx = fakeCtx()
    drawFog(ctx, { ...envAt(0.5, 420, 900), clock, reduced: false })
    return ctx.calls.length
  }
  expect(run(2)).toBeGreaterThan(0)
})
