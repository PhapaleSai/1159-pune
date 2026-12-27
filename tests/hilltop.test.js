import { test, expect } from 'vitest'
import { hillLayout, fogAt, drawHilltop } from '../src/layers/hilltop.js'
import { fakeCtx } from './helpers/fakeCtx.js'

test('fog thins by midnight and never swallows the picture', () => {
  expect(fogAt(1.0, 0.99)).toBeLessThan(fogAt(0.6, 0.6))
  for (let i = 0; i <= 20; i++) for (let j = 0; j <= 20; j++) expect(fogAt(i / 20, j / 20)).toBeLessThanOrEqual(1)
})

test('all three of them are on screen and big enough to see', () => {
  for (const [w, h] of [[1850, 960], [420, 900], [1366, 768]]) {
    const L = hillLayout(w, h)
    expect(L.H).toBeGreaterThan(Math.min(w, h) * 0.3)
    for (const p of [L.vishal, L.boy, L.gunesh]) {
      expect(p.x - L.H * 0.2).toBeGreaterThan(0)
      expect(p.x + L.H * 0.2).toBeLessThan(w)
    }
  }
})

test('there is nobody on the hill until they get there', () => {
  const ctx = fakeCtx()
  drawHilltop(ctx, { w: 420, h: 900, hill: 0, clock: 1 })
  expect(ctx.calls.length).toBe(0)
})
