/**
 * Neha Cafe, on the way up: the scooters on their stands, three cold coffees.
 * The shopfront is imagined; the stop is not.
 */
import { seededAt } from '../core/rand.js'
import { drawPerson, coldCoffee, CAST } from './people.js'
import { machine } from './ride.js'
import { bubble } from './words.js'

const clamp01 = (x) => Math.max(0, Math.min(1, x))
const between = (q, a, b, e = 0.03) => Math.min(clamp01((q - a) / e), clamp01((b - q) / e))

export function cafeLayout (w, h) {
  const tall = h > w
  const H = tall ? w * 0.56 : Math.min(h * 0.52, w * 0.32)
  const floor = tall ? h * 0.80 : h * 0.87
  const gap = tall ? w * 0.27 : H * 0.52
  const mid = tall ? w * 0.50 : w * 0.54
  const shop = tall ? { x: w * 0.04, w: w * 0.92 } : { x: w * 0.17, w: w * 0.66 }
  return { tall, H, floor, shop: { ...shop, top: floor - H * 1.30 }, spots: [mid - gap, mid, mid + gap] }
}

export function drawCafe (ctx, env) {
  if (!env.cafe) return
  ctx._layer?.('cafe')
  const { w, h } = env
  const q = env.cafe
  const ck = env.reduced ? 0 : (env.clock || 0)
  const L = cafeLayout(w, h)
  const { H, floor, shop } = L

  // --- the street, and the old building the shop is under ---
  const sky = ctx.createLinearGradient(0, 0, 0, floor)
  sky.addColorStop(0, 'rgb(38,38,92)'); sky.addColorStop(1, 'rgb(150,92,126)')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 26; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.3 * Math.sin(ck * 1.3 + i)})`
    ctx.fillRect(seededAt(i, 21) * w, seededAt(i, 22) * h * 0.2, H * 0.006, H * 0.006)
  }
  const wall = ctx.createLinearGradient(0, h * 0.1, 0, floor)
  wall.addColorStop(0, 'rgb(150,112,120)'); wall.addColorStop(1, 'rgb(196,144,120)')
  ctx.fillStyle = wall
  const bx = shop.x - H * 0.10
  const bw = shop.w + H * 0.20
  const roof = L.tall ? h * 0.12 : -H
  ctx.fillRect(bx, roof, bw, floor - roof)
  // upstairs: shuttered windows and somebody's balcony
  for (let row = 0; row < 3; row++) {
    const wy = shop.top - H * (0.62 + row * 0.52)
    if (wy + H * 0.34 < 0 || wy < roof) continue
    for (let k = 0; k < 4; k++) {
      const wx = shop.x + shop.w * (0.07 + k * 0.245)
      ctx.fillStyle = (k + row) % 3 ? 'rgb(255,210,138)' : 'rgb(96,78,104)'
      ctx.fillRect(wx, wy, shop.w * 0.13, H * 0.30)
      ctx.fillStyle = 'rgb(92,122,118)'
      ctx.fillRect(wx - shop.w * 0.028, wy, shop.w * 0.028, H * 0.30)
      ctx.fillRect(wx + shop.w * 0.13, wy, shop.w * 0.028, H * 0.30)
    }
  }
  // next door on either side, on a wide screen
  if (!L.tall) {
    for (const [x0, ww, salt] of [[0, bx, 401], [bx + bw, w - bx - bw, 402]]) {
      ctx.fillStyle = 'rgb(104,80,112)'
      ctx.fillRect(x0, h * 0.20, ww, floor - h * 0.20)
      for (let i = 0; i < 12; i++) {
        ctx.fillStyle = seededAt(i, salt) < 0.5 ? 'rgba(255,208,134,0.9)' : 'rgb(82,64,96)'
        ctx.fillRect(x0 + ww * (0.14 + (i % 3) * 0.28), h * (0.26 + Math.floor(i / 3) * 0.13), ww * 0.16, h * 0.065)
      }
    }
  }

  // --- inside: warm, tiled, a shelf of glasses ---
  const { x: sx, w: sw, top } = shop
  const room = ctx.createLinearGradient(0, top, 0, floor)
  room.addColorStop(0, 'rgb(255,222,158)'); room.addColorStop(1, 'rgb(232,150,92)')
  ctx.fillStyle = room
  ctx.fillRect(sx, top, sw, floor - top)
  ctx.fillStyle = 'rgba(196,112,66,0.22)'
  for (let i = 1; i < 14; i++) ctx.fillRect(sx + sw * i / 14, top, 1.2, floor - top)
  for (let i = 1; i < 9; i++) ctx.fillRect(sx, top + (floor - top) * i / 9, sw, 1.2)
  for (const k of [0.30, 0.50]) {
    const sy = top + H * k
    ctx.fillStyle = 'rgb(134,84,58)'
    ctx.fillRect(sx + sw * 0.05, sy, sw * 0.90, H * 0.018)
    for (let i = 0; i < 15; i++) {
      const jx = sx + sw * (0.075 + i * 0.060)
      if (i % 3 === 1) coldCoffee(ctx, jx, sy, H * 0.10)
      else {
        ctx.fillStyle = ['rgb(196,76,66)', 'rgb(92,138,128)', 'rgb(246,236,214)'][i % 3 ? 1 : (i / 3) % 2 ? 0 : 2]
        ctx.fillRect(jx - H * 0.022, sy - H * 0.085, H * 0.044, H * 0.085)
        ctx.fillStyle = 'rgb(112,70,56)'
        ctx.fillRect(jx - H * 0.024, sy - H * 0.10, H * 0.048, H * 0.018)
      }
    }
  }
  // the one who makes them, behind the counter
  const cy = floor - H * 0.40
  const px = L.tall ? w * 0.915 : sx + sw * 0.13
  drawPerson(ctx, { x: px, y: floor - H * 0.46, h: H * 0.94, look: CAST.dada, dir: L.tall ? -1 : 1, pose: 'stand', clock: ck, smile: 1 })
  ctx.fillStyle = 'rgb(150,70,60)'
  ctx.fillRect(sx, cy, sw, floor - cy)
  ctx.fillStyle = 'rgb(176,90,72)'
  for (let i = 0; i < 9; i++) ctx.fillRect(sx + sw * (i + 0.12) / 9, cy + H * 0.08, sw * 0.76 / 9, H * 0.26)
  ctx.fillStyle = 'rgb(246,232,208)'
  ctx.fillRect(sx - H * 0.02, cy - H * 0.03, sw + H * 0.04, H * 0.045)

  // --- the awning, the sign, a string of lights ---
  const n = 14
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = i % 2 ? 'rgb(250,240,222)' : 'rgb(206,62,66)'
    const ax = sx - H * 0.05 + (sw + H * 0.10) * i / n
    const aw = (sw + H * 0.10) / n
    ctx.beginPath(); ctx.moveTo(ax, top - H * 0.01); ctx.lineTo(ax + aw + 0.6, top - H * 0.01)
    ctx.lineTo(ax + aw + 0.6, top + H * 0.10); ctx.arc(ax + aw / 2, top + H * 0.10, aw / 2, 0, Math.PI); ctx.closePath(); ctx.fill()
  }
  const sh = H * 0.25
  const sy = top - sh
  ctx.fillStyle = 'rgb(82,26,40)'
  ctx.fillRect(sx - H * 0.05, sy, sw + H * 0.10, sh)
  ctx.strokeStyle = 'rgb(255,204,112)'
  ctx.lineWidth = H * 0.012
  ctx.strokeRect(sx - H * 0.03, sy + H * 0.02, sw + H * 0.06, sh - H * 0.04)
  ctx.save()
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.shadowColor = 'rgba(255,170,70,0.9)'
  ctx.shadowBlur = H * 0.05
  ctx.fillStyle = 'rgb(255,240,206)'
  ctx.font = `${Math.round(sh * 0.62)}px 'EB Garamond', Georgia, serif`
  ctx.fillText('NEHA CAFE', sx + sw / 2, sy + sh * 0.53)
  ctx.restore()
  for (let i = 0; i <= 26; i++) {
    const k = i / 26
    const on = 0.55 + 0.45 * Math.sin(ck * 3 + i * 1.8)
    ctx.fillStyle = [`rgba(255,120,110,${on})`, `rgba(255,226,120,${on})`, `rgba(130,232,190,${on})`][i % 3]
    ctx.beginPath(); ctx.arc(sx - H * 0.05 + (sw + H * 0.10) * k, sy - H * 0.02 + H * 0.05 * Math.abs(Math.sin(k * Math.PI * 4)), H * 0.011, 0, Math.PI * 2); ctx.fill()
  }

  // --- the pavement ---
  const ground = ctx.createLinearGradient(0, floor, 0, h)
  ground.addColorStop(0, 'rgb(142,104,106)'); ground.addColorStop(1, 'rgb(72,60,84)')
  ctx.fillStyle = ground
  ctx.fillRect(0, floor - H * 0.01, w, h - floor + H * 0.02)
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const spill = ctx.createLinearGradient(0, floor, 0, floor + H * 0.4)
  spill.addColorStop(0, 'rgba(255,170,90,0.34)'); spill.addColorStop(1, 'rgba(255,160,80,0)')
  ctx.fillStyle = spill
  ctx.beginPath(); ctx.moveTo(sx, floor); ctx.lineTo(sx + sw, floor); ctx.lineTo(sx + sw + H * 0.35, floor + H * 0.4); ctx.lineTo(sx - H * 0.35, floor + H * 0.4); ctx.closePath(); ctx.fill()
  ctx.restore()

  // --- both scooters, resting ---
  const light = [1.02, 0.90, 0.80]
  if (!L.tall) {
    machine(ctx, { x: w * 0.885, ground: floor + H * 0.03, H: H * 0.88, ck: 0.3, light, round: false, body: [214, 76, 70], trim: [246, 236, 224], riders: [], parked: true })
    machine(ctx, { x: w * 0.055, ground: floor + H * 0.05, H: H * 0.92, ck: 0.8, light, round: true, body: [112, 196, 188], trim: [248, 242, 226], riders: [], parked: true })
  }

  // --- the three of them ---
  const cheers = between(q, 0.62, 0.76)
  const feet = floor + H * 0.045
  L.spots.forEach((x, i) => {
    const id = ['boy', 'asha', 'veer'][i]
    const k = [1, 0.94, 0.97][i]
    const sip = Math.max(between(q, 0.34 + i * 0.05, 0.50 + i * 0.03), between(q, 0.80 + i * 0.03, 1.2))
    ctx.fillStyle = 'rgba(40,16,30,0.30)'
    ctx.beginPath(); ctx.ellipse(x, feet, H * 0.17, H * 0.022, 0, 0, Math.PI * 2); ctx.fill()
    drawPerson(ctx, {
      x, y: feet - H * k * 0.465, h: H * k, dir: i ? -1 : 1, pose: 'stand', look: CAST[id], light, clock: ck + i * 2.1,
      drink: q > 0.16, sip: sip * (1 - cheers), cheers, smile: 1
    })
  })
  // glasses meeting
  if (cheers > 0.6) {
    const gx = (L.spots[0] + L.spots[1]) / 2
    const gy = feet - H * 0.92
    ctx.strokeStyle = `rgba(255,250,214,${cheers})`
    ctx.lineWidth = H * 0.008
    ctx.lineCap = 'round'
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI * (0.08 + 0.84 * i / 6)
      ctx.beginPath(); ctx.moveTo(gx + Math.cos(a) * H * 0.05, gy + Math.sin(a) * H * 0.05); ctx.lineTo(gx + Math.cos(a) * H * 0.10, gy + Math.sin(a) * H * 0.10); ctx.stroke()
    }
  }

  const say = (a, b, i, line) => {
    const on = between(q, a, b)
    if (on > 0) bubble(ctx, w, h, L.spots[i], feet - H * 1.12, H, line, on)
  }
  say(0.12, 0.40, 1, 'Bhaiya, teen cold coffee! 🥤')
  say(0.60, 0.80, 1, 'Cheers! 🎉')
}
