import { skyBursts, emberLabelAt, emberPoint } from '../src/layers/finaleLayer.js'
import { hillLayout } from '../src/layers/hilltop.js'
import { test, expect } from 'vitest'
import { createFinale, emberAt, ASSEMBLE_S, HOLD_S, FADE_S } from '../src/finale.js'
import { CODA_S } from '../src/coda.js'

test('the ember drifts to the glass and then waits', () => {
  expect(emberAt(0).y).toBeGreaterThan(emberAt(1).y)   // rises toward the window
  expect(emberAt(1).waiting).toBe(true)
  expect(emberAt(0.4).waiting).toBe(false)
})

test('nothing bursts until it is touched', () => {
  const f = createFinale()
  f.update(1, 0)
  expect(f.burst).toBe(false)
  expect(f.progress).toBe(0)
})

test('touching it only works once it has reached the glass', () => {
  const f = createFinale()
  f.update(0.3, 0)
  expect(f.touch()).toBe(false)
  f.update(1, 0)
  expect(f.touch()).toBe(true)
  expect(f.burst).toBe(true)
  expect(f.touch()).toBe(false)      // it only bursts once
})

test('after the burst the message assembles over a couple of seconds', () => {
  const f = createFinale()
  f.update(1, 0)
  f.touch()
  f.update(1, 0.5)
  const early = f.progress
  f.update(1, 2.5)
  expect(f.progress).toBeGreaterThan(early)
  expect(f.progress).toBeLessThanOrEqual(1)
})

test('the last frame keeps celebrating instead of freezing', () => {
  // the film ends held on this image; a static picture is a screenshot
  const a = skyBursts(3.0, false)
  const b = skyBursts(4.4, false)
  expect(a.length).toBeGreaterThan(0)
  expect(JSON.stringify(a)).not.toBe(JSON.stringify(b))
})

test('reduced motion gets a still night sky', () => {
  expect(skyBursts(3.0, true)).toEqual([])
})

test('the greeting is held long enough to read before the end page', () => {
  const fin = createFinale()
  fin.update(1, 0)
  expect(fin.touch()).toBe(true)
  fin.update(1, ASSEMBLE_S + 1)
  expect(fin.epilogue).toBe(0)                 // still reading the greeting
  fin.update(1, ASSEMBLE_S + HOLD_S + CODA_S + 0.1)
  expect(fin.epilogue).toBeGreaterThan(0)      // it begins
  fin.update(1, ASSEMBLE_S + HOLD_S + CODA_S + FADE_S)
  expect(fin.epilogue).toBe(1)
})

test('there is no end page until the firework is touched', () => {
  const fin = createFinale()
  fin.update(1, 99)
  expect(fin.epilogue).toBe(0)
})

test('the ember comes to him, not to the middle of the frame', () => {
  // He stands at the rail around x = 0.33. The whole beat is a firecracker
  // drifting over to HIM so he can reach out and touch it; it used to stop
  // in the centre of the picture, nowhere near him.
  const landed = emberAt(1)
  expect(landed.x).toBeGreaterThan(0.33)
  expect(landed.x).toBeLessThan(0.50)
  expect(landed.y).toBeGreaterThan(0.68)   // down at the rail, within reach
  expect(landed.y).toBeLessThan(0.84)
})

test('it arrives from out over the city, below and to the side', () => {
  const start = emberAt(0)
  expect(start.y).toBeGreaterThan(landedY())
  expect(start.x).toBeGreaterThan(emberAt(1).x)
  function landedY () { return emberAt(1).y }
})

test('the ember says what to do with it, once it has settled', () => {
  // The one thing the viewer has to DO in the whole film, and nothing on
  // screen said so. The label waits until the ember has arrived -- an
  // instruction attached to something still flying across the frame is
  // an instruction about a moving target.
  expect(emberLabelAt({ r: 1.0, pulse: true }, 1)).toBeGreaterThan(0.7)
  expect(emberLabelAt({ r: 0.5, pulse: false }, 0.4)).toBe(0)   // still on its way
})

test('the sky over the ending is actually busy', () => {
  // At the end of the film the whole city is letting off fireworks. Two
  // or three faint puffs at a time is a quiet Tuesday, not midnight.
  let most = 0
  let everColoured = false
  for (let t = 0; t < 30; t += 0.07) {
    const b = skyBursts(t, false)
    most = Math.max(most, b.length)
    if (b.some(x => x.hue !== undefined)) everColoured = true
  }
  expect(most).toBeGreaterThanOrEqual(5)
  expect(everColoured).toBe(true)
})

test('fireworks go up before they go off', () => {
  // A burst that simply appears in the sky is a flash. One that is
  // thrown up from the rooftops, slows, and then opens is a firework.
  const seen = new Set()
  for (let t = 0; t < 30; t += 0.03) {
    for (const b of skyBursts(t, false)) if (b.rising !== undefined) seen.add(b.rising)
  }
  expect(seen.has(true)).toBe(true)
  expect(seen.has(false)).toBe(true)
})


test('the ember comes to his hand, on any screen', () => {
  for (const [w, h] of [[420, 900], [1850, 960], [1366, 768]]) {
    const { ex, ey } = emberPoint(emberAt(1), { w, h })
    const { hand, H } = hillLayout(w, h)
    expect(Math.hypot(ex - hand.x, ey - hand.y)).toBeLessThan(H * 0.15)
  }
})
