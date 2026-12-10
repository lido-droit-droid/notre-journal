// Bâtir la maison du jeu : on pose ses meubles (fabriqués au magasin ou dans le jeu) dans le salon,
// la chambre, nos chambres et sur le toit. La maison est la même pour nous deux.
import * as T from 'three'
import { ctx, chaqueImage, ALLER } from './moteur.js?v=1796938420'
import { panneau, fermer } from './panneaux.js?v=1796938420'

const PIECES = ['maison', 'etage', 'toit', 'chambres', 'cn-jeu']
const $ = s => document.querySelector(s)
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
let OBJ = [], FAB = null, CAT = null, porte = null, rendus = new Map()
const lire = () => { try { return JSON.parse(localStorage.getItem('nj-jeu-maison') || '[]') } catch (e) { return [] } }
OBJ = lire()
async function ecrire() { try { localStorage.setItem('nj-jeu-maison', JSON.stringify(OBJ)) } catch (e) { } const db = await ctx.base(); if (db) db.collection('reglages').doc('jeu-maison').set({ objets: OBJ, at: Date.now(), by: ctx.WHO }).catch(() => { }) }
;(async () => { const db = await ctx.base(); if (!db) return; db.collection('reglages').onSnapshot(s => { const d = s.docs.find(x => x.id === 'jeu-maison'); if (!d) return; const v = d.data(); if (!v.objets || porte) return; OBJ = v.objets; try { localStorage.setItem('nj-jeu-maison', JSON.stringify(OBJ)) } catch (e) { } dessiner() }, () => { }) })()

async function fab() { if (!FAB) FAB = await import('../fabrique.js?v=2'); return FAB }
async function modele(o) { if (o.src.fab) { const F = await fab(); return F.build(T, o.src.fab) }
  if (!CAT) CAT = await import('../catalogue.js'); if (o.src.ph) return CAT.charger(T, o.src.ph, { mobile: true }); if (o.src.url) return CAT.chargerURL(T, o.src.url, { mobile: true }); return new T.Group() }

// dessiner les meubles du lieu où on est, et les compter comme obstacles
async function dessiner() { const L = ctx.L; if (!L || !PIECES.includes(L.id)) return; if (!L._obst0) L._obst0 = [...(L.obst || [])]
  const ici = OBJ.filter(o => o.piece === L.id), ids = new Set(ici.map(o => o.id))
  for (const [id, m] of rendus) if (!ids.has(id) || m.parent !== L.scene) { if (!(porte && porte.id === id)) { m.parent && m.parent.remove(m); rendus.delete(id) } }
  for (const o of ici) { let m = rendus.get(o.id); if (!m) { m = new T.Group(); rendus.set(o.id, m); L.scene.add(m); modele(o).then(x => { m.add(x); obstacles() }).catch(() => { }) } if (!(porte && porte.id === o.id)) { m.position.set(o.x, o.y || 0, o.z); m.rotation.y = o.ry || 0 } }
  obstacles() }
function obstacles() { const L = ctx.L; if (!L || !L._obst0) return; const b = new T.Box3(); L.obst = [...L._obst0]; for (const o of OBJ) { if (o.piece !== L.id || (porte && porte.id === o.id)) continue; const m = rendus.get(o.id); if (!m || !m.children.length) continue; b.setFromObject(m); if (b.isEmpty() || b.max.y < .15) continue; L.obst.push([b.min.x + .05, b.min.z + .05, b.max.x - .05, b.max.z - .05]) } }
ALLER.push(() => { for (const [, m] of rendus) m.parent && m.parent.remove(m); rendus.clear(); porte = null; barre(false); setTimeout(dessiner, 50) })

// porter un meuble devant soi, le tourner, le poser
const B = document.createElement('div'); B.id = 'batir'; B.innerHTML = `<button type="button" data-k="g">↺</button><button type="button" data-k="d">↻</button><button type="button" data-k="ok">POSER</button><button type="button" data-k="non">ANNULER</button>`; document.body.appendChild(B)
const barre = on => B.classList.toggle('on', on)
function porter(o) { porte = o; let m = rendus.get(o.id); if (!m) { m = new T.Group(); rendus.set(o.id, m); ctx.L.scene.add(m); modele(o).then(x => m.add(x)) } barre(true); obstacles(); ctx.banniere('建 · CONSTRUIRE', 'Marche pour le placer, puis pose-le', 'ok') }
B.onclick = e => { const k = e.target.dataset && e.target.dataset.k; if (!k || !porte) return; ctx.sfx.clic(); const m = rendus.get(porte.id)
  if (k === 'g') porte.ry = (porte.ry || 0) + Math.PI / 8; if (k === 'd') porte.ry = (porte.ry || 0) - Math.PI / 8
  if (k === 'ok') { porte.x = +m.position.x.toFixed(2); porte.z = +m.position.z.toFixed(2); porte.piece = ctx.L.id; if (!OBJ.includes(porte)) OBJ.push(porte); porte = null; barre(false); ctx.sfx.ok(); ecrire(); obstacles(); ctx.action('construire') }
  if (k === 'non') { const nouveau = !OBJ.includes(porte); if (nouveau) { m.parent && m.parent.remove(m); rendus.delete(porte.id) } porte = null; barre(false); dessiner() } }
chaqueImage(() => { if (!porte) return; const m = rendus.get(porte.id); if (!m) return; const p = ctx.pos, c = ctx.cam.position, a = Math.atan2(p.x - c.x, p.z - c.z); m.position.set(p.x + Math.sin(a) * 2.4, 0, p.z + Math.cos(a) * 2.4); m.rotation.y = a + Math.PI + (porte.ry || 0) })

// le carton : nos achats du magasin, l'établi, et ce qui est déjà posé
export function carton() { const L = ctx.L; if (!L || !PIECES.includes(L.id)) return ctx.dire(['On ne construit que dans la maison.'])
  panneau('建 · CONSTRUIRE ICI', [['achats', 'NOS ACHATS'], ['etabli', 'FABRIQUER'], ['piece', 'DANS LA PIÈCE']], async (k, C) => {
    if (k === 'achats') { const a = (await ctx.donnees('cuisine_objets') || []).filter(d => d && !d.hidden && (d.fab || d.ph || d.url))
      C.innerHTML = a.length ? `<p class="aide">Tout ce qu’on a acheté ou fabriqué au magasin. On peut en poser autant qu’on veut, dans toutes les pièces.</p><div class="sons">${a.map((d, i) => `<button type="button" data-i="${i}"><b>${esc(d.nom || 'Un meuble')}</b><small>${d.fab ? 'fabriqué à l’établi' : 'du magasin'}</small></button>`).join('')}</div>` : '<p class="aide">Rien acheté pour l’instant. Le magasin est à côté de la maison, ou fabrique directement dans l’onglet d’à côté.</p>'
      C.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const d = a[+b.dataset.i]; fermer(); porter({ id: 'o' + Date.now().toString(36), nom: d.nom || 'Un meuble', src: d.fab ? { fab: d.fab } : d.ph ? { ph: d.ph } : { url: d.url }, ry: 0, by: ctx.WHO }) }) }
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
  }) }
Object.assign(ctx, { carton, PIECES_BATIR: PIECES })
