// The ember at the glass, and the message written in its sparks.
import { clamp01, lerp } from '../core/ease.js'
import { seededAt } from '../core/rand.js'

export function drawFinale (ctx, env) {
  const fin = env.finaleState
  const f = env.finale
  if (!fin || f <= 0) return
  ctx._layer?.('finale')

  const { w, h, frame } = env
  const e = fin.ember
  const ex = frame.x + frame.w * e.x
  const ey = frame.y + frame.h * e.y
  const base = Math.max(3, Math.min(w, h) * 0.012)

  ctx.save()
  ctx.globalCompositeOperation = 'lighter'

  if (!fin.burst) {
    // one ember, drifting up and settling against the glass
    const pulse = e.pulse && !env.reduced ? 0.78 + 0.22 * Math.sin(env.clock * 4) : 1
    const r = base * e.r * pulse
    const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, r * 7)
    g.addColorStop(0, 'rgba(255,248,222,0.95)')
    g.addColorStop(0.25, 'rgba(255,206,128,0.5)')
    g.addColorStop(1, 'rgba(255,180,90,0)')
    ctx.fillStyle = g
    ctx.fillRect(ex - r * 7, ey - r * 7, r * 14, r * 14)
    ctx.fillStyle = 'rgba(255,252,238,0.95)'
    ctx.beginPath()
    ctx.arc(ex, ey, r * 0.55, 0, Math.PI * 2)
    ctx.fill()
    // a trail of smaller sparks behind it
    for (let i = 0; i < 7; i++) {
      const u = (i + 1) / 8
      const tx = ex + (0.78 - e.x) * frame.w * u * 0.5
      const ty = ey + (1.02 - e.y) * frame.h * u * 0.5
      ctx.fillStyle = `rgba(255,210,140,${0.30 * (1 - u)})`
      ctx.beginPath()
      ctx.arc(tx, ty, r * 0.30 * (1 - u), 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.restore()
    return
  }

  // --- it has been touched: the sparks find the words ---
  const pts = fin.points
  const p = fin.progress
  if (!pts || !pts.length) { ctx.restore(); return }

  const bx = frame.x + frame.w * 0.50
  const by = frame.y + frame.h * 0.46
  const flash = Math.pow(1 - clamp01(p * 4), 3)
  if (flash > 0.01) {
    const fr = Math.min(w, h) * 0.5 * (0.2 + p * 3)
    const g = ctx.createRadialGradient(bx, by, 0, bx, by, fr)
    g.addColorStop(0, `rgba(255,250,232,${0.75 * flash})`)
    g.addColorStop(1, 'rgba(255,200,120,0)')
    ctx.fillStyle = g
    ctx.fillRect(bx - fr, by - fr, fr * 2, fr * 2)
  }

  const dot = Math.max(1.4, Math.min(w, h) * 0.0042)
  for (let i = 0; i < pts.length; i++) {
    const pt = pts[i]
    // each spark leaves the burst at its own angle and settles into place
    const delay = seededAt(i, 151) * 0.35
    const u = clamp01((p - delay) / (1 - delay))
    const ease = 1 - Math.pow(1 - u, 3)
    const ang = seededAt(i, 152) * Math.PI * 2
    const throwR = Math.min(w, h) * 0.22 * (0.4 + seededAt(i, 153) * 0.6)
    // the message sits across the middle of the glass, not the whole pane
    const tx = frame.x + frame.w * (0.08 + pt.x * 0.84)
    const ty = frame.y + frame.h * (0.26 + pt.y * 0.46)
    const fx = lerp(bx + Math.cos(ang) * throwR * (1 - ease), tx, ease)
    const fy = lerp(by + Math.sin(ang) * throwR * (1 - ease), ty, ease)
    const settled = u > 0.98
    // Settled sparks are still burning: they breathe and drift a little.
    // Frozen, the greeting stops being made of fire and becomes a font.
    const ck = env.reduced ? 0 : (env.clock || 0)
    const twinkle = env.reduced ? 1 : 0.72 + 0.28 * Math.sin(ck * 3.4 + i * 0.7)
    const driftX = settled && !env.reduced ? Math.sin(ck * 1.3 + i) * dot * 0.55 : 0
    const driftY = settled && !env.reduced ? Math.cos(ck * 1.1 + i * 1.7) * dot * 0.45 : 0
    ctx.fillStyle = settled
      ? `rgba(255,246,224,${0.92 * twinkle})`
      : `rgba(255,214,150,${(0.35 + 0.6 * u) * twinkle})`
    ctx.beginPath()
    ctx.arc(fx + driftX, fy + driftY, dot * (settled ? 0.85 + 0.3 * twinkle : 1.5 - u * 0.5), 0, Math.PI * 2)
    ctx.fill()
  }

  // --- the night goes on celebrating behind the words ---
  for (const b of skyBursts(env.clock || 0, env.reduced)) {
    const sx = frame.x + frame.w * b.x
    const sy = frame.y + frame.h * b.y
    const sr = Math.min(w, h) * 0.13 * b.size
    const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 1.5)
    halo.addColorStop(0, `rgba(255,236,196,${0.18 * b.life})`)
    halo.addColorStop(1, 'rgba(255,190,110,0)')
    ctx.fillStyle = halo
    ctx.fillRect(sx - sr * 1.5, sy - sr * 1.5, sr * 3, sr * 3)
    ctx.strokeStyle = `rgba(255,228,180,${0.5 * b.life})`
    ctx.lineWidth = Math.max(0.8, dot * 0.5)
    for (let k = 0; k < 11; k++) {
      const a = (k / 11) * Math.PI * 2 + b.spin
      ctx.beginPath()
      ctx.moveTo(sx + Math.cos(a) * sr * 0.25, sy + Math.sin(a) * sr * 0.25)
      ctx.lineTo(sx + Math.cos(a) * sr * b.open, sy + Math.sin(a) * sr * b.open)
      ctx.stroke()
    }
  }

  ctx.restore()
}

/**
 * Fireworks going up behind the message, for as long as anyone is looking.
 * A pure function of the wall clock, so it never accumulates state and
 * never stops while the last frame is held.
 */
export function skyBursts (clock, reduced) {
  if (reduced) return []
  const out = []
  const PERIOD = 1.9
  for (let n = -2; n <= 0; n++) {
    const idx = Math.floor(clock / PERIOD) + n
    if (idx < 0) continue
    const age = clock - idx * PERIOD
    if (age < 0 || age > 2.6) continue
    const life = Math.pow(1 - age / 2.6, 1.6)
    out.push({
      x: 0.12 + seededAt(idx, 311) * 0.76,
      y: 0.08 + seededAt(idx, 312) * 0.34,
      size: 0.7 + seededAt(idx, 313) * 0.8,
      spin: seededAt(idx, 314) * Math.PI,
      open: 0.35 + 0.65 * Math.min(1, age / 0.5),
      life
    })
  }
  return out
}
