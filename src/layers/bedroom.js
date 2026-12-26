/**
 * His bedroom: the night of the 30th, and nine in the morning on the 31st.
 *
 * Laid out from the size of the person in it, once for a wide screen and
 * once for a tall one, so nothing hides behind anything else on either.
 * Night here is blue and lamp-lit, never black.
 */
import { seededAt } from '../core/rand.js'
import { drawPerson, drawSleeper, CAST } from './people.js'
import { drawStandupInto } from './standup.js'
import { bubble, mood } from './words.js'
import { nightAt } from '../timeline.js'
import { drawFeatureInto, flashAt } from './feature.js'

export const TICKET_TEXT = 'AVENGERS: DOOMSDAY'
export const TICKET_DATE = '30 DEC  9:40 PM'

const clamp01 = (x) => Math.max(0, Math.min(1, x))
const between = (q, a, b, e = 0.025) => Math.min(clamp01((q - a) / e), clamp01((b - q) / e))

export function bedroomLayout (w, h) {
  const tall = h > w
  const H = tall ? w * 0.70 : Math.min(h * 0.62, w * 0.36)
  const floor = tall ? h * 0.79 : h * 0.86
  const bed = { x: tall ? w * 0.03 : w * 0.05, y: floor - H * 0.24, w: H * 1.10 }
  const table = { x: bed.x + bed.w + H * 0.03, y: floor - H * 0.30, w: H * 0.24 }
  const tw = tall ? w * 0.56 : Math.min(w * 0.36, h * 0.62)
  const tv = { x: tall ? w * 0.39 : w * 0.95 - tw, y: tall ? h * 0.32 : h * 0.24, w: tw, h: tw * 0.56 }
  const win = tall
    ? { x: w * 0.08, y: h * 0.16, w: w * 0.24, h: h * 0.21 }
    : { x: w * 0.09, y: h * 0.12, w: w * 0.20, h: h * 0.34 }
  const clock = tall ? { x: w * 0.68, y: h * 0.21, r: H * 0.075 } : { x: w * 0.44, y: h * 0.22, r: H * 0.07 }
  return { tall, H, floor, bed, table, tv, win, clock }
}

const ticketOf = ({ table: t, H }) => ({ x: t.x + t.w * 0.02, y: t.y - H * 0.105, w: H * 0.20, h: H * 0.10 })

/** What a close shot can be about, as boxes on the canvas. */
export function bedroomFocus (w, h) {
  const L = bedroomLayout(w, h)
  const pad = (b, k) => ({ x: b.x - b.w * k, y: b.y - b.h * k, w: b.w * (1 + 2 * k), h: b.h * (1 + 2 * k) })
  return {
    // a phone goes in past the edges of the set, or the figure is tiny
    tv: pad(L.tv, L.tall ? -0.17 : 0.01),
    ticket: pad(ticketOf(L), 0.45),
    sleeper: { x: L.bed.x, y: L.bed.y - L.H * 0.36, w: L.H * 0.62, h: L.H * 0.50 },
    viewer: { x: L.bed.x, y: L.bed.y - L.H * 0.64, w: L.H * 0.66, h: L.H * 0.72 },
    window: pad(L.win, 0.10)
  }
}

export function drawBedroom (ctx, env) {
  if (!env.room || env.workday) return
  ctx._layer?.('bedroom')
  const { w, h } = env
  const ck = env.reduced ? 0 : (env.clock || 0)
  const L = bedroomLayout(w, h)
  const { H, floor, bed, table, tv, win } = L
  const day = !!env.morning
  const night = env.night || nightAt(env.s ?? 0.18)
  const off = !day && night.off
  const flash = day || off || env.reduced || env.comedy ? 0 : flashAt(ck)
  const light = day ? [1.02, 0.99, 0.93] : [0.54, 0.62, 0.80].map(v => v + flash * 0.16)
  // skin under a blue light alone goes grey; the bedside lamp is on him too
  const onHim = day ? light : light.map((v, i) => v + [0.34, 0.16, 0.0][i])
  const lit = (c, k = 1) => `rgb(${c.map((v, i) => Math.round(Math.min(255, v * light[i] * k))).join(',')})`

  // --- walls and floor ---
  const wall = ctx.createLinearGradient(0, 0, 0, floor)
  wall.addColorStop(0, lit([152, 164, 182]))
  wall.addColorStop(1, lit([206, 196, 188]))
  ctx.fillStyle = wall
  ctx.fillRect(0, 0, w, h)
  const boards = ctx.createLinearGradient(0, floor, 0, h)
  boards.addColorStop(0, lit([150, 108, 80]))
  boards.addColorStop(1, lit([102, 72, 58]))
  ctx.fillStyle = boards
  ctx.fillRect(0, floor, w, h - floor)
  ctx.fillStyle = lit([234, 228, 216])
  ctx.fillRect(0, floor - H * 0.03, w, H * 0.03)
  // the rug
  ctx.fillStyle = lit([168, 84, 78])
  ctx.beginPath(); ctx.ellipse(bed.x + bed.w * 0.72, floor + H * 0.085, H * 0.52, H * 0.055, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = lit([214, 150, 110])
  ctx.beginPath(); ctx.ellipse(bed.x + bed.w * 0.72, floor + H * 0.085, H * 0.40, H * 0.038, 0, 0, Math.PI * 2); ctx.fill()

  drawWindow(ctx, win, { day, ck, H, lit })

  // a shelf of books, so the wall is somebody's
  if (!L.tall) {
    const sx = w * 0.335
    const sy = h * 0.42
    ctx.fillStyle = lit([128, 90, 66])
    ctx.fillRect(sx, sy, H * 0.40, H * 0.02)
    for (let i = 0; i < 9; i++) {
      const bh = H * (0.09 + seededAt(i, 81) * 0.05)
      ctx.fillStyle = lit([[196, 84, 70], [230, 190, 110], [84, 130, 150], [120, 150, 104], [150, 110, 160]][i % 5])
      ctx.fillRect(sx + H * (0.015 + i * 0.034), sy - bh, H * 0.028, bh)
    }
  }

  // --- the clock ---
  const c = L.clock
  const hour = day ? 9 + clamp01((env.morningQ || 0) * 5.6) * 0.95 : night.hour
  ctx.fillStyle = lit([250, 246, 236])
  ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = lit([70, 58, 62])
  ctx.lineCap = 'round'
  ctx.lineWidth = c.r * 0.14
  ctx.beginPath(); ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2); ctx.stroke()
  for (const [turn, len, lw] of [[hour / 12, 0.5, 0.13], [hour, 0.74, 0.08]]) {
    const a = turn * Math.PI * 2 - Math.PI / 2
    ctx.lineWidth = c.r * lw
    ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + Math.cos(a) * c.r * len, c.y + Math.sin(a) * c.r * len); ctx.stroke()
  }

  // --- the television, on its cabinet ---
  const cabH = H * 0.24
  if (!L.tall) {          // on a phone it is on the wall, above the bed
    ctx.fillStyle = lit([132, 92, 68])
    ctx.fillRect(tv.x + tv.w * 0.04, floor - cabH, tv.w * 0.92, cabH)
    ctx.fillStyle = lit([108, 74, 56])
    ctx.fillRect(tv.x + tv.w * 0.49, floor - cabH * 0.86, tv.w * 0.015, cabH * 0.76)
  }
  ctx.fillStyle = lit([72, 76, 88])
  const b = tv.w * 0.018
  ctx.fillRect(tv.x - b, tv.y - b, tv.w + b * 2, tv.h + b * 2)
  if (day) {
    // Off, but not a hole in the wall: it is glass, and it has the room in it.
    const g = ctx.createLinearGradient(tv.x, tv.y, tv.x + tv.w, tv.y + tv.h)
    g.addColorStop(0, 'rgb(150,170,186)')
    g.addColorStop(0.5, 'rgb(104,120,138)')
    g.addColorStop(1, 'rgb(126,134,144)')
    ctx.fillStyle = g
    ctx.fillRect(tv.x, tv.y, tv.w, tv.h)
    ctx.fillStyle = 'rgba(255,250,232,0.22)'
    ctx.beginPath()
    ctx.moveTo(tv.x + tv.w * 0.12, tv.y); ctx.lineTo(tv.x + tv.w * 0.34, tv.y)
    ctx.lineTo(tv.x + tv.w * 0.16, tv.y + tv.h); ctx.lineTo(tv.x, tv.y + tv.h); ctx.lineTo(tv.x, tv.y + tv.h * 0.7)
    ctx.closePath(); ctx.fill()
  } else if (off) {
    // switched off, and only the room in the glass
    const g = ctx.createLinearGradient(tv.x, tv.y, tv.x + tv.w, tv.y + tv.h)
    g.addColorStop(0, 'rgb(74,84,118)'); g.addColorStop(1, 'rgb(48,54,86)')
    ctx.fillStyle = g
    ctx.fillRect(tv.x, tv.y, tv.w, tv.h)
  } else {
    if (env.comedy) drawStandupInto(ctx, tv, { clock: env.clock, reduced: env.reduced })
    else drawFeatureInto(ctx, tv, { clock: env.clock, reduced: env.reduced })
  }

  // --- the bed ---
  ctx.fillStyle = 'rgba(20,12,22,0.24)'
  ctx.beginPath(); ctx.ellipse(bed.x + bed.w * 0.5, floor + H * 0.012, bed.w * 0.54, H * 0.026, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = lit([124, 82, 60])
  ctx.fillRect(bed.x - H * 0.02, bed.y - H * 0.20, H * 0.05, floor - bed.y + H * 0.20)
  ctx.fillRect(bed.x + bed.w - H * 0.02, bed.y - H * 0.02, H * 0.04, floor - bed.y + H * 0.02)
  ctx.fillRect(bed.x, bed.y + H * 0.10, bed.w, H * 0.055)
  ctx.fillStyle = lit([240, 234, 224])
  ctx.fillRect(bed.x + H * 0.02, bed.y, bed.w - H * 0.03, H * 0.11)
  ctx.fillStyle = lit([250, 246, 240])
  ctx.beginPath(); ctx.ellipse(bed.x + H * 0.155, bed.y - H * 0.02, H * 0.125, H * 0.050, -0.06, 0, Math.PI * 2); ctx.fill()

  if (day) {
    // the blanket thrown back, and him on the edge, coming round
    ctx.fillStyle = lit([92, 112, 168])
    ctx.beginPath()
    ctx.moveTo(bed.x + H * 0.72, bed.y + H * 0.05)
    ctx.quadraticCurveTo(bed.x + H * 0.76, bed.y - H * 0.13, bed.x + H * 0.92, bed.y - H * 0.09)
    ctx.quadraticCurveTo(bed.x + H * 1.07, bed.y - H * 0.10, bed.x + H * 1.08, bed.y + H * 0.09)
    ctx.closePath(); ctx.fill()
    const q = clamp01((env.morningQ || 0) * 5.6)
    const stretch = Math.min(1, clamp01((q - 0.28) / 0.16), clamp01((0.86 - q) / 0.16))
    drawPerson(ctx, { x: bed.x + H * 0.50, y: bed.y - H * 0.035, h: H, pose: 'sit', look: CAST.boy, light, clock: ck, stretch, asleep: q < 0.24 || stretch > 0.6, smile: 0.6 })
  } else if (env.musing) {
    // on the edge of the bed, thanking whoever is on duty up there
    const q = env.musing
    const me = { x: bed.x + H * 0.50, y: bed.y - H * 0.035 }
    const pray = between(q, 0.05, 0.38, 0.04)
    drawPerson(ctx, { ...me, h: H, pose: 'sit', look: CAST.boy, light: onHim, clock: ck, pray, asleep: pray > 0.5, smile: 1, joy: q > 0.70 ? 1 : 0 })
    for (const [a, b, line] of [
      [0.06, 0.36, 'Thanks Bhagwan! 🙏 Aaj toh bach gaya 😅'],
      [0.40, 0.62, 'Abhi toh neend nahi aa rahi hai... 🥱'],
      [0.66, 0.93, 'Standup comedy dekh leta hoon! 😂']
    ]) if (between(q, a, b) > 0) bubble(ctx, w, h, me.x + H * 0.05, me.y - H * 0.60, H, line, between(q, a, b))
  } else if (env.dozing) {
    drawDozing(ctx, env, { w, h, ck, H, bed, onHim, lit })
  } else if (!night.asleep) {
    // propped up on the pillow with a bowl of popcorn, not blinking
    ctx.fillStyle = lit([250, 246, 240])
    ctx.beginPath(); ctx.ellipse(bed.x + H * 0.085, bed.y - H * 0.16, H * 0.055, H * 0.15, -0.12, 0, Math.PI * 2); ctx.fill()
    // laughing in waves, and the whole of him shakes with it
    const haha = env.comedy && !off && !night.yawn ? clamp01((Math.sin(ck * 1.5) + 0.35) * 4) : 0
    const me = { x: bed.x + H * 0.24, y: bed.y - H * (0.045 + 0.007 * haha * Math.abs(Math.sin(ck * 13))) }
    const wow = off || env.comedy ? 0 : Math.max(0, Math.sin(ck * 0.9 + 0.6) - 0.55) * 1.6
    const eat = off || night.yawn > 0 ? 0 : Math.max(0, Math.sin(ck * 1.5)) * (wow > 0 || env.comedy ? 0 : 1)
    drawPerson(ctx, { ...me, h: H, pose: 'lounge', look: CAST.boy, light: onHim, clock: ck, snack: true, sip: eat, stretch: night.yawn, asleep: night.yawn > 0.4 || off, gape: Math.max(wow, night.yawn), smile: 0.7, joy: haha })
    if (haha > 0.05) bubble(ctx, w, h, me.x + H * 0.10, me.y - H * 0.56, H, 'Hahaha! 😂', haha)
    // the blanket over his legs, the bowl on top of it
    ctx.fillStyle = lit([92, 112, 168])
    ctx.beginPath()
    ctx.moveTo(me.x + H * 0.06, bed.y + H * 0.06)
    ctx.quadraticCurveTo(me.x + H * 0.08, bed.y - H * 0.13, me.x + H * 0.22, bed.y - H * 0.205)
    ctx.quadraticCurveTo(me.x + H * 0.34, bed.y - H * 0.13, me.x + H * 0.54, bed.y - H * 0.105)
    ctx.quadraticCurveTo(me.x + H * 0.70, bed.y - H * 0.08, me.x + H * 0.76, bed.y + H * 0.06)
    ctx.closePath(); ctx.fill()
    const bowl = { x: me.x + H * 0.175, y: bed.y - H * 0.185 }
    ctx.fillStyle = lit([255, 246, 214], 1.15)
    for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.arc(bowl.x + H * (seededAt(i, 97) - 0.5) * 0.11, bowl.y - H * (0.045 + seededAt(i, 98) * 0.022), H * 0.014, 0, Math.PI * 2); ctx.fill() }
    ctx.fillStyle = lit([222, 78, 70], 1.1)
    ctx.beginPath(); ctx.moveTo(bowl.x - H * 0.072, bowl.y - H * 0.045); ctx.lineTo(bowl.x + H * 0.072, bowl.y - H * 0.045)
    ctx.quadraticCurveTo(bowl.x + H * 0.060, bowl.y + H * 0.022, bowl.x, bowl.y + H * 0.022); ctx.quadraticCurveTo(bowl.x - H * 0.060, bowl.y + H * 0.022, bowl.x - H * 0.072, bowl.y - H * 0.045)
    ctx.closePath(); ctx.fill()
  } else {
    drawSleeper(ctx, { x: bed.x + H * 0.16, y: bed.y - H * 0.028, h: H, look: CAST.boy, light: onHim, clock: ck, blanket: [66, 98, 178] })
    for (let i = 0; i < 3; i++) {
      const u = ((ck * 0.28 + i / 3) % 1)
      ctx.fillStyle = `rgba(226,234,255,${0.85 * Math.sin(u * Math.PI)})`
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      ctx.font = `${Math.round(H * (0.030 + u * 0.035))}px 'Caveat', cursive`
      ctx.fillText('z', bed.x + H * (0.30 + u * 0.13 + Math.sin(u * 7) * 0.012), bed.y - H * (0.16 + u * 0.19))
    }
  }

  drawTable(ctx, L, lit)

  // --- the light in the room ---
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const glow = (x, y, r, col, a) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, `rgba(${col},${a})`)
    g.addColorStop(1, `rgba(${col},0)`)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
  }
  if (day) {
    ctx.fillStyle = 'rgba(255,206,130,0.13)'
    ctx.beginPath()
    ctx.moveTo(win.x, win.y + win.h); ctx.lineTo(win.x + win.w, win.y + win.h * 0.9)
    ctx.lineTo(win.x + win.w + H * 0.95, h); ctx.lineTo(win.x + H * 0.35, h)
    ctx.closePath(); ctx.fill()
    glow(win.x + win.w / 2, win.y + win.h / 2, H * 1.1, '255,214,150', 0.10)
  } else {
    if (!off) glow(tv.x + tv.w / 2, tv.y + tv.h / 2, Math.max(tv.w * 1.35, H), env.comedy ? '255,176,120' : '120,200,130', 0.20 + flash * 0.20)
    glow(table.x + table.w * 0.80, table.y - H * 0.18, H * 0.75, '255,176,92', 0.34)
  }
  ctx.restore()
}

/**
 * How he actually goes to sleep: nods, insists he is awake, and goes over like
 * a tree, popcorn and all. The bowl ends up on his head and stays there.
 */
function drawDozing (ctx, env, { w, h, ck, H, bed, onHim, lit }) {
  const q = env.dozing
  const FALL = 0.42
  const bowlAt = (x, y, turn) => {
    ctx.save()
    ctx.translate(x, y); ctx.rotate(turn)
    ctx.fillStyle = lit([222, 78, 70], 1.1)
    ctx.beginPath(); ctx.moveTo(-H * 0.080, -H * 0.045); ctx.lineTo(H * 0.080, -H * 0.045)
    ctx.quadraticCurveTo(H * 0.066, H * 0.030, 0, H * 0.030); ctx.quadraticCurveTo(-H * 0.066, H * 0.030, -H * 0.080, -H * 0.045)
    ctx.closePath(); ctx.fill()
    ctx.fillStyle = lit([255, 236, 214], 1.1)
    ctx.fillRect(-H * 0.080, -H * 0.050, H * 0.160, H * 0.012)
    ctx.restore()
  }
  if (q < FALL + 0.05) {
    const awake = between(q, 0.20, 0.37, 0.012)
    const nod = Math.abs(Math.sin(q * 45)) * 0.20 * clamp01(q / 0.05) * (1 - awake)
    const over = clamp01((q - FALL + 0.02) / 0.07)
    const me = { x: bed.x + H * 0.24, y: bed.y - H * 0.045 }
    ctx.save()
    ctx.translate(me.x, me.y); ctx.rotate(nod - over * over * 1.1); ctx.translate(-me.x, -me.y)
    drawPerson(ctx, { ...me, h: H, pose: 'lounge', look: CAST.boy, light: onHim, clock: ck, snack: true, asleep: awake < 0.5, gape: awake < 0.5 ? 0.4 : 0.8, smile: 0.2 })
    ctx.restore()
    ctx.fillStyle = lit([92, 112, 168])
    ctx.beginPath()
    ctx.moveTo(me.x + H * 0.06, bed.y + H * 0.06)
    ctx.quadraticCurveTo(me.x + H * 0.08, bed.y - H * 0.13, me.x + H * 0.22, bed.y - H * 0.205)
    ctx.quadraticCurveTo(me.x + H * 0.34, bed.y - H * 0.13, me.x + H * 0.54, bed.y - H * 0.105)
    ctx.quadraticCurveTo(me.x + H * 0.70, bed.y - H * 0.08, me.x + H * 0.76, bed.y + H * 0.06)
    ctx.closePath(); ctx.fill()
    if (!over) bowlAt(me.x + H * 0.175, bed.y - H * 0.185, 0)
    if (awake > 0) bubble(ctx, w, h, me.x + H * 0.10, me.y - H * 0.56, H, 'Main jaag raha hoon! 😳', awake)
  } else {
    // the snore lifts the blanket, and the bubble at his nose with it
    const breath = 0.5 + 0.5 * Math.sin(ck * 2.2)
    drawSleeper(ctx, { x: bed.x + H * 0.16, y: bed.y - H * 0.028, h: H, look: CAST.boy, light: onHim, clock: ck * 1.7, blanket: [66, 98, 178] })
    bowlAt(bed.x + H * 0.075, bed.y - H * (0.105 + 0.006 * breath), -1.35)
    ctx.fillStyle = 'rgba(190,226,255,0.55)'
    ctx.strokeStyle = 'rgba(240,250,255,0.9)'
    ctx.lineWidth = Math.max(1, H * 0.004)
    const br = H * (0.010 + 0.030 * breath)
    ctx.beginPath(); ctx.arc(bed.x + H * 0.185, bed.y - H * 0.150 - br, br, 0, Math.PI * 2); ctx.fill(); ctx.stroke()
    const talk = between(q, 0.72, 0.98)
    const snore = between(q, FALL + 0.08, 0.70)
    if (snore > 0) bubble(ctx, w, h, bed.x + H * 0.30, bed.y - H * 0.30, H, 'Khrrrr... khrrrr... 😴', snore)
    if (talk > 0) bubble(ctx, w, h, bed.x + H * 0.30, bed.y - H * 0.30, H, 'Mummy... ek aur Cornetto... 🍦😴', talk)
    if (!talk && !snore) mood(ctx, bed.x + H * 0.34, bed.y - H * 0.30, H * 0.12, '💤', 1, ck * 0.5)
  }
  // popcorn: up when he lands, then wherever it likes
  const u = clamp01((q - FALL - 0.02) / 0.10)
  if (u > 0) for (let i = 0; i < 22; i++) {
    const x = bed.x + H * (0.30 + seededAt(i, 481) * 0.60 * u)
    const y = bed.y - H * (0.12 + Math.sin(u * Math.PI) * (0.12 + 0.30 * seededAt(i, 482)))
    ctx.fillStyle = lit([255, 246, 214], 1.15)
    ctx.beginPath(); ctx.arc(x, y + H * 0.02 * seededAt(i, 483), H * 0.013, 0, Math.PI * 2); ctx.fill()
  }
}

function drawTable (ctx, L, lit) {
  const { H, floor, table: t } = L
  ctx.fillStyle = lit([112, 76, 58])
  ctx.fillRect(t.x + t.w * 0.06, t.y, H * 0.022, floor - t.y)
  ctx.fillRect(t.x + t.w * 0.94 - H * 0.022, t.y, H * 0.022, floor - t.y)
  ctx.fillStyle = lit([172, 120, 84])
  ctx.fillRect(t.x, t.y, t.w * 1.02, H * 0.022)
  // the lamp behind, the ticket propped in front of it
  const lx = t.x + t.w * 0.84
  ctx.fillStyle = lit([90, 78, 84])
  ctx.fillRect(lx - H * 0.006, t.y - H * 0.16, H * 0.012, H * 0.16)
  ctx.fillStyle = 'rgb(255,206,132)'
  ctx.beginPath()
  ctx.moveTo(lx - H * 0.025, t.y - H * 0.24); ctx.lineTo(lx + H * 0.025, t.y - H * 0.24)
  ctx.lineTo(lx + H * 0.05, t.y - H * 0.15); ctx.lineTo(lx - H * 0.05, t.y - H * 0.15)
  ctx.closePath(); ctx.fill()
  const k = ticketOf(L)
  ctx.fillStyle = 'rgb(246,234,206)'
  ctx.fillRect(k.x, k.y, k.w, k.h)
  ctx.fillStyle = 'rgb(176,54,50)'
  ctx.fillRect(k.x, k.y, k.w, k.h * 0.16)
  ctx.fillStyle = 'rgba(120,96,70,0.6)'
  for (let i = 0; i < 9; i++) ctx.fillRect(k.x + k.w * 0.845, k.y + k.h * (0.20 + i * 0.09), k.w * 0.007, k.h * 0.045)
  ctx.fillStyle = 'rgb(48,34,34)'
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle'
  const fit = (str, y, share) => {
    // set at a readable size and squeezed by its own measure
    let px = k.h * 0.30
    ctx.font = `${px}px 'EB Garamond', Georgia, serif`
    px = Math.min(px, px * (k.w * share) / Math.max(1, ctx.measureText(str).width))
    ctx.font = `${px}px 'EB Garamond', Georgia, serif`
    ctx.fillText(str, k.x + k.w * 0.05, k.y + k.h * y)
  }
  fit(TICKET_TEXT, 0.42, 0.74)
  fit(TICKET_DATE, 0.74, 0.46)
}

function drawWindow (ctx, win, { day, ck, H, lit }) {
  ctx.save()
  ctx.beginPath(); ctx.rect(win.x, win.y, win.w, win.h); ctx.clip()
  const sky = ctx.createLinearGradient(0, win.y, 0, win.y + win.h)
  sky.addColorStop(0, day ? 'rgb(122,186,234)' : 'rgb(24,30,72)')
  sky.addColorStop(1, day ? 'rgb(255,232,190)' : 'rgb(92,70,112)')
  ctx.fillStyle = sky
  ctx.fillRect(win.x, win.y, win.w, win.h)
  if (day) {
    const g = ctx.createRadialGradient(win.x + win.w * 0.3, win.y + win.h * 0.5, 0, win.x + win.w * 0.3, win.y + win.h * 0.5, win.h * 0.6)
    g.addColorStop(0, 'rgba(255,250,220,1)'); g.addColorStop(0.15, 'rgba(255,236,170,0.8)'); g.addColorStop(1, 'rgba(255,220,150,0)')
    ctx.fillStyle = g
    ctx.fillRect(win.x, win.y, win.w, win.h)
  } else {
    for (let i = 0; i < 14; i++) {
      ctx.fillStyle = `rgba(255,255,255,${0.4 + 0.4 * Math.sin(ck * 1.5 + i)})`
      ctx.fillRect(win.x + seededAt(i, 91) * win.w, win.y + seededAt(i, 92) * win.h * 0.55, H * 0.004, H * 0.004)
    }
    // a day early, somebody is already letting them off
    for (let k = 0; k < 2; k++) {
      const age = ((ck * 0.45 + k * 0.5) % 1)
      const cx = win.x + win.w * (0.30 + k * 0.42)
      const cy = win.y + win.h * (0.34 - k * 0.12)
      for (let i = 0; i < 44; i++) {
        const a = i * 2.399
        const r = win.w * 0.20 * Math.sqrt(age) * (0.25 + seededAt(i, 93 + k) * 0.85)
        ctx.fillStyle = k ? `rgba(255,150,190,${1 - age})` : `rgba(255,212,120,${1 - age})`
        ctx.beginPath(); ctx.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r + age * age * win.h * 0.06, H * 0.0045, 0, Math.PI * 2); ctx.fill()
      }
    }
  }
  for (let i = 0; i < 7; i++) {
    const bw = win.w * 0.17
    const bh = win.h * (0.18 + seededAt(i, 94) * 0.26)
    const bx = win.x + win.w * (i / 7) - win.w * 0.01
    ctx.fillStyle = day ? 'rgb(150,164,186)' : 'rgb(42,40,74)'
    ctx.fillRect(bx, win.y + win.h - bh, bw, bh)
    for (let k = 0; k < 6; k++) {
      if (seededAt(i * 7 + k, 95) > 0.55) continue
      ctx.fillStyle = day ? 'rgba(232,240,248,0.5)' : 'rgba(255,206,124,0.95)'
      ctx.fillRect(bx + bw * (0.2 + (k % 2) * 0.4), win.y + win.h - bh + win.h * (0.03 + Math.floor(k / 2) * 0.06), bw * 0.2, win.h * 0.026)
    }
  }
  ctx.restore()
  ctx.strokeStyle = lit([244, 238, 226])
  ctx.lineWidth = H * 0.020
  ctx.strokeRect(win.x, win.y, win.w, win.h)
  ctx.lineWidth = H * 0.011
  ctx.beginPath(); ctx.moveTo(win.x + win.w / 2, win.y); ctx.lineTo(win.x + win.w / 2, win.y + win.h); ctx.stroke()
  ctx.fillStyle = lit([244, 238, 226])
  ctx.fillRect(win.x - H * 0.025, win.y + win.h, win.w + H * 0.05, H * 0.022)
  for (const side of [0, 1]) {
    const cw = win.w * 0.16
    const x0 = side ? win.x + win.w - cw * 0.45 : win.x - cw * 0.55
    for (let k = 0; k < 4; k++) {
      ctx.fillStyle = lit(k % 2 ? [92, 132, 148] : [110, 152, 168])
      ctx.fillRect(x0 + k * cw / 4, win.y - H * 0.03, cw / 4 + 1, win.h + H * 0.10)
    }
  }
}
