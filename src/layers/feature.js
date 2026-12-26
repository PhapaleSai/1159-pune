// What is on the television on the night of the 30th.
//
// ORIGINAL WORK ONLY. He fell asleep in front of a big superhero picture,
// and the film he was watching is named on the ticket beside him as plain
// text. Nothing here is drawn from that film: no poster, no artwork, no
// costume, no logo, no character. This is a shot in the GENRE -- a ruined
// skyline, a figure in the air above it, lightning -- invented for
// this film, the way a background painter invents a city.
//
// The MOOD is cut to the picture he fell asleep to: green, fogbound,
// backlit, with a hooded figure hanging in the air over a broken city. A mood is a look and not a property -- lighting, palette
// and staging are nobody's to own -- but the thing standing in it is
// invented here, and no mark, badge, crest, mask, costume detail or
// piece of lettering is taken from that film or any other.
//
// What it replaced was eighteen white bars crawling up a green rectangle,
// which read as a text document on a wall rather than as a film.
import { seededAt } from '../core/rand.js'

const clamp01 = (x) => Math.max(0, Math.min(1, x))

/**
 * The lightning beat. Returns 0..1.
 *
 * Most of the time it is zero. A screen that strobes without pause is a
 * fault, not drama: the flashes have to be rare enough that you wait for
 * them.
 */
export function flashAt (clock) {
  const PERIOD = 3.7
  const q = (clock % PERIOD) / PERIOD
  if (q > 0.14) return 0
  const n = q / 0.14
  // a hard strike, then a double tail -- lightning never fades evenly
  return clamp01(Math.pow(1 - n, 2.2) * (0.72 + 0.28 * Math.cos(n * Math.PI * 3)))
}

const mod1 = (v) => v - Math.floor(v)

/** Where the figure hangs, as a share of its own height off centre. */
export function hoverAt (clock) {
  return Math.sin(clock * 1.1) * 0.035
}

/**
 * The figure, in the AIR. What says "flying" is all in the outline: arms out,
 * one knee drawn up, toes pointing at a ground that is nowhere near them, and
 * a cloak streaming off to one side. An invented silhouette: a hood with
 * nothing in it. No mask, mark or costume belonging to anybody.
 */
function drawFlyer (ctx, { x, y, fh, ck, flash }) {
  const S = (v) => v * fh
  const wave = (k) => Math.sin(ck * 2.6 + k) * 0.035
  ctx.save()
  ctx.translate(x, y + S(hoverAt(ck)))
  ctx.rotate(0.05 + Math.sin(ck * 0.8) * 0.025)

  // the light behind it
  const g = ctx.createRadialGradient(0, -S(0.12), 0, 0, -S(0.12), S(0.85))
  g.addColorStop(0, `rgba(196,240,150,${0.55 + flash * 0.35})`)
  g.addColorStop(0.4, `rgba(120,186,96,${0.22 + flash * 0.2})`)
  g.addColorStop(1, 'rgba(60,110,60,0)')
  ctx.fillStyle = g
  ctx.fillRect(-S(0.85), -S(0.97), S(1.7), S(1.7))

  // the cloak, streaming
  ctx.fillStyle = 'rgb(20,48,32)'
  ctx.beginPath()
  ctx.moveTo(-S(0.12), -S(0.27))
  ctx.bezierCurveTo(-S(0.36), -S(0.22 + wave(0)), -S(0.52), S(0.02 + wave(1)), -S(0.80), -S(0.04 + wave(2)))
  ctx.quadraticCurveTo(-S(0.66), S(0.10 + wave(3)), -S(0.74), S(0.20 + wave(4)))
  ctx.quadraticCurveTo(-S(0.54), S(0.20), -S(0.52), S(0.36 + wave(5)))
  ctx.quadraticCurveTo(-S(0.34), S(0.26), -S(0.22), S(0.44 + wave(6)))
  ctx.quadraticCurveTo(-S(0.02), S(0.20), S(0.10), S(0.10))
  ctx.lineTo(S(0.13), -S(0.27))
  ctx.closePath(); ctx.fill()
  ctx.strokeStyle = 'rgba(70,120,76,0.55)'
  ctx.lineWidth = Math.max(1, S(0.008))
  for (const [ex, ey, k] of [[-0.62, 0.05, 1], [-0.46, 0.22, 3], [-0.24, 0.32, 5]]) {
    ctx.beginPath(); ctx.moveTo(-S(0.08), -S(0.22)); ctx.quadraticCurveTo(-S(0.24), S(0.02), S(ex), S(ey + wave(k))); ctx.stroke()
  }

  const limb = (pts, w0) => {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'
    ctx.lineWidth = S(w0)
    ctx.beginPath()
    pts.forEach(([a, b], i) => (i ? ctx.lineTo(S(a), S(b)) : ctx.moveTo(S(a), S(b))))
    ctx.stroke()
  }
  ctx.strokeStyle = 'rgb(12,24,18)'
  limb([[-0.045, 0.08], [-0.07, 0.30], [-0.10, 0.50], [-0.085, 0.565]], 0.075)   // trailing leg, toe down
  limb([[0.045, 0.08], [0.115, 0.24], [0.040, 0.40], [0.065, 0.46]], 0.075)      // the drawn-up knee
  limb([[-0.13, -0.23], [-0.29, -0.13], [-0.43, -0.23 + wave(2)]], 0.060)        // arms, wide
  limb([[0.13, -0.23], [0.29, -0.13], [0.43, -0.23 + wave(5)]], 0.060)
  ctx.fillStyle = 'rgb(16,32,22)'
  ctx.beginPath()
  ctx.moveTo(-S(0.17), -S(0.25)); ctx.quadraticCurveTo(0, -S(0.31), S(0.17), -S(0.25))
  ctx.lineTo(S(0.085), S(0.02)); ctx.lineTo(S(0.115), S(0.18)); ctx.lineTo(0, S(0.13)); ctx.lineTo(-S(0.115), S(0.18)); ctx.lineTo(-S(0.085), S(0.02))
  ctx.closePath(); ctx.fill()

  // the hood, and the dark inside it
  ctx.fillStyle = 'rgb(24,56,36)'
  ctx.beginPath()
  ctx.moveTo(-S(0.13), -S(0.24))
  ctx.quadraticCurveTo(-S(0.13), -S(0.47), 0, -S(0.50))
  ctx.quadraticCurveTo(S(0.13), -S(0.47), S(0.13), -S(0.24))
  ctx.quadraticCurveTo(0, -S(0.19), -S(0.13), -S(0.24))
  ctx.closePath(); ctx.fill()
  ctx.fillStyle = 'rgb(3,8,5)'
  ctx.beginPath(); ctx.ellipse(0, -S(0.355), S(0.062), S(0.085), 0, 0, Math.PI * 2); ctx.fill()

  // the storm catching its edge
  ctx.strokeStyle = `rgba(176,214,142,${(0.40 + flash * 0.6).toFixed(3)})`
  ctx.lineWidth = Math.max(1, S(0.012))
  ctx.beginPath()
  ctx.moveTo(S(0.17), -S(0.25)); ctx.quadraticCurveTo(S(0.13), -S(0.28), S(0.13), -S(0.30))
  ctx.quadraticCurveTo(S(0.12), -S(0.47), 0, -S(0.50))
  ctx.stroke()

  // what it is holding up the sky with
  ctx.globalCompositeOperation = 'lighter'
  for (const [side, k] of [[-1, 2], [1, 5]]) {
    const hx = S(0.45) * side
    const hy = S(-0.25 + wave(k))
    const r = S(0.17 + 0.02 * Math.sin(ck * 9 + k) + flash * 0.08)
    const o = ctx.createRadialGradient(hx, hy, 0, hx, hy, r)
    o.addColorStop(0, 'rgba(236,255,206,0.95)'); o.addColorStop(0.25, 'rgba(150,240,110,0.6)'); o.addColorStop(1, 'rgba(90,200,80,0)')
    ctx.fillStyle = o
    ctx.fillRect(hx - r, hy - r, r * 2, r * 2)
  }
  ctx.restore()
}

export function drawFeatureInto (ctx, rect, env) {
  const { x, y, w, h } = rect
  const ck = env.clock || 0
  const flash = env.reduced ? 0.12 : flashAt(ck)

  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()

  // --- the fog, lit from behind ---
  //
  // Everything in this shot is a value against that glow. A backlit fog
  // is the cheapest way to make a flat drawing read as deep: the figure
  // does not need modelling, it only needs to be darker than the air.
  const bg = ctx.createLinearGradient(x, y, x, y + h)
  bg.addColorStop(0, 'rgb(26,58,44)')
  bg.addColorStop(0.45, 'rgb(58,104,62)')
  bg.addColorStop(1, 'rgb(30,56,36)')
  ctx.fillStyle = bg
  ctx.fillRect(x, y, w, h)

  const gx = x + w * 0.50
  const gy = y + h * 0.46
  const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, w * 0.52)
  glow.addColorStop(0, `rgba(150,196,112,${0.40 + flash * 0.45})`)
  glow.addColorStop(0.45, `rgba(96,142,76,${0.20 + flash * 0.25})`)
  glow.addColorStop(1, 'rgba(40,70,40,0)')
  ctx.fillStyle = glow
  ctx.fillRect(x, y, w, h)

  // banks of smoke rolling across it
  for (let i = 0; i < 7; i++) {
    const r = seededAt(i, 713)
    const cx = x + w * (r * 1.2 - 0.1) + (env.reduced ? 0 : Math.sin(ck * 0.26 + i) * w * 0.05)
    const cy = y + h * (0.22 + seededAt(i, 914) * 0.62)
    const rr = w * (0.16 + seededAt(i, 115) * 0.22)
    const g2 = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr)
    g2.addColorStop(0, `rgba(122,166,96,${0.11 + flash * 0.10})`)
    g2.addColorStop(1, 'rgba(90,130,76,0)')
    ctx.fillStyle = g2
    ctx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2)
  }

  // --- the city under it, burning ---
  for (let i = 0; i < 15; i++) {
    const bw = w * 0.082
    const bx = x + w * (i / 15) - w * 0.01
    const middle = Math.abs(i / 14 - 0.5) * 2
    const bh = h * (0.08 + middle * 0.12 + seededAt(i, 731) * 0.10)
    ctx.fillStyle = 'rgb(9,17,13)'
    ctx.beginPath()
    ctx.moveTo(bx, y + h); ctx.lineTo(bx, y + h - bh)
    ctx.lineTo(bx + bw * 0.45, y + h - bh * (0.80 + seededAt(i, 732) * 0.35))   // broken tops
    ctx.lineTo(bx + bw, y + h - bh * 0.9); ctx.lineTo(bx + bw, y + h)
    ctx.closePath(); ctx.fill()
    if (i % 3 === 1) {
      ctx.fillStyle = `rgba(255,156,70,${0.55 + 0.3 * Math.sin(ck * 5 + i)})`
      ctx.fillRect(bx + bw * 0.3, y + h - bh * 0.55, bw * 0.16, h * 0.018)
    }
  }

  drawFlyer(ctx, { x: x + w * 0.5, y: y + h * 0.40, fh: h * 0.60, ck, flash })

  // rubble hanging in the air around it: nothing down there weighs anything
  for (let i = 0; i < 16; i++) {
    const rx = x + w * (0.08 + seededAt(i, 741) * 0.84)
    const ry = y + h * (0.88 - mod1(seededAt(i, 742) + ck * 0.05) * 0.75)
    const rr = h * (0.006 + seededAt(i, 743) * 0.013)
    ctx.fillStyle = 'rgba(14,24,16,0.9)'
    ctx.save()
    ctx.translate(rx, ry)
    ctx.rotate(ck * 0.7 + i)
    ctx.fillRect(-rr, -rr * 0.7, rr * 2, rr * 1.4)
    ctx.restore()
  }

  // --- the title, as plain text and nothing else ---
  const label = 'DOOMSDAY'
  ctx.fillStyle = `rgba(214,236,196,${0.80 + flash * 0.20})`
  ctx.font = `600 ${Math.round(h * 0.060)}px Georgia, 'Times New Roman', serif`
  ctx.textAlign = 'start'
  ctx.textBaseline = 'alphabetic'
  // Measure it before placing it: at the old size it ran off the right
  // of the set and read as "DOOM SI".
  const track = h * 0.020
  const widthOf = (str) => [...str].reduce(
    (a, c2) => a + track + (ctx.measureText ? ctx.measureText(c2).width : h * 0.034), -track)
  let tx = x + w * 0.5 - widthOf(label) * 0.5
  for (const chmm of label) {
    ctx.fillText(chmm, tx, y + h * 0.955)
    tx += track + (ctx.measureText ? ctx.measureText(chmm).width : h * 0.034)
  }
  ctx.textAlign = 'start'

  // --- the scan lines, because it is a television ---
  ctx.fillStyle = 'rgba(0,0,0,0.13)'
  for (let yy = y; yy < y + h; yy += Math.max(2, h * 0.030)) {
    ctx.fillRect(x, yy, w, Math.max(1, h * 0.011))
  }

  ctx.restore()
}
