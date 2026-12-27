/** What every close look at food in this film shares: a counter, a plate, a label. */
import { seededAt } from '../core/rand.js'

const clamp01 = (x) => Math.max(0, Math.min(1, x))

/** A counter under soft lights: [far, near] colours of what is behind it, and of its top. */
export function table (ctx, w, h, ck, wall, top) {
  const bg = ctx.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, wall[0]); bg.addColorStop(0.18, wall[1]); bg.addColorStop(0.185, top[0]); bg.addColorStop(1, top[1])
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  const u = Math.min(w, h)
  for (let i = 0; i < 12; i++) { ctx.fillStyle = `rgba(255,232,160,${0.16 + 0.07 * Math.sin(ck * 2 + i)})`; ctx.beginPath(); ctx.arc(w * seededAt(i, 481), h * 0.16 * seededAt(i, 482), u * (0.02 + 0.05 * seededAt(i, 483)), 0, Math.PI * 2); ctx.fill() }
  for (let i = 0; i < 90; i++) { ctx.fillStyle = i % 3 ? 'rgba(255,255,255,0.13)' : 'rgba(20,16,24,0.16)'; ctx.fillRect(w * seededAt(i, 484), h * (0.20 + 0.80 * seededAt(i, 485)), u * 0.006, u * 0.004) }
  const shine = ctx.createLinearGradient(0, h * 0.185, 0, h * 0.42)
  shine.addColorStop(0, 'rgba(255,255,255,0.26)'); shine.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = shine
  ctx.fillRect(0, h * 0.185, w, h * 0.24)
}

/** Things land one after another: how solid, and how far above the table. */
export function popIn (k, from) {
  const a = clamp01((k - from) / 0.10)
  return { a, up: (1 - a) * (1 - a) }
}

/** A white paper plate, pressed into flutes round the rim. */
export function vessel (ctx, x, y, rx, ry, rim = 'rgb(252,252,250)', groove = 'rgb(214,218,224)', well = 'rgb(238,240,242)') {
  ctx.fillStyle = 'rgba(20,14,20,0.32)'
  ctx.beginPath(); ctx.ellipse(x + rx * 0.02, y + ry * 0.14, rx * 1.03, ry * 1.04, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = rim
  const n = 44
  ctx.beginPath()
  for (let i = 0; i <= n * 2; i++) { const a = i / n * Math.PI; const k = i % 2 ? 1 : 0.972; ctx.lineTo(x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k) }
  ctx.closePath(); ctx.fill()
  ctx.strokeStyle = groove
  ctx.lineWidth = Math.max(0.8, rx * 0.009)
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * rx * 0.83, y + Math.sin(a) * ry * 0.83); ctx.lineTo(x + Math.cos(a) * rx * 0.96, y + Math.sin(a) * ry * 0.96); ctx.stroke() }
  ctx.fillStyle = well
  ctx.beginPath(); ctx.ellipse(x, y, rx * 0.80, ry * 0.80, 0, 0, Math.PI * 2); ctx.fill()
}

/** What it is, in a yellow pill nobody can miss. Kept inside the picture. */
export function tag (ctx, w, x, y, size, str, a) {
  ctx.globalAlpha = a
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.font = `bold ${Math.round(size)}px 'EB Garamond', Georgia, serif`
  const tw = Math.min(w * 0.94, ctx.measureText(str).width + size * 1.2)
  const cx = Math.max(w * 0.02 + tw / 2, Math.min(w * 0.98 - tw / 2, x))
  ctx.fillStyle = 'rgb(255,214,84)'
  ctx.beginPath(); ctx.arc(cx - tw / 2 + size * 0.8, y, size * 0.8, Math.PI / 2, Math.PI * 1.5); ctx.arc(cx + tw / 2 - size * 0.8, y, size * 0.8, -Math.PI / 2, Math.PI / 2); ctx.closePath(); ctx.fill()
  ctx.fillStyle = 'rgb(92,30,24)'
  ctx.fillText(str, cx, y)
}
