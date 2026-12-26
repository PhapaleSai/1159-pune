// Crackers, not fireworks. They crackle and stutter; they do not boom.
//
// Bursts are derived from t and a seeded hash, never accumulated, so scrubbing
// the film backwards rewinds them exactly.
import { range, clamp01 } from '../core/ease.js'
import { seededAt } from '../core/rand.js'

const FIRST_POP = 0.20
const MIDNIGHT = 0.92
const MAX_BURSTS = 24

/** Red, blue, green, yellow, purple, pink, orange, sea green. */
export const FIREWORK_HUES = [355, 215, 125, 50, 280, 325, 26, 178]

/** Sparks in the whole sky; fewer on a small screen. Each burst is one fill. */
export const particleBudget = (w) => (w < 480 ? 380 : 760)

function burstCount (t) {
  if (t < FIRST_POP) return 0
  if (t < MIDNIGHT) return 2 + Math.floor(5 * range(t, FIRST_POP, MIDNIGHT))
  return Math.min(MAX_BURSTS, 8 + Math.floor(16 * range(t, MIDNIGHT, 1)))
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
      y: midnight ? 0.10 + seededAt(i, 93) * 0.62 : 0.34 + seededAt(i, 93) * 0.46,
      age,
      hue: FIREWORK_HUES[i % FIREWORK_HUES.length],
      scale: midnight
        ? 0.75 + seededAt(i, 94) * 0.95
        : 0.45 + seededAt(i, 94) * 0.40,
      deep: midnight && seededAt(i, 88) > 0.60
    })
  }
  return out
}

/** The sparks themselves, up in the sky behind everything. */
export function drawCrackers (ctx, env) {
  const { w, h, t, horizonY } = env
  ctx._layer?.('crackers')
  if (env.finaleState?.burst) return       // the film has stopped, and these with it; skyBursts has the sky
  const bursts = crackerBursts(t, env.reduced)
  if (!bursts.length) return

  const budget = particleBudget(w)
  const perBurst = Math.max(12, Math.min(64, Math.floor(budget / bursts.length)))
  const skyH = horizonY

  for (let bi = 0; bi < bursts.length; bi++) {
    const b = bursts[bi]
    const cx = b.x * w
    const cy = b.y * skyH
    // a cracker is bright for an instant, then gone -- a hard attack, fast decay
    const life = Math.pow(1 - b.age, 1.7)
    if (life < 0.02) continue
    const r = skyH * 0.165 * b.scale * (0.35 + 0.65 * b.age)
    const alpha = clamp01(life * (b.deep ? 1 : 0.9))

    // Sparks, not spokes. Straight lines radiating from a centre read as a
    // spider or a snowflake -- the shape the eye finds in symmetry -- and
    // they were doing exactly that against the sky. A firework is a cloud of
    // separate embers at uneven angles and speeds, dimming as they fall.
    ctx.globalAlpha = alpha
    const er = Math.max(1.1, Math.min(w, h) * (b.deep ? 0.0036 : 0.0028)) * (1 - 0.35 * b.age)
    const sag = r * 0.34 * b.age * b.age              // gravity, late in the life
    // an outer shell in its own colour, a heart in the next one along, and
    // a few white-hot sparks: three fills a burst, however many embers
    const sparks = (from, to, near, far, style) => {
      ctx.fillStyle = style
      ctx.beginPath()
      for (let k = from; k < to; k++) {
        const a = (k - from) / (to - from) * Math.PI * 2 + (seededAt(bi * 97 + k, 95) - 0.5) * 0.7
        const rr = r * (near + seededAt(bi * 97 + k, 96) * (far - near))
        const px = cx + Math.cos(a) * rr
        const py = cy + Math.sin(a) * rr + sag * (rr / r)
        ctx.moveTo(px + er, py)
        ctx.arc(px, py, er, 0, Math.PI * 2)
      }
      ctx.fill()
    }
    const heart = FIREWORK_HUES[(bi + 3) % FIREWORK_HUES.length]
    const n1 = Math.round(perBurst * 0.62)
    const n2 = Math.round(perBurst * 0.90)
    sparks(0, n1, 0.70, 1.15, `hsl(${b.hue},100%,64%)`)
    sparks(n1, n2, 0.25, 0.60, `hsl(${heart},100%,74%)`)
    sparks(n2, perBurst, 0.05, 1.0, 'rgb(255,250,236)')
  }
  ctx.globalAlpha = 1
  void h
}

/** The light they throw onto the parapets and the wires. Drawn AFTER the city:
 *  behind it, the glow is occluded by the very rooftops it should be lighting. */
export function drawCrackerGlow (ctx, env) {
  const { w, t, horizonY } = env
  ctx._layer?.('crackers-glow')
  if (env.finaleState?.burst) return       // the film has stopped, and these with it; skyBursts has the sky
  const bursts = crackerBursts(t, env.reduced)
  if (!bursts.length) return
  const skyH = horizonY
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  for (const b of bursts) {
    const life = Math.pow(1 - b.age, 1.7)
    if (life < 0.02) continue
    const cx = b.x * w
    const cy = b.y * skyH
    const r = skyH * 0.165 * b.scale * (0.35 + 0.65 * b.age)
    const alpha = clamp01(life * (b.deep ? 1 : 0.9))
    const glowR = r * 3.2
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowR)
    g.addColorStop(0, `hsla(${b.hue},95%,68%,${0.30 * alpha})`)
    g.addColorStop(1, `hsla(${b.hue},95%,60%,0)`)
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
