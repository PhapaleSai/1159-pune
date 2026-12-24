// Boot. One rAF loop drives three acts -- the room, the film, the ember -- from
// one scroll position.
import { createRenderer } from './scene.js'
import { createScroll } from './scroll.js'
import { createTextLayer } from './text.js'
import { createAudio } from './audio.js'
import { prefersReducedMotion } from './a11y.js'
import { createFinale, sampleTextPoints } from './finale.js'
import { filmT, finaleAt } from './timeline.js'
import { FINAL_LINE } from './text.js'

const canvas = document.getElementById('film')
const titleCard = document.getElementById('title')
const muteBtn = document.getElementById('mute')
const hint = document.getElementById('hint')

const renderer = createRenderer(canvas)
const scroll = createScroll()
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
    const off = document.createElement('canvas')
    off.width = Math.max(320, Math.min(1600, window.innerWidth))
    off.height = Math.round(off.width * 0.42)
    points = sampleTextPoints('Happy New Year\nto you and your family', off, {
      step: off.width > 900 ? 4 : 3,
      fontPx: Math.round(off.height * 0.21)
    })
  } catch {
    points = []
  }
}
resample()
window.addEventListener('resize', resample)

renderer.draw(0)
text.update(0, 0, false)

let running = false

function begin (withSound) {
  if (running) return
  running = true

  // Lift the card and free the scroll FIRST: if audio construction throws, as
  // it does in locked-down WebViews, the film must still be reachable.
  hint.hidden = false
  titleCard.classList.add('title--gone')
  setTimeout(() => { titleCard.hidden = true }, 950)
  scroll.release()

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
function tryTouch () {
  if (!running) return
  if (finale.touch()) {
    finale.points = points
    try { audio.burst?.() } catch { /* silent film */ }
  }
}
window.addEventListener('pointerdown', tryTouch)
window.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') tryTouch()
})

function frame (now) {
  const seconds = now / 1000
  const { t: s, jump } = scroll.read(seconds)
  finale.update(finaleAt(s), seconds)
  renderer.setExtra({ finaleState: finale, clock: seconds })
  renderer.draw(s)
  // the film's own position, for tooling to wait on
  canvas.dataset.s = s.toFixed(4)
  text.update(s, finale.progress, finale.ember.waiting && !finale.burst)
  audio.update(filmT(s), jump)
  if (s > 0.03 && !hint.hidden) hint.hidden = true
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

void FINAL_LINE
