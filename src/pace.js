/**
 * Keeps the film smooth on a phone that is finding it hard: if frames keep
 * coming late, draw fewer pixels. One step at a time, and never back up, so
 * the picture does not flicker between two sharpnesses.
 */
const STEPS = [2, 1.5, 1.25]
const LATE_S = 1 / 27          // slower than a battery saver's 30 a second
const WINDOW = 90

export function createPace () {
  let step = 0
  let sum = 0
  let n = 0
  return {
    /** Tell it how long the last frame took; it says how sharp to be. */
    frame (dt) {
      if (dt > 0.25) { sum = 0; n = 0; return STEPS[step] }      // they were in another app
      sum += dt
      if (++n >= WINDOW) {
        if (sum / n > LATE_S && step < STEPS.length - 1) step++
        sum = 0
        n = 0
      }
      return STEPS[step]
    }
  }
}
