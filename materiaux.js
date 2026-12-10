// Les matières partagées : couleurs (japonaises et Bauhaus) et bois. Utilisé par l'atelier, la fabrique et le chantier.
/* ---------- les couleurs : couleurs traditionnelles japonaises et couleurs du Bauhaus ---------- */
export const COULEURS = [
  ['platre', 'Plâtre', '', '#d9cdb8'], ['shironeri', 'Blanc de soie', '白練', '#f3f3f2'], ['kinari', 'Écru', '生成', '#f4eedc'], ['sakura', 'Cerisier', '桜', '#f6dcdc'],
  ['nezumi', 'Gris souris', '鼠', '#949495'], ['sumi', 'Encre', '墨', '#3d3b3a'], ['ai', 'Indigo', '藍', '#165e83'], ['kon', 'Bleu nuit', '紺', '#223a70'],
  ['shu', 'Vermillon', '朱', '#e85a2a'], ['akane', 'Garance', '茜', '#b7282e'], ['matcha', 'Matcha', '抹茶', '#b6b56a'], ['wakatake', 'Jeune bambou', '若竹', '#68be8d'],
  ['odo', 'Ocre', '黄土', '#c39143'], ['kuchiba', 'Feuille morte', '朽葉', '#917347'],
  ['b-rouge', 'Rouge Bauhaus', '', '#c8261e'], ['b-jaune', 'Jaune Bauhaus', '', '#f2c12e'], ['b-bleu', 'Bleu Bauhaus', '', '#1f4e9c'], ['b-noir', 'Noir', '', '#151515'],
  ['terracotta', 'Terre cuite', '', '#c66b3d'], ['sauge', 'Sauge', '', '#9caf88'], ['greige', 'Greige', '', '#cfc3ad'], ['nuit', 'Bleu de minuit', '', '#1b1f3a']]
const COUL = Object.fromEntries(COULEURS.map(c => [c[0], c]))
const lum = h => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * .299 + ((n >> 8) & 255) * .587 + (n & 255) * .114) / 255 }
const ink = (h, a = .55) => lum(h) > .55 ? `rgba(30,25,35,${a})` : `rgba(255,250,240,${a})`

/* ---------- les bois ---------- */
export const BOIS = [
  ['hinoki', 'Hinoki', '檜', '#e8cf9f', '#c9a46a', 'Cyprès du Japon. Le bois des temples et des bains : il sent le citron et ne craint pas l’eau. Le sanctuaire d’Ise est reconstruit en hinoki tous les vingt ans.'],
  ['sugi', 'Sugi', '杉', '#d9a877', '#a8683c', 'Cèdre du Japon, l’arbre le plus planté du pays. Brûlé en surface, il devient le yakisugi : noir, et protégé des insectes et de la pluie.'],
  ['kiri', 'Kiri', '桐', '#e9dcc4', '#c8b48f', 'Paulownia. Le plus léger des bois durs. On en fait les tansu et les boîtes à kimono, parce qu’il protège de l’humidité et brûle mal. Sa feuille est l’emblème du gouvernement japonais.'],
  ['keyaki', 'Keyaki', '欅', '#c48a52', '#8a5228', 'Zelkova. Dur, au veinage flamboyant. On le garde pour les piliers des temples et le fût des grands tambours taiko.'],
  ['chene', 'Chêne', '', '#c9a273', '#94693e', 'Le bois de l’Europe. Scié sur quartier, il montre des reflets argentés, les maillures. Il a servi aux charpentes des cathédrales et aux fûts de vin.'],
  ['noyer', 'Noyer', '', '#6e4a30', '#3e2616', 'Brun profond, presque chocolat. Le bois des meubles de designers du milieu du siècle, la Lounge Chair des Eames en tête.'],
  ['teck', 'Teck', '', '#a8743f', '#6f4720', 'Plein d’huiles naturelles, il ne pourrit pas. Les ponts des bateaux, et les meubles danois des années cinquante.'],
  ['frene', 'Frêne', '', '#e3cfa8', '#b29266', 'Souple et nerveux. Manches d’outils, arcs, battes de base-ball. Il plie sans casser.'],
  ['erable', 'Érable', '', '#f0dfc0', '#d2b98f', 'Très clair et très dense. Les parquets des terrains de basket et les manches de guitare électrique.'],
  ['cerisier', 'Merisier', '', '#b8744a', '#7d4224', 'Il fonce à la lumière : rose pâle à la coupe, brun rouge quelques mois plus tard.'],
  ['bouleau', 'Bouleau', '', '#eadbbd', '#c9b48c', 'En contreplaqué, Alvar Aalto le cintrait à la vapeur pour ses fauteuils. Le Bauhaus l’aimait pour ça.'],
  ['bambou', 'Bambou', '竹', '#dcc286', '#a88d4e', 'Ce n’est pas un arbre mais une herbe. Certaines espèces poussent de près d’un mètre par jour.'],
  ['wenge', 'Wengé', '', '#3b2b22', '#1d1410', 'Presque noir, d’Afrique centrale. Très dur, très lourd, veiné de fines lignes claires.'],
  ['hetre', 'Hêtre', '', '#e2c19a', '#b8916a', 'Le bois que Thonet a appris à cintrer à la vapeur, vers 1850 : la chaise n° 14, vendue à des dizaines de millions. Fin, régulier, rosé.'],
  ['yakisugi', 'Yakisugi', '焼杉', '#2a2624', '#121010', 'Du sugi brûlé en surface puis brossé. Le charbon protège le bois de la pluie, des insectes et du feu, sans produit chimique. Il dure des dizaines d’années.'],
  ['douglas', 'Douglas', '', '#d9a77a', '#a86a44', 'Un résineux qui pousse en France sans traitement : charpentes, bardages, meubles robustes. Il rougit avec le temps.'],
  ['olivier', 'Olivier', '', '#d6bf8f', '#7a5a33', 'Veines tourmentées, jamais deux planches pareilles. Certains oliviers ont plus de mille ans.']]
const BOISK = Object.fromEntries(BOIS.map(b => [b[0], b]))
const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647
export function woodCanvas(k, w = 512, h = 512) { const [, , , c1, c2] = BOISK[k] || BOIS[0], cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), R = rnd(k.length * 97 + 11)
  g.fillStyle = c1; g.fillRect(0, 0, w, h)
  for (let i = 0; i < 90; i++) { const y0 = R() * h, a = 2 + R() * 7, f = .004 + R() * .012, ph = R() * 6; g.strokeStyle = c2; g.globalAlpha = .08 + R() * .22; g.lineWidth = .6 + R() * 2.4; g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y0 + Math.sin(x * f + ph) * a + Math.sin(x * f * 3.1) * a * .3); g.stroke() }
  g.globalAlpha = 1; return cv }

