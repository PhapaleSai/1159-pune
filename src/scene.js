// Composes the film back to front. Layers register here as each is built; a
// name with no registered layer is skipped, so the order is declared once and
// filled in over the course of the build.
import { paletteAt } from './core/palette.js'
import { beatAt } from './core/beats.js'
import { drawSky } from './layers/sky.js'
import { drawCrackers, drawCrackerGlow } from './layers/crackers.js'
import { drawMoon } from './layers/moonLayer.js'
import { filmCamera, shotAt } from './film.js'
import { clamp01 } from './core/ease.js'
import { drawFrame, barHeight } from './layers/frame.js'
import { drawEndCard } from './layers/endcard.js'
import { drawBedroom, bedroomFocus } from './layers/bedroom.js'
import { drawWorkday } from './layers/workday.js'
import { drawPune, sheets } from './layers/pune.js'
import { drawCafe } from './layers/cafe.js'
import { drawPanipuri } from './layers/panipuri.js'
import { drawTea } from './layers/tea.js'
import { drawFamily } from './layers/family.js'
import { drawHome } from './layers/home.js'
import { drawDoor } from './layers/door.js'
import { drawCaption } from './layers/words.js'
import { drawHilltop, drawFog } from './layers/hilltop.js'
import { drawRide } from './layers/ride.js'
import { drawRear } from './layers/rearview.js'
import { drawFinale, drawSkyBursts } from './layers/finaleLayer.js'
import { drawGreeting } from './layers/greeting.js'

// The ride only exists between the flat and the hill, and when it does
// it covers the whole frame: it is a different place, not an overlay.
function drawRideLayer (ctx, env) {
  if (!env.ride) return
  if (env.rear) return drawRear(ctx, env)
  drawRide(ctx, env)
}
import { filmT, prologueAt, finaleAt, roomAt, morningAt, morningProgress, walkAt, workAt, workdayAt, shutdownAt, rideAt, rearAt, cafeAt, paniAt, doorAt, hillAt } from './timeline.js'

// Back to front. The moon and the cracker sparks are sky; the hills are behind
// the city, not on top of it; the crackers' glow lands on the rooftops, so it
// is a second pass drawn after them.
/**
 * Back to front.
 *
 * `city` and `glass` are gone: he is not looking across a street at a block
 * of flats through a window, he is on a balcony at the top of the city with
 * nothing in front of him. `pune` is that city, `hilltop` is the ground
 * the three of them are on, and `fog` passes between them.
 */
export const LAYER_ORDER = [
  'sky', 'moon', 'crackers', 'pune', 'crackers-glow',
  'ride', 'panipuri', 'cafe', 'fog', 'hilltop', 'finale', 'bedroom', 'workday', 'door', 'home', 'tea', 'family'
]

const OUTSIDE = new Set(['sky', 'moon', 'crackers', 'pune', 'crackers-glow', 'fog', 'hilltop', 'finale'])

const LAYERS = {
  sky: drawSky,
  moon: drawMoon,
  crackers: drawCrackers,
  pune: drawPune,
  cafe: drawCafe,
  panipuri: drawPanipuri,
  door: drawDoor,
  home: drawHome,
  tea: drawTea,
  family: drawFamily,
  'crackers-glow': drawCrackerGlow,
  fog: drawFog,
  ride: drawRideLayer,
  hilltop: drawHilltop,
  finale: drawFinale,
  bedroom: drawBedroom,
  workday: drawWorkday
}

/** Register a layer under a name from LAYER_ORDER. */
export function registerLayer (name, fn) { LAYERS[name] = fn }

export function drawScene (ctx, env) {
  // One place at a time. Indoors and on the road the outside is not merely
  // covered, it is not drawn: anything drawn can be seen by accident.
  const outside = !env.room && !env.ride && !env.cafe && !env.pani && !env.drop && !env.late && !env.tea && !env.family
  for (const name of LAYER_ORDER) {
    if (name === 'hilltop' && env.coda && outside) drawSkyBursts(ctx, env)   // the city is not going home
    if (!outside && OUTSIDE.has(name)) continue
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
    morning: morningAt(s),
    morningQ: morningProgress(s),
    leave: walkAt(s),
    workday: workdayAt(s),
    work: workAt(s),
    shutdown: shutdownAt(s),
    ride: rideAt(s),
    rear: rearAt(s),
    cafe: cafeAt(s),
    pani: paniAt(s),
    door: doorAt(s),
    hill: hillAt(s),
    finale: finaleAt(s),
    clock: 0,
    reduced,
    horizonY: h * 0.445,
    frame: { x: w * 0.06, y: h * 0.10, w: w * 0.88, h: h * 0.52 },
    ...extra
  }
}

/** The same, for a moment on the way home: one place, and none of the others. */
export function codaEnv (coda, w, h, reduced = false, extra = {}) {
  const { scene, q } = coda
  const env = makeEnv(0.9999, w, h, reduced, extra)
  const on = (name) => scene === name ? Math.max(1e-6, q) : 0
  const bed = scene === 'room' || scene === 'comedy' || scene === 'sleep'
  Object.assign(env, {
    coda, fog: coda.fog, card: null,
    morning: 0, workday: 0, work: 0, shutdown: 0, leave: 0, rear: 0, cafe: 0, pani: 0,
    room: bed ? 1 : 0,
    ride: on('fcroad') * 0.1,
    tea: on('tea'),
    family: on('family'),
    leg: 'home',
    drop: on('drop'),
    door: on('scold'),
    late: scene === 'scold',
    comedy: scene === 'comedy' || scene === 'sleep' || (scene === 'room' && q > 0.90),
    musing: on('room'),
    dozing: on('sleep'),
    night: bed ? { hour: scene === 'room' ? 25.5 + q * 0.1 : scene === 'comedy' ? 25.75 + q * 0.3 : 26.25 + q * 0.1, off: scene === 'sleep' ? q > 0.66 : scene === 'room' && q <= 0.90, asleep: scene === 'sleep', yawn: scene === 'comedy' ? Math.min(clamp01((q - 0.86) / 0.03), clamp01((0.96 - q) / 0.02)) : 0 } : null
  })
  return env
}

/**
 * The camera for a position, on this screen. Three jobs: find the thing a
 * shot is about, go easier on a tall narrow phone, and never look past the
 * edge of the picture, because what is past the edge is black.
 */
export function cameraFor (s, w, h, coda = null) {
  const shot = coda ? {} : shotAt(s)
  let { scale, x, y } = coda ? coda.cam : filmCamera(s)
  const box = shot.focus && bedroomFocus(w, h)[shot.focus]
  if (box) {
    const q = clamp01((s - shot.at) / (shot.until - shot.at))
    const clear = h - barHeight(w, h) * 2
    scale = Math.min(w / box.w, clear / box.h) * (0.94 + 0.05 * q)
    x = (box.x + box.w / 2) / w
    y = (box.y + box.h / 2) / h
  } else if (h / w > 1.3) {
    scale = 1 + (scale - 1) * 0.62
    x = 0.5 + (x - 0.5) * 0.62
    y = 0.5 + (y - 0.5) * 0.62
  }
  scale = Math.max(1, scale)
  const half = 0.5 / scale
  return {
    scale,
    x: Math.min(1 - half, Math.max(half, x)),
    y: Math.min(1 - half, Math.max(half, y))
  }
}

/** DPR-aware canvas renderer. Caps DPR at 2 -- jank is an anti-goal. */
export function createRenderer (canvas, { win = window } = {}) {
  const ctx = canvas.getContext('2d')
  let w = 0, h = 0, reduced = false
  let sharp = 2
  let extra = {}

  function resize () {
    const dpr = Math.min(sharp, win.devicePixelRatio || 1)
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

  const makeCanvas = (cw, ch) => {
    const c = (win.document || document).createElement('canvas')
    c.width = cw
    c.height = ch
    return c
  }

  return {
    resize,
    /** Paint the city while nobody is waiting for it. */
    prepare () { sheets({ w, h, dpr: canvas.width / w, makeCanvas }) },
    /** Pixels per point, at most. Only touches the canvas when it changes. */
    setSharp (v) { if (v !== sharp) { sharp = v; resize() } },
    setReduced (v) { reduced = v },
    setExtra (v) { extra = v },
    draw (s) {
      ctx.clearRect(0, 0, w, h)
      const coda = extra.finaleState?.coda
      const cam = cameraFor(s, w, h, coda)
      ctx.save()
      // put the shot's focus point at the centre of the viewport
      ctx.translate(w / 2, h / 2)
      ctx.scale(cam.scale, cam.scale)
      ctx.translate(-w * cam.x, -h * cam.y)
      const env = coda ? codaEnv(coda, w, h, reduced, extra) : makeEnv(s, w, h, reduced, extra)
      env.dpr = canvas.width / w
      env.makeCanvas = makeCanvas
      env.card = coda ? null : extra.card || null
      drawScene(ctx, env)
      ctx.restore()
      drawFrame(ctx, env)
      // Words go on last, outside the camera: never cropped, never dimmed.
      drawCaption(ctx, env)
      drawGreeting(ctx, env)
      drawEndCard(ctx, env)
    },
    get size () { return { w, h } }
  }
}
