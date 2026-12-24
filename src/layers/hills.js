// Parvati and Taljai: the shape that makes this Pune and nowhere else.
//
// Parvati is nearer and sharper, crowned by the Devdeveshwar temple -- a small
// lit shrine at the summit with the faint line of the steps on its face. Its
// light is the only warm point on the horizon and it stays lit all hour.
// Taljai sits behind and to the side: lower, broader, an irregular forested
// mass, and unlit, because Taljai is unlit.
import { rgb } from '../core/palette.js'
import { range, clamp01 } from '../core/ease.js'
import { seededAt } from '../core/rand.js'

/** Taljai dissolves into the haze first, and goes completely. */
export const taljaiAlpha = (t) => clamp01(1 - range(t, 0.30, 0.70))

/** Parvati's temple light is the last thing on the horizon to go, and never does. */
export const templeLightAlpha = (t) => clamp01(1 - 0.65 * range(t, 0.30, 0.85))

export function drawHills (ctx, env) {
  const { w, p, horizonY } = env
  ctx._layer?.('hills')
  const base = horizonY

  // --- Taljai: behind, broader, a soft irregular treeline ---
  const ta = taljaiAlpha(env.t)
  if (ta > 0.01) {
    ctx.globalAlpha = ta
    ctx.fillStyle = rgb(p.hillFar)
    ctx.beginPath()
    ctx.moveTo(0, base)
    const peakX = w * 0.70
    const peakY = base - env.h * 0.055
    ctx.lineTo(0, base - env.h * 0.012)
    // irregular treeline rather than a clean ridge
    for (let i = 0; i <= 14; i++) {
      const u = i / 14
      const x = u * w
      const ridge = base - (peakY - base) * -1 * Math.sin(Math.PI * clamp01((x / w - 0.18) / 0.95))
      const jitter = (seededAt(i, 21) - 0.5) * env.h * 0.012
      ctx.lineTo(x, Math.min(base, ridge + jitter))
    }
    ctx.lineTo(w, base)
    ctx.closePath()
    ctx.fill()
    void peakX
  }

  // --- Parvati: nearer, but still a HILL ---
  // A straight-sided triangle reads as a pyramid sitting on the skyline.
  // Parvati is a low wooded rise: convex flanks, a rounded summit, and a
  // long shallow shoulder running off to one side.
  ctx.globalAlpha = 1
  ctx.fillStyle = rgb(p.hill)
  const sx = w * 0.06          // where the hill starts
  const sw = w * 0.56          // how wide it is
  const summitX = sx + sw * 0.42
  const summitY = base - env.h * 0.072
  ctx.beginPath()
  ctx.moveTo(sx, base)
  ctx.bezierCurveTo(
    sx + sw * 0.16, base - env.h * 0.012,
    summitX - sw * 0.20, summitY + env.h * 0.012,
    summitX, summitY)
  ctx.bezierCurveTo(
    summitX + sw * 0.22, summitY + env.h * 0.016,
    sx + sw * 0.76, base - env.h * 0.020,
    sx + sw, base)
  ctx.closePath()
  ctx.fill()

  // the faint line of the steps running up its face
  ctx.globalAlpha = 0.18 * templeLightAlpha(env.t)
  ctx.strokeStyle = rgb(p.templeLight)
  ctx.lineWidth = Math.max(0.6, w * 0.0018)
  ctx.beginPath()
  ctx.moveTo(sx + sw * 0.86, base)
  ctx.lineTo(summitX + w * 0.012, summitY + env.h * 0.008)
  ctx.stroke()

  // the shrine itself, and its light
  const la = templeLightAlpha(env.t)
  const r = Math.max(2.2, w * 0.006)
  ctx.globalAlpha = 1
  ctx.fillStyle = rgb(p.hill)
  ctx.fillRect(summitX - r, summitY - r * 1.8, r * 2, r * 1.8)
  const glow = ctx.createRadialGradient(summitX, summitY - r, 0, summitX, summitY - r, r * 5)
  glow.addColorStop(0, rgb(p.templeLight, 0.95 * la))
  glow.addColorStop(1, rgb(p.templeLight, 0))
  ctx.fillStyle = glow
  ctx.beginPath()
  ctx.arc(summitX, summitY - r, r * 5, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = la
  ctx.fillStyle = rgb(p.templeLight)
  ctx.beginPath()
  ctx.arc(summitX, summitY - r, r * 0.55, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1
}
