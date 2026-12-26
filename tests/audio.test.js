import { readFileSync } from 'node:fs'
import * as audioModule from '../src/audio.js'
import { test, expect } from 'vitest'
import { createAudio, bedGain, bedFilterHz, EVENTS , padGainAt, MOTIF, FINALE_TUNE } from '../src/audio.js'

/** Minimal Web Audio stand-in that counts the nodes it hands out. */
function FakeCtx () {
  const made = []
  const node = (kind) => {
    const n = {
      kind,
      frequency: param(), detune: param(), gain: param(), Q: param(),
      playbackRate: param(),
      type: 'sine', buffer: null, loop: false,
      connect: () => n, disconnect: () => {}, start: () => {}, stop: () => {}
    }
    made.push(n)
    return n
  }
  const param = () => ({
    value: 0,
    setValueAtTime () { return this },
    linearRampToValueAtTime () { return this },
    exponentialRampToValueAtTime () { return this },
    setTargetAtTime () { return this },
    cancelScheduledValues () { return this }
  })
  this.currentTime = 0
  this.sampleRate = 48000
  this.state = 'running'
  this.destination = { connect: () => {} }
  this.made = made
  this.createGain = () => node('gain')
  this.createOscillator = () => node('osc')
  this.createBiquadFilter = () => node('filter')
  this.createBufferSource = () => node('bufsrc')
  this.createStereoPanner = () => node('panner')
  this.createBuffer = (ch, len) => ({ getChannelData: () => new Float32Array(len), length: len })
  this.resume = () => Promise.resolve()
  this.close = () => Promise.resolve()
}

test('the bed is never silent anywhere in the film', () => {
  for (let i = 0; i <= 100; i++) expect(bedGain(i / 100)).toBeGreaterThan(0)
})

test('events latch and do not re-fire on scroll-back', () => {
  const a = createAudio({ AudioCtor: FakeCtx })
  a.start()
  a.update(0.35, 0.01)
  const n = a.fired.size
  expect(n).toBeGreaterThan(0)
  a.update(0.20, 0.15)
  a.update(0.35, 0.15)
  expect(a.fired.size).toBe(n)
})

test('a fast flick does not fire every event at once', () => {
  const a = createAudio({ AudioCtor: FakeCtx })
  a.start()
  a.update(0.95, 0.85)
  expect(a.fired.size).toBeLessThanOrEqual(2)
})

test('muted path never constructs an AudioContext', () => {
  let made = 0
  class Counting { constructor () { made++ } }
  const a = createAudio({ AudioCtor: Counting })
  a.setMute(true)
  for (let i = 0; i <= 100; i++) a.update(i / 100, 0.01)
  expect(made).toBe(0)
})

test('the gag is never scored, but the television is audible', () => {
  // The gag runs 0.385 -> 0.625 in film time. It is never SCORED: no sting
  // on the fall, no music telling you it was funny -- it lands on its own
  // or not at all.
  //
  // An audience is a different thing. He is watching a television now, not
  // a neighbour through a window, and a programme with an audience on it is
  // what a television sounds like. It is diegetic: it says "that is a TV",
  // which the picture alone cannot.
  const ids = EVENTS.filter(e => e.t >= 0.385 && e.t <= 0.625).map(e => e.id)
  expect(ids).toContain('anar')
  expect(ids.some(i => /thump|fall|clatter|plate|sting/.test(i))).toBe(false)
  expect(ids.some(i => /laugh/.test(i))).toBe(true)
})

test('node count stays within budget', () => {
  const a = createAudio({ AudioCtor: FakeCtx })
  a.start()
  a.update(0.95, 0.01)
  expect(a.nodeCount).toBeLessThanOrEqual(12)
})

test('crackers build across the hour and the piano only plays at midnight', () => {
  const crackers = EVENTS.filter(e => e.kind === 'cracker')
  expect(crackers.length).toBeGreaterThan(3)
  expect(Math.min(...crackers.map(e => e.t))).toBeLessThan(0.3)
  const piano = EVENTS.filter(e => e.kind === 'piano')
  expect(piano.length).toBe(1)
  expect(piano[0].t).toBeGreaterThanOrEqual(0.92)
})

test('nothing is heard before start is pressed', () => {
  let made = 0
  class Counting { constructor () { made++ } }
  const a = createAudio({ AudioCtor: Counting })
  a.update(0.5, 0.01)
  expect(made).toBe(0)
  expect(a.fired.size).toBe(0)
})

test('unmuting mid-film does not dump the whole soundtrack in one frame', () => {
  // The title card's quiet option sits right next to a sound toggle, so this
  // is a path a viewer really takes.
  const a = createAudio({ AudioCtor: FakeCtx, store: null })
  a.setMute(true)
  for (let i = 0; i <= 95; i++) a.update(i / 100, 0.01)
  a.setMute(false)
  a.start()
  a.update(0.95, 0.001)
  expect(a.fired.size).toBeLessThanOrEqual(2)
})

test('a locked-down browser that denies storage does not break construction', () => {
  const hostile = { getItem () { throw new Error('SecurityError') }, setItem () { throw new Error('SecurityError') } }
  expect(() => createAudio({ AudioCtor: FakeCtx, store: hostile })).not.toThrow()
  const a = createAudio({ AudioCtor: FakeCtx, store: hostile })
  expect(() => a.setMute(true)).not.toThrow()
})

test('the midnight wall is staggered, not fifty nodes in one frame', () => {
  const ac = new FakeCtx()
  const a = createAudio({ AudioCtor: function () { return ac }, store: null })
  a.start()
  const before = ac.made.length
  a.update(0.93, 0.001)
  expect(ac.made.length - before).toBeLessThan(20)
})

test('touching the firework makes a sound', () => {
  // main.js calls audio.burst() on the touch; optional-chained, a missing
  // method is a silent no-op and the payoff of the whole film is silent.
  const a = createAudio({ AudioCtor: FakeCtx })
  a.start()
  const before = a.nodeCount
  a.burst()
  expect(a.nodeCount).toBeGreaterThan(before)
})

test('the burst respects mute', () => {
  const a = createAudio({ AudioCtor: FakeCtx })
  a.setMute(true)
  a.start()
  expect(() => a.burst()).not.toThrow()
  expect(a.nodeCount).toBe(0)
})

test('prologue room tone plays before the film starts', () => {
  // the prologue sits at filmT === 0, so without its own cue the room is
  // silent until the window
  const a = createAudio({ AudioCtor: FakeCtx })
  a.start()
  const before = a.nodeCount
  a.room(0.3)
  expect(a.nodeCount).toBeGreaterThan(before)
})

test('the bed sits where a phone speaker can reproduce it', () => {
  // Measured on the deployed build: 95-99% of output energy was under 300Hz,
  // which a phone or laptop speaker cannot produce at all. The film was
  // silent on every device it was actually made for.
  for (let i = 0; i <= 10; i++) expect(bedFilterHz(i / 10)).toBeGreaterThan(450)
})

test('the mix is loud enough to hear without headphones', () => {
  // -29 dBFS measured; an ambient film mix wants roughly -18
  for (let i = 0; i <= 10; i++) expect(bedGain(i / 10)).toBeGreaterThan(0.26)
})

test('no event in the film is silent', () => {
  // an event whose kind has no case in play() fires and makes nothing
  for (const ev of EVENTS) {
    // a fresh context per event: voices are pooled, and a shared one would
    // run out of them and report a real sound as silence
    const a = createAudio({ AudioCtor: FakeCtx })
    a.start()
    const before = a.nodeCount
    a.playFor(ev.id)
    expect(a.nodeCount, `${ev.id} (${ev.kind}) made no sound`).toBeGreaterThan(before)
  }
})

test('nothing in the film has the same voice twice', () => {
  // repeated kinds must differ, or the night sounds like a loop
  const seen = new Set()
  for (const ev of EVENTS) {
    const voice = `${ev.kind}:${ev.v ?? 0}`
    expect(seen.has(voice), `${ev.id} repeats the voice ${voice}`).toBe(false)
    seen.add(voice)
  }
})

test("the anar's sound happens when the anar happens", () => {
  // keyed to the old timeline it went off while the camera was elsewhere
  const anar = EVENTS.find(e => e.kind === 'anar')
  expect(anar.t).toBeGreaterThan(0.50)
  expect(anar.t).toBeLessThan(0.58)
})

test('the firework is built from more than one sound', () => {
  // the payoff of the film: a single noise burst is not a firework
  const a = createAudio({ AudioCtor: FakeCtx })
  a.start()
  const before = a.nodeCount
  a.burst()
  expect(a.nodeCount - before).toBeGreaterThanOrEqual(6)
})



test('nothing in the cue list is a sound synthesis cannot make', () => {
  // A dog, a scooter and a car horn are all extremely specific sounds, and
  // noise bursts shaped like them land somewhere between "wrong animal"
  // and "fault on the line". Tones, bells, crowds and explosions are what
  // an oscillator and a noise buffer are actually good at, so the film is
  // scored out of those.
  const kinds = new Set(EVENTS.map(e => e.kind))
  for (const bad of ['dog', 'scooter', 'horn']) expect(kinds.has(bad)).toBe(false)
})

test('the film has a theme, and it comes back', () => {
  // One short phrase, heard three times. It is the difference between a
  // set of sound effects and a score.
  const motifs = EVENTS.filter(e => e.kind === 'motif')
  expect(motifs.length).toBeGreaterThanOrEqual(3)
  expect(motifs[0].t).toBeLessThan(0.25)
  expect(motifs[motifs.length - 1].t).toBeGreaterThan(0.6)
})

test('the pad comes in gently and never leads', () => {
  expect(padGainAt(0)).toBeLessThan(padGainAt(0.5))
  expect(padGainAt(0.5)).toBeLessThan(padGainAt(1))
  // quiet enough that a cue always sits on top of it
  for (let i = 0; i <= 10; i++) expect(padGainAt(i / 10)).toBeLessThan(0.12)
})

test('the morning sounds like a morning', () => {
  // The film gained a daylight scene; a daylight scene with night
  // ambience under it is just the night scene painted a lighter colour.
  const kinds = EVENTS.filter(e => e.t > 0.07 && e.t < 0.38).map(e => e.kind)
  expect(kinds).toContain('alarm')
  expect(kinds).toContain('birds')
  // and the alarm is the first thing in it
  const alarm = EVENTS.find(e => e.kind === 'alarm')
  const birds = EVENTS.filter(e => e.kind === 'birds')
  expect(alarm.t).toBeLessThan(birds[0].t)
  expect(birds.length).toBeGreaterThanOrEqual(2)
})

test('the theme is the tune people sing at New Year', () => {
  // Auld Lang Syne: a traditional Scottish melody, long out of copyright,
  // and the one tune that means this night and no other. An invented
  // four-note figure says "a film"; this says "midnight".
  // Opening phrase in G: D | G G G B | A G A B
  const want = [293.66, 392.00, 392.00, 392.00, 493.88, 440.00, 392.00, 440.00, 493.88]
  expect(MOTIF.map(n => n[0])).toEqual(want)
  // and it is sung, not strummed: the notes are not all the same length
  const lens = new Set(MOTIF.map(n => n[1]))
  expect(lens.size).toBeGreaterThan(1)
})

test('there is no wind layer', () => {
  // Synthesised wind is band-passed noise, and band-passed noise sounds
  // like band-passed noise. It added hiss and told you nothing.
  expect(typeof audioModule.WIND_MAX).toBe('undefined')
  const src = readFileSync(new URL('../src/audio.js', import.meta.url), 'utf8')
  expect(src).not.toMatch(/windNode|windFilter|applyWind/)
})

test('the ending gets the whole tune, not a fragment of it', () => {
  // The greeting is the moment the film has been walking towards. The
  // theme has been a phrase at a time up to here; at the end it is sung
  // through, both lines of it.
  expect(FINALE_TUNE.length).toBeGreaterThan(MOTIF.length * 2)
  // it starts where the motif starts and comes home to the tonic
  expect(FINALE_TUNE[0][0]).toBeCloseTo(MOTIF[0][0], 1)
  expect(FINALE_TUNE[FINALE_TUNE.length - 1][0]).toBeCloseTo(392.00, 1)   // G
  // and the last note is held
  expect(FINALE_TUNE[FINALE_TUNE.length - 1][1]).toBeGreaterThan(2)
})
