import { test, expect } from 'vitest'
import { cameraAt, SHOTS } from '../src/camera.js'

test('the film opens close on the room, not on the window', () => {
  expect(cameraAt(0).scale).toBeGreaterThan(1.2)
  expect(cameraAt(0.04).scale).toBeGreaterThan(cameraAt(0.22).scale)
  expect(cameraAt(0.22).scale).toBeCloseTo(1, 2)
})

test('it pushes in on the window across the street for the middle act', () => {
  expect(cameraAt(0.50).scale).toBeGreaterThan(1.6)
  expect(cameraAt(0.53).scale).toBeGreaterThan(cameraAt(0.40).scale)
})

test('it pulls back out again afterwards', () => {
  expect(cameraAt(0.70).scale).toBeLessThan(1.3)
})

test('it is wide again for midnight, looking higher', () => {
  expect(cameraAt(0.90).scale).toBeLessThan(1.3)
  expect(cameraAt(0.90).y).toBeLessThan(cameraAt(0.30).y)
})

test('the camera is a pure function of t and never degenerate', () => {
  for (let i = 0; i <= 200; i++) {
    const c = cameraAt(i / 200)
    expect(c.scale).toBeGreaterThanOrEqual(1)
    expect(c.scale).toBeLessThanOrEqual(2.5)
    expect(c.x).toBeGreaterThan(0)
    expect(c.x).toBeLessThan(1)
    expect(Number.isFinite(c.y)).toBe(true)
  }
  expect(cameraAt(0.5)).toEqual(cameraAt(0.5))
  expect(SHOTS.length).toBeGreaterThanOrEqual(6)
})

test('shots are ordered and cover the whole film', () => {
  expect(SHOTS[0].t).toBe(0)
  expect(SHOTS.at(-1).t).toBe(1)
  SHOTS.slice(1).forEach((s, i) => expect(s.t).toBeGreaterThan(SHOTS[i].t))
})
