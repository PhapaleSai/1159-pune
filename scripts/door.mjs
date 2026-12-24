import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
const OUT = '/tmp/claude-1000/s/592031653198/scratchpad/frames'
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' }
const server = createServer(async (req, res) => {
  const file = join('dist', normalize(req.url.split('?')[0] === '/' ? '/index.html' : req.url.split('?')[0]))
  try { const b = await readFile(file); res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' }); res.end(b) }
  catch { res.writeHead(404).end('nope') }
})
await new Promise(r => server.listen(0, r))
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 420, height: 900 }, deviceScaleFactor: 2 })
const errors = []; page.on('pageerror', e => errors.push(String(e)))
await page.goto(`http://127.0.0.1:${server.address().port}/`)
await page.waitForTimeout(800)
await page.screenshot({ path: `${OUT}/door-0.png` })
await page.click('#start-silent')
for (const [n, w] of [[1, 250], [2, 700], [3, 900]]) {
  await page.waitForTimeout(w)
  await page.screenshot({ path: `${OUT}/door-${n}.png` })
}
console.log(errors.length ? 'ERRORS: ' + errors.slice(0, 3).join(' | ') : 'ok')
await browser.close(); server.close()
