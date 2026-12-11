// La salle d'arcade (ゲームセンター), au fond de la ruelle du kissa. Fermée par trois énigmes : les trois jetons perdus, le triangle, le meilleur score.
// Dedans : les bornes, la machine à pinces, et le vrai billard.
import * as T from 'three'
import { enregistrer, scene, ctx, ALLER } from './moteur.js?v=1796999947'
import { std, bas, put, box, cyl, sph, grp, tex, plane, lum } from './kit.js?v=1796999947'
import { billard } from './billard.js?v=1796999947'

const JETONS = { ruelle: [-1.8, -12.8], disquaire: [-3.8, 3.0], konbini: [-4.0, 3.0] }
const arc = () => { const E = ctx.E(); return E.arc = E.arc || { j: {} } }
const ouverte = () => ctx.WHO === 'lina' || (Object.keys(arc().j).length >= 3 && arc().rack && arc().score)
const garde = () => ctx.action('arcade-indice')

// ---------- les jetons, cachés dans la ville ----------
function jetonMesh() { const g = new T.Group(); const c = put(g, new T.CylinderGeometry(.07, .07, .015, 28), std('#d8b040', { metalness: .85, roughness: .25 }), 0, 0, 0); c.rotation.x = Math.PI / 2; const t = plane(g, .09, .09, tex(64, 64, (x, w, h) => { x.fillStyle = '#b8901c'; x.beginPath(); x.arc(32, 32, 30, 0, 7); x.fill(); x.fillStyle = '#5a3a0a'; x.font = 'bold 30px sans-serif'; x.textAlign = 'center'; x.fillText('G', 32, 43) }), 0, 0, .009); return g }
const poses = {}
ALLER.push(L => { const pj = JETONS[L.id]; if (!pj || poses[L.id] === L.scene) return; poses[L.id] = L.scene; const m = jetonMesh(); m.position.set(pj[0], .35, pj[1]); L.scene.add(m); m.visible = ctx.WHO !== 'lina' && !arc().j[L.id]
  const tourne = () => { if (!m.parent) return; m.rotation.y += .03; m.position.y = .35 + Math.sin(performance.now() / 500) * .05; requestAnimationFrame(tourne) }; tourne()
  L.choses = L.choses || []; L.choses.push({ x: pj[0], z: pj[1], r: .9, lab: 'UN JETON', si: () => ctx.WHO !== 'lina' && !arc().j[L.id], act: () => { arc().j[L.id] = Date.now(); m.visible = false; garde(); ctx.sfx.clic(); const n = Object.keys(arc().j).length; ctx.banniere('ゲーム · UN JETON', n + ' / 3', 'objet'); ctx.dire([n < 3 ? 'Un vieux jeton de salle d’arcade, avec un G dessus. Il en manque ' + (3 - n) + '.' : 'Le troisième jeton. La porte au fond de la ruelle en avait besoin.']) } })
  if (L.id === 'ruelle') { const d = grp(L.scene, 2.44, 0, -10.2, -Math.PI / 2); box(d, 1.3, 2.3, .06, std('#3a3a42', { metalness: .6, roughness: .5 }), 0, 1.15, 0); for (let i = 0; i < 14; i++) box(d, 1.3, .015, .07, std('#26262c'), 0, .1 + i * .16, 0); const t = tex(512, 110, (x, w, h) => { x.font = 'bold 64px sans-serif'; x.textAlign = 'center'; x.shadowColor = '#ff3a7a'; x.shadowBlur = 24; x.fillStyle = '#ffd0e0'; x.fillText('ゲームセンター', w / 2, 78) }); const n = new T.Mesh(new T.PlaneGeometry(1.6, .34), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); n.position.set(0, 2.6, .05); d.add(n); lum(d, '#ff3a7a', 1.2, 4, 0, 2.4, .6) }
  if (L.id === 'ruelle') L.choses.push({ x: 1.9, z: -10.2, r: 1.1, lab: 'LA SALLE D’ARCADE', act: porte }) })

// ---------- la porte et ses trois énigmes ----------
function porte() { if (ouverte()) { ctx.sfx.porte(); return ctx.aller('arcade', 'porte', ['ゲーム', 'LA SALLE D’ARCADE']) }
  ctx.panneau('ゲームセンター · LA PORTE', [], (k, C) => { const a = arc(), nj = Object.keys(a.j).length
    C.innerHTML = `<p class="aide">Un rideau de fer, un néon ゲームセンター qui grésille. À côté, un boîtier avec trois serrures.</p>
      <div class="lv-sec"><b>${nj >= 3 ? '✓ ' : ''}LES TROIS JETONS · ${nj} / 3</b><small>Trois jetons de la salle sont perdus dans le quartier. Un près d’ici, un chez quelqu’un qui vend des disques, un là où on achète à manger la nuit.</small></div>
      <div class="lv-sec"><b>${a.rack ? '✓ ' : ''}LE TRIANGLE</b><small>Remets les billes dans le triangle comme pour une vraie partie de billard américain.</small>${a.rack ? '' : '<button type="button" class="gros" data-r>RANGER LE TRIANGLE</button>'}</div>
      <div class="lv-sec"><b>${a.score ? '✓ ' : ''}LE MEILLEUR SCORE</b><small>Sur le boîtier, écrit au feutre : « Le score parfait. Pas au billard, chez son cousin anglais. »</small>${a.score ? '' : '<div class="lv-ligne">CODE <input type="number" id="arS"></div><button type="button" class="gros sec" data-s>ESSAYER</button><small id="arM"></small>'}</div>`
    const r = C.querySelector('[data-r]'); if (r) r.onclick = () => triangle(C)
    const s = C.querySelector('[data-s]'); if (s) s.onclick = () => { if (C.querySelector('#arS').value.trim() === '147') { a.score = Date.now(); garde(); ctx.sfx.clic(); fin(C) } else C.querySelector('#arM').textContent = 'Le boîtier fait bip. Pas ça.' }
  }) }
function fin(C) { if (ouverte()) { ctx.fermerPanneau(); ctx.banniere('ゲームセンター', 'La salle d’arcade est ouverte', 'quete'); ctx.gagner && ctx.gagner(30); setTimeout(() => { ctx.sfx.porte(); ctx.aller('arcade', 'porte', ['ゲーム', 'LA SALLE D’ARCADE']) }, 1500) } else porte() }
// le triangle : 15 places, la noire au centre, une pleine et une rayée dans les deux coins du fond
function triangle(C) { const a = arc(); let places = Array(15).fill(0), choisi = null; const billes = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]
  const COUL = ['', '#f2c21a', '#1f4fb8', '#d8261e', '#5a2a8a', '#f0751e', '#1f7a3a', '#7a1e1e', '#111', '#f2c21a', '#1f4fb8', '#d8261e', '#5a2a8a', '#f0751e', '#1f7a3a', '#7a1e1e']
  const bille = n => `<span style="display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;background:${n > 8 ? `linear-gradient(#f6f2e6 22%,${COUL[n]} 22%,${COUL[n]} 78%,#f6f2e6 78%)` : COUL[n]};color:${n === 8 ? '#fff' : '#111'};font:700 12px sans-serif;box-shadow:inset -3px -4px 6px #0006"><span style="background:#f6f2e6;color:#111;border-radius:50%;width:16px;height:16px;display:inline-flex;align-items:center;justify-content:center;font-size:9px">${n}</span></span>`
  const dessin = () => { const reste = billes.filter(n => !places.includes(n)); let h = '<p class="aide">Touche une bille, puis une place du triangle. Le haut du triangle est la pointe, celle qui regarde la blanche.</p><div style="display:flex;flex-direction:column;align-items:center;gap:4px;margin:10px 0">'; let i = 0
    for (let r = 0; r < 5; r++) { h += '<div style="display:flex;gap:4px">'; for (let k = 0; k <= r; k++, i++) h += `<button type="button" data-p="${i}" style="width:38px;height:38px;border-radius:50%;border:1.5px dashed #ffffff40;background:transparent;padding:0">${places[i] ? bille(places[i]) : ''}</button>`; h += '</div>' }
    h += `</div><div class="choix" style="justify-content:center">${reste.map(n => `<button type="button" data-b="${n}" style="background:none;border:0;padding:2px;${choisi === n ? 'outline:2px solid #fff;border-radius:50%' : ''}">${bille(n)}</button>`).join('')}</div><button type="button" class="gros" data-v ${reste.length ? 'disabled' : ''}>C’EST RANGÉ</button><button type="button" class="gros sec" data-z>TOUT ENLEVER</button><p class="aide" id="trM"></p>`
    C.innerHTML = h
    C.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { choisi = +b.dataset.b; ctx.sfx.clic(); dessin() })
    C.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const i2 = +b.dataset.p; if (places[i2]) { places[i2] = 0 } else if (choisi) { places[i2] = choisi; choisi = null } ctx.sfx.clic(); dessin() })
    C.querySelector('[data-z]').onclick = () => { places = Array(15).fill(0); dessin() }
    C.querySelector('[data-v]').onclick = () => { const c1 = places[10], c2 = places[14], ok = places[4] === 8 && c1 && c2 && (c1 < 8) !== (c2 < 8)
      if (ok) { a.rack = Date.now(); garde(); ctx.sfx.clic(); fin(C) } else C.querySelector('#trM').textContent = places[4] !== 8 ? 'La noire n’est pas à sa place.' : 'Regarde les deux coins du fond.' } }
  dessin() }

// ---------- la salle ----------
const BORNES = [['STAR RUNNER', '#3ad8ff', '#1a0a3a'], ['NEKO PUNCH', '#ff4a8a', '#2a0a1a'], ['TOKYO DRIFT 2', '#ffd23a', '#1a1a0a'], ['GHOST CHASE', '#7aff6a', '#0a1a0a'], ['BLOCK RAIN', '#ff8a2a', '#1a0a0a'], ['SPACE LANE', '#b47aff', '#120a2a']]
function ecranBorne(nom, c, f) { return tex(256, 200, (x, w, h) => { x.fillStyle = f; x.fillRect(0, 0, w, h); for (let i = 0; i < 40; i++) { x.fillStyle = c + '55'; x.fillRect(Math.random() * w, Math.random() * h, 6, 6) } x.fillStyle = c; x.font = 'bold 28px monospace'; x.textAlign = 'center'; x.fillText(nom, w / 2, 70); x.font = 'bold 16px monospace'; x.fillStyle = '#fff'; x.fillText('INSERT COIN', w / 2, 150); for (let y = 0; y < h; y += 3) { x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(0, y, w, 1) } }) }
enregistrer('arcade', c => {
  const g = scene(false); g.background = new T.Color('#07040c')
  const moq = tex(256, 256, (x, w, h) => { x.fillStyle = '#1a1030'; x.fillRect(0, 0, w, h); const col = ['#ff4a8a', '#3ad8ff', '#ffd23a', '#7aff6a']; for (let i = 0; i < 60; i++) { x.strokeStyle = col[i % 4]; x.lineWidth = 3; x.beginPath(); const a = Math.random() * w, b = Math.random() * h; x.arc(a, b, 6 + Math.random() * 10, 0, Math.random() * 5); x.stroke() } }); moq.wrapS = moq.wrapT = T.RepeatWrapping; moq.repeat.set(5, 4)
  box(g, 12, .1, 9, std('#fff', { map: moq, roughness: 1 }), 0, -.05, 0)
  const mur = std('#16101e', { roughness: .9 }); box(g, 12, 3.4, .2, mur, 0, 1.7, -4.5); box(g, .2, 3.4, 9, mur, -6, 1.7, 0); box(g, .2, 3.4, 9, mur, 6, 1.7, 0); box(g, 12, .1, 9, std('#0c0812'), 0, 3.4, 0).userData.sansOmbre = 1
  // les néons
  const neon = (txt, coul, x0, y0, z0, ry, w = 3, taille = 90) => { const t = tex(1024, 200, (x, W, H) => { x.font = `bold ${taille}px sans-serif`; x.textAlign = 'center'; x.shadowColor = coul; x.shadowBlur = 30; x.fillStyle = '#fff'; x.fillText(txt, W / 2, H / 2 + taille / 3); x.shadowBlur = 12; x.fillStyle = coul; x.fillText(txt, W / 2, H / 2 + taille / 3) }); const m = new T.Mesh(new T.PlaneGeometry(w, w * .2), new T.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false })); m.position.set(x0, y0, z0); m.rotation.y = ry; g.add(m); return m }
  neon('ゲームセンター', '#ff3a7a', 0, 2.8, -4.38, 0, 4.6); neon('8 BALL', '#3ad8ff', 5.88, 2.6, 1.6, -Math.PI / 2, 2.2); neon('赤い糸', '#ff2a3a', -5.88, 2.7, -1.0, Math.PI / 2, 2)
  // les bornes d'arcade
  BORNES.forEach(([nom, c1, c2], i) => { const x0 = -4.6 + i * 1.15, b = grp(g, x0, 0, -3.9); box(b, .8, 1.8, .7, std(c2, { roughness: .5 }), 0, .9, 0); box(b, .82, .25, .72, std(c1, { emissive: c1, emissiveIntensity: .8 }), 0, 1.92, 0)
    const e = plane(b, .62, .48, ecranBorne(nom, c1, c2), 0, 1.38, .36, 0, true); e.rotation.x = -.15; box(b, .8, .08, .3, std('#222'), 0, 1.0, .45); sph(b, .03, std('#e8283a'), -.15, 1.06, .5); for (let k = 0; k < 3; k++) sph(b, .022, std(['#ffd23a', '#3ad8ff', '#7aff6a'][k]), .05 + k * .08, 1.05, .52); lum(g, c1, .6, 2.2, x0, 1.5, -3.2) })
  // la machine à pinces
  const pi = grp(g, -5.0, 0, 1.2); box(pi, 1.1, .9, 1.1, std('#ff4a8a', { roughness: .4 }), 0, .45, 0); box(pi, 1.08, 1.1, 1.08, new T.MeshPhysicalMaterial({ color: '#e8f0ff', transparent: true, opacity: .15, roughness: .05 }), 0, 1.45, 0); box(pi, 1.1, .25, 1.1, std('#ff4a8a', { emissive: '#ff4a8a', emissiveIntensity: .7 }), 0, 2.12, 0)
  for (let i = 0; i < 14; i++) { const p = sph(pi, .1 + Math.random() * .05, std(['#f6d0e0', '#c0e8ff', '#fff0a0', '#d0ffd0'][i % 4], { roughness: 1 }), (Math.random() - .5) * .8, .98 + Math.random() * .15, (Math.random() - .5) * .8) }
  cyl(pi, .01, .01, .5, std('#aaa', { metalness: .9 }), .1, 1.75, .1, 6)
  // le billard, sous sa lampe
  const bi = grp(g, 2.6, 0, 1.2); box(bi, 2.9, .18, 1.75, std('#5a2e16', { roughness: .45 }), 0, .78, 0); box(bi, 2.56, .02, 1.36, std('#1d6a4a', { roughness: 1 }), 0, .875, 0); for (const [a, b2] of [[-1.25, -.65], [1.25, -.65], [-1.25, .65], [1.25, .65]]) box(bi, .14, .7, .14, std('#3a1c0c'), a, .35, b2)
  const BC = ['#f2c21a', '#1f4fb8', '#d8261e', '#5a2a8a', '#f0751e', '#1f7a3a', '#7a1e1e', '#111']; let n = 0; for (let r = 0; r < 5; r++) for (let k = 0; k <= r; k++) sph(bi, .028, std(BC[n++ % 8], { roughness: .2 }), .55 + r * .05, .91, (k - r / 2) * .058); sph(bi, .028, std('#f6f2e6', { roughness: .2 }), -.6, .91, 0)
  const qu = cyl(bi, .008, .014, 1.45, std('#c8a070'), -.2, .9, .5, 8); qu.rotation.z = Math.PI / 2 - .05
  const lp = box(bi, 1.8, .12, .35, std('#1f4a2a', { roughness: .4 }), 0, 2.2, 0); put(bi, new T.BoxGeometry(1.7, .02, .3), new T.MeshBasicMaterial({ color: '#fff4d8', toneMapped: false }), 0, 2.13, 0); const sp = new T.SpotLight('#fff0d0', 14, 4, .9, .5); sp.position.set(0, 2.1, 0); sp.target.position.set(0, .8, 0); bi.add(sp, sp.target)
  // le comptoir et les jetons, les tabourets
  box(g, 2.2, 1.0, .6, std('#2a1a30', { roughness: .5 }), -2.0, .5, 3.6); box(g, 2.3, .05, .7, std('#ff3a7a', { emissive: '#ff3a7a', emissiveIntensity: .4 }), -2.0, 1.02, 3.6)
  for (let i = 0; i < 3; i++) cyl(g, .18, .18, .04, std('#e8283a'), -1.2 + i * .9, .75, 2.4).userData = {}
  lum(g, '#ff6aa0', 1.2, 8, -3, 2.6, 0); lum(g, '#6ad8ff', 1.0, 8, 3, 2.6, -2)
  const ST = () => { try { return JSON.parse(localStorage.getItem('nj-billard')) || {} } catch (e) { return {} } }
  return { barre: true, nom: ['ゲーム', 'LA SALLE D’ARCADE', '#ff3a7a', 'S'], scene: g, sol: 'bois', ambiance: 'int',
    zones: [[-5.6, 5.6, -3.0, 4.2]], obst: [[-5.25, -4.35, 1.35, -3.4], [-5.6, .6, -4.4, 1.8], [1.1, .3, 4.1, 2.1], [-3.1, 3.25, -.9, 3.95]],
    cam: { off: [0, 4.2, 6.2], look: [0, 1, -1] },
    spawns: { debut: { x: 4.6, z: 3.6, a: Math.PI }, porte: { x: 4.6, z: 3.6, a: Math.PI } },
    choses: [
      { x: 2.6, z: 2.6, r: 1.6, bar: 1, lab: 'LE BILLARD', aide: 'contre Kenji, Mika, le patron', act: () => billard(ctx) },
      { x: -2.0, z: 2.8, r: 1.1, bar: 2, lab: 'LE COMPTOIR', aide: 'tes scores', act: () => { const s = ST(); ctx.dire([s.parties ? `Le patron a noté tes parties au tableau. ${s.parties} parties, ${s.victoires} victoires, meilleure série ${s.meilleure || 0}.` : 'Le patron essuie un verre. « La table est libre, si tu veux. »']) } },
      { x: -1.7, z: -2.9, r: 1.4, lab: 'LES BORNES', act: () => ctx.dire(['Les bornes clignotent. Elles attendent des pièces, le patron dit qu’il les remet en route bientôt.']) },
      { x: -5.0, z: 2.4, r: 1.0, lab: 'LA MACHINE À PINCES', act: () => { const r = Math.random(); ctx.dire([r < .2 ? 'La pince attrape une petite peluche, elle tient, elle tient… elle tombe dans le trou. Gagné.' : 'La pince descend, frôle une peluche, remonte vide. Comme toujours.']); if (r < .2) ctx.gagner && ctx.gagner(3) } },
      { x: 4.6, z: 4.0, r: .9, lab: 'SORTIR', act: () => { ctx.sfx.porte(); ctx.aller('ruelle', 'arcade', ['路地', 'LA RUELLE']) } }],
    entrer() { if (!arc().vu) { arc().vu = Date.now(); garde(); setTimeout(() => ctx.dire(['Une salle d’arcade, ses néons, ses bornes. Au fond, un billard sous sa lampe verte. Le patron lève la tête : « T’es là pour une partie ? »']), 900) } } }
})
