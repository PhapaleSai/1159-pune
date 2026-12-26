// The soundscape. Synthesised entirely -- oscillators and filtered noise, no
// sample files, no convolution reverb.
//
// There is no silent stretch in this film: a distant-traffic bed runs from the
// first frame to the last. What the gag does NOT get is scoring. The anar has a
// hiss and a fizz because a firework across a street makes a noise; the man
// himself makes none. No thump when he falls, no clatter for the plate. The
// comedy stays in the picture -- you overhear it, you are not told it is funny.
//
// Nothing is constructed until start() is called: audio that begins without
// being asked for is an anti-goal, and a WhatsApp in-app browser will not allow
// it anyway.
import { range, clamp01 } from './core/ease.js'
import { beatAt } from './core/beats.js'

const PERSISTENT_NODES = 5     // noise source, lowpass, bed gain, master, LFO
const MAX_VOICES = 3
const JUMP_LIMIT = 0.15
const MUTE_KEY = '1159:mute'

/** Distant traffic. Never zero, at any scroll position in the film. */
/**
 * Where the city bed sits in the spectrum.
 *
 * This was a lowpass at 180Hz, sliding to 500. Measured on the deployed
 * build, 95-99% of the film's output energy fell below 300Hz -- a band no
 * phone or laptop speaker reproduces. The soundtrack was technically
 * playing and physically inaudible on every device it was made for.
 */
export function bedFilterHz (t) {
  return 620 + 680 * clamp01(t)
}

export function bedGain (t) {
  const base = 0.52 + 0.22 * range(t, 0.0, 0.5)
  const breathDip = 1 - 0.32 * range(t, 0.68, 0.84)   // held breath, not silence
  const midnight = 1 + 1.6 * range(t, 0.90, 0.97)
  return base * breathDip * midnight
}

/**
 * The night, as a list of things you hear.
 *
 * `v` is the voice: two events of the same kind must never carry the same
 * one, or the evening sounds like a four-bar loop. Every kind here has a
 * case in play(); an event whose kind does not is simply silent, which is
 * how the anar spent most of its life.
 */
export const EVENTS = [
  { id: 'alarm',          t: 0.079, kind: 'alarm',   v: 0 },  // half past nine on the 31st
  { id: 'birds-1',        t: 0.096, kind: 'birds',   v: 0 },
  { id: 'motif-1',        t: 0.112, kind: 'motif',   v: 0 },  // the theme, alone
  { id: 'birds-2',        t: 0.205, kind: 'birds',   v: 1 },
  { id: 'birds-3',        t: 0.330, kind: 'birds',   v: 2 },
  { id: 'cracker-far-1',  t: 0.20, kind: 'cracker', v: 0 },
  { id: 'bell-1',         t: 0.29, kind: 'bell',    v: 0 },  // Parvati, across the haze
  { id: 'chime',          t: 0.345, kind: 'chime',  v: 0 },
  { id: 'cracker-far-2',  t: 0.40, kind: 'cracker', v: 1 },
  { id: 'motif-2',        t: 0.455, kind: 'motif',  v: 1 },  // again, warmer
  { id: 'rocket',         t: 0.42, kind: 'rocket',  v: 0 },  // a whistle, then a pop
  // 0.44 to 0.64 he is indoors with the television on, so what plays in
  // that stretch has to sound like it is coming OUT of a television --
  // thin, band-limited, a little too loud for the room.
  { id: 'laugh-1',        t: 0.470, kind: 'laugh',  v: 0 },
  { id: 'anar',           t: 0.546, kind: 'anar',   v: 0 },  // on the screen
  { id: 'laugh-2',        t: 0.580, kind: 'laugh',  v: 1 },
  { id: 'cheer',          t: 0.675, kind: 'cheer',  v: 0 },  // outside again
  { id: 'cracker-far-3',  t: 0.66, kind: 'cracker', v: 2 },
  { id: 'bell-2',         t: 0.70, kind: 'bell',    v: 1 },
  { id: 'motif-3',        t: 0.755, kind: 'motif',  v: 2 },  // and whole
  { id: 'cracker-far-4',  t: 0.82, kind: 'cracker', v: 3 },
  { id: 'conch',          t: 0.905, kind: 'conch',  v: 0 },  // the year turning
  { id: 'crackers-wall',  t: 0.92, kind: 'cracker', v: 4 },
  { id: 'piano',          t: 0.93, kind: 'piano',   v: 0 }
]

/** The pad's root. Everything else in the film is tuned around it. */
export const PAD_ROOT = 98.0            // G2

/** How loud the pad sits, over the film. It must never lead. */
export function padGainAt (t) {
  // in gently, fullest at midnight, and it stays for the greeting
  return 0.030 + 0.045 * Math.min(1, Math.max(0, t / 0.55)) + 0.030 * Math.min(1, Math.max(0, (t - 0.86) / 0.14))
}

/**
 * The film's theme: the opening phrase of Auld Lang Syne, in G.
 *
 * "Should auld acquaintance be forgot" -- a traditional Scottish melody,
 * long out of copyright, and the one tune that means THIS night and no
 * other. An invented four-note figure says "a film"; this says midnight.
 *
 * [frequency, length in beats]. The dotted rhythm is the whole character
 * of it: sung, not strummed.
 */
export const MOTIF = [
  [293.66, 1.0],   // D  -- "Should"
  [392.00, 1.5],   // G  -- "auld"
  [392.00, 0.5],   // G  -- "ac-"
  [392.00, 1.0],   // G  -- "quain-"
  [493.88, 1.0],   // B  -- "-tance"
  [440.00, 1.5],   // A  -- "be"
  [392.00, 0.5],   // G  -- "for-"
  [440.00, 1.0],   // A  -- "-got"
  [493.88, 2.0]    // B  -- and held
]

/** How long one beat of the theme lasts, in milliseconds. */
export const MOTIF_BEAT = 430

/**
 * The whole tune, for the end.
 *
 * Both lines of the first verse of Auld Lang Syne -- "Should auld
 * acquaintance be forgot, and never brought to mind" -- in G, and it
 * comes home to the tonic and is held there. Up to this point the film
 * has only ever had a phrase of it at a time; the greeting is the moment
 * it has been walking towards, so here it is sung through.
 */
const D4 = 293.66; const E4 = 329.63; const G4 = 392.00
const A4 = 440.00; const B4 = 493.88; const D5 = 587.33; const E5 = 659.25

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

const PIANO_PHRASE = [392.00, 440.00, 523.25, 587.33, 659.25]  // the only melody

/** Reading the localStorage getter itself throws when storage is denied, so
 *  `typeof` is not enough protection. */
function safeStore () {
  try { return typeof localStorage !== 'undefined' ? localStorage : null } catch { return null }
}

export function createAudio ({ AudioCtor = (typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null), store = safeStore() } = {}) {
  let ac = null
  let master = null
  let bed = null
  let bedFilter = null
  let started = false
  let muted = (() => { try { return store?.getItem(MUTE_KEY) === '1' } catch { return false } })()
  let prevT = 0
  const fired = new Set()
  const skipped = new Set()
  let voices = 0

  function buildBed () {
    // brown-ish noise through a lowpass: the hum of a city two streets away
    const len = Math.floor(ac.sampleRate * 2)
    const buf = ac.createBuffer(1, len, ac.sampleRate)
    const data = buf.getChannelData(0)
    let last = 0
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1
      last = (last + 0.02 * white) / 1.02
      data[i] = last * 3.5
    }
    const src = ac.createBufferSource()
    src.buffer = buf
    src.loop = true

    // --- the pad ---
    //
    // A quiet sustained chord under the whole film. The bed on its own is
    // filtered noise, and filtered noise is a hiss: it tells you there is
    // a city but it carries no feeling at all. Three detuned sines a fifth
    // and an octave apart, moving very slowly, are what make two minutes
    // of a boy on a balcony feel like something rather than nothing.
    padGain = ac.createGain()
    padGain.gain.value = 0
    const padFilter = ac.createBiquadFilter()
    padFilter.type = 'lowpass'
    padFilter.frequency.value = 900
    padFilter.Q.value = 0.4
    padGain.connect(padFilter).connect(master)
    for (const [mult, detune, g] of [[1, -4, 0.55], [1.5, 3, 0.34], [2, 7, 0.20], [0.5, 0, 0.42]]) {
      const o = ac.createOscillator()
      o.type = 'sine'
      o.frequency.value = PAD_ROOT * mult
      o.detune.value = detune
      const og = ac.createGain()
      og.gain.value = g
      o.connect(og).connect(padGain)
      o.start()
      padVoices.push(o)
    }

    bedFilter = ac.createBiquadFilter()
    bedFilter.type = 'lowpass'
    bedFilter.frequency.value = bedFilterHz(0)
    // cut the rumble underneath it: it is inaudible on a small speaker and
    // it was eating the headroom the audible band needed
    const rumbleCut = ac.createBiquadFilter()
    rumbleCut.type = 'highpass'
    rumbleCut.frequency.value = 260
    bed = ac.createGain()
    bed.gain.value = 0
    src.connect(bedFilter).connect(rumbleCut).connect(bed).connect(master)
    src.start()

    // A second layer up where small speakers live: the hiss of a city, far
    // off. Without it the bed is a rumble you can only feel on headphones.
    const airLen = Math.floor(ac.sampleRate * 2)
    const airBuf = ac.createBuffer(1, airLen, ac.sampleRate)
    const airData = airBuf.getChannelData(0)
    for (let i = 0; i < airLen; i++) airData[i] = (Math.random() * 2 - 1) * 0.5
    const airSrc = ac.createBufferSource()
    airSrc.buffer = airBuf
    airSrc.loop = true
    const airFilter = ac.createBiquadFilter()
    airFilter.type = 'bandpass'
    airFilter.frequency.value = 1500
    airFilter.Q.value = 0.5
    const airGain = ac.createGain()
    airGain.gain.value = 0.16
    airSrc.connect(airFilter).connect(airGain).connect(master)
    airSrc.start()

    // a slow wandering LFO on the cutoff: a vehicle going past
    const lfo = ac.createOscillator()
    lfo.frequency.value = 0.06
    const lfoGain = ac.createGain()
    lfoGain.gain.value = 70
    lfo.connect(lfoGain).connect(bedFilter.frequency)
    lfo.start()
  }

  function voice (make) {
    if (voices >= MAX_VOICES) return
    voices++
    make()
    // voices are short; release the slot on the next update
    setTimeout?.(() => { voices = Math.max(0, voices - 1) }, 1200)
  }

  function noiseBurst (dur, freq, gain, pan = 0) {
    const len = Math.max(1, Math.floor(ac.sampleRate * dur))
    const buf = ac.createBuffer(1, len, ac.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len)
    const src = ac.createBufferSource()
    src.buffer = buf
    const f = ac.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = freq
    const g = ac.createGain()
    g.gain.value = gain
    src.connect(f).connect(g).connect(master)
    src.start()
    void pan
  }

  function tone (freq, dur, gain, type = 'sine') {
    const o = ac.createOscillator()
    o.type = type
    o.frequency.value = freq
    const g = ac.createGain()
    const now = ac.currentTime
    g.gain.setValueAtTime(0, now)
    g.gain.linearRampToValueAtTime(gain, now + 0.012)
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur)
    o.connect(g).connect(master)
    o.start(now)
    o.stop(now + dur + 0.05)
  }

  function play (ev, t) {
    switch (ev.kind) {
      case 'alarm': {
        // A cheap bedside alarm: two short square beeps, three times. It
        // is the first sound of the morning and it has to be the thing
        // that wakes you as well as him.
        voice(() => {
          for (let g = 0; g < 3; g++) {
            for (let b = 0; b < 2; b++) {
              setTimeout(() => {
                if (!ac || muted) return
                tone(1046.5, 0.10, 0.075, 'square')
                tone(2093.0, 0.08, 0.022, 'square')
              }, g * 620 + b * 170)
            }
          }
        })
        break
      }

      case 'birds': {
        // Three or four short chirps, each a quick fall in pitch. Not a
        // dawn chorus -- it is half past nine and they have mostly gone
        // quiet; this is the two left on the water tank.
        voice(() => {
          const n = 3 + (ev.v % 2)
          for (let i = 0; i < n; i++) {
            setTimeout(() => {
              if (!ac || muted) return
              const f = 2600 + Math.random() * 1500
              tone(f, 0.055, 0.030, 'sine')
              setTimeout(() => { if (ac && !muted) tone(f * 0.72, 0.045, 0.020, 'sine') }, 50)
            }, i * (210 + Math.random() * 260))
          }
        })
        break
      }

      case 'motif': {
        // THE THEME. Four notes, the same four every time, a little fuller
        // on each return. One phrase heard three times is the difference
        // between a set of sound effects and a score.
        const voices = [1, 2, 3][ev.v % 3]
        voice(() => {
          let at = 0
          for (const [f, beats] of MOTIF) {
            const when = at
            at += beats * MOTIF_BEAT
            setTimeout(() => {
              if (!ac || muted) return
              const dur = Math.max(0.5, beats * (MOTIF_BEAT / 1000) * 1.45)
              tone(f, dur, 0.085, 'sine')
              if (voices > 1) tone(f * 2, dur * 0.62, 0.026, 'triangle')
              if (voices > 2) tone(f * 0.5, dur * 1.25, 0.042, 'sine')
            }, when)
          }
        })
        break
      }

      case 'chime': {
        // a small bell somewhere below, struck once
        voice(() => {
          tone(1174.66, 2.6, 0.055, 'sine')
          tone(1760.0, 1.8, 0.022, 'sine')
          tone(587.33, 3.0, 0.040, 'sine')
        })
        break
      }

      case 'rocket':
        // the whistle going up, a beat of nothing, then the pop
        voice(() => {
          const o = ac.createOscillator()
          o.type = 'sine'
          const g = ac.createGain()
          const now = ac.currentTime
          o.frequency.setValueAtTime(680, now)
          o.frequency.exponentialRampToValueAtTime(2100, now + 1.25)
          g.gain.setValueAtTime(0.0001, now)
          g.gain.linearRampToValueAtTime(0.05, now + 0.25)
          g.gain.exponentialRampToValueAtTime(0.0001, now + 1.3)
          o.connect(g).connect(master)
          o.start(now)
          o.stop(now + 1.35)
        })
        voice(() => setTimeout(() => {
          if (!ac || muted) return
          noiseBurst(0.1, 900, 0.17)
          noiseBurst(0.3, 2600, 0.07)
        }, 1420))
        break

      case 'laugh':
        // The show's audience, heard through a small speaker across a room.
        // Everything above 2 kHz and below 400 Hz is gone, which is most of
        // what makes a laugh sound like people; what is left sounds like
        // television, and that is the point.
        voice(() => {
          const n = ev.v === 0 ? 7 : 5
          for (let i = 0; i < n; i++) {
            setTimeout(() => {
              if (!ac || muted) return
              const f = 620 + Math.random() * 760
              noiseBurst(0.34 + Math.random() * 0.22, f, 0.05)
              tone(f * 0.5, 0.26, 0.010, 'square')
            }, i * 105 + Math.random() * 150)
          }
        })
        break

      case 'cheer':
        // a balcony enjoying someone else's misfortune: voices, no words
        voice(() => {
          for (let i = 0; i < 5; i++) {
            setTimeout(() => {
              if (!ac || muted) return
              const f = 300 + Math.random() * 500
              noiseBurst(0.45 + Math.random() * 0.4, f, 0.045)
              tone(f * 1.5, 0.35, 0.018, 'triangle')
            }, i * 130 + Math.random() * 180)
          }
        })
        break

      case 'conch':
        // long, single, and the only thing in the film that sounds like a year ending
        voice(() => {
          const o = ac.createOscillator()
          o.type = 'sawtooth'
          const f = ac.createBiquadFilter()
          f.type = 'lowpass'
          f.frequency.value = 1100
          const g = ac.createGain()
          const now = ac.currentTime
          o.frequency.setValueAtTime(233, now)
          o.frequency.linearRampToValueAtTime(240, now + 0.5)
          g.gain.setValueAtTime(0.0001, now)
          g.gain.linearRampToValueAtTime(0.12, now + 0.45)
          g.gain.setValueAtTime(0.12, now + 1.9)
          g.gain.exponentialRampToValueAtTime(0.0001, now + 3.0)
          o.connect(f).connect(g).connect(master)
          o.start(now)
          o.stop(now + 3.1)
        })
        break
      case 'bell':
        // two different bells: the big one at Parvati, and a smaller one nearer
        voice(() => {
          if (ev.v === 1) {
            tone(698.5, 2.6, 0.11)
            tone(703.0, 2.6, 0.07)
            tone(1397.0, 2.0, 0.055)
            return
          }
          tone(523.25, 4.0, 0.14)
          tone(527.0, 4.0, 0.095)
          tone(1046.5, 3.2, 0.075)
          tone(1570.0, 2.4, 0.030)
        })
        break
      case 'anar':
        // a faint hiss, then a soft fizzing fountain. Across a street.
        voice(() => noiseBurst(1.8, 2600, 0.13))
        break
      case 'cracker': {
        // crackers crackle; they do not boom. Irregular stuttering clusters.
        const wall = ev.id === 'crackers-wall'
        // each distant string of crackers has its own length and register
        const n = wall ? 4 : 2 + (ev.v % 3)
        const rounds = wall ? 9 : 1 + (ev.v % 2)
        const reg = wall ? 1 : [1, 0.72, 1.35, 0.88][ev.v % 4]
        voice(() => {
          for (let round = 0; round < rounds; round++) {
            // spread over time: a wall of crackers, not fifty nodes in one frame
            setTimeout(() => {
              if (!ac || muted) return
              for (let i = 0; i < n; i++) {
                const dur = 0.03 + Math.random() * 0.05
                const g = (wall ? 0.26 : 0.11) * (0.5 + Math.random() * 0.5)
                noiseBurst(dur, (900 + Math.random() * 2400) * reg, g)
              }
              if (wall && round % 3 === 0) noiseBurst(0.09, 320, 0.16)  // a deeper one
            }, round * 170 + Math.random() * 90)
          }
        })
        break
      }
      case 'piano':
        voice(() => {
          PIANO_PHRASE.forEach((f, i) => {
            setTimeout(() => {
              if (!ac || muted) return
              tone(f, 1.6, 0.20, 'sine')
              tone(f * 2, 1.1, 0.085, 'triangle')
            }, i * 420)
          })
        })
        break
    }
    void t
  }

  // the prologue sits before the film's own clock, so it needs its own cue
  let lastRoom = -1
  let padGain = null
  const padVoices = []
  let indoors = 0


  return {
    get muted () { return muted },
    get fired () { return fired },
    get nodeCount () { return started ? PERSISTENT_NODES + voices * 2 : 0 },

    /**
     * The room the film opens in: the low hum of a television left on, and
     * the occasional murmur of its credits music through a wall.
     * Safe to call every frame; it rations itself.
     */
    room (q) {
      // Recorded before the rationing guard below: how muffled the room is
      // must track him going indoors on every frame, not only on the frames
      // that happen to trigger a new room tone.
      indoors = 1 - Math.max(0, Math.min(1, q))
      if (!started || muted || !ac) return
      if (lastRoom >= 0 && q - lastRoom < 0.10) return
      lastRoom = q
      voice(() => {
        noiseBurst(1.5, 700, 0.10)                  // room tone
        tone(330 + Math.random() * 90, 1.2, 0.055, 'triangle')
      })
    },



    start () {
      if (started || muted || !AudioCtor) return
      ac = new AudioCtor()
      master = ac.createGain()
      master.gain.value = 1
      master.connect(ac.destination)
      buildBed()
      started = true
      ac.resume?.()
    },

    setMute (v) {
      muted = !!v
      try { store?.setItem?.(MUTE_KEY, muted ? '1' : '0') } catch { /* storage denied */ }
      if (master) master.gain.value = muted ? 0 : 1
    },

    /**
     * One cracker going off in the sky, called by the layer that drew it.
     * `size` is the burst's own scale and `far` how high and distant it
     * sits, so a big low one cracks and a small high one just ticks.
     */
    pop (size = 0.5, far = 0.5) {
      if (!started || muted || !ac) return
      const near = 1 - clamp01(far)
      const gain = (0.05 + 0.16 * clamp01(size)) * (0.45 + 0.55 * near)
      voice(() => {
        noiseBurst(0.03 + Math.random() * 0.05, 1100 + Math.random() * 2600, gain)
        if (size > 0.8) noiseBurst(0.12, 240 + Math.random() * 160, gain * 0.7)
        // distance: the sound arrives after the light
        if (far > 0.5) {
          setTimeout(() => {
            if (!ac || muted) return
            noiseBurst(0.18, 300, gain * 0.35)
          }, 80 + far * 180)
        }
      })
    },

    /** Fire one event by id. For verifying that nothing in the film is silent. */
    playFor (id) {
      const ev = EVENTS.find(e => e.id === id)
      if (!ev || !started || muted || !ac) return false
      play(ev, ev.t)
      return true
    },

    /**
     * The ember, touched. This is the moment the whole film lands on, so it
     * is built like a real firework rather than a noise: the shell breaks,
     * the sound of it reaches you a beat later because the thing is across
     * a yard, the debris crackles down, and it rolls off the buildings
     * before the phrase resolves under it.
     */
    burst () {
      if (!started || muted || !ac) return
      const at = (ms, fn) => setTimeout(() => { if (ac && !muted) fn() }, ms)

      // --- and under all of it, the tune, sung through ---
      //
      // Bell-like, with a low note under every phrase. It starts a beat
      // after the shell so the bang has the moment to itself, and it
      // runs for about half a minute, which is the length of the hold.
      let when = MOTIF_BEAT
      let bar = 0
      for (const [f, beats] of FINALE_TUNE) {
        const t0 = when
        when += beats * MOTIF_BEAT
        at(t0, () => {
          const dur = Math.max(0.7, beats * (MOTIF_BEAT / 1000) * 1.7)
          tone(f, dur, 0.070, 'sine')              // the voice
          tone(f * 2, dur * 0.45, 0.020, 'triangle')  // its bell
          tone(f * 0.5, dur * 1.2, 0.034, 'sine')     // and its weight
        })
        bar += beats
        // a bass note at the top of each four-beat bar, so it is an
        // arrangement rather than a line of single notes
        if (bar % 4 < beats) at(t0, () => tone(f * 0.25, 1.9, 0.052, 'sine'))
      }

      // the shell opening: felt before it is heard
      voice(() => {
        noiseBurst(0.05, 2600, 0.20)        // the flash of it, close to the glass
        noiseBurst(0.09, 760, 0.16)
      })

      // the report, arriving across the yard
      voice(() => at(120, () => {
        noiseBurst(0.055, 420, 0.34)        // the crack
        noiseBurst(0.22, 170, 0.26)         // its body
        tone(78, 0.45, 0.10, 'sine')        // the thump you feel
      }))

      // the debris: a long irregular crackle falling away
      voice(() => {
        for (let i = 0; i < 16; i++) {
          at(260 + i * 95 + Math.random() * 110, () => {
            const far = i / 16
            noiseBurst(0.04 + Math.random() * 0.07,
              1600 + Math.random() * 3400,
              0.13 * (1 - far * 0.75))
          })
        }
      })

      // and it rolls off the buildings
      voice(() => {
        at(360, () => noiseBurst(0.7, 300, 0.09))
        at(700, () => noiseBurst(0.9, 230, 0.055))
        at(1150, () => noiseBurst(1.1, 180, 0.032))
      })

      // the phrase, landing under all of it
      voice(() => {
        ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          at(520 + i * 300, () => {
            tone(f, 2.6, 0.16, 'sine')
            tone(f * 2, 1.5, 0.055, 'triangle')
          })
        })
      })
    },

    update (t, jump = 0) {
      if (!started || muted) {
        // Still walk the timeline. Without this, un-muting at 23:58 would play
        // the whole evening's sound in a single frame.
        for (const ev of EVENTS) {
          if (ev.t <= t && !fired.has(ev.id)) skipped.add(ev.id)
        }
        prevT = t
        return
      }

      if (bed) bed.gain.value = bedGain(t)
      if (padGain) padGain.gain.value = padGainAt(t)
      if (bedFilter) bedFilter.frequency.value = bedFilterHz(t)

      const beat = beatAt(t)
      const bigJump = jump > JUMP_LIMIT

      for (const ev of EVENTS) {
        if (fired.has(ev.id) || skipped.has(ev.id)) continue
        if (ev.t > t) continue
        if (bigJump) {
          // A flick must not fire the whole film at once. Everything scrolled
          // past is marked as missed, and only the beat you landed in sounds.
          if (beatAt(ev.t).name !== beat.name) { skipped.add(ev.id); continue }
        }
        fired.add(ev.id)
        play(ev, t)
      }
      prevT = t
    },

    get prevT () { return prevT },

    dispose () {
      ac?.close?.()
      ac = null
      started = false
    }
  }
}
