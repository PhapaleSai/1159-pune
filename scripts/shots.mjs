// Drives the built film headlessly and captures one frame per act.
// Usage: node scripts/shots.mjs [outDir] [width] [height]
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
  const url = req.url.split('?')[0]
  const file = join('dist', normalize(url === '/' ? '/index.html' : url))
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
await page.waitForTimeout(500)

// Walk the film by setting scroll and letting the pacer catch up.
const marks = [
  ['01-asleep', 0.02], ['02-stirs', 0.10], ['03-to-window', 0.16],
  ['04-2300', 0.22], ['05-2320', 0.33], ['06-neighbour', 0.50],
  ['07-anar', 0.54], ['08-quiet', 0.66], ['09-breath', 0.80],
  ['10-countdown', 0.86], ['11-midnight', 0.91], ['12-ember', 0.995]
]
const only = process.env.ONLY ? process.env.ONLY.split(',') : null
for (const [name, s] of marks.filter(m => !only || only.some(o => m[0].includes(o)))) {
  await page.evaluate((target) => {
    const max = document.documentElement.scrollHeight - window.innerHeight
    window.scrollTo(0, max * target)
  }, s)
  // The film advances at its own pace however hard you scroll, so wait for it
  // to actually get there rather than guessing at a timeout.
  await page.waitForFunction(
    (target) => Number(document.getElementById('film').dataset.s || 0) >= target - 0.004,
    s, { timeout: 180000, polling: 200 }
  )
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${OUT}/${name}.png` })
}

// touch the ember
if (!only || only.includes('ember')) {
await page.mouse.click(W / 2, H / 2)
await page.waitForTimeout(900)
await page.screenshot({ path: `${OUT}/13-burst.png` })
await page.waitForTimeout(2200)
await page.screenshot({ path: `${OUT}/14-message.png` })
}

console.log(errors.length ? 'PAGE ERRORS:\n' + errors.join('\n') : 'no page errors')
await browser.close()
server.close()
