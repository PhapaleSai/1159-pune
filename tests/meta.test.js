import { test, expect } from 'vitest'
import { readFileSync } from 'node:fs'

const html = readFileSync('index.html', 'utf8')
const css = readFileSync('src/style.css', 'utf8')

test('index.html carries the required meta', () => {
  expect(html).toMatch(/<title>11:59<\/title>/)
  expect(html).toMatch(/name="robots" content="noindex, nofollow"/)
  expect(html).toMatch(/og:description" content="Wishing you a very Happy New Year to you and your family\./)
  expect(html).toMatch(/manifest\.webmanifest/)
})

test('no reference to the show appears anywhere in the shipped page', () => {
  expect(html).not.toMatch(/jethalal|taarak|chashmah|gada/i)
})

test('the static first frame needs no JavaScript', () => {
  // The door says what it is, plainly, and nothing more.
  expect(html).toMatch(/class="title__text"[^>]*>Welcome to Greeting Card/)
  expect(html).toMatch(/Open without sound/)
})

test('the title card offers a soundless way through', () => {
  expect(html).toMatch(/id="start-silent"/)
  expect(html).toMatch(/id="start"/)
})

test('the curtain is scenery, not content', () => {
  // It must not reach a screen reader, and it must not be in the way of a
  // tap: the film takes taps to advance and the curtain covers the whole
  // frame while it opens.
  expect(html).toMatch(/id="curtains"[^>]*aria-hidden="true"/)
  expect(html).toMatch(/id="curtains"[^>]*hidden/)
  expect(css).toMatch(/\.curtains\s*\{[^}]*pointer-events:\s*none/)
})
