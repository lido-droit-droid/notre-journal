// Bâtir la maison du jeu : on pose ses meubles (fabriqués au magasin ou dans le jeu) dans le salon,
// la chambre, nos chambres et sur le toit. La maison est la même pour nous deux.
import * as T from 'three'
import { ctx, chaqueImage, ALLER } from './moteur.js?v=1797619980'
import { panneau, fermer } from './panneaux.js?v=1797619980'

const PIECES = ['maison', 'etage', 'toit', 'chambres', 'cn-jeu']
const $ = s => document.querySelector(s)
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
let OBJ = [], FAB = null, CAT = null, porte = null, rendus = new Map()
const lire = () => { try { return JSON.parse(localStorage.getItem('nj-jeu-maison') || '[]') } catch (e) { return [] } }
OBJ = lire()
async function ecrire() { try { localStorage.setItem('nj-jeu-maison', JSON.stringify(OBJ)) } catch (e) { } const db = await ctx.base(); if (db) db.collection('reglages').doc('jeu-maison').set({ objets: OBJ, at: Date.now(), by: ctx.WHO }).catch(() => { }) }
;(async () => { const db = await ctx.basePrete(); if (!db) return; db.collection('reglages').onSnapshot(s => { const d = s.docs.find(x => x.id === 'jeu-maison'); if (!d) return; const v = d.data(); if (!v.objets || porte) return; OBJ = v.objets; try { localStorage.setItem('nj-jeu-maison', JSON.stringify(OBJ)) } catch (e) { } dessiner() }, () => { }) })()

async function fab() { if (!FAB) FAB = await import('../fabrique.js?v=2'); return FAB }
// une affiche, une pochette, une photo : un cadre au mur avec l'image
const TL = new T.TextureLoader(); TL.setCrossOrigin('anonymous')
async function affiche(src) { const g = new T.Group(); let url = src.img
  if (!url && src.photo) { const P = await ctx.lesPhotos(); const p = P.find(x => x.id === src.photo); if (p) url = await ctx.imageEntiere(p, false) }
  const tx = await new Promise(r => TL.load(url, r, undefined, () => r(null))); if (!tx) return g; tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8
  const w = src.w || .7, h = w * (tx.image.height / tx.image.width), cadre = src.cadre !== false
  if (cadre) { const f = new T.Mesh(new T.BoxGeometry(w + .06, h + .06, .03), new T.MeshStandardMaterial({ color: src.couleur || '#1a1a1a', roughness: .5 })); f.position.z = .015; g.add(f) }
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, toneMapped: false })); m.position.z = cadre ? .032 : .005; g.add(m); return g }
// de petits objets pour décorer
const DECO = {
  plante: ['Une plante', '植物', () => { const g = new T.Group(); const pot = new T.Mesh(new T.CylinderGeometry(.16, .12, .3, 16), new T.MeshStandardMaterial({ color: '#c8643a', roughness: .8 })); pot.position.y = .15; g.add(pot); for (let i = 0; i < 9; i++) { const f = new T.Mesh(new T.SphereGeometry(.12, 8, 6), new T.MeshStandardMaterial({ color: ['#3f7a3a', '#4f8f45', '#2e6430'][i % 3], roughness: .7 })); f.scale.set(1, .5, .45); f.position.set(Math.sin(i * 2.3) * .14, .4 + i * .05, Math.cos(i * 2.3) * .14); f.rotation.z = Math.sin(i) * .8; g.add(f) } return g }],
  bougies: ['Des bougies', '蝋燭', () => { const g = new T.Group(); [[0, .18], [.12, .12], [-.1, .1]].forEach(([x, h], i) => { const c = new T.Mesh(new T.CylinderGeometry(.04, .04, h, 12), new T.MeshStandardMaterial({ color: '#f4ecdc' })); c.position.set(x, h / 2, i * .05); g.add(c); const fl = new T.Mesh(new T.SphereGeometry(.018, 8, 6), new T.MeshBasicMaterial({ color: '#ffb54a', toneMapped: false })); fl.scale.y = 1.8; fl.position.set(x, h + .03, i * .05); g.add(fl) }); const l = new T.PointLight('#ffb070', .8, 3); l.position.y = .4; g.add(l); return g }],
  guirlande: ['Une guirlande lumineuse', '電飾', () => { const g = new T.Group(); for (let i = 0; i < 14; i++) { const b = new T.Mesh(new T.SphereGeometry(.03, 8, 6), new T.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false })); b.position.set(-1.3 + i * .2, 2.3 - Math.sin(i / 13 * Math.PI) * .25, 0); g.add(b) } const fil = new T.Mesh(new T.BoxGeometry(2.7, .006, .006), new T.MeshBasicMaterial({ color: '#333' })); fil.position.y = 2.2; g.add(fil); return g }],
  vinyles: ['Une pile de vinyles', 'レコード', () => { const g = new T.Group(); for (let i = 0; i < 6; i++) { const v = new T.Mesh(new T.BoxGeometry(.32, .012, .32), new T.MeshStandardMaterial({ color: ['#e8283a', '#1a1a1a', '#e9d9b0', '#2a4a8a', '#1a1a1a', '#f0f0f0'][i] })); v.position.set(Math.sin(i) * .02, .006 + i * .013, 0); v.rotation.y = Math.sin(i * 3) * .15; g.add(v) } return g }],
  lampe: ['Une lampe', '灯', () => { const g = new T.Group(); const p = new T.Mesh(new T.CylinderGeometry(.015, .015, 1.4, 8), new T.MeshStandardMaterial({ color: '#222', metalness: .6 })); p.position.y = .7; g.add(p); const a = new T.Mesh(new T.CylinderGeometry(.14, .22, .25, 20, 1, true), new T.MeshStandardMaterial({ color: '#f1e6cf', side: T.DoubleSide, emissive: '#ffcf8a', emissiveIntensity: .5 })); a.position.y = 1.45; g.add(a); const l = new T.PointLight('#ffd9a8', 1.2, 5); l.position.y = 1.4; g.add(l); return g }],
  tapis: ['Un tapis', '絨毯', () => { const m = new T.Mesh(new T.BoxGeometry(1.6, .01, 1.1), new T.MeshStandardMaterial({ color: '#b8424a', roughness: 1 })); m.position.y = .005; return m }],
  neon: ['Un néon 赤い糸', 'ネオン', () => { const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d'); x.font = 'bold 110px sans-serif'; x.textAlign = 'center'; x.shadowColor = '#ff2a3a'; x.shadowBlur = 30; x.fillStyle = '#ff6a72'; x.fillText('赤い糸', 256, 118); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(1.1, .34), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); m.position.z = .01; const g = new T.Group(); g.add(m); return g }, true],
  horloge: ['Deux horloges, Paris et Tokyo', '時計', () => { const g = new T.Group(); [-.25, .25].forEach((x, i) => { const f = new T.Mesh(new T.CylinderGeometry(.18, .18, .03, 32), new T.MeshStandardMaterial({ color: '#f4f1ea' })); f.rotation.x = Math.PI / 2; f.position.set(x, 0, .015); g.add(f); const h = new T.Mesh(new T.BoxGeometry(.015, .12, .01), new T.MeshBasicMaterial({ color: '#111' })); h.position.set(x, .05, .035); h.rotation.z = -(new Date().getHours() + (i ? 8 : 0)) / 12 * Math.PI * 2; g.add(h) }); return g }, true]
}
async function modele(o) { if (o.src.img || o.src.photo) return affiche(o.src); if (o.src.deco && DECO[o.src.deco]) return DECO[o.src.deco][2]()
  if (o.src.fab) { const F = await fab(); return F.build(T, o.src.fab) }
  if (!CAT) CAT = await import('../catalogue.js'); const x = o.src.ph ? await CAT.charger(T, o.src.ph, { mobile: true }) : o.src.url ? await CAT.chargerURL(T, o.src.url, { mobile: true }) : new T.Group(); if (o.src.col) teinte(x, o.src.col); return x }
function teinte(o, col) { o.traverse(m => { if (!m.isMesh || !m.material) return; const f = x => { const n = x.clone(); n.map = null; n.color = new T.Color(col); n.roughness = col === '#c9a86a' ? .3 : .5; if (col === '#c9a86a') n.metalness = .85; return n }; m.material = Array.isArray(m.material) ? m.material.map(f) : f(m.material) }) }

// dessiner les meubles du lieu où on est, et les compter comme obstacles
async function dessiner() { const L = ctx.L; if (!L || !PIECES.includes(L.id)) return; if (!L._obst0) L._obst0 = [...(L.obst || [])]
  const ici = OBJ.filter(o => o.piece === L.id), ids = new Set(ici.map(o => o.id))
  for (const [id, m] of rendus) if (!ids.has(id) || m.parent !== L.scene) { if (!(porte && porte.id === id)) { m.parent && m.parent.remove(m); rendus.delete(id) } }
  for (const o of ici) { let m = rendus.get(o.id); if (!m) { m = new T.Group(); rendus.set(o.id, m); L.scene.add(m); modele(o).then(x => { m.add(x); obstacles() }).catch(() => { }) } if (!(porte && porte.id === o.id)) { m.position.set(o.x, o.y || 0, o.z); m.rotation.y = o.ry || 0 } }
  obstacles() }
function obstacles() { const L = ctx.L; if (!L || !L._obst0) return; const b = new T.Box3(); L.obst = [...L._obst0]; for (const o of OBJ) { if (o.piece !== L.id || o.mur || (porte && porte.id === o.id)) continue; const m = rendus.get(o.id); if (!m || !m.children.length) continue; b.setFromObject(m); if (b.isEmpty() || b.max.y < .15) continue; L.obst.push([b.min.x + .05, b.min.z + .05, b.max.x - .05, b.max.z - .05]) } }
ALLER.push(() => { for (const [, m] of rendus) m.parent && m.parent.remove(m); rendus.clear(); porte = null; barre(false); setTimeout(dessiner, 50) })

// porter un meuble devant soi, le tourner, le poser
const B = document.createElement('div'); B.id = 'batir'; B.innerHTML = `<button type="button" data-k="g" class="sol">↺</button><button type="button" data-k="d" class="sol">↻</button><button type="button" data-k="h" class="mur">▲</button><button type="button" data-k="b" class="mur">▼</button><button type="button" data-k="ok">POSER</button><button type="button" data-k="non">ANNULER</button>`; document.body.appendChild(B)
const barre = on => { B.classList.toggle('on', on); B.classList.toggle('au-mur', !!(on && porte && porte.mur)) }
function porter(o) { porte = o; let m = rendus.get(o.id); if (!m) { m = new T.Group(); rendus.set(o.id, m); ctx.L.scene.add(m); modele(o).then(x => m.add(x)) } barre(true); obstacles(); ctx.banniere('建 · ' + (o.mur ? 'DÉCORER' : 'CONSTRUIRE'), o.mur ? 'Tourne-toi vers un mur, règle la hauteur, puis pose' : 'Marche pour le placer, puis pose-le', 'ok') }
B.onclick = e => { const k = e.target.dataset && e.target.dataset.k; if (!k || !porte) return; ctx.sfx.clic(); const m = rendus.get(porte.id)
  if (k === 'h') porte.y = Math.min(2.5, (porte.y || 1.5) + .1); if (k === 'b') porte.y = Math.max(.3, (porte.y || 1.5) - .1)
  if (k === 'g') porte.ry = (porte.ry || 0) + Math.PI / 8; if (k === 'd') porte.ry = (porte.ry || 0) - Math.PI / 8
  if (k === 'ok') { porte.x = +m.position.x.toFixed(2); porte.z = +m.position.z.toFixed(2); if (porte.mur) { porte.y = +m.position.y.toFixed(2); porte.ry = +m.rotation.y.toFixed(3) } porte.piece = ctx.L.id; if (!OBJ.includes(porte)) OBJ.push(porte); porte = null; barre(false); ctx.sfx.ok(); ecrire(); obstacles(); ctx.action('construire') }
  if (k === 'non') { const nouveau = !OBJ.includes(porte); if (nouveau) { m.parent && m.parent.remove(m); rendus.delete(porte.id) } porte = null; barre(false); dessiner() } }
const RC = new T.Raycaster(); RC.camera = ctx.cam
chaqueImage(() => { if (!porte) return; const m = rendus.get(porte.id); if (!m) return; const p = ctx.pos, c = ctx.cam.position, a = Math.atan2(p.x - c.x, p.z - c.z);
  if (porte.mur) { const d = new T.Vector3(Math.sin(a), 0, Math.cos(a)); RC.set(new T.Vector3(p.x + d.x * .5, porte.y || 1.5, p.z + d.z * .5), d); RC.far = 8
    const h = RC.intersectObjects(ctx.L.scene.children, true).find(x => { if (!x.face || !x.object.visible || x.object.isSprite) return false; let o = x.object; while (o) { if (o === m) return false; o = o.parent } return Math.abs(x.face.normal.clone().transformDirection(x.object.matrixWorld).y) < .3 })
    if (h) { const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); n.y = 0; n.normalize(); m.position.set(h.point.x + n.x * .01, porte.y || 1.5, h.point.z + n.z * .01); m.rotation.y = Math.atan2(n.x, n.z) } else { m.position.set(p.x + d.x * 2, porte.y || 1.5, p.z + d.z * 2); m.rotation.y = a + Math.PI }
    return } m.position.set(p.x + Math.sin(a) * 2.4, 0, p.z + Math.cos(a) * 2.4); m.rotation.y = a + Math.PI + (porte.ry || 0) })

// le carton : nos achats du magasin, l'établi, et ce qui est déjà posé
export function carton(onglet) { const L = ctx.L; if (!L || !PIECES.includes(L.id)) return ctx.dire(['On ne construit que dans la maison.'])
  const P0 = panneau('建 · CONSTRUIRE ICI', [['deco', 'DÉCORER'], ['achats', 'NOS ACHATS'], ['etabli', 'FABRIQUER'], ['piece', 'DANS LA PIÈCE']], async (k, C) => {
    if (k === 'deco') { const nouveau = (nom, src, mur) => { fermer(); porter({ id: 'o' + Date.now().toString(36), nom, src, ry: 0, y: mur ? 1.5 : 0, mur: !!mur, by: ctx.WHO }) }
      const vue = async (q) => { if (!q) { C.innerHTML = `<p class="aide">Des affiches et des pochettes au mur, nos photos encadrées, et des objets. Tout se déplace ou se range ensuite dans « dans la pièce ».</p><div class="tuiles">${[['films', '映画', 'NOS AFFICHES DE FILMS'], ['musique', '音楽', 'NOS POCHETTES'], ['photos', '写真', 'NOS PHOTOS'], ['objets', '物', 'DES OBJETS']].map(([t, kj, n]) => `<button type="button" data-q="${t}"><small>${kj}</small>${n}</button>`).join('')}</div>`; return C.querySelectorAll('[data-q]').forEach(b => b.onclick = () => vue(b.dataset.q)) }
        const retour = '<button type="button" class="gros sec" data-r>← DÉCORER</button>'; C.innerHTML = '<p class="aide">Je cherche…</p>'; let l = []
        if (q === 'films') l = ((await ctx.donnees('films')) || []).filter(f => f && f.poster).map(f => ({ nom: 'L’affiche de ' + f.title, img: 'https://image.tmdb.org/t/p/w780' + f.poster, vu: 'https://image.tmdb.org/t/p/w185' + f.poster, src: { img: 'https://image.tmdb.org/t/p/w780' + f.poster, w: .7 } }))
        if (q === 'musique') { const vu = new Set(); l = ((await ctx.nosSons()) || []).filter(t => t.art && !vu.has(t.art) && vu.add(t.art)).map(t => ({ nom: 'La pochette de ' + (t.album || t.title), vu: t.art, src: { img: String(t.art).replace(/\/\d+x\d+bb\./, '/600x600bb.'), w: .5 } })) }
        if (q === 'photos') l = ((await ctx.lesPhotos()) || []).slice(0, 60).map(p => ({ nom: 'Une photo encadrée', vu: p.thumb || p.th || p.img, src: { photo: p.id, w: .6, couleur: '#f4f1ea' } }))
        if (q === 'objets') { C.innerHTML = `<div class="sons">${Object.entries(DECO).map(([t, [n, kj, , mur]]) => `<button type="button" data-o="${t}"><b>${kj} · ${n}</b><small>${mur ? 'au mur' : 'à poser'}</small></button>`).join('')}</div>` + retour; C.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { const [n, , , mur] = DECO[b.dataset.o]; nouveau(n, { deco: b.dataset.o }, mur) }); return C.querySelector('[data-r]').onclick = () => vue() }
        C.innerHTML = (l.length ? `<div class="films">${l.map((x, i) => `<button type="button" class="film" data-i="${i}"><span class="aff" style="background-image:url('${esc(x.vu)}')"></span></button>`).join('')}</div>` : '<p class="aide">Rien pour l’instant.</p>') + retour
        C.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const x = l[+b.dataset.i]; nouveau(x.nom, x.src, true) }); C.querySelector('[data-r]').onclick = () => vue() }
      vue() }
    if (k === 'achats') { const a = (await ctx.donnees('cuisine_objets') || []).filter(d => d && !d.hidden && (d.fab || d.ph || d.url))
      C.innerHTML = a.length ? `<p class="aide">Tout ce qu’on a acheté ou fabriqué au magasin. On peut en poser autant qu’on veut, dans toutes les pièces.</p><div class="sons">${a.map((d, i) => `<button type="button" data-i="${i}"><b>${esc(d.nom || 'Un meuble')}</b><small>${d.fab ? 'fabriqué à l’établi' : 'du magasin'}</small></button>`).join('')}</div>` : '<p class="aide">Rien acheté pour l’instant. Le magasin est à côté de la maison, ou fabrique directement dans l’onglet d’à côté.</p>'
      C.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const d = a[+b.dataset.i]; fermer(); porter({ id: 'o' + Date.now().toString(36), nom: d.nom || 'Un meuble', src: { ...(d.fab ? { fab: d.fab } : d.ph ? { ph: d.ph } : { url: d.url }), ...(d.col ? { col: d.col } : {}) }, ry: 0, by: ctx.WHO }) }) }
    if (k === 'etabli') { const F = await fab(); let s = null
      const types = () => { C.innerHTML = `<p class="aide">Choisis ce que tu veux fabriquer, règle-le au centimètre, et pose-le.</p><div class="tuiles">${Object.entries(F.TYPES).map(([t, [n, kj]]) => `<button type="button" data-t="${t}"><small>${kj}</small>${n}</button>`).join('')}</div>`
        C.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { s = F.defaut(b.dataset.t); regle() }) }
      const regle = () => { C.innerHTML = `<button type="button" class="gros" data-p>POSER ${esc(F.TYPES[s.t][0].toUpperCase())}</button><div class="reg"></div><button type="button" class="gros sec" data-r>← AUTRE CHOSE</button>`; F.reglages(s, () => { }, C.querySelector('.reg'))
        C.querySelector('[data-p]').onclick = () => { fermer(); porter({ id: 'o' + Date.now().toString(36), nom: F.nomFab(s), src: { fab: { ...s } }, ry: 0, by: ctx.WHO }) }; C.querySelector('[data-r]').onclick = types }
      types() }
    if (k === 'piece') { const ici = OBJ.filter(o => o.piece === L.id)
      C.innerHTML = ici.length ? `<div class="sons">${ici.map((o, i) => `<div class="ligne" style="display:flex;gap:6px;align-items:center"><span style="flex:1"><b>${esc(o.nom)}</b><small>posé par ${o.by === 'lina' ? 'Lina' : 'Evan'}</small></span><button type="button" class="mot" data-d="${i}">DÉPLACER</button><button type="button" class="mot" data-x="${i}">RANGER</button></div>`).join('')}</div>` : '<p class="aide">Rien de posé ici pour l’instant.</p>'
      C.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { fermer(); porter(ici[+b.dataset.d]) })
      C.querySelectorAll('[data-x]').forEach(b => b.onclick = () => { const o = ici[+b.dataset.x]; OBJ = OBJ.filter(x => x !== o); ecrire(); dessiner(); carton() }) }
  }); if (onglet && P0 && P0.va) P0.va(onglet) }
Object.assign(ctx, { carton, PIECES_BATIR: PIECES })
