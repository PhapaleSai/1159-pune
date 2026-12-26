// A contact sheet of the film, quickly: several pages in parallel at 1x.
// Reports the mean brightness of every frame, so "is there a black screen"
// is a number and not an impression.
// Usage: node scripts/sheet.mjs <out dir> <marks|a:b:n> [w] [h]
//   marks may include "end@2.5" = seconds after touching the spark
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const [OUT, spec, W = 1850, H = 960] = process.argv.slice(2)
const range = /^([\d.]+):([\d.]+):(\d+)$/.exec(spec)
const marks = range
  ? Array.from({ length: +range[3] }, (_, i) => +range[1] + (range[2] - range[1]) * i / (range[3] - 1))
  : spec.split(',').map(m => (m.startsWith('end@') ? m : Number(m)))
mkdirSync(OUT, { recursive: true })
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' }
const server = createServer(async (req, res) => {
  const path = req.url.split('?')[0]
  const file = join('dist', normalize(path === '/' ? '/index.html' : path))
  try {
    const body = await readFile(file)
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' })
    res.end(body)
  } catch { res.writeHead(404).end('nope') }
})
await new Promise(r => server.listen(0, '127.0.0.1', r))
const browser = await chromium.launch()
const errors = []
const report = []
const queue = marks.map((m, i) => [i, m])
async function worker () {
  const page = await browser.newPage({ viewport: { width: +W, height: +H }, deviceScaleFactor: 1 })
  page.on('pageerror', e => errors.push(String(e)))
  await page.goto(`http://127.0.0.1:${server.address().port}/?dev`)
  await page.fill('#name', process.env.NAME ?? 'Sai')
  await page.click('#start-silent')
  await page.waitForTimeout(5600)              // let the curtain clear
  for (let job; (job = queue.shift());) {
    const [i, m] = job
    const end = typeof m === 'string'
    await page.evaluate(v => window.__seek(v), end ? 0.9995 : m)
    await page.waitForTimeout(end ? 900 : 350)
    if (end) {
      await page.mouse.click(W / 2, H / 2)
      const secs = Number(m.slice(4))
      if (secs > 4) await page.evaluate(v => window.__skip(v), secs - 1.2)   // do not sit through it
      await page.waitForTimeout(Math.min(secs, 4) === secs ? secs * 1000 : 1200)
    }
    const lum = await page.evaluate(() => {
      const c = document.createElement('canvas'); c.width = 64; c.height = 36
      const x = c.getContext('2d'); x.drawImage(document.getElementById('film'), 0, 0, 64, 36)
      const d = x.getImageData(0, 0, 64, 36).data
      let t = 0; for (let k = 0; k < d.length; k += 4) t += (d[k] + d[k + 1] + d[k + 2]) / 3
      return t / (64 * 36)
    })
    report[i] = `${end ? m : m.toFixed(4)}  brightness ${lum.toFixed(0)}`
    await page.screenshot({ path: `${OUT}/${String(i).padStart(3, '0')}.jpg`, type: 'jpeg', quality: 85 })
    if (end) {                                  // the touch is once per page
      await page.reload(); await page.click('#start-silent'); await page.waitForTimeout(5600)
    }
  }
}
await Promise.all(Array.from({ length: Math.min(4, marks.length) }, worker))
console.log(report.join('\n'))
console.log(errors.length ? 'ERRORS: ' + [...new Set(errors)].slice(0, 3).join(' | ') : 'ok')
await browser.close()
server.close()
