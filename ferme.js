// Le site est fermé pour Evan (et tout appareil qui n'est pas celui de Lina).
// Pour rouvrir : mettre FERME à false. Lina garde l'accès, et peut voir l'écran de fermeture avec ?apercu-ferme
;(function () {
  var FERME = false
  var qui = null; try { if (location.search.indexOf('lina-5c95419743') >= 0) localStorage.setItem('nj-who', 'lina'); qui = localStorage.getItem('nj-who') } catch (e) { }
  // Le lien privé de Lina fait aussi sortir du mode essai (l'espace de test séparé) : sinon elle joue dans une autre base qu'Evan et ils ne se voient pas.
  try { var LS = localStorage; if (qui === 'lina' && location.search.indexOf('lina-') >= 0 && (LS.getItem('nj-essai') === '1' || LS.getItem('nj-cle') === 'essai-claude-verification-2026')) { var k = LS.getItem('nj-essai-cle'); if (k && k !== 'essai-claude-verification-2026') LS.setItem('nj-cle', k); else LS.removeItem('nj-cle'); var n = LS.getItem('nj-essai-notif'); if (n) LS.setItem('nj-notif', n); else LS.removeItem('nj-notif'); ['nj-essai', 'nj-essai-cle', 'nj-essai-notif'].forEach(function (x) { LS.removeItem(x) }) } } catch (e) { }
  var apercu = /apercu-ferme/.test(location.search)
  if (!FERME || window.__NJ_VERIF || (qui === 'lina' && !apercu)) return
  var css = 'html,body{background:#05040a!important;overflow:hidden!important}body>*:not(#nj-ferme){display:none!important}' +
    '#nj-ferme{position:fixed;inset:0;z-index:2147483647;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;background:#05040a;color:#f4f1ea;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);text-align:center}' +
    '#nj-ferme b{font:900 64px/1 serif;color:#ff2a3a;letter-spacing:.06em}#nj-ferme span{font:500 13px/1.5 -apple-system,Helvetica,sans-serif;letter-spacing:.06em;color:#bbb}'
  var st = document.createElement('style'); st.textContent = css; document.documentElement.appendChild(st)
  var poser = function () { if (document.getElementById('nj-ferme')) return; var d = document.createElement('div'); d.id = 'nj-ferme'; d.innerHTML = '<b>赤い糸</b><span>Fermé pour le moment.</span>'; (document.body || document.documentElement).appendChild(d); try { document.querySelectorAll('audio,video').forEach(function (m) { m.pause() }) } catch (e) { } }
  if (document.body) poser(); else document.addEventListener('DOMContentLoaded', poser)
  setInterval(poser, 2000)
})()
