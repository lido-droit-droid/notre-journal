// FICHIER FABRIQUÉ par outils/gen-module.py à partir de magasin.html : ne pas modifier à la main.
// L'ancienne page tourne dans le jeu, par-dessus la partie, sans changer de page.
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { store, watch, add, remove, who, NAME, notify } from '../lib.js?v=19'
import { catalogue, charger, chargerURL, musee, MUSEE_Q, RAYONS } from '../catalogue.js?v=4'
import { ENIGMES, COULEURS } from '../atelier.js?v=9'
import { TYPES, defaut, build as fabBuild, reglages, nomFab } from '../fabrique.js?v=2'
const RACINE = document.createElement('div'); RACINE.id = "m-magasin3d"
{ const st = document.createElement('style'); st.textContent = "#m-magasin3d{--bg:#04030c;--vio2:#b49bff;--moon:#ece8ff;--gold:#ffd45a}#m-magasin3d *{box-sizing:border-box}#m-magasin3d,#m-magasin3d{margin:0;height:100%;overflow:hidden;background:var(--bg);color:var(--moon);font:12px/1.4 'IBM Plex Mono',monospace;text-transform:uppercase;letter-spacing:.03em}#m-magasin3d canvas#c{position:fixed;inset:0;width:100%;height:100%;display:block;touch-action:none;cursor:grab}#m-magasin3d button,#m-magasin3d input{font:inherit;color:inherit}#m-magasin3d button{cursor:pointer;text-transform:inherit}#m-magasin3d #load{position:fixed;inset:0;z-index:40;display:grid;place-items:center;background:var(--bg);transition:opacity 1s;padding:24px;text-align:center}#m-magasin3d #load.off{opacity:0;pointer-events:none}#m-magasin3d #load b,#m-magasin3d #locked b{display:block;font:900 clamp(26px,5vw,48px)/.95 -apple-system;font-stretch:125%;color:#fff;letter-spacing:-.02em}#m-magasin3d #load span{display:block;margin-top:12px;color:var(--vio2)}#m-magasin3d #locked{position:fixed;inset:0;z-index:45;display:none;place-items:center;background:var(--bg);text-align:center;padding:24px}#m-magasin3d #locked.on{display:grid}#m-magasin3d #locked a{color:#ffcf7a}#m-magasin3d .dest{position:fixed;z-index:11;right:calc(16px + env(safe-area-inset-right));top:calc(64px + env(safe-area-inset-top));text-align:right;pointer-events:none;text-shadow:0 1px 10px rgba(0,0,0,.6)}#m-magasin3d .dest b{display:block;font:900 clamp(20px,2.6vw,34px)/.95 -apple-system;font-stretch:125%;color:#fff;letter-spacing:-.02em}#m-magasin3d .dest span{display:inline-block;margin-top:6px;color:#ffcf7a;background:rgba(10,6,20,.5);padding:3px 8px;border-radius:8px}#m-magasin3d #bar{position:fixed;z-index:12;left:50%;transform:translateX(-50%);bottom:max(16px,env(safe-area-inset-bottom));display:flex;gap:6px;flex-wrap:nowrap}#m-magasin3d #bar a,#m-magasin3d #bar button{border:1px solid rgba(236,232,255,.25);background:rgba(10,6,20,.62);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-radius:20px;padding:9px 13px;font-weight:700;font-size:10px;letter-spacing:.08em;white-space:nowrap;color:#fff;text-decoration:none}#m-magasin3d #bar .on{background:#fff;color:#140c2c}#m-magasin3d #bB{position:fixed;z-index:12;left:calc(16px + env(safe-area-inset-left));top:calc(64px + env(safe-area-inset-top));border:1px solid rgba(236,232,255,.25);background:rgba(10,6,20,.62);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-radius:20px;padding:9px 13px;font-weight:700;font-size:10px;letter-spacing:.08em}#m-magasin3d #hint{position:fixed;z-index:11;left:50%;bottom:calc(max(16px,env(safe-area-inset-bottom)) + 52px);transform:translateX(-50%);background:rgba(10,6,20,.66);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);padding:9px 14px;border-radius:14px;max-width:calc(100vw - 32px);text-align:center;transition:opacity .4s}#m-magasin3d #hint.off{opacity:0;pointer-events:none}#m-magasin3d #pan{position:fixed;z-index:30;left:0;right:0;bottom:0;max-height:78vh;overflow:auto;background:#0e0a1f;border-top-left-radius:18px;border-top-right-radius:18px;border:1px solid rgba(236,232,255,.14);padding:18px 18px calc(18px + env(safe-area-inset-bottom));transform:translateY(105%);transition:transform .35s}#m-magasin3d #pan.on{transform:none}@media(min-width:760px){#m-magasin3d #pan{left:50%;right:auto;width:560px;margin-left:-280px}}@media(max-height:500px) and (orientation:landscape){#m-magasin3d #pan{max-height:92vh;left:50%;right:auto;margin-left:0;width:min(620px,92vw);transform:translate(-50%,105%)}#m-magasin3d #pan.on{transform:translate(-50%,0)}#m-magasin3d #pv{height:44vh}#m-magasin3d #bar{bottom:8px}#m-magasin3d .dest{top:calc(56px + env(safe-area-inset-top))}}#m-magasin3d .hd{display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:12px}#m-magasin3d .hd .k{color:var(--vio2);font-size:11px}#m-magasin3d .hd h2{margin:4px 0 0;font:900 22px/1 -apple-system,sans-serif;color:#fff;text-transform:none}#m-magasin3d .x{width:36px;height:36px;border-radius:50%;border:1px solid rgba(236,232,255,.3);background:none;flex:none}#m-magasin3d .big{display:block;width:100%;border:0;border-radius:12px;padding:14px;background:#ff2a3a;color:#fff;font-weight:700;letter-spacing:.1em;margin-top:12px;text-align:center;text-decoration:none}#m-magasin3d .sm{border:1px solid rgba(236,232,255,.3);background:none;border-radius:14px;padding:6px 10px;font-weight:700;font-size:10px;white-space:nowrap}#m-magasin3d .sm.on{background:#7fd1c0;border-color:#7fd1c0;color:#140c2c}#m-magasin3d .tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}#m-magasin3d .d{color:rgba(236,232,255,.7);text-transform:none;letter-spacing:0;font:400 14px/1.5 -apple-system,sans-serif}#m-magasin3d input.q{width:100%;border:1px solid rgba(236,232,255,.25);background:#1b1530;border-radius:10px;padding:11px 12px;text-transform:none;letter-spacing:0;font:400 15px -apple-system,sans-serif}#m-magasin3d .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:8px}#m-magasin3d .it{border:1px solid rgba(255,255,255,.18);border-radius:8px;padding:0;overflow:hidden;background:#f2efe8;color:#140c2c;font:600 11px -apple-system,sans-serif;text-align:left;text-transform:none;letter-spacing:0}#m-magasin3d .it img{display:block;width:100%;aspect-ratio:1;object-fit:contain}#m-magasin3d .it span{display:block;padding:5px 7px;background:#1b1530;color:#fff}#m-magasin3d #pv{width:100%;height:240px;display:block;border-radius:10px;background:radial-gradient(#fbf8f2,#d9d3c7);touch-action:none}#m-magasin3d .dims{display:flex;gap:8px;margin-top:10px}#m-magasin3d .dims div{flex:1;background:#1b1530;border-radius:8px;padding:8px;text-align:center}#m-magasin3d .dims b{display:block;font:700 16px 'IBM Plex Mono';color:#fff}#m-magasin3d ul.l{list-style:none;padding:0;margin:8px 0}#m-magasin3d ul.l li{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid rgba(236,232,255,.1);text-transform:none;letter-spacing:0;font:400 14px -apple-system,sans-serif}#m-magasin3d ul.l img{width:40px;height:40px;object-fit:contain;background:#f2efe8;border-radius:6px}#m-magasin3d{position:fixed;inset:0;z-index:8000;display:none;overflow:hidden}#m-magasin3d.on{display:block}#m-magasin3d canvas#c{position:fixed;inset:0;width:100%;height:100%}#m-magasin3d .dest{display:none!important}#m-magasin3d .m-ferme{position:fixed;z-index:8100;right:calc(12px + env(safe-area-inset-right));top:calc(64px + env(safe-area-inset-top));width:42px;height:42px;border-radius:50%;border:1px solid #fff5;background:rgba(10,8,20,.7);color:#fff;font-size:18px}"; document.head.appendChild(st)
  RACINE.innerHTML = "\n<canvas id=\"c\" aria-label=\"Le magasin\"></canvas>\n<div id=\"load\"><div><b>LE MAGASIN · 店</b><span>LA PIÈCE À CÔTÉ DE LA CUISINE</span></div></div>\n<div id=\"locked\"><div><b>FERMÉ</b><p style=\"color:var(--vio2)\">La porte ne s’ouvre pas encore.</p><p></p></div></div>\n<div class=\"dest\"><b>LE MAGASIN</b><span id=\"dT\">店</span></div>\n<div id=\"hint\" class=\"off\"></div>\n<div id=\"bar\"><button type=\"button\" id=\"bF\">FABRIQUER</button><button type=\"button\" id=\"bC\">CATALOGUE</button><button type=\"button\" id=\"bK\">ACHATS</button></div><button type=\"button\" id=\"bB\" hidden>↺ LE CENTRE</button>\n<div id=\"pan\" role=\"dialog\" aria-modal=\"true\"><div class=\"hd\"><div><div class=\"k\" id=\"pK\"></div><h2 id=\"pH\"></h2></div><button class=\"x\" type=\"button\" id=\"pX\" aria-label=\"Fermer\">✕</button></div><div id=\"pB\"></div></div>\n<button type=\"button\" class=\"m-ferme\" aria-label=\"Revenir au jeu\">✕</button>"; document.body.appendChild(RACINE) }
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
const toast = (t, ms = 3200) => { $('#hint').textContent = t; $('#hint').classList.remove('off'); clearTimeout(toast.t); toast.t = setTimeout(() => $('#hint').classList.add('off'), ms) }
const MOBILE = matchMedia('(pointer:coarse)').matches || innerWidth < 700
let AC = null; const ac = () => { if (!AC) AC = new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC }
const ding = (f = 880) => { try { const x = ac(), t = x.currentTime, o = x.createOscillator(), g = x.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.14, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + .5); o.connect(g); g.connect(x.destination); o.start(t); o.stop(t + .55) } catch (e) { } }

/* ---------- la scène ---------- */
const cv = $('#c'), R = new THREE.WebGLRenderer({ canvas: cv, antialias: true })
R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.outputColorSpace = THREE.SRGBColorSpace
const S = new THREE.Scene(); S.background = new THREE.Color('#121018'); const pm = new THREE.PMREMGenerator(R); S.environment = pm.fromScene(new RoomEnvironment(), .04).texture
const cam = new THREE.PerspectiveCamera(62, 1, .05, 60); cam.rotation.order = 'YXZ'
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .7, ...o })
const put = (geo, mat, x, y, z, par = S) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); par.add(m); return m }
const box = (w, h, d, mat, x, y, z, par) => put(new THREE.BoxGeometry(w, h, d), mat, x, y, z, par)
const canvasTex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }

// la pièce : béton poli, murs blancs, plafond sombre et longues lumières
const RAD = 4.2, H = 3.4
const floorT = canvasTex(1024, 1024, (g, w, h) => { g.fillStyle = '#b9b4ab'; g.fillRect(0, 0, w, h); for (let i = 0; i < 3000; i++) { g.fillStyle = Math.random() < .5 ? `rgba(255,255,255,${Math.random() * .05})` : `rgba(0,0,0,${Math.random() * .06})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 40, 0, 6.283); g.fill() } g.strokeStyle = 'rgba(0,0,0,.12)'; g.lineWidth = 2; for (let i = 0; i <= w; i += 256) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, h); g.moveTo(0, i); g.lineTo(w, i); g.stroke() } })
floorT.wrapS = floorT.wrapT = THREE.RepeatWrapping; floorT.repeat.set(3, 3)
put(new THREE.CircleGeometry(RAD + 1.2, 48).rotateX(-Math.PI / 2), std('#fff', { map: floorT, roughness: .25, metalness: .05 }), 0, 0, 0)
const wall = new THREE.Mesh(new THREE.CylinderGeometry(RAD + 1.2, RAD + 1.2, H, 48, 1, true), std('#ece8df', { side: THREE.BackSide, roughness: .95 })); wall.position.y = H / 2; S.add(wall)
put(new THREE.CircleGeometry(RAD + 1.2, 48).rotateX(Math.PI / 2), std('#2c2834'), 0, H, 0)
for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI; const l = box(.06, .03, 7.4, new THREE.MeshBasicMaterial({ color: '#fff6e6' }), 0, H - .02, 0); l.rotation.y = a }
S.add(new THREE.HemisphereLight('#fff8ee', '#3a3440', 1.1)); const dl = new THREE.DirectionalLight('#fff2dc', 1.2); dl.position.set(2, 6, 3); S.add(dl)
const plL = new THREE.PointLight('#ffe2b8', 18, 12, 1.6); plL.position.set(0, H - .4, 0); S.add(plL)
// au centre : le comptoir de la caisse, et un tapis rond
put(new THREE.CircleGeometry(1.3, 48).rotateX(-Math.PI / 2), std('#c8261e', { roughness: .95 }), 0, .005, 0)
{ const c = put(new THREE.CylinderGeometry(.55, .6, .95, 40), std('#2b2622', { roughness: .4 }), 0, .475, 0); c.userData.caisse = 1; const t = put(new THREE.CylinderGeometry(.62, .62, .04, 40), std('#d9a55e', { roughness: .35 }), 0, .97, 0); t.userData.caisse = 1
  const sg = canvasTex(256, 128, g => { g.fillStyle = '#1a1520'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#ffcf7a'; g.font = 'bold 54px serif'; g.textAlign = 'center'; g.fillText('店', 128, 64); g.font = 'bold 20px Arial'; g.fillText('DANS LA CUISINE', 128, 104) })
  { const nt = canvasTex(200, 200, g => { g.fillStyle = '#ffe97a'; g.fillRect(0, 0, 200, 200); g.fillStyle = '#2a1f40'; g.font = 'italic 46px Georgia'; g.textAlign = 'center'; g.fillText('1,618.', 100, 118) }); const pi = put(new THREE.PlaneGeometry(.14, .14).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: nt, roughness: .9 }), .2, .993, .25); pi.rotation.y = .4 }
  for (let k = 0; k < 4; k++) { const p = put(new THREE.PlaneGeometry(.42, .21), new THREE.MeshBasicMaterial({ map: sg }), Math.sin(k * Math.PI / 2) * .605, .6, Math.cos(k * Math.PI / 2) * .605); p.rotation.y = k * Math.PI / 2; p.userData.caisse = 1 } }

/* ---------- les rayons, tout autour ---------- */
const N = RAYONS.length, SLOTS = 9, UW = 2.1, UH = 2.3
const RY = RAYONS.map(([k, nom, kj], i) => {
  const a = i / N * Math.PI * 2, g = new THREE.Group(); g.position.set(Math.sin(a) * RAD, 0, -Math.cos(a) * RAD); g.rotation.y = -a; S.add(g)
  // le meuble : noir, des étagères en bois clair
  const noir = std('#1f1c22', { roughness: .5 }), bois = std('#d9b98a', { roughness: .55 })
  box(UW, UH, .04, noir, 0, UH / 2, -.22, g); box(.05, UH, .46, noir, -UW / 2, UH / 2, 0, g); box(.05, UH, .46, noir, UW / 2, UH / 2, 0, g)
  for (const y of [.06, .72, 1.38, 2.04]) box(UW - .05, .04, .44, bois, 0, y, 0, g)
  // l'enseigne lumineuse
  const sg = canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#0d0b12'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffd45a'; c.font = 'bold 64px serif'; c.fillText(kj, 18, 86); c.fillStyle = '#fff'; const x0 = 18 + c.measureText(kj).width + 26, avail = w - x0 - 18; let fs = 44; c.font = `800 ${fs}px Archivo, Arial`; while (c.measureText(nom.toUpperCase()).width > avail && fs > 20) { fs -= 2; c.font = `800 ${fs}px Archivo, Arial` } c.fillText(nom.toUpperCase(), x0, 64 + fs * .36) })
  const sign = put(new THREE.PlaneGeometry(UW, UW / 4), new THREE.MeshBasicMaterial({ map: sg }), 0, UH + .32, 0, g); sign.userData.rayon = i
  // les flèches pour tourner les pages
  const arT = (t) => canvasTex(128, 128, c => { c.fillStyle = '#ffd45a'; c.beginPath(); c.arc(64, 64, 58, 0, 6.283); c.fill(); c.fillStyle = '#140c2c'; c.font = 'bold 80px Arial'; c.textAlign = 'center'; c.fillText(t, 64, 92) })
  const prev = put(new THREE.CircleGeometry(.11, 24), new THREE.MeshBasicMaterial({ map: arT('‹') }), -UW / 2 + .2, UH + .02, .25, g); prev.userData.page = [i, -1]
  const next = put(new THREE.CircleGeometry(.11, 24), new THREE.MeshBasicMaterial({ map: arT('›') }), UW / 2 - .2, UH + .02, .25, g); next.userData.page = [i, 1]
  const pgT = document.createElement('canvas'); pgT.width = 256; pgT.height = 64; const pgTex = new THREE.CanvasTexture(pgT); pgTex.colorSpace = THREE.SRGBColorSpace
  put(new THREE.PlaneGeometry(.6, .15), new THREE.MeshBasicMaterial({ map: pgTex, transparent: true }), 0, UH + .02, .25, g)
  // un socle invisible pour toucher le rayon
  const hit = box(UW, UH, .06, new THREE.MeshBasicMaterial({ visible: false }), 0, UH / 2, -.17, g); hit.userData.rayon = i
  const slots = []; for (let s = 0; s < SLOTS; s++) { const col = s % 3, row = Math.floor(s / 3), m = put(new THREE.PlaneGeometry(.56, .56), new THREE.MeshBasicMaterial({ transparent: true, alphaTest: .05, toneMapped: false }), (col - 1) * .66, 2.04 - row * .66 - .33, .05, g); m.visible = false; slots.push(m) }
  return { k, nom, kj, a, g, slots, page: 0, items: [], pgT, pgTex }
})
const TL = new THREE.TextureLoader(); TL.setCrossOrigin('anonymous')
const thumbCache = new Map()
function cartel(it) { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#f4f0e6'; g.fillRect(8, 40, 240, 176); g.strokeStyle = '#1a1520'; g.lineWidth = 2; g.strokeRect(14, 46, 228, 164); g.fillStyle = '#c8261e'; g.fillRect(24, 58, 30, 4); g.fillStyle = '#1a1520'; g.font = 'bold 19px Georgia'
  const words = String(it.nom).split(/\s+/); let line = '', y = 92; for (const w of words) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > 200 && line) { g.fillText(line, 24, y); y += 24; line = w; if (y > 180) break } else line = t } if (y <= 180) g.fillText(line, 24, y); g.font = '12px Arial'; g.fillStyle = '#6b5f80'; g.fillText('SMITHSONIAN · CC0', 24, 200)
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t }
// le musée n'a pas d'images : on photographie nous-mêmes chaque objet en 3D, sur fond transparent, une fois
let SNAP = null, SNAPPING = false; const SNAPQ = []
function snapThumb(it, tex) { if (it.img) { const im = new Image(); im.onload = () => { if (tex) { tex.image = im; tex.needsUpdate = true } }; im.src = it.img; return } SNAPQ.push([it, tex]); if (!SNAPPING) runSnap() }
async function runSnap() { SNAPPING = true
  if (!SNAP) { const c = document.createElement('canvas'); c.width = c.height = 256; const r = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true, preserveDrawingBuffer: true }); r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.ACESFilmicToneMapping
    const s = new THREE.Scene(); s.environment = S.environment; s.add(new THREE.HemisphereLight('#ffffff', '#8a8580', 1.3)); const d = new THREE.DirectionalLight('#ffffff', 1.4); d.position.set(2, 3, 4); s.add(d); SNAP = { c, r, s, cam: new THREE.PerspectiveCamera(30, 1, .001, 100) } }
  while (SNAPQ.length) { const [it, tex] = SNAPQ.shift(); if (it.img) { snapThumb(it, tex); continue }
    try { const o = await chargerURL(THREE, it.thumbGlb || it.url, { taille: 1 }); o.rotation.y = .55; SNAP.s.add(o); o.updateMatrixWorld(true)
      const b = new THREE.Box3().setFromObject(o), sz = b.getSize(new THREE.Vector3()), ce = b.getCenter(new THREE.Vector3()), m = Math.max(sz.x, sz.y, sz.z)
      SNAP.cam.position.set(ce.x + m * .15, ce.y + m * .3, ce.z + m * 2.2); SNAP.cam.lookAt(ce); SNAP.cam.near = m / 100; SNAP.cam.far = m * 20; SNAP.cam.updateProjectionMatrix(); SNAP.r.setClearColor(0, 0); SNAP.r.render(SNAP.s, SNAP.cam)
      it.img = SNAP.c.toDataURL('image/png'); SNAP.s.remove(o); o.traverse(x => { if (x.geometry) x.geometry.dispose() })
      snapThumb(it, tex); document.querySelectorAll('[data-si]').forEach(e => { if (e.dataset.si === it.id) { e.src = it.img; e.style.display = 'block'; const n = e.nextElementSibling; if (n && n.classList.contains('crt')) n.style.display = 'none' } }) } catch (e) { } }
  SNAPPING = false }
function thumbTex(it) { if (thumbCache.has(it.id)) return thumbCache.get(it.id)
  if (it.src === 'si') { const t = cartel(it); thumbCache.set(it.id, t); snapThumb(it, t); return t }
  const t = TL.load(it.thumb, tx => { tx.colorSpace = THREE.SRGBColorSpace; tx.needsUpdate = true }, undefined, () => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#f2efe8'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#140c2c'; g.font = 'bold 24px Arial'; g.textAlign = 'center'; g.fillText(it.nom.slice(0, 18), 128, 132); t.image = c; t.needsUpdate = true })
  t.colorSpace = THREE.SRGBColorSpace; thumbCache.set(it.id, t); return t }
function drawRayon(r) { const n = Math.max(1, Math.ceil(r.items.length / SLOTS)); r.page = (r.page + n) % n
  r.slots.forEach((m, s) => { const it = r.items[r.page * SLOTS + s]; m.visible = !!it; m.userData.item = it || null; if (it) { m.material.map = thumbTex(it); m.material.needsUpdate = true } })
  const g = r.pgT.getContext('2d'); g.clearRect(0, 0, 256, 64); g.fillStyle = '#fff'; g.font = 'bold 30px "IBM Plex Mono", monospace'; g.textAlign = 'center'; g.fillText(`${r.page + 1} / ${n}`, 128, 44); r.pgTex.needsUpdate = true }

/* ---------- la caméra : on tourne sur place, on s'approche d'un rayon ---------- */
let yaw = 0, pitch = -.05, tYaw = 0, tPitch = -.05, pos = new THREE.Vector3(0, 1.6, 0), tPos = pos.clone(), FOCUS = -1
function focus(i) { FOCUS = i; $('#bB').hidden = i < 0; if (i < 0) { tPos.set(0, 1.6, 0); tPitch = -.05; return } const r = RY[i], d = innerWidth < innerHeight ? 3.1 : 2.5
  tPos.set(Math.sin(r.a) * (RAD - d), 1.45, -Math.cos(r.a) * (RAD - d)); tYaw = r.a + Math.round((yaw - r.a) / (2 * Math.PI)) * 2 * Math.PI; tPitch = .02; toast(r.nom + ' · ' + r.kj, 1800) }
$('#bB').onclick = () => focus(-1)
function resize() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 78 : 60; cam.updateProjectionMatrix() }
addEventListener('resize', resize); resize()
const rc = new THREE.Raycaster(), v2 = new THREE.Vector2()
let drag = null
cv.addEventListener('pointerdown', e => { ac(); drag = { x: e.clientX, y: e.clientY, yaw: tYaw, pitch: tPitch, moved: 0 }; cv.setPointerCapture(e.pointerId) })
cv.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.moved = Math.max(drag.moved, Math.hypot(dx, dy)); if (drag.moved > 6) { tYaw = drag.yaw + dx * .005; tPitch = Math.max(-.6, Math.min(.5, drag.pitch + dy * .004)) } })
cv.addEventListener('pointerup', e => { const d = drag; drag = null; if (d && d.moved < 8) pick(e) })
function pick(e) { v2.set(e.clientX / innerWidth * 2 - 1, -e.clientY / innerHeight * 2 + 1); rc.setFromCamera(v2, cam)
  const h = rc.intersectObjects(S.children, true).find(x => x.object.visible || x.object.userData.rayon != null); if (!h) return; const u = h.object.userData
  if (u.page) { const [i, dir] = u.page; RY[i].page += dir; drawRayon(RY[i]); ding(dir > 0 ? 990 : 880); if (FOCUS !== i) focus(i); return }
  if (u.item) { if (FOCUS !== RY.findIndex(r => r.slots.includes(h.object))) focus(RY.findIndex(r => r.slots.includes(h.object))); return fiche(u.item) }
  if (u.caisse) return openCuisine()
  if (u.rayon != null) return focus(u.rayon) }

/* ---------- les panneaux ---------- */
let PANEL = null
function panel(id, k, h, html) { PANEL = id; $('#pK').textContent = k; $('#pH').textContent = h; $('#pB').innerHTML = html; $('#pan').classList.add('on') }
function closePan() { $('#pan').classList.remove('on'); PANEL = null; stopPv() }
$('#pX').onclick = closePan
const cm = m => Math.round(m * 100)
// la fiche d'un objet : l'objet en 3D, ses dimensions, et « dans la maison »
let PV = null
function stopPv() { if (PV) { cancelAnimationFrame(PV.raf); PV.r.dispose(); PV = null } }
const FINI = [['', 'D’origine', ''], ['#f3f3f2', 'Blanc', ''], ['#151515', 'Noir', ''], ['#c8261e', 'Rouge Bauhaus', ''], ['#f2c12e', 'Jaune Bauhaus', ''], ['#1f4e9c', 'Bleu Bauhaus', ''], ['#165e83', 'Indigo', '藍'], ['#9caf88', 'Sauge', ''], ['#f6dcdc', 'Cerisier', '桜'], ['#c66b3d', 'Terre cuite', ''], ['#b6b56a', 'Matcha', '抹茶'], ['#3d3b3a', 'Encre', '墨'], ['#c9a86a', 'Laiton', '']]
let FCOL = ''
function finir(o, col) { o.traverse(m => { if (!m.isMesh || !m.material) return; if (!m.userData.o) m.userData.o = Array.isArray(m.material) ? m.material.map(x => x.clone()) : m.material.clone()
  const base = m.userData.o; if (!col) { m.material = Array.isArray(base) ? base.map(x => x.clone()) : base.clone(); return } const f = x => { const n = x.clone(); n.map = null; n.color = new THREE.Color(col); n.roughness = col === '#c9a86a' ? .3 : .5; if (col === '#c9a86a') n.metalness = .85; return n }; m.material = Array.isArray(base) ? base.map(f) : f(base) }) }
async function fiche(it) { stopPv(); FCOL = ''; const r = RAYONS.find(x => x[0] === it.rayon) || RAYONS[0], d = it.dims || []
  panel('fiche', r[1].toUpperCase() + ' · ' + r[2], it.nom, `<canvas id="pv"></canvas><p class="d" style="margin:8px 0 0">${esc(it.src === 'si' ? 'Collections du Smithsonian, Washington. Objet numérisé en 3D.' : it.en)}</p>
    ${d.length === 3 ? `<div class="dims"><div>LARGEUR<b>${cm(d[0])} cm</b></div><div>HAUTEUR<b>${cm(d[1])} cm</b></div><div>PROFONDEUR<b>${cm(d[2])} cm</b></div></div>` : ''}
    <div class="k" style="color:#b49bff;font-size:11px;margin-top:14px">LA FINITION <b id="fN" style="color:#fff;text-transform:none;letter-spacing:0;font:600 13px Archivo;margin-left:6px">D’origine</b></div><div style="display:flex;gap:7px;flex-wrap:wrap;margin-top:8px">${FINI.map(([c, n]) => `<button type="button" data-f="${c}" title="${esc(n)}" style="width:32px;height:32px;border-radius:50%;padding:0;border:${c ? '2px solid rgba(255,255,255,.2)' : '3px solid #ffd45a'};background:${c || 'conic-gradient(#c8261e,#f2c12e,#1f4e9c,#c8261e)'}"></button>`).join('')}</div>
    <button class="big" type="button" id="fA">ACHETER POUR LA MAISON</button><p class="d" style="font-size:12px;margin-top:8px">${it.src === 'si' ? 'Smithsonian Open Access (CC0).' : 'Modèle 3D libre (CC0) de Poly Haven.'}</p>`)
  $('#fA').onclick = () => envoyer(it, FCOL)
  $('#pB').querySelectorAll('[data-f]').forEach(b => b.onclick = () => { FCOL = b.dataset.f; $('#pB').querySelectorAll('[data-f]').forEach(x => x.style.border = x === b ? '3px solid #ffd45a' : '2px solid rgba(255,255,255,.2)'); $('#fN').textContent = (FINI.find(f => f[0] === FCOL) || [])[1] || ''; if (PV && PV.o) finir(PV.o, FCOL) })
  const c = $('#pv'), w = c.clientWidth, h = c.clientHeight, r2 = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true }); r2.setPixelRatio(Math.min(devicePixelRatio, 2)); r2.setSize(w, h, false); r2.toneMapping = THREE.ACESFilmicToneMapping; r2.outputColorSpace = THREE.SRGBColorSpace
  const s2 = new THREE.Scene(); s2.environment = S.environment; s2.add(new THREE.HemisphereLight('#fff', '#888', 1.2)); const c2 = new THREE.PerspectiveCamera(35, w / h, .01, 50)
  PV = { r: r2, raf: 0, a: .6, drag: null }; const pv = PV
  c.onpointerdown = e => { pv.drag = e.clientX; c.setPointerCapture(e.pointerId) }; c.onpointermove = e => { if (pv.drag != null) { pv.a += (e.clientX - pv.drag) * .01; pv.drag = e.clientX } }; c.onpointerup = () => pv.drag = null
  let o = null
  const tick = () => { if (PV !== pv) return; pv.raf = requestAnimationFrame(tick); if (o) { if (pv.drag == null) pv.a += .006; o.rotation.y = pv.a } r2.render(s2, c2) }; tick()
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: thumbTex(it) })); sp.scale.set(1.4, 1.4, 1); s2.add(sp); c2.position.set(0, 0, 3.2)
  try { o = it.src === 'si' ? await chargerURL(THREE, it.thumbGlb || it.url, { aniso: 8, mobile: MOBILE }) : await charger(THREE, it.id, { aniso: 8, mobile: MOBILE }); if (PV !== pv) return; pv.o = o; if (FCOL) finir(o, FCOL); s2.remove(sp); s2.add(o); const b = new THREE.Box3().setFromObject(o), sz = b.getSize(new THREE.Vector3()), m = Math.max(sz.x, sz.y, sz.z), ce = b.getCenter(new THREE.Vector3())
    c2.position.set(0, ce.y + m * .35, m * 2.1); c2.lookAt(0, ce.y, 0); c2.near = m / 100; c2.far = m * 20; c2.updateProjectionMatrix() } catch (e) { } }
let NOTI = 0
async function envoyer(it, col = '') { const p0 = [-1.5, 0, -.3 + (Math.random() - .5) * .6]
  const doc = it.fab ? { fab: it.fab, nom: it.nom } : it.src === 'si' ? { src: 'si', url: it.url, nom: it.nom } : { ph: it.id, nom: it.nom }
  if (it.fab && (it.fab.t === 'table' || it.fab.t === 'bureau') && it.fab.forme !== 'ronde' && Math.abs(it.fab.L / it.fab.P - 1.618) < .012) setTimeout(() => dispatchEvent(new CustomEvent('nj-secret', { detail: { sid: 'nombre-or' } })), 1400)
  try { await add('cuisine_objets', { ...doc, s: 1, col, p0, by: me, at: Date.now() }); ding(1046.5); setTimeout(() => ding(1318.5), 120); toast(it.nom + ' : dans le carton de la maison. Tu le poses où tu veux avec CONSTRUIRE.', 3800)
    if (Date.now() - NOTI > 6e5) { NOTI = Date.now(); void ({ title: '🏬 ' + NAME[me] + ' a fait des achats', message: it.nom + ' est arrivé dans la maison.', tags: ['shopping'], page: 'cuisine.html' }) } } catch (e) { toast('Ça n’a pas marché, réessaie.') } }
// le catalogue : chercher dans tout le magasin
let Q = '', CR = 'assises'
async function openCat() { panel('cat', 'LE MAGASIN', 'LE CATALOGUE', `<input class="q" id="cQ" placeholder="${CR === 'musee' ? 'Au musée, en anglais : vase, mask, guitar…' : 'Chercher : chaise, lampe, vase…'}" value="${esc(Q)}"><div class="tabs" style="margin-top:10px">${RAYONS.map(([k, l, kj]) => `<button class="sm${k === CR && !Q ? ' on' : ''}" type="button" data-r="${k}">${kj} ${l.toUpperCase()}</button>`).join('')}</div><div class="grid" id="cG"><p class="d">Le catalogue arrive…</p></div>`)
  $('#pB').querySelectorAll('[data-r]').forEach(b => b.onclick = () => { CR = b.dataset.r; Q = ''; openCat() })
  if (CR === 'musee') $('#cQ').onkeydown = e => { if (e.key === 'Enter') fill() }
  let qt = 0; $('#cQ').oninput = e => { Q = e.target.value; clearTimeout(qt); qt = setTimeout(fill, CR === 'musee' ? 900 : 250) }
  const fill = async () => { const G = $('#cG'); if (!G) return; const all = await catalogue().catch(() => null); if (!all) { G.innerHTML = '<p class="d">Le catalogue ne répond pas. Réessaie dans un moment.</p>'; return }
    const q = Q.trim().toLowerCase(); let list
    if (CR === 'musee') { G.innerHTML = '<p class="d">Je cherche dans les réserves du musée…</p>'; list = await musee(q ? q : MUSEE_Q[Math.floor(Math.random() * MUSEE_Q.length)]).catch(() => null); if (!list) { G.innerHTML = '<p class="d">Le musée ne répond pas. Réessaie dans un moment.</p>'; return } list = list.slice(0, 90) }
    else list = (q ? all.filter(it => (it.nom + ' ' + it.en).toLowerCase().includes(q)) : all.filter(it => it.rayon === CR)).slice(0, 90)
    G.innerHTML = list.length ? list.map(it => `<button class="it" type="button" data-id="${esc(it.id)}">${it.src === 'si' ? `<img data-si="${esc(it.id)}" alt="" ${it.img ? `src="${it.img}"` : 'style="display:none"'}><div class="crt" style="aspect-ratio:1;display:${it.img ? 'none' : 'grid'};place-items:center;padding:10px;background:#f4f0e6;font:600 11px/1.3 Georgia;color:#9a8fae">photo en cours…</div>` : `<img src="${esc(it.thumb)}" alt="" loading="lazy">`}<span>${esc(it.src === 'si' ? it.nom.slice(0, 48) : it.nom)}</span></button>`).join('') : '<p class="d">Rien trouvé.</p>'
    G.querySelectorAll('[data-id]').forEach(b => b.onclick = () => fiche(list.find(x => x.id === b.dataset.id))); list.filter(x => x.src === 'si' && !x.img).forEach(x => snapThumb(x, null)) }
  fill() }
$('#bC').onclick = openCat
// la fabrique : des meubles sur mesure
let FT = 'table', FS = null
function openFab(t) { stopPv(); if (t) { FT = t; FS = defaut(t) } if (!FS) FS = defaut(FT)
  panel('fab', 'LE MAGASIN · L’ÉTABLI', 'FABRIQUER', `<div class="tabs">${Object.entries(TYPES).map(([k, [n, kj]]) => `<button class="sm${k === FT ? ' on' : ''}" type="button" data-t="${k}">${kj} ${n.toUpperCase()}</button>`).join('')}</div><canvas id="pv"></canvas><p class="d" id="fNom" style="margin:8px 0 0">${esc(nomFab(FS))}</p><div id="fR"></div><button class="big" type="button" id="fGo">FABRIQUER ET ACHETER POUR LA MAISON</button>`)
  $('#pB').querySelectorAll('[data-t]').forEach(b => b.onclick = () => openFab(b.dataset.t))
  const c = $('#pv'), w = c.clientWidth, h = c.clientHeight, r2 = new THREE.WebGLRenderer({ canvas: c, antialias: true, alpha: true }); r2.setPixelRatio(Math.min(devicePixelRatio, 2)); r2.setSize(w, h, false); r2.toneMapping = THREE.ACESFilmicToneMapping; r2.outputColorSpace = THREE.SRGBColorSpace; r2.shadowMap.enabled = true
  const s2 = new THREE.Scene(); s2.environment = S.environment; s2.add(new THREE.HemisphereLight('#fff', '#888', 1)); const dl2 = new THREE.DirectionalLight('#fff', 1.2); dl2.position.set(2, 4, 3); dl2.castShadow = true; s2.add(dl2)
  const fl = new THREE.Mesh(new THREE.CircleGeometry(3, 48).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: .25 })); fl.receiveShadow = true; s2.add(fl)
  const c2 = new THREE.PerspectiveCamera(35, w / h, .01, 50); PV = { r: r2, raf: 0, a: .7, drag: null }; const pv = PV; let o = null
  const refaire = () => { if (o) s2.remove(o); o = fabBuild(THREE, FS); s2.add(o); const b = new THREE.Box3().setFromObject(o), sz = b.getSize(new THREE.Vector3()), m = Math.max(sz.x, sz.y, sz.z), ce = b.getCenter(new THREE.Vector3()); c2.position.set(0, ce.y + m * .45, m * 1.9 + .3); c2.lookAt(0, ce.y, 0); c2.updateProjectionMatrix(); $('#fNom').textContent = nomFab(FS) }
  c.onpointerdown = e => { pv.drag = e.clientX; c.setPointerCapture(e.pointerId) }; c.onpointermove = e => { if (pv.drag != null) { pv.a += (e.clientX - pv.drag) * .01; pv.drag = e.clientX } }; c.onpointerup = () => pv.drag = null
  const tick = () => { if (PV !== pv) return; pv.raf = requestAnimationFrame(tick); if (o) { if (pv.drag == null) pv.a += .004; o.rotation.y = pv.a } r2.render(s2, c2) }
  refaire(); tick(); let rt = 0; reglages(FS, () => { clearTimeout(rt); rt = setTimeout(refaire, 60) }, $('#fR'))
  $('#fGo').onclick = () => envoyer({ fab: { ...FS }, nom: nomFab(FS) }) }
$('#bF').onclick = () => openFab()
// ce qui est déjà dans la maison
let OBJS = []
watch('cuisine_objets', a => { OBJS = a.filter(d => d && !d.hidden && (d.ph || d.fab || d.url)).sort((x, y) => (y.at || 0) - (x.at || 0)); $("#bK").textContent = `ACHATS${OBJS.length ? " · " + OBJS.length : ""}`; if (PANEL === 'cuisine') openCuisine() })
async function openCuisine() { const all = await catalogue().catch(() => []), th = id => (all.find(x => x.id === id) || {}).thumb || 'favicon.png'
  panel('cuisine', 'LE MAGASIN', 'NOS ACHATS', OBJS.length ? `<ul class="l">${OBJS.map(d => `<li><img src="${esc(th(d.ph))}" alt=""><span style="flex:1">${esc(d.nom || d.ph)}<br><small style="opacity:.55">${esc(NAME[d.by] || '')}</small></span><button class="sm" type="button" data-x="${esc(d.id)}">✕</button></li>`).join('')}</ul><button class="big" type="button" id="mPlacer">LES POSER DANS LA MAISON</button>` : '<p class="d">Rien pour l’instant. Touche un objet sur un rayon, puis « acheter pour la maison ».</p>')
  $('#pB').querySelectorAll('[data-x]').forEach(b => b.onclick = () => remove('cuisine_objets', b.dataset.x).catch(() => { })) }
$('#bK').onclick = openCuisine
RACINE.addEventListener('click', e => { if (!e.target.closest('#mPlacer')) return; fermer(); const J = window.__jeu; if (!J) return; const ici = J.ctx.PIECES_BATIR && J.L && J.ctx.PIECES_BATIR.includes(J.L.id); const go = () => J.ctx.carton && J.ctx.carton('achats'); if (ici) go(); else { J.aller('maison', 'debut'); setTimeout(go, 1600) } })

/* ---------- la boucle ---------- */
const clock = new THREE.Clock()
function loop() { requestAnimationFrame(loop); if (window.__cxMenu) return; const dt = Math.min(clock.getDelta(), .05)
  yaw += (tYaw - yaw) * Math.min(1, dt * 6); pitch += (tPitch - pitch) * Math.min(1, dt * 6); pos.lerp(tPos, Math.min(1, dt * 4))
  cam.position.copy(pos); cam.rotation.set(pitch, -yaw, 0); R.render(S, cam) }

async function start() {
  try { await store.ready } catch (e) { }
  if (me !== 'lina') { const ok = await new Promise(res => { let done = false; watch('trouvailles', a => { const f = new Set(a.filter(x => x && x.sid).map(x => x.sid)); if (ENIGMES.every(s => f.has(s))) { $('#locked').classList.remove('on'); if (!done) { done = true; res(true) } } }); setTimeout(() => { if (!done) { $('#locked').classList.add('on'); $('#load').classList.add('off') } }, 6000) }); if (!ok) return }
  loop(); setTimeout(() => $('#load').classList.add('off'), 300); if (location.hash === '#fabrique') setTimeout(() => openFab(), 600)
  toast(MOBILE ? 'Glisse pour regarder autour. Touche un rayon pour t’approcher.' : 'Fais glisser pour regarder autour. Clique un rayon pour t’approcher.', 4200)
  try { const all = await catalogue(); RY.forEach(r => { if (r.k !== 'musee') { r.items = all.filter(it => it.rayon === r.k); drawRayon(r) } }) } catch (e) { toast('Le catalogue ne répond pas. Réessaie dans un moment.', 5000) }
  const rm = RY.find(r => r.k === 'musee'); if (rm) { const qs = MUSEE_Q.slice().sort(() => Math.random() - .5).slice(0, 8); for (const q of qs) { try { const l = await musee(q); rm.items.push(...l.filter(x => !rm.items.some(y => y.id === x.id)).slice(0, 12)); drawRayon(rm) } catch (e) { } } }
}
start()

}
