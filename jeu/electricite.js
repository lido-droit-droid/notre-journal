// L'électricité de la maison : dix leçons qui s'ouvrent l'une après l'autre.
// Chaque leçon : un cours, deux petites questions, puis tu câbles pour de vrai sur le schéma, et on met sous tension.
// Le circuit est vraiment calculé (loi d'Ohm, nœuds), aux normes du Japon : 100 V, phase noire, neutre blanc, terre verte.
import { ctx } from './moteur.js?v=1797618944'
import { panneau, fermer } from './panneaux.js?v=1797618944'

const U = 100
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])

// ---------- les composants : leurs bornes (position relative) ----------
const BORNES = {
  source: [['L', -22, 26, 'phase'], ['N', 0, 26, 'neutre'], ['E', 22, 26, 'terre']],
  tableau: [['L', -50, 30, 'phase'], ['N', 0, 30, 'neutre'], ['E', 50, 30, 'terre']],
  disj: [['o', 0, 26, 'sortie']],
  lampe: [['a', -14, 24, ''], ['b', 14, 24, '']],
  inter: [['a', -18, 0, ''], ['b', 18, 0, '']],
  va: [['c', -20, 0, 'C'], ['1', 20, -12, '1'], ['2', 20, 12, '2']],
  prise: [['a', -14, 22, ''], ['b', 14, 22, ''], ['e', 0, -22, '⏚']],
  appareil: [['a', -16, 26, ''], ['b', 16, 26, ''], ['e', 0, -26, '⏚']],
  boite: [['j1', -16, -16, ''], ['j2', 16, -16, ''], ['j3', -16, 16, ''], ['j4', 16, 16, '']]
}

// ---------- le calcul du circuit ----------
// on fusionne tout ce qui est relié sans résistance (fils, interrupteurs fermés, disjoncteurs enclenchés),
// puis on résout les tensions de chaque nœud (méthode des nœuds), phase à 100 V et neutre à 0 V.
function resoudre(N) { const p = {}, f = x => p[x] === undefined ? (p[x] = x) : p[x] === x ? x : (p[x] = f(p[x])), u = (a, b) => { p[f(a)] = f(b) }
  const R = [], comp = N.comps
  // un fil tiré de la phase du tableau vers un disjoncteur ne fait qu'alimenter ce disjoncteur : il ne doit pas le contourner
  // (sinon, en câblant « phase → disjoncteur → appareil », tous les disjoncteurs se retrouvent reliés entre eux)
  const types = {}; for (const c of comp) types[c.id] = c.t
  const estO = t => types[t.split('.')[0]] === 'disj' && t.endsWith('.o'), estL = t => (types[t.split('.')[0]] === 'tableau' || types[t.split('.')[0]] === 'source') && t.endsWith('.L')
  for (const w of N.fils) if (!w.coupe && !((estO(w.a) && estL(w.b)) || (estL(w.a) && estO(w.b)))) u(w.a, w.b)
  for (const c of comp) { const k = c.id + '.'
    if (c.t === 'inter' && c.on) u(k + 'a', k + 'b')
    if (c.t === 'va') u(k + 'c', k + (c.pos ? '2' : '1'))
    if (c.t === 'boite') { u(k + 'j1', k + 'j2'); u(k + 'j1', k + 'j3'); u(k + 'j1', k + 'j4') }
    if (c.t === 'disj' && c.on && !c.declenche) u(k + 'o', 'SRC.L')
    if (c.t === 'tableau') { u(k + 'L', 'SRC.L'); u(k + 'N', 'SRC.N'); u(k + 'E', 'SRC.E') }
    if (c.t === 'source') { u(k + 'L', 'SRC.L'); u(k + 'N', 'SRC.N'); u(k + 'E', 'SRC.E') }
    if ((c.t === 'lampe' || c.t === 'appareil' || c.t === 'prise') && c.w) R.push({ c, a: k + 'a', b: k + 'b', r: U * U / c.w }) }
  const L = f('SRC.L'), Nn = f('SRC.N'), court = L === Nn, terreNeutre = f('SRC.E') === Nn && N.niveau !== 'tableau'
  if (court) return { court: true, f, R }
  // les nœuds inconnus
  const id = {}, liste = []; for (const r of R) for (const x of [f(r.a), f(r.b)]) if (x !== L && x !== Nn && id[x] === undefined) { id[x] = liste.length; liste.push(x) }
  const n = liste.length, G = Array.from({ length: n }, () => Array(n + 1).fill(0)), V = x => x === L ? U : x === Nn ? 0 : null
  for (const r of R) { const A = f(r.a), B = f(r.b), g = 1 / r.r; for (const [X, Y] of [[A, B], [B, A]]) { if (id[X] === undefined) continue; const i = id[X]; G[i][i] += g; if (id[Y] !== undefined) G[i][id[Y]] -= g; else G[i][n] += g * (V(Y) || 0) } }
  for (let i = 0; i < n; i++) G[i][i] += 1e-9
  for (let i = 0; i < n; i++) { let m = i; for (let k = i + 1; k < n; k++) if (Math.abs(G[k][i]) > Math.abs(G[m][i])) m = k;[G[i], G[m]] = [G[m], G[i]]; for (let k = 0; k < n; k++) if (k !== i) { const q = G[k][i] / G[i][i]; for (let j = i; j <= n; j++) G[k][j] -= q * G[i][j] } }
  const v = x => x === L ? U : x === Nn ? 0 : id[x] === undefined ? 0 : G[id[x]][n] / G[id[x]][id[x]]
  const app = {}; for (const r of R) { const du = Math.abs(v(f(r.a)) - v(f(r.b))); app[r.c.id] = { du, p: du * du / r.r, i: du / r.r } }
  return { court: false, f, v, app, R, terreNeutre }
}
const tension = (N, s, a, b) => { if (s.court) return 0; return Math.abs(s.v(s.f(a)) - s.v(s.f(b))) }

// courant dans chaque disjoncteur : on ne laisse que lui enclenché et on regarde ce qui est tiré
function courants(N) { const D = N.comps.filter(c => c.t === 'disj'), o = {}; for (const d of D) { const sauve = D.map(x => x.on); D.forEach(x => x.on = x === d && sauve[D.indexOf(x)]); const s = resoudre(N); o[d.id] = s.court ? Infinity : Object.values(s.app).reduce((a, x) => a + x.i, 0); D.forEach((x, i) => x.on = sauve[i]) } return o }

// ---------- les leçons ----------
const L_ = [
  { id: 'courant', nom: 'Le courant', kj: '電流',
    cours: ['Au Japon, le courant de la maison est à 100 volts. En France il est à 230 volts, c’est pour ça que certains appareils français ne marchent pas là-bas.', 'Le courant arrive par deux fils. La phase est « sous tension », au Japon elle est noire. Le neutre ramène le courant, il est blanc.', 'Pour qu’une lampe s’allume, il faut une boucle complète, de la phase jusqu’à la lampe et de la lampe jusqu’au neutre. Si la boucle est ouverte quelque part, rien ne passe.'],
    qcm: [['Combien de volts dans une maison japonaise ?', ['100 V', '230 V', '12 V'], 0], ['De quelle couleur est la phase au Japon ?', ['Noire', 'Blanche', 'Verte'], 0]],
    plan: [['source', 'S', 180, 90], ['lampe', 'A', 180, 300, { w: 10 }]],
    but: 'Relie la lampe à la source pour qu’elle s’allume.',
    test: (N, s) => s.app && s.app.A && s.app.A.du > 90 ? '' : 'La lampe reste éteinte. Il faut un fil de la phase (L) vers une borne de la lampe, et un fil de l’autre borne vers le neutre (N).' },
  { id: 'inter', nom: 'L’interrupteur', kj: 'スイッチ',
    cours: ['Un interrupteur est un pont qu’on ouvre ou qu’on ferme dans la boucle.', 'La règle la plus importante de la maison, c’est que l’interrupteur coupe toujours la phase, jamais le neutre.', 'S’il coupait le neutre, la lampe s’éteindrait quand même, mais la douille resterait à 100 V. En changeant l’ampoule, on prendrait une décharge.'],
    qcm: [['L’interrupteur doit couper…', ['La phase', 'Le neutre', 'La terre'], 0], ['Si l’interrupteur coupe le neutre, la lampe éteinte est…', ['Encore sous tension, donc dangereuse', 'Sans danger', 'Plus économique'], 0]],
    plan: [['source', 'S', 180, 70], ['inter', 'K', 90, 210, { on: true }], ['lampe', 'A', 220, 330, { w: 10 }]],
    but: 'Câble la lampe avec l’interrupteur. Touche l’interrupteur pour l’allumer ou l’éteindre.',
    test: (N) => { const K = N.comps.find(c => c.t === 'inter'), s1 = (K.on = true, resoudre(N)), s0 = (K.on = false, resoudre(N)); K.on = true
      if (s1.court || s0.court) return 'Court-circuit ! La phase touche directement le neutre.'; if (!(s1.app.A && s1.app.A.du > 90)) return 'Interrupteur fermé, la lampe devrait s’allumer.'; if (s0.app.A.du > 1) return 'Interrupteur ouvert, la lampe devrait s’éteindre.'
      if (tension(N, s0, 'A.a', 'SRC.N') > 50 || tension(N, s0, 'A.b', 'SRC.N') > 50) return 'La lampe s’éteint, mais une de ses bornes reste à 100 V quand c’est éteint. Ton interrupteur coupe le neutre. Mets-le sur le fil noir.'; return '' } },
  { id: 'paralleles', nom: 'Les prises en parallèle', kj: '並列',
    cours: ['Dans une maison, tout est branché en parallèle. Chaque appareil a sa propre boucle vers la phase et le neutre, donc chacun reçoit ses 100 volts.', 'En série, les appareils se partagent la tension. Deux lampes en série éclairent chacune à moitié, et si l’une grille, l’autre s’éteint.', 'Pour brancher en parallèle, on utilise une boîte de dérivation. Les fils de même couleur y sont réunis.'],
    qcm: [['Dans une maison, les prises sont branchées…', ['En parallèle', 'En série', 'Une sur deux'], 0], ['Deux lampes en série sur 100 V…', ['Éclairent faiblement', 'Éclairent normalement', 'Explosent'], 0]],
    plan: [['source', 'S', 180, 60], ['boite', 'J', 180, 190], ['lampe', 'A', 80, 340, { w: 10 }], ['prise', 'P', 280, 340, { w: 30, nomApp: 'radio' }]],
    but: 'Branche la lampe et la prise (une radio dessus) en parallèle, grâce à la boîte.',
    test: (N, s) => { if (s.court) return 'Court-circuit dans la boîte. Les fils noirs ensemble, les fils blancs ensemble, mais jamais un noir avec un blanc.'; const a = s.app.A, p = s.app.P; if (!a || !p || a.du < 1 || p.du < 1) return 'Il manque une boucle. Chaque appareil a besoin de la phase et du neutre.'; if (a.du < 90 || p.du < 90) return `Ça marche, mais la lampe n’a que ${Math.round(a.du)} V. Tes appareils sont en série. Il faut que chacun ait son propre fil de phase et son propre fil de neutre.`; return '' } },
  { id: 'disjoncteur', nom: 'Le disjoncteur', kj: 'ブレーカー',
    cours: ['Le courant se mesure en ampères. La formule à retenir est P = U × I, la puissance égale la tension multipliée par le courant.', 'Une bouilloire de 1200 W au Japon tire 1200 ÷ 100 = 12 ampères. En France, à 230 V, la même bouilloire tire seulement 5 ampères. Au Japon, les fils travaillent plus.', 'Chaque circuit est protégé par un disjoncteur de 20 A. Au-delà, les fils chauffent et il coupe. La bouilloire, le micro-ondes et le cuiseur à riz sur le même circuit, ça saute.'],
    qcm: [['Un appareil de 1000 W au Japon tire…', ['10 A', '4,3 A', '100 A'], 0], ['Un disjoncteur de circuit japonais coupe au-delà de…', ['20 A', '200 A', '2 A'], 0]],
    plan: [['tableau', 'T', 180, 50], ['disj', 'D1', 90, 160, { on: true, max: 20 }], ['disj', 'D2', 180, 160, { on: true, max: 20 }], ['disj', 'D3', 270, 160, { on: true, max: 20 }],
      ['appareil', 'B', 60, 330, { w: 1200, nomApp: 'bouilloire' }], ['appareil', 'M', 150, 330, { w: 1000, nomApp: 'micro-ondes' }], ['appareil', 'R', 240, 330, { w: 1300, nomApp: 'cuiseur à riz' }], ['lampe', 'A', 320, 330, { w: 10 }]],
    but: 'Branche les quatre appareils sur les trois disjoncteurs, sans dépasser 20 A sur aucun.',
    test: (N, s) => { if (s.court) return 'Court-circuit, tout a sauté.'; for (const k of ['B', 'M', 'R', 'A']) if (!s.app[k] || s.app[k].du < 90) return 'Un appareil n’est pas alimenté. La phase vient de la sortie d’un disjoncteur, le neutre du tableau.'; const c = courants(N); for (const d in c) if (c[d] > 20.01) { N.comps.find(x => x.id === d).declenche = true; return `Le disjoncteur ${d} a sauté, il voyait ${c[d].toFixed(1)} A. Répartis mieux.` } return '' } },
  { id: 'court', nom: 'Le court-circuit', kj: 'ショート',
    cours: ['Un court-circuit, c’est la phase qui touche le neutre sans rien entre les deux. Comme il n’y a presque pas de résistance, le courant devient énorme d’un coup.', 'Le disjoncteur coupe en une fraction de seconde, sinon les fils prendraient feu.', 'Ici, la boîte de dérivation est mal câblée. Il faut trouver le fil qui fait le court-circuit et l’enlever. Pour enlever un fil, on le touche.'],
    qcm: [['Un court-circuit, c’est…', ['La phase qui touche le neutre', 'Une ampoule grillée', 'Un fil trop long'], 0], ['Qui coupe le courant en cas de court-circuit ?', ['Le disjoncteur', 'L’interrupteur', 'La lampe'], 0]],
    plan: [['source', 'S', 180, 60], ['boite', 'J', 180, 200], ['lampe', 'A', 90, 340, { w: 10 }], ['lampe', 'C', 270, 340, { w: 10 }]],
    fils: [['S.L', 'J.j1', 'noir'], ['S.N', 'J.j2', 'blanc'], ['J.j3', 'A.a', 'noir'], ['A.b', 'J.j4', 'blanc'], ['J.j1', 'C.a', 'noir'], ['C.b', 'J.j2', 'blanc']],
    but: 'Tout saute dès qu’on met sous tension. Trouve le fil en trop, enlève-le, et rebranche proprement.',
    test: (N, s) => { if (s.court) return 'Ça saute encore. Dans la boîte, les quatre bornes sont reliées entre elles. Tu peux pas y mettre la phase et le neutre ensemble.'; return s.app.A && s.app.A.du > 90 && s.app.C && s.app.C.du > 90 ? '' : 'Plus de court-circuit, bravo. Maintenant il faut que les deux lampes s’allument. Pense à une deuxième boîte pour le neutre.' }, plusBoite: true },
  { id: 'terre', nom: 'La terre et le différentiel', kj: 'アース',
    cours: ['Le fil vert est la terre. Il est relié à un piquet planté dans le sol, et on le branche sur la carcasse en métal des appareils, comme la machine à laver.', 'Si un fil se dénude dans la machine et touche la carcasse, le courant part par la terre au lieu de passer par la personne qui la touche.', 'Le différentiel (漏電ブレーカー) compare ce qui part par la phase et ce qui revient par le neutre. S’il manque plus de 30 milliampères, c’est que ça fuit quelque part, et il coupe. 30 mA, c’est le seuil où le courant devient dangereux pour le cœur.'],
    qcm: [['De quelle couleur est la terre ?', ['Verte', 'Noire', 'Blanche'], 0], ['Le différentiel coupe dès qu’il manque…', ['30 mA', '30 A', '3 A'], 0]],
    plan: [['tableau', 'T', 180, 50], ['disj', 'D1', 180, 160, { on: true, max: 20, diff: true }], ['appareil', 'W', 180, 340, { w: 500, nomApp: 'machine à laver', fuite: true }]],
    but: 'Branche la machine à laver, et surtout sa terre. Elle a un défaut, sa carcasse touche la phase.',
    test: (N, s) => { if (s.court) return 'Court-circuit.'; if (!s.app.W || s.app.W.du < 90) return 'La machine n’est pas alimentée.'; const t = s.f('W.e') === s.f('SRC.E'); if (!t) return 'Elle tourne, mais sa carcasse est à 100 V et rien ne s’en rend compte. Si tu la touches, le courant passe par toi. Branche le fil vert sur la terre.'; N.comps.find(c => c.id === 'D1').declenche = true; return '' }, fin: 'Le différentiel a sauté tout de suite. Le courant de fuite est parti par la terre et il l’a vu. C’est exactement ce qu’on veut, ça t’a protégé. Maintenant on appellerait un réparateur pour la machine.' },
  { id: 'vaetvient', nom: 'Le va-et-vient', kj: '三路スイッチ',
    cours: ['Dans un escalier, on veut allumer en bas et éteindre en haut. Il faut deux interrupteurs spéciaux, au Japon on dit 三路スイッチ (sanro).', 'Chacun a trois bornes, un commun (C) et deux sorties (1 et 2). Entre les deux interrupteurs, on tire deux fils appelés « navettes ».', 'La phase arrive sur le commun du premier, la lampe part du commun du second, et les navettes relient les 1 ensemble et les 2 ensemble.'],
    qcm: [['Combien de fils entre deux va-et-vient ?', ['Deux navettes', 'Un seul', 'Quatre'], 0], ['La phase arrive sur…', ['Le commun du premier', 'La borne 1 du second', 'La lampe'], 0]],
    plan: [['source', 'S', 70, 60], ['va', 'K1', 90, 220, { pos: 0 }], ['va', 'K2', 250, 220, { pos: 0 }], ['lampe', 'A', 290, 360, { w: 10 }]],
    but: 'Câble l’escalier, les deux interrupteurs doivent chacun pouvoir allumer et éteindre.',
    test: (N) => { const K1 = N.comps.find(c => c.id === 'K1'), K2 = N.comps.find(c => c.id === 'K2'), r = []; for (const a of [0, 1]) for (const b of [0, 1]) { K1.pos = a; K2.pos = b; const s = resoudre(N); if (s.court) return 'Court-circuit dans une des positions.'; r.push(s.app.A && s.app.A.du > 90 ? 1 : 0) } K1.pos = 0; K2.pos = 0
      return r[0] !== r[1] && r[0] !== r[2] && r[1] === r[2] && r[0] === r[3] ? '' : 'Essaie les quatre positions, il faut que chaque interrupteur change l’état de la lampe. Phase sur C du premier, lampe sur C du second, navettes 1-1 et 2-2.' } },
  { id: 'panne', nom: 'Chercher la panne', kj: 'テスター',
    cours: ['La lampe du couloir ne s’allume plus et l’ampoule est bonne. Un fil est coupé quelque part, mais lequel ?', 'On prend un testeur. Placé entre deux bornes, il affiche la tension entre les deux. 100 V veut dire que la phase arrive d’un côté et le neutre de l’autre.', 'On met une pointe sur le neutre et l’autre sur chaque borne, en avançant vers la lampe. Tant que la phase arrive, ça affiche 100 V. Là où ça tombe à 0, le fil juste avant est coupé. Avec le bouton TESTEUR, on touche deux bornes pour mesurer.'],
    qcm: [['Le testeur mesure…', ['La tension entre deux bornes', 'La couleur du fil', 'La puissance de l’ampoule'], 0], ['Si tu lis 0 V là où il devrait y avoir 100 V…', ['Il y a une coupure avant', 'Tout va bien', 'L’ampoule est grillée'], 0]],
    plan: [['source', 'S', 180, 50], ['boite', 'J', 120, 190], ['inter', 'K', 260, 190, { on: true }], ['lampe', 'A', 180, 350, { w: 10 }]],
    fils: [['S.L', 'J.j1', 'noir'], ['J.j2', 'K.a', 'noir', true], ['K.b', 'A.a', 'noir'], ['A.b', 'S.N', 'blanc']],
    but: 'La lampe ne s’allume pas. Trouve le fil coupé avec le testeur, enlève-le et remplace-le.',
    test: (N, s) => s.app && s.app.A && s.app.A.du > 90 ? '' : 'Toujours éteinte. Mesure entre le neutre (N) et chaque borne, en avançant depuis la source vers la lampe.' },
  { id: 'maison', nom: 'Le tableau de la maison', kj: '分電盤',
    cours: ['Dernière étape, tout le rez-de-chaussée. Au Japon, on choisit un abonnement en ampères (契約アンペア). Ici il est de 50 A, et le compteur coupe toute la maison au-delà.', 'Le tableau a le différentiel, puis un disjoncteur par circuit. Les gros appareils de cuisine ont chacun leur circuit, le reste se partage.', 'La machine à laver garde sa terre. Dans la vraie vie, au Japon, il faut le diplôme 電気工事士 pour toucher aux fils d’une maison. Ce jeu sert à comprendre, pas à bricoler.'],
    qcm: [['Un abonnement de 50 A, ça fait combien de watts en tout ?', ['5000 W', '11500 W', '500 W'], 0], ['Au Japon, pour câbler une maison il faut…', ['Le diplôme 電気工事士', 'Rien', 'Un permis de conduire'], 0]],
    plan: [['tableau', 'T', 180, 45], ['disj', 'D1', 70, 140, { on: true, max: 20, diff: true }], ['disj', 'D2', 145, 140, { on: true, max: 20 }], ['disj', 'D3', 220, 140, { on: true, max: 20 }], ['disj', 'D4', 295, 140, { on: true, max: 20 }],
      ['appareil', 'B', 45, 300, { w: 1200, nomApp: 'bouilloire' }], ['appareil', 'M', 115, 300, { w: 1000, nomApp: 'micro-ondes' }], ['appareil', 'F', 185, 300, { w: 150, nomApp: 'frigo' }], ['appareil', 'W', 255, 300, { w: 500, nomApp: 'machine à laver' }], ['appareil', 'H', 325, 300, { w: 1200, nomApp: 'sèche-cheveux' }],
      ['lampe', 'A', 80, 430, { w: 10 }], ['lampe', 'C', 180, 430, { w: 10 }], ['appareil', 'V', 280, 430, { w: 150, nomApp: 'télé' }]],
    but: 'Alimente tout le rez-de-chaussée, pas plus de 20 A par disjoncteur et 50 A en tout, avec la terre de la machine.',
    test: (N, s) => { if (s.court) return 'Court-circuit, toute la maison a sauté.'; for (const c of N.comps) if ((c.t === 'appareil' || c.t === 'lampe') && (!s.app[c.id] || s.app[c.id].du < 90)) return `${c.nomApp || 'Une lampe'} n’est pas alimenté${c.nomApp ? '' : 'e'}.`; const co = courants(N); for (const d in co) if (co[d] > 20.01) { N.comps.find(x => x.id === d).declenche = true; return `Le disjoncteur ${d} a sauté avec ${co[d].toFixed(1)} A.` } const tot = Object.values(s.app).reduce((a, x) => a + x.i, 0); if (tot > 50) return `Ça fait ${tot.toFixed(1)} A en tout, le compteur coupe à 50 A.`; if (s.f('W.e') !== s.f('SRC.E')) return 'Tout marche, mais la machine à laver n’a pas sa terre.'; return '' } }
]
export const LECONS = L_

// ---------- l'éditeur de schéma ----------
const COUL = { noir: '#1a1a1a', blanc: '#f4f1ea', vert: '#2aa86b' }
function editeur(C, lec, fini) { const comps = lec.plan.map(([t, id, x, y, o]) => ({ t, id, x, y, ...(o || {}) }))
  if (lec.plusBoite) comps.push({ t: 'boite', id: 'J2', x: 300, y: 200 })
  const N = { comps, fils: (lec.fils || []).map(([a, b, c, coupe]) => ({ a: a.replace(/^S\./, 'S.'), b, c, coupe: !!coupe })), niveau: lec.id }
  let couleur = 'noir', sel = null, testeur = false, mesure = [], sous = false, msg = lec.but
  const pt = k => { const [cid, b] = k.split('.'), c = comps.find(x => x.id === cid); if (!c) return [0, 0]; const t = BORNES[c.t].find(x => x[0] === b); return [c.x + t[1], c.y + t[2]] }
  const dessin = c => { const s = sous && N.sol && !N.sol.court && N.sol.app ? N.sol.app[c.id] : null, br = s ? Math.min(1, s.du / U) : 0
    if (c.t === 'source') return `<rect x="-34" y="-20" width="68" height="40" rx="6" fill="#2a2440" stroke="#ffb21e" stroke-width="2"/><text y="-2" class="t">電源 100 V</text><text y="12" class="s">L · N · ⏚</text>`
    if (c.t === 'tableau') return `<rect x="-64" y="-22" width="128" height="44" rx="6" fill="#2a2440" stroke="#ffb21e" stroke-width="2"/><text y="-4" class="t">分電盤 · TABLEAU</text><text y="12" class="s">PHASE · NEUTRE · TERRE</text>`
    if (c.t === 'disj') return `<rect x="-16" y="-20" width="32" height="40" rx="4" fill="${c.declenche ? '#e8283a' : '#f4f1ea'}" stroke="#111"/><rect x="-6" y="${c.on && !c.declenche ? -14 : 0}" width="12" height="14" fill="#111"/><text y="34" class="s">${c.id} ${c.max}A${c.diff ? ' ⏚' : ''}</text>`
    if (c.t === 'lampe') return `<circle r="16" fill="${br > .05 ? `rgba(255,220,120,${.3 + br * .7})` : '#3a3440'}" stroke="#ddd" stroke-width="2"/>${br > .05 ? `<circle r="${22 + br * 14}" fill="rgba(255,210,100,${br * .25})"/>` : ''}<path d="M-7 -7 L7 7 M7 -7 L-7 7" stroke="#ddd" stroke-width="2"/><text y="-22" class="s">${c.id} · ${c.w} W</text>`
    if (c.t === 'inter') return `<rect x="-24" y="-16" width="48" height="32" rx="5" fill="#f4f1ea"/><line x1="-12" y1="0" x2="12" y2="${c.on ? 0 : -12}" stroke="#111" stroke-width="3"/><text y="30" class="s">${c.on ? 'FERMÉ' : 'OUVERT'} · touche-moi</text>`
    if (c.t === 'va') return `<rect x="-26" y="-22" width="52" height="44" rx="5" fill="#f4f1ea"/><line x1="-12" y1="0" x2="12" y2="${c.pos ? 12 : -12}" stroke="#111" stroke-width="3"/><text y="36" class="s">${c.id} · touche-moi</text>`
    if (c.t === 'prise') return `<rect x="-20" y="-16" width="40" height="32" rx="6" fill="#f4f1ea"/><rect x="-9" y="-6" width="4" height="10" fill="#111"/><rect x="5" y="-6" width="4" height="10" fill="#111"/><text y="36" class="s">${c.id} · ${c.nomApp} ${c.w} W</text>${br > .5 ? '<text y="-30" class="s">♪</text>' : ''}`
    if (c.t === 'appareil') return `<rect x="-26" y="-18" width="52" height="36" rx="6" fill="${br > .5 ? '#2aa86b' : '#5a5a64'}" stroke="#aaa"/><text y="-3" class="t2">${esc(c.nomApp)}</text><text y="10" class="s">${c.w} W · ${(c.w / U).toFixed(1)} A</text>`
    if (c.t === 'boite') return `<rect x="-24" y="-24" width="48" height="48" rx="8" fill="#e8e2d0" stroke="#7a6a4a" stroke-width="2"/><text y="4" class="s" fill="#333">BOÎTE ${c.id}</text>` }
  const rendre = () => { N.sol = sous ? resoudre(N) : null
    C.innerHTML = `<div class="elec"><p class="aide">${esc(msg)}</p><div class="outils">${['noir', 'blanc', 'vert'].map(k => `<button type="button" data-c="${k}" class="${k === couleur && !testeur ? 'on' : ''}"><i style="background:${COUL[k]}"></i>${k === 'noir' ? 'PHASE' : k === 'blanc' ? 'NEUTRE' : 'TERRE'}</button>`).join('')}<button type="button" data-t class="${testeur ? 'on' : ''}">⚡ TESTEUR</button></div>
      <svg viewBox="0 0 360 ${lec.id === 'maison' ? 480 : 420}" class="schema">${N.fils.map((w, i) => { const [x1, y1] = pt(w.a), [x2, y2] = pt(w.b), cy = (y1 + y2) / 2 + 20; return `<path d="M${x1} ${y1} Q ${(x1 + x2) / 2} ${cy} ${x2} ${y2}" stroke="${w.c === 'noir' ? '#9a96a8' : '#000'}" stroke-width="6" fill="none" opacity=".7"/><path d="M${x1} ${y1} Q ${(x1 + x2) / 2} ${cy} ${x2} ${y2}" stroke="${COUL[w.c]}" stroke-width="${w.c === 'blanc' ? 4 : 3.5}" fill="none" ${w.c === 'blanc' ? 'filter="url(#ombre)"' : ''}/><path d="M${x1} ${y1} Q ${(x1 + x2) / 2} ${cy} ${x2} ${y2}" stroke="transparent" stroke-width="16" fill="none" data-w="${i}"/>` }).join('')}
      <defs><filter id="ombre"><feDropShadow dx="0" dy="0" stdDeviation="1" flood-color="#000"/></filter></defs>
      ${comps.map(c => `<g transform="translate(${c.x} ${c.y})" data-comp="${c.id}">${dessin(c)}</g>`).join('')}
      ${comps.map(c => BORNES[c.t].filter(b => !(c.t === 'prise' && b[0] === 'e' && !lec.terre)).map(([b, dx, dy, lab]) => { const k = c.id + '.' + b; return `<g data-b="${k}"><circle cx="${c.x + dx}" cy="${c.y + dy}" r="${sel === k || mesure.includes(k) ? 9 : 7}" fill="${b === 'L' ? '#1a1a1a' : b === 'N' ? '#f4f1ea' : b === 'E' || b === 'e' ? '#2aa86b' : '#ffb21e'}" stroke="${sel === k ? '#ff2a3a' : mesure.includes(k) ? '#6ac8ff' : '#fff'}" stroke-width="2"/><circle cx="${c.x + dx}" cy="${c.y + dy}" r="16" fill="transparent"/>${lab && lab.length <= 2 ? `<text x="${c.x + dx}" y="${c.y + dy - 11}" class="s">${lab}</text>` : ''}</g>` }).join('')).join('')}</svg>
      <div class="actions"><button type="button" class="gros" data-go>${sous ? '⏻ COUPER LE COURANT' : '⏻ METTRE SOUS TENSION'}</button><button type="button" class="gros sec" data-raz>TOUT DÉBRANCHER</button></div></div>`
    C.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { couleur = b.dataset.c; testeur = false; mesure = []; rendre() })
    C.querySelector('[data-t]').onclick = () => { testeur = !testeur; mesure = []; sel = null; msg = testeur ? 'Touche deux bornes, je te dis la tension entre les deux.' : lec.but; rendre() }
    C.querySelectorAll('[data-b]').forEach(g => g.onclick = e => { e.stopPropagation(); const k = g.dataset.b; ctx.bip(1200, 0, .04, .03, 'square')
      if (testeur) { mesure.push(k); if (mesure.length === 2) { const s = resoudre(N), v = s.court ? 0 : tension(N, s, mesure[0], mesure[1]); msg = `Le testeur affiche ${v < 1 ? '0' : Math.round(v)} V entre ${mesure[0]} et ${mesure[1]}.`; mesure = [] } rendre(); return }
      if (!sel) { sel = k; rendre(); return } if (sel === k) { sel = null; rendre(); return }
      N.fils.push({ a: sel, b: k, c: couleur }); sel = null; sous = false; comps.forEach(c => c.declenche = false); msg = lec.but; rendre() })
    C.querySelectorAll('[data-w]').forEach(p => p.onclick = e => { e.stopPropagation(); if (testeur) return; N.fils.splice(+p.dataset.w, 1); ctx.bip(300, 0, .06, .04, 'square'); sous = false; comps.forEach(c => c.declenche = false); rendre() })
    C.querySelectorAll('[data-comp]').forEach(g => g.onclick = () => { const c = comps.find(x => x.id === g.dataset.comp); if (c.t === 'inter') c.on = !c.on; else if (c.t === 'va') c.pos = c.pos ? 0 : 1; else if (c.t === 'disj') { c.on = !c.on; c.declenche = false } else return; ctx.bip(800, 0, .05, .05, 'square'); rendre() })
    C.querySelector('[data-raz]').onclick = () => { N.fils = []; sous = false; comps.forEach(c => c.declenche = false); msg = lec.but; rendre() }
    C.querySelector('[data-go]').onclick = () => { if (sous) { sous = false; msg = lec.but; return rendre() } comps.forEach(c => c.declenche = false)
      const s = resoudre(N), err = lec.test(N, s); sous = true
      if (s.court) { comps.filter(c => c.t === 'disj').forEach(c => c.declenche = true); ctx.bip(80, 0, .4, .15, 'sawtooth'); msg = '💥 ' + (err || 'Court-circuit, ça a sauté.'); sous = false; return rendre() }
      if (err) { msg = err; ctx.sfx.non(); return rendre() }
      msg = lec.fin || 'Ça marche. Tout est allumé comme il faut.'; ctx.sfx.quete(); rendre(); setTimeout(fini, lec.fin ? 3500 : 1600) } }
  rendre() }

// ---------- le cahier d'électricien : les leçons dans l'ordre ----------
const E = () => ctx.E()
export function electricite() { const e = E(); e.elec = e.elec || {}
  panneau('電気 · L’ÉLECTRICITÉ DE LA MAISON', [['l', '']], (k, C) => { const fait = L_.filter(l => e.elec[l.id]).length
    C.innerHTML = `<p class="aide">${fait} leçon${fait > 1 ? 's' : ''} sur ${L_.length}. Chacune s’ouvre quand la précédente est finie.</p><div class="sons">${L_.map((l, i) => { const ouvert = i === 0 || e.elec[L_[i - 1].id]; return `<button type="button" data-i="${i}" ${ouvert ? '' : 'disabled'}><b>${e.elec[l.id] ? '✓' : ouvert ? '◇' : '🔒'} ${i + 1}. ${l.nom} · ${l.kj}</b><small>${e.elec[l.id] ? 'Fini, tu peux la refaire' : ouvert ? 'Le cours, deux questions, puis tu câbles' : 'Pas encore'}</small></button>` }).join('')}</div>`
    C.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { ctx.sfx.clic(); lecon(L_[+b.dataset.i]) }) }) }
function lecon(l) { let page = 0, q = 0
  panneau(`${l.kj} · ${l.nom.toUpperCase()}`, [['c', '']], (k, C) => {
    const cours = () => { C.innerHTML = `<div class="papier"><small>${page + 1} / ${l.cours.length}</small><p>${esc(l.cours[page])}</p></div><button type="button" class="gros" data-s>${page < l.cours.length - 1 ? 'LA SUITE' : 'LES QUESTIONS'}</button>`; C.querySelector('[data-s]').onclick = () => { ctx.sfx.clic(); if (page < l.cours.length - 1) { page++; cours() } else questions() } }
    const questions = () => { const [t, rep, bon] = l.qcm[q], ordre = rep.map((r, i) => [r, i]).sort(() => Math.random() - .5)
      C.innerHTML = `<div class="papier"><small>QUESTION ${q + 1} / ${l.qcm.length}</small><p>${esc(t)}</p></div><div class="sons">${ordre.map(([r, i]) => `<button type="button" data-r="${i}"><b>${esc(r)}</b></button>`).join('')}</div>`
      C.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { if (+b.dataset.r === bon) { ctx.sfx.ok(); q++; if (q < l.qcm.length) questions(); else { C.innerHTML = ''; editeur(C, l, () => reussi(l)) } } else { ctx.sfx.non(); b.style.opacity = .35; b.disabled = true } }) }
    cours() }) }
function reussi(l) { const e = E(); e.elec = e.elec || {}; const neuf = !e.elec[l.id]; e.elec[l.id] = Date.now(); fermer(); if (neuf) { ctx.gagner(15); ctx.banniere('電気 · LEÇON RÉUSSIE', l.nom, 'quete'); ctx.action('elec') } const n = L_.filter(x => e.elec[x.id]).length
  setTimeout(() => ctx.dire(n === L_.length ? ['Toute la maison est câblée, aux normes, avec la terre et le différentiel.', 'La guirlande du salon s’allume.'] : [`Leçon ${n} sur ${L_.length}. La suivante est ouverte dans le tableau électrique.`], null, '電気 · COURS'), 900); ctx.sauver(); if (ctx.majLumieres) ctx.majLumieres() }
Object.assign(ctx, { electricite, LECONS_ELEC: L_ })
