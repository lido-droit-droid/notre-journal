// Les écrans du jeu qui gardent le site utile : la borne du cinéma (nos films, son Letterboxd),
// le jukebox (notre playlist), les lettres, les écoutes, la fiche d'une adresse.
import { ctx } from './moteur.js'

const $ = s => document.querySelector(s)
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const IMG = (p, s = 'w342') => p ? `https://image.tmdb.org/t/p/${s}${p}` : ''

// une fenêtre générique, qui se ferme par la croix
const P = document.createElement('div'); P.id = 'panneau'; P.className = 'ov'
P.innerHTML = `<div class="tete"><b></b><button type="button" class="x">✕</button></div><div class="onglets"></div><div class="corps"></div>`
document.body.appendChild(P)
let auRevoir = null
export function panneau(titre, onglets, rendu, fin) { P.classList.remove('plein'); P.querySelector('.tete b').textContent = titre; auRevoir = fin || null; const O = P.querySelector('.onglets'), C = P.querySelector('.corps')
  const va = k => { O.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); C.innerHTML = '<p class="aide">…</p>'; rendu(k, C) }
  O.innerHTML = (onglets || []).map(([k, n]) => `<button type="button" data-k="${k}">${n}</button>`).join(''); O.style.display = onglets && onglets.length > 1 ? '' : 'none'
  O.querySelectorAll('button').forEach(b => b.onclick = () => { ctx.sfx.clic(); va(b.dataset.k) }); ctx.montre('#panneau', true); va(onglets && onglets.length ? onglets[0][0] : '') ; return { C, va } }
export const fermer = () => { ctx.montre('#panneau', false); const f = auRevoir; auRevoir = null; f && f() }
P.querySelector('.x').onclick = () => { ctx.sfx.clic(); fermer() }

// ---------- la borne du cinéma ----------
let FILMS = null, VUS = null, WATCH = null
const affCache = (() => { try { return JSON.parse(localStorage.getItem('nj-evposters2') || '{}') } catch (e) { return {} } })()
async function affiche(f) { if (f.poster) return f.poster; const k = f.title + '|' + (f.year || ''); if (affCache[k]) return affCache[k].p || ''
  try { const { search } = await import('../tmdb.js'); const r = await search(f.title); const b = (f.year ? r.find(x => Math.abs(+x.year - f.year) <= 1) : null) || r[0]; affCache[k] = b ? { p: b.poster, id: b.id } : {}; try { localStorage.setItem('nj-evposters2', JSON.stringify(affCache)) } catch (e) { } return b ? b.poster : '' } catch (e) { return '' } }
function grilleFilms(C, liste, vide) { if (!liste.length) { C.innerHTML = `<p class="aide">${vide}</p>`; return }
  C.innerHTML = `<div class="films">${liste.slice(0, 120).map((f, i) => `<button type="button" class="film" data-i="${i}"><span class="aff"></span><b>${esc(f.title)}</b><small>${f.year || ''}${f.rating ? ' · ' + '★'.repeat(Math.floor(f.rating / 2)) + (f.rating % 2 ? '½' : '') : ''}${f.liked ? ' ♥' : ''}</small></button>`).join('')}</div>`
  const els = C.querySelectorAll('.film'); els.forEach(b => b.onclick = () => { ctx.sfx.clic(); fiche(liste[+b.dataset.i]) })
  let i = 0; const suite = async () => { while (i < Math.min(liste.length, 120)) { const k = i++, el = els[k]; if (!el || !el.isConnected) return; const p = await affiche(liste[k]); if (p && el.isConnected) { liste[k].poster = p; el.querySelector('.aff').style.backgroundImage = `url(${IMG(p, 'w185')})` } } }; suite(); suite() }
function fiche(f) { const { C } = panneau('映画 · ' + f.title.toUpperCase().slice(0, 30), [], (k, C) => {
  C.innerHTML = `<div class="fiche"><div class="gaff" style="background-image:url(${IMG(f.poster, 'w500')})"></div><div><h3>${esc(f.title)}</h3><p class="aide">${f.year || ''}${f.rating ? ' · sa note ' + '★'.repeat(Math.floor(f.rating / 2)) + (f.rating % 2 ? '½' : '') : ''}${f.liked ? ' · il a adoré' : ''}${f.src === 'ours' ? ' · dans notre liste' : ''}</p>
    <button type="button" class="gros" data-a="ecran">À L’ÉCRAN</button>${f.src !== 'ours' ? '<button type="button" class="gros sec" data-a="liste">AJOUTER À NOTRE LISTE</button>' : ''}<button type="button" class="gros sec" data-a="site">TOUTE LA FICHE</button></div></div>`
  C.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => { ctx.sfx.clic(); const a = b.dataset.a
    if (a === 'ecran') { ctx.filmChoisi = { title: f.title, url: IMG(f.poster, 'w780') }; ctx.action('salle'); fermer(); ctx.dire([`« ${f.title} ». Les lumières s’éteignent, je pose ma tête sur ton épaule.`]) }
    if (a === 'liste') { try { const db = await ctx.base(); if (db) await db.collection('films').doc().set({ title: f.title.slice(0, 80), year: f.year ? String(f.year) : '', poster: f.poster || '', tmdbId: 0, status: 'avoir', note: '', trailer: '', ratings: {}, wants: { [ctx.WHO]: true }, by: 'jeu', byWho: ctx.WHO, at: Date.now() }); b.textContent = '✓ DANS NOTRE LISTE'; b.disabled = true; FILMS = null } catch (e) { b.textContent = 'ÇA N’A PAS MARCHÉ' } }
    if (a === 'site') ctx.partir('salle.html', 'LE CINÉMA', '映画館') }) }) }
export function borneCinema() { panneau('映画 · LA BORNE', [['nous', 'NOTRE LISTE'], ['vus', 'SES FILMS VUS'], ['envie', 'SA WATCHLIST'], ['cherche', 'CHERCHER']], async (k, C) => {
  if (k === 'nous') { if (!FILMS) { const a = await ctx.donnees('films'); FILMS = (a || []).filter(f => f && f.title).map(f => ({ title: f.title, year: +f.year || null, poster: f.poster || '', status: f.status, src: 'ours' })) } grilleFilms(C, FILMS.filter(f => f.status === 'avoir').concat(FILMS.filter(f => f.status !== 'avoir')), 'Notre liste est vide pour l’instant.') }
  if (k === 'vus' || k === 'envie') { if (!VUS) { try { const m = await import('../evan-films.js'); VUS = m.SEEN_FILMS.map(f => ({ ...f, src: 'lb' })).reverse(); WATCH = m.WATCHLIST.map(f => ({ ...f, src: 'lb' })) } catch (e) { VUS = []; WATCH = [] } } grilleFilms(C, k === 'vus' ? VUS : WATCH, 'Rien ici.') }
  if (k === 'cherche') { C.innerHTML = `<div class="cherche"><input type="search" placeholder="Un titre de film" autocomplete="off"><button type="button">OK</button></div><div class="res"></div>`; const inp = C.querySelector('input'), go = async () => { const q = inp.value.trim(); if (!q) return; const { search } = await import('../tmdb.js'); const r = await search(q).catch(() => []); grilleFilms(C.querySelector('.res'), r.map(x => ({ title: x.title, year: +x.year || null, poster: x.poster, src: 'search' })), 'Rien trouvé.') }; C.querySelector('button').onclick = go; inp.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') go() } }
}) }

// ---------- le jukebox : notre playlist, en extraits ----------
let audio = null, SONS = null
export function stopMusique() { if (audio) { audio.pause(); audio = null } const b = $('#musique'); if (b) b.remove() }
async function jouer(s) { stopMusique(); let url = s.preview || ''
  try { if (!url && s.id) { const { preview } = await import('../nana.js'); url = await preview(s.id) } if (!url) { const j = await (await fetch('https://itunes.apple.com/search?media=music&limit=1&term=' + encodeURIComponent(s.artist + ' ' + s.title))).json(); url = (j.results[0] || {}).previewUrl || '' } } catch (e) { }
  if (!url) return ctx.dire(['Celui-là le jukebox le trouve pas. Il est dans la musique du site.'])
  audio = new Audio(url); audio.volume = .8; audio.play().catch(() => { }); const b = document.createElement('div'); b.id = 'musique'; b.innerHTML = `<span>♪ ${esc(s.title)} · ${esc(s.artist)}</span><button type="button">■</button>`; document.body.appendChild(b); b.querySelector('button').onclick = stopMusique; audio.onended = stopMusique; ctx.action('disque') }
export function jukebox() { panneau('音 · LE JUKEBOX', [['nous', 'NOTRE PLAYLIST'], ['site', 'TOUT ÉCOUTER']], async (k, C) => {
  if (k === 'site') return ctx.partir('musique.html', 'SATURNE', '土星')
  if (!SONS) { let base = []; try { const { NANA } = await import('../nana.js'); base = NANA.map(n => ({ id: n.id, title: n.title, artist: n.artist, year: n.year })) } catch (e) { } const a = await ctx.donnees('songs'); SONS = base.concat((a || []).filter(x => x && x.title && !x.hidden).map(x => ({ id: x.trackId || 0, title: x.title, artist: x.artist || '', preview: x.preview || x.previewUrl || '', note: x.note }))) }
  C.innerHTML = `<p class="aide">Touche un morceau, le jukebox joue l’extrait. Pour l’écouter en entier, l’onglet d’à côté ouvre notre musique.</p><div class="sons">${SONS.map((s, i) => `<button type="button" data-i="${i}"><b>${esc(s.title)}</b><small>${esc(s.artist)}${s.year ? ' · ' + s.year : ''}${s.note ? ' · « ' + esc(s.note) + ' »' : ''}</small></button>`).join('')}</div>`
  C.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { ctx.sfx.clic(); jouer(SONS[+b.dataset.i]) }) }) }

// ---------- les lettres ----------
export function lettres() { panneau('手紙 · NOS LETTRES', [['l', 'LES LETTRES']], async (k, C) => {
  const a = (await ctx.donnees('letters') || []).filter(l => l && l.text && !l.hidden).sort((x, y) => (y.sentAt || 0) - (x.sentAt || 0)), moi = ctx.WHO === 'lina' ? 'Paris' : 'Tokyo'
  C.innerHTML = `<button type="button" class="gros" data-ecrire>ÉCRIRE UNE LETTRE</button>` + (a.length ? `<div class="sons">${a.map((l, i) => { const route = l.arriveAt > Date.now(); return `<button type="button" data-i="${i}" ${route ? 'disabled' : ''}><b>${route ? '✈ En route · arrive le ' + new Date(l.arriveAt).toLocaleDateString('fr-FR') : 'De ' + esc(l.fromCity || '') + ' · ' + new Date(l.sentAt || 0).toLocaleDateString('fr-FR')}</b><small>${route ? 'Patience.' : esc(l.text.slice(0, 70)) + '…'}${!route && !l.opened && l.toCity === moi ? ' · <span style="color:#ff5a68">PAS ENCORE LUE</span>' : ''}</small></button>` }).join('')}</div>` : '<p class="aide">Pas encore de lettre.</p>')
  C.querySelector('[data-ecrire]').onclick = () => ctx.partir('journal.html', 'LE FIL ROUGE', '赤い糸')
  C.querySelectorAll('[data-i]').forEach(b => b.onclick = async () => { const l = a[+b.dataset.i]; ctx.sfx.clic(); C.innerHTML = `<div class="papier"><small>${esc(l.fromCity || '')} → ${esc(l.toCity || '')} · ${new Date(l.sentAt || 0).toLocaleDateString('fr-FR')}</small><p>${esc(l.text).replace(/\n/g, '<br>')}</p></div><button type="button" class="gros sec" data-r>← TOUTES LES LETTRES</button>`; C.querySelector('[data-r]').onclick = () => lettres()
    if (!l.opened && l.toCity === moi) { const db = await ctx.base(); if (db) db.collection('letters').doc(l.id).update({ opened: true }).catch(() => { }) } }) }) }

// ---------- les écoutes (Titan) ----------
export function ecoutes() { panneau('聴 · NOS ÉCOUTES', [['e', 'LE CARNET D’ÉCOUTES']], async (k, C) => {
  const a = (await ctx.donnees('ecoutes') || []).filter(l => l && l.title && !l.gone).sort((x, y) => (y.at || 0) - (x.at || 0)).slice(0, 40)
  C.innerHTML = `<button type="button" class="gros" data-n>NOTER UNE ÉCOUTE</button>` + (a.length ? `<div class="sons">${a.map(l => `<div class="ligne"><b>${esc(l.title)}</b><small>${esc(l.artist || '')}${l.by || l.byWho ? ' · ' + esc(l.byWho || l.by) : ''}${l.note ? ' · ' + '★'.repeat(Math.round(+l.note || 0)) : ''}</small></div>`).join('')}</div>` : '<p class="aide">Le carnet est vide.</p>')
  C.querySelector('[data-n]').onclick = () => ctx.partir('titan.html', 'LES ÉCOUTES', '聴') }) }

// ---------- la fiche d'une adresse ----------
export function ficheAdresse(id, nom, cat) { panneau('地図 · ' + nom.toUpperCase().slice(0, 28), [['f', 'LA FICHE']], async (k, C) => {
  const lieux = await ctx.donnees('lieux') || [], p = lieux.find(x => x.id === id) || {}, av = (await ctx.donnees('avis') || []).filter(x => x && x.place === id)
  const notes = av.filter(x => x.kind === 'note' && x.v), txt = av.filter(x => x.text)
  C.innerHTML = `<div class="papier"><h3 style="margin:0 0 4px">${esc(nom)}</h3><small>${esc((cat || 'lieu').toUpperCase())}${p.addr ? ' · ' + esc(p.addr) : ''}</small>${notes.length ? `<p>${notes.map(n => `${n.who === 'lina' ? 'Lina' : 'Evan'} ${'★'.repeat(n.v)}`).join(' · ')}</p>` : ''}${txt.map(t => `<p><b>${esc(t.kind === 'plat' ? 'Plat à reprendre' : t.kind === 'souvenir' ? 'Souvenir' : t.kind === 'envie' ? 'Envie' : 'Anecdote')}</b> · ${esc(t.text)}</p>`).join('') || '<p>Rien d’écrit pour l’instant.</p>'}</div>
    <button type="button" class="gros" data-a>AJOUTER UN SOUVENIR</button><button type="button" class="gros sec" data-c>VOIR SUR LA CARTE</button>`
  C.querySelector('[data-c]').onclick = () => carte(id)
  C.querySelector('[data-a]').onclick = () => { fermer(); ctx.demander('Un souvenir, une anecdote, un plat à reprendre ?', () => true, async () => { const t = document.querySelector('#dIn').value.trim(); document.querySelector('#dlg').classList.remove('on'); const db = await ctx.base(); if (db) await db.collection('avis').doc().set({ place: id, kind: 'souvenir', who: ctx.WHO, text: t.slice(0, 500), at: Date.now() }).catch(() => { }); ctx.banniere('地図 · AJOUTÉ', nom) }) } }) }

// ---------- la carte de nos adresses et de nos photos, en entier ----------
export function carte(lieu) { const { C } = panneau('地図 · NOTRE CARTE', [['c', '']], (k, C) => { C.innerHTML = `<iframe class="carte" src="carte.html?jeu=1${lieu ? '&lieu=' + encodeURIComponent(lieu) : ''}" title="Notre carte"></iframe>` }); P.classList.add('plein') }
const P0 = P.querySelector('.x').onclick; P.querySelector('.x').onclick = () => { P.classList.remove('plein'); P0() }

// ---------- l'album de nos photos ----------
let PHOTOS = null
export async function lesPhotos() { if (PHOTOS) return PHOTOS; const a = await ctx.donnees('photos'); PHOTOS = (a || []).filter(p => p && !p.gone && (p.img || p.thumb || p.th)).sort((x, y) => (y.taken || y.at || 0) - (x.taken || x.at || 0)); return PHOTOS }
export async function imageEntiere(p) { if (p.img) return p.img; try { const db = await ctx.base(); const d = db && await db.collection('photos_img').doc(p.id).get(); if (d && d.img) return p.img = d.img } catch (e) { } return p.thumb || p.th }
export function album(depart) { panneau('写真 · NOS PHOTOS', [['a', '']], async (k, C) => { const L = await lesPhotos()
  if (!L.length) { C.innerHTML = '<p class="aide">Pas encore de photo. On en pose sur la carte, et elles arrivent ici.</p><button type="button" class="gros" data-c>LA CARTE</button>'; C.querySelector('[data-c]').onclick = () => carte(); return }
  const vue = async i => { const p = L[i]; C.innerHTML = `<div class="photo-g"><img alt=""><div class="leg"><b>${esc(p.cap || '')}</b><small>${esc([p.place, p.city].filter(Boolean).join(' · '))}${p.taken || p.at ? ' · ' + new Date(p.taken || p.at).toLocaleDateString('fr-FR') : ''}</small></div><div class="nav"><button type="button" data-p>←</button><button type="button" data-g>TOUTES</button><button type="button" data-c>SUR LA CARTE</button><button type="button" data-n>→</button></div></div>`
    C.querySelector('img').src = p.thumb || p.th || ''; imageEntiere(p).then(u => { const im = C.querySelector('img'); if (im && u) im.src = u })
    C.querySelector('[data-p]').onclick = () => vue((i - 1 + L.length) % L.length); C.querySelector('[data-n]').onclick = () => vue((i + 1) % L.length); C.querySelector('[data-g]').onclick = grille; C.querySelector('[data-c]').onclick = () => carte(p.lieu || '') }
  const grille = () => { C.innerHTML = `<div class="album">${L.map((p, i) => `<img data-i="${i}" src="${p.thumb || p.th}" alt="">`).join('')}</div>`; C.querySelectorAll('[data-i]').forEach(im => im.onclick = () => { ctx.sfx.clic(); vue(+im.dataset.i) }) }
  depart != null ? vue(depart % L.length) : grille() }) }

Object.assign(ctx, { carte, album, lesPhotos, imageEntiere, borneCinema, jukebox, lettres, ecoutes, ficheAdresse, panneau, fermerPanneau: fermer, stopMusique })
