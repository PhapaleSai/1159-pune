// The middle act: the one window with someone in it.
//
// IMPORTANT, AND NOT NEGOTIABLE: this draws no likeness. There is no still,
// frame, logo, music, catchphrase or named scene from any television show
// anywhere in this file or this project. What is here is original physical
// comedy performed by a silhouette, read through a lit window at a distance.
// The resemblance is carried by shape and behaviour -- round-bellied, too
// eager, too close -- never by a face, and never by a quotation.
//
// A viewer who has never seen the show must read the whole thing as "a man
// across the street is having a bad time with a firework" and laugh anyway.
// If it needs a caption to land, it has failed: cut the caption, not the
// window.
import { rgb } from '../core/palette.js'
import { clamp01, lerp, range } from '../core/ease.js'
import { seededAt } from '../core/rand.js'


// Film-time bounds of the gag. These are keyed to the three shots that are
// ABOUT him (global 0.44 -> 0.64): when they were keyed to the old
// continuous camera, the whole performance played while the camera was
// pointed at the hills.
// Film-time bounds. The show moved from one in the morning on the 30th
// to half past nine on the 31st, where it belongs, so these moved with
// it. The shape of the performance inside the window is unchanged.
const ACT_START = 0.077
const ACT_END = 0.325

// Keyframes. bodyY / plate are fractions of the window; leanIn and the arms are
// 0..1. `offstage` steps rather than interpolating -- you are either in frame
// or you are not.
export const POSES = [
  { t: 0.077, offstage: true,  bodyY: 0.34, leanIn: 0.00, armR: 0.00, armL: 0.00, plate: 0.0 },
  { t: 0.092, offstage: false, bodyY: 0.30, leanIn: 0.05, armR: 0.05, armL: 0.05, plate: 1.0 }, // settles with a plate
  { t: 0.122, offstage: false, bodyY: 0.28, leanIn: 0.45, armR: 0.05, armL: 0.05, plate: 1.0 }, // leans closer
  { t: 0.152, offstage: false, bodyY: 0.26, leanIn: 0.95, armR: 0.05, armL: 0.05, plate: 1.0 }, // nose almost on it
  { t: 0.176, offstage: false, bodyY: 0.30, leanIn: 0.10, armR: 0.30, armL: 0.05, plate: 0.6 }, // notices, opens the window
  { t: 0.200, offstage: false, bodyY: 0.33, leanIn: 0.20, armR: 0.85, armL: 0.10, plate: 0.3 }, // reaches out with the stick
  { t: 0.232, offstage: false, bodyY: 0.36, leanIn: 0.35, armR: 1.00, armL: 0.15, plate: 0.2 }, // leans further. further.
  { t: 0.246, offstage: true,  bodyY: 0.60, leanIn: 0.00, armR: 0.20, armL: 0.20, plate: 0.0 }, // IT GOES OFF
  { t: 0.266, offstage: true,  bodyY: 0.60, leanIn: 0.00, armR: 0.20, armL: 0.20, plate: 0.0 }, // a pause
  { t: 0.282, offstage: false, bodyY: 0.32, leanIn: 0.00, armR: 0.00, armL: 0.00, plate: 0.0 }, // reappears, perfectly still
  { t: 0.302, offstage: false, bodyY: 0.30, leanIn: 0.00, armR: 0.15, armL: 0.15, plate: 0.0 }, // dusts himself off
  { t: 0.325, offstage: false, bodyY: 0.29, leanIn: 0.30, armR: 0.05, armL: 0.05, plate: 0.0 }  // back to the TV
]

/** Pure function of t, so the viewer can scrub the gag back and forth. */
export function poseAt (t) {
  if (t <= POSES[0].t) return { ...POSES[0] }
  const last = POSES[POSES.length - 1]
  if (t >= last.t) return { ...last }
  let i = 0
  while (i < POSES.length - 1 && POSES[i + 1].t <= t) i++
  const a = POSES[i], b = POSES[i + 1]
  const u = (t - a.t) / (b.t - a.t)
  return {
    offstage: a.offstage,            // steps, never blends
    bodyY: lerp(a.bodyY, b.bodyY, u),
    leanIn: lerp(a.leanIn, b.leanIn, u),
    armR: lerp(a.armR, b.armR, u),
    armL: lerp(a.armL, b.armL, u),
    plate: lerp(a.plate, b.plate, u)
  }
}

const IGNITION = 0.246

/** The anar on his parapet: unlit, then lit, then burning on cheerfully. */
const PEAK = IGNITION + 0.010     // the flash is brief; the fountain is not

export function anarState (t) {
  if (t < IGNITION) return { lit: false, fizz: 0, flash: 0 }
  const spike = t <= PEAK ? 1 : Math.exp(-(t - PEAK) / 0.018)
  const steady = 0.06 * range(t, PEAK, PEAK + 0.05)
  return {
    lit: true,
    fizz: clamp01(0.35 + 0.65 * range(t, IGNITION, IGNITION + 0.03)),
    flash: clamp01(spike + steady)
  }
}

/** The TV flicker: slow and irregular, never a strobe. Constant when motion
 *  is reduced -- the room is simply lit. */
export const tvGlowAt = (t, reduced, clock) =>
  reduced ? 0.9 : 0.82 + 0.18 * Math.sin((clock || 0) * 13) * Math.sin((clock || 0) * 5.1 + 1.1)

/**
 * The show, playing on his television.
 *
 * It used to be a window across the street, which only worked while there
 * was a building opposite. There is not one any more -- he is on top of the
 * city -- and besides, this is better: it is not a neighbour he is watching,
 * it is the programme he never misses, on his own set, on the last evening
 * of the year.
 *
 * STILL NOT NEGOTIABLE: no likeness, no still, no frame, no logo, no music,
 * no catchphrase, no named scene. Original physical comedy, performed by a
 * silhouette. If it needs a caption to land, it has failed.
 */
export function drawGagInto (ctx, rect, env) {
  const t = env.t
  const pose = poseAt(t)
  const anar = anarState(t)
  const win = rect

  // --- the room floods that warm title-card yellow ---
  // With reduced motion the room is simply lit: no flicker, no guttering.
  const gutter = env.reduced
    ? 1
    : (t > 0.45 && t < 0.49 ? 0.45 + 0.55 * Math.abs(Math.sin(t * 320)) : 1)
  const tvGlow = tvGlowAt(t, env.reduced, env.clock) * gutter
  ctx.save()
  ctx.beginPath()
  ctx.rect(win.x, win.y, win.w, win.h)
  ctx.clip()

  // A flat fill reads as a brown rectangle. It has to be a room on a
  // screen: light that falls off, and a back wall behind him.
  const room = ctx.createLinearGradient(win.x, win.y, win.x, win.y + win.h)
  room.addColorStop(0, rgb([150, 104, 44], 0.80 * tvGlow))
  room.addColorStop(0.45, rgb([226, 168, 72], 0.92 * tvGlow))
  room.addColorStop(1, rgb([120, 76, 30], 0.86 * tvGlow))
  ctx.fillStyle = room
  ctx.fillRect(win.x, win.y, win.w, win.h)
  // the corner of the room nearest the lamp
  const warm = ctx.createRadialGradient(
    win.x + win.w * 0.72, win.y + win.h * 0.46, 0,
    win.x + win.w * 0.72, win.y + win.h * 0.46, win.w * 0.8)
  warm.addColorStop(0, rgb([255, 226, 158], 0.55 * tvGlow))
  warm.addColorStop(1, rgb([255, 200, 110], 0))
  ctx.fillStyle = warm
  ctx.fillRect(win.x, win.y, win.w, win.h)

  // --- the room behind him, so the window is a room and not a rectangle ---
  const unit = win.h
  ctx.fillStyle = 'rgba(120,70,22,0.30)'
  ctx.fillRect(win.x, win.y + unit * 0.74, win.w, unit * 0.26)      // the floor
  ctx.fillStyle = 'rgba(40,22,8,0.35)'
  ctx.fillRect(win.x + win.w * 0.03, win.y + unit * 0.46, win.w * 0.16, unit * 0.30)  // a cupboard
  // the television he was watching, throwing the light
  ctx.fillStyle = 'rgba(255,236,190,0.55)'
  ctx.fillRect(win.x + win.w * 0.78, win.y + unit * 0.40, win.w * 0.17, unit * 0.22)

  // --- the performance ---
  //
  // He was a flat brown silhouette, and a silhouette on a small bright
  // rectangle reads as a smudge, not a person. He is a cartoon now, drawn
  // the same way the boy is: flat colour, dark outline, big head.
  //
  // STILL NOT NEGOTIABLE: this is an ORIGINAL character, not a likeness.
  // No face, hair, build, dress or catchphrase copied from anybody real or
  // from the programme. An affectionate nod to the kind of slapstick that
  // show does -- a round uncle, a firecracker and a bad decision -- is the
  // whole of it.
  if (!pose.offstage) {
    const ck = env.clock || 0
    const breath = env.reduced ? 0 : Math.sin(ck * 1.7) * unit * 0.010
    const fidget = env.reduced ? 0 : Math.sin(ck * 2.6 + 1.1) * unit * 0.006

    // Sized and placed off the SCREEN, not off an abstract unit: measured
    // the old way his head was cropped off the top of the television.
    const cx = win.x + win.w * (0.40 + pose.leanIn * 0.12)
    const by = win.y + win.h * (0.50 + pose.bodyY * 0.28) + breath
    const bodyW = win.w * 0.19
    const bodyH = win.h * 0.25
    const lw = Math.max(1, unit * 0.012)

    // His shadow on the floor, before anything else of him. Without it he
    // is a cut-out pasted on a wall rather than a man standing in a room,
    // and the light is a lamp high on the right, so it falls left and
    // short.
    ctx.save()
    ctx.fillStyle = 'rgba(62,32,8,0.34)'
    ctx.beginPath()
    ctx.ellipse(cx - bodyW * 0.18, win.y + win.h * 0.745, bodyW * 1.05, win.h * 0.030, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
    // Bright yellow kurta with a dark embroidered placket. That garment is
    // what makes anyone who watches the show recognise the joke -- and it
    // is a garment, not a likeness. The face, build and name are original
    // and stay that way.
    const KURTA = '#f2c21c'
    const KURTA_SH = '#d9a414'
    const VEST = '#b8860f'
    const SKIN = '#e8b989'
    const HAIR = '#2b2119'
    const INK = 'rgba(28,20,14,0.88)'
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'

    // legs in loose pyjama, planted wide
    ctx.strokeStyle = KURTA_SH
    ctx.lineWidth = bodyW * 0.30
    ctx.beginPath()
    ctx.moveTo(cx - bodyW * 0.22, by + bodyH * 0.44)
    ctx.lineTo(cx - bodyW * 0.34 + fidget, by + bodyH * 1.02)
    ctx.moveTo(cx + bodyW * 0.20, by + bodyH * 0.44)
    ctx.lineTo(cx + bodyW * 0.34 - fidget, by + bodyH * 1.02)
    ctx.stroke()
    ctx.strokeStyle = '#3a3229'
    ctx.lineWidth = bodyW * 0.20
    ctx.beginPath()
    ctx.moveTo(cx - bodyW * 0.40, by + bodyH * 1.05)
    ctx.lineTo(cx - bodyW * 0.22, by + bodyH * 1.05)
    ctx.moveTo(cx + bodyW * 0.22, by + bodyH * 1.05)
    ctx.lineTo(cx + bodyW * 0.40, by + bodyH * 1.05)
    ctx.stroke()

    // the belly: the whole joke of the shape
    ctx.fillStyle = KURTA
    ctx.beginPath()
    ctx.ellipse(cx, by + bodyH * 0.14, bodyW * 0.62, bodyH * 0.52, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = INK
    ctx.lineWidth = lw
    ctx.stroke()

    // the embroidered placket down the front, and a collar
    ctx.fillStyle = '#8c5a12'
    ctx.fillRect(cx - bodyW * 0.055, by - bodyH * 0.30, bodyW * 0.11, bodyH * 0.52)
    ctx.fillStyle = VEST
    ctx.beginPath()
    ctx.ellipse(cx, by - bodyH * 0.34, bodyW * 0.22, bodyH * 0.10, 0, 0, Math.PI * 2)
    ctx.fill()
    // the paisley, suggested rather than drawn
    ctx.fillStyle = 'rgba(214,160,20,0.75)'
    for (let i = 0; i < 7; i++) {
      const ax = cx + (seededAt(i, 441) - 0.5) * bodyW * 0.9
      const ay = by + bodyH * (0.02 + seededAt(i, 442) * 0.38)
      ctx.beginPath()
      ctx.ellipse(ax, ay, bodyW * 0.045, bodyW * 0.028, 0.6, 0, Math.PI * 2)
      ctx.fill()
    }

    // arms: the near one out toward the firecracker
    ctx.strokeStyle = KURTA
    ctx.lineWidth = bodyW * 0.22
    ctx.beginPath()
    ctx.moveTo(cx + bodyW * 0.44, by - bodyH * 0.08)
    ctx.quadraticCurveTo(
      cx + bodyW * (0.82 + pose.armR * 0.30), by + bodyH * (0.04 - pose.armR * 0.26),
      cx + bodyW * (1.05 + pose.armR * 0.55), by + bodyH * (0.14 - pose.armR * 0.40))
    ctx.moveTo(cx - bodyW * 0.44, by - bodyH * 0.08)
    ctx.quadraticCurveTo(cx - bodyW * 0.80, by + bodyH * 0.20,
      cx - bodyW * (0.70 + pose.armL * 0.6), by + bodyH * (0.46 - pose.armL * 0.8))
    ctx.stroke()
    ctx.fillStyle = SKIN
    ctx.beginPath()
    ctx.arc(cx + bodyW * (1.05 + pose.armR * 0.55), by + bodyH * (0.14 - pose.armR * 0.40),
      bodyW * 0.13, 0, Math.PI * 2)
    ctx.arc(cx - bodyW * (0.70 + pose.armL * 0.6), by + bodyH * (0.46 - pose.armL * 0.8),
      bodyW * 0.13, 0, Math.PI * 2)
    ctx.fill()

    // the head: big, round, startled
    const hr = bodyW * 0.40
    const hx = cx + bodyW * 0.06 * pose.leanIn
    const hy = by - bodyH * 0.62 - hr * 0.5
    ctx.fillStyle = SKIN
    ctx.beginPath(); ctx.arc(hx, hy, hr, 0, Math.PI * 2); ctx.fill()
    ctx.strokeStyle = INK; ctx.lineWidth = lw; ctx.stroke()
    // hair round the back and sides, thin on top
    ctx.fillStyle = HAIR
    ctx.beginPath()
    ctx.arc(hx, hy, hr, Math.PI * 1.03, Math.PI * 1.97)
    ctx.quadraticCurveTo(hx, hy - hr * 0.78, hx + hr * 0.95, hy - hr * 0.22)
    ctx.closePath(); ctx.fill()
    // eyes, wide open, getting wider as it goes wrong
    // how wide his eyes are: it tracks the arm that is reaching into trouble
    const alarm = Math.max(0, Math.min(1, pose.armR))
    const eo = hr * (0.26 + alarm * 0.12)
    ctx.fillStyle = '#fdfdfd'
    ctx.beginPath()
    ctx.ellipse(hx - hr * 0.30, hy - hr * 0.04, hr * 0.20, eo, 0, 0, Math.PI * 2)
    ctx.ellipse(hx + hr * 0.30, hy - hr * 0.04, hr * 0.20, eo, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#241a12'
    ctx.beginPath()
    ctx.arc(hx - hr * 0.28, hy - hr * 0.02, hr * 0.10, 0, Math.PI * 2)
    ctx.arc(hx + hr * 0.32, hy - hr * 0.02, hr * 0.10, 0, Math.PI * 2)
    ctx.fill()
    // a moustache, and a mouth that opens as the alarm rises
    ctx.fillStyle = HAIR
    ctx.beginPath()
    ctx.ellipse(hx, hy + hr * 0.36, hr * 0.42, hr * 0.12, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#6d3326'
    ctx.beginPath()
    ctx.ellipse(hx, hy + hr * 0.62, hr * (0.14 + alarm * 0.16), hr * (0.08 + alarm * 0.22), 0, 0, Math.PI * 2)
    ctx.fill()
  }

  ctx.restore()

  // --- the anar on the floor of the room, where he is reaching ---
  //
  // It used to sit at 1.08 of the screen's width: off the right-hand edge,
  // and the screen is clipped, so the punchline of the gag was never
  // drawn at all. He reached at nothing for twenty seconds, which is
  // exactly how it looked.
  const ax = win.x + win.w * 0.78
  const ay = win.y + win.h * 0.80
  // the little clay pot it comes in
  ctx.fillStyle = 'rgba(96,52,30,0.95)'
  ctx.beginPath()
  ctx.moveTo(ax - win.w * 0.030, ay)
  ctx.lineTo(ax + win.w * 0.030, ay)
  ctx.lineTo(ax + win.w * 0.019, ay - win.h * 0.075)
  ctx.lineTo(ax - win.w * 0.019, ay - win.h * 0.075)
  ctx.closePath()
  ctx.fill()
  if (anar.lit) {
    // the only hard light in the film before midnight, and the only moment the
    // haze clears locally
    const reach = win.h * (0.5 + 2.6 * anar.flash)
    const g = ctx.createRadialGradient(ax, ay - win.h * 0.09, 0, ax, ay - win.h * 0.09, reach)
    g.addColorStop(0, `rgba(255,246,214,${0.95 * clamp01(anar.flash + 0.25)})`)
    g.addColorStop(0.35, `rgba(255,208,128,${0.5 * clamp01(anar.flash + 0.15)})`)
    g.addColorStop(1, 'rgba(255,190,96,0)')
    ctx.fillStyle = g
    ctx.fillRect(ax - reach, ay - win.h * 0.09 - reach, reach * 2, reach * 2)
    // The fountain. This was nine symmetric arcs radiating from one point,
    // which reads as a spider sitting on the parapet. An anar throws sparks
    // UP in a narrow cone and lets them fall back: a spray, with gravity.
    const sx = ax
    const sy = ay - win.h * 0.075
    const ck = env.reduced ? 1.2 : (env.clock || 0)
    const power = anar.fizz
    const sparks = env.reduced ? 14 : 30
    for (let i = 0; i < sparks; i++) {
      // each spark has its own launch, and loops on its own schedule
      const phase = (ck * (0.9 + seededAt(i, 401) * 0.7) + seededAt(i, 402)) % 1
      const spd = 0.45 + seededAt(i, 403) * 0.55
      const lean = (seededAt(i, 404) - 0.5) * 0.9
      const up = win.h * (0.30 + 0.85 * power) * spd
      // ballistic: up fast, then falling
      const px = sx + lean * up * phase * 1.25
      const py = sy - up * phase + up * 1.5 * phase * phase
      if (py > sy + win.h * 0.14) continue
      const fade = (1 - phase) * power
      const r = Math.max(0.7, win.w * 0.016) * (0.5 + seededAt(i, 405) * 0.9)
      ctx.fillStyle = `rgba(255,${228 - Math.floor(seededAt(i, 406) * 60)},${150 - Math.floor(seededAt(i, 407) * 90)},${0.85 * fade})`
      ctx.beginPath()
      ctx.arc(px, py, r, 0, Math.PI * 2)
      ctx.fill()
    }
    // the bright core sitting on the parapet
    const core = ctx.createRadialGradient(sx, sy, 0, sx, sy, win.w * 0.16 * (0.6 + power))
    core.addColorStop(0, `rgba(255,252,236,${0.9 * power})`)
    core.addColorStop(1, 'rgba(255,200,110,0)')
    ctx.fillStyle = core
    ctx.fillRect(sx - win.w * 0.2, sy - win.w * 0.2, win.w * 0.4, win.w * 0.4)
  }
  void ACT_END
}
