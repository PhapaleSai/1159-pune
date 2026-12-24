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
    const top = horizon - Math.round(h * 0.085 * parvati) - Math.round(h * 0.045 * taljai)
    for (let y = top; y < horizon; y++) px(buf, w, x, y, p.hillFar, 0.9)
  }
  const tx = Math.round(w * 0.26), ty = horizon - Math.round(h * 0.085)
  for (let r = 0; r < Math.round(h * 0.05); r++) {
    const a = 0.5 * (1 - r / (h * 0.05))
    for (let k = 0; k < 64; k++) {
      const ang = (k / 64) * Math.PI * 2
      px(buf, w, Math.round(tx + Math.cos(ang) * r), Math.round(ty + Math.sin(ang) * r), p.templeLight, a)
    }
  }

  // rooftops opposite, with lit windows
  const blocks = [[0.00, 0.26, 0.30], [0.26, 0.56, 0.38], [0.56, 0.78, 0.26], [0.78, 1.00, 0.34]]
  blocks.forEach(([x0, x1, bh], bi) => {
    const bx = Math.round(x0 * w), bw2 = Math.round((x1 - x0) * w)
    const roof = horizon - Math.round(h * bh * 0.4)
    box(buf, w, bx, roof, bw2, h - roof, p.hill)
    box(buf, w, bx, roof - Math.round(h * 0.008), bw2, Math.round(h * 0.008), p.hillFar)
    for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
      if ((bi * 7 + c * 3 + r) % 3 === 0) continue
      const wx = bx + Math.round(bw2 * (0.14 + c * 0.22))
      const wy = roof + Math.round(h * 0.03) + r * Math.round(h * 0.055)
      const col = (c + r) % 3 === 0 ? p.windowCool : p.windowWarm
      box(buf, w, wx, wy, Math.round(bw2 * 0.11), Math.round(h * 0.028), col, 0.92)
    }
  })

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
