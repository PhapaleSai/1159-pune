// Measures what the film actually SOUNDS like: taps the master output with an
// analyser and reports RMS, plus how much of that energy is below 300Hz
// (which a phone speaker simply cannot reproduce).
import { chromium } from 'playwright'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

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

const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
const page = await browser.newPage({ viewport: { width: 420, height: 900 } })

await page.addInitScript(() => {
  const Real = window.AudioContext || window.webkitAudioContext
  window.__peak = 0
  window.__rms = 0
  window.__lowShare = 0
  window.AudioContext = class extends Real {
    constructor (...a) {
      super(...a)
      const an = this.createAnalyser()
      an.fftSize = 2048
      an.connect(super.destination)
      this.__tap = an
      const time = new Float32Array(an.fftSize)
      const freq = new Float32Array(an.frequencyBinCount)
      const binHz = this.sampleRate / an.fftSize
      setInterval(() => {
        an.getFloatTimeDomainData(time)
        let sum = 0; let peak = 0
        for (const v of time) { sum += v * v; peak = Math.max(peak, Math.abs(v)) }
        window.__rms = Math.max(window.__rms, Math.sqrt(sum / time.length))
        window.__peak = Math.max(window.__peak, peak)
        an.getFloatFrequencyData(freq)
        let low = 0; let all = 0
        for (let i = 1; i < freq.length; i++) {
          const p = Math.pow(10, freq[i] / 10)
          all += p
          if (i * binHz < 300) low += p
        }
        if (all > 0) window.__lowShare = low / all
      }, 50)
    }
    get destination () { return this.__tap }
  }
  window.webkitAudioContext = window.AudioContext
})

await page.goto(`http://127.0.0.1:${port}/`)
await page.waitForTimeout(600)
await page.click('#start')
const report = async (label, seconds) => {
  await page.evaluate(() => { window.__rms = 0; window.__peak = 0 })
  await page.waitForTimeout(seconds * 1000)
  const r = await page.evaluate(() => ({ rms: window.__rms, peak: window.__peak, low: window.__lowShare }))
  const db = 20 * Math.log10(r.rms || 1e-9)
  console.log(`${label.padEnd(22)} RMS ${r.rms.toFixed(5)} (${db.toFixed(1)} dBFS)  peak ${r.peak.toFixed(4)}  under-300Hz ${(r.low * 100).toFixed(0)}%`)
  return r
}
await report('prologue (room tone)', 6)
await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
await report('film, early', 10)
await page.waitForTimeout(25000)
await report('film, mid', 10)

await browser.close()
server.close()
