// LA CHAMBRE NOIRE · le coin du GR II et les nouveaux postes du labo
// Le GR II (tes photos, l'atelier, le simulateur, le manuel), les défis, le mur des photographes,
// la cellule, la lampe inactinique (test du voile) et l'évier (lavage).
import { compress } from './photos-lib.js?v=8'

let C = null // le contexte donné par la chambre noire : pan, B, BA, seg, segs, range, esc, toast, col, store, me, NAME, notify, bip, declic, TIMERS, LAB
export function init(c) { C = c; style() }

function style() {
  if (document.getElementById('gr-css')) return
  const s = document.createElement('style'); s.id = 'gr-css'
  s.textContent = `
.grl{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:6px;margin:8px 0}
.grl button{position:relative;border:0;padding:0;border-radius:6px;overflow:hidden;background:#000;aspect-ratio:3/2}
.grl button img{width:100%;height:100%;object-fit:cover;display:block}
.grl button i{position:absolute;left:4px;bottom:4px;font:700 8px 'IBM Plex Mono';font-style:normal;background:rgba(0,0,0,.65);color:#ffd8d0;padding:2px 4px;border-radius:4px}
.ex{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:6px;margin:8px 0}
.ex div{background:#1d0f0d;border:1px solid #3a1a1a;border-radius:10px;padding:8px}
.ex div span{display:block;color:var(--r2);font-size:9px}
.ex div b{display:block;color:#fff;font:700 15px 'IBM Plex Mono';letter-spacing:0;margin-top:2px}
.note{background:#1d0f0d;border-left:3px solid var(--gold);border-radius:6px;padding:9px 11px;margin:8px 0;text-transform:none;letter-spacing:0;font:400 13px/1.5 Archivo;color:#f3e6e2}
.note.ok{border-left-color:#7dff9a}.note.ko{border-left-color:#ff4a3a}
.note b{color:#fff}
.hist{display:block;width:100%;height:90px;background:#0c0606;border-radius:6px}
.wrap-cv{position:relative;touch-action:none}
.wrap-cv canvas{touch-action:none}
.dof{position:relative;height:46px;background:#1d0f0d;border-radius:8px;margin:8px 0;overflow:hidden}
.dof i{position:absolute;top:0;bottom:0;background:rgba(125,255,154,.28);border-left:2px solid #7dff9a;border-right:2px solid #7dff9a}
.dof u{position:absolute;top:0;bottom:0;width:2px;background:var(--gold)}
.dof s{position:absolute;bottom:2px;font:700 8px 'IBM Plex Mono';color:#ffd8d0;text-decoration:none;transform:translateX(-50%)}
.mis{display:grid;gap:6px;margin:8px 0}
.mis button{display:flex;justify-content:space-between;gap:8px;align-items:center;border:1px solid #3a1a1a;background:#1d0f0d;border-radius:12px;padding:12px;color:#fff;text-align:left;font-weight:700;font-size:12px}
.mis button span{display:block;color:var(--r2);font-size:9px;font-weight:500;margin-top:3px;text-transform:none;letter-spacing:0;font-family:Archivo}
.mis button em{font-style:normal;flex:none;font-size:16px}
.meter{display:flex;justify-content:space-between;align-items:center;font:700 11px 'IBM Plex Mono';color:#ffd8d0;margin:6px 0;letter-spacing:0}
.meter i{flex:1;margin:0 8px;height:8px;border-radius:4px;background:linear-gradient(90deg,#2a3aff,#1d0f0d 40%,#1d0f0d 60%,#ff4a3a);position:relative}
.meter i b{position:absolute;top:-4px;width:4px;height:16px;background:#fff;border-radius:2px;transform:translateX(-50%)}
.maitre{border-bottom:1px solid #2a1212;padding:12px 0}
.maitre h3{margin:0;font:900 17px/1.1 Archivo;color:#fff;text-transform:none;letter-spacing:-.01em}
.maitre .k{color:var(--r2);font-size:9px;margin:3px 0 6px}
.strip2{display:flex;gap:4px;margin:8px 0}.strip2 div{flex:1;height:70px;border-radius:4px;position:relative}
.strip2 div span{position:absolute;left:0;right:0;bottom:-16px;text-align:center;font:700 9px 'IBM Plex Mono';color:#ffd8d0}
.strip2 div i{position:absolute;left:50%;top:50%;width:26px;height:26px;margin:-13px;border-radius:50%}
.inv{font:700 clamp(54px,16vw,90px)/1 'IBM Plex Mono';color:#fff;text-align:center;letter-spacing:0;margin:8px 0}
`
  document.head.appendChild(s)
}

const esc = t => C.esc(t)
const B = s => C.B(s), BA = s => C.BA(s)
const sleep = ms => new Promise(r => setTimeout(r, ms))
const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
const lin = v => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4 }
const LIN = new Float32Array(256).map((_, i) => lin(i))
const enc = v => { v = v <= 0 ? 0 : v >= 1 ? 1 : v; return 255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055) }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v
const log2 = Math.log2

/* ================= l'optique du GR II ================= */
// objectif 18,3 mm f/2.8 (28 mm en équivalent 24×36), capteur APS-C 23,7 × 15,6 mm
export const GR = { f: 18.3, coc: .02, cw: 23.7, ch: 15.6, snaps: [1, 1.5, 2, 2.5, 5, Infinity], diaph: [2.8, 3.2, 3.5, 4, 4.5, 5, 5.6, 6.3, 7.1, 8, 9, 10, 11, 13, 14, 16],
  vitesses: [1 / 4000, 1 / 3200, 1 / 2500, 1 / 2000, 1 / 1600, 1 / 1250, 1 / 1000, 1 / 800, 1 / 640, 1 / 500, 1 / 400, 1 / 320, 1 / 250, 1 / 200, 1 / 160, 1 / 125, 1 / 100, 1 / 80, 1 / 60, 1 / 50, 1 / 40, 1 / 30, 1 / 25, 1 / 20, 1 / 15, 1 / 13, 1 / 10, 1 / 8, 1 / 6, 1 / 5, 1 / 4, .3, .4, .5, .6, .8, 1, 1.3, 1.6, 2, 2.5, 3.2, 4, 5, 6, 8, 10, 13, 15, 20, 25, 30],
  isos: [100, 125, 160, 200, 250, 320, 400, 500, 640, 800, 1000, 1250, 1600, 2000, 2500, 3200, 4000, 5000, 6400, 8000, 10000, 12800, 16000, 20000, 25600] }
// hyperfocale et profondeur de champ (mètres). c : cercle de confusion (mm)
export const hyper = (N, f = GR.f, c = GR.coc) => (f * f / (N * c) + f) / 1000
export function pdc(N, s, f = GR.f, c = GR.coc) {
  const H = hyper(N, f, c)
  if (s === Infinity) return { H, pres: H, loin: Infinity }
  const pres = H * s / (H + s), loin = s >= H ? Infinity : H * s / (H - s)
  return { H, pres, loin }
}
const m = v => v === Infinity ? '∞' : v < 1 ? Math.round(v * 100) + ' cm' : (Math.round(v * 10) / 10).toString().replace('.', ',') + ' m'
export const vit = t => t >= .3 ? (Math.round(t * 10) / 10).toString().replace('.', ',') + ' s' : '1/' + Math.round(1 / t)
const nearest = (arr, v, f = x => x) => arr.reduce((a, b) => Math.abs(f(b) - f(v)) < Math.abs(f(a) - f(v)) ? b : a)
const ev100 = (N, t, iso) => log2(N * N / t) - log2(iso / 100)

/* ================= lire l'EXIF (JPEG et DNG) ================= */
function tiff(dv, t, out) {
  const le = dv.getUint16(t) === 0x4949, u16 = p => dv.getUint16(p, le), u32 = p => dv.getUint32(p, le), s32 = p => dv.getInt32(p, le)
  const size = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 7: 1, 9: 4, 10: 8, 11: 4, 12: 8 }
  const ifd = p => { const o = {}; if (p + 2 > dv.byteLength) return o; const n = u16(p); for (let i = 0; i < n; i++) { const e = p + 2 + i * 12; if (e + 12 > dv.byteLength) break; o[u16(e)] = { type: u16(e + 2), count: u32(e + 4), at: e + 8 } } return o }
  const at = en => en.count * (size[en.type] || 1) > 4 ? t + u32(en.at) : en.at
  const num = en => { if (!en) return null; const p = at(en); if (en.type === 3) return u16(p); if (en.type === 4) return u32(p); if (en.type === 5) return u32(p) / (u32(p + 4) || 1); if (en.type === 10) return s32(p) / (s32(p + 4) || 1); if (en.type === 9) return s32(p); if (en.type === 11) return dv.getFloat32(p, le); if (en.type === 12) return dv.getFloat64(p, le); return null }
  const str = en => { if (!en) return ''; const p = at(en); let s = ''; for (let i = 0; i < en.count - 1 && p + i < dv.byteLength; i++) { const c = dv.getUint8(p + i); if (c) s += String.fromCharCode(c) } return s.trim() }
  const I0 = ifd(t + u32(t + 4))
  out.make = str(I0[0x010F]); out.model = str(I0[0x0110]); out.soft = str(I0[0x0131])
  const E = I0[0x8769] ? ifd(t + u32(I0[0x8769].at)) : {}
  out.t = num(E[0x829A]); out.N = num(E[0x829D]); out.iso = num(E[0x8827]) || num(E[0x8833])
  out.fl = num(E[0xA20A]) || num(E[0x920A]); out.fl35 = num(E[0xA405]); out.comp = num(E[0x9204]); out.prog = num(E[0x8822]); out.mesure = num(E[0x9207]); out.flash = num(E[0x9209]); out.bb = num(E[0xA403])
  if (!out.fl) out.fl = num(E[0x920A])
  const d = str(E[0x9003]).match(/(\d{4}):(\d\d):(\d\d)[ T](\d\d):(\d\d)/); if (d) out.date = `${d[3]}/${d[2]}/${d[1]} ${d[4]}:${d[5]}`
  return out
}
export function exif(buf) {
  const dv = new DataView(buf), out = {}
  try {
    const a = dv.getUint16(0)
    if (a === 0x4949 || a === 0x4D4D) return tiff(dv, 0, out) // DNG / TIFF
    if (a !== 0xFFD8) return out
    let o = 2
    while (o < Math.min(dv.byteLength, 512 * 1024) - 4) { const mk = dv.getUint16(o), len = dv.getUint16(o + 2); if (mk === 0xFFE1 && dv.getUint32(o + 4) === 0x45786966) return tiff(dv, o + 10, out); if ((mk & 0xFF00) !== 0xFF00) break; o += 2 + len }
  } catch (e) { }
  return out
}
// dans un DNG, l'aperçu JPEG le plus grand
async function apercuDNG(buf) {
  const u = new Uint8Array(buf), starts = [], ends = []
  for (let i = 0; i < u.length - 3; i++) { if (u[i] === 0xFF && u[i + 1] === 0xD8 && u[i + 2] === 0xFF) starts.push(i); else if (u[i] === 0xFF && u[i + 1] === 0xD9) ends.push(i + 2) }
  const seg = starts.map((s, k) => { const lim = starts[k + 1] || u.length; let e = 0; for (const x of ends) if (x > s && x <= lim) e = x; return [s, e] }).filter(([s, e]) => e > s).sort((x, y) => (y[1] - y[0]) - (x[1] - x[0]))
  for (const [s, e] of seg.slice(0, 4)) { const b = new Blob([u.slice(s, e)], { type: 'image/jpeg' }); try { const bm = await createImageBitmap(b); if (bm.width >= 640) { bm.close && bm.close(); return b } } catch (er) { } }
  return null
}

/* ================= tes photos : import, stockage ================= */
let PHOTOS = [], PROG = null
export function setPhotos(a) { PHOTOS = a.filter(p => p && !p.hidden).sort((x, y) => y.at - x.at) }
const IMG = {}
async function imgDe(id) { if (IMG[id]) return IMG[id]; try { const d = await C.col('chambre_gr_img').doc(id).get(); return IMG[id] = (d && d.img) || '' } catch (e) { return '' } }
async function importer(files, defi) {
  let n = 0
  for (const f of files) {
    C.toast(`Lecture de ${f.name}…`, 20000)
    const buf = await f.arrayBuffer(), ex = exif(buf)
    let blob = f
    if (/\.dng$/i.test(f.name) || (!/^image\/(jpe?g|png|heic|heif|webp)/.test(f.type) && new DataView(buf).getUint16(0) !== 0xFFD8)) { blob = await apercuDNG(buf); if (!blob) { C.toast('Je n’arrive pas à lire ce fichier. Envoie le JPEG.'); continue } }
    let c; try { c = await compress(new File([blob], 'p.jpg', { type: blob.type || 'image/jpeg' })) } catch (e) { C.toast('Ce format ne s’ouvre pas ici. Envoie le JPEG.'); continue }
    const id = rid(), meta = { by: C.me, at: Date.now(), nom: f.name, th: c.th, w: c.w, h: c.h, ex, ...(defi ? { defi } : {}) }
    IMG[id] = c.img
    if (C.store.db) { try { await C.col('chambre_gr_img').doc(id).set({ img: c.img }); await C.col('chambre_gr').doc(id).set(meta) } catch (e) { C.toast('L’envoi a échoué, réessaie.'); continue } }
    else PHOTOS.unshift({ id, ...meta })
    n++
  }
  C.toast(n ? (n > 1 ? `${n} photos rangées dans le labo.` : 'La photo est rangée dans le labo.') : 'Rien n’a été ajouté.')
  return n
}

/* ================= la lecture d'une photo ================= */
function lecture(ex, st) {
  const out = [], { t, N, iso } = ex
  const gr2 = /GR II/i.test(ex.model || '')
  if (t && N && iso) {
    const ev = ev100(N, t, iso), lum = ev >= 14 ? 'plein soleil' : ev >= 12 ? 'ciel couvert ou ombre en plein jour' : ev >= 9.5 ? 'fin de journée, intérieur très lumineux' : ev >= 7 ? 'intérieur, rue éclairée au crépuscule' : ev >= 4 ? 'rue la nuit, néons, vitrines' : ev >= 1 ? 'nuit sombre, éclairage faible' : 'quasi-noir, ciel étoilé'
    out.push(['', `La lumière de la scène vaut environ <b>IL ${ev.toFixed(1).replace('.', ',')}</b> (indice de lumination ramené à ISO 100) : ${lum}. Tu l’as captée avec ${vit(t)}, f/${N}, ISO ${iso}.`])
    if (t > 1 / 30) out.push(['ko', `<b>${vit(t)}, c’est lent à main levée.</b> Le GR II n’a pas de stabilisation. À 28 mm, la règle est 1/30 s au minimum, et 1/60 s pour garder toute la netteté des 16 Mpx. Si c’était voulu (flou de mouvement), cale l’appareil contre un mur ou bloque ta respiration en déclenchant.`])
    else if (t > 1 / 125) out.push(['', `${vit(t)} : assez rapide pour une scène calme, mais un passant qui marche bougera un peu. Pour figer quelqu’un qui marche, vise 1/250 s, et 1/500 s pour un vélo.`])
    if (iso >= 6400) out.push(['ko', `<b>ISO ${iso}</b> : le capteur du GR II montre beaucoup de bruit à ce niveau, et les fins détails disparaissent. Tu pouvais peut-être ouvrir à f/2.8 ou ralentir pour descendre à 3200.`])
    else if (iso >= 3200) out.push(['', `ISO ${iso} : le bruit est visible mais il ressemble à du grain. En noir et blanc il passe très bien.`])
    if (N) { const P = pdc(N, 2.5), H = hyper(N); out.push(['', `À f/${N}, l’hyperfocale du GR II est à <b>${m(H)}</b> : si tu fais la mise au point là, tout est net de ${m(H / 2)} à l’infini. En snap à 2,5 m, la zone nette va de ${m(P.pres)} à ${m(P.loin)}.`]) }
  } else out.push(['', 'Cette photo n’a pas gardé ses réglages (vitesse, diaphragme, ISO). Les photos envoyées par certaines applis les effacent. Avec l’appli Ricoh « Image Sync », elles restent.'])
  if (ex.comp) out.push(['', `Correction d’exposition : ${ex.comp > 0 ? '+' : ''}${(Math.round(ex.comp * 10) / 10).toString().replace('.', ',')} IL.`])
  if (st) {
    if (st.hauts > 2) out.push(['ko', `<b>${st.hauts.toFixed(1).replace('.', ',')} % de l’image est brûlée</b> (blanc pur, plus aucune information). ${gr2 ? 'Sur le GR II, en JPEG ces zones sont perdues. En DNG tu peux récupérer environ un diaphragme.' : ''} La prochaine fois, une correction de −0,7 ou −1 sur cette scène.`])
    if (st.bas > 8) out.push(['', `${st.bas.toFixed(0)} % de l’image est dans le noir complet. C’est souvent voulu (les ombres franches font la force d’une image), mais rien n’y sera récupérable.`])
    out.push(['', `La médiane de l’image tombe en <b>zone ${['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][st.zone]}</b>${st.zone < 4 ? ' : une image basse, sombre, dans les tons graves' : st.zone > 6 ? ' : une image haute, claire' : ' : une image équilibrée autour du gris moyen'}. Active « les zones » pour voir où tombe chaque partie.`])
  }
  return out
}
function stats(cv) {
  const g = cv.getContext('2d', { willReadFrequently: true }), d = g.getImageData(0, 0, cv.width, cv.height).data, n = d.length / 4
  const H = [new Uint32Array(256), new Uint32Array(256), new Uint32Array(256), new Uint32Array(256)]; let hi = 0, lo = 0
  for (let i = 0; i < d.length; i += 4) { const r = d[i], gg = d[i + 1], b = d[i + 2], y = Math.round(.2126 * r + .7152 * gg + .0722 * b); H[0][r]++; H[1][gg]++; H[2][b]++; H[3][y]++; if (r >= 253 && gg >= 253 && b >= 253) hi++; if (y <= 3) lo++ }
  let acc = 0, med = 0; for (let v = 0; v < 256; v++) { acc += H[3][v]; if (acc >= n / 2) { med = v; break } }
  const L = LIN[med], zone = clamp(Math.round(log2(Math.max(L, 1e-4) / .18) + 5), 0, 10)
  return { H, hauts: hi / n * 100, bas: lo / n * 100, zone }
}
function histo(cv, st) {
  const w = cv.width = cv.clientWidth * 2 || 600, h = cv.height = 180, g = cv.getContext('2d'); g.clearRect(0, 0, w, h)
  const mx = Math.max(...st.H[3].slice(2, 254)) || 1
  ;[[0, 'rgba(255,70,60,.5)'], [1, 'rgba(90,255,120,.45)'], [2, 'rgba(80,140,255,.5)'], [3, 'rgba(255,255,255,.75)']].forEach(([c, col]) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, h); for (let v = 0; v < 256; v++) g.lineTo(v / 255 * w, h - Math.min(1, st.H[c][v] / mx) * (h - 6)); g.lineTo(w, h); g.fill() })
  g.fillStyle = 'rgba(255,200,120,.6)'; g.font = '700 18px monospace'
  for (let z = 0; z <= 10; z++) { const v = enc(.18 * 2 ** (z - 5)) / 255 * w; g.fillRect(v, 0, 1, h); if (z % 2 === 0) g.fillText(['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X'][z], v + 3, 18) }
}
const ZCOL = ['#000', '#2a0a5a', '#3a28a0', '#1f62c8', '#1aa6b0', '#7a7a7a', '#8ec63f', '#f3d23a', '#f39a2a', '#e8452a', '#fff']
function zones(src, cv) {
  cv.width = src.width; cv.height = src.height; const g = cv.getContext('2d'); g.drawImage(src, 0, 0)
  const im = g.getImageData(0, 0, cv.width, cv.height), d = im.data, rgb = ZCOL.map(h => [1, 3, 5].map(i => parseInt(h.length === 4 ? h[Math.ceil(i / 2)] + h[Math.ceil(i / 2)] : h.slice(i, i + 2), 16)))
  for (let i = 0; i < d.length; i += 4) { const L = .2126 * LIN[d[i]] + .7152 * LIN[d[i + 1]] + .0722 * LIN[d[i + 2]], z = clamp(Math.round(log2(Math.max(L, 1e-4) / .18) + 5), 0, 10), c = rgb[z]; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2] }
  g.putImageData(im, 0, 0)
}

/* ================= l'atelier : développer sa photo ================= */
const FILTRES = { aucun: [.2126, .7152, .0722], jaune: [.42, .5, .08], orange: [.6, .36, .04], rouge: [.82, .18, 0], vert: [.18, .74, .08], bleu: [.06, .3, .64] }
const FILTRE_TXT = { aucun: 'Sans filtre : chaque couleur devient le gris de sa luminosité.', jaune: 'Le jaune assombrit un peu le bleu : le ciel se détache des nuages. Le filtre classique du paysage.', orange: 'L’orange assombrit nettement le ciel et éclaircit les peaux. Le filtre du portrait de rue.', rouge: 'Le rouge rend le ciel presque noir, les nuages éclatent, les feuillages s’assombrissent. Très dramatique.', vert: 'Le vert éclaircit les feuillages et assombrit les peaux et le rouge.', bleu: 'Le bleu éclaircit le ciel (il devient blanc) et assombrit les peaux. Rarement utilisé, sauf pour la brume.' }
const EFFETS = {
  nature: { nom: 'Naturel', p: {} },
  positive: { nom: 'Positive Film', p: { sat: 1.35, con: .25, tempo: .05, croise: .25 }, d: 'L’effet « Positive Film » du GR : couleurs denses et un contraste de diapositive. Les ombres tirent vers le cyan, les hautes lumières vers le chaud.' },
  bleach: { nom: 'Bleach Bypass', p: { sat: .45, con: .45, ombres: -.05 }, d: 'Le « sans blanchiment » : au labo cinéma, on saute le bain qui retire l’argent du film couleur. L’argent reste par-dessus les couleurs : couleurs lavées, contraste dur.' },
  hcnb: { nom: 'Hi-Contrast B&W', p: { mono: 1, filtre: 'rouge', con: .7, grain: .55, vig: .45 }, d: 'Le « noir et blanc contrasté » du GR : noirs bouchés, blancs crus, grain. C’est le rendu qu’on associe à Daido Moriyama.' },
  nb: { nom: 'Noir et blanc', p: { mono: 1, filtre: 'jaune', con: .15, grain: .15 } },
  croise: { nom: 'Cross Process', p: { croise: 1, con: .3, sat: 1.15 }, d: 'Le traitement croisé : une diapositive développée dans la chimie des négatifs (C-41). Couleurs fausses, jaunes et verts saturés.' },
  retro: { nom: 'Retro', p: { tempo: .18, sat: .7, noirs: .1, con: -.05, grain: .2, vig: .3 }, d: 'Couleurs fanées, noirs levés, chaud : comme un vieux tirage.' }
}
const DEF = { exp: 0, con: 0, ombres: 0, hautes: 0, sat: 1, tempo: 0, mono: 0, filtre: 'aucun', grain: 0, vig: 0, noirs: 0, croise: 0 }
function developper(src, P, masque, out, seed = 7) {
  const w = src.width, h = src.height; out.width = w; out.height = h
  const g = out.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0, w, h)
  const im = g.getImageData(0, 0, w, h), d = im.data, F = FILTRES[P.filtre] || FILTRES.aucun
  const kE = 2 ** P.exp, wr = 1 + P.tempo * .5, wb = 1 - P.tempo * .5, cx = w / 2, cy = h / 2, rmax = Math.hypot(cx, cy)
  let s = seed
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }
  const curve = v => { // v : 0..1 en espace affiché
    v = v + P.ombres * (1 - v) * (1 - v) * v * 2.2 - P.hautes * v * v * (1 - v) * 2.2
    const k = P.con * 6; if (k) { const sg = x => 1 / (1 + Math.exp(-k * (x - .5))); v = (sg(v) - sg(0)) / (sg(1) - sg(0)) }
    return P.noirs + v * (1 - P.noirs)
  }
  const LUT = new Float32Array(1024).map((_, i) => curve(i / 1023))
  const cr = x => x + P.croise * (.12 * Math.sin(Math.PI * x) * (x < .5 ? 1 : .4))
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
    const mk = masque ? 2 ** masque[y * w + x] : 1
    let r = LIN[d[i]] * kE * mk * wr, gg = LIN[d[i + 1]] * kE * mk, b = LIN[d[i + 2]] * kE * mk * wb
    if (P.mono) { const Y = F[0] * r + F[1] * gg + F[2] * b; r = gg = b = Y }
    else if (P.sat !== 1) { const Y = .2126 * r + .7152 * gg + .0722 * b; r = Y + (r - Y) * P.sat; gg = Y + (gg - Y) * P.sat; b = Y + (b - Y) * P.sat }
    let R = enc(r) / 255, G = enc(gg) / 255, Bb = enc(b) / 255
    if (P.croise) { R = cr(R) + P.croise * .03; G = cr(G) + P.croise * .05; Bb = Bb * (1 - P.croise * .22) + P.croise * .08 }
    R = LUT[clamp(Math.round(R * 1023), 0, 1023)]; G = LUT[clamp(Math.round(G * 1023), 0, 1023)]; Bb = LUT[clamp(Math.round(Bb * 1023), 0, 1023)]
    if (P.vig) { const dd = Math.hypot(x - cx, y - cy) / rmax, k = 1 - P.vig * dd * dd * 1.2; R *= k; G *= k; Bb *= k }
    if (P.grain) { const n = (rnd() + rnd() + rnd() - 1.5) * P.grain * .16 * (1 - Math.abs((R + G + Bb) / 3 - .5)); R += n; G += n; Bb += n }
    d[i] = clamp(R * 255, 0, 255); d[i + 1] = clamp(G * 255, 0, 255); d[i + 2] = clamp(Bb * 255, 0, 255)
  }
  g.putImageData(im, 0, 0)
}
async function imageDe(src, max) { const im = new Image(); im.src = src; await im.decode(); const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c }
function telecharger(cv, nom, type = 'image/jpeg') { const a = document.createElement('a'); a.download = nom; a.href = cv.toDataURL(type, .92); document.body.appendChild(a); a.click(); a.remove() }

/* ================= LE GR II : le poste ================= */
let ONGLET = 'photos'
export function gr(onglet) {
  if (onglet) ONGLET = onglet
  const T = [['photos', 'TES PHOTOS'], ['simu', 'LE SIMULATEUR'], ['manuel', 'LE MANUEL'], ['pdc', 'NETTETÉ']]
  C.pan('gr', 'Le GR II', 'GR · リコー · 18,3 MM F/2.8', `<div class="tabs">${T.map(([k, n]) => `<button type="button" data-o="${k}" class="${k === ONGLET ? 'on' : ''}">${n}</button>`).join('')}</div><div id="go"></div>`)
  BA('[data-o]').forEach(b => b.onclick = () => gr(b.dataset.o))
  ;({ photos: ongletPhotos, simu: () => simulateur(), manuel: manuel, pdc: tableNettete })[ONGLET]()
}
function ongletPhotos() {
  const el = B('#go'), miens = PHOTOS
  el.innerHTML = `<p class="d">Tes photos du GR II, en JPEG ou en DNG. Je lis leurs réglages, je te dis ce que la lumière valait, et tu peux les développer ici (noir et blanc avec filtres, effets du GR, masquage).</p>
<label class="big" style="text-align:center;cursor:pointer">+ AJOUTER DES PHOTOS DU GR<input type="file" id="gf" accept="image/*,.dng,.DNG" multiple hidden></label>
<p class="d" style="font-size:12px">Pour les avoir sur ton téléphone : l’appli Ricoh « Image Sync » en Wi-Fi, ou la carte SD dans un lecteur. Le DNG pèse lourd, je prends l’aperçu qu’il contient.</p>
${miens.length ? `<div class="lab">DANS LE LABO · ${miens.length}</div><div class="grl">${miens.map(p => `<button type="button" data-p="${p.id}"><img src="${p.th}" alt=""><i>${p.by === 'lina' ? 'LINA' : ''}${p.defi ? ' DÉFI' : ''}${p.ex && p.ex.N ? ' f/' + p.ex.N : ''}</i></button>`).join('')}</div>` : '<p class="d">Aucune photo pour l’instant.</p>'}`
  B('#gf').onchange = async e => { const n = await importer([...e.target.files]); if (n && !C.store.db) ongletPhotos() }
  BA('[data-p]').forEach(b => b.onclick = () => photo(b.dataset.p))
}
let ZONES = false
async function photo(id) {
  const p = PHOTOS.find(x => x.id === id); if (!p) return
  C.pan('gr', 'Ta photo', 'GR · LA LECTURE', `<div class="wrap-cv"><canvas class="cv" id="gv"></canvas></div><div class="acts"><button type="button" id="gz">LES ZONES</button><button type="button" id="gd">LA DÉVELOPPER</button><button type="button" id="gb">← TES PHOTOS</button>${p.by === C.me ? '<button type="button" id="gx">RETIRER</button>' : ''}</div><div id="gex"></div><canvas class="hist" id="gh"></canvas><div id="gl"></div>`)
  B('#gb').onclick = () => gr('photos')
  if (B('#gx')) B('#gx').onclick = async () => { try { await C.col('chambre_gr').doc(id).update({ hidden: true }) } catch (e) { } PHOTOS = PHOTOS.filter(x => x.id !== id); gr('photos') }
  const src = await imgDe(id); if (!src) { C.toast('La photo ne se charge pas.'); return }
  const base = await imageDe(src, 1200), cv = B('#gv'), st = stats(base)
  const draw = () => { if (ZONES) zones(base, cv); else { cv.width = base.width; cv.height = base.height; cv.getContext('2d').drawImage(base, 0, 0) } B('#gz').classList.toggle('on', ZONES) }
  draw(); B('#gz').onclick = () => { ZONES = !ZONES; draw(); if (ZONES) C.toast('Noir : zone 0. Gris : zone V (le gris moyen). Blanc : zone X.') }
  const ex = p.ex || {}
  B('#gex').innerHTML = `<div class="ex">${[['VITESSE', ex.t ? vit(ex.t) : '—'], ['DIAPHRAGME', ex.N ? 'f/' + ex.N : '—'], ['ISO', ex.iso || '—'], ['FOCALE', ex.fl ? String(Math.round(ex.fl * 10) / 10).replace('.', ',') + ' mm' + (ex.fl35 ? ' (' + ex.fl35 + ')' : '') : '—'], ['IL 100', ex.t && ex.N && ex.iso ? ev100(ex.N, ex.t, ex.iso).toFixed(1).replace('.', ',') : '—'], ['APPAREIL', esc(ex.model || '—')]].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')}</div>${ex.date ? `<p class="d" style="font-size:11px">Prise le ${esc(ex.date)}${p.defi ? ' · pour le défi « ' + esc(p.defi) + ' »' : ''}</p>` : ''}`
  histo(B('#gh'), st)
  B('#gl').innerHTML = lecture(ex, st).map(([k, t]) => `<div class="note ${k}">${t}</div>`).join('')
  B('#gd').onclick = () => atelier(id, base)
}
async function atelier(id, base) {
  const P = { ...DEF }; let effet = 'nature', outil = null, masque = new Float32Array(0), apercu
  const k = Math.min(1, 760 / Math.max(base.width, base.height)); apercu = document.createElement('canvas'); apercu.width = Math.round(base.width * k); apercu.height = Math.round(base.height * k); apercu.getContext('2d').drawImage(base, 0, 0, apercu.width, apercu.height)
  masque = new Float32Array(apercu.width * apercu.height)
  C.pan('gr', 'L’atelier', 'GR · DÉVELOPPER', `<div class="wrap-cv"><canvas class="cv" id="ga"></canvas></div><div class="acts"><button type="button" id="aAv">AVANT / APRÈS</button><button type="button" id="aE">ÉCLAIRCIR (MASQUER)</button><button type="button" id="aB">ASSOMBRIR (BRÛLER)</button><button type="button" id="aR">EFFACER LE PINCEAU</button></div><div id="ac"></div>`)
  const cv = B('#ga'); let avant = false
  const rendu = () => { if (avant) { cv.width = apercu.width; cv.height = apercu.height; cv.getContext('2d').drawImage(apercu, 0, 0) } else developper(apercu, P, masque, cv) }
  const ctl = () => {
    B('#ac').innerHTML = `<div class="lab">LES EFFETS DU GR II</div>${C.seg('ef', Object.entries(EFFETS).map(([k, e]) => [k, e.nom]), effet)}${EFFETS[effet].d ? `<p class="d">${EFFETS[effet].d}</p>` : ''}
<div class="lab">COULEUR OU NOIR ET BLANC</div>${C.seg('mo', [[0, 'COULEUR'], [1, 'NOIR ET BLANC']], P.mono)}
${P.mono ? `<div class="lab">LE FILTRE DEVANT L’OBJECTIF</div>${C.seg('fi', Object.keys(FILTRES).map(k => [k, k.toUpperCase()]), P.filtre)}<p class="d">${FILTRE_TXT[P.filtre]} Un filtre laisse passer sa propre couleur et bloque sa complémentaire : ce qui est de sa couleur devient plus clair.</p>` : ''}
${C.range('aex', 'EXPOSITION', -2, 2, .1, P.exp, (P.exp > 0 ? '+' : '') + P.exp.toFixed(1) + ' IL')}
${C.range('aco', 'CONTRASTE', -.3, 1, .05, P.con, P.con.toFixed(2))}
${C.range('aom', 'OMBRES', -.5, .5, .05, P.ombres, P.ombres.toFixed(2))}
${C.range('aha', 'HAUTES LUMIÈRES', -.5, .5, .05, P.hautes, P.hautes.toFixed(2))}
${P.mono ? '' : C.range('asa', 'SATURATION', 0, 2, .05, P.sat, Math.round(P.sat * 100) + ' %') + C.range('ate', 'TEMPÉRATURE', -.4, .4, .02, P.tempo, P.tempo > 0 ? 'plus chaud' : P.tempo < 0 ? 'plus froid' : 'neutre')}
${C.range('agr', 'GRAIN', 0, 1, .05, P.grain, Math.round(P.grain * 100) + ' %')}
${C.range('avi', 'VIGNETTAGE', 0, .8, .05, P.vig, Math.round(P.vig * 100) + ' %')}
<p class="d">Masquer et brûler : choisis « éclaircir » ou « assombrir » puis passe le doigt sur la photo. C’est le geste de l’agrandisseur (la main ou un carton qui retient ou ajoute de la lumière), un quart de diaphragme à chaque passage.</p>
<button class="big" type="button" id="aS">ENREGISTRER EN JPEG (PLEINE TAILLE)</button>
<button class="big alt" type="button" id="aN">EN FAIRE UN NÉGATIF NUMÉRIQUE (CYANOTYPE, À IMPRIMER SUR TRANSPARENT)</button>`
    C.segs((k, v) => { if (k === 'ef') { effet = v; Object.assign(P, DEF, EFFETS[v].p) } else if (k === 'mo') P.mono = +v; else if (k === 'fi') P.filtre = v; ctl(); rendu() })
    const R = (id, key, f = v => v) => { const e = B('#' + id); if (e) e.oninput = ev => { P[key] = f(+ev.target.value); B('#v_' + id).textContent = id === 'aex' ? (P.exp > 0 ? '+' : '') + P.exp.toFixed(1) + ' IL' : id === 'asa' || id === 'agr' || id === 'avi' ? Math.round(P[key] * 100) + ' %' : P[key].toFixed(2); clearTimeout(R.t); R.t = setTimeout(rendu, 30) } }
    R('aex', 'exp'); R('aco', 'con'); R('aom', 'ombres'); R('aha', 'hautes'); R('asa', 'sat'); R('ate', 'tempo'); R('agr', 'grain'); R('avi', 'vig')
    B('#aS').onclick = async () => { C.toast('Développement en pleine taille…', 8000); await sleep(30); const src = await imgDe(id), full = await imageDe(src, 4000), mk = new Float32Array(full.width * full.height), sx = apercu.width / full.width
      for (let y = 0; y < full.height; y++) for (let x = 0; x < full.width; x++) mk[y * full.width + x] = masque[Math.min(apercu.height - 1, Math.floor(y * sx)) * apercu.width + Math.min(apercu.width - 1, Math.floor(x * sx))]
      const o = document.createElement('canvas'); developper(full, P, mk, o); telecharger(o, 'gr-atelier.jpg'); C.toast('C’est enregistré.') }
    B('#aN').onclick = () => { const o = document.createElement('canvas'); developper(apercu, { ...P, mono: 1 }, masque, o); const sc = C.LAB.scene(o, 2000), n = document.createElement('canvas'); C.LAB.negatifNumerique(sc, n); telecharger(n, 'negatif-numerique.png', 'image/png'); C.toast('Imprime-le sur un transparent jet d’encre, puis pose-le sur le papier au cyanotype (voir « La lumière »).', 6000) }
  }
  B('#aAv').onclick = () => { avant = !avant; B('#aAv').classList.toggle('on', avant); rendu() }
  const setOutil = o => { outil = outil === o ? null : o; B('#aE').classList.toggle('on', outil === 1); B('#aB').classList.toggle('on', outil === -1) }
  B('#aE').onclick = () => setOutil(1); B('#aB').onclick = () => setOutil(-1); B('#aR').onclick = () => { masque.fill(0); rendu() }
  let peint = false
  const pinceau = e => { if (!outil) return; const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * cv.width, y = (e.clientY - r.top) / r.height * cv.height, rad = cv.width * .07
    for (let yy = Math.max(0, Math.floor(y - rad)); yy < Math.min(cv.height, y + rad); yy++) for (let xx = Math.max(0, Math.floor(x - rad)); xx < Math.min(cv.width, x + rad); xx++) { const d = Math.hypot(xx - x, yy - y) / rad; if (d < 1) { const i = yy * cv.width + xx; masque[i] = clamp(masque[i] + outil * .08 * (1 - d * d), -2, 2) } }
    clearTimeout(pinceau.t); pinceau.t = setTimeout(rendu, 16) }
  cv.addEventListener('pointerdown', e => { if (!outil) return; peint = true; cv.setPointerCapture(e.pointerId); pinceau(e) })
  cv.addEventListener('pointermove', e => { if (peint) pinceau(e) })
  cv.addEventListener('pointerup', () => { peint = false })
  ctl(); rendu()
}

/* ================= la netteté : table snap et profondeur de champ ================= */
function tableNettete() {
  const el = B('#go'); let N = 8, s = 2.5, crop = 28
  const w = () => {
    const c = GR.coc * (crop / 28), P = pdc(N, s, GR.f, c), X = v => v === Infinity ? 100 : clamp(Math.log10(v / .3) / Math.log10(30 / .3) * 100, 0, 100)
    el.innerHTML = `<p class="d">Ce qui est net quand tu fixes la mise au point (mode snap). Plus le diaphragme est fermé, plus la zone nette est profonde.</p>
${C.seg('nN', [2.8, 4, 5.6, 8, 11, 16].map(v => [v, 'f/' + v]), N)}${C.seg('nS', GR.snaps.map(v => [v, v === Infinity ? '∞' : String(v).replace('.', ',') + ' m']), s)}${C.seg('nC', [[28, '28 mm'], [35, 'RECADRAGE 35'], [47, 'RECADRAGE 47']], crop)}
<div class="dof"><i style="left:${X(P.pres)}%;right:${100 - X(P.loin)}%"></i><u style="left:${X(s)}%"></u>${[.5, 1, 2, 5, 10, 30].map(v => `<s style="left:${X(v)}%">${m(v)}</s>`).join('')}<s style="left:97%">∞</s></div>
<div class="ex"><div><span>NET DE</span><b>${m(P.pres)}</b></div><div><span>JUSQU’À</span><b>${m(P.loin)}</b></div><div><span>HYPERFOCALE</span><b>${m(P.H)}</b></div></div>
${s !== Infinity && P.loin === Infinity ? `<div class="note ok">À f/${N} et ${m(s)}, tout est net jusqu’à l’infini : tu es au-delà de l’hyperfocale.</div>` : ''}
${crop > 28 ? `<div class="note">Recadrer ne change pas l’optique, mais on agrandit davantage l’image : le flou devient plus visible, la zone nette « utile » se resserre. Et l’image perd des pixels (${crop === 35 ? '10 Mpx' : '5,6 Mpx'} au lieu de 16).</div>` : ''}
<div class="lab">LA TABLE À RETENIR (28 MM)</div><table class="t"><tr><th>snap</th>${[2.8, 5.6, 8, 11].map(v => `<th>f/${v}</th>`).join('')}</tr>${[1, 1.5, 2, 2.5, 5].map(sn => `<tr><td>${m(sn)}</td>${[2.8, 5.6, 8, 11].map(n => { const q = pdc(n, sn); return `<td>${m(q.pres)} → ${m(q.loin)}</td>` }).join('')}</tr>`).join('')}</table>
<p class="d">Calculé avec un cercle de confusion de 0,02 mm (tirage 20 × 30 regardé à 30 cm). Pour un écran de téléphone, la zone nette paraît plus grande.</p>`
    C.segs((k, v) => { if (k === 'nN') N = +v; else if (k === 'nS') s = v === 'Infinity' ? Infinity : +v; else crop = +v; w() })
  }
  w()
}

/* ================= le manuel du GR II ================= */
const MANUEL = [
  ['Le snap et le « Full Press Snap »', `<p>Le GR fait la mise au point en <b>contraste</b> : il cherche, ça prend un instant, et la nuit il peut hésiter. Le <b>snap</b> supprime cette attente : la mise au point est fixée à l’avance sur une distance (1 m, 1,5 m, 2 m, 2,5 m, 5 m ou l’infini), et tout ce qui est dans la zone nette est net.</p><p>Le <b>Full Press Snap</b> (menu prise de vue, à mettre sur « On ») garde l’autofocus normal quand tu appuies à mi-course, mais si tu enfonces le déclencheur d’un coup, l’appareil prend la photo tout de suite à la distance snap choisie. Tu as les deux en même temps : l’AF quand tu as le temps, le snap quand tout va vite.</p><p>Réglage de rue classique : snap 2 m (ou 1,5 m dans les ruelles), f/8, mode Av ou TAv. Regarde l’onglet « Netteté » : à f/8 et 2 m, tout est net d’environ 1 m à 40 m.</p>`],
  ['Le mode TAv', `<p>Sur la molette, <b>TAv</b> : tu choisis la vitesse <b>et</b> le diaphragme, l’appareil choisit les ISO. C’est le mode idéal en rue : tu bloques 1/500 s pour figer les gens et f/8 pour la netteté, et le GR monte les ISO quand la lumière baisse.</p><p>Règle la limite haute des ISO automatiques (menu « ISO AUTO-HI ») vers 3200 ou 6400, sinon il peut monter très haut le soir.</p>`],
  ['Le filtre ND intégré', `<p>Une lamelle grise de <b>2 diaphragmes</b> (elle divise la lumière par 4) glisse devant le capteur. Elle sert quand il y a trop de lumière : ouvrir à f/2.8 en plein soleil sans dépasser 1/4000 s, ou ralentir à 1/15 s en journée pour un flou de mouvement.</p><p>On peut la mettre sur « Auto » : l’appareil la glisse quand la vitesse ne suffit plus.</p>`],
  ['Les recadrages 35 et 47 mm', `<p>Le GR II peut enregistrer seulement le centre de l’image : un cadrage de 35 mm ou de 47 mm. Ce n’est pas un zoom, c’est un recadrage : 35 mm donne 10 Mpx (3936 × 2608), 47 mm donne 5,6 Mpx (2912 × 1936).</p><p>Si tu photographies en DNG, le fichier brut garde toute l’image : le recadrage n’est qu’une indication, tu peux revenir au 28 mm plus tard.</p>`],
  ['Le levier ADJ et les touches Fn', `<p>Le petit levier <b>ADJ</b> au dos donne accès à 5 réglages que tu choisis (ISO, balance des blancs, effet, mesure, format…). Les touches <b>Fn1</b> et <b>Fn2</b> s’attribuent aussi.</p><p>Idée de rue : Fn1 = basculer AF / snap, Fn2 = effet (pour passer en noir et blanc d’un geste), ADJ = ISO, correction, balance des blancs, mesure, ND.</p>`],
  ['Les réglages mémorisés U1, U2, U3', `<p>La molette a trois positions <b>MY</b> où tu enregistres un appareil entier. Exemple :</p><p><b>MY1 · Rue le jour</b> : TAv, 1/500 s, f/8, ISO auto jusqu’à 3200, snap 2 m, Full Press Snap, Positive Film.<br><b>MY2 · Rue la nuit</b> : Av, f/2.8, ISO auto jusqu’à 6400, vitesse mini 1/30 s, snap 1,5 m, Hi-Contrast B&W.<br><b>MY3 · Paysage</b> : Av, f/8, ISO 100, autofocus spot, DNG + JPEG, sans effet.</p>`],
  ['Les effets', `<p>Le GR II en a 17. Les plus utilisés : <b>Positive Film</b> (couleurs de diapositive), <b>Hi-Contrast B&W</b> (noir et blanc dur et granuleux), <b>Black & White</b> (on peut y régler le filtre couleur, la tonalité, le grain), <b>Bleach Bypass</b>, <b>Cross Process</b>, <b>Retro</b>.</p><p>En JPEG l’effet est gravé dans l’image. En <b>DNG + JPEG</b> le DNG reste neutre : tu gardes l’effet et l’original. Le GR peut aussi re-développer un DNG dans l’appareil (menu lecture) avec un autre effet.</p>`],
  ['DNG ou JPEG', `<p>Le <b>JPEG</b> est l’image finie par l’appareil, 8 bits par couleur : 256 niveaux. Le <b>DNG</b> est la mesure brute du capteur, 12 bits : 4096 niveaux. Le DNG supporte bien plus de corrections (récupérer des hautes lumières, déboucher des ombres, changer la balance des blancs sans perte).</p><p>Le prix : environ 20 Mo par photo, et un passage par un logiciel. En voyage, « DNG + JPEG » garde les deux.</p>`],
  ['La mesure de la lumière', `<p>La cellule veut que tout devienne <b>gris moyen</b> (zone V). Une scène très claire (neige, mur blanc) sera rendue trop sombre, une scène très sombre trop claire. D’où la correction d’exposition (de −4 à +4).</p><p>Trois modes : <b>multizone</b> (toute l’image), <b>pondérée centrale</b>, <b>spot</b> (un petit point). En spot, vise la peau d’un visage au soleil et mets +1 : elle tombe en zone VI, sa vraie valeur.</p><p>Bouton <b>AEL</b> : il bloque l’exposition. Mesure sur la lumière, verrouille, recadre.</p>`],
  ['L’intervalle composite', `<p>L’appareil prend une photo à intervalle régulier et les superpose en gardant, pour chaque point, la valeur la plus claire. Les étoiles tracent des arcs, les voitures des traits de lumière. Il faut un appui stable, f/2.8 à f/4, et souvent des poses de 10 à 30 s.</p>`],
  ['La macro', `<p>Sous 30 cm, le GR passe en macro tout seul (jusqu’à 10 cm). À 10 cm et f/2.8, la zone nette ne fait que quelques millimètres : ferme à f/5.6 ou f/8.</p>`]
]
function manuel() {
  B('#go').innerHTML = `<p class="d">Ce que le GR II sait faire et comment s’en servir dans la rue. Tout est vérifiable dans le manuel Ricoh.</p>${MANUEL.map(([t, h], i) => `<details class="maitre"${i === 0 ? ' open' : ''}><summary><h3 style="display:inline">${t}</h3></summary><div class="cours" style="margin-top:8px">${h}</div></details>`).join('')}`
}

/* ================= le simulateur : un GR II dans une rue de Tokyo ================= */
// les scènes : lumière (IL à ISO 100), plans (distance en m, objet dessiné), sujet mobile (vitesse en m/s)
const SCENES = {
  jour: { nom: 'Rue, jour couvert', il: 12, ciel: ['#c9d3de', '#9aa7b6'], sol: '#5a5a5e' },
  soleil: { nom: 'Plein soleil', il: 15, ciel: ['#6aa3e0', '#bfd8f2'], sol: '#8a8378' },
  soir: { nom: 'Le soir, néons', il: 7, ciel: ['#1c2140', '#4a3a6a'], sol: '#2a2630' },
  nuit: { nom: 'La nuit, Shinjuku', il: 4, ciel: ['#05060c', '#141a2c'], sol: '#121218' },
  contre: { nom: 'Contre-jour', il: 14, ciel: ['#fff6e0', '#f0d8a8'], sol: '#3a3430', contre: 1 }
}
// dessine une scène procédurale par plans. Renvoie les calques { d (m), cv, mobile }
function plans(sc, W, H, sujetD = 2, cycliste = 4) {
  const mk = f => { const c = document.createElement('canvas'); c.width = W; c.height = H; f(c.getContext('2d')); return c }
  const nuit = sc.il < 8, L = []
  L.push({ d: Infinity, cv: mk(g => { const gr = g.createLinearGradient(0, 0, 0, H * .6); gr.addColorStop(0, sc.ciel[0]); gr.addColorStop(1, sc.ciel[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H)
    if (sc.contre) { const s = g.createRadialGradient(W * .62, H * .28, 4, W * .62, H * .28, W * .3); s.addColorStop(0, '#ffffff'); s.addColorStop(.25, 'rgba(255,250,230,.95)'); s.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = s; g.fillRect(0, 0, W, H) }
    for (let i = 0; i < 9; i++) { const x = i * W / 8 - 20, h2 = H * (.35 + ((i * 37) % 23) / 60); g.fillStyle = nuit ? '#0c0e18' : sc.contre ? '#6a5a50' : '#7e8794'; g.fillRect(x, H * .62 - h2, W / 9, h2)
      if (nuit) for (let k = 0; k < 30; k++) { g.fillStyle = ['#ffcf7a', '#ff4a7a', '#7affea', '#fff'][k % 4]; g.globalAlpha = .9; g.fillRect(x + 6 + (k * 13) % (W / 9 - 12), H * .62 - h2 + 8 + ((k * 29) % (h2 - 16)), 4, 3) } g.globalAlpha = 1 } }) })
  L.push({ d: 12, cv: mk(g => { g.fillStyle = sc.sol; g.fillRect(0, H * .62, W, H * .38); g.fillStyle = nuit ? '#1a1420' : '#3a3438'; g.fillRect(W * .04, H * .3, W * .22, H * .32); g.fillStyle = nuit ? '#ff2a6a' : '#c8261e'; g.fillRect(W * .07, H * .34, W * .16, H * .06); g.fillStyle = '#fff'; g.font = `700 ${H * .045}px serif`; g.fillText('居酒屋', W * .095, H * .385) }) })
  L.push({ d: 6, cv: mk(g => { const x = W * .78, y = H * .2; g.fillStyle = nuit ? '#ff3a2a' : '#d94a2a'; g.beginPath(); g.ellipse(x, y + H * .1, W * .035, H * .07, 0, 0, 7); g.fill(); if (nuit) { g.globalAlpha = .4; g.fillStyle = '#ffb08a'; g.beginPath(); g.ellipse(x, y + H * .1, W * .07, H * .13, 0, 0, 7); g.fill(); g.globalAlpha = 1 } g.fillStyle = '#111'; g.fillRect(x - 1, y - H * .02, 2, H * .05); g.fillStyle = '#222'; g.fillRect(W * .76, H * .5, W * .01, H * .2) }) })
  const pers = (g, x, d, col) => { const k = 2 / d, hp = H * .55 * k, base = H * .62 + H * .38 * (1 - Math.min(1, .5 / d)) * .9
    g.fillStyle = sc.contre ? '#140e0c' : col; g.fillRect(x - hp * .13, base - hp * .78, hp * .26, hp * .48); g.fillStyle = sc.contre ? '#140e0c' : '#2a2430'; g.fillRect(x - hp * .11, base - hp * .32, hp * .09, hp * .32); g.fillRect(x + hp * .02, base - hp * .32, hp * .09, hp * .32); g.fillStyle = sc.contre ? '#140e0c' : '#c89a7a'; g.beginPath(); g.arc(x, base - hp * .88, hp * .1, 0, 7); g.fill() }
  if (cycliste) L.push({ d: cycliste, mobile: 5, cv: mk(g => { const d = cycliste, k = 2 / d, hp = H * .5 * k, x = W * .55, base = H * .62 + H * .1; g.strokeStyle = sc.contre ? '#140e0c' : '#1a1a1a'; g.lineWidth = Math.max(2, hp * .03); [-.28, .28].forEach(o => { g.beginPath(); g.arc(x + o * hp, base - hp * .18, hp * .18, 0, 7); g.stroke() }); g.beginPath(); g.moveTo(x - .28 * hp, base - hp * .18); g.lineTo(x, base - hp * .45); g.lineTo(x + .28 * hp, base - hp * .18); g.stroke(); g.fillStyle = sc.contre ? '#140e0c' : '#2a5ac8'; g.fillRect(x - hp * .12, base - hp * .85, hp * .2, hp * .42); g.fillStyle = sc.contre ? '#140e0c' : '#c89a7a'; g.beginPath(); g.arc(x - hp * .02, base - hp * .95, hp * .09, 0, 7); g.fill() }) })
  if (sujetD) L.push({ d: sujetD, sujet: 1, cv: mk(g => pers(g, W * .28, sujetD, '#c8261e')) })
  return L.sort((a, b) => b.d - a.d)
}
// flou par réduction et agrandissement (rapide, marche partout)
function flouter(src, r) {
  if (r < .6) return src
  const k = Math.max(1, r / 1.4), w = Math.max(2, Math.round(src.width / k)), h = Math.max(2, Math.round(src.height / k))
  const a = document.createElement('canvas'); a.width = w; a.height = h; const ga = a.getContext('2d'); ga.imageSmoothingQuality = 'high'; ga.drawImage(src, 0, 0, w, h)
  const b = document.createElement('canvas'); b.width = src.width; b.height = src.height; const gb = b.getContext('2d'); gb.imageSmoothingQuality = 'high'; gb.drawImage(a, 0, 0, src.width, src.height); return b
}
// le cercle de flou (en pixels de l'image) d'un plan à la distance d quand on fait le point à s
function coc(d, s, N, Wpx, crop) {
  const f = GR.f / 1000, D = d === Infinity ? 1e9 : d, S = s === Infinity ? 1e9 : s
  const c = Math.abs(f * f * (D - S) / (N * D * (S - f))) // en m sur le capteur
  return c * 1000 / GR.cw * Wpx
}
// le calcul de l'appareil : selon le mode, ce qu'il choisit
function calculer(R, sc) {
  const out = { ...R }, il = sc.il - (R.nd ? 2 : 0) + 0 // la lumière qui arrive au capteur
  const cible = il + (R.comp || 0) * -1 // pour une image correcte : log2(N²/t) - log2(iso/100) = il - comp
  const lt = (N, iso) => 1 / (2 ** (cible + log2(iso / 100)) / (N * N))
  if (R.mode === 'P') { out.iso = R.iso; let N = clamp(2.8 * 2 ** Math.max(0, (cible + log2(R.iso / 100) - 8) / 4), 2.8, 16); out.N = nearest(GR.diaph, N); out.t = nearest(GR.vitesses, clamp(lt(out.N, out.iso), 1 / 4000, 30), v => log2(v)) }
  else if (R.mode === 'Av') { out.t = nearest(GR.vitesses, clamp(lt(R.N, R.iso), 1 / 4000, 30), v => log2(v)) }
  else if (R.mode === 'Tv') { const N = Math.sqrt(R.t * 2 ** (cible + log2(R.iso / 100))); out.N = nearest(GR.diaph, clamp(N, 2.8, 16)) }
  else if (R.mode === 'TAv') { const iso = 100 * 2 ** (log2(R.N * R.N / R.t) - cible); out.iso = nearest(GR.isos, clamp(iso, 100, R.isoMax || 25600), v => log2(v)) }
  out.ecart = log2(out.N * out.N / out.t) - log2(out.iso / 100) - il // >0 : sous-exposé, <0 : surexposé (en IL)
  return out
}
function rendre(cv, sc, R, opts = {}) {
  const W = cv.width, H = cv.height, crop = R.crop || 28, L = plans(sc, W, H, opts.sujetD ?? 2, opts.cycliste ?? 4)
  const focus = R.focus === 'AF' ? (sc.il < 1.5 ? 1 + Math.random() * 6 : (opts.sujetD || 2)) : R.focus
  const g = cv.getContext('2d'); g.save(); g.clearRect(0, 0, W, H)
  const z = crop / 28; g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2)
  const tremble = R.appui ? 0 : R.t > 1 / 30 ? (R.t * 30 - 1) * 2.2 + 1.2 : 0
  for (const l of L) {
    let c = flouter(l.cv, coc(l.d, focus, R.N, W, crop) + tremble)
    if (l.mobile) { const px = l.mobile * R.t / (l.d * GR.cw / GR.f) * W * (R.panning ? 0 : 1), n = Math.min(24, Math.max(1, Math.round(px / 3))); g.globalAlpha = 1 / n; for (let i = 0; i < n; i++) g.drawImage(c, -px / 2 + px * i / Math.max(1, n - 1), 0); g.globalAlpha = 1 }
    else if (R.panning && l.d !== Infinity) { const px = 5 * R.t / (l.d * GR.cw / GR.f) * W, n = Math.min(24, Math.max(1, Math.round(px / 3))); g.globalAlpha = 1 / n; for (let i = 0; i < n; i++) g.drawImage(c, px / 2 - px * i / Math.max(1, n - 1), 0); g.globalAlpha = 1 }
    else g.drawImage(c, 0, 0)
  }
  g.restore()
  // exposition, bruit, écrêtage
  const im = g.getImageData(0, 0, W, H), d = im.data, k = 2 ** (-R.ecart), bruit = R.iso <= 400 ? 0 : Math.min(.22, .018 * log2(R.iso / 400) ** 1.6)
  let hi = 0, sujetY = 0, sujetN = 0, s = 9
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 }
  for (let i = 0; i < d.length; i += 4) { const n = bruit ? (rnd() + rnd() - 1) * bruit : 0; for (let c = 0; c < 3; c++) { const v = LIN[d[i + c]] * k * (1 + n * 4) + n * .02; d[i + c] = enc(v) } if (d[i] > 252 && d[i + 1] > 252 && d[i + 2] > 252) hi++ }
  g.putImageData(im, 0, 0)
  if (R.effet === 'hcnb') { const o = document.createElement('canvas'); developper(cv, { ...DEF, ...EFFETS.hcnb.p }, null, o); g.drawImage(o, 0, 0) }
  else if (R.effet === 'positive') { const o = document.createElement('canvas'); developper(cv, { ...DEF, ...EFFETS.positive.p }, null, o); g.drawImage(o, 0, 0) }
  return { brule: hi / (W * H) * 100, focus }
}
const MISSIONS = [
  { id: 'passant', t: 'Le passant à 1,5 m', d: 'Une ruelle, jour couvert. Un passant à 1,5 m, l’enseigne du izakaya à 12 m. Les deux doivent être nets, et tu n’as pas le temps de faire le point : snap obligatoire.', sc: 'jour', sujetD: 1.5, cycliste: 0,
    ok: (R, r) => R.focus !== 'AF' && pdc(R.N, R.focus).pres <= 1.5 && pdc(R.N, R.focus).loin >= 12 && Math.abs(R.ecart) <= .7, aide: 'Regarde l’onglet « Netteté » : à quel diaphragme la zone nette va de 1,5 m à 12 m ?' },
  { id: 'cycliste', t: 'Fige le cycliste', d: 'Un vélo passe à 4 m, à 18 km/h (5 m/s). Il doit être net, sans traînée, et l’image bien exposée.', sc: 'jour', sujetD: 0, cycliste: 4,
    ok: (R, r) => R.t <= 1 / 500 && Math.abs(R.ecart) <= .7 && (R.focus === 'AF' || (pdc(R.N, R.focus).pres <= 4 && pdc(R.N, R.focus).loin >= 4)), aide: 'Pour figer un vélo, il faut au moins 1/500 s. En TAv, choisis la vitesse et laisse les ISO suivre.' },
  { id: 'file', t: 'Le filé', d: 'En plein soleil, tu veux le cycliste flou (il file) et la rue nette, appareil posé sur une rambarde. Il faut une pose d’au moins 1/30 s.', sc: 'soleil', sujetD: 0, cycliste: 4,
    ok: (R, r) => R.t >= 1 / 30 - 1e-6 && R.appui && Math.abs(R.ecart) <= .7, aide: 'Même à f/16 et ISO 100, le soleil impose une vitesse trop rapide. Le GR a un accessoire intégré qui retire 2 diaphragmes de lumière.' },
  { id: 'nuit', t: 'Shinjuku, la nuit', d: 'La nuit, à main levée. Une personne à 2 m. Elle doit être nette, sans flou de bougé, et l’image exposée correctement.', sc: 'nuit', sujetD: 2, cycliste: 0,
    ok: (R, r) => R.t <= 1 / 30 && !R.appui && Math.abs(R.ecart) <= .7 && (R.focus === 'AF' || (pdc(R.N, R.focus).pres <= 2 && pdc(R.N, R.focus).loin >= 2)), aide: 'À main levée, pas plus lent que 1/30 s. Ouvre grand, et monte les ISO jusqu’à ce que l’exposition soit juste.' },
  { id: 'silhouette', t: 'La silhouette', d: 'Contre-jour : le soleil derrière la rue. Tu veux une silhouette noire et un ciel qui garde sa matière (moins de 3 % de blanc pur).', sc: 'contre', sujetD: 2, cycliste: 0,
    ok: (R, r) => r.brule < 3 && R.ecart >= .7 && R.ecart <= 2.6, aide: 'La cellule veut tout ramener au gris : elle éclaircit trop. Il faut une correction négative pour garder le ciel.' },
  { id: 'hakone', t: 'Le lac à Hakone', d: 'Un paysage : la barque à 1 m et la montagne à l’infini, toutes les deux nettes. Image de qualité : ISO 200 au plus. Tu es sur un appui.', sc: 'soleil', sujetD: 1, cycliste: 0,
    ok: (R, r) => R.focus !== 'AF' && pdc(R.N, R.focus).pres <= 1 && pdc(R.N, R.focus).loin === Infinity && R.iso <= 200 && Math.abs(R.ecart) <= .7, aide: 'C’est le principe de l’hyperfocale : en snap, quelle distance et quel diaphragme rendent net de 1 m à l’infini ?' },
  { id: 'portrait', t: 'Détacher le visage', d: 'Un portrait à 1 m. L’enseigne derrière (12 m) doit être floue : la zone nette ne doit pas dépasser 1,5 m.', sc: 'jour', sujetD: 1, cycliste: 0,
    ok: (R, r) => R.focus !== 'AF' && R.focus <= 1.5 && pdc(R.N, R.focus).pres <= 1 && pdc(R.N, R.focus).loin <= 1.5 && pdc(R.N, R.focus).loin >= 1 && Math.abs(R.ecart) <= .7, aide: 'Ouvre au maximum et rapproche la mise au point.' }
]
let SIMU = null
function simulateur(mission) {
  const M = mission ? MISSIONS.find(x => x.id === mission) : null
  const sc0 = M ? M.sc : (SIMU && SIMU.sc) || 'jour'
  const R = SIMU && !M ? SIMU.R : { mode: 'Av', N: 5.6, t: 1 / 125, iso: 400, isoMax: 6400, comp: 0, nd: 0, focus: 2.5, crop: 28, appui: 0, panning: 0, effet: '' }
  SIMU = { R, sc: sc0 }
  const cible = M ? C.pan('defis', M.t, '課題 · LA MISSION', '<div id="go"></div>') : null
  const el = B('#go')
  el.innerHTML = `${M ? `<p class="d">${M.d}</p>` : `<p class="d">Un GR II virtuel. Change le mode, le diaphragme, la vitesse, les ISO, la mise au point : tu vois ce que l’appareil fait et ce que ça donne.</p>${C.seg('sc', Object.entries(SCENES).map(([k, s]) => [k, s.nom.toUpperCase()]), sc0)}`}
<div class="wrap-cv"><canvas class="cv" id="sv" width="900" height="600"></canvas></div><div class="meter"><span>−3</span><i><b id="smk"></b></i><span>+3</span></div><div id="sr" class="ex"></div><div id="sctl"></div>${M ? '<button class="big" type="button" id="sOk">DÉCLENCHER</button><div id="sres"></div><button class="big alt" type="button" id="sAide">UN INDICE</button>' : ''}`
  const cv = B('#sv')
  const ctl = () => {
    const c = calculer(R, SCENES[SIMU.sc]); Object.assign(R, { N: c.N, t: c.t, iso: c.iso, ecart: c.ecart })
    B('#sctl').innerHTML = `<div class="lab">LE MODE (LA MOLETTE)</div>${C.seg('mode', [['P', 'P'], ['Av', 'Av'], ['Tv', 'Tv'], ['TAv', 'TAv'], ['M', 'M']], R.mode)}
<p class="d" style="font-size:12px">${{ P: 'P : l’appareil choisit le diaphragme et la vitesse.', Av: 'Av : tu choisis le diaphragme, il choisit la vitesse.', Tv: 'Tv : tu choisis la vitesse, il choisit le diaphragme.', TAv: 'TAv : tu choisis la vitesse et le diaphragme, il choisit les ISO.', M: 'M : tu choisis tout. Regarde l’aiguille de la cellule.' }[R.mode]}</p>
${['Av', 'TAv', 'M'].includes(R.mode) ? `<div class="lab">DIAPHRAGME</div>${C.seg('N', [2.8, 4, 5.6, 8, 11, 16].map(v => [v, 'f/' + v]), nearest([2.8, 4, 5.6, 8, 11, 16], R.N))}` : ''}
${['Tv', 'TAv', 'M'].includes(R.mode) ? C.range('st', 'VITESSE', 0, GR.vitesses.length - 1, 1, GR.vitesses.indexOf(nearest(GR.vitesses, R.t, v => log2(v))), vit(R.t)) : ''}
${R.mode !== 'TAv' ? C.range('si', 'ISO', 0, GR.isos.length - 1, 1, GR.isos.indexOf(nearest(GR.isos, R.iso)), 'ISO ' + R.iso) : ''}
${R.mode !== 'M' ? C.range('sc2', 'CORRECTION D’EXPOSITION', -4, 4, 1 / 3, R.comp, (R.comp > 0 ? '+' : '') + (Math.round(R.comp * 10) / 10).toString().replace('.', ',') + ' IL') : ''}
<div class="lab">MISE AU POINT</div>${C.seg('fo', [['AF', 'AF'], ...GR.snaps.map(v => [v, 'SNAP ' + (v === Infinity ? '∞' : String(v).replace('.', ',') + ' M')])], R.focus)}
<div class="lab">LE RESTE</div>${C.seg('nd', [[0, 'ND OFF'], [1, 'ND ON']], R.nd)}${C.seg('cr', [[28, '28 MM'], [35, '35 MM'], [47, '47 MM']], R.crop)}${C.seg('ap', [[0, 'À MAIN LEVÉE'], [1, 'SUR UN APPUI']], R.appui)}${C.seg('pa', [[0, 'APPAREIL FIXE'], [1, 'JE SUIS LE VÉLO (FILÉ)']], R.panning)}${C.seg('ef', [['', 'SANS EFFET'], ['positive', 'POSITIVE FILM'], ['hcnb', 'HI-CONTRAST B&W']], R.effet)}`
    C.segs((k, v) => { if (k === 'sc') { SIMU.sc = v } else if (k === 'mode') R.mode = v; else if (k === 'N') R.N = +v; else if (k === 'fo') R.focus = v === 'AF' ? 'AF' : v === 'Infinity' ? Infinity : +v; else if (k === 'nd') R.nd = +v; else if (k === 'cr') R.crop = +v; else if (k === 'ap') R.appui = +v; else if (k === 'pa') R.panning = +v; else if (k === 'ef') R.effet = v; ctl() })
    const rg = (id, f) => { const e = B('#' + id); if (e) e.oninput = ev => { f(+ev.target.value); ctl() } }
    rg('st', v => R.t = GR.vitesses[v]); rg('si', v => R.iso = GR.isos[v]); rg('sc2', v => R.comp = Math.round(v * 3) / 3)
    const res = rendre(cv, SCENES[SIMU.sc], R, M ? { sujetD: M.sujetD, cycliste: M.cycliste } : {})
    SIMU.res = res
    B('#smk').style.left = clamp(50 - R.ecart / 3 * 50, 0, 100) + '%'
    const P = R.focus === 'AF' ? null : pdc(R.N, R.focus)
    B('#sr').innerHTML = [['VITESSE', vit(R.t)], ['DIAPH.', 'f/' + R.N], ['ISO', R.iso], ['EXPO', Math.abs(R.ecart) < .2 ? 'juste' : (R.ecart < 0 ? '+' : '−') + Math.abs(R.ecart).toFixed(1).replace('.', ',')], ['NET', P ? m(P.pres) + '→' + m(P.loin) : 'AF'], ['BLANC PUR', res.brule.toFixed(1).replace('.', ',') + ' %']].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('')
    if (R.focus === 'AF' && SCENES[SIMU.sc].il < 1.5) C.toast('Trop sombre : l’autofocus du GR hésite (il lui faut au moins IL 1,5). En snap, pas de souci.')
  }
  ctl()
  if (M) {
    B('#sAide').onclick = () => C.toast(M.aide, 7000)
    B('#sOk').onclick = async () => { C.declic(); const ok = M.ok(R, SIMU.res || {}); B('#sres').innerHTML = `<div class="note ${ok ? 'ok' : 'ko'}">${ok ? '<b>Réussi.</b> ' + bilanMission(M, R) : '<b>Pas encore.</b> ' + pourquoi(M, R, SIMU.res || {})}</div>`
      if (ok) { PROG = PROG || {}; if (!PROG[M.id]) { PROG[M.id] = Date.now(); try { await C.col('chambre').doc('gr-' + C.me).set({ missions: PROG }) } catch (e) { } } } }
  }
}
function bilanMission(M, R) { return `${vit(R.t)}, f/${R.N}, ISO ${R.iso}${R.focus !== 'AF' ? ', snap ' + m(R.focus) : ''}${R.nd ? ', ND' : ''}. Avec ton vrai GR, ces réglages marchent pareil.` }
function pourquoi(M, R, r) {
  const t = []
  if (Math.abs(R.ecart) > .7 && M.id !== 'silhouette') t.push(R.ecart > 0 ? 'l’image est sous-exposée' : 'l’image est surexposée')
  if (M.id === 'silhouette') { if (r.brule >= 3) t.push(`le ciel est brûlé (${r.brule.toFixed(1)} % de blanc pur)`); if (R.ecart < .7) t.push('la silhouette n’est pas assez sombre') }
  if (['passant', 'hakone', 'portrait'].includes(M.id) && R.focus === 'AF') t.push('il fallait le snap')
  if (R.focus !== 'AF') { const P = pdc(R.N, R.focus); t.push(`ta zone nette va de ${m(P.pres)} à ${m(P.loin)}`) }
  if (M.id === 'cycliste' && R.t > 1 / 500) t.push(`à ${vit(R.t)} le vélo laisse une traînée`)
  if (M.id === 'file') { if (R.t < 1 / 30 - 1e-6) t.push('la pose est trop courte pour filer'); if (!R.appui) t.push('à main levée toute l’image va bouger') }
  if (M.id === 'nuit') { if (R.t > 1 / 30) t.push('trop lent pour la main levée'); if (R.appui) t.push('pas d’appui dans cette mission') }
  if (M.id === 'hakone' && R.iso > 200) t.push('les ISO sont trop hauts')
  return t.join(', ') + '.'
}

/* ================= LES DÉFIS : missions et défi du jour ================= */
const DEFIS = [
  'Toute la journée en snap 1,5 m, sans regarder l’écran avant de déclencher.', 'Une seule photo par rue que tu traverses. Pas deux.', 'Des ombres : la lumière rasante de fin de journée, mesure spot sur la lumière, −1.', 'Des reflets : vitrines, flaques, rétroviseurs.', 'Le rouge : une seule couleur dans l’image, le reste neutre.', 'Recadrage 47 mm toute la journée : des détails, des mains, des objets.',
  'Hi-Contrast B&W et snap 1 m dans une rue très fréquentée.', 'À travers quelque chose : une vitre embuée, un grillage, un rideau.', 'Un même endroit à trois heures différentes.', 'De dos : des gens, sans jamais un visage.', 'Le filé : un vélo ou un scooter, appareil qui le suit, 1/15 s.', 'Les néons la nuit en Positive Film, f/2.8, sans dépasser ISO 3200.',
  'Des lignes : rails, câbles électriques, passages piétons.', 'Douze photos seulement aujourd’hui, comme un rouleau de 12 poses.', 'L’attente : trouve un beau fond, et attends que quelqu’un entre dans le cadre.', 'Les konbini : la lumière blanche et crue des 24/24.', 'Plongée : photographie d’en haut (escaliers, passerelles).', 'Contre-plongée : l’appareil au sol.',
  'Un portrait de quelqu’un que tu ne connais pas, en lui demandant.', 'La pluie : parapluies, gouttes, lumières qui bavent.', 'Le train : à l’intérieur, les visages, la vitesse dehors.', 'Les mains : des gens qui travaillent.', 'Une série de 5 images qui racontent une seule chose.', 'Le blanc : une image claire, zone VII à IX, surexposée de +1.',
  'Le noir : une image basse, presque tout en zone II et III.', 'Une photo par heure, de 8 h à 20 h.', 'Les signes : enseignes, kanji, flèches au sol.', 'Le marché : couleurs, matières, au plus près (macro).', 'Silhouettes en contre-jour, correction −2.', 'Le ciel uniquement, mais il doit y avoir un objet humain dedans.',
  'Ton quartier comme si tu le voyais pour la première fois.', 'Les animaux de la ville : chats, corbeaux, pigeons.', 'Pose longue la nuit sur un appui : 2 secondes, des gens qui passent deviennent des fantômes.', 'Ce que tu enverrais à Lina pour lui montrer ta journée.'
]
const jourN = () => Math.floor((Date.now() + 9 * 3600e3) / 864e5) // jour à Tokyo
export function defis() {
  const d = DEFIS[jourN() % DEFIS.length], faits = MISSIONS.filter(x => PROG && PROG[x.id]).length, dj = PHOTOS.filter(p => p.defi === d)
  C.pan('defis', 'Les défis', '課題 · MISSIONS ET DÉFI DU JOUR', `<div class="lab">LE DÉFI DU JOUR · AVEC TON VRAI GR</div><div class="note"><b>${d}</b></div>
<label class="big" style="text-align:center;cursor:pointer">+ AJOUTER MA PHOTO DU DÉFI<input type="file" id="df" accept="image/*,.dng,.DNG" multiple hidden></label>
${dj.length ? `<div class="grl">${dj.map(p => `<button type="button" data-p="${p.id}"><img src="${p.th}" alt=""><i>${p.by === 'lina' ? 'LINA' : 'EVAN'}</i></button>`).join('')}</div>` : ''}
<p class="d" style="font-size:12px">Un nouveau défi chaque jour, à minuit à Tokyo.</p>
<div class="lab">LES MISSIONS DU SIMULATEUR · ${faits} / ${MISSIONS.length}</div><p class="d">Chaque mission est une situation de rue avec une contrainte. Il faut trouver les bons réglages sur le GR virtuel. Les mêmes réglages marchent sur le tien.</p>
<div class="mis">${MISSIONS.map((x, i) => `<button type="button" data-m="${x.id}"><div>${i + 1}. ${esc(x.t)}<span>${esc(x.d)}</span></div><em>${PROG && PROG[x.id] ? '✓' : '→'}</em></button>`).join('')}</div>
<div class="lab">L’ÉNIGME DU LABO</div><div id="en"></div>`)
  B('#df').onchange = async e => { await importer([...e.target.files], d); setTimeout(defis, 400) }
  BA('[data-p]').forEach(b => b.onclick = () => { ONGLET = 'photos'; photo(b.dataset.p) })
  BA('[data-m]').forEach(b => b.onclick = () => simulateur(b.dataset.m))
  enigme()
}
// énigmes : une par jour, la réponse est un nombre ou un mot
const ENIGMES = [
  { q: 'Tu es à f/8 et 1/250 s. Tu ouvres à f/4. Pour la même exposition, quelle vitesse ?', r: ['1/1000', '1000'], e: 'De f/8 à f/4, deux diaphragmes : quatre fois plus de lumière. Il faut une vitesse quatre fois plus rapide : 1/1000 s.' },
  { q: 'Quelle distance snap choisir à f/8 pour que tout soit net de 1 m à l’infini sur le GR II ? (en mètres)', r: ['2', '2 m', '2m', '2,5', '2,5 m'], e: 'L’hyperfocale à f/8 est vers 2,1 m : en snap 2 ou 2,5 m, la zone nette part d’environ 1 m et va à l’infini (ou presque).' },
  { q: 'Plein soleil, ISO 100, f/16 : quelle vitesse selon la règle du « soleil 16 » ?', r: ['1/100', '1/125', '100', '125'], e: 'La règle : par grand soleil, à f/16, la vitesse est l’inverse des ISO. 1/100 s (1/125 s sur l’appareil).' },
  { q: 'Le filtre ND du GR II retire combien de diaphragmes ?', r: ['2', 'deux'], e: 'Deux diaphragmes : la lumière divisée par 4.' },
  { q: 'Avec un filtre rouge en noir et blanc, le ciel bleu devient plus clair ou plus sombre ?', r: ['sombre', 'plus sombre', 'noir'], e: 'Plus sombre : le rouge bloque le bleu. Le ciel devient presque noir et les nuages éclatent.' },
  { q: 'Tu passes de ISO 400 à ISO 1600 sans toucher au diaphragme. Combien de diaphragmes de vitesse gagnes-tu ?', r: ['2', 'deux'], e: '400 → 800 → 1600 : deux fois le double. Deux diaphragmes, donc une vitesse 4 fois plus rapide.' },
  { q: 'En recadrage 47 mm, combien de mégapixels reste-t-il sur le GR II ? (environ)', r: ['5,6', '5.6', '6', '5'], e: '2912 × 1936 pixels : 5,6 Mpx.' },
  { q: 'La cellule mesure un mur blanc au soleil. Sans correction, il sera blanc ou gris ?', r: ['gris'], e: 'Gris : la cellule ramène tout au gris moyen. Pour un mur blanc, il faut +1,5 à +2.' },
  { q: 'Zone V correspond à quel pourcentage de réflexion (le gris moyen) ?', r: ['18', '18 %', '18%'], e: '18 % : le gris de la charte grise.' },
  { q: 'Pour figer un vélo qui passe devant toi, quelle vitesse minimum, à peu près ? (1/…)', r: ['1/500', '500', '1/1000', '1000'], e: 'Autour de 1/500 s, plus vite s’il est proche.' },
  { q: 'Un DNG du GR II code combien de niveaux par couleur ? (12 bits)', r: ['4096'], e: '2 puissance 12 = 4096 niveaux, contre 256 en JPEG.' },
  { q: 'Le GR II déclenche à f/2.8 et 1/60 s à ISO 3200. Combien vaut la lumière (IL à ISO 100) ? Arrondi à l’entier.', r: ['4'], e: 'log2(2,8² × 60) = 8,9. On retire log2(3200 / 100) = 5. Il reste 3,9 : environ IL 4, une rue la nuit.' }
]
function enigme() {
  const E = ENIGMES[jourN() % ENIGMES.length]
  const el = B('#en'); if (!el) return
  el.innerHTML = `<div class="note">${esc(E.q)}</div><div style="display:flex;gap:6px"><input id="er" type="text" inputmode="text" autocomplete="off" placeholder="Ta réponse" style="flex:1;padding:12px;border-radius:10px;border:1px solid #3a1a1a;background:#1d0f0d;color:#fff;font:400 16px Archivo"><button class="big" type="button" id="eo" style="width:auto;margin:0;padding:12px 16px">OK</button></div><div id="ee"></div>`
  const nz = x => x.trim().toLowerCase().replace(/\s+/g, '').replace(/(\d)(s|sec|m|%)$/, '$1').replace(/^plus/, '').replace('.', ',')
  B('#eo').onclick = () => { const v = nz(B('#er').value); const ok = v && E.r.some(r => nz(r) === v)
    B('#ee').innerHTML = `<div class="note ${ok ? 'ok' : 'ko'}">${ok ? '<b>Oui.</b> ' + esc(E.e) : '<b>Non.</b> Réessaie, ou regarde le manuel du GR et l’onglet « Netteté ».'}</div>` }
}

/* ================= LE MUR : les photographes ================= */
const MAITRES = [
  ['Daido Moriyama', '森山大道 · NÉ EN 1938 · TOKYO', 'Le photographe du GR. Il a fait une grande partie de son œuvre avec des Ricoh GR, argentiques puis numériques. Fin des années 1960, la revue <b>Provoke</b> : « are, bure, boke », granuleux, bougé, flou. Il marche dans Shinjuku et déclenche sans viser. Son livre <b>Farewell Photography</b> (1972) pousse ça jusqu’à l’image presque illisible.', 'Hi-Contrast B&W, snap 1 m, une heure dans Shinjuku ou Kabukichō. Déclenche à hauteur de hanche, sans regarder l’écran. Garde le grain, le bougé, les cadrages penchés.'],
  ['Saul Leiter', '1923 – 2013 · NEW YORK', 'Il photographie New York en couleur dès la fin des années 1940, quand la couleur n’était pas considérée comme sérieuse. Il cadre à travers des vitres embuées, la neige, des reflets, et laisse de grandes zones sombres ou floues dans l’image. Reconnu tard, avec le livre <b>Early Color</b> (2006).', 'Une journée de pluie ou de froid : photographie à travers une vitre de café ou de train. Laisse les deux tiers de l’image dans l’ombre ou le flou, et un seul point de couleur net.'],
  ['Fan Ho', '何藩 · 1931 – 2016 · HONG KONG', 'Le Hong Kong des années 1950 et 1960, au Rolleiflex. Des rais de lumière, des ombres géométriques, une silhouette minuscule au bon endroit. Il attend que le personnage entre dans la lumière.', 'Trouve un faisceau de lumière (entre deux immeubles, sous un pont). Mesure spot sur la lumière, correction −1 à −2, et attends qu’une personne y passe. Une seule image juste vaut mieux que vingt.'],
  ['Alex Webb', 'NÉ EN 1952 · MAGNUM', 'Couleur, lumière dure, ombres profondes, et surtout des images à plusieurs plans : un premier plan, un milieu, un fond, chacun avec sa scène. Haïti, le Mexique, la frontière. C’est très proche de ta façon de traiter la couleur et l’ombre.', 'Construis une image à trois plans : quelque chose à 1 m (snap 1,5 m, f/8), quelque chose à 4 m, quelque chose au fond. Les trois doivent se répondre sans se cacher.'],
  ['Ernst Haas', '1921 – 1986 · VIENNE, NEW YORK', 'Un des premiers maîtres de la couleur au Kodachrome. Il utilise le flou de mouvement comme une matière : corridas, sport, ville, lumières.', 'Le filé et les poses lentes : 1/8 s à 1/2 s, en suivant le sujet ou en bougeant l’appareil. Le ND du GR en plein jour.'],
  ['William Eggleston', 'NÉ EN 1939 · MEMPHIS', 'Il photographie le banal (un plafond rouge, un tricycle, une station-service) en couleur. Son exposition au MoMA en 1976 a fait entrer la photographie couleur au musée.', 'Une série de choses sans importance de ton quartier : un distributeur, un mur, un objet oublié. La couleur doit être le sujet.'],
  ['Masahisa Fukase', '深瀬昌久 · 1934 – 2012', 'Son livre <b>Karasu</b> (Les Corbeaux, 1986) suit des corbeaux pendant des années, en noir et blanc très sombre. Un des livres de photo japonais les plus célèbres.', 'Un seul sujet pendant une semaine (les corbeaux de Tokyo sont partout). Une photo par jour, toujours le même sujet.'],
  ['Rinko Kawauchi', '川内倫子 · NÉE EN 1972', 'Le contraire de Moriyama : lumière douce, couleurs pâles, petits détails du quotidien. Son livre <b>Utatane</b> (2001).', 'Surexpose de +1 à +1,7 en lumière douce (ombre, ciel couvert), tout près des choses (macro du GR). Des images claires, presque blanches.'],
  ['Vivian Maier', '1926 – 2009 · CHICAGO', 'Nounou à Chicago, elle a photographié la rue toute sa vie sans montrer ses images. Des dizaines de milliers de négatifs découverts en 2007. Beaucoup d’autoportraits dans des reflets et des ombres.', 'Un autoportrait sans ton visage : ton ombre, ton reflet dans une vitrine ou un miroir de rue.'],
  ['Shōmei Tōmatsu', '東松照明 · 1930 – 2012', 'Il a photographié le Japon de l’après-guerre : Nagasaki, les bases américaines, Okinawa. Il a beaucoup influencé la génération de Moriyama.', 'Une trace du passé dans le Tokyo d’aujourd’hui : un vieux bâtiment, un objet ancien au milieu du neuf.'],
  ['Harry Gruyaert', 'NÉ EN 1941 · MAGNUM', 'Le peintre de la couleur : des aplats de couleur, des lumières qui découpent l’espace, le Maroc, la Belgique, les aéroports.', 'Cherche des surfaces de couleur pure (un mur, un store, un ciel) et place une petite silhouette dedans. Positive Film, −0,3.'],
  ['Joel Meyerowitz', 'NÉ EN 1938 · NEW YORK', 'Photographe de rue des années 1960, il passe à la couleur au début des années 1970, puis à la chambre 8×10 (<b>Cape Light</b>).', 'Le même coin de rue à la lumière du matin et du soir : comment la couleur change tout.']
]
export function maitres() {
  C.pan('maitres', 'Le mur des photographes', '師 · CE QU’ILS PEUVENT T’APPRENDRE', `<p class="d">Pour chacun : qui il est, ce qu’il faut regarder, et un exercice à faire avec ton GR.</p>${MAITRES.map(([n, k, h, ex]) => `<div class="maitre"><h3>${n}</h3><div class="k">${k}</div><div class="cours"><p>${h}</p></div><div class="note"><b>Exercice :</b> ${ex}</div></div>`).join('')}`)
}

/* ================= LA CELLULE : mesurer la lumière ================= */
const LUMIERES = [[16, 'Neige ou sable au soleil'], [15, 'Plein soleil'], [14, 'Soleil voilé'], [13, 'Nuageux clair'], [12, 'Couvert, ombre'], [10, 'Couvert sombre, juste après le coucher'], [8, 'Intérieur lumineux, vitrine'], [7, 'Rue éclairée, néons'], [5, 'Intérieur de nuit'], [3, 'Rue sombre la nuit'], [0, 'Paysage sous la pleine lune'], [-3, 'Clair de lune, étoiles']]
export function cellule() {
  let il = 12, iso = 400
  const w = () => {
    const paires = [2.8, 4, 5.6, 8, 11, 16].map(N => { const t = N * N / 2 ** (il + log2(iso / 100)); return [N, t] })
    C.pan('cellule', 'La cellule', '露出 · MESURER LA LUMIÈRE', `<p class="d">Choisis la lumière et la sensibilité : voici toutes les combinaisons qui donnent la même exposition. C’est la « loi de réciprocité » : un diaphragme de plus, une vitesse deux fois plus lente.</p>
<div class="lab">LA LUMIÈRE</div><select id="cl" style="width:100%;padding:12px;border-radius:10px;background:#1d0f0d;color:#fff;border:1px solid #3a1a1a;font:400 15px Archivo">${LUMIERES.map(([v, n]) => `<option value="${v}" ${v === il ? 'selected' : ''}>IL ${v} · ${n}</option>`).join('')}</select>
${C.range('ci', 'ISO', 0, GR.isos.length - 1, 1, GR.isos.indexOf(iso), 'ISO ' + iso)}
<table class="t"><tr><th>DIAPH.</th><th>VITESSE</th><th></th></tr>${paires.map(([N, t]) => `<tr><td>f/${N}</td><td>${t < 1 / 4000 ? '—' : vit(nearest(GR.vitesses, t, v => log2(v)))}</td><td>${t < 1 / 4000 ? 'trop de lumière : ND, ou ferme' : t > 1 / 30 ? 'appui nécessaire' : t <= 1 / 500 ? 'fige le mouvement' : ''}</td></tr>`).join('')}</table>
<div class="lab">LE « SOLEIL 16 »</div><p class="d">Sans cellule : par grand soleil, à f/16, la vitesse est l’inverse des ISO (ISO 400 → 1/400 s). Soleil voilé : f/11. Couvert : f/8. Ombre : f/5.6. Tu peux t’en servir pour vérifier ton GR, ou pour l’Olympus.</p>
<div class="lab">LA RÈGLE DU GRIS</div><p class="d">Toute cellule veut ramener ce qu’elle mesure au gris moyen (zone V, 18 %). Mesure une peau claire au soleil : +1. Un mur blanc : +2. Un costume noir : −2. Le ciel bleu au nord : à peu près juste.</p>`)
    B('#cl').onchange = e => { il = +e.target.value; w() }
    B('#ci').oninput = e => { iso = GR.isos[+e.target.value]; w() }
  }
  w()
}

/* ================= LA LAMPE INACTINIQUE : le test du voile ================= */
const LAMPES = { ilford902: { nom: 'Filtre Ilford 902 ambre, ampoule 15 W à 1,2 m', k: .0016 }, led: { nom: 'LED rouge pour labo', k: .0009 }, proche: { nom: 'La même, mais à 40 cm du papier', k: .014 }, fissure: { nom: 'Filtre fendu (fuite de lumière blanche)', k: .3 } }
export function lampe() {
  let L = 'ilford902', pre = 1
  const w = () => {
    const temps = [0, 1, 2, 4, 8, 16], seuil = pre ? .01 : .12
    C.pan('lampe', 'La lampe inactinique', '安全光 · LE TEST DU VOILE', `<p class="d">Le papier noir et blanc multigrade est sensible au bleu et au vert, presque pas au rouge et à l’ambre. D’où cette lampe. Mais « presque pas » ne veut pas dire « pas du tout » : avec le temps, elle grise les blancs. Le film, lui, se manipule dans le noir total, sans lampe.</p>
<div class="lab">TA LAMPE</div>${C.seg('lp', Object.entries(LAMPES).map(([k, l]) => [k, l.nom.toUpperCase()]), L)}
<div class="lab">PRÉ-EXPOSER LE PAPIER</div>${C.seg('pr', [[1, 'OUI, UN GRIS TRÈS LÉGER'], [0, 'NON, PAPIER BLANC']], pre)}
<div class="strip2">${temps.map(t => { const v = LAMPES[L].k * t, fond = (pre ? .14 : 0) + v, piece = pre ? .14 : 0, vis = fond - piece > seuil && t > 0; return `<div style="background:rgb(${[0, 0, 0].map(() => Math.round(255 * Math.max(0, 1 - fond))).join(',')})"><i style="background:rgb(${[0, 0, 0].map(() => Math.round(255 * Math.max(0, 1 - piece))).join(',')});${vis ? 'box-shadow:0 0 0 1px rgba(0,0,0,.25)' : ''}"></i><span>${t} min</span></div>` }).join('')}</div><div style="height:16px"></div>
<div class="note">${(() => { const k = LAMPES[L].k, lim = temps.find(t => t && k * t > (pre ? .01 : .12)); return lim ? `Le voile apparaît vers <b>${lim} min</b>. Garde le papier exposé sous la lampe moins de ${lim > 1 ? Math.round(lim / 2) + ' min' : '30 s'}, ou corrige la lampe.` : pre ? 'Aucun voile visible en 16 minutes : ta lampe est sûre.' : 'Rien de visible, mais sur papier blanc le test est trompeur : le voile léger reste sous le seuil et grisera quand même tes tirages. Refais-le avec la pré-exposition.' })()}</div>
<div class="lab">LA MÉTHODE (À FAIRE UNE FOIS DANS TON VRAI LABO)</div><div class="cours"><p>1. Lampe éteinte, expose une feuille sous l’agrandisseur juste assez pour obtenir un gris très pâle (fais une bande d’essai avant). C’est ce qui rend le test sensible : un papier déjà « amorcé » révèle le moindre voile, comme l’image latente d’un tirage.</p><p>2. Pose des pièces de monnaie dessus. Allume la lampe inactinique.</p><p>3. Toutes les 1, 2, 4, 8 minutes, recouvre une bande de papier d’un carton.</p><p>4. Développe normalement. Si on devine la forme des pièces sur une bande, ce temps-là est trop long.</p></div>`)
    C.segs((k, v) => { if (k === 'lp') L = v; else pre = +v; w() })
  }
  w()
}

/* ================= L'ÉVIER : laver, sécher ================= */
export function evier() {
  C.pan('evier', 'L’évier', '水洗 · LAVER, SÉCHER', `<div class="tabs"><button type="button" class="on" data-e="film">LE FILM</button><button type="button" data-e="papier">LE PAPIER</button><button type="button" data-e="eau">L’EAU</button></div><div id="ev"></div>`)
  const t = { film: lavFilm, papier: () => B('#ev').innerHTML = `<div class="cours"><p><b>Papier RC (plastifié)</b> : l’eau ne pénètre pas le support. 2 minutes d’eau courante suffisent après un fixateur rapide. Au-delà de 4 minutes, l’eau commence à entrer par les bords.</p><p><b>Papier baryté (FB)</b> : le papier absorbe le fixateur. Une heure d’eau courante, ou bien 5 min de lavage, 10 min d’éliminateur d’hypo, 5 min de lavage. C’est le papier des tirages qui durent un siècle.</p><p><b>Sécher</b> : RC à plat ou suspendu, en quelques minutes. FB à plat, face en bas, sur des claies, ou collé sur une vitre pour qu’il reste plat.</p></div>`,
    eau: () => B('#ev').innerHTML = `<div class="cours"><p><b>La température</b> : tous les bains et l’eau de lavage à la même température, à 1 ou 2 °C près. Un choc (eau froide après un révélateur tiède) peut réticuler l’émulsion : de fines craquelures visibles sur le grain.</p><p><b>L’eau dure</b> (calcaire) laisse des taches en séchant. Le dernier bain d’agent mouillant, dilué dans de l’eau déminéralisée, les évite.</p><p><b>Économiser l’eau</b> : la méthode Ilford pour le film utilise trois remplissages de cuve au lieu de dix minutes d’eau courante.</p></div>` }
  BA('[data-e]').forEach(b => b.onclick = () => { BA('[data-e]').forEach(x => x.classList.toggle('on', x === b)); t[b.dataset.e]() })
  t.film()
}
function lavFilm() {
  let etape = 0, n = 0; const ET = [5, 10, 20]
  const w = () => {
    B('#ev').innerHTML = `<p class="d">La méthode Ilford, après un fixateur sans durcisseur : on remplit la cuve d’eau à la même température que les bains, on la retourne, on vide. Trois fois : 5, puis 10, puis 20 retournements. Puis 30 s à 1 min dans l’agent mouillant (Ilfotol ou Photo-Flo).</p>
${etape < 3 ? `<div class="lab">REMPLISSAGE ${etape + 1} / 3 · ${ET[etape]} RETOURNEMENTS</div><div class="inv">${n} / ${ET[etape]}</div><button class="agit" type="button" id="lv">RETOURNER</button>` : '<div class="note ok"><b>Lavé.</b> Maintenant l’agent mouillant, puis suspends le film avec une pince lestée, dans une pièce sans poussière (une salle de bain après une douche chaude : la vapeur a fait tomber la poussière).</div><button class="big alt" type="button" id="lr">RECOMMENCER</button>'}`
    const b = B('#lv'); if (b) b.onclick = () => { n++; C.bip(n === ET[etape] ? 1046 : 520, .06); if (n >= ET[etape]) { etape++; n = 0; C.bip(660, .25) } w() }
    const r = B('#lr'); if (r) r.onclick = () => { etape = 0; n = 0; w() }
  }
  w()
}

export function setProg(p) { PROG = p || {} }
