import { test, expect } from 'vitest'
import { clamp01, lerp, smoothstep, range } from '../src/core/ease.js'

test('range clamps outside the window', () => {
  expect(range(0.1, 0.3, 0.5)).toBe(0)
  expect(range(0.4, 0.3, 0.5)).toBeCloseTo(0.5)
  expect(range(0.9, 0.3, 0.5)).toBe(1)
})

test('smoothstep is flat at both edges', () => {
  expect(smoothstep(0, 1, 0)).toBe(0)
  expect(smoothstep(0, 1, 1)).toBe(1)
  expect(smoothstep(0, 1, 0.5)).toBeCloseTo(0.5)
})

test('clamp01 bounds to the unit interval', () => {
  expect(clamp01(-3)).toBe(0)
  expect(clamp01(0.4)).toBe(0.4)
  expect(clamp01(9)).toBe(1)
})

test('lerp interpolates endpoints exactly', () => {
  expect(lerp(10, 20, 0)).toBe(10)
  expect(lerp(10, 20, 1)).toBe(20)
  expect(lerp(10, 20, 0.5)).toBe(15)
})
