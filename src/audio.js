// The sound of the film. Synthesised entirely, no sample files.
//
// It is MUSIC, and a handful of real events, and between them it is quiet.
// Earlier versions laid a looped noise bed, a hiss and a drone under
// everything to stand for "a city". Through a laptop speaker that is not a
// city, it is a fault, and it never stopped. So the rule now is that nothing
// here runs for ever: every sound has a beginning and an end.
//
// Nothing is constructed until start(): a phone will not allow it anyway.

const MUTE_KEY = '1159:mute'
const JUMP_LIMIT = 0.15
const LOOKAHEAD_S = 0.25
const LEVEL = 1.6

/** The things that happen. `t` is the film's own clock. */
export const EVENTS = [
  { id: 'alarm',     t: 0.079, kind: 'alarm' },               // nine on the 31st
  { id: 'birds-1',   t: 0.094, kind: 'birds', v: 0 },
  { id: 'birds-2',   t: 0.115, kind: 'birds', v: 1 },
  { id: 'open',      t: 0.133, kind: 'click', v: 0 },         // the laptop opens
  { id: 'shut',      t: 0.2643, kind: 'click', v: 1 },         // and shuts
  { id: 'doorbell',  t: 0.2727, kind: 'doorbell' },            // the two of them
  { id: 'latch',     t: 0.2931, kind: 'click', v: 1 },         // Mom, at the door
  { id: 'crunch-1',  t: 0.4162, kind: 'crunch' },              // panipuri
  { id: 'crunch-2',  t: 0.4325, kind: 'crunch' },
  { id: 'cheers',    t: 0.4810, kind: 'clink' },               // three glasses
  { id: 'bell-1',    t: 0.560, kind: 'bell', v: 0 },          // Parvati, across the valley
  { id: 'rocket-1',  t: 0.5649, kind: 'rocket', v: 0.3 },
  { id: 'rocket-2',  t: 0.6169, kind: 'rocket', v: 0.38 },
  { id: 'rocket-3',  t: 0.6623, kind: 'rocket', v: 0.45 },
  { id: 'rocket-4',  t: 0.7143, kind: 'rocket', v: 0.5 },
  { id: 'rocket-5',  t: 0.7597, kind: 'rocket', v: 0.55 },
  { id: 'rocket-6',  t: 0.8052, kind: 'rocket', v: 0.6 },
  { id: 'rocket-7',  t: 0.8506, kind: 'rocket', v: 0.7 },
  { id: 'bell-2',    t: 0.970, kind: 'bell', v: 1 },          // midnight
  { id: 'volley',    t: 0.974, kind: 'volley' }               // and everybody lets go at once
]

const C3 = 130.81; const D3 = 146.83; const G3 = 196.00; const A3 = 220.00; const B3 = 246.94
const D4 = 293.66; const E4 = 329.63; const G4 = 392.00
const A4 = 440.00; const B4 = 493.88; const C5 = 523.25; const D5 = 587.33; const E5 = 659.25

/**
 * Auld Lang Syne, opening phrase, in G: traditional, long out of copyright,
 * and the one tune that means this night and no other. [frequency, beats].
 */
export const MOTIF = [
  [D4, 1.0], [G4, 1.5], [G4, 0.5], [G4, 1.0], [B4, 1.0],
  [A4, 1.5], [G4, 0.5], [A4, 1.0], [B4, 2.0]
]

/** The whole verse. The film hums it; the ending sings it. */
export const FINALE_TUNE = [
  [D4, 1.0],
  [G4, 1.5], [G4, 0.5], [G4, 1.0], [B4, 1.0],
  [A4, 1.5], [G4, 0.5], [A4, 1.0], [B4, 1.0],
  [G4, 1.5], [G4, 0.5], [B4, 1.0], [D5, 1.0],
  [E5, 3.0],
  [D5, 1.0],
  [E5, 1.5], [D5, 0.5], [B4, 1.0], [G4, 1.0],
  [A4, 1.5], [G4, 0.5], [A4, 1.0], [B4, 1.0],
  [G4, 1.5], [E4, 0.5], [E4, 1.0], [D4, 1.0],
  [G4, 4.0]
]

/** One chord to a bar under the tune: G, D, G, C, G, D, C, G. */
const G = [G3, B3, D4]
const D = [D3, A3, D4]
const C = [C3, G3, E4]
const CHORDS = [G, D, G, C, G, D, C, G]

// Four more, for what the evening does to him. The first three and the comic
// one were written for this film; the lullaby is Brahms, 1868. 0 is a rest.
const E3 = 164.81; const F4 = 349.23; const Fs4 = 369.99; const Gs3 = 207.65; const Gs4 = 415.30; const As4 = 466.16; const F3 = 174.61
const Fs5 = 739.99; const G5 = 783.99
const HAPPY = [
  [G4, 1], [B4, 0.5], [D5, 1], [B4, 0.5], [D5, 1],
  [E5, 1], [D5, 0.5], [B4, 1], [G4, 0.5], [A4, 1],
  [B4, 0.5], [B4, 0.5], [A4, 0.5], [G4, 0.5], [A4, 1], [D4, 1],
  [G4, 0.5], [A4, 0.5], [B4, 0.5], [D5, 0.5], [A4, 2],
  [G4, 1], [B4, 0.5], [D5, 1], [B4, 0.5], [D5, 1],
  [E5, 1], [G5, 0.5], [E5, 1], [D5, 0.5], [B4, 1],
  [C5, 0.5], [C5, 0.5], [B4, 0.5], [A4, 0.5], [B4, 0.5], [G4, 0.5], [A4, 1],
  [G4, 1], [G4, 0.5], [G4, 0.5], [G4, 2]
]
const ANGRY = [
  [A4, 1], [A4, 1], [A4, 0.5], [C5, 0.5], [B4, 1],
  [A4, 1], [Gs4, 1], [A4, 2],
  [D5, 1], [D5, 0.5], [C5, 0.5], [B4, 1], [A4, 1],
  [Gs4, 1], [F4, 1], [E4, 2]
]
const SAD = [
  [E5, 1.5], [D5, 0.5], [C5, 1], [B4, 1],
  [A4, 2], [C5, 1], [B4, 1],
  [A4, 1.5], [G4, 0.5], [F4, 2],
  [E4, 4]
]
const COMIC = [
  [G4, 0.5], [0, 0.5], [D4, 0.5], [0, 0.5], [E4, 0.5], [Fs4, 0.5], [G4, 1],
  [B4, 0.5], [0, 0.5], [G4, 0.5], [0, 0.5], [A4, 0.5], [As4, 0.5], [B4, 1],
  [C5, 0.5], [B4, 0.5], [A4, 0.5], [G4, 0.5], [Fs4, 0.5], [E4, 0.5], [D4, 1],
  [G4, 1], [D4, 0.5], [D4, 0.5], [G4, 2]
]
const LULLABY = [
  [B4, 0.5], [B4, 0.5],
  [D5, 1.5], [B4, 0.5], [B4, 1], [D5, 2], [B4, 0.5], [D5, 0.5],
  [G5, 1], [Fs5, 1.5], [E5, 0.5], [E5, 1], [D5, 1], [A4, 0.5], [B4, 0.5],
  [C5, 1], [A4, 1], [A4, 0.5], [B4, 0.5], [C5, 2], [A4, 0.5], [C5, 0.5],
  [Fs5, 0.5], [E5, 0.5], [D5, 1], [Fs5, 1], [G5, 3]
]
const Am = [A3, C5 / 2, E4]
const Dm = [D3, F3, A3]
const E = [E3, Gs3, B3]
const F = [F3, A3, C5 / 2]

/**
 * How each part of the film plays it. Same tune, different room: a music box
 * while he sleeps, a light step through the working day, a bounce on the
 * road, a slow piano on the hill.
 */
export const ARRANGEMENTS = {
  night: { beat: 0.78, octave: 2, gain: 0.050, bass: 0.035, chords: false, rest: 4 },
  morning: { beat: 0.50, octave: 2, gain: 0.055, bass: 0.050, chords: true, rest: 1 },
  day: { beat: 0.40, octave: 1, gain: 0.055, bass: 0.050, chords: true, rest: 3 },
  panipuri: { beat: 0.27, octave: 2, gain: 0.050, bass: 0.075, chords: true, rest: 2 },
  cafe: { beat: 0.46, octave: 1, gain: 0.060, bass: 0.070, chords: true, rest: 2 },
  // on the scooter, and whenever things are going well
  ride: { beat: 0.29, octave: 1, gain: 0.080, bass: 0.080, chords: true, rest: 2, pickup: 0, tune: HAPPY, harmony: [G, C, G, D, G, C, D, G] },
  joy: { beat: 0.28, octave: 2, gain: 0.060, bass: 0.075, chords: true, rest: 2, pickup: 0, tune: HAPPY, harmony: [G, C, G, D, G, C, D, G] },
  // Mom, stamping; then him, not
  angry: { beat: 0.33, octave: 1, gain: 0.085, bass: 0.100, chords: true, rest: 1, pickup: 0, tune: ANGRY, harmony: [Am, Am, Dm, E], short: true, under: 0.6 },
  sad: { beat: 0.46, octave: 1, gain: 0.080, bass: 0.045, chords: true, rest: 3, pickup: 0, tune: SAD, harmony: [Am, Am, F, E] },
  comic: { beat: 0.30, octave: 1, gain: 0.060, bass: 0.080, chords: true, rest: 2, pickup: 0, tune: COMIC, harmony: [G, G, D, G], short: true },
  lullaby: { beat: 0.52, octave: 1, gain: 0.050, bass: 0.040, chords: true, rest: 3, pickup: 1, bar: 3, tune: LULLABY, harmony: [G, G, C, G, D, D, D, G] },
  hill: { beat: 0.66, octave: 1, gain: 0.085, bass: 0.065, chords: true, rest: 3 },
  finale: { beat: 0.50, octave: 1, gain: 0.115, bass: 0.090, chords: true, rest: 4, full: true }
}

export function sectionAt (s, burst = false, tune = null) {
  if (tune) return tune
  if (burst) return 'finale'
  if (s < 0) return null
  if (s < 0.205) return 'night'
  if (s < 0.250) return 'morning'
  if (s < 0.372) return 'day'                  // until the doorbell, and his two favourite people
  if (s >= 0.461 && s < 0.488) return 'panipuri'
  if (s >= 0.497 && s < 0.533) return 'cafe'
  if (s < 0.560) return 'ride'
  if (s < 0.830) return 'hill'
  return null               // the countdown, and the spark: hold your breath
}

/** The arrangement as a flat list of notes: { at, f, dur, gain, bass }. */
export function notesFor (name) {
  const a = ARRANGEMENTS[name]
  const notes = []
  let beat = 0
  const { tune = FINALE_TUNE, harmony = CHORDS, bar: per = 4, pickup = 1 } = a
  for (const [f, beats] of tune) {
    const at = beat * a.beat
    beat += beats
    if (!f) continue
    const dur = a.short ? 0.12 + beats * a.beat * 0.8 : Math.max(0.9, beats * a.beat * 1.9)
    notes.push({ at, f: f * a.octave, dur, gain: a.gain })
    if (a.under) notes.push({ at, f: f / 2, dur, gain: a.gain * a.under })
    if (a.full) notes.push({ at, f: f * 2, dur: beats * a.beat * 1.2, gain: a.gain * 0.35 })
  }
  for (let bar = 0; pickup + bar * per < beat; bar++) {
    const [root, third, fifth] = harmony[bar % harmony.length]
    const at = (pickup + bar * per) * a.beat
    notes.push({ at, f: root, dur: a.beat * 3.4, gain: a.bass, bass: true })
    if (a.chords) {
      notes.push({ at: at + a.beat, f: third, dur: a.beat * 2, gain: a.bass * 0.5, bass: true })
      notes.push({ at: at + a.beat * 2, f: fifth, dur: a.beat * 2, gain: a.bass * 0.5, bass: true })
    }
  }
  notes.sort((p, q) => p.at - q.at)
  return { notes, length: (beat + a.rest) * a.beat }
}

/** Reading the localStorage getter itself throws when storage is denied. */
function safeStore () {
  try { return typeof localStorage !== 'undefined' ? localStorage : null } catch { return null }
}

export function createAudio ({ AudioCtor = (typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null), store = safeStore() } = {}) {
  let ac = null
  let master = null
  let started = false
  let muted = (() => { try { return store?.getItem(MUTE_KEY) === '1' } catch { return false } })()
  const fired = new Set()
  const skipped = new Set()

  // where the band has got to
  let section = null
  let sheet = null
  let origin = 0
  let next = 0

  function voice (at, dur, gain, attack, setup) {
    const o = ac.createOscillator()
    o.type = 'sine'
    setup(o)
    const v = ac.createGain()
    v.gain.setValueAtTime(0.0001, at)
    v.gain.linearRampToValueAtTime(gain, at + attack)
    v.gain.exponentialRampToValueAtTime(0.0001, at + dur)
    o.connect(v).connect(master)
    o.start(at)
    o.stop(at + dur + 0.05)
  }

  /** One struck note: quick on, long off, like a music box or soft piano. */
  function pluck (f, dur, gain, at = ac.currentTime, shimmer = 0.22) {
    for (const [mult, g, d] of [[1, 1, 1], [2, shimmer, 0.55], [3, shimmer * 0.3, 0.3]]) {
      voice(at, dur * d, gain * g, 0.012, o => { o.frequency.value = f * mult })
    }
  }

  /** A sound that slides: whistles, thumps, birds. */
  function slide (from, to, dur, gain, at = ac.currentTime) {
    voice(at, dur, gain, Math.min(0.03, dur * 0.3), o => {
      o.frequency.setValueAtTime(from, at)
      o.frequency.exponentialRampToValueAtTime(to, at + dur)
    })
  }

  /** A short burst of noise. Only ever a firework or a click, never a bed. */
  function snap (dur, freq, gain, at = ac.currentTime) {
    const len = Math.max(1, Math.floor(ac.sampleRate * dur))
    const buf = ac.createBuffer(1, len, ac.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2)
    const src = ac.createBufferSource()
    src.buffer = buf
    const f = ac.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = freq
    const v = ac.createGain()
    v.gain.value = gain
    src.connect(f).connect(v).connect(master)
    src.start(at)
    src.stop(at + dur + 0.05)
  }

  /**
   * A shell opening: the crack, the boom under it you feel more than hear,
   * its echo off the buildings, and then the crackle coming down.
   */
  function shell (at, size) {
    snap(0.10, 1100, 0.95 * size, at)
    snap(0.55, 220, 1.35 * size, at)
    slide(130, 40, 0.75, 0.50 * size, at)
    snap(0.60, 170, 0.45 * size, at + 0.32)
    const n = Math.round(16 * size)
    for (let i = 0; i < n; i++) snap(0.035, 2000 + Math.random() * 3000, 0.26 * size * (1 - i / n), at + 0.30 + i * 0.075 + Math.random() * 0.06)
  }

  /** One going up, whistling, and then opening. */
  function rocket (at, size) {
    slide(620, 2100, 0.85, 0.035 + 0.02 * size, at)
    shell(at + 0.90, size)
  }

  function play (ev) {
    const now = ac.currentTime
    switch (ev.kind) {
      case 'alarm':
        for (let g = 0; g < 2; g++) for (let b = 0; b < 3; b++) pluck(1318.5, 0.16, 0.06, now + g * 0.8 + b * 0.16, 0.4)
        break
      case 'birds':
        for (let i = 0; i < 4 + ev.v; i++) {
          const f = 2500 + ((i * 7 + ev.v * 3) % 5) * 230
          slide(f, f * 1.25, 0.07, 0.022, now + i * 0.21 + (i % 2) * 0.05)
        }
        break
      case 'click':
        snap(0.03, ev.v ? 700 : 1500, ev.v ? 0.22 : 0.10)
        break
      case 'clink':
        for (const [d, m] of [[0, 1], [0.05, 1.12], [0.11, 0.94]]) pluck(2350 * m, 0.7, 0.045, now + d, 0.5)
        break
      case 'doorbell':
        pluck(E5, 1.3, 0.12, now, 0.3)
        pluck(C5, 1.8, 0.12, now + 0.42, 0.3)
        break
      case 'bell':
        for (const [m, g] of [[1, 0.09], [2.01, 0.04], [2.98, 0.018]]) pluck((ev.v ? C5 : G4) * m, 3.2, g, now, 0.1)
        break
      case 'rocket':
        rocket(now, ev.v)
        break
      case 'volley':
        for (let i = 0; i < 9; i++) rocket(now + i * 0.62 + (i % 3) * 0.13, 0.55 + (i % 3) * 0.16)
        break
      case 'crunch':
        for (let i = 0; i < 4; i++) snap(0.05, 1800 + i * 300, 0.16, now + i * 0.11)
        break
    }
  }

  const live = () => started && !muted && ac

  return {
    get muted () { return muted },
    get fired () { return fired },
    get section () { return section },

    start () {
      if (started || muted || !AudioCtor) return
      ac = new AudioCtor()
      master = ac.createGain()
      master.gain.value = LEVEL
      // Notes overlap; without this the finale could clip a small speaker.
      const limit = ac.createDynamicsCompressor?.()
      if (limit) master.connect(limit).connect(ac.destination)
      else master.connect(ac.destination)
      started = true
      ac.resume?.()
    },

    setMute (v) {
      muted = !!v
      try { store?.setItem?.(MUTE_KEY, muted ? '1' : '0') } catch { /* storage denied */ }
      if (master) master.gain.value = muted ? 0 : LEVEL
    },

    /**
     * The band. Called every frame; writes notes a little ahead on the audio
     * clock, so a slow frame never makes the music stumble. When the scene
     * changes the new arrangement starts from the top of the tune.
     */
    score (s, burst = false, tune = null) {
      if (!live()) return
      const want = sectionAt(s, burst, tune)
      const now = ac.currentTime
      if (want !== section) {
        section = want
        sheet = want ? notesFor(want) : null
        origin = now + (want === 'finale' ? 1.5 : 0.5)
        next = 0
      }
      if (!sheet) return
      // the tab was away: carry on from now, do not play it all at once
      if (now > origin + sheet.length + 1) { origin = now + 0.3; next = 0 }
      while (next < sheet.notes.length && origin + sheet.notes[next].at < now + LOOKAHEAD_S) {
        const n = sheet.notes[next++]
        const at = origin + n.at
        if (at > now - 0.1) pluck(n.f, n.dur, n.gain, Math.max(now, at), n.bass ? 0.35 : 0.22)
      }
      if (next >= sheet.notes.length && now > origin + sheet.length - LOOKAHEAD_S) {
        origin += sheet.length
        next = 0
      }
    },

    /** The house lights going down: a rising chord as the curtain lights. */
    overture () {
      if (!live()) return
      const now = ac.currentTime
      ;[G3, D4, G4, B4, D5, G4 * 2, B4 * 2, D5 * 2].forEach((f, i) => pluck(f, 2.6, 0.075, now + 0.35 + i * 0.13, 0.3))
    },

    /** A small room, enjoying itself: hands, never a recording of anybody. */
    applause () {
      if (!live()) return
      const now = ac.currentTime
      for (let i = 0; i < 46; i++) snap(0.022, 1300 + Math.random() * 900, 0.055 * Math.sin((i + 1) / 47 * Math.PI), now + 0.3 + i * 0.045 + Math.random() * 0.04)
    },

    /** One cracker in the sky, called by the layer that drew it. */
    pop (size = 0.5, far = 0.5) {
      if (!live()) return
      const g = (0.07 + 0.15 * size) * (1.1 - 0.7 * Math.max(0, Math.min(1, far)))
      snap(0.07, 700 + Math.random() * 500, g * 1.5)
      snap(0.30, 240, g * 1.1)
      slide(150, 60, 0.18, g * 1.2)
    },

    /** Fire one event by id. For verifying that nothing in the film is silent. */
    playFor (id) {
      const ev = EVENTS.find(e => e.id === id)
      if (!ev || !live()) return false
      play(ev)
      return true
    },

    /** The spark, touched: a rush up, the shell, and more shells after it. */
    burst () {
      if (!live()) return
      const now = ac.currentTime
      slide(500, 2100, 0.35, 0.05, now)
      shell(now + 0.30, 1.15)
      // and then the whole city joins in, over the tune and not on top of it
      const after = [1.2, 1.7, 2.3, 3.0, 3.6, 4.4, 5.0, 5.9, 6.6, 7.4, 8.3, 9.0, 10.0, 11.0, 12.2]
      after.forEach((at, i) => (i % 3 ? shell : rocket)(now + at, 0.45 + (i * 7 % 5) * 0.09))
    },

    update (t, jump = 0) {
      if (!live()) {
        // Still walk the timeline, or un-muting late would play the whole
        // evening in a single frame.
        for (const ev of EVENTS) if (ev.t <= t && !fired.has(ev.id)) skipped.add(ev.id)
        return
      }
      const due = EVENTS.filter(ev => ev.t <= t && !fired.has(ev.id) && !skipped.has(ev.id))
      // A jump fires only what is nearest to where you landed.
      if (jump > JUMP_LIMIT) for (const ev of due.splice(0, Math.max(0, due.length - 1))) skipped.add(ev.id)
      for (const ev of due) {
        fired.add(ev.id)
        play(ev)
      }
    },

    dispose () {
      ac?.close?.()
      ac = null
      started = false
    }
  }
}
