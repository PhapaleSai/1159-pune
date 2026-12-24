// Boot: the title card gates the film, and one rAF loop drives picture and sound
// from the same scroll position.
import { createRenderer } from './scene.js'
import { createScroll } from './scroll.js'
import { createTextLayer } from './text.js'
import { createAudio } from './audio.js'
import { prefersReducedMotion } from './a11y.js'

const canvas = document.getElementById('film')
const titleCard = document.getElementById('title')
const muteBtn = document.getElementById('mute')
const hint = document.getElementById('hint')

const renderer = createRenderer(canvas)
const scroll = createScroll()
const text = createTextLayer(document.getElementById('text'))
let audio
try {
  audio = createAudio()
} catch {
  // storage or Web Audio denied outright: a silent film still plays
  audio = { muted: true, start () {}, setMute () {}, update () {} }
}

const reduced = prefersReducedMotion()
renderer.setReduced(reduced)

// First frame under the title card, so the film is already there when it lifts.
renderer.draw(0)
text.update(0)

let running = false

function begin (withSound) {
  if (running) return
  running = true

  // Lift the card and free the scroll FIRST. If audio construction throws --
  // locked-down WebViews and hardware context limits both do it, on exactly
  // the browser this will be opened in -- the film must still be reachable.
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

muteBtn.addEventListener('click', () => {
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

function frame () {
  const { t, jump } = scroll.read()
  renderer.draw(t)
  text.update(t)
  audio.update(t, jump)
  if (t > 0.04 && !hint.hidden) hint.hidden = true
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
