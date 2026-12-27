/**
 * The top of Taljai, and the three of them on it, with all of Pune below.
 * Also the evening fog that drifts between them and the city.
 */
import { bubble } from './words.js'
import { range, clamp01 } from '../core/ease.js'
import { seededAt } from '../core/rand.js'
import { drawPersonBack, CAST } from './people.js'

/**
 * Where everybody is. The spark has to arrive at his hand, so his hand is
 * worked out here, once, and the spark asks.
 */
export function hillLayout (w, h) {
  const H = Math.min(h * 0.36, w * 0.46)
  const brow = h * 0.845
  const boy = { x: w * 0.42, y: brow - H * 0.455 }
  return {
    H,
    brow,
    boy,
    vishal: { x: boy.x - H * 0.48, y: brow - H * 0.02 },
    gunesh: { x: boy.x + H * 0.62, y: brow - H * 0.02 },
    hand: { x: boy.x + H * 0.175, y: boy.y - H * 0.352 }
  }
}

/** Fog lies over the city through the evening and thins towards midnight. */
export function fogAt (t, s = 0) {
  const evening = 0.18 + 0.30 * range(t, 0.1, 0.55)
  const pass = 0.45 * (1 - Math.abs(s - 0.640) / 0.050)
  return clamp01(evening + Math.max(0, pass)) * (1 - 0.45 * range(t, 0.90, 1.0))
}

export function drawFog (ctx, env) {
  ctx._layer?.('fog')
  const { w, h, p, s, t } = env
  const amount = fogAt(t, s)
  const ck = env.reduced ? 0 : (env.clock || 0)
  const c = p.haze ? p.haze.slice(0, 3).join(',') : '150,150,175'
  for (let i = 0; i < 3; i++) {
    const y = h * (0.58 + i * 0.09)
    const cx = w * (0.5 + 0.3 * Math.sin(ck * (0.05 + i * 0.02) + i * 2))
    ctx.save()
    ctx.translate(cx, y)
    ctx.scale(w / h * 1.1, 0.16)
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, h * 0.62)
    g.addColorStop(0, `rgba(${c},${0.26 * amount})`)
    g.addColorStop(1, `rgba(${c},0)`)
    ctx.fillStyle = g
    ctx.fillRect(-h, -h, h * 2, h * 2)
    ctx.restore()
  }
}

export function drawHilltop (ctx, env) {
  if (!env.hill) return
  ctx._layer?.('hilltop')
  const { w, h } = env
  const ck = env.reduced ? 0 : (env.clock || 0)
  const L = hillLayout(w, h)
  const { H, brow } = L
  const fin = env.finaleState
  const drift = fin && env.finale > 0 ? fin.ember.drift : 0
  // The spark is touched, or it has just struck twelve: arms in the air.
  const cheer = fin?.burst ? clamp01(fin.progress * 4) * (1 - clamp01((env.coda?.q || 0) * 7)) : Math.min(clamp01((env.s - 0.915) / 0.006), clamp01((0.940 - env.s) / 0.006))
  const reach = env.coda ? 0 : clamp01((drift - 0.55) / 0.4) * (1 - cheer)

  // A glow off the city behind them, so three dark figures have something
  // bright to be dark against.
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const g = ctx.createRadialGradient(L.boy.x, brow, 0, L.boy.x, brow, H * 1.7)
  g.addColorStop(0, 'rgba(255,170,96,0.34)')
  g.addColorStop(0.5, 'rgba(236,130,96,0.13)')
  g.addColorStop(1, 'rgba(200,110,110,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  ctx.restore()

  const hour = fin?.burst ? 1 : 0
  const light = [0.80 + hour * 0.22, 0.70 + hour * 0.14, 0.78]
  const common = { light, rim: 1 }
  drawPersonBack(ctx, { ...common, ...L.vishal, h: H * CAST.vishal.size, look: CAST.vishal, seated: true, raise: cheer, clock: ck + 2.4 })
  drawPersonBack(ctx, { ...common, ...L.gunesh, h: H * CAST.gunesh.size, look: CAST.gunesh, seated: true, raise: cheer, clock: ck + 5.1 })
  drawPersonBack(ctx, { ...common, ...L.boy, h: H, look: CAST.sai, raise: cheer, reach, clock: ck })
  if (env.coda) {                        // five past twelve
    const q = env.coda.q
    const say = (a, b, p, up, line) => { const on = Math.min(clamp01((q - a) / 0.05), clamp01((b - q) / 0.05)); if (on > 0) bubble(ctx, env.w, env.h, p.x, p.y - H * up, H, line, on) }
    say(0.10, 0.48, L.boy, 0.56, 'Arre, 12:05 ho gaye! 😳')
    say(0.52, 0.92, L.gunesh, 0.50, 'Chalo, Pune ka ek round maarte hai! 🛵')
  }

  // --- the brow, in front of their feet ---
  const ground = ctx.createLinearGradient(0, brow, 0, h)
  ground.addColorStop(0, 'rgb(74,60,70)')
  ground.addColorStop(1, 'rgb(38,34,52)')
  ctx.fillStyle = ground
  ctx.beginPath()
  ctx.moveTo(-w * 0.05, h * 1.02)
  for (let i = 0; i <= 24; i++) {
    const k = i / 24
    ctx.lineTo(-w * 0.05 + w * 1.1 * k, brow + h * (0.012 + 0.030 * Math.pow(Math.abs(k - 0.45) * 2, 2) + 0.006 * Math.sin(i * 2.17)))
  }
  ctx.lineTo(w * 1.05, h * 1.02)
  ctx.closePath(); ctx.fill()
  // grass along it, moving, catching the city
  ctx.lineCap = 'round'
  for (let i = 0; i < 110; i++) {
    const k = seededAt(i, 71)
    const x = w * k
    const y = brow + h * (0.018 + 0.030 * Math.pow(Math.abs(k - 0.45) * 2, 2)) + seededAt(i, 72) * h * 0.02
    const len = H * (0.05 + seededAt(i, 73) * 0.07)
    const lean = Math.sin(ck * 1.3 + k * 9) * len * 0.25 + (seededAt(i, 74) - 0.5) * len * 0.5
    ctx.strokeStyle = i % 3 ? 'rgba(112,96,92,0.9)' : 'rgba(224,168,112,0.75)'
    ctx.lineWidth = Math.max(1, H * 0.006)
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x, y - len * 0.6, x + lean, y - len); ctx.stroke()
  }
}
