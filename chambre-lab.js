// LA CHAMBRE NOIRE · 暗室 — le moteur : la chimie du film et du papier, simulée.
// Le principe : chaque photo devient une carte de luminances (log10). Le film la transforme en densités, selon sa courbe
// caractéristique, qui dépend du révélateur, du temps, de la température et de l'agitation. Le papier transforme ensuite
// la lumière qui traverse le négatif en densités d'argent. Tout est calculé point par point, comme dans la réalité.

export const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }
const LIN = new Float32Array(256).map((_, i) => lin(i))
const enc = v => { v = v <= 0 ? 0 : v >= 1 ? 1 : v; return 255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055) }
const soft = (x, k = 4) => x > 6 ? x : Math.log1p(Math.exp(k * x)) / k

/* ---------- les films ---------- */
// t : temps de développement en minutes à 20 °C, à la sensibilité nominale (fiches Ilford, nov. 2018, et Kodak)
// p : temps pour 1 et 2 diaphragmes poussés, quand le fabricant les donne
export const FILMS = {
  hp5: { nom: 'Ilford HP5 Plus', iso: 400, grain: 1.15, ci: .62, base: .2, teinte: [.96, .96, 1], t: { 'id11': 7.5, 'id11-1': 13, 'id11-3': 20, 'd76': 7.5, 'd76-1': 11, 'rod25': 6, 'rod50': 11, 'd23': 10, 'caffenol': 10 }, p: { 'id11': [10.5, 14], 'rod25': [8, null] } },
  fp4: { nom: 'Ilford FP4 Plus', iso: 125, grain: .7, ci: .62, base: .17, teinte: [.97, .97, 1], t: { 'id11': 8.5, 'id11-1': 11, 'id11-3': 20, 'd76': 8, 'd76-1': 11, 'rod25': 9, 'rod50': 15, 'd23': 11, 'caffenol': 11 }, p: { 'id11': [10, null] } },
  trix: { nom: 'Kodak Tri-X 400', iso: 400, grain: 1.25, ci: .64, base: .22, teinte: [.98, .95, .93], t: { 'id11': 6.75, 'id11-1': 9.75, 'id11-3': 20, 'd76': 6.75, 'd76-1': 9.75, 'rod25': 7, 'rod50': 13, 'd23': 9, 'caffenol': 10 }, p: {} }
}
export const REVELATEURS = {
  'id11': { nom: 'ID-11 / D-76, pur', grain: 1, nett: 1, voile: 0, d: 'Le révélateur de référence depuis 1927. Grain fin, bonne sensibilité, tonalité douce.' },
  'id11-1': { nom: 'ID-11 / D-76 dilué 1+1', grain: 1.08, nett: 1.12, voile: 0, d: 'Dilué, il s’épuise vite à la surface des hautes lumières : un peu plus de netteté, un grain un peu plus visible. À usage unique.' },
  'id11-3': { nom: 'ID-11 / D-76 dilué 1+3', grain: 1.15, nett: 1.25, voile: 0, d: 'Très dilué : netteté maximale, et un léger effet compensateur sur les hautes lumières.' },
  'd76': { nom: 'D-76 fait maison', grain: 1, nett: 1, voile: 0, maison: 'd76', d: 'La même formule que l’ID-11, pesée par toi : métol, sulfite, hydroquinone, borax.' },
  'd76-1': { nom: 'D-76 fait maison, 1+1', grain: 1.08, nett: 1.12, voile: 0, maison: 'd76', d: 'Ta formule, diluée moitié eau.' },
  'd23': { nom: 'D-23 fait maison', grain: .95, nett: .95, voile: 0, comp: .12, maison: 'd23', d: 'Deux produits seulement : métol et sulfite. Grain fin, image douce, un peu compensateur.' },
  'rod25': { nom: 'Rodinal 1+25', grain: 1.45, nett: 1.35, voile: .02, d: 'Le plus vieux révélateur encore vendu (1891). Un concentré au para-aminophénol : grain marqué, netteté très forte.' },
  'rod50': { nom: 'Rodinal 1+50', grain: 1.5, nett: 1.45, voile: .02, comp: .08, d: 'Plus dilué : encore plus net, plus compensateur.' },
  'caffenol': { nom: 'Caffenol-C fait maison', grain: 1.2, nett: 1.15, voile: .1, teinte: [1, .93, .82], maison: 'caffenol', d: 'Café soluble, cristaux de soude, vitamine C. Les polyphénols du café réduisent l’argent. Le négatif garde une teinte brune.' }
}
export const AGITATIONS = {
  ilford: { nom: '4 retournements par minute', f: 1, d: 'Le rythme Ilford : 4 retournements dans les 10 premières secondes de chaque minute. Assez pour renouveler le révélateur, pas assez pour faire des traînées.' },
  continue: { nom: 'Continue', f: 1.15, d: 'On retourne la cuve sans arrêt : le développement va plus vite (environ 15 %) et le contraste monte.' },
  stand: { nom: 'Développement à l’arrêt', f: .85, comp: .2, d: 'On n’agite qu’au début. Le révélateur s’épuise dans les zones denses : les hautes lumières se tassent, l’image est compensée. Risque de traînées.' },
  irreg: { nom: 'Irrégulière', f: .95, trainees: .5, d: 'Agitation oubliée par moments : le révélateur épuisé glisse le long du film et laisse des traînées.' }
}
// temps conseillé (minutes) selon le film, le révélateur, la sensibilité affichée et la température
export function tempsConseille(film, dev, ei, T = 20) {
  const F = FILMS[film], base = F.t[dev]; if (!base) return null
  const st = Math.round(Math.log2(ei / F.iso) * 2) / 2
  let t = base, exact = true
  if (st > 0) { const p = F.p[dev] || []; if (st === 1 && p[0]) t = p[0]; else if (st === 2 && p[1]) t = p[1]; else { t = base * 1.4 ** st; exact = false } }
  else if (st < 0) { t = base * .85 ** -st; exact = false }
  return { t: t * 1.1 ** (20 - T), exact: exact && T === 20, st }
}
export const fmt = m => { const s = Math.round(m * 60); return Math.floor(s / 60) + ' min ' + String(s % 60).padStart(2, '0') }

/* ---------- la scène : une photo → luminances ---------- */
export async function charge(src) { const im = new Image(); im.crossOrigin = 'anonymous'; im.src = src; await im.decode(); return im }
export function scene(im, max = 720) {
  const k = Math.min(1, max / Math.max(im.naturalWidth || im.width, im.naturalHeight || im.height)), w = Math.max(8, Math.round((im.naturalWidth || im.width) * k)), h = Math.max(8, Math.round((im.naturalHeight || im.height) * k))
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, w, h)
  const px = g.getImageData(0, 0, w, h).data, L = new Float32Array(w * h), R = new Float32Array(w * h), G = new Float32Array(w * h), B = new Float32Array(w * h)
  for (let i = 0, j = 0; j < L.length; i += 4, j++) { const r = LIN[px[i]], gg = LIN[px[i + 1]], b = LIN[px[i + 2]]; R[j] = r; G[j] = gg; B[j] = b; L[j] = Math.log10(Math.max(.2126 * r + .7152 * gg + .0722 * b, .0004)) }
  return { w, h, L, R, G, B }
}

/* ---------- le développement du film noir et blanc ---------- */
// p : { film, ei, dev, T, t (minutes), agit, arret, fix (s), clair (s), lavage, mouillant, voile (0..1), choc (°C d'écart entre bains), seed }
export function bilan(p) {
  const F = FILMS[p.film], R = REVELATEURS[p.dev], A = AGITATIONS[p.agit] || AGITATIONS.ilford
  const ref = tempsConseille(p.film, p.dev, F.iso, p.T).t
  const dd = Math.max(.15, (p.t * A.f) / ref)
  const stops = Math.log2(F.iso / p.ei)
  const ci = F.ci * dd ** .6
  const voile = .06 + Math.max(0, dd - 1) * .07 + (R.voile || 0) + Math.max(0, p.T - 24) * .012
  const comp = (R.comp || 0) + (A.comp || 0)
  const fixOk = p.fix >= (p.clair || 45) * 2 - 1, fixMin = p.fix >= (p.clair || 45)
  const out = { dd, ci, stops, voile, comp, fixOk, fixMin, problemes: [], ok: true }
  const P = (t, grave) => { out.problemes.push(t); if (grave) out.ok = false }
  if (p.voile > .02) P('La pellicule a vu la lumière avant d’être développée : les halogénures d’argent ont tous reçu de quoi former une image latente, le film est noir.', true)
  const eff = dd * 2 ** -Math.max(0, -stops) // ce qui compte pour les ombres : développement et exposition ensemble
  if (dd < .7) P('Sous-développé : le révélateur n’a pas eu le temps de réduire assez d’argent. Négatif pâle et gris, contraste faible.', dd < .5)
  else if (dd < .87) P('Un peu court : négatif légèrement doux. Ça se rattrape au tirage avec un grade plus dur.')
  else if (dd > 1.45) P('Surdéveloppé : les hautes lumières sont trop denses (bouchées), le grain grossit, le voile monte.', dd > 1.8)
  else if (dd > 1.15) P('Un peu long : négatif contrasté. Au tirage, prends un grade plus doux.')
  if (stops < -.4 && dd < 1.2) P('Film exposé à ' + p.ei + ' ISO sans développement poussé : les ombres sont vides. Un film poussé doit rester plus longtemps dans le révélateur.', stops < -1.4)
  if (eff < .25) out.ok = false
  if (!fixMin) P('Pas assez fixé : il reste des halogénures d’argent, le film est laiteux et rosé. À la lumière, il va noircir. Remets-le dans le fixateur, ça se rattrape.', true)
  else if (!fixOk) P('Fixage court : le film a l’air clair, mais il reste des complexes d’argent peu solubles. La règle : deux fois le temps de clarification.')
  if (p.choc >= 10) P('Choc thermique de ' + Math.round(p.choc) + ' °C entre deux bains : la gélatine gonfle puis se contracte, elle se plisse en réseau (réticulation).')
  if (A.trainees) P('Traînées : le révélateur épuisé a coulé le long du film depuis les perforations.')
  if (p.agit === 'stand') P('Développement à l’arrêt : hautes lumières compensées, quelques traînées possibles près des perforations.')
  if (p.lavage === 'aucun') P('Pas lavé : le thiosulfate resté dans la gélatine va jaunir et ronger l’image en quelques années.')
  if (!p.mouillant) P('Sans agent mouillant : l’eau sèche en gouttes et laisse des auréoles de calcaire sur le film.')
  if (!out.problemes.length) out.problemes.push('Négatif dense comme il faut : des détails dans les ombres, des hautes lumières qui ne sont pas bouchées. Un négatif qui se tire facilement sur un grade 2 ou 3.')
  return out
}
// densité du négatif, point par point
export function negatif(sc, p) {
  const F = FILMS[p.film], R = REVELATEURS[p.dev], b = bilan(p), r = rng(p.seed || 7), { w, h, L } = sc
  const D = new Float32Array(w * h), g = .035 * F.grain * R.grain * (.8 + .3 * b.dd) * Math.sqrt(w / 720 + .2)
  const shift = 1.95 + .301 * b.stops + .1 * Math.log2(b.dd), comp = b.comp
  // traînées et auréoles, réticulation
  const tr = (AGITATIONS[p.agit] || {}).trainees || (p.agit === 'stand' ? .25 : 0)
  const drops = []; if (!p.mouillant) for (let i = 0; i < 6 + r() * 6; i++) drops.push([r() * w, r() * h, (6 + r() * 22) * w / 720])
  const ret = p.choc >= 10
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const s = soft(L[i] + shift)
    let dn = b.ci * (comp ? s / (1 + comp * s) * (1 + comp * .4) : s)
    if (tr) { const band = Math.exp(-Math.min(y, h - y) / (h * .12)) * (Math.sin(x / w * 60) * .5 + .5); dn *= 1 + tr * .35 * band }
    let d = b.voile + dn + (r() - .5) * g * (.4 + Math.min(dn, 1.4))
    if (ret) d += (Math.sin(x * .9 + Math.sin(y * .7) * 3) * Math.sin(y * .8 + Math.sin(x * .6) * 3)) * .06 * Math.min(1, dn + .2)
    D[i] = d
  }
  for (const [cx, cy, rr] of drops) for (let y = Math.max(0, cy - rr | 0); y < Math.min(h, cy + rr + 1); y++) for (let x = Math.max(0, cx - rr | 0); x < Math.min(w, cx + rr + 1); x++) { const q = Math.hypot(x - cx, y - cy) / rr; if (q < 1 && q > .82) D[y * w + x] += .12 }
  if (p.voile > .02) for (let i = 0; i < D.length; i++) D[i] = D[i] * (1 - Math.min(1, p.voile)) + (b.voile + 2.6) * Math.min(1, p.voile)
  return { w, h, D, base: F.base, teinte: R.teinte || F.teinte, laiteux: !b.fixMin ? .55 : 0, b, couleur: false }
}
// statistiques utiles au tirage : densité des ombres et des hautes lumières (1er et 99e centiles)
export function plage(neg) { const a = Float32Array.from(neg.D).sort(), n = a.length; return { min: a[Math.floor(n * .01)], max: a[Math.floor(n * .99)], med: a[n >> 1] } }

/* ---------- afficher un négatif (vu sur la table lumineuse) ---------- */
export function peindreNegatif(neg, cv, lum = 1) {
  const { w, h } = neg; cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h), d = im.data
  if (neg.couleur) { const { DR, DG, DB } = neg; for (let i = 0, j = 0; j < DR.length; i += 4, j++) { d[i] = enc(10 ** -DR[j] * lum); d[i + 1] = enc(10 ** -DG[j] * lum); d[i + 2] = enc(10 ** -DB[j] * lum); d[i + 3] = 255 } }
  else { const [tr, tg, tb] = neg.teinte, la = neg.laiteux; for (let i = 0, j = 0; j < neg.D.length; i += 4, j++) { const T = 10 ** -(neg.D[j] + neg.base) * lum; d[i] = enc(T * tr + la * .3); d[i + 1] = enc(T * tg + la * .18); d[i + 2] = enc(T * tb + la * .2); d[i + 3] = 255 } }
  g.putImageData(im, 0, 0); return cv
}

/* ---------- le papier ---------- */
// grades Multigrade : plage d'exposition ISO R (log), de 00 à 5. Les filtres 4 à 5 demandent deux fois plus de lumière.
export const GRADES = [['00', 1.8], ['0', 1.6], ['1', 1.3], ['2', 1.1], ['3', .9], ['4', .7], ['5', .5]]
export const DIAPH = [2.8, 4, 5.6, 8, 11, 16, 22]
// p : { t (s), f (diaph), grade (index), masque (Float32Array, en IL, + = brûler), dev (s), papier: 'rc'|'fb', virage: { se, sepia }, flou (0..1) }
export function papierLog(p) { const fg = p.grade >= 5 ? -.301 : 0; return Math.log10(Math.max(p.t, .05)) + 2 * Math.log10(8 / p.f) + fg }
export function tirage(neg, p) {
  const { w, h } = neg, out = { w, h, Dp: new Float32Array(w * h), p }, R = GRADES[p.grade][1], hi = .62 + (neg.base - .2), lo = hi - R
  const L0 = papierLog(p), dev = 1 - Math.exp(-(p.dev ?? 60) / 16), Dmax = (p.papier === 'fb' ? 2.15 : 2.0) * (.25 + .75 * dev) + (p.virage?.se || 0) * .12, Dmin = .06
  let D = neg.D
  if (p.flou > .02) D = flouter(D, w, h, Math.round(p.flou * 6 * w / 720))
  const M = p.masque, la = neg.laiteux
  for (let i = 0; i < D.length; i++) {
    const e = L0 - (D[i] + neg.base) + (M ? M[i] * .301 : 0) + la * .3
    const u = (e - lo) / R, s = 1 / (1 + Math.exp(-(u - .5) * 5)), s0 = 1 / (1 + Math.exp(2.5)), s1 = 1 / (1 + Math.exp(-2.5))
    out.Dp[i] = Dmin + (Dmax - Dmin) * Math.max(0, (s - s0) / (s1 - s0)) * (e > lo - .6 ? 1 : 0)
  }
  return out
}
// le tirage vu en lumière blanche (ou sous la lampe inactinique)
export function peindreTirage(t, cv, { rouge = false, virage = {} } = {}) {
  const { w, h, Dp } = t; cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h), d = im.data
  const se = virage.se || 0, sep = virage.sepia || 0, blanc = [.92, .91, .88], fbw = t.p.papier === 'fb' ? [.93, .91, .86] : blanc
  for (let i = 0, j = 0; j < Dp.length; i += 4, j++) {
    const ref = 10 ** -Dp[j], k = Math.min(1, Dp[j] / 2)
    let r = ref * fbw[0], gg = ref * fbw[1], b = ref * fbw[2]
    if (se) { r *= 1 - se * .05 * k; gg *= 1 - se * .1 * k; b *= 1 + se * .04 * k }
    if (sep) { const s = sep * (1 - k * .5); r = r * (1 - s) + s * Math.min(1, ref * 1.02 + .04 * k); gg = gg * (1 - s) + s * ref * .82; b = b * (1 - s) + s * ref * .58 }
    if (rouge) { const v = (r + gg + b) / 3; d[i] = enc(v * .55); d[i + 1] = enc(v * .05); d[i + 2] = enc(v * .03) } else { d[i] = enc(r); d[i + 1] = enc(gg); d[i + 2] = enc(b) }
    d[i + 3] = 255
  }
  g.putImageData(im, 0, 0); return cv
}
// note du tirage : noirs, blancs, détails
export function noteTirage(t) {
  const a = Float32Array.from(t.Dp).sort(), n = a.length, noir = a[Math.floor(n * .995)], blanc = a[Math.floor(n * .005)], med = a[n >> 1]
  const m = []
  if (noir < 1.6) m.push('Pas de vrai noir : le tirage est gris. Plus de temps, ou un grade plus dur.')
  if (blanc > .35) m.push('Pas de vrai blanc : les hautes lumières sont grises. Moins de temps, ou un grade plus doux.')
  if (noir >= 1.85) { const bouche = a.filter(x => x > noir - .05).length / n; if (bouche > .22) m.push('Les ombres sont bouchées sur une grande surface : un peu moins de temps, ou un grade plus doux.') }
  if (blanc <= .09) { const brule = a.filter(x => x < .1).length / n; if (brule > .18) m.push('Les hautes lumières sont brûlées (blanc sans détail) : plus de temps, ou brûle-les localement.') }
  return { noir, blanc, med, ok: m.length === 0, m: m.length ? m : ['Un vrai noir, un vrai blanc, et des détails entre les deux. C’est un bon tirage.'] }
}
// la bande d'essai : 6 bandes, chacune un tiers de diaphragme de plus (ou des secondes ajoutées)
export function bandeEssai(neg, p, pas = 3, n = 6) {
  const { w, h } = neg, Dp = new Float32Array(w * h), ts = []
  for (let k = 0; k < n; k++) { const t = p.t + pas * k; ts.push(t); const sub = tirage(neg, { ...p, t }), x0 = Math.floor(k * w / n), x1 = Math.floor((k + 1) * w / n); for (let y = 0; y < h; y++) for (let x = x0; x < x1; x++) Dp[y * w + x] = sub.Dp[y * w + x] }
  return { w, h, Dp, p, ts }
}
function flouter(D, w, h, r) { if (r < 1) return D; const a = new Float32Array(D.length), o = new Float32Array(D.length)
  for (let y = 0; y < h; y++) { let s = 0; for (let x = -r; x <= r; x++) s += D[y * w + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { a[y * w + x] = s / (2 * r + 1); s += D[y * w + Math.min(w - 1, x + r + 1)] - D[y * w + Math.max(0, x - r)] } }
  for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += a[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { o[y * w + x] = s / (2 * r + 1); s += a[Math.min(h - 1, y + r + 1) * w + x] - a[Math.max(0, y - r) * w + x] } }
  return o }

/* ---------- la couleur : C-41 (négatif) et RA-4 (papier) ---------- */
// trois couches : chacune forme un colorant (cyan, magenta, jaune) à partir de la lumière rouge, verte, bleue
// les films couleur : saturation, chaleur, grain, contraste
export const FILMS_C = {
  ultramax: { nom: 'Kodak UltraMax 400', iso: 400, sat: 1.18, chaud: .05, grain: 1.25, ci: 1.02 },
  gold: { nom: 'Kodak Gold 200', iso: 200, sat: 1.12, chaud: .07, grain: .95, ci: 1 },
  portra: { nom: 'Kodak Portra 400', iso: 400, sat: .9, chaud: .02, grain: .7, ci: .92 },
  superia: { nom: 'Fujifilm 400', iso: 400, sat: 1.08, chaud: -.03, grain: 1.1, ci: 1 }
}
export const MASQUE = [.22, .58, .9] // le masque orange : densités de base R, V, B
export function negatifCouleur(sc, p) { // p : { T, t (min, 3.25 = 3 min 15), blanchiment (s), fix (s), seed, ei }
  const { w, h, R, G, B } = sc, r = rng(p.seed || 3), dT = p.T - 37.8, dd = Math.max(.2, p.t / 3.25 * 1.1 ** dT), FC = FILMS_C[p.film] || FILMS_C.ultramax
  const ci = [.55 * dd ** .55 * (1 + dT * .05) * FC.ci, .55 * dd ** .55 * (1 + dT * .02) * FC.ci, .55 * dd ** .55 * (1 - dT * .04) * FC.ci]
  const stops = Math.log2(400 / (p.ei || 400)), argent = p.blanchiment < 120 ? (1 - p.blanchiment / 120) * .7 : 0, laiteux = p.fix < 120 ? .4 : 0
  const out = { w, h, couleur: true, DR: new Float32Array(w * h), DG: new Float32Array(w * h), DB: new Float32Array(w * h), dd, dT, argent, laiteux }
  for (let i = 0; i < w * h; i++) { const n = (r() - .5) * .03 * FC.grain, l = [R[i], G[i], B[i]], dn = l.map((v, c) => ci[c] * soft(Math.log10(Math.max(v, .0004)) + 2.1 - .301 * stops)), mo = (dn[0] + dn[1] + dn[2]) / 3; for (let c = 0; c < 3; c++) dn[c] = mo + (dn[c] - mo) * FC.sat; dn[0] += FC.chaud; dn[2] -= FC.chaud * .5; const ag = argent * (dn[0] + dn[1] + dn[2]) / 3
    out.DR[i] = MASQUE[0] + .08 + dn[0] + ag + n; out.DG[i] = MASQUE[1] + .08 + dn[1] + ag + n; out.DB[i] = MASQUE[2] + .08 + dn[2] + ag + n }
  const pb = []
  if (Math.abs(dT) > .3) pb.push('Le C-41 tolère ±0,15 °C au révélateur. À ' + p.T.toFixed(1) + ' °C, les trois couches ne se développent plus au même rythme : une dominante apparaît qu’aucun filtre ne corrige partout (on parle de « croisement »).')
  if (dd < .8) pb.push('Sous-développé : négatif fin, couleurs ternes, ombres bouchées de vert ou de magenta.')
  if (dd > 1.25) pb.push('Surdéveloppé : contraste trop fort, grain, couleurs criardes.')
  if (argent) pb.push('Blanchiment trop court : l’argent métallique est resté à côté des colorants. Le négatif est sombre et les couleurs sont sales. Un bon blanchiment le rattrape.')
  if (laiteux) pb.push('Fixage trop court : il reste des halogénures, le négatif est voilé de crème.')
  if (!pb.length) pb.push('Négatif couleur réussi : masque orange régulier, trois couches équilibrées.')
  out.problemes = pb; out.ok = Math.abs(dT) <= .3 && dd >= .8 && dd <= 1.25 && !argent && !laiteux; return out
}
// RA-4 : filtration Y/M/C en unités CC (densité × 100), temps en secondes
export function tirageCouleur(neg, p) {
  const { w, h } = neg, out = { w, h, RGB: new Float32Array(w * h * 3), p }, R = .95, L0 = Math.log10(Math.max(p.t, .1)) + 2 * Math.log10(8 / p.f), F = [p.c / 100, p.m / 100, p.y / 100], hi = [.55, .91, 1.25]
  for (let i = 0; i < w * h; i++) { const dn = [neg.DR[i], neg.DG[i], neg.DB[i]]
    for (let c = 0; c < 3; c++) { const e = L0 - dn[c] - F[c], u = (e - (hi[c] - R)) / R, s = 1 / (1 + Math.exp(-(u - .5) * 6)), Dc = .08 + 2.2 * s; out.RGB[i * 3 + c] = 10 ** -Dc } }
  return out
}
export function peindreCouleur(t, cv) { const { w, h, RGB } = t; cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h), d = im.data
  for (let i = 0, j = 0; i < d.length; i += 4, j += 3) { d[i] = enc(RGB[j] * .93); d[i + 1] = enc(RGB[j + 1] * .93); d[i + 2] = enc(RGB[j + 2] * .93); d[i + 3] = 255 } g.putImageData(im, 0, 0); return cv }
// dominante moyenne du tirage couleur, pour guider la filtration
export function dominante(t) { let s = [0, 0, 0]; const n = t.w * t.h; for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) s[c] += Math.log10(Math.max(t.RGB[i * 3 + c], .002)); s = s.map(v => v / n); const m = (s[0] + s[1] + s[2]) / 3; return s.map(v => Math.round((m - v) * 100)) } // densité en trop par canal (R,V,B), en CC

/* ---------- le cyanotype ---------- */
// négatif numérique : on inverse la photo et on applique une courbe pour un procédé à longue échelle
export function negatifNumerique(sc, cv) { const { w, h, L } = sc; cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h), d = im.data
  for (let i = 0, j = 0; j < L.length; i += 4, j++) { const v = Math.min(1, Math.max(0, (L[j] + 2.2) / 2.2)), dens = .1 + 1.75 * v ** .8, t = enc(10 ** -dens); d[i] = d[i + 1] = d[i + 2] = t; d[i + 3] = 255 } g.putImageData(im, 0, 0); return cv }
// p : { uv (W/m² équivalent : 1 = soleil d'été), min (minutes), lavage (min), h2o2 (bool), the (0..1), carbonate (0..1) }
export function cyanotype(sc, p) { const { w, h, L } = sc, out = { w, h, RGB: new Float32Array(w * h * 3) }, e0 = Math.log10(Math.max(.05, p.uv * p.min)) // exposition reçue sous le négatif
  const ox = p.h2o2 ? 1 : .8, lav = Math.min(1, p.lavage / 5), jaune = 1 - lav
  for (let i = 0; i < w * h; i++) { const v = Math.min(1, Math.max(0, (L[i] + 2.2) / 2.2)), dneg = .1 + 1.75 * v ** .8, e = e0 - dneg, u = (e - (Math.log10(12) - 1.9)) / 1.9, s = Math.max(0, Math.min(1, 1 / (1 + Math.exp(-(u - .5) * 5))))
    let r = 1 - s * .93 * ox, g = 1 - s * .74 * ox, b = 1 - s * .42 * ox
    r = r * .95; g = g * .94; b = b * .9
    if (jaune) { r = r * (1 - jaune * .1) + jaune * .08 * (1 - s); g = g * (1 - jaune * .05) + jaune * .06 * (1 - s); b *= 1 - jaune * .35 * (1 - s) }
    if (p.carbonate) { const k = p.carbonate; r = r * (1 - k) + k * (1 - s * .55); g = g * (1 - k) + k * (1 - s * .5); b = b * (1 - k) + k * (1 - s * .35) }
    if (p.the) { const k = p.the; r = r * (1 - k * .15); g = g * (1 - k * .3); b = b * (1 - k * .55) }
    out.RGB[i * 3] = r; out.RGB[i * 3 + 1] = g; out.RGB[i * 3 + 2] = b }
  const m = []; if (p.uv * p.min < 6) m.push('Sous-exposé : le bleu reste pâle et part en grande partie au lavage.'); else if (p.uv * p.min > 30) m.push('Surexposé : les hautes lumières bleuissent aussi, l’image s’empâte.'); if (jaune > .3) m.push('Lavage trop court : le citrate ferrique non exposé reste dans le papier et jaunit les blancs.'); if (!m.length) m.push('Un bleu de Prusse profond et des blancs propres.')
  out.m = m; return out }

/* ---------- la planche-contact ---------- */
// les 36 négatifs posés sur le papier sous une vitre : on voit les bandes de film, les numéros, les perforations
export function planche(negs, p, opts = {}) {
  const cols = 6, cw = 180, ch = 120, rx = 8, ry = 22, W = cols * (cw + rx) + 40, rowsN = Math.ceil(negs.length / cols), H = rowsN * (ch + ry * 2) + 60
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d')
  g.fillStyle = '#eceae4'; g.fillRect(0, 0, W, H)
  const tmp = document.createElement('canvas')
  negs.forEach((n, k) => { const cx = 20 + (k % cols) * (cw + rx), cy = 30 + Math.floor(k / cols) * (ch + ry * 2)
    if (k % cols === 0) { // la bande : le support du film laisse passer la lumière, le papier noircit autour de l'image
      const band = { w: 1, h: 1, D: new Float32Array([n ? n.b?.voile ?? .1 : .1]), base: n?.base ?? .2, laiteux: 0 }, t = tirage(band, p), v = 10 ** -t.Dp[0]
      g.fillStyle = `rgb(${enc(v * .92) | 0},${enc(v * .91) | 0},${enc(v * .88) | 0})`; g.fillRect(14, cy - ry + 4, W - 28, ch + ry * 2 - 8)
      g.fillStyle = `rgba(236,234,228,${Math.min(.9, 1 - v)})`; for (let x = 20; x < W - 20; x += 14) { g.fillRect(x, cy - ry + 8, 7, 9); g.fillRect(x, cy + ch + ry - 17, 7, 9) } }
    if (!n) return
    const t = tirage(n, p); peindreTirage(t, tmp, opts); const s = Math.min(cw / n.w, ch / n.h), dw = n.w * s, dh = n.h * s; g.drawImage(tmp, cx + (cw - dw) / 2, cy + (ch - dh) / 2, dw, dh)
    g.fillStyle = 'rgba(236,234,228,.85)'; g.font = '700 10px "IBM Plex Mono", monospace'; g.fillText(String(k + 1) + (k % 2 ? '' : 'A'), cx + 4, cy + ch + 12); if (k % cols === 2) g.fillText((opts.marque || 'HP5 PLUS').toUpperCase(), cx + 40, cy - 6)
  })
  g.fillStyle = '#5a5248'; g.font = '700 11px "IBM Plex Mono", monospace'; g.fillText(opts.titre || '', 20, H - 18)
  return cv
}
