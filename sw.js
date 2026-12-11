// Le site hors connexion. Ce fichier est généré par outils/gen-sw.py (ne pas le modifier à la main).
// Le téléphone garde une copie de toutes les pages, de tous les scripts et des bibliothèques (three.js, Firebase, polices).
// Les pages : la copie tout de suite, mise à jour en arrière-plan ; juste après une nouvelle version (?u=), le réseau d'abord.
// Les scripts versionnés (?v=) et les bibliothèques : la copie d'abord, le réseau seulement si elle manque.
// Les données (lettres, photos, chantier…) ne passent pas par ici : Firebase les garde lui-même sur le téléphone.
const FICHIERS = {"astro-lib.js":"74c99e05ad1a","astro-lib.js?v=1":"74c99e05ad1a","atelier.js":"b6d102bf1ef9","atelier.js?v=9":"b6d102bf1ef9","cabine.html":"d82b695be5fa","cadeaux.html":"3c1c7f1a0ee4","carnet-holo.js":"b3111c40b812","carnet-holo.js?v=25":"b3111c40b812","carnet.html":"0a63f11b43ab","carnet.js":"d72bea6fd87c","carnet.js?v=7":"d72bea6fd87c","carte.html":"bd2b5665c058","catalogue.js":"22d09632437d","catalogue.js?v=4":"22d09632437d","chambre-cours.js":"f53a24a572c0","chambre-cours.js?v=1":"f53a24a572c0","chambre-gr.js":"35740986e9b3","chambre-gr.js?v=4":"35740986e9b3","chambre-lab.js":"d2700132c947","chambre-lab.js?v=2":"d2700132c947","chambre-noire.html":"11845e6a188b","chambres.html":"f04e19bdc59a","chat.js":"c59e90ad5167","chat.js?v=14":"c59e90ad5167","ciel-soir.js":"f5c5f52f9e91","ciel-soir.js?v=1":"f5c5f52f9e91","comptoir.html":"7434f54c9f33","cosmos.js":"3a20c917b8c3","cosmos.js?v=67":"3a20c917b8c3","cuisine.html":"a199efa931be","evan-films.js":"75c8ae9eaf1e","evan.js":"dea6cb70bddf","evan.js?v=7":"dea6cb70bddf","fabrique.js":"398e25f30829","fabrique.js?v=2":"398e25f30829","favicon.png":"d567fe3e9481","favicon.png?v=2":"d567fe3e9481","ferme.js":"e163fc5f239e","ferme.js?v=3":"e163fc5f239e","fx.js":"9f3b30e86283","fx.js?v=16":"9f3b30e86283","hd.js":"de3f419d2836","hd.js?v=1":"de3f419d2836","icon-180.png":"0ec1011bb3c6","icon-180.png?v=2":"0ec1011bb3c6","icon-192.png":"3ab3057cafd4","icon-512.png":"9a1dc9d0be77","index.html":"d7e4743adc03","interstellar.html":"3a0096d52194","jeu.html":"9481eab30582","journal.html":"fbf612b0601f","lecteur.js":"43f35a06112e","lecteur.js?v=13":"43f35a06112e","lettre-holo.js":"e8720d435027","lettre-holo.js?v=8":"e8720d435027","lib.js":"a8e4723e2013","lib.js?v=19":"a8e4723e2013","magasin.html":"28e0649124c9","manifest.json":"edd8e9702152","materiaux.js":"7327dbc9dae5","materiaux.js?v=2":"7327dbc9dae5","mot-de-passe.html":"dd5a8ce9f8a4","motion.js":"4eb55c300cbf","motion3d.js":"6cb07d761b09","musique.html":"29cfe1df80c4","nana.js":"29924a34e77f","nettoyage.html":"892c80894c40","photos-lib.js":"22e7edd30c4e","photos-lib.js?v=9":"22e7edd30c4e","photos.html":"ed147921879c","plane3d.js":"e6736468a3af","postale-recto.jpg":"51de88c7f838","postale-recto.jpg?v=4":"51de88c7f838","postale-timbre.jpg":"9e8cd3c0915c","postale-verso.jpg":"b8e4161ed1fa","postale-verso.jpg?v=4":"b8e4161ed1fa","pour-toi.html":"30ba4c74f1bf","salle.html":"42cb995a25be","sat-lib.js":"48d859c7b272","sat-lib.js?v=1":"48d859c7b272","sceau-96.png":"3cebadd0bfa1","sceau-96.png?v=1":"3cebadd0bfa1","secrets.js":"6b1082e95735","secrets.js?v=20":"6b1082e95735","signaler.js":"09bf037c0058","signaler.js?v=2":"09bf037c0058","stamps.js":"e0372a1a0182","studio.html":"b3915d83317c","titan.html":"481857f72be2","tmdb.js":"ba47513d14f4","ui.css":"d6f2eae252b6","ui.css?v=2":"d6f2eae252b6","voiture.html":"f8ed21a6e2aa","vues.html":"cd1616a8f9e0"}
const CDN = ["https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js","https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/environments/RoomEnvironment.js","https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/geometries/RoundedBoxGeometry.js","https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/meshopt_decoder.module.js","https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/DRACOLoader.js","https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js","https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/objects/Sky.js","https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/EffectComposer.js","https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/OutputPass.js","https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/RenderPass.js","https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/postprocessing/UnrealBloomPass.js","https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js","https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js","https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js","https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js","https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js","https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js","https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css","https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/4.7.1/maplibre-gl.min.js","https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/4.7.1/maplibre-gl.min.css","https://www.gstatic.com/draco/versioned/decoders/1.5.6/draco_decoder.js","https://www.gstatic.com/draco/versioned/decoders/1.5.6/draco_decoder.wasm","https://www.gstatic.com/draco/versioned/decoders/1.5.6/draco_wasm_wrapper.js","https://fonts.googleapis.com/css2?family=Archivo:ital,wdth,wght@0,62..125,400..900;1,62..125,400..700&family=IBM+Plex+Mono:wght@400;500;700&display=swap","https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@125,800;125,900&family=IBM+Plex+Mono:wght@500;700&family=Zen+Kurenaido&display=swap","https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=IBM+Plex+Mono:wght@400;500;700&display=swap","https://fonts.googleapis.com/css2?family=Zen+Old+Mincho:wght@400;500;700;900&family=Zen+Kaku+Gothic+New:wght@300;400;500;700;900&family=Yomogi&display=swap"]
const APP = 'nj-app', LIB = 'nj-lib', MEDIA = 'nj-media'
const STATIQUES = /^(cdn\.jsdelivr\.net|cdnjs\.cloudflare\.com|unpkg\.com|fonts\.googleapis\.com|fonts\.gstatic\.com)$/
const GSTATIC = /^https:\/\/www\.gstatic\.com\/(firebasejs|draco)\//
const IMAGES = /^(tiles\.openfreemap\.org|image\.tmdb\.org|covers\.openlibrary\.org|[a-z0-9-]+\.mzstatic\.com|dl\.polyhaven\.org|cdn\.polyhaven\.com|3d-api\.si\.edu|wsrv\.nl|server\.arcgisonline\.com|i\.ytimg\.com)$/
const base = new URL('./', self.location).href

self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil((async () => {
  const c = await caches.open(APP), vieux = await (await c.match(base + '__empreintes'))?.json().catch(() => ({})) || {}
  const neuf = {}
  // seulement ce qui a changé depuis la dernière fois : le reste est déjà sur le téléphone
  for (const [u, h] of Object.entries(FICHIERS)) { const url = base + u
    if (vieux[u] === h && await c.match(url)) { neuf[u] = h; continue }
    try { const r = await fetch(url, { cache: 'reload' }); if (r.ok) { await c.put(url, r); neuf[u] = h } } catch (x) { } }
  await c.put(base + '__empreintes', new Response(JSON.stringify(neuf)))
  const l = await caches.open(LIB); for (const u of CDN) { if (await l.match(u)) continue; try { const r = await fetch(u, { mode: u.includes('fonts.googleapis') ? 'no-cors' : 'cors' }); if (r.ok || r.type === 'opaque') await l.put(u, r) } catch (x) { } }
})()) })
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()))

const delai = (p, ms) => Promise.race([p, new Promise((_, j) => setTimeout(() => j(new Error('lent')), ms))])
async function page(req) { if (/\/jeu\.html$/.test(new URL(req.url).pathname)) { try { return await fetch(req, { cache: 'no-store' }) } catch (x) { } }
  const c = await caches.open(APP), u0 = new URL(req.url), cle = u0.origin + u0.pathname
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
