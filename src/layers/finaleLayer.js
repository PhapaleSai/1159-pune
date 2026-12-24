// The ember at the glass, and the message written in its sparks.
import { clamp01, lerp } from '../core/ease.js'
import { seededAt } from '../core/rand.js'

/**
 * How big one spark is drawn.
 *
 * It has to come from the SPACING between samples, not from the size of the
 * screen. The greeting is sampled every 3px on a fixed 1400px canvas and
 * then stretched across 84% of the frame, so on a wide screen adjacent
 * sparks land only a few pixels apart -- and a dot as wide as the gap is
 * not writing, it is a lit blob. That is why it read on a phone and turned
 * to mush on a laptop.
 */
/**
 * How strongly the "tap the spark" label is drawn.
 *
 * Zero until the ember has finished its journey to the rail. Pointing at
 * something that is still moving tells the viewer to chase it.
 */
export function emberLabelAt (ember, drift) {
  if (!ember || !ember.pulse) return 0
  const settled = Math.max(0, Math.min(1, ((drift ?? 1) - 0.82) / 0.14))
  return settled * 0.92
}

/**
 * How long a spark waits before it sets off, by how far down the block
 * of text it belongs.
 *
 * All three lines landing at once is a flash, not an animation. Each
 * line waits for the one above it, so the greeting WRITES itself.
 */
export function lineDelayAt (py) {
  return 0.06 + Math.min(1, Math.max(0, py)) * 0.42
}

/**
 * The highlight that travels through the settled greeting, 0..1.
 *
 * Once the sparks arrive they must not become a static image: a
 * greeting that has stopped moving is a picture of having burnt rather
 * than something burning. `x` is the position across the block of text.
 */
export function sweepAt (clock, x) {
  const PERIOD = 5.2
  const head = ((clock % PERIOD) / PERIOD) * 1.6 - 0.3   // runs off both ends
  const d = (x - head) / 0.16
  return Math.exp(-d * d)
}

export function sparkRadius (frameW, frameH, count, viewMin) {
  if (!count) return 1
  // Mean distance between neighbouring sparks. The 0.18 matters: the
  // sparks are not scattered over the whole block of text, they sit on the
  // letter STROKES, which are about a fifth of it. Measured against the
  // whole block the gaps come out nearly three times too generous, which
  // is how the words still merged after the first attempt at this.
  const spacing = Math.sqrt((frameW * 0.84 * frameH * 0.42 * 0.18) / count)
  return Math.max(1, Math.min(spacing * 0.32, viewMin * 0.0035))
}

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

    // --- what to do with it ---
    //
    // The one thing the viewer has to DO in this entire film, and until
    // now nothing on screen said so. It waits for the ember to settle:
    // an instruction attached to something still crossing the frame is
    // an instruction about a moving target.
    const lab = emberLabelAt(e, e.drift ?? 1)
    if (lab > 0.01) {
      ctx.globalCompositeOperation = 'source-over'
      const fs = Math.max(11, Math.min(w, h) * 0.036)
      ctx.font = `${Math.round(fs)}px 'EB Garamond', Georgia, serif`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      const label = 'tap the spark'
      const tw = ctx.measureText ? ctx.measureText(label).width : fs * 6
      const padX = fs * 0.85
      const ly = ey + base * e.r * 7.5 + fs * 1.1
      ctx.globalAlpha = lab
      // a plate, because this sits over a city made of lights
      ctx.fillStyle = 'rgba(8,8,14,0.58)'
      const pw = tw + padX * 2
      const ph = fs * 1.9
      const rad = ph / 2
      ctx.beginPath()
      ctx.moveTo(ex - pw / 2 + rad, ly - ph / 2)
      ctx.lineTo(ex + pw / 2 - rad, ly - ph / 2)
      ctx.arc(ex + pw / 2 - rad, ly, rad, -Math.PI / 2, Math.PI / 2)
      ctx.lineTo(ex - pw / 2 + rad, ly + ph / 2)
      ctx.arc(ex - pw / 2 + rad, ly, rad, Math.PI / 2, -Math.PI / 2)
      ctx.closePath()
      ctx.fill()
      ctx.fillStyle = 'rgba(252,246,232,0.95)'
      ctx.fillText(label, ex, ly)
      ctx.globalAlpha = 1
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

  // The spark size has to come from the SPACING between samples, not from
  // the size of the screen. The text is sampled on a fixed 1400px canvas
  // every 3px and then stretched across 84% of the frame, so on a wide
  // screen adjacent sparks land ~4px apart -- and a 4px dot at 4px spacing
  // is not writing, it is a lit blob. That is what was happening on a
  // laptop while the phone looked fine.
  const dot = sparkRadius(frame.w, frame.h, pts.length, Math.min(w, h))

  // A warm pool under the words, so they are lit rather than floating on
  // black. It comes up with them, and it is what makes the greeting read
  // as fire in the air instead of dots on a screen.
  const pool = 0.86 * clamp01((p - 0.35) / 0.4)
  if (pool > 0.01) {
    const pw = frame.w * 0.56
    const ph = frame.h * 0.34
    const cy = frame.y + frame.h * 0.40
    const g2 = ctx.createRadialGradient(bx, cy, 0, bx, cy, Math.max(pw, ph))
    g2.addColorStop(0, `rgba(255,186,96,${0.13 * pool})`)
    g2.addColorStop(0.5, `rgba(240,142,66,${0.065 * pool})`)
    g2.addColorStop(1, 'rgba(220,120,60,0)')
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.fillStyle = g2
    ctx.fillRect(bx - pw * 1.9, cy - ph * 1.9, pw * 3.8, ph * 3.8)
    ctx.restore()
  }

  // Two passes over the sparks: a soft bloom underneath, then the sharp
  // grain on top. One pass alone is either a blur or a stipple; together
  // they look photographed.
  for (let pass = 0; pass < 2; pass++) {
  ctx.save()
  if (pass === 0) ctx.globalCompositeOperation = 'lighter'
  for (let i = 0; i < pts.length; i++) {
    const pt = pts[i]
    // each spark leaves the burst at its own angle and settles into place
    // line by line, with a little scatter inside each line
    const delay = lineDelayAt(pt.y) + seededAt(i, 151) * 0.10
    const u = clamp01((p - delay) / Math.max(0.12, 1 - delay))
    const ease = 1 - Math.pow(1 - u, 3)
    const ang = seededAt(i, 152) * Math.PI * 2
    const throwR = Math.min(w, h) * 0.22 * (0.4 + seededAt(i, 153) * 0.6)
    // the message sits across the middle of the glass, not the whole pane
    const tx = frame.x + frame.w * (0.08 + pt.x * 0.84)
    const ty = frame.y + frame.h * (0.19 + pt.y * 0.42)
    const fx = lerp(bx + Math.cos(ang) * throwR * (1 - ease), tx, ease)
    const fy = lerp(by + Math.sin(ang) * throwR * (1 - ease), ty, ease)
    const settled = u > 0.98
    // Settled sparks are still burning: they breathe and drift a little.
    // Frozen, the greeting stops being made of fire and becomes a font.
    const ck = env.reduced ? 0 : (env.clock || 0)
    const twinkle = env.reduced ? 1 : 0.72 + 0.28 * Math.sin(ck * 3.4 + i * 0.7)
    const driftX = settled && !env.reduced ? Math.sin(ck * 1.3 + i) * dot * 0.55 : 0
    const driftY = settled && !env.reduced ? Math.cos(ck * 1.1 + i * 1.7) * dot * 0.45 : 0
    const r = dot * (settled ? 0.85 + 0.3 * twinkle : 1.5 - u * 0.5)
    if (pass === 0) {
      // the bloom: wide, faint, warm
      ctx.fillStyle = `rgba(255,170,88,${0.042 * twinkle * (0.3 + 0.7 * u)})`
      ctx.beginPath()
      ctx.arc(fx + driftX, fy + driftY, r * 2.0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = `rgba(255,208,132,${0.075 * twinkle * (0.3 + 0.7 * u)})`
      ctx.beginPath()
      ctx.arc(fx + driftX, fy + driftY, r * 1.25, 0, Math.PI * 2)
      ctx.fill()
    } else {
      const sweep = settled && !env.reduced ? sweepAt(ck, pt.x) : 0
      ctx.fillStyle = settled
        ? `rgba(255,${248 - Math.round(sweep * 10)},${230 + Math.round(sweep * 22)},${Math.min(1, 0.95 * twinkle + sweep * 0.5)})`
        : `rgba(255,214,150,${(0.35 + 0.6 * u) * twinkle})`
      ctx.beginPath()
      ctx.arc(fx + driftX, fy + driftY, r * (1 + sweep * 0.45), 0, Math.PI * 2)
      ctx.fill()
    }
  }
  ctx.restore()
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
    // A shell of embers, NOT a wheel of symmetric spokes. Eleven straight
    // lines radiating from a point is a spider, and it read as one.
    // A real burst is a lot of individual sparks at uneven angles and
    // uneven speeds, slowing and falling as they go.
    const n = 34
    for (let k = 0; k < n; k++) {
      const jitter = (seededAt(k + b.seed * 7, 311) - 0.5) * 0.30
      const a = (k / n) * Math.PI * 2 + b.spin + jitter
      const reach = sr * b.open * (0.55 + seededAt(k + b.seed * 7, 312) * 0.62)
      const px = sx + Math.cos(a) * reach
      // gravity takes them before the light goes
      const py = sy + Math.sin(a) * reach + sr * 0.55 * b.open * b.open
      const fade = b.life * (0.45 + seededAt(k + b.seed * 7, 313) * 0.55)
      ctx.fillStyle = `rgba(255,${212 - Math.floor(b.open * 40)},${150 - Math.floor(b.open * 60)},${fade})`
      ctx.beginPath()
      ctx.arc(px, py, Math.max(0.9, dot * (0.85 - b.open * 0.35)), 0, Math.PI * 2)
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
      seed: idx,
      life
    })
  }
  return out
}
