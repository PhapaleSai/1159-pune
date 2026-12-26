// Three acts over one scroll.
//
//   s 0.00 - 0.18   the prologue: a room, a television still on, someone asleep
//   s 0.15 - 0.92   the film: 23:00 to midnight, exactly as it was
//   s 0.93 - 1.00   the finale: an ember at the glass, waiting to be touched
//
// The film keeps its own 0..1 clock so none of its timings move; this module is
// the only thing that knows where it sits in the scroll.
import { range, clamp01 } from './core/ease.js'
import { formatClock } from './core/beats.js'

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
export const ROOM_TWO = [0.209, 0.4405]

// --- the 31st, hour by hour ---
//
//   0.209 - 0.250   09:00, he wakes
//   0.250 - 0.350   10:00 to 20:00, working from home; the sun crosses
//                   the room and goes out while he sits there
//   0.350 - 0.385   20:00, the laptop shuts; two friends at the door
//   0.385 - 0.4405  down the stairs and onto the scooters
//   0.4405 -        the ride, and then the hill
export const WORK = [0.250, 0.350]
export const SHUTDOWN = [0.350, 0.385]
export const RIDE = [0.4405, 0.560]
export const HILL_START = 0.560

export function roomAt (s) {
  // A hard switch, never a fade. Fading between them drew the room
  // semi-transparent over the city -- two of him on screen at once, one
  // of them a ghost. Indoors and outdoors are different places; you cut
  // between places, and you hide the cut behind the fog.
  // One stretch indoors, in two halves: the night of the 30th, then the
  // morning of the 31st. He goes out once, and stays out.
  return s < ROOM_TWO[1] ? 1 : 0
}

/** True while the television is showing the show, not the film. */
/**
 * The second time he is indoors is the MORNING of the 31st.
 *
 * Every scene in this film used to be a dark room at night, which is the
 * real reason two minutes of it felt like one long shot. The day has a
 * shape now: asleep on the 30th, awake in the sun on the 31st, the day
 * going by, and then the balcony after dark.
 */
export function morningAt (s) {
  return (s >= ROOM_TWO[0] && s < ROOM_TWO[1]) ? 1 : 0
}

/**
 * How far through the morning he is, 0..1. The light swings across the
 * room on this, so the day visibly moves while he sits there.
 */
export function morningProgress (s) {
  if (!morningAt(s)) return 0
  return clamp01((s - ROOM_TWO[0]) / (ROOM_TWO[1] - ROOM_TWO[0]))
}

/** What the clock in the corner reads. */
export function clockLabel (s) {
  if (morningAt(s)) {
    // Nine when he wakes, ten when he starts, eight when he stops. The
    // long middle of it is the working day, and the clock is the only
    // thing that tells you how long he has been sat there.
    let mins
    if (s < WORK[0]) {
      mins = 9 * 60 + Math.round(clamp01((s - ROOM_TWO[0]) / (WORK[0] - ROOM_TWO[0])) * 58)
    } else if (s < WORK[1]) {
      mins = 10 * 60 + Math.round(workAt(s) * 10 * 60)
    } else {
      mins = 20 * 60 + Math.round(shutdownAt(s) * 24)
    }
    const hh = Math.floor(mins / 60)
    return `${String(hh).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`
  }
  return formatClock(filmT(s))   // otherwise the countdown to midnight
}

/**
 * The television programme, which is no longer in the film.
 *
 * Kept as a zero rather than deleted outright because the television is
 * still in the room and still drawn; this is the one switch that says
 * nothing is playing on it.
 */
export function tmkocAt () {
  return 0
}

/** How far through the working day, 0 at ten in the morning, 1 at eight. */
export function workAt (s) {
  if (s < WORK[0] || s >= SHUTDOWN[1]) return 0
  return clamp01((s - WORK[0]) / (WORK[1] - WORK[0]))
}

/** The laptop closing, and the two of them arriving at the door. */
export function shutdownAt (s) {
  if (s < SHUTDOWN[0] || s >= SHUTDOWN[1]) return 0
  return clamp01((s - SHUTDOWN[0]) / (SHUTDOWN[1] - SHUTDOWN[0]))
}

/** The ride out to the hill, 0..1. */
export function rideAt (s) {
  if (s < RIDE[0] || s >= RIDE[1]) return 0
  return clamp01((s - RIDE[0]) / (RIDE[1] - RIDE[0]))
}

/** They are up on Taljai from here to the end. */
export function hillAt (s) {
  return s >= HILL_START ? 1 : 0
}

/** When he gets off the bed and crosses the room to the door. */
export const WALK_START = 0.385

export function walkAt (s) {
  if (s < WALK_START || s >= ROOM_TWO[1]) return 0
  return clamp01((s - WALK_START) / (ROOM_TWO[1] - WALK_START))
}
