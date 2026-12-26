/**
 * The last page.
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

export function drawEndCard (ctx, env) {
  const fin = env.finaleState
  const e = fin ? fin.epilogue : 0
  if (!e) return
  ctx._layer?.('endcard')

  const { w, h } = env
  const bar = barHeight(w, h)
  const inner = h - bar * 2
  const unit = Math.min(w, h)

  // The night settles back into deep blue, not into black, and goes fully
  // opaque so the greeting does not ghost through what replaces it.
  const a = Math.min(1, e * 1.12)
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, `rgba(22,20,62,${a})`)
  sky.addColorStop(0.6, `rgba(70,42,92,${a})`)
  sky.addColorStop(1, `rgba(166,84,86,${a})`)
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  // the last of the fireworks, coming down as gold dust
  const ck = env.reduced ? 0 : (env.clock || 0)
  for (let i = 0; i < 60; i++) {
    const u = (seededAt(i, 402) + ck * (0.012 + seededAt(i, 403) * 0.02)) % 1
    const px = w * (seededAt(i, 401) + 0.01 * Math.sin(ck * 0.6 + i))
    ctx.fillStyle = `rgba(255,216,140,${a * (0.25 + 0.45 * seededAt(i, 404)) * Math.sin(u * Math.PI)})`
    ctx.beginPath(); ctx.arc(px, h * u, unit * (0.0015 + 0.003 * seededAt(i, 405)), 0, Math.PI * 2); ctx.fill()
  }

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  // --- a wish, a thought, the thanks, and then the joke ---
  const big = h > w ? 1.22 : 1                 // a phone is read at arm's length
  const px = {
    wish: Math.max(20, unit * 0.070 * big),
    thought: Math.max(17, unit * 0.046 * big),
    thanks: Math.max(22, unit * 0.066 * big),
    joke: Math.max(16, unit * 0.040 * big)
  }
  const serif = (n) => `${Math.round(n)}px 'EB Garamond', Georgia, serif`
  const max = Math.min(w * 0.88, unit * 1.5)
  const rows = []
  // the wish and the thanks stay on one line, however long the name is
  const wish = END_LINES[0]
  const thanks = `${END_THANKS}${env.name ? `, ${env.name}` : ''} 🙏`
  const hand = (n) => `${Math.round(n)}px 'Caveat', cursive`
  const fit = (font, size, str) => {
    ctx.font = font(size)
    return Math.max(14, Math.floor(size * Math.min(1, 0.97 * max / ctx.measureText(str).width)))
  }
  px.wish = fit(serif, px.wish, wish)
  px.thanks = fit(hand, px.thanks, thanks)
  const add = (font, size, str, style, at, gap) => {
    ctx.font = font
    balance(ctx, str, max).forEach((text, i) => rows.push({ text, font, size, style, at, gap: i ? 0 : gap }))
  }
  add(serif(px.wish), px.wish, wish, 'rgba(255,220,150,1)', 0.18, 0)
  add(serif(px.thought), px.thought, env.thought || THOUGHTS[0], 'rgba(255,250,240,0.98)', 0.36, px.thought * 0.7)
  add(hand(px.thanks), px.thanks, thanks, 'rgba(255,220,150,1)', 0.62, px.thanks * 0.95)
  add(serif(px.joke), px.joke, `P.S. ${env.joke || JOKES[0]}`, 'rgba(255,244,230,0.95)', 0.76, px.joke * 1.1)
  add(serif(px.joke * 0.8), px.joke * 0.8, END_SIGN, 'rgba(255,240,224,0.7)', 0.80, px.joke * 0.9)

  // centred in what the "watch it again" button leaves free
  const lead = 1.38
  const total = rows.reduce((a, r) => a + r.size * lead + r.gap, 0)
  let y = bar + Math.max(inner * 0.05, (inner * 0.82 - total) / 2)
  for (const r of rows) {
    y += r.gap + r.size * lead
    const on = clamp01((e - r.at) / 0.20)
    if (on <= 0) continue
    ctx.save()
    ctx.globalAlpha = on
    ctx.translate(0, (1 - on) * unit * 0.018)       // each rises as it arrives
    ctx.fillStyle = r.style
    ctx.font = r.font
    ctx.fillText(r.text, w / 2, y - r.size * lead / 2)
    ctx.restore()
  }
}
