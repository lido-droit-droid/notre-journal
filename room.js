// La chambre : on entre, on peut déplacer le carnet sur le bureau, on le touche et il s'ouvre
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

const G = window.gsap
const wrap = document.getElementById('room'), canvas = document.getElementById('roomGl'), hint = document.getElementById('roomHint')
const R = new THREE.WebGLRenderer({ canvas, antialias: true })
R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.25)); R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .55
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap
const S = new THREE.Scene(); S.background = new THREE.Color('#0d0a10')
S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .04).texture; S.environmentIntensity = .015
const cam = new THREE.PerspectiveCamera(42, 1, .02, 40)
const LIGHT = !/[?&]bloom/.test(location.search) // rendu direct, sans halo : 5 à 10 fois plus léger
const composer = new EffectComposer(R); composer.addPass(new RenderPass(S, cam))
const bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), .6, .45, .9); composer.addPass(bloom); composer.addPass(new OutputPass())

/* procedural textures */
function tex(w, h, draw, rep) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.userData.redraw = () => { const g = c.getContext('2d'); g.clearRect(0, 0, w, h); draw(g, w, h); t.needsUpdate = true }; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep) } return t }
const noise = (g, w, h, a, n = w * h / 6) => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1) } }
const woodT = tex(1024, 1024, (g, w, h) => { const planks = 6; for (let p = 0; p < planks; p++) { const y = p * h / planks, hue = 24 + Math.random() * 6, l = 26 + Math.random() * 7; g.fillStyle = `hsl(${hue},38%,${l}%)`; g.fillRect(0, y, w, h / planks); for (let i = 0; i < 90; i++) { g.strokeStyle = `hsla(${hue},40%,${l - 8 + Math.random() * 14}%,.35)`; g.lineWidth = .6 + Math.random() * 1.6; g.beginPath(); const yy = y + Math.random() * h / planks; g.moveTo(0, yy); for (let x = 0; x <= w; x += 32) g.lineTo(x, yy + Math.sin(x / 90 + i) * 2.5); g.stroke() } g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(0, y, w, 2); const cut = Math.random() * w; g.fillRect(cut, y, 2, h / planks) } noise(g, w, h, .06) }, [3, 3])
const deskT = tex(1024, 512, (g, w, h) => { g.fillStyle = '#5a3a24'; g.fillRect(0, 0, w, h); for (let i = 0; i < 140; i++) { g.strokeStyle = `rgba(${30 + Math.random() * 40},${15 + Math.random() * 20},5,.35)`; g.lineWidth = .5 + Math.random() * 1.5; g.beginPath(); const y = Math.random() * h; g.moveTo(0, y); for (let x = 0; x <= w; x += 24) g.lineTo(x, y + Math.sin(x / 70 + i * .7) * 3); g.stroke() } noise(g, w, h, .05) })
const wallT = tex(512, 512, (g, w, h) => { g.fillStyle = '#d9cdbb'; g.fillRect(0, 0, w, h); noise(g, w, h, .05, w * h / 2) }, [4, 2])
const linenT = tex(512, 512, (g, w, h) => { g.fillStyle = '#e8e1d6'; g.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 3) { g.fillStyle = `rgba(0,0,0,${.02 + Math.random() * .03})`; g.fillRect(i, 0, 1, h); g.fillRect(0, i, w, 1) } noise(g, w, h, .05) }, [2, 2])
const rugT = tex(512, 512, (g, w, h) => { g.fillStyle = '#7d2b22'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9b37a'; g.lineWidth = 6; g.strokeRect(24, 24, w - 48, h - 48); g.lineWidth = 2; g.strokeRect(44, 44, w - 88, h - 88); for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(w / 2, h / 2, 40 + i * 28, 0, 7); g.stroke() } noise(g, w, h, .12, w * h) })
const nightT = tex(1024, 768, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0b1230'); gr.addColorStop(.6, '#27254a'); gr.addColorStop(1, '#4a2f4a'); g.fillStyle = gr; g.fillRect(0, 0, w, h)
  for (let i = 0; i < 160; i++) { g.fillStyle = `rgba(255,255,255,${Math.random() * .7})`; g.fillRect(Math.random() * w, Math.random() * h * .5, 1.5, 1.5) }
  g.fillStyle = '#f4ecd0'; g.beginPath(); g.arc(w * .78, h * .2, 28, 0, 7); g.fill()
  g.fillStyle = '#0e0d1c'; let x = 0; while (x < w) { const bw = 40 + Math.random() * 90, bh = 120 + Math.random() * 220; g.fillRect(x, h - bh, bw, bh); g.beginPath(); g.moveTo(x, h - bh); g.lineTo(x + bw / 2, h - bh - 30 - Math.random() * 30); g.lineTo(x + bw, h - bh); g.fill(); for (let k = 0; k < 8; k++) { if (Math.random() < .5) { g.fillStyle = `rgba(255,${190 + Math.random() * 40},120,${.6 + Math.random() * .4})`; g.fillRect(x + 8 + Math.random() * (bw - 20), h - bh + 20 + Math.random() * (bh - 40), 7, 10); g.fillStyle = '#0e0d1c' } } x += bw + 2 }
  g.strokeStyle = 'rgba(255,190,110,.9)'; g.lineWidth = 3; const ex = w * .32, ey = h * .25; g.beginPath(); g.moveTo(ex - 50, h - 120); g.lineTo(ex, ey); g.lineTo(ex + 50, h - 120); g.moveTo(ex - 30, h * .62); g.lineTo(ex + 30, h * .62); g.moveTo(ex - 18, h * .45); g.lineTo(ex + 18, h * .45); g.stroke()
})
const mat = (o) => new THREE.MeshStandardMaterial(o)
const box = (w, h, d, m, p, parent = S, r = .01) => { const x = new THREE.Mesh(r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d), m); x.position.set(...p); x.castShadow = x.receiveShadow = true; parent.add(x); return x }

/* the room: 5 × 5 m, 2.8 m high */
const floor = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), mat({ map: woodT, roughness: .55 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; S.add(floor)
const wallM = mat({ map: wallT, roughness: .95, side: THREE.DoubleSide })
const wall = (w, p, ry) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 2.8), wallM); m.position.set(...p); m.rotation.y = ry; m.receiveShadow = true; S.add(m); return m }
// back wall with a window hole made of 4 panels
const WX = -.6, WY = 1.65, WW = 1.25, WH = 1.15
{ const z = -2.5, L = -2.5, Rr = 2.5, l = WX - WW / 2, r = WX + WW / 2, b = WY - WH / 2, t = WY + WH / 2
  const pan = (x0, x1, y0, y1) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, y1 - y0), wallM); m.position.set((x0 + x1) / 2, (y0 + y1) / 2, z); m.receiveShadow = true; S.add(m) }
  pan(L, l, 0, 2.8); pan(r, Rr, 0, 2.8); pan(l, r, 0, b); pan(l, r, t, 2.8) }
wall(5, [-2.5, 1.4, 0], Math.PI / 2); wall(5, [2.5, 1.4, 0], -Math.PI / 2)
const ceil = new THREE.Mesh(new THREE.PlaneGeometry(5, 5), mat({ color: '#cfc3b0', roughness: 1 })); ceil.rotation.x = Math.PI / 2; ceil.position.y = 2.8; S.add(ceil)
// skirting
box(5, .1, .02, mat({ color: '#efe8dc', roughness: .6 }), [0, .05, -2.49], S, 0)
// window: night city + frame + sill + sheer curtains
const view = new THREE.Mesh(new THREE.PlaneGeometry(WW * 1.6, WH * 1.4), new THREE.MeshBasicMaterial({ map: nightT, toneMapped: false })); view.position.set(WX, WY, -2.9); S.add(view)
const frameM = mat({ color: '#f1ebe0', roughness: .5 })
for (const [w, h, x, y] of [[WW + .08, .06, WX, WY + WH / 2], [WW + .08, .06, WX, WY - WH / 2], [.06, WH, WX - WW / 2, WY], [.06, WH, WX + WW / 2, WY], [.035, WH, WX, WY], [WW, .035, WX, WY + .1]]) box(w, h, .08, frameM, [x, y, -2.5], S, .005)
box(WW + .3, .04, .22, frameM, [WX, WY - WH / 2 - .02, -2.42], S, .008)
const glassM = new THREE.MeshPhysicalMaterial({ color: '#9fb6ff', transmission: 1, roughness: .08, thickness: .01, transparent: true, opacity: .12 }); { const g = new THREE.Mesh(new THREE.PlaneGeometry(WW, WH), glassM); g.position.set(WX, WY, -2.48); S.add(g) }
const sheerT = tex(256, 512, (g, w, h) => { g.fillStyle = 'rgba(245,238,226,.9)'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 2) { g.fillStyle = `rgba(255,255,255,${Math.random() * .3})`; g.fillRect(x, 0, 1, h) } })
const curtains = []; for (const s of [-1, 1]) { const geo = new THREE.PlaneGeometry(.55, 2.3, 40, 1), p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 40) * .025); geo.computeVertexNormals(); const c = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: sheerT, transparent: true, opacity: .55, side: THREE.DoubleSide, roughness: 1 })); c.position.set(WX + s * (WW / 2 + .2), 1.55, -2.38); S.add(c); curtains.push(c) }
box(WW + 1.1, .025, .025, mat({ color: '#2a211c', metalness: .6, roughness: .4 }), [WX, 2.72, -2.38], S, .01)
// moonlight through the window
const moon = new THREE.DirectionalLight('#8fa6ff', .22); moon.position.set(WX + .6, 3.2, -4.5); moon.target.position.set(WX, 0, 0); moon.castShadow = false; moon.shadow.mapSize.set(1024, 1024); Object.assign(moon.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3 }); S.add(moon, moon.target)
S.add(new THREE.HemisphereLight('#4b4370', '#1b120c', .12))

/* desk under the window */
const HINT = 'Touche le carnet pour l’ouvrir · le bloc-notes pour écrire une lettre'
const DESK = { x: -.55, z: -2.05, y: .76, w: 1.5, d: .72 }
const deskM = mat({ map: deskT, roughness: .45 })
box(DESK.w, .045, DESK.d, deskM, [DESK.x, DESK.y - .022, DESK.z], S, .01)
for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(.018, .014, DESK.y - .045, 12), mat({ color: '#2a1b12', roughness: .5 })); leg.position.set(DESK.x + dx * (DESK.w / 2 - .06), (DESK.y - .045) / 2, DESK.z + dz * (DESK.d / 2 - .06)); leg.castShadow = true; S.add(leg) }
box(.5, .12, DESK.d - .1, deskM, [DESK.x + .45, DESK.y - .11, DESK.z], S, .01)
// desk lamp (warm, the main light)
const lamp = new THREE.Group(); lamp.position.set(DESK.x - .55, DESK.y, DESK.z - .12); S.add(lamp)
const brass = new THREE.MeshStandardMaterial({ color: '#b8873b', metalness: 1, roughness: .28 })
{ const base = new THREE.Mesh(new THREE.CylinderGeometry(.08, .09, .02, 32), brass); base.position.y = .01; base.castShadow = true; lamp.add(base)
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(.008, .008, .42, 12), brass); arm.position.set(.03, .22, 0); arm.rotation.z = -.15; lamp.add(arm)
  const shade = new THREE.Mesh(new THREE.ConeGeometry(.12, .14, 32, 1, true), new THREE.MeshStandardMaterial({ color: '#1f4a3a', metalness: .4, roughness: .4, side: THREE.DoubleSide })); shade.position.set(.08, .45, 0); shade.rotation.z = .5; shade.castShadow = true; lamp.add(shade)
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(.035, 16, 12), new THREE.MeshBasicMaterial({ color: '#ffd9a0' })); bulb.position.set(.1, .41, 0); lamp.add(bulb) }
const lampL = new THREE.SpotLight('#ffc98a', 9, 4, .95, .55, 1.6); lampL.position.set(DESK.x - .45, DESK.y + .41, DESK.z - .12); lampL.target.position.set(DESK.x + .05, DESK.y, DESK.z + .1); lampL.castShadow = true; lampL.shadow.mapSize.set(1024, 1024); lampL.shadow.bias = -.0004; lampL.shadow.radius = 6; S.add(lampL, lampL.target)
const glowL = new THREE.PointLight('#ffb56b', 1.2, 3, 1.8); glowL.position.copy(lampL.position).add(new THREE.Vector3(0, .1, .2)); S.add(glowL)
// mug, plant, books, letters
{ const mug = new THREE.Mesh(new THREE.CylinderGeometry(.04, .036, .09, 28), mat({ color: '#e9e2d6', roughness: .35 })); mug.position.set(DESK.x + .5, DESK.y + .045, DESK.z + .12); mug.castShadow = true; S.add(mug)
  const tea = new THREE.Mesh(new THREE.CircleGeometry(.036, 24), mat({ color: '#5b2e14', roughness: .1 })); tea.rotation.x = -Math.PI / 2; tea.position.set(mug.position.x, DESK.y + .082, mug.position.z); S.add(tea)
  const handle = new THREE.Mesh(new THREE.TorusGeometry(.024, .006, 8, 20, Math.PI), mug.material); handle.position.set(mug.position.x + .042, DESK.y + .048, mug.position.z); handle.rotation.z = -Math.PI / 2; S.add(handle)
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(.06, .045, .1, 24), mat({ color: '#b5643c', roughness: .8 })); pot.position.set(DESK.x + .62, DESK.y + .05, DESK.z - .2); pot.castShadow = true; S.add(pot)
  const leafM = mat({ color: '#3f6b3a', roughness: .6, side: THREE.DoubleSide }); for (let i = 0; i < 14; i++) { const lf = new THREE.Mesh(new THREE.SphereGeometry(.05, 10, 6), leafM); lf.scale.set(.35, 1, .08); const a = i / 14 * Math.PI * 2; lf.position.set(pot.position.x + Math.cos(a) * .04, DESK.y + .16 + Math.random() * .08, pot.position.z + Math.sin(a) * .04); lf.rotation.set(Math.sin(a) * .7, a, Math.cos(a) * .7); lf.castShadow = true; S.add(lf) }
  const bookCols = ['#2f3f63', '#8a3a2e', '#c9a35b', '#3d5a45']; bookCols.forEach((c, i) => box(.04 + Math.random() * .02, .22 + Math.random() * .05, .16, mat({ color: c, roughness: .7 }), [DESK.x + .2 + i * .055, DESK.y + .12, DESK.z - .25], S, .004))
  }
/* le bloc-notes pour écrire une lettre */
const pad = new THREE.Group(); pad.position.set(DESK.x + .34, DESK.y, DESK.z + .19); pad.rotation.y = .22; S.add(pad)
{ const PW = .15, PL = .21
  const sheetT = tex(300, 420, (g, w, h) => { g.fillStyle = '#fbf8f1'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(70,100,160,.3)'; g.lineWidth = 1.5; for (let y = 70; y < h - 10; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke() } g.strokeStyle = 'rgba(200,70,70,.45)'; g.beginPath(); g.moveTo(34, 0); g.lineTo(34, h); g.stroke(); g.fillStyle = 'rgba(31,45,99,.75)'; g.font = '24px "Gochi Hand", cursive'; g.fillText('Mon cœur,', 44, 88); g.fillStyle = 'rgba(31,45,99,.35)'; g.fillRect(44, 102, 170, 2); g.fillRect(44, 124, 130, 2) })
  box(PW, .016, PL, mat({ color: '#ece5d6', roughness: .95 }), [0, .008, 0], pad, .002)
  const top = new THREE.Mesh(new THREE.PlaneGeometry(PW - .002, PL - .022), mat({ map: sheetT, roughness: .9 })); top.rotation.x = -Math.PI / 2; top.position.set(0, .0165, .01); pad.add(top)
  box(PW + .006, .02, .024, mat({ color: '#9b1e18', roughness: .55 }), [0, .01, -PL / 2 + .011], pad, .003)
  const pen = new THREE.Group(); pen.position.set(PW / 2 + .03, .006, .02); pen.rotation.y = -.25; pad.add(pen)
  const body = new THREE.Mesh(new THREE.CylinderGeometry(.0055, .0055, .13, 14), mat({ color: '#1c2238', roughness: .25, metalness: .3 })); body.rotation.x = Math.PI / 2; pen.add(body)
  const nib = new THREE.Mesh(new THREE.ConeGeometry(.0055, .022, 14), mat({ color: '#c9a35b', roughness: .2, metalness: .9 })); nib.rotation.x = Math.PI / 2; nib.position.z = .076; pen.add(nib)
  const clip = new THREE.Mesh(new THREE.BoxGeometry(.0018, .002, .045), nib.material); clip.position.set(0, .006, -.035); pen.add(clip)
  pad.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true }) }
{
}
// chair
{ const cm = mat({ color: '#3a2a20', roughness: .5 }), chair = new THREE.Group(); chair.position.set(DESK.x - .75, 0, DESK.z + .75); chair.rotation.y = .7; S.add(chair); box(.44, .04, .42, cm, [0, .46, 0], chair, .015); box(.44, .5, .03, cm, [0, .73, .22], chair, .015); for (const [dx, dz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(.03, .46, .03, cm, [dx * .19, .23, dz * .18], chair, .005) }

/* bed on the right */
{ const bx = 1.55, bz = -1.2, frameM2 = mat({ color: '#4a3527', roughness: .55 })
  box(1.5, .3, 2.1, frameM2, [bx, .15, bz], S, .03); box(1.5, .7, .08, frameM2, [bx, .55, bz - 1.04], S, .03)
  box(1.42, .2, 2, mat({ color: '#f2ede4', roughness: .9 }), [bx, .4, bz], S, .06)
  const duvet = box(1.46, .14, 1.4, mat({ map: linenT, color: '#c9b9a6', roughness: 1 }), [bx, .54, bz + .3], S, .07); duvet.rotation.x = .02
  for (const dx of [-.35, .35]) box(.55, .14, .34, mat({ map: linenT, roughness: 1 }), [bx + dx, .58, bz - .78], S, .07)
  const throwB = box(1.48, .03, .45, mat({ color: '#7d2b22', roughness: .9 }), [bx, .62, bz + .75], S, .015)
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.3), mat({ map: rugT, roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(.4, .005, .3); rug.receiveShadow = true; S.add(rug) }

/* fairy lights along the walls, polaroids on a string */
const fairy = []; { const pts = [], N = 26; for (let i = 0; i <= N; i++) { const t = i / N, x = -.1 + t * 2.5; pts.push(new THREE.Vector3(x, 2.35 - Math.sin(t * Math.PI * 3) ** 2 * .18, -2.46)) }
  const curve = new THREE.CatmullRomCurve3(pts); const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 120, .002, 6), mat({ color: '#222' })); S.add(wire)
  for (let i = 1; i < N; i += 1) { const p = curve.getPoint(i / N), b = new THREE.Mesh(new THREE.SphereGeometry(.012, 10, 8), new THREE.MeshBasicMaterial({ color: '#ffd28a' })); b.position.copy(p).add(new THREE.Vector3(0, -.015, 0)); S.add(b); fairy.push(b) }
  for (const i of [12]) { const l = new THREE.PointLight('#ffc27a', .6, 2, 2); l.position.copy(curve.getPoint(i / N)); l.position.z += .1; S.add(l) }
  const pstring = new THREE.CatmullRomCurve3([new THREE.Vector3(.35, 1.75, -2.47), new THREE.Vector3(.95, 1.68, -2.47), new THREE.Vector3(1.55, 1.75, -2.47)]); S.add(new THREE.Mesh(new THREE.TubeGeometry(pstring, 40, .0015, 5), mat({ color: '#9a7a55' })))
  const polT = k => tex(256, 300, (g, w, h) => { g.fillStyle = '#fbf8f1'; g.fillRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, ['#f3b59a', '#9fb7d9', '#e9c87e', '#c9a1c9'][k]); gr.addColorStop(1, ['#6b3a5e', '#2f3f63', '#8a3a2e', '#3d5a45'][k]); g.fillStyle = gr; g.fillRect(16, 16, w - 32, w - 32); g.fillStyle = 'rgba(255,255,255,.6)'; g.beginPath(); g.arc(w * .6, w * .4, 26, 0, 7); g.fill(); g.fillStyle = '#2a2a2a'; g.font = '30px Yomogi'; g.fillText(['Paris', 'Tokyo', 'nous', '♥'][k], 22, h - 22) })
  for (let k = 0; k < 4; k++) { const t = .12 + k * .25, p = pstring.getPoint(t), m = new THREE.Mesh(new THREE.PlaneGeometry(.14, .165), mat({ map: polT(k), roughness: .8 })); m.position.set(p.x, p.y - .09, -2.465); m.rotation.z = (k % 2 ? 1 : -1) * .07; S.add(m) }
}

/* the notebook (le carnet) */
const coverT = tex(512, 700, (g, w, h) => { g.fillStyle = '#7a2a22'; g.fillRect(0, 0, w, h); for (let i = 0; i < w; i += 2) { g.fillStyle = `rgba(0,0,0,${Math.random() * .08})`; g.fillRect(i, 0, 1, h) } for (let j = 0; j < h; j += 2) { g.fillStyle = `rgba(255,255,255,${Math.random() * .04})`; g.fillRect(0, j, w, 1) } g.strokeStyle = 'rgba(214,174,96,.85)'; g.lineWidth = 3; g.strokeRect(40, 40, w - 80, h - 80); g.fillStyle = '#d6ae60'; g.textAlign = 'center'; g.font = '400 96px "Zen Old Mincho"'; g.fillText('手帳', w / 2, h * .42); g.font = '500 22px "Zen Kaku Gothic New"'; g.fillText('N O T R E   C A R N E T', w / 2, h * .52); g.font = '400 20px "Zen Old Mincho"'; g.fillText('Paris ⇄ Tokyo', w / 2, h * .86); g.beginPath(); g.arc(w / 2, h * .66, 22, 0, 7); g.fillStyle = '#c63d2f'; g.fill() })
const pageL = tex(512, 700, (g, w, h) => { g.fillStyle = '#f7f1e6'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(31,45,99,.12)'; for (let y = 120; y < h - 40; y += 34) { g.beginPath(); g.moveTo(40, y); g.lineTo(w - 30, y); g.stroke() } g.fillStyle = '#1f2d63'; g.font = '36px Yomogi'; g.fillText('À toi, à moi,', 50, 110); g.fillText('à nous deux.', 70, 150); g.font = '24px Yomogi'; g.fillStyle = '#c63d2f'; g.fillText('♥ Lina & Evan', 60, h - 60) })
const pageR = tex(512, 700, (g, w, h) => { g.fillStyle = '#f9f4ea'; g.fillRect(0, 0, w, h); g.fillStyle = '#1b1714'; g.font = '400 40px "Zen Old Mincho"'; g.fillText('目次', 40, 80); g.font = '500 14px "Zen Kaku Gothic New"'; g.fillText('SOMMAIRE', 130, 76); const L = ['Capsule temporelle', 'Bocal à mots doux', 'Le même ciel', 'Quand tu reviens', 'Avion en papier', 'Lettre cassette', 'Polaroid', 'Album de timbres', 'Question du soir', 'Cadavre exquis', 'Calendrier du retour', 'Je pense à toi', 'Bonne nuit', 'Météo du cœur', 'Paysage sonore']; L.forEach((t, i) => { g.font = '400 20px "Zen Old Mincho"'; g.fillStyle = '#c63d2f'; g.fillText(String(i + 1).padStart(2, '0'), 40, 130 + i * 36); g.fillStyle = '#1b1714'; g.fillText(t, 84, 130 + i * 36) }) })
const BW = .3, BL = .42, BT = .03
const book = new THREE.Group(); book.position.set(DESK.x + .02, DESK.y, DESK.z + .1); book.rotation.y = -.18; S.add(book)
const coverM = mat({ map: coverT, roughness: .75 }), coverSide = mat({ color: '#6a231c', roughness: .8 })
const back = box(BW, .006, BL, coverSide, [0, .003, 0], book, .002)
const block = box(BW - .012, BT - .012, BL - .014, [mat({ color: '#efe6d4', roughness: .9 }), mat({ color: '#efe6d4' }), mat({ map: pageR, roughness: .85 }), mat({ color: '#efe6d4' }), mat({ color: '#efe6d4' }), mat({ color: '#efe6d4' })], [.004, BT / 2, 0], book, 0)
const hinge = new THREE.Group(); hinge.position.set(-BW / 2, BT, 0); book.add(hinge)
const front = new THREE.Mesh(new THREE.BoxGeometry(BW, .006, BL), [coverSide, coverSide, coverM, mat({ map: pageL, roughness: .85 }), coverSide, coverSide]); front.position.set(BW / 2, .003, 0); front.castShadow = true; hinge.add(front)
const band = box(.008, .007, BL + .004, mat({ color: '#1b1714', roughness: .6 }), [BW / 2 - .04, .004, 0], hinge, 0)
const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(.012, .16), new THREE.MeshStandardMaterial({ color: '#c63d2f', side: THREE.DoubleSide })); ribbon.position.set(.06, .002, BL / 2 + .07); ribbon.rotation.x = -Math.PI / 2; ribbon.rotation.z = .2; book.add(ribbon)
book.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true })
const halo = new THREE.Mesh(new THREE.PlaneGeometry(BW * 1.6, BL * 1.4), new THREE.MeshBasicMaterial({ color: '#ffcf8a', transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, map: tex(128, 128, (g, w) => { const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w) }) })); halo.rotation.x = -Math.PI / 2; halo.position.y = .002; book.add(halo)

/* door frame we come through */
const door = new THREE.Group(); door.position.set(-.45, 0, 2.5); S.add(door)
{ const dm = mat({ color: '#efe8dc', roughness: .55 }); box(.08, 2.15, .12, dm, [-.45, 1.075, 0], door, .01); box(.08, 2.15, .12, dm, [.45, 1.075, 0], door, .01); box(.98, .08, .12, dm, [0, 2.15, 0], door, .01)
  wall(1.6, [-1.7, 1.4, 2.5], Math.PI); wall(2.5, [1.25, 1.4, 2.5], Math.PI); const top = new THREE.Mesh(new THREE.PlaneGeometry(.9, .65), wallM); top.position.set(-.45, 2.475, 2.5); top.rotation.y = Math.PI; S.add(top) }
{ const spill = new THREE.PointLight('#ffb870', .9, 2.2, 2); spill.position.set(-.45, .15, 2.2); S.add(spill) }
const leaf = new THREE.Group(); leaf.position.set(-.86, 0, 2.5); S.add(leaf); box(.82, 2.05, .04, mat({ color: '#e4dccf', roughness: .6 }), [.41, 1.03, 0], leaf, .01); { const k = new THREE.Mesh(new THREE.SphereGeometry(.03, 16, 12), brass); k.position.set(.74, 1.02, .05); leaf.add(k) }

/* camera path, interactions */
const views = { out: { p: new THREE.Vector3(-.45, 1.6, 4.6), t: new THREE.Vector3(-.45, 1.3, 0) }, room: { p: new THREE.Vector3(.25, 1.55, .35), t: new THREE.Vector3(-.5, .8, -1.95) }, book: { p: new THREE.Vector3(-.5, 1.28, -1.35), t: new THREE.Vector3(-.53, .76, -1.95) } }
const camP = views.out.p.clone(), camT = views.out.t.clone(), look = camT.clone()
cam.position.copy(camP)
let state = 'out', opened = false
const par = { x: 0, y: 0 }
addEventListener('pointermove', e => { par.x = e.clientX / innerWidth - .5; par.y = e.clientY / innerHeight - .5 }, { passive: true })
const setView = (v, d = 2.4, ease = 'power3.inOut') => { G.to(camP, { x: views[v].p.x, y: views[v].p.y, z: views[v].p.z, duration: d, ease }); G.to(camT, { x: views[v].t.x, y: views[v].t.y, z: views[v].t.z, duration: d, ease }) }
function enter() { if (state !== 'out') return; state = 'entering'; G.to(leaf.rotation, { y: 1.9, duration: 1.6, ease: 'power2.inOut' }); G.to(S, { environmentIntensity: .05, duration: 3 }); G.to(R, { toneMappingExposure: .85, duration: 2.6 }); setTimeout(() => setView('room', 3.2), 500); setTimeout(() => { state = 'room'; say(HINT) }, 3600) }
function say(t) { hint.textContent = t; G.fromTo(hint, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .8 }) }
function openBook() {
  if (opened) return; opened = true; state = 'book'; say('')
  G.to(band.position, { y: .02, x: BW / 2 + .03, duration: .5, ease: 'power2.out' }); G.to(band.material, { opacity: 0, duration: .5, onStart: () => { band.material.transparent = true } })
  G.to(book.rotation, { y: 0, duration: 1.2, ease: 'power2.inOut' })
  setView('book', 1.8)
  G.to(hinge.rotation, { z: Math.PI * .995, duration: 1.6, delay: .7, ease: 'power3.inOut' })
  setTimeout(() => { window.dispatchEvent(new CustomEvent('carnet-open')) }, 2700)
}
export function closeBook() { opened = false; state = 'room'; G.to(hinge.rotation, { z: 0, duration: 1.2, ease: 'power3.inOut' }); G.to(band.position, { y: .004, x: BW / 2 - .04, duration: .6, delay: 1 }); G.to(band.material, { opacity: 1, duration: .5, delay: 1 }); setView('room', 1.8); say(HINT) }
const ray = new THREE.Raycaster(), mp = new THREE.Vector2(), deskPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -DESK.y), hit = new THREE.Vector3()
let drag = null, hover = false
const pickPad = e => { mp.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(mp, cam); return ray.intersectObject(pad, true).length > 0 }
let padHover = false
function openPad() { state = 'letter'; say(''); import('./lettre.js').then(m => m.openLetter(() => { state = 'room'; say(HINT) })) }
const pick = e => { mp.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(mp, cam); return ray.intersectObject(book, true).length > 0 }
canvas.addEventListener('pointerdown', e => { if (state === 'out') return enter(); if (state !== 'room') return; if (pickPad(e)) { G.to(pad.position, { y: DESK.y + .03, duration: .25, yoyo: true, repeat: 1 }); return openPad() } if (pick(e)) { drag = { x: e.clientX, y: e.clientY, moved: false, off: null }; canvas.setPointerCapture(e.pointerId) } })
canvas.addEventListener('pointermove', e => {
  if (state === 'room' && !drag) { const ph = pickPad(e); if (ph !== padHover) { padHover = ph; G.to(pad.position, { y: DESK.y + (ph ? .012 : 0), duration: .35 }); if (ph) canvas.style.cursor = 'pointer' } if (ph) return; const h = pick(e); if (h !== hover) { hover = h; canvas.style.cursor = h ? 'grab' : ''; G.to(halo.material, { opacity: h ? .35 : 0, duration: .4 }); G.to(book.position, { y: DESK.y + (h ? .012 : 0), duration: .4 }) } }
  if (!drag) return; if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 6) { drag.moved = true; canvas.style.cursor = 'grabbing' }
  if (!drag.moved) return; mp.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(mp, cam); if (!ray.ray.intersectPlane(deskPlane, hit)) return
  if (!drag.off) drag.off = new THREE.Vector3().subVectors(book.position, hit)
  const nx = Math.max(DESK.x - DESK.w / 2 + .2, Math.min(DESK.x + DESK.w / 2 - .2, hit.x + drag.off.x)), nz = Math.max(DESK.z - DESK.d / 2 + .22, Math.min(DESK.z + DESK.d / 2 - .1, hit.z + drag.off.z))
  const vx = nx - book.position.x; book.position.x = nx; book.position.z = nz; book.position.y = DESK.y + .03; book.rotation.z = Math.max(-.15, Math.min(.15, -vx * 6))
})
canvas.addEventListener('pointerup', () => { if (!drag) return; const moved = drag.moved; drag = null; canvas.style.cursor = hover ? 'grab' : ''; G.to(book.position, { y: DESK.y, duration: .5, ease: 'bounce.out' }); G.to(book.rotation, { z: 0, duration: .6 }); if (!moved) openBook() })
addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && state === 'out' && wrap.classList.contains('on')) enter() })

function size() { const w = innerWidth, h = innerHeight; R.setSize(w, h, false); composer.setSize(w, h); bloom.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix() }
addEventListener('resize', size); size()
const clock = new THREE.Clock()
function frame() {
  if (wrap.classList.contains('on') && state !== 'letter') {
    const dt = Math.min(clock.getDelta(), .05), t = clock.elapsedTime, k = 1 - Math.pow(.004, dt)
    const sway = state === 'book' ? .02 : .12
    cam.position.set(camP.x + par.x * sway, camP.y - par.y * sway * .6, camP.z); look.lerp(camT, k); cam.lookAt(look)
    fairy.forEach((b, i) => b.material.color.setHSL(.1, 1, .6 + Math.sin(t * 2 + i * 1.7) * .12))
    curtains.forEach((c, i) => c.rotation.y = Math.sin(t * .6 + i) * .03)
    lampL.intensity = 9 + Math.sin(t * 9) * .08
    if (LIGHT) R.render(S, cam); else composer.render()
  } else clock.getDelta()
  requestAnimationFrame(frame)
}
Promise.all(['400 40px "Zen Old Mincho"', '500 14px "Zen Kaku Gothic New"', '30px Yomogi'].map(f => document.fonts.load(f))).then(() => [coverT, pageL, pageR].forEach(t => t.userData.redraw())).catch(() => { })
frame()
say('Clique pour entrer dans la chambre')
export { enter }
