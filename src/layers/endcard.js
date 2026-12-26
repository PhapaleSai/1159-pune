/**
 * The last page: the curtain that opened the film closes it, and the words
 * are said in front of the velvet.
 *
 * The film has said the thing it came to say; this is what it leaves you
 * with. It arrives on its own, once the greeting has been up long enough
 * to read, and it is the only place in the film that speaks plainly.
 */
import { clamp01 } from '../core/ease.js'
import { seededAt } from '../core/rand.js'
import { barHeight } from './frame.js'
import { THOUGHTS, JOKES } from '../thoughts.js'

export const END_LINES = ['May 2027 be kind to you 🌼']
export const END_THANKS = 'Thank you for watching'
export const END_SIGN = 'Pune · 2027'
export const JOKE_HEAD = '😂 Joke of the day 😂'

/** Rolled at the very end, in the order of who did the least. */
export const CREDITS = [
  'Writer :- Sai Phapale ✍️😎', 'Director :- Claude 🎬😂', 'DOP :- Claude 🎥😅',
  'Light Man :- Claude 💡🤣', 'Everything Else :- Claude 🤖😭😂'
]

/** Break a line to fit. Returns as few lines as it can. */
export function wrapText (ctx, str, max) {
  const out = []
  for (const word of str.split(' ')) {
    const last = out[out.length - 1]
    if (last !== undefined && ctx.measureText(`${last} ${word}`).width <= max) out[out.length - 1] = `${last} ${word}`
    else out.push(word)
  }
  return out
}

/** The same number of lines, but even ones: no word, or emoji, left alone. */
export function balance (ctx, str, max) {
  const n = wrapText(ctx, str, max).length
  let width = max
  while (n > 1 && width > max * 0.5 && wrapText(ctx, str, width * 0.96).length === n) width *= 0.96
  return wrapText(ctx, str, width)
}

const LEAD = 1.34
const serif = (n) => `${Math.round(n)}px 'EB Garamond', Georgia, serif`
const hand = (n) => `${Math.round(n)}px 'Caveat', cursive`

/** Every line of the page, measured and placed; shrunk together until it fits. */
export function endLayout (ctx, { w, h, name, thought, joke }) {
  const bar = barHeight(w, h)
  const inner = h - bar * 2
  const unit = Math.min(w, h)
  const tall = h > w
  const max = Math.min(w * 0.86, unit * 1.5)
  const head = Math.max(bar + inner * 0.035, h * 0.07 + 24)    // under the fringe
  const room = bar + inner * 0.83 - head       // the button has the rest
  let page
  for (let k = 1; k > 0.4; k *= 0.95) {
    const u = unit * k * (tall ? 1.18 : 1)
    const rows = []
    const add = (kind, font, size, str, style, at, gap, one) => {
      ctx.font = font(size)
      if (one) { size = Math.max(11, Math.floor(size * Math.min(1, 0.97 * max / Math.max(1, ctx.measureText(str).width)))); ctx.font = font(size) }
      ;(one ? [str] : balance(ctx, str, max * (kind === 'thought' ? 0.90 : 0.94))).forEach((text, i) =>
        rows.push({ kind, text, font: font(size), size, style, at: at + (kind === 'thought' ? i * 0.03 : 0), gap: i ? 0 : gap }))
    }
    add('wish', serif, u * 0.050, END_LINES[0], 'rgba(255,224,160,1)', 0.42, 0, true)
    add('thought', hand, u * 0.098, thought || THOUGHTS[0], 'rgb(255,226,150)', 0.50, u * 0.060)
    add('thanks', hand, u * 0.060, `${END_THANKS}${name ? `, ${name}` : ''} 🙏`, 'rgba(255,220,150,1)', 0.64, u * 0.085, true)
    if (name) rows[rows.length - 1].name = name
    add('head', hand, u * 0.048, JOKE_HEAD, 'rgba(255,170,120,1)', 0.72, u * 0.050, true)
    add('joke', serif, u * 0.043, joke || JOKES[0], 'rgb(255,250,238)', 0.76, 0)
    add('sign', serif, u * 0.024, END_SIGN, 'rgba(255,240,224,0.75)', 0.78, u * 0.018, true)
    const roll = tall ? CREDITS : [CREDITS.slice(0, 3).join('   ·   '), CREDITS.slice(3).join('   ·   ')]
    roll.forEach((line, i) => add('credit', serif, u * (tall ? 0.036 : 0.031), line, 'rgb(255,232,186)', 0.80, i ? 0 : u * 0.018, true))
    const total = rows.reduce((a, r) => a + r.size * LEAD + r.gap, 0)
    let y = head + Math.max(0, (room - total) / 2)
    for (const r of rows) { y += r.gap; r.top = y; y += r.size * LEAD; r.mid = y - r.size * LEAD / 2 }
    page = { rows, unit: u, bottom: y }
    if (total <= room) break
  }
  return page
}

/** A rounded card around some rows. */
function cardAround (ctx, w, rows, padX, padY) {
  const half = Math.min(w * 0.48, Math.max(...rows.map(r => { ctx.font = r.font; return ctx.measureText(r.text).width })) / 2 + padX)
  const last = rows[rows.length - 1]
  const [x0, x1, y0, y1] = [w / 2 - half, w / 2 + half, rows[0].top - padY, last.top + last.size * LEAD + padY]
  const r = Math.min(padY * 1.6, (y1 - y0) / 2)
  ctx.beginPath()
  ctx.moveTo(x0 + r, y0); ctx.lineTo(x1 - r, y0); ctx.quadraticCurveTo(x1, y0, x1, y0 + r)
  ctx.lineTo(x1, y1 - r); ctx.quadraticCurveTo(x1, y1, x1 - r, y1); ctx.lineTo(x0 + r, y1)
  ctx.quadraticCurveTo(x0, y1, x0, y1 - r); ctx.lineTo(x0, y0 + r); ctx.quadraticCurveTo(x0, y0, x0 + r, y0)
  ctx.closePath()
  return { x0, x1, y0, y1 }
}

function sparkle (ctx, x, y, r) {
  ctx.beginPath()
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4
    const k = i % 2 ? r * 0.20 : r
    ctx[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * k, y + Math.sin(a) * k)
  }
  ctx.closePath(); ctx.fill()
}

const BLOOMS = ['255,170,190', '96,180,255', '120,240,150', '255,214,90', '206,120,255', '255,150,70']

const SHUT_AT = 0.40
/** How far the curtain has closed, 0..1. It is shut before anything is said. */
export function curtainAt (e) {
  const u = clamp01(e / SHUT_AT)
  return u < 0.5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2
}

/** The same cloth as the opening (style.css, .curtains), in the same folds. */
function drawCurtain (ctx, { w, h, unit, shut, ck }) {
  const pw = w * 0.51
  for (const side of [0, 1]) {
    const x0 = side ? w - pw + (1 - shut) * pw * 1.02 : -(1 - shut) * pw * 1.02
    const cloth = ctx.createLinearGradient(x0, 0, x0 + pw, 0)
    const n = Math.ceil(pw / 52)
    for (let k = 0; k < n; k++) for (const [d, c] of [[0, '#4a0d14'], [0.27, '#7d1a22'], [0.5, '#9b2630'], [0.73, '#7d1a22']]) cloth.addColorStop((k + d) / n, c)
    cloth.addColorStop(1, '#4a0d14')
    ctx.fillStyle = cloth
    ctx.beginPath()                                 // the hem swings as it comes
    const swing = Math.sin(shut * Math.PI) * unit * 0.03 * (side ? 1 : -1)
    ctx.moveTo(x0, 0); ctx.lineTo(x0 + pw, 0); ctx.lineTo(x0 + pw + swing, h); ctx.lineTo(x0 + swing, h)
    ctx.closePath(); ctx.fill()
  }
  const foot = ctx.createLinearGradient(0, h * 0.6, 0, h)
  foot.addColorStop(0, 'rgba(40,4,14,0)'); foot.addColorStop(1, `rgba(40,4,14,${0.60 * shut})`)
  ctx.fillStyle = foot
  ctx.fillRect(0, h * 0.6, w, h * 0.4)
  // a warm spotlight finds the middle once it is shut
  const spot = ctx.createRadialGradient(w / 2, h * 0.36, 0, w / 2, h * 0.36, Math.max(w, h) * 0.55)
  spot.addColorStop(0, `rgba(255,196,110,${0.42 * clamp01(shut * 4 - 3)})`); spot.addColorStop(1, 'rgba(255,170,90,0)')
  ctx.fillStyle = spot
  ctx.fillRect(0, 0, w, h)
  // the valance, with gold along its hem
  const ph = h * 0.07 * clamp01(shut * 5)
  const top = ctx.createLinearGradient(0, 0, 0, ph + 1)
  top.addColorStop(0, '#6b1119'); top.addColorStop(0.45, '#8d1f29'); top.addColorStop(1, '#3c0a10')
  ctx.fillStyle = top
  ctx.fillRect(0, 0, w, ph)
  ctx.fillStyle = '#e9b552'
  ctx.fillRect(0, ph, w, 4)
  ctx.fillStyle = '#c8872c'
  for (let x = 0; x < w; x += 5) ctx.fillRect(x, ph + 4, 3, 9 + Math.sin(ck * 2 + x * 0.05))
}

/** In front of the velvet: a last few fireworks, and paper lanterns going up. */
function drawFlourish (ctx, { w, h, unit, ck, a }) {
  for (let k = 0; k < 6; k++) {
    const t = ck * 0.22 + k / 6
    const n = Math.floor(t)
    const u = t - n
    const side = k % 2 ? 1 - 0.22 * seededAt(n * 6 + k, 411) : 0.22 * seededAt(n * 6 + k, 411)
    const cx = w * side
    const cy = h * (0.14 + 0.62 * seededAt(n * 6 + k, 412))
    const R = unit * (0.11 + 0.09 * seededAt(n * 6 + k, 413)) * (1 - (1 - u) ** 3)
    ctx.lineCap = 'round'
    ctx.lineWidth = Math.max(1, unit * 0.0042)
    ctx.strokeStyle = `rgba(${BLOOMS[(n + k) % 6]},${a * 0.85 * (1 - u)})`
    ctx.beginPath()
    for (let i = 0; i < 40; i++) {
      const ang = i * 2.399
      const reach = R * (0.35 + 0.65 * seededAt(i, 414 + k))
      const fall = u * u * unit * 0.05
      ctx.moveTo(cx + Math.cos(ang) * reach * 0.86, cy + Math.sin(ang) * reach * 0.86 + fall)
      ctx.lineTo(cx + Math.cos(ang) * reach, cy + Math.sin(ang) * reach + fall)
    }
    ctx.stroke()
  }
  for (let i = 0; i < 14; i++) {
    const u = (seededAt(i, 431) + ck * (0.012 + 0.010 * seededAt(i, 432))) % 1
    const s = unit * (0.020 + 0.026 * seededAt(i, 433))
    const edge = 0.20 * seededAt(i, 434)
    const x = w * (i % 2 ? 1 - edge - 0.01 : edge + 0.01) + Math.sin(ck * 0.5 + i) * unit * 0.014
    const y = h * (1.05 - u * 1.12)
    // on a phone they rise behind the words, so there they keep it down
    const behind = h > w && y > h * 0.16 && y < h * 0.68 ? 0.28 : 1
    const on = a * behind * Math.min(1, u * 8, (1 - u) * 6)
    const g = ctx.createRadialGradient(x, y, 0, x, y, s * 3)
    g.addColorStop(0, `rgba(255,176,80,${0.42 * on})`); g.addColorStop(1, 'rgba(255,150,60,0)')
    ctx.fillStyle = g
    ctx.fillRect(x - s * 3, y - s * 3, s * 6, s * 6)
    const body = ctx.createLinearGradient(0, y - s, 0, y + s)
    body.addColorStop(0, `rgba(240,120,60,${on})`); body.addColorStop(1, `rgba(255,226,140,${on})`)
    ctx.fillStyle = body
    ctx.beginPath(); ctx.moveTo(x - s * 0.45, y + s); ctx.quadraticCurveTo(x - s * 1.05, y - s * 0.9, x, y - s)
    ctx.quadraticCurveTo(x + s * 1.05, y - s * 0.9, x + s * 0.45, y + s); ctx.closePath(); ctx.fill()
  }
}

export function drawEndCard (ctx, env) {
  const fin = env.finaleState
  const e = fin ? fin.epilogue : 0
  if (!e) return
  ctx._layer?.('endcard')

  const { w, h } = env
  const unit = Math.min(w, h)
  const ck = env.reduced ? 0 : (env.clock || 0)

  const shut = env.reduced ? 1 : curtainAt(e)
  ctx.save()
  if (env.reduced) ctx.globalAlpha = curtainAt(e)      // no sliding cloth for them, just the cloth
  drawCurtain(ctx, { w, h, unit, shut, ck })
  ctx.restore()
  if (e < SHUT_AT) return
  const a = clamp01((e - SHUT_AT) / 0.12)
  drawFlourish(ctx, { w, h, unit, ck, a })
  // gold dust, coming down
  for (let i = 0; i < 60; i++) {
    const u = (seededAt(i, 402) + ck * (0.012 + seededAt(i, 403) * 0.02)) % 1
    ctx.fillStyle = `rgba(255,216,140,${a * (0.25 + 0.45 * seededAt(i, 404)) * Math.sin(u * Math.PI)})`
    ctx.beginPath(); ctx.arc(w * (seededAt(i, 401) + 0.01 * Math.sin(ck * 0.6 + i)), h * u, unit * (0.0015 + 0.003 * seededAt(i, 405)), 0, Math.PI * 2); ctx.fill()
  }

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const page = endLayout(ctx, env)
  const { rows, unit: u } = page
  const of = (...kinds) => rows.filter(r => kinds.includes(r.kind))

  // --- the thought is the point of the page: a lit card, framed in gold ---
  const shown = clamp01((e - 0.46) / 0.14)
  if (shown > 0) {
    ctx.save()
    ctx.globalAlpha = shown
    const box = cardAround(ctx, w, of('thought'), u * 0.070, u * 0.026)
    const cy = (box.y0 + box.y1) / 2
    const g = ctx.createLinearGradient(box.x0, box.y0, box.x1, box.y1)
    g.addColorStop(0, 'rgba(24,22,78,0.94)'); g.addColorStop(0.5, 'rgba(74,38,122,0.94)'); g.addColorStop(1, 'rgba(22,30,86,0.94)')
    ctx.shadowColor = 'rgba(255,190,90,0.75)'
    ctx.shadowBlur = u * (0.050 + 0.018 * Math.sin(ck * 1.6))
    ctx.fillStyle = g
    ctx.fill()
    ctx.shadowBlur = 0
    const gold = ctx.createLinearGradient(box.x0, 0, box.x1, 0)
    gold.addColorStop(0, 'rgb(255,206,96)'); gold.addColorStop(0.5, 'rgb(255,246,206)'); gold.addColorStop(1, 'rgb(255,176,84)')
    ctx.strokeStyle = gold
    ctx.lineWidth = Math.max(1.5, u * 0.0050)
    ctx.stroke()
    ctx.fillStyle = 'rgb(255,244,200)'
    const spots = [[box.x0, box.y0], [box.x1, box.y0], [box.x0, box.y1], [box.x1, box.y1], [box.x0, cy], [box.x1, cy], [w * 0.5, box.y1]]
    spots.forEach(([x, y], i) => sparkle(ctx, x, y, u * (0.012 + 0.016 * Math.abs(Math.sin(ck * 1.4 + i * 1.3)))))
    ctx.restore()
  }
  // the joke gets a card to itself, because it is the last word
  const joked = clamp01((e - 0.70) / 0.20)
  if (joked > 0) {
    ctx.save()
    ctx.globalAlpha = joked
    cardAround(ctx, w, of('head', 'joke'), u * 0.050, u * 0.016)
    ctx.fillStyle = 'rgba(30,14,50,0.80)'
    ctx.strokeStyle = 'rgba(255,196,130,0.60)'
    ctx.lineWidth = Math.max(1, u * 0.0022)
    ctx.fill(); ctx.stroke()
    ctx.restore()
  }
  for (const r of rows) {
    const on = clamp01((e - r.at) / 0.20)
    if (on <= 0) continue
    ctx.save()
    ctx.globalAlpha = on
    ctx.translate(0, (1 - on) * unit * 0.018)       // each rises as it arrives
    ctx.fillStyle = r.style
    ctx.font = r.font
    ctx.shadowColor = 'rgba(40,2,12,0.85)'          // legible on the folds
    ctx.shadowBlur = u * 0.014
    if (r.kind === 'thought') {                     // gold, with a gleam crossing it
      const half = ctx.measureText(r.text).width / 2
      const at = (ck * 0.22) % 1.6 - 0.3
      const g = ctx.createLinearGradient(w / 2 - half, 0, w / 2 + half, 0)
      g.addColorStop(0, 'rgb(255,220,130)')
      for (const [d, c] of [[-0.14, 'rgb(255,220,130)'], [0, 'rgb(255,255,255)'], [0.14, 'rgb(255,214,120)']]) if (at + d > 0 && at + d < 1) g.addColorStop(at + d, c)
      g.addColorStop(1, 'rgb(255,206,116)')
      ctx.fillStyle = g
      ctx.shadowColor = 'rgba(60,10,50,0.7)'
      ctx.shadowBlur = u * 0.012
    }
    if (r.name) drawThanks(ctx, w / 2, r.mid, r)
    else ctx.fillText(r.text, w / 2, r.mid)
    ctx.restore()
  }
}

/** "Thank you for watching, Sai", with the name marked like the greeting's. */
function drawThanks (ctx, cx, y, r) {
  const parts = [`${END_THANKS},`, r.name, '🙏']
  const gap = r.size * 0.58
  const ws = parts.map(p => ctx.measureText(p).width)
  let x = cx - (ws[0] + ws[1] + ws[2] + gap * 2) / 2
  ctx.textAlign = 'left'
  parts.forEach((p, i) => {
    if (i === 1) {
      const g = ctx.createLinearGradient(x - gap * 0.6, 0, x + ws[1] + gap * 0.6, 0)
      g.addColorStop(0, 'rgb(255,70,120)'); g.addColorStop(1, 'rgb(255,150,56)')
      ctx.strokeStyle = g
      ctx.lineCap = 'round'
      ctx.lineWidth = r.size * 1.02
      ctx.beginPath(); ctx.moveTo(x + gap * 0.35, y); ctx.lineTo(x + Math.max(gap * 0.4, ws[1] - gap * 0.35), y); ctx.stroke()
      ctx.fillStyle = 'rgb(255,252,240)'
    } else ctx.fillStyle = r.style
    ctx.fillText(p, x, y)
    x += ws[i] + gap
  })
}
