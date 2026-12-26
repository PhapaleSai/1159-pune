// Boot. One rAF loop drives three acts -- the room, the film, the ember.
// The film plays itself and waits for you at each scene break; it is not
// dragged through with a scrollbar.
import { createRenderer } from './scene.js'
import { createProjector } from './projector.js'
import { cardAt, createTextLayer } from './text.js'
import { createAudio } from './audio.js'
import { prefersReducedMotion } from './a11y.js'
import { createFinale, sampleTextPoints } from './finale.js'
import { crackerBursts, poppedIndices } from './layers/crackers.js'
import { filmT, finaleAt, prologueAt, roomAt } from './timeline.js'
import { FINAL_LINE, GREETING } from './text.js'
import { fogAt } from './layers/balcony.js'

const canvas = document.getElementById('film')
const titleCard = document.getElementById('title')
const muteBtn = document.getElementById('mute')
const replayBtn = document.getElementById('replay')
replayBtn?.addEventListener('click', () => {
  // Straight back to the first frame, behind the curtain, rather than a
  // page reload: the audio graph is already running and tearing it down
  // would cost the viewer the browser's sound permission all over again.
  location.reload()
})

const renderer = createRenderer(canvas)
const projector = createProjector()
const text = createTextLayer(document.getElementById('text'))
const finale = createFinale()

let audio
try {
  audio = createAudio()
} catch {
  audio = { muted: true, start () {}, setMute () {}, update () {} }
}

const reduced = prefersReducedMotion()
renderer.setReduced(reduced)

// The message is sampled into particles once, from an offscreen canvas. Resize
// re-samples so the sparks always spell it at the right size.
let points = []
let greetingImage = null     // the very canvas the points came from
function resample () {
  try {
    // Sample at a fixed high resolution, independent of the viewport: the
    // glyph strokes have to be several pixels wide or the sparks never
    // resolve into words.
    const off = document.createElement('canvas')
    off.width = 1400
    off.height = 700
    points = sampleTextPoints(GREETING, off, {
      step: 3,
      fontPx: 134,
      // Denser than it looks like it needs to be. Below roughly a thousand
      // sparks the letters stop being letters and become a texture that you
      // can tell IS writing without being able to read it.
      max: window.innerWidth < 500 ? 1250 : 1750
    })
    // Kept, not thrown away: it is drawn back over the sparks at the end
    // so the greeting is made of real letterforms in exact register, and
    // not of dots you have to decode.
    greetingImage = off
  } catch {
    points = []
    greetingImage = null
  }
}
resample()
// re-sample once the handwriting face has loaded: sampled against the fallback
// it spells the message in the wrong letterforms
if (document.fonts?.ready) document.fonts.ready.then(resample).catch(() => {})
window.addEventListener('resize', resample)

renderer.draw(0)
text.update(0, 0, false)

let running = false

/** How long the curtain hangs closed, then how long it takes to clear the
 *  frame. The second must match the CSS transition. */
const CURTAIN_HOLD_MS = 700
const CURTAIN_MS = 2400
const curtains = document.getElementById('curtains')

function begin (withSound) {
  if (running) return
  running = true

  // Lift the card and free the scroll FIRST: if audio construction throws, as
  // it does in locked-down WebViews, the film must still be reachable.
  titleCard.classList.add('title--gone')
  setTimeout(() => { titleCard.hidden = true }, 950)

  // The house curtain goes up WITH the card, so the plain little page gives
  // way to a closed theatre, and only then does it open. The film starts
  // behind it and is already running when the panels part -- the same way a
  // projector is already running when the curtain goes.
  curtains.hidden = false
  // A beat closed before it moves. Opening immediately means nobody sees
  // the theatre at all -- the panels are already leaving by the time the
  // eye arrives, and the whole gesture is wasted.
  setTimeout(() => curtains.classList.add('curtains--open'), CURTAIN_HOLD_MS)
  setTimeout(() => { curtains.hidden = true }, CURTAIN_HOLD_MS + CURTAIN_MS + 300)

  // Behind a closed curtain the film is playing to nobody, and the first
  // title card -- "30 December" -- was over before the panels had cleared.
  // It starts as the curtain opens.
  setTimeout(() => projector.start(), CURTAIN_HOLD_MS + CURTAIN_MS * 0.45)

  try {
    audio.setMute(!withSound)
    if (withSound) audio.start()
  } catch (err) {
    console.warn('audio unavailable; playing silent', err)
  }

  // not until the curtain has cleared: it was floating on the velvet
  setTimeout(() => { muteBtn.hidden = false }, CURTAIN_HOLD_MS + CURTAIN_MS * 0.55)
  muteBtn.textContent = audio.muted ? 'sound off' : 'sound on'
  muteBtn.setAttribute('aria-label', audio.muted ? 'Unmute sound' : 'Mute sound')
}

document.getElementById('start').addEventListener('click', () => begin(true))
document.getElementById('start-silent').addEventListener('click', () => begin(false))

muteBtn.addEventListener('click', (e) => {
  e.stopPropagation()
  const next = !audio.muted
  try {
    audio.setMute(next)
    if (!next) audio.start()
  } catch (err) {
    console.warn('audio unavailable', err)
  }
  muteBtn.textContent = next ? 'sound off' : 'sound on'
  muteBtn.setAttribute('aria-label', next ? 'Unmute sound' : 'Mute sound')
})

// Touching the ember. Anywhere on the glass will do -- asking for a precise tap
// on a pulsing dot would be a game, and this is not one.
/**
 * One gesture does both jobs: it turns the page between scenes, and at the
 * very end it is the touch that sets the firework off.
 */
function tap () {
  if (!running) return
  if (projector.advance()) return
  if (finale.touch()) {
    finale.points = points
    finale.image = greetingImage
    try { audio.burst?.() } catch { /* silent film */ }
  }
}
window.addEventListener('pointerdown', tap)
window.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap() }
})

// A development hook, off unless the URL asks for it: jump straight to a
// position in the film. Checking one frame otherwise means playing the two
// minutes in front of it.
let seekTo = null
if (typeof location !== 'undefined' && /(^|[?&])dev\b/.test(location.search)) {
  window.__seek = (v) => { seekTo = Math.max(0, Math.min(0.9999, Number(v) || 0)) }
}

let lastNow = null
let prevBursts = []
// a cracker night is busy, but not every frame: this rations the pops
const POP_RATE = 6
const POP_MAX = 5
let popBudget = POP_MAX
function frame (now) {
  const seconds = now / 1000
  const dt = lastNow === null ? 1 / 60 : Math.max(0, seconds - lastNow)
  lastNow = seconds
  let s = projector.update(dt)
  if (seekTo !== null) s = seekTo

  finale.update(finaleAt(s), seconds)
  // the prompt to go on: only once the film has actually stopped, and only
  // after a beat, so it never hurries the shot it is sitting under
  const atEmber = s > 0.95
  const askTap = projector.waiting && !atEmber && projector.heldFor > 0.9
  renderer.setExtra({
    card: cardAt(s),
    finaleState: finale,
    clock: seconds,
    askTap,
    heldFor: projector.heldFor
  })
  // the film's own furniture steps aside for the last page
  const ending = finale.epilogue > 0.04
  document.body.classList.toggle('ending', ending)
  if (ending && replayBtn.hidden) replayBtn.hidden = false
  renderer.draw(s)
  // the film's own position, for tooling to wait on
  canvas.dataset.s = s.toFixed(4)
  canvas.dataset.waiting = projector.waiting ? '1' : '0'
  text.update(s, finale.progress, finale.ember.waiting && !finale.burst)
  audio.update(filmT(s), 0)

  // Every cracker you can see makes its own noise, because the sky and the
  // soundtrack now come from the same function.
  const ft = filmT(s)
  if (ft > 0) {
    const bursts = crackerBursts(ft, reduced)
    for (const i of poppedIndices(prevBursts, bursts)) {
      if (popBudget <= 0) break
      popBudget -= 1
      const b = bursts[i]
      audio.pop?.(b.scale, 1 - b.y)
    }
    prevBursts = bursts
  }
  popBudget = Math.min(POP_MAX, popBudget + dt * POP_RATE)
  audio.room(1 - roomAt(s))
  // the same number the fog is drawn with, so what you hear is the weather
  // you can see
  audio.wind?.(fogAt(filmT(s), s))
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

void FINAL_LINE
