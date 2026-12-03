// Stickers façon « die-cut » (contour blanc), doodles au feutre et lettres découpées.
const W = (inner, vb = '0 0 100 100') => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g stroke="#fff" stroke-width="9" stroke-linejoin="round" fill="#fff">${inner}</g>${inner}</svg>`
const petals = (n, r, d, c) => Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 - Math.PI / 2; return `<circle cx="${50 + Math.cos(a) * d}" cy="${50 + Math.sin(a) * d}" r="${r}" fill="${c}"/>` }).join('')
const starPts = (cx, cy, R, r, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * Math.PI * 2 - Math.PI / 2, q = i % 2 ? r : R; return `${(cx + Math.cos(a) * q).toFixed(1)},${(cy + Math.sin(a) * q).toFixed(1)}` }).join(' ')

export const STICKERS = {
  fleur: (c = '#f08a5d', k = '#f7d154') => W(petals(5, 19, 24, c) + `<circle cx="50" cy="50" r="14" fill="${k}"/><circle cx="46" cy="46" r="4" fill="#fff" opacity=".6"/>`),
  fleur2: (c = '#4aa3c9', k = '#f3eadb') => W(petals(6, 15, 25, c) + `<circle cx="50" cy="50" r="12" fill="${k}"/>`),
  etoile: (c = '#f6c945') => W(`<polygon points="${starPts(50, 52, 44, 19)}" fill="${c}"/><polygon points="${starPts(44, 44, 9, 4, 4)}" fill="#fff" opacity=".7"/>`),
  coeur: (c = '#e8566c') => W(`<path d="M50 86 C10 58 8 30 28 20 C40 14 50 24 50 32 C50 24 60 14 72 20 C92 30 90 58 50 86Z" fill="${c}"/><ellipse cx="34" cy="34" rx="7" ry="4" fill="#fff" opacity=".55" transform="rotate(-35 34 34)"/>`),
  sakura: (c = '#f4a7bb') => W(Array.from({ length: 5 }, (_, i) => `<path transform="rotate(${i * 72} 50 50)" d="M50 50 C38 36 38 16 46 10 L50 16 L54 10 C62 16 62 36 50 50Z" fill="${c}"/>`).join('') + `<circle cx="50" cy="50" r="6" fill="#d9536f"/>`),
  eiffel: () => W(`<path d="M50 6 L54 30 L60 54 L74 92 L62 92 Q50 70 38 92 L26 92 L40 54 L46 30Z" fill="#7b5a3a"/><rect x="38" y="52" width="24" height="5" fill="#5e4329"/><rect x="45" y="29" width="10" height="4" fill="#5e4329"/>`),
  fuji: () => W(`<path d="M6 82 L40 26 Q50 16 60 26 L94 82Z" fill="#4c6fa8"/><path d="M33 38 L40 26 Q50 16 60 26 L67 38 L60 34 L54 42 L48 34 L41 42Z" fill="#fff"/><circle cx="78" cy="22" r="10" fill="#e8563f"/>`),
  avion: (c = '#5b8fd1') => W(`<path d="M8 52 L92 20 L60 88 L50 60Z" fill="${c}"/><path d="M50 60 L92 20 L40 70Z" fill="#3c6aa8"/>`),
  taiyaki: () => W(`<path d="M10 50 Q30 22 62 28 L84 14 L80 40 L94 52 L80 62 L84 88 L62 72 Q30 80 10 50Z" fill="#d79a4a"/><circle cx="26" cy="44" r="4" fill="#3a2414"/><path d="M38 40 Q46 50 38 60 M50 38 Q58 50 50 62" stroke="#a86b2a" stroke-width="3" fill="none"/>`),
  onigiri: () => W(`<path d="M50 10 Q66 12 84 60 Q92 86 50 88 Q8 86 16 60 Q34 12 50 10Z" fill="#fbfaf6"/><rect x="34" y="58" width="32" height="30" rx="3" fill="#24302a"/>`),
  croissant: () => W(`<path d="M10 66 Q24 28 50 26 Q76 28 90 66 Q76 58 70 64 Q60 50 50 62 Q40 50 30 64 Q24 58 10 66Z" fill="#e2a24f"/><path d="M30 64 Q40 44 50 62 Q60 44 70 64" stroke="#b7752e" stroke-width="3" fill="none"/>`),
  bouton: (c = '#f7d154') => W(`<circle cx="50" cy="50" r="40" fill="${c}"/><circle cx="50" cy="50" r="32" fill="none" stroke="rgba(0,0,0,.12)" stroke-width="3"/>${[[40, 40], [60, 40], [40, 60], [60, 60]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="rgba(0,0,0,.35)"/>`).join('')}`)
}

// doodles au trait (sans contour blanc)
export const DOODLE = {
  soleil: `<svg viewBox="0 0 160 160" fill="none" stroke="#1b1714" stroke-width="3.2" stroke-linecap="round" aria-hidden="true"><path d="M80 118 C46 92 40 64 56 54 C68 47 78 56 80 66 C82 56 92 47 104 54 C120 64 114 92 80 118Z"/><path d="M68 76 q4 -5 8 0 M86 76 q4 -5 8 0 M70 90 q10 9 20 0"/>${Array.from({ length: 16 }, (_, i) => { const a = i / 16 * Math.PI * 2, r1 = 58, r2 = 70 + (i % 2) * 8; return `<path d="M${80 + Math.cos(a) * r1} ${84 + Math.sin(a) * r1} L${80 + Math.cos(a) * r2} ${84 + Math.sin(a) * r2}"/>` }).join('')}</svg>`,
  fleche: (c = '#ef7fa7') => `<svg viewBox="0 0 200 120" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 20 C40 0 60 40 40 52 C20 64 30 20 70 30 C110 40 80 80 66 74 C52 68 90 40 130 60 C150 70 160 84 176 96"/><path d="M150 98 L178 98 L172 72"/></svg>`,
  boucle: (c = '#ef7fa7') => `<svg viewBox="0 0 120 220" fill="none" stroke="${c}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M70 10 C30 20 30 60 60 60 C90 60 80 20 56 30 C30 42 40 90 70 96 C96 100 92 62 66 70 C40 78 44 130 50 190"/><path d="M28 168 L50 196 L74 170"/></svg>`,
  etoiles: `<svg viewBox="0 0 80 80" fill="#1b1714" aria-hidden="true"><polygon points="${starPts(26, 30, 14, 4, 4)}"/><polygon points="${starPts(58, 54, 9, 3, 4)}"/><polygon points="${starPts(60, 16, 6, 2, 4)}"/></svg>`,
  coeurTrait: (c = '#1b1714') => `<svg viewBox="0 0 100 100" fill="none" stroke="${c}" stroke-width="4" stroke-linecap="round" aria-hidden="true"><path d="M50 82 C14 58 12 32 30 24 C42 18 50 28 50 36 C50 28 58 18 70 24 C88 32 86 58 50 82Z"/></svg>`,
  pointilles: `<svg viewBox="0 0 400 60" fill="none" stroke="#1b1714" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round" aria-hidden="true"><path d="M6 50 C120 -10 280 -10 394 40"/></svg>`
}

// petites lettres découpées comme dans un zine
const RANS = [['#e8566c', '#fff'], ['#f6c945', '#1b1714'], ['#4aa3c9', '#fff'], ['#1b1714', '#f6c945'], ['#f3eadb', '#d63a2b'], ['#7cbf8a', '#1b1714'], ['#f4a7bb', '#1b1714'], ['#fff', '#1f2d63']]
const FONTS = ["'Bagel Fat One'", "'Permanent Marker'", "'Zen Old Mincho'", "'Courier Prime'", "'Bagel Fat One'"]
export function ransom(text, seed = 1) {
  let s = seed, r = () => (s = (s * 9301 + 49297) % 233280) / 233280
  return [...text].map(ch => {
    if (ch === ' ') return '<span class="rs sp"> </span>'
    const [bg, fg] = RANS[Math.floor(r() * RANS.length)], f = FONTS[Math.floor(r() * FONTS.length)]
    const e = document.createElement('span'); e.textContent = ch
    return `<span class="rs" style="background:${bg};color:${fg};font-family:${f};transform:rotate(${(r() * 14 - 7).toFixed(1)}deg) translateY(${(r() * 6 - 3).toFixed(1)}px)">${e.innerHTML}</span>`
  }).join('')
}
