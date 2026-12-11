// Les autres jeux de la salle d'arcade, chacun avec ses niveaux du plus facile au plus dur.
// Ils s'ouvrent en réussissant des choses : le bowling après le niveau 3 du billard, le air hockey après 5 niveaux de bowling,
// le taiko après trois jams du jeudi au kissa.
import { ctx } from './moteur.js?v=1797024792'
const ls = { get: (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch (e) { return d } }, set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } } }
const prog = () => ls.get('nj-arcade-jeux', { bowling: 0, hockey: 0, taiko: 0, records: {} })
const garde = p => ls.set('nj-arcade-jeux', p)
const billardNiv = () => (ls.get('nj-billard', {}) || {}).niveau || 0
export const JEUX = {
  bowling: { nom: 'LE BOWLING', kj: 'ボウリング', niveaux: 15, ouvert: () => billardNiv() >= 3, cond: () => `Gagne le niveau 3 du billard (${Math.min(3, billardNiv())} / 3).`, aide: 'Fais glisser le doigt vers le haut pour lancer la boule. La direction du geste donne l’effet.' },
  hockey: { nom: 'LE AIR HOCKEY', kj: 'エアホッケー', niveaux: 15, ouvert: () => prog().bowling >= 5, cond: () => `Réussis 5 niveaux de bowling (${Math.min(5, prog().bowling)} / 5).`, aide: 'Ta palette suit ton doigt dans la moitié du bas. Le premier à 5 buts gagne.' },
  taiko: { nom: 'LE TAIKO', kj: '太鼓', niveaux: 15, ouvert: () => ((ctx.E().cpt || {}).jam || 0) >= 3, cond: () => `Joue trois fois au jam du jeudi, au kissa (${Math.min(3, (ctx.E().cpt || {}).jam || 0)} / 3).`, aide: 'Les notes arrivent de la droite. Rouge (ドン), touche la moitié gauche. Bleu (カッ), la moitié droite. Il faut 70 % de bonnes frappes.' }
}
const ouvert = id => ctx.WHO === 'lina' || JEUX[id].ouvert()

// le menu des bornes
export function bornes() { ctx.panneau('ゲーム · LES BORNES', [['j', '']], (k, C) => { const P = prog()
  C.innerHTML = `<p class="aide">Chaque jeu a ses niveaux, du plus facile au plus dur. Réussir un niveau ouvre le suivant.</p><div class="lv-sec"><b>撞球 · LE BILLARD · ${billardNiv()} / 30</b><small>Toujours ouvert, à la table du fond.</small></div>` + Object.entries(JEUX).map(([id, j]) => { const o = ouvert(id); return `<div class="lv-sec"><b>${j.kj} · ${j.nom} · ${P[id]} / ${j.niveaux}</b><small>${o ? j.aide : '🔒 ' + j.cond()}</small>${o ? `<div class="puces">${Array.from({ length: j.niveaux }, (_, i) => `<button type="button" data-j="${id}" data-n="${i + 1}" ${i <= P[id] || ctx.WHO === 'lina' ? '' : 'disabled style="opacity:.35"'}>${i < P[id] ? '✓ ' : ''}${i + 1}</button>`).join('')}</div>` : ''}</div>` }).join('')
  C.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { ctx.fermerPanneau(); jouer(b.dataset.j, +b.dataset.n) }) }) }

// le cadre commun : un écran plein, une croix, un canvas
function cadre(titre) { document.getElementById('jeuArc')?.remove(); const O = document.createElement('div'); O.id = 'jeuArc'; O.innerHTML = `<canvas></canvas><div class="jh"><button type="button" data-x>✕</button><span></span></div><div class="jm"></div>`; document.body.appendChild(O)
  const cv = O.querySelector('canvas'), x = cv.getContext('2d'); let W = 0, H = 0; const taille = () => { const d = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0) }; taille(); addEventListener('resize', taille)
  let fini = false; const fermer = () => { fini = true; removeEventListener('resize', taille); O.remove() }; O.querySelector('[data-x]').onclick = fermer
  return { O, cv, x, get W() { return W }, get H() { return H }, info: t => O.querySelector('.jh span').textContent = t, msg: (h, boutons) => { const m = O.querySelector('.jm'); m.innerHTML = h; m.classList.add('on'); (boutons || []).forEach(([sel, f]) => { const b = m.querySelector(sel); if (b) b.onclick = () => { m.classList.remove('on'); f() } }) }, fermer, get fini() { return fini } } }
const bip = (f, d = .1, v = .08, type = 'sine') => { try { const A = ctx.ac && ctx.ac(); if (!A) return; const o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, A.currentTime); g.gain.exponentialRampToValueAtTime(.001, A.currentTime + d); o.connect(g); g.connect((ctx.master && ctx.master()) || A.destination); o.start(); o.stop(A.currentTime + d) } catch (e) { } }
function reussi(id, n) { const P = prog(); if (n > P[id]) { P[id] = n; garde(P); ctx.gagner && ctx.gagner(3 + n); ctx.banniere(JEUX[id].kj + ' · NIVEAU ' + n + ' RÉUSSI', '+¥' + (3 + n) * 5, 'quete') } ctx.action && ctx.action('arcade-' + id) }
export function jouer(id, n) { ({ bowling, hockey, taiko })[id](n) }

// ---------- le bowling : dix frames, les vraies règles de score. Il faut atteindre un score qui monte à chaque niveau ----------
function bowling(n) { const F = cadre('bowling'), cible = 40 + n * 10, gl = .995 - n * .0006
  let frames = [[]], quilles, boule = null, glisse = null, t0 = 0
  const L = () => ({ x: F.W / 2 - Math.min(F.W * .36, 150), w: Math.min(F.W * .72, 300), y: 80, h: F.H - 150 })
  const placer = () => { const l = L(), cx = l.x + l.w / 2, s = l.w / 7; quilles = []; for (let r = 0; r < 4; r++) for (let k = 0; k <= r; k++) quilles.push({ x: cx + (k - r / 2) * s, y: l.y + 40 + (3 - r) * s * .85, vx: 0, vy: 0, a: true }) }
  const score = () => { const r = frames.flat(); let s = 0, i = 0; for (let f = 0; f < 10 && i < r.length; f++) { if (r[i] === 10) { s += 10 + (r[i + 1] || 0) + (r[i + 2] || 0); i++ } else if ((r[i] || 0) + (r[i + 1] || 0) === 10) { s += 10 + (r[i + 2] || 0); i += 2 } else { s += (r[i] || 0) + (r[i + 1] || 0); i += 2 } } return s }
  placer(); F.info(`NIVEAU ${n} · VISE ${cible} POINTS`)
  F.cv.onpointerdown = e => { if (boule) return; glisse = { x: e.clientX, y: e.clientY, t: performance.now() } }
  F.cv.onpointerup = e => { if (!glisse || boule) return; const dy = glisse.y - e.clientY, dx = e.clientX - glisse.x, dt = Math.max(60, performance.now() - glisse.t); glisse = null; if (dy < 30) return; const l = L(); boule = { x: Math.max(l.x + 14, Math.min(l.x + l.w - 14, e.clientX)), y: l.y + l.h - 20, vx: dx / dt * 2.2, vy: -Math.min(16, 4 + dy / dt * 6), eff: dx / dt * .05 }; bip(110, .4, .06, 'triangle'); t0 = performance.now() }
  const fin = () => { const s = score(), ok = s >= cible; if (ok) reussi('bowling', n); const P = prog(); P.records['bowling' + n] = Math.max(P.records['bowling' + n] || 0, s); garde(P)
    F.msg(`<h3>${ok ? 'NIVEAU RÉUSSI' : 'PRESQUE'}</h3><p>${s} points${ok ? '' : ', il en fallait ' + cible}.</p>${ok && n < 15 ? '<button type="button" data-s>NIVEAU SUIVANT</button>' : ''}<button type="button" data-r>REJOUER</button><button type="button" data-q>LES BORNES</button>`, [['[data-s]', () => { F.fermer(); bowling(n + 1) }], ['[data-r]', () => { F.fermer(); bowling(n) }], ['[data-q]', () => { F.fermer(); bornes() }]]) }
  const pas = () => { if (F.fini) return; requestAnimationFrame(pas); const x = F.x, l = L()
    if (boule) { boule.vx += boule.eff; boule.x += boule.vx; boule.y += boule.vy; boule.vx *= gl; if (boule.x < l.x + 10 || boule.x > l.x + l.w - 10) { boule.vx = 0; boule.x = Math.max(l.x + 10, Math.min(l.x + l.w - 10, boule.x)); boule.goutt = true }
      for (const q of quilles) if (q.a && Math.hypot(q.x - boule.x, q.y - boule.y) < 20) { const a = Math.atan2(q.y - boule.y, q.x - boule.x), v = Math.hypot(boule.vx, boule.vy); q.vx += Math.cos(a) * v * .9; q.vy += Math.sin(a) * v * .9; q.a = 'tombe'; bip(300 + Math.random() * 200, .08, .05, 'square') }
      if (boule.y < l.y - 30 || performance.now() - t0 > 6000) { const tomb = quilles.filter(q => q.a === 'tombe').length; quilles.forEach(q => { if (q.a === 'tombe') q.a = false }); boule = null
        const cur = frames[frames.length - 1]; cur.push(tomb); if (tomb === 10 || (cur.length === 2 && cur[0] + cur[1] === 10)) bip(880, .3)
        if (frames.length < 10) { if (cur[0] === 10 || cur.length === 2) { frames.push([]); placer() } }
        else if (cur.length === 1) { if (tomb === 10) placer() }
        else if (cur.length === 2) { if (cur[0] === 10) { if (cur[1] === 10) placer() } else if (cur[0] + cur[1] === 10) placer(); else return fin() }
        else return fin() } }
    for (const q of quilles) { q.x += q.vx; q.y += q.vy; q.vx *= .95; q.vy *= .95; if (q.a) for (const r of quilles) if (r !== q && r.a === true && Math.hypot(q.x - r.x, q.y - r.y) < 14 && Math.hypot(q.vx, q.vy) > .5) { r.a = 'tombe'; r.vx += q.vx * .7; r.vy += q.vy * .7 } }
    x.fillStyle = '#0a0612'; x.fillRect(0, 0, F.W, F.H); x.fillStyle = '#c89a5a'; x.fillRect(l.x, l.y, l.w, l.h); x.strokeStyle = '#a07a40'; for (let i = 1; i < 10; i++) { x.beginPath(); x.moveTo(l.x + i * l.w / 10, l.y); x.lineTo(l.x + i * l.w / 10, l.y + l.h); x.stroke() }
    x.fillStyle = '#2a1e14'; x.fillRect(l.x - 14, l.y, 14, l.h); x.fillRect(l.x + l.w, l.y, 14, l.h); x.fillStyle = '#8a5a2a'; for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(l.x + l.w * (i + 1) / 8, l.y + l.h * .62); x.lineTo(l.x + l.w * (i + 1) / 8 - 5, l.y + l.h * .62 + 12); x.lineTo(l.x + l.w * (i + 1) / 8 + 5, l.y + l.h * .62 + 12); x.fill() }
    for (const q of quilles) if (q.a !== false || Math.hypot(q.vx, q.vy) > .3) { x.fillStyle = q.a === true ? '#f6f2ea' : '#f6f2ea88'; x.beginPath(); x.arc(q.x, q.y, 8, 0, 7); x.fill(); x.fillStyle = '#e8283a'; x.fillRect(q.x - 6, q.y - 1.5, 12, 3) }
    if (boule) { x.fillStyle = '#2a4ad8'; x.beginPath(); x.arc(boule.x, boule.y, 12, 0, 7); x.fill() } else { x.fillStyle = '#2a4ad888'; x.beginPath(); x.arc(l.x + l.w / 2, l.y + l.h - 20, 12, 0, 7); x.fill() }
    x.fillStyle = '#fff'; x.font = '700 13px IBM Plex Mono, monospace'; x.textAlign = 'center'; x.fillText(`FRAME ${frames.length} / 10 · ${score()} PTS · OBJECTIF ${cible}`, F.W / 2, F.H - 26) }
  pas() }

// ---------- le air hockey : contre l'ordinateur, plus rapide et plus malin à chaque niveau ----------
function hockey(n) { const F = cadre('hockey'), vit = 2.2 + n * .42, malin = .25 + n * .05
  let p = { x: 0, y: 0, px: 0, py: 0 }, ia = { x: 0, y: 0 }, d = { x: 0, y: 0, vx: 0, vy: 0 }, moi = 0, lui = 0, attente = 60
  const T = () => ({ x: 20, y: 70, w: F.W - 40, h: F.H - 130 }), R = () => Math.min(F.W, F.H) * .06, r = () => R() * .65
  const remise = (vers) => { const t = T(); d = { x: t.x + t.w / 2, y: t.y + t.h / 2, vx: 0, vy: vers * 1.5 }; attente = 50 }
  const t0 = T(); p.x = t0.x + t0.w / 2; p.y = t0.y + t0.h * .85; ia.x = p.x; ia.y = t0.y + t0.h * .15; remise(1)
  F.info(`NIVEAU ${n} · PREMIER À 5`)
  const suivre = e => { const t = T(); p.x = Math.max(t.x + R(), Math.min(t.x + t.w - R(), e.clientX)); p.y = Math.max(t.y + t.h / 2 + R(), Math.min(t.y + t.h - R(), e.clientY - 40)) }
  F.cv.onpointerdown = suivre; F.cv.onpointermove = suivre
  const choc = (m, vxm, vym) => { const dx = d.x - m.x, dy = d.y - m.y, dist = Math.hypot(dx, dy), min = R() + r(); if (dist < min && dist > 0) { const nx = dx / dist, ny = dy / dist; d.x = m.x + nx * min; d.y = m.y + ny * min; const rel = (d.vx - vxm) * nx + (d.vy - vym) * ny; if (rel < 0) { d.vx -= 1.9 * rel * nx; d.vy -= 1.9 * rel * ny; d.vx += vxm * .5; d.vy += vym * .5 } bip(520, .04, .05, 'square') } }
  const fin = () => { const ok = moi > lui; if (ok) reussi('hockey', n); F.msg(`<h3>${ok ? 'GAGNÉ' : 'PERDU'}</h3><p>${moi} à ${lui}.</p>${ok && n < 15 ? '<button type="button" data-s>NIVEAU SUIVANT</button>' : ''}<button type="button" data-r>REJOUER</button><button type="button" data-q>LES BORNES</button>`, [['[data-s]', () => { F.fermer(); hockey(n + 1) }], ['[data-r]', () => { F.fermer(); hockey(n) }], ['[data-q]', () => { F.fermer(); bornes() }]]) }
  let fini = false
  const pas = () => { if (F.fini || fini) return; requestAnimationFrame(pas); const x = F.x, t = T(), but = t.w * .32
    const vxm = p.x - p.px, vym = p.y - p.py; p.px = p.x; p.py = p.y
    // l'ordinateur : il suit le palet quand il est de son côté, sinon il revient défendre
    const vise = d.y < t.y + t.h / 2 ? { x: d.x + (Math.random() - .5) * (1 - malin) * 40, y: Math.min(d.y - R() * .5, t.y + t.h / 2 - R()) } : { x: t.x + t.w / 2 + (d.x - (t.x + t.w / 2)) * malin, y: t.y + R() * 1.6 }
    const ax = vise.x - ia.x, ay = vise.y - ia.y, dd = Math.hypot(ax, ay), ivx = dd > vit ? ax / dd * vit : ax, ivy = dd > vit ? ay / dd * vit : ay; ia.x += ivx; ia.y = Math.max(t.y + R(), Math.min(t.y + t.h / 2 - R(), ia.y + ivy))
    if (attente > 0) attente--; else { d.x += d.vx; d.y += d.vy }
    d.vx *= .997; d.vy *= .997; const sp = Math.hypot(d.vx, d.vy), mx = 14 + n * .4; if (sp > mx) { d.vx *= mx / sp; d.vy *= mx / sp }
    if (d.x < t.x + r() || d.x > t.x + t.w - r()) { d.vx *= -1; d.x = Math.max(t.x + r(), Math.min(t.x + t.w - r(), d.x)); bip(300, .03, .04) }
    const dansBut = Math.abs(d.x - (t.x + t.w / 2)) < but / 2
    if (d.y < t.y + r()) { if (dansBut) { moi++; bip(880, .3, .1); if (moi >= 5) { fini = true; return fin() } remise(-1) } else { d.vy = Math.abs(d.vy); d.y = t.y + r() } }
    if (d.y > t.y + t.h - r()) { if (dansBut) { lui++; bip(160, .4, .1); if (lui >= 5) { fini = true; return fin() } remise(1) } else { d.vy = -Math.abs(d.vy); d.y = t.y + t.h - r() } }
    choc(p, vxm, vym); choc(ia, ivx, ivy)
    x.fillStyle = '#0a0612'; x.fillRect(0, 0, F.W, F.H); x.fillStyle = '#dff0ff'; x.fillRect(t.x, t.y, t.w, t.h); x.strokeStyle = '#e8283a'; x.lineWidth = 3; x.beginPath(); x.moveTo(t.x, t.y + t.h / 2); x.lineTo(t.x + t.w, t.y + t.h / 2); x.stroke(); x.beginPath(); x.arc(t.x + t.w / 2, t.y + t.h / 2, 40, 0, 7); x.stroke()
    x.fillStyle = '#1a1a2a'; x.fillRect(t.x + t.w / 2 - but / 2, t.y - 6, but, 8); x.fillRect(t.x + t.w / 2 - but / 2, t.y + t.h - 2, but, 8)
    x.fillStyle = '#111'; x.beginPath(); x.arc(d.x, d.y, r(), 0, 7); x.fill()
    for (const [m, c] of [[p, '#e8283a'], [ia, '#2a6ad6']]) { x.fillStyle = c; x.beginPath(); x.arc(m.x, m.y, R(), 0, 7); x.fill(); x.fillStyle = '#fff6'; x.beginPath(); x.arc(m.x, m.y, R() * .4, 0, 7); x.fill() }
    x.fillStyle = '#fff'; x.font = '700 16px IBM Plex Mono, monospace'; x.textAlign = 'center'; x.fillText(`TOI ${moi} · ${lui} ORDI`, F.W / 2, F.H - 26) }
  pas() }

// ---------- le taiko : ドン (rouge, à gauche) et カッ (bleu, à droite), en rythme ----------
function taiko(n) { const F = cadre('taiko'), bpm = 78 + n * 8, beat = 60000 / bpm, nb = 40 + n * 4, dens = .55 + n * .025, rnd = (() => { let s = n * 7919; return () => (s = (s * 16807) % 2147483647) / 2147483647 })()
  const notes = []; let tps = 2200; for (let i = 0; notes.length < nb; i++) { tps += beat / (n > 8 && rnd() < .3 ? 2 : 1); if (rnd() < dens) notes.push({ t: tps, k: rnd() < .55 ? 'don' : 'ka', fait: 0 }) }
  const debut = performance.now(); let bon = 0, rate = 0, combo = 0, flash = 0, fini = false
  F.info(`NIVEAU ${n} · ${bpm} BPM`)
  const son = k => { if (k === 'don') { bip(90, .25, .2, 'sine'); bip(140, .1, .08, 'triangle') } else { bip(1400, .05, .06, 'square') } }
  F.cv.onpointerdown = e => { const k = e.clientX < F.W / 2 ? 'don' : 'ka'; son(k); const t = performance.now() - debut, nte = notes.find(o => !o.fait && Math.abs(o.t - t) < 140); if (nte) { if (nte.k === k) { nte.fait = 1; bon++; combo++; flash = 8 } else { nte.fait = -1; rate++; combo = 0 } } }
  const fin = () => { fini = true; const pc = Math.round(bon / notes.length * 100), ok = pc >= 70; if (ok) reussi('taiko', n); F.msg(`<h3>${ok ? 'NIVEAU RÉUSSI' : 'PAS ENCORE'}</h3><p>${pc} % de bonnes frappes${ok ? '' : ', il en fallait 70'}.</p>${ok && n < 15 ? '<button type="button" data-s>NIVEAU SUIVANT</button>' : ''}<button type="button" data-r>REJOUER</button><button type="button" data-q>LES BORNES</button>`, [['[data-s]', () => { F.fermer(); taiko(n + 1) }], ['[data-r]', () => { F.fermer(); taiko(n) }], ['[data-q]', () => { F.fermer(); bornes() }]]) }
  const pas = () => { if (F.fini || fini) return; requestAnimationFrame(pas); const x = F.x, t = performance.now() - debut, y = F.H * .42, cible = 70, v = .28 + n * .01
    for (const o of notes) if (!o.fait && t - o.t > 140) { o.fait = -1; rate++; combo = 0 }
    if (t > notes[notes.length - 1].t + 800) return fin()
    x.fillStyle = '#1a0a0a'; x.fillRect(0, 0, F.W, F.H); x.fillStyle = '#2a1414'; x.fillRect(0, y - 40, F.W, 80); x.strokeStyle = '#fff8'; x.lineWidth = 3; x.beginPath(); x.arc(cible, y, 30, 0, 7); x.stroke()
    if (flash > 0) { flash--; x.fillStyle = '#ffd23a55'; x.beginPath(); x.arc(cible, y, 40, 0, 7); x.fill() }
    for (const o of notes) { if (o.fait) continue; const px = cible + (o.t - t) * v; if (px > F.W + 40) continue; x.fillStyle = o.k === 'don' ? '#e8283a' : '#2a8ad8'; x.beginPath(); x.arc(px, y, 24, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 3; x.stroke() }
    x.fillStyle = '#e8283a33'; x.fillRect(0, F.H * .62, F.W / 2, F.H * .3); x.fillStyle = '#2a8ad833'; x.fillRect(F.W / 2, F.H * .62, F.W / 2, F.H * .3)
    x.fillStyle = '#fff'; x.textAlign = 'center'; x.font = '700 28px serif'; x.fillText('ドン', F.W / 4, F.H * .78); x.fillText('カッ', F.W * .75, F.H * .78)
    x.font = '700 14px IBM Plex Mono, monospace'; x.fillText(`${bon} BONNES · ${rate} RATÉES · COMBO ${combo}`, F.W / 2, F.H * .58) }
  pas() }
Object.assign(ctx, { bornes, jouerArcade: jouer })
