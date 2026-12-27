/**
 * FC Road on the 31st: nobody is going anywhere and everybody is delighted.
 * All of it is in the far lane, smaller and dimmer, so that the three on the
 * Chetak are what you look at.
 */
import { drawPerson } from './people.js'
import { FOLK } from './crowd.js'

const mod = (a, n) => ((a % n) + n) % n
export const TRAFFIC = [
  { kind: 'car', body: [196, 72, 74], who: [0, 1, 2] },
  { kind: 'bike', body: [66, 120, 176], who: [5, 3] },
  { kind: 'auto', body: [246, 196, 54], who: [4, 6] },
  { kind: 'bike', body: [90, 150, 104], who: [7, 2] },
  { kind: 'car', body: [226, 230, 238], who: [7, 6, 5] },
  { kind: 'bike', body: [206, 108, 60], who: [0, 1] }
]
const LIGHT = [0.84, 0.76, 0.82]
const col = (c, k = 1) => `rgb(${c.map((v, i) => Math.round(Math.min(255, v * k * LIGHT[i]))).join(',')})`

export function drawTraffic (ctx, { w, h, ck, went, roadTop, ground, H }) {
  const tall = h > w
  const s = H * (tall ? 0.52 : 0.60)                       // a person out there
  const gap = Math.max(w * (tall ? 0.52 : 0.30), s * 1.75)
  const span = gap * TRAFFIC.length
  TRAFFIC.forEach((v, i) => {
    const x = mod(i * gap - went * w * (tall ? 0.115 : 0.070) + Math.sin(ck * 0.5 + i * 2) * s * 0.08, span) - gap
    if (x > w + gap) return
    const y = roadTop + (ground - roadTop) * (i % 2 ? 0.34 : 0.24)
    ctx.fillStyle = 'rgba(16,10,30,0.36)'
    ctx.beginPath(); ctx.ellipse(x, y, s * (v.kind === 'car' ? 0.78 : 0.46), s * 0.035, 0, 0, Math.PI * 2); ctx.fill()
    ;({ car, bike, auto })[v.kind](ctx, x, y + Math.sin(ck * 8 + i) * s * 0.003, s, v, ck + i * 1.9)
  })
}

function wheel (ctx, x, y, r, ck) {
  ctx.fillStyle = 'rgb(30,26,38)'; ctx.beginPath(); ctx.arc(x, y - r, r, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = 'rgb(150,150,166)'; ctx.beginPath(); ctx.arc(x, y - r, r * 0.52, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = 'rgb(60,56,72)'; ctx.lineWidth = r * 0.12
  for (let i = 0; i < 3; i++) { const a = ck * 5 + i * Math.PI / 3; ctx.beginPath(); ctx.moveTo(x - Math.cos(a) * r * 0.5, y - r - Math.sin(a) * r * 0.5); ctx.lineTo(x + Math.cos(a) * r * 0.5, y - r + Math.sin(a) * r * 0.5); ctx.stroke() }
}

/** A paper party hat, on whoever's head is at hip (x, y). */
function hat (ctx, x, y, s, lean, c) {
  const hx = x + s * lean
  const hy = y - s * 0.475
  ctx.fillStyle = c
  ctx.beginPath(); ctx.moveTo(hx - s * 0.045, hy); ctx.lineTo(hx + s * 0.050, hy); ctx.lineTo(hx + s * 0.002, hy - s * 0.115); ctx.closePath(); ctx.fill()
  ctx.fillStyle = 'rgb(255,226,120)'
  ctx.beginPath(); ctx.arc(hx + s * 0.002, hy - s * 0.118, s * 0.017, 0, Math.PI * 2); ctx.fill()
}

function balloons (ctx, x, y, s, ck) {
  for (const [i, c] of ['rgb(230,96,110)', 'rgb(250,200,90)', 'rgb(110,180,220)'].entries()) {
    const bx = x - s * (0.10 + i * 0.085) + Math.sin(ck * 1.8 + i) * s * 0.02
    const by = y - s * (0.30 + 0.08 * (i % 2))
    ctx.strokeStyle = 'rgba(240,236,250,0.6)'; ctx.lineWidth = Math.max(0.7, s * 0.004)
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(bx, by); ctx.stroke()
    ctx.fillStyle = c
    ctx.beginPath(); ctx.ellipse(bx, by - s * 0.05, s * 0.046, s * 0.056, 0, 0, Math.PI * 2); ctx.fill()
  }
}

const HATS = ['rgb(232,92,120)', 'rgb(92,170,214)', 'rgb(150,200,96)']

function car (ctx, x, y, s, v, ck) {
  const X = (a) => x + a * s
  const Y = (a) => y - a * s
  // somebody is up through the sunroof
  drawPerson(ctx, { x: X(-0.10), y: Y(0.62), h: s * 0.92, pose: 'stand', look: FOLK[v.who[1]], light: LIGHT, clock: ck, noLegs: true, wave: 1, hooray: 0.5 + 0.5 * Math.sin(ck * 1.6), joy: 1, smile: 1 })
  hat(ctx, X(-0.10), Y(0.62), s * 0.92, 0.028, HATS[0])
  balloons(ctx, X(-0.55), Y(0.52), s, ck)
  ctx.fillStyle = col(v.body)
  ctx.beginPath(); ctx.moveTo(X(-0.50), Y(0.46)); ctx.quadraticCurveTo(X(-0.40), Y(0.74), X(-0.24), Y(0.75)); ctx.lineTo(X(0.12), Y(0.75)); ctx.quadraticCurveTo(X(0.27), Y(0.73), X(0.42), Y(0.46)); ctx.closePath(); ctx.fill()
  ctx.fillStyle = 'rgb(120,112,146)'
  ctx.beginPath(); ctx.moveTo(X(-0.41), Y(0.46)); ctx.quadraticCurveTo(X(-0.33), Y(0.69), X(-0.23), Y(0.69)); ctx.lineTo(X(0.11), Y(0.69)); ctx.quadraticCurveTo(X(0.22), Y(0.67), X(0.33), Y(0.46)); ctx.closePath(); ctx.fill()
  // and two at the windows
  for (const [k, id] of [[-0.24, v.who[0]], [0.07, v.who[2]]]) drawPerson(ctx, { x: X(k), y: Y(0.235), h: s * 0.80, pose: 'sit', look: FOLK[id], light: LIGHT, clock: ck + k * 9, noLegs: true, wave: k < 0 ? 0.55 + 0.45 * Math.sin(ck * 1.2) : 0, joy: k < 0 ? 1 : 0, smile: 1 })
  ctx.fillStyle = col(v.body)
  ctx.fillRect(X(-0.10), Y(0.70), s * 0.030, s * 0.25)
  ctx.beginPath(); ctx.moveTo(X(-0.72), Y(0.14)); ctx.quadraticCurveTo(X(-0.76), Y(0.42), X(-0.60), Y(0.46)); ctx.lineTo(X(0.44), Y(0.46)); ctx.quadraticCurveTo(X(0.72), Y(0.42), X(0.75), Y(0.26)); ctx.lineTo(X(0.75), Y(0.14)); ctx.closePath(); ctx.fill()
  ctx.fillStyle = col(v.body, 0.74)
  ctx.fillRect(X(-0.73), Y(0.19), s * 1.48, s * 0.05); ctx.fillRect(X(-0.095), Y(0.45), s * 0.008, s * 0.28)
  ctx.fillStyle = 'rgb(255,240,190)'; ctx.beginPath(); ctx.ellipse(X(0.70), Y(0.32), s * 0.035, s * 0.030, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = 'rgb(232,70,66)'; ctx.fillRect(X(-0.735), Y(0.36), s * 0.035, s * 0.07)
  for (const k of [-0.44, 0.46]) wheel(ctx, X(k), y, s * 0.125, ck)
}

function bike (ctx, x, y, s, v, ck) {
  const X = (a) => x + a * s
  const Y = (a) => y - a * s
  wheel(ctx, X(-0.30), y, s * 0.135, ck); wheel(ctx, X(0.42), y, s * 0.135, ck)
  ctx.strokeStyle = 'rgb(60,54,72)'; ctx.lineWidth = s * 0.030; ctx.lineCap = 'round'
  ctx.beginPath(); ctx.moveTo(X(0.42), Y(0.135)); ctx.lineTo(X(0.30), Y(0.50)); ctx.lineTo(X(0.35), Y(0.60)); ctx.moveTo(X(-0.30), Y(0.135)); ctx.lineTo(X(0.06), Y(0.16)); ctx.stroke()
  ctx.fillStyle = 'rgb(74,68,86)'; ctx.fillRect(X(-0.04), Y(0.32), s * 0.20, s * 0.18)
  const hip = Y(0.47)
  drawPerson(ctx, { x: X(-0.20), y: hip, h: s * 0.92, pose: 'pillion', look: FOLK[v.who[1]], light: LIGHT, clock: ck, wind: 0.7, wave: 1, hooray: 0.5 + 0.5 * Math.sin(ck * 1.4), joy: 1, smile: 1 })
  hat(ctx, X(-0.20), hip, s * 0.92, 0.058, HATS[v.who[1] % 3])
  drawPerson(ctx, { x, y: hip, h: s, pose: 'ride', look: FOLK[v.who[0]], light: LIGHT, clock: ck, helmet: true, smile: 1 })
  ctx.fillStyle = col(v.body)
  ctx.beginPath(); ctx.moveTo(X(0.06), Y(0.44)); ctx.quadraticCurveTo(X(0.16), Y(0.55), X(0.30), Y(0.47)); ctx.lineTo(X(0.27), Y(0.36)); ctx.lineTo(X(0.08), Y(0.36)); ctx.closePath(); ctx.fill()
  ctx.beginPath(); ctx.moveTo(X(-0.42), Y(0.44)); ctx.lineTo(X(0.06), Y(0.44)); ctx.lineTo(X(0.04), Y(0.36)); ctx.lineTo(X(-0.32), Y(0.36)); ctx.closePath(); ctx.fill()
  ctx.fillStyle = 'rgb(255,240,190)'; ctx.beginPath(); ctx.arc(X(0.37), Y(0.48), s * 0.035, 0, Math.PI * 2); ctx.fill()
}

function auto (ctx, x, y, s, v, ck) {
  const X = (a) => x + a * s
  const Y = (a) => y - a * s
  ctx.fillStyle = 'rgb(92,80,96)'
  ctx.fillRect(X(-0.46), Y(0.80), s * 0.78, s * 0.42)
  drawPerson(ctx, { x: X(-0.27), y: Y(0.30), h: s * 0.86, pose: 'sit', look: FOLK[v.who[1]], light: LIGHT, clock: ck, noLegs: true, wave: 0.8, joy: 1, smile: 1 })
  drawPerson(ctx, { x: X(0.08), y: Y(0.30), h: s * 0.86, pose: 'ride', look: FOLK[v.who[0]], light: LIGHT, clock: ck, noLegs: true, smile: 1 })
  ctx.fillStyle = col([44, 48, 58])
  ctx.beginPath(); ctx.moveTo(X(-0.54), Y(0.78)); ctx.quadraticCurveTo(X(-0.50), Y(0.95), X(-0.30), Y(0.95)); ctx.lineTo(X(0.20), Y(0.95)); ctx.quadraticCurveTo(X(0.38), Y(0.93), X(0.44), Y(0.80)); ctx.closePath(); ctx.fill()
  ctx.fillRect(X(-0.54), Y(0.80), s * 0.07, s * 0.40); ctx.fillRect(X(-0.10), Y(0.80), s * 0.025, s * 0.40)
  ctx.strokeStyle = col([44, 48, 58]); ctx.lineWidth = s * 0.03
  ctx.beginPath(); ctx.moveTo(X(0.42), Y(0.80)); ctx.lineTo(X(0.54), Y(0.42)); ctx.stroke()
  ctx.fillStyle = col(v.body)
  ctx.beginPath(); ctx.moveTo(X(-0.56), Y(0.13)); ctx.lineTo(X(-0.56), Y(0.42)); ctx.lineTo(X(0.14), Y(0.42)); ctx.lineTo(X(0.18), Y(0.22)); ctx.lineTo(X(0.36), Y(0.22)); ctx.lineTo(X(0.42), Y(0.44)); ctx.lineTo(X(0.55), Y(0.42)); ctx.quadraticCurveTo(X(0.62), Y(0.28), X(0.58), Y(0.18)); ctx.lineTo(X(0.40), Y(0.13)); ctx.closePath(); ctx.fill()
  ctx.fillStyle = 'rgb(255,240,190)'; ctx.beginPath(); ctx.arc(X(0.58), Y(0.32), s * 0.032, 0, Math.PI * 2); ctx.fill()
  wheel(ctx, X(-0.38), y, s * 0.11, ck); wheel(ctx, X(0.48), y, s * 0.11, ck)
  balloons(ctx, X(-0.54), Y(0.76), s, ck)
}
