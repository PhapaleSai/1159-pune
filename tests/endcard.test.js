import { test, expect } from 'vitest'
import { THOUGHTS, JOKES } from '../src/thoughts.js'
import { drawEndCard, endLayout, curtainAt, foldAt, sealAt, wrapText, balance, END_LINES, END_THANKS } from '../src/layers/endcard.js'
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
  expect(draw(0.6).texts.length).toBeGreaterThan(0)
  expect(draw(0.6).texts.length).toBeLessThan(draw(0.75).texts.length)
  expect(draw(0.75).texts.length).toBeLessThan(draw(1).texts.length)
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
  expect(draw(0.6).texts.join(' ')).not.toContain(END_THANKS)
})

test('the curtain closes over the sleeping boy, and only then are there words', () => {
  expect(curtainAt(0)).toBe(0)
  expect(curtainAt(0.2)).toBeGreaterThan(0)
  expect(curtainAt(0.2)).toBeLessThan(1)
  let e = 0
  while (curtainAt(e) < 1) e += 0.01
  expect(e).toBeLessThan(0.5)
  for (let k = 0.01; k < e; k += 0.02) expect(draw(k).texts, `at ${k}`).toEqual([])
  expect(draw(e + 0.1).texts.length).toBeGreaterThan(0)
})

test('the positive thought is the biggest thing on the last page, and everything fits above the button', () => {
  for (const [w, h] of [[1366, 768], [420, 900], [360, 640], [1850, 960]]) for (const thought of THOUGHTS) {
    const page = endLayout(fakeCtx(), { w, h, thought, joke: JOKES[0], name: 'Sai' })
    const size = (kind) => page.rows.find(r => r.kind === kind).size
    for (const k of ['wish', 'thanks', 'joke']) expect(size('thought')).toBeGreaterThan(size(k))
    expect(page.bottom).toBeLessThan(h * 0.90)
    expect(page.rows[0].top).toBeGreaterThan(h * 0.07 + 13)      // below the gold fringe
  }
})

test('the credits are the last thing on the page, and give credit where it is due', () => {
  for (const [w, h] of [[1366, 768], [420, 900], [360, 640]]) {
    const rows = endLayout(fakeCtx(), { w, h, thought: THOUGHTS[0], joke: JOKES[0], name: 'Sai' }).rows
    const first = rows.findIndex(r => r.kind === 'credit')
    expect(first).toBeGreaterThan(rows.findIndex(r => r.kind === 'joke'))
    expect(rows.slice(first).every(r => r.kind === 'credit')).toBe(true)
    const roll = rows.slice(first).map(r => r.text).join(' ')
    expect(roll).toMatch(/Starring :- Sai's Family, Gunesh & Vishal.*Writer :- Sai Phapale.*Director :- Claude.*DOP :- Claude.*Light Man :- Claude.*Everything Else :- Claude/)
    expect(roll).toMatch(/😂|🤣/u)
  }
})

test('the words are on a letter, inside its edges and clear of the seal', () => {
  for (const [w, h] of [[1366, 768], [420, 900], [360, 640], [320, 568], [280, 653], [844, 390], [568, 320]]) for (const thought of THOUGHTS) {
    const ctx = fakeCtx()
    const { rows, bottom, paper } = endLayout(ctx, { w, h, thought, joke: JOKES[0], name: 'Sai' })
    expect(paper.x).toBeGreaterThan(0)
    expect(paper.x + paper.w).toBeLessThan(w)
    expect(paper.y + paper.h).toBeLessThanOrEqual(h)
    expect(rows[0].top).toBeGreaterThan(paper.y)
    expect(bottom).toBeLessThanOrEqual(sealAt(h).top)
    for (const r of rows) { ctx.font = r.font; expect(ctx.measureText(r.text).width).toBeLessThan(paper.w) }
  }
})

test('the letter folds shut, and once it is shut nothing on it can be read but the seal', () => {
  expect(foldAt(0)).toEqual({ bottom: 0, top: 0 })
  expect(foldAt(1)).toEqual({ bottom: 1, top: 1 })
  expect(foldAt(0.25).bottom).toBeGreaterThan(foldAt(0.25).top)       // one fold, then the other
  const ctx = fakeCtx()
  drawEndCard(ctx, { w: 420, h: 900, reduced: true, finaleState: { epilogue: 1 }, closing: 1 })
  expect(ctx.texts.join(' ')).not.toMatch(/Joke|Writer/)
  expect(ctx.texts.join(' ')).toMatch(/2027/)
})

test('the credits are bigger than the joke, and every name in them is marked', () => {
  for (const [w, h] of [[1366, 768], [420, 900], [360, 640]]) {
    const ctx = fakeCtx()
    const { rows } = endLayout(ctx, { w, h, thought: THOUGHTS[0], joke: JOKES[0], name: 'Sai' })
    const size = (kind) => rows.find(r => r.kind === kind).size
    expect(size('credit')).toBeGreaterThan(size('joke'))
    drawEndCard(ctx, { w, h, reduced: true, finaleState: { epilogue: 1 } })
    expect(ctx.texts.filter(t => t === 'Claude').length).toBe(4)
    expect(ctx.texts.filter(t => t === 'Sai Phapale').length).toBe(1)
  }
})
