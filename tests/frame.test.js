import { test, expect } from 'vitest'
import { barHeight, FRAME_ASPECT, drawFrame } from '../src/layers/frame.js'
import { fakeCtx } from './helpers/fakeCtx.js'

test('a tall phone gets a matte, but keeps most of its picture', () => {
  // a true 1.9:1 on a phone leaves a slot a quarter of the screen high
  const bar = barHeight(420, 900)
  expect(bar).toBeGreaterThan(40)             // clearly a film frame
  expect(900 - bar * 2).toBeGreaterThan(900 * 0.72)  // still worth looking at
})

test('a wide screen gets the real cinema aspect', () => {
  const bar = barHeight(1600, 1000)
  expect(1600 / (1000 - bar * 2)).toBeCloseTo(FRAME_ASPECT, 2)
})

test('a frame already wider than the matte gets no bars', () => {
  expect(barHeight(1920, 800)).toBe(0)
})

test('the matte is painted last, so nothing draws over the bars', () => {
  const ctx = fakeCtx()
  drawFrame(ctx, { w: 420, h: 900, s: 0.5, reduced: true })
  const bars = ctx.styles.slice(-2)
  expect(bars).toEqual(['1|#000', '1|#000'])
})

test('a scene change comes through fog, never through black', () => {
  // It used to dip to black, and six seconds of the film were a black
  // rectangle with a word on it. Black reads as the film stopping; fog
  // reads as weather, which is what December in Pune actually does.
  const blackest = (s) => {
    const ctx = fakeCtx()
    drawFrame(ctx, { w: 420, h: 900, s, reduced: true, clock: 4 })
    return Math.max(0, ...ctx.styles
      .map(st => typeof st === 'string' ? /rgba\(0,0,0,([0-9.]+)\)/.exec(st) : null)
      .filter(Boolean)
      .map(m => Number(m[1])))
  }
  expect(blackest(0.3005)).toBe(0)   // mid-film: no black frame anywhere
  expect(blackest(0.0005)).toBeGreaterThan(0)  // but it still opens out of black
})

test('the tap prompt appears only once the film is actually waiting', () => {
  const texts = (env) => {
    const ctx = fakeCtx()
    drawFrame(ctx, { w: 420, h: 900, s: 0.5, reduced: true, ...env })
    return ctx.calls.filter(c => c === 'fillText').length
  }
  expect(texts({ askTap: false })).toBe(0)
  expect(texts({ askTap: true, heldFor: 2 })).toBeGreaterThan(0)
})
