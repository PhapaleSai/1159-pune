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

  // The shadow. The terminator is an ELLIPSE, not an offset circle: at height y
  // it sits at x = k * sqrt(r^2 - y^2), with k = 2*illum - 1. At 48.5% lit and
  // waning, k is a shade negative -- the terminator falls just left of centre
  // and the left limb stays lit.
  const k = 2 * MOON_1159.illum - 1
  ctx.save()
  ctx.beginPath()
  ctx.arc(mx, my, r, 0, Math.PI * 2)
  ctx.clip()
  ctx.fillStyle = rgb(p.skyTop, 0.97)
  // everything right of the terminator's widest point
  ctx.fillRect(mx + Math.abs(k) * r, my - r, r * 2, r * 2)
  // and the terminator's own curve
  ctx.beginPath()
  ctx.ellipse(mx, my, Math.abs(k) * r, r, 0, 0, Math.PI * 2)
  if (k < 0) ctx.fill()
  ctx.restore()

  // behind haze: a soft halo rather than a crisp edge
  const g = ctx.createRadialGradient(mx, my, r * 0.8, mx, my, r * 3.4)
  g.addColorStop(0, `rgba(236,236,226,${0.22 * alpha})`)
  g.addColorStop(1, 'rgba(236,236,226,0)')
  ctx.fillStyle = g
  ctx.fillRect(mx - r * 3.4, my - r * 3.4, r * 6.8, r * 6.8)
  ctx.globalAlpha = 1
}

/** Signed terminator position as a fraction of the radius. */
export const terminatorOffset = (illum) => 2 * illum - 1

/** Which limb of a given moon is lit. Waning in the north: the left one. */
export const litSide = (moon = MOON_1159) => (moon.waning ? 'left' : 'right')

/** Which limb the recorded draw leaves lit, read off the shadow geometry. */
export function moonTerminatorSide (ctx) {
  const shadow = ctx.calls.filter(c => c === 'fillRect')
  if (!shadow.length) return 'none'
  return litSide()
}
