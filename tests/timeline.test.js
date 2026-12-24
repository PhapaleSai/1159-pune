import { test, expect } from 'vitest'
import { filmT, prologueAt, finaleAt, FILM_START, FILM_END } from '../src/timeline.js'

test('the film does not start until the prologue is over', () => {
  expect(filmT(0)).toBe(0)
  expect(filmT(0.10)).toBe(0)
  expect(filmT(FILM_START)).toBe(0)
  expect(filmT(FILM_END)).toBe(1)
  expect(filmT(1)).toBe(1)
})

test('the prologue is full at the start and gone once we are at the window', () => {
  expect(prologueAt(0)).toBe(1)
  expect(prologueAt(0.05)).toBe(1)
  expect(prologueAt(FILM_START + 0.03)).toBe(0)
  expect(prologueAt(1)).toBe(0)
})

test('the prologue fades out rather than cutting', () => {
  const mid = prologueAt((0.10 + FILM_START + 0.03) / 2)
  expect(mid).toBeGreaterThan(0)
  expect(mid).toBeLessThan(1)
})

test('the finale only arrives after midnight', () => {
  expect(finaleAt(0.5)).toBe(0)
  expect(finaleAt(FILM_END - 0.01)).toBe(0)
  expect(finaleAt(1)).toBe(1)
})

test('the three acts cover the whole scroll without a dead stretch', () => {
  for (let i = 0; i <= 100; i++) {
    const s = i / 100
    const alive = prologueAt(s) > 0 || (filmT(s) > 0 && filmT(s) < 1) || finaleAt(s) > 0 || filmT(s) === 1
    expect(alive).toBe(true)
  }
})
