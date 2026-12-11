// SIGNALER UN PROBLÈME : une photo (capture d'écran), ce qui ne va pas, et tout le contexte technique joint automatiquement
// (la page, l'appareil, la taille de l'écran, la version du site, la connexion, les dernières erreurs). Lina est prévenue ;
// quand c'est corrigé, celui qui l'a signalé le voit dans sa liste.
import { store, add, update, watch, who, NAME, notify } from './lib.js?v=19'
import { compress } from './photos-lib.js?v=9'

const me = who(), $ = s => document.querySelector(s)
const esc = t => { const d = document.createElement('div'); d.textContent = t == null ? '' : String(t); return d.innerHTML }
const css = `#sg{position:fixed;inset:0;z-index:2147483600;background:rgba(4,3,12,.86);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);display:flex;justify-content:center;overflow:auto;-webkit-overflow-scrolling:touch}
#sg .in{text-transform:none;letter-spacing:0;width:min(560px,100%);padding:calc(18px + env(safe-area-inset-top)) 18px calc(30px + env(safe-area-inset-bottom));color:#ece8ff;font:400 15px/1.5 Archivo,sans-serif}
#sg h2{margin:0;font:900 24px/1.05 Archivo,sans-serif;color:#fff}#sg .k{font:500 10px 'IBM Plex Mono',monospace;letter-spacing:.12em;color:#b49bff;text-transform:uppercase}
#sg .hd{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:14px}#sg .x{flex:none;width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.3);background:none;color:#fff;font-size:16px}
#sg textarea{width:100%;min-height:120px;box-sizing:border-box;padding:12px;border-radius:12px;border:1px solid rgba(180,155,255,.35);background:#140c2c;color:#fff;font:400 16px/1.45 Archivo,sans-serif}
#sg .b{display:block;width:100%;margin-top:10px;padding:14px;border:0;border-radius:12px;background:#ff2a3a;color:#fff;font:700 12px 'IBM Plex Mono',monospace;letter-spacing:.08em;cursor:pointer}#sg .b.g{background:none;border:1px solid rgba(255,255,255,.3)}#sg .b:disabled{opacity:.4}
#sg .ph{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}#sg .ph img{width:76px;height:76px;object-fit:cover;border-radius:8px;border:1px solid rgba(255,255,255,.2)}
#sg .seg{display:flex;gap:6px;flex-wrap:wrap;margin:8px 0}#sg .seg button{padding:8px 10px;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:none;color:#fff;font:700 10px 'IBM Plex Mono',monospace;letter-spacing:.05em}#sg .seg button.on{background:#ffcf7a;color:#1a0a0a;border-color:#ffcf7a}
#sg .it{border-top:1px solid rgba(255,255,255,.12);padding:12px 0}#sg .it small{display:block;font:500 10px 'IBM Plex Mono',monospace;letter-spacing:.06em;color:#b49bff;text-transform:uppercase}#sg .ok{color:#7dff9a}#sg .it img{width:60px;height:60px;object-fit:cover;border-radius:6px;margin:6px 6px 0 0}
#sg .info{font:500 10px 'IBM Plex Mono',monospace;color:rgba(236,232,255,.55);margin-top:10px;white-space:pre-wrap;word-break:break-word}`
let BUGS = []
function contexte(page) {
  const c = navigator.connection || {}
  return { page, url: location.href.split('#')[0], version: localStorage.getItem('nj-ver') || '', appareil: navigator.userAgent, ecran: innerWidth + '×' + innerHeight + ' @' + (devicePixelRatio || 1),
    appli: matchMedia('(display-mode: standalone)').matches || navigator.standalone ? 'écran d’accueil' : 'navigateur', reseau: navigator.onLine === false ? 'hors connexion' : (c.effectiveType || '') + (c.downlink ? ' ' + c.downlink + ' Mb/s' : ''),
    erreurs: (window.__njErreurs || []).slice(-12) }
}
export function ouvrir(page = document.title, depart = []) {
  if (!document.getElementById('sg-css')) { const s = document.createElement('style'); s.id = 'sg-css'; s.textContent = css; document.head.appendChild(s) }
  document.getElementById('sg')?.remove()
  const el = document.createElement('div'); el.id = 'sg'; document.body.appendChild(el)
  const ctx = contexte(page), imgs = [...depart].filter(Boolean).slice(0, 4); let quoi = 'bug'
  const vue = () => { el.innerHTML = `<div class="in"><div class="hd"><div><div class="k">${esc(page)}</div><h2>Signaler un problème</h2></div><button class="x" type="button" aria-label="Fermer">✕</button></div>
    <div class="seg">${[['bug', 'Ça bug'], ['affichage', 'C’est mal affiché'], ['bloque', 'Je suis bloqué'], ['idee', 'Une idée']].map(([v, n]) => `<button type="button" data-v="${v}" class="${v === quoi ? 'on' : ''}">${n}</button>`).join('')}</div>
    <textarea id="sgT" placeholder="Dis ce qui se passe : ce que tu faisais, ce que tu voyais, ce qui aurait dû se passer…"></textarea>
    <div class="ph" id="sgP">${imgs.map(i => `<img src="${i}" alt="">`).join('')}</div>
    <button class="b g" type="button" id="sgA">📷 AJOUTER UNE CAPTURE D’ÉCRAN</button><input type="file" id="sgF" accept="image/*" multiple hidden>
    <button class="b" type="button" id="sgE">ENVOYER À ${esc(NAME[me === 'evan' ? 'lina' : 'evan']).toUpperCase()}</button>
    <div class="info">Joint automatiquement : la page, ton appareil, la taille de l’écran, la connexion${ctx.erreurs.length ? ', et ' + ctx.erreurs.length + ' erreur' + (ctx.erreurs.length > 1 ? 's' : '') + ' techniques' : ''}.</div>
    <div id="sgL"></div></div>`
    el.querySelector('.x').onclick = () => el.remove()
    el.querySelectorAll('.seg button').forEach(b => b.onclick = () => { quoi = b.dataset.v; el.querySelectorAll('.seg button').forEach(x => x.classList.toggle('on', x === b)) })
    el.querySelector('#sgA').onclick = () => el.querySelector('#sgF').click()
    el.querySelector('#sgF').onchange = async e => { for (const f of [...e.target.files].slice(0, 4 - imgs.length)) { try { const c = await compress(f); imgs.push(c.img) } catch (x) { } } const t = el.querySelector('#sgT').value; vue(); el.querySelector('#sgT').value = t }
    el.querySelector('#sgE').onclick = async () => { const texte = el.querySelector('#sgT').value.trim(); if (!texte && !imgs.length) return el.querySelector('#sgT').focus()
      const b = el.querySelector('#sgE'); b.disabled = true; b.textContent = '…'
      try { const ids = []; for (const im of imgs) { const r = store.db.collection('bugs_img').doc(); await r.set({ img: im, by: me, at: Date.now() }); ids.push(r.id) }
        await add('bugs', { by: me, quoi, texte, imgs: ids, ctx, etat: 'ouvert', at: Date.now() })
        notify({ title: '🐞 ' + NAME[me] + ' a signalé un problème', message: (texte || 'Avec une capture d’écran') .slice(0, 140) + ' · ' + page, tags: ['beetle'], page: ctx.url })
        el.querySelector('.in').innerHTML = `<div class="hd"><div><div class="k">${esc(page)}</div><h2>C’est envoyé</h2></div><button class="x" type="button" aria-label="Fermer">✕</button></div><p>Merci. ${esc(NAME[me === 'evan' ? 'lina' : 'evan'])} est prévenue, et tu verras ici quand ce sera corrigé.</p><div id="sgL"></div>`
        el.querySelector('.x').onclick = () => el.remove(); liste()
      } catch (x) { b.disabled = false; b.textContent = 'ÇA N’EST PAS PARTI · RÉESSAYER' } }
    liste() }
  vue()
}
// la liste des signalements : celui qui signale voit où ça en est ; Lina peut marquer « corrigé »
function liste() { const z = document.querySelector('#sgL'); if (!z) return
  const L = BUGS.filter(b => !b.hidden && (me === 'lina' || b.by === me)).sort((a, b) => b.at - a.at).slice(0, 30); if (!L.length) { z.innerHTML = ''; return }
  z.innerHTML = `<div class="k" style="margin-top:22px">${me === 'lina' ? 'Les signalements' : 'Ce que tu as signalé'}</div>` + L.map(b => `<div class="it"><small>${new Date(b.at).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })} · ${esc(NAME[b.by])} · ${esc(b.ctx?.page || '')} · ${b.etat === 'corrige' ? '<span class="ok">CORRIGÉ ✓</span>' : 'EN COURS'}</small>${esc(b.texte || '')}${b.reponse ? `<br><i style="color:#ffcf7a">${esc(b.reponse)}</i>` : ''}<div data-imgs="${(b.imgs || []).join(',')}"></div>${me === 'lina' && b.etat !== 'corrige' ? `<button class="b g" type="button" data-ok="${b.id}" style="margin-top:6px;padding:9px">MARQUER CORRIGÉ</button>` : ''}</div>`).join('')
  z.querySelectorAll('[data-ok]').forEach(x => x.onclick = () => update('bugs', x.dataset.ok, { etat: 'corrige', corrigeAt: Date.now() }))
  if (me === 'lina') z.querySelectorAll('[data-imgs]').forEach(async d => { for (const id of d.dataset.imgs.split(',').filter(Boolean)) { try { const r = await store.db.collection('bugs_img').doc(id).get(); if (r && r.img) { const i = document.createElement('img'); i.src = r.img; d.appendChild(i) } } catch (x) { } } }) }
store.ready.then(() => { if (store.db) watch('bugs', a => { BUGS = a; liste() }) })
