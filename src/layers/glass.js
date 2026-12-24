// The glass and the room. Dew and condensation -- never frost, never snow:
// this is a Pune winter, and faking snow would make the film look borrowed.
//
// The reflection is the key visual idea. A second, dimmer pass of the room
// composited over the glass, whose opacity falls as the outside brightens.
// It is what sells "I am inside looking out". At midnight it returns for one
// moment, and the room behind is empty -- the viewer is AT the window.
import { rgb } from '../core/palette.js'
import { range, clamp01, lerp } from '../core/ease.js'
import { seededAt } from '../core/rand.js'

/** Late-December Pune haze, thickening until the far roofline dissolves, then
 *  thinning a little at midnight so the crackers are not seen through milk. */
export const hazeAt = (t) => range(t, 0.30, 0.82) * (1 - 0.42 * range(t, 0.90, 1.0))

/** Dew accretes from the corners and never recedes. */
export const dewAt = (t) => range(t, 0.18, 0.85)

export function reflectionAlpha (t) {
  const fading = 0.72 * (1 - range(t, 0.05, 0.55))
  const returning = 0.50 * range(t, 0.94, 0.99)
  return clamp01(Math.max(fading, returning))
}

export function drawHaze (ctx, env) {
  const { w, h, p, horizonY } = env
  ctx._layer?.('haze')
  const a = hazeAt(env.t)
  if (a <= 0.001) return
  // A flat composited wash, densest at the horizon. No ctx.filter, no
  // shadowBlur: both are frame killers on a mid-range phone.
  const g = ctx.createLinearGradient(0, horizonY - h * 0.10, 0, horizonY + h * 0.22)
  g.addColorStop(0, rgb(p.haze, 0))
  g.addColorStop(0.45, rgb(p.haze, 0.42 * a))
  g.addColorStop(1, rgb(p.haze, 0.16 * a))
  ctx.fillStyle = g
  ctx.fillRect(0, horizonY - h * 0.10, w, h * 0.32)
}

export function drawGlass (ctx, env) {
  const { w, h, p, frame, t } = env
  ctx._layer?.('glass')

  // --- dew and condensation, from the corners inward ---
  const d = dewAt(t)
  if (d > 0.01) {
    const corners = [
      [frame.x, frame.y], [frame.x + frame.w, frame.y],
      [frame.x, frame.y + frame.h], [frame.x + frame.w, frame.y + frame.h]
    ]
    const reach = Math.min(frame.w, frame.h) * (0.22 + 0.30 * d)
    for (const [cx, cy] of corners) {
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, reach)
      g.addColorStop(0, rgb(p.windowCool, 0.16 * d))
      g.addColorStop(1, rgb(p.windowCool, 0))
      ctx.fillStyle = g
      ctx.fillRect(cx - reach, cy - reach, reach * 2, reach * 2)
    }
    // a few condensation beads along the bottom edge
    for (let i = 0; i < 18; i++) {
      const bx = frame.x + seededAt(i, 71) * frame.w
      const by = frame.y + frame.h - seededAt(i, 72) * frame.h * 0.06
      const r = (0.6 + seededAt(i, 73) * 1.4) * (w / 390)
      ctx.globalAlpha = clamp01(0.35 * d)
      ctx.fillStyle = rgb(p.windowCool)
      ctx.beginPath()
      ctx.arc(bx, by, r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  }

  // --- the reflection of the room, over the glass ---
  const ra = reflectionAlpha(t)
  if (ra > 0.005) {
    ctx.save()
    ctx.globalAlpha = ra
    const g = ctx.createLinearGradient(0, frame.y, 0, frame.y + frame.h)
    g.addColorStop(0, rgb(p.glass, 0.95))
    g.addColorStop(0.6, rgb(p.glass, 0.45))
    g.addColorStop(1, rgb(p.glass, 0.85))
    ctx.fillStyle = g
    ctx.fillRect(frame.x, frame.y, frame.w, frame.h)

    // The room behind, suggested. Before midnight there is a lamp and a chair.
    // From t 0.95 the room is EMPTY: the viewer is at the window, not watching it.
    if (t < 0.95) {
      ctx.fillStyle = rgb(p.windowWarm, 0.30)
      ctx.fillRect(frame.x + frame.w * 0.70, frame.y + frame.h * 0.30, frame.w * 0.06, frame.h * 0.22)
      ctx.fillStyle = rgb(p.glass, 0.7)
      ctx.fillRect(frame.x + frame.w * 0.12, frame.y + frame.h * 0.52, frame.w * 0.18, frame.h * 0.34)
    }
    ctx.restore()
    ctx.globalAlpha = 1
  }
  void h
}

export function drawRoom (ctx, env) {
  const { w, h, p, frame } = env
  ctx._layer?.('room')

  // Everything outside the window frame is the dark room: four rects, not a
  // clip, so the canvas is never read back.
  ctx.fillStyle = 'rgb(5,6,13)'
  ctx.fillRect(0, 0, w, frame.y)
  ctx.fillRect(0, frame.y + frame.h, w, h - frame.y - frame.h)
  ctx.fillRect(0, frame.y, frame.x, frame.h)
  ctx.fillRect(frame.x + frame.w, frame.y, w - frame.x - frame.w, frame.h)

  // the frame itself, and the glazing bars
  const bar = Math.max(2, w * 0.009)
  ctx.fillStyle = 'rgb(16,15,22)'
  ctx.fillRect(frame.x - bar, frame.y - bar, frame.w + bar * 2, bar)
  ctx.fillRect(frame.x - bar, frame.y + frame.h, frame.w + bar * 2, bar)
  ctx.fillRect(frame.x - bar, frame.y, bar, frame.h)
  ctx.fillRect(frame.x + frame.w, frame.y, bar, frame.h)
  ctx.fillRect(frame.x + frame.w / 2 - bar / 2, frame.y, bar, frame.h)
  ctx.fillRect(frame.x, frame.y + frame.h * 0.42 - bar / 2, frame.w, bar)

  // sill
  ctx.fillStyle = 'rgb(22,20,28)'
  ctx.fillRect(frame.x - bar * 2, frame.y + frame.h + bar, frame.w + bar * 4, bar * 1.8)

  // a vignette so the eye goes to the glass
  const v = ctx.createRadialGradient(w / 2, frame.y + frame.h / 2, Math.min(w, h) * 0.25, w / 2, frame.y + frame.h / 2, Math.max(w, h) * 0.78)
  v.addColorStop(0, 'rgba(0,0,0,0)')
  v.addColorStop(1, 'rgba(0,0,0,0.72)')
  ctx.fillStyle = v
  ctx.fillRect(0, 0, w, h)
  void p
  void lerp
}
