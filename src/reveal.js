// The /design page arrives block by block as it is scrolled to: the line draws across, the picture opens, the
// heading rises word by word and the text settles. Each block plays once. Only transform, opacity and clip-path
// move, all in CSS (see "scrolling through /design" in home.css); this file only says when.
const root = document.documentElement
export function reveal(blocks, wait = 0) {
  if (!root.classList.contains('tell')) return
  for (const b of blocks) {
    b.classList.add('blk')
    for (const h of b.matches('h1,h2') ? [b] : b.querySelectorAll('h1,h2,h3')) {
      let i = 0
      for (const t of [...h.childNodes]) {
        if (t.nodeType !== 3) continue                       // the small label beside a name moves with the text
        const parts = t.textContent.trim().split(/\s+/).flatMap((w, n) => { const o = document.createElement('span'), s = document.createElement('span'); o.className = 'wd'; s.textContent = w; s.style.setProperty('--i', i++); o.append(s); return n ? [' ', o] : [o] })
        t.replaceWith(...parts)
      }
    }
  }
  // blocks side by side follow each other, left to right
  const lists = new Map()
  for (const b of blocks) if (b.parentElement) lists.set(b.parentElement, [...(lists.get(b.parentElement) || []), b])
  const see = new IntersectionObserver((es) => {
    const now = es.filter((e) => e.isIntersecting).map((e) => e.target)
    for (const b of now) {
      const row = (lists.get(b.parentElement) || []).filter((x) => now.includes(x) && Math.abs(x.offsetTop - b.offsetTop) < 8)
      b.style.setProperty('--at', Math.max(0, row.indexOf(b)) * 90 + 'ms')
      if (b.getBoundingClientRect().bottom < 0) b.classList.add('past')      // already scrolled by: simply there
      b.classList.add('seen')
      see.unobserve(b)
    }
  }, { rootMargin: '99999px 0px -11% 0px' })
  root.classList.add('told-ready')
  setTimeout(() => blocks.forEach((b) => see.observe(b)), wait)
}
