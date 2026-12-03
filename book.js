import { ART, boil } from './illus.js'
// Notre Hobonichi : le carnet s'affiche en doubles pages qu'on tourne, avec des pop-ups en papier découpé
const G = window.gsap
const $ = s => document.querySelector(s)
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e }
const mobile = matchMedia('(max-width:860px)').matches

const KANJI = { capsule: '時', bocal: '瓶', ciel: '空', retour: '帰', avion: '飛', cassette: '声', polaroid: '写', timbres: '切', question: '問', exquis: '話', calendrier: '暦', pense: '想', bonnenuit: '夜', meteo: '天', sons: '音' }
const TABC = ['#c63d2f', '#c63d2f', '#c63d2f', '#c63d2f', '#2f4a7a', '#2f4a7a', '#2f4a7a', '#2f4a7a', '#3d6b4f', '#3d6b4f', '#3d6b4f', '#b98a2e', '#b98a2e', '#b98a2e', '#b98a2e']
const CHAP = ['Garder', 'Garder', 'Garder', 'Garder', 'Écrire', 'Écrire', 'Écrire', 'Écrire', 'À deux', 'À deux', 'À deux', 'Rituels', 'Rituels', 'Rituels', 'Rituels']

/* paper cut-out pop-ups: each layer is an SVG that stands up from the page */
const P = (d, fill, extra = '') => `<svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMax meet"><path d="${d}" fill="${fill}" stroke="rgba(0,0,0,.12)" stroke-width=".8" ${extra}/></svg>`
const POPS = {
  capsule: [P('M30 135 V70 H170 V135 Z M30 70 L100 112 L170 70', '#d8c09a'), P('M100 120 m-16 0 a16 16 0 1 0 32 0 a16 16 0 1 0 -32 0', '#a8261c'), P('M140 135 V40 a20 20 0 0 1 40 0 V135 Z', '#efe6d4')],
  bocal: [P('M60 135 Q50 135 50 120 V60 Q50 48 62 46 V36 H138 V46 Q150 48 150 60 V120 Q150 135 140 135 Z', 'rgba(220,232,236,.85)'), P('M70 130 l20 -12 l14 10 l16 -14 l18 10 l12 6 Z', '#f3c9c2'), P('M62 36 H138 V22 H62 Z', '#c63d2f')],
  ciel: [P('M0 135 V96 H18 V70 H30 V96 H44 V60 L52 40 L60 60 V96 H76 V80 H96 V135 Z', '#2f3f63'), P('M104 135 V92 L118 80 L132 92 V70 H150 V92 L166 60 L182 92 H200 V135 Z', '#3d2f55'), P('M150 40 a18 18 0 1 0 1 0 Z', '#f3e6bf')],
  retour: [P('M60 135 L80 60 L84 30 L88 60 L108 135 H96 L84 90 L72 135 Z', '#1f2d63'), P('M110 135 L150 70 L162 78 L176 66 L200 135 Z', '#e9e2d6', 'stroke="#2f3f63"'), P('M20 60 L60 48 L50 70 L44 62 Z', '#fbf7ee')],
  avion: [P('M20 90 L180 30 L120 120 L95 92 Z', '#fbf7ee'), P('M180 30 L95 92 L88 118 Z', '#e4dccb'), P('M10 130 Q60 100 100 118 T190 112', 'none', 'stroke="#c63d2f" stroke-dasharray="4 6" stroke-width="2"')],
  calendrier: [P('M20 135 V60 H80 V135 Z', '#fbf7ee'), P('M70 135 V48 H130 V135 Z', '#c63d2f'), P('M120 135 V66 H180 V135 Z', '#fbf7ee')]
}

function loops(s) {
  const id = s.dataset.id, ly = [...s.querySelectorAll('.tlayer')]
  ly.forEach((x, k) => G.to(x, { y: -3 - k * 2, rotateZ: (k % 2 ? 1 : -1) * 1.2, duration: 2.2 + k * .5, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: k * .3 }))
  if (s.querySelector('.tlayer.ill')) return
  if (id === 'avion' && ly[0]) { G.to([ly[0], ly[1]], { x: 26, y: -14, rotateZ: -4, duration: 2.6, yoyo: true, repeat: -1, ease: 'sine.inOut' }); G.to(ly[2].querySelector('path'), { strokeDashoffset: -60, duration: 2, repeat: -1, ease: 'none' }) }
  if (id === 'ciel' && ly[2]) G.to(ly[2], { y: -18, x: -10, duration: 6, yoyo: true, repeat: -1, ease: 'sine.inOut' })
  if (id === 'bocal' && ly[1]) G.to(ly[1], { y: -10, rotateZ: 3, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut' })
  if (id === 'capsule' && ly[1]) G.to(ly[1], { scale: 1.06, transformOrigin: '50% 85%', duration: 1.2, yoyo: true, repeat: -1, ease: 'sine.inOut' })
  if (id === 'calendrier') ly.forEach((x, k) => G.to(x, { rotateY: 180, duration: 1, delay: 1.5 + k * .6, repeat: -1, repeatDelay: 3.5, ease: 'power2.inOut' }))
  if (id === 'retour' && ly[2]) G.to(ly[2], { x: 120, y: -30, duration: 5, repeat: -1, ease: 'sine.inOut', yoyo: true })
}
function moonSVG(ph) { const lit = Math.cos(ph * 2 * Math.PI), r = 9, right = ph < .5, rx = Math.abs(lit) * r; return `<svg viewBox="-10 -10 20 20" width="18" height="18"><circle r="9" fill="#2b2733"/><path d="M0 -9 A9 9 0 0 ${right ? 1 : 0} 0 9 A${rx} 9 0 0 ${(lit > 0) === right ? 0 : 1} 0 -9" fill="#f3ecd8"/></svg>` }
function moonPhase(ms = Date.now()) { const Pd = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14); return (((ms - ref) / 86400e3) % Pd + Pd) % Pd / Pd }
const dayOfYear = () => { const n = new Date(), s = new Date(n.getFullYear(), 0, 0); return Math.floor((n - s) / 86400e3) }

export function buildBook() {
  if (mobile || document.body.classList.contains('booked')) return
  document.body.classList.add('booked')
  const book = el('div', 'tbook'), spreads = [], tabs = el('nav', 'ttabs'); tabs.setAttribute('aria-label', 'Rubriques')
  book.innerHTML = '<div class="tedge l"></div><div class="tedge r"></div><div class="tspine"></div>'
  // spread 0: table of contents
  const toc = el('section', 'tspread toc0')
  const L0 = el('div', 'tpage left'), R0 = el('div', 'tpage right')
  L0.innerHTML = `<div class="thead"><span>ほぼ日 · notre techo</span><span>${moonSVG(moonPhase())} jour ${dayOfYear()}</span></div><div class="tcover"><b>手帳</b><i>notre carnet</i><p>Tout ce qui ne tient pas dans une lettre. Un carnet à deux, une page pour chaque chose.</p></div><div class="tquote" data-quote></div>`
  R0.innerHTML = '<div class="thead"><span>目次 · sommaire</span><span>15 rubriques</span></div><ol class="tlist"></ol>'
  toc.append(L0, R0); spreads.push(toc)
  const rubs = [...document.querySelectorAll('.rub')]
  rubs.forEach((r, i) => {
    const sp = el('section', 'tspread'); sp.dataset.id = r.id; sp.id = 'sp-' + r.id
    const L = el('div', 'tpage left'), R = el('div', 'tpage right')
    const hd = r.querySelector('.hd'), body = r.children[1]
    hd.querySelector('.seal')?.remove(); const num = hd.querySelector('.n'); num && num.remove()
    L.innerHTML = `<div class="thead"><span>No.${String(i + 1).padStart(2, '0')} · ${CHAP[i]}</span><span>${moonSVG(moonPhase())} ${new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' }).format(new Date())}</span></div><div class="tkanji">${KANJI[r.id] || ''}</div>`
    L.appendChild(hd); hd.classList.remove('rv'); hd.classList.add('in')
    hd.querySelector('.rub-ill')?.remove()
    if (ART[r.id]) { const pop = el('div', 'tpop'), a = ART[r.id]; [`<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg"><g transform="translate(5,4)">${a[0]}</g></svg>`, boil('', a[1])].forEach((h, k) => { const ly = el('div', 'tlayer ill'); ly.innerHTML = h; ly.style.setProperty('--z', k); pop.appendChild(ly) }); pop.appendChild(el('div', 'tfold')); L.appendChild(pop) }
    else if (POPS[r.id]) { const pop = el('div', 'tpop'); POPS[r.id].forEach((svg, k) => { const ly = el('div', 'tlayer'); ly.innerHTML = svg; ly.style.setProperty('--z', k); pop.appendChild(ly) }); const base = el('div', 'tfold'); pop.appendChild(base); L.appendChild(pop) }
    else { const st = el('div', 'tstamp'); st.innerHTML = `<b>${KANJI[r.id] || ''}</b><span>Paris ⇄ Tokyo</span>`; L.appendChild(st) }
    { const q = el('div', 'tquote'); q.setAttribute('data-quote', ''); L.appendChild(q) }
    R.innerHTML = `<div class="thead"><span>${hd.querySelector('h3')?.textContent || ''}</span><span>${KANJI[r.id] || ''}</span></div>`
    body.classList.remove('rv'); body.classList.add('in', 'tbody'); R.appendChild(body)
    sp.append(L, R); spreads.push(sp)
    const li = el('li'); const a = el('a'); a.href = '#'; a.innerHTML = `<b>${String(i + 1).padStart(2, '0')}</b><span>${hd.querySelector('h3')?.textContent || ''}</span><i>${KANJI[r.id] || ''}</i>`; a.onclick = e => { e.preventDefault(); go(i + 1) }; li.appendChild(a); R0.querySelector('.tlist').appendChild(li)
    const t = el('button', 'ttab', KANJI[r.id] || '·'); t.type = 'button'; t.style.setProperty('--c', TABC[i]); t.style.setProperty('--i', i); t.title = hd.querySelector('h3')?.textContent || ''; t.onclick = () => go(i + 1); tabs.appendChild(t)
    r.remove()
  })
  document.querySelectorAll('.chap,.hero,.foot').forEach(x => x.remove())
  spreads.forEach(s => book.appendChild(s))
  const prev = el('button', 'tcorner prev', '‹'), next = el('button', 'tcorner next', '›'); prev.setAttribute('aria-label', 'Page précédente'); next.setAttribute('aria-label', 'Page suivante'); prev.onclick = () => go(cur - 1); next.onclick = () => go(cur + 1)
  const pn = el('div', 'tpageno')
  book.append(prev, next, tabs, pn)
  document.body.appendChild(book)
  let cur = 0, busy = false
  const quotes = ['« On regarde la même lune. »', '« 9 712 km, et pourtant. »', '« Écris-moi même pour rien. »', '« Je garde une place à côté de moi. »', '« Bonne nuit d’un côté, bonjour de l’autre. »']
  document.querySelectorAll('[data-quote]').forEach((q, i) => q.textContent = quotes[i % quotes.length])
  function show(i, dir) {
    spreads.forEach((s, k) => s.classList.toggle('on', k === i))
    tabs.querySelectorAll('.ttab').forEach((t, k) => t.classList.toggle('on', k === i - 1))
    pn.textContent = i ? `${String(i).padStart(2, '0')} / 15` : 'sommaire'
    prev.hidden = i === 0; next.hidden = i === spreads.length - 1
    const s = spreads[i], ly = s.querySelectorAll('.tlayer')
    if (G) {
      G.fromTo(s.querySelectorAll('.tpage'), { opacity: 0 }, { opacity: 1, duration: .5 })
      document.querySelectorAll('.tlayer').forEach(x => G.killTweensOf(x))
      if (ly.length) G.fromTo(ly, { rotateX: -88 }, { rotateX: 0, duration: 1.1, stagger: .12, delay: .35, ease: 'back.out(1.5)', onComplete: () => loops(s) })
      G.fromTo(s.querySelectorAll('.tkanji,.tcover b'), { opacity: 0, y: 20 }, { opacity: .9, y: 0, duration: 1, delay: .2, ease: 'expo.out' })
    }
    if (s.dataset.id === 'retour') setTimeout(() => window.dispatchEvent(new Event('resize')), 400)
    history.replaceState(null, '', i ? '#' + s.dataset.id : location.pathname + location.search)
  }
  function go(i) {
    i = Math.max(0, Math.min(spreads.length - 1, i)); if (i === cur || busy) return
    const dir = i > cur ? 1 : -1, from = spreads[cur]; busy = true
    const flip = el('div', 'tflip' + (dir > 0 ? ' fwd' : ' back')); flip.innerHTML = '<div class="f a"></div><div class="f b"></div>'; book.appendChild(flip)
    pageSound()
    if (G) G.to(flip, { rotateY: dir > 0 ? -180 : 180, duration: .85, ease: 'power2.inOut', onComplete: () => { flip.remove(); busy = false } }); else { flip.remove(); busy = false }
    setTimeout(() => { cur = i; show(i, dir) }, 380)
  }
  addEventListener('keydown', e => { if (e.target.closest('input,textarea')) return; if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1) })
  const startId = location.hash.slice(1), si = spreads.findIndex(s => s.dataset.id === startId)
  cur = si > 0 ? si : 0; show(cur)
  window.njBook = { go }
}
let AC = null
function pageSound() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const n = AC.sampleRate * .35, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) { const t = i / n; d[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, 2) * (.4 + .6 * Math.sin(t * Math.PI)) } const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = 2200; f.Q.value = .7; g.gain.value = .25; s.connect(f); f.connect(g); g.connect(AC.destination); s.start() } catch (e) { } }
