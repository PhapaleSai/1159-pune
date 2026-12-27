/**
 * Words that belong to a scene: what somebody says, and the big clock in the
 * corner. Emoji only where one says it faster than the sentence would.
 */
import { barHeight } from './frame.js'
import { nightAt, cafeAt, paniAt, doorAt, MASALA } from '../timeline.js'

const clamp01 = (x) => Math.max(0, Math.min(1, x))

/** "4:30 PM", to the nearest ten minutes. Runs past midnight. */
export function timeLabel (hour) {
  const m = Math.round((hour * 60) / 10) * 10
  const hh = Math.floor(m / 60) % 24
  return `${((hh + 11) % 12) + 1}:${String(m % 60).padStart(2, '0')} ${hh < 12 ? 'AM' : 'PM'}`
}

const CODA_LINES = {
  hill: ['12:05 AM', 'Happy New Year! Nobody is sleepy 🎉'],
  fcroad: ['12:15 AM', 'FC Road, full of Pune 🎉'],
  tea: ['12:30 AM', 'Irani Chai Amruttulya ☕'],
  drop: ['12:45 AM', 'Dropped home, safe and sound'],
  scold: ['12:50 AM', "Sai's Mom was awake. Of course 😬"],
  tv: ['1:00 AM', 'Taarak Mehta Ka Ooltah Chashmah'],
  room: ['1:30 AM', 'Safe in his room 🙏'],
  comedy: ['1:45 AM', 'Anubhav Singh Bassi 🎤😂'],
  sleep: ['2:15 AM', 'Good night, 2027 😴']
}

/** What the corner says at a moment, or null. */
export function captionAt (env) {
  const { s } = env
  if (env.coda) {
    const [time, line] = CODA_LINES[env.coda.scene]
    return { time, line, a: clamp01(env.coda.q / 0.06) }
  }
  if (doorAt(s) > 0) return { time: '8:10 PM', line: "Sai's Mom opens the door 🚪", a: clamp01(doorAt(s) / 0.10) }
  if (env.workday) {
    const a = (1 - clamp01((env.shutdown - 0.05) / 0.2)) * clamp01(env.work / 0.03)
    return a > 0 ? { time: timeLabel(10 + env.work * 10), line: 'Working from home 💻', a } : null
  }
  if (env.room && !env.morning) {
    const n = nightAt(s)
    // not over the close shot of the television, which has its own words
    const a = clamp01((s - 0.014) / 0.006) * (s > 0.043 && s < 0.082 ? 0 : 1)
    return a > 0 ? { time: timeLabel(n.hour), line: n.asleep ? 'Okay. Now, sleep 😴' : n.off || n.yawn > 0 ? 'Just one more scene, he said' : 'Watching Avengers: Doomsday 🍿', a } : null
  }
  if (cafeAt(s) > 0) return { time: timeLabel(21.5 + cafeAt(s) * 0.8), line: 'Then cold coffee at Neha Cafe 🥤', a: clamp01(cafeAt(s) / 0.15) }
  if (paniAt(s) > 0) return { time: timeLabel(21 + paniAt(s) * 0.4), line: s < MASALA[0] ? 'First stop: panipuri 😋' : 'Then, 2 plate masala puri 😋', a: clamp01(paniAt(s) / 0.15) }
  return null
}

export function drawCaption (ctx, env) {
  const c = captionAt(env)
  if (!c) return
  ctx._layer?.('caption')
  const { w, h } = env
  const fs = Math.round(Math.min(w * 0.115, h * 0.095))
  const x = w * 0.05
  const y = h - barHeight(w, h) - fs * 0.95
  ctx.save()
  ctx.globalAlpha = c.a
  ctx.textAlign = 'left'
  ctx.textBaseline = 'alphabetic'
  ctx.shadowColor = 'rgba(0,0,0,0.85)'
  ctx.shadowBlur = fs * 0.35
  ctx.fillStyle = 'rgba(255,250,238,0.98)'
  ctx.font = `${fs}px 'EB Garamond', Georgia, serif`
  ctx.fillText(c.time, x, y)
  ctx.font = `${Math.round(fs * 0.42)}px 'EB Garamond', Georgia, serif`
  ctx.fillText(c.line, x, y + fs * 0.54)
  ctx.restore()
}

/** Somebody speaking. The tail points at (x, y). */
/** What somebody is feeling, as one big emoji bobbing beside their head. */
export function mood (ctx, x, y, size, emoji, a, ck = 0) {
  if (!(a > 0)) return
  ctx.save()
  ctx.globalAlpha = Math.min(1, a)
  ctx.translate(x, y + Math.sin(ck * 3) * size * 0.06)
  ctx.rotate(Math.sin(ck * 5) * 0.10)
  ctx.font = `${Math.round(size * (0.6 + 0.4 * Math.min(1, a)))}px 'EB Garamond', Georgia, serif`
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillStyle = 'rgb(44,34,40)'
  ctx.fillText(emoji, 0, 0)
  ctx.restore()
}

/** Who this is, on a small dark label. Centred on (x, y), kept inside the picture. */
export function nameTag (ctx, w, x, y, H, name, a) {
  if (!(a > 0)) return
  const fs = Math.max(14, H * 0.060)
  ctx.save()
  ctx.globalAlpha = Math.min(1, a)
  ctx.font = `bold ${Math.round(fs)}px 'EB Garamond', Georgia, serif`
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  const half = ctx.measureText(name).width / 2 + fs * 0.55
  const cx = Math.max(half + 4, Math.min(w - half - 4, x))
  ctx.fillStyle = 'rgba(48,20,44,0.88)'
  ctx.beginPath(); ctx.arc(cx - half + fs * 0.72, y, fs * 0.72, Math.PI / 2, Math.PI * 1.5); ctx.arc(cx + half - fs * 0.72, y, fs * 0.72, -Math.PI / 2, Math.PI / 2); ctx.closePath(); ctx.fill()
  ctx.fillStyle = 'rgb(255,222,120)'
  ctx.fillText(name, cx, y)
  ctx.restore()
}

export function bubble (ctx, w, h, x, y, H, line, a) {
  const fs = Math.round(Math.max(17, H * 0.062))
  ctx.save()
  ctx.globalAlpha = a
  ctx.font = `${fs}px 'EB Garamond', Georgia, serif`
  const tw = ctx.measureText(line).width + fs * 1.5
  const bh = fs * 2
  const bx = Math.max(w * 0.03, Math.min(w * 0.97 - tw, x - tw * 0.5))
  const by = Math.max(h * 0.05, y - bh)
  ctx.fillStyle = 'rgba(255,253,246,0.97)'
  ctx.beginPath()
  ctx.moveTo(bx + bh / 2, by); ctx.lineTo(bx + tw - bh / 2, by)
  ctx.arc(bx + tw - bh / 2, by + bh / 2, bh / 2, -Math.PI / 2, Math.PI / 2)
  ctx.lineTo(x + fs * 0.6, by + bh); ctx.lineTo(x, by + bh + fs * 0.7); ctx.lineTo(x - fs * 0.3, by + bh)
  ctx.lineTo(bx + bh / 2, by + bh)
  ctx.arc(bx + bh / 2, by + bh / 2, bh / 2, Math.PI / 2, -Math.PI / 2)
  ctx.closePath(); ctx.fill()
  ctx.fillStyle = 'rgb(44,34,40)'
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText(line, bx + tw / 2, by + bh / 2)
  ctx.restore()
}
