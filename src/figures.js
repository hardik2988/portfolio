// Drawings printed at the top of a course page when a picture would explain less.
const INK = '#141414', CREAM = '#f7f0e0', RED = '#e5402a', YELLOW = '#f5d92d', BLUE = '#1d4fd6'
const T = (x, y, s, t, o = '') => `<text x="${x}" y="${y}" font-size="${s}" ${o}>${t}</text>`
const wrap = (bg, art) => `<svg viewBox="0 0 480 262" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="background:${bg}">${art}</svg>`

// 21 studies built a model; 3 of them used attendance
const dots = Array.from({ length: 21 }, (_, i) => `<circle cx="${222 + i % 6 * 42}" cy="${68 + Math.floor(i / 6) * 42}" r="15" fill="${i < 3 ? RED : INK}" ${i < 3 ? '' : 'opacity=".16"'}/>`).join('')
const papers = wrap('#c9b8ee', `${dots}${T(40, 148, 112, '3', `class="big" fill="${RED}"`)}${T(42, 184, 19, 'of 21 studies', `fill="${INK}"`)}${T(42, 208, 19, 'used attendance', `fill="${INK}"`)}`)

// a circle turned, stretched and turned again, drawn with one real matrix
const ring = (f) => 'M' + Array.from({ length: 49 }, (_, i) => f(i / 24 * Math.PI)).map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')
const rot = (a) => ([x, y]) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)], pull = ([x, y]) => [x * 1.28, y * .5]
const steps = [(p) => p, rot(.7), (p) => pull(rot(.7)(p)), (p) => rot(-.55)(pull(rot(.7)(p)))]
const svd = wrap('#2f9c8c', steps.map((f, i) => {
  const R = 45, at = (p) => f(p).map((v) => v * R), [ax, ay] = at(rot(-.7)([1, 0])), [bx, by] = at(rot(-.7)([0, -1]))
  return `<g transform="translate(${64 + i * 117} 112)"><path d="${ring((t) => at([Math.cos(t), Math.sin(t)]))}Z" fill="${CREAM}" fill-opacity=".2" stroke="${CREAM}" stroke-width="3"/><path d="M0 0L${ax} ${ay}" stroke="${YELLOW}" stroke-width="6" stroke-linecap="round"/><path d="M0 0L${bx} ${by}" stroke="${INK}" stroke-width="6" stroke-linecap="round"/>${T(0, 96, 19, ['start', 'turn', 'stretch', 'turn'][i], `text-anchor="middle" fill="${CREAM}"`)}</g>`
}).join(''))

// particle in a box: energy levels at 1, 4 and 9, each with its wave
const level = (n) => {
  const y = 234 - n * n * 20.5, d = Array.from({ length: 61 }, (_, i) => `${(150 + i * 4).toFixed(1)} ${(y - Math.sin(n * Math.PI * i / 60) * 15).toFixed(1)}`).join('L')
  return `<path d="M150 ${y}h240" stroke="${CREAM}" stroke-width="2" opacity=".45"/><path d="M${d}" fill="none" stroke="${n === 3 ? YELLOW : CREAM}" stroke-width="5" stroke-linecap="round"/>${T(128, y + 7, 21, n * n, `text-anchor="end" fill="${CREAM}"`)}`
}
const box = wrap(BLUE, `<path d="M150 16v218h240V16" fill="none" stroke="${INK}" stroke-width="9"/>${[1, 2, 3].map(level).join('')}<text transform="translate(74 190) rotate(-90)" font-size="17" fill="${CREAM}">energy</text>`)

export const figures = { papers, svd, box }
