// Le gâteau des 6 mois, sur la table basse de la cuisine : une bougie chacun, à souffler.
// On les souffle ensemble : chacun dit qu'il est prêt, et quand les deux le sont, un compte à rebours part des deux côtés.
// Le vœu de chacun reste sur son téléphone, il n'est jamais envoyé. Pas de notification.
import * as T from 'three'
import { std, cyl, sph, grp, tex, plane, lum } from './kit.js?v=1797620459'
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
  const DOC = 'jeu-bougie3', VALIDE = 30 * 60000, PRET = MOI === 'lina' ? 'PRÊTE' : 'PRÊT'
  let D = { pret: {}, souffle: 0 }, temps = 0, O = null, minuteur = null, fait = false
  const voeu = () => { try { return localStorage.getItem('nj-voeu-6') || '' } catch (e) { return '' } }
  const pretRecent = w => D.pret && D.pret[w] && Math.abs(Date.now() - D.pret[w]) < VALIDE
  const ecrire = async () => { try { const db = await ctx.base(); if (db) await db.collection('reglages').doc(DOC).set({ pret: D.pret || {}, souffle: D.souffle || 0 }) } catch (e) { } }
  function eteindre(anim) { if (fait) return; fait = true; for (const w of ['evan', 'lina']) { B[w].eteinte = true; B[w].t0 = anim ? temps : -9 }
    if (anim) { [1175, 988, 784].forEach((f, i) => ctx.bip && ctx.bip(f, i * .12, .25, .03)); fermer(); ctx.dire(['Vous avez soufflé les bougies ensemble.', voeu() ? 'Ton vœu est gardé sur ton téléphone.' : '6 mois.']) } }
  // Dès que les deux ont appuyé, chacun calcule la même heure de soufflage (le dernier appui + 5 s) : pas besoin de se coordonner,
  // et ça marche même si les horloges des deux téléphones sont décalées de quelques secondes.
  let debut = true
  function recu() {
    const deux = D.pret && D.pret[MOI] && D.pret[LUI] && Math.abs(D.pret[MOI] - D.pret[LUI]) < VALIDE && Math.abs(Date.now() - Math.max(D.pret[MOI], D.pret[LUI])) < VALIDE
    if (deux && !D.souffle) D.souffle = Math.max(D.pret[MOI], D.pret[LUI]) + 5000
    if (D.souffle) { const reste = D.souffle - Date.now()
      if (reste <= 0) { eteindre(!(debut && reste < -60000)); debut = false; return }
      if (!minuteur) { minuteur = setInterval(() => { const r = D.souffle - Date.now(); if (r <= 0) { clearInterval(minuteur); minuteur = null; eteindre(true) } else dessiner() }, 200) } }
    debut = false; dessiner() }
  ;(async () => { const db = await ctx.basePrete(); if (!db) return; db.collection('reglages').onSnapshot(sn => { const d = sn.docs.find(x => x.id === DOC); if (d) { const v = d.data(); D = { pret: v.pret || {}, souffle: v.souffle || 0 }; recu() } }, () => { }) })()
  function fermer() { if (O) { O.remove(); O = null } }
  function dessiner() { if (!O) return; const st = O.querySelector('[data-st]'), bt = O.querySelector('[data-pret]')
    if (D.souffle && D.souffle > Date.now()) { st.textContent = String(Math.ceil((D.souffle - Date.now()) / 1000)); st.style.cssText = 'font:700 64px Georgia,serif;text-align:center;margin:8px 0'; bt.style.display = 'none'; return }
    st.style.cssText = 'font:400 14px/1.5 -apple-system,sans-serif;color:#555;margin:10px 0'
    st.textContent = pretRecent(MOI) ? (pretRecent(LUI) ? '' : `Tu attends ${NOM[LUI]}. Les bougies se soufflent quand vous êtes là tous les deux.`) : (pretRecent(LUI) ? `${NOM[LUI]} t’attend pour souffler.` : `${NOM[LUI]} n’a pas encore appuyé de son côté.`)
    bt.style.display = pretRecent(MOI) ? 'none' : 'block' }
  function ouvrir() {
    if (fait) return ctx.dire(['Les bougies sont soufflées.', voeu() ? 'Ton vœu est gardé sur ton téléphone.' : '6 mois.'])
    fermer(); O = document.createElement('div')
    O.style.cssText = 'position:fixed;z-index:8000;top:calc(0px + env(safe-area-inset-top));bottom:calc(0px + env(safe-area-inset-bottom));left:calc(0px + env(safe-area-inset-left));right:calc(0px + env(safe-area-inset-right));display:flex;align-items:center;justify-content:center;padding:16px;background:#05040bcc;box-sizing:border-box'
    O.innerHTML = `<div style="width:100%;max-width:420px;max-height:100%;overflow:auto;background:#f3f1ec;color:#1b1a1f;border-radius:14px;padding:18px;box-sizing:border-box"><div style="display:flex;justify-content:space-between;align-items:center"><small style="font:600 11px ui-monospace,monospace;letter-spacing:.12em;color:#888">NOS 6 MOIS</small><button type="button" data-x aria-label="Fermer" style="border:0;background:none;font:400 22px sans-serif;color:#888;padding:4px 8px">×</button></div>
      <p style="font:400 16px/1.5 Georgia,serif;margin:8px 0 6px">Fais un vœu avant de souffler.</p>
      <textarea data-v rows="3" placeholder="Ton vœu" style="width:100%;box-sizing:border-box;border:1px solid #cfcabd;border-radius:10px;padding:10px;font:400 16px/1.4 Georgia,serif;background:#fff;color:#1b1a1f;resize:none"></textarea>
      <p style="font:400 12px/1.4 -apple-system,sans-serif;color:#777;margin:6px 0 0">Il reste sur ton téléphone. ${NOM[LUI]} ne le verra pas.</p>
      <p data-st></p>
      <button type="button" data-pret style="display:block;width:100%;padding:13px;border-radius:10px;border:0;background:#e8263a;color:#fff;font:600 12px -apple-system,sans-serif;letter-spacing:.1em">JE SUIS ${PRET} À SOUFFLER</button></div>`
    document.body.appendChild(O)
    const ta = O.querySelector('[data-v]'); ta.value = voeu(); ta.oninput = () => { try { localStorage.setItem('nj-voeu-6', ta.value) } catch (e) { } }
    O.querySelector('[data-x]').onclick = fermer
    O.querySelector('[data-pret]').onclick = () => { D.pret = { ...(D.pret || {}), [MOI]: Date.now() }; D.souffle = 0; recu(); ecrire() }
    dessiner() }
  return {
    chose: { x, z: z + 1.0, r: .9, get lab() { return fait ? 'LE GÂTEAU' : 'SOUFFLER LES BOUGIES' }, aide: 'nos 6 mois', act: ouvrir },
    entrer() { },
    update(dt, t) { temps = t
      for (const w of ['evan', 'lina']) { const b = B[w]
        if (!b.eteinte) { const k = 1 + Math.sin(t * 11 + (w === 'lina' ? 2 : 0)) * .12 + Math.sin(t * 23) * .06; b.f.scale.set(k, 1.7 * k, k); b.l.intensity = .9 * k; continue }
        const a = Math.min(1, Math.max(0, (t - b.t0) / 1.6)); b.f.visible = false; b.l.intensity = 0
        b.fu.material.opacity = b.t0 < 0 ? 0 : .5 * (1 - a); b.fu.position.y = .3 + a * .35; b.fu.scale.setScalar(1 + a * 2.5) } }
  }
}
