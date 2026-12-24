import { test, expect } from 'vitest'
import { hazeAt, dewAt, reflectionAlpha, drawGlass, drawRoom, drawHaze } from '../src/layers/glass.js'
import { fakeCtx } from './helpers/fakeCtx.js'
import { envAt } from './helpers/envAt.js'

test('dew accretes and never recedes', () => {
  let prev = -1
  for (let i = 0; i <= 100; i++) {
    const d = dewAt(i / 100)
    expect(d).toBeGreaterThanOrEqual(prev)
    prev = d
  }
})

test('the reflection fades as the outside brightens, then returns at midnight', () => {
  expect(reflectionAlpha(0.02)).toBeGreaterThan(0.5)
  expect(reflectionAlpha(0.7)).toBeLessThan(0.15)
  expect(reflectionAlpha(0.96)).toBeGreaterThan(reflectionAlpha(0.7))
})

test('haze is absent early and thickest in the held-breath beat', () => {
  expect(hazeAt(0.1)).toBe(0)
  expect(hazeAt(0.8)).toBeGreaterThan(hazeAt(0.4))
})

test('the haze thins at midnight so the crackers are not seen through milk', () => {
  expect(hazeAt(1)).toBeLessThan(hazeAt(0.85))
  expect(hazeAt(1)).toBeGreaterThan(0.3)
})

test('no frost and no snow: nothing is drawn above the dew curve', () => {
  expect(dewAt(0)).toBe(0)
  expect(dewAt(1)).toBeLessThanOrEqual(1)
})

test('the room is drawn as a vignette with no text', () => {
  const ctx = fakeCtx()
  drawRoom(ctx, envAt(0.3))
  expect(ctx.calls).not.toContain('fillText')
  expect(ctx.calls.length).toBeGreaterThan(0)
})

test('glass and haze never use a blur filter in the hot path', () => {
  const ctx = fakeCtx()
  drawHaze(ctx, envAt(0.8))
  drawGlass(ctx, envAt(0.8))
  expect(ctx.filter).toBe('none')
  expect(ctx.shadowBlur).toBe(0)
})
