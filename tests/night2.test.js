// The second round of requests: a name on the card, the film watched to the
// end, a stop for cold coffee, a city that is Pune, a joke, a plain door.
import { test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { cleanName } from '../src/name.js'
import { greetingLines, drawGreeting } from '../src/layers/greeting.js'
import { drawEndCard } from '../src/layers/endcard.js'
import { drawBedroom, bedroomFocus } from '../src/layers/bedroom.js'
import { drawCafe, cafeLayout, SIGN, GLYPHS } from '../src/layers/cafe.js'
import { drawPanipuri } from '../src/layers/panipuri.js'
import { drawPune, puneLayout, riverAt, placeLabels } from '../src/layers/pune.js'
import { captionAt } from '../src/layers/words.js'
import { hillLayout } from '../src/layers/hilltop.js'
import { makeEnv } from '../src/scene.js'
import { nightAt, cafeAt, paniAt, rideAt, CAFE, PANI, MASALA } from '../src/timeline.js'
import { SHOTS } from '../src/film.js'
import { fakeCtx } from './helpers/fakeCtx.js'

const SIZES = [[1850, 960], [420, 900], [1366, 768], [820, 1180]]
const finite = (c) => c.pathPoints.every(([x, y]) => Number.isFinite(x) && Number.isFinite(y))

test('a name is tidied, kept short, and may be left blank', () => {
  expect(cleanName('  Sai   Kumar ')).toBe('Sai Kumar')
  expect(cleanName('')).toBe('')
  expect(cleanName(null)).toBe('')
  expect([...cleanName('x'.repeat(90))].length).toBe(24)
  expect(cleanName('सई')).toBe('सई')
  expect(cleanName('a\u0000b\nc')).toBe('a b c')
})

test('the wish is addressed to whoever opened it', () => {
  for (const [w, h] of SIZES) {
    const said = greetingLines(w, h, 'Sai').map(l => l.text).join(' ')
    expect(said.replace(/🎉 | 🎊/gu, '')).toContain('Wishing ❤️ Happy New Year Sai & family 🤗❤️')
    expect(greetingLines(w, h).map(l => l.text).join(' ')).toMatch(/^Wishing you a very ❤️ .*Happy.*New Year.*to you and your family/)
  }
  const ctx = fakeCtx()
  drawGreeting(ctx, { w: 1366, h: 768, name: 'Sai', clock: 1, reduced: true, finaleState: { burst: true, progress: 1, epilogue: 0 } })
  expect(ctx.texts.join(' ')).toContain('Sai')
})

test('the last page thanks them by name and cracks a joke', () => {
  const ctx = fakeCtx()
  drawEndCard(ctx, { w: 420, h: 900, name: 'Sai', joke: 'Your Claude tokens are over 😂', thought: 'Be well.', reduced: true, finaleState: { epilogue: 1 } })
  expect(ctx.texts.join(' ')).toContain('Thank you for watching, Sai')
  expect(ctx.texts.join(' ')).toContain('Your Claude tokens are over')
  expect(ctx.texts.join(' ')).toContain('Be well.')
})

test('he watches the film, and only then sleeps, past one in the morning', () => {
  expect(nightAt(0.02).asleep).toBe(false)
  expect(nightAt(0.02).off).toBe(false)
  expect(nightAt(0.142).off).toBe(true)
  expect(nightAt(0.142).hour).toBeGreaterThanOrEqual(25)
  expect(nightAt(0.20).asleep).toBe(true)
  expect(nightAt(0.20).hour).toBeLessThanOrEqual(26)
  for (let i = 1; i < 200; i++) expect(nightAt(i * 0.001).hour).toBeGreaterThanOrEqual(nightAt((i - 1) * 0.001).hour)
  for (const [w, h] of SIZES) {
    expect(bedroomFocus(w, h).viewer.w).toBeGreaterThan(20)
    for (const s of [0.02, 0.10, 0.13, 0.142, 0.16]) {
      const c = fakeCtx()
      drawBedroom(c, { ...makeEnv(s, w, h), clock: 2.2 })
      expect(finite(c)).toBe(true)
    }
  }
})

test('nobody says z before they are asleep', () => {
  const at = (s) => { const c = fakeCtx(); drawBedroom(c, { ...makeEnv(s, 1366, 768), clock: 2.2 }); return c.texts }
  expect(at(0.05)).not.toContain('z')
  expect(at(0.16)).toContain('z')
})

test('they stop at Neha Cafe, and there the riding stops', () => {
  const mid = (CAFE[0] + CAFE[1]) / 2
  expect(cafeAt(mid)).toBeGreaterThan(0)
  expect(rideAt(mid)).toBe(0)
  expect(rideAt(CAFE[0] - 0.001)).toBeGreaterThan(0)        // a ride between the cart and the cafe
  expect(rideAt(PANI[1] + 0.001)).toBeGreaterThan(rideAt(PANI[0] - 0.01))
  expect(rideAt(PANI[0] - 0.01)).toBeGreaterThan(0)
  expect(rideAt(CAFE[1] + 0.01)).toBeGreaterThan(rideAt(PANI[0] - 0.01))
  for (const [w, h] of SIZES) {
    const c = fakeCtx()
    drawCafe(c, { ...makeEnv(mid, w, h), clock: 2 })
    expect(c.texts).toContain('NC')            // the badge beside the name
    const { sign, shop, floor } = cafeLayout(w, h)
    expect(sign.y).toBeGreaterThan(h * 0.03)   // under the canopy, in the picture
    expect(sign.y + sign.h).toBeLessThanOrEqual(shop.top + 1)
    expect(shop.top).toBeLessThan(floor)
    expect(finite(c)).toBe(true)
  }
  expect(captionAt(makeEnv(mid, 420, 900)).line).toContain('Neha Cafe')
  const secs = SHOTS.filter(x => x.at >= CAFE[0] && x.until <= CAFE[1]).reduce((a, x) => a + x.secs, 0)
  expect(secs).toBeGreaterThanOrEqual(14)
})

test('panipuri comes first, and it is too hot for him', () => {
  const said = []
  for (const [w, h] of SIZES) {
    for (const q of [0.02, 0.2, 0.45, 0.8]) {
      const c = fakeCtx()
      drawPanipuri(c, { ...makeEnv(PANI[0] + (PANI[1] - PANI[0]) * q, w, h), clock: 2 })
      expect(finite(c)).toBe(true)
      said.push(...c.texts)
    }
  }
  expect(PANI[1]).toBeLessThan(CAFE[0])
  expect(said).toContain('PANI PURI')
  expect(said.join(' ')).toMatch(/teekha.*Paani/)
})

test('normal pani puri first, then two plates of masala puri between the three of them', () => {
  for (const [w, h] of SIZES) {
    const out = []
    for (let q = 0.01; q < 1; q += 0.01) {
      const c = fakeCtx()
      drawPanipuri(c, { ...makeEnv(PANI[0] + (PANI[1] - PANI[0]) * q, w, h), clock: 2 })
      expect(finite(c)).toBe(true)
      out.push(...c.texts)
    }
    expect(out.join(' | ')).toMatch(/teekha.*Paani.*2 plate masala puri.*2 Plate Masala Puri.*teen log/)
  }
  const shot = SHOTS.find(x => x.at === MASALA[0])     // a close look at them, on its own
  expect(shot.until).toBe(MASALA[1])
  expect(shot.scale).toBe(1)
  expect(captionAt(makeEnv(PANI[0] + 0.002, 420, 900)).line).toContain('panipuri')
  expect(captionAt(makeEnv(PANI[1] - 0.002, 420, 900)).line).toContain('masala puri')
})

test('the sign spells the real name in its own letters', () => {
  expect(SIGN).toBe('NEHA CAFÉ')
  for (const ch of SIGN.replace(' ', '')) expect(GLYPHS[ch]?.strokes.length, ch).toBeGreaterThan(0)
})

test('the city is Pune: Parvati and Shaniwar Wada, clear of the three of them', () => {
  for (const [w, h] of SIZES) {
    const { parvati, wada } = puneLayout(w, h)
    const { boy, gunesh, H } = hillLayout(w, h)
    expect(parvati.x).toBeLessThan(boy.x - H * 0.2)
    expect(wada.x - wada.w / 2).toBeGreaterThan(boy.x + H * 0.12)
    // behind the seated friend is fine only above his head
    if (wada.x - wada.w / 2 < gunesh.x + H * 0.2) expect(wada.base).toBeLessThan(gunesh.y - H * 0.45)
    expect(wada.x + wada.w / 2).toBeLessThanOrEqual(w)
    const c = fakeCtx()
    drawPune(c, { ...makeEnv(0.59, w, h), clock: 3 })
    expect(finite(c)).toBe(true)
    expect(c.texts.join(' ')).toMatch(/Parvati.*Shaniwar Wada/)
  }
})

test('the names of places are gone again before midnight', () => {
  const c = fakeCtx()
  drawPune(c, { ...makeEnv(0.92, 420, 900), clock: 3 })
  expect(c.texts.length).toBe(0)
})

test('the door is plain, and asks for a name', () => {
  const html = readFileSync('index.html', 'utf8')
  expect(html).toMatch(/Welcome to Greeting Card/)
  expect(html).toMatch(/<input[^>]*id="name"[^>]*maxlength="24"/)
})

test('Khadakwasla is under Sinhagad, and the river comes out of it', () => {
  for (const [w, h] of SIZES) {
    const L = puneLayout(w, h)
    const { dam, sinhagad } = L
    expect(Math.abs(dam.x - sinhagad.x)).toBeLessThan(w * 0.2)
    expect(dam.top).toBeGreaterThan(sinhagad.top)
    const [rx] = riverAt(dam.base, w, h)
    expect(Math.abs(rx - dam.x)).toBeLessThan(dam.half * 0.5)
    expect(dam.x + dam.half).toBeLessThan(w)
  }
})

test('every place is named, on the screen, and no name sits on another', () => {
  for (const [w, h] of SIZES) {
    const labels = placeLabels(w, h)
    expect(labels.map(l => l.name).join(' ')).toMatch(/Khadakwasla/)
    expect(labels.length).toBeGreaterThanOrEqual(6)
    const fs = Math.max(17, Math.min(w, h) * 0.034)
    const box = labels.map(l => ({ a: l.x - l.name.length * fs * 0.22, b: l.x + l.name.length * fs * 0.22, y: l.y }))
    for (const [i, p] of box.entries()) {
      expect(p.a, labels[i].name).toBeGreaterThan(0)
      expect(p.b, labels[i].name).toBeLessThan(w)
      for (const q of box.slice(i + 1)) expect(p.b < q.a || q.b < p.a || Math.abs(p.y - q.y) > fs * 0.9, labels[i].name).toBe(true)
    }
  }
})
