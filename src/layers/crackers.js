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

export function crackerBursts (t, frozen = false) {
  const n = burstCount(t)
  const midnight = t >= MIDNIGHT
  const out = []
  for (let i = 0; i < n; i++) {
    const phase = seededAt(i, 90)
    const speed = 1.6 + seededAt(i, 91) * 1.8
    const age = frozen ? phase : ((t * 24 * speed + phase) % 1)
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

/** The sparks themselves, up in the sky behind everything. */
export function drawCrackers (ctx, env) {
  const { w, h, t, horizonY } = env
  ctx._layer?.('crackers')
  const bursts = crackerBursts(t, env.reduced)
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

    // Sparks, not spokes. Straight lines radiating from a centre read as a
    // spider or a snowflake -- the shape the eye finds in symmetry -- and
    // they were doing exactly that against the sky. A firework is a cloud of
    // separate embers at uneven angles and speeds, dimming as they fall.
    ctx.globalAlpha = alpha
    ctx.fillStyle = b.deep ? 'rgb(255,206,128)' : 'rgb(255,238,206)'
    const er = Math.max(0.7, w * (b.deep ? 0.0030 : 0.0019))
    for (let k = 0; k < perBurst; k++) {
      const a = (k / perBurst) * Math.PI * 2 + (seededAt(bi * 97 + k, 95) - 0.5) * 0.9
      const rr = r * (0.48 + seededAt(bi * 97 + k, 96) * 0.70)
      const sag = r * 0.30 * b.age * b.age            // gravity, late in the life
      ctx.beginPath()
      ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr + sag,
        er * (1 - 0.35 * b.age), 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.globalAlpha = 1
  void h
}

/** The light they throw onto the parapets and the wires. Drawn AFTER the city:
 *  behind it, the glow is occluded by the very rooftops it should be lighting. */
export function drawCrackerGlow (ctx, env) {
  const { w, t, horizonY } = env
  ctx._layer?.('crackers-glow')
  const bursts = crackerBursts(t, env.reduced)
  if (!bursts.length) return
  const skyH = horizonY
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  for (const b of bursts) {
    const life = Math.pow(1 - b.age, 2.4)
    if (life < 0.02) continue
    const cx = b.x * w
    const cy = b.y * skyH
    const r = skyH * 0.09 * b.scale * (0.35 + 0.65 * b.age)
    const alpha = clamp01(life * (b.deep ? 0.85 : 0.7))
    const glowR = r * 3.2
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowR)
    g.addColorStop(0, `rgba(255,228,170,${0.26 * alpha})`)
    g.addColorStop(1, 'rgba(255,210,140,0)')
    ctx.fillStyle = g
    ctx.fillRect(cx - glowR, cy - glowR, glowR * 2, glowR * 2)
  }
  ctx.restore()
  ctx.globalAlpha = 1
}

/**
 * Which bursts have just popped between two frames.
 *
 * The sound and the picture used to come from different places: the sky
 * burst continuously from a seeded function while five fixed cues played
 * underneath, so you saw flashes in silence and heard bangs on an empty
 * sky. The audio now follows the picture -- a burst pops when its age
 * wraps, and that is the frame it makes its noise.
 */
export function poppedIndices (prev, now) {
  const out = []
  if (!prev || !prev.length) return out
  for (let i = 0; i < now.length && i < prev.length; i++) {
    if (now[i].age < prev[i].age) out.push(i)
  }
  return out
}
