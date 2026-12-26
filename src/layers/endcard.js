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

export const END_LINES = [
  'May the year be kind to you.',
  'Good health, work that means something,',
  'and time with the people you love.'
]

export const END_THANKS = 'Thank you for watching.'
export const END_SIGN = 'Pune · 2027'

/** Each line arrives after the one before it. */
export function lineAlpha (i, e, count = END_LINES.length) {
  const step = 0.16
  const start = 0.18 + i * step
  return clamp01((e - start) / 0.26)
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

  const bodyPx = Math.max(13, Math.round(unit * 0.052))
  const lead = bodyPx * 1.72
  const top = bar + inner * 0.40 - lead

  END_LINES.forEach((line, i) => {
    const a = lineAlpha(i, e)
    if (a <= 0) return
    ctx.save()
    ctx.globalAlpha = a
    // each line rises a little as it arrives
    ctx.translate(0, (1 - a) * unit * 0.018)
    ctx.fillStyle = 'rgba(255,250,240,0.98)'
    ctx.font = `${bodyPx}px 'EB Garamond', Georgia, serif`
    ctx.fillText(line, w / 2, top + i * lead)
    ctx.restore()
  })

  // a rule, then the thanks
  const thanksAt = clamp01((e - 0.70) / 0.30)
  if (thanksAt > 0) {
    const y = bar + inner * 0.62
    ctx.save()
    ctx.globalAlpha = thanksAt
    ctx.strokeStyle = 'rgba(226,186,120,0.45)'
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(w / 2 - unit * 0.075, y)
    ctx.lineTo(w / 2 + unit * 0.075, y)
    ctx.stroke()

    ctx.fillStyle = 'rgba(255,220,150,1)'
    ctx.font = `${Math.max(14, Math.round(unit * 0.062))}px 'Caveat', cursive`
    ctx.fillText(END_THANKS, w / 2, y + unit * 0.075)

    ctx.fillStyle = 'rgba(255,240,224,0.75)'
    ctx.font = `${Math.max(10, Math.round(unit * 0.032))}px 'EB Garamond', Georgia, serif`
    ctx.fillText(END_SIGN, w / 2, y + unit * 0.145)
    ctx.restore()
  }
}
