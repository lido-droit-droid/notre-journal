// LE CIEL CE SOIR · au-dessus de Paris et de Tokyo : le soleil, la lune, les planètes visibles, la Station spatiale.
// Tout est calculé sur le téléphone (astronomy-engine, satellite.js), sans connexion. Seule l'orbite de l'ISS se met à jour en ligne.
import * as A from './astro-lib.js?v=1'

const VILLES = { paris: { nom: 'Paris', lat: 48.8566, lon: 2.3522, tz: 'Europe/Paris' }, tokyo: { nom: 'Tokyo', lat: 35.6762, lon: 139.6503, tz: 'Asia/Tokyo' } }
const PLANETES = [['Mercury', 'Mercure'], ['Venus', 'Vénus'], ['Mars', 'Mars'], ['Jupiter', 'Jupiter'], ['Saturn', 'Saturne']]
const DIRS = ['au nord', 'au nord-est', 'à l’est', 'au sud-est', 'au sud', 'au sud-ouest', 'à l’ouest', 'au nord-ouest']
const dir = az => DIRS[Math.round(((az % 360) + 360) % 360 / 45) % 8]
const hm = (d, tz) => d ? new Intl.DateTimeFormat('fr-FR', { hour: '2-digit', minute: '2-digit', timeZone: tz }).format(d) : '—'
const jour = (d, tz) => new Intl.DateTimeFormat('fr-FR', { weekday: 'long', timeZone: tz }).format(d)
const PHASES = [[1, 'nouvelle lune'], [44, 'premier croissant'], [91, 'premier quartier'], [134, 'lune gibbeuse croissante'], [181, 'pleine lune'], [224, 'lune gibbeuse décroissante'], [271, 'dernier quartier'], [314, 'dernier croissant'], [361, 'nouvelle lune']]

function ville(v, now) {
  const o = new A.Observer(v.lat, v.lon, 30), tz = v.tz
  const eS = A.Equator(A.Body.Sun, now, o, true, true), hSun = A.Horizon(now, o, eS.ra, eS.dec, 'normal').altitude, passe = hSun < -.8
  // s'il fait déjà nuit : le coucher de ce soir, cherché en arrière
  const coucher = (passe ? A.SearchRiseSet(A.Body.Sun, o, -1, now, -1) : A.SearchRiseSet(A.Body.Sun, o, -1, now, 1))?.date, nuit = (passe && hSun < -12 ? A.SearchAltitude(A.Body.Sun, o, -1, now, -1, -12) : A.SearchAltitude(A.Body.Sun, o, -1, now, 1, -12))?.date
  const t = hSun < -8 ? now : new Date((nuit || coucher || now).getTime() + 30 * 60e3)
  const pos = b => { const e = A.Equator(b, t, o, true, true); return A.Horizon(t, o, e.ra, e.dec, 'normal') }
  const ang = A.MoonPhase(now), ill = A.Illumination(A.Body.Moon, now).phase_fraction, lune = pos(A.Body.Moon)
  const lLev = A.SearchRiseSet(A.Body.Moon, o, 1, now, 1)?.date, lCou = A.SearchRiseSet(A.Body.Moon, o, -1, now, 1)?.date
  const vis = PLANETES.map(([k, n]) => { const p = pos(A.Body[k]), mag = A.Illumination(A.Body[k], t).mag; return { n, alt: p.altitude, az: p.azimuth, mag } }).filter(p => p.alt > 8 && p.mag < 2).sort((a, b) => a.mag - b.mag)
  return { v, o, t, passe, coucher, nuit, ang, ill, lune, lLev, lCou, vis, phase: PHASES.find(([a]) => ang < a)[1] }
}

/* ---------- la Station spatiale ---------- */
async function tle() {
  let c = null; try { c = JSON.parse(localStorage.getItem('nj-iss-tle')) } catch (e) { }
  if (c && Date.now() - c.at < 864e5) return c
  try { const r = await fetch('https://celestrak.org/NORAD/elements/gp.php?CATNR=25544&FORMAT=TLE', { cache: 'no-store' }); const t = (await r.text()).trim().split(/\r?\n/).map(s => s.trim()); if (t.length >= 3 && t[1].startsWith('1 ')) { c = { l1: t[1], l2: t[2], at: Date.now() }; try { localStorage.setItem('nj-iss-tle', JSON.stringify(c)) } catch (e) { } } } catch (e) { }
  return c && Date.now() - c.at < 10 * 864e5 ? c : null
}
async function passages(v, c, now) {
  const S = await import('./sat-lib.js?v=1'), rec = S.twoline2satrec(c.l1, c.l2), gd = { latitude: S.degreesToRadians(v.lat), longitude: S.degreesToRadians(v.lon), height: .03 }
  const o = new A.Observer(v.lat, v.lon, 30), Re = 6371, out = []; let cur = null
  for (let s = 0; s < 3 * 86400 && out.length < 1; s += 20) {
    const d = new Date(now.getTime() + s * 1000), pv = S.propagate(rec, d); if (!pv.position) continue
    const la = S.ecfToLookAngles(gd, S.eciToEcf(pv.position, S.gstime(d))), el = la.elevation * 180 / Math.PI
    if (el > 10) {
      const se = A.Equator(A.Body.Sun, d, o, true, true), sAlt = A.Horizon(d, o, se.ra, se.dec, 'normal').altitude
      const sv = A.GeoVector(A.Body.Sun, d, true), sn = Math.hypot(sv.x, sv.y, sv.z), u = [sv.x / sn, sv.y / sn, sv.z / sn], r = pv.position, dot = r.x * u[0] + r.y * u[1] + r.z * u[2], perp = Math.hypot(r.x - dot * u[0], r.y - dot * u[1], r.z - dot * u[2])
      const eclairee = !(dot < 0 && perp < Re), visible = sAlt < -6 && eclairee
      if (visible) { const az = la.azimuth * 180 / Math.PI; if (!cur) cur = { debut: d, azD: az, max: el, azF: az }; else { cur.max = Math.max(cur.max, el); cur.azF = az; cur.fin = d } }
      else if (cur) { if (cur.max > 20) out.push(cur); cur = null }
    } else if (cur) { if (cur.max > 20) out.push(cur); cur = null }
  }
  return out[0] || null
}

/* ---------- l'affichage ---------- */
export async function render(el, me) {
  const now = new Date(), chez = { paris: 'Chez moi, à Paris', tokyo: 'Chez toi, à Tokyo' }
  const R = ['paris', 'tokyo'].map(k => ({ k, ...ville(VILLES[k], now) }))
  const bloc = r => `<div class="cs-v"><div class="k">${chez[r.k]}</div>
<p>Le soleil ${r.passe ? 's’est couché' : 'se couche'} à <b>${hm(r.coucher, r.v.tz)}</b>, nuit noire vers <b>${hm(r.nuit, r.v.tz)}</b>.</p>
<p>La lune c’est ${/^(premier|dernier)/.test(r.phase) ? 'un' : 'une'} ${r.phase}, éclairée à ${Math.round(r.ill * 100)} %. ${r.ill < .05 ? 'Elle est trop près du soleil pour la voir ce soir.' : r.lune.altitude > 5 ? `Elle est ${dir(r.lune.azimuth)}, à ${Math.round(r.lune.altitude)}° au-dessus de l’horizon.` : `Elle se lève ${jour(r.lLev, r.v.tz) === jour(now, r.v.tz) ? '' : jour(r.lLev, r.v.tz) + ' '}à ${hm(r.lLev, r.v.tz)}.`}</p>
<p>${r.vis.length ? (r.k === 'paris' ? 'Ce soir je peux voir ' : 'Ce soir tu peux voir ') + r.vis.map(p => `<b>${p.n}</b> ${dir(p.az)} à ${Math.round(p.alt)}°`).join(', ') + '.' : 'Aucune planète bien visible ce soir.'}</p>
<p class="cs-iss" id="iss-${r.k}">La Station spatiale, calcul en cours…</p></div>`
  el.innerHTML = `<div class="k" style="margin-bottom:8px">Le ciel ce soir · 今夜の空</div><div class="cs">${R.map(bloc).join('')}</div>`
  const c = await tle()
  for (const r of R) { const e = el.querySelector('#iss-' + r.k); if (!e) continue
    if (!c) { e.textContent = 'La Station spatiale, il faut un peu de connexion pour savoir quand elle passe.'; continue }
    const p = await passages(r.v, c, now)
    e.innerHTML = p ? `La Station spatiale passe <b>${jour(p.debut, r.v.tz) === jour(now, r.v.tz) ? 'ce soir' : jour(p.debut, r.v.tz)} à ${hm(p.debut, r.v.tz)}</b>, elle arrive ${dir(p.azD)} et repart ${dir(p.azF)}, jusqu’à ${Math.round(p.max)}° de haut. C’est le point qui avance vite sans clignoter.` : 'La Station spatiale ne passe pas assez haut dans les trois prochains jours.' }
}
export const CSS = `.cs{display:grid;grid-template-columns:1fr 1fr;gap:14px}.cs-v p{margin:6px 0;font:400 15px/1.5 'Zen Kaku Gothic New',sans-serif}.cs-v b{font-weight:700}@media(max-width:640px){.cs{grid-template-columns:1fr}}`
