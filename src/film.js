/**
 * Film grammar.
 *
 * The first cut of this was one continuous camera move across a single
 * painting: every element on screen at once, the view sliding over them.
 * That reads as a moving illustration, because a film is not a pan -- it is
 * a sequence of SHOTS, held still long enough to be looked at, separated by
 * CUTS. This module owns that sequence.
 *
 * Each shot holds its frame and drifts only slightly while it is on screen;
 * the jump to the next one is instantaneous, hidden by a dip to black or a
 * dissolve. Nothing interpolates across a cut.
 */
import { clamp01, lerp, smoothstep } from './core/ease.js'

/**
 * at/until are global scroll positions. scale/x/y frame the start of the
 * shot, to/tx/ty the end: the slow drift that keeps a held shot alive.
 * trans is how we arrive: 'cut' (hard), 'dip' (through black), 'dissolve'.
 */
/** Total running time, seconds. */
export const RUNTIME_S = 120

export const SHOTS = [
  // --- the room, 30 December ---
  { at: 0.000, until: 0.045, trans: 'dip',      scale: 1.50, x: 0.22, y: 0.70, to: 1.44, tx: 0.24, ty: 0.69 , secs: 7, endsScene: false }, // asleep
  { at: 0.045, until: 0.080, trans: 'cut',      scale: 1.90, x: 0.66, y: 0.46, to: 1.86, tx: 0.66, ty: 0.47 , secs: 5, endsScene: false }, // the television
  { at: 0.080, until: 0.110, trans: 'cut',      scale: 1.72, x: 0.66, y: 0.60, to: 1.68, tx: 0.67, ty: 0.60 , secs: 5, endsScene: false }, // the ticket
  { at: 0.110, until: 0.135, trans: 'cut',      scale: 1.64, x: 0.58, y: 0.27, to: 1.62, tx: 0.59, ty: 0.27 , secs: 4, endsScene: false }, // the clock
  { at: 0.135, until: 0.175, trans: 'cut',      scale: 1.46, x: 0.24, y: 0.66, to: 1.30, tx: 0.30, ty: 0.60 , secs: 6, endsScene: false }, // he wakes
  { at: 0.175, until: 0.205, trans: 'cut',      scale: 1.15, x: 0.34, y: 0.40, to: 1.06, tx: 0.33, ty: 0.34 , secs: 5, endsScene: true }, // to the window

  // --- the window, 23:00 onward ---
  { at: 0.205, until: 0.300, trans: 'dip',      scale: 1.00, x: 0.50, y: 0.50, to: 1.04, tx: 0.50, ty: 0.49 , secs: 10, endsScene: false }, // establishing
  { at: 0.300, until: 0.380, trans: 'dissolve', scale: 1.55, x: 0.30, y: 0.62, to: 1.60, tx: 0.32, ty: 0.62 , secs: 8, endsScene: false }, // the far block
  { at: 0.380, until: 0.440, trans: 'cut',      scale: 1.70, x: 0.72, y: 0.40, to: 1.74, tx: 0.70, ty: 0.41 , secs: 7, endsScene: false }, // the hills
  { at: 0.440, until: 0.530, trans: 'dip',      scale: 1.42, x: 0.60, y: 0.54, to: 1.48, tx: 0.62, ty: 0.53 , secs: 10, endsScene: false }, // the room, the 31st
  { at: 0.530, until: 0.580, trans: 'cut',      scale: 2.00, x: 0.74, y: 0.50, to: 2.04, tx: 0.74, ty: 0.50 , secs: 6, endsScene: false }, // in on the television
  { at: 0.580, until: 0.640, trans: 'cut',      scale: 1.34, x: 0.46, y: 0.56, to: 1.28, tx: 0.47, ty: 0.55 , secs: 7, endsScene: true }, // and his face full of it
  { at: 0.640, until: 0.740, trans: 'dip',      scale: 1.02, x: 0.50, y: 0.52, to: 1.08, tx: 0.50, ty: 0.50 , secs: 9, endsScene: false }, // the quiet
  { at: 0.740, until: 0.830, trans: 'dissolve', scale: 1.34, x: 0.50, y: 0.42, to: 1.40, tx: 0.50, ty: 0.40 , secs: 8, endsScene: false }, // held breath
  { at: 0.830, until: 0.895, trans: 'cut',      scale: 1.22, x: 0.50, y: 0.46, to: 1.16, tx: 0.50, ty: 0.44 , secs: 8, endsScene: false }, // the countdown
  { at: 0.895, until: 0.935, trans: 'dip',      scale: 1.00, x: 0.50, y: 0.34, to: 1.06, tx: 0.50, ty: 0.30 , secs: 6, endsScene: false }, // midnight, up

  // --- the ember ---
  { at: 0.935, until: 1.000, trans: 'dissolve', scale: 1.30, x: 0.50, y: 0.52, to: 1.16, tx: 0.50, ty: 0.50 , secs: 9, endsScene: false },
]

/** How long a cut takes, as a fraction of the whole film. */
// Long, because fog is slow. At the old lengths a scene change was over
// in under a second and a half, which reads as a flicker rather than as
// weather rolling through.
const DIP = 0.026
const DISSOLVE = 0.030

export function shotIndexAt (s) {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (s >= SHOTS[i].at) return i
  return 0
}

export function shotAt (s) {
  return SHOTS[shotIndexAt(s)]
}

/** The camera for a held shot: its own frame, drifting slowly across it. */
export function filmCamera (s) {
  const sh = shotAt(s)
  const q = smoothstep(0, 1, clamp01((s - sh.at) / Math.max(1e-6, sh.until - sh.at)))
  return {
    scale: lerp(sh.scale, sh.to, q),
    x: lerp(sh.x, sh.tx, q),
    y: lerp(sh.y, sh.ty, q)
  }
}

/**
 * How dark the frame is between shots. A cut is instantaneous and needs no
 * cover; a dip goes through black; a dissolve veils it.
 * Returns 0..1, where 1 is full black.
 */
const smooth = (x) => { const c = clamp01(x); return c * c * (3 - 2 * c) }

export function transitionAt (s) {
  // The fog has to ARRIVE as well as leave. It used to snap to full
  // strength at the cut and then clear in a straight line, which is a
  // corner at both ends -- you see the picture jump, then watch a flat
  // ramp. Now it rolls in over the outgoing shot, is thickest exactly
  // where the cut happens, and eases off the incoming one.
  let out = 0
  for (const shot of SHOTS) {
    if (shot.trans === 'cut') continue
    const depth = shot.trans === 'dip' ? 1 : 0.68
    const span = shot.trans === 'dip' ? DIP : DISSOLVE
    const rise = span * 0.62
    const d = s - shot.at
    let a = 0
    if (d < 0) a = smooth(1 + d / rise)
    else a = smooth(1 - d / span)
    out = Math.max(out, depth * a)
  }
  return out
}

/**
 * The opening fade up out of black.
 *
 * There is deliberately no closing fade. The film holds on the last shot,
 * where the ember waits to be touched -- a fade out there would black the
 * picture before the viewer could reach it, and would end the film on
 * nothing instead of on the greeting.
 */
export function edgeFade (s) {
  // Nothing. The film opens out of fog like every other scene change --
  // a curtain that parts on a black rectangle has shown you nothing, and
  // the first title card used to sit on that same black.
  return 0
}
