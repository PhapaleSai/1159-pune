/** Quarter to one: his gate, and two friends who will not leave quietly. */
import { seededAt } from '../core/rand.js'
import { drawPerson, CAST } from './people.js'
import { machine, CHETAK } from './ride.js'
import { bubble } from './words.js'

const clamp01 = (x) => Math.max(0, Math.min(1, x))
const between = (q, a, b, e = 0.025) => Math.min(clamp01((q - a) / e), clamp01((b - q) / e))

export function homeLayout (w, h) {
  const tall = h > w
  const H = tall ? w * 0.46 : Math.min(h * 0.42, w * 0.30)
  const pave = tall ? h * 0.755 : h * 0.79
  return { tall, H, pave, road: tall ? h * 0.875 : h * 0.915, stop: w * (tall ? 0.40 : 0.36), gate: w * (tall ? 0.80 : 0.70) }
}

export function drawHome (ctx, env) {
  if (!env.drop) return
  ctx._layer?.('home')
  const { w, h } = env
  const q = env.drop
  const ck = env.reduced ? 0 : (env.clock || 0)
  const L = homeLayout(w, h)
  const { H, pave, road, tall } = L

  // --- a quiet lane, still a little pink from everybody's crackers ---
  const sky = ctx.createLinearGradient(0, 0, 0, pave)
  sky.addColorStop(0, 'rgb(40,42,98)'); sky.addColorStop(1, 'rgb(134,88,132)')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  for (let i = 0; i < 30; i++) {
    ctx.fillStyle = `rgba(255,255,255,${0.35 + 0.35 * Math.sin(ck + i)})`
    ctx.fillRect(w * seededAt(i, 451), h * 0.4 * seededAt(i, 452), 1.6, 1.6)
  }
  for (let i = 0; i < (tall ? 3 : 5); i++) {            // the neighbours, mostly asleep
    const bw = w * (tall ? 0.24 : 0.13)
    const bh = H * (0.95 + seededAt(i, 453) * 0.55)
    const bx = i * bw * 0.98 - w * 0.02
    ctx.fillStyle = i % 2 ? 'rgb(82,68,112)' : 'rgb(94,74,116)'
    ctx.fillRect(bx, pave - bh, bw, bh)
    for (let k = 0; k < 6; k++) {
      ctx.fillStyle = seededAt(i * 6 + k, 454) < 0.25 ? 'rgb(255,214,140)' : 'rgb(62,54,92)'
      ctx.fillRect(bx + bw * (0.16 + (k % 2) * 0.42), pave - bh + H * (0.12 + Math.floor(k / 2) * 0.27), bw * 0.24, H * 0.14)
    }
  }
  // --- his building ---
  const bx = w * (tall ? 0.56 : 0.555)
  const top = pave - H * (tall ? 2.0 : 1.62)
  ctx.fillStyle = 'rgb(206,164,140)'
  ctx.fillRect(bx, top, w - bx, pave - top)
  ctx.fillStyle = 'rgb(168,120,116)'
  ctx.fillRect(bx, top, w * 0.018, pave - top)
  ctx.fillRect(bx - w * 0.01, top - H * 0.04, w - bx + w * 0.02, H * 0.05)
  const cols = tall ? 2 : 4
  const cw = (w - bx) / cols
  for (let r = 0; r < (tall ? 3 : 2); r++) for (let k = 0; k < cols; k++) {
    const wx = bx + cw * (k + 0.24)
    const wy = top + H * (0.14 + r * 0.42)
    const mom = r === 0 && k === 0
    ctx.fillStyle = 'rgb(240,216,190)'
    ctx.fillRect(wx - H * 0.02, wy - H * 0.02, cw * 0.56 + H * 0.04, H * 0.26)
    ctx.fillStyle = mom ? 'rgb(255,226,150)' : 'rgb(92,82,118)'
    ctx.fillRect(wx, wy, cw * 0.56, H * 0.22)
    if (mom) {                                          // somebody is still up, watching the road
      const mx = wx + cw * 0.28
      ctx.fillStyle = 'rgb(120,50,70)'
      ctx.beginPath(); ctx.arc(mx, wy + H * 0.11, H * 0.042, 0, Math.PI * 2); ctx.fill()
      ctx.beginPath(); ctx.arc(mx + H * 0.040, wy + H * 0.085, H * 0.018, 0, Math.PI * 2); ctx.fill()
      ctx.beginPath(); ctx.ellipse(mx, wy + H * 0.22, H * 0.085, H * 0.075, 0, Math.PI, 0); ctx.fill()
    }
    ctx.fillStyle = 'rgb(150,100,104)'
    ctx.fillRect(wx - H * 0.03, wy + H * 0.24, cw * 0.56 + H * 0.06, H * 0.022)
  }
  // the entrance, and its light
  const dx = w * (tall ? 0.83 : 0.80)
  const dw = H * 0.42
  ctx.fillStyle = 'rgb(120,74,62)'
  ctx.fillRect(dx - H * 0.03, pave - H * 0.86, dw + H * 0.06, H * 0.86)
  const inside = ctx.createLinearGradient(0, pave - H * 0.8, 0, pave)
  inside.addColorStop(0, 'rgb(255,232,170)'); inside.addColorStop(1, 'rgb(236,176,116)')
  ctx.fillStyle = inside
  ctx.fillRect(dx, pave - H * 0.82, dw, H * 0.82)
  for (let i = 0; i <= 8; i++) {
    ctx.fillStyle = i % 2 ? 'rgb(255,168,40)' : 'rgb(255,210,70)'
    ctx.beginPath(); ctx.arc(dx + dw * i / 8, pave - H * (0.84 - 0.03 * Math.sin(i / 8 * Math.PI)), H * 0.020, 0, Math.PI * 2); ctx.fill()
  }
  // --- pavement, road ---
  ctx.fillStyle = 'rgb(152,126,140)'
  ctx.fillRect(0, pave - H * 0.01, w, h)
  ctx.fillStyle = 'rgb(196,170,172)'
  ctx.fillRect(0, pave + H * 0.10, w, H * 0.025)
  const tar = ctx.createLinearGradient(0, pave, 0, h)
  tar.addColorStop(0, 'rgb(84,74,104)'); tar.addColorStop(1, 'rgb(58,52,82)')
  ctx.fillStyle = tar
  ctx.fillRect(0, pave + H * 0.125, w, h)
  // a street lamp
  const lx = w * (tall ? 0.50 : 0.50)
  ctx.fillStyle = 'rgb(52,46,70)'
  ctx.fillRect(lx, pave - H * 1.40, H * 0.016, H * 1.42)
  ctx.fillRect(lx - H * 0.14, pave - H * 1.40, H * 0.15, H * 0.016)
  const g = ctx.createRadialGradient(lx - H * 0.13, pave - H * 1.37, 0, lx - H * 0.13, pave - H * 1.37, H * 0.9)
  g.addColorStop(0, 'rgba(255,238,190,0.85)'); g.addColorStop(0.08, 'rgba(255,216,140,0.40)'); g.addColorStop(1, 'rgba(255,200,120,0)')
  ctx.fillStyle = g
  ctx.fillRect(lx - H * 1.03, pave - H * 2.27, H * 1.8, H * 1.8)
  // the watchman's dog, who has seen this before
  const px = w * (tall ? 0.60 : 0.60)
  ctx.fillStyle = 'rgb(176,120,80)'
  ctx.beginPath(); ctx.ellipse(px, pave + H * 0.045, H * 0.10, H * 0.040, 0, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.arc(px - H * 0.10, pave + H * 0.040, H * 0.036, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.moveTo(px - H * 0.12, pave + H * 0.02); ctx.lineTo(px - H * 0.105, pave - H * 0.025); ctx.lineTo(px - H * 0.085, pave + H * 0.012); ctx.closePath(); ctx.fill()

  // --- them ---
  const light = [1.0, 0.90, 0.86]
  const arrive = 1 - (1 - clamp01(q / 0.18)) ** 2
  const go = clamp01((q - 0.86) / 0.14)
  const sx = -H * 0.9 + (L.stop + H * 0.9) * arrive + go * go * (w + H - L.stop)
  const off = clamp01((q - 0.20) / 0.09)
  if (off > 0) {
    const x = L.stop - H * 0.2 + (L.gate - L.stop + H * 0.2) * off
    ctx.fillStyle = 'rgba(20,10,30,0.28)'
    ctx.beginPath(); ctx.ellipse(x, pave + H * 0.05, H * 0.16, H * 0.02, 0, 0, Math.PI * 2); ctx.fill()
    const laugh = between(q, 0.68, 0.90)
    drawPerson(ctx, { x, y: pave + H * 0.05 - H * CAST.sai.size * 0.465, h: H * CAST.sai.size, dir: off < 1 ? 1 : -1, pose: off < 1 ? 'walk' : 'stand', phase: off * 1.6, look: CAST.sai, light, clock: ck, smile: 1, wave: between(q, 0.44, 0.62) + between(q, 0.84, 1.2), gape: laugh * 0.8 })
  }
  const moving = arrive < 1 || go > 0
  machine(ctx, { ...CHETAK, x: sx, ground: road, H, ck, light, riders: off > 0 ? ['gunesh', null, 'vishal'] : ['gunesh', 'sai', 'vishal'], parked: !moving, laugh: between(q, 0.64, 1) > 0.5 })

  const say = (a, b, x, y, line) => { const on = between(q, a, b); if (on > 0) bubble(ctx, w, h, x, y, H * 1.1, line, on) }
  say(0.22, 0.42, sx, road - H * 1.12, 'Utar ja hero, ghar aa gaya! 😄')
  say(0.44, 0.62, L.gate, pave - H * 1.02, 'Thank you yaar! Good night 🤗')
  say(0.64, 0.86, sx - H * 0.40, road - H * 1.12, 'Mummy jaag rahi hai... all the best! 😂')
}
