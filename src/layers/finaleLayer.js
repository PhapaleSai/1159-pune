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
/**
 * Where the ember actually is on the canvas.
 *
 * It used to be placed inside the inner TITLE frame, while the figures
 * on the hill are placed against the whole canvas. Two different
 * coordinate boxes, so the ember could never reach him however its path
 * was tuned: it settled in open sky well above their heads and read as
 * a floating dot. It is in the same space as the people now.
 */
export function emberPoint (e, env) {
  return { ex: env.w * e.x, ey: env.h * e.y }
}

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

/**
 * Where the block of text sits inside the frame.
 *
 * The sparks' own mapping, pulled out so the solid words can use exactly
 * the same one. They are the same source -- the canvas the points were
 * sampled from -- so if the box matches, the registration is perfect and
 * there is no double image.
 */
/**
 * Where the greeting sits inside the title frame, as fractions of it.
 *
 * ONE source of truth. The sparks are laid out by this and the solid
 * letterforms are composited back by this, and if the two ever disagree
 * the words and the fire they are made of drift apart. It sits high,
 * clear of the moon: lower down the last line ran straight through it
 * and "family" came out with a moon behind the final letters.
 */
export const GREET = { x: 0.08, y: 0.10, w: 0.84, h: 0.40 }

/** A sampled point, placed on the canvas. Same mapping, by construction. */
export function greetPoint (frame, pt) {
  return {
    x: frame.x + frame.w * (GREET.x + pt.x * GREET.w),
    y: frame.y + frame.h * (GREET.y + pt.y * GREET.h)
  }
}

export function greetingBox (frame) {
  return {
    x: frame.x + frame.w * GREET.x,
    y: frame.y + frame.h * GREET.y,
    w: frame.w * GREET.w,
    h: frame.h * GREET.h
  }
}

/**
 * How strongly the solid letterforms are drawn over the sparks.
 *
 * Zero while they are still flying -- the whole point of the animation is
 * that the words are not there yet. It comes up as the last of them
 * arrive, and it is what finally makes the greeting readable rather than
 * decodable.
 */
export function wordsAlphaAt (p) {
  return Math.max(0, Math.min(1, (p - 0.55) / 0.38)) * 0.94
}

export function sparkRadius (frameW, frameH, count, viewMin) {
  if (!count) return 1
  // Mean distance between neighbouring sparks. The 0.18 matters: the
  // sparks are not scattered over the whole block of text, they sit on the
  // letter STROKES, which are about a fifth of it. Measured against the
  // whole block the gaps come out nearly three times too generous, which
  // is how the words still merged after the first attempt at this.
  const spacing = Math.sqrt((frameW * GREET.w * frameH * GREET.h * 0.18) / count)
  return Math.max(1, Math.min(spacing * 0.32, viewMin * 0.0035))
}

export function drawFinale (ctx, env) {
  const fin = env.finaleState
  const f = env.finale
  if (!fin || f <= 0) return
  ctx._layer?.('finale')

  const { w, h, frame } = env
  const e = fin.ember
  // The EMBER is in whole-canvas space, because it has to reach the
  // people on the hill. Everything else here -- the greeting, the
  // sparks, the shells -- is laid out inside the title frame.
  const { ex, ey } = emberPoint(e, env)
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
      const fs = Math.max(11, Math.min(w, h) * 0.036)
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
    const { x: tx, y: ty } = greetPoint(frame, pt)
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

  // --- and the words themselves, over the sparks ---
  //
  // Two goes at this fixed the spark SIZE and then the FONT, and it was
  // still hard to read, because a sentence rendered as a field of dots is
  // a sentence you have to DECODE. This is the very canvas the points
  // were sampled from, drawn back over them: real letterforms, in exact
  // register, with the sparks around them as the fire they are made of.
  const img = fin.image
  const wa = wordsAlphaAt(p)
  if (img && wa > 0.01) {
    const box = greetingBox(frame)
    ctx.save()
    // the heat around the letters first
    ctx.globalCompositeOperation = 'lighter'
    ctx.globalAlpha = wa * 0.34
    const bleed = Math.max(2, Math.min(w, h) * 0.010)
    for (const k of [2.0, 1.0]) {
      const o = bleed * k
      ctx.drawImage(img, box.x - o, box.y - o, box.w + o * 2, box.h + o * 2)
    }
    // then the letters themselves. Still 'lighter': the glyphs are white
    // on transparent, so they add light and the transparent part adds
    // nothing. Tinting them with source-atop painted the whole BOX --
    // that composite applies to everything already under it, which here
    // is the entire night.
    ctx.globalAlpha = wa
    ctx.drawImage(img, box.x, box.y, box.w, box.h)
    ctx.restore()
  }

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
