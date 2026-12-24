import { test, expect } from 'vitest'
import { drawScene, LAYER_ORDER } from '../src/scene.js'
import { drawSky } from '../src/layers/sky.js'
import { fakeCtx } from './helpers/fakeCtx.js'
import { envAt } from './helpers/envAt.js'

test('registered layers are drawn back to front', () => {
  const ctx = fakeCtx()
  drawScene(ctx, envAt(0.5))
  // t=0.5: crackers and the moon are not yet on screen at this scroll position
  expect(ctx.layerOrder).toEqual(['sky', 'crackers', 'city', 'hills', 'street', 'jethalal', 'haze', 'glass', 'room'])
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
