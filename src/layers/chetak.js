/**
 * The scooter itself, side on, panel by panel: a black electric Chetak.
 * Units of a person's height, from the driver's hip: +x is forwards, +y down,
 * the road is at 0.49. `back` goes under the riders, `front` over them.
 */
export const WHEEL = 0.142
export const TAIL_RED = 'rgb(226,30,44)'
const GROUND = 0.49
const REAR = -0.440
const FRONT = 0.560

/** Drawing in scooter units, whatever size it is. */
function pen (ctx, x, hip, H) {
  const X = (a) => x + a * H
  const Y = (b) => hip + b * H
  const trace = (steps) => {
    ctx.beginPath()
    for (const p of steps) {
      if (p.length === 2) steps[0] === p ? ctx.moveTo(X(p[0]), Y(p[1])) : ctx.lineTo(X(p[0]), Y(p[1]))
      else if (p.length === 4) ctx.quadraticCurveTo(X(p[0]), Y(p[1]), X(p[2]), Y(p[3]))
      else ctx.bezierCurveTo(X(p[0]), Y(p[1]), X(p[2]), Y(p[3]), X(p[4]), Y(p[5]))
    }
  }
  return {
    X, Y,
    fill (c, ...steps) { ctx.fillStyle = c; trace(steps); ctx.closePath(); ctx.fill() },
    line (c, wd, ...steps) { ctx.strokeStyle = c; ctx.lineWidth = wd * H; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; trace(steps); ctx.stroke() },
    oval (c, a, b, rx, ry, turn = 0) { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(X(a), Y(b), rx * H, ry * H, turn, 0, Math.PI * 2); ctx.fill() },
    down (y0, y1, ...stops) { const g = ctx.createLinearGradient(0, Y(y0), 0, Y(y1)); for (const [k, c] of stops) g.addColorStop(k, c); return g }
  }
}

function wheel (ctx, d, H, cx, turn) {
  const x = d.X(cx)
  const y = d.Y(GROUND - WHEEL)
  const R = WHEEL * H
  const disc = (c, r) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill() }
  disc('rgb(13,13,17)', R)
  disc('rgb(74,79,95)', R * 0.71)                      // the lit lip of the rim
  disc('rgb(24,25,32)', R * 0.66)
  ctx.lineCap = 'butt'
  for (let i = 0; i < 6; i++) {                        // twelve blades, in pairs
    for (const off of [-0.13, 0.13]) {
      const a = turn + i * Math.PI / 3
      ctx.strokeStyle = off < 0 ? 'rgb(112,118,138)' : 'rgb(70,74,90)'
      ctx.lineWidth = R * 0.075
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * R * 0.16, y + Math.sin(a) * R * 0.16); ctx.lineTo(x + Math.cos(a + off * 1.7) * R * 0.66, y + Math.sin(a + off * 1.7) * R * 0.66); ctx.stroke()
    }
  }
  disc('rgb(50,53,65)', R * 0.24)
  disc('rgb(150,156,174)', R * 0.09)
  ctx.strokeStyle = 'rgba(170,182,214,0.30)'           // light on the tyre
  ctx.lineWidth = R * 0.05
  ctx.beginPath(); ctx.arc(x, y, R * 0.92, -Math.PI * 0.85, -Math.PI * 0.25); ctx.stroke()
}

export function chetakBack (ctx, { x, hip, H, ck, parked }) {
  const d = pen(ctx, x, hip, H)
  const paint = d.down(0.08, 0.36, [0, 'rgb(92,99,122)'], [0.16, 'rgb(48,51,64)'], [0.42, 'rgb(23,24,31)'], [0.8, 'rgb(17,18,23)'], [1, 'rgb(38,41,52)'])
  const turn = parked ? 0.3 : ck * 11
  wheel(ctx, d, H, REAR, turn)
  wheel(ctx, d, H, FRONT, turn)

  // fork, and the round mudguard sat down over the front wheel
  d.line('rgb(60,64,78)', 0.026, [0.470, 0.180], [FRONT, 0.340])
  d.fill(d.down(0.17, 0.33, [0, 'rgb(98,105,128)'], [0.3, 'rgb(38,40,51)'], [1, 'rgb(17,18,23)']),
    [0.395, 0.300], [0.400, 0.185, 0.500, 0.168], [0.655, 0.165, 0.712, 0.308], [0.670, 0.258, 0.600, 0.246], [0.500, 0.240, 0.440, 0.330])
  d.line('rgba(206,218,246,0.60)', 0.007, [0.460, 0.190], [0.620, 0.178, 0.695, 0.275])

  // motor, side stand, swingarm: all the dark things underneath
  d.fill('rgb(30,31,39)', [-0.300, 0.300], [-0.020, 0.340], [-0.050, 0.415], [-0.250, 0.410], [-0.330, 0.375])
  d.line('rgb(66,70,84)', 0.024, [-0.200, 0.380], [REAR, 0.352])
  d.line('rgb(48,51,62)', 0.012, [-0.060, 0.390], [-0.095, 0.470])

  // the board they put their feet on, turning up into the shield
  d.fill('rgb(20,21,27)', [-0.150, 0.330], [0.360, 0.330], [0.440, 0.310], [0.420, 0.400, 0.340, 0.402], [-0.090, 0.402])
  d.line('rgb(196,203,220)', 0.007, [-0.080, 0.390], [0.340, 0.390], [0.402, 0.386, 0.425, 0.330])
  d.line('rgb(66,70,84)', 0.010, [-0.080, 0.334], [0.350, 0.334])

  // the leg shield: broad, leaning back, with its bright edge
  d.fill(d.down(-0.10, 0.36, [0, 'rgb(62,66,82)'], [0.35, 'rgb(28,29,37)'], [1, 'rgb(17,18,23)']),
    [0.392, -0.100], [0.470, -0.085], [0.560, 0.060, 0.520, 0.200], [0.500, 0.300, 0.415, 0.365], [0.335, 0.365], [0.400, 0.270, 0.402, 0.130], [0.405, 0.010, 0.392, -0.100])
  d.fill('rgba(176,192,232,0.30)', [0.448, -0.050], [0.516, 0.060, 0.488, 0.190], [0.470, 0.200], [0.486, 0.070, 0.432, -0.040])
  d.line('rgb(214,220,234)', 0.009, [0.398, -0.080], [0.420, 0.080, 0.410, 0.200], [0.402, 0.290, 0.355, 0.350])
  d.fill('rgb(236,240,250)', [0.508, 0.030], [0.538, 0.075, 0.528, 0.150], [0.510, 0.105, 0.508, 0.030])     // the slim side lamp

  // the haunch: one big polished egg over the back wheel
  d.fill(paint,
    [0.075, 0.095], [0.085, 0.180, 0.020, 0.250], [-0.045, 0.310, -0.130, 0.372], [-0.215, 0.385, -0.282, 0.345],
    [-0.330, 0.215, -0.440, 0.212], [-0.545, 0.214, -0.590, 0.290], [-0.655, 0.275, -0.690, 0.190], [-0.690, 0.120, -0.600, 0.085], [-0.300, 0.060, 0.075, 0.095])
  d.fill('rgba(168,184,226,0.26)', [-0.560, 0.122], [-0.300, 0.088, -0.010, 0.128], [-0.030, 0.185, -0.110, 0.196], [-0.330, 0.160, -0.560, 0.122])
  d.line('rgba(206,218,246,0.50)', 0.006, [-0.600, 0.094], [-0.300, 0.070, 0.060, 0.104])
  d.line('rgba(150,164,200,0.35)', 0.006, [-0.282, 0.345], [-0.330, 0.215, -0.440, 0.212], [-0.545, 0.214, -0.590, 0.290])
  // the name, and the line that runs off the end of it
  ctx.fillStyle = 'rgb(232,236,246)'
  ctx.font = `italic bold ${Math.max(6, H * 0.056)}px 'EB Garamond', Georgia, serif`
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
  ctx.fillText('Chetak', d.X(-0.415), d.Y(0.170))
  d.line('rgb(214,220,234)', 0.005, [-0.495, 0.196], [-0.400, 0.194, -0.300, 0.222])

  // tail lamp: red, swept forward, with a bright row along the top
  d.fill(TAIL_RED, [-0.692, 0.176], [-0.670, 0.128, -0.500, 0.132], [-0.560, 0.190, -0.680, 0.204])
  d.line('rgb(255,226,222)', 0.009, [-0.660, 0.150], [-0.600, 0.134, -0.520, 0.137])
  // number plate, on its arm
  d.line('rgb(28,29,36)', 0.022, [-0.640, 0.235], [-0.700, 0.300])
  d.fill('rgb(248,248,242)', [-0.755, 0.268], [-0.655, 0.258], [-0.662, 0.322], [-0.762, 0.332])
  ctx.fillStyle = 'rgb(18,18,22)'
  ctx.font = `bold ${Math.max(4, H * 0.046)}px 'EB Garamond', Georgia, serif`
  ctx.fillText('8512', d.X(-0.708), d.Y(0.297))

  // the seat: long, stepped, stitched; and the rail behind it
  d.line('rgb(18,19,24)', 0.030, [-0.560, 0.060], [-0.700, 0.055, -0.735, -0.005], [-0.735, -0.045, -0.640, -0.010])
  d.line('rgba(170,182,214,0.55)', 0.006, [-0.700, 0.030], [-0.742, -0.004, -0.722, -0.030])
  d.fill(d.down(0.01, 0.10, [0, 'rgb(92,92,102)'], [0.35, 'rgb(56,56,66)'], [1, 'rgb(22,22,28)']),
    [0.115, 0.078], [0.100, 0.034, 0.030, 0.040], [-0.120, 0.046, -0.190, 0.026], [-0.400, 0.010, -0.600, 0.012], [-0.655, 0.022, -0.635, 0.070], [-0.300, 0.088, 0.070, 0.112], [0.115, 0.112, 0.115, 0.078])
  d.line('rgba(210,212,226,0.32)', 0.005, [-0.620, 0.048], [-0.300, 0.058, 0.095, 0.078])
}

export function chetakFront (ctx, { x, hip, H, parked }) {
  const d = pen(ctx, x, hip, H)
  // mirror: a bent stalk and an angular glass
  d.line('rgb(22,23,29)', 0.013, [0.425, -0.170], [0.432, -0.250, 0.385, -0.305])
  d.fill('rgb(22,23,29)', [0.408, -0.292], [0.415, -0.352, 0.352, -0.362], [0.318, -0.352, 0.330, -0.318], [0.350, -0.284, 0.408, -0.292])
  d.fill('rgb(178,188,212)', [0.396, -0.302], [0.398, -0.340, 0.354, -0.350], [0.332, -0.342, 0.342, -0.320], [0.360, -0.298, 0.396, -0.302])
  // the headset: a smooth cowl from the dials to the lamp
  d.fill(d.down(-0.20, -0.04, [0, 'rgb(104,111,134)'], [0.35, 'rgb(42,44,56)'], [1, 'rgb(18,19,24)']),
    [0.375, -0.165], [0.430, -0.208, 0.505, -0.172], [0.540, -0.120, 0.520, -0.055], [0.450, -0.055, 0.400, -0.095], [0.372, -0.120, 0.375, -0.165])
  // grip and brake lever
  d.line('rgb(20,20,26)', 0.030, [0.345, -0.186], [0.425, -0.172])
  d.line('rgb(150,156,174)', 0.007, [0.430, -0.160], [0.390, -0.142, 0.352, -0.150])
  // the round headlamp in its chrome ring
  d.oval('rgb(222,228,240)', 0.522, -0.112, 0.030, 0.063, -0.10)
  d.oval('rgb(255,252,238)', 0.527, -0.112, 0.024, 0.052, -0.10)
  d.oval('rgb(120,130,152)', 0.531, -0.112, 0.013, 0.030, -0.10)
  if (parked) return
  const cx = d.X(0.535)
  const cy = d.Y(-0.112)
  const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, H * 0.24)
  g.addColorStop(0, 'rgba(255,242,196,0.75)'); g.addColorStop(1, 'rgba(255,230,160,0)')
  ctx.fillStyle = g
  ctx.fillRect(cx - H * 0.24, cy - H * 0.24, H * 0.48, H * 0.48)
}
