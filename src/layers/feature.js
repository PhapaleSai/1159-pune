// What is on the television on the night of the 30th.
//
// ORIGINAL WORK ONLY. He fell asleep in front of a big superhero picture,
// and the film he was watching is named on the ticket beside him as plain
// text. Nothing here is drawn from that film: no poster, no artwork, no
// costume, no logo, no character. This is a shot in the GENRE -- a ruined
// skyline, a figure standing in the wreckage, lightning -- invented for
// this film, the way a background painter invents a city.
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
  const ck = Number.isFinite(env.clock) ? env.clock : 0
  const flash = env.reduced ? 0.18 : flashAt(ck)
  const drift = env.reduced ? 0 : ck

  ctx.save()
  ctx.beginPath()
  ctx.rect(x, y, w, h)
  ctx.clip()

  // --- sky: a storm, lit from behind ---
  const sky = ctx.createLinearGradient(x, y, x, y + h)
  sky.addColorStop(0, 'rgb(9,12,24)')
  sky.addColorStop(0.55, 'rgb(20,26,44)')
  sky.addColorStop(1, 'rgb(34,30,40)')
  ctx.fillStyle = sky
  ctx.fillRect(x, y, w, h)

  // a cold break in the cloud, behind where he stands
  const breakX = x + w * 0.56
  const breakY = y + h * 0.40
  const br = ctx.createRadialGradient(breakX, breakY, 0, breakX, breakY, w * 0.42)
  br.addColorStop(0, `rgba(126,186,214,${0.30 + flash * 0.45})`)
  br.addColorStop(0.5, `rgba(72,110,150,${0.12 + flash * 0.22})`)
  br.addColorStop(1, 'rgba(60,96,140,0)')
  ctx.fillStyle = br
  ctx.fillRect(x, y, w, h)

  // --- the city, broken ---
  // Far towers first, then near ones over them, so the depth reads.
  for (const band of [{ d: 0.78, base: 0.74, hi: 0.26, n: 11 }, { d: 0.40, base: 0.84, hi: 0.40, n: 7 }]) {
    ctx.fillStyle = `rgba(${10 + band.d * 14},${12 + band.d * 16},${22 + band.d * 20},1)`
    ctx.beginPath()
    ctx.moveTo(x, y + h)
    for (let i = 0; i < band.n; i++) {
      const u = i / (band.n - 1)
      const tx = x + u * w
      const tw = w / band.n
      // some of them snapped off part way up
      const broken = seededAt(i, band.d * 100 + 3) > 0.55
      const th = h * band.hi * (0.35 + seededAt(i, band.d * 100 + 7) * 0.65) * (broken ? 0.55 : 1)
      const top = y + h * band.base - th
      ctx.lineTo(tx, top)
      if (broken) {
        // a jagged break instead of a roof
        ctx.lineTo(tx + tw * 0.3, top + th * 0.22)
        ctx.lineTo(tx + tw * 0.62, top - th * 0.14)
        ctx.lineTo(tx + tw, top + th * 0.3)
      } else {
        ctx.lineTo(tx + tw, top)
      }
      ctx.lineTo(tx + tw, y + h)
    }
    ctx.lineTo(x + w, y + h)
    ctx.closePath()
    ctx.fill()
  }

  // --- the figure ---
  // Invented. A tall silhouette on a rise of rubble, cape pulling in the
  // wind, rim-lit from the break in the cloud behind.
  const fx = x + w * 0.56
  const fg = y + h * 0.86
  const fh = h * 0.42
  const sway = env.reduced ? 0 : Math.sin(drift * 0.9) * fh * 0.012

  // the rubble he is standing on
  ctx.fillStyle = 'rgba(16,16,26,1)'
  ctx.beginPath()
  ctx.moveTo(fx - w * 0.17, fg + h * 0.02)
  ctx.lineTo(fx - w * 0.07, fg - h * 0.035)
  ctx.lineTo(fx + w * 0.02, fg - h * 0.012)
  ctx.lineTo(fx + w * 0.13, fg - h * 0.05)
  ctx.lineTo(fx + w * 0.20, fg + h * 0.02)
  ctx.closePath()
  ctx.fill()

  const bodyW = fh * 0.21
  const headR = fh * 0.105
  const hy = fg - fh * 0.035 - fh + headR

  // the cape, streaming to the left
  ctx.fillStyle = 'rgba(12,12,20,1)'
  ctx.beginPath()
  ctx.moveTo(fx - bodyW * 0.1, hy + headR * 1.5)
  ctx.quadraticCurveTo(
    fx - bodyW * 2.4 + sway * 6, hy + fh * 0.42,
    fx - bodyW * 1.5 + sway * 4, fg - fh * 0.045)
  ctx.lineTo(fx + bodyW * 0.2, fg - fh * 0.045)
  ctx.closePath()
  ctx.fill()

  // legs, planted apart
  ctx.fillStyle = 'rgba(10,10,17,1)'
  ctx.beginPath()
  ctx.moveTo(fx - bodyW * 0.55, fg - fh * 0.04)
  ctx.lineTo(fx - bodyW * 0.18, fg - fh * 0.45)
  ctx.lineTo(fx + bodyW * 0.22, fg - fh * 0.45)
  ctx.lineTo(fx + bodyW * 0.62, fg - fh * 0.04)
  ctx.lineTo(fx + bodyW * 0.22, fg - fh * 0.04)
  ctx.lineTo(fx + bodyW * 0.02, fg - fh * 0.26)
  ctx.lineTo(fx - bodyW * 0.18, fg - fh * 0.04)
  ctx.closePath()
  ctx.fill()

  // torso and shoulders
  ctx.beginPath()
  ctx.moveTo(fx - bodyW * 0.62, hy + headR * 1.25)
  ctx.quadraticCurveTo(fx, hy + headR * 0.75, fx + bodyW * 0.62, hy + headR * 1.25)
  ctx.lineTo(fx + bodyW * 0.42, fg - fh * 0.42)
  ctx.lineTo(fx - bodyW * 0.42, fg - fh * 0.42)
  ctx.closePath()
  ctx.fill()

  // arms, hanging, fists closed
  for (const side of [-1, 1]) {
    ctx.beginPath()
    ctx.moveTo(fx + side * bodyW * 0.5, hy + headR * 1.35)
    ctx.lineTo(fx + side * bodyW * 0.88, hy + fh * 0.30)
    ctx.lineTo(fx + side * bodyW * 0.56, hy + fh * 0.32)
    ctx.lineTo(fx + side * bodyW * 0.3, hy + headR * 1.6)
    ctx.closePath()
    ctx.fill()
  }

  // head
  ctx.beginPath()
  ctx.arc(fx, hy, headR, 0, Math.PI * 2)
  ctx.fill()

  // rim light down his left edge, from the break behind him
  ctx.save()
  ctx.globalAlpha = 0.5 + flash * 0.5
  ctx.strokeStyle = 'rgba(150,200,228,0.85)'
  ctx.lineWidth = Math.max(0.8, fh * 0.018)
  ctx.beginPath()
  ctx.arc(fx, hy, headR, Math.PI * 0.15, Math.PI * 0.85)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(fx + bodyW * 0.6, hy + headR * 1.3)
  ctx.lineTo(fx + bodyW * 0.42, fg - fh * 0.42)
  ctx.stroke()
  ctx.restore()

  // --- dust and embers coming up through it ---
  for (let i = 0; i < 16; i++) {
    const sp = 0.35 + seededAt(i, 61) * 0.9
    const u = ((drift * 0.06 * sp + seededAt(i, 62)) % 1)
    const px = x + seededAt(i, 63) * w
    const py = y + h * 0.95 - u * h * 0.8
    const r = Math.max(0.6, h * 0.008 * (0.4 + seededAt(i, 64)))
    ctx.fillStyle = `rgba(226,170,110,${(1 - u) * 0.5})`
    ctx.beginPath()
    ctx.arc(px, py, r, 0, Math.PI * 2)
    ctx.fill()
  }

  // --- the strike ---
  if (flash > 0.02) {
    ctx.fillStyle = `rgba(238,244,255,${flash * 0.62})`
    ctx.fillRect(x, y, w, h)
  }

  // --- the title, as plain text ---
  // The name of the picture he fell asleep to, set in this film's own
  // type. A title is a fact about what is playing; the artwork is not
  // ours, and none of it is here.
  ctx.save()
  ctx.globalAlpha = 0.5 + flash * 0.3
  ctx.fillStyle = 'rgba(226,232,244,0.92)'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const fs = Math.max(5, h * 0.085)
  ctx.font = `${Math.round(fs)}px 'EB Garamond', Georgia, serif`
  const title = 'DOOMSDAY'
  let tx = x + w * 0.5 - (title.length - 1) * fs * 0.26
  for (const chx of title) {
    ctx.fillText(chx, tx, y + h * 0.90)
    tx += fs * 0.52
  }
  ctx.restore()

  // scanlines and the glass, so it is a television and not a window
  ctx.fillStyle = 'rgba(0,0,0,0.16)'
  for (let ly = y; ly < y + h; ly += Math.max(2, h * 0.022)) {
    ctx.fillRect(x, ly, w, Math.max(0.7, h * 0.006))
  }

  ctx.restore()
}
