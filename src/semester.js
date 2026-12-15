// The Semester 1 book: a hardcover with pages that bend as they turn.
// Wide screens show two pages at a time; phones show one.
import { plate, plates } from './plates.js'
import { figures } from './figures.js'
import { numbers } from './content.js'
import { keys } from './pages.js'
import { makeCurl } from './curl.js'

export function startBook(courses, quiet = Promise.resolve()) {
  const $ = (s, el = document) => el.querySelector(s)
  const desk = $('#desk'), el = $('#book'), prev = $('#bPrev'), next = $('#bNext'), label = $('#bAt'), shut = $('#bShut')
  const calm = matchMedia('(prefers-reduced-motion: reduce)')
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x))
  const esc = (s) => s.replace('&', '&amp;')
  const RAD = Math.PI / 180, GAP = 1.3              // space between sheets, so a fuller side sits higher

  // ---------- pages ----------
  const open = (c, i) => ({
    id: `course-${i + 1}`, kind: 'open', name: c.name, course: i + 1,
    html: `${plate(i)}${c.photo ? `<img class="prof" src="/professors/${c.photo}" alt="${c.professor}" draggable="false">` : ''}
      <div class="body"><div class="no"><span>Course ${i + 1}</span><span>${c.code}</span></div><h3${c.name.length > 40 ? ' class="long"' : ''}>${esc(c.name)}</h3><p class="txt">${esc(c.about)}</p>
      <p class="who"><b>${c.professor || 'Name to be added'}</b><span>${c.post || 'Professor'}</span></p></div>`,
  })
  const work = ({ work: w }, i) => ({
    id: `work-${i + 1}`, kind: 'work', name: w.title, course: i + 1,
    html: `<div class="fig">${w.fig ? figures[w.fig] : `<img src="/figures/${w.pic}.webp" alt="${w.cap}" width="960" height="524" loading="lazy" draggable="false">`}</div>
      <div class="body"><p class="cap">${w.cap}</p><h3>${esc(w.title)}</h3><p class="txt">${esc(w.text)}</p>
      <dl>${w.rows.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></div>`,
  })
  const COVER = { kind: 'cover', name: 'Cover', html: '<img src="/books/semester-large.webp" alt="Semester 1" draggable="false">' }
  const TITLE = { id: 'title', kind: 'title', name: 'Title page', html: `<h3 class="xl">Semester 1</h3><p class="txt">August to December 2026</p>
    <div class="tiles">${courses.map((c, i) => `<button type="button" data-c="${i}" aria-label="${esc(c.name)}">${plate(i, 'tile')}</button>`).join('')}</div>
    <p class="foot">Hardik Kumar, UPES Dehradun</p>` }
  const TOC = { id: 'contents', kind: 'list', name: 'Contents', html: `<h3>Nine courses</h3><div class="toc">${courses.map((c, i) => `<button type="button" data-c="${i}"><i style="background:${plates[i].bg}"></i>${esc(c.name)}</button>`).join('')}</div>` }
  const SUM = { id: 'numbers', kind: 'sum', name: 'In numbers', html: `<h3>The semester in numbers</h3><dl>${numbers.map(([n, t]) => `<div><dt>${n}</dt><dd>${t}</dd></div>`).join('')}</dl>` }
  const END = { id: 'end', kind: 'end', name: 'Last page', html: '<h3 class="xl">To be continued</h3><p class="txt">Semester 2 starts on the next page.</p>' }
  const LINING = { kind: 'lining', name: 'Inside cover', html: '' }
  const BACK = { kind: 'cover', name: 'Back cover', html: '<svg viewBox="0 0 116 100" aria-hidden="true"><use href="#hk"/></svg>' }
  const firsts = courses.map(open), pages = courses.flatMap((c, i) => [firsts[i], work(c, i)])
  const spread = [COVER, LINING, TITLE, TOC, SUM, ...pages, END, LINING, BACK]      // an even number: front and back of each sheet
  const single = [COVER, TITLE, TOC, SUM, ...pages, END]
  for (const p of single) if (p.id) p.key = [...p.html].reduce((h, c) => Math.imul(h, 31) + c.charCodeAt(0) | 0, 7).toString(36)

  // ---------- sheets ----------
  let one = null, list = [], leaves = [], cur = 0, pw = 0, ph = 0, raf = 0, last = 0, drag = null
  let shift = 0, swing = 0, seen = false, parts = {}, mx = 0, my = 0, lean = 0
  const pose = { rx: 0, ry: 0, rz: 0, s: 1, y: 0, v: { rx: 0, ry: 0, rz: 0, s: 0, y: 0 } }
  const face = (p, side) => `<div class="pg ${side} ${p?.kind || ''}"${p?.id ? ` data-page="${p.id}" data-key="${p.key}"` : ''}>${p?.id ? `<div class="sc">${p.html}</div>` : p?.html || ''}<i class="dim"></i></div>`

  function build() {
    const was = list.length ? (one ? list[cur] : list[Math.max(0, cur * 2 - 1)]) : COVER
    one = innerWidth <= 760
    list = one ? single : spread
    desk.classList.toggle('one', one)
    const sheets = one ? list.map((p) => [p, null]) : Array.from({ length: list.length / 2 }, (_, i) => [list[i * 2], list[i * 2 + 1]])
    el.innerHTML = `<div class="under"></div><div class="base"></div><div class="block r"></div><div class="block l"></div><div class="lip r"></div><div class="lip l"></div>
      <div class="ribbon"></div><div class="fan r"></div><div class="fan l"></div><div class="fall r"></div><div class="fall l"></div>`
      + sheets.map(([f, b], i) => `<div class="leaf${i === 0 || (!one && i === sheets.length - 1) ? ' hard' : ''}"><div class="flat">${face(f, 'fr')}${face(b, 'bk')}</div></div>`).join('')
    parts = Object.fromEntries([['under', '.under'], ['blockR', '.block.r'], ['blockL', '.block.l'], ['lipR', '.lip.r'], ['lipL', '.lip.l'], ['ribbon', '.ribbon'], ['fallR', '.fall.r'], ['fallL', '.fall.l'], ['fanR', '.fan.r'], ['fanL', '.fan.l']].map(([k, s]) => [k, $(s, el)]))
    parts.sides = ''
    const at = was === BACK ? list.length - 1 : list.indexOf(was === LINING ? TITLE : was)      // phones have no back cover or lining
    cur = one ? Math.min(at, list.length - 1) : Math.ceil(at / 2)
    leaves = [...el.querySelectorAll('.leaf')].map((n, i) => {
      const flat = $('.flat', n), on = i < cur ? 1 : 0
      return { n, i, flat, hard: n.classList.contains('hard'), dark: [...flat.querySelectorAll('.pg > .dim')], pages: one ? [list[i], null] : [list[i * 2], list[i * 2 + 1]], p: on, t: on, v: 0, bend: 0, lean: 0, at: 0, shown: null, curled: false }
    })
  }
  function size() {
    const r = 600 / 796
    pw = Math.round(one ? Math.min(innerWidth - 64, 470, clamp((innerHeight - 190) * .9, 370, 800) * r) : Math.min(innerWidth * .37, clamp((innerHeight - 166) * .86, 340, 800) * r))
    ph = Math.round(pw / r)
    desk.style.setProperty('--pw', pw + 'px')
    desk.style.setProperty('--ph', ph + 'px')
    // every page is laid out at 450 px and scaled, so its lines break in the same places at every size
    desk.style.setProperty('--kx', pw / 450)
    shift = rest()
  }
  const max = () => one ? leaves.length - 1 : leaves.length
  const closed = () => cur === 0 ? -1 : !one && cur === leaves.length ? 1 : 0
  const rest = () => one ? 0 : closed() * pw / 2     // a closed book sits in the middle; an open one is centred on its spine

  // A turning page is drawn by the graphics chip as one smooth curved sheet (curl.js), from a ready-made picture
  // of the page (tools/make_pages.cjs). At rest the real page is shown, with real text and buttons.
  const film = document.createElement('canvas')
  film.id = 'film'
  film.setAttribute('aria-hidden', 'true')
  desk.append(film)
  // Setting up the graphics chip and loading page pictures onto it can stall the screen for a moment on a laptop,
  // so it waits until the page has finished arriving and is quiet. Until then a page simply turns flat.
  let sheet = null
  const OVER = 110                                 // the sheet rises above the desk, so the canvas is taller
  if (!calm.matches) quiet.then(() => makeCurl(film)).then((made) => { sheet = made; prepare() })
  // a page picture goes onto the graphics chip only in a quiet moment, never while the page is scrolling
  let scrolled = 0
  addEventListener('scroll', () => { scrolled = performance.now() }, { passive: true })
  const idle = () => new Promise((ok) => window.requestIdleCallback ? requestIdleCallback(ok, { timeout: 500 }) : setTimeout(ok, 24))
  const spare = async () => { await idle(); while (performance.now() - scrolled < 350) { await new Promise((ok) => setTimeout(ok, 150)); await idle() } }
  const usable = (f) => !!sheet?.ok && !f.hard && f.pages.every((p) => !p || sheet.has(p.id))
  let riffle = false                               // a long jump, or pages moving with the cover: they fly past flat
  let close = false, making = false, broken = new Set()
  const far = (f) => Math.abs(f.i + .5 - cur)
  // Pictures are fetched nearest first, once the reader comes near the book, and only those around the open page are kept.
  async function prepare() {
    if (!close || making || !sheet?.ok) return
    making = true
    const R = one ? 3 : 4, px = Math.min(900, Math.round(pw * Math.min(devicePixelRatio || 1, one ? 2.5 : 2)))
    const want = () => leaves.filter((f) => !f.hard && far(f) <= R).sort((a, b) => far(a) - far(b)).flatMap((f) => f.pages).filter((p) => p && !broken.has(p.id))
    const keep = new Set(leaves.filter((f) => far(f) <= R + 1.5 || (f.p > .001 && f.p < .999)).flatMap((f) => f.pages).map((p) => p?.id))
    for (const id of sheet.ids()) if (!keep.has(id)) sheet.drop(id)
    for (let p; (p = want().find((p) => !sheet.has(p.id)));) {
      if (keys[p.id] !== p.key) { broken.add(p.id); continue }            // an old picture: this page turns flat
      try {
        const blob = await (await fetch(`/pages/${p.id}.webp`)).blob()
        const pic = await createImageBitmap(blob, { resizeWidth: px, resizeHeight: Math.round(px * 597 / 450), resizeQuality: 'high' }).catch(() => createImageBitmap(blob))
        await spare()
        while (raf && far(leaves.find((f) => f.pages.includes(p)) || leaves[0]) > 1.6) await new Promise((ok) => setTimeout(ok, 90))      // pages further on can wait for a still moment
        if (!sheet.has(p.id)) sheet.load(p.id, pic)
        pic.close()
      } catch { broken.add(p.id) }
    }
    making = false
  }
  // puts the moving sheets on the canvas, with the very same camera the browser uses for the rest of the book
  let showing = false
  function project(moving) {
    if (!moving.length) {
      if (showing) { showing = false; film.style.transition = 'opacity .18s linear'; film.style.opacity = 0 }      // dissolves into the real page
      return
    }
    if (!showing) { showing = true; film.style.transition = 'none'; film.style.opacity = 1 }
    const w = desk.clientWidth, h = desk.clientHeight + OVER * 2, bw = one ? pw : pw * 2, x0 = (w - bw) / 2, y0 = (h - ph) / 2, ox = one ? pw / 2 : pw - shift
    const m = new DOMMatrix().translateSelf(x0 + ox + shift, y0 + ph / 2 + pose.y, 0).rotateAxisAngleSelf(1, 0, 0, pose.rx).rotateAxisAngleSelf(0, 1, 0, pose.ry).rotateAxisAngleSelf(0, 0, 1, pose.rz).scaleSelf(pose.s, pose.s, 1).translateSelf(-ox, -ph / 2, 0)
    sheet.start(w, h, Math.min(devicePixelRatio || 1, one ? 2 : 2))
    sheet.camera(m.toFloat32Array(), w / 2, OVER + desk.clientHeight * .42, 2100)
    const n = leaves.length
    for (const f of moving) sheet.sheet({ a: f.pages[0]?.id, b: f.pages[1]?.id, x: one ? 0 : pw, z: (n - f.i) * GAP * (1 - f.p) + (f.i + 1) * GAP * f.p + .5, w: pw, h: ph, p: clamp(f.p, 0, 1), bend: f.bend, lean: f.lean, seen: one ? clamp((.9 - f.p) / .28, 0, 1) : 1 })       // on a phone there is no left side to land on
  }

  // ---------- the loop: sleeps when nothing moves ----------
  function frame(now) {
    const dt = clamp((now - last) / 1000, 0, .033), N = 3, h = dt / N
    last = now
    let busy = !!drag, moving = 0, speed = 0
    for (const f of leaves) {
      const held = drag?.leaf === f, aim = f.t
      if (held) f.p += (drag.p - f.p) * (1 - Math.exp(-28 * dt))            // close behind the finger, without its jitter
      else {
        if (now < f.at) { busy = true; continue }
        if (calm.matches) { f.p = aim; f.v = 0 } else {
          const K = f.hard ? 30 : 36, C = f.hard ? 10.4 : 11.4          // the cover is heavier than a page
          for (let s = 0; s < N; s++) { f.v += ((aim - f.p) * K - f.v * C) * h; f.p += f.v * h }
          if (Math.abs(aim - f.p) < .0008 && Math.abs(f.v) < .006) {
            f.p = aim
            f.v = 0
          } else busy = true
        }
      }
      const going = f.p > .001 && f.p < .999
      if (going && f.p > .07 && f.p < .93) { moving++; speed += f.v }
      // the free edge leads when a finger pulls it, and trails when the page falls by itself
      const want = going && !f.hard ? clamp(held ? (drag.p - f.p) * 260 + drag.pull * 62 : -f.v * 34, -96, 96) : 0
      f.bend += (want - f.bend) * (1 - Math.exp(-(held ? 10 : 7) * dt))
      f.lean += ((going ? (held ? drag.lean : lean) * (f.t ? 1 : -1) : 0) - f.lean) * (1 - Math.exp(-8 * dt))
    }
    const c = closed(), to = drag && !one ? between(drag) : rest()
    shift += (to - shift) * (calm.matches ? 1 : 1 - Math.exp(-6.5 * dt))
    if (Math.abs(to - shift) > .2) busy = true; else shift = to
    swing += (clamp(speed * 1.6, -8, 8) - swing) * (1 - Math.exp(-5 * dt))
    if (Math.abs(swing) > .05) busy = true; else swing = 0

    // how the book is held: turned and floating when closed, lifted while a page moves, flat for reading
    const t = calm.matches ? { rx: 0, ry: 0, rz: 0, s: 1, y: 0 }
      : !seen ? { rx: 16, ry: c * 34 || -34, rz: -3, s: .9, y: 36 }
        : c && !moving ? { rx: 8 - my * 2.5, ry: c * (one ? 14 : 19) + mx * 4, rz: c * 1.2, s: one ? .9 : .94, y: 0 }
          : moving || drag ? { rx: 5, ry: 0, rz: 0, s: .99, y: 0 } : { rx: 0, ry: 0, rz: 0, s: 1, y: 0 }
    for (const k in pose.v) {
      if (calm.matches) { pose[k] = t[k]; continue }
      for (let s = 0; s < N; s++) { pose.v[k] += ((t[k] - pose[k]) * 40 - pose.v[k] * 12.2) * h; pose[k] += pose.v[k] * h }
      const fine = k === 's' ? .0004 : .02
      if (Math.abs(t[k] - pose[k]) > fine || Math.abs(pose.v[k]) > fine * 4) busy = true; else { pose[k] = t[k]; pose.v[k] = 0 }
    }
    paint(busy)
    raf = busy ? requestAnimationFrame(frame) : 0
    if (!raf) setTimeout(prepare, 120)
  }
  const between = (d) => { const a = d.leaf.i === 0 ? -pw / 2 : 0, b = d.leaf.i === leaves.length - 1 ? pw / 2 : 0; return a + (b - a) * d.leaf.p }

  function paint(busy) {
    const n = leaves.length
    let left = -1, right = n, going = 0
    for (const f of leaves) { if (f.p >= .999) left = f.i; else if (f.p > .001) going++; if (f.p <= .001 && f.i < right) right = f.i }
    let fr = 0, fl = 0, er = 1, elft = 1
    const flying = []
    for (const f of leaves) {
      const p = clamp(f.p, 0, 1), moving = p > .001 && p < .999
      // the sheets just under the top ones stay drawn too, so nothing has to be made when a page lifts
      const show = (moving || Math.abs(f.i - left) <= 1 || Math.abs(f.i - right) <= 1 || (f.hard && !one)) && !(one && p >= .999)
      if (show !== f.shown) { f.shown = show; f.n.style.visibility = show ? '' : 'hidden' }
      if (!show) continue
      // only the two pages on top take clicks; browsers can otherwise pick a sheet from further down
      const top = f.i === left || f.i === right
      if (top !== f.top) { f.top = top; f.n.style.pointerEvents = top ? '' : 'none' }
      f.n.style.transform = `translateZ(${((n - f.i) * GAP * (1 - p) + (f.i + 1) * GAP * p).toFixed(2)}px)`
      const a = 180 * p, lift = Math.sin(p * Math.PI)
      const bent = moving && !riffle && usable(f)
      if (bent) flying.push(f)
      if (bent !== f.curled) { f.curled = bent; f.flat.style.visibility = bent ? 'hidden' : '' }
      const lightF = (deg) => Math.max(0, 1 - Math.cos(deg * RAD)) * .3, lightB = (deg) => Math.max(0, 1 + Math.cos(deg * RAD)) * .3
      if (!bent) {
        f.flat.style.transform = `rotateY(${(-a).toFixed(3)}deg)`
        f.dark[0].style.opacity = moving ? lightF(a).toFixed(3) : 0
        f.dark[1].style.opacity = moving ? lightB(a).toFixed(3) : 0
      }
      if (moving) {                                // the shadow a lifted page drops on the one below
        const c = Math.cos(a * RAD)
        if (c > 0 && lift > fr) { fr = lift; er = c } else if (c <= 0 && lift > fl) { fl = lift; elft = -c }
      }
    }
    if (sheet) project(flying)
    const onR = n - clamp(leaves.filter((f) => f.p > .5).length, 0, n), onL = n - onR
    parts.fallR.style.transform = `translateZ(${(onR * GAP + .6).toFixed(1)}px) scaleX(${clamp(er * 1.1, .05, 1).toFixed(3)})`
    parts.fallL.style.transform = `translateZ(${(onL * GAP + .6).toFixed(1)}px) scaleX(${clamp(elft * 1.1, .05, 1).toFixed(3)})`
    parts.fallR.style.opacity = (fr * .5).toFixed(3)
    parts.fallL.style.opacity = one ? 0 : (fl * .5).toFixed(3)
    // the cut edges of the paper, thicker on the side with more pages; redrawn only when that changes
    const sealed = !going && !drag && (left < 0 || (!one && right === n)), key = [onR, onL, pw, sealed].join()
    if (key !== parts.sides) {
      parts.sides = key
      const tall = (on) => Math.max(0, (on - 1.2) * GAP)
      for (const [q, on, x] of [[parts.blockR, onR, pw], [parts.blockL, onL, 0]]) {
        q.style.display = sealed || !on || (one && !x) ? 'none' : ''
        q.style.width = tall(on).toFixed(1) + 'px'
        q.style.transform = `translateX(${x}px) rotateY(90deg) translateX(${(-tall(on)).toFixed(1)}px)`
      }
      for (const [q, on] of [[parts.fanR, onR], [parts.fanL, one ? 0 : onL]]) { q.style.display = sealed || on < 2 ? 'none' : ''; q.style.width = Math.min(6, 1 + on * .42).toFixed(1) + 'px' }
      for (const [q, on, x] of [[parts.lipR, onR, 0], [parts.lipL, onL, 1]]) {
        q.style.display = sealed || (x && one) || !on ? 'none' : ''
        q.style.height = tall(on).toFixed(1) + 'px'
      }
    }
    parts.ribbon.style.transform = `translateZ(${(Math.min(onL || 99, onR || 99) * GAP * .5).toFixed(1)}px) translateX(${one ? 0 : (-32 * clamp(shift / (pw / 2), 0, 1)).toFixed(1)}px) rotate(${swing.toFixed(2)}deg)`
    const c = one ? 0 : clamp(shift / (pw / 2), -1, 1)
    parts.under.style.transform = `translate3d(${(-c * pw / 2).toFixed(1)}px,0,-6px) scaleX(${(1 - Math.abs(c) / 2).toFixed(3)})`
    el.style.transformOrigin = `${(one ? pw / 2 : pw - shift).toFixed(1)}px 50%`
    el.style.transform = `translate3d(${shift.toFixed(2)}px,${pose.y.toFixed(2)}px,0) rotateX(${pose.rx.toFixed(3)}deg) rotateY(${pose.ry.toFixed(3)}deg) rotateZ(${pose.rz.toFixed(3)}deg) scale(${pose.s.toFixed(4)})`
    el.style.opacity = seen ? 1 : 0
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame) } }

  // ---------- turning ----------
  function say() {
    const open = one ? [list[cur]] : [list[cur * 2 - 1], list[cur * 2]], nums = open.map((p) => p?.course).filter(Boolean)
    label.textContent = closed() < 0 ? 'Open the book' : closed() > 0 ? 'The end' : nums.length ? `Course ${nums[0]} of ${courses.length}` : open.find((p) => p && p.kind !== 'lining').name
    prev.disabled = cur === 0
    next.disabled = cur === max()
    shut.textContent = cur === 0 ? 'Open' : 'Close'
    shut.setAttribute('aria-label', cur === 0 ? 'Open the book' : 'Close the book')
  }
  function to(k) {
    k = clamp(k, 0, max())
    const now = performance.now(), fwd = k > cur, many = Math.abs(k - cur) > 2
    let j = 0
    for (const f of fwd ? leaves : [...leaves].reverse()) {
      const t = f.i < k ? 1 : 0
      if (t !== f.t) {
        // a jump riffles through the pages; the cover goes first when opening and last when closing
        f.at = now + (calm.matches ? 0 : j * (many ? 85 : 120) + (j && fwd && leaves[0].t === 0 ? 170 : 0))
        j++
      }
      f.t = t
    }
    leaves[0].t = k > 0 ? 1 : 0
    cur = k
    const moves = leaves.filter((f) => f.t !== Math.round(f.p) || (f.p > .001 && f.p < .999))
    riffle = moves.length > 6 || (moves.length > 1 && moves.some((f) => f.hard))
    lean = fwd ? .11 : -.11                        // the lower corner goes first, as when a hand takes it
    say()
    prepare()
    wake()
  }
  prev.onclick = () => to(cur - 1)
  next.onclick = () => to(cur + 1)
  shut.onclick = () => to(cur === 0 ? 1 : 0)
  const course = (i) => { const at = list.indexOf(firsts[i]); to(one ? at : Math.ceil(at / 2)) }
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b && !moved) course(+b.dataset.c) })

  // ---------- drag a page, or click a side ----------
  const REACH = () => one ? 1.5 : 1                // a phone has no room on the left, so the page goes further than the finger
  let press = null, moved = false
  desk.addEventListener('pointerdown', (e) => {
    moved = false
    if (e.button || press) return
    press = { id: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, t: e.timeStamp, v: 0, btn: !!e.target.closest('button') }
  })
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'mouse' && near) {
      const r = desk.getBoundingClientRect()
      mx = clamp((e.clientX - r.left) / r.width * 2 - 1, -1, 1)
      my = clamp((e.clientY - r.top) / r.height * 2 - 1, -1, 1)
      if (closed()) wake()
    }
    if (!press || e.pointerId !== press.id) return
    const dx = e.clientX - press.x
    if (!drag) {
      if (Math.abs(dx) < 7 || Math.abs(dx) < Math.abs(e.clientY - press.y)) return
      moved = true
      const leaf = leaves[dx < 0 ? cur : cur - 1]
      if (!leaf || (one && dx < 0 && cur === max())) { press = null; return }
      const r = desk.getBoundingClientRect(), hinge = r.left + r.width / 2 + (one ? -pw / 2 : 0)
      drag = { leaf, p: clamp(leaf.p, 0, 1), pull: 0, hinge, lean: clamp((press.y - r.top - r.height / 2) / ph, -.5, .5) * .5 }
      drag.off = clamp(e.clientX - hinge, -pw, pw) - pw * Math.cos(drag.p / REACH() * Math.PI)         // where on the page the finger took hold
      leaf.v = 0
      riffle = leaf.hard
      desk.classList.add('drag')
    }
    const ms = e.timeStamp - press.t
    if (ms > 0) press.v = press.v * .5 + (e.clientX - press.lx) / ms * .5
    press.lx = e.clientX
    press.t = e.timeStamp
    // the free edge stays under the finger: its distance from the fold gives the angle of the page
    const x = clamp((e.clientX - drag.hinge - drag.off) / pw, -1, 1), p = clamp(Math.acos(x) / Math.PI * REACH(), 0, 1)
    if (Math.abs(p - drag.p) > .0005) drag.pull = p > drag.p ? 1 : -1
    drag.p = p
    wake()
  })
  function up(e) {
    if (!press || e.pointerId !== press.id) return
    const { v, btn } = press
    press = null
    if (drag) {
      const f = drag.leaf, turned = Math.abs(v) > .3 ? v < 0 : f.p > (f.t ? .68 : .32)          // a third of the way is enough to mean it
      f.v = clamp(-v * 1000 / (pw * 1.8), -6, 6)
      drag = null
      desk.classList.remove('drag')
      const k = turned ? f.i + 1 : f.i
      f.t = k > f.i ? 1 : 0
      to(k)
    } else if (e.type === 'pointerup' && !btn && !moved) {
      const r = desk.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2) - shift, inside = Math.abs(e.clientY - (r.top + r.height / 2)) < ph / 2 + 12
      if (!inside) return
      if (one) { if (Math.abs(x) < pw / 2 + 20) to(cur + (cur === 0 || x > -pw * .15 ? 1 : -1)) }
      else if (x > 0 ? x < pw + 20 && cur < leaves.length : x > -pw - 20 && cur > 0) to(cur + (x > 0 ? 1 : -1))
    }
  }
  addEventListener('pointerup', up)
  addEventListener('pointercancel', up)

  new IntersectionObserver((es, o) => { if (es.some((e) => e.isIntersecting)) { o.disconnect(); close = true; prepare() } }, { rootMargin: '1400px 0px' }).observe(desk)
  let near = false
  new IntersectionObserver((es) => {
    const e = es[es.length - 1]
    near = e.intersectionRatio > .55
    if (e.intersectionRatio > .3 && !seen) { seen = true; wake() }
  }, { threshold: [0, .3, .55, .8] }).observe(desk)
  addEventListener('keydown', (e) => {
    if (!near || e.target.matches?.('input') || e.metaKey || e.ctrlKey || e.altKey || document.documentElement.classList.contains('focus')) return
    if (e.key === 'ArrowRight') to(cur + 1)
    if (e.key === 'ArrowLeft') to(cur - 1)
  })
  let W = innerWidth, H = innerHeight, again = 0
  addEventListener('resize', () => {
    if (innerWidth === W && Math.abs(innerHeight - H) < 130 && one) return      // a phone's address bar coming and going
    W = innerWidth
    H = innerHeight
    if ((innerWidth <= 760) !== one) { build(); say() }
    const was = pw
    size()
    if (pw !== was && sheet?.ok) {                               // the pictures are fitted to the page, so fetch them again
      for (const id of sheet.ids()) sheet.drop(id)
      clearTimeout(again)
      again = setTimeout(prepare, 300)
    }
    wake()
  })

  build()
  size()
  say()
  if (calm.matches) seen = true
  Object.assign(pose, calm.matches ? {} : { rx: 16, ry: -34, rz: -3, s: .9, y: 36 })
  paint()
  return { course }
}
