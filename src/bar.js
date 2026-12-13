// The highlight in the section bar: one pill that glides to the chosen tab, stretching and closing on the way.
// It is a full-width layer cut to shape with clip-path, so nothing in the bar is laid out again while it moves.
const bar = document.querySelector('#bar'), pill = document.createElement('i')
let now = null, held = 0
pill.setAttribute('aria-hidden', 'true')
bar.prepend(pill)
bar.classList.add('glides')

// `jump` puts it there at once instead of gliding
function place(a, jump) {
  const w = bar.clientWidth, h = bar.clientHeight
  if (jump) pill.style.transition = 'opacity .25s'
  if (a) pill.style.clipPath = `inset(${a.offsetTop}px ${w - a.offsetLeft - a.offsetWidth}px ${h - a.offsetTop - a.offsetHeight}px ${a.offsetLeft}px round 99px)`
  pill.style.opacity = a ? 1 : 0
  if (jump) { pill.offsetWidth; pill.style.transition = '' }
}
// `a` is the tab to light, or null for none. While a click is still scrolling the page there, the tabs it passes are skipped.
export function light(a) {
  if (a === now || performance.now() < held) return
  place(a, !now)                                   // from nothing, it fades in where it belongs
  now = a
}
bar.addEventListener('click', (e) => {
  const a = e.target.closest('a')
  if (!a || a.matches('.dark') || a.querySelector('svg') || e.metaKey || e.ctrlKey || e.shiftKey) return
  held = 0
  light(a)
  held = performance.now() + 1400
})
addEventListener('scrollend', () => { held = 0; dispatchEvent(new Event('scroll')) })
addEventListener('pageshow', (e) => { if (e.persisted) { held = 0; now = null; light(bar.querySelector('[aria-current]')) } })
const again = () => place(now, true)
addEventListener('resize', again)
document.fonts.ready.then(again)
