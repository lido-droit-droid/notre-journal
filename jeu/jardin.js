// Le jardin du toit : une serre partagée, de vraies plantes de la médecine chinoise, leur soin, et des missions pour apprendre.
// Les plantes vivent au rythme réel (plus vite que dans la vraie vie pour les plus lentes). Elles ont soif, aiment leur lumière, fanent si personne ne vient.
// Données partagées : reglages/jeu-jardin
import * as T from 'three'
import { enregistrer, scene, ctx } from './moteur.js?v=1797237329'
import { std, bas, put, box, cyl, sph, grp, tex, plane, lum, rep, bois, ville } from './kit.js?v=1797237329'

const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const NAT = ['froide', 'fraîche', 'neutre', 'tiède', 'chaude'], SAV = ['acide', 'amère', 'douce', 'piquante', 'salée']
export const PLANTES = {
  menthe: { fr: 'Menthe poivrée', zh: '薄荷', py: 'bò hé', partie: 'les feuilles', nature: 'fraîche', saveur: 'piquante', lum: ['soleil', 'mi-ombre'], eau: .05, stade: 1, forme: 'buisson', feuille: '#4f9a4a', fleur: '#c9a8e0',
    soin: 'Elle aime un sol frais, toujours un peu humide, et boit beaucoup. Elle envahit tout avec ses racines, c’est pour ça qu’on la garde en pot. On la taille avant qu’elle fleurisse pour qu’elle refasse des feuilles.',
    mtc: 'En médecine chinoise, la menthe est classée fraîche et piquante. On la boit en tisane quand on a trop chaud, ou au tout début d’un rhume.' },
  gingembre: { fr: 'Gingembre', zh: '生姜', py: 'shēng jiāng', partie: 'le rhizome frais', nature: 'tiède', saveur: 'piquante', lum: ['mi-ombre'], eau: .035, stade: 2, forme: 'roseau', feuille: '#3f8a46',
    soin: 'On plante un morceau de rhizome qui a des bourgeons, à plat et peu profond. Il lui faut de la chaleur, de la mi-ombre et un sol humide mais jamais détrempé. On le récolte quand les tiges jaunissent, au bout de huit à dix mois.',
    mtc: 'Le gingembre frais est tiède et piquant. Il réchauffe, surtout l’estomac. On le met dans la cuisine et dans les tisanes d’hiver, souvent avec des jujubes.' },
  chrysantheme: { fr: 'Chrysanthème', zh: '菊花', py: 'jú huā', partie: 'les fleurs', nature: 'fraîche', saveur: 'douce', lum: ['soleil'], eau: .03, stade: 2, forme: 'buisson', feuille: '#3e7a3a', fleur: '#f2d24a',
    soin: 'Plein soleil. Au début de l’été, on pince le bout des tiges, c’est-à-dire qu’on coupe la pointe avec les doigts. Elles se ramifient et font beaucoup plus de fleurs à l’automne.',
    mtc: 'Ses fleurs séchées font une des tisanes les plus courantes en Chine, souvent avec des baies de goji. Elle est classée légèrement froide, douce et un peu amère, et on l’associe aux yeux fatigués et à la chaleur.' },
  goji: { fr: 'Lyciet (goji)', zh: '枸杞子', py: 'gǒu qǐ zǐ', partie: 'les baies', nature: 'neutre', saveur: 'douce', lum: ['soleil'], eau: .015, stade: 2, forme: 'arbuste', feuille: '#4a8a3e', fruit: '#d8281e',
    soin: 'Le lyciet aime le soleil et un sol bien drainé. Il supporte la sécheresse, il vaut mieux l’oublier un peu que le noyer. On le taille à la fin de l’hiver. Ses baies rouges mûrissent de l’été à l’automne.',
    mtc: 'Les baies de goji sont neutres et douces. On en met une petite poignée dans les tisanes, les soupes ou le riz.' },
  reglisse: { fr: 'Réglisse', zh: '甘草', py: 'gān cǎo', partie: 'la racine', nature: 'neutre', saveur: 'douce', lum: ['soleil'], eau: .02, stade: 3, forme: 'pennee', feuille: '#4e8e44', fleur: '#8a7ad8',
    soin: 'Elle veut du soleil et un sol profond et léger, pour ses longues racines. On ne récolte la racine qu’au bout de trois ou quatre ans.',
    mtc: 'Gān cǎo veut dire herbe douce. C’est la plante la plus présente dans les formules chinoises, parce qu’on dit qu’elle harmonise les autres. Prise en grande quantité et longtemps, elle peut faire monter la tension.' },
  armoise: { fr: 'Armoise', zh: '艾叶', py: 'ài yè', partie: 'les feuilles', nature: 'tiède', saveur: 'amère', lum: ['soleil', 'mi-ombre'], eau: .012, stade: 1, forme: 'decoupee', feuille: '#8aa08a',
    soin: 'Très rustique, elle pousse même dans un sol pauvre et demande peu d’eau. Ses feuilles découpées sont argentées dessous. On les cueille avant la floraison et on les fait sécher à l’ombre.',
    mtc: 'Ses feuilles sont tièdes, amères et piquantes. Séchées et broyées, elles donnent l’armoise à moxa. En moxibustion, un praticien fait chauffer ce moxa près de points d’acupuncture, sans toucher la peau.' },
  jujubier: { fr: 'Jujubier', zh: '大枣', py: 'dà zǎo', partie: 'les fruits', nature: 'tiède', saveur: 'douce', lum: ['soleil'], eau: .012, stade: 3, forme: 'arbre', feuille: '#3f7f34', fruit: '#8a2a1a',
    soin: 'Le jujubier aime la chaleur et le plein soleil, et résiste bien à la sécheresse. Ses fruits passent du vert au rouge brun à l’automne, on les fait sécher.',
    mtc: 'Les jujubes séchées sont tièdes et douces. On les ajoute aux soupes, au riz et au thé au gingembre.' },
  ciboulette: { fr: 'Ciboulette chinoise', zh: '韭菜', py: 'jiǔ cài', partie: 'les feuilles', nature: 'tiède', saveur: 'piquante', lum: ['soleil', 'mi-ombre'], eau: .035, stade: 1, forme: 'roseau', feuille: '#3f8a3a',
    soin: 'Une touffe de feuilles plates qui repousse après chaque coupe. Sol frais et riche, arrosage régulier. On la coupe à deux centimètres du sol.',
    mtc: 'Tiède et piquante. Dans la cuisine chinoise, on la met dans les raviolis et les omelettes.' },
  ail: { fr: 'Ail', zh: '大蒜', py: 'dà suàn', partie: 'les gousses', nature: 'tiède', saveur: 'piquante', lum: ['soleil'], eau: .015, stade: 2, forme: 'roseau', feuille: '#5a9a4a',
    soin: 'On plante les gousses une par une, pointe en haut, à l’automne. Plein soleil, peu d’eau, sinon il pourrit. On récolte quand les feuilles jaunissent.',
    mtc: 'Tiède et piquant. Il est partout dans la cuisine chinoise, et on lui prête depuis longtemps un effet contre les parasites et les infections de l’intestin.' },
  ciboule: { fr: 'Ciboule', zh: '葱白', py: 'cōng bái', partie: 'la base blanche', nature: 'tiède', saveur: 'piquante', lum: ['soleil', 'mi-ombre'], eau: .03, stade: 1, forme: 'roseau', feuille: '#4a9a44',
    soin: 'Facile, elle repousse de sa base. Sol frais, soleil ou mi-ombre.',
    mtc: 'La partie blanche est tiède et piquante. Avec du gingembre, c’est une soupe qu’on boit au tout début d’un coup de froid.' },
  coriandre: { fr: 'Coriandre', zh: '香菜', py: 'xiāng cài', partie: 'les feuilles et les graines', nature: 'tiède', saveur: 'piquante', lum: ['soleil', 'mi-ombre'], eau: .03, stade: 1, forme: 'decoupee', feuille: '#4a9a3e', fleur: '#f2f0e8',
    soin: 'Elle monte vite en graines quand il fait chaud. On la sème souvent, un peu à la fois, à mi-ombre en été.',
    mtc: 'Tiède et piquante. On l’utilise surtout en cuisine, sur les soupes et les nouilles.' },
  shiso: { fr: 'Pérille (shiso)', zh: '紫苏', py: 'zǐ sū', partie: 'les feuilles', nature: 'tiède', saveur: 'piquante', lum: ['soleil', 'mi-ombre'], eau: .035, stade: 1, forme: 'buisson', feuille: '#6a2a4a', fleur: '#d8b0d8',
    soin: 'Le shiso violet se ressème tout seul. Sol frais, mi-ombre l’été. On pince les tiges pour qu’il fasse plus de feuilles.',
    mtc: 'Les feuilles sont tièdes et piquantes. Au Japon, le shiso rouge colore les umeboshi et donne un sirop d’été.' },
  mandarinier: { fr: 'Mandarinier', zh: '陈皮', py: 'chén pí', partie: 'l’écorce séchée', nature: 'tiède', saveur: 'piquante', lum: ['soleil'], eau: .018, stade: 3, forme: 'arbre', feuille: '#2f6a2a', fruit: '#f0801e',
    soin: 'Un agrume en pot, à rentrer l’hiver. Plein soleil, arrosage quand la terre a séché, un engrais pour agrumes au printemps.',
    mtc: 'L’écorce de mandarine séchée pendant des années s’appelle chén pí, vieille écorce. Tiède, piquante et amère, on la met dans les soupes et les desserts cantonais.' },
  aubepine: { fr: 'Aubépine chinoise', zh: '山楂', py: 'shān zhā', partie: 'les fruits', nature: 'tiède', saveur: 'acide', lum: ['soleil'], eau: .015, stade: 3, forme: 'arbre', feuille: '#3a7a34', fruit: '#c8201c',
    soin: 'Un petit arbre robuste, plein soleil, sol drainé. Fleurs blanches au printemps, fruits rouges à l’automne.',
    mtc: 'Ses fruits sont légèrement tièdes, acides et doux. On les associe à la digestion des repas riches. C’est un des ingrédients du suān méi tāng.' },
  ume: { fr: 'Abricotier du Japon (umé)', zh: '乌梅', py: 'wū méi', partie: 'les fruits fumés', nature: 'neutre', saveur: 'acide', lum: ['soleil'], eau: .015, stade: 3, forme: 'arbre', feuille: '#3f7a34', fruit: '#b8c840', fleur: '#f8d8e0',
    soin: 'Il fleurit en plein hiver, avant les feuilles. Plein soleil, sol drainé. Les fruits verts ne se mangent jamais crus.',
    mtc: 'Fumés, ils deviennent noirs, ce sont les wū méi, neutres et très acides. On en fait le suān méi tāng, la boisson acidulée de l’été à Pékin.' },
  murier: { fr: 'Mûrier blanc', zh: '桑叶', py: 'sāng yè', partie: 'les feuilles', nature: 'froide', saveur: 'douce', lum: ['soleil'], eau: .018, stade: 3, forme: 'arbre', feuille: '#4a8a3a', fruit: '#3a1a2a',
    soin: 'Les feuilles nourrissent les vers à soie. Arbre robuste, plein soleil. On cueille les feuilles après les premières gelées.',
    mtc: 'Ses feuilles sont froides, douces et amères. En tisane, on les associe aux chaleurs et à la toux sèche.' },
  cannelier: { fr: 'Cannelier de Chine', zh: '肉桂', py: 'ròu guì', partie: 'l’écorce', nature: 'chaude', saveur: 'piquante', lum: ['mi-ombre'], eau: .025, stade: 4, forme: 'arbre', feuille: '#2e5a2a',
    soin: 'Un arbre tropical, il craint le froid. Chaleur, humidité, lumière douce. On prélève l’écorce des jeunes branches.',
    mtc: 'C’est une des rares plantes classées très chaudes. Piquante et douce, elle réchauffe. On la retrouve dans le mélange cinq épices.' },
  lys: { fr: 'Lys (bulbes)', zh: '百合', py: 'bǎi hé', partie: 'les écailles du bulbe', nature: 'fraîche', saveur: 'douce', lum: ['mi-ombre'], eau: .025, stade: 2, forme: 'roseau', feuille: '#4a8a3e',
    soin: 'On plante le bulbe profond, la tête à l’ombre et les fleurs au soleil. Sol drainé, il pourrit dans l’eau stagnante.',
    mtc: 'Les écailles du bulbe sont légèrement froides et douces. On les cuisine en soupe sucrée, avec des graines de lotus.' },
  pivoine: { fr: 'Pivoine blanche', zh: '白芍', py: 'bái sháo', partie: 'la racine', nature: 'fraîche', saveur: 'amère', lum: ['soleil'], eau: .02, stade: 3, forme: 'buisson', feuille: '#3f7a3a', fleur: '#f8e8ee',
    soin: 'Elle déteste être déplacée. Plein soleil, sol profond. Il faut des années avant que la racine soit utilisée.',
    mtc: 'La racine est légèrement froide, amère et acide. C’est une plante des formules de praticiens, pas de la cuisine.' },
  angelique: { fr: 'Angélique chinoise', zh: '当归', py: 'dāng guī', partie: 'la racine', nature: 'tiède', saveur: 'douce', lum: ['mi-ombre'], eau: .03, stade: 3, forme: 'decoupee', feuille: '#4a8a40', fleur: '#f2f0e0',
    soin: 'Elle vient des montagnes fraîches de l’ouest de la Chine. Mi-ombre, sol frais et profond.',
    mtc: 'Tiède, douce et piquante. On la cuisine dans une soupe ancienne avec de l’agneau et du gingembre. Elle ne se prend pas pendant une grossesse sans avis médical.' },
  astragale: { fr: 'Astragale', zh: '黄芪', py: 'huáng qí', partie: 'la racine', nature: 'tiède', saveur: 'douce', lum: ['soleil'], eau: .015, stade: 3, forme: 'pennee', feuille: '#5a9a4a', fleur: '#f2e08a',
    soin: 'Plein soleil, sol sableux et drainé, peu d’eau. Ses racines descendent très profond.',
    mtc: 'Légèrement tiède et douce. On met des tranches de racine dans les soupes et le thé, souvent avec des jujubes.' },
  chevrefeuille: { fr: 'Chèvrefeuille du Japon', zh: '金银花', py: 'jīn yín huā', partie: 'les boutons de fleurs', nature: 'froide', saveur: 'douce', lum: ['soleil', 'mi-ombre'], eau: .025, stade: 2, forme: 'arbuste', feuille: '#3f7a34', fleur: '#f8f0c0',
    soin: 'Une liane qui grimpe partout. Ses fleurs s’ouvrent blanches et deviennent jaunes, d’où son nom, fleur d’or et d’argent.',
    mtc: 'Froide et douce. Ses boutons séchés font une tisane qu’on boit quand on a trop chaud ou mal à la gorge.' },
  pissenlit: { fr: 'Pissenlit', zh: '蒲公英', py: 'pú gōng yīng', partie: 'toute la plante', nature: 'froide', saveur: 'amère', lum: ['soleil'], eau: .02, stade: 1, forme: 'decoupee', feuille: '#4a9a3a', fleur: '#f2d21a',
    soin: 'Il pousse tout seul, n’importe où. Ses feuilles en dents de lion repoussent après la coupe.',
    mtc: 'Froid, amer et doux. Les jeunes feuilles se mangent en salade, la plante entière en tisane.' },
  the: { fr: 'Théier', zh: '茶', py: 'chá', partie: 'les jeunes feuilles', nature: 'fraîche', saveur: 'amère', lum: ['mi-ombre'], eau: .03, stade: 3, forme: 'arbuste', feuille: '#2f6a2a', fleur: '#f8f4e8',
    soin: 'Un camélia. Sol acide, mi-ombre, humidité. On cueille le bourgeon et les deux premières feuilles.',
    mtc: 'Le thé vert est frais, amer et doux. Toutes les sortes de thé viennent de la même plante, seule la préparation change.' },
  daikon: { fr: 'Radis blanc (daikon)', zh: '萝卜', py: 'luó bo', partie: 'la racine', nature: 'fraîche', saveur: 'piquante', lum: ['soleil'], eau: .03, stade: 2, forme: 'decoupee', feuille: '#5a9a3e',
    soin: 'On le sème à la fin de l’été. Sol profond et meuble pour sa longue racine, arrosage régulier sinon il devient creux.',
    mtc: 'Cru il est frais, piquant et doux. Cuit, il devient plus doux. On le met dans les soupes d’hiver.' },
  mungo: { fr: 'Haricot mungo', zh: '绿豆', py: 'lǜ dòu', partie: 'les graines', nature: 'froide', saveur: 'douce', lum: ['soleil'], eau: .025, stade: 2, forme: 'pennee', feuille: '#5a9a44', fleur: '#f2e070',
    soin: 'Il aime la chaleur. On le sème quand il fait chaud. Les gousses noircissent quand les graines sont prêtes.',
    mtc: 'Froid et doux. La soupe sucrée de haricots mungo est la boisson rafraîchissante de l’été en Chine.' },
  sesame: { fr: 'Sésame noir', zh: '黑芝麻', py: 'hēi zhī ma', partie: 'les graines', nature: 'neutre', saveur: 'douce', lum: ['soleil'], eau: .015, stade: 2, forme: 'pennee', feuille: '#4a8a3a', fleur: '#f8e8f0',
    soin: 'Il veut beaucoup de chaleur et de soleil, peu d’eau. Les capsules s’ouvrent toutes seules quand elles sont mûres.',
    mtc: 'Neutre et doux. Moulu, il fait une crème chaude qu’on mange au petit déjeuner ou en dessert.' },
  fenouil: { fr: 'Fenouil', zh: '小茴香', py: 'xiǎo huí xiāng', partie: 'les graines', nature: 'tiède', saveur: 'piquante', lum: ['soleil'], eau: .02, stade: 2, forme: 'decoupee', feuille: '#7ab05a', fleur: '#e8d24a',
    soin: 'Plein soleil, sol drainé. On récolte les ombelles quand les graines brunissent.',
    mtc: 'Ses graines sont tièdes et piquantes. Elles font partie du mélange cinq épices.' },
  rose: { fr: 'Rosier de Chine', zh: '玫瑰花', py: 'méi gui huā', partie: 'les boutons', nature: 'tiède', saveur: 'douce', lum: ['soleil'], eau: .025, stade: 2, forme: 'buisson', feuille: '#2f5a2a', fleur: '#d84a7a',
    soin: 'Plein soleil et air, pour éviter les maladies. On taille à la fin de l’hiver, au-dessus d’un bourgeon tourné vers l’extérieur.',
    mtc: 'Ses boutons séchés sont tièdes, doux et un peu amers. En tisane, on les associe à l’humeur et à la circulation.' },
  jasmin: { fr: 'Jasmin sambac', zh: '茉莉花', py: 'mò lì huā', partie: 'les fleurs', nature: 'tiède', saveur: 'piquante', lum: ['soleil'], eau: .03, stade: 2, forme: 'arbuste', feuille: '#2f6a2a', fleur: '#ffffff',
    soin: 'Il fleurit la nuit et parfume tout. Chaleur, soleil, arrosage régulier en été.',
    mtc: 'Tiède, piquant et doux. Ses fleurs parfument le thé vert, c’est le thé au jasmin.' },
  lotus: { fr: 'Lotus', zh: '莲', py: 'lián', partie: 'les graines (lián zǐ)', nature: 'neutre', saveur: 'douce', lum: ['bassin'], eau: 0, stade: 2, forme: 'lotus', feuille: '#4f9a52', fleur: '#f2a8c4',
    soin: 'Le lotus pousse dans l’eau, son rhizome enfoncé dans la vase. Il veut le plein soleil et une eau calme, qu’il faut garder au bon niveau. Sa fleur s’ouvre le matin et se referme l’après-midi.',
    mtc: 'Presque tout sert, les graines, les feuilles, le rhizome. Les graines de lotus sont neutres, douces et astringentes, on les met dans les soupes et les desserts.' },
  ginseng: { fr: 'Ginseng', zh: '人参', py: 'rén shēn', partie: 'la racine', nature: 'tiède', saveur: 'douce', lum: ['ombre'], eau: .02, stade: 4, forme: 'ginseng', feuille: '#3f7a3a', fruit: '#e02020',
    soin: 'Le ginseng vit sous les arbres des forêts. Il lui faut beaucoup d’ombre, un sol riche et frais, et de la patience. Dans la vraie vie on attend cinq ou six ans pour la racine, ici ça va plus vite.',
    mtc: 'C’est la plante la plus connue de la médecine chinoise, légèrement tiède, douce et un peu amère, utilisée contre la fatigue. Elle est puissante et ne se prend pas n’importe comment, toujours avec l’avis d’un praticien.' }
}
const SPOTS = [
  { id: 's1', x: -3.6, z: -2.6, lum: 'soleil' }, { id: 's2', x: -1.8, z: -2.6, lum: 'soleil' }, { id: 's3', x: 0, z: -2.6, lum: 'soleil' }, { id: 's4', x: 1.8, z: -2.6, lum: 'soleil' },
  { id: 's5', x: -3.9, z: .3, lum: 'mi-ombre' }, { id: 's6', x: -3.9, z: 2.0, lum: 'mi-ombre' }, { id: 's10', x: -2.2, z: 2.9, lum: 'mi-ombre' },
  { id: 's7', x: 3.6, z: .4, lum: 'ombre' }, { id: 's8', x: 3.6, z: 2.1, lum: 'ombre' }, { id: 's9', x: .2, z: .9, lum: 'bassin' },
  { id: 'g0', serre: 'serre', x: -5.6, z: -5, lum: 'soleil' }, { id: 'g1', serre: 'serre', x: -4.0, z: -5, lum: 'soleil' }, { id: 'g2', serre: 'serre', x: -2.4, z: -5, lum: 'soleil' }, { id: 'g3', serre: 'serre', x: -0.8, z: -5, lum: 'soleil' }, { id: 'g4', serre: 'serre', x: 0.8, z: -5, lum: 'soleil' }, { id: 'g5', serre: 'serre', x: 2.4, z: -5, lum: 'soleil' }, { id: 'g6', serre: 'serre', x: 4.0, z: -5, lum: 'soleil' }, { id: 'g7', serre: 'serre', x: 5.6, z: -5, lum: 'soleil' }, { id: 'c0', serre: 'serre', x: -3.90, z: 0, lum: 'soleil' }, { id: 'c1', serre: 'serre', x: -2.34, z: 0, lum: 'soleil' }, { id: 'c2', serre: 'serre', x: -0.78, z: 0, lum: 'soleil' }, { id: 'c3', serre: 'serre', x: 0.78, z: 0, lum: 'soleil' }, { id: 'c4', serre: 'serre', x: 2.34, z: 0, lum: 'soleil' }, { id: 'c5', serre: 'serre', x: 3.90, z: 0, lum: 'soleil' }, { id: 'm0', serre: 'serre', x: -7.4, z: -3.6, lum: 'mi-ombre' }, { id: 'm1', serre: 'serre', x: -7.4, z: -2.1, lum: 'mi-ombre' }, { id: 'm2', serre: 'serre', x: -7.4, z: -0.6, lum: 'mi-ombre' }, { id: 'm3', serre: 'serre', x: -7.4, z: 0.9, lum: 'mi-ombre' }, { id: 'm4', serre: 'serre', x: -7.4, z: 2.4, lum: 'mi-ombre' }, { id: 'm5', serre: 'serre', x: -7.4, z: 3.9, lum: 'mi-ombre' }, { id: 'o0', serre: 'serre', x: 7.2, z: -3.6, lum: 'ombre' }, { id: 'o1', serre: 'serre', x: 7.2, z: -2.1, lum: 'ombre' }, { id: 'o2', serre: 'serre', x: 7.2, z: -0.6, lum: 'ombre' }, { id: 'o3', serre: 'serre', x: 7.2, z: 0.9, lum: 'ombre' }, { id: 'o4', serre: 'serre', x: 7.2, z: 2.4, lum: 'ombre' }, { id: 'o5', serre: 'serre', x: 7.2, z: 3.9, lum: 'ombre' }]
const LUMN = { soleil: 'plein soleil', 'mi-ombre': 'mi-ombre', ombre: 'ombre', bassin: 'le bassin' }
const RECETTES = [
  { id: 'jhgq', nom: 'Tisane chrysanthème et goji', zh: '菊花枸杞茶', py: 'jú huā gǒu qǐ chá', il: { chrysantheme: 1, goji: 1 }, marche: [], txt: 'Quatre ou cinq fleurs de chrysanthème séchées et une petite poignée de baies de goji dans une tasse, de l’eau à 90 degrés, cinq minutes. On peut remettre de l’eau deux ou trois fois. Une des tisanes les plus bues en Chine, on dit qu’elle repose les yeux.' },
  { id: 'jzc', nom: 'Thé gingembre et jujubes', zh: '姜枣茶', py: 'jiāng zǎo chá', il: { gingembre: 1, jujubier: 1 }, marche: ['un peu de sucre roux'], txt: 'Cinq tranches de gingembre frais, quatre jujubes ouvertes et dénoyautées, 500 ml d’eau. Frémir quinze minutes, sucrer un peu. Le thé de l’hiver, quand on rentre gelé.' },
  { id: 'bh', nom: 'Tisane de menthe', zh: '薄荷茶', py: 'bò hé chá', il: { menthe: 1 }, marche: [], txt: 'Une dizaine de feuilles fraîches froissées, de l’eau chaude pas bouillante, cinq minutes, couvert pour garder l’arôme. Fraîche et piquante, pour les jours trop chauds.' },
  { id: 'smt', nom: 'Suān méi tāng, la boisson acidulée de Pékin', zh: '酸梅汤', py: 'suān méi tāng', il: { ume: 1, aubepine: 1, reglisse: 1, mandarinier: 1 }, marche: ['du sucre de roche', 'des fleurs d’osmanthus séchées'], txt: 'Rincer et tremper trente minutes quatre ou cinq wū méi, une poignée d’aubépine séchée, deux tranches de réglisse et un morceau de chén pí. Couvrir de 1,5 litre d’eau, porter à ébullition puis trente à quarante minutes à feu doux. Sucrer au sucre de roche, ajouter l’osmanthus à la fin, filtrer et boire bien frais. La boisson des étés à Pékin.' },
  { id: 'lzhz', nom: 'Soupe sucrée lotus et jujubes', zh: '莲子红枣汤', py: 'lián zǐ hóng zǎo tāng', il: { lotus: 1, jujubier: 1 }, marche: ['du sucre de roche'], txt: 'Une poignée de graines de lotus trempées deux heures (on enlève le germe vert, amer), six jujubes, un litre d’eau, une heure à feu doux, sucre de roche à la fin. Un dessert chaud de Chine du Sud.' },
  { id: 'dgyr', nom: 'Soupe d’agneau à l’angélique et au gingembre', zh: '当归生姜羊肉汤', py: 'dāng guī shēng jiāng yáng ròu tāng', il: { angelique: 1, gingembre: 1 }, marche: ['500 g d’agneau', 'du sel'], txt: 'Une recette qui a presque deux mille ans, écrite par le médecin Zhang Zhongjing. Blanchir l’agneau en morceaux, le rincer. Le remettre dans l’eau froide avec quinze grammes d’angélique et trente grammes de gingembre en tranches, une heure et demie à feu doux, saler à la fin. La soupe des hivers du nord.' },
  { id: 'hqhz', nom: 'Thé astragale et jujubes', zh: '黄芪红枣茶', py: 'huáng qí hóng zǎo chá', il: { astragale: 1, jujubier: 1 }, marche: [], txt: 'Une dizaine de tranches de racine d’astragale et cinq jujubes, 600 ml d’eau, vingt minutes à feu doux. Doux, un peu sucré naturellement.' },
  { id: 'mgh', nom: 'Thé aux boutons de rose', zh: '玫瑰花茶', py: 'méi gui huā chá', il: { rose: 1 }, marche: [], txt: 'Cinq ou six boutons de rose séchés, de l’eau à 85 degrés, cinq minutes. On peut ajouter une cuillère de miel une fois tiède.' },
  { id: 'ldt', nom: 'Soupe sucrée de haricots mungo', zh: '绿豆汤', py: 'lǜ dòu tāng', il: { mungo: 1 }, marche: ['du sucre de roche'], txt: '200 g de haricots mungo rincés, deux litres d’eau, à feu vif jusqu’à ce que l’eau devienne verte, puis quarante minutes à feu doux jusqu’à ce qu’ils éclatent. Sucrer, laisser refroidir. La boisson de l’été en Chine.' },
  { id: 'hzmh', nom: 'Crème de sésame noir', zh: '黑芝麻糊', py: 'hēi zhī ma hú', il: { sesame: 1 }, marche: ['de la farine de riz gluant', 'du sucre'], txt: 'Griller à sec 100 g de sésame noir jusqu’à ce qu’il sente bon, le mixer en poudre. Délayer deux cuillères de farine de riz gluant dans un peu d’eau froide, chauffer 500 ml d’eau avec le sésame, ajouter la farine en remuant jusqu’à ce que ça épaississe, sucrer.' },
  { id: 'bhlz', nom: 'Soupe sucrée lys et lotus', zh: '百合莲子汤', py: 'bǎi hé lián zǐ tāng', il: { lys: 1, lotus: 1 }, marche: ['du sucre de roche'], txt: 'Les graines de lotus trempées et les écailles de lys séchées, un litre d’eau, quarante minutes à feu doux, sucre de roche. On la boit tiède.' },
  { id: 'jcjz', nom: 'Raviolis ciboulette et œufs', zh: '韭菜鸡蛋饺子', py: 'jiǔ cài jī dàn jiǎo zi', il: { ciboulette: 1 }, marche: ['500 g de farine', '4 œufs', 'de l’huile de sésame', 'du sel'], txt: 'Pâte : farine et environ 250 ml d’eau, pétrir, laisser reposer trente minutes. Farce : œufs brouillés bien émiettés, ciboulette chinoise hachée, huile de sésame, sel, mélanger au dernier moment pour que la ciboulette ne rende pas d’eau. Étaler de petits disques, garnir, plier, cuire dans l’eau bouillante, rajouter un verre d’eau froide à chaque reprise d’ébullition, trois fois.' },
  { id: 'cbsj', nom: 'Soupe ciboule et gingembre', zh: '葱白生姜汤', py: 'cōng bái shēng jiāng tāng', il: { ciboule: 1, gingembre: 1 }, marche: ['du sucre roux'], txt: 'Trois bases blanches de ciboule, cinq tranches de gingembre, 400 ml d’eau, dix minutes, un peu de sucre roux. Le remède de maison qu’on boit très chaud quand on vient de prendre froid, puis on se couvre.' },
  { id: 'shiso', nom: 'Sirop de shiso rouge', zh: '赤紫蘇ジュース', py: 'aka-jiso jūsu', il: { shiso: 1 }, marche: ['300 g de sucre', '100 ml de vinaigre de riz'], txt: 'Une recette japonaise de début d’été. Faire bouillir 300 g de feuilles de shiso rouge dans 2 litres d’eau cinq minutes, retirer les feuilles, ajouter le sucre, laisser refroidir puis ajouter le vinaigre : le sirop devient rose vif. On le boit allongé d’eau fraîche ou pétillante.' },
  { id: 'pgy', nom: 'Tisane de pissenlit', zh: '蒲公英茶', py: 'pú gōng yīng chá', il: { pissenlit: 1 }, marche: [], txt: 'Une cuillère de pissenlit séché, de l’eau bouillante, dix minutes. Amère, on peut ajouter un peu de miel.' },
  { id: 'jyh', nom: 'Tisane de chèvrefeuille', zh: '金银花茶', py: 'jīn yín huā chá', il: { chevrefeuille: 1 }, marche: [], txt: 'Une pincée de boutons séchés, de l’eau à 90 degrés, cinq minutes. Elle se boit quand il fait très chaud.' },
  { id: 'mlhc', nom: 'Thé vert au jasmin', zh: '茉莉花茶', py: 'mò lì huā chá', il: { the: 1, jasmin: 1 }, marche: [], txt: 'Dans la vraie fabrication, on laisse le thé vert plusieurs nuits avec des fleurs de jasmin fraîches qui s’ouvrent, pour qu’il prenne leur parfum. Infusion à 80 degrés, deux à trois minutes.' },
  { id: 'lbpg', nom: 'Soupe radis blanc et travers de porc', zh: '萝卜排骨汤', py: 'luó bo pái gǔ tāng', il: { daikon: 1 }, marche: ['500 g de travers de porc', 'du gingembre', 'du sel', 'de la ciboule'], txt: 'Blanchir les travers, les rincer. Les mettre à frémir une heure avec du gingembre, ajouter le radis en gros morceaux, encore trente minutes, saler, ciboule hachée au moment de servir.' },
  { id: 'cphd', nom: 'Soupe de haricots rouges au chén pí', zh: '陈皮红豆沙', py: 'chén pí hóng dòu shā', il: { mandarinier: 1 }, marche: ['200 g de haricots azuki', 'du sucre de roche'], txt: 'Un dessert cantonais. Tremper les azuki une nuit. Les cuire deux heures à feu doux avec un morceau de chén pí trempé et gratté, jusqu’à ce qu’ils s’écrasent en purée. Sucrer au sucre de roche.' },
  { id: 'wxf', nom: 'Le mélange cinq épices', zh: '五香粉', py: 'wǔ xiāng fěn', il: { cannelier: 1, fenouil: 1 }, marche: ['de l’anis étoilé', 'des clous de girofle', 'du poivre du Sichuan'], txt: 'À parts presque égales : écorce de cannelier, graines de fenouil, anis étoilé, clous de girofle et poivre du Sichuan. Griller à sec, refroidir, moudre finement. Pour les viandes laquées et les marinades.' },
  { id: 'syc', nom: 'Thé de feuilles de mûrier', zh: '桑叶茶', py: 'sāng yè chá', il: { murier: 1 }, marche: [], txt: 'Les feuilles cueillies après les premières gelées, séchées et émiettées. Une cuillère, de l’eau bouillante, cinq minutes.' },
  { id: 'qt', nom: 'Qīng tuán, boules vertes à l’armoise', zh: '艾草青团', py: 'ài cǎo qīng tuán', il: { armoise: 1 }, marche: ['300 g de farine de riz gluant', 'de la pâte de haricots rouges'], txt: 'La spécialité de la fête de Qingming, au printemps. Blanchir les jeunes feuilles d’armoise, les mixer avec un peu d’eau. Pétrir avec la farine de riz gluant jusqu’à une pâte verte, faire des boules garnies de pâte de haricots rouges, cuire quinze minutes à la vapeur.' }]
const MISSIONS = [
  { id: 'm1', nom: 'Trois premières plantes', but: 'Plante trois plantes de ton choix.', ok: J => Object.keys(J.P).length >= 3,
    lecon: 'Chaque emplacement de la serre a sa lumière, plein soleil contre la vitre du fond, mi-ombre le long du mur, ombre sous la voile, et le bassin. Avant de planter, lis l’étiquette. Une plante à la mauvaise lumière vit mal, même bien arrosée.' },
  { id: 'm2', nom: 'Le yin et le yang de la serre', but: 'Mets le ginseng à l’ombre et le goji en plein soleil.', ok: J => vit(J, 'ginseng', 'ombre') && vit(J, 'goji', 'soleil'),
    lecon: 'Dans la pensée chinoise, l’ombre est yin et le soleil est yang. Le ginseng vient des sous-bois, il est fait pour l’ombre. Le goji pousse dans les régions sèches et ensoleillées du nord-ouest de la Chine.' },
  { id: 'm3', nom: 'Toucher la terre avant d’arroser', but: 'Arrose cinq fois une plante dont la terre est vraiment sèche.', ok: J => (J.c.bonArros || 0) >= 5,
    lecon: 'On arrose quand la terre est sèche sur deux ou trois centimètres, pas avant. Trop d’eau fait pourrir les racines, c’est la première cause de mort des plantes en pot. Le goji, le jujubier et l’armoise boivent peu, la menthe boit beaucoup.' },
  { id: 'm4', nom: 'Les quatre natures', but: 'Retrouve la nature de quatre plantes.', quiz: 'nature',
    lecon: 'La médecine chinoise classe chaque plante selon sa nature, froide, fraîche, neutre, tiède ou chaude. On l’appelle les quatre natures (四气, sì qì), la nature neutre est entre les deux. Une plante fraîche s’utilise quand il y a trop de chaleur, une plante tiède quand il y a du froid.' },
  { id: 'm5', nom: 'Les cinq saveurs', but: 'Retrouve la saveur principale de quatre plantes.', quiz: 'saveur',
    lecon: 'Les cinq saveurs (五味, wǔ wèi) sont l’acide, l’amer, le doux, le piquant et le salé. Chacune est associée à une action et à un organe. Le doux nourrit et harmonise, le piquant fait circuler, l’amer assèche et fait descendre.' },
  { id: 'm6', nom: 'Pincer et tailler', but: 'Taille la menthe et pince le chrysanthème.', ok: J => J.c.taille_menthe && J.c.taille_chrysantheme,
    lecon: 'Tailler la pointe d’une tige force la plante à faire des pousses sur les côtés. La plante devient plus touffue, et le chrysanthème fait plus de fleurs.' },
  { id: 'm7', nom: 'Une tisane du jardin', but: 'Récolte du chrysanthème et du goji, puis fais la tisane à la table.', ok: J => J.c.tisane_jhgq,
    lecon: 'Une plante est récoltée au bon moment pour la partie qu’on veut. Les fleurs juste ouvertes, les baies bien rouges, les feuilles avant la floraison, les racines après plusieurs années.' },
  { id: 'm8', nom: 'Une bouture de menthe', but: 'Fais une bouture de menthe et plante-la.', ok: J => (J.c.bouture || 0) >= 1,
    lecon: 'On coupe une tige de dix centimètres sous un nœud, on enlève les feuilles du bas et on la met dans l’eau ou la terre humide. Les racines sortent en une ou deux semaines. Une seule menthe peut en faire beaucoup d’autres.' },
  { id: 'm9', nom: 'L’armoise à moxa', but: 'Récolte de l’armoise et fais-la sécher au séchoir.', ok: J => (J.panier.armoiseSeche || 0) >= 1,
    lecon: 'Les feuilles sèchent à l’ombre, dans un endroit aéré, puis on les broie et on les tamise. Plus elles ont vieilli, plus le moxa est fin. La moxibustion se fait avec un praticien, on ne l’improvise pas.' },
  { id: 'm10', nom: 'Le thé de l’hiver', but: 'Récolte du gingembre et des jujubes, puis fais le thé à la table.', ok: J => J.c.tisane_jzc,
    lecon: 'Le gingembre et le jujube vont souvent ensemble, l’un est piquant et réchauffe, l’autre est doux et nourrit. C’est l’exemple d’une association, deux plantes qui s’équilibrent.' },
  { id: 'm11', nom: 'La patience du ginseng', but: 'Amène un ginseng jusqu’à maturité, en bonne santé.', ok: J => Object.values(J.P).some(p => p.plante === 'ginseng' && stadeDe(p) >= 4),
    lecon: 'Le ginseng sauvage est devenu très rare à force d’être cueilli. Celui qu’on vend est presque toujours cultivé, sous des toiles d’ombrage, pendant des années.' }]
const vit = (J, pl, l) => Object.entries(J.P).some(([s, p]) => p.plante === pl && SPOTS.find(x => x.id === s).lum === l)
const stadeDe = p => Math.min(4, Math.floor((p.crois || 0) / PLANTES[p.plante].stade))
const STADES = ['graine', 'pousse', 'jeune plante', 'adulte', 'prête à récolter']

// ---------- l'état, partagé ----------
let J = { P: {}, panier: {}, M: {}, c: {}, at: 0 }
const ls = { get: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch (e) { } } }
try { const v = JSON.parse(ls.get('nj-jeu-jardin') || 'null'); if (v) J = v } catch (e) { }
function avancer() { const now = Date.now()
  for (const [s, p] of Object.entries(J.P)) { const P = PLANTES[p.plante], sp = SPOTS.find(x => x.id === s); let h = Math.min(24 * 20, (now - (p.maj || now)) / 36e5); p.maj = now
    const bonne = P.lum.includes(sp.lum)
    while (h > 0) { const d = Math.min(1, h); h -= d
      if (P.eau) p.eau = Math.max(0, (p.eau ?? 1) - P.eau * d); else p.eau = Math.max(0, (p.eau ?? 1) - .01 * d)
      let ds = .012 * d; if (p.eau < .12) ds = -.025 * d; else if (p.eau > 1.05) ds = -.012 * d; if (!bonne) ds = Math.min(ds, 0) - .006 * d
      p.sante = Math.max(0, Math.min(1, (p.sante ?? 1) + ds)); if (p.sante > .5) p.crois = (p.crois || 0) + d / 24 } }
}
async function sauver() { J.at = Date.now(); ls.set('nj-jeu-jardin', JSON.stringify(J)); const db = await ctx.base(); if (db) db.collection('reglages').doc('jeu-jardin').set(JSON.parse(JSON.stringify(J))).catch(() => { }); verifMissions() }
;(async () => { const db = await ctx.basePrete(); if (!db) return; db.collection('reglages').onSnapshot(s => { const d = s.docs.find(x => x.id === 'jeu-jardin'); if (!d) return; const v = d.data(); if (v && v.at > (J.at || 0)) { J = { P: {}, panier: {}, M: {}, c: {}, ...v }; ls.set('nj-jeu-jardin', JSON.stringify(J)); redessiner && redessiner() } }, () => { }) })()
function verifMissions() { const m = MISSIONS.find(x => !J.M[x.id]); if (!m || m.quiz) return; if (m.ok(J)) { J.M[m.id] = Date.now(); ls.set('nj-jeu-jardin', JSON.stringify(J)); setTimeout(() => { ctx.banniere('庭 · MISSION RÉUSSIE', m.nom, 'quete'); ctx.gagner && ctx.gagner(15); setTimeout(() => ctx.dire([m.lecon]), 1800) }, 500); sauver() } }

// ---------- les plantes en 3D ----------
const FEU = {}
function texFeuille(forme, c) { const k = forme + c; if (FEU[k]) return FEU[k]
  const t = tex(128, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = c; g.beginPath()
    if (forme === 'decoupee') { for (let i = 0; i <= 10; i++) { const y = h - i * h / 10, r = Math.sin(i / 10 * Math.PI) * w * .45 * (i % 2 ? .55 : 1); g.lineTo(w / 2 + r, y) } for (let i = 10; i >= 0; i--) { const y = h - i * h / 10, r = Math.sin(i / 10 * Math.PI) * w * .45 * (i % 2 ? .55 : 1); g.lineTo(w / 2 - r, y) } }
    else { const lw = forme === 'lance' ? .22 : forme === 'ronde' ? .48 : .38; g.moveTo(w / 2, h); g.bezierCurveTo(w / 2 + w * lw * 1.3, h * .7, w / 2 + w * lw, h * .2, w / 2, 0); g.bezierCurveTo(w / 2 - w * lw, h * .2, w / 2 - w * lw * 1.3, h * .7, w / 2, h) }
    g.fill(); g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 2; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 8); g.stroke()
    if (forme === 'dentee') { g.globalCompositeOperation = 'destination-out'; for (let i = 0; i < 14; i++) { const y = 30 + i * 15; g.beginPath(); g.arc(i % 2 ? w * .9 : w * .1, y, 7, 0, 7); g.fill() } g.globalCompositeOperation = 'source-over' } })
  return FEU[k] = new T.MeshStandardMaterial({ map: t, alphaTest: .5, side: T.DoubleSide, roughness: .65 }) }
const feuille = (p, forme, c, l, x, y, z, ry, rx) => { l *= 1.5; const m = new T.Mesh(new T.PlaneGeometry(l * .5, l), texFeuille(forme, c)); m.geometry.translate(0, l / 2, 0); m.position.set(x, y, z); m.rotation.set(rx, ry, 0, 'YXZ'); p.add(m); return m }
const tige = (p, h, x, y, z, rz = 0, rx = 0, c = '#5a7a3a', r = .008) => { const m = cyl(p, r, r * 1.3, h, std(c), 0, 0, 0, 6); m.geometry.translate(0, h / 2, 0); m.position.set(x, y, z); m.rotation.set(rx, 0, rz); return m }
function rnd(s) { let a = s * 9301 + 49297; return () => (a = (a * 9301 + 49297) % 233280) / 233280 }
function modelePlante(id, st, sante, seed) {
  const P = PLANTES[id], g = new T.Group(), R = rnd(seed), k = .35 + st * .17, fane = sante < .4, coul = fane ? '#9a9a4a' : P.feuille, pli = fane ? .9 : .35
  if (st === 0) { sph(g, .12, std('#4a3426', { roughness: 1 }), 0, 0, 0).scale.y = .4; feuille(g, 'ovale', coul, .08, .02, .03, 0, 0, .6); feuille(g, 'ovale', coul, .08, -.02, .03, 0, Math.PI, .6); return g }
  const F = P.forme
  if (F === 'buisson' || F === 'decoupee') { const n = 5 + st * 3, fo = F === 'decoupee' ? 'decoupee' : id === 'menthe' ? 'dentee' : 'ovale'
    for (let i = 0; i < n; i++) { const a = i / n * 6.28 + R(), hh = k * (.5 + R() * .6), rz = Math.cos(a) * .35, rx = Math.sin(a) * .35; const t = tige(g, hh, 0, 0, 0, rz, rx); for (let j = 1; j <= 4; j++) { const y = hh * j / 4.5; for (const s of [-1, 1]) feuille(t, fo, coul, .09 * (1 + st * .12) * (F === 'decoupee' ? 1.3 : 1), 0, y, 0, a + s * 1.57 + j, pli) }
      if (st >= 3 && P.fleur && (id !== 'menthe' || st >= 4)) { if (id === 'chrysantheme') { const f = grp(t, 0, hh, 0); for (let q = 0; q < 12; q++) { const pe = feuille(f, 'lance', P.fleur, .05, 0, 0, 0, q / 12 * 6.28, 1.4) } sph(f, .015, std('#c88a1a'), 0, .005, 0) } else for (let q = 0; q < 5; q++) sph(t, .012, std(P.fleur), 0, hh + q * .014, 0) } } }
  else if (F === 'roseau') { const n = 3 + st * 2; for (let i = 0; i < n; i++) { const a = R() * 6.28, r = R() * .12, hh = k * (1.2 + R() * .5); const t = tige(g, hh, Math.cos(a) * r, 0, Math.sin(a) * r, (R() - .5) * .2, (R() - .5) * .2, '#6a8a3a', .01); for (let j = 1; j <= 6; j++) feuille(t, 'lance', coul, .2 * k + .06, 0, hh * j / 7, 0, j * 3.1 + a, 1.0 + pli * .3) } if (st >= 4) { const rh = sph(g, .07, std('#d8b878', { roughness: .8 }), .1, .03, 0); rh.scale.set(1.6, .6, .8) } }
  else if (F === 'arbuste' || F === 'pennee') { const n = 4 + st * 2; for (let i = 0; i < n; i++) { const a = i / n * 6.28 + R() * .4, hh = k * (.8 + R() * .5); const t = tige(g, hh, 0, 0, 0, Math.cos(a) * .7, Math.sin(a) * .7, F === 'arbuste' ? '#8a7a5a' : '#5a7a3a', .007)
      for (let j = 1; j <= 7; j++) for (const s of [-1, 1]) feuille(t, F === 'arbuste' ? 'lance' : 'ovale', coul, F === 'arbuste' ? .07 : .05, 0, hh * j / 8, 0, a + s * 1.57, pli)
      if (st >= 4 && P.fruit) for (let j = 2; j <= 6; j += 2) sph(t, .018, std(P.fruit, { roughness: .35 }), .03, hh * j / 8, 0)
      if (st >= 3 && P.fleur) for (let q = 0; q < 4; q++) sph(t, .012, std(P.fleur), 0, hh + q * .015, 0) } }
  else if (F === 'arbre') { const hh = .4 + st * .3, tr = cyl(g, .025 + st * .01, .04 + st * .012, hh, std('#5a4030', { roughness: .9 }), 0, hh / 2, 0, 8); for (let i = 0; i < 6 + st * 5; i++) { const a = R() * 6.28, y = hh * (.55 + R() * .55), r = .1 + R() * .15 * st; const b = grp(g, Math.cos(a) * r, y, Math.sin(a) * r); for (let j = 0; j < 4; j++) feuille(b, 'ovale', coul, .07, 0, 0, 0, R() * 6.28, .4 + R() * .8); if (st >= 4 && R() < .5) sph(b, .025, std(P.fruit, { roughness: .4 }), 0, -.02, 0).scale.y = 1.3 } }
  else if (F === 'lotus') { for (let i = 0; i < 2 + st * 2; i++) { const a = R() * 6.28, r = .15 + R() * .45, f = put(g, new T.CircleGeometry(.12 + st * .04, 24), std(coul, { side: T.DoubleSide, roughness: .5 }), Math.cos(a) * r, .02, Math.sin(a) * r); f.rotation.x = -Math.PI / 2 }
    if (st >= 3) { const t = tige(g, .55, .05, 0, 0, .05, 0, '#5a8a4a', .01), f = grp(t, 0, .55, 0); for (let q = 0; q < 10; q++) { const pe = feuille(f, 'ovale', P.fleur, .12, 0, 0, 0, q / 10 * 6.28 + (q % 2) * .3, q % 2 ? .7 : .35) } if (st >= 4) cyl(f, .04, .03, .04, std('#a8b86a'), 0, .02, 0, 12) } }
  else if (F === 'ginseng') { const hh = .1 + st * .07, t = tige(g, hh, 0, 0, 0, 0, 0, '#5a7a3a', .007); const nb = Math.min(5, 1 + st); for (let i = 0; i < nb; i++) { const a = i / nb * 6.28, b = grp(t, 0, hh, 0); b.rotation.y = a; const pe = tige(b, .08 + st * .015, 0, 0, 0, 0, 1.2, '#5a7a3a', .004); for (let q = 0; q < 5; q++) feuille(pe, 'ovale', coul, .05 + st * .012, 0, .08 + st * .015, 0, (q - 2) * .5, 1.3 + pli * .3) } if (st >= 4) for (let q = 0; q < 8; q++) sph(t, .012, std(P.fruit, { roughness: .3 }), Math.cos(q) * .02, hh + .04 + (q % 3) * .015, Math.sin(q) * .02) }
  g.scale.setScalar(F === 'lotus' ? 1 : 1.45); return g }

// ---------- la serre ----------
let redessiner = null
function serre(c, O) {
  const MES = SPOTS.filter(s => (s.serre || 'jardin') === O.id); let eau = null, sechF = null
  const g = scene(true)
  if (O.id !== 'jardin') O.decor(g); else {
  box(g, 10, .2, 8, std('#8a6a4a', { map: rep(bois('#9a7650', '#7a5a3c', 12), 4, 3), roughness: .8 }), 0, -.1, .2)
  // la serre : une armature fine et des vitres
  const verre = new T.MeshPhysicalMaterial({ color: '#e8f4f0', transparent: true, opacity: .12, roughness: .05, metalness: 0, depthWrite: false, side: T.DoubleSide })
  for (const [x, z, w, d] of [[0, -3.8, 10, .02], [-5, .2, .02, 8], [5, .2, .02, 8]]) box(g, w, 3.2, d, verre, x, 1.6, z)
  const fer = std('#2a2a2a', { metalness: .6, roughness: .4 }); for (let x = -5; x <= 5; x += 1.25) { box(g, .05, 3.2, .05, fer, x, 1.6, -3.8) } for (let z = -3.8; z <= 4.2; z += 1.6) { box(g, .05, 3.2, .05, fer, -5, 1.6, z); box(g, .05, 3.2, .05, fer, 5, 1.6, z) }
  for (let x = -5; x <= 5; x += 1.25) { const a = box(g, .04, .04, 8.2, fer, x, 3.25, .2) }
  // le bac au soleil, contre la vitre du fond
  box(g, 8.6, .5, 1.1, std('#7a5236', { map: rep(bois('#8a6040', '#6b4226', 8), 4, 1) }), -.9, .25, -2.6); box(g, 8.4, .04, .95, std('#3a2a1e', { roughness: 1 }), -.9, .5, -2.6)
  // le bac de mi-ombre, le long du mur plein à gauche
  box(g, .2, 2.6, 4.4, std('#d8cfc0'), -4.85, 1.3, 1.4); for (let i = 0; i < 6; i++) box(g, .02, 2.2, .02, std('#7a5a3a'), -4.7, 1.3, -.4 + i * .7)
  // la voile d'ombrage, à droite
  const voile = put(g, new T.PlaneGeometry(2.6, 3.4), std('#2a3a2a', { side: T.DoubleSide, transparent: true, opacity: .85 }), 3.6, 2.2, 1.3); voile.rotation.x = -Math.PI / 2 + .12; for (const [x, z] of [[2.4, -.3], [4.8, -.3], [2.4, 2.9], [4.8, 2.9]]) box(g, .05, 2.2, .05, fer, x, 1.1, z)
  box(g, 2.2, .3, 3, std('#4a3a2a', { roughness: 1 }), 3.6, .15, 1.3)
  // le bassin du lotus
  cyl(g, 1.0, 1.05, .35, std('#8a8478', { roughness: .9 }), .2, .17, .9, 32); eau = cyl(g, .94, .94, .02, new T.MeshPhysicalMaterial({ color: '#2a4a48', roughness: .05, transmission: .2, metalness: .1 }), .2, .32, .9, 32)
  // la table des tisanes, le séchoir, le carnet du jardin
  box(g, 1.4, .05, .8, std('#c8b89a'), 1.6, .74, 3.2); for (const [x, z] of [[1, 2.9], [2.2, 2.9], [1, 3.5], [2.2, 3.5]]) box(g, .05, .74, .05, std('#5a4030'), x, .37, z)
  const theiere = sph(g, .1, std('#7a2a1e', { roughness: .4 }), 1.4, .86, 3.2); theiere.scale.y = .8; for (const x of [1.75, 1.95]) cyl(g, .035, .03, .06, std('#f2efe8'), x, .8, 3.15, 12)
  const sech = grp(g, -.8, 0, 3.6); for (let i = 0; i < 4; i++) box(sech, 1, .02, .5, std('#d8c8a0', { roughness: 1 }), 0, .4 + i * .35, 0); for (const [x, z] of [[-.48, -.23], [.48, -.23], [-.48, .23], [.48, .23]]) box(sech, .03, 1.5, .03, std('#5a4030'), x, .75, z)
  sechF = grp(sech, 0, 0, 0)
  box(g, .5, 1.0, .4, std('#5a4030'), -3.2, .5, 3.6); const ca = box(g, .5, .04, .36, std('#2a5a3a'), -3.2, 1.02, 3.6); ca.rotation.x = -.3
  for (let i = 0; i < 14; i++) { const fil = put(g, new T.SphereGeometry(.03, 8, 6), new T.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false }), -4.6 + i * .7, 3.0 - Math.sin(i / 13 * Math.PI) * .3, 4.1) }
  lum(g, '#fff4e0', 2.2, 14, 0, 3, 0); lum(g, '#ffd9a8', 1.2, 6, 1.6, 2, 3.2)
  ville(g, 0, -40, 0, 140, 30); ville(g, -40, 0, Math.PI / 2, 140, 30); ville(g, 40, 0, -Math.PI / 2, 140, 30)
  }
  // étiquettes d'emplacement et plantes
  const pots = {}, rendus = {}
  for (const s of MES) { if (!s.serre && (s.lum === 'mi-ombre' || s.lum === 'ombre')) { cyl(g, .3, .24, .42, std(s.lum === 'ombre' ? '#6a5a4a' : '#c8643a', { roughness: .85 }), s.x, .21, s.z, 20); cyl(g, .28, .28, .02, std('#3a2a1e', { roughness: 1 }), s.x, .42, s.z, 20) }
    const ti = tex(128, 48, (x, w, h) => { x.fillStyle = '#f4f1ea'; x.fillRect(0, 0, w, h); x.fillStyle = '#333'; x.font = 'bold 18px sans-serif'; x.textAlign = 'center'; x.fillText(LUMN[s.lum].toUpperCase(), w / 2, 30) }); const pl = plane(g, .3, .11, ti, s.x + .3, .15, s.z + .32, 0, true); pl.rotation.x = -.6
    pots[s.id] = grp(g, s.x, s.serre ? (s.id[0] === 'c' ? .46 : s.id[0] === 'g' ? .5 : .4) : s.lum === 'soleil' ? .5 : s.lum === 'bassin' ? .345 : .42, s.z) }
  function dessiner() { avancer(); for (const s of MES) { const p = J.P[s.id], o = pots[s.id]; const sig = p ? p.plante + stadeDe(p) + (p.sante < .4 ? 'f' : '') : ''; if (rendus[s.id] === sig) continue; rendus[s.id] = sig; o.clear(); if (p) o.add(modelePlante(p.plante, stadeDe(p), p.sante ?? 1, s.id.charCodeAt(1) * 7 + (p.at || 0) % 97)) }
    if (sechF) { sechF.clear(); const n = Math.min(8, (J.panier.armoise || 0) + (J.panier.armoiseSeche || 0)); for (let i = 0; i < n; i++) feuille(sechF, 'decoupee', i < (J.panier.armoiseSeche || 0) ? '#a8a888' : '#6a8a6a', .14, -.35 + (i % 4) * .22, .42 + Math.floor(i / 4) * .35, (i % 2) * .1, 0, -1.5) } }
  redessiner = () => { for (const k in rendus) delete rendus[k]; dessiner() }
  dessiner()

  // ---------- les panneaux ----------
  const P = ctx.panneau
  const barreJ = (v, max = 1, col = '#4aa0e8') => `<div class="lv-prog"><i style="width:${Math.max(0, Math.min(100, v / max * 100))}%;background:${col}"></i></div>`
  function etiquette(id) { const p = PLANTES[id]; return `<div class="papier"><small>${p.zh} · ${p.py}</small><p><b>${p.fr}</b>, on utilise ${p.partie}.</p><small>Lumière : ${p.lum.map(l => LUMN[l]).join(' ou ')}. ${p.eau >= .04 ? 'Boit beaucoup.' : p.eau >= .02 ? 'Boit moyennement.' : p.eau ? 'Boit peu.' : 'Vit dans l’eau.'}</small></div><div class="lv-sec"><b>LE SOIN</b><small style="color:#ddd">${p.soin}</small></div><div class="lv-sec"><b>EN MÉDECINE CHINOISE</b><small style="color:#ddd">${p.mtc}</small></div>` }
  function fiche(s) { avancer(); const p = J.P[s.id]
    if (!p) return P('庭 · ' + LUMN[s.lum].toUpperCase(), [], (k, C) => { const l = Object.entries(PLANTES).filter(([id]) => s.lum !== 'bassin' ? id !== 'lotus' : id === 'lotus')
      C.innerHTML = `<p class="aide">Un emplacement libre, en ${LUMN[s.lum]}. Choisis ce que tu veux planter, l’étiquette dit si la lumière lui convient.</p><div class="sons">${l.map(([id, x]) => `<button type="button" data-p="${id}"><b>${x.zh} · ${x.fr}</b><small>${x.lum.includes(s.lum) ? '✓ la lumière lui convient' : '✗ elle préfère ' + x.lum.map(l2 => LUMN[l2]).join(' ou ')}</small></button>`).join('')}${(J.panier.bouture || 0) > 0 && s.lum !== 'bassin' ? '<button type="button" data-p="bouture"><b>薄荷 · Ta bouture de menthe</b><small>elle a des racines</small></button>' : ''}</div>`
      C.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const id = b.dataset.p === 'bouture' ? 'menthe' : b.dataset.p; if (b.dataset.p === 'bouture') { J.panier.bouture--; J.c.bouture = (J.c.bouture || 0) + 1 } J.P[s.id] = { plante: id, at: Date.now(), maj: Date.now(), eau: .8, sante: 1, crois: b.dataset.p === 'bouture' ? 1 : 0, by: ctx.WHO }; ctx.sfx.clic(); sauver(); dessiner(); ctx.fermerPanneau(); ctx.dire([`Tu as planté ${PLANTES[id].fr.toLowerCase()} en ${LUMN[s.lum]}.` + (PLANTES[id].lum.includes(s.lum) ? '' : ' Elle ne va pas aimer cette lumière.')]) }) })
    const X = PLANTES[p.plante], st = stadeDe(p), terre = p.eau < .12 ? 'sèche, elle a soif' : p.eau < .45 ? 'sèche en surface, tu peux arroser' : p.eau <= 1.05 ? 'encore humide, pas besoin d’arroser' : 'détrempée, trop d’eau'
    P('庭 · ' + X.zh + ' · ' + X.fr.toUpperCase(), [['soin', 'SOIGNER'], ['eti', 'L’ÉTIQUETTE']], (k, C) => { if (k === 'eti') { C.innerHTML = etiquette(p.plante); return }
      const bon = X.lum.includes(s.lum)
      C.innerHTML = `<div class="lv-sec"><b>${STADES[st].toUpperCase()}</b>${barreJ((p.crois || 0), X.stade * 4, '#6ac06a')}<small>Santé</small>${barreJ(p.sante ?? 1, 1, p.sante < .4 ? '#e8283a' : p.sante < .7 ? '#e8b923' : '#6ac06a')}${p.sante < .4 ? '<small style="color:#ffb0a0">Elle fane. ' + (!bon ? 'La lumière ne lui va pas.' : p.eau < .12 ? 'Elle a soif.' : p.eau > 1.05 ? 'Trop d’eau, ses racines étouffent.' : '') + '</small>' : ''}${!bon ? '<small style="color:#ffcf7a">Elle préfère ' + X.lum.map(l => LUMN[l]).join(' ou ') + '.</small>' : ''}</div>
        <div class="lv-sec"><b>LA TERRE</b><small id="jT">${X.eau ? 'Touche-la pour savoir.' : 'Le niveau de l’eau du bassin.'}</small>${X.eau ? '' : barreJ(p.eau, 1)}</div>
        ${X.eau ? '<button type="button" class="gros sec" data-a="toucher">TOUCHER LA TERRE</button>' : ''}<button type="button" class="gros" data-a="arroser">${X.eau ? 'ARROSER' : 'REMPLIR LE BASSIN'}</button>
        ${(p.plante === 'menthe' || p.plante === 'chrysantheme' || p.plante === 'goji' || p.plante === 'jujubier') && st >= 2 ? `<button type="button" class="gros sec" data-a="tailler">${p.plante === 'chrysantheme' ? 'PINCER LES TIGES' : 'TAILLER'}</button>` : ''}
        ${p.plante === 'menthe' && st >= 3 ? '<button type="button" class="gros sec" data-a="bouture">FAIRE UNE BOUTURE</button>' : ''}
        ${st >= 4 ? `<button type="button" class="gros" data-a="recolter">RÉCOLTER ${X.partie.toUpperCase()}</button>` : `<small class="aide">Récolte au stade « prête à récolter ».</small>`}
        <button type="button" class="gros sec" data-a="arracher">L’ARRACHER</button>`
      let arme = 0
      C.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { ctx.sfx.clic(); const a = b.dataset.a
        if (a === 'toucher') { C.querySelector('#jT').textContent = 'La terre est ' + terre + '.'; p.touche = Date.now(); return }
        if (a === 'arroser') { if (X.eau && p.eau >= .45) { p.eau += .35; C.querySelector('#jT').textContent = 'La terre était encore humide. Trop d’eau fait pourrir les racines.'; sauver(); return } if (X.eau && p.eau < .45 && p.touche && Date.now() - p.touche < 6e4) J.c.bonArros = (J.c.bonArros || 0) + 1; p.eau = X.eau ? Math.min(1, p.eau + .75) : 1; ctx.action && ctx.action('arroser'); sauver(); dessiner(); return fiche(s) }
        if (a === 'tailler') { J.c['taille_' + p.plante] = Date.now(); p.crois = Math.max(0, (p.crois || 0) - X.stade * .3); if (p.plante === 'menthe') J.panier.menthe = (J.panier.menthe || 0) + 1; sauver(); dessiner(); ctx.fermerPanneau(); return ctx.dire([p.plante === 'chrysantheme' ? 'Tu pinces la pointe de chaque tige. Elle va se ramifier.' : p.plante === 'menthe' ? 'Tu coupes les tiges au-dessus d’une paire de feuilles. Tu gardes les feuilles pour une tisane.' : 'Tu tailles les branches trop longues.']) }
        if (a === 'bouture') { J.panier.bouture = (J.panier.bouture || 0) + 1; sauver(); ctx.fermerPanneau(); return ctx.dire(['Tu coupes une tige sous un nœud et tu enlèves les feuilles du bas. Elle a fait des racines dans un verre d’eau. Plante-la dans un emplacement libre.']) }
        if (a === 'recolter') { J.panier[p.plante] = (J.panier[p.plante] || 0) + 1; J.c['rec_' + p.plante] = (J.c['rec_' + p.plante] || 0) + 1; const racine = ['reglisse', 'ginseng', 'gingembre', 'angelique', 'astragale', 'pivoine', 'daikon', 'lys', 'ail'].includes(p.plante); if (racine) delete J.P[s.id]; else p.crois = X.stade * 2.5; sauver(); dessiner(); ctx.fermerPanneau(); ctx.gagner && ctx.gagner(5); return ctx.dire([`Tu récoltes ${X.partie}.` + (racine ? ' Pour une racine, on arrache la plante, l’emplacement est libre.' : ' Elle va continuer de pousser.')]) }
        if (a === 'arracher') { if (Date.now() - arme > 4000) { arme = Date.now(); b.textContent = 'APPUIE ENCORE POUR CONFIRMER'; return } delete J.P[s.id]; sauver(); dessiner(); ctx.fermerPanneau() } }) }) }
  function table(onglet) { const { va } = P('茶 · LES RECETTES', [['vraies', 'VRAIES RECETTES'], ['nous', 'NOS RECETTES'], ['creer', 'CRÉER']], (k, C) => { const pa = J.panier, panierTxt = `<p class="aide">Dans le panier : ${Object.entries(pa).filter(([id, n]) => n > 0 && PLANTES[id]).map(([id, n]) => PLANTES[id].fr.toLowerCase() + ' ×' + n).join(', ') || 'rien encore, récolte au jardin'}. Ce qui vient du marché est toujours là.</p>`
      const fiche = (r, nous) => { const ok = Object.entries(r.il || {}).every(([id, n]) => (pa[id] || 0) >= n); return `<div class="lv-sec"><b>${esc(r.zh || '')}${r.zh ? ' · ' : ''}${esc(r.nom.toUpperCase())}</b>${r.py ? `<small>${esc(r.py)}</small>` : ''}${nous ? `<small>Par ${r.by === 'lina' ? 'Lina' : 'Evan'}${r.base ? ', d’après ' + esc((RECETTES.find(x => x.id === r.base) || {}).nom || '') : ''}</small>` : ''}<small>Du jardin : ${Object.keys(r.il || {}).map(id => PLANTES[id] ? PLANTES[id].fr.toLowerCase() : id).join(', ') || 'rien'}${r.marche && r.marche.length ? ' · Du marché : ' + r.marche.map(esc).join(', ') : ''}</small><small style="color:#ddd;white-space:pre-wrap">${esc(r.txt)}</small>${r.note ? `<div class="papier"><p>${esc(r.note)}</p></div>` : ''}${ok ? `<button type="button" class="gros" data-f="${r.id}">LA FAIRE</button>` : ''}${J.c['tisane_' + r.id] ? '<small>✓ déjà faite</small>' : ''}${!nous ? `<button type="button" class="gros sec" data-b="${r.id}">EN FAIRE NOTRE VERSION</button>` : ''}</div>` }
      const brancher = l => { C.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { const r = l.find(x => x.id === b.dataset.f); for (const [id, n] of Object.entries(r.il || {})) J.panier[id] -= n; J.c['tisane_' + r.id] = Date.now(); sauver(); ctx.sfx.clic(); ctx.fermerPanneau(); ctx.banniere('茶 · ' + (r.zh || 'NOTRE RECETTE'), r.nom, 'objet'); ctx.gagner && ctx.gagner(5) }); C.querySelectorAll('[data-b]').forEach(b => b.onclick = () => creer(C, RECETTES.find(x => x.id === b.dataset.b))) }
      if (k === 'vraies') { C.innerHTML = panierTxt + RECETTES.map(r => fiche(r)).join('') + '<p class="aide">Pour apprendre et cuisiner seulement, ça ne remplace pas l’avis d’un médecin.</p>'; return brancher(RECETTES) }
      if (k === 'nous') { C.innerHTML = '<p class="aide">…</p>'; ctx.donnees('jardin_recettes').then(a => { const l = (a || []).filter(r => r && r.nom && !r.removed).sort((x, y) => y.at - x.at); C.innerHTML = panierTxt + (l.length ? l.map(r => fiche(r, true)).join('') : '<p class="aide">Pas encore de recette à nous. Pars d’une vraie recette et change ce que tu veux.</p>'); brancher(l) }); return }
      creer(C, null) }); if (onglet) va(onglet) }
  function creer(C, base) { const il = { ...(base ? base.il : {}) }
    C.innerHTML = `<p class="aide">${base ? 'D’après ' + esc(base.nom) + '. Change ce que tu veux.' : 'Choisis d’abord la vraie recette dont tu pars.'}</p>${base ? '' : `<select class="lv-q" id="crB">${RECETTES.map(r => `<option value="${r.id}">${esc(r.nom)}</option>`).join('')}</select><button type="button" class="gros" id="crGo">PARTIR DE CELLE-LÀ</button>`}`
    if (!base) return C.querySelector('#crGo').onclick = () => creer(C, RECETTES.find(r => r.id === C.querySelector('#crB').value))
    C.innerHTML += `<div class="lv-sec"><b>SON NOM</b><input class="lv-q" id="crN" maxlength="80" value="${esc(base.nom)}, à notre façon"></div>
      <div class="lv-sec"><b>DU JARDIN</b><div class="choix">${Object.entries(PLANTES).map(([id, x]) => `<button type="button" class="mot ${il[id] ? 'bon' : ''}" data-i="${id}">${x.fr}</button>`).join('')}</div></div>
      <div class="lv-sec"><b>DU MARCHÉ</b><small>Un ingrédient par ligne</small><textarea id="crM" rows="3">${esc((base.marche || []).join('\n'))}</textarea></div>
      <div class="lv-sec"><b>COMMENT ON LA FAIT</b><textarea id="crT" rows="6">${esc(base.txt)}</textarea></div>
      <div class="lv-sec"><b>UN MOT</b><textarea id="crO" rows="2" maxlength="300" placeholder="Pourquoi on l’a changée, pour qui, quand la boire"></textarea></div><button type="button" class="gros" id="crOk">GARDER NOTRE RECETTE</button>`
    C.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { const id = b.dataset.i; if (il[id]) delete il[id]; else il[id] = 1; b.classList.toggle('bon', !!il[id]); ctx.sfx.clic() })
    C.querySelector('#crOk').onclick = async e => { e.target.disabled = true; const r = { nom: C.querySelector('#crN').value.trim() || base.nom, base: base.id, il, marche: C.querySelector('#crM').value.split('\n').map(x => x.trim()).filter(Boolean), txt: C.querySelector('#crT').value.trim(), note: C.querySelector('#crO').value.trim(), by: ctx.WHO, at: Date.now() }
      try { const { add } = await import('../lib.js?v=19'); await add('jardin_recettes', r) } catch (x) { e.target.disabled = false; return } ctx.banniere('茶 · NOTRE RECETTE', r.nom, 'objet'); table('nous') } }
  function sechoir() { const n = J.panier.armoise || 0; if (!n) return ctx.dire(['Le séchoir est vide. Récolte de l’armoise pour la faire sécher à l’ombre.']); J.panier.armoise = 0; J.panier.armoiseSeche = (J.panier.armoiseSeche || 0) + n; sauver(); dessiner(); ctx.dire(['Tu étales les feuilles d’armoise sur les claies, à l’ombre et au courant d’air. Elles vont sécher doucement.']) }
  function quiz(m, C) { const champ = m.quiz, ids = champ === 'nature' ? ['menthe', 'gingembre', 'chrysantheme', 'reglisse'] : ['armoise', 'goji', 'menthe', 'lotus'], opts = champ === 'nature' ? NAT : SAV, rep = {}
    C.innerHTML = `<div class="lv-sec"><b>${m.nom.toUpperCase()}</b><small style="color:#ddd">${m.lecon}</small></div>` + ids.map(id => `<div class="lv-sec"><b>${PLANTES[id].zh} · ${PLANTES[id].fr.toUpperCase()}</b><div class="choix">${opts.map(o => `<button type="button" class="mot" data-i="${id}" data-o="${o}">${o}</button>`).join('')}</div></div>`).join('') + '<p class="aide" id="jq"></p>'
    C.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { ctx.sfx.clic(); const id = b.dataset.i, juste = PLANTES[id][champ] === b.dataset.o; b.classList.add(juste ? 'bon' : 'faux'); if (juste) rep[id] = 1; else C.querySelector('#jq').textContent = 'Pas tout à fait. Regarde l’étiquette de la plante, elle le dit.'
      if (ids.every(i => rep[i])) { J.M[m.id] = Date.now(); sauver(); ctx.fermerPanneau(); ctx.banniere('庭 · MISSION RÉUSSIE', m.nom, 'quete'); ctx.gagner && ctx.gagner(15) } }) }
  function carnet() { avancer(); P('庭 · LE CARNET DU JARDIN', [['m', 'MISSIONS'], ['p', 'LES PLANTES'], ['l', 'LEÇONS']], (k, C) => {
    if (k === 'p') { C.innerHTML = `<div class="sons">${Object.entries(PLANTES).map(([id, x]) => `<button type="button" data-e="${id}"><b>${x.zh} · ${x.fr}</b><small>${x.py} · ${x.nature}, ${x.saveur} · ${x.lum.map(l => LUMN[l]).join(' ou ')}</small></button>`).join('')}</div>`; C.querySelectorAll('[data-e]').forEach(b => b.onclick = () => { C.innerHTML = etiquette(b.dataset.e) + '<button type="button" class="gros sec" data-r>← LES PLANTES</button>'; C.querySelector('[data-r]').onclick = () => carnet() }); return }
    if (k === 'l') { const l = MISSIONS.filter(m => J.M[m.id]); C.innerHTML = l.length ? l.map(m => `<div class="lv-sec"><b>${m.nom.toUpperCase()}</b><small style="color:#ddd">${m.lecon}</small></div>`).join('') : '<p class="aide">Les leçons apparaissent ici quand tu réussis une mission.</p>'; return }
    const cur = MISSIONS.find(m => !J.M[m.id])
    C.innerHTML = `<p class="aide">Une serre à nous deux. Les plantes vivent même quand on n’est pas là, elles ont soif et fanent si personne ne vient. Pour apprendre seulement, ça ne remplace pas l’avis d’un médecin ou d’un praticien.</p>` + MISSIONS.map(m => `<div class="lv-sec" style="${J.M[m.id] ? 'opacity:.6' : m === cur ? 'border-color:#6ac06a' : 'opacity:.35'}"><b>${J.M[m.id] ? '✓ ' : ''}${m.nom.toUpperCase()}</b><small>${m === cur || J.M[m.id] ? m.but : '…'}</small>${m === cur && m.quiz ? '<button type="button" class="gros" data-q>COMMENCER</button>' : ''}</div>`).join('')
    const q = C.querySelector('[data-q]'); if (q) q.onclick = () => quiz(cur, C) }) }

  const choses = MES.map(s => ({ x: s.x + (s.serre && s.id[0] === 'm' ? 1.0 : s.serre && s.id[0] === 'o' ? -1.0 : 0), z: s.z + (s.serre ? (s.id[0] === 'g' ? 1.6 : s.id[0] === 'c' ? 1.1 : 0) : (s.lum === 'soleil' ? .9 : 0) + (s.lum === 'bassin' ? 1.1 : 0)), r: s.lum === 'bassin' ? 1.3 : .8, get lab() { const p = J.P[s.id]; return p ? PLANTES[p.plante].fr.toUpperCase() : 'PLANTER ICI' }, act: () => fiche(s) }))
  O.choses(choses, { carnet, table, sechoir })
  let tm = 0
  return { barre: true, nom: O.nom, scene: g, sol: 'bois', ambiance: 'toit', zones: O.zones, obst: O.obst, cam: O.cam, spawns: O.spawns,
    choses, entrer() { avancer(); dessiner(); const soif = Object.values(J.P).filter(p => PLANTES[p.plante].eau && p.eau < .12).length; if (!Object.keys(J.P).length) setTimeout(() => ctx.dire(['Une serre sur le toit, à nous deux. Ouvre le carnet du jardin pour commencer.']), 900); else if (soif) setTimeout(() => ctx.banniere('庭 · LE JARDIN', soif + (soif > 1 ? ' plantes ont soif' : ' plante a soif'), 'ok'), 900) },
    update(dt, t) { tm += dt; if (tm > 20) { tm = 0; dessiner() } if (eau) eau.position.y = .32 + Math.sin(t) * .003; for (const s of MES) { const o = pots[s.id]; if (o.children[0]) o.children[0].rotation.z = Math.sin(t * .8 + s.x) * .015 } } }
}

// ---------- la petite serre du toit ----------
enregistrer('jardin', c => serre(c, { id: 'jardin', nom: ['庭', 'LE JARDIN', '#6ac06a', 'M'],
  zones: [[-4.7, 4.7, -1.9, 3.9]], obst: [[-.85, .05, 1.25, 1.95], [2.4, -.3, 4.8, 2.9], [.85, 2.75, 2.35, 3.65], [-1.35, 3.3, -.25, 3.9], [-3.5, 3.35, -2.9, 3.85], [-4.3, -.1, -3.5, .7], [-4.3, 1.6, -3.5, 2.4], [-2.6, 2.5, -1.8, 3.3]],
  cam: { off: [0, 4.0, 6.2], look: [0, .9, -1.2] }, spawns: { debut: { x: 3.4, z: 3.4, a: Math.PI }, toit: { x: 3.4, z: 3.4, a: Math.PI }, serre: { x: -4.2, z: -1.2, a: 0 } },
  choses: (ch, f) => { ch.push({ x: -3.2, z: 3.0, r: .9, bar: 1, lab: 'LE CARNET DU JARDIN', aide: 'missions, plantes, leçons', act: f.carnet }, { x: 1.6, z: 2.6, r: .9, bar: 2, lab: 'LES RECETTES', aide: 'de vraies recettes, et les nôtres', act: f.table }, { x: -.8, z: 3.0, r: .8, bar: 3, lab: 'LE SÉCHOIR', aide: 'faire sécher l’armoise', act: f.sechoir }, { x: -4.3, z: -1.6, r: .9, bar: 4, lab: 'LA GRANDE SERRE', aide: 'beaucoup plus de plantes', act: () => c.aller('serre', 'jardin', ['温室', 'LA GRANDE SERRE']) }, { x: 4.2, z: 3.7, r: .8, lab: 'LE TOIT', act: () => c.aller('toit', 'jardin', ['屋上', 'LE TOIT']) }) } }))

// ---------- la grande serre, à côté ----------
enregistrer('serre', c => serre(c, { id: 'serre', nom: ['温室', 'LA GRANDE SERRE', '#6ac06a', 'M'],
  zones: [[-7.6, 7.6, -3.6, 5.4]], obst: [[-6.2, -5.6, 6.2, -4.4], [-4.6, -.6, 4.6, .6], [-8, -4.4, -6.9, 4.6], [6.4, -4.4, 8, 4.6]],
  cam: { off: [0, 5.2, 7.6], look: [0, .8, -1.6] }, spawns: { debut: { x: 0, z: 4.6, a: Math.PI }, jardin: { x: 0, z: 4.6, a: Math.PI } },
  decor: g => { box(g, 16, .2, 12, std('#7a5a3c', { map: rep(bois('#8a6a48', '#6a4a30', 14), 5, 4), roughness: .85 }), 0, -.1, 0)
    const verre = new T.MeshPhysicalMaterial({ color: '#e8f4f0', transparent: true, opacity: .12, roughness: .05, depthWrite: false, side: T.DoubleSide }), fer = std('#2a2a2a', { metalness: .6, roughness: .4 })
    for (const [x, z, w, d] of [[0, -6, 16, .02], [-8, 0, .02, 12], [8, 0, .02, 12]]) box(g, w, 4.2, d, verre, x, 2.1, z)
    for (let x = -8; x <= 8; x += 1.6) { box(g, .05, 4.2, .05, fer, x, 2.1, -6); const a = put(g, new T.TorusGeometry(8, .03, 6, 40, Math.PI), fer, 0, 4.2, -6 + (x + 8) * .75); a.scale.y = .25 }
    box(g, 12.6, .5, 1.2, std('#7a5236'), 0, .25, -5); box(g, 12.4, .04, 1.05, std('#3a2a1e', { roughness: 1 }), 0, .5, -5)
    box(g, 9.4, .45, 1.4, std('#7a5236'), 0, .22, 0); box(g, 9.2, .04, 1.25, std('#3a2a1e', { roughness: 1 }), 0, .46, 0)
    box(g, 1.1, .4, 8.8, std('#6a4a30'), -7.4, .2, .1); box(g, 1.1, .4, 8.8, std('#4a3a2a'), 7.2, .2, .1)
    const voile = put(g, new T.PlaneGeometry(2.4, 9.4), std('#2a3a2a', { side: T.DoubleSide, transparent: true, opacity: .85 }), 7.0, 2.6, .1); voile.rotation.x = -Math.PI / 2
    for (let i = 0; i < 20; i++) put(g, new T.SphereGeometry(.03, 8, 6), new T.MeshBasicMaterial({ color: '#ffd9a0', toneMapped: false }), -7.5 + i * .8, 3.6 - Math.sin(i / 19 * Math.PI) * .4, 5.8)
    lum(g, '#fff4e0', 2.6, 18, 0, 3.6, -1); lum(g, '#fff0d8', 1.6, 12, 0, 3, 4); ville(g, 0, -40, 0, 140, 30) },
  choses: (ch, f) => { ch.push({ x: -2.0, z: 4.8, r: 1.0, bar: 1, lab: 'LE CARNET DU JARDIN', aide: 'missions, plantes, leçons', act: f.carnet }, { x: 2.0, z: 4.8, r: 1.0, bar: 2, lab: 'LES RECETTES', aide: 'de vraies recettes, et les nôtres', act: f.table }, { x: 0, z: 5.4, r: .9, lab: 'LE JARDIN', act: () => c.aller('jardin', 'serre', ['庭', 'LE JARDIN']) }) } }))
