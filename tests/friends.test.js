// Sai, Vishal, Gunesh and Sai's Mom: who they are, and what they wear.
import { test, expect } from 'vitest'
import { drawPerson, CAST } from '../src/layers/people.js'
import { drawPopcorn, tub } from '../src/layers/popcorn.js'
import { drawTraffic, TRAFFIC } from '../src/layers/traffic.js'
import { captionAt } from '../src/layers/words.js'
import { codaAt, CODA } from '../src/coda.js'
import { makeEnv, codaEnv, drawScene } from '../src/scene.js'
import { DOOR } from '../src/timeline.js'
import { crowdAt } from '../src/layers/crowd.js'
import { tvLayout } from '../src/layers/tvtime.js'
import { fakeCtx } from './helpers/fakeCtx.js'

const SIZES = [[390, 844], [320, 568], [1366, 768]]
const draw = (id, extra) => { const c = fakeCtx(); drawPerson(c, { x: 200, y: 300, h: 400, pose: 'stand', look: CAST[id], clock: 1, ...extra }); return c }
const finite = (c) => c.pathPoints.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y))

test('only Gunesh is tall', () => {
  expect(CAST.gunesh.size).toBeGreaterThan(CAST.sai.size * 1.1)
  expect(CAST.gunesh.size).toBeGreaterThan(CAST.vishal.size * 1.1)
  expect(Math.abs(CAST.sai.size - CAST.vishal.size)).toBeLessThan(0.04)
})

test('hair: silky, curly, short; and a beard each, the fullest on Gunesh', () => {
  expect(['sai', 'vishal', 'gunesh'].map(id => CAST[id].style)).toEqual(['silky', 'curly', 'short'])
  for (const id of ['sai', 'vishal']) { expect(CAST[id].beard).toBeGreaterThan(0); expect(CAST.gunesh.beard).toBeGreaterThan(CAST[id].beard) }
})

test('the wind on the scooter moves his hair', () => {
  const at = (clock, wind) => JSON.stringify(draw('sai', { clock, wind, pose: 'pillion' }).pathPoints.length) + draw('sai', { clock, wind, pose: 'pillion' }).calls.length
  expect(at(1, 1)).not.toBe(at(1, 0))
})

test('what they wear', () => {
  const { sai, vishal, gunesh, mom } = CAST
  expect(sai.top[2]).toBeGreaterThan(sai.top[0] + 100)                                 // a blue hoodie
  expect(sai).toMatchObject({ hoodie: true, foot: 'croc' })
  for (const who of [sai, vishal]) for (const v of who.leg) expect(v).toBeLessThan(60)   // black
  expect(vishal).toMatchObject({ shorts: true, foot: 'slider' })
  expect(Math.max(...vishal.top) - Math.min(...vishal.top)).toBeLessThan(20)           // grey
  for (const v of gunesh.top) expect(v).toBeLessThan(64)
  expect(gunesh.leg[2]).toBeGreaterThan(gunesh.leg[0] + 30)                            // jeans
  expect(gunesh.shoe[2]).toBeGreaterThan(150)                                         // blue sliders
  expect(draw('sai').texts.join(' ')).toMatch(/PUMA/)
  expect(draw('sai').texts.join(' ')).toMatch(/UNDER ARMOUR/)
  expect(draw('vishal').texts).toContain('PUMA')
  expect(draw('gunesh').texts.filter(t => t === 'PUMA').length).toBeGreaterThanOrEqual(2)
  expect(mom.saree).toBeUndefined()
  expect(mom.suit[0][0]).toBeGreaterThan(180)                                          // red
  expect(Math.min(...mom.suit[1])).toBeGreaterThan(160)                                // a light dupatta
})

test('popcorn is lumpy, not a ball', () => {
  const c = fakeCtx()
  drawPopcorn(c, 50, 50, 10, 3, (rgb) => `rgb(${rgb.join(',')})`)
  expect(c.arcs.length).toBeGreaterThanOrEqual(5)
  expect(new Set(c.styles).size).toBeGreaterThanOrEqual(3)
  const t = fakeCtx()
  tub(t, 100, 100, 60, (rgb) => `rgb(${rgb.join(',')})`)
  expect(new Set(t.styles).size).toBeGreaterThanOrEqual(4)
})

test('the names are on the screen when we meet them', () => {
  for (const [w, h] of SIZES) {
    const said = []
    for (const s of [0.012, 0.02]) { const c = fakeCtx(); drawScene(c, { ...makeEnv(s, w, h), clock: 2 }); said.push(...c.texts) }
    for (let q = 0.02; q < 1; q += 0.04) { const c = fakeCtx(); drawScene(c, { ...makeEnv(DOOR[0] + (DOOR[1] - DOOR[0]) * q, w, h), clock: 2 }); said.push(...c.texts) }
    for (const name of ['Sai', 'Vishal', 'Gunesh', "Sai's Mom"]) expect(said, name).toContain(name)
  }
  expect(captionAt(makeEnv((DOOR[0] + DOOR[1]) / 2, 390, 844)).line).toMatch(/Sai's Mom/)
})

test('all of Pune is out on FC Road, in cars and on bikes, and behind the three of them', () => {
  expect(new Set(TRAFFIC.map(v => v.kind))).toEqual(new Set(['car', 'bike', 'auto']))
  for (const [w, h] of SIZES) {
    const c = fakeCtx()
    const said = []
    for (const q of [0.1, 0.3, 0.6, 0.9]) {
      const from = CODA[0].secs + CODA[1].secs * q
      const cc = fakeCtx()
      const coda = codaAt(from)
      expect(coda.scene).toBe('fcroad')
      drawScene(cc, codaEnv(coda, w, h, false, { clock: 20 + from, finaleState: { burst: true, progress: 1, epilogue: 0, ember: { x: 0, y: 0, drift: 0 }, coda } }))
      expect(finite(cc)).toBe(true)
      said.push(...cc.texts)
    }
    expect(said).toContain('HAPPY NEW YEAR 2027')
    drawTraffic(c, { w, h, ck: 3, went: 6, roadTop: h * 0.62, ground: h * 0.845, H: Math.min(w * 0.59, h * 0.45) })
    expect(c.pathPoints.length).toBeGreaterThan(100)
  }
})

test("Sai's Dad: reading glasses, dark grey hoodie, black track pant", () => {
  const { dad } = CAST
  expect(dad).toMatchObject({ glasses: true, hoodie: true, legText: 'PUMA' })
  expect(Math.max(...dad.top)).toBeLessThan(100)
  expect(Math.max(...dad.top) - Math.min(...dad.top)).toBeLessThan(20)
  for (const v of dad.leg) expect(v).toBeLessThan(60)
})

test('he comes out when Mom has gone in, and she comes back with three cones', () => {
  const start = CODA.slice(0, 4).reduce((a, c) => a + c.secs, 0)
  for (const [w, h] of SIZES) {
    const said = []
    for (let q = 0.02; q < 1; q += 0.02) {
      const coda = codaAt(start + CODA[4].secs * q)
      const c = fakeCtx()
      drawScene(c, codaEnv(coda, w, h, false, { clock: 5, finaleState: { burst: true, progress: 1, epilogue: 0, ember: { x: 0, y: 0, drift: 0 }, coda } }))
      expect(finite(c)).toBe(true)
      said.push(...c.texts)
    }
    const at = [/POLICE/, /^Sai's Dad$/, /nahi sudhrega/, /teeno/].map(re => said.findIndex(t => re.test(t)))
    for (const i of at) expect(i).toBeGreaterThan(-1)
    expect(at).toEqual([...at].sort((a, b) => a - b))
  }
})

test('the three of them fit on the sofa, with the television clear of them', () => {
  for (const [w, h] of [...SIZES, [844, 390]]) {
    const L = tvLayout(w, h)
    for (const x of L.seats) { expect(x - L.H * 0.12).toBeGreaterThan(0); expect(x + L.H * 0.3).toBeLessThan(w) }
    const head = L.floor - L.H * 0.96
    expect(L.tv.y + L.tv.h < head || L.tv.x > L.seats[2] + L.H * 0.3).toBe(true)
    expect(L.tv.x + L.tv.w).toBeLessThan(w)
  }
})

test('the famous places are busy', () => {
  for (const place of ['pani', 'cafe', 'tea']) for (const [w, h] of SIZES) {
    const folk = crowdAt(place, w, h, 3)
    expect(folk.length, place).toBeGreaterThanOrEqual(5)
    for (const p of folk) expect(p.k).toBeLessThan(0.92)                // they are the background, not the story
  }
})
