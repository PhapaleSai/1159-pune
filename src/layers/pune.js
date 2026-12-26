/**
 * Pune, from the top of Taljai.
 *
 * Drawn after photographs of the real thing: mid-rise blocks in cream and
 * pink with balconies and water tanks on the roof, trees filling every gap
 * between them, flat-topped hills along the horizon. And the places anyone
 * from here would look for: Parvati with its temple, Shaniwar Wada, the
 * river and its old stone bridge, Sinhagad with its masts, the metro. They
 * are pulled closer together than they stand; the city is the right one.
 *
 * Several thousand windows do not change from frame to frame, so the city
 * is painted once, in two sheets, and the metro runs between them. Only
 * what moves is drawn live.
 */
import { clamp01, lerp } from '../core/ease.js'
import { seededAt } from '../core/rand.js'
import { drawMetro } from './metro.js'
import { hillLayout } from './hilltop.js'

const TOP = 0.450                 // where the city meets the sky
const FRONT = 0.625               // nearer than this is drawn over the metro
const ROWS = 17

export function puneLayout (w, h) {
  const tall = h > w
  const ww = Math.min(w * 0.33, h * 0.30)
  const wx = w - ww * 0.5 - w * (tall ? 0.03 : 0.10)
  // never behind the head of whoever is sitting on that side
  const { veer, H } = hillLayout(w, h)
  const hidden = wx - ww / 2 < veer.x + H * 0.2
  return {
    tall,
    parvati: { x: w * (tall ? 0.21 : 0.15), top: h * 0.494, base: h * 0.606, half: tall ? w * 0.27 : w * 0.17 },
    wada: { x: wx, base: hidden ? Math.min(h * 0.708, veer.y - H * 0.46) : h * 0.708, w: ww, h: h * 0.062 },
    sinhagad: { x: w * 0.60, top: h * 0.418 },
    bridge: { x: w * 0.80, y: h * 0.560 }
  }
}

/** The river's course: [centre, half width] at a height, or null. */
export function riverAt (y, w, h) {
  const k = (y / h - 0.478) / 0.128
  if (k < 0 || k > 1) return null
  return [w * (0.66 + 0.06 * Math.sin(k * 5.2) + 0.25 * k), w * (0.008 + 0.060 * k * k)]
}

/** The road coming down towards them. */
export function roadAt (y, w, h) {
  const k = (y / h - 0.655) / 0.205
  if (k < 0 || k > 1) return null
  return [w * (0.62 + 0.02 * Math.sin(k * 4) + 0.12 * k * k), w * (0.004 + 0.020 * k)]
}

const WALLS = [[222, 200, 176], [232, 214, 196], [214, 168, 156], [196, 200, 210], [226, 186, 146], [206, 190, 178]]
const NIGHT = [0.40, 0.32, 0.45]
const HAZE = [142, 98, 128]
/** A colour at night, `d` near (1) to far (0), eaten by haze on the way. */
const at = (c, d, k = 1) => {
  const f = (1 - d) * 0.72
  return `rgb(${c.map((v, i) => Math.round(lerp(v * NIGHT[i] * k, HAZE[i], f))).join(',')})`
}

function tree (c, x, y, r, d, i) {
  const g = 0.8 + seededAt(i, 301) * 0.5
  for (const [dx, dy, k, b] of [[-0.6, -0.35, 0.62, 0.8], [0.6, -0.3, 0.60, 0.72], [0, -0.75, 0.78, 1], [-0.25, -0.95, 0.4, 1.35]]) {
    c.fillStyle = at([76 * g, 138 * g, 92 * g], d, b)
    c.beginPath(); c.arc(x + dx * r, y + dy * r, r * k, 0, Math.PI * 2); c.fill()
  }
}

function block (c, x, y, bw, floors, fl, d, i) {
  const r = (n) => seededAt(i, 310 + n)
  const bh = floors * fl
  const wall = WALLS[Math.floor(r(0) * WALLS.length)]
  const side = bw * 0.20
  const top = y - bh
  c.fillStyle = at(wall, d, 1.05)
  c.fillRect(x, top, bw, bh + fl)
  c.fillStyle = at(wall, d, 0.62)                       // the flank in shadow
  c.fillRect(x + bw - side, top, side, bh + fl)
  const cols = Math.max(2, Math.min(4, Math.round((bw - side) / (fl * 0.95))))
  const cell = (bw - side) / cols
  for (let f = 0; f < floors; f++) {
    const fy = top + f * fl
    if (fl > 3) {                                       // the slab, and a balcony on it
      c.fillStyle = at(wall, d, 1.35)
      c.fillRect(x, fy + fl * 0.90, bw - side, fl * 0.10)
    }
    for (let k = 0; k < cols; k++) {
      const q = seededAt(i * 64 + f * 5 + k, 330)
      const lit = q < 0.56
      if (!lit && fl < 3) continue
      const hue = seededAt(i * 64 + f * 5 + k, 331)
      const a = (0.55 + 0.45 * seededAt(i * 64 + f * 5 + k, 332)) * (0.62 + 0.38 * d)
      c.fillStyle = !lit ? at([90, 84, 110], d, 0.8)
        : hue < 0.60 ? `rgba(255,204,120,${a})` : hue < 0.90 ? `rgba(226,238,255,${a})` : hue < 0.95 ? `rgba(255,150,170,${a})` : `rgba(150,236,200,${a})`
      const ww = Math.max(0.8, cell * 0.54)
      c.fillRect(x + cell * (k + 0.23), fy + fl * 0.24, ww, Math.max(0.9, fl * 0.50))
      if (lit && fl > 9) {                              // mullion, railing
        c.fillStyle = at(wall, d, 0.5)
        c.fillRect(x + cell * (k + 0.23) + ww * 0.47, fy + fl * 0.24, ww * 0.06, fl * 0.50)
        c.fillRect(x + cell * (k + 0.14), fy + fl * 0.66, cell * 0.72, fl * 0.05)
      }
    }
  }
  if (fl < 2.4) return
  // the roof: a stair head, the black water tanks, now and then a dish of light
  c.fillStyle = at(wall, d, 0.86)
  c.fillRect(x + bw * 0.12, top - fl * 0.62, bw * 0.24, fl * 0.64)
  c.fillStyle = at(wall, d, 1.3)
  c.fillRect(x, top - fl * 0.14, bw - side, fl * 0.15)
  for (let k = 0; k < 1 + Math.floor(r(1) * 2); k++) {
    const tx = x + bw * (0.46 + k * 0.22)
    c.fillStyle = at([64, 60, 78], d, 1.0)
    c.fillRect(tx, top - fl * 0.72, fl * 0.62, fl * 0.60)
    c.beginPath(); c.ellipse(tx + fl * 0.31, top - fl * 0.72, fl * 0.31, fl * 0.12, 0, 0, Math.PI * 2); c.fill()
  }
  if (r(2) < 0.22 && fl > 4) {                          // still up from Diwali
    for (let k = 0; k <= 8; k++) {
      c.fillStyle = ['rgb(255,120,110)', 'rgb(255,220,120)', 'rgb(130,230,190)', 'rgb(150,180,255)'][k % 4]
      c.beginPath(); c.arc(x + (bw - side) * k / 8, top + fl * (0.05 + 0.12 * Math.sin(k / 8 * Math.PI)), Math.max(0.8, fl * 0.07), 0, Math.PI * 2); c.fill()
    }
  }
}

/** Domes, a tall shikhara and a flag, floodlit cream on the summit. */
function temple (c, x, y, u) {
  const glow = c.createRadialGradient(x, y - u * 0.8, 0, x, y - u * 0.8, u * 3.4)
  glow.addColorStop(0, 'rgba(255,214,140,0.60)'); glow.addColorStop(1, 'rgba(255,190,110,0)')
  c.fillStyle = glow
  c.fillRect(x - u * 3.4, y - u * 4.2, u * 6.8, u * 6.8)
  const spire = (sx, sy, s) => {
    c.fillStyle = 'rgb(250,222,170)'
    c.fillRect(sx - s * 0.42, sy - s * 0.62, s * 0.84, s * 0.64)
    c.beginPath()
    c.moveTo(sx - s * 0.40, sy - s * 0.60)
    c.bezierCurveTo(sx - s * 0.40, sy - s * 1.15, sx - s * 0.16, sy - s * 1.35, sx - s * 0.13, sy - s * 1.55)
    c.lineTo(sx + s * 0.13, sy - s * 1.55)
    c.bezierCurveTo(sx + s * 0.16, sy - s * 1.35, sx + s * 0.40, sy - s * 1.15, sx + s * 0.40, sy - s * 0.60)
    c.closePath(); c.fill()
    c.fillStyle = 'rgb(206,140,92)'                   // its shaded side, and the bands
    c.beginPath()
    c.moveTo(sx + s * 0.10, sy); c.lineTo(sx + s * 0.42, sy); c.lineTo(sx + s * 0.42, sy - s * 0.62)
    c.bezierCurveTo(sx + s * 0.38, sy - s * 1.15, sx + s * 0.16, sy - s * 1.35, sx + s * 0.13, sy - s * 1.55)
    c.lineTo(sx + s * 0.05, sy - s * 1.55)
    c.closePath(); c.fill()
    c.fillStyle = 'rgba(150,74,52,0.75)'
    for (const b of [0.62, 0.90, 1.18]) c.fillRect(sx - s * 0.38 + s * 0.16 * (b - 0.62), sy - s * b, s * 0.76 - s * 0.32 * (b - 0.62), s * 0.05)
    c.fillStyle = 'rgb(255,226,150)'
    c.beginPath(); c.arc(sx, sy - s * 1.64, s * 0.15, 0, Math.PI * 2); c.fill()
    c.fillRect(sx - s * 0.02, sy - s * 1.98, s * 0.04, s * 0.30)
  }
  c.fillStyle = 'rgb(196,150,112)'
  c.fillRect(x - u * 1.75, y - u * 0.34, u * 3.5, u * 0.42)
  spire(x - u * 1.25, y - u * 0.18, u * 0.52)
  spire(x + u * 1.25, y - u * 0.18, u * 0.52)
  c.fillStyle = 'rgb(236,206,160)'
  c.fillRect(x - u * 0.95, y - u * 0.62, u * 1.3, u * 0.62)
  c.fillStyle = 'rgb(255,190,96)'
  for (let k = 0; k < 3; k++) c.fillRect(x - u * (0.82 - k * 0.36), y - u * 0.46, u * 0.18, u * 0.46)
  spire(x + u * 0.35, y, u * 1.12)
}

function parvatiHill (c, L, w, h) {
  const { x, top, base, half } = L.parvati
  const g = c.createLinearGradient(0, top, 0, base)
  g.addColorStop(0, 'rgb(82,82,92)'); g.addColorStop(1, 'rgb(54,58,76)')
  c.fillStyle = g
  const y = (k) => base - (base - top) * Math.pow(Math.max(0, Math.cos(k * Math.PI / 2)), 1.35)
  c.beginPath()
  c.moveTo(x - half, base + h * 0.004)
  for (let i = 0; i <= 40; i++) { const k = i / 20 - 1; c.lineTo(x + k * half, y(k)) }
  c.lineTo(x + half, base + h * 0.004)
  c.closePath(); c.fill()
  for (let i = 0; i < 90; i++) {                       // it is a wooded hill
    const k = seededAt(i, 341) * 1.84 - 0.92
    const down = seededAt(i, 342)
    if (Math.abs(k) < 0.14 && down < 0.2) continue
    const ty = lerp(y(k), base, down * 0.94) + h * 0.005
    tree(c, x + k * half, ty, h * (0.0045 + 0.004 * seededAt(i, 343)), 0.62, i)
  }
  // the hundred and some steps, lamp-lit, up the front of it
  c.strokeStyle = 'rgba(255,214,140,0.85)'
  c.lineWidth = Math.max(1, h * 0.0024)
  c.beginPath()
  c.moveTo(x + half * 0.42, base - h * 0.004); c.lineTo(x + half * 0.20, lerp(base, top, 0.42))
  c.lineTo(x + half * 0.27, lerp(base, top, 0.62)); c.lineTo(x + half * 0.05, top + h * 0.004)
  c.stroke()
  temple(c, x, top + h * 0.004, h * 0.0225)
}

/** The Delhi gate: a pointed arch between bastions, a pavilion on top. */
function shaniwarWada (c, L) {
  const { x, base, w: W, h: H } = L.wada
  const X = (k) => x + k * W
  const Y = (k) => base - k * H
  const stone = c.createLinearGradient(0, Y(1.1), 0, base)
  stone.addColorStop(0, 'rgb(150,108,92)'); stone.addColorStop(1, 'rgb(240,176,112)')   // lit from the ground
  const glow = c.createRadialGradient(x, base, 0, x, base, W * 0.75)
  glow.addColorStop(0, 'rgba(255,176,90,0.50)'); glow.addColorStop(1, 'rgba(255,160,80,0)')
  c.fillStyle = glow
  c.fillRect(x - W, base - W * 0.5, W * 2, W * 0.7)
  c.fillStyle = stone
  c.fillRect(X(-0.5), Y(0.56), W, H * 0.56)
  for (let i = 0; i < 26; i++) {                       // battlements
    c.beginPath()
    c.moveTo(X(-0.5 + i / 26), Y(0.55)); c.lineTo(X(-0.5 + (i + 0.42) / 26), Y(0.67)); c.lineTo(X(-0.5 + (i + 0.84) / 26), Y(0.55))
    c.closePath(); c.fill()
  }
  for (const k of [-0.43, -0.155, 0.155, 0.43]) {     // bastions
    const near = Math.abs(k) < 0.3
    const hw = near ? 0.062 : 0.050
    const t = near ? 0.92 : 0.74
    c.fillStyle = stone
    c.beginPath(); c.moveTo(X(k - hw), base); c.lineTo(X(k - hw * 0.86), Y(t)); c.lineTo(X(k + hw * 0.86), Y(t)); c.lineTo(X(k + hw), base); c.closePath(); c.fill()
    c.fillStyle = 'rgba(60,26,40,0.30)'
    c.beginPath(); c.moveTo(X(k + hw * 0.2), base); c.lineTo(X(k + hw * 0.2), Y(t)); c.lineTo(X(k + hw * 0.86), Y(t)); c.lineTo(X(k + hw), base); c.closePath(); c.fill()
    c.fillStyle = 'rgb(255,214,150)'
    c.fillRect(X(k - hw), Y(t + 0.05), W * hw * 2, H * 0.06)
  }
  c.fillStyle = stone
  c.fillRect(X(-0.10), Y(0.86), W * 0.20, H * 0.86)
  const arch = (hw, t) => {
    c.beginPath()
    c.moveTo(X(-hw), base); c.lineTo(X(-hw), Y(t * 0.62))
    c.quadraticCurveTo(X(-hw), Y(t * 0.90), X(0), Y(t)); c.quadraticCurveTo(X(hw), Y(t * 0.90), X(hw), Y(t * 0.62))
    c.lineTo(X(hw), base); c.closePath(); c.fill()
  }
  c.fillStyle = 'rgb(255,206,138)'; arch(0.070, 0.70)
  c.fillStyle = 'rgb(82,44,40)'; arch(0.054, 0.60)
  c.fillStyle = 'rgba(214,150,96,0.8)'
  for (let i = 0; i < 12; i++) c.fillRect(X(-0.042 + (i % 4) * 0.025), Y(0.12 + Math.floor(i / 4) * 0.13), W * 0.008, H * 0.03)
  // the pavilion over the gate
  c.fillStyle = 'rgb(255,190,104)'
  c.fillRect(X(-0.115), Y(1.12), W * 0.23, H * 0.22)
  c.fillStyle = 'rgb(96,54,50)'
  for (let i = 0; i <= 6; i++) c.fillRect(X(-0.115 + i * 0.0365), Y(1.12), W * 0.011, H * 0.22)
  c.fillRect(X(-0.125), Y(0.92), W * 0.25, H * 0.04)
  c.beginPath(); c.moveTo(X(-0.15), Y(1.10)); c.lineTo(X(-0.10), Y(1.26)); c.lineTo(X(0.10), Y(1.26)); c.lineTo(X(0.15), Y(1.10)); c.closePath(); c.fill()
  // and the saffron flag
  c.fillStyle = 'rgb(220,200,190)'
  c.fillRect(X(-0.003), Y(1.72), W * 0.006, H * 0.48)
  c.fillStyle = 'rgb(255,136,44)'
  c.beginPath(); c.moveTo(X(0.003), Y(1.72)); c.lineTo(X(0.062), Y(1.64)); c.lineTo(X(0.034), Y(1.58)); c.lineTo(X(0.058), Y(1.49)); c.lineTo(X(0.003), Y(1.46)); c.closePath(); c.fill()
}

function river (c, L, w, h) {
  const left = []
  const right = []
  for (let i = 0; i <= 30; i++) {
    const y = h * lerp(0.4785, 0.6055, i / 30)
    const [x, r] = riverAt(y, w, h)
    left.push([x - r, y]); right.unshift([x + r, y])
  }
  const g = c.createLinearGradient(0, h * 0.478, 0, h * 0.606)
  g.addColorStop(0, 'rgb(232,150,128)'); g.addColorStop(0.5, 'rgb(126,98,150)'); g.addColorStop(1, 'rgb(82,80,138)')
  c.fillStyle = g
  c.beginPath()
  for (const [i, p] of [...left, ...right].entries()) i ? c.lineTo(...p) : c.moveTo(...p)
  c.closePath(); c.fill()
  for (let i = 0; i < 80; i++) {                       // the city lying on the water
    const y = h * lerp(0.482, 0.603, seededAt(i, 351))
    const [x, r] = riverAt(y, w, h)
    c.fillStyle = `rgba(255,${190 + Math.floor(seededAt(i, 352) * 50)},140,0.55)`
    c.fillRect(x + r * (seededAt(i, 353) * 1.7 - 0.85), y, Math.max(1, r * 0.09), h * 0.004)
  }
}

function bridge (c, L, w, h) {
  const y = L.bridge.y
  const [x, r] = riverAt(y, w, h)
  const x0 = x - r * 1.5
  const W = r * 3
  const H = h * 0.013
  c.fillStyle = 'rgb(214,160,124)'
  c.fillRect(x0, y - H, W, H * 0.45)
  const n = 6
  c.beginPath()
  for (let i = 0; i < n; i++) {
    const a = x0 + W * i / n
    c.rect(a, y - H * 0.6, W / n * 0.24, H * 1.15)
  }
  c.fill()
  for (let i = 0; i <= n; i++) {
    const lx = x0 + W * i / n
    const g = c.createRadialGradient(lx, y - H * 1.5, 0, lx, y - H * 1.5, H * 1.2)
    g.addColorStop(0, 'rgba(255,240,196,1)'); g.addColorStop(0.2, 'rgba(255,214,140,0.7)'); g.addColorStop(1, 'rgba(255,200,120,0)')
    c.fillStyle = g
    c.fillRect(lx - H * 1.2, y - H * 2.7, H * 2.4, H * 2.4)
  }
}

/** The Sahyadris: flat-topped, stepped, and Sinhagad with its two masts. */
function range (c, L, w, h) {
  for (const [y, amp, col, salt] of [[0.436, 0.022, 'rgb(150,96,136)', 361], [0.446, 0.014, 'rgb(120,82,126)', 365]]) {
    c.fillStyle = col
    c.beginPath(); c.moveTo(0, h * 0.47)
    let x = -w * 0.05
    for (let i = 0; x < w * 1.05; i++) {
      const flat = w * (0.05 + 0.09 * seededAt(i, salt))
      const up = h * (y - amp * seededAt(i, salt + 1))
      c.lineTo(x, h * (y + 0.006)); c.lineTo(x + flat * 0.24, up); c.lineTo(x + flat, up + h * 0.001); x += flat * 1.3
    }
    c.lineTo(w, h * 0.47); c.closePath(); c.fill()
  }
  const { x, top } = L.sinhagad
  const s = Math.min(w * 0.13, h * 0.16)
  c.fillStyle = 'rgb(112,74,122)'
  c.beginPath()
  c.moveTo(x - s * 1.5, h * 0.452); c.lineTo(x - s * 0.7, top + h * 0.012); c.lineTo(x - s * 0.52, top); c.lineTo(x + s * 0.5, top + h * 0.001)
  c.lineTo(x + s * 0.72, top + h * 0.013); c.lineTo(x + s * 1.5, h * 0.452)
  c.closePath(); c.fill()
  for (const [k, t] of [[-0.12, 0.030], [0.10, 0.024]]) {
    c.fillRect(x + s * k, top - h * t, Math.max(1, h * 0.0016), h * t)
    c.fillStyle = 'rgb(255,96,84)'
    c.beginPath(); c.arc(x + s * k + h * 0.0008, top - h * t, Math.max(1.2, h * 0.0024), 0, Math.PI * 2); c.fill()
    c.fillStyle = 'rgb(112,74,122)'
  }
}

/** Is there something other than flats on this bit of ground? */
function taken (x0, x1, y0, y1, L, w, h) {
  for (let i = 0; i <= 4; i++) {
    const y = lerp(y0, y1, i / 4)
    for (const p of [riverAt(y, w, h), roadAt(y, w, h)]) if (p && x1 > p[0] - p[1] * 1.15 && x0 < p[0] + p[1] * 1.15) return true
  }
  const v = L.wada
  return x1 > v.x - v.w * 0.52 && x0 < v.x + v.w * 0.52 && y1 > v.base - v.h * 1.5 && y0 < v.base + v.h * 0.12
}

function paintCity (c, w, h, front) {
  const L = puneLayout(w, h)
  if (!front) {
    range(c, L, w, h)
    const ground = c.createLinearGradient(0, h * TOP, 0, h)
    ground.addColorStop(0, 'rgb(150,98,122)'); ground.addColorStop(0.35, 'rgb(74,68,92)'); ground.addColorStop(1, 'rgb(44,46,66)')
    c.fillStyle = ground
    c.fillRect(0, h * TOP, w, h)
    river(c, L, w, h)
  }
  let hillDone = false
  let bridgeDone = false
  let wadaDone = false
  let roadDone = false
  for (let j = 0; j < ROWS; j++) {
    const d = j / (ROWS - 1)
    const y = h * (TOP + 0.004 + 0.415 * Math.pow(d, 1.42))
    if ((y > h * FRONT) !== front) continue
    if (!front && !hillDone && y > L.parvati.base) { parvatiHill(c, L, w, h); hillDone = true }
    if (!front && !bridgeDone && y > L.bridge.y) { bridge(c, L, w, h); bridgeDone = true }
    if (front && !roadDone) { road(c, w, h); roadDone = true }
    if (front && !wadaDone && y > L.wada.base) { shaniwarWada(c, L); wadaDone = true }
    const fl = h * (0.0024 + 0.0185 * Math.pow(d, 1.5))           // one storey
    let x = -fl * 4 * seededAt(j, 371)
    for (let n = 0; x < w; n++) {
      const i = j * 211 + n
      const r = (k) => seededAt(i, 372 + k)
      const bw = fl * (3.4 + r(0) * 3.4)
      const tower = d < 0.34 && x > w * 0.70 && r(1) < 0.16        // the new towers out east
      const floors = tower ? 9 + Math.floor(r(2) * 9) : 2 + Math.floor(r(2) * (d > 0.6 ? 4.6 : 5.6))
      const bh = floors * fl
      const jog = (r(3) - 0.5) * fl * 1.6
      if (!taken(x, x + bw, y - bh - fl, y, L, w, h)) {
        if (r(4) < 0.76) {
          block(c, x, y + jog, tower ? bw * 0.7 : bw, floors, fl, d, i)
          if (tower) { c.fillStyle = 'rgb(255,90,80)'; c.beginPath(); c.arc(x + bw * 0.3, y + jog - bh - fl, Math.max(1, fl * 0.3), 0, Math.PI * 2); c.fill() }
        } else tree(c, x + bw * 0.5, y + jog, fl * 2.4, d, i)
      }
      const tx = x + bw + fl * 0.4
      if (r(5) < 0.62 && !taken(tx - fl * 1.6, tx + fl * 1.6, y - fl * 1.5, y, L, w, h)) tree(c, tx, y + jog + fl * 0.6, fl * (1.0 + r(6) * 0.9), d, i + 7)
      x += bw + fl * (0.3 + r(7) * 1.3)
    }
  }
  if (!front && !hillDone) parvatiHill(c, L, w, h)
  if (!front && !bridgeDone) bridge(c, L, w, h)
  if (front && !wadaDone) shaniwarWada(c, L)
}

function road (c, w, h) {
  const l = []
  const r = []
  for (let i = 0; i <= 24; i++) {
    const y = h * lerp(0.6555, 0.8595, i / 24)
    const [x, hw] = roadAt(y, w, h)
    l.push([x - hw, y]); r.unshift([x + hw, y])
  }
  c.fillStyle = 'rgb(104,78,96)'
  c.beginPath()
  for (const [i, p] of [...l, ...r].entries()) i ? c.lineTo(...p) : c.moveTo(...p)
  c.closePath(); c.fill()
  for (let i = 0; i < 13; i++) {                       // lamps along one side
    const y = h * lerp(0.660, 0.855, Math.pow(i / 12, 1.3))
    const [x, hw] = roadAt(y, w, h)
    const R = Math.min(hw * 1.6, h * (0.006 + 0.010 * i / 12))
    const g = c.createRadialGradient(x - hw, y - R, 0, x - hw, y - R, R)
    g.addColorStop(0, 'rgba(255,232,176,0.95)'); g.addColorStop(0.16, 'rgba(255,190,104,0.5)'); g.addColorStop(1, 'rgba(255,170,90,0)')
    c.fillStyle = g
    c.fillRect(x - hw - R, y - R * 2, R * 2, R * 2)
  }
}

let cache = null
/** The city, painted once per screen size. Safe to call early, to have it ready. */
export function sheets (env) {
  const { w, h } = env
  const k = Math.min(2.4, (env.dpr || 1) * 1.25)       // the camera goes in a little
  const key = `${w}x${h}@${k.toFixed(2)}`
  if (cache?.key === key) return cache.pair
  const pair = [false, true].map(front => {
    const cv = env.makeCanvas(Math.ceil(w * k), Math.ceil(h * k))
    const c = cv.getContext('2d')
    c.scale(k, k)
    paintCity(c, w, h, front)
    return cv
  })
  cache = { key, pair }
  return pair
}

const PLACES = [
  ['Parvati 🛕', (L, w, h) => [L.parvati.x, L.parvati.top - h * 0.062]],
  ['Shaniwar Wada', (L, w, h) => [L.wada.x, L.wada.base + h * 0.022]],
  ['Sinhagad', (L, w, h) => [L.sinhagad.x, L.sinhagad.top - h * 0.044]]
]

export function drawPune (ctx, env) {
  ctx._layer?.('pune')
  const { w, h, s } = env
  const ck = env.reduced ? 0 : (env.clock || 0)
  const L = puneLayout(w, h)

  // New Year's Eve over a big city is not a black sky: violet above, and the
  // orange of a few million lights along the horizon.
  const dusk = ctx.createLinearGradient(0, 0, 0, h * 0.5)
  dusk.addColorStop(0, 'rgba(58,50,140,0.42)')
  dusk.addColorStop(0.6, 'rgba(138,72,140,0.42)')
  dusk.addColorStop(1, 'rgba(255,146,96,0.66)')
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.fillStyle = dusk
  ctx.fillRect(0, 0, w, h * 0.5)
  ctx.restore()

  const pair = env.makeCanvas ? sheets(env) : null
  if (pair) ctx.drawImage(pair[0], 0, 0, w, h)
  else paintCity(ctx, w, h, false)
  drawMetro(ctx, env)
  if (pair) ctx.drawImage(pair[1], 0, 0, w, h)
  else paintCity(ctx, w, h, true)

  // --- what moves: traffic, and lights going on and off ---
  for (let i = 0; i < 14; i++) {
    const down = i % 2 === 0
    const u = (seededAt(i, 381) + ck * (0.035 + 0.02 * seededAt(i, 382))) % 1
    const k = Math.pow(down ? u : 1 - u, 1.4)
    const y = h * lerp(0.657, 0.858, k)
    const [x, hw] = roadAt(y, w, h)
    ctx.fillStyle = down ? 'rgba(255,248,220,0.95)' : 'rgba(255,84,70,0.95)'
    const r = Math.max(0.9, hw * 0.11)
    for (const side of [-1, 1]) { ctx.beginPath(); ctx.arc(x + hw * (down ? 0.42 : -0.42) + side * hw * 0.16, y, r, 0, Math.PI * 2); ctx.fill() }
  }
  for (let i = 0; i < 46; i++) {
    const a = Math.max(0, Math.sin(ck * (0.5 + seededAt(i, 385)) + i * 2.1))
    const y = h * (0.462 + 0.15 * seededAt(i, 386))
    ctx.fillStyle = `rgba(255,236,190,${a * 0.9})`
    const r = Math.max(0.7, h * 0.0012)
    ctx.fillRect(w * seededAt(i, 387), y, r * 2, r * 2)
  }

  // the breath of haze where the city meets the sky
  const haze = ctx.createLinearGradient(0, h * 0.425, 0, h * 0.53)
  haze.addColorStop(0, 'rgba(255,168,120,0)')
  haze.addColorStop(0.35, 'rgba(255,164,124,0.26)')
  haze.addColorStop(1, 'rgba(190,120,150,0)')
  ctx.fillStyle = haze
  ctx.fillRect(0, h * 0.425, w, h * 0.105)

  // --- what they are pointing at, on the first look only ---
  const show = Math.min(clamp01((s - 0.578) / 0.012), clamp01((0.632 - s) / 0.010))
  if (show > 0) {
    ctx.save()
    ctx.globalAlpha = show
    ctx.font = `${Math.round(Math.max(17, Math.min(w, h) * 0.034))}px 'Caveat', cursive`
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.shadowColor = 'rgba(30,10,40,0.95)'
    ctx.shadowBlur = 8
    ctx.fillStyle = 'rgb(255,244,214)'
    for (const [name, where] of PLACES) ctx.fillText(name, ...where(L, w, h))
    ctx.restore()
  }
}
