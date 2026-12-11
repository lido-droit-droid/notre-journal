// Le 4x4 : rouler en ville, faire des livraisons pour gagner de l'argent, et partir en week-end (Kamakura, Hakone, Kyōto, Ōtsuchi).
// Un voyage se paie avec les pièces gagnées dans le jeu. Les week-ends faits sont gardés pour nous deux (collection jeu_weekends).
import { ctx } from './moteur.js?v=1797012004'
import { DESTINATIONS } from './paysages.js?v=1797012004'
const NOM = { lina: 'Lina', evan: 'Evan' }, esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const yen = p => '¥' + (p * 5).toLocaleString('fr-FR')
const lancer = async (id, t) => (await import('./conduite.js?v=1797012004')).lancer(id, t)
export function menu4x4(onglet = 'rouler') { const { va } = ctx.panneau('車 · LE 4x4', [['rouler', 'ROULER'], ['partir', 'PARTIR EN WEEK-END'], ['faits', 'NOS WEEK-ENDS']], async (k, C) => { const E = ctx.E()
  if (k === 'rouler') { const enCours = E.trajetPaye && DESTINATIONS[E.trajetPaye]
    C.innerHTML = `${enCours ? `<div class="papier"><small>EN ROUTE</small><p>Le voyage vers ${enCours.nom} n’est pas fini.</p></div><button type="button" class="gros" data-r>REPRENDRE LA ROUTE VERS ${enCours.nom}</button>` : ''}
      <button type="button" class="gros${enCours ? ' sec' : ''}" data-v>ROULER EN VILLE</button><p class="aide">La boucle de la ville, le pont et la côte. Gratuit.</p>
      <button type="button" class="gros sec" data-l>LES LIVRAISONS DU KONBINI</button><p class="aide">Mme Sato a des colis à livrer. Tous les 500 m, une livraison faite, ¥15 de gagnés, jusqu’à vingt livraisons par jour. Le pilote automatique marche aussi.</p>
      <div class="papier"><small>TA BOURSE</small><p style="font:600 20px -apple-system,sans-serif">${yen(E.pieces)}</p><small>On gagne aussi avec les énigmes de la ville, les mystères, les quêtes du jour et le billard.</small></div>`
    const R = C.querySelector('[data-r]'); if (R) R.onclick = () => { ctx.fermerPanneau(); lancer(E.trajetPaye) }
    C.querySelector('[data-v]').onclick = () => { ctx.fermerPanneau(); lancer(null) }; C.querySelector('[data-l]').onclick = () => { ctx.fermerPanneau(); lancer(null, true) }; return }
  if (k === 'partir') { C.innerHTML = `<p class="aide">Un week-end en voiture depuis Tokyo. Le voyage se paie une fois, avec ce qu’on a gagné dans le jeu. La route traverse la ville, l’autoroute et la campagne avant d’arriver. Ta bourse : ${yen(E.pieces)}.</p>` + Object.entries(DESTINATIONS).map(([id, d]) => { const ok = E.pieces >= d.prix, fait = E.cpt && E.cpt['weekend-' + id]; return `<div class="lv-sec"><b style="color:${d.couleur}">${d.kj} · ${d.nom} · ${d.km} KM${fait ? ' · ✓ DÉJÀ FAIT' : ''}</b><small>${esc(d.resume)}</small><button type="button" class="gros${ok ? '' : ' sec'}" data-p="${id}" ${ok ? '' : 'disabled'}>${ok ? 'PARTIR · ' + yen(d.prix) : 'IL MANQUE ' + yen(d.prix - E.pieces)}</button></div>` }).join('')
    C.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const d = DESTINATIONS[b.dataset.p]; if (E.pieces < d.prix) return; E.pieces -= d.prix; E.trajetPaye = b.dataset.p; ctx.gagner(0); ctx.sauver(); ctx.fermerPanneau(); lancer(b.dataset.p) }); return }
  if (k === 'faits') { const a = ((await ctx.donnees('jeu_weekends')) || []).filter(x => x && x.dest).sort((x, y) => y.at - x.at); C.innerHTML = `<div class="sons">${a.map(x => { const d = DESTINATIONS[x.dest] || {}; return `<div class="ligne"><b>${d.kj || ''} · ${d.nom || x.dest}</b><small>${NOM[x.by] || ''} · ${new Date(x.at).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' })}${x.faits && x.faits.length ? ' · ' + x.faits.map(esc).join(', ') : ''}</small></div>` }).join('') || '<p class="aide">Pas encore de week-end.</p>'}</div>` }
  }); if (onglet !== 'rouler') va(onglet) }
export function weekend(id) { const d = DESTINATIONS[id]; if (!d) return; const E = ctx.E(); const faits = new Set()
  ctx.panneau(d.kj + ' · LE WEEK-END À ' + d.nom, [['w', '']], (k, C) => {
    const des = () => { C.innerHTML = `<p class="aide">On y est. Trois choses à faire pendant le week-end.</p>${d.weekend.map(([n, kj, t], i) => `<div class="lv-sec"><b>${kj} · ${esc(n.toUpperCase())}</b>${faits.has(i) ? `<small style="color:#ddd">${esc(t)}</small>` : `<button type="button" class="gros sec" data-i="${i}">Y ALLER</button>`}</div>`).join('')}<button type="button" class="gros" data-h>RENTRER À LA MAISON</button>`
      C.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { faits.add(+b.dataset.i); ctx.sfx.clic(); if (faits.size === d.weekend.length) { ctx.gagner(10); ctx.banniere('週末 · WEEK-END COMPLET', d.nom + ' · +¥50', 'quete') } des() })
      C.querySelector('[data-h]').onclick = async () => { try { (await import('../lib.js?v=19')).add('jeu_weekends', { by: ctx.WHO, dest: id, faits: d.weekend.filter((_, i) => faits.has(i)).map(x => x[0]), at: Date.now() }) } catch (e) { } E.trajetPaye = null; ctx.sauver(); ctx.fermerPanneau(); const c = await import('./conduite.js?v=1797012004'); ctx.oublier('route'); c.lancer && 0; ctx.aller('garage', 'auto', ['車庫', 'LE GARAGE']) } }
    des() }) }
Object.assign(ctx, { menu4x4, weekend })
