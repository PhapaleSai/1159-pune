import { test, expect } from 'vitest'
import { POSES, poseAt, anarState, drawJethalal } from '../src/layers/jethalal.js'
import { fakeCtx } from './helpers/fakeCtx.js'
import { envAt } from './helpers/envAt.js'

test('the five beats land on the spec timings', () => {
  expect(poseAt(0.27).offstage).toBe(true)
  expect(poseAt(0.34).leanIn).toBeGreaterThan(poseAt(0.30).leanIn)
  expect(anarState(0.40).lit).toBe(false)
  expect(anarState(0.45).flash).toBeGreaterThan(0.5)
  expect(poseAt(0.455).offstage).toBe(true)
  expect(poseAt(0.50).offstage).toBe(false)
})

test('the anar keeps burning after the gag', () => {
  expect(anarState(0.51).lit).toBe(true)
  expect(anarState(0.60).lit).toBe(true)
  expect(anarState(0.85).lit).toBe(true)
})

test('the window stays lit but nothing moves after 0.52', () => {
  expect(poseAt(0.60)).toEqual(poseAt(0.85))
})

test('scrubbing backwards reproduces the pose exactly', () => {
  expect(poseAt(0.44)).toEqual(poseAt(0.44))
  const fwd = [0.30, 0.40, 0.50].map(poseAt)
  const back = [0.50, 0.40, 0.30].map(poseAt).reverse()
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
    const p = poseAt(0.28 + (i / 120) * 0.24)
    expect(Number.isFinite(p.bodyY)).toBe(true)
    expect(Number.isFinite(p.leanIn)).toBe(true)
    expect(typeof p.offstage).toBe('boolean')
  }
  expect(POSES.length).toBeGreaterThanOrEqual(5)
})
