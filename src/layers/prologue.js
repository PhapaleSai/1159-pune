// The prologue. Late on 30 December: a room, a television still running its end
// credits, a ticket on the table, and someone asleep in front of it who has not
// yet noticed what day it is about to be.
import { range, clamp01, lerp } from '../core/ease.js'
import { seededAt } from '../core/rand.js'

export const TICKET_TEXT = 'AVENGERS: DOOMSDAY'
export const TICKET_DATE = '30 DEC  9:40 PM'

/** The sleeper, over prologue progress 0..1. He wakes, stands, and crosses. */
export function sleeperAt (q) {
  const stir = range(q, 0.30, 0.52)      // shifts in his sleep
  const sitUp = range(q, 0.52, 0.66)
  const stand = range(q, 0.62, 0.74)
  const walk = range(q, 0.72, 1.0)
  return {
    lying: stand < 0.5,
    x: lerp(0.30, 0.62, walk),
    rise: Math.max(sitUp, stand),
    stir,
    walk
  }
}

export function drawPrologue (ctx, env) {
  const amount = env.prologue
  if (!amount) return
  ctx._layer?.('prologue')
  const { w, h } = env
  const q = clamp01(1 - amount)   // 0 at the very start, 1 as it dissolves

  ctx.save()
  ctx.globalAlpha = amount

  // the room itself, warmer and closer than anything outside
  ctx.fillStyle = 'rgb(7,7,12)'
  ctx.fillRect(0, 0, w, h)

  const floorY = h * 0.78
  ctx.fillStyle = 'rgb(13,12,18)'
  ctx.fillRect(0, floorY, w, h - floorY)

  // --- the television, still going ---
  const tvW = w * 0.30, tvH = tvW * 0.56
  const tvX = w * 0.62, tvY = h * 0.42
  const flick = 0.78 + (env.reduced ? 0.1 : 0.22 * Math.abs(Math.sin(q * 90)))
  ctx.fillStyle = `rgba(150,170,210,${0.80 * flick})`
  ctx.fillRect(tvX, tvY, tvW, tvH)
  // end credits, crawling upward
  ctx.fillStyle = 'rgba(12,14,22,0.92)'
  ctx.fillRect(tvX, tvY, tvW, tvH)
  ctx.save()
  ctx.beginPath()
  ctx.rect(tvX, tvY, tvW, tvH)
  ctx.clip()
  for (let i = 0; i < 16; i++) {
    const crawl = (i * 0.14 + (env.reduced ? 0 : q * 1.4)) % 1.6
    const ly = tvY + tvH - crawl * tvH
    const lw = tvW * (0.30 + seededAt(i, 131) * 0.42)
    ctx.fillStyle = `rgba(214,222,240,${0.5 * flick})`
    ctx.fillRect(tvX + (tvW - lw) / 2, ly, lw, Math.max(1, h * 0.0035))
  }
  ctx.restore()
  // the light it throws into the room
  const spill = ctx.createRadialGradient(tvX + tvW / 2, tvY + tvH / 2, 0, tvX + tvW / 2, tvY + tvH / 2, w * 0.55)
  spill.addColorStop(0, `rgba(118,146,196,${0.26 * flick})`)
  spill.addColorStop(1, 'rgba(118,146,196,0)')
  ctx.fillStyle = spill
  ctx.fillRect(0, 0, w, h)

  // --- the window, dark, waiting ---
  const win = { x: w * 0.06, y: h * 0.16, w: w * 0.34, h: h * 0.40 }
  ctx.fillStyle = 'rgb(11,12,22)'
  ctx.fillRect(win.x, win.y, win.w, win.h)
  ctx.strokeStyle = 'rgb(20,19,26)'
  ctx.lineWidth = Math.max(2, w * 0.007)
  ctx.strokeRect(win.x, win.y, win.w, win.h)

  // --- the table, and the ticket on it ---
  const tbX = w * 0.40, tbY = floorY - h * 0.10
  ctx.fillStyle = 'rgb(17,16,22)'
  ctx.fillRect(tbX, tbY, w * 0.18, h * 0.014)
  const tkW = w * 0.085, tkH = tkW * 0.42
  ctx.fillStyle = 'rgba(226,218,200,0.88)'
  ctx.fillRect(tbX + w * 0.012, tbY - tkH, tkW, tkH)
  ctx.fillStyle = 'rgba(30,26,24,0.9)'
  const fs = Math.max(4, tkW * 0.105)
  ctx.font = `${fs}px 'EB Garamond', serif`
  ctx.textAlign = 'left'
  ctx.textBaseline = 'top'
  ctx.fillText(TICKET_TEXT, tbX + w * 0.016, tbY - tkH + tkH * 0.22)
  ctx.fillText(TICKET_DATE, tbX + w * 0.016, tbY - tkH + tkH * 0.55)

  // --- the sleeper ---
  const s = sleeperAt(q)
  const sofaX = w * 0.17, sofaY = floorY - h * 0.11, sofaW = w * 0.30, sofaH = h * 0.11
  ctx.fillStyle = 'rgb(19,18,25)'
  ctx.fillRect(sofaX, sofaY, sofaW, sofaH)
  ctx.fillStyle = 'rgb(15,14,20)'
  ctx.fillRect(sofaX, sofaY - h * 0.045, sofaW, h * 0.048)

  ctx.fillStyle = 'rgba(8,8,12,0.96)'
  const px = s.x * w
  if (s.lying) {
    const breathe = env.reduced ? 0 : Math.sin(q * 26) * h * 0.002
    const by = sofaY - h * 0.012 + breathe + s.stir * h * 0.004
    ctx.fillRect(sofaX + sofaW * 0.12, by, sofaW * 0.62, h * 0.030)
    ctx.beginPath()
    ctx.arc(sofaX + sofaW * 0.14, by + h * 0.004, h * 0.019, 0, Math.PI * 2)
    ctx.fill()
  } else {
    const headY = sofaY - h * (0.055 + 0.055 * s.rise)
    ctx.fillRect(px - w * 0.022, headY + h * 0.030, w * 0.044, h * 0.090)
    ctx.beginPath()
    ctx.arc(px, headY + h * 0.012, h * 0.020, 0, Math.PI * 2)
    ctx.fill()
    const stride = env.reduced ? 0 : Math.sin(s.walk * 22) * w * 0.012
    ctx.fillRect(px - w * 0.016 + stride, headY + h * 0.118, w * 0.012, h * 0.050)
    ctx.fillRect(px + w * 0.004 - stride, headY + h * 0.118, w * 0.012, h * 0.050)
  }
  ctx.restore()
  ctx.globalAlpha = 1
}
