import { test, expect } from 'vitest'
import { drawBoy, HEAD_R } from '../src/layers/boy.js'
import { fakeCtx } from './helpers/fakeCtx.js'

test('he can walk, and the walk is a walk', () => {
  // Two legs that swap over, not a figure sliding across the floor with
  // its feet together. The test is that the gap between his feet opens
  // and closes as the stride goes round, and that both extremes happen.
  const feet = (phase) => {
    const ctx = fakeCtx()
    drawBoy(ctx, { x: 200, y: 400, h: 160, pose: 'walk', phase, clock: 0, reduced: false })
    const low = ctx.pathPoints.filter(([, py]) => py > 400 - 160 * 0.10)
    const xs = low.map(([px]) => px)
    return Math.max(...xs) - Math.min(...xs)
  }
  const spreads = [0, 0.25, 0.5, 0.75].map(feet)
  expect(Math.max(...spreads)).toBeGreaterThan(Math.min(...spreads) * 1.5)
  // and mid-stride the feet are genuinely apart, not a wobble
  expect(Math.max(...spreads)).toBeGreaterThan(160 * 0.18)
})

test('a walking boy is drawn with nothing non-finite in him', () => {
  for (const phase of [0, 0.3, 0.61, 0.99]) {
    const ctx = fakeCtx()
    drawBoy(ctx, { x: 200, y: 400, h: 160, pose: 'walk', phase, clock: 2, reduced: false })
    for (const [px, py] of ctx.pathPoints) {
      expect(Number.isFinite(px)).toBe(true)
      expect(Number.isFinite(py)).toBe(true)
    }
  }
})

test('dim darkens him, and rim puts the city back on his edge', () => {
  // Against a lit city he has to be nearly a silhouette, or he is the
  // same tone as the windows behind him.
  const tones = (o) => {
    const ctx = fakeCtx()
    drawBoy(ctx, { x: 200, y: 400, h: 160, pose: 'stand-back', clock: 1, reduced: true, ...o })
    // Every colour he is painted with. It has to read hex as well as
    // rgb(): his normal palette is written in hex and the dimmed one is
    // computed into rgb(), so a parser that only knew one of the two was
    // comparing two different sets of marks.
    const tone = (st) => {
      const s2 = String(st)
      const hex = /#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})/i.exec(s2)
      if (hex) return [1, 2, 3].map(i => parseInt(hex[i], 16)).reduce((a, b) => a + b, 0) / 3
      const rgb = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(s2)
      if (rgb) return [1, 2, 3].map(i => Number(rgb[i])).reduce((a, b) => a + b, 0) / 3
      return null
    }
    const vals = ctx.styles.map(tone).filter(v => v !== null)
    return { mean: vals.reduce((a, b) => a + b, 0) / vals.length, max: Math.max(...vals) }
  }
  const plain = tones({})
  const dark = tones({ dim: 0.72 })
  expect(dark.mean).toBeLessThan(plain.mean * 0.6)
  // the rim is the one bright thing left on him
  const rimmed = tones({ dim: 0.72, rim: 1 })
  expect(rimmed.max).toBeGreaterThan(dark.max * 1.3)
})

test('he can be at a desk, seen from behind', () => {
  const ctx = fakeCtx()
  drawBoy(ctx, { x: 200, y: 400, h: 160, pose: 'desk', clock: 1, reduced: true })
  for (const [px, py] of ctx.pathPoints) {
    expect(Number.isFinite(px)).toBe(true)
    expect(Number.isFinite(py)).toBe(true)
  }
  // head and shoulders only: nothing is drawn below where the chair is
  expect(ctx.pathPoints.every(([, py]) => py < 400 + 160 * 0.05)).toBe(true)
})

test('a rider sits, leans forward, and reaches the bars', () => {
  // On the first pass the riders were drawn standing upright on top of
  // the scooters, because the only side-on pose was a walk. A rider is
  // a different shape: folded at the hip and the knee, hands out front.
  const ctx = fakeCtx()
  drawBoy(ctx, { x: 200, y: 400, h: 140, pose: 'ride', clock: 1, reduced: true })
  const xs = ctx.pathPoints.map(([x]) => x)
  const ys = ctx.pathPoints.map(([, y]) => y)
  // he reaches well forward of his own hips, for the handlebars
  expect(Math.max(...xs)).toBeGreaterThan(200 + 140 * 0.30)
  // and he is UP: a rider is upright, not lying along the machine.
  // Unhandled poses fall through to the sleeping one, which is long and
  // flat and passed a looser version of this test by accident.
  expect(Math.min(...ys)).toBeLessThan(400 - 140 * 0.60)
  // and he is tipped INTO it: his shoulders are ahead of his hips.
  // Measured on the torso, whose four corners are the only points that
  // say which way the body leans.
  const high = ctx.pathPoints.filter(([, y]) => y < 400 - 140 * 0.3 && y > 400 - 140 * 0.5)
  const low = ctx.pathPoints.filter(([, y]) => Math.abs(y - 400) < 140 * 0.05)
  const mean = (ps) => ps.reduce((a, [x]) => a + x, 0) / ps.length
  expect(mean(high)).toBeGreaterThan(mean(low))
})

test('a seated rider has seated-length legs', () => {
  // Hip to foot on a seated person is about a third of standing height.
  // At the first proportion the legs reached a seventh of it, so every
  // rider hovered above the saddle with their feet in the air.
  const ctx = fakeCtx()
  drawBoy(ctx, { x: 200, y: 400, h: 140, pose: 'ride', clock: 1, reduced: true })
  const below = Math.max(...ctx.pathPoints.map(([, y]) => y)) - 400
  expect(below / 140).toBeGreaterThan(0.24)
  expect(below / 140).toBeLessThan(0.42)
})

test('he is built on human proportions, not bobblehead ones', () => {
  // The head was 0.29 of his total height -- a three-and-a-half-head
  // figure, which is a toddler's proportion and reads as a toy. Real
  // people run six to seven and a half heads tall; a stylised adult
  // sits around six. This is most of what "looks real" means here.
  expect(HEAD_R * 2).toBeGreaterThan(1 / 7.5)
  expect(HEAD_R * 2).toBeLessThan(1 / 5)
})

test('he is shaded, not filled flat', () => {
  // A flat fill has no form. One soft shadow side on the head and the
  // body, consistently lit, is the difference between a sticker and a
  // drawing of a person.
  const ctx = fakeCtx()
  drawBoy(ctx, { x: 200, y: 400, h: 160, pose: 'stand-back', clock: 1, reduced: true })
  expect(ctx.gradients.length).toBeGreaterThan(0)
})

test('someone sitting on the hill faces the city, like everybody else', () => {
  // The two friends were drawn in the side-on sitting pose, so on a
  // hilltop whose whole subject is three people looking OUT they sat
  // facing the camera with their faces showing. Nobody does that.
  const ctx = fakeCtx()
  drawBoy(ctx, { x: 200, y: 400, h: 150, pose: 'sit-back', clock: 1, reduced: true })
  // no eye: an eye is a small white disc, and from behind there is none
  const whites = ctx.styles.filter(s => /#f{3,6}|rgb\(25[0-5],\s*25[0-5]/.test(String(s)))
  expect(whites.length).toBe(0)
  // He is UPRIGHT and seated: his head sits between half and three
  // quarters of his height above the seat. Unhandled poses fall through
  // to the sleeping one, which is flat and has no eye either, and passed
  // a looser version of this test by accident.
  // the topmost circle of head size -- his knees are circles too, and
  // at this scale they are close enough in radius to match the filter
  const head = ctx.arcs
    .filter(a => Math.abs(a.r - 150 * HEAD_R) < 150 * 0.02)
    .sort((a, b) => a.y - b.y)[0]
  expect(head).toBeDefined()
  expect(head.y).toBeLessThan(400 - 150 * 0.45)
  expect(head.y).toBeGreaterThan(400 - 150 * 0.78)
})
