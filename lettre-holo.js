// Écrire une lettre — version « holo-chrome + Teenage Engineering » choisie par Lina (planche blocnote-modeles.jpg, modèles 2 et 3).
// Une feuille en verre holographique, et dessous un petit appareil blanc à touches rondes pour l'encre, les photos et l'envoi.
// La lettre rejoint le journal comme avant : même collection, 8 h de voyage, mêmes notifications.
import { store, who, NAME, notify } from './lib.js'

const G = window.gsap
const H8 = 8 * 3600 * 1000
const me = () => who(), other = () => who() === 'lina' ? 'evan' : 'lina'
const cityOf = w => w === 'lina' ? 'Paris' : 'Tokyo'
const tzOf = c => c === 'Tokyo' ? 'Asia/Tokyo' : 'Europe/Paris'
const fmtH = (ms, tz) => new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(new Date(ms))
const fmtD = (ms, tz) => new Intl.DateTimeFormat('fr-FR', { day: '2-digit', month: 'short', timeZone: tz }).format(new Date(ms)).toUpperCase().replace('.', '')

// encres (les trois molettes de l'appareil)
const INKS = [['#2a1f5c', 'VIOLET'], ['#141418', 'NOIR'], ['#1d3fd6', 'BLEU']]
let ink = 0
try { ink = +(localStorage.getItem('nj-holo-ink') || 0) % INKS.length } catch (e) { }

/* sons de touches (synthétisés, pas de fichiers) */
let AC = null
function key(f = 1800, d = .05, g = .18) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime, o = AC.createOscillator(), v = AC.createGain(); o.type = 'square'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f / 3, t + d); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + d + .04); o.connect(v); v.connect(AC.destination); o.start(t); o.stop(t + d + .05) } catch (e) { } }
function whoosh() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime, n = AC.sampleRate * .9, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = AC.createBufferSource(); s.buffer = b; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(3200, t + .8); const v = AC.createGain(); v.gain.value = .25; s.connect(f); f.connect(v); v.connect(AC.destination); s.start(t) } catch (e) { } }

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=IBM+Plex+Mono:wght@400;500;700&display=swap');
.hx{position:fixed;inset:0;z-index:90;display:none;overflow:hidden;color:#1a1530;font:12px/1.3 'IBM Plex Mono',monospace;text-transform:uppercase;letter-spacing:.02em}
.hx.on{display:block}
.hx a{color:inherit;font-weight:700;font-size:11px}
.hx button{font:inherit;color:inherit;text-transform:inherit;cursor:pointer}
/* fond holographique */
.hx-bg{position:absolute;inset:-20%;background:linear-gradient(125deg,#cfd3e6 0%,#e9e3f6 22%,#b9b7e8 40%,#f4f1fb 55%,#c6c9e4 72%,#dcd2f2 100%);background-size:200% 200%;animation:hxBg 18s ease-in-out infinite alternate}
@keyframes hxBg{to{background-position:100% 100%}}
.hx-blob{position:absolute;border-radius:50%;filter:blur(60px);opacity:.75;mix-blend-mode:multiply}
.hx-blob.a{width:46vw;height:46vw;left:-8vw;top:-10vw;background:radial-gradient(circle,#9b8cff,transparent 65%);animation:hxA 16s ease-in-out infinite alternate}
.hx-blob.b{width:40vw;height:40vw;right:-10vw;bottom:-14vw;background:radial-gradient(circle,#7fd3ff,transparent 65%);animation:hxA 20s ease-in-out infinite alternate-reverse}
.hx-blob.c{width:30vw;height:30vw;right:18vw;top:6vh;background:radial-gradient(circle,#ffb8e6,transparent 65%);animation:hxA 13s ease-in-out infinite alternate}
@keyframes hxA{to{transform:translate(6vw,5vh) scale(1.15)}}
.hx-grain{position:absolute;inset:0;opacity:.18;background-image:repeating-linear-gradient(0deg,rgba(255,255,255,.5) 0 1px,transparent 1px 3px);pointer-events:none}
/* barre du haut */
.hx-top{position:absolute;left:18px;right:18px;top:14px;display:flex;justify-content:space-between;gap:10px;z-index:3;font-weight:500}
.hx-steps{display:flex;gap:14px}.hx-steps span{opacity:.4}.hx-steps span.on{opacity:1}
.hx-x{background:none;border:0;padding:0;font-weight:500}
/* la feuille de verre */
.hx-stage{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);width:min(640px,92vw);display:flex;flex-direction:column;align-items:center;gap:18px;z-index:2}
.hx-sheet{position:relative;width:100%;height:min(50vh,470px);border-radius:26px;padding:20px 24px 16px;display:flex;flex-direction:column;
  background:linear-gradient(150deg,rgba(255,255,255,.62),rgba(255,255,255,.22) 45%,rgba(255,255,255,.42));border:1px solid rgba(255,255,255,.9);
  box-shadow:inset 0 1px 0 #fff,inset 0 -1px 0 rgba(255,255,255,.5),0 30px 80px rgba(60,40,140,.25),0 2px 0 rgba(255,255,255,.6);backdrop-filter:blur(22px) saturate(1.5);-webkit-backdrop-filter:blur(22px) saturate(1.5);overflow:hidden}
.hx-sheet::before{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.75) 45%,rgba(196,180,255,.35) 50%,transparent 62%);background-size:250% 100%;animation:hxShine 7s ease-in-out infinite}
@keyframes hxShine{0%,100%{background-position:120% 0}50%{background-position:-20% 0}}
.hx-meta{display:flex;justify-content:space-between;font-size:11px;opacity:.75;padding-bottom:10px;border-bottom:1px solid rgba(26,21,48,.15)}
.hx-txt{flex:1;width:100%;margin-top:12px;border:0;outline:0;resize:none;background:transparent;text-transform:none;font:400 19px/1.5 'Archivo';font-stretch:100%;letter-spacing:-.005em;color:var(--ink,#2a1f5c)}
.hx-txt::placeholder{color:rgba(26,21,48,.35)}
.hx-ph{display:flex;gap:8px;min-height:0}
.hx-ph div{position:relative;width:64px;height:64px;border-radius:12px;background:#fff center/cover;border:1px solid #fff;box-shadow:0 6px 16px rgba(60,40,140,.2)}
.hx-ph span{position:absolute;right:-6px;top:-6px;width:18px;height:18px;border-radius:50%;background:#1a1530;color:#fff;font-size:11px;display:grid;place-items:center;cursor:pointer}
.hx-sign{text-align:right;font:900 15px 'Archivo';font-stretch:125%;letter-spacing:-.02em;padding-top:6px}
/* l'appareil (Teenage Engineering) */
.hx-dev{width:100%;display:grid;grid-template-columns:auto 1fr auto;gap:16px;align-items:center;padding:14px 16px;border-radius:22px;background:linear-gradient(#f7f7f4,#e6e6e1);
  box-shadow:inset 0 1px 0 #fff,inset 0 -2px 0 rgba(0,0,0,.06),0 18px 40px rgba(40,30,90,.22),0 2px 4px rgba(0,0,0,.08)}
.hx-knobs{display:flex;gap:12px;align-items:center}
.hx-k{position:relative;width:46px;height:46px;border-radius:50%;border:0;background:linear-gradient(#fbfbf8,#e2e2dc);box-shadow:0 3px 0 #c9c9c2,0 5px 10px rgba(0,0,0,.15),inset 0 1px 0 #fff;display:grid;place-items:center;transition:transform .08s,box-shadow .08s}
.hx-k i{width:24px;height:24px;border-radius:50%;background:var(--c);box-shadow:inset 0 -3px 5px rgba(0,0,0,.35),inset 0 2px 3px rgba(255,255,255,.35)}
.hx-k.on::after{content:'';position:absolute;bottom:-9px;width:5px;height:5px;border-radius:50%;background:#ff5a1f;box-shadow:0 0 6px #ff5a1f}
.hx-k small{position:absolute;top:-15px;font-size:8px;opacity:.55;letter-spacing:.08em}
.hx-k:active,.hx-key:active,.hx-send:active{transform:translateY(3px);box-shadow:0 0 0 #c9c9c2,0 2px 4px rgba(0,0,0,.15),inset 0 1px 0 #fff}
.hx-lcd{height:58px;border-radius:10px;background:#0d0e10;color:#e9ecf2;padding:8px 12px;display:flex;flex-direction:column;justify-content:space-between;font-size:10px;box-shadow:inset 0 2px 6px rgba(0,0,0,.6);overflow:hidden}
.hx-lcd b{font:700 15px 'IBM Plex Mono';letter-spacing:.04em;color:#fff}
.hx-lcd .r{display:flex;justify-content:space-between;opacity:.6}
.hx-lcd .dot{color:#ff5a1f}
.hx-keys{display:flex;gap:10px;align-items:center}
.hx-key{position:relative;height:46px;min-width:46px;padding:0 12px;border-radius:23px;border:0;background:linear-gradient(#fbfbf8,#e2e2dc);box-shadow:0 3px 0 #c9c9c2,0 5px 10px rgba(0,0,0,.15),inset 0 1px 0 #fff;font-weight:700;font-size:11px;transition:transform .08s,box-shadow .08s}
.hx .hx-send{height:52px;padding:0 22px;border-radius:26px;border:0;background:linear-gradient(#ff7a3d,#ff5a1f);color:#fff;font-weight:700;letter-spacing:.06em;box-shadow:0 4px 0 #c63d0c,0 8px 16px rgba(255,90,31,.35),inset 0 1px 0 rgba(255,255,255,.5);transition:transform .08s,box-shadow .08s}
.hx .hx-send:disabled{filter:grayscale(1) brightness(1.15);opacity:.55;cursor:default}
/* capsule et trajet */
.hx-cap{position:absolute;left:50%;top:46%;width:120px;height:46px;margin:-23px 0 0 -60px;border-radius:23px;display:none;z-index:4;
  background:linear-gradient(180deg,#ffffff 0%,#c9c6dc 30%,#f5f3ff 48%,#8f8ab0 52%,#e7e4f6 70%,#b4b0cc 100%);box-shadow:0 10px 30px rgba(60,40,140,.35),inset 0 1px 0 #fff}
.hx-cap::after{content:'';position:absolute;left:12px;right:12px;top:8px;height:8px;border-radius:4px;background:linear-gradient(90deg,rgba(255,255,255,0),#fff,rgba(255,255,255,0))}
.hx-route{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);width:min(680px,90vw);display:none;z-index:3;text-align:center}
.hx-route h2{margin:0 0 26px;font:900 clamp(34px,6.5vw,86px)/.86 'Archivo';font-stretch:125%;letter-spacing:-.045em;color:#1a1530}
.hx-line{position:relative;height:2px;background:rgba(26,21,48,.18);margin:34px 10px}
.hx-line i{position:absolute;left:0;top:0;height:2px;width:0;background:#ff5a1f;box-shadow:0 0 10px #ff5a1f}
.hx-line b{position:absolute;top:-6px;width:14px;height:14px;border-radius:50%;background:#1a1530}
.hx-line b.p{left:-7px}.hx-line b.t{right:-7px}
.hx-line span{position:absolute;top:16px;font-weight:500}.hx-line span.p{left:-10px}.hx-line span.t{right:-10px}
.hx-route p{text-transform:none;font:400 16px/1.5 'Archivo';margin:46px auto 22px;max-width:520px}
.hx-route .row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
.hx-route a,.hx-route button{text-decoration:none}
@media(max-width:640px){.hx-dev{grid-template-columns:1fr;justify-items:center}.hx-lcd{width:100%}.hx-sheet{height:44vh}.hx-steps span:not(.on){display:none}}
`

let root = null, posting = false, PH = []
const $ = s => root.querySelector(s)

function build() {
  if (root) return
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st)
  root = document.createElement('div'); root.className = 'hx'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Écrire une lettre')
  root.innerHTML = `
  <div class="hx-bg"></div><div class="hx-blob a"></div><div class="hx-blob b"></div><div class="hx-blob c"></div><div class="hx-grain"></div>
  <div class="hx-top"><div class="hx-steps"><span data-i="0">01 ÉCRIRE</span><span data-i="1">02 SCELLER</span><span data-i="2">03 ENVOYER</span></div><button class="hx-x" type="button">FERMER ×</button></div>
  <div class="hx-stage">
    <div class="hx-sheet"><div class="hx-meta"><span class="m1"></span><span class="m2"></span></div>
      <textarea class="hx-txt" maxlength="6000" spellcheck="true" aria-label="Ma lettre"></textarea>
      <div class="hx-ph"></div><div class="hx-sign"></div></div>
    <div class="hx-dev">
      <div class="hx-knobs" role="group" aria-label="Encre">${INKS.map(([c, n], i) => `<button class="hx-k" type="button" data-ink="${i}" aria-label="Encre ${n.toLowerCase()}" style="--c:${c}"><small>${n}</small><i></i></button>`).join('')}</div>
      <div class="hx-lcd" aria-live="polite"><div class="r"><span class="l1"></span><span class="dot">●</span></div><b class="l2"></b><div class="r"><span class="l3"></span><span class="l4"></span></div></div>
      <div class="hx-keys"><button class="hx-key" type="button" id="hxPh" aria-label="Ajouter une photo">+ PHOTO</button><input type="file" accept="image/*" hidden id="hxFi"><button class="hx-send" type="button" id="hxGo">ENVOYER</button></div>
    </div>
  </div>
  <div class="hx-cap"></div>
  <div class="hx-route"><h2 class="ttl"></h2><div class="hx-line"><i></i><b class="p"></b><b class="t"></b><span class="p"></span><span class="t"></span></div><p class="t2"></p>
    <div class="row"><button class="hx-key again" type="button">ÉCRIRE UNE AUTRE LETTRE</button><a class="hx-key" href="journal.html" style="display:inline-flex;align-items:center">VOIR LE JOURNAL</a><button class="hx-key close" type="button">FERMER</button></div></div>`
  document.body.appendChild(root)
  $('.hx-x').onclick = close; root.querySelector('.close').onclick = close; root.querySelector('.again').onclick = () => { key(); reset() }
  root.querySelectorAll('.hx-k').forEach(b => b.onclick = () => { ink = +b.dataset.ink; try { localStorage.setItem('nj-holo-ink', ink) } catch (e) { } key(1400 + ink * 300); paint() })
  $('#hxPh').onclick = () => { key(); if (PH.length < 2) $('#hxFi').click() }
  $('#hxFi').onchange = async () => { const f = $('#hxFi').files[0]; $('#hxFi').value = ''; if (!f || PH.length >= 2) return; try { PH.push(await shrink(f)); photos() } catch (e) { } }
  $('.hx-txt').oninput = lcd
  $('#hxGo').onclick = () => { key(900, .08, .25); send() }
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('on') && !posting) close() })
}

async function shrink(file) {
  const url = URL.createObjectURL(file), img = new Image(); img.src = url; await img.decode()
  const k = Math.min(1, 520 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k)
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); return c.toDataURL('image/jpeg', .8)
}
function photos() {
  const el = $('.hx-ph'); el.innerHTML = ''
  PH.forEach((src, i) => { const d = document.createElement('div'); d.style.backgroundImage = `url(${src})`; const x = document.createElement('span'); x.textContent = '×'; x.setAttribute('aria-label', 'Retirer la photo'); x.onclick = () => { PH.splice(i, 1); photos() }; d.appendChild(x); el.appendChild(d) })
  $('#hxPh').textContent = PH.length >= 2 ? '2/2 PHOTOS' : '+ PHOTO'; lcd()
}
function paint() {
  root.style.setProperty('--ink', INKS[ink][0])
  root.querySelectorAll('.hx-k').forEach((b, i) => b.classList.toggle('on', i === ink))
}
function lcd() {
  const n = $('.hx-txt').value.trim().length, to = cityOf(other()), arr = Date.now() + H8
  $('.l1').textContent = `${cityOf(me()).toUpperCase()} → ${to.toUpperCase()}`
  $('.l2').textContent = n ? `${String(n).padStart(4, '0')} SIGNES` : 'PRÊT'
  $('.l3').textContent = `ARRIVÉE ${fmtH(arr, tzOf(to))} ${to === 'Tokyo' ? 'JST' : 'PARIS'}`
  $('.l4').textContent = PH.length ? PH.length + ' PHOTO' + (PH.length > 1 ? 'S' : '') : ''
  $('#hxGo').disabled = !n
}
function steps(i) { root.querySelectorAll('.hx-steps span').forEach((s, k) => s.classList.toggle('on', k === i)) }

function reset() {
  posting = false; PH = []; photos()
  const c = cityOf(me()), now = Date.now()
  $('.m1').textContent = `${c.toUpperCase()} — ${fmtD(now, tzOf(c))} ${fmtH(now, tzOf(c))}`
  $('.m2').textContent = `POUR ${NAME[other()].toUpperCase()}`
  $('.hx-sign').textContent = NAME[me()].toUpperCase()
  const t = $('.hx-txt'); t.value = ''; t.placeholder = `Mon ${other() === 'evan' ? 'Evan' : 'cœur'},\n\n…`
  G.set(['.hx-stage', '.hx-sheet', '.hx-dev'].map(s => $(s)), { clearProps: 'all' }); $('.hx-cap').style.display = 'none'; $('.hx-route').style.display = 'none'
  paint(); lcd(); steps(0); setTimeout(() => t.focus(), 350)
}

async function send() {
  const text = $('.hx-txt').value.trim(); if (!text || posting) return; posting = true; $('#hxGo').disabled = true
  const sheet = $('.hx-sheet'), dev = $('.hx-dev'), cap = $('.hx-cap'), r = sheet.getBoundingClientRect()
  // 02 SCELLER : la feuille se referme en capsule chromée
  steps(1); $('.l2').textContent = 'SCELLEMENT…'
  await G.timeline()
    .to(dev, { y: 40, opacity: 0, duration: .45, ease: 'power2.in' })
    .to(sheet, { scaleY: .1, scaleX: .2, borderRadius: 200, opacity: 0, duration: .75, ease: 'power3.inOut' }, '-=.1')
    .add(() => { cap.style.display = 'block'; G.set(cap, { x: 0, y: (r.top + r.height / 2) - innerHeight * .46, scale: .4, opacity: 0 }) }, '-=.35')
    .to(cap, { scale: 1, opacity: 1, duration: .5, ease: 'back.out(2)' }, '-=.3')
  // 03 ENVOYER : la capsule part
  steps(2); whoosh()
  await G.timeline().to(cap, { y: '-=14', duration: .25, ease: 'power1.out' }).to(cap, { y: -innerHeight, scaleX: .55, scaleY: 1.5, opacity: .2, duration: .7, ease: 'power3.in' })
  cap.style.display = 'none'
  let L
  try { L = await store_(text) } catch (e) {
    posting = false; G.set([sheet, dev], { clearProps: 'all' }); steps(0); lcd(); $('.l2').textContent = 'ÉCHEC — RÉESSAYER'; return
  }
  route(L)
}

async function store_(text) {
  await store.ready
  const sentAt = Date.now(), L = { from: store.me, fromCity: cityOf(me()), toCity: cityOf(other()), text: text.slice(0, 6000), sentAt, arriveAt: sentAt + H8, opened: false,
    style: { theme: 'holo', tool: 'feutre', ink: INKS[ink][0], paper: '#f4f1fb', env: '#d9d5ec', wax: '#ff5a1f', stamp: 'avion', liner: 'uni', mark: 'coeur' }, photos: PH.slice(), stk: [], objs: [], via: 'chambre' }
  if (/[?&]essai/.test(location.search)) return L // page d’essai : rien n’est envoyé
  if (store.db) { await store.db.collection('letters').doc().set(L) }
  else { const K = 'notre-journal-3d'; let a = []; try { a = JSON.parse(localStorage.getItem(K)) || [] } catch (e) { } a.push({ id: Math.random().toString(36).slice(2), ...L }); localStorage.setItem(K, JSON.stringify(a)) }
  const nm = NAME[me()], hh = fmtH(L.arriveAt, tzOf(L.toCity))
  notify({ title: '✉️ ' + nm + ' t’a écrit', message: 'La lettre a quitté ' + L.fromCity + '. Elle arrive à ' + hh + ', dans 8 heures.', tags: ['love_letter'], page: 'journal.html' })
  notify({ title: '💌 Ta lettre est arrivée', message: 'La lettre de ' + nm + ' vient d’arriver dans ta boîte.', tags: ['postbox'], at: L.arriveAt, page: 'journal.html' })
  dispatchEvent(new CustomEvent('nj-letter-sent', { detail: L }))
  return L
}

function route(L) {
  const el = $('.hx-route'); el.style.display = 'block'
  el.querySelector('.ttl').innerHTML = `${L.fromCity.toUpperCase()}<br>→ ${L.toCity.toUpperCase()}`
  el.querySelector('span.p').textContent = `${L.fromCity.toUpperCase()} ${fmtH(L.sentAt, tzOf(L.fromCity))}`
  el.querySelector('span.t').textContent = `${L.toCity.toUpperCase()} ${fmtH(L.arriveAt, tzOf(L.toCity))}`
  el.querySelector('.t2').textContent = `Ma lettre est partie de ${L.fromCity} à ${fmtH(L.sentAt, tzOf(L.fromCity))}. Elle arrivera à ${L.toCity} à ${fmtH(L.arriveAt, tzOf(L.toCity))}, heure de ${L.toCity}, dans 8 heures. ${NAME[other()]} recevra une notification à son arrivée.`
  G.fromTo(el, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .6 })
  G.fromTo(el.querySelector('.hx-line i'), { width: '0%' }, { width: '3%', duration: 1.4, ease: 'power2.out', delay: .3 })
  posting = false
}

let onClose = null
export function openLetter(cb) {
  build(); onClose = cb || null; root.classList.add('on'); reset()
  G.fromTo(root, { opacity: 0 }, { opacity: 1, duration: .5 })
  G.fromTo($('.hx-sheet'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'power3.out', delay: .1 })
  G.fromTo($('.hx-dev'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .8, ease: 'power3.out', delay: .25 })
}
function close() { G.to(root, { opacity: 0, duration: .4, onComplete: () => { root.classList.remove('on'); onClose && onClose() } }) }
