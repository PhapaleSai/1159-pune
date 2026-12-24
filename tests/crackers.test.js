import { test, expect } from 'vitest'
import { crackerBursts, particleBudget, drawCrackers } from '../src/layers/crackers.js'
import { drawMoon, moonTerminatorSide, terminatorOffset, litSide } from '../src/layers/moonLayer.js'
import { MOON_1159 } from '../src/core/moon.js'
import { drawScene } from '../src/scene.js'
import { fakeCtx } from './helpers/fakeCtx.js'
import { envAt } from './helpers/envAt.js'

test('crackers build across the hour then become a wall', () => {
  expect(crackerBursts(0.1).length).toBe(0)
  expect(crackerBursts(0.3).length).toBeGreaterThan(0)
  expect(crackerBursts(0.95).length).toBeGreaterThan(crackerBursts(0.6).length * 3)
})

test('particle budget halves on narrow screens', () => {
  expect(particleBudget(390)).toBeLessThanOrEqual(60)
  expect(particleBudget(1280)).toBeLessThanOrEqual(120)
  expect(particleBudget(390)).toBeLessThan(particleBudget(1280))
})

test('bursts are deterministic in t', () => {
  expect(crackerBursts(0.94)).toEqual(crackerBursts(0.94))
  expect(crackerBursts(0.60)).toEqual(crackerBursts(0.60))
})

test('the moon is a waning half lit on its left limb', () => {
  const ctx = fakeCtx()
  drawMoon(ctx, envAt(0.98))
  expect(ctx.calls).toContain('fill')
  expect(moonTerminatorSide(ctx)).toBe('left')
  expect(litSide(MOON_1159)).toBe('left')
})

test('the terminator sits just left of centre, not at the limb', () => {
  // 48.5% lit: a half moon, NOT a crescent. An offset-circle shadow gets this
  // wrong and draws a thin sliver.
  const k = terminatorOffset(MOON_1159.illum)
  expect(k).toBeLessThan(0)
  expect(Math.abs(k)).toBeLessThan(0.1)
  expect(terminatorOffset(0.5)).toBe(0)
  expect(terminatorOffset(1)).toBe(1)
})

test('the moon is absent before midnight', () => {
  const ctx = fakeCtx()
  drawMoon(ctx, envAt(0.8))
  expect(ctx.calls.length).toBe(0)
})

test('early crackers are small and low over the rooftops', () => {
  const early = crackerBursts(0.55)
  const late = crackerBursts(0.97)
  expect(Math.max(...early.map(b => b.scale))).toBeLessThan(Math.max(...late.map(b => b.scale)))
  expect(early.every(b => !b.deep)).toBe(true)
  expect(late.some(b => b.deep)).toBe(true)
})

test('every layer is now registered, back to front', () => {
  const ctx = fakeCtx()
  drawScene(ctx, envAt(0.95))
  expect(ctx.layerOrder).toEqual(
    ['sky', 'crackers', 'city', 'moon', 'hills', 'street', 'jethalal', 'haze', 'glass', 'room'])
})

test('crackers stay within the particle budget', () => {
  const ctx = fakeCtx()
  drawCrackers(ctx, envAt(0.98, { w: 390, h: 844 }))
  expect(crackerBursts(0.98).length).toBeLessThanOrEqual(24)
})
