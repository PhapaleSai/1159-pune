// Scroll is the film's transport. Deliberately sampled once per frame inside
// the rAF loop -- never from a scroll listener, which fires at a rate the
// renderer cannot use and jank is an anti-goal.
import { clamp01 } from './core/ease.js'

const SMOOTHING = 0.12          // per frame; settles in well under a second
export const HEIGHT_VH = 600    // ~100s at a steady scroll -- under two minutes

export function createScroll ({ win = window, smoothing = SMOOTHING } = {}) {
  const doc = win.document

  // A refresh can restore a mid-page scroll position. The viewer must still
  // meet the title card and start the film at 23:00, not drop into the middle
  // of it, so we take the position back before the first frame.
  if (win.history) win.history.scrollRestoration = 'manual'
  win.scrollTo(0, 0)

  let locked = true
  let smoothed = 0
  let prevRaw = 0

  doc.documentElement.style.overflow = 'hidden'
  doc.body.style.overflow = 'hidden'

  const rawNow = () => {
    const max = doc.documentElement.scrollHeight - win.innerHeight
    return max <= 0 ? 0 : clamp01(win.scrollY / max)
  }

  return {
    get locked () { return locked },

    read () {
      if (locked) return { t: 0, raw: 0, jump: 0 }
      const raw = rawNow()
      const jump = Math.abs(raw - prevRaw)
      prevRaw = raw
      smoothed += (raw - smoothed) * smoothing
      if (Math.abs(raw - smoothed) < 0.0004) smoothed = raw
      return { t: clamp01(smoothed), raw, jump }
    },

    release () {
      locked = false
      doc.documentElement.style.overflow = ''
      doc.body.style.overflow = ''
    }
  }
}
