import { test, expect } from 'vitest'
import { createProjector } from '../src/projector.js'
import { SHOTS } from '../src/film.js'

const run = (p, seconds, step = 1 / 60) => {
  for (let t = 0; t < seconds; t += step) p.update(step)
}

test('nothing moves until the film is started', () => {
  const p = createProjector()
  run(p, 5)
  expect(p.s).toBe(0)
})

test('a shot plays itself: no input needed inside a scene', () => {
  const p = createProjector()
  p.start()
  run(p, SHOTS[0].secs + 0.5)
  expect(p.shot).toBe(1)        // moved on by itself
  expect(p.waiting).toBe(false)
})

test('the film stops and waits at a scene break', () => {
  const p = createProjector()
  p.start()
  const firstBreak = SHOTS.findIndex(sh => sh.endsScene)
  const upTo = SHOTS.slice(0, firstBreak + 1).reduce((a, s) => a + s.secs, 0)
  run(p, upTo + 2)
  expect(p.waiting).toBe(true)
  expect(p.shot).toBe(firstBreak)        // the shot that ends the scene
  const heldAt = p.s
  run(p, 10)
  expect(p.s).toBe(heldAt)      // and it really does hold
})

test('a tap moves it on, and only while it is waiting', () => {
  const p = createProjector()
  p.start()
  expect(p.advance()).toBe(false)   // mid-shot, a tap does nothing
  const firstBreak = SHOTS.findIndex(sh => sh.endsScene)
  const upTo = SHOTS.slice(0, firstBreak + 1).reduce((a, s) => a + s.secs, 0)
  run(p, upTo + 2)
  expect(p.advance()).toBe(true)
  expect(p.waiting).toBe(false)
  run(p, 1.5)                   // the fog rolls in, then the next scene
  expect(p.shot).toBe(firstBreak + 1)
})

test('the whole film plays through in under three and a half minutes', () => {
  const p = createProjector()
  p.start()
  let t = 0
  while (!p.done && t < 400) {
    p.update(1 / 60)
    if (p.waiting) p.advance()
    t += 1 / 60
  }
  expect(t).toBeGreaterThan(90)
  expect(t).toBeLessThan(205)
})

test('a dropped frame does not skip the film forward', () => {
  const p = createProjector()
  p.start()
  p.update(30)                 // tab was in the background for half a minute
  expect(p.shot).toBe(0)
})

test('it asks for a tap two or three times, not eight', () => {
  // eight interruptions is not a film, it is a slideshow
  const breaks = SHOTS.filter(sh => sh.endsScene).length
  expect(breaks).toBeGreaterThanOrEqual(1)
  expect(breaks).toBeLessThanOrEqual(3)
})
