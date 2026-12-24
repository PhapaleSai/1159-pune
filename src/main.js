// Boot. One rAF loop drives three acts -- the room, the film, the ember.
// The film plays itself and waits for you at each scene break; it is not
// dragged through with a scrollbar.
import { createRenderer } from './scene.js'
import { createProjector } from './projector.js'
import { cardAt, createTextLayer } from './text.js'
import { createAudio } from './audio.js'
import { prefersReducedMotion } from './a11y.js'
import { createFinale, sampleTextPoints } from './finale.js'
import { filmT, finaleAt, prologueAt } from './timeline.js'
import { FINAL_LINE } from './text.js'

const canvas = document.getElementById('film')
const titleCard = document.getElementById('title')
const muteBtn = document.getElementById('mute')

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
function resample () {
  try {
    // Sample at a fixed high resolution, independent of the viewport: the
    // glyph strokes have to be several pixels wide or the sparks never
    // resolve into words.
    const off = document.createElement('canvas')
    off.width = 1400
    off.height = 560
    points = sampleTextPoints('Happy New Year\nto you and your family', off, {
      step: 3,
      fontPx: 150,
      max: window.innerWidth < 500 ? 780 : 1100
    })
  } catch {
    points = []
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

function begin (withSound) {
  if (running) return
  running = true

  // Lift the card and free the scroll FIRST: if audio construction throws, as
  // it does in locked-down WebViews, the film must still be reachable.
  titleCard.classList.add('title--gone')
  setTimeout(() => { titleCard.hidden = true }, 950)
  projector.start()

  try {
    audio.setMute(!withSound)
    if (withSound) audio.start()
  } catch (err) {
    console.warn('audio unavailable; playing silent', err)
  }

  muteBtn.hidden = false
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
    try { audio.burst?.() } catch { /* silent film */ }
  }
}
window.addEventListener('pointerdown', tap)
window.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap() }
})

let lastNow = null
function frame (now) {
  const seconds = now / 1000
  const dt = lastNow === null ? 1 / 60 : Math.max(0, seconds - lastNow)
  lastNow = seconds
  const s = projector.update(dt)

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
  renderer.draw(s)
  // the film's own position, for tooling to wait on
  canvas.dataset.s = s.toFixed(4)
  canvas.dataset.waiting = projector.waiting ? '1' : '0'
  text.update(s, finale.progress, finale.ember.waiting && !finale.burst)
  audio.update(filmT(s), 0)
  if (prologueAt(s) > 0.02) audio.room(1 - prologueAt(s))
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

void FINAL_LINE
