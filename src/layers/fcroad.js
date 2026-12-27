/**
 * Fergusson College Road at a quarter past twelve: every shutter still up,
 * half the city on the footpath, lights strung over all of it. The college
 * gate goes by early, so nobody has to ask which road it is.
 */
import { seededAt } from '../core/rand.js'
import { drawPerson } from './people.js'
import { FOLK } from './crowd.js'

const SHOPS = [
  ['MOMOS', [206, 76, 70]], null, ['VAISHALI', [62, 126, 96]], ['BOOKS', [70, 92, 160]],
  ['CHAI ☕', [214, 140, 52]], ['GOODLUCK', [168, 66, 84]], ['ICE CREAM', [222, 110, 150]], ['SHOES', [66, 130, 150]]
]

export function drawFcRoad (ctx, { w, h, ck, went, roadTop, u }) {
  const tall = h > w
  const sp = w * (tall ? 0.52 : 0.27)
  const sh = tall ? h * 0.150 : h * 0.27
  const foot = roadTop - h * 0.004
  const drift = went * w * (tall ? 0.085 : 0.050)
  ctx.save()
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  const sign = (str, x, y, room, px) => {
    ctx.font = `${Math.round(px)}px 'EB Garamond', Georgia, serif`
    const k = Math.min(1, room / Math.max(1, ctx.measureText(str).width))
    ctx.font = `${Math.max(8, Math.round(px * k))}px 'EB Garamond', Georgia, serif`
    ctx.fillText(str, x, y)
  }
  SHOPS.forEach((shop, i) => {
    let x = w * 0.02 + i * sp - drift + (i > 1 ? sp * 0.55 : 0)
    const bw = shop ? sp * 0.96 : sp * 1.50
    if (x > w || x + bw < 0) return
    if (!shop) return gate(ctx, x, bw, foot, sh, u, sign)
    const [name, c] = shop
    const col = (k) => `rgb(${c.map(v => Math.round(Math.min(255, v * k))).join(',')})`
    const up = sh * (1.25 + seededAt(i, 461) * 0.55)
    ctx.fillStyle = ['rgb(126,96,134)', 'rgb(146,108,128)', 'rgb(110,92,138)'][i % 3]
    ctx.fillRect(x, foot - up, bw, up)
    for (let k = 0; k < 4; k++) {
      ctx.fillStyle = seededAt(i * 5 + k, 462) < 0.6 ? 'rgb(255,216,146)' : 'rgb(78,68,108)'
      ctx.fillRect(x + bw * (0.10 + k * 0.22), foot - up + sh * 0.10, bw * 0.13, sh * 0.20)
    }
    const g = ctx.createLinearGradient(0, foot - sh * 0.62, 0, foot)
    g.addColorStop(0, 'rgb(255,240,196)'); g.addColorStop(1, 'rgb(246,190,120)')
    ctx.fillStyle = g
    ctx.fillRect(x + bw * 0.05, foot - sh * 0.62, bw * 0.90, sh * 0.62)
    for (let k = 0; k < 8; k++) {                       // what is on the shelves
      ctx.fillStyle = ['rgb(206,90,90)', 'rgb(82,130,170)', 'rgb(230,170,70)', 'rgb(110,150,100)'][(k + i) % 4]
      ctx.fillRect(x + bw * (0.10 + (k % 4) * 0.21), foot - sh * (0.44 - Math.floor(k / 4) * 0.20), bw * 0.13, sh * 0.13)
    }
    ctx.fillStyle = col(1)
    ctx.fillRect(x + bw * 0.02, foot - sh * 0.90, bw * 0.96, sh * 0.22)
    ctx.fillStyle = 'rgb(255,248,226)'
    sign(name, x + bw / 2, foot - sh * 0.785, bw * 0.8, sh * 0.17)
    for (let k = 0; k < 8; k++) {                       // the awning
      const a = x + bw * (0.02 + k * 0.12)
      ctx.fillStyle = k % 2 ? 'rgb(255,244,220)' : col(1.15)
      ctx.beginPath(); ctx.moveTo(a, foot - sh * 0.68); ctx.lineTo(a + bw * 0.12, foot - sh * 0.68); ctx.lineTo(a + bw * 0.12, foot - sh * 0.58); ctx.arc(a + bw * 0.06, foot - sh * 0.58, bw * 0.06, 0, Math.PI); ctx.closePath(); ctx.fill()
    }
  })
  // lights strung the whole length of it
  for (let k = 0; k < 3; k++) for (let i = 0; i <= 26; i++) {
    const at = i / 26
    const on = 0.55 + 0.45 * Math.sin(ck * 3 + i * 1.3 + k)
    ctx.fillStyle = [`rgba(255,224,140,${on})`, `rgba(255,140,150,${on})`, `rgba(150,230,255,${on})`][(i + k) % 3]
    ctx.beginPath(); ctx.arc(w * at, foot - sh * (2.0 + k * 0.26) + sh * 0.20 * Math.abs(Math.sin(at * Math.PI * (3 + k) - drift / w * 3)), u * 0.0042, 0, Math.PI * 2); ctx.fill()
  }
  // the banner, one after another across the road
  const bw = w * (tall ? 0.74 : 0.36)
  const every = w * (tall ? 1.05 : 0.70)
  for (let i = 0; i < 9; i++) {
    const x = w * 0.13 + i * every - drift
    if (x > w || x + bw < 0) continue
    const y = foot - sh * (tall ? 2.12 : 2.02)
    const bh = Math.min(sh * 0.30, bw * 0.13)
    ctx.fillStyle = 'rgb(196,52,84)'
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + bw / 2, y + bh * 0.35, x + bw, y); ctx.lineTo(x + bw, y + bh); ctx.quadraticCurveTo(x + bw / 2, y + bh * 1.35, x, y + bh); ctx.closePath(); ctx.fill()
    ctx.fillStyle = 'rgb(255,236,170)'
    sign('HAPPY NEW YEAR 2027', x + bw / 2, y + bh * 0.68, bw * 0.88, bh * 0.70)
  }
  ctx.fillStyle = 'rgb(160,134,146)'
  ctx.fillRect(0, foot - h * 0.004, w, h * 0.012)
  // the crowd
  for (let i = 0; i < (tall ? 9 : 15); i++) {
    const right = i % 3 === 0
    const span = w * 1.3
    const base = seededAt(i, 463) * span + (right ? 1 : -1) * went * w * 0.030 - drift
    const x = ((base % span) + span) % span - w * 0.15
    const ph = sh * (0.50 + seededAt(i, 464) * 0.07)
    drawPerson(ctx, { x, y: foot + h * 0.004 - ph * 0.465, h: ph, dir: right ? 1 : -1, pose: 'walk', phase: ck * 0.9 + i, look: FOLK[i % FOLK.length], light: [0.94, 0.84, 0.80], clock: ck + i, smile: 1, wave: i % 4 === 1 ? 1 : 0, joy: i % 3 === 1 ? 1 : 0 })
  }
  ctx.restore()
}

/** The college: stone gateposts, the name over them, and the old building behind. */
function gate (ctx, x, bw, foot, sh, u, sign) {
  const mid = x + bw / 2
  ctx.fillStyle = 'rgb(58,92,84)'
  for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(x + bw * (0.04 + i * 0.115), foot - sh * (0.85 + 0.35 * seededAt(i, 465)), sh * 0.36, 0, Math.PI * 2); ctx.fill() }
  // the main building, lit: a long arcade, gables, a tower with a cap
  ctx.fillStyle = 'rgb(196,150,122)'
  ctx.fillRect(mid - bw * 0.36, foot - sh * 1.10, bw * 0.72, sh * 1.10)
  ctx.fillRect(mid - bw * 0.075, foot - sh * 1.62, bw * 0.15, sh * 0.6)
  ctx.fillStyle = 'rgb(142,76,70)'
  ctx.beginPath(); ctx.moveTo(mid - bw * 0.095, foot - sh * 1.60); ctx.lineTo(mid, foot - sh * 2.0); ctx.lineTo(mid + bw * 0.095, foot - sh * 1.60); ctx.closePath(); ctx.fill()
  for (const k of [-0.24, 0.24]) { ctx.beginPath(); ctx.moveTo(mid + bw * (k - 0.13), foot - sh * 1.08); ctx.lineTo(mid + bw * k, foot - sh * 1.34); ctx.lineTo(mid + bw * (k + 0.13), foot - sh * 1.08); ctx.closePath(); ctx.fill() }
  ctx.fillStyle = 'rgb(255,226,154)'
  for (let i = 0; i < 9; i++) { const ax = mid + bw * (-0.32 + i * 0.080); ctx.fillRect(ax - bw * 0.020, foot - sh * 0.94, bw * 0.040, sh * 0.16); ctx.beginPath(); ctx.arc(ax, foot - sh * 0.94, bw * 0.020, Math.PI, 0); ctx.fill() }
  ctx.beginPath(); ctx.arc(mid, foot - sh * 1.42, sh * 0.075, 0, Math.PI * 2); ctx.fill()
  // wall, posts, open gates, and the board across
  ctx.fillStyle = 'rgb(120,96,112)'
  ctx.fillRect(x, foot - sh * 0.36, bw * 0.20, sh * 0.36); ctx.fillRect(x + bw * 0.80, foot - sh * 0.36, bw * 0.20, sh * 0.36)
  ctx.fillStyle = 'rgb(160,130,134)'
  for (const k of [0.18, 0.76]) { ctx.fillRect(x + bw * k, foot - sh * 0.86, bw * 0.06, sh * 0.86); ctx.fillRect(x + bw * (k - 0.01), foot - sh * 0.90, bw * 0.08, sh * 0.06) }
  ctx.strokeStyle = 'rgb(54,46,66)'
  ctx.lineWidth = Math.max(1, u * 0.0025)
  for (let i = 0; i < 5; i++) for (const s of [0.25, 0.68]) { const gx = x + bw * (s + i * 0.017); ctx.beginPath(); ctx.moveTo(gx, foot); ctx.lineTo(gx, foot - sh * 0.46); ctx.stroke() }
  ctx.fillStyle = 'rgb(74,40,58)'
  ctx.fillRect(x + bw * 0.14, foot - sh * 0.88, bw * 0.72, sh * 0.27)
  ctx.fillStyle = 'rgb(255,224,150)'
  ctx.fillRect(x + bw * 0.14, foot - sh * 0.88, bw * 0.72, sh * 0.018); ctx.fillRect(x + bw * 0.14, foot - sh * 0.63, bw * 0.72, sh * 0.018)
  ctx.fillStyle = 'rgb(255,240,206)'
  sign('FERGUSSON COLLEGE', mid, foot - sh * 0.745, bw * 0.66, sh * 0.20)
}
