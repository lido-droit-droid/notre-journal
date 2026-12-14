// Le gâteau des 6 mois, sur la table basse de la cuisine : une bougie chacun, à souffler.
// Chacun voit si l'autre a soufflé la sienne (reglages/jeu-bougie). Pas de notification.
import * as T from 'three'
import { std, cyl, sph, grp, tex, plane, lum } from './kit.js?v=1797227487'
export function gateau(g, ctx, x = 2.6, z = -1.6) {
  const MOI = ctx.WHO === 'lina' ? 'lina' : 'evan', LUI = MOI === 'lina' ? 'evan' : 'lina', NOM = { lina: 'Lina', evan: 'Evan' }
  const G = grp(g, x, .38, z); G.scale.setScalar(1.5)
  cyl(G, .3, .3, .015, std('#f4f1ea', { roughness: .3 }), 0, .008, 0, 32)
  cyl(G, .22, .22, .13, std('#f6ecd9', { roughness: .8 }), 0, .08, 0, 32)
  cyl(G, .225, .225, .025, std('#e8263a', { roughness: .6 }), 0, .075, 0, 32)
  const des = plane(G, .3, .3, tex(256, 256, (c, w, h) => { c.clearRect(0, 0, w, h); c.fillStyle = '#c8201c'; c.font = '700 96px Georgia,serif'; c.textAlign = 'center'; c.fillText('6', w / 2, 130); c.font = '400 40px Georgia,serif'; c.fillText('mois', w / 2, 180) }), 0, .147, 0)
  des.rotation.x = -Math.PI / 2
  for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; sph(G, .022, std('#c8201c', { roughness: .4 }), Math.cos(a) * .185, .155, Math.sin(a) * .185) }
  const B = {}
  for (const [w, bx, col] of [['evan', .09, '#3b5fa8'], ['lina', -.09, '#e8263a']]) {
    cyl(G, .011, .011, .13, std(col, { roughness: .5 }), bx, .21, -.1, 10)
    const f = sph(G, .02, new T.MeshBasicMaterial({ color: '#ffb84a' }), bx, .3, -.1); f.scale.set(1, 1.7, 1)
    const l = lum(G, '#ffb060', .9, 2.2, bx, .34, -.1)
    const fu = sph(G, .03, new T.MeshBasicMaterial({ color: '#cfcfd6', transparent: true, opacity: 0 }), bx, .3, -.1)
    B[w] = { f, l, fu, eteinte: false, t0: 0 }
  }
  const etat = { evan: 0, lina: 0 }
  const lire = () => { try { return JSON.parse(localStorage.getItem('nj-bougie') || '{}') } catch (e) { return {} } }
  const applique = (t = 0) => { for (const w of ['evan', 'lina']) if (etat[w] && !B[w].eteinte) { B[w].eteinte = true; B[w].t0 = t || -9 } }
  Object.assign(etat, lire()); applique()
  async function synchro() { const R = await ctx.donnees('reglages'); const d = R && R.find(r => r.id === 'jeu-bougie'); if (d) { for (const w of ['evan', 'lina']) if (d[w]) etat[w] = d[w]; applique() } }
  async function souffler(t) {
    if (etat[MOI]) return ctx.dire([etat[LUI] ? 'Les deux bougies sont soufflées.' : `Ta bougie est soufflée. Celle de ${NOM[LUI]} brûle encore.`])
    etat[MOI] = Date.now(); try { localStorage.setItem('nj-bougie', JSON.stringify(etat)) } catch (e) { }
    B[MOI].eteinte = true; B[MOI].t0 = temps
    ;[1175, 988, 784].forEach((f, i) => ctx.bip && ctx.bip(f, i * .12, .25, .03))
    ctx.dire(['Tu souffles ta bougie.', etat[LUI] ? `${NOM[LUI]} a déjà soufflé la sienne.` : `Celle de ${NOM[LUI]} brûle encore.`])
    try { const db = await ctx.base(); if (db) await db.collection('reglages').doc('jeu-bougie').set({ ...etat }) } catch (e) { }
  }
  let temps = 0
  return {
    chose: { x, z: z + 1.0, r: .9, get lab() { return etat[MOI] ? 'LE GÂTEAU' : 'SOUFFLER TA BOUGIE' }, aide: 'nos 6 mois', act: () => souffler() },
    entrer: synchro,
    update(dt, t) { temps = t
      for (const w of ['evan', 'lina']) { const b = B[w]
        if (!b.eteinte) { const k = 1 + Math.sin(t * 11 + (w === 'lina' ? 2 : 0)) * .12 + Math.sin(t * 23) * .06; b.f.scale.set(k, 1.7 * k, k); b.l.intensity = .9 * k; continue }
        const a = Math.min(1, Math.max(0, (t - b.t0) / 1.6)); b.f.visible = false; b.l.intensity = 0
        b.fu.material.opacity = b.t0 < 0 ? 0 : .5 * (1 - a) * (a > 0 ? 1 : 0); b.fu.position.y = .3 + a * .35; b.fu.scale.setScalar(1 + a * 2.5) } }
  }
}
