// Le catalogue du magasin : tous les objets 3D libres de Poly Haven (CC0), rangés par rayons, avec un nom en français.
// Partagé entre la cuisine (le catalogue papier, l'atelier) et le magasin (magasin.html).

export const RAYONS = [
  ['assises', 'Assises', '椅子'],
  ['tables', 'Tables et bureaux', '机'],
  ['rangements', 'Rangements', '棚'],
  ['luminaires', 'Luminaires', '灯'],
  ['deco', 'Décoration', '飾'],
  ['plantes', 'Plantes', '植'],
  ['cuisine', 'Cuisine', '台'],
  ['musique', 'Musique et écrans', '音'],
  ['objets', 'Objets', '物'],
  ['musee', 'Musée', '館'],
]

const has = (a, c) => (a.categories || []).includes(c)
const tg = (a, re) => re.test(a.name + ' ' + (a.tags || []).join(' '))
function rayonOf(a) {
  if (has(a, 'seating') || tg(a, /\b(chair|sofa|stool|bench|armchair|ottoman|couch)\b/i)) return 'assises'
  if (has(a, 'lighting')) return 'luminaires'
  if (has(a, 'plants') || tg(a, /\b(plant|potted|cactus|fern|bonsai|flower|succulent|ficus|monstera)\b/i)) return 'plantes'
  if (has(a, 'table') || tg(a, /\b(table|desk)\b/i)) return 'tables'
  if (has(a, 'shelves') || tg(a, /\b(cabinet|shelf|shelves|drawer|commode|wardrobe|dresser|bookcase|nightstand|console|chest)\b/i)) return 'rangements'
  if (has(a, 'food') || has(a, 'appliances') || tg(a, /\b(kitchen|kettle|pan|pot|cup|mug|plate|bowl|jar|bottle|knife|spoon|fork|teapot|tea|coffee|glass|jug|fruit|bread|cheese)\b/i)) return 'cuisine'
  if (has(a, 'instrument') || has(a, 'electronics')) return 'musique'
  if (has(a, 'decorative') || tg(a, /\b(vase|frame|statue|sculpture|clock|candle|book|globe|rug|mirror)\b/i)) return 'deco'
  return 'objets'
}
// ce qu'on ne met pas en rayon : trop gros, ou pas à sa place dans une cuisine
const HORS = /\b(car|truck|tractor|boat|ship|tank|gun|rifle|pistol|ammo|grenade|weapon|sword|knife_combat|bomb|skull|bones|coffin|rock|cliff|tree_|street|road|building|house|wall_|fence|barrier|crate_military|terrain|log_pile|ground)\b/i

const MOTS0 = [
  [/cupboard/i, 'placard'], [/wine ?glass(es)?/i, 'verre'], [/arm ?chair/i, 'fauteuil'], [/rocking ?chair/i, 'fauteuil à bascule'], [/chair/i, 'chaise'], [/sofa|couch/i, 'canapé'], [/stool/i, 'tabouret'], [/bench/i, 'banc'], [/ottoman/i, 'pouf'],
  [/coffee table/i, 'table basse'], [/side table/i, 'table d’appoint'], [/nightstand/i, 'table de chevet'], [/table/i, 'table'], [/desk/i, 'bureau'], [/console/i, 'console'],
  [/bookcase|bookshelf/i, 'bibliothèque'], [/shelf|shelves/i, 'étagère'], [/cabinet/i, 'meuble'], [/commode|dresser|chest of drawers/i, 'commode'], [/wardrobe/i, 'armoire'], [/drawer/i, 'tiroir'], [/chest/i, 'coffre'],
  [/chandelier/i, 'lustre'], [/ceiling lamp/i, 'plafonnier'], [/desk lamp/i, 'lampe de bureau'], [/floor lamp/i, 'lampadaire'], [/lamp/i, 'lampe'], [/lantern/i, 'lanterne'], [/sconce/i, 'applique'], [/candle ?holders?/i, 'bougeoirs'], [/candlestick/i, 'chandelier'], [/candle/i, 'bougie'], [/light ?bulb/i, 'ampoule'], [/light/i, 'lumière'],
  [/potted plant/i, 'plante en pot'], [/plant/i, 'plante'], [/cactus/i, 'cactus'], [/fern/i, 'fougère'], [/flowers?/i, 'fleurs'],
  [/vase/i, 'vase'], [/picture frame/i, 'cadre'], [/frame/i, 'cadre'], [/clock/i, 'horloge'], [/mirror/i, 'miroir'], [/books?/i, 'livres'], [/globe/i, 'globe'], [/statue|sculpture|bust/i, 'sculpture'], [/rug|carpet/i, 'tapis'], [/basket/i, 'panier'], [/box/i, 'boîte'],
  [/kettle/i, 'bouilloire'], [/tea ?pot/i, 'théière'], [/tea set/i, 'service à thé'], [/mug/i, 'mug'], [/cup/i, 'tasse'], [/plate/i, 'assiette'], [/bowl/i, 'bol'], [/jar/i, 'bocal'], [/bottle/i, 'bouteille'], [/jug/i, 'cruche'], [/pan/i, 'poêle'], [/pot/i, 'marmite'], [/cutting board/i, 'planche à découper'], [/microwave/i, 'micro-ondes'], [/toaster/i, 'grille-pain'], [/fridge|refrigerator/i, 'frigo'], [/coffee/i, 'café'],
  [/television|tv/i, 'télévision'], [/radio/i, 'radio'], [/record player|turntable/i, 'platine'], [/speaker/i, 'enceinte'], [/camera/i, 'appareil photo'], [/guitar/i, 'guitare'], [/ukulele/i, 'ukulélé'], [/piano/i, 'piano'], [/drum/i, 'tambour'], [/phone/i, 'téléphone'], [/computer/i, 'ordinateur'], [/typewriter/i, 'machine à écrire'],
  [/wooden/i, 'en bois'], [/vintage/i, 'ancien'], [/modern/i, 'moderne'], [/industrial/i, 'industriel'], [/brass/i, 'en laiton'], [/ceramic/i, 'en céramique'], [/glass/i, 'en verre'], [/metal/i, 'en métal'], [/round/i, 'rond'], [/small/i, 'petit'], [/large|big/i, 'grand'], [/green/i, 'vert'], [/red/i, 'rouge'], [/blue/i, 'bleu'], [/white/i, 'blanc'], [/black/i, 'noir'], [/gothic/i, 'gothique'], [/classic/i, 'classique'], [/chinese/i, 'chinois'], [/japanese/i, 'japonais'], [/school/i, 'd’école'], [/office/i, 'de bureau'], [/garden/i, 'de jardin'], [/hanging/i, 'suspendu'], [/wall/i, 'mural'],
]
const MOTS = MOTS0.map(([re, fr]) => [new RegExp('\\b(?:' + re.source + ')s?\\b', 'i'), fr])
// un nom en français, fait de mots connus ; sinon le nom d'origine
export function nomFr(name) {
  let s = String(name || '').replace(/[_]+/g, ' ').replace(/\b0*(\d+)\b/g, '').replace(/([a-z])([A-Z])/g, '$1 $2').trim(), out = [], noun = ''
  const rest = []
  for (const [re, fr] of MOTS) if (re.test(s)) { s = s.replace(re, ' '); (/^en |^d’|^de /.test(fr) || ['ancien', 'moderne', 'industriel', 'rond', 'petit', 'grand', 'vert', 'rouge', 'bleu', 'blanc', 'noir', 'gothique', 'classique', 'chinois', 'japonais', 'suspendu', 'mural'].includes(fr)) ? rest.push(fr) : (noun ? rest.unshift(fr) : noun = fr) }
  if (!noun) return String(name || '').replace(/_/g, ' ').replace(/\s+0*(\d+)$/, '')
  out = [noun, ...rest.filter(r => !/^(petit|grand)$/.test(r))]; if (rest.includes('petit')) out.unshift('petit'); if (rest.includes('grand')) out.unshift('grand')
  if (FEM.test(noun)) out = out.map(w => w === noun ? w : (FA[w] || w))
  const t = out.join(' '); return t.charAt(0).toUpperCase() + t.slice(1)
}

const FEM = /^(chaise|table|étagère|commode|armoire|lampe|lanterne|applique|bougie|ampoule|lumière|plante|horloge|sculpture|boîte|bouilloire|théière|tasse|assiette|bouteille|cruche|poêle|marmite|planche|télévision|radio|platine|enceinte|guitare|machine|bibliothèque|console|fougère|cabane|caisse|guirlande)/
const FA = { ancien: 'ancienne', rond: 'ronde', petit: 'petite', grand: 'grande', vert: 'verte', bleu: 'bleue', blanc: 'blanche', noir: 'noire', chinois: 'chinoise', japonais: 'japonaise', suspendu: 'suspendue', mural: 'murale', industriel: 'industrielle' }
let CAT = null
// tout le catalogue : [{ id, nom, rayon, dims (m), thumb }]
export async function catalogue() {
  if (CAT) return CAT
  CAT = (async () => {
    let raw = null
    try { const c = JSON.parse(sessionStorage.getItem('nj-catalogue') || 'null'); if (c && Date.now() - c.at < 864e5) raw = c.raw } catch (e) { }
    if (!raw) { raw = await (await fetch('https://api.polyhaven.com/assets?type=models')).json(); const slim = {}; for (const id in raw) { const a = raw[id]; slim[id] = { name: a.name, categories: a.categories, tags: a.tags, dimensions: a.dimensions, thumbnail_url: a.thumbnail_url } } raw = slim; try { sessionStorage.setItem('nj-catalogue', JSON.stringify({ at: Date.now(), raw })) } catch (e) { } }
    const out = []
    for (const id in raw) { const a = raw[id]; if (HORS.test(id + ' ' + a.name)) continue
      const d = (a.dimensions || []).map(x => x / 1000); if (d.length && Math.max(...d) > 3.2) continue
      out.push({ id, nom: nomFr(a.name), en: a.name, rayon: rayonOf(a), dims: d, thumb: a.thumbnail_url || `https://cdn.polyhaven.com/asset_img/thumbs/${id}.png?width=256&height=256` }) }
    out.sort((x, y) => x.nom.localeCompare(y.nom, 'fr'))
    return out
  })().catch(e => { CAT = null; throw e })
  return CAT
}

// charge un objet à sa vraie taille (les modèles Poly Haven sont à l'échelle réelle, en mètres)
let GL = null
export async function charger(THREE, id, { aniso = 4, mobile = false } = {}) {
  if (!GL) GL = (await import('three/addons/loaders/GLTFLoader.js')).GLTFLoader
  const files = await (await fetch('https://api.polyhaven.com/files/' + id)).json(), g = files.gltf && (files.gltf['1k'] || files.gltf['2k']); if (!g) throw new Error('pas de modèle')
  const main = g.gltf, map = {}; for (const k in main.include || {}) map[k] = main.include[k].url
  const mgr = new THREE.LoadingManager(); mgr.setURLModifier(u => { for (const k in map) if (u.endsWith(k)) return map[k]; return u })
  const gl = await new GL(mgr).loadAsync(main.url), o = gl.scene
  const bb = new THREE.Box3().setFromObject(o), sz = bb.getSize(new THREE.Vector3()), m = Math.max(sz.x, sz.y, sz.z)
  if (m > 3) o.scale.setScalar(2.5 / m); else if (m < .03) o.scale.setScalar(.15 / m)
  o.traverse(x => { if (x.isMesh) { x.castShadow = !mobile; x.receiveShadow = true; for (const k of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap']) if (x.material && x.material[k]) x.material[k].anisotropy = aniso } })
  // on recentre : l'objet est posé sur y = 0, centré en x et z
  o.updateMatrixWorld(true); const b2 = new THREE.Box3().setFromObject(o), c = b2.getCenter(new THREE.Vector3())
  const wrap = new THREE.Group(); o.position.set(-c.x, -b2.min.y, -c.z); wrap.add(o); return wrap
}

/* ---------- le musée : les objets 3D en libre accès du Smithsonian (CC0) ---------- */
export const MUSEE_Q = ['statue', 'japan', 'vessel', 'sculpture', 'figure', 'wood', 'carving', 'box', 'tool', 'ceramic', 'space', 'engine', 'stone', 'fossil', 'plate', 'mask', 'bronze', 'egypt', 'instrument', 'shell', 'bust', 'shoe', 'vase', 'apollo', 'bell', 'buddha', 'telescope', 'airplane', 'chair', 'hat', 'jade', 'helmet', 'camera']
const MC = new Map()
export async function musee(q) { q = String(q || '').trim().toLowerCase() || 'vase'; if (MC.has(q)) return MC.get(q)
  const p = (async () => { const r = await (await fetch('https://3d-api.si.edu/api/v1.0/content/file/search?q=' + encodeURIComponent(q) + '&file_type=glb&model_type=glb&rows=200')).json()
    const by = new Map(); for (const r0 of r.rows || []) { const row = { ...r0, ...(r0.content || {}) }; if (row.usage && row.usage !== 'Web3D') continue; const k = row.model_url || row.uri; if (!k) continue; const e = by.get(k) || { id: 'si:' + k, nom: row.title || 'Objet', en: row.title || '', rayon: 'musee', src: 'si', urls: {} }; e.urls[(row.quality || '').toLowerCase()] = row.uri; by.set(k, e) }
    return [...by.values()].map(e => ({ ...e, url: e.urls.low || e.urls.medium || e.urls.thumb, thumbGlb: e.urls.thumb || e.urls.low })).filter(e => e.url) })().catch(e => { MC.delete(q); throw e })
  MC.set(q, p); return p }
let DR = null
export async function chargerURL(THREE, url, { aniso = 4, mobile = false, taille = 0 } = {}) {
  if (!GL) GL = (await import('three/addons/loaders/GLTFLoader.js')).GLTFLoader
  if (!DR) { const { DRACOLoader } = await import('three/addons/loaders/DRACOLoader.js'); DR = new DRACOLoader(); DR.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/') }
  const ld = new GL(); ld.setDRACOLoader(DR); const gl = await ld.loadAsync(url), o = gl.scene
  const bb = new THREE.Box3().setFromObject(o), sz = bb.getSize(new THREE.Vector3()), m = Math.max(sz.x, sz.y, sz.z)
  const want = taille || (m > 2.5 ? 1.2 : m < .05 ? .3 : 0); if (want) o.scale.setScalar(want / m)
  o.traverse(x => { if (x.isMesh) { x.castShadow = !mobile; x.receiveShadow = true; if (x.material && x.material.map) x.material.map.anisotropy = aniso } })
  o.updateMatrixWorld(true); const b2 = new THREE.Box3().setFromObject(o), c = b2.getCenter(new THREE.Vector3())
  const wrap = new THREE.Group(); o.position.set(-c.x, -b2.min.y, -c.z); wrap.add(o); return wrap }
