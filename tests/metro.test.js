import { test, expect } from 'vitest'
import { trainAt, drawMetro, METRO_PERIOD, METRO_Y } from '../src/layers/metro.js'
import { fakeCtx } from './helpers/fakeCtx.js'
import { paletteAt } from '../src/core/palette.js'

test('the train crosses the whole frame, and starts and ends off it', () => {
  // it must enter from beyond the edge, or it pops into existence
  expect(trainAt(0, false)).toBeLessThan(0)
  expect(trainAt(METRO_PERIOD * 0.61, false)).toBeGreaterThan(1)
})

test('there is a gap between trains', () => {
  // a train permanently on screen is a conveyor belt, not a city
  expect(trainAt(METRO_PERIOD * 0.8, false)).toBe(null)
})

test('it runs on the viaduct, which sits in the middle distance', () => {
  expect(METRO_Y).toBeGreaterThan(0.5)
  expect(METRO_Y).toBeLessThan(0.75)
})

test('reduced motion parks it rather than removing it', () => {
  expect(trainAt(99, true)).toBe(0.5)
})

test('the train wears the line it runs on', () => {
  // Pune Metro's trains are magenta down the flank. A grey train on an
  // elevated viaduct could be anywhere.
  const ctx = fakeCtx()
  drawMetro(ctx, { w: 420, h: 900, clock: 3, reduced: true, p: paletteAt(0.6) })
  const pinks = ctx.styles.map(String).filter(st => {
    const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(st)
    if (!m) return false
    const [r, g, b] = [1, 2, 3].map(i => Number(m[i]))
    return r > 140 && r > g * 1.6 && b > g * 1.2    // magenta: red and blue, little green
  })
  expect(pinks.length).toBeGreaterThan(0)
})
