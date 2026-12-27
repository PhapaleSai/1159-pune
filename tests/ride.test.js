import { test, expect } from 'vitest'
import { drawRide, beltX, hillAhead, rideLayout, HIP_ABOVE_GROUND } from '../src/layers/ride.js'
import { CAST } from '../src/layers/people.js'
import { WHEEL } from '../src/layers/chetak.js'
import { fakeCtx } from './helpers/fakeCtx.js'

test('the world goes by from right to left, and wraps out of sight', () => {
  expect(beltX(3, 10, 100, 20)).toBeLessThan(beltX(3, 10, 100, 0))
  for (let t = 0; t < 5000; t += 37) {
    const x = beltX(4, 10, 100, t)
    expect(x).toBeGreaterThanOrEqual(-100)
    expect(x).toBeLessThan(900)
  }
})

test('the hill ahead grows as the ride ends', () => {
  expect(hillAhead(0)).toBe(0)
  expect(hillAhead(0.1)).toBeLessThan(hillAhead(0.6))
  expect(hillAhead(0.6)).toBeLessThan(hillAhead(0.98))
})

test('the riders are big enough to be people, and on the road, on any screen', () => {
  for (const [w, h] of [[1850, 960], [420, 900], [1366, 768]]) {
    const L = rideLayout(w, h)
    expect(L.near.H).toBeGreaterThan(Math.min(w, h) * 0.38)
    expect(L.near.ground).toBeLessThan(h)
    for (const m of [L.near]) {
      expect(m.ground).toBeGreaterThan(L.roadTop)
      expect(m.x - m.H * 0.65).toBeGreaterThan(-w * 0.12)
      expect(m.x + m.H * 0.7).toBeLessThan(w * 1.02)
    }
  }
  expect(HIP_ABOVE_GROUND).toBeGreaterThan(0.4)
})

/** Is this helmet in the picture, whatever light it happens to be under? */
const worn = (styles, c) => styles.some(st => {
  const m = /rgb\((\d+),(\d+),(\d+)\)/.exec(st)
  return m && c.every((v, i) => Math.abs(v * [0.98, 0.88, 0.87][i] - m[i + 1]) < 26)
})

test('one scooter, two wheels, and all three of them on it', () => {
  const ctx = fakeCtx()
  drawRide(ctx, { w: 420, h: 900, ride: 0.5, clock: 3, reduced: false })
  const L = rideLayout(420, 900)
  expect(ctx.arcs.filter(a => Math.abs(a.r - L.near.H * WHEEL) < 0.01).length).toBe(2)
  expect(worn(ctx.styles, CAST.gunesh.helmet)).toBe(true)          // the one driving, and nobody else
  for (const who of ['sai', 'vishal']) expect(CAST[who].helmet, who).toBeUndefined()
  for (const who of ['sai', 'vishal', 'gunesh']) expect(worn(ctx.styles, CAST[who].top), who).toBe(true)
  for (const [x, y] of ctx.pathPoints) expect(Number.isFinite(x) && Number.isFinite(y)).toBe(true)
})
