// Les films d’Evan : tout ce qu’il a vu (Letterboxd), sa liste à voir, et nos idées de séance.
import { SEEN_FILMS, WATCHLIST, LETTERBOXD, lbLink } from './evan-films.js'
import { search, IMG } from './tmdb.js'
const G = window.gsap || { fromTo: (el, a, b) => { el.style.transition = 'none'; el.style.opacity = a.opacity; requestAnimationFrame(() => { el.style.transition = 'opacity ' + (b.duration || .4) + 's'; el.style.opacity = b.opacity }) }, to: (el, b) => { el.style.transition = 'opacity ' + (b.duration || .3) + 's'; el.style.opacity = b.opacity; setTimeout(() => b.onComplete && b.onComplete(), (b.duration || .3) * 1000) } }

import { who, watch, add } from './lib.js?v=19'
const E = who() === 'evan'
const T = (mine, his) => E ? mine : his
// ses quatre films préférés, tels qu’il les a choisis sur Letterboxd
export const PORTRAIT = { fav: ['Soundtrack to a Coup d\'Etat', 'Paris, Texas', 'Apocalypse Now', 'Tokyo Story'] }
// quelques films de sa liste à voir, à regarder ensemble
const IDEAS = [['Past Lives', 2023], ['Before Sunrise', 1995], ['Tampopo', 1985], ['Fallen Angels', 1995], ['Black Orpheus', 1959], ['Wild at Heart', 1990], ['High and Low', 1963], ['Her', 2013]]
const CSS = `
.ev-btn{position:fixed;right:calc(36px + env(safe-area-inset-right));bottom:232px;z-index:16;display:flex;align-items:center;gap:10px;padding:12px 16px 12px 14px;border-radius:999px;background:rgba(23,10,26,.35);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:#fff8f0;border:1px solid rgba(255,248,240,.5);font:500 10.5px 'Zen Kaku Gothic New',sans-serif;letter-spacing:.2em;text-transform:uppercase;cursor:pointer}
.ev-btn em{font-style:normal;font-size:18px;letter-spacing:0}
.ev{position:fixed;inset:0;z-index:44;display:none;overflow-y:auto;color:#fff8f0;font-family:'Zen Kaku Gothic New',sans-serif;background:radial-gradient(ellipse at 50% 0%,#4a1d2c 0%,#22101a 50%,#120810 100%)}
.ev.on{display:block}
.ev-in{max-width:1240px;margin:0 auto;padding:34px 32px 80px}
.ev-hd{display:flex;justify-content:space-between;gap:20px;align-items:flex-start;flex-wrap:wrap}
.ev-hd h2{margin:0;font:400 clamp(40px,6vw,76px)/1 'Zen Old Mincho',serif}.ev-hd h2 i{font-style:normal;color:#ff8a6b}
.ev-hd p{margin:10px 0 0;color:#d8c3c8;max-width:640px;line-height:1.6}
.ev-x{min-height:44px;padding:0 18px;border-radius:999px;border:1px solid rgba(255,248,240,.45);background:none;color:#fff8f0;font:500 11px 'Zen Kaku Gothic New';letter-spacing:.18em;text-transform:uppercase;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.ev-stats{display:flex;gap:34px;margin:26px 0 8px;flex-wrap:wrap}
.ev-stats b{display:block;font:400 44px/1 'Zen Old Mincho',serif}.ev-stats span{font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:#d8c3c8}
.ev-port{display:grid;grid-template-columns:1.1fr 1fr;gap:28px;margin:26px 0 10px}
.ev-card{background:rgba(255,248,240,.06);border:1px solid rgba(255,248,240,.12);border-radius:18px;padding:22px}
.ev-card h3{margin:0 0 12px;font:500 11px 'Zen Kaku Gothic New';letter-spacing:.22em;text-transform:uppercase;color:#ff8a6b}
.ev-chips{display:flex;flex-wrap:wrap;gap:8px}.ev-chips span{padding:6px 12px;border-radius:999px;background:rgba(255,248,240,.1);font-size:13px}
.ev-card ul{margin:0;padding-left:18px;line-height:1.7;color:#eadbdd}
.ev-fav{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
.ev-tabs{position:sticky;top:0;z-index:2;display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:16px 0;margin-top:20px;background:linear-gradient(#22101a 70%,transparent)}
.ev-tabs button{min-height:42px;padding:0 16px;border-radius:999px;border:1px solid rgba(255,248,240,.3);background:none;color:#fff8f0;font:500 12px 'Zen Kaku Gothic New';cursor:pointer}
.ev-tabs button.on{background:#fff8f0;color:#22101a}
.ev-tabs input,.ev-tabs select{min-height:42px;border-radius:999px;border:1px solid rgba(255,248,240,.3);background:rgba(0,0,0,.25);color:#fff8f0;padding:0 16px;font:400 14px 'Zen Kaku Gothic New'}
.ev-tabs input{flex:1;min-width:180px}
.ev-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:22px 18px}
.ev-f{position:relative;cursor:pointer;background:none;border:0;padding:0;color:inherit;text-align:left}
.ev-f .p{position:relative;aspect-ratio:2/3;border-radius:6px;overflow:hidden;box-shadow:0 12px 24px rgba(0,0,0,.5);transition:transform .35s cubic-bezier(.3,1.4,.5,1)}
.ev-f:hover .p{transform:translateY(-6px) rotate(-1deg)}
.ev-f .p img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;opacity:0;transition:opacity .5s}
.ev-f .p img.ok{opacity:1}
.ev-f .ph{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:flex-end;padding:12px;font:700 17px/1.1 'Zen Old Mincho',serif}
.ev-f .ph small{font:500 10px 'Zen Kaku Gothic New';letter-spacing:.18em;margin-top:6px;opacity:.8}
.ev-f b{display:block;margin-top:9px;font:500 13px/1.3 'Zen Kaku Gothic New'}
.ev-f .m{font-size:12px;color:#d8c3c8}.ev-f .m .s{color:#ffb15c;letter-spacing:.05em}.ev-f .m .h{color:#ff6b8a}
.ev-f .why{display:block;margin-top:6px;font-size:12px;line-height:1.45;color:#eadbdd}
.ev-more{display:block;margin:30px auto 0;min-height:46px;padding:0 24px;border-radius:999px;border:1px solid rgba(255,248,240,.4);background:none;color:#fff8f0;cursor:pointer;font:500 12px 'Zen Kaku Gothic New';letter-spacing:.16em;text-transform:uppercase}
.ev-pop{position:fixed;inset:0;z-index:46;display:none;align-items:center;justify-content:center;background:rgba(10,4,8,.6);backdrop-filter:blur(6px)}
.ev-pop.on{display:flex}
.ev-pop .c{width:min(560px,92vw);display:grid;grid-template-columns:180px 1fr;gap:22px;background:#2a1420;border:1px solid rgba(255,248,240,.15);border-radius:20px;padding:22px}
.ev-pop .c .p{aspect-ratio:2/3;border-radius:6px;overflow:hidden;background:#3a1a2a center/cover}
.ev-pop h4{margin:0 0 6px;font:400 30px/1.1 'Zen Old Mincho',serif}
.ev-pop p{margin:0 0 10px;color:#d8c3c8;line-height:1.5}
.ev-pop .row{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.ev-pop .row button,.ev-pop .row a{min-height:42px;padding:0 16px;border-radius:999px;border:1px solid rgba(255,248,240,.45);background:none;color:#fff8f0;font:500 11px 'Zen Kaku Gothic New';letter-spacing:.14em;text-transform:uppercase;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.ev-pop .row .red{background:#ff3b2f;border-color:#ff3b2f}
@media(max-width:820px){.ev-port{grid-template-columns:1fr}.ev-in{padding:24px 16px 80px}.ev-grid{grid-template-columns:repeat(3,1fr);gap:14px 10px}.ev-f .ph{font-size:13px}.ev-pop .c{grid-template-columns:1fr}.ev-pop .c .p{width:140px}.ev-btn{right:12px;bottom:200px}.ev-fav{grid-template-columns:repeat(2,1fr)}}
`
const PAL = [['#c8362d', '#fff3e6'], ['#14233d', '#f0e6d2'], ['#e2b35b', '#1d1a17'], ['#2f5d62', '#f0e6d2'], ['#7a2630', '#f3e9dc'], ['#1a1715', '#efe6d2'], ['#d9d1c0', '#22324f'], ['#5c6a3a', '#f3e9dc']]
const hsh = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h }
const stars = r => r ? '★'.repeat(Math.floor(r / 2)) + (r % 2 ? '½' : '') : ''
const esc = t => { const d = document.createElement('div'); d.textContent = t; return d.innerHTML }

/* affiches : TMDB, chargées quand elles arrivent à l’écran, gardées en mémoire du navigateur */
let PC = {}; try { PC = JSON.parse(localStorage.getItem('nj-evposters2') || '{}') } catch (e) { }
let saveT = 0; const savePC = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem('nj-evposters2', JSON.stringify(PC)) } catch (e) { } }, 800) }
const queue = []; let running = 0
async function poster(f) {
  const k = f.title + '|' + (f.year || ''); if (k in PC) return PC[k]
  return new Promise(res => { queue.push([f, k, res]); pump() })
}
async function pump() {
  if (running >= 3 || !queue.length) return; running++; const [f, k, res] = queue.shift()
  try { const r = await search(f.title); const best = f.year ? (r || []).find(x => Math.abs(+x.year - f.year) <= 1) : (r || [])[0]; PC[k] = best ? { p: best.poster, t: best.title, id: best.id } : null } catch (e) { PC[k] = null }
  savePC(); res(PC[k]); running--; pump()
}
const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); const f = e.target._f; poster(f).then(x => { if (!x) return; if (x.p) { const im = e.target.querySelector('img'); im.onload = () => im.classList.add('ok'); im.src = IMG(x.p, 'w342'); im.alt = 'Affiche de ' + f.title } if (x.t && x.t !== f.title) e.target.querySelector('b').textContent = x.t }) }), { rootMargin: '400px' })

function card(f, why) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'ev-f'; b._f = f
  const [bg, fg] = PAL[hsh(f.title) % PAL.length]
  b.innerHTML = `<div class="p" style="background:${bg};color:${fg}"><div class="ph">${esc(f.title)}<small>${f.year || ''}</small></div><img alt=""></div><b>${esc(f.title)}</b><div class="m">${f.year || ''}${f.rating ? ' · <span class="s">' + stars(f.rating) + '</span>' : ''}${f.liked ? ' <span class="h">♥</span>' : ''}</div>${why ? '<span class="why">' + esc(why) + '</span>' : ''}`
  b.onclick = () => pop(f, why); io.observe(b); return b
}

let root, tab = 'coeur', q = '', sort = 'recent', shown = 0, opts = {}
const $ = s => root.querySelector(s)
function list() {
  let a
  if (tab === 'coeur') a = SEEN_FILMS.filter(f => f.liked || f.rating >= 9)
  else if (tab === 'vus') a = SEEN_FILMS.slice()
  else if (tab === 'avoir') a = WATCHLIST.slice()
  else a = IDEAS.map(([title, year]) => ({ title, year }))
  if (q) { const n = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); a = a.filter(f => n(f.title).includes(n(q)) || String(f.year).includes(q)) }
  if (tab !== 'soir') { if (sort === 'note') a.sort((x, y) => (y.rating || 0) - (x.rating || 0) || (y.liked - x.liked)); else if (sort === 'ancien') a.sort((x, y) => (x.year || 0) - (y.year || 0)); else if (sort === 'alpha') a.sort((x, y) => x.title.localeCompare(y.title)) }
  return a
}
function render(more) {
  const g = $('.ev-grid'), a = list(); if (!more) { g.innerHTML = ''; shown = 0 }
  const slice = a.slice(shown, shown + 60); slice.forEach(f => g.appendChild(card(f, f.why))); shown += slice.length
  $('.ev-more').hidden = shown >= a.length; $('.ev-more').textContent = `Voir plus (${a.length - shown})`
  $('.ev-count').textContent = a.length + (a.length > 1 ? ' films' : ' film')
}
function pop(f, why) {
  const p = $('.ev-pop'), x = PC[f.title + '|' + (f.year || '')]
  p.querySelector('.p').style.backgroundImage = x && x.p ? `url(${IMG(x.p, 'w342')})` : ''
  p.querySelector('h4').textContent = (x && x.t) || f.title
  p.querySelector('.y').textContent = [f.year, f.rating ? T('Ta note : ', 'Sa note : ') + stars(f.rating) : '', f.liked ? '♥ coup de cœur' : ''].filter(Boolean).join(' · ') || (WATCHLIST.includes(f) ? T('Dans ta liste à voir', 'Dans sa liste à voir') : '')
  p.querySelector('.w').textContent = why || (SEEN_FILMS.includes(f) ? T('Tu l’as vu.', 'Evan l’a vu.') : T('Tu ne l’as pas encore vu.', 'Evan ne l’a pas encore vu.'))
  p.querySelector('.lb').href = lbLink(f)
  p.querySelector('.add').onclick = async () => { if (opts.onAdd) { await opts.onAdd({ title: (x && x.t) || f.title, year: f.year ? String(f.year) : '', poster: x && x.p || '', tmdbId: x && x.id || 0 }); p.classList.remove('on') } }
  p.classList.add('on')
}
function build() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st)
  const btn = document.createElement('button'); btn.className = 'ev-btn'; btn.type = 'button'; btn.innerHTML = '<em>🎞</em>' + T('Tes films', 'Les films d’Evan'); btn.onclick = open; document.body.appendChild(btn)
  const liked = SEEN_FILMS.filter(f => f.liked).length, rated = SEEN_FILMS.filter(f => f.rating), avg = rated.reduce((s, f) => s + f.rating, 0) / rated.length / 2
  root = document.createElement('div'); root.className = 'ev'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', T('Tes films', 'Les films d’Evan'))
  root.innerHTML = `<div class="ev-in"><div class="ev-hd"><div><h2>${T('Tes <i>films</i>', 'Les films <i>d’Evan</i>')}</h2><p>${T('Tout ce que tu as vu et noté sur Letterboxd, et ce que tu veux voir.', 'Tout ce qu’Evan a vu et noté sur Letterboxd, et ce qu’il veut voir.')} Tu peux ajouter n’importe quel film à notre liste à voir ensemble.</p></div><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="ev-x" href="${LETTERBOXD}" target="_blank" rel="noopener">Son Letterboxd ↗</a><button class="ev-x close" type="button">Retour à la salle</button></div></div>
  <div class="ev-stats"><div><b>${SEEN_FILMS.length}</b><span>films vus</span></div><div><b>${liked}</b><span>coups de cœur</span></div><div><b>${avg.toFixed(1).replace('.', ',')}★</b><span>note moyenne</span></div><div><b>${WATCHLIST.length}</b><span>à voir</span></div></div>
  <div class="ev-port"><div class="ev-card"><h3>${T('Tes quatre films préférés', 'Ses quatre films préférés')}</h3><div class="ev-fav"></div></div>
  <div class="ev-card"><h3>${T('En quelques mots, si tu veux', 'En quelques mots')}</h3><div class="ev-words"></div></div></div>
  <div class="ev-tabs" role="tablist"><button data-t="coeur" class="on">${T('Tes coups de cœur', 'Ses coups de cœur')}</button><button data-t="vus">${T('Tout ce que tu as vu', 'Tout ce qu’il a vu')}</button><button data-t="avoir">${T('Ta liste à voir', 'Sa liste à voir')}</button><button data-t="soir">Idées pour nous deux</button>
  <input type="search" placeholder="Chercher un film ou une année…" aria-label="Chercher un film"><select aria-label="Trier"><option value="recent">Les plus récents</option><option value="note">Les mieux notés</option><option value="ancien">Les plus anciens</option><option value="alpha">A → Z</option></select><span class="ev-count" style="font-size:12px;color:#d8c3c8"></span></div>
  <div class="ev-grid"></div><button class="ev-more" type="button">Voir plus</button>
  <p style="margin-top:40px;font-size:12px;color:#a88f98">Films relevés sur ${T('ton', 'son')} Letterboxd le 3 décembre 2026. Affiches : TMDB.</p></div>
  <div class="ev-pop" role="dialog" aria-label="Fiche du film"><div class="c"><div class="p"></div><div><h4></h4><p class="y"></p><p class="w"></p><div class="row"><button class="add red" type="button">+ Notre liste à voir</button><a class="lb" target="_blank" rel="noopener">Letterboxd ↗</a><button class="cl" type="button">Fermer</button></div></div></div></div>`
  document.body.appendChild(root)
  const fv = $('.ev-fav'); PORTRAIT.fav.forEach(t => { const f = SEEN_FILMS.find(x => x.title === t); if (f) fv.appendChild(card(f)) })
  $('.close').onclick = close; $('.ev-more').onclick = () => render(true)
  root.querySelectorAll('.ev-tabs button').forEach(b => b.onclick = () => { tab = b.dataset.t; root.querySelectorAll('.ev-tabs button').forEach(x => x.classList.toggle('on', x === b)); render() })
  let t; $('.ev-tabs input').oninput = e => { clearTimeout(t); t = setTimeout(() => { q = e.target.value.trim(); render() }, 200) }
  $('.ev-tabs select').onchange = e => { sort = e.target.value; render() }
  $('.ev-pop .cl').onclick = () => $('.ev-pop').classList.remove('on'); $('.ev-pop').onclick = e => { if (e.target === $('.ev-pop')) $('.ev-pop').classList.remove('on') }
  addEventListener('keydown', e => { if (e.key !== 'Escape' || !root.classList.contains('on')) return; if ($('.ev-pop').classList.contains('on')) $('.ev-pop').classList.remove('on'); else close() })
  const wb = $('.ev-words')
  if (E) {
    wb.innerHTML = '<p style="margin:0 0 10px;color:#d8c3c8;line-height:1.5">Ce que le cinéma est pour toi, un film qui t’a marqué, ce que tu veux. Tu peux aussi laisser vide.</p><textarea maxlength="800" rows="5" style="width:100%;box-sizing:border-box;background:rgba(0,0,0,.25);color:#fff8f0;border:1px solid rgba(255,248,240,.3);border-radius:12px;padding:12px;font:400 15px/1.5 inherit" aria-label="En quelques mots"></textarea><button type="button" class="ev-x" style="margin-top:10px">Enregistrer</button>'
    const ta = wb.querySelector('textarea'); let mine = null
    watch('portrait', a => { mine = a.filter(x => x.by === 'evan').sort((x, y) => x.at - y.at).pop(); if (mine && document.activeElement !== ta) ta.value = mine.text })
    wb.querySelector('button').onclick = async () => { try { await add('portrait', { by: 'evan', text: ta.value.trim().slice(0, 800), at: Date.now() }); wb.querySelector('button').textContent = 'Enregistré' } catch (e) { } }
  } else watch('portrait', a => { const m = a.filter(x => x.by === 'evan').sort((x, y) => x.at - y.at).pop(); wb.innerHTML = ''; const p = document.createElement('p'); p.style.cssText = 'margin:0;line-height:1.65;color:#eadbdd;white-space:pre-wrap'; p.textContent = m && m.text ? m.text : 'Evan n’a rien écrit ici pour l’instant.'; wb.appendChild(p) })
  render()
}
function open() { root.classList.add('on'); root.scrollTop = 0; G.fromTo(root, { opacity: 0 }, { opacity: 1, duration: .5 }) }
function close() { G.to(root, { opacity: 0, duration: .35, onComplete: () => root.classList.remove('on') }) }
export function initEvan(o = {}) { opts = o; build(); if (location.hash === '#evan') setTimeout(open, 300) }
