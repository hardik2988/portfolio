// The coloured artwork at the top of each course page. Same order as `courses` in content.js.
// Each piece sits on the left, because the professor stands on the right.
const INK = '#141414', CREAM = '#f7f0e0', RED = '#e5402a', YELLOW = '#f5d92d', BLUE = '#1d4fd6', ORANGE = '#f26b1d'
const wave = (y, a, l, n) => { let d = `M-20 ${y}`; for (let i = 0; i < n; i++) d += `q${l / 4} ${-a} ${l / 2} 0t${l / 2} 0`; return d }
const seg = (x, on, s = 1) => {           // one digit of a seven-segment display
  const bar = { a: 'M14 8h44l-9 11H23z', b: 'M62 12l-1 46-9-9 1-28z', c: 'M60 68l-1 46-10-9 1-28z', d: 'M10 118h44l-9-11H20z', e: 'M8 68l-1 46 11-9 1-28z', f: 'M10 12l-1 46 10-9 1-28z', g: 'M14 63l8-6h26l7 6-8 6H21z' }
  return `<g transform="translate(${x} 58) scale(${s})">${Object.entries(bar).map(([k, d]) => `<path d="${d}" fill="${on.includes(k) ? RED : 'rgba(20,20,20,.09)'}"/>`).join('')}</g>`
}
const nodes = [[46, 66], [46, 132], [46, 198], [122, 44], [122, 100], [122, 162], [122, 220], [196, 100], [196, 166]]
const links = [0, 1, 2].flatMap((a) => [3, 4, 5, 6].map((b) => [a, b])).concat([3, 4, 5, 6].flatMap((a) => [7, 8].map((b) => [a, b])))

export const plates = [
  { bg: YELLOW, art: `<rect x="30" y="40" width="112" height="112" fill="${INK}"/><circle cx="160" cy="166" r="62" fill="${RED}"/><path d="M34 222 92 122l58 100z" fill="${BLUE}"/><circle cx="178" cy="58" r="20" fill="none" stroke="${INK}" stroke-width="9"/>` },
  { bg: BLUE, art: `<g fill="none" stroke="${CREAM}" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"><path d="M74 44c-28 0-28 14-28 42s0 42-24 42c24 0 24 14 24 42s0 42 28 42"/></g><g fill="none" stroke="${CREAM}" stroke-width="21" stroke-linecap="round" stroke-linejoin="round"><path d="M168 44c28 0 28 14 28 42s0 42 24 42c-24 0-24 14-24 42s0 42-28 42"/></g><path d="M94 96h56" stroke="${YELLOW}" stroke-width="15" stroke-linecap="round"/><path d="M94 130h34" stroke="${RED}" stroke-width="15" stroke-linecap="round"/><path d="M94 164h56" stroke="${CREAM}" stroke-width="15" stroke-linecap="round" opacity=".55"/>` },
  { bg: '#e9dfca', art: `<path d="M0 34h40v180h150v41" fill="none" stroke="${INK}" stroke-width="5" opacity=".16"/><circle cx="40" cy="34" r="9" fill="${INK}"/><circle cx="190" cy="214" r="9" fill="${INK}"/>${seg(52, 'abcdef', 1.1)}${seg(132, 'bc', 1.1)}` },
  { bg: '#c9b8ee', art: `<g stroke="${INK}" stroke-width="2.6" opacity=".55">${links.map(([a, b]) => `<path d="M${nodes[a].join(' ')}L${nodes[b].join(' ')}"/>`).join('')}</g>${nodes.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i > 6 ? 19 : 15}" fill="${[RED, INK, INK, INK, BLUE, INK, INK, YELLOW, INK][i]}" stroke="#c9b8ee" stroke-width="5"/>`).join('')}` },
  { bg: ORANGE, art: `<path d="M116 46v168M70 220h92" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><circle cx="116" cy="44" r="14" fill="${CREAM}"/><g fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"><path d="M34 92 198 66"/><path d="M34 92 10 152h48zM198 66l-24 60h48z"/></g><path d="M4 152h60a30 30 0 0 1-60 0z" fill="${CREAM}"/><path d="M168 126h60a30 30 0 0 1-60 0z" fill="${YELLOW}"/><rect x="20" y="122" width="28" height="28" fill="${RED}"/><circle cx="198" cy="109" r="16" fill="${CREAM}"/>` },
  { bg: '#2f9c8c', art: `<g stroke="${CREAM}" stroke-width="3" opacity=".5">${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${-20 + i * 44} 240 ${30 + i * 44} 20M${-30 + i * 10} ${232 - i * 41}h260"/>`).join('')}</g><path d="M40 196 150 148" stroke="${YELLOW}" stroke-width="13" stroke-linecap="round"/><path d="M40 196 76 62" stroke="${RED}" stroke-width="13" stroke-linecap="round"/><path d="M172 138l-31-8 13 34z" fill="${YELLOW}"/><path d="M83 36 60 66l34 9z" fill="${RED}"/><circle cx="40" cy="196" r="13" fill="${INK}"/>` },
  { bg: RED, art: `<path d="${wave(128, 92, 110, 3)}" fill="none" stroke="${CREAM}" stroke-width="15" stroke-linecap="round"/><path d="${wave(128, 46, 55, 5)}" fill="none" stroke="${INK}" stroke-width="6" opacity=".35"/><circle cx="62" cy="52" r="27" fill="${YELLOW}"/><circle cx="140" cy="204" r="15" fill="${INK}"/><circle cx="196" cy="48" r="9" fill="${CREAM}"/>` },
  { bg: '#a5d3a2', art: `<circle cx="66" cy="72" r="42" fill="${YELLOW}"/><path d="M-10 214c60-62 120-66 250-10v60H-10z" fill="#3b8a55"/><path d="M-10 236c90-44 160-30 260 4v30H-10z" fill="#1f4a3a"/><path d="M152 214c-8-66 14-112 66-136 6 62-14 108-66 136z" fill="#1f4a3a"/><path d="M152 214c-34-30-44-62-34-104 34 22 46 56 34 104z" fill="#3b8a55"/>` },
  { bg: '#f08ab4', wide: true, art: `<circle cx="200" cy="262" r="216" fill="#f5a6c7"/><circle cx="200" cy="262" r="168" fill="${CREAM}"/><circle cx="200" cy="262" r="122" fill="${YELLOW}"/><circle cx="200" cy="262" r="80" fill="${RED}"/><path d="M128 262c0-50 30-78 72-78s72 28 72 78z" fill="${INK}"/><circle cx="200" cy="146" r="33" fill="${INK}"/>` },
]
export const plate = (i, cls = '') => {
  const p = plates[i]
  return `<div class="plate ${cls}" style="background:${p.bg}"><svg viewBox="${cls ? (p.wide ? '62 0 276 255' : '-10 0 255 255') : '0 0 400 255'}" preserveAspectRatio="${p.wide ? 'xMidYMax' : 'xMinYMid'} slice" aria-hidden="true">${p.art}</svg></div>`
}
