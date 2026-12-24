// The one piece of verifiable truth in the film.
//
// At 23:00 IST on 31 Dec 2026 the moon is ~22.3 days old and ~49% illuminated:
// a waning half, with last quarter falling that very evening. A last-quarter
// moon rises near local midnight, so in Pune it comes up WITH the crackers --
// it is part of the final frame, not a mid-film event.
//
// NOTE: this mean-lunation model carries up to ~half a day of error. Verify the
// phase and Pune moonrise (18.52N, 73.86E) against a real ephemeris before
// shipping. If the ephemeris disagrees, the ephemeris wins -- update MOON_1159
// and its test together.
import { range } from './ease.js'

const NEW_MOON_REF = Date.UTC(2000, 0, 6, 18, 14)
const SYNODIC_DAYS = 29.530588853

export function moonState (date) {
  const days = (date.getTime() - NEW_MOON_REF) / 86400000
  const ageDays = ((days % SYNODIC_DAYS) + SYNODIC_DAYS) % SYNODIC_DAYS
  const illum = (1 - Math.cos((2 * Math.PI * ageDays) / SYNODIC_DAYS)) / 2
  return { ageDays, illum, waning: ageDays > SYNODIC_DAYS / 2 }
}

// Frozen to the night the final card names. Deliberately a literal, not a call:
// a live moon under a hardcoded 2027 would be the one visible lie in a film
// whose whole claim is that this part is true.
export const MOON_1159 = Object.freeze({
  ageDays: 22.28,
  illum: 0.4854,
  waning: true,
  /** Waning in the northern hemisphere: the LEFT limb is lit. */
  litLimb: 'left'
})

/** 0 until midnight, then rising over the east roofline. */
export const moonRise = (t) => range(t, 0.92, 1.0)
