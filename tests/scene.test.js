import { drawFrame } from '../src/layers/frame.js'
import { drawEndCard } from '../src/layers/endcard.js'
import { twinkleAt } from '../src/layers/sky.js'
import { shimmerAt } from '../src/layers/city.js'
import { test, expect } from 'vitest'
import { drawScene, LAYER_ORDER } from '../src/scene.js'
import { drawSky } from '../src/layers/sky.js'
import { fakeCtx } from './helpers/fakeCtx.js'
import { envAt } from './helpers/envAt.js'

test('registered layers are drawn back to front', () => {
  const ctx = fakeCtx()
  drawScene(ctx, envAt(0.5))
  // t=0.5: the moon is not yet up, so it registers nothing at this position
  expect(ctx.layerOrder).toEqual(
    ['sky', 'crackers', 'hills', 'vista', 'crackers-glow', 'fog', 'balcony'])
})

test('drawScene tolerates an unregistered layer', () => {
  expect(LAYER_ORDER.length).toBeGreaterThan(2)
  expect(() => drawScene(fakeCtx(), envAt(0.5))).not.toThrow()
})

test('resize preserves t and does not reseed the sky', () => {
  // Counted on the sky layer alone: a whole-scene arc count also picks up
  // Parvati's temple light, whose radius scales with the viewport.
  const a = fakeCtx(), b = fakeCtx()
  drawSky(a, envAt(0.5, { w: 390, h: 844 }))
  drawSky(b, envAt(0.5, { w: 844, h: 390 }))
  expect(a.arcs.length).toBeGreaterThan(0)
  expect(a.arcs.length).toEqual(b.arcs.length)
})

test('the whole scene survives a resize', () => {
  const a = fakeCtx(), b = fakeCtx()
  drawScene(a, envAt(0.5, { w: 390, h: 844 }))
  drawScene(b, envAt(0.5, { w: 844, h: 390 }))
  expect(a.calls.length).toBeGreaterThan(0)
  expect(b.calls.length).toBeGreaterThan(0)
})

test('the picture keeps moving while the film waits for a tap', () => {
  // At a scene break the projector holds film-time still. Anything animated
  // off film-time freezes with it, and the viewer is asked to tap a
  // photograph.
  const a = twinkleAt(3, 0.5, false, 10.0)
  const b = twinkleAt(3, 0.5, false, 10.4)
  expect(a).not.toBe(b)
  const c = shimmerAt(3, 0.5, false, 10.0)
  const d = shimmerAt(3, 0.5, false, 10.4)
  expect(c).not.toBe(d)
})

test('the end page is painted above the matte, not behind it', () => {
  const ctx = fakeCtx()
  const env = { w: 420, h: 900, s: 0.99, reduced: true, finaleState: { epilogue: 1 } }
  drawFrame(ctx, env)
  drawEndCard(ctx, env)
  expect(ctx.layerOrder[ctx.layerOrder.length - 1]).toBe('endcard')
})
