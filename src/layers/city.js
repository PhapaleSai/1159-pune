// The buildings opposite. Light and geometry -- never people. The one window
// with someone in it is reserved here and drawn by layers/jethalal.js.
//
// Pune, read through the glass: flat concrete rooftops at uneven heights,
// parapet walls, water tanks on the terraces, a tangle of electrical wires
// across the frame, an AC box or two, Diwali string lights still up on one
// parapet, and a neem breaking the roofline.
import { rgb } from '../core/palette.js'
import { seededAt } from '../core/rand.js'
import { range, clamp01, lerp } from '../core/ease.js'

// x0/x1 and roofY are fractions of the viewport, so a wide screen sees more
// roofline rather than more empty room.
export const BUILDINGS = [
  { x0: 0.00, x1: 0.26, roofY: 0.30, cols: 3, rows: 4, tank: true,  tree: false },
  { x0: 0.26, x1: 0.56, roofY: 0.22, cols: 4, rows: 5, tank: true,  tree: false },
  { x0: 0.56, x1: 0.78, roofY: 0.34, cols: 3, rows: 3, tank: false, tree: true },
  { x0: 0.78, x1: 1.00, roofY: 0.26, cols: 3, rows: 4, tank: true,  tree: false }
]

/** The one window layers/jethalal.js takes over. Second floor, off-centre. */
export const JETHALAL_WINDOW = Object.freeze({ building: 1, col: 2, row: 1 })

/** Fraction of windows lit: a few at 23:00, nearly all by 23:59. */
const litFraction = (t) => lerp(0.10, 0.88, range(t, 0.0, 0.80))

export function windowIsLit (building, col, row, t) {
  if (building === JETHALAL_WINDOW.building && col === JETHALAL_WINDOW.col && row === JETHALAL_WINDOW.row) {
    return false
  }
  const key = building * 977 + col * 31 + row
  return seededAt(key, 7) < litFraction(t)
}

export function windowLitCount (t) {
  let n = 0
  BUILDINGS.forEach((b, bi) => {
    for (let c = 0; c < b.cols; c++) for (let r = 0; r < b.rows; r++) {
      if (windowIsLit(bi, c, r, t)) n++
    }
  })
  return n
}

/** Geometry of one window, shared with layers/jethalal.js so they cannot drift. */
/**
 * The one window with someone in it is the whole middle act, and the camera
 * pushes in to 2.7x on it. At ordinary cell size that is a few dozen pixels
 * of silhouette magnified into mush, so it gets a window of its own: a wide
 * living-room window, big enough to hold a performance.
 */
export const JETHALAL_SCALE = Object.freeze({ w: 2.5, h: 1.9 })

export function jethalalRect (env) {
  const r = windowRect(JETHALAL_WINDOW.building, JETHALAL_WINDOW.col, JETHALAL_WINDOW.row, env)
  const w2 = r.w * JETHALAL_SCALE.w
  const h2 = r.h * JETHALAL_SCALE.h
  return { x: r.x - (w2 - r.w) / 2, y: r.y - (h2 - r.h) * 0.65, w: w2, h: h2 }
}

export function windowRect (bi, col, row, env) {
  const { w, h, horizonY } = env
  const b = BUILDINGS[bi]
  const bx = b.x0 * w
  const bw = (b.x1 - b.x0) * w
  const roofY = horizonY - h * (b.roofY - 0.22) - h * 0.04
  const groundY = horizonY + h * 0.17
  const padX = bw * 0.12, padY = h * 0.012
  const cellW = (bw - padX * 2) / b.cols
  const cellH = (groundY - roofY - padY * 2) / b.rows
  const winW = cellW * 0.52, winH = cellH * 0.46
  return {
    x: bx + padX + col * cellW + (cellW - winW) / 2,
    y: roofY + padY + row * cellH + (cellH - winH) / 2,
    w: winW, h: winH
  }
}

export function drawCity (ctx, env) {
  const { w, h, p, t, horizonY } = env
  ctx._layer?.('city')
  const groundY = horizonY + h * 0.17

  const glows = {}

  BUILDINGS.forEach((b, bi) => {
    const bx = b.x0 * w
    const bw = (b.x1 - b.x0) * w
    const roofY = horizonY - h * (b.roofY - 0.22) - h * 0.04

    // --- the block itself ---
    ctx.fillStyle = rgb(p.hill)
    ctx.fillRect(bx, roofY, bw, groundY - roofY)

    // --- parapet wall ---
    const parapet = Math.max(2, h * 0.006)
    ctx.fillStyle = rgb(p.hillFar)
    ctx.fillRect(bx, roofY - parapet, bw, parapet)

    // --- water tank on the terrace ---
    if (b.tank) {
      const tw = bw * 0.17, th = h * 0.022
      const tx = bx + bw * (0.18 + seededAt(bi, 41) * 0.5)
      ctx.fillStyle = rgb(p.hillFar)
      ctx.fillRect(tx, roofY - parapet - th, tw, th)
      ctx.fillRect(tx + tw * 0.3, roofY - parapet - th - h * 0.004, tw * 0.4, h * 0.004)
    }

    // --- a neem breaking the roofline ---
    if (b.tree) {
      const cx = bx + bw * 0.78
      const crown = h * 0.030
      ctx.fillStyle = rgb(p.hill)
      ctx.fillRect(cx - w * 0.004, roofY - crown, w * 0.008, crown)
      for (let i = 0; i < 7; i++) {
        const ox = (seededAt(i, 55) - 0.5) * crown * 1.5
        const oy = -crown - seededAt(i, 56) * crown * 0.7
        const s = crown * (0.30 + seededAt(i, 57) * 0.30)
        ctx.fillRect(cx + ox - s / 2, roofY + oy, s, s)
      }
    }

    // --- windows ---
    const padX = bw * 0.12, padY = h * 0.012
    const cellW = (bw - padX * 2) / b.cols
    const cellH = (groundY - roofY - padY * 2) / b.rows
    const winW = cellW * 0.52, winH = cellH * 0.46
    for (let c = 0; c < b.cols; c++) {
      for (let r = 0; r < b.rows; r++) {
        const wx = bx + padX + c * cellW + (cellW - winW) / 2
        const wy = roofY + padY + r * cellH + (cellH - winH) / 2
        const lit = windowIsLit(bi, c, r, t)
        if (!lit) {
          ctx.fillStyle = rgb(p.glass)
          ctx.fillRect(wx, wy, winW, winH)
          continue
        }
        ctx._litWindow?.({ building: bi, col: c, row: r })
        // tube-light white in some, bulb-yellow in others
        const cool = seededAt(bi * 311 + c * 17 + r, 9) > 0.62
        const col = cool ? p.windowCool : p.windowWarm
        ctx.fillStyle = rgb(col)
        ctx.fillRect(wx, wy, winW, winH)
        // Halation. One gradient per colour per frame, reused by translating
        // the context: a gradient per lit window was ~50 allocations and 50
        // shader builds every frame, which is what costs the old-phone target.
        const spread = Math.max(winW, winH) * 1.9
        const key = cool ? 'cool' : 'warm'
        if (!glows[key] || glows.spread !== spread) {
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, spread)
          g.addColorStop(0, rgb(col, 0.30))
          g.addColorStop(1, rgb(col, 0))
          glows[key] = g
          glows.spread = spread
        }
        ctx.save()
        ctx.translate(wx + winW / 2, wy + winH / 2)
        ctx.fillStyle = glows[key]
        ctx.fillRect(-spread, -spread, spread * 2, spread * 2)
        ctx.restore()
      }
    }

    // --- an AC box or two ---
    if (seededAt(bi, 63) > 0.45) {
      const ax = bx + bw * 0.1
      const ay = roofY + (groundY - roofY) * 0.42
      ctx.fillStyle = rgb(p.hillFar)
      ctx.fillRect(ax, ay, bw * 0.10, h * 0.013)
    }
  })

  drawStringLights(ctx, env, groundY)
  drawWires(ctx, env)
}

/** The string lights' shimmer, and nothing else. Constant when motion is reduced. */
export const shimmerAt = (i, t, reduced, clock) =>
  reduced ? 0.8 : 0.55 + 0.45 * Math.sin(i * 1.7 + t * 9 + (clock || 0) * 0.8)

/** Diwali string lights, still up on one parapet. */
function drawStringLights (ctx, env, groundY) {
  const { w, h, p, t, horizonY, reduced } = env
  const b = BUILDINGS[2]
  const x0 = b.x0 * w + w * 0.01
  const x1 = b.x1 * w - w * 0.01
  const y = horizonY - h * (b.roofY - 0.22) - h * 0.045
  const sag = h * 0.016
  const alpha = 0.55 + 0.4 * range(t, 0.1, 0.7)
  ctx.lineWidth = Math.max(0.5, w * 0.0012)
  ctx.strokeStyle = rgb(p.hillFar, 0.7)
  ctx.beginPath()
  ctx.moveTo(x0, y)
  ctx.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y)
  ctx.stroke()
  for (let i = 0; i <= 12; i++) {
    const u = i / 12
    const lx = lerp(x0, x1, u)
    const ly = y + Math.sin(Math.PI * u) * sag * 1.3
    const warm = i % 3 === 0 ? p.windowCool : p.templeLight
    const shimmer = shimmerAt(i, t, reduced, env.clock)
    ctx.globalAlpha = clamp01(alpha * shimmer)
    ctx.fillStyle = rgb(warm)
    ctx.fillRect(lx - w * 0.0022, ly - w * 0.0022, w * 0.0044, w * 0.0044)
  }
  ctx.globalAlpha = 1
  void groundY
}

/** The tangle of electrical wires crossing the frame. */
function drawWires (ctx, env) {
  const { w, h, p, horizonY } = env
  ctx.strokeStyle = rgb(p.skyTop, 0.85)
  ctx.lineWidth = Math.max(0.6, w * 0.0014)
  const lines = [
    [horizonY - h * 0.030, h * 0.020],
    [horizonY - h * 0.012, h * 0.030],
    [horizonY + h * 0.010, h * 0.016]
  ]
  for (const [y, sag] of lines) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.quadraticCurveTo(w / 2, y + sag, w, y - sag * 0.4)
    ctx.stroke()
  }
}
