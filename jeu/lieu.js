// Son lieu : un bâtiment vide au bout de notre rue, qu'Evan transforme comme il veut (mode, art, musique house, bar, conférences),
// et où il programme lui-même des événements : conférences, débats, soirées, expos, défilés. Le public vient, pose des questions, la presse en parle.
// Données : reglages/jeu-lieu { nom, bat, esp, rep, at } et la collection lieu_evts
import * as T from 'three'
import { enregistrer, scene, ctx, ALLER, chaqueImage } from './moteur.js?v=1797619980'
import { std, bas, put, box, cyl, sph, grp, tex, plane, lum, rep, bois } from './kit.js?v=1797619980'
import { creer, animer } from './perso.js?v=1797619980'

const PROPRIO = 'evan'
const BATS = { magasin: ['Un ancien grand magasin', 'Cinq étages, de grandes vitrines, des colonnes en fonte, une verrière tout en haut. Abandonné depuis la fermeture.'], entrepot: ['Un entrepôt en briques au bord du canal', 'Des murs de briques, de hautes fenêtres en arc, des poutres d’acier. Les péniches passent devant.'], halle: ['Une ancienne halle de gare', 'Une grande verrière en arc, des rails encore dans le sol, des quais en pierre.'] }
const ESP = { agora: ['L’AGORA', 'conférences, débats, tables rondes', '#e8283a'], club: ['LE CLUB', 'musique house, DJ, soirées', '#7a5aff'], bar: ['LE BAR', 'se retrouver, boire un verre', '#f2a83a'], galerie: ['LA GALERIE', 'expositions d’art et de photo', '#f4f1ea'], mode: ['L’ATELIER MODE', 'créateurs, défilés, vêtements', '#3ad8c8'] }
const TYPES = { conference: ['Conférence', 'agora'], debat: ['Débat', 'agora'], table: ['Table ronde', 'agora'], projection: ['Projection et discussion', 'agora'], soiree: ['Soirée house', 'club'], expo: ['Exposition', 'galerie'], defile: ['Défilé', 'mode'], atelier: ['Atelier', 'mode'] }
let LIEU = null, EVTS = []
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
let LIB = null; const lib = async () => LIB || (LIB = await import('../lib.js?v=19'))
const ajoute = async (c, d) => (await lib()).add(c, d), change = async (c, id, d) => (await lib()).update(c, id, d)
async function ecrireLieu() { LIEU.at = Date.now(); try { localStorage.setItem('nj-jeu-lieu', JSON.stringify(LIEU)) } catch (e) { } const db = await ctx.base(); if (db) db.collection('reglages').doc('jeu-lieu').set(JSON.parse(JSON.stringify(LIEU))).catch(() => { }) }
try { LIEU = JSON.parse(localStorage.getItem('nj-jeu-lieu') || 'null') } catch (e) { }
;(async () => { const db = await ctx.basePrete(); if (!db) return
  db.collection('reglages').onSnapshot(s => { const d = s.docs.find(x => x.id === 'jeu-lieu'); if (d) { const v = d.data(); if (!LIEU || v.at > (LIEU.at || 0)) { LIEU = v; try { localStorage.setItem('nj-jeu-lieu', JSON.stringify(v)) } catch (e) { } refaire && refaire() } } }, () => { })
  db.collection('lieu_evts').onSnapshot(s => { EVTS = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(e => e && e.titre && !e.annule).sort((a, b) => a.quand - b.quand); majScene && majScene() }, () => { }) })()
const moi = () => ctx.WHO === PROPRIO
const etat = e => { const t = Date.now(); return e.bilan ? 'fini' : t < e.quand ? 'avenir' : t < e.quand + 3 * 36e5 ? 'encours' : 'passe' }
const enCours = esp => EVTS.find(e => TYPES[e.type][1] === esp && etat(e) === 'encours')
const quand = ts => new Date(ts).toLocaleString('fr-FR', { timeZone: ctx.WHO === 'lina' ? 'Europe/Paris' : 'Asia/Tokyo', weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })

// ---------- la façade, dans notre rue ----------
const faites = new WeakSet()
ALLER.push(L => { if (L.id !== 'rue' || faites.has(L.scene)) return; faites.add(L.scene); const g = grp(L.scene, 7.2, 0, -12)
  box(g, 7, 12, 8, std('#8a7f72', { roughness: .85 }), 0, 6, 0); for (let i = 0; i < 4; i++) for (let k = 0; k < 3; k++) box(g, .08, 1.6, 1.4, std(LIEU ? '#ffe8c0' : '#2a2a30', LIEU ? { emissive: '#ffd090', emissiveIntensity: .5 } : {}), -3.54, 3 + i * 2.2, -2.4 + k * 2.4)
  box(g, .1, 2.6, 2.4, std(LIEU ? '#fff2d8' : '#3a3a42', LIEU ? { emissive: '#ffd8a0', emissiveIntensity: .6 } : { metalness: .5 }), -3.55, 1.3, 0)
  const nom = LIEU ? LIEU.nom : 'À LOUER · 空き物件'; const t = tex(1024, 160, (x, w, h) => { x.fillStyle = LIEU ? '#111' : '#f4f1ea'; x.fillRect(0, 0, w, h); x.fillStyle = LIEU ? '#fff' : '#c8261e'; x.font = 'bold 84px sans-serif'; x.textAlign = 'center'; x.fillText(nom.toUpperCase().slice(0, 22), w / 2, 112) })
  plane(g, 4.4, .7, t, -3.6, 3.0, 0, -Math.PI / 2, true); if (LIEU) lum(L.scene, '#ffd8a0', 2, 6, 4.4, 2.6, -12)
  L.choses = L.choses || []; L.choses.push({ x: 2.9, z: -12, r: 1.4, lab: LIEU ? LIEU.nom.toUpperCase() : 'LE BÂTIMENT VIDE', act: entrer }) })
function entrer() { if (LIEU) { ctx.sfx.porte(); return ctx.aller('lieu', 'porte', ['場', LIEU.nom.toUpperCase()]) } if (!moi()) return ctx.dire(['Un grand bâtiment vide, une pancarte « à louer ». Le lieu d’Evan, c’est à lui de décider ce qu’il en fait.'], null, '場')
  creation() }

// ---------- la création du lieu, par lui ----------
function creation(modif, ch0) { const choix = ch0 || (modif ? JSON.parse(JSON.stringify(LIEU)) : { nom: '', bat: 'magasin', esp: { agora: 1, club: 1, bar: 1 }, rep: 0 })
  ctx.panneau('場 · ' + (modif ? 'TRANSFORMER LE LIEU' : 'TON LIEU'), [], (k, C) => {
    C.innerHTML = `${modif ? '' : '<p class="aide">Ce bâtiment est à toi. Tu décides de tout, ce qu’il devient, son nom, ce qu’on y fait. Tu pourras tout changer ensuite.</p>'}
      <div class="lv-sec"><b>LE BÂTIMENT</b>${Object.entries(BATS).map(([id, [n, d]]) => `<button type="button" class="gros ${choix.bat === id ? '' : 'sec'}" data-b="${id}" style="text-align:left"><b>${n}</b><br><small style="font-weight:400">${d}</small></button>`).join('')}</div>
      <div class="lv-sec"><b>SON NOM</b><input class="lv-q" id="lnN" maxlength="40" value="${esc(choix.nom)}" placeholder="Le nom que tu veux"></div>
      <div class="lv-sec"><b>CE QU’ON Y TROUVE</b><small>Choisis les espaces, tu pourras en ouvrir d’autres plus tard.</small>${Object.entries(ESP).map(([id, [n, d]]) => `<label style="display:flex;gap:10px;align-items:center;padding:6px 0"><input type="checkbox" data-e="${id}" ${choix.esp[id] ? 'checked' : ''} style="width:22px;height:22px"><span><b>${n}</b><br><small>${d}</small></span></label>`).join('')}</div>
      <div class="lv-sec"><b>CE QUE TU VEUX EN FAIRE</b><small>En quelques mots, ce que ce lieu défend. Ce sera écrit à l’entrée.</small><textarea id="lnM" rows="3" maxlength="400">${esc(choix.mot || '')}</textarea></div>
      <button type="button" class="gros" id="lnOk">${modif ? 'TRANSFORMER' : 'OUVRIR LE LIEU'}</button><p class="aide" id="lnE"></p>`
    C.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { choix.bat = b.dataset.b; choix.nom = C.querySelector('#lnN').value; choix.mot = C.querySelector('#lnM').value; ctx.sfx.clic(); creation.again(C) })
    C.querySelectorAll('[data-e]').forEach(b => b.onchange = () => { if (b.checked) choix.esp[b.dataset.e] = 1; else delete choix.esp[b.dataset.e] })
    C.querySelector('#lnOk').onclick = async () => { choix.nom = C.querySelector('#lnN').value.trim(); choix.mot = C.querySelector('#lnM').value.trim(); if (!choix.nom) return C.querySelector('#lnE').textContent = 'Donne-lui un nom.'; if (!Object.keys(choix.esp).length) return C.querySelector('#lnE').textContent = 'Choisis au moins un espace.'
      const nouveau = !LIEU; LIEU = { ...choix, rep: choix.rep || 0, ouvert: LIEU ? LIEU.ouvert : Date.now() }; await ecrireLieu(); ctx.fermerPanneau(); ctx.action('lieu'); if (nouveau) { ctx.banniere('場 · ' + LIEU.nom.toUpperCase(), 'Ton lieu est ouvert', 'quete'); ctx.gagner && ctx.gagner(30) } refaire && refaire(); ctx.aller('lieu', 'porte', ['場', LIEU.nom.toUpperCase()]) } })
  creation.again = () => creation(modif, choix) }

// ---------- programmer ----------
function programme(onglet = 'liste') { const { va } = ctx.panneau('場 · LA PROGRAMMATION', [['liste', 'À L’AFFICHE'], ...(moi() ? [['nouveau', 'PROGRAMMER']] : []), ['archives', 'C’EST PASSÉ']], (k, C) => {
    if (k === 'nouveau') return nouveau(C)
    const l = EVTS.filter(e => k === 'archives' ? ['fini', 'passe'].includes(etat(e)) : ['avenir', 'encours'].includes(etat(e)))
    C.innerHTML = l.length ? l.map(e => `<div class="lv-sec"><b>${esc(TYPES[e.type][0].toUpperCase())} · ${esc(ESP[TYPES[e.type][1]][0])}</b><p style="margin:4px 0;font:600 17px -apple-system,sans-serif">${esc(e.titre)}</p><small>${esc(quand(e.quand))}${etat(e) === 'encours' ? ' · EN CE MOMENT' : ''}</small>${e.inter ? `<small>Avec ${esc(e.inter)}</small>` : ''}${e.desc ? `<small style="color:#ddd">${esc(e.desc)}</small>` : ''}${e.bilan ? `<div class="papier" style="margin-top:6px"><small>${esc(e.bilan.journal)}</small><p><b>${esc(e.bilan.titre)}</b></p><small>${e.bilan.public} personnes · ${esc(e.bilan.mot)}</small></div>` : ''}
      ${etat(e) === 'encours' ? `<button type="button" class="gros" data-y="${e.id}">Y ALLER</button>` : ''}${moi() && etat(e) === 'avenir' ? `<button type="button" class="gros sec" data-n="${e.id}">COMMENCER MAINTENANT</button><button type="button" class="gros sec" data-a="${e.id}">ANNULER</button>` : ''}</div>`).join('') : `<p class="aide">${k === 'archives' ? 'Rien encore.' : moi() ? 'Rien à l’affiche. Programme quelque chose, une conférence, un débat, une soirée.' : 'Rien à l’affiche pour l’instant.'}</p>`
    C.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { const e = EVTS.find(x => x.id === b.dataset.y); ctx.fermerPanneau(); allerA(TYPES[e.type][1]) })
    C.querySelectorAll('[data-n]').forEach(b => b.onclick = async () => { const e = EVTS.find(x => x.id === b.dataset.n); e.quand = Date.now() - 1000; try { await change('lieu_evts', e.id, { quand: e.quand }) } catch (x) { } ctx.fermerPanneau(); majScene && majScene(); allerA(TYPES[e.type][1]) })
    C.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => { if (b.textContent !== 'APPUIE ENCORE') return b.textContent = 'APPUIE ENCORE'; try { await change('lieu_evts', b.dataset.a, { annule: true }) } catch (x) { } EVTS = EVTS.filter(x => x.id !== b.dataset.a); va(k) }) }); if (onglet !== 'liste') va(onglet) }
function nouveau(C) { const ouverts = Object.keys(LIEU.esp), types = Object.entries(TYPES).filter(([, [, e]]) => ouverts.includes(e)), dm = new Date(); dm.setDate(dm.getDate() + 1); dm.setHours(19, 0, 0, 0); const z = n => String(n).padStart(2, '0')
  C.innerHTML = `<div class="lv-sec"><b>QUOI</b><select class="lv-q" id="evT">${types.map(([id, [n, e]]) => `<option value="${id}">${n} · ${ESP[e][0].toLowerCase()}</option>`).join('')}</select></div>
    <div class="lv-sec"><b>LE TITRE</b><input class="lv-q" id="evN" maxlength="90" placeholder="Par exemple « Qui décide pour les jeunes ? »"></div>
    <div class="lv-sec"><b>LE SUJET</b><small>Les mots-clés du sujet, ce dont on va parler. Le public posera ses questions là-dessus.</small><input class="lv-q" id="evS" maxlength="120" placeholder="Par exemple : logement, Europe, jeunesse, Japon, écologie"></div>
    <div class="lv-sec"><b>AVEC QUI</b><small>Les intervenants, les artistes, le ou la DJ. Des noms inventés ou des gens que tu aimerais inviter.</small><input class="lv-q" id="evI" maxlength="160"></div>
    <div class="lv-sec"><b>QUAND</b><input type="datetime-local" class="lv-q" id="evQ" value="${dm.getFullYear()}-${z(dm.getMonth() + 1)}-${z(dm.getDate())}T19:00"></div>
    <div class="lv-sec"><b>LE TEXTE DE L’AFFICHE</b><textarea id="evD" rows="3" maxlength="500"></textarea></div><button type="button" class="gros" id="evOk">PROGRAMMER</button><p class="aide" id="evE"></p>`
  C.querySelector('#evOk').onclick = async e => { const d = { type: C.querySelector('#evT').value, titre: C.querySelector('#evN').value.trim(), sujet: C.querySelector('#evS').value.trim(), inter: C.querySelector('#evI').value.trim(), quand: new Date(C.querySelector('#evQ').value).getTime(), desc: C.querySelector('#evD').value.trim(), by: ctx.WHO, at: Date.now() }
    if (!d.titre) return C.querySelector('#evE').textContent = 'Il faut un titre.'; if (!d.quand) return C.querySelector('#evE').textContent = 'Choisis une date.'
    e.target.disabled = true; try { const r = await ajoute('lieu_evts', d); EVTS.push({ id: (r && r.id) || 'l' + d.at, ...d }); EVTS.sort((a, b) => a.quand - b.quand) } catch (x) { e.target.disabled = false; return } ctx.action('programmer'); ctx.fermerPanneau(); ctx.banniere('場 · À L’AFFICHE', d.titre, 'quete'); majScene && majScene() } }

// ---------- le public et ses questions ----------
const mots = e => (e.sujet || e.titre).split(/[,;/]| et /).map(s => s.trim()).filter(Boolean)
function questions(e) { const m = mots(e), a = () => m[Math.floor(Math.random() * m.length)] || 'ça', ty = e.type
  const Q = ty === 'soiree' ? [] : [`Concrètement, sur ${a()}, qu’est-ce qu’on peut changer dès demain, à notre échelle ?`, `Vous parlez de ${a()}, mais qui paie ? Comment on finance tout ça ?`, `Et pour les jeunes des quartiers, sur ${a()}, ça change quoi vraiment ?`, `Est-ce que la politique peut encore faire quelque chose sur ${a()}, ou c’est trop tard ?`, `Vous avez un exemple d’un pays qui fait mieux que nous sur ${a()} ?`, `Comment on fait pour que des gens qui ne viennent jamais à ce genre de débat s’intéressent à ${a()} ?`, `Qu’est-ce que l’Europe a à voir avec ${a()} ?`, `Vous êtes optimiste ? Franchement.`, `Si vous deviez convaincre quelqu’un qui pense l’inverse sur ${a()}, vous lui diriez quoi ?`, `Pourquoi organiser ça ici, dans un lieu de musique et de mode, et pas dans une salle municipale ?`]
  return Q.sort(() => Math.random() - .5).slice(0, 4) }
const PUBLIC = ['Une étudiante en sciences po', 'Un monsieur du quartier', 'Une journaliste d’un média indépendant', 'Un lycéen', 'Une créatrice de mode', 'Un ancien syndicaliste', 'Une élue locale', 'Un DJ habitué du club', 'Une prof d’histoire', 'Un chauffeur de taxi']
function salleEtape(e, s) { ctx.panneau('場 · ' + e.titre.toUpperCase(), [], (k, C) => { const fini = s.i >= s.q.length
    if (s.intro == null) { C.innerHTML = `<p class="aide">${esc(TYPES[e.type][0])}${e.inter ? ' avec ' + esc(e.inter) : ''}. La salle est pleine, on attend que tu ouvres.</p><div class="lv-sec"><b>TU PRENDS LA PAROLE</b><small>Ce que tu dis pour ouvrir. Ce sera dans le compte rendu.</small><textarea id="lsI" rows="4" maxlength="800"></textarea><button type="button" class="gros" id="lsI2">PARLER</button></div>`
      C.querySelector('#lsI2').onclick = () => { s.intro = C.querySelector('#lsI').value.trim(); if (s.intro) dispatchEvent(new CustomEvent('nj-parole', { detail: { by: ctx.WHO, t: s.intro.slice(0, 160), at: Date.now() } })); applaudir(); salleEtape(e, s) }; return }
    if (!fini) s.qui = s.qui || PUBLIC[Math.floor(Math.random() * PUBLIC.length)]
    C.innerHTML = fini ? `<p class="aide">Les questions sont finies. La salle applaudit.</p><button type="button" class="gros" id="lsF">CLÔTURER</button>` : `<div class="papier"><small>${esc(s.qui)}</small><p>« ${esc(s.q[s.i])} »</p></div><div class="lv-sec"><b>TA RÉPONSE</b><textarea id="lsR" rows="4" maxlength="800"></textarea><button type="button" class="gros" id="lsOk">RÉPONDRE</button><button type="button" class="gros sec" id="lsP">PASSER LA PAROLE À ${esc((e.inter || 'l’intervenant').split(',')[0].trim().toUpperCase())}</button></div>`
    const ok = C.querySelector('#lsOk'), p = C.querySelector('#lsP'), f = C.querySelector('#lsF')
    const suite = () => { s.qui = PUBLIC[Math.floor(Math.random() * PUBLIC.length)]; salleEtape(e, s) }
    if (ok) ok.onclick = () => { s.rep.push({ q: s.q[s.i], r: C.querySelector('#lsR').value.trim() }); s.i++; applaudir(.5); suite() }
    if (p) p.onclick = () => { s.rep.push({ q: s.q[s.i], r: '' }); s.i++; suite() }
    if (f) f.onclick = () => cloturer(e, s) }) }
async function cloturer(e, s) { const esp = TYPES[e.type][1], cap = { agora: 120, club: 400, galerie: 150, mode: 200, bar: 80 }[esp] || 100
  const engage = s.rep.filter(r => r.r && r.r.length > 40).length, pub = Math.round(Math.min(cap, cap * (.25 + Math.min(.6, (LIEU.rep || 0) * .03)) * (.85 + Math.random() * .3)))
  const citation = (s.rep.find(r => r.r && r.r.length > 30) || {}).r || s.intro || ''
  const JOURNAUX = ['Le Courrier du quartier', 'Tokyo Weekender', 'La Voix des jeunes', 'Radio Nova, le journal']
  const titres = e.type === 'soiree' ? [`${LIEU.nom}, la soirée dont tout le monde parle`, `Jusqu’à l’aube chez ${LIEU.nom}`] : [`À ${LIEU.nom}, « ${e.titre} » a fait salle comble`, `Débat vif sur ${mots(e)[0] || e.titre} chez ${LIEU.nom}`, `${LIEU.nom}, le lieu où la politique se discute autrement`]
  const bilan = { public: pub, journal: JOURNAUX[Math.floor(Math.random() * JOURNAUX.length)], titre: titres[Math.floor(Math.random() * titres.length)], mot: citation ? '« ' + citation.slice(0, 140) + (citation.length > 140 ? '…' : '') + ' »' : 'Une ambiance rare.', intro: s.intro || '', echanges: s.rep, at: Date.now() }
  e.bilan = bilan; try { await change('lieu_evts', e.id, { bilan }) } catch (x) { } LIEU.rep = (LIEU.rep || 0) + 1 + engage; await ecrireLieu(); ctx.action('evenement'); ctx.gagner && ctx.gagner(20)
  ctx.panneau('場 · LE LENDEMAIN', [], (k, C) => { C.innerHTML = `<div class="papier"><small>${esc(bilan.journal.toUpperCase())}</small><p style="font:700 20px Georgia,serif">${esc(bilan.titre)}</p><small>${pub} personnes sont venues${e.inter ? ' écouter ' + esc(e.inter) : ''}. ${esc(bilan.mot)}</small></div><p class="aide">Ton lieu se fait un nom. Plus il est connu, plus il y aura de monde la prochaine fois.</p>` }); majScene && majScene() }
function applaudir(f = 1) { const x = ctx.ac && ctx.ac(); if (!x) return; for (let i = 0; i < 40 * f; i++) { const t = x.currentTime + Math.random() * 1.6, b = x.createBuffer(1, 800, x.sampleRate), d = b.getChannelData(0); for (let k = 0; k < 800; k++) d[k] = (Math.random() * 2 - 1) * (1 - k / 800); const s = x.createBufferSource(), g = x.createGain(); g.gain.value = .05; s.buffer = b; s.connect(g); g.connect(ctx.master ? ctx.master() || x.destination : x.destination); s.start(t) } }

// ---------- le lieu en 3D ----------
let refaire = null, majScene = null, allerA = () => { }
enregistrer('lieu', c => {
  const g = scene(false); g.background = new T.Color('#0c0a10'); const B = (LIEU && LIEU.bat) || 'magasin'
  const solM = B === 'entrepot' ? std('#fff', { map: rep(bois('#5a4a3a', '#4a3a2a', 10), 6, 5), roughness: .7 }) : B === 'halle' ? std('#8a8478', { roughness: .9 }) : std('#e8e0d0', { roughness: .4 })
  box(g, 22, .1, 16, solM, 0, -.05, 0); const murC = B === 'entrepot' ? '#7a3a28' : B === 'halle' ? '#b8b0a0' : '#e8e2d6'
  const mm = std(murC, { roughness: .9 }); box(g, 22, 7, .3, mm, 0, 3.5, -8); box(g, .3, 7, 16, mm, -11, 3.5, 0); box(g, .3, 7, 16, mm, 11, 3.5, 0)
  if (B === 'entrepot') for (let i = 0; i < 6; i++) { box(g, 1.4, 3, .1, new T.MeshBasicMaterial({ color: '#2a3a5a' }), -8 + i * 3.2, 4.2, -7.82); for (let k = 0; k < 4; k++) box(g, 1.4, .04, .12, std('#222'), -8 + i * 3.2, 2.9 + k * .9, -7.8) }
  if (B === 'magasin') for (let x = -8; x <= 8; x += 4) for (let z = -4; z <= 4; z += 4) { if (x === 0) continue; cyl(g, .16, .2, 7, std('#4a5a5a', { metalness: .7, roughness: .4 }), x, 3.5, z, 16); cyl(g, .32, .32, .3, std('#3a4a4a', { metalness: .7 }), x, 6.8, z, 16) }
  if (B === 'halle') { for (let i = 0; i < 8; i++) { const a = put(g, new T.TorusGeometry(10.5, .12, 8, 40, Math.PI), std('#3a3a42', { metalness: .7 }), 0, 4, -7 + i * 2); a.rotation.y = 0 } for (const x of [-3, 3]) box(g, .1, .05, 16, std('#7a7a82', { metalness: .8 }), x, .02, 0) }
  const plafond = B === 'halle' ? null : box(g, 22, .2, 16, std(B === 'entrepot' ? '#2a2420' : '#d8d2c6'), 0, 7.1, 0); if (plafond) plafond.userData.sansOmbre = 1
  lum(g, '#fff0d8', 3, 22, 0, 6, 0); lum(g, '#ffe2c0', 2.5, 14, -7, 4.5, -1); lum(g, '#ffe2c0', 2.5, 14, 7, 4.5, -1); lum(g, '#fff0d8', 2, 12, 0, 4, 5)
  const ZONES = { agora: [0, -5.2], club: [-7, -4], mode: [7, -4.4], galerie: [-7.4, 3.6], bar: [7, 4] }, objs = {}, foules = {}, ecrans = {}
  // l'agora : une scène, un pupitre, un écran, des rangées de chaises
  function agora(p) { box(p, 6, .4, 2.4, std('#2a2420'), 0, .2, -1.2); const pu = box(p, .6, 1.1, .4, std('#c8261e'), -1.5, .95, -1); ecrans.agora = plane(p, 4.6, 1.7, tex(512, 190, () => { }), 0, 2.6, -2.35, 0, true); for (let r = 0; r < 5; r++) for (let k = 0; k < 8; k++) { const ch = grp(p, -2.8 + k * .8, 0, 1 + r * .8); box(ch, .44, .05, .44, std('#2a2a2a'), 0, .45, 0); box(ch, .44, .5, .04, std('#2a2a2a'), 0, .7, .22) } }
  function club(p) { box(p, 2.4, 1.1, .8, std('#111'), 0, .55, -1.6); box(p, 2.5, .05, .9, std('#e8283a', { emissive: '#e8283a', emissiveIntensity: .6 }), 0, 1.12, -1.6); for (const s of [-1.8, 1.8]) box(p, .7, 2, .6, std('#1a1a1a'), s, 1, -1.7); const bo = sph(p, .3, std('#ddd', { metalness: 1, roughness: .1 }), 0, 4.6, 0); objs.boule = bo; objs.spots = []; for (let i = 0; i < 4; i++) { const s = new T.PointLight(['#ff2a6a', '#3a6aff', '#7aff6a', '#ffd23a'][i], 0, 7); s.position.set(-2 + i * 1.3, 3.5, 0); p.add(s); objs.spots.push(s) } }
  function mode(p) { box(p, 1.2, .3, 6, std('#f4f1ea'), 0, .15, .8); for (let i = 0; i < 5; i++) { const m = grp(p, -2.2, 0, -1 + i * .9); cyl(m, .02, .02, 1.6, std('#888', { metalness: .8 }), 0, .8, 0, 6); const v = cyl(m, .2, .26, .9, std(['#111', '#c8261e', '#3ad8c8', '#f2efe8', '#6a4a8a'][i], { roughness: .9 }), 0, 1.3, 0, 12) } box(p, .05, 1.6, 2.2, std('#888', { metalness: .8 }), 2.2, .8, -.5); for (let i = 0; i < 8; i++) box(p, .04, .8, .3, std(['#2a2a2a', '#8a2a2a', '#d8d0c0', '#2a4a6a'][i % 4]), 2.15, 1.1, -1.4 + i * .26) }
  function galerie(p) { box(p, 4, 3, .1, std('#f4f1ea'), 0, 1.5, -2); box(p, .1, 3, 3, std('#f4f1ea'), 2, 1.5, -.5); ecrans.galerie = []; for (let i = 0; i < 3; i++) ecrans.galerie.push(plane(p, .9, .65, tex(64, 48, (x, w, h) => { x.fillStyle = ['#c8261e', '#2a4a7a', '#e8b923'][i]; x.fillRect(0, 0, w, h) }), -1.3 + i * 1.3, 1.7, -1.94, 0, true)); for (let i = 0; i < 3; i++) put(p, new T.ConeGeometry(.08, .1, 12), std('#222'), -1.3 + i * 1.3, 2.6, -1.85) }
  function bar(p) { box(p, 4, 1.1, .8, std(B === 'entrepot' ? '#3a2a1e' : '#1a1a1a', { roughness: .4 }), 0, .55, 0); box(p, 4.1, .06, .9, std('#d8b878', { metalness: .6, roughness: .3 }), 0, 1.12, 0); box(p, 4, 2.4, .3, std('#2a2420'), 0, 1.6, -1.4); for (let i = 0; i < 18; i++) cyl(p, .04, .04, .3, std(['#2a6a3a', '#8a4a1a', '#d8d0c0', '#3a3a6a'][i % 4], { roughness: .2, metalness: .3 }), -1.7 + (i % 9) * .42, 1.4 + Math.floor(i / 9) * .6, -1.3, 8); for (let i = 0; i < 5; i++) cyl(p, .2, .2, .05, std('#c8261e'), -1.6 + i * .8, .75, .9, 16) }
  const B3 = { agora, club, mode, galerie, bar }
  const vide = (p, id) => { for (let i = 0; i < 6; i++) box(p, .6 + Math.random() * .4, .5, .6, std('#a8906a', { roughness: 1 }), -1 + Math.random() * 2, .25 + (i > 3 ? .5 : 0), -1 + Math.random() * 2); const t = tex(512, 80, (x, w, h) => { x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#333'; x.font = 'bold 34px sans-serif'; x.textAlign = 'center'; x.fillText(ESP[id][0] + ' · BIENTÔT', w / 2, 52) }); plane(p, 2, .32, t, 0, 1.6, -1.2, 0, true) }
  const etiq = (p, id) => { const t = tex(512, 90, (x, w, h) => { x.font = 'bold 54px sans-serif'; x.textAlign = 'center'; x.shadowColor = ESP[id][2]; x.shadowBlur = 20; x.fillStyle = '#fff'; x.fillText(ESP[id][0], w / 2, 64) }); const m = new T.Mesh(new T.PlaneGeometry(2.6, .46), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); m.position.set(0, 3.6, -2.2); p.add(m) }
  const groupes = {}
  function construire() { for (const k in groupes) { g.remove(groupes[k]) } for (const [id, [x, z]] of Object.entries(ZONES)) { const p = grp(g, x, 0, z); groupes[id] = p; if (LIEU && LIEU.esp[id]) { B3[id](p); etiq(p, id) } else vide(p, id) } }
  construire()
  // l'entrée : le nom, ce que le lieu défend
  const entree = grp(g, 0, 0, 7.4)
  function majEntree() { entree.clear(); const t = tex(1024, 360, (x, w, h) => { x.fillStyle = '#111'; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.font = 'bold 72px sans-serif'; x.textAlign = 'center'; x.fillText(((LIEU && LIEU.nom) || '').toUpperCase().slice(0, 24), w / 2, 100); x.font = 'italic 30px Georgia, serif'; x.fillStyle = '#ddd'; const m = ((LIEU && LIEU.mot) || '').split(/\s+/); let l = '', y = 170; for (const w2 of m) { const e = l ? l + ' ' + w2 : w2; if (x.measureText(e).width > 900) { x.fillText(l, w / 2, y); y += 40; l = w2 } else l = e } x.fillText(l, w / 2, y) }); const pl = plane(entree, 3.2, 1.12, t, 0, 2.8, 0, Math.PI, true) }
  majEntree()
  // le public d'un événement en cours
  function foule(id, n) { if (foules[id]) { g.remove(foules[id].g); delete foules[id] } if (!n) return; const [zx, zz] = ZONES[id], fg = grp(g, zx, 0, zz), l = []
    const pal = ['#2b3a5a', '#7a2a2a', '#3a5a3a', '#c8a878', '#6a6a72', '#1c1b22', '#d8d0c0', '#5a3a6a']
    for (let i = 0; i < n; i++) { const p = creer({ peau: ['#f6dcc4', '#d9a77e', '#b97f56', '#8a5a3a', '#f0d0b0'][i % 5], coiffure: ['courts', 'carré', 'chignon', 'long', 'courts'][i % 5], cheveux: ['#141012', '#3a2418', '#6b3e22', '#c8a060'][i % 4], haut: ['manteau', 'veste', 'sweat', 'tshirt'][i % 4], hautC: pal[i % 8], basC: pal[(i + 3) % 8], cou: 'rien', tete: 'rien' }, false)
      if (id === 'agora') { const r = Math.floor(i / 8), k = i % 8; p.position.set(-2.8 + k * .8, 0, 1.0 + r * .8); p.rotation.y = Math.PI } else { p.position.set((Math.random() - .5) * 4, 0, (Math.random() - .5) * 3); p.rotation.y = Math.PI + (Math.random() - .5) } p.scale.setScalar(.95); p.userData.ph = Math.random() * 6; fg.add(p); l.push(p) }
    foules[id] = { g: fg, l } }
  function majEcran(e) { if (!ecrans.agora || !e) return; const t = tex(1024, 380, (x, w, h) => { x.fillStyle = '#111'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8283a'; x.fillRect(0, 0, w, 10); x.fillStyle = '#fff'; x.font = 'bold 60px sans-serif'; x.textAlign = 'center'; x.fillText(e.titre.slice(0, 32), w / 2, 160); x.font = '32px sans-serif'; x.fillStyle = '#ccc'; x.fillText((e.inter || '').slice(0, 60), w / 2, 240) }); ecrans.agora.material.map = t; ecrans.agora.material.needsUpdate = true }
  majScene = () => { for (const id of Object.keys(ZONES)) { const e = LIEU && LIEU.esp[id] && enCours(id); foule(id, e ? Math.min(id === 'agora' ? 32 : 22, 8 + (LIEU.rep || 0) * 2) : (id === 'bar' && LIEU && LIEU.esp.bar ? 4 : 0)); if (id === 'agora' && e) majEcran(e) } }
  refaire = () => { construire(); majEntree(); majScene() }
  majScene()
  // la musique du club pendant une soirée
  let beat = null
  function musique(on) { const x = ctx.ac && ctx.ac(); if (!x) return; if (!on && beat) { clearInterval(beat); beat = null } if (on && !beat) beat = setInterval(() => { const t = x.currentTime; for (let b = 0; b < 4; b++) { const tt = t + b * .48, o = x.createOscillator(), gg = x.createGain(); o.frequency.setValueAtTime(140, tt); o.frequency.exponentialRampToValueAtTime(45, tt + .12); gg.gain.setValueAtTime(.35, tt); gg.gain.exponentialRampToValueAtTime(.001, tt + .3); o.connect(gg); gg.connect(ctx.master ? ctx.master() || x.destination : x.destination); o.start(tt); o.stop(tt + .32) } }, 1920) }
  allerA = id => { const [x, z] = ZONES[id]; ctx.aller('lieu', 'porte', ['場', (LIEU.nom || '').toUpperCase()]); setTimeout(() => { ctx.pos.set(x, 0, z + 3) }, 600) }
  const ch = Object.entries(ZONES).map(([id, [x, z]]) => ({ x, z: z + 2.2, r: 1.6, si: () => !!LIEU, get lab() { const e = enCours(id); return LIEU && LIEU.esp[id] ? (e ? (e.type === 'soiree' ? 'DANSER' : e.type === 'expo' ? 'VISITER L’EXPO' : e.type === 'defile' ? 'LE DÉFILÉ' : 'ENTRER DANS LA SALLE') : ESP[id][0]) : (moi() ? 'OUVRIR ' + ESP[id][0] : ESP[id][0] + ' · BIENTÔT') }, act: () => {
    if (!LIEU.esp[id]) { if (!moi()) return ctx.dire(['Pas encore ouvert. C’est Evan qui décide.'], null, '場'); LIEU.esp[id] = 1; ecrireLieu().then(() => refaire()); return ctx.banniere('場 · ' + ESP[id][0], 'Ouvert', 'quete') }
    const e = enCours(id); if (!e) return ctx.dire([id === 'bar' ? 'Le bar est ouvert. Quelques habitués au comptoir.' : 'Rien en ce moment ici. ' + (moi() ? 'Programme quelque chose.' : 'Regarde la programmation.')], null, '場')
    if (e.type === 'soiree') { musique(true); return ctx.dire([`${e.inter || 'Le DJ'} est aux platines. La salle danse, la boule tourne.`], null, '場') }
    if (e.type === 'expo') return ctx.dire([`L’exposition « ${e.titre} ». ${e.desc || ''}`], null, '場')
    if (e.type === 'defile') return ctx.dire([`Le défilé « ${e.titre} » commence. Les mannequins passent sur le podium.`], null, '場')
    if (moi()) salleEtape(e, { q: questions(e), rep: [], i: 0, intro: null }); else ctx.dire([`Tu t’assois au fond. « ${e.titre} ». Evan est sur scène.`], null, '場') } }))
  ch.push({ x: 0, z: 6.2, r: 1.4, bar: 1, lab: 'LA PROGRAMMATION', aide: 'conférences, débats, soirées', act: () => programme() })
  ch.push({ x: 1.8, z: 6.6, r: 1.0, bar: 2, lab: 'TRANSFORMER LE LIEU', aide: 'nom, bâtiment, espaces', si: moi, act: () => creation(true) })
  ch.push({ x: -2.2, z: 7.0, r: 1.0, lab: 'SORTIR', act: () => { musique(false); ctx.sfx.porte(); ctx.aller('rue', 'lieu', ['家 · M01', 'NOTRE RUE']) } })
  return { barre: true, nom: ['場', (LIEU && LIEU.nom || 'LE LIEU').toUpperCase(), '#e8283a', 'M'], scene: g, sol: 'pierre', ambiance: 'int',
    zones: [[-10.6, 10.6, -7.6, 7.6]], obst: [[-3, -7.6, 3, -6.2], [-8.4, -6.2, -5.6, -4.8], [6.3, -2.7, 7.8, 3.6], [4.9, 3.5, 9.1, 4.6], [-9.6, 1.5, -5.4, 1.7]],
    cam: { off: [0, 6, 9], look: [0, 1, -2] },
    spawns: { debut: { x: 0, z: 6.4, a: Math.PI }, porte: { x: 0, z: 6.4, a: Math.PI } },
    choses: ch,
    entrer() { majScene(); const e = EVTS.find(x => etat(x) === 'encours'); if (e) setTimeout(() => ctx.banniere('場 · EN CE MOMENT', e.titre, 'quete'), 800); else if (LIEU && moi() && !EVTS.length) setTimeout(() => ctx.dire(['C’est ton lieu. La programmation est à l’entrée, tu peux y prévoir ta première conférence, un débat ou une soirée.'], null, '場'), 900) },
    update(dt, t) { if (objs.boule) objs.boule.rotation.y += dt * .6; const soir = enCours('club'); if (objs.spots) objs.spots.forEach((s, i) => s.intensity = soir ? 1.5 + Math.sin(t * 6 + i * 1.7) * 1.5 : 0)
      for (const [id, f] of Object.entries(foules)) for (const p of f.l) { const dance = id === 'club'; p.position.y = dance ? Math.abs(Math.sin(t * 6.5 + p.userData.ph)) * .08 : 0; if (dance) p.rotation.y += Math.sin(t * 2 + p.userData.ph) * .01 } } }
})
