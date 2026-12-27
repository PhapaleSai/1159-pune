/** Half past twelve, cold hands: Irani Chai Amruttulya, with Saras Baug behind it. */
import { seededAt } from '../core/rand.js'
import { drawPerson, CAST } from './people.js'
import { machine, CHETAK } from './ride.js'
import { bubble } from './words.js'

const clamp01 = (x) => Math.max(0, Math.min(1, x))
const between = (q, a, b, e = 0.025) => Math.min(clamp01((q - a) / e), clamp01((b - q) / e))

export function teaLayout (w, h) {
  const tall = h > w
  const H = tall ? w * 0.54 : Math.min(h * 0.52, w * 0.32)
  const floor = tall ? h * 0.80 : h * 0.87
  const shop = tall ? { x: w * 0.03, w: w * 0.94 } : { x: w * 0.36, w: w * 0.52 }
  const spots = tall ? [w * 0.20, w * 0.50, w * 0.81] : [w * 0.43, w * 0.565, w * 0.70]
  return { tall, H, floor, shop: { ...shop, top: floor - H * (tall ? 1.64 : 1.53) }, spots }
}

export function drawTea (ctx, env) {
  if (!env.tea) return
  ctx._layer?.('tea')
  const { w, h } = env
  const q = env.tea
  const ck = env.reduced ? 0 : (env.clock || 0)
  const L = teaLayout(w, h)
  const { tall, H, floor, shop, spots } = L
  const sky = ctx.createLinearGradient(0, 0, 0, floor)
  sky.addColorStop(0, 'rgb(34,40,94)'); sky.addColorStop(1, 'rgb(112,92,146)')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 34; i++) { ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.35 * Math.sin(ck + i * 2)})`; ctx.fillRect(w * seededAt(i, 471), h * 0.45 * seededAt(i, 472), 1.6, 1.6) }

  // --- Saras Baug: trees, the lit temple in the middle of its garden, water ---
  const gx = tall ? w * 0.50 : w * 0.165
  const gy = tall ? floor - H * 1.90 : floor - H * 0.42
  const gw = tall ? w * 1.1 : w * 0.40
  for (let i = 0; i < 18; i++) {
    ctx.fillStyle = i % 2 ? 'rgb(44,82,84)' : 'rgb(54,96,90)'
    ctx.beginPath(); ctx.arc(gx + gw * (i / 17 - 0.5), gy - H * (0.10 + 0.14 * seededAt(i, 473)), H * (0.13 + 0.07 * seededAt(i, 474)), 0, Math.PI * 2); ctx.fill()
  }
  const glow = ctx.createRadialGradient(gx, gy - H * 0.25, 0, gx, gy - H * 0.25, H * 0.62)
  glow.addColorStop(0, 'rgba(255,220,150,0.65)'); glow.addColorStop(1, 'rgba(255,200,120,0)')
  ctx.fillStyle = glow
  ctx.fillRect(gx - H * 0.62, gy - H * 0.87, H * 1.24, H * 1.24)
  ctx.fillStyle = 'rgb(250,232,200)'
  ctx.fillRect(gx - H * 0.21, gy - H * 0.20, H * 0.42, H * 0.20)
  for (let i = 0; i < 5; i++) { ctx.fillStyle = i % 2 ? 'rgb(255,236,200)' : 'rgb(238,206,160)'; ctx.fillRect(gx - H * (0.105 - i * 0.018), gy - H * (0.26 + i * 0.062), H * (0.21 - i * 0.036), H * 0.064) }
  ctx.fillStyle = 'rgb(255,206,90)'
  ctx.beginPath(); ctx.arc(gx, gy - H * 0.535, H * 0.024, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = 'rgb(232,130,66)'
  for (const k of [-0.13, 0, 0.13]) { ctx.beginPath(); ctx.arc(gx + H * k, gy - H * 0.10, H * 0.036, Math.PI, 0); ctx.lineTo(gx + H * (k + 0.036), gy); ctx.lineTo(gx + H * (k - 0.036), gy); ctx.closePath(); ctx.fill() }
  ctx.fillStyle = 'rgb(80,104,160)'
  ctx.beginPath(); ctx.ellipse(gx, gy + H * 0.055, gw * 0.46, H * 0.060, 0, 0, Math.PI * 2); ctx.fill()
  for (let i = 0; i < 14; i++) { ctx.fillStyle = `rgba(255,226,160,${0.4 + 0.3 * Math.sin(ck * 2 + i)})`; ctx.fillRect(gx + gw * 0.36 * (seededAt(i, 475) * 2 - 1), gy + H * (0.03 + 0.05 * seededAt(i, 476)), H * 0.05, H * 0.007) }
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  const bx = tall ? w * 0.80 : gx
  const by = tall ? gy - H * 0.05 : gy + H * 0.21
  ctx.fillStyle = 'rgb(40,104,76)'
  ctx.fillRect(bx - H * 0.21, by - H * 0.050, H * 0.42, H * 0.10)
  ctx.fillStyle = 'rgb(250,250,240)'
  ctx.font = `${Math.round(H * 0.062)}px 'EB Garamond', Georgia, serif`
  ctx.fillText('SARAS BAUG', bx, by)

  // --- the ground ---
  const ground = ctx.createLinearGradient(0, floor, 0, h)
  ground.addColorStop(0, 'rgb(134,108,126)'); ground.addColorStop(1, 'rgb(70,62,92)')
  ctx.fillStyle = ground
  ctx.fillRect(0, floor - H * (tall ? 0.01 : 0.12), w, h)

  // --- the shop: a green board, a menu down one side, a glass counter ---
  const { x, w: sw, top } = shop
  const mid = x + sw / 2
  const light = [1.05, 0.95, 0.86]
  const ct = floor - H * 0.42
  ctx.fillStyle = 'rgb(92,74,70)'
  ctx.fillRect(x, top, sw, floor - top)
  const back = ctx.createLinearGradient(0, top, 0, floor)
  back.addColorStop(0, 'rgb(255,246,214)'); back.addColorStop(1, 'rgb(232,206,156)')
  ctx.fillStyle = back
  ctx.fillRect(x + sw * 0.03, top + H * 0.36, sw * 0.94, floor - top - H * 0.36)
  ctx.strokeStyle = 'rgba(150,120,84,0.35)'; ctx.lineWidth = Math.max(1, H * 0.004)
  for (let i = 1; i < 9; i++) { ctx.beginPath(); ctx.moveTo(x + sw * (0.03 + i * 0.104), top + H * 0.36); ctx.lineTo(x + sw * (0.03 + i * 0.104), ct); ctx.stroke() }
  // a garlanded picture on the back wall, two lamps
  ctx.fillStyle = 'rgb(120,170,214)'; ctx.fillRect(mid - H * 0.05, top + H * 0.43, H * 0.10, H * 0.13)
  ctx.fillStyle = 'rgb(255,214,140)'; ctx.beginPath(); ctx.arc(mid, top + H * 0.485, H * 0.024, 0, Math.PI * 2); ctx.fill()
  for (let i = 0; i <= 8; i++) { ctx.fillStyle = i % 2 ? 'rgb(255,150,40)' : 'rgb(255,206,64)'; ctx.beginPath(); ctx.arc(mid + H * 0.062 * (i / 4 - 1), top + H * (0.43 + 0.05 * Math.sin(i / 8 * Math.PI)), H * 0.012, 0, Math.PI * 2); ctx.fill() }
  for (const k of [0.36, 0.66]) {
    const lx = x + sw * k
    ctx.fillStyle = 'rgb(70,54,48)'; ctx.fillRect(lx - H * 0.003, top + H * 0.34, H * 0.006, H * 0.08)
    const lg = ctx.createRadialGradient(lx, top + H * 0.45, 0, lx, top + H * 0.45, H * 0.24)
    lg.addColorStop(0, 'rgba(255,244,196,0.95)'); lg.addColorStop(0.2, 'rgba(255,222,140,0.45)'); lg.addColorStop(1, 'rgba(255,214,120,0)')
    ctx.fillStyle = lg; ctx.fillRect(lx - H * 0.24, top + H * 0.36, H * 0.48, H * 0.33)
  }
  menu(ctx, x + sw * 0.03, top + H * 0.38, sw * (tall ? 0.21 : 0.19), ct - top - H * 0.38, H)
  // the board, as it is on the street: white letters standing off green
  ctx.fillStyle = 'rgb(16,84,62)'
  ctx.fillRect(x - H * 0.03, top - H * 0.02, sw + H * 0.06, H * 0.38)
  ctx.fillStyle = 'rgb(28,112,82)'
  ctx.fillRect(x - H * 0.03, top - H * 0.02, sw + H * 0.06, H * 0.016)
  const board = (str, y, size, room, weight = '') => {
    let px = size
    ctx.font = `${weight}${Math.round(px)}px 'EB Garamond', Georgia, serif`
    px *= Math.min(1, room / Math.max(1, ctx.measureText(str).width))
    ctx.font = `${weight}${Math.round(px)}px 'EB Garamond', Georgia, serif`
    ctx.fillStyle = 'rgba(0,24,16,0.55)'; ctx.fillText(str, mid + H * 0.008, y + H * 0.009)
    ctx.fillStyle = 'rgb(255,255,250)'; ctx.fillText(str, mid, y)
  }
  board('इराणी चहा', top + H * 0.115, H * 0.20, sw * 0.8, 'bold ')
  board('IRANI CHAI AMRUTTULYA', top + H * 0.285, H * 0.082, sw * 0.86)

  // the man himself, behind his counter, beside the big pot
  const vx = tall ? w * 0.655 : x + sw * 0.86
  drawPerson(ctx, { x: vx, y: floor - H * 0.46, h: H * 0.94, dir: -1, look: CHAIWALA, pose: 'type', rest: true, light, clock: ck, smile: 1, noLegs: true, wave: between(q, 0.32, 0.43) })
  counter(ctx, x + sw * 0.01, ct, sw * 0.98, floor - ct, H)
  pot(ctx, tall ? w * 0.355 : x + sw * 0.40, ct - H * 0.03, H * 0.15, ck)
  if (!tall) machine(ctx, { ...CHETAK, x: w * 0.965, ground: floor + H * 0.05, H: H * 0.90, ck: 0.4, light, riders: [], parked: true })

  // --- the three of them: they order, it comes, they eat ---
  const served = q > ORDER[1] - 0.02
  const feet = floor + H * 0.055
  spots.forEach((sx, i) => {
    const id = ['boy', 'asha', 'veer'][i]
    const k = [1, 0.94, 0.97][i]
    const sip = served ? Math.max(0, Math.sin(ck * 0.9 + i * 2.1) - 0.35) * 1.5 : 0
    const talks = i === 0 ? q < 0.31 : i === 1 ? between(q, 0.83, 0.98) : between(q, 0.65, 0.80)
    ctx.fillStyle = 'rgba(40,16,30,0.30)'
    ctx.beginPath(); ctx.ellipse(sx, feet, H * 0.17, H * 0.022, 0, 0, Math.PI * 2); ctx.fill()
    drawPerson(ctx, { x: sx, y: feet - H * k * 0.465, h: H * k, dir: i ? -1 : 1, pose: 'stand', look: CAST[id], light, clock: ck + i * 2, smile: 1,
      wave: i ? 0 : between(q, 0.03, 0.17) * 0.9, chai: served, food: served ? (i === 2 ? 'malai' : 'bun') : null, sip: talks ? 0 : Math.min(1, sip), joy: (i === 2 && between(q, 0.18, 0.31) > 0.5) || (q > 0.84 && i !== 1) ? 1 : 0 })
    if (sip < 0.1) for (let p = 0; p < 2; p++) {        // you can see their breath
      const u = (ck * 0.5 + p * 0.5 + i * 0.3) % 1
      ctx.fillStyle = `rgba(240,246,255,${0.34 * (1 - u)})`
      ctx.beginPath(); ctx.arc(sx + (i ? -1 : 1) * H * (0.13 + u * 0.12), feet - H * k * (0.87 + u * 0.03), H * (0.012 + u * 0.024), 0, Math.PI * 2); ctx.fill()
    }
  })
  const say = (a, b, bx, by, line) => { const on = between(q, a, b); if (on > 0) bubble(ctx, w, h, bx, by, H, line, on) }
  const over = feet - H * 1.08
  say(0.04, 0.17, spots[0], over, 'Bhaiya, 3 chai aur 2 bun maska! ☕')
  say(0.19, 0.31, spots[0], over, 'Aur iske liye malai bread 😋')
  say(0.33, 0.44, vx, floor - H * 0.98, 'Abhi laaya, garma garam! 🔥')
  if (q >= ORDER[0] && q < ORDER[1]) return tray(ctx, w, h, (q - ORDER[0]) / (ORDER[1] - ORDER[0]), ck)
  say(0.65, 0.80, spots[2], over, 'Malai bread! Meri favourite 😍')
  say(0.83, 0.98, spots[1], over, 'Chai khatam, resolution bhi khatam 😂')
}

/** When the film cuts to what is on the counter. */
const ORDER = [0.45, 0.64]
const CHAIWALA = { ...CAST.dada, hair: [34, 28, 30], top: [176, 206, 180] }

/** The menu: each thing drawn beside its name. */
function menu (ctx, x, y, mw, mh, H) {
  ctx.fillStyle = 'rgb(252,250,240)'
  ctx.fillRect(x, y, mw, mh)
  ctx.fillStyle = 'rgb(16,84,62)'
  ctx.fillRect(x, y, mw, mh * 0.13)
  const text = (str, ty, size, c) => {
    ctx.font = `${size}px 'EB Garamond', Georgia, serif`
    const px = size * Math.min(1, mw * 0.86 / Math.max(1, ctx.measureText(str).width))
    ctx.font = `${px}px 'EB Garamond', Georgia, serif`
    ctx.fillStyle = c; ctx.fillText(str, x + mw / 2, ty)
  }
  text('MENU', y + mh * 0.068, H * 0.046, 'rgb(255,255,250)')
  ;['Irani Chai', 'Bun Maska', 'Malai Bread'].forEach((name, i) => {
    const cy = y + mh * (0.27 + i * 0.29)
    const r = Math.min(mw * 0.18, mh * 0.07)
    ctx.fillStyle = ['rgb(188,116,62)', 'rgb(206,128,58)', 'rgb(232,184,118)'][i]
    ctx.beginPath(); ctx.ellipse(x + mw / 2, cy, r * 1.3, r, 0, Math.PI, 0); ctx.fill()
    ctx.fillStyle = ['rgb(255,255,255)', 'rgb(255,222,96)', 'rgb(255,254,246)'][i]
    ctx.fillRect(x + mw / 2 - r * 1.3, cy, r * 2.6, r * 0.35)
    text(name, cy + mh * 0.095, H * 0.044, 'rgb(22,78,58)')
  })
}

/** A glass case with buns in it, and a steel top. */
function counter (ctx, x, y, cw, ch, H) {
  ctx.fillStyle = 'rgb(206,216,220)'
  ctx.fillRect(x, y, cw, ch)
  ctx.fillStyle = 'rgb(120,96,84)'
  ctx.fillRect(x + cw * 0.015, y + ch * 0.12, cw * 0.97, ch * 0.80)
  for (let r = 0; r < 2; r++) {
    const sy = y + ch * (0.50 + r * 0.38)
    ctx.fillStyle = 'rgb(226,234,236)'; ctx.fillRect(x + cw * 0.015, sy, cw * 0.97, ch * 0.03)
    const n = Math.max(6, Math.round(cw / (H * 0.13)))
    for (let i = 0; i < n; i++) { ctx.fillStyle = (i + r) % 3 ? 'rgb(214,140,70)' : 'rgb(240,206,140)'; ctx.beginPath(); ctx.ellipse(x + cw * (0.03 + 0.94 * (i + 0.5) / n), sy, H * 0.050, H * 0.052, 0, Math.PI, 0); ctx.fill() }
  }
  ctx.fillStyle = 'rgba(214,240,246,0.20)'
  ctx.fillRect(x + cw * 0.015, y + ch * 0.12, cw * 0.97, ch * 0.80)
  ctx.fillStyle = 'rgba(255,255,255,0.22)'
  for (const k of [0.10, 0.46, 0.80]) { ctx.beginPath(); ctx.moveTo(x + cw * k, y + ch * 0.12); ctx.lineTo(x + cw * (k + 0.05), y + ch * 0.12); ctx.lineTo(x + cw * (k + 0.01), y + ch * 0.92); ctx.lineTo(x + cw * (k - 0.04), y + ch * 0.92); ctx.closePath(); ctx.fill() }
  ctx.fillStyle = 'rgb(236,242,244)'
  ctx.fillRect(x - H * 0.01, y - H * 0.03, cw + H * 0.02, H * 0.045)
}

/** The big aluminium pot of tea, lid on, never off the stove. (x, y) is its foot. */
function pot (ctx, x, y, r, ck) {
  const g = ctx.createLinearGradient(x - r, 0, x + r, 0)
  g.addColorStop(0, 'rgb(128,130,138)'); g.addColorStop(0.35, 'rgb(230,232,236)'); g.addColorStop(1, 'rgb(136,136,146)')
  ctx.fillStyle = g
  ctx.fillRect(x - r, y - r * 1.15, r * 2, r * 1.15)
  ctx.beginPath(); ctx.ellipse(x, y - r * 1.15, r * 1.10, r * 0.26, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = 'rgb(96,98,108)'
  ctx.beginPath(); ctx.arc(x, y - r * 1.42, r * 0.12, 0, Math.PI * 2); ctx.fill()
  for (let p = 0; p < 7; p++) {
    const u = (ck * 0.35 + p / 7) % 1
    ctx.fillStyle = `rgba(255,255,255,${0.5 * (1 - u)})`
    ctx.beginPath(); ctx.arc(x + r * (0.7 + Math.sin(u * 6 + p) * 0.2), y - r * (1.3 + u * 2), r * (0.12 + u * 0.25), 0, Math.PI * 2); ctx.fill()
  }
}

/** Close on the counter: three teas, two bun maska, and one malai bread. */
function tray (ctx, w, h, k, ck) {
  const tall = h > w
  const U = tall ? w * 0.30 : Math.min(w * 0.165, h * 0.29)
  const bg = ctx.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, 'rgb(20,92,68)'); bg.addColorStop(0.40, 'rgb(52,116,88)'); bg.addColorStop(0.42, 'rgb(150,92,62)'); bg.addColorStop(1, 'rgb(104,60,46)')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 12; i++) { ctx.fillStyle = `rgba(255,226,150,${0.10 + 0.05 * Math.sin(ck * 2 + i)})`; ctx.beginPath(); ctx.arc(w * seededAt(i, 481), h * 0.38 * seededAt(i, 482), U * (0.12 + 0.2 * seededAt(i, 483)), 0, Math.PI * 2); ctx.fill() }
  ctx.fillStyle = 'rgba(255,220,170,0.12)'
  for (let i = 0; i < 6; i++) ctx.fillRect(0, h * (0.47 + i * 0.09), w, Math.max(1, h * 0.003))
  const label = (str, x, y, on) => {
    const fs = Math.max(17, U * 0.21)
    ctx.globalAlpha = on
    ctx.font = `bold ${Math.round(fs)}px 'EB Garamond', Georgia, serif`
    const tw = Math.min(w * 0.94, ctx.measureText(str).width + fs * 1.2)
    ctx.fillStyle = 'rgb(255,214,84)'
    ctx.beginPath(); ctx.arc(x - tw / 2 + fs * 0.8, y, fs * 0.8, Math.PI / 2, Math.PI * 1.5); ctx.arc(x + tw / 2 - fs * 0.8, y, fs * 0.8, -Math.PI / 2, Math.PI / 2); ctx.closePath(); ctx.fill()
    ctx.fillStyle = 'rgb(92,30,24)'; ctx.fillText(str, x, y)
  }
  // each lands on the counter in turn
  const pop = (from) => { const t = clamp01((k - from) / 0.10); return { a: t, dy: -U * 0.25 * (1 - t) * (1 - t) } }
  const plate = (x, y, r) => {
    ctx.fillStyle = 'rgba(40,14,10,0.35)'; ctx.beginPath(); ctx.ellipse(x, y + r * 0.10, r * 1.04, r * 0.34, 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = 'rgb(250,250,246)'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.32, 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = 'rgb(222,226,228)'; ctx.beginPath(); ctx.ellipse(x, y, r * 0.76, r * 0.22, 0, 0, Math.PI * 2); ctx.fill()
  }
  ctx.save()
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  const at = tall
    ? { chai: [w * 0.5, h * 0.345], bun: [w * 0.27, h * 0.605], malai: [w * 0.74, h * 0.605] }
    : { chai: [w * 0.22, h * 0.60], bun: [w * 0.52, h * 0.60], malai: [w * 0.81, h * 0.60] }
  const gap = tall ? U * 0.86 : U * 0.56
  const drop = U * (tall ? 0.52 : 0.56)

  let p = pop(0)
  ctx.globalAlpha = p.a
  for (const i of [-1, 0, 1]) glass(ctx, at.chai[0] + i * gap, at.chai[1] + p.dy, U * (tall ? 0.62 : 0.60), ck + i)
  label('3 Chai ☕', at.chai[0], at.chai[1] + drop * 0.62, p.a)

  p = pop(0.16)
  ctx.globalAlpha = p.a
  {
    const [x, y0] = at.bun
    const y = y0 + p.dy
    plate(x, y, U * 0.72)
    for (const s of [-1, 1]) bun(ctx, x + s * U * 0.31, y - U * 0.02, U * 0.29)
  }
  label('2 Bun Maska 🧈', at.bun[0], at.bun[1] + drop, p.a)

  p = pop(0.34)
  ctx.globalAlpha = p.a
  {
    const [x, y0] = at.malai
    const y = y0 + p.dy
    plate(x, y, U * 0.66)
    malai(ctx, x, y - U * 0.04, U * 0.50)
  }
  label('1 Malai Bread 😋', at.malai[0], at.malai[1] + drop + (tall ? U * 0.42 : 0), p.a)
  ctx.restore()
}

function glass (ctx, x, y, s, ck) {
  const shape = (t, a, b) => { ctx.beginPath(); ctx.moveTo(x - s * a, y - s * t); ctx.lineTo(x + s * a, y - s * t); ctx.lineTo(x + s * b, y); ctx.lineTo(x - s * b, y); ctx.closePath(); ctx.fill() }
  ctx.fillStyle = 'rgba(40,14,10,0.35)'; ctx.beginPath(); ctx.ellipse(x, y + s * 0.02, s * 0.36, s * 0.08, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = 'rgba(236,248,252,0.62)'; shape(1, 0.33, 0.24)
  const g = ctx.createLinearGradient(0, y - s * 0.84, 0, y)
  g.addColorStop(0, 'rgb(214,150,92)'); g.addColorStop(1, 'rgb(168,96,50)')
  ctx.fillStyle = g; shape(0.84, 0.305, 0.225)
  ctx.fillStyle = 'rgb(236,190,136)'; ctx.beginPath(); ctx.ellipse(x, y - s * 0.84, s * 0.305, s * 0.055, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = 'rgba(255,255,255,0.38)'
  for (const k of [-0.20, -0.04, 0.12]) ctx.fillRect(x + s * k, y - s * 0.78, s * 0.045, s * 0.70)
  for (let i = 0; i < 5; i++) {
    const u = (ck * 0.45 + i / 5) % 1
    ctx.fillStyle = `rgba(255,255,255,${0.34 * (1 - u)})`
    ctx.beginPath(); ctx.arc(x + Math.sin(u * 6 + i) * s * 0.12, y - s * (1.0 + u * 0.75), s * (0.06 + u * 0.13), 0, Math.PI * 2); ctx.fill()
  }
}

function bun (ctx, x, y, r) {
  ctx.fillStyle = 'rgb(226,170,102)'; ctx.beginPath(); ctx.ellipse(x, y, r, r * 0.30, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = 'rgb(255,224,104)'; ctx.beginPath(); ctx.ellipse(x, y - r * 0.18, r * 1.03, r * 0.27, 0, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.ellipse(x + r * 0.45, y + r * 0.04, r * 0.13, r * 0.22, 0, 0, Math.PI * 2); ctx.fill()   // the butter, on its way out
  const g = ctx.createLinearGradient(0, y - r * 1.2, 0, y - r * 0.2)
  g.addColorStop(0, 'rgb(196,104,44)'); g.addColorStop(1, 'rgb(224,154,82)')
  ctx.fillStyle = g
  ctx.beginPath(); ctx.moveTo(x - r, y - r * 0.26); ctx.bezierCurveTo(x - r * 1.02, y - r * 1.38, x + r * 1.02, y - r * 1.38, x + r, y - r * 0.26); ctx.quadraticCurveTo(x, y - r * 0.02, x - r, y - r * 0.26); ctx.closePath(); ctx.fill()
  ctx.fillStyle = 'rgba(255,244,216,0.50)'; ctx.beginPath(); ctx.ellipse(x - r * 0.34, y - r * 0.82, r * 0.26, r * 0.10, -0.4, 0, Math.PI * 2); ctx.fill()
}

/** Two thick slices, and more malai than bread. */
function malai (ctx, x, y, r) {
  for (const [dx, dy] of [[0.10, -0.34], [-0.06, 0]]) {
    const cx = x + r * dx
    const cy = y + r * dy
    ctx.fillStyle = 'rgb(186,112,54)'; ctx.fillRect(cx - r * 0.86, cy - r * 0.24, r * 1.72, r * 0.26)
    ctx.fillStyle = 'rgb(246,216,164)'; ctx.fillRect(cx - r * 0.82, cy - r * 0.22, r * 1.64, r * 0.18)
    ctx.fillStyle = 'rgb(255,254,246)'
    ctx.beginPath(); ctx.moveTo(cx - r * 0.88, cy - r * 0.20)
    for (let i = 0; i < 6; i++) ctx.quadraticCurveTo(cx - r * (0.88 - (i + 0.5) * 0.293), cy - r * (0.52 + 0.08 * (i % 2)), cx - r * (0.88 - (i + 1) * 0.293), cy - r * 0.26)
    ctx.lineTo(cx + r * 0.74, cy - r * 0.06); ctx.quadraticCurveTo(cx + r * 0.62, cy + r * 0.06, cx + r * 0.52, cy - r * 0.12)
    ctx.lineTo(cx - r * 0.30, cy - r * 0.10); ctx.quadraticCurveTo(cx - r * 0.42, cy + r * 0.10, cx - r * 0.54, cy - r * 0.12)
    ctx.closePath(); ctx.fill()
  }
  ctx.fillStyle = 'rgb(224,150,60)'                 // a pinch of kesar
  for (let i = 0; i < 7; i++) ctx.fillRect(x + r * (-0.6 + i * 0.18), y - r * (0.30 + 0.05 * (i % 3)), r * 0.07, r * 0.025)
}
