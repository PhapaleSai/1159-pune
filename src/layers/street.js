// The sodium-yellow street below, and the snowless Pune ground.
import { rgb } from '../core/palette.js'
import { range } from '../core/ease.js'

export function drawStreet (ctx, env) {
  const { w, h, p, t, horizonY } = env
  ctx._layer?.('street')
  const groundY = horizonY + h * 0.17

  ctx.fillStyle = rgb(p.street, 0.22)
  ctx.fillRect(0, groundY, w, h - groundY)

  // two sodium lamps, their pools on the road
  const glowStrength = 0.35 + 0.45 * range(t, 0.0, 0.7)
  for (const u of [0.22, 0.74]) {
    const lx = u * w
    const ly = groundY - h * 0.030
    ctx.fillStyle = rgb(p.hillFar)
    ctx.fillRect(lx - w * 0.0015, ly, w * 0.003, h * 0.030)
    const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, h * 0.11)
    g.addColorStop(0, rgb(p.street, 0.75 * glowStrength))
    g.addColorStop(1, rgb(p.street, 0))
    ctx.fillStyle = g
    ctx.fillRect(lx - h * 0.11, ly - h * 0.11, h * 0.22, h * 0.22)
  }
}
