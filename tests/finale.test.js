import { greetPoint, skyBursts, sparkRadius, emberLabelAt, lineDelayAt, sweepAt, greetingBox, wordsAlphaAt } from '../src/layers/finaleLayer.js'
import { RAIL_Y } from '../src/layers/balcony.js'
import { emberPoint } from '../src/layers/finaleLayer.js'
import { readFileSync } from 'node:fs'
import { test, expect } from 'vitest'
import { createFinale, emberAt, sampleTextPoints, ASSEMBLE_S, HOLD_S, FADE_S } from '../src/finale.js'
import { sleeperAt } from '../src/layers/prologue.js'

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

test('the message is sampled into particles, not drawn as a font', () => {
  const pts = sampleTextPoints('HI', {
    width: 60, height: 20,
    getContext: () => ({
      canvas: { width: 60, height: 20 },
      clearRect () {}, fillText () {}, measureText: () => ({ width: 20 }),
      getImageData: () => ({
        // two lit pixels, at (4,4) and (40,12)
        data: (() => { const d = new Uint8ClampedArray(60 * 20 * 4); d[(4 * 60 + 4) * 4 + 3] = 255; d[(12 * 60 + 40) * 4 + 3] = 255; return d })()
      }),
      set font (v) {}, set textAlign (v) {}, set textBaseline (v) {}, set fillStyle (v) {}
    })
  }, { step: 1 })
  expect(pts.length).toBe(2)
  expect(pts[0]).toHaveProperty('x')
  expect(pts[0]).toHaveProperty('y')
})

test('the sleeper wakes, stands and crosses to the window', () => {
  expect(sleeperAt(0).lying).toBe(true)
  expect(sleeperAt(0.45).lying).toBe(true)
  expect(sleeperAt(0.82).lying).toBe(false)
  expect(sleeperAt(1).x).toBeGreaterThan(sleeperAt(0).x)
  expect(sleeperAt(1).lying).toBe(false)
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
  fin.update(1, ASSEMBLE_S + HOLD_S + 0.1)
  expect(fin.epilogue).toBeGreaterThan(0)      // it begins
  fin.update(1, ASSEMBLE_S + HOLD_S + FADE_S)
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

test('spark size is governed by their spacing, not by the screen', () => {
  // On a laptop the greeting turned to mush while the phone looked fine,
  // because the dot grew with the viewport while the gap between sparks
  // did not. Past the point where they would touch, the dot stops growing.
  const phone = sparkRadius(840, 442, 1250, 840)
  const laptop = sparkRadius(2560, 1347, 1750, 1280)
  expect(laptop).toBeGreaterThan(phone)          // still scales up some
  expect(laptop).toBeLessThan(phone * 3)         // but nothing like linearly
  // at every size a spark stays well inside the gap it has to live in,
  // so the strokes read as strokes rather than merging
  for (const [fw, fh, n] of [[840, 442, 1250], [1800, 947, 1750], [2560, 1347, 1750], [3840, 2021, 1750]]) {
    const spacing = Math.sqrt((fw * 0.84 * fh * 0.42 * 0.18) / n)
    expect(sparkRadius(fw, fh, n, Math.min(fw, fh)) * 2).toBeLessThan(spacing)
  }
})

test('the ember says what to do with it, once it has settled', () => {
  // The one thing the viewer has to DO in the whole film, and nothing on
  // screen said so. The label waits until the ember has arrived -- an
  // instruction attached to something still flying across the frame is
  // an instruction about a moving target.
  expect(emberLabelAt({ r: 1.0, pulse: true }, 1)).toBeGreaterThan(0.7)
  expect(emberLabelAt({ r: 0.5, pulse: false }, 0.4)).toBe(0)   // still on its way
})

test('the greeting is sampled from an upright face, not a joined-up one', () => {
  // Cursive rendered as a field of separate dots is the least legible
  // thing you can do to a sentence: the strokes that join the letters
  // become dots exactly like the strokes that form them, and the whole
  // line turns into texture. An upright face with real weight survives
  // being broken into points.
  const src = readFileSync(new URL('../src/finale.js', import.meta.url), 'utf8')
  const fontLine = /ctx\.font = `[^`]*\$\{size\}px ([^`]+)`/.exec(src)
  expect(fontLine).toBeTruthy()
  expect(fontLine[1]).not.toMatch(/cursive|Caveat|script/i)
})

test('the greeting arrives a line at a time', () => {
  // All three lines landing together is a flash, not an animation. The
  // sparks for a lower line wait for the line above it to finish.
  expect(lineDelayAt(0.05)).toBeLessThan(lineDelayAt(0.55))
  expect(lineDelayAt(0.55)).toBeLessThan(lineDelayAt(0.95))
  expect(lineDelayAt(0.95)).toBeLessThan(0.6)   // and the last one still has time to land
})

test('the settled words keep moving', () => {
  // Once the sparks arrive they must not become a static image. A
  // highlight travels through the line, so the greeting is still burning
  // while you read it rather than being a picture of having burnt.
  const a = sweepAt(0, 0.1)
  const b = sweepAt(1.4, 0.1)
  expect(a).not.toBeCloseTo(b, 3)
  // and it is a highlight, not a strobe: never dark, never blinding
  for (let t = 0; t < 12; t += 0.11) {
    for (const x of [0, 0.25, 0.5, 0.75, 1]) {
      expect(sweepAt(t, x)).toBeGreaterThanOrEqual(0)
      expect(sweepAt(t, x)).toBeLessThanOrEqual(1)
    }
  }
})

test('the words are also drawn as words, registered on the sparks', () => {
  // Two goes at this fixed the spark SIZE and then the FONT, and it was
  // still hard to read, because a sentence rendered as a field of dots
  // is a sentence you have to decode. The offscreen canvas the points
  // were sampled from is composited back over them -- so the letterforms
  // are real, and they line up exactly, because they are the same source.
  // What matters is not the numbers but that the two AGREE: the sparks
  // and the letterforms must come from one mapping, or the words drift
  // away from the fire they are made of. Pinning literals here meant
  // the test had to be edited every time the block moved, which is the
  // opposite of a guard.
  const frame = { x: 10, y: 20, w: 800, h: 400 }
  const box = greetingBox(frame)
  const topLeft = greetPoint(frame, { x: 0, y: 0 })
  const botRight = greetPoint(frame, { x: 1, y: 1 })
  expect(topLeft.x).toBeCloseTo(box.x, 6)
  expect(topLeft.y).toBeCloseTo(box.y, 6)
  expect(botRight.x).toBeCloseTo(box.x + box.w, 6)
  expect(botRight.y).toBeCloseTo(box.y + box.h, 6)
})

test('the solid words wait for the sparks to arrive', () => {
  expect(wordsAlphaAt(0.2)).toBe(0)       // still flying
  expect(wordsAlphaAt(0.75)).toBeGreaterThan(0)
  expect(wordsAlphaAt(1)).toBeGreaterThan(0.75)
  expect(wordsAlphaAt(1)).toBeLessThanOrEqual(1)
})

test('the words are added as light, never as a panel', () => {
  // Tinting the glyphs with source-atop painted the whole BOX: that
  // composite applies to everything already underneath it, which at that
  // moment is the entire night. It came out as a pale rectangle with the
  // greeting on it, hung over the city like a signboard.
  const src = readFileSync(new URL('../src/layers/finaleLayer.js', import.meta.url), 'utf8')
  expect(src).not.toMatch(/globalCompositeOperation\s*=\s*'source-atop'/)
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

test('the ember comes to where he actually is', () => {
  // The ember was placed inside the inner title frame while the figures
  // on the hill are placed against the whole canvas. Two coordinate
  // boxes, so it could never arrive: it settled in open sky well above
  // their heads and read as a floating dot.
  const e = emberAt(1)
  const W = 420
  const H = 900
  const { ex, ey } = emberPoint(e, { w: W, h: H, frame: { x: W * 0.06, y: H * 0.10, w: W * 0.88, h: H * 0.52 } })
  // the standing boy on the brow: balcony.js puts him here
  const boyX = W * 0.345
  const headY = H * (RAIL_Y + 0.020) - H * 0.182 * 0.86
  // within arm's reach, not half a screen up
  expect(Math.abs(ex - boyX) / W).toBeLessThan(0.16)
  expect(Math.abs(ey - headY) / H).toBeLessThan(0.10)
})
