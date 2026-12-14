// Nos chambres (Paris et Tokyo, côte à côte, avec nos livres) et la chambre noire, en vraies pièces du jeu.
import * as T from 'three'
import { systemeLivres, papierPhrase } from './livres.js?v=1797235206'
import { ctx as CTX } from './moteur.js?v=1797235206'
import { enregistrer, scene } from './moteur.js?v=1797235206'
import { std, bas, em, put, box, rbox, cyl, sph, grp, tex, plane, lum, rep, bois, tatami, piece, lit, etagere, lampe, plante, tapis, chaise, table, cadre, enseigne, tabouret } from './kit.js?v=1797235206'

const SEED_LIVRES = [{"id": "s-coltrane", "by": "evan", "title": "Une prière pour John Coltrane", "author": "Jérôme Schmidt", "year": "2026", "cover": "https://is1-ssl.mzstatic.com/image/thumb/Publication211/v4/56/27/38/5627389d-4bb3-6952-7d87-67c1c7a14be2/9782889832293.jpg/600x600bb.jpg"}, {"id": "s-jazzlife", "by": "evan", "title": "Jazzlife", "author": "William Claxton, Joachim E. Berendt", "year": "1961", "cover": "https://covers.openlibrary.org/b/id/7873882-L.jpg"}, {"id": "s-joints", "by": "evan", "title": "Tokyo Jazz Joints", "author": "Philip Arneill, James Catchpole", "year": "2022", "cover": "https://wsrv.nl/?url=i.pinimg.com/736x/5a/db/d9/5adbd9f3e6f7f73b5b37642f4a151712.jpg&w=600"}, {"id": "s-joly", "by": "evan", "from": "lina", "lent": true, "title": "Introduction à l’analyse de l’image", "author": "Martine Joly", "year": "1993", "cover": "", "note": "On me l’a recommandé pendant mes études."}, {"id": "s-shore", "by": "evan", "from": "lina", "lent": true, "title": "Leçon de photographie", "author": "Stephen Shore", "year": "2007", "cover": "", "note": "On me l’a recommandé pendant mes études."}, {"id": "s-barthes", "by": "evan", "from": "lina", "lent": true, "title": "Rhétorique de l’image", "author": "Roland Barthes", "year": "1964", "cover": "", "note": "On me l’a recommandé pendant mes études."}]
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const charger = (url, cb) => { if (!url) return; const l = new T.TextureLoader(); l.setCrossOrigin('anonymous'); l.load(url, t => { t.colorSpace = T.SRGBColorSpace; cb(t) }, undefined, () => { }) }
const heureVille = tz => +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: tz }).format(new Date()) % 24
// une fenêtre qui montre le ciel de sa ville, à son heure
function fenetreVille(p, x, y, z, ry, tz, nuitCouleur) { const g = grp(p, x, y, z, ry); const t = tex(256, 256, (c, W, H) => { const h = heureVille(tz), jour = h >= 7 && h < 17, crep = (h >= 17 && h < 19) || (h >= 5 && h < 7); const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, jour ? '#6aa8e8' : crep ? '#3a2a5a' : '#0a0820'); gr.addColorStop(1, jour ? '#d8ecff' : crep ? '#ff9a6a' : nuitCouleur); c.fillStyle = gr; c.fillRect(0, 0, W, H); if (!jour) { c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) c.fillRect(Math.random() * W, Math.random() * H * .5, 1.5, 1.5) }
    for (let i = 0; i < 16; i++) { const bx = i * 17, bh = 40 + ((i * 53) % 110); c.fillStyle = jour ? '#7a8a9a' : '#120e22'; c.fillRect(bx, H - bh, 15, bh); if (!jour) for (let k = 0; k < 5; k++) { c.fillStyle = '#ffcf7a'; c.fillRect(bx + 3 + (k * 7) % 9, H - bh + 6 + k * 14 % (bh - 8), 2, 2) } }
    if (tz === 'Europe/Paris') { c.fillStyle = jour ? '#5a6a7a' : '#1a1630'; c.beginPath(); c.moveTo(190, H); c.lineTo(205, H - 150); c.lineTo(220, H); c.fill() } else { c.fillStyle = '#e8402a'; c.beginPath(); c.moveTo(60, H); c.lineTo(72, H - 140); c.lineTo(84, H); c.fill() } })
  plane(g, 1.5, 1.3, t, 0, 0, .01, 0, true); const f = std('#f2efe8'); box(g, 1.6, .06, .08, f, 0, .66, .03); box(g, 1.6, .06, .08, f, 0, -.66, .03); box(g, .06, 1.3, .08, f, -.78, 0, .03); box(g, .06, 1.3, .08, f, .78, 0, .03); box(g, .04, 1.3, .06, f, 0, 0, .03); box(g, 1.7, .05, .2, f, 0, -.7, .1)
  const h = heureVille(tz); plane(g, .8, .2, enseigne(String(h).padStart(2, '0') + ':' + new Intl.DateTimeFormat('fr-FR', { minute: '2-digit', timeZone: tz }).format(new Date()).padStart(2, '0'), tz === 'Europe/Paris' ? 'PARIS' : 'TOKYO', '#111', '#ffb21e', null, 256, 64), 0, .85, .02, 0, true); return g }
// un livre avec sa couverture
function livre(p, b, x, y, z, ry = 0) { const g = grp(p, x, y, z, ry); const c = box(g, .2, .28, .04, std(['#c8261e', '#2a4a7a', '#e8b923', '#2a6a4a', '#5a3a6a'][(b.title || '').length % 5]), 0, 0, 0); box(g, .19, .27, .035, std('#f4f1ea'), .006, 0, 0); const f = plane(g, .2, .28, tex(8, 8, (x2, W, H) => { x2.fillStyle = '#333'; x2.fillRect(0, 0, W, H) }), 0, 0, .021); charger(b.cover, t => { f.material.map = t; f.material.needsUpdate = true }); g.userData.livre = b; return g }

// un grand livre, comme sur l'ancien site : la couverture en grand, et le titre écrit dessous
function couverture(b) { const c = document.createElement('canvas'); c.width = 512; c.height = 716; const x = c.getContext('2d'); const col = ['#c8261e', '#2a4a7a', '#c99a14', '#2a6a4a', '#5a3a6a'][(b.title || '').length % 5]
  x.fillStyle = col; x.fillRect(0, 0, 512, 716); x.fillStyle = '#f4f1ea'; x.textAlign = 'center'
  const ecrire = (t, f, y0, lh, max) => { x.font = f; let l = '', y = y0, n = 0; for (const m of String(t || '').split(/\s+/)) { const e = l ? l + ' ' + m : m; if (x.measureText(e).width > 440 && l) { x.fillText(l, 256, y); y += lh; l = m; if (++n >= max) return y } else l = e } x.fillText(l, 256, y); return y + lh }
  const y = ecrire(b.title, 'bold 54px Georgia, serif', 200, 64, 5); ecrire(b.author, 'italic 34px Georgia, serif', y + 40, 42, 2)
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t }
function etiquette(b) { const c = document.createElement('canvas'); c.width = 768; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#f4f1eaf0'; x.fillRect(0, 0, 768, 128); x.fillStyle = '#111'; x.textAlign = 'center'; x.font = 'bold 44px Georgia, serif'
  let t = b.title || ''; while (x.measureText(t).width > 730 && t.length > 4) t = t.slice(0, -2); if (t !== (b.title || '')) t += '…'; x.fillText(t, 384, 56); x.font = 'italic 32px Georgia, serif'; x.fillStyle = '#555'; x.fillText((b.author || '').slice(0, 40), 384, 104)
  const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; return tx }
function grandLivre(p, b, x, y, z) { const g = grp(p, x, y, z); const W = 1.0, H = 1.4
  box(g, W, H, .1, std('#2a2420'), 0, 0, -.05); box(g, W - .03, H - .03, .09, std('#f4f1ea'), .012, 0, -.045)
  const f = new T.Mesh(new T.PlaneGeometry(W, H), new T.MeshBasicMaterial({ map: couverture(b), toneMapped: false })); f.position.z = .002; g.add(f)
  if (b.cover) charger(b.cover, t => { t.anisotropy = 8; f.material.map = t; f.material.needsUpdate = true })
  const e = new T.Mesh(new T.PlaneGeometry(W * 1.25, W * 1.25 / 6), new T.MeshBasicMaterial({ map: etiquette(b), toneMapped: false, transparent: true })); e.position.set(0, -H / 2 - .16, .01); g.add(e)
  g.userData.livre = b; return g }

// les livres, accessibles de partout (le carnet, l'essentiel)
let SG = null
// les pochettes qui manquent : cherchées une fois (Open Library, puis Apple Livres), puis gardées sur le téléphone
const Q_COUV = { 's-joly': ['Introduction à l’analyse de l’image Joly', 'Martine Joly analyse de l’image'], 's-shore': ['Leçon de photographie Stephen Shore', 'The Nature of Photographs Stephen Shore'], 's-barthes': ['L’obvie et l’obtus Barthes', 'Roland Barthes Image Music Text'] }
const COUV = (() => { try { return JSON.parse(localStorage.getItem('nj-couv') || '{}') } catch (e) { return {} } })()
for (const b of SEED_LIVRES) if (!b.cover && COUV[b.id]) b.cover = COUV[b.id]
const RE_COUV = { 's-joly': /analyse de l.image/i, 's-shore': /photograph/i, 's-barthes': /obvie|image/i }
async function chercheCouv(q, re) {
  try { const j = await (await fetch('https://openlibrary.org/search.json?limit=6&fields=title,cover_i&q=' + encodeURIComponent(q))).json(); const d = (j.docs || []).find(x => x.cover_i && re.test(x.title || '')); if (d) return `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg` } catch (e) { }
  try { const j = await (await fetch('https://itunes.apple.com/search?media=ebook&country=fr&limit=4&term=' + encodeURIComponent(q))).json(); const d = (j.results || []).find(x => x.artworkUrl100 && re.test(x.trackName || '')); if (d) return d.artworkUrl100.replace('100x100bb', '600x600bb') } catch (e) { }
  return '' }
;(async () => { if (window.__NJ_VERIF) return; let neuf = false
  for (const b of SEED_LIVRES) { if (b.cover || !Q_COUV[b.id]) continue
    for (const q of Q_COUV[b.id]) { const u = await chercheCouv(q, RE_COUV[b.id]); if (u) { b.cover = COUV[b.id] = u; neuf = true; break } } }
  if (neuf) { try { localStorage.setItem('nj-couv', JSON.stringify(COUV)) } catch (e) { } SG = null } })()
CTX.mesLivres = (qui = CTX.WHO) => { SG = SG || systemeLivres(CTX, SEED_LIVRES.map(b => ({ ...b, seed: true, note: b.note || '', passage: '', at: 0 })), null); SG.recharger().then(() => SG.liste(qui)) }
CTX.poserLivre = () => { SG = SG || systemeLivres(CTX, SEED_LIVRES.map(b => ({ ...b, seed: true, note: b.note || '', passage: '', at: 0 })), null); SG.poser() }
// ======================= NOS CHAMBRES =======================
enregistrer('chambres', ctx => {
  const g = scene(false); g.background = new T.Color('#0c0a12')
  // deux chambres côte à côte, la mienne à gauche (Paris), la tienne à droite (Tokyo)
  piece(g, { x0: -8, x1: -.1, z0: -3.6, z1: 3.4, h: 3.8, sol: std('#fff', { map: rep(bois('#b08a5e', '#987048', 10), 3, 3), roughness: .6 }), murs: '#efe6dc', droite: false })
  piece(g, { x0: .1, x1: 8, z0: -3.6, z1: 3.4, h: 3.8, sol: std('#fff', { map: rep(tatami(), 3, 2), roughness: .9 }), murs: '#e2e6e4', gauche: false })
  box(g, .2, 2.8, 4.6, std('#d8d0c4'), 0, 1.4, -1.3); box(g, .2, .7, 1.2, std('#d8d0c4'), 0, 2.45, 1.6); box(g, .2, 2.8, .8, std('#d8d0c4'), 0, 1.4, 3.0)
  // chez Lina : lit, bureau, affiches, et les livres qui flottent
  lit(g, -6, -2.3, 0, '#f2efe8', '#e8a8a0'); tapis(g, -4.6, .4, 2.4, 1.6, '#e8b923', '#f2efe8'); lampe(g, -7.4, -3.1, .6)
  fenetreVille(g, -3.6, 1.6, -3.53, 0, 'Europe/Paris', '#2a1a3a')
  for (let i = 0; i < 3; i++) cadre(g, -7.93, 1.7, -1.6 + i * .8, Math.PI / 2, .5, .7, (c, W, H) => { c.fillStyle = ['#e8283a', '#2a4a7a', '#e8b923'][i]; c.fillRect(0, 0, W, H); c.fillStyle = '#f4f1ea'; c.beginPath(); c.arc(W / 2, H / 2, W / 3, 0, 7); c.fill() })
  const bl = grp(g, -1.4, 0, -3.1); box(bl, 1.3, .05, .6, std('#8a6038'), 0, .75, 0); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(bl, .05, .75, .05, std('#8a6038'), a * .6, .37, b * .25); chaise(g, -1.4, -2.5, Math.PI)
  // chez Evan : futon bas, platine, pochettes, le GR sur le bureau
  const fu = grp(g, 6, 0, -2.4); box(fu, 1.5, .15, 2.1, std('#e8e4dc', { roughness: 1 }), 0, .08, 0); rbox(fu, 1.4, .12, 1.4, .05, std('#2a3a5a', { roughness: 1 }), 0, .2, .3); rbox(fu, .6, .12, .35, .05, std('#f2efe8'), 0, .22, -.75)
  fenetreVille(g, 3.6, 1.6, -3.53, 0, 'Asia/Tokyo', '#3a1a2a')
  for (let i = 0; i < 6; i++) plane(g, .32, .32, tex(64, 64, (c, W, H) => { c.fillStyle = ['#1c1b22', '#e8283a', '#f2efe8', '#e8b923', '#2a4a7a', '#3a5a3a'][i]; c.fillRect(0, 0, W, H); c.fillStyle = '#0004'; c.beginPath(); c.arc(W / 2, H / 2, 18, 0, 7); c.fill() }), 7.93, 1.4 + Math.floor(i / 3) * .4, -1.4 + (i % 3) * .4, -Math.PI / 2)
  const br = grp(g, 1.4, 0, -3.1); box(br, 1.3, .05, .6, std('#3a2a1e'), 0, .72, 0); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(br, .05, .72, .05, std('#3a2a1e'), a * .6, .36, b * .25); rbox(br, .12, .07, .04, .01, std('#151515'), .3, .78, 0); tabouret(g, 1.4, -2.4, '#2a2a2a')
  const pl = grp(g, 7.4, 0, .8); box(pl, .5, .6, .9, std('#6b4226'), 0, .3, 0); box(pl, .4, .06, .36, std('#c8c4bc'), 0, .63, 0); cyl(pl, .14, .14, .01, std('#111'), 0, .67, 0, 24)
  const etE = etagere(g, 4.4, -3.35, 0, 1.4, 1.2, '#3a2a1e', false), etL = etagere(g, -6.2, 2.9, Math.PI, 1.4, 1.2, '#8a6038', false)
  lum(g, '#ffd8a0', 3.5, 8, -4, 2.4, 0); lum(g, '#e8f0ff', 3.5, 8, 4, 2.4, 0)
  plane(g, 1.2, .3, enseigne('リナ · PARIS', '', '#e8283a', '#fff', null, 256, 64), -3.6, 2.5, -3.52, 0, true); plane(g, 1.2, .3, enseigne('エヴァン · TOKYO', '', '#2a4a7a', '#fff', null, 256, 64), 3.6, 2.5, -3.52, 0, true)
  // les livres : ceux de Lina flottent dans sa chambre, ceux d'Evan sont rangés sur son étagère
  const flottants = [], LIV = { lina: [], evan: [] }
  // les livres flottent chacun dans sa chambre, les phrases soulignées aussi ; le livre lu ensemble est sur nos deux tables de nuit
  const touchables = [], phr = [], ombres = [], partage = grp(g)
  const S = systemeLivres(ctx, SEED_LIVRES.map(b => ({ ...b, seed: true, note: b.note || '', passage: '', at: 0 })), ev => { if (ev && ev.pret) return voler(ev.pret); dessiner() })
  function dessiner() {
    for (const m of [...flottants, ...phr, ...ombres]) m.parent && m.parent.remove(m); flottants.length = phr.length = ombres.length = 0; touchables.length = 0
    for (const [w, x0, sens] of [['lina', -6.8, 1], ['evan', 2.6, -1]]) {
      S.livresDe(w).slice(-5).forEach((b, i) => { const P = [[-2.4, 2.15, -1.7], [0, 2.3, -2.0], [2.4, 2.15, -1.7], [-1.3, 1.75, -.1], [1.3, 1.75, -.1]][i], m = grandLivre(g, b, (w === 'lina' ? -4.0 : 4.0) + P[0], P[1], P[2]); m.userData.f = i + (w === 'evan' ? 7 : 0); m.userData.y0 = m.position.y; const om = new T.Mesh(new T.CircleGeometry(.55, 32), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .22, depthWrite: false })); om.rotation.x = -Math.PI / 2; om.position.set(m.position.x, .012, m.position.z); g.add(om); m.userData.ombre = om; ombres.push(om); m.userData.tap = () => S.fiche(b); flottants.push(m); touchables.push(m) })
      S.phrases(w).forEach((p, i) => { const m = papierPhrase(p); m.position.set((w === 'lina' ? -5.6 : 2.4) + (i % 4) * 1.1, 2.3 + (i % 2) * .2, -2.2 + Math.floor(i / 4) * 1.4); m.userData.f = i * 1.7; m.userData.y0 = m.position.y; m.userData.tap = () => S.phrase(p); g.add(m); phr.push(m); touchables.push(m) }) }
    partage.clear(); const e = S.ensemble()
    if (e) for (const [x, z] of [[-7.2, -1.2], [7.1, -1.2]]) { const m = livre(partage, e, x, .55, z, 0); m.rotation.x = -Math.PI / 2; m.userData.tap = () => S.lusEnsemble(); touchables.push(m)
      const r = put(partage, new T.RingGeometry(.22, .27, 40), new T.MeshBasicMaterial({ color: '#ff2a3a', transparent: true, opacity: .7, side: T.DoubleSide, toneMapped: false }), x, .51, z); r.rotation.x = -Math.PI / 2; box(partage, .45, .5, .4, std('#8a6038'), x, .25, z) } }
  // le fil rouge entre nos chambres, par l'ouverture du mur
  const fil = new T.CatmullRomCurve3([new T.Vector3(-5.5, 2.1, 0), new T.Vector3(-2, 2.2, 1.4), new T.Vector3(0, 2.1, 1.6), new T.Vector3(2, 2.2, 1.4), new T.Vector3(5.5, 2.1, 0)])
  put(g, new T.TubeGeometry(fil, 80, .012, 6), new T.MeshBasicMaterial({ color: '#e8283a', toneMapped: false }))
  let vol = null
  function voler(b) { const m = livre(g, b, 0, 0, 0); m.scale.setScalar(.8); vol = { m, t: 0, sens: S.me === 'lina' ? 1 : -1 } }
  dessiner(); S.recharger()

  return { barre: true, nom: ['部屋', 'NOS CHAMBRES', '#9b7fe0', 'M'], scene: g, sol: 'bois', ambiance: 'int',
    zones: [[-7.7, -.35, -2.9, 3.1], [.35, 7.7, -2.9, 3.1], [-.4, .4, 1.05, 2.15]], obst: [[-6.8, -3.4, -5.2, -1.2], [-2.1, -3.4, -.7, -2.2], [5.2, -3.5, 6.8, -1.3], [.7, -3.4, 2.1, -2.1], [7.1, .3, 7.7, 1.3], [3.6, -3.6, 5.2, -3], [-7, 2.6, -5.4, 3.2]],
    cam: { off: [0, 3.3, 5.6], look: [0, 1.6, -2.4], bornes: [-5, 5, -9, 12] },
    spawns: { debut: { x: -1.4, z: 2.4, a: Math.PI }, etage: { x: -1.4, z: 2.4, a: Math.PI } },
    choses: [
      { x: -4.6, z: -.4, r: 1.6, bar: 1, lab: 'LES LIVRES DE LINA', aide: 'marque-page, souligner, prêter', act: () => S.liste('lina') },
      { x: -2.4, z: 1.2, r: .9, bar: 3, lab: 'POSER UN LIVRE', aide: 'il flottera dans ta chambre', act: () => S.poser() },
      { x: -7.2, z: -.6, r: .9, bar: 4, lab: 'LU ENSEMBLE', aide: 'sur nos deux tables de nuit', act: () => S.lusEnsemble() },
      { x: 4.4, z: -.4, r: 1.6, bar: 2, lab: 'LES LIVRES D’EVAN', aide: 'marque-page, souligner, prêter', act: () => S.liste('evan') },
      { x: -3.6, z: -2.8, r: 1.1, lab: 'LA FENÊTRE', act: () => ctx.dire([`Paris, il est ${ctx.heure('Europe/Paris')}. C’est ma fenêtre.`]) },
      { x: 3.6, z: -2.8, r: 1.1, lab: 'LA FENÊTRE', act: () => ctx.dire([`Tokyo, il est ${ctx.heure('Asia/Tokyo')}. C’est la tienne.`]) },
      { x: -6, z: -.9, r: 1.1, lab: 'LE LIT', act: () => ctx.dire(['Mon lit. Ça sent encore un peu ton parfum, je fais exprès de pas laver la taie.']) },
      { x: 6.9, z: 1.6, r: 1.0, bar: 5, aide: 'notre musique', lab: 'LA PLATINE', act: () => ctx.jukebox() },
      { x: 1.4, z: -1.9, r: 1.0, lab: 'LE BUREAU', act: () => import('./labo.js?v=1797235206').then(m => m.poste('gr')) },
      { x: -2.8, z: 2.6, r: 1.0, bar: 6, aide: 'affiches, photos, objets, meubles', lab: 'DÉCORER', act: () => ctx.carton() },
      { x: -1.4, z: 3.0, r: .8, lab: 'L’ÉTAGE', act: () => ctx.aller('etage', 'chambres', ['家 · 二階', 'LA CHAMBRE']) }],
    touchables, noeuds: [], update(dt, t) { for (const m of flottants) if (m.userData.f != null) { const i = m.userData.f; m.position.y = m.userData.y0 + Math.sin(t * .6 + i) * .14; if (m.userData.ombre) { const k = 1 - (m.position.y - m.userData.y0) * 1.2; m.userData.ombre.scale.setScalar(k); m.userData.ombre.material.opacity = .22 * k } m.rotation.y = Math.sin(t * .3 + i) * .22; m.rotation.x = -.12 + Math.sin(t * .4 + i) * .04 }
      for (const m of phr) { m.position.y = m.userData.y0 + Math.sin(t * .5 + m.userData.f) * .06; m.rotation.y = Math.sin(t * .3 + m.userData.f) * .5 }
      if (vol) { vol.t += dt / 3; const u = vol.sens > 0 ? vol.t : 1 - vol.t; vol.m.position.copy(fil.getPointAt(Math.min(1, Math.max(0, u)))); vol.m.rotation.y += dt * 4; if (vol.t >= 1) { g.remove(vol.m); vol = null; dessiner() } } } }
})

// ======================= LA CHAMBRE NOIRE, EN PIÈCE DU JEU =======================
enregistrer('cn-jeu', ctx => {
  const g = scene(false); g.background = new T.Color('#050203'); g.fog = new T.Fog('#050203', 10, 24)
  piece(g, { x0: -5, x1: 5, z0: -4, z1: 3.6, h: 2.8, sol: std('#1a1414', { roughness: .9 }), murs: '#1c1416' })
  const rouge = new T.HemisphereLight('#ff3a2a', '#1a0404', .55); g.add(rouge)
  const lampeR = put(g, new T.SphereGeometry(.18, 14, 10), em('#ff2a1a', 1.6), 0, 2.5, -3.6); const lr = lum(g, '#ff2a1a', 5, 10, 0, 2.3, -3.2)
  // le plan de travail avec les bacs, l'évier
  box(g, 5, .9, .7, std('#2a2224'), -1.6, .45, -3.5); for (let i = 0; i < 3; i++) { box(g, .7, .08, .5, std(['#e8e4dc', '#c8c4bc', '#a8a49c'][i]), -3.4 + i * .9, .94, -3.5); box(g, .62, .02, .42, std('#3a2a1a', { transparent: true, opacity: .7 }), -3.4 + i * .9, .985, -3.5) }
  box(g, 1.2, .3, .6, std('#9a9aa2', { metalness: .7, roughness: .3 }), .2, .96, -3.5); cyl(g, .02, .02, .5, std('#bbb', { metalness: .8 }), .2, 1.35, -3.75, 6)
  // l'agrandisseur
  const ag = grp(g, 2.4, 0, -3.4); box(ag, .8, .8, .6, std('#2a2224'), 0, .4, 0); box(ag, .6, .04, .5, std('#e8e4dc'), 0, .82, .05); cyl(ag, .04, .04, 1.3, std('#555', { metalness: .7 }), 0, 1.45, -.2, 8); box(ag, .3, .35, .3, std('#1a1a1a'), 0, 1.6, 0); cyl(ag, .08, .1, .2, std('#111'), 0, 1.35, 0, 12)
  // les flacons de chimie, la cuve, le minuteur
  for (let i = 0; i < 6; i++) cyl(g, .07, .07, .3, std(['#7a4a1a', '#2a2a6a', '#5a6a2a'][i % 3], { roughness: .2, transparent: true, opacity: .85 }), -4.6 + i * .18, 1.65, -3.8, 10); box(g, 1.2, .03, .25, std('#3a2a1e'), -4.1, 1.5, -3.85)
  cyl(g, .12, .12, .26, std('#222'), -2.0, 1.03, -3.4, 14); const minu = plane(g, .4, .2, enseigne('03:00', '', '#0a0404', '#ff3a2a', null, 256, 128), -.9, 2.0, -3.94, 0, true)
  // le fil où sèchent les tirages
  const pts = []; for (let i = 0; i <= 20; i++) pts.push(new T.Vector3(-4.9 + i * .49, 2.3 - Math.sin(i / 20 * Math.PI) * .1, -1.2)); g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 30, .006, 4), std('#888')))
  for (let i = 0; i < 7; i++) { const p = plane(g, .32, .42, tex(64, 84, (c, W, H) => { const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#111'); gr.addColorStop(1, '#ddd'); c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, W, H); c.fillStyle = gr; c.fillRect(5, 5, W - 10, H - 18) }), -4 + i * 1.2, 2.0, -1.2, 0); p.material.side = T.DoubleSide }
  // le sas noir, le bureau du GR, le mur des maîtres, le tableau des défis
  for (let i = 0; i < 8; i++) box(g, .18, 2.5, .05, std('#0a0a0a', { roughness: 1 }), -4.85, 1.25, 1.2 + i * .2).rotation.y = (i % 2 ? .2 : -.2)
  const bu = grp(g, 4, 0, 1.4, -Math.PI / 2); box(bu, 1.4, .05, .6, std('#3a2a1e'), 0, .74, 0); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(bu, .05, .74, .05, std('#3a2a1e'), a * .64, .37, b * .25); rbox(bu, .26, .14, .07, .02, std('#151515'), 0, .84, 0); lum(g, '#ffd8a0', 1.2, 2, 3.8, 1.2, 1.4)
  for (let i = 0; i < 8; i++) cadre(g, 4.93, 1.5 + Math.floor(i / 4) * .55, -2.6 + (i % 4) * .55, -Math.PI / 2, .4, .45, (c, W, H) => { c.fillStyle = '#111'; c.fillRect(0, 0, W, H); c.fillStyle = '#888'; c.beginPath(); c.arc(W / 2, H * .45, W * .22, 0, 7); c.fill(); c.fillRect(W * .25, H * .7, W * .5, H * .3) })
  plane(g, 1.2, .8, tex(256, 170, (c, W, H) => { c.fillStyle = '#2a1a14'; c.fillRect(0, 0, W, H); c.fillStyle = '#f4f1ea'; c.font = '700 18px monospace'; c.fillText('課題 · LES DÉFIS', 12, 26); for (let i = 0; i < 5; i++) { c.fillRect(14, 44 + i * 24, 120 + (i * 31) % 90, 3); c.strokeStyle = '#f4f1ea'; c.strokeRect(220, 36 + i * 24, 12, 12) } }), -2.6, 1.6, 3.55, Math.PI)
  const ap = grp(g, -1.4, 0, 1.6); table(ap, 0, 0, 1, .6, '#2a2224', .75); rbox(ap, .24, .14, .1, .02, std('#c8c8c8', { metalness: .6 }), 0, .84, 0); const cel = rbox(g, .1, .16, .05, .02, std('#222'), -1.0, .85, 1.6)
  const uv = grp(g, 1.2, 0, 1.8); box(uv, .7, .4, .5, std('#2a2a3a'), 0, .7, 0); box(uv, .6, .02, .4, em('#7a5aff', .8), 0, .9, 0); table(g, 1.2, 1.8, .9, .6, '#2a2224', .5)
  plane(g, .5, .14, enseigne('暗室', 'LA CHAMBRE NOIRE', '#0a0404', '#ff5a5a', null, 256, 80), 0, 2.75, -3.93, 0, true)
  const go = (k, n, kj) => () => import('./labo.js?v=1797235206').then(m => m.poste(k))
  return { nom: ['暗室', 'LA CHAMBRE NOIRE', '#c8201c', 'M'], scene: g, sol: 'pierre', ambiance: 'int',
    zones: [[-4.6, 4.6, -2.9, 3.2]], obst: [[-.95, 1.25, .55, 1.95], [.7, 1.45, 1.7, 2.15], [3.65, .7, 4.35, 2.1], [-4.95, 1.1, -4.7, 2.8]],
    cam: { off: [0, 5, 6], look: [0, 1, -1.4], bornes: [-2, 2, -9, 12] },
    spawns: { debut: { x: 0, z: 2.8, a: Math.PI }, porte: { x: 0, z: 2.8, a: Math.PI } },
    choses: [
      { x: -2.6, z: -2.7, r: 1.1, bar: 3, lab: 'LA CUVE', act: go('cuve', 'LA CUVE', '現像'), aide: 'développer le film' },
      { x: .2, z: -2.7, r: 1.0, bar: 15, lab: 'L’ÉVIER', act: go('evier', 'L’ÉVIER', '水洗'), aide: 'laver, sécher' },
      { x: 2.4, z: -2.6, r: 1.1, bar: 5, lab: 'L’AGRANDISSEUR', act: go('agrandisseur', 'L’AGRANDISSEUR', '引伸'), aide: 'tirer sur papier' },
      { x: -4.1, z: -2.9, r: 1.0, bar: 4, lab: 'LA CHIMIE', act: go('chimie', 'LA CHIMIE', '薬品'), aide: 'peser, mélanger les bains' },
      { x: -.9, z: -2.9, r: .9, bar: 8, lab: 'LE MINUTEUR', act: go('minuteur', 'LE MINUTEUR', 'タイマー'), aide: 'pour ton vrai labo' },
      { x: 0, z: -2.6, r: .6, bar: 14, lab: 'LA LAMPE', act: go('lampe', 'LA LAMPE', '安全光'), aide: 'le test du voile' },
      { x: 0, z: -1.2, r: 1.3, bar: 6, lab: 'LE FIL', act: go('fil', 'LE FIL', '乾燥'), aide: 'tirages, planche-contact' },
      { x: -4.2, z: 1.9, r: 1.0, bar: 2, lab: 'LE NOIR', act: go('sas', 'LE NOIR', '暗闇'), aide: 'charger la spirale dans le noir' },
      { x: 3.4, z: 1.4, r: 1.0, bar: 10, lab: 'LE GR II', act: go('gr', 'LE GR II', 'リコー'), aide: 'tes photos, le simulateur' },
      { x: 4.2, z: -1.8, r: 1.0, bar: 12, lab: 'LE MUR', act: go('maitres', 'LE MUR', '師'), aide: 'les photographes' },
      { x: -2.6, z: 2.8, r: 1.0, bar: 11, lab: 'LES DÉFIS', act: go('defis', 'LES DÉFIS', '課題'), aide: 'missions, défi du jour' },
      { x: -1.4, z: .9, r: .9, bar: 1, lab: 'L’APPAREIL', act: go('appareil', 'L’APPAREIL', 'カメラ'), aide: 'la pellicule à deux' },
      { x: -.8, z: 1.0, r: .6, bar: 13, lab: 'LA CELLULE', act: go('cellule', 'LA CELLULE', '露出'), aide: 'mesurer la lumière' },
      { x: 1.2, z: 1.1, r: .9, bar: 7, lab: 'LA LUMIÈRE', act: go('lumiere', 'LA LUMIÈRE', '光'), aide: 'couleur, cyanotype, virages' },
      { x: 2.6, z: 2.8, r: .9, bar: 9, lab: 'LE CAHIER', act: go('cahier', 'LE CAHIER', 'ノート'), aide: 'tout le cours' },
      { x: 1.6, z: 3.0, r: .7, lab: 'CONSTRUIRE', act: () => ctx.carton() },
      { x: 0, z: 3.2, r: .8, lab: 'SORTIR', act: () => { ctx.sfx.porte(); ctx.aller('maison', 'porte-rouge') } }],
    barre: true, env: .06, soleil: '#ff2a1a', soleilI: .25,
    noeuds: [], update(dt, t) { lr.intensity = 5 + Math.sin(t * 2) * .3 } }
})
