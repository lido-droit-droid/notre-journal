// Le site hors connexion. Ce fichier est généré par outils/gen-sw.py (ne pas le modifier à la main).
// Le téléphone garde une copie de toutes les pages, de tous les scripts et des bibliothèques (three.js, Firebase, polices).
// Les pages : la copie tout de suite, mise à jour en arrière-plan ; juste après une nouvelle version (?u=), le réseau d'abord.
// Les scripts versionnés (?v=) et les bibliothèques : la copie d'abord, le réseau seulement si elle manque.
// Les données (lettres, photos, chantier…) ne passent pas par ici : Firebase les garde lui-même sur le téléphone.
const FICHIERS = /*FICHIERS*/{}
const CDN = /*CDN*/[]
const APP = 'nj-app', LIB = 'nj-lib', MEDIA = 'nj-media'
const STATIQUES = /^(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/
const GSTATIC = /^https:\/\/www\.gstatic\.com\/(firebasejs|draco)\//
const IMAGES = /^(tiles\.openfreemap\.org|image\.tmdb\.org|covers\.openlibrary\.org|[a-z0-9-]+\.mzstatic\.com|dl\.polyhaven\.org|cdn\.polyhaven\.com|3d-api\.si\.edu|wsrv\.nl|server\.arcgisonline\.com|i\.ytimg\.com)$/
const base = new URL('./', self.location).href

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil((async () => {
  const c = await caches.open(APP), vieux = await (await c.match(base + '__empreintes'))?.json().catch(() => ({})) || {}
  const neuf = {}
  // seulement ce qui a changé depuis la dernière fois : le reste est déjà sur le téléphone
  // les scripts d'abord, les pages en dernier, et seulement si tout le reste est arrivé :
  // avec une mauvaise connexion, le téléphone garde l'ancienne version entière au lieu d'un mélange des deux
  const tous = Object.entries(FICHIERS), estPage = u => /\.html$/.test(u); let rate = 0
  for (const [u, h] of [...tous.filter(x => !estPage(x[0])), ...tous.filter(x => estPage(x[0]))]) { const url = base + u
    if (vieux[u] === h && await c.match(url)) { neuf[u] = h; continue }
    if (estPage(u) && rate) { if (vieux[u]) neuf[u] = vieux[u]; continue }
    try { const r = await delai(fetch(url, { cache: 'reload' }), 30000); if (r.ok) { await c.put(url, r); neuf[u] = h } } catch (x) { rate++; if (vieux[u]) neuf[u] = vieux[u] } }
  await c.put(base + '__empreintes', new Response(JSON.stringify(neuf)))
  if (rate) throw new Error('installation incomplète, reprise à la prochaine ouverture')
  const l = await caches.open(LIB); for (const u of CDN) { if (await l.match(u)) continue; try { const r = await fetch(u, { mode: u.includes('fonts.googleapis') ? 'no-cors' : 'cors' }); if (r.ok || r.type === 'opaque') await l.put(u, r) } catch (x) { } }
})()) })
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))

const delai = (p, ms) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error('lent')), ms))])
async function page(req) { const c = await caches.open(APP), u0 = new URL(req.url), cle = u0.origin + u0.pathname
  // le jeu : toujours la copie du téléphone si elle existe (elle va avec ses scripts) ; elle est remplacée à l'installation, quand tout est arrivé
  if (/\/jeu\.html$/.test(u0.pathname) && !u0.searchParams.has('u')) { const hit = await c.match(cle); if (hit) return hit }
  // réseau lent : la copie tout de suite, et la mise à jour en arrière-plan (sauf juste après une nouvelle version : ?u=)
  if (!u0.searchParams.has('u')) { const hit = (await c.match(cle)) || (cle.endsWith('/') && await c.match(cle + 'index.html')); if (hit) { fetch(req).then(r => { if (r.ok) c.put(cle, r) }).catch(() => { }); return hit } }
  try { const r = await delai(fetch(req), 4000); if (r.ok) c.put(new URL(req.url).origin + new URL(req.url).pathname, r.clone()); return r }
  catch (x) { const u = new URL(req.url), k = u.origin + u.pathname; return (await c.match(k)) || (await c.match(k.endsWith('/') ? k + 'index.html' : k, { ignoreSearch: true })) || (await c.match(base + 'index.html')) || new Response('Hors connexion', { status: 503 }) } }
async function fichier(req) { const c = await caches.open(APP), hit = await c.match(req); if (hit) return hit
  try { const r = await fetch(req); if (r.ok) c.put(req, r.clone()); return r } catch (x) { return (await c.match(req, { ignoreSearch: true })) || Response.error() } }
async function lib(req) { const c = await caches.open(LIB), hit = await c.match(req.url); if (hit) return hit
  const r = await fetch(req); if (r.ok || r.type === 'opaque') c.put(req.url, r.clone()); return r }
let nM = 0
async function media(req) { const c = await caches.open(MEDIA), hit = await c.match(req.url)
  const net = fetch(req).then(r => { if (r.ok && r.type !== 'opaque') { c.put(req.url, r.clone()); if (++nM % 40 === 0) ranger(c) } return r }).catch(() => null)
  return hit || (await net) || Response.error() }
async function ranger(c) { const k = await c.keys(); for (const x of k.slice(0, Math.max(0, k.length - 800))) await c.delete(x) }

self.addEventListener('fetch', e => { const req = e.request; if (req.method !== 'GET') return
  const u = new URL(req.url)
  if (u.origin === self.location.origin) { if (!u.pathname.startsWith(new URL(base).pathname)) return
    if (/version\.txt$|sw\.js$/.test(u.pathname)) return
    if (req.mode === 'navigate' || u.pathname.endsWith('.html') || u.pathname.endsWith('/')) return e.respondWith(page(req))
    return e.respondWith(fichier(req)) }
  if (STATIQUES.test(u.hostname) || GSTATIC.test(req.url)) return e.respondWith(lib(req))
  if (IMAGES.test(u.hostname) && req.destination !== 'document') return e.respondWith(media(req))
})
