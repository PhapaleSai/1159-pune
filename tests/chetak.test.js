// The black scooter, seen from behind; and Mom, who should look like Mom.
import { test, expect } from 'vitest'
import { SHOTS } from '../src/film.js'
import { REAR, rearAt, rideAt } from '../src/timeline.js'
import { CHETAK } from '../src/layers/ride.js'
import { rearLayout } from '../src/layers/rearview.js'
import { makeEnv, drawScene } from '../src/scene.js'
import { drawPerson, CAST } from '../src/layers/people.js'
import { fakeCtx } from './helpers/fakeCtx.js'

const SIZES = [[280, 653], [390, 844], [568, 320], [1366, 768]]

test('the scooter is black', () => {
  for (const v of CHETAK.body) expect(v).toBeLessThan(60)
})

test('two or three seconds of it from behind, and nothing said over it', () => {
  const shot = SHOTS.find(x => x.at === REAR[0])
  expect(shot.until).toBe(REAR[1])
  expect(shot.secs).toBeGreaterThanOrEqual(2.5)
  expect(shot.secs).toBeLessThanOrEqual(4)
  expect(rearAt(REAR[0] - 1e-4)).toBe(0)
  const mid = (REAR[0] + REAR[1]) / 2
  expect(rideAt(mid)).toBeGreaterThan(0)
  for (const [w, h] of SIZES) {
    const c = fakeCtx()
    drawScene(c, { ...makeEnv(mid, w, h), clock: 3 })
    expect(c.texts).toContain('Jai Shree Ram')
    expect(c.texts).toContain('8512')
    for (const [x, y] of c.pathPoints) expect(Number.isFinite(x) && Number.isFinite(y)).toBe(true)
    const L = rearLayout(w, h)
    expect(L.ground).toBeLessThan(h * 0.95)
    expect(L.hip - L.H * 0.52).toBeGreaterThan(0)
    expect(L.H * 0.34).toBeGreaterThan(Math.min(w * 0.4, h * 0.25))     // the words are wide enough to read
  }
})

test('Mom has long plaited hair, lipstick, earrings, bangles and a necklace', () => {
  const draw = (id) => { const c = fakeCtx(); drawPerson(c, { x: 200, y: 300, h: 300, pose: 'stand', look: CAST[id], clock: 1 }); return c }
  expect(CAST.mom.lady).toBe(true)
  const mom = draw('mom').styles.join(' ')
  const boy = draw('boy').styles.join(' ')
  for (const c of ['rgb(196,34,62)', 'rgb(255,204,84)', 'rgb(255,250,236)']) { expect(mom).toContain(c); expect(boy).not.toContain(c) }
  expect(draw('mom').ellipses.length).toBeGreaterThan(draw('boy').ellipses.length + 6)
})
