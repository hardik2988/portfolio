import { projects } from './projects.js'
import { arrive, go as pass } from './pass.js'

const $ = (s, el = document) => el.querySelector(s)
const $$ = (s, el = document) => [...el.querySelectorAll(s)]
const N = projects.length, WIDE = 54, PITCH = 57, STEP = 176, FLOOR = 669, SIZE = 260
const HOME = document.title
const root = document.documentElement, room = $('#room'), row = $('#row'), shelf = $('#shelf'), rig = $('#rig'), live = $('#live')
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const mod = (a, n) => ((a % n) + n) % n
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const mix = (a, b, t) => a + (b - a) * t
const smooth = (x) => x * x * (3 - 2 * x)
const esc = (t) => t.replace('&', '&amp;')
const art = (p, small) => `/wall/${p.slug}${small ? '-small' : ''}.webp`
const light = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return .3 * r + .59 * g + .11 * b > 140 }
const onInk = (hex) => light(hex) ? '#17181c' : '#f6f3ec'
const MARK = '<svg viewBox="0 0 116 100" aria-hidden="true"><path fill="currentColor" d="M0 0h18v41h26V0h18v100H44V59H18v41H0zM68 50 94 0h22L90 50l26 50H94z"/></svg>'

// ---------- build the shelf: one spine and one cover for each project ----------
const spines = projects.map((p, i) => {
  const el = document.createElement('button'), h = [172, 163, 169, 160, 174][i % 5], lean = [-.5, .35, -.2, .5, -.3][i % 5]
  el.type = 'button'
  el.className = 'spine'
  el.setAttribute('aria-label', `${p.title}: ${p.kind}`)
  el.style.cssText = `height:${h}px;top:${FLOOR - h}px;--c:${p.spine};--t:${onInk(p.spine)};--lean:${lean}deg;--i:${i};transform:rotate(${lean}deg)`
  el.innerHTML = `<span><b>${p.title}</b><i>${p.kind}</i></span>${MARK}`
  shelf.append(el)
  return { el, i, h, c: p.spine, x: 0 }
})
const covers = projects.map((p, i) => {
  const el = document.createElement('button')
  el.type = 'button'
  el.className = 'cover'
  el.setAttribute('aria-label', `Open ${p.title}: ${p.kind}`)
  el.innerHTML = `<img src="${art(p, 1)}" alt="" draggable="false" width="200" height="200">`
  row.append(el)
  return { el, i, r: 0 }
})

// ---------- layout: the picture covers the screen; the rest is placed in the picture's own pixels ----------
let k = 1, L = {}                                // scale of the room, and the visible part of the wall
function layout() {
  const w = innerWidth, h = innerHeight
  k = Math.max(w / 1600, h / 893)
  const vw = w / k, vh = h / k
  const left = vw >= 1500 ? (1600 - vw) / 2 : clamp(760 - vw / 2, 0, 1600 - vw)
  const top = vh >= 640 ? Math.min((893 - vh) / 2, 46) : 696 - vh      // the shelf always stays in view
  room.style.transform = `translate(${(-left * k).toFixed(2)}px,${(-top * k).toFixed(2)}px) scale(${k})`
  const l = Math.max(240, left + 8), r = Math.min(1265, left + vw - 8), narrow = r - l < 860, short = h < 480 && !narrow
  const u = clamp(k, short ? .9 : .97, 1.3) / k, t = Math.max(62, top + 6), side = narrow ? 14 * u : 28
  root.style.setProperty('--u', u.toFixed(3))
  root.classList.toggle('narrow', narrow)
  root.classList.toggle('short', short)
  root.classList.toggle('few', u > 1.04)
  const ceil = t + (narrow ? 112 : 66) * u, floor = 462, q = clamp(Math.min((floor - ceil - 22) / SIZE, (r - l - 56) / SIZE), .5, 1.12)
  const cy = (ceil + floor) / 2 + (narrow ? 2 : -4)
  const cx = narrow ? (l + r) / 2 : 752.5
  // the covers take the space between the header and the shelf, with room for the caption under them
  const roof = t + (narrow ? 108 : 64) * u, words = 64 * u + 12, m = clamp((488 - roof - words) / 200, .6, 1)
  const rowY = roof + 100 * m + Math.max(0, 488 - roof - words - 200 * m) * .45
  L = { l, r, u, q, cx, cy, m, mid: narrow ? (l + r) / 2 : 752.5 }
  const put = (id, s) => Object.assign($(id).style, Object.fromEntries(Object.entries(s).map(([a, b]) => [a, typeof b === 'number' ? b.toFixed(1) + 'px' : b])))
  put('#head', { left: l + side, top: t + (narrow ? 12 : 20), width: r - l - side * 2 })
  put('#view', { left: L.mid + (short ? 75 : 0), top: t + (narrow ? 66 : 25) * (narrow ? u : 1) })
  put('#row', { left: l, width: r - l, top: rowY })
  put('#cap', { left: L.mid, top: rowY + 100 * m + 12 })
  root.classList.toggle('tight', rowY + 100 * m + words > 474 - 9 * u)
  put('#hint', { left: L.mid, top: 478 - 9 * u })
  put('#rig', { left: cx, top: cy, transform: `scale(${q.toFixed(3)})` })
  if (narrow) {
    put('#info', { left: l + 4, right: 1600 - r + 4, bottom: 893 - (top + vh) + 12, top: 'auto' })
    $('#info').append($('#steps'))
    put('#steps', { left: 'auto', bottom: 'auto' })
  } else {
    put('#info', { left: l + 28, right: 'auto', bottom: 893 - 514, top: 'auto' })
    room.insertBefore($('#steps'), live)
    put('#steps', { left: cx + SIZE * q / 2 + 26, bottom: 893 - (cy + SIZE * q / 2) })
  }
  const x0 = L.mid - (N * PITCH - 3) / 2
  for (const s of spines) { s.x = x0 + s.i * PITCH; s.el.style.left = s.x.toFixed(1) + 'px' }
  put('#ground', { left: x0 - 26, width: N * PITCH + 49 })
  wake()
}

// ---------- the row of covers: one loop that sleeps when nothing moves ----------
let s = 0, T = 0, focus = -1, raf = 0, last = 0, drag = null, dragged = false
const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) } }
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, .05)
  last = now
  s += (T - s) * (calm.matches ? 1 : 1 - Math.exp(-(drag ? 22 : 7) * dt))
  const busy = Math.abs(T - s) > 2e-4
  if (!busy) s = T
  if (!drag && Math.abs(s) > 4 * N) { const n = Math.round(s / N) * N; s -= n; T -= n }
  for (const c of covers) {
    const r = mod(c.i - s + N / 2, N) - N / 2, a = Math.abs(r), x = (r * STEP + 34 * Math.sin(clamp(r, -1, 1) * Math.PI / 2)) * L.m
    c.r = r
    c.el.style.transform = `translate3d(${x.toFixed(2)}px,0,0) scale(${(mix(.77, 1, smooth(Math.max(0, 1 - a))) * L.m).toFixed(4)})`
    c.el.style.opacity = clamp((N / 2 - a) / .34, 0, 1).toFixed(3)      // a cover leaving one end comes back at the other
    c.el.style.zIndex = 20 - Math.round(a * 2)
  }
  const f = mod(Math.round(s), N)
  if (f !== focus) caption(f, Math.sign(T - s) || 1)
  raf = busy || drag ? requestAnimationFrame(frame) : 0
}
function caption(i, dir) {
  const box = $('#cap'), first = focus < 0, p = projects[i], el = document.createElement('div')
  focus = i
  for (const o of [...box.children]) o.animate([{ opacity: getComputedStyle(o).opacity, transform: 'none' }, { opacity: 0, transform: `translateX(${-dir * 16}px)` }], { duration: 180, easing: 'ease-out', fill: 'both' }).onfinish = () => o.remove()
  el.innerHTML = `<b>${p.title}</b>${p.kind}<small>2026</small>`
  box.append(el)
  if (!first && !calm.matches) el.animate([{ opacity: 0, transform: `translateX(${dir * 16}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, delay: 70, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' })
}
const move = (n) => { T = Math.round(T) + n; wake() }

let wheelSum = 0, wheelAt = 0, wheelDone = false
addEventListener('wheel', (e) => {                // one step for each swipe of the wheel or trackpad
  if (out) return
  const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY
  if (e.timeStamp - wheelAt > 160) { wheelSum = 0; wheelDone = false }
  wheelAt = e.timeStamp
  wheelSum += d
  if (!wheelDone && Math.abs(wheelSum) > 24) { wheelDone = true; move(Math.sign(wheelSum)) }
}, { passive: true })
row.addEventListener('pointerdown', (e) => {
  dragged = false
  if (e.button || drag) return
  drag = { id: e.pointerId, x: e.clientX, T, v: 0, px: e.clientX, pt: e.timeStamp, on: false }
})
addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id) return
  const dx = e.clientX - drag.x
  if (!drag.on && Math.abs(dx) < 6) return
  if (!drag.on) { drag.on = dragged = true; row.classList.add('drag') }
  const ms = e.timeStamp - drag.pt
  if (ms > 0) drag.v = drag.v * .6 + (e.clientX - drag.px) / ms * .4
  drag.px = e.clientX
  drag.pt = e.timeStamp
  T = drag.T - dx / k / (STEP * L.m)
  wake()
})
function drop(e) {
  if (!drag || e.pointerId !== drag.id) return
  const flick = drag.on && e.type === 'pointerup' && e.timeStamp - drag.pt < 80 ? drag.v : 0
  T = Math.round(T - clamp(flick * 130 / k / (STEP * L.m), -3, 3))
  drag = null
  row.classList.remove('drag')
  wake()
}
addEventListener('pointerup', drop)
addEventListener('pointercancel', drop)
row.addEventListener('click', (e) => {
  const c = covers.find((c) => c.el === e.target.closest('.cover'))
  if (dragged || !c) return
  // keyboard users open a cover straight away; a click first brings it to the middle
  if (Math.abs(c.r) < .5) pullFrom(c.i)
  else if (e.detail === 0) { T = Math.round(T + c.r); wake(); pullFrom(c.i) }
  else { T = Math.round(T + c.r); wake() }
})

// ---------- one sleeve and how it travels ----------
const bigs = []                                  // the large sleeves, loaded and unpacked once
const bez = (t) => 1 - (1 - t) ** 3.2, inout = (t) => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2
function makeRecord(sp) {
  const p = projects[sp.i], el = document.createElement('div')
  el.className = 'record'
  el.innerHTML = `<button type="button" class="sleeve" aria-label="Put the project back"><span class="cast"></span><img src="${art(p)}" alt="" width="260" height="260" draggable="false"><span class="dim"></span></button>`
  rig.append(el)                                 // the newest one is on top
  const big = bigs[sp.i]
  if (big && !big.isConnected) $('.sleeve img', el).replaceWith(big)
  const sleeve = $('.sleeve', el)
  const px = (sp.x + WIDE / 2 - L.cx) / L.q, py = (FLOOR - 34 - sp.h / 2 - L.cy) / L.q, sx = WIDE / SIZE / L.q, sy = sp.h / SIZE / L.q
  // height and lift lead, width follows: the sleeve rises first, then opens like a page
  const frames = [], cast = []
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, up = bez(Math.min(1, t / .86)), open = inout(clamp((t - .1) / .9, 0, 1))
    frames.push({ transform: `translate(${mix(px, 0, open).toFixed(2)}px,${mix(py, 0, up).toFixed(2)}px) scale(${mix(sx, 1, open).toFixed(4)},${mix(sy, 1, up).toFixed(4)})` })
    cast.push({ opacity: smooth(clamp((t - .35) / .65, 0, 1)).toFixed(3) })
  }
  const opt = { duration: calm.matches ? 1 : 900, easing: 'linear', fill: 'both' }
  const rise = [sleeve.animate(frames, opt), $('.cast', el).animate(cast, opt), $('.dim', el).animate([{ opacity: .34 }, { opacity: 0, offset: .7 }, { opacity: 0 }], opt)]
  const rec = { el, sp, gone: false }
  // going back plays the same journey in reverse, from wherever it had got to
  rec.leave = (fast) => {
    if (rec.gone) return
    rec.gone = true
    el.style.pointerEvents = 'none'
    el.inert = true
    for (const a of rise) { a.playbackRate = fast ? 2.4 : 1.65; a.reverse() }
    rise[0].onfinish = () => { el.remove(); if (out !== rec && out?.sp !== sp) sp.el.classList.remove('pulled') }
  }
  sleeve.onclick = () => putBack()
  return rec
}

// ---------- getting ready: everything a pull needs is loaded and drawn once, invisibly, while nothing moves ----------
let cool = null
async function warm() {
  await Promise.all(projects.map((p, n) => { const i = new Image(260, 260); i.alt = ''; i.draggable = false; i.src = art(p); return i.decode().then(() => { bigs[n] = i }).catch(() => {}) }))
  if (out || calm.matches) return
  if (raf || drag || document.hidden) { setTimeout(warm, 400); return }
  const box = document.createElement('div'), rec = makeRecord(spines[0])
  rec.el.getAnimations({ subtree: true }).forEach((a) => { if (a.effect.getTiming().iterations === 1) a.finish() })
  rec.el.inert = true
  box.className = 'record'
  box.append(...bigs.filter((i) => i && !i.isConnected))
  rig.prepend(box)
  root.classList.add('warm')
  cool = () => { rec.el.remove(); box.remove(); root.classList.remove('warm'); cool = null }
  setTimeout(() => cool?.(), 350)
}

// ---------- pulling and putting back ----------
let out = null, talk = 0, back = null, keys = false
function pull(sp) {
  if (out?.sp === sp) return
  cool?.()
  const swap = !!out
  if (out) { const old = out; out = null; old.leave(true) } else { back = document.activeElement; keys = !!back?.matches?.('#row :focus-visible') }
  clearTimeout(talk)
  lift(null)
  root.classList.remove('told')
  root.classList.add('out')
  for (const x of spines) if (x !== sp) x.el.classList.remove('pulled')
  sp.el.classList.add('pulled')
  out = makeRecord(sp)
  row.inert = true
  view()
  // bring the matching cover to the middle, so it is waiting there afterwards
  let d = mod(sp.i - Math.round(T), N)
  if (d > N / 2) d -= N
  T = Math.round(T) + d
  wake()
  const p = projects[sp.i], rec = out
  talk = setTimeout(() => {
    if (out !== rec) return
    tell(p)
    root.classList.add('told')
  }, calm.matches ? 0 : swap ? 480 : 560)
  if (keys) $('.sleeve', rec.el).focus({ preventScroll: true })
  live.textContent = `${p.title}. ${p.kind}. ${p.text}`
  document.title = `${p.title}: Hardik Kumar`
}
function put() {
  if (!out) return
  const old = out
  out = null
  clearTimeout(talk)
  root.classList.remove('told')
  old.leave()
  row.inert = false
  setTimeout(() => { if (!out) root.classList.remove('out') }, calm.matches ? 0 : 300)
  view()
  document.title = HOME
  if (back?.isConnected && back !== document.body) back.focus({ preventScroll: true })
  back = null
}
function tell(p) {
  $('#i-kind').textContent = p.kind
  $('#i-title').textContent = p.title
  $('#i-text').textContent = p.text
  $('#i-meta').innerHTML = `${esc(p.course)}<br>${p.team} · ${p.role || 'My role: to be added'}`
  const mark = $('a[aria-label="GitHub"] svg').outerHTML      // the same GitHub mark as in the header
  const link = (u, t) => u ? `<a href="${u}" target="_blank" rel="noopener">${t}</a>` : ''
  $('#i-links').innerHTML = link(p.live, 'Open live site') + link(p.code, mark + 'GitHub repo') || 'The site link is coming later.'
}
function view() { $$('#view button').forEach((b) => b.setAttribute('aria-pressed', (b.dataset.v === 'shelf') === !!out)) }
const pullFrom = (i) => go(spines[i])
const step = (n) => go(spines[mod(out.sp.i + n, N)])

// ---------- addresses: /projects and /project/<slug> ----------
function go(sp) {
  if (!sp || out?.sp === sp) return
  const url = `/project/${projects[sp.i].slug}`
  if (out) history.replaceState(history.state, '', url); else history.pushState({ here: true }, '', url)
  pull(sp)
}
function putBack() { if (history.state?.here) history.back(); else { history.pushState(null, '', '/projects'); put() } }
function route() {
  const slug = location.pathname.match(/^\/project\/([^/]+)\/?$/)?.[1], pi = projects.findIndex((p) => p.slug === slug)
  if (pi >= 0) pull(spines[pi]); else put()
  if (slug && pi < 0) { history.replaceState(null, '', '/projects'); live.textContent = 'That project is not on the shelf.' }
}
addEventListener('popstate', route)

// ---------- controls ----------
$('#view').onclick = (e) => { const v = e.target.dataset.v; if (v === 'shelf' && !out) pullFrom(focus); else if (v === 'wall' && out) putBack() }
$('#p-prev').onclick = () => out && step(-1)
$('#p-next').onclick = () => out && step(1)
addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { const n = e.key === 'ArrowLeft' ? -1 : 1; if (out) step(n); else move(n) }
  else if (e.key === 'Escape' && out) putBack()
  else if (e.key === 'Enter' && !out && document.activeElement === document.body) pullFrom(focus)
})
const spineAt = (t) => { const el = t.closest?.('.spine'); return el && spines.find((x) => x.el === el) }
shelf.addEventListener('click', (e) => { const sp = spineAt(e.target); if (!sp) return; if (out?.sp === sp) putBack(); else go(sp) })
let lifted = null
function lift(sp) {
  if (lifted === sp) return
  lifted?.el.classList.remove('up')
  lifted = sp
  if (sp && out?.sp !== sp) sp.el.classList.add('up')
}
shelf.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse') lift(spineAt(e.target) || null) })
shelf.addEventListener('pointerleave', () => lift(null))
shelf.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) lift(spineAt(e.target)) })
shelf.addEventListener('focusout', () => lift(null))

// ---------- clock ----------
function tick() {
  const d = new Date()
  $('#clock').textContent = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
  $('#date').textContent = d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', '')
}
tick()
setInterval(tick, 15000)

// ---------- start ----------
addEventListener('resize', () => {
  layout()
  if (out) { const sp = out.sp; out.el.remove(); out.gone = true; sp.el.classList.remove('pulled'); const told = root.classList.contains('told'); out = null; pull(sp); if (told) out.el.getAnimations({ subtree: true }).forEach((a) => { if (a.effect.getTiming().iterations === 1) a.finish() }) }
})
layout()
const photo = $('#photo')
Promise.race([Promise.all([photo.decode().catch(() => {}), document.fonts.ready]), new Promise((r) => setTimeout(r, 2500))]).then(() => {
  root.classList.add('ready')
  arrive($('#me svg'))
  if (!calm.matches) { root.classList.add('hello'); setTimeout(() => root.classList.remove('hello'), 1700) }
  if (location.pathname === '/projects' || location.pathname === '/projects/') { if (!calm.matches) s = T - 1.6 }
  wake()
  setTimeout(route, location.pathname.startsWith('/project/') && !calm.matches ? 500 : 0)
  setTimeout(warm, 1500)
})
