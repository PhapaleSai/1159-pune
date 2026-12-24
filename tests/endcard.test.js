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

test('the greeting does not ghost through the end page', () => {
  // the sparks sat behind the closing words and made them hard to read
  const blacks = draw(1).styles
    .map(st => /rgba\(5,5,9,([0-9.]+)\)/.exec(st))
    .filter(Boolean)
    .map(m => Number(m[1]))
  expect(Math.max(...blacks)).toBeGreaterThan(0.95)
})
