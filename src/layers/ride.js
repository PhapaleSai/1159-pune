// The ride out to the hill.
//
// Eight in the evening on the 31st, three of them on two scooters,
// going up out of the city. It is the only part of the film with real
// forward motion in it, and almost all of that motion is in the things
// going PAST: the road under them, the lights at the side, the city
// sliding by behind. The scooters themselves barely move in frame,
// which is exactly how it feels to be on one.
//
// The two machines are the ones a pair of friends in Pune would
// actually turn up on -- a scooter with a step-through frame, and a
// round-bodied electric one. They are drawn as those shapes, not as
// anybody's badge: no marks, no logos, no lettering.

import { drawBoy } from './boy.js'

/** Wheel radius as a fraction of the frame height. */
export const WHEEL_R = 0.0275

/** How far the road markings have travelled, wrapped so it never runs away. */
export function dashOffset (clock, speed) {
  const PERIOD = 0.62
  return -((clock * speed * 1.55) % PERIOD) / PERIOD * 160
}

/** How much of Taljai is ahead of them, 0 at the bottom, 1 at the top. */
export function hillAhead (ride) {
  if (ride <= 0) return 0
  const r = Math.max(0, Math.min(1, ride))
  return r * r * (3 - 2 * r)
}

/**
 * One machine, side-on, with somebody on it.
 *
 * `kind` picks the body: 'step' is the flat-floored scooter everybody
 * learns on, 'round' the fat-bodied electric one. Everything is
 * proportioned off the wheel radius so the two sit at the same scale.
 */
function scooter (ctx, o) {
  const { x, y, wr, clock, body, trim, reduced } = o
  const bob = reduced ? 0 : Math.sin(clock * 7.3 + (o.phase || 0)) * wr * 0.055
  const yy = y + bob
  const front = x + wr * 2.55
  const back = x - wr * 2.3

  // --- the headlight, thrown forward down the road ---
  const hx = front - wr * 0.52
  const hy = yy - wr * 1.72
  const cone = ctx.createLinearGradient(hx, hy, hx + wr * 16, hy + wr * 2.4)
  cone.addColorStop(0, 'rgba(255,232,170,0.30)')
  cone.addColorStop(1, 'rgba(255,226,160,0)')
  ctx.fillStyle = cone
  ctx.beginPath()
  ctx.moveTo(hx, hy - wr * 0.2)
  ctx.lineTo(hx + wr * 17, hy - wr * 2.6)
  ctx.lineTo(hx + wr * 17, hy + wr * 4.6)
  ctx.lineTo(hx, hy + wr * 0.4)
  ctx.closePath()
  ctx.fill()

  // the pool it throws on the tarmac
  const pool = ctx.createRadialGradient(front + wr * 4, yy + wr, 0, front + wr * 4, yy + wr, wr * 7)
  pool.addColorStop(0, 'rgba(255,224,160,0.20)')
  pool.addColorStop(1, 'rgba(255,220,150,0)')
  ctx.fillStyle = pool
  ctx.fillRect(x - wr * 6, yy - wr * 2, wr * 22, wr * 5)

  // --- the shadow it sits in ---
  ctx.fillStyle = 'rgba(0,0,0,0.45)'
  ctx.beginPath()
  ctx.ellipse(x, y + wr * 1.05, wr * 3.3, wr * 0.42, 0, 0, Math.PI * 2)
  ctx.fill()

  // --- wheels ---
  const spin = reduced ? 0 : clock * 9
  for (const wx of [back, front]) {
    ctx.fillStyle = 'rgb(18,18,22)'
    ctx.beginPath()
    ctx.arc(wx, yy, wr, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = 'rgba(132,138,152,0.85)'
    ctx.lineWidth = Math.max(1, wr * 0.13)
    ctx.beginPath()
    ctx.arc(wx, yy, wr * 0.52, 0, Math.PI * 2)
    ctx.stroke()
    // two spokes, so the wheel visibly turns
    ctx.strokeStyle = 'rgba(150,156,170,0.55)'
    ctx.lineWidth = Math.max(1, wr * 0.09)
    for (let k = 0; k < 2; k++) {
      const a = spin + k * Math.PI / 2
      ctx.beginPath()
      ctx.moveTo(wx - Math.cos(a) * wr * 0.5, yy - Math.sin(a) * wr * 0.5)
      ctx.lineTo(wx + Math.cos(a) * wr * 0.5, yy + Math.sin(a) * wr * 0.5)
      ctx.stroke()
    }
  }

  // --- the body ---
  //
  // Three parts, and the STEP between them is the whole silhouette: a
  // haunch over the back wheel, a low footboard you put your feet on,
  // and an apron standing up in front of your shins. Drawn as one
  // unbroken lozenge end to end -- which is what the first pass did --
  // the same colours read as a small car.
  const round = kindIsRound(o.kind)
  const seatY = yy - wr * (round ? 1.95 : 1.80)
  const boardY = yy - wr * (round ? 0.30 : 0.55)
  const apronTop = yy - wr * (round ? 2.05 : 1.95)

  ctx.fillStyle = body
  ctx.beginPath()
  if (round) {
    // the retro one: the haunch and the apron are one curved shell, but
    // the footboard still dips between them
    ctx.moveTo(back - wr * 0.95, boardY - wr * 0.10)
    ctx.quadraticCurveTo(back - wr * 1.15, seatY + wr * 0.30, back - wr * 0.25, seatY)
    ctx.lineTo(x + wr * 0.35, seatY + wr * 0.06)
    ctx.quadraticCurveTo(x + wr * 0.85, seatY + wr * 0.45, x + wr * 0.95, boardY - wr * 0.04)
    ctx.lineTo(front - wr * 1.20, boardY)                     // the footboard
    ctx.quadraticCurveTo(front - wr * 1.05, apronTop + wr * 0.35, front - wr * 0.55, apronTop)
    ctx.quadraticCurveTo(front - wr * 0.05, apronTop + wr * 0.30, front - wr * 0.20, boardY + wr * 0.18)
    ctx.lineTo(back - wr * 0.70, boardY + wr * 0.22)
  } else {
    // the step-through: flat-sided, and the step is square
    ctx.moveTo(back - wr * 0.85, boardY - wr * 0.05)
    ctx.lineTo(back - wr * 0.70, seatY + wr * 0.20)
    ctx.lineTo(back - wr * 0.15, seatY)
    ctx.lineTo(x + wr * 0.40, seatY + wr * 0.05)
    ctx.lineTo(x + wr * 0.70, boardY - wr * 0.06)             // down the step
    ctx.lineTo(front - wr * 1.15, boardY)                     // the footboard
    ctx.lineTo(front - wr * 0.95, apronTop + wr * 0.20)       // up the apron
    ctx.quadraticCurveTo(front - wr * 0.30, apronTop, front - wr * 0.25, boardY - wr * 0.10)
    ctx.lineTo(front - wr * 0.35, boardY + wr * 0.20)
    ctx.lineTo(back - wr * 0.60, boardY + wr * 0.22)
  }
  ctx.closePath()
  ctx.fill()
  ctx.strokeStyle = 'rgba(10,10,16,0.8)'
  ctx.lineWidth = Math.max(1, wr * 0.11)
  ctx.stroke()

  // a band of the second colour along the body, which is what tells the
  // two machines apart at this size
  ctx.fillStyle = trim
  ctx.fillRect(back - wr * 0.55, seatY + wr * 0.42, wr * 2.0, wr * 0.34)

  // --- handlebar and the light itself ---
  ctx.strokeStyle = 'rgba(28,28,36,0.95)'
  ctx.lineWidth = Math.max(1, wr * 0.16)
  ctx.beginPath()
  ctx.moveTo(front - wr * 0.60, yy - wr * 1.5)
  ctx.lineTo(front - wr * 0.45, yy - wr * 2.55)
  ctx.stroke()
  ctx.fillStyle = 'rgba(255,238,176,0.98)'
  ctx.beginPath()
  ctx.arc(hx, hy, wr * 0.40, 0, Math.PI * 2)
  ctx.fill()
  // the tail light, small and red
  ctx.fillStyle = 'rgba(226,64,48,0.9)'
  ctx.beginPath()
  ctx.arc(back - wr * 0.42, yy - wr * 1.55, wr * 0.20, 0, Math.PI * 2)
  ctx.fill()
}

function kindIsRound (kind) { return kind === 'round' }

/**
 * Where a rider goes on a given machine.
 *
 * Deriving this from the scooter instead of guessing an offset is the
 * whole fix: the first pass placed riders at a hand-picked height above
 * each body and they all floated clear of their saddles with their feet
 * in the air. The saddle and the footboard are properties of the
 * machine, so the rider's size follows from them rather than the other
 * way round.
 */
export function seatOf (x, y, wr, kind) {
  const saddleY = y - wr * (kindIsRound(kind) ? 1.95 : 1.80)
  const boardY = y - wr * (kindIsRound(kind) ? 0.30 : 0.55)
  // hip to foot is 0.295 of his height in the riding pose
  return {
    x: x + wr * (kindIsRound(kind) ? 0.15 : -0.05),
    y: saddleY,
    h: (boardY - saddleY) / 0.295
  }
}

/**
 * The road out to Taljai: the city sliding past, the tarmac running
 * under them, and the hill coming up ahead.
 */
export function drawRide (ctx, env) {
  const { w, h } = env
  const ride = Math.max(0, Math.min(1, env.ride || 0))
  const ck = env.clock || 0
  const reduced = env.reduced
  const horizon = h * 0.52
  const roadTop = h * 0.585

  // --- sky ---
  const sky = ctx.createLinearGradient(0, 0, 0, horizon)
  sky.addColorStop(0, 'rgb(14,14,28)')
  sky.addColorStop(0.55, 'rgb(34,26,48)')
  sky.addColorStop(1, 'rgb(72,44,62)')     // the city's own glow on the underside
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, horizon)

  // --- Taljai, coming up ahead ---
  //
  // It grows out of the horizon as they get near, which is the only
  // thing in the shot that says where they are going.
  const ha = hillAhead(ride)
  if (ha > 0.001) {
    const peak = horizon - h * 0.055 - h * 0.105 * ha
    const half = w * (0.26 + 0.30 * ha)
    ctx.fillStyle = `rgb(${Math.round(26 + 8 * ha)},${Math.round(22 + 8 * ha)},${Math.round(34 + 8 * ha)})`
    ctx.beginPath()
    ctx.moveTo(w * 0.52 - half, horizon + h * 0.02)
    ctx.quadraticCurveTo(w * 0.52 - half * 0.34, peak, w * 0.54, peak - h * 0.012)
    ctx.quadraticCurveTo(w * 0.52 + half * 0.40, peak + h * 0.03, w * 0.52 + half, horizon + h * 0.02)
    ctx.closePath()
    ctx.fill()
  }

  // --- the city behind, going past slowly ---
  const drift = reduced ? 0 : (ck * 26) % (w * 0.5)
  ctx.fillStyle = 'rgb(22,20,32)'
  for (let i = -1; i < 14; i++) {
    const bx = i * w * 0.125 - drift
    const bw = w * 0.098
    const bh = h * (0.030 + ((i * 7919) % 11) / 11 * 0.062)
    ctx.fillRect(bx, horizon - bh, bw, bh)
    // the windows that are still on at eight o'clock
    ctx.fillStyle = 'rgba(255,206,132,0.55)'
    for (let k = 0; k < 4; k++) {
      if ((i * 31 + k * 17) % 3 === 0) {
        ctx.fillRect(bx + bw * (0.18 + (k % 2) * 0.45), horizon - bh + h * 0.008 + k * h * 0.009, bw * 0.22, h * 0.005)
      }
    }
    ctx.fillStyle = 'rgb(22,20,32)'
  }

  // --- the tarmac ---
  const road = ctx.createLinearGradient(0, roadTop, 0, h)
  road.addColorStop(0, 'rgb(30,29,36)')
  road.addColorStop(1, 'rgb(17,16,22)')
  ctx.fillStyle = road
  ctx.fillRect(0, roadTop, w, h - roadTop)
  // the verge
  ctx.fillStyle = 'rgb(24,26,24)'
  ctx.fillRect(0, horizon + h * 0.015, w, roadTop - horizon - h * 0.015)

  // the centre line, running
  const dash = dashOffset(ck, reduced ? 0 : 1)
  ctx.fillStyle = 'rgba(214,206,178,0.5)'
  const lineY = h * 0.930
  for (let i = -2; i < 10; i++) {
    const dx = i * w * 0.20 + dash / 160 * w * 0.20
    ctx.fillRect(dx, lineY, w * 0.10, h * 0.0055)
  }
  // and the edge of the road
  ctx.fillStyle = 'rgba(200,196,180,0.22)'
  ctx.fillRect(0, roadTop + h * 0.004, w, h * 0.0028)

  // --- street lights, flicking past ---
  if (!reduced) {
    const SP = w * 0.46
    const off = (ck * 190) % SP
    for (let i = -1; i < 5; i++) {
      const px = w * 1.05 - i * SP + off
      if (px < -w * 0.2 || px > w * 1.25) continue
      const top = horizon - h * 0.115
      ctx.fillStyle = 'rgba(30,30,38,0.95)'
      ctx.fillRect(px, top, w * 0.009, roadTop - top + h * 0.01)
      ctx.fillStyle = 'rgba(255,214,150,0.95)'
      ctx.fillRect(px - w * 0.018, top, w * 0.040, h * 0.009)
      const g = ctx.createRadialGradient(px, top, 0, px, top, w * 0.20)
      g.addColorStop(0, 'rgba(255,208,134,0.26)')
      g.addColorStop(1, 'rgba(255,200,120,0)')
      ctx.fillStyle = g
      ctx.fillRect(px - w * 0.2, top - w * 0.2, w * 0.4, w * 0.4)
    }
  }

  // --- the two of them, abreast ---
  //
  // The near machine is bigger and lower in frame, the far one smaller
  // and higher, so the pair read as two distances rather than as one
  // scooter copied. Both wheels of each sit ON the tarmac.
  const sway = reduced ? 0 : Math.sin(ck * 0.9) * w * 0.010

  // the far one: the step-through, with two up
  const farWr = h * WHEEL_R * 0.78
  const farX = w * 0.25 + sway
  const farY = h * 0.745 + sway * 0.3
  scooter(ctx, {
    x: farX, y: farY, wr: farWr, clock: ck, phase: 1.4,
    kind: 'step', body: 'rgb(176,182,194)', trim: 'rgb(166,56,50)', reduced
  })
  const fs = seatOf(farX, farY, farWr, 'step')
  drawBoy(ctx, { ...fs, pose: 'ride', dim: 0.54, rim: 0.85, clock: ck + 2.1, reduced })
  // the pillion, a little behind and a little smaller
  drawBoy(ctx, {
    x: fs.x - farWr * 1.25, y: fs.y - farWr * 0.10, h: fs.h * 0.94,
    pose: 'ride', dim: 0.64, rim: 0.6, clock: ck + 4.4, reduced
  })

  // the near one: the round-bodied electric, him on it
  const nearWr = h * WHEEL_R * 1.10
  const nearX = w * 0.60 - sway * 0.6
  const nearY = h * 0.825 - sway * 0.4
  scooter(ctx, {
    x: nearX, y: nearY, wr: nearWr, clock: ck, phase: 0,
    kind: 'round', body: 'rgb(222,226,232)', trim: 'rgb(38,116,126)', reduced
  })
  const ns = seatOf(nearX, nearY, nearWr, 'round')
  drawBoy(ctx, { ...ns, pose: 'ride', dim: 0.44, rim: 1, clock: ck, reduced })
}
