// Les énigmes de la cuisine, dans le jeu : les mêmes que sur le site, et on repart de là où on en était.
// Elles s'enregistrent comme sur le site (trouvailles { by, sid, at }), donc ce qui est trouvé ici l'est partout.
import { ctx } from './moteur.js?v=1797619980'

const SIDS = ['love-supreme', 'countdown', 'epices', 'mojo', 'detroit-313', 'house', 'vitesse', 'round-midnight']
const SEPT = SIDS.slice(0, 7)
const NOMS = { 'love-supreme': ['A Love Supreme', 'La bouilloire siffle quatre notes. Le feu a quatre boutons.'], countdown: ['Countdown', 'Le micro-ondes attend un temps. Un morceau de Coltrane dure exactement ce temps.'], epices: ['Le cycle des quintes', 'Les sept pots d’épices, dans un certain ordre.'], mojo: ['The Electrifying Mojo', 'La radio, sur la fréquence d’un DJ de Detroit.'], 'detroit-313': ['313', 'Le cadenas du carton de vinyles. L’indicatif de Detroit.'], house: ['Jack', 'La boîte à rythmes, le rythme de la house.'], vitesse: ['45 tours', 'Le disque du carton, à la bonne vitesse.'], 'round-midnight': ['Round Midnight', 'Monk attend minuit.'] }
let LIB = null; const lib = async () => LIB || (LIB = await import('../lib.js?v=19'))
let FOUND = new Set()
async function charger() { const a = await ctx.donnees('trouvailles'); if (a) FOUND = new Set(a.filter(f => f && f.sid && f.by === ctx.WHO).map(f => f.sid)); return FOUND }
const n = () => SIDS.filter(s => FOUND.has(s)).length
async function trouve(sid) { if (FOUND.has(sid)) return; FOUND.add(sid); try { await (await lib()).add('trouvailles', { by: ctx.WHO, sid, at: Date.now() }) } catch (e) { }
  ctx.banniere('台所 · ' + n() + ' / 8', NOMS[sid][0], 'quete'); ctx.gagner && ctx.gagner(15)
  if (SEPT.every(s => FOUND.has(s))) { try { localStorage.setItem('nj-magasin', '1') } catch (e) { } setTimeout(() => ctx.dire(['Les sept lumières au-dessus de la porte sont allumées. Le magasin est ouvert.']), 2500) } }

// le son
const AC = () => ctx.ac && ctx.ac()
function note(f, d = .35, v = .2, type = 'triangle') { const x = AC(); if (!x) return; const t = x.currentTime, o = x.createOscillator(), g = x.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .02); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(ctx.master ? ctx.master() || x.destination : x.destination); o.start(t); o.stop(t + d + .05) }
const KN = [349.23, 415.3, 466.16, 523.25]

export async function enigmesCuisine(onglet) {
  await charger()
  const { va } = ctx.panneau('台所 · LES ÉNIGMES DE LA CUISINE', [['liste', '✦ ' + n() + ' / 8'], ['feu', 'LE FEU'], ['micro', 'MICRO-ONDES'], ['disque', 'LE CARTON'], ['horloge', 'L’HORLOGE']], (k, C) => vues[k](C))
  if (onglet) va(onglet)
}
const ok = sid => FOUND.has(sid) ? '<p class="aide" style="color:#7dffb0">✓ Déjà trouvé.</p>' : ''
let KSEQ = [], MW = { left: 0, set: 0, run: false, iv: 0 }, RPM = 33, DISC = null, HM = [9, 15], CAD = [0, 0, 0]
const vues = {
  liste(C) { C.innerHTML = `<p class="aide">Les huit énigmes de la cuisine, les mêmes que sur le site. Ce que tu as déjà trouvé est gardé, tu reprends là où tu en étais.</p><div class="sons">${SIDS.map(s => `<div class="ligne" style="padding:10px 4px;border-bottom:1px solid #ffffff14"><b>${FOUND.has(s) ? '✓ ' + NOMS[s][0] : '✦ ???'}</b><br><small style="opacity:.8">${NOMS[s][1]}</small></div>`).join('')}</div>
    <p class="aide">Les épices, la radio et la boîte à rythmes sont dans la cuisine complète.</p><button type="button" class="gros sec" data-c>OUVRIR LA CUISINE COMPLÈTE</button>`
    C.querySelector('[data-c]').onclick = () => { ctx.fermerPanneau(); ctx.cuisine() } },
  feu(C) { C.innerHTML = `${ok('love-supreme')}<p class="aide">La bouilloire chauffe sur le feu. Le feu a quatre boutons, chacun a sa note.</p><button type="button" class="gros sec" data-b>ÉCOUTER LA BOUILLOIRE</button><div class="choix" style="justify-content:center;margin-top:14px">${KN.map((f, i) => `<button type="button" class="ped" data-k="${i}" style="width:64px;height:64px;border-radius:50%;background:#1a1a1a;border:2px solid #555;color:#fff;font:700 18px 'IBM Plex Mono'">${i + 1}</button>`).join('')}</div>`
    C.querySelector('[data-b]').onclick = () => [0, 1, 0, 2].forEach((i, j) => setTimeout(() => note(KN[i] * 2, .5, .12, 'sine'), j * 450))
    C.querySelectorAll('[data-k]').forEach(b => b.onclick = () => { const i = +b.dataset.k, now = Date.now(); note(KN[i]); KSEQ = KSEQ.filter(k => now - k.t < 6000).concat({ i, t: now }).slice(-4); if (KSEQ.map(k => k.i).join('') === '0102') { KSEQ = []; setTimeout(() => trouve('love-supreme').then(() => vues.feu(C)), 700) } }) },
  micro(C) { const txt = () => Math.floor(MW.left / 60) + ':' + String(MW.left % 60).padStart(2, '0')
    C.innerHTML = `${ok('countdown')}<div id="mwD" style="background:#0c1410;color:#7dffb0;font:700 54px 'IBM Plex Mono',monospace;text-align:center;border-radius:10px;padding:16px 0">${txt()}</div><div class="choix" style="justify-content:center;margin:12px 0">${[['+1 MIN', 60], ['+10 S', 10], ['+1 S', 1], ['−1 S', -1], ['ZÉRO', 0]].map(([l, v]) => `<button type="button" class="mot" data-v="${v}">${l}</button>`).join('')}</div><button type="button" class="gros" id="mwGo">${MW.run ? 'STOP' : 'DÉMARRER'}</button><p class="aide" id="mwM" style="text-align:center;min-height:1.4em">${MW.msg || ''}</p>`
    const maj = () => { const d = C.querySelector('#mwD'); if (d) { d.textContent = txt(); C.querySelector('#mwGo').textContent = MW.run ? 'STOP' : 'DÉMARRER'; const m = C.querySelector('#mwM'); if (m) m.textContent = MW.msg || '' } }
    C.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { if (MW.run) return; const v = +b.dataset.v; MW.left = v ? Math.max(0, MW.left + v) : 0; MW.pause = false; MW.msg = ''; note(900, .08, .1); maj() })
    C.querySelector('#mwGo').onclick = () => { if (MW.run) { MW.run = false; MW.pause = true; clearInterval(MW.iv); return maj() } if (!MW.left) return; if (!MW.pause) MW.set = MW.left; MW.pause = false; MW.msg = ''; MW.run = true; let last = Date.now(), acc = 0
      MW.iv = setInterval(() => { const t = Date.now(); acc += t - last; last = t; while (acc >= 1000 && MW.left > 0) { acc -= 1000; MW.left-- } if (MW.left <= 0) { clearInterval(MW.iv); MW.run = false; [0, .35, .7].forEach(d => setTimeout(() => note(1318.5, .25, .18), d * 1000)); const bon = MW.set >= 141 && MW.set <= 146; MW.msg = bon ? 'C’est la bonne durée.' : 'Ding. Rien d’autre ne se passe, ce n’est pas la bonne durée.'; if (bon) setTimeout(() => trouve('countdown'), 1200) /* 2:21 sur le vinyle d'origine, 2:25 ou 2:26 sur les rééditions et le streaming */ } maj() }, 200); maj() } },
  disque(C) { if (!FOUND.has('detroit-313')) { C.innerHTML = `<p class="aide">Un carton de vinyles fermé par un cadenas à trois chiffres.</p><div class="choix" style="justify-content:center">${CAD.map((v, i) => `<div style="text-align:center"><button type="button" class="mot" data-u="${i}">▲</button><div style="font:700 40px 'IBM Plex Mono';padding:6px 0">${v}</div><button type="button" class="mot" data-d="${i}">▼</button></div>`).join('')}</div>`
      C.querySelectorAll('[data-u],[data-d]').forEach(b => b.onclick = () => { const i = +(b.dataset.u ?? b.dataset.d); CAD[i] = (CAD[i] + (b.dataset.u != null ? 1 : 9)) % 10; note(900, .06, .1); if (CAD.join('') === '313') trouve('detroit-313').then(() => vues.disque(C)); else vues.disque(C) }); return }
    C.innerHTML = `${ok('vitesse')}<p class="aide">Le carton est ouvert. Un maxi sans pochette, l’étiquette rouge, sur la platine.</p><div class="choix" style="justify-content:center"><button type="button" class="mot ${RPM === 33 ? 'bon' : ''}" data-r="33">33 TOURS</button><button type="button" class="mot ${RPM === 45 ? 'bon' : ''}" data-r="45">45 TOURS</button></div><button type="button" class="gros" id="dP">${DISC ? '❚❚ ARRÊTER' : '▶ POSER LE DIAMANT'}</button><p class="aide" id="dM"></p>`
    C.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { RPM = +b.dataset.r; if (DISC) { DISC.stop(); DISC = null } vues.disque(C) })
    C.querySelector('#dP').onclick = () => { if (DISC) { DISC.stop(); DISC = null; return vues.disque(C) } DISC = jouer(RPM, bon => { DISC = null; if (bon) trouve('vitesse'); else { const m = C.querySelector('#dM'); if (m) m.textContent = 'Ça traîne, non ?' } if (C.isConnected) vues.disque(C) }); vues.disque(C) } },
  horloge(C) { if (!SEPT.every(s => FOUND.has(s))) { C.innerHTML = '<p class="aide">Une horloge. Elle avance. Elle se laissera régler quand les sept lumières au-dessus de la porte seront allumées.</p>'; return }
    C.innerHTML = `${ok('round-midnight')}<div class="papier"><p>Monk attend minuit.</p></div><div style="font:700 54px 'IBM Plex Mono';text-align:center;padding:12px 0" id="hT">${HM[0]}:${String(HM[1]).padStart(2, '0')}</div><div class="choix" style="justify-content:center">${[['− HEURE', 'h', -1], ['+ HEURE', 'h', 1], ['− 5 MIN', 'm', -5], ['+ 5 MIN', 'm', 5]].map(([l, t, v]) => `<button type="button" class="mot" data-${t}="${v}">${l}</button>`).join('')}</div>`
    const chk = () => { C.querySelector('#hT').textContent = HM[0] + ':' + String(HM[1]).padStart(2, '0'); if (HM[0] === 12 && HM[1] === 0) setTimeout(() => { for (let k = 0; k < 12; k++) setTimeout(() => note(k % 2 ? 784 : 659.25, .6, .12), k * 260); setTimeout(() => trouve('round-midnight'), 12 * 260 + 600) }, 900) }
    C.querySelectorAll('[data-h]').forEach(b => b.onclick = () => { HM[0] = ((HM[0] - 1 + +b.dataset.h + 12) % 12) + 1; note(900, .06, .1); chk() })
    C.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { HM[1] = (HM[1] + +b.dataset.m + 60) % 60; note(1100, .06, .1); chk() }) }
}
// le maxi : une boucle house, qui traîne à 33 tours
function jouer(rpm, fin) { const x = AC(); if (!x) { setTimeout(() => fin(rpm === 45), 500); return { stop() { } } } const r = rpm / 45, out = x.createGain(); out.gain.value = .8; out.connect(ctx.master ? ctx.master() || x.destination : x.destination); const t0 = x.currentTime + .1, beat = .5 / r
  for (let b = 0; b < 32; b++) { const t = t0 + b * beat, o = x.createOscillator(), g = x.createGain(); o.frequency.setValueAtTime(150 * r, t); o.frequency.exponentialRampToValueAtTime(45 * r, t + .12); g.gain.setValueAtTime(.8, t); g.gain.exponentialRampToValueAtTime(.001, t + .3); o.connect(g); g.connect(out); o.start(t); o.stop(t + .32)
    if (b % 2) { const c = x.createOscillator(), cg = x.createGain(); c.type = 'sawtooth'; c.frequency.value = [220, 174.61, 196, 164.81][Math.floor(b / 8) % 4] * r; cg.gain.setValueAtTime(.05, t + beat / 2); cg.gain.exponentialRampToValueAtTime(.001, t + beat / 2 + .2); c.connect(cg); cg.connect(out); c.start(t + beat / 2); c.stop(t + beat / 2 + .25) } }
  const id = setTimeout(() => fin(rpm === 45), (32 * beat + .4) * 1000); return { stop() { clearTimeout(id); out.disconnect() } } }

Object.assign(ctx, { enigmesCuisine })
