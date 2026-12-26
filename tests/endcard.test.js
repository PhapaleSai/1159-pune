import { test, expect } from 'vitest'
import { drawEndCard, lineAlpha, END_LINES, END_THANKS } from '../src/layers/endcard.js'
import { fakeCtx } from './helpers/fakeCtx.js'

const draw = (epilogue) => {
  const ctx = fakeCtx()
  drawEndCard(ctx, { w: 420, h: 900, reduced: true, finaleState: { epilogue } })
  return ctx
}

test('nothing is drawn before the end page is due', () => {
  expect(draw(0).calls.length).toBe(0)
})

test('the lines arrive one after another, not all at once', () => {
  expect(lineAlpha(0, 0.25)).toBeGreaterThan(0)
  expect(lineAlpha(2, 0.25)).toBe(0)
  expect(lineAlpha(2, 1)).toBe(1)
})

test('the whole message and the thanks are there at the end', () => {
  const texts = draw(1).texts
  for (const line of END_LINES) expect(texts).toContain(line)
  expect(texts).toContain(END_THANKS)
})

test('the thanks waits until the message has been read', () => {
  expect(draw(0.3).texts).not.toContain(END_THANKS)
})

test('the end page is a colour, fully opaque, and not black', () => {
  const stops = draw(1).gradients[0].stops.map(([, c]) => /rgba\((\d+),(\d+),(\d+),([\d.]+)\)/.exec(c).slice(1).map(Number))
  for (const [r, g, b, a] of stops) {
    expect(a).toBe(1)
    expect(r + g + b).toBeGreaterThan(90)
  }
})
