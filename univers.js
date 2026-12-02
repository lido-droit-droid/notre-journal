/* Univers 3D en motion design : objets modelés en code, brillants, qui flottent,
   s'écartent au passage de la souris et rebondissent au clic. */
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
const G = window.gsap
const V = (x, y, z) => new THREE.Vector3(x, y, z)

/* ---------- matières ---------- */
const gloss = (c, o = {}) => new THREE.MeshPhysicalMaterial({ color: c, roughness: .22, clearcoat: 1, clearcoatRoughness: .12, ...o })
const matte = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .75, ...o })
const metal = (c, r = .22) => new THREE.MeshStandardMaterial({ color: c, metalness: 1, roughness: r })
const glass = c => new THREE.MeshPhysicalMaterial({ color: c, roughness: .05, transparent: true, opacity: .32, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide })
const glow = c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 1.4, roughness: .5 })
function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t }
const M = (g, m, p = [0, 0, 0], r = [0, 0, 0], s) => { const x = new THREE.Mesh(g, m); x.position.set(...p); x.rotation.set(...r); if (s) x.scale.set(...s); return x }
const grp = (...a) => { const g = new THREE.Group(); a.forEach(x => g.add(x)); return g }
const JP = "'Zen Old Mincho', serif"

/* ---------- formes 2D ---------- */
function starShape(n = 5, R = .2, r = .085) { const s = new THREE.Shape(); for (let i = 0; i <= n * 2; i++) { const a = i / (n * 2) * Math.PI * 2 + Math.PI / 2, k = i % 2 ? r : R; i ? s.lineTo(Math.cos(a) * k, Math.sin(a) * k) : s.moveTo(Math.cos(a) * k, Math.sin(a) * k) } return s }
function heartShape(k = .2) { const s = new THREE.Shape(); s.moveTo(0, -k * .9); s.bezierCurveTo(k * .2, -k * .55, k * 1.05, -k * .2, k * .95, k * .3); s.bezierCurveTo(k * .85, k * .85, k * .15, k * .9, 0, k * .4); s.bezierCurveTo(-k * .15, k * .9, -k * .85, k * .85, -k * .95, k * .3); s.bezierCurveTo(-k * 1.05, -k * .2, -k * .2, -k * .55, 0, -k * .9); return s }
const ext = (shape, depth = .06, bev = .025) => { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bev, bevelSize: bev, bevelSegments: 5, curveSegments: 24 }); g.center(); return g }

/* ---------- objets ---------- */
const B = {
  /* musique */
  note: c => { const m = gloss(c); const head = M(new THREE.SphereGeometry(.09, 32, 24), m, [0, 0, 0], [0, 0, .45], [1.3, .9, .9]); const stem = M(new THREE.CylinderGeometry(.013, .013, .38, 12), m, [.105, .19, 0]); const flag = M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(.105, .37, 0), V(.2, .28, 0), V(.22, .16, 0), V(.17, .08, 0)]), 24, .018, 8), m); return grp(head, stem, flag) },
  notes: c => { const m = gloss(c), g = new THREE.Group(); for (const x of [0, .26]) { g.add(M(new THREE.SphereGeometry(.08, 32, 24), m, [x, x * .25, 0], [0, 0, .45], [1.3, .9, .9])); g.add(M(new THREE.CylinderGeometry(.012, .012, .36, 12), m, [x + .095, .18 + x * .25, 0])) } g.add(M(new RoundedBoxGeometry(.3, .055, .03, 3, .012), m, [.225, .35, 0], [0, 0, .25])); return g },
  vinyl: c => { const gr = tex(512, 512, (g, w) => { g.fillStyle = '#111'; g.fillRect(0, 0, w, w); for (let r = 80; r < 250; r += 2.2) { g.strokeStyle = `rgba(255,255,255,${.03 + Math.random() * .06})`; g.beginPath(); g.arc(256, 256, r, 0, 7); g.stroke() } g.fillStyle = c; g.beginPath(); g.arc(256, 256, 82, 0, 7); g.fill(); g.fillStyle = '#fff8'; g.font = `600 22px ${JP}`; g.textAlign = 'center'; g.fillText('ジャズ', 256, 236); g.fillStyle = '#111'; g.beginPath(); g.arc(256, 256, 8, 0, 7); g.fill() })
    const m = new THREE.MeshPhysicalMaterial({ map: gr, roughness: .3, clearcoat: 1, clearcoatRoughness: .2 }); const d = M(new THREE.CylinderGeometry(.3, .3, .012, 96), [gloss('#111'), m, m]); return grp(d) },
  sax: () => { const b = metal('#e0a43c', .18); const path = new THREE.CatmullRomCurve3([V(-.02, .52, 0), V(.06, .5, 0), V(.1, .42, 0), V(.1, .1, 0), V(.1, -.22, 0), V(.06, -.34, 0), V(-.04, -.36, 0), V(-.11, -.3, 0), V(-.13, -.18, 0)]); const body = M(new THREE.TubeGeometry(path, 80, .035, 16), b)
    const pts = []; for (let i = 0; i <= 12; i++) { const t = i / 12; pts.push(new THREE.Vector2(.035 + Math.pow(t, 2.4) * .09, t * .16)) } const bell = M(new THREE.LatheGeometry(pts, 40), new THREE.MeshStandardMaterial({ color: '#e0a43c', metalness: 1, roughness: .18, side: THREE.DoubleSide }), [-.13, -.19, 0])
    const mouth = M(new THREE.CylinderGeometry(.012, .02, .08, 16), matte('#1a1a1a'), [-.055, .53, 0], [0, 0, 1.4]); const keys = new THREE.Group(); for (let i = 0; i < 7; i++) keys.add(M(new THREE.CylinderGeometry(.018, .018, .012, 20), metal('#f6e7c1', .15), [.135, .36 - i * .075, 0], [0, 0, Math.PI / 2]))
    return grp(body, bell, mouth, keys) },
  martini: c => { const pts = [V(0, 0, 0), V(.12, .03, 0), V(.13, .04, 0), V(.012, .045, 0), V(.012, .28, 0), V(.2, .46, 0), V(.21, .47, 0)].map(v => new THREE.Vector2(v.x, v.y)); const gl = M(new THREE.LatheGeometry(pts, 48), glass('#e8fbff')); const liq = M(new THREE.ConeGeometry(.17, .14, 48, 1, false), gloss(c, { transparent: true, opacity: .75 }), [0, .39, 0], [Math.PI, 0, 0]); const olive = M(new THREE.SphereGeometry(.035, 24, 16), gloss('#7aa33a'), [.03, .36, 0]); const pick = M(new THREE.CylinderGeometry(.005, .005, .3, 8), matte('#ff4f6d'), [.07, .46, 0], [0, 0, -.6]); return grp(gl, liq, olive, pick) },
  coffee: c => { const pts = []; for (let i = 0; i <= 10; i++) { const t = i / 10; pts.push(new THREE.Vector2(.09 + Math.sin(t * 1.4) * .04, t * .17)) } pts.unshift(new THREE.Vector2(0, 0)); const cup = M(new THREE.LatheGeometry(pts, 48), gloss('#fbf6ee', { side: THREE.DoubleSide })); const cof = M(new THREE.CircleGeometry(.125, 40), matte('#4a2714'), [0, .15, 0], [-Math.PI / 2, 0, 0]); const h = M(new THREE.TorusGeometry(.05, .014, 12, 32, Math.PI * 1.3), gloss('#fbf6ee'), [.14, .09, 0], [0, 0, -.65 * Math.PI]); const sau = M(new THREE.CylinderGeometry(.2, .16, .02, 48), gloss(c), [0, -.01, 0]); return grp(cup, cof, h, sau) },
  cassette: c => { const lab = tex(512, 320, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#fffaf2'; g.fillRect(30, 30, w - 60, 150); g.fillStyle = '#2b2b2b'; g.font = `600 40px ${JP}`; g.fillText('A  夜の音', 50, 92); g.fillStyle = '#ff5a3c'; g.fillRect(50, 120, w - 100, 6); g.fillStyle = '#111c'; g.beginPath(); g.roundRect(120, 190, w - 240, 90, 40); g.fill(); for (const x of [175, w - 175]) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x, 235, 30, 0, 7); g.fill(); g.fillStyle = '#222'; g.beginPath(); g.arc(x, 235, 12, 0, 7); g.fill() } })
    const body = M(new RoundedBoxGeometry(.5, .32, .06, 4, .02), gloss('#2a2a2e')); const face = M(new THREE.PlaneGeometry(.47, .29), new THREE.MeshPhysicalMaterial({ map: lab, roughness: .4, clearcoat: .6 }), [0, 0, .031]); return grp(body, face) },
  headphones: c => { const m = gloss(c); const band = M(new THREE.TorusGeometry(.2, .02, 16, 48, Math.PI), m); const cups = [-1, 1].map(s => grp(M(new THREE.CylinderGeometry(.075, .075, .07, 32), m, [0, 0, 0], [0, 0, Math.PI / 2]), M(new THREE.CylinderGeometry(.065, .065, .02, 32), matte('#2a2a2e'), [-s * .04, 0, 0], [0, 0, Math.PI / 2]))); cups.forEach((g, i) => g.position.set(i ? .2 : -.2, -.03, 0)); return grp(band, ...cups) },
  mic: () => { const grille = M(new THREE.SphereGeometry(.1, 32, 24), metal('#cfd3d8', .35), [0, .18, 0], [0, 0, 0], [1, 1.25, 1]); const ring = M(new THREE.TorusGeometry(.1, .012, 12, 40), metal('#e0a43c', .2), [0, .15, 0], [Math.PI / 2, 0, 0]); const handle = M(new THREE.CylinderGeometry(.04, .03, .24, 24), gloss('#1d1d22'), [0, -.03, 0]); return grp(grille, ring, handle) },
  keys: () => { const g = new THREE.Group(); for (let i = 0; i < 8; i++) g.add(M(new RoundedBoxGeometry(.06, .02, .26, 2, .008), gloss('#fffaf0'), [i * .064 - .224, 0, 0])); for (const i of [0, 1, 3, 4, 5]) g.add(M(new RoundedBoxGeometry(.036, .03, .16, 2, .008), gloss('#151518'), [i * .064 - .192, .02, -.05])); return g },
  lantern: c => { const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push(new THREE.Vector2(.08 + Math.sin(t * Math.PI) * .07 + (i % 2 ? .006 : 0), t * .3)) } const body = M(new THREE.LatheGeometry(pts, 32), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .55, roughness: .6, side: THREE.DoubleSide }), [0, -.15, 0]); const cap = [-.155, .155].map(y => M(new THREE.CylinderGeometry(.085, .085, .03, 32), matte('#1a1a1a'), [0, y, 0])); const kan = tex(256, 256, (g, w) => { g.font = `800 160px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#1a1a1a'; g.fillText('夜', w / 2, w / 2 + 8) }); const lab = M(new THREE.PlaneGeometry(.13, .13), new THREE.MeshBasicMaterial({ map: kan, transparent: true }), [0, 0, .152]); return grp(body, ...cap, lab) },
  /* films */
  popcorn: () => { const st = tex(256, 128, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#fff6ea' : '#ff3d5a'; g.fillRect(i * w / 8, 0, w / 8, h) } g.fillStyle = '#ffd166'; g.fillRect(0, 50, w, 30); g.fillStyle = '#ff3d5a'; g.font = `800 22px ${JP}`; g.textAlign = 'center'; g.fillText('映画', w / 2, 73) }); const cup = M(new THREE.CylinderGeometry(.16, .11, .32, 40, 1, true), new THREE.MeshPhysicalMaterial({ map: st, roughness: .4, clearcoat: .5, side: THREE.DoubleSide })); const g = grp(cup); const pm = gloss('#fff3d6'); for (let i = 0; i < 26; i++) { const a = Math.random() * 7, r = Math.random() * .13; const p = M(new THREE.IcosahedronGeometry(.035 + Math.random() * .02, 1), pm, [Math.cos(a) * r, .16 + Math.random() * .09 - r * .4, Math.sin(a) * r], [Math.random() * 3, Math.random() * 3, 0]); g.add(p) } return g },
  clapper: () => { const st = tex(256, 64, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#111'; for (let i = -1; i < 9; i++) { g.beginPath(); g.moveTo(i * 32, h); g.lineTo(i * 32 + 16, h); g.lineTo(i * 32 + 32, 0); g.lineTo(i * 32 + 16, 0); g.fill() } }); const sm = new THREE.MeshPhysicalMaterial({ map: st, roughness: .3, clearcoat: 1 }); const board = tex(512, 400, (g, w, h) => { g.fillStyle = '#17171b'; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff6'; g.lineWidth = 4; for (const y of [130, 260]) { g.beginPath(); g.moveTo(20, y); g.lineTo(w - 20, y); g.stroke() } g.beginPath(); g.moveTo(w / 2, 130); g.lineTo(w / 2, 260); g.stroke(); g.fillStyle = '#fffaf0'; g.font = `600 64px ${JP}`; g.fillText('第一幕', 40, 100); g.font = '500 40px "Zen Kaku Gothic New"'; g.fillText('PARIS', 40, 220); g.fillText('TOKYO', w / 2 + 20, 220); g.fillText('TAKE 1', 40, 340) })
    const b = M(new RoundedBoxGeometry(.48, .36, .03, 3, .01), [gloss('#17171b'), gloss('#17171b'), gloss('#17171b'), gloss('#17171b'), new THREE.MeshPhysicalMaterial({ map: board, roughness: .35, clearcoat: .8 }), gloss('#17171b')]); const s1 = M(new THREE.BoxGeometry(.48, .07, .03), sm, [0, .215, 0]); const hinge = new THREE.Group(); hinge.position.set(-.24, .25, 0); const s2 = M(new THREE.BoxGeometry(.48, .07, .03), sm, [.24, .035, 0]); hinge.add(s2); hinge.rotation.z = .35; const g = grp(b, s1, hinge); g.userData.hinge = hinge; return g },
  reel: () => { const s = new THREE.Shape(); s.absarc(0, 0, .26, 0, Math.PI * 2); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2, h = new THREE.Path(); h.absarc(Math.cos(a) * .14, Math.sin(a) * .14, .055, 0, Math.PI * 2, true); s.holes.push(h) } const hub = new THREE.Path(); hub.absarc(0, 0, .02, 0, Math.PI * 2, true); s.holes.push(hub); return grp(M(ext(s, .03, .01), metal('#c9ccd2', .28)), M(new THREE.TorusGeometry(.2, .03, 12, 60), matte('#2a2320'))) },
  ticket: c => { const t = tex(512, 256, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.strokeStyle = '#fff9'; g.setLineDash([10, 8]); g.lineWidth = 4; g.strokeRect(16, 16, w - 32, h - 32); g.beginPath(); g.moveTo(380, 16); g.lineTo(380, h - 16); g.stroke(); g.fillStyle = '#fffaf0'; g.font = `800 70px ${JP}`; g.fillText('入場券', 40, 120); g.font = '600 30px "Zen Kaku Gothic New"'; g.fillText('ADMIT TWO', 44, 180); g.save(); g.translate(440, h / 2); g.rotate(-Math.PI / 2); g.font = '600 26px "Zen Kaku Gothic New"'; g.textAlign = 'center'; g.fillText('Nº 0214', 0, 10); g.restore() }); const m = new THREE.MeshPhysicalMaterial({ map: t, roughness: .4, clearcoat: .4, side: THREE.DoubleSide }); const geo = new THREE.PlaneGeometry(.5, .25, 20, 1); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 6) * .03); geo.computeVertexNormals(); return grp(M(geo, m)) },
  glasses: () => { const f = gloss('#fffaf0'); const g = grp(M(new RoundedBoxGeometry(.5, .16, .025, 3, .01), f)); [['#ff3d5a', -.12], ['#3dd6ff', .12]].forEach(([c, x]) => g.add(M(new THREE.PlaneGeometry(.17, .1), new THREE.MeshPhysicalMaterial({ color: c, transparent: true, opacity: .75, roughness: .05, clearcoat: 1 }), [x, 0, .014]))); for (const s of [-1, 1]) g.add(M(new THREE.BoxGeometry(.015, .03, .34), f, [s * .245, .03, -.17])); return g },
  filmstrip: () => { const t = tex(1024, 160, (g, w, h) => { g.fillStyle = '#121216'; g.fillRect(0, 0, w, h); g.fillStyle = '#fffaf0'; for (let x = 8; x < w; x += 32) { g.fillRect(x, 10, 16, 16); g.fillRect(x, h - 26, 16, 16) } const cs = ['#ff7aa8', '#ffd166', '#7fd3ff', '#b69cff', '#6fe0b5']; for (let i = 0; i < 5; i++) { const gr = g.createLinearGradient(0, 36, 0, h - 36); gr.addColorStop(0, cs[i]); gr.addColorStop(1, cs[(i + 2) % 5]); g.fillStyle = gr; g.fillRect(16 + i * 202, 38, 186, h - 76) } }); const geo = new THREE.PlaneGeometry(1.1, .17, 80, 1); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 4.5) * .12); p.setY(i, p.getY(i) + Math.cos(x * 3) * .05) } geo.computeVertexNormals(); return grp(M(geo, new THREE.MeshPhysicalMaterial({ map: t, roughness: .35, clearcoat: .7, side: THREE.DoubleSide }))) },
  camera: c => { const m = gloss(c); const body = M(new RoundedBoxGeometry(.34, .22, .16, 4, .03), m); const lens = M(new THREE.CylinderGeometry(.06, .075, .12, 32), metal('#2b2b30', .3), [.22, -.01, 0], [0, 0, Math.PI / 2]); const glassL = M(new THREE.CircleGeometry(.055, 32), gloss('#3dd6ff', { roughness: .05 }), [.281, -.01, 0], [0, Math.PI / 2, 0]); const reels = [-.07, .1].map(x => M(new THREE.CylinderGeometry(.09, .09, .03, 40), metal('#d8dbe0', .25), [x, .2, 0], [Math.PI / 2, 0, 0])); return grp(body, lens, glassL, ...reels) },
  /* journal */
  envelope: c => { const m = gloss(c); const body = M(new RoundedBoxGeometry(.46, .3, .025, 3, .008), m); const fs = new THREE.Shape(); fs.moveTo(-.23, .15); fs.lineTo(.23, .15); fs.lineTo(0, -.03); fs.closePath(); const flap = M(new THREE.ShapeGeometry(fs), gloss(new THREE.Color(c).offsetHSL(0, 0, -.06), { side: THREE.DoubleSide }), [0, 0, .014]); const seal = M(new THREE.CylinderGeometry(.045, .045, .015, 28), gloss('#c8213a'), [0, -.02, .022], [Math.PI / 2, 0, 0]); return grp(body, flap, seal) },
  stamp: c => { const t = tex(256, 320, (g, w, h) => { g.fillStyle = '#fffaf2'; g.fillRect(0, 0, w, h); g.fillStyle = c; g.fillRect(22, 22, w - 44, h - 44); g.fillStyle = '#fffaf2'; for (let x = 0; x <= w; x += 20) { g.beginPath(); g.arc(x, 0, 7, 0, 7); g.arc(x, h, 7, 0, 7); g.fill() } for (let y = 0; y <= h; y += 20) { g.beginPath(); g.arc(0, y, 7, 0, 7); g.arc(w, y, 7, 0, 7); g.fill() } g.fillStyle = '#fffaf2'; g.font = `800 96px ${JP}`; g.textAlign = 'center'; g.fillText('愛', w / 2, h / 2 + 20); g.font = '600 22px "Zen Kaku Gothic New"'; g.fillText('日本郵便 · 84', w / 2, h - 44) }); return grp(M(new THREE.BoxGeometry(.24, .3, .006), [matte('#fffaf2'), matte('#fffaf2'), matte('#fffaf2'), matte('#fffaf2'), new THREE.MeshPhysicalMaterial({ map: t, roughness: .5, clearcoat: .3 }), matte('#fffaf2')])) },
  pencil: c => { const body = M(new THREE.CylinderGeometry(.03, .03, .5, 6), gloss(c), [0, 0, 0]); const wood = M(new THREE.ConeGeometry(.03, .08, 6), matte('#e8c79a'), [0, -.29, 0], [Math.PI, 0, 0]); const lead = M(new THREE.ConeGeometry(.011, .03, 12), matte('#333'), [0, -.325, 0], [Math.PI, 0, 0]); const band = M(new THREE.CylinderGeometry(.032, .032, .04, 16), metal('#d8dbe0'), [0, .27, 0]); const er = M(new THREE.CylinderGeometry(.03, .03, .05, 16), gloss('#ff8fb1'), [0, .315, 0]); return grp(body, wood, lead, band, er) },
  ink: () => { const b = M(new RoundedBoxGeometry(.2, .2, .2, 4, .05), new THREE.MeshPhysicalMaterial({ color: '#1b2a5e', roughness: .05, transmission: 0, transparent: true, opacity: .85, clearcoat: 1 })); const cap = M(new THREE.CylinderGeometry(.05, .05, .07, 24), gloss('#111'), [0, .13, 0]); return grp(b, cap) },
  onigiri: () => { const s = new THREE.Shape(); const r = .16; s.moveTo(0, r); s.quadraticCurveTo(r * 1.15, -r * .1, r * .9, -r * .7); s.quadraticCurveTo(0, -r * 1.05, -r * .9, -r * .7); s.quadraticCurveTo(-r * 1.15, -r * .1, 0, r); const rice = M(ext(s, .08, .04), gloss('#fffdf6', { roughness: .45 })); const nori = M(new RoundedBoxGeometry(.13, .12, .17, 2, .01), gloss('#1d2b22', { roughness: .5 }), [0, -.09, 0]); return grp(rice, nori) },
  /* monde */
  planet: c => { const p = M(new THREE.SphereGeometry(.14, 48, 32), gloss(c)); const ring = M(new THREE.TorusGeometry(.24, .018, 8, 80), gloss('#fff1c9'), [0, 0, 0], [1.25, .2, 0], [1, 1, .25]); return grp(p, ring) },
  satellite: () => { const b = M(new RoundedBoxGeometry(.14, .14, .2, 3, .02), metal('#e0a43c', .3)); const pm = new THREE.MeshPhysicalMaterial({ color: '#2a4fd6', metalness: .6, roughness: .25, clearcoat: 1 }); const pan = [-1, 1].map(s => M(new THREE.BoxGeometry(.3, .005, .13), pm, [s * .24, 0, 0])); const dish = M(new THREE.SphereGeometry(.07, 24, 12, 0, 7, 0, 1.2), metal('#e8eaee', .3), [0, 0, .15], [-Math.PI / 2, 0, 0]); return grp(b, ...pan, dish) },
  torii: () => { const r = gloss('#e0362c'), k = gloss('#1a1a1a'); return grp(...[-1, 1].map(s => M(new THREE.CylinderGeometry(.018, .022, .34, 16), r, [s * .12, 0, 0])), M(new RoundedBoxGeometry(.38, .035, .045, 2, .01), k, [0, .19, 0]), M(new RoundedBoxGeometry(.32, .025, .03, 2, .008), r, [0, .12, 0])) },
  fuji: () => { const m = M(new THREE.ConeGeometry(.22, .2, 48, 4), gloss('#5b74c9')); const cap = M(new THREE.ConeGeometry(.088, .08, 48), gloss('#ffffff'), [0, .061, 0]); const isl = M(new THREE.CylinderGeometry(.26, .18, .05, 48), gloss('#6fe0b5'), [0, -.125, 0]); return grp(m, cap, isl) },
  eiffel: () => { const pts = [[.12, 0], [.06, .12], [.035, .22], [.018, .36], [.006, .46], [.002, .5]].map(([x, y]) => new THREE.Vector2(x, y)); const t = M(new THREE.LatheGeometry(pts, 4), metal('#a9784a', .35)); const decks = [[.11, .1], [.05, .2]].map(([r, y]) => M(new THREE.BoxGeometry(r * 2, .015, r * 2), metal('#a9784a', .35), [0, y, 0], [0, Math.PI / 4, 0])); return grp(t, ...decks) },
  tokyoTower: () => { const g = new THREE.Group(); for (let i = 0; i < 5; i++) { const y0 = i * .1, r0 = .11 * (1 - i / 5.4), r1 = .11 * (1 - (i + 1) / 5.4); g.add(M(new THREE.CylinderGeometry(r1, r0, .1, 4), metal(i % 2 ? '#f4f1ea' : '#e2472d', .35), [0, y0 + .05, 0])) } g.add(M(new THREE.CylinderGeometry(.002, .01, .12, 8), metal('#f4f1ea'), [0, .56, 0])); return g },
  /* commun */
  star: c => grp(M(ext(starShape(), .05, .025), gloss(c))),
  heart: c => grp(M(ext(heartShape(), .07, .03), gloss(c))),
  blob: c => grp(M(new THREE.SphereGeometry(.12, 48, 32), gloss(c))),
  ring: c => grp(M(new THREE.TorusGeometry(.14, .045, 24, 64), gloss(c))),
  squiggle: c => { const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push(V((t - .5) * .7, Math.sin(t * Math.PI * 3) * .07, Math.cos(t * Math.PI * 3) * .03)) } return grp(M(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 120, .028, 12), gloss(c))) },
  pill: c => grp(M(new THREE.CapsuleGeometry(.06, .16, 12, 24), gloss(c), [0, 0, 0], [0, 0, .9])),
  cone: c => grp(M(new THREE.ConeGeometry(.1, .2, 48), gloss(c)))
}

/* ---------- thèmes ---------- */
const THEMES = {
  musique: { pal: ['#ff6f91', '#ffc85a', '#7fd3ff', '#b69cff', '#ff9e6b', '#6fe0b5'], kinds: ['sax', 'note', 'notes', 'vinyl', 'martini', 'coffee', 'cassette', 'headphones', 'mic', 'keys', 'lantern', 'note', 'vinyl', 'star', 'squiggle', 'ring', 'blob', 'notes', 'pill', 'heart', 'note', 'squiggle'] },
  films: { pal: ['#ff4f6d', '#ffd166', '#ff8fb1', '#9b7bff', '#ffb347', '#5fd4c4'], kinds: ['popcorn', 'clapper', 'reel', 'ticket', 'glasses', 'filmstrip', 'camera', 'star', 'heart', 'popcorn', 'ticket', 'reel', 'squiggle', 'ring', 'blob', 'star', 'pill', 'cone', 'ticket', 'star'] },
  journal: { pal: ['#ffb3c7', '#ffd88a', '#a8d8ff', '#c9b6ff', '#9be3c4', '#ff8a6b'], kinds: ['envelope', 'stamp', 'pencil', 'ink', 'heart', 'onigiri', 'star', 'envelope', 'stamp', 'lantern', 'ring', 'pencil', 'heart', 'squiggle'] },
  monde: { pal: ['#ff8fb1', '#ffd166', '#7fd3ff', '#b69cff', '#6fe0b5', '#ff9e6b'], kinds: ['eiffel', 'tokyoTower', 'torii', 'fuji', 'planet', 'satellite', 'star', 'heart', 'envelope', 'planet', 'star', 'ring', 'blob', 'star', 'satellite', 'heart'] }
}

/* ---------- son « pop » ---------- */
let AC = null
function pop(f = 600) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 2.2, t + .08); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.12, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + .22); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + .25) } catch (e) { } }

/* ---------- univers ----------
   opts : scene, camera (caméra réelle), theme, scale,
          view { pos, look } (point de vue de référence pour placer en espace écran),
          zones [[x0,x1,y0,y1]] en coordonnées écran −1..1, depth [d0,d1]
          ou shell [r0,r1] (objets en orbite autour de l'origine) */
export function universe(o) {
  const T = THEMES[o.theme], root = new THREE.Group(); root.name = 'univers'; o.scene.add(root)
  const items = [], scale = o.scale || 1, n = o.count || T.kinds.length
  const vc = o.camera.clone(); if (o.view) { vc.position.copy(o.view.pos); vc.lookAt(o.view.look) } vc.aspect = innerWidth / innerHeight; vc.updateProjectionMatrix(); vc.updateMatrixWorld()
  const placed = []
  function spot(i) {
    for (let tries = 0; tries < 40; tries++) {
      let p
      if (o.shell) { const r = o.shell[0] + Math.random() * (o.shell[1] - o.shell[0]); p = new THREE.Vector3().randomDirection(); p.y *= .55; p.normalize().multiplyScalar(r) }
      else { const z = o.zones[i % o.zones.length], nx = z[0] + Math.random() * (z[1] - z[0]), ny = z[2] + Math.random() * (z[3] - z[2]), d = o.depth[0] + Math.random() * (o.depth[1] - o.depth[0]); const dir = V(nx, ny, .5).unproject(vc).sub(vc.position).normalize(); p = vc.position.clone().add(dir.multiplyScalar(d)) }
      if (placed.every(q => q.distanceTo(p) > (o.gap || .55) * scale)) { placed.push(p); return p }
    }
    const p = placed[placed.length - 1] || V(0, 0, 0); return p.clone().add(V(Math.random() - .5, Math.random() - .5, 0))
  }
  for (let i = 0; i < n; i++) {
    const kind = T.kinds[i % T.kinds.length], col = T.pal[(i * 7 + 3) % T.pal.length]
    const g = B[kind](col); g.traverse(m => { if (m.isMesh) { m.castShadow = false; m.receiveShadow = false; if (o.emissive) [].concat(m.material).forEach(mt => { if (mt.emissive && mt.emissiveIntensity <= 1 && mt.emissive.getHex() === 0) { mt.emissive.copy(mt.color); mt.emissiveIntensity = o.emissive } }) } })
    const s = scale * (.75 + Math.random() * .5); const holder = new THREE.Group(); holder.add(g); root.add(holder)
    const base = spot(i); holder.position.copy(base); g.rotation.set(Math.random() * .8 - .4, Math.random() * 6.28, Math.random() * .8 - .4)
    holder.scale.setScalar(0.0001)
    const it = { holder, g, kind, base, s, off: V(0, 0, 0), vel: V(0, 0, 0), spin: V((Math.random() - .5) * .3, (Math.random() - .5) * .5, (Math.random() - .5) * .2), sv: V(0, 0, 0), ph: Math.random() * 6.28, amp: .05 + Math.random() * .08, r: .32 * s, orbit: (Math.random() < .5 ? -1 : 1) * (.02 + Math.random() * .04), hover: false }
    items.push(it)
  }
  /* entrée : chaque objet surgit avec un rebond, en cascade */
  function intro(delay = 0) { items.forEach((it, i) => G.to(it.holder.scale, { x: it.s, y: it.s, z: it.s, duration: 1.4, delay: delay + i * .06, ease: 'elastic.out(1, .45)' })) }
  /* souris */
  const mouse = { x: -9999, y: -9999, on: false }, tmp = new THREE.Vector3(), right = new THREE.Vector3(), up = new THREE.Vector3()
  addEventListener('pointermove', e => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true }, { passive: true })
  addEventListener('pointerleave', () => { mouse.on = false })
  function screenOf(it) { it.holder.getWorldPosition(tmp); const d = tmp.distanceTo(o.camera.position); tmp.project(o.camera); const px = o.camera.isPerspectiveCamera ? innerHeight / (2 * Math.tan(o.camera.fov * Math.PI / 360)) : 1; return { x: (tmp.x + 1) / 2 * innerWidth, y: (1 - tmp.y) / 2 * innerHeight, rad: it.r / d * px, front: tmp.z < 1 } }
  function hit(x, y) { let best = null, bd = 1e9; for (const it of items) { if (!it.holder.visible) continue; const s = screenOf(it); const dd = Math.hypot(s.x - x, s.y - y); if (s.front && dd < Math.max(26, s.rad * 1.1) && dd < bd) { bd = dd; best = it } } return best }
  addEventListener('pointerdown', e => {
    if (e.target.closest && e.target.closest('button,a,input,textarea,select,label,.panel,.glass,form,[role=dialog]')) return
    const it = hit(e.clientX, e.clientY); if (!it) return
    pop(420 + Math.random() * 500); it.sv.y += 14 * (Math.random() < .5 ? -1 : 1); it.sv.x += 6
    G.fromTo(it.g.scale, { x: 1.35, y: .7, z: 1.35 }, { x: 1, y: 1, z: 1, duration: 1.1, ease: 'elastic.out(1.2, .3)' })
    it.vel.y += .9 * scale
    if (it.g.userData.hinge) G.fromTo(it.g.userData.hinge.rotation, { z: .5 }, { z: 0, duration: .25, ease: 'power3.in', yoyo: true, repeat: 1 })
  })
  /* boucle */
  function update(dt, t) {
    o.camera.matrixWorld.decompose(tmp, new THREE.Quaternion(), new THREE.Vector3()); right.setFromMatrixColumn(o.camera.matrixWorld, 0); up.setFromMatrixColumn(o.camera.matrixWorld, 1)
    for (const it of items) {
      const h = it.holder
      if (o.shell) it.base.applyAxisAngle(V(0, 1, 0), it.orbit * dt)
      /* survol : l'objet s'écarte du curseur et tourne sur lui-même */
      if (mouse.on) { const s = screenOf(it); const dx = s.x - mouse.x, dy = s.y - mouse.y, dd = Math.hypot(dx, dy), R0 = Math.max(70, s.rad * 2.2); if (s.front && dd < R0) { const f = (1 - dd / R0) * 2.4 * scale; it.vel.addScaledVector(right, dx / (dd || 1) * f * dt * 6); it.vel.addScaledVector(up, -dy / (dd || 1) * f * dt * 6); it.sv.y += (1 - dd / R0) * dt * 30; if (!it.hover) { it.hover = true; G.to(it.g.scale, { x: 1.18, y: 1.18, z: 1.18, duration: .5, ease: 'back.out(3)' }) } } else if (it.hover) { it.hover = false; G.to(it.g.scale, { x: 1, y: 1, z: 1, duration: .6, ease: 'power2.out' }) } }
      /* ressort qui ramène l'objet à sa place */
      it.vel.addScaledVector(it.off, -7 * dt); it.vel.multiplyScalar(Math.pow(.04, dt)); it.off.addScaledVector(it.vel, dt)
      h.position.copy(it.base).add(it.off); h.position.y += Math.sin(t * .9 + it.ph) * it.amp * scale; h.position.x += Math.cos(t * .6 + it.ph) * it.amp * .5 * scale
      it.sv.multiplyScalar(Math.pow(.25, dt))
      it.g.rotation.x += (it.spin.x * .4 + it.sv.x) * dt; it.g.rotation.y += (it.spin.y + it.sv.y) * dt; it.g.rotation.z = Math.sin(t * .7 + it.ph) * .25
      if (it.kind === 'vinyl' || it.kind === 'reel') it.g.rotation.y += dt * 1.2
    }
  }
  return { root, items, update, intro }
}

/* ---------- pluie de pétales (sakura) ---------- */
export function petals(scene, { n = 140, box = [[-6, 6], [0, 6], [-6, 3]], color = '#ffc2d4', size = .05 } = {}) {
  const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(size, size * .6, size * .9, size * 1.6, 0, size * 2); s.bezierCurveTo(-size * .9, size * 1.6, -size, size * .6, 0, 0)
  const geo = new THREE.ShapeGeometry(s, 8), mat = new THREE.MeshStandardMaterial({ color, roughness: .6, side: THREE.DoubleSide, emissive: color, emissiveIntensity: .15 })
  const mesh = new THREE.InstancedMesh(geo, mat, n); scene.add(mesh)
  const P = Array.from({ length: n }, () => ({ p: V(box[0][0] + Math.random() * (box[0][1] - box[0][0]), box[1][0] + Math.random() * (box[1][1] - box[1][0]), box[2][0] + Math.random() * (box[2][1] - box[2][0])), r: V(Math.random() * 6, Math.random() * 6, Math.random() * 6), w: V(Math.random() * 2, Math.random() * 2, Math.random() * 2), sp: .15 + Math.random() * .25, ph: Math.random() * 6 }))
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), one = V(1, 1, 1)
  return function update(dt, t) {
    P.forEach((a, i) => { a.p.y -= a.sp * dt; a.p.x += Math.sin(t * .8 + a.ph) * .12 * dt + .05 * dt; if (a.p.y < box[1][0]) { a.p.y = box[1][1]; a.p.x = box[0][0] + Math.random() * (box[0][1] - box[0][0]) } a.r.addScaledVector(a.w, dt); q.setFromEuler(e.set(a.r.x, a.r.y, a.r.z)); m4.compose(a.p, q, one); mesh.setMatrixAt(i, m4) })
    mesh.instanceMatrix.needsUpdate = true
  }
}
