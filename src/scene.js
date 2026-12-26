// Composes the film back to front. Layers register here as each is built; a
// name with no registered layer is skipped, so the order is declared once and
// filled in over the course of the build.
import { paletteAt } from './core/palette.js'
import { beatAt } from './core/beats.js'
import { drawSky } from './layers/sky.js'
import { drawHills } from './layers/hills.js'
import { drawCrackers, drawCrackerGlow } from './layers/crackers.js'
import { drawMoon } from './layers/moonLayer.js'
import { filmCamera } from './film.js'
import { drawFrame, barHeight } from './layers/frame.js'
import { drawEndCard } from './layers/endcard.js'
import { drawPrologue } from './layers/prologue.js'
import { drawVista } from './layers/vista.js'
import { drawBalcony, drawFog } from './layers/balcony.js'
import { drawRide } from './layers/ride.js'

// The ride only exists between the flat and the hill, and when it does
// it covers the whole frame: it is a different place, not an overlay.
function drawRideLayer (ctx, env) {
  if (!env.ride) return
  drawRide(ctx, env)
}
import { drawFinale } from './layers/finaleLayer.js'
import { filmT, prologueAt, finaleAt, roomAt, tmkocAt, morningAt, morningProgress, walkAt, workAt, shutdownAt, rideAt, hillAt } from './timeline.js'

// Back to front. The moon and the cracker sparks are sky; the hills are behind
// the city, not on top of it; the crackers' glow lands on the rooftops, so it
// is a second pass drawn after them.
/**
 * Back to front.
 *
 * `city` and `glass` are gone: he is not looking across a street at a block
 * of flats through a window, he is on a balcony at the top of the city with
 * nothing in front of him. `vista` is that city, `balcony` is the rail he
 * is standing behind, and `fog` passes between them.
 */
export const LAYER_ORDER = [
  'sky', 'moon', 'crackers', 'hills', 'vista', 'crackers-glow',
  'ride', 'fog', 'balcony', 'finale', 'prologue'
]

const LAYERS = {
  sky: drawSky,
  moon: drawMoon,
  crackers: drawCrackers,
  hills: drawHills,
  vista: drawVista,
  'crackers-glow': drawCrackerGlow,
  fog: drawFog,
  ride: drawRideLayer,
  balcony: drawBalcony,
  finale: drawFinale,
  prologue: drawPrologue
}

/** Register a layer under a name from LAYER_ORDER. */
export function registerLayer (name, fn) { LAYERS[name] = fn }

export function drawScene (ctx, env) {
  for (const name of LAYER_ORDER) {
    const fn = LAYERS[name]
    if (fn) fn(ctx, env)
  }
}

/** Builds the env for a scroll position s. `t` is the film's own clock. */
export function makeEnv (s, w, h, reduced = false, extra = {}) {
  const t = filmT(s)
  return {
    s, t, w, h,
    p: paletteAt(t),
    beat: beatAt(t),
    prologue: prologueAt(s),
    room: roomAt(s),
    outside: 1 - roomAt(s),
    tmkoc: tmkocAt(s),
    morning: morningAt(s),
    morningQ: morningProgress(s),
    walk: walkAt(s),
    work: workAt(s),
    shutdown: shutdownAt(s),
    ride: rideAt(s),
    hill: hillAt(s),
    finale: finaleAt(s),
    clock: 0,
    reduced,
    horizonY: h * 0.445,
    frame: { x: w * 0.06, y: h * 0.10, w: w * 0.88, h: h * 0.52 },
    ...extra
  }
}

/** DPR-aware canvas renderer. Caps DPR at 2 -- jank is an anti-goal. */
export function createRenderer (canvas, { win = window } = {}) {
  const ctx = canvas.getContext('2d')
  let w = 0, h = 0, reduced = false
  let extra = {}

  function resize () {
    const dpr = Math.min(2, win.devicePixelRatio || 1)
    w = win.innerWidth
    h = win.innerHeight
    canvas.width = Math.round(w * dpr)
    canvas.height = Math.round(h * dpr)
    canvas.style.width = w + 'px'
    canvas.style.height = h + 'px'
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  }

  resize()
  win.addEventListener('resize', resize)
  win.addEventListener('orientationchange', resize)

  return {
    resize,
    setReduced (v) { reduced = v },
    setExtra (v) { extra = v },
    draw (s) {
      ctx.clearRect(0, 0, w, h)
      const cam = filmCamera(s)
      // A phone is tall and narrow: the same push that frames a shot on a
      // laptop crops the room away entirely. Damp it.
      // A phone is tall and narrow: the same push that frames a shot on a
      // laptop crops the room away. Damp the zoom AND pull the focus back
      // toward centre, or an off-centre shot loses the edge of the frame.
      const damp = h / w > 1.3 ? 0.62 : 1
      const scale = 1 + (cam.scale - 1) * damp
      const fx = 0.5 + (cam.x - 0.5) * damp
      const fy = 0.5 + (cam.y - 0.5) * damp
      ctx.save()
      // put the shot's focus point at the centre of the viewport
      ctx.translate(w / 2, h / 2)
      ctx.scale(scale, scale)
      ctx.translate(-w * fx, -h * fy)
      // The picture is composed inside the matte, not the viewport: a shot
      // framed for the full height is a different shot once the bars land.
      const bar = barHeight(w, h)
      const env = makeEnv(s, w, h, reduced, extra)
      env.makeCanvas = (cw, ch) => {
        const c = (win.document || document).createElement('canvas')
        c.width = cw
        c.height = ch
        return c
      }
      env.card = extra.card || null
      drawScene(ctx, env)
      ctx.restore()
      drawFrame(ctx, env)
      drawEndCard(ctx, env)
      void bar
    },
    get size () { return { w, h } }
  }
}
