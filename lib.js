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
/* la base partagée (Firebase) : nos données vivent dans un « espace » dont la clé n'est écrite nulle part dans le code.
   Elle arrive avec le lien envoyé (…/#k=CLÉ), puis reste sur l'appareil. Sans clé, le site garde tout sur l'appareil. */
function spaceKey() {
  try {
    const m = location.hash.match(/(?:^#|&)k=([A-Za-z0-9_-]{20,})/)
    if (m) { localStorage.setItem('nj-espace', m[1]); history.replaceState(null, '', location.pathname + location.search + location.hash.replace(/(^#|&)k=[A-Za-z0-9_-]+/, '').replace(/^#&?$/, '')) }
    return localStorage.getItem('nj-espace')
  } catch (e) { return null }
}
async function firebaseDB() {
  const key = spaceKey(); if (!FB || !key) return null
  const V = 'https://www.gstatic.com/firebasejs/10.12.2/'
  const { initializeApp } = await import(V + 'firebase-app.js')
  const F = await import(V + 'firebase-firestore.js')
  const db = F.initializeFirestore(initializeApp(FB), { localCache: F.persistentLocalCache() })
  const clean = o => JSON.parse(JSON.stringify(o))
  return {
    collection(col) {
      const ref = F.collection(db, 'espaces', key, col)
      return {
        onSnapshot: (cb, err) => F.onSnapshot(ref, s => cb({ docs: s.docs.map(d => ({ id: d.id, data: () => d.data() })) }), err),
        doc: id => { const r = id ? F.doc(ref, id) : F.doc(ref); return { set: o => F.setDoc(r, clean(o)), update: p => F.updateDoc(r, clean(p)) } }
      }
    }
  }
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
  try { const r = await fetch('https://ntfy.sh/', { method: 'POST', body: JSON.stringify(body) }); return r.ok } catch (e) { return false }
}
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
