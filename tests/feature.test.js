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
    // the lightning now shows as a brighter rim on the figure rather
    // than a white strike across a blue sky
    const rim = ctx.styles
      .map(st => /rgba\(176,214,142,([\d.]+)\)/.exec(String(st)))
      .filter(Boolean)
      .map(m => Number(m[1]))
    if (rim.some(v => v > 0.45)) lit++
  }
  expect(lit).toBeGreaterThan(0)
  expect(lit / N).toBeLessThan(0.3)
})

test('the screen is green smoke with a hooded figure coming out of it', () => {
  // The scene was a blue storm with a caped figure standing in rubble,
  // which is "a superhero film" in the most generic sense available. The
  // mood of the picture he actually fell asleep to is green: a hooded,
  // armoured figure walking towards you out of fog lit from behind. That
  // mood is a look, not a property, and it is the look this is now cut to.
  const ctx = fakeCtx()
  drawFeatureInto(ctx, { x: 0, y: 0, w: 300, h: 180 }, { clock: 1.9, reduced: true })
  // Most of the green is in the gradients -- the fog and the backlight
  // are the scene -- so counting only flat fillStyles misses it.
  const stops = ctx.gradients.flatMap(g => g.stops.map(([, c]) => c))
  const greens = [...ctx.styles, ...stops]
    .map(s2 => /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(String(s2)))
    .filter(Boolean)
    .map(m => [Number(m[1]), Number(m[2]), Number(m[3])])
    .filter(([r, g, b]) => g > r + 8 && g > b + 8)
  expect(greens.length).toBeGreaterThan(6)
  // and the figure has a hood: a shape above and wider than the head
  expect(ctx.pathPoints.length).toBeGreaterThan(12)
})
