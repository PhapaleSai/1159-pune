import { test, expect } from 'vitest'
import { createAudio, EVENTS, MOTIF, FINALE_TUNE, ARRANGEMENTS, notesFor, sectionAt } from '../src/audio.js'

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

/** An audio object on a context we can wind forward by hand. */
function rig () {
  const ac = new FakeCtx()
  const a = createAudio({ AudioCtor: function () { return ac }, store: null })
  a.start()
  return { ac, a }
}

test('starting the sound makes no sound', () => {
  // It used to start a noise bed, a hiss and a drone, for ever.
  const { ac } = rig()
  expect(ac.made.filter(n => n.kind === 'osc' || n.kind === 'bufsrc')).toEqual([])
})

test('nothing is heard before start is pressed, or while muted', () => {
  let made = 0
  class Counting { constructor () { made++ } }
  const a = createAudio({ AudioCtor: Counting, store: null })
  a.update(0.5, 0.01); a.score(0.5)
  a.setMute(true); a.start(); a.burst(); a.score(0.5); a.pop()
  expect(made).toBe(0)
})

test('events latch, and a jump does not fire them all', () => {
  const { a } = rig()
  a.update(0.13, 0.01)
  const n = a.fired.size
  expect(n).toBeGreaterThan(1)
  a.update(0.05); a.update(0.13)
  expect(a.fired.size).toBe(n)
  const b = rig().a
  b.update(0.98, 0.9)
  expect(b.fired.size).toBe(1)
})

test('unmuting late does not dump the evening in one frame', () => {
  const a = createAudio({ AudioCtor: FakeCtx, store: null })
  a.setMute(true)
  for (let i = 0; i <= 95; i++) a.update(i / 100, 0.01)
  a.setMute(false)
  a.start()
  a.update(0.95, 0.001)
  expect(a.fired.size).toBe(0)
})

test('a browser that denies storage does not break construction', () => {
  const hostile = { getItem () { throw new Error('SecurityError') }, setItem () { throw new Error('SecurityError') } }
  const a = createAudio({ AudioCtor: FakeCtx, store: hostile })
  expect(() => a.setMute(true)).not.toThrow()
})

test('no event in the film is silent', () => {
  for (const ev of EVENTS) {
    const { ac, a } = rig()
    const before = ac.made.length
    a.playFor(ev.id)
    expect(ac.made.length, ev.id).toBeGreaterThan(before)
  }
})

test('the tune is Auld Lang Syne, and the verse comes home', () => {
  expect(MOTIF.map(n => n[0])).toEqual([293.66, 392.00, 392.00, 392.00, 493.88, 440.00, 392.00, 440.00, 493.88])
  expect(FINALE_TUNE.slice(0, 8)).toEqual(MOTIF.slice(0, 8))
  expect(FINALE_TUNE[FINALE_TUNE.length - 1]).toEqual([392.00, 4.0])
})

test('every scene plays it its own way, and the ending is fullest', () => {
  expect([0.1, 0.22, 0.3, 0.45, 0.47, 0.51, 0.55, 0.7].map(s => sectionAt(s))).toEqual(['night', 'morning', 'day', 'ride', 'panipuri', 'cafe', 'ride', 'hill'])
  expect(sectionAt(0.95)).toBe(null)            // quiet while the spark waits
  expect(sectionAt(0.999, true)).toBe('finale')
  for (const k of Object.keys(ARRANGEMENTS)) if (k !== 'finale') expect(ARRANGEMENTS[k].gain).toBeLessThan(ARRANGEMENTS.finale.gain)
})

test('each arrangement ends in a rest', () => {
  for (const k of Object.keys(ARRANGEMENTS)) {
    const { notes, length } = notesFor(k)
    expect(length).toBeGreaterThan(notes[notes.length - 1].at + 0.9)
  }
})

test('the band plays on time and never piles up after a pause', () => {
  const { ac, a } = rig()
  a.score(0.3)
  for (let i = 0; i < 60 * 20; i++) { ac.currentTime += 1 / 60; a.score(0.3) }
  expect(ac.made.length).toBeGreaterThan(100)
  const before = ac.made.length
  ac.currentTime += 600                         // the tab was in the background
  a.score(0.3)
  expect(ac.made.length - before).toBeLessThan(40)
})

test('touching the spark is a real firework', () => {
  const { ac, a } = rig()
  const before = ac.made.length
  a.burst()
  expect(ac.made.length - before).toBeGreaterThan(30)
})

test('happy, angry and sad are different tunes, and the bars add up', () => {
  const tune = (k) => JSON.stringify(ARRANGEMENTS[k].tune)
  expect(new Set(['ride', 'angry', 'sad', 'comic', 'lullaby', 'hill'].map(tune)).size).toBe(6)
  for (const [k, a] of Object.entries(ARRANGEMENTS)) {
    if (!a.tune) continue                       // the rest play Auld Lang Syne
    const beats = a.tune.reduce((n, [, b]) => n + b, 0)
    expect((beats - (a.pickup ?? 0)) % (a.bar ?? 4), k).toBeCloseTo(0)
  }
  // sad is slow, happy is quick
  expect(ARRANGEMENTS.sad.beat).toBeGreaterThan(ARRANGEMENTS.ride.beat)
  for (const { f } of notesFor('comic').notes) expect(f).toBeGreaterThan(0)     // a rest is not a note
})
