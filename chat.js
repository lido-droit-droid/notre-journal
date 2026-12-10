// La bulle de chat : toujours là, en bas à droite, sur toutes les pages.
// Messages dans « chat », présence dans « presence » (qui est connecté en ce moment).
import { store, watch, add, who, otherWho, NAME, notify } from './lib.js?v=19'

const me = who(), them = otherWho()
const esc = t => { const d = document.createElement('div'); d.textContent = t == null ? '' : String(t); return d.innerHTML }
const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v) } catch (e) { } }
const TZ = { lina: 'Europe/Paris', evan: 'Asia/Tokyo' }
const hm = (t, tz) => new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(new Date(t))
const day = t => new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ[me] }).format(new Date(t))

const st = document.createElement('style'); st.textContent = `
#nj-chat{position:fixed;right:calc(18px + env(safe-area-inset-right));bottom:18px;z-index:54;font-family:Archivo,sans-serif;text-transform:none;letter-spacing:0;transition:bottom .25s}
#nj-chat .fab{width:58px;height:58px;border-radius:50%;border:1px solid rgba(255,90,104,.6);background:#140c2c;color:#fff;display:grid;place-items:center;cursor:pointer;box-shadow:0 8px 28px rgba(0,0,0,.5),0 0 0 4px rgba(255,42,58,.12);position:relative;transition:transform .2s}
#nj-chat .fab:active{transform:scale(.94)}
#nj-chat .fab svg{width:26px;height:26px}
#nj-chat .fab .n{position:absolute;top:-4px;right:-4px;min-width:22px;height:22px;padding:0 6px;border-radius:11px;background:#ff2a3a;color:#fff;font:700 12px/22px 'IBM Plex Mono',monospace;text-align:center;display:none}
#nj-chat .fab .dot{position:absolute;bottom:3px;right:3px;width:12px;height:12px;border-radius:50%;background:#7fd1c0;border:2px solid #140c2c;display:none}
#nj-chat .pan{position:absolute;right:0;bottom:72px;width:min(360px,calc(100vw - 28px));height:min(520px,calc(100vh - 120px));background:#0d0820;border:1px solid rgba(184,172,236,.25);border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.6);display:none;flex-direction:column;overflow:hidden}
#nj-chat.on .pan{display:flex}
#nj-chat .hd{display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid rgba(184,172,236,.15)}
#nj-chat .hd b{font:900 15px Archivo;letter-spacing:.02em;color:#fff}
#nj-chat .hd span{display:block;font:500 10px 'IBM Plex Mono',monospace;letter-spacing:.12em;color:#b8acec;text-transform:uppercase;margin-top:2px}
#nj-chat .hd .on{color:#7fd1c0}
#nj-chat .hd .av{width:34px;height:34px;border-radius:50%;background:#2a1f5e center/cover;flex:none;display:grid;place-items:center;font:900 14px Archivo;color:#fff}
#nj-chat .hd .bg{margin-left:auto;background:none;border:1px solid rgba(184,172,236,.3);border-radius:8px;color:#b8acec;cursor:pointer;padding:5px 7px;display:grid;place-items:center}
#nj-chat .hd .x{background:none;border:0;color:#b8acec;font:500 20px Archivo;cursor:pointer;padding:4px 8px}
#nj-chat .ms{background:#0d0820 center/cover no-repeat;flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:6px;overscroll-behavior:contain}
#nj-chat .d{align-self:center;font:500 10px 'IBM Plex Mono',monospace;letter-spacing:.12em;color:rgba(184,172,236,.6);text-transform:uppercase;margin:8px 0 2px}
#nj-chat .m{max-width:80%;padding:8px 12px;border-radius:16px;font:400 15px/1.4 Archivo;color:#fff;word-wrap:break-word;white-space:pre-wrap}
#nj-chat .m.me{align-self:flex-end;background:#c4121f;border-bottom-right-radius:5px}
#nj-chat .m.th{align-self:flex-start;background:#251c4e;border-bottom-left-radius:5px}
#nj-chat .m i{display:block;font:500 9px 'IBM Plex Mono',monospace;letter-spacing:.08em;opacity:.65;margin-top:3px;font-style:normal;text-align:right}
#nj-chat .m.ph{padding:4px;background:none!important;max-width:72%}
#nj-chat .m.ph img{display:block;width:100%;max-width:240px;border-radius:13px;cursor:zoom-in;background:#251c4e;min-height:60px}
#nj-chat .m.ph i{padding:0 6px 2px}
#nj-chat .m.ph span{display:block;padding:6px 8px 0}
#nj-chat form .pj{background:none;border:1px solid rgba(184,172,236,.3);color:#b8acec;width:42px;height:42px;border-radius:50%}
#nj-zoom{position:fixed;inset:0;z-index:2147483600;background:rgba(4,3,12,.94);display:none;place-items:center;padding:16px}
#nj-zoom.on{display:grid}#nj-zoom img{max-width:100%;max-height:calc(100vh - 80px);border-radius:10px}
#nj-zoom button{position:absolute;top:max(14px,env(safe-area-inset-top));right:14px;background:none;border:1px solid rgba(236,232,255,.4);color:#fff;border-radius:50%;width:40px;height:40px;font:500 18px Archivo;cursor:pointer}
#nj-chat .vide{margin:auto;text-align:center;color:#b8acec;font:400 14px Archivo;padding:20px}
#nj-chat .mn{position:absolute;top:58px;right:10px;background:#1a1236;border:1px solid rgba(184,172,236,.3);border-radius:12px;padding:6px;display:none;flex-direction:column;z-index:2;box-shadow:0 10px 30px rgba(0,0,0,.5)}
#nj-chat .mn.on{display:flex}
#nj-chat .mn button,#nj-chat .mn label{background:none;border:0;color:#fff;font:400 14px Archivo;text-align:left;padding:9px 12px;border-radius:8px;cursor:pointer}
#nj-chat .mn button:hover,#nj-chat .mn label:hover{background:rgba(184,172,236,.12)}
#nj-chat .ms.ph .m.th{background:rgba(37,28,78,.92)}#nj-chat .ms.ph .d{color:#fff;text-shadow:0 1px 4px #000}#nj-chat .ms.ph .vide{color:#fff;text-shadow:0 1px 6px #000}
#nj-chat form{display:flex;gap:8px;padding:10px;border-top:1px solid rgba(184,172,236,.15)}
#nj-chat textarea{flex:1;resize:none;height:42px;max-height:110px;border-radius:21px;border:1px solid rgba(184,172,236,.3);background:#140c2c;color:#fff;padding:10px 14px;font:400 15px/1.4 Archivo;outline:none}
#nj-chat textarea:focus{border-color:#ff5a68}
#nj-chat form button{width:42px;height:42px;border-radius:50%;border:0;background:#ff2a3a;color:#fff;cursor:pointer;flex:none;display:grid;place-items:center}
#nj-chat .hd .cr{margin-left:auto;background:none;border:1px solid rgba(184,172,236,.3);border-radius:8px;color:#b8acec;cursor:pointer;padding:5px 7px;display:grid;place-items:center}
#nj-chat .hd .cr+.bg{margin-left:0}
#nj-chat .hd .cr.on{border-color:#7fd1c0;color:#7fd1c0}
#nj-chat .cv{flex:1;overflow-y:auto;padding:14px;display:none;overscroll-behavior:contain;color:#fff;font:400 14px/1.45 Archivo}
#nj-chat.cren .cv{display:block}#nj-chat.cren .ms,#nj-chat.cren form{display:none}
#nj-chat .cv h4{font:700 10px 'IBM Plex Mono',monospace;letter-spacing:.14em;color:#b8acec;text-transform:uppercase;margin:16px 0 8px}
#nj-chat .cv h4:first-child{margin-top:0}
#nj-chat .cv .now{background:rgba(127,209,192,.14);border:1px solid rgba(127,209,192,.5);border-radius:12px;padding:10px 12px;color:#7fd1c0;font-weight:700}
#nj-chat .cv .sl{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid rgba(184,172,236,.12)}
#nj-chat .cv .sl div{flex:1;min-width:0}#nj-chat .cv .sl b{display:block;font-weight:700}
#nj-chat .cv .sl small{display:block;color:#b8acec;font:500 11px 'IBM Plex Mono',monospace;letter-spacing:.04em}
#nj-chat .cv .sl button,#nj-chat .cv .tb button{flex:none;border:1px solid rgba(255,90,104,.6);background:none;color:#ff8a94;border-radius:10px;padding:7px 10px;font:700 10px 'IBM Plex Mono',monospace;letter-spacing:.08em;cursor:pointer;white-space:nowrap}
#nj-chat .cv .tb{display:flex;gap:6px;margin-bottom:8px}#nj-chat .cv .tb button{flex:1;color:#b8acec;border-color:rgba(184,172,236,.3)}#nj-chat .cv .tb button.on{background:#251c4e;color:#fff;border-color:#b8acec}
#nj-chat .cv .hs{display:grid;grid-template-columns:repeat(6,1fr);gap:4px}
#nj-chat .cv .hs button{border:1px solid rgba(184,172,236,.25);background:#140c2c;color:#b8acec;border-radius:7px;padding:8px 0;font:500 12px 'IBM Plex Mono',monospace;cursor:pointer}
#nj-chat .cv .hs button.on{background:#7fd1c0;border-color:#7fd1c0;color:#0d0820;font-weight:700}
#nj-chat .cv p{color:#b8acec;margin:0 0 6px}
@media(max-width:560px){#nj-chat{right:12px;bottom:12px}#nj-chat .fab{width:52px;height:52px}#nj-chat.on .pan{position:fixed;inset:auto 8px 10px 8px;width:auto;height:min(78vh,calc(100vh - 80px))}#nj-chat.on .fab{display:none}}
@media(max-height:500px) and (orientation:landscape){#nj-chat .fab{width:46px;height:46px}#nj-chat.on .pan{position:fixed;top:8px;bottom:8px;right:calc(70px + env(safe-area-inset-right));left:auto;height:auto;width:min(380px,calc(100vw - 90px))}#nj-chat.on .fab{display:grid}}
`
document.head.appendChild(st)

const box = document.createElement('div'); box.id = 'nj-chat'
box.innerHTML = `<div class="pan" role="dialog" aria-label="Messages avec ${NAME[them]}">
  <div class="hd"><div class="av" data-av="${them}">${NAME[them][0]}</div><div><b>${NAME[them]}</b><span class="pr">…</span></div><button class="cr" type="button" aria-label="Quand s’appeler" title="Quand s’appeler"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg></button><button class="bg" type="button" aria-label="Fond de la conversation" title="Fond de la conversation"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="M4 18l5-5 4 4 3-3 4 4"/></svg></button><button class="x" type="button" aria-label="Fermer">✕</button></div>
  <div class="mn" role="menu"><label>Choisir une photo de fond<input type="file" accept="image/*" hidden></label><button type="button" data-k="rm">Enlever le fond</button></div>
  <div class="ms"></div>
  <div class="cv"></div>
  <form><button class="pj" type="button" aria-label="Envoyer une photo" title="Envoyer une photo"><svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><rect x="3" y="6" width="18" height="14" rx="2.5"/><path d="M8.5 6l1.5-2.5h4L15.5 6"/><circle cx="12" cy="13" r="3.5"/></svg></button><input type="file" accept="image/*" class="pf" hidden><textarea rows="1" placeholder="Écris à ${NAME[them]}…" aria-label="Message" maxlength="2000"></textarea><button type="submit" aria-label="Envoyer"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button></form>
</div>
<button class="fab" type="button" aria-label="Messages"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3h11A2.5 2.5 0 0 1 20 5.5v8a2.5 2.5 0 0 1-2.5 2.5H10l-4.5 4v-4h-.5A1 1 0 0 1 4 15z"/><path d="M8.5 9.5h7M8.5 12.5h4" stroke="#ff5a68"/></svg><span class="n"></span><span class="dot"></span></button>`
document.body.appendChild(box)
// la bulle ne flotte plus par-dessus les pages : elle se range dans la barre du haut, à gauche de MENU (rien ne chevauche)
{ const css = document.createElement('style'); css.textContent = `#nj-chat{right:auto;bottom:auto;top:-100px;left:-100px;z-index:2147483001;transition:none}
#nj-chat .fab{width:30px;height:30px;box-shadow:none;border:1px solid rgba(255,90,104,.7);background:rgba(20,12,44,.7)}#nj-chat .fab svg{width:16px;height:16px}
#nj-chat .fab .n{top:-7px;right:-9px;min-width:18px;height:18px;font-size:10px;line-height:18px;padding:0 4px}#nj-chat .fab .dot{width:8px;height:8px;bottom:-1px;right:-1px;border-width:1px}
#nj-chat .pan,#nj-chat.on .pan{position:fixed;top:calc(env(safe-area-inset-top) + 58px);bottom:auto;right:calc(12px + env(safe-area-inset-right));left:auto;width:min(380px,calc(100vw - 24px));height:min(560px,calc(100vh - 80px - env(safe-area-inset-top)))}
#nj-chat.on .fab{display:grid!important}
@media(max-width:560px){#nj-chat.on .pan{left:8px;right:8px;width:auto;height:calc(100vh - 70px - env(safe-area-inset-top) - env(safe-area-inset-bottom))}#nj-chat .fab{width:30px;height:30px}}
@media(max-height:500px) and (orientation:landscape){#nj-chat.on .pan{top:52px;bottom:8px;height:auto}#nj-chat .fab{width:30px;height:30px}}
.cx-bar .nj-chat-place{width:30px;height:30px;flex:none;pointer-events:none}@media(max-width:560px){.cx-bar{gap:10px!important}}`; document.head.appendChild(css)
  const place = () => { const bar = document.querySelector('.cx-bar'), menu = bar && bar.querySelector('.cx-burger'); if (!menu) return setTimeout(place, 300)
    let slot = bar.querySelector('.nj-chat-place'); if (!slot) { slot = document.createElement('span'); slot.className = 'nj-chat-place'; menu.before(slot) }
    const r = slot.getBoundingClientRect(); box.style.left = r.left + 'px'; box.style.top = r.top + 'px' }
  setInterval(() => { place(); const bar = document.querySelector('.cx-bar'); if (bar) box.style.visibility = bar.style.visibility === 'hidden' && !box.classList.contains('on') ? 'hidden' : '' }, 300)
  place(); addEventListener('resize', () => setTimeout(place, 60)); setTimeout(place, 1000); if (document.fonts) document.fonts.ready.then(place) }
const zoom = document.createElement('div'); zoom.id = 'nj-zoom'; zoom.innerHTML = '<img alt=""><button type="button" aria-label="Fermer">✕</button>'; document.body.appendChild(zoom)
zoom.onclick = () => { zoom.classList.remove('on'); zoom.querySelector('img').src = '' }
const $ = s => box.querySelector(s), MS = $('.ms'), TA = $('textarea')
let MSG = [], PRES = {}

const open = () => box.classList.contains('on')
function toggle(on = !open()) { box.classList.toggle('on', on); if (on) { markRead(); render(); setTimeout(() => { MS.scrollTop = MS.scrollHeight; if (matchMedia('(pointer:fine)').matches) TA.focus() }, 30) } }
$('.fab').onclick = () => toggle(); $('.x').onclick = () => { toggle(false); box.classList.remove('cren'); $('.cr').classList.remove('on') }
addEventListener('keydown', e => { if (e.key === 'Escape' && open()) toggle(false) })
if (location.hash === '#chat') setTimeout(() => toggle(true), 600)

function markRead() { ls('nj-chat-lu', String(Date.now())); badge() }
function badge() { const lu = +ls('nj-chat-lu') || 0, n = MSG.filter(m => m.by === them && m.at > lu).length, e = $('.n'); e.textContent = n > 9 ? '9+' : n; e.style.display = n && !open() ? 'block' : 'none' }

function render() {
  if (!open()) return badge()
  const atBottom = MS.scrollHeight - MS.scrollTop - MS.clientHeight < 80
  if (!MSG.length) { MS.innerHTML = `<div class="vide">Rien encore. Le premier mot est pour toi.</div>`; return }
  let last = '', html = ''
  for (const m of MSG.slice(-300)) { const d = day(m.at); if (d !== last) { html += `<div class="d">${esc(d)}</div>`; last = d }
    if (m.ph) { html += `<div class="m ph ${m.by === me ? 'me' : 'th'}"><img src="${m.ph}" data-full="${esc(m.img || '')}" alt="Photo" loading="lazy">${m.text ? `<span>${esc(m.text)}</span>` : ''}<i>${hm(m.at, TZ[me])}${m.by !== me ? ' · ' + hm(m.at, TZ[them]) + ' chez ' + (them === 'evan' ? 'lui' : 'elle') : ''}</i></div>`; continue }
    html += `<div class="m ${m.by === me ? 'me' : 'th'}">${esc(m.text)}<i>${hm(m.at, TZ[me])}${m.by !== me ? ' · ' + hm(m.at, TZ[them]) + ' chez ' + (them === 'evan' ? 'lui' : 'elle') : ''}</i></div>` }
  MS.innerHTML = html; MS.querySelectorAll('.m.ph img').forEach(im => { im.onload = () => { if (MS.scrollHeight - MS.scrollTop - MS.clientHeight < 400) MS.scrollTop = MS.scrollHeight }; im.onclick = () => voir(im) }); if (atBottom || MS.dataset.first !== '1') { MS.scrollTop = MS.scrollHeight; MS.dataset.first = '1' }
  markRead()
}

TA.addEventListener('input', () => { TA.style.height = '42px'; TA.style.height = Math.min(110, TA.scrollHeight) + 'px' })
TA.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && matchMedia('(pointer:fine)').matches) { e.preventDefault(); $('form').requestSubmit() } })
$('form').onsubmit = async e => {
  e.preventDefault(); const text = TA.value.trim().slice(0, 2000); if (!text) return
  TA.value = ''; TA.style.height = '42px'
  const m = { by: me, text, at: Date.now() }
  MSG.push({ ...m, id: 'tmp' }); render(); MS.scrollTop = MS.scrollHeight
  try { await add('chat', m) } catch (err) { TA.value = text; MSG = MSG.filter(x => x.id !== 'tmp'); render() }
  // pas de notification si l'autre est déjà là, la bulle ouverte
  const p = PRES[them]; if (!(p && Date.now() - p.at < 90e3 && p.chat)) notify({ title: '💬 ' + NAME[me], message: text, tags: ['speech_balloon'], page: (location.pathname.split('/').pop() || 'index.html') + '#chat' })
}

/* ---------- les photos dans la conversation : une vignette dans le message, la photo entière à part ---------- */
async function voir(im) {
  const z = zoom.querySelector('img'); z.src = im.src; zoom.classList.add('on')
  const id = im.dataset.full; if (!id || !store.db) return
  try { const d = await store.db.collection('chat_img').doc(id).get(); if (d && d.img && zoom.classList.contains('on')) z.src = d.img } catch (e) { }
}
const shrink = (src, max, q) => new Promise(r => { const i = new Image(); i.onload = () => { const k = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); r(c.toDataURL('image/jpeg', q)) }; i.onerror = () => r(''); i.src = src })
$('.pj').onclick = () => $('.pf').click()
$('.pf').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return
  const text = TA.value.trim().slice(0, 2000); TA.value = ''; TA.style.height = '42px'
  try {
    const { compress } = await import('./photos-lib.js?v=8'); const { img } = await compress(f), ph = await shrink(img, 520, .72)
    const m = { by: me, text, ph, at: Date.now() }
    MSG.push({ ...m, id: 'tmp' }); render(); MS.scrollTop = MS.scrollHeight
    if (store.db) { const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); await store.db.collection('chat_img').doc(id).set({ img, by: me, at: Date.now() }); m.img = id }
    await add('chat', m)
    const p = PRES[them]; if (!(p && Date.now() - p.at < 90e3 && p.chat)) notify({ title: '💬 ' + NAME[me], message: text ? '📷 ' + text : '📷 Photo', tags: ['camera'], page: (location.pathname.split('/').pop() || 'index.html') + '#chat' })
  } catch (err) { MSG = MSG.filter(x => x.id !== 'tmp'); render(); TA.value = text }
}

// la bulle se pose au-dessus des boutons de la page qui occupent le coin en bas à droite
function dodge() {
  if (innerWidth <= 560 || innerHeight <= 500) $('.pan').style.height = ''
  if (open()) return
  const base = innerWidth <= 560 ? 12 : 18, zone = { l: innerWidth - 90, t: innerHeight - 90 - base }
  let lift = 0
  for (const e of document.querySelectorAll('body *')) {
    if (box.contains(e) || e.closest('#nj-chat,.cx-bar')) continue
    const r = e.getBoundingClientRect(); if (!r.width || !r.height || r.height > innerHeight * .5 || r.right < zone.l || r.bottom < zone.t || r.top > innerHeight || r.left > innerWidth) continue
    const s = getComputedStyle(e); if (s.visibility === 'hidden' || s.display === 'none' || +s.opacity < .2) continue
    if (!(e.matches('button,a,input,textarea,select,[role=button]') || /fixed|sticky/.test(s.position))) continue
    lift = Math.max(lift, innerHeight - r.top + 10 - base)
  }
  const b = base + Math.min(lift, innerHeight * .4); box.style.bottom = b + 'px'
  if (innerWidth > 560 && innerHeight > 500) $('.pan').style.height = Math.max(260, Math.min(520, innerHeight - b - 72 - 64)) + 'px'; else $('.pan').style.height = ''
}
setTimeout(dodge, 800); setInterval(dodge, 1500); addEventListener('resize', dodge)

/* ---------- le fond de la conversation (le même chez vous deux) ---------- */
$('.bg').onclick = e => { e.stopPropagation(); $('.mn').classList.toggle('on') }
box.addEventListener('click', e => { if (!e.target.closest('.mn,.bg')) $('.mn').classList.remove('on') })
function setBg(img) { MS.style.backgroundImage = img ? `linear-gradient(rgba(13,8,32,.45),rgba(13,8,32,.6)),url("${img}")` : ''; MS.classList.toggle('ph', !!img) }
$('.mn input').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; $('.mn').classList.remove('on'); if (!f) return
  try { const { compress } = await import('./photos-lib.js?v=8'); const { img } = await compress(f); setBg(img)
    if (store.db) await store.db.collection('chat_fond').doc('fond').set({ img, by: me, at: Date.now() }); else ls('nj-chat-fond', img) } catch (err) { }
}
$('.mn [data-k=rm]').onclick = async () => { $('.mn').classList.remove('on'); setBg(''); try { if (store.db) await store.db.collection('chat_fond').doc('fond').set({ img: '', by: me, at: Date.now() }); else ls('nj-chat-fond', '') } catch (e) { } }

/* ---------- quand s'appeler : les heures libres de chacun, et où elles se croisent ---------- */
const DAYS = ['dim', 'lun', 'mar', 'mer', 'jeu', 'ven', 'sam']
let CR = {}, crTab = 'sem'
const myTz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || TZ[me] } catch (e) { return TZ[me] } }
// jour de la semaine (0 = dimanche) et heure, à un instant donné, dans un fuseau
const wh = (t, tz) => { const p = new Intl.DateTimeFormat('en-US', { weekday: 'short', hour: 'numeric', hourCycle: 'h23', timeZone: tz }).formatToParts(new Date(t)); const w = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.find(x => x.type === 'weekday').value); return [w, +p.find(x => x.type === 'hour').value % 24] }
const free = (who, t) => { const c = CR[who]; if (!c) return false; const [w, h] = wh(t, c.tz || TZ[who]); const set = c[w === 0 || w === 6 ? 'we' : 'sem'] || []; return set.includes(h) }
const lui = them === 'evan' ? 'lui' : 'elle'
const hh = (t, tz) => new Intl.DateTimeFormat('fr-FR', { hour: 'numeric', timeZone: tz }).format(new Date(t)).replace(' ', '')
const quand = t => { const tz = (CR[me] && CR[me].tz) || TZ[me], d = n => new Intl.DateTimeFormat('fr-FR', { year: 'numeric', month: 'numeric', day: 'numeric', timeZone: tz }).format(new Date(n))
  return d(t) === d(Date.now()) ? 'Aujourd’hui' : d(t) === d(Date.now() + 864e5) ? 'Demain' : new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', timeZone: tz }).format(new Date(t)).replace(/^./, c => c.toUpperCase()) }
function communs() {
  const out = [], H = 36e5, t0 = Math.floor(Date.now() / H) * H; let cur = null
  for (let t = t0; t < t0 + 8 * 24 * H; t += H) { const ok = free(me, t) && free(them, t)
    if (ok) { if (!cur) cur = { a: t, b: t + H }; else cur.b = t + H } else if (cur) { out.push(cur); cur = null } }
  if (cur) out.push(cur); return out
}
function renderCr() {
  const cv = $('.cv'), mine = CR[me] || { sem: [], we: [] }, set = mine[crTab] || [], tzM = mine.tz || TZ[me], tzT = (CR[them] && CR[them].tz) || TZ[them]
  const c = communs(), now = c[0] && c[0].a <= Date.now()
  let h = `<h4>Vos moments en commun</h4>`
  if (!CR[them] || !((CR[them].sem || []).length + (CR[them].we || []).length)) h += `<p>${NAME[them]} n’a pas encore mis ses heures libres. Dès qu’${them === 'evan' ? 'il' : 'elle'} le fait, nos créneaux communs s’affichent ici.</p>`
  else if (!set.length && !(mine.sem || []).length && !(mine.we || []).length) h += `<p>Mets tes heures libres en dessous, et nos créneaux communs s’affichent ici.</p>`
  else if (!c.length) h += `<p>Aucun créneau commun cette semaine. Ajoute des heures en dessous.</p>`
  else { if (now) h += `<div class="now">Vous êtes libres tous les deux en ce moment, jusqu’à ${hh(c[0].b, tzM)}.</div>`
    h += c.slice(0, 6).map((x, i) => `<div class="sl"><div><b>${quand(x.a)} · ${hh(x.a, tzM)} – ${hh(x.b, tzM)}</b><small>${hh(x.a, tzT)} – ${hh(x.b, tzT)} chez ${lui} · ${Math.round((x.b - x.a) / 36e5)} h</small></div><button type="button" data-i="${i}">PROPOSER</button></div>`).join('') }
  h += `<h4>Mes heures libres (heure de chez moi)</h4><div class="tb"><button type="button" data-t="sem" class="${crTab === 'sem' ? 'on' : ''}">EN SEMAINE</button><button type="button" data-t="we" class="${crTab === 'we' ? 'on' : ''}">LE WEEK-END</button></div>
    <div class="hs">${Array.from({ length: 24 }, (_, i) => `<button type="button" data-h="${i}" class="${set.includes(i) ? 'on' : ''}">${i} h</button>`).join('')}</div>
    <p style="margin-top:8px;font-size:12px">Touche les heures où tu es libre pour t’appeler. Ça se règle une fois, ${NAME[them]} voit les vôtres en commun.</p>`
  cv.innerHTML = h
  cv.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { crTab = b.dataset.t; renderCr() })
  cv.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { const n = +b.dataset.h, m = { sem: [], we: [], ...(CR[me] || {}) }; const s2 = new Set(m[crTab] || []); s2.has(n) ? s2.delete(n) : s2.add(n)
    m[crTab] = [...s2].sort((x, y) => x - y); m.tz = myTz(); m.who = me; m.at = Date.now(); CR[me] = m; renderCr(); saveCr() })
  cv.querySelectorAll('[data-i]').forEach(b => b.onclick = async () => { const x = c[+b.dataset.i]
    const text = `On s’appelle ${quand(x.a).toLowerCase()} à ${hh(x.a, tzM)} ? (${hh(x.a, tzT)} chez toi)`
    b.textContent = 'ENVOYÉ'; b.disabled = true
    try { await add('chat', { by: me, text, at: Date.now() }); notify({ title: '📞 ' + NAME[me], message: text, tags: ['telephone_receiver'], page: (location.pathname.split('/').pop() || 'index.html') + '#chat' }) } catch (e) { } })
}
let crT = 0
function saveCr() { clearTimeout(crT); crT = setTimeout(async () => { try { if (store.db) await store.db.collection('creneaux').doc(me).set(CR[me]); else ls('nj-creneaux', JSON.stringify(CR)) } catch (e) { } }, 600) }
$('.cr').onclick = () => { const on = !box.classList.contains('cren'); box.classList.toggle('cren', on); $('.cr').classList.toggle('on', on); if (on) renderCr(); else { render(); MS.scrollTop = MS.scrollHeight } }

/* ---------- présence ---------- */
const AGO = t => { const s = (Date.now() - t) / 1000; return s < 90 ? 'en ligne' : s < 3600 ? 'vu il y a ' + Math.round(s / 60) + ' min' : s < 86400 ? 'vu il y a ' + Math.round(s / 3600) + ' h' : 'vu le ' + new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' }).format(new Date(t)) }
function presence() { const p = PRES[them], on = p && Date.now() - p.at < 90e3
  $('.pr').textContent = p ? (on ? 'EN LIGNE · ' : AGO(p.at).toUpperCase() + ' · ') + hm(Date.now(), TZ[them]) + ' CHEZ ' + (them === 'evan' ? 'LUI' : 'ELLE') : hm(Date.now(), TZ[them]) + ' CHEZ ' + (them === 'evan' ? 'LUI' : 'ELLE')
  $('.pr').classList.toggle('on', !!on); $('.dot').style.display = on ? 'block' : 'none'
  window.dispatchEvent(new CustomEvent('nj-presence', { detail: PRES })) }
async function beat() { if (document.hidden || !store.db) return; try { await store.db.collection('presence').doc(me).set({ who: me, at: Date.now(), page: location.pathname.split('/').pop() || 'index.html', chat: open() }) } catch (e) { } }

;(async () => {
  try { await store.ready } catch (e) { }
  watch('chat', a => { MSG = a.filter(m => m && (m.text || m.ph) && m.at && !m.hidden).sort((x, y) => x.at - y.at); render(); badge() })
  if (store.db) store.db.collection('chat_fond').onSnapshot(s => { const d = s.docs.find(x => x.id === 'fond'); setBg(d ? d.data().img : '') }, () => { }); else setBg(ls('nj-chat-fond') || '')
  if (store.db) store.db.collection('creneaux').onSnapshot(s => { s.docs.forEach(d => { const x = d.data(); if (x && x.who && !(x.who === me && crT && CR[me] && CR[me].at > x.at)) CR[x.who] = x }); if (box.classList.contains('cren')) renderCr() }, () => { })
  else { try { CR = JSON.parse(ls('nj-creneaux') || '{}') } catch (e) { } }
  if (store.db) { store.db.collection('presence').onSnapshot(s => { PRES = {}; s.docs.forEach(d => { const x = d.data(); if (x && x.who) PRES[x.who] = x }); presence() }, () => { }) }
  beat(); setInterval(beat, 45e3); setInterval(presence, 30e3); document.addEventListener('visibilitychange', beat)
  box.querySelector('.fab').addEventListener('click', () => setTimeout(beat, 100))
})()
