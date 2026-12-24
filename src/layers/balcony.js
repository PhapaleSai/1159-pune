/**
 * Where he is standing.
 *
 * Not a window frame any more: a balcony rail at the bottom of the frame,
 * with the city falling away beyond it. The rail is the only thing in the
 * foreground, and it is there to say "you are high up and outside", not to
 * be looked at.
 */
import { range, clamp01 } from '../core/ease.js'
import { drawBoy } from './boy.js'

/** How much of the frame the rail occupies, bottom up. */
export const RAIL_Y = 0.845

/** Fog rolls in to cover a change of scene and thins again after it. */
export function fogAt (t, s = 0) {
  const evening = 0.18 + 0.30 * range(t, 0.1, 0.55)
  // banks that pass through on the cuts, so a scene can change inside one
  const pass = Math.max(
    0.55 * (1 - Math.abs(s - 0.205) / 0.045),
    0.45 * (1 - Math.abs(s - 0.640) / 0.050)
  )
  return clamp01(evening + Math.max(0, pass)) * (1 - 0.45 * range(t, 0.90, 1.0))
}

export function drawFog (ctx, env) {
  ctx._layer?.('fog')
  const { w, h, p, s, t } = env
  const amount = fogAt(t, s)
  if (amount <= 0.01) return
  const ck = env.reduced ? 0 : (env.clock || 0)

  // three banks at different heights, drifting at different speeds: wind
  for (let i = 0; i < 3; i++) {
    const y = h * (0.58 + i * 0.09)
    const drift = ((ck * (0.010 + i * 0.006) + i * 0.37) % 1.6 - 0.3) * w
    const band = ctx.createLinearGradient(0, y - h * 0.09, 0, y + h * 0.11)
    band.addColorStop(0, `rgba(${p.haze?.[0] ?? 150},${p.haze?.[1] ?? 150},${p.haze?.[2] ?? 175},0)`)
    band.addColorStop(0.5, `rgba(${p.haze?.[0] ?? 150},${p.haze?.[1] ?? 150},${p.haze?.[2] ?? 175},${0.20 * amount})`)
    band.addColorStop(1, 'rgba(150,150,175,0)')
    ctx.save()
    ctx.translate(drift * 0.12, 0)
    ctx.fillStyle = band
    ctx.fillRect(-w * 0.2, y - h * 0.09, w * 1.4, h * 0.20)
    ctx.restore()
  }
}

export function drawBalcony (ctx, env) {
  ctx._layer?.('balcony')
  const { w, h, reduced } = env
  const ck = reduced ? 0 : (env.clock || 0)
  const railY = h * RAIL_Y

  // the floor of the balcony, and the dark of the flat behind him
  // opaque: the city was showing through the floor he is standing on
  const floor = ctx.createLinearGradient(0, railY, 0, h)
  floor.addColorStop(0, 'rgb(13,13,19)')
  floor.addColorStop(1, 'rgb(5,5,9)')
  ctx.fillStyle = floor
  ctx.fillRect(0, railY, w, h - railY)

  // SHADOW RULE out here: the light is the city, and the city is BELOW him.
  // So the rail is lit along its underside and dark on top, and the floor
  // catches a band of that glow at its leading edge rather than being
  // uniformly dark. Lighting this from above would make the balcony read as
  // a daylight set at midnight.
  const upglow = ctx.createLinearGradient(0, railY + h * 0.012, 0, railY - h * 0.02)
  upglow.addColorStop(0, 'rgba(0,0,0,0)')
  upglow.addColorStop(1, 'rgba(236,168,96,0.11)')
  ctx.fillStyle = upglow
  ctx.fillRect(0, railY - h * 0.02, w, h * 0.032)

  // --- him, at the rail ---
  //
  // He was not here at all. Every balcony shot was an empty balcony: the
  // whole point of the film is a boy on top of the city looking at it, and
  // the boy was missing from it. He stands a little left of centre with
  // his back to us, so we are looking at what he is looking at.
  const out = env.outside == null ? 1 : env.outside
  if (out > 0.01) {
    const bh = h * 0.165
    const bx = w * 0.33
    const by = railY + h * 0.022
    ctx.save()
    ctx.globalAlpha = out
    // his shadow on the balcony floor
    ctx.fillStyle = 'rgba(0,0,0,0.40)'
    ctx.beginPath()
    ctx.ellipse(bx, by + h * 0.004, bh * 0.20, bh * 0.035, 0, 0, Math.PI * 2)
    ctx.fill()
    drawBoy(ctx, { x: bx, y: by, h: bh, pose: 'stand-back', clock: ck, reduced })
    // An additive rectangle over him read as a pane of glass. The light the
    // city throws on him belongs ON him, and boy.js already shades him.
    ctx.restore()
  }

  // the rail: a top bar, a lower bar, and the uprights between them
  const topY = railY - h * 0.055
  ctx.strokeStyle = 'rgba(14,13,18,0.95)'
  ctx.lineWidth = Math.max(2, h * 0.0075)
  ctx.beginPath()
  ctx.moveTo(0, topY)
  ctx.lineTo(w, topY)
  ctx.stroke()
  ctx.lineWidth = Math.max(1.5, h * 0.004)
  ctx.beginPath()
  ctx.moveTo(0, topY + h * 0.030)
  ctx.lineTo(w, topY + h * 0.030)
  ctx.stroke()
  // the underside of the top bar, catching the city
  ctx.strokeStyle = 'rgba(232,170,104,0.30)'
  ctx.lineWidth = Math.max(1, h * 0.0016)
  ctx.beginPath()
  ctx.moveTo(0, topY + Math.max(1.4, h * 0.0046))
  ctx.lineTo(w, topY + Math.max(1.4, h * 0.0046))
  ctx.stroke()

  ctx.strokeStyle = 'rgba(14,13,18,0.95)'
  ctx.lineWidth = Math.max(1.2, w * 0.006)
  const n = Math.max(7, Math.round(w / 46))
  for (let i = 0; i <= n; i++) {
    const x = (i / n) * w
    ctx.beginPath()
    ctx.moveTo(x, topY)
    ctx.lineTo(x, railY)
    ctx.stroke()
  }

  // a string of lights along the rail, moving in the wind
  for (let i = 0; i <= n * 2; i++) {
    const u = i / (n * 2)
    const sway = reduced ? 0 : Math.sin(ck * 1.1 + u * 7) * h * 0.004
    const x = u * w
    const y = topY - h * 0.012 + Math.sin(u * Math.PI * 3) * h * 0.006 + sway
    const on = (i % 3 !== 1)
    ctx.fillStyle = on ? 'rgba(255,196,120,0.75)' : 'rgba(150,196,255,0.5)'
    ctx.beginPath()
    ctx.arc(x, y, Math.max(1, w * 0.0042), 0, Math.PI * 2)
    ctx.fill()
  }
}
