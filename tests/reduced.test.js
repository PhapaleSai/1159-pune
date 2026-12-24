import { test, expect } from 'vitest'
import { twinkleAt } from '../src/layers/sky.js'
import { shimmerAt } from '../src/layers/city.js'
import { tvGlowAt } from '../src/layers/jethalal.js'
import { crackerBursts } from '../src/layers/crackers.js'

// `prefers-reduced-motion` was plumbed through the env and then never read by
// any layer, so the film kept twinkling, flickering and shimmering. These pin
// each oscillating term to a constant, independently of the film's progress.

test('starlight stops twinkling', () => {
  expect(twinkleAt(3, 0.2, true)).toBe(twinkleAt(3, 0.9, true))
  expect(twinkleAt(3, 0.2, false)).not.toBe(twinkleAt(3, 0.9, false))
})

test('the string lights stop shimmering', () => {
  expect(shimmerAt(5, 0.2, true)).toBe(shimmerAt(5, 0.9, true))
  expect(shimmerAt(5, 0.2, false)).not.toBe(shimmerAt(5, 0.9, false))
})

test('the television stops flickering', () => {
  // the flicker runs on the wall clock, so it keeps going while the film
  // is held at a scene break
  expect(tvGlowAt(0.30, true, 4)).toBe(tvGlowAt(0.30, true, 9))
  expect(tvGlowAt(0.30, false, 4)).not.toBe(tvGlowAt(0.30, false, 9))
})

test('the crackers hold their shape instead of pulsing', () => {
  const a = crackerBursts(0.95, true).map(b => b.age)
  const b = crackerBursts(0.96, true).map(x => x.age)
  expect(a.slice(0, 4)).toEqual(b.slice(0, 4))
  expect(crackerBursts(0.95, false)[0].age).not.toBe(crackerBursts(0.96, false)[0].age)
})
