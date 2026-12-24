// @vitest-environment jsdom
import { test, expect } from 'vitest'
import { createTextLayer, countdownAt, BEAT_DESCRIPTIONS, FINAL_LINE, FINAL_YEAR } from '../src/text.js'
import { BEATS, formatClock } from '../src/core/beats.js'

test('the final line is exact', () => {
  const root = document.createElement('div')
  const layer = createTextLayer(root)
  layer.update(1)
  expect(root.textContent).toContain('Happy New Year to you and your family.')
  expect(root.textContent).toContain('2027')
  expect(FINAL_LINE).toBe('Happy New Year to you and your family.')
  expect(FINAL_YEAR).toBe('2027')
})

test('no name, no personalisation, no show reference anywhere', () => {
  const root = document.createElement('div')
  const layer = createTextLayer(root)
  const all = Array.from({ length: 101 }, (_, i) => {
    layer.update(i / 100)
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

test('the final line wraps rather than overflowing at 320px', () => {
  const root = document.createElement('div')
  root.style.width = '320px'
  createTextLayer(root).update(1)
  expect(root.querySelector('.final').style.overflowWrap).toBe('break-word')
})

test('beat descriptions exist for every beat', () => {
  expect(Object.keys(BEAT_DESCRIPTIONS).length).toBe(BEATS.length)
  BEATS.forEach(b => expect(BEAT_DESCRIPTIONS[b.name]).toBeTruthy())
})

test('the clock is on screen through the film and reads 00:00 at the end', () => {
  const root = document.createElement('div')
  const layer = createTextLayer(root)
  layer.update(0.3)
  expect(root.querySelector('.clock').textContent).toBe(formatClock(0.3))
  expect(root.querySelector('.clock').textContent).toMatch(/^23:3\d$/)
  layer.update(1)
  expect(root.querySelector('.clock').textContent).toBe('00:00')
})

test('screen-reader copy describes every beat regardless of scroll', () => {
  const root = document.createElement('div')
  createTextLayer(root).update(0)
  const sr = root.querySelector('.sr-film').textContent
  expect(sr).toContain('Happy New Year to you and your family.')
  BEATS.forEach(b => expect(sr).toContain(BEAT_DESCRIPTIONS[b.name]))
})
