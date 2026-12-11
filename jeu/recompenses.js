// Les récompenses visibles : des vêtements et des objets qui se débloquent en réussissant des choses précises (énigmes de jazz, de rap,
// la cuisine, le jardin, le billard, le saxophone, le kissa). Ils apparaissent ensuite dans le miroir (E.deb, comme la machine à capsules).
import { ctx } from './moteur.js?v=1797023964'
const lsj = k => { try { return JSON.parse(localStorage.getItem(k)) } catch (e) { return null } }
let cuisineFaites = 0
async function majCuisine() { try { const a = await ctx.donnees('trouvailles'); const S = ['love-supreme', 'countdown', 'epices', 'mojo', 'detroit-313', 'house', 'vitesse', 'round-midnight']; cuisineFaites = new Set((a || []).filter(f => f && f.by === ctx.WHO && S.includes(f.sid)).map(f => f.sid)).size } catch (e) { } }
const en = p => Object.keys((ctx.E() || {}).en2 || {}).filter(id => id.startsWith(p)).length
export const RECOMPENSES = [
  ['tete', 'pork pie', 'Le chapeau pork pie', 'Le chapeau des jazzmen, celui de Lester Young.', 'Trouver certaines énigmes de la ville', () => [en('j'), 3]],
  ['cou', 'saxophone', 'Le saxophone ténor', 'À porter en bandoulière, partout.', 'Trouver encore plus de ces énigmes', () => [en('j'), 10]],
  ['sac', 'étui à saxo', 'L’étui à saxophone', 'Pour aller au jam avec.', 'Jouer 3 fois au jam du jeudi', () => [(ctx.E().cpt || {}).jam || 0, 3]],
  ['tete', 'casque studio', 'Le casque de studio', 'Blanc, fermé, pour écouter les basses.', 'Trouver d’autres énigmes de la ville', () => [en('h'), 5]],
  ['cou', 'vinyle', 'Un vinyle', 'Porté comme un pendentif.', 'Mettre 5 disques sur la platine du kissa', () => [(ctx.E().cpt || {})['kissa-disque'] || 0, 5]],
  ['haut', 'costume', 'La veste de costume', 'Chemise blanche, cravate fine, pour les soirées de ton lieu.', 'Résoudre les 8 énigmes de la cuisine', () => [cuisineFaites, 8]],
  ['haut', 'haori', 'Le haori', 'La veste longue qu’on porte par-dessus le kimono.', 'Réussir 3 missions du jardin', () => { const J = lsj('nj-jeu-jardin'); return [J && J.M ? Object.keys(J.M).length : 0, 3] }],
  ['hautC', '#0e1e3a', 'Le bleu nuit de Blue Note', 'Une couleur pour tes habits.', 'Battre le patron au billard', () => { const B = lsj('nj-billard'); return [B && B.contre && B.contre.patron ? B.contre.patron.v : 0, 1] }],
  ['lunettes', 'cœur', 'Les lunettes en cœur', 'Elles étaient dans la machine à capsules.', 'Trouver 30 énigmes de la ville', () => [Object.keys((ctx.E() || {}).en2 || {}).length, 30]]
]
function verifier(annonce = true) { const E = ctx.E(); if (!E) return; E.deb = E.deb || {}; let n = 0
  for (const [k, v, nom, , quoi, f] of RECOMPENSES) { const key = k + ':' + v; if (E.deb[key]) continue; let r; try { r = f() } catch (e) { continue } if (r[0] >= r[1]) { E.deb[key] = Date.now(); n++; if (annonce) setTimeout(() => ctx.banniere('褒美 · RÉCOMPENSE', nom + ' · dans le miroir', 'ok'), 800 * n) } }
  if (n && ctx.sauver) ctx.sauver() }
setTimeout(async () => { await majCuisine(); verifier(false) }, 4000)
setInterval(verifier, 6000); setInterval(majCuisine, 90000)
export function recompenses(C) { const E = ctx.E() || {}; E.deb = E.deb || {}
  C.innerHTML = `<p class="aide">Des vêtements qui se gagnent en réussissant des choses précises. Une fois gagnés, ils sont dans le miroir.</p><div class="sons">${RECOMPENSES.map(([k, v, nom, desc, quoi, f]) => { const ok = !!E.deb[k + ':' + v]; let r = [0, 1]; try { r = f() } catch (e) { } return `<div class="ligne" style="${ok ? '' : 'opacity:.75'}"><b>${ok ? '✓ ' : '🔒 '}${nom}</b><small>${ok ? desc : quoi + ' · ' + Math.min(r[0], r[1]) + ' / ' + r[1]}</small></div>` }).join('')}</div><button type="button" class="gros sec" data-m>LE MIROIR</button>`
  C.querySelector('[data-m]').onclick = () => { document.querySelectorAll('#carnet').forEach(c => c.classList.remove('on')); window.__jeu && window.__jeu.miroir() } }
Object.assign(ctx, { recompenses, recompensesListe: RECOMPENSES })
