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
import { JETHALAL_WINDOW, windowRect } from './city.js'

const ACT_START = 0.28
const ACT_END = 0.52

// Keyframes. bodyY / plate are fractions of the window; leanIn and the arms are
// 0..1. `offstage` steps rather than interpolating -- you are either in frame
// or you are not.
export const POSES = [
  { t: 0.280, offstage: true,  bodyY: 0.34, leanIn: 0.00, armR: 0.00, armL: 0.00, plate: 0.0 },
  { t: 0.300, offstage: false, bodyY: 0.30, leanIn: 0.05, armR: 0.05, armL: 0.05, plate: 1.0 }, // settles with a plate
  { t: 0.340, offstage: false, bodyY: 0.28, leanIn: 0.45, armR: 0.05, armL: 0.05, plate: 1.0 }, // leans closer
  { t: 0.370, offstage: false, bodyY: 0.26, leanIn: 0.95, armR: 0.05, armL: 0.05, plate: 1.0 }, // nose almost on it
  { t: 0.390, offstage: false, bodyY: 0.30, leanIn: 0.10, armR: 0.30, armL: 0.05, plate: 0.6 }, // notices, opens the window
  { t: 0.420, offstage: false, bodyY: 0.33, leanIn: 0.20, armR: 0.85, armL: 0.10, plate: 0.3 }, // reaches out with the stick
  { t: 0.432, offstage: false, bodyY: 0.36, leanIn: 0.35, armR: 1.00, armL: 0.15, plate: 0.2 }, // leans further. further.
  { t: 0.450, offstage: true,  bodyY: 0.60, leanIn: 0.00, armR: 0.20, armL: 0.20, plate: 0.0 }, // IT GOES OFF
  { t: 0.480, offstage: true,  bodyY: 0.60, leanIn: 0.00, armR: 0.20, armL: 0.20, plate: 0.0 }, // a pause
  { t: 0.495, offstage: false, bodyY: 0.32, leanIn: 0.00, armR: 0.00, armL: 0.00, plate: 0.0 }, // reappears, perfectly still
  { t: 0.510, offstage: false, bodyY: 0.30, leanIn: 0.00, armR: 0.15, armL: 0.15, plate: 0.0 }, // dusts himself off
  { t: 0.520, offstage: false, bodyY: 0.29, leanIn: 0.30, armR: 0.05, armL: 0.05, plate: 0.0 }  // back to the TV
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

const IGNITION = 0.432

/** The anar on his parapet: unlit, then lit, then burning on cheerfully. */
export function anarState (t) {
  if (t < IGNITION) return { lit: false, fizz: 0, flash: 0 }
  const spike = t <= 0.445 ? 1 : Math.exp(-(t - 0.445) / 0.022)
  const steady = 0.08 * range(t, 0.445, 0.48)
  return {
    lit: true,
    fizz: clamp01(0.35 + 0.65 * range(t, IGNITION, 0.46)),
    flash: clamp01(spike + steady)
  }
}

/** The TV flicker: slow and irregular, never a strobe. Constant when motion
 *  is reduced -- the room is simply lit. */
export const tvGlowAt = (t, reduced) =>
  reduced ? 0.9 : 0.82 + 0.18 * Math.sin(t * 140) * Math.sin(t * 53 + 1.1)

export function drawJethalal (ctx, env) {
  const { t, w, p } = env
  if (t < ACT_START) return
  ctx._layer?.('neighbour')

  const win = windowRect(JETHALAL_WINDOW.building, JETHALAL_WINDOW.col, JETHALAL_WINDOW.row, env)
  const pose = poseAt(t)
  const anar = anarState(t)

  // --- the room floods that warm title-card yellow ---
  // With reduced motion the room is simply lit: no flicker, no guttering.
  const gutter = env.reduced
    ? 1
    : (t > 0.45 && t < 0.49 ? 0.45 + 0.55 * Math.abs(Math.sin(t * 320)) : 1)
  const tvGlow = tvGlowAt(t, env.reduced) * gutter
  ctx.save()
  ctx.beginPath()
  ctx.rect(win.x, win.y, win.w, win.h)
  ctx.clip()

  ctx.fillStyle = rgb([236, 178, 72], 0.92 * tvGlow)
  ctx.fillRect(win.x, win.y, win.w, win.h)
  // the glow washing the ceiling of the room behind
  const ceil = ctx.createLinearGradient(0, win.y, 0, win.y + win.h)
  ceil.addColorStop(0, rgb([255, 214, 140], 0.55 * tvGlow))
  ceil.addColorStop(1, rgb([160, 104, 40], 0))
  ctx.fillStyle = ceil
  ctx.fillRect(win.x, win.y, win.w, win.h)

  // --- the silhouette: six filled primitives, no face, no features ---
  if (!pose.offstage) {
    const unit = win.h
    const cx = win.x + win.w * (0.46 + pose.leanIn * 0.16)
    const by = win.y + unit * pose.bodyY
    const bodyW = win.w * 0.34
    const bodyH = unit * 0.52
    ctx.fillStyle = 'rgba(12,8,4,0.93)'
    // belly: wider than it is tall at the waist
    ctx.beginPath()
    ctx.ellipse(cx, by + bodyH * 0.58, bodyW * 0.62, bodyH * 0.44, 0, 0, Math.PI * 2)
    ctx.fill()
    // shoulders
    ctx.fillRect(cx - bodyW * 0.44, by + bodyH * 0.16, bodyW * 0.88, bodyH * 0.30)
    // head
    ctx.beginPath()
    ctx.arc(cx, by, unit * 0.105, 0, Math.PI * 2)
    ctx.fill()
    // the reaching arm, and the long stick at the end of it
    const reach = pose.armR
    if (reach > 0.02) {
      ctx.lineCap = 'round'
      ctx.strokeStyle = 'rgba(12,8,4,0.93)'
      ctx.lineWidth = Math.max(1.4, win.w * 0.055)
      ctx.beginPath()
      ctx.moveTo(cx + bodyW * 0.30, by + bodyH * 0.26)
      ctx.lineTo(cx + bodyW * (0.30 + reach * 1.5), by + bodyH * (0.26 + reach * 0.55))
      ctx.stroke()
    }
    // the other arm
    ctx.lineWidth = Math.max(1.2, win.w * 0.045)
    ctx.beginPath()
    ctx.moveTo(cx - bodyW * 0.30, by + bodyH * 0.26)
    ctx.lineTo(cx - bodyW * (0.30 + pose.armL * 0.9), by + bodyH * (0.26 + pose.armL * 0.4))
    ctx.stroke()
    // the plate
    if (pose.plate > 0.03) {
      ctx.globalAlpha = clamp01(pose.plate)
      ctx.beginPath()
      ctx.ellipse(cx + bodyW * 0.1, by + bodyH * 0.84, bodyW * 0.30, unit * 0.022, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.globalAlpha = 1
    }
  }
  ctx.restore()

  // --- the anar on the parapet, outside his window ---
  const ax = win.x + win.w * 1.08
  const ay = win.y + win.h * 1.02
  ctx.fillStyle = rgb(p.hillFar)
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
    // the fountain itself
    ctx.strokeStyle = `rgba(255,240,196,${0.75 * anar.fizz})`
    ctx.lineWidth = Math.max(0.8, w * 0.0014)
    for (let i = 0; i < 9; i++) {
      const spread = (i / 8 - 0.5) * win.w * 1.1
      const wobble = env.reduced ? 0.8 : 0.6 + 0.4 * Math.sin(i * 2.1 + t * 90)
      const up = win.h * (0.18 + 0.5 * anar.fizz) * wobble
      ctx.beginPath()
      ctx.moveTo(ax + win.w * 0.07, ay - win.h * 0.10)
      ctx.quadraticCurveTo(ax + win.w * 0.07 + spread * 0.5, ay - win.h * 0.10 - up, ax + win.w * 0.07 + spread, ay - win.h * 0.02)
      ctx.stroke()
    }
  }
  void ACT_END
}
