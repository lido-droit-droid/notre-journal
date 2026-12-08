// Notre système : une seule barre de navigation et un seul style pour tout le site.
// Histoire : son année au Japon = un tour de la Terre autour du Soleil.
//   Notre année (le Soleil, l'accueil) · Le fil rouge (nos lettres)
//   La Lune (la salle de cinéma) · Saturne (la musique) · Les constellations (le carnet) · Nos adresses (la carte)
// qui est devant l'écran : demandé une seule fois par appareil, pour que le site marche dans les deux sens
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
  ['voiture.html', 'LE 4x4', '旅'],
  ['cadeaux.html', 'LE COFFRE', '宝']
]
const here = ({ 'interstellar.html': 'musique.html', 'comptoir.html': 'musique.html', 'musique-kissa.html': 'musique.html', 'ecrire.html': 'journal.html' })[location.pathname.split('/').pop()] || (location.pathname.split('/').pop() || 'index.html')
const css = `
@import url('https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=IBM+Plex+Mono:wght@400;500;700&display=swap');
:root{--cx-bg:#04030c;--cx-vio:#6b4dff;--cx-vio2:#b49bff;--cx-red:#ff2a3a;--cx-moon:#ece8ff}
.cx-bar{position:fixed;left:0;right:0;top:0;z-index:2147483000;display:flex;align-items:center;justify-content:space-between;gap:18px;padding:14px 22px 22px;
  font:500 11px/1 'IBM Plex Mono',monospace;letter-spacing:.04em;text-transform:uppercase;color:var(--cx-moon);
  background:linear-gradient(rgba(4,3,12,.82),rgba(4,3,12,0));pointer-events:none}
.cx-bar>*{pointer-events:auto}
.cx-bar a{color:inherit;text-decoration:none}
.cx-bar .cx-brand{display:flex;align-items:center;gap:10px;font-weight:700}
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
.cx-burger{display:none;background:none;border:1px solid rgba(236,232,255,.35);color:inherit;font:inherit;padding:6px 10px;cursor:pointer}
@media(max-width:900px){.cx-bar nav{display:none;position:fixed;left:12px;right:12px;top:52px;flex-direction:column;gap:0;padding:8px;background:rgba(8,6,20,.94);border:1px solid rgba(180,155,255,.3)}
  .cx-bar nav.on{display:flex}.cx-bar nav a{padding:12px 8px}.cx-burger{display:block}.cx-bar .cx-clk{display:none}}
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
bar.innerHTML = `<a class="cx-brand" href="index.html"><i></i>AKAI ITO · 赤い糸</a>
<nav aria-label="Notre système">${PAGES.map(([h, t]) => `<a href="${h}"${h === here ? ' aria-current="page"' : ''}>${t}</a>`).join('')}<span class="cx-code" title="Le même code chez vous deux = vous êtes dans le même espace">ESPACE ${(() => { try { return (localStorage.getItem('nj-cle') || '').slice(0, 4).toUpperCase() || '—' } catch (e) { return '—' } })()}</span></nav>
<span class="cx-clk"></span><button class="cx-who" type="button" title="Changer">${WHO === 'evan' ? 'EVAN · TOKYO' : WHO === 'lina' ? 'LINA · PARIS' : 'QUI ES-TU ?'}</button><button class="cx-burger" type="button" aria-label="Menu">MENU</button>`
document.body.appendChild(bar)
bar.querySelector('.cx-burger').onclick = () => bar.querySelector('nav').classList.toggle('on')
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
// la barre s'efface quand une fenêtre plein écran s'ouvre par-dessus la page (émetteur, ajout, etc.)
setInterval(() => {
  let cover = false
  for (const e of document.body.children) {
    if (e === bar || e.id === 'cx-ask' || e.id === 'nj-gate') continue
    const s = getComputedStyle(e)
    if (s.position !== 'fixed' || s.pointerEvents === 'none' || s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .5 || !(+s.zIndex >= 55)) continue
    const r = e.getBoundingClientRect()
    if (r.width >= innerWidth * .95 && r.height >= innerHeight * .95) { cover = true; break }
  }
  bar.style.visibility = cover ? 'hidden' : ''
}, 300)

// les secrets cachés dans le ciel du site (étoiles, énigmes, étoiles filantes)
if (window.self === window.top && !/pour-toi|mot-de-passe|nettoyage/.test(location.pathname)) { import('./secrets.js?v=4').catch(() => { }); import('./chat.js?v=4').catch(() => { }) }
