import { seededAt } from '../core/rand.js'
import { rgb } from '../core/palette.js'
import { range, clamp01 } from '../core/ease.js'

// Fixed star count, not derived from area: the sky must not reseed on resize.
const STAR_COUNT = 70

/** The twinkle, and nothing else. Constant when motion is reduced. */
export const twinkleAt = (i, t, reduced, clock) =>
  reduced ? 0.8 : 0.55 + 0.45 * Math.sin(i * 2.4 + t * 6 + (clock || 0) * 1.1)

export function drawSky (ctx, env) {
  const { w, h, p, t } = env
  ctx._layer?.('sky')

  const g = ctx.createLinearGradient(0, 0, 0, h)
  g.addColorStop(0, rgb(p.skyTop))
  g.addColorStop(1, rgb(p.skyBottom))
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)

  // Stars fade out as the haze comes up and the city brightens.
  const starAlpha = (1 - range(t, 0.25, 0.7)) * 0.75
  if (starAlpha <= 0.01) return
  for (let i = 0; i < STAR_COUNT; i++) {
    const sx = seededAt(i, 11) * w
    const sy = seededAt(i, 12) * env.horizonY * 0.92
    const r = 0.4 + seededAt(i, 13) * 1.0
    const twinkle = twinkleAt(i, t, env.reduced, env.clock)
    ctx.globalAlpha = clamp01(starAlpha * twinkle)
    ctx.fillStyle = 'rgb(226,232,246)'
    ctx.beginPath()
    ctx.arc(sx, sy, r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}
