import { test, expect } from 'vitest'
import { drawCity, windowLitCount, JETHALAL_WINDOW, windowIsLit, BUILDINGS, windowRect } from '../src/layers/city.js'
import { fakeCtx } from './helpers/fakeCtx.js'
import { envAt } from './helpers/envAt.js'

test('windows light up monotonically across the hour', () => {
  const counts = [0, 0.2, 0.4, 0.6, 0.8].map(windowLitCount)
  counts.slice(1).forEach((c, i) => expect(c).toBeGreaterThanOrEqual(counts[i]))
  expect(windowLitCount(0.8)).toBeGreaterThan(windowLitCount(0) * 3)
})

test('no human shape is ever drawn by the city layer', () => {
  const ctx = fakeCtx()
  drawCity(ctx, envAt(0.6))
  expect(ctx.calls).not.toContain('silhouette')
  expect(ctx.arcs.filter(a => a.r > 0 && a.r < 6).length).toBe(0)
})

test('jethalal window is reserved and left dark by the city layer', () => {
  const ctx = fakeCtx()
  drawCity(ctx, envAt(0.6))
  expect(ctx.litWindows).not.toContainEqual(JETHALAL_WINDOW)
  expect(windowIsLit(JETHALAL_WINDOW.building, JETHALAL_WINDOW.col, JETHALAL_WINDOW.row, 0.6)).toBe(false)
})

test('every building and window sits inside the viewport at 320px', () => {
  // The halation glow deliberately bleeds past the edge -- the canvas clips it.
  // What must stay in frame is the structure.
  const env = envAt(0.6, { w: 320, h: 568 })
  BUILDINGS.forEach((b, bi) => {
    expect(b.x0 * env.w).toBeGreaterThanOrEqual(0)
    expect(b.x1 * env.w).toBeLessThanOrEqual(320)
    for (let c = 0; c < b.cols; c++) for (let r = 0; r < b.rows; r++) {
      const w = windowRect(bi, c, r, env)
      expect(w.x).toBeGreaterThanOrEqual(0)
      expect(w.x + w.w).toBeLessThanOrEqual(320)
    }
  })
})

test('which window lights is stable under resize', () => {
  const a = fakeCtx(), b = fakeCtx()
  drawCity(a, envAt(0.6, { w: 390, h: 844 }))
  drawCity(b, envAt(0.6, { w: 844, h: 390 }))
  expect(a.litWindows).toEqual(b.litWindows)
})

test('no window is ever drawn with text', () => {
  const ctx = fakeCtx()
  drawCity(ctx, envAt(0.6))
  expect(ctx.calls).not.toContain('fillText')
})
