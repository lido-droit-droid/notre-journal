// Les secrets du site : des étoiles cachées, des énigmes et des moments rares.
// Chaque trouvaille ouvre un petit cadeau que Lina a préparé (page « Le coffre »).
import { store, watch, add, who, NAME, notify } from './lib.js?v=17'

export const SECRETS = [
  { id: 'etoile-1', page: 'index.html', nom: 'Étoile 1', ou: 'Accueil, à droite, sous les constellations' },
  { id: 'etoile-2', page: 'journal.html', nom: 'Étoile 2', ou: 'Le fil rouge, en bas à gauche' },
  { id: 'etoile-3', page: 'salle.html', nom: 'Étoile 3', ou: 'La Lune, en haut à droite, dans le nuage d’affiches' },
  { id: 'etoile-4', page: 'musique.html', nom: 'Étoile 4', ou: 'Saturne, à gauche, à mi-hauteur' },
  { id: 'etoile-5', page: 'chambres.html', nom: 'Étoile 5', ou: 'Nos chambres, en bas, entre les deux capsules' },
  { id: 'etoile-6', page: 'titan.html', nom: 'Étoile 6', ou: 'Titan, à droite, au tiers de la hauteur' },
  { id: 'etoile-7', page: 'photos.html', nom: 'Étoile 7', ou: 'Nos photos, en bas à gauche, au-dessus de la carte' },
  { id: 'constellation', nom: 'La constellation', ou: 'Quand les sept étoiles sont trouvées' },
  { id: 'morse', page: 'index.html', nom: 'L’étoile qui clignote', ou: 'Accueil : une étoile clignote NANA en morse. Réponse : nana' },
  { id: 'altair', page: 'carnet.html', nom: 'Les coordonnées', ou: 'Les Constellations, en bas : les coordonnées d’Altaïr. Réponse : Altaïr' },
  { id: 'tanabata', nom: 'Tanabata', ou: 'Le 7 juillet seulement, sur toutes les pages' },
  { id: 'cabine-1406', page: 'cabine.html', nom: 'Le numéro secret', ou: 'La cabine : composer 1406 sur le cadran (le 14 juin)' },
  { id: 'otsuchi', page: 'voiture.html', nom: 'La route d’Ōtsuchi', ou: 'La Terre : ajouter Ōtsuchi comme destination dans le GPS du 4x4' },
  { id: 'lampe', page: 'chambres.html', nom: 'La lampe de nuit', ou: 'Nos chambres : éteindre sa lampe de chevet entre minuit et 5 h, à son heure' },
  { id: 'vinyle', page: 'musique.html', nom: 'Le disque à l’envers', ou: 'Saturne : faire tourner les anneaux à l’envers, trois tours d’affilée' },
  { id: 'comete', nom: 'La comète', ou: 'La carte du ciel : une fois sur trois, une comète la traverse quelques secondes ; il faut la toucher' },
  { id: 'quatorze-juin', nom: 'Le 14 juin', ou: 'Le 14 juin seulement, sur toutes les pages' },
  { id: 'interstellar-space', page: 'interstellar.html', nom: 'Interstellar Space', ou: 'Le kissa, la musique des sphères : n’allumer que Mars, Vénus, Jupiter et Saturne (l’album de Coltrane)' },
  { id: 'disque-or', page: 'interstellar.html', nom: 'Le disque d’or', ou: 'Les Constellations : un disque d’or flotte dans le ciel ; le prendre, puis le poser sur la platine du kissa' },
  { id: 'sun-ra', page: 'interstellar.html', nom: 'Sun Ra', ou: 'Le kissa, la radio : régler les ondes courtes sur 14.06 MHz (le 14 juin)' },
  { id: 'nouvelle-lune', nom: 'La nouvelle lune', ou: 'Les nuits de nouvelle lune seulement : une étoile de plus apparaît, il faut la toucher avant le jour' },
  { id: 'titan', page: 'musique.html', nom: 'Le passage de Titan', ou: 'Saturne : toucher Titan (la lune orange) au moment où elle passe devant la planète' },
  { id: 'pleiades', page: 'carnet.html', nom: 'すばる · Les Pléiades', ou: 'Les Constellations : la lunette en bas à droite ; toucher les étoiles des Pléiades (Subaru)' },
  { id: 'love-supreme', page: 'cuisine.html', nom: 'A Love Supreme', ou: 'La cuisine : la bouilloire siffle quatre notes ; les rejouer sur les boutons du feu (1, 2, 1, 3)' },
  { id: 'arcade', page: 'voiture.html', nom: 'La borne d’arcade', ou: 'La Terre : toucher trois fois l’écran du GPS, puis tenir 40 secondes entre les astéroïdes' },
  { id: 'ascenseur', page: 'salle.html', nom: 'Ascenseur pour l’échafaud', ou: 'La Lune : le bouton d’ascenseur ; taper l’année du film, 1958' },
  { id: 'giant-steps', page: 'interstellar.html', nom: 'Giant Steps', ou: 'Le kissa, le dessin aux douze notes sur le comptoir : toucher Si, Sol et Mi♭ (les trois tonalités de Giant Steps)' },
  { id: 'naima', page: 'musique.html', nom: 'Naima', ou: 'Saturne : ajouter « Naima » de John Coltrane aux anneaux (l’exemple est écrit dans la case de recherche)' },
  { id: 'sentimental', page: 'interstellar.html', nom: 'In a Sentimental Mood', ou: 'Le kissa : poser le disque de Duke Ellington et John Coltrane sur la platine et l’écouter jusqu’au bout' },
  { id: 'countdown', page: 'cuisine.html', nom: 'Countdown', ou: 'La cuisine : régler le micro-ondes sur 2:21 et le laisser aller jusqu’au bout' },
  { id: 'epices', page: 'cuisine.html', nom: 'Le cycle des quintes', ou: 'La cuisine : ranger les épices dans l’ordre des quintes (toucher un pot, puis un autre pour les échanger)' },
  { id: 'mojo', page: 'cuisine.html', nom: 'The Electrifying Mojo', ou: 'La cuisine : régler la radio sur 107.5' },
  { id: 'detroit-313', page: 'cuisine.html', nom: '313', ou: 'La cuisine : ouvrir le cadenas du carton de vinyles' },
  { id: 'house', page: 'cuisine.html', nom: 'Jack', ou: 'La cuisine : programmer le rythme de la house sur la boîte à rythmes' },
  { id: 'vitesse', page: 'cuisine.html', nom: '45 tours', ou: 'La cuisine : écouter le disque du carton à la bonne vitesse' },
  { id: 'studio', page: 'studio.html', nom: 'La salle de musique', ou: 'Sous la cuisine : construire la salle de musique jusqu’au bout et l’inaugurer' },
  { id: 'round-midnight', page: 'cuisine.html', nom: 'Round Midnight', ou: 'La cuisine : régler l’horloge sur minuit (le post-it : « Monk attend minuit. »)' },
  { id: 'nombre-or', page: 'magasin.html', nom: 'Le nombre d’or', ou: 'Le magasin : fabriquer à l’établi une table dont la longueur divisée par la largeur fait 1,618' },
  { id: 'chambre-noire', page: 'chambre-noire.html', nom: 'La chambre noire', ou: 'Derrière la porte rouge : tirer sur papier une photo de votre pellicule, avec un vrai noir et un vrai blanc' },
  { id: 'filante', nom: 'Les étoiles filantes', ou: 'Pleine lune, pluies d’étoiles filantes, et à 11 h 11 : une étoile traverse l’écran. Un cadeau par étoile attrapée' },
]
export const DEFAUT = {
  'etoile-1': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 1.',
  'etoile-2': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 2.',
  'etoile-3': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 3.',
  'etoile-4': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 4.',
  'etoile-5': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 5.',
  'etoile-6': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 6.',
  'etoile-7': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 7.',
  'constellation': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 8.',
  'morse': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 9.',
  'altair': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 10.',
  'tanabata': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 11.',
  'cabine-1406': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 12.',
  'otsuchi': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 13.',
  'lampe': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 14.',
  'vinyle': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 15.',
  'comete': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 16.',
  'quatorze-juin': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 17.',
  'interstellar-space': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 18.',
  'disque-or': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 19.',
  'sun-ra': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 20.',
  'nouvelle-lune': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 21.',
  titan: 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 22.',
  pleiades: 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 23.',
  'love-supreme': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 24.',
  arcade: 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 25.',
  ascenseur: 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 26.',
  'giant-steps': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 27.',
  naima: 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 28.',
  sentimental: 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 29.',
  countdown: 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 30.',
  epices: 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 31.',
  mojo: 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 32.',
  'detroit-313': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 33.',
  house: 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 34.',
  vitesse: 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 35.',
  studio: 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 36.',
  'round-midnight': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 37.',
  'nombre-or': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 38.',
  'chambre-noire': 'Je t’ai mis un cadeau dans ta boîte, pour ton retour : c’est le paquet n° 39.',
  filante: 'Un vœu de plus. Dans ta boîte, pour ton retour, je t’ai mis un paquet marqué d’une étoile filante.',
}
// où se cache chaque étoile, en pourcentage de l'écran
const SPOT = { 'etoile-1': 'top:31%;right:9%', 'etoile-2': 'bottom:24%;left:7%', 'etoile-3': 'top:19%;right:4%', 'etoile-4': 'top:47%;left:3.5%', 'etoile-5': 'bottom:9%;left:49%', 'etoile-6': 'top:33%;right:2.2%', 'etoile-7': 'bottom:96px;left:22px' }

// garde les étoiles hors de l'encoche et de la barre d'état de l'iPhone
const dansZone = css => css.replace(/(left|right|top|bottom):([^;]+)/g, (m, k, v) => `${k}:calc(${v} + env(safe-area-inset-${k}))`)

const here = location.pathname.split('/').pop() || 'index.html'
const me = () => who()
let FOUND = [], GIFTS = {}
const has = id => FOUND.some(f => f.by === me() && f.sid === id)
const nz = t => (t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]/g, '')

/* ---------- styles ---------- */
const css = document.createElement('style')
css.textContent = `
.sx-star{position:fixed;z-index:30;width:22px;height:22px;margin:-11px;border:0;padding:0;background:none;cursor:pointer;color:#fff8e0;font-size:11px;line-height:22px;text-align:center;opacity:.42;animation:sxTw 3.6s ease-in-out infinite;transition:opacity .3s,transform .3s}
.sx-star:hover{opacity:1;transform:scale(1.6)}
.sx-star.got{display:none}
@keyframes sxTw{0%,100%{opacity:.25}50%{opacity:.6}}
.sx-morse{position:fixed;z-index:30;top:24%;left:61%;width:18px;height:18px;margin:-9px;border:0;padding:0;background:none;cursor:pointer}
.sx-morse i{position:absolute;left:7px;top:7px;width:4px;height:4px;border-radius:50%;background:#fff;box-shadow:0 0 6px #fff;opacity:.15;transition:opacity .08s}
.sx-morse i.on{opacity:1}
.sx-coord{position:fixed;z-index:30;left:50%;bottom:10px;transform:translateX(-50%);border:0;background:none;color:rgba(236,232,255,.28);font:500 9px 'IBM Plex Mono',monospace;letter-spacing:.18em;cursor:pointer;white-space:nowrap}
.sx-coord:hover{color:rgba(236,232,255,.7)}
.sx-fil{position:fixed;z-index:31;width:120px;height:3px;border:0;padding:0;cursor:pointer;background:linear-gradient(90deg,transparent,rgba(255,255,255,.95));border-radius:3px;box-shadow:0 0 12px #fff;transform:rotate(-24deg);animation:sxFil 4.2s linear forwards}
.sx-fil::after{content:'';position:absolute;right:-30px;top:-30px;width:60px;height:60px}
@keyframes sxFil{from{left:-140px;top:12%}to{left:110%;top:58%}}
.sx-ov{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(4,3,12,.84);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font:500 12px 'IBM Plex Mono',monospace;color:#ece8ff;text-transform:uppercase;letter-spacing:.06em}
.sx-box{width:min(420px,100%);text-align:center}
.sx-gift{position:relative;width:140px;height:120px;margin:0 auto 22px;cursor:pointer}
.sx-gift .b{position:absolute;left:10px;right:10px;bottom:0;height:76px;border-radius:6px;background:linear-gradient(#6b4dff,#4a32c8);box-shadow:0 20px 50px rgba(107,77,255,.45)}
.sx-gift .l{position:absolute;left:0;right:0;top:20px;height:26px;border-radius:6px;background:linear-gradient(#8a6dff,#6b4dff);transition:transform .7s cubic-bezier(.3,1.6,.5,1);transform-origin:20% 100%}
.sx-gift .r1{position:absolute;left:50%;top:20px;bottom:0;width:14px;margin-left:-7px;background:#ff2a3a}
.sx-gift .r2{position:absolute;left:10px;right:10px;bottom:30px;height:12px;background:#ff2a3a}
.sx-gift .l{transition:transform .7s cubic-bezier(.3,1.6,.5,1),opacity .5s .3s}.sx-gift.open .l{transform:translate(50px,-40px) rotate(28deg);opacity:0}
.sx-k{color:#b49bff;letter-spacing:.16em;margin-bottom:10px}
.sx-t{font:800 22px/1.2 Archivo,sans-serif;text-transform:none;letter-spacing:0;color:#fff;margin:0 0 12px;white-space:pre-wrap}
.sx-p{max-width:100%;max-height:44vh;border-radius:8px;margin:0 auto 14px;display:block}
.sx-btn{margin-top:10px;padding:13px 20px;border:1px solid rgba(180,155,255,.4);border-radius:999px;background:rgba(14,10,34,.7);color:#fff;font:700 12px 'IBM Plex Mono';letter-spacing:.1em;cursor:pointer}
.sx-btn.red{background:#ff2a3a;border-color:#ff2a3a}
.sx-in{width:100%;box-sizing:border-box;margin-top:12px;padding:13px;border-radius:10px;border:1px solid rgba(180,155,255,.4);background:#120d26;color:#fff;font:400 16px Archivo,sans-serif;text-align:center;outline:none}
.sx-hidden{opacity:0;transition:opacity .6s}.sx-show{opacity:1}
.sx-tz{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin:14px 0}
.sx-tz span{writing-mode:vertical-rl;padding:14px 8px;border-radius:3px;background:#f4eee2;color:#1a1238;font:500 14px 'Archivo';text-transform:none;letter-spacing:.04em;max-height:220px;overflow:hidden}
.sx-tz span.ev{background:#e9e3ff}
`
document.head.appendChild(css)

/* ---------- fenêtre ---------- */
function ov(html) { const o = document.createElement('div'); o.className = 'sx-ov'; o.innerHTML = `<div class="sx-box">${html}</div>`; document.body.appendChild(o); o.addEventListener('click', e => { if (e.target === o) o.remove() }); return o }
const giftText = id => { const g = GIFTS[id]; return (g && g.text) || DEFAUT[id] || '' }
const giftImg = id => (GIFTS[id] && GIFTS[id].img) || ''
function reveal(sid, label, txtOverride) {
  const isLina = me() === 'lina'
  const o = ov(`<div class="sx-k">${label}</div><div class="sx-gift" id="sxG"><div class="b"></div><div class="l"></div><div class="r1"></div><div class="r2"></div></div>
    <div class="sx-hidden" id="sxC">${giftImg(sid) ? `<img class="sx-p" src="${giftImg(sid)}" alt="">` : ''}<p class="sx-t"></p>${isLina ? '<div style="color:rgba(236,232,255,.55);text-transform:none;font:400 13px Archivo">C’est un des cadeaux que tu as cachés pour Evan.</div>' : ''}<button class="sx-btn" type="button">GARDER DANS MON COFFRE</button></div>
    <div id="sxH" style="margin-top:6px;color:rgba(236,232,255,.6)">TOUCHE LE CADEAU POUR L’OUVRIR</div>`)
  o.querySelector('.sx-t').textContent = txtOverride || giftText(sid)
  const g = o.querySelector('#sxG'); g.onclick = () => { g.classList.add('open'); setTimeout(() => { o.querySelector('#sxH').remove(); o.querySelector('#sxC').classList.add('sx-show') }, 550) }
  o.querySelector('.sx-btn').onclick = () => o.remove()
}
async function found(sid, label, extra = {}) {
  if (has(sid) && !sid.startsWith('filante')) return
  FOUND.push({ by: me(), sid, at: Date.now() })
  try { await add('trouvailles', { by: me(), sid, at: Date.now(), ...extra }) } catch (e) { }
  if (me() === 'evan') notify({ title: '🎁 Evan a trouvé un secret', message: label + ' : il vient d’ouvrir ton cadeau.', tags: ['gift'], page: 'cadeaux.html' })
  hide(); checkConstellation()
}
function checkConstellation() {
  const n = SECRETS.filter(s => s.id.startsWith('etoile-') && has(s.id)).length
  if (n === 7 && !has('constellation')) setTimeout(() => { reveal('constellation', 'LES SEPT ÉTOILES · VOTRE CONSTELLATION'); found('constellation', 'La constellation') }, 1200)
}

/* ---------- 1. les sept étoiles ---------- */
let starEl = null
function placeStar() {
  const s = SECRETS.find(x => x.page === here && x.id.startsWith('etoile-')); if (!s || has(s.id)) return
  starEl = document.createElement('button'); starEl.type = 'button'; starEl.className = 'sx-star'; starEl.textContent = '✦'; starEl.setAttribute('aria-label', 'une étoile'); starEl.style.cssText = dansZone(SPOT[s.id])
  starEl.onclick = e => { e.stopPropagation(); const n = SECRETS.filter(x => x.id.startsWith('etoile-') && has(x.id)).length + 1; reveal(s.id, `ÉTOILE ${n} / 7 TROUVÉE`); found(s.id, s.nom) }
  document.body.appendChild(starEl)
}
function hide() { if (starEl) { const s = SECRETS.find(x => x.page === here && x.id.startsWith('etoile-')); if (s && has(s.id)) starEl.classList.add('got') } }

/* ---------- 2. l'étoile qui clignote en morse (accueil) ---------- */
function morse() {
  if (here !== 'index.html' && here !== '') return
  const b = document.createElement('button'); b.type = 'button'; b.className = 'sx-morse'; b.setAttribute('aria-label', 'une étoile qui clignote'); b.innerHTML = '<i></i>'; document.body.appendChild(b)
  const i = b.querySelector('i'), U = 230
  const code = '-. .- -. .-'   // N A N A
  const seq = []; for (const w of code.split(' ')) { for (const c of w) seq.push([1, c === '-' ? 3 : 1], [0, 1]); seq.push([0, 2]) } seq.push([0, 6])
  let k = 0; const step = () => { const [on, d] = seq[k++ % seq.length]; i.classList.toggle('on', !!on); setTimeout(step, d * U) }; step()
  b.onclick = () => {
    if (has('morse')) { const o = ov(`<div class="sx-k">CETTE ÉTOILE</div><p class="sx-t">${giftText('morse').replace(/</g, '&lt;')}</p><button class="sx-btn" type="button">FERMER</button>`); o.querySelector('button').onclick = () => o.remove(); return }
    const o = ov(`<div class="sx-k">CETTE ÉTOILE CLIGNOTE TOUJOURS PAREIL</div><p class="sx-t">Que dit-elle ?</p><input class="sx-in" autocomplete="off" placeholder="un mot"><br><button class="sx-btn red" type="button">RÉPONDRE</button>`)
    const inp = o.querySelector('input'); setTimeout(() => inp.focus(), 50)
    const go = () => { if (nz(inp.value) === 'nana') { o.remove(); reveal('morse', 'L’ÉTOILE QUI CLIGNOTE'); found('morse', 'L’étoile qui clignote') } else { inp.value = ''; inp.placeholder = 'pas tout à fait…' } }
    o.querySelector('.sx-btn').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go() }
  }
}

/* ---------- 3. les coordonnées d'Altaïr (Constellations) ---------- */
function coords() {
  if (here !== 'carnet.html') return
  const b = document.createElement('button'); b.type = 'button'; b.className = 'sx-coord'; b.textContent = 'α 19h 50m 47s · δ +08° 52′ 06″'; document.body.appendChild(b)
  b.onclick = () => {
    if (has('altair')) { const o = ov(`<div class="sx-k">ALTAÏR · 彦星</div><p class="sx-t"></p><button class="sx-btn" type="button">FERMER</button>`); o.querySelector('.sx-t').textContent = giftText('altair'); o.querySelector('button').onclick = () => o.remove(); return }
    const o = ov(`<div class="sx-k">α 19h 50m 47s · δ +08° 52′ 06″</div><p class="sx-t">Quelle étoile se trouve ici ?</p><input class="sx-in" autocomplete="off" placeholder="son nom"><br><button class="sx-btn red" type="button">RÉPONDRE</button>`)
    const inp = o.querySelector('input'); setTimeout(() => inp.focus(), 50)
    const ok = ['altair', 'altaira', 'hikoboshi', 'kengyu', 'alphaaquilae', 'alphaaql']
    const go = () => { const v = nz(inp.value); if (ok.includes(v) || /彦星|牽牛/.test(inp.value)) { o.remove(); reveal('altair', 'ALTAÏR · 彦星 · HIKOBOSHI'); found('altair', 'Les coordonnées') } else { inp.value = ''; inp.placeholder = 'regarde du côté de l’Aigle…' } }
    o.querySelector('.sx-btn').onclick = go; inp.onkeydown = e => { if (e.key === 'Enter') go() }
  }
}

/* ---------- 4. Tanabata, le 7 juillet ---------- */
const dayIn = tz => new Intl.DateTimeFormat('fr-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date())
function tanabata() {
  const force = /[?&]tanabata\b/.test(location.search)
  const isDay = force || [dayIn('Europe/Paris'), dayIn('Asia/Tokyo')].some(d => d.slice(5) === '07-07'); if (!isDay) return
  const year = dayIn('Asia/Tokyo').slice(0, 4)
  const b = document.createElement('button'); b.type = 'button'; b.className = 'sx-coord'; b.style.cssText = 'bottom:auto;top:58px;color:#ffd36b;font-size:11px'; b.textContent = '七夕 · CE SOIR, VÉGA ET ALTAÏR SE RETROUVENT'; document.body.appendChild(b)
  b.onclick = () => {
    const mine = TZK.filter(t => t.year === year)
    const o = ov(`<div class="sx-k">七夕 · TANABATA</div><p class="sx-t" style="font-size:17px;font-weight:500">Orihime (Véga) et Hikoboshi (Altaïr) sont séparés par la Voie lactée toute l’année. Ce soir, ils se retrouvent. Au Japon, on écrit un vœu sur une bande de papier.</p>
      <div class="sx-tz" id="sxTz"></div><input class="sx-in" maxlength="120" placeholder="Ton vœu"><br><button class="sx-btn red" type="button">L’ACCROCHER</button>`)
    const draw = () => { const z = o.querySelector('#sxTz'); z.innerHTML = ''; TZK.filter(t => t.year === year).forEach(t => { const s = document.createElement('span'); s.className = t.by; s.textContent = t.text; z.appendChild(s) }) }
    draw()
    o.querySelector('.sx-btn').onclick = async () => {
      const v = o.querySelector('input').value.trim(); if (!v) return
      try { await add('tanzaku', { by: me(), text: v.slice(0, 120), year, at: Date.now() }) } catch (e) { }
      o.querySelector('input').value = ''; setTimeout(draw, 900)
      if (!has('tanabata')) setTimeout(() => { o.remove(); reveal('tanabata', '七夕 · TANABATA'); found('tanabata', 'Tanabata') }, 900)
    }
  }
}
let TZK = []

/* ---------- 5. les étoiles filantes : pleine lune, pluies d'étoiles, 11 h 11 ---------- */
const SHOWERS = { '01-03': 'Quadrantides', '01-04': 'Quadrantides', '04-22': 'Lyrides', '05-06': 'Êta Aquarides', '08-12': 'Perséides', '08-13': 'Perséides', '10-21': 'Orionides', '11-17': 'Léonides', '12-13': 'Géminides', '12-14': 'Géminides' }
function moonPhase(t = Date.now()) { const syn = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14); return (((t - ref) / 864e5) % syn + syn) % syn / syn }
function rareNow() {
  if (/[?&]filante\b/.test(location.search)) return { key: 'essai-' + Date.now(), nom: 'Une étoile filante' }
  const myTz = me() === 'evan' ? 'Asia/Tokyo' : 'Europe/Paris', d = dayIn(myTz)
  const hm = new Intl.DateTimeFormat('fr-FR', { timeZone: myTz, hour: '2-digit', minute: '2-digit' }).format(new Date())
  if (hm === '11:11') return { key: '1111-' + d, nom: '11 h 11' }
  if (SHOWERS[d.slice(5)]) return { key: 'pluie-' + d, nom: 'Les ' + SHOWERS[d.slice(5)] }
  const ph = moonPhase(); if (ph > .48 && ph < .52) return { key: 'lune-' + d, nom: 'La pleine lune' }
  return null
}
function filante() {
  const r = rareNow(); if (!r) return
  if (FOUND.some(f => f.by === me() && f.sid === 'filante' && f.key === r.key)) return
  setTimeout(() => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'sx-fil'; b.setAttribute('aria-label', 'une étoile filante'); document.body.appendChild(b)
    b.addEventListener('animationend', () => b.remove())
    b.onclick = () => {
      b.remove()
      const o = ov(`<div class="sx-k">${r.nom.toUpperCase()} · TU AS ATTRAPÉ UNE ÉTOILE FILANTE</div><p class="sx-t">Fais un vœu.</p><input class="sx-in" maxlength="200" placeholder="Ton vœu (seul${me() === 'evan' ? 'e Lina' : ' Evan'} pourra le lire)"><br><button class="sx-btn red" type="button">ENVOYER MON VŒU</button>`)
      o.querySelector('.sx-btn').onclick = async () => {
        const v = o.querySelector('input').value.trim()
        if (v) try { await add('voeux', { by: me(), text: v.slice(0, 200), event: r.nom, at: Date.now() }) } catch (e) { }
        const n = FOUND.filter(f => f.by === me() && f.sid === 'filante').length
        const pool = giftText('filante').split('\n').map(x => x.trim()).filter(Boolean)
        o.remove(); reveal('filante', 'UNE ÉTOILE FILANTE · ' + r.nom.toUpperCase(), pool.length ? pool[n % pool.length] : '')
        FOUND.push({ by: me(), sid: 'filante', key: r.key }); try { await add('trouvailles', { by: me(), sid: 'filante', key: r.key, gift: n, at: Date.now() }) } catch (e) { }
        if (me() === 'evan') notify({ title: '🌠 Evan a attrapé une étoile filante', message: v ? 'Il a fait un vœu, il t’attend dans le coffre.' : r.nom, tags: ['star'], page: 'cadeaux.html' })
      }
    }
  }, 5000 + Math.random() * 15000)
}

/* ---------- 6. les cachettes des univers : chaque page envoie « nj-secret » quand on trouve ---------- */
const LABEL = { 'chambre-noire': 'LE PREMIER TIRAGE · 暗室', 'round-midnight': 'ROUND MIDNIGHT · THELONIOUS MONK', 'nombre-or': 'LE NOMBRE D’OR · 1,618', studio: 'LA SALLE DE MUSIQUE · 音楽室', mojo: 'THE ELECTRIFYING MOJO · WGPR 107.5', 'detroit-313': '313 · DETROIT', house: 'JACK YOUR BODY · 4/4', vitesse: 'LE DISQUE · 45 TOURS', countdown: 'COUNTDOWN · JOHN COLTRANE, 2:21', epices: 'LE CYCLE DES QUINTES', 'giant-steps': 'GIANT STEPS · SI, SOL, MI♭', naima: 'NAIMA · JOHN COLTRANE', sentimental: 'IN A SENTIMENTAL MOOD · ELLINGTON & COLTRANE', 'interstellar-space': 'INTERSTELLAR SPACE · MARS, VENUS, JUPITER, SATURN', 'disque-or': 'LE DISQUE D’OR · VOYAGER, 1977', 'sun-ra': '14.06 MHz · SPACE IS THE PLACE', 'nouvelle-lune': 'LA NUIT SANS LUNE', titan: 'LE PASSAGE DE TITAN', pleiades: 'すばる · LES PLÉIADES', 'love-supreme': 'A LOVE SUPREME', arcade: 'LA BORNE D’ARCADE', ascenseur: 'ASCENSEUR POUR L’ÉCHAFAUD · 1958', 'cabine-1406': '1406 · LE 14 JUIN', otsuchi: 'LA ROUTE D’ŌTSUCHI', lampe: 'LA LAMPE DE NUIT', vinyle: 'LE DISQUE À L’ENVERS', comete: 'TU AS ATTRAPÉ LA COMÈTE', 'quatorze-juin': '14 JUIN · LE JOUR OÙ ON S’EST RENCONTRÉS' }
window.__njHas = sid => has(sid)
addEventListener('nj-secret', e => { const sid = e.detail && e.detail.sid, s = SECRETS.find(x => x.id === sid); if (!s || has(sid)) return; reveal(sid, LABEL[sid] || s.nom.toUpperCase()); found(sid, s.nom) })
// la nouvelle lune (à un jour près), la nuit chez celui qui regarde : une étoile de plus
function nouvelleLune() {
  if (has('nouvelle-lune')) return
  const syn = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14) / 864e5, age = ((Date.now() / 864e5 - ref) % syn + syn) % syn
  const h = +new Intl.DateTimeFormat('fr-FR', { hour: 'numeric', hourCycle: 'h23', timeZone: me() === 'evan' ? 'Asia/Tokyo' : 'Europe/Paris' }).format(new Date())
  const force = /[?&]nouvellelune\b/.test(location.search)
  if (!force && !((age < 1 || age > syn - 1) && (h >= 19 || h < 6))) return
  const b = document.createElement('button'); b.type = 'button'; b.className = 'sx-star'; b.textContent = '✧'; b.setAttribute('aria-label', 'une étoile'); b.style.cssText = dansZone('top:14%;left:62%') + ';opacity:.55'
  b.onclick = e => { e.stopPropagation(); b.remove(); dispatchEvent(new CustomEvent('nj-secret', { detail: { sid: 'nouvelle-lune' } })) }
  document.body.appendChild(b)
}
function quatorze() {
  const force = /[?&]quatorze\b/.test(location.search)
  if (!force && ![dayIn('Europe/Paris'), dayIn('Asia/Tokyo')].some(d => d.slice(5) === '06-14')) return
  if (has('quatorze-juin')) return
  const b = document.createElement('button'); b.type = 'button'; b.className = 'sx-coord'; b.style.cssText = 'bottom:auto;top:58px;color:#ff8a94;font-size:11px'; b.textContent = '14 JUIN · LE JOUR OÙ ON S’EST RENCONTRÉS'; document.body.appendChild(b)
  b.onclick = () => { b.remove(); dispatchEvent(new CustomEvent('nj-secret', { detail: { sid: 'quatorze-juin' } })) }
}

/* ---------- démarrage ---------- */
let started = false
store.ready.then(() => {
  const NAV = ['love-supreme', 'countdown', 'epices', 'mojo', 'detroit-313', 'house', 'vitesse', 'round-midnight', 'nombre-or']
  const navette = () => { if (here !== 'index.html' && here !== '') return; if (!NAV.every(id => FOUND.some(f => f.sid === id))) return; if (document.getElementById('navette')) return
    const SH = `<svg viewBox="0 0 120 120" width="100%" height="100%" aria-hidden="true"><defs><linearGradient id="nvB" x1="0" x2="1"><stop offset="0" stop-color="#d9dde6"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#c2c8d4"/></linearGradient><radialGradient id="nvF" cx=".5" cy="0" r="1"><stop offset="0" stop-color="#fff6c8"/><stop offset=".35" stop-color="#ffb43a"/><stop offset="1" stop-color="#ff3a1a" stop-opacity="0"/></radialGradient></defs>
      <g class="nv-fl"><path d="M48 92 Q60 128 72 92 Z" fill="url(#nvF)"/></g><path d="M60 8 C76 24 80 52 78 84 L42 84 C40 52 44 24 60 8 Z" fill="url(#nvB)" stroke="#9aa2b2" stroke-width="1.2"/>
      <path d="M42 62 L24 88 L26 94 L42 86 Z" fill="#c8261e"/><path d="M78 62 L96 88 L94 94 L78 86 Z" fill="#c8261e"/><path d="M52 84 L50 92 L70 92 L68 84 Z" fill="#3a3f4a"/>
      <circle cx="60" cy="40" r="8" fill="#1f2a4a" stroke="#c9a86a" stroke-width="2"/><circle cx="57" cy="37" r="2.4" fill="#9fc0ff" opacity=".8"/><rect x="44" y="58" width="32" height="4" fill="#c8261e"/><text x="60" y="76" text-anchor="middle" font-family="serif" font-size="11" fill="#1a1520">音</text></svg>`
    const css = document.createElement('style'); css.textContent = `#navette{position:fixed;z-index:30;left:calc(14px + env(safe-area-inset-left));bottom:calc(max(14px,env(safe-area-inset-bottom)) + 66px);width:78px;height:96px;border:0;background:none;padding:0;cursor:pointer;animation:nvBob 3.2s ease-in-out infinite;filter:drop-shadow(0 0 14px rgba(255,212,90,.45))}
      #navette .lbl{position:absolute;left:50%;bottom:-14px;transform:translateX(-50%);white-space:nowrap;font:700 9px 'IBM Plex Mono',monospace;letter-spacing:.1em;color:#ffd45a;text-shadow:0 1px 6px #000}
      @keyframes nvBob{0%,100%{transform:translateY(0) rotate(-6deg)}50%{transform:translateY(-8px) rotate(4deg)}} .nv-fl{transform-origin:60px 92px;animation:nvFl .18s ease-in-out infinite alternate}@keyframes nvFl{from{transform:scaleY(.7)}to{transform:scaleY(1.15)}}
      #nvGo{position:fixed;inset:0;z-index:100000;pointer-events:none}#nvGo canvas{position:absolute;inset:0;width:100%;height:100%}#nvGo .sh{position:absolute;width:78px;height:96px;transition:transform .8s cubic-bezier(.2,.8,.3,1)}`
    document.head.appendChild(css)
    const a = document.createElement('button'); a.id = 'navette'; a.type = 'button'; a.title = 'La navette'; a.innerHTML = SH + '<span class="lbl">LA NAVETTE</span>'; document.body.appendChild(a)
    a.onclick = () => { const r = a.getBoundingClientRect(); a.style.visibility = 'hidden'
      const o = document.createElement('div'); o.id = 'nvGo'; o.innerHTML = `<canvas></canvas><div class="sh" style="left:${r.left}px;top:${r.top}px">${SH}</div>`; document.body.appendChild(o)
      const c = o.querySelector('canvas'), g = c.getContext('2d'), W = c.width = innerWidth * devicePixelRatio, H = c.height = innerHeight * devicePixelRatio, st = Array.from({ length: 420 }, () => ({ a: Math.random() * 6.283, d: Math.random() * .1, v: .4 + Math.random() }))
      try { const x = new (window.AudioContext || window.webkitAudioContext)(), t = x.currentTime, n = x.createBufferSource(), b = x.createBuffer(1, x.sampleRate * 2.2, x.sampleRate), dd = b.getChannelData(0); for (let i = 0; i < dd.length; i++) dd[i] = (Math.random() * 2 - 1) * Math.min(1, i / (x.sampleRate * .4)); n.buffer = b; const f = x.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(200, t); f.frequency.exponentialRampToValueAtTime(3000, t + 1.8); const gg = x.createGain(); gg.gain.value = .25; n.connect(f); f.connect(gg); gg.connect(x.destination); n.start(t) } catch (e) { }
      const sh = o.querySelector('.sh'), cx = innerWidth / 2 - r.left - 39, cy = innerHeight / 2 - r.top - 48
      requestAnimationFrame(() => { sh.style.transform = `translate(${cx}px,${cy}px) scale(1.6)` }); setTimeout(() => { sh.style.transition = 'transform 1s cubic-bezier(.6,0,1,.4)'; sh.style.transform = `translate(${cx}px,${cy - innerHeight}px) scale(9)` }, 900)
      const t0 = performance.now(); const step = () => { const k = (performance.now() - t0) / 1000; g.fillStyle = `rgba(3,2,10,${Math.min(1, .15 + k * .5)})`; g.fillRect(0, 0, W, H)
        const sp = Math.min(1, k / 1.6) ** 2; g.strokeStyle = '#fff'; for (const s of st) { s.d += s.v * (.004 + sp * .06); if (s.d > 1.2) s.d = Math.random() * .05; const r1 = s.d * Math.hypot(W, H) * .6, r2 = r1 * (1 + sp * .5); g.globalAlpha = Math.min(1, s.d * 3); g.lineWidth = 1 + sp * 2.5; g.beginPath(); g.moveTo(W / 2 + Math.cos(s.a) * r1, H / 2 + Math.sin(s.a) * r1); g.lineTo(W / 2 + Math.cos(s.a) * r2, H / 2 + Math.sin(s.a) * r2); g.stroke() } g.globalAlpha = 1
        if (k > 1.75) { g.fillStyle = `rgba(255,246,220,${Math.min(1, (k - 1.75) * 3)})`; g.fillRect(0, 0, W, H) } if (k < 2.2) requestAnimationFrame(step); else location.href = 'studio.html?navette' }; step() } }
  watch('trouvailles', a => { FOUND = a.filter(f => f && f.sid); hide(); navette(); if (!started) { started = true; placeStar(); morse(); coords(); tanabata(); quatorze(); filante(); nouvelleLune() } })
  watch('cadeaux', a => { GIFTS = {}; a.forEach(g => { if (g && g.sid) GIFTS[g.sid] = g }) })
  watch('tanzaku', a => { TZK = a.filter(t => t && t.text) })
}).catch(() => { })
