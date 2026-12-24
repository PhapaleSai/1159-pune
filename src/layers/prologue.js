// The prologue. Late on 30 December: a room, a television still running its end
// credits, a ticket on the table, and someone asleep in front of it who has not
// yet noticed what day it is about to be.
import { range, clamp01, lerp } from '../core/ease.js'
import { seededAt } from '../core/rand.js'
import { drawGagInto } from './jethalal.js'
import { drawBoy } from './boy.js'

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
    // The 31st, sat on the end of the bed, enjoying it far too much.
    const laugh = env.reduced ? 0 : Math.max(0, Math.sin(tick * 2.1)) * Math.max(0, Math.sin(tick * 0.55))
    // his shadow on the bed, thrown away from the screen
    ctx.fillStyle = 'rgba(0,0,0,0.34)'
    ctx.beginPath()
    ctx.ellipse(sf.x + sf.w * 0.60, sf.y + sf.h * 0.22, sf.h * 0.72, sf.h * 0.17, 0, 0, Math.PI * 2)
    ctx.fill()
    drawBoy(ctx, {
      x: sf.x + sf.w * 0.50,
      y: sf.y + sf.h * 0.02,
      h: sf.h * 2.25,
      pose: 'sit',
      laugh,
      clock: tick,
      reduced: env.reduced
    })
    // The television's light on him. A radial pool, not a rectangle: an
    // additive box has hard edges and reads as a pale panel stuck on the
    // wall, which is exactly what it looked like.
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    const lx = sf.x + sf.w * 0.80
    const ly = sf.y - sf.h * 1.4
    const lr = sf.h * 2.6
    const lit = ctx.createRadialGradient(lx, ly, 0, lx, ly, lr)
    lit.addColorStop(0, `rgba(238,180,104,${0.13 + 0.04 * laugh})`)
    lit.addColorStop(1, 'rgba(238,180,104,0)')
    ctx.fillStyle = lit
    ctx.fillRect(lx - lr, ly - lr, lr * 2, lr * 2)
    ctx.restore()
  } else {
    // The 30th. He is asleep where he sat down to watch the film.
    drawBoy(ctx, {
      x: sf.x + sf.w * 0.06,
      y: sf.y + sf.h * 0.10,
      h: sf.h * 2.2,
      pose: s2.lying ? 'lie' : 'sit',
      clock: tick,
      reduced: env.reduced
    })
  }
  ctx.restore()
  ctx.globalAlpha = 1
}
