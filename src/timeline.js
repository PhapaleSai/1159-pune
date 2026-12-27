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
//   0.350 - 0.3705  20:00, the laptop shuts and the bell goes
//   0.3705 - 0.392  Mom opens the door to his two friends
//   0.392 - 0.414   they come over to him
//   0.414 - 0.4405  down the stairs, and all three onto one scooter
//   0.4405 - 0.560  the ride, stopping for panipuri, riding on, stopping for coffee; then the hill
export const WORK = [0.250, 0.350]
export const SHUTDOWN = [0.350, 0.414]
export const DOOR = [0.3705, 0.392]
export const RIDE = [0.4405, 0.560]
export const REAR = [0.4562, 0.461]      // the scooter from behind, for a breath
export const PANI = [0.461, 0.488]
export const MASALA = [0.4791, 0.4824]   // close on the second order
export const CAFE = [0.497, 0.533]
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
  const label = (mins) => `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`
  if (s < ROOM_TWO[0]) return label(Math.round((nightAt(s).hour % 24) * 60))
  if (cafeAt(s) > 0) return label(21 * 60 + 30 + Math.round(cafeAt(s) * 50))
  if (paniAt(s) > 0) return label(21 * 60 + Math.round(paniAt(s) * 25))
  if (s >= PANI[1] && s < CAFE[0]) return label(21 * 60 + 25 + Math.round(5 * (s - PANI[1]) / (CAFE[0] - PANI[1])))
  if (rideAt(s) > 0) return label((s < PANI[0] ? 20 * 60 + 40 : 22 * 60 + 25) + Math.round(rideAt(s) * 50))
  if (morningAt(s)) {
    // Nine when he wakes, ten when he starts, eight when he stops, and
    // half past by the time they are out of the door.
    if (s < WORK[0]) return label(9 * 60 + Math.round(clamp01((s - ROOM_TWO[0]) / (WORK[0] - ROOM_TWO[0])) * 58))
    return label(10 * 60 + Math.round(workAt(s) * 600 + shutdownAt(s) * 24 + walkAt(s) * 6))
  }
  return formatClock(filmT(s))   // otherwise the countdown to midnight
}

/**
 * How far through the working day, 0 at ten in the morning, 1 at eight.
 * It STAYS at one until he has left the flat. It used to drop back to zero
 * when the laptop shut, so the evening he walked out into was daylight.
 */
export function workAt (s) {
  if (s < WORK[0] || s >= ROOM_TWO[1]) return 0
  return clamp01((s - WORK[0]) / (WORK[1] - WORK[0]))
}

/** At the desk, from opening the laptop to walking out of the door. */
export const workdayAt = (s) => (s >= WORK[0] && s < ROOM_TWO[1] ? 1 : 0)

/** The laptop closing, and the two of them arriving. Holds until they go. */
export function shutdownAt (s) {
  if (s < SHUTDOWN[0] || s >= ROOM_TWO[1]) return 0
  // it shuts; it waits while the door is answered; then the two of them
  // walk in and are standing beside him well before the film stops for a tap
  if (s < DOOR[0]) return 0.29 * (s - SHUTDOWN[0]) / (DOOR[0] - SHUTDOWN[0])
  if (s < DOOR[1]) return 0.30
  return 0.30 + 0.70 * clamp01((s - DOOR[1]) / ((SHUTDOWN[1] - DOOR[1]) * 0.62))
}

/** At the front door, 0..1. */
export function doorAt (s) {
  if (s < DOOR[0] || s >= DOOR[1]) return 0
  return Math.max(1e-6, (s - DOOR[0]) / (DOOR[1] - DOOR[0]))
}

/**
 * On the road, in three legs (out .00-.35, hop .36-.44, up .45-1) with something to eat between them. Never quite zero
 * while they are riding; exactly zero while they are stopped.
 */
export function rideAt (s) {
  if (s < RIDE[0] || s >= RIDE[1] || paniAt(s) > 0 || cafeAt(s) > 0) return 0
  if (s < PANI[0]) return Math.max(1e-6, 0.35 * clamp01((s - RIDE[0]) / (REAR[0] - RIDE[0])))
  return s < CAFE[0]
    ? 0.36 + 0.08 * (s - PANI[1]) / (CAFE[0] - PANI[1])
    : 0.45 + 0.55 * (s - CAFE[1]) / (RIDE[1] - CAFE[1])
}

/** The shot from behind the scooter, 0..1. */
export function rearAt (s) {
  return s < REAR[0] || s >= REAR[1] ? 0 : Math.max(1e-6, (s - REAR[0]) / (REAR[1] - REAR[0]))
}

/** Stopped at the panipuri cart, 0..1. */
export function paniAt (s) {
  if (s < PANI[0] || s >= PANI[1]) return 0
  return Math.max(1e-6, (s - PANI[0]) / (PANI[1] - PANI[0]))
}

/** Stopped at the cafe, 0..1. */
export function cafeAt (s) {
  if (s < CAFE[0] || s >= CAFE[1]) return 0
  return Math.max(1e-6, (s - CAFE[0]) / (CAFE[1] - CAFE[0]))
}

/**
 * The night of the 30th. He watches the whole film, sees what time it is,
 * and goes to sleep: `hour` runs past midnight (25.5 is half past one).
 */
export function nightAt (s) {
  const late = clamp01((s - 0.110) / 0.022)
  return {
    hour: s < 0.110 ? 22.4 + (s / 0.110) * 0.5 : 22.9 + late * 2.7 + clamp01((s - 0.132) / 0.07) * 0.3,
    yawn: Math.min(clamp01((s - 0.127) / 0.003), clamp01((0.1385 - s) / 0.002)),
    off: s >= 0.1385,
    asleep: s >= 0.145
  }
}

/** They are up on Taljai from here to the end. */
export function hillAt (s) {
  return s >= HILL_START ? 1 : 0
}

/** When the three of them set off for the door. */
export const WALK_START = 0.414

export function walkAt (s) {
  if (s < WALK_START || s >= ROOM_TWO[1]) return 0
  return clamp01((s - WALK_START) / (ROOM_TWO[1] - WALK_START))
}
