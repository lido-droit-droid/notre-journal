// Les personnages : un modèle qu'on habille selon des réglages, et toutes les options.
import * as T from 'three'
import { std, em, put, box, rbox, cyl, sph, grp } from './kit.js?v=1797010546'

export const OPTIONS = {
  peau: { nom: 'PEAU', v: ['#f6dcc4', '#eac4a2', '#d9a77e', '#b97f56', '#8d5a3a', '#5e3a24'] },
  coiffure: { nom: 'COIFFURE', v: ['courts', 'mi-longs', 'longs', 'chignon', 'carré', 'bouclés', 'rasés', 'queue'] },
  cheveux: { nom: 'CHEVEUX', v: ['#141012', '#3a2418', '#6b3e22', '#a8703a', '#d8b878', '#c8261e', '#6b4dff', '#e8e4dc'] },
  haut: { nom: 'HAUT', v: ['veste', 'sweat', 't-shirt', 'chemise', 'manteau', 'pull'] },
  hautC: { nom: 'COULEUR DU HAUT', v: ['#1c1b22', '#f2efe8', '#2b3a5a', '#7a2a2a', '#3a5a3a', '#c8a878', '#e8283a', '#6a6a72', '#e8b923', '#9b7fe0'] },
  bas: { nom: 'BAS', v: ['jean', 'large', 'jupe', 'short'] },
  basC: { nom: 'COULEUR DU BAS', v: ['#2b3a5a', '#1c1b22', '#c8b898', '#5a5a62', '#3a2a1e', '#f2efe8', '#7a2a2a'] },
  chaussures: { nom: 'CHAUSSURES', v: ['#f2efe8', '#1c1b22', '#7a4a2a', '#c8261e', '#e8b923'] },
  tete: { nom: 'SUR LA TÊTE', v: ['rien', 'bonnet', 'casquette', 'casque audio', 'béret'] },
  teteC: { nom: 'COULEUR', v: ['#1c1b22', '#c8261e', '#f2efe8', '#2b3a5a', '#e8b923', '#3a5a3a'] },
  lunettes: { nom: 'LUNETTES', v: ['non', 'rondes', 'carrées', 'soleil'] },
  cou: { nom: 'AUTOUR DU COU', v: ['GR II', 'écharpe', 'rien', 'Olympus'] },
  sac: { nom: 'SAC', v: ['rien', 'tote bag', 'sac à dos', 'banane'] }
}
export const DEFAUTS = {
  evan: { peau: '#eac4a2', coiffure: 'courts', cheveux: '#141012', haut: 'veste', hautC: '#1c1b22', bas: 'jean', basC: '#2b3a5a', chaussures: '#f2efe8', tete: 'rien', teteC: '#1c1b22', lunettes: 'non', cou: 'GR II', sac: 'rien' },
  lina: { peau: '#d9a77e', coiffure: 'longs', cheveux: '#141012', haut: 'pull', hautC: '#f2efe8', bas: 'large', basC: '#1c1b22', chaussures: '#1c1b22', tete: 'rien', teteC: '#c8261e', lunettes: 'non', cou: 'écharpe', sac: 'tote bag' }
}

// fabrique le personnage ; userData : jambes, bras, tete, corps pour l'animation
export function creer(cfg, fil = true) {
  const c = { ...DEFAUTS.evan, ...cfg }, g = new T.Group()
  const peau = std(c.peau, { roughness: .8 }), haut = std(c.hautC, { roughness: .85 }), basM = std(c.basC, { roughness: .9 }), chx = std(c.cheveux, { roughness: .9 }), ch = std(c.chaussures, { roughness: .6 })
  // jambes
  const jambes = []
  for (const s of [-1, 1]) { const j = grp(g, s * .12, .74, 0); if (c.bas === 'jupe') { } else if (c.bas === 'short') { cyl(j, .1, .1, .26, basM, 0, -.13, 0, 10); cyl(j, .075, .07, .34, peau, 0, -.42, 0, 10) } else cyl(j, c.bas === 'large' ? .12 : .1, c.bas === 'large' ? .13 : .095, .6, basM, 0, -.3, 0, 10); if (c.bas === 'jupe') cyl(j, .07, .065, .6, peau, 0, -.3, 0, 10); rbox(j, .17, .1, .3, .03, ch, 0, -.62, .05); jambes.push(j) }
  if (c.bas === 'jupe') cyl(g, .22, .34, .42, basM, 0, .62, 0, 18)
  // corps
  const long = c.haut === 'manteau' || c.haut === 'yukata'
  const corps = cyl(g, .25, long ? .33 : .29, long ? .9 : .6, haut, 0, long ? .9 : 1.04, 0, 18)
  put(g, new T.SphereGeometry(.25, 18, 10, 0, 6.29, 0, 1.6), haut, 0, 1.33, 0)
  if (c.haut === 'veste' || c.haut === 'manteau') { box(g, .02, long ? .85 : .55, .02, std('#000'), 0, long ? .95 : 1.05, .27); box(g, .1, .25, .02, std(c.hautC === '#1c1b22' ? '#2a2a32' : c.hautC), -.08, 1.25, .25).rotation.z = .3; box(g, .1, .25, .02, std(c.hautC === '#1c1b22' ? '#2a2a32' : c.hautC), .08, 1.25, .25).rotation.z = -.3 }
  if (c.haut === 'sweat') { const cap = put(g, new T.TorusGeometry(.2, .06, 8, 18), haut, 0, 1.42, -.08); cap.rotation.x = Math.PI / 2.4; box(g, .2, .12, .02, std('#0003'), 0, .92, .29) }
  if (c.haut === 'chemise') for (let i = 0; i < 4; i++) sph(g, .015, std('#eee'), 0, .88 + i * .12, .29)
  if (c.haut === 'pull') put(g, new T.TorusGeometry(.13, .04, 6, 16), haut, 0, 1.43, 0).rotation.x = Math.PI / 2
  if (c.haut === 'yukata') { box(g, .3, .03, .02, std('#111'), -.06, 1.18, .27).rotation.z = .7; cyl(g, .3, .3, .12, std('#c8261e'), 0, .95, 0, 18) }
  if (c.haut === 'haori') { cyl(g, .33, .37, .62, std(c.hautC, { roughness: .9 }), 0, 1.0, 0, 18); box(g, .05, .6, .02, std('#f2efe8'), -.05, 1.02, .34); box(g, .05, .6, .02, std('#f2efe8'), .05, 1.02, .34) }
  if (c.haut === 'costume') { box(g, .14, .3, .02, std('#f2efe8'), 0, 1.18, .29); box(g, .05, .16, .02, std('#111'), 0, 1.22, .3) }
  if (c.haut === 'hanten') { cyl(g, .31, .33, .42, std(c.hautC, { roughness: 1 }), 0, 1.1, 0, 18); box(g, .04, .4, .02, std('#111'), 0, 1.1, .32) }
  if (c.haut === 'marinière') for (let i = 0; i < 5; i++) cyl(g, .292 - i * .002, .292 - i * .002, .03, std('#1c2a5a'), 0, .82 + i * .11, 0, 18)
  if (c.haut === 'doudoune') for (let i = 0; i < 4; i++) put(g, new T.TorusGeometry(.29, .04, 6, 20), haut, 0, .85 + i * .14, 0).rotation.x = Math.PI / 2
  // bras
  const bras = []
  for (const s of [-1, 1]) { const b = grp(g, s * .32, 1.3, 0); const court = c.haut === 't-shirt'; cyl(b, .078, .075, court ? .22 : .5, haut, 0, court ? -.11 : -.25, 0, 10); if (court) cyl(b, .062, .06, .3, peau, 0, -.36, 0, 10); sph(b, .068, peau, 0, -.54, 0); bras.push(b) }
  // tête
  const tete = grp(g, 0, 1.68, 0)
  sph(tete, .27, peau, 0, 0, 0).scale.set(1, 1.02, 1)
  for (const s of [-1, 1]) { sph(tete, .034, std('#111'), s * .09, .02, .24); sph(tete, .045, std(c.peau), s * .27, 0, 0) }
  box(tete, .07, .012, .01, std('#7a3a2a'), 0, -.09, .255)
  sph(tete, .03, std('#e8908a', { roughness: 1 }), -.15, -.05, .21).scale.set(1.4, .7, .5); sph(tete, .03, std('#e8908a', { roughness: 1 }), .15, -.05, .21).scale.set(1.4, .7, .5)
  // cheveux
  const cap = (phi = 1.5) => { const m = put(tete, new T.SphereGeometry(.29, 20, 12, 0, 6.29, 0, phi), chx, 0, .03, -.02); m.rotation.x = -.28; return m }
  const ch_ = c.coiffure
  if (ch_ === 'rasés') { const m = put(tete, new T.SphereGeometry(.276, 20, 12, 0, 6.29, 0, 1.3), chx, 0, .01, -.01); m.rotation.x = -.3 }
  else cap(ch_ === 'courts' ? 1.45 : 1.6)
  if (ch_ === 'courts') { box(tete, .42, .08, .12, chx, 0, .19, .2).rotation.x = -.5 }
  if (ch_ === 'mi-longs') { put(tete, new T.CylinderGeometry(.29, .3, .34, 20, 1, true, Math.PI * .7, Math.PI * 1.6), chx, 0, -.13, -.02); box(tete, .44, .09, .1, chx, 0, .2, .21).rotation.x = -.6 }
  if (ch_ === 'longs' || ch_ === 'queue') { const l = put(tete, new T.CylinderGeometry(.29, ch_ === 'queue' ? .2 : .33, ch_ === 'queue' ? .25 : .7, 20, 1, true, Math.PI * .72, Math.PI * 1.56), chx, 0, ch_ === 'queue' ? -.08 : -.3, -.03); l.material = l.material.clone(); l.material.side = T.DoubleSide; box(tete, .44, .08, .1, chx, 0, .2, .21).rotation.x = -.6; if (ch_ === 'queue') { sph(tete, .09, chx, 0, .05, -.3); put(tete, new T.ConeGeometry(.08, .45, 10), chx, 0, -.2, -.36).rotation.x = .25 } }
  if (ch_ === 'chignon') { sph(tete, .13, chx, 0, .27, -.16); box(tete, .44, .08, .1, chx, 0, .2, .21).rotation.x = -.6 }
  if (ch_ === 'carré') { const l = put(tete, new T.CylinderGeometry(.3, .32, .34, 20, 1, true, Math.PI * .68, Math.PI * 1.64), chx, 0, -.08, -.02); l.material = l.material.clone(); l.material.side = T.DoubleSide; box(tete, .46, .12, .08, chx, 0, .16, .23) }
  if (ch_ === 'bouclés') for (let i = 0; i < 22; i++) { const a = i * 2.4, b = .3 + (i % 5) * .25; sph(tete, .09, chx, Math.sin(a) * Math.cos(b) * .27, .05 + Math.sin(b) * .26, Math.cos(a) * Math.cos(b) * .27 - .04) }
  // sur la tête
  const tc = std(c.teteC, { roughness: .9 })
  if (c.tete === 'bonnet') { put(tete, new T.SphereGeometry(.3, 20, 12, 0, 6.29, 0, 1.45), tc, 0, .06, -.01).rotation.x = -.15; cyl(tete, .305, .305, .09, tc, 0, .08, -.01, 20); sph(tete, .06, tc, 0, .36, -.06) }
  if (c.tete === 'casquette') { put(tete, new T.SphereGeometry(.295, 20, 12, 0, 6.29, 0, 1.3), tc, 0, .07, -.01).rotation.x = -.15; const v = put(tete, new T.CylinderGeometry(.2, .2, .02, 20, 1, false, -Math.PI / 2, Math.PI), tc, 0, .12, .2); v.rotation.y = Math.PI / 2; v.scale.set(1, 1, 1.1) }
  if (c.tete === 'béret') { const b = cyl(tete, .3, .28, .08, tc, .04, .24, -.02, 22); b.rotation.z = -.2 }
  if (c.tete === 'pork pie') { cyl(tete, .25, .27, .16, tc, 0, .25, -.01, 22); cyl(tete, .42, .42, .025, tc, 0, .17, -.01, 26); cyl(tete, .272, .272, .04, std('#111'), 0, .19, -.01, 22) }
  if (c.tete === 'casque studio') { const ar = new T.Mesh(new T.TorusGeometry(.33, .03, 8, 24, Math.PI), std('#e8e4dc', { roughness: .4 })); ar.position.set(0, .02, 0); tete.add(ar); for (const sx of [-1, 1]) { const o = cyl(tete, .11, .11, .07, std('#e8e4dc', { roughness: .4 }), sx * .33, -.02, 0, 18); o.rotation.z = Math.PI / 2 } }
  if (c.tete === 'bob') { put(tete, new T.SphereGeometry(.3, 20, 12, 0, 6.29, 0, 1.3), tc, 0, .06, 0); cyl(tete, .42, .36, .06, tc, 0, .17, 0, 24) }
  if (c.tete === 'paille') { put(tete, new T.SphereGeometry(.3, 20, 12, 0, 6.29, 0, 1.3), std('#e8d08a', { roughness: 1 }), 0, .06, 0); cyl(tete, .55, .55, .02, std('#e8d08a', { roughness: 1 }), 0, .17, 0, 28); cyl(tete, .305, .305, .05, std('#c8261e'), 0, .2, 0, 24) }
  if (c.tete === 'kitsune') { const m = put(tete, new T.SphereGeometry(.2, 16, 12, 0, 6.29, 0, 1.6), std('#f4f1ea', { roughness: .5 }), .2, .16, .12); m.rotation.set(-.4, .8, 0); for (const s of [-1, 1]) put(tete, new T.ConeGeometry(.05, .14, 4), std('#f4f1ea'), .2 + s * .09, .36, .1); box(tete, .12, .015, .01, std('#c8261e'), .24, .14, .3) }
  if (c.tete === 'fleurs') for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; sph(tete, .045, std(['#ffb0c8', '#fff6a0', '#f4f1ea'][i % 3]), Math.cos(a) * .27, .14, Math.sin(a) * .27) }
  if (c.tete === 'chat') for (const s of [-1, 1]) { put(tete, new T.ConeGeometry(.08, .16, 4), tc, s * .17, .3, -.02).rotation.z = -s * .3; put(tete, new T.ConeGeometry(.045, .09, 4), std('#ffb0c8'), s * .17, .29, .01).rotation.z = -s * .3 }
  if (c.tete === 'renne') for (const s of [-1, 1]) { const b = cyl(tete, .015, .02, .3, std('#7a4a2a'), s * .14, .38, -.02, 6); b.rotation.z = -s * .4; const b2 = cyl(tete, .012, .015, .14, std('#7a4a2a'), s * .22, .45, -.02, 6); b2.rotation.z = -s * 1.2 }
  if (c.tete === 'casque audio') { const a = put(tete, new T.TorusGeometry(.31, .025, 6, 24, Math.PI), tc, 0, .02, 0); for (const s of [-1, 1]) { const e = cyl(tete, .09, .09, .07, tc, s * .3, -.02, 0, 16); e.rotation.z = Math.PI / 2 } }
  if (c.lunettes !== 'non') { const lm = std(c.lunettes === 'soleil' ? '#111' : '#2a2a2a', { metalness: .5 }), verre = c.lunettes === 'soleil' ? std('#0a0a12', { roughness: .1 }) : null
    if (c.lunettes === 'cœur') for (const s of [-1, 1]) { const h = new T.Shape(); h.moveTo(0, -.05); h.bezierCurveTo(-.08, 0, -.05, .06, 0, .03); h.bezierCurveTo(.05, .06, .08, 0, 0, -.05); put(tete, new T.ShapeGeometry(h), std('#ff4a7a', { side: T.DoubleSide }), s * .09, .02, .275) }
    else for (const s of [-1, 1]) { if (c.lunettes === 'carrées') { const f = box(tete, .13, .09, .01, verre || std('#ffffff', { transparent: true, opacity: .15 }), s * .09, .02, .27); box(tete, .14, .015, .012, lm, s * .09, .07, .27); box(tete, .14, .015, .012, lm, s * .09, -.03, .27) } else { put(tete, new T.TorusGeometry(.055, .009, 6, 18), lm, s * .09, .02, .27); if (verre) put(tete, new T.CircleGeometry(.055, 18), verre, s * .09, .02, .268) } }
    box(tete, .05, .01, .01, lm, 0, .03, .275) }
  // autour du cou
  if (c.cou === 'GR II' || c.cou === 'Olympus') { const ap = c.cou === 'GR II'; rbox(g, ap ? .26 : .3, ap ? .14 : .19, ap ? .07 : .1, .02, std(ap ? '#151515' : '#c8c8c8', { roughness: .4, metalness: ap ? .2 : .6 }), 0, 1.12, .31); if (!ap) box(g, .3, .07, .1, std('#1a1a1a'), 0, 1.06, .31); const o = cyl(g, ap ? .045 : .07, ap ? .045 : .07, ap ? .05 : .09, std(ap ? '#2a2a2a' : '#111', { metalness: .6 }), 0, 1.12, ap ? .37 : .39, 18); o.rotation.x = Math.PI / 2; const s = put(g, new T.TorusGeometry(.22, .008, 4, 24, Math.PI), std('#111'), 0, 1.2, .18); s.rotation.set(-.4, 0, Math.PI) }
  if (c.cou === 'écharpe') { const e = put(g, new T.TorusGeometry(.19, .07, 8, 20), std('#c8261e', { roughness: 1 }), 0, 1.42, 0); e.rotation.x = Math.PI / 2; box(g, .12, .38, .05, std('#c8261e', { roughness: 1 }), .1, 1.2, .24).rotation.z = .1 }
  if (c.cou === 'saxophone') { const o = std('#d9a441', { metalness: .85, roughness: .28 }); const corps = cyl(g, .05, .07, .55, o, .12, .85, .34, 14); corps.rotation.z = -.15; const pav = cyl(g, .14, .07, .12, o, .2, .55, .36, 18); pav.rotation.z = .5; const bec = cyl(g, .018, .025, .22, o, .06, 1.17, .33, 10); bec.rotation.z = .6; box(g, .02, .5, .02, std('#111'), 0, 1.25, .3) }
  if (c.cou === 'vinyle') { const v = cyl(g, .17, .17, .01, std('#0c0c0c', { roughness: .3 }), 0, 1.1, .33, 28); v.rotation.x = Math.PI / 2; const e = cyl(g, .06, .06, .012, std('#e8283a'), 0, 1.1, .335, 18); e.rotation.x = Math.PI / 2 }
  if (c.cou === 'Polaroid') { rbox(g, .3, .2, .14, .03, std('#f2efe8'), 0, 1.1, .32); const o = cyl(g, .06, .06, .04, std('#111'), 0, 1.1, .4, 16); o.rotation.x = Math.PI / 2; box(g, .24, .03, .01, std('#e8283a'), 0, 1.0, .39) }
  if (c.cou === 'collier') { const k = put(g, new T.TorusGeometry(.17, .01, 6, 24), std('#e8c050', { metalness: .9, roughness: .2 }), 0, 1.42, .04); k.rotation.x = Math.PI / 2.3; sph(g, .03, std('#e8283a'), 0, 1.3, .21) }
  // sac
  if (c.sac === 'étui à saxo') { rbox(g, .26, .62, .16, .06, std('#1a1614', { roughness: .6 }), 0, .95, -.32); box(g, .03, .55, .02, std('#3a2a1e'), .12, 1.2, .2).rotation.z = .4; box(g, .2, .04, .04, std('#c9a86a', { metalness: .7 }), 0, 1.27, -.41) }
  if (c.sac === 'furoshiki') { sph(g, .18, std('#2a6ad6', { roughness: 1 }), .38, .8, .05); sph(g, .05, std('#2a6ad6'), .38, .98, .05) }
  if (c.sac === 'tote bag') { box(g, .05, .5, .02, std('#d8ccb0'), .2, 1.15, .12).rotation.z = .5; rbox(g, .34, .4, .06, .02, std('#e8dcc0', { roughness: 1 }), .36, .82, .05) }
  if (c.sac === 'sac à dos') { rbox(g, .42, .5, .2, .06, std('#3a3a42'), 0, 1.08, -.36); for (const s of [-1, 1]) box(g, .05, .5, .03, std('#2a2a32'), s * .15, 1.1, .27) }
  if (c.sac === 'banane') { rbox(g, .3, .12, .1, .04, std('#1c1b22'), .05, 1.0, .3); box(g, .02, .02, .6, std('#111'), 0, 1.02, 0).rotation.set(0, Math.PI / 2, .5) }
  // le fil rouge au petit doigt
  if (fil) put(g, new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(.33, .75, 0), new T.Vector3(.42, .35, -.3), new T.Vector3(.2, .05, -.9), new T.Vector3(-.3, .02, -1.6)]), 30, .012, 5), em('#ff2a3a', 1.6))
  g.userData = { jambes, bras, tete, corps, cfg: c }
  return g
}

export function animer(p, pas, mv, t) { const U = p.userData; if (!U.jambes) return; const a = Math.sin(pas) * mv
  U.jambes[0].rotation.x = a * .7; U.jambes[1].rotation.x = -a * .7; U.bras[0].rotation.x = -a * .6; U.bras[1].rotation.x = a * .6; U.tete.position.y = 1.68 + Math.sin(t * 2) * .006 + Math.abs(a) * .01 }
