// Drives the built film headlessly and captures a frame per shot.
// The film is tap-advanced: this taps when it stops, exactly as a viewer does.
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const OUT = process.argv[2] || '/tmp/claude-1000/s/592031653198/scratchpad/shots'
const W = Number(process.argv[3] || 420)
const H = Number(process.argv[4] || 900)
mkdirSync(OUT, { recursive: true })

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' }
const server = createServer(async (req, res) => {
  const file = join('dist', normalize(req.url.split('?')[0] === '/' ? '/index.html' : req.url.split('?')[0]))
  try {
    const body = await readFile(file)
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' })
    res.end(body)
  } catch { res.writeHead(404).end('nope') }
})
await new Promise(r => server.listen(0, r))
const port = server.address().port

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })
const errors = []
page.on('pageerror', e => errors.push(String(e)))
page.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })

await page.goto(`http://127.0.0.1:${port}/`)
await page.waitForTimeout(900)
await page.screenshot({ path: `${OUT}/00-title.png` })
await page.click('#start-silent')

const pos = () => page.evaluate(() => ({
  s: Number(document.getElementById('film').dataset.s || 0),
  waiting: document.getElementById('film').dataset.waiting === '1'
}))

let n = 0
let lastShot = -1
const deadline = Date.now() + Number(process.env.BUDGET_MS || 400000)
while (Date.now() < deadline) {
  const p = await pos()
  // one frame per shot, taken a moment after the cut settles
  const shot = Math.floor(p.s * 1000)
  if (shot !== lastShot) {
    lastShot = shot
    if (!process.env.ENDING_ONLY && n % 3 === 0) {
      await page.screenshot({ path: `${OUT}/f${String(n).padStart(3, '0')}-${p.s.toFixed(3)}.png` })
    }
    n++
  }
  if (p.waiting) {
    await page.waitForTimeout(process.env.ENDING_ONLY ? 150 : 1600)
    if (!process.env.ENDING_ONLY) await page.screenshot({ path: `${OUT}/wait-${p.s.toFixed(3)}.png` })
    await page.mouse.click(W / 2, H / 2)
    await page.waitForTimeout(300)
  }
  if (p.s > 0.999) break
  await page.waitForTimeout(process.env.ENDING_ONLY ? 120 : 700)
}
// the ember
await page.waitForTimeout(1200)
await page.screenshot({ path: `${OUT}/z1-ember.png` })
await page.mouse.click(W / 2, H / 2)
await page.waitForTimeout(3000)
await page.screenshot({ path: `${OUT}/z2-message.png` })
await page.waitForTimeout(2500)
await page.screenshot({ path: `${OUT}/z2b-message.png` })
await page.waitForTimeout(9000)
await page.screenshot({ path: `${OUT}/z3-endcard.png` })

console.log(errors.length ? 'PAGE ERRORS:\n' + errors.slice(0, 5).join('\n') : 'no page errors')
await browser.close()
server.close()
