// Nous deux : se parler (les mots restent écrits) et se donner rendez-vous dans la ville.
// Données : jeu_paroles { by, t, lieu, at }, jeu_rdv { by, lieu, quand, mot, at, rep, repAt, annule }
import { ctx, chaqueImage, ALLER } from './moteur.js?v=1797619980'

const MOI = ctx.WHO, LUI = MOI === 'lina' ? 'evan' : 'lina', NOM = { lina: 'Lina', evan: 'Evan' }
const LIEUX = [['maison', 'à la maison'], ['toit', 'sur le toit'], ['jardin', 'au jardin'], ['arcade', 'à la salle d’arcade'], ['lieu', 'au lieu d’Evan'], ['chambres', 'dans nos chambres'], ['rue', 'dans notre rue'], ['gare', 'à la gare'], ['bar', 'au kissa'], ['cinema', 'au cinéma'], ['salle-cine', 'dans la salle de cinéma'], ['disquaire', 'chez le disquaire'], ['planetarium-int', 'au planétarium'], ['belvedere', 'au belvédère'], ['sanctuaire', 'au sanctuaire'], ['galerie', 'à la galerie'], ['poste-int', 'à la poste'], ['konbini', 'au konbini'], ['garage', 'au garage'], ['falaise', 'à la cabine du vent'], ['cn-jeu', 'dans la chambre noire']]
const OU = Object.fromEntries(LIEUX)
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
let LIB = null; const lib = async () => LIB || (LIB = await import('../lib.js?v=19'))
const ajoute = async (c, d) => (await lib()).add(c, d), change = async (c, id, d) => (await lib()).update(c, id, d)
const ls = { get: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (e) { } } }

let PAR = [], RDV = [], ouvert = null
const heure = (ts, tz) => new Date(ts).toLocaleString('fr-FR', { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })
const deux = ts => `${heure(ts, 'Europe/Paris')} à Paris · ${new Date(ts).toLocaleTimeString('fr-FR', { timeZone: 'Asia/Tokyo', hour: '2-digit', minute: '2-digit' })} à Tokyo`
const aVenir = () => RDV.filter(r => !r.annule && r.quand > Date.now() - 3600e3).sort((a, b) => a.quand - b.quand)
const nonLus = () => PAR.filter(p => p.by === LUI && p.at > +(ls.get('nj-jeu-lu') || 0)).length

// ---- le panneau « nous deux » ----
export function nous(onglet = 'parler') {
  const { va } = ctx.panneau('話 · NOUS DEUX', [['parler', 'SE PARLER'], ['rdv', 'RENDEZ-VOUS']], (k, C) => { ouvert = { k, C }; k === 'rdv' ? rdv(C) : parler(C) }); if (onglet !== 'parler') va(onglet)
}
ctx.nous = nous

function parler(C) {
  ls.set('nj-jeu-lu', Date.now()); majPastille()
  const l = PAR.slice(-60)
  C.innerHTML = `<div class="np-fil">${l.length ? l.map(p => `<div class="np-m ${p.by === MOI ? 'moi' : 'lui'}"><p>${esc(p.t)}</p><small>${NOM[p.by]} · ${esc(OU[p.lieu] || '')} · ${new Date(p.at).toLocaleString('fr-FR', { timeZone: MOI === 'lina' ? 'Europe/Paris' : 'Asia/Tokyo', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small></div>`).join('') : `<p class="aide">Rien encore. Ce que tu écris ici reste, même si ${NOM[LUI]} n’est pas là. Si vous êtes au même endroit, ça s’affiche aussi en bulle au-dessus de ta tête.</p>`}</div>
  <div class="np-ecrire"><textarea id="npT" rows="2" maxlength="400" placeholder="Écrire à ${NOM[LUI]}"></textarea><button type="button" class="gros" id="npE">ENVOYER</button></div>`
  const f = C.querySelector('.np-fil'); f.scrollTop = f.scrollHeight
  C.querySelector('#npE').onclick = async e => { const t = C.querySelector('#npT').value.trim(); if (!t) return; e.target.disabled = true; ctx.sfx.clic()
    const d = { by: MOI, t: t.slice(0, 400), lieu: ctx.L ? ctx.L.id : '', at: Date.now() }; PAR.push({ ...d, id: 'local' + d.at }); dispatchEvent(new CustomEvent('nj-parole', { detail: d }))
    try { await ajoute('jeu_paroles', d) } catch (x) { } parler(C) }
}

function rdv(C) {
  const l = aVenir(), dm = new Date(); dm.setDate(dm.getDate() + 1); dm.setHours(20, 0, 0, 0); const z = n => String(n).padStart(2, '0'), defaut = `${dm.getFullYear()}-${z(dm.getMonth() + 1)}-${z(dm.getDate())}T20:00`
  C.innerHTML = `${l.length ? l.map(r => { const moi = r.by === MOI, passe = r.quand < Date.now()
      return `<div class="lv-sec"><b>${passe ? 'C’ÉTAIT' : 'RENDEZ-VOUS'} ${esc((OU[r.lieu] || '').toUpperCase())}</b><small>${esc(deux(r.quand))}</small>${r.mot ? `<div class="papier"><p>${esc(r.mot)}</p><small>${NOM[r.by]}</small></div>` : ''}
      <small>${r.rep === 'oui' ? (moi ? NOM[LUI] + ' y sera.' : 'Tu as dit que tu y serais.') : r.rep === 'non' ? (moi ? NOM[LUI] + ' ne pourra pas.' : 'Tu as dit que tu ne pourrais pas.') + (r.repMot ? ' « ' + esc(r.repMot) + ' »' : '') : moi ? 'Pas encore de réponse.' : ''}</small>
      ${!moi && !r.rep ? `<button type="button" class="gros" data-oui="${r.id}">J’Y SERAI</button><button type="button" class="gros sec" data-non="${r.id}">JE PEUX PAS</button>` : ''}
      <button type="button" class="gros sec" data-y="${r.lieu}">Y ALLER</button>${moi ? `<button type="button" class="gros sec" data-a="${r.id}">ANNULER</button>` : ''}</div>` }).join('') : `<p class="aide">Pas de rendez-vous pour l’instant.</p>`}
    <div class="lv-sec"><b>DONNER RENDEZ-VOUS À ${NOM[LUI].toUpperCase()}</b><small>Où</small><select id="nrL" class="lv-q">${LIEUX.map(([id, n]) => `<option value="${id}">${n}</option>`).join('')}</select>
    <small>Quand (à l’heure de ton téléphone)</small><input type="datetime-local" id="nrQ" class="lv-q" value="${defaut}"><small id="nrV"></small>
    <small>Un mot (facultatif)</small><textarea id="nrM" rows="2" maxlength="300"></textarea><button type="button" class="gros" id="nrE">DONNER RENDEZ-VOUS</button></div>`
  const q = C.querySelector('#nrQ'), vv = () => { const t = new Date(q.value).getTime(); C.querySelector('#nrV').textContent = t ? deux(t) : '' }; q.oninput = vv; vv()
  C.querySelector('#nrE').onclick = async e => { const t = new Date(q.value).getTime(); if (!t || t < Date.now()) { C.querySelector('#nrV').textContent = 'Choisis un moment à venir.'; return } e.target.disabled = true; ctx.sfx.clic()
    try { await ajoute('jeu_rdv', { by: MOI, lieu: C.querySelector('#nrL').value, quand: t, mot: C.querySelector('#nrM').value.trim().slice(0, 300), at: Date.now() }) } catch (x) { e.target.disabled = false; return } await charger(); rdv(C) }
  C.querySelectorAll('[data-oui]').forEach(b => b.onclick = async () => { b.disabled = true; try { await change('jeu_rdv', b.dataset.oui, { rep: 'oui', repAt: Date.now() }) } catch (x) { } await charger(); rdv(C) })
  C.querySelectorAll('[data-non]').forEach(b => b.onclick = () => ctx.demander('Un mot pour proposer autre chose ?', () => true, async () => { const t = (document.querySelector('#dIn') || {}).value || ''; document.querySelector('#dlg').classList.remove('on'); try { await change('jeu_rdv', b.dataset.non, { rep: 'non', repMot: t.trim().slice(0, 200), repAt: Date.now() }) } catch (x) { } await charger(); nous('rdv') }))
  C.querySelectorAll('[data-a]').forEach(b => b.onclick = async () => { if (b.textContent !== 'APPUIE ENCORE') { b.textContent = 'APPUIE ENCORE'; return } try { await change('jeu_rdv', b.dataset.a, { annule: true }) } catch (x) { } await charger(); rdv(C) })
  C.querySelectorAll('[data-y]').forEach(b => b.onclick = () => { ctx.fermerPanneau(); ctx.aller(b.dataset.y, 'debut', ['約束 · RENDEZ-VOUS', (OU[b.dataset.y] || '').toUpperCase()]) })
}

// ---- les annonces : un rendez-vous proposé, un rendez-vous qui approche, des mots non lus ----
const BC = document.createElement('button'); BC.type = 'button'; BC.id = 'bChat'; BC.setAttribute('aria-label', 'Nous deux, se parler'); BC.innerHTML = '話<i></i>'; document.body.appendChild(BC); BC.onclick = () => { ctx.sfx && ctx.sfx.clic(); ctx.nous && ctx.nous() }
function majPastille() { const n = nonLus(), b = document.querySelector('#bCarnet'); if (b) b.classList.toggle('pastille', n > 0); BC.querySelector('i').textContent = n ? (n > 9 ? '9+' : n) : ''; BC.classList.toggle('nouveau', n > 0) }
const vus = JSON.parse(ls.get('nj-jeu-rdv-vus') || '{}')
function annonces() {
  for (const r of aVenir()) {
    if (r.by === LUI && !r.rep && !vus['p' + r.id]) { vus['p' + r.id] = 1; ls.set('nj-jeu-rdv-vus', JSON.stringify(vus)); ctx.banniere('約束 · ' + NOM[LUI].toUpperCase() + ' TE DONNE RENDEZ-VOUS', (OU[r.lieu] || '') + ', ' + heure(r.quand, MOI === 'lina' ? 'Europe/Paris' : 'Asia/Tokyo'), 'quete'); setTimeout(() => nous('rdv'), 2500); return }
    if (r.by === MOI && r.rep && !vus['r' + r.id]) { vus['r' + r.id] = 1; ls.set('nj-jeu-rdv-vus', JSON.stringify(vus)); ctx.banniere('約束 · RÉPONSE DE ' + NOM[LUI].toUpperCase(), r.rep === 'oui' ? NOM[LUI] + ' y sera' : NOM[LUI] + ' ne pourra pas', 'quete'); return }
    const dans = r.quand - Date.now()
    if (dans < 15 * 6e4 && dans > -30 * 6e4 && !vus['b' + r.id] && r.rep !== 'non') { vus['b' + r.id] = 1; ls.set('nj-jeu-rdv-vus', JSON.stringify(vus)); ctx.banniere('約束 · ' + (dans > 0 ? 'DANS ' + Math.max(1, Math.round(dans / 6e4)) + ' MIN' : 'C’EST L’HEURE'), 'Rendez-vous ' + (OU[r.lieu] || ''), 'quete'); if (!(ctx.L && ctx.L.id === r.lieu)) setTimeout(() => ctx.dire(['Le rendez-vous, c’est ' + (OU[r.lieu] || 'là-bas') + '. Le bouton « Y aller » est dans Nous deux.']), 2000); return }
  }
}
async function charger() { const [a, b] = await Promise.all([ctx.donnees('jeu_paroles'), ctx.donnees('jeu_rdv')]); if (a) PAR = a.filter(p => p && p.t).sort((x, y) => x.at - y.at); if (b) RDV = b; majPastille() }
;(async () => { await charger(); setTimeout(annonces, 6000)
  const db = await ctx.basePrete(); if (!db) return
  db.collection('jeu_paroles').onSnapshot(s => { const avant = new Set(PAR.map(p => p.at + p.by)); PAR = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(p => p && p.t).sort((x, y) => x.at - y.at)
    for (const p of PAR) if (!avant.has(p.at + p.by) && p.by === LUI && Date.now() - p.at < 120000) { dispatchEvent(new CustomEvent('nj-parole', { detail: p })); if (!(ouvert && ouvert.k === 'parler' && document.querySelector('#panneau.on'))) ctx.banniere('話 · ' + NOM[LUI].toUpperCase(), p.t.slice(0, 70), 'ok') }
    majPastille(); if (ouvert && ouvert.k === 'parler' && document.querySelector('#panneau.on') && ouvert.C.isConnected) parler(ouvert.C) }, () => { })
  db.collection('jeu_rdv').onSnapshot(s => { RDV = s.docs.map(d => ({ id: d.id, ...d.data() })); annonces() }, () => { })
})()
let tA = 0; chaqueImage(dt => { tA += dt; if (tA > 30) { tA = 0; annonces() } })
ALLER.push(L => { const r = aVenir().find(x => x.lieu === L.id && Math.abs(x.quand - Date.now()) < 45 * 6e4 && x.rep !== 'non'); if (r && !vus['l' + r.id]) { vus['l' + r.id] = 1; ls.set('nj-jeu-rdv-vus', JSON.stringify(vus)); setTimeout(() => ctx.banniere('約束 · TU ES AU RENDEZ-VOUS', 'Si ' + NOM[LUI] + ' arrive, tu ' + (LUI === 'evan' ? 'le' : 'la') + ' verras ici', 'quete'), 1500) } })
