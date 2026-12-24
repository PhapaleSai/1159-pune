// The prologue. Late on 30 December: a room, a television still running its end
// credits, a ticket on the table, and someone asleep in front of it who has not
// yet noticed what day it is about to be.
import { range, clamp01, lerp } from '../core/ease.js'
import { seededAt } from '../core/rand.js'
import { drawGagInto } from './jethalal.js'

export const TICKET_TEXT = 'AVENGERS: DOOMSDAY'
export const TICKET_DATE = '30 DEC  9:40 PM'

/** The sleeper, over prologue progress 0..1. He wakes, stands, and crosses. */
/**
 * Where he is, as a fraction of the whole prologue.
 *
 * These used to be keyed to a narrow slice of the scroll that the shot list
 * now skips straight past, so he lay perfectly still through every shot he
 * was in and then teleported to the window. They are keyed to the prologue
 * itself: he sleeps through the room, stirs when the film starts watching
 * him, and is on his feet by the time the camera turns to the window.
 */
export function sleeperAt (q) {
  const stir = range(q, 0.45, 0.66)      // shifts in his sleep
  const sitUp = range(q, 0.66, 0.78)
  const stand = range(q, 0.76, 0.87)
  const walk = range(q, 0.85, 1.0)
  return {
    lying: stand < 0.5,
    x: lerp(0.30, 0.62, walk),
    rise: Math.max(sitUp, stand),
    stir,
    walk
  }
}

/**
 * Where everything sits. Portrait and landscape are different rooms, not the
 * same room scaled: a phone is the primary target and a layout tuned for a
 * laptop loses the ticket off the edge.
 */
/** Where the prologue hands over to the window. */
export const PROLOGUE_END = 0.205

export function roomLayout (w, h) {
  const portrait = h / w > 1.3
  return portrait
    ? {
        win: { x: w * 0.09, y: h * 0.13, w: w * 0.48, h: h * 0.19 },
        tv: { x: w * 0.58, y: h * 0.41, w: w * 0.32, h: w * 0.32 * 0.60 },
        table: { x: w * 0.54, y: h * 0.63, w: w * 0.34 },
        bed: { x: w * 0.05, y: h * 0.64, w: w * 0.48, h: h * 0.095 },
        clock: { x: w * 0.76, y: h * 0.21, r: Math.min(w, h) * 0.036 },
        floorY: h * 0.80
      }
    : {
        win: { x: w * 0.07, y: h * 0.16, w: w * 0.26, h: h * 0.36 },
        tv: { x: w * 0.62, y: h * 0.34, w: w * 0.28, h: h * 0.30 },
        table: { x: w * 0.40, y: h * 0.62, w: w * 0.19 },
        bed: { x: w * 0.12, y: h * 0.59, w: w * 0.30, h: h * 0.13 },
        clock: { x: w * 0.49, y: h * 0.22, r: Math.min(w, h) * 0.034 },
        floorY: h * 0.76
      }
}

export function drawPrologue (ctx, env) {
  const amount = env.room ?? env.prologue
  if (!amount) return
  ctx._layer?.('prologue')
  const { w, h } = env
  // The prologue runs from the first frame to the window; `amount` only
  // starts falling near the end of it, so it cannot drive the performance.
  const q = clamp01((env.s || 0) / PROLOGUE_END)
  const beat = env.reduced ? 0 : (env.clock || 0)
  const L = roomLayout(w, h)

  ctx.save()
  ctx.globalAlpha = amount

  // --- the room ---
  const wall = ctx.createLinearGradient(0, 0, 0, h)
  wall.addColorStop(0, 'rgb(13,13,20)')
  wall.addColorStop(1, 'rgb(8,8,13)')
  ctx.fillStyle = wall
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = 'rgb(16,15,21)'
  ctx.fillRect(0, L.floorY, w, h - L.floorY)

  // --- the window, dark, with the city already leaking in ---
  const win = L.win
  ctx.fillStyle = 'rgb(14,15,27)'
  ctx.fillRect(win.x, win.y, win.w, win.h)
  for (let i = 0; i < 10; i++) {
    const lx = win.x + win.w * (0.07 + seededAt(i, 171) * 0.84)
    const ly = win.y + win.h * (0.45 + seededAt(i, 172) * 0.46)
    ctx.fillStyle = `rgba(230,190,126,${0.16 + seededAt(i, 173) * 0.3})`
    ctx.fillRect(lx, ly, win.w * 0.05, win.h * 0.045)
  }
  ctx.strokeStyle = 'rgb(28,27,36)'
  ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.008)
  ctx.strokeRect(win.x, win.y, win.w, win.h)
  ctx.beginPath()
  ctx.moveTo(win.x + win.w / 2, win.y)
  ctx.lineTo(win.x + win.w / 2, win.y + win.h)
  ctx.stroke()
  ctx.fillStyle = 'rgba(30,26,36,0.95)'
  const curtain = win.w * 0.13
  ctx.fillRect(win.x - curtain, win.y - h * 0.012, curtain, win.h + h * 0.024)
  ctx.fillRect(win.x + win.w, win.y - h * 0.012, curtain, win.h + h * 0.024)

  // --- the television, still running its end credits ---
  const tv = L.tv
  const flick = env.reduced ? 0.88 : 0.80 + 0.20 * Math.abs(Math.sin(beat * 11))
  ctx.fillStyle = 'rgb(10,11,18)'
  ctx.fillRect(tv.x - tv.w * 0.03, tv.y - tv.h * 0.04, tv.w * 1.06, tv.h * 1.08)
  // the look of what he fell asleep in front of: smoke, and a cold green
  // light in it. Mood only -- there is no artwork from anything here.
  const screen = ctx.createLinearGradient(tv.x, tv.y, tv.x + tv.w, tv.y + tv.h)
  screen.addColorStop(0, 'rgba(14,26,20,0.96)')
  screen.addColorStop(0.5, 'rgba(26,46,32,0.96)')
  screen.addColorStop(1, 'rgba(12,20,18,0.96)')
  ctx.fillStyle = screen
  ctx.fillRect(tv.x, tv.y, tv.w, tv.h)
  // smoke drifting across it
  for (let i = 0; i < 4; i++) {
    const dx = ((beat * 0.04 + i * 0.27) % 1.4 - 0.2) * tv.w
    const sm = ctx.createRadialGradient(
      tv.x + dx, tv.y + tv.h * (0.3 + 0.4 * seededAt(i, 181)), 0,
      tv.x + dx, tv.y + tv.h * (0.3 + 0.4 * seededAt(i, 181)), tv.w * 0.45)
    sm.addColorStop(0, `rgba(96,150,110,${0.16 * flick})`)
    sm.addColorStop(1, 'rgba(96,150,110,0)')
    ctx.fillStyle = sm
    ctx.fillRect(tv.x, tv.y, tv.w, tv.h)
  }
  ctx.save()
  ctx.beginPath()
  ctx.rect(tv.x, tv.y, tv.w, tv.h)
  ctx.clip()
  if (env.tmkoc > 0.01) {
    // the 31st: the programme he never misses
    ctx.globalAlpha = env.tmkoc
    drawGagInto(ctx, tv, env)
    ctx.globalAlpha = 1
    ctx.restore()
  } else {
  for (let i = 0; i < 18; i++) {
    const crawl = (i * 0.12 + (env.reduced ? 0.2 : beat * 0.05)) % 1.7
    const ly = tv.y + tv.h - crawl * tv.h
    const lw = tv.w * (0.26 + seededAt(i, 131) * 0.46)
    ctx.fillStyle = `rgba(214,228,206,${0.55 * flick})`
    ctx.fillRect(tv.x + (tv.w - lw) / 2, ly, lw, Math.max(1, h * 0.0032))
  }
  ctx.restore()
  }
  const spill = ctx.createRadialGradient(tv.x + tv.w / 2, tv.y + tv.h / 2, 0, tv.x + tv.w / 2, tv.y + tv.h / 2, Math.max(w, h) * 0.6)
  const warmNight = (env.tmkoc || 0) > 0.01
  const sc = warmNight ? '236,186,112' : '104,150,124'
  spill.addColorStop(0, `rgba(${sc},${0.32 * flick})`)
  spill.addColorStop(1, `rgba(${sc},0)`)
  ctx.fillStyle = spill
  ctx.fillRect(0, 0, w, h)

  // --- the clock, past one in the morning ---
  const ck = L.clock
  ctx.strokeStyle = 'rgba(132,138,156,0.45)'
  ctx.lineWidth = Math.max(1, ck.r * 0.08)
  ctx.beginPath()
  ctx.arc(ck.x, ck.y, ck.r, 0, Math.PI * 2)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(ck.x, ck.y)
  ctx.lineTo(ck.x + ck.r * 0.46, ck.y - ck.r * 0.28)
  ctx.moveTo(ck.x, ck.y)
  ctx.lineTo(ck.x + ck.r * 0.18, ck.y + ck.r * 0.62)
  ctx.stroke()

  // --- the table: a ticket, and a mug long gone cold ---
  const tb = L.table
  ctx.fillStyle = 'rgb(23,21,29)'
  ctx.fillRect(tb.x, tb.y, tb.w, h * 0.014)
  ctx.fillStyle = 'rgb(16,15,21)'
  ctx.fillRect(tb.x + tb.w * 0.08, tb.y + h * 0.014, tb.w * 0.05, h * 0.05)
  ctx.fillRect(tb.x + tb.w * 0.87, tb.y + h * 0.014, tb.w * 0.05, h * 0.05)

  const watchingTicket = (env.tmkoc || 0) > 0.01
  const tkW = Math.min(tb.w * 0.62, w * 0.30)
  const tkH = tkW * 0.42
  const tkX = tb.x + tb.w * 0.04
  const tkY = tb.y - tkH
  ctx.globalAlpha = amount * (watchingTicket ? 0.5 : 1)
  ctx.fillStyle = 'rgba(234,226,208,0.94)'
  ctx.fillRect(tkX, tkY, tkW, tkH)
  ctx.fillStyle = 'rgba(234,226,208,0.55)'
  ctx.fillRect(tkX + tkW + tkW * 0.02, tkY, tkW * 0.09, tkH)
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'
  const pad = tkW * 0.07
  const fit = (str, maxW, startPx) => {
    let px = startPx
    ctx.font = `${px}px 'EB Garamond', serif`
    while (px > 3 && ctx.measureText(str).width > maxW) {
      px -= 0.4
      ctx.font = `${px}px 'EB Garamond', serif`
    }
  }
  ctx.fillStyle = 'rgba(30,26,24,0.94)'
  fit(TICKET_TEXT, tkW - pad * 2, tkH * 0.30)
  ctx.fillText(TICKET_TEXT, tkX + pad, tkY + tkH * 0.34)
  ctx.fillStyle = 'rgba(30,26,24,0.68)'
  fit(TICKET_DATE, tkW - pad * 2, tkH * 0.24)
  ctx.fillText(TICKET_DATE, tkX + pad, tkY + tkH * 0.70)

  ctx.globalAlpha = amount
  const mgW = tb.w * 0.14
  const mgX = tb.x + tb.w - mgW * 1.8
  const mgY = tb.y - mgW * 1.1
  ctx.fillStyle = 'rgb(52,50,62)'
  ctx.fillRect(mgX, mgY, mgW, mgW * 1.1)
  ctx.strokeStyle = 'rgb(52,50,62)'
  ctx.lineWidth = Math.max(1, mgW * 0.16)
  ctx.beginPath()
  ctx.arc(mgX + mgW, mgY + mgW * 0.55, mgW * 0.34, -1.2, 1.2)
  ctx.stroke()

  // --- the sofa, and the man asleep on it ---
  // --- the bed ---
  // It was a sofa with a back along its whole length, which is why he
  // looked like he had fallen asleep in a living room. A bed has a
  // headboard at one end only, a sheet over the side, and a pillow.
  const sf = L.bed
  ctx.fillStyle = 'rgb(20,19,26)'
  ctx.fillRect(sf.x, sf.y - sf.h * 1.00, sf.w * 0.085, sf.h * 1.55)   // headboard
  ctx.fillStyle = 'rgb(29,27,36)'
  ctx.fillRect(sf.x, sf.y, sf.w, sf.h)                                 // mattress
  ctx.fillStyle = 'rgb(23,21,29)'
  ctx.fillRect(sf.x, sf.y + sf.h, sf.w, sf.h * 0.40)                   // the sheet over the side
  ctx.fillStyle = 'rgb(14,13,19)'
  ctx.fillRect(sf.x + sf.w * 0.03, sf.y + sf.h * 1.40, sf.w * 0.045, sf.h * 0.46)
  ctx.fillRect(sf.x + sf.w * 0.92, sf.y + sf.h * 1.40, sf.w * 0.045, sf.h * 0.46)
  // Contact shadow on the floor. The television is to the right, so it goes
  // left, and it is softest furthest from where the bed meets the ground.
  const floorShade = ctx.createLinearGradient(sf.x - sf.w * 0.22, 0, sf.x + sf.w, 0)
  floorShade.addColorStop(0, 'rgba(0,0,0,0)')
  floorShade.addColorStop(0.35, 'rgba(0,0,0,0.30)')
  floorShade.addColorStop(1, 'rgba(0,0,0,0.05)')
  ctx.fillStyle = floorShade
  ctx.fillRect(sf.x - sf.w * 0.22, sf.y + sf.h * 1.70, sf.w * 1.22, sf.h * 0.40)

  ctx.fillStyle = 'rgb(42,39,51)'                                      // the pillow
  ctx.beginPath()
  ctx.ellipse(sf.x + sf.w * 0.14, sf.y - sf.h * 0.04, sf.w * 0.11, sf.h * 0.25, 0, 0, Math.PI * 2)
  ctx.fill()

  const watching = (env.tmkoc || 0) > 0.01
  const s2 = sleeperAt(q)
  const body = 'rgba(6,6,10,0.97)'
  const tick = env.reduced ? 0 : beat
  ctx.fillStyle = body
  ctx.strokeStyle = body
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  if (watching) {
    // The 31st: sat on the end of the bed, leaning in, enjoying it far too
    // much.
    //
    // SHADOW RULE for this room: the television is the only light in it. So
    // every shadow here falls AWAY from the screen -- to the left and down
    // -- and every lit edge is the edge facing it. Get that backwards once
    // and the room stops being a room.
    const u = sf.h * 1.25
    const laugh = env.reduced ? 0 : Math.max(0, Math.sin(tick * 2.1)) * Math.max(0, Math.sin(tick * 0.55))
    const hx = sf.x + sf.w * 0.60
    const hy = sf.y - u * 0.06
    const lean = u * 0.20 + laugh * u * 0.09
    const headR = u * 0.26
    const topY = hy - u * 1.12 - laugh * u * 0.05

    // His shape, as one path, so it can be drawn more than once.
    const seated = (ox, oy) => {
      ctx.beginPath()
      ctx.moveTo(hx - u * 0.30 + ox, hy + u * 0.16 + oy)
      ctx.quadraticCurveTo(hx - u * 0.36 + ox, hy - u * 0.60 + oy,
        hx + lean - u * 0.26 + ox, topY + u * 0.10 + oy)
      ctx.quadraticCurveTo(hx + lean + ox, topY - u * 0.04 + oy,
        hx + lean + u * 0.24 + ox, topY + u * 0.14 + oy)
      ctx.quadraticCurveTo(hx + lean + u * 0.30 + ox, hy - u * 0.42 + oy,
        hx + u * 0.26 + ox, hy - u * 0.02 + oy)
      ctx.lineTo(hx + u * 0.96 + ox, hy + u * 0.06 + oy)
      ctx.quadraticCurveTo(hx + u * 1.12 + ox, hy + u * 0.10 + oy,
        hx + u * 1.10 + ox, hy + u * 0.30 + oy)
      ctx.lineTo(hx + u * 0.94 + ox, hy + u * 0.92 + oy)
      ctx.quadraticCurveTo(hx + u * 0.92 + ox, hy + u * 1.04 + oy,
        hx + u * 0.78 + ox, hy + u * 1.02 + oy)
      ctx.quadraticCurveTo(hx + u * 0.70 + ox, hy + u * 0.58 + oy,
        hx + u * 0.60 + ox, hy + u * 0.30 + oy)
      ctx.lineTo(hx - u * 0.10 + ox, hy + u * 0.26 + oy)
      ctx.closePath()
      ctx.fill()
    }

    // The lit edge, first: a warm copy shifted TOWARD the screen, which the
    // body then covers all but a sliver of. Cheaper than a real rim light
    // and, at this size, indistinguishable from one.
    ctx.fillStyle = `rgba(222,162,92,${0.38 + 0.10 * laugh})`
    seated(u * 0.040, -u * 0.010)
    ctx.beginPath()
    ctx.ellipse(hx + lean + u * 0.02 + u * 0.040, topY - headR * 0.74 - u * 0.010,
      headR * 0.94, headR, laugh * 0.14, 0, Math.PI * 2)
    ctx.fill()

    // His shadow on the bed, thrown away from the screen.
    ctx.fillStyle = 'rgba(0,0,0,0.34)'
    ctx.beginPath()
    ctx.ellipse(hx - u * 0.22, sf.y + sf.h * 0.16, u * 0.62, sf.h * 0.19, 0, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = body
    seated(0, 0)
    ctx.beginPath()
    ctx.ellipse(hx + lean + u * 0.02, topY - headR * 0.74,
      headR * 0.94, headR, laugh * 0.14, 0, Math.PI * 2)
    ctx.fill()

    // the arm he is propped on
    ctx.lineWidth = u * 0.17
    ctx.beginPath()
    ctx.moveTo(hx + lean - u * 0.18, topY + u * 0.30)
    ctx.quadraticCurveTo(hx - u * 0.46, hy - u * 0.52, hx - u * 0.52, hy + u * 0.14)
    ctx.stroke()
  } else if (s2.lying) {
    // Asleep, but drawn the way animation draws asleep: the whole body
    // swells on the breath in and settles on the breath out, rather than a
    // rigid shape sliding up and down.
    const br = env.reduced ? 0 : Math.sin(tick * 1.5)
    const swell = 1 + br * 0.045
    const by = sf.y - sf.h * 0.22 + br * sf.h * 0.03 + s2.stir * sf.h * 0.07
    const roll = s2.stir * sf.h * 0.10     // he turns over as he surfaces

    ctx.save()
    ctx.translate(sf.x + sf.w * 0.5, by + sf.h * 0.2)
    ctx.scale(1, swell)
    ctx.translate(-(sf.x + sf.w * 0.5), -(by + sf.h * 0.2))

    // torso and legs, tapering, with a knee drawn up
    ctx.beginPath()
    ctx.moveTo(sf.x + sf.w * 0.17, by + sf.h * 0.40)
    ctx.lineTo(sf.x + sf.w * 0.21, by + sf.h * 0.05)
    ctx.quadraticCurveTo(sf.x + sf.w * 0.40, by - sf.h * 0.04, sf.x + sf.w * 0.54, by + roll * 0.4)
    ctx.quadraticCurveTo(sf.x + sf.w * 0.70, by + sf.h * 0.18, sf.x + sf.w * 0.86, by + sf.h * 0.12)
    ctx.lineTo(sf.x + sf.w * 0.88, by + sf.h * 0.40)
    ctx.closePath()
    ctx.fill()
    // the head, on the arm of the sofa, lolling a little
    ctx.beginPath()
    ctx.ellipse(sf.x + sf.w * 0.17, by + sf.h * 0.02 - roll * 0.5,
      sf.h * 0.24, sf.h * 0.22, roll * 0.5, 0, Math.PI * 2)
    ctx.fill()
    // an arm hanging off the edge, swinging very slightly
    ctx.lineWidth = sf.h * 0.15
    ctx.beginPath()
    ctx.moveTo(sf.x + sf.w * 0.34, by + sf.h * 0.22)
    ctx.quadraticCurveTo(
      sf.x + sf.w * (0.30 + (env.reduced ? 0 : Math.sin(tick * 0.9) * 0.012)), by + sf.h * 0.45,
      sf.x + sf.w * (0.29 + (env.reduced ? 0 : Math.sin(tick * 0.9) * 0.02)), by + sf.h * 0.64)
    ctx.stroke()
    ctx.restore()

    // a blanket, half kicked off
    ctx.fillStyle = 'rgba(48,38,50,0.94)'
    ctx.beginPath()
    ctx.moveTo(sf.x + sf.w * 0.46, by + sf.h * 0.12)
    ctx.lineTo(sf.x + sf.w * 0.92, by + sf.h * 0.08)
    ctx.lineTo(sf.x + sf.w * 0.92, by + sf.h * 0.46)
    ctx.lineTo(sf.x + sf.w * 0.44, by + sf.h * 0.48)
    ctx.closePath()
    ctx.fill()
  } else {
    // Getting up, and walking. Cartoon walking is not two rectangles
    // alternating: the body rises and falls on each step, the legs bend,
    // and the arms swing against them.
    const px = sf.x + sf.w * (0.18 + 1.25 * s2.walk)
    const step = env.reduced ? 0 : Math.sin(s2.walk * 26)
    const bob = env.reduced ? 0 : Math.abs(Math.cos(s2.walk * 26)) * sf.h * 0.07
    // squash as he pushes up off the sofa, stretch as he reaches his height
    const rise = s2.rise
    const squash = 1 + (1 - rise) * 0.12
    const standH = sf.h * 2.5 * (0.45 + 0.55 * rise)
    const headR = sf.h * 0.26
    const hipY = sf.y + sf.h * 0.12 - standH * 0.48 - bob
    const headY = sf.y + sf.h * 0.10 - standH - bob

    ctx.save()
    ctx.translate(px, sf.y + sf.h * 0.52)
    ctx.scale(1 / squash, squash)
    ctx.translate(-px, -(sf.y + sf.h * 0.52))

    // legs, bending at the knee
    ctx.lineWidth = sf.w * 0.055
    const footY = sf.y + sf.h * 0.52
    for (const dir of [1, -1]) {
      const swing = step * dir
      const kneeX = px + swing * sf.w * 0.055
      const footX = px + swing * sf.w * 0.105
      ctx.beginPath()
      ctx.moveTo(px + dir * sf.w * 0.022, hipY)
      ctx.quadraticCurveTo(kneeX + dir * sf.w * 0.01, (hipY + footY) / 2, footX, footY)
      ctx.stroke()
    }
    // torso: narrower at the waist than the chest
    ctx.beginPath()
    ctx.moveTo(px - sf.w * 0.055, headY + headR * 1.4)
    ctx.quadraticCurveTo(px - sf.w * 0.085, (headY + hipY) / 2, px - sf.w * 0.045, hipY)
    ctx.lineTo(px + sf.w * 0.045, hipY)
    ctx.quadraticCurveTo(px + sf.w * 0.085, (headY + hipY) / 2, px + sf.w * 0.055, headY + headR * 1.4)
    ctx.closePath()
    ctx.fill()
    // arms, swinging against the legs
    ctx.lineWidth = sf.w * 0.042
    for (const dir of [1, -1]) {
      const swing = -step * dir
      ctx.beginPath()
      ctx.moveTo(px + dir * sf.w * 0.05, headY + headR * 1.7)
      ctx.quadraticCurveTo(
        px + dir * sf.w * 0.085 + swing * sf.w * 0.05, headY + headR * 1.7 + standH * 0.22,
        px + dir * sf.w * 0.07 + swing * sf.w * 0.10, headY + headR * 1.7 + standH * 0.42)
      ctx.stroke()
    }
    // head, leading the movement very slightly
    ctx.beginPath()
    ctx.ellipse(px + step * sf.w * 0.012, headY, headR * 0.95, headR, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }

  ctx.restore()
  ctx.globalAlpha = 1
}
