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
  expect(html).not.toMatch(/without sound/i)
})

test('there is one way in, and it is a letter with a named box', () => {
  expect(html).not.toMatch(/start-silent/)
  expect(html).toMatch(/id="start"/)
  expect(html).toMatch(/volume to max.*headphones.*for better experience/is)
  expect(html).toMatch(/class="letter"/)
  expect(html).toMatch(/id="replay"[^>]*>Close<br \/>card/)       // opened like a letter, closed like one
  expect(html).toMatch(/<label for="name">/)
})

test('the curtain is scenery, not content', () => {
  // It must not reach a screen reader, and it must not be in the way of a
  // tap: the film takes taps to advance and the curtain covers the whole
  // frame while it opens.
  expect(html).toMatch(/id="curtains"[^>]*aria-hidden="true"/)
  expect(html).toMatch(/id="curtains"[^>]*hidden/)
  expect(css).toMatch(/\.curtains\s*\{[^}]*pointer-events:\s*none/)
})
