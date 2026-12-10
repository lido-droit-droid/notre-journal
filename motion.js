// Motion graphic partagé par toutes les pages : titres cinétiques, kanji qui se dessinent, signature en défilement,
// horloges qui roulent, traînée de l'avion-curseur, badge circulaire qui tourne.
const G = () => window.gsap
const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches
const page = document.body.dataset.page || 'monde'
const css = document.createElement('style')
css.textContent = `
.mg-w{display:inline-block;white-space:nowrap}
.mg-c{display:inline-block;will-change:transform,opacity,filter}
.mg-k svg{display:block;overflow:visible}
.mg-k text{fill:transparent;stroke:currentColor;stroke-width:1.2;paint-order:stroke}
.mg-k.done text{fill:currentColor;transition:fill .9s ease}
.nj-sig{overflow:hidden;height:min(70vh,560px);top:50%!important;transform:translateY(-50%)!important;-webkit-mask:linear-gradient(transparent,#000 18%,#000 82%,transparent);mask:linear-gradient(transparent,#000 18%,#000 82%,transparent)}
.nj-sig .mg-run{display:flex;gap:22px;align-items:center;animation:mgrun 26s linear infinite}
.nj-sig .mg-run>*{flex:none}
@keyframes mgrun{to{transform:translateY(-50%)}}
.mg-badge{position:fixed;z-index:14;width:112px;height:112px;pointer-events:none;color:#f4ede3;mix-blend-mode:difference}
.mg-badge svg{width:100%;height:100%;animation:mgspin 18s linear infinite}
.mg-badge b{position:absolute;inset:0;display:grid;place-items:center;font:400 24px 'Zen Old Mincho',serif}
@keyframes mgspin{to{transform:rotate(360deg)}}
.mg-trail{position:fixed;inset:0;z-index:2147483645;pointer-events:none}
.mg-roll{display:inline-block;overflow:hidden;vertical-align:bottom;height:1em;line-height:1}
.mg-roll>span{display:block}
@media (prefers-reduced-motion:reduce){.nj-sig .mg-run,.mg-badge svg{animation:none}}`
document.head.appendChild(css)

/* ---------- 1. titres cinétiques : lettre par lettre ---------- */
function split(el) {
  if (!el || el.dataset.mgSplit === el.textContent || el.closest('.mg-c,.mg-w')) return []
  const txt = el.textContent; el.dataset.mgSplit = txt
  const keep = el.children.length ? null : txt
  if (!keep) { // keep inner markup (spans, em): split text nodes only
    const chars = []; const walk = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const f = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(w)); return } const ws = document.createElement('span'); ws.className = 'mg-w'; for (const ch of w) { const s = document.createElement('span'); s.className = 'mg-c'; s.textContent = ch; ws.appendChild(s); chars.push(s) } f.appendChild(ws) }); c.replaceWith(f) } else if (c.nodeType === 1 && !c.classList.contains('mg-c')) walk(c) }) }; walk(el); return chars
  }
  el.textContent = ''; const chars = []
  txt.split(/(\s+)/).forEach(w => { if (!w) return; if (/^\s+$/.test(w)) { el.appendChild(document.createTextNode(' ')); return } const ws = document.createElement('span'); ws.className = 'mg-w'; for (const ch of w) { const s = document.createElement('span'); s.className = 'mg-c'; s.textContent = ch; ws.appendChild(s); chars.push(s) } el.appendChild(ws) })
  el.setAttribute('aria-label', txt); return chars
}
function kinetic(el, delay = 0) {
  if (reduce || !G()) return; const ch = split(el); if (!ch.length) return
  G().fromTo(ch, { yPercent: 110, rotate: 8, opacity: 0, filter: 'blur(6px)' }, { yPercent: 0, rotate: 0, opacity: 1, filter: 'blur(0px)', duration: 1.1, stagger: { each: .028, from: 'start' }, ease: 'expo.out', delay, clearProps: 'filter' })
}
const TITLES = '.word h1, .now h1, .info h1, .wl h2, .tpage .hd h3, .tcover i, .panel h2, .loader b, #roomTitle > span:not(.mg-w):not(.mg-c), .chap h2, .hero h1'
const seen = new WeakSet()
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && !seen.has(e.target)) { seen.add(e.target); kinetic(e.target, .1) } }), { threshold: .2 })
function scan() { document.querySelectorAll(TITLES).forEach(el => { if (!seen.has(el) && !el.closest('.mg-c,.mg-w')) io.observe(el) }) }
// titles whose text changes (selected record, film…): animate again on every change
const live = new MutationObserver(ms => { for (const m of ms) { const t = m.target.nodeType === 1 ? m.target : m.target.parentElement; const h = t && t.closest && t.closest('#nt,#ft,#wlTitle'); if (h && h.dataset.mgSplit !== h.textContent && !h.querySelector('.mg-c')) { kinetic(h) } } })
setTimeout(() => { scan(); document.querySelectorAll('#nt,#ft').forEach(h => live.observe(h, { childList: true, characterData: true, subtree: true })) }, 300)
new MutationObserver(() => scan()).observe(document.body, { childList: true, subtree: true })

/* ---------- 2. kanji qui se dessinent trait par trait ---------- */
export function drawKanji(el, { size, dur = 2.2 } = {}) {
  if (!el || el.dataset.mgK) return; const txt = el.textContent.trim(); if (!txt) return; el.dataset.mgK = 1
  const fs = size || parseFloat(getComputedStyle(el).fontSize) || 100, w = fs * txt.length * 1.02, h = fs * 1.15
  el.classList.add('mg-k'); el.setAttribute('aria-label', txt)
  el.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><text x="0" y="${fs * .92}" font-size="${fs}" font-family="Zen Old Mincho, serif" letter-spacing="0">${txt.replace(/[<>&]/g, '')}</text></svg>`
  const t = el.querySelector('text'); if (reduce || !G()) { el.classList.add('done'); return }
  const len = 1400; t.style.strokeDasharray = len; t.style.strokeDashoffset = len
  G().to(t.style, { strokeDashoffset: 0, duration: dur, ease: 'power2.inOut', onComplete: () => el.classList.add('done') })
}
const KAN = '.tkanji, .tcover b, #roomTitle b, .tstamp b'
const kio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting && e.target.offsetParent) { kio.unobserve(e.target); document.fonts.ready.then(() => drawKanji(e.target)) } }), { threshold: .3 })
const kscan = () => document.querySelectorAll(KAN).forEach(el => { if (!el.dataset.mgK && !el.dataset.mgW) { el.dataset.mgW = 1; kio.observe(el) } })
setTimeout(kscan, 400); new MutationObserver(kscan).observe(document.body, { childList: true, subtree: true })

/* ---------- 3. la signature verticale défile sans fin ---------- */
function runSig() {
  const sig = document.querySelector('.nj-sig'); if (!sig || sig.dataset.mg) return; sig.dataset.mg = 1
  const unit = sig.innerHTML, d = new Date(), hm = tz => new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(d)
  const extra = `<span>9 712 km</span><b>✈</b><span>Paris ${hm('Europe/Paris')} · Tokyo ${hm('Asia/Tokyo')}</span>`
  sig.innerHTML = `<div class="mg-run">${unit}${extra}${unit}${extra}</div>`
}
setTimeout(runSig, 200)

/* ---------- 4. horloges : les chiffres roulent quand ils changent ---------- */
function roll(el) {
  let last = el.textContent
  new MutationObserver(() => { const now = el.textContent; if (now === last || el.dataset.mgR === now) return; const prev = last; last = now; if (reduce || !G() || !prev || prev === '--:--') return; el.dataset.mgR = now; el.innerHTML = ''; [...now].forEach((c, i) => { const box = document.createElement('span'); box.className = 'mg-roll'; const a = document.createElement('span'), b = document.createElement('span'); a.textContent = prev[i] || ''; b.textContent = c; box.append(a, b); el.appendChild(box); if (a.textContent !== c) G().fromTo(box.children, { yPercent: 0 }, { yPercent: -100, duration: .7, ease: 'expo.inOut', delay: i * .04 }); else box.firstChild.remove() }); setTimeout(() => { el.textContent = now; el.dataset.mgR = now }, 900) }).observe(el, { childList: true, characterData: true, subtree: true })
}
// désactivé : l'observateur se redéclenchait lui-même à chaque minute et figeait la page
// document.querySelectorAll('#cP,#cT').forEach(roll)

/* ---------- 5. traînée en pointillés derrière l'avion-curseur ---------- */
if (matchMedia('(pointer:fine)').matches && !reduce) {
  const cv = document.createElement('canvas'); cv.className = 'mg-trail'; document.body.appendChild(cv); const g = cv.getContext('2d'); let pts = []
  const fit = () => { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; g.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0) }; fit(); addEventListener('resize', fit)
  addEventListener('pointermove', e => { pts.push({ x: e.clientX, y: e.clientY, t: performance.now() }) }, { passive: true })
  ;(function loop() { const now = performance.now(); pts = pts.filter(p => now - p.t < 650); g.clearRect(0, 0, innerWidth, innerHeight); if (pts.length > 2) { g.setLineDash([2, 7]); g.lineCap = 'round'; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], k = 1 - (now - b.t) / 650; g.strokeStyle = `rgba(198,61,47,${k * .75})`; g.lineWidth = 1.6; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke() } } requestAnimationFrame(loop) })()
}

/* ---------- 6. badge circulaire qui tourne ---------- */
const BADGE = { monde: ['fais tourner la Terre · 地球 · Paris ⇄ Tokyo · ', '↻', 'right:34px;bottom:26px'], musique: ['jazz kissa · 音楽 · face A · face B · ', '♪', 'right:34px;top:calc(150px + env(safe-area-inset-top))'], films: ['séance pour deux · 映画 · rang A · ', '✦', 'right:34px;top:calc(150px + env(safe-area-inset-top))'], journal: ['par avion · 手紙 · 8 heures de voyage · ', '✈', 'right:34px;top:calc(150px + env(safe-area-inset-top))'] }
if (BADGE[page]) {
  const [txt, mid, pos] = BADGE[page], b = document.createElement('div'); b.className = 'mg-badge'; b.style.cssText = pos; b.setAttribute('aria-hidden', 'true')
  b.innerHTML = `<svg viewBox="0 0 120 120"><defs><path id="mgc" d="M60 60 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0"/></defs><text font-family="Zen Kaku Gothic New, sans-serif" font-size="9.6" letter-spacing="2.4" fill="currentColor"><textPath href="#mgc">${(txt + txt).toUpperCase().slice(0, 62)}</textPath></text></svg><b>${mid}</b>`
  document.body.appendChild(b)
  const hint = document.getElementById('hint'); if (page === 'monde' && hint) hint.style.display = 'none'
}

/* ---------- 7. la transition entre pages dessine aussi le kanji ---------- */
const veilK = () => { const v = document.querySelector('.nj-veil b'); if (v && !v.dataset.mgK) drawKanji(v, { dur: .9 }) }
setTimeout(veilK, 50)
document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); if (!a) return; setTimeout(() => { const v = document.querySelector('.nj-veil b'); if (v) { v.dataset.mgK = ''; drawKanji(v, { dur: .8 }) } }, 20) }, true)
