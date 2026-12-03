// Identité animée du site : générique en 3D (kanji en papier qui s'assemble), transitions 3D entre les pages,
// avions en papier qui passent, titres qui se lèvent lettre par lettre.
import * as THREE from 'three'
import { paperPlane, trail } from './plane3d.js'

const G = window.gsap
const page = document.body.dataset.page || 'monde'
const KANJI = { monde: '地球', journal: '手紙', carnet: '手帳', musique: '音楽', films: '映画' }
const KANJI_OF = { 'index.html': '年', 'terre.html': '地球', 'journal.html': '手紙', 'carnet.html': '手帳', 'musique.html': '音楽', 'films.html': '映画', 'salle.html': '映画' }
const LABEL = { '地球': 'la planète', '手紙': 'le journal', '手帳': 'le carnet', '音楽': 'la musique', '映画': 'les films' }
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches

/* ---------- overlay renderer ---------- */
const cv = document.createElement('canvas'); cv.className = 'm3d'; cv.setAttribute('aria-hidden', 'true')
const css = document.createElement('style'); css.textContent = `
.m3d{position:fixed;inset:0;width:100%;height:100%;z-index:2147483641;pointer-events:none}
.m3d-cap{position:fixed;left:0;right:0;bottom:12vh;z-index:2147483642;text-align:center;color:#f4ede3;font:500 10px 'Zen Kaku Gothic New',sans-serif;letter-spacing:.42em;text-transform:uppercase;pointer-events:none;opacity:0}
.kin{display:inline;perspective:600px}.kin .kw{display:inline-block;white-space:nowrap;perspective:600px}.kin .kw>span{display:inline-block;transform-origin:50% 100% -20px;backface-visibility:hidden;will-change:transform}
.nj-veil{display:none!important}`
document.head.appendChild(css); document.body.appendChild(cv)
const cap = document.createElement('div'); cap.className = 'm3d-cap'; document.body.appendChild(cap)
let R
try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }) } catch (e) { cv.remove(); cap.remove(); throw e }
R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5)); R.outputColorSpace = THREE.SRGBColorSpace; R.setClearColor(0x000000, 0)
const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .1, 100); cam.position.set(0, 0, 10)
S.add(new THREE.HemisphereLight('#fff4e0', '#3a3050', 1.1)); const key = new THREE.DirectionalLight('#ffe8c8', 1.6); key.position.set(3, 4, 6); S.add(key)

/* dark backdrop for the transition */
const bd = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.MeshBasicMaterial({ color: '#15100d', transparent: true, opacity: 0, depthWrite: false })); bd.position.z = -2; S.add(bd)

/* kanji made of paper flakes */
const N = 1400
function sampleKanji(txt) {
  const c = document.createElement('canvas'), W = 360, H = 200; c.width = W; c.height = H; const g = c.getContext('2d')
  g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `400 ${txt.length > 1 ? 150 : 180}px "Zen Old Mincho", serif`; g.fillText(txt, W / 2, H / 2 + 6)
  const d = g.getImageData(0, 0, W, H).data, pts = []
  for (let y = 0; y < H; y += 2) for (let x = 0; x < W; x += 2) if (d[(y * W + x) * 4 + 3] > 120) pts.push([(x - W / 2) / 40, -(y - H / 2) / 40])
  const out = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const p = pts.length ? pts[(Math.random() * pts.length) | 0] : [0, 0]; out[i * 3] = p[0] + (Math.random() - .5) * .03; out[i * 3 + 1] = p[1] + (Math.random() - .5) * .03; out[i * 3 + 2] = (Math.random() - .5) * .15 } return out
}
const geo = new THREE.BufferGeometry()
const start = new Float32Array(N * 3), rnd = new Float32Array(N * 4)
for (let i = 0; i < N; i++) { const a = Math.random() * Math.PI * 2, r = 9 + Math.random() * 8; start[i * 3] = Math.cos(a) * r; start[i * 3 + 1] = Math.sin(a) * r * .6; start[i * 3 + 2] = (Math.random() - .5) * 8; rnd[i * 4] = Math.random(); rnd[i * 4 + 1] = Math.random(); rnd[i * 4 + 2] = Math.random(); rnd[i * 4 + 3] = Math.random() }
geo.setAttribute('position', new THREE.BufferAttribute(start, 3)); geo.setAttribute('aStart', new THREE.BufferAttribute(start.slice(), 3)); geo.setAttribute('aTarget', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); geo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 4))
const flakeM = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false,
  uniforms: { uP: { value: 0 }, uOut: { value: 0 }, uT: { value: 0 }, uPx: { value: R.getPixelRatio() } },
  vertexShader: `attribute vec3 aStart; attribute vec3 aTarget; attribute vec4 aRnd; uniform float uP, uOut, uT, uPx; varying float vR; varying float vA;
    float ease(float t){ return t<.5 ? 4.*t*t*t : 1.-pow(-2.*t+2.,3.)/2.; }
    void main(){
      float d = aRnd.x * .45; float p = ease(clamp((uP - d) / (1. - .45), 0., 1.));
      vec3 curl = vec3(sin(aRnd.y*12.+uT*.8), cos(aRnd.z*12.+uT*.7), sin(aRnd.w*9.+uT)) * (1.-p) * .9;
      vec3 pos = mix(aStart, aTarget, p) + curl;
      vec3 dir = normalize(aTarget + vec3(aRnd.y-.5, aRnd.z-.5, aRnd.w) * 2.);
      pos += dir * uOut * (6. + aRnd.y * 10.) + vec3(0., -uOut * uOut * 4. * aRnd.z, uOut * 6. * aRnd.w);
      vec4 mv = modelViewMatrix * vec4(pos, 1.); gl_Position = projectionMatrix * mv;
      gl_PointSize = (2.2 + aRnd.w * 2.6) * uPx * (10. / -mv.z) * (1. + (1.-p) * 1.2);
      vR = aRnd.y; vA = (1. - uOut) * smoothstep(0., .15, uP);
    }`,
  fragmentShader: `varying float vR; varying float vA;
    void main(){ vec2 c = gl_PointCoord - .5; float a = vR * 6.283; vec2 q = mat2(cos(a),-sin(a),sin(a),cos(a)) * c; if (abs(q.x) > .32 || abs(q.y) > .44) discard;
      vec3 col = vR > .86 ? vec3(.78,.24,.18) : mix(vec3(.96,.93,.87), vec3(1.), q.y + .5) * (.85 + .15 * step(0., q.x));
      gl_FragColor = vec4(col, vA); }`
})
const flakes = new THREE.Points(geo, flakeM); flakes.frustumCulled = false; flakes.visible = false; S.add(flakes)
function setKanji(txt) { geo.attributes.aTarget.array.set(sampleKanji(txt)); geo.attributes.aTarget.needsUpdate = true }

/* ---------- paper planes passing by ---------- */
const fliers = []
function launch() {
  if (document.hidden || busy) return
  const pl = paperPlane({ scale: .38 }), tr = trail(30, '#f4ede3'); tr.material.size = .05; tr.material.opacity = .55; S.add(pl, tr)
  const fromL = Math.random() < .5, y0 = (Math.random() - .5) * 4, z = -1 - Math.random() * 3
  const curve = new THREE.CubicBezierCurve3(new THREE.Vector3(fromL ? -12 : 12, y0 - 1.5, z), new THREE.Vector3(fromL ? -3 : 3, y0 + 2.5, z + 1), new THREE.Vector3(fromL ? 3 : -3, y0 - 1, z + 1.5), new THREE.Vector3(fromL ? 12 : -12, y0 + 2, z))
  const o = { t: 0 }, m = new THREE.Matrix4(), up = new THREE.Vector3(0, 1, 0)
  fliers.push({ pl, tr })
  G.to(o, { t: 1, duration: 7 + Math.random() * 3, ease: 'none', onUpdate: () => { const p = curve.getPoint(o.t), q = curve.getPoint(Math.min(1, o.t + .01)); pl.position.copy(p); m.lookAt(q, p, up); pl.quaternion.setFromRotationMatrix(m); pl.rotateZ(Math.sin(o.t * 9) * .35); tr.userData.push(p) }, onComplete: () => { S.remove(pl, tr); fliers.splice(fliers.findIndex(f => f.pl === pl), 1) } })
}
// (les avions qui traversaient l'écran toutes les 14 s sont retirés : trop coûteux)

/* ---------- loop ---------- */
let busy = false
function size() { R.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); flakeM.uniforms.uPx.value = R.getPixelRatio() }
addEventListener('resize', size); size()
const clock = new THREE.Clock()
;let looping = false, cleared = false
function frame() { const t = clock.getElapsedTime(); flakeM.uniforms.uT.value = t; if (busy || fliers.length) { cleared = false; cam.position.x = Math.sin(t * .3) * .2; cam.lookAt(0, 0, 0); R.render(S, cam); requestAnimationFrame(frame) } else { if (!cleared) { R.clear(); cleared = true } looping = false } }
function wake() { if (!looping) { looping = true; requestAnimationFrame(frame) } }
setInterval(() => { if (busy || fliers.length) wake() }, 200)

/* ---------- générique d'entrée : le kanji de la page s'assemble puis s'envole ---------- */
const seen = sessionStorage.getItem('m3d-in')
async function intro() {
  await Promise.race([document.fonts.load('400 150px "Zen Old Mincho"'), new Promise(r => setTimeout(r, 1500))])
  setKanji(KANJI[page] || '・'); busy = true; wake(); flakes.visible = true; bd.material.opacity = 1
  const fromTransition = seen === 'go'; sessionStorage.setItem('m3d-in', '1')
  flakeM.uniforms.uP.value = fromTransition ? 1 : 0; flakeM.uniforms.uOut.value = 0
  cap.textContent = LABEL[KANJI[page]] || ''; G.to(cap, { opacity: .8, duration: .6, delay: fromTransition ? 0 : .8 })
  const tl = G.timeline({ onComplete: () => { busy = false; flakes.visible = false } })
  if (!fromTransition) tl.to(flakeM.uniforms.uP, { value: 1, duration: 1.8, ease: 'power2.out' })
  tl.to(cap, { opacity: 0, duration: .4 }, '+=.2').to(flakeM.uniforms.uOut, { value: 1, duration: 1.4, ease: 'power2.in' }, '<').to(bd.material, { opacity: 0, duration: .9, ease: 'power2.inOut' }, '<+.25')
}
if (!reduce && seen !== '1') intro()

/* ---------- transition 3D vers une autre page ---------- */
let leaving = false
export function leave(href) {
  if (leaving) return; leaving = true
  const go = () => { sessionStorage.setItem('m3d-in', 'go'); location.href = href }
  setTimeout(go, 2600)
  const k = KANJI_OF[href.split(/[?#]/)[0]] || '・'; setKanji(k); busy = true; wake(); flakes.visible = true
  flakeM.uniforms.uP.value = 0; flakeM.uniforms.uOut.value = 0; cap.textContent = LABEL[k] || ''
  G.timeline().to(bd.material, { opacity: 1, duration: .7, ease: 'power2.inOut' }).to(flakeM.uniforms.uP, { value: 1, duration: 1.2, ease: 'power3.out' }, '<').to(cap, { opacity: .8, duration: .4 }, '-=.5')
    .add(go, '+=.15')
}
window.njLeave = leave

/* ---------- titres qui se lèvent lettre par lettre ---------- */
function kinetic(el) {
  if (!el || reduce) return; const txt = el.textContent; if (!txt.trim()) return
  el.textContent = ''; const w = document.createElement('span'); w.className = 'kin'; const letters = []
  txt.split(/(\s+)/).forEach(part => { if (!part) return; if (/^\s+$/.test(part)) { w.appendChild(document.createTextNode(' ')); return } const word = document.createElement('span'); word.className = 'kw'; for (const ch of part) { const s = document.createElement('span'); s.textContent = ch; word.appendChild(s); letters.push(s) } w.appendChild(word) })
  el.appendChild(w)
  G.fromTo(letters, { rotateX: -100, y: '.4em', opacity: 0 }, { rotateX: 0, y: 0, opacity: 1, duration: 1, stagger: .028, ease: 'back.out(1.7)' })
}
window.njKinetic = kinetic
// les titres sont animés lettre par lettre par motion.js (un seul système pour éviter les doublons)
