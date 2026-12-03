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
const INKS = [['#ece8ff', 'LUNE'], ['#c4b2ff', 'VIOLET'], ['#ff8a93', 'ROUGE']]
let ink = 0, mark = 0
const MARKS = () => ['♥', '愛', NAME[who()][0]]
try { mark = +(localStorage.getItem('nj-holo-mark') || 0) % 3 } catch (e) { }
try { ink = +(localStorage.getItem('nj-holo-ink2') || 0) % INKS.length } catch (e) { }

/* sons de touches (synthétisés, pas de fichiers) */
let AC = null
function key(f = 1800, d = .05, g = .18) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime, o = AC.createOscillator(), v = AC.createGain(); o.type = 'square'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f / 3, t + d); v.gain.setValueAtTime(g, t); v.gain.exponentialRampToValueAtTime(.0001, t + d + .04); o.connect(v); v.connect(AC.destination); o.start(t); o.stop(t + d + .05) } catch (e) { } }
function whoosh() { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime, n = AC.sampleRate * .9, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = AC.createBufferSource(); s.buffer = b; const f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(3200, t + .8); const v = AC.createGain(); v.gain.value = .25; s.connect(f); f.connect(v); v.connect(AC.destination); s.start(t) } catch (e) { } }

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=IBM+Plex+Mono:wght@400;500;700&display=swap');
.hx{position:fixed;inset:0;z-index:90;display:none;overflow:hidden;color:#ece8ff;font:12px/1.3 'IBM Plex Mono',monospace;text-transform:uppercase;letter-spacing:.02em}
.hx.on{display:block}
.hx *,.hx *::before,.hx *::after{box-sizing:border-box}
.hx a{color:inherit;font-weight:700;font-size:11px}
.hx button{font:inherit;color:inherit;text-transform:inherit;cursor:pointer}
/* fond holographique */
.hx-bg{position:absolute;inset:0;background:radial-gradient(ellipse 60% 50% at 72% 28%,rgba(107,77,255,.32),transparent 70%),radial-gradient(ellipse 45% 40% at 15% 85%,rgba(255,42,58,.12),transparent 70%),radial-gradient(ellipse at 50% 50%,#120a2e 0%,#06041a 60%,#030210 100%)}
.hx-bg::after{content:'';position:absolute;inset:0;background-image:radial-gradient(1px 1px at 12% 18%,#fff,transparent),radial-gradient(1px 1px at 33% 72%,#fff,transparent),radial-gradient(1.5px 1.5px at 58% 12%,#fff,transparent),radial-gradient(1px 1px at 81% 64%,#fff,transparent),radial-gradient(1px 1px at 91% 22%,#fff,transparent),radial-gradient(1.5px 1.5px at 24% 41%,#fff,transparent),radial-gradient(1px 1px at 67% 88%,#fff,transparent),radial-gradient(1px 1px at 45% 35%,#fff,transparent);background-size:340px 340px;opacity:.8;animation:hxTw 4s ease-in-out infinite alternate}
@keyframes hxTw{to{opacity:.4}}
@keyframes hxBg{to{background-position:100% 100%}}
.hx-blob{position:absolute;border-radius:50%;filter:blur(70px);opacity:.35;mix-blend-mode:screen}
.hx-blob.a{width:46vw;height:46vw;left:-8vw;top:-10vw;background:radial-gradient(circle,#9b8cff,transparent 65%);animation:hxA 16s ease-in-out infinite alternate}
.hx-blob.b{width:40vw;height:40vw;right:-10vw;bottom:-14vw;background:radial-gradient(circle,#7fd3ff,transparent 65%);animation:hxA 20s ease-in-out infinite alternate-reverse}
.hx-blob.c{width:30vw;height:30vw;right:18vw;top:6vh;background:radial-gradient(circle,#ffb8e6,transparent 65%);animation:hxA 13s ease-in-out infinite alternate}
@keyframes hxA{to{transform:translate(6vw,5vh) scale(1.15)}}
.hx-grain{position:absolute;inset:0;opacity:.04;background-image:repeating-linear-gradient(0deg,rgba(255,255,255,.5) 0 1px,transparent 1px 3px);pointer-events:none}
/* barre du haut */
.hx-top{position:absolute;left:18px;right:18px;top:14px;display:flex;justify-content:space-between;gap:10px;z-index:3;font-weight:500}
.hx-steps{display:flex;gap:14px}.hx-steps span{opacity:.4}.hx-steps span.on{opacity:1}
.hx-x{background:none;border:0;padding:0;font-weight:500}
/* la feuille de verre */
.hx-stage{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);width:min(640px,92vw);display:flex;flex-direction:column;align-items:center;gap:18px;z-index:2}
.hx-sheet{position:relative;width:100%;height:min(50vh,470px);border-radius:26px;padding:20px 24px 16px;display:flex;flex-direction:column;
  background:linear-gradient(150deg,rgba(60,44,140,.42),rgba(20,14,50,.35) 45%,rgba(50,36,120,.4));border:1px solid rgba(200,180,255,.45);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 30px 80px rgba(0,0,0,.5),0 0 60px rgba(107,77,255,.18);backdrop-filter:blur(22px) saturate(1.5);-webkit-backdrop-filter:blur(22px) saturate(1.5);overflow:hidden}
.hx-sheet::before{content:'';position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.75) 45%,rgba(196,180,255,.35) 50%,transparent 62%);background-size:250% 100%;animation:hxShine 7s ease-in-out infinite}
@keyframes hxShine{0%,100%{background-position:120% 0}50%{background-position:-20% 0}}
.hx-meta{display:flex;justify-content:space-between;font-size:11px;opacity:.75;padding-bottom:10px;border-bottom:1px solid rgba(236,232,255,.18)}
.hx-txt{flex:1;width:100%;margin-top:12px;border:0;outline:0;resize:none;background:transparent;text-transform:none;font:400 19px/1.5 'Archivo';font-stretch:100%;letter-spacing:-.005em;color:var(--ink,#ece8ff)}
.hx-txt::placeholder{color:rgba(236,232,255,.35)}
.hx-ph{display:flex;gap:8px;min-height:0}
.hx-ph div{position:relative;width:64px;height:64px;border-radius:12px;background:#fff center/cover;border:1px solid #fff;box-shadow:0 6px 16px rgba(60,40,140,.2)}
.hx-ph span{position:absolute;right:-6px;top:-6px;width:18px;height:18px;border-radius:50%;background:#1a1530;color:#fff;font-size:11px;display:grid;place-items:center;cursor:pointer}
.hx-sign{align-self:flex-end;font:900 22px 'Archivo';font-stretch:125%;letter-spacing:-.02em;padding-top:6px;background:linear-gradient(100deg,#4d4870 0%,#ffffff 18%,#8d88b0 32%,#f4f1ff 46%,#5f5a80 60%,#ffffff 76%,#6d6a86 100%);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:hxChrome 5s linear infinite;filter:drop-shadow(0 1px 0 rgba(255,255,255,.8))}
@keyframes hxChrome{to{background-position:-300% 0}}
/* B : contour arc-en-ciel qui s'allume quand on écrit */
@property --hxa{syntax:'<angle>';inherits:false;initial-value:0deg}
.hx-wrap{position:relative;width:100%}
.hx-rim,.hx-glow{position:absolute;inset:-2px;border-radius:28px;pointer-events:none;background:conic-gradient(from var(--hxa),#ff7ad9,#ffd36e,#7dffcf,#6fb7ff,#a98bff,#ff7ad9);animation:hxSpin 6s linear infinite}
.hx-rim{padding:2px;-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:.55;transition:opacity .4s}
.hx-glow{filter:blur(22px);opacity:.18;transition:opacity .5s;z-index:-1}
.hx-wrap.typing .hx-rim{opacity:1}.hx-wrap.typing .hx-glow{opacity:.6}
.hx-wrap.typing .hx-rim,.hx-wrap.typing .hx-glow{animation-duration:2.2s}
@keyframes hxSpin{to{--hxa:360deg}}
/* C : reflets irisés qui suivent la souris */
.hx-iri{position:absolute;inset:0;border-radius:inherit;pointer-events:none;mix-blend-mode:soft-light;opacity:0;transition:opacity .4s;
  background:radial-gradient(260px circle at var(--mx,50%) var(--my,50%),rgba(255,255,255,.9),transparent 60%),conic-gradient(from 90deg at var(--mx,50%) var(--my,50%),#ff9ae6,#ffe28a,#8affd6,#8ac4ff,#c4a2ff,#ff9ae6)}
.hx-sheet:hover .hx-iri{opacity:.75}
/* pliage */
.hx-fold{position:fixed;z-index:6;perspective:1400px;pointer-events:none}
.hx-fold .card{position:absolute;inset:0;transform-style:preserve-3d}
.hx-pn{position:absolute;left:0;width:100%;transform-style:preserve-3d}
.hx-pn>div{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden;border:1px solid rgba(255,255,255,.9);
  background:linear-gradient(150deg,rgba(255,255,255,.78),rgba(236,230,255,.55) 50%,rgba(255,255,255,.7));box-shadow:inset 0 1px 0 #fff}
.hx-pn>.bk{transform:rotateX(180deg);background:linear-gradient(160deg,#f6f4ff,#d9d3f3 45%,#fbfaff 55%,#c9c2ea)}
.hx-pn .ct{position:absolute;left:0;width:100%;padding:20px 24px 16px;color:var(--ink,#ece8ff)}
.hx-pn .ct .tx{white-space:pre-wrap;margin-top:12px;font:400 19px/1.5 'Archivo';text-transform:none}
.hx-sweep{position:absolute;inset:0;pointer-events:none;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.95) 48%,rgba(190,170,255,.6) 52%,transparent 65%);background-size:300% 100%;background-position:150% 0;mix-blend-mode:screen}
.hx-chute{position:fixed;left:0;right:0;top:0;overflow:hidden;z-index:6;pointer-events:none}

/* l'appareil (Teenage Engineering) */
.hx-dev{position:relative;width:100%;display:grid;grid-template-columns:auto 1fr auto;gap:16px;align-items:center;padding:20px 16px 14px;border-radius:22px;background:linear-gradient(160deg,rgba(214,200,255,.62),rgba(160,138,240,.42) 55%,rgba(196,182,255,.55)),repeating-linear-gradient(90deg,rgba(255,255,255,.08) 0 1px,transparent 1px 22px);border:1px solid rgba(255,255,255,.8);backdrop-filter:blur(18px) saturate(1.4);-webkit-backdrop-filter:blur(18px) saturate(1.4);
  box-shadow:inset 0 1px 0 #fff,inset 0 -2px 0 rgba(80,50,180,.15),0 18px 40px rgba(60,40,140,.28)}
.hx-slot{position:absolute;left:22%;right:22%;top:6px;height:7px;border-radius:4px;background:linear-gradient(#1b1430,#3a2d6a);box-shadow:inset 0 2px 3px rgba(0,0,0,.6),0 1px 0 rgba(255,255,255,.7)}
.hx-slot::after{content:'';position:absolute;inset:-3px -6px;border-radius:6px;box-shadow:0 0 0 1px rgba(255,255,255,.5);}
.hx-dev.busy .hx-slot{box-shadow:inset 0 2px 3px rgba(0,0,0,.6),0 0 14px #b49bff}
.hx-bar{height:3px;background:rgba(255,255,255,.15);margin-top:2px}.hx-bar i{display:block;height:100%;width:0;background:#ff5a1f;box-shadow:0 0 8px #ff5a1f}
.hx-knobs{display:flex;gap:12px;align-items:center}
.hx-k{position:relative;width:46px;height:46px;border-radius:50%;border:0;background:linear-gradient(rgba(255,255,255,.85),rgba(228,220,255,.6));border:1px solid rgba(255,255,255,.9);box-shadow:0 3px 0 rgba(120,95,210,.55),0 5px 10px rgba(0,0,0,.15),inset 0 1px 0 #fff;display:grid;place-items:center;transition:transform .08s,box-shadow .08s}
.hx-k i{width:24px;height:24px;border-radius:50%;background:var(--c);box-shadow:inset 0 -3px 5px rgba(0,0,0,.35),inset 0 2px 3px rgba(255,255,255,.35)}
.hx-k.on::after{content:'';position:absolute;bottom:-9px;width:5px;height:5px;border-radius:50%;background:#ff5a1f;box-shadow:0 0 6px #ff5a1f}
.hx-k small{position:absolute;top:-15px;font-size:8px;opacity:.55;letter-spacing:.08em}
.hx-k:active,.hx-key:active,.hx-send:active{transform:translateY(3px);box-shadow:0 0 0 #c9c9c2,0 2px 4px rgba(0,0,0,.15),inset 0 1px 0 #fff}
.hx-lcd{height:58px;border-radius:10px;background:#0d0e10;color:#e9ecf2;padding:8px 12px;display:flex;flex-direction:column;justify-content:space-between;font-size:10px;box-shadow:inset 0 2px 6px rgba(0,0,0,.6);overflow:hidden}
.hx-lcd b{font:700 15px 'IBM Plex Mono';letter-spacing:.04em;color:#fff}
.hx-lcd .r{display:flex;justify-content:space-between;opacity:.6}
.hx-lcd .dot{color:#ff5a1f}
.hx-keys{display:flex;gap:10px;align-items:center}
.hx-key.mk{font:700 17px 'Archivo';min-width:46px;padding:0}
/* cachet chromé */
.hx-seal{position:absolute;left:50%;top:50%;width:66px;height:66px;margin:-33px 0 0 -33px;border-radius:50%;display:grid;place-items:center;z-index:5;transform:translateZ(4px);
  background:radial-gradient(circle at 32% 28%,#fff 0 8%,transparent 30%),conic-gradient(from 20deg,#8f8ab0,#fff,#6d6a86,#e9e6ff,#5f5a80,#fff,#8f8ab0);
  box-shadow:0 6px 14px rgba(60,40,140,.35),inset 0 0 0 3px rgba(255,255,255,.7),inset 0 -4px 8px rgba(40,30,80,.35)}
.hx-seal b{font:900 26px 'Archivo';color:#4a4570;text-shadow:0 1px 0 #fff,0 -1px 0 rgba(40,30,80,.4)}
/* lumière dans l'appareil et rayon vers l'autre ville */
.hx-in{position:absolute;left:50%;top:10px;width:150px;height:70px;margin-left:-75px;border-radius:10px;pointer-events:none;opacity:0;z-index:-1;
  background:linear-gradient(120deg,#ff9ae6,#ffe28a,#8affd6,#8ac4ff,#c4a2ff);filter:blur(10px)}
.hx-dev>*:not(.hx-in){position:relative;z-index:1}
.hx-dev>.hx-slot{position:absolute}
.hx-beam{position:fixed;width:3px;margin-left:-1.5px;top:0;pointer-events:none;z-index:5;transform-origin:50% 100%;
  background:linear-gradient(to top,rgba(255,255,255,1),rgba(196,162,255,.9) 30%,rgba(138,196,255,.5) 70%,transparent);box-shadow:0 0 18px 4px rgba(180,150,255,.6)}
.hx-spark{position:fixed;width:6px;height:6px;border-radius:50%;background:#fff;box-shadow:0 0 10px #c4a2ff;pointer-events:none;z-index:5}
.hx-key{position:relative;height:46px;min-width:46px;padding:0 12px;border-radius:23px;border:0;background:linear-gradient(rgba(255,255,255,.85),rgba(228,220,255,.6));border:1px solid rgba(255,255,255,.9);box-shadow:0 3px 0 rgba(120,95,210,.55),0 5px 10px rgba(0,0,0,.15),inset 0 1px 0 #fff;font-weight:700;font-size:11px;transition:transform .08s,box-shadow .08s}
.hx .hx-send{height:52px;padding:0 22px;border-radius:26px;border:0;background:linear-gradient(#ff4d5b,#ff2a3a);color:#fff;font-weight:700;letter-spacing:.06em;box-shadow:0 4px 0 #b3121f,0 8px 16px rgba(255,42,58,.35),inset 0 1px 0 rgba(255,255,255,.5);transition:transform .08s,box-shadow .08s}
.hx .hx-send:disabled{filter:grayscale(1) brightness(1.15);opacity:.55;cursor:default}
/* capsule et trajet */
.hx-cap{position:absolute;left:50%;top:46%;width:120px;height:46px;margin:-23px 0 0 -60px;border-radius:23px;display:none;z-index:4;
  background:linear-gradient(180deg,#ffffff 0%,#c9c6dc 30%,#f5f3ff 48%,#8f8ab0 52%,#e7e4f6 70%,#b4b0cc 100%);box-shadow:0 10px 30px rgba(60,40,140,.35),inset 0 1px 0 #fff}
.hx-cap::after{content:'';position:absolute;left:12px;right:12px;top:8px;height:8px;border-radius:4px;background:linear-gradient(90deg,rgba(255,255,255,0),#fff,rgba(255,255,255,0))}
.hx-route{position:absolute;left:50%;top:44%;transform:translate(-50%,-50%);width:min(680px,90vw);display:none;z-index:3;text-align:center}
.hx-route h2{margin:0 0 26px;font:900 clamp(34px,6.5vw,86px)/.86 'Archivo';font-stretch:125%;letter-spacing:-.045em;color:#fff}
.hx-line{position:relative;height:2px;background:rgba(236,232,255,.2);margin:34px 10px}
.hx-line i{position:absolute;left:0;top:0;height:2px;width:0;background:#ff2a3a;box-shadow:0 0 10px #ff2a3a}
.hx-line b{position:absolute;top:-6px;width:14px;height:14px;border-radius:50%;background:#ece8ff}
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
  root = document.createElement('div'); root.className = 'hx'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'L’émetteur : écrire une lettre')
  root.innerHTML = `
  <div class="hx-bg"></div><div class="hx-blob a"></div><div class="hx-blob b"></div><div class="hx-blob c"></div><div class="hx-grain"></div>
  <div class="hx-top"><div class="hx-steps"><span>L’ÉMETTEUR ·</span><span data-i="0">01 ÉCRIRE</span><span data-i="1">02 SCELLER</span><span data-i="2">03 ENVOYER</span></div><button class="hx-x" type="button">FERMER ×</button></div>
  <div class="hx-stage">
    <div class="hx-wrap"><div class="hx-glow"></div><div class="hx-sheet"><div class="hx-iri"></div><div class="hx-meta"><span class="m1"></span><span class="m2"></span></div>
      <textarea class="hx-txt" maxlength="6000" spellcheck="true" aria-label="Ma lettre"></textarea>
      <div class="hx-ph"></div><div class="hx-sign"></div></div><div class="hx-rim"></div></div>
    <div class="hx-dev"><div class="hx-in"></div><div class="hx-slot"></div>
      <div class="hx-knobs" role="group" aria-label="Encre">${INKS.map(([c, n], i) => `<button class="hx-k" type="button" data-ink="${i}" aria-label="Encre ${n.toLowerCase()}" style="--c:${c}"><small>${n}</small><i></i></button>`).join('')}</div>
      <div class="hx-lcd" aria-live="polite"><div class="r"><span class="l1"></span><span class="dot">●</span></div><b class="l2"></b><div class="hx-bar"><i></i></div><div class="r"><span class="l3"></span><span class="l4"></span></div></div>
      <div class="hx-keys"><button class="hx-key mk" type="button" id="hxMk" aria-label="Changer le cachet"></button><button class="hx-key" type="button" id="hxPh" aria-label="Ajouter une photo">+ PHOTO</button><input type="file" accept="image/*" hidden id="hxFi"><button class="hx-send" type="button" id="hxGo">ENVOYER</button></div>
    </div>
  </div>
  <div class="hx-route"><h2 class="ttl"></h2><div class="hx-line"><i></i><b class="p"></b><b class="t"></b><span class="p"></span><span class="t"></span></div><p class="t2"></p>
    <div class="row"><button class="hx-key again" type="button">ÉCRIRE UNE AUTRE LETTRE</button><a class="hx-key" href="journal.html" style="display:inline-flex;align-items:center">VOIR LE JOURNAL</a><button class="hx-key close" type="button">FERMER</button></div></div>`
  document.body.appendChild(root)
  $('.hx-x').onclick = close; root.querySelector('.close').onclick = close; root.querySelector('.again').onclick = () => { key(); reset() }
  root.querySelectorAll('.hx-k').forEach(b => b.onclick = () => { ink = +b.dataset.ink; try { localStorage.setItem('nj-holo-ink2', ink) } catch (e) { } key(1400 + ink * 300); paint() })
  $('#hxMk').onclick = () => { mark = (mark + 1) % 3; try { localStorage.setItem('nj-holo-mark', mark) } catch (e) { } key(1100, .06); $('#hxMk').textContent = MARKS()[mark]; G.fromTo('#hxMk', { rotate: -20 }, { rotate: 0, duration: .4, ease: 'back.out(3)' }) }
  $('#hxPh').onclick = () => { key(); if (PH.length < 2) $('#hxFi').click() }
  $('#hxFi').onchange = async () => { const f = $('#hxFi').files[0]; $('#hxFi').value = ''; if (!f || PH.length >= 2) return; try { PH.push(await shrink(f)); photos() } catch (e) { } }
  let tt; $('.hx-txt').oninput = () => { lcd(); const w = $('.hx-wrap'); w.classList.add('typing'); clearTimeout(tt); tt = setTimeout(() => w.classList.remove('typing'), 700) }
  $('.hx-sheet').onpointermove = e => { const r = e.currentTarget.getBoundingClientRect(); e.currentTarget.style.setProperty('--mx', (e.clientX - r.left) + 'px'); e.currentTarget.style.setProperty('--my', (e.clientY - r.top) + 'px') }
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
  $('#hxMk').textContent = MARKS()[mark]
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
function steps(i) { root.querySelectorAll('.hx-steps span[data-i]').forEach((s, k) => s.classList.toggle('on', k === i)) }

function reset() {
  posting = false; PH = []; photos()
  const c = cityOf(me()), now = Date.now()
  $('.m1').textContent = `${c.toUpperCase()} — ${fmtD(now, tzOf(c))} ${fmtH(now, tzOf(c))}`
  $('.m2').textContent = `POUR ${NAME[other()].toUpperCase()}`
  $('.hx-sign').textContent = NAME[me()].toUpperCase()
  const t = $('.hx-txt'); t.value = ''; t.placeholder = `Mon ${other() === 'evan' ? 'Evan' : 'cœur'},\n\n…`
  G.set(['.hx-stage', '.hx-sheet', '.hx-dev', '.hx-bar i'].map(s => $(s)), { clearProps: 'all' }); $('.hx-wrap').style.visibility = ''; $('.hx-dev').classList.remove('busy'); root.querySelectorAll('.hx-fold,.hx-chute,.hx-beam,.hx-spark').forEach(e => e.remove()); $('.hx-route').style.display = 'none'
  paint(); lcd(); steps(0); setTimeout(() => t.focus(), 350)
}

const wait = ms => new Promise(r => setTimeout(r, ms))
async function send() {
  const text = $('.hx-txt').value.trim(); if (!text || posting) return; posting = true; $('#hxGo').disabled = true
  const wrap = $('.hx-wrap'), sheet = $('.hx-sheet'), dev = $('.hx-dev'), r = sheet.getBoundingClientRect(), W = r.width, H = r.height, h3 = H / 3
  // 02 SCELLER : la feuille de verre se plie en trois
  steps(1); $('.l2').textContent = 'PLIAGE…'
  const fold = document.createElement('div'); fold.className = 'hx-fold'; Object.assign(fold.style, { left: r.left + 'px', top: r.top + 'px', width: W + 'px', height: H + 'px' })
  const card = document.createElement('div'); card.className = 'card'; fold.appendChild(card)
  const ct = `<div class="hx-meta"><span>${$('.m1').textContent}</span><span>${$('.m2').textContent}</span></div><div class="tx"></div>`
  const P = [0, 1, 2].map(i => {
    const pn = document.createElement('div'); pn.className = 'hx-pn'; Object.assign(pn.style, { top: i * h3 + 'px', height: h3 + 'px', transformOrigin: i === 0 ? '50% 100%' : '50% 0%', borderRadius: i === 0 ? '26px 26px 0 0' : i === 2 ? '0 0 26px 26px' : '0' })
    pn.innerHTML = `<div class="fr" style="border-radius:inherit"><div class="ct" style="top:${-i * h3}px;height:${H}px">${ct}</div></div><div class="bk" style="border-radius:inherit"></div>`
    pn.querySelector('.tx').textContent = text; card.appendChild(pn); return pn
  })
  P[1].style.top = h3 + 'px'; P[0].style.zIndex = 3; P[2].style.zIndex = 2
  const sweep = document.createElement('div'); sweep.className = 'hx-sweep'; sweep.style.top = h3 + 'px'; sweep.style.height = h3 + 'px'; sweep.style.borderRadius = '10px'; card.appendChild(sweep)
  root.appendChild(fold); wrap.style.visibility = 'hidden'
  key(500, .12, .2)
  await G.timeline()
    .to(P[2], { rotateX: 180, z: 1, duration: .8, ease: 'power3.inOut' })
    .add(() => key(420, .1, .18))
    .to(P[0], { rotateX: -180, z: 2, duration: .8, ease: 'power3.inOut' }, '-=.25')
  // la lettre pliée devient une carte de verre qui se retourne (Milkinside)
  const seal = document.createElement('div'); seal.className = 'hx-seal'; seal.innerHTML = `<b>${MARKS()[mark]}</b>`; seal.style.top = (h3 * 1.5) + 'px'; card.appendChild(seal)
  await G.timeline().fromTo(seal, { scale: 2.4, opacity: 0, rotate: -40 }, { scale: 1, opacity: 1, rotate: 0, duration: .45, ease: 'power4.in' }).add(() => { key(160, .2, .4); key(90, .3, .3) }).to(card, { y: 6, duration: .08, yoyo: true, repeat: 1 })
  $('.l2').textContent = 'SCELLÉE'
  const dr = dev.getBoundingClientRect(), slot = $('.hx-slot').getBoundingClientRect()
  const cw = Math.min(260, W * .5), k = cw / W
  await G.timeline()
    .to(card, { scale: k, rotateY: 360, rotateZ: -4, y: -h3 * .2, duration: 1.3, ease: 'power3.inOut' })
    .to(sweep, { backgroundPosition: '-150% 0', duration: 1, ease: 'power2.inOut' }, '-=1.1')
  // 03 ENVOYER : la carte glisse dans la fente de l'appareil translucide
  steps(2); dev.classList.add('busy'); $('.l2').textContent = 'INSERTION…'
  const chute = document.createElement('div'); chute.className = 'hx-chute'; chute.style.height = (slot.top + slot.height / 2) + 'px'; root.appendChild(chute)
  const fr = fold.getBoundingClientRect(); chute.appendChild(fold); fold.style.position = 'absolute'; fold.style.left = r.left + 'px'; fold.style.top = r.top + 'px'
  const cardMidX = r.left + W / 2, cardBottom = r.top + H / 2 + (h3 / 2) * k  // bas de la carte pliée, après réduction
  const dx = (slot.left + slot.width / 2) - cardMidX, toSlot = (slot.top - 6) - (cardBottom - h3 * .2 * 1)
  await G.timeline()
    .to(card, { x: dx, y: `+=${toSlot}`, rotateZ: 0, duration: .7, ease: 'power2.inOut' })
    .add(whoosh)
    .to(card, { y: `+=${h3 * k + 30}`, duration: .9, ease: 'power2.in' })
  fold.remove(); chute.remove()
  const inn = $('.hx-in'); G.fromTo(inn, { opacity: 0, x: -60 }, { opacity: .95, x: 60, duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: 1 })
  const sx = slot.left + slot.width / 2, beam = document.createElement('div'); beam.className = 'hx-beam'; beam.style.left = sx + 'px'; beam.style.height = slot.top + 'px'; root.appendChild(beam)
  G.fromTo(beam, { scaleY: 0, opacity: 1 }, { scaleY: 1, duration: .9, delay: .5, ease: 'power3.out' })
  for (let i = 0; i < 18; i++) { const sp = document.createElement('div'); sp.className = 'hx-spark'; sp.style.left = (sx - 3) + 'px'; sp.style.top = slot.top + 'px'; root.appendChild(sp)
    G.fromTo(sp, { y: 0, x: 0, opacity: 1, scale: Math.random() + .4 }, { y: -slot.top * (.4 + Math.random() * .6), x: (Math.random() - .5) * 120, opacity: 0, duration: 1.2 + Math.random(), delay: .5 + i * .07, ease: 'power2.out', onComplete: () => sp.remove() }) }
  // l'appareil envoie
  const bar = $('.hx-bar i'); $('.l2').textContent = 'ENVOI → ' + cityOf(other()).toUpperCase()
  let L
  const save = store_(text)
  await G.to(bar, { width: '100%', duration: 1.6, ease: 'power1.inOut', onUpdate() { $('.l4').textContent = Math.round(parseFloat(bar.style.width)) + '%' } })
  try { L = await save } catch (e) {
    posting = false; dev.classList.remove('busy'); wrap.style.visibility = ''; G.set(bar, { width: 0 }); steps(0); lcd(); $('.l2').textContent = 'ÉCHEC — RÉESSAYER'; return
  }
  key(2200, .05, .2); await wait(120); key(2600, .05, .2)
  $('.l2').textContent = 'ENVOYÉE'
  { const b = root.querySelector('.hx-beam'); b && G.to(b, { opacity: 0, duration: .5, onComplete: () => b.remove() }) }
  await G.to($('.hx-stage'), { y: 30, opacity: 0, duration: .6, delay: .5, ease: 'power2.in' })
  route(L)
}

async function store_(text) {
  await store.ready
  const sentAt = Date.now(), L = { from: store.me, fromCity: cityOf(me()), toCity: cityOf(other()), text: text.slice(0, 6000), sentAt, arriveAt: sentAt + H8, opened: false,
    style: { theme: 'holo', tool: 'feutre', ink: INKS[ink][0], paper: '#f4f1fb', env: '#d9d5ec', wax: '#ff5a1f', stamp: 'avion', liner: 'uni', mark: ['coeur', 'ai', 'init'][mark] }, photos: PH.slice(), stk: [], objs: [], via: 'chambre' }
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
