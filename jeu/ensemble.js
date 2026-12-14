// Ensemble dans la ville : on voit où est l'autre, on peut le rejoindre, et se parler en bulles.
import * as T from 'three'
import { ctx, chaqueImage, ALLER } from './moteur.js?v=1797237329'

const $ = s => document.querySelector(s)
const MOI = ctx.WHO, LUI = MOI === 'lina' ? 'evan' : 'lina', NOM = { lina: 'LINA', evan: 'EVAN' }
const NOMS_LIEUX = { gare: 'à la gare', train: 'dans le train', rue: 'dans notre rue', maison: 'à la maison', etage: 'dans la chambre', toit: 'sur le toit', jardin: 'au jardin', arcade: 'à la salle d’arcade', lieu: 'au lieu d’Evan', chambres: 'dans nos chambres', ruelle: 'dans la ruelle du kissa', bar: 'au kissa', poste: 'à la poste', 'poste-int': 'à la poste', falaise: 'à la cabine du vent', planetarium: 'au planétarium', 'planetarium-int': 'au planétarium', disquaire: 'chez le disquaire', cinema: 'au cinéma', 'salle-cine': 'au cinéma', garage: 'au garage', route: 'en 4x4', adresses: 'dans la rue de nos adresses', resto: 'dans une de nos adresses', galerie: 'à la galerie', belvedere: 'au belvédère', annee: 'au hall de l’année', sanctuaire: 'au sanctuaire', konbini: 'au konbini' }
let autre = null, sonAvatar = null, cible = new T.Vector3(), angCible = 0, mesMsgs = [], vu = {}, tEcrit = 0, dernierEcrit = ''

// l'interface : un bandeau quand l'autre est là, et le bouton pour parler
const B = document.createElement('div'); B.id = 'ensemble'; B.innerHTML = `<span></span><button type="button" data-r>REJOINDRE</button><button type="button" data-p>話 PARLER</button>`; document.body.appendChild(B)
const bulles = document.createElement('div'); bulles.id = 'bulles'; document.body.appendChild(bulles)
// présent = j'ai reçu quelque chose de lui il y a moins de 45 s, à l'horloge de MON téléphone (les deux horloges peuvent être décalées)
let recuLe = 0
const enLigne = () => autre && Date.now() - recuLe < 45000
function majBandeau() { const L = ctx.L; if (!enLigne() || !L) { B.classList.remove('on'); return } const ici = autre.lieu === L.id; B.classList.add('on'); B.querySelector('span').textContent = `♥ ${NOM[LUI]} EST ${ici ? 'ICI' : 'DANS LA VILLE'}${ici ? '' : ' · ' + (NOMS_LIEUX[autre.lieu] || '').toUpperCase()}`; B.querySelector('[data-r]').style.display = ici || autre.lieu === 'train' ? 'none' : '' }
B.querySelector('[data-r]').onclick = () => { ctx.sfx.clic(); if (!enLigne()) return; ctx.aller(autre.lieu, 'debut', [NOMS_LIEUX[autre.lieu] ? 'ON SE REJOINT' : '', NOM[LUI]]) }
B.querySelector('[data-p]').onclick = () => { ctx.sfx.clic(); ctx.nous && ctx.nous('parler') }
addEventListener('nj-parole', e => { const p = e.detail; if (p.by === MOI) { bulle('moi', p.t); mesMsgs.push({ t: p.t, at: p.at }); mesMsgs = mesMsgs.slice(-12); ecrire(true) } else if (enLigne() && ctx.L && autre.lieu === ctx.L.id) bulle('lui', p.t) })

// les bulles au-dessus des têtes
const B2 = {}
function bulle(qui, t) { let b = B2[qui]; if (!b) { b = B2[qui] = document.createElement('div'); b.className = 'bulle ' + qui; bulles.appendChild(b) } b.textContent = t; b.classList.add('on'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('on'), 7000); ctx.bip(qui === 'moi' ? 880 : 660, 0, .12, .05) }
const sur = new T.Vector3()
function placerBulle(qui, p) { const b = B2[qui]; if (!b || !b.classList.contains('on')) return; sur.set(p.x, 2.3, p.z).project(ctx.cam); const w = innerWidth, h = innerHeight, x = (sur.x + 1) / 2 * w, y = (1 - sur.y) / 2 * h; const s = window.__safe || { t: 47, b: 34, l: 0, r: 0 }
  b.style.left = Math.max(12 + s.l + b.offsetWidth / 2, Math.min(w - 12 - s.r - b.offsetWidth / 2, x)) + 'px'; b.style.top = Math.max(110 + s.t, Math.min(h - 200 - s.b, y)) + 'px'; b.style.visibility = sur.z < 1 ? '' : 'hidden' }

// écrire ma position : souvent quand on est ensemble, rarement sinon
async function ecrire(vite) { const L = ctx.L; if (!L) return; const db = await ctx.base(); if (!db) return; const p = ctx.pos, d = { lieu: L.id, x: +p.x.toFixed(2), z: +p.z.toFixed(2), a: +(ctx.ang ? ctx.ang() : 0).toFixed(2), cfg: ctx.cfg[MOI], msgs: mesMsgs, at: Date.now() }
  const sig = `${d.lieu}|${d.x}|${d.z}|${mesMsgs.length}`; if (!vite && sig === dernierEcrit && Date.now() - tEcrit < 20000) return; dernierEcrit = sig; tEcrit = Date.now(); db.collection('reglages').doc('jeu-pos-' + MOI).set(d).catch(() => { }) }
let tBoucle = 0
chaqueImage((dt, t) => { tBoucle += dt; const L = ctx.L; if (!L) return
  if (tBoucle > (enLigne() ? 1.2 : 10)) { tBoucle = 0; ecrire(false) }
  majBandeau()
  const ici = enLigne() && autre.lieu === L.id && !L.fixe
  if (ici) { if (!sonAvatar || sonAvatar.parent !== L.scene) { if (sonAvatar && sonAvatar.parent) sonAvatar.parent.remove(sonAvatar); sonAvatar = ctx.creer(autre.cfg || ctx.cfg[LUI]); sonAvatar.position.set(autre.x, 0, autre.z); L.scene.add(sonAvatar); for (const o of ctx.pnjCaches || []) o.visible = false }
    const d = cible.clone().sub(sonAvatar.position); d.y = 0; const mv = Math.min(1, d.length() * 2); sonAvatar.position.lerp(cible, Math.min(1, dt * 3.5)); if (d.length() > .05) angCible = Math.atan2(d.x, d.z); sonAvatar.rotation.y += Math.atan2(Math.sin(angCible - sonAvatar.rotation.y), Math.cos(angCible - sonAvatar.rotation.y)) * Math.min(1, dt * 8)
    sonAvatar.userData.pas = (sonAvatar.userData.pas || 0) + dt * 10 * mv; ctx.animer(sonAvatar, sonAvatar.userData.pas, mv, t); placerBulle('lui', sonAvatar.position) }
  else if (sonAvatar && sonAvatar.parent) { sonAvatar.parent.remove(sonAvatar); for (const o of ctx.pnjCaches || []) o.visible = true }
  if (!ici && B2.lui) B2.lui.style.visibility = 'hidden'
  placerBulle('moi', ctx.pos) })
ALLER.push(() => { tBoucle = 99; if (sonAvatar && sonAvatar.parent) sonAvatar.parent.remove(sonAvatar); sonAvatar = null })

// écouter l'autre
;(async () => { const db = await ctx.basePrete(); if (!db) return; db.collection('reglages').onSnapshot(s => { const d = s.docs.find(x => x.id === 'jeu-pos-' + LUI); if (!d) return; const v = d.data(), etait = enLigne(); if (!autre ? Math.abs(Date.now() - (v.at || 0)) < 600000 : v.at !== autre.at) recuLe = Date.now(); autre = v; cible.set(v.x || 0, 0, v.z || 0)
  if (sonAvatar && JSON.stringify(v.cfg) !== sonAvatar.userData.cfgS) { if (sonAvatar.parent) sonAvatar.parent.remove(sonAvatar); sonAvatar = null }
  if (sonAvatar) sonAvatar.userData.cfgS = JSON.stringify(v.cfg)
  for (const m of v.msgs || []) { if (vu[m.at]) continue; vu[m.at] = 1; if (Date.now() - m.at < 60000) { bulle('lui', m.t); if (!(ctx.L && ctx.L.id === v.lieu)) ctx.banniere(`話 · ${NOM[LUI]}`, m.t.slice(0, 60), 'ok') } }
  if (!etait && enLigne() && ctx.L) { ctx.banniere('♥ · ' + NOM[LUI] + ' EST DANS LA VILLE', NOMS_LIEUX[v.lieu] || '', 'quete'); tBoucle = 99 } }, () => { }) })()
// au retour sur le jeu (téléphone rallumé, appli rouverte), dire tout de suite où je suis
document.addEventListener('visibilitychange', () => { if (!document.hidden) ecrire(true) })
