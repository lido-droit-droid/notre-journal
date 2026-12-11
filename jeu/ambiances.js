// La musique d'ici : dans n'importe quel lieu du jeu, on choisit la musique qui y joue (un morceau, quelques-uns, ou toute notre musique),
// qu'elle reste toujours la même ou qu'elle change. Deux façons d'écouter :
//  ensemble : le choix est commun, et la musique suit l'horloge, donc on entend le même morceau au même moment quand on est là tous les deux ;
//  chacun la sienne : le choix ne vaut que sur ce téléphone, chacun écoute ce qu'il veut.
import { ctx, ALLER } from './moteur.js?v=1797012561'
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const lsg = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch (e) { return d } }, lss = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch (e) { } }
const cle = t => String(t.id || ((t.artist || '') + '|' + (t.title || '')).toLowerCase())
const PLAGE = 4 * 60e3 // en écoute commune, le morceau change toutes les 4 minutes sur l'horloge
let COMMUN = {}, ici = null, enCours = null
export const facon = () => lsg('nj-jeu-ecoute', 'ensemble')
const perso = () => lsg('nj-jeu-ambiances-' + ctx.WHO, {})
export const ambianceDe = id => (facon() === 'ensemble' ? COMMUN : perso())[id] || null
;(async () => { const db = await ctx.base(); if (!db) { COMMUN = lsg('nj-jeu-ambiances', {}); return } db.collection('reglages').onSnapshot(s => { const d = s.docs.find(x => x.id === 'jeu-ambiances'); const v = d ? d.data() : {}; COMMUN = v.lieux || {}; lss('nj-jeu-ambiances', COMMUN); if (facon() === 'ensemble' && ctx.L) appliquer(ctx.L.id, true) }, () => { }) })()
async function enregistrer(id, a) { if (facon() === 'ensemble') { if (a) COMMUN[id] = a; else delete COMMUN[id]; lss('nj-jeu-ambiances', COMMUN); const db = await ctx.base(); if (db) db.collection('reglages').doc('jeu-ambiances').set({ lieux: COMMUN, at: Date.now(), by: ctx.WHO }).catch(() => { }) }
  else { const p = perso(); if (a) p[id] = a; else delete p[id]; lss('nj-jeu-ambiances-' + ctx.WHO, p) } }
async function morceaux(a) { const S = (await ctx.nosSons()) || []; if (a.tout) return S; const m = new Map(S.map(t => [cle(t), t])); return (a.cles || []).map(k => m.get(k)).filter(Boolean) }
async function appliquer(id, force) { const a = ambianceDe(id), sig = a ? id + JSON.stringify(a) + facon() : ''
  if (!a) { if (enCours && ctx.stopMusique) ctx.stopMusique(); enCours = null; ici = null; return }
  if (!force && sig === ici) return; ici = sig; let l = await morceaux(a); if (!l.length) return
  if (facon() === 'ensemble') { const n = Math.floor(Date.now() / PLAGE), i = a.mode === 'fixe' ? 0 : n % l.length, dec = (Date.now() % PLAGE) / 1000
    l = a.mode === 'fixe' ? [l[0]] : l.slice(i).concat(l.slice(0, i)); enCours = sig; await ctx.jouerListe(l, 0)
    // se caler sur l'horloge commune
    const s = ctx.sonActuel && ctx.sonActuel(); if (s) { const cale = () => { const d = s.duration || 0; s.currentTime = a.mode === 'fixe' && d ? (Date.now() / 1000) % d : d ? Math.min(dec, Math.max(0, d - 5)) : dec }; setTimeout(cale, 1500) } }
  else { if (a.mode !== 'fixe') l = l.slice().sort(() => Math.random() - .5); else l = [l[0]]; enCours = sig; await ctx.jouerListe(l, 0) } }
ALLER.push(L => { setTimeout(() => { if (ambianceDe(L.id)) appliquer(L.id); else if (enCours) { ctx.stopMusique && ctx.stopMusique(); enCours = null; ici = null } }, 400) })

export function musiqueIci(C0) { const L = ctx.L; if (!L) return; const nom = (L.nom && L.nom[1]) || 'ici'
  const rendu = async C => { const a = ambianceDe(L.id), S = (await ctx.nosSons()) || [], choisis = new Set(a && !a.tout ? a.cles || [] : []); let mode = a ? a.mode : 'fixe', tout = !!(a && a.tout)
    const des = () => { C.innerHTML = `<p class="aide">La musique qui joue ${esc(nom.toLowerCase())}, chaque fois qu’on y entre.</p>
      <div class="lv-sec"><b>COMMENT ON ÉCOUTE</b><div class="puces"><button type="button" data-f="ensemble" class="${facon() === 'ensemble' ? 'on' : ''}">ENSEMBLE</button><button type="button" data-f="chacun" class="${facon() === 'chacun' ? 'on' : ''}">CHACUN LA SIENNE</button></div><small>${facon() === 'ensemble' ? 'Le choix est le même pour nous deux. Quand on est dans le jeu en même temps, on entend le même morceau au même moment.' : 'Ce que tu choisis ne vaut que pour toi. L’autre écoute ce qu’il veut de son côté.'}</small></div>
      <div class="lv-sec"><b>LA MUSIQUE</b><div class="puces"><button type="button" data-m="fixe" class="${mode === 'fixe' ? 'on' : ''}">TOUJOURS LA MÊME</button><button type="button" data-m="change" class="${mode === 'change' ? 'on' : ''}">ELLE CHANGE</button></div><small>${mode === 'fixe' ? 'Le premier morceau choisi tourne en boucle.' : 'Les morceaux choisis passent l’un après l’autre, dans le désordre.'}</small>${mode === 'change' ? `<div class="puces"><button type="button" data-t class="${tout ? 'on' : ''}">TOUTE NOTRE MUSIQUE</button></div>` : ''}</div>
      ${tout && mode === 'change' ? '' : `<p class="aide">${choisis.size ? choisis.size + ' choisi' + (choisis.size > 1 ? 's' : '') : 'Touche les morceaux à mettre ici.'}</p><div class="pochettes">${S.map((t, i) => `<button type="button" data-i="${i}" style="${choisis.has(cle(t)) ? 'outline:3px solid #ff2a3a;outline-offset:-3px' : ''}"><span style="background-image:url('${esc(t.art || '')}')"></span><b>${esc(t.title)}</b><small>${esc(t.artist || '')}</small></button>`).join('')}</div>`}
      <button type="button" class="gros" id="aOk">METTRE CETTE MUSIQUE ${esc(nom.toUpperCase())}</button>${a ? '<button type="button" class="gros sec" id="aX">PLUS DE MUSIQUE ICI</button>' : ''}`
      C.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { lss('nj-jeu-ecoute', b.dataset.f); ici = null; rendu(C) })
      C.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { mode = b.dataset.m; if (mode === 'fixe') tout = false; des() })
      const T = C.querySelector('[data-t]'); if (T) T.onclick = () => { tout = !tout; des() }
      C.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const k = cle(S[+b.dataset.i]); if (mode === 'fixe') { choisis.clear(); choisis.add(k) } else choisis.has(k) ? choisis.delete(k) : choisis.add(k); des() })
      C.querySelector('#aOk').onclick = async () => { if (!tout && !choisis.size) return ctx.banniere('LA MUSIQUE D’ICI', 'Choisis au moins un morceau.'); await enregistrer(L.id, { mode, tout: mode === 'change' && tout, cles: [...choisis], by: ctx.WHO, at: Date.now() }); ici = null; appliquer(L.id, true); ctx.banniere('♪ ' + nom, mode === 'fixe' ? 'Cette musique reste ici.' : 'La musique d’ici change.', 'ok'); rendu(C) }
      const X = C.querySelector('#aX'); if (X) X.onclick = async () => { await enregistrer(L.id, null); ici = null; if (enCours) { ctx.stopMusique && ctx.stopMusique(); enCours = null } rendu(C) } }
    des() }
  if (C0) return rendu(C0); ctx.panneau('♪ · LA MUSIQUE D’ICI', [['a', '']], (k, C) => rendu(C)) }
Object.assign(ctx, { musiqueIci, ambianceDe })
