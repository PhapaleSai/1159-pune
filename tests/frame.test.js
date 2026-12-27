import { test, expect } from 'vitest'
import { barHeight, FRAME_ASPECT, drawFrame, promptAlpha, tapSpot } from '../src/layers/frame.js'
import { fakeCtx } from './helpers/fakeCtx.js'
import { transitionAt, edgeFade, fogSpan, SHOTS } from '../src/film.js'

test('a phone held upright gives the whole screen to the picture', () => {
  // The bars were a fifth of a phone's screen, and black.
  expect(barHeight(420, 900)).toBe(0)
})

test('a wide screen gets the real cinema aspect', () => {
  const bar = barHeight(1600, 1000)
  expect(1600 / (1000 - bar * 2)).toBeCloseTo(FRAME_ASPECT, 2)
})

test('a frame already wider than the matte gets no bars', () => {
  expect(barHeight(1920, 800)).toBe(0)
})

test('the matte is painted last, so nothing draws over the bars', () => {
  const ctx = fakeCtx()
  drawFrame(ctx, { w: 1600, h: 1000, s: 0.5, reduced: true })
  const bars = ctx.styles.slice(-2)
  expect(bars).toEqual(['1|#000', '1|#000'])
})

test('a scene change comes through fog, never through black', () => {
  // It used to dip to black, and six seconds of the film were a black
  // rectangle with a word on it. Black reads as the film stopping; fog
  // reads as weather, which is what December in Pune actually does.
  const blackest = (s) => {
    const ctx = fakeCtx()
    drawFrame(ctx, { w: 420, h: 900, s, reduced: true, clock: 4 })
    return Math.max(0, ...ctx.styles
      .map(st => typeof st === 'string' ? /rgba\(0,0,0,([0-9.]+)\)/.exec(st) : null)
      .filter(Boolean)
      .map(m => Number(m[1])))
  }
  expect(blackest(0.3005)).toBe(0)   // mid-film: no black frame anywhere
  expect(blackest(0.0005)).toBe(0)   // nor at the open, behind the curtain
})

test('the tap prompt appears only once the film is actually waiting', () => {
  const texts = (env) => {
    const ctx = fakeCtx()
    drawFrame(ctx, { w: 420, h: 900, s: 0.5, reduced: true, ...env })
    return ctx.calls.filter(c => c === 'fillText').length
  }
  expect(texts({ askTap: false })).toBe(0)
  expect(texts({ askTap: true, heldFor: 2 })).toBeGreaterThan(0)
})

test('fog rolls in before a cut and eases out after it', () => {
  // It used to snap to full at the cut and then crawl off in a straight
  // line -- which is what "the transition is not smooth" looks like. A
  // wash has to arrive as well as leave, and neither end can be a corner.
  const at = 0.4405
  const i = SHOTS.findIndex(x => x.at === at)
  const { rise, fall } = fogSpan(i)
  expect(transitionAt(at)).toBeGreaterThan(0.95)
  expect(transitionAt(at - rise * 0.4)).toBeGreaterThan(0.05)   // already arriving
  expect(transitionAt(at - rise * 0.4)).toBeLessThan(0.95)
  // no corners: the slope at both ends tends to zero
  const slope = (a, b) => Math.abs(transitionAt(b) - transitionAt(a))
  expect(slope(at - rise * 0.98, at - rise * 0.9)).toBeLessThan(slope(at - rise * 0.54, at - rise * 0.46))
  expect(slope(at + fall * 0.9, at + fall * 0.98)).toBeLessThan(slope(at + fall * 0.46, at + fall * 0.54))
})

test('the film opens out of fog, not out of a black screen', () => {
  // The curtain used to part on a black rectangle, and the first title
  // card sat on black too. Two of the first three things you see were
  // nothing at all.
  expect(edgeFade(0)).toBe(0)
})

test('once the tap prompt is up, it stays readable', () => {
  // It used to pulse down to about a tenth of full strength, in a thin
  // handwriting face, with nothing behind it, over a city made of lights.
  // At the bottom of that pulse it simply was not there.
  for (let t = 2; t < 12; t += 0.07) {
    expect(promptAlpha(t, false)).toBeGreaterThan(0.6)
    expect(promptAlpha(t, false)).toBeLessThanOrEqual(1)
  }
  expect(promptAlpha(0.5, false)).toBe(0)     // not before the film has settled
  expect(promptAlpha(8, true)).toBeGreaterThan(0.6)  // and no flicker if motion is reduced
})

test('the tap prompt is big enough to notice on a phone, on screen, and clear of the caption', () => {
  for (const [w, h] of [[280, 653], [360, 640], [420, 900], [844, 390], [1366, 768]]) {
    const ctx = fakeCtx()
    const sizes = []
    ctx.fillText = (str) => { if (/tap to continue/i.test(str)) sizes.push(parseFloat(ctx.font)) }
    drawFrame(ctx, { w, h, s: 0.5, reduced: true, askTap: true, heldFor: 3 })
    expect(sizes[0], `${w}x${h}`).toBeGreaterThanOrEqual(Math.min(22, w * 0.07))
    const spot = tapSpot(w, h)
    expect(spot.y + spot.fs).toBeLessThan(h * (h > w ? 0.86 : 0.93))
  }
})
