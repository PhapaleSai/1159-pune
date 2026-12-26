/**
 * The Pune Metro, crossing the city on its viaduct.
 *
 * It earns its place twice over: the line is the one thing in the city with
 * a straight edge, which gives the eye something to hold in a field of
 * scattered lights, and the train is the only thing down there that MOVES.
 * A still city at midnight reads as a photograph no matter how many windows
 * are lit.
 *
 * Returns where the train is, 0..1 across the frame, or null between runs.
 */
/** Pune Metro's magenta. The one colour that says which city this is. */
export const METRO_PINK = 'rgb(206,42,122)'
export const METRO_PINK_DK = 'rgb(146,26,86)'

export const METRO_Y = 0.612
export const METRO_PERIOD = 26

export function trainAt (clock, reduced) {
  if (reduced) return 0.5
  const q = ((clock % METRO_PERIOD) + METRO_PERIOD) % METRO_PERIOD / METRO_PERIOD
  if (q > 0.62) return null                  // between trains
  return -0.16 + (q / 0.62) * 1.32
}

export function drawMetro (ctx, env) {
  const { w, h, reduced } = env
  const ck = env.clock || 0
  const y = h * METRO_Y
  const deckH = Math.max(2, h * 0.0075)

  // the piers, marching away from us
  ctx.fillStyle = 'rgba(26,27,40,0.95)'
  const piers = Math.max(5, Math.round(w / 110))
  for (let i = 0; i <= piers; i++) {
    const px = (i / piers) * w
    ctx.fillRect(px - w * 0.0055, y + deckH, w * 0.011, h * 0.052)
  }
  // the deck
  ctx.fillStyle = 'rgb(30,31,46)'
  ctx.fillRect(0, y, w, deckH)
  ctx.fillStyle = 'rgba(150,158,190,0.22)'
  ctx.fillRect(0, y, w, Math.max(1, deckH * 0.3))

  const u = trainAt(ck, reduced)
  if (u == null) return

  // --- the train ---
  //
  // Pune's trains are magenta down the flank, and that one stripe is the
  // whole reason this reads as PUNE Metro rather than as a lit grey box
  // on a viaduct that could be anywhere.
  const tw = w * 0.26
  const th = Math.max(5, h * 0.019)
  const tx = u * w - tw / 2
  const ty = y - th
  const cars = 6
  const cw = tw / cars

  // the shadow it throws on the deck, travelling with it
  ctx.fillStyle = 'rgba(0,0,0,0.30)'
  ctx.fillRect(tx, y, tw, Math.max(1, deckH * 0.5))

  // body: pale above the waist, magenta below it
  ctx.fillStyle = 'rgb(214,217,228)'
  ctx.fillRect(tx, ty, tw, th * 0.62)
  ctx.fillStyle = METRO_PINK
  ctx.fillRect(tx, ty + th * 0.60, tw, th * 0.30)
  ctx.fillStyle = METRO_PINK_DK
  ctx.fillRect(tx, ty + th * 0.86, tw, th * 0.14)
  // the roof, catching the sky
  ctx.fillStyle = 'rgba(172,178,198,0.9)'
  ctx.fillRect(tx, ty, tw, Math.max(1, th * 0.12))
  // a nose on the leading car, so it has a direction
  ctx.fillStyle = METRO_PINK
  ctx.beginPath()
  ctx.moveTo(tx + tw, ty + th * 0.10)
  ctx.lineTo(tx + tw + cw * 0.22, ty + th * 0.52)
  ctx.lineTo(tx + tw, ty + th)
  ctx.closePath()
  ctx.fill()

  for (let c = 0; c < cars; c++) {
    const cx = tx + c * cw
    // the gangway between carriages
    if (c) {
      ctx.fillStyle = 'rgba(40,24,38,0.85)'
      ctx.fillRect(cx - cw * 0.015, ty, cw * 0.03, th)
    }
    for (let k = 0; k < 3; k++) {
      ctx.fillStyle = 'rgba(255,244,214,0.88)'
      ctx.fillRect(cx + cw * (0.12 + k * 0.26), ty + th * 0.18, cw * 0.18, th * 0.34)
    }
  }

  // the windows' own glow, so the train is a light source and not a decal
  const lit = ctx.createLinearGradient(0, ty, 0, ty + th * 2.4)
  lit.addColorStop(0, 'rgba(255,238,206,0.20)')
  lit.addColorStop(1, 'rgba(255,238,206,0)')
  ctx.fillStyle = lit
  ctx.fillRect(tx - cw * 0.3, ty, tw + cw * 0.6, th * 2.4)

  // headlight, and the light it throws on the deck under it
  const glow = ctx.createRadialGradient(tx + tw, ty + th * 0.5, 0, tx + tw, ty + th * 0.5, tw * 0.5)
  glow.addColorStop(0, 'rgba(255,240,205,0.30)')
  glow.addColorStop(1, 'rgba(255,220,160,0)')
  ctx.fillStyle = glow
  ctx.fillRect(tx + tw - tw * 0.5, ty - tw * 0.5, tw, tw)
  const spill = ctx.createLinearGradient(tx, 0, tx + tw, 0)
  spill.addColorStop(0, 'rgba(255,224,168,0)')
  spill.addColorStop(0.5, 'rgba(255,224,168,0.16)')
  spill.addColorStop(1, 'rgba(255,224,168,0)')
  ctx.fillStyle = spill
  ctx.fillRect(tx, y + deckH, tw, h * 0.02)
  // and a wash of its own colour on the deck, which is what sells it
  const pinkSpill = ctx.createLinearGradient(tx, 0, tx + tw, 0)
  pinkSpill.addColorStop(0, 'rgba(206,42,122,0)')
  pinkSpill.addColorStop(0.5, 'rgba(206,42,122,0.13)')
  pinkSpill.addColorStop(1, 'rgba(206,42,122,0)')
  ctx.fillStyle = pinkSpill
  ctx.fillRect(tx, y + deckH, tw, h * 0.012)
}
