/**
 * The 31st, ten in the morning until eight at night, from one chair.
 *
 * This is its own full-frame scene. It used to be a desk tucked into the
 * bedroom, and on a wide screen the bed stood in front of it: the desk and
 * laptop were hidden and he appeared to float in the window. Here the desk
 * is the subject, and it is laid out from the size of the PERSON, so it
 * holds together on a phone and on a laptop.
 */
import { seededAt } from '../core/rand.js'
import { drawPerson, CAST } from './people.js'
import { barHeight } from './frame.js'

const clamp01 = (x) => Math.max(0, Math.min(1, x))
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k)
const css = (c, a = 1) => `rgba(${c.map(Math.round).join(',')},${a})`

/** The sky through the window: [hour, top, bottom, room light]. */
const DAY = [
  [10, [122, 184, 232], [214, 232, 240], [1.0, 0.98, 0.94]],
  [13, [104, 176, 236], [204, 230, 246], [1.04, 1.02, 0.98]],
  [16.5, [138, 180, 220], [250, 222, 170], [1.03, 0.94, 0.82]],
  [18, [112, 96, 150], [255, 150, 84], [0.92, 0.70, 0.58]],
  [19, [46, 44, 92], [176, 92, 104], [0.60, 0.50, 0.56]],
  [20, [16, 18, 46], [50, 44, 82], [0.56, 0.47, 0.44]]
]

export function daylightAt (hour) {
  const h = Math.max(10, Math.min(20, hour))
  let i = 0
  while (i < DAY.length - 2 && h > DAY[i + 1][0]) i++
  const [a, b] = [DAY[i], DAY[i + 1]]
  const k = clamp01((h - a[0]) / (b[0] - a[0]))
  return { top: mix(a[1], b[1], k), low: mix(a[2], b[2], k), room: mix(a[3], b[3], k) }
}

/** "4:30 PM" */
export function timeLabel (hour) {
  const m = Math.round((hour * 60) / 10) * 10
  const hh = Math.floor(m / 60)
  return `${((hh + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${hh < 12 ? 'AM' : 'PM'}`
}

/** Where things stand, all from the person's height. */
export function deskLayout (w, h) {
  const tall = h > w
  const H = Math.min(h * 0.70, w * 0.80)
  const floor = tall ? h * 0.76 : h * 0.90
  const hip = { x: tall ? w * 0.23 : w * 0.34, y: floor - H * 0.29 }
  return {
    H, floor, hip, tall,
    desk: { x: hip.x + H * 0.15, y: hip.y - H * 0.095, w: H * 0.66 },
    laptop: { x: hip.x + H * 0.235, y: hip.y - H * 0.095, w: H * 0.19 },
    win: tall
      ? { x: w * 0.30, y: h * 0.19, w: w * 0.62, h: h * 0.25 }
      : { x: w * 0.47, y: h * 0.11, w: w * 0.33, h: h * 0.40 }
  }
}

export function drawWorkday (ctx, env) {
  if (!env.workday) return
  ctx._layer?.('workday')
  const { w, h } = env
  const ck = env.reduced ? 0 : (env.clock || 0)
  const work = env.work || 0
  const shut = env.shutdown || 0
  const leave = env.leave || 0
  const hour = 10 + work * 10
  const L = deskLayout(w, h)
  const { H, floor, hip, desk, laptop, win } = L
  const day = daylightAt(hour)
  const night = clamp01((hour - 18.2) / 1.2)
  const wallAt = (c) => css(c.map((v, i) => v * day.room[i]))

  // --- walls and floor ---
  const wall = ctx.createLinearGradient(0, 0, 0, floor)
  wall.addColorStop(0, wallAt([168, 178, 178]))
  wall.addColorStop(1, wallAt([214, 206, 188]))
  ctx.fillStyle = wall
  ctx.fillRect(0, 0, w, h)
  const boards = ctx.createLinearGradient(0, floor, 0, h)
  boards.addColorStop(0, wallAt([146, 104, 74]))
  boards.addColorStop(1, wallAt([96, 66, 50]))
  ctx.fillStyle = boards
  ctx.fillRect(0, floor, w, h - floor)
  ctx.fillStyle = wallAt([238, 232, 218])
  ctx.fillRect(0, floor - H * 0.03, w, H * 0.03)

  // --- the window, which is where the day happens ---
  ctx.save()
  ctx.beginPath(); ctx.rect(win.x, win.y, win.w, win.h); ctx.clip()
  const sky = ctx.createLinearGradient(0, win.y, 0, win.y + win.h)
  sky.addColorStop(0, css(day.top))
  sky.addColorStop(1, css(day.low))
  ctx.fillStyle = sky
  ctx.fillRect(win.x, win.y, win.w, win.h)
  // the sun crosses, and sets
  const su = clamp01((hour - 10) / 8.4)
  const sunX = win.x + win.w * (0.12 + su * 0.70)
  const sunY = win.y + win.h * (0.20 + Math.pow(su, 3) * 0.80)
  const sun = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, win.h * 0.55)
  sun.addColorStop(0, `rgba(255,250,224,${1 - night})`)
  sun.addColorStop(0.12, `rgba(255,232,170,${0.9 * (1 - night)})`)
  sun.addColorStop(1, 'rgba(255,196,120,0)')
  ctx.fillStyle = sun
  ctx.fillRect(win.x, win.y, win.w, win.h)
  // clouds hurrying by, because the day is
  for (let i = 0; i < 4; i++) {
    const cx = win.x + (((seededAt(i, 41) + work * 2.2 + ck * 0.006) % 1.4) - 0.2) * win.w
    const cy = win.y + win.h * (0.14 + seededAt(i, 42) * 0.32)
    ctx.fillStyle = css(mix([255, 255, 255], day.low, 0.5), 0.5 * (1 - night * 0.8))
    for (let k = 0; k < 3; k++) {
      ctx.beginPath(); ctx.ellipse(cx + (k - 1) * win.h * 0.11, cy - (k === 1 ? win.h * 0.03 : 0), win.h * 0.12, win.h * 0.045, 0, 0, Math.PI * 2); ctx.fill()
    }
  }
  // Pune, whose lights come on at dusk
  for (let i = 0; i < 11; i++) {
    const bw = win.w * (0.075 + seededAt(i, 51) * 0.05)
    const bx = win.x + win.w * (i / 11)
    const bh = win.h * (0.16 + seededAt(i, 52) * 0.30)
    const by = win.y + win.h - bh
    ctx.fillStyle = css(mix(mix(day.low, [70, 78, 104], 0.52), [18, 18, 38], night * 0.8))
    ctx.fillRect(bx, by, bw + win.w * 0.02, bh)
    for (let k = 0; k < 8; k++) {
      if (seededAt(i * 9 + k, 53) > night * 0.8) continue
      ctx.fillStyle = 'rgba(255,210,130,0.95)'
      ctx.fillRect(bx + bw * (0.18 + (k % 2) * 0.45), by + win.h * (0.03 + Math.floor(k / 2) * 0.055), bw * 0.24, win.h * 0.024)
    }
  }
  ctx.restore()
  // frame, mullion, sill, curtains
  ctx.strokeStyle = wallAt([244, 238, 226])
  ctx.lineWidth = H * 0.022
  ctx.strokeRect(win.x, win.y, win.w, win.h)
  ctx.lineWidth = H * 0.012
  ctx.beginPath(); ctx.moveTo(win.x + win.w / 2, win.y); ctx.lineTo(win.x + win.w / 2, win.y + win.h); ctx.stroke()
  ctx.fillStyle = wallAt([244, 238, 226])
  ctx.fillRect(win.x - H * 0.03, win.y + win.h, win.w + H * 0.06, H * 0.026)
  for (const side of [0, 1]) {
    const cw = win.w * 0.11
    const x0 = side ? win.x + win.w - cw * 0.55 : win.x - cw * 0.45
    for (let k = 0; k < 4; k++) {
      ctx.fillStyle = wallAt(k % 2 ? [196, 96, 78] : [214, 116, 92])
      ctx.fillRect(x0 + (k * cw) / 4, win.y - H * 0.04, cw / 4 + 1, win.h + H * 0.10)
    }
  }

  // the patch of sun, sliding across the wall and floor through the day
  if (night < 1) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const px = win.x + win.w * (0.55 - su * 1.1)
    ctx.fillStyle = `rgba(255,206,128,${0.20 * (1 - night)})`
    ctx.beginPath()
    ctx.moveTo(px, floor); ctx.lineTo(px + win.w * 0.72, floor)
    ctx.lineTo(px + win.w * (0.62 - su * 0.4), h); ctx.lineTo(px - win.w * (0.12 + su * 0.4), h)
    ctx.closePath(); ctx.fill()
    ctx.restore()
  }

  // --- on the wall: the clock and the date ---
  const cr = H * 0.075
  const cx = L.tall ? w * 0.15 : w * 0.40
  const cy = L.tall ? h * 0.245 : h * 0.20
  ctx.fillStyle = wallAt([250, 247, 240])
  ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = wallAt([64, 56, 62])
  ctx.lineWidth = cr * 0.14
  ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.stroke()
  ctx.lineCap = 'round'
  for (const [turn, len, lw] of [[hour / 12, 0.50, 0.13], [hour, 0.74, 0.08]]) {
    const a = turn * Math.PI * 2 - Math.PI / 2
    ctx.lineWidth = cr * lw
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * cr * len, cy + Math.sin(a) * cr * len); ctx.stroke()
  }
  if (!L.tall) {
    const kx = w * 0.185
    const ky = h * 0.16
    const kw = H * 0.17
    ctx.fillStyle = wallAt([252, 250, 244])
    ctx.fillRect(kx, ky, kw, kw * 1.1)
    ctx.fillStyle = wallAt([206, 62, 58])
    ctx.fillRect(kx, ky, kw, kw * 0.30)
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
    ctx.fillStyle = 'rgba(255,255,255,0.95)'
    ctx.font = `${Math.round(kw * 0.18)}px 'EB Garamond', Georgia, serif`
    ctx.fillText('DECEMBER', kx + kw / 2, ky + kw * 0.16)
    ctx.fillStyle = 'rgb(48,42,48)'
    ctx.font = `${Math.round(kw * 0.62)}px 'EB Garamond', Georgia, serif`
    ctx.fillText('31', kx + kw / 2, ky + kw * 0.72)
  }

  // --- the two of them, arriving ---
  const come = clamp01((shut - 0.30) / 0.42)
  const ease = 1 - Math.pow(1 - come, 2)
  const friendY = floor - H * 0.44
  const lampLight = mix(day.room, [1.04, 0.86, 0.66], night * 0.75)
  const spots = L.tall ? [w * 0.64, w * 0.88] : [desk.x + desk.w + H * 0.12, desk.x + desk.w + H * 0.42]
  const going = leave * (w * 0.62 + H)
  const pace = leave > 0 && leave < 1
  if (come > 0) {
    ['asha', 'veer'].forEach((id, i) => {
      const from = w + H * (0.2 + i * 0.3)
      const x = from + (spots[i] - from) * ease + going * 1.05
      const walking = come < 1 || pace
      shadow(ctx, x, floor, H)
      drawPerson(ctx, {
        x, y: friendY, h: H * 0.94, dir: pace ? 1 : -1, look: CAST[id], light: lampLight, clock: ck + i * 2,
        pose: walking ? 'walk' : 'stand', phase: walking ? (pace ? leave * 4.2 : come * 2.4) + i * 0.4 : 0,
        wave: come >= 1 && !pace && i === 0 ? 1 : 0, smile: 1
      })
    })
  }

  // --- him ---
  const up = clamp01((shut - 0.62) / 0.2)
  const standing = up > 0.5
  if (!standing) chair(ctx, hip, H, floor, wallAt)
  const sip = bump(hour, 11.4, 0.55) + bump(hour, 16.2, 0.55)
  if (!standing) {
    shadow(ctx, hip.x + H * 0.08, floor, H)
    drawPerson(ctx, {
      ...hip, h: H, pose: 'type', look: CAST.boy, light: lampLight, clock: ck,
      slump: clamp01((work - 0.35) / 0.65) * (1 - shut * 2 > 0 ? 1 - shut * 2 : 0), rest: shut > 0.05 || work < 0.03,
      sip: Math.min(1, sip), smile: shut > 0.35 ? 1 : 0.15
    })
  }
  drawDesk(ctx, { L, wallAt, hour, work, shut, night, ck, sip })
  if (standing) {
    chair(ctx, { x: hip.x - H * 0.10, y: hip.y }, H, floor, wallAt)
    const x = hip.x + H * 0.02 + going
    shadow(ctx, x, floor, H)
    drawPerson(ctx, {
      x, y: floor - H * 0.462, h: H, pose: pace ? 'walk' : 'stand', phase: leave * 4.2, look: CAST.boy, light: lampLight, clock: ck, smile: 1
    })
  }

  // --- the lamp takes over from the sun ---
  if (night > 0) {
    const lx = desk.x + desk.w * 0.80
    const ly = desk.y - H * 0.26
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, H * 1.15)
    g.addColorStop(0, `rgba(255,190,104,${0.42 * night})`)
    g.addColorStop(0.35, `rgba(255,160,80,${0.17 * night})`)
    g.addColorStop(1, 'rgba(255,140,60,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    ctx.restore()
  }

  // --- what they said ---
  const say = clamp01((shut - 0.76) / 0.12) * (1 - clamp01(leave * 6))
  if (say > 0) bubble(ctx, w, h, spots[0], friendY - H * 0.56, H, 'Taljai chalein?', say)
}

/**
 * The hour, big enough that nobody can miss how long it was. Drawn over the
 * finished frame, so a close shot cannot crop it.
 */
export function drawWorkCaption (ctx, env) {
  if (!env.workday) return
  const { w, h } = env
  const work = env.work || 0
  const a = (1 - clamp01(((env.shutdown || 0) - 0.05) / 0.2)) * clamp01(work / 0.03)
  if (a <= 0) return
  ctx._layer?.('work-caption')
  const fs = Math.round(Math.min(w * 0.115, h * 0.095))
  const x = w * 0.05
  const y = h - barHeight(w, h) - fs * 0.95
  ctx.save()
  ctx.globalAlpha = a
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.shadowColor = 'rgba(0,0,0,0.8)'
  ctx.shadowBlur = fs * 0.35
  ctx.fillStyle = 'rgba(255,250,238,0.98)'
  ctx.font = `${fs}px 'EB Garamond', Georgia, serif`
  ctx.fillText(timeLabel(10 + work * 10), x, y)
  ctx.font = `${Math.round(fs * 0.40)}px 'EB Garamond', Georgia, serif`
  ctx.fillText('Working from home', x, y + fs * 0.52)
  ctx.restore()
}

/** 1 around `at`, easing to 0 at `half` hours either side. */
function bump (hour, at, half) {
  const d = 1 - Math.abs(hour - at) / half
  return d <= 0 ? 0 : Math.min(1, d * 2)
}

function shadow (ctx, x, floor, H) {
  ctx.fillStyle = 'rgba(20,10,16,0.26)'
  ctx.beginPath(); ctx.ellipse(x, floor + H * 0.012, H * 0.19, H * 0.022, 0, 0, Math.PI * 2); ctx.fill()
}

function chair (ctx, hip, H, floor, wallAt) {
  ctx.fillStyle = wallAt([52, 54, 66])
  ctx.fillRect(hip.x + H * 0.035, hip.y + H * 0.07, H * 0.03, floor - hip.y - H * 0.09)
  ctx.fillRect(hip.x - H * 0.08, floor - H * 0.028, H * 0.26, H * 0.022)
  ctx.fillStyle = wallAt([74, 78, 96])
  ctx.fillRect(hip.x - H * 0.10, hip.y + H * 0.045, H * 0.27, H * 0.04)
  ctx.beginPath()
  ctx.moveTo(hip.x - H * 0.10, hip.y + H * 0.06)
  ctx.quadraticCurveTo(hip.x - H * 0.15, hip.y - H * 0.10, hip.x - H * 0.125, hip.y - H * 0.24)
  ctx.lineTo(hip.x - H * 0.085, hip.y - H * 0.24)
  ctx.quadraticCurveTo(hip.x - H * 0.105, hip.y - H * 0.08, hip.x - H * 0.06, hip.y + H * 0.06)
  ctx.closePath(); ctx.fill()
}

function drawDesk (ctx, o) {
  const { L, wallAt, hour, shut, night, ck } = o
  const { H, desk: d, laptop: lp, floor } = L
  // legs, then the top
  ctx.fillStyle = wallAt([112, 76, 54])
  ctx.fillRect(d.x + H * 0.045, d.y, H * 0.026, floor - d.y)
  ctx.fillRect(d.x + d.w - H * 0.07, d.y, H * 0.026, floor - d.y)
  ctx.fillStyle = wallAt([176, 124, 84])
  ctx.fillRect(d.x, d.y, d.w, H * 0.026)
  ctx.fillStyle = wallAt([134, 92, 62])
  ctx.fillRect(d.x, d.y + H * 0.026, d.w, H * 0.012)

  // --- the laptop: it opens at ten and shuts at eight ---
  const open = Math.min(clamp01((o.work - 0.005) / 0.05), 1 - clamp01(shut / 0.28))
  const dx = H * 0.085
  const dy = -H * 0.034
  const baseY = lp.y - H * 0.006
  quad(ctx, wallAt([176, 180, 190]), [[lp.x, baseY], [lp.x + lp.w, baseY], [lp.x + lp.w + dx, baseY + dy], [lp.x + dx, baseY + dy]])
  quad(ctx, wallAt([70, 74, 86]), [[lp.x + lp.w * 0.12, baseY - H * 0.003], [lp.x + lp.w * 0.88, baseY - H * 0.003],
    [lp.x + lp.w * 0.88 + dx * 0.8, baseY + dy * 0.8], [lp.x + lp.w * 0.12 + dx * 0.8, baseY + dy * 0.8]])
  const ang = Math.PI * (1 - open * 0.58)           // PI is shut, flat over the keys
  const ux = Math.cos(ang) * lp.w
  const uy = -Math.sin(ang) * lp.w
  const A = [lp.x + lp.w, baseY]
  const B = [A[0] + dx, A[1] + dy]
  const C = [B[0] + ux, B[1] + uy - H * 0.004]
  const D = [A[0] + ux, A[1] + uy - H * 0.004]
  quad(ctx, wallAt([150, 154, 166]), [A, B, C, D])
  if (open > 0.3) {
    const at = (u, v) => [A[0] + (B[0] - A[0]) * u + ux * v, A[1] + (B[1] - A[1]) * u + uy * v]
    quad(ctx, 'rgb(28,40,64)', [at(0.08, 0.07), at(0.92, 0.07), at(0.92, 0.94), at(0.08, 0.94)])
    for (let r = 0; r < 7; r++) {
      const v = 0.86 - r * 0.115
      const len = 0.25 + seededAt(r + Math.floor(ck * 0.9), 61) * 0.5
      quad(ctx, ['rgb(126,214,255)', 'rgb(255,196,120)', 'rgb(160,236,170)'][r % 3], [at(0.16, v), at(0.16 + len, v), at(0.16 + len, v - 0.05), at(0.16, v - 0.05)])
    }
    // its light on him
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const g = ctx.createRadialGradient(A[0], A[1] - H * 0.1, 0, A[0], A[1] - H * 0.1, H * 0.42)
    g.addColorStop(0, `rgba(150,206,255,${(0.10 + 0.26 * night) * open})`)
    g.addColorStop(1, 'rgba(120,180,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(A[0] - H * 0.42, A[1] - H * 0.52, H * 0.84, H * 0.84)
    ctx.restore()
  }

  // --- the day accumulating: chai, lunch, more chai ---
  const top = d.y
  const cup = (x) => {
    ctx.fillStyle = wallAt([236, 226, 210])
    ctx.fillRect(x, top - H * 0.042, H * 0.034, H * 0.042)
    ctx.fillStyle = wallAt([156, 96, 56])
    ctx.fillRect(x + H * 0.003, top - H * 0.042, H * 0.028, H * 0.008)
  }
  if (hour > 10.6 && !(o.sip > 0 && hour < 13)) cup(d.x + d.w * 0.70)
  if (hour > 15.4 && !(o.sip > 0)) cup(d.x + d.w * 0.765)
  const lunch = bump(hour, 13.3, 0.9)
  if (lunch > 0) {
    ctx.save(); ctx.globalAlpha = lunch
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = wallAt(k % 2 ? [186, 190, 198] : [212, 216, 222])
      ctx.fillRect(d.x + d.w * 0.57, top - H * (0.034 * (k + 1)), H * 0.078, H * 0.032)
    }
    ctx.restore()
  }
  // the lamp
  const bx = d.x + d.w * 0.90
  ctx.strokeStyle = wallAt([58, 56, 68])
  ctx.lineWidth = H * 0.013
  ctx.lineCap = 'round'
  ctx.beginPath(); ctx.moveTo(bx, top); ctx.lineTo(bx + H * 0.02, top - H * 0.16); ctx.lineTo(bx - H * 0.07, top - H * 0.27); ctx.stroke()
  ctx.fillStyle = wallAt([58, 56, 68])
  ctx.fillRect(bx - H * 0.04, top - H * 0.012, H * 0.08, H * 0.012)
  quad(ctx, night > 0.05 ? `rgb(255,${Math.round(170 + 46 * night)},${Math.round(104 + 36 * night)})` : wallAt([208, 86, 70]),
    [[bx - H * 0.10, top - H * 0.285], [bx - H * 0.055, top - H * 0.30], [bx - H * 0.035, top - H * 0.225], [bx - H * 0.135, top - H * 0.215]])
}

function quad (ctx, fill, pts) {
  ctx.fillStyle = fill
  ctx.beginPath()
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)))
  ctx.closePath()
  ctx.fill()
}

function bubble (ctx, w, h, x, y, H, line, a) {
  const fs = Math.round(Math.max(17, H * 0.062))
  ctx.save()
  ctx.globalAlpha = a
  ctx.font = `${fs}px 'EB Garamond', Georgia, serif`
  const tw = ctx.measureText(line).width + fs * 1.5
  const bh = fs * 2
  const bx = Math.max(w * 0.03, Math.min(w * 0.97 - tw, x - tw * 0.5))
  const by = Math.max(h * 0.05, y - bh)
  ctx.fillStyle = 'rgba(255,253,246,0.97)'
  ctx.beginPath()
  ctx.moveTo(bx + bh / 2, by); ctx.lineTo(bx + tw - bh / 2, by)
  ctx.arc(bx + tw - bh / 2, by + bh / 2, bh / 2, -Math.PI / 2, Math.PI / 2)
  ctx.lineTo(x + fs * 0.6, by + bh); ctx.lineTo(x, by + bh + fs * 0.7); ctx.lineTo(x - fs * 0.3, by + bh)
  ctx.lineTo(bx + bh / 2, by + bh)
  ctx.arc(bx + bh / 2, by + bh / 2, bh / 2, Math.PI / 2, -Math.PI / 2)
  ctx.closePath(); ctx.fill()
  ctx.fillStyle = 'rgb(44,34,40)'
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText(line, bx + tw / 2, by + bh / 2)
  ctx.restore()
}
