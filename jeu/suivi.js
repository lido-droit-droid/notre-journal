// Tuile du carnet visible seulement du côté de Lina : où en est la partie d'Evan (lu dans sa sauvegarde).
import { ctx } from './moteur.js?v=1797065730'
const NOMS = { gare: 'la gare', train: 'le métro', rue: 'la rue', ruelle: 'la ruelle', bar: 'le bar', salon: 'la salle pour se parler', maison: 'la maison', etage: 'l’étage de la maison', toit: 'le toit', arcade: 'la salle d’arcade', route: 'la route, en voiture', konbini: 'le konbini', resto: 'le resto', jardin: 'le jardin', serre: 'la serre', chambres: 'les chambres', poste: 'la poste', 'poste-int': 'la poste', falaise: 'la falaise', planetarium: 'le planétarium', 'planetarium-int': 'le planétarium', disquaire: 'le disquaire', cinema: 'le cinéma', 'salle-cine': 'la salle de cinéma', garage: 'le garage', galerie: 'la galerie', belvedere: 'le belvédère', sanctuaire: 'le sanctuaire', annee: 'la salle de l’année', adresses: 'les adresses' }
const n = o => Object.keys(o || {}).length
function quand(at) { if (!at) return 'jamais'; const d = new Date(at), m = Math.round((Date.now() - at) / 60000), h = d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }), j = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
  return (m < 2 ? 'à l’instant' : m < 60 ? `il y a ${m} min` : m < 1440 ? `il y a ${Math.round(m / 60)} h` : `il y a ${Math.round(m / 1440)} j`) + ` (${j} à ${h}, heure d’ici)` }
export async function suivi(C) {
  if (ctx.WHO !== 'lina') { C.innerHTML = ''; return }
  C.innerHTML = '<p class="aide">Je regarde…</p>'
  let d = null; try { const db = await ctx.base(); d = db && await db.collection('reglages').doc('jeu-evan').get() } catch (e) { }
  if (!d || !d.at) { C.innerHTML = '<div class="papier"><p>Pas encore de partie enregistrée de son côté, ou pas de réseau.</p></div>'; return }
  const L = [['Dernière sauvegarde', quand(d.at)], ['Il s’est arrêté ici', NOMS[d.lieu] || d.lieu || '?'], ['Argent', '¥' + (d.pieces || 0) * 5], ['Jours joués d’affilée', (d.serie || 0) + (d.serieMax ? ` (record ${d.serieMax})` : '')],
    ['Quêtes finies', n(d.fini)], ['Tampons de stations', n(d.tp)], ['Kanji vus', n(d.kanji && d.kanji.c)], ['Histoires de jazz entendues', n(d.anec)], ['Jeux d’arcade joués', n(d.arc && d.arc.j)], ['Énigmes', (d.e || []).length], ['Mystères', n(d.mys)], ['Succès', n(d.succ)]]
  C.innerHTML = `<p class="aide">Ce que dit sa sauvegarde. Elle ne dit pas combien de temps il a joué.</p><div class="papier">${L.map(([a, b]) => `<p style="display:flex;justify-content:space-between;gap:12px;margin:6px 0"><span>${a}</span><b style="text-align:right">${String(b).replace(/</g, '&lt;')}</b></p>`).join('')}</div>`
}
Object.assign(ctx, { suivi })
