import { test, expect } from 'vitest'
import { BEATS, beatAt, clockAt, formatClock } from '../src/core/beats.js'

test('clock runs 23:00 to 00:00 and crawls at the end', () => {
  expect(formatClock(0)).toBe('23:00')
  expect(formatClock(1)).toBe('00:00')
  expect(clockAt(0.5).h).toBe(23)
  const early = clockAt(0.2).m - clockAt(0.1).m
  const late = clockAt(0.80).m - clockAt(0.70).m
  expect(early).toBeGreaterThan(late)
})

test('clock never goes backwards', () => {
  let prev = -1
  for (let i = 0; i <= 200; i++) {
    const c = clockAt(i / 200)
    const mins = ((c.h + 1) % 24) * 60 + c.m
    expect(mins).toBeGreaterThanOrEqual(prev)
    prev = mins
  }
})

test('beats tile the whole film with no gap or overlap', () => {
  expect(BEATS[0].t0).toBe(0)
  expect(BEATS.at(-1).t1).toBe(1)
  BEATS.slice(1).forEach((b, i) => expect(b.t0).toBe(BEATS[i].t1))
})

test('jethalal beat spans the spec window', () => {
  expect(beatAt(0.40).name).toBe('neighbour')
  expect(beatAt(0.28).name).toBe('neighbour')
  expect(beatAt(0.52).name).not.toBe('neighbour')
})

test('beatAt reports local progress within the beat', () => {
  const b = beatAt(0.40)
  expect(b.local).toBeCloseTo((0.40 - 0.28) / (0.52 - 0.28), 5)
})
