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

/** Plays the film at a given frame rate and returns how many SECONDS it took. */
function runToEnd (s, fps, until = 0.99) {
  const dt = 1 / fps
  let now = 0
  while (s.read(now).t < until && now < 600) now += dt
  return now
}

test('the film cannot be skipped: a fling still plays at film pace', () => {
  const win = fakeWin(0)
  const s = createScroll({ win })
  s.release()
  win.scrollY = maxOf(win)
  const seconds = runToEnd(s, 60)
  expect(seconds).toBeGreaterThan(60)
  expect(seconds).toBeLessThan(170)
})

test('the running time does not depend on the frame rate', () => {
  // Paced per frame, the same film takes twice as long on a 30fps phone.
  const mk = () => {
    const win = fakeWin(0)
    const sc = createScroll({ win })
    sc.release()
    win.scrollY = maxOf(win)
    return sc
  }
  const fast = runToEnd(mk(), 60)
  const slow = runToEnd(mk(), 30)
  expect(Math.abs(fast - slow)).toBeLessThan(fast * 0.12)
})

test('rewinding is quicker than playing forward', () => {
  const win = fakeWin(0)
  const s = createScroll({ win })
  s.release()
  win.scrollY = maxOf(win)
  let now = 0
  while (s.read(now).t < 0.5 && now < 600) now += 1 / 60
  const fwd = now
  win.scrollY = 0
  const start = now
  while (s.read(now).t > 0.01 && now < 1200) now += 1 / 60
  expect(now - start).toBeLessThan(fwd)
})

test('smoothing approaches the target without overshooting', () => {
  const win = fakeWin(0)
  const s = createScroll({ win })
  s.release()
  win.scrollY = maxOf(win)
  const seen = []
  for (let i = 0; i < 20000; i++) seen.push(s.read(i / 60).t)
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
  s.read(0)
  win.scrollY = maxOf(win) * 0.95
  const r = s.read(1 / 60)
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
  s.read(0)
  win.scrollY = maxOf(win) * 0.02
  expect(s.read(1 / 60).jump).toBeLessThan(0.15)
})

test('release unlocks the page', () => {
  const win = fakeWin(0)
  const s = createScroll({ win })
  expect(win.document.body.style.overflow).toBe('hidden')
  s.release()
  expect(s.locked).toBe(false)
  expect(win.document.body.style.overflow).toBe('')
})
