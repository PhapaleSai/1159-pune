/** Half past twelve, cold hands: Diamond Cafe, with Saras Baug across the road. */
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
  return { tall, H, floor, shop: { ...shop, top: floor - H * 1.46 }, spots }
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
  const gy = tall ? floor - H * 1.72 : floor - H * 0.42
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

  // --- the cafe ---
  const { x, w: sw, top } = shop
  const mid = x + sw / 2
  ctx.fillStyle = 'rgb(150,96,84)'
  ctx.fillRect(x, top, sw, floor - top)
  const back = ctx.createLinearGradient(0, top, 0, floor)
  back.addColorStop(0, 'rgb(255,232,180)'); back.addColorStop(1, 'rgb(238,176,116)')
  ctx.fillStyle = back
  ctx.fillRect(x + sw * 0.03, top + H * 0.30, sw * 0.94, floor - top - H * 0.30)
  for (let i = 0; i < 3; i++) {                        // framed something, a mirror, the menu
    ctx.fillStyle = 'rgb(134,82,62)'
    ctx.fillRect(x + sw * (0.09 + i * 0.32), top + H * 0.40, sw * 0.18, H * 0.22)
    ctx.fillStyle = ['rgb(176,208,214)', 'rgb(250,240,214)', 'rgb(66,74,86)'][i]
    ctx.fillRect(x + sw * (0.10 + i * 0.32), top + H * 0.415, sw * 0.16, H * 0.19)
    if (i === 2) for (let k = 0; k < 4; k++) { ctx.fillStyle = 'rgb(236,236,226)'; ctx.fillRect(x + sw * 0.76, top + H * (0.445 + k * 0.036), sw * (0.08 + 0.03 * (k % 2)), H * 0.009) }
  }
  // the board: a blue diamond at each end
  ctx.fillStyle = 'rgb(142,34,52)'
  ctx.fillRect(x - H * 0.03, top, sw + H * 0.06, H * 0.28)
  ctx.fillStyle = 'rgb(255,214,110)'
  ctx.fillRect(x - H * 0.03, top + H * 0.012, sw + H * 0.06, H * 0.010); ctx.fillRect(x - H * 0.03, top + H * 0.258, sw + H * 0.06, H * 0.010)
  let px = H * 0.18
  ctx.font = `${Math.round(px)}px 'EB Garamond', Georgia, serif`
  px *= Math.min(1, sw * 0.66 / Math.max(1, ctx.measureText('DIAMOND CAFE').width))
  ctx.font = `${Math.round(px)}px 'EB Garamond', Georgia, serif`
  ctx.fillStyle = 'rgb(255,244,212)'
  ctx.fillText('DIAMOND CAFE', mid, top + H * 0.146)
  for (const k of [-0.42, 0.42]) {
    const dx = mid + sw * k
    const r = H * 0.062
    ctx.fillStyle = 'rgb(130,214,246)'
    ctx.beginPath(); ctx.moveTo(dx - r, top + H * 0.115); ctx.lineTo(dx - r * 0.5, top + H * 0.080); ctx.lineTo(dx + r * 0.5, top + H * 0.080); ctx.lineTo(dx + r, top + H * 0.115); ctx.lineTo(dx, top + H * 0.21); ctx.closePath(); ctx.fill()
    ctx.fillStyle = 'rgba(255,255,255,0.65)'
    ctx.beginPath(); ctx.moveTo(dx - r * 0.4, top + H * 0.115); ctx.lineTo(dx + r * 0.1, top + H * 0.115); ctx.lineTo(dx, top + H * 0.20); ctx.closePath(); ctx.fill()
  }
  const light = [1.05, 0.93, 0.82]
  // the man who has made four hundred of these tonight
  const kx = tall ? w * 0.355 : x + sw * 0.40
  drawPerson(ctx, { x: tall ? w * 0.655 : x + sw * 0.86, y: floor - H * 0.46, h: H * 0.94, dir: -1, look: CAST.dada, pose: 'type', rest: true, light, clock: ck, smile: 1, noLegs: true })
  // counter, kettle, glasses, biscuit jars
  const ct = floor - H * 0.42
  ctx.fillStyle = 'rgb(84,140,146)'
  ctx.fillRect(x + sw * 0.03, ct, sw * 0.94, H * 0.42)
  for (let i = 0; i < 14; i++) for (let r = 0; r < 3; r++) { ctx.fillStyle = (i + r) % 2 ? 'rgb(236,232,216)' : 'rgb(96,156,160)'; ctx.fillRect(x + sw * (0.03 + i * 0.94 / 14) + 1, ct + H * (0.05 + r * 0.12), sw * 0.94 / 14 - 2, H * 0.11) }
  ctx.fillStyle = 'rgb(120,72,56)'
  ctx.fillRect(x + sw * 0.01, ct - H * 0.03, sw * 0.98, H * 0.05)
  ctx.fillStyle = 'rgb(196,204,216)'
  ctx.beginPath(); ctx.ellipse(kx, ct - H * 0.10, H * 0.085, H * 0.072, 0, 0, Math.PI * 2); ctx.fill()
  ctx.strokeStyle = 'rgb(160,168,184)'
  ctx.lineWidth = H * 0.018
  ctx.beginPath(); ctx.arc(kx, ct - H * 0.15, H * 0.062, Math.PI, 0); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(kx + H * 0.07, ct - H * 0.10); ctx.lineTo(kx + H * 0.13, ct - H * 0.16); ctx.stroke()
  for (let p = 0; p < 7; p++) {
    const u = (ck * 0.35 + p / 7) % 1
    ctx.fillStyle = `rgba(255,255,255,${0.42 * (1 - u)})`
    ctx.beginPath(); ctx.arc(kx + H * (0.13 + Math.sin(u * 6 + p) * 0.02), ct - H * (0.18 + u * 0.32), H * (0.016 + u * 0.034), 0, Math.PI * 2); ctx.fill()
  }
  for (const [i, k] of (tall ? [0.08, 0.93] : [0.06, 0.135, 0.95]).entries()) {
    ctx.fillStyle = 'rgba(236,246,250,0.75)'
    ctx.fillRect(x + sw * k - H * 0.035, ct - H * 0.15, H * 0.07, H * 0.12)
    ctx.fillStyle = ['rgb(206,146,74)', 'rgb(224,186,110)', 'rgb(150,90,60)'][i]
    ctx.fillRect(x + sw * k - H * 0.028, ct - H * 0.10, H * 0.056, H * 0.068)
    ctx.fillStyle = 'rgb(206,60,60)'
    ctx.fillRect(x + sw * k - H * 0.037, ct - H * 0.165, H * 0.074, H * 0.022)
  }
  if (!tall) machine(ctx, { ...CHETAK, x: w * 0.965, ground: floor + H * 0.05, H: H * 0.90, ck: 0.4, light, riders: [], parked: true })

  // --- three glasses of tea ---
  const feet = floor + H * 0.055
  spots.forEach((sx, i) => {
    const id = ['boy', 'asha', 'veer'][i]
    const k = [1, 0.94, 0.97][i]
    const sip = Math.max(0, Math.sin(ck * 0.9 + i * 2.1) - 0.35) * 1.5
    const talks = i === 0 ? between(q, 0.08, 0.30) : i === 1 ? between(q, 0.36, 0.56) : between(q, 0.62, 0.86)
    ctx.fillStyle = 'rgba(40,16,30,0.30)'
    ctx.beginPath(); ctx.ellipse(sx, feet, H * 0.17, H * 0.022, 0, 0, Math.PI * 2); ctx.fill()
    drawPerson(ctx, { x: sx, y: feet - H * k * 0.465, h: H * k, dir: i ? -1 : 1, pose: 'stand', look: CAST[id], light, clock: ck + i * 2, smile: 1, chai: true, sip: talks ? 0 : Math.min(1, sip), joy: q > 0.70 && i !== 2 ? 1 : 0 })
    if (sip < 0.1) for (let p = 0; p < 2; p++) {        // you can see their breath
      const u = (ck * 0.5 + p * 0.5 + i * 0.3) % 1
      ctx.fillStyle = `rgba(240,246,255,${0.34 * (1 - u)})`
      ctx.beginPath(); ctx.arc(sx + (i ? -1 : 1) * H * (0.13 + u * 0.12), feet - H * k * (0.87 + u * 0.03), H * (0.012 + u * 0.024), 0, Math.PI * 2); ctx.fill()
    }
  })
  const say = (a, b, i, line) => { const on = between(q, a, b); if (on > 0) bubble(ctx, w, h, spots[i], feet - H * 1.08, H, line, on) }
  say(0.08, 0.30, 0, 'Bhaiya, teen cutting chai! ☕')
  say(0.36, 0.56, 1, 'Ab jaake haath garam hue 🥰')
  say(0.62, 0.86, 2, 'Chai khatam, resolution bhi khatam 😂')
}
