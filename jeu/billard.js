// Le billard de la salle d'arcade : un vrai billard américain (8-ball), physique, contre des adversaires de l'ordinateur, ou en entraînement.
// Chaque partie est neuve (le triangle est remis au hasard, comme on le ferait), les parties et les victoires sont gardées.
const LONG = 2.24, LARG = 1.12, R = .0286, POCH = [[0, 0, .068], [LONG / 2, -.01, .062], [LONG, 0, .068], [0, LARG, .068], [LONG / 2, LARG + .01, .062], [LONG, LARG, .068]]
const COUL = ['#f6f2e6', '#f2c21a', '#1f4fb8', '#d8261e', '#5a2a8a', '#f0751e', '#1f7a3a', '#7a1e1e', '#111111', '#f2c21a', '#1f4fb8', '#d8261e', '#5a2a8a', '#f0751e', '#1f7a3a', '#7a1e1e']
// trente niveaux, du débutant au patron : chacun vise un peu mieux et tape un peu plus juste que le précédent
const NOMS = [['Haruto', 'il vient de commencer'], ['Yui', 'elle apprend avec son frère'], ['Sota', 'il joue en écoutant de la musique'], ['Aoi', 'elle vise longtemps'], ['Ren', 'il tape trop fort'], ['Kenji', 'il vient le vendredi après le travail'], ['Hina', 'étudiante en architecture'], ['Daiki', 'il compte les bandes'], ['Mei', 'elle ne parle jamais pendant la partie'], ['Kaito', 'il a gagné le tournoi du quartier'],
  ['Sakura', 'elle joue de la main gauche'], ['Yuto', 'il connaît les angles par cœur'], ['Nanami', 'elle met de l’effet partout'], ['Mika', 'la serveuse, elle joue depuis toujours'], ['Riku', 'il ne rate jamais une bille facile'], ['Akari', 'elle prépare toujours le coup suivant'], ['Takumi', 'ancien joueur professionnel'], ['Emi', 'elle gagne en silence'], ['Shun', 'il joue vite, très vite'], ['Kana', 'la championne du lycée'],
  ['Hiroshi', 'il a sa propre queue en érable'], ['Noa', 'elle lit la table comme un livre'], ['Kenta', 'le disquaire, il joue les jours de pluie'], ['Rina', 'elle ne fait presque pas de faute'], ['Masato', 'il a joué à Osaka'], ['Yuna', 'elle finit les parties en une visite'], ['Tetsuo', 'l’ami du patron'], ['Mariko', 'la seule qui a déjà battu le patron'], ['Le vieux Ishida', 'il jouait déjà ici en 1979'], ['Le patron', 'il ne perd presque jamais']]
const ADV = NOMS.map(([nom, qui], i) => { const f = i / (NOMS.length - 1), id = nom === 'Kenji' ? 'kenji' : nom === 'Mika' ? 'mika' : nom === 'Le patron' ? 'patron' : 'n' + (i + 1), le = /^(Le|La) /.test(nom); return { id, niv: i + 1, nom, qui, a: le ? 'au ' + nom.slice(3) : 'à ' + nom, de: le ? 'du ' + nom.slice(3) : (/^[AEIOUYÉ]/.test(nom) ? 'd’' : 'de ') + nom, bruit: +(.13 * Math.pow(1 - f, 1.6) + .006).toFixed(4), force: +(.72 + .28 * f).toFixed(3) } })
const groupe = n => n === 8 ? 'noire' : n < 8 ? 'pleines' : 'rayées'
const ls = { get: k => { try { return JSON.parse(localStorage.getItem(k)) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } } }

export function billard(ctx) {
  const ST = ls.get('nj-billard') || { parties: 0, victoires: 0, contre: {}, serie: 0, meilleure: 0 }
  const O = document.createElement('div'); O.id = 'billard'; O.innerHTML = `<canvas></canvas><div class="bh"><button type="button" data-x>✕</button><span class="bi"></span></div><div class="bp"><div class="bpj"><i></i></div><small>FORCE</small></div><button type="button" class="btir">TIRER</button><div class="bm"></div>`
  document.body.appendChild(O); requestAnimationFrame(() => O.classList.add('on'))
  const cv = O.querySelector('canvas'), x = cv.getContext('2d'), info = O.querySelector('.bi'), menu = O.querySelector('.bm'), jauge = O.querySelector('.bpj i')
  let restAvant = {}, B = [], tour = 'moi', grp = { moi: null, cpu: null }, enMain = false, casse = true, adv = null, mode = 'menu', ang = 0, force = .55, roule = false, premier = null, empoches = [], fin = false, msg = '', bandeTouchee = false, tAI = 0
  const dpr = Math.min(2, devicePixelRatio || 1)
  let vue = { s: 1, ox: 0, oy: 0, vert: false }
  function taille() { const w = innerWidth, h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px'; vue.vert = h > w
    const marge = 46, dispoL = (vue.vert ? h - 190 : w - 150) - marge * 2, dispoC = (vue.vert ? w : h - 70) - marge * 2; vue.s = Math.min(dispoL / LONG, dispoC / LARG); vue.ox = vue.vert ? w / 2 : 30 + (w - 150) / 2; vue.oy = vue.vert ? 70 + (h - 190) / 2 : 45 + (h - 70) / 2 }
  // table -> écran
  const ecr = (px, py) => vue.vert ? [vue.ox + (py - LARG / 2) * vue.s, vue.oy - (px - LONG / 2) * vue.s] : [vue.ox + (px - LONG / 2) * vue.s, vue.oy + (py - LARG / 2) * vue.s]
  const tab = (sx, sy) => vue.vert ? [LONG / 2 - (sy - vue.oy) / vue.s, LARG / 2 + (sx - vue.ox) / vue.s] : [LONG / 2 + (sx - vue.ox) / vue.s, LARG / 2 + (sy - vue.oy) / vue.s]

  // ---------- une partie neuve ----------
  function rack() { B = [{ n: 0, x: LONG * .25, y: LARG / 2, vx: 0, vy: 0, in: false }]
    const reste = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15].sort(() => Math.random() - .5)
    // le 8 au centre, une pleine et une rayée dans les coins du fond
    const pl = reste.find(n => n < 8), ra = reste.find(n => n > 8); const autres = reste.filter(n => n !== pl && n !== ra), ordre = []
    const pos = []; for (let r = 0; r < 5; r++) for (let k = 0; k <= r; k++) pos.push([r, k])
    let ai = 0; pos.forEach(([r, k], i) => { let n; if (r === 2 && k === 1) n = 8; else if (r === 4 && k === 0) n = Math.random() < .5 ? pl : ra; else if (r === 4 && k === 4) n = ordre.includes(pl) ? ra : pl; else n = autres[ai++]; ordre.push(n)
      B.push({ n, x: LONG * .74 + r * R * 1.75, y: LARG / 2 + (k - r / 2) * R * 2.02, vx: 0, vy: 0, in: false }) }) }
  function nouvelle(a) { adv = a; mode = a ? 'match' : 'libre'; rack(); tour = 'moi'; grp = { moi: null, cpu: null }; enMain = true; casse = true; fin = false; msg = a ? 'La casse est pour toi. Place la blanche à gauche de la ligne, vise et tire.' : 'Entraînement. Place la blanche, vise et tire.'; menu.classList.remove('on'); ang = 0; majInfo() }

  // ---------- la physique ----------
  function pas(dt) { let bouge = false
    for (const b of B) { if (b.in) continue; const v = Math.hypot(b.vx, b.vy); if (v > 0) { const d = Math.max(0, v - .32 * dt) / v; b.vx *= d; b.vy *= d; if (v < .004) b.vx = b.vy = 0 } b.x += b.vx * dt; b.y += b.vy * dt; if (b.vx || b.vy) bouge = true
      for (const [px, py, pr] of POCH) if (Math.hypot(b.x - px, b.y - py) < pr * .9) { b.in = true; b.vx = b.vy = 0; empoches.push(b.n); son(90, .25, .25, 'sine'); break }
      if (b.in) continue
      const presPoche = POCH.some(([px, py, pr]) => Math.hypot(b.x - px, b.y - py) < pr * 1.45)
      if (!presPoche) { if (b.x < R) { b.x = R; b.vx = -b.vx * .72; bandeTouchee = premier != null || bandeTouchee; son(160, .05, Math.min(.2, Math.abs(b.vx) * .1)) } if (b.x > LONG - R) { b.x = LONG - R; b.vx = -b.vx * .72; bandeTouchee = premier != null || bandeTouchee; son(160, .05, Math.min(.2, Math.abs(b.vx) * .1)) }
        if (b.y < R) { b.y = R; b.vy = -b.vy * .72; bandeTouchee = premier != null || bandeTouchee; son(160, .05, Math.min(.2, Math.abs(b.vy) * .1)) } if (b.y > LARG - R) { b.y = LARG - R; b.vy = -b.vy * .72; bandeTouchee = premier != null || bandeTouchee; son(160, .05, Math.min(.2, Math.abs(b.vy) * .1)) } }
      else if (b.x < -.05 || b.x > LONG + .05 || b.y < -.05 || b.y > LARG + .05) { b.in = true; empoches.push(b.n) } }
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], c = B[j]; if (a.in || c.in) continue; const dx = c.x - a.x, dy = c.y - a.y, d = Math.hypot(dx, dy); if (d >= 2 * R || d === 0) continue
      const nx = dx / d, ny = dy / d, rec = (2 * R - d) / 2; a.x -= nx * rec; a.y -= ny * rec; c.x += nx * rec; c.y += ny * rec
      const rv = (a.vx - c.vx) * nx + (a.vy - c.vy) * ny; if (rv <= 0) continue; const jv = rv * .97; a.vx -= jv * nx; a.vy -= jv * ny; c.vx += jv * nx; c.vy += jv * ny
      if (premier == null) { if (a.n === 0) premier = c.n; else if (c.n === 0) premier = a.n } son(1400, .03, Math.min(.35, rv * .12), 'triangle') }
    return bouge }
  let AC = null; function son(f, d, v, type = 'sine') { try { AC = AC || (ctx.ac && ctx.ac()) || new AudioContext(); if (v < .01) return; const t = AC.currentTime, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f * (.9 + Math.random() * .2); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .02) } catch (e) { } }

  // ---------- tirer ----------
  function tirer(a, f) { const c = B[0]; if (roule || c.in) return; const v = 1 + f * 5.2; c.vx = Math.cos(a) * v; c.vy = Math.sin(a) * v; roule = true; premier = null; empoches = []; restAvant = { pleines: B.filter(b => !b.in && b.n && b.n < 8).length, 'rayées': B.filter(b => !b.in && b.n > 8).length }; bandeTouchee = false; enMain = false; son(600, .06, .3, 'triangle'); msg = '' }
  function finCoup() { roule = false; const qui = tour, autre = qui === 'moi' ? 'cpu' : 'moi', blanche = empoches.includes(0), huit = empoches.includes(8), miens = grp[qui]
    if (mode === 'libre') { if (blanche) { const c = B[0]; c.in = false; c.x = LONG * .25; c.y = LARG / 2; enMain = true; msg = 'La blanche est tombée. Replace-la.' } if (B.filter(b => b.n && !b.in).length === 0) { msg = 'Table vidée. Nouvelle table.'; setTimeout(() => nouvelle(null), 1500) } return majInfo() }
    const restants = g => B.filter(b => !b.in && b.n && groupe(b.n) === g).length
    let faute = blanche || premier == null
    if (!faute) { if (miens) faute = groupe(premier) !== (restAvant[miens] === 0 ? 'noire' : miens); else if (premier === 8 && !casse) faute = true }
    if (huit) { const gagne = !casse && !faute && miens && restAvant[miens] === 0; return terminer(gagne ? qui : autre, gagne ? 'La noire, proprement.' : casse ? 'La noire est tombée à la casse.' : !miens || restAvant[miens] > 0 ? 'La noire est tombée trop tôt.' : 'Faute sur la noire.') }
    if (!casse && !miens && !faute) { const p = empoches.find(n => n && n !== 8); if (p) { grp[qui] = groupe(p); grp[autre] = grp[qui] === 'pleines' ? 'rayées' : 'pleines'; msg = (qui === 'moi' ? 'Tu as les ' : adv.nom + ' a les ') + grp[qui] + '.' } }
    const bon = !faute && empoches.some(n => n && (grp[qui] ? groupe(n) === grp[qui] : true))
    casse = false
    if (blanche) { const c = B[0]; c.in = false; c.x = LONG * .25; c.y = LARG / 2 }
    if (faute) { tour = autre; enMain = true; msg = (qui === 'moi' ? 'Faute. ' + adv.nom + ' a la blanche en main.' : 'Faute ' + adv.de + '. La blanche est à toi, place-la où tu veux.') }
    else if (!bon) { tour = autre; msg = msg || (qui === 'moi' ? adv.a[0].toUpperCase() + adv.a.slice(1) + '.' : 'À toi.') }
    else msg = msg || (qui === 'moi' ? 'Bien joué, rejoue.' : adv.nom + ' rejoue.')
    majInfo(); if (tour === 'cpu') tAI = .9 }
  function terminer(gagnant, pourquoi) { fin = true; const moi = gagnant === 'moi'; ST.parties++; if (moi) { ST.victoires++; ST.serie++; ST.meilleure = Math.max(ST.meilleure, ST.serie) } else ST.serie = 0; const c = ST.contre[adv.id] = ST.contre[adv.id] || { v: 0, d: 0 }; moi ? c.v++ : c.d++; ls.set('nj-billard', ST)
    ctx.action && ctx.action('billard'); if (moi && adv.niv) { ST.niveau = Math.max(ST.niveau || 0, adv.niv); ls.set('nj-billard', ST) } if (moi && ctx.gagner) ctx.gagner(Math.round(4 + adv.niv * 1.2))
    setTimeout(() => montrerMenu((moi ? 'Gagné. ' : 'Perdu. ') + pourquoi + ` Contre ${adv.nom} : ${c.v} victoire${c.v > 1 ? 's' : ''}, ${c.d} défaite${c.d > 1 ? 's' : ''}.`), 900) }

  // ---------- l'ordinateur ----------
  const libre = (ax, ay, bx, by, sauf) => B.every(b => b.in || sauf.includes(b.n) || distSeg(b.x, b.y, ax, ay, bx, by) > 2 * R * .98)
  function distSeg(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, l = dx * dx + dy * dy, t = l ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / l)) : 0; return Math.hypot(px - ax - t * dx, py - ay - t * dy) }
  function meilleurCoup(c) { const g = grp.cpu, cibles = B.filter(b => !b.in && b.n && (g ? (B.some(o => !o.in && o.n && groupe(o.n) === g) ? groupe(b.n) === g : b.n === 8) : b.n !== 8)); let best = null
    for (const b of cibles) for (const [px, py] of POCH) { const tx = px - b.x, ty = py - b.y, tl = Math.hypot(tx, ty), gx = b.x - tx / tl * 2 * R, gy = b.y - ty / tl * 2 * R, ax = gx - c.x, ay = gy - c.y, al = Math.hypot(ax, ay)
      const cos = (ax * tx + ay * ty) / (al * tl); if (cos < .25) continue; if (!libre(c.x, c.y, gx, gy, [0, b.n]) || !libre(b.x, b.y, px, py, [0, b.n])) continue
      const sc = cos * cos / (al + tl * 1.4); if (!best || sc > best.sc) best = { sc, a: Math.atan2(ay, ax), f: Math.min(1, .25 + (al + tl) * .32), b } }
    return { best, cibles } }
  function jouerCPU() { const c = B[0]
    if (casse) { if (enMain) { c.x = LONG * .25; c.y = LARG / 2 + (Math.random() - .5) * .2 } return tirer(Math.atan2(LARG / 2 - c.y, LONG * .74 - c.x) + (Math.random() - .5) * .01, .95) }
    if (enMain) { let mieux = null; for (let i = 0; i < 40; i++) { c.x = .1 + Math.random() * (LONG - .2); c.y = .1 + Math.random() * (LARG - .2); if (B.some(b => b.n && !b.in && Math.hypot(b.x - c.x, b.y - c.y) < 2.2 * R)) continue; const m = meilleurCoup(c).best; if (m && (!mieux || m.sc > mieux.sc)) mieux = { ...m, x: c.x, y: c.y } } if (mieux) { c.x = mieux.x; c.y = mieux.y } }
    const { best, cibles } = meilleurCoup(c)
    if (best) return tirer(best.a + (Math.random() - .5) * 2 * adv.bruit, best.f * adv.force + Math.random() * .05)
    const t = cibles[Math.floor(Math.random() * cibles.length)] || B.find(b => b.n && !b.in); tirer(Math.atan2(t.y - c.y, t.x - c.x) + (Math.random() - .5) * adv.bruit, .45) }

  // ---------- le dessin ----------
  const feutre = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#1d6a4a'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '0,0,0' : '255,255,255'},${Math.random() * .045})`; g.fillRect(Math.random() * 256, Math.random() * 256, 1, 1) } return c })()
  function dessiner() { const W = cv.width / dpr, H = cv.height / dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0)
    const fond = x.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, Math.max(W, H) * .7); fond.addColorStop(0, '#2a1e2a'); fond.addColorStop(1, '#0a0610'); x.fillStyle = fond; x.fillRect(0, 0, W, H)
    const [a0x, a0y] = ecr(0, 0), [a1x, a1y] = ecr(LONG, LARG), L0 = Math.min(a0x, a1x), T0 = Math.min(a0y, a1y), LW = Math.abs(a1x - a0x), LH = Math.abs(a1y - a0y), rail = .075 * vue.s
    x.save(); x.shadowColor = 'rgba(0,0,0,.7)'; x.shadowBlur = 40; x.shadowOffsetY = 16; const bo = x.createLinearGradient(L0, T0 - rail, L0, T0 + LH + rail); bo.addColorStop(0, '#6a3a1e'); bo.addColorStop(.5, '#4a2412'); bo.addColorStop(1, '#3a1a0c'); x.fillStyle = bo; rond(L0 - rail, T0 - rail, LW + 2 * rail, LH + 2 * rail, rail * .6); x.fill(); x.restore()
    x.fillStyle = '#0f4a30'; x.fillRect(L0 - rail * .3, T0 - rail * .3, LW + rail * .6, LH + rail * .6)
    x.save(); x.beginPath(); x.rect(L0, T0, LW, LH); x.clip(); x.fillStyle = x.createPattern(feutre, 'repeat'); x.fillRect(L0, T0, LW, LH); const lu = x.createRadialGradient(L0 + LW / 2, T0 + LH / 2, 10, L0 + LW / 2, T0 + LH / 2, Math.max(LW, LH) * .7); lu.addColorStop(0, 'rgba(255,240,200,.12)'); lu.addColorStop(1, 'rgba(0,0,0,.35)'); x.fillStyle = lu; x.fillRect(L0, T0, LW, LH)
    // la ligne de casse
    x.strokeStyle = 'rgba(255,255,255,.12)'; x.lineWidth = 1; const [h0x, h0y] = ecr(LONG * .25, 0), [h1x, h1y] = ecr(LONG * .25, LARG); x.beginPath(); x.moveTo(h0x, h0y); x.lineTo(h1x, h1y); x.stroke(); x.restore()
    // les mouches sur les bandes
    x.fillStyle = '#e8dcc0'; for (let i = 1; i < 8; i++) { if (i === 4) continue; const [dx1, dy1] = ecr(LONG * i / 8, -.045), [dx2, dy2] = ecr(LONG * i / 8, LARG + .045); point(dx1, dy1, 2.2); point(dx2, dy2, 2.2) } for (let i = 1; i < 4; i++) { const [dx1, dy1] = ecr(-.045, LARG * i / 4), [dx2, dy2] = ecr(LONG + .045, LARG * i / 4); point(dx1, dy1, 2.2); point(dx2, dy2, 2.2) }
    for (const [px, py, pr] of POCH) { const [sx, sy] = ecr(px, py); const pg = x.createRadialGradient(sx, sy, 1, sx, sy, pr * vue.s); pg.addColorStop(0, '#000'); pg.addColorStop(.8, '#050505'); pg.addColorStop(1, '#2a1a10'); x.fillStyle = pg; point(sx, sy, pr * vue.s) }
    // la visée
    const c = B[0]; if (!roule && !fin && !c.in && tour === 'moi' && mode !== 'menu') { const [cx, cy] = ecr(c.x, c.y), hit = viser(c, ang); x.setLineDash([6, 6]); x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 1.5; const [ex, ey] = ecr(hit.x, hit.y); x.beginPath(); x.moveTo(cx, cy); x.lineTo(ex, ey); x.stroke(); x.setLineDash([])
      x.strokeStyle = 'rgba(255,255,255,.6)'; x.beginPath(); x.arc(ex, ey, R * vue.s, 0, 7); x.stroke(); if (hit.b) { const [bx, by] = ecr(hit.b.x, hit.b.y), [qx, qy] = ecr(hit.b.x + hit.dx * .25, hit.b.y + hit.dy * .25); x.strokeStyle = 'rgba(255,230,150,.7)'; x.beginPath(); x.moveTo(bx, by); x.lineTo(qx, qy); x.stroke() }
      // la queue
      const rec = (.04 + force * .16) * vue.s, [ux, uy] = vue.vert ? [Math.sin(ang), -Math.cos(ang)] : [Math.cos(ang), Math.sin(ang)]; const qx0 = cx - ux * (R * vue.s + rec), qy0 = cy - uy * (R * vue.s + rec), ql = 1.4 * vue.s; const qg = x.createLinearGradient(qx0, qy0, qx0 - ux * ql, qy0 - uy * ql); qg.addColorStop(0, '#f2e6c8'); qg.addColorStop(.06, '#e8d8b0'); qg.addColorStop(.07, '#1a1a1a'); qg.addColorStop(.12, '#c8a070'); qg.addColorStop(.7, '#7a4a26'); qg.addColorStop(1, '#2a160a')
      x.strokeStyle = qg; x.lineCap = 'round'; x.lineWidth = 6; x.beginPath(); x.moveTo(qx0, qy0); x.lineTo(qx0 - ux * ql, qy0 - uy * ql); x.stroke(); x.lineWidth = 1 }
    // les billes
    for (const b of B) { if (b.in) continue; const [sx, sy] = ecr(b.x, b.y), r = R * vue.s; x.fillStyle = 'rgba(0,0,0,.35)'; point(sx + r * .25, sy + r * .35, r * 1.02)
      const rayee = b.n > 8; x.save(); x.beginPath(); x.arc(sx, sy, r, 0, 7); x.clip(); x.fillStyle = rayee ? '#f6f2e6' : COUL[b.n]; x.fillRect(sx - r, sy - r, 2 * r, 2 * r); if (rayee) { x.fillStyle = COUL[b.n]; x.fillRect(sx - r, sy - r * .55, 2 * r, r * 1.1) }
      if (b.n) { x.fillStyle = '#f6f2e6'; point(sx, sy, r * .48); x.fillStyle = '#111'; x.font = `700 ${Math.max(7, r * .62)}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(b.n, sx, sy + .5) }
      const sh = x.createRadialGradient(sx - r * .35, sy - r * .4, r * .1, sx, sy, r * 1.05); sh.addColorStop(0, 'rgba(255,255,255,.55)'); sh.addColorStop(.35, 'rgba(255,255,255,0)'); sh.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = sh; x.fillRect(sx - r, sy - r, 2 * r, 2 * r); x.restore() }
    // les billes empochées de chacun
    if (mode === 'match') { const rang = (qui, y0) => { const g = grp[qui]; const l = B.filter(b => b.n && b.n !== 8 && b.in && g && groupe(b.n) === g); l.forEach((b, i) => { x.fillStyle = COUL[b.n]; point(20 + i * 16, y0, 6) }) }; rang('moi', H - 18); rang('cpu', vue.vert ? 60 : 30) }
  }
  function point(a, b, r) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill() }
  function rond(a, b, w, h, r) { x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath() }
  function viser(c, a) { const dx = Math.cos(a), dy = Math.sin(a); let best = { t: 9, b: null }
    for (const b of B) { if (b.in || !b.n) continue; const fx = b.x - c.x, fy = b.y - c.y, t = fx * dx + fy * dy; if (t <= 0) continue; const d2 = fx * fx + fy * fy - t * t, rr = 4 * R * R; if (d2 > rr) continue; const th = t - Math.sqrt(rr - d2); if (th < best.t) best = { t: th, b } }
    let tm = best.t; const bx = dx > 0 ? (LONG - R - c.x) / dx : dx < 0 ? (R - c.x) / dx : 9, by = dy > 0 ? (LARG - R - c.y) / dy : dy < 0 ? (R - c.y) / dy : 9; if (Math.min(bx, by) < tm) return { x: c.x + dx * Math.min(bx, by), y: c.y + dy * Math.min(bx, by), b: null }
    const hx = c.x + dx * tm, hy = c.y + dy * tm, nx = best.b.x - hx, ny = best.b.y - hy, nl = Math.hypot(nx, ny); return { x: hx, y: hy, b: best.b, dx: nx / nl, dy: ny / nl } }

  // ---------- les commandes ----------
  function majInfo() { const t = mode === 'match' ? `${tour === 'moi' ? 'À TOI' : adv.a.toUpperCase()}${grp.moi ? ' · TU AS LES ' + grp.moi.toUpperCase() : ''}` : mode === 'libre' ? 'ENTRAÎNEMENT' : 'BILLARD'; info.innerHTML = `<b>${t}</b>${msg ? `<small>${msg}</small>` : ''}`; O.classList.toggle('main', enMain && tour === 'moi' && !roule); O.classList.toggle('cpu', tour === 'cpu' || roule || mode === 'menu') }
  let tient = null
  cv.addEventListener('pointerdown', e => { if (mode === 'menu' || roule || fin || tour !== 'moi') return; const [px, py] = tab(e.clientX, e.clientY), c = B[0]
    if (enMain && (Math.hypot(px - c.x, py - c.y) < R * 3 || (casse ? px < LONG * .25 : true) && px > R && px < LONG - R && py > R && py < LARG - R && !B.some(b => b.n && !b.in && Math.hypot(b.x - px, b.y - py) < 2.1 * R))) { tient = 'blanche'; poser(px, py) } else { tient = 'viser'; ang = Math.atan2(py - c.y, px - c.x) } cv.setPointerCapture(e.pointerId) })
  cv.addEventListener('pointermove', e => { if (!tient) return; const [px, py] = tab(e.clientX, e.clientY), c = B[0]; if (tient === 'blanche') poser(px, py); else ang = Math.atan2(py - c.y, px - c.x) })
  cv.addEventListener('pointerup', () => tient = null)
  function poser(px, py) { const c = B[0], lim = casse ? LONG * .25 : LONG - R; px = Math.max(R, Math.min(lim, px)); py = Math.max(R, Math.min(LARG - R, py)); if (B.some(b => b.n && !b.in && Math.hypot(b.x - px, b.y - py) < 2.05 * R)) return; c.x = px; c.y = py }
  const pj = O.querySelector('.bp'); const regle = e => { const r = pj.getBoundingClientRect(); force = Math.max(.05, Math.min(1, 1 - (e.clientY - r.top) / r.height)); jauge.style.height = force * 100 + '%' }
  pj.addEventListener('pointerdown', e => { pj.setPointerCapture(e.pointerId); regle(e) }); pj.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') regle(e) }); jauge.style.height = force * 100 + '%'
  O.querySelector('.btir').onclick = () => { if (mode === 'menu' || roule || fin || tour !== 'moi') return; tirer(ang, force); majInfo() }
  O.querySelector('[data-x]').onclick = fermer
  function montrerMenu(t) { mode = 'menu'; menu.innerHTML = `<h3>撞球 · LE BILLARD</h3><p>${t || 'Billard américain, à la noire. Une partie neuve à chaque fois.'}</p>${ADV.map((a, i) => { const c = ST.contre[a.id] || { v: 0, d: 0 }, ouvert = i <= (ST.niveau || 0) || ctx.WHO === 'lina'; return `<button type="button" data-a="${i}" ${ouvert ? '' : 'disabled style="opacity:.4"'}><b>NIVEAU ${a.niv} · ${ouvert ? a.nom.toUpperCase() : '🔒'}</b><small>${ouvert ? a.qui + ' · ' + c.v + ' V / ' + c.d + ' D' : 'bats le niveau ' + i + ' pour l’affronter'}</small></button>` }).join('')}<button type="button" data-l><b>ENTRAÎNEMENT</b><small>seul, la table se remet quand elle est vide</small></button><p class="bs">${ST.parties} partie${ST.parties > 1 ? 's' : ''} · ${ST.victoires} victoire${ST.victoires > 1 ? 's' : ''} · meilleure série ${ST.meilleure}</p><p class="bs">Fais glisser le doigt sur la table pour viser, règle la force à droite, puis TIRER. Après une faute, touche la table pour placer la blanche.</p>`
    menu.classList.add('on'); menu.querySelectorAll('[data-a]').forEach(b => b.onclick = () => nouvelle(ADV[+b.dataset.a])); menu.querySelector('[data-l]').onclick = () => nouvelle(null); majInfo() }
  let vivant = true, t0 = performance.now()
  function boucle(t) { if (!vivant) return; const dt = Math.min(.05, (t - t0) / 1000); t0 = t
    if (roule) { let b = false; for (let i = 0; i < 8; i++) b = pas(dt / 8) || b; if (!b) finCoup() }
    else if (tour === 'cpu' && mode === 'match' && !fin) { tAI -= dt; if (tAI <= 0) { tAI = 9; jouerCPU(); majInfo() } }
    dessiner(); requestAnimationFrame(boucle) }
  function fermer() { vivant = false; O.classList.remove('on'); setTimeout(() => O.remove(), 300); removeEventListener('resize', taille); ctx.majCommandes && ctx.majCommandes() }
  addEventListener('resize', taille); taille(); rack(); montrerMenu(); requestAnimationFrame(boucle)
}
