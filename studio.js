// Notre journal — atelier de pochette : fond, couleurs, titre, autocollant déplaçable, photo, griffonnage
import { PALETTES, grain, fitText, wrap, hash } from './lib.js'

const FONTS = {
  unb: { n: 'Affiche', f: "800 $px 'Zen Old Mincho'", up: true },
  serif: { n: 'Élégant', f: "italic 400 $px 'Instrument Serif'" },
  hand: { n: 'Écrit main', f: "400 $px 'Reenie Beanie'", k: 1.5 },
  pixel: { n: 'Pixel', f: "700 $px 'Pixelify Sans'", up: true },
  type: { n: 'Machine', f: "400 $px 'Special Elite'" },
  round: { n: 'Rond', f: "800 $px 'M PLUS Rounded 1c'" }
}
const BGS = { sun: 'Soleil', stripes: 'Rayures', diag: 'Diagonale', grad: 'Dégradé', check: 'Damier', waves: 'Vagues', dots: 'Confettis', photo: 'Photo' }
const STK = { none: 'Aucun', heart: '❤️', star: '⭐', sakura: '🌸', tower: '🗼', plane: '✈️', onigiri: '🍙', letter: '💌', pourtoi: 'pour toi' }
const POS = { bas: 'En bas', haut: 'En haut', centre: 'Au centre' }

let fontsReady = null
function loadFonts() {
  if (fontsReady) return fontsReady
  if (!document.querySelector('link[data-studio]')) { const l = document.createElement('link'); l.rel = 'stylesheet'; l.dataset.studio = '1'; l.href = 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Pixelify+Sans:wght@700&family=Special+Elite&family=M+PLUS+Rounded+1c:wght@800&display=swap'; document.head.appendChild(l) }
  fontsReady = Promise.race([Promise.all(Object.values(FONTS).map(x => document.fonts.load(x.f.replace('$', 60)).catch(() => { }))), new Promise(r => setTimeout(r, 2500))])
  return fontsReady
}

export function drawCover(g, w, D) {
  const [A, B, C] = D.pal, s = w / 1024
  g.save(); g.clearRect(0, 0, w, w); g.fillStyle = B; g.fillRect(0, 0, w, w); g.fillStyle = A
  const rnd = (() => { let x = hash(D.title + D.bg) || 1; return () => (x = (x * 16807) % 2147483647) / 2147483647 })()
  if (D.bg === 'sun') { g.beginPath(); g.arc(w * .62, w * .4, w * .32, 0, 7); g.fill() }
  else if (D.bg === 'stripes') { for (let i = 0; i < 8; i++) g.fillRect(0, w * (.06 + i * .11), w, w * .05) }
  else if (D.bg === 'diag') { g.beginPath(); g.moveTo(0, w); g.lineTo(w, w * .15); g.lineTo(w, w); g.fill() }
  else if (D.bg === 'grad') { const gr = g.createRadialGradient(w * .7, w * .28, 10, w * .5, w * .5, w * .85); gr.addColorStop(0, A); gr.addColorStop(1, B); g.fillStyle = gr; g.fillRect(0, 0, w, w) }
  else if (D.bg === 'check') { const n = 8, c = w / n; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if ((x + y) % 2) g.fillRect(x * c, y * c, c, c) }
  else if (D.bg === 'waves') { for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(0, w); for (let x = 0; x <= w; x += 8) g.lineTo(x, w * (.18 + k * .14) + Math.sin(x / w * 7 + k) * w * .035); g.lineTo(w, w); g.closePath(); g.globalAlpha = k % 2 ? .55 : 1; g.fillStyle = k % 2 ? C : A; g.fill() } g.globalAlpha = 1 }
  else if (D.bg === 'dots') { for (let i = 0; i < 90; i++) { g.fillStyle = i % 3 ? A : C; g.beginPath(); g.arc(rnd() * w, rnd() * w, (6 + rnd() * 26) * s, 0, 7); g.fill() } }
  else if (D.bg === 'photo' && D.photo) {
    const im = D.photo, r = Math.max(w / im.width, w / im.height) * (D.zoom || 1)
    g.filter = D.filter === 'nb' || D.filter === 'duo' ? 'grayscale(1) contrast(1.1)' : D.filter === 'chaud' ? 'sepia(.45) saturate(1.3)' : 'none'
    g.drawImage(im, (w - im.width * r) / 2, (w - im.height * r) / 2, im.width * r, im.height * r); g.filter = 'none'
    if (D.filter === 'duo') { g.globalCompositeOperation = 'multiply'; g.fillStyle = A; g.fillRect(0, 0, w, w); g.globalCompositeOperation = 'screen'; g.fillStyle = B; g.globalAlpha = .35; g.fillRect(0, 0, w, w); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over' }
    const gr = g.createLinearGradient(0, D.pos === 'haut' ? w * .45 : w * .5, 0, D.pos === 'haut' ? 0 : w); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,.55)'); g.fillStyle = gr; g.fillRect(0, 0, w, w)
  } else if (D.bg === 'photo') { g.fillStyle = A; g.font = `400 ${70 * s}px 'Reenie Beanie'`; g.textAlign = 'center'; g.fillText('ajoute une photo', w / 2, w / 2); g.textAlign = 'left' }
  grain(g, w, w, .08)
  // griffonnage
  g.lineCap = g.lineJoin = 'round'
  for (const st of D.strokes || []) { if (st.p.length < 2) continue; g.strokeStyle = st.c; g.lineWidth = (st.wd || 14) * s; g.beginPath(); g.moveTo(st.p[0][0] * w, st.p[0][1] * w); for (const [x, y] of st.p.slice(1)) g.lineTo(x * w, y * w); g.stroke() }
  // titre
  const F = FONTS[D.font] || FONTS.unb, title = F.up ? (D.title || '').toUpperCase() : (D.title || ''), k = F.k || 1
  g.fillStyle = D.bg === 'photo' && D.photo ? '#fff8f0' : C
  const fs = fitText(g, title, w * .84, 150 * s * k, F.f), L = wrap(g, title, w * .84).slice(0, 3), lh = fs * (F.k ? .8 : .95)
  const y0 = D.pos === 'haut' ? w * .08 + fs * .85 : D.pos === 'centre' ? w * .5 - (L.length - 1) * lh / 2 + fs * .3 : w * .8 - (L.length - 1) * lh
  g.textAlign = D.pos === 'centre' ? 'center' : 'left'; const tx = D.pos === 'centre' ? w / 2 : w * .08
  L.forEach((l, i) => g.fillText(l, tx, y0 + i * lh))
  g.font = `600 ${30 * s}px 'Zen Kaku Gothic New'`; g.fillText((D.artist || '').toUpperCase(), tx, D.pos === 'haut' ? y0 + (L.length - 1) * lh + 52 * s : D.pos === 'centre' ? y0 + (L.length - 1) * lh + 58 * s : w * .91)
  g.textAlign = 'left'
  // autocollant
  if (D.stk && D.stk !== 'none') {
    g.save(); g.translate(D.sx * w, D.sy * w); g.rotate(D.sr || .18); const sz = 150 * s * (D.ss || 1)
    if (D.stk === 'pourtoi') { g.fillStyle = '#ff3b2f'; g.beginPath(); g.arc(0, 0, sz * .62, 0, 7); g.fill(); g.strokeStyle = '#fff8f0'; g.lineWidth = 4 * s; g.setLineDash([10 * s, 8 * s]); g.beginPath(); g.arc(0, 0, sz * .52, 0, 7); g.stroke(); g.setLineDash([]); g.fillStyle = '#fff8f0'; g.textAlign = 'center'; g.font = `400 ${sz * .42}px 'Reenie Beanie'`; g.fillText('pour toi', 0, sz * .12) }
    else { g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `${sz}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`; g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 12 * s; g.shadowOffsetY = 6 * s; g.fillText(STK[D.stk], 0, 0) }
    g.restore()
  }
  g.restore()
}

export function defaultDesign(title = '', artist = '') {
  const h = hash(title + '|' + artist)
  return { bg: ['sun', 'stripes', 'diag', 'grad'][(h >> 4) % 4], pal: PALETTES[h % PALETTES.length].slice(), font: 'unb', pos: 'bas', stk: 'none', sx: .78, sy: .22, ss: 1, sr: .18, filter: 'none', zoom: 1, strokes: [], ink: '#ff3b2f', title, artist, photo: null }
}

const CSS = `
.stu{position:fixed;inset:0;z-index:70;display:grid;place-items:center;background:rgba(23,19,43,.5);backdrop-filter:blur(8px);opacity:0;pointer-events:none;transition:opacity .35s}
.stu.on{opacity:1;pointer-events:auto}
.stu .box{display:grid;grid-template-columns:minmax(300px,520px) minmax(300px,400px);gap:30px;align-items:center;max-width:96vw;max-height:94vh;padding:26px;background:#fff8f0;color:#17132b;border:2px solid #17132b;border-radius:30px;box-shadow:0 10px 0 #ff3b2f;transform:translateY(40px) scale(.92) rotate(-2deg);transition:transform .7s cubic-bezier(.2,.9,.2,1.2);font:400 14px/1.4 'Zen Kaku Gothic New',sans-serif}
.stu.on .box{transform:none}
.stu .pv{perspective:1200px}
.stu .card{position:relative;width:100%;aspect-ratio:1;border-radius:6px;transform-style:preserve-3d;transition:transform .25s ease-out;box-shadow:0 30px 50px -20px rgba(23,19,43,.6)}
.stu .card canvas{width:100%;height:100%;display:block;border-radius:6px;touch-action:none}
.stu .card .sheen{position:absolute;inset:0;border-radius:6px;pointer-events:none;background:linear-gradient(115deg,rgba(255,255,255,0) 35%,rgba(255,255,255,.35) 50%,rgba(255,255,255,0) 65%);background-size:250% 100%;mix-blend-mode:soft-light}
.stu .card.pop{animation:stpop .45s cubic-bezier(.2,.9,.2,1.4)}
@keyframes stpop{0%{transform:scale(.95) rotateY(-8deg)}100%{transform:none}}
.stu .hint{margin-top:12px;text-align:center;font:400 17px/1 'Yomogi',cursive;color:#ff3b2f}
.stu .ctl{max-height:84vh;overflow:auto;padding-right:6px}
.stu h2{margin:0 0 14px;font:800 24px/1 'Zen Old Mincho',serif;letter-spacing:-.03em}
.stu .g{margin-bottom:14px}
.stu .g>span{display:block;font:500 10px 'Zen Old Mincho',serif;letter-spacing:.12em;text-transform:uppercase;color:#7b6b86;margin-bottom:6px}
.stu .ch{display:flex;flex-wrap:wrap;gap:6px}
.stu .ch button{border:2px solid #17132b;border-radius:12px;background:#fff8f0;color:#17132b;padding:6px 10px;font:500 13px 'Zen Kaku Gothic New';transition:transform .15s}
.stu .ch button:hover{transform:translateY(-2px)}
.stu .ch button[aria-pressed=true]{background:#17132b;color:#fff8f0;box-shadow:0 3px 0 #ff3b2f}
.stu .ch.em button{font-size:20px;padding:3px 8px}
.stu .pal button{width:44px;height:30px;padding:0;overflow:hidden;display:flex}
.stu .pal button i{flex:1}
.stu .cols{display:flex;gap:10px;margin-top:8px;align-items:center;font-size:12px;color:#6b6585}
.stu .cols label{display:flex;align-items:center;gap:4px}
.stu input[type=color]{width:30px;height:30px;border:2px solid #17132b;border-radius:8px;padding:0;background:none}
.stu input[type=range]{width:100%;accent-color:#ff3b2f}
.stu input[type=text]{width:100%;border:2px solid #17132b;border-radius:12px;padding:8px 10px;font:500 14px 'Zen Kaku Gothic New'}
.stu .bt{display:flex;gap:10px;flex-wrap:wrap;margin-top:6px}
.stu .b{border:2px solid #17132b;border-radius:14px;background:#fff8f0;color:#17132b;padding:10px 16px;font:500 14px 'Zen Kaku Gothic New';box-shadow:0 3px 0 #17132b}
.stu .b.red{background:#ff3b2f;color:#fff8f0}
.stu .b.on{background:#17132b;color:#fff8f0}
@media (max-width:860px){.stu .box{grid-template-columns:1fr;overflow:auto}.stu .pv{max-width:380px;margin:auto;width:100%}}`

let root = null, D = null, cv = null, resolveFn = null, mode = 'move', drag = null
function el(h) { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild }
function build() {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st)
  root = el(`<div class="stu" role="dialog" aria-modal="true" aria-label="Atelier de pochette"><div class="box">
  <div class="pv"><div class="card" id="stCard"><canvas width="1024" height="1024" id="stCv"></canvas><div class="sheen"></div></div><div class="hint" id="stHint">fais glisser l’autocollant sur la pochette</div></div>
  <div class="ctl"><h2>Ta pochette</h2>
   <div class="g"><span>Titre sur la pochette</span><input type="text" id="stTitle" maxlength="60"></div>
   <div class="g"><span>Fond</span><div class="ch" id="stBg"></div></div>
   <div class="g" id="stPhotoG"><span>Photo</span><div class="bt"><label class="b">Choisir une photo<input type="file" accept="image/*" id="stFile" hidden></label></div><div class="ch" id="stFilter" style="margin-top:8px"></div><div style="margin-top:8px"><span style="font-size:12px;color:#6b6585">Zoom</span><input type="range" id="stZoom" min="1" max="2.2" step=".01" value="1"></div></div>
   <div class="g"><span>Couleurs</span><div class="ch pal" id="stPal"></div><div class="cols"><label>fond <input type="color" id="stC1"></label><label>forme <input type="color" id="stC0"></label><label>texte <input type="color" id="stC2"></label></div></div>
   <div class="g"><span>Écriture du titre</span><div class="ch" id="stFont"></div><div class="ch" id="stPos" style="margin-top:6px"></div></div>
   <div class="g"><span>Autocollant</span><div class="ch em" id="stStk"></div><div style="margin-top:8px"><span style="font-size:12px;color:#6b6585">Taille</span><input type="range" id="stSize" min=".5" max="2" step=".01" value="1"></div></div>
   <div class="g"><span>Griffonner dessus</span><div class="bt"><button class="b" id="stPen" type="button">✏️ Crayon</button><input type="color" id="stInk" value="#ff3b2f"><button class="b" id="stUndo" type="button">Effacer le dernier trait</button></div></div>
   <div class="bt" style="margin-top:18px"><button class="b" id="stDice" type="button">🎲 Au hasard</button><button class="b" id="stCancel" type="button">Annuler</button><button class="b red" id="stOk" type="button">Poser cette pochette</button></div>
  </div></div></div>`)
  document.body.appendChild(root); cv = root.querySelector('#stCv')
  const q = s => root.querySelector(s)
  const chips = (id, obj, key, after) => { const box = q(id); for (const k in obj) { const b = document.createElement('button'); b.type = 'button'; b.dataset.v = k; b.textContent = obj[k]; b.onclick = () => { D[key] = k; if (after) after(k); sync(true) }; box.appendChild(b) } }
  chips('#stBg', BGS, 'bg', k => { if (k === 'photo' && !D.photo) q('#stFile').click() })
  chips('#stFilter', { none: 'Naturel', nb: 'Noir et blanc', duo: 'Bichromie', chaud: 'Chaud' }, 'filter')
  chips('#stFont', Object.fromEntries(Object.entries(FONTS).map(([k, v]) => [k, v.n])), 'font')
  chips('#stPos', POS, 'pos')
  chips('#stStk', STK, 'stk', k => { if (k !== 'none') { mode = 'move'; q('#stPen').classList.remove('on') } })
  q('#stStk').querySelector('[data-v=pourtoi]').style.cssText = "font:400 22px 'Reenie Beanie';color:#ff3b2f"
  q('#stStk').querySelector('[data-v=none]').style.fontSize = '13px'
  PALETTES.forEach(p => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', 'Palette'); b.innerHTML = p.map(c => `<i style="background:${c}"></i>`).join(''); b.onclick = () => { D.pal = [p[0], p[1], p[2]]; sync(true) }; q('#stPal').appendChild(b) })
  ;[['#stC0', 0], ['#stC1', 1], ['#stC2', 2]].forEach(([id, i]) => q(id).addEventListener('input', e => { D.pal[i] = e.target.value; sync() }))
  q('#stTitle').addEventListener('input', e => { D.title = e.target.value; sync() })
  q('#stZoom').addEventListener('input', e => { D.zoom = +e.target.value; sync() })
  q('#stSize').addEventListener('input', e => { D.ss = +e.target.value; sync() })
  q('#stInk').addEventListener('input', e => { D.ink = e.target.value })
  q('#stFile').addEventListener('change', async e => { const f = e.target.files[0]; if (!f) return; try { const u = URL.createObjectURL(f), im = new Image(); im.src = u; await im.decode(); const c = document.createElement('canvas'), k = Math.min(1, 1200 / Math.max(im.naturalWidth, im.naturalHeight)); c.width = im.naturalWidth * k; c.height = im.naturalHeight * k; c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); D.photo = c; D.bg = 'photo'; sync(true) } catch (err) { } e.target.value = '' })
  q('#stPen').onclick = () => { mode = mode === 'pen' ? 'move' : 'pen'; q('#stPen').classList.toggle('on', mode === 'pen'); hint() }
  q('#stUndo').onclick = () => { D.strokes.pop(); sync() }
  q('#stDice').onclick = dice
  q('#stCancel').onclick = () => close(null)
  q('#stOk').onclick = save
  root.addEventListener('click', e => { if (e.target === root) close(null) })
  addEventListener('keydown', e => { if (e.key === 'Escape' && root.classList.contains('on')) close(null) })
  // tilt + sheen
  const card = q('#stCard'), pv = q('.pv')
  pv.addEventListener('pointermove', e => { if (drag) return; const r = pv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; card.style.transform = `rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`; card.querySelector('.sheen').style.backgroundPosition = `${50 + x * 120}% 0` })
  pv.addEventListener('pointerleave', () => { card.style.transform = '' })
  // move sticker / draw
  const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] }
  cv.addEventListener('pointerdown', e => {
    const [x, y] = pt(e); cv.setPointerCapture(e.pointerId); card.style.transform = ''
    if (mode === 'pen') { const s = { c: D.ink, wd: 14, p: [[x, y]] }; D.strokes.push(s); drag = { pen: s }; return }
    if (D.stk !== 'none' && Math.hypot(x - D.sx, y - D.sy) < .16 * (D.ss || 1)) drag = { dx: x - D.sx, dy: y - D.sy }
  })
  cv.addEventListener('pointermove', e => { if (!drag) return; const [x, y] = pt(e); if (drag.pen) { if (drag.pen.p.length < 400) drag.pen.p.push([+x.toFixed(4), +y.toFixed(4)]) } else { D.sx = Math.max(.05, Math.min(.95, x - drag.dx)); D.sy = Math.max(.05, Math.min(.95, y - drag.dy)); D.sr = Math.max(-.5, Math.min(.5, (D.sx - .5) * .8)) } sync() })
  const up = () => { drag = null }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up)
}
function hint() { root.querySelector('#stHint').textContent = mode === 'pen' ? 'dessine directement sur la pochette' : D.stk !== 'none' ? 'fais glisser l’autocollant sur la pochette' : 'choisis un fond, des couleurs, un autocollant…' }
let raf = 0
function sync(pop) {
  const q = s => root.querySelector(s)
  const mark = (id, v) => q(id).querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.v === v)))
  mark('#stBg', D.bg); mark('#stFilter', D.filter); mark('#stFont', D.font); mark('#stPos', D.pos); mark('#stStk', D.stk)
  q('#stPhotoG').style.display = D.bg === 'photo' ? '' : 'none'
  q('#stC0').value = toHex(D.pal[0]); q('#stC1').value = toHex(D.pal[1]); q('#stC2').value = toHex(D.pal[2])
  hint()
  if (pop) { const c = q('#stCard'); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop') }
  cancelAnimationFrame(raf); raf = requestAnimationFrame(() => drawCover(cv.getContext('2d'), 1024, D))
}
const toHex = c => /^#[0-9a-f]{6}$/i.test(c) ? c : '#000000'
function dice() {
  const keys = Object.keys(BGS).filter(k => k !== 'photo' || D.photo), stk = Object.keys(STK); let n = 0
  const step = () => { D.bg = keys[Math.random() * keys.length | 0]; D.pal = PALETTES[Math.random() * PALETTES.length | 0].slice(); D.font = Object.keys(FONTS)[Math.random() * 6 | 0]; D.pos = Object.keys(POS)[Math.random() * 3 | 0]; D.stk = stk[Math.random() * stk.length | 0]; D.sx = .2 + Math.random() * .6; D.sy = .15 + Math.random() * .3; sync(n === 7); if (++n < 8) setTimeout(step, 70 + n * 18) }
  step()
}
function close(v) {
  root.classList.remove('on'); const r = resolveFn; resolveFn = null; if (r) setTimeout(() => r(v), v ? 0 : 0)
}
async function save() {
  const out = document.createElement('canvas'); out.width = out.height = 640; drawCover(out.getContext('2d'), 640, D)
  const card = root.querySelector('#stCard'); card.animate([{ transform: 'none' }, { transform: 'translateY(-20px) rotateY(180deg) scale(.6)', opacity: 0 }], { duration: 600, easing: 'cubic-bezier(.5,0,.2,1)', fill: 'forwards' })
  const design = { ...D, photo: null }; design.strokes = (D.strokes || []).slice(-30)
  setTimeout(() => { card.getAnimations().forEach(a => a.cancel()); close({ canvas: out, design }) }, 560)
}

/* opens the studio, resolves with { canvas, design } or null */
export async function openStudio({ title = '', artist = '', design = null } = {}) {
  if (!root) build()
  await loadFonts()
  D = Object.assign(defaultDesign(title, artist), design || {}, { title: (design && design.title) || title, artist })
  if (D.bg === 'photo' && !D.photo) D.bg = 'sun'
  mode = 'move'; root.querySelector('#stPen').classList.remove('on')
  root.querySelector('#stTitle').value = D.title; root.querySelector('#stZoom').value = D.zoom || 1; root.querySelector('#stSize').value = D.ss || 1
  sync(); root.classList.add('on'); setTimeout(() => root.querySelector('#stTitle').focus(), 350)
  return new Promise(r => { resolveFn = r })
}
