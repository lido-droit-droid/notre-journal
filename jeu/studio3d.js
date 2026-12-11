// FICHIER FABRIQUÉ par outils/gen-module.py à partir de studio.html : ne pas modifier à la main.
// L'ancienne page tourne dans le jeu, par-dessus la partie, sans changer de page.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { store, watch, who, NAME, notify } from '../lib.js?v=19'
import { COULEURS, BOIS, woodCanvas } from '../materiaux.js?v=2'
const RACINE = document.createElement('div'); RACINE.id = "m-studio3d"
{ const st = document.createElement('style'); st.textContent = "#m-studio3d{--bg:#04030c;--vio2:#b49bff;--moon:#ece8ff;--gold:#ffd45a}#m-studio3d *{box-sizing:border-box}#m-studio3d,#m-studio3d{margin:0;height:100%;overflow:hidden;background:var(--bg);color:var(--moon);font:12px/1.4 'IBM Plex Mono',monospace;text-transform:uppercase;letter-spacing:.03em}#m-studio3d canvas#c{position:fixed;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}#m-studio3d button,#m-studio3d input{font:inherit;color:inherit}#m-studio3d button{cursor:pointer;text-transform:inherit}#m-studio3d #load{position:fixed;inset:0;z-index:40;display:grid;place-items:center;background:var(--bg);transition:opacity 1s;padding:24px;text-align:center}#m-studio3d #load.off{opacity:0;pointer-events:none}#m-studio3d #load b{display:block;font:900 clamp(26px,5vw,48px)/.95 -apple-system;font-stretch:125%;color:#fff;letter-spacing:-.02em}#m-studio3d #load span{display:block;margin-top:12px;color:var(--vio2)}#m-studio3d .dest{position:fixed;z-index:11;right:calc(16px + env(safe-area-inset-right));top:calc(64px + env(safe-area-inset-top));text-align:right;pointer-events:none;text-shadow:0 1px 10px rgba(0,0,0,.6)}#m-studio3d .dest b{display:block;font:900 clamp(20px,2.6vw,34px)/.95 -apple-system;font-stretch:125%;color:#fff;letter-spacing:-.02em}#m-studio3d .dest span{display:inline-block;margin-top:6px;color:#ffcf7a;background:rgba(10,6,20,.5);padding:3px 8px;border-radius:8px}#m-studio3d #top{position:fixed;z-index:12;left:calc(12px + env(safe-area-inset-left));top:calc(64px + env(safe-area-inset-top));display:flex;flex-direction:column;gap:6px}#m-studio3d #top a,#m-studio3d #top button{border:1px solid rgba(236,232,255,.25);background:rgba(10,6,20,.62);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-radius:18px;padding:8px 12px;font-weight:700;font-size:10px;letter-spacing:.08em;color:#fff;text-decoration:none;text-align:left}#m-studio3d #top .on{background:#fff;color:#140c2c}#m-studio3d #steps{display:flex;gap:3px;margin:0 0 10px}#m-studio3d #steps i{flex:1;height:5px;border-radius:3px;background:rgba(236,232,255,.15)}#m-studio3d #steps i.ok{background:#7fd1c0}#m-studio3d #steps i.cur{background:var(--gold)}#m-studio3d #sheet{position:fixed;z-index:20;left:0;right:0;bottom:0;max-height:46vh;overflow:auto;background:rgba(14,10,31,.94);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-top-left-radius:18px;border-top-right-radius:18px;border:1px solid rgba(236,232,255,.14);padding:12px 16px calc(14px + env(safe-area-inset-bottom));transition:transform .3s}#m-studio3d #sheet.min{transform:translateY(calc(100% - 64px - env(safe-area-inset-bottom)))}@media(min-width:760px){#m-studio3d #sheet{left:50%;right:auto;width:560px;margin-left:-280px}}@media(max-height:500px) and (orientation:landscape){#m-studio3d #sheet{left:auto;right:10px;bottom:10px;top:calc(60px + env(safe-area-inset-top));width:min(380px,46vw);max-height:none;border-radius:16px}#m-studio3d #sheet.min{transform:translateY(calc(100% - 58px))}#m-studio3d .dest{display:none}}#m-studio3d #sh{display:flex;justify-content:space-between;align-items:center;gap:8px;cursor:pointer}#m-studio3d #sh .k{color:var(--vio2);font-size:10px}#m-studio3d #sh h2{margin:2px 0 0;font:900 20px/1 -apple-system,sans-serif;color:#fff;text-transform:none}#m-studio3d #sh .tg{width:32px;height:32px;border-radius:50%;border:1px solid rgba(236,232,255,.3);background:none;flex:none}#m-studio3d .d{color:rgba(236,232,255,.75);text-transform:none;letter-spacing:0;font:400 14px/1.5 -apple-system,sans-serif;margin:8px 0}#m-studio3d .pro{background:#fff7e8;color:#2a1f40;border-radius:8px;padding:10px 12px;margin:10px 0;text-transform:none;letter-spacing:0;font:400 13px/1.5 -apple-system,sans-serif}#m-studio3d .pro b{font-weight:700}#m-studio3d .acts{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}#m-studio3d .acts button,#m-studio3d .big{border:0;border-radius:12px;padding:11px 13px;background:#3a3550;color:#fff;font-weight:700;font-size:11px;letter-spacing:.06em}#m-studio3d .acts button.on{background:var(--gold);color:#140c2c}#m-studio3d .acts button:disabled{opacity:.35}#m-studio3d .big{display:block;width:100%;background:#ff2a3a;margin-top:10px;padding:14px}#m-studio3d .big:disabled{opacity:.35}#m-studio3d .fr{margin:10px 0}#m-studio3d .fr label{display:flex;justify-content:space-between;color:var(--vio2);font-size:11px}#m-studio3d .fr label b{color:#fff;font:700 13px 'IBM Plex Mono'}#m-studio3d .fr input{width:100%;accent-color:var(--gold)}#m-studio3d .gauge{height:10px;border-radius:6px;background:rgba(236,232,255,.12);overflow:hidden;margin-top:6px}#m-studio3d .gauge i{display:block;height:100%;background:linear-gradient(90deg,#ff5a3a,#ffd45a,#7fd1c0)}#m-studio3d .sw{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}#m-studio3d .sw button{width:30px;height:30px;border-radius:50%;border:2px solid rgba(255,255,255,.2);padding:0}#m-studio3d .sw button.on{border:3px solid var(--gold)}#m-studio3d #hint{position:fixed;z-index:25;left:50%;top:calc(120px + env(safe-area-inset-top));transform:translateX(-50%);background:rgba(10,6,20,.78);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);padding:9px 14px;border-radius:14px;max-width:calc(100vw - 32px);text-align:center;transition:opacity .4s}#m-studio3d #hint.off{opacity:0;pointer-events:none}#m-studio3d{position:fixed;inset:0;z-index:8000;display:none;overflow:hidden}#m-studio3d.on{display:block}#m-studio3d canvas#c{position:fixed;inset:0;width:100%;height:100%}#m-studio3d .dest{display:none!important}#m-studio3d .m-ferme{position:fixed;z-index:8100;right:calc(12px + env(safe-area-inset-right));top:calc(64px + env(safe-area-inset-top));width:42px;height:42px;border-radius:50%;border:1px solid #fff5;background:rgba(10,8,20,.7);color:#fff;font-size:18px}"; document.head.appendChild(st)
  RACINE.innerHTML = "\n<canvas id=\"c\" aria-label=\"Le chantier sous la cuisine\"></canvas>\n<div id=\"load\"><div><b>SOUS LA CUISINE · 地下</b><span>ON TOMBE DANS L’ESPACE</span></div></div>\n<div class=\"dest\"><b>LE CHANTIER</b><span>音楽室 · LA SALLE DE MUSIQUE</span></div>\n<div id=\"top\"><button type=\"button\" id=\"bCut\">✂ COUPE</button><button type=\"button\" id=\"bMot\" hidden>✎ LE MOT DE LA FIN</button><a href=\"#\" data-cn id=\"bCN\" hidden style=\"border-color:#ff4a3a;color:#ff8a7a\">暗室 LA CHAMBRE NOIRE →</a></div>\n<div id=\"mot\" style=\"position:fixed;inset:0;z-index:50;display:none;place-items:center;background:rgba(4,3,12,.86);padding:20px\"><div style=\"max-width:440px;width:100%;background:#fff7e8;color:#2a1f40;border-radius:14px;padding:22px 22px 18px;text-transform:none;letter-spacing:0;font:400 16px/1.6 Archivo\"><div id=\"motT\" style=\"white-space:pre-wrap\"></div><div style=\"text-align:right;margin-top:10px;font-style:italic\">Lina</div><button type=\"button\" id=\"motPdf\" style=\"display:block;width:100%;margin-top:16px;border:0;border-radius:12px;padding:14px;background:#c8261e;color:#fff;font:700 12px 'IBM Plex Mono';letter-spacing:.1em\">TÉLÉCHARGER LE PLAN (PDF)</button><button type=\"button\" id=\"motX\" style=\"display:block;width:100%;margin-top:8px;border:0;background:none;color:#6b5f80;font:700 11px 'IBM Plex Mono';letter-spacing:.1em\">FERMER</button></div></div>\n<div id=\"hint\" class=\"off\"></div>\n<div id=\"sheet\"><div id=\"steps\"></div><div id=\"sh\"><div><div class=\"k\" id=\"sK\"></div><h2 id=\"sH\"></h2></div><button class=\"tg\" type=\"button\" id=\"sT\" aria-label=\"Replier\">▾</button></div><div id=\"sB\"></div></div>\n<button type=\"button\" class=\"m-ferme\" aria-label=\"Revenir au jeu\">✕</button>"; document.body.appendChild(RACINE) }
let VISIBLE = false, enAttente = null
const requestAnimationFrame = f => window.requestAnimationFrame(t => { if (VISIBLE) f(t); else enAttente = f })
function fermer() { VISIBLE = false; RACINE.classList.remove('on'); window.__jeuPause && window.__jeuPause(false) }
RACINE.querySelector('.m-ferme').onclick = fermer
RACINE.querySelectorAll('[data-cn]').forEach(a => a.onclick = e => { e.preventDefault(); fermer(); window.__jeu && window.__jeu.aller('cn-jeu', 'debut') })
let lance = false
export function ouvrir() { VISIBLE = true; RACINE.classList.add('on'); window.__jeuPause && window.__jeuPause(true); dispatchEvent(new Event('resize'))
  if (!lance) { lance = true; lancer() } else if (enAttente) { const f = enAttente; enAttente = null; window.requestAnimationFrame(f) } }
function lancer() {


const $ = s => RACINE.querySelector(s), me = who()
const esc = t => { const d = document.createElement('div'); d.textContent = t == null ? '' : String(t); return d.innerHTML }
const toast = (t, ms = 3000) => { $('#hint').textContent = t; $('#hint').classList.remove('off'); clearTimeout(toast.t); toast.t = setTimeout(() => $('#hint').classList.add('off'), ms) }
const MOBILE = matchMedia('(pointer:coarse)').matches || innerWidth < 700
const COUL = Object.fromEntries(COULEURS.map(c => [c[0], c[3]]))
let AC = null; const ac = () => { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC }
function son(kind) { try { const x = ac(), t = x.currentTime, g = x.createGain(); g.connect(x.destination)
  if (kind === 'brique') { const b = x.createBuffer(1, x.sampleRate * .08, x.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (d.length * .15)); const s = x.createBufferSource(); s.buffer = b; const f = x.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 400; s.connect(f); f.connect(g); g.gain.value = .5; s.start(t) }
  else { const o = x.createOscillator(); o.type = 'triangle'; o.frequency.value = kind === 'ok' ? 784 : 520; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.15, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + .4); o.connect(g); o.start(t); o.stop(t + .42); if (kind === 'ok') { const o2 = x.createOscillator(); o2.type = 'triangle'; o2.frequency.value = 1046.5; o2.connect(g); o2.start(t + .12); o2.stop(t + .5) } } } catch (e) { } }

/* ---------- la scène : l'espace, le dessous de la cuisine, le rocher ---------- */
const cv = $('#c'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.toneMapping = THREE.ACESFilmicToneMapping; R.outputColorSpace = THREE.SRGBColorSpace; R.shadowMap.enabled = !MOBILE
const S = new THREE.Scene(); S.background = new THREE.Color('#03020a'); S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; S.environment.intensity = .4
const cam = new THREE.PerspectiveCamera(50, 1, .05, 400)
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o })
const put = (geo, mat, x, y, z, par = S) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; par.add(m); return m }
const box = (w, h, d, mat, x, y, z, par) => put(new THREE.BoxGeometry(w, h, d), mat, x, y, z, par)
const ctex = (w, h, f, rep) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep) } t.anisotropy = 8; return t }
// les étoiles
{ const n = 2500, p = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(120 + Math.random() * 120); p.set([v.x, v.y, v.z], i * 3) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); S.add(new THREE.Points(g, new THREE.PointsMaterial({ color: '#fff', size: .6, sizeAttenuation: true }))) }
// une planète lointaine et le soleil
put(new THREE.SphereGeometry(18, 48, 32), std('#2d4f8f', { emissive: '#0c1a3a', roughness: .9 }), -90, -40, -160).castShadow = false
const sun = new THREE.DirectionalLight('#fff1dc', 2.2); sun.position.set(30, 40, 20); sun.castShadow = !MOBILE; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 }); S.add(sun); S.add(new THREE.HemisphereLight('#bcd0ff', '#2a2030', .55))
// le rocher qui flotte
const rockG = new THREE.CylinderGeometry(7.5, 3.5, 3.2, 40, 6); { const p = rockG.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); if (y < 1.5) { const k = .78 + Math.random() * .4; p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); p.setY(i, y - Math.random() * .6) } } rockG.computeVertexNormals() }
const rock = put(rockG, std('#5b5262', { roughness: .95, flatShading: true }), 0, -1.6, 0)
const solT = ctex(512, 512, (g, w, h) => { g.fillStyle = '#6d6572'; g.fillRect(0, 0, w, h); for (let i = 0; i < 1800; i++) { g.fillStyle = Math.random() < .5 ? `rgba(255,255,255,${Math.random() * .06})` : `rgba(0,0,0,${Math.random() * .1})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 2 + Math.random() * 18, 0, 6.283); g.fill() } }, [6, 6])
put(new THREE.CircleGeometry(7.4, 48).rotateX(-Math.PI / 2), std('#fff', { map: solT, roughness: 1 }), 0, .001, 0)
// au-dessus : le dessous de la cuisine, et la trappe ouverte d'où tombe la lumière
const ku = new THREE.Group(); ku.position.set(0, 9, 0); S.add(ku); box(6.2, .5, 5.2, std('#3b2d26', { roughness: .9 }), 0, 0, 0, ku)
put(new THREE.PlaneGeometry(.7, .7).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd9a0' }), 1.0, -.26, .4, ku)
const beam = put(new THREE.CylinderGeometry(.3, 1.4, 9, 24, 1, true), new THREE.MeshBasicMaterial({ color: '#ffd9a0', transparent: true, opacity: .06, side: THREE.DoubleSide, depthWrite: false }), 1.0, -4.5, .4, ku); beam.castShadow = false

/* ---------- la porte rouge : quand la salle est inaugurée, une porte s'ouvre au bord du rocher, vers la chambre noire ---------- */
const PR = new THREE.Group(); PR.position.set(-4.9, 0, -5.2); PR.rotation.y = Math.atan2(4.9, 5.2); PR.visible = false; S.add(PR)
{ const rouge = std('#8e1414', { roughness: .5 }), cadre = std('#1a1214', { roughness: .7 })
  box(1.2, .12, .22, cadre, 0, 2.3, 0, PR); box(.12, 2.3, .22, cadre, -.56, 1.15, 0, PR); box(.12, 2.3, .22, cadre, .56, 1.15, 0, PR)
  const pt = box(1, 2.18, .06, rouge, 0, 1.09, .02, PR); pt.userData.porteRouge = true
  put(new THREE.SphereGeometry(.05, 12, 8), std('#c9a86a', { metalness: .8, roughness: .3 }), .36, 1.05, .08, PR)
  put(new THREE.SphereGeometry(.09, 16, 12), new THREE.MeshBasicMaterial({ color: '#ff2a1a' }), 0, 2.55, .06, PR)
  const l = new THREE.PointLight('#ff2a1a', 2.5, 5); l.position.set(0, 2.5, .5); PR.add(l)
  const sg = ctex(256, 96, (g, w, h) => { g.fillStyle = '#140a0a'; g.fillRect(0, 0, w, h); g.fillStyle = '#ff4a3a'; g.font = '700 46px serif'; g.textAlign = 'center'; g.fillText('暗室', w / 2, 52); g.font = '700 16px monospace'; g.fillText('CHAMBRE NOIRE', w / 2, 82) })
  const sm = put(new THREE.PlaneGeometry(.7, .26), new THREE.MeshBasicMaterial({ map: sg }), 0, 2.05, .06, PR); sm.userData.porteRouge = true }

/* ---------- l'état du chantier (partagé, collection « studio », document « chantier ») ---------- */
const ETAPES = [['plan', 'Le plan', '設計'], ['fondations', 'Les fondations', '基礎'], ['murs', 'Les murs', '壁'], ['toit', 'Le toit', '屋根'], ['isolation', 'L’isolation acoustique', '遮音'], ['elec', 'L’électricité', '電気'], ['acoustique', 'Le traitement acoustique', '吸音'], ['finitions', 'Les finitions', '仕上'], ['equipement', 'L’équipement', '機材']]
const BRIQUES = { rouge: ['Brique pleine rouge', '#a4492f', 'La brique de terre cuite classique. Lourde : plus un mur est lourd, mieux il arrête le son.'], claire: ['Brique de Paris', '#d8b48a', 'Plus claire, cuite moins fort. On la voit sur les immeubles de faubourg.'], noire: ['Brique émaillée noire', '#24201f', 'Vernissée : elle brille un peu et ne prend pas la poussière.'], verre: ['Brique de verre', '#cfe3ea', 'Elle laisse passer la lumière, mais elle isole moins bien : à garder pour une bande en haut du mur.'] }
const APPAREILS = { panneresse: ['Panneresse', 'Toutes les briques posées en long, chaque rang décalé d’une demi-brique. Le plus simple et le plus courant.'], anglais: ['Appareil anglais', 'Un rang en long, un rang en boutisse (briques posées en travers). Très solide : on le voit sur les vieux murs anglais.'], flamand: ['Appareil flamand', 'Dans le même rang, une brique en long, une en travers, en alternance. Le mur des maisons de Flandre.'] }
let ST = { etape: 0, L: 600, P: 450, H: 300, porte: 'sud', portePos: 0, fond: [], brique: 'rouge', app: 'panneresse', murs: { nord: 0, sud: 0, est: 0, ouest: 0 }, toit: [], toitN: 0, iso: [], porteAc: false, elec: [], ac: [], fin: { sol: 'chene', murs: 'platre', plafond: 'sumi', led: 'chaude' }, equip: [], fini: false }
let saveT = 0, LOADED = false
function save() { if (!store.db) return; clearTimeout(saveT); saveT = setTimeout(() => store.db.collection('studio').doc('chantier').set({ ...JSON.parse(JSON.stringify(ST)), by: me, at: Date.now() }).catch(() => { }), 700) }
let notiT = 0
function etapeOk(i) { son('ok'); const [, n] = ETAPES[i]; toast(n + ' : terminé.', 2600); if (me !== 'lina' && Date.now() - notiT > 3e5) { notiT = Date.now(); void ({ title: '🧱 Le chantier avance', message: NAME[me] + ' a terminé : ' + n.toLowerCase() + '.', tags: ['bricks'], page: 'studio.html' }) } }

/* ---------- la géométrie : dimensions en mètres ---------- */
const BR = { l: .22, h: .055, j: .01 }, MOD = { l: BR.l + BR.j, h: BR.h + BR.j }, EP = .105
const L = () => ST.L / 100, P = () => ST.P / 100, H = () => ST.H / 100
const MURS = ['nord', 'est', 'sud', 'ouest']
function murInfo(m) { // longueur extérieure, centre, rotation ; les murs nord/sud couvrent les angles
  const l = L(), p = P(); if (m === 'nord') return { len: l + 2 * EP, x: 0, z: -p / 2 - EP / 2, ry: 0 }; if (m === 'sud') return { len: l + 2 * EP, x: 0, z: p / 2 + EP / 2, ry: Math.PI }
  if (m === 'est') return { len: p, x: l / 2 + EP / 2, z: 0, ry: -Math.PI / 2 }; return { len: p, x: -l / 2 - EP / 2, z: 0, ry: Math.PI / 2 } }
const PORTE = { w: .9, h: 2.1 }
function rangs() { return Math.floor(H() / MOD.h) }
// la liste ordonnée des briques d'un mur (rang par rang), sans celles de la porte
const LISTE = {}
function briquesDe(m) { const key = [m, ST.L, ST.P, ST.H, ST.porte, ST.portePos, ST.app].join(); if (LISTE[m] && LISTE[m].key === key) return LISTE[m].b
  const { len } = murInfo(m), nr = rangs(), out = [], porte = ST.porte === m, px0 = ST.portePos / 100 - PORTE.w / 2, px1 = px0 + PORTE.w
  for (let r = 0; r < nr; r++) { const y = r * MOD.h + BR.h / 2, bout = ST.app === 'anglais' && r % 2 === 1
    let x = -len / 2 + (ST.app === 'panneresse' && r % 2 ? -MOD.l / 2 : 0), k = 0
    while (x < len / 2 - .001) { const flam = ST.app === 'flamand' && k % 2 === 1, w = (bout || flam) ? EP : BR.l, step = w + BR.j
      let a = Math.max(x, -len / 2), b = Math.min(x + w, len / 2); if (b - a > .02) { const inDoor = porte && y < PORTE.h && b > px0 && a < px1; if (!inDoor) out.push([(a + b) / 2, y, b - a, (bout || flam) ? 1 : 0]) }
      x += step; k++ } }
  LISTE[m] = { key, b: out }; return out }
const totalMur = m => briquesDe(m).length

/* ---------- le rendu ---------- */
const site = new THREE.Group(); S.add(site)
const mortier = std('#bdb5a6', { roughness: 1 })
const IM = {}, CORE = {}, LINTEAU = {}
const bmat = () => { const c = BRIQUES[ST.brique] || BRIQUES.rouge; return ST.brique === 'verre' ? new THREE.MeshPhysicalMaterial({ color: c[1], roughness: .1, transparent: true, opacity: .55 }) : ST.brique === 'noire' ? std(c[1], { roughness: .25 }) : std(c[1], { roughness: .85 }) }
let LAYER = {}
function clearGroup(g) { while (g.children.length) { const c = g.children.pop(); c.traverse?.(o => { o.geometry?.dispose?.() }) } }
const parts = { fond: new THREE.Group(), murs: new THREE.Group(), toit: new THREE.Group(), iso: new THREE.Group(), elec: new THREE.Group(), ac: new THREE.Group(), fin: new THREE.Group(), equip: new THREE.Group(), guide: new THREE.Group() }
Object.values(parts).forEach(g => site.add(g))
const murG = {}
function drawFond() { const g = parts.fond; clearGroup(g); const l = L(), p = P(), f = ST.fond, W = l + 2 * EP + .3, D = p + 2 * EP + .3
  if (f.includes('tracer')) { const lm = new THREE.LineBasicMaterial({ color: '#ffd45a' }); const pts = [[-W / 2, -D / 2], [W / 2, -D / 2], [W / 2, D / 2], [-W / 2, D / 2], [-W / 2, -D / 2]].map(([x, z]) => new THREE.Vector3(x, .03, z)); g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), lm)); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(.04, .5, .04, std('#c8a46a'), x * (W / 2 + .3), .25, z * (D / 2 + .3), g) }
  if (f.includes('creuser') && !f.includes('couler')) put(new THREE.BoxGeometry(W, .02, D), std('#3a2f2a', { roughness: 1 }), 0, .012, 0, g)
  if (f.includes('coffrer') && !f.includes('decoffrer')) { const wd = std('#c9a46a', { roughness: .8 }); box(W + .1, .25, .04, wd, 0, .125, -D / 2 - .05, g); box(W + .1, .25, .04, wd, 0, .125, D / 2 + .05, g); box(.04, .25, D + .1, wd, -W / 2 - .05, .125, 0, g); box(.04, .25, D + .1, wd, W / 2 + .05, .125, 0, g) }
  if (f.includes('ferrailler') && !f.includes('couler')) { const st = std('#6d4b3a', { metalness: .6, roughness: .6 }); for (let x = -W / 2 + .15; x < W / 2; x += .3) box(.012, .012, D - .1, st, x, .08, 0, g); for (let z = -D / 2 + .15; z < D / 2; z += .3) box(W - .1, .012, .012, st, 0, .09, z, g) }
  if (f.includes('plots')) { const pm = std('#2a2a2a', { roughness: .9 }); for (let x = -l / 2; x <= l / 2 + .01; x += l / 4) for (let z = -p / 2; z <= p / 2 + .01; z += p / 3) put(new THREE.CylinderGeometry(.07, .07, .04, 16), pm, x, .22, z, g) }
  if (f.includes('couler')) { const conc = ctex(256, 256, (c, w, h) => { c.fillStyle = '#a8a49c'; c.fillRect(0, 0, w, h); for (let i = 0; i < 600; i++) { c.fillStyle = `rgba(0,0,0,${Math.random() * .08})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2) } }, [3, 3]); box(W, .2, D, std('#fff', { map: conc, roughness: .9 }), 0, .1, 0, g); if (f.includes('plots')) box(l + 2 * EP, .08, p + 2 * EP, std('#b8b3aa', { map: conc, roughness: .8 }), 0, .28, 0, g) } }
const Y0 = () => ST.fond.includes('plots') ? .32 : .2
function drawMurs() { const g = parts.murs; clearGroup(g); const bm = bmat(), geo = new THREE.BoxGeometry(1, BR.h, EP)
  for (const m of MURS) { const { len, x, z, ry } = murInfo(m), list = briquesDe(m), n = Math.min(ST.murs[m] || 0, list.length), wg = new THREE.Group(); wg.position.set(x, Y0(), z); wg.rotation.y = ry; g.add(wg); murG[m] = wg
    if (n) { const im = new THREE.InstancedMesh(geo, bm, n), M4 = new THREE.Matrix4(); for (let i = 0; i < n; i++) { const [bx, by, bw, bt] = list[i]; M4.compose(new THREE.Vector3(bx, by, 0), new THREE.Quaternion(), new THREE.Vector3(bw, 1, bt ? .98 : 1)); im.setMatrixAt(i, M4) } im.castShadow = im.receiveShadow = true; wg.add(im); IM[m] = im
      const topY = list[n - 1][1] + BR.h / 2; const coreLen = len - .02; const core = box(coreLen, Math.max(.01, topY - .005), EP * .8, mortier, 0, topY / 2, 0, wg)
      if (ST.porte === m) { const px = ST.portePos / 100; core.visible = false; // le joint ne doit pas boucher la porte : on le coupe en deux
        const a0 = -len / 2, a1 = px - PORTE.w / 2, b0 = px + PORTE.w / 2, b1 = len / 2; box(a1 - a0, topY - .005, EP * .8, mortier, (a0 + a1) / 2, topY / 2, 0, wg); box(b1 - b0, topY - .005, EP * .8, mortier, (b0 + b1) / 2, topY / 2, 0, wg); if (topY > PORTE.h) { box(PORTE.w, Math.min(topY, H()) - PORTE.h, EP * .8, mortier, px, (PORTE.h + Math.min(topY, H())) / 2, 0, wg); box(PORTE.w + .4, .12, EP, std('#5c5048'), px, PORTE.h + .06, .001, wg) } } } } }
function drawToit() { const g = parts.toit; clearGroup(g); const l = L(), p = P(), y = Y0() + rangs() * MOD.h, wd = std('#c9a46a', { roughness: .7 })
  const nS = Math.floor((l + 2 * EP) / .4) + 1; for (let i = 0; i < Math.min(ST.toitN, nS); i++) box(.07, .2, p + 2 * EP + .1, wd, -l / 2 - EP + .035 + i * (l + 2 * EP - .07) / (nS - 1), y + .1, 0, g)
  if (ST.toit.includes('panneaux')) box(l + 2 * EP + .1, .022, p + 2 * EP + .1, std('#c8a06a', { map: ctex(256, 256, (c, w, h) => { c.fillStyle = '#c8a06a'; c.fillRect(0, 0, w, h); for (let i = 0; i < 400; i++) { c.fillStyle = `rgba(${90 + Math.random() * 80},${60 + Math.random() * 40},20,.5)`; c.fillRect(Math.random() * w, Math.random() * h, 6 + Math.random() * 14, 2 + Math.random() * 4) } }, [2, 2]), roughness: .9 }), 0, y + .211, 0, g)
  if (ST.toit.includes('membrane')) box(l + 2 * EP + .2, .01, p + 2 * EP + .2, std('#1e1e22', { roughness: .4 }), 0, y + .228, 0, g)
  g.userData.y = y }
const nS = () => Math.floor((L() + 2 * EP) / .4) + 1
function drawIso() { const g = parts.iso; clearGroup(g); const l = L(), p = P(), h = rangs() * MOD.h, y0 = Y0(), d = ST.iso, gap = .02
  const inner = (off, th, mat) => { for (const m of MURS) { const ns = m === 'nord' || m === 'sud', len = (ns ? l : p) - 2 * off, w = th; const o = box(ns ? len : w, h - .02, ns ? w : len, mat, m === 'est' ? l / 2 - off - w / 2 : m === 'ouest' ? -l / 2 + off + w / 2 : 0, y0 + h / 2, m === 'nord' ? -p / 2 + off + w / 2 : m === 'sud' ? p / 2 - off - w / 2 : 0, g); o.userData.mur = m } }
  if (d.includes('rails')) { const met = std('#b9bec4', { metalness: .9, roughness: .35 }); for (const m of MURS) { const ns = m === 'nord' || m === 'sud', len = ns ? l : p; for (let t = -len / 2 + .3; t < len / 2; t += .6) { const x = ns ? t : (m === 'est' ? l / 2 - gap - .025 : -l / 2 + gap + .025), z = ns ? (m === 'nord' ? -p / 2 + gap + .025 : p / 2 - gap - .025) : t; const o = box(.05, h - .02, .05, met, x, y0 + h / 2, z, g); o.userData.mur = m } } }
  if (d.includes('laine')) inner(gap, .045, std('#d9c36a', { roughness: 1 }))
  if (d.includes('plaque1')) inner(gap + .05, .013, std('#e9e6df', { roughness: .95 }))
  if (d.includes('plaque2')) inner(gap + .063, .013, std('#dfe3ea', { roughness: .95 }))
  if (d.includes('plafond')) box(l - .1, .08, p - .1, std('#e6e3dc', { roughness: .95 }), 0, y0 + h - .06, 0, g).userData.plafond = 1
  if (d.includes('joint')) { const jm = std('#2a2a2a'); for (const m of MURS) { const ns = m === 'nord' || m === 'sud'; box(ns ? l - .1 : .015, .015, ns ? .015 : p - .1, jm, m === 'est' ? l / 2 - .09 : m === 'ouest' ? -l / 2 + .09 : 0, y0 + .01, m === 'nord' ? -p / 2 + .09 : m === 'sud' ? p / 2 - .09 : 0, g).userData.mur = m } }
  if (ST.porteAc) { const { x, z, ry } = murInfo(ST.porte), dg = new THREE.Group(); dg.position.set(x, y0, z); dg.rotation.y = ry; g.add(dg); const px = ST.portePos / 100; box(PORTE.w - .04, PORTE.h - .02, EP * 1.4, std('#3d3d44', { roughness: .4, metalness: .2 }), px, PORTE.h / 2, 0, dg); box(.03, .25, .05, std('#c9a86a', { metalness: .9, roughness: .3 }), px + PORTE.w / 2 - .12, 1.05, .08, dg); dg.userData.mur = ST.porte } }
// l'intérieur : la surface de chaque mur (face intérieure), pour poser prises, panneaux, finitions
const IN = () => (ST.iso.includes('plaque2') ? .02 + .076 : ST.iso.includes('plaque1') ? .02 + .063 : ST.iso.includes('laine') ? .065 : .0)
const ELEC = { prise: ['Prise', '#f4f4f0', [.08, .08, .02]], inter: ['Interrupteur', '#f4f4f0', [.08, .08, .02]], spot: ['Spot au plafond', '#e8e8e8', [.1, .02, .1]], tableau: ['Tableau électrique', '#d9dade', [.35, .5, .1]], audio: ['Prise audio (circuit dédié)', '#c8261e', [.08, .08, .02]] }
const ACC = { absorbeur: ['Panneau absorbant', 'Laine de roche dense dans un cadre tendu de tissu. Il boit les médiums et les aigus.', [.6, 1.2, .1], .9, .72], basstrap: ['Piège à basses', 'Un gros prisme d’absorbant posé dans un angle, du sol au plafond : c’est là que les basses s’accumulent.', [.6, 2.2, .6], .95, 2.6], diffuseur: ['Diffuseur', 'Des puits de profondeurs différentes (calculés par Manfred Schroeder) : le son est renvoyé dans toutes les directions au lieu d’un écho net.', [.6, .6, .2], .35, .36], nuage: ['Nuage au plafond', 'Un panneau suspendu au-dessus de la place d’écoute, contre la réflexion du plafond.', [1.2, .1, 1.2], .9, 2.2] }
const EQUIP = { piano: ['Piano droit', 'ピアノ'], batterie: ['Batterie', '太鼓'], platines: ['Platines et table de mixage', 'DJ'], enceintes: ['Enceintes de studio', '音'], console: ['Console et écrans', '卓'], canape: ['Canapé', 'ソファ'], vinyles: ['Bac à vinyles', '盤'], ampli: ['Ampli guitare', 'アンプ'], synth: ['Synthétiseur', 'シンセ'], micro: ['Micro sur pied', 'マイク'], tapis: ['Tapis', '敷物'], plante: ['Plante', '植'] }
function drawElec() { const g = parts.elec; clearGroup(g); for (const e of ST.elec) { const d = ELEC[e.t]; if (!d) continue; const o = box(...d[2], std(d[1], { roughness: .4, emissive: e.t === 'spot' ? '#fff2d0' : '#000', emissiveIntensity: e.t === 'spot' ? 1.2 : 0 }), e.p[0], e.p[1], e.p[2], g); o.rotation.y = e.r || 0; if (e.t === 'audio') { const o2 = box(.03, .03, .025, std('#111'), e.p[0], e.p[1], e.p[2], g); o2.rotation.y = e.r || 0 } } }
const fabric = c => std(c, { roughness: 1 })
function drawAc() { const g = parts.ac; clearGroup(g); for (const a of ST.ac) { const d = ACC[a.t]; if (!d) continue
  if (a.t === 'basstrap') { const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(.6, 0); sh.lineTo(0, .6); sh.lineTo(0, 0); const o = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: H() * .9, bevelEnabled: false }), fabric(COUL[a.c] || '#3d3b3a')); o.rotation.x = -Math.PI / 2; const wr = new THREE.Group(); wr.position.set(a.p[0], Y0(), a.p[2]); wr.rotation.y = a.r || 0; wr.add(o); g.add(wr); continue }
  if (a.t === 'diffuseur') { const wr = new THREE.Group(); wr.position.set(...a.p); wr.rotation.y = a.r || 0; g.add(wr); const dep = [0, 1, 4, 2, 2, 4, 1]; for (let i = 0; i < 7; i++) for (let j = 0; j < 7; j++) box(.08, .08, .04 + dep[(i * i + j * j) % 7] * .035, std('#c9a46a', { roughness: .6 }), -.27 + i * .09, -.27 + j * .09, (.04 + dep[(i * i + j * j) % 7] * .035) / 2, wr); continue }
  const o = box(...d[2], fabric(COUL[a.c] || '#3d3b3a'), a.p[0], a.p[1], a.p[2], g); o.rotation.y = a.r || 0 } }
function drawFin() { const g = parts.fin; clearGroup(g); if (ST.etape < 7) return; const l = L(), p = P(), y0 = Y0(), h = rangs() * MOD.h, f = ST.fin, inn = IN()
  const solM = f.sol === 'moquette' ? std('#3a3550', { roughness: 1 }) : f.sol === 'beton' ? std('#9a968f', { roughness: .4 }) : (() => { const t = new THREE.CanvasTexture(woodCanvas(f.sol || 'chene', 512, 512)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(l, p); return std('#fff', { map: t, roughness: .5 }) })()
  box(l - 2 * inn - .02, .02, p - 2 * inn - .02, solM, 0, y0 + .01, 0, g).userData.sol = 1
  const wm = std(COUL[f.murs] || '#d9cdb8', { roughness: .9 }); for (const m of MURS) { const ns = m === 'nord' || m === 'sud', len = (ns ? l : p) - 2 * inn - .01; const o = box(ns ? len : .004, h - .03, ns ? .004 : len, wm, m === 'est' ? l / 2 - inn - .003 : m === 'ouest' ? -l / 2 + inn + .003 : 0, y0 + h / 2, m === 'nord' ? -p / 2 + inn + .003 : m === 'sud' ? p / 2 - inn - .003 : 0, g); o.userData.mur = m; o.userData.surf = 1 }
  box(l - .1, .01, p - .1, std(COUL[f.plafond] || '#3d3b3a', { roughness: .95 }), 0, y0 + h - .105, 0, g).userData.plafond = 1
  const led = { chaude: '#ffb36b', neutre: '#fff1dc', bleue: '#5f7aff', rouge: '#ff3a3a', violette: '#a45cff' }[f.led] || '#ffb36b'
  for (const m of MURS) { const ns = m === 'nord' || m === 'sud', len = (ns ? l : p) - .4; box(ns ? len : .02, .02, ns ? .02 : len, new THREE.MeshBasicMaterial({ color: led }), m === 'est' ? l / 2 - inn - .03 : m === 'ouest' ? -l / 2 + inn + .03 : 0, y0 + h - .14, m === 'nord' ? -p / 2 + inn + .03 : m === 'sud' ? p / 2 - inn - .03 : 0, g).userData.mur = m }
  const pl = new THREE.PointLight(led, 3, Math.max(l, p) * 1.3, 1.4); pl.position.set(0, y0 + h - .4, 0); g.add(pl) }
function meuble(t) { const G = new THREE.Group(), B = (w, h, d, c, x, y, z, o = {}) => box(w, h, d, std(c, o), x, y, z, G), Cy = (r, h, c, x, y, z, o = {}) => put(new THREE.CylinderGeometry(r, r, h, 24), std(c, o), x, y, z, G)
  if (t === 'piano') { B(1.5, 1.25, .6, '#141212', 0, .625, 0, { roughness: .2 }); B(1.4, .04, .25, '#f4f2ec', 0, .74, .38); B(1.5, .06, .3, '#141212', 0, .72, .38, { roughness: .2 }); B(.6, .5, .35, '#141212', 0, .25, .9) }
  if (t === 'batterie') { Cy(.28, .45, '#c8261e', 0, .3, 0, { roughness: .3 }); const k = G.children[0]; k.rotation.x = Math.PI / 2; Cy(.18, .16, '#e9e6df', -.45, .62, .2); Cy(.17, .2, '#c8261e', .2, .78, -.1); Cy(.2, .25, '#c8261e', .5, .45, .2); for (const [x, z, y] of [[-.6, -.2, 1.0], [.7, -.3, 1.15], [-.35, .45, .95]]) { Cy(.008, y, '#ccc', x, y / 2, z, { metalness: .9, roughness: .2 }); Cy(.22, .006, '#c9a14a', x, y, z, { metalness: .9, roughness: .25 }) } Cy(.18, .5, '#222', 0, .25, .55) }
  if (t === 'platines') { B(1.6, .9, .6, '#2a2420', 0, .45, 0); for (const x of [-.5, .5]) { B(.45, .1, .36, '#1c1c1c', x, .95, 0); Cy(.15, .02, '#111', x - .02, 1.01, 0) } B(.3, .1, .36, '#262626', 0, .95, 0) }
  if (t === 'enceintes') { for (const x of [-1, 1]) { Cy(.02, 1.0, '#333', x * .9, .5, 0); B(.25, .4, .3, '#1a1a1a', x * .9, 1.2, 0); Cy(.08, .02, '#555', x * .9, 1.12, .16).rotation.x = Math.PI / 2; Cy(.03, .02, '#888', x * .9, 1.3, .16).rotation.x = Math.PI / 2 } }
  if (t === 'console') { B(1.8, .75, .8, '#2b2622', 0, .375, 0); B(1.2, .1, .5, '#1a1a1a', 0, .8, .05); for (const x of [-.45, .45]) { B(.6, .38, .03, '#0d0d0d', x, 1.2, -.25); B(.56, .34, .01, '#284a7a', x, 1.2, -.233, { emissive: '#284a7a', emissiveIntensity: .5 }) } }
  if (t === 'canape') { B(2, .4, .9, '#3d3b3a', 0, .25, 0, { roughness: 1 }); B(2, .45, .2, '#3d3b3a', 0, .6, -.35, { roughness: 1 }); B(.18, .35, .9, '#3d3b3a', -.91, .5, 0, { roughness: 1 }); B(.18, .35, .9, '#3d3b3a', .91, .5, 0, { roughness: 1 }) }
  if (t === 'vinyles') { B(1.0, .8, .4, '#c9a46a', 0, .4, 0, { roughness: .6 }); for (let i = 0; i < 26; i++) B(.008, .31, .31, ['#1a1520', '#c8261e', '#e8dcc0', '#2a4a7a', '#d9a03a'][i % 5], -.42 + i * .033, .6, .02) }
  if (t === 'ampli') { B(.6, .5, .28, '#1c1c1c', 0, .25, 0); B(.5, .32, .01, '#4a4038', 0, .22, .145, { roughness: 1 }); B(.55, .06, .01, '#c9a14a', 0, .44, .145, { metalness: .8, roughness: .3 }) }
  if (t === 'synth') { B(1.0, .7, .4, '#2a2a2a', 0, .35, 0); B(1.0, .12, .4, '#d9d4cc', 0, .76, 0); for (let i = 0; i < 24; i++) B(.035, .015, .14, i % 7 === 2 || i % 7 === 6 ? '#111' : '#f4f2ec', -.42 + i * .037, .83, .1) }
  if (t === 'micro') { Cy(.15, .02, '#222', 0, .01, 0); Cy(.012, 1.5, '#333', 0, .75, 0, { metalness: .8 }); put(new THREE.SphereGeometry(.05, 16, 12), std('#c9c9c9', { metalness: .8, roughness: .3 }), 0, 1.55, 0, G) }
  if (t === 'tapis') B(2.4, .01, 1.7, '#7a3550', 0, .005, 0, { roughness: 1 })
  if (t === 'plante') { Cy(.18, .4, '#c66b3d', 0, .2, 0); for (let k = 0; k < 6; k++) put(new THREE.SphereGeometry(.25, 12, 8), std('#4f7a3a'), Math.sin(k) * .15, .65 + (k % 3) * .2, Math.cos(k) * .15, G) }
  G.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true }); return G }
function drawEquip() { const g = parts.equip; clearGroup(g); for (const e of ST.equip) { const o = meuble(e.t); o.position.set(e.p[0], Y0() + .02, e.p[2]); o.rotation.y = e.r || 0; g.add(o) } drawGuide() }
// le triangle d'écoute : les deux enceintes et la tête forment un triangle équilatéral ; la tête à 38 % de la longueur
function drawGuide() { const g = parts.guide; clearGroup(g); if (ST.etape !== 8) return; const p = P(), y = Y0() + .03, z = -p / 2 + p * .62, mat = new THREE.LineDashedMaterial({ color: '#ffd45a', dashSize: .1, gapSize: .06 }), d = 1.4, h = d * Math.sqrt(3) / 2
  const pts = [[-d / 2, z - h], [d / 2, z - h], [0, z], [-d / 2, z - h]].map(([x, zz]) => new THREE.Vector3(x, y, zz)); const ln = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat); ln.computeLineDistances(); g.add(ln)
  put(new THREE.RingGeometry(.12, .16, 32).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd45a' }), 0, y, z, g) }
function drawAll() { drawFond(); drawMurs(); drawToit(); drawIso(); drawElec(); drawAc(); drawFin(); drawEquip() }

/* ---------- la caméra : tourner autour, s'approcher ---------- */
let th = .6, ph = .95, dist = 13, tTh = th, tPh = ph, tDist = dist, tgt = new THREE.Vector3(0, 1, 0), CUT = false
function resize() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 62 : 48; cam.updateProjectionMatrix() } addEventListener('resize', resize); resize()
const ptrs = new Map(); let drag = null, pinch = 0
cv.addEventListener('pointerdown', e => { ac(); ptrs.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); if (ptrs.size === 1) drag = { x: e.clientX, y: e.clientY, th: tTh, ph: tPh, moved: 0 }; else { drag = null; const [a, b] = [...ptrs.values()]; pinch = Math.hypot(a[0] - b[0], a[1] - b[1]) } })
cv.addEventListener('pointermove', e => { if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, [e.clientX, e.clientY])
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) tDist = Math.max(3, Math.min(26, tDist * pinch / d)); pinch = d; return }
  if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.hypot(dx, dy)); if (drag.moved > 6) { tTh = drag.th - dx * .008; tPh = Math.max(.12, Math.min(1.5, drag.ph - dy * .006)) } })
cv.addEventListener('pointerup', e => { ptrs.delete(e.pointerId); const d = drag; drag = null; if (ptrs.size < 2) pinch = 0; if (d && d.moved < 8) tap(e) })
cv.addEventListener('wheel', e => { tDist = Math.max(3, Math.min(26, tDist * (1 + Math.sign(e.deltaY) * .1))) }, { passive: true })
$('#bCut').onclick = () => { CUT = !CUT; $('#bCut').classList.toggle('on', CUT); toast(CUT ? 'Vue en coupe : les murs face à toi disparaissent.' : 'Vue entière.', 2200) }
const rc = new THREE.Raycaster(), v2 = new THREE.Vector2()
function hitAt(e, objs) { v2.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1); rc.setFromCamera(v2, cam); return rc.intersectObjects(objs, true).find(h => { let o = h.object; while (o) { if (o.visible === false) return false; o = o.parent } return true }) }

/* ---------- le panneau du chantier ---------- */
let TOOL = null, SEL = { prise: 'prise', ac: 'absorbeur', acC: 'sumi', eq: 'piano' }
const pro = t => `<div class="pro">${t}</div>`
function bolt() { const l = ST.L, w = ST.P, h = ST.H, a = l / h, b = w / h; const inside = a < 3 && b < 2 && a >= 1.1 * b && a <= 4.5 * b - 4 && b > 1; const ratio = `1 : ${(w / h).toFixed(2)} : ${(l / h).toFixed(2)}`; return { ok: inside, ratio } }
function rt60() { const l = L(), p = P(), h = rangs() * MOD.h, V = l * p * h; let A = 0
  const wallA = 2 * (l + p) * h, floorA = l * p, ceilA = l * p, fin = ST.fin
  const aW = ST.iso.includes('plaque2') ? .06 : .03, aF = fin.sol === 'moquette' ? .3 : fin.sol === 'beton' ? .02 : .1, aC = .05
  let covW = 0, covC = 0; for (const a of ST.ac) { const d = ACC[a.t]; if (!d) continue; A += d[3] * d[4]; if (a.t === 'nuage') covC += 1.44; else covW += d[2][0] * d[2][1] }
  A += Math.max(0, wallA - covW) * aW + floorA * aF + Math.max(0, ceilA - covC) * aC + ST.equip.length * .8
  return { rt: .161 * V / Math.max(A, .1), V } }
function steps() { $('#steps').innerHTML = ETAPES.map((_, i) => `<i class="${i < ST.etape || ST.fini ? 'ok' : i === ST.etape ? 'cur' : ''}"></i>`).join('') }
function ui() { steps(); const i = Math.min(ST.etape, 8), [k, nom, kj] = ETAPES[i]; $('#sK').textContent = ST.fini ? 'LA SALLE EST FINIE' : `ÉTAPE ${i + 1} / 9 · ${kj}`; $('#sH').textContent = ST.fini ? 'La salle de musique' : nom
  let h = '', next = false; TOOL = null
  if (ST.fini) { h = `<p class="d">La salle est construite. Tu peux encore changer les finitions et déplacer l’équipement.</p><button class="big" type="button" id="bPdf" style="background:#c8261e">LE PLAN D’ARCHITECTE (PDF)</button><div class="acts"><button type="button" id="bLire">LE MOT DE LINA</button><button type="button" data-go="7">LES FINITIONS</button><button type="button" data-go="8">L’ÉQUIPEMENT</button></div>` }
  else if (k === 'plan') { const b = bolt(); h = `<p class="d">Les dimensions intérieures de la salle. Tout le reste en dépend.</p>
    <div class="fr"><label>LONGUEUR<b id="vL">${(ST.L / 100).toFixed(2)} m</b></label><input type="range" min="300" max="800" step="5" value="${ST.L}" data-d="L"></div>
    <div class="fr"><label>LARGEUR<b id="vP">${(ST.P / 100).toFixed(2)} m</b></label><input type="range" min="250" max="600" step="5" value="${ST.P}" data-d="P"></div>
    <div class="fr"><label>HAUTEUR SOUS PLAFOND<b id="vH">${(ST.H / 100).toFixed(2)} m</b></label><input type="range" min="240" max="380" step="5" value="${ST.H}" data-d="H"></div>
    <p class="d" id="bolt">Proportions ${b.ratio} : <b style="color:${b.ok ? '#7fd1c0' : '#ffb36b'}">${b.ok ? 'dans la zone de Bolt, bonnes pour le son' : 'hors de la zone de Bolt, les basses vont résonner'}</b>.</p>
    <div class="acts">${MURS.map(m => `<button type="button" data-porte="${m}" class="${ST.porte === m ? 'on' : ''}">PORTE ${m.toUpperCase()}</button>`).join('')}</div>
    <div class="fr"><label>POSITION DE LA PORTE<b id="vD">${ST.portePos > 0 ? '+' : ''}${ST.portePos} cm</b></label><input type="range" min="${-Math.round(((ST.porte === 'nord' || ST.porte === 'sud' ? ST.L : ST.P) / 2) - 70)}" max="${Math.round(((ST.porte === 'nord' || ST.porte === 'sud' ? ST.L : ST.P) / 2) - 70)}" step="5" value="${ST.portePos}" data-d="portePos"></div>
    ${pro('<b>Pourquoi pas un cube ?</b> Dans une pièce, les basses rebondissent entre les murs face à face et certaines notes deviennent énormes (les « modes propres »). Si deux dimensions sont égales ou multiples, ces notes s’additionnent. Richard Bolt a calculé en 1946 une zone de proportions qui les répartit bien.')}`; next = true }
  else if (k === 'fondations') { const seq = [['tracer', 'Tracer', 'On tend des cordeaux entre des chaises d’implantation : c’est le contour exact de la salle.'], ['creuser', 'Creuser', 'On décape la terre sur vingt centimètres pour poser la dalle sur un sol stable.'], ['coffrer', 'Coffrer', 'Des planches tout autour retiennent le béton frais.'], ['ferrailler', 'Ferrailler', 'Un treillis d’acier tous les 30 cm : le béton résiste à l’écrasement, l’acier à la traction.'], ['couler', 'Couler le béton', 'On coule, on vibre pour chasser l’air, on tire à la règle. Il faut 28 jours pour qu’il soit dur.'], ['plots', 'Plots antivibratiles', 'Une deuxième dalle flotte sur des plots de caoutchouc : les vibrations de la batterie ne passent plus dans le sol. C’est le premier morceau de la « boîte dans la boîte ».']]
    const n = ST.fond.length, cur = seq[n]; h = `<p class="d">${n}/6 · ${cur ? esc(cur[2]) : 'La dalle est prête.'}</p><div class="acts">${seq.map(([id, l], j) => `<button type="button" data-fond="${id}" class="${ST.fond.includes(id) ? 'on' : ''}" ${j !== n ? 'disabled' : ''}>${j + 1}. ${l.toUpperCase()}</button>`).join('')}</div>`; next = n === 6 }
  else if (k === 'murs') { const tot = MURS.reduce((s, m) => s + totalMur(m), 0), pos = MURS.reduce((s, m) => s + Math.min(ST.murs[m], totalMur(m)), 0), started = pos > 0
    h = `<p class="d">${pos} / ${tot} briques. ${MURS.map(m => `${m} ${Math.min(ST.murs[m], totalMur(m))}/${totalMur(m)}`).join(' · ')}</p><div class="gauge"><i style="width:${(pos / tot * 100).toFixed(1)}%"></i></div>
      ${started ? '' : `<div class="fr"><label>LA BRIQUE</label></div><div class="acts">${Object.entries(BRIQUES).map(([id, b]) => `<button type="button" data-br="${id}" class="${ST.brique === id ? 'on' : ''}">${b[0].toUpperCase()}</button>`).join('')}</div>${pro(esc(BRIQUES[ST.brique][2]))}<div class="fr"><label>L’APPAREIL</label></div><div class="acts">${Object.entries(APPAREILS).map(([id, a]) => `<button type="button" data-app="${id}" class="${ST.app === id ? 'on' : ''}">${a[0].toUpperCase()}</button>`).join('')}</div>${pro(esc(APPAREILS[ST.app][1]))}`}
      <div class="fr"><label>LE MUR</label></div><div class="acts">${MURS.map(m => `<button type="button" data-mur="${m}" class="${SEL.mur === m ? 'on' : ''}">${m.toUpperCase()}${ST.murs[m] >= totalMur(m) ? ' ✓' : ''}</button>`).join('')}</div>
      <div class="acts"><button type="button" data-pose="1">+1 BRIQUE</button><button type="button" data-pose="rang">+1 RANG</button><button type="button" data-pose="5rangs">+5 RANGS</button><button type="button" data-pose="tout">TOUT LE MUR</button></div>
      ${pro('<b>Le geste :</b> un lit de mortier, la brique posée et tapée au manche de la truelle, on retire l’excédent. Un joint de 1 cm. Le niveau à bulle à chaque rang. Au-dessus de la porte, un <b>linteau</b> en béton reprend le poids des rangs du dessus.')}`; next = pos >= tot }
  else if (k === 'toit') { const n = nS(); h = `<p class="d">${Math.min(ST.toitN, n)} / ${n} solives.</p><div class="acts"><button type="button" data-sol="1" ${ST.toitN >= n ? 'disabled' : ''}>+1 SOLIVE</button><button type="button" data-sol="tout" ${ST.toitN >= n ? 'disabled' : ''}>TOUTES</button><button type="button" data-toit="panneaux" class="${ST.toit.includes('panneaux') ? 'on' : ''}" ${ST.toitN < n ? 'disabled' : ''}>PANNEAUX</button><button type="button" data-toit="membrane" class="${ST.toit.includes('membrane') ? 'on' : ''}" ${!ST.toit.includes('panneaux') ? 'disabled' : ''}>ÉTANCHÉITÉ</button></div>
      ${pro('<b>Les solives</b> sont posées tous les 40 cm, d’un mur à l’autre. Par-dessus, des panneaux de bois, puis une membrane noire qui empêche l’eau de passer (même dans l’espace, on fait les choses bien).')}`; next = ST.toit.includes('membrane') }
  else if (k === 'isolation') { const seq = [['rails', 'Ossature', 'Des rails métalliques à 2 cm des briques, sans jamais les toucher : la deuxième boîte est indépendante de la première.'], ['laine', 'Laine de roche', 'Entre les rails, de la laine de roche dense. Elle amortit l’air qui vibre entre les deux parois.'], ['plaque1', '1re plaque', 'Une plaque de plâtre phonique, vissée sur les rails.'], ['plaque2', '2e plaque', 'Une deuxième plaque, joints décalés. La masse ajoutée fait gagner plusieurs décibels.'], ['plafond', 'Plafond suspendu', 'Le même principe au plafond, accroché par des suspentes antivibratiles.'], ['joint', 'Joint souple', 'Un joint élastique tout autour, au sol : les deux boîtes ne se touchent nulle part.']]
    const n = ST.iso.length, cur = seq[n], rw = 45 + (ST.iso.includes('laine') ? 6 : 0) + (ST.iso.includes('plaque1') ? 5 : 0) + (ST.iso.includes('plaque2') ? 4 : 0) + (ST.iso.includes('joint') ? 3 : 0) + (ST.fond.includes('plots') ? 2 : 0) + (ST.porteAc ? 2 : 0)
    h = `<p class="d">Affaiblissement estimé : environ <b style="color:#fff">${rw} dB</b>${rw >= 60 ? ' — une batterie à fond ne s’entend presque plus dehors.' : '.'}</p><div class="gauge"><i style="width:${Math.min(100, (rw - 40) / 30 * 100)}%"></i></div><p class="d">${cur ? esc(cur[2]) : ST.porteAc ? 'La boîte dans la boîte est fermée.' : 'Il manque la porte.'}</p>
      <div class="acts">${seq.map(([id, l], j) => `<button type="button" data-iso="${id}" class="${ST.iso.includes(id) ? 'on' : ''}" ${j !== n ? 'disabled' : ''}>${j + 1}. ${l.toUpperCase()}</button>`).join('')}<button type="button" data-porteac="1" class="${ST.porteAc ? 'on' : ''}" ${n < 6 ? 'disabled' : ''}>7. PORTE ACOUSTIQUE</button></div>
      ${pro('<b>La boîte dans la boîte.</b> Un mur seul, même épais, laisse passer les basses. Deux parois séparées par de l’air et de la laine, qui ne se touchent pas, arrêtent beaucoup plus : c’est ainsi que sont construits les studios d’enregistrement.')}`; next = ST.porteAc && n >= 6 }
  else if (k === 'elec') { const c = t => ST.elec.filter(e => e.t === t).length, req = { prise: 4, audio: 2, inter: 1, spot: 4, tableau: 1 }, ok = Object.entries(req).every(([t, n]) => c(t) >= n)
    TOOL = 'elec'; h = `<p class="d">Choisis, puis touche un mur (ou le plafond pour les spots).</p><div class="acts">${Object.entries(ELEC).map(([t, d]) => `<button type="button" data-el="${t}" class="${SEL.prise === t ? 'on' : ''}">${d[0].toUpperCase()} ${c(t)}/${req[t]}</button>`).join('')}<button type="button" data-undo="elec">↶ ANNULER</button></div>
      ${pro('<b>Deux circuits séparés.</b> L’éclairage et les appareils sur un circuit, le son sur un autre, relié au même point de terre. Sinon, les variateurs et les frigos s’entendent dans les enceintes : un bourdonnement à 50 Hz, la « ronflette ».')}`; next = ok }
  else if (k === 'acoustique') { const { rt } = rt60(), ok = rt <= .55 && ST.ac.some(a => a.t === 'basstrap')
    TOOL = 'ac'; h = `<p class="d">Temps de réverbération : <b style="color:${ok ? '#7fd1c0' : '#ffb36b'}">${rt.toFixed(2)} s</b> · objectif entre 0,30 et 0,50 s, avec au moins un piège à basses.</p><div class="gauge"><i style="width:${Math.max(4, Math.min(100, (2.5 - rt) / 2.1 * 100))}%"></i></div>
      <div class="acts">${Object.entries(ACC).map(([t, d]) => `<button type="button" data-ac="${t}" class="${SEL.ac === t ? 'on' : ''}">${d[0].toUpperCase()}</button>`).join('')}<button type="button" data-undo="ac">↶ ANNULER</button></div>
      <div class="sw">${COULEURS.map(c => `<button type="button" data-acc="${c[0]}" class="${SEL.acC === c[0] ? 'on' : ''}" style="background:${c[3]}" title="${esc(c[1])}"></button>`).join('')}</div>${pro(esc(ACC[SEL.ac][1]) + '<br><b>La formule de Sabine (1898) :</b> le temps que met le son à baisser de 60 dB = 0,161 × volume ÷ absorption totale. Une pièce vide sonne comme une salle de bain, une pièce trop traitée sonne mort.')}`; next = ok }
  else if (k === 'finitions') { const f = ST.fin; h = `<div class="fr"><label>LE SOL</label></div><div class="acts">${[...BOIS.slice(0, 8).map(b => [b[0], b[1]]), ['moquette', 'Moquette'], ['beton', 'Béton ciré']].map(([id, n]) => `<button type="button" data-fin="sol:${id}" class="${f.sol === id ? 'on' : ''}">${n.toUpperCase()}</button>`).join('')}</div>
      <div class="fr"><label>LES MURS</label></div><div class="sw">${COULEURS.map(c => `<button type="button" data-fin="murs:${c[0]}" class="${f.murs === c[0] ? 'on' : ''}" style="background:${c[3]}" title="${esc(c[1])}"></button>`).join('')}</div>
      <div class="fr"><label>LE PLAFOND</label></div><div class="sw">${COULEURS.map(c => `<button type="button" data-fin="plafond:${c[0]}" class="${f.plafond === c[0] ? 'on' : ''}" style="background:${c[3]}" title="${esc(c[1])}"></button>`).join('')}</div>
      <div class="fr"><label>LE RUBAN DE LED</label></div><div class="acts">${['chaude', 'neutre', 'bleue', 'rouge', 'violette'].map(id => `<button type="button" data-fin="led:${id}" class="${f.led === id ? 'on' : ''}">${id.toUpperCase()}</button>`).join('')}</div>
      ${pro('<b>Un plafond sombre</b> fait disparaître la hauteur et concentre l’attention sur la musique. Le sol en bois reste un peu réfléchissant : c’est voulu, une salle trop morte fatigue.')}`; next = true }
  else if (k === 'equipement') { TOOL = 'eq'; const enc = ST.equip.some(e => e.t === 'enceintes')
    h = `<p class="d">Choisis, puis touche le sol de la salle pour poser. ↻ tourne le dernier posé.</p><div class="acts">${Object.entries(EQUIP).map(([t, d]) => `<button type="button" data-eq="${t}" class="${SEL.eq === t ? 'on' : ''}">${d[0].toUpperCase()}</button>`).join('')}</div><div class="acts"><button type="button" data-rot="1">↻ TOURNER</button><button type="button" data-undo="equip">↶ ENLEVER</button></div>
      ${pro('<b>Le triangle d’écoute</b> (en pointillés jaunes) : les deux enceintes et ta tête forment un triangle équilatéral, enceintes tournées vers toi. La tête à 38 % de la longueur de la pièce, là où les basses sont le plus régulières.')}`
    next = enc && ST.equip.length >= 3 }
  if (!ST.fini) h += `<button class="big" type="button" id="bNext" ${next ? '' : 'disabled'}>${ST.etape === 8 ? 'INAUGURER LA SALLE' : k === 'plan' ? 'VALIDER LE PLAN ET COMMENCER' : 'ÉTAPE SUIVANTE →'}</button>`
  $('#sB').innerHTML = h; bind() }
function bind() { const B = $('#sB')
  B.querySelectorAll('input[data-d]').forEach(i => i.oninput = () => { ST[i.dataset.d] = +i.value; const v = i.dataset.d; if (v === 'portePos') $('#vD').textContent = (ST.portePos > 0 ? '+' : '') + ST.portePos + ' cm'; else $('#v' + v).textContent = (ST[v] / 100).toFixed(2) + ' m'; const b = bolt(); $('#bolt').innerHTML = `Proportions ${b.ratio} : <b style="color:${b.ok ? '#7fd1c0' : '#ffb36b'}">${b.ok ? 'dans la zone de Bolt, bonnes pour le son' : 'hors de la zone de Bolt, les basses vont résonner'}</b>.`; drawFond(); drawPlanGuide(); save() })
  B.querySelectorAll('[data-porte]').forEach(b => b.onclick = () => { ST.porte = b.dataset.porte; ST.portePos = 0; save(); ui(); drawPlanGuide() })
  B.querySelectorAll('[data-fond]').forEach(b => b.onclick = () => { ST.fond.push(b.dataset.fond); son('brique'); drawFond(); save(); ui(); if (b.dataset.fond === 'couler') toast('Le béton est coulé. Vingt-huit jours plus tard…', 2600) })
  B.querySelectorAll('[data-br]').forEach(b => b.onclick = () => { ST.brique = b.dataset.br; drawMurs(); save(); ui() })
  B.querySelectorAll('[data-app]').forEach(b => b.onclick = () => { ST.app = b.dataset.app; drawMurs(); save(); ui() })
  B.querySelectorAll('[data-mur]').forEach(b => b.onclick = () => { SEL.mur = b.dataset.mur; focusMur(SEL.mur); ui() })
  B.querySelectorAll('[data-pose]').forEach(b => b.onclick = () => poser(b.dataset.pose))
  B.querySelectorAll('[data-sol]').forEach(b => b.onclick = () => { ST.toitN = b.dataset.sol === 'tout' ? nS() : ST.toitN + 1; son('brique'); drawToit(); save(); ui() })
  B.querySelectorAll('[data-toit]').forEach(b => b.onclick = () => { if (!ST.toit.includes(b.dataset.toit)) ST.toit.push(b.dataset.toit); son('brique'); drawToit(); save(); ui() })
  B.querySelectorAll('[data-iso]').forEach(b => b.onclick = () => { ST.iso.push(b.dataset.iso); son('brique'); drawIso(); save(); ui() })
  B.querySelectorAll('[data-porteac]').forEach(b => b.onclick = () => { ST.porteAc = true; son('ok'); drawIso(); save(); ui() })
  B.querySelectorAll('[data-el]').forEach(b => b.onclick = () => { SEL.prise = b.dataset.el; ui(); toast(b.dataset.el === 'spot' ? 'Touche le sol : le spot ira au plafond, juste au-dessus.' : 'Touche un mur, à l’intérieur.', 2200) })
  B.querySelectorAll('[data-ac]').forEach(b => b.onclick = () => { SEL.ac = b.dataset.ac; ui(); toast(b.dataset.ac === 'nuage' ? 'Touche le sol : le nuage ira au plafond, juste au-dessus.' : b.dataset.ac === 'basstrap' ? 'Touche un mur près d’un angle.' : 'Touche un mur.', 1800) })
  B.querySelectorAll('[data-acc]').forEach(b => b.onclick = () => { SEL.acC = b.dataset.acc; ui() })
  B.querySelectorAll('[data-eq]').forEach(b => b.onclick = () => { SEL.eq = b.dataset.eq; ui(); toast('Touche le sol de la salle.', 1600) })
  B.querySelectorAll('[data-rot]').forEach(b => b.onclick = () => { const e = ST.equip[ST.equip.length - 1]; if (!e) return; e.r = (e.r || 0) + Math.PI / 4; drawEquip(); save() })
  B.querySelectorAll('[data-undo]').forEach(b => b.onclick = () => { const k = b.dataset.undo; ST[k].pop(); k === 'elec' ? drawElec() : k === 'ac' ? drawAc() : drawEquip(); save(); ui() })
  B.querySelectorAll('[data-fin]').forEach(b => b.onclick = () => { const [k, v] = b.dataset.fin.split(':'); ST.fin[k] = v; drawFin(); save(); ui() })
  B.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { ST.etape = +b.dataset.go; ST.fini = false; save(); after(); ui() })
  if ($('#bPdf')) $('#bPdf').onclick = planPDF; if ($('#bLire')) $('#bLire').onclick = () => montrerMot()
  const nx = $('#bNext'); if (nx) nx.onclick = () => { const i = ST.etape; etapeOk(i); if (i === 8) { ST.fini = true; save(); after(); ui(); inaugurer(); return } ST.etape++; if (i === 0) { LISTE.nord = LISTE.sud = LISTE.est = LISTE.ouest = null } save(); after(); ui() } }
let cutAuto = false
function after() { const porte = !!ST.fini || me === 'lina'; PR.visible = porte; $('#bCN').hidden = !porte; drawAll(); drawPlanGuide(); if (ST.etape >= 4 && !cutAuto) { cutAuto = true; CUT = true; $('#bCut').classList.add('on') } const y = ST.etape >= 2 ? 1.3 : .3; tgt.set(0, y, 0) }
// au plan : le contour de la salle et la porte, dessinés au sol
const planG = new THREE.Group(); site.add(planG)
function drawPlanGuide() { clearGroup(planG); if (ST.etape !== 0) return; const l = L(), p = P(), m = new THREE.MeshBasicMaterial({ color: '#7fd1c0', transparent: true, opacity: .25 }); put(new THREE.PlaneGeometry(l, p).rotateX(-Math.PI / 2), m, 0, .02, 0, planG)
  const ln = new THREE.LineBasicMaterial({ color: '#7fd1c0' }); planG.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints([[-l / 2, -p / 2], [l / 2, -p / 2], [l / 2, p / 2], [-l / 2, p / 2]].map(([x, z]) => new THREE.Vector3(x, .03, z))), ln))
  const { x, z, ry } = murInfo(ST.porte), d = new THREE.Group(); d.position.set(x, .04, z); d.rotation.y = ry; planG.add(d); put(new THREE.PlaneGeometry(PORTE.w, .5).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd45a' }), ST.portePos / 100, 0, .25, d) }
// poser les briques
let lastT = 0
function poser(q) { const m = SEL.mur || MURS.find(mm => ST.murs[mm] < totalMur(mm)) || 'nord'; SEL.mur = m; const list = briquesDe(m), tot = list.length; let n = Math.min(ST.murs[m], tot)
  if (n >= tot) { const o = MURS.find(mm => ST.murs[mm] < totalMur(mm)); if (o) { SEL.mur = o; toast('Ce mur est fini. On passe au mur ' + o + '.', 2000); focusMur(o) } ui(); return }
  if (q === '1') n++; else { const row = list[n][1], k = q === 'rang' ? 1 : q === '5rangs' ? 5 : 999; let rows = 0; while (n < tot) { n++; if (n < tot && list[n][1] !== list[n - 1][1]) { rows++; if (rows >= k) break } } }
  ST.murs[m] = n; son('brique'); drawMurs(); save(); const t = Date.now(); if (t - lastT > 300) { lastT = t; ui() } else { clearTimeout(poser.t); poser.t = setTimeout(ui, 320) } }
function focusMur(m) { const { x, z } = murInfo(m); tTh = Math.atan2(x, z); tPh = .9 }
// toucher la scène : poser une prise, un panneau, un meuble
function tap(e) { if (PR.visible && hitAt(e, [PR])) { (fermer(), window.__jeu && window.__jeu.aller('cn-jeu', 'debut')); return } if (!TOOL) return; const l = L(), p = P(), y0 = Y0(), h = rangs() * MOD.h, inn = IN()
  const surf = [...parts.iso.children, ...parts.fin.children].filter(o => o.isMesh && (o.userData.mur || o.userData.plafond || o.userData.sol))
  const hh = hitAt(e, [...surf, ...parts.murs.children, ...parts.fond.children]); if (!hh) return
  const pt = hh.point, sol = !!hh.object.userData.sol || pt.y < y0 + .06, ceil = !!hh.object.userData.plafond || (pt.y > y0 + h - .2) || (sol && (SEL.prise === 'spot' && TOOL === 'elec' || SEL.ac === 'nuage' && TOOL === 'ac'))
  const wall = () => { const c = [['nord', Math.abs(pt.z + p / 2)], ['sud', Math.abs(pt.z - p / 2)], ['est', Math.abs(pt.x - l / 2)], ['ouest', Math.abs(pt.x + l / 2)]].sort((a, b) => a[1] - b[1])[0][0]; const r = { nord: 0, sud: Math.PI, est: -Math.PI / 2, ouest: Math.PI / 2 }[c]; const off = inn + .015; const q = [pt.x, pt.y, pt.z]; if (c === 'nord') q[2] = -p / 2 + off; if (c === 'sud') q[2] = p / 2 - off; if (c === 'est') q[0] = l / 2 - off; if (c === 'ouest') q[0] = -l / 2 + off; return { m: c, r, q } }
  if (TOOL === 'elec') { const t = SEL.prise; if (t === 'spot') { if (!ceil) return toast('Les spots vont au plafond.', 1500); ST.elec.push({ t, p: [pt.x, y0 + h - .12, pt.z], r: 0 }) } else { if (ceil || sol) return toast('Touche un mur.', 1500); const w = wall(), y = t === 'prise' || t === 'audio' ? y0 + .3 : t === 'inter' ? y0 + 1.1 : y0 + 1.5; ST.elec.push({ t, p: [w.q[0], y, w.q[2]], r: w.r }) } son('brique'); drawElec(); save(); ui(); return }
  if (TOOL === 'ac') { const t = SEL.ac, c = SEL.acC
    if (t === 'nuage') { if (!ceil) return toast('Le nuage va au plafond.', 1500); ST.ac.push({ t, c, p: [pt.x, y0 + h - .45, pt.z], r: 0 }) }
    else if (t === 'basstrap') { const corners = [[-l / 2 + inn, -p / 2 + inn, 0], [l / 2 - inn, -p / 2 + inn, -Math.PI / 2], [l / 2 - inn, p / 2 - inn, Math.PI], [-l / 2 + inn, p / 2 - inn, Math.PI / 2]], k = corners.map(([x, z]) => Math.hypot(x - pt.x, z - pt.z)), i = k.indexOf(Math.min(...k)); if (ST.ac.some(a => a.t === 'basstrap' && a.i === i)) return toast('Il y a déjà un piège dans cet angle.', 1500); ST.ac.push({ t, c, i, p: [corners[i][0], 0, corners[i][1]], r: corners[i][2] }) }
    else { if (ceil || sol) return toast('Touche un mur.', 1500); const w = wall(), d = ACC[t][2]; ST.ac.push({ t, c, p: [w.q[0] + Math.sin(w.r) * d[2] / 2 * (t === 'diffuseur' ? 0 : 1), Math.max(y0 + d[1] / 2 + .1, Math.min(y0 + h - d[1] / 2 - .2, pt.y)), w.q[2] + Math.cos(w.r) * d[2] / 2 * (t === 'diffuseur' ? 0 : 1)], r: w.r }) }
    son('brique'); drawAc(); save(); ui(); return }
  if (TOOL === 'eq') { if (pt.y > y0 + .3) return toast('Touche le sol de la salle.', 1500); const x = Math.max(-l / 2 + .5, Math.min(l / 2 - .5, pt.x)), z = Math.max(-p / 2 + .5, Math.min(p / 2 - .5, pt.z)); ST.equip.push({ t: SEL.eq, p: [x, 0, z], r: 0 }); son('brique'); drawEquip(); save(); ui() } }
function inaugurer() { toast('La salle de musique est finie. Inauguration.', 5000); const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5]; notes.forEach((f, i) => setTimeout(() => { try { const x = ac(), t = x.currentTime, o = x.createOscillator(), g = x.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.15, t); g.gain.exponentialRampToValueAtTime(.001, t + .5); o.connect(g); g.connect(x.destination); o.start(t); o.stop(t + .55) } catch (e) { } }, i * 170))
  setTimeout(() => dispatchEvent(new CustomEvent('nj-secret', { detail: { sid: 'studio' } })), 1800); setTimeout(() => montrerMot(), 9000); setTimeout(() => toast('Au bord du rocher, une porte rouge vient de s’allumer.', 6000), 4000); if (me !== 'lina') void ({ title: '🎹 La salle de musique est finie', message: NAME[me] + ' a inauguré la salle sous la cuisine.', tags: ['musical_keyboard'], page: 'studio.html' }) }


/* ---------- le mot de Lina, à la fin du chantier (Lina peut le changer) ---------- */
const MOT0 = 'Un jour, tu m’as dit que dans une autre vie, tu aurais été architecte.\n\nDans celle-ci, tu as au moins fait un plan. Le voilà, aux vraies dimensions.\n\nJ’espère qu’un jour, tu construiras cette salle pour de vrai, chez toi.'
let MOT = MOT0
function montrerMot() { $('#motT').textContent = MOT; $('#mot').style.display = 'grid' }
$('#motX').onclick = () => $('#mot').style.display = 'none'; $('#motPdf').onclick = () => planPDF()
if (me === 'lina') { $('#bMot').hidden = false; $('#bMot').onclick = () => { $('#sK').textContent = 'POUR TOI SEULE'; $('#sH').textContent = 'Le mot de la fin'; $('#sheet').classList.remove('min')
  $('#sB').innerHTML = `<p class="d">Evan le lira quand il aura inauguré la salle, avec le bouton pour télécharger son plan.</p><textarea id="motE" rows="8" style="width:100%;border-radius:10px;border:1px solid rgba(236,232,255,.25);background:#1b1530;color:#fff;padding:12px;font:400 15px/1.5 Archivo;text-transform:none;letter-spacing:0">${esc(MOT)}</textarea><button class="big" type="button" id="motS">GARDER CE MOT</button><div class="acts"><button type="button" id="motV">VOIR COMME LUI</button><button type="button" id="motB">RETOUR AU CHANTIER</button></div>`
  $('#motS').onclick = () => { MOT = $('#motE').value.trim().slice(0, 1500) || MOT0; store.db && store.db.collection('studio').doc('mot').set({ text: MOT, by: me, at: Date.now() }).catch(() => { }); toast('C’est gardé.') }
  $('#motV').onclick = () => { MOT = $('#motE').value.trim() || MOT0; montrerMot() }; $('#motB').onclick = () => ui() } }

/* ---------- le plan d'architecte : vue en plan et coupe A-A au 1/50, sur un A3, avec cotes, légende, nomenclature et cartouche ---------- */
let JSPDF = null
async function libPDF() { if (JSPDF) return JSPDF; await new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js'; sc.onload = res; sc.onerror = rej; document.head.appendChild(sc) }); JSPDF = window.jspdf.jsPDF; return JSPDF }
const FOOT = { piano: [150, 60], batterie: [160, 140], platines: [160, 60], console: [180, 80], canape: [200, 90], vinyles: [100, 40], ampli: [60, 28], synth: [100, 40], micro: [40, 40], tapis: [240, 170], plante: [40, 40] }
async function planPDF() { let J; try { J = await libPDF() } catch (e) { return toast('Le générateur de PDF ne répond pas. Réessaie dans un moment.', 4000) }
  toast('Je dessine le plan…', 2000)
  const doc = new J({ orientation: 'landscape', unit: 'mm', format: 'a3' }), K = 20 // 1/50 : 1 m = 20 mm
  const l = L(), p = P(), hsp = H(), ep = EP, inn = IN(), y0 = Y0(), cm = v => Math.round(v * 100), f2 = v => (Math.round(v * 100) / 100).toFixed(2).replace('.', ',')
  const ink = () => doc.setDrawColor(20, 20, 24), thin = w => doc.setLineWidth(w)
  const W = 420, Hh = 297; doc.setFont('helvetica', 'normal')
  // le cadre
  thin(.6); ink(); doc.rect(10, 10, W - 20, Hh - 20); thin(.2); doc.rect(12, 12, W - 24, Hh - 24)
  // ------- la vue en plan -------
  const ox = 30 + (l + 2 * ep) * K / 2 + 18, oz = 40 + (p + 2 * ep) * K / 2 + 10, X = x => ox + x * K, Z = z => oz + z * K
  doc.setFontSize(11); doc.setFont('helvetica', 'bold'); doc.text('VUE EN PLAN', 24, 26); doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.text('Echelle 1/50', 24, 31)
  // les murs de brique, hachurés, coupés à 1 m du sol ; la porte fait une ouverture
  const murRect = m => { const ns = m === 'nord' || m === 'sud'; if (m === 'nord') return [-l / 2 - ep, -p / 2 - ep, l + 2 * ep, ep]; if (m === 'sud') return [-l / 2 - ep, p / 2, l + 2 * ep, ep]; if (m === 'est') return [l / 2, -p / 2, ep, p]; return [-l / 2 - ep, -p / 2, ep, p] }
  const cW = { nord: ST.portePos / 100, sud: -ST.portePos / 100, est: ST.portePos / 100, ouest: -ST.portePos / 100 }[ST.porte], da = cW - PORTE.w / 2, db = cW + PORTE.w / 2
  const segs = []; for (const m of MURS) { const [x, z, w, d] = murRect(m); if (ST.porte !== m) { segs.push([x, z, w, d]); continue }
    if (m === 'nord' || m === 'sud') { segs.push([x, z, da - x, d]); segs.push([db, z, x + w - db, d]) } else { segs.push([x, z, w, da - z]); segs.push([x, db, w, z + d - db]) } }
  for (const [x, z, w, d] of segs) { if (w <= 0 || d <= 0) continue; doc.setFillColor(214, 196, 186); doc.rect(X(x), Z(z), w * K, d * K, 'F'); thin(.12); doc.setDrawColor(150, 90, 70)
    const x0 = X(x), z0 = Z(z), x1 = X(x + w), z1 = Z(z + d); for (let t = 0; t < (x1 - x0) + (z1 - z0); t += 1.6) { const sx = x0 + Math.max(0, t - (z1 - z0)), sz = z1 - Math.min(t, z1 - z0), ex = x0 + Math.min(t, x1 - x0), ez = z1 - Math.max(0, t - (x1 - x0)); doc.line(sx, sz, ex, ez) }
    thin(.45); ink(); doc.rect(X(x), Z(z), w * K, d * K) }
  // le doublage (boîte dans la boîte)
  if (ST.iso.includes('laine')) { doc.setFillColor(238, 226, 160); const g = .02; doc.rect(X(-l / 2 + g), Z(-p / 2 + g), (l - 2 * g) * K, .045 * K, 'F'); doc.rect(X(-l / 2 + g), Z(p / 2 - g - .045), (l - 2 * g) * K, .045 * K, 'F'); doc.rect(X(-l / 2 + g), Z(-p / 2 + g), .045 * K, (p - 2 * g) * K, 'F'); doc.rect(X(l / 2 - g - .045), Z(-p / 2 + g), .045 * K, (p - 2 * g) * K, 'F') }
  if (inn > 0) { thin(.35); ink(); doc.rect(X(-l / 2 + inn), Z(-p / 2 + inn), (l - 2 * inn) * K, (p - 2 * inn) * K) }
  // la porte : le vantail et son débattement
  { const m = ST.porte, ns = m === 'nord' || m === 'sud', hx = ns ? da : (m === 'est' ? l / 2 - inn : -l / 2 + inn), hz = ns ? (m === 'nord' ? -p / 2 + inn : p / 2 - inn) : da, ax = ns ? 1 : 0, az = ns ? 0 : 1, inx = m === 'est' ? -1 : m === 'ouest' ? 1 : 0, inz = m === 'nord' ? 1 : m === 'sud' ? -1 : 0
    const r = PORTE.w * K, cx = X(hx), cz = Z(hz); doc.setFillColor(255, 255, 255); ns ? doc.rect(X(da), Z(m === 'nord' ? -p / 2 - ep : p / 2), PORTE.w * K, (ep + inn) * K * (m === 'nord' ? 1 : 1), 'F') : doc.rect(X(m === 'est' ? l / 2 - inn : -l / 2 - ep), Z(da), (ep + inn) * K, PORTE.w * K, 'F')
    thin(.5); ink(); doc.line(cx, cz, cx + inx * r, cz + inz * r); thin(.2); doc.setLineDashPattern([1, 1], 0); const N = 24, pts = []; for (let i = 0; i <= N; i++) { const t = i / N * Math.PI / 2, ux = ax * Math.cos(t) + inx * Math.sin(t), uz = az * Math.cos(t) + inz * Math.sin(t); pts.push([cx + ux * r, cz + uz * r]) } for (let i = 0; i < N; i++) doc.line(...pts[i], ...pts[i + 1]); doc.setLineDashPattern([], 0)
    // cote de position de la porte
    doc.setFontSize(6.5); const tx = ns ? X(cW) : X(m === 'est' ? l / 2 + ep : -l / 2 - ep) + (m === 'est' ? 3 : -3), tz = ns ? Z(m === 'nord' ? -p / 2 - ep : p / 2 + ep) + (m === 'nord' ? -1.5 : 4) : Z(cW); doc.text('porte ' + Math.round(PORTE.w * 100) + ' x ' + Math.round(PORTE.h * 100), tx, tz, { align: 'center', angle: ns ? 0 : 90 }) }
  // les cotes
  const cote = (xa, za, xb, zb, off, txt, side = 1) => { thin(.15); ink(); const hor = Math.abs(za - zb) < 1e-6, A = hor ? [X(xa), Z(za) + off] : [X(xa) + off, Z(za)], B = hor ? [X(xb), Z(zb) + off] : [X(xb) + off, Z(zb)]; doc.line(...A, ...B)
    for (const P2 of [A, B]) { doc.line(P2[0] - 1.2, P2[1] + 1.2, P2[0] + 1.2, P2[1] - 1.2); hor ? doc.line(P2[0], P2[1] - 2, P2[0], P2[1] + 2) : doc.line(P2[0] - 2, P2[1], P2[0] + 2, P2[1]) }
    hor ? (doc.line(X(xa), Z(za), X(xa), Z(za) + off), doc.line(X(xb), Z(zb), X(xb), Z(zb) + off)) : (doc.line(X(xa), Z(za), X(xa) + off, Z(za)), doc.line(X(xb), Z(zb), X(xb) + off, Z(zb)))
    doc.setFontSize(7.5); hor ? doc.text(txt, (A[0] + B[0]) / 2, A[1] - 1, { align: 'center' }) : doc.text(txt, A[0] - 1, (A[1] + B[1]) / 2, { align: 'center', angle: 90 }) }
  cote(-l / 2 - ep, -p / 2 - ep, l / 2 + ep, -p / 2 - ep, -12, String(cm(l + 2 * ep))); cote(-l / 2, -p / 2 - ep, l / 2, -p / 2 - ep, -6, String(cm(l)))
  cote(-l / 2 - ep, -p / 2 - ep, -l / 2 - ep, p / 2 + ep, -12, String(cm(p + 2 * ep))); cote(-l / 2 - ep, -p / 2, -l / 2 - ep, p / 2, -6, String(cm(p)))
  if (inn > 0) { cote(-l / 2 + inn, p / 2 + ep, l / 2 - inn, p / 2 + ep, 7, String(cm(l - 2 * inn)) + ' (fini)') }
  // les prises, les interrupteurs, les spots (symboles d'électricité)
  for (const e of ST.elec) { const cx = X(e.p[0]), cz = Z(e.p[2]); thin(.3); if (e.t === 'spot') { doc.circle(cx, cz, 1.6); doc.line(cx - 1.1, cz - 1.1, cx + 1.1, cz + 1.1); doc.line(cx - 1.1, cz + 1.1, cx + 1.1, cz - 1.1) } else if (e.t === 'inter') { doc.circle(cx, cz, 1.1); doc.line(cx, cz, cx + 2, cz - 2) } else if (e.t === 'tableau') { doc.rect(cx - 3, cz - 1.5, 6, 3); doc.setFontSize(5); doc.text('TD', cx, cz + .8, { align: 'center' }) } else { if (e.t === 'audio') doc.setDrawColor(200, 38, 30); doc.circle(cx, cz, 1.4); doc.line(cx - 1.4, cz, cx + 1.4, cz); if (e.t === 'audio') { doc.setFontSize(5); doc.setTextColor(200, 38, 30); doc.text('A', cx, cz - 2); doc.setTextColor(0) } ink() } }
  // le traitement acoustique
  for (const a of ST.ac) { const d = ACC[a.t]; if (!d) continue; const cx = X(a.p[0]), cz = Z(a.p[2]); thin(.25); ink()
    if (a.t === 'basstrap') { const s = .6 * K, sx = Math.sign(a.p[0]) || 1, sz = Math.sign(a.p[2]) || 1; doc.setFillColor(90, 88, 96); doc.triangle(cx, cz, cx - sx * s, cz, cx, cz - sz * s, 'FD') }
    else if (a.t === 'nuage') { doc.setLineDashPattern([2, 1], 0); doc.rect(cx - .6 * K, cz - .6 * K, 1.2 * K, 1.2 * K); doc.setLineDashPattern([], 0) }
    else { const w = d[2][0] * K, dd = (a.t === 'diffuseur' ? .2 : .1) * K, horiz = Math.abs(Math.sin(a.r || 0)) < .5; doc.setFillColor(a.t === 'diffuseur' ? 201 : 120, a.t === 'diffuseur' ? 164 : 118, a.t === 'diffuseur' ? 106 : 130); horiz ? doc.rect(cx - w / 2, cz - dd / 2, w, dd, 'FD') : doc.rect(cx - dd / 2, cz - w / 2, dd, w, 'FD') } }
  // l'équipement, en empreinte au sol
  doc.setFontSize(6); for (const e of ST.equip) { const cx = X(e.p[0]), cz = Z(e.p[2]); thin(.25); ink()
    if (e.t === 'enceintes') { for (const sx of [-1, 1]) { const x = cx + Math.cos(e.r || 0) * sx * .9 * K, z = cz - Math.sin(e.r || 0) * sx * .9 * K; doc.rect(x - 3, z - 3, 6, 6) } doc.text('ENCEINTES', cx, cz + 1, { align: 'center' }); continue }
    const [w, d] = (FOOT[e.t] || [60, 60]).map(v => v / 100 * K), r = e.r || 0, c = Math.cos(r), s2 = Math.sin(r), pts = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([u, v]) => [cx + u * c + v * s2, cz - u * s2 + v * c])
    if (e.t === 'tapis') doc.setLineDashPattern([1.5, 1], 0); for (let i = 0; i < 4; i++) doc.line(...pts[i], ...pts[(i + 1) % 4]); doc.setLineDashPattern([], 0); doc.text((EQUIP[e.t] || [e.t])[0].toUpperCase(), cx, cz + 1, { align: 'center' }) }
  // le triangle d'écoute
  { const z = -p / 2 + p * .62, d = 1.4, h = d * Math.sqrt(3) / 2; thin(.2); doc.setDrawColor(200, 150, 20); doc.setLineDashPattern([1.2, .8], 0); doc.lines([[d * K / 2, -h * K], [-d * K, 0], [d * K / 2, h * K]], X(0), Z(z), [1, 1], 'S', true); doc.setLineDashPattern([], 0); ink() }
  // le nom de la pièce, la surface
  doc.setFontSize(10); doc.setFont('helvetica', 'bold'); doc.text('SALLE DE MUSIQUE', X(-l / 2 + inn) + 4, Z(p / 2 - inn) - 9); doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.text(`${f2((l - 2 * inn) * (p - 2 * inn))}  m2  -  HSP ${f2(rangs() * MOD.h - (ST.iso.includes('plafond') ? .1 : 0))} m`, X(-l / 2 + inn) + 4, Z(p / 2 - inn) - 4.5)
  // la légende des symboles
  { let gx = 50, gy = Hh - 64; doc.setFontSize(9); doc.setFont('helvetica', 'bold'); doc.text('LEGENDE', gx, gy); doc.setFont('helvetica', 'normal'); doc.setFontSize(7); gy += 6
    const items = [['brique', 'Mur en brique pleine, coupe a 1 m'], ['laine', 'Doublage : laine de roche + 2 plaques'], ['prise', 'Prise de courant'], ['audio', 'Prise audio (circuit dedie)'], ['inter', 'Interrupteur'], ['spot', 'Spot au plafond'], ['td', 'Tableau electrique'], ['abs', 'Panneau absorbant'], ['bt', 'Piege a basses (angle)'], ['dif', 'Diffuseur'], ['nuage', 'Nuage au plafond (en pointilles)'], ['tri', 'Triangle d ecoute']]
    items.forEach(([k, t], i) => { const x = gx + (i >= 6 ? 92 : 0), y = gy + (i % 6) * 6.2, c = x + 4; thin(.3); ink()
      if (k === 'brique') { doc.setFillColor(214, 196, 186); doc.rect(x, y - 2.5, 8, 3.5, 'FD') } else if (k === 'laine') { doc.setFillColor(238, 226, 160); doc.rect(x, y - 2.5, 8, 3.5, 'FD') }
      else if (k === 'prise' || k === 'audio') { if (k === 'audio') doc.setDrawColor(200, 38, 30); doc.circle(c, y - .8, 1.4); doc.line(c - 1.4, y - .8, c + 1.4, y - .8); ink() } else if (k === 'inter') { doc.circle(c, y - .8, 1.1); doc.line(c, y - .8, c + 2, y - 2.8) }
      else if (k === 'spot') { doc.circle(c, y - .8, 1.6); doc.line(c - 1.1, y - 1.9, c + 1.1, y + .3); doc.line(c - 1.1, y + .3, c + 1.1, y - 1.9) } else if (k === 'td') { doc.rect(c - 3, y - 2.3, 6, 3) }
      else if (k === 'abs') { doc.setFillColor(120, 118, 130); doc.rect(x, y - 1.8, 8, 2, 'FD') } else if (k === 'bt') { doc.setFillColor(90, 88, 96); doc.triangle(x, y + 1, x + 6, y + 1, x, y - 4, 'FD') } else if (k === 'dif') { doc.setFillColor(201, 164, 106); doc.rect(x, y - 2.3, 8, 3, 'FD') }
      else if (k === 'nuage') { doc.setLineDashPattern([1.5, 1], 0); doc.rect(x, y - 2.5, 8, 3.5); doc.setLineDashPattern([], 0) } else { doc.setDrawColor(200, 150, 20); doc.setLineDashPattern([1.2, .8], 0); doc.triangle(x, y + 1, x + 8, y + 1, x + 4, y - 3); doc.setLineDashPattern([], 0); ink() }
      doc.text(t, x + 11, y) }) }
  // le nord et le trait de coupe A-A
  { const nx = 24 + 8, nz = Hh - 40; thin(.3); doc.circle(nx, nz, 6); doc.setFillColor(20, 20, 24); doc.triangle(nx, nz - 6, nx - 2.5, nz + 2, nx + 2.5, nz + 2, 'F'); doc.setFontSize(9); doc.text('N', nx, nz - 8, { align: 'center' }) }
  { thin(.5); doc.setDrawColor(200, 38, 30); doc.setLineDashPattern([6, 1.5, 1, 1.5], 0); doc.line(X(.3), Z(-p / 2 - ep) - 8, X(.3), Z(p / 2 + ep) + 8); doc.setLineDashPattern([], 0); doc.setFontSize(9); doc.setTextColor(200, 38, 30); doc.text('A', X(.3) + 2, Z(-p / 2 - ep) - 8); doc.text('A', X(.3) + 2, Z(p / 2 + ep) + 11); doc.setTextColor(0); ink() }
  // ------- la coupe A-A -------
  const sx0 = 266, sy0 = 148, SX = z => sx0 + (z + p / 2 + ep) * K, SY = y => sy0 - y * K, k8 = K
  doc.setFontSize(11); doc.setFont('helvetica', 'bold'); doc.text('COUPE A-A', sx0, 26); doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.text('Echelle 1/50', sx0, 31)
  const hb = rangs() * MOD.h, slab = .2, fl = ST.fond.includes('plots') ? .12 : 0
  doc.setFillColor(205, 200, 190); doc.rect(SX(-p / 2 - ep - .15), SY(0), (p + 2 * ep + .3) * k8, slab * k8, 'F'); thin(.3); ink(); doc.rect(SX(-p / 2 - ep - .15), SY(0), (p + 2 * ep + .3) * k8, slab * k8)
  if (fl) { doc.rect(SX(-p / 2 - ep), SY(fl), (p + 2 * ep) * k8, .08 * k8); for (let z = -p / 2; z <= p / 2 + .01; z += p / 3) doc.rect(SX(z) - 1, SY(.04), 2, .04 * k8) }
  for (const zz of [-p / 2 - ep, p / 2]) { doc.setFillColor(214, 196, 186); doc.rect(SX(zz), SY(fl + hb), ep * k8, hb * k8, 'FD') }
  if (ST.iso.includes('plaque1')) for (const zz of [-p / 2 + inn - .03, p / 2 - inn]) { doc.setFillColor(238, 226, 160); doc.rect(SX(zz), SY(fl + hb), .03 * k8, hb * k8, 'FD') }
  if (ST.toitN) { doc.setFillColor(201, 164, 106); doc.rect(SX(-p / 2 - ep), SY(fl + hb + .2), (p + 2 * ep) * k8, .2 * k8, 'FD') } if (ST.toit.includes('membrane')) { doc.setFillColor(30, 30, 34); doc.rect(SX(-p / 2 - ep - .05), SY(fl + hb + .24), (p + 2 * ep + .1) * k8, .04 * k8, 'F') }
  if (ST.iso.includes('plafond')) { doc.setLineDashPattern([1, 1], 0); doc.line(SX(-p / 2 + inn), SY(fl + hb - .1), SX(p / 2 - inn), SY(fl + hb - .1)); doc.setLineDashPattern([], 0) }
  // cotes de hauteur
  const vc = (ya, yb, x, txt) => { thin(.15); doc.line(x, SY(ya), x, SY(yb)); for (const y of [ya, yb]) { doc.line(x - 1.2, SY(y) + 1.2, x + 1.2, SY(y) - 1.2); doc.line(x - 2, SY(y), x + 2, SY(y)) } doc.setFontSize(7.5); doc.text(txt, x - 1.2, (SY(ya) + SY(yb)) / 2, { align: 'center', angle: 90 }) }
  vc(fl, fl + hb - (ST.iso.includes('plafond') ? .1 : 0), SX(p / 2 + ep) + 9, 'HSP ' + cm(hb - (ST.iso.includes('plafond') ? .1 : 0))); vc(-slab, fl + hb + .24, SX(p / 2 + ep) + 16, String(cm(slab + fl + hb + .24)))
  doc.setFontSize(6.5); const lab = (t, y) => doc.text(t, SX(-p / 2 - ep) - 3, SY(y), { align: 'right' }); lab('dalle beton 20', -.1); if (fl) lab('dalle flottante sur plots', fl - .02); lab('mur brique ' + Math.round(ep * 100) + ' + doublage', fl + hb / 2); if (ST.toitN) lab('solives 7x20 / 40 cm', fl + hb + .1)
  // ------- la légende et la nomenclature -------
  let ly = 160; const lx = 262; doc.setFontSize(9); doc.setFont('helvetica', 'bold'); doc.text('NOMENCLATURE', lx, ly); doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); ly += 5
  const tot = MURS.reduce((a, m) => a + totalMur(m), 0), c = t => ST.elec.filter(e => e.t === t).length, ca = t => ST.ac.filter(a => a.t === t).length, wallA = 2 * (l + p) * hb, { rt, V } = rt60()
  const rw = 45 + (ST.iso.includes('laine') ? 6 : 0) + (ST.iso.includes('plaque1') ? 5 : 0) + (ST.iso.includes('plaque2') ? 4 : 0) + (ST.iso.includes('joint') ? 3 : 0) + (ST.fond.includes('plots') ? 2 : 0) + (ST.porteAc ? 2 : 0)
  const rows = [['Briques (' + (BRIQUES[ST.brique] || [''])[0].toLowerCase() + ', ' + (APPAREILS[ST.app] || [''])[0].toLowerCase() + ')', tot + ' u'], ['Beton de dalle', f2((l + 2 * ep + .3) * (p + 2 * ep + .3) * slab) + ' m3'], ['Solives 7 x 20', nS() + ' u'], ['Laine de roche 45 mm', f2(wallA) + '  m2'], ['Plaques de platre phoniques (x2)', f2(wallA * 2) + '  m2'], ['Prises / prises audio', c('prise') + ' / ' + c('audio')], ['Interrupteurs / spots', c('inter') + ' / ' + c('spot')], ['Panneaux absorbants / pieges a basses', ca('absorbeur') + ' / ' + ca('basstrap')], ['Diffuseurs / nuages', ca('diffuseur') + ' / ' + ca('nuage')]]
  for (const [a, b] of rows) { doc.text(a, lx, ly); doc.text(b, W - 22, ly, { align: 'right' }); thin(.1); doc.line(lx, ly + 1.2, W - 22, ly + 1.2); ly += 4.2 }
  ly += 2; doc.setFont('helvetica', 'bold'); doc.text('PERFORMANCES (estimees)', lx, ly); doc.setFont('helvetica', 'normal'); ly += 4.2
  for (const [a, b] of [['Volume', f2(V) + ' m3'], ['Isolement (boite dans la boite)', '~ ' + rw + ' dB'], ['Temps de reverberation (Sabine, 500 Hz)', f2(rt) + ' s'], ['Proportions', bolt().ratio + (bolt().ok ? '  (zone de Bolt)' : '')]]) { doc.text(a, lx, ly); doc.text(b, W - 22, ly, { align: 'right' }); ly += 4.2 }
  // ------- le cartouche -------
  const cx0 = 262, cy0 = Hh - 62, cw = W - 12 - cx0 - 0, chh = 50; thin(.5); ink(); doc.rect(cx0, cy0, cw - 12 + 12 - 12, chh); const cR = cx0 + cw - 12
  thin(.2); doc.line(cx0, cy0 + 14, cR, cy0 + 14); doc.line(cx0, cy0 + 26, cR, cy0 + 26); doc.line(cx0, cy0 + 38, cR, cy0 + 38); doc.line(cx0 + (cR - cx0) / 2, cy0 + 26, cx0 + (cR - cx0) / 2, cy0 + 50)
  doc.setFontSize(13); doc.setFont('helvetica', 'bold'); doc.text('SALLE DE MUSIQUE', cx0 + 4, cy0 + 9); doc.setFontSize(7); doc.setFont('helvetica', 'normal'); doc.text('Sous la cuisine, sur un astre sans nom', cx0 + 4, cy0 + 12.5)
  doc.setFontSize(7); doc.text('MAITRE D\'OUVRAGE ET CONCEPTION', cx0 + 4, cy0 + 18); doc.setFontSize(10); doc.setFont('helvetica', 'bold'); doc.text((NAME.evan || 'Evan').toUpperCase(), cx0 + 4, cy0 + 23.5); doc.setFont('helvetica', 'normal')
  const half = cx0 + (cR - cx0) / 2; doc.setFontSize(7); doc.text('PLANCHE', cx0 + 4, cy0 + 30); doc.text('ECHELLE', half + 4, cy0 + 30); doc.setFontSize(9); doc.text('Vue en plan, coupe A-A', cx0 + 4, cy0 + 35); doc.text('1/50 (A3)', half + 4, cy0 + 35)
  doc.setFontSize(7); doc.text('DATE', cx0 + 4, cy0 + 42); doc.text('INDICE', half + 4, cy0 + 42); doc.setFontSize(9); doc.text(new Date().toLocaleDateString('fr-FR'), cx0 + 4, cy0 + 47); doc.text('A - Cotes en centimetres', half + 4, cy0 + 47)
  doc.save('salle-de-musique-plan.pdf'); toast('Le plan est téléchargé.', 2500) }

$('#sh').onclick = e => { $('#sheet').classList.toggle('min'); $('#sT').textContent = $('#sheet').classList.contains('min') ? '▴' : '▾' }

/* ---------- la boucle ---------- */
const clock = new THREE.Clock()
function loop() { requestAnimationFrame(loop); if (window.__cxMenu) return; const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime
  th += (tTh - th) * Math.min(1, dt * 6); ph += (tPh - ph) * Math.min(1, dt * 6); dist += (tDist - dist) * Math.min(1, dt * 6)
  cam.position.set(tgt.x + Math.sin(th) * Math.sin(ph) * dist, tgt.y + Math.cos(ph) * dist, tgt.z + Math.cos(th) * Math.sin(ph) * dist); cam.lookAt(tgt)
  site.position.y = Math.sin(t * .4) * .03; rock.position.y = -1.6 + site.position.y
  // la coupe : on cache ce qui est entre la caméra et l'intérieur
  const cx = cam.position.x, cz = cam.position.z, l = L() / 2, p = P() / 2, show = m => !CUT || !(m === 'nord' && cz < -p || m === 'sud' && cz > p || m === 'est' && cx > l || m === 'ouest' && cx < -l)
  for (const m of MURS) if (murG[m]) murG[m].visible = show(m); for (const g of [parts.iso, parts.fin]) g.children.forEach(o => { if (o.userData.mur) o.visible = show(o.userData.mur) })
  parts.toit.visible = !CUT; parts.iso.children.forEach(o => { if (o.userData.plafond) o.visible = !CUT }); parts.fin.children.forEach(o => { if (o.userData.plafond) o.visible = !CUT })
  vo(); R.render(S, cam) }
let VO = ''
function vo() { const sh = $('#sheet'), w = innerWidth, h = innerHeight, land = w > h, min = sh.classList.contains('min'), k = land ? (min ? 0 : sh.offsetWidth + 10) : (min ? 64 : sh.offsetHeight), key = [w, h, k, land].join()
  if (key === VO) return; VO = key; if (!k) { cam.clearViewOffset(); return } land ? cam.setViewOffset(w, h, k * .5, 0, w, h) : cam.setViewOffset(w, h, 0, k * .45, w, h) }

async function start() { try { await store.ready } catch (e) { }
  if (me !== 'lina') { const NEED = ['love-supreme', 'countdown', 'epices', 'mojo', 'detroit-313', 'house', 'vitesse', 'round-midnight', 'nombre-or']; const ok = await new Promise(res => { let done = false; watch('trouvailles', a => { const f = new Set(a.filter(x => x && x.sid).map(x => x.sid)); if (NEED.every(s => f.has(s)) && !done) { done = true; res(true) } }); setTimeout(() => { if (!done) { done = true; res(false) } }, 6000) })
    if (!ok) { $('#load').innerHTML = '<div><b>FERMÉ</b><span>LA TRAPPE NE S’OUVRE PAS ENCORE.</span><p><a href="cuisine.html" style="color:#ffcf7a">REMONTER</a></p></div>'; return } }
  try { localStorage.setItem('nj-ouvert-studio', '1') } catch (e) { }
  let first = true
  watch('studio', a => { const mt = a.find(x => x && x.id === 'mot'); if (mt && mt.text) MOT = mt.text; const d = a.find(x => x && x.id === 'chantier'); if (d && (first || d.by !== me)) { const { id, by, at, ...rest } = d; ST = Object.assign(ST, rest); ST.murs = Object.assign({ nord: 0, sud: 0, est: 0, ouest: 0 }, rest.murs || {}); ST.fin = Object.assign({ sol: 'chene', murs: 'platre', plafond: 'sumi', led: 'chaude' }, rest.fin || {}); for (const k of ['fond', 'toit', 'iso', 'elec', 'ac', 'equip']) if (!Array.isArray(ST[k])) ST[k] = []; after(); ui() } if (first) { first = false; LOADED = true } })
  const NAVETTE = /[?&]navette\b/.test(location.search); if (NAVETTE) { dist = 60; th = -1.2; ph = .35; $('#load').style.transition = 'none'; $('#load').style.background = '#fff6dc'; $('#load').innerHTML = ''; history.replaceState(null, '', location.pathname) }
  after(); ui(); loop(); setTimeout(() => { $('#load').style.transition = 'opacity 1.2s'; $('#load').classList.add('off') }, NAVETTE ? 60 : 400); if (NAVETTE) setTimeout(() => toast('La navette se pose sous la cuisine.', 3000), 900)
  toast(MOBILE ? 'Glisse pour tourner autour, pince pour t’approcher.' : 'Fais glisser pour tourner, molette pour t’approcher.', 3800) }
start()

}
