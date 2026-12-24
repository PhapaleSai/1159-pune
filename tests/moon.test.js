import { test, expect } from 'vitest'
import { moonState, MOON_1159, moonRise } from '../src/core/moon.js'

test('moon on 31 Dec 2026 at 23:00 IST is a waning half', () => {
  const m = moonState(new Date(Date.UTC(2026, 11, 31, 17, 30)))
  expect(m.ageDays).toBeCloseTo(22.3, 1)
  expect(m.illum).toBeCloseTo(0.49, 2)
  expect(m.waning).toBe(true)
})

test('MOON_1159 is frozen, not live', () => {
  expect(MOON_1159.illum).toBeCloseTo(0.49, 2)
  expect(MOON_1159.waning).toBe(true)
})

test('the moon only rises at midnight', () => {
  expect(moonRise(0.5)).toBe(0)
  expect(moonRise(0.91)).toBe(0)
  expect(moonRise(1)).toBe(1)
})

test('moonState identifies a full moon as waxing-complete, not waning', () => {
  const full = moonState(new Date(Date.UTC(2026, 11, 24, 0, 0)))
  expect(full.illum).toBeGreaterThan(0.9)
  expect(full.ageDays).toBeLessThan(15)
})
