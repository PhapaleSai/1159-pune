// Boot. One rAF loop drives three acts -- the room, the film, the ember.
// The film plays itself and waits for you at each scene break; it is not
// dragged through with a scrollbar.
import { createRenderer } from './scene.js'
import { createProjector } from './projector.js'
import { cardAt, createTextLayer } from './text.js'
import { createPace } from './pace.js'
import { createAudio } from './audio.js'
import { prefersReducedMotion } from './a11y.js'
import { createFinale } from './finale.js'
import { crackerBursts, poppedIndices } from './layers/crackers.js'
import { filmT, finaleAt, hillAt } from './timeline.js'
import { cleanName } from './name.js'
import { THOUGHTS, JOKES, deal } from './thoughts.js'

const canvas = document.getElementById('film')
const titleCard = document.getElementById('title')
const muteBtn = document.getElementById('mute')
const replayBtn = document.getElementById('replay')
/** How long the last letter takes to fold up, and when that began. */
const CLOSE_S = 2.2
let closedAt = null
replayBtn?.addEventListener('click', () => {
  // The letter folds itself up, is sealed, and is back on the desk where it
  // was found: the first page again, ready to be opened.
  if (closedAt !== null) return
  closedAt = performance.now() / 1000
  document.body.classList.add('closing')
  try { audio.playFor?.('shut') } catch { /* silent film */ }
  setTimeout(() => location.reload(), reduced ? 300 : (CLOSE_S + 0.9) * 1000)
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

renderer.draw(0)
text.update(0)

// behind the plain little first page, while nothing is moving
setTimeout(() => { try { renderer.prepare() } catch { /* it will be painted when needed */ } }, 400)

let running = false

/** How long the curtain hangs closed, then how long it takes to clear the
 *  frame. The second must match the CSS transition. */
const CURTAIN_HOLD_MS = 2600
const CURTAIN_MS = 2400
const curtains = document.getElementById('curtains')

/** The viewer's own storage, or nothing at all in a locked-down browser. */
function safeStorage (kind) {
  try { return window[kind] } catch { return undefined }
}
const nameBox = document.getElementById('name')
// opening it again should not have to ask twice
try { nameBox.value = cleanName(safeStorage('sessionStorage')?.getItem('name')) } catch { /* never mind */ }

/** Who it is for, and what the last page will say to them. */
const viewer = { name: '', thought: '', joke: '' }

function begin () {
  if (running) return
  running = true

  viewer.name = cleanName(nameBox.value)
  try { safeStorage('sessionStorage')?.setItem('name', viewer.name) } catch { /* never mind */ }
  viewer.thought = deal(THOUGHTS, 'thoughts-seen', safeStorage('localStorage'))
  viewer.joke = deal(JOKES, 'jokes-seen-3', safeStorage('localStorage'))
  nameBox.blur()                                  // puts a phone's keyboard away
  const forWhom = document.getElementById('for')
  if (viewer.name) {
    const mark = document.createElement('mark')
    mark.textContent = viewer.name              // as text: it is whatever they typed
    forWhom.replaceChildren(mark, ', this one is for you')
  } else forWhom.textContent = 'This one is for you'
  const dust = document.getElementById('dust')
  for (let i = 0; i < 46; i++) {
    const a = i * 2.399
    const r = 18 + (i * 37 % 46)
    const speck = document.createElement('i')
    speck.style.setProperty('--x', `${(Math.cos(a) * r).toFixed(1)}vmax`)
    speck.style.setProperty('--y', `${(Math.sin(a) * r * 0.7).toFixed(1)}vmax`)
    speck.style.animationDelay = `${(i % 9) * 60}ms`
    dust.append(speck)
  }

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
    audio.setMute(false)
    audio.start()
    audio.overture?.()
  } catch (err) {
    console.warn('audio unavailable; playing silent', err)
  }

  // not until the curtain has cleared: it was floating on the velvet
  setTimeout(() => { muteBtn.hidden = false }, CURTAIN_HOLD_MS + CURTAIN_MS * 0.55)
  muteBtn.textContent = audio.muted ? 'sound off' : 'sound on'
  muteBtn.setAttribute('aria-label', audio.muted ? 'Unmute sound' : 'Mute sound')
}

document.getElementById('door').addEventListener('submit', (e) => { e.preventDefault(); begin() })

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
    try { audio.burst?.() } catch { /* silent film */ }
  }
}
window.addEventListener('pointerdown', tap)
window.addEventListener('keydown', (e) => {
  // before the film starts these keys belong to the name box
  if (!running || e.target.closest?.('button')) return
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap() }
})

// A development hook, off unless the URL asks for it: jump straight to a
// position in the film. Checking one frame otherwise means playing the two
// minutes in front of it.
let seekTo = null
let skipped = 0
if (typeof location !== 'undefined' && /(^|[?&])dev\b/.test(location.search)) {
  window.__seek = (v) => { seekTo = Math.max(0, Math.min(0.9999, Number(v) || 0)) }
  window.__skip = (secs) => { skipped += Number(secs) || 0 }      // on through the way home
}

const pace = createPace()
let lastNow = null
let lastScene = null
let prevBursts = []
// a cracker night is busy, but not every frame: this rations the pops
const POP_RATE = 9
const POP_MAX = 8
let popBudget = POP_MAX
function frame (now) {
  const seconds = now / 1000
  const dt = lastNow === null ? 1 / 60 : Math.max(0, seconds - lastNow)
  lastNow = seconds
  if (running) renderer.setSharp(pace.frame(dt))
  let s = projector.update(dt)
  if (seekTo !== null) s = seekTo

  finale.update(finaleAt(s), seconds + skipped)
  const coda = finale.coda
  // the prompt to go on: only once the film has actually stopped, and only
  // after a beat, so it never hurries the shot it is sitting under
  const atEmber = s > 0.95
  const askTap = projector.waiting && !atEmber && projector.heldFor > 0.9
  renderer.setExtra({
    ...viewer,
    card: cardAt(s),
    finaleState: finale,
    clock: seconds,
    closing: closedAt === null ? 0 : Math.min(1, Math.max(0, (seconds - closedAt) / CLOSE_S)),
    askTap,
    heldFor: projector.heldFor
  })
  // the film's own furniture steps aside for the last page
  const ending = finale.epilogue > 0.04
  document.body.classList.toggle('ending', ending)
  document.body.classList.toggle('homeward', !!coda)
  if (finale.epilogue > 0.9 && replayBtn.hidden) replayBtn.hidden = false
  renderer.draw(s)
  // the film's own position, for tooling to wait on
  canvas.dataset.s = s.toFixed(4)
  canvas.dataset.waiting = projector.waiting ? '1' : '0'
  text.update(s)
  audio.update(filmT(s), 0)
  audio.score?.(running ? s : -1, finale.burst, coda && !ending ? coda.tune : null)
  if (coda && coda.scene !== lastScene) {
    lastScene = coda.scene
    try {
      if (lastScene === 'scold') audio.playFor?.('doorbell')
      if (lastScene === 'comedy') audio.applause?.()
    } catch { /* silent film */ }
  }

  // Every cracker you can see makes its own noise, because the sky and the
  // soundtrack now come from the same function.
  // Outdoors only: indoors you cannot see them, so a crackle there is just
  // an unexplained noise.
  const ft = filmT(s)
  if (hillAt(s) && !finale.burst) {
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
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

