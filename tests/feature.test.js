import { test, expect } from 'vitest'
import { drawFeatureInto } from '../src/layers/feature.js'
import { fakeCtx } from './helpers/fakeCtx.js'

const RECT = { x: 40, y: 60, w: 300, h: 170 }
const draw = (env = {}) => {
  const ctx = fakeCtx()
  drawFeatureInto(ctx, RECT, { clock: 7.3, reduced: false, ...env })
  return ctx
}

test('nothing it draws is NaN', () => {
  // A non-finite number in a canvas path makes the browser drop that
  // segment silently -- the picture comes out convincingly wrong with no
  // error anywhere. This has bitten this film once already.
  for (const [px, py] of draw().pathPoints) {
    expect(Number.isFinite(px)).toBe(true)
    expect(Number.isFinite(py)).toBe(true)
  }
})

test('it stays inside the television', () => {
  // It is drawn into a rectangle on a wall, not onto the frame.
  const pts = draw().pathPoints
  expect(pts.length).toBeGreaterThan(20)
  const slack = Math.max(RECT.w, RECT.h) * 0.6
  for (const [px] of pts) {
    expect(px).toBeGreaterThan(RECT.x - slack)
    expect(px).toBeLessThan(RECT.x + RECT.w + slack)
  }
})

test('there is somebody standing in it', () => {
  // The old version of this shot was eighteen white bars crawling up a
  // green rectangle -- end credits, which read as a text document. What
  // makes a frame look like a film is a figure in it.
  const pts = draw().pathPoints
  const lower = pts.filter(([, py]) => py > RECT.y + RECT.h * 0.35 && py < RECT.y + RECT.h * 0.95)
  const mid = lower.filter(([px]) => Math.abs(px - (RECT.x + RECT.w * 0.56)) < RECT.w * 0.16)
  expect(mid.length).toBeGreaterThan(8)
})

test('the flash is a beat, not a strobe', () => {
  // It fires on the cut of the score, and most of the time there is no
  // flash at all: a screen that strobes constantly is a fault, not drama.
  let lit = 0
  const N = 200
  for (let i = 0; i < N; i++) {
    const ctx = fakeCtx()
    drawFeatureInto(ctx, RECT, { clock: i * 0.1, reduced: false })
    if (ctx.styles.some(st => typeof st === 'string' && /rgba\(238,244,255,0\.[3-9]/.test(st))) lit++
  }
  expect(lit).toBeGreaterThan(0)
  expect(lit / N).toBeLessThan(0.3)
})
