// La ville : la gare, le train, la rue de la maison, la ruelle du kissa et le kissa.
import * as T from 'three'
import { enregistrer, scene } from './moteur.js?v=1797019340'
import { creer, animer } from './perso.js?v=1797019340'
import { std, bas, em, put, box, rbox, cyl, sph, grp, tex, redraw, plane, lum, rep, ville, enseigne, tabouret, etagere, platine, chat, neon, lampe, plante, table, chaise, rnd } from './kit.js?v=1797019340'

// ======================= LA GARE =======================
enregistrer('gare', ctx => {
  const g = scene(true), TX = -4.55, PORTES = [-12, -6, 0]
  const quai = rep(tex(512, 512, (c, w, h) => { c.fillStyle = '#4a4852'; c.fillRect(0, 0, w, h); for (let i = 0; i < 700; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * .06})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2) } c.strokeStyle = '#00000030'; for (let i = 0; i < w; i += 64) { c.beginPath(); c.moveTo(i, 0); c.lineTo(i, h); c.stroke(); c.beginPath(); c.moveTo(0, i); c.lineTo(w, i); c.stroke() } }), 2, 20)
  box(g, 6, 1, 64, std('#fff', { map: quai, roughness: .45, metalness: .1 }), 0, -.5, -10)
  const jaune = rep(tex(64, 64, (c, w, h) => { c.fillStyle = '#e8b923'; c.fillRect(0, 0, w, h); c.fillStyle = '#c99b12'; for (let i = 0; i < 4; i++)for (let j = 0; j < 4; j++) { c.beginPath(); c.arc(8 + i * 16, 8 + j * 16, 5, 0, 7); c.fill() } }), 1, 120)
  box(g, .4, .02, 64, std('#fff', { map: jaune }), -2.35, .01, -10); box(g, .06, .02, 64, bas('#f2f2f2'), -2.75, .011, -10)
  box(g, 4, .2, 140, std('#1a1716'), TX, -1.3, -10); for (const dx of [-.75, .75]) box(g, .1, .14, 140, std('#9a9aa2', { metalness: .9, roughness: .3 }), TX + dx, -1.12, -10)
  for (let z = -78; z < 58; z += 1.1) box(g, 2.4, .1, .26, std('#2b2622'), TX, -1.2, z)
  box(g, .3, 6, 64, std('#2a2632'), 3.1, 2.6, -10); box(g, 9.5, .25, 64, std('#22202a'), -1.4, 4.8, -10)
  for (let z = -38; z <= 18; z += 7) { box(g, .25, 4.6, .25, std('#55525e', { metalness: .6 }), 2.4, 2.3, z); box(g, .3, .08, 2.6, em('#fff4e0', 1.1), 0, 4.62, z); lum(g, '#ffe8c8', 9, 11, 0, 4.2, z) }
  const sign = tex(1024, 256, (c, w, h) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#e8283a'; c.fillRect(0, h * .64, w, h * .1); c.fillStyle = '#111'; c.textAlign = 'center'; c.font = '900 112px serif'; c.fillText('赤い糸駅', w / 2, 118); c.font = '700 34px monospace'; c.fillText('AKAI ITO · LA GARE', w / 2, 232); c.textAlign = 'left'; c.font = '700 26px monospace'; c.fillText('◀ PARIS', 20, 150); c.textAlign = 'right'; c.fillText('TOKYO ▶', w - 20, 150) })
  for (const z of [-3, -24]) { plane(g, 3.2, .8, sign, 2.94, 3.3, z, -Math.PI / 2, true); box(g, .06, .9, 3.3, std('#55525e'), 2.99, 3.3, z) }
  const sg2 = plane(g, 3.2, .8, sign, -1.6, 3.9, -14, Math.PI / 2, true); sg2.material.side = T.DoubleSide
  const H = ctx.heure
  const tab = tex(1024, 640, (c, w, h) => { c.fillStyle = '#08070a'; c.fillRect(0, 0, w, h); c.font = '700 44px monospace'; c.fillStyle = '#ffb21e'; c.fillText('発車案内 · DÉPARTS', 30, 64); c.fillStyle = '#3a2a10'; c.fillRect(30, 84, w - 60, 3)
    ctx.LIGNES.forEach((L, j) => { const y = 160 + j * 104; c.fillStyle = L.c; c.fillRect(30, y - 46, 62, 62); c.fillStyle = '#fff'; c.font = '900 44px monospace'; c.fillText(L.k, 46, y); c.fillStyle = '#ffb21e'; c.font = '700 40px monospace'; c.fillText(L.nom, 120, y - 8); c.fillStyle = '#ffffffaa'; c.font = '700 26px monospace'; c.fillText(`${L.kj} · ${L.st.length} STATIONS`, 120, y + 24) })
    c.fillStyle = '#7dff9a'; c.font = '700 32px monospace'; c.fillText('PARIS ' + H('Europe/Paris') + '   TOKYO ' + H('Asia/Tokyo'), 30, h - 24) })
  plane(g, 2.6, 1.62, tab, 2.93, 2.9, -9, -Math.PI / 2, true); box(g, .1, 1.8, 2.8, std('#1a1820', { metalness: .5 }), 3.0, 2.9, -9)
  // le panneau des énigmes
  const pan = tex(512, 400, (c, w, h) => { c.fillStyle = '#5a3a22'; c.fillRect(0, 0, w, h); c.fillStyle = '#c8a878'; c.fillRect(14, 14, w - 28, h - 28); c.fillStyle = '#111'; c.font = '900 44px serif'; c.fillText('掲示板', 30, 70); c.font = '700 22px monospace'; c.fillText('LES ÉNIGMES DE LA GARE', 160, 66); const cols = ['#fff6a0', '#ffd0d8', '#d0f0ff']; for (let i = 0; i < 3; i++) { c.save(); c.translate(60 + i * 150, 130 + (i % 2) * 30); c.rotate((i - 1) * .06); c.fillStyle = cols[i]; c.fillRect(0, 0, 120, 120); c.fillStyle = '#e8283a'; c.beginPath(); c.arc(60, 8, 7, 0, 7); c.fill(); c.fillStyle = '#333'; c.font = '900 60px serif'; c.fillText('?', 42, 85); c.restore() } })
  plane(g, 1.6, 1.25, pan, 2.93, 1.7, -13, -Math.PI / 2); box(g, .06, 1.35, 1.7, std('#3a2a1e'), 2.98, 1.7, -13)
  // distributeur
  const vm = grp(g, 2.5, 0, -1.6, -Math.PI / 2); box(vm, 1.05, 1.85, .7, std('#e8283a', { roughness: .4 }), 0, .93, 0)
  const vt = tex(256, 320, (c, w, h) => { c.fillStyle = '#f6f4ef'; c.fillRect(0, 0, w, h); const cs = ['#2a6ad6', '#e8b923', '#7a3a20', '#1b8a4a', '#e8283a', '#f2f2f2']; for (let r = 0; r < 3; r++)for (let k = 0; k < 5; k++) { c.fillStyle = cs[(r * 5 + k) % 6]; c.fillRect(14 + k * 47, 20 + r * 98, 34, 60); c.fillStyle = '#e8283a'; c.fillRect(18 + k * 47, 88 + r * 98, 26, 10) } })
  plane(vm, .86, 1.02, vt, 0, 1.25, .356, 0, true); lum(g, '#fff6e8', 4, 4, 1.7, 1.3, -1.6)
  for (const z of [-17, -27]) { box(g, .5, .06, 2.2, std('#c98a4a', { roughness: .5 }), 2.4, .48, z); box(g, .06, .5, .06, std('#333'), 2.4, .24, z - .9); box(g, .06, .5, .06, std('#333'), 2.4, .24, z + .9) }
  const hz = tex(512, 200, (c, w, h) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.textAlign = 'center'; c.font = '700 34px monospace'; c.fillText('PARIS', w * .25, 50); c.fillText('TOKYO', w * .75, 50); c.font = '900 76px monospace'; c.fillText(H('Europe/Paris'), w * .25, 150); c.fillStyle = '#e8283a'; c.fillText(H('Asia/Tokyo'), w * .75, 150) })
  const hzp = plane(g, 1.8, .7, hz, 0, 4.25, -20, 0, true); hzp.material.side = T.DoubleSide; box(g, .02, .4, .02, std('#555'), 0, 4.65, -20)
  const cas = grp(g, 2.75, 0, -31, -Math.PI / 2)
  for (let r = 0; r < 4; r++)for (let k = 0; k < 5; k++) { const on = (r * 5 + k) % 6 === 2; box(cas, .58, .5, .4, std(on ? '#f2c12e' : '#9a9aa2', { metalness: .5, roughness: .35, emissive: on ? '#a07a10' : '#000' }), -1.2 + k * .6, .3 + r * .52, 0) }
  plane(cas, 3, .5, tex(512, 96, (c, w, h) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '900 40px sans-serif'; c.fillText('コインロッカー · LE COFFRE', 14, 62) }), 0, 2.55, .21, 0, true); lum(g, '#ffd45a', 3, 4, 1.8, 1.4, -31)
  // l'escalier qui remonte vers la rue, au bout du quai
  for (let i = 0; i < 10; i++) box(g, 2.4, .1, .4, std('#5a5862'), .8, .05 + i * .22, 15.8 + i * .4)
  box(g, 2.6, .6, .1, em('#9b7fe0', .6), .8, 3.5, 15.2); plane(g, 2.4, .5, enseigne('出口 · SORTIE', 'M01 LA MAISON →', '#f4f1ea', '#111', '#9b7fe0', 512, 110), .8, 3.5, 15.14, Math.PI, true)
  ville(g, -26, -10, Math.PI / 2, 160, 28); ville(g, 22, -10, -Math.PI / 2, 160, 28)
  // les décorations des fêtes
  const S = ctx.A.saison()
  if (S.tanabata || ctx.WHO === 'lina' || ctx.A.chapitreOuvert(ctx.A.CHAPITRES[7])) { const b = grp(g, -1.6, 0, 8); for (let i = 0; i < 3; i++) { const c = cyl(b, .04, .05, 4.2, std('#4a8a3a'), (i - 1) * .18, 2.1, 0, 8); c.rotation.z = (i - 1) * .06 } for (let i = 0; i < 26; i++) { const a = i * 2.4, y = 1.4 + (i % 9) * .3; box(b, .05, .22, .01, std(['#ff6a8a', '#ffd45a', '#6ac8ff', '#f4f1ea', '#9b7fe0'][i % 5]), Math.cos(a) * .5, y, Math.sin(a) * .5); sph(b, .12, std('#5a9a4a'), Math.cos(a) * .35, y + .2, Math.sin(a) * .35) } }
  if (S.noel) { const sp = grp(g, 1.4, 0, 6); for (let i = 0; i < 4; i++) put(sp, new T.ConeGeometry(.9 - i * .18, .9, 12), std('#2a5a3a'), 0, .7 + i * .55, 0); for (let i = 0; i < 24; i++) sph(sp, .05, em(['#ff3a3a', '#ffd45a', '#6ac8ff'][i % 3], 1.5), Math.cos(i * 2.2) * (.75 - (i % 6) * .1), .5 + (i % 6) * .38, Math.sin(i * 2.2) * (.75 - (i % 6) * .1)); sph(sp, .12, em('#ffd45a', 2), 0, 2.85, 0) }
  if (S.nouvelAn) for (const z of [5, 11]) { const k = grp(g, 2.2, 0, z); for (let i = 0; i < 3; i++) cyl(k, .07, .07, .9 + i * .2, std('#7ab85a'), (i - 1) * .12, .5 + i * .1, 0, 8); cyl(k, .3, .35, .4, std('#c8a060'), 0, .2, 0, 12) }
  // le train
  const train = grp(g, TX, 0, -160)
  const caisse = (z, tete) => { const c = grp(train, 0, 0, z)
    box(c, 2.8, 2.7, 15.6, std('#e6e8ec', { metalness: .35, roughness: .35 }), 0, 1.35, 0); box(c, 2.82, .16, 15.6, em('#e8283a', .5), 0, .55, 0); box(c, 2.6, .25, 15.2, std('#b8bcc4', { metalness: .6 }), 0, 2.8, 0)
    for (const s of [-1, 1]) box(c, .02, .85, 13, em('#fff2dc', .9), s * 1.41, 1.75, 0)
    for (const dz of [-6, 0, 6]) for (const s of [-1, 1]) for (const co of [-1, 1]) { const p = box(c, .03, 2.05, .62, std('#cfd2d8', { metalness: .4 }), s * 1.42, 1.06, dz + co * .31); p.userData.porte = { s, dz, co } }
    if (tete) { const n = put(c, new T.SphereGeometry(1.4, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), std('#e6e8ec', { metalness: .35, roughness: .35 }), 0, 1.3, -7.8); n.rotation.x = -Math.PI / 2; n.scale.set(1, 1.6, .95); box(c, 1.9, .5, .05, em('#ffb21e', .9), 0, 2.4, -8.1) }
    lum(c, '#fff2dc', 3, 6, 0, 2.2, 0) }
  caisse(-16, true); caisse(0, false); caisse(16, false)
  const portes = []; train.traverse(o => o.userData.porte && portes.push(o))
  let tT = 0, la = false
  const l = {
    nom: ['赤い糸駅', 'LA GARE', '#e8283a', 'F'], scene: g, sol: 'pierre', ambiance: 'gare',
    zones: [[-2.2, 2.4, -34, 15.4], [-.3, 1.9, 15, 16.4]], obst: [[1.9, -2.2, 3, -1], [2.1, -18.2, 2.8, -15.8], [2.1, -28.2, 2.8, -25.8], [2.3, -32.6, 3, -29.4]],
    cam: { off: [-.9, 3.3, 6.2], look: [-.6, 1.1, -2.2] },
    spawns: { debut: { x: 0, z: 4, a: Math.PI }, quai: { x: -1.6, z: -4.8, a: 0 }, rue: { x: .8, z: 14.5, a: Math.PI }, coffre: { x: 1.2, z: -29, a: Math.PI }, gare: { x: -1.6, z: -4.8, a: 0 } },
    choses: [
      ...PORTES.map(z => ({ x: -2.15, z, r: 1.2, lab: 'MONTER', si: () => la, act: () => { ctx.ev('train'); if (ctx.E().obj.billet && !(ctx.E().cq.c8c || {}).fini) { ctx.chapEtape('a:dernier'); return ctx.dire(['Le dernier train. Celui qui te ramène.', 'Merci d’avoir habité notre ville tous les jours, pendant tout ce temps.', 'À très vite, pour de vrai cette fois.'], () => ctx.aller('train')) } ctx.aller('train') } })),
      { x: 2.2, z: -9, r: 1.6, lab: 'LIRE', act: () => ctx.dire(['Toutes nos lignes sont là, chaque station c’est un endroit qu’on a construit.', 'Monte dans le train et choisis où tu veux aller.']) },
      { x: 2.2, z: -13, r: 1.4, lab: 'LES ÉNIGMES', act: () => { const r = ['e1', 'e2', 'e10'].find(e => !ctx.E().e.includes(e)); r ? ctx.enigme(r) : ctx.dire(['T’as résolu les trois énigmes de la gare.']) } },
      { x: 1.8, z: -1.6, r: 1.2, lab: 'ACHETER', act: () => { ctx.bip(300, 0, .3, .08, 'triangle'); ctx.dire([['Un café en canette, c’est moi qui t’invite, 130 yen.', 'Un thé au lait chaud, pour te réchauffer les mains.', 'Un Pocari, t’as l’air d’avoir soif.', 'Un café noir sans sucre, comme toi.'][(ctx.E().cpt.cafe || 0) % 4]]); ctx.action('cafe') } },
      { x: -1.4, z: 8, r: 1.2, lab: 'LE BAMBOU', si: () => ctx.A.saison().tanabata || ctx.WHO === 'lina' || ctx.A.chapitreOuvert(ctx.A.CHAPITRES[7]), act: () => ctx.demander('Écris ton vœu sur un tanzaku, je l’accroche au bambou.', () => true, () => { document.querySelector('#dlg').classList.remove('on'); ctx.action('bambou'); ctx.banniere('七夕 · TON VŒU EST ACCROCHÉ', 'Le bambou de la gare') }) },
      { x: 2.0, z: -31, r: 1.6, lab: 'OUVRIR', act: () => ctx.coffre() },
      { x: 0, z: -20, r: 1.4, lab: 'L’HEURE', act: () => ctx.dire([`À Paris il est ${H('Europe/Paris')}, chez toi ${H('Asia/Tokyo')}.`]) },
      { x: .8, z: 15.6, r: 1.3, lab: 'SORTIR', act: () => ctx.aller('rue', 'gare', ['家', 'M01 · LA MAISON']) }
    ],
    noeuds: [{ id: 'n-gare-1', x: 2.1, z: -33.4 }, { id: 'n-gare-2', x: -1.9, z: 13.5, y: .5 }],
    cibles: { train: () => la ? new T.Vector3(TX, 1.5, -2) : null },
    entrer() { if (!la && tT === 0) tT = .001 },
    intro() { ctx.dire(['Te voilà à notre gare.', 'Le train arrive sur le quai, monte quand tu veux, il va partout où on a construit quelque chose.', 'Pour marcher c’est le rond en bas à gauche, et le bouton rouge pour faire les choses.', 'Ton carnet en haut c’est pour les quêtes, et ton GR est toujours avec toi pour les photos.']) },
    minute() { redraw(hz); redraw(tab) },
    update(dt) { if (!la && tT > 0) { tT = Math.min(1, tT + dt / 6); train.position.z = -160 + 160 * (1 - Math.pow(1 - tT, 3)); if (tT >= 1) { la = true; ctx.bip(988, 0, .4, .08); ctx.bip(784, .35, .6, .08) } }
      for (const p of portes) { const u = p.userData.porte, o = la && u.s > 0 ? .6 : 0, z0 = u.dz + u.co * .31; p.position.z += (z0 + u.co * o - p.position.z) * .1 } }
  }
  return l
})

// ======================= DANS LE TRAIN =======================
enregistrer('train', ctx => {
  const g = scene(false); g.background = new T.Color('#05040a'); g.add(new T.HemisphereLight('#fff', '#3a2a30', .8))
  const defile = []
  box(g, 3, .05, 24, std('#5a4a6a'), 0, 0, 0); box(g, 3, .05, 24, std('#e8e4dc'), 0, 2.3, 0)
  for (const s of [-1, 1]) { box(g, .05, 2.3, 24, std('#d9dde2', { metalness: .2 }), s * 1.5, 1.15, 0); box(g, .5, .12, 20, std('#3a6a5a'), s * 1.2, .45, 0); box(g, .12, .5, 20, std('#3a6a5a'), s * 1.42, .75, 0)
    const vt = tex(2048, 256, (c, w, h) => { c.fillStyle = '#0a0816'; c.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { const x = i * 23, bh = 40 + rnd() * 200; c.fillStyle = '#1a1432'; c.fillRect(x, h - bh, 20, bh); for (let k = 0; k < 10; k++) { c.fillStyle = rnd() < .6 ? '#ffcf7a' : '#ff4a7a'; c.fillRect(x + 3 + rnd() * 13, h - bh + 6 + rnd() * (bh - 10), 3, 3) } } }); vt.wrapS = T.RepeatWrapping; defile.push(vt)
    plane(g, 20, 1, vt, s * 1.47, 1.5, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2, true)
    for (let z = -9.5; z <= 9.5; z += .8) { const a = put(g, new T.TorusGeometry(.07, .01, 6, 16), std('#f2f2f2'), s * .75, 1.75, z); a.rotation.y = Math.PI / 2; box(g, .01, .3, .01, std('#888'), s * .75, 1.97, z) } }
  for (let z = -10; z <= 10; z += 2.5) { box(g, .15, .03, 1.6, em('#fff6e8', 1), 0, 2.27, z); lum(g, '#fff2dc', 1.6, 5, 0, 2.1, z) }
  let D = null
  const lcd = tex(512, 160, (c, w, h) => { c.fillStyle = '#08070a'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffb21e'; c.font = '700 30px monospace'; c.fillText(D ? '次は · PROCHAIN ARRÊT' : '行き先 · CHOISIS TA STATION', 16, 42); c.fillStyle = '#fff'; c.font = '900 44px sans-serif'; c.fillText(D ? D[0] : '路線図', 16, 108); c.fillStyle = D ? D[2] : '#e8283a'; c.fillRect(0, h - 14, w, 14) })
  box(g, 1.2, 2, .08, std('#2a2a30', { metalness: .4 }), 0, 1, -11.9); plane(g, 1, .32, lcd, 0, 2.05, -11.8, 0, true)
  const l = { nom: ['電車', 'DANS LE TRAIN', '#e8283a', 'F'], scene: g, fixe: true, ambiance: 'train', camFixe: { pos: [.2, 1.55, 8], look: [0, 1.4, -12] }, vite: 0,
    dest(nm, kj, c) { D = [nm, kj, c]; redraw(lcd) },
    entrer() { D = null; redraw(lcd); const t = ctx.trajetEnAttente(); if (t) return setTimeout(() => ctx.voyager(t.h, t.nm, t.kj, t.l, t.i), 600); ctx.ouvrirPlan(true) },
    update(dt, t) { for (const v of defile) v.offset.x += dt * (.02 + l.vite * .35) } }
  return l
})

// ======================= LA RUE DE LA MAISON =======================
enregistrer('rue', ctx => {
  const g = scene(true)
  const asph = rep(tex(256, 256, (c, w, h) => { c.fillStyle = '#3a3840'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(255,255,255,${Math.random() * .07})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2) } }), 4, 24)
  box(g, 9, .1, 60, std('#fff', { map: asph, roughness: .9 }), 0, -.05, -12); box(g, .12, .02, 60, bas('#f2f2f2'), -3.4, .01, -12); box(g, .12, .02, 60, bas('#f2f2f2'), 3.4, .01, -12)
  for (let i = 0; i < 6; i++) box(g, 5, .02, .45, bas('#ececec'), 0, .012, -21 + i * .9)
  // la maison, sur deux étages, avec le dôme sur le toit
  const m = grp(g, -6, 0, -5); box(m, 5, 5.6, 6, std('#d8d0c2'), 0, 2.8, 0); box(m, 5.4, .25, 6.4, std('#3a3438'), 0, 5.7, 0)
  box(m, .08, 2.1, 1.1, std('#7a5236'), 2.51, 1.05, 1.2); sph(m, .05, std('#d4b060', { metalness: .8 }), 2.57, 1.05, 1.55); box(m, .5, .06, 1.4, std('#3a3438'), 2.75, 2.25, 1.2)
  box(m, .06, 1, 1.4, em('#ffcf8a', 1.3), 2.51, 3.9, -1.2); box(m, .06, 1, 1.4, em('#ffcf8a', .9), 2.51, 3.9, 1.2); box(m, .06, .9, 1.1, em('#ffd8a0', 1.1), 2.51, 1.4, -1.4)
  const dome = put(m, new T.SphereGeometry(1.2, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), std('#f2efe8', { roughness: .5 }), 0, 5.85, -1); cyl(m, 1.22, 1.22, .3, std('#e8e2d8'), 0, 5.95, -1, 24)
  lum(g, '#ffcf8a', 5, 7, -3.2, 3.6, -5); lum(g, '#ffcf8a', 4, 5, -3.0, 1.8, -4)
  plane(m, .7, .26, tex(256, 96, (c, w, h) => { c.fillStyle = '#f4f1ea'; c.fillRect(0, 0, w, h); c.fillStyle = '#111'; c.font = '900 46px serif'; c.fillText('赤い糸', 12, 58); c.font = '700 22px monospace'; c.fillText('LA MAISON', 120, 86) }), 2.55, 2.35, 2.1, Math.PI / 2)
  const mg = grp(g, -6, 0, -13.5); box(mg, 5, 4.2, 7, std('#2a2a30'), 0, 2.1, 0); box(mg, .06, 2.4, 5, em('#fff2dc', .9), 2.51, 1.4, 0); lum(g, '#fff2dc', 6, 7, -2.8, 1.5, -13.5)
  plane(mg, 4, .6, tex(512, 96, (c, w, h) => { c.fillStyle = '#c8261e'; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.font = '900 50px sans-serif'; c.fillText('家具 · LE MAGASIN', 16, 66) }), 2.56, 3.3, 0, Math.PI / 2, true)
  for (const [z, c] of [[-9.2, '#e8283a'], [-10.3, '#2a6ad6']]) { const v = grp(g, -3.1, 0, z, Math.PI / 2); box(v, 1, 1.85, .7, std(c, { roughness: .4 }), 0, .93, 0); box(v, .8, 1, .02, em('#fff6e8', .8), 0, 1.25, .36) } lum(g, '#fff6e8', 3, 4, -2.2, 1.2, -9.7)
  cyl(g, .28, .28, 1.2, std('#c8201c', { roughness: .4 }), -2.9, .6, -1.6, 24); cyl(g, .34, .3, .1, std('#c8201c'), -2.9, 1.25, -1.6, 24); box(g, .3, .04, .02, bas('#111'), -2.9, 1.0, -1.32)
  for (const [x, z] of [[3.7, -4], [3.7, -16], [-3.9, -22]]) { cyl(g, .13, .16, 8, std('#6a6670'), x, 4, z, 10); box(g, 1.4, .08, .08, std('#4a4650'), x, 7.4, z) }
  for (const y of [7.3, 7.0, 6.7]) { const pts = []; for (let i = 0; i <= 40; i++) { const t = i / 40; pts.push(new T.Vector3(3.7 - 7.6 * t, y - Math.sin(t * Math.PI) * .6, -4 - 18 * t)) } g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts), 60, .012, 4), bas('#111'))) }
  const kb = grp(g, 5.6, 0, -24); box(kb, 5, 3.6, 6, std('#f2f2f2'), 0, 1.8, 0); box(kb, .06, 2.4, 5, em('#ffffff', 1.2), -2.51, 1.3, 0); box(kb, .1, .5, 5.4, em('#2aa86b', 1.2), -2.55, 3.1, 0); lum(g, '#f4fff8', 8, 10, 2.8, 1.5, -24)
  // vapeur du konbini (bouche d'aération)
  const vap = []; for (let i = 0; i < 8; i++) { const s = sph(g, .25, new T.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: .12, depthWrite: false }), 3.0, .3, -21); vap.push(s); s.userData.p = i / 8 }
  // l'entrée de la gare, sur le trottoir
  const gr = grp(g, 5.4, 0, 2.2, -Math.PI / 2)
  for (const x of [-1.5, 1.5]) box(gr, .1, 2.4, 3, std('#55525e', { metalness: .5 }), x, 1.2, 0)
  box(gr, 3.4, .12, 3.4, std('#2a2832'), 0, 2.45, 0); box(gr, 3.4, .35, .1, em('#e8283a', .6), 0, 2.25, -1.7)
  for (let i = 0; i < 8; i++) box(gr, 2.9, .12, .36, std('#5a5862'), 0, -.06 - i * .18, -1.2 + i * .36)
  const gs = enseigne('赤い糸駅', '↓ LA GARE', '#f4f1ea', '#111', '#e8283a', 512, 160)
  const pn = grp(gr, -1.9, 0, -1.6); box(pn, .1, 2.6, .1, std('#55525e'), 0, 1.3, 0); plane(pn, 1.1, .34, gs, 0, 2.75, .06, 0, true); plane(pn, 1.1, .34, gs, 0, 2.75, -.06, Math.PI, true)
  lum(g, '#fff2dc', 4, 6, 4, 2, 2.2)
  for (const z of [-8, -18, -28]) { lum(g, '#ffe8c8', 5, 9, 3.0, 5.6, z); box(g, .4, .1, .15, em('#fff2dc'), 3.0, 5.7, z) }
  ville(g, 34, -20, -Math.PI / 2, 120, 26); ville(g, -34, -20, Math.PI / 2, 120, 26); ville(g, 0, -50, 0, 90, 30)
  // le torii au bout de la rue, vers le sanctuaire
  const to = grp(g, 0, 0, -31.2); for (const x of [-1.6, 1.6]) cyl(to, .14, .16, 3.6, std('#d8401e', { roughness: .6 }), x, 1.8, 0, 12); box(to, 4.4, .22, .3, std('#1a1a1a'), 0, 3.7, 0); box(to, 3.8, .16, .22, std('#d8401e'), 0, 3.2, 0); box(to, .3, .5, .1, std('#1a1a1a'), 0, 3.45, .1)
  for (const x of [-1, 1]) { const l2 = grp(g, x * 2.4, 0, -29.5); cyl(l2, .12, .2, .9, std('#9a9690'), 0, .45, 0, 8); box(l2, .35, .35, .35, em('#ffe0a0', .5), 0, 1.1, 0); put(l2, new T.ConeGeometry(.32, .25, 4), std('#9a9690'), 0, 1.4, 0).rotation.y = Math.PI / 4 }
  lum(g, '#ffd0a0', 3, 6, 0, 2, -30)
  // les machines à capsules devant le konbini
  for (let i = 0; i < 3; i++) { const m2 = grp(g, 3.25, 0, -21.2 + i * .6, -Math.PI / 2); box(m2, .5, .6, .45, std(['#e8283a', '#2a6ad6', '#e8b923'][i]), 0, .3, 0); const gl = sph(m2, .22, new T.MeshStandardMaterial({ color: '#fff', transparent: true, opacity: .35, roughness: .1 }), 0, .82, 0); for (let k = 0; k < 6; k++) sph(m2, .06, std(['#ff6a8a', '#ffd45a', '#6ac8ff'][k % 3]), Math.sin(k) * .1, .75 + (k % 3) * .06, Math.cos(k) * .1) }
  // le chat de la rue
  const ch = chat(g, 1.8, -6); let chT = 0, chCible = new T.Vector3(1.8, 0, -6)
  // des passants
  const passants = []; const pal = ['#2b3a5a', '#7a2a2a', '#3a5a3a', '#c8a878', '#6a6a72', '#1c1b22']
  for (let i = 0; i < 3; i++) { const p = creer({ peau: ['#f6dcc4', '#d9a77e', '#b97f56'][i], coiffure: ['courts', 'carré', 'chignon'][i], cheveux: ['#141012', '#3a2418', '#6b3e22'][i], haut: ['manteau', 'veste', 'sweat'][i], hautC: pal[i * 2], basC: pal[i * 2 + 1], cou: 'rien', tete: i === 2 ? 'casque audio' : 'rien' }, false); p.position.set(i % 2 ? 2.5 : -2.4, 0, -28 + i * 9); p.userData.v = (i % 2 ? 1 : -1) * (.9 + i * .2); p.userData.pas = i; g.add(p); passants.push(p) }
  const l = {
    nom: ['家 · M01', 'LA MAISON', '#9b7fe0', 'M'], scene: g, sol: 'bitume', ambiance: 'rue',
    zones: [[-3.1, 3.3, -30, 5], [-1.5, 1.5, -31, -29]], obst: [[-3.4, -10.9, -2.6, -8.6], [-3.25, -1.95, -2.55, -1.25], [3.0, -.2, 3.4, 4.6]],
    cam: { off: [1.2, 3.6, 6.4], look: [-.6, 1.1, -2.2] },
    spawns: { lieu: { x: 2.2, z: -12, a: -Math.PI / 2 }, debut: { x: 2.4, z: 2.2, a: Math.PI }, gare: { x: 2.4, z: 2.2, a: Math.PI }, konbini: { x: 2.4, z: -24, a: -Math.PI / 2 }, sanctuaire: { x: 0, z: -28.4, a: 0 }, maison: { x: -2.3, z: -3.8, a: Math.PI / 2 }, magasin: { x: -2.3, z: -13.5, a: Math.PI / 2 } },
    choses: [
      { x: -3.0, z: -3.8, r: 1.2, lab: 'ENTRER', act: () => { ctx.sfx.porte(); ctx.ev('entrer'); ctx.aller('maison', 'entree') } },
      { x: -3.0, z: -13.5, r: 1.6, lab: 'ENTRER', act: () => import('./magasin3d.js?v=1797019340').then(m => m.ouvrir()) },
      { x: -2.4, z: -1.6, r: .9, lab: 'ÉCRIRE', act: () => ctx.cabine() },
      { x: 3.0, z: -24, r: 1.6, lab: 'ENTRER', act: () => { [659, 523, 659, 784].forEach((f, i) => ctx.bip(f, i * .18, .25, .05)); ctx.aller('konbini', 'entree') } },
      { x: -99, z: -99, r: 0, lab: 'X', act: () => { ctx.sfx.piece(); [523, 659, 784, 659].forEach((f, i) => ctx.bip(f, i * .15, .2, .05)); ctx.dire([['Le konbini est ouvert toute la nuit, comme ceux en bas de chez toi.', 'Un onigiri au saumon et un thé au lait, comme d’hab.'], ['Un nikuman tout chaud. Fais attention c’est brûlant.'], ['Des mochi pour le nouvel an, et un magazine de photo.'], ['Une glace, même en hiver.']][(ctx.E().cpt.konbini || 0) % 4]); ctx.action('konbini') } },
      { x: 3.0, z: -20.6, r: 1.0, lab: 'LES CAPSULES', act: () => ctx.gacha() },
      { x: 0, z: -29.6, r: 1.6, lab: 'LE SANCTUAIRE', act: () => ctx.aller('sanctuaire', 'rue', ['神社', 'LE SANCTUAIRE']) },
      { x: 2.9, z: 2.2, r: 1.5, lab: 'LA GARE', act: () => ctx.aller('gare', 'rue', ['赤い糸駅', 'LA GARE']) },
      { x: 0, z: 0, r: 0, lab: 'CARESSER', act: () => { ctx.dire([['Il ronronne. Il vient tous les soirs, je crois qu’il t’attendait.', 'Il s’appelle pas encore. Trouve-lui un nom.', 'Il se roule par terre, il t’aime bien.', 'Il miaule une fois et repart faire sa ronde.'][(ctx.E().cpt.chat || 0) % 4]]); ctx.bip(90, 0, 1.2, .05, 'sawtooth'); ctx.action('chat') } }
    ],
    noeuds: [{ id: 'n-rue-1', x: -2.8, z: -26 }, { id: 'n-rue-2', x: 2.9, z: -12 }, { id: 'n-rue-3', x: -.2, z: -29.3, y: .4 }],
    cibles: { chat: () => ch.position.clone().add(new T.Vector3(0, .25, 0)) },
    entrer() { ctx.ev('rue'); if (!ctx.E().vu.rue) { ctx.E().vu.rue = 1; ctx.sauver(); ctx.dire(['C’est notre rue. La maison c’est celle avec la lumière et le dôme sur le toit.', 'À côté y a le magasin pour les meubles, et la boîte aux lettres rouge c’est pour m’écrire.']) } },
    update(dt, t) { const cc = l.choses.find(c => c.lab === 'CARESSER'); cc.x = ch.position.x; cc.z = ch.position.z; cc.r = 1.1
      chT -= dt; if (chT < 0) { chT = 3 + Math.random() * 5; chCible.set(-2 + Math.random() * 4.5, 0, -14 + Math.random() * 12) } const d = chCible.clone().sub(ch.position); d.y = 0; if (d.length() > .2) { d.normalize(); ch.position.addScaledVector(d, dt * .6); ch.rotation.y = Math.atan2(d.x, d.z) } ch.userData.queue.rotation.z = Math.sin(t * 3) * .3
      for (const p of passants) { p.position.z += p.userData.v * dt; if (p.position.z > 3) p.position.z = -30; if (p.position.z < -30) p.position.z = 3; p.rotation.y = p.userData.v > 0 ? 0 : Math.PI; p.userData.pas += dt * 8; animer(p, p.userData.pas, .8, t) }
      for (const s of vap) { s.userData.p = (s.userData.p + dt * .25) % 1; const k = s.userData.p; s.position.set(3.0 + Math.sin(k * 6 + t) * .2, .2 + k * 2.2, -21); s.scale.setScalar(.6 + k * 2); s.material.opacity = .14 * (1 - k) } }
  }
  return l
})

// ======================= LA RUELLE DU KISSA =======================
enregistrer('ruelle', ctx => {
  const g = scene(true)
  box(g, 5, .1, 22, std('#2e2a30', { roughness: .9 }), 0, -.05, -5)
  for (const s of [-1, 1]) box(g, .3, 6, 22, std('#22202a'), s * 2.6, 3, -5)
  // le kissa, à gauche
  const fac = grp(g, -2.4, 0, -6)
  box(fac, .2, 4, 5, std('#3a2a1e'), 0, 2, 0); for (let z = -2.3; z <= 2.3; z += .22) box(fac, .05, 3, .1, std('#6b4a2e'), .13, 1.9, z)
  box(fac, .08, 2.1, 1.1, std('#2a1a10'), .17, 1.05, -1.4); box(fac, .04, 1.1, 2, em('#ffb26a', .9), .16, 1.5, 1)
  plane(fac, 2.6, .8, tex(512, 160, (c, w, h) => { c.fillStyle = '#1a120c'; c.fillRect(0, 0, w, h); c.fillStyle = '#ffcf7a'; c.font = '900 64px serif'; c.fillText('喫茶 · KISSA', 24, 84); c.font = '700 30px monospace'; c.fillText('JAZZ · SATURNE', 24, 134) }), .19, 3.45, 0, Math.PI / 2, true)
  const neo = neon(g, -2.18, 2.6, -2.8, Math.PI / 2, 'JAZZ', '#ff3a8a', 1.3, .45)
  for (const z of [-8.4, -3.6]) { sph(g, .26, em('#ff3a2a', 1.1), -1.9, 2.7, z).scale.set(.8, 1.2, .8); lum(g, '#ff6a3a', 2.5, 4, -1.7, 2.6, z) }
  lum(g, '#ffb26a', 3, 5, -1.4, 1.5, -5)
  // un izakaya à droite, avec son noren
  const iz = grp(g, 2.4, 0, -10); box(iz, .2, 4, 4, std('#2a2420'), 0, 2, 0); box(iz, .04, 1.6, 2, em('#ffcf8a', .7), -.12, 1.3, 0)
  for (let i = 0; i < 4; i++) box(iz, .02, .7, .46, std('#2a3a6a', { roughness: 1 }), -.16, 2.15, -.72 + i * .48)
  sph(g, .3, em('#ffe8c0', 1), 1.9, 2.8, -8.2).scale.set(.85, 1.25, .85); lum(g, '#ffcf8a', 3, 5, 1.6, 2, -10)
  // distributeur, cartons, vélo
  const v = grp(g, 2.1, 0, -2, -Math.PI / 2); box(v, 1, 1.85, .7, std('#2a6ad6', { roughness: .4 }), 0, .93, 0); box(v, .8, 1, .02, em('#fff6e8', .8), 0, 1.25, .36); lum(g, '#fff6e8', 2, 3, 1.4, 1.2, -2)
  box(g, .6, .4, .5, std('#b08a5a'), 2.0, .2, -13); box(g, .5, .35, .45, std('#a07a4a'), 2.0, .58, -13.1)
  // le métro, derrière
  const ent = grp(g, 2.05, 0, .9, -Math.PI / 2); for (const x of [-1.3, 1.3]) box(ent, .1, 2.4, 1.2, std('#55525e', { metalness: .5 }), x, 1.2, 0); box(ent, 2.8, .12, 1.3, std('#2a2832'), 0, 2.45, 0); box(ent, 2.8, .35, .1, em('#f39700', .7), 0, 2.25, -.65); for (let i = 0; i < 6; i++) box(ent, 2.4, .1, .3, std('#5a5862'), 0, -.05 - i * .16, -.4 + i * .28)
  plane(ent, 2.4, .45, enseigne('喫茶駅 · S01', '↓ LA GARE', '#f4f1ea', '#111', '#f39700', 512, 110), 0, 2.9, -.68, Math.PI, true)
  ville(g, 0, -40, 0, 60, 30)
  const l = { nom: ['喫茶 · S01', 'LA RUELLE DU KISSA', '#f39700', 'S'], scene: g, sol: 'pierre', ambiance: 'rue',
    zones: [[-2.1, 2.1, -14, 2.6]], obst: [[1.6, -2.6, 2.6, -1.4], [1.6, -13.5, 2.4, -12.5], [1.35, -.5, 2.6, 2.3]], cam: { off: [.6, 3.4, 5.6], look: [-.3, 1.2, -2.2] },
    spawns: { debut: { x: .3, z: 1.2, a: Math.PI }, gare: { x: .3, z: 1.2, a: Math.PI }, bar: { x: -1.4, z: -7.4, a: Math.PI / 2 }, arcade: { x: 1.2, z: -10.2, a: -Math.PI / 2 } },
    choses: [
      { x: -1.9, z: -7.4, r: 1.2, lab: 'ENTRER', act: () => { ctx.sfx.porte(); ctx.ev('bar'); ctx.aller('bar', 'porte') } },
      { x: 1.8, z: -10, r: 1.3, lab: 'REGARDER', act: () => ctx.dire(['Ça sent le yakitori. Un soir on ira, toi et moi.']) },
      { x: .9, z: .9, r: 1.0, lab: 'LA GARE', act: () => ctx.aller('gare', 'quai', ['赤い糸駅', 'LA GARE']) }
    ],
    noeuds: [{ id: 'n-ruelle', x: 1.5, z: -13.6, y: 1.3 }],
    cibles: { neon: () => neo.position.clone() },
    entrer() { ctx.ev('ruelle'); if (!ctx.E().vu.ruelle) { ctx.E().vu.ruelle = 1; ctx.sauver(); ctx.dire(['Le kissa c’est la porte en bois à gauche, sous les lanternes.']) } },
    update(dt, t) { neo.material.opacity = Math.random() < .03 ? .3 : 1 } }
  return l
})

// ======================= LE KISSA =======================
enregistrer('bar', ctx => {
  const g = scene(false); g.background = new T.Color('#0a0604'); g.fog = new T.Fog('#0a0604', 12, 30)
  const parquet = rep(tex(256, 256, (c, w, h) => { for (let i = 0; i < 8; i++) { c.fillStyle = i % 2 ? '#5a3a22' : '#4a2e1a'; c.fillRect(0, i * 32, w, 32); c.fillStyle = '#0003'; c.fillRect(0, i * 32 + 30, w, 2) } }), 3, 3)
  box(g, 8.4, .1, 7.4, std('#fff', { map: parquet, roughness: .6 }), 0, -.05, 0)
  const mur = std('#3a2418', { roughness: .9 }); box(g, 8.4, 3.2, .12, mur, 0, 1.6, -3.76); box(g, .12, 3.2, 7.4, mur, -4.26, 1.6, 0); box(g, .12, 3.2, 7.4, mur, 4.26, 1.6, 0)
  for (let x = -4; x <= 4; x += .4) box(g, .05, 1, .04, std('#6b4a2e'), x, .5, -3.68)
  // le comptoir
  rbox(g, 5.4, 1.05, .7, .03, std('#4a2e1a', { roughness: .5 }), -.5, .53, -2.2); box(g, 5.6, .06, .8, std('#7a5236', { roughness: .35 }), -.5, 1.08, -2.2)
  for (let i = 0; i < 5; i++) tabouret(g, -2.6 + i * 1.05, -1.4, '#7a2a2a')
  // derrière le comptoir : bouteilles et disques
  for (let r = 0; r < 3; r++) { box(g, 5.4, .04, .3, std('#6b4a2e'), -.5, 1.4 + r * .5, -3.55); for (let i = 0; i < 18; i++) { const c = ['#2a5a2a', '#7a3a1a', '#c8a050', '#e8e4dc', '#3a1a1a'][(i + r) % 5]; cyl(g, .05, .05, .32, std(c, { roughness: .2, transparent: true, opacity: .85 }), -3 + i * .29, 1.58 + r * .5, -3.55, 8) } }
  lum(g, '#ffb26a', 3, 5, -.5, 2.6, -2.6)
  for (const x of [-2.4, -.5, 1.4]) { cyl(g, .01, .01, .8, std('#111'), x, 2.8, -2.2, 4); put(g, new T.SphereGeometry(.16, 16, 10, 0, 6.29, 0, 1.6), em('#ffcf8a', .9), x, 2.35, -2.2); lum(g, '#ffcf8a', 2.4, 4, x, 2.2, -2.2) }
  // le mur de disques à droite
  const mdisq = tex(512, 512, (c, w, h) => { c.fillStyle = '#2a1a10'; c.fillRect(0, 0, w, h); const cs = ['#e8283a', '#f2efe8', '#1c1b22', '#e8b923', '#2a4a7a', '#3a5a3a', '#c8a878', '#7a3a6a']; for (let r = 0; r < 8; r++) for (let i = 0; i < 60; i++) { c.fillStyle = cs[(r * 7 + i * 3) % 8]; c.fillRect(6 + i * 8.4, 6 + r * 63, 6, 56) } })
  const murP = plane(g, 3.6, 2.4, mdisq, 4.19, 1.6, .6, -Math.PI / 2)
  // nos vraies pochettes sur le mur
  ctx.nosSons && ctx.nosSons().then(l => { const arts = l.map(t => t.art).filter(Boolean).slice(0, 40); if (!arts.length) return; const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 683; const x = cv.getContext('2d'); x.fillStyle = '#2a1a10'; x.fillRect(0, 0, 1024, 683); const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; murP.material.map = tx; murP.material.needsUpdate = true
    arts.forEach((u, i) => { const im = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => { x.drawImage(im, 8 + (i % 8) * 127, 8 + Math.floor(i / 8) * 135, 120, 120); tx.needsUpdate = true }; im.src = u.replace('600x600', '300x300') }) })
  // les enceintes, à gauche, et le piano
  for (const z of [-2.6, 2.2]) { rbox(g, .7, 1.4, .6, .02, std('#4a2e1a'), -3.8, .7, z); for (const y of [.4, 1.0]) { const c = cyl(g, .22, .22, .03, std('#111'), -3.45, y, z, 24); c.rotation.z = Math.PI / 2 } }
  const pia = grp(g, -3.75, 0, .2, Math.PI / 2); box(pia, 1.5, 1.25, .55, std('#111', { roughness: .25 }), 0, .63, 0); box(pia, 1.4, .04, .25, std('#f2efe8'), 0, .78, .36); for (let i = 0; i < 20; i++) box(pia, .03, .02, .14, std('#111'), -.65 + i * .07, .8, .32)
  // une banquette et une table
  rbox(g, 1.8, .45, .6, .05, std('#7a2a2a', { roughness: .95 }), 1.8, .23, 2.9); rbox(g, 1.8, .6, .15, .05, std('#7a2a2a'), 1.8, .65, 3.2); table(g, 1.8, 2.2, 1.2, .6, '#4a2e1a', .7)
  lampe(g, 3.6, 3.1, 1.3)
  // le jukebox, et l'ardoise du patron
  const jb = grp(g, 3.9, 0, 2.2, -Math.PI / 2); rbox(jb, 1, 1.6, .6, .2, std('#7a2a1a', { roughness: .4 }), 0, .8, 0); put(jb, new T.CylinderGeometry(.5, .5, .62, 24, 1, false, 0, Math.PI), em('#ffb24a', .6), 0, 1.6, 0).rotation.set(Math.PI / 2, 0, Math.PI / 2); box(jb, .7, .4, .02, em('#ffe0a0', .7), 0, 1.0, .31); for (let i = 0; i < 12; i++) box(jb, .06, .04, .02, std('#ddd'), -.25 + (i % 4) * .17, .65 - Math.floor(i / 4) * .07, .31)
  lum(g, '#ffb24a', 2, 3, 3.5, 1.4, 2.2)
  plane(g, .8, .55, tex(256, 176, (x, W, H) => { x.fillStyle = '#1a1a1a'; x.fillRect(0, 0, W, H); x.strokeStyle = '#7a5236'; x.lineWidth = 10; x.strokeRect(0, 0, W, H); x.fillStyle = '#f4f1ea'; x.font = '400 26px cursive'; x.fillText('Ce soir', 24, 50); x.font = '700 30px cursive'; x.fillText('Kind of Blue', 24, 100); x.font = '400 26px cursive'; x.fillText('1959', 24, 145) }), -2.0, 1.9, -3.4, 0)
  // la platine sur le comptoir
  const pl = platine(g, 1.6, 1.11, -2.2, 0)
  // le patron
  const patron = creer({ peau: '#d9a77e', coiffure: 'rasés', cheveux: '#c8c4bc', haut: 'chemise', hautC: '#f2efe8', bas: 'large', basC: '#1c1b22', lunettes: 'rondes', cou: 'rien', tete: 'rien' }, false)
  patron.position.set(-.8, 0, -3.0); g.add(patron); box(patron, .54, .5, .02, std('#3a2a1e'), 0, 1.05, .3)
  lum(g, '#ff8a4a', 2, 6, 0, 2.4, 1.5)
  let tourne = false
  const l = { nom: ['喫茶 · KISSA', 'SATURNE', '#f39700', 'S'], scene: g, sol: 'bois', ambiance: 'bar',
    zones: [[-3.4, 3.8, -1.3, 3.3]], obst: [[.9, 1.8, 2.7, 3.6], [1.2, 1.9, 2.4, 2.5], [3.6, 1.7, 4.3, 2.7]],
    cam: { off: [0, 5.2, 6.2], look: [0, .8, -1.6], bornes: [-1.2, 1.2, -9, 9] },
    spawns: { debut: { x: 3.2, z: 2.6, a: Math.PI }, porte: { x: 3.2, z: 2.6, a: Math.PI } },
    choses: [
      { x: -.8, z: -1.3, r: 1.2, lab: 'PARLER', act: () => { ctx.ev('patron'); const e = ctx.E(); if (!e.vu.patron) { e.vu.patron = 1; ctx.sauver(); ctx.dire(['Le patron te fait un petit signe de tête. Il parle pas beaucoup, mais il m’a dit qu’il te garderait toujours la place au bout du comptoir.', 'Il te tend un disque. Il dit que tu sauras quoi en faire.'], () => ctx.donner('disque')) } else ctx.enigme('e9') } },
      { x: 1.6, z: -1.3, r: 1.1, lab: 'LA PLATINE', act: () => { if (!ctx.E().sac.disque) return ctx.kissa ? ctx.kissa('mur') : ctx.dire(['La platine attend un disque. Demande au patron.']); setTimeout(() => ctx.kissa && ctx.kissa('mur'), 2500); tourne = true; ctx.ev('disque'); ctx.action('disque'); ctx.dire(['Le disque tourne. Le patron ferme les yeux.', 'Si tu veux écouter pour de vrai, le kissa d’en haut t’attend.'], () => ctx.kissa()) } },
      { x: 3.6, z: .6, r: 1.3, lab: 'LE JUKEBOX', act: () => ctx.jukebox() },
      { x: .6, z: 1.0, r: 1.0, bar: 1, lab: 'LE KISSA DE SATURNE', aide: 'disques, radio, disque du soir, anneaux', act: () => ctx.kissa() },
      { x: 3.4, z: 2.2, r: .8, lab: 'LE CLAVIER', act: () => ctx.mystere('jukebox') },
      { x: -2.0, z: -1.3, r: .9, lab: 'L’ARDOISE', act: () => ctx.dire(['À la craie, de la main du patron. « Ce soir · Kind of Blue · 1959 ».']) },
      { x: -3.0, z: .2, r: 1.2, lab: 'JOUER', act: () => { const M = [[261, 330, 392, 494, 587, 523, 392, 330], [349, 440, 523, 659, 587, 523, 440], [293, 349, 440, 523, 494, 440, 392]][(ctx.E().cpt.piano || 0) % 3]; M.forEach((f, i) => ctx.bip(f, i * .22, .8, .06, 'triangle')); ctx.dire(['Le piano est un peu faux, mais ça lui va bien.']); ctx.action('piano') } },
      { x: 3.2, z: 3.0, r: .9, lab: 'SORTIR', act: () => { ctx.sfx.porte(); ctx.aller('ruelle', 'bar') } }
    ],
    noeuds: [{ id: 'n-bar', x: -3.1, z: 2.9, y: .4 }],
    cibles: { patron: () => patron.position.clone().add(new T.Vector3(0, 1.4, 0)) },
    update(dt, t) { if (tourne) { pl.userData.disque[0].rotation.y += dt * 3.5; pl.userData.disque[1].rotation.y += dt * 3.5 } patron.rotation.y = Math.sin(t * .4) * .3; animer(patron, 0, 0, t) } }
  return l
})
