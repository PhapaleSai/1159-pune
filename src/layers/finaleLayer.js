// The spark that comes to his hand, and the sky it sets off. The words it
// writes are in greeting.js.
import { clamp01 } from '../core/ease.js'
import { emberAt } from '../finale.js'
import { hillLayout } from './hilltop.js'
import { seededAt } from '../core/rand.js'

/**
 * Where the spark actually is on the canvas. Its path is a shape; the end of
 * it is bent to land just off his outstretched hand, wherever the layout has
 * put him on this screen.
 */
export function emberPoint (e, env) {
  const { hand, H } = hillLayout(env.w, env.h)
  const end = emberAt(1)
  const k = e.drift ?? 1
  return {
    ex: env.w * e.x + (hand.x + H * 0.09 - env.w * end.x) * k,
    ey: env.h * e.y + (hand.y - H * 0.09 - env.h * end.y) * k
  }
}

/** The "tap the spark" label waits until the spark has stopped moving. */
export function emberLabelAt (ember, drift) {
  if (!ember || !ember.pulse) return 0
  const settled = Math.max(0, Math.min(1, ((drift ?? 1) - 0.82) / 0.14))
  return settled * 0.92
}

export function drawFinale (ctx, env) {
  const fin = env.finaleState
  const f = env.finale
  if (!fin || f <= 0) return
  ctx._layer?.('finale')

  const { w, h, frame } = env
  const e = fin.ember
  const { ex, ey } = emberPoint(e, env)
  const base = Math.max(3, Math.min(w, h) * 0.017)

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
      // back along the way it came: up out of the valley, low and to
      // the right. These offsets were in frame units while the ember
      // moved to whole-canvas units, so the trail pointed off at an
      // angle of its own.
      const tx = ex + (0.94 - e.x) * w * u * 0.55
      const ty = ey + (0.925 - e.y) * h * u * 0.55
      ctx.fillStyle = `rgba(255,210,140,${0.30 * (1 - u)})`
      ctx.beginPath()
      ctx.arc(tx, ty, r * 0.30 * (1 - u), 0, Math.PI * 2)
      ctx.fill()
    }

    // --- what to do with it ---
    //
    // The one thing the viewer has to DO in this entire film, and until
    // now nothing on screen said so. It waits for the ember to settle:
    // an instruction attached to something still crossing the frame is
    // an instruction about a moving target.
    const lab = emberLabelAt(e, e.drift ?? 1)
    if (lab > 0.01) {
      ctx.globalCompositeOperation = 'source-over'
      const fs = Math.max(16, Math.min(w, h) * 0.044)
      ctx.font = `${Math.round(fs)}px 'EB Garamond', Georgia, serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const label = 'tap the spark'
      const tw = ctx.measureText ? ctx.measureText(label).width : fs * 6
      const padX = fs * 0.85
      // Above and to the right, in clear sky. Directly under the ember
      // it landed on top of the friend sitting there -- the ember comes
      // to his shoulder now, and his shoulder has people around it.
      const lx = ex + Math.min(w * 0.17, tw * 0.5 + fs * 2.2)
      const ly = ey - fs * 2.0
      ctx.globalAlpha = lab
      // a plate, because this sits over a city made of lights
      ctx.fillStyle = 'rgba(8,8,14,0.58)'
      const pw = tw + padX * 2
      const ph = fs * 1.9
      const rad = ph / 2
      ctx.beginPath()
      ctx.moveTo(lx - pw / 2 + rad, ly - ph / 2)
      ctx.lineTo(lx + pw / 2 - rad, ly - ph / 2)
      ctx.arc(lx + pw / 2 - rad, ly, rad, -Math.PI / 2, Math.PI / 2)
      ctx.lineTo(lx - pw / 2 + rad, ly + ph / 2)
      ctx.arc(lx - pw / 2 + rad, ly, rad, Math.PI / 2, -Math.PI / 2)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = 'rgba(252,246,232,0.95)'
      ctx.fillText(label, lx, ly)
      ctx.globalAlpha = 1
    }

    ctx.restore()
    return
  }

  // --- it has been touched ---
  const p = fin.progress
  const flash = Math.pow(1 - clamp01(p * 3), 2)
  if (flash > 0.01) {
    const fr = Math.max(w, h) * (0.25 + p * 1.6)
    const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, fr)
    g.addColorStop(0, `rgba(255,250,232,${0.85 * flash})`)
    g.addColorStop(1, 'rgba(255,200,120,0)')
    ctx.fillStyle = g
    ctx.fillRect(ex - fr, ey - fr, fr * 2, fr * 2)
  }
  const dot = Math.max(1.4, Math.min(w, h) * 0.0034)

  // --- the night goes on celebrating behind the words ---
  for (const b of skyBursts(env.clock || 0, env.reduced)) {
    const sx = frame.x + frame.w * b.x
    const sy = frame.y + frame.h * b.y

    if (b.rising) {
      // --- the shell on its way up ---
      // A burst that simply appears in the sky is a flash. The climb is
      // what makes it a firework, and the trail is what you actually
      // follow with your eyes.
      const tr = Math.max(1.0, dot * 0.9)
      for (let k = 0; k < 7; k++) {
        const u = k / 7
        const ty2 = sy + frame.h * 0.035 * u
        ctx.fillStyle = `rgba(255,${206 - k * 8},${150 - k * 12},${b.life * 0.55 * (1 - u)})`
        ctx.beginPath()
        ctx.arc(sx + (seededAt(b.seed * 5 + k, 318) - 0.5) * tr * 2, ty2, tr * (1 - u * 0.7), 0, Math.PI * 2)
        ctx.fill()
      }
      const hg = ctx.createRadialGradient(sx, sy, 0, sx, sy, tr * 9)
      hg.addColorStop(0, `rgba(255,238,200,${0.42 * b.life})`)
      hg.addColorStop(1, 'rgba(255,200,130,0)')
      ctx.fillStyle = hg
      ctx.fillRect(sx - tr * 9, sy - tr * 9, tr * 18, tr * 18)
      continue
    }

    // --- the burst ---
    const sr = Math.min(w, h) * 0.13 * b.size
    const hue = b.hue ?? 38
    const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, sr * 1.6)
    halo.addColorStop(0, `hsla(${hue}, 92%, 74%, ${0.20 * b.life})`)
    halo.addColorStop(1, `hsla(${hue}, 92%, 60%, 0)`)
    ctx.fillStyle = halo
    ctx.fillRect(sx - sr * 1.6, sy - sr * 1.6, sr * 3.2, sr * 3.2)
    // A shell of embers, NOT a wheel of symmetric spokes. Eleven straight
    // lines radiating from a point is a spider, and it read as one.
    // A real burst is a lot of individual sparks at uneven angles and
    // uneven speeds, slowing and falling as they go.
    const n = 38
    for (let k = 0; k < n; k++) {
      const jitter = (seededAt(k + b.seed * 7, 311) - 0.5) * 0.30
      const a = (k / n) * Math.PI * 2 + b.spin + jitter
      const reach = sr * b.open * (0.55 + seededAt(k + b.seed * 7, 312) * 0.62)
      const px = sx + Math.cos(a) * reach
      // gravity takes them before the light goes
      const py = sy + Math.sin(a) * reach + sr * 0.55 * b.open * b.open
      const fade = b.life * (0.45 + seededAt(k + b.seed * 7, 313) * 0.55)
      // They cool as they fall: an ember that keeps its colour to the end
      // reads as a dot of paint rather than as something burning out.
      const cool = Math.min(1, b.open * 0.8)
      ctx.fillStyle = `hsla(${hue + cool * 10}, ${Math.round(94 - cool * 34)}%, ${Math.round(78 - cool * 18)}%, ${fade})`
      ctx.beginPath()
      ctx.arc(px, py, Math.max(0.9, dot * (0.9 - b.open * 0.35)), 0, Math.PI * 2)
      ctx.fill()
    }
  }

  ctx.restore()
}

/**
 * Fireworks going up behind the message, for as long as anyone is looking.
 * A pure function of the wall clock, so it never accumulates state and
 * never stops while the last frame is held.
 */
/**
 * Everything in the sky at the end of the film.
 *
 * At midnight the whole city is letting them off, and two faint puffs at
 * a time is a quiet Tuesday. Three shells go up on every period now, at
 * their own heights, in their own colours, and each one is THROWN from
 * the rooftops first -- a burst that simply appears in the sky is a
 * flash; one that rises, slows and then opens is a firework.
 */
export function skyBursts (clock, reduced) {
  if (reduced) return []
  const out = []
  const PERIOD = 1.15
  const RISE = 0.85          // how long it spends climbing
  const LIFE = 2.9           // and burning afterwards
  // Four colours, warm-biased: a sky of evenly spread hues reads as a
  // colour chart rather than as fireworks.
  const HUES = [38, 14, 322, 196, 48, 268]
  for (let n = -4; n <= 0; n++) {
    const slot = Math.floor(clock / PERIOD) + n
    if (slot < 0) continue
    for (let k = 0; k < 3; k++) {
      const idx = slot * 3 + k
      const stagger = seededAt(idx, 315) * PERIOD * 0.9
      const age = clock - (slot * PERIOD + stagger)
      if (age < 0 || age > RISE + LIFE) continue
      const peakY = 0.07 + seededAt(idx, 312) * 0.33
      const x = 0.07 + seededAt(idx, 311) * 0.86
      if (age < RISE) {
        // climbing: fast at first, almost stalled at the top
        const u = age / RISE
        const ease = 1 - Math.pow(1 - u, 2.4)
        out.push({
          rising: true,
          x,
          y: 0.98 + (peakY - 0.98) * ease,
          size: 0.16,
          spin: 0,
          open: 0,
          hue: HUES[idx % HUES.length],
          seed: idx,
          life: 0.35 + 0.65 * (1 - u)
        })
        continue
      }
      const burn = age - RISE
      out.push({
        rising: false,
        x,
        y: peakY,
        size: 0.7 + seededAt(idx, 313) * 0.9,
        spin: seededAt(idx, 314) * Math.PI,
        open: 0.30 + 0.70 * Math.min(1, burn / 0.45),
        hue: HUES[idx % HUES.length],
        seed: idx,
        life: Math.pow(1 - burn / LIFE, 1.6)
      })
    }
  }
  return out
}
