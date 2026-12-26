/**
 * "Wishing Happy New Year, Sai & family ❤️"
 *
 * The reason the whole film exists, so it is set as TYPE: large, crisp, on a
 * sky dimmed to carry it, drawn after everything else and outside the camera
 * so nothing crops it or fogs it. The sparks fly in and become the letters,
 * and then they get out of the way of them.
 */
import { clamp01, lerp } from '../core/ease.js'
import { seededAt } from '../core/rand.js'
import { barHeight } from './frame.js'
import { hillLayout } from './hilltop.js'
import { drawSkyBursts } from './finaleLayer.js'
import { FINAL_YEAR } from '../text.js'

const HAND = "'Caveat', 'Segoe Script', cursive"
const FONT = "'EB Garamond', Georgia, 'Times New Roman', serif"

const TAIL = '& family 🤗❤️'
const RIBBON_END = 0.62                     // of the size: the ribbon's end, and a breath

const FLOATING = ['🎉', '💖', '🥳', '🎊', '✨', '🎆', '🎁', '💛', '🎈']

/** On a phone the big line breaks in two, so it can be twice the size. */
export function greetingLines (w, h, name = '') {
  const big = h > w ? ['Happy 🎉', 'New Year'] : ['🎉 Happy New Year 🎊']
  return [
    { text: name ? 'Wishing ❤️' : 'Wishing you a very ❤️', role: 'small' },
    ...big.map(text => ({ text, role: 'big' })),
    name
      ? { text: `${name} ${TAIL}`, role: 'name', name }
      : { text: 'to you and your family 🤗❤️', role: 'small' },
    ...(h > w ? [{ text: `✨ ${FINAL_YEAR} ✨`, role: 'year' }] : [])
  ]
}

/** Sizes and baselines, fitted by measuring. All in canvas pixels. */
export function greetingLayout (ctx, w, h, name) {
  const lines = greetingLines(w, h, name)
  const top = barHeight(w, h) + h * 0.035
  const { boy, H } = hillLayout(w, h)
  const room = boy.y - H * 0.62 - top      // clear of his raised hands
  const named = !!name
  const widest = (role) => {
    ctx.font = `100px ${role === 'name' ? HAND : FONT}`
    return Math.max(...lines.filter(l => l.role === role).map(l => ctx.measureText(l.text).width + (role === 'name' ? RIBBON_END * 100 : 0))) / 100
  }
  let big = w * 0.90 / widest('big')
  let small = Math.min(w * 0.84 / widest('small'), big * (named && w > h ? 0.36 : 0.46))
  let nameSize = named ? Math.min(small * 1.75, w * 0.84 / widest('name')) : 0
  const heights = { big: () => big * 1.0, small: () => small * 1.45, year: () => small * 1.1, name: () => nameSize * 1.35 }
  const total = () => lines.reduce((a, l) => a + heights[l.role](), 0)
  const k = Math.min(1, room / total())
  big *= k
  small *= k
  nameSize *= k
  let y = top + Math.max(0, (room - total()) * 0.5)
  return lines.map(l => {
    const lh = heights[l.role]()
    const size = l.role === 'big' ? big : l.role === 'small' ? small : l.role === 'name' ? nameSize : small * 0.72
    y += lh
    return { ...l, size, x: w / 2, y: y - lh * 0.28 }
  })
}

/** When each line is lit, over the burst's 0..1. */
export const lineAt = (i, p) => clamp01((p - 0.28 - i * 0.10) / 0.16)

let cache = null

function paint (c, l) {
  c.textAlign = 'center'
  c.textBaseline = 'alphabetic'
  c.lineJoin = 'round'
  c.font = `${l.size}px ${l.role === 'name' ? HAND : FONT}`
  if (l.role === 'name') return paintName(c, l)
  let fill = 'rgb(255,250,238)'
  if (l.role === 'big') {
    fill = c.createLinearGradient(0, l.y - l.size * 0.75, 0, l.y + l.size * 0.1)
    fill.addColorStop(0, 'rgb(255,250,222)')
    fill.addColorStop(0.55, 'rgb(255,214,112)')
    fill.addColorStop(1, 'rgb(255,168,64)')
  } else if (l.role === 'year') fill = 'rgb(255,214,130)'
  // a dark edge, then the letter: readable over any firework behind it
  c.strokeStyle = 'rgba(20,12,34,0.85)'
  c.lineWidth = l.size * 0.09
  c.strokeText(l.text, l.x, l.y)
  c.strokeStyle = fill
  c.lineWidth = l.size * (l.role === 'big' ? 0.028 : 0.018)   // a little weight
  c.strokeText(l.text, l.x, l.y)
  c.fillStyle = fill
  c.fillText(l.text, l.x, l.y)
}

/** Whoever it is for: their name, on a bright brushed ribbon, & family ❤️ */
function paintName (c, l) {
  const own = c.measureText(l.name).width
  const left = l.x - (own + l.size * RIBBON_END + c.measureText(TAIL).width) / 2
  c.textAlign = 'left'
  const tailAt = left + own + l.size * RIBBON_END
  c.fillStyle = 'rgb(255,250,238)'
  c.strokeStyle = 'rgba(20,12,34,0.85)'
  c.lineWidth = l.size * 0.09
  c.strokeText('& family', tailAt, l.y)
  ribbon(c, { ...l, text: l.name, x: left + own / 2 })
  c.textAlign = 'left'
  c.fillStyle = 'rgb(255,250,238)'
  c.fillText(TAIL, tailAt, l.y)
}

function ribbon (c, l) {
  c.textAlign = 'center'
  const half = c.measureText(l.text).width / 2 + l.size * 0.34
  const top = l.y - l.size * 0.80
  const tall = l.size * 1.12
  const r = tall * 0.32
  const g = c.createLinearGradient(l.x - half, 0, l.x + half, 0)
  g.addColorStop(0, 'rgb(255,70,120)'); g.addColorStop(1, 'rgb(255,150,56)')
  c.save()
  c.shadowColor = 'rgba(255,120,90,0.85)'
  c.shadowBlur = l.size * 0.45
  c.fillStyle = g
  c.beginPath()
  c.moveTo(l.x - half + r, top)
  c.lineTo(l.x + half - r, top); c.quadraticCurveTo(l.x + half, top, l.x + half, top + r)
  c.lineTo(l.x + half, top + tall - r); c.quadraticCurveTo(l.x + half, top + tall, l.x + half - r, top + tall)
  c.lineTo(l.x - half + r, top + tall); c.quadraticCurveTo(l.x - half, top + tall, l.x - half, top + tall - r)
  c.lineTo(l.x - half, top + r); c.quadraticCurveTo(l.x - half, top, l.x - half + r, top)
  c.closePath(); c.fill()
  c.restore()
  c.fillStyle = 'rgb(255,252,240)'
  c.fillText(l.text, l.x, l.y)
}

function heart (c, x, y, r) {
  c.beginPath()
  c.moveTo(x, y + r)
  c.bezierCurveTo(x - r * 1.7, y - r * 0.15, x - r * 0.85, y - r * 1.25, x, y - r * 0.42)
  c.bezierCurveTo(x + r * 0.85, y - r * 1.25, x + r * 1.7, y - r * 0.15, x, y + r)
  c.closePath(); c.fill()
}

/** Points on the letters, for the sparks to fly to. Rebuilt on resize. */
function targets (env, lay) {
  const { w, h } = env
  const key = `${w}x${h}:${lay[0].size.toFixed(2)}:${lay.map(l => l.text).join('|')}`
  if (cache?.key === key) return cache.pts
  const k = Math.min(1, 700 / w)
  const c = env.makeCanvas(Math.ceil(w * k), Math.ceil(h * k))
  const x = c.getContext('2d')
  x.scale(k, k)
  const pts = []
  lay.forEach((l, line) => {
    x.clearRect(0, 0, w, h)
    paint(x, l)
    const y0 = Math.max(0, Math.floor((l.y - l.size) * k))
    const hh = Math.ceil(l.size * 1.4 * k)
    const d = x.getImageData(0, y0, c.width, hh).data
    const found = []
    for (let py = 0; py < hh; py += 2) for (let px = 0; px < c.width; px += 2) if (d[(py * c.width + px) * 4 + 3] > 240) found.push({ x: px / k, y: (y0 + py) / k, line })
    const want = l.role === 'big' ? 420 : 150
    for (let i = 0; i < want && found.length; i++) pts.push(found[Math.floor(seededAt(i, 88 + line) * found.length)])
  })
  cache = { key, pts }
  return pts
}

export function drawGreeting (ctx, env) {
  const fin = env.finaleState
  if (!fin?.burst || fin.coda || fin.epilogue >= 1) return
  ctx._layer?.('greeting')
  const { w, h } = env
  const p = fin.progress
  const ck = env.reduced ? 0 : (env.clock || 0)
  const lay = greetingLayout(ctx, w, h, env.name)
  const out = 1 - (fin.farewell || 0)            // gone before anybody says it is late

  ctx.save()
  // --- the sky steps back ---
  const dim = clamp01((p - 0.1) / 0.4) * out
  const hill = hillLayout(w, h)
  const low = hill.boy.y - hill.H * 0.30       // it stops above their faces
  const g = ctx.createLinearGradient(0, 0, 0, low)
  g.addColorStop(0, `rgba(20,14,48,${0.72 * dim})`)
  g.addColorStop(0.72, `rgba(24,16,50,${0.64 * dim})`)
  g.addColorStop(1, 'rgba(24,16,50,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, low)

  if (dim > 0) drawSkyBursts(ctx, env, clamp01((p - 0.1) / 0.4))

  // --- one clean glow behind the big line ---
  const bigs = lay.filter(l => l.role === 'big')
  const cy = bigs.reduce((a, l) => a + l.y - l.size * 0.3, 0) / bigs.length
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  ctx.translate(w / 2, cy)
  ctx.scale(1, 0.42)
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, w * 0.55)
  const a = 0.24 * lineAt(1, p) * (1 + 0.12 * Math.sin(ck * 1.6))
  halo.addColorStop(0, `rgba(255,150,70,${a})`)
  halo.addColorStop(1, 'rgba(255,120,60,0)')
  ctx.fillStyle = halo
  ctx.fillRect(-w, -w, w * 2, w * 2)
  ctx.restore()

  // --- hearts and party things, floating up behind the words ---
  if (p > 0.8) {
    const unit = Math.min(w, h)
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    for (let i = 0; i < 26; i++) {
      const u = (ck * (0.06 + 0.04 * seededAt(i, 66)) + seededAt(i, 67)) % 1
      const side = (0.03 + 0.17 * seededAt(i, 68)) * w
      const x = (i % 2 ? w - side : side) + Math.sin(ck * 1.1 + i * 2) * unit * 0.016
      const y = low - u * low * 0.92
      const size = unit * (0.016 + 0.014 * seededAt(i, 69)) * (1 + 0.10 * Math.sin(ck * 5 + i))
      ctx.globalAlpha = Math.min(1, u * 6, (1 - u) * 3) * clamp01((p - 0.8) / 0.2) * out * 0.95
      ctx.fillStyle = ['rgb(255,64,96)', 'rgb(255,120,160)', 'rgb(255,86,64)', 'rgb(255,190,90)'][i % 4]
      if (i % 3 || env.reduced) heart(ctx, x, y, size)
      else {
        ctx.font = `${Math.round(size * 2.4)}px ${FONT}`
        ctx.fillText(FLOATING[(i / 3) % FLOATING.length], x, y)
      }
    }
    ctx.globalAlpha = 1
  }

  // --- the words ---
  lay.forEach((l, i) => {
    const on = lineAt(i, p)
    if (on <= 0) return
    ctx.globalAlpha = on * out
    paint(ctx, l)
  })
  ctx.globalAlpha = 1

  // --- the sparks that brought them ---
  if (p < 1 && env.makeCanvas && !env.reduced) {
    const from = hillLayout(w, h).hand
    ctx.globalCompositeOperation = 'lighter'
    const r = Math.max(1.3, Math.min(w, h) * 0.0032)
    targets(env, lay).forEach((t, i) => {
      const start = t.line * 0.10 + seededAt(i, 61) * 0.08
      const u = clamp01((p - start) / 0.34)
      const alpha = Math.min(1, u * 5) * (1 - lineAt(t.line, p))
      if (alpha <= 0.01) return
      const e = 1 - Math.pow(1 - u, 3)
      const ang = seededAt(i, 62) * Math.PI * 2
      const swing = Math.sin(e * Math.PI) * Math.min(w, h) * 0.22 * seededAt(i, 63)
      ctx.fillStyle = `rgba(255,${200 + Math.round(40 * e)},${120 + Math.round(80 * e)},${alpha})`
      ctx.beginPath()
      ctx.arc(lerp(from.x, t.x, e) + Math.cos(ang) * swing, lerp(from.y, t.y, e) + Math.sin(ang) * swing, r, 0, Math.PI * 2)
      ctx.fill()
    })
  }

  // --- glints on the settled letters, so it is alive and still legible ---
  if (p >= 1 && out === 1 && !env.reduced) {
    for (let i = 0; i < 7; i++) {
      const life = (ck * 0.5 + i / 7) % 1
      const n = Math.floor(ck * 0.5 + i / 7)
      const l = bigs[(n + i) % bigs.length]
      const half = l.size * l.text.length * 0.21
      const x = w / 2 + (seededAt(n * 7 + i, 64) - 0.5) * 2 * half
      const y = l.y - l.size * (0.08 + seededAt(n * 7 + i, 65) * 0.55)
      const r = l.size * 0.13 * Math.sin(life * Math.PI)
      ctx.fillStyle = 'rgba(255,255,246,0.95)'
      ctx.beginPath()
      for (let k = 0; k < 8; k++) {
        const rr = k % 2 ? r * 0.16 : r
        ctx.lineTo(x + Math.cos(k * Math.PI / 4) * rr, y + Math.sin(k * Math.PI / 4) * rr)
      }
      ctx.closePath(); ctx.fill()
    }
  }
  ctx.restore()
}
