// Le moteur du jeu : rendu, personnage, caméra, commandes, lieux, dialogues, quêtes, sauvegarde, son.
import * as T from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'
import * as K from './kit.js?v=1797620459'
import { creer, animer, OPTIONS, DEFAUTS } from './perso.js?v=1797620459'
import { QUETES, ENIGMES, bonne, PHOTOS, OBJETS, BRAVO } from './quetes.js?v=1797620459'
import * as A from './annee.js?v=1797620459'

const $ = s => document.querySelector(s)
const ls = { get(k) { try { return localStorage.getItem(k) } catch (e) { return null } }, set(k, v) { try { localStorage.setItem(k, v) } catch (e) { } } }
const ss = { get(k) { try { return sessionStorage.getItem(k) } catch (e) { return null } }, set(k, v) { try { sessionStorage.setItem(k, v) } catch (e) { } } }
export const WHO = ls.get('nj-who') === 'lina' ? 'lina' : 'evan'
const AUTRE = WHO === 'lina' ? 'evan' : 'lina'
const heure = tz => new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(new Date())
const hTokyo = () => +new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hour12: false, timeZone: 'Asia/Tokyo' }).format(new Date()) % 24

// ---------- les lignes ----------
export const LIGNES = [
  { k: 'F', nom: 'LIGNE DU FIL', kj: '赤い糸線', c: '#e8283a', st: [['@poste', 'LA POSTE', '郵便局'], ['@falaise', 'LA CABINE DU VENT', '風の電話'], ['@planetarium', 'LE PLANÉTARIUM', '星座'], ['@gare:coffre', 'LE COFFRE', '宝']] },
  { k: 'S', nom: 'LIGNE DU SON', kj: '音線', c: '#f39700', st: [['@ruelle', 'LE KISSA', '喫茶'], ['@arcade:porte', 'L’ARCADE', 'ゲーム'], ['@disquaire', 'LE DISQUAIRE', '聴'], ['@cinema', 'LE CINÉMA', '映画館']] },
  { k: 'V', nom: 'LIGNE DES VOYAGES', kj: '旅線', c: '#00a86b', st: [['@garage', 'LE GARAGE · 4x4', '車庫'], ['@adresses', 'NOS ADRESSES', '地図'], ['@galerie', 'LA GALERIE', '写真'], ['@belvedere', 'LE BELVÉDÈRE', '景色']] },
  { k: 'M', nom: 'LIGNE DE LA MAISON', kj: '家線', c: '#9b7fe0', st: [['@rue', 'LA MAISON', '家'], ['@sanctuaire', 'LE SANCTUAIRE', '神社'], ['@salon', 'SE PARLER', '話'], ['@annee', 'NOTRE ANNÉE', '年']] }
]
export const cuisineOk = () => WHO === 'lina' || ls.get('nj-cuisine') === '1'
export const studioOk = () => WHO === 'lina' || ls.get('nj-ouvert-studio') === '1'
export const chambreOk = () => WHO === 'lina' || ls.get('nj-ouvert-chambre') === '1'

// ---------- rendu ----------
const R = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true })
R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.setSize(innerWidth, innerHeight)
// le rendu « réel », comme le 4x4 du site : reflets d'un vrai environnement, ombres douces, halo des lumières
const REEL = ls.get('nj-jeu-rendu') !== 'simple'
R.shadowMap.enabled = REEL; if (REEL) R.toneMappingExposure = 1.05; R.shadowMap.type = T.PCFSoftShadowMap
const PM = new T.PMREMGenerator(R), ENV = REEL ? PM.fromScene(new RoomEnvironment(), .04).texture : null
let COMPO = null
if (REEL) { COMPO = new EffectComposer(R); COMPO.addPass(new RenderPass(new T.Scene(), new T.PerspectiveCamera())); COMPO.addPass(new UnrealBloomPass(new T.Vector2(innerWidth, innerHeight), .35, .5, .85)); COMPO.addPass(new OutputPass()) }
const rendre = (sc, c) => { if (!COMPO) return R.render(sc, c); COMPO.passes[0].scene = sc; COMPO.passes[0].camera = c; COMPO.render() }
function reel(l) { if (!REEL || l.scene.userData.reel) return; const sc = l.scene; sc.userData.reel = 1; sc.environment = ENV
  if (sc.userData.hemi) sc.userData.hemi.intensity *= .55
  const so = new T.DirectionalLight(l.soleil || '#fff1e0', l.soleilI ?? (sc.userData.ext ? 1.1 : .7)); so.position.set(6, 14, 8); so.castShadow = true; so.shadow.mapSize.set(1024, 1024); so.shadow.bias = -.0004; so.shadow.normalBias = .02; const cs = so.shadow.camera; cs.left = cs.bottom = -18; cs.right = cs.top = 18; cs.near = 1; cs.far = 60; sc.add(so); sc.userData.soleil = so
  sc.traverse(o => { if (!o.isMesh) return; const m = o.material; if (m && m.isMeshBasicMaterial) return; const g = o.geometry; if (g && g.type === 'PlaneGeometry') { o.receiveShadow = true; return } o.castShadow = !o.userData.sansOmbre; o.receiveShadow = true; if (m && m.isMeshStandardMaterial && m.envMapIntensity === 1) m.envMapIntensity = l.env ?? .35 }) }

R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = REEL ? 1.05 : 1.5; R.outputColorSpace = T.SRGBColorSpace
document.body.prepend(R.domElement)
const cam = new T.PerspectiveCamera(60, innerWidth / innerHeight, .05, 300)
const portrait = () => innerWidth < innerHeight
const ajuste = () => { R.setSize(innerWidth, innerHeight); COMPO && COMPO.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.fov = photo.on ? (portrait() ? 70 : 50) : (portrait() ? 62 : 48); cam.updateProjectionMatrix() }
addEventListener('resize', ajuste)

// ---------- état et sauvegarde ----------
const ETAT0 = { lieu: 'gare', spawn: 'debut', x: null, z: null, a: Math.PI, q: {}, fini: {}, n: [], e: [], ph: {}, sac: { pass: 1, gr: 1 }, vu: {}, mys: {}, mysVu: {}, elec: {}, cpt: {}, tp: {}, chap: {}, cq: {}, obj: {}, deb: {}, om: [], pieces: 0, jour: { id: '', faits: [], bonus: 0 }, serie: 0, serieMax: 0, dernier: '', succ: {}, pj: [], ema: [] }
let E = (() => { try { return { ...ETAT0, ...JSON.parse(ls.get('nj-jeu2') || '{}') } } catch (e) { return { ...ETAT0 } } })()
const completer = () => { for (const k in ETAT0) if (E[k] === undefined) E[k] = JSON.parse(JSON.stringify(ETAT0[k])) }
completer()
const CFG = { evan: { ...DEFAUTS.evan }, lina: { ...DEFAUTS.lina } }
try { Object.assign(CFG.evan, JSON.parse(ls.get('nj-jeu-perso-evan') || '{}')); Object.assign(CFG.lina, JSON.parse(ls.get('nj-jeu-perso-lina') || '{}')) } catch (e) { }
let DB = null, tSauve = 0
const enLigne = !/claudeusercontent|claude\.ai/.test(location.hostname) && (WHO === 'evan' || WHO === 'lina')
async function base() { if (!enLigne) return null; if (DB) return DB; try { const { store } = await import('../lib.js?v=19'); await Promise.race([store.ready, new Promise(r => setTimeout(r, 6000))]); return DB = store.db || null } catch (e) { return null } }
// pour les écoutes en direct (présence, bougies, salle) : attendre la base aussi longtemps qu'il faut, même si la connexion est lente au démarrage
async function basePrete() { if (!enLigne) return null; if (DB) return DB; try { const { store } = await import('../lib.js?v=19'); await store.ready; return DB = store.db || null } catch (e) { return null } }
// dans le menu Pause : dire si ce téléphone est relié à la base commune (et si c'est l'espace d'essai),
// et si ses envois partent bien. Sur un téléphone, un envoi trop lourd peut rester coincé en tête de file et bloquer tous les suivants :
// le téléphone continue de recevoir, mais plus rien de ce qu'il fait n'arrive chez l'autre.
let BLOQUE = false, rates = 0
async function envoisPartent() { const fs = window.__njFS; if (!DB || !fs || !fs.F.waitForPendingWrites || navigator.onLine === false) return true
  return Promise.race([fs.F.waitForPendingWrites(fs.db).then(() => true, () => true), new Promise(r => setTimeout(() => r(false), 12000))]) }
setInterval(async () => { if (document.hidden) return; const ok = await envoisPartent(); rates = ok ? 0 : rates + 1; BLOQUE = rates >= 2 }, 20000)
async function reparerEnvois() { const fs = window.__njFS; if (!fs) return
  try { await fs.F.terminate(fs.db) } catch (e) { }
  try { await fs.F.clearIndexedDbPersistence(fs.db) } catch (e) { }
  location.replace(location.pathname + location.search.replace(/[?&]reparer=1/, '').replace(/^&/, '?')) }
if (/[?&]reparer=1\b/.test(location.search)) basePrete().then(() => setTimeout(reparerEnvois, 800))
setInterval(() => { const e = document.querySelector('#etatBase'); if (!e) return; const essai = ls.get('nj-cle') === 'essai-claude-verification-2026'
  if (BLOQUE && !e.querySelector('button')) { e.innerHTML = 'TES ENVOIS SONT BLOQUÉS SUR CE TÉLÉPHONE<br><button type="button" style="margin-top:8px">RÉPARER</button>'; const b = e.querySelector('button'); b.onclick = () => { if (b.textContent === 'RÉPARER') return b.textContent = 'APPUIE ENCORE (LE JEU VA SE RECHARGER)'; b.textContent = 'RÉPARATION…'; reparerEnvois() }; return }
  if (BLOQUE) return
  e.textContent = essai ? 'ESPACE D’ESSAI : TU N’ES PAS AVEC L’AUTRE' : DB ? 'RELIÉ À L’AUTRE' : 'PAS ENCORE RELIÉ (CONNEXION)' }, 1500)
function sauver(vite) { E.at = Date.now(); ls.set('nj-jeu2', JSON.stringify(E)); clearTimeout(tSauve); tSauve = setTimeout(async () => { const db = await base(); if (db) db.collection('reglages').doc('jeu-' + WHO).set({ ...E, at: Date.now() }).catch(() => { }) }, vite ? 200 : 4000) }
async function charger() { const db = await base(); if (!db) return
  try { const d = await db.collection('reglages').doc('jeu-' + WHO).get(); if (d && d.at && d.at > (E.at || 0) + 2000) { const { at, ...r } = d; E = { ...ETAT0, ...r }; completer() } } catch (e) { }
  for (const w of ['evan', 'lina']) try { const d = await db.collection('reglages').doc('jeu-perso-' + w).get(); if (d && d.cfg) { Object.assign(CFG[w], d.cfg); ls.set('nj-jeu-perso-' + w, JSON.stringify(CFG[w])) } } catch (e) { } }
async function sauverPerso(w) { ls.set('nj-jeu-perso-' + w, JSON.stringify(CFG[w])); const db = await base(); if (db) db.collection('reglages').doc('jeu-perso-' + w).set({ cfg: CFG[w], at: Date.now() }).catch(() => { }) }

// ---------- son ----------
let AC = null, sonOn = ls.get('nj-jeu-son') !== '0', master = null, amb = null
function audio() { if (AC) return; try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = sonOn ? 1 : 0; master.connect(AC.destination) } catch (e) { } }
export function bip(f, t0, d, v = .12, type = 'sine') { if (!AC) return; const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f; const t = AC.currentTime + t0; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(master); o.start(t); o.stop(t + d + .05) }
function bruit(d, v, f = 800, q = 1, type = 'bandpass', t0 = 0) { if (!AC) return; const b = AC.createBuffer(1, AC.sampleRate * d, AC.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length); const s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; g.gain.value = v; s.buffer = b; s.connect(fl).connect(g).connect(master); s.start(AC.currentTime + t0) }
export const sfx = {
  piece: () => bip(2400, 0, .15, .05),
  clic: () => bip(880, 0, .07, .05, 'square'),
  ok: () => { bip(784, 0, .15, .08); bip(1175, .1, .3, .08) },
  non: () => { bip(220, 0, .2, .08, 'triangle'); bip(196, .12, .25, .08, 'triangle') },
  objet: () => [523, 659, 784, 1047].forEach((f, i) => bip(f, i * .08, .3, .07, 'triangle')),
  quete: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => bip(f, i * .12, .45, .08, 'triangle')),
  noeud: () => { bip(1319, 0, .5, .06); bip(1760, .08, .6, .05) },
  carillon: () => [659, 523, 587, 392, 392, 587, 659, 523].forEach((f, i) => bip(f, i * .32, .9, .08)),
  pas: sol => { const s = { bois: [380, 2.5, .05], pierre: [1400, 1.5, .035], bitume: [900, 1.2, .03], tatami: [300, 1, .03] }[sol] || [900, 1.2, .03]; bruit(.07, s[2], s[0], s[1]) },
  photo: () => { bruit(.05, .25, 3000, .7, 'highpass'); bruit(.06, .2, 1800, .7, 'highpass', .07) },
  porte: () => { bip(140, 0, .25, .1, 'triangle'); bruit(.2, .08, 500, .8) },
  train: () => { for (let i = 0; i < 8; i++) { bruit(.08, .12, 220, 1.5, 'bandpass', i * .45); bruit(.08, .1, 220, 1.5, 'bandpass', i * .45 + .14) } }
}
function ambiance(type) { if (!AC) return; if (amb) { const a = amb; a.g.gain.setTargetAtTime(0, AC.currentTime, .4); setTimeout(() => { try { a.s.stop() } catch (e) { } }, 1500); amb = null } if (!type || type === 'aucune') return
  const len = 4, b = AC.createBuffer(1, AC.sampleRate * len, AC.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * .98 + (Math.random() * 2 - 1) * .02; d[i] = l * 3 }
  const s = AC.createBufferSource(); s.buffer = b; s.loop = true; const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = { gare: 500, rue: 700, int: 260, bar: 380, toit: 900, train: 200 }[type] || 500; const g = AC.createGain(); g.gain.value = 0; g.gain.setTargetAtTime({ gare: .5, rue: .45, int: .2, bar: .3, toit: .5, train: .9 }[type] || .3, AC.currentTime, .6); s.connect(f).connect(g).connect(master); s.start(); amb = { s, g, type } }
let tAmb = 0
function ambianceDetails(dt) { if (!AC || !amb) return; tAmb -= dt; if (tAmb > 0) return; tAmb = 3 + Math.random() * 7
  if (amb.type === 'bar') { const n = [261, 311, 349, 392, 466, 523][(Math.random() * 6) | 0]; for (let i = 0; i < 3; i++) bip(n * [1, 1.25, 1.5][i], i * .02, 1.6, .02, 'triangle') }
  if (amb.type === 'rue' && Math.random() < .4) bip(1900 + Math.random() * 400, 0, .08, .012)
  if (amb.type === 'gare' && Math.random() < .25) { bip(988, 0, .3, .02); bip(784, .3, .4, .02) }
  if (amb.type === 'toit' && Math.random() < .5) bruit(1.5, .06, 300, .5, 'lowpass') }

// ---------- interface ----------
const UI = document.createElement('div'); UI.id = 'ui'
UI.innerHTML = `<div id="hud"><div id="lieu"><i>F</i><div><b></b><small></small></div></div><div class="btns"><button class="bt rond" id="bRetour" type="button" aria-label="Retour">↩</button><button class="bt rond" id="bMetro" type="button" aria-label="Métro">🚇</button><button class="bt rond" id="bCarte" type="button" aria-label="Carte">🗺</button><button class="bt rond" id="bPhoto" type="button" aria-label="Photo">📷</button><button class="bt rond" id="bCarnet" type="button" aria-label="Carnet">📒</button><button class="bt rond" id="bPause" type="button" aria-label="Pause">Ⅱ</button></div></div>
<div id="obj"></div><div id="bourse"></div>
<div id="joy"><b></b></div>
<div id="act"><button type="button" id="bA">A</button><span id="aLab"></span></div>
<div id="dlg"><span class="qui">LINA</span><div id="dTxt"></div><div id="dRep"><input id="dIn" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Ta réponse"><button type="button" id="dOk">OK</button></div><span class="suite">▼</span></div>
<div id="banniere"><small></small><b></b></div>
<div id="carnet" class="ov"><div class="tete"><b>帳 · LE CARNET</b><button type="button" class="x">✕</button></div><div class="onglets"></div><div class="corps"></div></div>
<div id="pause" class="ov"><div class="milieu"><h2>Ⅱ PAUSE</h2><p class="quijoue">TU JOUES DU CÔTÉ DE <b>${WHO === 'lina' ? 'LINA' : 'EVAN'}</b></p><p class="quijoue" id="etatBase"></p><button type="button" data-p="reprendre">REPRENDRE</button><button type="button" data-p="ici">♪ LA MUSIQUE D’ICI</button><button type="button" data-p="gare">RETOUR À LA GARE</button><button type="button" data-p="perso">MON PERSONNAGE</button><button type="button" data-p="son"></button><button type="button" data-p="joy"></button><button type="button" data-p="plan">LE PLAN DES LIGNES</button><button type="button" data-p="carte">NOTRE CARTE</button><button type="button" data-p="batir">CONSTRUIRE ICI</button><button type="button" data-p="aide">AIDE · UN PROBLÈME ?</button><button type="button" data-p="essentiel">L’ESSENTIEL (RESTOS, LIVRES, FILMS, PLAYLISTS)</button><button type="button" data-p="nous">NOUS DEUX (PARLER, RENDEZ-VOUS)</button><button type="button" data-p="outils">LE SITE (LABO, MAGASIN…)</button><button type="button" data-p="site">QUITTER LE JEU</button></div></div>
<div id="plan" class="ov"><div class="tete"><b>路線図 · OÙ ON VA</b><button type="button" class="x">✕</button></div><p class="sous"></p><div class="corps"></div></div>
<div id="studio" class="ov"><div class="tete"><b>鏡 · LE MIROIR</b><button type="button" class="x">✓ FINI</button></div><div class="qui"></div><div class="corps"></div></div>
<div id="viseur"><div class="cadre"><i></i><i></i><i></i><i></i></div><div class="info">GR II · 28 mm · f/2.8 · ISO 400</div><div class="mis"></div><button type="button" id="bDecl" aria-label="Déclencher"></button><button type="button" id="bSortiePh" class="bt">✕ SORTIR</button></div>
<div id="flash"></div>
<div id="fondu"><b></b><small></small></div>`
document.body.appendChild(UI)
// les marges de l'écran (encoche, barre d'état), pour placer les bulles
const sonde = document.createElement('div'); sonde.style.cssText = 'position:fixed;inset:0;pointer-events:none;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'; document.body.appendChild(sonde)
const safe = () => { const c = getComputedStyle(sonde); window.__safe = { t: parseFloat(c.paddingTop) || 0, r: parseFloat(c.paddingRight) || 0, b: parseFloat(c.paddingBottom) || 0, l: parseFloat(c.paddingLeft) || 0 } }; safe(); addEventListener('resize', safe)
const fondu = $('#fondu')
export const noir = (on, a = '', b = '') => new Promise(r => { fondu.querySelector('b').textContent = a; fondu.querySelector('small').textContent = b; fondu.classList.toggle('off', !on); setTimeout(r, on ? 650 : 500) })
function ici() { if (!L || L.fixe) return; const S = /SORTIR|LA GARE|DESCENDRE|MONTER|L’ÉTAGE|LA RUE|ENTRER|NOS CHAMBRES|SORTIE/
  const l = (L.choses || []).filter(c => c.r > 0 && (!c.si || c.si())).map(c => ({ c, d: Math.hypot(c.x - pos.x, c.z - pos.z) })).sort((a, b) => (S.test(b.c.lab) - S.test(a.c.lab)) || a.d - b.d)
  ctx.panneau(`${L.nom[0]} · ICI`, [['i', '']], (k, C) => { C.innerHTML = `<p class="aide">Tout ce qu’on peut faire ici. « Y aller » te fait marcher jusque-là.</p><div class="sons">${l.map(({ c }, i) => `<div class="ligne" style="display:flex;align-items:center;gap:8px"><span style="flex:1"><b>${S.test(c.lab) ? '🚪 ' : '◆ '}${c.lab}</b>${c.aide ? `<br><small style="opacity:.75">${c.aide}</small>` : ''}</span><button type="button" class="mot" data-g="${i}">Y ALLER</button><button type="button" class="mot" data-f="${i}">FAIRE</button></div>`).join('')}</div>`
    C.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { ctx.fermerPanneau(); allerVers(l[+b.dataset.g].c.x, l[+b.dataset.g].c.z) })
    C.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { ctx.fermerPanneau(); const c = l[+b.dataset.f].c; c.act() }) }) }
// une barre de boutons, comme sur le site, pour les lieux qui en ont une (le labo)
function barre(l) { let b = $('#barre'); if (!b) { b = document.createElement('div'); b.id = 'barre'; document.body.appendChild(b) }
  const ch = (l.barre && l.choses || []).filter(c => c.bar).sort((a, b) => a.bar - b.bar); b.classList.toggle('on', !!ch.length); if (!ch.length) return b.innerHTML = ''
  b.innerHTML = ch.map((c, i) => `<button type="button" data-b="${i}"><b>${c.lab}</b><i>${c.aide || ''}</i></button>`).join('')
  b.onclick = e => { const t = e.target.closest('[data-b]'); if (t && !ouvert()) { sfx.clic(); ch[+t.dataset.b].act() } } }
function setLieu([kj, nm, c, k]) { const l = $('#lieu'); l.style.setProperty('--c', c); l.querySelector('i').textContent = k; l.querySelector('b').textContent = kj; l.querySelector('small').textContent = nm }
let bloque = true
const ouvert = () => [...document.querySelectorAll('.ov')].some(o => o.classList.contains('on')) || photo.on || $('#dlg').classList.contains('on')
function montre(id, on) { $(id).classList.toggle('on', on); majCommandes() }
function majCommandes() { const o = ouvert() || !L || (L.fixe && !L.conduite); $('#joy').style.visibility = o ? 'hidden' : ''; $('#hud').classList.toggle('on', !photo.on && !$('#studio').classList.contains('on') && !!L) }

// dialogues
let dQ = [], dFin = null, dTimer = 0, dQui = 'LINA', dRep = null
export function dire(lignes, apres, qui = 'LINA') { dQ = [...lignes]; dFin = apres || null; dQui = qui; dRep = null; $('#dRep').style.display = 'none'; montre('#dlg', true); suiteDlg() }
function suiteDlg() { clearInterval(dTimer); const t = dQ.shift(); if (t == null) { montre('#dlg', false); const f = dFin; dFin = null; f && f(); return }
  $('#dlg .qui').textContent = dQui; $('#dlg .qui').style.background = dQui === 'LINA' ? '#e8283a' : dQui === 'EVAN' ? '#2b3a5a' : '#3a3438'
  const el = $('#dTxt'); el.textContent = ''; el._plein = t; let i = 0; dTimer = setInterval(() => { el.textContent = t.slice(0, ++i); if (i % 3 === 0) bip(dQui === 'LINA' ? 620 + Math.random() * 60 : 300 + Math.random() * 40, 0, .03, .02, 'square'); if (i >= t.length) clearInterval(dTimer) }, 26) }
$('#dlg').addEventListener('pointerdown', e => { if (e.target.closest('#dRep')) return; e.stopPropagation(); if (dRep) return; const el = $('#dTxt'); if (el.textContent.length < (el._plein || '').length) { clearInterval(dTimer); el.textContent = el._plein } else suiteDlg() })
// une question avec réponse à taper
export function demander(texte, verif, ok, qui = 'LINA') { dQ = []; dFin = null; dQui = qui; montre('#dlg', true); $('#dlg .qui').textContent = qui; const el = $('#dTxt'); clearInterval(dTimer); el.textContent = texte; el._plein = texte; $('#dRep').style.display = 'flex'; const inp = $('#dIn'); inp.value = ''; setTimeout(() => inp.focus(), 50)
  dRep = () => { const v = inp.value.trim(); if (!v) { dRep = null; $('#dRep').style.display = 'none'; montre('#dlg', false); return } if (verif(v)) { sfx.ok(); dRep = null; $('#dRep').style.display = 'none'; inp.blur(); ok() } else { sfx.non(); el.textContent = 'Non, réessaie. ' + texte; inp.select() } } }
$('#dOk').onclick = () => dRep && dRep(); $('#dIn').addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') dRep && dRep() }); $('#dIn').addEventListener('blur', () => scrollTo(0, 0))
let tBan = 0
export function banniere(petit, grand, son = 'objet') { const b = $('#banniere'); b.querySelector('small').textContent = petit; b.querySelector('b').textContent = grand; b.classList.add('on'); sfx[son] && sfx[son](); vibre(30); clearTimeout(tBan); tBan = setTimeout(() => b.classList.remove('on'), 3200) }
const vibre = ms => { try { navigator.vibrate && navigator.vibrate(ms) } catch (e) { } }

// ---------- quêtes ----------
function compte(q) { return q.compte === 'noeuds' ? E.n.length : q.compte === 'enigmes' ? E.e.length : q.compte === 'photos' ? Object.keys(E.ph).length : 0 }
const chapOk = c => WHO === 'lina' || A.chapitreOuvert(c)
export function ev(etape) { let rien = true
  for (const q of QUETES) { if (E.fini[q.id]) continue; const st = E.q[q.id] || (E.q[q.id] = {}); for (const [id] of q.etapes) if (id === etape && !st[id] && !q.compte) { st[id] = 1; rien = false }
    const fait = q.compte ? compte(q) >= q.total : q.etapes.every(([id]) => st[id]); if (fait) { E.fini[q.id] = 1; rien = false; setTimeout(() => { banniere('クエスト完了 · QUÊTE TERMINÉE', q.nom, 'quete'); gagner(10); setTimeout(() => dire([BRAVO[q.id]]), 1800); verifierFin() }, 600) } }
  chapEtape(etape); majObjectif(); if (!rien) sauver() }
// une action du joueur : compte, quêtes du jour, chapitres, succès
export function action(id) { E.cpt[id] = (E.cpt[id] || 0) + 1; jourEtape('a:' + id); chapEtape('a:' + id); ev(id); succes(); sauver() }
function chapEtape(code) { for (const c of A.CHAPITRES) { if (!chapOk(c) || E.chap[c.id]) continue
    for (const q of c.quetes) { const st = E.cq[q.id] || (E.cq[q.id] = {}); if (st.fini) continue; let ch = false
      for (const [k] of q.et) if (k === code && !st[k]) { st[k] = 1; ch = true }
      if (ch) { if (q.et.every(([k]) => st[k])) { st.fini = 1; setTimeout(() => { banniere(`${c.kj} · QUÊTE TERMINÉE`, q.nom, 'quete'); gagner(15) }, 700) } else setTimeout(() => banniere(`${c.kj} · ${q.nom}`, 'Étape suivante', 'ok'), 500) } }
    if (c.quetes.every(q => E.cq[q.id] && E.cq[q.id].fini)) { E.chap[c.id] = 1; setTimeout(() => { banniere('章 · CHAPITRE TERMINÉ', c.nom, 'quete'); gagner(40); succes() }, 2600) } } }
function jourNeuf() { const id = A.jourId(); if (E.jour.id === id) return; const hier = A.jourId(new Date(Date.now() - 864e5)); if (E.jour.id && E.jour.faits.length >= 3) { } E.jour = { id, faits: [], bonus: 0 }; E.pj = E.pj.filter(x => x.includes(id)) }
function jourEtape(code) { jourNeuf(); const q = A.quetesDuJour(); if (!q.some(([k]) => k === code) || E.jour.faits.includes(code)) return; E.jour.faits.push(code); gagner(5); setTimeout(() => banniere(`今日 · QUÊTE DU JOUR ${E.jour.faits.length}/3`, q.find(([k]) => k === code)[1], 'ok'), 300)
  if (E.jour.faits.length >= 3 && !E.jour.bonus) { E.jour.bonus = 1; E.cpt.jours = (E.cpt.jours || 0) + 1; const hier = A.jourId(new Date(Date.now() - 864e5)); E.serie = E.dernier === hier ? E.serie + 1 : 1; E.dernier = A.jourId(); E.serieMax = Math.max(E.serieMax || 0, E.serie); gagner(10 + Math.min(20, E.serie)); setTimeout(() => { banniere(`今日 · JOURNÉE FINIE · ${E.serie} JOUR${E.serie > 1 ? 'S' : ''} D’AFFILÉE`, `+${10 + Math.min(20, E.serie)} pièces`, 'quete'); succes() }, 2400) } }
export function gagner(n) { E.pieces += n; E.cpt.gain = (E.cpt.gain || 0) + n; majPieces() }
function majPieces() { const b = document.getElementById('bourse'); if (b) b.textContent = '¥' + (E.pieces * 5) }
function succes() { for (const [id, nom, txt, f] of A.SUCCES) { if (E.succ[id]) continue; let ok = false; try { ok = f(E) } catch (e) { } if (ok) { E.succ[id] = Date.now(); setTimeout(() => banniere('実績 · SUCCÈS', nom, 'quete'), 1200 + Math.random() * 1500) } } }
function verifierFin() { if (QUETES.every(q => E.fini[q.id]) && !E.vu.fin) { E.vu.fin = 1; sauver(true); setTimeout(() => dire(['T’as tout fini, toute la ville, toutes les quêtes.', 'Je l’ai construite pour toi, morceau par morceau, et maintenant t’en connais chaque coin.', 'Reviens quand tu veux, je serai là.']), 6000) } }
function objectif() { for (const c of A.CHAPITRES) { if (!chapOk(c) || E.chap[c.id]) continue; for (const q of c.quetes) { const st = E.cq[q.id] || {}; if (st.fini) continue; const e = q.et.find(([k]) => !st[k]); if (e && QUETES.slice(0, 2).every(x => E.fini[x.id])) return `${c.kj} ${e[1]}` } }
  for (const q of QUETES) { if (E.fini[q.id] || q.compte) continue; const st = E.q[q.id] || {}; const e = q.etapes.find(([id]) => !st[id]); if (e) return e[1] } jourNeuf(); const dj = A.quetesDuJour().find(([k]) => !E.jour.faits.includes(k)); if (dj) return '今日 ' + dj[1]; const q = QUETES.find(q => !E.fini[q.id]); return q ? `${q.etapes[0][1]} · ${compte(q)}/${q.total}` : '' }
function majObjectif() { const o = objectif(); $('#obj').textContent = o ? '◆ ' + o : ''; $('#obj').style.display = o ? '' : 'none' }
export function donner(id) { if (E.sac[id]) return; E.sac[id] = 1; const o = OBJETS[id]; banniere('ちょうだい · DANS TON SAC', `${o[0]} ${o[1]}`); sauver() }
export function enigme(id, qui = 'LINA') { if (E.e.includes(id)) { dire(['Celle-là tu l’as déjà trouvée.'], null, qui); return } demander(ENIGMES[id].q, v => bonne(id, v), () => { E.e.push(id); montre('#dlg', false); banniere(`謎 · ÉNIGME ${E.e.length}/12`, 'Bien joué'); ev('enigmes'); sauver() }, qui) }

// ---------- carnet ----------
let onglet = 'jour'
const OUTILS = [
  ['chambre-noire.html', '暗室', 'LA CHAMBRE NOIRE', 'Le labo photo complet. En bas, un bouton par meuble (l’appareil, le noir, la cuve, la chimie, l’agrandisseur…). Chaque meuble explique chaque étape, et le cahier les reprend toutes.', () => chambreOk()],
  ['magasin.html', '家具', 'LE MAGASIN', 'Acheter et fabriquer les meubles, puis les poser dans la maison. Il s’ouvre une fois les énigmes de la cuisine résolues.', ],
  ['cuisine.html', '台所', 'LA CUISINE', 'Les recettes, le frigo, les énigmes de la cuisine.', () => cuisineOk()],
  ['studio.html', '工房', 'SOUS LA CUISINE', 'Le chantier du studio, qui ouvre la chambre noire.', () => studioOk()],
  ['carte.html', '地図', 'NOS COORDONNÉES', 'La carte avec nos restos, nos adresses et les photos de chaque endroit.'],
  ['photos.html', '写真', 'NOS PHOTOS', 'Toutes les photos, en grand.'],
  ['vues.html', '二重', 'LES DEUX VUES', 'La double exposition, une photo de chaque côté.'],
  ['salle.html', '映画', 'LA SALLE', 'Le cinéma, nos films et la liste à voir.'],
  ['musique.html', '音楽', 'SATURNE', 'Notre musique et nos playlists, avec les pochettes.'],
  ['titan.html', '耳', 'TITAN', 'Ce qu’on écoute chacun.'],
  ['interstellar.html', '喫茶', 'LE KISSA', 'Le café de Saturne.'],
  ['journal.html', '糸', 'LE FIL ROUGE', 'Le journal et les lettres.'],
  ['chambres.html', '部屋', 'NOS CHAMBRES', 'Les chambres et les livres.'],
  ['carnet.html', '星座', 'LES CONSTELLATIONS', 'Le ciel et les constellations.'],
  ['cabine.html', '電話', 'LA CABINE', 'La cabine pour s’appeler.'],
  ['cadeaux.html', '宝箱', 'LE COFFRE', 'Ce qu’on a trouvé et gardé.'],
  ['voiture.html', '地球', 'LA TERRE', 'La voiture et la route.'],
  ['annee', '年', 'NOTRE ANNÉE', 'L’année au Japon, les mois passés et nos souvenirs.'],
  ['index.html?site', '站', 'LE SITE D’AVANT', 'L’accueil du site, comme avant.']]
function outils(C) { C.innerHTML = `<p class="aide">Toutes les pages du site, comme avant, avec leurs boutons et leurs explications. Elles s’ouvrent par-dessus le jeu, la croix en haut ramène ici.</p><div class="sons">${OUTILS.map(([h, kj, n, d, ok, pas], i) => { const o = !ok || ok(); return `<div class="ligne" style="display:flex;align-items:center;gap:8px"><span style="flex:1"><b>${kj} · ${n}</b><br><small style="opacity:.8">${o ? d : (pas || 'Pas encore ouvert.')}</small></span>${o ? `<button type="button" class="mot" data-h="${i}">OUVRIR</button>` : '<small>🔒</small>'}</div>` }).join('')}</div>`
  C.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { sfx.clic(); const [h, kj, n] = OUTILS[+b.dataset.h]; montre('#carnet', false); const nat = { 'musique.html': 'jukebox', 'interstellar.html': 'kissa', 'journal.html': 'lettres', 'carnet.html': 'constellations', 'cabine.html': 'cabine', 'cadeaux.html': 'coffre', 'chambres.html': 'mesLivres', 'cuisine.html': 'cuisine', 'vues.html': 'deuxVues', 'voiture.html': 'gps', 'salle.html': 'borneCinema', 'titan.html': 'ecoutes', 'annee': 'notreAnnee' }[h]; if (nat && ctx[nat]) { montre('#pause', false); ctx[nat]() } else if (h === 'studio.html' || h === 'magasin.html') { montre('#pause', false); import(h === 'studio.html' ? './studio3d.js?v=1797620459' : './magasin3d.js?v=1797620459').then(m => m.ouvrir()) } else if (h === 'chambre-noire.html') { montre('#pause', false); aller('cn-jeu', 'debut') } else partir(h, n, kj) }) }
const ESSENTIEL = [['carte', '地図', 'NOS RESTOS'], ['photos', '写真', 'NOS PHOTOS SUR LA CARTE'], ['livres', '本', 'NOS LIVRES'], ['films', '映画', 'NOS FILMS · LETTERBOXD'], ['musique', '音', 'NOS PLAYLISTS'], ['ecoutes', '聴', 'NOS ÉCOUTES'], ['lettres', '糸', 'NOS LETTRES']]
function essentiel(k) { montre('#carnet', false); montre('#pause', false); ({ photos: () => ctx.cartePhotos(), carte: () => ctx.carte(), livres: () => ctx.mesLivres ? ctx.mesLivres() : ctx.aller('chambres', 'debut'), films: () => ctx.borneCinema(), musique: () => ctx.jukebox(), ecoutes: () => ctx.ecoutes(), lettres: () => ctx.lettres() })[k]() }
const TUILES = [['nous', '話', 'NOUS DEUX', () => 'se parler, rendez-vous'], ...(WHO === 'lina' ? [['suivi', '彼', 'OÙ EN EST EVAN', () => 'visible seulement de ton côté']] : []), ['salon', '和', 'LA SALLE POUR SE PARLER', () => 'dire les non-dits, ensemble'], ['recomp', '褒美', 'LES RÉCOMPENSES', () => 'vêtements à gagner'], ['kanji', '漢字', 'LES KANJI', () => 'réviser chaque jour'], ['quiz', '謎', 'LES ÉNIGMES DE LA VILLE', () => 'des « ? » dans toute la ville'], ['site', '道具', 'LE SITE', () => 'labo, magasin, carte…'], ['jour', '今日', 'AUJOURD’HUI', () => `${E.jour.faits.length}/3 quêtes du jour`], ['chap', '章', 'CHAPITRES', () => `${A.CHAPITRES.filter(c => E.chap[c.id]).length} finis`], ['mysteres', '謎', 'MYSTÈRES', () => `${Object.keys(E.mys || {}).length}/10`], ['quetes', '旅', 'QUÊTES', () => `${QUETES.filter(q => E.fini[q.id]).length}/${QUETES.length}`], ['tampons', '印', 'TAMPONS', () => `${Object.keys(E.tp).length}/${Object.keys(A.STATIONS).length}`], ['sac', '鞄', 'MON SAC', () => `¥${E.pieces * 5}`], ['enigmes', '問', 'ÉNIGMES', () => `${E.e.length}/12`], ['photos', '写', 'PHOTOS', () => `${Object.keys(E.ph).length}/5`], ['succes', '★', 'SUCCÈS', () => `${Object.keys(E.succ).length}/${A.SUCCES.length}`]]
function carnet(o = 'accueil') { if (o === 'accueil') { jourNeuf(); $('#carnet .onglets').innerHTML = ''; $('#carnet .corps').innerHTML = `<div class="essentiel"><small>必需 · L’ESSENTIEL, POUR LA VRAIE VIE</small><div>${ESSENTIEL.map(([k, kj, n]) => `<button type="button" data-e="${k}"><i>${kj}</i><b>${n}</b></button>`).join('')}</div></div><div class="tuiles-c">${TUILES.map(([k, kj, n, f]) => `<button type="button" data-o="${k}"><i>${kj}</i><b>${n}</b><small>${f()}</small></button>`).join('')}</div>`; $('#carnet .corps').querySelectorAll('[data-e]').forEach(b => b.onclick = () => { sfx.clic(); essentiel(b.dataset.e) }); $('#carnet .corps').querySelectorAll('[data-o]').forEach(b => b.onclick = () => { sfx.clic(); carnet(b.dataset.o) }); return montre('#carnet', true) }
  onglet = o; jourNeuf(); const C = $('#carnet .corps'), O = $('#carnet .onglets')
  O.innerHTML = '<button type="button" data-o="accueil" class="retourc">← LE CARNET</button>'; O.querySelector('button').onclick = () => { sfx.clic(); carnet('accueil') }; if (0) O.innerHTML = [['jour', 'AUJOURD’HUI'], ['chap', 'CHAPITRES'], ['quetes', 'QUÊTES'], ['tampons', 'TAMPONS'], ['sac', 'SAC'], ['mysteres', 'MYSTÈRES'], ['enigmes', 'ÉNIGMES'], ['photos', 'PHOTOS'], ['succes', 'SUCCÈS']].map(([k, n]) => `<button type="button" data-o="${k}" class="${k === o ? 'on' : ''}">${n}</button>`).join('')
  if (o === 'site') { outils(C); return montre('#carnet', true) }
  if (o === 'salon') { montre('#carnet', false); aller('salon', 'debut', ['話', 'LA SALLE POUR SE PARLER']); return }
  if (o === 'kanji') { montre('#carnet', false); ctx.kanji && ctx.kanji(); return }
  if (o === 'suivi') { WHO === 'lina' && ctx.suivi ? ctx.suivi(C) : (C.innerHTML = ''); return montre('#carnet', true) }
  if (o === 'recomp') { ctx.recompenses ? ctx.recompenses(C) : (C.innerHTML = ''); return montre('#carnet', true) }
  if (o === 'quiz') { ctx.carnetEnigmes ? ctx.carnetEnigmes(C) : (C.innerHTML = ''); return montre('#carnet', true) }
  if (o === 'nous') { montre('#carnet', false); return ctx.nous && ctx.nous('parler') }
  const et = (ok, n) => `<div class="et${ok ? ' ok' : ''}">${ok ? '☑' : '☐'} ${n}</div>`
  if (o === 'jour') { const q = A.quetesDuJour(), pj = A.piecesDuJour(), f = A.FETES.filter(([k]) => A.saison()[k])
    C.innerHTML = `<div class="q"><div class="qt"><span>今日</span><b>Les quêtes du jour</b><em>${A.jourId()}</em></div>${q.map(([k, n]) => et(E.jour.faits.includes(k), n)).join('')}<small>5 pièces par quête, et un bonus quand les trois sont faites.</small></div>
    <div class="q"><div class="qt"><span>五円</span><b>Les pièces du jour</b></div>${et(pj.every(p => E.pj.includes(p.id)), `Trois pièces de 5 yen brillent quelque part · ${pj.filter(p => E.pj.includes(p.id)).length}/3`)}<small>Elles changent de place tous les jours.</small></div>
    <div class="q"><div class="qt"><span>連続</span><b>${E.serie || 0} jour${(E.serie || 0) > 1 ? 's' : ''} d’affilée</b><em>RECORD ${E.serieMax || 0}</em></div><small>Ta bourse · ¥${E.pieces * 5} (${E.pieces} pièces de 5 yen). La machine à capsules est au konbini, les omamori au sanctuaire.</small></div>
    ${f.map(([k, n, t]) => `<div class="q fini"><div class="qt"><span>祭</span><b>${n}</b></div><small>${t}</small></div>`).join('')}` }
  if (o === 'chap') C.innerHTML = A.CHAPITRES.map(c => { const ok = chapOk(c); if (!ok) return `<div class="q" style="opacity:.45"><div class="qt"><span>${c.kj}</span><b>· · ·</b><em>${['', 'JANV', 'FÉVR', 'MARS', 'AVRIL', 'MAI', 'JUIN', 'JUIL', 'AOÛT', 'SEPT', 'OCT', 'NOV', 'DÉC'][c.mois[1]]} ${c.mois[0]}</em></div><small>Ce chapitre s’ouvre plus tard.</small></div>`
    return `<div class="q${E.chap[c.id] ? ' fini' : ''}"><div class="qt"><span>${c.kj}</span><b>${c.nom}</b>${E.chap[c.id] ? '<em>完了 FINI</em>' : ''}</div><small>${c.lettre.join(' ')}</small>${c.quetes.map(q => { const st = E.cq[q.id] || {}; const i0 = q.et.findIndex(([k]) => !st[k]); return `<div style="margin-top:8px"><b style="font:700 12px -apple-system,sans-serif">${st.fini ? '☑' : '◇'} ${q.nom}</b>${q.et.map(([k, n], i) => i0 >= 0 && i > i0 ? '' : et(st[k], n)).join('')}${i0 >= 0 && i0 < q.et.length - 1 ? '<div class="et">· · ·</div>' : ''}</div>` }).join('')}</div>` }).join('')
  if (o === 'tampons') C.innerHTML = `<div class="grille">${Object.entries(A.STATIONS).map(([k, [kj, n]]) => `<div class="it${E.tp[k] ? '' : ' vide'}" style="text-align:center"><span style="display:inline-flex;width:70px;height:70px;border-radius:50%;border:3px solid ${E.tp[k] ? '#e8283a' : '#555'};color:${E.tp[k] ? '#e8283a' : '#555'};align-items:center;justify-content:center;font:900 ${kj.length > 3 ? 14 : 20}px serif;text-align:center;line-height:1;transform:rotate(${(k.length * 7) % 20 - 10}deg)">${kj}</span><b>${n}</b><small>${E.tp[k] ? new Date(E.tp[k]).toLocaleDateString('fr-FR') : 'pas encore'}</small></div>`).join('')}</div>`
  if (o === 'quetes') C.innerHTML = QUETES.map(q => { const st = E.q[q.id] || {}, f = E.fini[q.id]; return `<div class="q${f ? ' fini' : ''}"><div class="qt"><span>${q.kj}</span><b>${q.nom}</b>${f ? '<em>完了 FINI</em>' : ''}</div>${q.compte ? `<div class="bar"><i style="width:${100 * compte(q) / q.total}%"></i></div><small>${q.etapes[0][1]} · ${compte(q)}/${q.total}</small>` : q.etapes.map(([id, n]) => et(st[id], n)).join('')}</div>` }).join('')
  if (o === 'sac') C.innerHTML = `<div class="grille">${Object.keys(OBJETS).map(k => E.sac[k] ? `<div class="it"><span>${OBJETS[k][0]}</span><b>${OBJETS[k][1]}</b><small>${OBJETS[k][2]}</small></div>` : `<div class="it vide"><span>?</span><b>· · ·</b></div>`).join('')}
    ${Object.entries(A.OBJETS_CACHES).filter(([k]) => E.obj[k]).map(([k, o]) => `<div class="it"><span>✦</span><b>${o.nom}</b><small>Trouvé le ${new Date(E.obj[k]).toLocaleDateString('fr-FR')}</small></div>`).join('')}
    <div class="it"><span>🪢</span><b>Nœuds du fil · ${E.n.length}/12</b><small>Ils brillent en rouge, quelque part dans la ville.</small></div><div class="it"><span>⛩️</span><b>Omamori · ${E.om.length}/12</b><small>${E.om.join(', ') || 'Au sanctuaire, un par mois.'}</small></div><div class="it"><span>🎐</span><b>Capsules · ${A.GACHA.filter(g => E.deb[g[0] + ':' + g[1]]).length}/${A.GACHA.length}</b><small>Ce que t’as gagné se met devant le miroir.</small></div></div>`
  if (o === 'enigmes') C.innerHTML = `<p class="aide">${E.e.length} sur 12. Les autres sont quelque part dans la ville.</p>` + Object.keys(ENIGMES).filter(k => E.e.includes(k)).map((k, i) => `<div class="en ok"><b>✓</b><span>${ENIGMES[k].q}</span><em>${ENIGMES[k].r[0]}</em></div>`).join('')
  if (o === 'mysteres') C.innerHTML = ctx.mysteresCarnet ? ctx.mysteresCarnet() : ''
  if (o === 'photos') { const ph = mesPhotos(); C.innerHTML = `<div class="mis"><div>${Object.keys(E.ph).length} photos réussies sur 5. Les sujets se trouvent en se promenant.</div>${Object.entries(PHOTOS).filter(([k]) => E.ph[k]).map(([k, p]) => `<div class="ok">☑ ${p.nom}</div>`).join('')}</div><div class="album">${ph.length ? ph.map(u => `<img src="${u}" alt="">`).join('') : '<p class="aide">Tes photos du jeu arrivent ici.</p>'}</div>` }
  if (o === 'succes') { const n = Object.keys(E.succ).length; C.innerHTML = `<p class="aide">${n} sur ${A.SUCCES.length}</p>` + A.SUCCES.map(([id, nom, t]) => `<div class="en${E.succ[id] ? ' ok' : ''}"><b>${E.succ[id] ? '★' : '☆'}</b><span><b style="color:inherit;font-family:inherit">${nom}</b><br>${t}</span></div>`).join('') }
  montre('#carnet', true) }
$('#bCarnet').onclick = () => { sfx.clic(); carnet() }
$('#carnet .x').onclick = () => { sfx.clic(); montre('#carnet', false) }

// ---------- pause ----------
const majSon = () => $('#pause [data-p=son]').textContent = 'SON · ' + (sonOn ? 'OUI' : 'NON')
majSon()
$('#bPause').onclick = () => { sfx.clic(); montre('#pause', true) }
$('#pause').addEventListener('click', e => { const p = e.target.dataset && e.target.dataset.p; if (!p) { if (e.target.id === 'pause') montre('#pause', false); return } sfx.clic()
  if (p === 'reprendre') montre('#pause', false)
  if (p === 'gare') { montre('#pause', false); aller('gare', 'quai', ['赤い糸駅', 'LA GARE']) }
  if (p === 'joy') { ls.set('nj-jeu-joy', ls.get('nj-jeu-joy') === 'non' ? 'oui' : 'non'); return majJoy() }
  if (p === 'son') { sonOn = !sonOn; ls.set('nj-jeu-son', sonOn ? '1' : '0'); if (master) master.gain.value = sonOn ? 1 : 0; majSon() }
  if (p === 'perso') { montre('#pause', false); miroir() }
  if (p === 'plan') { montre('#pause', false); ouvrirPlan(false) }
  if (p === 'carte') { montre('#pause', false); ctx.carte() }
  if (p === 'ici') { montre('#pause', false); ctx.musiqueIci && ctx.musiqueIci() }
  if (p === 'batir') { montre('#pause', false); ctx.carton() }
  if (p === 'aide') { montre('#pause', false); return ctx.panneau('助 · AIDE', [], (k, C) => { C.innerHTML = `<div class="lv-sec"><b>SE DÉPLACER</b><small>Le joystick, ou glisse le doigt n’importe où sur l’écran, ou touche le sol pour y aller. En voiture : les pédales à droite, la moitié gauche de l’écran est le volant, et le pilote auto.</small></div>
      <div class="lv-sec"><b>RETROUVER LES CHOSES</b><small>Le nom du lieu en haut à gauche liste tout ce qu’on peut faire ici. ↩ revient au lieu d’avant, 🚇 ouvre le plan du métro, 📒 le carnet avec l’essentiel (restos, livres, films, playlists).</small></div>
      <div class="lv-sec"><b>BLOQUÉ SUR UNE ÉNIGME ?</b><small>Chaque énigme et chaque mystère a un bouton « un indice ». Les habitants en donnent aussi, demande-leur.</small></div>
      <button type="button" class="gros" data-sg>SIGNALER UN PROBLÈME</button><button type="button" class="gros sec" data-rl>RECHARGER LE JEU</button><p class="aide">Si quelque chose bug ou s’affiche mal, signale-le. Une image du jeu à ce moment-là est jointe toute seule, avec tout le contexte technique. Tu peux ajouter des captures d’écran de ton téléphone.</p>`
      C.querySelector('[data-sg]').onclick = () => { ctx.fermerPanneau(); const cap = capture(); import('../signaler.js?v=2').then(m => m.ouvrir('Le jeu · ' + (L ? L.nom[0] + ' ' + L.nom[1] : ''), [cap])).catch(() => { }) }
      C.querySelector('[data-rl]').onclick = () => { sauver(true); location.replace('jeu.html?u=' + Date.now() + (/lina-[0-9a-f]+/.test(location.search) ? '&' + location.search.match(/lina-[0-9a-f]+/)[0] : '')) } }) }
  if (p === 'essentiel') { montre('#pause', false); return carnet() }
  if (p === 'nous') { montre('#pause', false); return ctx.nous && ctx.nous('parler') }
  if (p === 'outils') { montre('#pause', false); return carnet('site') }
  if (p === 'site') { sauver(true); location.href = 'index.html?site' } })

// ---------- plan des lignes ----------
// le plan de métro dessiné : toutes les lignes passent par la gare, on fait glisser, on zoome, on touche sa station
const HUB = [200, 290]
const PLAN_XY = { F: [[55, 135], [125, 135], [260, 395], [345, 470]], S: [[45, 290], [118, 290], [295, 290], [352, 290]], V: [[70, 480], [135, 410], [275, 185], [350, 115]], M: [[200, 70], [200, 175], [200, 468], [200, 520]] }
const TRACE = { F: [[55, 135], [125, 135], [125, 235], HUB, [260, 395], [345, 470]], S: [[45, 290], [118, 290], HUB, [295, 290], [352, 290]], V: [[70, 480], [135, 410], HUB, [275, 185], [350, 115]], M: [[200, 70], [200, 175], HUB, [200, 468], [200, 520]] }
const chemin = pts => pts.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ')
let trajet = null
export const trajetEnAttente = () => { const t = trajet; trajet = null; return t }
export function ouvrirPlan(voyage = true) { const C = $('#plan .corps'); $('#plan .sous').textContent = voyage ? 'Touche ta station, le train t’y emmène. Fais glisser pour te déplacer, pince pour zoomer.' : 'Touche une station, tu prends le métro direct pour y aller.'
  const immeubles = Array.from({ length: 46 }, (_, k) => `<rect x="${(k * 37) % 400}" y="${430 + ((k * 53) % 160)}" width="${14 + (k * 7) % 14}" height="${50 + (k * 29) % 140}" />`).join('')
  const lignes = LIGNES.map(l => `<path d="${chemin(TRACE[l.k])}" stroke="${l.c}" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`).join('')
  const stations = LIGNES.map(l => l.st.map(([h, nm, kj], i) => { const [x, y] = PLAN_XY[l.k][i]; let haut = y < HUB[1] && l.k !== 'S' ? -1 : 1
    const pl = { F1: 'bas', V2: 'droite', S2: 'haut', V3: 'haut' }[l.k + i]; const cote = l.k === 'M' || pl === 'droite'; if (pl === 'bas') haut = 1; if (pl === 'haut') haut = -1; return `<g class="st" data-l="${l.k}" data-i="${i}" transform="translate(${x} ${y})"><circle r="17" fill="transparent"/><circle r="9" fill="#fff" stroke="#111" stroke-width="3.5"/><circle r="3.5" fill="${l.c}"/>${cote ? `<text x="14" y="2" class="nm" style="text-anchor:start">${nm}</text><text x="14" y="12" class="kj" style="text-anchor:start">${l.k}${String(i + 1).padStart(2, '0')} · ${kj}</text>` : `<text y="${haut < 0 ? -16 : 24}" class="nm">${nm}</text><text y="${haut < 0 ? -28 : 35}" class="kj">${l.k}${String(i + 1).padStart(2, '0')} · ${kj}</text>`}</g>` }).join('')).join('')
  C.innerHTML = `<div class="carteplan"><svg viewBox="0 0 400 580" preserveAspectRatio="xMidYMid meet"><g class="vue"><rect x="-400" y="-400" width="1200" height="1400" fill="#0c0a18"/><g fill="#3a3a6a" opacity=".22">${immeubles}</g>
    <g opacity=".08" stroke="#8a8ad8" stroke-width="1">${Array.from({ length: 12 }, (_, k) => `<line x1="${k * 40}" y1="0" x2="${k * 40}" y2="580"/><line x1="0" y1="${k * 50}" x2="400" y2="${k * 50}"/>`).join('')}</g>
    ${lignes}<g transform="translate(${HUB[0]} ${HUB[1]})"><rect x="-26" y="-14" width="52" height="28" rx="14" fill="#fff" stroke="#111" stroke-width="3.5"/><circle r="40" fill="none" stroke="#ffd45a" stroke-width="2.5" class="ici"/><text y="5" class="hub">赤い糸駅</text><text y="-46" class="kj" fill="#ffd45a">ICI · LA GARE</text></g>${stations}</g></svg>
    <div class="zoom"><button type="button" data-z="1.3">＋</button><button type="button" data-z="0.77">－</button></div>
    <div class="legende">${LIGNES.map(l => `<span><i style="background:${l.c}"></i>${l.k} · ${l.nom.replace('LIGNE ', '')}</span>`).join('')}</div></div>`
  const svg = C.querySelector('svg'), vue = C.querySelector('.vue'); let z = 1, tx = 0, ty = 0
  const app = () => vue.setAttribute('transform', `translate(${tx} ${ty}) scale(${z})`)
  const zoome = (f, cx = 200, cy = 290) => { const nz = Math.max(.8, Math.min(3.2, z * f)); tx = cx - (cx - tx) * nz / z; ty = cy - (cy - ty) * nz / z; z = nz; app() }
  C.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { sfx.clic(); zoome(+b.dataset.z) })
  const pts = new Map(); let d0 = 0, bouge = 0
  const enSvg = e => { const r = svg.getBoundingClientRect(), k = Math.min(r.width / 400, r.height / 580), ox = (r.width - 400 * k) / 2, oy = (r.height - 580 * k) / 2; return [(e.clientX - r.left - ox) / k, (e.clientY - r.top - oy) / k] }
  svg.addEventListener('pointerdown', e => { svg.setPointerCapture(e.pointerId); pts.set(e.pointerId, enSvg(e)); bouge = 0; if (pts.size === 2) { const [a, b] = [...pts.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]) } })
  svg.addEventListener('pointermove', e => { if (!pts.has(e.pointerId)) return; const p = enSvg(e), o = pts.get(e.pointerId); if (pts.size === 1) { tx += p[0] - o[0]; ty += p[1] - o[1]; bouge += Math.abs(p[0] - o[0]) + Math.abs(p[1] - o[1]); app() } pts.set(e.pointerId, p); if (pts.size === 2) { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (d0) zoome(d / d0, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); d0 = d; bouge = 99 } })
  const fin = e => { pts.delete(e.pointerId); if (pts.size < 2) d0 = 0; if (e.type === 'pointerup' && !pts.size && bouge < 8) { const el = document.elementFromPoint(e.clientX, e.clientY), g = el && el.closest && el.closest('.st'); if (g) choisir(g) } }; svg.addEventListener('pointerup', fin); svg.addEventListener('pointercancel', fin)
  svg.addEventListener('wheel', e => { e.preventDefault(); const p = enSvg(e); zoome(e.deltaY < 0 ? 1.12 : .89, p[0], p[1]) }, { passive: false })
  const choisir = g => { const l = LIGNES.find(x => x.k === g.dataset.l), i = +g.dataset.i, [h, nm, kj] = l.st[i]
    if (!voyage) { sfx.clic(); g.classList.add('choisie'); setTimeout(() => { montre('#plan', false); trajet = { h, nm, kj, l, i }; aller('train', 'debut', ['電車', 'LE MÉTRO']) }, 300); return }
    sfx.clic(); g.classList.add('choisie'); setTimeout(() => { montre('#plan', false); voyager(h, nm, kj, l, i) }, 350) }
  montre('#plan', true) }
$('#plan .x').onclick = () => { sfx.clic(); montre('#plan', false); if (L && L.id === 'train') aller('gare', 'quai') }
async function voyager(h, nm, kj, l, i) { const tr = LIEUX.train; tr.dest(nm, kj, l.c); sfx.carillon(); sfx.train(); tr.vite = 1; await new Promise(r => setTimeout(r, 3400)); tr.vite = 0
  const code = `${l.k}${String(i + 1).padStart(2, '0')}`; action('train')
  if (h.startsWith('@')) { const [lieu, sp] = h.slice(1).split(':'); return aller(lieu, sp || 'gare', [kj, `${code} · ${nm}`]) }
  partir(h, nm, kj) }
export async function partir(h, nm, kj) { if (ctx.pageJeu) { sauver(); ctx.pageJeu(h, nm, kj); return } bloque = true; if (L && !L.fixe) { E.x = +pos.x.toFixed(2); E.z = +pos.z.toFixed(2); E.a = +ang.toFixed(2); E.lieu = L.id } sauver(true); const db = await Promise.race([base(), new Promise(r => setTimeout(() => r(null), 500))]); if (db) await Promise.race([db.collection('reglages').doc('jeu-' + WHO).set({ ...E }).catch(() => { }), new Promise(r => setTimeout(r, 700))]); ss.set('nj-jeu-retour', '1'); ls.set('nj-jeu-retour', '1'); await noir(true, kj, nm); location.href = h }

// ---------- le personnage ----------
let perso = null
function refairePerso() { const old = perso; perso = creer(CFG[WHO]); perso.traverse(o => o.isMesh && (o.castShadow = true)); if (old) { old.parent && old.parent.add(perso); perso.position.copy(old.position); perso.rotation.copy(old.rotation); old.parent && old.parent.remove(old) } }
refairePerso()
export const autreCfg = () => CFG[AUTRE]
export const linaCfg = () => CFG.lina, evanCfg = () => CFG.evan

// ---------- le miroir (personnalisation) ----------
let qui = WHO, avantCam = null
function miroir(w = WHO) { qui = w; montre('#studio', true); avantCam = true; const Q = $('#studio .qui')
  Q.innerHTML = (WHO === 'lina' ? ['lina', 'evan'] : ['evan']).map(x => `<button type="button" data-w="${x}" class="${x === qui ? 'on' : ''}">${x === 'lina' ? 'LINA' : 'EVAN'}</button>`).join('')
  Q.querySelectorAll('button').forEach(b => b.onclick = () => { sfx.clic(); miroir(b.dataset.w) })
  const C = $('#studio .corps'); C.innerHTML = Object.entries(OPTIONS).map(([k, o]) => `<div class="opt"><small>${o.nom}</small><div class="ch">${[...new Set(o.v.concat(A.GACHA.filter(g => g[0] === k && E.deb[g[0] + ':' + g[1]]).map(g => g[1]), (ctx.recompensesListe || []).filter(g => g[0] === k && E.deb[g[0] + ':' + g[1]]).map(g => g[1])))].map(v => v[0] === '#' ? `<button type="button" class="pastille${CFG[qui][k] === v ? ' on' : ''}" data-k="${k}" data-v="${v}" style="background:${v}" aria-label="${v}"></button>` : `<button type="button" class="mot${CFG[qui][k] === v ? ' on' : ''}" data-k="${k}" data-v="${v}">${v}</button>`).join('')}</div></div>`).join('')
  C.querySelectorAll('button').forEach(b => b.onclick = () => { sfx.clic(); vibre(8); CFG[qui][b.dataset.k] = b.dataset.v; C.querySelectorAll(`[data-k="${b.dataset.k}"]`).forEach(x => x.classList.toggle('on', x === b)); if (qui === WHO) refairePerso(); else majPnj(); sauverPerso(qui) }) }
$('#studio .x').onclick = () => { sfx.ok(); montre('#studio', false); avantCam = null; ev('perso'); action('miroir') }
export { miroir }
const pnjAutres = new Set()
export function pnjAutre(parent, x, z, a = 0) { const g = new T.Group(); g.position.set(x, 0, z); g.rotation.y = a; parent.add(g); g.add(creer(CFG[AUTRE], false)); g.userData.autre = 1; pnjAutres.add(g); ctx.pnjCaches.push(g); return g }
function majPnj() { for (const g of pnjAutres) { g.clear(); g.add(creer(CFG[AUTRE], false)) } }

// ---------- mode photo ----------
const photo = { on: false, yaw: 0, pitch: 0 }
function photoOn() { if (!L || L.fixe) return; photo.on = true; photo.yaw = ang + Math.PI; photo.pitch = .05; perso.visible = false; ajuste(); montre('#viseur', true); $('#viseur').classList.add('on'); majCommandes(); missionsVisibles() }
function photoOff() { photo.on = false; perso.visible = true; $('#viseur').classList.remove('on'); ajuste(); majCommandes() }
function missionsVisibles() { const m = Object.entries(PHOTOS).filter(([k, p]) => p.lieu === L.id && !E.ph[k]); $('#viseur .mis').textContent = m.length ? 'Il y a une belle photo à faire ici.' : '' }
$('#bPhoto').onclick = () => { sfx.clic(); photoOn() }
$('#bCarte').onclick = () => { sfx.clic(); ctx.carte() }
$('#bMetro').onclick = () => { if (ouvert()) return; sfx.clic(); ouvrirPlan(L && L.id === 'train') }
$('#bRetour').onclick = () => { if (ouvert()) return; retour() }
$('#lieu').style.pointerEvents = 'auto'; $('#lieu').onclick = () => { sfx.clic(); ici() }
$('#bSortiePh').onclick = () => { sfx.clic(); photoOff() }
const vis = R.domElement; let pDrag = null
const rc = new T.Raycaster(), solP = new T.Plane(new T.Vector3(0, 1, 0), 0); let tap = null
vis.addEventListener('pointerdown', e => { if (!photo.on) tap = { x: e.clientX, y: e.clientY, t: Date.now() } })
vis.addEventListener('pointerup', e => { if (!tap || photo.on || !L || L.fixe || ouvert() || bloque) return; const ok = Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 10 && Date.now() - tap.t < 400; tap = null; if (!ok) return
  const v = new T.Vector2(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); rc.setFromCamera(v, cam)
  if (L.touchables && L.touchables.length) { const h = rc.intersectObjects(L.touchables, true)[0]; if (h) { let o = h.object; while (o && !o.userData.tap) o = o.parent; if (o) { sfx.clic(); o.userData.tap(); return } } }
  const m = rc.intersectObjects(marques, false)[0]; if (m) { const c = m.object.userData.c; allerVers(c.x, c.z); return }
  const p = new T.Vector3(); if (rc.ray.intersectPlane(solP, p)) { allerVers(p.x, p.z); pointeur(p) } })
vis.addEventListener('pointerdown', e => { if (photo.on) pDrag = { x: e.clientX, y: e.clientY, yaw: photo.yaw, pitch: photo.pitch } })
addEventListener('pointermove', e => { if (!photo.on || !pDrag) return; photo.yaw = pDrag.yaw - (e.clientX - pDrag.x) * .006; photo.pitch = Math.max(-.9, Math.min(1.2, pDrag.pitch + (e.clientY - pDrag.y) * .006)) })
addEventListener('pointerup', () => pDrag = null)
$('#bDecl').onclick = () => { if (!photo.on) return; sfx.photo(); vibre(20); const f = $('#flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go')
  R.render(L.scene, cam); let url = ''; try { const c = document.createElement('canvas'), s = 360 / Math.max(vis.width, vis.height); c.width = vis.width * s; c.height = vis.height * s; const g = c.getContext('2d'); g.filter = 'contrast(1.08) saturate(1.1)'; g.drawImage(vis, 0, 0, c.width, c.height); url = c.toDataURL('image/jpeg', .72) } catch (e) { }
  if (url) { const a = mesPhotos(); a.unshift(url); ls.set('nj-jeu-photos', JSON.stringify(a.slice(0, 18))) }
  action('photo'); if (L.cibles && L.cibles.sakura && A.saison().sakura) { const c = L.cibles.sakura(); if (c) { const v = c.clone().project(cam); if (v.z < 1 && Math.abs(v.x) < .6 && Math.abs(v.y) < .7) chapEtape('p:sakura') } }
  // une mission réussie ?
  for (const [k, p] of Object.entries(PHOTOS)) { if (p.lieu !== L.id || E.ph[k] || !L.cibles || !L.cibles[k]) continue; const c = L.cibles[k](); if (!c) continue; const v = c.clone().project(cam), d = cam.position.distanceTo(c); if (v.z < 1 && Math.abs(v.x) < .55 && Math.abs(v.y) < .6 && d < 16) { E.ph[k] = 1; setTimeout(() => { banniere(`写真 · PHOTO ${Object.keys(E.ph).length}/5`, p.nom, 'quete'); ev('photos'); missionsVisibles() }, 400); sauver() } } }
const mesPhotos = () => { try { return JSON.parse(ls.get('nj-jeu-photos') || '[]') } catch (e) { return [] } }

// ---------- commandes ----------
const joy = $('#joy'), knob = joy.querySelector('b'), J = { x: 0, y: 0, id: null }
joy.addEventListener('pointerdown', e => { J.id = e.pointerId; joy.setPointerCapture(e.pointerId); bouge(e) })
joy.addEventListener('pointermove', e => e.pointerId === J.id && bouge(e))
const lache = e => { if (e.pointerId !== J.id) return; J.id = null; J.x = J.y = 0; knob.style.transform = '' }
joy.addEventListener('pointerup', lache); joy.addEventListener('pointercancel', lache)
// glisser le doigt n'importe où sur la scène : un joystick apparaît sous le doigt
const flot = document.createElement('div'); flot.id = 'flot'; flot.innerHTML = '<b></b>'; document.body.appendChild(flot); let G = null
vis.addEventListener('pointerdown', e => { if (photo.on || !L || L.fixe || L.id === 'route' || ouvert() || J.id != null || e.pointerType === 'mouse' && e.button) return; G = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false } })
addEventListener('pointermove', e => { if (!G || e.pointerId !== G.id) return; const dx = e.clientX - G.x, dy = e.clientY - G.y, d = Math.hypot(dx, dy)
  if (!G.on && d > 14) { G.on = true; flot.style.left = G.x + 'px'; flot.style.top = G.y + 'px'; flot.classList.add('on'); auto = null }
  if (!G.on) return; const k = Math.min(1, d / 60), a = Math.atan2(dy, dx); J.x = Math.cos(a) * k; J.y = Math.sin(a) * k; flot.querySelector('b').style.transform = `translate(${J.x * 40}px,${J.y * 40}px)` })
const finG = e => { if (!G || e.pointerId !== G.id) return; if (G.on) { J.x = J.y = 0; flot.classList.remove('on') } G = null }
addEventListener('pointerup', finG); addEventListener('pointercancel', finG)
setTimeout(() => majJoy());
const majJoy = () => { const cache = ls.get('nj-jeu-joy') === 'non'; document.body.classList.toggle('sans-joy', cache); const b = $('[data-p="joy"]'); if (b) b.textContent = 'JOYSTICK : ' + (cache ? 'CACHÉ' : 'AFFICHÉ') }
function bouge(e) { const r = joy.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), m = r.width / 2 - 14, d = Math.min(1, Math.hypot(dx, dy) / m), a = Math.atan2(dy, dx); J.x = Math.cos(a) * d; J.y = Math.sin(a) * d; knob.style.transform = `translate(${J.x * m}px,${J.y * m}px)` }
const KEY = {}
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; KEY[e.key.toLowerCase()] = 1; if (e.key === ' ' || e.key === 'Enter') { if ($('#dlg').classList.contains('on')) $('#dlg').dispatchEvent(new PointerEvent('pointerdown')); else if (proche && !ouvert()) agir() } })
addEventListener('keyup', e => KEY[e.key.toLowerCase()] = 0)
let proche = null
function agir() { if (!proche || ouvert()) return; sfx.clic(); vibre(10); proche.act() }
$('#bA').addEventListener('pointerdown', e => { e.preventDefault(); agir() })

// ---------- lieux ----------
const LIEUX = {}, MODULES = {}
export function enregistrer(id, f) { MODULES[id] = f }
const HOOKS = []; export const chaqueImage = f => HOOKS.push(f)
export const ALLER = []
let L = null
const pos = new T.Vector3(), dir = new T.Vector3(), cible = new T.Vector3()
let auto = null
function allerVers(x, z) { auto = { x, z, t: 0, d0: 1e9 } }
let ang = Math.PI, pas = 0, pasSon = 0
export const ctx = { basePrete: () => basePrete(), trajetEnAttente, voyager: (...a) => voyager(...a), T, K, oublier: id => oublier(id), ac: () => AC, master: () => master, ang: () => ang, pnjCaches: [], entree: () => ({ x: J.x + (KEY.d || KEY.arrowright ? 1 : 0) - (KEY.q || KEY.a || KEY.arrowleft ? 1 : 0), y: J.y + (KEY.s || KEY.arrowdown ? 1 : 0) - (KEY.z || KEY.w || KEY.arrowup ? 1 : 0), bloque: bloque || ouvert() }), cam, R, montre, majCommandes, get L() { return L }, pos, cfg: CFG, creer, animer, base, dire, demander, enigme, banniere, ev, action, gagner, donner, partir, aller, ouvrirPlan, miroir, pnjAutre, sfx, bip, cuisineOk, studioOk, chambreOk, heure, hTokyo, E: () => E, sauver, WHO, LIGNES, refaireCiel, A, gacha, omikuji, saisen, ema, omamori, donnees, chapEtape: c => { chapEtape(c); majObjectif(); sauver() } }
export function scene(ext) { const s = new T.Scene(); s.background = new T.Color('#0a0816'); s.fog = new T.Fog('#0a0816', ext ? 20 : 30, ext ? 75 : 80); const h = new T.HemisphereLight('#8a7cff', '#3a2a30', ext ? 1.3 : .9); s.add(h); s.userData.hemi = h; if (ext) { const lu = new T.DirectionalLight('#c8c0ff', .9); lu.position.set(-20, 30, 10); s.add(lu); s.userData.lune = lu; s.userData.etoiles = K.etoiles(s) } s.userData.ext = ext; return s }
// le ciel suit l'heure de Tokyo
function refaireCiel(s) { if (!s.userData.ext) return; const h = hTokyo(), jour = h >= 7 && h < 17, crep = (h >= 17 && h < 19) || (h >= 5 && h < 7)
  const c = jour ? '#7aa8d8' : crep ? '#c86a6a' : '#0a0816'; s.background = new T.Color(c); s.fog.color = new T.Color(c); s.userData.hemi.intensity = jour ? 2.2 : crep ? 1.6 : 1.3; s.userData.hemi.color = new T.Color(jour ? '#ffffff' : crep ? '#ffb89a' : '#8a7cff'); if (s.userData.etoiles) s.userData.etoiles.visible = !jour; if (s.userData.lune) { s.userData.lune.intensity = jour ? 2.4 : .9; s.userData.lune.color = new T.Color(jour ? '#fff4e0' : '#c8c0ff') } }
export function oublier(id) { if (LIEUX[id]) { LIEUX[id].scene.traverse(o => { o.geometry && o.geometry.dispose() }); delete LIEUX[id] } }
function construire(id) { if (!LIEUX[id]) { LIEUX[id] = MODULES[id](ctx); LIEUX[id].id = id } return LIEUX[id] }
// ce qu'on ramasse : les nœuds du fil, les objets des chapitres, les pièces du jour
const geoNoeud = new T.TorusKnotGeometry(.13, .04, 64, 8), matNoeud = new T.MeshStandardMaterial({ color: '#ff2a3a', emissive: '#ff2a3a', emissiveIntensity: 1.4, roughness: .3 })
const matOr = new T.MeshStandardMaterial({ color: '#e8c050', emissive: '#a07a10', emissiveIntensity: .8, metalness: .9, roughness: .25 })
function formeObjet(f) { const g = new T.Group()
  if (f === 'lettre') { K.box(g, .32, .02, .22, K.std('#f4f1ea'), 0, 0, 0); K.cyl(g, .035, .035, .01, K.std('#c8201c'), 0, .015, 0, 12) }
  else if (f === 'echarpe') { const t = K.put(g, new T.TorusGeometry(.14, .05, 8, 18), K.std('#c8201c', { roughness: 1 })); t.rotation.x = Math.PI / 2; K.box(g, .08, .02, .3, K.std('#c8201c'), .12, 0, .12) }
  else if (f === 'cloche') { K.put(g, new T.SphereGeometry(.09, 14, 10, 0, 6.29, 0, 1.9), matOr); K.sph(g, .02, matOr, 0, -.09, 0) }
  else if (f === 'boite') { K.box(g, .26, .12, .26, K.std('#c8201c'), 0, 0, 0); K.box(g, .27, .125, .04, K.std('#e8c050'), 0, 0, 0) }
  else if (f === 'graine') { K.sph(g, .07, K.std('#7a4a2a'), 0, 0, 0).scale.set(1, 1.3, 1) }
  else if (f === 'parapluie') { K.put(g, new T.ConeGeometry(.35, .18, 16, 1, true), new T.MeshStandardMaterial({ color: '#dff', transparent: true, opacity: .5, side: T.DoubleSide }), 0, .1, 0); K.cyl(g, .01, .01, .5, K.std('#222'), 0, -.12, 0, 6) }
  else if (f === 'piece') { const t = K.put(g, new T.TorusGeometry(.08, .035, 8, 20), matOr); t.rotation.x = Math.PI / 2 }
  return g }
function objets(l) { for (const m of l._n || []) l.scene.remove(m); l._n = []
  const ajoute = (m, d, c = '#ff2a3a') => { m.position.set(d.x, d.y || .9, d.z); m.userData = d; const lm = new T.PointLight(c, 1.2, 2.5, 1.6); m.add(lm); l.scene.add(m); l._n.push(m) }
  for (const n of l.noeuds || []) if (!E.n.includes(n.id)) ajoute(new T.Mesh(geoNoeud, matNoeud), { ...n, type: 'noeud' })
  for (const c of A.CHAPITRES) { if (!chapOk(c) || E.chap[c.id]) continue; for (const q of c.quetes) for (const [k] of q.et) { if (!k.startsWith('o:')) continue; const id = k.slice(2), o = A.OBJETS_CACHES[id]; if (!o || o.lieu !== l.id || E.obj[id]) continue; const st = E.cq[q.id] || {}; const idx = q.et.findIndex(([x]) => x === k); if (q.et.slice(0, idx).some(([x]) => !st[x])) continue; ajoute(formeObjet(o.forme), { ...o, id, type: 'objet' }, '#ffd45a') } }
  jourNeuf(); for (const p of A.piecesDuJour()) if (p.lieu === l.id && !E.pj.includes(p.id)) ajoute(formeObjet('piece'), { ...p, y: .5, type: 'piece' }, '#ffd45a') }
function ramasser(m) { const d = m.userData; L.scene.remove(m); L._n.splice(L._n.indexOf(m), 1)
  if (d.type === 'noeud') { E.n.push(d.id); sfx.noeud(); banniere(`結び · NŒUD ${E.n.length}/12`, 'Un nœud du fil rouge', 'noeud'); ev('noeuds'); action('noeud') }
  if (d.type === 'objet') { E.obj[d.id] = Date.now(); banniere('見つけた · TROUVÉ', d.nom, 'quete'); chapEtape('o:' + d.id); majObjectif() }
  if (d.type === 'piece') { E.pj.push(d.id); sfx.objet(); gagner(1); banniere(`五円 · PIÈCE DU JOUR ${A.piecesDuJour().filter(p => E.pj.includes(p.id)).length}/3`, 'Une pièce de 5 yen', 'objet'); if (A.piecesDuJour().every(p => E.pj.includes(p.id))) action('pieces') }
  succes(); sauver() }
// les repères : un petit losange au-dessus de chaque chose à faire, vert pour les sorties, et le nom quand on s'approche
const marques = [], SORT = /SORTIR|LA GARE|DESCENDRE|MONTER|L’ÉTAGE|LA RUE|ENTRER|NOS CHAMBRES/
const texEtiq = (t, sortie) => { const c = document.createElement('canvas'), x = c.getContext('2d'); x.font = '800 30px -apple-system,sans-serif'; const w = Math.min(512, x.measureText(t).width + 40); c.width = w; c.height = 52; x.font = '800 30px -apple-system,sans-serif'; x.fillStyle = sortie ? '#2aa86bee' : '#14102aee'; x.beginPath(); x.roundRect(0, 0, w, 52, 26); x.fill(); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(t, 20, 27); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx._w = w; return tx }
const matLos = new T.MeshBasicMaterial({ color: '#ffd45a', transparent: true, opacity: .85, depthTest: false }), matSor = new T.MeshBasicMaterial({ color: '#2aa86b', transparent: true, opacity: .9, depthTest: false }), geoLos = new T.OctahedronGeometry(.09)
function reperes(l) { for (const m of marques) m.parent && m.parent.remove(m); marques.length = 0; if (l.fixe) return
  for (const c of l.choses || []) { if (!(c.r > 0) || c.x < -90) continue; const sortie = SORT.test(c.lab), g = new T.Group(); g.position.set(c.x, 1.95, c.z); const los = new T.Mesh(geoLos, sortie ? matSor : matLos); los.renderOrder = 10; g.add(los)
    const tx = texEtiq((sortie ? '🚪 ' : '') + c.lab, sortie), sp = new T.Sprite(new T.SpriteMaterial({ map: tx, depthTest: false, transparent: true })); sp.scale.set(tx._w / 52 * .26, .26, 1); sp.position.y = .26; sp.renderOrder = 11; g.add(sp)
    const hit = new T.Mesh(new T.SphereGeometry(.45, 8, 6), new T.MeshBasicMaterial({ visible: false })); hit.userData.c = c; g.add(hit); g.userData = { c, sp, los, sortie }; l.scene.add(g); marques.push(hit) } }
const CHIPS = (() => { const d = document.createElement('div'); d.id = 'chips'; document.body.appendChild(d); return d })(), vC = new T.Vector3()
function chips(l) { CHIPS.innerHTML = ''; if (l.fixe) return; for (const h of marques) { const u = h.parent.userData, b = document.createElement('button'); b.type = 'button'; b.className = 'chip' + (u.sortie ? ' sortie' : ''); b.textContent = u.c.lab; b.onclick = e => { e.stopPropagation(); if (ouvert() || bloque) return; sfx.clic(); u.c.act() }; u.chip = b; CHIPS.appendChild(b) } }
function placerChips() { if (!L || ouvert()) { CHIPS.style.display = 'none'; return } CHIPS.style.display = ''; const sf = window.__safe || { t: 0, l: 0, r: 0, b: 0 }
  const hb = Math.max(...['#hud', '#obj', '#barre.on'].map(q => { const e = $(q); return e && e.offsetParent !== null ? e.getBoundingClientRect().bottom : 0 })) + 8
  const bas = innerHeight - sf.b - 150, pris = []
  const l = marques.map(h => h.parent.userData).filter(u => u.chip).map(u => ({ u, d: Math.hypot(u.c.x - pos.x, u.c.z - pos.z) })).sort((a, b) => a.d - b.d)
  for (const { u, d } of l) { const ch = u.chip, g = u.los.parent; let ok = g.visible && d < 22
    if (ok) { g.getWorldPosition(vC); vC.y += .1; vC.project(cam); ok = vC.z < 1 && Math.abs(vC.x) < 1 && Math.abs(vC.y) < 1 }
    if (ok) { const x = (vC.x * .5 + .5) * innerWidth, y = (-vC.y * .5 + .5) * innerHeight, w = ch.offsetWidth || 90, h = ch.offsetHeight || 24, r = [x - w / 2 - 3, y - h / 2 - 3, x + w / 2 + 3, y + h / 2 + 3]
      ok = r[1] > hb && r[3] < bas && r[0] > sf.l + 4 && r[2] < innerWidth - sf.r - 4 && !pris.some(q => r[0] < q[2] && r[2] > q[0] && r[1] < q[3] && r[3] > q[1])
      if (ok) { pris.push(r); ch.style.left = x + 'px'; ch.style.top = y + 'px'; ch.classList.toggle('pres', d < u.c.r) } }
    ch.classList.toggle('off', !ok) } }
function bougerReperes(t) { for (const h of marques) { const g = h.parent, u = g.userData; if (u.c.si && !u.c.si()) { g.visible = false; continue } g.visible = true; const d = Math.hypot(u.c.x - pos.x, u.c.z - pos.z); u.los.position.y = Math.sin(t * 2.4 + u.c.x) * .05; u.los.rotation.y = t; u.sp.visible = false; u.los.visible = false; u.los.scale.setScalar(d < u.c.r ? 1.4 : 1) } }
let pt = null; function pointeur(p) { if (!L) return; if (!pt) { pt = new T.Mesh(new T.RingGeometry(.18, .26, 24), new T.MeshBasicMaterial({ color: '#ffd45a', transparent: true, depthTest: false })); pt.rotation.x = -Math.PI / 2 } L.scene.add(pt); pt.position.set(p.x, .03, p.z); pt.userData.t = 1 }
// la météo : neige, pétales, pluie, lucioles
let meteo = null
function poserMeteo(l) { if (meteo) { meteo.parent && meteo.parent.remove(meteo); meteo = null } if (!l.scene.userData.ext) return; const S = A.saison(); const type = S.pluie ? 'pluie' : S.neige ? 'neige' : S.sakura ? 'sakura' : S.lucioles ? 'lucioles' : S.momiji ? 'momiji' : null; if (!type) return
  if (S.neige) E.vu.neige = 1; if (S.sakura) E.vu.sakura = 1
  const n = type === 'pluie' ? 1400 : type === 'lucioles' ? 80 : 600, g = new T.BufferGeometry(), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = (Math.random() - .5) * 30; a[i * 3 + 1] = Math.random() * 12; a[i * 3 + 2] = (Math.random() - .5) * 30 } g.setAttribute('position', new T.BufferAttribute(a, 3))
  const c = { pluie: '#aac8ff', neige: '#ffffff', sakura: '#ffc0d8', lucioles: '#d8ff6a', momiji: '#e8602a' }[type]
  const rond = K.tex(32, 32, (x, W, H) => { const gr = x.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, '#fff'); gr.addColorStop(.5, '#ffffffaa'); gr.addColorStop(1, '#fff0'); x.fillStyle = gr; x.fillRect(0, 0, W, H) })
  meteo = new T.Points(g, new T.PointsMaterial({ color: c, map: rond, size: type === 'pluie' ? .04 : type === 'lucioles' ? .14 : type === 'neige' ? .07 : .08, transparent: true, opacity: type === 'pluie' ? .6 : .95, depthWrite: false })); meteo.userData.type = type; meteo.frustumCulled = false; l.scene.add(meteo) }
function bougerMeteo(dt, t) { if (!meteo) return; const a = meteo.geometry.attributes.position.array, ty = meteo.userData.type, v = { pluie: 14, neige: 1.1, sakura: .9, lucioles: 0, momiji: 1 }[ty]
  for (let i = 0; i < a.length; i += 3) { if (ty === 'lucioles') { a[i] += Math.sin(t + i) * dt * .3; a[i + 1] = 1 + ((Math.sin(t * .5 + i) + 1) * 1.5); a[i + 2] += Math.cos(t * .7 + i) * dt * .3; continue } a[i + 1] -= v * dt; if (ty !== 'pluie') { a[i] += Math.sin(t + i) * dt * .4; a[i + 2] += Math.cos(t * .8 + i) * dt * .2 } if (a[i + 1] < 0) { a[i + 1] = 12; a[i] = pos.x + (Math.random() - .5) * 30; a[i + 2] = pos.z + (Math.random() - .5) * 30 } }
  meteo.geometry.attributes.position.needsUpdate = true; if (ty === 'lucioles') meteo.material.opacity = .5 + Math.sin(t * 3) * .4 }
const histo = []
export async function retour() { sfx.clic(); const h = histo.pop(); if (!h) return aller('gare', 'quai', ['赤い糸駅', 'LA GARE'], false, true); await aller(h.id, 'debut', null, false, true); if (!L.fixe && h.x != null) { pos.set(h.x, 0, h.z); ang = h.a; if (!libre(pos.x, pos.z)) { const s = L.spawns.debut; pos.set(s.x, 0, s.z) } placeCam(true) } }
export async function aller(id, spawn = 'debut', titre, sansFondu, enArriere) { if (L && L.id !== id && !enArriere) { histo.push({ id: L.id, x: L.fixe ? null : +pos.x.toFixed(2), z: +pos.z.toFixed(2), a: ang }); if (histo.length > 12) histo.shift() } bloque = true; if (!sansFondu) await noir(true, titre ? titre[0] : '', titre ? titre[1] : ''); if (photo.on) photoOff()
  const l = construire(id); if (L && L.sortir) L.sortir(); L = l; refaireCiel(l.scene)
  if (!l.fixe) { l.scene.add(perso); const s = (l.spawns && (l.spawns[spawn] || l.spawns.debut)) || { x: 0, z: 0, a: Math.PI }; pos.set(s.x, 0, s.z); ang = s.a ?? Math.PI; perso.position.copy(pos); perso.rotation.y = ang; placeCam(true) }
  else { cam.position.fromArray(l.camFixe.pos); cam.lookAt(new T.Vector3().fromArray(l.camFixe.look)) }
  reel(l); objets(l); poserMeteo(l); reperes(l); chips(l); auto = null
  setLieu(l.nom); barre(l); ambiance(l.ambiance); E.lieu = id; E.spawn = spawn; E.x = null; majCommandes()
  const h = hTokyo(); if (h >= 2 && h < 5) E.vu.nuit = 1
  if (A.STATIONS[id] && !E.tp[id]) { E.tp[id] = Date.now(); setTimeout(() => banniere('スタンプ · NOUVEAU TAMPON', A.STATIONS[id][1], 'quete'), 900) }
  chapEtape('v:' + id); succes(); majObjectif(); sauver(); for (const f of ALLER) f(l)
  await noir(false); bloque = false; if (l.entrer) l.entrer()
  if (!l.fixe && !l.entrer && !E.vu['ici:' + id] && E.vu.intro) { E.vu['ici:' + id] = 1; let n = 0; const t = setInterval(() => { if (L !== l || ++n > 40) return clearInterval(t); if (!ouvert() && !bloque) { clearInterval(t); ici() } }, 1200) }
  const fid = 'fete-' + A.jourId(), f = A.FETES.find(([k]) => A.saison()[k]); if (f && !E.vu[fid] && E.vu.intro) { E.vu[fid] = 1; setTimeout(() => dire([f[2]]), 900) }
  if (A.saison().notreDate) chapEtape('a:1406') }

// ---------- le konbini et le sanctuaire ----------
function gacha() { if (E.pieces < A.PRIX_GACHA) return dire([`La machine prend ${A.PRIX_GACHA} pièces, t’en as ${E.pieces}. Fais les quêtes du jour, ça vient vite.`])
  const sz = A.saisonGacha(), dispo = A.GACHA.filter(g => !E.deb[g[0] + ':' + g[1]] && (!g[3] || g[3] === sz))
  if (!dispo.length) return dire(['T’as déjà tout ce que la machine a en ce moment. Reviens à la prochaine saison, elle change.'])
  E.pieces -= A.PRIX_GACHA; majPieces(); const g = dispo[Math.floor(Math.random() * dispo.length)]; E.deb[g[0] + ':' + g[1]] = Date.now()
  ;[0, .12, .24, .36, .48].forEach((t, i) => bip(400 + i * 90, t, .1, .05, 'square')); setTimeout(() => { banniere('ガチャ · CAPSULE', g[2], 'quete'); dire([`${g[2]}. Va devant le miroir pour l’essayer.`]) }, 900); action('gacha') }
function omikuji() { const id = A.jourId(); if (E.vu['omi-' + id]) return dire(['Une fortune par jour. Reviens demain.']); E.vu['omi-' + id] = 1; const o = A.OMIKUJI[Math.floor(A.graine('omi' + id + WHO)() * A.OMIKUJI.length)]; bruitPapier(); dire([o[0] + '.', o[1]]); action('omikuji') }
function saisen() { if (E.pieces < 1) return dire(['Il te faut une pièce de 5 yen.']); E.pieces -= 1; majPieces(); [0, .08, .16].forEach(t => bip(2200 + Math.random() * 300, t, .2, .04)); dire(['Deux saluts, deux claquements de mains, un salut. La pièce de 5 yen, c’est pour le lien.']); action('saisen') }
function bruitPapier() { bip(3000, 0, .05, .02, 'square'); bip(2600, .06, .05, .02, 'square') }
function ema() { demander('Écris ton vœu sur la plaque de bois.', () => true, async () => { const t = $('#dIn').value.trim(); montre('#dlg', false); E.ema.unshift({ t, at: Date.now() }); E.ema = E.ema.slice(0, 40); action('ema'); const db = await base(); if (db) db.collection('ema').doc().set({ by: WHO, t, at: Date.now() }).catch(() => { }); banniere('絵馬 · TON VŒU EST ACCROCHÉ', t.slice(0, 40)) }) }
function omamori() { const t = A.tokyo(), k = 'om-' + t.a + '-' + t.m; if (E.vu[k]) return dire(['T’as déjà ton omamori du mois. Le prochain arrive le mois prochain.']); if (E.pieces < A.PRIX_OMAMORI) return dire([`Un omamori c’est ${A.PRIX_OMAMORI} pièces, t’en as ${E.pieces}.`]); E.pieces -= A.PRIX_OMAMORI; majPieces(); E.vu[k] = 1; const o = A.OMAMORI[E.om.length % 12]; E.om.push(o); banniere('お守り · OMAMORI', o, 'quete'); succes(); sauver() }
// lire une collection partagée une fois (les films, nos adresses, nos photos)
async function donnees(col) { const db = await base(); if (!db) return null; return new Promise(r => { let fait = false; try { db.collection(col).onSnapshot(sn => { if (fait) return; fait = true; r(sn.docs.map(d => ({ id: d.id, ...d.data() }))) }, () => r(null)) } catch (e) { r(null) } setTimeout(() => !fait && r(null), 8000) }) }

// ---------- caméra ----------
function placeCam(net) { const c = L.cam || {}, off = c.off || [0, 3.4, 6], k = portrait() ? 1 : .85
  const v = new T.Vector3(pos.x + off[0] * k, off[1], pos.z + off[2] * k)
  if (c.bornes) { const [a, b, d, e] = c.bornes; v.x = Math.max(a, Math.min(b, v.x)); v.z = Math.max(d, Math.min(e, v.z)) }
  if (net) cam.position.copy(v); else cam.position.lerp(v, .07)
  const lk = c.look || [-.4, 1.1, -2.2], t = new T.Vector3(pos.x + lk[0], lk[1], pos.z + lk[2]); if (net) cible.copy(t); else cible.lerp(t, .1); cam.lookAt(cible) }
function libre(x, z) { const l = L; let dans = false; for (const [a, b, c, d] of l.zones) if (x >= a && x <= b && z >= c && z <= d) { dans = true; break } if (!dans) return false
  for (const [x1, z1, x2, z2] of l.obst || []) if (x > x1 - .22 && x < x2 + .22 && z > z1 - .22 && z < z2 + .22) return false; return true }

// ---------- boucle ----------
const horloge = new T.Clock(); let t = 0, min = -1
// une capture de l'écran du jeu, jointe au signalement d'un problème
function capture() { try { const c = R.domElement, k = Math.min(1, 1280 / Math.max(c.width, c.height)), o = document.createElement('canvas'); o.width = Math.round(c.width * k); o.height = Math.round(c.height * k); o.getContext('2d').drawImage(c, 0, 0, o.width, o.height); return o.toDataURL('image/jpeg', .8) } catch (e) { return '' } }
let enPause = false
window.__jeuPause = v => { enPause = !!v; if (!v) horloge.getDelta() }
function frame() { if (enPause) { requestAnimationFrame(frame); return } const dt = Math.min(horloge.getDelta(), .05); t += dt
  if (L) {
    if (L.update) L.update(dt, t)
    if (Math.floor(Date.now() / 60000) !== min) { min = Math.floor(Date.now() / 60000); for (const k in LIEUX) { LIEUX[k].minute && LIEUX[k].minute(); refaireCiel(LIEUX[k].scene) } }
    for (const m of L._n || []) { m.rotation.y += dt * 1.6; m.position.y = (m.userData.y || .9) + Math.sin(t * 2 + m.userData.x) * .08 }
    bougerMeteo(dt, t); bougerReperes(t); placerChips(); if (pt && pt.userData.t > 0) { pt.userData.t -= dt * 1.5; pt.material.opacity = Math.max(0, pt.userData.t); pt.scale.setScalar(1 + (1 - pt.userData.t) * .6) }
    if (!L.fixe && !photo.on) {
      let ix = J.x + (KEY.d || KEY.arrowright ? 1 : 0) - (KEY.q || KEY.a || KEY.arrowleft ? 1 : 0), iz = J.y + (KEY.s || KEY.arrowdown ? 1 : 0) - (KEY.z || KEY.w || KEY.arrowup ? 1 : 0)
      if (Math.hypot(ix, iz) > .1) auto = null
      if (auto && !bloque && !ouvert()) { const dx = auto.x - pos.x, dz = auto.z - pos.z, d = Math.hypot(dx, dz); auto.t += dt; if (d < .75 || auto.t > 12) auto = null; else { if (auto.t > 1.2) { if (d > auto.d0 - .05) { auto = null } else { auto.d0 = d; auto.t = .01 } } if (auto) { const cy = Math.atan2(cam.position.x - pos.x, cam.position.z - pos.z), fx = -Math.sin(cy), fz = -Math.cos(cy), ux = dx / d, uz = dz / d; iz = -(ux * fx + uz * fz) * .9; ix = (ux * -fz + uz * fx) * .9 } } }
      if (bloque || ouvert() || avantCam) ix = iz = 0
      const n = Math.min(1, Math.hypot(ix, iz)); let mv = 0
      if (n > .08) { const cy = Math.atan2(cam.position.x - pos.x, cam.position.z - pos.z), fx = -Math.sin(cy), fz = -Math.cos(cy); dir.set(fx * -iz - fz * ix, 0, fz * -iz + fx * ix).normalize()
        const court = n > .92 || KEY.shift, v = (court ? 4.6 : 2.6 * Math.max(.45, n)) * dt, nx = pos.x + dir.x * v, nz = pos.z + dir.z * v
        if (libre(nx, nz)) pos.x = nx, pos.z = nz; else if (libre(nx, pos.z)) pos.x = nx; else if (libre(pos.x, nz)) pos.z = nz
        let d = Math.atan2(dir.x, dir.z) - ang; d = Math.atan2(Math.sin(d), Math.cos(d)); ang += d * Math.min(1, dt * 12); mv = court ? 1.3 : n
        pasSon += dt * (court ? 3.4 : 2.4) * Math.max(.6, n); if (pasSon > 1) { pasSon = 0; sfx.pas(L.sol) } }
      pas += dt * 10 * mv
      perso.position.set(pos.x, Math.abs(Math.sin(pas)) * .05 * mv, pos.z); perso.rotation.y = ang; animer(perso, pas, Math.min(1, mv), t)
      if (avantCam) { const f = new T.Vector3(Math.sin(ang), 0, Math.cos(ang)); cam.position.lerp(new T.Vector3(pos.x + f.x * 3.2, 1.5, pos.z + f.z * 3.2), .1); cible.lerp(new T.Vector3(pos.x, portrait() ? .7 : 1.1, pos.z), .1); cam.lookAt(cible); perso.rotation.y = ang + Math.sin(t * .6) * .5 }
      else placeCam(false)
      // les nœuds
      for (const m of [...(L._n || [])]) if (Math.hypot(m.position.x - pos.x, m.position.z - pos.z) < .9) ramasser(m)
      // ce qu'on peut faire
      proche = null; let best = 9; if (!bloque && !ouvert()) for (const c of L.choses || []) { if (c.si && !c.si()) continue; const d = Math.hypot(c.x - pos.x, c.z - pos.z); if (d < c.r && d < best) { best = d; proche = c } }
      const a = $('#act'); a.classList.toggle('on', !!proche); if (proche) $('#aLab').textContent = proche.lab
      if (Math.floor(t * 2) % 8 === 0) { E.x = +pos.x.toFixed(2); E.z = +pos.z.toFixed(2); E.a = +ang.toFixed(2) }
    } else if (photo.on) { cam.position.set(pos.x, 1.55, pos.z); cam.rotation.set(0, 0, 0); cam.rotation.order = 'YXZ'; cam.rotation.y = photo.yaw; cam.rotation.x = photo.pitch; $('#act').classList.remove('on') }
    else $('#act').classList.remove('on')
    ambianceDetails(dt); for (const f of HOOKS) f(dt, t)
    rendre(L.scene, cam)
  } else if (titre.scene) { const a = t * .15; titre.anim(cam, t); R.render(titre.scene, cam) }
  requestAnimationFrame(frame) }

// ---------- écran titre ----------
const titre = { scene: null, anim: null }
export async function demarrer() {
  const T0 = document.createElement('div'); T0.id = 'titre'; T0.innerHTML = `<h1>赤い糸</h1><div class="s">AKAI ITO</div><div class="go">TOUCHE POUR COMMENCER</div><div class="bas">PARIS ⇄ TOKYO</div>`; document.body.appendChild(T0)
  const g = construire('gare'); titre.scene = g.scene; g.scene.add(perso); perso.position.set(-1.2, 0, -5); titre.anim = (c, t) => { const a = t * .15; c.position.set(Math.sin(a) * 1.6 - .4, 2.6 + Math.sin(a * .7) * .5, 7 + Math.cos(a) * 2); c.lookAt(-1, 1.6, -14) }
  charger().then(() => { refairePerso() })
  const retour = ss.get('nj-jeu-retour') === '1'; ss.set('nj-jeu-retour', '0')
  majCommandes(); majPieces(); await noir(false); requestAnimationFrame(frame)
  const go = async () => { audio(); try { AC.resume() } catch (e) { } T0.remove(); titre.scene = null
    const vu = new URLSearchParams(location.search).get('lieu'), direct = vu && MODULES[vu] && vu !== 'train' ? vu : null
    const l = direct || (E.lieu && MODULES[E.lieu] && E.lieu !== 'train' ? E.lieu : 'gare')
    if (direct) E.x = null
    await aller(l, direct ? 'debut' : E.x != null ? 'sauve' : (E.spawn || 'debut'), null, true)
    if (E.x != null && !L.fixe) { pos.set(E.x, 0, E.z); ang = E.a; if (!libre(pos.x, pos.z)) { const s = L.spawns.debut; pos.set(s.x, 0, s.z) } placeCam(true) }
    if (!E.vu.intro) { E.vu.intro = 1; sauver(); if (L.intro) L.intro() } }
  if (retour) { const once = () => { audio(); try { AC.resume() } catch (e) { } removeEventListener('pointerdown', once) }; addEventListener('pointerdown', once); go() }
  else T0.addEventListener('pointerdown', go, { once: true })
}
window.__jeu = { aller, ctx, get L() { return L }, pos, E: () => E, carnet, miroir, ouvrirPlan, photoOn, photoOff, enigme }
