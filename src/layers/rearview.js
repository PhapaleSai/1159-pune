/**
 * Three seconds from behind: the black scooter, all three of them on it, and
 * what is written across its back. The road comes towards us, so everything
 * beside it grows from the point where it vanishes.
 */
import { seededAt } from '../core/rand.js'
import { drawPersonBack, CAST, HEAD } from './people.js'
import { TAIL_RED } from './chetak.js'
import { barHeight } from './frame.js'

/** H is a person's standing height; `hip` is the saddle, `ground` the road. */
export function rearLayout (w, h) {
  const H = Math.min(w * 1.30, h * 0.80)
  const ground = Math.min(h * 0.90, h - barHeight(w, h) - h * 0.02)
  return { H, ground, hip: Math.min(ground - H * 0.47, h * 0.56), cx: w * 0.5, horizon: h * 0.40 }
}

export function drawRear (ctx, env) {
  ctx._layer?.('ride')
  const { w, h } = env
  const ck = env.reduced ? 0 : (env.clock || 0)
  const L = rearLayout(w, h)
  const { H, hip, cx, horizon } = L
  const ground = hip + H * 0.47
  const far = Math.max(h * 1.02, ground)
  // k: 0 at the vanishing point, 1 at our feet
  const Y = (k) => horizon + (far - horizon) * k
  const half = w * 0.62 + H * 0.16

  const sky = ctx.createLinearGradient(0, 0, 0, horizon)
  sky.addColorStop(0, 'rgb(30,34,82)'); sky.addColorStop(0.6, 'rgb(112,74,130)'); sky.addColorStop(1, 'rgb(244,150,108)')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, horizon + 1)
  for (let i = 0; i < 30; i++) { ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.3 * Math.sin(ck * 1.4 + i)})`; ctx.fillRect(seededAt(i, 501) * w, seededAt(i, 502) * horizon * 0.6, 1.6, 1.6) }
  ctx.fillStyle = 'rgb(84,66,110)'                       // Taljai, straight ahead
  ctx.beginPath(); ctx.moveTo(0, horizon + 1); ctx.quadraticCurveTo(cx - w * 0.12, horizon - h * 0.13, cx + w * 0.10, horizon - h * 0.09); ctx.quadraticCurveTo(cx + w * 0.34, horizon - h * 0.04, w, horizon + 1); ctx.closePath(); ctx.fill()
  ctx.fillStyle = 'rgb(92,76,104)'
  ctx.fillRect(0, horizon, w, h - horizon)

  // both sides of the street, furthest first
  const n = 7
  const go = ck * 0.16
  const rows = Array.from({ length: n }, (_, i) => { const u = (((go + i / n) % 1) + 1) % 1; return { k: u ** 2.4, id: i } }).sort((a, b) => a.k - b.k)
  for (const side of [-1, 1]) for (const { k, id } of rows) {
    const near = k * 1.15 + 0.012
    const x0 = cx + side * half * (k + 0.02) * 1.35
    const bw = w * 0.80 * near
    const bh = h * (0.75 + 0.55 * seededAt(id, side > 0 ? 503 : 504)) * near + h * 0.03
    const y = Y(k)
    const x = side > 0 ? x0 : x0 - bw
    ctx.fillStyle = ['rgb(112,84,128)', 'rgb(134,98,124)', 'rgb(96,78,126)'][id % 3]
    ctx.fillRect(x, y - bh, bw, bh)
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      if (seededAt(id * 20 + r * 3 + c, 505) > 0.6) continue
      ctx.fillStyle = 'rgb(255,214,140)'
      ctx.fillRect(x + bw * (0.12 + c * 0.29), y - bh * (0.92 - r * 0.17), bw * 0.17, bh * 0.09)
    }
    ctx.fillStyle = ['rgb(206,76,70)', 'rgb(62,140,110)', 'rgb(222,150,52)'][(id + (side > 0 ? 1 : 0)) % 3]
    ctx.fillRect(x, y - bh * 0.20, bw, bh * 0.045)
    ctx.fillStyle = 'rgb(255,226,160)'
    ctx.fillRect(x + bw * 0.06, y - bh * 0.155, bw * 0.88, bh * 0.155)
  }
  // the road, its edges, and the dashes running at us
  ctx.fillStyle = 'rgb(62,56,82)'
  ctx.beginPath(); ctx.moveTo(cx - half * 0.02, horizon); ctx.lineTo(cx + half * 0.02, horizon); ctx.lineTo(cx + half * 1.1, far); ctx.lineTo(cx - half * 1.1, far); ctx.closePath(); ctx.fill()
  for (const side of [-1, 1]) {
    ctx.strokeStyle = 'rgba(255,226,170,0.55)'; ctx.lineWidth = Math.max(1, w * 0.004)
    ctx.beginPath(); ctx.moveTo(cx + side * half * 0.02, horizon); ctx.lineTo(cx + side * half, far); ctx.stroke()
  }
  for (let i = 0; i < 9; i++) {
    const u = (ck * 0.55 + i / 9) % 1
    const a = u ** 2.4
    const b = Math.min(1, (u + 0.05) ** 2.4)
    const X = (k) => cx - half * 0.46 * k
    ctx.fillStyle = 'rgba(255,248,226,0.80)'
    ctx.beginPath(); ctx.moveTo(X(a) - w * 0.010 * a, Y(a)); ctx.lineTo(X(a) + w * 0.010 * a, Y(a)); ctx.lineTo(X(b) + w * 0.010 * b, Y(b)); ctx.lineTo(X(b) - w * 0.010 * b, Y(b)); ctx.closePath(); ctx.fill()
  }
  // street lamps going over
  for (const side of [-1, 1]) for (const { k } of rows) {
    const x = cx + side * half * (k + 0.02) * 1.18
    const y = Y(k)
    const t = h * 1.05 * k + h * 0.02
    ctx.fillStyle = 'rgb(46,42,64)'
    ctx.fillRect(x, y - t, Math.max(1, w * 0.010 * k), t)
    const r = w * 0.20 * k + 2
    const lx = x - side * r * 0.4
    const g = ctx.createRadialGradient(lx, y - t, 0, lx, y - t, r)
    g.addColorStop(0, 'rgba(255,240,196,0.95)'); g.addColorStop(0.2, 'rgba(255,214,140,0.42)'); g.addColorStop(1, 'rgba(255,200,120,0)')
    ctx.fillStyle = g
    ctx.fillRect(lx - r, y - t - r, r * 2, r * 2)
  }

  ctx.save()
  ctx.translate(cx + Math.sin(ck * 1.3) * w * 0.008, hip + Math.sin(ck * 9) * H * 0.003)
  scooterBack(ctx, H, ck)
  ctx.restore()
}

/** The back of it, with the three riders in front of us. Origin at the last saddle. */
function scooterBack (ctx, H, ck) {
  const m = (v) => v * H
  const light = [1, 0.92, 0.92]
  const line = (c, wd, pts) => { ctx.strokeStyle = c; ctx.lineWidth = m(wd); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); pts.forEach(([a, b], i) => (i ? ctx.lineTo(m(a), m(b)) : ctx.moveTo(m(a), m(b)))); ctx.stroke() }
  const box = (x, y, bw, bh, r) => { ctx.beginPath(); ctx.moveTo(m(x + r), m(y)); ctx.lineTo(m(x + bw - r), m(y)); ctx.quadraticCurveTo(m(x + bw), m(y), m(x + bw), m(y + r)); ctx.lineTo(m(x + bw), m(y + bh - r)); ctx.quadraticCurveTo(m(x + bw), m(y + bh), m(x + bw - r), m(y + bh)); ctx.lineTo(m(x + r), m(y + bh)); ctx.quadraticCurveTo(m(x), m(y + bh), m(x), m(y + bh - r)); ctx.lineTo(m(x), m(y + r)); ctx.quadraticCurveTo(m(x), m(y), m(x + r), m(y)); ctx.closePath(); ctx.fill() }

  ctx.fillStyle = 'rgba(12,8,24,0.50)'
  ctx.beginPath(); ctx.ellipse(0, m(0.47), m(0.30), m(0.030), 0, 0, Math.PI * 2); ctx.fill()
  // bars and mirrors, out past everybody: the glass is wide at the outside
  const glassShape = (s, k) => { const at = (a, b) => [m(s * (0.330 + a * k)), m(-0.285 + b * k)]; ctx.beginPath(); ctx.moveTo(...at(-0.040, 0.012)); ctx.quadraticCurveTo(...at(-0.020, -0.034), ...at(0.040, -0.032)); ctx.quadraticCurveTo(...at(0.052, 0.006), ...at(0.022, 0.034)); ctx.quadraticCurveTo(...at(-0.020, 0.036), ...at(-0.040, 0.012)); ctx.closePath() }
  for (const s of [-1, 1]) {
    line('rgb(30,30,38)', 0.022, [[s * 0.12, -0.17], [s * 0.315, -0.155]])
    line('rgb(30,30,38)', 0.010, [[s * 0.27, -0.16], [s * 0.325, -0.265]])
    ctx.fillStyle = 'rgb(24,24,30)'
    glassShape(s, 1); ctx.fill()
    ctx.fillStyle = 'rgb(196,170,190)'
    glassShape(s, 0.76); ctx.fill()
  }
  // the driver, then him in the middle with his arms up, then the last one
  const rider = (id, x, y, k, extra) => {
    const hh = H * k
    drawPersonBack(ctx, { x: m(x), y: m(y), h: hh, look: CAST[id], light, clock: ck, seated: true, wind: 1, ...extra })
    if (!CAST[id].helmet) return
    const r = hh * HEAD * 0.44
    const hx = m(x) + Math.sin(ck * 0.8) * hh * 0.004
    const hy = m(y) - hh * 0.423
    ctx.fillStyle = `rgb(${CAST[id].helmet.join(',')})`
    ctx.beginPath(); ctx.ellipse(hx, hy - r * 0.15, r * 1.36, r * 1.30, 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,0.28)'
    ctx.beginPath(); ctx.ellipse(hx - r * 0.45, hy - r * 0.70, r * 0.42, r * 0.26, -0.5, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = 'rgba(20,16,30,0.22)'
    ctx.beginPath(); ctx.ellipse(hx, hy + r * 0.72, r * 1.05, r * 0.24, 0, 0, Math.PI * 2); ctx.fill()
  }
  for (const s of [-1, 1]) line(`rgb(${CAST.gunesh.top.join(',')})`, 0.050, [[s * 0.07 - 0.10, -0.27], [s * 0.22, -0.20], [s * 0.285, -0.165]])
  rider('gunesh', -0.105, -0.045, 1.0, {})
  rider('sai', 0.105, -0.030, 0.92, { raise: 0.75 + 0.25 * Math.sin(ck * 1.5) })
  rider('vishal', 0, 0, 0.93, {})

  // wheel and mudguard
  ctx.fillStyle = 'rgb(16,16,20)'
  box(-0.050, 0.26, 0.100, 0.215, 0.040)
  ctx.fillStyle = 'rgb(44,46,56)'
  for (let i = 0; i < 5; i++) { const y = 0.345 + ((ck * 0.9 + i / 5) % 1) * 0.105; ctx.fillRect(m(-0.036), m(y), m(0.072), m(0.006)) }
  // her knees and shoes, either side
  for (const s of [-1, 1]) {
    line(`rgb(${CAST.vishal.skin.join(',')})`, 0.046, [[s * 0.258, 0.16], [s * 0.255, 0.28]])
    line(`rgb(${CAST.vishal.leg.join(',')})`, 0.076, [[s * 0.17, 0.02], [s * 0.262, 0.13], [s * 0.258, 0.18]])
    line(`rgb(${CAST.vishal.shoe.join(',')})`, 0.046, [[s * 0.245, 0.312], [s * 0.272, 0.314]])
  }
  // the haunches: black, wide, and polished, with the tail standing proud between them
  const path = (...p) => { ctx.beginPath(); ctx.moveTo(m(p[0][0]), m(p[0][1])); for (const c of p.slice(1)) c.length === 2 ? ctx.lineTo(m(c[0]), m(c[1])) : c.length === 4 ? ctx.quadraticCurveTo(...c.map(m)) : ctx.bezierCurveTo(...c.map(m)); ctx.closePath() }
  const g = ctx.createLinearGradient(m(-0.25), 0, m(0.25), 0)
  for (const [k, c] of [[0, 'rgb(12,12,16)'], [0.10, 'rgb(104,112,138)'], [0.22, 'rgb(34,36,45)'], [0.5, 'rgb(22,23,29)'], [0.78, 'rgb(28,29,37)'], [0.90, 'rgb(84,91,114)'], [1, 'rgb(10,10,14)']]) g.addColorStop(k, c)
  ctx.fillStyle = g
  path([-0.130, 0.045], [-0.215, 0.070, -0.268, 0.190, -0.215, 0.285], [-0.150, 0.325, -0.085, 0.300], [0.085, 0.300], [0.150, 0.325, 0.215, 0.285], [0.268, 0.190, 0.215, 0.070, 0.130, 0.045])
  ctx.fill()
  const t = ctx.createLinearGradient(0, m(0.05), 0, m(0.31))
  t.addColorStop(0, 'rgb(72,77,95)'); t.addColorStop(0.18, 'rgb(34,36,45)'); t.addColorStop(1, 'rgb(15,15,20)')
  ctx.fillStyle = t
  path([-0.150, 0.060], [-0.185, 0.130, -0.150, 0.200], [-0.105, 0.262, -0.075, 0.300], [0.075, 0.300], [0.105, 0.262, 0.150, 0.200], [0.185, 0.130, 0.150, 0.060])
  ctx.fill()
  line('rgba(206,218,246,0.38)', 0.005, [[-0.140, 0.074], [0.140, 0.074]])
  // the grab rail loops out behind the seat
  ctx.strokeStyle = 'rgb(16,16,21)'; ctx.lineWidth = m(0.030)
  ctx.beginPath(); ctx.moveTo(m(-0.150), m(0.060)); ctx.quadraticCurveTo(m(-0.165), m(0.010), m(-0.100), m(0.012)); ctx.lineTo(m(0.100), m(0.012)); ctx.quadraticCurveTo(m(0.165), m(0.010), m(0.150), m(0.060)); ctx.stroke()
  line('rgba(186,198,228,0.55)', 0.006, [[-0.105, 0.005], [0.105, 0.005]])
  // tail lamps: one swept round each haunch, a row of bright beads along the top
  for (const s of [-1, 1]) {
    const glow = ctx.createRadialGradient(m(s * 0.165), m(0.225), 0, m(s * 0.165), m(0.225), m(0.15))
    glow.addColorStop(0, 'rgba(255,60,56,0.55)'); glow.addColorStop(1, 'rgba(255,50,46,0)')
    ctx.fillStyle = glow
    ctx.fillRect(m(s * 0.165 - 0.15), m(0.075), m(0.30), m(0.30))
    ctx.fillStyle = TAIL_RED
    path([s * 0.092, 0.262], [s * 0.120, 0.205, s * 0.236, 0.158], [s * 0.246, 0.215, s * 0.205, 0.252], [s * 0.150, 0.280, s * 0.092, 0.262])
    ctx.fill()
    ctx.fillStyle = 'rgb(255,236,232)'
    for (let i = 0; i < 6; i++) { const k = i / 5; ctx.beginPath(); ctx.ellipse(m(s * (0.122 + 0.100 * k)), m(0.232 - 0.050 * k), m(0.0085), m(0.0055), -s * 0.45, 0, Math.PI * 2); ctx.fill() }
  }

  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  const fit = (str, y, px, room, weight = '') => {
    let fs = m(px)
    ctx.font = `${weight}${fs}px 'EB Garamond', Georgia, serif`
    fs *= Math.min(1, m(room) / Math.max(1, ctx.measureText(str).width))
    ctx.font = `${weight}${fs}px 'EB Garamond', Georgia, serif`
    ctx.fillText(str, 0, m(y))
  }
  ctx.fillStyle = 'rgb(255,158,44)'
  fit('Jai Shree Ram', 0.132, 0.078, 0.300, 'bold ')
  // the plate
  ctx.fillStyle = 'rgb(20,20,24)'
  box(-0.128, 0.262, 0.256, 0.112, 0.014)
  ctx.fillStyle = 'rgb(250,250,244)'
  box(-0.120, 0.270, 0.240, 0.096, 0.010)
  ctx.fillStyle = 'rgb(18,18,22)'
  fit('8512', 0.322, 0.098, 0.20, 'bold ')
}
