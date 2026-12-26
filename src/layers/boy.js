// The boy, as a character rather than a silhouette.
//
// He was a black shape, and a black shape has no face, no clothes and no
// age -- it reads as a placeholder, which is exactly what it looked like.
// He is drawn now the way a cartoon draws a person: a big head, a small
// body, flat colour, and a dark outline holding it all together.
//
// Everything is proportioned off one number, `h`, his total height, so the
// same character can be a sleeping lump, a boy sat on a bed, and a figure
// at a rail with the city under him.

export const SKIN = '#f2c9a4'
export const SKIN_SHADE = '#d9a87f'
export const HAIR = '#6f3a1f'
export const HAIR_LIT = '#8d4e2b'
export const COAT = '#2f5c8a'
export const COAT_DARK = '#234668'
export const SHIRT = '#aeb9c2'
export const TROUSER = '#1d2535'
export const SHOE = '#151b28'
export const LINE = 'rgba(18,16,24,0.85)'

/**
 * Head radius as a fraction of his total height.
 *
 * It was 0.145 -- a head 0.29 of his height, which makes a figure three
 * and a half heads tall. That is a toddler's proportion, and at any
 * size it reads as a toy rather than a person. Six heads is a stylised
 * adult, which is what the rest of this film is drawn at.
 */
export const HEAD_R = 0.088

/**
 * The palette actually used for the current figure.
 *
 * Standing on a dark balcony in front of a lit city he has to be nearly
 * a silhouette: drawn in his daylight colours he came out the same tone
 * as the windows behind him and you could not tell where the boy ended
 * and the city began. `dim` is how far towards that silhouette he goes,
 * and `rim` puts the city back on his edge.
 */
const BASE = { SKIN, SKIN_SHADE, HAIR, HAIR_LIT, COAT, COAT_DARK, SHIRT, TROUSER, SHOE, LINE }
let P = BASE

function darken (hex, k) {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex)
  if (!m) return hex
  const [r, g, b] = [1, 2, 3].map(i => Math.round(parseInt(m[i], 16) * (1 - k)))
  return `rgb(${r},${g},${b})`
}

function paletteFor (dim) {
  if (!dim) return BASE
  const out = {}
  for (const k of Object.keys(BASE)) out[k] = darken(BASE[k], dim)
  out.LINE = `rgba(6,6,10,${0.85 + dim * 0.15})`
  return out
}

/** Breathing, and the small sway nobody stands still without. */
export function idleAt (clock, reduced) {
  if (reduced) return { breath: 0, sway: 0 }
  return {
    breath: Math.sin(clock * 1.5) * 0.5 + 0.5,
    sway: Math.sin(clock * 0.55)
  }
}

function outlined (ctx, w) {
  ctx.lineJoin = 'round'
  ctx.lineCap = 'round'
  ctx.strokeStyle = P.LINE
  ctx.lineWidth = w
}

/** His head, from behind: hair, ears, no face. */
function headBack (ctx, cx, cy, r, lw) {
  // From behind you see hair, not scalp. Drawing it as an arc left him
  // with a thin band round a bald head.
  ctx.fillStyle = P.SKIN_SHADE
  ctx.beginPath(); ctx.ellipse(cx - r * 0.96, cy + r * 0.12, r * 0.18, r * 0.25, 0, 0, Math.PI * 2); ctx.fill()
  ctx.beginPath(); ctx.ellipse(cx + r * 0.96, cy + r * 0.12, r * 0.18, r * 0.25, 0, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = P.HAIR
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill()
  // a crest, so the back of his head has a direction
  ctx.beginPath()
  ctx.moveTo(cx - r * 0.5, cy - r * 0.80)
  ctx.quadraticCurveTo(cx + r * 0.1, cy - r * 1.42, cx + r * 0.78, cy - r * 0.86)
  ctx.quadraticCurveTo(cx + r * 0.2, cy - r * 1.02, cx - r * 0.5, cy - r * 0.80)
  ctx.closePath(); ctx.fill()
  // the city behind him catches the top of it
  ctx.fillStyle = P.HAIR_LIT
  ctx.beginPath()
  ctx.arc(cx, cy, r, Math.PI * 1.12, Math.PI * 1.88)
  ctx.closePath(); ctx.fill()
  // the nape
  ctx.fillStyle = P.SKIN_SHADE
  ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.86, r * 0.34, r * 0.22, 0, 0, Math.PI * 2); ctx.fill()
  outlined(ctx, lw)
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke()
}

/** His head in profile, facing +x, with an eye you can actually see. */
function headSide (ctx, cx, cy, r, lw, { eyeShut = false, smile = 0 } = {}) {
  ctx.fillStyle = P.SKIN
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill()
  // a nose, which is most of what makes a profile a profile
  ctx.beginPath()
  ctx.moveTo(cx + r * 0.88, cy - r * 0.06)
  ctx.quadraticCurveTo(cx + r * 1.22, cy + r * 0.10, cx + r * 0.84, cy + r * 0.22)
  ctx.closePath(); ctx.fill()
  ctx.fillStyle = P.HAIR
  ctx.beginPath()
  ctx.arc(cx, cy, r, Math.PI * 1.02, Math.PI * 1.95)
  ctx.quadraticCurveTo(cx + r * 1.15, cy - r * 1.3, cx + r * 0.2, cy - r * 1.16)
  ctx.quadraticCurveTo(cx - r * 0.95, cy - r * 1.1, cx - r * 1.0, cy - r * 0.1)
  ctx.closePath(); ctx.fill()
  outlined(ctx, lw)
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke()
  // the eye
  ctx.strokeStyle = '#231a16'
  ctx.lineWidth = lw * 1.05
  if (eyeShut) {
    ctx.beginPath()
    ctx.moveTo(cx + r * 0.28, cy - r * 0.02)
    ctx.quadraticCurveTo(cx + r * 0.46, cy + r * 0.12, cx + r * 0.62, cy - r * 0.02)
    ctx.stroke()
  } else {
    ctx.fillStyle = '#fdfdfd'
    ctx.beginPath(); ctx.ellipse(cx + r * 0.46, cy - r * 0.02, r * 0.19, r * 0.22, 0, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = '#2a1d16'
    ctx.beginPath(); ctx.arc(cx + r * 0.52, cy - r * 0.02, r * 0.10, 0, Math.PI * 2); ctx.fill()
  }
  // eyebrow, and a mouth that can grin
  ctx.strokeStyle = P.HAIR
  ctx.lineWidth = lw * 1.2
  ctx.beginPath()
  ctx.moveTo(cx + r * 0.26, cy - r * 0.34)
  ctx.lineTo(cx + r * 0.66, cy - r * 0.30 - smile * r * 0.08)
  ctx.stroke()
  ctx.strokeStyle = '#8a4c3a'
  ctx.lineWidth = lw
  ctx.beginPath()
  ctx.moveTo(cx + r * 0.52, cy + r * 0.46)
  ctx.quadraticCurveTo(cx + r * 0.70, cy + r * (0.52 + smile * 0.18), cx + r * 0.86, cy + r * (0.40 - smile * 0.10))
  ctx.stroke()
}

/**
 * Draw him.
 *
 * `x`,`y` is where he meets the ground (or the bed). `h` is his height.
 * `pose` is 'stand-back' (at the rail, seen from behind), 'sit' (on the
 * edge of the bed, facing right) or 'lie' (asleep).
 */
export function drawBoy (ctx, o) {
  const { x, y, h, pose } = o
  P = paletteFor(o.dim || 0)
  const lw = Math.max(1, h * 0.012)
  const { breath, sway } = idleAt(o.clock || 0, o.reduced)
  const r = h * HEAD_R

  ctx.save()
  if (pose === 'stand-back') {
    const lean = (o.reduced ? 0 : sway) * h * 0.012
    const shoulderY = y - h * 0.755
    const hipY = y - h * 0.475
    // legs
    ctx.fillStyle = P.TROUSER
    ctx.beginPath()
    ctx.roundRect?.(x - h * 0.098, hipY, h * 0.085, h * 0.445, h * 0.028)
    ctx.roundRect?.(x + h * 0.013, hipY, h * 0.085, h * 0.445, h * 0.028)
    ctx.fill()
    ctx.fillStyle = P.SHOE
    ctx.beginPath()
    ctx.roundRect?.(x - h * 0.108, y - h * 0.032, h * 0.105, h * 0.034, h * 0.014)
    ctx.roundRect?.(x + h * 0.008, y - h * 0.032, h * 0.105, h * 0.034, h * 0.014)
    ctx.fill()
    // the coat, widening at the shoulders, breathing
    ctx.fillStyle = P.COAT
    ctx.beginPath()
    ctx.moveTo(x - h * 0.108 + lean, hipY + h * 0.03)
    ctx.quadraticCurveTo(x - h * 0.132 + lean, shoulderY + h * 0.07,
      x - h * 0.112 + lean, shoulderY - h * 0.004 * breath)
    ctx.lineTo(x + h * 0.112 + lean, shoulderY - h * 0.004 * breath)
    ctx.quadraticCurveTo(x + h * 0.132 + lean, shoulderY + h * 0.07,
      x + h * 0.108 + lean, hipY + h * 0.03)
    ctx.closePath(); ctx.fill()
    // SHADING. A flat fill has no form; one soft shadow side, lit from
    // the same direction in every pose, is the difference between a
    // sticker and a drawing of a person.
    const bodyShade = ctx.createLinearGradient(
      x - h * 0.112 + lean, 0, x + h * 0.112 + lean, 0)
    bodyShade.addColorStop(0, 'rgba(0,0,0,0)')
    bodyShade.addColorStop(0.55, 'rgba(0,0,0,0)')
    bodyShade.addColorStop(1, 'rgba(0,0,0,0.26)')
    ctx.fillStyle = bodyShade
    ctx.fill()
    // a neck, so the head is attached to something
    ctx.fillStyle = P.SKIN_SHADE
    ctx.fillRect(x - h * 0.024 + lean, shoulderY - h * 0.030, h * 0.048, h * 0.034)
    // arms resting on the rail
    ctx.strokeStyle = P.COAT_DARK
    ctx.lineWidth = h * 0.050
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x - h * 0.102 + lean, shoulderY + h * 0.04)
    ctx.lineTo(x - h * 0.128 + lean, hipY + h * 0.055)
    ctx.moveTo(x + h * 0.102 + lean, shoulderY + h * 0.04)
    ctx.lineTo(x + h * 0.128 + lean, hipY + h * 0.055)
    ctx.stroke()
    outlined(ctx, lw)
    ctx.beginPath()
    ctx.moveTo(x - h * 0.112 + lean, shoulderY)
    ctx.lineTo(x + h * 0.112 + lean, shoulderY)
    ctx.stroke()
    headBack(ctx, x + lean * 1.4, shoulderY - r * 1.05, r, lw)
    // The city's light on his edge. He is between us and a million lit
    // windows, so the one thing you should be able to see is his outline.
    if (o.rim) {
      const k = Math.min(1, o.rim)
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      // A rim is a CRESCENT on the side the light is on. Run evenly
      // over the whole head and down both shoulders it stopped being
      // light and became an object: a pale band that read as a helmet
      // with headphones on.
      ctx.strokeStyle = `rgba(226,232,246,${0.40 * k})`
      ctx.lineWidth = Math.max(1, h * 0.0075)
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.arc(x, shoulderY - r * 1.05, r, Math.PI * 1.16, Math.PI * 1.70)
      ctx.stroke()
      // and one shoulder, not both
      ctx.beginPath()
      ctx.moveTo(x - h * 0.106, shoulderY + h * 0.03)
      ctx.lineTo(x - h * 0.098, hipY - h * 0.04)
      ctx.stroke()
      ctx.restore()
    }
  } else if (pose === 'sit-back') {
    // Sitting on the brow of a hill, back to us, knees up.
    //
    // The two friends were drawn in the side-on sitting pose, so on a
    // shot whose whole subject is three people looking OUT at a city
    // they sat facing the camera with their faces showing. Nobody sits
    // like that on a hilltop. From behind you get a back, a head, and
    // two knees either side of it, and that is the whole figure.
    const lean = (o.reduced ? 0 : sway) * h * 0.010
    const shoulderY = y - h * 0.425
    const kneeY = y - h * 0.165

    // the knees, out to either side and slightly forward
    ctx.fillStyle = P.TROUSER
    ctx.beginPath()
    ctx.ellipse(x - h * 0.128, kneeY, h * 0.058, h * 0.072, -0.12, 0, Math.PI * 2)
    ctx.ellipse(x + h * 0.128, kneeY, h * 0.058, h * 0.072, 0.12, 0, Math.PI * 2)
    ctx.fill()
    // the shins dropping away under them
    ctx.fillRect(x - h * 0.160, kneeY, h * 0.064, h * 0.170)
    ctx.fillRect(x + h * 0.096, kneeY, h * 0.064, h * 0.170)

    // the back
    ctx.fillStyle = P.COAT
    ctx.beginPath()
    ctx.moveTo(x - h * 0.112 + lean, y)
    ctx.quadraticCurveTo(x - h * 0.128 + lean, shoulderY + h * 0.08,
      x - h * 0.104 + lean, shoulderY - h * 0.004 * breath)
    ctx.lineTo(x + h * 0.104 + lean, shoulderY - h * 0.004 * breath)
    ctx.quadraticCurveTo(x + h * 0.128 + lean, shoulderY + h * 0.08,
      x + h * 0.112 + lean, y)
    ctx.closePath()
    ctx.fill()
    const shade = ctx.createLinearGradient(x - h * 0.104 + lean, 0, x + h * 0.104 + lean, 0)
    shade.addColorStop(0, 'rgba(0,0,0,0)')
    shade.addColorStop(0.55, 'rgba(0,0,0,0)')
    shade.addColorStop(1, 'rgba(0,0,0,0.26)')
    ctx.fillStyle = shade
    ctx.fill()
    outlined(ctx, lw)
    ctx.stroke()

    // the arms, round the knees, which is what makes it sitting rather
    // than kneeling
    ctx.strokeStyle = P.COAT_DARK
    ctx.lineWidth = h * 0.046
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(x - h * 0.100 + lean, shoulderY + h * 0.070)
    ctx.lineTo(x - h * 0.126, kneeY + h * 0.010)
    ctx.moveTo(x + h * 0.100 + lean, shoulderY + h * 0.070)
    ctx.lineTo(x + h * 0.126, kneeY + h * 0.010)
    ctx.stroke()

    ctx.fillStyle = P.SKIN_SHADE
    ctx.fillRect(x - h * 0.022 + lean, shoulderY - h * 0.028, h * 0.044, h * 0.032)
    headBack(ctx, x + lean * 1.4, shoulderY - r * 1.05, r, lw)

    if (o.rim) {
      const k = Math.min(1, o.rim)
      ctx.save()
      ctx.globalCompositeOperation = 'lighter'
      ctx.strokeStyle = `rgba(226,232,246,${0.36 * k})`
      ctx.lineWidth = Math.max(1, h * 0.0070)
      ctx.lineCap = 'round'
      ctx.beginPath()
      ctx.arc(x, shoulderY - r * 1.05, r, Math.PI * 1.16, Math.PI * 1.70)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(x - h * 0.102, shoulderY + h * 0.03)
      ctx.lineTo(x - h * 0.108, y - h * 0.05)
      ctx.stroke()
      ctx.restore()
    }

  } else if (pose === 'desk') {
    // At the desk, seen from behind over the back of the chair. Head and
    // shoulders is all you ever see of anybody working, and it is enough
    // -- the tell is the small shift of weight, not the body.
    const lean = (o.reduced ? 0 : sway) * h * 0.020 + (o.tired || 0) * h * 0.05
    const shoulderY = y - h * 0.30
    ctx.fillStyle = P.COAT
    ctx.beginPath()
    ctx.moveTo(x - h * 0.185, y)
    ctx.quadraticCurveTo(x - h * 0.165 + lean * 0.4, shoulderY + h * 0.05, x - h * 0.105 + lean, shoulderY)
    ctx.lineTo(x + h * 0.105 + lean, shoulderY)
    ctx.quadraticCurveTo(x + h * 0.165 + lean * 0.4, shoulderY + h * 0.05, x + h * 0.185, y)
    ctx.closePath(); ctx.fill()
    outlined(ctx, lw)
    ctx.stroke()
    headBack(ctx, x + lean * 1.3, shoulderY - r * 0.80 + (o.tired || 0) * h * 0.045, r, lw)

  } else if (pose === 'ride') {
    // On a scooter, side on, facing right.
    //
    // The first pass drew the riders standing upright on top of the
    // machines, because the only side-on pose in here was a walk. A
    // rider is a different shape entirely: folded at the hip and the
    // knee, weight forward, hands out in front at bar height. Nothing
    // about him is vertical except his back.
    const hipX = x
    const hipY = y
    const shoulderY = y - h * 0.500
    const leanX = h * 0.085                 // the whole body tips forward
    const barX = x + h * 0.40
    const barY = y - h * 0.26

    // the leg: thigh forward to the knee, shin down to the footboard
    const kneeX = x + h * 0.25
    const kneeY = y - h * 0.010
    outlined(ctx, lw * 1.25)
    ctx.strokeStyle = P.TROUSER
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(hipX - h * 0.02, hipY)
    ctx.lineTo(kneeX, kneeY)
    ctx.lineTo(kneeX + h * 0.020, hipY + h * 0.270)
    ctx.stroke()
    // the shoe on the footboard
    ctx.fillStyle = P.SHOE
    ctx.beginPath()
    ctx.ellipse(kneeX + h * 0.045, hipY + h * 0.295, h * 0.050, h * 0.024, 0, 0, Math.PI * 2)
    ctx.fill()

    // the torso, leaning into it
    ctx.fillStyle = P.COAT
    ctx.beginPath()
    ctx.moveTo(hipX - h * 0.075, hipY + h * 0.01)
    ctx.lineTo(hipX - h * 0.045 + leanX * 0.5, shoulderY)
    ctx.lineTo(hipX + h * 0.075 + leanX, shoulderY + h * 0.012)
    ctx.lineTo(hipX + h * 0.085, hipY + h * 0.012)
    ctx.closePath()
    ctx.fill()
    outlined(ctx, lw)
    ctx.stroke()

    // the arm, straight out to the bar
    ctx.strokeStyle = P.COAT_DARK
    ctx.lineWidth = lw * 2.1
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(hipX + h * 0.045 + leanX, shoulderY + h * 0.03)
    ctx.lineTo(barX, barY)
    ctx.stroke()

    headSide(ctx, hipX + leanX + h * 0.040, shoulderY - r * 1.30, r, lw, { smile: 0.3 })

  } else if (pose === 'walk') {
    // Side on, walking to his right. A figure that slides across the
    // floor with its feet together is a cut-out being dragged; what
    // makes a walk read is the two legs swapping over and the body
    // dropping a little on each step.
    const ph = ((o.phase || 0) % 1 + 1) % 1
    const a = Math.sin(ph * Math.PI * 2)          // front leg
    const b = Math.sin(ph * Math.PI * 2 + Math.PI) // back leg
    const bob = Math.abs(Math.cos(ph * Math.PI * 2)) * h * 0.018
    const groundY = y - bob
    const hipY = groundY - h * 0.40
    const shoulderY = groundY - h * 0.70

    // --- legs ---
    ctx.strokeStyle = P.TROUSER
    ctx.lineWidth = h * 0.085
    ctx.lineCap = 'round'
    for (const swing of [b, a]) {
      const kneeX = x + swing * h * 0.09
      const footX = x + swing * h * 0.20
      // the trailing foot stays down; the leading one lifts
      const lift = Math.max(0, swing) * h * 0.055
      ctx.beginPath()
      ctx.moveTo(x, hipY)
      ctx.lineTo(kneeX, hipY + h * 0.20)
      ctx.lineTo(footX, groundY - lift)
      ctx.stroke()
      ctx.fillStyle = P.SHOE
      ctx.beginPath()
      ctx.roundRect?.(footX - h * 0.045, groundY - lift - h * 0.012, h * 0.115, h * 0.042, h * 0.016)
      ctx.fill()
      ctx.strokeStyle = P.TROUSER
    }

    // --- body ---
    ctx.fillStyle = P.COAT
    ctx.beginPath()
    ctx.moveTo(x - h * 0.075, hipY + h * 0.02)
    ctx.quadraticCurveTo(x - h * 0.090, shoulderY + h * 0.09, x - h * 0.055, shoulderY)
    ctx.lineTo(x + h * 0.070, shoulderY)
    ctx.quadraticCurveTo(x + h * 0.098, shoulderY + h * 0.12, x + h * 0.082, hipY + h * 0.02)
    ctx.closePath(); ctx.fill()
    ctx.fillStyle = P.SHIRT
    ctx.beginPath()
    ctx.moveTo(x + h * 0.012, shoulderY + h * 0.01)
    ctx.lineTo(x + h * 0.066, shoulderY + h * 0.01)
    ctx.quadraticCurveTo(x + h * 0.088, shoulderY + h * 0.12, x + h * 0.070, hipY)
    ctx.lineTo(x + h * 0.020, hipY)
    ctx.closePath(); ctx.fill()

    // --- arms, opposite to the legs ---
    ctx.lineCap = 'round'
    ctx.strokeStyle = P.COAT_DARK
    ctx.lineWidth = h * 0.050
    ctx.beginPath()
    ctx.moveTo(x - h * 0.010, shoulderY + h * 0.03)
    ctx.lineTo(x + b * h * 0.085, shoulderY + h * 0.26)
    ctx.stroke()
    ctx.strokeStyle = P.COAT
    ctx.beginPath()
    ctx.moveTo(x + h * 0.020, shoulderY + h * 0.03)
    ctx.lineTo(x + a * h * 0.095, shoulderY + h * 0.27)
    ctx.stroke()
    ctx.fillStyle = P.SKIN
    ctx.beginPath()
    ctx.arc(x + a * h * 0.095, shoulderY + h * 0.27, h * 0.034, 0, Math.PI * 2)
    ctx.fill()

    // --- head, looking where he is going ---
    headSide(ctx, x + h * 0.030, shoulderY - r * 0.84, r, lw, { smile: 0.35 })

  } else if (pose === 'sit') {
    const hipX = x
    const hipY = y
    const shoulderY = hipY - h * 0.33
    const lean = h * 0.035 + (o.laugh || 0) * h * 0.018
    // thighs along the bed, shins hanging
    ctx.fillStyle = P.TROUSER
    ctx.beginPath()
    ctx.roundRect?.(hipX - h * 0.02, hipY - h * 0.03, h * 0.30, h * 0.085, h * 0.03)
    ctx.roundRect?.(hipX + h * 0.20, hipY - h * 0.02, h * 0.095, h * 0.30, h * 0.03)
    ctx.fill()
    ctx.fillStyle = P.SHOE
    ctx.beginPath()
    ctx.roundRect?.(hipX + h * 0.185, hipY + h * 0.255, h * 0.125, h * 0.045, h * 0.018)
    ctx.fill()
    // torso, leaning toward the screen
    ctx.fillStyle = P.COAT
    ctx.beginPath()
    ctx.moveTo(hipX - h * 0.055, hipY)
    ctx.quadraticCurveTo(hipX - h * 0.075 + lean * 0.4, shoulderY + h * 0.10,
      hipX + lean - h * 0.052, shoulderY)
    ctx.lineTo(hipX + lean + h * 0.072, shoulderY + h * 0.012)
    ctx.quadraticCurveTo(hipX + h * 0.105, shoulderY + h * 0.14, hipX + h * 0.085, hipY)
    ctx.closePath(); ctx.fill()
    ctx.fillStyle = P.SHIRT
    ctx.beginPath()
    ctx.moveTo(hipX + lean + h * 0.010, shoulderY + h * 0.012)
    ctx.lineTo(hipX + lean + h * 0.072, shoulderY + h * 0.012)
    ctx.quadraticCurveTo(hipX + h * 0.098, shoulderY + h * 0.13, hipX + h * 0.070, hipY - h * 0.01)
    ctx.lineTo(hipX + h * 0.020, hipY - h * 0.01)
    ctx.closePath(); ctx.fill()
    // the arm he is propped on, behind him
    ctx.strokeStyle = P.COAT_DARK
    ctx.lineWidth = h * 0.052
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(hipX + lean - h * 0.030, shoulderY + h * 0.05)
    ctx.quadraticCurveTo(hipX - h * 0.13, hipY - h * 0.13, hipX - h * 0.145, hipY + h * 0.005)
    ctx.stroke()
    outlined(ctx, lw)
    headSide(ctx, hipX + lean + h * 0.012, shoulderY - r * 0.86, r, lw, { smile: 0.4 + (o.laugh || 0) * 0.6 })
  } else {
    // asleep on his side, knees drawn up, facing the room
    const headX = x + h * 0.10
    const headY = y - r * 0.80
    ctx.fillStyle = P.COAT
    ctx.beginPath()
    ctx.moveTo(headX + r * 0.5, y - h * 0.02)
    ctx.quadraticCurveTo(x + h * 0.40, y - h * 0.095 - h * 0.006 * breath,
      x + h * 0.62, y - h * 0.01)
    ctx.lineTo(x + h * 0.62, y + h * 0.045)
    ctx.lineTo(headX + r * 0.4, y + h * 0.045)
    ctx.closePath(); ctx.fill()
    ctx.fillStyle = P.TROUSER
    ctx.beginPath()
    ctx.roundRect?.(x + h * 0.52, y - h * 0.035, h * 0.30, h * 0.085, h * 0.03)
    ctx.fill()
    outlined(ctx, lw)
    headSide(ctx, headX, headY, r, lw, { eyeShut: true })
  }
  ctx.restore()
}
