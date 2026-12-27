/**
 * The last page: the curtain that opened the film closes it, and in front of
 * the velvet is a letter like the one it began with. It unfolds to be read,
 * and folds up again when its seal is pressed.
 *
 * The film has said the thing it came to say; this is what it leaves you
 * with. It arrives on its own, once the greeting has been up long enough
 * to read, and it is the only place in the film that speaks plainly.
 */
import { clamp01 } from '../core/ease.js'
import { seededAt } from '../core/rand.js'
import { THOUGHTS, JOKES } from '../thoughts.js'

export const END_LINES = ['May 2027 be kind to you 🌼']
export const END_THANKS = 'Thank you for watching'
export const END_SIGN = 'Pune, 1st January 2027'
export const JOKE_HEAD = '😂 Joke of the day 😂'

/** Rolled at the very end: the stars, then everybody else in the order of who did the least. */
export const CREDITS = [
  "Starring :- Sai's Family, Gunesh & Vishal 🌟",
  'Writer :- Sai Phapale ✍️😎', 'Director :- Claude 🎬😂', 'DOP :- Claude 🎥😅',
  'Light Man :- Claude 💡🤣', 'Everything Else :- Claude 🤖😭😂'
]

const NAMES = ["Sai's Family", 'Sai Phapale', 'Gunesh', 'Vishal', 'Claude']
const DOT = '   ·   '
/** A line of credits in pieces, each with its place: names get room for the colour behind them. */
function creditParts (ctx, str, size) {
  const parts = []
  let x = 0
  for (const text of str.split(new RegExp(`(${NAMES.join('|')})`))) {
    if (!text) continue
    const name = NAMES.includes(text)
    const pad = name ? size * 0.34 : 0
    const tw = ctx.measureText(text).width
    parts.push({ text, name, x: x + pad, w: tw })
    x += tw + pad * 2
  }
  return { parts, width: x }
}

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
const bold = (n) => `bold ${serif(n)}`
const hand = (n) => `${Math.round(n)}px 'Caveat', cursive`

/** Where the seal is: the button in style.css (.replay), which is not ours to draw. */
export function sealAt (h) {
  const size = h <= 500 ? 54 : 76
  return { size, top: h * 0.96 - size, y: h * 0.96 - size / 2 }
}

/** Every line of the page, measured and placed; shrunk together until it fits. */
export function endLayout (ctx, { w, h, name, thought, joke }) {
  const unit = Math.min(w, h)
  const tall = h > w
  const max = Math.min(w * 0.80, unit * 1.32)
  const wide = tall ? w * 0.86 : Math.min(w * 0.86, unit * 1.85)       // the credits get the whole width of the letter
  const paper = { w: Math.min(w * 0.95, (tall ? max : wide) + unit * (tall ? 0.24 : 0.14)), y: h * 0.07 + 20 }
  paper.x = (w - paper.w) / 2
  paper.h = h * 0.985 - paper.y
  const stamped = tall ? h / w > 1.9 : true       // a short phone has no room for it
  const head = paper.y + unit * (tall && stamped ? 0.17 : 0.045)
  const room = sealAt(h).top - unit * 0.012 - head
  let page
  for (let k = 1; k > 0.4; k *= 0.95) {
    const u = unit * k * (tall ? 1.18 : 1)
    const rows = []
    const add = (kind, font, size, str, style, at, gap, one) => {
      ctx.font = font(size)
      const credit = kind === 'credit'
      if (one) { size = Math.max(11, Math.floor(size * Math.min(1, 0.97 * (credit ? wide : max) / Math.max(1, credit ? creditParts(ctx, str, size).width : ctx.measureText(str).width)))); ctx.font = font(size) }
      ;(one ? [str] : balance(ctx, str, max * (kind === 'thought' ? 0.90 : 0.94))).forEach((text, i) =>
        rows.push({ kind, text, font: font(size), size, style, at: at + (kind === 'thought' ? i * 0.03 : 0), gap: i ? 0 : gap }))
    }
    add('wish', serif, u * 0.050, END_LINES[0], 'rgb(107,36,21)', 0.48, 0, true)
    add('thought', hand, u * 0.098, thought || THOUGHTS[0], 'rgb(31,47,107)', 0.54, u * 0.060)
    add('thanks', hand, u * 0.060, `${END_THANKS}${name ? `, ${name}` : ''} 🙏`, 'rgb(90,50,24)', 0.66, u * 0.085, true)
    if (name) rows[rows.length - 1].name = name
    add('head', hand, u * 0.048, JOKE_HEAD, 'rgb(154,58,30)', 0.73, u * 0.050, true)
    add('joke', serif, u * 0.043, joke || JOKES[0], 'rgb(74,44,23)', 0.76, 0)
    add('sign', serif, u * 0.024, END_SIGN, 'rgb(125,90,58)', 0.78, u * 0.018, true)
    const roll = tall ? CREDITS : [CREDITS[0], CREDITS.slice(1, 4).join(DOT), CREDITS.slice(4).join(DOT)]
    roll.forEach((line, i) => add('credit', bold, u * (tall ? 0.054 : 0.049), line, 'rgb(84,38,16)', 0.80, i ? u * 0.004 : u * 0.020, true))
    const total = rows.reduce((a, r) => a + r.size * LEAD + r.gap, 0)
    let y = head + Math.max(0, (room - total) / 2)
    for (const r of rows) { y += r.gap; r.top = y; y += r.size * LEAD; r.mid = y - r.size * LEAD / 2 }
    page = { rows, unit: u, bottom: y, paper, stamped }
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

  const page = endLayout(ctx, env)
  // it unfolds out of the dark as the curtain meets, and folds back when closed
  const closing = env.closing || 0
  const fold = foldAt(closing ? clamp01(closing / 0.62) : env.reduced ? 0 : 1 - clamp01((e - SHUT_AT) / 0.13))
  ctx.save()
  ctx.globalAlpha = a
  drawFolded(ctx, page.paper, fold, () => drawPage(ctx, { page, w, unit, e, ck, still: env.reduced }))
  ctx.restore()
  const wax = clamp01((closing - 0.68) / 0.12)
  if (wax > 0) drawSeal(ctx, w / 2, page.paper.y + page.paper.h / 2, unit * 0.085 * (1 + 0.8 * (1 - wax)), wax)
}

/** The two folds of a letter, each 0 open to 1 shut: the foot comes up, then the head comes down. */
export function foldAt (u) {
  const ease = (x) => x * x * (3 - 2 * x)
  return { bottom: ease(clamp01(u * 2)), top: ease(clamp01(u * 2 - 1)) }
}

/** Draw a letter in thirds, the outer two swinging over the middle one. */
function drawFolded (ctx, p, fold, draw) {
  if (!fold.bottom && !fold.top) return draw()
  const third = p.h / 3
  const part = (y, hinge, turn) => {
    const k = Math.cos(turn * Math.PI)
    if (k > 0.01) {                               // still facing us
      ctx.save()
      ctx.translate(0, hinge); ctx.scale(1, k); ctx.translate(0, -hinge)
      ctx.beginPath(); ctx.rect(p.x - 20, y, p.w + 40, third); ctx.clip()
      draw()
      ctx.fillStyle = `rgba(60,30,10,${0.35 * (1 - k)})`
      ctx.fillRect(p.x, y, p.w, third)
      ctx.restore()
    } else if (k < -0.01) {                       // over, and showing its back
      const from = hinge > y ? hinge : hinge + third * k
      const g = ctx.createLinearGradient(0, from, 0, from + third * -k)
      g.addColorStop(0, 'rgb(240,222,178)'); g.addColorStop(1, 'rgb(222,194,140)')
      ctx.fillStyle = g
      ctx.shadowColor = 'rgba(40,14,0,0.5)'
      ctx.shadowBlur = third * 0.08
      ctx.fillRect(p.x, from, p.w, third * -k)
      ctx.shadowBlur = 0
      ctx.strokeStyle = 'rgba(122,66,30,0.45)'
      ctx.lineWidth = 1.5
      ctx.strokeRect(p.x + 6, from + 6, p.w - 12, Math.max(0, third * -k - 12))
    }
  }
  if (fold.bottom < 1) part(p.y + third, p.y + third, 0)          // the middle, until it is covered
  part(p.y + third * 2, p.y + third * 2, fold.bottom)
  part(p.y, p.y + third, fold.top)
}

function drawSeal (ctx, x, y, r, a) {
  ctx.save()
  ctx.globalAlpha = a
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, 0, x, y, r * 1.1)
  g.addColorStop(0, 'rgb(226,86,74)'); g.addColorStop(0.55, 'rgb(171,29,31)'); g.addColorStop(1, 'rgb(120,15,21)')
  ctx.fillStyle = g
  ctx.shadowColor = 'rgba(60,10,0,0.6)'
  ctx.shadowBlur = r * 0.2
  ctx.beginPath()
  for (let i = 0; i <= 40; i++) {
    const t = i / 40 * Math.PI * 2
    const k = r * (1 + 0.035 * Math.sin(t * 5 + 1) + 0.02 * Math.sin(t * 9))
    ctx.lineTo(x + Math.cos(t) * k, y + Math.sin(t) * k)
  }
  ctx.closePath(); ctx.fill()
  ctx.shadowBlur = 0
  ctx.strokeStyle = 'rgba(255,170,150,0.45)'
  ctx.lineWidth = r * 0.05
  ctx.beginPath(); ctx.arc(x, y, r * 0.78, 0, Math.PI * 2); ctx.stroke()
  ctx.fillStyle = 'rgb(255,233,210)'
  ctx.font = serif(r * 0.52)
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText('2027', x, y)
  ctx.restore()
}

/** Old paper, foxed and creased, with the first letter's border and stamp. */
function drawPaper (ctx, p, unit, stamped) {
  const cx = p.x + p.w / 2
  const cy = p.y + p.h / 2
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(p.w, p.h) / 2)
  g.addColorStop(0, 'rgb(249,238,206)'); g.addColorStop(0.6, 'rgb(243,226,184)'); g.addColorStop(0.86, 'rgb(230,202,148)'); g.addColorStop(1, 'rgb(204,164,102)')
  ctx.fillStyle = g
  ctx.shadowColor = 'rgba(24,4,0,0.65)'
  ctx.shadowBlur = unit * 0.05
  ctx.fillRect(p.x, p.y, p.w, p.h)
  ctx.shadowBlur = 0
  for (const [fx, fy, r] of [[0.10, 0.86, 0.16], [0.92, 0.55, 0.12]]) {
    const [x, y, R] = [p.x + p.w * fx, p.y + p.h * fy, unit * r]
    const spot = ctx.createRadialGradient(x, y, 0, x, y, R)
    spot.addColorStop(0, 'rgba(150,96,40,0.20)'); spot.addColorStop(1, 'rgba(150,96,40,0)')
    ctx.fillStyle = spot
    ctx.fillRect(Math.max(p.x, x - R), y - R, Math.min(p.x + p.w, x + R) - Math.max(p.x, x - R), Math.min(R * 2, p.y + p.h - y + R))
  }
  for (const k of [1 / 3, 2 / 3]) {
    ctx.fillStyle = 'rgba(120,78,36,0.22)'; ctx.fillRect(p.x, p.y + p.h * k - 1, p.w, 1.5)
    ctx.fillStyle = 'rgba(255,250,226,0.6)'; ctx.fillRect(p.x, p.y + p.h * k + 0.5, p.w, 1.5)
  }
  ctx.strokeStyle = 'rgba(122,66,30,0.55)'
  ctx.lineWidth = 1
  for (const d of [unit * 0.016, unit * 0.016 + 3]) ctx.strokeRect(p.x + d, p.y + d, p.w - d * 2, p.h - d * 2)
  if (!stamped) return
  const [sw, sh] = [unit * 0.094, unit * 0.114]
  const [sx, sy] = [p.x + p.w - unit * 0.038 - sw, p.y + unit * 0.036]
  ctx.fillStyle = 'rgb(252,244,220)'
  ctx.shadowColor = 'rgba(60,24,4,0.5)'
  ctx.shadowBlur = unit * 0.010
  ctx.fillRect(sx, sy, sw, sh)
  ctx.shadowBlur = 0
  const s = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh)
  s.addColorStop(0, 'rgb(196,85,47)'); s.addColorStop(1, 'rgb(142,42,60)')
  ctx.fillStyle = s
  ctx.fillRect(sx + sw * 0.08, sy + sw * 0.08, sw * 0.84, sh - sw * 0.16)
  // Shaniwar Wada's gate, more or less: a small one, for a small stamp
  ctx.fillStyle = 'rgb(255,232,184)'
  const bx = sx + sw / 2
  const by = sy + sh * 0.74
  ctx.fillRect(bx - sw * 0.30, by - sh * 0.28, sw * 0.60, sh * 0.28)
  for (let i = 0; i < 4; i++) ctx.fillRect(bx - sw * (0.30 - i * 0.16), by - sh * 0.36, sw * 0.11, sh * 0.09)
  ctx.fillStyle = 'rgb(142,42,60)'
  ctx.beginPath(); ctx.arc(bx, by - sh * 0.11, sw * 0.10, Math.PI, 0); ctx.lineTo(bx + sw * 0.10, by); ctx.lineTo(bx - sw * 0.10, by); ctx.closePath(); ctx.fill()
  ctx.strokeStyle = 'rgba(52,40,60,0.55)'
  ctx.lineWidth = Math.max(1, unit * 0.0028)
  const [mx, my] = [sx - unit * 0.012, sy + sh * 0.55]
  for (const r of [0.050, 0.038]) { ctx.beginPath(); ctx.arc(mx, my, unit * r, 0, Math.PI * 2); ctx.stroke() }
  for (const d of [-0.012, 0, 0.012]) { ctx.beginPath(); ctx.moveTo(mx - unit * 0.028, my + unit * d); ctx.lineTo(mx + unit * 0.028, my + unit * d); ctx.stroke() }
}

function drawPage (ctx, { page, w, unit, e, ck, still }) {
  const { rows, unit: u, paper } = page
  const base = ctx.globalAlpha
  const of = (...kinds) => rows.filter(r => kinds.includes(r.kind))
  drawPaper(ctx, paper, unit, page.stamped)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  // --- the thought is the point of the page: framed in gold leaf ---
  const shown = clamp01((e - 0.52) / 0.12)
  if (shown > 0) {
    ctx.save()
    ctx.globalAlpha = base * shown
    const box = cardAround(ctx, w, of('thought'), u * 0.055, u * 0.022)
    const cy = (box.y0 + box.y1) / 2
    ctx.shadowColor = 'rgba(232,150,40,0.75)'
    ctx.shadowBlur = u * (0.035 + 0.014 * Math.sin(ck * 1.6))
    ctx.fillStyle = 'rgb(255,249,228)'
    ctx.fill()
    ctx.shadowBlur = 0
    const gold = ctx.createLinearGradient(box.x0, 0, box.x1, 0)
    const at = (ck * 0.22) % 1.6 - 0.3                 // a gleam crossing the leaf
    gold.addColorStop(0, 'rgb(196,134,40)')
    for (const [d, c] of [[-0.14, 'rgb(206,146,48)'], [0, 'rgb(255,244,196)'], [0.14, 'rgb(206,146,48)']]) if (at + d > 0 && at + d < 1) gold.addColorStop(at + d, c)
    gold.addColorStop(1, 'rgb(186,120,34)')
    ctx.strokeStyle = gold
    ctx.lineWidth = Math.max(2, u * 0.0075)
    ctx.stroke()
    const spots = [[box.x0, box.y0], [box.x1, box.y0], [box.x0, box.y1], [box.x1, box.y1], [box.x0, cy], [box.x1, cy]]
    ctx.fillStyle = 'rgb(222,150,30)'
    spots.forEach(([x, y], i) => sparkle(ctx, x, y, u * (0.012 + 0.016 * Math.abs(Math.sin(ck * 1.4 + i * 1.3)))))
    ctx.restore()
  }
  // the joke is a cutting pasted in below it
  const joked = clamp01((e - 0.70) / 0.20)
  if (joked > 0) {
    ctx.save()
    ctx.globalAlpha = base * joked
    cardAround(ctx, w, of('head', 'joke'), u * 0.045, u * 0.012)
    ctx.fillStyle = 'rgba(255,214,140,0.40)'
    ctx.strokeStyle = 'rgba(154,74,38,0.60)'
    ctx.lineWidth = Math.max(1, u * 0.0025)
    ctx.fill(); ctx.stroke()
    ctx.restore()
  }
  for (const r of rows) {
    const on = clamp01((e - r.at) / 0.20)
    if (on <= 0) continue
    ctx.save()
    ctx.font = r.font
    ctx.fillStyle = r.style
    if (r.kind === 'thought') {                     // written out by hand, left to right
      const half = ctx.measureText(r.text).width / 2 + r.size * 0.3
      ctx.globalAlpha = base
      if (on < 1 && !still) { ctx.beginPath(); ctx.rect(w / 2 - half, r.top - r.size * 0.3, half * 2 * on, r.size * 2); ctx.clip() }
    } else {
      ctx.globalAlpha = base * on
      ctx.translate(0, (1 - on) * unit * 0.018)     // each rises as it arrives
    }
    if (r.kind === 'credit') drawCredit(ctx, w / 2, r.mid, r)
    else if (r.name) drawThanks(ctx, w / 2, r.mid, r)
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

/** "Director :- Claude": the job in ink, the name on a bright label. */
function drawCredit (ctx, cx, y, r) {
  const { parts, width } = creditParts(ctx, r.text, r.size)
  const left = cx - width / 2
  ctx.textAlign = 'left'
  for (const p of parts) {
    const x = left + p.x
    if (p.name) {
      const g = ctx.createLinearGradient(x, 0, x + p.w, 0)
      const [a, b] = p.text === 'Claude' ? ['rgb(92,52,214)', 'rgb(30,116,232)'] : ['rgb(236,34,98)', 'rgb(240,104,20)']
      g.addColorStop(0, a); g.addColorStop(1, b)
      const R = r.size * 0.57
      ctx.fillStyle = g
      ctx.beginPath(); ctx.arc(x + R * 0.45, y, R, Math.PI / 2, Math.PI * 1.5); ctx.arc(x + p.w - R * 0.45, y, R, -Math.PI / 2, Math.PI / 2); ctx.closePath(); ctx.fill()
    }
    ctx.fillStyle = p.name ? 'rgb(255,255,255)' : r.style
    ctx.fillText(p.text, x, y)
  }
}
