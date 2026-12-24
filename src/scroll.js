// Scroll is the film's transport. Deliberately sampled once per frame inside
// the rAF loop -- never from a scroll listener, which fires at a rate the
// renderer cannot use and jank is an anti-goal.
import { clamp01 } from './core/ease.js'

// A film has a running time. Tying t directly to the scrollbar means one flick
// of a thumb plays the whole hour in a second, which is what a scrolling
// background does, not what a film does. So the scrollbar sets the TARGET and
// the film advances toward it at its own pace: a fling still plays out.
// Measured in SECONDS, not frames. Pacing per frame makes the running time a
// function of the device's frame rate: the same film takes 115s at 60fps and
// nearly four minutes at 30, which is exactly the phone it has to work on.
const MIN_RUNTIME_S = 110
const MAX_FORWARD_PER_S = 1 / MIN_RUNTIME_S     // the film's top speed
const MAX_BACK_PER_S = MAX_FORWARD_PER_S * 5    // rewinding may be quicker
const EASE_PER_S = 6                            // softens starts and stops
const MAX_DT = 0.1                              // a dropped frame is not a seek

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
  let prevNow = null

  doc.documentElement.style.overflow = 'hidden'
  doc.body.style.overflow = 'hidden'

  const rawNow = () => {
    const max = doc.documentElement.scrollHeight - win.innerHeight
    return max <= 0 ? 0 : clamp01(win.scrollY / max)
  }

  return {
    get locked () { return locked },

    read (nowSeconds) {
      const now = nowSeconds ?? (typeof performance !== 'undefined' ? performance.now() / 1000 : Date.now() / 1000)
      const dt = prevNow === null ? 1 / 60 : Math.min(MAX_DT, Math.max(0, now - prevNow))
      prevNow = now
      if (locked) return { t: 0, raw: 0, jump: 0, rawJump: 0 }
      const raw = rawNow()
      const rawJump = Math.abs(raw - prevRaw)
      prevRaw = raw
      const before = smoothed

      // move toward the scroll target, but never faster than the film runs
      const gap = raw - smoothed
      const eased = gap * (1 - Math.exp(-EASE_PER_S * dt))
      const maxStep = (eased > 0 ? MAX_FORWARD_PER_S : MAX_BACK_PER_S) * dt
      const capped = eased > 0 ? Math.min(eased, maxStep) : Math.max(eased, -maxStep)
      smoothed += capped
      if (Math.abs(gap) < MAX_FORWARD_PER_S * dt * 0.5) smoothed = raw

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
