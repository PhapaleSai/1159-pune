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
import { SHOTS, holdPointOf } from './film.js'
import { clamp01 } from './core/ease.js'

/** From the tap to the cut, in seconds. */
const RELEASE_S = 1.1

export function createProjector ({ shots = SHOTS } = {}) {
  let i = 0
  let q = 0            // 0..1 within the current shot
  let waiting = false  // held at a scene break, wanting a tap
  let started = false
  let released = false // the tap has come; the end of the shot may run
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
      const step = Math.max(0, Math.min(0.25, dt))
      const stop = sh.endsScene ? (holdPointOf(i, shots) - sh.at) / (sh.until - sh.at) : 1
      // `secs` is the time to the stop; what is left after the tap is only
      // the fog rolling in, and it takes about a second.
      const left = Math.max(1 - stop, 1e-6)
      q += released ? step * left / Math.min(RELEASE_S, left * sh.secs * 4) + 1e-9 : step * stop / sh.secs
      if (sh.endsScene && !released && q >= stop) {
        q = stop
        waiting = true
        held = 0
      } else if (q >= 1) {
        if (i === shots.length - 1) {
          q = 1
          waiting = true
          held = 0
        } else {
          i++
          q = 0
          released = false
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
      released = true
      return true
    }
  }
}
