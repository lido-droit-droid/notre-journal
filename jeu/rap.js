// Le rap dans le jeu : Future et Zukenee à la radio du métro et au mur du disquaire, un studio avec une boîte à rythmes 808 pour faire des beats trap,
// et des énigmes sur le rap, surtout celui d'Atlanta.
import { ctx, ALLER } from './moteur.js?v=1797012004'

export const RAP = [{ title: 'Mask Off', artist: 'Future' }, { title: 'March Madness', artist: 'Future' }, { title: 'Low Life', artist: 'Future' }, { title: 'Like That', artist: 'Future' }, { title: 'GAME WINNER', artist: 'Zukenee' }, { title: 'EAR BLEED', artist: 'Zukenee' }, { title: 'SGA', artist: 'Zukenee' }, { title: 'CUT YA HAND', artist: 'Zukenee' }]
Object.assign(ctx, { sonsRap: () => RAP.map(t => ({ id: 0, ...t, art: '' })) })

// ---------- le studio : un séquenceur de 16 pas, kick 808, caisse claire, charleston (avec les roulements trap), basse 808 ----------
const AC = () => ctx.ac && ctx.ac(), OUT = () => (ctx.master && ctx.master()) || AC().destination
const PISTES = [['808', 'basse 808'], ['KICK', 'grosse caisse'], ['CLAP', 'caisse claire'], ['HAT', 'charleston'], ['ROLL', 'roulement']]
function frappe(x, p, t, note = 0) { const g = x.createGain(); g.connect(OUT())
  if (p === 0) { const o = x.createOscillator(), d = x.createWaveShaper(), c = new Float32Array(256); for (let i = 0; i < 256; i++) { const v = i / 128 - 1; c[i] = Math.tanh(v * 2.5) } d.curve = c; o.frequency.setValueAtTime(55 * Math.pow(2, note / 12) * 1.8, t); o.frequency.exponentialRampToValueAtTime(55 * Math.pow(2, note / 12), t + .05); g.gain.setValueAtTime(.6, t); g.gain.exponentialRampToValueAtTime(.001, t + .9); o.connect(d); d.connect(g); o.start(t); o.stop(t + .95) }
  else if (p === 1) { const o = x.createOscillator(); o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(40, t + .12); g.gain.setValueAtTime(.8, t); g.gain.exponentialRampToValueAtTime(.001, t + .25); o.connect(g); o.start(t); o.stop(t + .3) }
  else { const n = x.createBufferSource(), len = p === 2 ? .22 : .05, b = x.createBuffer(1, x.sampleRate * len, x.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, p === 2 ? 2 : 4); n.buffer = b; const f = x.createBiquadFilter(); f.type = p === 2 ? 'bandpass' : 'highpass'; f.frequency.value = p === 2 ? 1800 : 7000; g.gain.value = p === 2 ? .5 : .22; n.connect(f); f.connect(g); n.start(t) } }
export function studio() { const x = AC(); if (!x) return; try { ctx.stopMusique && ctx.stopMusique() } catch (e) { }
  let G = (() => { try { return JSON.parse(localStorage.getItem('nj-beat')) } catch (e) { return null } })() || { bpm: 140, p: [[1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0], [1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0], [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0], [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0]] }
  const O = document.createElement('div'); O.id = 'studio808'; document.body.appendChild(O); requestAnimationFrame(() => O.classList.add('on'))
  let joue = false, pas = 0, prochain = 0, tim = null
  const dess = () => { O.innerHTML = `<div class="sx-tete"><button type="button" data-x>✕</button><div><small>スタジオ · LE STUDIO</small><b>La 808</b></div></div><p class="sx-aide">Le son d’Atlanta : une basse 808 qui tient longtemps, des charlestons serrés avec des roulements. Touche les cases, puis lance.</p>
    <div class="st-grille">${PISTES.map(([n, d], p) => `<div class="st-ligne"><span><b>${n}</b><small>${d}</small></span>${G.p[p].map((v, i) => `<button type="button" data-p="${p}" data-i="${i}" class="${v ? 'on' : ''} ${i % 4 === 0 ? 'temps' : ''}"></button>`).join('')}</div>`).join('')}</div>
    <div class="st-bas"><button type="button" class="gros" data-l>${joue ? '■ ARRÊTER' : '▶ LANCER'}</button><div class="lv-ligne">TEMPO <input type="number" id="stB" value="${G.bpm}" min="60" max="180"></div><button type="button" class="gros sec" data-z>EFFACER</button></div>`
    O.querySelector('[data-x]').onclick = () => { joue = false; clearInterval(tim); O.classList.remove('on'); setTimeout(() => O.remove(), 300); try { localStorage.setItem('nj-beat', JSON.stringify(G)) } catch (e) { } ctx.action('beat') }
    O.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { const p = +b.dataset.p, i = +b.dataset.i; G.p[p][i] = G.p[p][i] ? 0 : 1; b.classList.toggle('on'); if (G.p[p][i]) frappe(x, p, x.currentTime) })
    O.querySelector('#stB').onchange = e => G.bpm = Math.max(60, Math.min(180, +e.target.value || 140))
    O.querySelector('[data-z]').onclick = () => { G.p = G.p.map(l => l.map(() => 0)); dess() }
    O.querySelector('[data-l]').onclick = () => { joue = !joue; if (joue) { pas = 0; prochain = x.currentTime + .05; tim = setInterval(() => { const d = 60 / G.bpm / 4; while (prochain < x.currentTime + .12) { for (let p = 0; p < 5; p++) if (G.p[p][pas]) { if (p === 4) for (let r = 0; r < 4; r++) frappe(x, 3, prochain + r * d / 4); else frappe(x, p, prochain, p === 0 ? [0, 0, 3, -2][Math.floor(pas / 4)] : 0) } const c = O.querySelectorAll('.st-ligne')[0]; O.querySelectorAll('.st-grille button').forEach(b2 => b2.classList.toggle('lu', +b2.dataset.i === pas)); prochain += d; pas = (pas + 1) % 16 } }, 25) } else clearInterval(tim); dess() } }
  dess() }
Object.assign(ctx, { studio })

const faits = new WeakSet()
ALLER.push(L => { if (L.id !== 'disquaire' || faits.has(L.scene)) return; faits.add(L.scene); L.choses = L.choses || []
  L.choses.push({ x: 3.4, z: -1.2, r: 1.0, lab: 'LE STUDIO 808', act: studio }, { x: -3.4, z: -1.2, r: 1.0, lab: 'LE BAC RAP', act: () => ctx.dire(['Un bac à part, rangé par le disquaire : Future, de DS2 à We Don’t Trust You, et un vinyle sans pochette, juste « ZUKENEE » écrit au feutre, Atlanta.', 'Le disquaire : « Future et lui viennent de la même ville. Atlanta, c’est la capitale de la trap. »'], null, 'LE DISQUAIRE') }) })
