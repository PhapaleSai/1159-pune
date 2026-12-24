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

test('the film cannot be skipped: a fling still plays at film pace', () => {
  const win = fakeWin(0)
  const s = createScroll({ win })
  s.release()
  win.scrollY = maxOf(win)          // fling straight to the bottom
  let frames = 0
  while (s.read().t < 0.99 && frames < 200000) frames++
  expect(frames).toBeGreaterThan(60 * 60)      // at least 60 seconds at 60fps
  expect(frames).toBeLessThan(60 * 200)        // and not more than ~200
})

test('rewinding is quicker than playing forward', () => {
  const win = fakeWin(0)
  const s = createScroll({ win })
  s.release()
  win.scrollY = maxOf(win)
  let fwd = 0
  while (s.read().t < 0.5 && fwd < 200000) fwd++
  win.scrollY = 0
  let back = 0
  while (s.read().t > 0.01 && back < 200000) back++
  expect(back).toBeLessThan(fwd)
})

test('smoothing approaches the target without overshooting', () => {
  const win = fakeWin(0)
  const s = createScroll({ win })
  s.release()
  win.scrollY = maxOf(win)
  const seen = []
  for (let i = 0; i < 20000; i++) seen.push(s.read().t)
  expect(seen[0]).toBeLessThan(0.5)
  expect(Math.max(...seen)).toBeLessThanOrEqual(1)
  expect(seen.at(-1)).toBeGreaterThan(0.99)
  // monotonic: the film never jerks backwards while running forward
  seen.slice(1).forEach((v, i) => expect(v).toBeGreaterThanOrEqual(seen[i]))
})

test('a flick shows up as a raw jump, while the film itself stays at pace', () => {
  const win = fakeWin(0)
  const s = createScroll({ win })
  s.release()
  s.read()
  win.scrollY = maxOf(win) * 0.95
  const r = s.read()
  expect(r.rawJump).toBeGreaterThan(0.15)
  // `jump` describes what the audio consumes: the film's own step, not the
  // scrollbar's. Reporting the raw delta here is what let a flick fire the
  // whole soundtrack in half a second.
  expect(r.jump).toBeLessThan(0.01)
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
