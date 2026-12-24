// Grab specific frames fast, without playing the film in front of them.
// Usage: node scripts/frames.mjs 0.02,0.30,0.55 [w] [h]
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const OUT = '/tmp/claude-1000/s/592031653198/scratchpad/frames'
const marks = (process.argv[2] || '0.02').split(',').map(Number)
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

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 })
const errors = []
page.on('pageerror', e => errors.push(String(e)))
await page.goto(`http://127.0.0.1:${server.address().port}/?dev`)
await page.waitForTimeout(700)
await page.click('#start-silent')
await page.waitForTimeout(300)
for (const m of marks) {
  await page.evaluate(v => window.__seek(v), m)
  await page.waitForTimeout(700)
  await page.screenshot({ path: `${OUT}/${m.toFixed(3)}.png` })
}
console.log(errors.length ? 'ERRORS: ' + errors.slice(0, 3).join(' | ') : 'ok')
await browser.close()
server.close()
