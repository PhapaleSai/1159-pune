/**
 * What he falls asleep to: somebody on a small stage with a microphone, a
 * stool, a bottle of water and a brick wall. A comic, not a portrait of one.
 */
import { drawPerson } from './people.js'

const COMIC = { skin: [186, 130, 94], hair: [30, 24, 26], top: [58, 70, 96], leg: [46, 48, 66], shoe: [236, 232, 226], helmet: [80, 80, 80] }

export function drawStandupInto (ctx, r, { clock = 0, reduced = false } = {}) {
  const ck = reduced ? 0 : clock
  const X = (k) => r.x + r.w * k
  const Y = (k) => r.y + r.h * k
  ctx.save()
  ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip()
  ctx.fillStyle = 'rgb(126,58,52)'
  ctx.fillRect(r.x, r.y, r.w, r.h)
  for (let row = 0; row < 12; row++) for (let k = -1; k < 13; k++) {
    ctx.fillStyle = (row * 5 + k * 3) % 4 ? 'rgb(160,76,62)' : 'rgb(178,92,72)'
    ctx.fillRect(X((k + (row % 2) * 0.5) / 12) + 1, Y(row * 0.07) + 1, r.w / 12 - 2, r.h * 0.07 - 2)
  }
  const spot = ctx.createRadialGradient(X(0.5), Y(0.45), 0, X(0.5), Y(0.45), r.w * 0.42)
  spot.addColorStop(0, 'rgba(255,238,190,0.75)'); spot.addColorStop(1, 'rgba(60,14,30,0.45)')
  ctx.fillStyle = spot
  ctx.fillRect(r.x, r.y, r.w, r.h)
  ctx.fillStyle = 'rgb(112,70,52)'
  ctx.fillRect(r.x, Y(0.80), r.w, r.h * 0.2)
  // a sign, in pink tube
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.font = `${Math.max(9, Math.round(r.h * 0.12))}px 'Caveat', cursive`
  ctx.fillStyle = Math.sin(ck * 9) > -0.96 ? 'rgb(255,190,216)' : 'rgb(190,110,140)'
  ctx.fillText('Comedy Night', X(0.21), Y(0.16))
  // stool, bottle
  ctx.fillStyle = 'rgb(76,48,44)'
  ctx.fillRect(X(0.70), Y(0.62), r.w * 0.09, r.h * 0.03)
  for (const k of [0.71, 0.775]) ctx.fillRect(X(k), Y(0.64), r.w * 0.009, r.h * 0.20)
  ctx.fillStyle = 'rgb(176,220,240)'
  ctx.fillRect(X(0.735), Y(0.52), r.w * 0.020, r.h * 0.10)
  // him: a few steps one way, a few back, the free hand doing half the work
  const pace = Math.sin(ck * 0.5)
  const h = r.h * 0.70
  const px = X(0.48 + 0.07 * pace)
  const py = Y(0.86) - h * 0.465
  const dir = Math.cos(ck * 0.5) > 0 ? 1 : -1
  drawPerson(ctx, { x: px, y: py, h, dir, pose: 'stand', look: COMIC, light: [1.1, 1.02, 0.94], clock: ck, smile: 1, mic: true, cheers: 0.5 + 0.5 * Math.sin(ck * 2.1), gape: 0.35 + 0.35 * Math.sin(ck * 8) })
  // the front rows, shaking
  for (let i = 0; i < 9; i++) {
    const a = X(0.04 + i * 0.115)
    const b = Y(0.985) - Math.abs(Math.sin(ck * 6 + i * 1.3)) * r.h * 0.018
    ctx.fillStyle = i % 2 ? 'rgb(52,28,46)' : 'rgb(66,34,52)'
    ctx.beginPath(); ctx.arc(a, b - r.h * 0.05, r.h * 0.050, 0, Math.PI * 2); ctx.fill()
    ctx.beginPath(); ctx.ellipse(a, b + r.h * 0.05, r.w * 0.050, r.h * 0.07, 0, 0, Math.PI * 2); ctx.fill()
  }
  ctx.restore()
}
