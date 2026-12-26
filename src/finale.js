// The ending. One ember drifts off the rooftops, crosses the yard, and comes to
// rest against the glass, close enough to touch. Nothing happens until you do.
// Then it bursts, and the message is written in its sparks.
import { range, clamp01, lerp } from './core/ease.js'

export const ASSEMBLE_S = 2.6      // how long the sparks take to find their places
/** How long the greeting is held before the closing page arrives. */
// Three lines of handwriting made of sparks takes longer to read than one.
export const HOLD_S = 8.0
export const FADE_S = 2.4

/** Where the ember is, as a fraction of the window, for finale progress f. */
export function emberAt (f) {
  const drift = range(f, 0, 0.72)
  // It comes to HIM. He is at the rail around x = 0.33, and the beat the
  // whole film is built towards is a firecracker drifting over so he can
  // put a hand out. It used to stop dead in the middle of the frame, which
  // is nowhere near him and reads as a floating dot.
  //
  // It rises out over the city first and swings in late, so it looks
  // carried rather than aimed.
  // These are whole-canvas fractions, the same space the figures on the
  // hill are placed in. It comes UP out of the valley, from low and far
  // to the right, and swings in to just off his shoulder at the height
  // a hand would go out to meet it. He stands at x 0.345 with his head
  // around y 0.71.
  const swing = Math.sin(drift * Math.PI) * 0.070
  return {
    x: lerp(0.94, 0.435, drift) + swing,
    y: lerp(0.925, 0.735, drift) - Math.sin(drift * Math.PI) * 0.075,
    r: lerp(0.4, 1.0, drift),
    drift,                 // how far it has come, so the label can wait for it
    pulse: f >= 0.72,
    waiting: f >= 0.72
  }
}

/**
 * Samples a string into particle targets by drawing it once to an offscreen
 * canvas and reading back the lit pixels. The message is written in sparks,
 * not set in a typeface.
 */
export function sampleTextPoints (text, canvas, { step = 3, fontPx = 0, max = 0 } = {}) {
  const ctx = canvas.getContext('2d')
  const w = canvas.width
  const h = canvas.height
  const size = fontPx || Math.floor(h * 0.42)
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = '#fff'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  // Upright, and with weight. Cursive broken into a field of separate
  // dots is the least legible thing you can do to a sentence: the
  // strokes that JOIN the letters become dots exactly like the strokes
  // that form them, and the line turns into texture you cannot read.
  ctx.font = `600 ${size}px 'EB Garamond', Georgia, 'Times New Roman', serif`
  const lines = text.split('\n')
  lines.forEach((line, i) => {
    ctx.fillText(line, w / 2, h / 2 + (i - (lines.length - 1) / 2) * size * 1.08)
  })
  const data = ctx.getImageData(0, 0, w, h).data
  const pts = []
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      if (data[(y * w + x) * 4 + 3] > 128) pts.push({ x: x / w, y: y / h })
    }
  }
  // Thin the set evenly rather than sampling coarsely: a wide step puts two
  // dots across a letter stroke and the words stop being words.
  if (max && pts.length > max) {
    const keep = []
    const stride = pts.length / max
    for (let i = 0; i < max; i++) keep.push(pts[Math.floor(i * stride)])
    return keep
  }
  return pts
}

export function createFinale () {
  let burst = false
  let burstAt = null
  let now = 0
  let f = 0

  return {
    get burst () { return burst },
    /** 0 before the touch, 1 once every spark has found its place. */
    get progress () { return burst ? clamp01((now - burstAt) / ASSEMBLE_S) : 0 },
    get ember () { return emberAt(f) },

    /**
     * The end page. Once the greeting has been up long enough to read, the
     * film has one more thing to say. 0 until then, 1 once it is fully up.
     */
    get epilogue () {
      if (!burst) return 0
      const held = now - burstAt - ASSEMBLE_S
      return clamp01((held - HOLD_S) / FADE_S)
    },

    update (finale, timeSeconds) {
      f = finale
      now = timeSeconds
    },

    /** Returns true if this touch is the one that set it off. */
    touch () {
      if (burst || !emberAt(f).waiting) return false
      burst = true
      burstAt = now
      return true
    }
  }
}
