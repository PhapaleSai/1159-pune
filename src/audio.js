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

export const EVENTS = [
  { id: 'dog-1',          t: 0.08, kind: 'dog' },
  { id: 'cracker-far-1',  t: 0.20, kind: 'cracker' },
  { id: 'bell-1',         t: 0.30, kind: 'bell' },    // Parvati, across the haze
  { id: 'anar',           t: 0.37, kind: 'anar' },    // ambience, not scoring
  { id: 'cracker-far-2',  t: 0.38, kind: 'cracker' },
  { id: 'dog-2',          t: 0.46, kind: 'dog' },
  { id: 'cracker-far-3',  t: 0.58, kind: 'cracker' },
  { id: 'bell-2',         t: 0.66, kind: 'bell' },
  { id: 'dog-3',          t: 0.72, kind: 'dog' },
  { id: 'cracker-far-4',  t: 0.80, kind: 'cracker' },
  { id: 'crackers-wall',  t: 0.92, kind: 'cracker' },
  { id: 'piano',          t: 0.93, kind: 'piano' }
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
      case 'dog':
        voice(() => noiseBurst(0.22, 640, 0.17))
        break
      case 'bell':
        // three detuned partials, long decay, very low gain
        voice(() => {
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
        const n = wall ? 4 : 3
        const rounds = wall ? 9 : 1
        voice(() => {
          for (let round = 0; round < rounds; round++) {
            // spread over time: a wall of crackers, not fifty nodes in one frame
            setTimeout(() => {
              if (!ac || muted) return
              for (let i = 0; i < n; i++) {
                const dur = 0.03 + Math.random() * 0.05
                const g = (wall ? 0.26 : 0.11) * (0.5 + Math.random() * 0.5)
                noiseBurst(dur, 900 + Math.random() * 2400, g)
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

  return {
    get muted () { return muted },

    /**
     * The room the film opens in: the low hum of a television left on, and
     * the occasional murmur of its credits music through a wall.
     * Safe to call every frame; it rations itself.
     */
    room (q) {
      if (!started || muted || !ac) return
      if (lastRoom >= 0 && q - lastRoom < 0.10) return
      lastRoom = q
      voice(() => {
        noiseBurst(1.5, 700, 0.10)                  // room tone
        tone(330 + Math.random() * 90, 1.2, 0.055, 'triangle')
      })
    },

    /**
     * The ember, touched. One sharp crack close to the glass, then the
     * shimmer of it opening out, then the phrase resolving.
     */
    burst () {
      if (!started || muted || !ac) return
      voice(() => {
        noiseBurst(0.07, 1400, 0.30)                // the crack
        noiseBurst(0.06, 420, 0.22)                 // its body
      })
      voice(() => {
        // the shimmer, spreading
        for (let i = 0; i < 7; i++) {
          setTimeout(() => {
            if (!ac || muted) return
            noiseBurst(0.10 + Math.random() * 0.18, 2200 + Math.random() * 2600, 0.10)
          }, 90 + i * 85 + Math.random() * 70)
        }
      })
      voice(() => {
        // and the phrase lands under it
        ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
          setTimeout(() => {
            if (!ac || muted) return
            tone(f, 2.4, 0.16, 'sine')
            tone(f * 2, 1.4, 0.055, 'triangle')
          }, i * 300)
        })
      })
    },
    get fired () { return fired },
    get nodeCount () { return started ? PERSISTENT_NODES + voices * 2 : 0 },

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
