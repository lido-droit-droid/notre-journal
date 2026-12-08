// Notre carnet — 15 rubriques à deux
import { $, toast, clocks, store, watch, add, update, errMsg, NAME, who, otherWho, notify } from './lib.js?v=10'
import { drawStampOn } from './stamps.js'

const G = window.gsap
const me = () => who(), them = () => otherWho()
const TZ = w => w === 'evan' ? 'Asia/Tokyo' : 'Europe/Paris'
const CITY = w => w === 'evan' ? 'Tokyo' : 'Paris'
const dayKey = (ms = Date.now(), tz = TZ(me())) => new Date(ms).toLocaleString('sv-SE', { timeZone: tz }).slice(0, 10)
const fmt = (ms, tz, o) => new Intl.DateTimeFormat('fr-FR', { timeZone: tz, ...o }).format(new Date(ms))
const ago = ms => { const m = Math.round((Date.now() - ms) / 60000); if (m < 1) return 'à l’instant'; if (m < 60) return `il y a ${m} min`; const h = Math.round(m / 60); if (h < 24) return `il y a ${h} h`; return `il y a ${Math.round(h / 24)} j` }
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e }
const lsGet = k => { try { return localStorage.getItem(k) } catch (e) { return null } }
const lsSet = (k, v) => { try { localStorage.setItem(k, v) } catch (e) { } }
const byAt = (a, b) => (a.at || 0) - (b.at || 0)
document.querySelectorAll('.toName').forEach(e => e.textContent = NAME[them()])

/* time zones: local wall time in a zone → UTC ms */
function zonedToUTC(Y, M, D, h, m, tz) { const want = Date.UTC(Y, M - 1, D, h, m); let g = want; for (let i = 0; i < 3; i++) { const p = new Date(g).toLocaleString('sv-SE', { timeZone: tz }), [pd, pt] = p.split(' '), [y, mo, d] = pd.split('-').map(Number), [hh, mi] = pt.split(':').map(Number); g += want - Date.UTC(y, mo - 1, d, hh, mi) } return g }
function nextAt(hhmm, tz) { const [h, m] = hhmm.split(':').map(Number), [Y, M, D] = dayKey(Date.now(), tz).split('-').map(Number); let t = zonedToUTC(Y, M, D, h, m, tz); if (t < Date.now() + 60e3) t = zonedToUTC(Y, M, D + 1, h, m, tz); return t }

/* media: shared version stores files as assets, elsewhere inside the record */
let assets = null
const src = (id, data) => id && /^[\w-]+$/.test(id) ? '/_blob/' + id : (data && /^data:(image|audio)\//.test(data) ? data : '')
async function saveBlob(blob) { if (assets) return { id: (await assets.upload(blob)).id, data: '' }; return { id: '', data: await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(blob) }) } }
async function imageBlob(file, max) { const u = URL.createObjectURL(file), im = new Image(); im.src = u; await im.decode(); const k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); return new Promise(r => c.toBlob(r, 'image/jpeg', assets ? .85 : .7)) }
async function record(maxMs, onTick) {
  if (!navigator.mediaDevices || !window.MediaRecorder) throw new Error('nomic')
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  const type = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(t => MediaRecorder.isTypeSupported(t)) || ''
  const rec = new MediaRecorder(stream, { mimeType: type || undefined, audioBitsPerSecond: 32000 }), chunks = [], t0 = Date.now()
  rec.ondataavailable = e => e.data.size && chunks.push(e.data)
  const done = new Promise(r => rec.onstop = () => { stream.getTracks().forEach(t => t.stop()); r({ blob: new Blob(chunks, { type: rec.mimeType || 'audio/webm' }), dur: (Date.now() - t0) / 1000 }) })
  rec.start(250); const iv = setInterval(() => { const t = Date.now() - t0; onTick && onTick(t); if (t >= maxMs) stop() }, 200)
  const stop = () => { clearInterval(iv); if (rec.state !== 'inactive') rec.stop() }
  return { stop, done }
}
async function peaksOf(blob, n = 90) { try { const AC = new (window.AudioContext || window.webkitAudioContext)(), buf = await AC.decodeAudioData(await blob.arrayBuffer()), d = buf.getChannelData(0), step = Math.floor(d.length / n), out = []; for (let i = 0; i < n; i++) { let m = 0; for (let j = 0; j < step; j++) m = Math.max(m, Math.abs(d[i * step + j] || 0)); out.push(+m.toFixed(3)) } AC.close(); return out } catch (e) { return [] } }
const micErr = e => e && e.message === 'nomic' ? 'Ce navigateur ne peut pas enregistrer le son.' : 'Le micro n’est pas accessible : autorise-le dans le navigateur.'

/* reveal on scroll */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target) } }), { threshold: .15 })
document.querySelectorAll('.rv').forEach(e => io.observe(e))
const SEALS = { capsule: '時', bocal: '瓶', ciel: '空', retour: '帰', avion: '飛', cassette: '声', polaroid: '写', timbres: '切', question: '問', exquis: '話', calendrier: '暦', pense: '想', bonnenuit: '夜', meteo: '天', sons: '音' }
document.querySelectorAll('.rub').forEach(r => { const s = el('span', 'seal', SEALS[r.id] || '・'); s.setAttribute('aria-hidden', 'true'); r.querySelector('.hd').prepend(s) })
const toc = $('#toc'); document.querySelectorAll('.rub').forEach(r => { const a = el('a'); a.href = '#' + r.id; a.append(el('b', '', r.querySelector('.n').textContent), document.createTextNode(r.querySelector('h3').textContent)); toc.appendChild(a) })
G.from('#heroT .w>span', { yPercent: 110, duration: 1.4, stagger: .12, ease: 'expo.out', delay: .2 })
G.from('#toc a', { opacity: 0, x: -20, stagger: .03, duration: .6, delay: .6 })

/* reader overlay */
function readOut(kicker, text) { const p = $('#rdPg'); p.textContent = ''; p.append(el('span', 'k', kicker), document.createTextNode(text)); $('#reader').classList.add('on'); G.fromTo(p, { rotateX: -70, y: 60, opacity: 0 }, { rotateX: 0, y: 0, opacity: 1, duration: 1, ease: 'expo.out' }) }
$('#rdX').onclick = () => $('#reader').classList.remove('on'); $('#reader').addEventListener('click', e => { if (e.target.id === 'reader') $('#reader').classList.remove('on') })
addEventListener('keydown', e => { if (e.key === 'Escape') { $('#reader').classList.remove('on'); $('#slip').classList.remove('on') } })
const seg = (box, items, val, on) => { box.textContent = ''; for (const [k, n] of items) { const b = el('button', '', n); b.type = 'button'; b.setAttribute('aria-pressed', String(k === val)); b.onclick = () => { box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))); on(k) }; box.appendChild(b) } }
const guard = fn => async (...a) => { try { await fn(...a) } catch (e) { console.warn(e); toast(errMsg(e)) } }

/* ===== 01 capsule temporelle ===== */
const MOMENTS = [['date', 'À une date'], ['doute', 'Quand tu doutes'], ['triste', 'Quand tu es triste'], ['insomnie', 'Quand tu n’arrives pas à dormir'], ['rire', 'Quand tu as besoin de rire'], ['retour', 'Le jour des retrouvailles']]
let capKind = 'date', retourDay = ''
seg($('#capKind'), MOMENTS, 'date', k => { capKind = k; $('#capDateW').hidden = k !== 'date' })
$('#capDate').min = dayKey(Date.now() + 86400e3)
$('#capGo').onclick = guard(async () => {
  const text = $('#capText').value.trim(); if (!text) return toast('Écris d’abord ta capsule.')
  let openAt = 0
  if (capKind === 'date') { const v = $('#capDate').value; if (!v) return toast('Choisis la date d’ouverture.'); const [Y, M, D] = v.split('-').map(Number); openAt = zonedToUTC(Y, M, D, 8, 0, TZ(them())) }
  if (capKind === 'retour') { if (!retourDay) return toast('Indique d’abord le jour des retrouvailles, dans le calendrier du retour.'); const [Y, M, D] = retourDay.split('-').map(Number); openAt = zonedToUTC(Y, M, D, 0, 0, TZ(them())) }
  await add('capsules', { from: me(), to: them(), text: text.slice(0, 3000), kind: capKind, openAt, at: Date.now(), opened: false })
  $('#capText').value = ''; toast('Capsule scellée.')
  notify({ title: '⏳ ' + NAME[me()] + ' a scellé une capsule pour toi', message: openAt ? 'Elle s’ouvrira le ' + fmt(openAt, TZ(them()), { day: 'numeric', month: 'long' }) + '.' : 'À ouvrir « ' + MOMENTS.find(m => m[0] === capKind)[1].toLowerCase() + ' ».', tags: ['hourglass'], page: 'carnet.html#capsule' })
  if (openAt) notify({ title: '🔓 Ta capsule s’ouvre aujourd’hui', message: NAME[me()] + ' l’avait scellée pour ce jour-là.', at: openAt, tags: ['unlock'], page: 'carnet.html#capsule' })
})
let caps = []
function drawCaps() {
  const box = $('#caps'); box.textContent = ''; const now = Date.now()
  const list = caps.filter(c => c.to === me() || c.from === me()).sort((a, b) => (a.openAt || 9e15) - (b.openAt || 9e15))
  if (!list.length) box.appendChild(el('div', 'empty', 'Aucune capsule pour l’instant.'))
  for (const c of list) {
    const mine = c.from === me(), locked = c.openAt && c.openAt > now, b = el('button', 'cap' + (mine ? ' mine' : '') + (c.opened ? ' open' : ''))
    const mom = (MOMENTS.find(m => m[0] === c.kind) || MOMENTS[0])[1]
    b.append(el('div', 'lk', locked ? '🔒' : c.opened ? '📜' : '🔓'), el('b', '', mine ? 'Pour ' + NAME[c.to] : 'De ' + NAME[c.from]))
    const bot = el('div'); if (locked) { const cd = el('div', 'cd'); cd.dataset.t = c.openAt; bot.append(cd) } bot.append(el('small', '', c.openAt ? 'à ouvrir le ' + fmt(c.openAt, TZ(c.to), { day: 'numeric', month: 'long', year: 'numeric' }) : mom.toLowerCase())); b.append(bot)
    b.onclick = () => {
      if (mine) return toast(locked ? 'Elle est scellée, même pour toi.' : 'Capsule envoyée à ' + NAME[c.to] + '.')
      if (locked) { G.fromTo(b, { x: -6 }, { x: 0, duration: .5, ease: 'elastic.out(1,.2)' }); return toast('Encore un peu de patience.') }
      if (!c.openAt && !c.opened && !confirm('C’est vraiment le moment ? « ' + mom + ' »')) return
      G.to(b.querySelector('.lk'), { rotate: 30, scale: 1.6, opacity: 0, duration: .5 })
      setTimeout(() => readOut('Capsule de ' + NAME[c.from] + ' · ' + mom.toLowerCase(), c.text), 350)
      if (!c.opened) update('capsules', c.id, { opened: true }).catch(() => { })
    }
    box.appendChild(b)
  }
  G.from(box.children, { y: 30, opacity: 0, stagger: .05, duration: .6, ease: 'power3.out' })
}
setInterval(() => document.querySelectorAll('.cap .cd').forEach(e => { const s = Math.max(0, (+e.dataset.t - Date.now()) / 1000), d = Math.floor(s / 86400); e.textContent = (d ? d + ' j ' : '') + String(Math.floor(s / 3600) % 24).padStart(2, '0') + ':' + String(Math.floor(s / 60) % 60).padStart(2, '0') + ':' + String(Math.floor(s % 60)).padStart(2, '0') }), 1000)

/* ===== 02 bocal ===== */
const PAPERS = ['#f7c9c2', '#f3e1a6', '#c9dcf2', '#d6ecd2', '#f0d3f0', '#fff3e4']
let jar = []
function drawJar() {
  const inside = jar.filter(n => n.to === me() && !n.read), box = $('#jarIn'); box.textContent = ''
  inside.forEach((n, i) => { const p = el('div', 'p'); p.style.background = n.color || PAPERS[i % 6]; p.style.left = (10 + (i * 37) % 150) + 'px'; p.style.bottom = (6 + Math.floor(i / 5) * 14) + 'px'; p.style.transform = `rotate(${(i * 47) % 60 - 30}deg)`; box.appendChild(p) })
  $('#jarCount').textContent = inside.length ? inside.length + (inside.length > 1 ? ' mots attendent' : ' mot attend') + ' dans ton bocal' : 'Ton bocal est vide pour l’instant'
  $('#jarShake').disabled = !inside.length
}
$('#jarAdd').onclick = guard(async () => { const t = $('#jarText').value.trim(); if (!t) return; await add('jar', { from: me(), to: them(), text: t.slice(0, 160), color: PAPERS[Math.random() * 6 | 0], read: false, at: Date.now() }); $('#jarText').value = ''; toast('Plié et glissé dans le bocal de ' + NAME[them()] + '.') })
const shake = guard(async () => {
  const inside = jar.filter(n => n.to === me() && !n.read); if (!inside.length) return
  const n = inside[Math.random() * inside.length | 0]
  await new Promise(r => G.timeline({ onComplete: r }).to('#jar', { rotate: 14, duration: .08 }).to('#jar', { rotate: -14, duration: .12, repeat: 5, yoyo: true }).to('#jar', { rotate: 0, duration: .2 }))
  const s = $('#slip'); s.textContent = ''; s.append(el('span', 'k', 'De ' + NAME[n.from]), document.createTextNode(n.text)); s.style.background = n.color || '#fffaf0'; s.classList.add('on')
  G.fromTo(s, { scale: .1, rotate: -40, y: 200 }, { scale: 1, rotate: -2, y: 0, duration: .9, ease: 'back.out(1.6)' })
  update('jar', n.id, { read: true }).catch(() => { })
})
$('#jarShake').onclick = shake; $('#jar').onclick = shake; $('#jar').onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') shake() }
$('#slip').onclick = () => $('#slip').classList.remove('on')

/* ===== 03 le même ciel ===== */
function moonPhase(ms = Date.now()) { const P = 29.530588853, ref = Date.UTC(2000, 0, 6, 18, 14); return (((ms - ref) / 86400e3) % P + P) % P / P }
const MOONS = ['Nouvelle lune', 'Premier croissant', 'Premier quartier', 'Lune gibbeuse croissante', 'Pleine lune', 'Lune gibbeuse décroissante', 'Dernier quartier', 'Dernier croissant']
function drawMoon(c, ph) {
  const g = c.getContext('2d'), w = c.width, r = w * .42; g.clearRect(0, 0, w, w); g.save(); g.translate(w / 2, w / 2)
  g.fillStyle = '#2b2733'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill()
  const lit = Math.cos(ph * 2 * Math.PI), right = ph < .5; g.fillStyle = '#f6efdc'; g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, Math.PI / 2, !right); g.ellipse(0, 0, Math.abs(lit) * r, r, 0, Math.PI / 2, -Math.PI / 2, (lit > 0) === right); g.fill()
  g.restore()
}
{ const ph = moonPhase(); drawMoon($('#moonC'), ph); $('#moonN').textContent = MOONS[Math.round(ph * 8) % 8]; $('#moonP').textContent = 'éclairée à ' + Math.round((1 - Math.cos(ph * 2 * Math.PI)) / 2 * 100) + ' % · la même au-dessus de Paris et de Tokyo' }
$('#skyFile').onchange = guard(async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; toast('On accroche ton ciel…'); const m = await saveBlob(await imageBlob(f, assets ? 1400 : 900)); await add('skies', { by: me(), city: CITY(me()), day: dayKey(Date.now(), 'Europe/Paris'), img: m.id, imgData: m.data, at: Date.now() }); toast('Ciel ajouté.'); notify({ title: '☁️ Le ciel de ' + CITY(me()) + ' aujourd’hui', message: NAME[me()] + ' a photographié son ciel. Et le tien ?', tags: ['cloud'], page: 'carnet.html#ciel' }) })
let skies = []
function drawSkies() {
  const box = $('#skies'); box.textContent = ''; const days = [...new Set(skies.map(s => s.day))].sort().reverse().slice(0, 14)
  if (!days.length) box.appendChild(el('div', 'empty', 'Pas encore de ciel. Lève la tête !'))
  for (const d of days) {
    const row = el('div', 'skyday'), ms = Date.parse(d + 'T12:00:00Z'), dl = el('div', 'd', new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' }).format(ms)); dl.appendChild(el('small', '', MOONS[Math.round(moonPhase(ms) * 8) % 8])); row.appendChild(dl)
    for (const w of ['lina', 'evan']) { const s = skies.filter(x => x.day === d && x.by === w).sort(byAt).pop(), c = el('div', 'sky' + (s ? '' : ' none')); if (s) { c.style.backgroundImage = `url("${src(s.img, s.imgData)}")`; c.appendChild(el('span', '', CITY(w) + ' · ' + fmt(s.at, TZ(w), { hour: '2-digit', minute: '2-digit' }))) } else c.textContent = 'le ciel de ' + CITY(w) + ' manque'; row.appendChild(c) }
    box.appendChild(row)
  }
}

/* ===== 04 quand tu reviens ===== */
const CITIES = { Paris: [48.8566, 2.3522], Tokyo: [35.6762, 139.6503] }
let mapCity = CITY(them()) === 'Paris' ? 'Paris' : 'Paris', map = null, layer = null, places = []
mapCity = me() === 'lina' ? 'Paris' : 'Tokyo'
seg($('#mapCity'), [['Paris', 'Paris, mes adresses pour Evan'], ['Tokyo', 'Tokyo, ses adresses pour Lina']].map(([k, n]) => [k, me() === 'evan' ? (k === 'Paris' ? 'Paris, ses adresses pour toi' : 'Tokyo, mes adresses pour Lina') : (k === 'Paris' ? 'Paris, mes adresses pour Evan' : 'Tokyo, ses adresses pour toi')]), mapCity, k => { mapCity = k; map && map.flyTo(CITIES[k], 12, { duration: 1.6 }); drawPlaces() })
function initMap() {
  if (map || !window.L) return
  map = L.map('map', { zoomControl: true, scrollWheelZoom: false, attributionControl: true }).setView(CITIES[mapCity], 12)
  L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', { attribution: '© OpenStreetMap, © CARTO', maxZoom: 19 }).addTo(map)
  layer = L.layerGroup().addTo(map); drawPlaces()
}
new IntersectionObserver((es, o) => { if (es[0].isIntersecting) { initMap(); o.disconnect() } }).observe($('#map'))
function drawPlaces() {
  const list = places.filter(p => p.city === mapCity).sort(byAt), box = $('#places'); box.textContent = ''
  if (layer) { layer.clearLayers(); list.forEach(p => { const m = L.marker([p.lat, p.lon], { icon: L.divIcon({ className: '', html: `<div class="pin${p.done ? ' done' : ''}"></div>`, iconSize: [30, 30], iconAnchor: [15, 30] }) }).addTo(layer); const pop = el('div'); pop.append(el('b', '', p.name), el('br'), document.createTextNode(p.note || '')); m.bindPopup(pop) }) }
  if (!list.length) box.appendChild(el('div', 'empty', 'Aucune adresse à ' + mapCity + ' pour l’instant.'))
  for (const p of list) { const r = el('div', 'place'), t = el('div'); t.append(el('b', '', p.name), el('small', '', (p.note ? p.note + ' · ' : '') + 'épinglé par ' + NAME[p.by] + (p.done ? ' · on y est allés ✓' : ''))); const go = el('button', 'b sm', 'Voir'); go.onclick = () => map && map.flyTo([p.lat, p.lon], 16, { duration: 1.4 }); const dn = el('button', 'b sm', p.done ? 'Pas encore' : 'On y est allés'); dn.onclick = guard(() => update('places', p.id, { done: !p.done })); const rr = el('div', 'row'); rr.append(go, dn); r.append(t, rr); box.appendChild(r) }
}
let qT = 0
$('#plQ').addEventListener('input', () => { clearTimeout(qT); const q = $('#plQ').value.trim(); if (q.length < 3) { $('#plS').textContent = ''; return } qT = setTimeout(async () => {
  try { const [la, lo] = CITIES[mapCity], vb = [lo - .35, la + .25, lo + .35, la - .25].join(','), r = await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=fr&bounded=1&viewbox=${vb}&q=${encodeURIComponent(q)}`).then(r => r.json()), s = $('#plS'); s.textContent = ''
    for (const x of r) { const b = el('button', '', x.display_name.split(',').slice(0, 3).join(',')); b.onclick = guard(async () => { const note = prompt('Pourquoi cet endroit ? (facultatif)') || ''; await add('places', { by: me(), city: mapCity, name: (x.name || x.display_name.split(',')[0]).slice(0, 80), lat: +x.lat, lon: +x.lon, note: note.slice(0, 120), done: false, at: Date.now() }); $('#plQ').value = ''; s.textContent = ''; map && map.flyTo([+x.lat, +x.lon], 16, { duration: 1.4 }); notify({ title: '📍 Une adresse pour ton retour', message: NAME[me()] + ' a épinglé « ' + (x.name || x.display_name.split(',')[0]) + ' » à ' + mapCity + '.', tags: ['round_pushpin'], page: 'carnet.html#retour' }) }); s.appendChild(b) }
    if (!r.length) s.appendChild(el('div', 'media-note', 'Aucun lieu trouvé à ' + mapCity + '.'))
  } catch (e) { $('#plS').textContent = 'La recherche de lieux ne répond pas.' } }, 450) })

/* ===== 05 avion en papier ===== */
const PLANE = '<svg viewBox="0 0 64 40"><path d="M2 20 L62 2 L40 38 L30 24 Z" fill="#fff8f0" stroke="#1b1714" stroke-width="1.5" stroke-linejoin="round"/><path d="M62 2 L30 24 L26 34 Z" fill="#e9dfd0" stroke="#1b1714" stroke-width="1.5" stroke-linejoin="round"/></svg>'
function flyPlane(fromLeft = true, cb) {
  const f = el('div', 'flyer'); f.innerHTML = PLANE; document.body.appendChild(f)
  const W = innerWidth, H = innerHeight, path = { t: 0 }, sx = fromLeft ? -100 : W + 100, ex = fromLeft ? W + 120 : W / 2 - 45
  G.to(path, { t: 1, duration: fromLeft ? 2.2 : 1.8, ease: fromLeft ? 'power1.in' : 'power2.out', onUpdate: () => { const t = path.t, x = sx + (ex - sx) * t, y = H * .7 - Math.sin(t * Math.PI) * H * .45 + (fromLeft ? 0 : t * H * .1); f.style.transform = `translate(${x}px,${y}px) rotate(${fromLeft ? -20 + t * 40 : 200 - t * 20}deg) scale(${fromLeft ? 1 - t * .5 : .5 + t * .5})` }, onComplete: () => { f.remove(); cb && cb() } })
}
$('#plGo').onclick = guard(async () => { const t = $('#plText').value.trim(); if (!t) return; await add('planes', { from: me(), to: them(), text: t.slice(0, 160), at: Date.now() }); $('#plText').value = ''; flyPlane(true); lsSet('nj-plane-mine', Date.now()); notify({ title: '✈️ Avion en papier de ' + NAME[me()], message: t.slice(0, 160), tags: ['airplane'], page: 'carnet.html#avion' }) })
let planes = []
function drawPlanes() {
  const box = $('#planes'); box.textContent = ''; const list = planes.filter(p => p.to === me() || p.from === me()).sort(byAt).reverse().slice(0, 12)
  if (!list.length) box.appendChild(el('div', 'empty', 'Aucun avion n’a encore atterri.'))
  for (const p of list) { const r = el('div', 'plane'), ic = el('div'); ic.innerHTML = PLANE; const t = el('div'); t.append(el('b', '', p.text), el('span', 'media-note', (p.from === me() ? 'envoyé à ' + NAME[p.to] : 'de ' + NAME[p.from]) + ' · ' + ago(p.at))); r.append(ic, t); box.appendChild(r) }
  const seen = +(lsGet('nj-plane-seen') || 0), fresh = list.filter(p => p.to === me() && p.at > seen)
  if (fresh.length && seen) flyPlane(false)
  if (list.length) lsSet('nj-plane-seen', Math.max(seen, ...list.map(p => p.at)))
}

/* ===== 06 lettre cassette ===== */
const cassSVG = (label, color) => `<svg class="cass" viewBox="0 0 320 200" role="img" aria-label="Cassette"><rect x="4" y="4" width="312" height="192" rx="14" fill="${color}" stroke="#1b1714" stroke-width="3"/><rect x="28" y="22" width="264" height="74" rx="6" fill="#fbf7f0" stroke="#1b1714" stroke-width="2"/><text x="44" y="56" font-family="Zen Old Mincho"  font-size="22" fill="#1b1714" class="lb"></text><line x1="44" y1="74" x2="276" y2="74" stroke="#c63d2f" stroke-width="1.5"/><rect x="70" y="108" width="180" height="52" rx="26" fill="#1b1714"/><g class="reel" ><circle cx="112" cy="134" r="20" fill="#fbf7f0"/><path d="M112 116 V152 M94 134 H130 M99 121 L125 147 M125 121 L99 147" stroke="#1b1714" stroke-width="3"/></g><g class="reel"><circle cx="208" cy="134" r="20" fill="#fbf7f0"/><path d="M208 116 V152 M190 134 H226 M195 121 L221 147 M221 121 L195 147" stroke="#1b1714" stroke-width="3"/></g><path d="M40 196 L56 168 H264 L280 196" fill="none" stroke="#1b1714" stroke-width="3"/></svg>`
const CASS_COL = ['#f3b34c', '#c63d2f', '#7fa7d9', '#9bc59d', '#e7a1b6']
let caRec = null
$('#caRec').onclick = guard(async () => {
  if (caRec) { caRec.stop(); return }
  try { caRec = await record(90e3, t => $('#caT').textContent = Math.floor(t / 60000) + ':' + String(Math.floor(t / 1000) % 60).padStart(2, '0')) } catch (e) { $('#caMsg').textContent = micErr(e); return }
  $('#caRec').textContent = '■ Arrêter et envoyer'; $('#caRecI').hidden = false; $('#caMsg').textContent = ''
  const { blob, dur } = await caRec.done; caRec = null; $('#caRec').textContent = '● Enregistrer'; $('#caRecI').hidden = true
  if (dur < 1) return; $('#caMsg').textContent = 'Envoi de la cassette…'
  const m = await saveBlob(blob); await add('cassettes', { from: me(), to: them(), label: ($('#caLabel').value.trim() || 'Face A').slice(0, 40), audio: m.id, audioData: m.data, dur: Math.round(dur), color: CASS_COL[Math.random() * 5 | 0], at: Date.now() })
  $('#caLabel').value = ''; $('#caMsg').textContent = 'Cassette envoyée.'; notify({ title: '📼 Une cassette de ' + NAME[me()], message: 'Une lettre à sa voix, ' + Math.round(dur) + ' secondes.', tags: ['vhs'], page: 'carnet.html#cassette' })
})
let cassettes = [], curAudio = null
function drawCassettes() {
  const box = $('#cassettes'); box.textContent = ''; const list = cassettes.filter(c => c.to === me() || c.from === me()).sort(byAt).reverse()
  if (!list.length) box.appendChild(el('div', 'empty', 'Pas encore de cassette.'))
  for (const c of list) {
    const w = el('div'); w.innerHTML = cassSVG('', c.color || '#f3b34c'); w.querySelector('.lb').textContent = c.label; const svg = w.firstChild
    const bt = el('button', 'b sm', '▶ Écouter'), info = el('div', 'media-note', (c.from === me() ? 'pour ' + NAME[c.to] : 'de ' + NAME[c.from]) + ' · ' + (c.dur || '?') + ' s · ' + ago(c.at))
    bt.onclick = () => { const s = src(c.audio, c.audioData); if (!s) return toast('Cette cassette n’est lisible que sur la version partagée.'); if (curAudio) { curAudio.pause(); document.querySelectorAll('.cass.spin').forEach(x => x.classList.remove('spin')); if (curAudio._c === c.id) { curAudio = null; bt.textContent = '▶ Écouter'; return } } curAudio = new Audio(s); curAudio._c = c.id; svg.classList.add('spin'); bt.textContent = '■ Stop'; curAudio.onended = () => { svg.classList.remove('spin'); bt.textContent = '▶ Rembobiner et réécouter'; curAudio = null }; curAudio.play().catch(() => toast('Lecture impossible ici.')) }
    const row = el('div', 'row'); row.append(bt, info); w.append(row); box.appendChild(w)
  }
}

/* ===== 07 polaroid ===== */
$('#poFile').onchange = guard(async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; toast('Le polaroid sort de l’appareil…'); const m = await saveBlob(await imageBlob(f, assets ? 1000 : 700)); await add('polaroids', { from: me(), to: them(), img: m.id, imgData: m.data, caption: $('#poCap').value.trim().slice(0, 40), at: Date.now() }); $('#poCap').value = ''; notify({ title: '📸 Un polaroid de ' + NAME[me()], message: 'Il arrive voilé : secoue-le pour le développer.', tags: ['camera'], page: 'carnet.html#polaroid' }) })
let pols = []
function drawPols() {
  const box = $('#pols'); box.textContent = ''; const list = pols.filter(p => p.to === me() || p.from === me()).sort(byAt).reverse().slice(0, 12)
  if (!list.length) box.appendChild(el('div', 'empty', 'Pas encore de polaroid.'))
  list.forEach((p, i) => {
    const f = el('figure', 'pol'); f.style.margin = 0; f.style.transform = `rotate(${(i % 2 ? 1 : -1) * (2 + i % 3)}deg)`; const ph = el('div', 'ph'); ph.style.backgroundImage = `url("${src(p.img, p.imgData)}")`; f.append(ph, el('figcaption', '', p.caption || (p.from === me() ? 'pour ' + NAME[p.to] : 'de ' + NAME[p.from])))
    let dev = p.from === me() ? 1 : +(lsGet('nj-dev-' + p.id) || 0); const hint = el('div', 'hint', 'secoue-moi'); if (dev < 1) f.appendChild(hint)
    const paint = () => { ph.style.filter = `blur(${(1 - dev) * 14}px) brightness(${1 + (1 - dev) * 1.4}) sepia(${(1 - dev) * .6}) contrast(${.6 + dev * .4})`; hint.style.opacity = 1 - dev }
    paint(); let last = null
    const move = e => { if (dev >= 1) return; const x = e.clientX, y = e.clientY; if (last) { const v = Math.hypot(x - last[0], y - last[1]); dev = Math.min(1, dev + v / 4000); paint(); f.style.transform = `rotate(${(x - last[0]) * .3}deg)`; if (dev >= 1) { lsSet('nj-dev-' + p.id, 1); hint.remove(); G.fromTo(f, { scale: 1.06 }, { scale: 1, duration: .8, ease: 'elastic.out(1,.4)' }) } else if (Math.random() < .05) lsSet('nj-dev-' + p.id, dev.toFixed(2)) } last = [x, y] }
    f.addEventListener('pointerdown', e => { f.setPointerCapture(e.pointerId); last = null; f.addEventListener('pointermove', move) })
    f.addEventListener('pointerup', () => { f.removeEventListener('pointermove', move); f.style.transform = `rotate(${(i % 2 ? 1 : -1) * (2 + i % 3)}deg)` })
    f.addEventListener('mousemove', e => { if (e.buttons === 0) move(e) })
    box.appendChild(f)
  })
}

/* ===== 08 album de timbres ===== */
let letters = []
const stampImg = {}
function stampURL(kind) { if (stampImg[kind]) return stampImg[kind]; const c = document.createElement('canvas'); c.width = 300; c.height = 380; drawStampOn(c.getContext('2d'), 300, 380, kind); return stampImg[kind] = c.toDataURL() }
function drawAlbum() {
  const now = Date.now(), recv = letters.filter(l => (store.db ? l.from !== store.me : l.toCity === CITY(me())) && (l.arriveAt || 0) <= now).sort((a, b) => a.arriveAt - b.arriveAt)
  $('#stN').textContent = recv.length; const box = $('#album'); box.textContent = ''
  const n = Math.max(24, Math.ceil((recv.length + 4) / 8) * 8)
  for (let i = 0; i < n; i++) { const s = el('div', 'slot'), l = recv[i]; if (l) { const im = new Image(); im.src = stampURL((l.style && l.style.stamp) || 'avion'); im.alt = 'Timbre'; im.style.transform = `rotate(${((i * 37) % 9) - 4}deg)`; im.onclick = () => readOut('Timbre · lettre de ' + (l.fromCity || ''), 'Arrivée le ' + fmt(l.arriveAt, TZ(me()), { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) + '.\nPostée à ' + (l.fromCity || '') + ' le ' + fmt(l.sentAt, l.fromCity === 'Tokyo' ? 'Asia/Tokyo' : 'Europe/Paris', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) + '.'); const pm = el('div', 'pm'); pm.append(document.createTextNode((l.fromCity || '').toUpperCase()), el('br'), document.createTextNode(fmt(l.sentAt, 'Europe/Paris', { day: '2-digit', month: '2-digit', year: '2-digit' }))); s.append(im, pm) } box.appendChild(s) }
}

/* ===== 09 question du soir ===== */
const QS = ['Quel moment de ta journée aurais-tu voulu partager avec moi ?', 'Quelle odeur te fait penser à moi ?', 'Qu’est-ce qui t’a fait sourire aujourd’hui ?', 'Quelle chanson voudrais-tu qu’on écoute ensemble ce soir ?', 'Si je débarquais demain matin, où m’emmènerais-tu en premier ?', 'Qu’est-ce que tu as appris sur toi depuis qu’on est loin ?', 'Quel est ton souvenir préféré de nous deux, cette semaine ?', 'Qu’est-ce qui te manque le plus, là, tout de suite ?', 'Quelle petite habitude de moi trouves-tu adorable ?', 'Quel plat aimerais-tu me faire goûter ?', 'Qu’est-ce que tu n’as encore jamais osé me dire ?', 'Décris ta vue depuis ta fenêtre en trois mots.', 'Quel rêve as-tu fait récemment ?', 'Qu’est-ce qui t’a rendu fier ou fière cette semaine ?', 'Quelle est la prochaine chose que tu veux qu’on fasse à deux ?', 'Si on avait une journée parfaite à distance, elle ressemblerait à quoi ?', 'Quel mot japonais ou français tu voudrais m’apprendre ?', 'Qu’est-ce qui te fait peur en ce moment ?', 'Quelle est la plus petite chose qui t’a rendu heureux ou heureuse aujourd’hui ?', 'Où te vois-tu dans cinq ans ?', 'Quel film te fait penser à nous ?', 'Quelle est la première chose que tu feras quand on se retrouvera ?', 'De quoi as-tu besoin cette semaine ?', 'Quelle personne as-tu rencontrée récemment et pourquoi elle t’a marqué ?', 'Qu’est-ce que tu aimes dans ta ville que tu n’aurais pas remarqué avant ?', 'Si tu pouvais m’envoyer un objet par la pensée, lequel ?', 'Quel est ton moment préféré de la journée là-bas ?', 'Quelle chose de moi aimerais-tu mieux connaître ?', 'Qu’est-ce que tu ferais si tu avais une heure de plus aujourd’hui ?', 'Quelle est la meilleure chose qu’on t’ait dite cette semaine ?', 'Quel endroit voudrais-tu qu’on découvre ensemble un jour ?', 'Qu’est-ce qui t’aide quand je te manque ?', 'Quel détail de notre premier rendez-vous te reste en tête ?', 'Quelle est ta plus grande envie pour l’année qui vient ?', 'Raconte-moi un bruit que tu entends en ce moment.', 'Qu’est-ce que tu aimerais que je sache sur ta journée sans avoir à le dire ?', 'Quelle chanson tournait dans ta tête aujourd’hui ?', 'Si on écrivait un livre sur nous, quel serait le titre ?', 'Quelle chose simple te rend calme ?', 'Qu’est-ce que tu promets de me montrer quand on se reverra ?']
const qIndex = d => Math.floor(Date.parse(d + 'T00:00:00Z') / 86400e3) % QS.length
let answers = []
$('#qGo').onclick = guard(async () => { const t = $('#qAns').value.trim(); if (!t) return; const d = dayKey(Date.now(), 'Europe/Paris'); await add('answers', { day: d, by: me(), text: t.slice(0, 600), at: Date.now() }); $('#qAns').value = ''; notify({ title: '🌙 ' + NAME[me()] + ' a répondu à la question du soir', message: '« ' + QS[qIndex(d)] + ' » : réponds pour découvrir sa réponse.', tags: ['crescent_moon'], page: 'carnet.html#question' }) })
function drawQuestion() {
  const d = dayKey(Date.now(), 'Europe/Paris'); $('#qDay').textContent = 'Question du ' + new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).format(Date.parse(d + 'T12:00:00Z')); $('#qText').textContent = QS[qIndex(d)]
  const a = w => answers.filter(x => x.day === d && x.by === w).sort(byAt).pop(), mine = a(me()), theirs = a(them())
  $('#qMine').hidden = !!mine; const box = $('#qAnsBox'); box.textContent = ''
  for (const [w, x] of [[me(), mine], [them(), theirs]]) { const c = el('div', 'an' + (x && w === them() && !mine ? ' hidden' : '')); c.append(el('div', 'k', NAME[w]), el('p', '', x ? x.text : (w === me() ? 'pas encore répondu' : 'n’a pas encore répondu'))); if (x && w === them() && !mine) c.appendChild(el('div', 'lock', 'Réponds pour découvrir sa réponse')); box.appendChild(c) }
  if (mine && theirs) G.from(box.children, { rotateY: 90, opacity: 0, stagger: .15, duration: .8, ease: 'back.out(1.4)' })
  const past = $('#qPast'); past.textContent = ''
  const days = [...new Set(answers.map(x => x.day))].filter(x => x < d).sort().reverse().slice(0, 10)
  for (const pd of days) { const A = answers.filter(x => x.day === pd), l = A.find(x => x.by === 'lina'), e = A.find(x => x.by === 'evan'); if (!l || !e) continue; const det = el('details'), s = el('summary', '', QS[qIndex(pd)]); det.append(s, el('p', '', 'Lina : ' + l.text), el('p', '', 'Evan : ' + e.text)); past.appendChild(det) }
}

/* ===== 10 cadavre exquis ===== */
let stories = []
function drawExquis() {
  const box = $('#exBox'); box.textContent = ''; const cur = stories.filter(s => !s.done).sort(byAt).pop(), done = stories.filter(s => s.done).sort(byAt).reverse()
  if (!cur) { box.append(el('div', 'k', 'Nouvelle histoire'), el('div', 'empty', 'Commence une histoire : la première phrase est à toi.')); const t = el('input', 't'); t.maxLength = 200; t.placeholder = 'Il était une fois, entre Paris et Tokyo…'; const b = el('button', 'b red', 'Commencer'); b.onclick = guard(async () => { if (!t.value.trim()) return; await add('exquis', { lines: [{ by: me(), text: t.value.trim().slice(0, 200) }], done: false, at: Date.now() }); notify({ title: '🖋️ ' + NAME[me()] + ' a commencé une histoire', message: 'À toi d’écrire la phrase suivante.', tags: ['pen'], page: 'carnet.html#exquis' }) }); box.append(el('div', 'gap'), t, el('div', 'gap'), b) }
  else {
    const L = cur.lines || [], last = L[L.length - 1], myTurn = last.by !== me()
    box.append(el('div', 'k', L.length + (L.length > 1 ? ' phrases pliées' : ' phrase')))
    const st = el('div', 'strips'); for (let i = 0; i < L.length - 1; i++) st.appendChild(el('div', 'strip')); box.append(st)
    if (myTurn) { box.append(el('div', 'k', 'La dernière phrase, de ' + NAME[last.by]), el('div', 'last', last.text)); const t = el('input', 't'); t.maxLength = 200; t.placeholder = 'Ta phrase, qui suit…'; const b = el('button', 'b red', 'Plier et passer'); b.onclick = guard(async () => { if (!t.value.trim()) return; await update('exquis', cur.id, { lines: [...L, { by: me(), text: t.value.trim().slice(0, 200) }] }); notify({ title: '🖋️ À toi d’écrire', message: NAME[me()] + ' a ajouté une phrase à notre histoire.', tags: ['pen'], page: 'carnet.html#exquis' }) }); box.append(el('div', 'gap'), t, el('div', 'gap'), b) }
    else box.append(el('div', 'empty', 'C’est au tour de ' + NAME[them()] + ' d’écrire.'))
    if (L.length >= 6) { const u = el('button', 'b', 'Déplier l’histoire'); u.style.marginLeft = '10px'; u.onclick = guard(async () => { await update('exquis', cur.id, { done: true }) }); box.append(u) }
    G.from(st.children, { scaleY: 0, stagger: .04, duration: .4 })
  }
  for (const s of done.slice(0, 3)) { const d = el('div', 'story'); d.style.marginTop = '26px'; d.append(el('small', '', 'Histoire dépliée · ' + new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long' }).format(s.at))); for (const l of s.lines) { const sp = el('span', '', l.text); sp.title = NAME[l.by]; d.appendChild(sp) } box.appendChild(d); G.from(d.querySelectorAll('span'), { rotateX: -90, opacity: 0, stagger: .12, duration: .7, ease: 'power3.out' }) }
}

/* ===== 11 calendrier du retour ===== */
let prefs = [], boxes = [], calMode = 'mine'
seg($('#calMode'), [['mine', 'Mon calendrier'], ['theirs', 'Préparer le sien']], 'mine', k => { calMode = k; drawCal() })
$('#calRet').onchange = guard(async () => { const v = $('#calRet').value; if (!v) return; await add('prefs', { kind: 'retour', value: v, by: me(), at: Date.now() }); toast('Jour des retrouvailles enregistré.') })
function drawCal() {
  retourDay = (prefs.filter(p => p.kind === 'retour').sort(byAt).pop() || {}).value || ''; $('#calRet').value = retourDay
  const tz = TZ(calMode === 'mine' ? me() : them()), today = dayKey(Date.now(), tz), box = $('#cal'); box.textContent = ''
  if (!retourDay) { $('#calJ').textContent = '?'; box.appendChild(el('div', 'empty', 'Choisis le jour des retrouvailles pour faire apparaître le calendrier.')); box.firstChild.style.gridColumn = '1/-1'; return }
  const t0 = Date.parse(today + 'T00:00:00Z'), t1 = Date.parse(retourDay + 'T00:00:00Z'), left = Math.round((t1 - t0) / 86400e3); $('#calJ').textContent = left > 0 ? 'J-' + left : left === 0 ? 'Aujourd’hui !' : '♥'
  const owner = calMode === 'mine' ? me() : them(); let lastM = ''
  const first = new Date(t0), pad = (first.getUTCDay() + 6) % 7
  for (let ms = t0 - pad * 86400e3; ms <= Math.min(t1, t0 + 400 * 86400e3); ms += 86400e3) {
    const d = new Date(ms).toISOString().slice(0, 10), m = new Intl.DateTimeFormat('fr-FR', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(ms)
    if (m !== lastM && ms >= t0) { if (lastM) { box.appendChild(el('div', 'monthlbl', m)); const pd = (new Date(ms).getUTCDay() + 6) % 7; for (let i = 0; i < pd; i++) box.appendChild(el('div')) } else box.insertBefore(el('div', 'monthlbl', m), box.firstChild); lastM = m }
    if (ms < t0) { box.appendChild(el('div')); continue }
    const bx = boxes.find(b => b.to === owner && b.day === d), c = el('button', 'day'); c.type = 'button'; c.append(el('span', '', String(new Date(ms).getUTCDate())))
    if (d === today) c.classList.add('today'); if (d === retourDay) { c.classList.add('ret'); c.append(el('i', '', '✈︎')) }
    if (calMode === 'mine') {
      if (bx) { const open = d <= today; c.classList.add(bx.opened ? 'opened' : 'gift'); if (!open) c.classList.add('lockd'); c.append(el('i', '', bx.opened ? '✓' : '🎁')); c.onclick = () => { if (!open) { G.fromTo(c, { rotate: -8 }, { rotate: 0, duration: .6, ease: 'elastic.out(1,.3)' }); return toast('Cette case s’ouvre le ' + new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(ms) + '.') } G.to(c, { rotateY: 180, duration: .6, onComplete: () => { G.set(c, { rotateY: 0 }); readOut('Surprise de ' + NAME[bx.from] + ' · ' + new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(ms), bx.text) } }); if (!bx.opened) update('calbox', bx.id, { opened: true }).catch(() => { }) } }
    } else {
      c.style.cursor = 'pointer'; if (bx) { c.classList.add('gift'); c.append(el('i', '', '🎁')) }
      c.onclick = guard(async () => { const t = prompt((bx ? 'Remplacer la surprise du ' : 'Une surprise pour ' + NAME[them()] + ', le ') + new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(ms) + ' :', bx ? bx.text : ''); if (!t || !t.trim()) return; if (bx) await update('calbox', bx.id, { text: t.trim().slice(0, 600) }); else await add('calbox', { from: me(), to: them(), day: d, text: t.trim().slice(0, 600), opened: false, at: Date.now() }); toast('Surprise cachée.') })
    }
    box.appendChild(c)
  }
}

/* ===== 12 je pense à toi ===== */
let pings = []
$('#heart').onclick = guard(async () => {
  const lastSent = +(lsGet('nj-ping') || 0), b = $('#heart').getBoundingClientRect()
  G.fromTo('#heart svg', { scale: 1 }, { scale: 1.25, duration: .15, yoyo: true, repeat: 3, ease: 'power2.out' })
  for (let i = 0; i < 14; i++) { const s = el('div', 'spark', ['♥', '♡', '✦'][i % 3]); s.style.color = '#c63d2f'; s.style.left = b.left + b.width / 2 + 'px'; s.style.top = b.top + b.height / 2 + 'px'; document.body.appendChild(s); const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 160; G.to(s, { x: Math.cos(a) * v, y: Math.sin(a) * v - 60, opacity: 0, rotate: Math.random() * 90, duration: 1.2, ease: 'power2.out', onComplete: () => s.remove() }) }
  if (Date.now() - lastSent < 60e3) return toast('Ton cœur est déjà en route.')
  lsSet('nj-ping', Date.now()); await add('pings', { from: me(), at: Date.now() })
  notify({ title: '💓 ' + NAME[me()] + ' pense à toi', message: 'Là, maintenant, à ' + fmt(Date.now(), TZ(me()), { hour: '2-digit', minute: '2-digit' }) + ' à ' + CITY(me()) + '.', tags: ['heartbeat'], page: 'carnet.html#pense' })
})
function drawPings() {
  const td = dayKey(Date.now(), TZ(me())), o = pings.filter(p => p.from === them() && dayKey(p.at, TZ(me())) === td), m = pings.filter(p => p.from === me() && dayKey(p.at, TZ(me())) === td), last = pings.filter(p => p.from === them()).sort(byAt).pop()
  $('#pnOther').textContent = o.length ? NAME[them()] + ' a pensé à toi ' + (o.length === 1 ? 'une fois' : o.length + ' fois') : (last ? 'Dernier battement de ' + NAME[them()] + ' ' + ago(last.at) : NAME[them()] + ' n’a pas encore appuyé')
  $('#pnMine').textContent = m.length ? 'Tu as pensé à ' + NAME[them()] + ' ' + (m.length === 1 ? 'une fois' : m.length + ' fois') + ' aujourd’hui.' : 'Appuie sur le cœur.'
}

/* ===== 13 bonne nuit ===== */
let goodnights = []
const bedOf = w => (prefs.filter(p => p.kind === 'coucher' && p.by === w).sort(byAt).pop() || {}).value || '23:30'
$('#bnMe').onchange = guard(async () => { await add('prefs', { kind: 'coucher', by: me(), value: $('#bnMe').value || '23:30', at: Date.now() }); toast('Heure du coucher enregistrée.') })
$('#bnGo').onclick = guard(async () => {
  const t = $('#bnText').value.trim(); if (!t) return; const at = nextAt(bedOf(them()), TZ(them()))
  await add('goodnights', { from: me(), to: them(), text: t.slice(0, 300), at, created: Date.now() }); $('#bnText').value = ''
  const ok = await notify({ title: '🌙 Bonne nuit, de la part de ' + NAME[me()], message: t.slice(0, 300), tags: ['crescent_moon'], at, page: 'carnet.html#bonnenuit' })
  $('#bnMsg').textContent = 'Arrivera à ' + fmt(at, TZ(them()), { hour: '2-digit', minute: '2-digit' }) + ' à ' + CITY(them()) + ' (' + fmt(at, TZ(me()), { hour: '2-digit', minute: '2-digit' }) + ' chez toi).' + (ok ? '' : ' La notification n’a pas pu être programmée, il le verra ici.')
})
function drawBN() {
  $('#bnMe').value = bedOf(me()); $('#bnOtherK').textContent = NAME[them()] + ' se couche vers'; const b = bedOf(them()), at = nextAt(b, TZ(them()))
  $('#bnOther').textContent = b + ' à ' + CITY(them()) + ', soit ' + fmt(at, TZ(me()), { hour: '2-digit', minute: '2-digit' }) + ' chez toi'
  const box = $('#bnList'); box.textContent = ''; const mine = goodnights.filter(g => g.to === me() && g.at <= Date.now()).sort(byAt).reverse().slice(0, 3)
  for (const g of mine) { const r = el('div', 'last'); r.style.marginTop = '10px'; r.textContent = g.text; r.prepend(el('div', 'k', 'Bonne nuit de ' + NAME[g.from] + ' · ' + ago(g.at))); box.appendChild(r) }
}

/* ===== 14 météo du cœur ===== */
const MOODS = [['soleil', '☀️', 'Grand soleil'], ['eclaircie', '🌤️', 'Éclaircies'], ['nuage', '☁️', 'Nuageux'], ['pluie', '🌧️', 'Pluie'], ['orage', '⛈️', 'Orage'], ['arcenciel', '🌈', 'Arc-en-ciel'], ['neige', '❄️', 'Tout doux'], ['nuit', '🌙', 'Fatigué·e']]
let moods = [], pickM = ''
{ const p = $('#mpick'); for (const [k, ic, n] of MOODS) { const b = el('button', '', ic); b.type = 'button'; b.title = n; b.setAttribute('aria-label', n); b.onclick = () => { pickM = k; p.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b))) }; p.appendChild(b) } }
$('#mGo').onclick = guard(async () => { if (!pickM) return toast('Choisis ta météo.'); await add('moods', { by: me(), day: dayKey(), mood: pickM, word: $('#mWord').value.trim().slice(0, 40), at: Date.now() }); $('#mWord').value = ''; const M = MOODS.find(m => m[0] === pickM); notify({ title: M[1] + ' Météo de ' + NAME[me()] + ' : ' + M[2].toLowerCase(), message: 'Son ciel intérieur à ' + CITY(me()) + ' aujourd’hui.', tags: [], page: 'carnet.html#meteo' }) })
function drawMoods() {
  const box = $('#moods'); box.textContent = ''
  for (const w of [me(), them()]) { const x = moods.filter(m => m.by === w && m.day === dayKey(Date.now(), TZ(w))).sort(byAt).pop(), M = x && MOODS.find(m => m[0] === x.mood), c = el('div', 'mood'); c.append(el('div', 'k', NAME[w] + ' · ' + CITY(w)), el('div', 'ic', M ? M[1] : '·'), el('b', '', M ? (x.word || M[2]) : 'pas encore de météo')); const h = el('div', 'hist'); moods.filter(m => m.by === w).sort(byAt).slice(-14).forEach(m => { const mm = MOODS.find(q => q[0] === m.mood); if (mm) { const s = el('span', '', mm[1]); s.title = m.day + (m.word ? ' · ' + m.word : ''); h.appendChild(s) } }); c.appendChild(h); box.appendChild(c); if (M) G.fromTo(c.querySelector('.ic'), { y: -20, rotate: -15 }, { y: 0, rotate: 0, duration: 1.2, ease: 'elastic.out(1,.4)' }) }
}

/* ===== 15 paysage sonore ===== */
let snRec = null, sounds = []
$('#snRec').onclick = guard(async () => {
  if (snRec) return
  try { snRec = await record(10e3, t => $('#snT').textContent = Math.max(0, 10 - Math.floor(t / 1000))) } catch (e) { $('#snMsg').textContent = micErr(e); return }
  $('#snRecI').hidden = false; $('#snMsg').textContent = 'On écoute ta rue…'
  const { blob, dur } = await snRec.done; snRec = null; $('#snRecI').hidden = true; $('#snMsg').textContent = 'Envoi…'
  const peaks = await peaksOf(blob), m = await saveBlob(blob)
  await add('sounds', { by: me(), city: CITY(me()), label: ($('#snLabel').value.trim() || 'Sans titre').slice(0, 50), audio: m.id, audioData: m.data, peaks, dur: Math.round(dur), at: Date.now() })
  $('#snLabel').value = ''; $('#snMsg').textContent = 'Gardé dans nos paysages sonores.'; notify({ title: '🎧 Le son de ' + CITY(me()), message: NAME[me()] + ' a enregistré 10 secondes autour de lui ou d’elle.', tags: ['headphones'], page: 'carnet.html#sons' })
})
function drawSounds() {
  const box = $('#sounds'); box.textContent = ''; const list = sounds.slice().sort(byAt).reverse().slice(0, 20)
  if (!list.length) box.appendChild(el('div', 'empty', 'Aucun son enregistré pour l’instant.'))
  for (const s of list) {
    const r = el('div', 'snd'), b = el('button', 'pl', '▶'), cv = el('canvas'), t = el('div'); cv.width = 600; cv.height = 96; b.setAttribute('aria-label', 'Écouter ' + s.label)
    t.append(el('b', '', s.label), el('div', 'media-note', s.city + ' · ' + NAME[s.by] + ' · ' + ago(s.at)))
    const draw = (p = 0) => { const g = cv.getContext('2d'), P = s.peaks && s.peaks.length ? s.peaks : Array.from({ length: 90 }, (_, i) => .2 + .2 * Math.sin(i)); g.clearRect(0, 0, 600, 96); const bw = 600 / P.length, mx = Math.max(.05, ...P); P.forEach((v, i) => { const h = Math.max(4, v / mx * 88); g.fillStyle = i / P.length < p ? '#c63d2f' : '#cfc3b2'; g.fillRect(i * bw + 1, 48 - h / 2, bw - 2, h) }) }
    draw(); let au = null
    b.onclick = () => { const u = src(s.audio, s.audioData); if (!u) return toast('Ce son n’est lisible que sur la version partagée.'); if (au) { au.pause(); au = null; b.textContent = '▶'; draw(); return } au = new Audio(u); b.textContent = '■'; au.ontimeupdate = () => draw(au.currentTime / (au.duration || s.dur || 10)); au.onended = () => { au = null; b.textContent = '▶'; draw() }; au.play().catch(() => toast('Lecture impossible ici.')) }
    const wrap = el('div'); wrap.append(t, cv); r.append(b, wrap, el('span', 'k', s.city)); box.appendChild(r)
  }
}

/* ===== data ===== */
async function boot() {
  clocks(); await store.ready
  if (window.claude && window.claude.use) { try { assets = await window.claude.use('assets') } catch (e) { } }
  watch('capsules', l => { caps = l; drawCaps() })
  watch('jar', l => { jar = l; drawJar() })
  watch('skies', l => { skies = l; drawSkies() })
  watch('places', l => { places = l; drawPlaces() })
  watch('planes', l => { planes = l; drawPlanes() })
  watch('cassettes', l => { cassettes = l; drawCassettes() })
  watch('polaroids', l => { pols = l; drawPols() })
  if (store.db) watch('letters', l => { letters = l; drawAlbum() }); else { try { letters = JSON.parse(localStorage.getItem('notre-journal-3d')) || [] } catch (e) { } drawAlbum() }
  watch('answers', l => { answers = l; drawQuestion() })
  watch('exquis', l => { stories = l; drawExquis() })
  watch('prefs', l => { prefs = l; drawCal(); drawBN() })
  watch('calbox', l => { boxes = l; drawCal() })
  watch('pings', l => { pings = l; drawPings() })
  watch('goodnights', l => { goodnights = l; drawBN() })
  watch('moods', l => { moods = l; drawMoods() })
  watch('sounds', l => { sounds = l; drawSounds() })
  setInterval(() => { drawPings(); }, 60e3)
}
boot()
