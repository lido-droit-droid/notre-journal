// Les photos en pleine qualité : l'image d'origine (jusqu'à 4032 px, JPEG 0,92) découpée en morceaux dans « photos_hd »,
// parce qu'un document de la base ne peut pas dépasser 1 Mo. La photo garde aussi sa version réduite pour tout le reste.
export async function hdEncode(file, max = 4032, q = .92) {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => createImageBitmap(file))
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas')
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height)
  return c.toDataURL('image/jpeg', q)
}
// morceaux petits : un gros envoi qui échoue sur un réseau lent bloque tous les envois suivants du téléphone
const TAILLE = 200000
export async function hdSave(db, data) { if (!db || !data) return {}
  const key = 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), n = Math.ceil(data.length / TAILLE)
  for (let i = 0; i < n; i++) await db.collection('photos_hd').doc(key + '_' + i).set({ d: data.slice(i * TAILLE, (i + 1) * TAILLE), i, at: Date.now() })
  return { hd: key, hdn: n } }
const CACHE = {}
export async function hdGet(db, p) { if (!db || !p || !p.hd || !p.hdn) return ''; if (CACHE[p.hd]) return CACHE[p.hd]
  try { const parts = await Promise.all(Array.from({ length: p.hdn }, (_, i) => db.collection('photos_hd').doc(p.hd + '_' + i).get())); const s = parts.map(x => x ? (x.d || (x.data && x.data().d) || '') : '').join(''); if (!s.startsWith('data:image')) return ''; return CACHE[p.hd] = s } catch (e) { return '' } }
