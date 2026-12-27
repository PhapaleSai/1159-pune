/**
 * The people in the film.
 *
 * One jointed figure, used everywhere, so the boy at the desk is the same
 * boy on the scooter and on the hill. Everything is in units of `h`, his
 * standing height, and measured from the HIP: that is the joint that stays
 * put when somebody sits, rides or stands.
 */
import { drawPopcorn } from './popcorn.js'

const lerp = (a, b, k) => a + (b - a) * k

export const CAST = {
  // `size` is how tall they stand next to each other. Only one of them is tall.
  sai: { size: 0.94, skin: [214, 160, 120], hair: [34, 24, 24], style: 'silky', beard: 0.50, top: [36, 96, 208], hoodie: true, chest: ['UNDER', 'ARMOUR'], leg: [38, 39, 48], stripe: true, legText: 'PUMA', shoe: [228, 230, 224], foot: 'croc' },
  vishal: { size: 0.92, skin: [198, 142, 104], hair: [30, 22, 22], style: 'curly', beard: 0.62, top: [152, 155, 163], knit: true, leg: [38, 39, 48], shorts: true, legText: 'PUMA', shoe: [28, 28, 34], foot: 'slider' },
  gunesh: { size: 1.06, skin: [186, 130, 94], hair: [24, 20, 22], style: 'short', beard: 0.96, top: [44, 46, 56], jacket: true, chest: ['PUMA'], back: 'PUMA', leg: [62, 86, 134], shoe: [36, 92, 208], foot: 'slider', helmet: [70, 160, 150] },
  mom: { size: 0.90, skin: [206, 150, 112], hair: [44, 30, 32], top: [206, 26, 40], leg: [176, 18, 34], shoe: [222, 178, 96], lady: true, suit: [[206, 26, 40], [250, 214, 204], [214, 150, 60]] },
  dad: { size: 0.98, skin: [192, 138, 102], hair: [92, 84, 86], style: 'short', moustache: true, glasses: true, top: [66, 71, 83], hoodie: true, leg: [38, 39, 48], stripe: true, legText: 'PUMA', shoe: [120, 78, 56], foot: 'slider' },
  bhaiya: { skin: [164, 110, 78], hair: [26, 22, 24], top: [120, 170, 212], leg: [70, 62, 78], shoe: [90, 60, 50], helmet: [80, 80, 80] },
  dada: { skin: [188, 132, 96], hair: [96, 90, 92], top: [246, 238, 222], leg: [80, 70, 78], shoe: [90, 60, 50], helmet: [80, 80, 80] }
}

/** Head height as a fraction of standing height. */
export const HEAD = 0.15

/** The light he is standing in: a tint to multiply by, and how strongly. */
function shade (c, light, k = 1) {
  const l = light || [1, 1, 1]
  return `rgb(${c.map((v, i) => Math.round(Math.min(255, v * l[i] * k))).join(',')})`
}

/** Writing on clothes. Reads left to right whichever way the wearer faces. */
function print (ctx, o, str, x, y, size, color, turn = 0) {
  ctx.save()
  ctx.translate(x, y); ctx.rotate(turn)
  if (o.dir < 0) ctx.scale(-1, 1)
  ctx.font = `800 ${size}px system-ui, sans-serif`
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillStyle = color
  ctx.fillText(str, 0, 0)
  ctx.restore()
}

/** A tapered limb with round ends. */
function limb (ctx, ax, ay, bx, by, ra, rb) {
  const a = Math.atan2(by - ay, bx - ax)
  const px = Math.sin(a)
  const py = -Math.cos(a)
  ctx.beginPath()
  ctx.arc(ax, ay, ra, a + Math.PI / 2, a - Math.PI / 2)
  ctx.lineTo(bx + px * rb, by + py * rb)
  ctx.arc(bx, by, rb, a - Math.PI / 2, a + Math.PI / 2)
  ctx.closePath()
  ctx.fill()
}

/** A smooth closed shape through points, each a corner cut by its neighbours. */
function blob (ctx, pts) {
  const n = pts.length
  const mid = (i) => [(pts[i][0] + pts[(i + 1) % n][0]) / 2, (pts[i][1] + pts[(i + 1) % n][1]) / 2]
  ctx.beginPath()
  ctx.moveTo(...mid(n - 1))
  for (let i = 0; i < n; i++) ctx.quadraticCurveTo(pts[i][0], pts[i][1], ...mid(i))
  ctx.closePath()
  ctx.fill()
}

/** Mom's face: a soft jaw, hair parted and combed back over the ear, kajal, lipstick, a jhumka. */
function ladyHead (ctx, x, y, r, look, o) {
  const at = (pts) => pts.map(([a, b]) => [x + a * r, y + b * r])
  const dot = (a, b, k) => { ctx.beginPath(); ctx.arc(x + a * r, y + b * r, k * r, 0, Math.PI * 2); ctx.fill() }
  ctx.fillStyle = shade(look.skin, o.light)
  blob(ctx, at([[0.45, -0.98], [0.88, -0.55], [0.84, -0.12], [1.05, 0.24], [0.84, 0.32], [0.95, 0.50], [0.84, 0.64], [0.74, 0.94],
    [0.22, 0.98], [-0.3, 0.62], [-0.95, 0.4], [-1, -0.6], [-0.3, -1.05]]))
  ctx.fillStyle = 'rgba(232,84,96,0.26)'
  ctx.beginPath(); ctx.ellipse(x + r * 0.42, y + r * 0.34, r * 0.22, r * 0.15, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = shade(look.hair, o.light)
  blob(ctx, at([[0.98, -0.66], [0.62, -1.26], [-0.25, -1.40], [-1.16, -1.05], [-1.34, 0.0], [-1.12, 0.86], [-0.55, 0.92], [-0.26, 0.50],
    [0.00, 0.12], [0.20, -0.36], [0.62, -0.58]]))
  ctx.strokeStyle = 'rgba(255,226,214,0.22)'                 // combed, and shining
  ctx.lineWidth = r * 0.07; ctx.lineCap = 'round'
  for (const k of [0, 0.26, 0.52]) { ctx.beginPath(); ctx.moveTo(x + r * (0.42 - k), y - r * (1.02 - k * 0.3)); ctx.quadraticCurveTo(x - r * (0.55 + k * 0.4), y - r * (0.86 - k), x - r * 0.92, y + r * (0.22 + k * 0.5)); ctx.stroke() }
  // sindoor, bindi, brow
  ctx.fillStyle = 'rgb(196,34,62)'
  dot(0.60, -0.92, 0.075); dot(0.86, -0.40, 0.095)
  ctx.strokeStyle = 'rgba(28,16,18,0.92)'
  ctx.lineWidth = r * 0.065
  ctx.beginPath()
  if (o.cross) { ctx.moveTo(x + r * 0.34, y - r * 0.42); ctx.lineTo(x + r * 0.76, y - r * 0.20) } else { ctx.moveTo(x + r * 0.34, y - r * 0.24); ctx.quadraticCurveTo(x + r * 0.54, y - r * 0.44, x + r * 0.76, y - r * 0.26) }
  ctx.stroke()
  // a big eye, lined, with lashes
  ctx.fillStyle = 'rgba(252,250,246,0.98)'
  ctx.beginPath(); ctx.ellipse(x + r * 0.58, y + r * 0.02, r * 0.18, r * 0.13, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = 'rgb(40,22,18)'
  dot(0.64, 0.02, 0.105)
  ctx.lineWidth = r * 0.085
  ctx.beginPath(); ctx.moveTo(x + r * 0.28, y - r * 0.03); ctx.quadraticCurveTo(x + r * 0.55, y - r * 0.21, x + r * 0.79, y - r * 0.02); ctx.stroke()
  ctx.lineWidth = r * 0.05
  for (const [a, b] of [[0.74, -0.18], [0.84, -0.12]]) { ctx.beginPath(); ctx.moveTo(x + r * (a - 0.06), y - r * 0.07); ctx.lineTo(x + r * a, y + r * b); ctx.stroke() }
  // lips
  const up = o.smile ?? 0.5
  ctx.strokeStyle = 'rgb(196,34,62)'
  ctx.lineWidth = r * 0.13
  if (o.gape) { ctx.fillStyle = 'rgb(196,34,62)'; ctx.beginPath(); ctx.ellipse(x + r * 0.70, y + r * 0.58, r * 0.15, r * (0.08 + 0.20 * o.gape), 0, 0, Math.PI * 2); ctx.fill() } else {
    ctx.beginPath(); ctx.moveTo(x + r * 0.84, y + r * 0.55); ctx.quadraticCurveTo(x + r * 0.68, y + r * (0.57 + 0.12 * up), x + r * 0.52, y + r * (0.56 - 0.09 * up)); ctx.stroke()
  }
  // nose pin, and a jhumka that swings
  ctx.fillStyle = 'rgb(255,204,84)'
  dot(0.86, 0.22, 0.055)
  const sw = Math.sin((o.clock || 0) * 2.4) * 0.05
  dot(-0.12, 0.52, 0.10)
  ctx.beginPath(); ctx.moveTo(x - r * 0.12, y + r * 0.58); ctx.lineTo(x + r * (0.05 + sw), y + r * 0.92); ctx.lineTo(x + r * (-0.29 + sw), y + r * 0.92); ctx.closePath(); ctx.fill()
  for (const k of [-0.24, -0.12, 0]) dot(k + sw, 0.97, 0.05)
}

/** Head in profile, facing right, centred on (x, y), radius r. */
function profileHead (ctx, x, y, r, look, o) {
  const at = (pts) => pts.map(([a, b]) => [x + a * r, y + b * r])
  if (look.long) {
    ctx.fillStyle = shade(look.hair, o.light)
    blob(ctx, at([[-0.2, -1], [-1.15, -0.5], [-1.35, 0.6], [-1.15, 1.9], [-0.55, 1.75], [-0.35, 0.6]]))
  }
  if (look.lady) return ladyHead(ctx, x, y, r, look, o)
  ctx.fillStyle = shade(look.skin, o.light)
  blob(ctx, at([[0.5, -0.95], [0.9, -0.5], [0.8, -0.08], [1.14, 0.32], [0.84, 0.36], [0.96, 0.52], [0.82, 0.62], [0.84, 0.98],
    [0.25, 1.02], [-0.3, 0.62], [-0.95, 0.4], [-1, -0.6], [-0.3, -1.05]]))
  // the side of the face away from the light
  ctx.fillStyle = 'rgba(40,16,24,0.13)'
  blob(ctx, at([[-0.15, 0.1], [0.3, 0.5], [0.72, 0.98], [0.2, 1.02], [-0.35, 0.62], [-0.5, 0.2]]))
  if (o.helmet) {
    ctx.fillStyle = shade(look.helmet, o.light)
    blob(ctx, at([[0.98, -0.45], [0.9, -1.15], [0, -1.42], [-1.1, -1.1], [-1.35, 0], [-0.95, 0.72], [-0.2, 0.62], [0.1, 0.15], [0.35, -0.38]]))
    ctx.fillStyle = 'rgba(255,255,255,0.24)'
    blob(ctx, at([[0.45, -1.05], [-0.2, -1.2], [-0.85, -0.85], [-0.4, -0.95], [0.2, -0.92]]))
    ctx.strokeStyle = 'rgba(20,18,24,0.7)'
    ctx.lineWidth = r * 0.09
    ctx.beginPath(); ctx.moveTo(x - r * 0.1, y + r * 0.5); ctx.lineTo(x + r * 0.45, y + r * 1.02); ctx.stroke()
  } else {
    hairSide(ctx, x, y, r, look, o, at)
    ctx.fillStyle = shade(look.skin, o.light, 0.9)
    ctx.beginPath(); ctx.ellipse(x - r * 0.13, y + r * 0.12, r * 0.15, r * 0.23, 0.15, 0, Math.PI * 2); ctx.fill()
  }
  if (look.beard || look.moustache) beardSide(ctx, look, o, at)
  // eye and brow
  ctx.strokeStyle = 'rgba(28,16,18,0.92)'
  ctx.lineCap = 'round'
  ctx.lineWidth = r * 0.09
  ctx.beginPath()
  if (o.sad) { ctx.moveTo(x + r * 0.40, y - r * 0.24); ctx.lineTo(x + r * 0.78, y - r * 0.40) } else if (o.cross) { ctx.moveTo(x + r * 0.38, y - r * 0.40); ctx.lineTo(x + r * 0.80, y - r * 0.18) } else { ctx.moveTo(x + r * 0.42, y - r * 0.28); ctx.quadraticCurveTo(x + r * 0.6, y - r * 0.38, x + r * 0.76, y - r * 0.27) }
  ctx.stroke()
  if (o.asleep) {
    ctx.lineWidth = r * 0.06
    ctx.beginPath(); ctx.moveTo(x + r * 0.46, y + r * 0.02); ctx.quadraticCurveTo(x + r * 0.6, y + r * 0.09, x + r * 0.72, y + r * 0.0); ctx.stroke()
  } else if (o.joy > 0.5) {               // eyes creased shut with it, and a flushed cheek
    ctx.lineWidth = r * 0.10
    ctx.beginPath(); ctx.moveTo(x + r * 0.44, y + r * 0.05); ctx.quadraticCurveTo(x + r * 0.60, y - r * 0.17, x + r * 0.76, y + r * 0.05); ctx.stroke()
    ctx.fillStyle = 'rgba(236,84,84,0.38)'
    ctx.beginPath(); ctx.ellipse(x + r * 0.36, y + r * 0.32, r * 0.20, r * 0.13, 0, 0, Math.PI * 2); ctx.fill()
  } else {
    ctx.fillStyle = 'rgba(250,248,244,0.95)'
    ctx.beginPath(); ctx.ellipse(x + r * 0.6, y - r * 0.02, r * 0.13, r * 0.1, 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = 'rgb(34,20,18)'
    ctx.beginPath(); ctx.arc(x + r * 0.65, y - r * 0.02, r * 0.075, 0, Math.PI * 2); ctx.fill()
  }
  if (o.sad) {                            // one tear, taking its time
    const u = ((o.clock || 0) * 0.45) % 1
    ctx.fillStyle = 'rgba(150,210,250,0.95)'
    ctx.beginPath(); ctx.ellipse(x + r * 0.58, y + r * (0.16 + 0.62 * u), r * 0.055, r * 0.095, 0, 0, Math.PI * 2); ctx.fill()
  }
  if (look.glasses) {                     // for reading, and for looking over
    ctx.fillStyle = 'rgba(214,236,250,0.34)'
    ctx.strokeStyle = 'rgb(30,26,34)'
    ctx.lineWidth = r * 0.085
    ctx.beginPath(); ctx.ellipse(x + r * 0.62, y + r * 0.03, r * 0.25, r * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
    ctx.beginPath(); ctx.moveTo(x + r * 0.37, y - r * 0.01); ctx.lineTo(x - r * 0.12, y - r * 0.05); ctx.stroke()
  }
  // mouth: round when it is a yawn or a "no way"
  if (o.gape) {
    ctx.fillStyle = 'rgb(96,30,34)'
    ctx.beginPath(); ctx.ellipse(x + r * 0.70, y + r * 0.60, r * 0.13, r * (0.05 + 0.20 * o.gape), 0, 0, Math.PI * 2); ctx.fill()
    return
  }
  if (o.joy > 0.5) {                      // a grin with teeth in it
    const grin = () => { ctx.beginPath(); ctx.moveTo(x + r * 0.36, y + r * 0.44); ctx.lineTo(x + r * 0.88, y + r * 0.42); ctx.quadraticCurveTo(x + r * 0.78, y + r * 0.86, x + r * 0.56, y + r * 0.80); ctx.quadraticCurveTo(x + r * 0.40, y + r * 0.72, x + r * 0.36, y + r * 0.44); ctx.closePath() }
    ctx.fillStyle = 'rgb(116,30,38)'
    grin(); ctx.fill()
    ctx.fillStyle = 'rgb(255,252,246)'
    ctx.beginPath(); ctx.moveTo(x + r * 0.37, y + r * 0.44); ctx.lineTo(x + r * 0.87, y + r * 0.42); ctx.lineTo(x + r * 0.84, y + r * 0.56); ctx.lineTo(x + r * 0.41, y + r * 0.58); ctx.closePath(); ctx.fill()
    return
  }
  ctx.strokeStyle = 'rgba(120,48,44,0.85)'
  ctx.lineWidth = r * 0.07
  ctx.beginPath()
  ctx.moveTo(x + r * 0.86, y + r * 0.55)
  ctx.quadraticCurveTo(x + r * 0.68, y + r * (0.55 + 0.12 * (o.smile ?? 0.5)), x + r * 0.52, y + r * (0.55 - 0.08 * (o.smile ?? 0.5)))
  ctx.stroke()
}

/** What makes a top a hoodie, a jacket or a sweater. */
function clothes (ctx, look, o, h, sx, sy) {
  const top = (k) => shade(look.top, o.light, k)
  ctx.lineCap = 'round'
  if (look.hoodie) {
    ctx.fillStyle = top(0.72)              // the hood, down his back
    blob(ctx, [[sx - 0.078 * h, sy + 0.060 * h], [sx - 0.118 * h, sy + 0.010 * h], [sx - 0.085 * h, sy - 0.052 * h], [sx - 0.010 * h, sy - 0.046 * h], [sx + 0.044 * h, sy - 0.012 * h], [sx + 0.020 * h, sy + 0.018 * h]])
    ctx.strokeStyle = shade([244, 246, 250], o.light); ctx.lineWidth = h * 0.006
    ctx.beginPath(); ctx.moveTo(sx + h * 0.042, sy + h * 0.004); ctx.quadraticCurveTo(sx + h * 0.060, sy + h * 0.030, sx + h * 0.054, sy + h * 0.060); ctx.stroke()
    ctx.strokeStyle = top(0.66); ctx.lineWidth = h * 0.007       // the pocket
    ctx.beginPath(); ctx.moveTo(h * 0.030, -h * 0.095); ctx.lineTo(h * 0.058, -h * 0.030); ctx.lineTo(h * 0.074, -h * 0.026); ctx.stroke()
  }
  if (look.jacket) {
    ctx.fillStyle = top(1.45)              // a stand-up collar
    blob(ctx, [[sx - 0.050 * h, sy + 0.006 * h], [sx - 0.046 * h, sy - 0.044 * h], [sx + 0.036 * h, sy - 0.036 * h], [sx + 0.050 * h, sy + 0.012 * h]])
    ctx.strokeStyle = shade([236, 238, 244], o.light); ctx.lineWidth = h * 0.006
    ctx.beginPath(); ctx.moveTo(sx + h * 0.046, sy + h * 0.004); ctx.quadraticCurveTo(sx * 0.6 + h * 0.090, -h * 0.17, h * 0.074, h * 0.024); ctx.stroke()
  }
  if (look.knit) {
    ctx.fillStyle = top(0.80)
    blob(ctx, [[sx - 0.040 * h, sy + 0.004 * h], [sx - 0.036 * h, sy - 0.034 * h], [sx + 0.034 * h, sy - 0.030 * h], [sx + 0.044 * h, sy + 0.008 * h]])
    ctx.strokeStyle = top(0.84); ctx.lineWidth = h * 0.005
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-h * 0.064, -h * (0.030 + i * 0.045)); ctx.lineTo(h * 0.078, -h * (0.036 + i * 0.045)); ctx.stroke() }
  }
  if (look.hoodie || look.jacket || look.knit) {                 // a ribbed hem
    ctx.strokeStyle = top(0.70); ctx.lineWidth = h * 0.014
    ctx.beginPath(); ctx.moveTo(-h * 0.052, h * 0.022); ctx.quadraticCurveTo(0, h * 0.034, h * 0.062, h * 0.020); ctx.stroke()
  }
  look.chest?.forEach((word, i) => print(ctx, o, word, sx * 0.7 + h * 0.040, sy + h * (0.082 + i * 0.022), h * (look.chest.length > 1 ? 0.0195 : 0.027), 'rgb(255,255,255)'))
}

/** Three heads of hair. In the wind, the straight one goes everywhere. */
function hairSide (ctx, x, y, r, look, o, at) {
  const hair = (k = 1) => shade(look.hair, o.light, k)
  ctx.fillStyle = hair()
  if (look.style === 'curly') {
    blob(ctx, at([[0.92, -0.62], [0.64, -1.10], [-0.2, -1.20], [-1.02, -0.88], [-1.08, 0.05], [-0.80, 0.46], [-0.45, 0.34], [-0.22, -0.10], [0.04, 0.16], [0.14, -0.36], [0.58, -0.52]]))
    const sway = (o.wind || 0) * Math.sin((o.clock || 0) * 8) * 0.03
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 11 - ring * 2; i++) {
      const a = -0.52 - i / (10 - ring * 2) * 2.75
      const d = 1.14 - ring * 0.32
      ctx.fillStyle = hair(ring || i % 2 ? 1 : 1.5)
      ctx.beginPath(); ctx.arc(x + r * (Math.cos(a) * d - 0.06 + sway), y + r * (Math.sin(a) * d * 1.02 - 0.06), r * 0.235, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = hair(2.3); ctx.lineWidth = r * 0.045                       // the turn of each curl
      ctx.beginPath(); ctx.arc(x + r * (Math.cos(a) * d - 0.06 + sway), y + r * (Math.sin(a) * d * 1.02 - 0.06), r * 0.13, a, a + 3.6); ctx.stroke()
    }
    return
  }
  if (look.style === 'silky') {
    blob(ctx, at([[1.02, -0.58], [0.80, -1.28], [-0.10, -1.46], [-1.12, -1.04], [-1.24, 0.05], [-0.96, 0.62], [-0.50, 0.48], [-0.24, -0.08], [0.05, 0.16], [0.16, -0.36], [0.62, -0.48]]))
    const wind = o.wind || 0
    const ck = o.clock || 0
    ctx.lineCap = 'round'
    if (wind) for (let i = 0; i < 11; i++) {          // every strand on its own way back
      const sx = 0.78 - i * 0.16
      const sy = -1.18 - 0.20 * Math.sin((i + 2) / 12 * Math.PI) + (i > 7 ? (i - 7) * 0.26 : 0)
      const wave = Math.sin(ck * 10 - i * 0.75)
      const len = (0.95 + 0.30 * Math.sin(ck * 6 + i * 1.7)) * wind
      ctx.strokeStyle = hair(i % 3 ? 1 : 1.9)
      ctx.lineWidth = r * (i % 3 ? 0.17 : 0.08)
      ctx.beginPath(); ctx.moveTo(x + r * sx, y + r * sy)
      ctx.bezierCurveTo(x + r * (sx - len * 0.4), y + r * (sy - 0.20), x + r * (sx - len * 0.8), y + r * (sy + 0.16 * wave), x + r * (sx - len * 1.25), y + r * (sy + 0.02 + 0.30 * wave)); ctx.stroke()
    } else {                                         // combed across, falling over his forehead
      ctx.strokeStyle = hair(); ctx.lineWidth = r * 0.15
      for (const [a, b, c, d] of [[0.50, -1.24, 1.10, -0.36], [0.30, -1.28, 0.92, -0.32], [0.62, -1.14, 1.16, -0.56]]) { ctx.beginPath(); ctx.moveTo(x + r * a, y + r * b); ctx.quadraticCurveTo(x + r * (c + 0.04), y + r * (b + 0.14), x + r * c, y + r * d); ctx.stroke() }
      ctx.strokeStyle = hair(2.4); ctx.lineWidth = r * 0.06
      for (const k of [0, 0.26, 0.52]) { ctx.beginPath(); ctx.moveTo(x + r * (0.46 - k), y - r * (1.20 - k * 0.1)); ctx.quadraticCurveTo(x - r * (0.45 + k * 0.6), y - r * (1.16 - k * 0.8), x - r * (0.92 + k * 0.1), y - r * (0.42 - k * 0.8)); ctx.stroke() }
    }
    return
  }
  if (look.style === 'short') {                      // clipped close, faded at the side
    blob(ctx, at([[0.92, -0.60], [0.66, -1.12], [-0.2, -1.20], [-1.02, -0.88], [-1.07, -0.08], [-0.78, 0.10], [-0.40, -0.12], [0.02, -0.30], [0.16, -0.50], [0.60, -0.54]]))
    ctx.globalAlpha *= 0.45
    blob(ctx, at([[-1.05, -0.3], [-1.02, 0.34], [-0.72, 0.52], [-0.40, 0.36], [-0.22, 0.0], [0.05, 0.14], [0.14, -0.36], [-0.4, -0.4]]))
    ctx.globalAlpha /= 0.45
    return
  }
  blob(ctx, at([[1.02, -0.62], [0.72, -1.22], [-0.2, -1.32], [-1.12, -0.95], [-1.16, 0.1], [-0.82, 0.55], [-0.45, 0.42],
    [-0.2, -0.12], [0.06, 0.2], [0.16, -0.35], [0.62, -0.5]]))
}

/** Beard: sideburn, jaw, chin, moustache. `look.beard` is how much of one it is. */
function beardSide (ctx, look, o, at) {
  const b = look.beard || 0
  const was = ctx.globalAlpha
  ctx.fillStyle = shade(look.hair, o.light, look.moustache && !b ? 1 : 1.05)
  if (b) {
    const low = b > 0.9 ? 0.20 : b > 0.6 ? 0.07 : 0.02
    ctx.globalAlpha = was * (0.42 + 0.58 * b)
    blob(ctx, at([[-0.10, 0.02], [0.06, 0.16], [0.14, 0.46], [0.42, 0.58], [0.60, 0.74], [0.80, 0.72], [0.90, 0.80], [0.88, 1.02 + low], [0.52, 1.12 + low], [0.12, 1.04 + low * 0.7], [-0.24, 0.74], [-0.30, 0.36]]))
  }
  ctx.globalAlpha = was * Math.max(0.75, b)
  blob(ctx, at([[1.00, 0.36], [0.80, 0.33], [0.50, 0.42], [0.36, 0.62], [0.52, 0.56], [0.78, 0.48], [0.98, 0.48]]))
  ctx.globalAlpha = was
}

function arm (ctx, look, o, h, sx, sy, ex, ey, hx, hy, k) {
  ctx.fillStyle = shade(look.top, o.light, k)
  if (look.lady) {                        // a three-quarter sleeve, a slim wrist, bangles
    ctx.fillStyle = shade(look.top, o.light, k * 0.90)
    limb(ctx, sx, sy, ex, ey, h * 0.033, h * 0.029)
    ctx.fillStyle = shade(look.skin, o.light, k)
    limb(ctx, ex, ey, hx, hy, h * 0.021, h * 0.015)
    ctx.fillStyle = shade(look.top, o.light, k * 0.90)
    limb(ctx, ex, ey, lerp(ex, hx, 0.34), lerp(ey, hy, 0.34), h * 0.029, h * 0.029)
    ctx.fillStyle = shade(look.skin, o.light, k)
    ctx.beginPath(); ctx.arc(hx, hy, h * 0.020, 0, Math.PI * 2); ctx.fill()
    const a = Math.atan2(hy - ey, hx - ex)
    ctx.lineWidth = h * 0.007; ctx.lineCap = 'round'
    for (const [i, t] of [0.66, 0.73, 0.80].entries()) {
      ctx.strokeStyle = i === 1 ? 'rgb(52,160,96)' : 'rgb(255,204,84)'
      const bx = lerp(ex, hx, t), by = lerp(ey, hy, t), px = -Math.sin(a) * h * 0.020, py = Math.cos(a) * h * 0.020
      ctx.beginPath(); ctx.moveTo(bx - px, by - py); ctx.lineTo(bx + px, by + py); ctx.stroke()
    }
    return
  }
  limb(ctx, sx, sy, ex, ey, h * 0.036, h * 0.029)
  limb(ctx, ex, ey, lerp(ex, hx, 0.86), lerp(ey, hy, 0.86), h * 0.029, h * 0.022)
  if (look.jacket) {                      // a white line from shoulder to cuff
    ctx.strokeStyle = shade([236, 238, 244], o.light, k); ctx.lineWidth = h * 0.007; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.lineTo(lerp(ex, hx, 0.80), lerp(ey, hy, 0.80)); ctx.stroke()
  } else if (look.hoodie || look.knit) {  // the ribbed cuff
    ctx.fillStyle = shade(look.top, o.light, k * 0.74)
    limb(ctx, lerp(ex, hx, 0.76), lerp(ey, hy, 0.76), lerp(ex, hx, 0.88), lerp(ey, hy, 0.88), h * 0.0245, h * 0.0225)
  }
  ctx.fillStyle = shade(look.skin, o.light, k)
  ctx.beginPath(); ctx.arc(hx, hy, h * 0.024, 0, Math.PI * 2); ctx.fill()
}

function leg (ctx, look, o, h, x, y, kx, ky, fx, fy, k) {
  ctx.fillStyle = shade(look.leg, o.light, k)
  if (look.shorts) {                      // three-quarters, and then shin
    limb(ctx, x, y, kx, ky, h * 0.056, h * 0.046)
    ctx.fillStyle = shade(look.skin, o.light, k * 0.94)
    limb(ctx, lerp(kx, fx, 0.2), lerp(ky, fy, 0.2), fx, fy, h * 0.032, h * 0.022)
    ctx.fillStyle = shade(look.leg, o.light, k)
    limb(ctx, kx, ky, lerp(kx, fx, 0.36), lerp(ky, fy, 0.36), h * 0.045, h * 0.044)
  } else {
    limb(ctx, x, y, kx, ky, h * 0.056, h * 0.042)
    limb(ctx, kx, ky, fx, fy, h * 0.041, h * 0.027)
  }
  if (look.stripe && k === 1) {           // the line down the side of a track pant
    ctx.strokeStyle = shade([232, 234, 240], o.light); ctx.lineWidth = h * 0.007; ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    ctx.beginPath(); ctx.moveTo(lerp(x, kx, 0.62), lerp(y, ky, 0.62)); ctx.lineTo(kx, ky); ctx.lineTo(lerp(kx, fx, 0.92), lerp(ky, fy, 0.92)); ctx.stroke()
  }
  if (look.legText && k === 1) print(ctx, o, look.legText, lerp(x, kx, 0.40) + h * 0.008, lerp(y, ky, 0.40), h * 0.025, 'rgb(250,250,252)')
  const at = k * 0.92
  if (look.foot === 'croc') {
    ctx.fillStyle = shade(look.shoe, o.light, at)
    limb(ctx, fx - h * 0.010, fy + h * 0.020, fx + h * 0.060, fy + h * 0.025, h * 0.028, h * 0.025)
    ctx.fillStyle = shade(look.shoe, o.light, at * 0.70)
    ctx.fillRect(fx - h * 0.036, fy + h * 0.040, h * 0.120, h * 0.010)
    ctx.fillStyle = shade([84, 92, 104], o.light, at)
    for (const [a, b] of [[0.030, 0.008], [0.050, 0.010], [0.040, 0.022], [0.062, 0.024]]) { ctx.beginPath(); ctx.arc(fx + h * a, fy + h * b, h * 0.0052, 0, Math.PI * 2); ctx.fill() }
    ctx.strokeStyle = shade(look.shoe, o.light, at * 0.62); ctx.lineWidth = h * 0.007
    ctx.beginPath(); ctx.moveTo(fx + h * 0.012, fy + h * 0.004); ctx.quadraticCurveTo(fx - h * 0.030, fy + h * 0.002, fx - h * 0.034, fy + h * 0.022); ctx.stroke()
    return
  }
  if (look.foot === 'slider') {
    ctx.fillStyle = shade(look.skin, o.light, at)
    limb(ctx, fx - h * 0.010, fy + h * 0.018, fx + h * 0.062, fy + h * 0.030, h * 0.023, h * 0.013)
    ctx.fillStyle = shade(look.shoe, o.light, at * 0.80)
    limb(ctx, fx - h * 0.026, fy + h * 0.044, fx + h * 0.074, fy + h * 0.045, h * 0.009, h * 0.008)
    ctx.fillStyle = shade(look.shoe, o.light, at * 1.15)
    limb(ctx, fx + h * 0.018, fy + h * 0.022, fx + h * 0.052, fy + h * 0.027, h * 0.024, h * 0.018)
    if (k === 1) print(ctx, o, 'PUMA', fx + h * 0.034, fy + h * 0.024, h * 0.020, 'rgb(255,255,255)')
    return
  }
  ctx.fillStyle = shade(look.shoe, o.light, at)
  limb(ctx, fx - h * 0.012, fy + h * 0.022, fx + h * 0.066, fy + h * 0.029, h * 0.026, h * 0.019)
}

/**
 * Side on. (x, y) is the hip. `dir` 1 faces right, -1 left.
 * poses: type, ride, pillion, sit, stand, walk, lounge; `wave`, `sip` and `stretch`
 * (0..1) move the arms on top of any of them.
 */
export function drawPerson (ctx, o) {
  const { x, y, h, pose, look, dir = 1 } = o
  const ck = o.clock || 0
  const breath = Math.sin(ck * 1.7) * h * 0.004
  ctx.save()
  ctx.translate(x, y)
  if (dir < 0) ctx.scale(-1, 1)
  const slump = o.slump || 0
  const P = {
    type: { sx: 0.035 + slump * 0.035, sy: -0.295 + slump * 0.02 },
    ride: { sx: 0.045, sy: -0.295 },
    pillion: { sx: 0.03, sy: -0.30 },
    sit: { sx: 0.02, sy: -0.30 },
    stand: { sx: 0.0, sy: -0.31 },
    walk: { sx: 0.02, sy: -0.31 },
    lounge: { sx: -0.075, sy: -0.285 }
  }[pose]
  const sx = P.sx * h
  const sy = P.sy * h + breath
  const hx = sx + h * (0.03 + slump * 0.03)
  const hy = sy - h * (0.118 - slump * 0.012)

  // legs and arms as [near, far]
  const swing = pose === 'walk' ? Math.sin((o.phase || 0) * Math.PI * 2) : 0
  const legs = {
    type: [[0.25, -0.005, 0.235, 0.235], [0.255, 0.0, 0.29, 0.235]],
    ride: [[0.245, 0.02, 0.26, 0.255], [0.25, 0.02, 0.285, 0.255]],
    pillion: [[0.225, 0.05, 0.16, 0.265], [0.23, 0.05, 0.18, 0.265]],
    sit: [[0.235, 0.0, 0.225, 0.235], [0.235, 0.0, 0.27, 0.235]],
    lounge: [[0.21, -0.125, 0.40, -0.018], [0.20, -0.09, 0.44, -0.018]],
    stand: [[0.008, 0.225, -0.012, 0.44], [0.03, 0.225, 0.035, 0.44]],
    walk: [
      [0.10 * swing + 0.03, 0.22, 0.17 * swing - (swing < 0 ? 0.03 : 0), 0.44 - Math.max(0, -swing) * 0.045],
      [-0.10 * swing + 0.03, 0.22, -0.17 * swing - (swing > 0 ? 0.03 : 0), 0.44 - Math.max(0, swing) * 0.045]
    ]
  }[pose]
  const tap = pose === 'type' && !o.rest
  const t1 = tap ? Math.sin(ck * 13) * 0.007 : 0
  const t2 = tap ? Math.sin(ck * 15 + 1.7) * 0.007 : 0
  let arms = {
    type: [[0.095, -0.13, 0.27, -0.125 + t1], [0.12, -0.13, 0.31, -0.13 + t2]],
    ride: [[0.19, -0.185, 0.375, -0.185], [0.21, -0.19, 0.395, -0.19]],
    pillion: [[0.10, -0.17, 0.20, -0.15], [0.11, -0.17, 0.21, -0.15]],
    sit: [[-0.02, -0.15, 0.10, -0.03], [0.05, -0.15, 0.17, -0.02]],
    lounge: [[0.08, -0.12, 0.17, -0.155], [0.10, -0.12, 0.20, -0.15]],
    stand: [[-0.03, -0.155, 0.02, -0.01], [0.02, -0.155, 0.05, -0.01]],
    walk: [[-0.09 * swing - 0.02, -0.16, -0.13 * swing + 0.04, -0.03], [0.09 * swing - 0.02, -0.16, 0.13 * swing + 0.04, -0.03]]
  }[pose].map(a => a.slice())
  if (o.wave) {
    const wv = Math.sin(ck * 7) * 0.045
    arms[0] = lerpArm(arms[0], [0.13, -0.36, 0.17 + wv, -0.53], o.wave)
  }
  if (o.stretch) {
    arms[0] = lerpArm(arms[0], [0.06, -0.43, 0.16, -0.56], o.stretch)
    arms[1] = lerpArm(arms[1], [-0.05, -0.43, 0.00, -0.59], o.stretch)
  }
  // a glass is held out in front even when nobody is drinking from it
  if (o.drink || o.chai || o.cone) arms[0] = [0.05, -0.17, 0.16, -0.215]
  if (o.sip) arms[0] = lerpArm(arms[0], [0.13, -0.2, 0.155, -0.345], o.sip)

  // a leaf bowl in one hand, and the other going back and forth from it
  if (o.bowl) {
    arms[1] = [0.05, -0.14, 0.165, -0.165]
    arms[0] = lerpArm([0.06, -0.15, 0.175, -0.20], [0.13, -0.22, 0.140, -0.372], o.bite || 0)
    if (o.wave) arms[0] = lerpArm(arms[0], [0.12, -0.30, 0.16 + Math.sin(ck * 14) * 0.03, -0.375], o.wave)
  }
  if (o.cones) arms[1] = [0.10, -0.12, 0.255, -0.130]
  if (o.food) arms[1] = [0.10, -0.13, 0.235, -0.150]
  if (o.hips) arms[0] = lerpArm(arms[0], [0.115, -0.17, 0.045, -0.05], o.hips)
  if (o.wag) arms[0] = lerpArm(arms[0], [0.12, -0.22, 0.215 + Math.sin(ck * 11) * 0.018, -0.36], o.wag)
  if (o.sorry) arms[1] = lerpArm(arms[1], [-0.13, -0.37, -0.070, -0.462], o.sorry)   // scratching the back of his head
  if (o.pray) { arms[0] = lerpArm(arms[0], [0.055, -0.19, 0.115, -0.300], o.pray); arms[1] = lerpArm(arms[1], [0.035, -0.18, 0.110, -0.295], o.pray) }
  if (o.offer) arms[0] = lerpArm(arms[0], [0.10, -0.19, 0.225, -0.235], o.offer)
  if (o.mic) arms[1] = [0.10, -0.19, 0.105, -0.345]
  if (o.hooray) {                         // a V, so that it never hides the face
    arms[0] = lerpArm(arms[0], [0.14, -0.33, 0.235, -0.50], o.hooray)
    arms[1] = lerpArm(arms[1], [-0.12, -0.34, -0.19, -0.51], o.hooray)
  }
  if (o.cheers) arms[0] = lerpArm(arms[0], [0.13, -0.24, 0.235, -0.40], o.cheers)

  if (!o.noLegs) leg(ctx, look, o, h, h * 0.012, 0, legs[1][0] * h, legs[1][1] * h, legs[1][2] * h, legs[1][3] * h, 0.72)
  arm(ctx, look, o, h, sx + h * 0.01, sy + h * 0.035, sx * 0.6 + arms[1][0] * h, arms[1][1] * h, arms[1][2] * h, arms[1][3] * h, 0.72)
  if (o.mic) {
    ctx.strokeStyle = 'rgb(40,38,48)'
    ctx.lineWidth = h * 0.016
    ctx.beginPath(); ctx.moveTo(arms[1][2] * h - h * 0.01, arms[1][3] * h + h * 0.03); ctx.lineTo(arms[1][2] * h + h * 0.004, arms[1][3] * h - h * 0.035); ctx.stroke()
    ctx.fillStyle = 'rgb(200,204,214)'
    ctx.beginPath(); ctx.arc(arms[1][2] * h + h * 0.006, arms[1][3] * h - h * 0.045, h * 0.018, 0, Math.PI * 2); ctx.fill()
  }
  if (o.bowl === 'plate') {               // a flat plate, piled
    masalaPlate(ctx, arms[1][2] * h, arms[1][3] * h - h * 0.010, h * 0.075)
  } else if (o.bowl) {
    const bx = arms[1][2] * h
    const by = arms[1][3] * h
    ctx.fillStyle = 'rgb(222,154,70)'
    for (const dx of [-0.018, 0.014]) { ctx.beginPath(); ctx.arc(bx + dx * h, by - h * 0.030, h * 0.018, 0, Math.PI * 2); ctx.fill() }
    ctx.fillStyle = 'rgb(134,160,82)'
    ctx.beginPath(); ctx.arc(bx, by - h * 0.024, h * 0.046, 0, Math.PI); ctx.closePath(); ctx.fill()
  }
  if (o.food) breadInHand(ctx, arms[1][2] * h + h * 0.018, arms[1][3] * h - h * 0.012, h, o.food)
  // neck
  ctx.fillStyle = shade(look.skin, o.light, 0.84)
  limb(ctx, sx, sy + h * 0.01, hx - h * 0.012, hy + h * 0.045, h * 0.031, h * 0.029)
  if (!o.noLegs) leg(ctx, look, o, h, 0, 0, legs[0][0] * h, legs[0][1] * h, legs[0][2] * h, legs[0][3] * h, 1)
  if (look.suit) {                        // a long flared kurta, over straight pants
    const sway = swing * h * 0.02
    const sitting = pose === 'sit'
    ctx.fillStyle = shade(look.suit[0], o.light)
    ctx.beginPath()
    ctx.moveTo(-h * 0.066, -h * 0.085); ctx.lineTo(h * 0.062, -h * 0.085)
    if (sitting) { ctx.quadraticCurveTo(h * 0.20, -h * 0.07, h * 0.27, h * 0.0); ctx.lineTo(h * 0.27, h * 0.13); ctx.lineTo(-h * 0.08, h * 0.08) } else {
      ctx.bezierCurveTo(h * 0.120, h * 0.03, h * 0.110, h * 0.18, h * 0.155 + sway, h * 0.345); ctx.quadraticCurveTo(h * 0.01, h * 0.372, -h * 0.140 + sway, h * 0.345)
      ctx.bezierCurveTo(-h * 0.105, h * 0.18, -h * 0.145, h * 0.04, -h * 0.066, -h * 0.085)
    }
    ctx.closePath(); ctx.fill()
    if (!sitting) {
      ctx.strokeStyle = 'rgba(96,4,16,0.42)'; ctx.lineWidth = h * 0.006; ctx.lineCap = 'round'
      for (const k of [-0.4, 0.15, 0.62]) { ctx.beginPath(); ctx.moveTo(h * 0.060 * k, h * 0.04); ctx.quadraticCurveTo(h * 0.075 * k, h * 0.18, h * 0.135 * k + sway, h * 0.340); ctx.stroke() }
      ctx.strokeStyle = shade(look.suit[2], o.light); ctx.lineWidth = h * 0.009
      ctx.beginPath(); ctx.moveTo(-h * 0.137 + sway, h * 0.336); ctx.quadraticCurveTo(h * 0.01, h * 0.362, h * 0.152 + sway, h * 0.336); ctx.stroke()
      ctx.fillStyle = shade([250, 206, 130], o.light)        // little gold leaves
      for (const [a, b] of [[0.03, 0.05], [0.07, 0.13], [0.01, 0.17], [0.09, 0.24], [0.03, 0.27]]) { ctx.beginPath(); ctx.ellipse(h * a, h * b, h * 0.005, h * 0.009, 0.4, 0, Math.PI * 2); ctx.fill() }
    }
  }
  // torso
  ctx.fillStyle = shade(look.top, o.light)
  if (look.lady) {
    blob(ctx, [[-0.058 * h, -0.05 * h], [-0.058 * h, -0.12 * h], [sx - 0.080 * h, sy + 0.09 * h], [sx - 0.058 * h, sy - 0.012 * h],
      [sx + 0.025 * h, sy - 0.022 * h], [sx + 0.066 * h, sy + 0.045 * h], [sx + 0.108 * h, sy + 0.105 * h], [sx + 0.066 * h, sy + 0.165 * h], [0.056 * h, -0.05 * h]])
  } else {
    blob(ctx, [[-0.07 * h, 0.05 * h], [-0.085 * h, -0.08 * h], [sx - 0.1 * h, sy + 0.1 * h], [sx - 0.075 * h, sy - 0.018 * h],
      [sx + 0.03 * h, sy - 0.028 * h], [sx + 0.085 * h, sy + 0.06 * h], [sx * 0.5 + 0.09 * h, -0.12 * h], [0.085 * h, 0.05 * h]])
  }
  ctx.fillStyle = 'rgba(8,6,22,0.17)'
  if (!look.lady) blob(ctx, [[-0.07 * h, 0.05 * h], [-0.085 * h, -0.08 * h], [sx - 0.1 * h, sy + 0.1 * h], [sx - 0.075 * h, sy - 0.018 * h],
    [sx - 0.035 * h, sy + 0.08 * h], [-0.02 * h, -0.05 * h]])
  if (!look.lady) clothes(ctx, look, o, h, sx, sy)
  if (look.suit) {
    ctx.strokeStyle = shade([250, 206, 130], o.light); ctx.lineWidth = h * 0.007; ctx.lineCap = 'round'     // embroidery at the neck
    for (const k of [0, 1, 2]) { ctx.beginPath(); ctx.moveTo(sx + h * (0.020 + k * 0.012), sy + h * (0.004 + k * 0.016)); ctx.quadraticCurveTo(sx + h * (0.056 + k * 0.008), sy + h * (0.034 + k * 0.022), sx + h * 0.078, sy + h * (0.050 + k * 0.026)); ctx.stroke() }
    // the dupatta: over the near shoulder, down in front and all the way down behind
    const fall = (off) => { ctx.beginPath(); ctx.moveTo(h * (0.052 + off), h * 0.09); ctx.quadraticCurveTo(h * (0.070 + off), -h * 0.17, sx - h * 0.012 + off * h, sy + h * 0.016); ctx.quadraticCurveTo(-h * (0.080 - off), -h * 0.20, -h * (0.108 - off), h * 0.270 + Math.sin(ck * 1.4) * h * 0.006); ctx.stroke() }
    ctx.lineCap = 'butt'; ctx.lineJoin = 'round'
    ctx.strokeStyle = shade(look.suit[2], o.light); ctx.lineWidth = h * 0.094; fall(0)
    ctx.strokeStyle = shade(look.suit[1], o.light); ctx.lineWidth = h * 0.076; fall(0)
    for (const [i, [a, b]] of [[-0.106, 0.235], [-0.116, 0.165], [-0.098, 0.100], [-0.108, 0.035], [-0.090, -0.035], [-0.088, -0.110], [-0.060, -0.185], [0.044, -0.170], [0.060, -0.090], [0.050, -0.010], [0.056, 0.060]].entries()) {
      ctx.fillStyle = shade(i % 2 ? [196, 34, 50] : [222, 62, 70], o.light)                                  // red flowers all over it
      for (let k = 0; k < 5; k++) { const t = k * 1.257 + i; ctx.beginPath(); ctx.arc(h * a + Math.cos(t) * h * 0.010, h * b + Math.sin(t) * h * 0.010, h * 0.0078, 0, Math.PI * 2); ctx.fill() }
      ctx.fillStyle = shade([120, 30, 40], o.light)
      ctx.beginPath(); ctx.ellipse(h * a + h * 0.018, h * b + h * 0.022, h * 0.010, h * 0.0045, 0.8, 0, Math.PI * 2); ctx.fill()
    }
  }
  if (look.lady) {
    // one long plait down her back, jasmine where it starts, a red ribbon where it ends
    const px = (k) => hx - h * (0.080 + 0.050 * Math.sin(k * 1.9)) + Math.sin(ck * 1.6 + k * 2) * h * 0.004 * k
    const py = (k) => hy + h * (0.030 + 0.330 * k)
    for (let i = 0; i < 9; i++) {
      const k = i / 8
      ctx.fillStyle = shade(look.hair, o.light, i % 2 ? 1.5 : 1)
      ctx.beginPath(); ctx.ellipse(px(k), py(k), h * (0.029 - 0.012 * k), h * 0.026, i % 2 ? 0.5 : -0.5, 0, Math.PI * 2); ctx.fill()
    }
    ctx.fillStyle = 'rgb(196,34,62)'
    ctx.beginPath(); ctx.ellipse(px(1), py(1.04), h * 0.020, h * 0.011, 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = 'rgb(255,250,236)'
    for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.arc(hx - h * (0.108 - 0.0085 * i), hy + h * (0.030 + 0.016 * Math.sin(i / 7 * Math.PI)), h * 0.0105, 0, Math.PI * 2); ctx.fill() }
    // the mangalsutra
    ctx.strokeStyle = 'rgb(30,22,26)'; ctx.lineWidth = h * 0.007
    ctx.beginPath(); ctx.moveTo(sx - h * 0.010, sy - h * 0.012); ctx.quadraticCurveTo(sx + h * 0.040, sy + h * 0.050, sx + h * 0.058, sy + h * 0.062); ctx.stroke()
    ctx.fillStyle = 'rgb(255,204,84)'
    ctx.beginPath(); ctx.arc(sx + h * 0.060, sy + h * 0.068, h * 0.011, 0, Math.PI * 2); ctx.fill()
  }
  profileHead(ctx, hx, hy, h * HEAD * 0.44, look, o)
  arm(ctx, look, o, h, sx - h * 0.008, sy + h * 0.035, sx * 0.6 + arms[0][0] * h, arms[0][1] * h, arms[0][2] * h, arms[0][3] * h, 1.1)
  if (o.chai) {
    const gx = arms[0][2] * h + h * 0.012
    const gy = arms[0][3] * h + h * 0.012
    ctx.fillStyle = 'rgba(240,250,255,0.55)'
    ctx.fillRect(gx - h * 0.019, gy - h * 0.058, h * 0.038, h * 0.058)
    ctx.fillStyle = 'rgb(192,122,66)'
    ctx.fillRect(gx - h * 0.015, gy - h * 0.043, h * 0.030, h * 0.040)
    for (let i = 0; i < 3; i++) {
      const u = (ck * 0.6 + i / 3) % 1
      ctx.fillStyle = `rgba(255,255,255,${0.45 * (1 - u)})`
      ctx.beginPath(); ctx.arc(gx + Math.sin(u * 6 + i) * h * 0.008, gy - h * (0.066 + u * 0.075), h * (0.005 + u * 0.009), 0, Math.PI * 2); ctx.fill()
    }
  }
  if (o.cones) iceCream(ctx, arms[1][2] * h + h * 0.010, arms[1][3] * h + h * 0.030, h * 0.150)
  if (o.cone) iceCream(ctx, arms[0][2] * h + h * 0.010, arms[0][3] * h + h * 0.030, h * 0.150 * o.cone)
  if (o.drink) coldCoffee(ctx, arms[0][2] * h + h * 0.012, arms[0][3] * h + h * 0.02, h * 0.115)
  else if (o.bowl && (o.bite || 0) > 0.05 && !o.wave) {
    ctx.fillStyle = 'rgb(236,170,84)'
    ctx.beginPath(); ctx.arc(arms[0][2] * h + h * 0.018, arms[0][3] * h - h * 0.014, h * 0.020, 0, Math.PI * 2); ctx.fill()
  } else if (o.popcorn && o.sip > 0.05) {
    drawPopcorn(ctx, arms[0][2] * h + h * 0.018, arms[0][3] * h - h * 0.012, h * 0.017, 5, (c) => shade(c, o.light))
  } else if (o.sip && !o.snack) {
    ctx.fillStyle = 'rgba(236,228,214,0.98)'
    ctx.fillRect(arms[0][2] * h - h * 0.004, arms[0][3] * h - h * 0.04, h * 0.036, h * 0.046)
  }
  ctx.restore()
}

/** A plate of masala puri from the side: flat puris, chutney, onion, a heap of sev. */
function masalaPlate (ctx, x, y, r) {
  ctx.fillStyle = 'rgb(252,252,248)'
  ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.24, 0, 0, Math.PI * 2); ctx.fill()
  for (const k of [-0.5, 0, 0.5]) {
    ctx.fillStyle = 'rgb(214,140,58)'; ctx.beginPath(); ctx.ellipse(x + k * r, y - r * 0.10, r * 0.30, r * 0.13, 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = 'rgb(255,212,84)'; ctx.beginPath(); ctx.ellipse(x + k * r, y - r * 0.24, r * 0.25, r * 0.16, 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = 'rgb(84,160,72)'; ctx.fillRect(x + k * r - r * 0.06, y - r * 0.40, r * 0.12, r * 0.07)
  }
}

/** Half a bun maska, or the round bun that goes with the malai. */
function breadInHand (ctx, x, y, h, kind) {
  const bun = kind === 'bun'
  if (!bun) {
    ctx.fillStyle = 'rgb(178,86,40)'
    ctx.beginPath(); ctx.ellipse(x, y, h * 0.044, h * 0.030, 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = 'rgb(214,122,64)'
    ctx.beginPath(); ctx.ellipse(x - h * 0.006, y - h * 0.010, h * 0.030, h * 0.014, 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = 'rgb(255,240,212)'      // dipped
    ctx.beginPath(); ctx.ellipse(x + h * 0.030, y + h * 0.006, h * 0.016, h * 0.019, 0, 0, Math.PI * 2); ctx.fill()
    return
  }
  ctx.fillStyle = bun ? 'rgb(206,128,58)' : 'rgb(232,184,118)'
  ctx.beginPath(); ctx.ellipse(x, y, h * 0.040, h * 0.022, 0, Math.PI, 0); ctx.fill()
  ctx.fillStyle = bun ? 'rgb(255,226,110)' : 'rgb(255,254,246)'
  ctx.fillRect(x - h * 0.040, y - h * 0.002, h * 0.080, h * (bun ? 0.010 : 0.017))
  ctx.fillStyle = 'rgb(224,166,96)'
  ctx.fillRect(x - h * 0.038, y + h * (bun ? 0.008 : 0.015), h * 0.076, h * 0.013)
}

/** A cone in its paper: swirl, chocolate, a nut or two. */
export function iceCream (ctx, x, y, s) {
  ctx.fillStyle = 'rgb(70,110,196)'
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - s * 0.21, y - s * 0.62); ctx.lineTo(x + s * 0.21, y - s * 0.62); ctx.closePath(); ctx.fill()
  ctx.fillStyle = 'rgb(222,168,100)'
  ctx.fillRect(x - s * 0.23, y - s * 0.68, s * 0.46, s * 0.10)
  for (const [dy, r, c] of [[0.74, 0.25, 'rgb(255,250,240)'], [0.88, 0.20, 'rgb(255,214,224)'], [1.00, 0.13, 'rgb(255,250,240)']]) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, y - s * dy, s * r, s * 0.11, 0, 0, Math.PI * 2); ctx.fill() }
  ctx.fillStyle = 'rgb(104,58,40)'
  ctx.beginPath(); ctx.ellipse(x, y - s * 1.05, s * 0.10, s * 0.07, 0, 0, Math.PI * 2); ctx.fill()
  for (const [dx, dy] of [[-0.10, 0.90], [0.09, 0.84], [0.02, 0.76]]) ctx.fillRect(x + s * dx, y - s * dy, s * 0.05, s * 0.05)
}

export function coldCoffee (ctx, x, y, s) {
  const w = s * 0.46
  ctx.strokeStyle = 'rgb(232,76,82)'
  ctx.lineWidth = s * 0.07
  ctx.beginPath(); ctx.moveTo(x + w * 0.05, y - s * 0.5); ctx.lineTo(x + w * 0.36, y - s * 1.32); ctx.stroke()
  const g = ctx.createLinearGradient(0, y - s, 0, y)
  g.addColorStop(0, 'rgb(222,184,142)'); g.addColorStop(0.5, 'rgb(182,128,84)'); g.addColorStop(1, 'rgb(134,84,52)')
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.moveTo(x - w * 0.5, y - s); ctx.lineTo(x + w * 0.5, y - s); ctx.lineTo(x + w * 0.36, y); ctx.lineTo(x - w * 0.36, y)
  ctx.closePath(); ctx.fill()
  ctx.fillStyle = 'rgb(255,246,230)'
  for (const [dx, r] of [[-0.28, 0.24], [0.26, 0.24], [0, 0.32]]) { ctx.beginPath(); ctx.arc(x + dx * w, y - s * 1.0, r * w, 0, Math.PI * 2); ctx.fill() }
  ctx.fillStyle = 'rgba(255,255,255,0.35)'
  ctx.fillRect(x - w * 0.34, y - s * 0.86, w * 0.12, s * 0.66)
}

function lerpArm (a, b, k) { return a.map((v, i) => lerp(v, b[i], k)) }

/**
 * From behind. (x, y) is the hip. `raise` 0..1 lifts both arms; `reach`
 * 0..1 puts only the right hand out, for the spark.
 */
export function drawPersonBack (ctx, o) {
  const { x, y, h, look } = o
  const ck = o.clock || 0
  const seated = !!o.seated
  const raise = o.raise || 0
  const reach = o.reach || 0
  const jump = raise * Math.abs(Math.sin(ck * 5.2)) * h * 0.02
  const sway = Math.sin(ck * 0.8) * h * 0.004
  const S = h * 0.098
  const sy = -h * 0.305 + Math.sin(ck * 1.7) * h * 0.003
  ctx.save()
  ctx.translate(x, y - jump)
  ctx.fillStyle = shade(look.leg, o.light)
  if (seated) {
    limb(ctx, -h * 0.05, -h * 0.02, -h * 0.16, h * 0.02, h * 0.06, h * 0.045)
    limb(ctx, h * 0.05, -h * 0.02, h * 0.16, h * 0.02, h * 0.06, h * 0.045)
  } else {
    limb(ctx, -h * 0.045, 0, -h * 0.052, h * 0.44, h * 0.054, h * 0.03)
    limb(ctx, h * 0.045, 0, h * 0.052, h * 0.44, h * 0.054, h * 0.03)
    if (look.shorts) for (const s of [-1, 1]) { ctx.fillStyle = shade(look.skin, o.light, 0.94); limb(ctx, s * h * 0.050, h * 0.30, s * h * 0.052, h * 0.44, h * 0.033, h * 0.024) }
    ctx.fillStyle = shade(look.shoe, o.light, 0.9)
    limb(ctx, -h * 0.066, h * 0.466, -h * 0.044, h * 0.466, h * 0.022, h * 0.022)
    limb(ctx, h * 0.044, h * 0.466, h * 0.066, h * 0.466, h * 0.022, h * 0.022)
  }
  for (const side of [-1, 1]) {
    const up = side > 0 ? Math.max(raise, reach * 0.62) : raise
    const wob = raise * Math.sin(ck * 6 + side) * 0.02
    arm(ctx, look, o, h, side * S * 0.92 + sway, sy + h * 0.03,
      side * h * lerp(seated ? 0.16 : 0.128, 0.175, up), h * lerp(-0.155, -0.40, up),
      side * h * (lerp(seated ? 0.13 : 0.125, 0.205, up) + wob), h * lerp(-0.012, -0.56, up), 0.92)
  }
  ctx.fillStyle = shade(look.skin, o.light, 0.85)
  limb(ctx, sway, sy, sway, sy - h * 0.06, h * 0.034, h * 0.032)
  ctx.fillStyle = shade(look.top, o.light)
  blob(ctx, [[-0.085 * h, 0.05 * h], [-0.078 * h, -0.1 * h], [-S * 1.12 + sway, sy + h * 0.09], [-S * 1.06 + sway, sy - h * 0.004], [sway, sy - h * 0.034],
    [S * 1.06 + sway, sy - h * 0.004], [S * 1.12 + sway, sy + h * 0.09], [0.078 * h, -0.1 * h], [0.085 * h, 0.05 * h]])
  ctx.fillStyle = 'rgba(8,6,22,0.16)'
  blob(ctx, [[sway + h * 0.03, sy], [S * 1.06 + sway, sy], [S * 1.1 + sway, sy + h * 0.09], [0.078 * h, -0.1 * h], [0.085 * h, 0.05 * h], [0.04 * h, 0.05 * h], [0.03 * h, -0.12 * h]])
  // the head: hair, ears, nape
  const r = h * HEAD * 0.44
  const cy = sy - h * 0.118
  ctx.fillStyle = shade(look.skin, o.light, 0.9)
  ctx.beginPath(); ctx.ellipse(sway - r * 0.93, cy + r * 0.12, r * 0.17, r * 0.26, 0, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.ellipse(sway + r * 0.93, cy + r * 0.12, r * 0.17, r * 0.26, 0, 0, Math.PI * 2); ctx.fill()
  const hair = (k = 1) => shade(look.hair, o.light, k)
  ctx.fillStyle = hair()
  const p = look.long || look.lady
    ? [[-0.1, -1.3], [-1.1, -0.9], [-1.15, 0.4], [-0.95, look.lady ? 0.9 : 1.9], [0, look.lady ? 1.2 : 2.1], [0.95, look.lady ? 0.9 : 1.9], [1.15, 0.4], [1.1, -0.9]]
    : look.style === 'short'
      ? [[-0.1, -1.24], [-1.02, -0.92], [-1.02, 0.1], [-0.66, 0.62], [0, 0.66], [0.66, 0.62], [1.02, 0.1], [1.02, -0.92]]
      : [[-0.1, -1.32], [-1.08, -0.95], [-1.08, 0.2], [-0.62, 1.0], [0, 0.9], [0.62, 1.0], [1.08, 0.2], [1.08, -0.95]]
  blob(ctx, p.map(([a, b]) => [sway + a * r, cy + b * r]))
  if (look.style === 'curly') {
    for (let i = 0; i < 26; i++) {
      const a = i * 2.399
      const d = Math.sqrt(i / 26)
      const [px, py] = [sway + Math.cos(a) * d * r * 1.04, cy + Math.sin(a) * d * r * 1.08 - r * 0.18]
      ctx.fillStyle = hair(i % 3 ? 1 : 1.5)
      ctx.beginPath(); ctx.arc(px, py, r * 0.24, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = hair(2.2); ctx.lineWidth = r * 0.045
      ctx.beginPath(); ctx.arc(px, py, r * 0.13, a, a + 3.6); ctx.stroke()
    }
  }
  if (look.style === 'silky') {
    ctx.lineCap = 'round'
    for (let i = 0; i < 11; i++) {
      const k = i / 5 - 1
      const wave = (o.wind || 0) * Math.sin(ck * 9 + i * 1.1)
      ctx.strokeStyle = hair(i % 3 ? 1 : 2.2)
      ctx.lineWidth = r * (i % 3 ? 0.18 : 0.07)
      ctx.beginPath(); ctx.moveTo(sway + k * r * 0.35, cy - r * 1.24)
      ctx.quadraticCurveTo(sway + k * r * 1.10, cy - r * (0.5 + (o.wind || 0) * 0.6), sway + r * (k * (0.95 + (o.wind || 0) * 0.45) + 0.22 * wave), cy + r * (0.72 - (o.wind || 0) * (0.75 - 0.25 * wave))); ctx.stroke()
    }
  }
  if (look.lady) {                        // the plait again
    for (let i = 0; i < 9; i++) { ctx.fillStyle = hair(i % 2 ? 1.5 : 1); ctx.beginPath(); ctx.ellipse(sway + Math.sin(ck * 1.4 + i * 0.4) * h * 0.003 * i, cy + h * (0.065 + i * 0.036), h * (0.027 - 0.0012 * i), h * 0.025, i % 2 ? 0.5 : -0.5, 0, Math.PI * 2); ctx.fill() }
  }
  if (look.hoodie) {
    ctx.fillStyle = shade(look.top, o.light, 0.74)
    blob(ctx, [[-h * 0.072, sy - h * 0.012], [-h * 0.050, sy + h * 0.050], [0, sy + h * 0.082], [h * 0.050, sy + h * 0.050], [h * 0.072, sy - h * 0.012], [0, sy + h * 0.004]].map(([a, b]) => [a + sway, b]))
  }
  if (look.back) print(ctx, {}, look.back, sway, sy + h * 0.085, h * 0.045, 'rgb(250,250,252)')
  // The city is in front of them, so its light lies along their outline.
  if (o.rim) {
    ctx.strokeStyle = o.rimColor || `rgba(255,206,140,${0.75 * o.rim})`
    ctx.lineWidth = Math.max(1.2, h * 0.008)
    ctx.lineCap = 'round'
    ctx.beginPath(); ctx.arc(sway, cy, r * 1.06, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(sway - S * 1.12, sy + h * 0.05); ctx.quadraticCurveTo(sway - S * 1.05, sy - h * 0.012, sway - h * 0.036, sy - h * 0.026)
    ctx.moveTo(sway + S * 1.12, sy + h * 0.05); ctx.quadraticCurveTo(sway + S * 1.05, sy - h * 0.012, sway + h * 0.036, sy - h * 0.026)
    ctx.stroke()
  }
  ctx.restore()
}

/** Asleep on his back, head to the left. (x, y) is the back of his head. */
export function drawSleeper (ctx, o) {
  const { x, y, h, look } = o
  const r = h * HEAD * 0.44
  ctx.save()
  ctx.translate(x, y - r * 0.95)
  ctx.rotate(-Math.PI / 2 + 0.12)
  profileHead(ctx, 0, 0, r, look, { ...o, asleep: true, smile: 0.2 })
  ctx.restore()
  // the blanket, breathing
  const b = Math.sin((o.clock || 0) * 1.3) * h * 0.007
  ctx.fillStyle = shade(o.blanket || [78, 92, 140], o.light)
  blob(ctx, [[x + h * 0.07, y + h * 0.02], [x + h * 0.08, y - h * 0.10], [x + h * 0.26, y - h * 0.155 - b], [x + h * 0.5, y - h * 0.11],
    [x + h * 0.72, y - h * 0.10], [x + h * 0.86, y - h * 0.14], [x + h * 0.95, y - h * 0.02], [x + h * 0.93, y + h * 0.05], [x + h * 0.4, y + h * 0.045]])
}
