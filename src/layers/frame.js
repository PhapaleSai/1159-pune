/**
 * What sits between the viewer and the picture: the matte, the grain, the
 * vignette, the bloom, and the dip to black at a cut.
 *
 * Flat vector shapes read as a diagram. Film reads as film partly because
 * of its defects -- grain, falloff at the corners, light that blooms past
 * the edge of a bright thing. This layer puts those back. It is drawn
 * outside the camera transform, because none of it belongs to the world.
 */
import { transitionAt } from '../film.js'

/** Cinema is wide. A full-bleed viewport is a web page. */
export const FRAME_ASPECT = 1.9

/**
 * How strongly the tap prompt is drawn.
 *
 * It used to pulse down to about a tenth of full strength, in a thin
 * handwriting face with nothing behind it, over a city made of lights --
 * at the bottom of that pulse it was not there at all. It fades in once,
 * and then it stays up. The RING breathes instead, which reads as an
 * invitation without ever taking the words away.
 */
export function promptAlpha (heldFor, reduced) {
  return Math.max(0, Math.min(1, (heldFor - 0.9) / 0.8))
}

/**
 * Bar height, in pixels, top and bottom. Only where the screen is nearly
 * that shape already. On a phone held upright the bars were a fifth of the
 * screen, and a fifth of the screen in black is not "film", it is missing.
 */
export function barHeight (w, h, aspect = FRAME_ASPECT) {
  return h > w ? 0 : Math.min(h * 0.11, Math.max(0, (h - w / aspect) / 2))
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

/** Where the prompt goes, and how big: above the caption on a phone. */
export function tapSpot (w, h) {
  const tall = h > w
  return { x: w / 2, y: h * (tall ? 0.79 : 0.80), fs: tall ? Math.min(w * 0.078, 44) : Math.max(22, h * 0.046) }
}

/** A bright button that beats like a heart: nobody should wonder whether to tap. */
export function tapPill (ctx, x, y, fs, label, ck) {
  const beat = 1 + 0.05 * Math.sin(ck * 4)
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(beat, beat)
  ctx.font = `${Math.round(fs)}px 'EB Garamond', Georgia, serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const half = ctx.measureText(label).width / 2 + fs * 0.35
  const r = fs * 0.95
  const shape = (grow) => {
    ctx.beginPath()
    ctx.arc(half, 0, r + grow, -Math.PI / 2, Math.PI / 2)
    ctx.arc(-half, 0, r + grow, Math.PI / 2, Math.PI * 1.5)
    ctx.closePath()
  }
  // a ring going out from it, again and again
  const u = (ck * 0.7) % 1
  ctx.strokeStyle = `rgba(255,226,120,${0.9 * (1 - u)})`
  ctx.lineWidth = Math.max(2, fs * 0.12)
  shape(fs * 0.7 * u)
  ctx.stroke()
  const g = ctx.createLinearGradient(0, -r, 0, r)
  g.addColorStop(0, 'rgb(255,238,96)'); g.addColorStop(1, 'rgb(255,152,24)')
  ctx.fillStyle = g
  ctx.shadowColor = 'rgba(255,176,40,0.95)'
  ctx.shadowBlur = fs * 0.9
  shape(0)
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.strokeStyle = 'rgb(255,255,255)'
  ctx.lineWidth = Math.max(2, fs * 0.09)
  ctx.stroke()
  ctx.fillStyle = 'rgb(70,16,20)'
  ctx.strokeStyle = 'rgb(70,16,20)'
  ctx.lineWidth = fs * 0.028                    // a little weight
  ctx.strokeText(label, 0, fs * 0.04)
  ctx.fillText(label, 0, fs * 0.04)
  ctx.restore()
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
  const wash = Math.min(1, Math.max(env.fog ?? transitionAt(s), card ? card.alpha : 0))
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
    const alpha = promptAlpha(env.heldFor || 0, reduced)
    if (alpha > 0.01) {
      const at = tapSpot(w, h)
      ctx.save()
      ctx.globalAlpha = alpha
      tapPill(ctx, at.x, at.y, at.fs, '👆🏾 Tap to continue', reduced ? 0 : env.heldFor || 0)
      ctx.restore()
    }
  }

  // --- the matte, last: nothing draws over the bars ---
  const bar = barHeight(w, h)
  if (bar > 0.5) {
    ctx.fillStyle = '#000'
    ctx.fillRect(0, 0, w, bar)
    ctx.fillRect(0, h - bar, w, bar)
  }
}
