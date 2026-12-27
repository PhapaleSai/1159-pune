/**
 * The first stop, always: a panipuri cart under a bulb. One plate each, and
 * then the argument about who said "thoda teekha".
 */
import { seededAt } from '../core/rand.js'
import { drawPerson, CAST } from './people.js'
import { machine, CHETAK } from './ride.js'
import { bubble } from './words.js'
import { drawCrowd } from './crowd.js'
import { PANI, MASALA } from '../timeline.js'
import { table, tag, popIn, vessel } from './food.js'

const clamp01 = (x) => Math.max(0, Math.min(1, x))
const between = (q, a, b, e = 0.03) => Math.min(clamp01((q - a) / e), clamp01((b - q) / e))

export function panipuriLayout (w, h) {
  const tall = h > w
  const H = tall ? w * 0.54 : Math.min(h * 0.52, w * 0.32)
  const floor = tall ? h * 0.80 : h * 0.87
  const cart = tall ? { x: w * 0.12, w: w * 0.76 } : { x: w * 0.31, w: w * 0.38 }
  const spots = tall ? [w * 0.17, w * 0.67, w * 0.84] : [w * 0.27, w * 0.655, w * 0.775]
  return { tall, H, floor, cart: { ...cart, top: floor - H * 0.46 }, spots }
}

/** One puri: a crisp little gold ball, with the hole it is filled through. */
function puri (ctx, x, y, r) {
  ctx.fillStyle = 'rgb(222,154,70)'
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = 'rgb(248,200,116)'
  ctx.beginPath(); ctx.arc(x - r * 0.28, y - r * 0.30, r * 0.46, 0, Math.PI * 2); ctx.fill()
}

export function drawPanipuri (ctx, env) {
  if (!env.pani) return
  ctx._layer?.('panipuri')
  const { w, h } = env
  const q = env.pani
  const ck = env.reduced ? 0 : (env.clock || 0)
  const [m0, m1] = MASALA.map(s => (s - PANI[0]) / (PANI[1] - PANI[0]))
  if (q >= m0 - 1e-9 && q < m1 - 1e-9) return masala(ctx, w, h, (q - m0) / (m1 - m0), ck)
  const second = q >= m1 - 1e-9                          // the masala puri has come: two plates, three people
  const L = panipuriLayout(w, h)
  const { tall, H, floor, cart, spots } = L

  // --- the street: evening, shops lit, strings of bulbs ---
  const sky = ctx.createLinearGradient(0, 0, 0, floor)
  sky.addColorStop(0, 'rgb(46,44,104)'); sky.addColorStop(0.6, 'rgb(140,84,132)'); sky.addColorStop(1, 'rgb(240,150,110)')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  const n = tall ? 4 : 8
  for (let i = 0; i < n; i++) {
    const bx = w * i / n
    const bh = H * (0.95 + seededAt(i, 441) * 0.75)
    ctx.fillStyle = ['rgb(112,82,124)', 'rgb(132,92,120)', 'rgb(98,78,122)'][i % 3]
    ctx.fillRect(bx, floor - bh, w / n + 1, bh)
    for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) {
      if (floor - bh + H * (0.08 + r * 0.2) > floor - H * 0.62) continue
      ctx.fillStyle = seededAt(i * 20 + r * 3 + c, 442) < 0.6 ? 'rgba(255,212,136,0.92)' : 'rgb(84,66,104)'
      ctx.fillRect(bx + w / n * (0.14 + c * 0.28), floor - bh + H * (0.08 + r * 0.2), w / n * 0.15, H * 0.10)
    }
    // the shop underneath, shutters up
    ctx.fillStyle = ['rgb(255,206,130)', 'rgb(186,226,226)', 'rgb(255,186,140)', 'rgb(240,216,160)'][i % 4]
    ctx.fillRect(bx + w / n * 0.08, floor - H * 0.46, w / n * 0.84, H * 0.46)
    ctx.fillStyle = ['rgb(196,70,74)', 'rgb(64,128,128)', 'rgb(222,146,52)', 'rgb(94,90,160)'][i % 4]
    ctx.fillRect(bx + w / n * 0.04, floor - H * 0.58, w / n * 0.92, H * 0.12)
  }
  for (let i = 0; i <= 30; i++) {
    const k = i / 30
    const on = 0.6 + 0.4 * Math.sin(ck * 3 + i * 1.7)
    ctx.fillStyle = [`rgba(255,226,130,${on})`, `rgba(255,130,120,${on})`, `rgba(140,236,200,${on})`][i % 3]
    ctx.beginPath(); ctx.arc(w * k, floor - H * 1.34 + H * 0.10 * Math.abs(Math.sin(k * Math.PI * 3)), H * 0.012, 0, Math.PI * 2); ctx.fill()
  }
  const ground = ctx.createLinearGradient(0, floor, 0, h)
  ground.addColorStop(0, 'rgb(150,108,112)'); ground.addColorStop(1, 'rgb(78,66,92)')
  ctx.fillStyle = ground
  ctx.fillRect(0, floor - H * 0.01, w, h - floor + H * 0.02)

  const light = [1.05, 0.93, 0.82]
  if (!tall) machine(ctx, { ...CHETAK, x: w * 0.10, ground: floor + H * 0.03, H: H * 0.90, ck: 0.4, light, riders: [], parked: true })

  // --- the canopy over the cart, its sign, its bulb ---
  const { x: cx, w: cw, top } = cart
  const mid = cx + cw / 2
  const face = tall ? w * 0.42 : mid                  // the part of the cart nobody stands in front of
  const roof = floor - H * 1.20
  ctx.fillStyle = 'rgb(112,74,58)'
  for (const k of [0.03, 0.97]) ctx.fillRect(cx + cw * k - H * 0.010, roof, H * 0.020, top - roof)

  // the man himself, behind it
  const serve = Math.max(0, Math.sin(ck * 1.7))
  drawPerson(ctx, { x: face - H * 0.02, y: floor - H * 0.45, h: H * 0.96, look: CAST.bhaiya, dir: Math.sin(ck * 0.55) > 0 ? 1 : -1, pose: 'type', rest: true, clock: ck, cheers: serve * 0.5, smile: 1, noLegs: true })

  const stripes = 10
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? 'rgb(255,240,206)' : 'rgb(232,92,64)'
    const a = cx - H * 0.06 + (cw + H * 0.12) * i / stripes
    const sw = (cw + H * 0.12) / stripes
    ctx.beginPath(); ctx.moveTo(a + (mid - a) * 0.10, roof - H * 0.12); ctx.lineTo(a + sw + (mid - a - sw) * 0.10, roof - H * 0.12)
    ctx.lineTo(a + sw + 0.6, roof + H * 0.03); ctx.arc(a + sw / 2, roof + H * 0.03, sw / 2, 0, Math.PI); ctx.closePath(); ctx.fill()
  }
  drawCrowd(ctx, 'pani', { w, h, H, feet: floor - H * 0.01, ck, light: [1, 0.9, 0.86] })

  // --- the cart ---
  for (const k of [0.20, 0.80]) {
    const wx = cx + cw * k
    ctx.strokeStyle = 'rgb(72,48,48)'
    ctx.lineWidth = H * 0.020
    ctx.beginPath(); ctx.arc(wx, floor - H * 0.105, H * 0.105, 0, Math.PI * 2); ctx.stroke()
    ctx.lineWidth = H * 0.008
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 6; ctx.beginPath(); ctx.moveTo(wx - Math.cos(a) * H * 0.10, floor - H * 0.105 - Math.sin(a) * H * 0.10); ctx.lineTo(wx + Math.cos(a) * H * 0.10, floor - H * 0.105 + Math.sin(a) * H * 0.10); ctx.stroke() }
  }
  const body = ctx.createLinearGradient(0, top, 0, floor - H * 0.13)
  body.addColorStop(0, 'rgb(46,150,146)'); body.addColorStop(1, 'rgb(30,104,116)')
  ctx.fillStyle = body
  ctx.fillRect(cx, top, cw, H * 0.32)
  ctx.fillStyle = 'rgb(255,206,84)'
  ctx.fillRect(cx, top + H * 0.05, cw, H * 0.012); ctx.fillRect(cx, top + H * 0.27, cw, H * 0.012)
  ctx.save()
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillStyle = 'rgb(255,246,214)'
  let fs = H * 0.17
  ctx.font = `${Math.round(fs)}px 'EB Garamond', Georgia, serif`
  fs *= Math.min(1, (tall ? w * 0.36 : cw * 0.86) / ctx.measureText('PANI PURI').width)
  ctx.font = `${Math.round(fs)}px 'EB Garamond', Georgia, serif`
  ctx.fillText('PANI PURI', face, top + H * 0.168)
  ctx.restore()
  ctx.fillStyle = 'rgb(214,222,232)'                  // the steel top
  ctx.fillRect(cx - H * 0.02, top - H * 0.022, cw + H * 0.04, H * 0.03)

  // a glass case heaped with puris
  const bx = cx + cw * (tall ? 0.12 : 0.05)
  const bw = cw * (tall ? 0.24 : 0.34)
  const bh = H * 0.20
  ctx.save()
  ctx.beginPath(); ctx.rect(bx, top - bh - H * 0.02, bw, bh); ctx.clip()
  ctx.fillStyle = 'rgba(255,232,182,0.60)'
  ctx.fillRect(bx, top - bh - H * 0.02, bw, bh)
  const pr = H * 0.024
  for (let r = 0; r < 5; r++) {
    const c = 9 - r
    for (let i = 0; i < c; i++) puri(ctx, bx + bw * 0.5 + (i - (c - 1) / 2) * pr * 1.8, top - H * 0.02 - pr * (0.9 + r * 1.45), pr)
  }
  ctx.restore()
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'
  ctx.lineWidth = H * 0.006
  ctx.strokeRect(bx, top - bh - H * 0.02, bw, bh)
  // the clay pot, wrapped in red, with the green water in it
  const mx = cx + cw * 0.80
  ctx.fillStyle = 'rgb(190,96,62)'
  ctx.beginPath(); ctx.ellipse(mx, top - H * 0.085, H * 0.092, H * 0.075, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = 'rgb(214,50,62)'
  ctx.beginPath(); ctx.ellipse(mx, top - H * 0.075, H * 0.094, H * 0.034, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = 'rgb(222,130,88)'
  ctx.beginPath(); ctx.ellipse(mx, top - H * 0.150, H * 0.062, H * 0.018, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = 'rgb(112,176,70)'
  ctx.beginPath(); ctx.ellipse(mx, top - H * 0.150, H * 0.050, H * 0.012, 0, 0, Math.PI * 2); ctx.fill()
  // chutneys
  for (const [k, col] of [[0.48, 'rgb(150,60,40)'], [0.56, 'rgb(96,160,70)'], [0.64, 'rgb(240,220,170)']]) {
    ctx.fillStyle = 'rgb(224,230,240)'
    ctx.fillRect(cx + cw * k - H * 0.024, top - H * 0.062, H * 0.048, H * 0.042)
    ctx.fillStyle = col
    ctx.beginPath(); ctx.ellipse(cx + cw * k, top - H * 0.062, H * 0.024, H * 0.008, 0, 0, Math.PI * 2); ctx.fill()
  }
  // the bulb
  const by = roof + H * 0.15
  ctx.fillStyle = 'rgb(60,44,54)'
  ctx.fillRect(mid + H * 0.16, roof, H * 0.005, H * 0.13)
  const g = ctx.createRadialGradient(mid + H * 0.162, by, 0, mid + H * 0.162, by, H * 0.62)
  g.addColorStop(0, 'rgba(255,238,184,0.85)'); g.addColorStop(0.08, 'rgba(255,220,140,0.42)'); g.addColorStop(1, 'rgba(255,190,100,0)')
  ctx.fillStyle = g
  ctx.fillRect(mid - H * 0.5, by - H * 0.65, H * 1.3, H * 1.3)

  // --- the three of them, eating as fast as he can fill ---
  const hot = between(q, 0.38, 0.55)
  const feet = floor + H * 0.055
  spots.forEach((x, i) => {
    const id = ['sai', 'vishal', 'gunesh'][i]
    const k = CAST[id].size
    const bite = q < 0.14 ? 0 : Math.max(0, Math.sin(ck * 2.3 + i * 2.2))
    const chilli = i === 0 ? hot : 0
    ctx.fillStyle = 'rgba(40,16,30,0.30)'
    ctx.beginPath(); ctx.ellipse(x, feet, H * 0.17, H * 0.022, 0, 0, Math.PI * 2); ctx.fill()
    const look = chilli ? { ...CAST.sai, skin: CAST.sai.skin.map((v, c) => v + [30, -44, -40][c] * chilli) } : CAST[id]
    drawPerson(ctx, {
      x, y: feet - H * k * 0.465, h: H * k, dir: i === 0 || (second && i === 1) ? 1 : -1, pose: 'stand', look, light, clock: ck + i * 2.1, smile: 1,
      ...(second && i === 1 ? { sip: bite, snack: true, offer: 1 - bite } : { bowl: second ? 'plate' : true }), bite: chilli ? 0 : bite, joy: second && bite < 0.3 ? 1 : 0, gape: chilli ? 0.75 + 0.25 * Math.sin(ck * 9) : clamp01((bite - 0.55) * 2.4), wave: chilli * 0.9
    })
    if (chilli > 0.3) {                                // steam, from the ears
      for (let p = 0; p < 5; p++) {
        const u = (ck * 0.9 + p / 5) % 1
        ctx.fillStyle = `rgba(255,250,246,${0.75 * (1 - u) * chilli})`
        ctx.beginPath(); ctx.arc(x - H * (0.10 + u * 0.12), feet - H * (0.90 + u * 0.16) + Math.sin(p * 3 + ck * 4) * H * 0.01, H * (0.012 + u * 0.024), 0, Math.PI * 2); ctx.fill()
      }
    }
  })

  const say = (a, b, x, line) => { const on = between(q, a, b); if (on > 0) bubble(ctx, w, h, x, feet - H * 1.12, H, line, on) }
  say(0.05, 0.23, tall ? mid : spots[1], 'Bhaiya, ek dum teekha! 🌶️')
  say(0.26, 0.37, mid, 'Pehle main! 😋')
  say(0.39, 0.54, spots[0] + H * 0.12, 'Paani! Paani! 🥵')
  say(0.555, 0.665, tall ? mid : spots[1], 'Bhaiya, ab 2 plate masala puri! 😋')
  say(0.81, 0.955, spots[1], 'Do plate, teen log? Jaldi khao! 😂')
}

/** Close on the cart: both plates of it. */
function masala (ctx, w, h, k, ck) {
  const tall = h > w
  const r = tall ? Math.min(w * 0.36, h * 0.17) : Math.min(w * 0.19, h * 0.36)
  table(ctx, w, h, ck, ['rgb(236,140,84)', 'rgb(196,92,84)'], ['rgb(196,206,218)', 'rgb(128,138,158)'])
  ctx.save()
  const spots = tall ? [[w * 0.45, h * 0.29], [w * 0.55, h * 0.55]] : [[w * 0.28, h * 0.50], [w * 0.72, h * 0.50]]
  spots.forEach(([x, y0], i) => {
    const p = popIn(k, i * 0.16)
    const y = y0 - r * 0.3 * p.up
    ctx.globalAlpha = p.a
    vessel(ctx, x, y, r, r * 0.46)
    // six flat puris, each under potato, chutneys, onion, sev and coriander
    for (const [a, b] of [[-0.40, -0.17], [0.02, -0.21], [0.43, -0.16], [-0.44, 0.11], [-0.01, 0.10], [0.42, 0.12]]) topped(ctx, x + a * r * 1.22, y + b * r * 1.12, r * 0.29, i * 10 + a * 7 + b * 3)
  })
  tag(ctx, w, tall ? w * 0.5 : w * 0.5, tall ? h * 0.74 : h * 0.795, Math.max(19, r * 0.20), '2 Plate Masala Puri 😋', popIn(k, 0.28).a)
  ctx.restore()
}

function topped (ctx, x, y, r, seed) {
  const spot = (c, a, b, rx, ry = rx, turn = 0) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x + a * r, y + b * r, rx * r, ry * r, turn, 0, Math.PI * 2); ctx.fill() }
  spot('rgba(90,44,20,0.28)', 0.03, 0.14, 1.02, 0.62)
  spot('rgb(188,112,42)', 0, 0.05, 1, 0.60); spot('rgb(232,164,76)', 0, 0, 0.96, 0.55)
  spot('rgb(240,206,122)', 0, -0.10, 0.74, 0.42)                                  // potato
  spot('rgb(146,52,34)', -0.24, -0.16, 0.36, 0.18, 0.3); spot('rgb(88,150,62)', 0.28, -0.08, 0.32, 0.16, -0.3)   // sweet, green
  ctx.lineCap = 'round'
  for (let i = 0; i < 26; i++) {                                                    // sev
    const a = seededAt(i, 520 + Math.round(seed)) * Math.PI * 2
    const d = Math.sqrt(seededAt(i, 540 + Math.round(seed))) * 0.60
    const t = seededAt(i, 560) * Math.PI
    const px = x + Math.cos(a) * d * r
    const py = y + (-0.22 + Math.sin(a) * d * 0.52) * r
    ctx.strokeStyle = i % 3 ? 'rgb(255,208,72)' : 'rgb(236,170,44)'
    ctx.lineWidth = r * 0.065
    ctx.beginPath(); ctx.moveTo(px - Math.cos(t) * r * 0.13, py - Math.sin(t) * r * 0.07); ctx.lineTo(px + Math.cos(t) * r * 0.13, py + Math.sin(t) * r * 0.07); ctx.stroke()
  }
  for (let i = 0; i < 5; i++) spot(i % 2 ? 'rgb(226,120,160)' : 'rgb(255,236,240)', seededAt(i, 581) - 0.5, -0.28 + 0.34 * (seededAt(i, 582) - 0.5), 0.085, 0.060)   // onion
  for (let i = 0; i < 4; i++) spot('rgb(62,142,62)', 0.9 * (seededAt(i, 583) - 0.5), -0.30 + 0.30 * (seededAt(i, 584) - 0.5), 0.095, 0.050, i)                    // coriander
}
