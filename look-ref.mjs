import { chromium } from 'playwright'
const OUT = '/tmp/claude-1000/s/592031653198/scratchpad/ref'
const b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 420, height: 900 }, deviceScaleFactor: 2 })
await p.goto('https://337-courtyard-k4m9.vercel.app/?v=2', { waitUntil: 'networkidle' })
await p.waitForTimeout(2500)
for (let i = 0; i < 10; i++) {
  await p.mouse.click(210, 540)
  await p.waitForTimeout(3000)
  await p.screenshot({ path: `${OUT}/s${String(i).padStart(2,'0')}.png` })
  const txt = (await p.evaluate(() => document.body.innerText)).replace(/\s+/g,' ').trim().slice(0,150)
  console.log(i, '|', txt)
}
await b.close()
