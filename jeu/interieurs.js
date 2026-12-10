// Les intérieurs : la poste, le konbini, et chacune de nos adresses.
import * as T from 'three'
import { enregistrer, scene, ctx as C0 } from './moteur.js?v=1796941954'
import { creer, animer } from './perso.js?v=1796941954'
import { std, bas, em, put, box, rbox, cyl, sph, grp, tex, plane, lum, rep, bois, carrelage, piece, table, chaise, tabouret, plante, etagere, lampe, enseigne, cadre, tapis } from './kit.js?v=1796941954'

// ======================= LA POSTE, DEDANS =======================
enregistrer('poste-int', ctx => {
  const g = scene(false); g.background = new T.Color('#100e12')
  piece(g, { x0: -5, x1: 5, z0: -4, z1: 4, h: 3, sol: std('#fff', { map: rep(carrelage('#e8e4da', '#d0c8b8'), 4, 4), roughness: .4 }), murs: '#f2efe8' })
  box(g, 10, .4, .04, std('#c8201c'), 0, 2.6, -3.93)
  // le guichet et le postier
  box(g, 4, 1.1, .7, std('#c8b898'), 1.2, .55, -2.4); box(g, 4, .05, .8, std('#8a6038'), 1.2, 1.12, -2.4); for (const x of [-.4, 1.2, 2.8]) box(g, .04, 1, .02, std('#cfe0ea', { transparent: true, opacity: .35 }), x, 1.6, -2.1)
  const po = creer({ peau: '#eac4a2', coiffure: 'courts', cheveux: '#3a2418', haut: 'chemise', hautC: '#2a4a7a', basC: '#1c1b22', tete: 'casquette', teteC: '#2a4a7a', cou: 'rien', lunettes: 'rondes' }, false); po.position.set(1.2, 0, -3.1); g.add(po)
  const tampon = cyl(g, .05, .06, .12, std('#3a2a1e'), 1.6, 1.2, -2.4, 10)
  // le mur des casiers postaux, dont un fermé par un cadenas
  for (let r = 0; r < 5; r++) for (let k = 0; k < 6; k++) { const x = -4.95, z = -3.2 + k * .5, y = .5 + r * .42; box(g, .06, .38, .46, std('#c8a050', { metalness: .7, roughness: .35 }), x + .03, y, z); box(g, .02, .06, .1, std('#3a2a1a'), x + .07, y + .1, z) }
  const cad = box(g, .05, .1, .08, std('#e8c050', { metalness: .9, roughness: .2 }), -4.86, 1.42, -2.2)
  plane(g, .5, .16, enseigne('私書箱', 'CASIERS', '#2a4a7a', '#fff', null, 256, 80), -4.93, 2.7, -2.0, Math.PI / 2, true)
  // une carte postale punaisée, avec son cachet
  plane(g, .42, .28, tex(256, 170, (x, W, H) => { x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, W, H); x.fillStyle = '#c8201c'; x.fillRect(W - 60, 10, 46, 56); x.strokeStyle = '#2a2a6a'; x.lineWidth = 3; x.beginPath(); x.arc(W - 70, 70, 34, 0, 7); x.stroke(); x.fillStyle = '#2a2a6a'; x.font = '700 18px monospace'; x.textAlign = 'center'; x.fillText('25·11', W - 70, 76); x.textAlign = 'left'; x.fillStyle = '#333'; x.font = 'italic 20px Georgia'; x.fillText('Bon anniversaire', 16, 110); x.fillText('ma Lina', 16, 138) }), 2.2, 1.7, -3.93, 0)
  // le présentoir de cartes, la machine à timbres, la banquette
  for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) box(g, .02, .2, .14, std(['#8ab0d8', '#e8a8a0', '#a8d8b8', '#e8d8a0'][(i + k) % 4]), 4.93, .9 + i * .3, 1 + k * .2)
  const ma = grp(g, 4.6, 0, -1.4, -Math.PI / 2); box(ma, .8, 1.6, .5, std('#c8201c'), 0, .8, 0); box(ma, .5, .3, .02, em('#7dff9a', .5), 0, 1.25, .26)
  rbox(g, 2, .45, .55, .05, std('#2a4a7a', { roughness: 1 }), -1.4, .23, 2.4); lum(g, '#fff2dc', 5, 10, 0, 2.7, 0)
  plane(g, 2, .5, enseigne('〒 郵便局', 'LA POSTE', '#c8201c', '#fff', null, 512, 120), 1.2, 2.3, -3.9, 0, true)
  return { nom: ['郵便局 · F01', 'DANS LA POSTE', '#e8283a', 'F'], scene: g, sol: 'pierre', ambiance: 'int',
    zones: [[-4.6, 4.6, -1.7, 3.6]], obst: [[-2.45, 2.1, -.35, 2.7], [4.3, -1.8, 4.9, -1]], cam: { off: [0, 5, 6.2], look: [0, 1, -1.6], bornes: [-2, 2, -9, 12] },
    spawns: { debut: { x: 3.4, z: 3, a: Math.PI }, entree: { x: 3.4, z: 3, a: Math.PI } },
    choses: [
      { x: 1.2, z: -1.5, r: 1.2, lab: 'LE GUICHET', act: () => { ctx.action('guichet'); ctx.bip(160, 0, .12, .1, 'square'); ctx.dire(['Le postier tamponne, deux coups secs. Il te tend nos lettres.'], () => ctx.lettres()) } },
      { x: -4.3, z: -2.2, r: 1.0, lab: 'LE CADENAS', act: () => ctx.mystere('casier') },
      { x: 2.2, z: -1.6, r: .9, lab: 'LA CARTE', act: () => ctx.dire(['Une carte postale punaisée au mur. Le cachet dit 25·11, et derrière c’est écrit « Bon anniversaire ma Lina ».']) },
      { x: 4.2, z: 1.3, r: 1.0, lab: 'ÉCRIRE', act: () => ctx.partir('journal.html', 'LE FIL ROUGE', '赤い糸') },
      { x: 3.4, z: 3.5, r: .9, lab: 'SORTIR', act: () => { ctx.sfx.porte(); ctx.aller('poste', 'sortie') } }],
    noeuds: [], update(dt, t) { po.rotation.y = Math.sin(t * .4) * .3; po.userData.bras[1].rotation.x = -1.2 + Math.abs(Math.sin(t * 2)) * .4; animer(po, 0, 0, t) } }
})

// ======================= LE KONBINI =======================
enregistrer('konbini', ctx => {
  const g = scene(false); g.background = new T.Color('#0a0c0a')
  piece(g, { x0: -5, x1: 5, z0: -4, z1: 4, h: 3, sol: std('#fff', { map: rep(carrelage('#f4f4f0', '#e8e8e2'), 5, 5), roughness: .25 }), murs: '#f4f4f0' })
  box(g, 10, .35, .04, std('#2aa86b'), 0, 2.7, -3.93); box(g, 10, .12, .04, std('#f39700'), 0, 2.48, -3.93)
  const rayon = (x, z, ry) => { const r = grp(g, x, 0, z, ry); box(r, 2.4, 1.5, .5, std('#e8e8e2'), 0, .75, 0); for (let e = 0; e < 4; e++) { box(r, 2.4, .03, .5, std('#cfcfc8'), 0, .3 + e * .38, 0); for (let i = 0; i < 10; i++) box(r, .18, .22, .3, std(['#e8283a', '#2a6ad6', '#e8b923', '#f2efe8', '#2aa86b', '#f39700', '#9b7fe0'][(i * 3 + e * 5) % 7], { roughness: .6 }), -1.05 + i * .23, .43 + e * .38, .05) } }
  rayon(-1.6, -.6, 0); rayon(1.6, -.6, 0); rayon(-1.6, 1.4, 0)
  // les frigos lumineux au fond
  for (let i = 0; i < 5; i++) { box(g, 1.2, 2.2, .6, std('#cfd2d8', { metalness: .4 }), -3.6 + i * 1.25, 1.1, -3.6); box(g, 1.1, 2, .02, em('#eaffff', .5), -3.6 + i * 1.25, 1.1, -3.29); for (let e = 0; e < 4; e++) for (let k = 0; k < 5; k++) cyl(g, .05, .05, .22, std(['#e8283a', '#2a6ad6', '#f2efe8', '#2aa86b'][(k + e + i) % 4]), -4 + i * 1.25 + k * .18, .45 + e * .48, -3.45, 8) }
  // la caisse, le présentoir chaud, les capsules
  box(g, 2.2, 1, .7, std('#f2efe8'), 3, .5, 2.4); box(g, .5, .4, .4, std('#222'), 3.6, 1.2, 2.4); const chaud = box(g, .9, .5, .5, em('#ffb24a', .5), 2.3, 1.25, 2.4)
  const ve = creer({ peau: '#eac4a2', coiffure: 'queue', cheveux: '#3a2418', haut: 't-shirt', hautC: '#2aa86b', basC: '#1c1b22', cou: 'rien' }, false); ve.position.set(3, 0, 3.3); ve.rotation.y = Math.PI; g.add(ve)
  for (let i = 0; i < 3; i++) { const m2 = grp(g, 4.6, 0, -1.4 + i * .7, -Math.PI / 2); box(m2, .55, .65, .5, std(['#e8283a', '#2a6ad6', '#e8b923'][i]), 0, .33, 0); sph(m2, .24, new T.MeshStandardMaterial({ color: '#fff', transparent: true, opacity: .35, roughness: .1 }), 0, .88, 0); for (let k = 0; k < 6; k++) sph(m2, .06, std(['#ff6a8a', '#ffd45a', '#6ac8ff'][k % 3]), Math.sin(k) * .1, .8 + (k % 3) * .06, Math.cos(k) * .1) }
  for (let x = -4; x <= 4; x += 2) box(g, 1.2, .04, .3, em('#ffffff', 1.4), x, 2.97, 0); lum(g, '#f4fff8', 8, 14, 0, 2.8, 0)
  const ACHATS = [['Un onigiri au saumon et un thé au lait, comme d’hab.'], ['Un nikuman tout chaud. Fais attention c’est brûlant.'], ['Des mochi, et un magazine de photo.'], ['Une glace, même en hiver.'], ['Un bento et des baguettes. La vendeuse demande s’il faut le réchauffer.'], ['Des chips au wasabi. Tu me diras.']]
  return { nom: ['コンビニ', 'LE KONBINI', '#2aa86b', 'M'], scene: g, sol: 'pierre', ambiance: 'int',
    zones: [[-4.6, 4.6, -3, 3.6]], obst: [[-2.85, -.9, -.35, -.3], [.35, -.9, 2.85, -.3], [-2.85, 1.1, -.35, 1.7], [1.85, 2.0, 4.15, 2.8], [4.3, -1.7, 4.9, .3]], cam: { off: [0, 5.2, 6], look: [0, 1, -1.4], bornes: [-2, 2, -9, 12] },
    spawns: { debut: { x: 0, z: 3, a: Math.PI }, entree: { x: 0, z: 3, a: Math.PI } },
    choses: [
      { x: 3, z: 1.6, r: 1.2, lab: 'LA CAISSE', act: () => { ctx.sfx.piece(); ctx.dire(ACHATS[(ctx.E().cpt.konbini || 0) % ACHATS.length]); ctx.action('konbini') } },
      { x: 4.0, z: -.7, r: 1.2, lab: 'LES CAPSULES', act: () => ctx.gacha() },
      { x: -1.6, z: -3.0, r: 1.2, lab: 'LE FRIGO', act: () => ctx.dire(['Le frigo bourdonne. Il y a même du café au lait en bouteille de verre.']) },
      { x: 0, z: 3.5, r: .9, lab: 'SORTIR', act: () => { [784, 659, 523].forEach((f, i) => ctx.bip(f, i * .15, .2, .05)); ctx.aller('rue', 'konbini') } }],
    noeuds: [], update(dt, t) { chaud.material.emissiveIntensity = .5 + Math.sin(t * 2) * .1; animer(ve, 0, 0, t) } }
})

// ======================= UNE DE NOS ADRESSES =======================
const DECOR = { resto: ['#c8261e', '#f4e4c8', 'お食事'], cafe: ['#7a4a2a', '#f2e8d8', '珈琲'], bar: ['#9b7fe0', '#2a2440', 'バー'], cine: ['#f39700', '#2a1a14', '映画'] }
enregistrer('resto', ctx => {
  const r = ctx.resto || { id: '', nom: 'Une adresse', cat: 'resto' }, [c1, c2, kj] = DECOR[r.cat] || DECOR.resto, sombre = r.cat === 'bar' || r.cat === 'cine'
  const g = scene(false); g.background = new T.Color('#0c0a0a')
  piece(g, { x0: -4.5, x1: 4.5, z0: -3.5, z1: 3.5, h: 2.9, sol: std('#fff', { map: rep(bois('#8a6038', '#6b4a2e', 10), 3, 3), roughness: .6 }), murs: c2 })
  // le comptoir, les tables, les lampes
  box(g, 3.6, 1.05, .6, std('#6b4226'), -.4, .53, -2.5); box(g, 3.8, .06, .7, std(sombre ? '#3a2a1e' : '#c8a070'), -.4, 1.08, -2.5); for (let i = 0; i < 4; i++) tabouret(g, -1.8 + i * .95, -1.8, c1)
  for (const [x, z] of [[-2.6, .8], [.4, 1.2], [2.8, .2]]) { table(g, x, z, .9, .9, '#6b4226', .74); chaise(g, x - .6, z, Math.PI / 2, '#5a3a22'); chaise(g, x + .6, z, -Math.PI / 2, '#5a3a22'); sph(g, .07, em('#ffd8a0', 1), x, .82, z); lum(g, '#ffd8a0', 1.2, 2.4, x, 1.1, z) }
  for (let i = 0; i < 4; i++) { cyl(g, .01, .01, .6, std('#111'), -1.8 + i * .95, 2.6, -2.5, 4); put(g, new T.SphereGeometry(.15, 14, 8, 0, 6.29, 0, 1.6), em('#ffcf8a', .9), -1.8 + i * .95, 2.25, -2.5) }
  // la carte au mur, le nom, des étagères
  plane(g, 2.2, .55, enseigne(r.nom.length > 18 ? r.nom.slice(0, 17) + '…' : r.nom, (r.cat || 'lieu').toUpperCase(), c1, '#fff', null, 512, 120), -.4, 2.3, -3.43, 0, true)
  plane(g, .9, 1.1, tex(180, 220, (x, W, H) => { x.fillStyle = '#1a1a1a'; x.fillRect(0, 0, W, H); x.fillStyle = '#f4f1ea'; x.font = '700 16px sans-serif'; x.fillText(kj + ' · MENU', 12, 26); for (let i = 0; i < 7; i++) { x.fillRect(12, 46 + i * 24, 90 + (i * 37) % 50, 3); x.fillText('¥' + (600 + i * 150), 130, 50 + i * 24) } }), 3.4, 1.7, -3.43, 0)
  etagere(g, -4.3, -1, Math.PI / 2, 1.4, 2, '#5a3a22', false); for (let i = 0; i < 10; i++) cyl(g, .05, .05, .3, std(['#2a5a2a', '#7a3a1a', '#c8a050', '#e8e4dc'][i % 4], { transparent: true, opacity: .85 }), -4.3, .55 + Math.floor(i / 5) * .48, -1.5 + (i % 5) * .25, 8)
  plante(g, 4, 2.8, 1.1); lum(g, sombre ? '#ff9a6a' : '#fff2dc', sombre ? 3 : 5, 10, 0, 2.6, 0)
  const pa = creer({ peau: '#d9a77e', coiffure: 'chignon', cheveux: '#141012', haut: 'chemise', hautC: '#f2efe8', basC: '#1c1b22', cou: 'rien' }, false); pa.position.set(-.4, 0, -3.1); g.add(pa)
  const id = r.id, nom = r.nom
  return { nom: [kj, r.nom.toUpperCase().slice(0, 22), '#00a86b', 'V'], scene: g, sol: 'bois', ambiance: sombre ? 'bar' : 'int',
    zones: [[-4.2, 4.2, -1.4, 3.2]], obst: [[-3.2, .2, -2, 1.4], [-.2, .6, 1, 1.8], [2.2, -.4, 3.4, .8], [-4.5, -1.8, -4.05, -.2]], cam: { off: [0, 5, 6], look: [0, 1, -1.4], bornes: [-1.6, 1.6, -9, 12] },
    spawns: { debut: { x: 3.4, z: 2.8, a: Math.PI }, entree: { x: 3.4, z: 2.8, a: Math.PI } },
    choses: [
      { x: -.4, z: -1.3, r: 1.2, lab: 'LA FICHE', act: () => ctx.ficheAdresse(id, nom, r.cat) },
      { x: .4, z: 2.2, r: 1.0, lab: 'S’ASSEOIR', act: () => ctx.dire([['On prend la même chose que la dernière fois ?', 'Je prends ta main sous la table.', 'Un jour on y va pour de vrai, ensemble.'][(ctx.E().cpt.adresse || 0) % 3]]) },
      { x: 3.4, z: -2.6, r: 1.0, lab: 'LA CARTE', act: () => ctx.dire(['Le menu est écrit à la main. Ce qui est souligné, c’est ce que j’ai envie de goûter.']) },
      { x: 3.6, z: 3.1, r: .9, lab: 'SORTIR', act: () => { ctx.sfx.porte(); ctx.aller('adresses', 'resto') } }],
    noeuds: [], update(dt, t) { pa.rotation.y = Math.sin(t * .5) * .4; animer(pa, 0, 0, t) } }
})
