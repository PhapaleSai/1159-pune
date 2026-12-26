import { test, expect } from 'vitest'
import { THOUGHTS, JOKES } from '../src/thoughts.js'
import { drawEndCard, endLayout, wrapText, balance, END_LINES, END_THANKS } from '../src/layers/endcard.js'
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
  expect(draw(0.3).texts.length).toBeGreaterThan(0)
  expect(draw(0.3).texts.length).toBeLessThan(draw(0.7).texts.length)
  expect(draw(0.7).texts.length).toBeLessThan(draw(1).texts.length)
})

test('the wish, the thought, the thanks and the joke are all there at the end', () => {
  const said = draw(1).texts.join(' ')
  for (const bit of [END_LINES[0], 'people you love', END_THANKS, 'Joke of the day']) expect(said).toContain(bit)
})

test('long lines are broken to fit and lose no words', () => {
  const ctx = fakeCtx()
  const lines = wrapText(ctx, 'one two three four five six seven', 80)
  expect(lines.length).toBeGreaterThan(1)
  expect(lines.join(' ')).toBe('one two three four five six seven')
  for (const l of lines) expect(l.length * 6).toBeLessThanOrEqual(80)
})

test('a wrapped line leaves nothing stranded on its own', () => {
  const ctx = fakeCtx()
  const str = 'a clear mind begins with one deep slow breath 🌼'
  const max = (str.length - 3) * 6
  expect(wrapText(ctx, str, max)[1].length).toBeLessThan(5)
  const even = balance(ctx, str, max)
  expect(even.length).toBe(2)
  expect(even[1].length).toBeGreaterThan(12)
  expect(even.join(' ')).toBe(str)
})

test('the thanks waits until the message has been read', () => {
  expect(draw(0.3).texts.join(' ')).not.toContain(END_THANKS)
})

test('the end page is a colour, fully opaque, and not black', () => {
  const stops = draw(1).gradients[0].stops.map(([, c]) => /rgba\((\d+),(\d+),(\d+),([\d.]+)\)/.exec(c).slice(1).map(Number))
  for (const [r, g, b, a] of stops) {
    expect(a).toBe(1)
    expect(r + g + b).toBeGreaterThan(90)
  }
})

test('the positive thought is the biggest thing on the last page, and everything fits above the button', () => {
  for (const [w, h] of [[1366, 768], [420, 900], [360, 640], [1850, 960]]) for (const thought of THOUGHTS) {
    const page = endLayout(fakeCtx(), { w, h, thought, joke: JOKES[0], name: 'Sai' })
    const size = (kind) => page.rows.find(r => r.kind === kind).size
    for (const k of ['wish', 'thanks', 'joke']) expect(size('thought')).toBeGreaterThan(size(k))
    expect(page.bottom).toBeLessThan(h * 0.90)
  }
})
