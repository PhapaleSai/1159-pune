import { test, expect } from 'vitest'
import { sleeperAt, PROLOGUE_END, roomLayout, drawPrologue } from '../src/layers/prologue.js'
import { fakeCtx } from './helpers/fakeCtx.js'
import { makeEnv } from '../src/scene.js'

const envAt = (s) => makeEnv(s, 420, 900)
import { SHOTS } from '../src/film.js'

test('he is asleep for the shots that are about him asleep', () => {
  expect(sleeperAt(0.1).lying).toBe(true)
  expect(sleeperAt(0.4).lying).toBe(true)
})

test('he actually wakes up, rather than teleporting to the window', () => {
  // keyed to a slice the shot list skips, he lay still through every shot
  // he was in and then appeared standing
  expect(sleeperAt(0.55).stir).toBeGreaterThan(0)
  expect(sleeperAt(0.72).rise).toBeGreaterThan(0)
  expect(sleeperAt(0.82).lying).toBe(false)
  expect(sleeperAt(1.0).walk).toBeCloseTo(1, 2)
})

test('he moves through every shot of the prologue, never frozen', () => {
  const span = (q) => JSON.stringify(sleeperAt(q))
  const seen = new Set()
  for (let i = 0; i <= 10; i++) seen.add(span(0.42 + i * 0.058))
  expect(seen.size).toBeGreaterThan(8)
})

test('the prologue hands over where the window shot begins', () => {
  expect(SHOTS.some(sh => Math.abs(sh.at - PROLOGUE_END) < 0.002)).toBe(true)
})

test('nothing he is drawn with is NaN', () => {
  // A NaN coordinate does not throw: the canvas drops that path segment
  // and carries on, so a broken figure renders as a plausible-looking
  // fragment. His whole upper body went missing this way.
  const ctx = fakeCtx()
  ctx.measureText = (s) => ({ width: String(s).length * 7 })
  for (const m of ['strokeRect', 'setLineDash', 'roundRect']) if (!ctx[m]) ctx[m] = () => {}
  const env = { ...envAt(0.46), room: 1, tmkoc: 1, clock: 3.4, reduced: false }
  drawPrologue(ctx, env)
  const bad = (ctx.pathPoints || []).filter(p => !Number.isFinite(p[0]) || !Number.isFinite(p[1]))
  expect(bad).toEqual([])
})

test('the room is furnished, not a bed against an empty wall', () => {
  // Several shots of the prologue were most of a frame of flat wall with
  // one object in the corner. An empty wall filling the screen is what
  // "there is still a blank screen" looks like from the sofa.
  const ctx = fakeCtx()
  drawPrologue(ctx, { w: 420, h: 900, s: 0.05, room: 1, clock: 5, reduced: true })
  // things standing against the wall, above the floor and away from the
  // bed and the television
  // the band between the bottom of the window and the top of the bed, on
  // the side away from the television: in the old room, nothing at all
  const dressing = ctx.pathPoints.filter(([px, py]) =>
    py > 900 * 0.33 && py < 900 * 0.84 && px < 420 * 0.56)
  expect(dressing.length).toBeGreaterThan(30)
})

test('the morning room is daylight, not the night room with a lamp on', () => {
  // The whole point of the morning is that it does not look like the
  // other four scenes. If the wall is still near-black with a warm patch
  // on it, nothing has changed and the film is still one long night.
  const wallTone = (env) => {
    const ctx = fakeCtx()
    drawPrologue(ctx, { w: 420, h: 900, s: 0.5, room: 1, clock: 5, reduced: true, ...env })
    // the wall is the first gradient the room paints
    const stops = ctx.gradients[0].stops
    const vals = stops
      .map(([, c]) => /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(String(c)))
      .filter(Boolean)
      .map(m => (Number(m[1]) + Number(m[2]) + Number(m[3])) / 3)
    return vals.reduce((x, y) => x + y, 0) / vals.length
  }
  expect(wallTone({ morning: 1, morningQ: 0.3 })).toBeGreaterThan(wallTone({ morning: 0 }) * 8)
})

test('sunlight comes through the window and lands on the floor', () => {
  const ctx = fakeCtx()
  drawPrologue(ctx, { w: 420, h: 900, s: 0.5, room: 1, morning: 1, morningQ: 0.3, clock: 5, reduced: true })
  // a shaft: a four-cornered patch reaching from the window down to the floor
  const floorY = 900 * 0.80
  const onFloor = ctx.pathPoints.filter(([, py]) => Math.abs(py - floorY) < 900 * 0.10)
  expect(onFloor.length).toBeGreaterThan(4)
})

test('the morning window shows daylight, not the night city', () => {
  // A bright room with a black window in it is a room at night with the
  // lights on.
  const ctx = fakeCtx()
  drawPrologue(ctx, { w: 420, h: 900, s: 0.3, room: 1, morning: 1, morningQ: 0.3, clock: 5, reduced: true })
  const sky = ctx.gradients.flatMap(g => g.stops.map(([, c]) => String(c)))
  expect(sky.some(c => /rgb\(186,\s*214,\s*238\)/.test(c))).toBe(true)
})

test('there is a balcony door, and in the morning the light is behind it', () => {
  // He has to walk out of somewhere. Until now the room had no way out
  // of it at all, which is why he could only ever be found on the bed.
  const ctx = fakeCtx()
  drawPrologue(ctx, { w: 420, h: 900, s: 0.3, room: 1, morning: 1, morningQ: 0.4, walk: 0, clock: 5, reduced: true })
  const L = roomLayout(420, 900)
  expect(L.door).toBeTruthy()
  expect(L.door.x).toBeGreaterThan(420 * 0.5)       // on the far side of the room
  expect(L.door.y + L.door.h).toBeCloseTo(L.floorY, 0)  // it reaches the floor
})

test('he crosses the room, and ends up at the door', () => {
  const where = (walk) => {
    const ctx = fakeCtx()
    drawPrologue(ctx, { w: 420, h: 900, s: 0.42, room: 1, morning: 1, morningQ: 0.9, walk, clock: 5, reduced: true })
    // the shadow under his feet is the one thing that only he casts
    const feet = ctx.ellipses.filter(e => e.y > 900 * 0.78 && e.rx > e.ry * 3)
    expect(feet.length).toBeGreaterThan(0)
    return feet[feet.length - 1].x
  }
  expect(where(0.95)).toBeGreaterThan(where(0.05))
})

test('there is a desk with a laptop on it, and the laptop shuts', () => {
  const open = fakeCtx()
  drawPrologue(open, { w: 420, h: 900, s: 0.30, room: 1, morning: 1, morningQ: 0.4, work: 0.5, shutdown: 0, clock: 5, reduced: true })
  const closed = fakeCtx()
  drawPrologue(closed, { w: 420, h: 900, s: 0.37, room: 1, morning: 1, morningQ: 1, work: 1, shutdown: 1, clock: 5, reduced: true })
  // the lit screen is the brightest cool thing in the room while he works
  const screens = (c) => c.styles.map(String).filter(st => /rgba?\(1[6-9]\d,\s*2[0-4]\d,\s*2[4-5]\d/.test(st)).length
  expect(screens(open)).toBeGreaterThan(0)
  expect(screens(closed)).toBe(0)
})

test('the room goes from daylight to lamplight as the day passes', () => {
  // Ten in the morning until eight at night is the longest stretch of the
  // film. If the light does not move, nothing has happened in it.
  const wallTone = (work) => {
    const ctx = fakeCtx()
    drawPrologue(ctx, { w: 420, h: 900, s: 0.3, room: 1, morning: 1, morningQ: work, work, shutdown: 0, clock: 5, reduced: true })
    const stops = ctx.gradients[0].stops
      .map(([, c]) => /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(String(c)))
      .filter(Boolean)
      .map(m => (Number(m[1]) + Number(m[2]) + Number(m[3])) / 3)
    return stops.reduce((a, b) => a + b, 0) / stops.length
  }
  expect(wallTone(0.1)).toBeGreaterThan(wallTone(0.95) * 1.5)
})

test('two friends turn up at the door when the laptop shuts', () => {
  const alone = fakeCtx()
  drawPrologue(alone, { w: 420, h: 900, s: 0.30, room: 1, morning: 1, work: 0.5, shutdown: 0, clock: 5, reduced: true })
  const three = fakeCtx()
  drawPrologue(three, { w: 420, h: 900, s: 0.37, room: 1, morning: 1, work: 1, shutdown: 1, clock: 5, reduced: true })
  // heads: round, roughly the same size, standing on the floor
  const heads = (c) => c.arcs.filter(a => a.r > 900 * 0.012 && a.r < 900 * 0.05 && a.y < 900 * 0.78).length
  expect(heads(three)).toBeGreaterThan(heads(alone))
})
