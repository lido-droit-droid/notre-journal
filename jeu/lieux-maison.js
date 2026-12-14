// La maison : le rez-de-chaussée (entrée, salon, cuisine), l'étage (la chambre) et le toit (l'observatoire).
import * as T from 'three'
import { enregistrer, scene } from './moteur.js?v=1797236380'
import { gateau } from './bougie.js?v=1797236380'
import { poutres, fenetreJa, shojiPanneau, lanterne, soleilAuSol, tapisZen, tableBasseNoire, fauteuilVintage, futon } from './kit-ja.js?v=1797236380'
import { std, bas, em, put, box, rbox, cyl, sph, grp, tex, redraw, plane, lum, rep, bois, tatami, carrelage, piece, canape, tableBasse, table, chaise, lit, etagere, lampe, plante, tapis, fenetre, porte, cadre, escalier, tv, platine, frigo, plan as planTravail, etoiles, ville, enseigne } from './kit.js?v=1797236380'

// un post-it avec une énigme
function postit(p, x, y, z, ry, c = '#fff6a0', rx = 0) { const t = tex(64, 64, (g, w, h) => { g.fillStyle = c; g.fillRect(0, 0, w, h); g.fillStyle = '#c8261e'; g.font = '900 40px serif'; g.textAlign = 'center'; g.fillText('?', 32, 46) }); const o = plane(p, .16, .16, t, x, y, z, ry); o.rotation.x = rx; o.rotation.z = (Math.random() - .5) * .3; return o }

// ======================= LE REZ-DE-CHAUSSÉE =======================
enregistrer('maison', ctx => {
  const g = scene(false); g.background = new T.Color('#120e14'); g.fog = new T.Fog('#120e14', 14, 34)
  const sol = std('#fff', { map: rep(bois('#6a3c20', '#4e2a16', 12), 3, 3), roughness: .45 })
  piece(g, { x0: -5, x1: 5, z0: -4, z1: 4, h: 3.8, sol, murs: '#efe6d6', plinthe: '#3e2214' })
  poutres(g, -5, 5, -4, 4, 3.8, 6)
  // les grandes fenêtres quadrillées, la lumière d'après-midi au sol, les lanternes en papier
  fenetreJa(g, -2.6, 3.05, -3.93, 0, 4.4, 1.3, 8, 2); fenetreJa(g, 2.7, 3.05, -3.93, 0, 3.6, 1.3, 6, 2)
  fenetreJa(g, -4.93, 1.85, -3.0, Math.PI / 2, 1.0, 2.9, 2, 7, { shoji: 1 })
  soleilAuSol(g, -2.6, -.4, 4.2, 2.2, 8, 3, 0, .3); soleilAuSol(g, -3.7, -2.7, 1.6, 1.1, 2, 5, Math.PI / 2, .5); soleilAuSol(g, 2.6, -.2, 3.2, 1.6, 6, 3, 0, .3)
  lanterne(g, -2.6, 2.55, -1.3, .36, 'boule', 3.8, 1.8); lanterne(g, 2.6, 2.8, -1.6, .34, 'ovale', 3.8, 1.6); lanterne(g, -.6, 3.0, 1.6, .26, 'boule', 3.8, 1.1)
  // l'entrée (genkan) : un sol plus bas en pierre, des chaussures
  box(g, 2, .12, 1.6, std('#7a7670', { roughness: .9 }), 4, .0, 3.2); box(g, 2, .14, .06, std('#5a4a3a'), 4, .07, 2.4)
  for (const [x, c] of [[3.5, '#f2efe8'], [3.8, '#1c1b22'], [4.4, '#c8261e']]) { rbox(g, .13, .08, .3, .03, std(c), x, .1, 3.2); rbox(g, .13, .08, .3, .03, std(c), x + .16, .1, 3.25) }
  porte(g, 4.0, 4.0, Math.PI, '#7a5236')
  const ge = grp(g, 4.95, 0, 1.4, -Math.PI / 2); box(ge, 1, 1, .35, std('#8a6038'), 0, .5, 0)
  // le salon (à gauche)
  tapisZen(g, -2.6, -1.4, 3.2, 2.4)
  canape(g, -2.6, -.4, Math.PI, '#4a2e24')
  tableBasse(g, -2.6, -1.8, 1.1, .6)
  const ecran = tex(256, 144, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#1a2a4a'); gr.addColorStop(1, '#4a1a2a'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '700 18px monospace'; c.fillText('映画館 · LE CINÉMA', 16, 30); c.font = '900 26px serif'; c.fillText('ce soir, un film', 16, 90) })
  tv(g, -2.6, -3.65, 0, ecran)
  const mp = grp(g, -4.4, 0, -3.5); box(mp, 1, .7, .45, std('#6b4226'), 0, .35, 0); const pl = platine(g, -4.4, .72, -3.5, 0)
  etagere(g, -4.8, -1.4, Math.PI / 2, 1.4, 2.2)
  lampe(g, -.9, -3.4, 1.5); plante(g, -4.5, 1.4, 1.2)
  cadre(g, -3.6, 2.0, -3.93, 0, .5, .4, (c, w, h) => { c.fillStyle = '#111'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8283a'; c.beginPath(); c.arc(w / 2, h / 2, h / 4, 0, 7); c.fill() })
  // la cuisine (à droite, au fond)
  const carr = std('#fff', { map: rep(carrelage('#f2efe8', '#e0d8c8'), 4, 2), roughness: .4 }); box(g, 4.4, 1.2, .02, carr, 2.7, 1.5, -3.92)
  planTravail(g, 2.3, -3.6, 0, 3); frigo(g, 4.35, -3.6, 0)
  box(g, .6, .02, .45, std('#222', { roughness: .3 }), 1.4, .91, -3.6); for (const x of [1.25, 1.55]) put(g, new T.TorusGeometry(.08, .012, 6, 16), std('#555'), x, .93, -3.6).rotation.x = Math.PI / 2
  const bouil = cyl(g, .1, .12, .2, std('#e8283a', { roughness: .3 }), 1.25, 1.03, -3.6, 16)
  box(g, 1.4, .5, .32, std('#e8e2d8'), 2.6, 2.3, -3.8)
  tableBasseNoire(g, 2.6, -1.6, 0)
  lum(g, '#ffe0b0', 4, 7, 2.6, 2.5, -2.2)
  // la trappe vers le studio, la porte rouge vers la chambre noire
  box(g, 1, .02, 1, std('#6b4226', { roughness: .5 }), .6, .012, 1.6); box(g, .3, .02, .05, std('#d4b060', { metalness: .8 }), .6, .025, 1.25)
  const pr = porte(g, .4, -3.95, 0, '#c8201c'); lum(g, '#ff3a2a', 1.4, 3, .4, 2.4, -3.4)
  plane(g, .5, .14, enseigne('暗室', '', '#111', '#ff5a5a', null, 256, 70), .4, 2.25, -3.88, 0, true)
  // l'escalier vers l'étage
  escalier(g, -4.4, 3.6, 0, 12, 1, 2.9, 3.2)
  // le tableau électrique (分電盤), dans l'entrée
  const tab = grp(g, 4.93, 1.9, .3, -Math.PI / 2); box(tab, .7, .5, .12, std('#e8e4dc'), 0, 0, 0); for (let i = 0; i < 5; i++) box(tab, .08, .14, .03, std(i ? '#f4f1ea' : '#2a6ad6'), -.24 + i * .12, .05, .07); box(tab, .2, .14, .03, std('#e8283a'), .22, -.14, .07); plane(tab, .4, .08, enseigne('分電盤', '', '#e8e4dc', '#111', null, 256, 48), -.1, .2, .07, 0, true)
  // une guirlande qui s'allume quand toute la maison est câblée
  const guirlande = grp(g, 0, 0, 0); { const pts = []; for (let i = 0; i <= 24; i++) { const t = i / 24; pts.push(new T.Vector3(-4.9 + t * 9.8, 2.75 - Math.sin(t * Math.PI * 3) * .12, -3.88)) } guirlande.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .006, 4), bas('#222'))); for (let i = 1; i < 24; i += 1) sph(guirlande, .035, em(['#ffd88a', '#ff8a6a', '#8ad8ff'][i % 3], 1.8), pts[i].x, pts[i].y - .04, pts[i].z + .02) }
  const majLum = () => { const e = ctx.E(), n = Object.keys(e.elec || {}).length; guirlande.visible = n >= 9 }; majLum(); ctx.majLumieres = majLum
  // lumière générale
  lum(g, '#ffe0b0', 3, 9, -2.4, 3.2, -1); lum(g, '#ffe0b0', 2, 6, 3.6, 3.0, 2.4)
  // les post-it
  postit(g, 4.35, 1.3, -3.26, 0, '#fff6a0'); postit(g, -2.25, 1.15, -3.6, 0, '#ffd0d8'); postit(g, -4.15, .55, -3.27, 0, '#d0f0ff'); postit(g, -3.86, .8, 3.25, Math.PI / 2, '#d8ffd0')
  // Lina (ou Evan, si c'est Lina qui joue) est là
  const autre = ctx.pnjAutre(g, -1.0, .9, Math.PI * .85)
  let parle = 0
  const phrases = ctx.WHO === 'lina' ? ['Evan est là, il t’attendait.'] : ['T’es rentré. Je t’ai fait une place sur le canapé.', 'La cuisine c’est par là, tu peux tout changer comme tu veux.', 'En haut c’est la chambre, et par l’échelle on monte sur le toit voir les étoiles.', 'J’ai laissé des post-it un peu partout, à toi de trouver.', 'Je reste là, reviens me voir quand tu veux.']
  const l = { barre: true, nom: ['家 · 一階', 'LE REZ-DE-CHAUSSÉE', '#9b7fe0', 'M'], scene: g, sol: 'bois', ambiance: 'int',
    zones: [[-4.8, 4.8, -3.0, 3.6], [3.0, 4.8, 2.4, 3.8]],
    obst: [[-3.75, -.95, -1.45, .2], [-3.2, -2.15, -2.0, -1.45], [-3.5, -4, -1.7, -3.3], [-4.95, -3.8, -3.85, -3.2], [-5, -2.2, -4.6, -.6], [.8, -4, 4.8, -3.2], [1.6, -2.45, 3.6, -.8], [-4.95, .4, -3.85, 3.8], [-1.3, .6, -.7, 1.2], [-4.8, 1.1, -4.2, 1.7]],
    cam: { off: [0, 3.3, 6.2], look: [0, 1.3, -1.8], bornes: [-2.6, 2.6, -9, 12] },
    spawns: { debut: { x: 3.9, z: 3.0, a: Math.PI }, entree: { x: 3.9, z: 3.0, a: Math.PI }, etage: { x: -3.4, z: 3.2, a: Math.PI / 2 }, 'porte-rouge': { x: .4, z: -2.5, a: 0 } },
    choses: [
      { x: -1.0, z: 1.5, r: 1.2, lab: 'PARLER', act: () => { ctx.dire([phrases[parle % phrases.length]]); parle++; ctx.action('parler'); if (!ctx.E().sac.ticket && parle >= 3) ctx.donner('ticket') } },
      { x: -2.6, z: -2.6, r: 1.2, lab: 'REGARDER', act: () => ctx.borneCinema() },
      { x: -4.2, z: -2.8, r: 1.1, lab: 'ÉCOUTER', act: () => ctx.jukebox() },
      { x: -4.2, z: -1.4, r: 1.0, lab: 'LIRE', act: () => ctx.constellations() },
      { x: 1.2, z: -2.7, r: .8, bar: 2, lab: 'LES ÉNIGMES DE LA CUISINE', aide: 'bouilloire, micro-ondes, carton, horloge', act: () => ctx.cuisineOk() ? ctx.enigmesCuisine() : ctx.dire(['La cuisine est pas encore prête, j’y travaille.']) },
      { x: 2.4, z: -2.9, r: 1.2, bar: 1, aide: 'nos recettes, le frigo', lab: 'CUISINER', act: () => ctx.cuisineOk() ? ctx.cuisine() : ctx.dire(['La cuisine est pas encore prête, j’y travaille.']) },
      { x: .6, z: 1.6, r: .9, lab: 'LA TRAPPE', act: () => ctx.studioOk() ? import('./studio3d.js?v=1797236380').then(m => m.ouvrir()) : ctx.dire(['La trappe est fermée. Y a de la musique qui monte d’en dessous, mais c’est pas encore le moment.']) },
      { x: 2.2, z: 3.0, r: .9, bar: 4, aide: 'décorer, meubles', lab: 'CONSTRUIRE', act: () => ctx.carton() },
      { x: 4.4, z: .3, r: .9, bar: 3, aide: 'les leçons', lab: 'L’ÉLECTRICITÉ', act: () => ctx.electricite() },
      { x: .4, z: -3.0, r: 1.0, lab: 'LA PORTE ROUGE', act: () => ctx.chambreOk() ? (ctx.sfx.porte(), ctx.aller('cn-jeu', 'porte', ['暗室', 'LA CHAMBRE NOIRE'])) : ctx.dire(['La porte rouge est fermée à clé. Derrière il fait tout noir, sauf une petite lumière rouge.']) },
      { x: -3.5, z: 3.0, r: 1.1, lab: 'MONTER', act: () => { ctx.ev('etage'); ctx.aller('etage', 'escalier', ['家 · 二階', 'L’ÉTAGE']) } },
      { x: 3.9, z: 3.5, r: .8, lab: 'SORTIR', act: () => { ctx.sfx.porte(); ctx.aller('rue', 'maison') } },
      { x: 4.0, z: -2.9, r: .9, lab: 'POST-IT', act: () => ctx.enigme('e8') },
      { x: -2.0, z: -2.6, r: .8, lab: 'POST-IT', act: () => ctx.enigme('e6') },
      { x: -3.9, z: -2.9, r: .8, lab: 'POST-IT', act: () => ctx.enigme('e7') },
      { x: -3.4, z: 2.4, r: .7, lab: 'POST-IT', act: () => ctx.enigme('e5') },
      { x: 1.3, z: -2.9, r: .8, lab: 'LE THÉ', act: () => { ctx.dire(['La bouilloire siffle. Un thé au jasmin, pour toi.']); ctx.action('the'); [784, 988, 784, 1175].forEach((f, i) => ctx.bip(f, i * .25, .3, .04)) } }
    ],
    noeuds: [{ id: 'n-maison-1', x: 4.5, z: 2.0, y: .5 }, { id: 'n-maison-2', x: -.6, z: -2.9, y: 1.5 }],
    entrer() { if (!ctx.E().vu.salon) { ctx.E().vu.salon = 1; ctx.sauver(); setTimeout(() => ctx.dire(phrases.slice(0, 1)), 300) } ctx.ev('salon') },
    update(dt, t) { autre.rotation.y = Math.PI * .85 + Math.sin(t * .5) * .25; const a = autre.children[0]; if (a && a.userData.tete) a.userData.tete.position.y = 1.68 + Math.sin(t * 2) * .008 } }
  { const gt = gateau(g, ctx), up = l.update, en = l.entrer; l.choses.push(gt.chose); l.update = (dt, t) => { up.call(l, dt, t); gt.update(dt, t) }; l.entrer = () => { en.call(l); gt.entrer() } }
  return l
})

// ======================= L'ÉTAGE =======================
enregistrer('etage', ctx => {
  const g = scene(false); g.background = new T.Color('#100c16'); g.fog = new T.Fog('#100c16', 14, 34)
  const sol = std('#fff', { map: rep(tatami(), 3, 2), roughness: .9 })
  piece(g, { x0: -4, x1: 4, z0: -3.5, z1: 3.5, h: 3.0, sol, murs: '#ede4d2', plinthe: '#3e2214' })
  poutres(g, -4, 4, -3.5, 3.5, 3.0, 4); { const pb = box(g, 8, .34, .34, std('#6a3a1e', { roughness: .5 }), 0, 2.6, -1.2); pb.rotation.z = .04 }
  // les shoji le long du mur, une fenêtre aux lattes de bois, une lanterne
  for (let i = 0; i < 4; i++) { const sh = shojiPanneau(g, .9, 2.4, 2, 6); sh.position.set(-3.93, 1.2, -2.6 + i * .95); sh.rotation.y = Math.PI / 2 }
  fenetreJa(g, .6, 1.6, -3.43, 0, 1.8, 1.5, 8, 1, { vert: true }); soleilAuSol(g, .6, -2.4, 1.8, 1.4, 8, 1, 0, .2)
  lanterne(g, -1.6, 2.3, -.8, .3, 'boule', 3.0, 1.4); lanterne(g, 1.8, 2.4, .8, .28, 'ovale', 3.0, 1.1)
  // trémie de l'escalier
  box(g, 1.2, .02, 1.6, std('#1a1410'), -3.4, .01, 2.6); for (let i = 0; i < 4; i++) box(g, 1, .06, .3, std('#7a5236'), -3.4, -.1 - i * .25, 2.2 + i * .3)
  futon(g, -2.0, -2.2, 0)
  box(g, .5, .5, .4, std('#7a5236'), -3.4, .25, -3.1); lampe(g, -3.4, -3.1, .55)
  // le bureau avec les lettres
  const bu = grp(g, 3.55, 0, -1.2, -Math.PI / 2); box(bu, 1.4, .05, .6, std('#8a6038'), 0, .75, 0); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) box(bu, .05, .75, .05, std('#8a6038'), a * .64, .37, b * .25)
  for (let i = 0; i < 5; i++) { const e = box(bu, .22, .01, .15, std(i % 2 ? '#f2efe8' : '#f4e4c8'), -.4 + i * .06, .78 + i * .01, .05); e.rotation.y = (i - 2) * .15 } box(bu, .06, .02, .16, std('#c8261e'), .1, .8, .05)
  chaise(g, 3.0, -1.2, Math.PI / 2); const lb = lampe(g, 3.7, -1.8, .9)
  // l'armoire avec le miroir
  const ar = grp(g, 3.7, 0, 1.6, -Math.PI / 2); box(ar, 1.4, 2.2, .55, std('#7a5236'), 0, 1.1, 0); box(ar, .62, 1.9, .02, std('#cfe0ea', { metalness: .95, roughness: .05 }), -.33, 1.1, .29); box(ar, .62, 1.9, .02, std('#8a6038'), .33, 1.1, .29)
  // le mur de photos (comme un mur d'expo)
  for (let i = 0; i < 6; i++) cadre(g, 1.8 + (i % 3) * .55, 1.5 + Math.floor(i / 3) * .5, -3.43, 0, .42, .3, (c, w, h) => { const gr = c.createLinearGradient(0, 0, w, h); const tons = [['#2a2a2a', '#aaa'], ['#3a2a1a', '#d8b878'], ['#1a2a3a', '#8ab0d8'], ['#111', '#e8e4dc'], ['#4a1a1a', '#e8a8a0'], ['#1a3a2a', '#a8d8b8']][i]; gr.addColorStop(0, tons[0]); gr.addColorStop(1, tons[1]); c.fillStyle = gr; c.fillRect(0, 0, w, h) })
  // l'échelle vers le toit
  for (const x of [-.25, .25]) box(g, .05, 2.7, .05, std('#8a6038'), -.4 + x + 3.4, 1.35, -3.3); for (let i = 0; i < 8; i++) box(g, .5, .04, .04, std('#8a6038'), 3.0, .3 + i * .32, -3.3)
  box(g, .9, .02, .9, std('#2a2420'), 3.0, 2.69, -3.0)
  plante(g, -.6, -3.0, .9)
  lum(g, '#ffe0b0', 4.5, 8, 0, 2.4, 0); lum(g, '#ffd0a0', 2, 4, -2, 1.4, -1)
  postit(g, 3.38, 1.6, 1.9, -Math.PI / 2, '#ffd0d8'); postit(g, 1.4, 1.0, -3.38, 0, '#fff6a0')
  const l = { nom: ['家 · 二階', 'LA CHAMBRE', '#9b7fe0', 'M'], scene: g, sol: 'tatami', ambiance: 'int',
    zones: [[-3.8, 3.8, -2.9, 3.3]],
    obst: [[-2.8, -3.4, -1.2, -1.1], [-3.7, -3.4, -3.1, -2.8], [3.2, -1.95, 3.9, -.45], [2.75, -1.45, 3.25, -.95], [3.4, .9, 3.9, 2.3], [-.85, -3.3, -.35, -2.8], [-4, 2.0, -2.8, 3.4]],
    cam: { off: [0, 2.7, 5.4], look: [0, 1.1, -1.8], bornes: [-1.8, 1.8, -9, 12] },
    spawns: { debut: { x: -2.4, z: 2.4, a: Math.PI / 2 }, escalier: { x: -2.4, z: 2.4, a: Math.PI / 2 }, toit: { x: 2.6, z: -2.4, a: Math.PI }, chambres: { x: -2.0, z: .2, a: Math.PI } },
    choses: [
      { x: -2.0, z: -.9, r: 1.3, lab: 'NOS CHAMBRES', act: () => ctx.aller('chambres', 'etage', ['部屋', 'NOS CHAMBRES']) },
      { x: 1.2, z: 2.6, r: .9, lab: 'CONSTRUIRE', act: () => ctx.carton() },
      { x: 2.7, z: -1.6, r: 1.0, lab: 'LES LETTRES', act: () => ctx.lettres() },
      { x: 3.0, z: 1.6, r: 1.1, lab: 'LE MIROIR', act: () => ctx.miroir() },
      { x: .6, z: -2.7, r: 1.1, lab: 'LA FENÊTRE', act: () => ctx.deuxVues() },
      { x: 2.3, z: -2.7, r: .8, lab: 'LES PHOTOS', act: () => ctx.album() },
      { x: 3.0, z: -2.6, r: .8, lab: 'MONTER', act: () => { if (!ctx.E().sac.ticket) return ctx.dire(['L’échelle est fermée par une petite trappe. Je t’ai donné le ticket du toit, il est en bas avec moi.']); ctx.ev('toit'); ctx.aller('toit', 'echelle', ['屋上', 'LE TOIT']) } },
      { x: -2.6, z: 2.8, r: 1.0, lab: 'DESCENDRE', act: () => ctx.aller('maison', 'etage', ['家 · 一階', 'LE REZ-DE-CHAUSSÉE']) },
      { x: 3.0, z: 2.1, r: .7, lab: 'POST-IT', act: () => ctx.enigme('e3') },
      { x: 1.4, z: -2.7, r: .7, lab: 'POST-IT', act: () => ctx.enigme('e4') }
    ],
    noeuds: [{ id: 'n-etage-1', x: -3.5, z: -1.0, y: .3 }, { id: 'n-etage-2', x: 3.5, z: 3.0, y: .5 }],
    entrer() { if (!ctx.E().vu.etage) { ctx.E().vu.etage = 1; ctx.sauver(); ctx.dire(['La chambre. L’armoire avec le miroir c’est pour te changer, et l’échelle au fond monte sur le toit.']) } } }
  return l
})

// ======================= LE TOIT ET L'OBSERVATOIRE =======================
enregistrer('toit', ctx => {
  const g = scene(true)
  box(g, 11, .2, 11, std('#4a4852', { roughness: .9 }), 0, -.1, 0); for (const [x, z, w, d] of [[0, -5.4, 11, .2], [0, 5.4, 11, .2], [-5.4, 0, .2, 11], [5.4, 0, .2, 11]]) box(g, w, .9, d, std('#3a3842'), x, .45, z)
  for (let i = -5; i <= 5; i += 1) box(g, .04, .04, 11, std('#5a5862'), i, .01, 0)
  const dome = put(g, new T.SphereGeometry(2.4, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), std('#f2efe8', { roughness: .45, metalness: .1 }), 0, 2, -3); cyl(g, 2.45, 2.45, 2, std('#e8e2d8'), 0, 1, -3, 40)
  box(g, .9, 2.4, .2, std('#1a1820'), 0, 3.2, -.7); box(g, .9, 1.9, .05, std('#2a2420'), 0, .95, -.55)
  const tube = cyl(g, .14, .18, 1.6, std('#f2f2f2', { metalness: .3 }), .3, 3.4, -1.4, 20); tube.rotation.x = -.9
  // la lunette dehors, sur son trépied
  const lu = grp(g, 2.8, 0, .8); for (let i = 0; i < 3; i++) { const p = cyl(lu, .02, .02, 1.3, std('#222'), Math.sin(i * 2.1) * .25, .6, Math.cos(i * 2.1) * .25, 6); p.rotation.set(Math.cos(i * 2.1) * .35, 0, -Math.sin(i * 2.1) * .35) } const lt = cyl(lu, .07, .09, .9, std('#e8283a', { roughness: .4 }), 0, 1.3, 0, 16); lt.rotation.x = -1
  // une table avec une carte, des chaises pliantes
  table(g, -3, 1.5, 1, .7, '#d8d0c2', .72); plane(g, .8, .5, tex(256, 160, (c, w, h) => { c.fillStyle = '#e8dcc0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#2a4a7a'; c.lineWidth = 2; c.beginPath(); for (let i = 0; i < 30; i++) c.lineTo(20 + i * 7, 80 + Math.sin(i * .7) * 30); c.stroke(); c.fillStyle = '#c8261e'; c.beginPath(); c.arc(60, 90, 5, 0, 7); c.fill(); c.beginPath(); c.arc(210, 70, 5, 0, 7); c.fill(); c.setLineDash([4, 4]); c.beginPath(); c.moveTo(60, 90); c.quadraticCurveTo(140, 10, 210, 70); c.stroke() }), -3, .755, 1.5).rotation.x = -Math.PI / 2
  chaise(g, -3.7, 1.5, Math.PI / 2, '#c8c4bc'); chaise(g, -2.3, 1.5, -Math.PI / 2, '#c8c4bc')
  // un carnet d'étoiles sur un tabouret, une couverture et deux coussins
  box(g, .4, .45, .4, std('#7a5236'), 1.8, .22, 3.2); box(g, .22, .03, .3, std('#2a3a6a'), 1.8, .46, 3.2)
  box(g, 2, .05, 1.4, std('#c8261e', { roughness: 1 }), -.6, .03, 3.4); for (const x of [-1.2, -.1]) rbox(g, .5, .16, .35, .06, std('#f2efe8', { roughness: 1 }), x, .12, 3.9)
  // des guirlandes
  const pts = []; for (let i = 0; i <= 20; i++) { const t = i / 20; pts.push(new T.Vector3(-5.2 + 10.4 * t, 2.4 - Math.sin(t * Math.PI) * .5, 5.2)) } g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .008, 4), bas('#222'))); for (let i = 1; i < 20; i += 2) sph(g, .05, em('#ffd88a', 1.6), pts[i].x, pts[i].y - .05, 5.2)
  lum(g, '#ffd88a', 3, 8, 0, 2, 4.6)
  // la lune
  const lune = put(g, new T.SphereGeometry(2.2, 32, 24), em('#f4f0e0', .9), -18, 26, -60)
  // notre arbre, dans un grand pot
  cyl(g, .5, .4, .55, std('#8a6a4a'), 4.0, .28, -.8, 16); const arbre = grp(g, 4.0, .55, -.8)
  function majArbre() { arbre.clear(); const e = ctx.E(); if (!e.vu.plante) return; const n = e.vu.arrose || 0, h = Math.min(2.2, .2 + n * .05); cyl(arbre, .03 + h * .03, .04 + h * .04, h, std('#6a4a32'), 0, h / 2, 0, 8)
    if (n >= 10) { const fleur = ctx.A.saison().sakura; for (let i = 0; i < Math.min(14, 3 + n / 4); i++) { const a = i * 2.4, r = .3 + (i % 4) * .12; sph(arbre, .22 + (i % 3) * .06, std(fleur ? '#ffc0d8' : '#4a8a4a', { roughness: 1 }), Math.cos(a) * r, h - .1 + (i % 3) * .15, Math.sin(a) * r) } } }
  majArbre()
  // les feux d'artifice (l'été le samedi, et au nouvel an)
  const feux = []; let fT = 1; const feu = () => { const n = 80, gg = new T.BufferGeometry(), a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const u = Math.random() * 6.28, v = Math.acos(2 * Math.random() - 1); a[i * 3] = Math.sin(v) * Math.cos(u); a[i * 3 + 1] = Math.cos(v); a[i * 3 + 2] = Math.sin(v) * Math.sin(u) } gg.setAttribute('position', new T.BufferAttribute(a, 3)); const f = feux.find(x => x.material.opacity <= 0) || new T.Points(gg, new T.PointsMaterial({ size: .6, transparent: true, depthWrite: false })); f.material.color = new T.Color(['#ff4a6a', '#ffd45a', '#6ac8ff', '#9b7fe0', '#7dff9a'][(Math.random() * 5) | 0]); f.position.set(-20 + Math.random() * 40, 18 + Math.random() * 8, -40 - Math.random() * 15); f.userData.v = 0; f.material.opacity = 1; if (!feux.includes(f)) { feux.push(f); g.add(f) } ctx.bip(80, .4, .6, .08, 'triangle') }
  // la porte de la serre
  box(g, .9, 2.1, .08, new T.MeshPhysicalMaterial({ color: '#cfe8dc', transparent: true, opacity: .35, roughness: .05 }), -5.25, 1.05, -1.2); box(g, .06, 2.2, 1, std('#2a2a2a'), -5.3, 1.1, -1.2); plane(g, .8, .22, tex(256, 70, (x, w, h) => { x.fillStyle = '#1e3a24'; x.fillRect(0, 0, w, h); x.fillStyle = '#e8f4e0'; x.font = 'bold 34px sans-serif'; x.textAlign = 'center'; x.fillText('庭 LE JARDIN', w / 2, 47) }), -5.2, 2.35, -1.2, Math.PI / 2, true)
  // l'écoutille pour redescendre
  box(g, .9, .1, .9, std('#2a2420'), 3.8, .05, 3.8); box(g, .9, .3, .05, std('#5a5862'), 3.8, .2, 3.35)
  ville(g, 0, -50, 0, 150, 34); ville(g, 0, 50, Math.PI, 150, 34); ville(g, -50, 0, Math.PI / 2, 150, 34); ville(g, 50, 0, -Math.PI / 2, 150, 34)
  const l = { nom: ['屋上', 'LE TOIT', '#9b7fe0', 'M'], scene: g, sol: 'pierre', ambiance: 'toit',
    zones: [[-5, 5, -5, 5]], obst: [[-2.5, -5.5, 2.5, -.7], [3.45, -1.35, 4.55, -.25], [-3.55, 1.1, -2.45, 1.9], [-4, 1.25, -3.45, 1.75], [-2.55, 1.25, -2, 1.75], [2.5, .5, 3.1, 1.1], [1.55, 2.95, 2.05, 3.45]],
    cam: { off: [0, 4.2, 6.8], look: [0, 1.6, -2.6] },
    spawns: { debut: { x: 3.2, z: 3.0, a: Math.PI }, echelle: { x: 3.2, z: 3.0, a: Math.PI }, jardin: { x: -4.0, z: -.6, a: Math.PI / 2 } },
    choses: [
      { x: 0, z: -.2, r: 1.1, lab: 'L’OBSERVATOIRE', act: () => ctx.constellations() },
      { x: 2.8, z: 1.5, r: 1.0, lab: 'REGARDER', act: () => { ctx.dire(['Là-haut, le petit amas tout serré, tu le vois ?'], () => ctx.enigme('e11')) } },
      { x: -3, z: 2.4, r: 1.1, lab: 'LA CARTE', act: () => ctx.carte() },
      { x: 1.8, z: 2.6, r: .9, lab: 'LE CARNET', act: () => ctx.enigme('e12') },
      { x: -.6, z: 3.0, r: 1.1, lab: 'S’ALLONGER', act: () => { ctx.dire([['On voit la même lune, toi à Tokyo et moi à Paris. Juste pas à la même heure.', 'Si tu vois une étoile filante, fais un vœu pour nous deux.', 'Le ciel de Tokyo est trop éclairé, mais d’ici on en voit quand même.'][(ctx.E().cpt.allonge || 0) % 3]]); ctx.action('allonge') } },
      { x: 4.0, z: -.8, r: 1.0, lab: 'NOTRE ARBRE', act: () => { const e = ctx.E(); if (!e.vu.plante) { if (!e.obj.graine) return ctx.dire(['Un grand pot vide. Il attend une graine.']); e.vu.plante = Date.now(); ctx.chapEtape('a:planter'); majArbre(); return ctx.dire(['Tu as planté la graine de cerisier. Il faudra l’arroser.']) } ctx.action('arroser'); e.vu.arrose = (e.vu.arrose || 0) + 1; majArbre(); ctx.dire(['Tu l’arroses. ' + (e.vu.arrose < 10 ? 'Il pousse doucement.' : e.vu.arrose < 40 ? 'Il a pris des branches.' : 'C’est un vrai petit arbre maintenant.')]) } },
      { x: 2.6, z: 4.4, r: .8, lab: 'CONSTRUIRE', act: () => ctx.carton() },
      { x: -4.6, z: -1.2, r: 1.0, lab: 'LE JARDIN', act: () => ctx.aller('jardin', 'toit', ['庭', 'LE JARDIN']) },
      { x: 3.8, z: 3.7, r: .9, lab: 'DESCENDRE', act: () => ctx.aller('etage', 'toit', ['家 · 二階', 'LA CHAMBRE']) }
    ],
    noeuds: [{ id: 'n-toit', x: -4.6, z: -4.6, y: 1.1 }],
    cibles: { lune: () => lune.position.clone() },
    update(dt, t) { if (!(ctx.A.saison().hanabi || ctx.A.saison().nouvelAn)) return; fT -= dt; if (fT < 0) { fT = 1.5 + Math.random() * 2; feu() } for (const f of feux) { f.userData.v += dt; const k = f.userData.v; f.scale.setScalar(1 + k * 8); f.material.opacity = Math.max(0, 1 - k / 1.6); f.position.y -= dt * .6 } },
    entrer() { if (!ctx.E().vu.toit) { ctx.E().vu.toit = 1; ctx.sauver(); ctx.dire(['Le toit. Le dôme c’est l’observatoire, et la lunette rouge c’est pour regarder dehors.']) } } }
  return l
})
