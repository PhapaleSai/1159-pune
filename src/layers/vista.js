/**
 * Pune, seen from the top of it.
 *
 * The first cut of this film looked ACROSS a street at a block of flats:
 * a Rear Window set, with the city hidden behind the building opposite.
 * The idea is the opposite of that -- he lives high up, and what he has is
 * the whole city laid out below him. So nothing stands in front: the
 * ground falls away from the balcony and the lights run all the way to the
 * hills.
 *
 * Depth comes from four bands receding to the horizon, each dimmer, bluer
 * and more compressed than the one in front, because that is what haze
 * does to distance.
 */
import { clamp01, lerp, range } from '../core/ease.js'
import { seededAt } from '../core/rand.js'
import { rgb } from '../core/palette.js'

/**
 * Bands of city, FAR to near. Each is drawn as a roofline filled to the
 * bottom of the frame, so a nearer band occludes the one behind it -- which
 * is the only thing that makes a flat canvas read as distance.
 *
 * `y` is the roofline, `depth` how much of the band stays visible before
 * the next one covers it, `dim` how much haze has eaten it.
 */
export const BANDS = [
  { y: 0.452, depth: 0.040, n: 96, dim: 0.80, jag: 0.012, rows: 1 },
  { y: 0.500, depth: 0.060, n: 64, dim: 0.58, jag: 0.020, rows: 2 },
  { y: 0.570, depth: 0.085, n: 42, dim: 0.36, jag: 0.032, rows: 3 },
  { y: 0.665, depth: 0.125, n: 26, dim: 0.15, jag: 0.050, rows: 4 },
  { y: 0.775, depth: 0.160, n: 15, dim: 0.00, jag: 0.072, rows: 4 }
]

/** How much of the city is awake, over the evening. */
export function litFraction (t) {
  return Math.min(1, 0.54 + 0.32 * range(t, 0.0, 0.62) + 0.12 * range(t, 0.86, 1.0))
}

/**
 * A light's brightness. Most of the city just sits there; a few windows go
 * on and off across the evening, which is what makes it look inhabited.
 */
export function lightAt (i, t, lit, reduced, clock) {
  const own = seededAt(i, 701)
  if (own > lit) return 0
  const flick = reduced ? 1 : 0.86 + 0.14 * Math.sin(i * 1.9 + (clock || 0) * 0.7)
  return flick * (0.45 + seededAt(i, 702) * 0.55)
}

export function drawVista (ctx, env) {
  ctx._layer?.('vista')
  const { w, h, t, p, reduced } = env
  const lit = litFraction(t)
  const ck = env.clock || 0

  // The glow a big city puts into the sky above itself. This, more than the
  // lights, is what says "there is a lot of city down there".
  const glow = ctx.createLinearGradient(0, h * 0.26, 0, h * 0.52)
  glow.addColorStop(0, 'rgba(226,150,78,0)')
  glow.addColorStop(1, `rgba(222,140,70,${0.13 + 0.10 * range(t, 0, 0.8)})`)
  ctx.fillStyle = glow
  ctx.fillRect(0, h * 0.26, w, h * 0.28)

  // New Year's Eve over a big city is not a black sky. Violet above, and the
  // orange of a few million lights along the horizon.
  if (env.hill) {
    const dusk = ctx.createLinearGradient(0, 0, 0, h * 0.5)
    dusk.addColorStop(0, 'rgba(58,50,140,0.42)')
    dusk.addColorStop(0.6, 'rgba(138,72,140,0.42)')
    dusk.addColorStop(1, 'rgba(255,146,96,0.62)')
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.fillStyle = dusk
    ctx.fillRect(0, 0, w, h * 0.5)
    ctx.restore()
  }

  let seed = 0
  for (let b = 0; b < BANDS.length; b++) {
    const band = BANDS[b]
    const baseY = h * band.y
    const far = band.dim

    // --- the mass: a roofline, filled all the way down ---
    const tops = []
    ctx.beginPath()
    ctx.moveTo(0, h)
    for (let i = 0; i <= band.n; i++) {
      const x = (i / band.n) * w
      const top = baseY - h * band.jag * seededAt(i + b * 97, 711)
      tops.push(top)
      ctx.lineTo(x, top)
      ctx.lineTo(x + w / band.n, top)
    }
    ctx.lineTo(w, h)
    ctx.closePath()
    // further away is lighter and bluer, because that is what haze does
    const base = p.hillFar
    const hazeMix = (c, i) => Math.round(lerp(c[i] * 0.62, [44, 46, 70][i], far * 0.88))
    ctx.fillStyle = `rgb(${hazeMix(base, 0)},${hazeMix(base, 1)},${hazeMix(base, 2)})`
    ctx.fill()

    // --- its windows, in rows under the roofline ---
    const cell = w / band.n
    const size = Math.max(1, cell * 0.10 * (1 - far * 0.4))
    for (let i = 0; i < band.n; i++) {
      const top = tops[i]
      const cols = Math.max(1, Math.round(cell / (size * 2.6)))
      for (let r = 0; r < band.rows; r++) {
        for (let c = 0; c < cols; c++) {
          const g = lightAt(seed++, t, lit * (1 - far * 0.3), reduced, ck)
          if (g <= 0) continue
          const x = i * cell + (c + 0.5) * (cell / cols) - size / 2
          const y = top + h * band.depth * ((r + 0.7) / (band.rows + 0.6))
          const warm = seededAt(seed, 715) > 0.28
          const a = g * (1 - far * 0.55)
          ctx.fillStyle = warm
            ? `rgba(255,${198 - Math.floor(far * 30)},${112 + Math.floor(far * 80)},${a})`
            : `rgba(208,224,255,${a * 0.75})`
          ctx.fillRect(x, y, size, size * 1.5)
        }
      }
    }
  }

  if (env.hill) {
    const lift = ctx.createLinearGradient(0, h * 0.44, 0, h * 0.86)
    lift.addColorStop(0, 'rgba(236,132,104,0.34)')
    lift.addColorStop(0.35, 'rgba(120,76,150,0.24)')
    lift.addColorStop(1, 'rgba(70,56,130,0.20)')
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.fillStyle = lift
    ctx.fillRect(0, h * 0.44, w, h * 0.56)
    ctx.restore()
  }

  // Only from the top of Taljai, which is where you would see it from.
  if (env.hill) drawMetro(ctx, env)

  // a last breath of haze sitting in the valley
  const valley = ctx.createLinearGradient(0, h * 0.42, 0, h * 0.64)
  valley.addColorStop(0, 'rgba(126,130,162,0)')
  valley.addColorStop(0.45, 'rgba(126,130,162,0.17)')
  valley.addColorStop(1, 'rgba(150,152,180,0)')
  ctx.fillStyle = valley
  ctx.fillRect(0, h * 0.42, w, h * 0.22)
}

/**
 * The Pune Metro, crossing the city on its viaduct.
 *
 * It earns its place twice over: the line is the one thing in the city with
 * a straight edge, which gives the eye something to hold in a field of
 * scattered lights, and the train is the only thing down there that MOVES.
 * A still city at midnight reads as a photograph no matter how many windows
 * are lit.
 *
 * Returns where the train is, 0..1 across the frame, or null between runs.
 */
/** Pune Metro's magenta. The one colour that says which city this is. */
export const METRO_PINK = 'rgb(206,42,122)'
export const METRO_PINK_DK = 'rgb(146,26,86)'

export const METRO_Y = 0.612
export const METRO_PERIOD = 26

export function trainAt (clock, reduced) {
  if (reduced) return 0.5
  const q = ((clock % METRO_PERIOD) + METRO_PERIOD) % METRO_PERIOD / METRO_PERIOD
  if (q > 0.62) return null                  // between trains
  return -0.16 + (q / 0.62) * 1.32
}

export function drawMetro (ctx, env) {
  const { w, h, reduced } = env
  const ck = env.clock || 0
  const y = h * METRO_Y
  const deckH = Math.max(2, h * 0.0075)

  // the piers, marching away from us
  ctx.fillStyle = 'rgba(26,27,40,0.95)'
  const piers = Math.max(5, Math.round(w / 110))
  for (let i = 0; i <= piers; i++) {
    const px = (i / piers) * w
    ctx.fillRect(px - w * 0.0055, y + deckH, w * 0.011, h * 0.052)
  }
  // the deck
  ctx.fillStyle = 'rgb(30,31,46)'
  ctx.fillRect(0, y, w, deckH)
  ctx.fillStyle = 'rgba(150,158,190,0.22)'
  ctx.fillRect(0, y, w, Math.max(1, deckH * 0.3))

  const u = trainAt(ck, reduced)
  if (u == null) return

  // --- the train ---
  //
  // Pune's trains are magenta down the flank, and that one stripe is the
  // whole reason this reads as PUNE Metro rather than as a lit grey box
  // on a viaduct that could be anywhere.
  const tw = w * 0.26
  const th = Math.max(5, h * 0.019)
  const tx = u * w - tw / 2
  const ty = y - th
  const cars = 6
  const cw = tw / cars

  // the shadow it throws on the deck, travelling with it
  ctx.fillStyle = 'rgba(0,0,0,0.30)'
  ctx.fillRect(tx, y, tw, Math.max(1, deckH * 0.5))

  // body: pale above the waist, magenta below it
  ctx.fillStyle = 'rgb(214,217,228)'
  ctx.fillRect(tx, ty, tw, th * 0.62)
  ctx.fillStyle = METRO_PINK
  ctx.fillRect(tx, ty + th * 0.60, tw, th * 0.30)
  ctx.fillStyle = METRO_PINK_DK
  ctx.fillRect(tx, ty + th * 0.86, tw, th * 0.14)
  // the roof, catching the sky
  ctx.fillStyle = 'rgba(172,178,198,0.9)'
  ctx.fillRect(tx, ty, tw, Math.max(1, th * 0.12))
  // a nose on the leading car, so it has a direction
  ctx.fillStyle = METRO_PINK
  ctx.beginPath()
  ctx.moveTo(tx + tw, ty + th * 0.10)
  ctx.lineTo(tx + tw + cw * 0.22, ty + th * 0.52)
  ctx.lineTo(tx + tw, ty + th)
  ctx.closePath()
  ctx.fill()

  for (let c = 0; c < cars; c++) {
    const cx = tx + c * cw
    // the gangway between carriages
    if (c) {
      ctx.fillStyle = 'rgba(40,24,38,0.85)'
      ctx.fillRect(cx - cw * 0.015, ty, cw * 0.03, th)
    }
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = 'rgba(255,244,214,0.88)'
      ctx.fillRect(cx + cw * (0.12 + k * 0.26), ty + th * 0.18, cw * 0.18, th * 0.34)
    }
  }

  // the windows' own glow, so the train is a light source and not a decal
  const lit = ctx.createLinearGradient(0, ty, 0, ty + th * 2.4)
  lit.addColorStop(0, 'rgba(255,238,206,0.20)')
  lit.addColorStop(1, 'rgba(255,238,206,0)')
  ctx.fillStyle = lit
  ctx.fillRect(tx - cw * 0.3, ty, tw + cw * 0.6, th * 2.4)

  // headlight, and the light it throws on the deck under it
  const glow = ctx.createRadialGradient(tx + tw, ty + th * 0.5, 0, tx + tw, ty + th * 0.5, tw * 0.5)
  glow.addColorStop(0, 'rgba(255,240,205,0.30)')
  glow.addColorStop(1, 'rgba(255,220,160,0)')
  ctx.fillStyle = glow
  ctx.fillRect(tx + tw - tw * 0.5, ty - tw * 0.5, tw, tw)
  const spill = ctx.createLinearGradient(tx, 0, tx + tw, 0)
  spill.addColorStop(0, 'rgba(255,224,168,0)')
  spill.addColorStop(0.5, 'rgba(255,224,168,0.16)')
  spill.addColorStop(1, 'rgba(255,224,168,0)')
  ctx.fillStyle = spill
  ctx.fillRect(tx, y + deckH, tw, h * 0.02)
  // and a wash of its own colour on the deck, which is what sells it
  const pinkSpill = ctx.createLinearGradient(tx, 0, tx + tw, 0)
  pinkSpill.addColorStop(0, 'rgba(206,42,122,0)')
  pinkSpill.addColorStop(0.5, 'rgba(206,42,122,0.13)')
  pinkSpill.addColorStop(1, 'rgba(206,42,122,0)')
  ctx.fillStyle = pinkSpill
  ctx.fillRect(tx, y + deckH, tw, h * 0.012)
}
