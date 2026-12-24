// Scroll is the film's transport. Deliberately sampled once per frame inside
// the rAF loop -- never from a scroll listener, which fires at a rate the
// renderer cannot use and jank is an anti-goal.
import { clamp01 } from './core/ease.js'

// A film has a running time. Tying t directly to the scrollbar means one flick
// of a thumb plays the whole hour in a second, which is what a scrolling
// background does, not what a film does. So the scrollbar sets the TARGET and
// the film advances toward it at its own pace: a fling still plays out.
const MIN_RUNTIME_S = 115
const FPS = 60
const MAX_FORWARD = 1 / (MIN_RUNTIME_S * FPS)   // the film's top speed
const MAX_BACK = MAX_FORWARD * 4                // rewinding may be quicker
const EASE = 0.10                               // softens starts and stops

export const HEIGHT_VH = 1100

export function createScroll ({ win = window } = {}) {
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
      const rawJump = Math.abs(raw - prevRaw)
      prevRaw = raw
      const before = smoothed

      // move toward the scroll target, but never faster than the film runs
      const gap = raw - smoothed
      const eased = gap * EASE
      const capped = eased > 0
        ? Math.min(eased, MAX_FORWARD)
        : Math.max(eased, -MAX_BACK)
      smoothed += capped
      if (Math.abs(gap) < MAX_FORWARD * 0.5) smoothed = raw

      // `jump` describes the value the audio actually consumes. Reporting the
      // raw scroll delta instead means the flag is true for one frame while t
      // has barely moved, and false for every frame in which the thresholds
      // are really crossed.
      return { t: clamp01(smoothed), raw, jump: Math.abs(smoothed - before), rawJump }
    },

    release () {
      locked = false
      doc.documentElement.style.overflow = ''
      doc.body.style.overflow = ''
    }
  }
}
