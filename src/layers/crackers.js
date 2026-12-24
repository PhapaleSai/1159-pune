// Crackers, not fireworks. They crackle and stutter; they do not boom.
//
// Bursts are derived from t and a seeded hash, never accumulated, so scrubbing
// the film backwards rewinds them exactly.
import { range, clamp01 } from '../core/ease.js'
import { seededAt } from '../core/rand.js'

const FIRST_POP = 0.20
const MIDNIGHT = 0.92
const MAX_BURSTS = 24

/** Particle budget, halved below 420px wide. */
export const particleBudget = (w) => (w < 420 ? 60 : 120)

function burstCount (t) {
  if (t < FIRST_POP) return 0
  if (t < MIDNIGHT) return 1 + Math.floor(3 * range(t, FIRST_POP, MIDNIGHT))
  return Math.min(MAX_BURSTS, 4 + Math.floor(20 * range(t, MIDNIGHT, 1)))
}

export function crackerBursts (t) {
  const n = burstCount(t)
  const midnight = t >= MIDNIGHT
  const out = []
  for (let i = 0; i < n; i++) {
    const phase = seededAt(i, 90)
    const speed = 1.6 + seededAt(i, 91) * 1.8
    const age = ((t * 24 * speed + phase) % 1)
    out.push({
      x: seededAt(i, 92),
      // early ones sit low over the rooftops; midnight fills the sky above them
      y: midnight ? 0.10 + seededAt(i, 93) * 0.62 : 0.62 + seededAt(i, 93) * 0.26,
      age,
      scale: midnight
        ? 0.60 + seededAt(i, 94) * 0.80
        : 0.25 + seededAt(i, 94) * 0.30,
      deep: midnight && seededAt(i, 88) > 0.60
    })
  }
  return out
}

export function drawCrackers (ctx, env) {
  const { w, h, t, horizonY } = env
  ctx._layer?.('crackers')
  const bursts = crackerBursts(t)
  if (!bursts.length) return

  const budget = particleBudget(w)
  const perBurst = Math.max(4, Math.floor(budget / Math.max(1, bursts.length)))
  const skyH = horizonY

  for (let bi = 0; bi < bursts.length; bi++) {
    const b = bursts[bi]
    const cx = b.x * w
    const cy = b.y * skyH
    // a cracker is bright for an instant, then gone -- a hard attack, fast decay
    const life = Math.pow(1 - b.age, 2.4)
    if (life < 0.02) continue
    const r = skyH * 0.09 * b.scale * (0.35 + 0.65 * b.age)
    const alpha = clamp01(life * (b.deep ? 0.85 : 0.7))

    ctx.globalAlpha = alpha
    ctx.strokeStyle = b.deep ? 'rgb(255,206,128)' : 'rgb(255,238,206)'
    ctx.lineWidth = Math.max(0.6, w * (b.deep ? 0.0022 : 0.0013))
    ctx.beginPath()
    for (let k = 0; k < perBurst; k++) {
      const a = (k / perBurst) * Math.PI * 2 + seededAt(bi * 97 + k, 95) * 0.5
      const rr = r * (0.55 + seededAt(bi * 97 + k, 96) * 0.6)
      ctx.moveTo(cx + Math.cos(a) * rr * 0.35, cy + Math.sin(a) * rr * 0.35)
      ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr)
    }
    ctx.stroke()

    // the flash it throws onto everything below
    const glowR = r * 2.6
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowR)
    g.addColorStop(0, `rgba(255,228,170,${0.30 * alpha})`)
    g.addColorStop(1, 'rgba(255,210,140,0)')
    ctx.fillStyle = g
    const gl = Math.max(0, cx - glowR)
    const gr = Math.min(w, cx + glowR)
    ctx.fillRect(gl, Math.max(0, cy - glowR), gr - gl, glowR * 2)
  }
  ctx.globalAlpha = 1
  void h
}
