// Illustrations dessinées à la main : trait d’encre noir épais, aplats de couleurs vives légèrement décalés (comme une impression ratée),
// et un trait qui « tremble » (line boil) : chaque dessin existe en 3 versions légèrement différentes qui alternent.
export const C = { ink: '#1b1714', blue: '#2340d8', red: '#ec3b2c', lime: '#b8e04a', pink: '#f59bc0', yellow: '#ffd23f', cream: '#fbf3e4', sky: '#8fc8ff', orange: '#ff8a3d', green: '#3f9b5a', purple: '#8b6cf0' }
let seed = 1
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
// décale chaque nombre des tracés de ±a pour faire trembler le trait
const jitter = (svg, a) => svg.replace(/(\sd="|points=")([^"]+)"/g, (m, k, d) => k + d.replace(/-?\d+\.?\d*/g, n => (+n + (rnd() - .5) * 2 * a).toFixed(1)) + '"')

let styled = false
function css() {
  if (styled) return; styled = true
  const s = document.createElement('style'); s.textContent = `
.il{position:relative;display:inline-block;line-height:0}
.il svg{width:100%;height:100%;display:block;overflow:visible}
.il .f{position:absolute;inset:0;opacity:0}
.il .f:first-child{position:relative}
.il .f:nth-child(1){animation:ilb .45s steps(1) infinite}
.il .f:nth-child(2){animation:ilb .45s steps(1) -.15s infinite}
.il .f:nth-child(3){animation:ilb .45s steps(1) -.3s infinite}
@keyframes ilb{0%{opacity:1}33.3%{opacity:0}100%{opacity:0}}
.il.still .f{animation:none!important;opacity:0}.il.still .f:first-child{opacity:1}
.il.hov .f{animation-play-state:paused}.il.hov:hover .f{animation-play-state:running}
@media (prefers-reduced-motion:reduce){.il .f{animation:none!important;opacity:0}.il .f:first-child{opacity:1}}
.il-wig{animation:ilw 2.4s ease-in-out infinite}@keyframes ilw{50%{transform:rotate(-4deg) translateY(-3px)}}`
  document.head.appendChild(s)
}
// fill = aplats (décalés), ink = traits noirs ; tous deux en SVG dans un viewBox 200×200 par défaut
export function boil(fill, ink, { vb = '0 0 200 200', cls = '', amp = 1.1, off = [4, 3] } = {}) {
  css(); seed = (fill + ink).length * 7 + 3
  const frame = () => `<svg class="f" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><g transform="translate(${off[0]},${off[1]})">${jitter(fill, amp * .6)}</g><g fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${jitter(ink, amp)}</g></svg>`
  return `<span class="il ${cls}">${frame()}${frame()}${frame()}</span>`
}
// version image fixe (pour les textures 3D et les canvas)
export function svgOf(fill, ink, vb = '0 0 200 200', bg = '') {
  seed = 11
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${bg}<g transform="translate(4,3)">${jitter(fill, .7)}</g><g fill="none" stroke="${C.ink}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${jitter(ink, 1)}</g></svg>`
}
export const toImg = svg => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg) })

const star = (x, y, r) => `M${x} ${y - r} L${x + r * .25} ${y - r * .25} L${x + r} ${y} L${x + r * .25} ${y + r * .25} L${x} ${y + r} L${x - r * .25} ${y + r * .25} L${x - r} ${y} L${x - r * .25} ${y - r * .25} Z`
const dots = (pts, c, r = 4) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('')

// ---------- les dessins ----------
export const ART = {
  capsule: [ // capsule temporelle : un tube scellé avec une horloge
    `<rect x="52" y="44" width="96" height="124" rx="40" fill="${C.yellow}"/><circle cx="100" cy="104" r="28" fill="${C.cream}"/><rect x="46" y="30" width="108" height="26" rx="10" fill="${C.red}"/>`,
    `<path d="M56 60 Q56 46 70 46 L130 46 Q144 46 144 60 L144 150 Q144 168 126 168 L74 168 Q56 168 56 150 Z"/><path d="M48 32 L152 32 L152 56 L48 56 Z"/><circle cx="100" cy="106" r="28"/><path d="M100 90 L100 106 L112 114"/><path d="M70 150 L84 150 M116 150 L130 150"/><path d="${star(168, 40, 9)}"/><path d="${star(30, 150, 6)}"/>`],
  bocal: [ // bocal à mots doux
    `<path d="M52 70 Q50 170 70 172 L130 172 Q150 170 148 70 Z" fill="${C.sky}"/><rect x="58" y="40" width="84" height="22" rx="6" fill="${C.red}"/><rect x="70" y="120" width="26" height="18" fill="${C.pink}" transform="rotate(-12 83 129)"/><rect x="104" y="140" width="26" height="16" fill="${C.yellow}" transform="rotate(10 117 148)"/><rect x="88" y="96" width="24" height="16" fill="${C.lime}" transform="rotate(4 100 104)"/>`,
    `<path d="M56 64 Q46 120 54 160 Q58 174 76 174 L124 174 Q142 174 146 160 Q154 120 144 64"/><path d="M60 42 L140 42 L140 62 L60 62 Z"/><path d="M68 118 L94 112 L98 130 L72 136 Z M104 140 L130 142 L128 158 L102 156 Z M88 96 L112 98 L111 114 L87 112 Z"/><path d="M75 120 Q82 125 88 118 M110 147 Q117 152 122 146"/><path d="M150 30 Q160 20 168 30 Q176 20 186 30 Q186 44 168 54 Q150 44 150 30 Z"/>`],
  ciel: [ // le même ciel : lune et nuages
    `<circle cx="118" cy="78" r="44" fill="${C.yellow}"/><path d="M30 140 Q30 116 56 118 Q62 96 88 104 Q110 96 116 122 Q140 120 140 142 Z" fill="${C.sky}"/><path d="M110 168 Q112 152 128 154 Q138 140 154 150 Q174 148 172 168 Z" fill="${C.pink}"/>`,
    `<path d="M128 40 Q90 50 96 90 Q104 124 146 118 Q120 108 116 82 Q114 56 128 40 Z"/><path d="M30 140 Q30 116 56 118 Q62 96 88 104 Q110 96 116 122 Q140 120 140 142 Z"/><path d="M110 168 Q112 152 128 154 Q138 140 154 150 Q174 148 172 168 Z"/><path d="${star(48, 50, 10)}"/><path d="${star(170, 70, 7)}"/><path d="${star(76, 36, 5)}"/>`],
  retour: [ // quand tu reviens : la valise
    `<rect x="36" y="70" width="128" height="96" rx="12" fill="${C.red}"/><circle cx="70" cy="100" r="14" fill="${C.yellow}"/><rect x="104" y="120" width="40" height="24" fill="${C.lime}" transform="rotate(-8 124 132)"/>`,
    `<path d="M40 72 L160 72 Q168 72 168 80 L168 160 Q168 168 160 168 L40 168 Q32 168 32 160 L32 80 Q32 72 40 72 Z"/><path d="M76 72 L76 52 Q76 44 84 44 L116 44 Q124 44 124 52 L124 72"/><path d="M60 72 L60 168 M140 72 L140 168"/><circle cx="70" cy="100" r="14"/><path d="M106 126 L144 120 L147 140 L109 146 Z"/><path d="M50 176 L50 182 M150 176 L150 182"/>`],
  avion: [ // avion en papier
    `<path d="M20 110 L176 40 L120 160 L96 122 Z" fill="${C.cream}"/><path d="M96 122 L176 40 L84 140 Z" fill="${C.blue}"/>`,
    `<path d="M20 110 L176 40 L120 160 L96 122 Z"/><path d="M96 122 L176 40"/><path d="M96 122 L84 150 L104 132"/><path d="M18 150 Q40 176 64 160" stroke-dasharray="4 10"/><path d="M8 120 Q-6 140 18 150" stroke-dasharray="4 10"/>`],
  cassette: [
    `<rect x="26" y="56" width="148" height="96" rx="10" fill="${C.pink}"/><rect x="50" y="80" width="100" height="36" rx="18" fill="${C.cream}"/><path d="M56 152 L64 128 L136 128 L144 152 Z" fill="${C.blue}"/>`,
    `<path d="M34 56 L166 56 Q174 56 174 64 L174 144 Q174 152 166 152 L34 152 Q26 152 26 144 L26 64 Q26 56 34 56 Z"/><path d="M68 80 L132 80 Q150 80 150 98 Q150 116 132 116 L68 116 Q50 116 50 98 Q50 80 68 80 Z"/><circle cx="72" cy="98" r="10"/><circle cx="128" cy="98" r="10"/><path d="M56 152 L64 128 L136 128 L144 152"/><path d="M40 68 L80 68"/>`],
  polaroid: [
    `<rect x="40" y="36" width="120" height="136" rx="4" fill="${C.cream}"/><rect x="52" y="48" width="96" height="88" fill="${C.sky}"/><circle cx="118" cy="76" r="14" fill="${C.yellow}"/><path d="M52 136 L84 100 L104 120 L120 106 L148 136 Z" fill="${C.green}"/>`,
    `<path d="M40 36 L160 36 L160 172 L40 172 Z"/><path d="M52 48 L148 48 L148 136 L52 136 Z"/><circle cx="118" cy="76" r="14"/><path d="M52 136 L84 100 L104 120 L120 106 L148 136"/><path d="M64 154 Q76 148 88 156 Q100 162 112 152"/><path d="M168 26 L176 18 M174 40 L186 38 M160 16 L160 6"/>`],
  timbres: [
    `<rect x="44" y="40" width="112" height="128" fill="${C.cream}"/><rect x="58" y="54" width="84" height="76" fill="${C.red}"/><circle cx="100" cy="92" r="20" fill="${C.yellow}"/>`,
    `<path d="M44 40 Q52 34 60 40 Q68 34 76 40 Q84 34 92 40 Q100 34 108 40 Q116 34 124 40 Q132 34 140 40 Q148 34 156 40 Q162 48 156 56 Q162 64 156 72 Q162 80 156 88 Q162 96 156 104 Q162 112 156 120 Q162 128 156 136 Q162 144 156 152 Q162 160 156 168 Q148 174 140 168 Q132 174 124 168 Q116 174 108 168 Q100 174 92 168 Q84 174 76 168 Q68 174 60 168 Q52 174 44 168 Q38 160 44 152 Q38 144 44 136 Q38 128 44 120 Q38 112 44 104 Q38 96 44 88 Q38 80 44 72 Q38 64 44 56 Q38 48 44 40 Z"/><path d="M58 54 L142 54 L142 130 L58 130 Z"/><circle cx="100" cy="92" r="20"/><path d="M70 150 L104 150 M118 150 L130 150"/>`],
  question: [
    `<path d="M30 60 Q30 34 60 34 L148 34 Q172 34 172 60 L172 112 Q172 136 148 136 L90 136 L56 168 L62 136 Q30 136 30 112 Z" fill="${C.lime}"/>`,
    `<path d="M30 60 Q30 34 60 34 L148 34 Q172 34 172 60 L172 112 Q172 136 148 136 L90 136 L56 168 L62 136 Q30 136 30 112 Z"/><path d="M84 70 Q84 52 102 52 Q120 52 120 68 Q120 80 102 88 L102 100"/><circle cx="102" cy="118" r="3"/><path d="${star(182, 30, 8)}"/>`],
  exquis: [ // cadavre exquis : papier plié + crayon
    `<path d="M30 40 L120 30 L130 170 L40 178 Z" fill="${C.cream}"/><path d="M128 150 L176 54 L190 62 L142 158 Z" fill="${C.yellow}"/><path d="M142 158 L128 150 L126 172 Z" fill="${C.pink}"/>`,
    `<path d="M30 40 L120 30 L130 170 L40 178 Z"/><path d="M34 86 L124 76 M38 130 L128 122" stroke-dasharray="8 8"/><path d="M50 58 Q70 50 92 58 M54 104 Q78 96 104 106 M58 150 Q80 142 108 150"/><path d="M128 150 L176 54 L190 62 L142 158 Z"/><path d="M142 158 L128 150 L126 172 Z"/>`],
  calendrier: [
    `<rect x="36" y="44" width="128" height="128" rx="8" fill="${C.cream}"/><rect x="36" y="44" width="128" height="34" rx="8" fill="${C.red}"/><circle cx="128" cy="134" r="18" fill="${C.pink}"/>`,
    `<path d="M44 44 L156 44 Q164 44 164 52 L164 164 Q164 172 156 172 L44 172 Q36 172 36 164 L36 52 Q36 44 44 44 Z"/><path d="M36 78 L164 78"/><path d="M66 30 L66 56 M134 30 L134 56"/><path d="M56 100 L60 100 M80 100 L84 100 M104 100 L108 100 M128 100 L132 100 M56 124 L60 124 M80 124 L84 124 M104 124 L108 124 M56 148 L60 148 M80 148 L84 148"/><path d="M108 134 Q110 112 130 114 Q150 118 148 136 Q146 156 126 154 Q106 152 110 130"/>`],
  pense: [ // battement de cœur
    `<path d="M100 166 Q30 120 34 74 Q38 40 70 40 Q92 40 100 62 Q108 40 130 40 Q162 40 166 74 Q170 120 100 166 Z" fill="${C.red}"/>`,
    `<path d="M100 166 Q30 120 34 74 Q38 40 70 40 Q92 40 100 62 Q108 40 130 40 Q162 40 166 74 Q170 120 100 166 Z"/><path d="M10 104 L54 104 L66 84 L80 126 L94 92 L104 104 L190 104"/><path d="M60 60 Q66 54 74 56"/>`],
  bonnenuit: [
    `<path d="M120 30 Q60 40 62 100 Q66 160 132 164 Q84 140 84 98 Q84 56 120 30 Z" fill="${C.yellow}"/><rect x="40" y="150" width="130" height="30" rx="14" fill="${C.sky}"/>`,
    `<path d="M120 30 Q60 40 62 100 Q66 160 132 164 Q84 140 84 98 Q84 56 120 30 Z"/><path d="M90 96 Q96 102 102 96"/><path d="M136 60 L152 60 L136 80 L152 80 M160 30 L170 30 L160 42 L170 42"/><path d="M54 150 L156 150 Q170 150 170 164 Q170 180 156 180 L54 180 Q40 180 40 164 Q40 150 54 150 Z"/>`],
  meteo: [
    `<circle cx="118" cy="70" r="32" fill="${C.yellow}"/><path d="M36 130 Q34 102 62 104 Q72 80 98 90 Q124 84 128 110 Q156 108 156 132 Q156 146 140 146 L50 146 Q36 146 36 130 Z" fill="${C.cream}"/>`,
    `<circle cx="118" cy="70" r="32"/><path d="M118 20 L118 30 M160 70 L170 70 M150 38 L158 30 M150 102 L158 110"/><path d="M36 130 Q34 102 62 104 Q72 80 98 90 Q124 84 128 110 Q156 108 156 132 Q156 146 140 146 L50 146 Q36 146 36 130 Z"/><path d="M62 160 L56 176 M94 160 L88 176 M126 160 L120 176"/>`],
  sons: [ // paysage sonore : micro + ondes
    `<rect x="78" y="30" width="44" height="80" rx="22" fill="${C.blue}"/>`,
    `<path d="M100 30 Q122 30 122 52 L122 88 Q122 110 100 110 Q78 110 78 88 L78 52 Q78 30 100 30 Z"/><path d="M62 84 Q62 128 100 128 Q138 128 138 84"/><path d="M100 128 L100 160 M78 166 L122 166"/><path d="M40 60 Q30 80 40 100 M24 50 Q10 80 24 110 M160 60 Q170 80 160 100 M176 50 Q190 80 176 110"/>`],
  enveloppe: [
    `<rect x="24" y="56" width="152" height="104" fill="${C.cream}"/><path d="M24 56 L100 116 L176 56 Z" fill="${C.pink}"/><circle cx="100" cy="112" r="14" fill="${C.red}"/>`,
    `<path d="M24 56 L176 56 L176 160 L24 160 Z"/><path d="M24 56 L100 116 L176 56"/><path d="M24 160 L80 104 M176 160 L120 104"/><circle cx="100" cy="112" r="14"/><path d="M94 112 Q100 104 106 112 Q100 120 94 112"/>`],
  plume: [
    `<path d="M150 20 Q190 60 120 120 L96 126 L104 100 Q130 30 150 20 Z" fill="${C.sky}"/><path d="M96 126 L60 176 L70 178 L104 132 Z" fill="${C.ink}"/>`,
    `<path d="M150 20 Q190 60 120 120 L96 126 L104 100 Q130 30 150 20 Z"/><path d="M150 20 L100 124"/><path d="M128 50 L144 56 M118 72 L136 78 M110 94 L124 98"/><path d="M96 126 L64 172"/><path d="M40 182 Q70 172 100 182 Q130 192 160 180" />`],
  tasse: [
    `<path d="M50 80 L150 80 L140 160 Q138 172 124 172 L76 172 Q62 172 60 160 Z" fill="${C.red}"/>`,
    `<path d="M50 80 L150 80 L140 160 Q138 172 124 172 L76 172 Q62 172 60 160 Z"/><path d="M148 96 Q176 96 172 120 Q168 140 142 136"/><path d="M80 60 Q70 48 82 36 Q92 26 84 14 M112 60 Q102 48 114 36 Q124 26 116 14"/><path d="M80 120 Q90 112 100 120 Q110 112 120 120 Q110 134 100 140 Q90 134 80 120 Z"/>`],
  eiffel: [
    `<path d="M100 10 L112 70 L132 120 L156 186 L130 186 Q100 140 70 186 L44 186 L68 120 L88 70 Z" fill="${C.orange}"/>`,
    `<path d="M100 10 L112 70 L132 120 L156 186 M100 10 L88 70 L68 120 L44 186 M130 186 Q100 140 70 186"/><path d="M84 70 L116 70 M64 120 L136 120 M92 40 L108 40"/><path d="M76 96 L124 96"/>`],
  tokyo: [ // tour de Tokyo
    `<path d="M100 10 L116 100 L146 186 L54 186 L84 100 Z" fill="${C.red}"/><rect x="74" y="96" width="52" height="14" fill="${C.cream}"/>`,
    `<path d="M100 10 L116 100 L146 186 M100 10 L84 100 L54 186"/><path d="M74 96 L126 96 L126 110 L74 110 Z"/><path d="M64 150 L136 150 M90 60 L110 60 M80 130 L120 130"/><path d="M84 110 L116 150 M116 110 L84 150"/><path d="M100 10 L100 0"/>`],
  desert: [
    `<rect x="0" y="0" width="200" height="200" fill="${C.sky}"/><circle cx="140" cy="62" r="26" fill="${C.yellow}"/><path d="M0 130 L40 90 L90 90 L120 130 L200 130 L200 200 L0 200 Z" fill="${C.orange}"/>`,
    `<circle cx="140" cy="62" r="26"/><path d="M0 130 L40 90 L90 90 L120 130 L200 130"/><path d="M150 180 L150 130 M150 150 Q170 150 170 134 M150 160 Q132 160 132 144"/><path d="M20 160 L60 160 M90 176 L130 176"/>`],
  palmier: [
    `<path d="M96 186 Q90 120 104 70 L114 72 Q102 120 108 186 Z" fill="${C.orange}"/><path d="M108 70 Q70 40 30 64 Q70 52 104 76 Q80 90 60 130 Q96 92 110 78 Q130 110 160 120 Q130 86 114 74 Q150 50 182 60 Q144 36 110 66 Q110 30 80 16 Q104 44 106 66 Z" fill="${C.green}"/>`,
    `<path d="M96 186 Q90 120 104 70 M108 186 Q102 120 114 72"/><path d="M108 70 Q70 40 30 64 Q70 52 104 76 Q80 90 60 130 Q96 92 110 78 Q130 110 160 120 Q130 86 114 74 Q150 50 182 60 Q144 36 110 66 Q110 30 80 16 Q104 44 106 66"/>`],
  voiture: [
    `<path d="M20 130 L36 96 Q44 84 60 84 L130 84 Q146 84 156 98 L176 120 Q186 124 186 136 L186 150 L20 150 Z" fill="${C.blue}"/><circle cx="56" cy="152" r="16" fill="${C.ink}"/><circle cx="150" cy="152" r="16" fill="${C.ink}"/>`,
    `<path d="M20 130 L36 96 Q44 84 60 84 L130 84 Q146 84 156 98 L176 120 Q186 124 186 136 L186 150 L166 150 M134 150 L72 150 M40 150 L20 150 Z"/><path d="M52 96 L94 96 L94 118 L44 118 Z M104 96 L140 96 L156 118 L104 118 Z"/><circle cx="56" cy="152" r="16"/><circle cx="150" cy="152" r="16"/>`],
  vague: [
    `<path d="M0 120 Q40 60 90 80 Q130 96 120 130 Q150 110 200 120 L200 200 L0 200 Z" fill="${C.blue}"/>`,
    `<path d="M0 120 Q40 60 90 80 Q130 96 120 130 Q100 140 96 120 Q94 104 108 104"/><path d="M120 130 Q150 110 200 120"/><path d="M10 160 Q30 150 50 160 Q70 170 90 160 M110 176 Q130 166 150 176 Q170 186 190 176"/>`],
  bobine: [ // bobine de film
    `<circle cx="100" cy="96" r="70" fill="${C.ink}"/><circle cx="100" cy="96" r="20" fill="${C.cream}"/>`,
    `<circle cx="100" cy="96" r="70"/><circle cx="100" cy="96" r="20"/><circle cx="100" cy="52" r="14" stroke="${C.cream}"/><circle cx="138" cy="96" r="14" stroke="${C.cream}"/><circle cx="100" cy="140" r="14" stroke="${C.cream}"/><circle cx="62" cy="96" r="14" stroke="${C.cream}"/><path d="M160 130 Q190 170 150 190 L60 190"/>`],
  oeil: [
    `<path d="M20 100 Q100 20 180 100 Q100 180 20 100 Z" fill="${C.cream}"/><circle cx="100" cy="100" r="32" fill="${C.blue}"/><circle cx="100" cy="100" r="12" fill="${C.ink}"/>`,
    `<path d="M20 100 Q100 20 180 100 Q100 180 20 100 Z"/><circle cx="100" cy="100" r="32"/><path d="M60 60 L50 44 M100 48 L100 30 M140 60 L150 44"/>`],
  bol: [ // bol de ramen
    `<path d="M24 100 L176 100 Q170 168 100 172 Q30 168 24 100 Z" fill="${C.red}"/><circle cx="80" cy="92" r="16" fill="${C.cream}"/><circle cx="80" cy="92" r="7" fill="${C.yellow}"/>`,
    `<path d="M24 100 L176 100 Q170 168 100 172 Q30 168 24 100 Z"/><path d="M60 100 Q70 90 80 100 Q90 90 100 100 Q110 90 120 100 Q130 90 140 100"/><circle cx="80" cy="92" r="16"/><path d="M120 20 L150 96 M140 16 L160 96"/><path d="M70 140 L130 140"/>`],
  coeur: [
    `<path d="M100 170 Q30 124 34 78 Q38 44 70 44 Q92 44 100 66 Q108 44 130 44 Q162 44 166 78 Q170 124 100 170 Z" fill="${C.pink}"/>`,
    `<path d="M100 170 Q30 124 34 78 Q38 44 70 44 Q92 44 100 66 Q108 44 130 44 Q162 44 166 78 Q170 124 100 170 Z"/><path d="M60 70 Q66 62 76 64"/>`],
  pluie: [
    `<path d="M30 110 Q100 20 170 110 Z" fill="${C.red}"/>`,
    `<path d="M30 110 Q100 20 170 110 Q158 98 146 110 Q134 98 122 110 Q110 98 100 110 Q88 98 76 110 Q64 98 54 110 Q42 98 30 110"/><path d="M100 110 L100 170 Q100 182 88 182 Q78 182 78 172"/><path d="M40 140 L34 156 M160 140 L154 156 M130 170 L124 186 M60 176 L54 192"/>`]
}
ART.etoile = [`<path d="${star(100, 100, 70)}" fill="${C.yellow}"/>`, `<path d="${star(100, 100, 70)}"/>`]

export const draw = (name, opts) => { const a = ART[name] || ART.etoile; return boil(a[0], a[1], opts) }
export const drawSVG = (name, bg) => { const a = ART[name] || ART.etoile; return svgOf(a[0], a[1], '0 0 200 200', bg) }

// ---------- affiches de cinéma illustrées ----------
const MOTIFS = [
  [/texas|desert|désert|western|dune|mad max|no country/i, 'desert'], [/mulholland|lynch|twin peaks|lost highway|vertigo|blue velvet|eye|œil|oeil/i, 'oeil'],
  [/paris|france|amélie|amelie|400|breathless|bout de souffle/i, 'eiffel'], [/tokyo|japon|japan|lost in translation|tokyo story|perfect days|kyoto/i, 'tokyo'], [/miami|los angeles|hollywood|california|palm|boogie|jackie|once upon/i, 'palmier'],
  [/drive|road|taxi|car|voiture|baby driver|f1/i, 'voiture'], [/sea|mer|ocean|océan|wave|vague|jaws|ponyo|aftersun/i, 'vague'],
  [/love|amour|mood|coeur|cœur|romance|before|past lives|her\b/i, 'coeur'], [/rain|pluie|umbrella|parapluie|cherbourg/i, 'pluie'],
  [/ramen|tampopo|food|cuisine|ratatouille|boiling/i, 'bol'],
  [/moon|lune|night|nuit|midnight|sleep/i, 'bonnenuit'], [/café|coffee|cafe|cigarettes/i, 'tasse'], [/letter|lettre|mail/i, 'enveloppe']
]
const BG = [[C.blue, C.cream, C.yellow], [C.red, C.cream, C.yellow], [C.lime, C.ink, C.pink], [C.pink, C.ink, C.blue], [C.yellow, C.ink, C.red], [C.sky, C.ink, C.red], [C.cream, C.ink, C.red]]
const hsh = s => { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h }
export function motifOf(it) { const t = [it.title, it.overview, (it.genres || []).join(' ')].join(' '); for (const [re, m] of MOTIFS) if (re.test(t)) return m; return ['bobine', 'oeil', 'etoile', 'coeur', 'tasse'][hsh(it.title) % 5] }
// dessine une affiche illustrée dans un canvas (titre écrit à la main, grand dessin au centre, petites étoiles)
export async function posterTo(g, w, h, it) {
  const k = hsh(it.title + (it.year || '')), [bg, fg, ac] = BG[k % BG.length], m = motifOf(it)
  g.fillStyle = bg; g.fillRect(0, 0, w, h)
  // halo de couleur derrière le dessin
  g.fillStyle = ac; g.beginPath(); g.ellipse(w * .5, h * .44, w * .36, w * .36, 0, 0, 7); g.fill()
  const im = await toImg(drawSVG(m)); if (im) g.drawImage(im, w * .14, h * .16, w * .72, w * .72)
  // étoiles et petits traits
  g.strokeStyle = fg; g.lineWidth = Math.max(2, w * .008); g.lineCap = 'round'
  for (let i = 0; i < 6; i++) { const x = ((k >> i) % 100) / 100 * w * .9 + w * .05, y = (((k >> (i + 3)) % 100) / 100) * h * .14 + h * .03, r = w * .018; g.beginPath(); g.moveTo(x - r, y); g.lineTo(x + r, y); g.moveTo(x, y - r); g.lineTo(x, y + r); g.stroke() }
  // titre à la main, légèrement de travers, mot par mot
  const words = String(it.title || '').toUpperCase().split(/\s+/).slice(0, 6), fs = Math.min(w * .15, w * 1.5 / Math.max(6, String(it.title).length))
  g.textBaseline = 'alphabetic'; g.font = `${fs}px 'Bagel Fat One', 'Permanent Marker', sans-serif`; g.textAlign = 'center'
  const lines = []; let line = ''; for (const wd of words) { const t = line ? line + ' ' + wd : wd; if (g.measureText(t).width > w * .86 && line) { lines.push(line); line = wd } else line = t } lines.push(line)
  const L = lines.slice(0, 3); L.forEach((l, i) => { const y = h * .9 - (L.length - 1 - i) * fs * 1.02; g.save(); g.translate(w / 2, y); g.rotate(((k >> (i + 2)) % 7 - 3) * .012); g.lineWidth = fs * .16; g.strokeStyle = fg === C.ink ? C.cream : C.ink; g.lineJoin = 'round'; g.strokeText(l, 0, 0); g.fillStyle = fg === C.ink ? C.red : fg; g.fillText(l, 0, 0); g.restore() })
  g.font = `${w * .04}px 'Gochi Hand', 'Caveat', sans-serif`; g.fillStyle = fg; g.textAlign = 'left'; g.fillText([it.year, it.director].filter(Boolean).join(' · '), w * .07, h * .965); g.textAlign = 'right'; g.fillText(it.label || (it.status === 'avoir' ? 'à voir ensemble' : 'vu ensemble'), w * .93, h * .965); g.textAlign = 'left'
}
