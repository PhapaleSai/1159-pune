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
const ACT_START = 0.385
const ACT_END = 0.625

// Keyframes. bodyY / plate are fractions of the window; leanIn and the arms are
// 0..1. `offstage` steps rather than interpolating -- you are either in frame
// or you are not.
export const POSES = [
  { t: 0.377, offstage: true,  bodyY: 0.34, leanIn: 0.00, armR: 0.00, armL: 0.00, plate: 0.0 },
  { t: 0.392, offstage: false, bodyY: 0.30, leanIn: 0.05, armR: 0.05, armL: 0.05, plate: 1.0 }, // settles with a plate
  { t: 0.422, offstage: false, bodyY: 0.28, leanIn: 0.45, armR: 0.05, armL: 0.05, plate: 1.0 }, // leans closer
  { t: 0.452, offstage: false, bodyY: 0.26, leanIn: 0.95, armR: 0.05, armL: 0.05, plate: 1.0 }, // nose almost on it
  { t: 0.476, offstage: false, bodyY: 0.30, leanIn: 0.10, armR: 0.30, armL: 0.05, plate: 0.6 }, // notices, opens the window
  { t: 0.500, offstage: false, bodyY: 0.33, leanIn: 0.20, armR: 0.85, armL: 0.10, plate: 0.3 }, // reaches out with the stick
  { t: 0.532, offstage: false, bodyY: 0.36, leanIn: 0.35, armR: 1.00, armL: 0.15, plate: 0.2 }, // leans further. further.
  { t: 0.546, offstage: true,  bodyY: 0.60, leanIn: 0.00, armR: 0.20, armL: 0.20, plate: 0.0 }, // IT GOES OFF
  { t: 0.566, offstage: true,  bodyY: 0.60, leanIn: 0.00, armR: 0.20, armL: 0.20, plate: 0.0 }, // a pause
  { t: 0.582, offstage: false, bodyY: 0.32, leanIn: 0.00, armR: 0.00, armL: 0.00, plate: 0.0 }, // reappears, perfectly still
  { t: 0.602, offstage: false, bodyY: 0.30, leanIn: 0.00, armR: 0.15, armL: 0.15, plate: 0.0 }, // dusts himself off
  { t: 0.625, offstage: false, bodyY: 0.29, leanIn: 0.30, armR: 0.05, armL: 0.05, plate: 0.0 }  // back to the TV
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

const IGNITION = 0.546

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

  // --- the performance: a silhouette, no face, no features ---
  if (!pose.offstage) {
    // He is alive even when the pose is not changing: a held shot on a
    // motionless shape is a photograph, and this one runs for twenty seconds.
    const ck = env.clock || 0
    const beat = env.reduced ? 0 : Math.sin(ck * 9)
    const breath = env.reduced ? 0 : Math.sin(ck * 1.7) * unit * 0.010
    const fidget = env.reduced ? 0 : Math.sin(ck * 2.6 + 1.1) * unit * 0.006

    const cx = win.x + win.w * (0.44 + pose.leanIn * 0.14)
    const by = win.y + unit * pose.bodyY + breath
    const bodyW = win.w * 0.30
    const bodyH = unit * 0.50
    const ink = 'rgba(10,6,3,0.94)'
    ctx.fillStyle = ink
    ctx.strokeStyle = ink
    ctx.lineJoin = 'round'
    ctx.lineCap = 'round'

    // legs, planted, one knee slightly bent
    ctx.lineWidth = bodyW * 0.26
    ctx.beginPath()
    ctx.moveTo(cx - bodyW * 0.18, by + bodyH * 0.92)
    ctx.lineTo(cx - bodyW * 0.24, by + bodyH * 1.42)
    ctx.moveTo(cx + bodyW * 0.18, by + bodyH * 0.92)
    ctx.lineTo(cx + bodyW * (0.26 + 0.04 * pose.leanIn), by + bodyH * 1.42)
    ctx.stroke()

    // the kurta: narrow at the shoulder, round at the middle, flared at the hem
    ctx.beginPath()
    ctx.moveTo(cx - bodyW * 0.42, by + bodyH * 0.18)
    ctx.quadraticCurveTo(cx - bodyW * 0.78, by + bodyH * 0.62, cx - bodyW * 0.60, by + bodyH * 1.00)
    ctx.lineTo(cx + bodyW * 0.60, by + bodyH * 1.00)
    ctx.quadraticCurveTo(cx + bodyW * 0.78, by + bodyH * 0.62, cx + bodyW * 0.42, by + bodyH * 0.18)
    ctx.closePath()
    ctx.fill()

    // shoulders and neck
    ctx.beginPath()
    ctx.ellipse(cx, by + bodyH * 0.20, bodyW * 0.46, bodyH * 0.15, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.lineWidth = bodyW * 0.17
    ctx.beginPath()
    ctx.moveTo(cx, by + bodyH * 0.16)
    ctx.lineTo(cx, by + bodyH * 0.02)
    ctx.stroke()

    // the head, turning a little as he watches the thing he should not touch
    const turn = pose.leanIn * 0.10 + fidget * 0.5
    ctx.beginPath()
    ctx.ellipse(cx + turn * bodyW, by - unit * 0.012, unit * 0.058, unit * 0.066, 0, 0, Math.PI * 2)
    ctx.fill()
    // hair: a silhouette shape only
    ctx.beginPath()
    ctx.ellipse(cx + turn * bodyW, by - unit * 0.052, unit * 0.056, unit * 0.030, 0, Math.PI, 0)
    ctx.fill()

    // the reaching arm, and the long stick at the end of it
    const reach = pose.armR
    ctx.lineWidth = bodyW * 0.20
    ctx.beginPath()
    ctx.moveTo(cx + bodyW * 0.36, by + bodyH * 0.28)
    const ex = cx + bodyW * (0.40 + reach * 1.9)
    const ey = by + bodyH * (0.30 + reach * 0.42) + (reach > 0.4 ? beat * unit * 0.004 : 0)
    ctx.quadraticCurveTo(cx + bodyW * (0.70 + reach * 0.8), by + bodyH * 0.18, ex, ey)
    ctx.stroke()
    if (reach > 0.35) {
      // the stick: the part of this that was always going to end badly
      ctx.lineWidth = Math.max(1, bodyW * 0.07)
      ctx.beginPath()
      ctx.moveTo(ex, ey)
      ctx.lineTo(ex + bodyW * 0.95, ey + bodyH * 0.10)
      ctx.stroke()
    }

    // the other arm, holding the plate up and away
    ctx.lineWidth = bodyW * 0.18
    const lx = cx - bodyW * (0.42 + pose.armL * 0.7)
    const ly = by + bodyH * (0.32 + pose.armL * 0.30)
    ctx.beginPath()
    ctx.moveTo(cx - bodyW * 0.36, by + bodyH * 0.28)
    ctx.quadraticCurveTo(cx - bodyW * 0.62, by + bodyH * 0.30, lx, ly)
    ctx.stroke()
    if (pose.plate > 0.03) {
      ctx.save()
      ctx.globalAlpha = clamp01(pose.plate)
      ctx.beginPath()
      ctx.ellipse(lx - bodyW * 0.08, ly - bodyH * 0.03, bodyW * 0.34, unit * 0.020, 0, 0, Math.PI * 2)
      ctx.fill()
      // something on it, piled high
      ctx.beginPath()
      ctx.ellipse(lx - bodyW * 0.08, ly - bodyH * 0.07, bodyW * 0.17, unit * 0.022, 0, Math.PI, 0)
      ctx.fill()
      ctx.restore()
    }
  }

  ctx.restore()

  // --- the anar on the parapet, outside his window ---
  const ax = win.x + win.w * 1.08
  const ay = win.y + win.h * 1.02
  ctx.fillStyle = rgb(env.p.hillFar)
  ctx.fillRect(ax, ay - win.h * 0.10, win.w * 0.14, win.h * 0.10)
  if (anar.lit) {
    // the only hard light in the film before midnight, and the only moment the
    // haze clears locally
    const reach = win.h * (0.5 + 2.6 * anar.flash)
    const g = ctx.createRadialGradient(ax, ay - win.h * 0.12, 0, ax, ay - win.h * 0.12, reach)
    g.addColorStop(0, `rgba(255,246,214,${0.95 * clamp01(anar.flash + 0.25)})`)
    g.addColorStop(0.35, `rgba(255,208,128,${0.5 * clamp01(anar.flash + 0.15)})`)
    g.addColorStop(1, 'rgba(255,190,96,0)')
    ctx.fillStyle = g
    ctx.fillRect(ax - reach, ay - win.h * 0.12 - reach, reach * 2, reach * 2)
    // The fountain. This was nine symmetric arcs radiating from one point,
    // which reads as a spider sitting on the parapet. An anar throws sparks
    // UP in a narrow cone and lets them fall back: a spray, with gravity.
    const sx = ax + win.w * 0.07
    const sy = ay - win.h * 0.10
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
