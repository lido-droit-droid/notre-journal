// Le site hors connexion. Ce fichier est généré par outils/gen-sw.py (ne pas le modifier à la main).
// Le téléphone garde une copie de toutes les pages, de tous les scripts et des bibliothèques (three.js, Firebase, polices).
// Les pages : la copie tout de suite, mise à jour en arrière-plan ; juste après une nouvelle version (?u=), le réseau d'abord.
// Les scripts versionnés (?v=) et les bibliothèques : la copie d'abord, le réseau seulement si elle manque.
// Les données (lettres, photos, chantier…) ne passent pas par ici : Firebase les garde lui-même sur le téléphone.
const FICHIERS = {"atelier.js":"e0efad993c3a","atelier.js?v=7":"e0efad993c3a","cabine.html":"1bfdf015aaf7","cadeaux.html":"874ff4fb1df8","carnet-holo.js":"47ad3cd93c94","carnet-holo.js?v=23":"47ad3cd93c94","carnet.html":"487dc64564b0","carnet.js":"8e91eb9d8ccf","carnet.js?v=5":"8e91eb9d8ccf","carte.html":"f8b31b0262f2","catalogue.js":"22d09632437d","catalogue.js?v=4":"22d09632437d","chambre-cours.js":"f53a24a572c0","chambre-cours.js?v=1":"f53a24a572c0","chambre-lab.js":"436d96f6cfaa","chambre-lab.js?v=1":"436d96f6cfaa","chambre-noire.html":"e5ea521151b9","chambres.html":"e50e8e891acf","chat.js":"2a6289b216d1","chat.js?v=11":"2a6289b216d1","comptoir.html":"852ae687840e","cosmos.js":"4b3df574c4dd","cosmos.js?v=59":"4b3df574c4dd","cuisine.html":"f604fc0c8a2c","evan-films.js":"75c8ae9eaf1e","evan.js":"69d310eaa12c","evan.js?v=5":"69d310eaa12c","fabrique.js":"ea8bb3539734","fabrique.js?v=1":"ea8bb3539734","favicon.png":"d567fe3e9481","favicon.png?v=2":"d567fe3e9481","fx.js":"837a38610ee8","fx.js?v=13":"837a38610ee8","icon-180.png":"0ec1011bb3c6","icon-180.png?v=2":"0ec1011bb3c6","icon-192.png":"3ab3057cafd4","icon-512.png":"9a1dc9d0be77","index.html":"30b2bcb219c1","interstellar.html":"2c660dbac986","journal.html":"7ed4e6801a0a","lecteur.js":"8e49f3ab02b7","lecteur.js?v=11":"8e49f3ab02b7","lettre-holo.js":"af615fc01374","lettre-holo.js?v=7":"af615fc01374","lib.js":"5f6deb6810d1","lib.js?v=17":"5f6deb6810d1","magasin.html":"5747e80b8e2d","manifest.json":"edd8e9702152","materiaux.js":"fb11c26fa41a","materiaux.js?v=1":"fb11c26fa41a","mot-de-passe.html":"6d371a08d6de","motion.js":"4b20d05f2719","motion3d.js":"6cb07d761b09","musique.html":"322f1277dd4b","nana.js":"29924a34e77f","nettoyage.html":"3efbc280738c","photos-lib.js":"690bc719d7fb","photos-lib.js?v=7":"690bc719d7fb","photos.html":"fbe982d31252","plane3d.js":"e6736468a3af","postale-recto.jpg":"51de88c7f838","postale-recto.jpg?v=4":"51de88c7f838","postale-timbre.jpg":"9e8cd3c0915c","postale-verso.jpg":"b8e4161ed1fa","postale-verso.jpg?v=4":"b8e4161ed1fa","pour-toi.html":"93a59da932fc","salle.html":"5516d8dd81a3","sceau-96.png":"3cebadd0bfa1","sceau-96.png?v=1":"3cebadd0bfa1","secrets.js":"18c2d6982b1e","secrets.js?v=16":"18c2d6982b1e","signaler.js":"067bf62d1130","signaler.js?v=1":"067bf62d1130","stamps.js":"e0372a1a0182","studio.html":"f05c151321c5","titan.html":"30820881b973","tmdb.js":"ba47513d14f4","ui.css":"d6f2eae252b6","ui.css?v=2":"d6f2eae252b6","voiture.html":"4378e2c0fd13","vues.html":"7f31f1f4a41f"}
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
async function page(req) { const c = await caches.open(APP), u0 = new URL(req.url), cle = u0.origin + u0.pathname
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
