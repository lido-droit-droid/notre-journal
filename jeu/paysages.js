// Les voyages en 4x4 : de Tokyo vers la mer, la montagne, Kyōto ou Ōtsuchi. Le trajet traverse plusieurs paysages
// (la ville, l'autoroute, les rizières, la montagne, la côte, la vieille ville) qui se suivent le long de la route.
import * as T from 'three'

export const DESTINATIONS = {
  kamakura: { nom: 'KAMAKURA', kj: '鎌倉', km: 50, prix: 60, long: 2600, couleur: '#2a8ac8', biomes: [['ville', 0], ['autoroute', .22], ['campagne', .42], ['mer', .62]],
    resume: 'La mer, à une heure de Tokyo. Le Grand Bouddha, la plage de Yuigahama et l’île d’Enoshima.',
    weekend: [['Le Grand Bouddha', '大仏', 'Au temple Kōtoku-in, un Bouddha Amida en bronze de 13,35 m, coulé au milieu du XIIIe siècle. Le bâtiment qui l’abritait a été emporté par un tsunami en 1498, il est en plein air depuis.'],
      ['La plage de Yuigahama', '由比ヶ浜', 'Une longue plage de sable gris, avec des surfeurs toute l’année. Le petit train Enoden longe la mer jusqu’à Enoshima.'],
      ['Enoshima', '江の島', 'Une petite île reliée à la côte par un pont. En haut, un phare, et par temps clair le Fuji de l’autre côté de la baie.']] },
  hakone: { nom: 'HAKONE', kj: '箱根', km: 90, prix: 100, long: 3200, couleur: '#3a8a5a', biomes: [['ville', 0], ['autoroute', .2], ['campagne', .38], ['montagne', .58]], fuji: true,
    resume: 'La montagne et les sources chaudes. Le lac Ashi, le torii dans l’eau et le Fuji au loin.',
    weekend: [['Le lac Ashi', '芦ノ湖', 'Un lac de cratère. Le grand torii rouge du sanctuaire de Hakone a les pieds dans l’eau, et le Fuji se voit derrière quand le ciel est dégagé.'],
      ['Ōwakudani', '大涌谷', 'Une vallée volcanique qui fume encore. On y cuit des œufs dans l’eau soufrée, la coquille devient noire. La tradition dit qu’un œuf noir ajoute sept ans de vie.'],
      ['Un onsen', '温泉', 'Un bain dans une source chaude, dehors, au milieu des arbres. On se lave d’abord assis sur un petit tabouret, puis on entre doucement dans l’eau à 40 degrés.']] },
  kyoto: { nom: 'KYŌTO', kj: '京都', km: 460, prix: 160, long: 4200, couleur: '#c8261e', biomes: [['ville', 0], ['autoroute', .14], ['campagne', .32], ['montagne', .48], ['autoroute', .64], ['kyoto', .8]],
    resume: 'L’ancienne capitale, de 794 à 1868. Les torii de Fushimi Inari, les temples et le quartier de Gion.',
    weekend: [['Fushimi Inari', '伏見稲荷', 'Des milliers de torii vermillon serrés les uns contre les autres, sur un chemin qui monte dans la colline. Chacun a été offert par une entreprise ou une famille, le nom est écrit dessus.'],
      ['Kiyomizu-dera', '清水寺', 'Un temple posé à flanc de colline, avec une grande terrasse en bois tenue par des piliers assemblés sans un seul clou.'],
      ['Gion le soir', '祇園', 'Les rues de maisons de bois du quartier des geiko et des maiko. Les lanternes s’allument à la tombée de la nuit.']] },
  otsuchi: { nom: 'ŌTSUCHI', kj: '大槌', km: 520, prix: 160, long: 4200, couleur: '#f2efe8', biomes: [['ville', 0], ['autoroute', .15], ['campagne', .38], ['montagne', .55], ['mer', .74]],
    resume: 'Une petite ville sur la côte d’Iwate. Dans un jardin face à la mer, la vraie cabine du téléphone du vent.',
    weekend: [['Le téléphone du vent', '風の電話', 'En 2010, Itaru Sasaki installe une cabine blanche dans son jardin, avec un vieux téléphone qui n’est relié à rien, pour parler à son cousin disparu. Après le tsunami de 2011, des milliers de personnes sont venues y parler à ceux qu’elles avaient perdus.'],
      ['La baie', '大槌湾', 'Une baie profonde entre les collines, avec des parcs à huîtres et des petits bateaux de pêche.'],
      ['Le jardin Bel Gardia', 'ベルガーディア鯨山', 'Le jardin où se trouve la cabine, sur la colline de Kujirayama. On y vient en silence.']] }
}
export const COUL = { ville: '#3a3840', autoroute: '#4a4a46', campagne: '#5d7a3a', montagne: '#3d5a34', mer: '#c8b890', kyoto: '#6a5a46' }
export const CIEL = { ville: '#9aa4b8', autoroute: '#b0bccc', campagne: '#bcd0e0', montagne: '#a8c0cc', mer: '#bcd8ec', kyoto: '#d8c8b8' }
export const NOM_BIOME = { ville: 'TOKYO', autoroute: 'L’AUTOROUTE', campagne: 'LES RIZIÈRES', montagne: 'LA MONTAGNE', mer: 'LA CÔTE', kyoto: 'LA VIEILLE VILLE' }

// un tracé qui serpente doucement, de Tokyo à l'arrivée
export function trace(d) { let x = 0, z = 0, h = 0; const P = [], pas = 3, n = Math.round(d.long / pas), gr = d.nom.length
  for (let i = 0; i <= n; i++) { const s = i * pas; h = .5 * Math.sin(s / 210 + gr) + .3 * Math.sin(s / 95 + gr * 2) + .12 * Math.sin(s / 41); x += -Math.sin(h) * pas; z += -Math.cos(h) * pas; P.push(new T.Vector3(x, 0, z)) } return P }
export const biomeA = (d, f) => { let b = d.biomes[0][0]; for (const [k, s] of d.biomes) if (f >= s) b = k; return b }

const std = (c, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: .9, ...o })
function instances(g, geo, mat, liste) { if (!liste.length) return; const m = new T.InstancedMesh(geo, mat, liste.length), M = new T.Matrix4(), q = new T.Quaternion(), c = new T.Color(); liste.forEach((e, i) => { q.setFromAxisAngle(new T.Vector3(0, 1, 0), e.r || 0); M.compose(new T.Vector3(e.x, e.y || 0, e.z), q, new T.Vector3(e.sx, e.sy, e.sz)); m.setMatrixAt(i, M); if (e.c) { c.set(e.c); m.setColorAt(i, c) } }); g.add(m); return m }

export function decor(g, PTS, TAN, d, LARG) { const N = PTS.length, rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647 })()
  const n = i => new T.Vector3(-TAN[i].z, 0, TAN[i].x), B = i => biomeA(d, i / (N - 1)), cote = (i, off) => PTS[i].clone().addScaledVector(n(i), off)
  // le sol : un large ruban dont la couleur suit le paysage, et la mer sur la droite quand on longe la côte
  const pos = [], col = [], idx = [], eau = [], eIdx = [], c = new T.Color()
  for (let i = 0; i < N; i++) { const b = B(i); c.set(COUL[b]); for (const o of [-260, -LARG / 2 - .2, LARG / 2 + .2, 260]) { const p = cote(i, o); pos.push(p.x, -.03, p.z); col.push(c.r, c.g, c.b) } if (i < N - 1) { const a = i * 4; for (const k of [0, 2]) idx.push(a + k, a + k + 1, a + 4 + k, a + k + 1, a + 5 + k, a + 4 + k) }
    if (b === 'mer') { for (const o of [30, 600]) { const p = cote(i, o); eau.push(p.x, .02, p.z) } } else for (const o of [30, 600]) { const p = cote(i, o); eau.push(p.x, -5, p.z) } if (i < N - 1) { const a = i * 2; eIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2) } }
  const gs = new T.BufferGeometry(); gs.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); gs.setAttribute('color', new T.Float32BufferAttribute(col, 3)); gs.setIndex(idx); gs.computeVertexNormals(); g.add(new T.Mesh(gs, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1, side: T.DoubleSide })))
  const ge = new T.BufferGeometry(); ge.setAttribute('position', new T.Float32BufferAttribute(eau, 3)); ge.setIndex(eIdx); ge.computeVertexNormals(); const mer = new T.Mesh(ge, new T.MeshStandardMaterial({ color: '#2a6a9a', roughness: .15, metalness: .35, side: T.DoubleSide })); mer.userData.sansOmbre = true; g.add(mer)
  const bat = [], fen = [], arb = [], pins = [], riz = [], ferme = [], toit = [], mont = [], rail = [], lamp = [], maison = [], tuile = [], torii = []
  for (let i = 4; i < N - 4; i += 2) { const b = B(i), t = TAN[i], r = Math.atan2(t.x, t.z)
    if (b === 'ville' && i % 4 === 0) for (const s of [-1, 1]) { const p = cote(i, s * (LARG / 2 + 8 + rnd() * 10)), h = 12 + rnd() * 45, w = 7 + rnd() * 8; bat.push({ x: p.x, y: h / 2, z: p.z, sx: w, sy: h, sz: w, r, c: new T.Color().setHSL(.6 + rnd() * .1, .08, .25 + rnd() * .3).getStyle() }); fen.push({ x: p.x, y: h * .55, z: p.z, sx: w + .1, sy: h * .7, sz: w * .3, r }) }
    if ((b === 'ville' || b === 'autoroute') && i % 10 === 0) { const s = (i / 10) % 2 ? 1 : -1, p = cote(i, s * (LARG / 2 + 1)); lamp.push({ x: p.x, y: 3.5, z: p.z, sx: 1, sy: 1, sz: 1 }) }
    if (b === 'autoroute') { for (const s of [-1, 1]) { const p = cote(i, s * (LARG / 2 + .8)); rail.push({ x: p.x, y: .45, z: p.z, sx: .15, sy: .9, sz: 6.4, r }) } if (i % 6 === 0 && rnd() < .6) { const s = rnd() < .5 ? -1 : 1, p = cote(i, s * (30 + rnd() * 60)); arb.push({ x: p.x, y: 3, z: p.z, sx: 3, sy: 6, sz: 3, c: '#3a6a34' }) } }
    if (b === 'campagne') { if (i % 8 === 0) for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const p = cote(i, s * (LARG / 2 + 10 + k * 22)); riz.push({ x: p.x, y: .02, z: p.z, sx: 20, sy: .05, sz: 22, r, c: rnd() < .5 ? '#7aa84a' : '#6a9ac0' }) }
      if (i % 40 === 0) { const s = rnd() < .5 ? -1 : 1, p = cote(i, s * (LARG / 2 + 16)); ferme.push({ x: p.x, y: 2, z: p.z, sx: 8, sy: 4, sz: 6, r, c: '#d8cfc0' }); toit.push({ x: p.x, y: 5.2, z: p.z, sx: 6.5, sy: 2.4, sz: 6.5, r: r + Math.PI / 4, c: '#3a3c44' }) }
      if (i % 5 === 0 && rnd() < .5) { const s = rnd() < .5 ? -1 : 1, p = cote(i, s * (80 + rnd() * 120)); arb.push({ x: p.x, y: 3, z: p.z, sx: 4, sy: 6, sz: 4, c: '#4a7a3a' }) } }
    if (b === 'montagne') { if (i % 3 === 0) for (const s of [-1, 1]) { const p = cote(i, s * (LARG / 2 + 6 + rnd() * 30)); arb.push({ x: p.x, y: 5, z: p.z, sx: 2.6, sy: 10 + rnd() * 6, sz: 2.6, c: rnd() < .5 ? '#2a4a2a' : '#355a30' }) }
      if (i % 14 === 0) for (const s of [-1, 1]) { const p = cote(i, s * (90 + rnd() * 120)), h = 40 + rnd() * 70; mont.push({ x: p.x, y: h / 2 - 2, z: p.z, sx: h * 1.4, sy: h, sz: h * 1.4, c: rnd() < .5 ? '#3a5a3a' : '#4a6440' }) } }
    if (b === 'mer') { if (i % 4 === 0) { const p = cote(i, -(LARG / 2 + 5 + rnd() * 14)); pins.push({ x: p.x, y: 4, z: p.z, sx: 3.4, sy: 8, sz: 3.4, r: rnd() * 6 }) } if (i % 16 === 0) { const p = cote(i, -(LARG / 2 + 30 + rnd() * 40)), h = 25 + rnd() * 35; mont.push({ x: p.x, y: h / 2 - 2, z: p.z, sx: h * 1.6, sy: h, sz: h * 1.6, c: '#3a5a3a' }) } }
    if (b === 'kyoto') { if (i % 3 === 0) for (const s of [-1, 1]) { const p = cote(i, s * (LARG / 2 + 5)); maison.push({ x: p.x, y: 2.2, z: p.z, sx: 6, sy: 4.4, sz: 5.4, r, c: rnd() < .5 ? '#4a3424' : '#5a4030' }); tuile.push({ x: p.x, y: 5, z: p.z, sx: 5.2, sy: 1.6, sz: 5.2, r: r + Math.PI / 4, c: '#2a2a30' }) }
      if (i % 10 === 0) { const p = cote(i, 0); torii.push({ x: p.x, y: 0, z: p.z, r }) } } }
  const box = new T.BoxGeometry(1, 1, 1), cone = new T.ConeGeometry(.5, 1, 7), pyr = new T.ConeGeometry(.75, 1, 4)
  instances(g, box, std('#fff'), bat); instances(g, box, new T.MeshStandardMaterial({ color: '#ffd8a0', emissive: '#ffcf8a', emissiveIntensity: .7 }), fen)
  instances(g, cone, std('#fff'), arb); instances(g, cone, std('#2f4a2a'), pins); instances(g, box, std('#fff', { roughness: .3, metalness: .1 }), riz)
  instances(g, box, std('#fff'), ferme); instances(g, pyr, std('#fff'), toit); instances(g, cone, std('#fff', { flatShading: true }), mont)
  instances(g, box, std('#c8ccd0', { metalness: .5, roughness: .4 }), rail); instances(g, new T.CylinderGeometry(.08, .1, 7, 6), std('#6a6670'), lamp)
  instances(g, box, std('#fff'), maison); instances(g, pyr, std('#fff'), tuile)
  // les torii vermillon au-dessus de la route, dans la vieille ville
  const ver = std('#d8341e', { roughness: .6 }), noir = std('#1a1a1a')
  for (const t of torii) { const o = new T.Group(); o.position.set(t.x, 0, t.z); o.rotation.y = t.r; for (const s of [-1, 1]) { const p = new T.Mesh(new T.CylinderGeometry(.35, .4, 8, 10), ver); p.position.set(s * (LARG / 2 + .8), 4, 0); o.add(p) } const k = new T.Mesh(new T.BoxGeometry(LARG + 5, .7, .8), noir); k.position.y = 8.3; o.add(k); const n2 = new T.Mesh(new T.BoxGeometry(LARG + 3, .5, .6), ver); n2.position.y = 7.2; o.add(n2); g.add(o) }
  // une pagode à cinq toits au bout du voyage à Kyōto
  if (d.biomes.some(b => b[0] === 'kyoto')) { const p = cote(N - 30, -(LARG / 2 + 22)), o = new T.Group(); o.position.copy(p); for (let k = 0; k < 5; k++) { const w = 9 - k * 1.2, m = new T.Mesh(new T.BoxGeometry(w * .6, 3.2, w * .6), std('#5a3a24')); m.position.y = 1.6 + k * 4.2; o.add(m); const tt = new T.Mesh(new T.ConeGeometry(w * .85, 1.4, 4), std('#2a2a30')); tt.position.y = 3.8 + k * 4.2; tt.rotation.y = Math.PI / 4; o.add(tt) } const fl = new T.Mesh(new T.CylinderGeometry(.15, .15, 6, 6), std('#c9a86a', { metalness: .7 })); fl.position.y = 24; o.add(fl); g.add(o) }
  // le Fuji, enneigé, droit devant sur la route de Hakone
  if (d.fuji) { const p = PTS[N - 1].clone().addScaledVector(TAN[N - 2], 900), f = new T.Group(); f.position.copy(p); const m = new T.Mesh(new T.ConeGeometry(620, 380, 40, 1, true), std('#4a5a7a', { flatShading: true })); m.position.y = 180; f.add(m); const ne = new T.Mesh(new T.ConeGeometry(190, 116, 40), std('#f4f6fa')); ne.position.y = 312; f.add(ne); g.add(f) }
  // à Ōtsuchi, la cabine blanche du téléphone du vent, sur la colline face à la mer
  if (d.nom === 'ŌTSUCHI') { const p = cote(N - 20, -(LARG / 2 + 9)), o = new T.Group(); o.position.copy(p); o.rotation.y = Math.atan2(TAN[N - 20].x, TAN[N - 20].z) + Math.PI / 2; const bl = std('#f4f2ec', { roughness: .5 }); for (const [x, z] of [[-.6, -.6], [.6, -.6], [-.6, .6], [.6, .6]]) { const b = new T.Mesh(new T.BoxGeometry(.1, 2.3, .1), bl); b.position.set(x, 1.15, z); o.add(b) } const tt = new T.Mesh(new T.BoxGeometry(1.5, .25, 1.5), bl); tt.position.y = 2.4; o.add(tt); const vit = new T.Mesh(new T.BoxGeometry(1.2, 2.1, 1.2), new T.MeshStandardMaterial({ color: '#cfe4f0', transparent: true, opacity: .25, roughness: 0 })); vit.position.y = 1.1; o.add(vit); g.add(o) }
  // des panneaux bleus à chaque changement de paysage, avec les kilomètres qui restent
  const panneaux = []; d.biomes.forEach(([b, f], k) => { if (!k) return; const i = Math.min(N - 2, Math.round(f * (N - 1))); panneaux.push([i, NOM_BIOME[b], d.kj + ' · ' + d.nom + ' · ' + Math.round(d.km * (1 - f)) + ' KM']) })
  for (const [i, a, b] of panneaux) { const cv = document.createElement('canvas'); cv.width = 512; cv.height = 200; const x = cv.getContext('2d'); x.fillStyle = '#1a4aa8'; x.fillRect(0, 0, 512, 200); x.strokeStyle = '#fff'; x.lineWidth = 6; x.strokeRect(8, 8, 496, 184); x.fillStyle = '#fff'; x.font = '700 44px sans-serif'; x.fillText(a, 28, 80); x.font = '700 34px sans-serif'; x.fillText(b, 28, 150)
    const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const o = new T.Group(), p = cote(i, LARG / 2 + 2.5); o.position.copy(p); o.rotation.y = Math.atan2(TAN[i].x, TAN[i].z) + Math.PI; const pl = new T.Mesh(new T.PlaneGeometry(5, 2), new T.MeshBasicMaterial({ map: tx, side: T.DoubleSide })); pl.position.y = 4.6; o.add(pl); const pi = new T.Mesh(new T.CylinderGeometry(.1, .1, 4, 6), std('#888')); pi.position.y = 2; o.add(pi); g.add(o) } }
