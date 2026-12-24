// The real moon, rising over the east roofline at midnight.
//
// A waning half (see core/moon.js): lit on its LEFT limb in the northern
// hemisphere, so the shadow sits on the right. Low, east, behind haze.
import { MOON_1159, moonRise } from '../core/moon.js'
import { rgb } from '../core/palette.js'
import { lerp, clamp01 } from '../core/ease.js'

export function drawMoon (ctx, env) {
  const rise = moonRise(env.t)
  if (rise <= 0) return
  ctx._layer?.('moon')

  const { w, h, p, horizonY } = env
  const r = Math.max(6, Math.min(w, h) * 0.035)
  const mx = w * 0.86                                   // east
  const my = lerp(horizonY + r * 1.2, horizonY - h * 0.10, rise)
  const alpha = clamp01(rise * 0.92)

  // the lit disc
  ctx.globalAlpha = alpha
  ctx.fillStyle = 'rgb(242,238,226)'
  ctx.beginPath()
  ctx.arc(mx, my, r, 0, Math.PI * 2)
  ctx.fill()

  // the shadow, offset to the RIGHT so the left limb stays lit.
  // ~49% illuminated puts the terminator almost through the centre.
  const offset = r * (1 - 2 * MOON_1159.illum) + r * 0.04
  ctx.fillStyle = rgb(p.skyTop, 0.97)
  ctx.beginPath()
  ctx.arc(mx + r + offset, my, r, 0, Math.PI * 2)
  ctx.fill()

  // behind haze: a soft halo rather than a crisp edge
  const g = ctx.createRadialGradient(mx, my, r * 0.8, mx, my, r * 3.4)
  g.addColorStop(0, `rgba(236,236,226,${0.22 * alpha})`)
  g.addColorStop(1, 'rgba(236,236,226,0)')
  ctx.fillStyle = g
  ctx.fillRect(mx - r * 3.4, my - r * 3.4, r * 6.8, r * 6.8)
  ctx.globalAlpha = 1
}

/** Test helper: which limb the recorded draw leaves lit. */
export function moonTerminatorSide (ctx) {
  const [disc, shadow] = ctx.arcs
  if (!disc || !shadow) return 'none'
  return shadow.x > disc.x ? 'left' : 'right'
}
