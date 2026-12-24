import { test, expect } from 'vitest'
import { createScroll } from '../src/scroll.js'

function fakeWin (scrollY = 0) {
  return {
    scrollY,
    innerHeight: 844,
    history: { scrollRestoration: 'auto' },
    document: { documentElement: { style: {}, scrollHeight: 844 * 7 }, body: { style: {} } },
    scrollTo (_x, y) { this.scrollY = y },
    addEventListener () {},
    removeEventListener () {}
  }
}
const maxOf = (win) => win.document.documentElement.scrollHeight - win.innerHeight

test('starts locked at zero and ignores a restored scroll position', () => {
  const win = fakeWin(3000)
  const s = createScroll({ win })
  expect(s.locked).toBe(true)
  expect(s.read().t).toBe(0)
})

test('smoothing approaches the target without overshooting', () => {
  const win = fakeWin(0)
  const s = createScroll({ win })
  s.release()
  win.scrollY = maxOf(win)
  const seen = []
  for (let i = 0; i < 60; i++) seen.push(s.read().t)
  expect(seen[0]).toBeLessThan(0.5)
  expect(Math.max(...seen)).toBeLessThanOrEqual(1)
  expect(seen.at(-1)).toBeGreaterThan(0.99)
})

test('reports a big flick as a jump', () => {
  const win = fakeWin(0)
  const s = createScroll({ win })
  s.release()
  s.read()
  win.scrollY = maxOf(win) * 0.95
  expect(s.read().jump).toBeGreaterThan(0.15)
})

test('a gentle scroll is not reported as a jump', () => {
  const win = fakeWin(0)
  const s = createScroll({ win })
  s.release()
  s.read()
  win.scrollY = maxOf(win) * 0.02
  expect(s.read().jump).toBeLessThan(0.15)
})

test('release unlocks the page', () => {
  const win = fakeWin(0)
  const s = createScroll({ win })
  expect(win.document.body.style.overflow).toBe('hidden')
  s.release()
  expect(s.locked).toBe(false)
  expect(win.document.body.style.overflow).toBe('')
})
