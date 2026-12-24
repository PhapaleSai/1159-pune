import { jethalalRect, windowRect } from '../src/layers/city.js'
import { test, expect } from 'vitest'
import { POSES, poseAt, anarState, drawJethalal } from '../src/layers/jethalal.js'
import { fakeCtx } from './helpers/fakeCtx.js'
import { envAt } from './helpers/envAt.js'

test('the five beats land in order', () => {
  expect(poseAt(0.37).offstage).toBe(true)
  expect(poseAt(0.452).leanIn).toBeGreaterThan(poseAt(0.392).leanIn)
  expect(anarState(0.50).lit).toBe(false)
  expect(anarState(0.56).flash).toBeGreaterThan(0.5)
  expect(poseAt(0.550).offstage).toBe(true)     // it goes off
  expect(poseAt(0.590).offstage).toBe(false)    // he reappears
})

test('the whole gag plays while the camera is on him', () => {
  // Keyed to the old continuous camera, the entire performance happened
  // while the camera was pointed at the hills.
  const onHim = (s) => s >= 0.44 && s <= 0.64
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
    drawJethalal(ctx, envAt(t))
    expect(ctx.calls).not.toContain('fillText')
    expect(ctx.calls).not.toContain('strokeText')
  }
})

test('nothing is drawn before the window lights', () => {
  const ctx = fakeCtx()
  drawJethalal(ctx, envAt(0.20))
  expect(ctx.calls.length).toBe(0)
})

test('the spark is the only hard light before midnight', () => {
  expect(anarState(0.20).flash).toBe(0)
  expect(anarState(0.35).flash).toBe(0)
  expect(anarState(0.60).flash).toBeLessThan(0.2)
})

test('poses interpolate without gaps across the whole act', () => {
  for (let i = 0; i <= 120; i++) {
    const p = poseAt(0.377 + (i / 120) * 0.248)
    expect(Number.isFinite(p.bodyY)).toBe(true)
    expect(Number.isFinite(p.leanIn)).toBe(true)
    expect(typeof p.offstage).toBe('boolean')
  }
  expect(POSES.length).toBeGreaterThanOrEqual(5)
})

test('his window is big enough to hold a close-up', () => {
  const env = envAt(0.5, 420, 900)
  const r = jethalalRect(env)
  const ordinary = windowRect(1, 0, 0, env)
  expect(r.w).toBeGreaterThan(ordinary.w * 3)
  expect(r.h).toBeGreaterThan(ordinary.h * 2.5)
})
