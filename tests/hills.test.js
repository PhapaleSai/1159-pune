import { test, expect } from 'vitest'
import { drawHills, templeLightAlpha, taljaiAlpha } from '../src/layers/hills.js'
import { fakeCtx } from './helpers/fakeCtx.js'
import { envAt } from './helpers/envAt.js'

test('both hills are drawn and neither is clipped at 320px', () => {
  const ctx = fakeCtx()
  drawHills(ctx, envAt(0.1, { w: 320, h: 568 }))
  const xs = ctx.pathPoints.map(pt => pt[0])
  expect(Math.min(...xs)).toBeGreaterThanOrEqual(0)
  expect(Math.max(...xs)).toBeLessThanOrEqual(320)
  expect(ctx.calls.filter(c => c === 'fill').length).toBeGreaterThanOrEqual(2)
})

test('both hills are drawn and neither is clipped on an ultrawide screen', () => {
  const ctx = fakeCtx()
  drawHills(ctx, envAt(0.1, { w: 2560, h: 1080 }))
  const xs = ctx.pathPoints.map(pt => pt[0])
  expect(Math.min(...xs)).toBeGreaterThanOrEqual(0)
  expect(Math.max(...xs)).toBeLessThanOrEqual(2560)
})

test('the temple light is the last warm point to fade', () => {
  expect(templeLightAlpha(0.68)).toBeGreaterThan(taljaiAlpha(0.68))
})

test('taljai dissolves into the haze before parvati does', () => {
  expect(taljaiAlpha(0.8)).toBeLessThan(taljaiAlpha(0.2))
  expect(taljaiAlpha(0.8)).toBe(0)
  expect(templeLightAlpha(0.8)).toBeGreaterThan(0)
})

test('the temple light never goes out', () => {
  for (let i = 0; i <= 100; i++) expect(templeLightAlpha(i / 100)).toBeGreaterThan(0)
})
