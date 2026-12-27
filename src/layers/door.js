/**
 * The front door, a little after eight. The bell goes, Mom gets there first,
 * and the two of them are on the mat.
 */
import { seededAt } from '../core/rand.js'
import { drawPerson, CAST } from './people.js'
import { bubble, mood, nameTag } from './words.js'

const clamp01 = (x) => Math.max(0, Math.min(1, x))
const ease = (k) => k * k * (3 - 2 * k)
const between = (q, a, b, e = 0.03) => Math.min(clamp01((q - a) / e), clamp01((b - q) / e))

export function doorLayout (w, h) {
  const tall = h > w
  const H = tall ? w * 0.62 : Math.min(h * 0.62, w * 0.36)
  const floor = tall ? h * 0.80 : h * 0.88
  const dw = H * 0.70
  const door = { x: tall ? w * 0.53 : w * 0.56, w: tall ? Math.min(dw, w * 0.43) : dw, top: floor - H * 1.14 }
  return { tall, H, floor, door, mom: door.x - H * (tall ? 0.24 : 0.30) }
}

/** How the telling-off goes: she scolds, he is upset, his father has an opinion, she relents. */
export function scoldAt (q) {
  return q < 0.33 ? 'scold' : q < 0.46 ? 'upset' : q < 0.68 ? 'dad' : q < 0.82 ? 'cone' : 'wish'
}

export function drawDoor (ctx, env) {
  if (!env.door) return
  ctx._layer?.('door')
  const { w, h } = env
  const q = env.door
  const late = !!env.late
  const ck = env.reduced ? 0 : (env.clock || 0)
  const L = doorLayout(w, h)
  const { H, floor, door, tall } = L
  const open = ease(clamp01((q - (late ? 0.05 : 0.24)) / (late ? 0.035 : 0.14)))

  // --- the hall: a warm wall, a skirting, a tiled floor ---
  const wall = ctx.createLinearGradient(0, 0, 0, floor)
  wall.addColorStop(0, 'rgb(214,164,120)'); wall.addColorStop(1, 'rgb(244,206,156)')
  ctx.fillStyle = wall
  ctx.fillRect(0, 0, w, h)
  const tiles = ctx.createLinearGradient(0, floor, 0, h)
  tiles.addColorStop(0, 'rgb(206,166,136)'); tiles.addColorStop(1, 'rgb(140,104,98)')
  ctx.fillStyle = tiles
  ctx.fillRect(0, floor, w, h - floor)
  ctx.strokeStyle = 'rgba(110,70,66,0.25)'
  ctx.lineWidth = Math.max(1, H * 0.004)
  for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(w / 2 + i * w * 0.10, floor); ctx.lineTo(w / 2 + i * w * 0.24, h); ctx.stroke() }
  ctx.beginPath(); ctx.moveTo(0, floor + (h - floor) * 0.42); ctx.lineTo(w, floor + (h - floor) * 0.42); ctx.stroke()
  ctx.fillStyle = 'rgb(150,96,76)'
  ctx.fillRect(0, floor - H * 0.035, w, H * 0.035)

  // --- on the wall: family photographs, a lamp in its niche, the shoe rack ---
  const px = tall ? w * 0.08 : w * 0.12
  const py = floor - H * (tall ? 1.42 : 1.08)
  for (const [i, dx, dy, pw, ph] of [[0, 0, 0, 0.22, 0.17], [1, 0.27, 0.03, 0.14, 0.18], [2, 0.03, 0.21, 0.15, 0.12]]) {
    ctx.fillStyle = 'rgb(116,70,54)'
    ctx.fillRect(px + dx * H, py + dy * H, pw * H, ph * H)
    ctx.fillStyle = ['rgb(186,214,220)', 'rgb(250,226,176)', 'rgb(206,222,186)'][i]
    ctx.fillRect(px + (dx + 0.014) * H, py + (dy + 0.014) * H, (pw - 0.028) * H, (ph - 0.028) * H)
    for (let k = 0; k < (i ? 2 : 4); k++) {             // somebody's cousins
      const fx = px + (dx + pw * (k + 1) / (i ? 3 : 5)) * H
      ctx.fillStyle = ['rgb(196,86,80)', 'rgb(70,112,160)', 'rgb(226,160,60)', 'rgb(100,140,100)'][k]
      ctx.beginPath(); ctx.arc(fx, py + (dy + ph - 0.03) * H, H * 0.024, Math.PI, 0); ctx.fill()
      ctx.fillStyle = 'rgb(176,120,88)'
      ctx.beginPath(); ctx.arc(fx, py + (dy + ph - 0.068) * H, H * 0.015, 0, Math.PI * 2); ctx.fill()
    }
  }
  const rk = { x: tall ? w * 0.03 : w * 0.255, w: H * (tall ? 0.36 : 0.40) }
  ctx.fillStyle = 'rgb(132,84,62)'
  ctx.fillRect(rk.x, floor - H * 0.24, rk.w, H * 0.018)
  ctx.fillRect(rk.x, floor - H * 0.12, rk.w, H * 0.014)
  ctx.fillRect(rk.x, floor - H * 0.24, H * 0.016, H * 0.24); ctx.fillRect(rk.x + rk.w - H * 0.016, floor - H * 0.24, H * 0.016, H * 0.24)
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = ['rgb(236,236,240)', 'rgb(70,82,120)', 'rgb(200,80,84)'][i % 3]
    ctx.beginPath(); ctx.ellipse(rk.x + rk.w * (0.20 + (i % 3) * 0.30), floor - H * (i < 3 ? 0.022 : 0.142), H * 0.052, H * 0.022, 0, 0, Math.PI * 2); ctx.fill()
  }
  // a money plant, because of course
  const gx = rk.x + rk.w * 0.5
  ctx.fillStyle = 'rgb(196,98,66)'
  ctx.fillRect(gx - H * 0.04, floor - H * 0.32, H * 0.08, H * 0.08)
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI * (0.10 + 0.80 * i / 8)
    ctx.fillStyle = i % 2 ? 'rgb(82,150,92)' : 'rgb(112,176,100)'
    ctx.beginPath(); ctx.ellipse(gx + Math.cos(a) * H * 0.07, floor - H * 0.34 + Math.sin(a) * H * 0.07, H * 0.045, H * 0.020, a, 0, Math.PI * 2); ctx.fill()
  }

  // --- the doorway: the landing outside, and who is on it ---
  const dx = door.x
  const dh = floor - door.top
  ctx.save()
  ctx.beginPath(); ctx.rect(dx, door.top, door.w, dh); ctx.clip()
  const out = ctx.createLinearGradient(0, door.top, 0, floor)
  out.addColorStop(0, 'rgb(86,78,140)'); out.addColorStop(0.6, 'rgb(150,112,150)'); out.addColorStop(1, 'rgb(186,136,130)')
  ctx.fillStyle = out
  ctx.fillRect(dx, door.top, door.w, dh)
  for (let i = 0; i < 16; i++) {
    ctx.fillStyle = `rgba(255,${200 + (i % 3) * 20},130,0.85)`
    ctx.fillRect(dx + door.w * seededAt(i, 431), door.top + dh * (0.30 + 0.16 * seededAt(i, 432)), H * 0.012, H * 0.016)
  }
  ctx.fillStyle = 'rgb(110,78,100)'
  ctx.fillRect(dx, door.top + dh * 0.62, door.w, H * 0.018)
  for (let i = 0; i < 9; i++) ctx.fillRect(dx + door.w * i / 8, door.top + dh * 0.62, H * 0.010, dh * 0.38)
  ctx.restore()

  const light = [1.06, 0.95, 0.84]
  const step = late ? clamp01((q - 0.47) / 0.05) : 0             // called in, for something
  const inside = late ? 0 : clamp01((q - 0.76) / 0.24)
  const friends = (clip) => {
    ctx.save()
    if (clip) { ctx.beginPath(); ctx.rect(dx, door.top, door.w, dh); ctx.clip() }
    ;(late ? ['sai'] : ['gunesh', 'vishal']).forEach((id, i) => {
      const k = CAST[id].size
      const fx = late
        ? dx + door.w * 0.50 + (L.mom + H * 0.47 - dx - door.w * 0.50) * step
        : dx + door.w * [0.74, 0.32][i] - inside * (H * 1.0 + dx * 0.8)
      if (!clip) { ctx.fillStyle = 'rgba(60,24,30,0.22)'; ctx.beginPath(); ctx.ellipse(fx, floor + H * 0.02, H * 0.15, H * 0.02, 0, 0, Math.PI * 2); ctx.fill() }
      drawPerson(ctx, {
        x: fx, y: floor + H * 0.02 - H * k * 0.465, h: H * k, dir: -1, look: CAST[id], light, clock: ck + i * 2, smile: 1,
        pose: inside > 0 || (step > 0 && step < 1) ? 'walk' : 'stand', phase: inside * 2.6 + step * 1.1 + i * 0.4, wave: i ? between(q, 0.36, 0.62) : 0, gape: i || late ? 0 : between(q, 0.40, 0.46),
        ...(late ? { sorry: between(q, 0.17, 0.255), sad: q > 0.255 && q < 0.53, slump: between(q, 0.32, 0.54, 0.04) * 1.6, smile: q > 0.72 ? 1 : q > 0.32 && q < 0.53 ? -2 : -0.4, joy: q > 0.77 ? 1 : 0, cone: q > 0.77 ? 1 : 0 } : {})
      })
    })
    ctx.restore()
  }
  if (open > 0 && !inside && !step) friends(true)

  // --- the door itself, swinging in on its right-hand hinge ---
  const frame = 'rgb(122,70,48)'
  const lw = door.w * (1 - 0.80 * open)
  const drop = H * 0.05 * open
  const hx = dx + door.w
  const leaf = (a, b, c, d) => {                       // a panel, in the leaf's own perspective
    const X = (k) => hx - lw * (1 - k)
    const T = (k, v) => { const t = door.top - drop * (1 - k); const m = dh + drop * 2 * (1 - k); return t + m * v }
    ctx.beginPath(); ctx.moveTo(X(a), T(a, b)); ctx.lineTo(X(c), T(c, b)); ctx.lineTo(X(c), T(c, d)); ctx.lineTo(X(a), T(a, d)); ctx.closePath(); ctx.fill()
  }
  ctx.fillStyle = 'rgb(164,96,58)'; leaf(0, 0, 1, 1)
  ctx.fillStyle = 'rgb(138,78,48)'
  for (const [b, d] of [[0.06, 0.30], [0.35, 0.60], [0.65, 0.94]]) { leaf(0.12, b, 0.46, d); leaf(0.54, b, 0.88, d) }
  ctx.fillStyle = 'rgb(244,206,110)'
  ctx.beginPath(); ctx.arc(hx - lw * 0.93, floor - dh * 0.46, H * 0.020, 0, Math.PI * 2); ctx.fill()
  ctx.fillStyle = frame
  const f = H * 0.05
  ctx.fillRect(dx - f, door.top - f, f, dh + f); ctx.fillRect(hx, door.top - f, f, dh + f); ctx.fillRect(dx - f, door.top - f, door.w + f * 2, f)

  // the toran over it: mango leaves and marigolds
  for (let i = 0; i <= 12; i++) {
    const k = i / 12
    const tx = dx - f + (door.w + f * 2) * k
    const ty = door.top - f * 0.2 + H * 0.022 * Math.sin(k * Math.PI * 3) ** 2
    ctx.fillStyle = 'rgb(76,142,80)'
    ctx.beginPath(); ctx.ellipse(tx, ty + H * 0.050, H * 0.015, H * 0.045, Math.sin(ck * 1.2 + i) * 0.08, 0, Math.PI * 2); ctx.fill()
    ctx.fillStyle = i % 2 ? 'rgb(255,168,40)' : 'rgb(255,206,64)'
    ctx.beginPath(); ctx.arc(tx, ty, H * 0.025, 0, Math.PI * 2); ctx.fill()
  }
  // rangoli just inside
  const cx = dx + door.w * 0.5
  const cy = floor + (h - floor) * 0.52
  for (let ring = 3; ring > 0; ring--) {
    for (let i = 0; i < 8 * ring; i++) {
      const a = i / (8 * ring) * Math.PI * 2
      ctx.fillStyle = ['rgb(255,246,226)', 'rgb(236,92,120)', 'rgb(255,190,70)'][ring - 1]
      ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * H * 0.075 * ring, cy + Math.sin(a) * H * 0.022 * ring, H * 0.014, H * 0.007, 0, 0, Math.PI * 2); ctx.fill()
    }
  }

  // --- Mom, from the kitchen ---
  // on the late one she storms off, and comes back with ice cream
  const went = late ? clamp01((q - 0.415) / 0.055) : 0
  const back = late ? clamp01((q - 0.66) / 0.06) : 0
  const walk = back || (went ? 1 - went : clamp01(q / (late ? 0.045 : 0.20)))
  const spot = back ? L.mom - H * (tall ? 0.40 : 0.46) : L.mom
  const mx = -H * 0.25 + (spot + H * 0.25) * (went && !back ? 1 - went : 1 - (1 - walk) ** 2)
  const dadIn = late ? clamp01((q - 0.465) / 0.06) : 0
  if (dadIn > 0) {                                     // and now his father, off the sofa, glasses still on
    const dad = CAST.dad
    const fx = -H * 0.25 + (L.mom + H * 0.25) * (1 - (1 - dadIn) ** 2)
    const tells = between(q, 0.54, 0.665)
    const shakes = Math.sin(ck * 12) * H * 0.004 * tells
    ctx.fillStyle = 'rgba(60,24,30,0.24)'
    ctx.beginPath(); ctx.ellipse(fx, floor + H * 0.02, H * 0.17, H * 0.022, 0, 0, Math.PI * 2); ctx.fill()
    drawPerson(ctx, { x: fx + shakes, y: floor + H * 0.02 - H * dad.size * 0.465, h: H * dad.size, pose: dadIn < 1 ? 'walk' : 'stand', phase: dadIn * 2.6, look: dad, light, clock: ck, smile: 1,
      wag: tells, joy: q > 0.60 ? 1 : 0, gape: tells * (0.4 + 0.4 * Math.sin(ck * 11)), cone: q > 0.80 ? 1 : 0 })
  }
  ctx.fillStyle = 'rgba(60,24,30,0.24)'
  ctx.beginPath(); ctx.ellipse(mx, floor + H * 0.02, H * 0.17, H * 0.022, 0, 0, Math.PI * 2); ctx.fill()
  drawPerson(ctx, {
    x: mx, y: floor + H * 0.02 - H * 0.90 * 0.465, h: H * 0.90, pose: (went && !back) || walk < 1 ? 'walk' : 'stand', phase: walk * 2.6,
    dir: went && !back ? -1 : 1, look: late && q > 0.255 && q < 0.345 ? { ...CAST.mom, skin: [228, 128, 100] } : CAST.mom, light, clock: ck, smile: 1, ...(late
      ? { cheers: between(q, 0.035, 0.072), cross: q < 0.60, smile: q < 0.60 ? -1.6 : 1, wag: Math.max(between(q, 0.08, 0.17), between(q, 0.255, 0.33)), hips: between(q, 0.17, 0.255) + between(q, 0.33, 0.42), cone: back ? 1 : 0, cones: back && q < 0.80, offer: between(q, 0.72, 0.80) }
      : { cheers: between(q, 0.21, 0.40), wave: between(q, 0.58, 0.76) * 0.9 })
  })
  const rage = late ? between(q, 0.255, 0.345) : 0       // the word "police" did it
  for (let i = 0; i < 8 && rage > 0; i++) {
    const u = (ck * 1.1 + i / 8) % 1
    const side = i % 2 ? 1 : -1
    ctx.fillStyle = `rgba(232,72,56,${0.65 * (1 - u) * rage})`
    ctx.beginPath(); ctx.arc(mx + H * (0.04 + side * (0.09 + u * 0.10)), floor - H * (0.86 + u * 0.12), H * (0.012 + u * 0.022), 0, Math.PI * 2); ctx.fill()
  }
  if (inside > 0 || step > 0) friends(false)

  if (tall) {                                          // a brass lantern, in all that height
    const lx = w * 0.42
    const ly = floor - H * 1.86
    ctx.fillStyle = 'rgb(116,74,48)'
    ctx.fillRect(lx - H * 0.004, 0, H * 0.008, ly)
    const lg = ctx.createRadialGradient(lx, ly + H * 0.10, 0, lx, ly + H * 0.10, H * 0.55)
    lg.addColorStop(0, 'rgba(255,246,206,0.85)'); lg.addColorStop(0.2, 'rgba(255,226,150,0.35)'); lg.addColorStop(1, 'rgba(255,214,130,0)')
    ctx.fillStyle = lg
    ctx.fillRect(lx - H * 0.55, ly - H * 0.45, H * 1.1, H * 1.1)
    ctx.fillStyle = 'rgb(190,128,56)'
    ctx.beginPath(); ctx.moveTo(lx - H * 0.03, ly); ctx.lineTo(lx + H * 0.03, ly); ctx.lineTo(lx + H * 0.10, ly + H * 0.07); ctx.lineTo(lx - H * 0.10, ly + H * 0.07); ctx.closePath(); ctx.fill()
    ctx.fillRect(lx - H * 0.08, ly + H * 0.20, H * 0.16, H * 0.02)
    ctx.fillStyle = 'rgb(255,244,196)'
    ctx.fillRect(lx - H * 0.075, ly + H * 0.07, H * 0.15, H * 0.13)
    ctx.fillStyle = 'rgb(190,128,56)'
    for (const k of [-0.078, -0.004, 0.070]) ctx.fillRect(lx + H * k, ly + H * 0.07, H * 0.008, H * 0.13)
  }

  // the hall light
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  const g = ctx.createRadialGradient(w * 0.42, 0, 0, w * 0.42, 0, H * 1.5)
  g.addColorStop(0, 'rgba(255,226,166,0.30)'); g.addColorStop(1, 'rgba(255,200,130,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
  ctx.restore()

  const say = (a, b, x, y, line) => { const on = between(q, a, b); if (on > 0) bubble(ctx, w, h, x, y, H, line, on) }
  if (late) {
    const herX = L.mom - H * 0.25
    const hisX = (step > 0 ? L.mom + H * 0.47 : dx + door.w * 0.50) + H * 0.23
    for (const [a, b, x, face] of [
      [0.07, 0.25, herX, '😡'], [0.18, 0.26, hisX, '😰'], [0.26, 0.41, herX, '🤬'],
      [0.33, 0.47, hisX, '😭'], [0.54, 0.67, L.mom - H * 0.25, '😂'], [0.72, 0.99, L.mom - H * (tall ? 0.20 : 0.26), '🥰'], [0.77, 0.99, hisX, '🤩']
    ]) mood(ctx, x, floor - H * 0.86, H * 0.17, face, between(q, a, b), ck)
    say(0.08, 0.17, L.mom, floor - H * 1.02, 'Yeh koi time hai ghar aane ka?! 😡')
    say(0.18, 0.255, dx + door.w * 0.50, floor - H * 1.06, 'Sorry Mummy, police ne pakad liya tha 😰')
    say(0.265, 0.335, L.mom, floor - H * 1.02, 'POLICE?! Teen log, ek scooter pe?! 🤬')
    say(0.345, 0.43, dx + door.w * 0.50, floor - H * 1.06, 'Naye saal pe bhi daant... 🥺')
    say(0.54, 0.665, L.mom, floor - H * 1.10, 'Yeh nahi sudhrega! 🤣')
    say(0.70, 0.80, spot, floor - H * 1.02, 'Achha... yeh lo, teeno ke liye Cornetto! 🍦')
    say(0.82, 0.895, spot, floor - H * 1.02, 'Happy New Year, Sai beta! ❤️')
    say(0.905, 0.99, L.mom + H * 0.47, floor - H * 1.06, 'Happy New Year, Mummy Papa! 🤗')
    nameTag(ctx, w, L.mom, floor + H * (tall ? 0.11 : 0.075), H, "Sai's Mom", between(q, 0.07, 0.40))
    nameTag(ctx, w, L.mom, floor + H * (tall ? 0.11 : 0.075), H, "Sai's Dad", between(q, 0.53, 0.70))
    return
  }
  nameTag(ctx, w, L.mom, floor + H * (tall ? 0.11 : 0.075), H, "Sai's Mom", between(q, 0.18, 0.96))
  nameTag(ctx, w, dx + door.w * 0.76, floor + H * (tall ? 0.21 : 0.075), H, 'Gunesh', between(q, 0.38, 0.78))
  nameTag(ctx, w, dx + door.w * 0.32, floor + H * (tall ? 0.11 : 0.075), H, 'Vishal', between(q, 0.38, 0.78))
  say(0.39, 0.57, dx + door.w * 0.34, floor - H * 1.06, 'Namaste Aunty! 🙏')
  say(0.59, 0.80, L.mom, floor - H * 1.02, 'Arre, andar aao! 😊')
}
