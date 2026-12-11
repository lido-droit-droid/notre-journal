// La musique, toujours à côté : un onglet ♪ sur le bord droit de l'écran. Il ouvre un tiroir étroit
// (le jeu reste visible et jouable à gauche) avec le morceau en cours, ses boutons, et toute notre musique à choisir.
import { ctx } from './moteur.js?v=1797023043'
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const T = document.createElement('button'); T.type = 'button'; T.id = 'ongletMus'; T.setAttribute('aria-label', 'La musique'); T.textContent = '♪'; document.body.appendChild(T)
const D = document.createElement('div'); D.id = 'tiroirMus'; D.innerHTML = `<div class="tm-h"><b>♪ NOTRE MUSIQUE</b><button type="button" data-x aria-label="Fermer">✕</button></div><div class="tm-en"></div><div class="tm-o"><button type="button" data-o="nous" class="on">NOS SONS</button><button type="button" data-o="pl">PLAYLISTS</button><button type="button" data-o="ici">ICI</button></div><div class="tm-l"></div>`; document.body.appendChild(D)
let onglet = 'nous', PL = null
const enCours = () => { const s = ctx.sonActuel && ctx.sonActuel(), m = document.querySelector('#musique'), t = m && m.classList.contains('on') ? m.querySelector('b').textContent : '', a = m ? m.querySelector('small').textContent : ''
  D.querySelector('.tm-en').innerHTML = t ? `<div class="tm-t"><b>${esc(t)}</b><small>${esc(a)}</small></div><div class="tm-b"><button type="button" data-a="pp">${s && !s.paused ? '❚❚' : '▶'}</button><button type="button" data-a="nx">⏭</button><button type="button" data-a="x">✕</button></div>` : `<button type="button" class="tm-tout" data-a="tout">▶ TOUTE NOTRE MUSIQUE, AU HASARD</button>` }
async function liste() { const L = D.querySelector('.tm-l')
  if (onglet === 'ici') { ctx.musiqueIci ? (L.innerHTML = '', ctx.musiqueIci()) : 0; onglet = 'nous'; D.querySelectorAll('[data-o]').forEach(b => b.classList.toggle('on', b.dataset.o === 'nous')); return liste() }
  if (onglet === 'nous') { const S = (await ctx.nosSons()) || []; L.innerHTML = S.map((t, i) => `<button type="button" data-i="${i}"><span style="background-image:url('${esc(t.art || '')}')"></span><b>${esc(t.title)}</b><small>${esc(t.artist || '')}</small></button>`).join('') || '<p>Rien pour l’instant.</p>'
    L.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { ctx.jouerListe(S, +b.dataset.i); setTimeout(enCours, 800) }); return }
  if (!PL) PL = ((await ctx.donnees('playlists')) || []).filter(p => p && (p.tracks || []).length)
  L.innerHTML = PL.map((p, i) => `<button type="button" data-p="${i}"><span style="background-image:url('${esc(p.art || p.cover || ((p.tracks[0] || {}).art) || '')}')"></span><b>${esc(p.title || p.name || 'Playlist')}</b><small>${p.tracks.length} morceaux</small></button>`).join('') || '<p>Pas encore de playlist.</p>'
  L.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const p = PL[+b.dataset.p], l = p.tracks.filter(t => t && t.t).map(t => ({ id: t.d || 0, title: t.t, artist: t.a || '', art: t.art || '' })); if (l.length) { ctx.jouerListe(l, 0); setTimeout(enCours, 800) } }) }
const ouvrir = on => { D.classList.toggle('on', on); T.classList.toggle('ouvert', on); if (on) { enCours(); liste() } }
T.onclick = () => { ctx.sfx && ctx.sfx.clic(); ouvrir(!D.classList.contains('on')) }
D.onclick = async e => { const b = e.target.closest('button'); if (!b) return
  if (b.dataset.x !== undefined) return ouvrir(false)
  if (b.dataset.o) { onglet = b.dataset.o; D.querySelectorAll('[data-o]').forEach(x => x.classList.toggle('on', x === b)); return liste() }
  const a = b.dataset.a, s = ctx.sonActuel && ctx.sonActuel(), m = document.querySelector('#musique')
  if (a === 'pp' && s) { s.paused ? s.play().catch(() => { }) : s.pause() } if (a === 'nx' && m) m.querySelector('[data-a=nx]').click(); if (a === 'x') ctx.stopMusique && ctx.stopMusique()
  if (a === 'tout') { const S = ((await ctx.nosSons()) || []).slice().sort(() => Math.random() - .5); if (S.length) ctx.jouerListe(S, 0) }
  setTimeout(enCours, 700) }
addEventListener('nj-morceau', () => setTimeout(enCours, 300))
