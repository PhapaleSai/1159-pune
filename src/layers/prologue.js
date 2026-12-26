// The prologue. Late on 30 December: a room, a television still running its end
// credits, a ticket on the table, and someone asleep in front of it who has not
// yet noticed what day it is about to be.
import { range, clamp01, lerp } from '../core/ease.js'
import { seededAt } from '../core/rand.js'
import { drawGagInto } from './jethalal.js'
import { drawFeatureInto, flashAt } from './feature.js'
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
        tv: { x: w * 0.52, y: h * 0.385, w: w * 0.40, h: w * 0.40 * 0.58 },
        table: { x: w * 0.54, y: h * 0.63, w: w * 0.34 },
        bed: { x: w * 0.05, y: h * 0.64, w: w * 0.48, h: h * 0.095 },
        clock: { x: w * 0.76, y: h * 0.21, r: Math.min(w, h) * 0.036 },
        door: { x: w * 0.60, y: h * 0.455, w: w * 0.30, h: h * 0.345 },
        desk: { x: w * 0.055, y: h * 0.545, w: w * 0.33, h: h * 0.016 },
        floorY: h * 0.80
      }
    : {
        win: { x: w * 0.07, y: h * 0.16, w: w * 0.26, h: h * 0.36 },
        tv: { x: w * 0.60, y: h * 0.30, w: w * 0.33, h: h * 0.345 },
        table: { x: w * 0.40, y: h * 0.62, w: w * 0.19 },
        bed: { x: w * 0.12, y: h * 0.59, w: w * 0.30, h: h * 0.13 },
        clock: { x: w * 0.49, y: h * 0.22, r: Math.min(w, h) * 0.034 },
        door: { x: w * 0.70, y: h * 0.40, w: w * 0.22, h: h * 0.36 },
        desk: { x: w * 0.06, y: h * 0.50, w: w * 0.24, h: h * 0.018 },
        floorY: h * 0.76
      }
}

/**
 * The furniture nobody looks at, which is exactly why it has to be there.
 * All of it stands between the window and the bed, on the side away from
 * the television -- the part of the frame that used to be nothing.
 */
function drawDressing (ctx, w, h, L, morning) {
  const fy = L.floorY
  const C = (night, day) => (morning ? day : night)

  // an almirah against the left wall, with a mirrored door
  const aw = w * 0.20
  const ah = h * 0.30
  const ax = w * 0.015
  const ay = fy - ah
  ctx.fillStyle = C('rgb(23,20,25)', 'rgb(104,78,58)')
  ctx.fillRect(ax, ay, aw, ah)
  ctx.fillStyle = C('rgb(28,25,31)', 'rgb(118,90,68)')
  ctx.fillRect(ax + aw * 0.06, ay + ah * 0.04, aw * 0.40, ah * 0.92)
  ctx.fillStyle = 'rgba(70,78,96,0.22)'       // the dull shine of the mirror
  ctx.fillRect(ax + aw * 0.56, ay + ah * 0.06, aw * 0.36, ah * 0.62)
  ctx.fillStyle = C('rgb(44,40,48)', 'rgb(150,126,98)')
  ctx.fillRect(ax + aw * 0.47, ay + ah * 0.42, aw * 0.035, ah * 0.10)
  // its shadow on the floor, thrown to the right, away from the window
  ctx.fillStyle = 'rgba(0,0,0,0.34)'
  ctx.beginPath()
  ctx.moveTo(ax + aw, fy)
  ctx.lineTo(ax + aw + w * 0.07, fy + h * 0.025)
  ctx.lineTo(ax, fy + h * 0.025)
  ctx.lineTo(ax, fy)
  ctx.closePath()
  ctx.fill()

  // a study chair with yesterday's clothes over the back of it
  const cx = w * 0.30
  const cw = w * 0.115
  const ch = h * 0.105
  const cy = fy - ch
  ctx.fillStyle = C('rgb(20,18,24)', 'rgb(92,70,54)')
  ctx.fillRect(cx, cy + ch * 0.46, cw, ch * 0.07)                 // seat
  ctx.fillRect(cx + cw * 0.82, cy, cw * 0.13, ch * 0.52)          // back post
  ctx.fillRect(cx + cw * 0.08, cy + ch * 0.53, cw * 0.08, ch * 0.47)  // legs
  ctx.fillRect(cx + cw * 0.80, cy + ch * 0.53, cw * 0.08, ch * 0.47)
  ctx.fillStyle = 'rgb(46,52,74)'                                  // a shirt
  ctx.beginPath()
  ctx.moveTo(cx + cw * 0.74, cy + ch * 0.02)
  ctx.quadraticCurveTo(cx + cw * 1.12, cy + ch * 0.30, cx + cw * 0.92, cy + ch * 0.66)
  ctx.quadraticCurveTo(cx + cw * 0.74, cy + ch * 0.44, cx + cw * 0.70, cy + ch * 0.12)
  ctx.closePath()
  ctx.fill()

  // two picture frames on the wall above the chair
  for (const [fxu, fyu, fwu, fhu] of [[0.235, 0.355, 0.085, 0.060], [0.345, 0.330, 0.060, 0.085]]) {
    ctx.fillStyle = C('rgb(30,27,34)', 'rgb(112,88,66)')
    ctx.fillRect(w * fxu, h * fyu, w * fwu, h * fhu)
    ctx.fillStyle = 'rgba(96,104,128,0.16)'
    ctx.fillRect(w * fxu + w * 0.008, h * fyu + h * 0.006, w * fwu - w * 0.016, h * fhu - h * 0.012)
  }

  // a rug, so the floor is not a flat plane
  ctx.fillStyle = 'rgba(52,34,34,0.40)'
  ctx.beginPath()
  ctx.moveTo(w * 0.10, fy + h * 0.045)
  ctx.lineTo(w * 0.62, fy + h * 0.045)
  ctx.lineTo(w * 0.70, h)
  ctx.lineTo(w * 0.02, h)
  ctx.closePath()
  ctx.fill()

  // slippers, kicked off where he got into bed
  ctx.fillStyle = C('rgb(34,30,38)', 'rgb(86,66,52)')
  for (const [sxu, syu, rot] of [[0.47, 0.030, 0.3], [0.54, 0.052, -0.2]]) {
    ctx.save()
    ctx.translate(w * sxu, fy + h * syu)
    ctx.rotate(rot)
    ctx.beginPath()
    ctx.ellipse?.(0, 0, w * 0.034, h * 0.009, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
}

/**
 * The desk, the laptop, and the lamp that takes over from the sun.
 *
 * The laptop is the only cool light in a warm room, which is what makes
 * it read as a screen; when it shuts, that light goes out and the lamp
 * is all that is left.
 */
function drawDesk (ctx, w, h, L, o) {
  const d = L.desk
  if (!d) return
  const C = (night, day) => (o.morning ? o.css(o.dayMix(day, night)) : night)

  // the lamp's pool on the wall behind, before anything stands in it
  const lampOn = Math.max(0, Math.min(1, (o.dusk - 0.35) / 0.4))
  if (lampOn > 0.01) {
    const lx = d.x + d.w * 0.86
    const ly = d.y - h * 0.085
    const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, w * 0.42)
    g.addColorStop(0, `rgba(255,206,132,${0.34 * lampOn})`)
    g.addColorStop(0.55, `rgba(255,186,108,${0.10 * lampOn})`)
    g.addColorStop(1, 'rgba(255,170,90,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  }

  // the top, and the two legs under it
  ctx.fillStyle = C('rgb(28,24,30)', [126, 98, 74])
  ctx.fillRect(d.x, d.y, d.w, d.h)
  ctx.fillStyle = C('rgb(20,17,22)', [96, 74, 56])
  ctx.fillRect(d.x + d.w * 0.04, d.y + d.h, d.w * 0.035, L.floorY - d.y - d.h)
  ctx.fillRect(d.x + d.w * 0.92, d.y + d.h, d.w * 0.035, L.floorY - d.y - d.h)

  // the chair, seen from behind, pushed in
  ctx.fillStyle = C('rgb(22,19,25)', [86, 66, 52])
  ctx.fillRect(d.x + d.w * 0.44, d.y + d.h, d.w * 0.24, h * 0.055)

  // --- the laptop ---
  const shut = o.shut
  const lw2 = d.w * 0.34
  const lx2 = d.x + d.w * 0.39
  const lidH = h * 0.052 * (1 - shut * 0.94)       // it folds down
  ctx.fillStyle = C('rgb(44,46,56)', [128, 126, 130])
  ctx.fillRect(lx2, d.y - h * 0.006, lw2, h * 0.006)       // the base
  ctx.fillStyle = C('rgb(34,36,46)', [108, 106, 112])
  ctx.fillRect(lx2 + lw2 * 0.04, d.y - h * 0.006 - lidH, lw2 * 0.92, lidH)
  if (shut < 0.5) {
    // The screen. It is the one COOL light in a warm room, which is the
    // whole reason it reads as a screen and not as a pale rectangle.
    const lit = 1 - shut * 2
    ctx.fillStyle = `rgba(182,220,248,${0.92 * lit})`
    ctx.fillRect(lx2 + lw2 * 0.07, d.y - h * 0.0075 - lidH * 0.93, lw2 * 0.86, lidH * 0.84)
    // rows of something on it, moving as the day goes
    ctx.fillStyle = `rgba(52,74,104,${0.5 * lit})`
    for (let i = 0; i < 5; i++) {
      const rowW = lw2 * (0.26 + ((i * 37 + Math.floor((o.work || 0) * 9)) % 10) / 10 * 0.52)
      ctx.fillRect(lx2 + lw2 * 0.12, d.y - h * 0.011 - lidH * (0.80 - i * 0.145), rowW, lidH * 0.075)
    }
    // and its light on his face and the desk
    const sx = lx2 + lw2 * 0.5
    const sy = d.y - h * 0.008 - lidH * 0.5
    const sg = ctx.createRadialGradient(sx, sy, 0, sx, sy, w * 0.26)
    sg.addColorStop(0, `rgba(168,210,248,${0.22 * lit})`)
    sg.addColorStop(1, 'rgba(150,196,240,0)')
    ctx.fillStyle = sg
    ctx.fillRect(0, 0, w, h)
  }

  // a mug, and the lamp itself
  ctx.fillStyle = C('rgb(50,44,56)', [168, 128, 108])
  ctx.fillRect(d.x + d.w * 0.70, d.y - h * 0.016, d.w * 0.075, h * 0.016)
  ctx.fillStyle = C('rgb(38,34,44)', [92, 78, 70])
  ctx.fillRect(d.x + d.w * 0.86, d.y - h * 0.090, d.w * 0.020, h * 0.090)
  ctx.fillStyle = lampOn > 0.01 ? `rgba(255,214,146,${0.55 + 0.45 * lampOn})` : C('rgb(44,40,50)', [110, 92, 82])
  ctx.beginPath()
  ctx.moveTo(d.x + d.w * 0.80, d.y - h * 0.090)
  ctx.lineTo(d.x + d.w * 0.94, d.y - h * 0.090)
  ctx.lineTo(d.x + d.w * 0.90, d.y - h * 0.112)
  ctx.lineTo(d.x + d.w * 0.84, d.y - h * 0.112)
  ctx.closePath()
  ctx.fill()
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
  //
  // Two rooms, really: the same furniture at one in the morning on the
  // 30th, and in the sun at half past nine on the 31st. Every scene in
  // this film used to be a dark room at night, which is the real reason
  // two minutes of it felt like one long shot.
  const morning = env.morning || 0
  const mq = env.morningQ || 0
  const work = env.work || 0
  const shut = env.shutdown || 0
  // Ten in the morning until eight at night is the longest stretch of
  // the film. If the light does not move through it, nothing has
  // happened: the day has to visibly go.
  const dusk = Math.min(1, Math.pow(work, 1.5) * 1.05 + shut * 0.1)
  const dayMix = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * dusk))
  const css = (c) => `rgb(${c[0]},${c[1]},${c[2]})`
  const wall = ctx.createLinearGradient(0, 0, 0, h)
  if (morning) {
    wall.addColorStop(0, css(dayMix([196, 186, 172], [44, 38, 44])))
    wall.addColorStop(0.55, css(dayMix([174, 163, 150], [34, 29, 36])))
    wall.addColorStop(1, css(dayMix([132, 122, 112], [22, 19, 26])))
  } else {
    wall.addColorStop(0, 'rgb(13,13,20)')
    wall.addColorStop(1, 'rgb(8,8,13)')
  }
  ctx.fillStyle = wall
  ctx.fillRect(0, 0, w, h)
  // A real wall is never one flat tone. Without this, a shot that holds
  // on the wall is a rectangle of a single colour -- which is a blank
  // screen with furniture at the edges.
  const lightX = morning ? L.win.x + L.win.w * 0.5 : w * 0.70
  const lightY = morning ? L.win.y + L.win.h * 0.5 : L.tv.y + L.tv.h * 0.5
  const sheen = ctx.createRadialGradient(lightX, lightY, 0, lightX, lightY, Math.max(w, h) * 0.72)
  if (morning) {
    sheen.addColorStop(0, 'rgba(255,238,198,0.46)')
    sheen.addColorStop(0.5, 'rgba(255,224,170,0.16)')
    sheen.addColorStop(1, 'rgba(60,40,26,0.30)')
  } else {
    sheen.addColorStop(0, 'rgba(84,96,124,0.16)')
    sheen.addColorStop(0.55, 'rgba(50,56,78,0.07)')
    sheen.addColorStop(1, 'rgba(0,0,0,0.26)')
  }
  ctx.fillStyle = sheen
  ctx.fillRect(0, 0, w, h)

  // --- the shaft of sun, and where it lands ---
  //
  // The single thing that says "morning" harder than any colour: a hard-
  // edged slab of light leaning across the room, moving as the hour goes
  // on. It leans further the later it gets.
  if (morning && dusk < 0.96) {
    const lean = w * (0.26 + mq * 0.30)
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.fillStyle = `rgba(255,230,172,${0.17 * (1 - dusk)})`
    ctx.beginPath()
    ctx.moveTo(L.win.x, L.win.y + L.win.h)
    ctx.lineTo(L.win.x + L.win.w, L.win.y + L.win.h)
    ctx.lineTo(L.win.x + L.win.w + lean, L.floorY)
    ctx.lineTo(L.win.x + lean, L.floorY)
    ctx.closePath()
    ctx.fill()
    // the patch it makes on the floor, brighter than the beam itself
    ctx.fillStyle = `rgba(255,236,186,${0.26 * (1 - dusk)})`
    ctx.beginPath()
    ctx.moveTo(L.win.x + lean, L.floorY)
    ctx.lineTo(L.win.x + L.win.w + lean, L.floorY)
    ctx.lineTo(L.win.x + L.win.w + lean * 1.5, h)
    ctx.lineTo(L.win.x + lean * 1.5, h)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
    // dust turning over in it
    if (!env.reduced) {
      for (let i = 0; i < 22; i++) {
        const u = (((env.clock || 0) * 0.04 + seededAt(i, 311)) % 1)
        const px = L.win.x + seededAt(i, 312) * L.win.w + lean * u
        const py = L.win.y + L.win.h + u * (L.floorY - L.win.y - L.win.h)
        ctx.fillStyle = `rgba(255,248,224,${0.30 * (1 - Math.abs(u - 0.5) * 1.5)})`
        ctx.beginPath()
        ctx.arc(px, py, Math.max(0.6, h * 0.0016), 0, Math.PI * 2)
        ctx.fill()
      }
    }
  }
  // and the line where the wall meets the ceiling
  ctx.fillStyle = 'rgba(0,0,0,0.30)'
  ctx.fillRect(0, 0, w, h * 0.055)
  ctx.fillStyle = 'rgba(96,104,128,0.10)'
  ctx.fillRect(0, h * 0.055, w, Math.max(1, h * 0.0022))
  ctx.fillStyle = morning ? css(dayMix([118, 96, 76], [26, 21, 24])) : 'rgb(16,15,21)'
  ctx.fillRect(0, L.floorY, w, h - L.floorY)

  // --- what else is in the room ---
  //
  // Several shots used to be most of a frame of flat wall with one object
  // in the corner, which from the sofa reads as a blank screen with a
  // prop on it. A room anybody lives in has things against its walls.
  drawDressing(ctx, w, h, L, morning)

  // --- the desk he works at ---
  //
  // Ten in the morning until eight at night, which is most of the 31st
  // and the longest single stretch of the film.
  drawDesk(ctx, w, h, L, { morning, work, shut, dusk, css, dayMix, clock: env.clock, reduced: env.reduced })

  // --- the balcony door ---
  //
  // Until now the room had no way out of it, which is the reason he
  // could only ever be found on the bed. He walks through this.
  const dr = L.door
  ctx.fillStyle = morning ? 'rgb(132,110,92)' : 'rgb(24,22,29)'
  ctx.fillRect(dr.x - w * 0.012, dr.y - h * 0.008, dr.w + w * 0.024, dr.h + h * 0.008)
  const pane = ctx.createLinearGradient(dr.x, dr.y, dr.x, dr.y + dr.h)
  if (morning) {
    pane.addColorStop(0, 'rgb(214,230,242)')
    pane.addColorStop(0.7, 'rgb(236,234,224)')
    pane.addColorStop(1, 'rgb(198,188,172)')
  } else {
    pane.addColorStop(0, 'rgb(16,17,30)')
    pane.addColorStop(1, 'rgb(22,21,32)')
  }
  ctx.fillStyle = pane
  ctx.fillRect(dr.x, dr.y, dr.w, dr.h)
  // the rail of the balcony, seen through it
  ctx.fillStyle = morning ? 'rgba(96,88,80,0.55)' : 'rgba(120,124,150,0.20)'
  ctx.fillRect(dr.x, dr.y + dr.h * 0.62, dr.w, Math.max(1.5, h * 0.004))
  for (let i = 0; i < 7; i++) {
    const bx = dr.x + dr.w * (0.06 + i * 0.148)
    ctx.fillRect(bx, dr.y + dr.h * 0.62, Math.max(1.2, w * 0.004), dr.h * 0.38)
  }
  // the frame between the two leaves
  ctx.fillStyle = morning ? 'rgb(132,110,92)' : 'rgb(24,22,29)'
  ctx.fillRect(dr.x + dr.w * 0.49, dr.y, dr.w * 0.025, dr.h)
  // and the light it throws onto the floor in front of it
  if (morning) {
    const spill = ctx.createLinearGradient(0, dr.y + dr.h, 0, h)
    spill.addColorStop(0, 'rgba(255,242,206,0.30)')
    spill.addColorStop(1, 'rgba(255,238,196,0)')
    ctx.fillStyle = spill
    ctx.fillRect(dr.x - w * 0.05, dr.y + dr.h, dr.w + w * 0.10, h - dr.y - dr.h)
  }

  // --- the window ---
  //
  // At night it is the city leaking in. In the morning it is the sun, and
  // it has to be: a bright room with a black window in it is a room at
  // night with the lights on, and the whole point of this scene is that
  // it does not look like the other four.
  const win = L.win
  if (morning) {
    const day = ctx.createLinearGradient(win.x, win.y, win.x, win.y + win.h)
    day.addColorStop(0, 'rgb(186,214,238)')
    day.addColorStop(0.62, 'rgb(226,232,238)')
    day.addColorStop(1, 'rgb(214,206,190)')
    ctx.fillStyle = day
    ctx.fillRect(win.x, win.y, win.w, win.h)
    // the city out there, flat in the haze, the way Pune is at nine
    for (let i = 0; i < 9; i++) {
      const bw = win.w * (0.10 + seededAt(i, 174) * 0.09)
      const bx = win.x + win.w * (0.02 + seededAt(i, 171) * 0.90)
      const bh = win.h * (0.16 + seededAt(i, 172) * 0.34)
      ctx.fillStyle = `rgba(152,160,172,${0.30 + seededAt(i, 173) * 0.26})`
      ctx.fillRect(bx, win.y + win.h - bh, bw, bh)
    }
    // the sun itself, just off the top corner, blown out
    const sunX = win.x + win.w * 0.74
    const sunY = win.y + win.h * 0.20
    const sg = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, win.w * 0.55)
    sg.addColorStop(0, 'rgba(255,252,236,0.95)')
    sg.addColorStop(0.35, 'rgba(255,240,198,0.45)')
    sg.addColorStop(1, 'rgba(255,230,170,0)')
    ctx.fillStyle = sg
    ctx.fillRect(win.x, win.y, win.w, win.h)
  } else {
    ctx.fillStyle = 'rgb(14,15,27)'
    ctx.fillRect(win.x, win.y, win.w, win.h)
    for (let i = 0; i < 10; i++) {
      const lx = win.x + win.w * (0.07 + seededAt(i, 171) * 0.84)
      const ly = win.y + win.h * (0.45 + seededAt(i, 172) * 0.46)
      ctx.fillStyle = `rgba(230,190,126,${0.16 + seededAt(i, 173) * 0.3})`
      ctx.fillRect(lx, ly, win.w * 0.05, win.h * 0.045)
    }
  }
  ctx.strokeStyle = morning ? 'rgb(96,88,82)' : 'rgb(28,27,36)'
  ctx.lineWidth = Math.max(2, Math.min(w, h) * 0.008)
  ctx.strokeRect(win.x, win.y, win.w, win.h)
  ctx.beginPath()
  ctx.moveTo(win.x + win.w / 2, win.y)
  ctx.lineTo(win.x + win.w / 2, win.y + win.h)
  ctx.stroke()
  ctx.fillStyle = morning ? 'rgba(168,142,120,0.95)' : 'rgba(30,26,36,0.95)'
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
  } else if (morning) {
    // The morning after. The set is off -- he watched that film last
    // night, and a television still playing at half past nine says he
    // never went to sleep.
    ctx.fillStyle = 'rgb(26,27,34)'
    ctx.fillRect(tv.x, tv.y, tv.w, tv.h)
    // the room reflected in the dead glass, and the window in it
    const refl = ctx.createLinearGradient(tv.x, tv.y, tv.x + tv.w * 0.6, tv.y + tv.h)
    refl.addColorStop(0, 'rgba(206,214,226,0.16)')
    refl.addColorStop(0.45, 'rgba(206,214,226,0.05)')
    refl.addColorStop(1, 'rgba(206,214,226,0)')
    ctx.fillStyle = refl
    ctx.fillRect(tv.x, tv.y, tv.w, tv.h)
    ctx.fillStyle = 'rgba(228,236,246,0.13)'
    ctx.fillRect(tv.x + tv.w * 0.07, tv.y + tv.h * 0.12, tv.w * 0.26, tv.h * 0.34)
    // the standby light
    ctx.fillStyle = 'rgba(226,92,70,0.75)'
    ctx.beginPath()
    ctx.arc(tv.x + tv.w * 0.94, tv.y + tv.h * 1.03, Math.max(1.2, tv.h * 0.018), 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  } else {
    // the 30th: the big picture he fell asleep to.
    //
    // This used to be eighteen white bars crawling up the screen -- end
    // credits -- which read as a text document on the wall rather than
    // as a film.
    drawFeatureInto(ctx, tv, { clock: env.clock, reduced: env.reduced })
    ctx.restore()
  }
  // The television's light on the room. Only at night: in the morning
  // the set is off, and the sun is doing the lighting.
  if (!morning) {
    const spill = ctx.createRadialGradient(tv.x + tv.w / 2, tv.y + tv.h / 2, 0, tv.x + tv.w / 2, tv.y + tv.h / 2, Math.max(w, h) * 0.6)
    // On the 30th the room is lit by that storm, so the strike has to
    // reach the walls too -- a flash that stops at the edge of the screen
    // looks like a bug in the television, not like lightning in the room.
    const strike = env.reduced ? 0.1 : flashAt(env.clock || 0)
    spill.addColorStop(0, `rgba(150,186,214,${0.32 * flick + strike * 0.38})`)
    spill.addColorStop(1, 'rgba(150,186,214,0)')
    ctx.fillStyle = spill
    ctx.fillRect(0, 0, w, h)
  }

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
  // The bed is near-black at one in the morning and has to come up in
  // daylight: an unlit bed in a sunlit room is a hole in the picture.
  const mor = env.morning || 0
  const bedC = (night, day) => (mor ? day : night)
  ctx.fillStyle = bedC('rgb(20,19,26)', 'rgb(74,60,58)')
  ctx.fillRect(sf.x, sf.y - sf.h * 1.00, sf.w * 0.085, sf.h * 1.55)   // headboard
  ctx.fillStyle = bedC('rgb(29,27,36)', 'rgb(118,104,106)')
  ctx.fillRect(sf.x, sf.y, sf.w, sf.h)                                 // mattress
  ctx.fillStyle = bedC('rgb(23,21,29)', 'rgb(96,84,86)')
  ctx.fillRect(sf.x, sf.y + sf.h, sf.w, sf.h * 0.40)                   // the sheet over the side
  ctx.fillStyle = bedC('rgb(14,13,19)', 'rgb(58,46,44)')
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

  ctx.fillStyle = bedC('rgb(42,39,51)', 'rgb(206,196,188)')            // the pillow
  ctx.beginPath()
  ctx.ellipse(sf.x + sf.w * 0.14, sf.y - sf.h * 0.04, sf.w * 0.11, sf.h * 0.25, 0, 0, Math.PI * 2)
  ctx.fill()

  const s2 = sleeperAt(q)
  const walk = env.walk || 0
  const body = 'rgba(6,6,10,0.97)'
  const tick = env.reduced ? 0 : beat
  ctx.fillStyle = body
  ctx.strokeStyle = body
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'

  if (work > 0.001 && shut < 0.4) {
    // --- the working day ---
    //
    // Ten in the morning until eight at night. He does not do anything,
    // and that is the point: the light goes round the room, the clock
    // climbs, and he is still there. His shoulders come down as it goes.
    const d = L.desk
    const tired = Math.min(1, Math.max(0, (work - 0.25) / 0.75)) * 0.9
    drawBoy(ctx, {
      x: d.x + d.w * 0.56,
      y: d.y - h * 0.030,
      h: h * 0.200,
      pose: 'desk',
      tired,
      clock: tick,
      reduced: env.reduced
    })
  } else if (shut >= 0.4) {
    // --- the laptop is shut, and there are two of them at the door ---
    const d = L.desk
    const dr = L.door
    const q2 = Math.min(1, (shut - 0.4) / 0.6)
    // he stands and turns
    drawBoy(ctx, {
      x: d.x + d.w * 0.70 + w * 0.06 * q2,
      y: L.floorY + h * 0.010,
      h: h * 0.215,
      pose: 'walk',
      phase: q2 * 1.1,
      clock: tick,
      reduced: env.reduced
    })
    // and the two of them, shapes against the light of the doorway
    for (let i = 0; i < 2; i++) {
      const a = Math.min(1, Math.max(0, (q2 - 0.18 - i * 0.16) / 0.45))
      if (a <= 0.01) continue
      ctx.save()
      ctx.globalAlpha = a
      drawBoy(ctx, {
        x: dr.x + dr.w * (0.30 + i * 0.38),
        y: L.floorY + h * 0.006,
        h: h * (0.205 + i * 0.012),
        pose: 'stand-back',
        dim: 0.70,
        rim: 0.8,
        clock: tick + i * 1.7,
        reduced: env.reduced
      })
      ctx.restore()
    }
  } else if (walk > 0.001) {
    // --- he gets up and crosses to the balcony door ---
    //
    // The one thing the room never let him do. He starts at the foot of
    // the bed and finishes in the doorway, and the camera is wide enough
    // to watch him do it.
    const fromX = sf.x + sf.w * 0.52
    const toX = L.door.x + L.door.w * 0.34
    const bx = fromX + (toX - fromX) * walk
    const bh = sf.h * 2.3
    // paces per crossing: slow enough to read, fast enough not to mince
    const phase = walk * 3.1
    const groundY = L.floorY + h * 0.012

    // his shadow, short and under him because the sun is high and behind
    ctx.save()
    ctx.fillStyle = 'rgba(40,26,14,0.30)'
    ctx.beginPath()
    ctx.ellipse(bx - bh * 0.03, groundY + h * 0.004, bh * 0.20, h * 0.012, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()

    drawBoy(ctx, {
      x: bx,
      y: groundY,
      h: bh,
      pose: 'walk',
      phase,
      clock: tick,
      reduced: env.reduced
    })
  } else if (morning) {
    // --- the morning, sat on the edge of the bed, coming round ---
    ctx.fillStyle = 'rgba(40,26,14,0.26)'
    ctx.beginPath()
    ctx.ellipse(sf.x + sf.w * 0.60, sf.y + sf.h * 0.22, sf.h * 0.72, sf.h * 0.17, 0, 0, Math.PI * 2)
    ctx.fill()
    drawBoy(ctx, {
      x: sf.x + sf.w * 0.50,
      y: sf.y + sf.h * 0.02,
      h: sf.h * 2.25,
      pose: 'sit',
      clock: tick,
      reduced: env.reduced
    })
  } else {
    // --- the 30th, asleep where he sat down to watch the film ---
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
