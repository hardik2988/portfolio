// Photographs this website for the Design page: the moments its six principles describe.
//   1. npm run dev   2. npx -y -p playwright-core -c "node tools/make_shots.cjs"   3. python tools/make_figures.py
// It needs Google Chrome. It writes tools/.shots/way-*.png.
const { chromium } = require(process.argv[2] || 'playwright-core'), path = require('path')
const out = (n) => path.join(__dirname, '.shots', `way-${n}.png`)
;(async () => {
  const b = await chromium.launch({ channel: 'chrome' })
  const p = await (await b.newContext({ viewport: { width: 1440, height: 860 }, deviceScaleFactor: 2 })).newPage()
  const open = async (hash = '') => { await p.goto('about:blank'); await p.goto('http://localhost:3000/' + hash); await p.waitForTimeout(4000) }
  await open()
  await p.screenshot({ path: out('focal') })
  await p.fill('#q', 'design'); await p.waitForTimeout(700)
  await p.screenshot({ path: out('control') })
  await p.keyboard.press('Escape')
  await p.locator('.book[aria-label*="What I study"]').evaluate((x) => { x.focus(); x.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })) })
  await p.waitForTimeout(3500)
  await p.screenshot({ path: out('ground') })
  await open('#semester')
  await p.screenshot({ path: out('cover') })
  await p.click('#bShut'); await p.waitForTimeout(2600)
  await p.screenshot({ path: out('tiles') })
  await p.click('#bNext'); await p.waitForTimeout(2400)
  await p.screenshot({ path: out('list') })
  await p.click('#bNext'); await p.waitForTimeout(2400); await p.click('#bNext'); await p.waitForTimeout(2400)
  await p.screenshot({ path: out('course') })
  await open('#journey')
  await p.evaluate(() => { document.querySelector('#bar').style.visibility = 'hidden'; scrollBy({ top: 150, behavior: 'instant' }) }); await p.waitForTimeout(1600)
  await p.screenshot({ path: out('line') })
  // where the pieces of the open book are, for the cropping in make_figures.py
  await b.close()
})()
