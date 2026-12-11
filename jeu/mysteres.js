// Les mystères : des choses à manipuler dans la ville, comme dans la cuisine.
// Les indices sont dans les lieux eux-mêmes, rien n'est écrit dans le carnet avant d'avoir trouvé.
import { ctx } from './moteur.js?v=1796999947'
import { panneau, fermer } from './panneaux.js?v=1796999947'

export const MYSTERES = {
  casier: { lieu: 'poste-int', nom: 'Le casier postal', kj: '私書箱', type: 'code', n: 4, sol: '2511', aide: 'Un petit casier fermé par un cadenas à quatre chiffres.', fin: 'Dedans il y avait une carte postale de moi. Je t’écris même quand t’es pas là.' },
  radio: { lieu: 'route', nom: 'La radio du 4x4', kj: 'ラジオ', type: 'cadran', min: 76, max: 95, pas: .1, sol: 81.3, tol: .05, unite: ' FM', aide: 'La radio grésille. Il faut trouver la bonne station.', fin: 'La radio de Tokyo. Monte le son, c’est notre chanson qui passe.' },
  projecteur: { lieu: 'planetarium-int', nom: 'Les plaques du projecteur', kj: '投影機', type: 'ordre', items: ['Le Cygne', 'Orion', 'Cassiopée', 'Les Pléiades'], sol: ['Orion', 'Les Pléiades', 'Cassiopée', 'Le Cygne'], aide: 'Quatre plaques de verre à remettre dans l’ordre de la séance.', fin: 'Le projecteur s’allume tout seul. Le ciel est remis dans l’ordre.' },
  jukebox: { lieu: 'bar', nom: 'Le jukebox', kj: 'ジュークボックス', type: 'code', n: 4, sol: '1959', aide: 'Le jukebox demande un numéro à quatre chiffres.', fin: 'Kind of Blue. Le patron sourit, c’est son disque préféré.' },
  cloches: { lieu: 'sanctuaire', nom: 'Les clochettes', kj: '鈴', type: 'echo', n: 4, long: 6, aide: 'Le vent fait sonner les clochettes. Il faut rejouer ce qu’il joue.', fin: 'Les clochettes se taisent. Il paraît que c’est porte-bonheur.' },
  rythme: { lieu: 'disquaire', nom: 'La boîte à rythmes', kj: 'リズム', type: 'rythme', rangs: ['GROSSE CAISSE', 'CAISSE CLAIRE', 'CHARLEY'], sol: [[0, 3, 4], [2, 6], [0, 2, 4, 6]], aide: 'Une vieille boîte à rythmes. Le flyer sur le mur montre le motif.', fin: 'Boom bap. Le disquaire hoche la tête en rythme.' },
  bobines: { lieu: 'salle-cine', nom: 'Les bobines', kj: 'フィルム', type: 'ordre', items: ['La nuit', 'Midi', 'L’aube', 'Le couchant'], sol: ['L’aube', 'Midi', 'Le couchant', 'La nuit'], aide: 'Quatre bobines mélangées. Il faut les remettre dans l’ordre du film.', fin: 'Le film reprend dans l’ordre. Une journée entière, de l’aube à la nuit.' },
  jumelles: { lieu: 'belvedere', nom: 'Les jumelles', kj: '双眼鏡', type: 'cadran', min: 0, max: 359, pas: 1, sol: 332, tol: 2, unite: '°', aide: 'Les jumelles tournent sur leur pied. Vers où regarder ?', fin: 'Tout au bout, à 9 712 km, il y a Paris. Et moi dedans.' },
  telephone: { lieu: 'falaise', nom: 'Le cadran du téléphone', kj: 'ダイヤル', type: 'code', n: 4, sol: '9712', aide: 'Le vieux téléphone a un cadran. Quel numéro composer ?', fin: 'Ça sonne dans le vide, et puis le vent. Je crois que j’ai entendu.' },
  photo: { lieu: 'galerie', nom: 'La photo cachée', kj: '写真', type: 'choix', n: 6, sol: 4, aide: 'Une de ces photos n’est pas comme les autres.', fin: 'Celle avec le fil. C’était pour toi depuis le début.' }
}
const E = () => ctx.E()
export const resolu = id => E().mys && E().mys[id]
function gagne(id) { const m = MYSTERES[id], e = E(); e.mys = e.mys || {}; if (e.mys[id]) return; e.mys[id] = Date.now(); ctx.gagner(20); ctx.sfx.quete(); fermer(); ctx.banniere('謎解き · MYSTÈRE RÉSOLU', m.nom, 'quete'); setTimeout(() => ctx.dire([m.fin]), 1200)
  const n = Object.keys(e.mys).length; if (n === 5 || n === 10) setTimeout(() => ctx.banniere('実績 · SUCCÈS', n === 10 ? 'Tous les mystères' : 'Cinq mystères', 'quete'), 4500); ctx.sauver() }

export function mystere(id) { const m = MYSTERES[id], e = E(); e.mysVu = e.mysVu || {}; if (!e.mysVu[id]) { e.mysVu[id] = Date.now(); ctx.sauver() }
  if (resolu(id)) return ctx.dire(['Celui-là tu l’as déjà résolu. ' + m.fin])
  panneau(m.kj + ' · ' + m.nom.toUpperCase(), [['m', '']], (k, C) => {
    C.innerHTML = `<p class="aide">${m.aide}</p><div class="myst"></div>`; const Z = C.querySelector('.myst')
    if (m.type === 'code') { const v = Array(m.n).fill(0); Z.innerHTML = `<div class="roues">${v.map((_, i) => `<div class="roue"><button type="button" data-i="${i}" data-d="1">▲</button><b>0</b><button type="button" data-i="${i}" data-d="-1">▼</button></div>`).join('')}</div><button type="button" class="gros" data-ok>ESSAYER</button>`
      Z.querySelectorAll('[data-d]').forEach(b => b.onclick = () => { const i = +b.dataset.i; v[i] = (v[i] + +b.dataset.d + 10) % 10; Z.querySelectorAll('.roue b')[i].textContent = v[i]; ctx.bip(1400 + v[i] * 40, 0, .04, .03, 'square') })
      Z.querySelector('[data-ok]').onclick = () => v.join('') === m.sol ? gagne(id) : (ctx.sfx.non(), Z.querySelector('.roues').classList.remove('non'), void Z.offsetWidth, Z.querySelector('.roues').classList.add('non')) }
    if (m.type === 'cadran') { let v = m.min; Z.innerHTML = `<div class="cadran"><b>${m.min}${m.unite}</b><input type="range" min="${m.min}" max="${m.max}" step="${m.pas}" value="${m.min}"><div class="bruit"></div></div>`
      const r = Z.querySelector('input'), b = Z.querySelector('b'), br = Z.querySelector('.bruit'); r.oninput = () => { v = +r.value; b.textContent = (m.pas < 1 ? v.toFixed(1) : v) + m.unite; const d = Math.abs(v - m.sol); br.style.opacity = Math.min(1, d / 3); ctx.bip(200 + Math.random() * 600, 0, .03, Math.min(.03, d * .01), 'sawtooth'); if (d <= m.tol + 1e-6) setTimeout(() => Math.abs(+r.value - m.sol) <= m.tol + 1e-6 && gagne(id), 700) } }
    if (m.type === 'ordre') { const v = [...m.items]; let sel = -1; const dessine = () => { Z.innerHTML = `<div class="tuiles">${v.map((t, i) => `<button type="button" data-i="${i}" class="${i === sel ? 'on' : ''}"><small>${i + 1}</small>${t}</button>`).join('')}</div><p class="aide" style="color:#ffd45a">${sel < 0 ? 'Touche une plaque pour la prendre.' : 'Maintenant touche la plaque avec laquelle l’échanger.'}</p>`
        Z.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const i = +b.dataset.i; ctx.bip(sel < 0 ? 660 : 880, 0, .08, .06, 'triangle'); ctx.vibre && ctx.vibre(10); if (sel < 0) sel = i; else { [v[sel], v[i]] = [v[i], v[sel]]; sel = -1; if (v.join('|') === m.sol.join('|')) { dessine(); return setTimeout(() => gagne(id), 400) } } dessine() }) }; dessine() }
    if (m.type === 'echo') { const notes = [523, 659, 784, 988], seq = []; for (let i = 0; i < m.long; i++) seq.push((Math.random() * m.n) | 0); let pos = 0, ecoute = false
      Z.innerHTML = `<div class="cloches">${notes.map((f, i) => `<button type="button" data-i="${i}">鈴</button>`).join('')}</div><button type="button" class="gros sec" data-v>LE VENT</button>`
      const bts = Z.querySelectorAll('[data-i]'), joue = i => { ctx.bip(notes[i], 0, 1.2, .05, 'triangle'); bts[i].classList.add('on'); setTimeout(() => bts[i].classList.remove('on'), 300) }
      Z.querySelector('[data-v]').onclick = () => { if (ecoute) return; ecoute = true; pos = 0; seq.forEach((n, k) => setTimeout(() => joue(n), 500 + k * 600)); setTimeout(() => ecoute = false, 500 + seq.length * 600) }
      bts.forEach(b => b.onclick = () => { if (ecoute) return; const i = +b.dataset.i; joue(i); if (i === seq[pos]) { pos++; if (pos === seq.length) setTimeout(() => gagne(id), 600) } else { pos = 0; setTimeout(() => ctx.sfx.non(), 300) } }) }
    if (m.type === 'rythme') { const v = m.rangs.map(() => Array(8).fill(0)); let timer = 0, k8 = 0
      Z.innerHTML = `<div class="grille-r">${m.rangs.map((r, i) => `<small>${r}</small><div>${v[i].map((_, j) => `<button type="button" data-r="${i}" data-j="${j}"></button>`).join('')}</div>`).join('')}</div><button type="button" class="gros" data-p>▶ ÉCOUTER</button>`
      Z.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { const i = +b.dataset.r, j = +b.dataset.j; v[i][j] ^= 1; b.classList.toggle('on', !!v[i][j]); ctx.bip([60, 200, 4000][i], 0, .08, .05, i === 2 ? 'square' : 'triangle')
        if (m.sol.every((s, r) => v[r].every((x, j) => !!x === s.includes(j)))) setTimeout(() => { clearInterval(timer); gagne(id) }, 800) })
      Z.querySelector('[data-p]').onclick = () => { clearInterval(timer); k8 = 0; timer = setInterval(() => { v.forEach((r, i) => r[k8 % 8] && ctx.bip([60, 200, 4000][i], 0, .08, .06, i === 2 ? 'square' : 'triangle')); Z.querySelectorAll('.grille-r div').forEach(d => [...d.children].forEach((c, j) => c.classList.toggle('cur', j === k8 % 8))); if (++k8 >= 32 || !Z.isConnected) clearInterval(timer) }, 220) } }
    if (m.type === 'choix') { const tons = [['#2a3a4a', '#8ab0d8'], ['#3a2a1a', '#d8b878'], ['#1a2a1a', '#a8d8b8'], ['#2a1a2a', '#d8a8d0'], ['#1a1a1a', '#e8e4dc'], ['#3a3a2a', '#e8e0a8']]
      Z.innerHTML = `<div class="choix">${tons.map((t, i) => `<button type="button" data-i="${i}" style="background:linear-gradient(160deg,${t[0]},${t[1]})">${i === m.sol ? '<i></i>' : ''}</button>`).join('')}</div>`
      Z.querySelectorAll('[data-i]').forEach(b => b.onclick = () => +b.dataset.i === m.sol ? gagne(id) : (ctx.sfx.non(), b.classList.add('non'))) }
  }) }

export function mysteresCarnet() { const e = E(), mys = e.mys || {}, vu = e.mysVu || {}, n = Object.keys(mys).length
  return `<p class="aide">${n} sur ${Object.keys(MYSTERES).length}. Les autres attendent quelque part, il faut ouvrir l’œil.</p>` + Object.entries(MYSTERES).filter(([k]) => vu[k] || mys[k]).map(([k, m]) => `<div class="en${mys[k] ? ' ok' : ''}"><b>${mys[k] ? '✓' : '?'}</b><span><b style="color:inherit;font-family:inherit">${m.nom}</b><br>${mys[k] ? m.fin : m.aide}</span></div>`).join('') }

Object.assign(ctx, { mystere, mysteresCarnet, MYSTERES })
