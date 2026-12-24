/**
 * The projector.
 *
 * The film used to be driven by the scrollbar, which made it a web page you
 * drag through. It is now driven by time and by you: each shot plays itself,
 * and at the end of a scene the film stops and waits until you tap. That is
 * the difference between scrubbing a timeline and watching something.
 *
 * It still reports a single global position `s`, so every layer that was
 * written against the scroll keeps working untouched.
 */
import { SHOTS } from './film.js'
import { clamp01 } from './core/ease.js'

export function createProjector ({ shots = SHOTS } = {}) {
  let i = 0
  let q = 0            // 0..1 within the current shot
  let waiting = false  // held at a scene break, wanting a tap
  let started = false
  let held = 0         // seconds spent waiting, for the prompt to fade in

  const position = () => {
    const sh = shots[i]
    return sh.at + (sh.until - sh.at) * clamp01(q)
  }

  return {
    get s () { return position() },
    get shot () { return i },
    get waiting () { return waiting },
    get heldFor () { return held },
    get done () { return i >= shots.length - 1 && q >= 1 },
    get started () { return started },

    start () { started = true },

    /** Advance by real elapsed time. Returns the new global position. */
    update (dt) {
      if (!started || waiting) {
        if (waiting) held += Math.max(0, dt)
        return position()
      }
      const sh = shots[i]
      q += Math.max(0, Math.min(0.25, dt)) / sh.secs
      if (q >= 1) {
        if (sh.endsScene || i === shots.length - 1) {
          q = 1
          waiting = true
          held = 0
        } else {
          i++
          q = 0
        }
      }
      return position()
    },

    /** A tap. Only does anything while the film is actually waiting. */
    advance () {
      if (!waiting) return false
      if (i >= shots.length - 1) return false
      waiting = false
      held = 0
      i++
      q = 0
      return true
    }
  }
}
