import { test, expect } from 'vitest'
import { drawRide, beltX, hillAhead, rideLayout, HIP_ABOVE_GROUND } from '../src/layers/ride.js'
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
    for (const m of [L.far, L.near]) {
      expect(m.ground).toBeGreaterThan(L.roadTop)
      expect(m.x - m.H * 0.5).toBeGreaterThan(-w * 0.12)
      expect(m.x + m.H * 0.7).toBeLessThan(w * 1.02)
    }
  }
  expect(HIP_ABOVE_GROUND).toBeGreaterThan(0.4)
})

test('two scooters, four wheels, three helmets, no broken coordinates', () => {
  const ctx = fakeCtx()
  drawRide(ctx, { w: 420, h: 900, ride: 0.5, clock: 3, reduced: false })
  const L = rideLayout(420, 900)
  for (const m of [L.far, L.near]) {
    expect(ctx.arcs.filter(a => Math.abs(a.r - m.H * 0.115) < 0.01).length).toBe(2)
  }
  for (const [x, y] of ctx.pathPoints) expect(Number.isFinite(x) && Number.isFinite(y)).toBe(true)
})
