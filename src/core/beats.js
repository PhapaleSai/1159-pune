// The film's structure. Beat boundaries come verbatim from the spec's scroll map.
import { clamp01, lerp } from './ease.js'

export const BEATS = [
  { t0: 0.00, t1: 0.14, name: 'arrival' },   // 23:00  dark room, mostly reflection
  { t0: 0.14, t1: 0.28, name: 'lighting' },  // 23:20  windows wake, haze begins
  { t0: 0.28, t1: 0.52, name: 'neighbour' }, // 23:30-23:45  the middle act
  { t0: 0.52, t1: 0.68, name: 'quiet' },     // 23:50  deepest quiet, haze thickest
  { t0: 0.68, t1: 0.86, name: 'breath' },    // 23:59  held breath
  { t0: 0.86, t1: 0.92, name: 'countdown' }, // last ten seconds
  { t0: 0.92, t1: 1.00, name: 'midnight' }   // 00:00
]

export function beatAt (t) {
  const x = clamp01(t)
  for (let i = 0; i < BEATS.length; i++) {
    const b = BEATS[i]
    if (x < b.t1 || i === BEATS.length - 1) {
      return { index: i, name: b.name, local: clamp01((x - b.t0) / (b.t1 - b.t0)) }
    }
  }
}

// (scroll position, minutes elapsed since 23:00). Piecewise-linear and strictly
// increasing, so the clock can never tick backwards. Minutes run quickly early
// and crawl through the held-breath beat, which is what the hour feels like.
const ANCHORS = [
  [0.00, 0], [0.14, 20], [0.28, 30], [0.52, 45],
  [0.68, 50], [0.86, 59], [0.92, 59 + 50 / 60], [1.00, 60]
]

/** Minutes elapsed since 23:00, as a float. */
function minutesAt (t) {
  const x = clamp01(t)
  for (let i = 1; i < ANCHORS.length; i++) {
    const [tA, mA] = ANCHORS[i - 1]
    const [tB, mB] = ANCHORS[i]
    if (x <= tB) return lerp(mA, mB, (x - tA) / (tB - tA))
  }
  return 60
}

export function clockAt (t) {
  const total = minutesAt(t)
  const m = Math.floor(total)
  const s = Math.floor((total - m) * 60)
  return m >= 60 ? { h: 0, m: 0, s: 0 } : { h: 23, m, s }
}

export function formatClock (t) {
  const { h, m } = clockAt(t)
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}
