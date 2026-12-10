// LA FABRIQUE · des meubles sur mesure, dessinés au centimètre : le type, les dimensions, la matière, les pieds, la couleur.
// Partagé entre le magasin (l'établi) et la cuisine (où les meubles fabriqués sont posés). Un meuble = une « fiche » (spec) :
// { t: 'table', L: 160, P: 80, H: 75, mat: 'bois:chene', pied: 'droits', ... } ; build() en fait un objet 3D posé sur y = 0.
import { BOIS, COULEURS, woodCanvas } from './materiaux.js?v=2'

const COUL = Object.fromEntries(COULEURS.map(c => [c[0], c[3]]))
export const MATIERES = [
  ...BOIS.map(b => ['bois:' + b[0], b[1] + (b[2] ? ' ' + b[2] : ''), 'Bois']),
  ...COULEURS.map(c => ['laque:' + c[0], c[1] + (c[2] ? ' ' + c[2] : ''), 'Laqué']),
  ['metal:chrome', 'Acier chromé', 'Métal'], ['metal:laiton', 'Laiton', 'Métal'], ['metal:noir', 'Acier noir', 'Métal'], ['metal:alu', 'Aluminium brossé', 'Métal'],
  ['pierre:marbre', 'Marbre blanc', 'Pierre'], ['pierre:travertin', 'Travertin', 'Pierre'], ['pierre:granit', 'Granit noir', 'Pierre'], ['verre:clair', 'Verre', 'Verre'], ['verre:fume', 'Verre fumé', 'Verre']]
export const TISSUS = COULEURS.map(c => ['tissu:' + c[0], c[1] + (c[2] ? ' ' + c[2] : ''), 'Tissu'])

// [clé, nom, kanji, paramètres]. Un paramètre : [clé, libellé, min, max, défaut] (cm) ou [clé, libellé, [choix…]] ou [clé, libellé, 'mat'|'tissu'|'metal'|'couleur']
export const TYPES = {
  table: ['Table', '机', [['forme', 'Forme', [['rect', 'Rectangle'], ['ronde', 'Ronde'], ['ovale', 'Ovale']]], ['L', 'Longueur', 50, 320, 160], ['P', 'Largeur', 40, 140, 85], ['H', 'Hauteur', 30, 110, 75], ['ep', 'Épaisseur du plateau', 2, 8, 4],
    ['mat', 'Plateau', 'mat'], ['pied', 'Pieds', [['droits', 'Quatre pieds droits'], ['fuseau', 'Pieds fuseau'], ['tube', 'Tube d’acier (Bauhaus)'], ['treteaux', 'Tréteaux'], ['tulipe', 'Pied central']]], ['matP', 'Matière des pieds', 'mat']]],
  chaise: ['Chaise', '椅子', [['style', 'Style', [['bois', 'Bois, dossier à barreaux'], ['porte', 'Porte-à-faux en tube (Bauhaus)'], ['coque', 'Coque moulée'], ['tabouret', 'Tabouret rond']]], ['H', 'Hauteur d’assise', 40, 80, 45], ['L', 'Largeur', 35, 60, 46],
    ['mat', 'Structure', 'mat'], ['tissu', 'Assise', 'tissu']]],
  canape: ['Canapé', 'ソファ', [['L', 'Longueur', 120, 320, 210], ['P', 'Profondeur', 70, 110, 90], ['acc', 'Accoudoirs', [['deux', 'Deux'], ['un', 'Un'], ['aucun', 'Aucun']]], ['coussins', 'Coussins de dossier', [['2', '2'], ['3', '3'], ['4', '4']]],
    ['tissu', 'Tissu', 'tissu'], ['pied', 'Pieds', [['bois', 'Petits pieds bois'], ['metal', 'Patins métal'], ['socle', 'Socle']]], ['matP', 'Matière des pieds', 'mat']]],
  etagere: ['Étagère', '棚', [['L', 'Largeur', 30, 300, 120], ['H', 'Hauteur', 30, 260, 180], ['P', 'Profondeur', 18, 60, 32], ['n', 'Nombre de niveaux', 2, 9, 5], ['fond', 'Fond', [['non', 'Ouverte'], ['oui', 'Avec fond']]], ['mat', 'Matière', 'mat'], ['matF', 'Couleur du fond', 'mat']]],
  buffet: ['Buffet', '箪笥', [['L', 'Longueur', 60, 280, 160], ['H', 'Hauteur', 40, 120, 75], ['P', 'Profondeur', 30, 65, 45], ['portes', 'Façades', [['2', '2 portes'], ['3', '3 portes'], ['4', '4 portes'], ['t3', '3 tiroirs'], ['mix', 'Portes et tiroirs']]],
    ['mat', 'Caisson', 'mat'], ['matF', 'Façades', 'mat'], ['pied', 'Pieds', [['hauts', 'Pieds hauts'], ['bas', 'Socle bas'], ['aucun', 'Posé au sol']]], ['poignee', 'Poignées', [['laiton', 'Laiton'], ['noir', 'Noir'], ['aucune', 'Sans (encoches)']]]]],
  lit: ['Lit bas', '寝台', [['L', 'Largeur', 90, 200, 160], ['P', 'Longueur', 190, 220, 200], ['tete', 'Tête de lit', [['non', 'Sans'], ['basse', 'Basse'], ['haute', 'Haute']]], ['mat', 'Cadre', 'mat'], ['tissu', 'Linge', 'tissu']]],
  bureau: ['Bureau', '机', [['L', 'Largeur', 80, 200, 130], ['P', 'Profondeur', 50, 90, 65], ['H', 'Hauteur', 65, 110, 74], ['tiroir', 'Caisson', [['non', 'Sans'], ['gauche', 'À gauche'], ['droite', 'À droite']]], ['mat', 'Plateau', 'mat'], ['matP', 'Structure', 'mat']]],
  lampadaire: ['Lampadaire', '灯', [['H', 'Hauteur', 100, 210, 160], ['abat', 'Abat-jour', [['cone', 'Cône'], ['globe', 'Globe'], ['papier', 'Lanterne de papier'], ['arc', 'Arc']]], ['couleur', 'Abat-jour', 'couleur'], ['matP', 'Pied', 'mat'], ['lum', 'Lumière', [['chaude', 'Chaude'], ['neutre', 'Neutre'], ['eteinte', 'Éteinte']]]]],
  lampe: ['Lampe à poser', '灯', [['H', 'Hauteur', 20, 80, 42], ['abat', 'Forme', [['champignon', 'Champignon'], ['globe', 'Globe'], ['cone', 'Cône'], ['bauhaus', 'Pied de verre (Bauhaus)']]], ['couleur', 'Couleur', 'couleur'], ['matP', 'Pied', 'mat'], ['lum', 'Lumière', [['chaude', 'Chaude'], ['neutre', 'Neutre'], ['eteinte', 'Éteinte']]]]],
  tapis: ['Tapis', '敷物', [['L', 'Longueur', 60, 400, 200], ['P', 'Largeur', 40, 300, 140], ['forme', 'Forme', [['rect', 'Rectangle'], ['rond', 'Rond']]], ['motif', 'Motif', [['uni', 'Uni'], ['rayures', 'Rayures'], ['bauhaus', 'Formes Bauhaus'], ['bordure', 'Bordure'], ['seigaiha', 'Vagues']]], ['couleur', 'Fond', 'couleur'], ['couleur2', 'Motif', 'couleur']]],
  cube: ['Cubes de rangement', '箱', [['nx', 'Colonnes', 1, 6, 3], ['ny', 'Rangées', 1, 5, 2], ['c', 'Taille d’un cube', 25, 45, 35], ['mat', 'Couleur', 'mat'], ['mix', 'Couleurs', [['une', 'Une seule'], ['bauhaus', 'Rouge, jaune, bleu']]]]],
  miroir: ['Miroir', '鏡', [['forme', 'Forme', [['rond', 'Rond'], ['arche', 'Arche'], ['rect', 'Rectangle']]], ['L', 'Largeur', 30, 140, 70], ['H', 'Hauteur', 30, 200, 90], ['mat', 'Cadre', 'mat']]],
  affiche: ['Affiche', '絵', [['L', 'Largeur', 30, 120, 50], ['H', 'Hauteur', 40, 160, 70], ['comp', 'Composition', [['bauhaus', 'Bauhaus'], ['cercles', 'Cercles'], ['soleil', 'Soleil levant'], ['vagues', 'Vagues'], ['grille', 'Grille']]], ['couleur', 'Fond', 'couleur'], ['mat', 'Cadre', 'mat']]],
  plante: ['Plante en pot', '植', [['H', 'Hauteur', 25, 220, 90], ['feuillage', 'Feuillage', [['rond', 'Arbuste'], ['palmier', 'Palmes'], ['cactus', 'Cactus'], ['bonsai', 'Bonsaï']]], ['couleur', 'Pot', 'couleur']]],
  fauteuil: ['Fauteuil', '安楽椅子', [['style', 'Style', [['tube', 'Tube d’acier et sangles (Bauhaus, 1925)'], ['croix', 'Piètement en X et coussins (1929)'], ['cintre', 'Contreplaqué cintré (années 1930)']]], ['L', 'Largeur', 60, 95, 78], ['mat', 'Structure', 'mat'], ['tissu', 'Cuir ou tissu', 'tissu']]],
  gigognes: ['Tables gigognes', '入れ子', [['n', 'Nombre', 2, 4, 3], ['L', 'Largeur de la grande', 40, 70, 58], ['mat', 'Plateaux', 'mat'], ['matP', 'Piètement', 'mat']]],
  enceinte: ['Enceinte', '音', [['H', 'Hauteur', 30, 140, 95], ['L', 'Largeur', 18, 60, 28], ['mat', 'Caisson', 'mat'], ['paire', 'Nombre', [['1', 'Une'], ['2', 'Une paire']]]]],
}
export function defaut(t) { const s = { t }; for (const p of TYPES[t][2]) { if (typeof p[2] === 'number') s[p[0]] = p[4]; else if (Array.isArray(p[2])) s[p[0]] = p[2][0][0]; else s[p[0]] = p[2] === 'tissu' ? 'tissu:ai' : p[2] === 'couleur' ? 'kinari' : (p[0] === 'matP' ? 'metal:noir' : 'bois:chene') } return s }

/* ---------- les matières ---------- */
const MATC = new Map()
function mat(THREE, k) { k = k || 'bois:chene'; if (MATC.has(k)) return MATC.get(k)
  const [f, v] = k.split(':'); let m
  if (f === 'bois') { const t = new THREE.CanvasTexture(woodCanvas(v, 256, 256)); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; m = new THREE.MeshStandardMaterial({ map: t, roughness: .55 }) }
  else if (f === 'laque') m = new THREE.MeshStandardMaterial({ color: COUL[v] || '#ddd', roughness: .32 })
  else if (f === 'tissu') m = new THREE.MeshStandardMaterial({ color: COUL[v] || '#888', roughness: .95 })
  else if (f === 'metal') m = new THREE.MeshStandardMaterial({ color: { chrome: '#e9ecef', laiton: '#c9a14a', noir: '#1c1c1c', alu: '#b9bec4' }[v] || '#ccc', metalness: v === 'noir' ? .5 : .95, roughness: v === 'chrome' ? .12 : v === 'alu' ? .4 : .3 })
  else if (f === 'pierre') m = new THREE.MeshStandardMaterial({ color: { marbre: '#efede8', travertin: '#d8c7a6', granit: '#2a2a2c' }[v] || '#ccc', roughness: v === 'granit' ? .3 : .25 })
  else if (f === 'verre') m = new THREE.MeshPhysicalMaterial({ color: v === 'fume' ? '#5a5a62' : '#eef6ff', roughness: .05, transparent: true, opacity: v === 'fume' ? .6 : .35, metalness: 0 })
  else m = new THREE.MeshStandardMaterial({ color: COUL[v] || '#ccc', roughness: .6 })
  MATC.set(k, m); return m }
const coul = (THREE, c, o = {}) => new THREE.MeshStandardMaterial({ color: COUL[c] || c || '#eee', roughness: .7, ...o })

/* ---------- construire ---------- */
export function build(THREE, s0) {
  const s = Object.assign(defaut(s0.t), s0), G = new THREE.Group(), cm = x => x / 100
  const B = (w, h, d, m, x, y, z, par = G) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o }
  const Cy = (r1, r2, h, m, x, y, z, seg = 24, par = G) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, seg), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; par.add(o); return o }
  const Sp = (r, m, x, y, z, sx = 1, sy = 1, sz = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; G.add(o); return o }
  const Tube = (pts, r, m) => { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'catmullrom', .05); const o = new THREE.Mesh(new THREE.TubeGeometry(c, 64, r, 10, false), m); o.castShadow = true; G.add(o); return o }
  const lumiere = (y, lum) => { if (lum === 'eteinte') return; const l = new THREE.PointLight(lum === 'neutre' ? '#fff3e2' : '#ffc98a', 1.4, 3.2, 1.6); l.position.set(0, y, 0); G.add(l) }
  const T = s.t
  if (T === 'table' || T === 'bureau') { const L = cm(s.L), P = cm(s.P), H = cm(s.H), e = cm(s.ep || 4), mt = mat(THREE, s.mat), mp = mat(THREE, s.matP)
    if (s.forme === 'ronde' || s.forme === 'ovale') { const top = Cy(L / 2, L / 2, e, mt, 0, H - e / 2, 0, 48); if (s.forme === 'ovale') top.scale.z = P / L; else { /* rond : diamètre = L */ } }
    else B(L, e, P, mt, 0, H - e / 2, 0)
    const hp = H - e, ins = Math.min(.08, L * .08), px = L / 2 - ins, pz = (s.forme === 'ronde' ? L : P) / 2 - ins
    const pied = s.pied || 'droits'
    if (T === 'bureau') { B(cm(4), hp, P * .9, mp, -L / 2 + .03, hp / 2, 0); B(cm(4), hp, P * .9, mp, L / 2 - .03, hp / 2, 0); B(L - .06, .2, .02, mp, 0, hp - .1, -P / 2 + .05); if (s.tiroir !== 'non') { const sx = s.tiroir === 'gauche' ? -L / 2 + .25 : L / 2 - .25; B(.4, .5, P * .85, mt, sx, hp - .25, 0); for (let k = 0; k < 3; k++) B(.36, .14, .01, mp, sx, hp - .08 - k * .16, P * .425 + .005) } }
    else if (pied === 'tulipe') { Cy(.05, .09, hp, mp, 0, hp / 2, 0); Cy(Math.min(L, P) * .3, Math.min(L, P) * .32, .03, mp, 0, .015, 0, 32) }
    else if (pied === 'treteaux') for (const sx of [-1, 1]) { const x = sx * (L / 2 - .18); for (const sz of [-1, 1]) { const o = B(.04, hp * 1.04, .04, mp, x, hp / 2, sz * pz * .7); o.rotation.x = sz * .18 } B(.04, .04, pz * 1.5, mp, x, hp * .35, 0) }
    else if (pied === 'tube') for (const sx of [-1, 1]) Tube([[sx * px, hp, -pz], [sx * px, .02, -pz * .95], [sx * px, .02, pz * .95], [sx * px, hp, pz]], .012, mat(THREE, 'metal:chrome'))
    else for (const sx of [-1, 1]) for (const sz of [-1, 1]) { if (pied === 'fuseau') Cy(.022, .012, hp, mp, sx * px, hp / 2, sz * pz); else B(.045, hp, .045, mp, sx * px, hp / 2, sz * pz) } }
  if (T === 'chaise') { const H = cm(s.H), L = cm(s.L), P = L * .95, m = mat(THREE, s.mat), ts = mat(THREE, s.tissu)
    if (s.style === 'tabouret') { Cy(L / 2, L / 2, .04, ts, 0, H - .02, 0, 32); for (let k = 0; k < 3; k++) { const a = k * 2.094, o = Cy(.014, .014, H, m, Math.cos(a) * L * .32, H / 2 - .02, Math.sin(a) * L * .32); o.rotation.set(Math.sin(a) * .12, 0, -Math.cos(a) * .12) } Tube([[L * .3, H * .35, 0], [0, H * .35, L * .3], [-L * .3, H * .35, 0], [0, H * .35, -L * .3], [L * .3, H * .35, 0]], .008, m) }
    else if (s.style === 'porte') { const ch = mat(THREE, 'metal:chrome'); for (const sx of [-1, 1]) Tube([[sx * L / 2, H + .38, -P / 2], [sx * L / 2, H, -P / 2 + .02], [sx * L / 2, H, P / 2 - .02], [sx * L / 2, .02, P / 2 - .06], [sx * L / 2, .02, -P / 2 + .05]], .011, ch)
      B(L, .03, P - .06, ts, 0, H + .015, .02); const d = B(L, .26, .03, ts, 0, H + .25, -P / 2); d.rotation.x = -.1; B(L, .02, .02, ch, 0, .02, -P / 2 + .05) }
    else if (s.style === 'coque') { const sh = new THREE.Mesh(new THREE.SphereGeometry(L * .62, 32, 16, 0, Math.PI * 2, Math.PI * .45, Math.PI * .4), ts); sh.rotation.x = Math.PI; sh.scale.set(1, .7, 1); sh.position.set(0, H + L * .55, 0); sh.material.side = THREE.DoubleSide; G.add(sh)
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const o = Cy(.011, .011, H * 1.02, m, x * L * .32, H / 2, z * P * .32); o.rotation.set(z * .14, 0, -x * .14) } }
    else { B(L, .035, P, m, 0, H, 0); B(L, .03, .03, m, 0, H + .4, -P / 2 + .015); for (const sx of [-1, 1]) { B(.035, H, .035, m, sx * (L / 2 - .02), H / 2, P / 2 - .02); B(.035, H + .42, .035, m, sx * (L / 2 - .02), (H + .42) / 2, -P / 2 + .02) } for (let k = 1; k < 4; k++) B(.02, .36, .02, m, -L / 2 + k * L / 4, H + .2, -P / 2 + .015); B(L - .06, .015, P - .06, ts, 0, H + .025, .01) } }
  if (T === 'canape') { const L = cm(s.L), P = cm(s.P), ts = mat(THREE, s.tissu), mp = mat(THREE, s.matP), hs = s.pied === 'socle' ? .08 : .12, aw = .16
    if (s.pied === 'socle') B(L - .06, hs, P - .06, mp, 0, hs / 2, 0); else for (const sx of [-1, 1]) for (const sz of [-1, 1]) s.pied === 'metal' ? B(.03, hs, P * .8, mp, sx * (L / 2 - .1), hs / 2, 0) : Cy(.02, .014, hs, mp, sx * (L / 2 - .08), hs / 2, sz * (P / 2 - .08))
    const nA = s.acc === 'deux' ? 2 : s.acc === 'un' ? 1 : 0, inner = L - nA * aw, x0 = s.acc === 'un' ? aw / 2 : 0
    B(L, .18, P, ts, 0, hs + .09, 0); B(L, .42, .2, ts, 0, hs + .18 + .21, -P / 2 + .1)
    if (nA >= 1) B(aw, .36, P, ts, -L / 2 + aw / 2, hs + .18 + .18, 0); if (nA === 2) B(aw, .36, P, ts, L / 2 - aw / 2, hs + .18 + .18, 0)
    const nc = +s.coussins; for (let k = 0; k < nc; k++) { const w = inner / nc; const c = B(w - .02, .14, P - .22, ts, x0 - inner / 2 + w * (k + .5), hs + .25, .08); const d = B(w - .03, .36, .14, ts, x0 - inner / 2 + w * (k + .5), hs + .45, -P / 2 + .27); d.rotation.x = -.12 } }
  if (T === 'etagere') { const L = cm(s.L), H = cm(s.H), P = cm(s.P), n = Math.round(s.n), m = mat(THREE, s.mat), e = .025
    for (const sx of [-1, 1]) B(e, H, P, m, sx * (L / 2 - e / 2), H / 2, 0); for (let k = 0; k < n; k++) B(L - 2 * e, e, P, m, 0, e / 2 + k * (H - e) / (n - 1), 0); if (s.fond === 'oui') B(L, H, .01, mat(THREE, s.matF), 0, H / 2, -P / 2 + .005) }
  if (T === 'buffet') { const L = cm(s.L), H = cm(s.H), P = cm(s.P), m = mat(THREE, s.mat), mf = mat(THREE, s.matF), hp = s.pied === 'hauts' ? .2 : s.pied === 'bas' ? .06 : 0, hc = H - hp
    B(L, hc, P, m, 0, hp + hc / 2, 0); if (s.pied === 'hauts') for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const o = Cy(.018, .012, hp, mat(THREE, 'bois:noyer'), sx * (L / 2 - .07), hp / 2, sz * (P / 2 - .07)); o.rotation.set(sz * .12, 0, -sx * .12) } else if (s.pied === 'bas') B(L - .06, hp, P - .06, mat(THREE, 'metal:noir'), 0, hp / 2, 0)
    const fronts = s.portes === 't3' ? [[0, 3]] : s.portes === 'mix' ? [[1, 0], [0, 3], [1, 0]] : [[+s.portes, 0]]
    const pg = s.poignee === 'laiton' ? mat(THREE, 'metal:laiton') : mat(THREE, 'metal:noir'); let x = -L / 2 + .01; const cols = s.portes === 'mix' ? 3 : s.portes === 't3' ? 1 : +s.portes, w = (L - .02) / cols
    for (let c = 0; c < cols; c++) { const tiroirs = s.portes === 't3' || (s.portes === 'mix' && c === 1); const cx = x + w * (c + .5)
      if (tiroirs) for (let k = 0; k < 3; k++) { const hh = (hc - .03) / 3; B(w - .01, hh - .01, .02, mf, cx, hp + .015 + hh * (k + .5), P / 2 + .01); if (s.poignee !== 'aucune') B(w * .3, .012, .02, pg, cx, hp + .015 + hh * (k + .5) + hh * .25, P / 2 + .03) }
      else { B(w - .01, hc - .03, .02, mf, cx, hp + hc / 2, P / 2 + .01); if (s.poignee !== 'aucune') B(.012, .14, .02, pg, cx + (c % 2 ? -1 : 1) * (w / 2 - .05), hp + hc * .6, P / 2 + .03) } } }
  if (T === 'lit') { const L = cm(s.L), P = cm(s.P), m = mat(THREE, s.mat), ts = mat(THREE, s.tissu)
    B(L + .06, .16, P + .06, m, 0, .08, 0); B(L, .2, P, coul(THREE, '#f4f1ea', { roughness: .95 }), 0, .26, 0); B(L + .01, .06, P * .62, ts, 0, .34, P * .19); for (const sx of [-1, 1]) B(L * .42, .1, .4, coul(THREE, '#fbf8f2', { roughness: .95 }), sx * L * .24, .4, -P / 2 + .3)
    if (s.tete !== 'non') B(L + .06, s.tete === 'haute' ? 1.0 : .55, .05, m, 0, (s.tete === 'haute' ? 1.0 : .55) / 2, -P / 2 - .03) }
  if (T === 'lampadaire') { const H = cm(s.H), mp = mat(THREE, s.matP), ab = coul(THREE, s.couleur, { emissive: s.lum !== 'eteinte' ? (s.lum === 'neutre' ? '#fff3e2' : '#ffcf8a') : '#000', emissiveIntensity: .35, side: THREE.DoubleSide })
    Cy(.14, .15, .025, mp, 0, .0125, 0, 32)
    if (s.abat === 'arc') { Tube([[0, .02, 0], [0, H * .8, 0], [H * .3, H, 0], [H * .55, H * .9, 0]], .012, mp); const c = new THREE.Mesh(new THREE.SphereGeometry(.17, 24, 12, 0, 6.283, 0, Math.PI / 2), ab); c.rotation.x = Math.PI; c.position.set(H * .55, H * .9, 0); G.add(c); const l = new THREE.PointLight('#ffc98a', s.lum === 'eteinte' ? 0 : 1.4, 3.2, 1.6); l.position.set(H * .55, H * .85, 0); G.add(l) }
    else { Cy(.011, .011, H, mp, 0, H / 2, 0)
      if (s.abat === 'globe') Sp(.17, ab, 0, H + .1, 0); else if (s.abat === 'papier') { const p = Sp(.2, ab, 0, H + .08, 0, 1, 1.25, 1); for (let k = -3; k <= 3; k++) Cy(.2 * Math.cos(k / 4.5), .2 * Math.cos(k / 4.5), .004, coul(THREE, '#2a2420'), 0, H + .08 + k * .06, 0, 24) } else Cy(.09, .22, .3, ab, 0, H - .05, 0, 32)
      lumiere(H, s.lum) } }
  if (T === 'lampe') { const H = cm(s.H), mp = mat(THREE, s.matP), ab = coul(THREE, s.couleur, { emissive: s.lum !== 'eteinte' ? '#ffcf8a' : '#000', emissiveIntensity: .35, side: THREE.DoubleSide })
    if (s.abat === 'bauhaus') { Cy(.07, .07, .015, mp, 0, .008, 0, 32); Cy(.008, .008, H * .7, mat(THREE, 'verre:clair'), 0, H * .35, 0); const d = new THREE.Mesh(new THREE.SphereGeometry(.1, 32, 16, 0, 6.283, 0, Math.PI / 2), coul(THREE, '#fbfbf8', { emissive: '#ffefd0', emissiveIntensity: .4, transparent: true, opacity: .92 })); d.position.y = H * .7; G.add(d) }
    else { Cy(.06, .07, .02, mp, 0, .01, 0, 32); Cy(.01, .01, H * .75, mp, 0, H * .375, 0)
      if (s.abat === 'globe') Sp(.1, ab, 0, H * .82, 0); else if (s.abat === 'champignon') { const d = new THREE.Mesh(new THREE.SphereGeometry(.14, 32, 16, 0, 6.283, 0, Math.PI / 2), ab); d.position.y = H * .72; G.add(d); Cy(.05, .07, H * .72, ab, 0, H * .36, 0, 24) } else Cy(.06, .13, .16, ab, 0, H * .8, 0, 32) }
    lumiere(H * .75, s.lum) }
  if (T === 'tapis') { const L = cm(s.L), P = cm(s.P), c1 = COUL[s.couleur] || '#f4eedc', c2 = COUL[s.couleur2] || '#c8261e', cv = document.createElement('canvas'); cv.width = 512; cv.height = Math.max(64, Math.round(512 * (s.forme === 'rond' ? 1 : P / L))); const g = cv.getContext('2d'), w = cv.width, h = cv.height
    g.fillStyle = c1; g.fillRect(0, 0, w, h); g.fillStyle = c2; g.strokeStyle = c2
    if (s.motif === 'rayures') for (let x = 20; x < w; x += 60) g.fillRect(x, 0, 18, h); if (s.motif === 'bordure') { g.lineWidth = 18; g.strokeRect(24, 24, w - 48, h - 48); g.lineWidth = 4; g.strokeRect(54, 54, w - 108, h - 108) }
    if (s.motif === 'bauhaus') { g.beginPath(); g.arc(w * .3, h * .5, h * .28, 0, 6.283); g.fill(); g.fillStyle = '#1f4e9c'; g.fillRect(w * .55, h * .2, h * .35, h * .35); g.fillStyle = '#f2c12e'; g.beginPath(); g.moveTo(w * .62, h * .85); g.lineTo(w * .85, h * .85); g.lineTo(w * .735, h * .55); g.fill() }
    if (s.motif === 'seigaiha') { g.lineWidth = 3; for (let r = 0; r < h / 24 + 2; r++) for (let x = -1; x < w / 48 + 1; x++) for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x * 48 + (r % 2) * 24, r * 24, 22 - k * 7, Math.PI, 0); g.stroke() } }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.MeshStandardMaterial({ map: t, roughness: 1 })
    const o = s.forme === 'rond' ? new THREE.Mesh(new THREE.CylinderGeometry(L / 2, L / 2, .012, 64), m) : new THREE.Mesh(new THREE.BoxGeometry(L, .012, P), m); o.position.y = .006; o.receiveShadow = true; G.add(o) }
  if (T === 'fauteuil') { const L = cm(s.L), P = L * 1.02, m = mat(THREE, s.mat), ts = mat(THREE, s.tissu), H = .4
    if (s.style === 'croix') { const ch = mat(THREE, s.mat && s.mat.startsWith('metal') ? s.mat : 'metal:chrome')
      for (const sx of [-1, 1]) { Tube([[sx * L / 2, .02, P / 2], [sx * L / 2, H * .55, P * .1], [sx * L / 2, H + .38, -P / 2]], .012, ch); Tube([[sx * L / 2, .02, -P / 2 + .04], [sx * L / 2, H * .7, P * .05], [sx * L / 2, H - .02, P / 2]], .012, ch) }
      for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) B(L / 3 - .01, .08, P / 4 - .01, ts, -L / 3 + j * L / 3, H + .04, -P * .375 + i * P / 4)
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const o = B(L / 3 - .01, .14, .07, ts, -L / 3 + j * L / 3, H + .15 + i * .14, -P / 2 + .08 - i * .035); o.rotation.x = -.25 } }
    else if (s.style === 'cintre') { const w = mat(THREE, s.mat && s.mat.startsWith('bois') ? s.mat : 'bois:bouleau')
      for (const sx of [-1, 1]) { Tube([[sx * L / 2, .02, P / 2], [sx * L / 2, .3, P / 2 + .03], [sx * L / 2, .55, P * .2], [sx * L / 2, .3, -P / 2], [sx * L / 2, .02, -P / 2 + .05], [sx * L / 2, .02, P / 2]], .03, w) }
      const sh = Tube([[0, H + .3, -P / 2 + .02], [0, H + .02, -P / 2 + .12], [0, H - .02, 0], [0, H + .06, P / 2 - .04]], .02, w); sh.scale.x = L / .04 * .95; B(L * .92, .05, P * .7, ts, 0, H + .03, .02) }
    else { const ch = mat(THREE, s.mat && s.mat.startsWith('metal') ? s.mat : 'metal:chrome')
      for (const sx of [-1, 1]) { Tube([[sx * L / 2, .02, P / 2], [sx * L / 2, .02, -P / 2], [sx * L / 2, H + .4, -P / 2 + .04], [sx * L / 2, H + .22, -P / 2 + .02]], .011, ch); Tube([[sx * L / 2, H + .2, P / 2], [sx * L / 2, H + .2, -P / 2 + .06]], .011, ch); B(.06, .02, P - .1, ts, sx * L / 2, H + .21, 0) }
      Tube([[-L / 2, .02, P / 2], [L / 2, .02, P / 2]], .011, ch); Tube([[-L / 2, .02, -P / 2], [L / 2, .02, -P / 2]], .011, ch)
      B(L, .015, P * .8, ts, 0, H, .02); const d = B(L, .3, .015, ts, 0, H + .25, -P / 2 + .07); d.rotation.x = -.18 } }
  if (T === 'gigognes') { const n = Math.round(s.n), mt = mat(THREE, s.mat), mp = mat(THREE, s.matP)
    for (let k = 0; k < n; k++) { const L = cm(s.L) * (1 - k * .14), H = .5 - k * .05, P = .36 - k * .03, z = k * .07, x = k * .04
      B(L, .015, P, mt, x, H, z); for (const sx of [-1, 1]) Tube([[x + sx * (L / 2 - .015), H - .01, z - P / 2 + .02], [x + sx * (L / 2 - .015), .02, z - P / 2 + .02], [x + sx * (L / 2 - .015), .02, z + P / 2 - .02], [x + sx * (L / 2 - .015), H - .01, z + P / 2 - .02]], .009, mp) } }
  if (T === 'cube') { const n = Math.round(s.nx), r = Math.round(s.ny), c = cm(s.c), bh = ['laque:b-rouge', 'laque:b-jaune', 'laque:b-bleu', 'laque:shironeri', 'laque:b-noir']
    for (let i = 0; i < n; i++) for (let j = 0; j < r; j++) { const m = mat(THREE, s.mix === 'bauhaus' ? bh[(i + j * 2) % bh.length] : s.mat), x = (i - (n - 1) / 2) * c, y = j * c, e = .015
      B(c, e, c, m, x, y + e / 2, 0); B(c, e, c, m, x, y + c - e / 2, 0); B(e, c, c, m, x - c / 2 + e / 2, y + c / 2, 0); B(e, c, c, m, x + c / 2 - e / 2, y + c / 2, 0); B(c, c, .006, m, x, y + c / 2, -c / 2 + .003) } }
  if (T === 'miroir') { const L = cm(s.L), H = cm(s.H), m = mat(THREE, s.mat), glass = new THREE.MeshStandardMaterial({ color: '#cfd8df', metalness: 1, roughness: .03 })
    if (s.forme === 'rond') { Cy(L / 2, L / 2, .03, m, 0, L / 2 + 1.0, 0, 48).rotation.x = Math.PI / 2; Cy(L / 2 - .025, L / 2 - .025, .032, glass, 0, L / 2 + 1.0, .002, 48).rotation.x = Math.PI / 2 }
    else { const y0 = 1.0, sh = new THREE.Shape(); if (s.forme === 'arche') { sh.moveTo(-L / 2, 0); sh.lineTo(L / 2, 0); sh.lineTo(L / 2, H - L / 2); sh.absarc(0, H - L / 2, L / 2, 0, Math.PI, false); sh.lineTo(-L / 2, 0) } else { sh.moveTo(-L / 2, 0); sh.lineTo(L / 2, 0); sh.lineTo(L / 2, H); sh.lineTo(-L / 2, H); sh.lineTo(-L / 2, 0) }
      const fr = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: .03, bevelEnabled: false }), m); fr.position.set(0, y0, -.015); G.add(fr); const gl = new THREE.Mesh(new THREE.ShapeGeometry(sh), glass); gl.scale.set((L - .05) / L, (H - .05) / H, 1); gl.position.set(0, y0 + .025, .017); G.add(gl) } }
  if (T === 'affiche') { const L = cm(s.L), H = cm(s.H), bg = COUL[s.couleur] || '#f4eedc', cv = document.createElement('canvas'); cv.width = 400; cv.height = Math.round(400 * H / L); const g = cv.getContext('2d'), w = cv.width, h = cv.height
    g.fillStyle = bg; g.fillRect(0, 0, w, h)
    if (s.comp === 'bauhaus') { g.fillStyle = '#c8261e'; g.beginPath(); g.arc(w * .35, h * .35, w * .22, 0, 6.283); g.fill(); g.fillStyle = '#1f4e9c'; g.fillRect(w * .5, h * .45, w * .35, w * .35); g.fillStyle = '#151515'; g.fillRect(w * .1, h * .8, w * .8, h * .02); g.fillStyle = '#f2c12e'; g.beginPath(); g.moveTo(w * .15, h * .75); g.lineTo(w * .45, h * .75); g.lineTo(w * .3, h * .5); g.fill() }
    if (s.comp === 'cercles') for (let k = 0; k < 6; k++) { g.strokeStyle = ['#c8261e', '#1f4e9c', '#151515', '#f2c12e'][k % 4]; g.lineWidth = 8; g.beginPath(); g.arc(w / 2, h / 2, 20 + k * w * .07, 0, 6.283); g.stroke() }
    if (s.comp === 'soleil') { g.fillStyle = '#c4121f'; g.beginPath(); g.arc(w / 2, h * .42, w * .22, 0, 6.283); g.fill() }
    if (s.comp === 'vagues') { g.strokeStyle = '#1f2a4a'; g.lineWidth = 6; for (let k = 0; k < 10; k++) { g.beginPath(); for (let x = 0; x <= w; x += 6) g.lineTo(x, h * .35 + k * h * .06 + Math.sin(x / 30 + k) * 8); g.stroke() } }
    if (s.comp === 'grille') { g.fillStyle = '#c8261e'; g.fillRect(0, 0, w * .4, h * .3); g.fillStyle = '#1f4e9c'; g.fillRect(w * .7, h * .6, w * .3, h * .4); g.fillStyle = '#f2c12e'; g.fillRect(w * .4, h * .85, w * .3, h * .15); g.fillStyle = '#151515'; for (const v of [.4, .7]) g.fillRect(w * v - 4, 0, 8, h); for (const v of [.3, .6, .85]) g.fillRect(0, h * v - 4, w, 8) }
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; B(L + .04, H + .04, .025, mat(THREE, s.mat), 0, 1.2 + H / 2, 0); const p = new THREE.Mesh(new THREE.PlaneGeometry(L, H), new THREE.MeshStandardMaterial({ map: t, roughness: .8 })); p.position.set(0, 1.2 + H / 2, .0135); G.add(p) }
  if (T === 'plante') { const H = cm(s.H), pot = coul(THREE, s.couleur, { roughness: .6 }), ph = Math.min(.45, H * .3), pr = Math.max(.08, Math.min(.25, H * .14)), vert = new THREE.MeshStandardMaterial({ color: '#4f7a3a', roughness: .7 })
    Cy(pr, pr * .8, ph, pot, 0, ph / 2, 0, 28); Cy(pr * .95, pr * .95, .01, coul(THREE, '#3b2a1e'), 0, ph - .01, 0, 28)
    if (s.feuillage === 'cactus') { Cy(pr * .45, pr * .45, H - ph, new THREE.MeshStandardMaterial({ color: '#5f8f4a', roughness: .8 }), 0, ph + (H - ph) / 2, 0, 12); for (const sx of [-1, 1]) { const a = Cy(pr * .25, pr * .25, (H - ph) * .35, new THREE.MeshStandardMaterial({ color: '#5f8f4a' }), sx * pr * .6, ph + (H - ph) * .55, 0, 10) } }
    else if (s.feuillage === 'palmier') { Cy(.015, .02, (H - ph) * .6, coul(THREE, '#5a4630'), 0, ph + (H - ph) * .3, 0, 8); for (let k = 0; k < 9; k++) { const a = k / 9 * 6.283, l = new THREE.Mesh(new THREE.SphereGeometry((H - ph) * .3, 12, 6), vert); l.scale.set(.18, .04, 1); l.position.set(Math.cos(a) * (H - ph) * .22, ph + (H - ph) * .72, Math.sin(a) * (H - ph) * .22); l.rotation.set(.5, -a + Math.PI / 2, 0); G.add(l) } }
    else if (s.feuillage === 'bonsai') { const tr = Tube([[0, ph, 0], [.04, ph + (H - ph) * .4, 0], [-.03, ph + (H - ph) * .7, .02], [.05, ph + (H - ph) * .85, 0]], .015, coul(THREE, '#5a4630')); for (const [x, y, z, r] of [[.08, .85, 0, .3], [-.07, .72, .03, .26], [.02, .98, -.02, .22]]) Sp((H - ph) * r * .55, vert, x, ph + (H - ph) * y, z, 1.4, .55, 1.1) }
    else { for (let k = 0; k < 7; k++) Sp((H - ph) * .28, vert, Math.sin(k * 2.3) * (H - ph) * .14, ph + (H - ph) * (.45 + (k % 3) * .17), Math.cos(k * 2.3) * (H - ph) * .14) } }
  if (T === 'enceinte') { const H = cm(s.H), L = cm(s.L), m = mat(THREE, s.mat), grid = coul(THREE, '#1a1a1a', { roughness: .95 }), n = s.paire === '2' ? 2 : 1
    for (let k = 0; k < n; k++) { const x = n === 2 ? (k ? 1 : -1) * (L / 2 + .5) : 0; B(L, H, L * 1.1, m, x, H / 2, 0); B(L * .86, H * .8, .01, grid, x, H * .52, L * .55 + .005); for (const [y, r] of [[.75, .25], [.4, .38]]) Cy(L * r, L * r, .02, coul(THREE, '#2a2a2a', { metalness: .3, roughness: .4 }), x, H * y, L * .55 + .012, 32).rotation.x = Math.PI / 2 } }
  G.userData.fab = s; return G }

/* ---------- le panneau de réglages (partagé) ---------- */
const esc = t => { const d = document.createElement('div'); d.textContent = t == null ? '' : String(t); return d.innerHTML }
const MATG = ['Bois', 'Laqué', 'Métal', 'Pierre', 'Verre']
function swatch(k) { const [f, v] = k.split(':'); if (f === 'bois') { const b = BOIS.find(x => x[0] === v); return b ? `linear-gradient(135deg,${b[3]},${b[4]})` : '#ccc' } if (f === 'laque' || f === 'tissu') return COUL[v] || '#ccc'; if (f === 'metal') return { chrome: 'linear-gradient(135deg,#fff,#9aa1a8)', laiton: 'linear-gradient(135deg,#f2d38a,#a07a2c)', noir: '#1c1c1c', alu: 'linear-gradient(135deg,#e5e8eb,#9ea4aa)' }[v]; if (f === 'pierre') return { marbre: 'linear-gradient(135deg,#fff,#d9d6cf)', travertin: '#d8c7a6', granit: '#2a2a2c' }[v]; if (f === 'verre') return v === 'fume' ? '#5a5a62' : 'linear-gradient(135deg,#f2f8ff,#c9dbe8)'; return COUL[v] || '#ccc' }
export function reglages(s, onChange, root) {
  const [nom, kj, ps] = TYPES[s.t]
  const rows = ps.map(p => { const [k, lab, a, b] = p
    if (typeof a === 'number') return `<div class="fr"><label>${esc(lab)}<b data-v="${k}">${s[k]}${k === 'n' || k === 'nx' || k === 'ny' ? '' : ' cm'}</b></label><input type="range" data-k="${k}" min="${a}" max="${b}" value="${s[k]}" step="1"></div>`
    if (Array.isArray(a)) return `<div class="fr"><label>${esc(lab)}</label><div class="ch">${a.map(([v, l]) => `<button type="button" data-k="${k}" data-val="${v}" class="${s[k] === v ? 'on' : ''}">${esc(l)}</button>`).join('')}</div></div>`
    const list = a === 'tissu' ? TISSUS : a === 'couleur' ? COULEURS.map(c => [c[0], c[1]]) : MATIERES
    return `<div class="fr"><label>${esc(lab)}<b>${esc((list.find(x => x[0] === s[k]) || [])[1] || '')}</b></label><div class="sw">${list.map(([v, l]) => `<button type="button" data-k="${k}" data-val="${v}" title="${esc(l)}" class="${s[k] === v ? 'on' : ''}" style="background:${a === 'couleur' ? COUL[v] : swatch(v)}"></button>`).join('')}</div></div>` }).join('')
  root.innerHTML = `<style>.fr{margin:12px 0}.fr label{display:flex;justify-content:space-between;color:#b49bff;font-size:11px}.fr label b{color:#fff;text-transform:none;letter-spacing:0;font:600 13px Archivo}.fr input{width:100%;accent-color:#ffd45a}.ch{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.ch button{border:1px solid rgba(236,232,255,.3);background:none;border-radius:14px;padding:6px 10px;font:600 12px Archivo;text-transform:none;letter-spacing:0}.ch button.on{background:#7fd1c0;color:#140c2c;border-color:#7fd1c0}.sw{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.sw button{width:30px;height:30px;border-radius:50%;border:2px solid rgba(255,255,255,.2);padding:0}.sw button.on{border:3px solid #ffd45a}</style>${rows}`
  root.querySelectorAll('input[data-k]').forEach(i => i.oninput = () => { s[i.dataset.k] = +i.value; const b = root.querySelector(`[data-v="${i.dataset.k}"]`); if (b) b.textContent = i.value + (['n', 'nx', 'ny'].includes(i.dataset.k) ? '' : ' cm'); onChange(s) })
  root.querySelectorAll('button[data-k]').forEach(b => b.onclick = () => { s[b.dataset.k] = b.dataset.val; reglages(s, onChange, root); onChange(s) }) }
export const nomFab = s => { const [n] = TYPES[s.t]; const d = ['L', 'P', 'H'].filter(k => s[k] != null).map(k => s[k]); return n + (d.length ? ' ' + d.join(' × ') + ' cm' : '') }
