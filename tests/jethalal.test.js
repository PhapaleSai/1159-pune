/** A television screen, in place of the window across the street. */
const SCREEN = { x: 40, y: 60, w: 200, h: 120 }
import { test, expect } from 'vitest'
import { POSES, poseAt, anarState, drawGagInto } from '../src/layers/jethalal.js'
import { fakeCtx } from './helpers/fakeCtx.js'
import { envAt } from './helpers/envAt.js'
import { paletteAt } from '../src/core/palette.js'
const PALETTE = paletteAt(0.5)

test('the five beats land in order', () => {
  // All of these moved by exactly -0.300 when the show went from one in
  // the morning on the 30th to half past nine on the 31st. A shift, not
  // a restretch: the performance keeps its own rhythm.
  expect(poseAt(0.07).offstage).toBe(true)
  expect(poseAt(0.152).leanIn).toBeGreaterThan(poseAt(0.092).leanIn)
  expect(anarState(0.20).lit).toBe(false)
  expect(anarState(0.26).flash).toBeGreaterThan(0.5)
  expect(poseAt(0.250).offstage).toBe(true)     // it goes off
  expect(poseAt(0.290).offstage).toBe(false)    // he reappears
})

test('the whole gag plays while the camera is on him', () => {
  // Keyed to the old continuous camera, the entire performance happened
  // while the camera was pointed at the hills.
  const onHim = (s) => s >= 0.209 && s <= 0.4405
  const toGlobal = (ft) => 0.15 + ft * (0.92 - 0.15)
  for (const pose of POSES.slice(1)) {
    expect(onHim(toGlobal(pose.t))).toBe(true)
  }
})

test('the anar keeps burning after the gag', () => {
  expect(anarState(0.62).lit).toBe(true)
  expect(anarState(0.72).lit).toBe(true)
  expect(anarState(0.85).lit).toBe(true)
})

test('the window stays lit but nothing moves after the gag', () => {
  expect(poseAt(0.70)).toEqual(poseAt(0.85))
})

test('scrubbing backwards reproduces the pose exactly', () => {
  expect(poseAt(0.44)).toEqual(poseAt(0.44))
  const fwd = [0.40, 0.50, 0.60].map(poseAt)
  const back = [0.60, 0.50, 0.40].map(poseAt).reverse()
  expect(fwd).toEqual(back)
})

test('no text is ever drawn in or near the window', () => {
  for (const t of [0.30, 0.35, 0.40, 0.45, 0.50, 0.70]) {
    const ctx = fakeCtx()
    drawGagInto(ctx, SCREEN, envAt(t))
    expect(ctx.calls).not.toContain('fillText')
    expect(ctx.calls).not.toContain('strokeText')
  }
})

test('nobody is on screen before the act starts', () => {
  // the television is gated by the timeline now, not by this function, so
  // what matters is that the performance has not begun
  expect(poseAt(0.05).offstage).toBe(true)
  expect(anarState(0.05).lit).toBe(false)
})

test('the spark is the only hard light before midnight', () => {
  expect(anarState(0.05).flash).toBe(0)
  expect(anarState(0.20).flash).toBe(0)
  expect(anarState(0.31).flash).toBeLessThan(0.2)
})

test('poses interpolate without gaps across the whole act', () => {
  for (let i = 0; i <= 120; i++) {
    const p = poseAt(0.077 + (i / 120) * 0.248)
    expect(Number.isFinite(p.bodyY)).toBe(true)
    expect(Number.isFinite(p.leanIn)).toBe(true)
    expect(typeof p.offstage).toBe('boolean')
  }
  expect(POSES.length).toBeGreaterThanOrEqual(5)
})


test('the firecracker is inside the television, where he is reaching', () => {
  // It was placed at 1.08 of the screen's width -- off the right-hand
  // edge, and the screen is clipped, so the punchline of the whole gag
  // was never drawn. He reached at nothing for twenty seconds.
  const RECT = { x: 100, y: 50, w: 320, h: 180 }
  const ctx = fakeCtx()
  drawGagInto(ctx, RECT, { t: 0.58, clock: 9, reduced: false, p: PALETTE })
  const sparks = ctx.arcs.filter(a =>
    a.x > RECT.x && a.x < RECT.x + RECT.w &&
    a.y > RECT.y && a.y < RECT.y + RECT.h)
  expect(sparks.length).toBeGreaterThan(10)
})

test('he is standing on the floor, not floating above it', () => {
  const RECT = { x: 100, y: 50, w: 320, h: 180 }
  const ctx = fakeCtx()
  drawGagInto(ctx, RECT, { t: 0.50, clock: 9, reduced: true, p: PALETTE })
  // a contact shadow, wide and flat, somewhere along the floor line
  const floorY = RECT.y + RECT.h * 0.74
  expect(ctx.ellipses.some(e =>
    Math.abs(e.y - floorY) < RECT.h * 0.10 && e.rx > e.ry * 2)).toBe(true)
})
