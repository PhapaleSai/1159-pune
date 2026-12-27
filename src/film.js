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
  // --- the night of the 30th ---
  // `focus` names a thing in the bedroom; the camera finds it wherever the
  // layout put it, so one shot list frames a phone and a laptop alike.
  { at: 0.000, until: 0.045, trans: 'dip', scale: 1.00, x: 0.50, y: 0.50, to: 1.05, tx: 0.50, ty: 0.50, secs: 7, endsScene: false }, // sat up in bed, film on, popcorn
  { at: 0.045, until: 0.080, trans: 'cut', focus: 'tv', scale: 1.90, x: 0.72, y: 0.40, to: 1.86, tx: 0.72, ty: 0.41, secs: 8, endsScene: false }, // what he is watching
  { at: 0.080, until: 0.110, trans: 'cut', focus: 'viewer', scale: 1.80, x: 0.20, y: 0.60, to: 1.76, tx: 0.21, ty: 0.60, secs: 6, endsScene: false }, // his face while he watches it
  { at: 0.110, until: 0.145, trans: 'cut', scale: 1.08, x: 0.48, y: 0.52, to: 1.02, tx: 0.50, ty: 0.50, secs: 7, endsScene: false }, // the clock runs to half past one; the set goes off
  { at: 0.145, until: 0.175, trans: 'cut', focus: 'sleeper', scale: 1.80, x: 0.20, y: 0.66, to: 1.76, tx: 0.21, ty: 0.66, secs: 5, endsScene: false }, // out cold
  { at: 0.175, until: 0.205, trans: 'cut', scale: 1.06, x: 0.50, y: 0.50, to: 1.00, tx: 0.50, ty: 0.50, secs: 4, endsScene: true }, // the room, asleep: TAP 1

  // --- the 31st ---
  { at: 0.205, until: 0.250, trans: 'dip', scale: 1.00, x: 0.50, y: 0.50, to: 1.07, tx: 0.46, ty: 0.52, secs: 7, endsScene: false }, // nine o'clock, up
  { at: 0.250, until: 0.285, trans: 'cut', scale: 1.00, x: 0.50, y: 0.50, to: 1.04, tx: 0.50, ty: 0.50, secs: 7, endsScene: false }, // ten: the laptop opens
  { at: 0.285, until: 0.320, trans: 'cut', scale: 1.42, x: 0.46, y: 0.62, to: 1.34, tx: 0.47, ty: 0.61, secs: 7, endsScene: false }, // close on him; the afternoon goes
  { at: 0.320, until: 0.350, trans: 'cut', scale: 1.06, x: 0.50, y: 0.52, to: 1.00, tx: 0.50, ty: 0.50, secs: 6, endsScene: false }, // sunset, and dark
  { at: 0.350, until: 0.3705, trans: 'cut', scale: 1.12, x: 0.50, y: 0.55, to: 1.06, tx: 0.50, ty: 0.54, secs: 5, endsScene: false }, // eight: it shuts, and the bell goes
  { at: 0.3705, until: 0.392, trans: 'cut', scale: 1.00, x: 0.50, y: 0.50, to: 1.06, tx: 0.53, ty: 0.52, secs: 9, endsScene: false }, // Mom gets the door
  { at: 0.392, until: 0.414, trans: 'cut', scale: 1.00, x: 0.50, y: 0.50, to: 1.05, tx: 0.53, ty: 0.52, secs: 7, endsScene: true }, // and they come over to him: TAP 2
  { at: 0.414, until: 0.4405, trans: 'cut', scale: 1.05, x: 0.53, y: 0.52, to: 1.00, tx: 0.52, ty: 0.50, secs: 5, endsScene: false }, // and out they go

  // --- the road, all three on one scooter, and two stops on it ---
  { at: 0.4405, until: 0.4562, trans: 'dip', scale: 1.00, x: 0.50, y: 0.55, to: 1.06, tx: 0.50, ty: 0.58, secs: 9, endsScene: false }, // through the city
  { at: 0.4562, until: 0.461, trans: 'cut', scale: 1.00, x: 0.50, y: 0.50, to: 1.10, tx: 0.50, ty: 0.55, secs: 3.6, endsScene: false, insert: true }, // Jai Shree Ram, 8512
  { at: 0.461, until: 0.475, trans: 'dip', scale: 1.00, x: 0.50, y: 0.50, to: 1.05, tx: 0.50, ty: 0.53, secs: 9, endsScene: false }, // panipuri, first
  { at: 0.475, until: 0.4791, trans: 'cut', scale: 1.30, x: 0.46, y: 0.575, to: 1.24, tx: 0.47, ty: 0.57, secs: 5, endsScene: false }, // too hot; so, order again
  { at: 0.4791, until: 0.4824, trans: 'cut', scale: 1.00, x: 0.50, y: 0.50, to: 1.04, tx: 0.50, ty: 0.50, secs: 3.4, endsScene: false, insert: true }, // two plates of masala puri
  { at: 0.4824, until: 0.488, trans: 'cut', scale: 1.00, x: 0.50, y: 0.50, to: 1.05, tx: 0.51, ty: 0.53, secs: 5, endsScene: false }, // two plates, three people
  { at: 0.488, until: 0.497, trans: 'dip', scale: 1.04, x: 0.50, y: 0.56, to: 1.12, tx: 0.52, ty: 0.60, secs: 8, endsScene: false }, // back on, to Neha Cafe
  { at: 0.497, until: 0.516, trans: 'dip', scale: 1.00, x: 0.50, y: 0.50, to: 1.05, tx: 0.52, ty: 0.53, secs: 8, endsScene: false }, // Neha Cafe
  { at: 0.516, until: 0.533, trans: 'cut', scale: 1.34, x: 0.54, y: 0.575, to: 1.28, tx: 0.54, ty: 0.57, secs: 8, endsScene: false }, // three cold coffees
  { at: 0.533, until: 0.560, trans: 'dip', scale: 1.20, x: 0.52, y: 0.66, to: 1.12, tx: 0.52, ty: 0.63, secs: 10, endsScene: false }, // and up, Taljai ahead

  // --- the top of Taljai ---
  { at: 0.560, until: 0.640, trans: 'dip', scale: 1.00, x: 0.50, y: 0.50, to: 1.06, tx: 0.48, ty: 0.52, secs: 8, endsScene: false }, // all of Pune underneath
  { at: 0.640, until: 0.740, trans: 'dissolve', scale: 1.45, x: 0.42, y: 0.66, to: 1.36, tx: 0.43, ty: 0.64, secs: 7, endsScene: false }, // the three of them
  { at: 0.740, until: 0.830, trans: 'cut', scale: 1.18, x: 0.54, y: 0.56, to: 1.24, tx: 0.52, ty: 0.57, secs: 5, endsScene: false }, // held breath
  { at: 0.830, until: 0.895, trans: 'cut', scale: 1.10, x: 0.50, y: 0.50, to: 1.04, tx: 0.50, ty: 0.50, secs: 8, endsScene: false }, // the countdown
  { at: 0.895, until: 0.935, trans: 'cut', scale: 1.00, x: 0.50, y: 0.50, to: 1.04, tx: 0.50, ty: 0.46, secs: 6, endsScene: false }, // midnight

  // --- the ember ---
  { at: 0.935, until: 1.000, trans: 'cut', scale: 1.14, x: 0.46, y: 0.57, to: 1.00, tx: 0.50, ty: 0.50, secs: 8, endsScene: false }
]

/** How long a cut takes, as a fraction of the whole film. */
// Long, because fog is slow. At the old lengths a scene change was over
// in under a second and a half, which reads as a flicker rather than as
// weather rolling through.
const DIP = 0.026
const DISSOLVE = 0.030
const RISE = 0.62      // how much of that is spent rolling in before the cut

/**
 * How long the fog around cut `i` takes to come in and to clear. Never more
 * than a slice of the shots either side: a short scene between two banks of
 * fog must still be mostly scene.
 */
export function fogSpan (i, shots = SHOTS) {
  const full = shots[i].trans === 'dip' ? DIP : DISSOLVE
  const before = shots[i - 1]
  return {
    rise: Math.min(full * RISE, before ? 0.22 * (before.until - before.at) : 1),
    fall: Math.min(full, 0.28 * (shots[i].until - shots[i].at))
  }
}

export function shotIndexAt (s) {
  for (let i = SHOTS.length - 1; i >= 0; i--) if (s >= SHOTS[i].at) return i
  return 0
}

export function shotAt (s) {
  return SHOTS[shotIndexAt(s)]
}

/**
 * Where the film stops to wait for a tap at the end of shot `i`.
 *
 * Not on the cut. The cut is where the fog is thickest and where the story
 * has already changed places, so parking there showed a blank screen, or a
 * place nobody had arrived at yet. It stops just before the fog starts to
 * rise, and the tap lets the rest of the shot run.
 */
export function holdPointOf (i, shots = SHOTS) {
  const next = shots[i + 1]
  if (!next) return shots[i].until
  if (next.trans === 'cut') return shots[i].until - 1e-5
  return shots[i].until - fogSpan(i + 1, shots).rise - 1e-5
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
  for (let i = 0; i < SHOTS.length; i++) {
    const shot = SHOTS[i]
    if (shot.trans === 'cut') continue
    const depth = shot.trans === 'dip' ? 1 : 0.68
    const { rise, fall } = fogSpan(i)
    const d = s - shot.at
    let a = 0
    if (d < 0) a = smooth(1 + d / rise)
    else a = smooth(1 - d / fall)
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
