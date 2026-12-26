// Third round: Mom at the door, a highlighted name, better jokes, louder sky.
import { test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { doorAt, DOOR, SHUTDOWN, shutdownAt, walkAt, workAt } from '../src/timeline.js'
import { drawDoor, doorLayout } from '../src/layers/door.js'
import { drawWorkday, joyAt } from '../src/layers/workday.js'
import { captionAt } from '../src/layers/words.js'
import { makeEnv } from '../src/scene.js'
import { SHOTS } from '../src/film.js'
import { EVENTS } from '../src/audio.js'
import { JOKES } from '../src/thoughts.js'
import { greetingLines } from '../src/layers/greeting.js'
import { drawEndCard } from '../src/layers/endcard.js'
import { filmT, hillAt } from '../src/timeline.js'
import { fakeCtx } from './helpers/fakeCtx.js'

const SIZES = [[1850, 960], [420, 900], [1366, 768], [820, 1180]]
const at = (q) => DOOR[0] + (DOOR[1] - DOOR[0]) * q

test('Mom opens the door to the two friends before they reach him', () => {
  const shot = SHOTS.find(x => x.at === DOOR[0])
  expect(shot.until).toBe(DOOR[1])
  expect(shot.secs).toBeGreaterThanOrEqual(7)
  const said = []
  for (const [w, h] of SIZES) {
    for (const q of [0.02, 0.3, 0.5, 0.7, 0.95]) {
      const c = fakeCtx()
      drawDoor(c, { ...makeEnv(at(q), w, h), clock: 2 })
      expect(c.pathPoints.length).toBeGreaterThan(100)
      expect(c.pathPoints.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y))).toBe(true)
      said.push(...c.texts)
    }
    const { door } = doorLayout(w, h)
    expect(door.x + door.w).toBeLessThan(w)
  }
  expect(said.join(' ')).toMatch(/Namaste Aunty/)
  expect(said.join(' ')).toMatch(/andar aao/i)
  expect(captionAt(makeEnv(at(0.5), 420, 900)).line).toMatch(/Mom/)
})

test('the door is its own place: his room is not drawn behind it', () => {
  const c = fakeCtx()
  drawWorkday(c, { ...makeEnv(at(0.5), 420, 900), clock: 2 })
  expect(c.calls.length).toBe(0)
  expect(doorAt(DOOR[0] - 0.001)).toBe(0)
  expect(doorAt(DOOR[1])).toBe(0)
})

test('then they walk over to him, and he does not leave before the tap', () => {
  expect(shutdownAt(DOOR[1])).toBeLessThan(0.35)
  const tap = SHOTS.filter(x => x.endsScene)[1]
  expect(tap.at).toBe(DOOR[1])
  expect(shutdownAt(tap.until - 0.003)).toBe(1)
  expect(walkAt(tap.until - 0.001)).toBe(0)
  expect(workAt(DOOR[0])).toBe(1)
})

test('the bell rings while he is still at the desk', () => {
  const bell = EVENTS.find(e => e.id === 'doorbell')
  expect(bell.t).toBeLessThan(filmT(DOOR[0]))
  expect(bell.t).toBeGreaterThan(filmT(0.352))
})

test('there is a lot of firework in the air once they are on the hill', () => {
  const sky = EVENTS.filter(e => ['rocket', 'volley'].includes(e.kind))
  expect(sky.length).toBeGreaterThanOrEqual(7)
  const start = SHOTS.find(x => hillAt(x.at)).at
  for (const e of sky) expect(e.t).toBeGreaterThan(filmT(start))
})

test('every joke has an emoji', () => {
  for (const j of JOKES) expect(j).toMatch(/\p{Extended_Pictographic}/u)
})

test('the name is a line of its own, marked, on every screen', () => {
  for (const [w, h] of SIZES) expect(greetingLines(w, h, 'Sai').filter(l => l.role === 'name')).toEqual([{ text: 'Sai & family 🤗❤️', role: 'name', name: 'Sai' }])
})

test('the last page marks the name and gives the joke a heading', () => {
  const c = fakeCtx()
  drawEndCard(c, { w: 1366, h: 768, name: 'Sai', joke: 'ha 😂', reduced: true, finaleState: { epilogue: 1 } })
  expect(c.texts).toContain('Sai')
  expect(c.texts.join(' ')).toMatch(/Joke/)
})

test('the first page no longer apologises for itself', () => {
  expect(readFileSync('index.html', 'utf8')).not.toMatch(/expect much|simple card/i)
})

test('he is overjoyed when his friends walk in', () => {
  const at = (k) => SHUTDOWN[0] + (SHUTDOWN[1] - SHUTDOWN[0]) * k
  expect(joyAt(shutdownAt(at(0.10)))).toBe(0)                 // still only shutting a laptop
  expect(joyAt(shutdownAt(DOOR[1] + 0.006))).toBeGreaterThan(0.5)
  expect(joyAt(1)).toBeGreaterThan(0.5)                       // and still beaming at the tap
  for (const [w, h] of [[1366, 768], [420, 900]]) {
    const texts = []
    for (let s = DOOR[1]; s < SHUTDOWN[1]; s += 0.001) {
      const c = fakeCtx()
      drawWorkday(c, { ...makeEnv(s, w, h), clock: 2 })
      texts.push(...c.texts)
      for (const [x, y] of c.pathPoints) expect(Number.isFinite(x) && Number.isFinite(y)).toBe(true)
    }
    expect(texts.join(' ')).toMatch(/Arre, tum log/)
    expect(texts.indexOf('Taljai chalein? 🛵')).toBeGreaterThan(texts.findIndex(t => /Arre, tum log/.test(t)))
  }
})
