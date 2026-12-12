// Ouverture : le fil rouge noué entre deux petits doigts.
// Aperçu avec ?intro=1 dans l'adresse. Pour Evan, seulement quand POUR_EVAN = true (une seule fois).
const POUR_EVAN = true
const qui = (() => { try { return localStorage.getItem('nj-who') || '' } catch (e) { return '' } })()
const vu = (() => { try { return localStorage.getItem('nj-intro-vu') === '1' } catch (e) { return false } })()
const apercu = /[?&]intro=1\b/.test(location.search)
if (!window.__NJ_VERIF && (apercu || (POUR_EVAN && qui !== 'lina' && !vu))) lancer()

function lancer() {
  const O = document.createElement('div'); O.dataset.intro = '1'
  O.style.cssText = 'position:fixed;z-index:9999;top:calc(0px + env(safe-area-inset-top));bottom:calc(0px + env(safe-area-inset-bottom));left:calc(0px + env(safe-area-inset-left));right:calc(0px + env(safe-area-inset-right));background:#0b0912;box-shadow:0 0 0 100vmax #0b0912;opacity:1;transition:opacity 1.2s'
  const cv = document.createElement('canvas'); cv.style.cssText = 'width:100%;height:100%;display:block'
  const B = document.createElement('button'); B.type = 'button'; B.textContent = 'ENTRER'
  B.style.cssText = 'position:absolute;left:50%;bottom:28px;transform:translateX(-50%);padding:10px 26px;border-radius:20px;border:1px solid #ffffff55;background:transparent;color:#fff;font:600 12px -apple-system,sans-serif;letter-spacing:.15em;opacity:0;transition:opacity 1s;pointer-events:none'
  O.append(cv, B); document.body.appendChild(O)
  const g = cv.getContext('2d'), dpr = Math.min(3, window.devicePixelRatio || 1)
  let VW = 0, VH = 0
  const taille = () => { VW = O.clientWidth; VH = O.clientHeight; cv.width = VW * dpr; cv.height = VH * dpr }
  const W = 208, H = 428
  const A = { x: -6, y: 318, a: -0.55, f: 1 }, Bm = { x: 214, y: 118, a: Math.PI - 0.55, f: -1 }
  // les mains restent collées aux bords de l'écran, en portrait comme en paysage
  const bords = () => { const s = Math.min(VW / W, VH / H), mx = (VW - W * s) / 2 / s, my = (VH - H * s) / 2 / s; A.x = -6 - mx; A.y = 318 + my * .4; Bm.x = 214 + mx; Bm.y = 118 - my * .4 }
  taille(); bords(); addEventListener('resize', () => { taille(); bords() })
  const loc = (h, lx, ly, t) => { const b = Math.sin(t * 1.3 + (h.f > 0 ? 0 : 2)) * 2.5, c = Math.cos(h.a), s = Math.sin(h.a); ly *= h.f; return { x: h.x + lx * c - ly * s, y: h.y + b + lx * s + ly * c } }
  const P = [...Array(90)].map(() => ({ x: Math.random(), y: Math.random(), r: Math.random() * 1.2 + .3, v: Math.random() * .00035 + .0001, o: Math.random() * .5 + .15 }))
  const rr = (x, y, w, h, r) => { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h) }
  function main(h, t) {
    const b = Math.sin(t * 1.3 + (h.f > 0 ? 0 : 2)) * 2.5; g.save(); g.translate(h.x, h.y + b); g.rotate(h.a); g.scale(1, h.f)
    g.fillStyle = h.f > 0 ? '#3d3650' : '#24324f'; rr(-220, -58, 150, 70, 10); g.fill()
    const sk = g.createLinearGradient(0, -60, 0, 14); sk.addColorStop(0, '#f1d9c7'); sk.addColorStop(1, '#cfa48a')
    g.fillStyle = sk; rr(-90, -62, 118, 76, 26); g.fill()
    ;[[-56, 15], [-38, 16], [-20, 15]].forEach(([y, hh]) => { g.fillStyle = '#e6c3ab'; rr(8, y, 30, hh, 8); g.fill(); g.strokeStyle = 'rgba(150,100,80,.35)'; g.lineWidth = .8; g.stroke() })
    g.fillStyle = '#ecd0bc'; rr(-40, -72, 74, 17, 8.5); g.fill(); g.strokeStyle = 'rgba(150,100,80,.35)'; g.stroke()
    const pk = g.createLinearGradient(0, -8, 0, 8); pk.addColorStop(0, '#f3dccb'); pk.addColorStop(1, '#d2a88e'); g.fillStyle = pk; rr(6, -8, 84, 16, 8); g.fill(); g.strokeStyle = 'rgba(150,100,80,.4)'; g.stroke()
    g.fillStyle = 'rgba(255,240,232,.85)'; rr(74, -5.5, 13, 11, 5); g.fill()
    g.strokeStyle = 'rgba(150,100,80,.45)'; g.beginPath(); g.moveTo(44, -7); g.quadraticCurveTo(46, 0, 44, 7); g.moveTo(62, -7); g.quadraticCurveTo(64, 0, 62, 7); g.stroke()
    g.restore()
  }
  const N = 46; let R, t0 = performance.now(), fini = false, actif = true
  { const p = loc(A, 53, 0, 0); R = [...Array(N)].map((_, i) => ({ x: p.x + i * .5, y: p.y + i * 1.5, px: p.x + i * .5, py: p.y + i * 1.5 })) }
  const ease = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
  function step(t) {
    const a = loc(A, 53, 0, t), b = loc(Bm, 53, 0, t), d = Math.hypot(b.x - a.x, b.y - a.y), L = d * 1.08 / (N - 1)
    for (const p of R) { const vx = (p.x - p.px) * .985, vy = (p.y - p.py) * .985; p.px = p.x; p.py = p.y; p.x += vx + Math.sin(t * 1.7 + p.y * .03) * .04; p.y += vy + .18 }
    const k = Math.min(1, Math.max(0, (t - .6) / 2.8)), e = ease(k), mid = { x: (a.x + b.x) / 2 + 60 * Math.sin(e * Math.PI), y: (a.y + b.y) / 2 + 40 }
    const q = k < 1 ? { x: (1 - e) * (1 - e) * a.x + 2 * (1 - e) * e * mid.x + e * e * b.x, y: (1 - e) * (1 - e) * a.y + 2 * (1 - e) * e * mid.y + e * e * b.y } : b
    const Ln = k < 1 ? Math.max(L * .35, Math.hypot(q.x - a.x, q.y - a.y) * 1.15 / (N - 1)) : L
    for (let it = 0; it < 24; it++) {
      R[0].x = a.x; R[0].y = a.y; if (t > .6) { R[N - 1].x = q.x; R[N - 1].y = q.y }
      for (let i = 0; i < N - 1; i++) { const p = R[i], o = R[i + 1], dx = o.x - p.x, dy = o.y - p.y, dd = Math.hypot(dx, dy) || 1, df = (dd - Ln) / dd * .5; if (i > 0) { p.x += dx * df; p.y += dy * df } if (i < N - 2 || t <= .6) { o.x -= dx * df; o.y -= dy * df } }
    }
  }
  function boucle(h, t, s) { if (s <= 0) return; const p = loc(h, 53, 0, t); g.save(); g.translate(p.x, p.y); g.rotate(h.a); g.strokeStyle = '#e8263a'; g.lineWidth = 2.2; g.shadowColor = '#ff2a44'; g.shadowBlur = 8; g.beginPath(); g.ellipse(0, 0, 4.5 * s, 10.5 * s, 0, 0, Math.PI * 2); g.stroke(); g.beginPath(); g.ellipse(3.5, 0, 3.5 * s, 10 * s, 0, 0, Math.PI * 2); g.stroke(); g.restore() }
  function frame(now) {
    if (!actif) return
    const t = (now - t0) / 1000
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#0b0912'; g.fillRect(0, 0, VW, VH)
    const vg = g.createRadialGradient(VW / 2, VH / 2, 40, VW / 2, VH / 2, Math.max(VW, VH) * .6); vg.addColorStop(0, 'rgba(60,30,60,.25)'); vg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = vg; g.fillRect(0, 0, VW, VH)
    for (const p of P) { p.y -= p.v; if (p.y < 0) { p.y = 1; p.x = Math.random() } g.fillStyle = 'rgba(255,230,220,' + p.o * .6 + ')'; g.beginPath(); g.arc(p.x * VW + Math.sin(now / 2000 + p.y * 9) * 3, p.y * VH, p.r, 0, 7); g.fill() }
    const s = Math.min(VW / W, VH / H); g.translate((VW - W * s) / 2, (VH - H * s) / 2); g.scale(s, s)
    main(Bm, t); main(A, t); step(t)
    g.save(); g.strokeStyle = '#e8263a'; g.lineWidth = 2; g.lineCap = 'round'; g.shadowColor = '#ff2a44'; g.shadowBlur = 10; g.beginPath(); g.moveTo(R[0].x, R[0].y)
    for (let i = 1; i < N - 1; i++) { const mx = (R[i].x + R[i + 1].x) / 2, my = (R[i].y + R[i + 1].y) / 2; g.quadraticCurveTo(R[i].x, R[i].y, mx, my) } g.lineTo(R[N - 1].x, R[N - 1].y); g.stroke(); g.restore()
    boucle(A, t, Math.min(1, t / .5)); boucle(Bm, t, Math.min(1, Math.max(0, (t - 3.4) / .5)))
    const tt = Math.min(1, Math.max(0, (t - 4) / 1.5))
    if (tt > 0) { g.globalAlpha = tt; g.fillStyle = '#fff'; g.font = '26px serif'; g.textAlign = 'center'; g.fillText('赤い糸', W / 2, 58 + 8 * (1 - tt)); g.globalAlpha = Math.min(1, Math.max(0, (t - 4.8) / 1.5)); g.fillStyle = '#b5b0c8'; g.font = '12px sans-serif'; g.fillText('le fil rouge', W / 2, 82); g.globalAlpha = 1 }
    if (t > 5.5 && !fini) { fini = true; B.style.opacity = '1'; B.style.pointerEvents = 'auto' }
    requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
  B.onclick = () => { try { if (!apercu) localStorage.setItem('nj-intro-vu', '1') } catch (e) { } O.style.opacity = '0'; setTimeout(() => { actif = false; O.remove() }, 1300) }
}
