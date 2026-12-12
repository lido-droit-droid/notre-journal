// La maison japonaise : poutres sombres, grandes fenêtres quadrillées en bois, shoji en papier, lanternes en papier, lumière de fin d'après-midi au sol.
import * as T from 'three'
import { std, box, put, grp, tex, rep, bois } from './kit.js?v=1797068786'

export const BOIS_SOMBRE = '#4a2a18', BOIS_CHAUD = '#7a4526'
const boisS = () => std('#fff', { map: rep(bois('#5a3420', '#3e2214', 8), 1, 2), roughness: .6 })

// des poutres sombres au plafond, et le plafond en bois
export function poutres(p, x0, x1, z0, z1, h, n = 5) { const m = boisS(), w = x1 - x0, d = z1 - z0
  box(p, w, .06, d, std('#fff', { map: rep(bois('#6a3e22', '#52301a', 18), 4, 3), roughness: .7 }), (x0 + x1) / 2, h + .03, (z0 + z1) / 2).userData.sansOmbre = 1
  for (let i = 0; i < n; i++) box(p, w, .26, .2, m, (x0 + x1) / 2, h - .13, z0 + (i + .5) * d / n)
  box(p, .22, .3, d, m, (x0 + x1) / 2, h - .3, (z0 + z1) / 2) }

// une grande fenêtre quadrillée : bois sombre, vitres claires qui laissent voir le jardin, et un shoji en papier en bas
export function fenetreJa(p, x, y, z, ry, w, h, cols = 6, rows = 6, { shoji = 0, vert = true } = {}) { const g = grp(p, x, y, z, ry), m = boisS()
  const ext = tex(256, 256, (c, W, H) => { const gr = c.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#f4ecd8'); gr.addColorStop(.5, vert ? '#9ab07a' : '#e8e0d0'); gr.addColorStop(1, vert ? '#4a6a3a' : '#d8d0c0'); c.fillStyle = gr; c.fillRect(0, 0, W, H)
    if (vert) for (let i = 0; i < 260; i++) { c.fillStyle = ['#3e5e30', '#5a7a44', '#2e4a26', '#7a9a5a'][i % 4]; c.beginPath(); c.arc(Math.random() * W, H * .35 + Math.random() * H * .65, 6 + Math.random() * 14, 0, 7); c.fill() } })
  const vitre = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: ext, toneMapped: false })); vitre.position.z = -.02; g.add(vitre)
  for (let i = 0; i <= cols; i++) box(g, .045, h, .07, m, -w / 2 + i * w / cols, 0, 0)
  for (let j = 0; j <= rows; j++) box(g, w, .045, .07, m, 0, -h / 2 + j * h / rows, 0)
  box(g, w + .16, .14, .12, m, 0, h / 2 + .07, 0); box(g, w + .16, .1, .14, m, 0, -h / 2 - .05, 0)
  if (shoji) { const sh = shojiPanneau(g, w * shoji, Math.min(2.1, h), 4, 6); sh.position.set(-w / 2 + w * shoji / 2, -h / 2 + Math.min(2.1, h) / 2, .06) }
  return g }

// un panneau shoji : une trame de bois et du papier washi qui laisse passer la lumière
export function shojiPanneau(p, w, h, cols = 3, rows = 6) { const g = grp(p), m = std('#8a5a34', { roughness: .6 })
  const papier = tex(128, 256, (c, W, H) => { c.fillStyle = '#f6efdf'; c.fillRect(0, 0, W, H); for (let i = 0; i < 600; i++) { c.fillStyle = `rgba(200,180,140,${Math.random() * .08})`; c.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 3, 1) } })
  const pa = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: papier, emissive: '#ffe8c0', emissiveIntensity: .55, roughness: .9, side: T.DoubleSide })); g.add(pa)
  for (let i = 0; i <= cols; i++) box(g, i % cols ? .02 : .05, h, .035, m, -w / 2 + i * w / cols, 0, .01)
  for (let j = 0; j <= rows; j++) box(g, w, j % rows ? .02 : .05, .035, m, 0, -h / 2 + j * h / rows, .01)
  return g }

// une lanterne en papier (comme une Akari), avec son fil et sa lumière
export function lanterne(p, x, y, z, r = .32, forme = 'boule', plafond = null, i = 1.6) { const g = grp(p, x, y, z)
  const washi = tex(128, 128, (c, W, H) => { c.fillStyle = '#fff4dc'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(160,130,90,.35)'; c.lineWidth = 1.5; for (let k = 6; k < H; k += 8) { c.beginPath(); c.moveTo(0, k); c.lineTo(W, k); c.stroke() } })
  const geo = new T.SphereGeometry(r, 32, 20); if (forme === 'ovale') geo.scale(1.35, .75, 1.35)
  const l = new T.Mesh(geo, new T.MeshStandardMaterial({ map: washi, emissive: '#ffd9a0', emissiveMap: washi, emissiveIntensity: 1.1, roughness: 1, toneMapped: false })); g.add(l)
  if (plafond != null) { const f = put(g, new T.CylinderGeometry(.004, .004, plafond - y, 4), std('#222'), 0, (plafond - y) / 2 + r * .7, 0) }
  const li = new T.PointLight('#ffcf90', i, 7, 1.6); g.add(li); return g }

// les carrés de soleil au sol, comme la lumière qui passe à travers la fenêtre quadrillée
export function soleilAuSol(p, x, z, w, d, cols, rows, ry = 0, skew = .35) {
  const t = tex(256, 256, (c, W, H) => { c.clearRect(0, 0, W, H); const gw = W / cols, gh = H / rows; for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) { const gr = c.createLinearGradient(0, j * gh, 0, (j + 1) * gh); gr.addColorStop(0, 'rgba(255,214,150,.55)'); gr.addColorStop(1, 'rgba(255,200,130,.35)'); c.fillStyle = gr; c.fillRect(i * gw + 3, j * gh + 3, gw - 6, gh - 6) } })
  const m = new T.Mesh(new T.PlaneGeometry(w, d), new T.MeshBasicMaterial({ map: t, transparent: true, blending: T.AdditiveBlending, depthWrite: false, toneMapped: false }))
  m.geometry.applyMatrix4(new T.Matrix4().makeShear(0, 0, skew, 0, 0, 0)); m.rotation.set(-Math.PI / 2, 0, ry); m.position.set(x, .012, z); p.add(m); return m }

// un tapis aux ondes, comme un jardin zen ratissé
export function tapisZen(p, x, z, w, d, c1 = '#c9a86a', c2 = '#eadcbc') { const t = tex(512, 384, (c, W, H) => { c.fillStyle = c1; c.fillRect(0, 0, W, H); c.strokeStyle = c2; c.lineWidth = 3
    for (const [cx, cy, n] of [[W * .25, H * .7, 7], [W * .8, H * .3, 6]]) for (let k = 1; k <= n; k++) { c.beginPath(); c.arc(cx, cy, k * 18, 0, 7); c.stroke() }
    for (let k = 0; k < 6; k++) { c.beginPath(); for (let i = 0; i <= W; i += 8) c.lineTo(i, H * .5 + k * 14 + Math.sin(i / 50) * 18); c.stroke() } })
  const m = box(p, w, .02, d, std('#fff', { map: t, roughness: 1 }), x, .011, z); return m }

// une table basse noire en bois brut, avec des zabuton
export function tableBasseNoire(p, x, z, ry = 0) { const g = grp(p, x, 0, z, ry), m = std('#1c1816', { roughness: .55 })
  box(g, 1.8, .08, .8, m, 0, .34, 0); for (const [a, b] of [[-.75, 0], [.75, 0]]) box(g, .12, .3, .6, m, a, .15, b)
  for (const [a, b] of [[-.5, -.75], [.5, -.75], [-.5, .75], [.5, .75]]) { box(g, .55, .05, .55, std('#151312'), a, .025, b); const c = box(g, .5, .08, .5, std('#2a2828', { roughness: 1 }), a, .09, b) }
  const th = put(g, new T.SphereGeometry(.09, 16, 12), std('#2a2a2a', { metalness: .4, roughness: .5 }), -.4, .5, 0); th.scale.y = .8
  const assiette = put(g, new T.CylinderGeometry(.11, .11, .01, 24), std('#d8281e'), .45, .385, .1); put(g, new T.CylinderGeometry(.03, .025, .05, 12), std('#1a1a1a'), .45, .415, .1)
  return g }

// un fauteuil des années soixante, bois et tissu vert sombre
export function fauteuilVintage(p, x, z, ry = 0, tissu = '#3a4030') { const g = grp(p, x, 0, z, ry), bw = std('#7a4526', { roughness: .5 }), t = std(tissu, { roughness: 1 })
  box(g, .62, .12, .6, t, 0, .4, 0); const d = box(g, .62, .55, .1, t, 0, .72, -.28); d.rotation.x = -.25
  for (const s of [-1, 1]) { const a = box(g, .05, .05, .7, bw, s * .34, .58, 0); for (const zz of [-.25, .25]) { const pi = box(g, .05, .55, .05, bw, s * .34, .28, zz); pi.rotation.x = zz > 0 ? .25 : -.25 } }
  return g }

// un futon blanc posé sur le tatami
export function futon(p, x, z, ry = 0) { const g = grp(p, x, 0, z, ry), b = std('#f4f2ee', { roughness: 1 })
  box(g, 1.1, .1, 2.05, b, 0, .05, 0); const c = box(g, 1.12, .14, 1.3, b, 0, .16, .3); c.rotation.z = .02
  for (const [a, r] of [[-.22, .2], [.22, -.15]]) { const o = put(g, new T.SphereGeometry(.22, 16, 10), b, a, .2, -.72); o.scale.set(1.3, .45, .8); o.rotation.y = r }
  return g }
