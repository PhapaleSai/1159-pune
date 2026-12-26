import { test, expect } from 'vitest'
import { SHOTS, shotAt, shotIndexAt, filmCamera, transitionAt, edgeFade } from '../src/film.js'

test('shots tile the whole film without a gap', () => {
  for (let i = 1; i < SHOTS.length; i++) {
    expect(SHOTS[i].at).toBeCloseTo(SHOTS[i - 1].until, 6)
  }
  expect(SHOTS[0].at).toBe(0)
  expect(SHOTS[SHOTS.length - 1].until).toBeCloseTo(1, 6)
})

test('the camera cuts between shots instead of gliding', () => {
  // This is the whole point: a continuous move reads as a pan across a
  // painting, not as a film.
  let cuts = 0
  for (let i = 1; i < SHOTS.length; i++) {
    const before = filmCamera(SHOTS[i].at - 1e-5)
    const after = filmCamera(SHOTS[i].at + 1e-5)
    const jump = Math.abs(before.scale - after.scale) +
                 Math.abs(before.x - after.x) + Math.abs(before.y - after.y)
    if (jump > 0.05) cuts++
  }
  expect(cuts).toBeGreaterThanOrEqual(SHOTS.length - 2)
})

test('a shot holds still enough to be looked at', () => {
  // drift within a shot must be small, or it is a pan again
  for (const sh of SHOTS) {
    expect(Math.abs(sh.scale - sh.to)).toBeLessThan(0.2)
    expect(Math.abs(sh.x - sh.tx)).toBeLessThan(0.08)
    expect(Math.abs(sh.y - sh.ty)).toBeLessThan(0.08)
  }
})

test('every hard cut is covered, or is deliberately hard', () => {
  for (const sh of SHOTS) expect(['cut', 'dip', 'dissolve']).toContain(sh.trans)
})

test('a dip goes to black at the cut and clears in the middle of the shot', () => {
  const dip = SHOTS.find(s => s.trans === 'dip' && s.at > 0)
  expect(transitionAt(dip.at)).toBeGreaterThan(0.9)
  expect(transitionAt((dip.at + dip.until) / 2)).toBeLessThan(0.05)
})

test('the film never goes to black, at either end', () => {
  // It used to open on one. The curtain parted on a black rectangle and
  // the first title card sat on it: two of the first three things you saw
  // were nothing at all. It opens out of fog now, like every other change.
  expect(edgeFade(0)).toBe(0)
  expect(edgeFade(0.5)).toBe(0)
  // the last shot is where the ember waits to be touched: fading out there
  // blacks the picture before the viewer can reach it
  expect(edgeFade(1)).toBe(0)
})

test('the film frames what each beat is about', () => {
  // ported from the continuous camera these shots replaced
  expect(filmCamera(0.02).scale).toBeGreaterThan(1.2)      // close, in the room
  expect(filmCamera(0.31).scale).toBeGreaterThan(1.7)      // in on him at the desk
  expect(filmCamera(0.46).scale).toBeLessThan(1.15)        // out, onto the road
  expect(filmCamera(0.60).scale).toBeLessThan(1.1)         // out again at the top of the hill
  expect(filmCamera(0.70).scale).toBeLessThan(1.3)         // back out for the quiet
  expect(filmCamera(0.92).y).toBeLessThan(filmCamera(0.30).y)  // tilt up at midnight
})

test('the shot list is a film, not a pan', () => {
  // enough shots to cut between, each held long enough to read
  expect(SHOTS.length).toBeGreaterThanOrEqual(12)
  const shortest = Math.min(...SHOTS.map(s => s.until - s.at))
  expect(shortest).toBeGreaterThan(0.02)
})

test('the end of the film is not black', () => {
  // the greeting is the last image; nothing may darken it
  expect(transitionAt(0.999)).toBeLessThan(0.05)
  expect(edgeFade(0.999)).toBe(0)
})

test('there are exactly three taps in the whole film', () => {
  // Two scene breaks and the firecracker at the end. More than that and
  // it stops being a film you watch and becomes a thing you operate.
  const breaks = SHOTS.filter(s => s.endsScene).length
  expect(breaks).toBe(2)
  expect(breaks + 1).toBe(3)   // + the ember
})

test('no shot pushes in on the switched-off television', () => {
  // When the programme came out of the film the set went dark, but the
  // shot that had been framed on it stayed. Eight seconds of the film
  // became a close-up of a black rectangle.
  const tvish = SHOTS.filter(s =>
    s.at >= 0.205 && s.at < 0.4405 &&        // the morning, when it is off
    s.scale > 1.6 && s.x > 0.55 && s.y > 0.30 && s.y < 0.60)
  expect(tvish).toEqual([])
})
