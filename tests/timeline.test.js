import { test, expect } from 'vitest'
import { filmT, prologueAt, finaleAt, roomAt, tmkocAt, morningAt, clockLabel, walkAt, ROOM_TWO } from '../src/timeline.js'
import { transitionAt } from '../src/film.js'
import { cardAt } from '../src/text.js'

test('the film sits inside the whole scroll', () => {
  expect(filmT(0)).toBe(0)
  expect(filmT(1)).toBe(1)
  expect(filmT(0.5)).toBeGreaterThan(0)
})

test('he is indoors for the night and the morning, then out for good', () => {
  // The story used to run out of order: he stood on the balcony in the
  // dark BEFORE the morning he wakes up on. One stretch indoors now, in
  // two halves, and then he goes out and stays out.
  expect(roomAt(0.02)).toBe(1)          // the 30th, asleep
  expect(roomAt(0.30)).toBe(1)          // the morning of the 31st
  expect(roomAt(0.52)).toBe(0)          // out on the balcony
  expect(roomAt(0.75)).toBe(0)          // still out, for midnight
  expect(roomAt(0.99)).toBe(0)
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
  expect(edges.length).toBe(1)   // he goes out once, and stays out
  for (const s of edges) {
    const cover = Math.max(transitionAt(s), cardAt(s)?.alpha ?? 0)
    expect(cover).toBeGreaterThan(0.85)
  }
})

test('the second time indoors is the MORNING of the 31st', () => {
  // Every scene in this film used to be a dark room at night, and that is
  // the real reason it felt like one long shot. The day has a shape now:
  // night, morning, the day passing, night again.
  expect(morningAt(0.10)).toBe(0)                 // the 30th, asleep
  expect(morningAt(ROOM_TWO[0] + 0.01)).toBe(1)   // woken up on the 31st
  expect(morningAt(ROOM_TWO[1] + 0.01)).toBe(0)   // out on the balcony by night
  expect(roomAt(ROOM_TWO[0] + 0.01)).toBe(1)      // and still indoors while it is
  // and it is exactly the second time he is indoors
  for (let i = 0; i <= 500; i++) {
    const s = i / 500
    if (morningAt(s)) expect(roomAt(s)).toBe(1)
  }
})

test('the clock reads morning while it is morning', () => {
  expect(clockLabel(ROOM_TWO[0] + 0.005)).toMatch(/^09:/)
  expect(clockLabel(0.80)).toMatch(/^23:/)
})

test('the television show is gone from the film', () => {
  // Taken out at the director's request. Nothing should be gated on it
  // any more, at any point in the film.
  for (let i = 0; i <= 500; i++) expect(tmkocAt(i / 500)).toBe(0)
})

test('he gets up and walks out at the end of the morning', () => {
  expect(walkAt(0.22)).toBe(0)                    // still on the bed
  expect(walkAt(0.40)).toBeGreaterThan(0)         // on his feet
  expect(walkAt(ROOM_TWO[1] - 0.002)).toBeCloseTo(1, 1)   // at the door
  expect(walkAt(0.60)).toBe(0)                    // outside; nothing to walk through
  // it runs forward, never back
  let prev = -1
  for (let s = 0.37; s < ROOM_TWO[1]; s += 0.001) {
    const v = walkAt(s)
    expect(v).toBeGreaterThanOrEqual(prev)
    prev = v
  }
})
