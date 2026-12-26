import { test, expect } from 'vitest'
import { bedroomLayout, bedroomFocus, drawBedroom } from '../src/layers/bedroom.js'
import { deskLayout, daylightAt, drawWorkday } from '../src/layers/workday.js'
import { timeLabel, drawCaption } from '../src/layers/words.js'
import { makeEnv } from '../src/scene.js'
import { fakeCtx } from './helpers/fakeCtx.js'

const SIZES = [[1850, 960], [420, 900], [1366, 768], [820, 1180]]

test('the bed, the table and the television do not overlap', () => {
  for (const [w, h] of SIZES) {
    const { bed, table, tv, floor } = bedroomLayout(w, h)
    expect(table.x).toBeGreaterThan(bed.x + bed.w)
    if (w > h) expect(tv.x).toBeGreaterThan(table.x + table.w)
    else expect(tv.y + tv.h).toBeLessThan(bed.y)
    expect(tv.x + tv.w).toBeLessThan(w)
    expect(floor).toBeLessThan(h)
  }
})

test('every close shot has something to look at', () => {
  for (const [w, h] of SIZES) {
    for (const b of Object.values(bedroomFocus(w, h))) {
      expect(b.w).toBeGreaterThan(20)
      expect(b.h).toBeGreaterThan(20)
    }
  }
})

test('the desk and the laptop are clear of him and inside the frame', () => {
  // On a wide screen the desk was drawn behind the window and the bed, and
  // he appeared to float.
  for (const [w, h] of SIZES) {
    const { H, hip, desk, laptop } = deskLayout(w, h)
    expect(desk.x).toBeGreaterThan(hip.x)
    expect(desk.x + desk.w).toBeLessThan(w)
    expect(laptop.x).toBeGreaterThan(desk.x)
    expect(laptop.x + laptop.w).toBeLessThan(desk.x + desk.w)
    expect(hip.y - H * 0.55).toBeGreaterThan(0)
  }
})

test('the day goes: noon is bright, eight is dark', () => {
  const sum = (c) => c.reduce((a, b) => a + b, 0)
  expect(sum(daylightAt(12).top)).toBeGreaterThan(sum(daylightAt(20).top) * 4)
  expect(sum(daylightAt(20).room)).toBeGreaterThan(1)      // dark, not black
})

test('the caption runs from ten to eight', () => {
  expect(timeLabel(10)).toBe('10:00 AM')
  expect(timeLabel(12.5)).toBe('12:30 PM')
  expect(timeLabel(20)).toBe('8:00 PM')
  expect(timeLabel(25.5)).toBe('1:30 AM')
  const ctx = fakeCtx()
  drawCaption(ctx, makeEnv(0.30, 420, 900))
  expect(ctx.texts).toEqual(['3:00 PM', 'Working from home 💻'])
})

test('he is asked out before they go, and nothing is drawn at NaN', () => {
  const ctx = fakeCtx()
  drawWorkday(ctx, { ...makeEnv(0.3849, 1850, 960), clock: 2 })
  expect(ctx.texts).toContain('Taljai chalein? 🛵')
  for (const s of [0.05, 0.22, 0.26, 0.30, 0.34, 0.37, 0.384, 0.40, 0.43]) {
    for (const [w, h] of SIZES) {
      const c = fakeCtx()
      const env = { ...makeEnv(s, w, h), clock: 3.3 }
      drawBedroom(c, env)
      drawWorkday(c, env)
      expect(c.pathPoints.length).toBeGreaterThan(100)
      for (const [x, y] of c.pathPoints) expect(Number.isFinite(x) && Number.isFinite(y)).toBe(true)
    }
  }
})
