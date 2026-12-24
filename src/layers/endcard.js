/**
 * The last page.
 *
 * The film has said the thing it came to say; this is what it leaves you
 * with. It arrives on its own, once the greeting has been up long enough
 * to read, and it is the only place in the film that speaks plainly.
 */
import { clamp01 } from '../core/ease.js'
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

  // The night settles back. This has to go far enough that the greeting
  // does not ghost through the words that replace it.
  // Fully opaque once it has arrived. At 0.985 the greeting stayed faintly
  // visible behind the closing words, which reads as a rendering fault
  // rather than as a dissolve.
  ctx.fillStyle = `rgba(5,5,9,${Math.min(1, e * 1.12)})`
  ctx.fillRect(0, 0, w, h)

  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'

  const bodyPx = Math.max(13, Math.round(unit * 0.040))
  const lead = bodyPx * 1.72
  const top = bar + inner * 0.40 - lead

  END_LINES.forEach((line, i) => {
    const a = lineAlpha(i, e)
    if (a <= 0) return
    ctx.save()
    ctx.globalAlpha = a
    // each line rises a little as it arrives
    ctx.translate(0, (1 - a) * unit * 0.018)
    ctx.fillStyle = 'rgba(238,232,220,0.92)'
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

    ctx.fillStyle = 'rgba(236,206,158,0.88)'
    ctx.font = `${Math.max(14, Math.round(unit * 0.046))}px 'Caveat', cursive`
    ctx.fillText(END_THANKS, w / 2, y + unit * 0.065)

    ctx.fillStyle = 'rgba(214,206,194,0.42)'
    ctx.font = `${Math.max(10, Math.round(unit * 0.026))}px 'EB Garamond', Georgia, serif`
    ctx.fillText(END_SIGN, w / 2, y + unit * 0.125)
    ctx.restore()
  }
}
