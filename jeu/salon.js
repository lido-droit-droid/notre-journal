// La salle pour se parler (話し合いの部屋) : une pièce calme, deux coussins face à face, un thé.
// Chacun vient s'asseoir ; quand l'autre est assis aussi, on le voit sur son coussin.
// Des outils japonais pour dire les non-dits sans se blesser : le Naikan, la pause ありのまま (thérapie Morita),
// compter ses respirations (susokukan), le kintsugi, et le tour de parole.
// Elle aide à se parler, elle ne remplace pas une thérapie.
import * as T from 'three'
import { enregistrer, scene, ctx } from './moteur.js?v=1797620459'
import { std, box, cyl, sph, grp, lum, piece } from './kit.js?v=1797620459'
import { poutres, fenetreJa, lanterne, soleilAuSol, tapisZen, tableBasseNoire } from './kit-ja.js?v=1797620459'
const TZ = w => w === 'evan' ? 'Asia/Tokyo' : 'Europe/Paris', NOM = { lina: 'Lina', evan: 'Evan' }, MOI = () => ctx.WHO, AUTRE = () => ctx.WHO === 'lina' ? 'evan' : 'lina'
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const lib = () => import('../lib.js?v=19')
const ajoute = async (c, d) => (await lib()).add(c, d), maj = async (c, id, d) => (await lib()).update(c, id, d)
const lire = async c => ((await ctx.donnees(c)) || []).filter(x => x && !x.hidden)
const quand = t => new Date(t).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', timeZone: ctx.WHO === 'evan' ? 'Asia/Tokyo' : 'Europe/Paris' })
const SENTIMENTS = ['triste', 'blessé·e', 'seul·e', 'inquiet·e', 'en colère', 'frustré·e', 'déçu·e', 'perdu·e', 'fatigué·e', 'honteux·se', 'jaloux·se', 'impuissant·e', 'soulagé·e', 'reconnaissant·e', 'touché·e', 'confus·e']
const BESOINS = ['être écouté·e', 'être compris·e', 'de la confiance', 'de la clarté', 'du respect', 'de la sécurité', 'de la tendresse', 'de l’attention', 'de l’espace', 'du temps', 'de l’honnêteté', 'de la reconnaissance', 'de la légèreté', 'de la paix', 'être rassuré·e', 'compter pour toi']
const REGLES = ['On parle de ce qu’on ressent, pas de ce que l’autre est.', 'Une seule chose à la fois.', 'Pas de « toujours » ni de « jamais ».', 'Celui qui écoute reformule avant de répondre.', 'Chacun peut demander une pause en disant quand il revient.', 'Le but est de se comprendre.']
let PRES = {}
;(async () => { const db = await ctx.basePrete(); if (!db) return; db.collection('reglages').onSnapshot(s => { const d = s.docs.find(x => x.id === 'jeu-salon'); PRES = d ? d.data() : {}; majCoussin() }, () => { }) })()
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
    entrer() { if (!ctx.E().vu.salon) { ctx.E().vu.salon = 1; ctx.sauver(); setTimeout(() => ctx.dire(['Deux coussins et du thé. Ici on se dit ce qu’on n’a pas réussi à se dire.', 'Chacun s’assoit sur son coussin. Les outils sont sur la table basse.'], null, '場'), 600) } },
    noeuds: [], update(dt, t) { majCoussin() } }
})

// ---------- les outils, tous venus du Japon ----------
const INFO = {
  naikan: 'Naikan (内観) veut dire regarder en soi. Ishin Yoshimoto, un homme d’affaires japonais bouddhiste, a mis au point la méthode dans les années 1940. Entre 1954 et 1964 elle a beaucoup été utilisée dans les prisons japonaises, puis en thérapie. On pense à une personne proche et on répond à trois questions. Ce que j’ai reçu d’elle. Ce que je lui ai donné. Les difficultés que je lui ai causées.',
  arugamama: 'Shōma Morita, psychiatre à Tokyo, a créé sa thérapie en 1919. Le mot arugamama (ありのまま) veut dire tel que c’est. On accepte ce qu’on ressent sans essayer de le faire partir, et on fait quand même ce qu’on a à faire.',
  susokukan: 'Susokukan (数息観) veut dire compter les respirations. C’est un exercice de base de la méditation zen. On compte les expirations de un à dix, puis on recommence. Si on perd le compte, on reprend à un.',
  kintsugi: 'Le kintsugi (金継ぎ) répare une céramique cassée avec de la laque et de la poudre d’or. On ne sait pas exactement d’où il vient. On raconte souvent qu’à la fin du XVe siècle le shogun Ashikaga Yoshimasa a envoyé en Chine un bol à thé cassé pour le faire réparer, et qu’il est revenu tenu par des agrafes en métal. Des artisans japonais auraient alors cherché une autre façon de réparer.',
  tour: 'Hanashiai (話し合い) veut dire discuter ensemble pour se mettre d’accord. Ici une seule personne parle à la fois, l’autre écoute jusqu’au bout.',
  regles: 'La salle utilise trois pratiques japonaises, le Naikan, la thérapie Morita et le kintsugi.' }
const info = k => `<button type="button" class="info-i" data-info aria-label="L’histoire de la méthode">i</button><div class="papier info-t" hidden><small>L’HISTOIRE DE LA MÉTHODE</small><p>${INFO[k]}</p></div>`
const brancheInfo = C => { const b = C.querySelector('[data-info]'); if (b) b.onclick = () => { const t = C.querySelector('.info-t'); t.hidden = !t.hidden; b.classList.toggle('on', !t.hidden) } }
const REGLES2 = ['On parle de ce qu’on ressent, pas de ce que l’autre est.', 'Une seule chose à la fois.', 'Pas de « toujours » ni de « jamais ».', 'Celui qui reçoit un mot écrit d’abord ce qu’il a compris, avant de répondre.', 'Chacun peut demander une pause en disant quand il revient.', 'Le but est de se comprendre.']
const PERIODES = ['depuis qu’on se connaît', 'ces derniers mois', 'ces derniers jours']
export function parler(onglet = 'naikan') { const { va } = ctx.panneau('話 · SE PARLER', [['naikan', '内観 · NAIKAN'], ['lire', 'LES MOTS POSÉS'], ['pause', 'ありのまま · LA PAUSE'], ['susokukan', '数息観 · RESPIRER'], ['kintsugi', '金継ぎ · KINTSUGI'], ['tour', '話し合い · LE TOUR DE PAROLE'], ['regles', 'LES RÈGLES']], async (k, C) => { const moi = MOI(), lui = AUTRE()
  if (k === 'regles') { C.innerHTML = info('regles') + `<div class="sons">${REGLES2.map(r => `<div class="ligne"><b>${esc(r)}</b></div>`).join('')}</div>`; brancheInfo(C); return }
  if (k === 'naikan') { let st = 0; const m = { periode: PERIODES[0], recu: '', donne: '', peine: '', mot: '' }
    const Q = [['recu', 'CE QUE J’AI REÇU DE TOI', 'Ce que tu m’as apporté, ce que tu as fait pour moi.'], ['donne', 'CE QUE JE T’AI DONNÉ', 'Ce que moi je t’ai apporté, simplement.'], ['peine', 'LES DIFFICULTÉS QUE JE T’AI CAUSÉES', 'Les moments où je t’ai rendu les choses plus dures.'], ['mot', 'CE QUE JE VOUDRAIS TE DIRE MAINTENANT', 'Un non-dit, une demande, ou rien.']]
    const pas = () => { let h = info('naikan') + `<p class="aide">Trois questions sur ${NOM[lui]}, puis ce que tu voudrais lui dire.</p>`
      if (st === 0) h += `<div class="lv-sec"><b>LA PÉRIODE</b><div class="puces">${PERIODES.map(p => `<button type="button" data-per="${esc(p)}" class="${p === m.periode ? 'on' : ''}">${esc(p)}</button>`).join('')}</div></div>`
      else if (st <= 4) { const [c, t, a] = Q[st - 1]; h += `<div class="lv-sec"><b>${st} · ${t}</b><small>${a} ${esc(m.periode)}.</small><textarea id="nv" rows="4" maxlength="1200">${esc(m[c])}</textarea></div>` }
      else h += `<div class="papier"><small>${esc(m.periode).toUpperCase()}</small>${m.recu ? `<p><b>Ce que j’ai reçu de toi.</b> ${esc(m.recu)}</p>` : ''}${m.donne ? `<p><b>Ce que je t’ai donné.</b> ${esc(m.donne)}</p>` : ''}${m.peine ? `<p><b>Les difficultés que je t’ai causées.</b> ${esc(m.peine)}</p>` : ''}${m.mot ? `<p><b>Ce que je voudrais te dire.</b> ${esc(m.mot)}</p>` : ''}</div><p class="aide">Tu peux le poser pour ${NOM[lui]}, ou le garder pour toi, sur ce téléphone.</p>`
      h += `<div class="puces">${st ? '<button type="button" data-p>← RETOUR</button>' : ''}${st < 5 ? '<button type="button" data-n class="on">SUIVANT</button>' : `<button type="button" data-poser class="on">LE POSER POUR ${NOM[lui].toUpperCase()}</button><button type="button" data-garder>LE GARDER POUR MOI</button>`}</div>`; C.innerHTML = h; brancheInfo(C)
      const garde = () => { const t = C.querySelector('#nv'); if (t) m[Q[st - 1][0]] = t.value.trim() }
      C.querySelectorAll('[data-per]').forEach(b => b.onclick = () => { m.periode = b.dataset.per; pas() })
      const p = C.querySelector('[data-p]'); if (p) p.onclick = () => { garde(); st--; pas() }
      const n = C.querySelector('[data-n]'); if (n) n.onclick = () => { garde(); st++; pas() }
      const po = C.querySelector('[data-poser]'); if (po) po.onclick = async () => { po.disabled = true; try { await ajoute('salon_mots', { type: 'naikan', by: moi, pour: lui, periode: m.periode, recu: m.recu.slice(0, 1200), donne: m.donne.slice(0, 1200), peine: m.peine.slice(0, 1200), mot: m.mot.slice(0, 1200), at: Date.now() }) } catch (x) { } ctx.banniere('内観 · POSÉ', 'Le mot attend ' + NOM[lui] + ' dans la salle.', 'ok'); va('lire') }
      const ga = C.querySelector('[data-garder]'); if (ga) ga.onclick = () => { try { const l = JSON.parse(localStorage.getItem('nj-naikan') || '[]'); l.unshift({ ...m, at: Date.now() }); localStorage.setItem('nj-naikan', JSON.stringify(l.slice(0, 50))) } catch (x) { } ctx.banniere('内観 · GARDÉ', 'Seulement sur ce téléphone.', 'ok'); st = 0; pas() } }
    pas(); return }
  if (k === 'lire') { const a = (await lire('salon_mots')).filter(x => x.by === moi || x.pour === moi).sort((x, y) => y.at - x.at)
    C.innerHTML = `<p class="aide">Pour répondre, on commence par reformuler ce qu’on a compris. L’autre peut dire si c’est ça.</p><div class="sons">${a.map((x, i) => `<button type="button" data-i="${i}"><b>${x.by === moi ? 'Ton mot pour ' + NOM[x.pour] : 'Le mot de ' + NOM[x.by]}${x.pour === moi && !x.reformule ? ' · ●' : ''}</b><small>${quand(x.at)}${x.reformule ? ' · reformulé' : ''}${x.reponse ? ' · répondu' : ''}${x.compris ? ' · ✓ compris' : ''}</small></button>`).join('') || '<p class="aide">Pas encore de mot posé.</p>'}</div>`
    C.querySelectorAll('[data-i]').forEach(b => b.onclick = () => fiche(a[+b.dataset.i]))
    const fiche = x => { const deLui = x.pour === moi
      C.innerHTML = `<div class="papier"><small>${deLui ? 'DE ' + NOM[x.by].toUpperCase() : 'POUR ' + NOM[x.pour].toUpperCase()} · ${quand(x.at)}</small>${x.type === 'naikan' ? `<p><small>${esc(x.periode || '')}</small></p>${x.recu ? `<p><b>Ce que j’ai reçu de toi.</b> ${esc(x.recu)}</p>` : ''}${x.donne ? `<p><b>Ce que je t’ai donné.</b> ${esc(x.donne)}</p>` : ''}${x.peine ? `<p><b>Les difficultés que je t’ai causées.</b> ${esc(x.peine)}</p>` : ''}${x.mot ? `<p><b>Ce que je voudrais te dire.</b> ${esc(x.mot)}</p>` : ''}` : `<p>Quand ${esc(String(x.obs || '').replace(/^quand\s+/i, ''))}, je me suis senti·e ${esc((x.sent || []).join(', '))}, parce que j’avais besoin ${esc((x.besoin || []).map(b => /^(de |d’)/.test(b) ? b : /^être/.test(b) ? 'd’' + b : 'de ' + b).join(', '))}.</p>${x.demande ? `<p>${esc(x.demande)}</p>` : ''}`}</div>
        ${x.reformule ? `<div class="papier"><small>CE QUE ${NOM[x.pour].toUpperCase()} A COMPRIS</small><p>${esc(x.reformule)}</p>${x.compris ? '<small>✓ C’est bien ça</small>' : ''}</div>` : ''}${x.reponse ? `<div class="papier"><small>LA RÉPONSE DE ${NOM[x.pour].toUpperCase()}</small><p>${esc(x.reponse)}</p></div>` : ''}
        ${deLui && !x.reformule ? `<div class="lv-sec"><b>1 · REFORMULER</b><small>Avec tes mots, ce que tu as compris. Sans répondre encore.</small><textarea id="rf" rows="3" maxlength="600" placeholder="Si je comprends bien, tu…"></textarea><button type="button" class="gros" data-rf>C’EST CE QUE J’AI COMPRIS</button></div>` : ''}
        ${!deLui && x.reformule && !x.compris ? '<button type="button" class="gros" data-ok>OUI, C’EST ÇA</button><p class="aide">Si ce n’est pas tout à fait ça, pose un autre mot pour préciser.</p>' : ''}
        ${deLui && x.reformule && !x.reponse ? `<div class="lv-sec"><b>2 · RÉPONDRE</b><small>Ce que ça te fait, ce dont toi tu as besoin, et si tu acceptes la demande.</small><textarea id="rp" rows="4" maxlength="1200"></textarea><button type="button" class="gros" data-rp>RÉPONDRE</button></div>` : ''}<button type="button" class="gros sec" data-r>← LES MOTS POSÉS</button>`
      C.querySelector('[data-r]').onclick = () => va('lire')
      const rf = C.querySelector('[data-rf]'); if (rf) rf.onclick = async () => { const v = C.querySelector('#rf').value.trim(); if (!v) return; x.reformule = v; await maj('salon_mots', x.id, { reformule: v.slice(0, 600) }).catch(() => { }); fiche(x) }
      const ok = C.querySelector('[data-ok]'); if (ok) ok.onclick = async () => { x.compris = Date.now(); await maj('salon_mots', x.id, { compris: x.compris }).catch(() => { }); fiche(x) }
      const rp = C.querySelector('[data-rp]'); if (rp) rp.onclick = async () => { const v = C.querySelector('#rp').value.trim(); if (!v) return; x.reponse = v; await maj('salon_mots', x.id, { reponse: v.slice(0, 1200) }).catch(() => { }); fiche(x) } }
    return }
  if (k === 'pause') { const P = (await lire('salon_pauses')).sort((a, b) => b.at - a.at), der = P[0], fin = der && (der.retour || der.at + 20 * 60e3), active = der && Date.now() < fin
    const hh = t => new Date(t).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: TZ(moi) })
    C.innerHTML = info('arugamama') + `<p class="aide">Tu n’as pas besoin de faire partir ce que tu ressens. Si tu as besoin de t’éloigner, dis-le et dis quand tu reviens.</p><p class="aide">Quand on est trop énervé, on n’arrive plus à écouter. Dans ce cas il vaut mieux faire une pause d’au moins vingt minutes et faire autre chose.</p>
      <p class="aide">Faire une pause, ce n’est pas partir. On dit quand on revient, et on revient.</p>
      ${active ? `<div class="papier"><small>PAUSE EN COURS</small><p>${NOM[der.by]} a demandé une pause${der.mot ? ' : ' + esc(der.mot) : '.'}</p><p><b>Je ne pars pas. Je reviens à ${hh(fin)}.</b></p></div>${der.by === moi ? '<button type="button" class="gros" data-retour>JE SUIS REVENU·E</button>' : ''}` : ''}
      ${active && der.by === moi ? '' : `<div class="lv-sec"><b>J’AI BESOIN D’UNE PAUSE</b><small>Je reviens dans…</small><div class="puces" id="dur">${[[20, '20 MINUTES'], [60, 'UNE HEURE'], [180, 'TROIS HEURES'], [1440, 'DEMAIN']].map(([m, n], i) => `<button type="button" data-m="${m}" class="${i ? '' : 'on'}">${n}</button>`).join('')}</div><input class="lv-q" id="pm" maxlength="160" placeholder="Un mot, si tu veux (ce que tu vas faire pendant la pause)"><button type="button" class="gros" data-p>PRENDRE CETTE PAUSE</button></div>`}
      <div class="lv-sec"><b>PENDANT LA PAUSE</b><small>Faire quelque chose qui calme vraiment : marcher, respirer, prendre une douche, écouter de la musique. Éviter de ruminer ce qu’on va répondre. Au retour, on peut commencer par « j’ai eu besoin de partir un moment, je suis là ».</small></div>`
    brancheInfo(C); let m = 20; C.querySelectorAll('#dur [data-m]').forEach(b => b.onclick = () => { m = +b.dataset.m; C.querySelectorAll('#dur [data-m]').forEach(x => x.classList.toggle('on', x === b)) })
    const p = C.querySelector('[data-p]'); if (p) p.onclick = async () => { const t = Date.now(); await ajoute('salon_pauses', { by: moi, at: t, retour: t + m * 60e3, mot: (C.querySelector('#pm').value || '').trim().slice(0, 160) }).catch(() => { }); ctx.banniere('話 · UNE PAUSE', 'Tu reviens à ' + hh(t + m * 60e3) + '.', 'ok'); va('pause') }
    const r = C.querySelector('[data-retour]'); if (r) r.onclick = async () => { await maj('salon_pauses', der.id, { retour: Date.now() - 1000, revenu: Date.now() }).catch(() => { }); ctx.banniere('話 · DE RETOUR', NOM[lui] + ' le verra.', 'ok'); va('pause') }
    return }
  if (k === 'tour') { const db = await ctx.base(); let B = {}; try { const d = db && await db.collection('reglages').doc('jeu-baton').get(); B = (d && (d.data ? d.data() : d)) || {} } catch (e) { }
    C.innerHTML = info('tour') + `<p class="aide">Celui qui a le bâton parle, l’autre écoute sans couper, jusqu’à ce que le bâton lui soit passé.</p><div class="papier" style="text-align:center"><p style="font-size:40px;margin:4px">🪵</p><p><b>${B.qui ? 'Le bâton est chez ' + NOM[B.qui] : 'Personne n’a encore le bâton'}</b></p>${B.at ? `<small>depuis ${quand(B.at)}</small>` : ''}</div><button type="button" class="gros" data-b>${B.qui === moi ? 'PASSER LE BÂTON À ' + NOM[lui].toUpperCase() : 'PRENDRE LE BÂTON'}</button>`
    brancheInfo(C); C.querySelector('[data-b]').onclick = async () => { const q = B.qui === moi ? lui : moi; if (db) await db.collection('reglages').doc('jeu-baton').set({ qui: q, at: Date.now() }).catch(() => { }); va('baton') }; return }
  if (k === 'susokukan') { C.innerHTML = info('susokukan') + `<p class="aide">Respire lentement par le nez. À chaque expiration, compte. Arrivé à dix, recommence à un.</p><div style="display:grid;place-items:center;height:230px"><div id="bulle" style="width:90px;height:90px;border-radius:50%;background:#e8283a55;border:2px solid #e8283a;transition:transform 5s ease-in-out;display:grid;place-items:center;font:600 13px -apple-system,sans-serif;text-align:center">INSPIRE</div></div><p class="aide" id="rt">3:00</p>`; brancheInfo(C)
    const b = C.querySelector('#bulle'), rt = C.querySelector('#rt'); let n = 0, compte = 0; const t0 = Date.now(); const cyc = () => { if (!b.isConnected) return; const ins = n % 2 === 0; if (!ins) compte = compte % 10 + 1; b.style.transform = ins ? 'scale(2.1)' : 'scale(1)'; b.innerHTML = ins ? 'INSPIRE' : 'EXPIRE<br><span style="font-size:22px">' + compte + '</span>'; n++; const r = Math.max(0, 180 - Math.round((Date.now() - t0) / 1000)); rt.textContent = Math.floor(r / 60) + ':' + String(r % 60).padStart(2, '0'); if (r > 0) setTimeout(cyc, 5000); else { b.textContent = 'FINI'; b.style.transform = 'scale(1)' } }; setTimeout(cyc, 300); return }
  if (k === 'kintsugi') { const M = await lire('salon_mots'), repares = M.filter(x => x.compris && x.reponse).sort((a, b) => a.at - b.at), B = (await lire('salon_bien')).sort((x, y) => y.at - x.at)
    const traits = repares.map((x, i) => { const r = (i * 9301 + 49297) % 233280 / 233280, a = -2.6 + r * 2.2, l = 30 + (i * 37 % 40); return `<path d="M${(110 + Math.cos(a) * 20).toFixed(1)} ${(70 + Math.sin(a) * 10).toFixed(1)} q ${(Math.cos(a) * l / 2 + 8).toFixed(1)} ${(Math.sin(a) * l / 2 + 12).toFixed(1)} ${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l + 30).toFixed(1)}" stroke="#d8b040" stroke-width="2.4" fill="none" stroke-linecap="round"/>` }).join('')
    C.innerHTML = info('kintsugi') + `<p class="aide">Chaque mot posé, compris par l’autre et suivi d’une réponse devient une ligne d’or sur le bol. ${repares.length} réparation${repares.length > 1 ? 's' : ''} pour l’instant.</p><svg viewBox="0 0 220 150" style="width:100%;max-width:340px;display:block;margin:0 auto"><ellipse cx="110" cy="40" rx="90" ry="16" fill="#2a2420"/><path d="M20 40 Q30 140 110 140 Q190 140 200 40 Z" fill="#3a302a"/><ellipse cx="110" cy="40" rx="90" ry="16" fill="none" stroke="#5a4a40" stroke-width="2"/>${traits}</svg>
      <div class="lv-sec"><b>CE QUI TIENT LE BOL</b><small>Une chose que tu apprécies chez l’autre, ou un bon souvenir.</small><textarea id="bv" rows="2" maxlength="300" placeholder="J’ai aimé quand…"></textarea><button type="button" class="gros sec" data-b>LE DÉPOSER</button></div><div class="sons">${B.slice(0, 40).map(x => `<div class="ligne"><b>${esc(x.texte)}</b><small>${NOM[x.by]} · ${quand(x.at)}</small></div>`).join('')}</div>`; brancheInfo(C)
    C.querySelector('[data-b]').onclick = async () => { const v = C.querySelector('#bv').value.trim(); if (!v) return; await ajoute('salon_bien', { by: moi, texte: v.slice(0, 300), at: Date.now() }).catch(() => { }); va('kintsugi') } }
  }); if (onglet !== 'naikan') va(onglet) }
Object.assign(ctx, { salon: parler })
