/**
 * Forgiven, all three of them, on the sofa with what the family always puts
 * on. The programme is named; what is on the screen is only somebody's
 * housing society, drawn for this.
 */
import { drawPerson, CAST } from './people.js'
import { bubble } from './words.js'

const clamp01 = (x) => Math.max(0, Math.min(1, x))
const between = (q, a, b, e = 0.025) => Math.min(clamp01((q - a) / e), clamp01((b - q) / e))

export function tvLayout (w, h) {
  const tall = h > w
  const H = tall ? w * 0.60 : Math.min(h * 0.62, w * 0.30)
  const floor = tall ? h * 0.80 : h * 0.88
  const seats = tall ? [w * 0.17, w * 0.40, w * 0.63] : [w * 0.13, w * 0.13 + H * 0.42, w * 0.13 + H * 0.84]
  const tw = tall ? w * 0.72 : Math.min(w * 0.36, h * 0.62)
  const tv = { x: tall ? w * 0.14 : w * 0.60, y: tall ? floor - H * 1.38 - tw * 0.58 : h * 0.17, w: tw, h: tw * 0.58 }
  return { tall, H, floor, seats, tv }
}

export function drawTvTime (ctx, env) {
  if (!env.tv) return
  ctx._layer?.('tvtime')
  const { w, h } = env
  const q = env.tv
  const ck = env.reduced ? 0 : (env.clock || 0)
  const { H, floor, seats, tv } = tvLayout(w, h)

  // --- the sitting room ---
  const wall = ctx.createLinearGradient(0, 0, 0, floor)
  wall.addColorStop(0, 'rgb(150,116,128)'); wall.addColorStop(1, 'rgb(214,168,140)')
  ctx.fillStyle = wall; ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = 'rgb(150,108,104)'; ctx.fillRect(0, floor - H * 0.10, w, h)
  ctx.fillStyle = 'rgb(120,82,86)'; ctx.fillRect(0, floor - H * 0.13, w, H * 0.03)
  ctx.fillStyle = 'rgb(178,74,84)'
  ctx.beginPath(); ctx.ellipse(w * 0.42, floor + H * 0.05, w * 0.46, H * 0.085, 0, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = 'rgb(246,206,140)'; ctx.lineWidth = H * 0.008
  ctx.beginPath(); ctx.ellipse(w * 0.42, floor + H * 0.05, w * 0.43, H * 0.068, 0, 0, Math.PI * 2); ctx.stroke()

  screen(ctx, tv, ck)

  // --- the sofa, long enough for a family ---
  const left = seats[0] - H * 0.27
  const right = seats[2] + H * 0.20
  const seat = floor - H * 0.40
  const round = (x, y, bw, bh, r) => { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + bw - r, y); ctx.quadraticCurveTo(x + bw, y, x + bw, y + r); ctx.lineTo(x + bw, y + bh); ctx.lineTo(x, y + bh); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); ctx.fill() }
  ctx.fillStyle = 'rgba(40,16,30,0.28)'
  ctx.beginPath(); ctx.ellipse((left + right) / 2, floor + H * 0.01, (right - left) * 0.56, H * 0.035, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = 'rgb(56,112,118)'
  round(left, seat - H * 0.36, right - left, H * 0.72, H * 0.07)
  ctx.fillStyle = 'rgb(72,134,138)'
  for (let i = 0; i < 3; i++) round(left + (right - left) * (0.02 + i / 3 * 0.98), seat - H * 0.33, (right - left) * 0.305, H * 0.32, H * 0.05)
  ctx.fillStyle = 'rgb(88,152,152)'
  round(left, seat - H * 0.01, right - left, H * 0.13, H * 0.04)
  ctx.fillStyle = 'rgb(48,98,106)'
  round(left - H * 0.05, seat - H * 0.15, H * 0.12, H * 0.51, H * 0.05)
  ctx.fillStyle = 'rgb(92,58,52)'
  for (const x of [left + H * 0.02, right - H * 0.05]) ctx.fillRect(x, floor - H * 0.05, H * 0.03, H * 0.06)

  // --- Mom, Dad, and him, who is off to bed at the end of it ---
  const laughing = Math.max(between(q, 0.26, 0.42), between(q, 0.60, 0.76))
  const up = clamp01((q - 0.86) / 0.04)
  const walk = clamp01((q - 0.89) / 0.11)
  const light = [1.0, 0.92, 0.92]
  const shake = H * 0.006 * laughing * Math.abs(Math.sin(ck * 13))
  ;['mom', 'dad', 'sai'].forEach((id, i) => {
    const hh = H * CAST[id].size
    const gone = i === 2 ? up : 0
    const licking = q < 0.56 && laughing < 0.3 ? Math.max(0, Math.sin(ck * 1.1 + i * 2)) * 0.9 : 0
    drawPerson(ctx, {
      x: seats[i] + (i === 2 ? H * 0.16 * gone + walk * (w * 1.1 - seats[2]) : 0), y: floor - hh * (0.415 + 0.05 * gone) - shake, h: hh,
      pose: walk > 0 && i === 2 ? 'walk' : gone > 0.5 ? 'stand' : 'sit', phase: walk * 2.4,
      look: CAST[id], light, clock: ck + i, smile: 1, joy: laughing > 0.4 ? 1 : 0, gape: laughing * 0.6,
      cone: q < 0.56 ? 1 : 0, sip: licking, snack: true, stretch: i === 2 ? between(q, 0.78, 0.86) : 0, wave: i === 2 ? 0 : between(q, 0.90, 1.2) * 0.8
    })
  })
  const g = ctx.createRadialGradient(tv.x + tv.w / 2, tv.y + tv.h / 2, 0, tv.x + tv.w / 2, tv.y + tv.h / 2, H * 1.6)
  g.addColorStop(0, 'rgba(255,226,160,0.20)'); g.addColorStop(1, 'rgba(255,210,150,0)')
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.restore()

  const over = floor - H * 0.98
  const say = (a, b, i, line) => { const on = between(q, a, b); if (on > 0) bubble(ctx, w, h, seats[i] + H * 0.05, over, H, line, on) }
  say(0.05, 0.24, 1, 'Chalo, Taarak Mehta lagao! 📺')
  say(0.27, 0.41, 2, 'Hahaha! 😂😂')
  say(0.43, 0.59, 0, 'Yeh episode dus baar dekha hai 😄')
  say(0.61, 0.76, 1, 'Phir bhi hasi aati hai! 🤣')
  say(0.78, 0.92, 2, 'Chalo, main sone jaata hoon 🥱')
}

/** Two balconies, a courtyard, an argument. */
function screen (ctx, tv, ck) {
  const X = (k) => tv.x + tv.w * k
  const Y = (k) => tv.y + tv.h * k
  const b = tv.w * 0.022
  ctx.fillStyle = 'rgb(44,38,52)'
  ctx.fillRect(tv.x - b, tv.y - b, tv.w + b * 2, tv.h + b * 2.4)
  ctx.save()
  ctx.beginPath(); ctx.rect(tv.x, tv.y, tv.w, tv.h); ctx.clip()
  ctx.fillStyle = 'rgb(150,208,236)'; ctx.fillRect(tv.x, tv.y, tv.w, tv.h)
  ctx.fillStyle = 'rgb(250,206,130)'; ctx.fillRect(X(0), Y(0.10), tv.w * 0.44, tv.h)
  ctx.fillStyle = 'rgb(242,170,150)'; ctx.fillRect(X(0.56), Y(0.10), tv.w * 0.44, tv.h)
  for (const x of [0.05, 0.25, 0.61, 0.81]) {
    ctx.fillStyle = 'rgb(112,150,176)'; ctx.fillRect(X(x), Y(0.18), tv.w * 0.14, tv.h * 0.20)
    ctx.fillStyle = 'rgb(255,250,236)'; ctx.fillRect(X(x - 0.01), Y(0.38), tv.w * 0.16, tv.h * 0.03)
  }
  ctx.fillStyle = 'rgb(214,190,164)'; ctx.fillRect(tv.x, Y(0.80), tv.w, tv.h * 0.2)
  for (let i = 0; i <= 14; i++) { ctx.fillStyle = ['rgb(232,84,90)', 'rgb(255,214,80)', 'rgb(90,170,120)'][i % 3]; const x = X(i / 14); const y = Y(0.05 + 0.07 * Math.abs(Math.sin(i / 14 * Math.PI * 2))); ctx.beginPath(); ctx.moveTo(x - b, y); ctx.lineTo(x + b, y); ctx.lineTo(x, y + b * 1.9); ctx.closePath(); ctx.fill() }
  const hh = tv.h * 0.62
  const turn = Math.sin(ck * 0.9) > 0
  const light = [1.05, 1, 0.96]
  const one = (x, dir, look, talks) => drawPerson(ctx, { x: X(x), y: Y(0.93) - hh * 0.465, h: hh, dir, pose: 'stand', look, light, clock: ck, smile: 1, wag: talks ? 1 : 0, gape: talks ? 0.4 + 0.4 * Math.sin(ck * 11) : 0, joy: talks ? 0 : 1 })
  one(0.34, 1, { ...CAST.dada, top: [236, 150, 70] }, turn)
  one(0.66, -1, { ...CAST.bhaiya, top: [96, 130, 190] }, !turn)
  one(0.85, -1, { ...CAST.mom, suit: [[120, 90, 170], [250, 230, 180], [226, 182, 90]], top: [120, 90, 170], leg: [90, 70, 130] }, false)
  ctx.restore()
}
