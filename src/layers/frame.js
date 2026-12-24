/**
 * What sits between the viewer and the picture: the matte, the grain, the
 * vignette, the bloom, and the dip to black at a cut.
 *
 * Flat vector shapes read as a diagram. Film reads as film partly because
 * of its defects -- grain, falloff at the corners, light that blooms past
 * the edge of a bright thing. This layer puts those back. It is drawn
 * outside the camera transform, because none of it belongs to the world.
 */
import { transitionAt, edgeFade } from '../film.js'

/** Cinema is wide. A full-bleed viewport is a web page. */
export const FRAME_ASPECT = 1.9

/**
 * Bar height, in pixels, top and bottom.
 *
 * A true 1.9:1 matte on a tall phone leaves a letterbox slot a quarter of
 * the screen high: the point of the matte is to say "film", not to throw
 * the picture away. So the bars are capped.
 */
const MAX_BAR = 0.11

export function barHeight (w, h, aspect = FRAME_ASPECT) {
  const ideal = Math.max(0, (h - w / aspect) / 2)
  return Math.min(ideal, h * MAX_BAR)
}

let grainCanvas = null
let grainSize = 0

/** A tile of monochrome grain, built once and tiled. */
function grainTile (make, size = 128) {
  if (grainCanvas && grainSize === size) return grainCanvas
  const c = make(size, size)
  const g = c.getContext('2d')
  const img = g.createImageData(size, size)
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 110 + Math.random() * 90
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v
    img.data[i + 3] = 255
  }
  g.putImageData(img, 0, 0)
  grainCanvas = c
  grainSize = size
  return c
}

export function drawFrame (ctx, env) {
  const { w, h, s, reduced } = env
  ctx._layer?.('frame')

  // --- bloom: a soft pass over the bright things ---
  // (cheap: a large dark-to-transparent radial does the inverse job)
  // a gentle lift, so the darkest beats still read as a picture rather than
  // as a black screen with a few lit windows in it
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const warm = ctx.createRadialGradient(w * 0.5, h * 0.46, 0, w * 0.5, h * 0.46, Math.max(w, h) * 0.8)
  warm.addColorStop(0, 'rgba(96,84,70,0.30)')
  warm.addColorStop(1, 'rgba(40,38,52,0.10)')
  ctx.fillStyle = warm
  ctx.fillRect(0, 0, w, h)
  ctx.restore()

  // --- vignette ---
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.40, w * 0.5, h * 0.5, Math.max(w, h) * 0.86)
  vig.addColorStop(0, 'rgba(0,0,0,0)')
  vig.addColorStop(1, 'rgba(0,0,0,0.34)')
  ctx.fillStyle = vig
  ctx.fillRect(0, 0, w, h)

  // --- grain ---
  if (!reduced && env.makeCanvas) {
    const tile = grainTile(env.makeCanvas)
    ctx.save()
    ctx.globalAlpha = 0.042
    ctx.globalCompositeOperation = 'overlay'
    const jx = Math.floor(Math.random() * 128)
    const jy = Math.floor(Math.random() * 128)
    const pat = ctx.createPattern(tile, 'repeat')
    if (pat) {
      ctx.translate(-jx, -jy)
      ctx.fillStyle = pat
      ctx.fillRect(0, 0, w + 128, h + 128)
    }
    ctx.restore()
  }

  // --- scene changes, and title cards ---
  //
  // These used to go to BLACK. Six seconds of the film were a black
  // rectangle with a word on it, and on a screen that is just the film
  // stopping. The weather does it instead: a bank of fog comes across,
  // thickens until it has swallowed the city, carries the card, and
  // clears onto the next scene. Pune in December actually does this.
  const card = env.card
  const wash = Math.min(1, Math.max(transitionAt(s), card ? card.alpha : 0))
  if (wash > 0.001) {
    const ck = env.clock || 0
    const base = ctx.createLinearGradient(0, 0, 0, h)
    base.addColorStop(0, `rgba(196,200,214,${0.82 * wash})`)
    base.addColorStop(0.5, `rgba(214,216,226,${0.90 * wash})`)
    base.addColorStop(1, `rgba(186,190,206,${0.84 * wash})`)
    ctx.fillStyle = base
    ctx.fillRect(0, 0, w, h)
    // banks drifting through it, so it is weather and not a dissolve
    for (let i = 0; i < 3; i++) {
      const cy = h * (0.26 + i * 0.26) + Math.sin(ck * 0.3 + i * 2) * h * 0.04
      const cx = ((ck * (14 + i * 9) + i * w * 0.45) % (w * 1.8)) - w * 0.4
      const rr = w * (0.45 + i * 0.14)
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr)
      g.addColorStop(0, `rgba(240,242,248,${0.30 * wash})`)
      g.addColorStop(1, 'rgba(240,242,248,0)')
      ctx.fillStyle = g
      ctx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2)
    }
  }

  // The very first frame still comes up out of black, because a film does.
  const open = edgeFade(s)
  if (open > 0.001) {
    ctx.fillStyle = `rgba(0,0,0,${Math.min(1, open)})`
    ctx.fillRect(0, 0, w, h)
  }

  if (card && card.alpha > 0.01) {
    ctx.save()
    ctx.globalAlpha = card.alpha
    // dark ink, because the card now sits on fog rather than on night
    ctx.fillStyle = 'rgba(38,36,46,0.90)'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `${Math.round(Math.min(w, h) * 0.055)}px 'EB Garamond', Georgia, serif`
    ctx.fillText(card.line, w / 2, h * 0.5)
    ctx.restore()
  }

  // --- the prompt: the film has stopped, and is waiting for you ---
  if (env.askTap) {
    const a = Math.min(1, (env.heldFor - 0.9) / 0.8)
    const pulse = reduced ? 0.8 : 0.62 + 0.38 * Math.sin((env.heldFor || 0) * 2.4)
    const bar2 = barHeight(w, h)
    const cx = w / 2
    const cy = h - bar2 - Math.min(w, h) * 0.085
    const r = Math.min(w, h) * 0.021
    ctx.save()
    ctx.globalAlpha = Math.max(0, a) * pulse
    ctx.strokeStyle = 'rgba(236,230,218,0.75)'
    ctx.lineWidth = Math.max(1, r * 0.11)
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = 'rgba(236,230,218,0.5)'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'top'
    ctx.font = `${Math.round(Math.min(w, h) * 0.031)}px 'Caveat', cursive`
    ctx.fillText('tap to go on', cx, cy + r * 2.0)
    ctx.restore()
  }

  // --- the matte, last: nothing draws over the bars ---
  const bar = barHeight(w, h)
  if (bar > 0.5) {
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, w, bar)
    ctx.fillRect(0, h - bar, w, bar)
  }
}
