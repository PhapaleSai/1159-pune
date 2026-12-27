/** Forgiven: the ice cream gets finished in the sitting room, and they want to hear all about it. */
import { drawPerson, CAST } from './people.js'
import { bubble } from './words.js'
import { seededAt } from '../core/rand.js'

const clamp01 = (x) => Math.max(0, Math.min(1, x))
const between = (q, a, b, e = 0.02) => Math.min(clamp01((q - a) / e), clamp01((b - q) / e))

/** Who says what: [from, to, seat, line]. Mom is 0, Dad 1, Sai 2. */
const TALK = [
  [0.05, 0.19, 1, 'Toh... kahan kahan ghoome? 😄'],
  [0.21, 0.37, 2, 'Panipuri, Taljai, FC Road... sab! 🛵'],
  [0.39, 0.53, 0, 'Hume bhi le jaata kabhi! 😊'],
  [0.55, 0.70, 1, 'Ek scooter, hum bhi teen hain! 😂'],
  [0.76, 0.86, 2, 'Chalo, main sone jaata hoon 🥱'],
  [0.88, 0.98, 0, 'Good night, beta! ❤️']
]

export function familyLayout (w, h) {
  const tall = h > w
  const H = tall ? w * 0.56 : Math.min(h * 0.62, w * 0.30)
  const floor = tall ? h * 0.78 : h * 0.88
  const mid = w * 0.50
  const seats = tall ? [w * 0.16, w * 0.40, w * 0.86] : [mid - H * 1.02, mid - H * 0.54, mid + H * 0.72]
  return { tall, H, floor, seats }
}

export function drawFamily (ctx, env) {
  if (!env.family) return
  ctx._layer?.('family')
  const { w, h } = env
  const q = env.family
  const ck = env.reduced ? 0 : (env.clock || 0)
  const { tall, H, floor, seats } = familyLayout(w, h)
  const box = (c, x, y, bw, bh) => { ctx.fillStyle = c; ctx.fillRect(x, y, bw, bh) }
  const round = (c, x, y, bw, bh, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + bw - r, y); ctx.quadraticCurveTo(x + bw, y, x + bw, y + r); ctx.lineTo(x + bw, y + bh); ctx.lineTo(x, y + bh); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); ctx.fill() }

  // --- the sitting room ---
  const wall = ctx.createLinearGradient(0, 0, 0, floor)
  wall.addColorStop(0, 'rgb(176,132,120)'); wall.addColorStop(1, 'rgb(238,196,150)')
  ctx.fillStyle = wall; ctx.fillRect(0, 0, w, h)
  box('rgb(158,112,100)', 0, floor - H * 0.10, w, h)
  box('rgb(126,84,80)', 0, floor - H * 0.13, w, H * 0.03)
  ctx.fillStyle = 'rgb(178,74,84)'
  ctx.beginPath(); ctx.ellipse(w * 0.5, floor + H * 0.05, tall ? w * 0.47 : H * 1.35, H * 0.085, 0, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = 'rgb(246,206,140)'; ctx.lineWidth = H * 0.008
  ctx.beginPath(); ctx.ellipse(w * 0.5, floor + H * 0.05, tall ? w * 0.44 : H * 1.28, H * 0.068, 0, 0, Math.PI * 2); ctx.stroke()

  // the window, and a city that has not gone to bed
  const vw = H * 0.86
  const vh = H * 0.66
  const vx = w * 0.5 - vw / 2
  const vy = floor - H * (tall ? 2.05 : 1.32)
  box('rgb(116,72,58)', vx - H * 0.03, vy - H * 0.03, vw + H * 0.06, vh + H * 0.06)
  ctx.save()
  ctx.beginPath(); ctx.rect(vx, vy, vw, vh); ctx.clip()
  const sky = ctx.createLinearGradient(0, vy, 0, vy + vh)
  sky.addColorStop(0, 'rgb(42,44,104)'); sky.addColorStop(1, 'rgb(132,92,146)')
  ctx.fillStyle = sky; ctx.fillRect(vx, vy, vw, vh)
  for (let i = 0; i < 9; i++) {
    const up = vh * (0.18 + 0.24 * seededAt(i, 491))
    box('rgb(70,58,104)', vx + vw * i / 9, vy + vh - up, vw / 9 + 1, up)
    for (let k = 0; k < 3; k++) if (seededAt(i * 3 + k, 492) > 0.4) box('rgb(255,214,138)', vx + vw * (i + 0.2 + k * 0.25) / 9, vy + vh - up * (0.8 - 0.2 * k), vw * 0.014, vh * 0.03)
  }
  for (let b = 0; b < 3; b++) {
    const u = (ck * 0.35 + b / 3) % 1
    const [bx, by] = [vx + vw * [0.24, 0.74, 0.50][b], vy + vh * [0.28, 0.34, 0.20][b]]
    ctx.fillStyle = [`rgba(255,206,120,${1 - u})`, `rgba(255,140,170,${1 - u})`, `rgba(150,226,255,${1 - u})`][b]
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8; ctx.beginPath(); ctx.arc(bx + Math.cos(a) * vh * 0.24 * u, by + Math.sin(a) * vh * 0.24 * u + vh * 0.06 * u * u, H * 0.007, 0, Math.PI * 2); ctx.fill() }
  }
  ctx.restore()
  box('rgb(116,72,58)', vx + vw / 2 - H * 0.010, vy, H * 0.020, vh)
  for (const s of [0, 1]) for (let i = 0; i < 3; i++) box(i % 2 ? 'rgb(206,120,72)' : 'rgb(224,142,86)', vx + (s ? vw - H * 0.02 : -H * 0.16) + i * H * 0.06, vy - H * 0.06, H * 0.062, vh + H * 0.16)

  // --- a sofa for two, and a chair pulled round to face it ---
  const seat = floor - H * 0.40
  const left = seats[0] - H * 0.25
  const right = seats[1] + H * 0.14
  const arm = seats[2] - H * 0.13
  const wide = H * 0.37
  ctx.fillStyle = 'rgba(40,16,30,0.28)'
  for (const [a, b] of [[left, right], [arm, arm + wide]]) { ctx.beginPath(); ctx.ellipse((a + b) / 2, floor + H * 0.01, (b - a) * 0.58, H * 0.032, 0, 0, Math.PI * 2); ctx.fill() }
  for (const [a, b, n] of [[left, right, 2], [arm, arm + wide, 1]]) {
    round('rgb(56,112,118)', a, seat - H * 0.36, b - a, H * 0.72, H * 0.07)
    for (let i = 0; i < n; i++) round('rgb(72,134,138)', a + (b - a) * (0.03 + i / n * 0.96), seat - H * 0.33, (b - a) * (0.94 / n - 0.01), H * 0.32, H * 0.05)
    round('rgb(88,152,152)', a, seat - H * 0.01, b - a, H * 0.13, H * 0.04)
    for (const x of [a + H * 0.02, b - H * 0.05]) box('rgb(92,58,52)', x, floor - H * 0.05, H * 0.03, H * 0.06)
  }
  round('rgb(48,98,106)', left - H * 0.04, seat - H * 0.15, H * 0.11, H * 0.51, H * 0.05)
  round('rgb(48,98,106)', arm + wide - H * 0.07, seat - H * 0.15, H * 0.11, H * 0.51, H * 0.05)

  // --- the three of them ---
  const laughing = between(q, 0.60, 0.75)
  const up = clamp01((q - 0.84) / 0.04)
  const walk = clamp01((q - 0.88) / 0.12)
  const light = [1.0, 0.92, 0.90]
  ;['mom', 'dad', 'sai'].forEach((id, i) => {
    const hh = H * CAST[id].size
    const his = i === 2
    const line = TALK.find(([a, b, who]) => who === i && between(q, a, b) > 0.5)
    const licking = q < 0.52 && !line ? Math.max(0, Math.sin(ck * 1.1 + i * 2)) * 0.9 : 0
    drawPerson(ctx, {
      x: seats[i] - (his ? H * 0.12 * up : 0) + (his ? walk * (w * 1.15 - seats[2]) : 0),
      y: floor - hh * (0.415 + (his ? 0.05 * up : 0)) - H * 0.006 * laughing * Math.abs(Math.sin(ck * 13)), h: hh,
      dir: his && !walk ? -1 : 1, pose: his && walk > 0 ? 'walk' : his && up > 0.5 ? 'stand' : 'sit', phase: walk * 2,
      look: CAST[id], light, clock: ck + i, smile: 1, joy: laughing > 0.4 ? 1 : 0,
      gape: Math.max(laughing * 0.5, line ? 0.3 + 0.3 * Math.sin(ck * 11) : 0),
      cone: q < 0.52 ? 1 : 0, sip: licking, snack: true,
      wag: q >= 0.52 && line && i === 1 ? 0.8 : 0, stretch: his ? between(q, 0.75, 0.83) : 0, wave: his ? 0 : between(q, 0.89, 1.2) * 0.8
    })
  })

  const lamp = ctx.createRadialGradient(w * 0.5, 0, 0, w * 0.5, 0, H * 1.9)
  lamp.addColorStop(0, 'rgba(255,226,166,0.26)'); lamp.addColorStop(1, 'rgba(255,200,130,0)')
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = lamp; ctx.fillRect(0, 0, w, h); ctx.restore()

  for (const [a, b, i, line] of TALK) { const on = between(q, a, b); if (on > 0) bubble(ctx, w, h, seats[i] + H * (i === 2 ? -0.05 : 0.05), floor - H * 0.97, H, line, on) }
}
