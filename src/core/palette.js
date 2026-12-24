// The colour script: six swatches, one per mood, interpolated componentwise.
// Deep indigo and near-black at 23:00, warming through amber window-light,
// to violet and gold at midnight.
import { clamp01, lerp } from './ease.js'

export const SWATCHES = [
  { // 23:00 -- near-black, deep indigo
    skyTop: [8, 10, 22], skyBottom: [20, 22, 38], hill: [12, 14, 24], hillFar: [15, 17, 28],
    windowWarm: [196, 140, 72], windowCool: [176, 198, 214], street: [92, 70, 34],
    haze: [22, 26, 42], glass: [14, 16, 28], templeLight: [236, 182, 96]
  },
  { // 23:20 -- indigo lifting
    skyTop: [11, 13, 30], skyBottom: [30, 30, 50], hill: [15, 17, 28], hillFar: [20, 23, 36],
    windowWarm: [212, 152, 78], windowCool: [186, 206, 222], street: [120, 90, 40],
    haze: [32, 36, 54], glass: [18, 20, 34], templeLight: [240, 188, 102]
  },
  { // 23:30-23:45 -- the gag; the only hard light before midnight
    skyTop: [14, 15, 34], skyBottom: [38, 36, 56], hill: [17, 19, 31], hillFar: [25, 28, 42],
    windowWarm: [226, 162, 84], windowCool: [192, 210, 226], street: [138, 102, 44],
    haze: [44, 47, 66], glass: [22, 24, 38], templeLight: [242, 192, 108]
  },
  { // 23:50 -- quietest, haze thickest
    skyTop: [18, 18, 38], skyBottom: [48, 42, 62], hill: [22, 24, 36], hillFar: [34, 37, 52],
    windowWarm: [232, 170, 90], windowCool: [198, 214, 230], street: [152, 112, 48],
    haze: [60, 62, 82], glass: [26, 28, 42], templeLight: [244, 196, 114]
  },
  { // 23:59 -- held breath
    skyTop: [26, 22, 48], skyBottom: [60, 48, 74], hill: [28, 28, 42], hillFar: [44, 46, 62],
    windowWarm: [238, 178, 96], windowCool: [204, 218, 234], street: [164, 120, 52],
    haze: [70, 70, 92], glass: [30, 30, 46], templeLight: [246, 200, 120]
  },
  { // 00:00 -- violet and gold
    skyTop: [58, 34, 82], skyBottom: [104, 62, 104], hill: [40, 34, 56], hillFar: [58, 54, 76],
    windowWarm: [250, 196, 112], windowCool: [216, 228, 242], street: [188, 138, 60],
    haze: [84, 76, 104], glass: [40, 36, 58], templeLight: [252, 212, 136]
  }
]

const KEYS = Object.keys(SWATCHES[0])

export function paletteAt (t) {
  const x = clamp01(t) * (SWATCHES.length - 1)
  const i = Math.min(Math.floor(x), SWATCHES.length - 2)
  const u = x - i
  const a = SWATCHES[i], b = SWATCHES[i + 1]
  const out = {}
  for (const k of KEYS) {
    out[k] = [0, 1, 2].map(c => Math.round(lerp(a[k][c], b[k][c], u)))
  }
  return out
}

export const rgb = (c, alpha) =>
  alpha === undefined ? `rgb(${c[0]},${c[1]},${c[2]})` : `rgba(${c[0]},${c[1]},${c[2]},${alpha})`
