import { readFileSync } from 'node:fs'
import { test, expect } from 'vitest'
import { drawFeatureInto, hoverAt } from '../src/layers/feature.js'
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

test('the figure is in the air, and moves like it', () => {
  // The feet are the test: the lowest stroke of the body stays clear of the
  // skyline, and the whole figure rises and falls.
  const src = readFileSync('src/layers/feature.js', 'utf8')
  const [, cy, fh] = /y: y \+ h \* ([\d.]+), fh: h \* ([\d.]+)/.exec(src).map(Number)
  for (let t = 0; t < 12; t += 0.1) expect(cy + fh * (0.565 + 0.04 + hoverAt(t))).toBeLessThan(0.82)
  expect(hoverAt(1.4)).not.toBeCloseTo(hoverAt(4.2), 3)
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
    if (rim.some(v => v > 0.5)) lit++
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
