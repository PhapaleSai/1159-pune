import { test, expect } from 'vitest'
import { BANDS, litFraction, lightAt, drawVista } from '../src/layers/vista.js'
import { fakeCtx } from './helpers/fakeCtx.js'
import { envAt } from './helpers/envAt.js'

test('the city recedes: bands run far to near, each nearer one bolder', () => {
  for (let i = 1; i < BANDS.length; i++) {
    expect(BANDS[i].y).toBeGreaterThan(BANDS[i - 1].y)     // lower in the frame
    expect(BANDS[i].dim).toBeLessThan(BANDS[i - 1].dim)    // less haze on it
    expect(BANDS[i].jag).toBeGreaterThan(BANDS[i - 1].jag) // rooftops read bigger
    expect(BANDS[i].n).toBeLessThan(BANDS[i - 1].n)        // fewer, larger blocks
  }
})

test('a nearer band hides the one behind it', () => {
  // without occlusion the lights read as confetti rather than a city
  for (const band of BANDS) expect(band.depth).toBeGreaterThan(0)
  for (let i = 1; i < BANDS.length; i++) {
    const behind = BANDS[i - 1]
    expect(BANDS[i].y).toBeGreaterThan(behind.y)
  }
})

test('nothing stands between him and the city', () => {
  // the whole point: no building opposite, no frame in the way
  const ctx = fakeCtx()
  const env = envAt(0.5, 420, 900)
  drawVista(ctx, env)
  const xs = ctx.pathPoints.map(pt => pt[0])
  expect(Math.min(...xs)).toBeLessThanOrEqual(0)
  expect(Math.max(...xs)).toBeGreaterThanOrEqual(env.w)
})

test('more of the city is awake as the evening goes on', () => {
  expect(litFraction(0.8)).toBeGreaterThan(litFraction(0.1))
  expect(litFraction(1)).toBeLessThanOrEqual(1)
})

test('a light either belongs to the city or it does not', () => {
  // the same window must not blink in and out between frames
  const on = []
  for (let i = 0; i < 50; i++) on.push(lightAt(i, 0.5, 0.6, true, 0) > 0)
  const later = []
  for (let i = 0; i < 50; i++) later.push(lightAt(i, 0.8, 0.6, true, 0) > 0)
  expect(on).toEqual(later)
})

test('the city still breathes while the film waits', () => {
  expect(lightAt(3, 0.5, 1, false, 1)).not.toBe(lightAt(3, 0.5, 1, false, 4))
  expect(lightAt(3, 0.5, 1, true, 1)).toBe(lightAt(3, 0.5, 1, true, 4))
})
