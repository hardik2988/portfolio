// Takes a picture of every page of the Semester 1 book, for the moment a page bends.
// Run it again after changing a course, a professor photo or the page design:
//   1. npm run dev
//   2. npx -y -p playwright-core -c "node tools/make_pages.cjs"
// It needs Google Chrome. It writes public/pages/*.webp and src/pages.js.
const { chromium } = require(process.argv[2] || 'playwright-core'), fs = require('fs'), path = require('path')
const root = path.join(__dirname, '..'), out = path.join(root, 'public/pages')
;(async () => {
  fs.mkdirSync(out, { recursive: true })
  const b = await chromium.launch({ channel: 'chrome' })
  const p = await (await b.newContext({ viewport: { width: 1500, height: 1000 }, deviceScaleFactor: 2, reducedMotion: 'reduce' })).newPage()
  await p.goto('http://localhost:3000/'); await p.waitForTimeout(2500)
  await p.addStyleTag({ content: '.shot{position:fixed;left:0;top:0;z-index:999;width:450px;height:597px;--pw:450px;--ph:597px;--kx:1}.shot .pg{transform:none!important;border-radius:0}.shot .pg::after,.shot .dim,body::before{display:none!important}' })
  const keys = {}
  for (const id of await p.evaluate(() => [...document.querySelectorAll('.flat [data-page]')].map((n) => n.dataset.page))) {
    keys[id] = await p.evaluate(async (id) => {
      const n = document.querySelector(`.flat [data-page="${id}"]`), box = document.createElement('div')
      document.querySelector('.shot')?.remove()
      box.className = 'shot'; box.append(n.cloneNode(true)); document.body.append(box)
      await Promise.all([...box.querySelectorAll('img')].map((i) => i.decode()))
      return n.dataset.key
    }, id)
    const png = (await p.screenshot({ clip: { x: 0, y: 0, width: 450, height: 597 } })).toString('base64')
    const webp = await p.evaluate(async (png) => {
      const i = new Image(); i.src = 'data:image/png;base64,' + png; await i.decode()
      const c = Object.assign(document.createElement('canvas'), { width: i.width, height: i.height }); c.getContext('2d').drawImage(i, 0, 0)
      return c.toDataURL('image/webp', .9).split(',')[1]
    }, png)
    fs.writeFileSync(path.join(out, id + '.webp'), Buffer.from(webp, 'base64'))
    console.log(id, Math.round(webp.length * .75 / 1024) + ' KB')
  }
  fs.writeFileSync(path.join(root, 'src/pages.js'), '// Made by tools/make_pages.cjs. A page whose words changed since then turns flat instead of bending.\nexport const keys = ' + JSON.stringify(keys, null, 2) + '\n')
  await b.close()
})()
