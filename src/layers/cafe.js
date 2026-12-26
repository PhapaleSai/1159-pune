/**
 * Neha Cafe in Sahakar Nagar, on the way up, after photographs of the place:
 * a brown fascia with a round badge and fat white letters, spotlights under
 * it, black pillars, a wooden counter lit from beneath, an orange striped
 * canopy over the lot. Charcoal, never black: the light is the picture.
 */
import { seededAt } from '../core/rand.js'
import { drawPerson, coldCoffee, CAST } from './people.js'
import { machine } from './ride.js'
import { bubble } from './words.js'

const clamp01 = (x) => Math.max(0, Math.min(1, x))
const between = (q, a, b, e = 0.03) => Math.min(clamp01((q - a) / e), clamp01((b - q) / e))

export const SIGN = 'NEHA CAFÉ'
const A = { w: 0.66, strokes: [[[0, 1], [0.04, 0.5], [0.12, 0.08], [0.33, 0], [0.54, 0.08], [0.62, 0.5], [0.66, 1]], [[0.07, 0.62], [0.60, 0.62]]] }
const E = { w: 0.46, strokes: [[[0.46, 0.02], [0.04, 0], [0, 0.5], [0, 1], [0.46, 0.98]], [[0, 0.5], [0.38, 0.48]]] }
/** The sign's letters, as strokes of a round brush, a unit high. */
export const GLYPHS = {
  N: { w: 0.62, strokes: [[[0, 1], [0.04, 0.02], [0.56, 0.98], [0.62, 0]]] },
  E,
  H: { w: 0.60, strokes: [[[0.04, 0], [0, 1]], [[0.56, 0], [0.60, 1]], [[0.02, 0.52], [0.58, 0.48]]] },
  A,
  C: { w: 0.56, strokes: [[[0.56, 0.10], [0.30, -0.02], [0.02, 0.22], [0, 0.62], [0.18, 0.98], [0.56, 0.92]]] },
  F: { w: 0.46, strokes: [[[0.46, 0.0], [0.04, 0.02], [0, 1]], [[0.02, 0.50], [0.38, 0.48]]] },
  'É': { w: 0.46, strokes: [...E.strokes, [[0.20, -0.22], [0.38, -0.38]]] }
}

/** Set `word` with its top left at (x, y), `size` high. Returns its width. */
function letters (ctx, word, x, y, size, measure = false) {
  let at = x
  for (const ch of word) {
    const g = GLYPHS[ch]
    if (!measure) {
      for (const pts of g.strokes) {
        const P = pts.map(([a, b]) => [at + a * size, y + b * size])
        ctx.beginPath(); ctx.moveTo(...P[0])
        if (P.length < 5) for (const q of P.slice(1)) ctx.lineTo(...q)
        else {                                       // the round ones are round
          for (let i = 1; i < P.length - 1; i++) {
            const end = i === P.length - 2 ? P[i + 1] : [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2]
            ctx.quadraticCurveTo(...P[i], ...end)
          }
        }
        ctx.stroke()
      }
    }
    at += (g.w + 0.30) * size
  }
  return at - x - 0.30 * size
}

export function cafeLayout (w, h) {
  const tall = h > w
  const H = tall ? w * 0.56 : Math.min(h * 0.52, w * 0.32)
  const floor = tall ? h * 0.80 : h * 0.87
  const gap = tall ? w * 0.27 : H * 0.52
  const mid = tall ? w * 0.50 : w * 0.54
  const shop = tall ? { x: w * 0.07, w: w * 0.86 } : { x: w * 0.13, w: w * 0.62 }
  const top = floor - H * (tall ? 1.28 : 1.20)
  const sh = tall ? H * 0.42 : H * 0.25
  return { tall, H, floor, shop: { ...shop, top }, sign: { x: 0, w, y: top - sh, h: sh }, spots: [mid - gap, mid, mid + gap] }
}

function glow (ctx, x, y, r, col, a) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r)
  g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(1, `rgba(${col},0)`)
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r, r * 2, r * 2)
}

/** A white downlight in the ceiling, with a bit of a star on it. */
function spot (ctx, x, y, r) {
  glow(ctx, x, y, r * 7, '214,232,255', 0.42)
  ctx.fillStyle = 'rgb(255,255,255)'
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill()
}

export function drawCafe (ctx, env) {
  if (!env.cafe) return
  ctx._layer?.('cafe')
  const { w, h } = env
  const q = env.cafe
  const ck = env.reduced ? 0 : (env.clock || 0)
  const L = cafeLayout(w, h)
  const { H, floor, shop, sign, tall } = L
  const { x: sx, w: sw, top } = shop

  // --- the front: charcoal panels, a shade lighter where the light falls ---
  const front = ctx.createLinearGradient(0, 0, 0, floor)
  front.addColorStop(0, 'rgb(70,60,72)'); front.addColorStop(0.5, 'rgb(76,78,96)'); front.addColorStop(1, 'rgb(62,62,78)')
  ctx.fillStyle = front
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = 'rgba(20,18,30,0.28)'
  for (let i = 1; i < 12; i++) ctx.fillRect(w * i / 12, top, Math.max(1, H * 0.004), floor - top)

  // --- the canopy: orange stripes, lit from below, coming towards us ---
  const cb = sign.y
  const cloth = ctx.createLinearGradient(0, 0, 0, cb)
  cloth.addColorStop(0, 'rgb(150,82,52)'); cloth.addColorStop(1, 'rgb(236,150,84)')
  ctx.fillStyle = cloth
  ctx.fillRect(0, 0, w, cb)
  ctx.fillStyle = 'rgba(255,222,168,0.62)'
  const n = tall ? 13 : 26
  for (let i = -n; i < n * 2; i++) {
    // stripes run away from the eye, so they close up at the shop
    const a = w * 0.5 + (i / n - 0.5) * w
    const b = w * 0.5 + (i / n - 0.5) * w * 1.7
    const ta = w / n * 0.42
    ctx.beginPath(); ctx.moveTo(a, cb); ctx.lineTo(a + ta, cb); ctx.lineTo(b + ta * 1.7, 0); ctx.lineTo(b, 0); ctx.closePath(); ctx.fill()
  }
  if (tall) {                                          // its iron frame
    ctx.fillStyle = 'rgba(86,48,40,0.75)'
    for (const k of [0.34, 0.68]) ctx.fillRect(0, cb * k, w, H * 0.016)
  }
  ctx.fillStyle = 'rgb(112,64,48)'
  ctx.fillRect(0, cb - H * 0.022, w, H * 0.022)

  // --- the fascia ---
  const board = ctx.createLinearGradient(0, sign.y, 0, sign.y + sign.h)
  board.addColorStop(0, 'rgb(96,62,54)'); board.addColorStop(1, 'rgb(76,50,48)')
  ctx.fillStyle = board
  ctx.fillRect(0, sign.y, w, sign.h)
  ctx.fillStyle = 'rgb(44,38,48)'
  ctx.fillRect(0, sign.y + sign.h - H * 0.018, w, H * 0.018)
  const [neha, cafe] = SIGN.split(' ')
  let size = sign.h * 0.50
  const wide = (z) => z * 1.55 + letters(ctx, neha, 0, 0, z, true) + z * 0.42 + letters(ctx, cafe, 0, 0, z * 0.62, true)
  size *= Math.min(1, w * (tall ? 0.74 : 0.84) / wide(size))
  const total = wide(size)
  const mid = tall ? w * 0.5 : sx + sw * 0.5
  let x = mid - total / 2
  const y = sign.y + (sign.h - size) / 2
  const r = size * 0.62
  const by = y + size * 0.5
  glow(ctx, mid, by, total * 0.62, '255,214,160', 0.20)
  ctx.fillStyle = 'rgb(255,250,238)'
  ctx.beginPath(); ctx.arc(x + r, by, r, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = 'rgba(150,104,76,0.55)'
  ctx.lineWidth = r * 0.05
  ctx.beginPath(); ctx.arc(x + r, by, r * 0.80, 0, Math.PI * 2); ctx.stroke()
  ctx.fillStyle = 'rgba(150,104,76,0.85)'
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.font = `${Math.round(r * 0.72)}px 'EB Garamond', Georgia, serif`
  ctx.fillText('NC', x + r, by + r * 0.04)
  x += size * 1.55
  ctx.save()
  ctx.lineCap = 'round'; ctx.lineJoin = 'round'
  const nw = letters(ctx, neha, x, y, size, true)
  for (const [style, k, drop] of [['rgba(30,18,20,0.55)', 0.24, 0.05], ['rgb(255,251,240)', 0.21, 0]]) {   // raised letters
    ctx.strokeStyle = style
    ctx.lineWidth = size * k
    letters(ctx, neha, x + size * drop, y + size * drop, size)
    ctx.lineWidth = size * 0.62 * k
    letters(ctx, cafe, x + nw + size * (0.42 + drop), y + size * (0.36 + drop), size * 0.62)
  }
  ctx.restore()

  // --- inside: slate walls, bright, with the shelves and the wooden badge ---
  const room = ctx.createLinearGradient(0, top, 0, floor)
  room.addColorStop(0, 'rgb(98,112,138)'); room.addColorStop(0.5, 'rgb(156,170,188)'); room.addColorStop(1, 'rgb(120,128,146)')
  ctx.fillStyle = room
  ctx.fillRect(sx, top, sw, floor - top)
  ctx.fillStyle = 'rgb(74,84,110)'                     // the dropped ceiling
  ctx.beginPath(); ctx.moveTo(sx, top); ctx.lineTo(sx + sw, top); ctx.lineTo(sx + sw * 0.92, top + H * 0.13); ctx.lineTo(sx + sw * 0.08, top + H * 0.13); ctx.closePath(); ctx.fill()
  for (let i = 0; i < 7; i++) spot(ctx, sx + sw * (0.14 + i * 0.12), top + H * (i % 2 ? 0.045 : 0.09), H * 0.008)
  for (const [k, sy, wd] of [[0.36, 0.42, 0.20], [0.60, 0.50, 0.17]]) {
    const y0 = top + H * sy
    ctx.fillStyle = 'rgb(150,98,62)'
    ctx.fillRect(sx + sw * k, y0, sw * wd, H * 0.018)
    ctx.fillRect(sx + sw * k, y0 - H * 0.15, H * 0.012, H * 0.15)
    for (let i = 0; i < 5; i++) {
      const jx = sx + sw * (k + wd * (0.16 + i * 0.18))
      if (i % 2) coldCoffee(ctx, jx, y0, H * 0.095)
      else { ctx.fillStyle = ['rgb(220,96,70)', 'rgb(240,226,196)', 'rgb(94,150,134)'][i / 2]; ctx.fillRect(jx - H * 0.02, y0 - H * 0.08, H * 0.04, H * 0.08) }
    }
  }
  const nx = sx + sw * (tall ? 0.88 : 0.265)           // the round wooden badge on the back wall
  const ny = top + H * (tall ? 0.30 : 0.46)
  ctx.fillStyle = 'rgb(188,122,76)'
  ctx.beginPath(); ctx.arc(nx, ny, H * 0.085, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = 'rgb(92,54,40)'
  ctx.lineWidth = H * 0.006
  ctx.beginPath(); ctx.arc(nx, ny, H * 0.066, 0, Math.PI * 2); ctx.stroke()
  ctx.fillStyle = 'rgb(82,46,36)'
  ctx.font = `${Math.round(H * 0.062)}px 'EB Garamond', Georgia, serif`
  ctx.fillText('NC', nx, ny + H * 0.004)

  // whoever is making them
  const cy = floor - H * 0.42
  const px = tall ? w * 0.905 : sx + sw * 0.13
  drawPerson(ctx, { x: px, y: floor - H * 0.46, h: H * 0.94, look: CAST.dada, dir: tall ? -1 : 1, pose: 'stand', clock: ck, smile: 1 })

  // --- the counter: warm wood, a step in it, a light under the lip ---
  const wood = ctx.createLinearGradient(0, cy, 0, floor)
  wood.addColorStop(0, 'rgb(255,190,104)'); wood.addColorStop(0.35, 'rgb(222,146,80)'); wood.addColorStop(1, 'rgb(158,96,58)')
  ctx.fillStyle = wood
  ctx.fillRect(sx, cy, sw, floor - cy)
  ctx.strokeStyle = 'rgba(110,60,34,0.40)'
  ctx.lineWidth = Math.max(1, H * 0.004)
  for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(sx + sw * i / 6, cy + H * 0.12); ctx.lineTo(sx + sw * i / 6, floor); ctx.stroke() }
  for (let i = 0; i < 16; i++) {                       // the grain
    const gy = cy + H * (0.14 + seededAt(i, 411) * 0.26)
    const gx = sx + sw * seededAt(i, 412) * 0.86
    ctx.beginPath(); ctx.moveTo(gx, gy); ctx.quadraticCurveTo(gx + sw * 0.05, gy + H * 0.008, gx + sw * 0.11, gy); ctx.stroke()
  }
  ctx.fillStyle = 'rgb(196,126,72)'
  ctx.fillRect(sx, cy - H * 0.02, sw, H * 0.12)
  ctx.fillStyle = 'rgb(72,46,42)'
  ctx.fillRect(sx, cy - H * 0.035, sw, H * 0.022)
  ctx.fillStyle = 'rgba(255,246,206,0.95)'
  ctx.fillRect(sx + sw * 0.05, cy + H * 0.102, sw * 0.90, H * 0.010)

  // --- brass lamps hanging over it ---
  for (const k of tall ? [0.18, 0.50] : [0.26, 0.50, 0.74]) {
    const lx = sx + sw * k
    const ly = top + H * 0.235
    ctx.fillStyle = 'rgb(48,42,52)'
    ctx.fillRect(lx - H * 0.003, top, H * 0.006, ly - top - H * 0.05)
    glow(ctx, lx, ly + H * 0.02, H * 0.26, '255,196,96', 0.50)
    ctx.fillStyle = 'rgb(206,140,56)'
    ctx.beginPath(); ctx.moveTo(lx - H * 0.018, ly - H * 0.055); ctx.lineTo(lx + H * 0.018, ly - H * 0.055); ctx.lineTo(lx + H * 0.085, ly); ctx.lineTo(lx - H * 0.085, ly); ctx.closePath(); ctx.fill()
    ctx.fillStyle = 'rgb(255,242,196)'
    ctx.beginPath(); ctx.ellipse(lx, ly, H * 0.080, H * 0.016, 0, 0, Math.PI * 2); ctx.fill()
  }

  // --- the black pillars, and the lights along the soffit ---
  for (const x0 of [sx - H * 0.13, sx + sw - H * 0.02]) {
    const g = ctx.createLinearGradient(x0, 0, x0 + H * 0.15, 0)
    g.addColorStop(0, 'rgb(40,40,52)'); g.addColorStop(0.55, 'rgb(66,70,88)'); g.addColorStop(1, 'rgb(36,36,48)')
    ctx.fillStyle = g
    ctx.fillRect(x0, top, H * 0.15, floor - top)
  }
  for (let i = 0; i < (tall ? 6 : 11); i++) spot(ctx, w * (i + 0.5) / (tall ? 6 : 11), top + H * 0.012, H * 0.012)

  // --- out in front, on a wide screen: more lights, chairs ---
  if (!tall) {
    const rx = sx + sw + H * 0.16
    for (let i = 0; i < 6; i++) spot(ctx, rx + (w - rx) * (0.22 + (i % 2) * 0.46), top + H * (0.14 + i * 0.075), H * 0.009)
    for (const cx of [rx + H * 0.10, rx + H * 0.36]) chair(ctx, cx, floor, H)
  }

  // --- the pavement ---
  const ground = ctx.createLinearGradient(0, floor, 0, h)
  ground.addColorStop(0, 'rgb(132,112,112)'); ground.addColorStop(1, 'rgb(74,68,86)')
  ctx.fillStyle = ground
  ctx.fillRect(0, floor - H * 0.01, w, h - floor + H * 0.02)
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const spill = ctx.createLinearGradient(0, floor, 0, floor + H * 0.4)
  spill.addColorStop(0, 'rgba(255,170,90,0.36)'); spill.addColorStop(1, 'rgba(255,160,80,0)')
  ctx.fillStyle = spill
  ctx.beginPath(); ctx.moveTo(sx, floor); ctx.lineTo(sx + sw, floor); ctx.lineTo(sx + sw + H * 0.35, floor + H * 0.4); ctx.lineTo(sx - H * 0.35, floor + H * 0.4); ctx.closePath(); ctx.fill()
  ctx.restore()

  // --- both scooters, resting ---
  const light = [1.0, 0.92, 0.86]
  if (!tall) {
    machine(ctx, { x: w * 0.045, ground: floor + H * 0.05, H: H * 0.92, ck: 0.8, light, round: true, body: [112, 196, 188], trim: [248, 242, 226], riders: [], parked: true })
    machine(ctx, { x: w * 0.93, ground: floor + H * 0.05, H: H * 0.88, ck: 0.3, light, round: false, body: [214, 76, 70], trim: [246, 236, 224], riders: [], parked: true })
  }

  // --- the three of them ---
  const cheers = between(q, 0.62, 0.76)
  const feet = floor + H * 0.045
  L.spots.forEach((x, i) => {
    const id = ['boy', 'asha', 'veer'][i]
    const k = [1, 0.94, 0.97][i]
    const sip = Math.max(between(q, 0.34 + i * 0.05, 0.50 + i * 0.03), between(q, 0.80 + i * 0.03, 1.2))
    ctx.fillStyle = 'rgba(40,16,30,0.30)'
    ctx.beginPath(); ctx.ellipse(x, feet, H * 0.17, H * 0.022, 0, 0, Math.PI * 2); ctx.fill()
    drawPerson(ctx, {
      x, y: feet - H * k * 0.465, h: H * k, dir: i ? -1 : 1, pose: 'stand', look: CAST[id], light, clock: ck + i * 2.1,
      drink: q > 0.16, sip: sip * (1 - cheers), cheers, smile: 1
    })
  })
  // glasses meeting
  if (cheers > 0.6) {
    const gx = (L.spots[0] + L.spots[1]) / 2
    const gy = feet - H * 0.92
    ctx.strokeStyle = `rgba(255,250,214,${cheers})`
    ctx.lineWidth = H * 0.008
    ctx.lineCap = 'round'
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * (0.08 + 0.84 * i / 6)
      ctx.beginPath(); ctx.moveTo(gx + Math.cos(a) * H * 0.05, gy + Math.sin(a) * H * 0.05); ctx.lineTo(gx + Math.cos(a) * H * 0.10, gy + Math.sin(a) * H * 0.10); ctx.stroke()
    }
  }

  const say = (a, b, i, line) => {
    const on = between(q, a, b)
    if (on > 0) bubble(ctx, w, h, L.spots[i], feet - H * 1.12, H, line, on)
  }
  say(0.12, 0.40, 1, 'Bhaiya, teen cold coffee! 🥤')
  say(0.60, 0.80, 1, 'Cheers! 🎉')
}

/** One of the black slatted chairs outside. */
function chair (ctx, x, floor, H) {
  ctx.strokeStyle = 'rgb(30,30,40)'
  ctx.lineCap = 'round'
  ctx.lineWidth = H * 0.014
  const p = (a, b) => [x + a * H, floor - b * H]
  for (const [a, b] of [[[0, 0], [0.02, 0.44]], [[0.16, 0], [0.14, 0.44]], [[0, 0.22], [0.18, 0.22]], [[0.02, 0.44], [0.14, 0.44]], [[0.05, 0.24], [0.06, 0.43]], [[0.11, 0.24], [0.10, 0.43]]]) {
    ctx.beginPath(); ctx.moveTo(...p(...a)); ctx.lineTo(...p(...b)); ctx.stroke()
  }
}
