// Les stations de la ville : chaque univers du site devient un vrai lieu.
import * as T from 'three'
import { defender } from './defender.js?v=1797000894'
import { enregistrer, scene } from './moteur.js?v=1797000894'
import { creer, animer } from './perso.js?v=1797000894'
import { std, bas, em, put, box, rbox, cyl, sph, grp, tex, redraw, plane, lum, rep, ville, enseigne, tabouret, etagere, lampe, plante, table, chaise, rnd, bois, carrelage, piece, neon, chat, cadre, tapis } from './kit.js?v=1797000894'

// ---------- morceaux communs ----------
const NOMS_BOUTIQUES = ['ラーメン', '本屋', '喫茶', '花屋', '古着', '銭湯', '居酒屋', 'パン屋', '写真館', '薬局', '八百屋', '豆腐']
function sol(g, w, z0, z1, c = '#3a3840') { const t = rep(tex(256, 256, (x, W, H) => { x.fillStyle = c; x.fillRect(0, 0, W, H); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .07})`; x.fillRect(Math.random() * W, Math.random() * H, 2, 2) } }), w / 2, (z1 - z0) / 2); box(g, w, .1, z1 - z0, std('#fff', { map: t, roughness: .9 }), 0, -.05, (z0 + z1) / 2) }
// une rangée d'immeubles le long de la rue (côté s = -1 gauche, 1 droite)
function facades(g, s, x, z0, z1, saute = []) { for (let z = z0; z < z1; z += 4.2) { if (saute.some(([a, b]) => z + 4 > a && z < b)) continue; const h = 4 + rnd() * 6, c = ['#c8c0b4', '#8a8a92', '#d8cfc0', '#5a5a64', '#b0a090', '#e0d8cc'][(rnd() * 6) | 0], b = grp(g, x + s * 2.2, 0, z + 2)
  box(b, 4.4, h, 4, std(c, { roughness: .9 }), 0, h / 2, 0); for (let y = 3; y < h - .5; y += 1.4) for (let k = -1; k <= 1; k++) box(b, .05, .7, .8, rnd() < .55 ? em('#ffd8a0', .7 + rnd() * .5) : std('#2a2a34'), -s * 2.21, y, k * 1.2)
  const sg = NOMS_BOUTIQUES[(rnd() * NOMS_BOUTIQUES.length) | 0], cc = ['#c8261e', '#2a6ad6', '#2aa86b', '#e8b923', '#9b7fe0'][(rnd() * 5) | 0]
  box(b, .06, 2.2, 3, em('#fff2dc', .5), -s * 2.21, 1.2, 0); const ens = plane(b, .5, 1.6, tex(64, 200, (x, W, H) => { x.fillStyle = cc; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.font = '900 40px serif'; x.textAlign = 'center';[...sg].forEach((ch, i) => x.fillText(ch, W / 2, 50 + i * 46)) }), -s * 2.6, 2.6, 1.4, -s * Math.PI / 2, true); ens.material.side = T.DoubleSide
  box(b, .5, .05, 3.2, std(cc), -s * 2.45, 2.4, 0)
  const r = rnd(); if (r < .25) { const v = grp(b, -s * 2.7, 0, -1.4, -s * Math.PI / 2); box(v, .9, 1.8, .6, std(['#e8283a', '#2a6ad6', '#f2efe8'][(rnd() * 3) | 0], { roughness: .4 }), 0, .9, 0); box(v, .74, .9, .02, em('#fff6e8', .8), 0, 1.2, .31) } else if (r < .45) { for (let k = 0; k < 3; k++) { const pl = grp(b, -s * 2.6, 0, -1.4 + k * .5); cyl(pl, .14, .1, .26, std('#c8a080'), 0, .13, 0, 8); sph(pl, .2, std('#3a7a44'), 0, .4, 0) } } else if (r < .6) { const v = grp(b, -s * 2.8, 0, 1.6, Math.PI / 2); for (const z of [-.5, .5]) { const w = put(v, new T.TorusGeometry(.3, .03, 6, 20), std('#222'), 0, .3, z); w.rotation.y = Math.PI / 2 } box(v, .04, .04, 1, std('#c8261e'), 0, .5, 0); box(v, .3, .04, .1, std('#222'), 0, .75, -.3) } else if (r < .75) { sph(b, .28, em(['#ff3a2a', '#ffe0a0'][(rnd() * 2) | 0], 1), -s * 2.6, 2.1, -1.6).scale.set(.8, 1.2, .8) } } }
function poteaux(g, x, z0, z1) { for (let z = z0; z < z1; z += 9) { cyl(g, .12, .15, 7.5, std('#6a6670'), x, 3.75, z, 8); box(g, 1.2, .07, .07, std('#4a4650'), x, 7, z); lum(g, '#ffe8c8', 4, 8, x - Math.sign(x) * .6, 5.4, z); box(g, .35, .08, .14, em('#fff2dc'), x - Math.sign(x) * .5, 5.5, z) } }
// la bouche de métro, avec l'escalier qui descend vers le quai
function sortie(g, x, z, ry, c, nom) { const s = grp(g, x, 0, z, ry)
  box(s, 2.4, .02, 1.8, std('#1a1820'), 0, .005, .2); for (let i = 0; i < 6; i++) box(s, 2.2, .1, .3, std('#5a5862'), 0, -.05 - i * .16, -.5 + i * .28)
  for (const k of [-1.2, 1.2]) { box(s, .05, .05, 1.8, std('#9a9aa2', { metalness: .8 }), k, .9, .2); for (const zz of [-.6, 1]) box(s, .05, .9, .05, std('#9a9aa2', { metalness: .8 }), k, .45, zz) } box(s, 2.4, .05, .05, std('#9a9aa2', { metalness: .8 }), 0, .9, -.7)
  const p = grp(s, -1.5, 0, -.7); box(p, .12, 2.8, .12, std('#55525e'), 0, 1.4, 0); const e = enseigne(nom, '↓ LA GARE', '#f4f1ea', '#111', c, 512, 110); plane(p, 1.4, .3, e, 0, 2.6, .07, 0, true); plane(p, 1.4, .3, e, 0, 2.6, -.07, Math.PI, true); box(p, .5, .5, .1, em(c, .8), 0, 3.1, 0)
  lum(g, '#fff2dc', 2.5, 5, x, 2, z); return s }
// des passants qui marchent sur le trottoir
function passants(g, n, x0, z0, z1) { const P = []; const pal = ['#2b3a5a', '#7a2a2a', '#3a5a3a', '#c8a878', '#6a6a72', '#1c1b22', '#e8e4dc']
  for (let i = 0; i < n; i++) { const p = creer({ peau: ['#f6dcc4', '#eac4a2', '#d9a77e', '#b97f56'][i % 4], coiffure: ['courts', 'carré', 'chignon', 'longs', 'rasés'][i % 5], cheveux: ['#141012', '#3a2418', '#6b3e22'][i % 3], haut: ['manteau', 'veste', 'sweat', 'pull'][i % 4], hautC: pal[(i * 2) % 7], basC: pal[(i * 3 + 1) % 7], cou: 'rien', tete: i % 3 === 2 ? 'bonnet' : 'rien', teteC: pal[i % 7], sac: i % 2 ? 'tote bag' : 'rien' }, false)
    p.position.set((i % 2 ? 1 : -1) * x0, 0, z0 + (z1 - z0) * (i / n)); p.userData.v = (i % 2 ? 1 : -1) * (.8 + (i % 3) * .2); p.userData.pas = i; g.add(p); P.push(p) }
  return (dt, t) => { for (const p of P) { p.position.z += p.userData.v * dt; if (p.position.z > z1) p.position.z = z0; if (p.position.z < z0) p.position.z = z1; p.rotation.y = p.userData.v > 0 ? 0 : Math.PI; p.userData.pas += dt * 8; animer(p, p.userData.pas, .8, t) } } }
const versGare = (ctx, x, z) => ({ x, z, r: 1.3, lab: 'LA GARE', act: () => ctx.aller('gare', 'quai', ['赤い糸駅', 'LA GARE']) })
const charger = (url, cb) => { if (!url) return; const l = new T.TextureLoader(); l.setCrossOrigin('anonymous'); l.load(url, t => { t.colorSpace = T.SRGBColorSpace; cb(t) }, undefined, () => { }) }

// ======================= LA POSTE (F01) =======================
enregistrer('poste', ctx => {
  const g = scene(true); sol(g, 10, -18, 6); facades(g, 1, 2.6, -18, 4); facades(g, -1, -2.6, -18, 4, [[-9, -1]]); poteaux(g, 2.5, -16, 4)
  const p = grp(g, -5.2, 0, -5); box(p, 5, 4.6, 8, std('#f2efe8'), 0, 2.3, 0); box(p, .1, .5, 8, std('#c8201c'), 2.55, 4.3, 0); box(p, .06, 2.4, 3.2, em('#fff2dc', .8), 2.53, 1.3, -1)
  plane(p, 3, .7, enseigne('〒 郵便局', 'LA POSTE · F01', '#c8201c', '#fff', null, 512, 120), 2.58, 3.5, 0, Math.PI / 2, true)
  box(p, .5, 1.1, 2.2, std('#8a6038'), 2.2, .55, 1.6); box(p, .02, .7, 2, std('#cfe0ea', { transparent: true, opacity: .4 }), 2.47, 1.45, 1.6)
  for (const z of [-1.2, 1.6]) { const b = grp(g, -2.2, 0, z); cyl(b, .26, .26, 1.1, std('#c8201c', { roughness: .4 }), 0, .55, 0, 20); cyl(b, .3, .28, .1, std('#c8201c'), 0, 1.15, 0, 20); box(b, .28, .03, .02, bas('#111'), 0, .95, .26) }
  // un postier qui trie des lettres
  const po = creer({ peau: '#eac4a2', coiffure: 'courts', cheveux: '#3a2418', haut: 'chemise', hautC: '#2a4a7a', basC: '#1c1b22', tete: 'casquette', teteC: '#2a4a7a', cou: 'rien' }, false); po.position.set(-3.4, 0, 1.6); po.rotation.y = Math.PI / 2; g.add(po)
  sortie(g, 2, 3.2, -Math.PI / 2, '#e8283a', '郵便局駅 · F01'); ville(g, 0, -40, 0, 70, 30); const pas_ = passants(g, 3, 2.2, -16, 3)
  return { nom: ['郵便局 · F01', 'LA POSTE', '#e8283a', 'F'], scene: g, sol: 'bitume', ambiance: 'rue',
    zones: [[-2.6, 2.2, -16, 4.5]], obst: [[-2.5, -1.5, -1.9, -.9], [-2.5, 1.3, -1.9, 1.9], [1.1, 2.3, 2.6, 4.2]], cam: { off: [1, 3.6, 6.2], look: [-.5, 1.1, -2.2] },
    spawns: { debut: { x: .6, z: 2.4, a: Math.PI }, gare: { x: .6, z: 2.4, a: Math.PI }, sortie: { x: -1.8, z: -1, a: Math.PI / 2 } },
    choses: [
      { x: -2.3, z: -1, r: 1.2, lab: 'ENTRER', act: () => { ctx.sfx.porte(); ctx.aller('poste-int', 'entree') } },
      { x: -2.2, z: -.2, r: 1.0, lab: 'POSTER', act: () => ctx.partir('journal.html', 'LE FIL ROUGE', '赤い糸') },
      versGare(ctx, 1.4, 3.2)],
    noeuds: [], update(dt, t) { pas_(dt, t); po.userData.bras[0].rotation.x = -1 + Math.sin(t * 3) * .3; animer(po, 0, 0, t) } }
})

// ======================= LA CABINE DU VENT (F02) =======================
enregistrer('falaise', ctx => {
  const g = scene(true)
  const herbe = rep(tex(128, 128, (x, W, H) => { x.fillStyle = '#3a5a32'; x.fillRect(0, 0, W, H); for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(${120 + Math.random() * 60},${160 + Math.random() * 60},90,.3)`; x.fillRect(Math.random() * W, Math.random() * H, 1, 3) } }), 6, 6)
  box(g, 14, .2, 12, std('#fff', { map: herbe, roughness: 1 }), 0, -.1, -1); box(g, 14, .3, 3, std('#d8c8a0', { roughness: 1 }), 0, -.25, -8.5)
  const mer = put(g, new T.PlaneGeometry(80, 60, 60, 40), std('#2a5a8a', { roughness: .25, metalness: .2 }), 0, -.35, -40); mer.rotation.x = -Math.PI / 2
  // la cabine blanche et son téléphone noir
  const cb = grp(g, 0, 0, -4); const verre = std('#e8f4ff', { transparent: true, opacity: .25, roughness: .05 }); box(cb, 1.2, .1, 1.2, std('#f2efe8'), 0, 2.4, 0); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(cb, .08, 2.4, .08, std('#f2efe8'), a * .56, 1.2, b * .56)
  for (const [x, z, w, d] of [[0, -.56, 1.1, .02], [-.56, 0, .02, 1.1], [.56, 0, .02, 1.1]]) box(cb, w, 2.1, d, verre, x, 1.15, z); for (let y = .5; y < 2.3; y += .4) box(cb, 1.1, .03, .03, std('#f2efe8'), 0, y, -.56)
  box(cb, .25, .3, .12, std('#111', { roughness: .4 }), 0, 1.3, -.48); const tel = box(cb, .3, .07, .07, std('#111'), 0, 1.48, -.44)
  lum(g, '#fff2dc', 2, 4, 0, 2.2, -4)
  // banc, arbre, carillon à vent
  box(g, 1.6, .06, .4, std('#8a6038'), 2.6, .45, -2); for (const x of [1.9, 3.3]) box(g, .06, .45, .35, std('#5a4030'), x, .22, -2)
  const ar = grp(g, -3.2, 0, -3); cyl(ar, .15, .22, 2.4, std('#5a4030'), 0, 1.2, 0, 8); for (let i = 0; i < 8; i++) sph(ar, .6, std('#3a6a3a', { roughness: 1 }), Math.cos(i) * .6, 2.6 + (i % 3) * .3, Math.sin(i) * .6)
  const fu = sph(ar, .08, std('#e8f4ff', { transparent: true, opacity: .7 }), .8, 2.0, 0); box(ar, .01, .3, .04, std('#ff6a8a'), .8, 1.75, 0)
  // la petite gare de campagne
  const st = grp(g, 6.2, 0, 2.6); box(st, 2.5, .3, 1.6, std('#8a8a92'), 0, .15, 0); box(st, 2.5, .1, 1.6, std('#5a4030'), 0, 2.5, 0); for (const x of [-1.1, 1.1]) box(st, .1, 2.3, .1, std('#5a4030'), x, 1.3, .6)
  plane(st, 1.6, .4, enseigne('大槌 · F02', 'ŌTSUCHI', '#f4f1ea', '#111', '#e8283a', 512, 128), 0, 2.2, .62, 0, true)
  return { nom: ['風の電話 · F02', 'LA CABINE DU VENT', '#e8283a', 'F'], scene: g, sol: 'herbe', ambiance: 'toit',
    zones: [[-5.5, 5.5, -9.4, 3.4], [5, 6, 1, 2]], obst: [[-.65, -4.65, .65, -3.35], [1.8, -2.25, 3.4, -1.75], [-3.45, -3.25, -2.95, -2.75], [4.95, 1.8, 7.45, 3.4]], cam: { off: [0, 3.6, 6.4], look: [0, 1.2, -2.4] },
    spawns: { debut: { x: 3.2, z: 1.2, a: Math.PI }, gare: { x: 3.2, z: 1.2, a: Math.PI } },
    choses: [
      { x: 0, z: -3.2, r: 1.1, lab: 'LE TÉLÉPHONE', act: () => { ctx.action('vent'); [880, 1320, 1760].forEach((f, i) => ctx.bip(f, i * .3, 1.4, .03)); ctx.dire(['Le téléphone n’est relié à rien. On parle, et le vent emporte.', 'Dis-moi ce que tu veux, ça arrive toujours quelque part.'], () => ctx.partir('cabine.html', 'LA CABINE', '風の電話')) } },
      { x: 2.6, z: -1.4, r: 1.0, lab: 'S’ASSEOIR', act: () => ctx.dire(['La mer est calme. Au loin il y a un bateau de pêcheur.', 'Sur le dossier du banc il y a une petite plaque gravée. « D’ici, Paris est à 9 712 km. »']) },
      { x: -.6, z: -3.2, r: .8, lab: 'LE CADRAN', act: () => ctx.mystere('telephone') },
      { x: -2.4, z: -2.4, r: 1.0, lab: 'LE CARILLON', act: () => { [1568, 2093, 1760].forEach((f, i) => ctx.bip(f, i * .2, 1.5, .03)); ctx.dire(['Le fūrin tinte avec le vent. C’est le son de l’été au Japon.']) } },
      versGare(ctx, 5.4, 1.4)],
    noeuds: [], update(dt, t) { const p = mer.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * .3 + t) * .15 + Math.cos(p.getY(i) * .4 + t * .8) * .12); p.needsUpdate = true; fu.position.x = .8 + Math.sin(t * 1.4) * .05 } }
})

// ======================= LE PLANÉTARIUM (F03) =======================
enregistrer('planetarium', ctx => {
  const g = scene(true); sol(g, 14, -16, 6, '#4a4852')
  const d = put(g, new T.SphereGeometry(5, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), std('#e8e4dc', { roughness: .35, metalness: .3 }), 0, 3, -9); cyl(g, 5.05, 5.05, 3, std('#cfc8bc'), 0, 1.5, -9, 48)
  box(g, 3, 2.4, .3, em('#9b7fe0', .25), 0, 1.2, -3.95); plane(g, 4, .7, enseigne('プラネタリウム', 'LE PLANÉTARIUM · F03', '#14102a', '#fff', '#9b7fe0', 512, 120), 0, 3.3, -3.92, 0, true)
  const gu = grp(g, -3.2, 0, -2); box(gu, 1.4, 2.2, 1, std('#2a2832'), 0, 1.1, 0); box(gu, .9, .5, .02, em('#ffd88a', .8), 0, 1.4, .51)
  for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; sph(g, .06, em('#fff', 2), Math.cos(a) * 5.3, 6.2 + Math.sin(i) * .2, -9 + Math.sin(a) * 5.3) }
  for (const x of [-4, 4]) { box(g, 1.8, .45, .5, std('#8a8a92'), x, .22, 1); plante(g, x, -1.4, 1.2) }
  sortie(g, 4.2, 3.6, -Math.PI / 2, '#e8283a', '星座駅 · F03'); ville(g, 0, -45, 0, 100, 30)
  let seance = 0
  const l = { nom: ['星座 · F03', 'LE PLANÉTARIUM', '#e8283a', 'F'], scene: g, sol: 'pierre', ambiance: 'toit',
    zones: [[-5.5, 5.5, -3.6, 5]], obst: [[-3.95, -2.55, -2.45, -1.45], [-4.95, .7, -3.05, 1.3], [3.05, .7, 4.95, 1.3], [3.3, 2.4, 5.2, 4.8]], cam: { off: [0, 3.8, 7], look: [0, 2, -3] },
    spawns: { debut: { x: 3, z: 3.4, a: Math.PI }, gare: { x: 3, z: 3.4, a: Math.PI }, sortie: { x: 0, z: -2.6, a: 0 } },
    choses: [
      { x: 0, z: -3.2, r: 1.3, lab: 'ENTRER', act: () => { ctx.sfx.porte(); ctx.aller('planetarium-int', 'entree') } },
      { x: -3.2, z: -1.2, r: 1.0, lab: 'LE GUICHET', act: () => ctx.dire(['Un ticket pour deux, s’il vous plaît. Le deuxième c’est pour moi, je le garde pour plus tard.']) },
      versGare(ctx, 3.3, 3.6)],
    noeuds: [], update(dt, t) { if (seance > 0) { seance -= dt; g.background.lerp(new T.Color('#000'), .05) } } }
  return l
})

// ======================= LE DISQUAIRE (S02) =======================
enregistrer('disquaire', ctx => {
  const g = scene(false); g.background = new T.Color('#0e0a08')
  piece(g, { x0: -4.5, x1: 4.5, z0: -4, z1: 4, h: 3, sol: std('#fff', { map: rep(carrelage('#d8d0c0', '#2a2420'), 4, 4), roughness: .5 }), murs: '#2a3a3a' })
  const pochette = (x, y, z, ry, i) => { const c = ['#e8283a', '#f2efe8', '#1c1b22', '#e8b923', '#2a4a7a', '#3a5a3a', '#c8a878', '#7a3a6a', '#f39700'][i % 9]; const b = box(g, .02, .3, .3, std(c, { roughness: .6 }), x, y, z); b.rotation.y = ry; b.rotation.z = (Math.sin(i) * .15) }
  for (let r = 0; r < 3; r++) { const z = -2 + r * 1.8; box(g, 2.6, .8, .6, std('#6b4226'), -1, .4, z); for (let i = 0; i < 16; i++) pochette(-2.2 + i * .15, .92, z, 0, i + r * 5); box(g, 2.6, .8, .6, std('#6b4226'), 2.2, .4, z); for (let i = 0; i < 16; i++) pochette(1 + i * .15, .92, z, 0, i + r * 3) }
  // le mur de disques
  plane(g, 8.6, 2, tex(1024, 240, (x, W, H) => { x.fillStyle = '#1a1410'; x.fillRect(0, 0, W, H); for (let r = 0; r < 2; r++) for (let i = 0; i < 14; i++) { const cc = ['#e8283a', '#f2efe8', '#e8b923', '#2a4a7a', '#3a5a3a', '#c8a878', '#7a3a6a'][(i * 3 + r) % 7]; x.fillStyle = cc; x.fillRect(8 + i * 72, 8 + r * 116, 66, 106); x.fillStyle = '#0004'; x.beginPath(); x.arc(41 + i * 72, 61 + r * 116, 22, 0, 7); x.fill() } }), 0, 1.9, -3.93)
  // la cabine d'écoute
  const ce = grp(g, -3.6, 0, 2.6); box(ce, 1.4, 2.4, .06, std('#3a2a1e'), 0, 1.2, -.7); box(ce, .06, 2.4, 1.4, std('#3a2a1e'), .7, 1.2, 0); tabouret(ce, 0, 0, '#2a4a7a'); const cq = put(ce, new T.TorusGeometry(.14, .03, 6, 16, Math.PI), std('#111'), 0, 1.4, -.55); box(ce, .4, .3, .3, std('#222'), 0, 1.0, -.5)
  // le comptoir et le disquaire
  box(g, 2, 1, .6, std('#3a2a1e'), 3, .5, 3); const pl = box(g, .4, .08, .32, std('#c8c4bc'), 3.3, 1.04, 3)
  const di = creer({ peau: '#b97f56', coiffure: 'bouclés', cheveux: '#141012', haut: 't-shirt', hautC: '#e8b923', basC: '#2b3a5a', lunettes: 'carrées', cou: 'rien', tete: 'bonnet', teteC: '#c8261e' }, false); di.position.set(3, 0, 3.8); di.rotation.y = Math.PI; g.add(di)
  lum(g, '#ffd8a0', 5, 10, 0, 2.6, 0); lum(g, '#ffb070', 2, 4, -3.6, 2.2, 2.6)
  box(g, .5, .12, .35, std('#3a3a3a'), 2.3, 1.06, 3); for (let i = 0; i < 8; i++) box(g, .04, .02, .04, em(i % 2 ? '#ff5a3a' : '#ffd45a', .8), 2.1 + i * .05, 1.13, 2.92)
  plane(g, .9, .6, tex(256, 170, (x, W, H) => { x.fillStyle = '#f4e8c8'; x.fillRect(0, 0, W, H); x.fillStyle = '#111'; x.font = '900 18px monospace'; x.fillText('SOIRÉE BOOM BAP', 14, 24); const S = [[0, 3, 4], [2, 6], [0, 2, 4, 6]]; ['BD', 'SD', 'HH'].forEach((r, i) => { x.font = '700 14px monospace'; x.fillText(r, 10, 64 + i * 36); for (let j = 0; j < 8; j++) { x.strokeStyle = '#111'; x.strokeRect(46 + j * 25, 46 + i * 36, 20, 20); if (S[i].includes(j)) { x.fillStyle = '#e8283a'; x.fillRect(48 + j * 25, 48 + i * 36, 16, 16); x.fillStyle = '#111' } } }) }), 4.43, 1.7, 2.4, -Math.PI / 2)
  plane(g, 1.6, .5, enseigne('聴 · S02', 'LE DISQUAIRE', '#e8b923', '#111', null, 512, 150), 0, 2.7, -3.9, 0, true)
  return { nom: ['聴 · S02', 'LE DISQUAIRE', '#f39700', 'S'], scene: g, sol: 'pierre', ambiance: 'bar',
    zones: [[-4.3, 4.3, -3.5, 3.8]], obst: [[-2.35, -2.35, .35, -1.65], [.85, -2.35, 3.55, -1.65], [-2.35, -.55, .35, .15], [.85, -.55, 3.55, .15], [-2.35, 1.25, .35, 1.95], [.85, 1.25, 3.55, 1.95], [1.95, 2.65, 4.05, 3.85], [-4.3, 1.85, -2.85, 2.05]],
    cam: { off: [0, 5.4, 6.2], look: [0, .8, -1.4], bornes: [-1.6, 1.6, -9, 12] },
    spawns: { debut: { x: 3.4, z: 2.2, a: Math.PI }, gare: { x: -.6, z: 3.4, a: Math.PI } },
    choses: [
      { x: -3.6, z: 2.6, r: 1.0, lab: 'ÉCOUTER', act: () => { ctx.action('ecoute'); ctx.jukebox() } },
      { x: -3.0, z: -3.0, r: 1.0, lab: 'LE CARNET', act: () => ctx.ecoutes() },
      { x: 2.2, z: 2.2, r: .8, lab: 'LA BOÎTE À RYTHMES', act: () => ctx.mystere('rythme') },
      { x: 3, z: 2.3, r: 1.0, lab: 'LE DISQUAIRE', act: () => ctx.dire([['Il te recommande un disque de Coltrane que t’as pas encore.', 'Il te montre une édition japonaise avec l’obi encore dessus.', 'Il dit qu’il a mis de côté un Bill Evans pour toi.'][(ctx.E().cpt.ecoute || 0) % 3]]) },
      { x: -1, z: -1.2, r: 1.0, lab: 'FOUILLER', act: () => { ctx.bip(1200, 0, .05, .02, 'square'); ctx.dire(['Tu fouilles dans les bacs. Ça sent le carton et le vieux vinyle.']) } },
      { x: -.6, z: 3.6, r: 1.0, lab: 'LA GARE', act: () => ctx.aller('gare', 'quai', ['赤い糸駅', 'LA GARE']) }],
    noeuds: [], update(dt, t) { di.rotation.y = Math.PI + Math.sin(t * .5) * .3; animer(di, 0, 0, t) } }
})

// ======================= LE CINÉMA (S03), DEHORS =======================
const AFFICHES_SECOURS = ['Ascenseur pour l’échafaud', 'In the Mood for Love', 'Paris, Texas', 'Tokyo Story', 'Lost in Translation', 'Le Voyage de Chihiro', 'Perfect Days', 'Drive My Car', 'Interstellar', 'Les Amants du Pont-Neuf', 'Chungking Express', 'Aftersun']
function affiche(titre, i) { return tex(256, 380, (x, W, H) => { const c = [['#1a2a4a', '#e8283a'], ['#4a1a2a', '#e8b923'], ['#1a3a2a', '#f2efe8'], ['#2a1a3a', '#ff6a8a'], ['#3a2a1a', '#6ac8ff']][i % 5]; const gr = x.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, c[0]); gr.addColorStop(1, '#05040a'); x.fillStyle = gr; x.fillRect(0, 0, W, H); x.fillStyle = c[1]; x.beginPath(); x.arc(W / 2, H * .38, 60 + (i % 3) * 15, 0, 7); x.fill(); x.fillStyle = '#fff'; x.font = '800 24px sans-serif'; x.textAlign = 'center'; const m = titre.split(' '); let l = '', y = H - 90; for (const w of m) { if ((l + w).length > 14) { x.fillText(l, W / 2, y); y += 28; l = '' } l += w + ' ' } x.fillText(l, W / 2, y) }) }
function chargerAffiches(ctx, cb) { ctx.donnees('films').then(a => { const l = (a || []).filter(f => f && f.poster && !f.hidden); if (l.length) cb(l.map(f => ({ t: f.title, url: 'https://image.tmdb.org/t/p/w342' + f.poster }))) }) }
enregistrer('cinema', ctx => {
  const g = scene(true); sol(g, 10, -18, 6); facades(g, 1, 2.6, -18, 4); facades(g, -1, -2.6, -18, 4, [[-10, 0]]); poteaux(g, 2.5, -16, 4)
  const c = grp(g, -5.4, 0, -5); box(c, 5, 7, 9, std('#2a1a22'), 0, 3.5, 0); box(c, .1, 2.6, 4, std('#111'), 2.55, 1.3, 0); box(c, .06, 2.2, 3.4, em('#ffcf8a', .6), 2.57, 1.2, 0)
  // la marquise et ses ampoules qui courent
  box(c, 1.6, .9, 8.4, std('#c8201c'), 3.2, 3.6, 0); const amp = []; for (let i = 0; i < 40; i++) { const z = -4.1 + i * .21; amp.push(sph(c, .045, em('#ffe8a0', 2), 4.02, 3.18, z)); amp.push(sph(c, .045, em('#ffe8a0', 2), 4.02, 4.02, z)) }
  plane(c, 7.6, .55, enseigne('映画館 · LE CINÉMA', 'S03', '#c8201c', '#fff', null, 1024, 100), 4.02, 3.6, 0, Math.PI / 2, true)
  plane(c, 3, 1.2, enseigne('映画', '', '#111', '#ff3a3a', null, 256, 128), 2.56, 5.6, 0, Math.PI / 2, true)
  // les affiches dans leurs caissons lumineux, elles défilent
  const cais = []; for (const z of [-3.4, 3.4]) { box(c, .2, 2, 1.4, std('#111'), 2.55, 1.5, z); const p = plane(c, 1.2, 1.8, affiche(AFFICHES_SECOURS[cais.length], cais.length), 2.67, 1.5, z, Math.PI / 2, true); cais.push(p) }
  const guich = grp(g, -2.4, 0, -10.6); box(guich, 1.2, 2.2, 1.2, std('#c8201c'), 0, 1.1, 0); box(guich, .02, .5, .7, em('#ffd88a', .8), .61, 1.4, 0)
  lum(g, '#ffd8a0', 6, 10, -1.6, 3, -5); lum(g, '#ff4a3a', 3, 6, -1.6, 4.5, -5)
  sortie(g, 2, 3.2, -Math.PI / 2, '#f39700', '映画館駅 · S03'); ville(g, 0, -40, 0, 70, 30)
  let liste = AFFICHES_SECOURS.map(t => ({ t })), k = 0, tA = 0; chargerAffiches(ctx, l => liste = l); const pas_ = passants(g, 4, 2.3, -16, 3)
  return { nom: ['映画館 · S03', 'LE CINÉMA', '#f39700', 'S'], scene: g, sol: 'bitume', ambiance: 'rue',
    zones: [[-2.7, 2.2, -16, 4.5]], obst: [[-3, -11.2, -1.8, -10], [1.1, 2.3, 2.6, 4.2]], cam: { off: [1, 3.8, 6.4], look: [-.6, 1.6, -2.2] },
    spawns: { debut: { x: .6, z: 2.4, a: Math.PI }, gare: { x: .6, z: 2.4, a: Math.PI }, sortie: { x: -2.2, z: -5, a: Math.PI / 2 } },
    choses: [
      { x: -2.4, z: -5, r: 1.3, lab: 'ENTRER', act: () => { ctx.sfx.porte(); ctx.aller('salle-cine', 'entree') } },
      { x: -1.8, z: -10.6, r: 1.0, lab: 'LE GUICHET', act: () => ctx.dire(['Deux places au milieu, rang G. Comme toujours.']) },
      versGare(ctx, 1.4, 3.2)],
    cibles: {},
    update(dt, t) { pas_(dt, t); amp.forEach((a, i) => a.material.emissiveIntensity = ((i >> 1) + Math.floor(t * 8)) % 4 === 0 ? 3 : .6); tA += dt; if (tA > 4) { tA = 0; cais.forEach((p, j) => { const f = liste[(k + j) % liste.length]; k++; if (f.url) charger(f.url, tx => { p.material.map = tx; p.material.needsUpdate = true }); else { p.material.map = affiche(f.t, k + j); p.material.needsUpdate = true } }) } } }
})

// ======================= LE CINÉMA, DEDANS : le hall et la salle =======================
enregistrer('salle-cine', ctx => {
  const g = scene(false); g.background = new T.Color('#0a0406'); g.fog = new T.Fog('#0a0406', 16, 40)
  const moq = std('#fff', { map: rep(tex(128, 128, (x, W, H) => { x.fillStyle = '#5a1a22'; x.fillRect(0, 0, W, H); x.fillStyle = '#e8b923'; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) { x.beginPath(); x.arc(i * 16 + 8, j * 16 + 8, 2, 0, 7); x.fill() } }), 4, 6), roughness: 1 })
  piece(g, { x0: -5, x1: 5, z0: -12, z1: 5, h: 4, sol: moq, murs: '#2a0e14' })
  // le hall : le carrousel d'affiches qui tourne sans s'arrêter
  const car = grp(g, 0, 0, 1.6); cyl(car, .25, .25, 3.2, std('#c8a050', { metalness: .8, roughness: .3 }), 0, 1.6, 0, 16); cyl(car, 1.3, 1.3, .1, std('#c8a050', { metalness: .8 }), 0, 3.2, 0, 32)
  const pans = []; for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2, p = grp(car, Math.sin(a) * 1.05, 1.7, Math.cos(a) * 1.05, a); const m = plane(p, .8, 1.2, affiche(AFFICHES_SECOURS[i], i), 0, 0, .02, 0, true); box(p, .86, 1.26, .03, std('#111'), 0, 0, -.01); pans.push(m) }
  lum(g, '#ffd8a0', 4, 6, 0, 3, 1.6)
  // la borne pour choisir le film, et la table des bobines
  const bo = grp(g, -3.4, 0, 3.9); rbox(bo, .6, 1.5, .4, .05, std('#1c1b22'), 0, .75, 0); const be = plane(bo, .46, .62, tex(128, 170, (x, W, H) => { x.fillStyle = '#14102a'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffb21e'; x.font = '700 14px monospace'; x.fillText('映画 · LA BORNE', 8, 22); for (let i = 0; i < 6; i++) { x.fillStyle = ['#e8283a', '#2a6ad6', '#e8b923', '#3a5a3a', '#9b7fe0', '#f39700'][i]; x.fillRect(8 + (i % 3) * 40, 36 + Math.floor(i / 3) * 62, 34, 54) } }), 0, 1.15, .21, 0, true)
  box(g, 1, .75, .6, std('#3a2a1e'), -4.3, .38, .4); for (let i = 0; i < 4; i++) { const r = cyl(g, .18, .18, .05, std('#2a2a2a', { metalness: .6 }), -4.6 + (i % 2) * .4, .8 + Math.floor(i / 2) * .06, .25 + (i % 2) * .25, 20) }
  // le comptoir à pop-corn
  box(g, 2.6, 1.05, .7, std('#c8201c'), 3.4, .53, 3); const pm = grp(g, 4.2, 1.05, 3); box(pm, .6, .7, .5, std('#fff', { transparent: true, opacity: .4 }), 0, .35, 0); for (let i = 0; i < 30; i++) sph(pm, .04, std('#fff6d0'), (Math.random() - .5) * .5, .05 + Math.random() * .3, (Math.random() - .5) * .4)
  box(g, .06, .8, 1.6, em('#ffd88a', .5), 4.95, 2.6, 3); lum(g, '#ffcf8a', 3, 5, 3.4, 2.4, 3)
  // la salle, au fond, avec les rangées de fauteuils rouges et l'écran
  box(g, 10, .2, .3, std('#2a0e14'), 0, 3.9, -3.2); for (const x of [-5, -2.2, 2.2, 5]) box(g, x === -5 || x === 5 ? .1 : .3, 3.9, .3, std('#3a1a1e'), Math.sign(x) * Math.min(4.85, Math.abs(x) + (Math.abs(x) > 3 ? -.15 : 0)), 1.95, -3.2)
  for (let r = 0; r < 5; r++) for (let i = 0; i < 9; i++) { if (i === 4) continue; const x = -3.6 + i * .9, z = -5 - r * 1.1, y = r * .12; box(g, .7, .1 + y * 2, .9, std('#2a0e14'), x, y, z); rbox(g, .6, .3, .55, .06, std('#a01a22', { roughness: 1 }), x, .3 + y * 2, z); rbox(g, .6, .7, .12, .05, std('#a01a22', { roughness: 1 }), x, .65 + y * 2, z + .3) }
  const ecran = plane(g, 8, 3.4, tex(512, 220, (x, W, H) => { x.fillStyle = '#ddd'; x.fillRect(0, 0, W, H) }), 0, 2.3, -11.9, 0, true)
  const proj = new T.SpotLight('#fff6e0', 30, 18, .4, .6); proj.position.set(0, 3.5, 4.8); proj.target.position.set(0, 2.3, -12); g.add(proj, proj.target)
  for (let i = 0; i < 6; i++) { const x = i < 3 ? -4.8 : 4.8; sph(g, .08, em('#ffb070', 1.2), x, 2.6, -4.5 - (i % 3) * 2.5) }
  let liste = AFFICHES_SECOURS.map(t => ({ t })), tA = 0, k = 0; chargerAffiches(ctx, l => { liste = l; pans.forEach((p, j) => charger(l[j % l.length].url, tx => { p.material.map = tx; p.material.needsUpdate = true })) })
  const ecT = tex(512, 220, () => { }), eT = ecT._c.getContext('2d'); ecran.material.map = ecT; let montre_ = null, ecranFilm = false
  return { nom: ['映画館 · S03', 'LE HALL', '#f39700', 'S'], scene: g, sol: 'tatami', ambiance: 'int',
    zones: [[-4.8, 4.8, -3.0, 4.6], [-.4, .4, -9.6, -3]], obst: [[-.6, 1, .6, 2.2], [2.05, 2.6, 4.75, 3.4], [-3.75, 3.65, -3.05, 4.15], [-4.85, .05, -3.75, .75]],
    cam: { off: [0, 5.2, 6.4], look: [0, 1, -2], bornes: [-2, 2, -12, 12] },
    spawns: { debut: { x: 3.6, z: 4.2, a: Math.PI }, entree: { x: 3.6, z: 4.2, a: Math.PI } },
    choses: [
      { x: 3.4, z: 2.2, r: 1.1, lab: 'POP-CORN', act: () => { ctx.action('popcorn'); for (let i = 0; i < 8; i++) ctx.bip(1800 + Math.random() * 1600, i * .06 + Math.random() * .05, .04, .03, 'square'); ctx.dire(['Un grand pot, moitié sucré moitié salé. Je pique dedans.']) } },
      { x: 0, z: 2.8, r: 1.2, lab: 'TOUTES NOS AFFICHES', act: () => ctx.borneCinema() },
      { x: 0, z: -8.8, r: 1.4, lab: 'S’ASSEOIR', act: () => { ctx.action('salle'); if (ctx.filmChoisi) return ctx.dire(['Les lumières baissent. « ' + ctx.filmChoisi.title + ' » commence.']); ctx.dire(['Les lumières baissent. Le projecteur fait son petit bruit. On choisit le film ensemble ?'], () => ctx.borneCinema()) } },
      { x: -3.4, z: 3.2, r: 1.1, lab: 'LA BORNE', act: () => ctx.borneCinema() },
      { x: -4.2, z: .4, r: 1.0, lab: 'LES BOBINES', act: () => ctx.mystere('bobines') },
      { x: 3.8, z: 4.4, r: .8, lab: 'SORTIR', act: () => { ctx.sfx.porte(); ctx.aller('cinema', 'sortie') } }],
    noeuds: [],
    update(dt, t) { if (ctx.filmChoisi && ctx.filmChoisi !== montre_) { montre_ = ctx.filmChoisi; if (montre_.url) { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 435; const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 1024, 435); x.filter = 'blur(18px) brightness(.45)'; x.drawImage(im, 0, -300, 1024, 1024 * im.height / im.width); x.filter = 'none'; const h = 435, w = h * im.width / im.height; x.drawImage(im, (1024 - w) / 2, 0, w, h); const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; ecran.material.map = tx; ecran.material.needsUpdate = true; ecranFilm = true }; im.src = montre_.url } } { const pres = Math.hypot(ctx.pos.x, ctx.pos.z - 1.6) < 2.6; tA += dt; const cible = Math.round(car.rotation.y / (Math.PI / 4)) * (Math.PI / 4); if (pres || tA % 6 > 1.6) car.rotation.y += (cible - car.rotation.y) * Math.min(1, dt * 4); else car.rotation.y += dt * Math.PI / 4 / 1.6 } if (tA > 6) { tA = 0; const p = pans[k % pans.length], f = liste[(k + 8) % liste.length]; k++; if (f.url) charger(f.url, tx => { p.material.map = tx; p.material.needsUpdate = true }) }
      if (ecranFilm) return; const h = (t * 20) % 360; eT.fillStyle = `hsl(${(h + Math.sin(t) * 40) | 0},40%,${55 + Math.sin(t * 3) * 10}%)`; eT.fillRect(0, 0, 512, 220); eT.fillStyle = `hsla(${(h + 180) | 0},50%,30%,.6)`; eT.beginPath(); eT.arc(256 + Math.sin(t * .7) * 150, 110 + Math.cos(t * .5) * 40, 60, 0, 7); eT.fill(); ecT.needsUpdate = true } }
})

// ======================= LE GARAGE ET LE 4x4 (V01) =======================
enregistrer('garage', ctx => {
  const g = scene(false); g.background = new T.Color('#0c0c10')
  piece(g, { x0: -5, x1: 5, z0: -4.5, z1: 4, h: 3.6, sol: std('#5a5a60', { roughness: .8 }), murs: '#8a8a82' })
  for (let i = -4; i <= 4; i += 2) box(g, .1, .02, 8.5, bas('#e8b923'), i, .01, 0)
  // le 4x4
  const v = grp(g, 0, 0, -.6, .3), car = std('#c8b898', { roughness: .45, metalness: .3 })
  rbox(v, 1.9, .8, 4.4, .08, car, 0, .95, 0); rbox(v, 1.8, .8, 2.6, .08, car, 0, 1.75, .35); for (const s of [-1, 1]) box(v, .02, .55, 2.3, std('#1a2a3a', { roughness: .1 }), s * .91, 1.8, .35); box(v, 1.6, .55, .02, std('#1a2a3a', { roughness: .1 }), 0, 1.8, -.96)
  box(v, 1.7, .08, 2.4, std('#222'), 0, 2.2, .35); for (let i = 0; i < 4; i++) box(v, .04, .12, 2.4, std('#222'), -.75 + i * .5, 2.28, .35)
  for (const [x, z] of [[-1, -1.4], [1, -1.4], [-1, 1.4], [1, 1.4]]) { const w = cyl(v, .42, .42, .32, std('#151515', { roughness: .9 }), x, .42, z, 20); w.rotation.z = Math.PI / 2; const j = cyl(v, .2, .2, .34, std('#aaa', { metalness: .8 }), x, .42, z, 12); j.rotation.z = Math.PI / 2 }
  const rs = cyl(v, .4, .4, .25, std('#151515'), 0, 1.1, 2.3, 20); rs.rotation.x = Math.PI / 2
  for (const x of [-.6, .6]) sph(v, .12, em('#fff6d0', 1.2), x, 1.05, -2.2); box(v, 1.4, .3, .05, std('#333'), 0, .95, -2.21)
  defender().then(d => { v.children.forEach(ch => ch.visible = false); v.add(d) }).catch(() => { })
  // l'établi, les outils, les pneus
  box(g, 3, .9, .7, std('#7a5236'), -3.2, .45, -3.9); for (let i = 0; i < 12; i++) box(g, .05, .3, .02, std(['#c8261e', '#888', '#e8b923'][i % 3], { metalness: .6 }), -4.4 + i * .22, 2, -4.44)
  box(g, 3, 1.4, .05, std('#5a4a3a'), -3.2, 2, -4.47); for (let i = 0; i < 3; i++) { const t = put(g, new T.TorusGeometry(.38, .14, 8, 20), std('#151515'), 4.2, .15 + i * .28, -3.6); t.rotation.x = Math.PI / 2 }
  plane(g, 1.8, .5, enseigne('車庫 · V01', 'LE GARAGE', '#00a86b', '#fff', null, 512, 140), 0, 3.1, -4.45, 0, true)
  lum(g, '#fff6e0', 6, 12, 0, 3.4, 0); lum(g, '#ffd8a0', 2, 5, -3.2, 2, -3)
  let vrombit = 0
  return { nom: ['車庫 · V01', 'LE GARAGE', '#00a86b', 'V'], scene: g, sol: 'pierre', ambiance: 'int',
    zones: [[-4.8, 4.8, -3.4, 3.8]], obst: [[-1.6, -3.3, 1.6, 2.1], [-4.75, -4.3, -1.65, -3.5], [3.7, -4.1, 4.7, -3.1]],
    cam: { off: [0, 5, 6.6], look: [0, .8, -1.6], bornes: [-2, 2, -9, 12] },
    spawns: { debut: { x: 3, z: 3, a: Math.PI }, gare: { x: 3, z: 3, a: Math.PI }, auto: { x: 2.2, z: .6, a: -Math.PI / 2 } },
    choses: [
      { x: 1.6, z: .4, r: 1.2, lab: 'CONDUIRE', act: () => { ctx.action('moteur'); vrombit = 2.5; for (let i = 0; i < 10; i++) ctx.bip(55 + i * 4, i * .12, .25, .08, 'sawtooth'); ctx.aller('route', 'debut', ['車 · 4x4', 'EN ROUTE']) } },
      { x: -1.4, z: -2.6, r: 1.0, lab: 'LE GPS', act: () => ctx.partir('voiture.html', 'LE 4x4', '車庫') },
      { x: -3.2, z: -3.0, r: 1.1, lab: 'L’ÉTABLI', act: () => ctx.dire(['Des cartes routières, une boussole, et la liste de nos prochains voyages.']) },
      { x: 3, z: 3.6, r: 1.0, lab: 'LA GARE', act: () => ctx.aller('gare', 'quai', ['赤い糸駅', 'LA GARE']) }],
    noeuds: [], update(dt, t) { if (vrombit > 0) { vrombit -= dt; v.position.y = Math.sin(t * 60) * .01 } } }
})

// ======================= LA RUE DE NOS ADRESSES (V02) =======================
const SEED_ADR = [['s-jahjah', 'Jah Jah', 'resto'], ['s-auxindes', 'Aux Indes', 'resto'], ['s-michi', 'Michi', 'resto'], ['s-kodawari', 'Kodawari Ramen', 'resto'], ['s-kubri', 'Kubri', 'resto'], ['s-baya', 'Chez Baya', 'resto'], ['s-cong', 'Cộng Cà Phê', 'cafe'], ['s-ourhouse', 'Our House', 'resto'], ['s-sette', 'Sette', 'resto'], ['s-chamade', 'La Chamade', 'bar'], ['s-pianovache', 'Le Piano Vache', 'bar'], ['s-lincoln', 'Elysées Lincoln', 'cine']]
const CATC = { resto: '#c8261e', cafe: '#7a4a2a', bar: '#9b7fe0', cine: '#f39700', musee: '#2a6ad6', parc: '#2aa86b' }
enregistrer('adresses', ctx => {
  const g = scene(true), choses = [versGare(ctx, 1.4, 3.2)], zones = [[-2.4, 2.4, -60, 4.5]], obst = [[1.1, 2.3, 2.6, 4.2]]
  sol(g, 10, -64, 6); poteaux(g, 2.9, -60, 4); sortie(g, 2, 3.2, -Math.PI / 2, '#00a86b', '地図駅 · V02'); ville(g, 0, -80, 0, 70, 30)
  const vues = new Set()
  const boutique = (id, nom, cat, i) => { const s = i % 2 ? 1 : -1, z = -2 - Math.floor(i / 2) * 5, c = CATC[cat] || '#5a5a64', b = grp(g, s * 4.8, 0, z)
    box(b, 4.4, 4.5 + (i % 3), 4.6, std(['#d8cfc0', '#c8c0b4', '#e0d8cc', '#b0a090'][i % 4], { roughness: .9 }), 0, (4.5 + (i % 3)) / 2, 0); box(b, .06, 2.2, 2.8, em('#ffe0b0', .7), -s * 2.21, 1.2, 0)
    box(b, .9, .08, 3.4, std(c), -s * 2.6, 2.55, 0); for (let k = 0; k < 6; k++) box(b, .85, .02, .5, std(k % 2 ? c : '#f2efe8'), -s * 2.6, 2.5, -1.4 + k * .56)
    const e = plane(b, 3.4, .55, enseigne(nom.length > 16 ? nom.slice(0, 15) + '…' : nom, (cat || 'lieu').toUpperCase(), '#f4f1ea', '#111', c, 512, 90), -s * 2.25, 3.1, 0, -s * Math.PI / 2, true)
    lum(g, '#ffd8a0', 2, 4, s * 2.4, 1.8, z)
    choses.push({ x: s * 2.2, z, r: 1.3, lab: 'ENTRER', act: () => { ctx.action('adresse'); const E = ctx.E(); E.vu.adr = E.vu.adr || []; if (!E.vu.adr.includes(id)) E.vu.adr.push(id); if (E.vu.adr.length >= 3) ctx.chapEtape('a:adresse3'); ctx.resto = { id, nom, cat, x: s * 2.0, z }; ctx.oublier('resto'); ctx.sfx.porte(); ctx.aller('resto', 'entree', [nom.toUpperCase(), (cat || 'LIEU').toUpperCase()]) } }) }
  let n = 0; SEED_ADR.forEach(([id, nom, cat]) => boutique(id, nom, cat, n++)); const pas_ = passants(g, 6, 2.0, -58, 3)
  ctx.donnees('lieux').then(a => { if (!a) return; const cach = new Set(a.filter(p => p && p.hideSeed).map(p => p.hideSeed)); for (const p of a) if (p && p.name && isFinite(p.lat) && n < 24) boutique(p.id, p.name, p.cat, n++) })
  return { nom: ['地図 · V02', 'NOS ADRESSES', '#00a86b', 'V'], scene: g, sol: 'bitume', ambiance: 'rue', zones, obst, choses, cam: { off: [1, 3.8, 6.4], look: [-.5, 1.4, -2.4] },
    spawns: { debut: { x: .6, z: 2.4, a: Math.PI }, gare: { x: .6, z: 2.4, a: Math.PI }, get resto() { const r = ctx.resto || { x: 0, z: 0 }; return { x: r.x * .8, z: r.z, a: Math.PI } } }, update: (dt, t) => pas_(dt, t),
    entrer() { if (!ctx.E().vu.adresses) { ctx.E().vu.adresses = 1; ctx.sauver(); ctx.dire(['C’est la rue de nos adresses. Chaque endroit qu’on a mis sur la carte a sa devanture ici.', 'Quand on en ajoute une sur la carte, elle apparaît dans la rue.']) } } }
})

// ======================= LA GALERIE (V03) =======================
// nos photos tirées et suspendues à des fils rouges, avec des pinces à linge, comme dans une chambre noire
enregistrer('galerie', ctx => {
  const g = scene(false); g.background = new T.Color('#0e0c0c')
  piece(g, { x0: -5, x1: 5, z0: -4.5, z1: 4, h: 3.4, sol: std('#fff', { map: rep(bois('#6b4a32', '#5a3a26', 12), 3, 3), roughness: .6 }), murs: '#2a2422' })
  const FILS = [-3.2, -1.4, .4], tirages = []
  for (const z of FILS) { const pts = []; for (let i = 0; i <= 30; i++) { const t = i / 30; pts.push(new T.Vector3(-4.9 + 9.8 * t, 2.55 - Math.sin(t * Math.PI) * .18, z)) } g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .008, 5), em('#ff2a3a', 1.2)))
    for (let k = 0; k < 6; k++) { const x = -3.9 + k * 1.56, t = (x + 4.9) / 9.8, y = 2.55 - Math.sin(t * Math.PI) * .18, h = grp(g, x, y, z); const pin = box(h, .03, .1, .025, std('#c8a070'), 0, -.02, 0)
      const cad = grp(h, 0, -.07, 0); box(cad, .66, .5, .005, std('#f4f1ea', { roughness: .9 }), 0, -.27, -.004); const ph = plane(cad, .6, .42, tex(64, 48, (x2, W, H) => { x2.fillStyle = '#2a2a2a'; x2.fillRect(0, 0, W, H) }), 0, -.27, .002, 0, true); ph.material.side = T.DoubleSide; tirages.push({ cad, ph, ph0: k + FILS.indexOf(z) * 6 }) } }
  // des lampes inactiniques rouges, une table lumineuse avec la carte, des bacs de développement
  for (const x of [-3, 0, 3]) { cyl(g, .01, .01, .6, std('#111'), x, 3.1, -1.4, 4); put(g, new T.SphereGeometry(.16, 14, 8, 0, 6.29, 0, 1.6), em('#ff3a2a', 1.1), x, 2.8, -1.4); lum(g, '#ff5a3a', 2.2, 6, x, 2.6, -1.4) }
  lum(g, '#fff2dc', 2.2, 12, 0, 3, 2); for (const z of [-3.2, -1.4, .4]) lum(g, '#fff4e4', 2.6, 6, 0, 3.1, z + .9)
  const tl = grp(g, 2.6, 0, 2.6); box(tl, 1.8, .8, 1, std('#2a2a2a'), 0, .4, 0); box(tl, 1.7, .04, .9, em('#f4f1ea', .8), 0, .82, 0); plane(tl, 1.5, .8, tex(256, 140, (x2, W, H) => { x2.fillStyle = '#e8e4dc'; x2.fillRect(0, 0, W, H); x2.strokeStyle = '#8ab0d8'; x2.lineWidth = 3; x2.beginPath(); for (let i = 0; i < 40; i++) x2.lineTo(i * 7, 70 + Math.sin(i * .4) * 30); x2.stroke(); x2.fillStyle = '#e8283a'; for (const [a, b] of [[40, 60], [120, 90], [200, 50], [160, 110]]) { x2.beginPath(); x2.arc(a, b, 6, 0, 7); x2.fill() } }), 0, .845, 0).rotation.x = -Math.PI / 2
  for (let i = 0; i < 3; i++) box(g, .5, .08, .4, std(['#3a3a3a', '#5a5a5a', '#2a2a2a'][i]), -3.6 + i * .6, .82, 3.0); box(g, 2, .8, .6, std('#3a2a1e'), -3, .4, 3.0)
  box(g, 1.2, 1.1, .5, std('#1a1a1a'), 4.4, .55, -.2); for (let i = 0; i < 6; i++) box(g, .02, .18, .24, std(['#8ab0d8', '#d8b878', '#a8d8b8', '#d8a8d0', '#e8e4dc', '#e8e0a8'][i]), 4.12, .8 + Math.floor(i / 3) * .24, -.5 + (i % 3) * .3)
  box(g, 2, .45, .55, std('#2a2a2a'), -.6, .22, 1.9)
  plane(g, 1.6, .5, enseigne('写真 · V03', 'LA GALERIE', '#2a2422', '#f4f1ea', '#e8283a', 512, 150), 0, 3.0, -4.45, 0, true)
  // les tirages : nos vraies photos, en bonne qualité
  ctx.lesPhotos().then(L => L.slice(0, tirages.length).forEach((p, i) => { const t = tirages[i]; t.p = p; const charge = u => charger(u, tx => { tx.anisotropy = 8; t.ph.material.toneMapped = false; t.ph.material.map = tx; t.ph.material.needsUpdate = true; const a = tx.image.width / tx.image.height || 1.4; const w = a >= 1 ? .6 : .42 * a, h = a >= 1 ? .6 / a : .42; t.ph.scale.set(w / .6, h / .42, 1); t.cad.children[0].scale.set((w + .06) / .66, (h + .08) / .5, 1) }); charge(p.thumb || p.th); ctx.imageEntiere(p).then(u => u && u !== (p.thumb || p.th) && charge(u)) }))
  const choses = FILS.map((z, i) => ({ x: 0, z: z + .7, r: 2.2, lab: 'REGARDER', act: () => { ctx.action('expo'); ctx.album(i * 6) } }))
  return { nom: ['写真 · V03', 'LA GALERIE', '#00a86b', 'V'], scene: g, sol: 'bois', ambiance: 'int',
    zones: [[-4.6, 4.6, -4, 3.8]], obst: [[-1.65, 1.6, .45, 2.2], [1.65, 2.05, 3.55, 3.15], [-4.05, 2.65, -1.95, 3.35], [4.15, -.5, 4.7, .1]], cam: { off: [0, 3.4, 5], look: [0, 1.9, -2], bornes: [-2, 2, -9, 12] },
    spawns: { debut: { x: 3, z: 1.2, a: Math.PI }, gare: { x: 3, z: 1.2, a: Math.PI } },
    choses: [...choses,
      { x: 2.6, z: 1.8, r: 1.1, lab: 'LA CARTE', act: () => ctx.carte() },
      { x: -.6, z: 2.6, r: 1.0, lab: 'S’ASSEOIR', act: () => ctx.dire(['Tu t’assois sur le banc. Il y a personne d’autre, juste nous sur les fils.', 'Y a un petit mot posé sur le banc, de mon écriture. « Dans le présentoir, cherche celle avec le fil. »']) },
      { x: 3.8, z: -.2, r: 1.0, lab: 'LE PRÉSENTOIR', act: () => ctx.mystere('photo') },
      { x: 3, z: 3.6, r: 1.0, lab: 'LA GARE', act: () => ctx.aller('gare', 'quai', ['赤い糸駅', 'LA GARE']) }], noeuds: [],
    update(dt, t) { for (const p of tirages) p.cad.rotation.z = Math.sin(t * .8 + p.ph0) * .04 } }
})

// ======================= LE BELVÉDÈRE (V04) =======================
enregistrer('belvedere', ctx => {
  const g = scene(true); box(g, 12, .2, 9, std('#6a6a72', { roughness: .8 }), 0, -.1, -1); for (const [x, z, w, d] of [[0, -5.5, 12, .1], [-6, -1, .1, 9], [6, -1, .1, 9]]) { box(g, w, 1.1, d, std('#cfe0ea', { transparent: true, opacity: .25 }), x, .55, z); box(g, w || .1, .06, d || .1, std('#888', { metalness: .8 }), x, 1.12, z) }
  const jum = (x, txt) => { const j = grp(g, x, 0, -4.6); cyl(j, .06, .1, 1.1, std('#2a6a5a'), 0, .55, 0, 10); box(j, .5, .25, .3, std('#2a6a5a', { metalness: .4 }), 0, 1.25, 0); for (const s of [-1, 1]) { const o = cyl(j, .07, .07, .2, std('#111'), s * .12, 1.27, -.22, 12); o.rotation.x = Math.PI / 2 } plane(j, .7, .2, enseigne(txt, '', '#f4f1ea', '#111', null, 256, 72), 0, .5, .11, 0, true) }
  jum(-2, 'PARIS'); jum(2, 'TOKYO')
  const lv = grp(g, 0, 0, -2.2); cyl(lv, .08, .12, 1.2, std('#c8a050', { metalness: .8, roughness: .3 }), 0, .6, 0, 10); const tub = cyl(lv, .09, .12, .8, std('#c8a050', { metalness: .8, roughness: .3 }), 0, 1.3, 0, 12); tub.rotation.x = Math.PI / 2.2
  const rose = put(g, new T.CircleGeometry(1.1, 48), new T.MeshStandardMaterial({ map: tex(256, 256, (x, W, H) => { x.fillStyle = '#b8a888'; x.beginPath(); x.arc(128, 128, 126, 0, 7); x.fill(); x.strokeStyle = '#3a2a1a'; x.lineWidth = 3; x.beginPath(); x.arc(128, 128, 110, 0, 7); x.stroke(); x.fillStyle = '#3a2a1a'; x.font = '900 24px serif'; x.textAlign = 'center'; [['N', 0], ['E', 90], ['S', 180], ['O', 270]].forEach(([l, a]) => { const r = a * Math.PI / 180; x.fillText(l, 128 + Math.sin(r) * 92, 136 - Math.cos(r) * 92) }); const r = 332 * Math.PI / 180; x.strokeStyle = '#c8201c'; x.lineWidth = 4; x.beginPath(); x.moveTo(128, 128); x.lineTo(128 + Math.sin(r) * 100, 128 - Math.cos(r) * 100); x.stroke(); x.fillStyle = '#c8201c'; x.font = '800 15px sans-serif'; x.fillText('PARIS 332°', 128 + Math.sin(r) * 60 - 10, 128 - Math.cos(r) * 60) }), roughness: .8 }), 0, .015, -.6); rose.rotation.x = -Math.PI / 2
  // à l'horizon, d'un côté la tour Eiffel, de l'autre la tour de Tokyo
  const silh = (x, rouge) => { const t = grp(g, x, 0, -60); const m = std(rouge ? '#e8402a' : '#2a2a3a', { emissive: rouge ? '#a02010' : '#000', emissiveIntensity: .4 }); put(t, new T.ConeGeometry(4, 18, 4), m, 0, 9, 0); put(t, new T.ConeGeometry(1.2, 8, 4), m, 0, 21, 0); for (let i = 0; i < 6; i++) sph(t, .25, em('#ffd88a', 2), 0, 5 + i * 3.5, .5) }
  silh(-18, false); silh(18, true)
  ville(g, 0, -55, 0, 160, 30); plane(g, 2, .5, enseigne('景色 · V04', 'LE BELVÉDÈRE', '#14102a', '#fff', '#00a86b', 512, 130), 0, 1.6, -5.45, 0, true)
  return { nom: ['景色 · V04', 'LE BELVÉDÈRE', '#00a86b', 'V'], scene: g, sol: 'pierre', ambiance: 'toit',
    zones: [[-5.6, 5.6, -5, 3.2]], obst: [[-2.3, -4.9, -1.7, -4.3], [1.7, -4.9, 2.3, -4.3], [-.2, -2.4, .2, -2]], cam: { off: [0, 3.4, 6.4], look: [0, 2, -4] },
    spawns: { debut: { x: 0, z: 2.6, a: Math.PI }, gare: { x: 0, z: 2.6, a: Math.PI } },
    choses: [
      { x: -2, z: -3.8, r: 1.0, lab: 'REGARDER', act: () => { ctx.action('jumelles'); ctx.dire(['Paris. Quelque part là-dedans il y a ma fenêtre.'], () => ctx.partir('vues.html', 'LES DEUX VUES', '景色')) } },
      { x: 2, z: -3.8, r: 1.0, lab: 'REGARDER', act: () => { ctx.action('jumelles'); ctx.dire(['Tokyo. La tour est allumée en orange ce soir.'], () => ctx.partir('vues.html', 'LES DEUX VUES', '景色')) } },
      { x: 0, z: -1.5, r: .9, lab: 'LA LONGUE-VUE', act: () => ctx.mystere('jumelles') },
      { x: 0, z: 2.9, r: 1.1, lab: 'LA GARE', act: () => ctx.aller('gare', 'quai', ['赤い糸駅', 'LA GARE']) }], noeuds: [] }
})

// ======================= LE HALL DE L'ANNÉE (M03) =======================
enregistrer('annee', ctx => {
  const g = scene(false); g.background = new T.Color('#0c0a14')
  piece(g, { x0: -6, x1: 6, z0: -5, z1: 4, h: 6, sol: std('#fff', { map: rep(carrelage('#e8e4da', '#c8c0b0'), 4, 4), roughness: .3 }), murs: '#d8d0c0' })
  // le grand tableau : les mois de son année au Japon, qui s'allument jour après jour
  const MOIS = ['SEPT', 'OCT', 'NOV', 'DÉC', 'JANV', 'FÉVR', 'MARS', 'AVRIL', 'MAI', 'JUIN', 'JUIL'], D0 = [2026, 9]
  const tab = tex(1024, 420, (x, W, H) => { const t = ctx.A.tokyo(); x.fillStyle = '#14102a'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffb21e'; x.font = '700 30px monospace'; x.fillText('年 · NOTRE ANNÉE · TOKYO ⇄ PARIS', 30, 46)
    MOIS.forEach((m, i) => { const a = D0[0] + Math.floor((D0[1] - 1 + i) / 12), mm = (D0[1] - 1 + i) % 12 + 1, passe = t.a > a || (t.a === a && t.m > mm), cur = t.a === a && t.m === mm, cx = 30 + (i % 6) * 162, cy = 80 + Math.floor(i / 6) * 166
      x.fillStyle = passe ? '#e8283a' : cur ? '#ffb21e' : '#2a2640'; x.fillRect(cx, cy, 150, 150); x.fillStyle = '#fff'; x.font = '900 34px monospace'; x.fillText(m, cx + 12, cy + 44); x.font = '700 20px monospace'; x.fillText(String(a), cx + 12, cy + 72)
      if (cur) { const n = new Date(a, mm, 0).getDate(); for (let d = 0; d < n; d++) { x.fillStyle = d < t.j ? '#fff' : '#ffffff40'; x.fillRect(cx + 12 + (d % 8) * 16, cy + 86 + Math.floor(d / 8) * 14, 12, 10) } } }) })
  plane(g, 9, 3.7, tab, 0, 3, -4.93, 0, true); lum(g, '#fff2dc', 4, 12, 0, 4.5, -2)
  for (const x of [-4, 4]) { box(g, 2, .45, .6, std('#3a3842'), x, .22, 0); plante(g, x * 1.3, -4.2, 1.4) }
  const horl = grp(g, 0, 5.4, -4.9); cyl(horl, .5, .5, .1, std('#f4f1ea'), 0, 0, 0, 32).rotation.x = Math.PI / 2
  return { nom: ['年 · M03', 'NOTRE ANNÉE', '#9b7fe0', 'M'], scene: g, sol: 'pierre', ambiance: 'gare',
    zones: [[-5.8, 5.8, -4.3, 3.8]], obst: [[-5.05, -.35, -2.95, .35], [2.95, -.35, 5.05, .35]], cam: { off: [0, 4.6, 7.4], look: [0, 2, -3] },
    spawns: { debut: { x: 0, z: 3, a: Math.PI }, gare: { x: 0, z: 3, a: Math.PI } },
    choses: [
      { x: 0, z: -4, r: 1.6, lab: 'LE TABLEAU', act: () => ctx.dire(['Chaque case rouge c’est un mois de passé. On y est presque.'], () => ctx.partir('index.html', 'NOTRE ANNÉE', '年')) },
      { x: 0, z: 3.6, r: 1.1, lab: 'LA GARE', act: () => ctx.aller('gare', 'quai', ['赤い糸駅', 'LA GARE']) }],
    noeuds: [], minute() { redraw(tab) } }
})

// ======================= LE SANCTUAIRE =======================
enregistrer('sanctuaire', ctx => {
  const g = scene(true), S = ctx.A.saison()
  const gravier = rep(tex(128, 128, (x, W, H) => { x.fillStyle = '#b8b0a0'; x.fillRect(0, 0, W, H); for (let i = 0; i < 1200; i++) { x.fillStyle = `rgba(0,0,0,${Math.random() * .12})`; x.fillRect(Math.random() * W, Math.random() * H, 2, 2) } }), 8, 10)
  box(g, 16, .1, 22, std('#fff', { map: gravier, roughness: 1 }), 0, -.05, -6); for (let z = 3; z > -12; z -= .9) box(g, 1.6, .04, .7, std('#8a8682'), 0, .02, z)
  // le torii
  const to = grp(g, 0, 0, 3.6); for (const x of [-1.8, 1.8]) cyl(to, .16, .18, 4, std('#d8401e'), x, 2, 0, 12); box(to, 4.8, .24, .3, std('#1a1a1a'), 0, 4.1, 0); box(to, 4.2, .18, .22, std('#d8401e'), 0, 3.55, 0)
  // le pavillon principal
  const h = grp(g, 0, 0, -13); box(h, 7, .6, 5, std('#7a7672'), 0, .3, 0); for (const x of [-3, -1, 1, 3]) cyl(h, .16, .16, 3, std('#c83a1e'), x, 2.1, 2.2, 10); box(h, 6.6, 2.6, 4, std('#c8a070'), 0, 1.9, -.2)
  const toit = put(h, new T.ConeGeometry(5.6, 2, 4), std('#2a3a3a', { roughness: .6 }), 0, 4.4, 0); toit.rotation.y = Math.PI / 4; toit.scale.set(1.3, 1, .9)
  box(h, 1.6, .6, .8, std('#6b4226'), 0, .9, 3); for (let i = 0; i < 6; i++) box(h, .02, .5, .7, std('#3a2a1e'), -.7 + i * .28, 1.25, 3)
  const corde = cyl(h, .05, .05, 2.4, std('#e8d8b0'), 0, 2.6, 2.6, 6); const suzu = sph(h, .2, std('#e8c050', { metalness: .9, roughness: .2 }), 0, 3.8, 2.6)
  // les komainu, les lanternes de pierre
  for (const x of [-2.4, 2.4]) { const k = grp(g, x, 0, -8.6); box(k, .7, .6, .7, std('#8a8682'), 0, .3, 0); sph(k, .3, std('#9a9690'), 0, .85, 0).scale.set(1, 1.2, 1.1); sph(k, .2, std('#9a9690'), 0, 1.2, .15) }
  for (const z of [1, -3, -7]) for (const x of [-2.2, 2.2]) { const l = grp(g, x, 0, z); cyl(l, .14, .22, 1, std('#9a9690'), 0, .5, 0, 8); box(l, .4, .4, .4, em('#ffd8a0', .6), 0, 1.2, 0); put(l, new T.ConeGeometry(.36, .3, 4), std('#9a9690'), 0, 1.55, 0).rotation.y = Math.PI / 4 }
  lum(g, '#ffd0a0', 4, 9, 0, 2.5, -2); lum(g, '#ffd0a0', 4, 9, 0, 3, -9)
  // l'omikuji, le mur d'ema, la boutique d'omamori
  const om = grp(g, 4.2, 0, -5); box(om, 1.2, .1, .5, std('#6b4226'), 0, 1.1, 0); for (let i = 0; i < 18; i++) box(om, .03, .12, .03, std('#f4f1ea'), -.5 + (i % 9) * .12, 1.2, -.1 + Math.floor(i / 9) * .2); for (const x of [-.55, .55]) box(om, .06, 1.1, .06, std('#6b4226'), x, .55, 0)
  const em_ = grp(g, -4.4, 0, -4.5, Math.PI / 2); box(em_, 2.4, 1.4, .1, std('#6b4226'), 0, 1.3, 0); for (let i = 0; i < 20; i++) { const p = box(em_, .2, .14, .02, std('#d8b880'), -1 + (i % 7) * .32, .8 + Math.floor(i / 7) * .35, .07); p.rotation.z = (Math.sin(i) * .2) }
  const bo = grp(g, 4.4, 0, -10, -Math.PI / 2); box(bo, 3, 2.4, 1.6, std('#c8a070'), 0, 1.2, 0); box(bo, 2.4, .8, .02, em('#ffe0b0', .6), 0, 1.3, .81); put(bo, new T.ConeGeometry(2.4, .8, 4), std('#2a3a3a'), 0, 2.8, 0).rotation.y = Math.PI / 4
  // les clochettes à vent, sur une petite potence
  const pot = grp(g, -4.4, 0, -1.6); box(pot, .08, 2.4, .08, std('#6b4226'), 0, 1.2, 0); box(pot, 1, .06, .06, std('#6b4226'), .4, 2.35, 0); const furins = []; for (let i = 0; i < 4; i++) { const f = sph(pot, .09, std('#e8f4ff', { transparent: true, opacity: .7 }), .1 + i * .24, 2.1, 0); box(pot, .01, .22, .05, std(['#ff6a8a', '#6ac8ff', '#ffd45a', '#7dff9a'][i]), .1 + i * .24, 1.88, 0); furins.push(f) }
  // les cerisiers : verts, roses au printemps
  const arbres = []; for (const [x, z] of [[-5, 0], [5, 1], [-5.5, -8], [5.6, -6], [-3.4, -11]]) { const a = grp(g, x, 0, z); cyl(a, .2, .3, 2.6, std('#4a3428'), 0, 1.3, 0, 8); for (let i = 0; i < 10; i++) sph(a, .7, std(S.sakura ? '#ffc0d8' : S.momiji ? '#d85a2a' : (S.neige ? '#e8f0f4' : '#3a6a3a'), { roughness: 1 }), Math.cos(i * 2.4) * .9, 2.8 + (i % 3) * .4, Math.sin(i * 2.4) * .9); arbres.push(a) }
  const sortieM = grp(g, 6.4, 0, 2.6); box(sortieM, .1, 2.4, .1, std('#55525e'), 0, 1.2, 0); plane(sortieM, 1.2, .35, enseigne('神社駅 · M02', '↓ LA GARE', '#f4f1ea', '#111', '#9b7fe0', 512, 130), 0, 2.5, .06, 0, true)
  let son = 0
  return { nom: ['神社', 'LE SANCTUAIRE', '#9b7fe0', 'M'], scene: g, sol: 'pierre', ambiance: 'toit',
    zones: [[-5, 6.6, -10.6, 3.2]], obst: [[-3.5, -10.6, 3.5, -10.4], [-2.8, -8.95, -2.05, -8.25], [2.05, -8.95, 2.8, -8.25], [3.55, -5.3, 4.85, -4.7], [-4.6, -5.8, -4.2, -3.2], [3.6, -11.6, 5.2, -8.4], [-5.3, -.3, -4.7, .3], [4.7, .7, 5.3, 1.3], [-5.8, -8.3, -5.2, -7.7], [5.3, -6.3, 5.9, -5.7]],
    cam: { off: [0, 3.8, 6.6], look: [0, 1.6, -2.6] },
    spawns: { debut: { x: 0, z: 2.4, a: Math.PI }, rue: { x: 0, z: 2.4, a: Math.PI }, gare: { x: 5.6, z: 2, a: Math.PI } },
    choses: [
      { x: 0, z: -9.6, r: 1.0, lab: 'LA CLOCHE', act: () => { son = 2; [392, 523, 659, 784].forEach((f, i) => ctx.bip(f, i * .05, 2, .04, 'triangle')); ctx.action('cloche') } },
      { x: -.9, z: -9.6, r: .8, lab: 'OFFRANDE', act: () => ctx.saisen() },
      { x: 3.6, z: -5, r: 1.1, lab: 'OMIKUJI', act: () => ctx.omikuji() },
      { x: -3.8, z: -4.5, r: 1.2, lab: 'LES EMA', act: () => { const l = ctx.E().ema.slice(0, 3).map(e => '« ' + e.t + ' »'); ctx.dire(l.length ? ['Les plaques de vœux s’entrechoquent un peu. Les tiennes sont là.', ...l] : ['Le mur des vœux. Il manque le tien.'], () => ctx.ema()) } },
      { x: 3.4, z: -9.4, r: 1.2, lab: 'OMAMORI', act: () => ctx.omamori() },
      { x: -3.8, z: -1.6, r: 1.0, lab: 'LES CLOCHETTES', act: () => ctx.mystere('cloches') },
      { x: 0, z: 3.0, r: 1.1, lab: 'LA RUE', act: () => ctx.aller('rue', 'sanctuaire', ['家', 'LA MAISON']) },
      { x: 5.8, z: 2.4, r: 1.0, lab: 'LA GARE', act: () => ctx.aller('gare', 'quai', ['赤い糸駅', 'LA GARE']) }],
    cibles: { sakura: () => arbres[1].position.clone().add(new T.Vector3(0, 2.8, 0)) }, noeuds: [],
    entrer() { if (!ctx.E().vu.sanctuaire) { ctx.E().vu.sanctuaire = 1; ctx.sauver(); ctx.dire(['Le petit sanctuaire du quartier. La cloche pour saluer, l’omikuji pour ta fortune, et le mur des vœux.', 'Les pièces de 5 yen que tu gagnes, c’est ici et au konbini qu’elles servent.']) } },
    update(dt, t) { furins.forEach((f, i) => f.position.x = .1 + i * .24 + Math.sin(t * 1.3 + i) * .03); if (son > 0) { son -= dt; corde.rotation.z = Math.sin(t * 10) * .15 * son; suzu.position.x = Math.sin(t * 10) * .1 * son } } }
})

// ======================= LE PLANÉTARIUM, DEDANS =======================
enregistrer('planetarium-int', ctx => {
  const g = scene(false); g.background = new T.Color('#05040c'); g.fog = null
  const R = 9
  box(g, 2 * R, .1, 2 * R, std('#1a1630', { roughness: 1 }), 0, -.05, 0)
  const mur = cyl(g, R, R, 1.6, std('#2a2440'), 0, .8, 0, 48); mur.material.side = T.BackSide
  const voute = put(g, new T.SphereGeometry(R, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2), new T.MeshBasicMaterial({ color: '#0a0818', side: T.BackSide }), 0, 1.6, 0)
  // le ciel projeté : des étoiles et quelques constellations, sur une coupole qui tourne
  const ciel = grp(g, 0, 1.6, 0); const pts = [], col = []
  for (let i = 0; i < 1500; i++) { const u = Math.random() * 6.28, v = Math.random() * 1.45, r = R - .15; pts.push(r * Math.cos(u) * Math.cos(v), r * Math.sin(v), r * Math.sin(u) * Math.cos(v)); const k = .5 + Math.random() * .5; col.push(k, k, k * (.9 + Math.random() * .1)) }
  const gs = new T.BufferGeometry(); gs.setAttribute('position', new T.Float32BufferAttribute(pts, 3)); gs.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  const etoiles = new T.Points(gs, new T.PointsMaterial({ size: .07, vertexColors: true, transparent: true })); ciel.add(etoiles)
  const dir = (az, h) => new T.Vector3((R - .2) * Math.cos(az) * Math.cos(h), (R - .2) * Math.sin(h), (R - .2) * Math.sin(az) * Math.cos(h))
  const CONST = { orion: [[.2, .5], [.35, .52], [.27, .62], [.26, .7], [.28, .78], [.18, .85], [.38, .86]], cassiopee: [[2.2, .9], [2.35, .98], [2.48, .92], [2.6, 1.0], [2.75, .93]], pleiades: [[1.1, .7], [1.13, .72], [1.15, .69], [1.12, .67], [1.17, .71], [1.1, .73]], cygne: [[4, 1.1], [4, .9], [4, .7], [3.8, .9], [4.2, .9]] }
  const lignes = []
  for (const [k, l] of Object.entries(CONST)) { const p = l.map(([a, h]) => dir(a, h)); for (const v of p) { const s = sph(ciel, .06, new T.MeshBasicMaterial({ color: '#fff8e0' }), v.x, v.y, v.z) } const ln = new T.Line(new T.BufferGeometry().setFromPoints(k === 'pleiades' ? [] : k === 'cygne' ? [p[0], p[1], p[2], p[1], p[3], p[1], p[4]] : p), new T.LineBasicMaterial({ color: '#6ac8ff', transparent: true, opacity: 0 })); ciel.add(ln); lignes.push(ln) }
  // la Voie lactée
  const vl = []; for (let i = 0; i < 900; i++) { const u = i / 900 * 6.28, v = .6 + Math.sin(u * 2) * .25 + (Math.random() - .5) * .18; vl.push(...dir(u, v).toArray()) } const gv = new T.BufferGeometry(); gv.setAttribute('position', new T.Float32BufferAttribute(vl, 3)); ciel.add(new T.Points(gv, new T.PointsMaterial({ color: '#b8b0ff', size: .05, transparent: true, opacity: .5 })))
  // le projecteur au centre
  const pr = grp(g, 0, 0, 0); cyl(pr, .5, .7, .9, std('#2a2a34', { metalness: .6 }), 0, .45, 0, 16); cyl(pr, .12, .12, 1.4, std('#3a3a44', { metalness: .7 }), 0, 1.5, 0, 12)
  for (const s of [-1, 1]) { const b = sph(pr, .45, std('#1a1a22', { metalness: .7, roughness: .3 }), s * .55, 2.2, 0); for (let i = 0; i < 14; i++) sph(b, .05, em('#ffe8a0', 1.5), Math.cos(i) * .42 * (i % 2 ? 1 : .8), Math.sin(i * 1.7) * .3, Math.sin(i) * .42) }
  // les fauteuils inclinables, en cercles
  for (const r of [3.2, 5.0, 6.8]) { const n = Math.round(r * 2.2); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; if (Math.abs(Math.sin(a)) < .2 && Math.cos(a) > 0) continue; const f = grp(g, Math.cos(a) * r, 0, Math.sin(a) * r, -a - Math.PI / 2); rbox(f, .6, .35, .6, .06, std('#3a2a6a', { roughness: 1 }), 0, .35, 0); const d = rbox(f, .6, .75, .14, .06, std('#3a2a6a', { roughness: 1 }), 0, .75, .3); d.rotation.x = .6 } }
  const veil = new T.HemisphereLight('#8a7cff', '#1a1020', .6); g.add(veil); const sol_ = lum(g, '#ffb070', 1.2, 10, 0, .3, 0)
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; sph(g, .05, em('#ff9a5a', 1.2), Math.cos(a) * (R - .1), .2, Math.sin(a) * (R - .1)) }
  let seance = 0, vitesse = .01
  const PAROLES = ['Les lumières s’éteignent. Le ciel d’hiver tourne au-dessus de toi.', 'Là, les trois étoiles alignées, c’est la ceinture d’Orion. On la voit de Paris et de Tokyo en même temps.', 'Le petit amas tout serré, ce sont les Pléiades. Au Japon on les appelle Subaru.', 'Plus haut, le W de Cassiopée. Et le Cygne qui vole le long de la Voie lactée.', 'Peu importe où on est, on a le même ciel au-dessus de la tête.']
  return { nom: ['星座 · F03', 'DANS LE PLANÉTARIUM', '#e8283a', 'F'], scene: g, sol: 'tatami', ambiance: 'int',
    zones: [[-1.5, 1.5, 2, 8.4], [-8, 8, -1.2, 1.2], [-2.4, 2.4, -2.4, 2.4]], obst: [[-.75, -.75, .75, .75]],
    cam: { off: [0, 3.2, 5.6], look: [0, 2.6, -4] },
    spawns: { debut: { x: 0, z: 7.6, a: Math.PI }, entree: { x: 0, z: 7.6, a: Math.PI } },
    choses: [
      { x: 0, z: 2.4, r: 1.4, lab: 'LA SÉANCE', act: () => { if (seance > 0) return; ctx.action('seance'); seance = 1; [262, 330, 392, 523].forEach((f, i) => ctx.bip(f, i * .6, 2.4, .03, 'triangle')); ctx.dire(PAROLES, () => { seance = 0 }) } },
      { x: 1.4, z: -1.2, r: 1.0, lab: 'LE PROJECTEUR', act: () => ctx.mystere('projecteur') },
      { x: -1.4, z: -1.2, r: 1.0, lab: 'LES CONSTELLATIONS', act: () => ctx.partir('carnet.html', 'LES CONSTELLATIONS', '星座') },
      { x: 0, z: 8.2, r: 1.1, lab: 'SORTIR', act: () => { ctx.sfx.porte(); ctx.aller('planetarium', 'sortie') } }],
    noeuds: [],
    update(dt, t) { const c = seance ? 1 : 0; vitesse += ((seance ? .06 : .008) - vitesse) * dt; ciel.rotation.y += vitesse * dt; veil.intensity += ((seance ? .08 : .6) - veil.intensity) * dt * 2; sol_.intensity += ((seance ? .2 : 1.2) - sol_.intensity) * dt * 2; for (const l of lignes) l.material.opacity += ((seance ? .7 : .12) - l.material.opacity) * dt; pr.rotation.y += dt * (seance ? .3 : .05) } }
})
