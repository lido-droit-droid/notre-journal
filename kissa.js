// La pièce musique devient un jazz kissa (ジャズ喫茶) de Tokyo, la nuit :
// comptoir en noyer, murs de vinyles, grandes enceintes à pavillon, ampli à lampes, suspensions ambrées,
// siphon à café, tasse fumante, verre de whisky, lampe de banquier, carte du café, poussière dans la lumière.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { NANA, preview } from './nana.js'
// notre playlist « Nana » rangée en premier dans les bacs, avec ses vraies pochettes : [album, artiste, année, pochette, id, titre]
const NANA_A = NANA.map(n => [n.album, n.artist, n.year, n.art, n.id, n.title])

const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t }
const noise = (g, w, h, a) => { const d = g.getImageData(0, 0, w, h), p = d.data; for (let i = 0; i < p.length; i += 4) { const n = (Math.random() - .5) * a * 255; p[i] += n; p[i + 1] += n; p[i + 2] += n } g.putImageData(d, 0, 0) }
// kissa de l'espace : tous les bois deviennent une laque presque noire aux reflets violets
const LAQUE = ['#1c1328', '#0a0612', '#3a2a58']
const wood = (base, dark, light, w = 1024, h = 512, lines = 240) => (([base, dark, light] = LAQUE), tex(w, h, (g) => { g.fillStyle = base; g.fillRect(0, 0, w, h); for (let i = 0; i < lines; i++) { const y = Math.random() * h; g.strokeStyle = Math.random() < .5 ? dark : light; g.globalAlpha = .08 + Math.random() * .18; g.lineWidth = .6 + Math.random() * 2.2; g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= w; x += 32) g.lineTo(x, y + Math.sin(x * .01 + i) * 5 + Math.sin(x * .003 + i * .3) * 12); g.stroke() } g.globalAlpha = 1; noise(g, w, h, .06) }))
const M = (geo, mat, x, y, z, parent) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m }


// vrais albums de jazz rangés dans les étagères : titre, artiste, année. Les pochettes sont dessinées ici, ce ne sont pas des copies.
export const ALBUMS = [
  ['A Love Supreme', 'John Coltrane', 1965], ['Blue Train', 'John Coltrane', 1958], ['Giant Steps', 'John Coltrane', 1960], ['Ballads', 'John Coltrane Quartet', 1963],
  ['John Coltrane and Johnny Hartman', 'John Coltrane, Johnny Hartman', 1963], ['My Favorite Things', 'John Coltrane', 1961], ['Kind of Blue', 'Miles Davis', 1959],
  ['Ascenseur pour l’échafaud', 'Miles Davis', 1958], ['’Round About Midnight', 'Miles Davis', 1957], ['Sketches of Spain', 'Miles Davis', 1960], ['Time Out', 'The Dave Brubeck Quartet', 1959],
  ['Moanin’', 'Art Blakey & The Jazz Messengers', 1958], ['Somethin’ Else', 'Cannonball Adderley', 1958], ['Saxophone Colossus', 'Sonny Rollins', 1956], ['Mingus Ah Um', 'Charles Mingus', 1959],
  ['Maiden Voyage', 'Herbie Hancock', 1965], ['Speak No Evil', 'Wayne Shorter', 1966], ['Waltz for Debby', 'Bill Evans Trio', 1962], ['Portrait in Jazz', 'Bill Evans Trio', 1960],
  ['Undercurrent', 'Bill Evans & Jim Hall', 1962], ['Ella and Louis', 'Ella Fitzgerald & Louis Armstrong', 1956], ['Lady in Satin', 'Billie Holiday', 1958], ['Cool Struttin’', 'Sonny Clark', 1958],
  ['Midnight Blue', 'Kenny Burrell', 1963], ['Song for My Father', 'Horace Silver', 1965], ['Go', 'Dexter Gordon', 1962], ['The Sidewinder', 'Lee Morgan', 1964], ['Brilliant Corners', 'Thelonious Monk', 1957],
  ['Night Train', 'Oscar Peterson Trio', 1963], ['Getz/Gilberto', 'Stan Getz & João Gilberto', 1964], ['Chet Baker Sings', 'Chet Baker', 1954], ['Clifford Brown & Max Roach', 'Clifford Brown & Max Roach', 1954],
  ['Scenery', 'Ryo Fukui', 1976], ['Midnight Sugar', 'Tsuyoshi Yamamoto Trio', 1974], ['Sarah Vaughan', 'Sarah Vaughan', 1955], ['The Shape of Jazz to Come', 'Ornette Coleman', 1959]
]
const SLEEVE = [['#e9dfc9', '#1d1a17', '#c8362d'], ['#14233d', '#f0e6d2', '#e2b35b'], ['#2f5d62', '#f0e6d2', '#e9c46a'], ['#c9962f', '#1d1a17', '#7a2630'], ['#1a1715', '#efe6d2', '#d9541e'], ['#7a2630', '#f3e9dc', '#e2b35b'], ['#d9d1c0', '#22324f', '#a3201a'], ['#22324f', '#efe6d2', '#7fb3c8']]
const hsh = s => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h }
function sleeveArt(a) {
  if (a[3]) { const t = tex(512, 512, (g, w) => { g.fillStyle = '#1a1715'; g.fillRect(0, 0, w, w) }); const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { const g = t.image.getContext('2d'); g.drawImage(im, 0, 0, 512, 512); t.needsUpdate = true }; im.src = a[3]; return t }
  const [t, ar, y] = a, h = hsh(t + ar), [bg, fg, ac] = SLEEVE[h % SLEEVE.length], st = (h >> 3) % 4
  return tex(512, 512, (g, w) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, w); g.fillStyle = ac
    if (st === 0) { g.beginPath(); g.arc(w * .68, w * .34, w * .22, 0, 7); g.fill() } else if (st === 1) { for (let i = 0; i < 6; i++) g.fillRect(0, w * (.08 + i * .075), w * (.35 + ((h >> i) % 5) * .12), w * .04) } else if (st === 2) { g.fillRect(w * .62, 0, w * .38, w * .62) } else { g.beginPath(); g.moveTo(0, w * .62); g.lineTo(w, w * .2); g.lineTo(w, w * .34); g.lineTo(0, w * .76); g.fill() }
    g.fillStyle = fg; g.textBaseline = 'alphabetic'; let fs = 74; g.font = `700 ${fs}px 'Zen Old Mincho', serif`
    const words = t.split(' '), lines = []; let line = ''
    for (const wd of words) { const tr = line ? line + ' ' + wd : wd; if (g.measureText(tr).width > w * .84 && line) { lines.push(line); line = wd } else line = tr } lines.push(line)
    while (lines.some(l => g.measureText(l).width > w * .86) && fs > 30) { fs -= 4; g.font = `700 ${fs}px 'Zen Old Mincho', serif` }
    lines.slice(0, 4).forEach((l, i, A) => g.fillText(l, 34, w * .8 - (A.length - 1 - i) * fs * 1.02))
    g.font = "500 22px 'Zen Kaku Gothic New', sans-serif"; g.fillText(ar.toUpperCase(), 36, w * .9); g.textAlign = 'right'; g.fillText(String(y), w - 30, w * .9); noise(g, w, w, .06)
  })
}
function spineArt(a) {
  const [t, ar] = a, h = hsh(t + ar), [bg, fg] = SLEEVE[h % SLEEVE.length]
  return tex(40, 620, (g, w, H) => { g.fillStyle = bg; g.fillRect(0, 0, w, H); g.save(); g.translate(w / 2 + 7, 18); g.rotate(Math.PI / 2); g.fillStyle = fg; g.font = "600 17px 'Zen Kaku Gothic New', sans-serif"; let s = (t + '  ·  ' + ar).toUpperCase(); while (g.measureText(s).width > H - 36 && s.length > 4) s = s.slice(0, -2); g.fillText(s, 0, 0); g.restore() })
}

export function buildKissa(S, opt = {}) {
  const K = new THREE.Group(); K.name = 'kissa'; S.add(K)
  const upd = []
  // matières
  const noyer = new THREE.MeshPhysicalMaterial({ map: wood('#3b2113', '#1a0c05', '#6b4022'), roughness: .32, clearcoat: .7, clearcoatRoughness: .18 })
  const noyerMat = new THREE.MeshStandardMaterial({ map: wood('#4a2a17', '#1d0d05', '#7a4a28'), roughness: .6 })
  const laiton = new THREE.MeshStandardMaterial({ color: '#b9a8ff', emissive: '#6b4dff', emissiveIntensity: .6, metalness: 1, roughness: .2 })
  const noir = new THREE.MeshStandardMaterial({ color: '#141110', roughness: .55 })
  const alu = new THREE.MeshStandardMaterial({ color: '#c9c6c0', metalness: 1, roughness: .32 })
  const verre = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: .05, metalness: .1, transparent: true, opacity: .22, depthWrite: false })

  /* comptoir en noyer verni, avec un jonc de laiton sur le bord */
  const top = M(new RoundedBoxGeometry(10.5, .14, 3.9, 4, .03), noyer, .5, -.07, .05, K); top.material.map.repeat.set(2, 1); top.material.map.wrapS = THREE.RepeatWrapping
  M(new THREE.CylinderGeometry(.025, .025, 10.5, 16).rotateZ(Math.PI / 2), laiton, .5, -.01, 2.0, K)

  /* mur lambrissé */
  const lambris = tex(1024, 512, (g, w, h) => { g.fillStyle = '#24130b'; g.fillRect(0, 0, w, h); for (let x = 0; x < w; x += 64) { const gr = g.createLinearGradient(x, 0, x + 64, 0); gr.addColorStop(0, '#2e190e'); gr.addColorStop(.5, '#3a2112'); gr.addColorStop(1, '#1c0e07'); g.fillStyle = gr; g.fillRect(x + 2, 0, 60, h); g.fillStyle = '#0c0603'; g.fillRect(x, 0, 2, h) } noise(g, w, h, .05) })
  lambris.wrapS = THREE.RepeatWrapping; lambris.repeat.set(6, 1)
  const space = tex(2048, 768, (g, w, h) => {
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#03020a'); bg.addColorStop(.6, '#0d0726'); bg.addColorStop(1, '#2a1660'); g.fillStyle = bg; g.fillRect(0, 0, w, h)
    for (let i = 0; i < 900; i++) { g.globalAlpha = .3 + Math.random() * .7; g.fillStyle = '#fff'; const r = Math.random() ** 3 * 2.4 + .5; g.beginPath(); g.arc(Math.random() * w, Math.random() * h * .8, r, 0, 6.3); g.fill() } g.globalAlpha = 1
    const cx = w * .5, cy = h * 2.2
    for (let k = 0; k < 46; k++) { const r = h * (1.65 + k * .022); g.strokeStyle = `rgba(214,200,255,${k % 7 ? .09 : .32})`; g.lineWidth = k % 7 ? 3 : 7; g.beginPath(); g.ellipse(cx, cy, r * 1.9, r, 0, Math.PI * 1.04, Math.PI * 1.96); g.stroke() }
    const gl = g.createRadialGradient(cx, h * 1.15, 0, cx, h * 1.15, w * .5); gl.addColorStop(0, 'rgba(140,110,255,.35)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gl; g.fillRect(0, 0, w, h)
  })
  M(new THREE.PlaneGeometry(16, 6), new THREE.MeshBasicMaterial({ map: space, toneMapped: false }), .6, 2.4, -3.3, K)
  { const fm = new THREE.MeshStandardMaterial({ color: '#120a1c', roughness: .5, metalness: .4 })
    for (let x = -6.6; x <= 7.8; x += 2.4) M(new THREE.BoxGeometry(.08, 6, .1), fm, x, 2.4, -3.24, K)
    const neonV = new THREE.MeshBasicMaterial({ color: '#8a6dff', toneMapped: false })
    for (const y of [.62, 3.9]) M(new THREE.BoxGeometry(16, .025, .03), neonV, .6, y, -3.2, K)
    const vl = new THREE.PointLight('#7a5cff', 3, 7, 2); vl.position.set(.6, 1.6, -2.4); K.add(vl) }
  // comptoir arrière
  M(new RoundedBoxGeometry(10.5, .7, .9, 3, .02), noyerMat, .6, .2, -2.75, K)

  /* étagères pleines de vinyles, à gauche et à droite */
  const recGeo = new THREE.BoxGeometry(.016, .31, .31), recMat = new THREE.MeshStandardMaterial({ roughness: .75 })
  const VINT = ['#efe6d2', '#1a1715', '#c9962f', '#a8432a', '#22324f', '#5c6a3a', '#d9d1c0', '#7a2630', '#2f5d62', '#e2b35b', '#3b3b3b', '#b9784a']
  const picks = [], albumQ = NANA_A.slice().sort(() => Math.random() - .5).concat(ALBUMS.slice().sort(() => Math.random() - .5))
  const edgeM = new THREE.MeshStandardMaterial({ color: '#e7dcc8', roughness: .85 }), backM = new THREE.MeshStandardMaterial({ color: '#efe6d5', roughness: .85 })
  const groovesM = new THREE.MeshPhysicalMaterial({ map: tex(512, 512, (g, w) => { g.fillStyle = '#0d0d0f'; g.fillRect(0, 0, w, w); for (let r = 85; r < 252; r += 1.4) { g.strokeStyle = `rgba(255,255,255,${.02 + Math.random() * .04})`; g.beginPath(); g.arc(w / 2, w / 2, r, 0, 7); g.stroke() } g.fillStyle = '#c8362d'; g.beginPath(); g.arc(w / 2, w / 2, 80, 0, 7); g.fill(); g.fillStyle = '#0d0d0f'; g.beginPath(); g.arc(w / 2, w / 2, 6, 0, 7); g.fill() }), roughness: .35, clearcoat: .4, clearcoatRoughness: .3, envMapIntensity: .15 })
  function shelf(x0, x1) {
    const W = x1 - x0, cx = (x0 + x1) / 2, z = -3.05, rows = [.62, 1.07, 1.52, 1.97]
    for (const y of rows) M(new THREE.BoxGeometry(W, .03, .4), noyerMat, cx, y - .17, z, K)
    for (const x of [x0, x1]) M(new THREE.BoxGeometry(.04, 1.95, .4), noyerMat, x, 1.4, z, K)
    const per = Math.floor((W - .1) / .019), n = per * rows.length, im = new THREE.InstancedMesh(recGeo, recMat, n); im.castShadow = true; im.receiveShadow = true
    const o = new THREE.Object3D(), c = new THREE.Color(); let k = 0
    rows.forEach(y => { let x = x0 + .05; for (let i = 0; i < per; i++) {
      if (albumQ.length && Math.random() < .16 && i > 2 && i < per - 2) { const a = albumQ.shift(); const m = new THREE.Mesh(new THREE.BoxGeometry(.02, .31, .31), [new THREE.MeshStandardMaterial({ map: sleeveArt(a), roughness: .6 }), backM, edgeM, edgeM, new THREE.MeshStandardMaterial({ map: spineArt(a), roughness: .6 }), edgeM]); m.position.set(x + .002, y - .155 + .155, z); m.castShadow = m.receiveShadow = true; m.userData = { album: a, home: m.position.clone(), out: 0 }
        const disc = new THREE.Mesh(new THREE.CylinderGeometry(.145, .145, .004, 64), [new THREE.MeshStandardMaterial({ color: '#111' }), groovesM, groovesM]); disc.rotation.z = Math.PI / 2; disc.visible = false; m.add(disc); m.userData.disc = disc
        K.add(m); picks.push(m); x += .024; continue }
      o.position.set(x, y - .155 + .155 * (.93 + Math.random() * .07), z + (Math.random() - .5) * .02); o.rotation.set(0, 0, (Math.random() - .5) * .03); const s = .93 + Math.random() * .07; o.scale.set(1, s, 1); o.updateMatrix(); im.setMatrixAt(k, o.matrix); c.set(VINT[(Math.random() * VINT.length) | 0]).multiplyScalar(.75 + Math.random() * .35); im.setColorAt(k, c); k++; x += .019 } })
    im.count = k; K.add(im)
  }
  shelf(-3.9, -.95); shelf(3.75, 5.6)
  // quelques pochettes posées de face (créations originales, pas de vraies pochettes)
  const covers = [['JAZZ', 'Quartet · 1959', '#e9dfc9', '#1d1a17', '#c8362d'], ['夜', 'Tokyo after hours', '#14233d', '#f0e6d2', '#e2b35b'], ['BLUE', 'Trio sessions', '#2f5d62', '#f0e6d2', '#f0e6d2'], ['Ballads', 'for two', '#c9962f', '#1d1a17', '#7a2630']]
  covers.forEach(([t, s, bg, fg, ac], i) => {
    const tx = tex(512, 512, (g, w) => { g.fillStyle = bg; g.fillRect(0, 0, w, w); g.fillStyle = ac; if (i % 2) { g.beginPath(); g.arc(w * .65, w * .38, w * .24, 0, 7); g.fill() } else { g.fillRect(0, w * .58, w, w * .1) } g.fillStyle = fg; g.font = `800 ${t.length > 4 ? 96 : 150}px 'Zen Old Mincho', serif`; g.fillText(t, 34, w * .5); g.font = "500 30px 'Zen Kaku Gothic New', sans-serif"; g.fillText(s, 38, w * .86); noise(g, w, w, .07) })
    const sp = [[-3.35, .63], [-1.55, 1.53], [4.25, 1.08], [5.05, .63]][i]
    const m = M(new THREE.BoxGeometry(.31, .31, .01), [recMat, recMat, recMat, recMat, new THREE.MeshStandardMaterial({ map: tx, roughness: .6 }), recMat], sp[0], sp[1] - .005, -2.86, K); m.rotation.x = -.12
  })

  /* deux grandes enceintes en noyer à pavillon */
  function speaker(x) {
    const g = new THREE.Group(); g.position.set(x, .02, -2.45); g.scale.setScalar(.74); K.add(g)
    M(new RoundedBoxGeometry(.78, 1.3, .6, 4, .02), noyerMat, 0, .65 + .55, 0, g)
    const tissu = tex(256, 256, (c, w, h) => { c.fillStyle = '#2a211a'; c.fillRect(0, 0, w, h); c.globalAlpha = .25; for (let i = 0; i < w; i += 3) { c.fillStyle = i % 6 ? '#3a2e24' : '#17110c'; c.fillRect(i, 0, 1, h); c.fillRect(0, i, w, 1) } })
    M(new THREE.PlaneGeometry(.66, .62), new THREE.MeshStandardMaterial({ map: tissu, roughness: .95 }), 0, .55 + .42, .301, g)
    // haut-parleur de grave visible au-dessus de la toile
    const cone = M(new THREE.CylinderGeometry(.24, .05, .09, 48, 1, true), new THREE.MeshStandardMaterial({ color: '#1b1714', roughness: .9, side: THREE.DoubleSide }), 0, .55 + .95, .27, g); cone.rotation.x = Math.PI / 2
    M(new THREE.TorusGeometry(.245, .018, 12, 64), noir, 0, .55 + .95, .3, g)
    M(new THREE.SphereGeometry(.05, 24, 12, 0, 7, 0, 1.4).rotateX(Math.PI / 2), noir, 0, .55 + .95, .25, g)
    // pavillon
    const pts = []; for (let i = 0; i <= 16; i++) { const t = i / 16; pts.push(new THREE.Vector2(.035 + Math.pow(t, 2.2) * .26, t * .3)) }
    const horn = M(new THREE.LatheGeometry(pts, 48), new THREE.MeshStandardMaterial({ color: '#c99a55', metalness: .9, roughness: .3, side: THREE.DoubleSide }), 0, 1.85 + .55 - .45, -.05, g); horn.rotation.x = Math.PI / 2
    M(new THREE.CylinderGeometry(.07, .09, .18, 24), noir, 0, 1.85 + .55 - .45, -.25, g).rotation.x = Math.PI / 2
    // évent et plaque
    M(new RoundedBoxGeometry(.4, .05, .02, 2, .01), noir, 0, .55 + .18, .3, g)
    M(new THREE.BoxGeometry(.12, .03, .005), laiton, .26, .55 + 1.22, .302, g)
  }
  speaker(-.55); speaker(3.2)

  /* ampli à lampes avec VU-mètres */
  const amp = new THREE.Group(); amp.position.set(1.3, .55, -2.55); K.add(amp)
  M(new RoundedBoxGeometry(1.0, .16, .42, 3, .015), alu, 0, .08, 0, amp)
  M(new RoundedBoxGeometry(1.04, .16, .04, 3, .01), noir, 0, .08, .22, amp)
  const vu = tex(256, 160, (g, w, h) => { const gr = g.createRadialGradient(w / 2, h, 10, w / 2, h * .7, w * .7); gr.addColorStop(0, '#ffd38a'); gr.addColorStop(1, '#c47a26'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.strokeStyle = '#2a1608'; g.lineWidth = 2; g.beginPath(); g.arc(w / 2, h * 1.15, h * .9, -2.4, -.75); g.stroke(); for (let i = 0; i <= 10; i++) { const a = -2.4 + i * .165; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * h * .9, h * 1.15 + Math.sin(a) * h * .9); g.lineTo(w / 2 + Math.cos(a) * h * .78, h * 1.15 + Math.sin(a) * h * .78); g.strokeStyle = i > 7 ? '#a3201a' : '#2a1608'; g.stroke() } g.fillStyle = '#2a1608'; g.font = "600 18px 'Zen Kaku Gothic New'"; g.fillText('VU', w / 2 - 12, h * .82) })
  const needles = []
  for (const x of [-.25, .25]) { M(new THREE.PlaneGeometry(.2, .12), new THREE.MeshStandardMaterial({ map: vu, emissive: '#ffffff', emissiveMap: vu, emissiveIntensity: .9 }), x, .085, .243, amp); const nd = new THREE.Mesh(new THREE.BoxGeometry(.003, .09, .002), new THREE.MeshBasicMaterial({ color: '#1a0c04' })); nd.geometry.translate(0, .045, 0); nd.position.set(x, .03, .246); amp.add(nd); needles.push(nd) }
  for (const x of [-.44, .44, -.06, .06]) M(new THREE.CylinderGeometry(.018, .02, .025, 24).rotateX(Math.PI / 2), alu, x, .05, .25, amp)
  const tubes = []
  for (const x of [-.32, -.12, .12, .32]) {
    M(new THREE.CylinderGeometry(.028, .03, .015, 24), noir, x, .168, -.05, amp)
    const gl = new THREE.Mesh(new THREE.CapsuleGeometry(.028, .1, 8, 24), verre); gl.position.set(x, .25, -.05); amp.add(gl)
    const fil = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, .07, 12), new THREE.MeshBasicMaterial({ color: '#ff8a3c', toneMapped: false })); fil.position.set(x, .24, -.05); amp.add(fil); tubes.push(fil)
  }
  const ampGlow = new THREE.PointLight('#ff8a3c', 1.2, 1.6, 2); ampGlow.position.set(0, .35, 0); amp.add(ampGlow)

  /* suspensions ambrées au-dessus du comptoir */
  const lamps = []
  for (const [x, z] of [[-3.3, -1.1], [4.05, -1.05]]) {
    const g = new THREE.Group(); g.position.set(x, 1.72, z); K.add(g)
    M(new THREE.CylinderGeometry(.006, .006, 3, 6), noir, 0, 1.55, 0, g)
    const pts = []; for (let i = 0; i <= 14; i++) { const t = i / 14; pts.push(new THREE.Vector2(.05 + Math.pow(t, 1.6) * .3, -t * .26)) }
    M(new THREE.LatheGeometry(pts, 48), new THREE.MeshStandardMaterial({ color: '#1f3b2d', metalness: .3, roughness: .4, side: THREE.DoubleSide }), 0, .05, 0, g)
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(.06, 24, 16), new THREE.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false })); bulb.position.y = -.12; g.add(bulb)
    const L = new THREE.SpotLight('#ffb890', 8, 5, .75, .65, 1.6); L.position.set(0, -.1, 0); L.target.position.set(0, -2, 0); g.add(L, L.target); lamps.push(L)
  }

  /* sur le comptoir */
  // siphon à café
  const sif = new THREE.Group(); sif.position.set(-2.05, 0, -.25); K.add(sif)
  M(new THREE.CylinderGeometry(.13, .15, .03, 32), laiton, 0, .015, 0, sif); M(new THREE.CylinderGeometry(.008, .008, .62, 8), laiton, .14, .32, 0, sif)
  M(new THREE.CylinderGeometry(.04, .05, .06, 24), alu, 0, .06, 0, sif)
  const flame = new THREE.Mesh(new THREE.ConeGeometry(.018, .06, 16), new THREE.MeshBasicMaterial({ color: '#5aa0ff', transparent: true, opacity: .8, toneMapped: false })); flame.position.set(0, .12, 0); sif.add(flame)
  const bowl = new THREE.Mesh(new THREE.SphereGeometry(.1, 32, 24), verre); bowl.position.y = .24; sif.add(bowl)
  const cafe = new THREE.Mesh(new THREE.SphereGeometry(.092, 32, 24, 0, 7, Math.PI * .45, Math.PI * .55), new THREE.MeshPhysicalMaterial({ color: '#2a1208', roughness: .1, clearcoat: 1 })); cafe.position.y = .24; sif.add(cafe)
  const up = new THREE.Mesh(new THREE.CylinderGeometry(.06, .025, .22, 32, 1, true), verre); up.position.y = .43; sif.add(up)
  M(new THREE.TorusGeometry(.1, .008, 8, 32), laiton, 0, .33, 0, sif).rotation.x = Math.PI / 2
  // tasse et soucoupe
  const tasse = new THREE.Group(); tasse.position.set(2.85, 0, 1.08); K.add(tasse)
  const porc = new THREE.MeshPhysicalMaterial({ color: '#f4efe6', roughness: .2, clearcoat: .6 })
  M(new THREE.CylinderGeometry(.16, .12, .02, 48), porc, 0, .01, 0, tasse)
  M(new THREE.CylinderGeometry(.085, .06, .12, 48, 1, true), new THREE.MeshPhysicalMaterial({ color: '#f4efe6', roughness: .2, clearcoat: .6, side: THREE.DoubleSide }), 0, .08, 0, tasse)
  M(new THREE.CircleGeometry(.08, 48).rotateX(-Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#2a1208', roughness: .05, clearcoat: 1 }), 0, .12, 0, tasse)
  M(new THREE.TorusGeometry(.035, .01, 10, 24, Math.PI * 1.3), porc, .095, .085, 0, tasse).rotation.z = -Math.PI * .65
  // verre de whisky avec glaçon
  const whisky = new THREE.Group(); whisky.position.set(.85, 0, -1.15); K.add(whisky)
  M(new THREE.CylinderGeometry(.07, .065, .14, 32, 1, true), verre, 0, .07, 0, whisky); M(new THREE.CylinderGeometry(.065, .062, .015, 32), verre, 0, .008, 0, whisky)
  M(new THREE.CylinderGeometry(.062, .06, .06, 32), new THREE.MeshPhysicalMaterial({ color: '#c46a1c', roughness: .05, transparent: true, opacity: .85 }), 0, .045, 0, whisky)
  const ice = M(new RoundedBoxGeometry(.06, .06, .06, 3, .01), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: .15, transparent: true, opacity: .6 }), .01, .08, 0, whisky); ice.rotation.set(.3, .5, .2)
  // lampe de banquier
  const bk = new THREE.Group(); bk.position.set(3.0, 0, -1.25); K.add(bk)
  M(new THREE.CylinderGeometry(.13, .15, .03, 32), laiton, 0, .015, 0, bk); M(new THREE.CylinderGeometry(.012, .012, .32, 12), laiton, 0, .17, 0, bk)
  const shade = M(new THREE.CylinderGeometry(.085, .085, .32, 32, 1, true, 0, Math.PI).rotateZ(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#1f5a3a', roughness: .15, clearcoat: 1, side: THREE.DoubleSide }), 0, .36, 0, bk); shade.rotation.y = .5
  for (const sx of [-.16, .16]) { const cap = M(new THREE.CircleGeometry(.085, 32, 0, Math.PI).rotateY(Math.PI / 2), new THREE.MeshPhysicalMaterial({ color: '#1f5a3a', roughness: .15, clearcoat: 1, side: THREE.DoubleSide }), sx, 0, 0, shade) }
  const bkL = new THREE.PointLight('#ffcf8a', 1.4, 2.2, 2); bkL.position.set(0, .28, .05); bk.add(bkL)
  // carte du café
  const menu = tex(512, 700, (g, w, h) => { g.fillStyle = '#efe3cb'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a1a10'; g.textAlign = 'center'; g.font = "700 88px 'Zen Old Mincho', serif"; g.fillText('珈琲', w / 2, 150); g.font = "500 34px 'Zen Kaku Gothic New', sans-serif"; g.fillText('JAZZ KISSA · 夜', w / 2, 215); g.fillRect(90, 250, w - 180, 2); g.textAlign = 'left'; g.font = "400 36px 'Zen Old Mincho', serif"; [['Blend maison', '600 ¥'], ['Siphon', '750 ¥'], ['Café au lait', '650 ¥'], ['Whisky', '900 ¥']].forEach(([a, b], i) => { g.fillText(a, 80, 330 + i * 80); g.textAlign = 'right'; g.fillText(b, w - 80, 330 + i * 80); g.textAlign = 'left' }); g.font = "400 28px 'Zen Kaku Gothic New'"; g.textAlign = 'center'; g.fillText('ici, on parle tout bas', w / 2, h - 60); noise(g, w, h, .05) })
  const mn = new THREE.Group(); mn.position.set(-1.35, 0, -1.2); mn.rotation.y = .3; K.add(mn)
  const card = M(new THREE.BoxGeometry(.3, .41, .006), [noyerMat, noyerMat, noyerMat, noyerMat, new THREE.MeshStandardMaterial({ map: menu, roughness: .8 }), noyerMat], 0, .21, 0, mn); card.rotation.x = -.18
  M(new THREE.BoxGeometry(.32, .03, .12), noyerMat, 0, .015, .03, mn)
  // boîte d'allumettes
  const mb = tex(256, 160, (g, w, h) => { g.fillStyle = '#a3201a'; g.fillRect(0, 0, w, h); g.fillStyle = '#efe3cb'; g.font = "800 64px 'Zen Old Mincho'"; g.fillText('夜', 20, 110); g.font = "600 22px 'Zen Kaku Gothic New'"; g.fillText('JAZZ KISSA', 100, 70); g.fillText('TOKYO', 100, 105) })
  M(new THREE.BoxGeometry(.11, .025, .07), [noir, noir, new THREE.MeshStandardMaterial({ map: mb }), noir, noir, noir], 3.15, .0125, 1.25, K).rotation.y = .4

  /* vapeur et poussière dans la lumière */
  const puff = tex(64, 64, (g) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64) })
  const steams = []
  for (const [x, y, z] of [[2.85, .14, 1.08], [-2.05, .56, -.25]]) for (let i = 0; i < 7; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color: '#fff1e0', transparent: true, depthWrite: false, opacity: 0 })); s.userData = { x, y, z, ph: i / 7 }; K.add(s); steams.push(s) }
  const N = 260, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pos[i * 3] = -3.4 + Math.random() * 8.4; pos[i * 3 + 1] = .1 + Math.random() * 2; pos[i * 3 + 2] = -2.6 + Math.random() * 3.6 }
  const dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  const dust = new THREE.Points(dg, new THREE.PointsMaterial({ size: .012, color: '#ffd9a8', transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending })); K.add(dust)

  /* fouiller dans les étagères : survoler une tranche la fait dépasser, cliquer sort le disque et le montre */
  const cam = opt.cam, cv = opt.canvas, G = window.gsap
  const css = document.createElement('style'); css.textContent = `
.kx-tip{position:fixed;z-index:40;pointer-events:none;padding:6px 10px;border-radius:8px;background:rgba(20,13,9,.85);color:#f3e9dc;font:500 12px/1.3 'Zen Kaku Gothic New',sans-serif;letter-spacing:.04em;opacity:0;transform:translateY(4px);transition:opacity .2s,transform .2s;max-width:260px}
.kx-tip.on{opacity:1;transform:none}
.kx-kxCard{position:fixed;z-index:42;right:max(3vw,20px);top:50%;width:min(340px,86vw);transform:translate(30px,-50%);opacity:0;pointer-events:none;transition:opacity .45s,transform .45s cubic-bezier(.16,1,.3,1);background:rgba(22,14,10,.78);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,230,200,.16);border-radius:18px;padding:24px;color:#f3e9dc}
.kx-kxCard.on{opacity:1;transform:translate(0,-50%);pointer-events:auto}
.kx-kxCard small{display:block;font:500 11px 'Zen Kaku Gothic New',sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#e0b878;margin-bottom:12px}
.kx-kxCard h2{margin:0 0 6px;font:400 32px/1.1 'Zen Old Mincho',serif}
.kx-kxCard p{margin:0 0 4px;color:#cdbca6;font-size:15px}
.kx-kxCard .row{display:flex;flex-wrap:wrap;gap:10px;margin-top:20px}
.kx-kxCard a,.kx-kxCard button{min-height:44px;padding:0 18px;border-radius:999px;border:1px solid rgba(243,233,220,.5);background:transparent;color:#f3e9dc;font:500 11px 'Zen Kaku Gothic New',sans-serif;letter-spacing:.18em;text-transform:uppercase;display:inline-flex;align-items:center;cursor:pointer;text-decoration:none}
.kx-kxCard a:hover,.kx-kxCard button:hover{background:#f3e9dc;color:#1c120b}
.kx-kxCard button[hidden]{display:none}
.kx-kxCard .note{margin-top:16px;font-size:12px;color:#9c8b76}
@media(max-width:700px){.kx-kxCard{top:auto;bottom:96px;transform:translateY(30px)}.kx-kxCard.on{transform:none}}`
  document.head.appendChild(css)
  const tip = document.createElement('div'); tip.className = 'kx-tip'; document.body.appendChild(tip)
  const kxCard = document.createElement('aside'); kxCard.className = 'kx-kxCard'; kxCard.setAttribute('aria-live', 'polite')
  kxCard.innerHTML = '<small>Sorti de l’étagère</small><h2></h2><p class="ar"></p><p class="yr"></p><div class="row"><button class="pv" type="button" hidden>▶ Extrait</button><a class="ls" target="_blank" rel="noopener">Écouter ↗</a><button class="ad" type="button">Ajouter à nos sons</button><button class="bk" type="button">Remettre</button></div><p class="note">Pochette dessinée pour le site.</p>'
  document.body.appendChild(kxCard)
  const kxAudio = new Audio(); kxAudio.addEventListener('ended', () => { kxCard.querySelector('.pv').textContent = '▶ Extrait' })
  const ray = new THREE.Raycaster(), mp = new THREE.Vector2(); let hover = null, shown = null, anim = false
  const pick = e => { const r = cv.getBoundingClientRect(); mp.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(mp, cam); const h = ray.intersectObjects(picks, false)[0]; return h ? h.object : null }
  function setHover(m, e) {
    if (hover && hover !== m && hover !== shown) G.to(hover.position, { z: hover.userData.home.z, duration: .35, ease: 'power2.out' })
    hover = m
    if (m && m !== shown) { G.to(m.position, { z: m.userData.home.z + .09, duration: .3, ease: 'power2.out' }); tip.textContent = m.userData.album[0] + ' — ' + m.userData.album[1]; tip.style.left = (e.clientX + 14) + 'px'; tip.style.top = (e.clientY + 14) + 'px'; tip.classList.add('on'); cv.style.cursor = 'pointer' }
    else { tip.classList.remove('on') }
  }
  function show(m) {
    if (anim) return; if (shown) putBack(true); anim = true; shown = m; tip.classList.remove('on')
    const a = m.userData.album, nana = !!a[4]; kxCard.querySelector('h2').textContent = nana ? a[5] : a[0]; kxCard.querySelector('.ar').textContent = a[1]; kxCard.querySelector('.yr').textContent = nana ? 'album « ' + a[0] + ' » · ' + a[2] : String(a[2])
    kxCard.querySelector('small').textContent = nana ? 'Dans notre playlist · Nana' : 'Sorti de l’étagère'; kxCard.querySelector('.note').textContent = nana ? 'Pochette et extrait : iTunes.' : 'Pochette dessinée pour le site.'
    kxCard.querySelector('.ls').href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(a[1] + ' ' + (nana ? a[5] : a[0] + ' full album'))
    const pv = kxCard.querySelector('.pv'); pv.hidden = !nana; pv.textContent = '▶ Extrait'
    if (nana) preview(a[4]).then(u => { if (shown !== m || !u) return; kxAudio.src = u; kxAudio.volume = .7; kxAudio.play().then(() => pv.textContent = '❚❚ Pause').catch(() => { }) })
    const target = cam.position.clone().add(new THREE.Vector3(-.32, -.02, -3.1).applyQuaternion(cam.quaternion))
    const look = new THREE.Object3D(); look.position.copy(target); look.lookAt(cam.position); look.rotateY(-Math.PI / 2); look.rotateZ(.06)
    const q0 = m.quaternion.clone(), q1 = look.quaternion.clone(), o = { k: 0 }
    G.timeline({ onComplete: () => { anim = false; kxCard.classList.add('on'); m.userData.disc.visible = true; G.fromTo(m.userData.disc.position, { y: 0 }, { y: .13, duration: .9, ease: 'power3.out' }); G.to(m.userData.disc.rotation, { x: Math.PI * 2, duration: 3, ease: 'power2.out' }) } })
      .to(m.position, { z: m.userData.home.z + .38, duration: .45, ease: 'power2.out' })
      .to(m.position, { x: target.x, y: target.y, z: target.z, duration: 1.1, ease: 'power3.inOut' })
      .to(m.scale, { x: 1.85, y: 1.85, z: 1.85, duration: 1.1, ease: 'power3.inOut' }, '<')
      .to(o, { k: 1, duration: 1.1, ease: 'power3.inOut', onUpdate: () => m.quaternion.slerpQuaternions(q0, q1, o.k) }, '<')
    m.userData.q0 = q0
    opt.onSound && opt.onSound('tick')
  }
  function putBack(quick) {
    const m = shown; if (!m) return; shown = null; kxCard.classList.remove('on'); kxAudio.pause(); const d = m.userData.disc; G.killTweensOf(d.position); d.visible = false; d.position.y = 0
    const h = m.userData.home, q0 = m.quaternion.clone(), q1 = m.userData.q0, o = { k: 0 }, D = quick ? .5 : .9
    G.timeline().to(m.position, { x: h.x, y: h.y, z: h.z + .38, duration: D, ease: 'power3.inOut' }).to(m.scale, { x: 1, y: 1, z: 1, duration: D, ease: 'power3.inOut' }, '<').to(o, { k: 1, duration: D, ease: 'power3.inOut', onUpdate: () => m.quaternion.slerpQuaternions(q0, q1, o.k) }, '<').to(m.position, { z: h.z, duration: .35, ease: 'power2.in' })
  }
  kxCard.querySelector('.bk').onclick = () => putBack()
  kxCard.querySelector('.pv').onclick = () => { const pv = kxCard.querySelector('.pv'); if (kxAudio.paused && kxAudio.src) { kxAudio.play(); pv.textContent = '❚❚ Pause' } else { kxAudio.pause(); pv.textContent = '▶ Extrait' } }
  kxCard.querySelector('.ad').onclick = () => { if (!shown) return; const a = shown.userData.album; opt.onAdd && opt.onAdd({ title: a[4] ? a[5] : a[0], artist: a[1], link: kxCard.querySelector('.ls').href }); putBack() }
  if (cv && cam) {
    cv.addEventListener('pointermove', e => { if (anim) return; const m = pick(e); if (m !== hover) setHover(m, e); else if (m) { tip.style.left = (e.clientX + 14) + 'px'; tip.style.top = (e.clientY + 14) + 'px' } })
    cv.addEventListener('pointerdown', e => { const m = pick(e); if (m) { e.stopImmediatePropagation(); if (m === shown) return; show(m) } else if (shown) { putBack() } }, { capture: true })
    addEventListener('keydown', e => { if (e.key === 'Escape' && shown) putBack() })
  }

  return {
    group: K, lamps, picks,
    screenOf(i) { const v = picks[i].getWorldPosition(new THREE.Vector3()).project(cam), r = cv.getBoundingClientRect(); return [r.left + (v.x + 1) / 2 * r.width, r.top + (1 - v.y) / 2 * r.height] },
    update(dt, t, playing) {
      tubes.forEach((f, i) => f.material.color.setHSL(.07, 1, .55 + Math.sin(t * 9 + i * 2) * .03 + (playing ? .05 : 0)))
      ampGlow.intensity = (playing ? 1.8 : 1.1) + Math.sin(t * 11) * .08
      needles.forEach((n, i) => { const lvl = playing ? .5 + .35 * Math.abs(Math.sin(t * (3.1 + i) + Math.sin(t * 7.3 + i) * .9)) : .05; n.rotation.z += ((.75 - lvl * 1.5) - n.rotation.z) * Math.min(1, dt * 12) })
      lamps.forEach((L, i) => { L.intensity = 9 + Math.sin(t * 1.3 + i) * .25 })
      flame.scale.y = 1 + Math.sin(t * 17) * .15; flame.material.opacity = .65 + Math.sin(t * 23) * .1
      steams.forEach(s => { const k = (t * .18 + s.userData.ph) % 1, u = s.userData; s.position.set(u.x + Math.sin(t * .8 + u.ph * 9) * .03 * k * 4, u.y + k * .55, u.z); s.scale.setScalar(.06 + k * .22); s.material.opacity = Math.sin(k * Math.PI) * .32 })
      const p = dg.attributes.position; for (let i = 0; i < N; i++) { let y = p.getY(i) + dt * .02; if (y > 2.1) y = .1; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t * .3 + i) * dt * .01) } p.needsUpdate = true
    }
  }
}
