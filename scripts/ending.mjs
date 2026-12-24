// Grab the ending deterministically: seek to the last frame, touch the
// ember, and photograph the greeting at fixed delays after the touch.
//
// shots.mjs plays the film to get here, and its taps kept arming the ember
// early, so every "greeting" frame it took was really the end card.
// Usage: node scripts/ending.mjs [w] [h]
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const OUT = '/tmp/claude-1000/s/592031653198/scratchpad/frames'
const W = Number(process.argv[2] || 420)
const H = Number(process.argv[3] || 900)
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

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })
const errors = []
page.on('pageerror', e => errors.push(String(e)))
await page.goto(`http://127.0.0.1:${server.address().port}/?dev`)
await page.waitForTimeout(700)
await page.click('#start-silent')
await page.waitForTimeout(300)
await page.evaluate(() => window.__seek(0.9995))
await page.waitForTimeout(1500)
await page.screenshot({ path: `${OUT}/end-0-ember.png` })
await page.mouse.click(W / 2, H / 2)
for (const [label, wait] of [['1-forming', 1400], ['2-held', 1800], ['3-still-held', 3000]]) {
  await page.waitForTimeout(wait)
  await page.screenshot({ path: `${OUT}/end-${label}.png` })
}
console.log(errors.length ? 'ERRORS: ' + errors.slice(0, 3).join(' | ') : 'ok')
await browser.close()
server.close()
