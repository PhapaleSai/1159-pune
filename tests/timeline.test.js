import { test, expect } from 'vitest'
import { filmT, prologueAt, finaleAt, roomAt, tmkocAt, ROOM_TWO } from '../src/timeline.js'
import { transitionAt } from '../src/film.js'
import { cardAt } from '../src/text.js'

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

test('the room and the balcony are never both on screen', () => {
  // They used to crossfade, which drew the room semi-transparent over the
  // city: two of him at once, one of them a ghost. Indoors and outdoors
  // are different places, so it is a cut, and the fog hides the cut.
  for (let i = 0; i <= 2000; i++) {
    const s = i / 2000
    const room = roomAt(s)
    expect(room === 0 || room === 1).toBe(true)
  }
})

test('every switch between indoors and out lands under cover', () => {
  // A hard cut is only invisible if something is over it. Each switch has
  // to happen where the fog or a title card is already at full strength.
  const edges = []
  let prev = roomAt(0)
  for (let i = 1; i <= 4000; i++) {
    const s = i / 4000
    const now = roomAt(s)
    if (now !== prev) edges.push(s)
    prev = now
  }
  expect(edges.length).toBe(3)   // out to the balcony, back in for the show, out again
  for (const s of edges) {
    const cover = Math.max(transitionAt(s), cardAt(s)?.alpha ?? 0)
    expect(cover).toBeGreaterThan(0.85)
  }
})
