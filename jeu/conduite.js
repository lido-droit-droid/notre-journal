// Conduire le 4x4 : on est assis au volant, on regarde autour de soi dans la voiture,
// et on roule sur une boucle qui traverse la ville puis longe la mer.
import * as T from 'three'
import { defender } from './defender.js?v=1797619980'
import { DESTINATIONS, trace, decor, biomeA, CIEL, NOM_BIOME } from './paysages.js?v=1797619980'
import { enregistrer, scene, ctx, ALLER } from './moteur.js?v=1797619980'
import { std, bas, em, put, box, rbox, cyl, sph, grp, tex, redraw, plane, lum, rep, enseigne, rnd } from './kit.js?v=1797619980'

let TRAJET = null, TRAVAIL = false, PASSAGER = false
enregistrer('route', c => { const VOY = TRAJET ? DESTINATIONS[TRAJET] : null
  const g = scene(true); g.fog.near = 40; g.fog.far = 260
  // le tracé : la ville, un pont, la côte
  const P = [[0, 0], [120, -10], [200, -80], [210, -200], [150, -290], [40, -320], [-80, -300], [-170, -230], [-200, -120], [-150, -30], [-70, 10]].map(([x, z]) => new T.Vector3(x, 0, z))
  let N, PTS, TAN, LONG
  if (VOY) { PTS = trace(VOY); N = PTS.length; TAN = PTS.map((p, i) => (i < N - 1 ? PTS[i + 1].clone().sub(p) : p.clone().sub(PTS[i - 1])).normalize()); LONG = VOY.long }
  else { const courbe = new T.CatmullRomCurve3(P, true, 'centripetal'); N = 1600; PTS = courbe.getSpacedPoints(N); TAN = PTS.map((p, i) => PTS[(i + 1) % N].clone().sub(p).normalize()); LONG = courbe.getLength() }
  const LARG = 9
  // la route en ruban
  const pos = [], uv = [], idx = []
  for (let i = 0; i <= (VOY ? N - 1 : N); i++) { const p = PTS[i % N], t = TAN[i % N], n = new T.Vector3(-t.z, 0, t.x); for (const s of [-1, 1]) { const q = p.clone().addScaledVector(n, s * LARG / 2); pos.push(q.x, .02, q.z); uv.push(s < 0 ? 0 : 1, i * LONG / N / 8) } if (i < (VOY ? N - 1 : N)) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) } }
  const gr = new T.BufferGeometry(); gr.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gr.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); gr.setIndex(idx); gr.computeVertexNormals()
  const bitume = tex(128, 512, (x, W, H) => { x.fillStyle = '#34323a'; x.fillRect(0, 0, W, H); for (let i = 0; i < 800; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .06})`; x.fillRect(Math.random() * W, Math.random() * H, 2, 2) } x.fillStyle = '#f2f2f2'; x.fillRect(4, 0, 4, H); x.fillRect(W - 8, 0, 4, H); x.fillStyle = '#e8b923'; for (let y = 0; y < H; y += 128) x.fillRect(W / 2 - 3, y, 6, 70) }); bitume.wrapS = bitume.wrapT = T.RepeatWrapping
  g.add(new T.Mesh(gr, new T.MeshStandardMaterial({ map: bitume, roughness: .85, side: T.DoubleSide })))
  if (VOY) decor(g, PTS, TAN, VOY, LARG)
  else {
  box(g, 900, .1, 900, std('#24222a', { roughness: 1 }), 0, -.06, -150)
  const mer = put(g, new T.PlaneGeometry(600, 300), std('#1a3a5a', { roughness: .2, metalness: .3 }), -60, .0, -470); mer.rotation.x = -Math.PI / 2
  // autour : immeubles, lampadaires, arbres le long de la côte
  const geoB = new T.BoxGeometry(1, 1, 1), mB = new T.MeshStandardMaterial({ roughness: .9, vertexColors: false }), nB = 260, inst = new T.InstancedMesh(geoB, std('#8a8692', { roughness: .9 }), nB), win = new T.InstancedMesh(geoB, em('#ffd8a0', .9), nB)
  const m4 = new T.Matrix4(), q = new T.Quaternion(), col = new T.Color(); let k = 0
  for (let i = 0; i < N && k < nB; i += 12) { const p = PTS[i], t = TAN[i], n = new T.Vector3(-t.z, 0, t.x), cote = p.z < -270; for (const s of [-1, 1]) { if (cote && s < 0) continue; if (k >= nB) break; const d = LARG / 2 + 7 + rnd() * 6, h = 6 + rnd() * (p.z > -100 ? 40 : 14), w = 6 + rnd() * 6, c0 = p.clone().addScaledVector(n, s * (d + w / 2)); q.setFromAxisAngle(new T.Vector3(0, 1, 0), Math.atan2(t.x, t.z))
    m4.compose(new T.Vector3(c0.x, h / 2, c0.z), q, new T.Vector3(w, h, w)); inst.setMatrixAt(k, m4); col.setHSL(.7 + rnd() * .1, .08, .3 + rnd() * .3); inst.setColorAt(k, col)
    m4.compose(new T.Vector3(c0.x, h * .55, c0.z), q, new T.Vector3(w + .1, h * .7, w * .3)); win.setMatrixAt(k, m4); k++ } }
  inst.count = win.count = k; g.add(inst, win)
  const lamp = new T.InstancedMesh(new T.CylinderGeometry(.08, .1, 7, 6), std('#6a6670'), 200), tete = new T.InstancedMesh(new T.BoxGeometry(.5, .12, .25), em('#fff2dc', 1.4), 200); let nl = 0
  for (let i = 0; i < N && nl < 200; i += 9) { const p = PTS[i], t = TAN[i], n = new T.Vector3(-t.z, 0, t.x), s = (i / 9) % 2 ? 1 : -1, a = p.clone().addScaledVector(n, s * (LARG / 2 + 1)); m4.makeTranslation(a.x, 3.5, a.z); lamp.setMatrixAt(nl, m4); m4.makeTranslation(a.x - n.x * s * .5, 7, a.z - n.z * s * .5); tete.setMatrixAt(nl, m4); nl++ } lamp.count = tete.count = nl; g.add(lamp, tete)
  for (let i = 0; i < N; i += 50) { const p = PTS[i]; if (p.z > -270) continue; const t = TAN[i], n = new T.Vector3(-t.z, 0, t.x), a = p.clone().addScaledVector(n, -(LARG / 2 + 4)); const pin = grp(g, a.x, 0, a.z); cyl(pin, .2, .3, 4, std('#4a3428'), 0, 2, 0, 6); sph(pin, 2, std('#2a4a32'), 0, 4.6, 0).scale.set(1.4, .6, 1.4) }
  // des panneaux bleus de direction, comme sur les routes japonaises
  for (const [i, a, b] of [[60, '赤い糸駅 · GARE', '家 · MAISON'], [500, '海 · LA MER', '大槌 · ŌTSUCHI'], [1100, '東京 · TOKYO', 'PARIS · 9 712 km']]) { const p = PTS[i], t = TAN[i], n = new T.Vector3(-t.z, 0, t.x), s = grp(g, p.x, 0, p.z, Math.atan2(t.x, t.z) + Math.PI); for (const k2 of [-1, 1]) box(s, .2, 6.4, .2, std('#888', { metalness: .6 }), k2 * (LARG / 2 + .5), 3.2, 0); box(s, LARG + 1, .2, .2, std('#888'), 0, 6.3, 0); plane(s, 6, 1.6, tex(512, 140, (x, W, H) => { x.fillStyle = '#1a4a9a'; x.fillRect(0, 0, W, H); x.strokeStyle = '#fff'; x.lineWidth = 4; x.strokeRect(6, 6, W - 12, H - 12); x.fillStyle = '#fff'; x.font = '800 40px sans-serif'; x.fillText('← ' + a, 22, 60); x.fillText(b + ' →', 22, 118) }), 0, 5.3, -.12, Math.PI) }
  }
  // d'autres voitures qui roulent
  const autos = []; for (let i = 0; i < 7; i++) { const v = grp(g); rbox(v, 1.8, .8, 4, .1, std(['#f2efe8', '#1c1b22', '#c8261e', '#2a6ad6', '#e8b923', '#8a8a92', '#3a5a3a'][i], { roughness: .4, metalness: .3 }), 0, .7, 0); rbox(v, 1.6, .6, 2, .1, std('#1a2a3a', { roughness: .1 }), 0, 1.3, .2); for (const x of [-.6, .6]) { sph(v, .1, em('#ff2a2a', 2), x, .8, 2); sph(v, .1, em('#fff6d0', 2), x, .8, -2) } v.userData = { s: i / 7 * N, v: 6 + i % 3 * 2, cote: i % 2 ? 1 : -1 }; autos.push(v) }

  // ---------- le 4x4, vu de l'intérieur ----------
  const auto = grp(g), cab = grp(auto)
  const tissu = std('#3a3632', { roughness: 1 }), plast = std('#1c1b1e', { roughness: .7 }), carros = std('#c8b898', { roughness: .45, metalness: .3 })
  box(cab, 1.9, .05, 3.6, std('#2a2826'), 0, .35, .4); box(cab, 1.95, .5, .9, plast, 0, .95, -1.05)
  for (const x of [-.45, .45]) { rbox(cab, .55, .18, .55, .05, tissu, x, .55, .2); const d = rbox(cab, .55, .8, .14, .05, tissu, x, .95, .52); d.rotation.x = -.18; rbox(cab, .3, .2, .12, .04, tissu, x, 1.45, .6) }
  rbox(cab, 1.6, .2, .6, .05, tissu, 0, .55, 1.4); rbox(cab, 1.6, .7, .14, .05, tissu, 0, .95, 1.75)
  box(cab, .2, .3, .6, plast, 0, .6, -.2)
  for (const s of [-1, 1]) { box(cab, .06, .5, 3.4, carros, s * .98, .7, .4); box(cab, .04, .35, 1.2, plast, s * .95, .9, .1) }
  box(cab, 1.9, .06, 3.4, std('#d8d0c0', { roughness: 1 }), 0, 1.75, .45)
  for (const [x, z] of [[-.95, -1.45], [.95, -1.45], [-.95, .9], [.95, .9]]) box(cab, .08, 1.0, .08, carros, x, 1.25, z)
  const pb = new T.Mesh(new T.PlaneGeometry(1.86, .95), std('#a8c8e8', { transparent: true, opacity: .08, roughness: 0 })); pb.position.set(0, 1.25, -1.5); pb.rotation.x = -.25; cab.add(pb)
  box(cab, 1.95, .8, .05, carros, 0, 1.0, 2.25)
  // le capot qu'on voit devant
  box(auto, 1.9, .1, 1.6, carros, 0, 1.0, -2.3); box(auto, .3, .03, 1.5, std('#b0a080'), 0, 1.06, -2.3)
  // le volant
  const vol = grp(cab, -.45, 1.12, -.68); vol.rotation.x = -1.1; put(vol, new T.TorusGeometry(.19, .025, 8, 32), plast); for (let i = 0; i < 3; i++) { const b = box(vol, .02, .17, .02, plast, 0, 0, 0); b.rotation.z = i * 2.09; b.position.set(Math.sin(i * 2.09) * .085, Math.cos(i * 2.09) * .085, 0) } cyl(vol, .05, .05, .04, std('#2a2a2a'), 0, 0, 0, 12).rotation.x = Math.PI / 2
  // le tableau de bord : compteur, GPS, radio et son autocollant
  const comp = tex(256, 128, () => { }), cg = comp._c.getContext('2d'); plane(cab, .36, .18, comp, -.45, 1.2, -1.0, 0, true).rotation.x = -.3
  const gps = tex(256, 192, () => { }), gg = gps._c.getContext('2d'); plane(cab, .32, .24, gps, .1, 1.18, -1.0, 0, true).rotation.x = -.3
  const rad = plane(cab, .22, .07, tex(256, 80, (x, W, H) => { x.fillStyle = '#0a1a0a'; x.fillRect(0, 0, W, H); x.fillStyle = '#7dff9a'; x.font = '700 40px monospace'; x.fillText('FM ---.-', 16, 56) }), .1, .98, -.96, 0, true); rad.rotation.x = -.15
  plane(cab, .14, .05, tex(256, 90, (x, W, H) => { x.fillStyle = '#e8283a'; x.fillRect(0, 0, W, H); x.fillStyle = '#fff'; x.font = '900 34px sans-serif'; x.fillText('J-WAVE 81.3', 14, 58) }), .5, 1.13, -.86, 0, true).rotation.x = -.6
  const ret = rbox(cab, .3, .08, .02, .02, plast, 0, 1.62, -1.35); const mir = plane(cab, .26, .06, tex(64, 16, (x, W, H) => { x.fillStyle = '#556'; x.fillRect(0, 0, W, H) }), 0, 1.62, -1.338, 0)
  const porteBonheur = grp(cab, 0, 1.5, -1.33); box(porteBonheur, .005, .12, .005, std('#e8283a'), 0, 0, 0); box(porteBonheur, .06, .08, .015, std('#e8283a'), 0, -.09, 0)
  lum(cab, '#ffd8a0', .4, 2, 0, 1.6, .3)
  // l'autre, assis à la place du passager
  const pass = c.pnjAutre(cab, .45, .5, Math.PI); pass.position.y = .12; const asseoir = () => { const a = pass.children[0]; if (!a || !a.userData.jambes) return; a.userData.jambes.forEach(j => j.rotation.x = -Math.PI / 2.2); a.userData.bras.forEach(b => b.rotation.x = -.6) }; asseoir()
  const phares = new T.SpotLight('#fff6d0', 40, 60, .5, .5); phares.position.set(0, 1, -2.6); phares.target.position.set(0, 0, -20); auto.add(phares, phares.target)

  // le vrai 4x4 du site remplace la maquette dès qu'il est chargé
  const TETE = new T.Vector3(-.45, 1.42, .4); let dehors = false
  defender().then(d => { auto.children.forEach(ch => { if (ch !== cab && !ch.isLight && ch !== phares.target) ch.visible = false }); cab.children.forEach(ch => { ch.visible = ch === pass }); auto.add(d)
    const sc = d.userData.sieges.conducteur, sp = d.userData.sieges.passager; if (PASSAGER) { TETE.copy(sp); pass.position.set(sc.x, sc.y - 1.3, sc.z + .1) } else { TETE.copy(sc); pass.position.set(sp.x, sp.y - 1.3, sp.z + .1) } }).catch(() => { })
  // ---------- la conduite ----------
  let iS = 0, lat = -LARG / 4, v = 0, cap = 0, yaw = 0, pitch = -.05, regarde = 0
  const P0 = PTS[0]; auto.position.copy(P0); cap = Math.atan2(-TAN[0].x, -TAN[0].z)
  const cam = c.cam
  let tire = null; const cv = c.R.domElement
  // conduire au doigt : la moitié gauche de l'écran est le volant (glisser à gauche ou à droite), la droite sert à regarder
  let gaz = 0, frein = 0, volX = 0, pilote = false, tient = null
  const pd = e => { if (!(c.L && c.L.id === 'route') || e.target.closest('button')) return; if (e.clientX < innerWidth / 2) { tient = { id: e.pointerId, x: e.clientX }; pilote = false; majP(); return } tire = { x: e.clientX, y: e.clientY, yaw, pitch } }
  addEventListener('pointermove', e => { if (tient && e.pointerId === tient.id) volX = Math.max(-1, Math.min(1, (e.clientX - tient.x) / 80)) })
  addEventListener('pointerup', e => { if (tient && e.pointerId === tient.id) { tient = null; volX = 0 } })
  const pm = e => { if (!tire) return; yaw = Math.max(-2.6, Math.min(2.6, tire.yaw - (e.clientX - tire.x) * .006)); pitch = Math.max(-.7, Math.min(.5, tire.pitch - (e.clientY - tire.y) * .006)); regarde = 2.5 }, pu = () => tire = null
  cv.addEventListener('pointerdown', pd); addEventListener('pointermove', pm); addEventListener('pointerup', pu)
  // les boutons du conducteur
  document.getElementById('volant')?.remove(); document.getElementById('carteRoute')?.remove(); document.body.classList.toggle('passager', PASSAGER)
  const D = document.createElement('div'); D.id = 'volant'; D.innerHTML = `<div class="pedales"><button type="button" class="ped" data-p="frein">FREIN</button><button type="button" class="ped gaz" data-p="gaz">GAZ</button></div><button type="button" data-k="auto">PILOTE AUTO</button><button type="button" data-k="klaxon">KLAXON</button><button type="button" data-k="radio">♪ RADIO</button><button type="button" data-k="parler">話 PARLER</button><button type="button" data-k="vue">VUE</button><button type="button" data-k="sortir">SORTIR</button>`; document.body.appendChild(D)
  D.onclick = e => { const k = e.target.dataset && e.target.dataset.k; if (!k) return; c.sfx.clic(); if (k === 'klaxon') { c.bip(392, 0, .35, .12, 'square'); c.bip(494, 0, .35, .1, 'square') } if (k === 'radio') radio(); if (k === 'parler') c.nous && c.nous(); if (k === 'vue') dehors = !dehors; if (k === 'auto') { pilote = !pilote; majP() } if (k === 'sortir') { moteur(false); if (!PASSAGER) publier(true); TRAVAIL = false; PASSAGER = false; c.aller('garage', 'auto', ['車庫', 'LE GARAGE']) } }
  c.sautRoute = f => { iS = Math.max(0, Math.min(N - 1, Math.floor(f * (N - 1)))); auto.position.copy(PTS[iS]); cap = Math.atan2(-TAN[iS].x, -TAN[iS].z) }
  c.etatRoute = () => { const p0 = PTS[iS], n0 = new T.Vector3(-TAN[iS].z, 0, TAN[iS].x); return { v: +v.toFixed(1), iS, off: +auto.position.clone().sub(p0).dot(n0).toFixed(2), lat } }
  const majP = () => { const b = D.querySelector('[data-k=auto]'); b.textContent = pilote ? 'PILOTE AUTO · ON' : 'PILOTE AUTO'; b.classList.toggle('actif', pilote) }
  D.querySelectorAll('.ped').forEach(b => { const on = e => { e.preventDefault(); if (b.dataset.p === 'gaz') gaz = 1; else { frein = 1; pilote = false; majP() } b.classList.add('appuye') }, off = () => { if (b.dataset.p === 'gaz') gaz = 0; else frein = 0; b.classList.remove('appuye') }
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('pointerleave', off) })
  ALLER.push(L => { D.classList.toggle('on', L.id === 'route'); CR.classList.toggle('on', L.id === 'route'); document.body.classList.toggle('au-volant', L.id === 'route') })
  const CR = document.createElement('div'); CR.id = 'carteRoute'; CR.innerHTML = '<canvas width="264" height="264"></canvas><b></b><small></small>'; document.body.appendChild(CR); const crg = CR.querySelector('canvas').getContext('2d')
  let bx0 = 1e9, bx1 = -1e9, bz0 = 1e9, bz1 = -1e9; for (const p of PTS) { bx0 = Math.min(bx0, p.x); bx1 = Math.max(bx1, p.x); bz0 = Math.min(bz0, p.z); bz1 = Math.max(bz1, p.z) }
  const ech = 236 / Math.max(bx1 - bx0, bz1 - bz0, 1), px = p => [14 + (p.x - bx0) * ech + (236 - (bx1 - bx0) * ech) / 2, 14 + (p.z - bz0) * ech + (236 - (bz1 - bz0) * ech) / 2]
  let livrees = 0, distLiv = 0
  function dessineCarte() { const x = crg; x.clearRect(0, 0, 264, 264); x.fillStyle = 'rgba(10,12,24,.82)'; x.fillRect(0, 0, 264, 264); x.lineCap = 'round'; x.lineJoin = 'round'
    const pas = Math.max(1, Math.floor(N / 220)); for (let i = 0; i < N - pas; i += pas) { const f = i / (N - 1); x.strokeStyle = VOY ? { ville: '#9aa0b8', autoroute: '#e8e4dc', campagne: '#8fc85a', montagne: '#4aa85a', mer: '#4ab0f0', kyoto: '#ff5a46' }[biomeA(VOY, f)] : '#7ab0e8'; x.lineWidth = 6; x.beginPath(); x.moveTo(...px(PTS[i])); x.lineTo(...px(PTS[Math.min(N - 1, i + pas)])); x.stroke() }
    if (VOY) { const [ax, ay] = px(PTS[N - 1]); x.fillStyle = '#fff'; x.beginPath(); x.arc(ax, ay, 9, 0, 7); x.fill(); x.fillStyle = '#e8283a'; x.font = '700 22px sans-serif'; x.textAlign = 'center'; x.fillText(VOY.kj[0], ax, ay + 8) }
    const [cx, cy] = px(auto.position); x.save(); x.translate(cx, cy); x.rotate(-cap); x.fillStyle = '#ff2a3a'; x.beginPath(); x.moveTo(0, -11); x.lineTo(8, 8); x.lineTo(-8, 8); x.closePath(); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 2; x.stroke(); x.restore()
    const f = iS / (N - 1); CR.querySelector('b').textContent = VOY ? VOY.kj + ' · ' + VOY.nom : TRAVAIL ? '配達 · LES LIVRAISONS' : '東京 · LA BOUCLE'
    CR.querySelector('small').textContent = VOY ? NOM_BIOME[biomeA(VOY, f)] + ' · ENCORE ' + Math.max(0, Math.round(VOY.km * (1 - f))) + ' KM' : TRAVAIL ? livrees + ' livrée' + (livrees > 1 ? 's' : '') + ' · la suivante dans ' + Math.max(0, Math.round(500 - distLiv)) + ' m' : 'la ville, le pont, la côte' }
  function radio() { c.panneau('ラジオ · LA RADIO DU 4x4', [['r', '']], async (k, C) => { const S = (await c.nosSons()) || [], joue = c.sonActuel && c.sonActuel() && !c.sonActuel().paused
    C.innerHTML = `<div id="radioW"><p class="aide">Notre musique, pendant qu’on roule.</p><button type="button" class="gros" data-a="tout">${joue ? 'UN AUTRE MORCEAU' : 'ALLUMER LA RADIO'}</button>${joue ? '<button type="button" class="gros sec" data-a="stop">ÉTEINDRE</button>' : ''}<button type="button" class="gros sec" data-a="ici">CHOISIR LA MUSIQUE DE LA ROUTE</button><div class="pochettes">${S.map((t, i) => `<button type="button" data-i="${i}"><span style="background-image:url('${String(t.art || '').replace(/'/g, '%27')}')"></span><b>${(t.title || '').replace(/</g, '&lt;')}</b><small>${(t.artist || '').replace(/</g, '&lt;')}</small></button>`).join('')}</div><button type="button" class="gros sec" data-a="cadran">LE CADRAN ラジオ</button></div>`
    C.querySelector('#radioW').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.i) { c.fermerPanneau(); c.jouerListe(S, +b.dataset.i); return } const a = b.dataset.a; if (a === 'tout') { c.fermerPanneau(); const l = S.slice().sort(() => Math.random() - .5); c.jouerListe(l, 0) } if (a === 'stop') { c.stopMusique(); c.fermerPanneau() } if (a === 'ici') c.musiqueIci && c.musiqueIci(C) ; if (a === 'cadran') { c.fermerPanneau(); c.mystere('radio') } } }) }
  let tPub = 0, cible = null
  const publier = async (fin) => { const db = await c.base(); if (!db) return; const p0 = PTS[iS], n0 = new T.Vector3(-TAN[iS].z, 0, TAN[iS].x); db.collection('reglages').doc('jeu-route-' + c.WHO).set(fin ? { at: 0 } : { trajet: TRAJET || '', travail: TRAVAIL, f: iS / (N - 1), off: +auto.position.clone().sub(p0).dot(n0).toFixed(2), v: +v.toFixed(1), at: Date.now() }).catch(() => { }) }
  if (PASSAGER) (c.basePrete || c.base)().then(db => db && db.collection('reglages').onSnapshot(sn => { const d = sn.docs.find(x => x.id === 'jeu-route-' + (c.WHO === 'lina' ? 'evan' : 'lina')); cible = d ? d.data() : null }, () => { }))
  let seul = 0
  function suivre(dt, t) { if (!cible || !cible.at || Date.now() - cible.at > 15000) { if (!seul) seul = performance.now(); if (seul > 0 && performance.now() - seul > 5000) { seul = -1; c.banniere('車 · LE 4x4', 'Le conducteur est sorti de la voiture.'); setTimeout(() => { PASSAGER = false; c.aller('garage', 'auto', ['車庫', 'LE GARAGE']) }, 1500) } return }
    if (seul > 0) seul = 0; const vise = Math.round(cible.f * (N - 1)); let d = vise - iS; if (!VOY && Math.abs(d) > N / 2) d -= Math.sign(d) * N; const pas = Math.max(-80, Math.min(80, d)) * Math.min(1, dt * 1.2); iS = Math.round((iS + pas + N) % N)
    const p = PTS[iS], tg = TAN[iS], n = new T.Vector3(-tg.z, 0, tg.x); auto.position.copy(p).addScaledVector(n, cible.off || 0); cap = Math.atan2(-tg.x, -tg.z); v = cible.v || 0; auto.rotation.y = cap; auto.position.y = Math.sin(t * 14) * .006 * Math.min(1, Math.abs(v) / 5)
    if (osc) { osc.frequency.value = 38 + Math.abs(v) * 4.5 } if (regarde > 0 && !tire) regarde -= dt; if (regarde <= 0 && !tire) { yaw *= 1 - Math.min(1, dt * 2); pitch += (-.05 - pitch) * Math.min(1, dt * 2) }
    if (dehors) { const o = new T.Vector3(0, 2.6, 7.5).applyEuler(new T.Euler(0, cap + yaw, 0)).add(auto.position); cam.position.lerp(o, Math.min(1, dt * 5)); cam.rotation.order = 'YXZ'; cam.rotation.set(-.2 + pitch * .5, cap + yaw, 0) } else { const tete = TETE.clone().applyEuler(new T.Euler(0, cap, 0)).add(auto.position); cam.position.copy(tete); cam.rotation.order = 'YXZ'; cam.rotation.set(pitch, cap + yaw, 0) }
    if (VOY && !arrive && iS >= N - 25) arriver()
    tTab += dt; if (tTab > .15) { tTab = 0; dessineTableau(t); dessineCarte() } }
  let arrive = false
  function arriver() { arrive = true; pilote = false; majP(); c.banniere(VOY.kj + ' · ON EST ARRIVÉS', VOY.nom, 'quete'); c.action('weekend-' + TRAJET); setTimeout(() => c.weekend && c.weekend(TRAJET), 1800) }
  let osc = null, og = null
  function moteur(on) { const A = c.ac && c.ac(); if (!A) return; if (on && !osc) { osc = A.createOscillator(); og = A.createGain(); osc.type = 'sawtooth'; osc.frequency.value = 40; og.gain.value = .025; const f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 400; osc.connect(f).connect(og).connect(c.master()); osc.start() } if (!on && osc) { try { osc.stop() } catch (e) { } osc = null } }
  function dessineTableau(t) { cg.fillStyle = '#0a0a0c'; cg.fillRect(0, 0, 256, 128); cg.strokeStyle = '#fff3'; cg.lineWidth = 6; cg.beginPath(); cg.arc(128, 110, 86, Math.PI, 0); cg.stroke(); const kmh = Math.abs(v) * 3.6, a = Math.PI + Math.min(1, kmh / 120) * Math.PI; cg.strokeStyle = '#ff5a3a'; cg.lineWidth = 4; cg.beginPath(); cg.moveTo(128, 110); cg.lineTo(128 + Math.cos(a) * 78, 110 + Math.sin(a) * 78); cg.stroke(); cg.fillStyle = '#fff'; cg.font = '700 28px monospace'; cg.textAlign = 'center'; cg.fillText(Math.round(kmh) + ' km/h', 128, 80); comp.needsUpdate = true
    gg.fillStyle = '#0a1420'; gg.fillRect(0, 0, 256, 192); gg.strokeStyle = '#4a8ac8'; gg.lineWidth = 5; gg.beginPath(); PTS.forEach((p, i) => { if (i % 20) return; const x = 128 + p.x * .5, y = 150 + p.z * .45; i ? gg.lineTo(x, y) : gg.moveTo(x, y) }); gg.closePath(); gg.stroke(); gg.fillStyle = '#ff2a3a'; gg.beginPath(); gg.arc(128 + auto.position.x * .5, 150 + auto.position.z * .45, 7, 0, 7); gg.fill(); gg.fillStyle = '#fff'; gg.font = '700 16px monospace'; gg.fillText('GPS · ' + (auto.position.z < -270 ? 'LA CÔTE' : 'LA VILLE'), 8, 20); gps.needsUpdate = true }
  let tTab = 0
  const l = { nom: ['車 · 4x4', 'AU VOLANT', '#00a86b', 'V'], scene: g, fixe: true, conduite: true, ambiance: 'rue', camFixe: { pos: [0, 1.4, 0], look: [0, 1.3, -5] },
    entrer() { cam.fov = innerWidth < innerHeight ? 80 : 62; cam.updateProjectionMatrix(); moteur(true); D.classList.add('on'); asseoir(); if (!c.E().vu.route) { c.E().vu.route = 1; c.sauver(); c.dire(['Le rond pour conduire, vers le haut pour avancer. Fais glisser ton doigt sur l’écran pour regarder autour de toi dans la voiture.', 'La route fait le tour de la ville et longe la mer. Je suis la passagère, je mets la musique.']) } },
    sortir() { moteur(false); D.classList.remove('on'); cam.fov = innerWidth < innerHeight ? 62 : 48; cam.updateProjectionMatrix() },
    update(dt, t) { if (PASSAGER) return suivre(dt, t); const ent = c.entree(); let acc = ent.bloque ? 0 : Math.max(-1, Math.min(1, -ent.y + gaz - frein)), vir = ent.bloque ? 0 : Math.max(-1, Math.min(1, ent.x + volX))
      if (pilote && !ent.bloque) { const j = (iS + 8) % N, tg = TAN[j], voulu = Math.atan2(-tg.x, -tg.z); let e = cap - voulu; while (e > Math.PI) e -= 2 * Math.PI; while (e < -Math.PI) e += 2 * Math.PI
        const p0 = PTS[iS], n0 = new T.Vector3(-TAN[iS].z, 0, TAN[iS].x), off = auto.position.clone().sub(p0).dot(n0); vir = Math.max(-1, Math.min(1, e * 2.2 - (off - lat) * .25 * Math.sign(Math.cos(cap - voulu)))); if (!frein) acc = v < 13 ? .6 : 0 }
      v += (acc > .1 ? acc * 9 : acc < -.1 ? acc * 14 : -Math.sign(v) * 3) * dt; if (Math.abs(v) < .2 && Math.abs(acc) < .1) v = 0; v = Math.max(-6, Math.min(26, v))
      cap -= vir * dt * Math.min(1, Math.abs(v) / 4) * 1.3 * Math.sign(v || 1)
      const dx = -Math.sin(cap) * v * dt, dz = -Math.cos(cap) * v * dt; auto.position.x += dx; auto.position.z += dz
      // rester sur la route
      let best = 1e9, bi = iS; for (let k2 = -40; k2 <= 40; k2++) { const j = (iS + k2 + N) % N, d = PTS[j].distanceToSquared(auto.position); if (d < best) { best = d; bi = j } } iS = bi
      const p = PTS[iS], tg = TAN[iS], n = new T.Vector3(-tg.z, 0, tg.x), off = auto.position.clone().sub(p).dot(n), lim = LARG / 2 - 1.1
      if (Math.abs(off) > lim) { auto.position.addScaledVector(n, (Math.sign(off) * lim - off)); v *= .96; if (Math.abs(v) > 6 && Math.random() < .1) c.bip(90, 0, .1, .06, 'square') }
      auto.rotation.y = cap; auto.position.y = Math.sin(t * 14) * .006 * Math.min(1, Math.abs(v) / 5)
      vol.rotation.z = vir * 1.2
      if (osc) { osc.frequency.value = 38 + Math.abs(v) * 4.5; og.gain.value = .02 + Math.abs(acc) * .02 }
      if (regarde > 0 && !tire) regarde -= dt; if (regarde <= 0 && !tire) { yaw *= 1 - Math.min(1, dt * 2); pitch += (-.05 - pitch) * Math.min(1, dt * 2) }
      if (dehors) { const o = new T.Vector3(0, 2.6, 7.5).applyEuler(new T.Euler(0, cap + yaw, 0)).add(auto.position); cam.position.lerp(o, Math.min(1, dt * 5)); cam.rotation.order = 'YXZ'; cam.rotation.set(-.2 + pitch * .5, cap + yaw, 0) } else { const tete = TETE.clone().applyEuler(new T.Euler(0, cap, 0)).add(auto.position); cam.position.copy(tete); cam.rotation.order = 'YXZ'; cam.rotation.set(pitch, cap + yaw, 0) }
      for (const a of autos) { const u = a.userData; u.s = (u.s + u.v * dt * N / LONG) % N; const i0 = Math.floor(u.s), pp = PTS[i0], tt = TAN[i0]; a.position.set(pp.x - tt.z * u.cote * LARG / 4, 0, pp.z + tt.x * u.cote * LARG / 4); a.rotation.y = Math.atan2(tt.x, tt.z) + (u.cote > 0 ? Math.PI : 0); if (u.cote > 0) u.s = (u.s - 2 * u.v * dt * N / LONG + N) % N }
      tTab += dt; if (tTab > .15) { tTab = 0; dessineTableau(t); dessineCarte() }
      tPub += dt; if (tPub > 2) { tPub = 0; publier() }
      if (VOY) { const b = biomeA(VOY, iS / (N - 1)); if (g.fog) g.fog.color.lerp(new T.Color(CIEL[b]), Math.min(1, dt * .5)); if (!arrive && iS >= N - 25) arriver(); if (iS >= N - 6 && v > 0) v *= .9 }
      else if (TRAVAIL && Math.abs(v) > 2) { distLiv += Math.abs(v) * dt; if (distLiv >= 500) { distLiv = 0; const E = c.E(), j = 'liv-' + new Date().toISOString().slice(0, 10); E.cpt[j] = (E.cpt[j] || 0) + 1; livrees++; if (E.cpt[j] <= 20) { c.gagner(3); c.banniere('配達 · LIVRAISON FAITE', '+¥15 · ' + E.cpt[j] + ' aujourd’hui', 'quete') } else c.banniere('配達 · LIVRAISON', 'Vingt pour aujourd’hui, le konbini ne paie plus. Reviens demain.') } }
      if (Math.abs(v) > 3) { c.E().cpt.km = (c.E().cpt.km || 0) + Math.abs(v) * dt / 1000 } } }
  return l
})
export function lancer(id, travail, passager) { TRAJET = id || null; TRAVAIL = !!travail; PASSAGER = !!passager; ctx.oublier('route'); const d = id && DESTINATIONS[id]; ctx.aller('route', 'debut', d ? [d.kj, (passager ? 'À DEUX, ' : '') + 'EN ROUTE POUR ' + d.nom] : ['車 · 4x4', passager ? 'À CÔTÉ DE TOI' : travail ? 'LES LIVRAISONS' : 'EN ROUTE']) }
export const trajetEnCours = () => TRAJET
Object.assign(ctx, { lancer4x4: lancer, trajetEnCours })
