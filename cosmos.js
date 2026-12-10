// Notre système : une seule barre de navigation et un seul style pour tout le site.
// Histoire : son année au Japon = un tour de la Terre autour du Soleil.
//   Notre année (le Soleil, l'accueil) · Le fil rouge (nos lettres)
//   La Lune (la salle de cinéma) · Saturne (la musique) · Les constellations (le carnet) · Nos adresses (la carte)
// qui est devant l'écran : demandé une seule fois par appareil, pour que le site marche dans les deux sens
// mises à jour : si le site a changé depuis la dernière visite, on recharge la page fraîche (l'app sur l'écran d'accueil garde sinon l'ancienne version un moment)
;(() => { try {
  const q = new URLSearchParams(location.search), ss = sessionStorage, until = +ss.getItem('nj-frais') || 0, ver = ss.getItem('nj-ver-frais')
  if (until > Date.now() && ver && q.get('u') !== ver && !/claudeusercontent|claude\.ai/.test(location.hostname)) { q.set('u', ver); location.replace(location.pathname + '?' + q + location.hash); return }
  const check = () => fetch('version.txt?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.text() : '').then(v => { v = v.trim(); if (!v) return
    const old = localStorage.getItem('nj-ver'); localStorage.setItem('nj-ver', v)
    if (old && old !== v) { ss.setItem('nj-frais', String(Date.now() + 12 * 60e3)); ss.setItem('nj-ver-frais', v); const p = new URLSearchParams(location.search); p.set('u', v); location.replace(location.pathname + '?' + p + location.hash) } }).catch(() => { })
  check(); document.addEventListener('visibilitychange', () => { if (!document.hidden) check() })
} catch (e) { } })()
// les dernières erreurs techniques de la page, jointes automatiquement à un signalement de problème
;(() => { try { const E = window.__njErreurs = []; const add = t => { E.push(new Date().toLocaleTimeString('fr-FR') + ' ' + String(t).slice(0, 300)); if (E.length > 20) E.shift() }
  addEventListener('error', e => add((e.message || 'erreur') + (e.filename ? ' @' + e.filename.split('/').pop() + ':' + e.lineno : '')))
  addEventListener('unhandledrejection', e => add('promesse : ' + (e.reason && (e.reason.message || e.reason))))
} catch (e) { } })()
// HORS CONNEXION : le téléphone garde une copie du site (sw.js), et un petit bandeau dit quand le réseau manque
;(() => { try {
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === '127.0.0.1') && !/claudeusercontent|claude\.ai/.test(location.hostname)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => { }))
  const b = () => { let e = document.getElementById('nj-horsco'); if (navigator.onLine !== false) { e && e.remove(); return } if (e || !document.body) return
    e = document.createElement('div'); e.id = 'nj-horsco'; e.textContent = 'HORS CONNEXION · TOUT EST GARDÉ, ÇA PARTIRA AU RETOUR DU RÉSEAU'
    e.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 58px);transform:translateX(-50%);z-index:2147483001;max-width:calc(100vw - 24px);padding:6px 12px;border-radius:12px;background:rgba(40,30,8,.92);border:1px solid #ffcf7a;color:#ffcf7a;font:700 9px "IBM Plex Mono",monospace;letter-spacing:.08em;text-align:center;pointer-events:none'
    document.body.appendChild(e) }
  addEventListener('online', b); addEventListener('offline', b); document.readyState === 'loading' ? addEventListener('DOMContentLoaded', b) : b()
} catch (e) { } })()
// MODE ESSAI, pour Lina : ?essai fait passer cet appareil dans un espace de test séparé, en se mettant à la place d'Evan.
// Rien de ce qui s'y fait n'arrive dans l'espace réel, et les notifications sont coupées. ?sortir-essai (ou le bouton QUITTER) remet tout comme avant.
const ESSAI_CLE = 'essai-claude-verification-2026'
;(() => { try { const q = new URLSearchParams(location.search), LS = localStorage
  const sortir = () => { const k = LS.getItem('nj-essai-cle'); k ? LS.setItem('nj-cle', k) : LS.removeItem('nj-cle'); const n = LS.getItem('nj-essai-notif'); n ? LS.setItem('nj-notif', n) : LS.removeItem('nj-notif'); LS.setItem('nj-who', 'lina'); for (const k of ['nj-essai', 'nj-essai-cle', 'nj-essai-notif', 'nj-magasin-ouvert', 'nj-trappe-ouverte', 'nj-vinyles-evan', 'nj-epices-evan', 'nj-cuisine-mot-evan']) LS.removeItem(k) }
  if (q.has('essai') && LS.getItem('nj-essai') !== '1' && LS.getItem('nj-who') !== 'evan') { LS.setItem('nj-essai-cle', LS.getItem('nj-cle') === ESSAI_CLE ? '' : (LS.getItem('nj-cle') || '')); LS.setItem('nj-essai-notif', LS.getItem('nj-notif') || ''); LS.setItem('nj-essai', '1'); LS.setItem('nj-cle', ESSAI_CLE); LS.setItem('nj-who', 'evan') }
  if (q.has('sortir-essai') && LS.getItem('nj-essai') === '1') sortir()
  if (LS.getItem('nj-essai') === '1') { LS.setItem('nj-notif', 'off'); if (LS.getItem('nj-cle') !== ESSAI_CLE) LS.setItem('nj-cle', ESSAI_CLE); window.__essaiSortir = () => { sortir(); location.href = location.pathname } }
} catch (e) { } })()
const WHO = (() => { try { return localStorage.getItem('nj-who') } catch (e) { return null } })()
const PAGES = [
  ['index.html', 'NOTRE ANNÉE', '年'],
  ['journal.html', 'LE FIL ROUGE', '赤い糸'],
  ['salle.html', 'LA LUNE', '月'],
  ['musique.html', 'SATURNE', '土星'],
  ['carnet.html', 'LES CONSTELLATIONS', '星座'],
  ['carte.html', 'NOS COORDONNÉES', '地図'],
  ['chambres.html', 'NOS CHAMBRES', '部屋'],
  ['vues.html', 'LES DEUX VUES', '景色'],
  ['titan.html', 'TITAN', '聴'],
  ['photos.html', 'NOS PHOTOS', '写真'],
  ['voiture.html', 'LA TERRE', '地球'],
  ['cabine.html', 'LA CABINE', '風の電話'],
  ['cadeaux.html', 'LE COFFRE', '宝']
]
const here = ({ 'interstellar.html': 'musique.html', 'comptoir.html': 'musique.html', 'musique-kissa.html': 'musique.html', 'ecrire.html': 'journal.html' })[location.pathname.split('/').pop()] || (location.pathname.split('/').pop() || 'index.html')
const css = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=IBM+Plex+Mono:wght@400;500;700&display=swap');
:root{--cx-bg:#04030c;--cx-vio:#6b4dff;--cx-vio2:#b49bff;--cx-red:#ff2a3a;--cx-moon:#ece8ff}
html{padding-left:env(safe-area-inset-left);padding-right:env(safe-area-inset-right)}
.cx-bar{position:fixed;left:0;right:0;top:0;z-index:2147483000;display:flex;align-items:center;justify-content:space-between;gap:18px;padding:calc(14px + env(safe-area-inset-top)) calc(22px + env(safe-area-inset-right)) 22px calc(22px + env(safe-area-inset-left));
  font:500 11px/1 'IBM Plex Mono',monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--cx-moon);
  background:linear-gradient(rgba(4,3,12,.82),rgba(4,3,12,0));pointer-events:none}
.cx-bar>*{pointer-events:auto}
.cx-bar a{color:inherit;text-decoration:none}
.cx-bar .cx-brand{display:flex;align-items:center;gap:10px;font-weight:700;white-space:nowrap}.cx-bar .cx-brand .cx-kj{margin-left:-2px}@media(max-width:420px){.cx-bar .cx-brand .cx-kj{display:none}}
.cx-bar .cx-brand i{width:22px;height:22px;background:url(sceau-96.png?v=1) center/contain no-repeat;filter:drop-shadow(0 0 6px rgba(255,42,58,.35))}
.cx-bar nav{display:flex;gap:16px;flex-wrap:wrap;justify-content:center}
.cx-bar nav a{opacity:.62;transition:opacity .2s,color .2s;padding:4px 0;border-bottom:1px solid transparent}
.cx-bar nav a:hover{opacity:1;color:var(--cx-vio2)}
.cx-bar nav a[aria-current=page]{opacity:1;border-bottom-color:var(--cx-red)}
.cx-bar .cx-clk{white-space:nowrap;opacity:.85}
.cx-who{background:none;border:1px solid rgba(236,232,255,.3);color:inherit;font:inherit;padding:6px 10px;cursor:pointer;white-space:nowrap}
.cx-who:hover{border-color:var(--cx-vio2);color:var(--cx-vio2)}
#cx-ask{position:fixed;inset:0;z-index:2147483600;display:flex;align-items:center;justify-content:center;background:rgba(4,3,12,.88);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);color:var(--cx-moon);font-family:'IBM Plex Mono',monospace}
#cx-ask .bx{text-align:center;padding:30px}
#cx-ask h2{margin:0 0 10px;font:900 clamp(30px,5vw,56px)/1 'Archivo',sans-serif;font-stretch:125%;text-transform:uppercase;letter-spacing:-.03em}
#cx-ask p{margin:0 0 26px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;opacity:.75}
#cx-ask .row{display:flex;gap:14px;justify-content:center;flex-wrap:wrap}
#cx-ask button{min-width:200px;padding:18px 22px;background:rgba(107,77,255,.12);border:1px solid rgba(180,155,255,.5);color:inherit;font:700 13px 'IBM Plex Mono',monospace;letter-spacing:.06em;cursor:pointer}
#cx-ask button:hover{background:var(--cx-vio);border-color:var(--cx-vio)}
#cx-ask button i{display:block;font-style:normal;font-weight:400;font-size:11px;opacity:.7;margin-top:6px}
.cx-code{opacity:.45;font-size:.9em;align-self:center;white-space:nowrap}
.cx-burger{background:none;border:1px solid rgba(236,232,255,.35);color:inherit;font:inherit;padding:6px 10px;cursor:pointer}
.cx-burger:hover{border-color:var(--cx-vio2);color:var(--cx-vio2)}
.cx-bar nav{display:none!important}
@media(max-width:900px){.cx-bar .cx-clk{display:none}}
/* la carte du ciel : le menu */
#cx-sky{position:fixed;inset:0;z-index:2147483500;background:radial-gradient(ellipse at 50% 50%,#120b33 0%,#04030c 70%);opacity:0;visibility:hidden;pointer-events:none;transition:opacity .22s,visibility 0s .22s;will-change:opacity;contain:strict;overflow:hidden;font-family:'IBM Plex Mono',monospace;color:var(--cx-moon)}
#cx-sky.on{opacity:1;visibility:visible;pointer-events:auto;transition:opacity .22s}
#cx-sky .sc{position:absolute;inset:0;overflow-x:hidden;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
#cx-sky .sc>svg{display:block;width:100%;height:100%}
#cx-sky .bd{cursor:pointer;outline:none}
#cx-sky .bd text{font:700 11px 'IBM Plex Mono',monospace;letter-spacing:.08em;fill:var(--cx-moon);text-anchor:middle;transition:fill .2s}
#cx-sky .bd text.nm{font:700 13px 'IBM Plex Mono',monospace;letter-spacing:.06em;text-anchor:start;fill:#fff}
#cx-sky .bd text.k{text-anchor:start!important;font:500 10px 'IBM Plex Mono',monospace;fill:rgba(180,155,255,.85);letter-spacing:.15em}
#cx-sky .bd:hover text,#cx-sky .bd:focus-visible text{fill:#ffcf7a}
#cx-sky .bd .hit{fill:transparent}
#cx-sky text.ln{font:700 9px 'IBM Plex Mono',monospace;letter-spacing:.1em;fill:#fff}
#cx-sky .bd.ferme{cursor:default}
#cx-sky .bd:hover text.nm{fill:#ffcf7a}
#cx-sky .bd.cur text:not(.k){fill:#ff5a68}
#cx-sky .orb{fill:none;stroke:rgba(180,155,255,.13);stroke-width:1}
#cx-sky .top{position:absolute;z-index:2;left:0;right:0;top:0;gap:12px;background:linear-gradient(#0b0722 75%,rgba(11,7,34,0));display:flex;justify-content:space-between;align-items:center;padding:calc(16px + env(safe-area-inset-top)) calc(22px + env(safe-area-inset-right)) 16px calc(22px + env(safe-area-inset-left));font:500 11px 'IBM Plex Mono',monospace;letter-spacing:.06em;text-transform:uppercase}
#cx-sky .top b{font:900 clamp(18px,2.4vw,26px)/1 'Archivo',sans-serif;font-stretch:125%;letter-spacing:-.01em;color:#fff}
#cx-sky .top button{background:none;border:1px solid rgba(236,232,255,.35);color:inherit;font:inherit;padding:8px 10px;cursor:pointer;white-space:nowrap}
#cx-sky .foot{position:absolute;left:0;right:0;bottom:calc(14px + env(safe-area-inset-bottom));text-align:center;font:500 10px 'IBM Plex Mono',monospace;letter-spacing:.12em;opacity:.5;text-transform:uppercase}
@keyframes cx-tw{50%{opacity:.25}}
/* les anciennes barres de chaque page sont remplacées par celle-ci */
/* la Terre : mêmes polices que le reste */
body[data-page=monde] .word{top:70px!important}
body[data-page=monde] .word h1,body[data-page=monde] .word h1 span{font-family:'Archivo',sans-serif!important;font-weight:900!important;font-stretch:125%;letter-spacing:-.04em;text-transform:uppercase}
body[data-page=monde] .note{font:500 11px/1.4 'IBM Plex Mono',monospace!important;text-transform:uppercase;letter-spacing:.04em}
body[data-page=monde] .tick b{font-family:'Archivo'!important;font-weight:900!important}
header.top,nav.pill,body>.top,.brand,#backRoom,body[data-page=monde] nav.nav{display:none!important}
`
if (window.top !== window) throw new Error('cosmos: page intégrée, pas de barre')
const st = document.createElement('style'); st.textContent = css + '@media(max-width:760px),(max-height:500px){.mark,.kanji{display:none!important}}'; document.head.appendChild(st)
const bar = document.createElement('div'); bar.className = 'cx-bar'
bar.innerHTML = `<a class="cx-brand" href="index.html"><i></i>AKAI ITO<span class="cx-kj">· 赤い糸</span></a>
<nav aria-label="Notre système">${PAGES.map(([h, t]) => `<a href="${h}"${h === here ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<span class="cx-code" title="Le même code chez nous deux, et on est dans le même espace">ESPACE ${(() => { try { return (localStorage.getItem('nj-cle') || '').slice(0, 4).toUpperCase() || '—' } catch (e) { return '—' } })()}</span></nav>
<span class="cx-clk"></span><button class="cx-who" type="button" title="Changer">${WHO === 'evan' ? 'EVAN · TOKYO' : WHO === 'lina' ? 'LINA · PARIS' : 'QUI ES-TU ?'}</button><button class="cx-burger" type="button" aria-label="Menu">MENU</button>`
document.body.appendChild(bar)
// venu du jeu : le bouton du nom ramène dans la ville
try { if (sessionStorage.getItem('nj-jeu-retour') === '1') { const w = bar.querySelector('.cx-who'), a = document.createElement('a'); a.className = 'cx-who'; a.href = 'jeu.html'; a.textContent = '↩ LA VILLE'; a.style.textDecoration = 'none'; w.replaceWith(a) } } catch (e) { }
/* ---------- le menu : une carte du ciel. Chaque page est un astre. ---------- */
// [page, nom, kanji, orbite (0 = centre, 1 = bord), angle en degrés, astre, autour de]
const SKY = [
  ['index.html', 'NOTRE ANNÉE', '年 · LE SOLEIL', 0, 0, 'soleil'],
  ['journal.html', 'LE FIL ROUGE', '赤い糸', .26, -35, 'comete'],
  ['voiture.html', 'LA TERRE', '地球 · NOS VOYAGES', .48, 150, 'terre'],
  ['salle.html', 'LA LUNE', '月 · FILMS', .085, -70, 'lune', 'voiture.html'],
  ['carte.html', 'NOS COORDONNÉES', '地図', .095, 55, 'satellite', 'voiture.html'],
  ['chambres.html', 'NOS CHAMBRES', '部屋', .46, 10, 'station'],
  ['musique.html', 'SATURNE', '土星 · LA MUSIQUE', .7, -115, 'saturne'],
  ['titan.html', 'TITAN', '聴 · ÉCOUTES', .09, 30, 'titan', 'musique.html'],
  ['vues.html', 'LES DEUX VUES', '景色', .7, 62, 'double'],
  ['photos.html', 'NOS PHOTOS', '写真', .9, 205, 'nebuleuse'],
  ['carnet.html', 'LES CONSTELLATIONS', '星座', .92, -40, 'constellation'],
  ['cadeaux.html', 'LE COFFRE', '宝', .9, 110, 'coffre'],
  ['cabine.html', 'LA CABINE', '風の電話', .6, 0, 'cabine'],
  ['cuisine.html', 'LA CUISINE', '台所', .6, 0, 'cuisine']
]
const sky = document.createElement('div'); sky.id = 'cx-sky'; sky.setAttribute('role', 'dialog'); sky.setAttribute('aria-label', 'Le plan')
sky.innerHTML = `<div class="sc"><svg aria-hidden="false"></svg></div><div class="top"><div><b>LE PLAN</b><span style="margin-left:8px;color:#ff5a68;font:500 11px 'IBM Plex Mono',monospace;letter-spacing:.12em">路線図</span><div style="margin-top:6px;opacity:.7">ESPACE ${(() => { try { return (localStorage.getItem('nj-cle') || '').slice(0, 4).toUpperCase() || '—' } catch (e) { return '—' } })()}</div></div><div style="display:flex;gap:8px"><button type="button" class="cx-bug">🐞 UN BUG ?</button><button type="button" aria-label="Fermer" class="cx-fermer">FERMER</button></div></div><div class="foot">TOUCHE UN ASTRE POUR T’Y POSER</div>`
document.body.appendChild(sky)
const SVGNS = 'http://www.w3.org/2000/svg'
function bodySvg(kind, r) {
  const g = { soleil: `<circle r="${r * 2.4}" fill="url(#cx-glow)"/><circle r="${r}" fill="url(#cx-sun)"/>`,
    comete: `<path d="M0 0 L${r * 5} ${-r * 2.2} L${r * 4.6} ${-r * .6} Z" fill="url(#cx-tail)"/><circle r="${r * .7}" fill="#ff4d5b"/><circle r="${r * 1.5}" fill="rgba(255,42,58,.18)"/>`,
    terre: `<circle r="${r * 1.35}" fill="rgba(110,170,255,.16)"/><circle r="${r}" fill="url(#cx-earth)"/><path d="M${-r * .5} ${-r * .3} q${r * .3} ${-r * .4} ${r * .6} ${-r * .1} q${r * .1} ${r * .4} ${-r * .3} ${r * .5} z M${r * .1} ${r * .2} q${r * .4} 0 ${r * .5} ${r * .4} q${-r * .3} ${r * .2} ${-r * .5} 0 z" fill="#5fa36a" opacity=".9"/>`,
    lune: `<circle r="${r}" fill="url(#cx-moon)"/>`,
    satellite: `<rect x="${-r * .35}" y="${-r * .35}" width="${r * .7}" height="${r * .7}" fill="#d8d2f0"/><rect x="${-r * 1.6}" y="${-r * .25}" width="${r}" height="${r * .5}" fill="#6b4dff"/><rect x="${r * .6}" y="${-r * .25}" width="${r}" height="${r * .5}" fill="#6b4dff"/>`,
    station: `<rect x="${-r * 1.4}" y="${-r * .18}" width="${r * 2.8}" height="${r * .36}" fill="#b8acec"/><rect x="${-r * .5}" y="${-r * .9}" width="${r}" height="${r * 1.8}" rx="${r * .4}" fill="#e6e1f4"/><circle r="${r * .22}" fill="#ffcf7a"/>`,
    saturne: `<ellipse rx="${r * 2.1}" ry="${r * .55}" fill="none" stroke="#e8d6a8" stroke-width="${r * .22}" opacity=".85" transform="rotate(-18)"/><circle r="${r}" fill="url(#cx-sat)"/><path d="M${-r * 2.1} 0 A${r * 2.1} ${r * .55} 0 0 0 ${r * 2.1} 0" fill="none" stroke="#e8d6a8" stroke-width="${r * .22}" transform="rotate(-18)"/>`,
    titan: `<circle r="${r}" fill="#e0a25a"/><circle r="${r * 1.3}" fill="rgba(224,162,90,.2)"/>`,
    double: `<circle cx="${-r * .9}" r="${r * .6}" fill="#fff"/><circle cx="${r * .9}" r="${r * .45}" fill="#b49bff"/><circle r="${r * 2}" fill="url(#cx-glow2)"/>`,
    nebuleuse: `<ellipse rx="${r * 2.2}" ry="${r * 1.3}" fill="url(#cx-neb)" transform="rotate(-25)"/><ellipse rx="${r * 1.2}" ry="${r * .8}" fill="url(#cx-neb2)" transform="rotate(30)"/>`,
    constellation: `<polyline points="${[[-1.6, .4], [-.8, -.5], [0, -.1], [.9, -.8], [1.6, .2], [.6, .9]].map(([x, y]) => x * r + ',' + y * r).join(' ')}" fill="none" stroke="rgba(180,155,255,.6)" stroke-width="1"/>${[[-1.6, .4], [-.8, -.5], [0, -.1], [.9, -.8], [1.6, .2], [.6, .9]].map(([x, y]) => `<circle cx="${x * r}" cy="${y * r}" r="${r * .16}" fill="#fff"/>`).join('')}`,
    cabine: `<path d="M${-r * 1.3} ${r * .2} q${r * .2} ${-r * .9} ${r * 1.1} ${-r * .8} q${r * .9} ${-r * .3} ${r * 1.4} ${r * .4} q${r * .2} ${r * .8} ${-r * .6} ${r * .9} q${-r * 1.2} ${r * .3} ${-r * 1.9} ${-r * .5}z" fill="#5d5a6e"/><circle cy="${-r * .95}" r="${r * 1.2}" fill="url(#cx-glow3)"/><rect x="${-r * .22}" y="${-r * 1.45}" width="${r * .44}" height="${r * .8}" fill="#fff6e0" stroke="#eef0ea" stroke-width="1"/>`,
    cuisine: `<circle r="${r * 1.9}" fill="url(#cx-glow3)"/><circle r="${r}" fill="#3a2f4f"/><path d="M${-r * .45} ${-r * .05} h${r * .9} v${r * .55} h${-r * .9}z M${-r * .55} ${-r * .05} L0 ${-r * .55} L${r * .55} ${-r * .05}z" fill="#ffcf7a"/>`,
    coffre: `<circle r="${r * 2}" fill="url(#cx-glow3)"/><path d="${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => { const a = i * Math.PI / 5 - Math.PI / 2, rr = i % 2 ? r * .45 : r; return (i ? 'L' : 'M') + (Math.cos(a) * rr).toFixed(1) + ' ' + (Math.sin(a) * rr).toFixed(1) }).join(' ')}Z" fill="#ffcf7a"/>` }
  return g[kind] || ''
}
let skyT0 = performance.now() - 40000
/* ---------- le plan du métro : chaque univers est une station ; ceux qui restent à débloquer sont « en construction » ---------- */
const LIGNES = [
  { k: 'F', nom: 'LIGNE DU FIL', kj: '赤い糸線', c: '#e8283a', st: ['journal.html', 'cabine.html', 'carnet.html', 'cadeaux.html'] },
  { k: 'S', nom: 'LIGNE DU SON', kj: '音線', c: '#f39700', st: ['musique.html', 'titan.html', 'salle.html'] },
  { k: 'V', nom: 'LIGNE DES VOYAGES', kj: '旅線', c: '#00a86b', st: ['voiture.html', 'carte.html', 'photos.html', 'vues.html'] },
  { k: 'M', nom: 'LIGNE DE LA MAISON', kj: '家線', c: '#9b7fe0', st: ['chambres.html', 'cuisine.html', 'studio.html', 'chambre-noire.html', null, null] }
]
const NOMS = Object.fromEntries(SKY.map(([h, n, kj]) => [h, [n, kj]])); NOMS['studio.html'] = ['LE STUDIO', '音楽室'] ; NOMS['chambre-noire.html'] = ['LA CHAMBRE NOIRE', '暗室']; NOMS['index.html'] = ['NOTRE ANNÉE', '年 · LE TERMINUS']
const ls1 = k => { try { return localStorage.getItem(k) === '1' } catch (e) { return false } }
function ouverte(h) { if (!h) return false; if (h === here) return true; if (h === 'cuisine.html') return cuisineVue() || !!window.__forceCuisine; if (h === 'studio.html') return WHO === 'lina' || ls1('nj-ouvert-studio'); if (h === 'chambre-noire.html') return WHO === 'lina' || ls1('nj-ouvert-chambre'); return true }
function drawSky() {
  const W = innerWidth, H = innerHeight, svg = sky.querySelector('svg'), tp = sky.querySelector('.top'), cs = getComputedStyle(tp)
  const sl = parseFloat(cs.paddingLeft) || 22, sr = parseFloat(cs.paddingRight) || 22, larg = Math.min(560, W - sl - sr), x0 = sl + (W - sl - sr - larg) / 2
  const XL = i => x0 + 16 + i * 15, LX = x0 + 16 + LIGNES.length * 15 + 22, top = tp.offsetHeight + 26, PAS = 66
  let y = top + 24, html = `<defs><linearGradient id="cx-fond" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#0b0722"/><stop offset="1" stop-color="#04030c"/></linearGradient></defs>`
  const hub = y, fin = [], st = []
  y += 58
  LIGNES.forEach((L, i) => {
    y += 14; st.push({ entete: L, y }); y += 26
    L.st.forEach((h, n) => { y += n ? PAS : 34; st.push({ L, i, h, n, y }) })
    fin[i] = y; y += 30
  })
  const HC = Math.max(H, y + 70 + (parseFloat(getComputedStyle(sky.querySelector('.foot')).bottom) || 14))
  svg.style.height = HC + 'px'; svg.setAttribute('viewBox', `0 0 ${W} ${HC}`); sky._hc = HC
  let sd = 5; const rnd = () => (sd = (sd * 9301 + 49297) % 233280) / 233280
  for (let i = 0; i < 40 * HC / H; i++) html += `<circle cx="${(rnd() * W) | 0}" cy="${(rnd() * HC) | 0}" r="${(rnd() * .9 + .3).toFixed(1)}" fill="#fff" opacity="${(rnd() * .35 + .1).toFixed(2)}"/>`
  // les lignes : elles partent du terminus et s'arrêtent à leur dernière station
  LIGNES.forEach((L, i) => { const ouv = L.st.filter(ouverte).length, last = st.filter(s => s.L === L), yo = ouv ? last[Math.max(0, L.st.findLastIndex ? L.st.findLastIndex(ouverte) : ouv - 1)].y : hub
    html += `<line x1="${XL(i)}" y1="${hub}" x2="${XL(i)}" y2="${yo}" stroke="${L.c}" stroke-width="7" stroke-linecap="round"/>`
    if (fin[i] > yo) html += `<line x1="${XL(i)}" y1="${yo}" x2="${XL(i)}" y2="${fin[i]}" stroke="${L.c}" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" opacity=".45"/>`
    html += `<line x1="${XL(i) - 7}" y1="${fin[i] + 12}" x2="${XL(i) + 7}" y2="${fin[i] + 12}" stroke="${L.c}" stroke-width="3" opacity="${fin[i] > yo ? .35 : 1}"/>` })
  // le terminus commun
  const hc = here === 'index.html'
  html += `<a class="bd${hc ? ' cur' : ''}" href="index.html" data-h="index.html" aria-label="NOTRE ANNÉE"><g class="mv" transform="translate(${XL(0) - 12} ${hub})"><rect class="hit" x="-6" y="-26" width="${W - x0 - 4}" height="52" fill="transparent"/><rect x="0" y="-13" width="${XL(LIGNES.length - 1) - XL(0) + 24}" height="26" rx="13" fill="#fff" stroke="#14102a" stroke-width="3"/>${hc ? `<rect x="-5" y="-18" width="${XL(LIGNES.length - 1) - XL(0) + 34}" height="36" rx="18" fill="none" stroke="#ff2a3a" stroke-width="1.5" stroke-dasharray="3 4"/>` : ''}<text x="${LX - XL(0) + 12}" y="-1" class="nm">NOTRE ANNÉE</text><text x="${LX - XL(0) + 12}" y="15" class="k">年 · LE TERMINUS${hc ? ' · <tspan fill="#ff5a68">現在地 TU ES ICI</tspan>' : ''}</text></g></a>`
  for (const s of st) {
    if (s.entete) { const L = s.entete, t = `${L.k} · ${L.nom} · ${L.kj}`, w = [...t].reduce((a, c) => a + (c.charCodeAt(0) > 0x2e80 ? 11 : 6.9), 0) + 22; html += `<g transform="translate(${LX} ${s.y})"><rect x="0" y="-11" width="${w}" height="20" rx="10" fill="${L.c}"/><text x="9" y="3" class="ln">${L.k} · ${L.nom} · ${L.kj}</text></g>`; continue }
    const { L, i, h, n } = s, ouv = ouverte(h), cur = h === here, code = L.k + String(n + 1).padStart(2, '0'), [nm, kj] = h ? NOMS[h] : ['', '']
    const corps = `<circle r="9" fill="${ouv ? '#fff' : '#1a1630'}" stroke="${ouv ? L.c : '#5a5670'}" stroke-width="4"${ouv ? '' : ' stroke-dasharray="3 3"'}/>${cur ? '<circle r="16" fill="none" stroke="#ff2a3a" stroke-width="1.5" stroke-dasharray="3 4"/>' : ''}`
    const etiq = ouv ? `<text x="${LX - XL(i)}" y="-1" class="nm">${nm}</text><text x="${LX - XL(i)}" y="15" class="k"><tspan class="cd" fill="${L.c}">${code}</tspan> · ${kj}${cur ? ' · <tspan fill="#ff5a68">現在地 TU ES ICI</tspan>' : ''}</text>`
      : `<text x="${LX - XL(i)}" y="-1" class="nm" style="fill:#6a6585">· · ·</text><text x="${LX - XL(i)}" y="15" class="k" style="fill:#6a6585">${code} · 工事中 · EN CONSTRUCTION</text>`
    if (ouv && h) html += `<a class="bd${cur ? ' cur' : ''}" href="${h}" data-h="${h}" aria-label="${nm}"><g class="mv" transform="translate(${XL(i)} ${s.y})"><rect class="hit" x="-${XL(i) - x0 + 4}" y="-${PAS / 2}" width="${W - x0 - 4}" height="${PAS}" fill="transparent"/>${corps}${etiq}</g></a>`
    else html += `<g class="bd ferme" data-h="${h || ''}" aria-label="en construction"><g class="mv" transform="translate(${XL(i)} ${s.y})">${corps}${etiq}</g></g>`
  }
  html += `<text x="${W / 2}" y="${HC - 26 - (parseFloat(getComputedStyle(sky.querySelector('.foot')).bottom) || 14)}" class="ft" style="font:500 10px 'IBM Plex Mono',monospace;letter-spacing:.12em;fill:rgba(236,232,255,.5);text-anchor:middle">TOUCHE UNE STATION POUR T’Y RENDRE</text>`
  svg.innerHTML = html; sky.querySelector('.foot').style.display = 'none'
}
// des places choisies à la main, pour que rien ne se chevauche (portrait et paysage)
const SPOTS = {
  v: { 'index.html': [50, 50], 'titan.html': [27, 17], 'musique.html': [73, 17], 'salle.html': [27, 28], 'carte.html': [73, 28], 'voiture.html': [27, 39], 'chambres.html': [73, 39], 'cabine.html': [16, 51], 'cuisine.html': [84, 51], 'vues.html': [27, 64], 'journal.html': [73, 64], 'photos.html': [27, 76], 'carnet.html': [73, 76], 'cadeaux.html': [50, 87] },
  h: { 'index.html': [50, 50], 'journal.html': [62, 72], 'voiture.html': [28, 40], 'salle.html': [13, 30], 'carte.html': [40, 22], 'chambres.html': [72, 58], 'musique.html': [80, 26], 'titan.html': [62, 16], 'vues.html': [36, 76], 'photos.html': [14, 64], 'carnet.html': [88, 76], 'cadeaux.html': [52, 90], 'cabine.html': [90, 46], 'cuisine.html': [68, 38] }
}
// en portrait : des rangées aérées, la carte défile si l'écran est court
const RANGS = [['titan.html', 'musique.html'], ['salle.html', 'carte.html'], ['voiture.html', 'chambres.html'], ['index.html'], ['cabine.html', 'cuisine.html'], ['vues.html', 'journal.html'], ['photos.html', 'carnet.html'], ['cadeaux.html']]
const RANGS4 = [['titan.html', 'musique.html', 'salle.html', 'carte.html'], ['index.html'], ['voiture.html', 'chambres.html', 'cabine.html', 'cuisine.html'], ['vues.html', 'journal.html', 'photos.html', 'carnet.html'], ['cadeaux.html']]
// les rangées servent sur téléphone (portrait, et paysage quand l'écran est bas) ; le grand écran garde la carte libre
const enRangs = () => innerWidth / innerHeight < 1.05 || innerHeight < 600
function layoutV() {
  const W = innerWidth, top = (sky.querySelector('.top')?.offsetHeight || 110) + 34, pos = {}; let y = top
  const sl = parseFloat(getComputedStyle(sky.querySelector('.top')).paddingLeft) || 22, sr = parseFloat(getComputedStyle(sky.querySelector('.top')).paddingRight) || 22, larg = W - sl - sr
  for (const r of (W >= 640 ? RANGS4 : RANGS)) { const haut = r[0] === 'index.html' ? 190 : 132; const cy = y + (r[0] === 'index.html' ? 70 : 34)
    r.forEach((h, i) => { pos[h] = [r.length === 1 ? W / 2 : sl + larg * (i + .5) / r.length, cy] }); y += haut }
  const bas = 70 + (parseFloat(getComputedStyle(sky.querySelector('.foot')).bottom) || 14)
  return { pos, top, h: Math.max(innerHeight, y + bas) }
}
function moveSky() { return
  const W = innerWidth, H = innerHeight, V = enRangs(), LV = V ? layoutV() : null, L = SPOTS.h, top = 110, bot = 50
  for (const [h, , , , , kind] of SKY) {
    const A = sky.querySelector(`[data-h="${h}"]`); if (!A) continue
    const [px, py] = V ? [0, 0] : L[h], x = V ? LV.pos[h][0] : W * px / 100, y = V ? LV.pos[h][1] : top + (H - top - bot) * py / 100
    A.firstChild.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`)
  }
}
let skyOn = false, skyW = 0, skyH = 0
// pendant que le menu est ouvert, les animations de la page derrière ralentissent fortement (4 images par seconde)
{ const raf = window.requestAnimationFrame.bind(window); window.__raf0 = raf; window.requestAnimationFrame = cb => window.__cxMenu ? setTimeout(() => raf(cb), 250) : raf(cb) }
// la carte est dessinée d'avance, quand la page ne fait rien : l'ouvrir est alors instantané
function readySky() { if (skyW !== innerWidth || skyH !== innerHeight) { skyW = innerWidth; skyH = innerHeight; drawSky() } }
function openSky(on) {
  skyOn = on; window.__cxMenu = on
  if (on) readySky()
  sky.classList.toggle('on', on)
  document.dispatchEvent(new CustomEvent('cx-menu', { detail: on }))   // les pages en 3D peuvent se mettre en pause
}
// la cachette de la carte du ciel : une fois sur trois, une comète la traverse ; il faut la toucher
let comT = 0
function comete() {
  clearTimeout(comT); sky.querySelector('.cx-com')?.remove()
  if (!skyOn || Math.random() > .34 || (window.__njHas && window.__njHas('comete'))) return
  comT = setTimeout(() => { if (!skyOn) return
    const c = document.createElement('button'); c.type = 'button'; c.className = 'cx-com'; c.setAttribute('aria-label', 'une comète')
    const y = 18 + Math.random() * 55, up = Math.random() < .5
    c.style.cssText = `position:absolute;z-index:5;top:${y}%;left:-12%;width:140px;height:44px;margin-top:-22px;border:0;padding:0;cursor:pointer;background:linear-gradient(90deg,rgba(180,210,255,0),rgba(180,210,255,.55) 80%,#fff 92%,rgba(255,255,255,0));border-radius:22px;clip-path:polygon(0 46%,92% 30%,100% 50%,92% 70%,0 54%);transform:rotate(${up ? -10 : 8}deg);transition:left 7s linear,top 7s linear`
    sky.appendChild(c); requestAnimationFrame(() => requestAnimationFrame(() => { c.style.left = '108%'; c.style.top = (y + (up ? -12 : 10)) + '%' }))
    setTimeout(() => c.remove(), 7300)
    c.onclick = e => { e.stopPropagation(); c.remove(); dispatchEvent(new CustomEvent('nj-secret', { detail: { sid: 'comete' } })) }
  }, 1500 + Math.random() * 3500)
}
document.addEventListener('cx-menu', e => { if (e.detail) comete(); else { clearTimeout(comT); sky.querySelector('.cx-com')?.remove() } })
;(window.requestIdleCallback || (f => setTimeout(f, 1500)))(() => readySky())
bar.querySelector('.cx-burger').addEventListener('pointerup', e => { e.preventDefault(); openSky(true) }); bar.querySelector('.cx-burger').onclick = () => { if (!skyOn) openSky(true) }
sky.querySelector('.cx-fermer').onclick = () => openSky(false)
sky.querySelector('.cx-bug').onclick = () => { openSky(false); import('./signaler.js?v=2').then(m => m.ouvrir(document.title.replace(/ — AKAI ITO$/, ''))).catch(() => { }) }
addEventListener('keydown', e => { if (e.key === 'Escape' && skyOn) openSky(false) })
addEventListener('resize', () => { if (skyOn) readySky() })
const hm = tz => new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(new Date())
const tick = () => { bar.querySelector('.cx-clk').textContent = `PARIS ${hm('Europe/Paris')} — TOKYO ${hm('Asia/Tokyo')}` }
tick(); setInterval(tick, 20000)
function askWho() {
  if (document.getElementById('cx-ask')) return
  const o = document.createElement('div'); o.id = 'cx-ask'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Qui es-tu ?')
  o.innerHTML = '<div class="bx"><h2>Qui es-tu ?</h2><p>Une seule fois sur cet appareil : les lettres et les capsules partent ainsi vers l’autre.</p><div class="row"><button data-w="lina" type="button">LINA<i>PARIS</i></button><button data-w="evan" type="button">EVAN<i>TOKYO</i></button></div></div>'
  o.querySelectorAll('button').forEach(b => b.onclick = () => { try { localStorage.setItem('nj-who', b.dataset.w) } catch (e) { } location.reload() })
  if (WHO) o.onclick = e => { if (e.target === o) o.remove() }
  document.body.appendChild(o)
}
bar.querySelector('.cx-who').onclick = askWho
if (WHO !== 'lina' && WHO !== 'evan') askWho()
/* ---------- la cuisine cachée : n'apparaît dans le ciel qu'une fois l'énigme de la buée résolue (Lina la voit toujours) ---------- */
function cuisineVue() { try { return WHO === 'lina' || localStorage.getItem('nj-cuisine') === '1' } catch (e) { return WHO === 'lina' } }
if (WHO === 'evan' && !/claudeusercontent|claude\.ai/.test(location.hostname)) import('./lib.js?v=19').then(async ({ store }) => { await store.ready; if (!store.db) return
  const ref = store.db.collection('reglages').doc('cuisine'), d = await ref.get().catch(() => null); if (!d) return
  if (d.ouvert && !cuisineVue()) { try { localStorage.setItem('nj-cuisine', '1') } catch (e) { } skyW = 0 }
  // l'indice de Lina : affiché une seule fois
  if (d.pret && !d.ouvert && d.indice && !d.indiceVu) {
    const o = document.createElement('div'); o.style.cssText = 'position:fixed;inset:0;z-index:2147483550;background:rgba(4,3,12,.86);display:grid;place-items:center;padding:24px'
    o.innerHTML = `<div style="max-width:420px;background:#0d0820;border:1px solid rgba(184,172,236,.3);border-radius:20px;padding:24px 22px;color:#ece8ff;font:400 18px/1.55 Archivo,sans-serif;text-transform:none;letter-spacing:0">
      <div style="font:500 11px 'IBM Plex Mono',monospace;letter-spacing:.14em;color:#b49bff;margin-bottom:12px">UN MOT DE LINA</div>
      <p style="margin:0 0 18px">Bon, je t’aide un peu. Fais comme Kerouac : prends la route. Puis fais ce qu’Orphée n’aurait jamais dû faire.</p>
      <button type="button" style="width:100%;padding:13px;border:0;border-radius:12px;background:#ff2a3a;color:#fff;font:700 12px 'IBM Plex Mono',monospace;letter-spacing:.12em;cursor:pointer">COMPRIS</button></div>`
    document.body.appendChild(o)
    const vu = async () => { o.remove(); try { await ref.set({ ...d, indiceVu: Date.now() }) } catch (e) { } }
    o.querySelector('button').onclick = vu; try { await ref.set({ ...d, indiceVu: Date.now() }) } catch (e) { }
  }
}).catch(() => { })

/* ---------- le côté Lina est fermé par un code à elle : Evan n'y a jamais accès ----------
   Le code est choisi par Lina (jamais affiché, jamais envoyé : seule son empreinte est gardée). Une fois entré, l'appareil s'en souvient. */
const linaHash = async t => Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode('akai-ito-lina:' + t)))).map(b => b.toString(16).padStart(2, '0')).join('')
function linaGate(H, neuf) {
  let g = document.getElementById('cx-lina'); if (!g) { g = document.createElement('div'); g.id = 'cx-lina'; document.body.appendChild(g) }
  g.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:#04030c;display:grid;place-items:center;padding:24px;overflow-y:auto'
  if (H === undefined) { g.innerHTML = ''; return }
  const inp = 'padding:13px 14px;border-radius:12px;border:1px solid rgba(184,172,236,.35);background:#140c2c;color:#fff;font:400 16px Archivo,sans-serif;width:100%;box-sizing:border-box'
  g.innerHTML = `<form style="width:100%;max-width:380px;color:#ece8ff;font:400 15px/1.5 Archivo,sans-serif;text-transform:none;letter-spacing:0">
    <div style="font:500 11px 'IBM Plex Mono',monospace;letter-spacing:.14em;color:#b49bff">LE CÔTÉ LINA</div>
    <h2 style="margin:6px 0 12px;font:900 28px/1 Archivo,sans-serif;font-stretch:125%;color:#fff;text-transform:uppercase">${neuf ? 'Choisis ton code' : 'Ton code'}</h2>
    <p style="margin:0 0 16px;color:rgba(236,232,255,.65)">${neuf ? 'Ce code ferme ton côté du site, sur tous les appareils. Choisis-en un qu’Evan ne peut pas deviner : il n’est ni affiché ni envoyé.' : 'Cet appareil doit te reconnaître une fois.'}</p>
    <input id="cxl1" type="password" autocomplete="${neuf ? 'new-password' : 'current-password'}" placeholder="${neuf ? 'Nouveau code' : 'Ton code'}" style="${inp}">
    ${neuf ? `<input id="cxl2" type="password" autocomplete="new-password" placeholder="Encore une fois" style="${inp};margin-top:10px">` : ''}
    <button type="submit" style="margin-top:12px;width:100%;padding:14px;border:0;border-radius:12px;background:#ff2a3a;color:#fff;font:700 12px 'IBM Plex Mono',monospace;letter-spacing:.1em;cursor:pointer">${neuf ? 'FERMER MON CÔTÉ AVEC CE CODE' : 'ENTRER'}</button>
    <div id="cxlm" style="min-height:20px;margin-top:10px;font:700 11px 'IBM Plex Mono',monospace;letter-spacing:.08em;color:#ff8a94"></div>
    <button type="button" id="cxle" style="margin-top:6px;width:100%;padding:12px;border:1px solid rgba(236,232,255,.3);border-radius:12px;background:none;color:#ece8ff;font:700 11px 'IBM Plex Mono',monospace;letter-spacing:.1em;cursor:pointer">JE SUIS EVAN</button></form>`
  g.querySelector('#cxle').onclick = () => { try { localStorage.setItem('nj-who', 'evan') } catch (e) { } location.reload() }
  g.querySelector('form').onsubmit = async e => { e.preventDefault(); const a = g.querySelector('#cxl1').value, m = g.querySelector('#cxlm')
    if (a.length < 4) { m.textContent = '4 CARACTÈRES AU MOINS'; return }
    if (neuf && a !== g.querySelector('#cxl2').value) { m.textContent = 'LES DEUX NE SONT PAS PAREILS'; return }
    const h = await linaHash(a)
    if (neuf) { try { const { store } = await import('./lib.js?v=19'); await store.ready; await store.db.collection('reglages').doc('lina').set({ h, at: Date.now() }) } catch (err) { m.textContent = 'ÉCHEC, RÉESSAIE'; return } }
    else if (h !== H) { m.textContent = 'CE N’EST PAS LE BON CODE'; g.querySelector('#cxl1').value = ''; return }
    try { localStorage.setItem('nj-lina-ok', h) } catch (err) { } g.remove() }
  setTimeout(() => { const i = g.querySelector('#cxl1'); i && i.focus() }, 100)
}
if (WHO === 'lina' && !/claudeusercontent|claude\.ai/.test(location.hostname)) {
  const ok = (() => { try { return localStorage.getItem('nj-lina-ok') } catch (e) { return null } })()
  if (!ok && (() => { try { return localStorage.getItem('nj-cle') } catch (e) { return null } })()) linaGate()   // écran noir tout de suite, rien ne s'affiche avant le code
  import('./lib.js?v=19').then(async ({ store }) => { await store.ready; if (!store.db) { document.getElementById('cx-lina')?.remove(); return }
    const d = await store.db.collection('reglages').doc('lina').get().catch(() => null), H = d && d.h
    if (!H) linaGate(null, true); else if (ok !== H) linaGate(H, false); else document.getElementById('cx-lina')?.remove() }).catch(() => { })
}
// la barre s'efface quand une fenêtre plein écran s'ouvre par-dessus la page (émetteur, ajout, etc.)
setInterval(() => {
  let cover = false
  for (const e of document.body.children) {
    if (e === bar || e.id === 'cx-ask' || e.id === 'nj-gate' || e.id === 'cx-sky') continue
    const s = getComputedStyle(e)
    if (s.position !== 'fixed' || s.pointerEvents === 'none' || s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .5 || !(+s.zIndex >= 55)) continue
    const r = e.getBoundingClientRect()
    if (r.width >= innerWidth * .95 && r.height >= innerHeight * .95) { cover = true; break }
  }
  bar.style.visibility = cover ? 'hidden' : ''
}, 300)

// le 4x4 de la Terre se télécharge en avance, quand le site ne fait rien, pour que l'arrivée soit rapide
if (!/voiture/.test(location.pathname) && !(navigator.connection && navigator.connection.saveData)) setTimeout(() => { const l = document.createElement('link'); l.rel = 'prefetch'; l.href = 'modeles/defender.glb?v=2'; l.as = 'fetch'; l.crossOrigin = 'anonymous'; document.head.appendChild(l) }, 9000)
// les secrets cachés dans le ciel du site (étoiles, énigmes, étoiles filantes)
if (window.self === window.top && !/pour-toi|mot-de-passe|nettoyage/.test(location.pathname)) { import('./secrets.js?v=20').catch(() => { }); import('./chat.js?v=14').catch(() => { }) }

// la bande du mode essai
if (window.__essaiSortir) { const b = document.createElement('div'); b.id = 'essai'; b.innerHTML = '<b>MODE ESSAI</b><span>Tu vois tout comme Evan. Lui ne voit rien, aucune notification.</span><button type="button" id="essaiU">TOUT DÉBLOQUER</button><button type="button" id="essaiQ">QUITTER</button>'
  b.style.cssText = 'position:fixed;z-index:99999;left:50%;transform:translateX(-50%);top:calc(env(safe-area-inset-top) + 52px);display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px 10px;max-width:calc(100vw - 16px);padding:6px 10px;border-radius:12px;background:#c8261e;color:#fff;font:600 10px/1.3 "IBM Plex Mono",monospace;letter-spacing:.04em;box-shadow:0 4px 18px rgba(0,0,0,.4);text-transform:none'
  const st = document.createElement('style'); st.textContent = '#essai button{border:1px solid rgba(255,255,255,.7);background:none;color:#fff;border-radius:10px;padding:4px 8px;font:700 10px "IBM Plex Mono",monospace;letter-spacing:.06em}#essai span{opacity:.9}'
  document.head.appendChild(st); (document.body ? Promise.resolve() : new Promise(r => addEventListener('DOMContentLoaded', r))).then(() => document.body.appendChild(b))
  b.querySelector('#essaiQ').onclick = () => window.__essaiSortir()
  b.querySelector('#essaiU').onclick = async () => { const bt = b.querySelector('#essaiU'); bt.disabled = true; bt.textContent = '…'
    try { const { store, add } = await import('./lib.js?v=19'); await store.ready; if (!store.db) throw 0
      await store.db.collection('reglages').doc('cuisine').update({ ouvert: true }).catch(() => store.db.collection('reglages').doc('cuisine').set({ ouvert: true }))
      for (const sid of ['love-supreme', 'countdown', 'epices', 'mojo', 'detroit-313', 'house', 'vitesse', 'round-midnight', 'nombre-or']) await add('trouvailles', { by: 'evan', sid, at: Date.now(), essai: true })
      try { localStorage.setItem('nj-cuisine', '1') } catch (e) { } bt.textContent = 'C’EST DÉBLOQUÉ'; setTimeout(() => location.reload(), 800) } catch (e) { bt.disabled = false; bt.textContent = 'RÉESSAIE' } } }

/* ---------- le déblocage de la cuisine : la page s'éloigne, la carte du ciel s'ouvre, on s'approche de la place vide, un nouvel astre s'allume ----------
   window.__revelerCuisine(apercu) ; ?apercu-cuisine (pour Lina seulement) la joue pour voir, sans rien débloquer. */
window.__revelerCuisine = (apercu = false, apres = 'cuisine.html') => { const RAF = window.__raf0 || window.requestAnimationFrame.bind(window)
  window.__forceCuisine = true; skyW = 0
  const flash = document.createElement('div'); flash.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:radial-gradient(circle at 50% 60%,rgba(255,246,220,.95),rgba(255,207,122,.6) 40%,rgba(4,3,12,0) 75%);opacity:0;transition:opacity .5s;pointer-events:none'; document.body.appendChild(flash)
  try { const x = new (window.AudioContext || window.webkitAudioContext)(); [392, 523.25, 659.25, 783.99].forEach((f, i) => { const t = x.currentTime + i * .12, o = x.createOscillator(), g = x.createGain(); o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.12, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + 1.2); o.connect(g); g.connect(x.destination); o.start(t); o.stop(t + 1.3) }); window.__revAC = x } catch (e) { }
  RAF(() => flash.style.opacity = '1')
  // 1. la page part en arrière, la carte du ciel arrive de très près
  setTimeout(() => { openSky(true); const A0 = sky.querySelector('[data-h="cuisine.html"]'); if (A0) A0.style.opacity = '0'
    sky.style.transition = 'none'; sky.style.transform = 'scale(2.4)'; RAF(() => { sky.style.transition = 'transform 1.6s cubic-bezier(.2,.8,.2,1), opacity .4s'; sky.style.transform = 'scale(1)'; flash.style.opacity = '0' }) }, 450)
  // 2. la caméra glisse jusqu'à la place de la cuisine
  setTimeout(() => { const svg = sky.querySelector('svg'), A = sky.querySelector('[data-h="cuisine.html"]'); if (!A) return; const m = /translate\(([\d.-]+) ([\d.-]+)\)/.exec(A.firstChild.getAttribute('transform') || ''), x = m ? +m[1] : innerWidth * .84, y = m ? +m[2] : innerHeight * .5, W = innerWidth, H = innerHeight
    y0 = Math.max(0, Math.min((sky._hc || H) - H, y - H / 2)); svg.style.height = H + 'px'; sky.querySelector('.sc').scrollTop = 0; const from = [0, y0, W, H], to = [x - W / 5, y - H / 5, W / 2.5, H / 2.5], ease = t => t < .5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
    const vb = (a, b, k) => svg.setAttribute('viewBox', a.map((v, i) => v + (b[i] - v) * ease(k)).join(' '))
    const t0 = performance.now(); const zoomIn = () => { const k = Math.min(1, (performance.now() - t0) / 1300); vb(from, to, k); if (k < 1) RAF(zoomIn); else allume() }; zoomIn()
    // 3. l'astre s'allume : des anneaux, des étincelles, il grossit puis se pose
    function allume() { const NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'g'); svg.appendChild(g)
      for (let i = 0; i < 3; i++) { const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 4); c.setAttribute('fill', 'none'); c.setAttribute('stroke', '#ffd45a'); c.setAttribute('stroke-width', 2.5); g.appendChild(c); c.animate([{ r: 4, opacity: 1, strokeWidth: 3 }, { r: 120, opacity: 0, strokeWidth: .5 }], { duration: 1400, delay: i * 260, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'forwards' }) }
      for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', 1.6); c.setAttribute('fill', i % 3 ? '#fff1c0' : '#ffd45a'); g.appendChild(c); const d = 40 + Math.random() * 50; c.animate([{ transform: 'translate(0,0)', opacity: 1 }, { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px)`, opacity: 0 }], { duration: 1100 + Math.random() * 500, easing: 'cubic-bezier(.1,.8,.3,1)', fill: 'forwards' }) }
      A.style.opacity = '1'; A.animate([{ transform: `translate(${x}px,${y}px) scale(0) translate(${-x}px,${-y}px)` }, { transform: `translate(${x}px,${y}px) scale(1.8) translate(${-x}px,${-y}px)`, offset: .6 }, { transform: `translate(${x}px,${y}px) scale(1) translate(${-x}px,${-y}px)` }], { duration: 1200, easing: 'cubic-bezier(.3,1.4,.5,1)' })
      try { const xx = window.__revAC; if (xx) [1046.5, 1318.5, 1568].forEach((f, i) => { const t = xx.currentTime + i * .09, o = xx.createOscillator(), gg = xx.createGain(); o.type = 'sine'; o.frequency.value = f; gg.gain.setValueAtTime(.1, t); gg.gain.exponentialRampToValueAtTime(.001, t + 1.6); o.connect(gg); gg.connect(xx.destination); o.start(t); o.stop(t + 1.7) }) } catch (e) { }
      // un petit badge « NOUVEAU » qui reste sur l'astre
      const bd = document.createElementNS(NS, 'g'); const bx = x > innerWidth * .7 ? x - 74 : x + 12; bd.innerHTML = `<rect x="${bx}" y="${y - 30}" width="62" height="16" rx="8" fill="#ff2a3a"/><text x="${bx + 31}" y="${y - 19}" text-anchor="middle" font-family="IBM Plex Mono,monospace" font-size="9" font-weight="700" fill="#fff" letter-spacing="1">NOUVEAU</text>`; bd.style.opacity = '0'; svg.appendChild(bd); setTimeout(() => bd.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 400, fill: 'forwards' }), 900)
      // 4. on recule pour voir tout le ciel, avec la cuisine à sa place
      setTimeout(() => { const t1 = performance.now(); const zoomOut = () => { const k = Math.min(1, (performance.now() - t1) / 1200); vb(to, from, k); if (k < 1) RAF(zoomOut); else msg() }; zoomOut() }, 1900) }
    function msg() { const b = document.createElement('div'); b.className = 'cx-rev'; b.style.cssText = 'position:absolute;left:50%;bottom:max(24px,env(safe-area-inset-bottom));transform:translate(-50%,20px);opacity:0;transition:all .6s;width:min(420px,calc(100vw - 32px));background:rgba(13,8,32,.92);border:1px solid rgba(255,212,90,.5);border-radius:18px;padding:16px 18px;text-align:center;color:#ece8ff;text-transform:none;letter-spacing:0;font:400 16px/1.45 Archivo,sans-serif;box-shadow:0 0 40px rgba(255,212,90,.2)'
      b.innerHTML = `<div style="font:700 10px 'IBM Plex Mono',monospace;letter-spacing:.16em;color:#ffd45a;margin-bottom:6px">UNE NOUVELLE STATION S’ALLUME</div><div style="font:900 22px Archivo;font-stretch:125%;color:#fff">LA CUISINE · 台所</div><p style="margin:8px 0 12px">Tu viens de débloquer un nouvel univers.</p>${apercu ? '<div style="font:600 10px \'IBM Plex Mono\',monospace;color:#ff8a8a">APERÇU · RIEN N’EST DÉBLOQUÉ POUR EVAN</div>' : ''}`
      sky.appendChild(b); RAF(() => { b.style.opacity = '1'; b.style.transform = 'translate(-50%,0)' })
      // 5. sans bouton : la caméra plonge dans l'astre et l'emmène dans la cuisine
      setTimeout(() => { b.style.opacity = '0'; const t2 = performance.now(), into = [x - 2, y - 2, 4, 4], fl = document.createElement('div'); fl.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:#fff6dc;opacity:0;transition:opacity .9s;pointer-events:none'; document.body.appendChild(fl)
        const dive = () => { const k = Math.min(1, (performance.now() - t2) / 1500), e2 = k * k * k; svg.setAttribute('viewBox', from.map((v, i) => v + (into[i] - v) * e2).join(' ')); if (k > .55) fl.style.opacity = '1'; if (k < 1) RAF(dive); else setTimeout(fin, 500) }; dive()
        function fin() { if (!apercu) { location.href = apres; return } b.remove(); openSky(false); window.__forceCuisine = false; skyW = 0; sky.style.transform = ''; svg.setAttribute('viewBox', from.join(' ')); fl.style.opacity = '0'; setTimeout(() => fl.remove(), 900); history.replaceState(null, '', location.pathname) } }, 3600) } }, 2100) }
if (/[?&]apercu-cuisine\b/.test(location.search) && (WHO === 'lina' || window.__essaiSortir)) setTimeout(() => window.__revelerCuisine(true), 900)

/* ---------- la cabine sonne : un message laissé et pas encore écouté s'annonce sur toutes les pages (sans notification), jusqu'à ce qu'on l'écoute ---------- */
if ((WHO === 'evan' || WHO === 'lina') && !/cabine\.html/.test(location.pathname) && !/claudeusercontent|claude\.ai/.test(location.hostname)) import('./lib.js?v=19').then(async ({ store, watch, NAME }) => {
  await store.ready; if (!store.db) return
  const peint = list => { const n = list.filter(c => c && !c.hidden && c.to === WHO && !c.ecoute).length; let e = document.getElementById('cx-sonne')
    if (!n || sessionStorage.getItem('cx-sonne-x') === String(n)) { e && e.remove(); return }
    if (!e) { e = document.createElement('a'); e.id = 'cx-sonne'; e.href = 'cabine.html'
      e.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top) + 62px);transform:translateX(-50%);z-index:2147482999;display:flex;align-items:center;gap:10px;width:min(360px,calc(100vw - 24px));box-sizing:border-box;padding:10px 12px 10px 14px;border-radius:16px;background:rgba(20,12,44,.97);border:1px solid #ff5a68;color:#fff;text-decoration:none;font:700 10px/1.3 "IBM Plex Mono",monospace;letter-spacing:.06em;box-shadow:0 8px 30px rgba(0,0,0,.5);animation:cxSonne 1.6s ease-in-out infinite alternate'
      const st = document.createElement('style'); st.textContent = '@keyframes cxSonne{from{box-shadow:0 0 0 0 rgba(255,90,104,.0)}to{box-shadow:0 0 0 6px rgba(255,90,104,.18)}}'; document.head.appendChild(st)
      document.body.appendChild(e) }
    e.innerHTML = `<span style="font-size:18px">📞</span><span style="flex:1">LA CABINE SONNE<br><span style="font-weight:500;color:#ffb3ba">${NAME[WHO === 'evan' ? 'lina' : 'evan']} t’a laissé ${n > 1 ? n + ' messages' : 'un message'}. Décroche →</span></span><button type="button" aria-label="Plus tard" style="margin-left:6px;background:none;border:0;color:#aaa;font-size:16px;cursor:pointer">×</button>`
    e.querySelector('button').onclick = ev => { ev.preventDefault(); ev.stopPropagation(); try { sessionStorage.setItem('cx-sonne-x', String(n)) } catch (x) { } e.remove() } }
  watch('appels', peint)
}).catch(() => { })

/* ---------- les annonces : un mot important (une nouveauté, une explication) reste affiché à chaque visite, sur n'importe quelle page,
   jusqu'à ce qu'on appuie sur « j'ai compris ». Avec une mauvaise connexion, il finit toujours par arriver. ---------- */
if ((WHO === 'evan' || WHO === 'lina') && !/claudeusercontent|claude\.ai/.test(location.hostname)) import('./lib.js?v=19').then(async ({ store, watch, update }) => {
  await store.ready; if (!store.db) return
  let vus = new Set()
  watch('annonces', list => { const a = list.filter(x => x && !x.hidden && x.to === WHO && !x.vu && !vus.has(x.id)).sort((p, q) => p.at - q.at)[0]; let e = document.getElementById('cx-annonce')
    if (!a) { e && e.remove(); return } if (e && e.dataset.id === a.id) return; e && e.remove()
    const esc = t => { const d = document.createElement('div'); d.textContent = t || ''; return d.innerHTML }
    e = document.createElement('div'); e.id = 'cx-annonce'; e.dataset.id = a.id
    e.style.cssText = 'position:fixed;inset:0;z-index:2147483550;display:grid;place-items:center;padding:20px;background:rgba(4,3,12,.72);backdrop-filter:blur(5px);-webkit-backdrop-filter:blur(5px)'
    e.innerHTML = `<div style="text-transform:none;letter-spacing:0;width:min(440px,100%);max-height:calc(100vh - 60px);overflow:auto;padding:22px 20px;border-radius:18px;background:#120b2c;border:1px solid rgba(255,140,190,.45);box-shadow:0 20px 60px rgba(0,0,0,.6);color:#ece8ff">
      <div style="font:500 10px 'IBM Plex Mono',monospace;letter-spacing:.14em;color:#ff9ac4;text-transform:uppercase">${esc(a.kicker || 'Un mot de Lina')}</div>
      <div style="margin:6px 0 12px;font:900 24px/1.05 Archivo,sans-serif;color:#fff">${esc(a.titre)}</div>
      <div style="font:400 15px/1.55 Archivo,sans-serif;white-space:pre-wrap">${esc(a.texte)}</div>
      ${a.lien ? `<a href="${esc(a.lien)}" style="display:block;margin-top:16px;padding:13px;border-radius:12px;background:#ff5f8f;color:#fff;text-align:center;text-decoration:none;font:700 11px 'IBM Plex Mono',monospace;letter-spacing:.08em">${esc(a.lienTexte || 'Y ALLER')}</a>` : ''}
      <button type="button" style="display:block;width:100%;margin-top:10px;padding:13px;border-radius:12px;border:1px solid rgba(255,255,255,.3);background:none;color:#fff;font:700 11px 'IBM Plex Mono',monospace;letter-spacing:.08em;cursor:pointer">J’AI COMPRIS</button></div>`
    document.body.appendChild(e)
    const ok = () => { vus.add(a.id); update('annonces', a.id, { vu: Date.now() }).catch(() => { }); e.remove() }
    e.querySelector('button').onclick = ok; const ln = e.querySelector('a'); if (ln) ln.addEventListener('click', () => { vus.add(a.id); update('annonces', a.id, { vu: Date.now() }).catch(() => { }) })
  })
}).catch(() => { })
