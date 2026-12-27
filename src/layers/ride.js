/**
 * The ride out to Taljai: the evening of the 31st, all three of them on the
 * one round electric scooter. Veer drives, he is squashed in the middle with
 * an arm in the air, Asha is on the back. Shapes only: no badges.
 *
 * They ride left to right, so EVERYTHING else goes right to left, nearer
 * things faster. That is the whole illusion.
 */
import { drawFcRoad } from './fcroad.js'
import { bubble } from './words.js'
import { seededAt } from '../core/rand.js'
import { drawPerson, CAST } from './people.js'

const mod = (a, n) => ((a % n) + n) % n

/** How much of Taljai is ahead of them, 0 at the bottom, 1 at the top. */
export function hillAhead (ride) {
  const r = Math.max(0, Math.min(1, ride))
  return r * r * (3 - 2 * r)
}

/** Where item `i` of `n` is, on a belt moving left and wrapping unseen. */
export function beltX (i, n, spacing, travel) {
  return mod(i * spacing - travel, n * spacing) - spacing
}

/**
 * Both machines, sized from the RIDERS: `H` is a person's standing height,
 * (x, ground) is under the driver's hip. The saddle, the board and the
 * wheels then have to be where a person's body needs them.
 */
export function rideLayout (w, h) {
  const tall = h > w
  const H = tall ? w * 0.50 : Math.min(h * 0.44, w * 0.40)
  return {
    H,
    horizon: h * 0.52,
    roadTop: h * 0.62,
    near: { x: w * (tall ? 0.56 : 0.57), ground: h * (tall ? 0.845 : 0.915), H }
  }
}

export const HIP_ABOVE_GROUND = 0.49

/** Theirs: a black electric Chetak, number 8512. Longer in the saddle than any showroom would sell you. */
export const CHETAK = { round: true, body: [26, 27, 34], trim: [204, 210, 222] }
const STRETCH = 0.19

/** Who says what on the road: [from, to, who, line], each leg on its own 0..1. */
const TALK = {
  out: [[0.34, 0.62, 'asha', 'Bhai thoda aage khisak! 😩'], [0.65, 0.93, 'veer', 'Aage toh handle hai! 😂']],
  hop: [[0.42, 0.68, 'asha', 'Muh abhi tak jal raha hai 🥵'], [0.71, 0.97, 'veer', 'Toh chalo, cold coffee! 🥤']],
  up: [[0.36, 0.63, 'boy', 'Itna khaya, scooter ro raha hai 😂'], [0.66, 0.93, 'veer', 'Battery bhi 2% hai bhai! 😱']],
  home: [
    [0.06, 0.22, 'veer', 'Kal se gym, pakka! 💪'], [0.24, 0.41, 'asha', 'Pichhle saal bhi yahi bola tha 😂'],
    [0.43, 0.59, 'boy', 'Main 2028 se shuru karunga 😴'], [0.62, 0.76, 'asha', 'Thand lag rahi hai yaar 🥶'], [0.78, 0.95, 'veer', 'Chalo, Irani chai peete hain! ☕']
  ]
}
const SEAT = { veer: 0, boy: -0.210, asha: -0.415 }

export function rideTalk (leg, q) {
  return TALK[leg].filter(([a, b]) => q > a && q < b)
    .map(([a, b, who, line], i) => ({ who, line, a: Math.min(1, (q - a) / 0.03, (b - q) / 0.03), reply: i > 0 || a > TALK[leg][0][0] }))
}

/** Out through the edge of town, with the hill coming up ahead. */
function backdrop (ctx, { w, h, ck, ride, horizon, roadTop, u }) {
  // --- Taljai, getting bigger ---
  const ha = hillAhead(ride)
  const hx = w * (0.86 - 0.10 * ha)
  const hw = w * (0.26 + 0.26 * ha)
  const top = horizon - h * (0.07 + 0.17 * ha)
  ctx.fillStyle = 'rgb(64,56,92)'
  ctx.beginPath()
  ctx.moveTo(hx - hw, horizon + 2)
  ctx.bezierCurveTo(hx - hw * 0.5, horizon - h * 0.02, hx - hw * 0.35, top, hx, top)
  ctx.bezierCurveTo(hx + hw * 0.35, top, hx + hw * 0.5, horizon - h * 0.03, hx + hw, horizon + 2)
  ctx.closePath(); ctx.fill()
  ctx.fillStyle = 'rgba(255,206,124,0.95)'
  for (let i = 0; i < 7; i++) {           // the lamps up the path
    ctx.beginPath(); ctx.arc(hx + hw * (-0.42 + i * 0.07), horizon - (horizon - top) * (0.10 + i * 0.135), u * 0.0035, 0, Math.PI * 2); ctx.fill()
  }

  // --- the city, in two depths ---
  ctx.fillStyle = 'rgb(62,50,88)'
  ctx.fillRect(0, horizon, w, roadTop - horizon + 1)
  for (const [n, sp, speed, hi, col, seed] of [
    [16, 0.11, 0.020, 0.15, 'rgb(104,76,122)', 31],
    [14, 0.14, 0.055, 0.12, 'rgb(62,50,88)', 41]
  ]) {
    for (let i = 0; i < n; i++) {
      const x = beltX(i, n, w * sp, ck * w * speed)
      if (x > w) continue
      const bw = w * sp * (0.72 + seededAt(i, seed) * 0.26)
      const bh = h * hi * (0.40 + seededAt(i, seed + 1) * 0.75)
      ctx.fillStyle = col
      ctx.fillRect(x, horizon - bh, bw, bh + (roadTop - horizon))
      const cols = 4
      const rows = Math.max(2, Math.floor(bh / (h * 0.026)))
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          if (seededAt(i * 40 + r * cols + c, seed + 2) > 0.45) continue
          ctx.fillStyle = 'rgba(255,212,136,0.9)'
          ctx.fillRect(x + bw * (0.12 + c * 0.21), horizon - bh + h * (0.012 + r * 0.026), bw * 0.10, h * 0.011)
        }
      }
    }
  }

  // --- the verge, its trees, and a string of lights ---
  ctx.fillStyle = 'rgb(54,66,72)'
  ctx.fillRect(0, roadTop - h * 0.035, w, h * 0.04)
  for (let i = 0; i < 10; i++) {
    const x = beltX(i, 10, w * 0.19, ck * w * 0.17)
    const r = u * (0.040 + seededAt(i, 51) * 0.020)
    ctx.fillStyle = 'rgb(58,46,56)'
    ctx.fillRect(x - u * 0.005, roadTop - h * 0.09, u * 0.010, h * 0.07)
    ctx.fillStyle = 'rgb(48,80,78)'
    for (const [dx, dy, k] of [[-0.7, 0.2, 0.8], [0.7, 0.2, 0.8], [0, -0.3, 1]]) {
      ctx.beginPath(); ctx.arc(x + dx * r, roadTop - h * 0.10 + dy * r, r * k, 0, Math.PI * 2); ctx.fill()
    }
  }
}

export function drawRide (ctx, env) {
  ctx._layer?.('ride')
  const { w, h } = env
  const ride = env.ride || 0
  const ck = env.reduced ? 0 : (env.clock || 0)
  const L = rideLayout(w, h)
  const { horizon, roadTop } = L
  const u = Math.min(w, h)

  // --- the last of the light ---
  const sky = ctx.createLinearGradient(0, 0, 0, horizon)
  sky.addColorStop(0, 'rgb(30,34,82)')
  sky.addColorStop(0.6, 'rgb(94,66,122)')
  sky.addColorStop(1, 'rgb(236,136,104)')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, horizon + 1)
  for (let i = 0; i < 40; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.3 * Math.sin(ck * 1.4 + i)})`
    ctx.fillRect(seededAt(i, 21) * w, seededAt(i, 22) * horizon * 0.55, u * 0.003, u * 0.003)
  }
  ctx.fillStyle = 'rgb(250,240,214)'
  ctx.beginPath(); ctx.arc(w * 0.17, h * 0.21, u * 0.038, 0, Math.PI * 2); ctx.fill()

  if (env.leg === 'home') {
    ctx.fillStyle = 'rgb(62,50,88)'
    ctx.fillRect(0, horizon, w, roadTop - horizon + 1)
    drawFcRoad(ctx, { w, h, ck, went: (env.coda?.q || 0) * 18, roadTop, u })
  } else backdrop(ctx, { w, h, ck, ride, horizon, roadTop, u })

  // --- the road ---
  const road = ctx.createLinearGradient(0, roadTop, 0, h)
  road.addColorStop(0, 'rgb(84,76,98)')
  road.addColorStop(1, 'rgb(56,52,74)')
  ctx.fillStyle = road
  ctx.fillRect(0, roadTop, w, h - roadTop)
  ctx.fillStyle = 'rgba(246,232,196,0.75)'
  ctx.fillRect(0, roadTop + h * 0.006, w, h * 0.004)
  const lineY = roadTop + (L.near.ground - roadTop) * 0.45
  for (let i = 0; i < 8; i++) {
    ctx.fillRect(beltX(i, 8, w * 0.24, ck * w * 0.75), lineY, w * 0.12, h * 0.008)
  }

  // street lights, and the pool each one drags over the road
  const lampSp = w * 0.62
  let overhead = 0
  for (let i = 0; i < 4; i++) {
    const x = beltX(i, 4, lampSp, ck * w * 0.42)
    const y = h * 0.25
    ctx.fillStyle = 'rgb(46,42,64)'
    ctx.fillRect(x, y, u * 0.009, roadTop - y)
    ctx.fillRect(x - u * 0.004, y, u * 0.065, u * 0.009)
    const lx = x + u * 0.055
    const g = ctx.createRadialGradient(lx, y, 0, lx, y, u * 0.30)
    g.addColorStop(0, 'rgba(255,226,160,0.60)'); g.addColorStop(0.15, 'rgba(255,206,130,0.24)'); g.addColorStop(1, 'rgba(255,196,110,0)')
    ctx.fillStyle = g
    ctx.fillRect(lx - u * 0.3, y - u * 0.3, u * 0.6, u * 0.6)
    ctx.save()
    ctx.translate(lx, roadTop + h * 0.10)
    ctx.scale(1, 0.32)
    const pool = ctx.createRadialGradient(0, 0, 0, 0, 0, u * 0.42)
    pool.addColorStop(0, 'rgba(255,214,146,0.30)'); pool.addColorStop(1, 'rgba(255,206,130,0)')
    ctx.fillStyle = pool
    ctx.fillRect(-u * 0.42, -u * 0.22, u * 0.84, u * 0.64)
    ctx.restore()
    overhead = Math.max(overhead, 1 - Math.abs(lx - L.near.x) / (w * 0.22))
  }

  // --- them ---
  const light = [0.92, 0.82, 0.86].map((v, i) => v + Math.max(0, overhead) * [0.16, 0.12, 0.02][i])
  const leg = env.leg || (ride < 0.355 ? 'out' : ride < 0.445 ? 'hop' : 'up')
  const [talk] = rideTalk(leg, leg === 'home' ? ride / 0.1 : leg === 'out' ? ride / 0.35 : leg === 'hop' ? (ride - 0.36) / 0.08 : (ride - 0.45) / 0.55)
  machine(ctx, { ...L.near, ...CHETAK, ck, light, riders: ['veer', 'boy', 'asha'], laugh: !!talk?.reply, speaker: talk?.who })
  if (talk) bubble(ctx, w, h, L.near.x + SEAT[talk.who] * L.near.H + L.near.H * 0.04, L.near.ground - L.near.H * 1.12, L.near.H * 1.1, talk.line, talk.a)
}

/** What makes black look like paint: light along every edge, chrome on the apron, the name. */
function gloss (ctx, X, Y, H, col, trim) {
  ctx.lineCap = 'round'
  const line = (c, wd, ...p) => { ctx.strokeStyle = c; ctx.lineWidth = H * wd; ctx.beginPath(); ctx.moveTo(X(p[0]), Y(p[1])); ctx.quadraticCurveTo(X(p[2]), Y(p[3]), X(p[4]), Y(p[5])); ctx.stroke() }
  line('rgba(190,204,236,0.55)', 0.012, -0.37, 0.115, -0.16, 0.150, 0.095, 0.105)
  line('rgba(150,166,206,0.28)', 0.034, -0.35, 0.165, -0.16, 0.210, 0.085, 0.165)
  line('rgba(190,204,236,0.50)', 0.009, 0.472, -0.06, 0.525, 0.12, 0.478, 0.27)
  line(col(trim), 0.012, 0.445, 0.02, 0.482, 0.09, 0.468, 0.17)          // the two chrome blades
  line('rgba(190,204,236,0.35)', 0.008, 0.17, 0.302, 0.27, 0.306, 0.37, 0.302)
  // grab rail behind the last seat, tail, number plate
  line('rgb(70,74,88)', 0.016, -0.36, 0.045, -0.455, 0.030, -0.440, 0.105)
  ctx.fillStyle = 'rgb(244,244,238)'
  ctx.beginPath(); ctx.moveTo(X(-0.425), Y(0.215)); ctx.lineTo(X(-0.400), Y(0.215)); ctx.lineTo(X(-0.415), Y(0.300)); ctx.lineTo(X(-0.440), Y(0.300)); ctx.closePath(); ctx.fill()
  ctx.fillStyle = col(trim)
  ctx.font = `italic ${Math.max(6, Math.round(H * 0.052))}px 'EB Garamond', Georgia, serif`
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText('Chetak', X(-0.255), Y(0.228))
}

/** One scooter and whoever is on it. Offsets are in units of H, from the hip. */
export function machine (ctx, { x, ground, H, ck, light, round, body, trim, riders, parked = false, laugh = false, speaker }) {
  const col = (c, k = 1) => `rgb(${c.map((v, i) => Math.round(Math.min(255, v * light[i] * k))).join(',')})`
  const bob = parked ? 0 : Math.sin(ck * 9) * H * 0.004
  const hip = ground - H * HIP_ABOVE_GROUND + bob
  // everything behind the driver moves back to make room for two more
  const X = (a) => x + (a < -0.05 ? a - STRETCH : a) * H
  const Y = (b) => hip + b * H
  const R = 0.115
  const wheelY = ground - R * H

  ctx.fillStyle = 'rgba(16,10,30,0.42)'
  ctx.beginPath(); ctx.ellipse(X(0.03), ground, H * 0.68, H * 0.035, 0, 0, Math.PI * 2); ctx.fill()

  // the beam, thrown ahead down the road
  if (!parked) {
    const beam = ctx.createLinearGradient(X(0.50), 0, X(1.7), 0)
    beam.addColorStop(0, 'rgba(255,236,176,0.30)')
    beam.addColorStop(1, 'rgba(255,230,160,0)')
    ctx.fillStyle = beam
    ctx.beginPath()
    ctx.moveTo(X(0.49), Y(-0.05)); ctx.lineTo(X(1.7), Y(-0.10)); ctx.lineTo(X(1.7), ground + H * 0.05); ctx.lineTo(X(0.60), ground)
    ctx.closePath(); ctx.fill()
  }

  for (const wx of [-0.24, 0.55]) {
    ctx.fillStyle = 'rgb(16,16,20)'
    ctx.beginPath(); ctx.arc(X(wx), wheelY, H * R, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = 'rgb(46,48,58)'
    ctx.beginPath(); ctx.arc(X(wx), wheelY, H * R * 0.68, 0, Math.PI * 2); ctx.fill()
    ctx.strokeStyle = 'rgb(142,148,164)'         // ten thin black-and-silver spokes
    ctx.lineWidth = H * 0.007
    for (let k = 0; k < 5; k++) {
      const a = ck * 11 + k * Math.PI / 5
      ctx.beginPath()
      ctx.moveTo(X(wx) - Math.cos(a) * H * R * 0.64, wheelY - Math.sin(a) * H * R * 0.64)
      ctx.lineTo(X(wx) + Math.cos(a) * H * R * 0.64, wheelY + Math.sin(a) * H * R * 0.64)
      ctx.stroke()
    }
  }

  // steering column, behind the rider's knees
  ctx.strokeStyle = col([92, 92, 108])
  ctx.lineCap = 'round'
  ctx.lineWidth = H * 0.024
  ctx.beginPath(); ctx.moveTo(X(0.55), wheelY); ctx.lineTo(X(0.43), Y(-0.16)); ctx.stroke()

  // the shell: haunch, down to the footboard, up the apron
  ctx.fillStyle = col(body)
  ctx.beginPath()
  if (round) {
    ctx.moveTo(X(-0.40), Y(0.10))
    ctx.bezierCurveTo(X(-0.46), Y(0.36), X(-0.10), Y(0.40), X(0.10), Y(0.355))
    ctx.lineTo(X(0.40), Y(0.355))
    ctx.bezierCurveTo(X(0.52), Y(0.30), X(0.52), Y(0.05), X(0.46), Y(-0.09))
    ctx.lineTo(X(0.40), Y(-0.08))
    ctx.bezierCurveTo(X(0.43), Y(0.10), X(0.42), Y(0.24), X(0.36), Y(0.295))
    ctx.lineTo(X(0.17), Y(0.295))
    ctx.bezierCurveTo(X(0.11), Y(0.22), X(0.13), Y(0.13), X(0.11), Y(0.07))
  } else {
    ctx.moveTo(X(-0.42), Y(0.08))
    ctx.lineTo(X(-0.40), Y(0.22)); ctx.lineTo(X(-0.12), Y(0.33)); ctx.lineTo(X(0.40), Y(0.345))
    ctx.lineTo(X(0.53), Y(0.18)); ctx.lineTo(X(0.47), Y(-0.10)); ctx.lineTo(X(0.40), Y(-0.08))
    ctx.lineTo(X(0.42), Y(0.20)); ctx.lineTo(X(0.36), Y(0.295)); ctx.lineTo(X(0.18), Y(0.295)); ctx.lineTo(X(0.10), Y(0.07))
  }
  ctx.closePath(); ctx.fill()
  // light along its shoulder, a band of trim, a mudguard
  ctx.strokeStyle = col(trim)
  ctx.lineWidth = H * 0.007
  ctx.beginPath(); ctx.moveTo(X(-0.33), Y(0.285)); ctx.quadraticCurveTo(X(-0.12), Y(0.345), X(0.12), Y(0.325)); ctx.stroke()
  gloss(ctx, X, Y, H, col, trim)
  ctx.strokeStyle = col(body, 1.5)
  ctx.lineWidth = H * 0.036
  ctx.beginPath(); ctx.arc(X(0.55), wheelY, H * (R + 0.022), Math.PI * 1.08, Math.PI * 1.80); ctx.stroke()
  // seat, lamps, bars, mirror
  ctx.strokeStyle = 'rgb(12,12,16)'
  ctx.lineWidth = H * 0.042
  ctx.beginPath(); ctx.moveTo(X(-0.38), Y(0.066)); ctx.lineTo(X(0.08), Y(0.070)); ctx.stroke()
  ctx.fillStyle = 'rgb(255,84,70)'
  ctx.beginPath(); ctx.arc(X(-0.42), Y(0.13), H * 0.020, 0, Math.PI * 2); ctx.fill()

  const at = (id, dx, pose, extra) => drawPerson(ctx, { x: x + dx * H, y: Y(0), h: H, look: CAST[id], light, clock: ck, helmet: true, smile: 1, pose, joy: laugh && id !== speaker ? 1 : 0, gape: id === speaker ? 0.3 + 0.3 * Math.sin(ck * 11) : 0, ...extra })
  if (riders[2]) at(riders[2], -0.415, 'pillion')
  if (riders[1]) at(riders[1], -0.210, 'pillion', { wave: 0.5 + 0.5 * Math.sin(ck * 0.9) })
  if (riders[0]) at(riders[0], 0, 'ride')

  ctx.strokeStyle = 'rgb(48,46,58)'
  ctx.lineWidth = H * 0.020
  ctx.beginPath(); ctx.moveTo(X(0.36), Y(-0.185)); ctx.lineTo(X(0.45), Y(-0.165)); ctx.stroke()
  ctx.lineWidth = H * 0.008
  ctx.beginPath(); ctx.moveTo(X(0.40), Y(-0.17)); ctx.lineTo(X(0.37), Y(-0.27)); ctx.stroke()
  ctx.fillStyle = col(trim)
  ctx.beginPath(); ctx.ellipse(X(0.365), Y(-0.285), H * 0.016, H * 0.024, 0.2, 0, Math.PI * 2); ctx.fill()
  // the round lamp in its cowl, with the ring of light round it
  ctx.fillStyle = col(body, 1.3)
  ctx.beginPath(); ctx.ellipse(X(0.455), Y(-0.085), H * 0.056, H * 0.062, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = 'rgb(255,250,232)'
  ctx.beginPath(); ctx.ellipse(X(0.480), Y(-0.080), H * 0.030, H * 0.047, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = 'rgb(120,128,146)'
  ctx.beginPath(); ctx.ellipse(X(0.484), Y(-0.080), H * 0.016, H * 0.029, 0, 0, Math.PI * 2); ctx.fill()
  if (parked) return
  const g = ctx.createRadialGradient(X(0.49), Y(-0.075), 0, X(0.49), Y(-0.075), H * 0.22)
  g.addColorStop(0, 'rgba(255,240,190,0.7)'); g.addColorStop(1, 'rgba(255,230,160,0)')
  ctx.fillStyle = g
  ctx.fillRect(X(0.27), Y(-0.295), H * 0.44, H * 0.44)
}
