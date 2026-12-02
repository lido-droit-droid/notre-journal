// Timbres partagés (mêmes dessins que dans le journal)
export function drawStampOn(g, w, h, kind) {
  g.clearRect(0, 0, w, h); g.fillStyle = '#fffdf8'; g.fillRect(0, 0, w, h)
  g.globalCompositeOperation = 'destination-out'
  for (let x = 0; x <= w; x += 22) for (const y of [0, h]) { g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill() }
  for (let y = 0; y <= h; y += 22) for (const x of [0, w]) { g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill() }
  g.globalCompositeOperation = 'source-over'
  const X = 22, Y = 22, W = w - 44, Hh = h - 44
  g.save(); g.beginPath(); g.rect(X, Y, W, Hh); g.clip()
  const lab = (t, col, y = Y + Hh - 22) => { g.fillStyle = col; g.font = '600 22px "Zen Kaku Gothic New"'; g.textAlign = 'left'; g.fillText(t, X + 14, y); g.textAlign = 'right'; g.font = '40px "Zen Old Mincho"'; g.fillText('8 h', X + W - 12, y + 4); g.textAlign = 'left' }
  if (kind === 'fuji') {
    let gr = g.createLinearGradient(0, Y, 0, Y + Hh); gr.addColorStop(0, '#f6d7c3'); gr.addColorStop(.6, '#f3b8a2'); gr.addColorStop(1, '#e9e2d2'); g.fillStyle = gr; g.fillRect(X, Y, W, Hh)
    g.fillStyle = '#d63a2b'; g.beginPath(); g.arc(X + W * .66, Y + 78, 34, 0, 7); g.fill()
    g.fillStyle = '#26305a'; g.beginPath(); g.moveTo(X - 10, Y + Hh - 52); g.lineTo(X + W * .44, Y + 92); g.lineTo(X + W * .56, Y + 92); g.lineTo(X + W + 10, Y + Hh - 52); g.fill()
    g.fillStyle = '#fffdf8'; g.beginPath(); g.moveTo(X + W * .44, Y + 92); g.lineTo(X + W * .56, Y + 92); g.lineTo(X + W * .66, Y + 138); g.lineTo(X + W * .58, Y + 126); g.lineTo(X + W * .5, Y + 142); g.lineTo(X + W * .42, Y + 124); g.lineTo(X + W * .34, Y + 138); g.fill()
    g.fillStyle = '#e9e2d2'; g.fillRect(X, Y + Hh - 52, W, 52); lab('JAPON', '#26305a')
  } else if (kind === 'eiffel') {
    g.fillStyle = '#f2ead9'; g.fillRect(X, Y, W, Hh); g.fillStyle = '#d63a2b'; g.globalAlpha = .12; g.beginPath(); g.arc(X + W / 2, Y + 100, 70, 0, 7); g.fill(); g.globalAlpha = 1
    g.strokeStyle = '#1c1c1e'; g.lineWidth = 4; const cx = X + W / 2, top = Y + 26, bot = Y + Hh - 58
    g.beginPath(); g.moveTo(cx, top); g.quadraticCurveTo(cx - 8, bot - 70, cx - 62, bot); g.moveTo(cx, top); g.quadraticCurveTo(cx + 8, bot - 70, cx + 62, bot); g.stroke()
    g.lineWidth = 3; for (const [t, hw] of [[.42, 14], [.66, 26], [.86, 44]]) { const y = top + (bot - top) * t; g.beginPath(); g.moveTo(cx - hw, y); g.lineTo(cx + hw, y); g.stroke() }
    g.beginPath(); g.arc(cx, bot, 26, Math.PI, 0); g.stroke(); lab('PARIS', '#1c1c1e')
  } else if (kind === 'sakura') {
    g.fillStyle = '#f9dbe1'; g.fillRect(X, Y, W, Hh)
    const fl = (x, y, r, c) => { g.fillStyle = c; for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; g.beginPath(); g.ellipse(x + Math.cos(a) * r * .6, y + Math.sin(a) * r * .6, r * .55, r * .4, a, 0, 7); g.fill() } g.fillStyle = '#d63a6b'; g.beginPath(); g.arc(x, y, r * .18, 0, 7); g.fill() }
    g.strokeStyle = '#6b3f2a'; g.lineWidth = 5; g.beginPath(); g.moveTo(X, Y + 60); g.quadraticCurveTo(X + W * .5, Y + 80, X + W, Y + 170); g.stroke()
    fl(X + 60, Y + 74, 40, '#fff'); fl(X + 140, Y + 112, 32, '#fdeef1'); fl(X + 170, Y + 190, 44, '#fff'); fl(X + 56, Y + 168, 26, '#fdeef1'); lab('SAKURA', '#a3264f')
  } else if (kind === 'coeur') {
    g.fillStyle = '#d63a2b'; g.fillRect(X, Y, W, Hh)
    g.fillStyle = '#fffdf8'; const cx = X + W / 2, cy = Y + 96; g.beginPath(); g.moveTo(cx, cy + 62); g.bezierCurveTo(cx - 92, cy, cx - 44, cy - 62, cx, cy - 22); g.bezierCurveTo(cx + 44, cy - 62, cx + 92, cy, cx, cy + 62); g.fill()
    lab('AMOUR', '#fffdf8')
  } else {
    const gr = g.createLinearGradient(X, Y, X + W, Y + Hh); gr.addColorStop(0, '#ffd2dc'); gr.addColorStop(1, '#ef8aa6'); g.fillStyle = gr; g.fillRect(X, Y, W, Hh)
    g.fillStyle = '#7a1230'; g.textAlign = 'center'; g.font = '600 30px "Zen Kaku Gothic New"'; g.fillText('PAR', X + W / 2, Y + 96); g.fillText('AVION', X + W / 2, Y + 134); g.font = '800 56px "Zen Old Mincho"'; g.fillText('8 h', X + W / 2, Y + 210); g.textAlign = 'left'
  }
  g.restore()
}
