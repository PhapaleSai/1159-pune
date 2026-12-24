import { test, expect } from 'vitest'
import { filmT, prologueAt, finaleAt, roomAt, tmkocAt, ROOM_TWO } from '../src/timeline.js'

test('the film sits inside the whole scroll', () => {
  expect(filmT(0)).toBe(0)
  expect(filmT(1)).toBe(1)
  expect(filmT(0.5)).toBeGreaterThan(0)
})

test('he is indoors twice, and outside in between', () => {
  expect(roomAt(0.02)).toBe(1)          // the 30th, asleep
  expect(roomAt(0.30)).toBe(0)          // out on the balcony
  expect(roomAt(0.52)).toBe(1)          // the 31st, watching
  expect(roomAt(0.75)).toBe(0)          // back outside for midnight
  expect(roomAt(0.99)).toBe(0)
})

test('the show is on only during the second time indoors', () => {
  expect(tmkocAt(0.02)).toBe(0)         // that night it was the film
  expect(tmkocAt(0.52)).toBe(1)
  expect(tmkocAt(0.80)).toBe(0)
})

test('the gag has room to play out', () => {
  expect(ROOM_TWO[1] - ROOM_TWO[0]).toBeGreaterThan(0.15)
})

test('the ember only exists at the very end', () => {
  expect(finaleAt(0.5)).toBe(0)
  expect(finaleAt(1)).toBe(1)
})

test('the prologue hands over before the balcony', () => {
  expect(prologueAt(0)).toBe(1)
  expect(prologueAt(0.30)).toBe(0)
})
