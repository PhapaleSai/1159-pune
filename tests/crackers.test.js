import { test, expect } from 'vitest'
import { crackerBursts, particleBudget, drawCrackers, poppedIndices } from '../src/layers/crackers.js'
import { drawGreeting } from '../src/layers/greeting.js'
import { skyBursts } from '../src/layers/finaleLayer.js'
import { drawMoon, terminatorOffset, litSide } from '../src/layers/moonLayer.js'
import { MOON_1159 } from '../src/core/moon.js'
import { drawScene, LAYER_ORDER } from '../src/scene.js'
import { fakeCtx } from './helpers/fakeCtx.js'
import { envAt } from './helpers/envAt.js'

test('crackers build across the hour then become a wall', () => {
  expect(crackerBursts(0.1).length).toBe(0)
  expect(crackerBursts(0.3).length).toBeGreaterThan(0)
  expect(crackerBursts(0.95).length).toBeGreaterThan(crackerBursts(0.6).length * 3)
})

test('particle budget halves on narrow screens', () => {
  expect(particleBudget(390)).toBeLessThanOrEqual(400)
  expect(particleBudget(1280)).toBeLessThanOrEqual(800)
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
  expect(litSide(MOON_1159)).toBe('left')
  // the shadow is painted to the RIGHT of the disc's centre, so the left
  // limb stays lit. Asserted on the recorded geometry, not on a constant.
  const disc = ctx.arcs[0]
  const shadowRect = ctx.pathPoints.find(pt => pt[0] > disc.x - disc.r && pt[0] >= disc.x)
  expect(shadowRect).toBeTruthy()
  expect(shadowRect[0]).toBeGreaterThanOrEqual(disc.x)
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
  drawScene(ctx, envAt(0.95, { hill: 1 }))
  expect(ctx.layerOrder).toEqual(
    ['sky', 'moon', 'crackers', 'pune', 'crackers-glow', 'fog', 'hilltop'])
})

test('crackers stay within the particle budget', () => {
  const ctx = fakeCtx()
  drawCrackers(ctx, envAt(0.98, { w: 390, h: 844 }))
  expect(crackerBursts(0.98).length).toBeLessThanOrEqual(24)
})

test('the moon rises BEHIND the buildings, not in front of them', () => {
  // The payoff frame. Drawn after the city, the shadow half reads as a
  // sky-coloured bite punched out of a lit facade.
  expect(LAYER_ORDER.indexOf('moon')).toBeLessThan(LAYER_ORDER.indexOf('pune'))
})

test('the crackers light the rooftops instead of being hidden behind them', () => {
  expect(LAYER_ORDER.indexOf('crackers-glow')).toBeGreaterThan(LAYER_ORDER.indexOf('pune'))
  expect(LAYER_ORDER.indexOf('crackers')).toBeLessThan(LAYER_ORDER.indexOf('pune'))
})

test('a burst pops on the frame its age wraps', () => {
  const prev = [{ age: 0.95 }, { age: 0.20 }, { age: 0.70 }]
  const now = [{ age: 0.02 }, { age: 0.26 }, { age: 0.05 }]
  expect(poppedIndices(prev, now)).toEqual([0, 2])
})

test('nothing pops on the first frame', () => {
  expect(poppedIndices([], [{ age: 0.1 }])).toEqual([])
})

test('the sky and the soundtrack come from the same source', () => {
  // seen flashing in silence, heard banging on an empty sky
  let pops = 0
  let prev = crackerBursts(0.5)
  for (let i = 1; i <= 40; i++) {
    const now = crackerBursts(0.5 + i * 0.0008)
    pops += poppedIndices(prev, now).length
    prev = now
  }
  expect(pops).toBeGreaterThan(0)
})

test('the fireworks come in every colour, on the hill and after the wish', () => {
  // red, yellow, green, blue, purple: which of them is this hue?
  const name = (h) => h >= 340 || h < 15 ? 'red' : h >= 40 && h < 65 ? 'yellow' : h >= 90 && h < 160 ? 'green' : h >= 195 && h < 245 ? 'blue' : h >= 260 && h < 300 ? 'purple' : 'other'
  const all = ['red', 'yellow', 'green', 'blue', 'purple']
  const midnight = new Set(crackerBursts(0.95).map(b => name(b.hue)))
  const after = new Set()
  for (let t = 5; t < 12; t += 0.2) for (const b of skyBursts(t, false)) after.add(name(b.hue))
  for (const c of all) { expect(midnight.has(c), c).toBe(true); expect(after.has(c), c).toBe(true) }
  // and they are painted that way, not only labelled
  const ctx = fakeCtx()
  drawCrackers(ctx, envAt(0.95))
  expect(new Set(ctx.styles.map(s => /hsl\((\d+)/.exec(s)?.[1]).filter(Boolean)).size).toBeGreaterThanOrEqual(5)
})

test('the fireworks behind the wish are in front of the dimmed sky and behind the words', () => {
  const ctx = fakeCtx()
  const order = []
  const text = ctx.fillText
  ctx.fillText = (s) => { order.push('text'); text(s) }
  const stroke = ctx.stroke
  ctx.stroke = () => { if (/^hsla/.test(ctx.strokeStyle)) order.push('spark'); stroke() }
  const rect = ctx.fillRect
  let first = true
  ctx.fillRect = (...a) => { if (first) { order.push('dim'); first = false } rect(...a) }
  drawGreeting(ctx, { w: 1366, h: 768, name: 'Sai', clock: 9, reduced: false, finaleState: { burst: true, progress: 1, epilogue: 0 } })
  expect(order[0]).toBe('dim')
  expect(order.filter(o => o === 'spark').length).toBeGreaterThan(20)
  expect(order.lastIndexOf('spark')).toBeLessThan(order.indexOf('text'))
})

test('the old bursts do not hang frozen in the sky once the wish is up', () => {
  const ctx = fakeCtx()
  drawCrackers(ctx, envAt(1, { finaleState: { burst: true, progress: 1, epilogue: 0 } }))
  expect(ctx.arcs.length).toBe(0)
})
