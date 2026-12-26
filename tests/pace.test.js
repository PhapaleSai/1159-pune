import { test, expect } from 'vitest'
import { createPace } from '../src/pace.js'

const run = (pace, dt, n) => { let q; for (let i = 0; i < n; i++) q = pace.frame(dt); return q }

test('a phone that keeps up stays sharp, even one capped at 30 frames a second', () => {
  expect(run(createPace(), 1 / 60, 2000)).toBe(2)
  expect(run(createPace(), 1 / 30, 2000)).toBe(2)
})

test('a phone that struggles is asked for less, a step at a time, and never for mush', () => {
  const p = createPace()
  expect(run(p, 0.06, 100)).toBe(1.5)
  expect(run(p, 0.06, 1000)).toBe(1.25)
})

test('coming back from another app is not mistaken for a slow phone', () => {
  const p = createPace()
  for (let i = 0; i < 20; i++) { run(p, 1 / 60, 10); p.frame(9) }
  expect(p.frame(1 / 60)).toBe(2)
})
