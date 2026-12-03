// « Nana », notre playlist : un bac de vinyles à feuilleter, avec les vraies pochettes et un extrait de 30 s par titre.
import { NANA, preview } from './nana.js'
const G = window.gsap
const CSS = `
.nn-btn{position:fixed;left:28px;bottom:28px;z-index:30;display:flex;align-items:center;gap:12px;padding:8px 18px 8px 8px;border-radius:999px;border:1px solid rgba(243,233,220,.4);background:rgba(22,14,10,.7);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);color:#f3e9dc;font:500 11px 'Zen Kaku Gothic New',sans-serif;letter-spacing:.2em;text-transform:uppercase;cursor:pointer}
.nn-btn .st{display:flex}.nn-btn img{width:34px;height:34px;border-radius:3px;margin-left:-14px;box-shadow:0 2px 6px rgba(0,0,0,.5)}.nn-btn img:first-child{margin-left:0}
.nn{position:fixed;inset:0;z-index:45;display:none;color:#f3e9dc;font-family:'Zen Kaku Gothic New',sans-serif;background:radial-gradient(120% 90% at 30% 40%,#3a2317 0%,#1a0f0a 60%,#0d0806 100%);overflow:hidden}
.nn.on{display:block}
.nn-top{position:absolute;left:32px;right:32px;top:24px;display:flex;justify-content:space-between;align-items:flex-start;z-index:3}
.nn-top h2{margin:0;font:400 54px/1 'Zen Old Mincho',serif}.nn-top h2 i{font-style:normal;color:#e0b878}
.nn-top p{margin:8px 0 0;font-size:13px;letter-spacing:.18em;text-transform:uppercase;color:#bba892}
.nn-x{min-height:44px;padding:0 18px;border-radius:999px;border:1px solid rgba(243,233,220,.45);background:none;color:#f3e9dc;font:500 11px 'Zen Kaku Gothic New';letter-spacing:.18em;text-transform:uppercase;cursor:pointer}
.nn-deck{position:absolute;left:32px;top:150px;width:min(46vw,620px);aspect-ratio:1.25;max-height:62vh}
.nn-plat{position:absolute;inset:0;border-radius:14px;background:linear-gradient(145deg,#5b3a24,#3a2416);box-shadow:0 30px 60px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.08)}
.nn-plat::before{content:'';position:absolute;inset:10px;border-radius:9px;background:repeating-linear-gradient(90deg,rgba(0,0,0,.08) 0 3px,transparent 3px 9px)}
.nn-vinyl{position:absolute;left:6%;top:8%;height:84%;aspect-ratio:1;border-radius:50%;background:repeating-radial-gradient(circle,#111 0 2px,#1b1b1b 2px 4px);box-shadow:0 10px 20px rgba(0,0,0,.6)}
.nn-vinyl .lab{position:absolute;left:33%;top:33%;width:34%;height:34%;border-radius:50%;background:#c9962f center/cover;box-shadow:0 0 0 3px #0b0b0b}
.nn-vinyl .lab::after{content:'';position:absolute;left:46%;top:46%;width:8%;height:8%;border-radius:50%;background:#0b0b0b}
.nn-vinyl.spin{animation:nnspin 1.8s linear infinite}@keyframes nnspin{to{transform:rotate(360deg)}}
.nn-arm{position:absolute;right:10%;top:10%;width:6%;height:62%;transform-origin:50% 6%;transform:rotate(-8deg);transition:transform .8s cubic-bezier(.5,0,.3,1)}
.nn-arm::before{content:'';position:absolute;left:50%;top:0;width:28px;height:28px;margin-left:-14px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ddd,#777)}
.nn-arm::after{content:'';position:absolute;left:50%;top:14px;width:5px;height:100%;margin-left:-2.5px;border-radius:3px;background:linear-gradient(90deg,#999,#eee,#999)}
.nn-arm.on{transform:rotate(18deg)}
.nn-now{position:absolute;left:32px;bottom:34px;width:min(46vw,620px)}
.nn-now small{font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:#e0b878}
.nn-now h3{margin:6px 0 2px;font:400 34px/1.1 'Zen Old Mincho',serif}
.nn-now p{margin:0;color:#cdbca6}
.nn-now .row{display:flex;gap:10px;margin-top:14px;flex-wrap:wrap;align-items:center}
.nn-now button,.nn-now a{min-height:44px;padding:0 18px;border-radius:999px;border:1px solid rgba(243,233,220,.45);background:none;color:#f3e9dc;font:500 11px 'Zen Kaku Gothic New';letter-spacing:.16em;text-transform:uppercase;cursor:pointer;text-decoration:none;display:inline-flex;align-items:center}
.nn-now button.pl{background:#f3e9dc;color:#1c120b;border-color:#f3e9dc}
.nn-bar{height:3px;background:rgba(243,233,220,.18);border-radius:3px;margin-top:14px;overflow:hidden}.nn-bar i{display:block;height:100%;width:0;background:#e0b878}
.nn-crate{position:absolute;right:32px;top:130px;bottom:24px;width:min(44vw,560px);overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:16px;padding:10px 8px 40px;scrollbar-width:thin}
.nn-rec{position:relative;cursor:pointer;background:none;border:0;padding:0;color:inherit;text-align:left;transition:transform .3s cubic-bezier(.3,1.5,.5,1)}
.nn-rec img{width:100%;aspect-ratio:1;object-fit:cover;display:block;border-radius:2px;box-shadow:0 8px 16px rgba(0,0,0,.55);background:#2a1a10}
.nn-rec b{display:block;margin-top:7px;font:500 13px/1.25 'Zen Kaku Gothic New';white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nn-rec span{display:block;font-size:11px;color:#bba892;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.nn-rec:hover{transform:translateY(-6px) rotate(-1.5deg)}
.nn-rec.on img{outline:3px solid #e0b878;outline-offset:3px}
.nn-rec .n{position:absolute;left:6px;top:6px;font:700 11px 'Zen Kaku Gothic New';background:rgba(0,0,0,.6);padding:2px 6px;border-radius:999px}
@media(max-width:820px){.nn{overflow-y:auto}.nn-top h2{font-size:38px}.nn-deck{position:relative;left:auto;top:auto;width:auto;margin:120px 20px 0;max-height:none}.nn-now{position:relative;left:auto;bottom:auto;width:auto;margin:18px 20px}.nn-crate{position:relative;right:auto;top:auto;bottom:auto;width:auto;overflow:visible;margin:0 12px 40px;grid-template-columns:repeat(3,1fr)}.nn-btn{left:12px;bottom:12px}}
`
let root, cur = -1, audio = new Audio(), auto = false
const $ = s => root.querySelector(s)
function build() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st)
  const btn = document.createElement('button'); btn.className = 'nn-btn'; btn.type = 'button'; btn.setAttribute('aria-label', 'Ouvrir notre playlist Nana')
  btn.innerHTML = `<span class="st">${[1, 7, 16].map(i => `<img src="${NANA[i].art.replace('600x600', '100x100')}" alt="">`).join('')}</span>Notre playlist · Nana`
  btn.onclick = open; document.body.appendChild(btn)
  root = document.createElement('div'); root.className = 'nn'; root.setAttribute('role', 'dialog'); root.setAttribute('aria-label', 'Notre playlist Nana')
  root.innerHTML = `<div class="nn-top"><div><h2>Nana <i>·</i> notre playlist</h2><p>${NANA.length} titres · soul, jazz, house, Sade</p></div><button class="nn-x" type="button">Retour au bar</button></div>
  <div class="nn-deck"><div class="nn-plat"></div><div class="nn-vinyl"><div class="lab"></div></div><div class="nn-arm"></div></div>
  <div class="nn-now" aria-live="polite"><small>Sur la platine</small><h3>Choisis un disque dans le bac</h3><p></p><div class="nn-bar"><i></i></div>
    <div class="row"><button class="pl" type="button" disabled>▶ Extrait</button><button class="pv" type="button">‹</button><button class="nx" type="button">›</button><button class="all" type="button">Tout écouter</button><a class="yt" target="_blank" rel="noopener">En entier ↗</a></div>
    <p style="margin-top:10px;font-size:11px;color:#8e7d69">Pochettes et extraits de 30 secondes : iTunes.</p></div>
  <div class="nn-crate" role="list"></div>`
  document.body.appendChild(root)
  const cr = $('.nn-crate')
  NANA.forEach((n, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'nn-rec'; b.setAttribute('role', 'listitem'); b.innerHTML = `<span class="n">${i + 1}</span><img loading="lazy" src="${n.art.replace('600x600', '300x300')}" alt="Pochette de ${n.album}"><b></b><span></span>`; b.querySelector('b').textContent = n.title; b.querySelector('span:last-child').textContent = n.artist; b.onclick = () => play(i); cr.appendChild(b) })
  $('.nn-x').onclick = close; $('.pl').onclick = toggle; $('.pv').onclick = () => play((cur - 1 + NANA.length) % NANA.length); $('.nx').onclick = () => play((cur + 1) % NANA.length)
  $('.all').onclick = () => { auto = !auto; $('.all').textContent = auto ? 'Lecture enchaînée ✓' : 'Tout écouter'; if (auto && (cur < 0 || audio.paused)) play(cur < 0 ? 0 : cur) }
  audio.addEventListener('timeupdate', () => { $('.nn-bar i').style.width = (audio.currentTime / (audio.duration || 30) * 100) + '%' })
  audio.addEventListener('ended', () => { stopUI(); if (auto) play((cur + 1) % NANA.length) })
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('on')) close() })
}
function stopUI() { $('.nn-vinyl').classList.remove('spin'); $('.nn-arm').classList.remove('on'); $('.pl').textContent = '▶ Extrait' }
async function play(i) {
  cur = i; const n = NANA[i]
  root.querySelectorAll('.nn-rec').forEach((r, k) => r.classList.toggle('on', k === i))
  $('.nn-now h3').textContent = n.title; $('.nn-now p').textContent = `${n.artist} · ${n.album} · ${n.year}`
  $('.nn-vinyl .lab').style.backgroundImage = `url("${n.art.replace('600x600', '300x300')}")`
  $('.yt').href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(n.artist + ' ' + n.title)
  $('.pl').disabled = false; audio.pause(); stopUI()
  G.fromTo('.nn-vinyl', { x: 60, opacity: 0, rotate: -40 }, { x: 0, opacity: 1, rotate: 0, duration: .7, ease: 'power3.out' })
  const u = await preview(n.id); if (cur !== i) return
  if (!u) { $('.nn-now p').textContent += ' · extrait indisponible'; return }
  audio.src = u; audio.volume = .8; try { await audio.play(); $('.nn-vinyl').classList.add('spin'); $('.nn-arm').classList.add('on'); $('.pl').textContent = '❚❚ Pause' } catch (e) { }
}
function toggle() { if (cur < 0) return play(0); if (audio.paused) { audio.play(); $('.nn-vinyl').classList.add('spin'); $('.nn-arm').classList.add('on'); $('.pl').textContent = '❚❚ Pause' } else { audio.pause(); stopUI() } }
function open() { root.classList.add('on'); G.fromTo(root, { opacity: 0 }, { opacity: 1, duration: .5 }); G.from(root.querySelectorAll('.nn-rec'), { y: 40, opacity: 0, stagger: .025, duration: .5, ease: 'power3.out' }) }
function close() { audio.pause(); stopUI(); auto = false; $('.all').textContent = 'Tout écouter'; G.to(root, { opacity: 0, duration: .35, onComplete: () => root.classList.remove('on') }) }
build()
