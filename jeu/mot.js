// Un mot de Lina, montré une seule fois du côté d'Evan (aperçu avec ?mot=1). Rien n'est envoyé, pas de notification.
const MOTS = [['nj-mot-1', 'Petit truc pour le jeu, ta partie s’enregistre toute seule sur ton téléphone, t’as rien à faire. Ouvre le toujours depuis l’icône sur ton écran d’accueil et pas depuis le lien, sinon ça repart sur une autre partie et tu vois pas nos sons ni nos photos. Si ça te demande le code c’est le même qu’avant. Et si ta connexion est mauvaise c’est pas grave, une fois chargé le jeu marche même sans réseau, y a juste la musique qui a besoin d’internet.'],
  ['nj-mot-2', 'Je t’ai prêté 3 livres, ils sont dans ta chambre.'],
  ['nj-mot-3', 'Va souffler ta bougie dans la cuisine.']]
const lu = k => { try { return localStorage.getItem(k) } catch (e) { return null } }
const ap = (location.search.match(/[?&]mot=(\d)\b/) || [])[1]
const file = ap ? [MOTS[+ap - 1]].filter(Boolean) : (lu('nj-who') !== 'lina' ? MOTS.filter(m => lu(m[0]) !== '1') : [])
if (!window.__NJ_VERIF && file.length) attendre()
function attendre() { const t = setInterval(() => { if (document.querySelector('[data-intro]')) return; clearInterval(t); setTimeout(montrer, 2500) }, 500) }
function montrer() {
  const m = file.shift(); if (!m) return
  const O = document.createElement('div')
  O.style.cssText = 'position:fixed;z-index:9000;top:calc(0px + env(safe-area-inset-top));bottom:calc(0px + env(safe-area-inset-bottom));left:calc(0px + env(safe-area-inset-left));right:calc(0px + env(safe-area-inset-right));display:flex;align-items:center;justify-content:center;padding:18px;background:#05040bcc;box-sizing:border-box;opacity:0;transition:opacity .5s'
  O.innerHTML = '<div style="max-width:420px;max-height:100%;overflow:auto;background:#f3f1ec;color:#1b1a1f;border-radius:14px;padding:20px 20px 16px;box-sizing:border-box"><small style="font:600 11px ui-monospace,monospace;letter-spacing:.12em;color:#888">UN MOT DE LINA</small><p style="font:400 16px/1.55 Georgia,serif;margin:12px 0 16px"></p><button type="button" style="display:block;width:100%;padding:12px;border-radius:10px;border:0;background:#1b1a1f;color:#fff;font:600 12px -apple-system,sans-serif;letter-spacing:.12em">OK</button></div>'
  O.querySelector('p').textContent = m[1]
  document.body.appendChild(O); requestAnimationFrame(() => O.style.opacity = '1')
  O.querySelector('button').onclick = () => { try { if (!ap) localStorage.setItem(m[0], '1') } catch (e) { } O.style.opacity = '0'; setTimeout(() => { O.remove(); montrer() }, 600) }
}
