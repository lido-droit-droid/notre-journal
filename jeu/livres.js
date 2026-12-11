// Les livres de nos chambres, dans le jeu : poser, marque-page, souligner, prêter par le fil rouge, lire ensemble.
// Mêmes données que l'ancienne page des chambres (livres, marques, soulignes, ensemble, ensemble_pos, ensemble_mots).
import * as T from 'three'

const NOM = { lina: 'Lina', evan: 'Evan' }, DE = w => w === 'lina' ? 'DE LINA' : 'D’EVAN'
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const dernier = (a, f) => { let r = null; for (const x of a) if (f(x) && (!r || (x.at || 0) >= (r.at || 0))) r = x; return r }
let LIB = null
const lib = async () => LIB || (LIB = await import('../lib.js?v=19'))
async function ajoute(col, d) { const { add } = await lib(); return add(col, d) }
async function change(col, id, d) { const { update } = await lib(); return update(col, id, d) }

export function systemeLivres(ctx, SEED, onChange) {
  const me = ctx.WHO, them = me === 'lina' ? 'evan' : 'lina'
  const D = { livres: [], marques: [], soulignes: [], ensemble: [], ensemble_pos: [], ensemble_mots: [] }
  const livresDe = w => { const cach = new Set(D.livres.filter(b => b.hideSeed).map(b => b.hideSeed)); return [...SEED.filter(b => !cach.has(b.id)), ...D.livres.filter(b => b && b.title && !b.hideSeed && !b.removed)].filter(b => b.by === w).sort((a, b) => (a.at || 0) - (b.at || 0)) }
  const marque = (bid, w) => dernier(D.marques, x => x.book === bid && x.by === w)
  const ensemble = () => { const e = dernier(D.ensemble, () => true); return e && !e.ended ? e : null }
  const chap = (eid, w) => (dernier(D.ensemble_pos, x => x.eid === eid && x.by === w) || {}).chap || 0
  const phrases = w => [...livresDe(w).filter(b => b.passage).map(b => ({ id: 'p-' + b.id, text: b.passage, title: b.title, by: w })), ...D.soulignes.filter(x => x.by === w && !x.removed)].slice(-8)
  async function recharger() { await Promise.all(Object.keys(D).map(async c => { const a = await ctx.donnees(c); if (a) D[c] = a })); onChange && onChange() }
  let msg = ''
  const dit = t => { msg = t }

  // ---- la fiche d'un livre ----
  function fiche(b) {
    ctx.panneau('本 · ' + (b.by === me ? 'DANS MA CHAMBRE' : 'DANS LA CHAMBRE ' + DE(b.by)), [], (k, C) => {
      const mine = b.by === me, owner = b.by, m = marque(b.id, owner), e = ensemble(), deja = livresDe(me).some(x => x.title === b.title)
      C.innerHTML = `${msg ? `<p class="aide" style="color:#ffcf7a">${esc(msg)}</p>` : ''}<div class="fiche"><div class="gaff" style="background-image:url('${esc(b.cover)}')"></div><div>
        <h3>${esc(b.title)}</h3><p class="aide">${esc([b.author, b.year].filter(Boolean).join(' · '))}${b.from ? ' · ' + (b.lent ? 'prêté par ' : 'vu chez ') + NOM[b.from] : ''}</p>
        ${b.note ? `<div class="papier"><p>${esc(b.note)}</p></div>` : ''}${b.passage ? `<div class="papier" style="margin-top:8px"><small>UN PASSAGE</small><p>« ${esc(b.passage)} »</p></div>` : ''}
        <div class="lv-sec"><b>LE MARQUE-PAGE ${mine ? '' : DE(owner)}</b>${m && m.total ? `<div class="lv-prog"><i style="width:${Math.min(100, m.page / m.total * 100)}%"></i></div><small>page ${m.page} sur ${m.total}</small>` : '<small>pas encore de marque-page</small>'}
        ${mine ? `<div class="lv-ligne">PAGE <input type="number" min="0" id="lvP" value="${m ? m.page : ''}"> SUR <input type="number" min="1" id="lvT" value="${m ? m.total : ''}"></div><button type="button" class="gros sec" data-a="marque">POSER LE MARQUE-PAGE</button>` : ''}</div>
        ${mine ? `<div class="lv-sec"><b>SOULIGNER UNE PHRASE</b><small>elle flottera dans la chambre</small><textarea id="lvS" rows="2" maxlength="300"></textarea><button type="button" class="gros sec" data-a="souligne">LA FAIRE FLOTTER</button></div>` : ''}
        ${!e || e.title !== b.title ? '<button type="button" class="gros" data-a="ensemble">LE LIRE ENSEMBLE</button>' : ''}
        ${mine ? `<button type="button" class="gros" data-a="preter">LE PRÊTER À ${NOM[them].toUpperCase()}</button><button type="button" class="gros sec" data-a="retirer">LE RETIRER</button>` : `<button type="button" class="gros sec" data-a="veux" ${deja ? 'disabled' : ''}>${deja ? 'DÉJÀ DANS MA CHAMBRE' : 'JE VEUX LE LIRE'}</button>`}
      </div></div>`
      msg = ''
      let arme = 0
      C.querySelectorAll('[data-a]').forEach(x => x.onclick = async () => { ctx.sfx.clic(); const a = x.dataset.a; x.disabled = true
        try {
          if (a === 'marque') { const total = +C.querySelector('#lvT').value || 0, page = +C.querySelector('#lvP').value || 0; if (!total) { dit('Indique aussi le nombre de pages.'); return fiche(b) } await ajoute('marques', { book: b.id, by: me, page: Math.min(page, total), total, at: Date.now() }); dit('Marque-page posé.') }
          if (a === 'souligne') { const t = C.querySelector('#lvS').value.trim(); if (!t) return fiche(b); await ajoute('soulignes', { by: me, text: t.slice(0, 300), title: b.title, book: b.id, at: Date.now() }); dit('La phrase flotte dans la chambre.') }
          if (a === 'ensemble') { await ajoute('ensemble', { title: b.title, author: b.author || '', year: b.year || '', cover: b.cover || '', by: me, at: Date.now() }); dit('Il est posé sur nos deux tables de nuit.') }
          if (a === 'veux') { await ajoute('livres', { by: me, title: b.title, author: b.author || '', year: b.year || '', cover: b.cover || '', note: '', passage: '', from: b.by, at: Date.now() }); dit('Il flotte aussi dans ma chambre.') }
          if (a === 'retirer') { if (Date.now() - arme > 4000) { arme = Date.now(); x.disabled = false; x.textContent = 'APPUIE ENCORE POUR CONFIRMER'; return } if (b.seed) await ajoute('livres', { by: me, hideSeed: b.id, at: Date.now() }); else await change('livres', b.id, { removed: true }); ctx.fermerPanneau(); return recharger() }
          if (a === 'preter') { ctx.fermerPanneau(); onChange && onChange({ pret: b }); await ajoute('livres', { by: them, title: b.title, author: b.author || '', year: b.year || '', cover: b.cover || '', note: b.note || '', passage: b.passage || '', from: me, lent: true, at: Date.now() }); if (b.seed) await ajoute('livres', { by: me, hideSeed: b.id, at: Date.now() }); else await change('livres', b.id, { removed: true }); await recharger(); return ctx.dire([`${b.title}, il est arrivé chez ${NOM[them]} par le fil rouge.`]) }
        } catch (err) { dit('Ça n’a pas marché, réessaie.') }
        await recharger(); fiche(b) }) })
  }

  // ---- les livres d'une chambre ----
  function liste(w) {
    ctx.panneau(w === me ? '本 · MES LIVRES' : '本 · LES LIVRES ' + DE(w), [], (k, C) => { const L = livresDe(w)
      C.innerHTML = (w === me ? '<button type="button" class="gros" data-p>POSER UN LIVRE</button>' : '') + `<button type="button" class="gros sec" data-w>${w === me ? 'LES LIVRES ' + DE(them) : 'MES LIVRES'}</button>` + (L.length ? `<div class="films">${L.map((b, i) => { const m = marque(b.id, w); return `<button type="button" class="film" data-i="${i}"><span class="aff" style="background-image:url('${esc(b.cover)}')"></span><b>${esc(b.title)}</b><small>${esc(b.author || '')}${m && m.total ? ' · ' + Math.round(m.page / m.total * 100) + ' %' : ''}</small></button>` }).join('')}</div>` : `<p class="aide">${NOM[w]} n’a pas encore de livre.</p>`)
      C.querySelector('[data-p]') && (C.querySelector('[data-p]').onclick = () => poser()); C.querySelector('[data-w]').onclick = () => liste(w === me ? them : me)
      C.querySelectorAll('[data-i]').forEach(x => x.onclick = () => { ctx.sfx.clic(); fiche(L[+x.dataset.i]) }) })
  }

  // ---- poser un nouveau livre ----
  const grand = u => u ? u.replace(/\/\d+x\d+bb\./, '/600x600bb.') : ''
  async function itunes(q, n = 8) { try { const j = await (await fetch('https://itunes.apple.com/search?media=ebook&country=fr&limit=' + n + '&term=' + encodeURIComponent(q))).json(); return (j.results || []).map(d => ({ title: d.trackName, author: d.artistName || '', year: (d.releaseDate || '').slice(0, 4), cover: grand(d.artworkUrl100) })) } catch (e) { return [] } }
  async function ol(q) { try { const j = await (await fetch('https://openlibrary.org/search.json?limit=6&fields=title,author_name,first_publish_year,cover_i&q=' + encodeURIComponent(q))).json(); return (j.docs || []).map(d => ({ title: d.title, author: (d.author_name || []).join(', '), year: d.first_publish_year ? String(d.first_publish_year) : '', cover: d.cover_i ? `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg` : '' })) } catch (e) { return [] } }
  function poser() {
    ctx.panneau('本 · POSER UN LIVRE', [], (k, C) => {
      C.innerHTML = `<input type="search" id="lvQ" class="lv-q" placeholder="Titre ou auteur" autocomplete="off"><div class="films" id="lvR"></div><div id="lvF"></div>`
      let tq = 0, choix = null
      const montrer = l => { const R = C.querySelector('#lvR'); R.innerHTML = l.map((b, i) => `<button type="button" class="film" data-i="${i}"><span class="aff" style="background-image:url('${esc(b.cover)}')"></span><b>${esc(b.manuel ? '« ' + b.title + ' »' : b.title)}</b><small>${esc([b.author, b.year].filter(Boolean).join(' · ') || (b.manuel ? 'sans couverture' : ''))}</small></button>`).join('')
        R.querySelectorAll('[data-i]').forEach(x => x.onclick = () => { choix = l[+x.dataset.i]; R.querySelectorAll('.film').forEach(y => y.classList.toggle('on', y === x))
          C.querySelector('#lvF').innerHTML = `<div class="lv-sec"><b>${esc(choix.title)}</b><small>un mot sur ce livre (facultatif)</small><textarea id="lvN" rows="2" maxlength="600"></textarea><small>un passage (facultatif)</small><textarea id="lvPa" rows="2" maxlength="300"></textarea><button type="button" class="gros" id="lvOk">LE FAIRE FLOTTER DANS MA CHAMBRE</button></div>`
          C.querySelector('#lvOk').onclick = async e => { e.target.disabled = true; try { await ajoute('livres', { by: me, title: choix.title.slice(0, 160), author: choix.author || '', year: choix.year || '', cover: choix.cover || '', note: C.querySelector('#lvN').value.trim().slice(0, 600), passage: C.querySelector('#lvPa').value.trim().slice(0, 300), at: Date.now() }) } catch (x) { e.target.disabled = false; return } await recharger(); ctx.fermerPanneau(); ctx.dire(['Il flotte maintenant dans la chambre.']) }
          C.querySelector('#lvF').scrollIntoView({ behavior: 'smooth' }) }) }
      C.querySelector('#lvQ').oninput = e => { clearTimeout(tq); const q = e.target.value.trim(); if (q.length < 2) return; tq = setTimeout(async () => { C.querySelector('#lvR').innerHTML = '<p class="aide">Recherche…</p>'; const [a, b] = await Promise.all([itunes(q), ol(q)]); const vu = new Set(), l = []; for (const x of [...a, ...b]) { const kk = (x.title + '|' + x.author).toLowerCase(); if (vu.has(kk)) continue; vu.add(kk); l.push(x) } l.sort((x, y) => !!y.cover - !!x.cover); l.push({ title: q, manuel: true }); montrer(l.slice(0, 12)) }, 400) }
    })
  }

  // ---- le livre qu'on lit ensemble ----
  function lusEnsemble() {
    const e = ensemble()
    ctx.panneau('本 · LU ENSEMBLE', [], (k, C) => {
      if (!e) { C.innerHTML = '<p class="aide">Pas de livre en cours. Ouvre un livre et appuie sur « le lire ensemble », il se posera sur nos deux tables de nuit.</p>'; return }
      const mc = chap(e.id, me), oc = chap(e.id, them), mots = D.ensemble_mots.filter(x => x.eid === e.id).sort((a, b) => a.chap - b.chap || a.at - b.at)
      C.innerHTML = `${msg ? `<p class="aide" style="color:#ffcf7a">${esc(msg)}</p>` : ''}<div class="fiche"><div class="gaff" style="background-image:url('${esc(e.cover)}')"></div><div><h3>${esc(e.title)}</h3><p class="aide">${esc([e.author, e.year].filter(Boolean).join(' · '))}</p>
        <div class="lv-sec"><b>OÙ ON EN EST</b><small>${NOM[me]} : chapitre ${mc || '—'}<br>${NOM[them]} : chapitre ${oc || '—'}</small><div class="lv-ligne">JE SUIS AU CHAPITRE <input type="number" min="1" id="lvC" value="${mc || ''}"></div><button type="button" class="gros sec" data-a="chap">ENREGISTRER</button></div>
        <div class="lv-sec"><b>UN MOT SUR UN CHAPITRE</b><small>il reste caché tant que l’autre n’a pas atteint ce chapitre</small><div class="lv-ligne">CHAPITRE <input type="number" min="1" id="lvMC" value="${mc || 1}"></div><textarea id="lvM" rows="2" maxlength="500"></textarea><button type="button" class="gros sec" data-a="mot">LAISSER LE MOT</button>
        ${mots.map(x => { const cache = x.by !== me && x.chap > mc; return `<div class="papier" style="margin-top:8px"><small>CHAPITRE ${x.chap} · ${NOM[x.by].toUpperCase()}</small><p>${cache ? 'Un mot t’attend au chapitre ' + x.chap + '.' : esc(x.text)}</p></div>` }).join('')}</div>
        <button type="button" class="gros sec" data-a="fini">ON L’A FINI</button></div></div>`
      msg = ''
      let arme = 0
      C.querySelectorAll('[data-a]').forEach(x => x.onclick = async () => { ctx.sfx.clic(); const a = x.dataset.a
        try {
          if (a === 'chap') { const c = +C.querySelector('#lvC').value || 0; if (!c) return; await ajoute('ensemble_pos', { eid: e.id, by: me, chap: c, at: Date.now() }); dit('C’est noté.') }
          if (a === 'mot') { const t = C.querySelector('#lvM').value.trim(), c = +C.querySelector('#lvMC').value || 1; if (!t) return; await ajoute('ensemble_mots', { eid: e.id, by: me, chap: c, text: t.slice(0, 500), at: Date.now() }); dit('Le mot est laissé.') }
          if (a === 'fini') { if (Date.now() - arme > 4000) { arme = Date.now(); x.textContent = 'APPUIE ENCORE POUR CONFIRMER'; return } await change('ensemble', e.id, { ended: true }); await recharger(); return ctx.fermerPanneau() }
        } catch (err) { dit('Ça n’a pas marché, réessaie.') }
        await recharger(); lusEnsemble() }) })
  }

  function phrase(p) { ctx.panneau('本 · UNE PHRASE SOULIGNÉE', [], (k, C) => {
    C.innerHTML = `<div class="papier"><small>SOULIGNÉE PAR ${NOM[p.by].toUpperCase()}</small><p>« ${esc(p.text)} »</p><small>${esc(p.title || '')}</small></div>` + (p.by === me && !String(p.id).startsWith('p-') ? '<button type="button" class="gros sec" data-e>L’EFFACER</button>' : '')
    const x = C.querySelector('[data-e]'); if (x) x.onclick = async () => { try { await change('soulignes', p.id, { removed: true }) } catch (e) { } await recharger(); ctx.fermerPanneau() } }) }

  return { D, livresDe, phrases, ensemble, marque, recharger, fiche, liste, poser, lusEnsemble, phrase, me, them }
}

// une phrase qui flotte : un papier avec le texte
export function papierPhrase(p) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 200; const x = c.getContext('2d')
  x.fillStyle = '#f4f1eaee'; x.fillRect(0, 0, 512, 200); x.fillStyle = '#1a1a1a'; x.font = 'italic 30px Georgia, serif'
  const mots = ('« ' + p.text + ' »').split(/\s+/); let l = '', y = 48, n = 0
  for (const m of mots) { const t = l ? l + ' ' + m : m; if (x.measureText(t).width > 470 && l) { x.fillText(l, 20, y); y += 38; l = m; if (++n >= 3) { l += '…'; break } } else l = t }
  if (n < 4) x.fillText(l, 20, y); x.fillStyle = '#e8283a'; x.fillRect(20, 178, 120, 4)
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace
  const mesh = new T.Mesh(new T.PlaneGeometry(.9, .35), new T.MeshBasicMaterial({ map: t, transparent: true, side: T.DoubleSide, toneMapped: false })); mesh.userData.p = p; return mesh
}
