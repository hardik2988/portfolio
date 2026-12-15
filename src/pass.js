// The passage between the pages (home, /design and the projects shelf): the old page clears to paper, the H and
// the K of the logo slide together, the next page opens, and the mark glides into its place in that page's logo.
// Everything that moves is a plain box moved by transform or opacity, so the browser can do it off the main thread.
import './pass.css'

const root = document.documentElement, pass = document.querySelector('#pass'), [mark, h, k] = ['.mark', '.h', '.k'].map((s) => pass.querySelector(s))
const calm = matchMedia('(prefers-reduced-motion: reduce)'), OUT = 'cubic-bezier(.16, 1, .3, 1)', GLIDE = 'cubic-bezier(.6, 0, .1, 1)'
const both = { fill: 'both' }
let leaving = false, running = []
const move = (el, frames, o) => { const a = el.animate(frames, { ...both, ...o }); running.push(a); return a }
const clear = () => { for (const a of running) a.cancel(); running = []; leaving = false; root.classList.remove('arrive', 'leave') }

export async function go(url) {
  if (leaving) return
  if (calm.matches) { location.href = url; return }
  leaving = true
  root.classList.add('leave')
  move(pass, [{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' })
  move(h, [{ transform: 'translateY(112%)' }, { transform: 'none' }], { duration: 620, delay: 110, easing: OUT })
  move(k, [{ transform: 'translateX(105%)' }, { transform: 'none' }], { duration: 620, delay: 210, easing: OUT })
  try { sessionStorage.setItem('pass', Date.now()) } catch { /* private window: the next page simply opens */ }
  await new Promise((ok) => setTimeout(ok, 600))          // both halves have all but arrived; loading the page hides the rest
  if (leaving) location.href = url
}

// `home`: the small logo the mark should land on, if it is on screen. `rise`: what comes up behind it.
// `ready`: the paper stays down until the page has done its heavy first work, so nothing stutters once it lifts.
// `start`: the page's own entrance, begun the moment the mark starts to move.
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms))
const frame = () => new Promise((ok) => requestAnimationFrame(ok))
const idle = (ms) => new Promise((ok) => window.requestIdleCallback ? requestIdleCallback(ok, { timeout: ms }) : setTimeout(ok, 40))
export async function arrive(home, rise = [], { ready, start } = {}) {
  const begin = () => { const f = start; start = null; f?.() }
  if (calm.matches) { clear(); await ready; begin(); return }
  if (!root.classList.contains('arrive')) {
    await ready
    begin()
    rise.forEach((el, i) => move(el, [{ opacity: 0, transform: 'translateY(18px)' }, { opacity: 1, transform: 'none' }], { duration: 700, delay: 40 + i * 70, easing: OUT }))
    return
  }
  for (const el of rise) el.style.opacity = 0
  await Promise.race([Promise.all([document.fonts.ready, ready]), wait(2500)])      // never hold the paper for long
  await frame(); await frame()                     // let the new page settle before anything moves
  await idle(400)                                  // and wait for its first busy moment to pass, so the glide never shares a frame with it
  const a = mark.getBoundingClientRect(), r = home?.getBoundingClientRect(), b = r && r.bottom > 0 && r.top < innerHeight ? r : null      // the logo may be scrolled away
  let land
  if (b?.width) {
    const s = Math.min(b.width / a.width, b.height / a.height)
    home.style.visibility = 'hidden'
    land = move(mark, [{ transform: 'none' }, { transform: `translate(${b.x + b.width / 2 - a.x - a.width / 2}px, ${b.y + b.height / 2 - a.y - a.height / 2}px) scale(${s})` }], { duration: 820, easing: GLIDE })
  } else land = move(mark, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(-22px)', opacity: 0 }], { duration: 420, easing: 'ease-in-out' })
  move(pass.querySelector('.sheet0'), [{ opacity: 1 }, { opacity: 0 }], { duration: 460, delay: b?.width ? 240 : 160, easing: 'ease-out' })
  rise.forEach((el, i) => { el.style.opacity = ''; move(el, [{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 820, delay: 320 + i * 80, easing: OUT }) })
  await frame()                                    // the glide is already running on the graphics chip; now the page may start its own entrance
  begin()
  await land.finished.catch(() => {})
  if (b) home.style.visibility = ''
  await Promise.allSettled(running.map((x) => x.finished))
  if (!leaving) clear()
}

// any ordinary click on a link that crosses from one page to another
const page = (p) => p === '/' ? 'home' : /^\/design\/?$/.test(p) ? 'design' : /^\/projects?(\/|$)/.test(p) ? 'projects' : null
document.addEventListener('click', (e) => {
  const a = e.target.closest?.('a[href]')
  if (!a || a.target || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.origin !== location.origin) return
  const here = page(location.pathname), there = page(a.pathname)
  if (!here || !there || here === there) return
  e.preventDefault()
  go(a.href)
})
// the Back button can bring a page back exactly as it was left: covered
addEventListener('pageshow', (e) => { if (e.persisted) clear() })
