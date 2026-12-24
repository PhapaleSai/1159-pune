// Three acts over one scroll.
//
//   s 0.00 - 0.18   the prologue: a room, a television still on, someone asleep
//   s 0.15 - 0.92   the film: 23:00 to midnight, exactly as it was
//   s 0.93 - 1.00   the finale: an ember at the glass, waiting to be touched
//
// The film keeps its own 0..1 clock so none of its timings move; this module is
// the only thing that knows where it sits in the scroll.
import { range, clamp01 } from './core/ease.js'

export const FILM_START = 0.15
export const FILM_END = 0.92
export const FINALE_START = 0.93

/** The film's own progress. Zero through the prologue. */
export const filmT = (s) => range(s, FILM_START, FILM_END)

/** How much of the room we still see. Full, then a dissolve to the window. */
export const prologueAt = (s) => clamp01(1 - range(s, 0.10, FILM_START + 0.03))

/** The ember at the glass. */
export const finaleAt = (s) => range(s, FINALE_START, 1.0)

/**
 * He is indoors twice: the night of the 30th, asleep in front of the
 * television, and again on the evening of the 31st watching the show he
 * never misses. In between and after, he is out on the balcony.
 *
 * Returns 0..1 for how much the room is on screen.
 */
// These are not round numbers, and that is the point: each one is the
// instant its transition is at full strength, so the cut happens behind
// the fog rather than in front of it.
export const ROOM_ONE_END = 0.209
export const ROOM_TWO = [0.4405, 0.6405]

export function roomAt (s) {
  // A hard switch, never a fade. Fading between them drew the room
  // semi-transparent over the city -- two of him on screen at once, one
  // of them a ghost. Indoors and outdoors are different places; you cut
  // between places, and you hide the cut behind the fog.
  if (s < ROOM_ONE_END) return 1
  if (s >= ROOM_TWO[0] && s < ROOM_TWO[1]) return 1
  return 0
}

/** True while the television is showing the show, not the film. */
export function tmkocAt (s) {
  return (s >= ROOM_TWO[0] && s < ROOM_TWO[1]) ? 1 : 0
}
