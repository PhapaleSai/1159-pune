import { test, expect } from 'vitest'
import { sleeperAt, PROLOGUE_END } from '../src/layers/prologue.js'
import { SHOTS } from '../src/film.js'

test('he is asleep for the shots that are about him asleep', () => {
  expect(sleeperAt(0.1).lying).toBe(true)
  expect(sleeperAt(0.4).lying).toBe(true)
})

test('he actually wakes up, rather than teleporting to the window', () => {
  // keyed to a slice the shot list skips, he lay still through every shot
  // he was in and then appeared standing
  expect(sleeperAt(0.55).stir).toBeGreaterThan(0)
  expect(sleeperAt(0.72).rise).toBeGreaterThan(0)
  expect(sleeperAt(0.82).lying).toBe(false)
  expect(sleeperAt(1.0).walk).toBeCloseTo(1, 2)
})

test('he moves through every shot of the prologue, never frozen', () => {
  const span = (q) => JSON.stringify(sleeperAt(q))
  const seen = new Set()
  for (let i = 0; i <= 10; i++) seen.add(span(0.42 + i * 0.058))
  expect(seen.size).toBeGreaterThan(8)
})

test('the prologue hands over where the window shot begins', () => {
  expect(SHOTS.some(sh => Math.abs(sh.at - PROLOGUE_END) < 0.002)).toBe(true)
})
