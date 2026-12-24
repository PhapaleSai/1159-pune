// @vitest-environment jsdom
import { test, expect } from 'vitest'
import { createTextLayer, countdownAt, BEAT_DESCRIPTIONS, FINAL_LINE, FINAL_YEAR, CARDS, cardAt } from '../src/text.js'
import { SHOTS } from '../src/film.js'
import { BEATS, formatClock } from '../src/core/beats.js'
import { filmT } from '../src/timeline.js'

test('the final line is exact', () => {
  const root = document.createElement('div')
  const layer = createTextLayer(root)
  layer.update(1, 1)
  // the line is written in the sparks on the canvas; the DOM keeps it for
  // anyone who cannot see them
  expect(root.querySelector('.sr-film').textContent).toContain('Wishing you a very Happy New Year to you and your family.')
  expect(root.textContent).toContain('2027')
  expect(FINAL_LINE).toBe('Wishing you a very Happy New Year to you and your family.')
  expect(FINAL_YEAR).toBe('2027')
})

test('no name, no personalisation, no show reference anywhere', () => {
  const root = document.createElement('div')
  const layer = createTextLayer(root)
  const all = Array.from({ length: 101 }, (_, i) => {
    layer.update(i / 100, 1)
    return root.textContent
  }).join(' ')
  expect(all.toLowerCase()).not.toMatch(/jethalal|taarak|chashmah|gada|akanksha/)
  expect(new URL(location.href).searchParams.get('to')).toBeNull()
})

test('countdown runs 10 down to 1 then stops', () => {
  expect(countdownAt(0.8)).toBeNull()
  expect(countdownAt(0.865)).toBe(10)
  expect(countdownAt(0.915)).toBe(1)
  expect(countdownAt(0.95)).toBeNull()
})

test('the final block stays centred while it rises', () => {
  const root = document.createElement('div')
  const layer = createTextLayer(root)
  layer.update(1, 0.9)
  // setting only translateY would drop the CSS translateX(-50%) and push the
  // year off the right edge
  expect(root.querySelector('.final-wrap').style.transform).toContain('-50%')
})

test('the touch prompt is on the canvas, not floating in HTML over it', () => {
  // There were two of them at once: a faint HTML line saying "touch it"
  // and the label drawn on the ember itself. The canvas one knows where
  // the ember actually is and waits for it to settle; the HTML one sat
  // in a fixed spot and pointed at nothing in particular.
  const root = document.createElement('div')
  createTextLayer(root)
  expect(root.querySelector('.touch-hint')).toBe(null)
})

test('beat descriptions exist for every beat', () => {
  expect(Object.keys(BEAT_DESCRIPTIONS).length).toBe(BEATS.length)
  BEATS.forEach(b => expect(BEAT_DESCRIPTIONS[b.name]).toBeTruthy())
})

test('the clock is on screen through the film and reads 00:00 at the end', () => {
  const root = document.createElement('div')
  const layer = createTextLayer(root)
  layer.update(0.47)
  expect(root.querySelector('.clock').textContent).toBe(formatClock(filmT(0.47)))
  layer.update(1)
  expect(root.querySelector('.clock').textContent).toBe('00:00')
})

test('screen-reader copy describes every beat regardless of scroll', () => {
  const root = document.createElement('div')
  createTextLayer(root).update(0, 0)
  const sr = root.querySelector('.sr-film').textContent
  expect(sr).toContain('Wishing you a very Happy New Year to you and your family.')
  BEATS.forEach(b => expect(sr).toContain(BEAT_DESCRIPTIONS[b.name]))
})

test('title cards hold on black, then clear', () => {
  expect(cardAt(0.012)).toMatchObject({ line: '30 December' })
  expect(cardAt(0.012).alpha).toBeGreaterThan(0.9)
  expect(cardAt(0.10)).toBeNull()          // no words over the picture
  expect(cardAt(0.5)).toBeNull()
})

test('a card lands on a cut, never in the middle of a held shot', () => {
  for (const [a] of CARDS) {
    const onACut = SHOTS.some(sh => Math.abs(sh.at - a) < 0.002)
    expect(onACut).toBe(true)
  }
})
