// Text is DOM, not canvas: crisp, selectable, and readable by a screen reader.
// The whole film has exactly two text moments -- the clock, and the line.
import { formatClock, BEATS } from './core/beats.js'
import { range, clamp01 } from './core/ease.js'
import { filmT, prologueAt, finaleAt, clockLabel } from './timeline.js'

/** What the sparks spell out. */
export const GREETING = 'Wishing you a very\nHappy New Year\nto you and your family'

export const FINAL_LINE = 'Wishing you a very Happy New Year to you and your family.'
export const FINAL_YEAR = '2027'

const CD_START = 0.86
const CD_END = 0.92

/** 10 down to 1 across the countdown beat, then nothing. */
export function countdownAt (t) {
  if (t < CD_START || t >= CD_END) return null
  const n = 10 - Math.floor(range(t, CD_START, CD_END) * 10)
  return Math.min(10, Math.max(1, n))
}

// One plain sentence per beat, for anyone who cannot see the canvas. Deliberately
// describes what is outside the window and nothing else -- no names, no show.
export const BEAT_DESCRIPTIONS = {
  arrival: 'Eleven at night in Pune. A dark room, and a window you can mostly see yourself in. A few lights are on across the street, and two hills sit on the horizon.',
  lighting: 'More windows come on, some tube-light white, some bulb-yellow. A winter haze begins to settle and the farther hill softens into it.',
  neighbour: 'Across the street a television comes on, and someone settles in front of it, a little too close. A firework on their parapet refuses to light, then goes off all at once.',
  quiet: 'The street below glows sodium-yellow. Diwali string lights are still up on one parapet. Somewhere far off, the first crackers.',
  breath: 'Every window is lit now, every light soft with mist. Only the temple light on the near hill is still sharp.',
  countdown: 'The last ten seconds of the year, counting down across the glass.',
  midnight: `Midnight. Crackers fill the sky over the rooftops and a waning half moon comes up in the east. ${FINAL_LINE} ${FINAL_YEAR}.`
}

/**
 * Title cards. A film puts words on black and holds them; it does not
 * float them over the picture.
 * Each: [start, end, line] in global scroll position.
 */
export const CARDS = [
  [0.000, 0.026, '30 December'],
  [0.205, 0.224, '31 December. Morning.'],
  [0.440, 0.459, 'Pune. The last night of the year.'],
  [0.935, 0.950, 'Midnight']
]

export function cardAt (s) {
  for (const [a, b, line] of CARDS) {
    if (s < a || s > b) continue
    const q = (s - a) / (b - a)
    // in, hold, out
    const alpha = Math.min(1, q / 0.22, (1 - q) / 0.22)
    if (alpha > 0) return { line, alpha }
  }
  return null
}

export function createTextLayer (root) {
  root.innerHTML = `
    <p class="clock" aria-hidden="true"></p>
    <p class="countdown" aria-hidden="true"></p>
    <p class="touch-hint" aria-hidden="true">touch it</p>
    <div class="final-wrap" aria-hidden="true">
      <p class="year"></p>
    </div>
    <div class="sr-film"></div>
  `
  const clock = root.querySelector('.clock')
  const countdown = root.querySelector('.countdown')
  const finalWrap = root.querySelector('.final-wrap')
  const year = root.querySelector('.year')
  const touchHint = root.querySelector('.touch-hint')
  const sr = root.querySelector('.sr-film')

  year.textContent = FINAL_YEAR

  // The whole film in words, present from the first frame regardless of scroll.
  sr.textContent = BEATS.map(b => BEAT_DESCRIPTIONS[b.name]).join(' ')

  return {
    /** `s` is the whole scroll; `burst` is the finale's assemble progress. */
    update (s, burstProgress = 0, waiting = false) {
      const t = filmT(s)

      // no clock during the prologue: it is not that night yet
      // On the morning of the 31st it reads half past nine and creeps on
      // through the programme; the rest of the film it counts to midnight.
      clock.textContent = clockLabel(s)
      clock.style.opacity = String(prologueAt(s) > 0.2 ? 0 : 0.72)

      const n = countdownAt(t)
      countdown.textContent = n === null ? '' : String(n)
      countdown.style.opacity = n === null ? '0' : '1'

      // The message is written in the sparks, not set in a typeface -- so the
      // only DOM text at the end is the year, and the line itself lives in
      // .sr-film for anyone who cannot see the canvas.
      const prompt = waiting && burstProgress === 0
      touchHint.style.opacity = prompt ? '1' : '0'
      touchHint.classList.toggle('touch-hint--on', prompt)

      const reveal = clamp01((burstProgress - 0.72) / 0.28)
      finalWrap.style.opacity = String(reveal)
      // translate BOTH axes: setting only Y here wipes the CSS translateX(-50%)
      // that centres the block, and the year slides off the right edge.
      finalWrap.style.transform = `translate(-50%, ${(1 - reveal) * 14}px)`
      void finaleAt
    }
  }
}
