// Photos géolocalisées : compression, lecture du GPS dans la photo, enregistrement, lecture en pleine taille.
import { store, who } from './lib.js?v=19'

// réduit la photo (bord le plus long 1600 px) + une vignette de 220 px
export async function compress(file) {
  const url = URL.createObjectURL(file)
  try {
    const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url })
    const out = (max, q) => { const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)); const c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', q) }
    let img = out(1600, .8); if (img.length > 700000) img = out(1280, .72); if (img.length > 700000) img = out(1024, .68)
    return { img, th: out(220, .7), w: im.naturalWidth, h: im.naturalHeight }
  } finally { URL.revokeObjectURL(url) }
}

// lit la position GPS et la date dans les métadonnées EXIF d'un JPEG (quand le téléphone les a gardées)
export async function exif(file) {
  try {
    const b = new DataView(await file.slice(0, 256 * 1024).arrayBuffer())
    if (b.getUint16(0) !== 0xFFD8) return {}
    let o = 2
    while (o < b.byteLength - 4) {
      const m = b.getUint16(o), len = b.getUint16(o + 2)
      if (m === 0xFFE1 && b.getUint32(o + 4) === 0x45786966) return readTiff(b, o + 10)
      o += 2 + len
    }
  } catch (e) { }
  return {}
}
function readTiff(b, t) {
  const le = b.getUint16(t) === 0x4949, u16 = p => b.getUint16(p, le), u32 = p => b.getUint32(p, le)
  const ifd = p => { const n = u16(p), o = {}; for (let i = 0; i < n; i++) { const e = p + 2 + i * 12; o[u16(e)] = { type: u16(e + 2), count: u32(e + 4), at: e + 8 } } return o }
  const val = en => en.count * ({ 1: 1, 2: 1, 3: 2, 4: 4, 5: 8 }[en.type] || 1) > 4 ? t + u32(en.at) : en.at
  const rats = en => { const p = val(en), r = []; for (let i = 0; i < en.count; i++) r.push(u32(p + i * 8) / (u32(p + i * 8 + 4) || 1)); return r }
  const str = en => { const p = val(en); let s = ''; for (let i = 0; i < en.count - 1; i++) s += String.fromCharCode(b.getUint8(p + i)); return s }
  const out = {}, I0 = ifd(t + u32(t + 4))
  if (I0[0x8769]) { const E = ifd(t + u32(I0[0x8769].at)); if (E[0x9003]) { const m = str(E[0x9003]).match(/(\d{4}):(\d\d):(\d\d)[ T](\d\d):(\d\d):?(\d\d)?/); if (m) { out.date = `${m[1]}-${m[2]}-${m[3]}`; out.ts = new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +(m[6] || 0)).getTime() } } }
  if (I0[0x8825]) {
    const G = ifd(t + u32(I0[0x8825].at))
    if (G[2] && G[4]) {
      const dms = a => a[0] + a[1] / 60 + a[2] / 3600
      let lat = dms(rats(G[2])), lng = dms(rats(G[4]))
      if (G[1] && String.fromCharCode(b.getUint8(G[1].at)) === 'S') lat = -lat
      if (G[3] && String.fromCharCode(b.getUint8(G[3].at)) === 'W') lng = -lng
      if (isFinite(lat) && isFinite(lng) && (lat || lng)) { out.lat = lat; out.lng = lng }
    }
  }
  return out
}

// nom du lieu à partir des coordonnées (OpenStreetMap / Nominatim)
export async function placeName(lat, lng) {
  try {
    const j = await (await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&accept-language=fr&lat=${lat}&lon=${lng}`)).json()
    const a = j.address || {}
    const nom = j.name || a.amenity || a.shop || a.tourism || a.leisure || ''
    const rue = [a.house_number, a.road || a.pedestrian || a.footway].filter(Boolean).join(' ')
    const ville = a.city_district || a.suburb || a.city || a.town || a.village || ''
    return [nom, rue, ville].filter(Boolean).filter((x, i, A) => A.indexOf(x) === i).join(' · ')
  } catch (e) { return '' }
}
// recherche d'une adresse ou d'un lieu
export async function geocode(q, near) {
  try {
    const v = near ? `&viewbox=${near[0] - .4},${near[1] + .3},${near[0] + .4},${near[1] - .3}` : ''
    const j = await (await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=6&accept-language=fr${v}&q=${encodeURIComponent(q)}`)).json()
    return (j || []).map(r => ({ name: r.display_name.split(',').slice(0, 3).join(','), lat: +r.lat, lng: +r.lon }))
  } catch (e) { return [] }
}

const rid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 10)
// enregistre : la vignette et les infos dans « photos », l'image en grand dans « photos_img »
export async function save(p) {
  if (!store.db) throw new Error('hors ligne')
  const id = rid()
  let hd = {}; if (p.file) { try { const H = await import('./hd.js?v=1'); hd = await H.hdSave(store.db, await H.hdEncode(p.file)) } catch (e) { hd = {} } }
  await store.db.collection('photos_img').doc(id).set({ img: p.img, by: who(), at: Date.now() })
  await store.db.collection('photos').doc(id).set({ by: who(), lat: +p.lat.toFixed(7), lng: +p.lng.toFixed(7), th: p.th, cap: (p.cap || '').slice(0, 300), place: (p.place || '').slice(0, 160), date: p.date || '', ts: p.ts || Date.now(), lieu: p.lieu || '', w: p.w || 0, h: p.h || 0, ...hd, at: Date.now() })
  return id
}
const full = {}
export async function fullImage(id) {
  if (full[id]) return full[id]
  try { const d = await store.db.collection('photos_img').doc(id).get(); return full[id] = (d && d.img) || '' } catch (e) { return '' }
}
export async function hide(id) { try { await store.db.collection('photos').doc(id).update({ gone: true }) } catch (e) { } }
