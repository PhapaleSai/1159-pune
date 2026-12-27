// After the wish: 12:05, the ride home, Mom at the door, a stand-up set, sleep.
import { test, expect } from 'vitest'
import { CODA, CODA_S, codaAt } from '../src/coda.js'
import { createFinale, emberAt, ASSEMBLE_S, HOLD_S } from '../src/finale.js'
import { codaEnv, drawScene } from '../src/scene.js'
import { captionAt } from '../src/layers/words.js'
import { scoldAt } from '../src/layers/door.js'
import { rideTalk } from '../src/layers/ride.js'
import { sectionAt, ARRANGEMENTS } from '../src/audio.js'
import { cameraFor } from '../src/scene.js'
import { fakeCtx } from './helpers/fakeCtx.js'

const SIZES = [[1366, 768], [420, 900], [1850, 960]]
const at = (scene, q) => {
  let t = 0
  for (const c of CODA) { if (c.scene === scene) return codaAt(t + c.secs * q); t += c.secs }
}
const play = (scene, q, w, h) => {
  const c = fakeCtx()
  const env = codaEnv(at(scene, q), w, h, false, { clock: 3 + q * 9, finaleState: { burst: true, progress: 1, epilogue: 0, ember: emberAt(1), coda: at(scene, q) } })
  drawScene(c, env)
  return { c, env }
}
const said = (scene) => SIZES.map(([w, h]) => {
  const out = []
  for (let q = 0.01; q < 1; q += 0.02) out.push(...play(scene, q, w, h).c.texts)
  return out.join(' | ')
})

test('it goes hill, FC Road, tea, home, Mom, his room, comedy, bed, in that order', () => {
  expect(CODA.map(c => c.scene)).toEqual(['hill', 'fcroad', 'tea', 'drop', 'scold', 'family', 'room', 'comedy', 'sleep'])
  expect(CODA_S).toBeLessThan(147)
  expect(codaAt(-1)).toBe(null)
  expect(codaAt(CODA_S + 99).scene).toBe('sleep')      // he stays asleep under the last page
})

test('it follows the greeting by itself, and the last page follows it', () => {
  const f = createFinale()
  f.update(1, 0); f.touch()
  f.update(1, ASSEMBLE_S + HOLD_S - 0.1)
  expect(f.coda).toBe(null)
  f.update(1, ASSEMBLE_S + HOLD_S + 1)
  expect(f.coda.scene).toBe('hill')
  expect(f.epilogue).toBe(0)
  f.update(1, ASSEMBLE_S + HOLD_S + CODA_S + 1)
  expect(f.epilogue).toBeGreaterThan(0)
})

test('every scene draws something finite, and only its own place', () => {
  for (const { scene } of CODA) for (const [w, h] of SIZES) for (const q of [0.02, 0.3, 0.5, 0.7, 0.95]) {
    const { c, env } = play(scene, q, w, h)
    expect(c.pathPoints.length, scene).toBeGreaterThan(60)
    for (const [x, y] of c.pathPoints) expect(Number.isFinite(x) && Number.isFinite(y), scene).toBe(true)
    if (scene !== 'hill') expect(c.layerOrder).not.toContain('pune')
    expect([env.room, env.family, env.tea, env.ride, env.drop, env.door, env.cafe, env.pani, env.workday].filter(v => v > 0).length).toBe(scene === 'hill' ? 0 : 1)
  }
})

test('what is said, and what the corner says', () => {
  for (const t of said('hill')) expect(t).toMatch(/12:05.*Pune/)
  for (const t of said('fcroad')) expect(t).toMatch(/FERGUSSON COLLEGE.*Poora Pune.*Thand.*chai/i)
  for (const t of said('tea')) {
    expect(t).toMatch(/इराणी चहा/)
    expect(t).toMatch(/AMRUTTULYA/)
    expect(t).not.toMatch(/diamond/i)
    expect(t).toMatch(/3 chai aur 2 bun maska.*malai bun.*3 Chai.*2 Bun Maska.*1 Malai Bun.*favourite/)
  }
  for (const t of said('tea')) expect(t).toMatch(/SARAS BAUG/)
  for (const t of said('drop')) expect(t).toMatch(/Good night/)
  for (const t of said('scold')) expect(t).toMatch(/time hai ghar aane ka.*Sorry Mummy.*nahi sudhrega.*teeno.*Cornetto.*Happy New Year, Sai beta/)
  for (const t of said('family')) { expect(t).toMatch(/kahan ghoome.*FC Road.*teen hain.*sone jaata.*Good night/); expect(t).not.toMatch(/Taarak|Mehta/) }
  for (const t of said('room')) expect(t).toMatch(/Thanks Bhagwan.*bach gaya.*neend nahi.*[Ss]tandup comedy dekh leta/)
  for (const t of said('sleep')) expect(t).toMatch(/jaag raha hoon.*Khrr.*Cornetto/)
  for (const t of said('comedy')) expect(t).toMatch(/Haha/)
  const cap = (scene) => { const { env } = play(scene, 0.5, 1366, 768); return captionAt(env) }
  expect(cap('hill').time).toBe('12:05 AM')
  expect(cap('family').line).toMatch(/family/i)
  expect(cap('drop').time).toBe('12:45 AM')
  expect(cap('comedy').line).toMatch(/Anubhav Singh Bassi/)
  expect(cap('sleep').line).toMatch(/night/i)
})

test('they joke on every ride, one at a time, with a reply', () => {
  for (const leg of ['out', 'hop', 'up', 'home']) {
    const speakers = new Set()
    for (let q = 0; q <= 1; q += 0.01) {
      const on = rideTalk(leg, q)
      expect(on.length).toBeLessThanOrEqual(1)
      if (on[0]) speakers.add(on[0].who)
    }
    expect(speakers.size, leg).toBeGreaterThanOrEqual(2)
  }
})

test('the music goes home with them', () => {
  expect(sectionAt(1, true)).toBe('finale')
  for (const c of CODA) for (const q of [0.05, 0.5, 0.9]) {
    const { tune } = at(c.scene, q)
    expect(ARRANGEMENTS[tune], `${c.scene} ${tune}`).toBeTruthy()
    expect(sectionAt(1, true, tune)).toBe(tune)
  }
})

test('the tune feels what they feel: happy riding, angry, sad, then happy again', () => {
  expect(at('fcroad', 0.5).tune).toBe('ride')
  const feels = { scold: 'angry', upset: 'sad', dad: 'comic', cone: 'joy', wish: 'joy' }
  for (let q = 0.01; q < 1; q += 0.03) expect(at('scold', q).tune, `q ${q}`).toBe(feels[scoldAt(q)])
  expect(at('sleep', 0.5).tune).toBe('lullaby')
})

test('the camera never looks past the edge of the picture on the way home', () => {
  for (const { scene } of CODA) for (const [w, h] of SIZES) for (const q of [0, 0.5, 1]) {
    const c = cameraFor(1, w, h, at(scene, Math.min(q, 0.999)))
    expect(c.x - 0.5 / c.scale).toBeGreaterThanOrEqual(-1e-9)
    expect(c.x + 0.5 / c.scale).toBeLessThanOrEqual(1 + 1e-9)
    expect(c.y - 0.5 / c.scale).toBeGreaterThanOrEqual(-1e-9)
    expect(c.y + 0.5 / c.scale).toBeLessThanOrEqual(1 + 1e-9)
  }
})

test('she scolds, he is upset, and only then is there an ice cream', () => {
  const order = (q) => scoldAt(q)
  const seen = []
  for (let q = 0; q <= 1; q += 0.005) { const m = order(q); if (m !== seen.at(-1)) seen.push(m) }
  expect(seen).toEqual(['scold', 'upset', 'dad', 'cone', 'wish'])
  const t = said('scold')[0]
  expect(t.indexOf('police ne pakad')).toBeLessThan(t.indexOf('POLICE?!'))
  expect(t.indexOf('POLICE?!')).toBeLessThan(t.indexOf('🥺'))
  expect(t.indexOf('police ne pakad')).toBeGreaterThan(-1)
  expect(t.indexOf('🥺')).toBeLessThan(t.indexOf('🍦'))
})

test('the feelings are on show: angry, then upset, then happy', () => {
  for (const t of said('scold')) {
    const at = ['😡', '🤬', '😭', '🥰', '🤩'].map(e => t.indexOf(e))
    for (const i of at) expect(i).toBeGreaterThan(-1)
    expect(at).toEqual([...at].sort((a, b) => a - b))
  }
})

test('no popcorn at the end: he watches the comedy until he falls asleep in front of it', () => {
  for (const scene of ['comedy', 'sleep']) for (const t of said(scene)) expect(t, scene).not.toMatch(/POPCORN/)
  const on = (scene, q) => play(scene, q, 420, 900).c.texts.includes('Comedy Night')
  for (const q of [0.05, 0.5, 0.97]) expect(on('comedy', q), `comedy ${q}`).toBe(true)
  for (const q of [0.05, 0.3, 0.5]) expect(on('sleep', q), `sleep ${q}`).toBe(true)   // still playing to nobody
  expect(on('sleep', 0.9)).toBe(false)                                               // and then the sleep timer
})
