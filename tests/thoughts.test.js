import { test, expect } from 'vitest'
import { THOUGHTS, JOKES, deal } from '../src/thoughts.js'

const box = () => { const m = new Map(); return { getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) } }

test('there are fifty of each and no two are the same', () => {
  for (const pack of [THOUGHTS, JOKES]) {
    expect(pack.length).toBe(50)
    expect(new Set(pack).size).toBe(50)
    for (const line of pack) expect(line.length).toBeLessThan(90)
  }
})

test('nothing repeats until everything has been seen', () => {
  const store = box()
  const got = Array.from({ length: 50 }, () => deal(JOKES, 'j', store))
  expect(new Set(got).size).toBe(50)
  expect(deal(JOKES, 'j', store)).not.toBe(got[49])     // nor twice running
})

test('it still deals when nothing can be stored', () => {
  const locked = { getItem () { throw new Error('no') }, setItem () { throw new Error('no') } }
  expect(JOKES).toContain(deal(JOKES, 'j', locked))
  expect(JOKES).toContain(deal(JOKES, 'j', undefined))
  const junk = box(); junk.setItem('j', '{"a":1}')
  expect(JOKES).toContain(deal(JOKES, 'j', junk))
})
