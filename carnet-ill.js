// Dessins à la main dans le carnet : un dessin qui tremble pour chaque rubrique, et quelques doodles sur la couverture.
import { draw } from './illus.js'
const MAP = { capsule: 'capsule', bocal: 'bocal', ciel: 'ciel', retour: 'retour', avion: 'avion', cassette: 'cassette', polaroid: 'polaroid', timbres: 'timbres', question: 'question', exquis: 'exquis', calendrier: 'calendrier', pense: 'pense', bonnenuit: 'bonnenuit', meteo: 'meteo', sons: 'sons' }
const st = document.createElement('style'); st.textContent = `
.rub-ill{width:clamp(110px,11vw,170px);aspect-ratio:1;margin:6px 0 -4px -10px;transform:rotate(-3deg)}
.rub-ill .il{width:100%;height:100%}
.rub:nth-of-type(even) .rub-ill{transform:rotate(3deg)}
.hero-ill{position:absolute;pointer-events:none;width:clamp(70px,8vw,120px);aspect-ratio:1}
.hero-ill .il{width:100%;height:100%}

.chap-ill{display:inline-block;width:clamp(56px,6vw,90px);aspect-ratio:1;vertical-align:middle;margin-left:14px}
.chap-ill .il{width:100%;height:100%}`
document.head.appendChild(st)
for (const sec of document.querySelectorAll('section.rub')) {
  const k = MAP[sec.id]; const hd = sec.querySelector('.hd'); if (!k || !hd || hd.querySelector('.rub-ill')) continue
  const d = document.createElement('div'); d.className = 'rub-ill'; d.innerHTML = draw(k, { cls: 'il-wig' }); hd.insertBefore(d, hd.querySelector('h3'))
}
const hero = document.querySelector('.hero')
if (hero) { hero.style.position = 'relative'; [['enveloppe', '62%', '8%', -8], ['coeur', '88%', '14%', 10], ['plume', '4%', '72%', -6], ['etoile', '50%', '78%', 0]].forEach(([k, l, t, r]) => { const d = document.createElement('div'); d.className = 'hero-ill'; d.style.left = l; d.style.top = t; d.style.transform = `rotate(${r}deg)`; d.innerHTML = draw(k, { cls: 'il-wig' }); hero.appendChild(d) }) }
const CH = ['bocal', 'enveloppe', 'coeur', 'bonnenuit']
document.querySelectorAll('.chap h2').forEach((h, i) => { const d = document.createElement('span'); d.className = 'chap-ill'; d.innerHTML = draw(CH[i % CH.length]); h.after(d) })
