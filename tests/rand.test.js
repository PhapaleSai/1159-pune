import { test, expect } from 'vitest'
import { mulberry32, seededAt } from '../src/core/rand.js'

test('seededAt is stable and spread', () => {
  expect(seededAt(7, 1)).toBe(seededAt(7, 1))
  expect(seededAt(7, 1)).not.toBe(seededAt(7, 2))
  const xs = Array.from({ length: 200 }, (_, i) => seededAt(i, 0))
  expect(Math.min(...xs)).toBeLessThan(0.1)
  expect(Math.max(...xs)).toBeGreaterThan(0.9)
})

test('mulberry32 is deterministic for a seed', () => {
  const a = mulberry32(42), b = mulberry32(42)
  const seqA = [a(), a(), a()], seqB = [b(), b(), b()]
  expect(seqA).toEqual(seqB)
  seqA.forEach(v => { expect(v).toBeGreaterThanOrEqual(0); expect(v).toBeLessThan(1) })
})
