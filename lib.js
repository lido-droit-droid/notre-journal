// Shared helpers for Notre journal pages (data, names, clocks, sound, UI bits)
export const $ = s => document.querySelector(s)
export const pad = n => String(n).padStart(2, '0')
export const hm = (tz, d = new Date()) => new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(d)
export const dayShort = (d, tz = 'Europe/Paris') => new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short', timeZone: tz }).format(d)

export function toast(t) { const e = $('#toast'); if (!e) return; e.textContent = t; e.classList.add('on'); clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), 3200) }

export function clocks() {
  const tick = () => { const p = $('#cP'), t = $('#cT'); if (p) p.textContent = hm('Europe/Paris'); if (t) t.textContent = hm('Asia/Tokyo') }
  tick(); setInterval(tick, 10000)
}

/* data: claude db when available, otherwise this browser only */
const FB = { apiKey: 'AIzaSyC7mbPmjkl-O18s6mxRa2IRovY9UwbLiYM', authDomain: 'notre-journal-4ead7.firebaseapp.com', projectId: 'notre-journal-4ead7', storageBucket: 'notre-journal-4ead7.firebasestorage.app', messagingSenderId: '148745888574', appId: '1:148745888574:web:2fc9ab6856ddac69f2826f' }
export const store = { me: 'moi', owner: true, db: null, user: null, names: {}, ready: null }
store.ready = (async () => {
  await null
  if (window.claude && window.claude.use) {
    try { store.user = await window.claude.use('user') } catch (e) { }
    try { store.db = await window.claude.use('db') } catch (e) { }
  }
  if (store.user) { try { store.me = (await store.user.id()) || 'moi' } catch (e) { } try { store.owner = (await store.user.isOwner()) ?? true } catch (e) { } }
  if (!store.db) { try { store.db = await firebaseDB() } catch (e) { console.warn('base partagée indisponible', e) } }
})()
/* la base partagée (Firebase), protégée par notre mot de passe.
   Le mot de passe n'est écrit nulle part : il sert à calculer (PBKDF2, 150 000 tours) la clé de notre espace.
   Un mauvais mot de passe mène à un espace qui n'existe pas : le site le refuse. La clé reste ensuite sur l'appareil. */
const V = 'https://www.gstatic.com/firebasejs/10.12.2/'
let FS = null
async function fs() {
  if (FS) return FS
  const { initializeApp, getApps, getApp } = await import(V + 'firebase-app.js'), F = await import(V + 'firebase-firestore.js')
  // une seule base par page, même si deux versions de ce fichier sont chargées
  if (window.__njFS) return FS = window.__njFS
  const app = getApps().length ? getApp() : initializeApp(FB)
  let db; try { db = F.initializeFirestore(app, { localCache: F.persistentLocalCache({ tabManager: F.persistentMultipleTabManager() }) }) } catch (e) { try { db = F.initializeFirestore(app, { localCache: F.persistentLocalCache() }) } catch (e2) { db = F.getFirestore(app) } }
  return FS = window.__njFS = { F, db }
}
async function derive(pw) {
  const enc = new TextEncoder(), k = await crypto.subtle.importKey('raw', enc.encode(pw.normalize('NFC')), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode('notre-journal · paris ⇄ tokyo'), iterations: 150000 }, k, 256)
  return btoa(String.fromCharCode(...new Uint8Array(bits))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
const ls2 = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v) } catch (e) { return null } }
function gate() {
  const setup = /[?&]nouveau\b/.test(location.search)
  return new Promise(done => {
    const o = document.createElement('div'); o.id = 'nj-gate'
    o.innerHTML = `<style>#nj-gate{position:fixed;inset:0;z-index:2147483646;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 50% 30%,#1a1040,#04030c 70%);color:#ece8ff;font:500 12px 'IBM Plex Mono',monospace;text-transform:uppercase;letter-spacing:.04em}
#nj-gate .b{width:min(380px,88vw);text-align:center}#nj-gate h1{margin:0 0 6px;font:900 clamp(30px,8vw,46px)/.95 Archivo,sans-serif;font-stretch:125%;letter-spacing:-.03em;color:#fff}
#nj-gate p{margin:0 0 22px;color:rgba(236,232,255,.6);line-height:1.6}#nj-gate i{display:block;width:8px;height:8px;margin:0 auto 18px;border-radius:50%;background:#ff2a3a;box-shadow:0 0 12px #ff2a3a}
#nj-gate input{display:block;width:100%;margin:0 0 10px;padding:14px;background:rgba(255,255,255,.05);border:1px solid rgba(180,155,255,.45);color:#fff;font:400 16px Archivo,sans-serif;text-align:center;border-radius:0}
#nj-gate button{width:100%;padding:14px;border:0;background:linear-gradient(#ff4d5b,#ff2a3a);color:#fff;font:700 12px 'IBM Plex Mono',monospace;letter-spacing:.08em;cursor:pointer}#nj-gate .e{min-height:18px;margin-top:12px;color:#ff8a94}</style>
<form class="b"><img src="sceau-96.png?v=1" alt="" style="width:52px;height:52px;display:block;margin:0 auto 16px"><h1>AKAI ITO</h1><div style="margin:-2px 0 14px;font:500 15px \'IBM Plex Mono\',monospace;letter-spacing:.3em;color:#ff5a68">赤い糸 · PARIS ⇄ TOKYO</div>${!setup && matchMedia('(max-width: 760px)').matches ? '<p style="color:#ffcf7a;margin-bottom:10px">La première fois, ouvre-moi plutôt sur un ordinateur : c’est là que c’est le plus beau.</p>' : ''}<p>${setup ? 'Choisis le mot de passe du site. Il ne sera écrit nulle part : garde-le bien, et donne-le à Evan de vive voix ou dans un message à part.' : 'Ce site est à nous deux. Entre notre mot de passe.'}</p>
<input type="text" name="username" autocomplete="username" value="akai-ito" readonly tabindex="-1" aria-hidden="true" style="position:absolute;opacity:0;width:1px;height:1px;pointer-events:none"><input type="password" name="password" id="g1" autocomplete="${setup ? 'new-password' : 'current-password'}" placeholder="Mot de passe" required minlength="${setup ? 8 : 1}">${setup ? '<input type="password" id="g2" autocomplete="new-password" placeholder="Encore une fois" required>' : ''}
<button type="submit">${setup ? 'CRÉER NOTRE ESPACE' : 'ENTRER'}</button><div class="e"></div></form>`
    document.documentElement.appendChild(o)
    const err = t => o.querySelector('.e').textContent = t, btn = o.querySelector('button')
    o.querySelector('form').onsubmit = async e => {
      e.preventDefault(); const pw = o.querySelector('#g1').value
      if (setup && pw !== o.querySelector('#g2').value) return err('Les deux mots de passe sont différents.')
      if (setup && pw.length < 8) return err('Au moins 8 caractères.')
      btn.disabled = true; err(''); btn.textContent = '…'
      try {
        const key = await derive(pw), { F, db } = await fs(), ref = F.doc(db, 'espaces', key, 'meta', 'cle')
        if (setup) await F.setDoc(ref, { creee: Date.now() })
        else { const d = await F.getDocFromServer(ref).catch(() => F.getDoc(ref)); if (!d.exists()) { btn.disabled = false; btn.textContent = 'ENTRER'; return err('Ce n’est pas le bon mot de passe.') } }
        ls2('nj-cle', key); if (setup) history.replaceState(null, '', location.pathname)
        o.remove(); done(key)
      } catch (x) { btn.disabled = false; btn.textContent = setup ? 'CRÉER NOTRE ESPACE' : 'ENTRER'; err('Pas de connexion. Réessaie.') }
    }
    setTimeout(() => o.querySelector('#g1').focus(), 50)
  })
}
// lire un document : le serveur s'il répond vite, sinon la copie gardée sur le téléphone
async function lit(F, r) { const data = d => d && d.exists() ? d.data() : null
  try { return data(await Promise.race([F.getDoc(r), new Promise((_, j) => setTimeout(() => j(new Error('lent')), navigator.onLine === false ? 0 : 3000))])) }
  catch (e) { try { return data(await F.getDocFromCache(r)) } catch (e2) { return null } } }
async function firebaseDB() {
  if (/[?&]sortir\b/.test(location.search)) { try { localStorage.removeItem('nj-cle') } catch (e) { } history.replaceState(null, '', location.pathname) }
  let key = /[?&]nouveau\b/.test(location.search) ? null : ls2('nj-cle')
  const stored = !!key
  if (!key) key = await gate()
  const { F, db } = await fs()
  // si le mot de passe a été changé ailleurs, cet appareil redemande le nouveau
  if (stored && key !== 'essai-claude-verification-2026') F.getDocFromServer(F.doc(db, 'espaces', key, 'meta', 'cle')).then(d => { if (d.exists() && d.data().moved) { try { localStorage.removeItem('nj-cle') } catch (e) { } location.reload() } }).catch(() => { })
  const clean = o => JSON.parse(JSON.stringify(o))
  // hors connexion ou réseau lent : l'écriture est déjà enregistrée sur le téléphone, elle partira toute seule au retour du réseau.
  // On n'attend donc pas la réponse du serveur plus d'une seconde et demie (une vraie erreur arrive avant).
  const ecrit = w => { w.catch(() => { }); return Promise.race([w, new Promise(r => setTimeout(r, 1500))]) }
  return {
    collection(col) {
      const ref = F.collection(db, 'espaces', key, col)
      return {
        onSnapshot: (cb, err) => F.onSnapshot(ref, s => cb({ docs: s.docs.filter(d => !d.data().hidden).map(d => ({ id: d.id, data: () => d.data() })) }), err),
        doc: id => { const r = id ? F.doc(ref, id) : F.doc(ref); return { id: r.id, set: o => ecrit(F.setDoc(r, clean(o))), update: p => ecrit(F.updateDoc(r, clean(p))), get: () => lit(F, r) } }
      }
    }
  }
}

/* changer le mot de passe : tout est recopié dans le nouvel espace, puis cet appareil passe dessus */
const COLS = ['photos_hd','chambre','chambre_poses','chambre_img','chambre_tirages','chambre_gr','chambre_gr_img','appels','appels_son','arrosage','chat_img','courses','cuisine_cachettes','cuisine_objets','cuisine_place','photo_coms','plats','plats_img','playlists','recettes','reglages','repertoire','studio','creneaux','anneaux','answers','attente','avis','capsules','cassettes','clips','details','ecoutes','ensemble','ensemble_mots','ensemble_pos','exquis','fav4','films','gift','goodnights','kissa_cartes','kissa_rdv','kissa_soir','lecture','letters','lieux','livres','marques','moods','pings','places','planes','plays','polaroids','portrait','prefs','skies','songs','soulignes','sounds','strips','theirs','vhs','vues','vues_rep','yt','yt2','photos','photos_img','kissa_platine','chat','trouvailles','cadeaux','voeux','tanzaku','voyages','route','valise','paresoleil','etapes','depenses','afaire','resas','chat_fond']
export async function changePassword(pw, step) {
  const old = ls2('nj-cle'); if (!old) throw new Error('ici, le site n’est pas ouvert')
  const nk = await derive(pw), { F, db } = await fs()
  if (nk === old) throw new Error('c’est déjà le mot de passe actuel')
  const ref = F.doc(db, 'espaces', nk, 'meta', 'cle')
  const ex = await F.getDocFromServer(ref).catch(() => null); if (ex && ex.exists()) throw new Error('ce mot de passe est déjà pris')
  let n = 0
  for (const col of COLS) {
    const s = await F.getDocsFromServer(F.collection(db, 'espaces', old, col)).catch(() => F.getDocs(F.collection(db, 'espaces', old, col)))
    for (const d of s.docs) { await F.setDoc(F.doc(db, 'espaces', nk, col, d.id), d.data()); n++; step && step(n) }
  }
  await F.setDoc(ref, { creee: Date.now(), recopie: n })
  await F.updateDoc(F.doc(db, 'espaces', old, 'meta', 'cle'), { moved: true }).catch(() => F.setDoc(F.doc(db, 'espaces', old, 'meta', 'cle'), { moved: true }))
  ls2('nj-cle', nk); return n
}

/* faire le ménage : masque (sans rien détruire) tout ce qu'une personne a ajouté, ou le fait réapparaître */
const SKIP = ['yt', 'yt2', 'photos_img']
const label = d => d.title || d.name || d.text || d.cap || d.place || d.note || d.review || d.titre || ''
export async function inventory(person) {
  const { F, db } = await fs(), key = ls2('nj-cle'); if (!key) throw new Error('ici, le site n’est pas ouvert')
  const out = []
  for (const col of COLS) {
    if (SKIP.includes(col)) continue
    const s = await F.getDocsFromServer(F.collection(db, 'espaces', key, col)).catch(() => null); if (!s) continue
    for (const d of s.docs) { const x = d.data(), who_ = x.by || x.from || ''; if (who_ === person) out.push({ col, id: d.id, hidden: !!x.hidden, label: String(label(x)).slice(0, 80), at: x.at || x.sentAt || 0 }) }
  }
  return out
}
export async function remove(col, id) { if (store.db) { await store.db.collection(col).doc(id).update({ hidden: true }); return } const k = 'nj-' + col; try { const a = JSON.parse(localStorage.getItem(k)) || []; localStorage.setItem(k, JSON.stringify(a.filter(x => x.id !== id))); watch._local && watch._local[col] && watch._local[col].cb(watch._local[col].read()) } catch (e) { } }
export async function setHidden(items, hidden, step) {
  const { F, db } = await fs(), key = ls2('nj-cle'); let n = 0
  for (const it of items) { await F.updateDoc(F.doc(db, 'espaces', key, it.col, it.id), { hidden }).catch(() => { }); n++; step && step(n) }
  return n
}
/* who is on this device: Lina (Paris) or Evan (Tokyo). The shared version knows from the account; elsewhere it is chosen once in the bell panel */
export const NAME = { lina: 'Lina', evan: 'Evan' }
const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v) } catch (e) { return null } }
export const who = () => { const w = ls('nj-who'); return w === 'lina' || w === 'evan' ? w : (store.owner ? 'lina' : 'evan') }
export const setWho = w => ls('nj-who', w)
export const otherWho = () => who() === 'lina' ? 'evan' : 'lina'
export const myCity = () => who() === 'lina' ? 'Paris' : 'Tokyo'

/* phone notifications through ntfy.sh (free, no account): each of you subscribes to your own topic in the ntfy app */
const NTFY_DEFAULT = 'pte24abe26af42'
export const ntfyBase = () => ls('nj-ntfy') || NTFY_DEFAULT
export const setNtfyBase = v => ls('nj-ntfy', v && v !== NTFY_DEFAULT ? v : null)
export const topicOf = w => ntfyBase() + '-' + w
export const notifOn = () => ls('nj-notif') !== 'off'
export const setNotifOn = on => ls('nj-notif', on ? null : 'off')
export async function notify({ to = otherWho(), title, message, tags = [], at = 0, page = '' }) {
  if (!notifOn() || !title) return false
  if (at && at - Date.now() > 3 * 86400e3 - 60e3) return false
  const body = { topic: topicOf(to), title: String(title).slice(0, 120), message: String(message || '').slice(0, 300), tags }
  if (at && at - Date.now() > 20e3) body.delay = String(Math.round(at / 1000))
  if (page && /^https:$/.test(location.protocol) && !/claudeusercontent|claude\.ai/.test(location.hostname)) { try { body.click = new URL(page, location.href).href } catch (e) { } }
  try { const r = await fetch('https://ntfy.sh/', { method: 'POST', body: JSON.stringify(body) }); return r.ok } catch (e) { enAttente(body); return false }
}
// une notification qui n'a pas pu partir (pas de réseau) attend sur le téléphone, et part au retour du réseau
function enAttente(b) { try { const q = JSON.parse(localStorage.getItem('nj-ntfy-file') || '[]'); q.push({ ...b, t: Date.now() }); localStorage.setItem('nj-ntfy-file', JSON.stringify(q.slice(-30))) } catch (e) { } }
async function vider() { let q; try { q = JSON.parse(localStorage.getItem('nj-ntfy-file') || '[]') } catch (e) { return } if (!q.length) return; localStorage.setItem('nj-ntfy-file', '[]')
  for (const { t, ...b } of q) { if (Date.now() - t > 2 * 86400e3) continue; try { await fetch('https://ntfy.sh/', { method: 'POST', body: JSON.stringify(b) }) } catch (e) { enAttente(b) } } }
try { addEventListener('online', vider); setTimeout(vider, 4000) } catch (e) { }
export async function resolveNames(ids) {
  if (!store.user || !store.user.profiles) return
  try { const ps = await store.user.profiles([...new Set(ids.concat([store.me]))]); for (const id in ps) { const n = ((ps[id] && ps[id].name) || '').split(' ')[0]; if (n) store.names[id] = n } } catch (e) { }
}
export const nameOf = id => store.names[id] || (id === store.me ? 'moi' : 'toi')

export function watch(col, cb) {
  if (store.db) { store.db.collection(col).onSnapshot(s => cb(s.docs.map(d => ({ id: d.id, ...d.data() }))), () => { }); return }
  const k = 'nj-' + col, read = () => { try { return JSON.parse(localStorage.getItem(k)) || [] } catch (e) { return [] } }
  cb(read()); addEventListener('storage', e => { if (e.key === k) cb(read()) })
  watch._local = watch._local || {}; watch._local[col] = { k, read, cb }
}
export async function add(col, obj) {
  if (store.db) { await store.db.collection(col).doc().set(obj); return }
  const L = watch._local[col]; const a = L.read(); a.push({ id: Math.random().toString(36).slice(2), ...obj }); try { localStorage.setItem(L.k, JSON.stringify(a)) } catch (e) { } L.cb(a)
}
export async function update(col, id, patch) {
  if (store.db) { await store.db.collection(col).doc(id).update(patch); return }
  for (const k of Object.keys(patch)) if (k.includes('.')) delete patch[k]
  const L = watch._local[col]; const a = L.read(); const x = a.find(y => y.id === id); if (x) Object.assign(x, patch); try { localStorage.setItem(L.k, JSON.stringify(a)) } catch (e) { } L.cb(a)
}
export const errMsg = e => e && e.code === 'invalid_argument' ? 'Lecture seule : il faut être invité·e comme éditeur.' : 'L’enregistrement a échoué, réessaie.'
export const safeLink = u => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : '' } catch (e) { return '' } }

/* small sound kit */
let AC = null
const ac = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); return AC } catch (e) { return null } }
export const sfx = {
  tick() { const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.frequency.value = 1800; g.gain.setValueAtTime(.05, a.currentTime); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + .05); o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + .06) },
  thump() { const a = ac(); if (!a) return; const o = a.createOscillator(), g = a.createGain(); o.frequency.setValueAtTime(120, a.currentTime); o.frequency.exponentialRampToValueAtTime(45, a.currentTime + .2); g.gain.setValueAtTime(.4, a.currentTime); g.gain.exponentialRampToValueAtTime(.001, a.currentTime + .25); o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + .3) },
  crackle(on) {
    const a = ac(); if (!a) return
    if (!on) { if (sfx._cr) { sfx._cr.g.gain.setTargetAtTime(0, a.currentTime, .2); const s = sfx._cr.s; setTimeout(() => { try { s.stop() } catch (e) { } }, 800); sfx._cr = null } return }
    if (sfx._cr) return
    const n = a.sampleRate * 2, b = a.createBuffer(1, n, a.sampleRate), x = b.getChannelData(0)
    for (let i = 0; i < n; i++) x[i] = Math.random() < .0009 ? (Math.random() * 2 - 1) * .9 : (Math.random() * 2 - 1) * .012
    const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = b; s.loop = true; f.type = 'highpass'; f.frequency.value = 900; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(a.destination); s.start(); g.gain.setTargetAtTime(.5, a.currentTime, .3); sfx._cr = { s, g }
  }
}

/* deterministic palette + hash for generated covers */
export function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) } return h >>> 0 }
export const PALETTES = [
  ['#d63a2b', '#f3e7d3', '#1c1c1e'], ['#1f2d63', '#f2c9b8', '#fbf8f1'], ['#24503c', '#e9dcc2', '#d63a2b'], ['#f0b429', '#1c1c1e', '#f6f1e7'],
  ['#e8a0b4', '#2b2a6b', '#fdf6ee'], ['#0f3b46', '#e7b35a', '#f4efe6'], ['#b23a6f', '#f7d9a8', '#1b1b1f'], ['#c9d6e8', '#1d2a44', '#e2563d'],
  ['#2f2a26', '#d9c3a0', '#e94f37'], ['#9bb59a', '#1f2b22', '#f8f1e4']
]
export function grain(g, w, h, a = .06) { for (let i = 0; i < w * h / 18; i++) { g.fillStyle = Math.random() < .5 ? `rgba(0,0,0,${Math.random() * a})` : `rgba(255,255,255,${Math.random() * a})`; g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5) } }
export function fitText(g, text, maxW, size, font) { let s = size; g.font = font.replace('$', s); while (g.measureText(text).width > maxW && s > 12) { s -= 2; g.font = font.replace('$', s) } return s }
export function wrap(g, text, maxW) { const out = []; let line = ''; for (const w of String(text).split(/\s+/)) { const t = line ? line + ' ' + w : w; if (g.measureText(t).width > maxW && line) { out.push(line); line = w } else line = t } if (line) out.push(line); return out }
