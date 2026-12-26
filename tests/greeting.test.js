import { test, expect } from 'vitest'
import { greetingLayout, lineAt, drawGreeting } from '../src/layers/greeting.js'
import { hillLayout } from '../src/layers/hilltop.js'
import { fakeCtx } from './helpers/fakeCtx.js'

/** Garamond is about 0.43em a letter; the fake context has to know the size. */
function sized () {
  const ctx = fakeCtx()
  ctx.measureText = (t) => ({ width: t.length * 0.43 * parseFloat(ctx.font) })
  return ctx
}

test('the greeting is big, on screen, and clear of his raised hands', () => {
  for (const [w, h] of [[1850, 960], [1366, 768], [420, 900], [360, 640]]) {
    const ctx = sized()
    const lay = greetingLayout(ctx, w, h)
    const big = lay.filter(l => l.role === 'big')
    expect(big[0].size).toBeGreaterThan(Math.min(w, h) * 0.13)
    for (const l of lay) {
      ctx.font = `${l.size}px x`
      expect(ctx.measureText(l.text).width).toBeLessThan(w * 0.97)
      expect(l.y - l.size * 0.8).toBeGreaterThan(0)
    }
    const { boy, H } = hillLayout(w, h)
    expect(lay[lay.length - 1].y).toBeLessThan(boy.y - H * 0.60)
  }
})

test('it says exactly what it was asked to say', () => {
  const ctx = sized()
  drawGreeting(ctx, { w: 1850, h: 960, clock: 1, reduced: true, finaleState: { burst: true, progress: 1, epilogue: 0 } })
  expect(ctx.texts.join(' ')).toBe('Wishing you a very ❤️ 🎉 Happy New Year 🎊 to you and your family 🤗❤️')
})

test('the lines land in order and are all solid at the end', () => {
  expect(lineAt(0, 0.45)).toBeGreaterThan(lineAt(1, 0.45))
  for (let i = 0; i < 4; i++) expect(lineAt(i, 0.88)).toBe(1)
})
