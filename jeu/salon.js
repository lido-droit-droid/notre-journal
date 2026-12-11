// La salle pour se parler (話し合いの部屋) : une pièce calme, deux coussins face à face, un thé.
// Chacun vient s'asseoir ; quand l'autre est assis aussi, on le voit sur son coussin.
// Des outils pour dire les non-dits sans se blesser : la communication non violente (observation, sentiment, besoin, demande),
// écouter et reformuler avant de répondre, le bâton de parole, la pause quand ça monte trop, respirer, ce qui va bien.
// Elle aide à se parler, elle ne remplace pas une thérapie.
import * as T from 'three'
import { enregistrer, scene, ctx } from './moteur.js?v=1797024382'
import { std, box, cyl, sph, grp, lum, piece } from './kit.js?v=1797024382'
import { poutres, fenetreJa, lanterne, soleilAuSol, tapisZen, tableBasseNoire } from './kit-ja.js?v=1797024382'
const TZ = w => w === 'evan' ? 'Asia/Tokyo' : 'Europe/Paris', NOM = { lina: 'Lina', evan: 'Evan' }, MOI = () => ctx.WHO, AUTRE = () => ctx.WHO === 'lina' ? 'evan' : 'lina'
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const lib = () => import('../lib.js?v=19')
const ajoute = async (c, d) => (await lib()).add(c, d), maj = async (c, id, d) => (await lib()).update(c, id, d)
const lire = async c => ((await ctx.donnees(c)) || []).filter(x => x && !x.hidden)
const quand = t => new Date(t).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: ctx.WHO === 'evan' ? 'Asia/Tokyo' : 'Europe/Paris' })
const SENTIMENTS = ['triste', 'blessé·e', 'seul·e', 'inquiet·e', 'en colère', 'frustré·e', 'déçu·e', 'perdu·e', 'fatigué·e', 'honteux·se', 'jaloux·se', 'impuissant·e', 'soulagé·e', 'reconnaissant·e', 'touché·e', 'confus·e']
const BESOINS = ['être écouté·e', 'être compris·e', 'de la confiance', 'de la clarté', 'du respect', 'de la sécurité', 'de la tendresse', 'de l’attention', 'de l’espace', 'du temps', 'de l’honnêteté', 'de la reconnaissance', 'de la légèreté', 'de la paix', 'être rassuré·e', 'compter pour toi']
const REGLES = ['On parle en « je » : je ressens, j’ai besoin. Pas « tu es… ».', 'Une seule chose à la fois.', 'Pas de « toujours » ni de « jamais ».', 'Celui qui écoute reformule avant de répondre.', 'Chacun peut demander une pause, en disant quand il revient. L’autre l’accepte, et on revient.', 'On cherche à se comprendre, pas à gagner.']
let PRES = {}
;(async () => { const db = await ctx.base(); if (!db) return; db.collection('reglages').onSnapshot(s => { const d = s.docs.find(x => x.id === 'jeu-salon'); PRES = d ? d.data() : {}; majCoussin() }, () => { }) })()
const assis = w => PRES[w] && PRES[w].at && Date.now() - PRES[w].at < 20 * 60e3 && PRES[w].assis
async function poser(v) { PRES[MOI()] = { assis: v, at: Date.now() }; const db = await ctx.base(); if (db) db.collection('reglages').doc('jeu-salon').set({ ...PRES, [MOI()]: { assis: v, at: Date.now() } }).catch(() => { }); majCoussin() }
let autreAssis = null
function majCoussin() { if (autreAssis) autreAssis.visible = !!assis(AUTRE()) }

enregistrer('salon', c => {
  const g = scene(false); g.background = new T.Color('#100c0a')
  piece(g, { x0: -4, x1: 4, z0: -3.5, z1: 3.5, h: 3.4, sol: std('#c9b48a', { roughness: .9 }), murs: '#e8dcc4' })
  poutres(g, -4, 4, -3.5, 3.5, 3.4, 5); fenetreJa(g, 0, 1.7, -3.45, 0, 3.2, 1.7, 8, 5, { shoji: .4 }); soleilAuSol(g, 0, -1.2, 3, 1.6, 8, 5)
  tapisZen(g, 0, .2, 3.2, 2.4); tableBasseNoire(g, 0, .2)
  // la théière et deux tasses
  const th = grp(g, 0, .42, .2); sph(th, .11, std('#2a3a34', { roughness: .4 }), 0, .1, 0); cyl(th, .03, .03, .08, std('#2a3a34'), .12, .13, 0, 8).rotation.z = -.8
  for (const x of [-.35, .35]) cyl(g, .05, .04, .07, std('#e8e0d0', { roughness: .4 }), x, .47, .2, 12)
  // deux coussins face à face
  const zab = std('#7a2a2a', { roughness: 1 }); for (const z of [-.75, 1.15]) box(g, .7, .1, .7, zab, 0, .05, z)
  lanterne(g, -3.1, 0, -2.6, .3, 'boule'); lanterne(g, 3.1, 0, -2.6, .3, 'boule'); lanterne(g, 0, 3.0, .2, .3, 'boule', 3.4, 1.2)
  // une plante, un rouleau au mur : 和 (l'harmonie)
  cyl(g, .25, .2, .4, std('#3a2a20'), 3.2, .2, 2.6, 12); sph(g, .45, std('#3a6a34', { roughness: 1 }), 3.2, .75, 2.6)
  const cv = document.createElement('canvas'); cv.width = 128; cv.height = 384; const x = cv.getContext('2d'); x.fillStyle = '#f2ead8'; x.fillRect(0, 0, 128, 384); x.fillStyle = '#1a1a1a'; x.font = '90px serif'; x.textAlign = 'center'; x.fillText('和', 64, 200)
  const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const ro = new T.Mesh(new T.PlaneGeometry(.5, 1.5), new T.MeshStandardMaterial({ map: tx })); ro.position.set(-3.95, 1.7, 0); ro.rotation.y = Math.PI / 2; g.add(ro)
  lum(g, '#ffd8a8', 2.2, 10, 0, 2.6, .5)
  // l'autre, assis sur le coussin d'en face quand il est là
  autreAssis = c.pnjAutre(g, 0, -.75, 0); const a0 = autreAssis.children[0]; if (a0 && a0.userData.jambes) { a0.userData.jambes.forEach(j => j.rotation.x = -Math.PI / 2.2) } autreAssis.position.y = -.35; majCoussin()
  return { barre: true, nom: ['話', 'LA SALLE POUR SE PARLER', '#c8261e', 'M'], scene: g, sol: 'bois', ambiance: 'int',
    zones: [[-3.6, 3.6, -3.1, 3.1]], obst: [[-.75, -.3, .75, .7]], cam: { off: [0, 3.6, 5], look: [0, .8, -.4], bornes: [-2, 2, -9, 12] },
    spawns: { debut: { x: 0, z: 2.6, a: Math.PI }, gare: { x: 0, z: 2.6, a: Math.PI } },
    choses: [
      { x: 0, z: 1.3, r: 1.0, bar: 1, get lab() { return assis(MOI()) ? 'SE LEVER' : 'S’ASSEOIR' }, aide: 'sur ton coussin', act: () => { const v = !assis(MOI()); poser(v); ctx.banniere('話 · LA SALLE', v ? (assis(AUTRE()) ? NOM[AUTRE()] + ' est assis·e en face.' : 'Tu es assis·e. ' + NOM[AUTRE()] + ' le verra en venant.') : 'Tu t’es levé·e.'); if (v) parler() } },
      { x: 0, z: .2, r: 1.1, bar: 2, lab: 'SE PARLER', aide: 'les outils de la salle', act: () => parler() },
      { x: -3.4, z: 0, r: 1.0, lab: 'LE ROULEAU', act: () => ctx.dire(['和, wa. L’harmonie, la paix entre les gens. On ne l’obtient pas en évitant les désaccords, mais en les traversant ensemble.'], null, '場') },
      { x: 0, z: 3.2, r: .9, lab: 'SORTIR', act: () => { poser(false); ctx.sfx.porte(); ctx.aller('rue', 'debut') } }],
    entrer() { if (!ctx.E().vu.salon) { ctx.E().vu.salon = 1; ctx.sauver(); setTimeout(() => ctx.dire(['Une pièce calme, deux coussins face à face, du thé. Ici on vient dire ce qui n’a pas été dit, à son rythme.', 'Chacun s’assoit sur son coussin. Les outils sont sur la table basse.'], null, '場'), 600) } },
    noeuds: [], update(dt, t) { majCoussin() } }
})

// ---------- les outils ----------
export function parler(onglet = 'dire') { const { va } = ctx.panneau('話 · SE PARLER', [['dire', 'DIRE UN NON-DIT'], ['lire', 'LES MOTS POSÉS'], ['baton', 'LE BÂTON DE PAROLE'], ['pause', 'UNE PAUSE'], ['respirer', 'RESPIRER'], ['bien', 'CE QUI VA BIEN'], ['regles', 'LES RÈGLES']], async (k, C) => { const moi = MOI(), lui = AUTRE()
  if (k === 'regles') { C.innerHTML = `<p class="aide">Ces règles viennent des méthodes qu’utilisent les thérapeutes de couple pour aider deux personnes à se parler.</p><div class="sons">${REGLES.map(r => `<div class="ligne"><b>${esc(r)}</b></div>`).join('')}</div><div class="papier" style="margin-top:10px"><small>À SAVOIR</small><p>Cette salle aide à se parler. Elle ne remplace pas une vraie thérapie. Si c’est trop lourd à porter, un psychologue ou un conseiller conjugal peut aider, même à distance.</p></div>`; return }
  if (k === 'dire') { let st = 0; const m = { obs: '', sent: [], besoin: [], demande: '' }
    const pas = () => { const T0 = ['1 · CE QUI S’EST PASSÉ', '2 · CE QUE JE RESSENS', '3 · CE DONT J’AI BESOIN', '4 · CE QUE JE DEMANDE', 'RELIRE ET POSER']
      let h = `<p class="aide">La communication non violente, de Marshall Rosenberg : dire les faits, son ressenti et son besoin, puis faire une demande précise. Sans reproche, pour que l’autre puisse entendre.</p><div class="lv-sec"><b>${T0[st]}</b>`
      if (st === 0) h += `<small>Les faits, comme une caméra les aurait filmés, sans jugement.</small><textarea id="sv" rows="3" maxlength="600" placeholder="Quand tu…">${esc(m.obs)}</textarea>`
      if (st === 1) h += `<small>Un ou plusieurs mots.</small><div class="puces">${SENTIMENTS.map(s => `<button type="button" data-v="${esc(s)}" class="${m.sent.includes(s) ? 'on' : ''}">${esc(s)}</button>`).join('')}</div>`
      if (st === 2) h += `<small>Ce qui a manqué, ce qui compte pour toi.</small><div class="puces">${BESOINS.map(s => `<button type="button" data-v="${esc(s)}" class="${m.besoin.includes(s) ? 'on' : ''}">${esc(s)}</button>`).join('')}</div>`
      if (st === 3) h += `<small>Une demande concrète, que l’autre peut accepter ou refuser.</small><textarea id="sv" rows="3" maxlength="600" placeholder="Est-ce que tu serais d’accord pour…">${esc(m.demande)}</textarea>`
      if (st === 4) h += `<div class="papier"><p>Quand ${esc(m.obs.replace(/^quand\s+/i, ''))}, je me suis senti·e ${esc(m.sent.join(', ') || '…')}, parce que j’avais besoin ${esc(m.besoin.length ? (m.besoin.map(b => /^(de |d’)/.test(b) ? b : /^être/.test(b) ? 'd’' + b : 'de ' + b).join(', ')) : '…')}.</p><p>${esc(m.demande)}</p></div>`
      h += `</div><div class="puces">${st ? '<button type="button" data-p>← RETOUR</button>' : ''}<button type="button" data-n class="on">${st < 4 ? 'SUIVANT' : 'POSER CE MOT POUR ' + NOM[lui].toUpperCase()}</button></div>`; C.innerHTML = h
      const sv = C.querySelector('#sv'); const garde = () => { if (sv) { if (st === 0) m.obs = sv.value.trim(); if (st === 3) m.demande = sv.value.trim() } }
      C.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { const l = st === 1 ? m.sent : m.besoin, v = b.dataset.v, i = l.indexOf(v); i < 0 ? l.push(v) : l.splice(i, 1); pas() })
      const p = C.querySelector('[data-p]'); if (p) p.onclick = () => { garde(); st--; pas() }
      C.querySelector('[data-n]').onclick = async e => { garde(); if (st === 0 && !m.obs) return; if (st < 4) { st++; return pas() } e.target.disabled = true
        try { await ajoute('salon_mots', { by: moi, pour: lui, obs: m.obs.slice(0, 600), sent: m.sent, besoin: m.besoin, demande: m.demande.slice(0, 600), at: Date.now() }) } catch (x) { } ctx.banniere('話 · POSÉ', 'Le mot attend ' + NOM[lui] + ' dans la salle.', 'ok'); va('lire') } }
    pas(); return }
  if (k === 'lire') { const a = (await lire('salon_mots')).filter(x => x.by === moi || x.pour === moi).sort((x, y) => y.at - x.at)
    C.innerHTML = `<p class="aide">Pour répondre, on commence par reformuler ce qu’on a compris. L’autre peut dire si c’est ça.</p><div class="sons">${a.map((x, i) => `<button type="button" data-i="${i}"><b>${x.by === moi ? 'Ton mot pour ' + NOM[x.pour] : 'Le mot de ' + NOM[x.by]}${x.pour === moi && !x.reformule ? ' · ●' : ''}</b><small>${quand(x.at)}${x.reformule ? ' · reformulé' : ''}${x.reponse ? ' · répondu' : ''}${x.compris ? ' · ✓ compris' : ''}</small></button>`).join('') || '<p class="aide">Pas encore de mot posé.</p>'}</div>`
    C.querySelectorAll('[data-i]').forEach(b => b.onclick = () => fiche(a[+b.dataset.i]))
    const fiche = x => { const deLui = x.pour === moi
      C.innerHTML = `<div class="papier"><small>${deLui ? 'DE ' + NOM[x.by].toUpperCase() : 'POUR ' + NOM[x.pour].toUpperCase()} · ${quand(x.at)}</small><p>Quand ${esc(String(x.obs || '').replace(/^quand\s+/i, ''))}, je me suis senti·e ${esc((x.sent || []).join(', '))}, parce que j’avais besoin ${esc((x.besoin || []).map(b => /^(de |d’)/.test(b) ? b : /^être/.test(b) ? 'd’' + b : 'de ' + b).join(', '))}.</p>${x.demande ? `<p>${esc(x.demande)}</p>` : ''}</div>
        ${x.reformule ? `<div class="papier"><small>CE QUE ${NOM[x.pour].toUpperCase()} A COMPRIS</small><p>${esc(x.reformule)}</p>${x.compris ? '<small>✓ C’est bien ça</small>' : ''}</div>` : ''}${x.reponse ? `<div class="papier"><small>LA RÉPONSE DE ${NOM[x.pour].toUpperCase()}</small><p>${esc(x.reponse)}</p></div>` : ''}
        ${deLui && !x.reformule ? `<div class="lv-sec"><b>1 · REFORMULER</b><small>Avec tes mots, ce que tu as compris. Sans répondre encore.</small><textarea id="rf" rows="3" maxlength="600" placeholder="Si je comprends bien, tu…"></textarea><button type="button" class="gros" data-rf>C’EST CE QUE J’AI COMPRIS</button></div>` : ''}
        ${!deLui && x.reformule && !x.compris ? '<button type="button" class="gros" data-ok>OUI, C’EST ÇA</button><p class="aide">Si ce n’est pas tout à fait ça, pose un autre mot pour préciser.</p>' : ''}
        ${deLui && x.reformule && !x.reponse ? `<div class="lv-sec"><b>2 · RÉPONDRE</b><small>Ce que ça te fait, ce dont toi tu as besoin, et si tu acceptes la demande.</small><textarea id="rp" rows="4" maxlength="1200"></textarea><button type="button" class="gros" data-rp>RÉPONDRE</button></div>` : ''}<button type="button" class="gros sec" data-r>← LES MOTS POSÉS</button>`
      C.querySelector('[data-r]').onclick = () => va('lire')
      const rf = C.querySelector('[data-rf]'); if (rf) rf.onclick = async () => { const v = C.querySelector('#rf').value.trim(); if (!v) return; x.reformule = v; await maj('salon_mots', x.id, { reformule: v.slice(0, 600) }).catch(() => { }); fiche(x) }
      const ok = C.querySelector('[data-ok]'); if (ok) ok.onclick = async () => { x.compris = Date.now(); await maj('salon_mots', x.id, { compris: x.compris }).catch(() => { }); fiche(x) }
      const rp = C.querySelector('[data-rp]'); if (rp) rp.onclick = async () => { const v = C.querySelector('#rp').value.trim(); if (!v) return; x.reponse = v; await maj('salon_mots', x.id, { reponse: v.slice(0, 1200) }).catch(() => { }); fiche(x) } }
    return }
  if (k === 'baton') { const db = await ctx.base(); let B = {}; try { const d = db && await db.collection('reglages').doc('jeu-baton').get(); B = (d && (d.data ? d.data() : d)) || {} } catch (e) { }
    C.innerHTML = `<p class="aide">Celui qui a le bâton parle, l’autre écoute sans couper, jusqu’à ce que le bâton lui soit passé.</p><div class="papier" style="text-align:center"><p style="font-size:40px;margin:4px">🪵</p><p><b>${B.qui ? 'Le bâton est chez ' + NOM[B.qui] : 'Personne n’a encore le bâton'}</b></p>${B.at ? `<small>depuis ${quand(B.at)}</small>` : ''}</div><button type="button" class="gros" data-b>${B.qui === moi ? 'PASSER LE BÂTON À ' + NOM[lui].toUpperCase() : 'PRENDRE LE BÂTON'}</button>`
    C.querySelector('[data-b]').onclick = async () => { const q = B.qui === moi ? lui : moi; if (db) await db.collection('reglages').doc('jeu-baton').set({ qui: q, at: Date.now() }).catch(() => { }); va('baton') }; return }
  if (k === 'pause') { const P = (await lire('salon_pauses')).sort((a, b) => b.at - a.at), der = P[0], fin = der && (der.retour || der.at + 20 * 60e3), active = der && Date.now() < fin
    const hh = t => new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: TZ(moi) })
    C.innerHTML = `<p class="aide">Quand l’émotion monte trop, le corps s’emballe et on n’arrive plus à écouter. Les chercheurs qui étudient les couples conseillent alors une vraie pause, d’au moins vingt minutes, en faisant autre chose.</p>
      <p class="aide">Une pause n’est pas partir. On dit qu’on s’éloigne, et on dit quand on revient. L’autre sait qu’on revient, et on revient vraiment.</p>
      ${active ? `<div class="papier"><small>PAUSE EN COURS</small><p>${NOM[der.by]} a demandé une pause${der.mot ? ' : ' + esc(der.mot) : '.'}</p><p><b>Je ne pars pas. Je reviens à ${hh(fin)}.</b></p></div>${der.by === moi ? '<button type="button" class="gros" data-retour>JE SUIS REVENU·E</button>' : ''}` : ''}
      ${active && der.by === moi ? '' : `<div class="lv-sec"><b>J’AI BESOIN D’UNE PAUSE</b><small>Je reviens dans…</small><div class="puces" id="dur">${[[20, '20 MINUTES'], [60, 'UNE HEURE'], [180, 'TROIS HEURES'], [1440, 'DEMAIN']].map(([m, n], i) => `<button type="button" data-m="${m}" class="${i ? '' : 'on'}">${n}</button>`).join('')}</div><input class="lv-q" id="pm" maxlength="160" placeholder="Un mot, si tu veux (ce que tu vas faire pendant la pause)"><button type="button" class="gros" data-p>PRENDRE CETTE PAUSE</button></div>`}
      <div class="lv-sec"><b>PENDANT LA PAUSE</b><small>Faire quelque chose qui calme vraiment : marcher, respirer, prendre une douche, écouter de la musique. Éviter de ruminer ce qu’on va répondre. Au retour, on peut commencer par « j’ai eu besoin de partir un moment, je suis là ».</small></div>`
    let m = 20; C.querySelectorAll('#dur [data-m]').forEach(b => b.onclick = () => { m = +b.dataset.m; C.querySelectorAll('#dur [data-m]').forEach(x => x.classList.toggle('on', x === b)) })
    const p = C.querySelector('[data-p]'); if (p) p.onclick = async () => { const t = Date.now(); await ajoute('salon_pauses', { by: moi, at: t, retour: t + m * 60e3, mot: (C.querySelector('#pm').value || '').trim().slice(0, 160) }).catch(() => { }); ctx.banniere('話 · UNE PAUSE', 'Tu reviens à ' + hh(t + m * 60e3) + '.', 'ok'); va('pause') }
    const r = C.querySelector('[data-retour]'); if (r) r.onclick = async () => { await maj('salon_pauses', der.id, { retour: Date.now() - 1000, revenu: Date.now() }).catch(() => { }); ctx.banniere('話 · DE RETOUR', NOM[lui] + ' le verra.', 'ok'); va('pause') }
    return }
  if (k === 'respirer') { C.innerHTML = `<p class="aide">La cohérence cardiaque : cinq secondes pour inspirer, cinq pour expirer, pendant trois minutes. Ça calme le cœur et la tête.</p><div style="display:grid;place-items:center;height:240px"><div id="bulle" style="width:90px;height:90px;border-radius:50%;background:#e8283a55;border:2px solid #e8283a;transition:transform 5s ease-in-out;display:grid;place-items:center;font:600 14px -apple-system,sans-serif">INSPIRE</div></div><p class="aide" id="rt">3:00</p>`
    const b = C.querySelector('#bulle'), rt = C.querySelector('#rt'); let n = 0; const t0 = Date.now(); const cyc = () => { if (!b.isConnected) return; const ins = n % 2 === 0; b.style.transform = ins ? 'scale(2.1)' : 'scale(1)'; b.textContent = ins ? 'INSPIRE' : 'EXPIRE'; n++; const r = Math.max(0, 180 - Math.round((Date.now() - t0) / 1000)); rt.textContent = Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0'); if (r > 0) setTimeout(cyc, 5000); else { b.textContent = 'FINI'; b.style.transform = 'scale(1)' } }; setTimeout(cyc, 300); return }
  if (k === 'bien') { const a = (await lire('salon_bien')).sort((x, y) => y.at - x.at)
    C.innerHTML = `<p class="aide">Une chose que tu apprécies chez l’autre, ou un bon souvenir. Les couples qui traversent bien les conflits se disent beaucoup plus de choses positives que négatives, même pendant les périodes difficiles.</p><div class="lv-sec"><textarea id="bv" rows="2" maxlength="300" placeholder="J’ai aimé quand…"></textarea><button type="button" class="gros sec" data-b>LE DÉPOSER</button></div><div class="sons">${a.slice(0, 40).map(x => `<div class="ligne"><b>${esc(x.texte)}</b><small>${NOM[x.by]} · ${quand(x.at)}</small></div>`).join('')}</div>`
    C.querySelector('[data-b]').onclick = async () => { const v = C.querySelector('#bv').value.trim(); if (!v) return; await ajoute('salon_bien', { by: moi, texte: v.slice(0, 300), at: Date.now() }).catch(() => { }); va('bien') } }
  }); if (onglet !== 'dire') va(onglet) }
Object.assign(ctx, { salon: parler })
