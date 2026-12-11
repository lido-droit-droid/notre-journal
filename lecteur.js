// Morceaux complets : on retrouve chaque morceau sur YouTube et on le joue dans un petit lecteur visible.
// Si on ne trouve rien, la page retombe sur l'extrait de 30 s d'iTunes.
// Sans pub : on essaie d'abord le son seul, par Invidious (pas de pub, pas de vidéo). Sinon le lecteur YouTube, qui se coupe pendant les pubs.
import { store, watch, add, who } from './lib.js?v=19'

const KEY = 'AIzaSyC7mbPmjkl-O18s6mxRa2IRovY9UwbLiYM'   // clé du projet : il faut que « YouTube Data API v3 » y soit activée
const PIPED = ['https://pipedapi.kavin.rocks', 'https://pipedapi.adminforge.de', 'https://api.piped.private.coffee']
const INV = ['https://inv.nadeko.net', 'https://invidious.nerdvpn.de', 'https://yewtu.be']

let mem = {}; try { mem = JSON.parse(localStorage.getItem('nj-yt2') || '{}') } catch (e) { }
const keep = () => { try { localStorage.setItem('nj-yt2', JSON.stringify(mem)) } catch (e) { } }
store.ready.then(() => watch('yt2', a => { a.forEach(x => { if (x && x.k && x.v) mem[x.k] = x }); keep() })).catch(() => { })

export const keyOf = r => String(r.trackId || r.id || ((r.artist || '') + '|' + (r.title || '')).toLowerCase())
const norm = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, ' ')

function rank(items, r) {   // items : [{v, title, ch}]
  const t = norm(r.title).split(' ').filter(w => w.length > 2), a = norm(r.artist).trim().split(/ +/).filter(Boolean).join(' ')
  return items.map(it => {
    const T = norm(it.title).replace(/ +/g, ' '), C = norm(it.ch).replace(/ +/g, ' ')
    const hitA = a && (C.includes(a) || T.includes(a)), tw = t.filter(w => T.includes(w)).length
    let s = tw * 2
    if (hitA) s += 4; else s -= 8
    if (hitA && / topic$/.test(C)) s += 4
    if (t.length && !tw) s -= 8
    if (/live|cover|karaoke|remix|reaction|lyrics?|instrumental|sped up|slowed/.test(T) && !/live|remix/.test(norm(r.title))) s -= 3
    return { ...it, s }
  }).filter(x => x.s > 0).sort((x, y) => y.s - x.s).map(x => x.v)
}
async function viaAPI(q, r) {
  const u = `https://www.googleapis.com/youtube/v3/search?part=snippet&type=video&videoEmbeddable=true&maxResults=6&q=${encodeURIComponent(q)}&key=${KEY}`
  const j = await (await fetch(u)).json(); if (!j.items) throw new Error('api')
  return rank(j.items.map(i => ({ v: i.id.videoId, title: i.snippet.title, ch: i.snippet.channelTitle })), r)
}
async function viaPiped(q, r) {
  for (const h of PIPED) {
    try {
      const j = await (await fetch(`${h}/search?q=${encodeURIComponent(q)}&filter=music_songs`, { signal: AbortSignal.timeout(6000) })).json()
      const it = (j.items || []).filter(x => x.url && x.url.includes('v=')).map(x => ({ v: x.url.split('v=')[1].slice(0, 11), title: x.title, ch: (x.uploaderName || '') + ' - Topic' }))
      if (it.length) return rank(it, r)
    } catch (e) { }
  }
  throw new Error('piped')
}
async function viaInv(q, r) {
  for (const h of INV) {
    try {
      const j = await (await fetch(`${h}/api/v1/search?type=video&q=${encodeURIComponent(q)}`, { signal: AbortSignal.timeout(6000) })).json()
      const it = (Array.isArray(j) ? j : []).filter(x => x.videoId).map(x => ({ v: x.videoId, title: x.title, ch: x.author || '' }))
      if (it.length) return rank(it, r)
    } catch (e) { }
  }
  throw new Error('inv')
}
const pending = {}
export function findVideos(r) {
  const k = keyOf(r)
  if (mem[k]) return Promise.resolve(mem[k].v)
  if (pending[k]) return pending[k]
  const q = `${r.artist || ''} ${r.title || ''}`.trim()
  return pending[k] = (async () => {
    let v = []
    for (const f of [viaAPI, viaPiped, viaInv]) { try { v = (await f(q, r)).slice(0, 4); if (v.length) break } catch (e) { } }
    delete pending[k]
    if (!v.length) return []
    mem[k] = { k, v, t: r.title || '', a: r.artist || '' }; keep()
    try { if (store.db) await store.db.collection('yt2').doc(k.replace(/[\/]/g, '_').slice(0, 120)).set(mem[k]) } catch (e) { }
    return v
  })()
}
// on cherche tout à l'avance, doucement, pour que le morceau parte tout de suite au clic
export async function prefetch(list) { for (const r of list) { if (!mem[keyOf(r)]) { await findVideos(r); await new Promise(s => setTimeout(s, 400)) } } }

/* ---------- le lecteur YouTube (un seul par page) ---------- */
let api = null, ytp = null, ready = null, cur = null
const loadAPI = () => api || (api = new Promise(res => {
  const prev = window.onYouTubeIframeAPIReady; window.onYouTubeIframeAPIReady = () => { prev && prev(); res() }
  const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.append(s)
}))
export function mount(host) {
  if (ready) return ready
  return ready = loadAPI().then(() => new Promise(res => {
    const d = document.createElement('div'); host.append(d)
    ytp = new YT.Player(d, {
      width: '100%', height: '100%', host: 'https://www.youtube-nocookie.com',
      playerVars: { playsinline: 1, controls: 0, rel: 0, disablekb: 1, iv_load_policy: 3, fs: 0, origin: location.origin },
      events: { onReady: () => { window.__yt = ytp; const f = host.querySelector('iframe'); if (f) f.setAttribute('allow', 'autoplay; encrypted-media'); res(ytp) }, onStateChange: e => cur && cur._state(e.data), onError: e => cur && cur._err(e.data) }
    })
  }))
}

// un objet qui se comporte comme un élément <audio>, pour changer le moins de code possible dans les pages
class Track {
  constructor(ids, rec) { this.ids = ids; this.rec = rec || {}; this.logged = false; this.i = 0; this.paused = true; this.onended = null; this.onblocked = null; this._start = 0; this._vol = 1 }
  play() {
    if (!ytp) return Promise.reject(new Error('pas de lecteur'))
    if (cur !== this) { if (cur) cur.paused = true; cur = this; ytp.setVolume(this._vol * 100); ytp.loadVideoById({ videoId: this.ids[this.i], startSeconds: this._start }) }
    else ytp.playVideo()
    return new Promise((res, rej) => {
      this._res = res; this._rej = rej
      clearTimeout(this._to); let last = .2, tries = 0
      const check = () => {
        if (!this._rej) return
        const t = ytp.getCurrentTime ? ytp.getCurrentTime() : 0
        if (t > last + .3 && tries < 12) { last = t; tries++; try { ytp.mute() } catch (e) { } this._pub = true; this._to = setTimeout(check, 2500); return }   // ça avance : une pub passe avant le morceau, on coupe le son et on attend
        const r = this._rej; this._res = this._rej = null; this.paused = true; this.onblocked && this.onblocked(); r(new Error('bloqué'))
      }
      this._to = setTimeout(check, 4000)
    })
  }
  pause() { if (cur === this && ytp) ytp.pauseVideo(); this.paused = true }
  stop() { if (cur === this && ytp) ytp.stopVideo(); this.paused = true }
  get currentTime() { return cur === this && ytp && ytp.getCurrentTime ? ytp.getCurrentTime() : this._start }
  set currentTime(v) { if (cur === this && ytp) ytp.seekTo(v, true); else this._start = v }
  get duration() { return cur === this && ytp && ytp.getDuration ? ytp.getDuration() : 0 }
  set volume(v) { this._vol = v; if (cur === this && ytp) ytp.setVolume(v * 100) }
  get volume() { return this._vol }
  addEventListener() { }
  _state(s) {
    if (s === 1) { if (this._pub) { this._pub = false; try { ytp.unMute(); ytp.setVolume(this._vol * 100) } catch (e) { } } this.paused = false; clearTimeout(this._to); this.onplay && this.onplay(); clearTimeout(this._lt); this._lt = setTimeout(() => { if (cur === this && !this.paused) this._log() }, 30000); if (this._res) { this._res(); this._res = this._rej = null } }
    else if (s === 2) this.paused = true
    else if (s === 0) { this.paused = true; this._log(); this.onended && this.onended() }
  }
  _log() {   // une écoute de plus de 30 s compte pour le top artistes (page Titan)
    if (this.logged || !this.rec.artist) return; this.logged = true
    add('plays', { by: who(), artist: this.rec.artist, title: this.rec.title || '', art: this.rec.art || '', trackId: this.rec.trackId || 0, at: Date.now() }).catch(() => { })
  }
  _err() {   // vidéo non intégrable ou retirée : on essaie la suivante
    if (this.i < this.ids.length - 1) { this.i++; ytp.loadVideoById({ videoId: this.ids[this.i], startSeconds: this._start }); return }
    clearTimeout(this._to); this.paused = true
    if (this._rej) { const r = this._rej; this._res = this._rej = null; r(new Error('introuvable')) }
  }
}
// le son seul, sans pub, par Invidious ; si aucun serveur ne répond, le lecteur YouTube prend le relais
class Flux {
  constructor(ids, rec) { this.ids = ids; this.rec = rec || {}; this.a = null; this.yt = null; this.onended = null; this.onplay = null; this.onblocked = null; this._vol = 1; this._start = 0; this.logged = false }
  async play() {
    if (this.yt) return this.yt.play()
    if (this.a) { await this.a.play(); this.onplay && this.onplay(); return }
    // tous les serveurs en même temps, 6 secondes au plus : le premier qui joue gagne, sinon on passe à YouTube
    const essais = INV.map(h => { const a = new Audio(); a.preload = 'auto'; a.playsInline = true; a.muted = true; a.src = `${h}/latest_version?id=${this.ids[0]}&itag=140&local=true`; return a })
    const gagnant = await new Promise(res => { let n = essais.length, fini = false; const to = setTimeout(() => { if (!fini) { fini = true; res(null) } }, 6000)
      essais.forEach(a => { a.onplaying = () => { if (fini) return; fini = true; clearTimeout(to); res(a) }; const ko = () => { if (--n <= 0 && !fini) { fini = true; clearTimeout(to); res(null) } }; a.onerror = ko; a.play().catch(ko) }) })
    essais.forEach(a => { if (a !== gagnant) { try { a.pause(); a.removeAttribute('src'); a.load() } catch (e) { } } })
    if (gagnant) { const src = gagnant.src; try { gagnant.pause(); gagnant.removeAttribute('src'); gagnant.load() } catch (e) { }
      // le son passe par le lecteur déverrouillé au premier toucher (iPhone), sinon par un nouveau
      const a = (window.__njSon && window.__njSon._ok) ? window.__njSon : new Audio(); if (a.__flux && a.__flux !== this) { try { a.__flux.a = null } catch (e) { } } a.__flux = this; a.src = src; a.muted = false; a.volume = this._vol
      try { await a.play() } catch (e) { this.a = null; return this._youtube() } if (this._start) a.currentTime = this._start; this.a = a; let coupe = 0; const reprendre = () => { if (this.a !== a || this.yt) return; const t = a.currentTime || 0; try { a.pause() } catch (e) { } this.a = null; this._start = t; this._youtube().catch(() => { }) }
      a.onwaiting = () => { clearTimeout(coupe); coupe = setTimeout(() => { if (this.a === a && a.readyState < 3) reprendre() }, 8000) }; a.onerror = reprendre; a.onstalled = a.onwaiting
      a.onended = () => { if (a.duration && a.currentTime < a.duration - 3) return reprendre(); this._log(); this.onended && this.onended() }; a.onplaying = () => { this.onplay && this.onplay() }; setTimeout(() => { if (this.a === a && !a.paused) this._log() }, 30000); this.onplay && this.onplay(); return }
    return this._youtube() }
  _youtube() {
    // repli : le lecteur YouTube, dont les pubs passent en silence
    this.yt = new Track(this.ids, this.rec); this.yt.volume = this._vol; this.yt.currentTime = this._start
    this.yt.onended = () => this.onended && this.onended(); this.yt.onplay = () => this.onplay && this.onplay(); this.yt.onblocked = () => this.onblocked && this.onblocked()
    return this.yt.play()
  }
  get video() { return !!this.yt }
  pause() { if (this.yt) return this.yt.pause(); if (this.a) this.a.pause() }
  stop() { if (this.yt) return this.yt.stop(); if (this.a) { this.a.pause(); this.a.removeAttribute('src') } }
  get paused() { return this.yt ? this.yt.paused : this.a ? this.a.paused : true }
  get currentTime() { return this.yt ? this.yt.currentTime : this.a ? this.a.currentTime : this._start }
  set currentTime(v) { if (this.yt) this.yt.currentTime = v; else if (this.a) this.a.currentTime = v; else this._start = v }
  get duration() { return this.yt ? this.yt.duration : this.a && isFinite(this.a.duration) ? this.a.duration : 0 }
  set volume(v) { this._vol = v; if (this.yt) this.yt.volume = v; if (this.a) this.a.volume = v }
  get volume() { return this._vol }
  addEventListener() { }
  _log() { if (this.logged || !this.rec.artist) return; this.logged = true; add('plays', { by: who(), artist: this.rec.artist, title: this.rec.title || '', art: this.rec.art || '', trackId: this.rec.trackId || 0, at: Date.now() }).catch(() => { }) }
}
// le morceau complet, ou null s'il est introuvable
export async function track(r) {
  // le lecteur YouTube met quelques secondes à se préparer la première fois : on l'attend (10 s au plus) au lieu de retomber sur l'extrait
  if (!ytp && ready) await Promise.race([ready, new Promise(r2 => setTimeout(r2, 10000))]).catch(() => { })
  if (!ytp) return null
  const ids = await findVideos(r); return ids.length ? new Flux(ids, r) : null
}
