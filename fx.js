// Notre journal — shared finishing touches: custom cursor, ambient sound, presence of the other
if (!/[?&]nomg/.test(location.search)) import('./motion.js')
import { store, resolveNames, nameOf, NAME, who, setWho, topicOf, ntfyBase, setNtfyBase, notifOn, setNotifOn, notify } from './lib.js?v=17'

const page = document.body.dataset.page || 'monde'
const css = document.createElement('style')
css.textContent = `
@media (pointer:fine){html.nj-cur,html.nj-cur *{cursor:none!important}html.nj-cur input,html.nj-cur textarea{cursor:text!important}}
.nj-cursor{position:fixed;left:0;top:0;z-index:2147483646;pointer-events:none;width:34px;height:34px;margin:-17px 0 0 -17px;transition:width .25s,height .25s,margin .25s,opacity .3s}
.nj-cursor svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 3px 4px rgba(0,0,0,.25))}
.nj-cursor.big{width:54px;height:54px;margin:-27px 0 0 -27px}
.nj-dot{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:#ff3b2f}
.nj-tools{position:fixed;right:calc(28px + env(safe-area-inset-right));top:calc(86px + env(safe-area-inset-top));z-index:30;display:flex;gap:10px;align-items:center}
.nj-sound{position:relative;height:34px;padding:0 14px 0 12px;border-radius:999px;border:1px solid currentColor;background:transparent;color:inherit;font:500 10px 'Zen Kaku Gothic New',sans-serif;text-transform:uppercase;letter-spacing:.2em;display:flex;align-items:center;gap:8px;mix-blend-mode:difference;color:#fff}
.nj-sound i{display:flex;gap:2px;align-items:flex-end;height:14px}
.nj-sound i b{width:3px;background:#ff3b2f;border-radius:2px;height:4px;transition:height .2s}
.nj-sound.on i b{animation:njeq .9s ease-in-out infinite}
.nj-sound.on i b:nth-child(2){animation-delay:.2s}.nj-sound.on i b:nth-child(3){animation-delay:.4s}
@keyframes njeq{50%{height:14px}}
.nj-here{position:fixed;left:50%;top:calc(84px + env(safe-area-inset-top));transform:translate(-50%,calc(-200px - env(safe-area-inset-top)));z-index:30;display:flex;align-items:center;gap:10px;padding:8px 16px 8px 12px;border-radius:999px;background:rgba(255,248,240,.75);backdrop-filter:blur(14px);color:#17132b;border:1px solid rgba(23,19,43,.15);letter-spacing:.04em;font:500 13px 'Zen Kaku Gothic New',sans-serif;transition:transform .6s cubic-bezier(.2,.9,.2,1.2)}
.nj-here.on{transform:translate(-50%,0)}
.nj-here i{width:10px;height:10px;border-radius:50%;background:#30d67a;box-shadow:0 0 0 0 rgba(48,214,122,.6);animation:njping 1.6s infinite}
@keyframes njping{70%{box-shadow:0 0 0 10px rgba(48,214,122,0)}100%{box-shadow:0 0 0 0 rgba(48,214,122,0)}}
.nj-here b{font-weight:600}
body:has(.panel.on) .nj-tools,body:has(.wl.on) .nj-tools{opacity:0;pointer-events:none}
.nj-bell{width:34px;height:34px;border-radius:50%;border:1px solid currentColor;background:transparent;color:#fff;mix-blend-mode:difference;display:grid;place-items:center;padding:0;position:relative}
.nj-bell svg{width:18px;height:18px;transform-origin:50% 10%}
.nj-bell:hover svg,.nj-bell.ring svg{animation:njring .9s ease}
.nj-bell.off::after{content:'';position:absolute;left:8px;right:8px;top:50%;height:2px;background:#ff3b2f;transform:rotate(-40deg)}
@keyframes njring{15%{transform:rotate(18deg)}30%{transform:rotate(-16deg)}45%{transform:rotate(12deg)}60%{transform:rotate(-8deg)}75%{transform:rotate(4deg)}}
.nj-np{position:fixed;inset:0;z-index:60;background:rgba(23,19,43,.45);backdrop-filter:blur(6px);opacity:0;pointer-events:none;transition:opacity .35s}
.nj-np.on{opacity:1;pointer-events:auto}
.nj-np .sh{position:absolute;right:24px;top:24px;bottom:24px;width:min(430px,calc(100vw - 48px));overflow:auto;background:#fff8f0;color:#17132b;border:2px solid #17132b;border-radius:28px;box-shadow:0 8px 0 #ff3b2f;padding:26px 26px 22px;transform:translateX(110%) rotate(4deg);transition:transform .7s cubic-bezier(.2,.9,.2,1.15);font:400 15px/1.45 'Zen Kaku Gothic New',sans-serif}
.nj-np.on .sh{transform:none}
.nj-np h2{margin:0 0 4px;font:800 24px/1 'Zen Old Mincho',serif;letter-spacing:-.03em}
.nj-np .lead{margin:0 0 18px;color:#6b6585}
.nj-np .st{display:flex;gap:12px;margin:0 0 16px;opacity:0;transform:translateY(14px);transition:opacity .5s,transform .5s}
.nj-np.on .st{opacity:1;transform:none}
.nj-np .st>b{flex:none;width:30px;height:30px;border-radius:50%;background:#ff3b2f;color:#fff8f0;display:grid;place-items:center;font:800 13px 'Zen Old Mincho',serif}
.nj-np .st p{margin:0 0 8px}
.nj-np .seg2{display:flex;gap:8px}
.nj-np .seg2 button,.nj-np .b{border:2px solid #17132b;border-radius:14px;background:#fff8f0;color:#17132b;padding:9px 14px;font:500 13px 'Zen Kaku Gothic New',sans-serif;box-shadow:0 3px 0 #17132b}
.nj-np .seg2 button[aria-pressed=true]{background:#17132b;color:#fff8f0;box-shadow:0 3px 0 #ff3b2f}
.nj-np .b.red{background:#ff3b2f;color:#fff8f0}
.nj-np .code{display:flex;align-items:center;gap:8px;margin:6px 0 8px}
.nj-np .code code{flex:1;font:700 17px/1 'Courier New',monospace;background:#17132b;color:#ffd9a0;border-radius:12px;padding:12px;letter-spacing:.04em;word-break:break-all}
.nj-np a{color:#ff3b2f;font-weight:600}
.nj-np .stores{display:flex;gap:8px;flex-wrap:wrap}
.nj-np .tg{display:flex;align-items:center;gap:10px;margin:4px 0 14px;font-weight:500}
.nj-np .tg input{width:20px;height:20px;accent-color:#ff3b2f}
.nj-np .fine{font-size:12.5px;color:#6b6585;border-top:2px dashed #e5d9c6;padding-top:12px;margin-top:6px}
.nj-np details{margin-top:10px;font-size:13px}.nj-np details input{width:100%;border:2px solid #17132b;border-radius:12px;padding:9px;font:600 14px monospace;margin:6px 0}
.nj-np .x{position:absolute;right:16px;top:16px;width:34px;height:34px;border-radius:17px;border:2px solid #17132b;background:#fff8f0;font-size:18px;line-height:1}
.nj-np .msg{min-height:20px;font-weight:600;color:#1f8a4c;margin-top:6px}`
document.head.appendChild(css)

/* ---------- custom cursor: a little envelope (a nib on the journal) ---------- */
if (matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  document.documentElement.classList.add('nj-cur')
  const cur = document.createElement('div'); cur.className = 'nj-cursor'; cur.setAttribute('aria-hidden', 'true')
  cur.innerHTML = '<svg viewBox="0 0 48 48"><path d="M4 24 L44 8 L30 42 L23 29 Z" fill="#fbf7ee" stroke="#17132b" stroke-width="1.6" stroke-linejoin="round"/><path d="M44 8 L23 29 L21 38 Z" fill="#e4dccb" stroke="#17132b" stroke-width="1.6" stroke-linejoin="round"/><path d="M23 29 L44 8" stroke="#c63d2f" stroke-width="1.2"/></svg>'
  const dot = document.createElement('div'); dot.className = 'nj-dot'; dot.setAttribute('aria-hidden', 'true')
  document.body.append(cur, dot)
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, vx = 0, heading = 0
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; const t = e.target; const hot = t.closest && (t.closest('a,button,label,select,[role=button],.poster') || (t.tagName === 'CANVAS' && /pointer|text/.test(t.style.cursor))); cur.classList.toggle('big', !!hot) }, { passive: true })
  addEventListener('pointerleave', () => { cur.style.opacity = 0 }); addEventListener('pointerenter', () => { cur.style.opacity = 1 })
  ;(function loop() { const nx = cx + (x - cx) * .22; vx = nx - cx; cx = nx; cy += (y - cy) * .22; const vy = y - cy; if (Math.hypot(vx, vy) > .6) heading += (((Math.atan2(vy, vx) * 180 / Math.PI + 22) - heading + 540) % 360 - 180) * .12; cur.style.transform = `translate(${cx}px,${cy}px) rotate(${heading}deg)`; dot.style.transform = `translate(${x}px,${y}px)`; requestAnimationFrame(loop) })()
}

/* ---------- ambient sound ---------- */
let AC = null, master = null, started = false, timers = []
let on = (() => { try { return localStorage.getItem('nj-sound') !== 'off' } catch (e) { return true } })()
const btn = document.createElement('button'); btn.className = 'nj-sound'; btn.type = 'button'
btn.innerHTML = '<i><b></b><b></b><b></b></i><span></span>'
const label = () => { btn.querySelector('span').textContent = on ? 'son' : 'son coupé'; btn.classList.toggle('on', on && started); btn.setAttribute('aria-pressed', String(on)) }
const tools = document.createElement('div'); tools.className = 'nj-tools'; document.body.appendChild(tools)
label(); tools.appendChild(btn)
btn.addEventListener('click', () => { on = !on; try { localStorage.setItem('nj-sound', on ? 'on' : 'off') } catch (e) { } if (on) start(); else stop(); label() })
addEventListener('pointerdown', () => { if (on && !started) start() }, { once: false })
addEventListener('keydown', () => { if (on && !started) start() })

function start() {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)() } catch (e) { return }
  if (AC.state === 'suspended') AC.resume()
  if (started) return; started = true; label()
  master = AC.createGain(); master.gain.value = 0; master.connect(AC.destination); master.gain.setTargetAtTime(.9, AC.currentTime, 1.5)
  // soft city bed (brown noise, low)
  const n = AC.sampleRate * 3, buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0); let last = 0
  for (let i = 0; i < n; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3 }
  const src = AC.createBufferSource(); src.buffer = buf; src.loop = true; const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = page === 'films' ? 220 : 380; const g = AC.createGain(); g.gain.value = page === 'monde' ? .05 : .09; src.connect(lp); lp.connect(g); g.connect(master); src.start()
  // slow dreamy pad
  const chords = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60, 64], [48, 52, 55, 59]], f = m => 440 * Math.pow(2, (m - 69) / 12)
  const padBus = AC.createGain(); padBus.gain.value = page === 'musique' ? .018 : .03; const plp = AC.createBiquadFilter(); plp.type = 'lowpass'; plp.frequency.value = 900; padBus.connect(plp); plp.connect(master)
  let ci = 0
  const playChord = () => { const t = AC.currentTime; for (const m of chords[ci % chords.length]) for (const det of [-6, 6]) { const o = AC.createOscillator(), gg = AC.createGain(); o.type = 'triangle'; o.frequency.value = f(m); o.detune.value = det; gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(.5, t + 2.5); gg.gain.linearRampToValueAtTime(0, t + 9); o.connect(gg); gg.connect(padBus); o.start(t); o.stop(t + 9.2) } ci++ }
  playChord(); timers.push(setInterval(playChord, 8000))
  // music box on the planet
  if (page === 'monde') {
    const scale = [72, 74, 76, 79, 81, 84, 86, 88], box = AC.createGain(); box.gain.value = .05; box.connect(master)
    const pluck = () => { const t = AC.currentTime; for (let k = 0; k < 4; k++) { if (Math.random() < .3) continue; const o = AC.createOscillator(), gg = AC.createGain(); o.type = 'sine'; o.frequency.value = f(scale[Math.floor(Math.random() * scale.length)]); gg.gain.setValueAtTime(0, t + k * .45); gg.gain.linearRampToValueAtTime(.8, t + k * .45 + .01); gg.gain.exponentialRampToValueAtTime(.001, t + k * .45 + 2.2); o.connect(gg); gg.connect(box); o.start(t + k * .45); o.stop(t + k * .45 + 2.3) } }
    timers.push(setInterval(pluck, 2000))
  }
  // a cinema hum
  if (page === 'films') { const o = AC.createOscillator(), gg = AC.createGain(); o.frequency.value = 50; gg.gain.value = .012; o.connect(gg); gg.connect(master); o.start() }
}
function stop() { if (!started) return; started = false; timers.forEach(clearInterval); timers = []; const m = master; m.gain.setTargetAtTime(0, AC.currentTime, .3); setTimeout(() => { try { m.disconnect() } catch (e) { } }, 1500); label() }

/* ---------- presence of the other (shared version only) ---------- */
const here = document.createElement('div'); here.className = 'nj-here'; here.setAttribute('role', 'status'); here.innerHTML = '<i></i><span></span>'; document.body.appendChild(here)
const pageName = { monde: 'la planète', journal: 'le journal', musique: 'la musique', films: 'les films' }
;(async () => {
  await store.ready
  if (!(window.claude && window.claude.use)) return
  let room = null; try { room = await window.claude.use('room') } catch (e) { }
  if (!room) return
  try { await room.presence({ page, city: who() === 'lina' ? 'Paris' : 'Tokyo' }) } catch (e) { }
  room.onPeers(async ch => {
    const others = ch.peers.filter(p => !p.isMe && p.kind === 'viewer')
    window.dispatchEvent(new CustomEvent('nj-presence', { detail: others.map(p => ({ city: p.presence && p.presence.city, page: p.presence && p.presence.page })) }))
    if (!others.length) { here.classList.remove('on'); return }
    const o = others[0]; if (o.by) await resolveNames([o.by])
    const wn = o.by ? nameOf(o.by) : 'Ton amour'
    here.querySelector('span').textContent = `${wn === 'toi' ? 'L’autre' : wn} est là, en ce moment, sur ${pageName[o.presence && o.presence.page] || 'le site'}`
    here.classList.add('on')
  }, () => { })
})()

/* ---------- phone notifications (ntfy) ---------- */
const bell = document.createElement('button'); bell.type = 'button'; bell.className = 'nj-bell'; bell.setAttribute('aria-label', 'Notifications sur le téléphone')
bell.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9a6 6 0 0 1 12 0c0 6 2.5 7.5 2.5 7.5h-17S6 15 6 9"/><path d="M10 20a2.2 2.2 0 0 0 4 0"/></svg>'
tools.prepend(bell)
const np = document.createElement('div'); np.className = 'nj-np'; np.setAttribute('role', 'dialog'); np.setAttribute('aria-modal', 'true'); np.setAttribute('aria-label', 'Notifications')
np.innerHTML = `<div class="sh"><button class="x" aria-label="Fermer">×</button>
<h2>Sur ton téléphone</h2><p class="lead">Une notification quand une lettre arrive, quand une dédicace se pose sur la platine, quand un film rejoint notre liste, et 15 minutes avant une séance.</p>
<div class="st"><b>1</b><div><p>Sur cet appareil, tu es :</p><div class="seg2"><button data-w="lina">Lina · Paris</button><button data-w="evan">Evan · Tokyo</button></div></div></div>
<div class="st"><b>2</b><div><p>Installe l’app gratuite <b>ntfy</b> sur ton téléphone (pas de compte à créer).</p><div class="stores"><a class="b" href="https://apps.apple.com/app/ntfy/id1625396347" target="_blank" rel="noopener">iPhone</a><a class="b" href="https://play.google.com/store/apps/details?id=io.heckel.ntfy" target="_blank" rel="noopener">Android</a></div></div></div>
<div class="st"><b>3</b><div><p>Dans l’app, touche <b>+</b> et abonne-toi à ce nom, exactement :</p><div class="code"><code id="njTopic"></code><button class="b" id="njCopy">Copier</button></div></div></div>
<div class="st"><b>4</b><div><p>Envoie-toi un essai :</p><button class="b red" id="njTest">Recevoir une notification test</button><div class="msg" id="njMsg" role="status"></div></div></div>
<label class="tg"><input type="checkbox" id="njOn"> Prévenir l’autre quand j’envoie quelque chose</label>
<p class="fine">Le texte des lettres n’est jamais mis dans la notification : elle dit seulement qu’une lettre est arrivée. Les notifications passent par ntfy.sh, un service gratuit.</p>
<details><summary>Code du couple (le même pour nous deux)</summary><input id="njBase" maxlength="40" autocomplete="off" spellcheck="false"><button class="b" id="njBaseOk">Enregistrer</button></details></div>`
document.body.appendChild(np)
const q = s => np.querySelector(s)
function refreshNP() {
  np.querySelectorAll('[data-w]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.w === who())))
  q('#njTopic').textContent = topicOf(who()); q('#njOn').checked = notifOn(); q('#njBase').value = ntfyBase()
  bell.classList.toggle('off', !notifOn())
  np.querySelectorAll('.st').forEach((e, i) => e.style.transitionDelay = (np.classList.contains('on') ? .15 + i * .08 : 0) + 's')
}
function openNP() { np.classList.add('on'); refreshNP(); setTimeout(() => q('.x').focus(), 300) }
let whoChanged = false
function closeNP() { np.classList.remove('on'); refreshNP(); bell.focus(); if (whoChanged) setTimeout(() => location.reload(), 350) }
bell.addEventListener('click', openNP)
q('.x').addEventListener('click', closeNP); np.addEventListener('click', e => { if (e.target === np) closeNP() })
addEventListener('keydown', e => { if (e.key === 'Escape' && np.classList.contains('on')) closeNP() })
np.querySelectorAll('[data-w]').forEach(b => b.addEventListener('click', () => { if (b.dataset.w !== who()) whoChanged = true; setWho(b.dataset.w); refreshNP(); window.dispatchEvent(new CustomEvent('nj-who')) }))
q('#njCopy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(topicOf(who())); q('#njCopy').textContent = 'Copié ✓' } catch (e) { const r = document.createRange(); r.selectNodeContents(q('#njTopic')); getSelection().removeAllRanges(); getSelection().addRange(r) } setTimeout(() => q('#njCopy').textContent = 'Copier', 1800) })
q('#njTest').addEventListener('click', async () => {
  q('#njMsg').textContent = 'Envoi…'; q('#njMsg').style.color = '#6b6585'
  const was = notifOn(); if (!was) setNotifOn(true)
  const ok = await notify({ to: who(), title: 'Ça marche ✨', message: 'Bonjour ' + NAME[who()] + ' ! C’est ici que tu recevras les lettres, les dédicaces et les séances.', tags: ['sparkles'] })
  if (!was) setNotifOn(false)
  q('#njMsg').style.color = ok ? '#1f8a4c' : '#c22d3a'; q('#njMsg').textContent = ok ? 'Envoyée : regarde ton téléphone.' : 'L’envoi a échoué. Ce navigateur bloque peut-être ntfy.sh.'
  bell.classList.remove('ring'); void bell.offsetWidth; bell.classList.add('ring')
})
q('#njOn').addEventListener('change', e => { setNotifOn(e.target.checked); refreshNP() })
q('#njBaseOk').addEventListener('click', () => { const v = q('#njBase').value.trim().replace(/[^\w-]/g, ''); if (v.length >= 8) setNtfyBase(v); refreshNP() })
refreshNP()
window.njRing = () => { bell.classList.remove('ring'); void bell.offsetWidth; bell.classList.add('ring') }

/* ---------- signature verticale, transitions entre pages, boutons aimantés ---------- */
const sig = document.createElement('div'); sig.className = 'nj-sig'; sig.setAttribute('aria-hidden', 'true'); sig.innerHTML = '<b>パリと東京</b><span>Paris ⇄ Tokyo · ' + ({ monde: '地球', journal: '手紙', carnet: '手帳', musique: '音楽', films: '映画', carte: '地図' }[page] || '') + '</span>'
const sigCss = document.createElement('style'); sigCss.textContent = `
.nj-sig{position:fixed;right:calc(20px + env(safe-area-inset-right));top:50%;transform:translateY(-50%);z-index:19;writing-mode:vertical-rl;display:flex;gap:10px;align-items:center;pointer-events:none;mix-blend-mode:difference;color:#fff}
.nj-sig b{font:400 15px 'Zen Old Mincho',serif;letter-spacing:.5em}
.nj-sig span{font:500 8.5px 'Zen Kaku Gothic New',sans-serif;letter-spacing:.32em;text-transform:uppercase;opacity:.7}
.nj-veil{position:fixed;inset:0;z-index:2147483640;pointer-events:none;display:grid;place-items:center;background:#17132b;color:#f4ede3;clip-path:inset(0 0 0 0);transition:clip-path .9s cubic-bezier(.76,0,.24,1)}
.nj-veil.gone{clip-path:inset(0 0 100% 0)}
.nj-veil.come{clip-path:inset(100% 0 0 0);transition:none}
.nj-veil b{font:400 clamp(60px,9vw,140px)/1 'Zen Old Mincho',serif;letter-spacing:.1em;writing-mode:vertical-rl;opacity:.9}
@media (max-width:760px){.nj-sig{display:none}}`
document.head.appendChild(sigCss); document.body.appendChild(sig)
const KANJI = { 'index.html': '年', 'journal.html': '手紙', 'carnet.html': '手帳', 'musique.html': '音楽', 'salle.html': '映画', 'carte.html': '地図' }
const veil = document.createElement('div'); veil.className = 'nj-veil'; veil.innerHTML = '<b>' + ({ monde: '地球', journal: '手紙', carnet: '手帳', musique: '音楽', films: '映画', carte: '地図' }[page] || '') + '</b>'; document.body.appendChild(veil)
requestAnimationFrame(() => setTimeout(() => veil.classList.add('gone'), 250))
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href]'); if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || a.target === '_blank') return
  const href = a.getAttribute('href'); if (!/^[\w-]+\.html(\?|#|$)/.test(href) || a.dataset.go) return
  e.preventDefault(); if (window.njLeave) return window.njLeave(href); const k = KANJI[href.split(/[?#]/)[0]] || ''; veil.querySelector('b').textContent = k; veil.classList.remove('gone'); veil.classList.add('come'); void veil.offsetWidth; veil.classList.remove('come'); setTimeout(() => { location.href = href }, 850)
}, true)
addEventListener('pageshow', e => { if (e.persisted) veil.classList.add('gone') })
if (matchMedia('(pointer:fine)').matches) addEventListener('pointermove', e => {
  document.querySelectorAll('.btn,.nj-bell,.nj-sound').forEach(b => { const r = b.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy); if (d < 90 && r.width) b.style.translate = `${dx * .18}px ${dy * .25}px`; else if (b.style.translate) b.style.translate = '' })
}, { passive: true })

/* identité animée en 3D (générique, transitions, avions qui passent, titres) */
// la scène des transitions en kanji (motion3d.js) est retirée : elle figeait le navigateur sur Mac
if (/[?&]m3d/.test(location.search)) import('./motion3d.js').catch(() => { })
