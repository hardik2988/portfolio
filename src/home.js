import { books, courses, journey } from './content.js'
import { startBook } from './semester.js'
import { arrive, go as pass } from './pass.js'
import { light } from './bar.js'

const $ = (s, el = document) => el.querySelector(s)
const $$ = (s, el = document) => [...el.querySelectorAll(s)]
const root = document.documentElement
const calm = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]))
const cover = (id) => `/books/${id}.webp`

// ---------- build the floating books ----------
const stage = $('#stage'), home = $('#home'), tip = $('#tip')
const TILT = [-16, 12, -8, 15, -13, 9, -18, 11, -6, 17, -12, 7]
const all = books.map((b, i) => {
  const sh = document.createElement('div'), el = document.createElement('div')
  sh.className = 'shadow'
  el.className = 'book'
  el.tabIndex = 0
  el.setAttribute('role', 'button')
  el.setAttribute('aria-label', `Open ${b.title}`)
  el.innerHTML = `<div class="b3d" style="--bg:${b.bg};--sp:${b.spine};--end:${b.end}"><div class="face back"></div><div class="face board"></div><div class="face spine"></div><div class="face edge"></div><div class="face tp"></div><div class="face bt"></div>
    ${b.goes ? '' : `<div class="face page1" aria-hidden="true"><p>${esc(b.page)}</p><ul>${b.lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul></div>
<div class="leafs" aria-hidden="true"></div>`}
    <div class="face front"><div class="cv"><img alt="" draggable="false" src="${cover(b.id)}"></div><div class="inside"></div></div></div>`
  stage.append(sh, el)
  const zero = () => ({ x: 0, y: 0, z: 0, rx: 0, ry: 0, rz: 0, s: 0, o: 0, open: 0 })
  return { ...b, i, el, sh, front: $('.front', el), leaf: { p: 0, v: 0, bend: 0, strips: null }, leafs: $('.leafs', el), seed: Math.sin(i * 91.7) * .5 + .5, tilt: TILT[i % 12], p: zero(), v: zero(), tg: zero(), hov: false, openT: 0, z: -1, o: -1 }
})
let order = [...all]                             // place on the ring
const byDepth = [...all]

// ---------- state ----------
let W = 1, H = 1, mob = false, BW = 0, BH = 0, D = 0, BIG = 1
let mode = 'orbit', focused = null, lastFocus = null, phase = -.35, phaseV = 0, mx = .5, my = .5, px = -9999, py = -9999
let zig = 0                                      // how far neighbours step up and down from the loop
let drag = null, spin = null, raf = 0, last = 0, born = 0, seen = true, scroll = 0, path = null

// the free room around the headline: books stay inside the screen and outside the words
let box = { l: 0, t: 0, r: 1, b: 1 }, words = { x: 0, y: 0, w: 1, h: 1 }, grid = { top: 0 }
const FX = .66, FY = .78, N = all.length          // half width and half height of a tilted book, per unit of its width
function size() {
  const hero = $('#hero'), k = hero.getBoundingClientRect().width / hero.offsetWidth || 1
  W = home.clientWidth
  H = home.clientHeight
  mob = W <= 760
  box = { l: 8, t: mob ? 122 : 80, r: W - 10, b: H - (mob ? 70 : 12) }
  // measure the words themselves, not the box around them
  const range = document.createRange()
  range.selectNodeContents($('#sub'))
  const chips = [$('#cta'), ...$$('.chip')].map((c) => [c.offsetLeft, c.offsetLeft + c.offsetWidth])
  const w = Math.max(...$$('h1 .ln > span').map((s) => s.offsetWidth), range.getBoundingClientRect().width / k, Math.max(...chips.map((c) => c[1])) - Math.min(...chips.map((c) => c[0])))
  words = { x: W / 2, y: (box.t + box.b) / 2, w: w / 2 + (mob ? 5 : 16), h: hero.offsetHeight / 2 + (mob ? 4 : 8) }
  hero.style.top = words.y + 'px'
  grid.top = box.t + 8 + hero.offsetHeight * .56 + 18
  hero.style.setProperty('--gy', (box.t + 8 + hero.offsetHeight * .28 - words.y).toFixed(1) + 'px')

  // The largest books that can go all the way round without touching. A size is tried out by walking the
  // whole loop and checking every pair of neighbours as tilted rectangles.
  trace()
  let best = null
  for (const j of [.8, .3]) {
    let lo = 20, hi = mob ? 130 : 230
    for (let i = 0; i < 8; i++) { const mid = (lo + hi) / 2; if (clear(ring(mid), mid, j)) lo = mid; else hi = mid }
    if (!best || lo > best.w * 1.04) best = { w: lo, j }
  }
  BW = best.w
  zig = best.j
  path = ring(BW)
  BH = BW * 1.327
  BIG = mob ? Math.min(W * .4 / BW, H * .27 / BH) : H * .56 / BH      // size of an opened book
  D = BW * .085 * BIG
  // books are drawn at their opened size and scaled down, so the text stays sharp when one opens
  stage.style.setProperty('--w', BW * BIG + 'px')
  stage.style.setProperty('--h', BH * BIG + 'px')
  stage.style.setProperty('--d', D + 'px')
  for (const b of all) { b.sh.style.width = BW + 'px'; b.sh.style.height = BH + 'px' }
}
// how wide a book may be at a point without leaving the screen or touching the words
function roomAt(x, y) {
  const out = Math.min((x - box.l) / FX, (box.r - x) / FX, (y - box.t) / FY, (box.b - y) / FY)
  const dx = Math.abs(x - words.x) - words.w, dy = Math.abs(y - words.y) - words.h
  return Math.max(16, Math.min(out, Math.max(dx / FX, dy / FY)))
}
// The loop: in every direction from the words, take the roomiest spot, then smooth the line.
const M = 360
let track = []
function trace() {
  const cx = (box.l + box.r) / 2, hw = (box.r - box.l) / 2, hh = (box.b - box.t) / 2, raw = []
  for (let i = 0; i < M; i++) {
    const a = i / M * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), e = .5
    const ux = Math.sign(c) * Math.abs(c) ** e * hw, uy = Math.sign(s) * Math.abs(s) ** e * hh
    let best = -1, bx = 0, by = 0
    for (let t = .3; t <= 1; t += .01) { const x = cx + ux * t, y = words.y + uy * t, r = roomAt(x, y); if (r > best + .2) { best = r; bx = x; by = y } }
    raw.push({ x: bx, y: by })
  }
  const R = 16
  track = raw.map((_, i) => {
    let x = 0, y = 0
    for (let k = -R; k <= R; k++) { const q = raw[(i + k + M) % M]; x += q.x; y += q.y }
    x /= 2 * R + 1
    y /= 2 * R + 1
    return { x, y, room: roomAt(x, y) }
  })
}
// L counts how many books fit along the loop. Tight stretches count for little, so books hurry through them.
function ring(size) {
  const pts = []
  let L = 0
  for (let i = 0; i <= M; i++) {
    const { x, y, room } = track[i % M], w = Math.min(size, room), loose = clamp((room - w) / size, 0, .5)
    if (i) { const q = pts[i - 1], m = (w + q.w) / 2; L += Math.max(Math.abs(x - q.x) / (1.2 - loose * .3), Math.abs(y - q.y) / 1.5, Math.hypot((x - q.x) / 1.3, (y - q.y) / 1.62)) / m * (m / size) ** (W > H * 1.15 ? 1.2 : 1.6) }
    pts.push({ x, y, w, L, spare: Math.max(0, room - w) * FY })
  }
  return { pts, L }
}
function onRing(u, way = path, size = BW) {
  const p = way.pts, want = (((u % 1) + 1) % 1) * way.L
  let lo = 0, hi = p.length - 1
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (p[m].L < want) lo = m; else hi = m }
  const k = (want - p[lo].L) / Math.max(1e-6, p[hi].L - p[lo].L), mix = (n) => p[lo][n] + (p[hi][n] - p[lo][n]) * k
  return { x: mix('x'), y: mix('y'), s: mix('w') / size, spare: mix('spare') }
}
const step2 = (k, q, size, j) => (k % 2 ? 1 : -1) * Math.min(q.spare, size * .4) * j
// do all the books stay apart, with room for the small movements they make?
function clear(way, size, j) {
  const n = order.length, AIR = size * .05 + (mob ? 5 : 11), corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]]
  const at = order.map(() => null)
  for (let t = 0; t < 60; t++) {
    for (let k = 0; k < n; k++) {
      const q = onRing(t / 60 + k / n, way, size), w = size * q.s / 2, h = w * 1.327, a = order[k].tilt * .72 * Math.PI / 180, c = Math.cos(a), d = Math.sin(a)
      const x = clamp(q.x, box.l + FX * w * 2, box.r - FX * w * 2), y = clamp(q.y + step2(k, q, size, j), box.t + FY * w * 2, box.b - FY * w * 2)
      at[k] = { c, d, p: corners.map(([u, v]) => [x + u * w * c - v * h * d, y + u * w * d + v * h * c]) }
    }
    for (let k = 0; k < n; k++) for (let m = 1; m <= 2; m++) {
      const A = at[k], B = at[(k + m) % n]
      let gap = -1e9
      for (const [ux, uy] of [[A.c, A.d], [-A.d, A.c], [B.c, B.d], [-B.d, B.c]]) {
        let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9
        for (const [x, y] of A.p) { const v = x * ux + y * uy; if (v < a0) a0 = v; if (v > a1) a1 = v }
        for (const [x, y] of B.p) { const v = x * ux + y * uy; if (v < b0) b0 = v; if (v > b1) b1 = v }
        gap = Math.max(gap, b0 - a1, a0 - b1)
      }
      if (gap < AIR) return false
    }
  }
  return true
}

// ---------- where every book wants to be ----------
function targets(t) {
  const cx = W / 2, cy = H * (mob ? .52 : .53), n = order.length
  const away = calm.matches ? 0 : clamp(scroll / H, 0, 1)         // books drift apart as the page scrolls on
  order.forEach((b, k) => {
    const g = b.tg, d = .9 + b.seed * .2
    const bob = calm.matches ? 0 : Math.sin(t * .7 + b.i * 1.7) * 5, sway = calm.matches ? 0 : Math.sin(t * .45 + b.i) * 2.2
    if (focused) {
      if (b === focused) {
        const s = BIG
        // once open, the cover swings about one book width to the left, so leave room for it
        g.x = mob ? W / 2 + BW * s * .32 : Math.max(BW * s * 1.5 + 30, W * .53 - BW * s / 2 - 24)
        g.y = mob ? H * .25 : H * .5
        g.z = 120; g.rz = 0; g.rx = (my - .5) * -2; g.ry = -9 + (mx - .5) * 3; g.s = s; g.o = 1; g.open = b.openT
      } else {
        const a = Math.atan2(b.p.y - cy, b.p.x - cx)
        g.x = cx + Math.cos(a) * W * .62; g.y = cy + Math.sin(a) * H * .62
        g.z = -200; g.rz = b.tilt * 1.4; g.rx = g.ry = 0; g.s = .8; g.o = 0; g.open = 0
      }
      return
    }
    if (mode === 'orbit') {
      const q = onRing(phase / (Math.PI * 2) + k / n), s = q.s * (b.hov ? 1.07 : 1), tilt = b.tilt * .72
      // where there is spare height, neighbours sit a little higher and lower
      let x = q.x + (mx - .5) * -12 * d, y = q.y + step2(k, q, BW, zig) + (my - .5) * -10 * d + bob * q.s
      const dx = x - px, dy = y - py, dist = Math.hypot(dx, dy) || 1, R = BW * 1.1
      if (!b.hov && dist < R && !drag) { const f = (1 - dist / R) * BW * .04; x += dx / dist * f; y += dy / dist * f }
      // whatever nudges it, a book never crosses the edge of the screen
      x = clamp(x, box.l + FX * BW * s, box.r - FX * BW * s)
      y = clamp(y, box.t + FY * BW * s, box.b - FY * BW * s)
      g.x = x + (x - W / 2) * away * .9; g.y = y + (y - words.y) * away * .3; g.z = b.hov ? 40 : 0
      g.rz = tilt * (1 + away) + sway * .6 - (b.hov ? tilt * .55 : 0)
      g.rx = (my - .5) * -16 - (b.hov ? 6 : 0); g.ry = (mx - .5) * 22 + (b.hov ? 8 : 0)
      g.s = s; g.open = b.openT || (b.hov ? .06 : 0)
    } else {
      const cols = mob ? 4 : 5, rows = Math.ceil(n / cols), inRow = k < Math.floor(n / cols) * cols ? cols : n % cols, col = k % cols, row = Math.floor(k / cols)
      const ch = (box.b - grid.top) / rows, cw = Math.min((box.r - box.l) / cols, ch * .98), sc = Math.min(ch * .86 / BH, cw * .84 / BW)
      g.x = cx + (col - (inRow - 1) / 2) * cw + (mx - .5) * -8
      g.y = grid.top + (row + .5) * ch + (my - .5) * -5
      g.z = b.hov ? 60 : 0; g.rz = (b.hov ? 0 : b.tilt * .12) + sway * .3
      g.rx = (my - .5) * -12 - (b.hov ? 8 : 0); g.ry = (mx - .5) * 16; g.s = sc * (b.hov ? 1.08 : 1); g.open = b.openT || (b.hov ? .08 : 0)
    }
    g.o = 1
  })
}

// ---------- springs ----------
const KEYS = ['x', 'y', 'z', 'rx', 'ry', 'rz', 's', 'o', 'open']
const K = { x: 120, y: 120, z: 140, rx: 160, ry: 160, rz: 120, s: 170, o: 90, open: 110 }
const C = { x: 17, y: 17, z: 20, rx: 18, ry: 18, rz: 15, s: 21, o: 19, open: 20 }
function step(b, dt) {
  const held = drag?.b === b && drag.moved
  for (const k of KEYS) {
    if (held && (k === 'x' || k === 'y')) continue
    const heavy = k === 'open' && b.leafing              // an opening cover has the weight of board
    b.v[k] += ((b.tg[k] - b.p[k]) * (heavy ? 38 : K[k]) - b.v[k] * (heavy ? 12 : C[k])) * dt
    b.p[k] += b.v[k] * dt
  }
  // the flyleaf lifts once the cover is out of its way, and falls back before the cover shuts
  if (b.leafing) {
    const l = b.leaf, to = b.openT && b.p.open > .42 ? 1 : 0
    l.v += ((to - l.p) * 40 - l.v * 12) * dt
    l.p += l.v * dt
    l.bend += (clamp(-l.v * 27, -64, 64) - l.bend) * (1 - Math.exp(-11 * dt))      // the free edge drags behind through the air
  }
}
// The flyleaf is cut into upright strips, each hinged to the one before, so it bends like paper.
const CUT = 9, FLEX = Array.from({ length: CUT - 1 }, (_, i) => 1 - i / CUT * .8), SUM = FLEX.reduce((a, b) => a + b)
function makeLeaf(b) {
  if (b.leaf.strips || b.goes) return
  const strips = []
  let into = $('.leafs', b.el)
  for (let i = 0; i < CUT; i++) {
    const s = document.createElement('div')
    s.className = i ? 'lf' : 'lf first'
    s.innerHTML = `<i class="f"><u></u></i><i class="b"><span class="verso" style="--i:${CUT - 1 - i}"><img alt="" draggable="false" src="/books/plates/${b.id}.svg"></span><u></u></i>`
    into.append(s)
    into = s
    strips.push({ s, f: $('.f u', s), b: $('.b u', s) })
  }
  b.leaf.strips = strips
}
function draw(b, z) {
  const p = b.p, o = clamp(p.o, 0, 1), lift = Math.max(0, p.z) / 120, k = Math.max(.001, p.s / BIG).toFixed(4)
  b.el.style.transform = `translate3d(${(p.x - BW * BIG / 2).toFixed(2)}px,${(p.y - BH * BIG / 2).toFixed(2)}px,${p.z.toFixed(1)}px) rotateZ(${p.rz.toFixed(2)}deg) rotateX(${p.rx.toFixed(2)}deg) rotateY(${p.ry.toFixed(2)}deg) scale3d(${k},${k},${k})`
  let turn = (b.leafing ? 176 : 158) * Math.max(0, p.open)
  if (b.leafing) {
    const l = b.leaf, q = clamp(l.p, 0, 1), lift = Math.sin(q * Math.PI), flat = 173 * q
    // at rest the page climbs out of the fold and then lies down, the way real pages do
    const curve = l.bend * lift + 15 * q * q, start = clamp(flat - curve * (.5 + .5 * q), 0, 180)
    let at = start
    l.strips.forEach((k, i) => {
      const by = i ? curve * FLEX[i - 1] / SUM : start
      if (i) at += by
      k.s.style.transform = `rotateY(${(-by).toFixed(3)}deg)`
      k.f.style.opacity = (Math.max(0, 1 - Math.cos(at * Math.PI / 180)) * .24).toFixed(3)
      k.b.style.opacity = (Math.max(0, 1 + Math.cos(at * Math.PI / 180)) * .24).toFixed(3)
    })
    // it starts under the cover and ends lying on top of it
    b.leafs.style.transform = `translateZ(${(D / 2 - 1.2 + 2.2 * q).toFixed(2)}px)`
    if (q > .002) turn = Math.max(turn, Math.min(176, Math.max(at, start) + 4))
  }
  b.front.style.transform = `translateZ(${D / 2}px) rotateY(${(-turn).toFixed(2)}deg)`
  const wide = b.leafing ? (1 - Math.cos(Math.min(turn, 180) * Math.PI / 180)) / 2 : 0      // the shadow spreads as the cover opens
  b.sh.style.transform = `translate3d(${(p.x - BW / 2 + 10 + lift * (mob ? 8 : 14) + (p.x - W / 2) * .02).toFixed(2)}px,${(p.y - BH / 2 + 22 + lift * (mob ? 2 : 20)).toFixed(2)}px,0) rotate(${p.rz.toFixed(2)}deg) scale(${Math.max(0, p.s * (.94 - lift * .02)).toFixed(4)}) translateX(${(-50 * wide).toFixed(2)}%) scaleX(${(1 + wide).toFixed(4)})`
  if (Math.abs(o - b.o) > .004 || (o !== b.o && (o === 0 || o === 1))) {
    b.o = o
    b.el.style.opacity = o
    b.el.style.visibility = o < .02 ? 'hidden' : ''
  }
  b.sh.style.opacity = (o * (.8 - lift * .35)).toFixed(3)
  if (z !== b.z) { b.z = z; b.el.style.zIndex = z; b.sh.style.zIndex = z - 1 }
}

// ---------- the loop: runs only while the first screen is visible ----------
function loop(now) {
  const dt = clamp((now - last) / 1000, 0, .033), t = (now - born) / 1000
  last = now
  if (mode === 'orbit' && !focused && !spin && !calm.matches) phase += dt * .035
  phase += phaseV
  phaseV *= Math.pow(.93, dt * 60)
  targets(t)
    byDepth.forEach((b, i) => {
    if (calm.matches && drag?.b !== b) { for (const k of KEYS) { b.p[k] = b.tg[k]; b.v[k] = 0 } b.leaf.p = b.openT; b.leaf.v = b.leaf.bend = 0 }
    else if (t < .25 + b.i * .07) { Object.assign(b.p, { x: W / 2, y: H * .52, s: .15, o: 0, rz: b.tilt * 3 }) }     // they burst out of the headline
    else for (let s = 0; s < 4; s++) step(b, dt / 4)
    draw(b, b === focused ? 65 : drag?.b === b || b.hov ? 28 : 2 + i * 2 > 27 ? 27 : 2 + i * 2)
  })
  raf = seen && !document.hidden ? requestAnimationFrame(loop) : 0
}
function wake() { if (!raf && born && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop) } }
new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; wake() }, { rootMargin: '120px' }).observe(home)
document.addEventListener('visibilitychange', wake)

// ---------- hover, drag to throw, click to open ----------
function setTip(text) { if (text) tip.textContent = text; tip.classList.toggle('on', !!text) }
const local = (e) => { const r = home.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
for (const b of all) {
  b.el.addEventListener('pointerenter', (e) => { if (focused || drag || e.pointerType !== 'mouse') return; b.hov = true; setTip(`${b.title}: click to ${b.goes ? 'go' : 'open'}, or drag`) })
  b.el.addEventListener('pointerleave', () => { b.hov = false; if (!drag) setTip() })
  b.el.addEventListener('focus', () => { if (b.el.matches(':focus-visible')) b.hov = true })
  b.el.addEventListener('blur', () => { b.hov = false })
  b.el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); openBook(b) } })
  b.el.addEventListener('dragstart', (e) => e.preventDefault())
  b.el.addEventListener('pointerdown', (e) => {
    if (e.button || drag) return
    e.stopPropagation()
    if (focused) { if (focused === b) { b.openT = b.openT > .5 ? 0 : 1 } return }
    const [x, y] = local(e)
    drag = { b, id: e.pointerId, sx: x, sy: y, ox: b.p.x - x, oy: b.p.y - y, lx: x, ly: y, vx: 0, vy: 0, moved: false, t: e.timeStamp }
    b.el.setPointerCapture(e.pointerId)
  })
}
addEventListener('pointermove', (e) => {
  const [x, y] = local(e)
  if (e.pointerType === 'mouse') {
    px = x; py = y; mx = clamp(x / W, 0, 1); my = clamp(y / H, 0, 1)
    tip.style.transform = `translate(${e.clientX + 18}px,${e.clientY + 22}px)`
  }
  if (drag && e.pointerId === drag.id) {
    const b = drag.b, ms = Math.max(1, e.timeStamp - drag.t)
    drag.vx = drag.vx * .6 + (x - drag.lx) / ms * 16 * .4
    drag.vy = drag.vy * .6 + (y - drag.ly) / ms * 16 * .4
    drag.lx = x; drag.ly = y; drag.t = e.timeStamp
    if (!drag.moved && Math.hypot(x - drag.sx, y - drag.sy) > 6) { drag.moved = true; b.el.classList.add('drag'); setTip() }
    if (drag.moved) {
      b.p.x = x + drag.ox; b.p.y = y + drag.oy
      b.v.x = b.v.y = 0
      b.v.ry += drag.vx * 6; b.v.rx -= drag.vy * 6; b.hov = true
    }
  }
  if (spin && e.pointerId === spin.id) {
    const dx = x - spin.x
    spin.x = x
    phase -= dx * .0028
    phaseV = dx * -.0007 + phaseV * .4
  }
})
function release(e) {
  if (drag && e.pointerId === drag.id) {
    const { b, moved, vx, vy } = drag
    drag = null
    b.el.classList.remove('drag')
    b.hov = b.el.matches(':hover') && e.pointerType === 'mouse'
    if (moved) { b.v.x = clamp(vx * 60, -4000, 4000); b.v.y = clamp(vy * 60, -4000, 4000); b.v.rz = clamp(vx * 40, -900, 900) }
    else if (e.type === 'pointerup') openBook(b)
  }
  if (spin && e.pointerId === spin.id) spin = null
}
addEventListener('pointerup', release)
addEventListener('pointercancel', release)
root.addEventListener('pointerleave', () => { px = py = -9999; setTip() })
stage.addEventListener('pointerdown', (e) => {
  if (e.button) return
  if (focused) closeBook(); else if (mode === 'orbit') spin = { id: e.pointerId, x: local(e)[0] }
})

// ---------- open one book ----------
const go = (label, to) => `<a class="pb" href="${to}"${to.startsWith('http') ? ' target="_blank" rel="noopener"' : ''}>${label}</a>`
function openBook(b) {
  if (focused === b) return
  if (b.goes) return visit(b)
  if (!focused) lastFocus = document.activeElement
  if (focused) shutBook(focused)
  if (scrollY > 0) scrollTo({ top: 0, behavior: 'instant' })
  focused = b
  b.hov = false
  b.openT = 0
  b.el.classList.add('opened')
  makeLeaf(b)
  b.leafing = true
  clearTimeout(b.shutting)
  setTip()
  root.classList.add('focus')
  for (const o of all) o.el.tabIndex = -1
  $('#pK').textContent = b.kind
  $('#pT').textContent = b.title
  $('#pA').textContent = b.by
  $('#pM').innerHTML = b.facts.map(([big, sm]) => `<div><b>${big}</b>${sm}</div>`).join('')
  $('#pN').textContent = b.note
  $('#pB').innerHTML = b.actions.map(([l, to]) => go(l, to)).join('')
  $('#panel').focus({ preventScroll: true })
  clearTimeout(openBook.t)
  openBook.t = setTimeout(() => { if (focused === b) b.openT = 1 }, calm.matches ? 0 : 520)
  wake()
}
// its pages stay until they have closed, then they are taken off the screen again
function shutBook(b) {
  b.openT = 0
  clearTimeout(b.shutting)
  b.shutting = setTimeout(() => { if (focused !== b) { b.el.classList.remove('opened'); b.leafing = false; b.leaf.p = b.leaf.v = b.leaf.bend = 0 } }, 1500)
}
// the Projects book opens its cover and takes you to the shelf
let leaving = false
function visit(b) {
  if (leaving) return
  leaving = true
  b.openT = .3
  b.v.z += 700
  setTip()
  if (calm.matches) location.href = b.goes; else setTimeout(() => pass(b.goes), 140)          // the cover starts to open, then the passage takes over
}
addEventListener('pageshow', () => { leaving = false; for (const b of all) b.openT = b === focused ? 1 : 0 })
function closeBook() {
  if (!focused) return
  const b = focused
  clearTimeout(openBook.t)
  shutBook(b)
  b.v.rz += 40
  focused = null
  root.classList.remove('focus')
  for (const o of all) o.el.tabIndex = 0
  if (lastFocus?.isConnected && lastFocus !== document.body) lastFocus.focus({ preventScroll: true })
  wake()
}
function cycle(n) { 
  if (!focused) return
  const list = order.filter((b) => !b.goes)
  openBook(list[(list.indexOf(focused) + n + list.length) % list.length])
 }
$('#close').onclick = closeBook
$('#prev').onclick = () => cycle(-1)
$('#next').onclick = () => cycle(1)

// ---------- search: books and courses ----------
const q = $('#q'), res = $('#res')
const plain = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
const items = [
  ...all.map((b) => ({ t: b.title, s: b.kind, c: b.id, k: plain(`${b.title} ${b.kind} ${b.note} ${b.goes ? 'website game work' : ''}`), run: () => openBook(b) })),
  ...courses.map((c, i) => ({ t: c.name, s: c.professor || 'Semester 1 course', c: 'semester', k: plain(`${c.name} ${c.code} ${c.professor} ${c.about} ${c.work.title} ${c.work.text} course semester`), run: () => { jump('#semester'); book.course(i) } })),
  { t: 'How I designed this', s: 'Design principles, and me and AI', c: 'do', k: 'how i designed this design principles gestalt ux colour typography ai process growth', run: () => pass('/design') },
]
let hits = [], sel = 0
function search() {
  const w = plain(q.value.trim())
  hits = (w ? items.filter((x) => x.k.includes(w)).sort((a, b) => plain(b.t).includes(w) - plain(a.t).includes(w)) : items).slice(0, 5)
  sel = Math.min(sel, Math.max(0, hits.length - 1))
  res.innerHTML = hits.length
    ? hits.map((x, i) => `<div class="r" role="option" id="r${i}" data-i="${i}" aria-selected="${i === sel}"><img src="${cover(x.c)}" alt=""><div><b>${esc(x.t)}</b><span>${esc(x.s)}</span></div></div>`).join('')
    : '<p class="none">Nothing found. Try “game”, “physics” or “design”.</p>'
  q.setAttribute('aria-activedescendant', hits.length ? `r${sel}` : '')
}
function showRes(on) { res.classList.toggle('on', on); q.setAttribute('aria-expanded', on) }
function pick(i) { const x = hits[i]; if (!x) return; showRes(false); q.value = ''; q.blur(); x.run() }
q.addEventListener('focus', () => { sel = 0; search(); showRes(true) })
q.addEventListener('blur', () => showRes(false))
q.addEventListener('input', () => { sel = 0; search(); showRes(true) })
q.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % Math.max(1, hits.length); search() }
  if (e.key === 'Enter') { e.preventDefault(); pick(sel) }
  if (e.key === 'Escape') { q.value = ''; q.blur() }
})
res.addEventListener('pointerdown', (e) => e.preventDefault())      // keep the field focused until the click lands
res.addEventListener('click', (e) => { const r = e.target.closest('.r'); if (r) pick(+r.dataset.i) })
res.addEventListener('pointermove', (e) => { const r = e.target.closest('.r'); if (r && +r.dataset.i !== sel) { sel = +r.dataset.i; $$('.r', res).forEach((x, i) => x.setAttribute('aria-selected', i === sel)) } })

addEventListener('keydown', (e) => {
  if (e.metaKey || e.ctrlKey || e.altKey || document.activeElement === q) return
  if (e.key === '/' && !focused) { e.preventDefault(); scrollTo({ top: 0 }); q.focus({ preventScroll: true }) }
  if (!focused) return
  if (e.key === 'Escape') closeBook()
  if (e.key === 'ArrowRight') cycle(1)
  if (e.key === 'ArrowLeft') cycle(-1)
  if (e.key === 'Tab') {                         // keep focus with the open book
    const f = [$('#close'), ...$$('#pB a'), $('#prev'), $('#next')], i = f.indexOf(document.activeElement)
    e.preventDefault()
    f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus()
  }
})

// ---------- orbit or grid, shuffle, small messages ----------
$$('#layoutBtns button').forEach((btn) => {
  btn.onclick = () => {
    if (mode === btn.dataset.l) return
    mode = btn.dataset.l
    root.classList.toggle('grid', mode === 'grid')
    $$('#layoutBtns button').forEach((x) => x.setAttribute('aria-pressed', x === btn))
    for (const b of all) { b.v.rz += (b.seed - .5) * 80; b.v.z += 300 }
  }
})
let toastT
function toast(s) { const el = $('#toast'); el.textContent = s; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 1800) }
const mini = $('#miniIn'), sides = $$('.mf')
let at = 0, flip = 0
const paint = (el, b) => { el.style.backgroundImage = `url(${cover(b.id)})`; el.style.backgroundColor = b.bg }
paint(sides[0], all[0])
setInterval(() => {
  if (focused || !seen || document.hidden || calm.matches) return
  at = (at + 1) % all.length
  flip++
  paint(sides[flip % 2], all[at])
  mini.style.transform = `rotate(-9deg) rotateY(${flip * 180}deg)`
}, 2600)
$('#mini').onclick = () => {
  for (const b of all) { b.tilt = Math.round((Math.random() - .5) * 36); b.v.x += (Math.random() - .5) * 900; b.v.y += (Math.random() - .5) * 900; b.v.rz += (Math.random() - .5) * 400 }
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]] }
  size()                                         // new neighbours, new tilts: check the fit again
  phaseV += .06
  toast('Books shuffled')
}

// ---------- the sections below ----------
$('#line').innerHTML = '<li id="rail" aria-hidden="true"></li>' + journey.map((j, i) => `<li class="stop" style="--tilt:${[-7, 6, -5, 8, -6, 5][i % 6]}deg"><p class="when">${j.when}${j.year ? `<small>${j.year}</small>` : ''}</p>
  <div class="what"><h3>${j.title}</h3><p>${esc(j.text)}</p>${j.link ? `<a href="${j.link}">See the project<svg width="14" height="14" aria-hidden="true"><use href="#go"/></svg></a>` : ''}</div><div class="thumb"><img src="${j.link ? `/wall/${j.book}-small.webp` : cover(j.book)}" alt="" width="600" height="${j.link ? 600 : 796}" decoding="async"></div></li>`).join('')

// the opening sentence rises word by word; screen readers get the plain sentence
const say = $('.say')
say.setAttribute('aria-label', say.textContent.replace(/\s+/g, ' ').replace(/ ([.,])/g, '$1').trim())
let n = 0
const bits = [...say.childNodes]
say.textContent = ''
for (const node of bits) {
  if (node.nodeType === 1) { const s = document.createElement('span'); s.className = 'p'; s.style.setProperty('--i', n++); s.append(node); say.append(s); continue }
  for (const part of node.textContent.split(/(\s+)/)) {
    if (!part) continue
    if (/^\s+$/.test(part)) { say.append(' '); continue }
    const w = document.createElement('span'), s = document.createElement('span')
    w.className = 'w'
    s.textContent = part
    s.style.setProperty('--i', n++)
    w.append(s)
    // a comma or full stop stays on the same line as the little book before it
    if (/^[.,]/.test(part) && say.lastChild?.className === 'p') { const keep = document.createElement('span'); keep.style.whiteSpace = 'nowrap'; keep.append(say.lastChild, w); say.append(keep) } else say.append(w)
  }
}
const shown = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); shown.unobserve(e.target) } }), { rootMargin: '0px 0px -12% 0px' })
$$('.say,.rise,.up').forEach((el) => shown.observe(el))

const rail = $('#rail'), line = $('#line'), stops = $$('.stop'), links = $$('#bar a[href^="#"]'), secs = links.map((a) => $(a.getAttribute('href')))
let ticking = false
function onScroll() {
  ticking = false
  scroll = scrollY
  root.classList.toggle('past', scroll > H * .75)
  const r = line.getBoundingClientRect(), mark = innerHeight * .62
  if (r.top < innerHeight && r.bottom > 0) {
    rail.style.transform = `scaleY(${clamp((mark - r.top - 14) / (r.height - 74), 0, 1).toFixed(4)})`
    for (const s of stops) if (s.getBoundingClientRect().top + 14 < mark) s.classList.add('on'); else s.classList.remove('on')
  }
  let now = 0
  secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .4) now = i })
  if ($('#work').getBoundingClientRect().top < innerHeight * .4) now = -1
  links.forEach((a, i) => { if (i && i === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current') })
  light(now > 0 ? links[now] : null)
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll) } }, { passive: true })

function spot(sec) {
  if (sec === home) return 0
  if (sec.id === 'semester') {                  // the open book and its arrows, centred under the section bar
    const a = $('#desk').getBoundingClientRect().top + 19, b = $('#turn').getBoundingClientRect().bottom
    const head = sec.firstElementChild.getBoundingClientRect().top - 92
    if (b - head + 14 <= innerHeight) return scrollY + head      // room for the heading too
    return scrollY + (mob ? a - 84 : (a + b) / 2 - (innerHeight + 64) / 2)
  }
  return scrollY + sec.firstElementChild.getBoundingClientRect().top - 92
}
function jump(hash) {
  closeBook()
  const sec = $(hash)
  if (!sec) return
  scrollTo({ top: spot(sec), behavior: calm.matches ? 'instant' : 'smooth' })
}
$('[data-book]').onclick = (e) => openBook(all.find((b) => b.id === e.currentTarget.dataset.book))
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]')
  if (!a) return
  e.preventDefault()
  history.replaceState(null, '', a.getAttribute('href') === '#home' ? '/' : a.getAttribute('href'))
  jump(a.getAttribute('href'))
})

// ---------- the projects book: opens its cover, then goes to the shelf ----------
const vol = $('#vol')
vol.addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || calm.matches) return
  e.preventDefault()
  if (vol.classList.contains('wide')) return
  vol.classList.add('wide')
  setTimeout(() => pass(vol.getAttribute('href')), 420)
})
addEventListener('pageshow', () => vol.classList.remove('wide'))

// ---------- start ----------
// The books burst out once their covers are ready. Coming from another page, the paper waits for that too, and the
// books start as the HK mark begins its glide into the logo.
const ready = Promise.race([Promise.all([document.fonts.ready, ...all.map((b) => $('img', b.el).decode().catch(() => {}))]), new Promise((r) => setTimeout(r, 1500))])
const later = window.requestIdleCallback || ((f) => setTimeout(f, 200))
const passed = arrive($('#logo svg'), [], { ready, start: () => {
  root.classList.add('go')
  born = performance.now()
  wake()
  // the flyleaves are cut one by one in quiet moments, so opening a book has nothing left to build
  const todo = [...all]
  const next = () => { const b = todo.shift(); if (b) { makeLeaf(b); later(next) } }
  setTimeout(() => later(next), 2200)
} })
// heavier work waits until the books have landed and the page is still: the Semester book's page turner, and
// unpacking the pictures further down, so the first scroll past them does not stutter
const still = () => new Promise((ok) => {        // half a second with no scrolling, then an idle moment
  let t = 0
  const arm = () => { clearTimeout(t); t = setTimeout(() => { removeEventListener('scroll', arm); later(ok, { timeout: 1500 }) }, 500) }
  addEventListener('scroll', arm, { passive: true })
  arm()
})
const quiet = passed.then(() => new Promise((r) => setTimeout(r, 1200))).then(still)
const book = startBook(courses, quiet)
quiet.then(() => {
  const pics = $$('main img').filter((i) => !i.closest('#stage') && i.getBoundingClientRect().top > innerHeight)
  const one = () => { const i = pics.shift(); if (i) i.decode().catch(() => {}).then(() => later(one, { timeout: 1000 })) }
  one()
})
let fit = 0
addEventListener('resize', () => { clearTimeout(fit); fit = setTimeout(() => { size(); wake() }, 90); onScroll() })
size()
document.fonts.ready.then(size)
onScroll()
if (/^#(about|semester|journey|work)$/.test(location.hash)) {
  const land = () => requestAnimationFrame(() => scrollTo({ top: spot($(location.hash)), behavior: 'instant' }))
  document.fonts.ready.then(land)
  if (document.readyState !== 'complete') addEventListener('load', () => setTimeout(land, 60), { once: true })
}
for (const b of all) Object.assign(b.p, { x: W / 2, y: H * .52 })
