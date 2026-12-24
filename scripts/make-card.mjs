// Renders the midnight frame to the link-preview card and the app icons.
// Pure Node: a minimal PNG encoder, no image libraries, nothing to install.
import { deflateSync } from 'node:zlib'
import { writeFileSync, mkdirSync } from 'node:fs'
import { MOON_1159 } from '../src/core/moon.js'
import { paletteAt } from '../src/core/palette.js'
import { FINAL_LINE } from '../src/text.js'

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})
const crc32 = (buf) => {
  let c = 0xffffffff
  for (const b of buf) c = crcTable[(c ^ b) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
function chunk (type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body))
  return Buffer.concat([len, body, crc])
}
function writePng (path, w, h, rgba) {
  const stride = w * 4
  const raw = Buffer.alloc((stride + 1) * h)
  for (let y = 0; y < h; y++) {
    raw[y * (stride + 1)] = 0
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride)
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4)
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0
  writeFileSync(path, Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(raw, { level: 9 })),
    chunk('IEND', Buffer.alloc(0))
  ]))
}

const px = (buf, w, x, y, [r, g, b], a = 1) => {
  if (x < 0 || y < 0 || x >= w) return
  const i = (y * w + x) * 4
  if (i < 0 || i + 3 >= buf.length) return
  buf[i] = Math.round(buf[i] * (1 - a) + r * a)
  buf[i + 1] = Math.round(buf[i + 1] * (1 - a) + g * a)
  buf[i + 2] = Math.round(buf[i + 2] * (1 - a) + b * a)
  buf[i + 3] = 255
}
const box = (buf, w, x0, y0, bw, bh, c, a = 1) => {
  for (let y = y0; y < y0 + bh; y++) for (let x = x0; x < x0 + bw; x++) px(buf, w, x | 0, y | 0, c, a)
}

/** The midnight frame: violet sky, rooftops, the hills, the real moon. */
function midnightFrame (w, h) {
  const buf = Buffer.alloc(w * h * 4)
  const p = paletteAt(1)
  const horizon = Math.round(h * 0.56)

  for (let y = 0; y < h; y++) {
    const u = y / horizon
    const c = y < horizon
      ? [0, 1, 2].map(i => Math.round(p.skyTop[i] + (p.skyBottom[i] - p.skyTop[i]) * Math.min(1, u)))
      : p.hill
    for (let x = 0; x < w; x++) px(buf, w, x, y, c)
  }

  // Parvati with its temple light, Taljai behind it
  for (let x = 0; x < w; x++) {
    const u = x / w
    const parvati = Math.max(0, 1 - Math.abs(u - 0.26) / 0.20)
    const taljai = Math.max(0, 1 - Math.abs(u - 0.70) / 0.34)
    // taller than the first city band, or the city buries it
    const top = horizon - Math.round(h * 0.155 * parvati) - Math.round(h * 0.075 * taljai)
    for (let y = top; y < horizon; y++) px(buf, w, x, y, p.hillFar, 0.9)
  }
  const tx = Math.round(w * 0.26), ty = horizon - Math.round(h * 0.155)
  for (let r = 0; r < Math.round(h * 0.05); r++) {
    const a = 0.5 * (1 - r / (h * 0.05))
    for (let k = 0; k < 64; k++) {
      const ang = (k / 64) * Math.PI * 2
      px(buf, w, Math.round(tx + Math.cos(ang) * r), Math.round(ty + Math.sin(ang) * r), p.templeLight, a)
    }
  }

  // The city below him, in bands receding to the horizon. The card used to
  // show four blocks of flats across a street, which was the old set: there
  // is no building opposite any more, he is on top of the city looking at
  // all of it.
  const BANDS = [
    { y: 0.46, depth: 0.05, n: 64, dim: 0.78, rows: 1 },
    { y: 0.51, depth: 0.07, n: 44, dim: 0.54, rows: 2 },
    { y: 0.58, depth: 0.10, n: 30, dim: 0.30, rows: 3 },
    { y: 0.68, depth: 0.15, n: 19, dim: 0.10, rows: 3 },
    { y: 0.80, depth: 0.18, n: 11, dim: 0.00, rows: 3 }
  ]
  let lightSeed = 0
  for (const band of BANDS) {
    const baseY = Math.round(h * band.y)
    const cell = w / band.n
    const mix = (c, i) => Math.round(c[i] * 0.62 + ([44, 46, 70][i] - c[i] * 0.62) * band.dim * 0.88)
    const tone = [mix(p.hillFar, 0), mix(p.hillFar, 1), mix(p.hillFar, 2)]
    const tops = []
    for (let i = 0; i < band.n; i++) {
      // a roofline, filled to the bottom, so a nearer band hides the one
      // behind it -- the only thing that reads as distance
      const jag = Math.round(h * (0.010 + band.dim * -0.004 + 0.045 * (1 - band.dim)) * ((i * 37 % 13) / 13))
      const top = baseY - jag
      tops.push(top)
      box(buf, w, Math.round(i * cell), top, Math.ceil(cell) + 1, h - top, tone)
    }
    const sw = Math.max(2, Math.round(cell * 0.11))
    for (let i = 0; i < band.n; i++) {
      const cols = Math.max(1, Math.round(cell / (sw * 2.6)))
      for (let r = 0; r < band.rows; r++) for (let c = 0; c < cols; c++) {
        lightSeed++
        if ((lightSeed * 7919) % 5 === 0) continue
        const wx = Math.round(i * cell + (c + 0.5) * (cell / cols) - sw / 2)
        const wy = tops[i] + Math.round(h * band.depth * ((r + 0.7) / (band.rows + 0.6)))
        const col = lightSeed % 4 === 0 ? p.windowCool : p.windowWarm
        box(buf, w, wx, wy, sw, Math.max(2, Math.round(sw * 1.4)), col, 0.92 * (1 - band.dim * 0.55))
      }
    }
  }

  // the real moon: waning half, left limb lit, low in the east
  const mr = Math.round(Math.min(w, h) * 0.055)
  const mx = Math.round(w * 0.83), my = Math.round(horizon - h * 0.26)
  // terminator as an ellipse: x = k*sqrt(r^2 - y^2), k = 2*illum - 1
  const k = 2 * MOON_1159.illum - 1
  for (let y = -mr; y <= mr; y++) for (let x = -mr; x <= mr; x++) {
    if (x * x + y * y > mr * mr) continue
    const xt = k * Math.sqrt(mr * mr - y * y)
    if (x < xt) px(buf, w, mx + x, my + y, [242, 238, 226], 0.96)
  }
  return buf
}

mkdirSync('public/icons', { recursive: true })

// --- the link preview card ---
const W = 1200, H = 630
writePng('public/card.png', W, H, midnightFrame(W, H))

// --- icons: a lit window on night ---
for (const size of [180, 512]) {
  const buf = Buffer.alloc(size * size * 4)
  box(buf, size, 0, 0, size, size, [5, 6, 13])
  const m = Math.round(size * 0.24)
  box(buf, size, m, m, size - m * 2, Math.round((size - m * 2) * 0.82), [233, 228, 218])
  const bar = Math.max(2, Math.round(size * 0.035))
  box(buf, size, Math.round(size / 2 - bar / 2), m, bar, Math.round((size - m * 2) * 0.82), [5, 6, 13])
  box(buf, size, m, Math.round(m + (size - m * 2) * 0.40), size - m * 2, bar, [5, 6, 13])
  writePng(`public/icons/icon-${size}.png`, size, size, buf)
}

console.log('card + icons written;', FINAL_LINE)
