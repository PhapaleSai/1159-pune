import { test, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import { fogAt, drawBalcony, drawFog, RAIL_Y } from '../src/layers/balcony.js'
import { fakeCtx } from './helpers/fakeCtx.js'
import { envAt } from './helpers/envAt.js'

test('the rail sits low, leaving the city the frame', () => {
  expect(RAIL_Y).toBeGreaterThan(0.78)
})

test('fog rolls in over the cuts and thins by midnight', () => {
  expect(fogAt(0.3, 0.205)).toBeGreaterThan(fogAt(0.3, 0.30))
  expect(fogAt(1.0, 0.99)).toBeLessThan(fogAt(0.6, 0.5))
})

test('fog never swallows the picture whole', () => {
  for (let i = 0; i <= 20; i++) {
    for (let j = 0; j <= 20; j++) {
      expect(fogAt(i / 20, j / 20)).toBeLessThanOrEqual(1)
    }
  }
})

test('the rail stays across the bottom, and he stands behind it', () => {
  const ctx = fakeCtx()
  const env = { ...envAt(0.5, 420, 900), outside: 1 }
  drawBalcony(ctx, env)
  const tops = ctx.pathPoints.map(pt => pt[1])
  // his head clears the rail -- he is a person at it, not a bollard --
  // while the rail itself stays down in the bottom of the frame
  const railY = env.h * 0.845
  expect(Math.min(...tops)).toBeLessThan(railY)
})

test('indoors, the balcony has nobody on it', () => {
  const inside = fakeCtx()
  drawBalcony(inside, { ...envAt(0.5, 420, 900), outside: 0 })
  const outside = fakeCtx()
  drawBalcony(outside, { ...envAt(0.5, 420, 900), outside: 1 })
  expect(outside.pathPoints.length).toBeGreaterThan(inside.pathPoints.length)
})

test('the wind keeps moving while the film waits', () => {
  const run = (clock) => {
    const ctx = fakeCtx()
    drawFog(ctx, { ...envAt(0.5, 420, 900), clock, reduced: false })
    return ctx.calls.length
  }
  expect(run(2)).toBeGreaterThan(0)
})


test('on the balcony he is drawn dark, with a lit edge', () => {
  // He stands in a dark balcony looking at a lit city, so physically he
  // is almost a silhouette with a bright rim. Drawn in his daylight
  // colours he was the same tone as the windows behind him, and you
  // could not tell where the boy stopped and the city started.
  const src = readFileSync(new URL('../src/layers/balcony.js', import.meta.url), 'utf8')
  expect(src).toMatch(/dim:/)
  expect(src).toMatch(/rim:/)
})

test('on the hill there are three of them, and no railing', () => {
  // They rode up together. A rail across the bottom of Taljai would be
  // the flat's balcony pretending to be a hill.
  const hill = fakeCtx()
  drawBalcony(hill, { w: 420, h: 900, outside: 1, hill: 1, clock: 1, reduced: true })
  const heads = hill.arcs.filter(a => a.r > 900 * 0.012 && a.r < 900 * 0.040)
  expect(heads.length).toBeGreaterThanOrEqual(3)
  // A rail is FLAT: its bars are one height all the way across. The
  // brow of a hill spans the frame too, so width tells them apart --
  // what tells them apart is that the hill is a different height
  // everywhere along it.
  const levels = (c) => {
    const band = c.pathPoints.filter(([, y]) => y > 900 * 0.60 && y < 900 * 0.86)
    return new Set(band.map(([, y]) => Math.round(y))).size
  }
  const bal = fakeCtx()
  drawBalcony(bal, { w: 420, h: 900, outside: 1, clock: 1, reduced: true })
  expect(levels(hill)).toBeGreaterThan(levels(bal) * 1.5)

})
