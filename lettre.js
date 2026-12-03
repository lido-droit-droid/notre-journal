// Écrire une vraie lettre depuis la chambre : écrire sur le bloc-notes, arracher la page, la plier,
// la glisser dans l'enveloppe, la sceller à la cire, coller le timbre et la poster dans la boîte aux lettres.
// La lettre rejoint le journal (même collection, 8 h de voyage, mêmes notifications).
import { store, who, NAME, notify, wrap } from './lib.js'
import { drawStampOn } from './stamps.js'
import { STICKERS } from './stickers.js'
import { draw as illDraw, drawSVG as illSVG, toImg as illImg } from './illus.js'
// petits dessins à la main dans les marges de la feuille (ils restent sur la lettre)
const DOODLES = [['avion', 4, 6, 58, -8], ['coeur', 2, 520, 46, 6], ['etoile', 420, 300, 34, 0], ['plume', 404, 470, 56, 4]]

const G = window.gsap
const H8 = 8 * 3600 * 1000
const me = () => who(), other = () => who() === 'lina' ? 'evan' : 'lina'
const cityOf = w => w === 'lina' ? 'Paris' : 'Tokyo'
const tzOf = c => c === 'Tokyo' ? 'Asia/Tokyo' : 'Europe/Paris'
const fmtH = (ms, tz) => new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(new Date(ms))
const fmtD = (ms, tz) => new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: tz }).format(new Date(ms))

const OPT = {
  paper: [['#fbf8f1', 'Ivoire'], ['#ffffff', 'Blanc'], ['#f7e3df', 'Rose'], ['#e4ebf5', 'Ciel'], ['#dcc6a3', 'Kraft']],
  ink: [['#1f2d63', 'Bleu nuit'], ['#1c1c1e', 'Noir'], ['#6b3f22', 'Sépia'], ['#7d1d2c', 'Bordeaux'], ['#24503c', 'Vert']],
  tool: [['plume', 'Stylo plume'], ['crayon', 'Crayon'], ['feutre', 'Feutre']],
  env: [['#ece0c7', 'Crème'], ['#c7a57b', 'Kraft'], ['#eac3c1', 'Rose'], ['#2b3658', 'Nuit'], ['#bcc6b0', 'Sauge']],
  liner: [['sakura', 'Sakura'], ['vagues', 'Vagues'], ['avion', 'Par avion'], ['uni', 'Uni']],
  wax: [['#8f1a12', 'Rouge'], ['#55101d', 'Bordeaux'], ['#b38b3f', 'Or'], ['#1f4a35', 'Vert'], ['#1f2f6b', 'Bleu']],
  mark: [['coeur', '♥'], ['ai', '愛'], ['init', 'Initiale']],
  stamp: [['avion', 'Par avion'], ['fuji', 'Mont Fuji'], ['eiffel', 'Paris'], ['sakura', 'Sakura'], ['coeur', 'Amour']]
}
const TOOLF = { plume: "'Gochi Hand'", crayon: "'Nothing You Could Do'", feutre: "'Permanent Marker'" }
const ST = { paper: '#fbf8f1', ink: '#1f2d63', tool: 'plume', env: '#ece0c7', liner: 'sakura', wax: '#8f1a12', mark: 'coeur', stamp: 'avion' }
try { Object.assign(ST, JSON.parse(localStorage.getItem('nj-lettre') || '{}')) } catch (e) { }
const save = () => { try { localStorage.setItem('nj-lettre', JSON.stringify(ST)) } catch (e) { } }

/* ---------- sons de papier (synthétisés) ---------- */
let AC = null
function noise(dur, f0, f1, gain, q = 1) {
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime, n = AC.sampleRate * dur, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0)
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) * (Math.random() < .7 ? 1 : .3)
    const s = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = b; fl.type = 'bandpass'; fl.Q.value = q
    fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur)
    s.connect(fl); fl.connect(g); g.connect(AC.destination); s.start(t)
  } catch (e) { }
}
function thud(f = 90, gain = .5) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(f * 2, t); o.frequency.exponentialRampToValueAtTime(f, t + .12); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.0001, t + .3); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + .32) } catch (e) { } }
const SND = { rip: () => { noise(.55, 2500, 900, .5, .7); setTimeout(() => noise(.25, 3200, 1500, .3, .8), 120) }, fold: () => noise(.22, 1400, 500, .25, .6), slide: () => noise(.5, 900, 300, .2, .5), seal: () => thud(70, .6), stamp: () => thud(140, .45), clunk: () => { thud(60, .7); setTimeout(() => noise(.3, 600, 200, .3, .8), 60) } }

/* ---------- styles ---------- */
const CSS = `
#lx{position:fixed;inset:0;z-index:95;display:none;color:#f3e9dc;font-family:'Zen Kaku Gothic New',sans-serif;
  background:radial-gradient(90% 80% at 50% 50%,rgba(20,10,4,.05),rgba(20,10,4,.62)) ,url(img/bureau.jpg) center/cover,#2e1c11}
#lx.on{display:block}
#lx::before{content:'';position:absolute;inset:0;opacity:.12;pointer-events:none;background-image:repeating-linear-gradient(90deg,rgba(0,0,0,.18) 0 2px,transparent 2px 60px),url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E")}
.lx-top{position:absolute;top:18px;left:24px;right:24px;display:flex;justify-content:space-between;align-items:center;z-index:5}
.lx-steps{display:flex;gap:6px;flex-wrap:wrap}
.lx-steps span{font-size:11px;letter-spacing:.16em;text-transform:uppercase;padding:7px 12px;border-radius:999px;border:1px solid rgba(243,233,220,.18);color:#bba892}
.lx-steps span.on{background:#f3e9dc;color:#2a1a10;border-color:#f3e9dc}
.lx-steps span.done{color:#f3e9dc}
.lx-x{background:none;border:1px solid rgba(243,233,220,.4);color:#f3e9dc;border-radius:999px;min-height:40px;padding:0 16px;font:500 11px 'Zen Kaku Gothic New';letter-spacing:.18em;text-transform:uppercase;cursor:pointer}
.lx-stage{position:absolute;left:50%;top:50%;width:1200px;height:760px;transform-origin:50% 50%;perspective:1800px}
.lx-side{position:absolute;right:24px;top:50%;transform:translateY(-50%);width:230px;z-index:5;display:flex;flex-direction:column;gap:18px}
.lx-side h4{margin:0 0 8px;font:500 11px 'Zen Kaku Gothic New';letter-spacing:.2em;text-transform:uppercase;color:#e0b878}
.lx-sw{display:flex;flex-wrap:wrap;gap:8px}
.lx-sw button{width:34px;height:34px;border-radius:50%;border:2px solid rgba(243,233,220,.25);cursor:pointer;padding:0;position:relative}
.lx-sw button.on{border-color:#f3e9dc;box-shadow:0 0 0 3px rgba(243,233,220,.18)}
.lx-sw button.t{width:auto;border-radius:999px;padding:0 12px;height:34px;background:transparent;color:#f3e9dc;font:500 12px 'Zen Kaku Gothic New'}
.lx-sw button.t.on{background:#f3e9dc;color:#2a1a10}
.lx-sw canvas{width:46px;height:58px;border-radius:2px;cursor:pointer;border:2px solid transparent;transition:transform .2s}
.lx-sw canvas.on{border-color:#f3e9dc;transform:translateY(-3px)}
.lx-dock{position:absolute;left:50%;bottom:26px;transform:translateX(-50%);display:flex;gap:12px;align-items:center;z-index:5;flex-wrap:wrap;justify-content:center}
.lx-dock p{margin:0 8px 0 0;font:400 16px 'Zen Old Mincho',serif;color:#e8dccb}
.lx-go{min-height:48px;padding:0 26px;border-radius:999px;border:0;background:#f3e9dc;color:#2a1a10;font:500 12px 'Zen Kaku Gothic New';letter-spacing:.2em;text-transform:uppercase;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.35)}
.lx-go:disabled{opacity:.4;cursor:default}
.lx-back{min-height:48px;padding:0 20px;border-radius:999px;border:1px solid rgba(243,233,220,.4);background:none;color:#f3e9dc;font:500 11px 'Zen Kaku Gothic New';letter-spacing:.18em;text-transform:uppercase;cursor:pointer}
/* bloc-notes */
.lx-pad{position:absolute;left:330px;top:40px;width:470px;height:640px;transform-style:preserve-3d}
.lx-stack{position:absolute;inset:14px 0 -10px 0;border-radius:3px;background:#efe8db;box-shadow:0 2px 0 #e3dccd,0 4px 0 #d8d0bf,0 6px 0 #e3dccd,0 8px 0 #cfc6b4,0 30px 60px rgba(0,0,0,.55)}
.lx-bind{position:absolute;left:-6px;right:-6px;top:0;height:30px;border-radius:4px 4px 2px 2px;background:linear-gradient(#a3201a,#7e1712);box-shadow:0 3px 6px rgba(0,0,0,.35);z-index:3}
.lx-bind::after{content:'';position:absolute;left:14px;right:14px;top:9px;height:2px;background:rgba(255,255,255,.18)}
.lx-sheet{position:absolute;left:0;right:0;top:26px;height:600px;border-radius:0 0 3px 3px;padding:34px 40px 28px 64px;box-sizing:border-box;z-index:2;
  background-image:linear-gradient(90deg,transparent 46px,rgba(200,70,70,.35) 46px 48px,transparent 48px),repeating-linear-gradient(transparent 0 33px,rgba(70,100,160,.22) 33px 34px);background-position:0 0,0 62px;
  box-shadow:0 1px 0 rgba(0,0,0,.05);display:flex;flex-direction:column}
.lx-head{font-size:26px;text-align:right;opacity:.9;line-height:34px}
.lx-txt{flex:1;width:100%;border:0;outline:0;resize:none;background:transparent;font-size:28px;line-height:34px;padding:0;margin-top:0;overflow:hidden}
.lx-txt::placeholder{opacity:.38;color:inherit}
.lx-sign{text-align:right;font-size:28px;line-height:34px}
.lx-stub{position:absolute;left:0;right:0;top:26px;height:16px;z-index:2;display:none}
.lx-deco{position:absolute;inset:26px 0 0 0;z-index:3;pointer-events:none}
.lx-dood{position:absolute;inset:26px 0 0 0;z-index:2;pointer-events:none}.lx-dood>div{position:absolute}.lx-dood .il{width:100%;height:100%}
.lx-deco>*{position:absolute;pointer-events:auto;cursor:grab;touch-action:none;filter:drop-shadow(0 3px 4px rgba(0,0,0,.3))}
.lx-deco svg{width:100%;height:100%;display:block;pointer-events:none}
.lx-deco .pola{background:#fff;padding:7px 7px 26px;width:150px}
.lx-deco .pola img{width:100%;aspect-ratio:1;object-fit:cover;display:block;pointer-events:none}
.lx-deco .pola::before{content:'';position:absolute;left:30%;top:-10px;width:40%;height:20px;background:repeating-linear-gradient(90deg,rgba(255,255,255,.4) 0 6px,transparent 6px 12px),#f6b7c9;opacity:.9}
.lx-deco .rm{position:absolute;right:-10px;top:-10px;width:24px;height:24px;border-radius:50%;background:#2a1a10;color:#f3e9dc;font:700 14px/24px sans-serif;text-align:center;display:none;cursor:pointer}
.lx-deco>*:hover .rm{display:block}
.lx-sw .stk{width:44px;height:44px;border-radius:10px;background:rgba(243,233,220,.12);border:1px solid rgba(243,233,220,.2);padding:4px}
.lx-sw .stk svg{width:100%;height:100%}
.lx-sw .ph{width:auto;border-radius:999px;padding:0 14px;height:40px;background:#f3e9dc;color:#2a1a10;font:500 12px 'Zen Kaku Gothic New';letter-spacing:.08em}
/* lettre pliée */
.lx-fold{position:absolute;left:330px;top:66px;width:470px;height:600px;transform-style:preserve-3d;display:none}
.lx-p{position:absolute;left:0;width:470px;height:200px;transform-style:preserve-3d}
.lx-p>div{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden}
.lx-p .b{transform:rotateX(180deg);box-shadow:inset 0 0 40px rgba(0,0,0,.06)}
/* enveloppe */
.lx-env{position:absolute;left:300px;top:250px;width:520px;height:340px;transform-style:preserve-3d;display:none}
.lx-env .card{position:absolute;inset:0;transform-style:preserve-3d;transition:transform 1.1s cubic-bezier(.6,0,.2,1)}
.lx-env .backface,.lx-env .front{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:4px}
.lx-env .front{transform:rotateY(180deg);box-shadow:0 30px 60px rgba(0,0,0,.5)}
.lx-env .inner{position:absolute;inset:0;border-radius:4px;box-shadow:0 30px 60px rgba(0,0,0,.5)}
.lx-env .pocket{position:absolute;inset:0;border-radius:4px;z-index:4;clip-path:polygon(0 0,50% 52%,100% 0,100% 100%,0 100%);box-shadow:inset 0 -2px 0 rgba(0,0,0,.06)}
.lx-env .pocket::after{content:'';position:absolute;inset:0;background:linear-gradient(160deg,rgba(0,0,0,.06),transparent 40%),linear-gradient(200deg,rgba(0,0,0,.06),transparent 40%)}
.lx-env .flap{position:absolute;left:0;right:0;top:0;height:200px;transform-origin:50% 0;transform:rotateX(178deg);z-index:2;transform-style:preserve-3d}
.lx-env .flap>div{position:absolute;inset:0;clip-path:polygon(0 0,100% 0,50% 100%);backface-visibility:hidden;-webkit-backface-visibility:hidden}
.lx-env .flap .in{transform:rotateX(180deg)}
.lx-env .slip{position:absolute;left:38px;width:444px;height:186px;z-index:3;top:-260px}
.lx-env .slip canvas{width:100%;height:100%;box-shadow:0 6px 18px rgba(0,0,0,.25)}
.lx-wax{position:absolute;left:50%;top:186px;width:74px;height:74px;margin:-37px 0 0 -37px;border-radius:50%;z-index:6;display:none;font:700 30px 'Zen Old Mincho',serif;color:rgba(0,0,0,.35);text-align:center;line-height:74px;text-shadow:0 1px 0 rgba(255,255,255,.25)}
.lx-addr{position:absolute;left:150px;top:150px;font-size:34px;line-height:42px}
.lx-air{position:absolute;left:26px;top:24px;font:600 13px 'Zen Kaku Gothic New';letter-spacing:.2em;color:#1f3d8a;border:2px solid #1f3d8a;padding:6px 10px;border-radius:3px}
.lx-air b{font:500 12px 'Zen Old Mincho';letter-spacing:.1em;display:block;color:#a3201a}
.lx-stampslot{position:absolute;right:26px;top:22px;width:92px;height:116px;border:1.5px dashed rgba(0,0,0,.18);border-radius:3px}
.lx-stampslot canvas{position:absolute;inset:0;width:100%;height:100%}
.lx-pm{position:absolute;right:86px;top:44px;width:120px;height:120px;border-radius:50%;border:2.5px solid rgba(30,30,40,.5);display:none;color:rgba(30,30,40,.55);font:600 12px/1.25 'Zen Kaku Gothic New';text-align:center;padding-top:34px;box-sizing:border-box;transform:rotate(-14deg)}
/* boîtes aux lettres */
.lx-box{position:absolute;left:740px;top:20px;width:360px;height:720px;display:none}
.lx-paris{position:absolute;left:30px;top:60px;width:240px;height:300px;border-radius:26px 26px 14px 14px;background:linear-gradient(90deg,#d9a81c,#f5c62f 35%,#e9b823 70%,#c3910f);box-shadow:inset 0 -8px 0 rgba(0,0,0,.12),0 30px 50px rgba(0,0,0,.5)}
.lx-paris .slot{position:absolute;left:30px;right:30px;top:62px;height:16px;border-radius:8px;background:#1b1308;box-shadow:inset 0 3px 4px rgba(0,0,0,.7)}
.lx-paris .lip{position:absolute;left:22px;right:22px;top:50px;height:12px;border-radius:6px 6px 0 0;background:#e3b62a;box-shadow:0 2px 3px rgba(0,0,0,.25)}
.lx-paris .lbl{position:absolute;left:0;right:0;top:110px;text-align:center;font:700 26px 'Zen Kaku Gothic New';letter-spacing:.2em;color:#1d2a63}
.lx-paris .sub{position:absolute;left:0;right:0;top:150px;text-align:center;font:500 12px 'Zen Kaku Gothic New';letter-spacing:.16em;color:#1d2a63;opacity:.8}
.lx-paris .lev{position:absolute;left:50%;top:196px;width:92px;height:56px;margin-left:-46px;border-radius:6px;background:#fff7dc;border:2px solid #1d2a63;font:600 11px/1.4 'Zen Kaku Gothic New';color:#1d2a63;text-align:center;padding-top:8px;box-sizing:border-box}
.lx-paris .post{position:absolute;left:50%;top:300px;width:34px;height:260px;margin-left:-17px;background:linear-gradient(90deg,#2b2b2e,#4a4a4f,#2b2b2e)}
.lx-tokyo{position:absolute;left:40px;top:40px;width:220px;height:420px;border-radius:110px 110px 18px 18px;background:linear-gradient(90deg,#9e1310,#e2261f 35%,#c91c16 70%,#8a0f0c);box-shadow:inset 0 -10px 0 rgba(0,0,0,.18),0 30px 50px rgba(0,0,0,.5)}
.lx-tokyo .slot{position:absolute;left:36px;right:36px;top:110px;height:16px;border-radius:8px;background:#1b0806;box-shadow:inset 0 3px 4px rgba(0,0,0,.7)}
.lx-tokyo .lip{position:absolute;left:28px;right:28px;top:98px;height:12px;border-radius:6px 6px 0 0;background:#d32019;box-shadow:0 2px 3px rgba(0,0,0,.25)}
.lx-tokyo .mk{position:absolute;left:0;right:0;top:160px;text-align:center;font:700 64px 'Zen Old Mincho';color:#fff3ea}
.lx-tokyo .lbl{position:absolute;left:0;right:0;top:250px;text-align:center;font:700 18px 'Zen Old Mincho';letter-spacing:.3em;color:#fff3ea}
.lx-tokyo .sub{position:absolute;left:0;right:0;top:282px;text-align:center;font:500 11px 'Zen Kaku Gothic New';letter-spacing:.2em;color:#ffd9d0}
.lx-tokyo .base{position:absolute;left:30px;right:30px;bottom:-40px;height:46px;background:#2b2b2e;border-radius:4px}
.lx-mb{position:absolute;left:0;top:0;width:360px}
.lx-mb img{width:100%;display:block;filter:drop-shadow(0 30px 30px rgba(0,0,0,.55))}
.lx-mb .slot{position:absolute;height:14px}
.lx-done{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:min(520px,88vw);background:rgba(24,15,10,.8);backdrop-filter:blur(12px);border:1px solid rgba(255,230,200,.16);border-radius:20px;padding:30px;display:none;z-index:8;text-align:center}
.lx-done h3{margin:0 0 10px;font:400 34px/1.1 'Zen Old Mincho',serif}
.lx-done p{margin:0 0 20px;color:#cdbca6;font-size:15px;line-height:1.6}
.lx-done .row{display:flex;gap:10px;justify-content:center;flex-wrap:wrap}
@media(max-width:900px){.lx-side{right:50%;transform:translateX(50%);top:auto;bottom:84px;width:min(96vw,620px);max-height:30vh;overflow:auto;flex-direction:row;flex-wrap:wrap;gap:10px 16px;justify-content:center;background:rgba(24,15,10,.82);padding:10px;border-radius:14px}.lx-side h4{margin-bottom:4px}.lx-sw button{width:28px;height:28px}.lx-sw .stk{width:36px;height:36px}.lx-side:empty{display:none}.lx-steps span:not(.on){display:none}}
`

let root, step = 0, sheetCanvas = null
const STEPS = ['Écrire', 'Arracher', 'Plier', 'Enveloppe', 'Sceller et timbrer', 'Poster']
const $ = s => root.querySelector(s)

function build() {
  if (root) return
  if (!document.querySelector('link[data-lx]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.lx = 1; l.href = 'https://fonts.googleapis.com/css2?family=Gochi+Hand&family=Nothing+You+Could+Do&family=Permanent+Marker&display=swap'; document.head.appendChild(l) }
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st)
  root = document.createElement('div'); root.id = 'lx'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Écrire une lettre')
  root.innerHTML = `
  <div class="lx-top"><div class="lx-steps">${STEPS.map((s, i) => `<span data-i="${i}">${i + 1} · ${s}</span>`).join('')}</div><button class="lx-x" type="button">Retour à la chambre</button></div>
  <div class="lx-stage">
    <div class="lx-pad"><div class="lx-stack"></div><div class="lx-bind"></div><svg class="lx-stub" viewBox="0 0 470 16" preserveAspectRatio="none"><path fill="#f6f1e6"/></svg>
      <div class="lx-sheet"><div class="lx-head"></div><textarea class="lx-txt" maxlength="2400" spellcheck="false"></textarea><div class="lx-sign"></div></div><div class="lx-dood"></div><div class="lx-deco"></div></div>
    <div class="lx-fold"></div>
    <div class="lx-env"><div class="card">
      <div class="backface"><div class="inner"></div><div class="flap"><div class="out"></div><div class="in"></div></div><div class="slip"></div><div class="pocket"></div><div class="lx-wax"></div></div>
      <div class="front"><div class="lx-air">PAR AVION<b>エアメール</b></div><div class="lx-addr"></div><div class="lx-stampslot"></div><div class="lx-pm"></div></div>
    </div></div>
    <div class="lx-box"></div>
  </div>
  <div class="lx-side"></div>
  <div class="lx-dock"><p class="lx-hint"></p><button class="lx-back" type="button">Étape précédente</button><button class="lx-go" type="button"></button></div>
  <div class="lx-done"><h3>Ma lettre est partie</h3><p class="t"></p><div class="row"><button class="lx-go again" type="button">Écrire une autre lettre</button><a class="lx-back" href="journal.html" style="display:inline-flex;align-items:center;text-decoration:none">Voir le journal</a><button class="lx-back close" type="button">Retour à la chambre</button></div></div>`
  document.body.appendChild(root)
  $('.lx-dood').innerHTML = DOODLES.map(([k, x, y, w, r]) => `<div style="left:${x}px;top:${y}px;width:${w}px;height:${w}px;transform:rotate(${r}deg)">${illDraw(k)}</div>`).join('')
  $('.lx-x').onclick = close; $('.lx-done .close').onclick = close; $('.lx-done .again').onclick = () => { $('.lx-done').style.display = 'none'; reset(); go(0) }
  $('.lx-go').onclick = next; $('.lx-back').onclick = () => { if (step > 0 && step < 3) go(0, true) }
  $('.lx-txt').addEventListener('input', () => { const t = $('.lx-txt'); while (t.scrollHeight > t.clientHeight + 2 && t.value.length) t.value = t.value.slice(0, -1); $('.lx-go').disabled = step === 0 && !t.value.trim() })
  addEventListener('resize', fit); addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('on')) close() })
}
function fit() { const n = innerWidth <= 900, s = n ? Math.min(innerWidth / 1060, innerHeight * .62 / 700) : Math.min(innerWidth / 1300, (innerHeight - 40) / 860, 1.15); $('.lx-stage').style.transform = n ? `translate(-50%,-50%) translate(0,-${innerHeight * .17}px) scale(${s})` : `translate(-50%,-50%) scale(${s})` }

/* ---------- options ---------- */
function side(keys) {
  const el = $('.lx-side'); el.innerHTML = ''
  for (const k of keys) {
    const box = document.createElement('div'), h = document.createElement('h4'), sw = document.createElement('div'); sw.className = 'lx-sw'
    h.textContent = { paper: 'Papier', ink: 'Encre', tool: 'Stylo', env: 'Enveloppe', liner: 'Doublure', wax: 'Cire', mark: 'Empreinte du cachet', stamp: 'Timbre' }[k]
    OPT[k].forEach(([v, n]) => {
      let b
      if (k === 'stamp') { b = document.createElement('canvas'); b.width = 92; b.height = 116; drawStampOn(b.getContext('2d'), 92, 116, v); b.title = n; b.setAttribute('role', 'button'); b.setAttribute('aria-label', n) }
      else { b = document.createElement('button'); b.type = 'button'; b.title = n; b.setAttribute('aria-label', n); if (/^#/.test(v)) b.style.background = v; else { b.className = 't'; b.textContent = k === 'mark' && v === 'init' ? NAME[me()][0] : (k === 'mark' ? OPT.mark.find(x => x[0] === v)[1] : n) } }
      if (ST[k] === v) b.classList.add('on')
      b.onclick = () => { ST[k] = v; save(); sw.querySelectorAll('.on').forEach(x => x.classList.remove('on')); b.classList.add('on'); apply(k) }
      sw.appendChild(b)
    })
    box.append(h, sw); el.appendChild(box)
  }
  if (keys.includes('tool')) decoSide(el)
}
const SK = ['coeur', 'sakura', 'etoile', 'fleur', 'fleur2', 'eiffel', 'fuji', 'taiyaki', 'croissant', 'onigiri', 'avion']
let PH = [], STK = []
function decoSide(el) {
  const box = document.createElement('div'), h = document.createElement('h4'), sw = document.createElement('div'); sw.className = 'lx-sw'
  h.textContent = 'Coller sur la feuille'
  const pb = document.createElement('button'); pb.type = 'button'; pb.className = 'ph'; pb.textContent = PH.length >= 2 ? 'Deux photos max' : '+ Une photo'; pb.disabled = PH.length >= 2
  const fi = document.createElement('input'); fi.type = 'file'; fi.accept = 'image/*'; fi.hidden = true
  pb.onclick = () => fi.click()
  fi.onchange = async () => { const f = fi.files[0]; if (!f || PH.length >= 2) return; try { PH.push({ src: await shrink(f), x: 280 - PH.length * 150, y: 300 + PH.length * 20, r: PH.length ? 6 : -5 }); deco(); side(['paper', 'ink', 'tool']) } catch (e) { } }
  sw.append(pb, fi)
  for (const k of SK) { const b = document.createElement('button'); b.type = 'button'; b.className = 'stk'; b.innerHTML = STICKERS[k](); b.setAttribute('aria-label', 'Sticker ' + k); b.onclick = () => { if (STK.length >= 8) return; STK.push({ k, x: 60 + Math.random() * 320, y: 80 + Math.random() * 420, r: Math.round(Math.random() * 30 - 15) }); deco(); SND.stamp() }; sw.appendChild(b) }
  box.append(h, sw); el.appendChild(box)
}
async function shrink(file) {
  const url = URL.createObjectURL(file), img = new Image(); img.src = url; await img.decode()
  const k = Math.min(1, 520 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k)
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); return c.toDataURL('image/jpeg', .8)
}
function deco() {
  const d = $('.lx-deco'); d.innerHTML = ''
  const mk = (it, arr, i, inner, w) => {
    const e = document.createElement('div'); e.innerHTML = inner; Object.assign(e.style, { left: it.x + 'px', top: it.y + 'px', width: w + 'px', transform: `rotate(${it.r}deg)` }); if (!e.classList.length && arr === PH) e.className = 'pola'
    const rm = document.createElement('span'); rm.className = 'rm'; rm.textContent = '×'; rm.onpointerdown = ev => { ev.stopPropagation(); arr.splice(i, 1); deco(); side(['paper', 'ink', 'tool']) }; e.appendChild(rm)
    let g = null
    e.onpointerdown = ev => { if (step !== 0) return; const s = parseFloat(($('.lx-stage').style.transform.match(/scale\(([\d.]+)/) || [0, 1])[1]); g = { x: ev.clientX, y: ev.clientY, l: it.x, t: it.y, s }; e.setPointerCapture(ev.pointerId) }
    e.onpointermove = ev => { if (!g) return; it.x = Math.max(-20, Math.min(440, g.l + (ev.clientX - g.x) / g.s)); it.y = Math.max(-10, Math.min(560, g.t + (ev.clientY - g.y) / g.s)); e.style.left = it.x + 'px'; e.style.top = it.y + 'px' }
    e.onpointerup = () => { g = null }
    d.appendChild(e)
  }
  PH.forEach((p, i) => mk(p, PH, i, `<img src="${p.src}" alt="Photo collée">`, 150))
  STK.forEach((t, i) => { mk(t, STK, i, STICKERS[t.k](), 64); d.lastChild.style.height = '64px' })
}
const loadImg = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src })
const svgURL = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
const LINERS = {
  sakura: c => `radial-gradient(circle at 20% 30%,#f2b8c6 0 6px,transparent 7px) 0 0/44px 44px,radial-gradient(circle at 70% 70%,#f6cfd8 0 5px,transparent 6px) 0 0/44px 44px,${c}`,
  vagues: c => `radial-gradient(circle at 50% 100%,transparent 10px,#2b3f7a 11px 13px,transparent 14px,transparent 18px,#2b3f7a 19px 21px,transparent 22px) 0 0/40px 22px,#e9eef7`,
  avion: c => `repeating-linear-gradient(45deg,#c8202d 0 14px,#fbf8f1 14px 28px,#1f3d8a 28px 42px,#fbf8f1 42px 56px)`,
  uni: c => `linear-gradient(${c},${c})`
}
function apply(k) {
  const sh = $('.lx-sheet'), font = TOOLF[ST.tool]
  sh.style.backgroundColor = ST.paper; sh.style.color = ST.ink;[sh.querySelector('.lx-head'), $('.lx-txt'), $('.lx-sign')].forEach(e => e.style.fontFamily = font + ', cursive')
  $('.lx-txt').style.color = ST.ink
  const env = $('.lx-env'), dark = ST.env === '#2b3658'
  env.querySelector('.inner').style.background = LINERS[ST.liner](shade(ST.env, -10))
  env.querySelector('.pocket').style.background = ST.env; env.querySelector('.flap .out').style.background = shade(ST.env, -4)
  env.querySelector('.flap .in').style.background = LINERS[ST.liner](shade(ST.env, -10))
  const fr = env.querySelector('.front'); fr.style.background = ST.env; fr.style.color = dark ? '#f1e9dc' : ST.ink
  $('.lx-addr').style.fontFamily = font + ', cursive'; $('.lx-air').style.display = ST.liner === 'avion' || ST.stamp === 'avion' ? 'block' : 'none'
  const wx = $('.lx-wax'); wx.style.background = `radial-gradient(circle at 35% 30%,${shade(ST.wax, 30)},${ST.wax} 45%,${shade(ST.wax, -25)} 100%)`; wx.textContent = ST.mark === 'coeur' ? '♥' : ST.mark === 'ai' ? '愛' : NAME[me()][0]
  if (k === 'stamp' && step === 4 && stamped) placeStamp(false)
}
function shade(hex, p) { const n = parseInt(hex.slice(1), 16), f = c => Math.max(0, Math.min(255, Math.round(c + 255 * p / 100))); return '#' + [f(n >> 16), f(n >> 8 & 255), f(n & 255)].map(x => x.toString(16).padStart(2, '0')).join('') }

/* ---------- la page rendue en image (pour la plier) ---------- */
async function renderSheet() {
  const W = 940, H = 1200, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d')
  g.fillStyle = ST.paper; g.fillRect(0, 0, W, H)
  g.strokeStyle = 'rgba(70,100,160,.22)'; g.lineWidth = 2; for (let y = 124 + 66; y < H - 20; y += 68) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke() }
  g.strokeStyle = 'rgba(200,70,70,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(94, 0); g.lineTo(94, H); g.stroke()
  // bord du haut arraché
  g.fillStyle = 'rgba(0,0,0,.06)'; g.beginPath(); g.moveTo(0, 0); for (let x = 0; x <= W; x += 14) g.lineTo(x, 6 + Math.random() * 10); g.lineTo(W, 0); g.closePath(); g.fill()
  const f = TOOLF[ST.tool]; g.fillStyle = ST.ink; g.textBaseline = 'alphabetic'
  g.font = `52px ${f}`; g.textAlign = 'right'; g.fillText($('.lx-head').textContent, W - 80, 116)
  g.textAlign = 'left'; g.font = `56px ${f}`; let y = 116 + 68
  for (const para of $('.lx-txt').value.split('\n')) { const lines = para ? wrap(g, para, W - 128 - 80) : ['']; for (const l of lines) { if (y > H - 100) break; g.fillText(l, 128, y); y += 68 } }
  g.textAlign = 'right'; g.fillText($('.lx-sign').textContent, W - 80, Math.min(y + 20, H - 40))
  const S2 = 2, OY = 0
  for (const [k, x, y, w, r] of DOODLES) { const im = await illImg(illSVG(k)); if (!im) continue; g.save(); g.translate((x + w / 2) * S2, (y + w / 2) * S2); g.rotate(r * Math.PI / 180); g.drawImage(im, -w, -w, w * 2, w * 2); g.restore() }
  for (const p of PH) { const im = await loadImg(p.src); if (!im) continue; g.save(); g.translate((p.x + 75) * S2, (p.y + OY + 95) * S2); g.rotate(p.r * Math.PI / 180); g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 16; g.fillStyle = '#fff'; g.fillRect(-150, -190, 300, 380); g.shadowBlur = 0; const sq = Math.min(im.width, im.height); g.drawImage(im, (im.width - sq) / 2, (im.height - sq) / 2, sq, sq, -136, -176, 272, 272); g.restore() }
  for (const t of STK) { const im = await loadImg(svgURL(STICKERS[t.k]())); if (!im) continue; g.save(); g.translate((t.x + 32) * S2, (t.y + OY + 32) * S2); g.rotate(t.r * Math.PI / 180); g.drawImage(im, -64, -64, 128, 128); g.restore() }
  return c
}

/* ---------- étapes ---------- */
let stamped = false
function reset() {
  stamped = false; sheetCanvas = null; $('.lx-txt').value = ''; PH = []; STK = []; $('.lx-deco').innerHTML = ''
  const pad = $('.lx-pad'), sh = $('.lx-sheet'); G.set([pad, sh, '.lx-deco', '.lx-dood'], { clearProps: 'all' }); sh.style.background = ''; [...sh.children].forEach(c => c.style.visibility = ''); pad.style.display = ''; $('.lx-stub').style.display = 'none'
  $('.lx-fold').style.display = 'none'; $('.lx-fold').innerHTML = ''
  const env = $('.lx-env'); env.style.display = 'none'; G.set(env, { clearProps: 'all' }); env.querySelector('.card').style.transform = ''; env.querySelector('.slip').innerHTML = ''; G.set(env.querySelector('.slip'), { clearProps: 'all' })
  G.set(env.querySelector('.flap'), { rotateX: 178, zIndex: 2 }); $('.lx-wax').style.display = 'none'; $('.lx-stampslot').innerHTML = ''; $('.lx-pm').style.display = 'none'
  $('.lx-box').style.display = 'none'; $('.lx-box').innerHTML = ''
  const now = Date.now(), c = cityOf(me()); $('.lx-head').textContent = `${c}, le ${fmtD(now, tzOf(c))}`; $('.lx-sign').textContent = NAME[me()]
  $('.lx-txt').placeholder = `Mon ${other() === 'evan' ? 'Evan' : 'cœur'},\n\n…`
  $('.lx-addr').innerHTML = ''; const a1 = document.createElement('div'), a2 = document.createElement('div'); a1.textContent = NAME[other()]; a2.textContent = other() === 'evan' ? 'Tokyo — Japon' : 'Paris — France'; a2.style.marginLeft = '40px'; $('.lx-addr').append(a1, a2)
  apply()
}
function go(i, back) {
  step = i
  root.querySelectorAll('.lx-steps span').forEach((s, k) => { s.classList.toggle('on', k === i); s.classList.toggle('done', k < i) })
  const btn = $('.lx-go'), hint = $('.lx-hint'); btn.disabled = false; $('.lx-back').style.display = i === 1 ? '' : 'none'
  if (i === 0) { if (back) { reset() } side(['paper', 'ink', 'tool']); hint.textContent = 'J’écris sur la feuille du bloc.'; btn.textContent = 'J’ai fini d’écrire'; btn.disabled = !$('.lx-txt').value.trim(); setTimeout(() => $('.lx-txt').focus(), 300) }
  if (i === 1) { side([]); hint.textContent = 'Il reste à détacher la page du bloc.'; btn.textContent = 'Arracher la page' }
  if (i === 2) { side([]); hint.textContent = 'Une lettre se plie en trois.'; btn.textContent = 'Plier la lettre' }
  if (i === 3) { side(['env', 'liner']); hint.textContent = 'Je choisis l’enveloppe, puis j’y glisse la lettre.'; btn.textContent = 'Glisser dans l’enveloppe' }
  if (i === 4) { side(['wax', 'mark', 'stamp']); hint.textContent = stamped ? 'Le timbre est collé.' : 'Je scelle l’enveloppe, puis je colle le timbre.'; btn.textContent = stamped ? 'Aller à la boîte aux lettres' : 'Sceller et timbrer' }
  if (i === 5) { side([]); hint.textContent = 'Je glisse la lettre dans la fente, ou je clique sur Poster.'; btn.textContent = 'Poster la lettre' }
}
async function next() {
  const btn = $('.lx-go'); if (btn.disabled) return; btn.disabled = true
  try {
    if (step === 0) { $('.lx-txt').blur(); go(1) }
    else if (step === 1) await tear()
    else if (step === 2) await fold()
    else if (step === 3) await insert()
    else if (step === 4) { if (!stamped) await sealAndStamp(); else await toBox() }
    else if (step === 5) await post()
  } finally { if (step !== 5 || !posting) btn.disabled = false }
}
const tl = () => new Promise(r => G.timeline({ onComplete: r }))

async function tear() {
  const sh = $('.lx-sheet'), pad = $('.lx-pad'); G.to(['.lx-deco', '.lx-dood'], { opacity: 0, duration: .2 })
  // bord déchiré (zigzag aléatoire)
  let p = 'polygon(0 14px,'; for (let x = 0; x <= 100; x += 2.5) p += `${x}% ${4 + Math.random() * 12}px,`; p += '100% 100%,0 100%)'
  SND.rip()
  await new Promise(r => G.timeline({ onComplete: r })
    .to(sh, { rotate: -1.5, y: 6, duration: .15, ease: 'power1.out', transformOrigin: '0% 0%' })
    .add(() => { sh.style.clipPath = p; const st = $('.lx-stub'); st.style.display = 'block'; let d = 'M0 0 H470 V6'; for (let x = 470; x >= 0; x -= 11.75) d += ` L${x} ${6 + Math.random() * 10}`; d += ' Z'; st.querySelector('path').setAttribute('d', d) })
    .to(sh, { rotate: 3, y: -40, x: 20, duration: .35, ease: 'power2.out' })
    .to(sh, { rotate: 0, y: 30, x: 0, duration: .6, ease: 'power3.inOut' })
    .to(pad.querySelectorAll('.lx-stack,.lx-bind,.lx-stub'), { x: -520, opacity: 0, rotate: -8, duration: .8, ease: 'power3.in' }, '<'))
  sheetCanvas = await renderSheet(); sh.style.background = `url(${sheetCanvas.toDataURL('image/jpeg', .9)}) 0 0/100% 100%`; [...sh.children].forEach(c => c.style.visibility = 'hidden'); go(2)
}
async function fold() {
  const fd = $('.lx-fold'), url = sheetCanvas.toDataURL('image/jpeg', .9); fd.innerHTML = ''; fd.style.display = 'block'
  const back = shade(ST.paper, -3)
  const P = [0, 1, 2].map(i => { const p = document.createElement('div'); p.className = 'lx-p'; p.style.top = i * 200 + 'px'; p.innerHTML = `<div class="f" style="background:url(${url}) 0 ${-i * 200}px/470px 600px"></div><div class="b" style="background:${back}"></div>`; fd.appendChild(p); return p })
  P[0].style.transformOrigin = '50% 100%'; P[2].style.transformOrigin = '50% 0%'; P[2].style.zIndex = 3; P[0].style.zIndex = 4
  $('.lx-pad').style.display = 'none'
  await new Promise(r => G.timeline({ onComplete: r })
    .add(SND.fold).to(P[2], { rotateX: 178, duration: .9, ease: 'power2.inOut' })
    .add(SND.fold, '+=.1').to(P[0], { rotateX: -178, duration: .9, ease: 'power2.inOut' })
    .to(fd, { y: -40, scale: .94, duration: .6, ease: 'power2.out' }))
  go(3); showEnvelope(true)
}
function showEnvelope(first) {
  const env = $('.lx-env'); env.style.display = 'block'; apply()
  if (first) G.fromTo(env, { y: 300, opacity: 0, rotate: -6 }, { y: 0, opacity: 1, rotate: 0, duration: .9, ease: 'power3.out' })
}
async function insert() {
  const env = $('.lx-env'), slip = env.querySelector('.slip'), fd = $('.lx-fold')
  // la lettre pliée devient le feuillet qui glisse dans la poche
  const c = document.createElement('canvas'); c.width = 888; c.height = 372; const g = c.getContext('2d'); g.fillStyle = shade(ST.paper, -3); g.fillRect(0, 0, 888, 372); g.fillStyle = 'rgba(0,0,0,.05)'; g.fillRect(0, 360, 888, 12); slip.innerHTML = ''; slip.appendChild(c)
  await new Promise(r => G.timeline({ onComplete: r })
    .to(fd, { y: 120, scale: .9, opacity: 0, duration: .5, ease: 'power2.in' })
    .add(() => { fd.style.display = 'none' })
    .fromTo(slip, { top: -260, opacity: 1 }, { top: -60, duration: .5, ease: 'power2.out' })
    .add(SND.slide).to(slip, { top: 120, duration: .9, ease: 'power2.inOut' })
    .add(() => { env.querySelector('.flap').style.zIndex = 5 })
    .add(SND.fold).to(env.querySelector('.flap'), { rotateX: 0, duration: .8, ease: 'power2.inOut' }))
  go(4)
}
function placeStamp(anim) {
  const slot = $('.lx-stampslot'); slot.innerHTML = ''; const c = document.createElement('canvas'); c.width = 184; c.height = 232; drawStampOn(c.getContext('2d'), 184, 232, ST.stamp); slot.appendChild(c)
  if (anim) { SND.stamp(); G.fromTo(c, { scale: 1.8, rotate: -18, y: -60, opacity: 0 }, { scale: 1, rotate: 4, y: 0, opacity: 1, duration: .55, ease: 'back.out(2)' }) } else G.set(c, { rotate: 4 })
}
async function sealAndStamp() {
  const env = $('.lx-env'), wx = $('.lx-wax'); apply(); wx.style.display = 'block'
  await new Promise(r => G.timeline({ onComplete: r })
    .fromTo(wx, { scale: 2.6, opacity: 0, y: -120 }, { scale: 1, opacity: 1, y: 0, duration: .45, ease: 'power3.in' })
    .add(SND.seal).to(wx, { scaleX: 1.12, scaleY: .9, duration: .08 }).to(wx, { scaleX: 1, scaleY: 1, duration: .3, ease: 'elastic.out(1,.4)' })
    .to({}, { duration: .4 })
    .add(() => { env.querySelector('.card').style.transform = 'rotateY(180deg)' }).to({}, { duration: 1.2 }))
  placeStamp(true); stamped = true; go(4)
}
async function toBox() {
  const env = $('.lx-env'), box = $('.lx-box'), paris = me() === 'lina'
  box.innerHTML = `<div class="lx-mb"><img src="img/${paris ? 'box_paris' : 'box_tokyo'}.png" alt="${paris ? 'Boîte aux lettres jaune, à Paris' : 'Boîte aux lettres rouge, à Tokyo'}"><div class="slot" style="${paris ? SLOT_P : SLOT_T}"></div></div>`
  box.style.display = 'block'
  await new Promise(r => G.timeline({ onComplete: r })
    .to(env, { x: -260, y: 40, scale: .62, rotate: -4, duration: .9, ease: 'power3.inOut' })
    .fromTo(box, { x: 200, opacity: 0 }, { x: 0, opacity: 1, duration: .8, ease: 'power3.out' }, '<'))
  enableDrag(); go(5)
}
const SLOT_P = 'left:38%;width:30%;top:21%', SLOT_T = 'left:33%;width:34%;top:25%'
let posting = false
function enableDrag() {
  const env = $('.lx-env'); let d = null
  env.style.cursor = 'grab'
  env.onpointerdown = e => { if (step !== 5 || posting) return; d = { x: e.clientX, y: e.clientY, gx: G.getProperty(env, 'x'), gy: G.getProperty(env, 'y') }; env.setPointerCapture(e.pointerId); env.style.cursor = 'grabbing' }
  env.onpointermove = e => { if (!d) return; const s = parseFloat(($('.lx-stage').style.transform.match(/scale\(([\d.]+)/) || [0, 1])[1]); G.set(env, { x: d.gx + (e.clientX - d.x) / s, y: d.gy + (e.clientY - d.y) / s }) }
  env.onpointerup = () => { if (!d) return; d = null; env.style.cursor = 'grab'; const er = env.getBoundingClientRect(), sr = $('.lx-box .slot').getBoundingClientRect(); if (er.right > sr.left && er.left < sr.right + 80 && er.top < sr.bottom + 140 && er.bottom > sr.top - 60) post(); else G.to(env, { x: -260, y: 40, duration: .5, ease: 'back.out(1.6)' }) }
}
async function post() {
  if (posting) return; posting = true; $('.lx-go').disabled = true
  const env = $('.lx-env'), slot = $('.lx-box .slot'), stage = $('.lx-stage')
  const s = parseFloat((stage.style.transform.match(/scale\(([\d.]+)/) || [0, 1])[1]), sr = slot.getBoundingClientRect(), er = env.getBoundingClientRect()
  const dx = (sr.left + sr.width / 2 - (er.left + er.width / 2)) / s, dy = (sr.top + sr.height / 2 - (er.top + er.height / 2)) / s
  const x0 = G.getProperty(env, 'x'), y0 = G.getProperty(env, 'y')
  await new Promise(r => G.timeline({ onComplete: r })
    .to(env, { x: x0 + dx, y: y0 + dy - 70, rotate: 0, scale: .38, duration: .7, ease: 'power2.inOut' })
    .add(SND.slide)
    .to(env, { y: y0 + dy + 40, opacity: 0, duration: .55, ease: 'power2.in', clipPath: 'inset(0 0 100% 0)' })
    .add(SND.clunk).to($('.lx-box'), { x: 4, duration: .05, yoyo: true, repeat: 5 }))
  try { await send(); done() } catch (e) { $('.lx-hint').textContent = 'L’envoi n’a pas marché, je réessaie.'; posting = false; $('.lx-go').disabled = false; G.set(env, { opacity: 1, clipPath: 'none', x: -260, y: 40 }) }
}
async function send() {
  await store.ready
  const sentAt = Date.now(), L = { from: store.me, fromCity: cityOf(me()), toCity: cityOf(other()), text: $('.lx-txt').value.slice(0, 6000), sentAt, arriveAt: sentAt + H8, opened: false,
    style: { tool: ST.tool, ink: ST.ink, paper: ST.paper, env: ST.env, wax: ST.wax, stamp: ST.stamp, liner: ST.liner, mark: ST.mark }, photos: PH.map(p => p.src), stk: STK.map(t => ({ k: t.k, x: Math.round(t.x), y: Math.round(t.y), r: t.r })), objs: [], via: 'chambre' }
  if (store.db) { await store.db.collection('letters').doc().set(L) }
  else { const K = 'notre-journal-3d'; let a = []; try { a = JSON.parse(localStorage.getItem(K)) || [] } catch (e) { } a.push({ id: Math.random().toString(36).slice(2), ...L }); localStorage.setItem(K, JSON.stringify(a)) }
  const nm = NAME[me()], tz = tzOf(L.toCity), hh = fmtH(L.arriveAt, tz)
  notify({ title: '✉️ ' + nm + ' t’a écrit', message: 'La lettre a quitté ' + L.fromCity + '. Elle arrive à ' + hh + ', dans 8 heures.', tags: ['love_letter'], page: 'journal.html' })
  notify({ title: '💌 Ta lettre est arrivée', message: 'La lettre de ' + nm + ' vient d’arriver dans ta boîte. Casse le cachet !', tags: ['postbox'], at: L.arriveAt, page: 'journal.html' })
  posted = L; dispatchEvent(new CustomEvent('nj-letter-sent', { detail: L }))
}
let posted = null
function done() {
  const L = posted, el = $('.lx-done'); el.querySelector('.t').textContent = `Postée à ${L.fromCity} à ${fmtH(L.sentAt, tzOf(L.fromCity))}. Elle arrivera à ${L.toCity} à ${fmtH(L.arriveAt, tzOf(L.toCity))}, heure de ${L.toCity}, dans 8 heures. ${NAME[other()]} recevra une notification à son arrivée.`
  el.style.display = 'block'; G.fromTo(el, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .6 }); $('.lx-dock').style.display = 'none'; $('.lx-side').innerHTML = ''; posting = false
}

let onClose = null
export function openLetter(cb) {
  build(); onClose = cb || null; root.classList.add('on'); $('.lx-dock').style.display = ''; $('.lx-done').style.display = 'none'; fit(); reset(); go(0)
  G.fromTo(root, { opacity: 0 }, { opacity: 1, duration: .5 })
}
function close() { G.to(root, { opacity: 0, duration: .4, onComplete: () => { root.classList.remove('on'); onClose && onClose() } }) }
