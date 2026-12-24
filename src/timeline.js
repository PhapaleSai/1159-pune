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
