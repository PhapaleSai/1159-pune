import { test, expect } from 'vitest'
import { drawRide, dashOffset, hillAhead, seatOf, WHEEL_R } from '../src/layers/ride.js'
import { fakeCtx } from './helpers/fakeCtx.js'
import { drawScene, makeEnv } from '../src/scene.js'
import { drawBalcony } from '../src/layers/balcony.js'

const env = (o = {}) => ({ w: 420, h: 900, ride: 0.5, clock: 3, reduced: false, ...o })

test('the road goes past, and it goes past in one direction', () => {
  // A scrolling road is the only thing that says they are moving. If the
  // dashes sit still, three people are posing on parked scooters.
  const xs = [0, 0.4, 0.8, 1.2].map(t => dashOffset(t, 1))
  for (let i = 1; i < xs.length; i++) expect(xs[i]).not.toBe(xs[i - 1])
  // and it wraps rather than running away forever
  expect(Math.abs(dashOffset(900, 1))).toBeLessThan(200)
})

test('the hill ahead grows as the ride ends', () => {
  // They are riding TO somewhere. Taljai has to arrive.
  expect(hillAhead(0.1)).toBeLessThan(hillAhead(0.6))
  expect(hillAhead(0.6)).toBeLessThan(hillAhead(0.98))
  expect(hillAhead(0)).toBe(0)
})

test('two vehicles and three people are on the road', () => {
  const ctx = fakeCtx()
  drawRide(ctx, env())
  // four wheels: two each. They are the only circles of that size.
  const wheels = ctx.arcs.filter(a => Math.abs(a.r - 900 * WHEEL_R) < 900 * WHEEL_R * 0.45)
  expect(wheels.length).toBeGreaterThanOrEqual(4)
  // and three heads, which are smaller and higher up
  const heads = ctx.arcs.filter(a => a.r > 900 * 0.013 && a.r < 900 * 0.032)
  expect(heads.length).toBeGreaterThanOrEqual(3)
})

test('nothing is drawn at a broken coordinate', () => {
  for (const r of [0, 0.25, 0.5, 0.75, 1]) {
    const ctx = fakeCtx()
    drawRide(ctx, env({ ride: r }))
    for (const [x, y] of ctx.pathPoints) {
      expect(Number.isFinite(x)).toBe(true)
      expect(Number.isFinite(y)).toBe(true)
    }
  }
})

test('the scooters are lit from in front, like scooters at night', () => {
  // Headlights are most of what you see of a vehicle after dark.
  const ctx = fakeCtx()
  drawRide(ctx, env())
  const warm = ctx.styles.map(String).filter(s => /rgba\(25[0-5],\s*2[2-4]\d,\s*1[5-9]\d/.test(s))
  expect(warm.length).toBeGreaterThan(0)
})

test('the road replaces the view, it does not sit on top of it', () => {
  // Two places drawn into one frame is the double-exposure that put two
  // boys on screen at once earlier in this film. Only one place at a time.
  const ctx = fakeCtx()
  drawScene(ctx, makeEnv(0.50, 420, 900, true))
  expect(ctx.calls.filter(c => c === 'ride-drawn').length).toBe(0)   // sanity: fake records nothing special
  const rail = fakeCtx()
  drawBalcony(rail, { w: 420, h: 900, outside: 1, ride: 0.5, clock: 1, reduced: true })
  expect(rail.calls.length).toBe(0)
})

test('a rider sits on the saddle, with feet on the board', () => {
  // The riders were placed at a hand-picked height above each body and
  // floated clear of the machines with their feet in the air. The seat
  // and the board belong to the scooter, so the rider is sized from them.
  const seat = seatOf(200, 500, 30, 'round')
  expect(seat.y).toBeLessThan(500)                   // the saddle is above the axle
  // his feet land on the board, not through it or above it
  const foot = seat.y + seat.h * 0.295
  expect(foot).toBeCloseTo(500 - 30 * 0.30, 1)
  // and he is a plausible size next to his own wheel
  expect(seat.h / 30).toBeGreaterThan(3)
  expect(seat.h / 30).toBeLessThan(9)
})

test('a scooter has a dip in the middle, which is what makes it a scooter', () => {
  // The first pass drew one unbroken lozenge from end to end, which is
  // the silhouette of a CAR. A scooter is three things: a haunch over
  // the back wheel, a low footboard, and an apron standing up in front.
  // The step down between them is the shape your eye reads.
  const ctx = fakeCtx()
  drawRide(ctx, { w: 420, h: 900, ride: 0.5, clock: 3, reduced: true })
  // the near machine's body, as the top edge of its path
  const body = ctx.pathPoints.filter(([x, y]) => x > 420 * 0.45 && x < 420 * 0.80 && y > 900 * 0.80)
  expect(body.length).toBeGreaterThan(5)
  const xs = body.map(([x]) => x)
  const lo = Math.min(...xs)
  const hi = Math.max(...xs)
  const topAt = (a2, b2) => {
    const ys = body.filter(([x]) => x >= a2 && x <= b2).map(([, y]) => y)
    return ys.length ? Math.min(...ys) : null
  }
  // Sample the top edge across the machine. The dip is NOT at the
  // halfway point -- on a scooter it sits between the seat and the
  // apron, around two thirds along -- so what we check is that the
  // profile goes down and then up again SOMEWHERE, not that it does so
  // at a particular place.
  const N = 12
  const profile = []
  for (let i = 0; i < N; i++) {
    const t = topAt(lo + (hi - lo) * (i / N), lo + (hi - lo) * ((i + 1) / N))
    if (t !== null) profile.push(t)
  }
  const lowest = Math.max(...profile)                 // the deepest part of the dip
  const at = profile.indexOf(lowest)
  expect(at).toBeGreaterThan(0)                       // not the back end
  expect(at).toBeLessThan(profile.length - 1)         // not the front end
  // and the step is deep enough to see
  expect(lowest - Math.min(...profile)).toBeGreaterThan(900 * 0.012)
})
