// Text is DOM, not canvas: crisp, selectable, and readable by a screen reader.
// The whole film has exactly two text moments -- the clock, and the line.
import { formatClock, BEATS } from './core/beats.js'
import { range } from './core/ease.js'
import { filmT, clockLabel, workdayAt, shutdownAt, cafeAt, paniAt, doorAt } from './timeline.js'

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

// One plain sentence per beat, for anyone who cannot see the canvas. No names.
export const BEAT_DESCRIPTIONS = {
  arrival: 'The 30th of December. He sits up in bed with popcorn, watching a superhero film, and falls asleep at about half past one.',
  lighting: 'The 31st. He wakes at nine and works from home at his desk from ten in the morning until eight at night while the sun crosses the window and sets.',
  neighbour: 'He shuts the laptop. The bell rings, his mother opens the door to two friends, and they ask him up to Taljai. All three ride through Pune on one scooter.',
  quiet: 'They stop for panipuri, which is too hot for him, share two plates of masala puri, ride on to Neha Cafe for three cold coffees, and ride on up the hill.',
  breath: 'The three of them on top of Taljai with all of Pune below: Parvati temple lit on its hill, Shaniwar Wada, the river, and the pink metro going by.',
  countdown: 'The last ten seconds of the year.',
  midnight: `Midnight. Fireworks over the city, and a spark drifts up to his hand. ${FINAL_LINE} ${FINAL_YEAR}. At five past twelve they ride down Fergusson College Road, stop at Irani Chai Amruttulya by Saras Baug for three teas, two bun maska and one plate of malai with a bun, and drop him home. His mother scolds him for being late, then gives him an ice cream and wishes him a happy new year. In his room he gives thanks, laughs at a stand-up set, and falls asleep with the popcorn bowl on his head.`
}

/**
 * Title cards. A film puts words on black and holds them; it does not
 * float them over the picture.
 * Each: [start, end, line] in global scroll position.
 */
export const CARDS = [
  [0.000, 0.026, '30 December'],
  [0.205, 0.224, '31 December. Morning.'],
  [0.440, 0.4465, 'Three friends, one scooter 🛵'],
  [0.4882, 0.4915, 'Next: cold coffee at Neha Cafe 🥤'],
  [0.533, 0.5410, 'And up to Taljai 🌃']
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
    <div class="sr-film"></div>
  `
  const clock = root.querySelector('.clock')
  const countdown = root.querySelector('.countdown')
  const sr = root.querySelector('.sr-film')

  // The whole film in words, present from the first frame regardless of scroll.
  sr.textContent = BEATS.map(b => BEAT_DESCRIPTIONS[b.name]).join(' ')

  return {
    /** `s` is the position in the whole film. */
    update (s) {
      const t = filmT(s)

      // no clock during the prologue: it is not that night yet
      // On the morning of the 31st it reads half past nine and creeps on
      // through the programme; the rest of the film it counts to midnight.
      clock.textContent = clockLabel(s)
      clock.style.opacity = String(s < 0.205 || cafeAt(s) || paniAt(s) || doorAt(s) || (workdayAt(s) && shutdownAt(s) < 0.25) ? 0 : 0.72)

      const n = countdownAt(t)
      countdown.textContent = n === null ? '' : String(n)
      countdown.style.opacity = n === null ? '0' : '1'
    }
  }
}
