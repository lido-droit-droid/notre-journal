// Tout ce qui se fait dans le jeu : quêtes, énigmes, nœuds du fil, photos, objets.
// Les textes sont ceux de Lina, adressés à Evan.

export const QUETES = [
  { id: 'arrivee', nom: 'Le premier voyage', kj: '初旅', etapes: [
    ['train', 'Monter dans le train'], ['rue', 'Descendre à la maison'], ['entrer', 'Entrer chez nous']] },
  { id: 'maison', nom: 'Chez nous', kj: '我が家', etapes: [
    ['salon', 'Faire le tour du salon'], ['etage', 'Monter à l’étage'], ['toit', 'Trouver le chemin du toit']] },
  { id: 'miroir', nom: 'Le miroir', kj: '鏡', etapes: [['perso', 'S’habiller dans l’armoire de la chambre']] },
  { id: 'kissa', nom: 'Le kissa', kj: '喫茶', etapes: [
    ['ruelle', 'Descendre à la station du bar jazz'], ['bar', 'Entrer dans le kissa'], ['patron', 'Parler au patron'], ['disque', 'Mettre un disque']] },
  { id: 'noeuds', nom: 'Les nœuds du fil', kj: '結び', compte: 'noeuds', total: 12, etapes: [['noeuds', 'Trouver les 12 nœuds cachés dans la ville']] },
  { id: 'enigmes', nom: 'Les énigmes', kj: '謎', compte: 'enigmes', total: 12, etapes: [['enigmes', 'Résoudre les 12 énigmes']] },
  { id: 'photos', nom: 'Les photos', kj: '写真', compte: 'photos', total: 5, etapes: [['photos', 'Réussir les 5 photos avec ton GR']] }
]

// réponses acceptées : comparées sans accents, sans espaces, en minuscules
export const ENIGMES = {
  e1: { q: 'Quatre chiffres, notre jour et notre mois. C’est aussi le numéro qui fait sonner la cabine.', r: ['1406'] },
  e2: { q: 'En hiver t’as huit heures d’avance sur moi. Quand il est 23 h à Paris, il est quelle heure chez toi ?', r: ['7', '7h', '07h', '7h00', '07h00', '700', '0700', 'septheures', 'sept'] },
  e3: { q: 'Ton GR voit le monde à combien de millimètres ?', r: ['28', '28mm'] },
  e4: { q: 'Sa plus grande ouverture, c’est f/ combien ?', r: ['2.8', '2,8', '28', 'f2.8', 'f/2.8', 'f2,8'] },
  e5: { q: 'Le fil rouge relie deux personnes, il est noué à quel doigt ?', r: ['petitdoigt', 'auriculaire', 'lepetitdoigt', 'auriculaire', 'petit'] },
  e6: { q: 'Le film avec l’ascenseur et la trompette de Miles Davis, il est sorti en quelle année ?', r: ['1958'] },
  e7: { q: 'Monk attend une heure précise pour jouer. Laquelle ?', r: ['minuit', '0h', '00h', '0', '00h00', '24h', 'roundmidnight'] },
  e8: { q: 'Ta pellicule couleur préférée, combien d’ISO ?', r: ['400', 'iso400', '400iso'] },
  e9: { q: 'Le saxophoniste de Giant Steps et de A Love Supreme, c’est qui ?', r: ['coltrane', 'johncoltrane', 'trane'] },
  e10: { q: 'La cabine blanche au bord de la mer, celle où on parle au vent, elle est dans quelle ville ?', r: ['otsuchi', 'ootsuchi', 'otuchi'] },
  e11: { q: 'Les Pléiades, au Japon on les appelle comment ?', r: ['subaru', 'すばる'] },
  e12: { q: 'Le soir de Tanabata, la tisserande retrouve son berger. Comment s’appelle l’étoile de la tisserande ?', r: ['vega', 'véga', 'orihime', 'wega'] }
}
export const norme = s => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[\s'’\-]/g, '')
export const bonne = (id, s) => ENIGMES[id].r.some(r => norme(r) === norme(s))

export const PHOTOS = {
  chat: { nom: 'Le chat de la rue', lieu: 'rue' },
  train: { nom: 'Le train à quai', lieu: 'gare' },
  lune: { nom: 'La lune depuis le toit', lieu: 'toit' },
  neon: { nom: 'Le néon du kissa', lieu: 'ruelle' },
  patron: { nom: 'Le patron derrière son comptoir', lieu: 'bar' }
}

export const OBJETS = {
  pass: ['🎫', 'Le pass de train', 'Il marche sur toutes nos lignes, et il expire jamais.'],
  gr: ['📷', 'Ton GR II', 'Le bouton en haut à droite pour passer en mode photo.'],
  disque: ['💿', 'Un disque du kissa', 'Le patron te l’a donné, il dit que tu sauras quoi en faire.'],
  ticket: ['🎟️', 'Le ticket du toit', 'Pour monter à l’observatoire par l’échelle de la chambre.']
}

// les phrases de fin de quête
export const BRAVO = {
  arrivee: 'Te voilà chez nous. Fais comme chez toi, c’est chez toi.',
  maison: 'T’as fait le tour de la maison, même le toit.',
  miroir: 'Ça te va bien.',
  kissa: 'Le patron t’aime bien, ça se voit.',
  noeuds: 'Tous les nœuds du fil, je savais que tu les trouverais.',
  enigmes: 'Douze sur douze, t’es trop fort.',
  photos: 'Cinq photos, et elles sont belles. Évidemment.'
}
