// Avion en papier en 3D : vraies pliures, papier légèrement texturé, ombre douce. Le nez pointe vers +z.
import * as THREE from 'three'

function paperTex() {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d')
  g.fillStyle = '#fbf7ee'; g.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * .05})`; g.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 1) }
  g.strokeStyle = 'rgba(31,45,99,.10)'; for (let y = 18; y < 256; y += 18) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y); g.stroke() }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t
}
let shared = null
export function paperPlane({ color = '#fbf7ee', accent = '#c63d2f', scale = 1 } = {}) {
  // points (nose at z = 1, tail at z = -1)
  const N = [0, 0, 1], TT = [0, .03, -1], K = [0, -.26, -1], KN = [0, -.04, .55]
  const WL = [-.72, .1, -1.02], WR = [.72, .1, -1.02], FL = [-.18, .045, -1], FR = [.18, .045, -1]
  const tri = [
    // wings (top)
    N, FL, WL, N, WR, FR,
    // inner folds near the body
    N, TT, FL, N, FR, TT,
    // keel (two sides)
    N, K, TT, N, TT, K, KN, K, N
  ].flat()
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(tri, 3))
  const uv = []; for (let i = 0; i < tri.length / 3; i++) { uv.push(tri[i * 3] * .5 + .5, tri[i * 3 + 2] * .5 + .5) } geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  geo.computeVertexNormals()
  shared = shared || paperTex()
  const m = new THREE.MeshStandardMaterial({ color, map: shared, roughness: .9, metalness: 0, side: THREE.DoubleSide, flatShading: true, emissive: '#3a352e' })
  const mesh = new THREE.Mesh(geo, m); mesh.castShadow = true; mesh.receiveShadow = true
  const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo, 1), new THREE.LineBasicMaterial({ color: '#8a8070', transparent: true, opacity: .35 }))
  const stripe = new THREE.Mesh(new THREE.PlaneGeometry(.06, .5), new THREE.MeshBasicMaterial({ color: accent, side: THREE.DoubleSide, transparent: true, opacity: .9 }))
  stripe.position.set(-.33, .075, -.62); stripe.rotation.set(-Math.PI / 2 + .07, 0, .55); stripe.visible = !!accent
  const g = new THREE.Group(); g.add(mesh, edges, stripe); g.scale.setScalar(scale)
  return g
}
/* a soft dotted trail behind a moving object */
export function trail(n = 40, color = '#ffffff') {
  const pos = new Float32Array(n * 3), geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size: .006, transparent: true, opacity: .8, depthWrite: false, sizeAttenuation: true }))
  const hist = []
  pts.userData.push = v => { hist.unshift(v.clone()); if (hist.length > n * 3) hist.pop(); for (let i = 0; i < n; i++) { const h = hist[Math.min(hist.length - 1, i * 3)]; pos[i * 3] = h.x; pos[i * 3 + 1] = h.y; pos[i * 3 + 2] = h.z } geo.attributes.position.needsUpdate = true; geo.computeBoundingSphere() }
  return pts
}
