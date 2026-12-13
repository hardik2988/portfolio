// The /design page: the principles behind the site. Its words are in content.js, its pictures in public/figures.
import { design } from './content.js'
import { arrive } from './pass.js'
import { light } from './bar.js'
import { reveal } from './reveal.js'

const $ = (s) => document.querySelector(s)
$('#ways').innerHTML = design.site.map((d) => `<li><img src="/figures/way-${d.pic}.webp" alt="${d.alt}" width="672" height="464" decoding="async"><div><h3>${d.name}</h3><p>${d.text}</p></div></li>`).join('')
$('#made').innerHTML = design.projects.map((d) => `<li><img src="/figures/how-${d.pic}.webp" alt="${d.alt}" width="960" height="600" loading="lazy" decoding="async"><h3>${d.name}<span>${d.about}</span></h3><p>${d.text}</p><a href="${d.link}" aria-label="See ${d.name}">See the project<svg width="14" height="14" aria-hidden="true"><use href="#go"/></svg></a></li>`).join('')
light($('#bar [aria-current]'))
const arriving = document.documentElement.classList.contains('arrive')
arrive($('#bar a:first-of-type svg'))
reveal([...document.querySelectorAll('.head, #ways > li, #design > .mid, #made > li, #design > .lead, #was > li, #design > .credit, .told > div')], arriving ? 480 : 80)
