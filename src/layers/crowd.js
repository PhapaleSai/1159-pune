/** Everybody else in Pune: queueing, eating, walking past. Always a size smaller and a shade dimmer than the three. */
import { drawPerson } from './people.js'

const suit = (a, b) => ({ lady: true, top: a, leg: a.map(v => v * 0.8), suit: [a, b, [226, 182, 90]], shoe: [120, 80, 70], hair: [38, 26, 28], skin: [204, 150, 114] })
const man = (top, leg, style, more = {}) => ({ top, leg, style, hair: [34, 26, 26], skin: [184, 130, 94], shoe: [70, 62, 72], helmet: [70, 84, 110], ...more })
export const FOLK = [
  man([214, 120, 72], [70, 78, 110], 'short', { helmet: [226, 226, 232] }),
  suit([84, 128, 170], [236, 170, 96]),
  man([118, 158, 124], [92, 80, 76], 'curly', { beard: 0.28 }),
  suit([214, 158, 66], [110, 160, 130]),
  man([232, 226, 212], [60, 66, 92], 'short', { moustache: true, glasses: true, hair: [150, 146, 148] }),
  man([150, 104, 156], [58, 60, 78], 'silky', { skin: [206, 156, 118], helmet: [200, 80, 74] }),
  suit([120, 156, 104], [150, 110, 160]),
  man([92, 140, 156], [84, 78, 92], 'curly', { helmet: [230, 184, 70] })
]

// [x as a share of the width, which way, what they hold]; the rest just talk
const PLACES = {
  pani: { tall: [[0.045, 1, 'bowl'], [0.30, 1, 'bowl'], [0.70, -1, 'bowl'], [0.955, -1, '']], wide: [[0.200, 1, 'bowl'], [0.36, 1, 'bowl'], [0.865, -1, 'bowl'], [0.935, -1, ''], [0.61, -1, 'bowl'], [0.71, -1, 'bowl']] },
  cafe: { tall: [[0.05, 1, 'drink'], [0.345, 1, ''], [0.655, -1, 'drink'], [0.955, -1, 'drink']], wide: [[0.045, 1, 'drink'], [0.115, -1, 'drink'], [0.20, 1, ''], [0.27, -1, 'drink'], [0.44, 1, ''], [0.655, -1, 'drink']] },
  tea: { tall: [[0.045, 1, 'chai'], [0.345, 1, 'chai'], [0.665, -1, ''], [0.96, -1, 'chai']], wide: [[0.030, 1, 'chai'], [0.262, 1, ''], [0.322, -1, 'chai'], [0.50, 1, 'chai'], [0.635, -1, 'chai']] }
}

/** Who is about, at a place, at a moment: x in pixels, k of a grown-up's height. */
export function crowdAt (place, w, h, ck) {
  const set = PLACES[place][h > w ? 'tall' : 'wide']
  const seed = place === 'pani' ? 0 : place === 'cafe' ? 3 : 5
  const still = set.map(([x, dir, has], i) => ({ x: x * w, dir, has, k: 0.82 + 0.03 * (i % 3), look: FOLK[(i + seed) % FOLK.length], pose: 'stand', i }))
  const strolling = [0, 1, 2].map(i => {
    const dir = i % 2 ? -1 : 1
    const u = (((i * 0.37 + ck * 0.022 * (1 + i * 0.2)) % 1) + 1) % 1
    return { x: (dir > 0 ? u : 1 - u) * w * 1.4 - w * 0.2, dir, has: '', k: 0.70 + 0.02 * i, look: FOLK[(i + seed + 6) % FOLK.length], pose: 'walk', i: i + 10 }
  })
  return [...strolling, ...still]
}

export function drawCrowd (ctx, place, { w, h, H, feet, ck, light }) {
  for (const p of crowdAt(place, w, h, ck)) {
    const ph = H * p.k
    const eat = Math.max(0, Math.sin(ck * 1.3 + p.i * 2.3))
    ctx.fillStyle = 'rgba(40,16,30,0.24)'
    ctx.beginPath(); ctx.ellipse(p.x, feet, ph * 0.16, ph * 0.020, 0, 0, Math.PI * 2); ctx.fill()
    drawPerson(ctx, {
      x: p.x, y: feet - ph * 0.465, h: ph, dir: p.dir, pose: p.pose, phase: ck * 0.85 + p.i, look: p.look, light: light.map(v => v * 0.86), clock: ck + p.i * 1.7, smile: 1,
      ...(p.has === 'bowl' ? { bowl: true, bite: eat } : p.has ? { [p.has]: true, sip: Math.max(0, eat - 0.4) * 1.6 } : { gape: p.pose === 'stand' ? eat * 0.4 : 0, joy: Math.sin(ck * 0.6 + p.i) > 0.3 ? 1 : 0 })
    })
  }
}
