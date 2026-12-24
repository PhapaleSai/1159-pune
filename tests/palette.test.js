import { test, expect } from 'vitest'
import { SWATCHES, paletteAt } from '../src/core/palette.js'

test('palette interpolates and stays in gamut', () => {
  const p = paletteAt(0.37)
  Object.values(p).forEach(c => c.forEach(v => {
    expect(v).toBeGreaterThanOrEqual(0)
    expect(v).toBeLessThanOrEqual(255)
  }))
  expect(paletteAt(0).skyTop).toEqual(SWATCHES[0].skyTop)
})

test('there are six swatches with identical keys', () => {
  expect(SWATCHES.length).toBe(6)
  const keys = Object.keys(SWATCHES[0]).sort()
  SWATCHES.forEach(s => expect(Object.keys(s).sort()).toEqual(keys))
})

test('midnight sky is warmer than the 23:00 sky', () => {
  expect(paletteAt(1).skyTop[0]).toBeGreaterThan(paletteAt(0).skyTop[0])
})
