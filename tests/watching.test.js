// What the viewer reported, as tests: blank screens, a stray metro, a desk
// that was never visible, noise, a greeting nobody could read.
import { test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { SHOTS, transitionAt } from '../src/film.js'
import { createProjector } from '../src/projector.js'
import { drawScene, makeEnv, cameraFor, LAYER_ORDER } from '../src/scene.js'
import { roomAt, rideAt, hillAt, workAt, clockLabel, ROOM_TWO } from '../src/timeline.js'
import { METRO_PINK } from '../src/layers/metro.js'
import { fakeCtx } from './helpers/fakeCtx.js'

const SIZES = [[1850, 960], [420, 900], [1366, 768], [820, 1180]]

/** Every position the film actually stops at to wait for a tap. */
function holds () {
  const p = createProjector()
  const out = []
  p.start()
  for (let i = 0; i < 20000 && !p.done; i++) {
    p.update(1 / 30)
    if (p.waiting && !p.done) { out.push(p.s); p.advance() }
  }
  return out
}

test('it never waits for a tap inside the fog', () => {
  const at = holds()
  expect(at.length).toBe(2)
  for (const s of at) expect(transitionAt(s)).toBeLessThan(0.02)
})

test('it never waits for a tap in a place the story has not reached', () => {
  // The second stop parked on the cut itself: out of the flat, not yet on
  // the road, so the old balcony and its metro were on screen.
  for (const s of holds()) expect(roomAt(s)).toBe(1)
})

test('every moment of the film belongs to exactly one place', () => {
  for (let i = 0; i <= 4000; i++) {
    const s = i / 4000
    const e = makeEnv(s, 400, 300)
    expect([e.room > 0, e.ride > 0, e.pani > 0, e.cafe > 0, e.hill > 0].filter(Boolean).length, `at ${s}`).toBe(1)
  }
  expect(makeEnv(ROOM_TWO[1], 400, 300).ride).toBeGreaterThan(0)
})

test('the metro is only ever seen from the hill', () => {
  const pinkAt = (s) => {
    const ctx = fakeCtx()
    drawScene(ctx, { ...makeEnv(s, 420, 900, true), clock: 3 })
    return ctx.styles.some(st => String(st).includes(METRO_PINK))
  }
  for (let s = 0; s < 0.56; s += 0.01) expect(pinkAt(s), `at ${s}`).toBe(false)
  expect(pinkAt(0.70)).toBe(true)
})

test('the camera never sees past the edge of the picture', () => {
  // Anything past the edge is empty canvas, which is black.
  for (const [w, h] of SIZES) {
    for (let i = 0; i <= 600; i++) {
      const c = cameraFor(i / 600, w, h)
      const half = 0.5 / c.scale
      expect(c.scale).toBeGreaterThanOrEqual(1)
      expect(c.x - half).toBeGreaterThan(-1e-6)
      expect(c.x + half).toBeLessThan(1 + 1e-6)
      expect(c.y - half).toBeGreaterThan(-1e-6)
      expect(c.y + half).toBeLessThan(1 + 1e-6)
    }
  }
})

test('it stays evening until they are out of the door', () => {
  expect(workAt(0.40)).toBe(1)
  expect(workAt(ROOM_TWO[1] - 0.001)).toBe(1)
  expect(clockLabel(0.40)).toMatch(/^20:/)
  expect(clockLabel(0.45)).toMatch(/^2[01]:/)      // on the road, not 23:37
})

test('the working day has real time on screen', () => {
  const secs = SHOTS.filter(s => s.at >= 0.25 && s.until <= 0.3501).reduce((a, s) => a + s.secs, 0)
  expect(secs).toBeGreaterThanOrEqual(15)
})

test('no sound source runs for ever', () => {
  // The irritating background sound was a looped noise bed, a looped hiss
  // and a drone that never stopped.
  const src = readFileSync('src/audio.js', 'utf8')
  expect(src).not.toMatch(/\.loop\s*=/)
  const made = src.match(/\.start\(/g).length
  expect(src.match(/\.stop\(/g).length).toBe(made)
})

test('layers are still all known', () => { expect(LAYER_ORDER).toContain('finale') })
