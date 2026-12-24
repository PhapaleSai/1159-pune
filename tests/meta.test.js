import { test, expect } from 'vitest'
import { readFileSync } from 'node:fs'

const html = readFileSync('index.html', 'utf8')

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
  expect(html).toMatch(/class="title__text"[^>]*>11:59/)
  expect(html).toMatch(/Best with headphones/)
})

test('the title card offers a soundless way through', () => {
  expect(html).toMatch(/id="start-silent"/)
  expect(html).toMatch(/id="start"/)
})
