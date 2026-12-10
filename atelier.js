// L'ATELIER · la cuisine se personnalise, comme chez un architecte d'intérieur.
// La porte du magasin (mur de gauche) s'ouvre quand les sept énigmes de la cuisine sont trouvées : une lumière par énigme.
// Ensuite : murs (peinture, papier peint, carrelage), sol (bois et poses, tatami, béton…), bois des meubles, lumière,
// objets du magasin (placer, tourner, recolorer, agrandir, enlever) et un plan vu du dessus.
import { catalogue, charger, chargerURL, RAYONS } from './catalogue.js?v=4'
import { build as fabBuild } from './fabrique.js?v=1'

export const ENIGMES = ['love-supreme', 'countdown', 'epices', 'mojo', 'detroit-313', 'house', 'vitesse']
export const TRAPPE = ['round-midnight', 'nombre-or']

import { COULEURS, BOIS, woodCanvas } from './materiaux.js?v=1'
export { COULEURS, BOIS, woodCanvas }
const COUL = Object.fromEntries(COULEURS.map(c => [c[0], c]))
const lum = h => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114) / 255 }
const ink = (h, a = .55) => lum(h) > .55 ? `rgba(30,25,35,${a})` : `rgba(255,250,240,${a})`
const BOISK = Object.fromEntries(BOIS.map(b => [b[0], b]))
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647
/* ---------- les motifs : papiers peints, carrelages, sols. Chaque motif dessine un raccord (canvas) et dit sa taille réelle en mètres ---------- */
const C = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return [cv, cv.getContext('2d')] }
const PAPIERS = {
  asanoha: ['Asanoha', '麻の葉', 'Feuille de chanvre. Le chanvre pousse droit et vite : on habillait les nouveau-nés de ce motif pour qu’ils grandissent en bonne santé.', (bg) => { const L = 128, H = L * Math.sqrt(3), [cv, g] = C(2 * L, Math.round(2 * H)); g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height); g.strokeStyle = ink(bg); g.lineWidth = 2.2
    const tri = (a, b, c) => { const m = [(a[0] + b[0] + c[0]) / 3, (a[1] + b[1] + c[1]) / 3]; g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c); g.closePath(); for (const v of [a, b, c]) { g.moveTo(...m); g.lineTo(...v) } g.stroke() }
    for (let r = -1; r < 3; r++) for (let q = -2; q < 4; q++) { const x0 = q * L + (r % 2 ? L / 2 : 0), y0 = r * H; tri([x0, y0], [x0 + L, y0], [x0 + L / 2, y0 + H]); tri([x0 + L, y0], [x0 + L / 2, y0 + H], [x0 + 1.5 * L, y0 + H]) }
    return [cv, .3, .3 * 2 * H / (2 * L)] }],
  seigaiha: ['Seigaiha', '青海波', 'Les vagues de la mer, rangée après rangée. Le nom vient d’une danse de cour, le gagaku. On y lit un souhait de calme.', (bg) => { const R = 64, [cv, g] = C(4 * R, 2 * R); const fg = ink(bg, .7)
    g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height)
    for (let row = -1; row < 5; row++) { const y = row * R / 2, off = row % 2 ? R : 0; for (let i = -1; i < 4; i++) { const x = i * 2 * R + off; for (let k = 0; k < 4; k++) { const rr = R * (1 - k * .24); g.beginPath(); g.arc(x, y + R, rr, Math.PI, 0); g.lineTo(x + rr, y + R); g.fillStyle = k % 2 ? fg : bg; g.fill(); if (k === 0) { g.strokeStyle = fg; g.lineWidth = 2; g.stroke() } } } }
    return [cv, .32, .16] }],
  shippo: ['Shippō', '七宝', 'Les « sept trésors » du bouddhisme. Des cercles qui se chevauchent sans fin : l’harmonie, les liens entre les gens.', (bg) => { const P = 128, [cv, g] = C(P, P); g.fillStyle = bg; g.fillRect(0, 0, P, P); g.strokeStyle = ink(bg); g.lineWidth = 2.4
    for (const [x, y] of [[0, 0], [P, 0], [0, P], [P, P], [P / 2, P / 2], [P / 2, -P / 2], [P / 2, 1.5 * P], [-P / 2, P / 2], [1.5 * P, P / 2]]) { g.beginPath(); g.arc(x, y, P / 2 * Math.SQRT2, 0, 6.283); g.stroke() }
    return [cv, .18, .18] }],
  ichimatsu: ['Ichimatsu', '市松', 'Le damier, du nom d’un acteur de kabuki du XVIIIe siècle, Sanogawa Ichimatsu, qui le portait sur son costume. L’emblème des Jeux de Tokyo 2020 en est tiré.', (bg) => { const [cv, g] = C(128, 128); g.fillStyle = bg; g.fillRect(0, 0, 128, 128); g.fillStyle = ink(bg, .5); g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); return [cv, .24, .24] }],
  kikko: ['Kikkō', '亀甲', 'La carapace de tortue : des hexagones. La tortue vit très longtemps, c’est un vœu de longévité.', (bg) => { const s = 40, w = Math.sqrt(3) * s, [cv, g] = C(Math.round(w * 2), s * 3); g.fillStyle = bg; g.fillRect(0, 0, cv.width, cv.height); g.strokeStyle = ink(bg); g.lineWidth = 2.4
    const hex = (cx, cy) => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; g.lineTo(cx + Math.cos(a) * s, cy + Math.sin(a) * s) } g.closePath(); g.stroke(); g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; g.lineTo(cx + Math.cos(a) * s * .72, cy + Math.sin(a) * s * .72) } g.closePath(); g.stroke() }
    for (let r = -1; r < 3; r++) for (let q = -1; q < 3; q++) hex(q * w + (r % 2 ? w / 2 : 0), r * 1.5 * s)
    return [cv, .2, .2 * (3 * s) / (2 * w)] }],
  yagasuri: ['Yagasuri', '矢絣', 'Les plumes de flèche. Une flèche tirée ne revient pas : on offrait ce motif aux jeunes mariées. À l’époque Meiji, l’uniforme des étudiantes.', (bg) => { const [cv, g] = C(128, 128); g.fillStyle = bg; g.fillRect(0, 0, 128, 128); g.fillStyle = ink(bg, .6)
    for (let c = 0; c < 2; c++) { const x = c * 64, y0 = c * 32; for (let k = -1; k < 3; k++) { const y = y0 + k * 64; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 32, y + 22); g.lineTo(x + 64, y); g.lineTo(x + 64, y + 42); g.lineTo(x + 32, y + 64); g.lineTo(x, y + 42); g.closePath(); g.fill() } }
    return [cv, .2, .2] }],
  rayures: ['Rayures', '', 'L’atelier de tissage du Bauhaus, avec Gunta Stölzl et Anni Albers, a fait des bandes et des grilles un vrai langage.', (bg) => { const [cv, g] = C(128, 16); g.fillStyle = bg; g.fillRect(0, 0, 128, 16); g.fillStyle = ink(bg, .35); g.fillRect(0, 0, 40, 16); g.fillStyle = ink(bg, .6); g.fillRect(56, 0, 8, 16); return [cv, .26, .26] }],
  grille: ['Grille', '', 'Au Bauhaus, la grille était la base de toute composition : affiches, meubles, maisons.', (bg) => { const [cv, g] = C(256, 256); g.fillStyle = bg; g.fillRect(0, 0, 256, 256); g.fillStyle = '#c8261e'; g.fillRect(8, 8, 72, 72); g.fillStyle = '#1f4e9c'; g.fillRect(176, 136, 72, 112); g.fillStyle = '#f2c12e'; g.fillRect(96, 176, 64, 72)
    g.strokeStyle = '#151515'; g.lineWidth = 6; for (const v of [88, 168]) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, 256); g.stroke(); g.beginPath(); g.moveTo(0, v); g.lineTo(256, v); g.stroke() } return [cv, .7, .7] }],
  pois: ['Pois', '', 'Yayoi Kusama couvre de pois des salles entières depuis les années soixante.', (bg) => { const [cv, g] = C(128, 128); g.fillStyle = bg; g.fillRect(0, 0, 128, 128); g.fillStyle = ink(bg, .55); for (const [x, y] of [[32, 32], [96, 96], [96, -32], [-32, 96], [160, 32], [32, 160]]) { g.beginPath(); g.arc(x, y, 14, 0, 6.283); g.fill() } return [cv, .16, .16] }]
}
const CARREAUX = {
  metro: ['Métro', 'Les carreaux blancs biseautés du métro de Paris, posés dès 1900 pour renvoyer la lumière dans les couloirs.', '#f4f2ee', (c) => { const [cv, g] = C(256, 256); g.fillStyle = '#cfcac0'; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 4; r++) for (let q = -1; q < 3; q++) { const x = q * 128 + (r % 2 ? 64 : 0), y = r * 64; const gr = g.createLinearGradient(x, y, x, y + 64); gr.addColorStop(0, '#fff'); gr.addColorStop(.15, c); gr.addColorStop(.85, c); gr.addColorStop(1, '#bdb8ad'); g.fillStyle = gr; g.fillRect(x + 3, y + 3, 122, 58) } return [cv, .3, .3] }],
  zellige: ['Zellige', 'Carreaux d’argile émaillés et taillés à la main, au Maroc, depuis le Xe siècle. Chacun a une teinte un peu différente.', '#2f7a5f', (c) => { const [cv, g] = C(256, 256), R = rnd(7); g.fillStyle = '#e8e2d4'; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) { g.fillStyle = c; g.globalAlpha = .75 + R() * .25; g.fillRect(q * 64 + 2, r * 64 + 2, 60, 60); g.globalAlpha = .18 * R(); g.fillStyle = '#fff'; g.fillRect(q * 64 + 8, r * 64 + 6, 30, 14) } g.globalAlpha = 1; return [cv, .4, .4] }],
  damier: ['Damier', 'Noir et blanc en diagonale : le sol des cafés, des cuisines et des tableaux flamands.', '#151515', (c) => { const [cv, g] = C(128, 128); g.fillStyle = '#efeae0'; g.fillRect(0, 0, 128, 128); g.fillStyle = c; g.fillRect(0, 0, 64, 64); g.fillRect(64, 64, 64, 64); return [cv, .5, .5] }],
  tomettes: ['Tomettes', 'Terre cuite hexagonale, les sols des maisons de Provence. Elle garde la fraîcheur l’été.', '#b4552e', (c) => { const s = 40, w = Math.sqrt(3) * s, [cv, g] = C(Math.round(w * 2), s * 3), R = rnd(5); g.fillStyle = '#d8cbb4'; g.fillRect(0, 0, cv.width, cv.height)
    for (let r = -1; r < 3; r++) for (let q = -1; q < 3; q++) { const cx = q * w + (r % 2 ? w / 2 : 0), cy = r * 1.5 * s; g.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; g.lineTo(cx + Math.cos(a) * (s - 2), cy + Math.sin(a) * (s - 2)) } g.closePath(); g.fillStyle = c; g.globalAlpha = .8 + R() * .2; g.fill() } g.globalAlpha = 1; return [cv, .4, .4 * (3 * s) / (2 * w)] }],
  terrazzo: ['Terrazzo', 'Né à Venise : on récupérait les chutes de marbre et on les coulait dans du mortier, puis on polissait.', '#e9e4da', (c) => { const [cv, g] = C(256, 256), R = rnd(13); g.fillStyle = c; g.fillRect(0, 0, 256, 256); const cs = ['#c66b3d', '#1f1f1f', '#9caf88', '#b9b1a3', '#e85a2a', '#6b7a8f']; for (let i = 0; i < 260; i++) { g.fillStyle = cs[i % cs.length]; g.globalAlpha = .55 + R() * .45; g.beginPath(); const x = R() * 256, y = R() * 256, r = 1 + R() * 6; for (let k = 0; k < 5; k++) g.lineTo(x + Math.cos(k * 1.3 + R()) * r, y + Math.sin(k * 1.3 + R()) * r); g.fill() } g.globalAlpha = 1; return [cv, .6, .6] }],
  ciment: ['Carreaux de ciment', 'Coulés à la main dans un moule, pressés, jamais cuits. Les cuisines du XIXe siècle, de Barcelone à Paris.', '#1f4e9c', (c) => { const [cv, g] = C(128, 128); g.fillStyle = '#efe8da'; g.fillRect(0, 0, 128, 128); g.fillStyle = c; g.beginPath(); for (const [a, b] of [[64, 4], [124, 64], [64, 124], [4, 64]]) g.lineTo(a, b); g.closePath(); g.fill(); g.fillStyle = '#efe8da'; g.beginPath(); g.arc(64, 64, 26, 0, 6.283); g.fill(); g.fillStyle = '#c8261e'; g.beginPath(); g.arc(64, 64, 12, 0, 6.283); g.fill()
    for (const [x, y] of [[0, 0], [128, 0], [0, 128], [128, 128]]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 18, 0, 6.283); g.fill() } g.strokeStyle = 'rgba(0,0,0,.15)'; g.strokeRect(0, 0, 128, 128); return [cv, .2, .2] }],
  mosaique: ['Mosaïque', 'De toutes petites tesselles de verre : les bains publics japonais, les sento, en sont couverts.', '#3b7bbf', (c) => { const [cv, g] = C(256, 256), R = rnd(3); g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, 256, 256); for (let r = 0; r < 16; r++) for (let q = 0; q < 16; q++) { g.fillStyle = c; g.globalAlpha = .6 + R() * .4; g.fillRect(q * 16 + 1, r * 16 + 1, 14, 14) } g.globalAlpha = 1; return [cv, .3, .3] }]
}
const SOLS = {
  lames: ['Lames droites', 'La pose la plus simple : des lames parallèles, décalées comme des briques.'],
  batons: ['Bâtons rompus', 'Des lames rectangulaires posées à angle droit, en zigzag. Souvent confondu avec le point de Hongrie.'],
  hongrie: ['Point de Hongrie', 'Les lames sont coupées en biais : elles se rejoignent en pointes bien alignées. Le sol des appartements haussmanniens.'],
  versailles: ['Versailles', 'Des panneaux carrés aux lames entrecroisées, créés pour le château au XVIIe siècle.'],
  tatami: ['Tatami', 'Paille de riz recouverte de jonc tressé, l’igusa. Au Japon, on mesure une pièce en tatamis : « une six-tatamis ».'],
  beton: ['Béton ciré', 'Une fine couche de mortier lissée à la main, puis cirée. Sans joint, d’un seul tenant.']
}
function solCanvas(t, k, couleur) {
  const b = BOISK[k] || BOISK.chene, c1 = b[3], c2 = b[4], R = rnd((k || 'x').length * 31 + t.length)
  const plank = (g, x, y, w, h, rot = 0) => { g.save(); g.translate(x, y); g.rotate(rot); const v = (R() - .5) * 28; g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = v > 0 ? `rgba(255,255,255,${v / 220})` : `rgba(0,0,0,${-v / 180})`; g.fillRect(0, 0, w, h)
    g.strokeStyle = c2; for (let i = 0; i < 6; i++) { g.globalAlpha = .12 + R() * .2; g.lineWidth = .6 + R() * 1.6; const yy = R() * h; g.beginPath(); for (let xx = 0; xx <= w; xx += 6) g.lineTo(xx, yy + Math.sin(xx * .03 + i) * 2); g.stroke() } g.globalAlpha = 1; g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 1.5; g.strokeRect(0, 0, w, h); g.restore() }
  if (t === 'lames') { const [cv, g] = C(512, 512); for (let r = 0; r < 8; r++) { const off = (r * 173) % 512; for (let q = -1; q < 2; q++) plank(g, q * 512 + off - 256, r * 64, 512, 64) } return [cv, 1.6, 1.6] }
  if (t === 'batons') { const [cv, g] = C(512, 512), W = 45.25, L = 181; for (let c = -1; c < 5; c++) for (let r = -3; r < 12; r++) { const x = c * 128, y = r * 64 + (c % 2 ? 32 : 0); c % 2 ? plank(g, x, y, L, W, Math.PI / 4) : plank(g, x, y + 128, L, W, -Math.PI / 4) } return [cv, 1.2, 1.2] }
  if (t === 'hongrie') { const [cv, g] = C(512, 512), W = 55; for (let col = -1; col < 5; col++) for (let r = -2; r < 11; r++) { const x = col * 128, y = r * 64; g.save(); g.beginPath(); g.rect(x, 0, 64, 512); g.clip(); plank(g, x - 10, y, 150, W, Math.atan(37 / 64)); g.restore(); g.save(); g.beginPath(); g.rect(x + 64, 0, 64, 512); g.clip(); plank(g, x + 64 - 10, y + 37 + 6, 150, W, -Math.atan(37 / 64)); g.restore() } return [cv, 1.2, 1.2] }
  if (t === 'versailles') { const [cv, g] = C(512, 512); for (let r = 0; r < 2; r++) for (let q = 0; q < 2; q++) { const x = q * 256, y = r * 256; plank(g, x, y, 256, 24); plank(g, x, y + 232, 256, 24); plank(g, x, y, 24, 256); plank(g, x + 232, y, 24, 256); for (let k = 0; k < 4; k++) plank(g, x + 24 + k * 52, y + 24, 52, 208); g.save(); g.translate(x + 128, y + 128); g.rotate(Math.PI / 4); plank(g, -14, -150, 28, 300); plank(g, -150, -14, 300, 28); g.restore() } return [cv, 1.6, 1.6] }
  if (t === 'tatami') { const [cv, g] = C(512, 512); for (const [x, y, w, h] of [[0, 0, 256, 512], [256, 0, 256, 256], [256, 256, 256, 256]]) { g.fillStyle = '#c9c48a'; g.fillRect(x, y, w, h); g.strokeStyle = 'rgba(90,90,40,.25)'; g.lineWidth = 1; if (w < h) for (let yy = y; yy < y + h; yy += 4) { g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w, yy); g.stroke() } else for (let xx = x; xx < x + w; xx += 4) { g.beginPath(); g.moveTo(xx, y); g.lineTo(xx, y + h); g.stroke() } g.strokeStyle = '#1d1a14'; g.lineWidth = 12; w < h ? (g.beginPath(), g.moveTo(x + 6, y), g.lineTo(x + 6, y + h), g.moveTo(x + w - 6, y), g.lineTo(x + w - 6, y + h), g.stroke()) : (g.beginPath(), g.moveTo(x, y + 6), g.lineTo(x + w, y + 6), g.moveTo(x, y + h - 6), g.lineTo(x + w, y + h - 6), g.stroke()) } return [cv, 1.82, 1.82] }
  if (t === 'beton') { const [cv, g] = C(512, 512), base = couleur || '#9a968f'; g.fillStyle = base; g.fillRect(0, 0, 512, 512); for (let i = 0; i < 1400; i++) { g.fillStyle = R() < .5 ? `rgba(255,255,255,${R() * .06})` : `rgba(0,0,0,${R() * .07})`; const r = 4 + R() * 40; g.beginPath(); g.arc(R() * 512, R() * 512, r, 0, 6.283); g.fill() } return [cv, 2, 2] }
  return CARREAUX[t] ? CARREAUX[t][3](couleur || CARREAUX[t][2]) : solCanvas('lames', k)
}

/* ---------- les lumières ---------- */
const AMBIANCES = [['chaude', 'Chaude', '2700 K, comme une ampoule à filament', '#ffc98a', '#ffd9a0', '#ffe8cc'], ['neutre', 'Neutre', '4000 K, la lumière du jour à l’intérieur', '#fff0dc', '#fff3e2', '#f4f1ea'], ['froide', 'Froide', '6500 K, un ciel couvert', '#e3ecff', '#eef3ff', '#dfe8ff'],
  ['bougie', 'Bougie', '1900 K, très basse', '#ff9a4a', '#ffb070', '#ffcf9a'], ['neon', 'Néon', 'Rose et bleu, un bar de Shinjuku la nuit', '#ff5fa2', '#7a8cff', '#b48cff'], ['lune', 'Clair de lune', 'Bleu, tout doux', '#8fa8ff', '#a9b8ff', '#5f6a9a']]

export function initAtelier(X) {
  const { THREE, S, cam, $, esc, toast, plop, note, store, me, NAME, notify, add, update, remove, watch, MOV, mov, PLACE, PLAY, put, box, std, RW, RD, RH, panel, closePan } = X
  let DECO = { murs: {}, cred: null, sol: null, bois: {}, lum: null }, FOUND = new Set(), UNLOCK = me === 'lina', OBJS = new Map(), PLANV = false, SAVE_T = 0
  const tex = (cv, w, h, rw, rh) => { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rw / w, rh / h); t.anisotropy = 8; return t }
  const keep = m => { if (!m.userData.o) m.userData.o = { c: m.color.clone(), map: m.map, r: m.roughness }; return m }
  const reset = m => { keep(m); m.color.copy(m.userData.o.c); m.map = m.userData.o.map; m.roughness = m.userData.o.r; m.needsUpdate = true }
  const WALLS = { fond: [X.walls.fond, RW, RH], gauche: [X.walls.gauche, RD, RH], droite: [X.walls.droite, RD, RH], entree: [X.walls.entree, RW, RH] }
  const NOMMUR = { fond: 'Le mur du fond', gauche: 'Le mur de gauche', droite: 'Le mur de droite', entree: 'Le mur de l’entrée', cred: 'La crédence' }

  /* ---- appliquer ---- */
  function surfaceStyle(m, w, h, st) { keep(m); if (!st) return reset(m)
    if (st.t === 'peinture') { m.map = null; m.color.set((COUL[st.c] || COULEURS[0])[3]); m.roughness = .9 }
    else if (st.t === 'papier' && PAPIERS[st.m]) { const [cv, tw, th] = PAPIERS[st.m][3]((COUL[st.c] || COULEURS[1])[3]); m.map = tex(cv, tw, th, w, h); m.color.set('#fff'); m.roughness = .85 }
    else if (st.t === 'carrelage' && CARREAUX[st.m]) { const [cv, tw, th] = CARREAUX[st.m][3](st.c ? (COUL[st.c] || [])[3] || CARREAUX[st.m][2] : CARREAUX[st.m][2]); m.map = tex(cv, tw, th, w, h); m.color.set('#fff'); m.roughness = .25 }
    m.needsUpdate = true }
  function applyAll() {
    for (const k in WALLS) { const [mesh, w, h] = WALLS[k]; if (mesh) { if (!mesh.userData.own) { mesh.material = mesh.material.clone(); mesh.userData.own = 1 } surfaceStyle(mesh.material, w, h, DECO.murs[k]) } }
    if (X.cred) { if (!X.cred.userData.own) { X.cred.material = X.cred.material.clone(); X.cred.userData.own = 1 } surfaceStyle(X.cred.material, RW - .1, .62, DECO.cred) }
    const fm = keep(X.floorM), s = DECO.sol; if (!s) reset(fm); else { const [cv, tw, th] = solCanvas(s.t, s.bois, s.c && (COUL[s.c] || [])[3]); fm.map = tex(cv, tw, th, RW, RD); fm.color.set('#fff'); fm.roughness = s.t === 'beton' ? .35 : s.t === 'tatami' ? .9 : .5; fm.needsUpdate = true }
    const setBois = (mats, k, rep) => mats.forEach(m => { if (!m) return; keep(m); if (!k) return reset(m); const t = new THREE.CanvasTexture(woodCanvas(k)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...rep); t.anisotropy = 8; m.map = t; m.color.set('#fff'); m.needsUpdate = true })
    setBois([X.topM], DECO.bois.plan, [3, 1]); setBois([X.doorM], DECO.bois.portes, [1, 1]); setBois(X.TANSUM, DECO.bois.tansu, [1, 1])
    const a = AMBIANCES.find(x => x[0] === (DECO.lum && DECO.lum.k)) || AMBIANCES[0], i = DECO.lum ? DECO.lum.i : 1
    if (!X.lights.base) X.lights.base = { pl: X.lights.pl.intensity, sl: X.lights.sl.intensity, hemi: X.lights.hemi.intensity }
    X.lights.pl.color.set(a[3]); X.lights.sl.color.set(a[4]); X.lights.hemi.color.set(a[5]); X.lights.pl.intensity = X.lights.base.pl * i; X.lights.sl.intensity = X.lights.base.sl * i; X.lights.hemi.intensity = X.lights.base.hemi * Math.max(.4, i)
  }
  function save() { if (!store.db) return; clearTimeout(SAVE_T); SAVE_T = setTimeout(() => { const d = { deco: JSON.parse(JSON.stringify(DECO)), decoBy: me, decoAt: Date.now() }; store.db.collection('reglages').doc('cuisine').update(d).catch(() => store.db.collection('reglages').doc('cuisine').set(d).catch(() => { })) }, 400) }
  watch('reglages', a => { const d = a.find(x => x && x.id === 'cuisine'); if (!d) return
    if (d.deco) DECO = Object.assign({ murs: {}, cred: null, sol: null, bois: {}, lum: null }, d.deco)
    else if (d.bois) { DECO.bois = { plan: d.bois.plan || '', portes: d.bois.portes || '', tansu: d.bois.tansu || '' }; if (d.bois.sol) DECO.sol = { t: 'lames', bois: d.bois.sol } }
    applyAll() })

  /* ---- la porte du magasin, sur le mur de gauche ---- */
  const DZ = -.3, door = new THREE.Group(); door.position.set(-RW / 2 + .02, 0, DZ); door.rotation.y = Math.PI / 2; S.add(door)
  const dw = .84, dh = 2.04, fr = std('#2b2622', { roughness: .5 }), shoji = std('#f4eedc', { roughness: .9, emissive: '#ffcf8a', emissiveIntensity: .05 })
  box(dw + .1, .06, .06, fr, 0, dh + .03, 0, door); box(.05, dh, .06, fr, -dw / 2 - .025, dh / 2, 0, door); box(.05, dh, .06, fr, dw / 2 + .025, dh / 2, 0, door)
  const leaf = new THREE.Group(); leaf.position.set(-dw / 2, 0, .01); door.add(leaf)
  box(dw, dh, .035, std('#6b4a2e', { roughness: .55 }), dw / 2, dh / 2, 0, leaf)
  for (let r = 0; r < 4; r++) for (let q = 0; q < 2; q++) box(dw * .38, .3, .006, shoji, dw / 2 + (q - .5) * dw * .42, dh * .55 + (r - 1.5) * .34, .02, leaf)
  box(.02, .16, .03, std('#c9a86a', { metalness: .9, roughness: .3 }), dw - .08, 1.0, .035, leaf)
  // l'enseigne et le noren
  const sign = document.createElement('canvas'); sign.width = 256; sign.height = 96; { const g = sign.getContext('2d'); g.fillStyle = '#1a1520'; g.fillRect(0, 0, 256, 96); g.fillStyle = '#ffcf7a'; g.font = 'bold 54px serif'; g.textAlign = 'center'; g.fillText('店', 56, 68); g.font = 'bold 26px Arial'; g.fillText('MAGASIN', 166, 60) }
  const st = new THREE.CanvasTexture(sign); st.colorSpace = THREE.SRGBColorSpace; put(new THREE.PlaneGeometry(.42, .16), new THREE.MeshBasicMaterial({ map: st }), 0, dh + .2, .035, door)
  // sept lumières, une par énigme de la cuisine
  const LIGHTS = ENIGMES.map((_, i) => put(new THREE.SphereGeometry(.016, 12, 8), new THREE.MeshBasicMaterial({ color: '#3a2f28' }), (i - 3) * .06, dh + .09, .04, door))
  let opening = 0
  function drawLights() { LIGHTS.forEach((l, i) => l.material.color.set(FOUND.has(ENIGMES[i]) ? '#ffd45a' : '#3a2f28')) }
  PLAY.push({ o: door, fn: () => { const n = ENIGMES.filter(s => FOUND.has(s)).length
    if (!UNLOCK) { plop(160); return toast(n ? `La porte est fermée. ${n} lumière${n > 1 ? 's' : ''} sur 7.` : 'La porte est fermée. Au-dessus, sept petites lumières éteintes.', 4200) }
    opening = 1; note(659.25, .3); setTimeout(() => { location.href = 'magasin.html' }, 900) } })
  // le compteur : ce qu'il reste à trouver dans la cuisine
  const CUI_SIDS = [...ENIGMES, 'round-midnight'], cpt = document.createElement('div'); cpt.id = 'cpt'
  cpt.style.cssText = "position:fixed;z-index:11;right:16px;top:calc(118px + env(safe-area-inset-top));display:flex;align-items:center;gap:7px;padding:6px 11px;border-radius:14px;background:rgba(10,6,20,.6);border:1px solid rgba(255,212,90,.45);color:#ffd45a;font:700 11px 'IBM Plex Mono',monospace;letter-spacing:.08em;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);pointer-events:none;transition:transform .4s"
  document.body.appendChild(cpt); let cptN = -1
  const drawCpt = () => { const n = CUI_SIDS.filter(s => FOUND.has(s)).length; cpt.innerHTML = `<span style="font-size:13px">✦</span><span>${n} / ${CUI_SIDS.length}</span><span style="opacity:.7;font-weight:500">${n === CUI_SIDS.length ? 'TOUT TROUVÉ' : 'À TROUVER'}</span>`; if (cptN >= 0 && n > cptN) { cpt.style.transform = 'scale(1.25)'; setTimeout(() => cpt.style.transform = '', 400) } cptN = n }
  watch('trouvailles', a => { FOUND = new Set(a.filter(f => f && f.sid).map(f => f.sid)); drawLights(); drawCpt()
    const all = ENIGMES.every(s => FOUND.has(s)), was = UNLOCK; UNLOCK = me === 'lina' || all; refreshUI(); postit.visible = UNLOCK
    const tAll = all && TRAPPE.every(s => FOUND.has(s)), wasT = TRAP; TRAP = me === 'lina' || tAll; let firstT = false
    if (tAll && !wasT && me !== 'lina') { try { firstT = localStorage.getItem('nj-trappe-ouverte') !== '1'; localStorage.setItem('nj-trappe-ouverte', '1') } catch (e) { } if (firstT) { toast('Une lumière passe sous la trappe.', 6000); notify({ title: '✨ ' + NAME[me] + ' a ouvert la trappe', message: 'Round Midnight et le nombre d’or sont trouvés.', tags: ['sparkles'], page: 'cuisine.html' }) } }
    trapState(firstT)
    if (all && !was && me !== 'lina') { let seen = false; try { seen = localStorage.getItem('nj-magasin-ouvert') === '1'; localStorage.setItem('nj-magasin-ouvert', '1') } catch (e) { }
      if (!seen) { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => setTimeout(() => note(f, .5, .18), i * 180)); toast('Les sept lumières sont allumées. La porte du magasin s’ouvre.', 6000); notify({ title: '🏬 ' + NAME[me] + ' a ouvert le magasin', message: 'Les sept énigmes de la cuisine sont trouvées.', tags: ['door'], page: 'cuisine.html' }) } } })

  // le catalogue papier, posé sur la table basse
  { const ct = document.createElement('canvas'); ct.width = 256; ct.height = 340; const g = ct.getContext('2d'); g.fillStyle = '#f2ead6'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#c8261e'; g.fillRect(0, 0, 256, 90); g.fillStyle = '#fff'; g.font = 'bold 36px Arial'; g.fillText('CATALOGUE', 18, 58); g.fillStyle = '#1a1520'; g.font = 'bold 70px serif'; g.fillText('店', 20, 190); g.font = '20px Arial'; g.fillText('le magasin d’à côté', 20, 240); g.fillStyle = '#1f4e9c'; g.fillRect(150, 120, 80, 80); g.fillStyle = '#f2c12e'; g.beginPath(); g.arc(190, 260, 40, 0, 6.283); g.fill()
    const t = new THREE.CanvasTexture(ct); t.colorSpace = THREE.SRGBColorSpace; const cat = new THREE.Group(); cat.position.set(-.72, X.TT + .045, .98); cat.rotation.y = .5; S.add(cat); box(.15, .008, .2, std('#fff', { map: t, roughness: .7 }), 0, .004, 0, cat).material = [std('#eee'), std('#eee'), std('#fff', { map: t, roughness: .7 }), std('#eee'), std('#eee'), std('#eee')]
    PLAY.push({ o: cat, fn: () => UNLOCK ? open('objets') : toast('Le catalogue du magasin d’à côté. La porte est encore fermée.', 3600) }) }

  /* ---- la trappe, dans le sol : elle mène sous la cuisine. Elle s'ouvre quand Round Midnight et le nombre d'or sont trouvés ---- */
  let TRAP = me === 'lina', BEAM = null
  const tg = new THREE.Group(); tg.position.set(.95, .004, .3); S.add(tg)
  { const wd = std('#5a3d27', { roughness: .7 }), ir = std('#2a2622', { metalness: .7, roughness: .4 })
    box(.74, .012, .74, std('#1b130d'), 0, 0, 0, tg); const lid = new THREE.Group(); lid.position.set(-.35, .008, 0); tg.add(lid); tg.userData.lid = lid; for (let k = 0; k < 5; k++) box(.135, .02, .68, wd, .07 + k * .14, .01, 0, lid); box(.68, .022, .06, wd, .35, .012, -.22, lid); box(.68, .022, .06, wd, .35, .012, .22, lid)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.04, .007, 8, 20), ir); ring.rotation.x = Math.PI / 2; ring.position.set(.6, .025, 0); lid.add(ring)
    // deux petites serrures en laiton, une par énigme
    tg.userData.locks = [-.12, .12].map(z => box(.035, .012, .05, std('#c9a86a', { metalness: .9, roughness: .3 }), .3, .02, z, lid))
    // la lumière qui passe par les fentes
    const glow = put(new THREE.PlaneGeometry(.7, .7).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#ffd27a', transparent: true, opacity: 0, depthWrite: false }), 0, .002, 0, tg); tg.userData.glow = glow }
  function trapState(first) { const lid = tg.userData.lid; tg.userData.locks.forEach((l, i) => l.visible = !TRAP && !FOUND.has(TRAPPE[i])); tg.userData.glow.material.opacity = TRAP ? .55 : 0; if (first) tresor() }
  // le trésor : un rayon de lumière qui monte de la trappe, des paillettes, un carillon
  function tresor() { if (BEAM) return; const g = new THREE.Group(); g.position.copy(tg.position); S.add(g)
    const cone = new THREE.Mesh(new THREE.CylinderGeometry(.42, .3, RH, 32, 1, true), new THREE.MeshBasicMaterial({ color: '#ffd98a', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); cone.position.y = RH / 2; g.add(cone)
    const n = 90, pos = new Float32Array(n * 3), sp = []; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, r = Math.random() * .3; pos.set([Math.cos(a) * r, Math.random() * RH, Math.sin(a) * r], i * 3); sp.push(.3 + Math.random() * .7) }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const pts = new THREE.Points(pg, new THREE.PointsMaterial({ color: '#fff1c0', size: .018, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); g.add(pts)
    const li = new THREE.PointLight('#ffcf7a', 0, 5, 1.4); li.position.y = .4; g.add(li); BEAM = { g, cone, pts, sp, li, t: 0 }
    ;[392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => setTimeout(() => note(f, .9, .16), i * 140)) }
  function beamFrame(dt) { if (!BEAM) return; const b = BEAM; b.t += dt; const k = Math.min(1, b.t / 1.2), fade = b.t < 7 ? 1 : Math.max(.25, 1 - (b.t - 7) / 3)
    b.cone.material.opacity = .22 * k * fade * (.85 + Math.sin(b.t * 3) * .15); b.pts.material.opacity = k * fade; b.li.intensity = 4 * k * fade
    const p = b.pts.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) + dt * b.sp[i]; if (y > RH) y = 0; p.setY(i, y) } p.needsUpdate = true }
  PLAY.push({ o: tg, fn: () => { const lid = tg.userData.lid; if (lid.userData.op) return
    if (!TRAP) { plop(140); const n = TRAPPE.filter(s => FOUND.has(s)).length; return toast(n ? 'La trappe est fermée. Une des deux serrures s’est ouverte.' : 'Une trappe, fermée par deux petites serrures en laiton.', 4000) }
    lid.userData.op = 1; note(220, .6); if (!BEAM) tresor(); const t0 = performance.now(), anim = () => { const k = Math.min(1, (performance.now() - t0) / 700); lid.rotation.z = k * 1.9; if (k < 1) requestAnimationFrame(anim); else setTimeout(() => { location.href = 'studio.html' }, 450) }; anim() } })

  /* ---- Round Midnight : l'horloge de la cuisine, à régler sur minuit (une fois le magasin ouvert) ---- */
  let HM = [new Date().getHours() % 12 || 12, new Date().getMinutes()]
  const pit = document.createElement('canvas'); pit.width = pit.height = 200; { const g = pit.getContext('2d'); g.fillStyle = '#ffe97a'; g.fillRect(0, 0, 200, 200); g.fillStyle = '#2a1f40'; g.font = 'italic 30px Georgia'; g.textAlign = 'center'; g.fillText('Monk attend', 100, 92); g.fillText('minuit.', 100, 132) }
  const pitT = new THREE.CanvasTexture(pit); pitT.colorSpace = THREE.SRGBColorSpace; const postit = put(new THREE.PlaneGeometry(.08, .08), std('#fff', { map: pitT, roughness: .9 }), RW / 2 - .006, 1.74, -.75); postit.rotation.y = -Math.PI / 2; postit.rotation.z = .07; postit.visible = false
  function cadran() { const c = $('#hC'); if (!c) return; const g = c.getContext('2d'), w = c.width, r = w / 2 - 8; g.clearRect(0, 0, w, w); g.fillStyle = '#f4f0e6'; g.beginPath(); g.arc(w / 2, w / 2, r, 0, 6.283); g.fill(); g.strokeStyle = '#1a1520'; g.lineWidth = 6; g.stroke()
    g.fillStyle = '#1a1520'; g.font = 'bold 22px Georgia'; g.textAlign = 'center'; g.textBaseline = 'middle'; for (let k = 1; k <= 12; k++) { const a = k / 12 * 6.283 - Math.PI / 2; g.fillText(k, w / 2 + Math.cos(a) * r * .8, w / 2 + Math.sin(a) * r * .8) }
    const hand = (a, l, wd, col) => { g.strokeStyle = col; g.lineWidth = wd; g.lineCap = 'round'; g.beginPath(); g.moveTo(w / 2, w / 2); g.lineTo(w / 2 + Math.cos(a - Math.PI / 2) * l, w / 2 + Math.sin(a - Math.PI / 2) * l); g.stroke() }
    hand(((HM[0] % 12) + HM[1] / 60) / 12 * 6.283, r * .5, 9, '#1a1520'); hand(HM[1] / 60 * 6.283, r * .75, 5, '#c8261e'); g.fillStyle = '#c8261e'; g.beginPath(); g.arc(w / 2, w / 2, 7, 0, 6.283); g.fill(); $('#hT').textContent = HM[0] + ':' + String(HM[1]).padStart(2, '0') }
  function openHorloge() { panel('horloge', 'LA CUISINE', 'L’HORLOGE', `<canvas id="hC" width="240" height="240" style="display:block;margin:0 auto;width:200px;height:200px;touch-action:none"></canvas><p class="d" id="hT" style="text-align:center;font:700 22px 'IBM Plex Mono';color:#fff"></p>
    <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px"><button class="big" type="button" data-h="-1" style="margin:0">− HEURE</button><button class="big" type="button" data-h="1" style="margin:0">+ HEURE</button><button class="big" type="button" data-m="-1" style="margin:0;background:#3a3550">− MIN</button><button class="big" type="button" data-m="1" style="margin:0;background:#3a3550">+ MIN</button></div><p class="d" style="text-align:center">Tu peux aussi faire tourner l’aiguille rouge avec le doigt.</p>`)
    const chk = () => { cadran(); clearTimeout(chk.t); if (HM[0] === 12 && HM[1] === 0) chk.t = setTimeout(minuit, 900) }
    $('#pB').querySelectorAll('[data-h]').forEach(b => b.onclick = () => { HM[0] = ((HM[0] - 1 + +b.dataset.h + 12) % 12) + 1; plop(900); chk() })
    $('#pB').querySelectorAll('[data-m]').forEach(b => b.onclick = () => { HM[1] = (HM[1] + +b.dataset.m + 60) % 60; plop(1100); chk() })
    const c = $('#hC'); let dg = false; const ang = e => { const r = c.getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2) + Math.PI / 2; return (a + 6.283) % 6.283 }
    c.onpointerdown = e => { dg = true; c.setPointerCapture(e.pointerId) }; c.onpointerup = () => { dg = false; chk() }
    c.onpointermove = e => { if (!dg) return; const m = Math.round(ang(e) / 6.283 * 60) % 60; if (m !== HM[1]) { if (HM[1] > 50 && m < 10) HM[0] = HM[0] % 12 + 1; if (HM[1] < 10 && m > 50) HM[0] = ((HM[0] + 10) % 12) + 1; HM[1] = m; cadran() } }
    cadran() }
  function minuit() { if (PANEL_ID() !== 'horloge') return; for (let k = 0; k < 12; k++) setTimeout(() => note(k % 2 ? 784 : 659.25, .6, .12), k * 260); setTimeout(() => dispatchEvent(new CustomEvent('nj-secret', { detail: { sid: 'round-midnight' } })), 12 * 260 + 600) }
  const PANEL_ID = () => X.getPanel ? X.getPanel() : 'horloge'
  { let tries = 0; const iv = setInterval(() => { const h = X.horloge && X.horloge(); if (h) { clearInterval(iv); PLAY.push({ o: h, fn: () => UNLOCK ? openHorloge() : toast('Une horloge. Elle avance.', 2000) }) } else if (++tries > 120) clearInterval(iv) }, 500) }

  /* ---- les objets du magasin ---- */
  const PALETTE = [['', 'D’origine'], ['#f3f3f2', 'Blanc'], ['#151515', 'Noir'], ['#c8261e', 'Rouge'], ['#f2c12e', 'Jaune'], ['#1f4e9c', 'Bleu'], ['#9caf88', 'Sauge'], ['#f6dcdc', 'Cerisier'], ['#165e83', 'Indigo'], ['#c66b3d', 'Terre cuite'], ['#c9a86a', 'Laiton']]
  function teinte(o, col) { o.traverse(m => { if (!m.isMesh || !m.material) return; if (!m.userData.mats) { m.material = Array.isArray(m.material) ? m.material.map(x => x.clone()) : m.material.clone(); m.userData.mats = 1 }
    ;(Array.isArray(m.material) ? m.material : [m.material]).forEach(mt => { keep(mt); if (!col) return reset(mt); mt.map = null; mt.color.set(col); mt.roughness = col === '#c9a86a' ? .3 : .55; if (col === '#c9a86a') mt.metalness = .8; mt.needsUpdate = true }) }) }
  async function placeObj(d) { const k = 'obj-' + d.id; let e = OBJS.get(d.id)
    if (d.hidden) { if (e && e.o) { e.o.removeFromParent(); MOV.delete(k) } OBJS.delete(d.id); return }
    if (!e) { e = { d, o: null }; OBJS.set(d.id, e); try { const inner = d.fab ? fabBuild(THREE, d.fab) : d.src === 'si' ? await chargerURL(THREE, d.url, { aniso: 8, mobile: X.MOBILE }) : await charger(THREE, d.ph, { aniso: 8, mobile: X.MOBILE }); if (!OBJS.has(d.id)) return; const o = new THREE.Group(); o.add(inner); const p = d.p0 || [0, 0, 0]; o.position.set(p[0], p[1], p[2]); o.userData.obj = d.id; S.add(o); e.o = o; mov(k, o) } catch (err) { OBJS.delete(d.id); return } }
    e.d = d; if (!e.o) return; e.o.children[0].scale.setScalar(d.s || 1); teinte(e.o, d.col || '') }
  watch('cuisine_objets', a => { const ids = new Set(); a.forEach(d => { if (!d || !d.id || !(d.ph || d.fab || d.url)) return; ids.add(d.id); placeObj(d) }); for (const id of [...OBJS.keys()]) if (!ids.has(id)) placeObj({ id, hidden: true }) })
  async function ajouter(it) { const p = X.devant(); try { await add('cuisine_objets', { ph: it.id, nom: it.nom, s: 1, col: '', p0: p, by: me, at: Date.now() }); toast(it.nom + ' : dans la cuisine, devant toi. Touche ✥ pour le placer.', 4000); plop(600) } catch (e) { toast('Ça n’a pas marché, réessaie.') } }

  /* ---- les outils sur l'objet choisi (en mode déplacer) ---- */
  const tools = document.createElement('div'); tools.id = 'mvT'; tools.innerHTML = '<button type="button" data-t="coul">🎨 COULEUR</button><button type="button" data-t="moins">−</button><button type="button" data-t="plus">＋</button><button type="button" data-t="enl">🗑 ENLEVER</button>'; document.body.appendChild(tools)
  // un gros meuble qu'on range : ce qui était posé dessus descend au sol, à la même place
  function poserAuSol(o, k) { const fb = new THREE.Box3().setFromObject(o), b2 = new THREE.Box3()
    for (const [k2, o2] of MOV) { if (k2 === k || !o2.visible) continue; b2.setFromObject(o2); if (Math.abs(b2.min.y - fb.max.y) < .06 && b2.max.x > fb.min.x && b2.min.x < fb.max.x && b2.max.z > fb.min.z && b2.min.z < fb.max.z) { o2.position.y -= b2.min.y; o2.updateMatrixWorld(true); X.savePlace(k2) } } }
  const NOMS_RANGES = { table: 'La table basse et ses coussins', tansu: 'Le tansu (le coffre à tiroirs)', calendrier: 'Le calendrier' }
  const PROT = new Set(['colis', 'radio', 'vinyles', 'boite-rythmes', 'postit-mojo', 'kakejiku'])
  tools.onclick = e => { const t = e.target.closest('[data-t]'); if (!t) return; const k = X.getSelk(); if (!k) return toast('Touche d’abord un objet'); const id = k.startsWith('obj-') ? k.slice(4) : null, en = id && OBJS.get(id)
    if (t.dataset.t === 'coul') { if (!en) return toast('Seuls les objets du magasin changent de couleur.'); const i = (PALETTE.findIndex(p => p[0] === (en.d.col || '')) + 1) % PALETTE.length; update('cuisine_objets', id, { col: PALETTE[i][0] }).catch(() => { }); en.d.col = PALETTE[i][0]; teinte(en.o, en.d.col); toast(PALETTE[i][1], 1200) }
    if (t.dataset.t === 'plus' || t.dataset.t === 'moins') { if (!en) return toast('Seuls les objets du magasin changent de taille.'); const s = Math.max(.4, Math.min(2.5, (en.d.s || 1) * (t.dataset.t === 'plus' ? 1.12 : 1 / 1.12))); en.d.s = s; en.o.children[0].scale.setScalar(s); update('cuisine_objets', id, { s }).catch(() => { }); toast(Math.round(s * 100) + ' %', 900) }
    if (t.dataset.t === 'enl') { if (en) { remove('cuisine_objets', id).catch(() => { }); placeObj({ id, hidden: true }); X.clearSelk(); return toast('Enlevé.') }
      if (PROT.has(k)) return toast('Celui-là reste : il cache quelque chose.'); const o = MOV.get(k); if (!o) return; if (k === 'table' || k === 'tansu') poserAuSol(o, k); o.visible = false; PLACE[k] = Object.assign(PLACE[k] || {}, { hid: true, p: [o.position.x, o.position.y, o.position.z], r: o.rotation.y }); X.savePlace(k); X.clearSelk(); toast('Rangé. Tu peux le ressortir depuis l’atelier.') } }

  /* ---- le plan, vu du dessus ---- */
  const gridC = document.createElement('canvas'); gridC.width = gridC.height = 512; { const g = gridC.getContext('2d'); g.strokeStyle = 'rgba(80,140,255,.55)'; g.lineWidth = 2; for (let i = 0; i <= 512; i += 64) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke() } }
  const gt = new THREE.CanvasTexture(gridC); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(RW / 4, RD / 4)
  const grid = put(new THREE.PlaneGeometry(RW, RD).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: gt, transparent: true, depthWrite: false }), 0, .004, 0); grid.visible = false; grid.userData.item = 1
  const cote = document.createElement('div'); cote.id = 'cote'; cote.innerHTML = `<span class="w">${String(RW).replace('.', ',')} m</span><span class="h">${String(RD).replace('.', ',')} m</span><b>PLAN · 1 carreau = 50 cm</b>`; document.body.appendChild(cote)
  function setPlan(on) { const was = PLANV; PLANV = on; if (was && !on) dispatchEvent(new Event('resize')); grid.visible = on; document.body.classList.toggle('plan', on); X.setMove(on); if (on) toast('Vu du dessus. Fais glisser les meubles, ↻ pour les tourner.', 4200) }
  let lastF = performance.now()
  function frame() { const nowF = performance.now(), dtF = Math.min(.05, (nowF - lastF) / 1000); lastF = nowF; beamFrame(dtF); if (!PLANV) return; if (cam.fov !== 30) { cam.fov = 30; cam.updateProjectionMatrix() } const a = innerWidth / innerHeight, vf = cam.fov * Math.PI / 180, hf = 2 * Math.atan(Math.tan(vf / 2) * a), H = Math.max((RW / 2 + .25) / Math.tan(hf / 2), (RD / 2 + .25) / Math.tan(vf / 2)) + .2
    cam.position.set(0, H, 0); cam.rotation.set(-Math.PI / 2, 0, 0); cam.updateMatrixWorld(true)
    const pr = (x, z) => { const v = new THREE.Vector3(x, 0, z).project(cam); return [(v.x * .5 + .5) * innerWidth, (-v.y * .5 + .5) * innerHeight] }
    const [x0, y0] = pr(-RW / 2, RD / 2), [x1] = pr(RW / 2, RD / 2), [, y1] = pr(-RW / 2, -RD / 2)
    const w = cote.querySelector('.w'), h = cote.querySelector('.h'); w.style.left = (x0 + x1) / 2 + 'px'; w.style.top = (y0 + 8) + 'px'; h.style.left = (x0 - 8) + 'px'; h.style.top = (y0 + y1) / 2 + 'px'
  }
  function refreshUI() { const b = $('#mvA'); if (b) b.hidden = !UNLOCK; drawLights() }

  /* ---- le panneau de l'atelier ---- */
  let TAB = 'murs', MUR = 'fond', SURF = 'plan', RAY = 'assises', Q = ''
  const sw = (c, on, extra = '') => `<button type="button" data-c="${c[0]}" title="${esc(c[1])}" style="width:40px;height:40px;border-radius:50%;border:${on ? '3px solid #ffd45a' : '2px solid rgba(255,255,255,.25)'};background:${c[3]};padding:0;flex:none${extra}"></button>`
  const fiche = (t, kj, txt) => `<div style="background:#fff7e8;color:#2a1f40;border-radius:6px;padding:12px 14px;margin-top:12px;font:400 14px/1.5 Archivo;text-transform:none;letter-spacing:0"><b>${esc(t)}${kj ? ' · ' + kj : ''}</b><br>${esc(txt)}</div>`
  const tile = (key, label, on, cv) => `<button type="button" data-p="${key}" style="border:${on ? '2px solid #ffd45a' : '1px solid rgba(255,255,255,.18)'};border-radius:8px;padding:0;overflow:hidden;background:#1b1530;color:#fff;font:600 11px Archivo;text-align:left;text-transform:none"><canvas data-cv="${key}" width="120" height="70" style="display:block;width:100%;height:54px"></canvas><span style="display:block;padding:5px 7px">${label}</span></button>`
  const grid3 = h => `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:8px;margin-top:10px">${h}</div>`
  const drawThumbs = f => $('#pB').querySelectorAll('canvas[data-cv]').forEach(c => { const cv = f(c.dataset.cv); if (cv) c.getContext('2d').drawImage(cv, 0, 0, Math.min(cv.width, 240), Math.min(cv.height, 140), 0, 0, 120, 70) })
  const TABS = [['murs', 'MURS'], ['sol', 'SOL'], ['bois', 'BOIS'], ['lumiere', 'LUMIÈRE'], ['objets', 'OBJETS'], ['plan', 'PLAN']]
  function open(tab = TAB) { TAB = tab; if (tab === 'plan') { closePan(); return setPlan(!PLANV) }
    const head = `<div class="tabs">${TABS.map(([k, l]) => `<button class="sm${k === tab ? ' on' : ''}" type="button" data-tab="${k}">${l}</button>`).join('')}</div>`
    let body = ''
    if (tab === 'murs') { const cur = MUR === 'cred' ? DECO.cred : DECO.murs[MUR], t = cur ? cur.t : '', col = cur && cur.c
      body = `<div class="tabs">${['fond', 'gauche', 'droite', 'entree', 'cred', 'tous'].map(k => `<button class="sm${k === MUR ? ' on' : ''}" type="button" data-mur="${k}">${k === 'tous' ? 'TOUS LES MURS' : NOMMUR[k].toUpperCase()}</button>`).join('')}</div>
        <div class="grp">Peinture${t === 'papier' ? ' (fond du papier peint)' : ''}</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${COULEURS.map(c => sw(c, col === c[0])).join('')}</div>
        ${col && COUL[col] ? `<p class="d" style="margin-top:8px">${esc(COUL[col][1])}${COUL[col][2] ? ' · ' + COUL[col][2] : ''}</p>` : ''}
        ${MUR !== 'cred' ? `<div class="grp">Papier peint</div>${grid3(Object.entries(PAPIERS).map(([k, p]) => tile('papier:' + k, esc(p[0]) + (p[1] ? ' ' + p[1] : ''), t === 'papier' && cur.m === k)).join(''))}` : ''}
        <div class="grp">Carrelage</div>${grid3(Object.entries(CARREAUX).map(([k, p]) => tile('carrelage:' + k, esc(p[0]), t === 'carrelage' && cur.m === k)).join(''))}
        ${t === 'papier' && PAPIERS[cur.m] ? fiche(PAPIERS[cur.m][0], PAPIERS[cur.m][1], PAPIERS[cur.m][2]) : t === 'carrelage' && CARREAUX[cur.m] ? fiche(CARREAUX[cur.m][0], '', CARREAUX[cur.m][1]) : ''}
        <button class="sm" type="button" id="aR" style="margin-top:12px">REMETTRE COMME AVANT</button>` }
    if (tab === 'sol') { const s = DECO.sol || {}, bk = s.bois || 'chene'
      body = `<div class="grp">La pose</div>${grid3(Object.entries(SOLS).map(([k, p]) => tile('sol:' + k, esc(p[0]), s.t === k)).join('') + Object.entries(CARREAUX).filter(([k]) => k !== 'zellige').map(([k, p]) => tile('sol:' + k, esc(p[0]), s.t === k)).join(''))}
        ${['lames', 'batons', 'hongrie', 'versailles'].includes(s.t) || !s.t ? `<div class="grp">Le bois du parquet</div>${grid3(BOIS.map(b => tile('sbois:' + b[0], esc(b[1]) + (b[2] ? ' ' + b[2] : ''), bk === b[0] && !!s.t)).join(''))}` : ''}
        ${s.t === 'beton' || CARREAUX[s.t] ? `<div class="grp">La couleur</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${COULEURS.map(c => sw(c, s.c === c[0])).join('')}</div>` : ''}
        ${s.t && SOLS[s.t] ? fiche(SOLS[s.t][0], '', SOLS[s.t][1]) : s.t && CARREAUX[s.t] ? fiche(CARREAUX[s.t][0], '', CARREAUX[s.t][1]) : ''}${s.bois && BOISK[s.bois] && SOLS[s.t] && s.t !== 'tatami' && s.t !== 'beton' ? fiche(BOISK[s.bois][1], BOISK[s.bois][2], BOISK[s.bois][5]) : ''}
        <button class="sm" type="button" id="aR" style="margin-top:12px">REMETTRE COMME AVANT</button>` }
    if (tab === 'bois') { const cur = DECO.bois[SURF], b = BOISK[cur]
      body = `<div class="tabs">${[['plan', 'LE PLAN DE TRAVAIL'], ['portes', 'LES PLACARDS'], ['tansu', 'LE COFFRE']].map(([k, l]) => `<button class="sm${k === SURF ? ' on' : ''}" type="button" data-surf="${k}">${l}</button>`).join('')}</div>${grid3(BOIS.map(b2 => tile('bois:' + b2[0], esc(b2[1]) + (b2[2] ? ' ' + b2[2] : ''), cur === b2[0])).join(''))}${b ? fiche(b[1], b[2], b[5]) : ''}<button class="sm" type="button" id="aR" style="margin-top:12px">REMETTRE COMME AVANT</button>` }
    if (tab === 'lumiere') { const L = DECO.lum || { k: 'chaude', i: 1 }, a = AMBIANCES.find(x => x[0] === L.k) || AMBIANCES[0]
      body = `<div class="grp">L’ambiance</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px;margin-top:8px">${AMBIANCES.map(x => `<button type="button" data-amb="${x[0]}" style="border:${x[0] === L.k ? '2px solid #ffd45a' : '1px solid rgba(255,255,255,.18)'};border-radius:8px;padding:10px;background:linear-gradient(135deg,${x[3]},${x[5]});color:#140c2c;font:700 12px Archivo;text-align:left">${esc(x[1])}</button>`).join('')}</div>
        <p class="d" style="margin-top:8px">${esc(a[2])}</p><div class="grp">L’intensité</div><input id="aI" type="range" min="20" max="180" value="${Math.round(L.i * 100)}" style="width:100%;accent-color:#ffd45a"><p class="d">Tu trouveras des lampes au magasin, au rayon Luminaires.</p>` }
    if (tab === 'objets') {
      const dans = [...OBJS.values()].filter(e => e.d && !e.d.hidden), ranges = [...MOV.keys()].filter(k => PLACE[k] && PLACE[k].hid)
      body = `<div class="f"><input id="aQ" placeholder="Chercher : chaise, lampe, vase…" value="${esc(Q)}"></div><div class="tabs" style="margin-top:8px">${RAYONS.map(([k, l, kj]) => `<button class="sm${k === RAY && !Q ? ' on' : ''}" type="button" data-ray="${k}">${kj} ${l.toUpperCase()}</button>`).join('')}</div><div id="aG" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(100px,1fr));gap:8px;margin-top:6px"><p class="d">Le catalogue arrive…</p></div>
        ${dans.length ? `<div class="grp">Dans la cuisine</div><ul class="ing">${dans.map(e => `<li><span>${esc(e.d.nom || e.d.ph)}</span><button class="sm" type="button" data-del="${e.d.id}" style="margin-left:auto;padding:4px 9px">✕</button></li>`).join('')}</ul>` : ''}
        ${ranges.length ? `<div class="grp">Rangé</div><ul class="ing">${ranges.map(k => `<li><span>${esc(NOMS_RANGES[k] || k)}</span><button class="sm" type="button" data-sort="${esc(k)}" style="margin-left:auto">RESSORTIR</button></li>`).join('')}</ul>` : ''}
        <a class="big" href="magasin.html" style="display:block;text-align:center;margin-top:12px;text-decoration:none">ALLER AU MAGASIN</a><a class="big" href="magasin.html#fabrique" style="display:block;text-align:center;margin-top:8px;text-decoration:none;background:#3a3550">FABRIQUER UN MEUBLE SUR MESURE</a>` }
    panel('atelier', 'L’ATELIER', ({ murs: 'LES MURS', sol: 'LE SOL', bois: 'LE BOIS', lumiere: 'LA LUMIÈRE', objets: 'LE CATALOGUE' })[tab], head + body)
    const pB = $('#pB')
    pB.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => open(b.dataset.tab))
    pB.querySelectorAll('[data-mur]').forEach(b => b.onclick = () => { MUR = b.dataset.mur; open() })
    pB.querySelectorAll('[data-surf]').forEach(b => b.onclick = () => { SURF = b.dataset.surf; open() })
    const setMur = st => { if (MUR === 'tous') { for (const k in WALLS) DECO.murs[k] = st && { ...st } } else if (MUR === 'cred') DECO.cred = st; else DECO.murs[MUR] = st; applyAll(); save(); plop(520); open() }
    const curMur = () => MUR === 'cred' ? DECO.cred : DECO.murs[MUR === 'tous' ? 'fond' : MUR]
    if (tab === 'murs') {
      pB.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { const c = curMur(); setMur(c && c.t !== 'peinture' ? { ...c, c: b.dataset.c } : { t: 'peinture', c: b.dataset.c }) })
      pB.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const [t, m] = b.dataset.p.split(':'), c = curMur(); setMur({ t, m, c: c && c.c || (t === 'papier' ? 'kinari' : '') }) })
      drawThumbs(k => { const [t, m] = k.split(':'); return t === 'papier' ? PAPIERS[m][3]('#f4eedc')[0] : CARREAUX[m][3](CARREAUX[m][2])[0] })
      $('#aR').onclick = () => setMur(null) }
    if (tab === 'sol') {
      pB.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const [t, v] = b.dataset.p.split(':'), s = DECO.sol || { bois: 'chene' }; DECO.sol = t === 'sol' ? { ...s, t: v, bois: s.bois || 'chene' } : { ...s, t: SOLS[s.t] && !['tatami', 'beton'].includes(s.t) ? s.t : 'lames', bois: v }; applyAll(); save(); plop(520); open() })
      pB.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { DECO.sol = { ...(DECO.sol || { t: 'beton' }), c: b.dataset.c }; applyAll(); save(); open() })
      drawThumbs(k => { const [t, v] = k.split(':'); return t === 'sol' ? solCanvas(v, (DECO.sol && DECO.sol.bois) || 'chene')[0] : woodCanvas(v, 240, 140) })
      $('#aR').onclick = () => { DECO.sol = null; applyAll(); save(); open() } }
    if (tab === 'bois') {
      pB.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { DECO.bois[SURF] = b.dataset.p.split(':')[1]; applyAll(); save(); plop(500); open() })
      drawThumbs(k => woodCanvas(k.split(':')[1], 240, 140)); $('#aR').onclick = () => { DECO.bois[SURF] = ''; applyAll(); save(); open() } }
    if (tab === 'lumiere') {
      pB.querySelectorAll('[data-amb]').forEach(b => b.onclick = () => { DECO.lum = { k: b.dataset.amb, i: (DECO.lum && DECO.lum.i) || 1 }; applyAll(); save(); open() })
      $('#aI').oninput = e => { DECO.lum = { k: (DECO.lum && DECO.lum.k) || 'chaude', i: e.target.value / 100 }; applyAll(); save() } }
    if (tab === 'objets') {
      pB.querySelectorAll('[data-ray]').forEach(b => b.onclick = () => { RAY = b.dataset.ray; Q = ''; open() })
      pB.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { remove('cuisine_objets', b.dataset.del).catch(() => { }); placeObj({ id: b.dataset.del, hidden: true }); open() })
      pB.querySelectorAll('[data-sort]').forEach(b => b.onclick = () => { const k = b.dataset.sort, o = MOV.get(k); if (PLACE[k]) PLACE[k].hid = false; if (o) o.visible = true; X.savePlace(k); open() })
      let qt = 0; $('#aQ').oninput = e => { Q = e.target.value; clearTimeout(qt); qt = setTimeout(fill, 250) }
      const fill = async () => { const G = $('#aG'); if (!G) return; let all; try { all = await catalogue() } catch (e) { G.innerHTML = '<p class="d">Le catalogue ne répond pas. Réessaie dans un moment.</p>'; return }
        const q = Q.trim().toLowerCase(), list = (q ? all.filter(it => (it.nom + ' ' + it.en).toLowerCase().includes(q)) : all.filter(it => it.rayon === RAY)).slice(0, 60)
        G.innerHTML = list.length ? list.map(it => `<button type="button" data-add="${esc(it.id)}" style="border:1px solid rgba(255,255,255,.18);border-radius:8px;padding:0;overflow:hidden;background:#f2efe8;color:#140c2c;font:600 11px Archivo;text-align:left;text-transform:none"><img src="${esc(it.thumb)}" alt="" loading="lazy" style="display:block;width:100%;aspect-ratio:1;object-fit:contain"><span style="display:block;padding:5px 7px;background:#1b1530;color:#fff">${esc(it.nom)}</span></button>`).join('') : '<p class="d">Rien trouvé.</p>'
        G.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { const it = list.find(x => x.id === b.dataset.add); if (!it) return; b.style.outline = '3px solid #ffd45a'; ajouter(it) }) }
      fill() }
  }

  // le bouton de l'atelier, à côté de « déplacer les objets »
  const ab = document.createElement('button'); ab.type = 'button'; ab.id = 'mvA'; ab.textContent = '📐 ATELIER'; ab.hidden = !UNLOCK; ab.onclick = () => { if (PLANV) setPlan(false); open() }
  const mvB = $('#mv'); mvB.insertBefore(ab, mvB.firstChild)
  const pb = document.createElement('button'); pb.type = 'button'; pb.id = 'mvP'; pb.textContent = '← QUITTER LE PLAN'; pb.onclick = () => setPlan(false); mvB.appendChild(pb)
  const css = document.createElement('style'); css.textContent = `@media(max-height:500px) and (orientation:landscape){#cpt{top:calc(92px + env(safe-area-inset-top)) !important}} body.plan #cpt{display:none} #mvP{display:none}body.plan #mvP{display:inline-block}body.plan #mvA,body.plan #joy{display:none}
    #mvT{position:fixed;z-index:12;left:50%;transform:translateX(-50%);bottom:calc(max(16px,env(safe-area-inset-bottom)) + 46px);display:none;gap:6px}body.moving.sel #mvT{display:flex}
    #mvT button{border:1px solid rgba(236,232,255,.25);background:rgba(10,6,20,.72);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border-radius:18px;padding:8px 12px;font-weight:700;font-size:11px;white-space:nowrap}
    #cote{display:none;position:fixed;inset:0;pointer-events:none;z-index:9}body.plan #cote{display:block}#cote span{position:absolute;transform:translate(-50%,0);color:#9fc0ff;font:700 12px 'IBM Plex Mono',monospace;background:rgba(10,6,20,.6);padding:2px 6px;border-radius:6px}#cote .h{transform:translate(-100%,-50%) rotate(-90deg);transform-origin:right center}#cote b{position:absolute;left:12px;top:70px;color:#9fc0ff;font:700 11px 'IBM Plex Mono',monospace}
    @media(max-height:500px) and (orientation:landscape){#mvT{bottom:50px}}`
  document.head.appendChild(css)
  setInterval(() => document.body.classList.toggle('sel', !!X.getSelk()), 250)
  return { frame, open, unlocked: () => UNLOCK, plan: () => PLANV, horloge: openHorloge, tresor }
}
