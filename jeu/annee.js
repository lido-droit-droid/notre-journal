// L'année dans le jeu : les chapitres qui s'ouvrent mois par mois, les quêtes du jour,
// les fêtes et les saisons, les tampons des stations, les succès, la machine à capsules, le sanctuaire.
// Tout se règle sur la date de Tokyo, là où vit Evan.

export const tokyo = (d = new Date()) => { const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(d); const g = k => +p.find(x => x.type === k).value; return { a: g('year'), m: g('month'), j: g('day') } }
export const jourId = (d = new Date()) => { const t = tokyo(d); return `${t.a}-${String(t.m).padStart(2, '0')}-${String(t.j).padStart(2, '0')}` }
export const graine = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507), h = Math.imul(h ^ (h >>> 13), 3266489909), (h ^= h >>> 16) >>> 0) / 4294967296) }

// ---------- les stations : un tampon chacune ----------
export const STATIONS = {
  gare: ['赤い糸駅', 'La gare'], rue: ['家', 'La maison'], ruelle: ['喫茶', 'Le kissa'], poste: ['郵便局', 'La poste'], falaise: ['風の電話', 'La cabine du vent'],
  planetarium: ['星座', 'Le planétarium'], disquaire: ['聴', 'Le disquaire'], cinema: ['映画館', 'Le cinéma'], garage: ['車庫', 'Le garage'], adresses: ['地図', 'La rue de nos adresses'],
  galerie: ['写真', 'La galerie'], belvedere: ['景色', 'Le belvédère'], annee: ['年', 'Le hall de l’année'], sanctuaire: ['神社', 'Le sanctuaire'], toit: ['屋上', 'Le toit']
}

// ---------- les chapitres ----------
// étapes : 'v:lieu' (y aller), 'a:action' (faire quelque chose), 'o:objet' (trouver un objet caché), 'p:photo'
export const OBJETS_CACHES = {
  echarpe: { nom: 'L’écharpe rouge', forme: 'echarpe', lieu: 'rue', x: 2.8, z: -18.5, y: .6 },
  cloche: { nom: 'La petite cloche', forme: 'cloche', lieu: 'gare', x: -1.8, z: -26, y: .8 },
  lettre1: { nom: 'La lettre du kissa', forme: 'lettre', lieu: 'bar', x: 2.6, z: 2.2, y: .8 },
  lettre2: { nom: 'La lettre du toit', forme: 'lettre', lieu: 'toit', x: -4.4, z: 3.8, y: .4 },
  lettre3: { nom: 'La lettre de la galerie', forme: 'lettre', lieu: 'galerie', x: 3.2, z: -3.4, y: .5 },
  chocolat: { nom: 'La boîte de chocolats', forme: 'boite', lieu: 'maison', x: 2.6, z: -1.6, y: .85 },
  graine: { nom: 'La graine de cerisier', forme: 'graine', lieu: 'sanctuaire', x: -3.2, z: -6, y: .5 },
  carte: { nom: 'La vieille carte de Tokyo', forme: 'lettre', lieu: 'garage', x: -2.6, z: -2.4, y: .9 },
  parapluie: { nom: 'Le parapluie transparent', forme: 'parapluie', lieu: 'adresses', x: 2.4, z: -20, y: .9 },
  coquillage: { nom: 'Le coquillage', forme: 'graine', lieu: 'falaise', x: 3.4, z: -4.2, y: .3 },
  tanzaku: { nom: 'Un tanzaku vierge', forme: 'lettre', lieu: 'poste', x: -2.4, z: -3.2, y: .9 },
  billet: { nom: 'Le billet du dernier train', forme: 'lettre', lieu: 'annee', x: 0, z: -3, y: 1.0 }
}
export const CHAPITRES = [
  { id: 'c1', mois: [2026, 12], nom: 'L’hiver', kj: '冬', lettre: ['Premier chapitre. Il fait froid ici, et chez toi aussi je crois.', 'Ce mois-ci je t’ai caché des choses dans la ville, t’as qu’à suivre le carnet.'],
    quetes: [
      { id: 'c1a', nom: 'Les quatre stations du fil', et: [['v:poste', 'Aller à la poste'], ['v:falaise', 'Aller à la cabine du vent'], ['v:planetarium', 'Aller au planétarium'], ['v:gare', 'Revenir à la gare']] },
      { id: 'c1b', nom: 'L’écharpe rouge', et: [['o:echarpe', 'Retrouver l’écharpe que j’ai perdue dans notre rue']] },
      { id: 'c1c', nom: 'Un vœu', et: [['v:sanctuaire', 'Trouver le sanctuaire au bout de notre rue'], ['a:ema', 'Écrire un vœu sur une plaque']] },
      { id: 'c1d', nom: 'Un soir au cinéma', et: [['v:cinema', 'Aller au cinéma'], ['a:salle', 'Entrer dans la salle']] }] },
  { id: 'c2', mois: [2027, 1], nom: 'Le nouvel an', kj: '正月', lettre: ['Bonne année. C’est la première qu’on commence de chaque côté de la Terre.', 'Va faire ton hatsumode, et tire ta fortune pour moi aussi.'],
    quetes: [
      { id: 'c2a', nom: 'Hatsumode', et: [['a:saisen', 'Faire une offrande au sanctuaire'], ['a:cloche', 'Faire sonner la cloche'], ['a:omikuji', 'Tirer une fortune']] },
      { id: 'c2b', nom: 'La petite cloche', et: [['o:cloche', 'Retrouver la petite cloche tombée sur le quai']] },
      { id: 'c2c', nom: 'Les disques de l’hiver', et: [['v:disquaire', 'Passer chez le disquaire'], ['a:ecoute', 'Écouter un disque dans la cabine d’écoute']] },
      { id: 'c2d', nom: 'Le 4x4', et: [['v:garage', 'Aller au garage'], ['o:carte', 'Trouver la vieille carte de Tokyo']] }] },
  { id: 'c3', mois: [2027, 2], nom: 'Les lettres', kj: '手紙', lettre: ['Ce mois-ci c’est le mois des lettres.', 'J’en ai caché trois, une au kissa, une sur le toit et une à la galerie.'],
    quetes: [
      { id: 'c3a', nom: 'Les trois lettres', et: [['o:lettre1', 'La lettre du kissa'], ['o:lettre2', 'La lettre du toit'], ['o:lettre3', 'La lettre de la galerie']] },
      { id: 'c3b', nom: 'Le guichet', et: [['v:poste', 'Aller à la poste'], ['a:guichet', 'Passer au guichet']] },
      { id: 'c3c', nom: 'Le 14 février', et: [['o:chocolat', 'Trouver les chocolats à la maison']] }] },
  { id: 'c4', mois: [2027, 3], nom: 'Le dégel', kj: '啓蟄', lettre: ['Ça se réveille doucement. Les cerisiers vont pas tarder.', 'J’ai une graine pour toi, au sanctuaire.'],
    quetes: [
      { id: 'c4a', nom: 'La graine', et: [['o:graine', 'Trouver la graine de cerisier'], ['a:planter', 'La planter sur le toit']] },
      { id: 'c4b', nom: 'Les étoiles du printemps', et: [['v:planetarium', 'Aller au planétarium'], ['a:seance', 'Regarder une séance']] },
      { id: 'c4c', nom: 'Les deux vues', et: [['v:belvedere', 'Monter au belvédère'], ['a:jumelles', 'Regarder Paris et Tokyo']] }] },
  { id: 'c5', mois: [2027, 4], nom: 'Hanami', kj: '花見', lettre: ['C’est la saison des cerisiers. Chez toi ils doivent être partout.', 'Fais-moi une belle photo, et pense à arroser notre arbre.'],
    quetes: [
      { id: 'c5a', nom: 'Sous les cerisiers', et: [['p:sakura', 'Photographier les cerisiers du sanctuaire'], ['a:arroser', 'Arroser notre arbre sur le toit']] },
      { id: 'c5b', nom: 'La galerie', et: [['v:galerie', 'Aller à la galerie'], ['a:expo', 'Faire le tour de l’expo']] },
      { id: 'c5c', nom: 'Pique-nique', et: [['a:allonge', 'S’allonger sur la couverture du toit'], ['a:konbini', 'Passer au konbini']] }] },
  { id: 'c6', mois: [2027, 5], nom: 'Les voyages', kj: '旅', lettre: ['On a tellement d’endroits à faire ensemble.', 'Ce mois-ci va voir nos adresses, une par une.'],
    quetes: [
      { id: 'c6a', nom: 'Nos adresses', et: [['v:adresses', 'Aller dans la rue de nos adresses'], ['a:adresse3', 'Pousser la porte de trois adresses']] },
      { id: 'c6b', nom: 'La route', et: [['v:garage', 'Retourner au garage'], ['a:moteur', 'Démarrer le 4x4']] },
      { id: 'c6c', nom: 'Le parapluie', et: [['o:parapluie', 'Trouver le parapluie transparent']] }] },
  { id: 'c7', mois: [2027, 6], nom: 'La pluie et le 14 juin', kj: '梅雨', lettre: ['La saison des pluies. Et le 14 juin, notre date.', 'Va parler au vent pour moi.'],
    quetes: [
      { id: 'c7a', nom: 'Le téléphone du vent', et: [['v:falaise', 'Aller à la cabine du vent'], ['a:vent', 'Parler dans le téléphone'], ['o:coquillage', 'Trouver le coquillage sur la plage']] },
      { id: 'c7b', nom: 'Notre date', et: [['a:1406', 'Être dans la ville le 14 juin']] },
      { id: 'c7c', nom: 'Le tanzaku', et: [['o:tanzaku', 'Trouver le tanzaku vierge à la poste']] }] },
  { id: 'c8', mois: [2027, 7], nom: 'Tanabata et le retour', kj: '帰国', lettre: ['Dernier chapitre. Bientôt t’es plus à Tokyo, t’es ici.', 'Accroche ton vœu au bambou, et prends le dernier train.'],
    quetes: [
      { id: 'c8a', nom: 'Tanabata', et: [['a:bambou', 'Accrocher un vœu au bambou de la gare']] },
      { id: 'c8b', nom: 'Le hall de l’année', et: [['v:annee', 'Aller au hall de l’année'], ['o:billet', 'Trouver le billet du dernier train']] },
      { id: 'c8c', nom: 'Le dernier train', et: [['a:dernier', 'Monter dans le dernier train']] }] }
]
export const chapitreOuvert = c => { const t = tokyo(); return t.a > c.mois[0] || (t.a === c.mois[0] && t.m >= c.mois[1]) }

// ---------- les quêtes du jour ----------
export const JOUR = [
  ['a:chat', 'Caresser le chat de notre rue'], ['a:cafe', 'Prendre un café au distributeur de la gare'], ['a:disque', 'Mettre un disque au kissa'], ['a:piano', 'Jouer du piano au kissa'],
  ['a:the', 'Faire chauffer de l’eau pour le thé'], ['a:parler', 'Venir me parler à la maison'], ['a:photo', 'Prendre une photo avec ton GR'], ['a:omikuji', 'Tirer une fortune au sanctuaire'],
  ['a:saisen', 'Faire une offrande au sanctuaire'], ['a:konbini', 'Passer au konbini'], ['a:allonge', 'S’allonger sur le toit'], ['a:salle', 'Entrer dans la salle de cinéma'],
  ['a:ecoute', 'Écouter un disque chez le disquaire'], ['a:seance', 'Voir une séance au planétarium'], ['a:jumelles', 'Regarder dans les jumelles du belvédère'], ['a:vent', 'Parler au téléphone du vent'],
  ['a:moteur', 'Démarrer le 4x4'], ['a:guichet', 'Passer au guichet de la poste'], ['a:expo', 'Faire le tour de la galerie'], ['a:adresse', 'Pousser la porte d’une de nos adresses'],
  ['a:gacha', 'Tourner la machine à capsules'], ['a:train', 'Prendre le train'], ['a:miroir', 'Te changer devant le miroir'], ['a:arroser', 'Arroser notre arbre sur le toit'],
  ['a:noeud', 'Trouver un nœud du fil (s’il en reste)'], ['a:pieces', 'Ramasser les trois pièces du jour'], ['a:cloche', 'Faire sonner la cloche du sanctuaire'], ['a:popcorn', 'Prendre du pop-corn au cinéma']
]
export function quetesDuJour(id = jourId()) { const r = graine('jour' + id), p = [...JOUR]; const o = []; while (o.length < 3) { const i = Math.floor(r() * p.length); o.push(p.splice(i, 1)[0]) } return o }
// les trois pièces de 5 yen du jour, cachées dans trois lieux
export const PIECES_SPOTS = [['gare', 1.6, -6], ['gare', -1.4, -22], ['gare', 2.0, 10], ['rue', -2.5, -7], ['rue', 2.8, -27], ['rue', 0, -14], ['maison', -4.2, 2.0], ['maison', 1.8, 2.8], ['etage', -.5, 2.6], ['etage', 1.2, .2], ['toit', 4.2, -4.2], ['toit', -1.8, 4.4], ['ruelle', -1.6, -12], ['bar', .8, 3.0], ['poste', 1.8, -1], ['falaise', -2.4, -2], ['planetarium', 3, 2], ['planetarium-int', 4.5, .4], ['poste-int', -3.6, 2.8], ['konbini', -3.8, 2.6], ['disquaire', -2.6, 2], ['cinema', -1.6, 1], ['salle-cine', -2.2, 1.2], ['garage', 2.2, 2.6], ['adresses', -1.8, -12], ['galerie', 0, 2.6], ['belvedere', -3, 0], ['annee', 2.6, 1], ['sanctuaire', 2.2, -2]]
export function piecesDuJour(id = jourId()) { const r = graine('pieces' + id), p = [...PIECES_SPOTS], o = []; while (o.length < 3) o.push(p.splice(Math.floor(r() * p.length), 1)[0]); return o.map(([lieu, x, z], i) => ({ id: `p-${id}-${i}`, lieu, x, z })) }

// ---------- les saisons et les fêtes ----------
export function saison(t = tokyo()) { const { m, j } = t
  const md = m * 100 + j
  return {
    neige: (m === 12 || m <= 2) && graine('neige' + jourId())() < .45,
    sakura: md >= 320 && md <= 425,
    pluie: (m === 6 || (m === 7 && j < 15)) && graine('pluie' + jourId())() < .6,
    lucioles: m === 7 || m === 8,
    momiji: m === 11 || (m === 12 && j < 10),
    noel: m === 12 && j >= 18 && j <= 25,
    nouvelAn: (m === 12 && j === 31) || (m === 1 && j <= 3),
    tanabata: m === 7 && j >= 1 && j <= 7,
    valentin: m === 2 && j === 14, whiteDay: m === 3 && j === 14, notreDate: m === 6 && j === 14, anniv: m === 11 && j === 25,
    hanabi: (m === 7 || m === 8) && new Date().getDay() === 6
  } }
export const FETES = [
  ['noel', 'Noël', 'Les illuminations sont allumées dans la ville. Joyeux Noël, même de loin.'],
  ['nouvelAn', 'Le nouvel an', 'Bonne année. Va au sanctuaire, c’est le moment du hatsumode.'],
  ['valentin', 'La Saint-Valentin', 'Je t’aime, c’est tout.'],
  ['whiteDay', 'White Day', 'Au Japon c’est ton tour aujourd’hui, je dis ça je dis rien.'],
  ['notreDate', 'Le 14 juin', 'C’est notre date. Toute la ville est un peu rouge aujourd’hui.'],
  ['tanabata', 'Tanabata', 'La tisserande et le berger se retrouvent. Le bambou t’attend à la gare.'],
  ['anniv', 'Le 25 novembre', 'C’est mon anniversaire, si jamais t’avais oublié.'],
  ['hanabi', 'Feux d’artifice', 'Ce soir il y a des feux d’artifice, monte sur le toit.']
]

// ---------- les fortunes (omikuji) ----------
export const OMIKUJI = [
  ['大吉 · Grande chance', 'Tout ce que tu commences aujourd’hui va bien se passer. Moi j’y crois.'],
  ['吉 · Chance', 'Une bonne nouvelle arrive bientôt, peut-être une lettre.'],
  ['中吉 · Moyenne chance', 'Prends le temps de manger correctement, et pas que des onigiri.'],
  ['小吉 · Petite chance', 'Une photo que tu vas prendre aujourd’hui sera ta préférée de la semaine.'],
  ['末吉 · Chance future', 'Ce que t’attends arrive, mais pas tout de suite. Patience.'],
  ['吉 · Chance', 'Quelqu’un pense très fort à toi en ce moment. Devine qui.'],
  ['大吉 · Grande chance', 'Bonne journée pour sortir sans but avec ton GR.'],
  ['中吉 · Moyenne chance', 'Écoute un disque en entier aujourd’hui, sans rien faire d’autre.'],
  ['小吉 · Petite chance', 'Appelle-moi ce soir, même cinq minutes.'],
  ['吉 · Chance', 'Un nouvel endroit t’attend, prends une rue que tu connais pas.'],
  ['末吉 · Chance future', 'Les jours sont longs mais ils passent. On se rapproche.'],
  ['大吉 · Grande chance', 'Aujourd’hui t’as le droit de te faire plaisir. Ordre de Lina.']
]

// ---------- la machine à capsules : des vêtements et des accessoires à gagner ----------
// [option, valeur, nom, saison (facultatif)]
export const GACHA = [
  ['haut', 'yukata', 'Un yukata', 'ete'], ['haut', 'hanten', 'Une veste d’hiver matelassée', 'hiver'], ['haut', 'marinière', 'Une marinière'], ['haut', 'doudoune', 'Une doudoune'],
  ['tete', 'kitsune', 'Un masque de renard'], ['tete', 'bob', 'Un bob'], ['tete', 'fleurs', 'Une couronne de fleurs', 'printemps'], ['tete', 'chat', 'Des oreilles de chat'], ['tete', 'paille', 'Un chapeau de paille', 'ete'], ['tete', 'renne', 'Des bois de renne', 'hiver'],
  ['cou', 'Polaroid', 'Un Polaroid'], ['cou', 'collier', 'Un collier'], ['sac', 'furoshiki', 'Un furoshiki'], ['lunettes', 'cœur', 'Des lunettes en cœur'],
  ['cheveux', '#ff9ac0', 'Des cheveux roses'], ['cheveux', '#3ac8c8', 'Des cheveux bleu canard'], ['hautC', '#ff9ac0', 'Du rose pour tes habits'], ['hautC', '#3a8ac8', 'Du bleu ciel pour tes habits'],
  ['basC', '#e8b923', 'Un pantalon moutarde'], ['chaussures', '#3ac8c8', 'Des baskets bleu canard'], ['teteC', '#ff9ac0', 'Du rose pour tes bonnets'], ['teteC', '#9b7fe0', 'Du violet pour tes bonnets']
]
export const PRIX_GACHA = 25
export const saisonGacha = (t = tokyo()) => t.m >= 3 && t.m <= 5 ? 'printemps' : t.m >= 6 && t.m <= 8 ? 'ete' : t.m >= 12 || t.m <= 2 ? 'hiver' : 'automne'

// ---------- les omamori : un par mois, au sanctuaire ----------
export const OMAMORI = ['健康 · Santé', '学業 · Études', '交通安全 · Voyages sûrs', '縁結び · Le lien', '金運 · Argent', '安産 · Douceur', '開運 · Bonne fortune', '恋愛 · Amour', '旅 · Le voyage', '家内安全 · La maison', '芸能 · Les arts', '写真 · La photo']
export const PRIX_OMAMORI = 60

// ---------- les succès ----------
export const SUCCES = [
  ['premier', 'Premier pas', 'Entrer dans la ville', E => E.vu && E.vu.intro],
  ['train10', 'Habitué du train', 'Prendre le train 10 fois', E => (E.cpt.train || 0) >= 10],
  ['train100', 'Abonné', 'Prendre le train 100 fois', E => (E.cpt.train || 0) >= 100],
  ['tampons5', 'Carnet de tampons', '5 tampons', E => Object.keys(E.tp).length >= 5],
  ['tampons', 'Toutes les stations', 'Tous les tampons', E => Object.keys(STATIONS).every(k => E.tp[k])],
  ['noeuds', 'Le fil entier', 'Les 12 nœuds', E => E.n.length >= 12],
  ['enigmes', 'Tête bien faite', 'Les 12 énigmes', E => E.e.length >= 12],
  ['photos5', 'L’œil', 'Les 5 photos', E => Object.keys(E.ph).length >= 5],
  ['photos50', 'Photographe de rue', 'Prendre 50 photos dans le jeu', E => (E.cpt.photo || 0) >= 50],
  ['jour1', 'Une journée', 'Finir les quêtes du jour', E => (E.cpt.jours || 0) >= 1],
  ['jour7', 'Une semaine', 'Finir les quêtes du jour 7 fois', E => (E.cpt.jours || 0) >= 7],
  ['jour30', 'Un mois', 'Finir les quêtes du jour 30 fois', E => (E.cpt.jours || 0) >= 30],
  ['jour100', 'Cent jours', 'Finir les quêtes du jour 100 fois', E => (E.cpt.jours || 0) >= 100],
  ['jour200', 'Deux cents jours', 'Finir les quêtes du jour 200 fois', E => (E.cpt.jours || 0) >= 200],
  ['serie7', 'Sans s’arrêter', '7 jours d’affilée', E => (E.serieMax || 0) >= 7],
  ['serie30', 'Tous les jours', '30 jours d’affilée', E => (E.serieMax || 0) >= 30],
  ['pieces100', 'Petite monnaie', 'Gagner 100 pièces', E => (E.cpt.gain || 0) >= 100],
  ['pieces1000', 'Tirelire', 'Gagner 1000 pièces', E => (E.cpt.gain || 0) >= 1000],
  ['gacha1', 'Capsule', 'Tourner la machine', E => (E.cpt.gacha || 0) >= 1],
  ['gachaTout', 'Collection complète', 'Tout gagner à la machine', E => GACHA.every(g => E.deb[g[0] + ':' + g[1]])],
  ['omamori3', 'Protégé', '3 omamori', E => E.om.length >= 3],
  ['omamori12', 'Très protégé', 'Les 12 omamori', E => E.om.length >= 12],
  ['omikuji10', 'Diseur de bonne aventure', '10 fortunes tirées', E => (E.cpt.omikuji || 0) >= 10],
  ['chat50', 'Ami des chats', 'Caresser le chat 50 fois', E => (E.cpt.chat || 0) >= 50],
  ['cafe30', 'Café en canette', '30 cafés au distributeur', E => (E.cpt.cafe || 0) >= 30],
  ['disque20', 'Mélomane', '20 disques au kissa', E => (E.cpt.disque || 0) >= 20],
  ['cinema20', 'Cinéphile', '20 séances au cinéma', E => (E.cpt.salle || 0) >= 20],
  ['chap1', 'L’hiver', 'Finir le chapitre de l’hiver', E => E.chap.c1],
  ['chap4', 'Le printemps', 'Finir le chapitre du dégel', E => E.chap.c4],
  ['chap8', 'Le retour', 'Finir le dernier chapitre', E => E.chap.c8],
  ['adresses', 'Notre carnet d’adresses', 'Entrer dans 10 adresses', E => (E.cpt.adresse || 0) >= 10],
  ['miroir10', 'Coquet', 'Se changer 10 fois', E => (E.cpt.miroir || 0) >= 10],
  ['nuit', 'Oiseau de nuit', 'Jouer entre 2 h et 5 h du matin à Tokyo', E => E.vu.nuit],
  ['neige', 'Premier flocon', 'Être dans la ville un jour de neige', E => E.vu.neige],
  ['sakura', 'Hanami', 'Être dans la ville pendant les cerisiers', E => E.vu.sakura],
  ['electricien', 'Électricien', 'Câbler toute la maison', E => Object.keys(E.elec || {}).length >= 9],
  ['tout', 'Toute la ville', 'Finir toutes les quêtes de l’année', E => CHAPITRES.every(c => E.chap[c.id])]
]
