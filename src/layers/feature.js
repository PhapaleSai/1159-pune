// What is on the television on the night of the 30th.
//
// ORIGINAL WORK ONLY. He fell asleep in front of a big superhero picture,
// and the film he was watching is named on the ticket beside him as plain
// text. Nothing here is drawn from that film: no poster, no artwork, no
// costume, no logo, no character. This is a shot in the GENRE -- a ruined
// skyline, a figure standing in the wreckage, lightning -- invented for
// this film, the way a background painter invents a city.
//
// The MOOD is cut to the picture he fell asleep to: green, fogbound,
// backlit, with a hooded armoured figure walking towards camera out of
// the smoke. A mood is a look and not a property -- lighting, palette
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
  bg.addColorStop(0, 'rgb(14,26,16)')
  bg.addColorStop(0.45, 'rgb(28,52,30)')
  bg.addColorStop(1, 'rgb(10,18,12)')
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

  // --- the figure, walking out of it ---
  //
  // Hooded and armoured, and almost entirely a value: a dark mass with
  // the fog's light caught along one edge. The hood is the silhouette
  // that does the work -- a peak above the head, falling wider than the
  // shoulders.
  const fx = x + w * 0.50
  const base = y + h * 0.96
  const fh = h * 0.80
  const sway = env.reduced ? 0 : Math.sin(ck * 1.15) * w * 0.004
  const headR = fh * 0.095
  const headY = base - fh * 0.845

  ctx.fillStyle = 'rgba(8,14,10,0.95)'
  // the cloak: wide at the floor, narrowing to the shoulders
  ctx.beginPath()
  // The hem stops short of the floor so the legs show under it. Taken
  // all the way down it was a bell, and a bell with a hood on it is a
  // monk, not somebody walking towards you in armour.
  ctx.moveTo(fx - fh * 0.235 + sway, base - fh * 0.085)
  ctx.quadraticCurveTo(fx - fh * 0.195 + sway, base - fh * 0.44, fx - fh * 0.150 + sway, base - fh * 0.70)
  ctx.lineTo(fx + fh * 0.150 + sway, base - fh * 0.70)
  ctx.quadraticCurveTo(fx + fh * 0.195 + sway, base - fh * 0.44, fx + fh * 0.235 + sway, base - fh * 0.085)
  ctx.closePath()
  ctx.fill()

  // the legs, stepping -- he is WALKING towards you, not standing
  const stride = env.reduced ? 0 : Math.sin(ck * 1.9) * fh * 0.040
  ctx.fillStyle = 'rgba(5,10,7,0.98)'
  ctx.fillRect(fx - fh * 0.125 + sway + stride, base - fh * 0.34, fh * 0.080, fh * 0.34)
  ctx.fillRect(fx + fh * 0.045 + sway - stride, base - fh * 0.34, fh * 0.080, fh * 0.34)
  // the boots
  ctx.fillRect(fx - fh * 0.138 + sway + stride, base - fh * 0.048, fh * 0.106, fh * 0.048)
  ctx.fillRect(fx + fh * 0.032 + sway - stride, base - fh * 0.048, fh * 0.106, fh * 0.048)
  ctx.fillStyle = 'rgba(8,14,10,0.95)'

  // the shoulders, squared off by armour
  ctx.beginPath()
  ctx.moveTo(fx - fh * 0.255 + sway, base - fh * 0.640)
  ctx.quadraticCurveTo(fx - fh * 0.250 + sway, base - fh * 0.745, fx - fh * 0.150 + sway, base - fh * 0.755)
  ctx.lineTo(fx + fh * 0.150 + sway, base - fh * 0.755)
  ctx.quadraticCurveTo(fx + fh * 0.250 + sway, base - fh * 0.745, fx + fh * 0.255 + sway, base - fh * 0.640)
  ctx.closePath()
  ctx.fill()

  // the hood: a peak above the head, falling wider than the shoulders,
  // and nothing inside it
  ctx.beginPath()
  ctx.moveTo(fx - fh * 0.155 + sway, base - fh * 0.700)
  ctx.quadraticCurveTo(fx - fh * 0.150 + sway, headY - headR * 1.5, fx + sway, headY - headR * 1.75)
  ctx.quadraticCurveTo(fx + fh * 0.150 + sway, headY - headR * 1.5, fx + fh * 0.155 + sway, base - fh * 0.700)
  ctx.closePath()
  ctx.fill()
  // the dark under the hood, which is the only "face" there is
  ctx.fillStyle = 'rgba(2,5,3,0.98)'
  ctx.beginPath()
  ctx.ellipse(fx + sway, headY, headR * 0.78, headR * 1.05, 0, 0, Math.PI * 2)
  ctx.fill()

  // the light the fog puts on his near edge
  ctx.strokeStyle = `rgba(176,214,142,${0.30 + flash * 0.40})`
  ctx.lineWidth = Math.max(1, fh * 0.012)
  ctx.beginPath()
  ctx.moveTo(fx - fh * 0.150 + sway, base - fh * 0.690)
  ctx.quadraticCurveTo(fx - fh * 0.146 + sway, headY - headR * 1.4, fx - fh * 0.01 + sway, headY - headR * 1.72)
  ctx.stroke()
  ctx.beginPath()
  // down the near edge of the cloak. This followed the OLD wide hem and
  // hung in the air beside him.
  ctx.beginPath()
  ctx.moveTo(fx - fh * 0.245 + sway, base - fh * 0.645)
  ctx.quadraticCurveTo(fx - fh * 0.190 + sway, base - fh * 0.44, fx - fh * 0.230 + sway, base - fh * 0.095)
  ctx.stroke()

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
    ctx.fillText(chmm, tx, y + h * 0.90)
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
