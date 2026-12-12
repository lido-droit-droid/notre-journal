// Le jazz dans le jeu : un saxophone ténor au kissa (jouer, jammer avec le trio du jeudi, apprendre), la radio du métro qui passe sa musique,
// ses films en affiches dans la ruelle, ses disques au mur du disquaire, et les histoires de jazz du patron.
import * as T from 'three'
import { ctx, ALLER } from './moteur.js?v=1797068786'
import { std, put, box, cyl, grp, tex, plane } from './kit.js?v=1797068786'

// ---------- le son du saxophone (synthèse : souffle, anche, vibrato) ----------
const AC = () => ctx.ac && ctx.ac(), OUT = () => (ctx.master && ctx.master()) || AC().destination
function souffle(x, f, vol = .22) { const t = x.currentTime, o = x.createOscillator(), o2 = x.createOscillator(), filt = x.createBiquadFilter(), g = x.createGain(), vib = x.createOscillator(), vg = x.createGain()
  o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = f; o2.frequency.value = f * 1.002; filt.type = 'lowpass'; filt.Q.value = 3; filt.frequency.setValueAtTime(f * 2, t); filt.frequency.linearRampToValueAtTime(f * 5.5, t + .08)
  vib.frequency.value = 5.2; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(f * .012, t + .35); vib.connect(vg); vg.connect(o.frequency); vg.connect(o2.frequency)
  const m2 = x.createGain(); m2.gain.value = .35; o.connect(filt); o2.connect(m2); m2.connect(filt); filt.connect(g); g.connect(OUT())
  const n = x.createBufferSource(), b = x.createBuffer(1, x.sampleRate, x.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; n.buffer = b; n.loop = true; const nf = x.createBiquadFilter(), ng = x.createGain(); nf.type = 'bandpass'; nf.frequency.value = f * 3; nf.Q.value = 1; ng.gain.value = .05; n.connect(nf); nf.connect(ng); ng.connect(g)
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .05); g.gain.linearRampToValueAtTime(vol * .8, t + .2); o.start(t); o2.start(t); vib.start(t); n.start(t)
  return () => { const t2 = x.currentTime; g.gain.cancelScheduledValues(t2); g.gain.setValueAtTime(g.gain.value, t2); g.gain.exponentialRampToValueAtTime(.001, t2 + .12); [o, o2, vib, n].forEach(s => s.stop(t2 + .15)) } }
// la gamme blues en do (ce qu'on entend), avec les noms que lit un saxophone ténor, qui est en si bémol
const GAMME = [['DO', 261.63, 'RÉ'], ['MI♭', 311.13, 'FA'], ['FA', 349.23, 'SOL'], ['FA♯', 369.99, 'SOL♯'], ['SOL', 392.0, 'LA'], ['SI♭', 466.16, 'DO'], ['DO', 523.25, 'RÉ'], ['MI♭', 622.25, 'FA']]
// « When the Saints Go Marching In », un air traditionnel : les notes dans la gamme de do majeur
const SAINTS = { nom: 'When the Saints Go Marching In', notes: [['DO', 261.63], ['MI', 329.63], ['FA', 349.23], ['SOL', 392], ['DO', 261.63], ['MI', 329.63], ['FA', 349.23], ['SOL', 392], ['DO', 261.63], ['MI', 329.63], ['FA', 349.23], ['SOL', 392], ['MI', 329.63], ['DO', 261.63], ['MI', 329.63], ['RÉ', 293.66]] }
const GAMME_MAJ = [['DO', 261.63], ['RÉ', 293.66], ['MI', 329.63], ['FA', 349.23], ['SOL', 392], ['LA', 440], ['SI', 493.88], ['DO', 523.25]]

// ---------- le trio du jeudi : contrebasse, batterie aux balais, piano, sur une grille de blues de douze mesures ----------
function trio(x, bpm = 112) { const beat = 60 / bpm, t0 = x.currentTime + .2, out = x.createGain(); out.gain.value = .7; out.connect(OUT()); const fin = []
  const GR = [0, 0, 0, 0, 5, 5, 0, 0, 7, 5, 0, 7], base = 65.41, deg = r => base * Math.pow(2, r / 12)
  const note = (f, t, d, type = 'triangle', v = .25) => { const o = x.createOscillator(), g = x.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .02); fin.push(o) }
  const balai = (t, v) => { const n = x.createBufferSource(), b = x.createBuffer(1, x.sampleRate * .2, x.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length); n.buffer = b; const f = x.createBiquadFilter(), g = x.createGain(); f.type = 'highpass'; f.frequency.value = 3000; g.gain.value = v; n.connect(f); f.connect(g); g.connect(out); n.start(t); fin.push(n) }
  for (let tour = 0; tour < 2; tour++) for (let m = 0; m < 12; m++) { const r = GR[m], tm = t0 + (tour * 12 + m) * 4 * beat
    ;[0, 4, 7, 10].forEach((iv, b) => note(deg(r + [0, 4, 7, 9][b] - (b === 3 && m % 2 ? 1 : 0)), tm + b * beat, beat * .9, 'triangle', .3))
    for (let b = 0; b < 4; b++) { balai(tm + b * beat, b % 2 ? .09 : .05); balai(tm + b * beat + beat * .66, .03) }
    ;[2, 5].forEach(b2 => [4, 10, 14].forEach(iv => note(deg(r + 24 + iv), tm + b2 * beat * .75, beat * .5, 'sine', .05))) }
  const duree = 24 * 4 * beat + .4; return { duree, stop() { out.gain.setTargetAtTime(0, x.currentTime, .1); fin.forEach(o => { try { o.stop() } catch (e) { } }) } } }

// ---------- le panneau du saxophone ----------
export function saxophone(mode = 'menu') { const x = AC(); if (!x) return; try { ctx.stopMusique && ctx.stopMusique() } catch (e) { }
  const O = document.createElement('div'); O.id = 'saxo'; document.body.appendChild(O); requestAnimationFrame(() => O.classList.add('on'))
  let bande = null, joue = {}, apprend = null, notesJouees = 0, finJam = 0
  const fermer = () => { bande && bande.stop(); Object.values(joue).forEach(f => f()); O.classList.remove('on'); setTimeout(() => O.remove(), 300); clearTimeout(finJam) }
  const touches = (gam, cible) => `<div class="sx-touches">${gam.map(([n, f, ten], i) => `<button type="button" data-i="${i}" class="${cible === i ? 'cible' : ''}"><b>${n}</b>${ten ? `<small>ténor : ${ten}</small>` : ''}</button>`).join('')}</div>`
  function brancher(gam, apres) { O.querySelectorAll('[data-i]').forEach(b => { const i = +b.dataset.i, on = e => { e.preventDefault(); if (joue[i]) return; joue[i] = souffle(x, gam[i][1]); b.classList.add('appuye'); notesJouees++; apres && apres(i) }, off = () => { joue[i] && joue[i](); delete joue[i]; b.classList.remove('appuye') }
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointerleave', off); b.addEventListener('pointercancel', off) }) }
  function menu() { O.innerHTML = `<div class="sx-tete"><button type="button" data-x>✕</button><div><small>サックス · LE SAXOPHONE TÉNOR</small><b>Le sax du kissa</b></div></div><div class="sx-menu">
      <button type="button" data-m="jam"><b>LA JAM DU JEUDI</b><small>Le trio joue un blues, à toi d’improviser. Toutes les touches sonnent juste dessus.</small></button>
      <button type="button" data-m="libre"><b>JOUER LIBREMENT</b><small>La gamme blues, sans accompagnement.</small></button>
      <button type="button" data-m="saints"><b>APPRENDRE UN AIR</b><small>When the Saints Go Marching In, l’air traditionnel de La Nouvelle-Orléans, note par note.</small></button>
      <button type="button" data-m="gamme"><b>LES GAMMES</b><small>La gamme majeure puis la gamme blues, comme on les travaille tous les jours.</small></button>
      <p class="aide">Un saxophone ténor est un instrument en si bémol, la note écrite sur la partition sonne un ton plus bas. Sous chaque touche, le nom de la note pour un ténor.</p></div>`
    O.querySelector('[data-x]').onclick = fermer; O.querySelectorAll('[data-m]').forEach(b => b.onclick = () => ({ jam, libre, saints: () => apprendre(SAINTS), gamme: () => apprendre({ nom: 'Les gammes', notes: [...GAMME_MAJ, ...GAMME_MAJ.slice().reverse(), ...GAMME.map(([n, f]) => [n, f]), ...GAMME.map(([n, f]) => [n, f]).reverse()] }) })[b.dataset.m]()) }
  function retour(t) { return `<div class="sx-tete"><button type="button" data-r>←</button><div><small>サックス</small><b>${t}</b></div></div>` }
  function libre() { O.innerHTML = retour('Jouer librement') + '<p class="sx-aide">Garde le doigt appuyé pour tenir la note.</p>' + touches(GAMME); O.querySelector('[data-r]').onclick = menu; brancher(GAMME) }
  function jam() { notesJouees = 0; bande = trio(x); O.innerHTML = retour('La jam du jeudi') + '<p class="sx-aide" id="sxJ">Le trio commence, deux grilles de blues. Entre quand tu veux.</p>' + touches(GAMME); O.querySelector('[data-r]').onclick = () => { bande && bande.stop(); bande = null; menu() }; brancher(GAMME)
    finJam = setTimeout(() => { bande = null; const n = notesJouees, avis = n < 8 ? 'Le patron sourit. « Tu peux jouer plus fort, tu sais. »' : n < 40 ? 'Quelques têtes se tournent vers toi. Le contrebassiste te fait un signe.' : 'La salle applaudit. Le pianiste te dit « reviens jeudi prochain ».'
      const k = 'nj-saxo'; let s = {}; try { s = JSON.parse(localStorage.getItem(k)) || {} } catch (e) { } s.jams = (s.jams || 0) + 1; s.notes = (s.notes || 0) + n; try { localStorage.setItem(k, JSON.stringify(s)) } catch (e) { }
      ctx.action('jam'); if (n >= 40) ctx.gagner && ctx.gagner(10); const j = O.querySelector('#sxJ'); if (j) j.textContent = avis + ` (${s.jams} jam${s.jams > 1 ? 's' : ''} au kissa)` }, bande.duree * 1000) }
  function apprendre(air) { let k = 0; const gam = [...new Map(air.notes.map(n => [n[0] + n[1], n])).values()].sort((a, b) => a[1] - b[1])
    const dess = () => { const c = k < air.notes.length ? gam.findIndex(n => n[1] === air.notes[k][1]) : -1; O.innerHTML = retour(air.nom) + `<p class="sx-aide">${k < air.notes.length ? `Note ${k + 1} sur ${air.notes.length} : ${air.notes[k][0]}. La touche allumée.` : 'Tu l’as joué en entier.'}</p>` + touches(gam, c) + (k >= air.notes.length ? '<button type="button" class="gros" data-z>RECOMMENCER</button>' : ''); O.querySelector('[data-r]').onclick = menu; const z = O.querySelector('[data-z]'); if (z) z.onclick = () => { k = 0; dess() }
      brancher(gam, i => { if (k < air.notes.length && gam[i][1] === air.notes[k][1]) { k++; setTimeout(() => { if (k >= air.notes.length) { ctx.action('saxo-air'); ctx.gagner && ctx.gagner(5) } dess() }, 260) } }) }
    dess() }
  mode === 'jam' ? jam() : menu() }
Object.assign(ctx, { saxophone })

// ---------- au kissa : le sax sur son pied, les histoires du patron ----------
const HISTOIRES = ['En 1959, Sonny Rollins a arrêté de jouer en public. Pendant deux ans, il est allé travailler son saxophone tout seul sur le pont de Williamsburg, à New York, pour ne pas gêner ses voisins.', 'Charlie Parker, on l’appelait Bird. Personne n’est d’accord sur l’origine du surnom, mais tout le monde est d’accord qu’il a changé le saxophone alto pour toujours.', 'C’est Billie Holiday qui a appelé Lester Young « Pres », le président. Lui l’appelait Lady Day.', 'A Love Supreme, Coltrane l’a enregistré en une seule journée, en décembre 1964, avec McCoy Tyner, Jimmy Garrison et Elvin Jones.', 'Au Japon, les jazz kissa existent depuis avant la guerre. On venait écouter des disques trop chers pour les acheter, et on écoutait en silence.', 'Dexter Gordon a vécu à Copenhague pendant presque quinze ans. Il disait qu’en Europe on le traitait comme un artiste.', 'Le saxophone, c’est un Belge qui l’a inventé, Adolphe Sax, dans les années 1840. Il voulait un instrument entre les bois et les cuivres.', 'Les Japonais ont leurs propres légendes du jazz. Sadao Watanabe joue du saxophone alto depuis les années cinquante.', 'Round Midnight, c’est Thelonious Monk qui l’a écrit, et c’est devenu le standard le plus enregistré du jazz.', 'Un ténor, ça se règle à l’anche. Trop dure, tu t’épuises. Trop molle, le son s’écrase. Chacun cherche la sienne pendant des années.']
const faits = new WeakSet()
ALLER.push(L => { if (faits.has(L.scene)) return
  if (L.id === 'bar') { faits.add(L.scene); const s = grp(L.scene, -2.6, 0, -.6, .4); for (let i = 0; i < 3; i++) { const p = cyl(s, .012, .012, .5, std('#222', { metalness: .8 }), Math.cos(i * 2.1) * .12, .25, Math.sin(i * 2.1) * .12, 6); p.rotation.set(Math.sin(i * 2.1) * .3, 0, -Math.cos(i * 2.1) * .3) }
    const or = std('#c8962a', { metalness: .95, roughness: .25 }); const corps = cyl(s, .035, .05, .55, or, 0, .78, 0, 16); const pav = cyl(s, .1, .05, .16, or, .07, .52, 0, 20); pav.rotation.z = -.9; const bec = cyl(s, .016, .02, .18, std('#111'), -.03, 1.12, 0, 10); bec.rotation.z = .5
    L.choses = L.choses || []; L.choses.push({ x: -2.3, z: .2, r: 1.0, lab: 'LE SAXOPHONE', act: () => saxophone() }, { x: -1.0, z: -.8, r: 1.0, lab: 'UNE HISTOIRE DE JAZZ', act: () => { const k = (ctx.E().cpt.histoire || 0) % HISTOIRES.length; ctx.action('histoire'); ctx.dire([HISTOIRES[k]], null, 'LE PATRON') } }) }
  if (L.id === 'ruelle') { faits.add(L.scene); affiches().then(l => l.slice(0, 5).forEach((u, i) => { const t = new T.TextureLoader(); t.setCrossOrigin('anonymous'); t.load(u, tx => { tx.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(.7, 1.0), new T.MeshBasicMaterial({ map: tx, toneMapped: false })); const z = [-2.2, -4.4, -9.4, -11.4, -13.2][i]; m.position.set(-2.43, 1.7, z); m.rotation.y = Math.PI / 2; L.scene.add(m); box(L.scene, .02, 1.08, .78, std('#111'), -2.445, 1.7, z) }) })) }
  if (L.id === 'disquaire') { faits.add(L.scene); pochettes().then(l => l.slice(0, 8).forEach((u, i) => { const t = new T.TextureLoader(); t.setCrossOrigin('anonymous'); t.load(u, tx => { tx.colorSpace = T.SRGBColorSpace; const m = new T.Mesh(new T.PlaneGeometry(.5, .5), new T.MeshBasicMaterial({ map: tx, toneMapped: false })); m.position.set(-3.2 + i * .9, 2.45, -3.86); L.scene.add(m) }) })) }
  if (L.id === 'train' && !(ctx.ambianceDe && ctx.ambianceDe('train'))) radioMetro(true)
  else if (radioOn) radioOn = false }) // la musique continue après le métro, on l'arrête avec la croix

// ---------- ses films, ses disques ----------
async function affiches() { try { const { SEEN_FILMS } = await import('../evan-films.js'); const { IMG, search } = await import('../tmdb.js'); const l = SEEN_FILMS.filter(f => f.liked || f.rating >= 8).sort(() => Math.random() - .5).slice(0, 8), out = []
  for (const f of l) { try { const r = await search(f.title); const b = (f.year ? r.find(x => Math.abs(+x.year - f.year) <= 1) : null) || r[0]; if (b && b.poster) out.push(IMG(b.poster, 'w342')) } catch (e) { } if (out.length >= 5) break } return out } catch (e) { return [] } }
async function sesSons() { const l = []; try { const e = await ctx.donnees('ecoutes'); for (const x of e || []) if (x && x.title && !x.gone && /evan/i.test(x.byWho || x.by || '')) l.push({ id: x.trackId || 0, title: x.title, artist: x.artist || '', art: x.art || '' }) } catch (e) { }
  try { const p = await ctx.donnees('playlists'); for (const pl of p || []) for (const t of (pl && pl.tracks) || []) if (t && t.t) l.push({ id: t.d || 0, title: t.t, artist: t.a || '', art: t.art || '' }) } catch (e) { }
  try { l.push(...(ctx.sonsRap ? ctx.sonsRap() : []), ...(ctx.sonsRap ? ctx.sonsRap() : [])) } catch (e) { }
  if (l.length < 6) { try { l.push(...((await ctx.nosSons()) || [])) } catch (e) { } } return l }
async function pochettes() { const l = (await sesSons()).filter(t => t.art); const vu = new Set(); return l.filter(t => !vu.has(t.art) && vu.add(t.art)).sort(() => Math.random() - .5).map(t => String(t.art).replace(/\/\d+x\d+bb\./, '/600x600bb.')) }

// ---------- la radio du métro ----------
let radioOn = false
// dans le métro : notre musique et nos playlists
async function radioSons() { const l = []; try { l.push(...((await ctx.nosSons()) || [])) } catch (e) { } try { const p = await ctx.donnees('playlists'); for (const pl of p || []) for (const t of (pl && pl.tracks) || []) if (t && t.t) l.push({ id: t.d || 0, title: t.t, artist: t.a || '', art: t.art || '' }) } catch (e) { } return l }
async function radioMetro(on) { if (!on) { radioOn = false; try { ctx.stopMusique && ctx.stopMusique() } catch (e) { } return }
  if (radioOn || document.querySelector('#musique.on')) return; const l = (await radioSons()).sort(() => Math.random() - .5).slice(0, 25); if (!l.length) return; radioOn = true
  ctx.banniere('車内放送 · DANS LE MÉTRO', l[0].title + (l[0].artist ? ' · ' + l[0].artist : ''), 'ok'); try { ctx.jouerListe && ctx.jouerListe(l, 0) } catch (e) { } }
