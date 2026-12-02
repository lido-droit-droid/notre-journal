// TMDB : recherche de films, fiches et affiches officielles (usage personnel, source citée sur la page)
const KEY = '76e6d0ef4b0d0543f7053b73bc6c0549', API = 'https://api.themoviedb.org/3'
export const IMG = (path, size = 'w500') => path ? `https://image.tmdb.org/t/p/${size}${path}` : ''
const get = (p, q = {}) => fetch(`${API}${p}?${new URLSearchParams({ api_key: KEY, language: 'fr-FR', ...q })}`).then(r => { if (!r.ok) throw new Error('tmdb ' + r.status); return r.json() })

export async function search(query) {
  const j = await get('/search/movie', { query, include_adult: 'false' })
  return (j.results || []).slice(0, 7).map(m => ({ id: m.id, title: m.title, original: m.original_title, year: (m.release_date || '').slice(0, 4), poster: m.poster_path || '', pop: m.popularity }))
}
export async function details(id) {
  const m = await get('/movie/' + id, { append_to_response: 'credits,videos', include_video_language: 'fr,en,ja,null' })
  const dir = (m.credits && m.credits.crew || []).filter(c => c.job === 'Director').map(c => c.name)
  const vids = (m.videos && m.videos.results || []).filter(v => v.site === 'YouTube')
  const tr = vids.find(v => v.type === 'Trailer' && v.iso_639_1 === 'fr') || vids.find(v => v.type === 'Trailer') || vids.find(v => v.type === 'Teaser') || vids[0]
  return {
    tmdbId: m.id, title: m.title, year: (m.release_date || '').slice(0, 4), runtime: m.runtime || 0, director: dir.slice(0, 2).join(' & '),
    poster: m.poster_path || '', backdrop: m.backdrop_path || '', overview: (m.overview || '').slice(0, 600), genres: (m.genres || []).map(g => g.name).slice(0, 3),
    trailer: tr ? 'https://www.youtube.com/watch?v=' + tr.key : ''
  }
}
export const runtimeLabel = n => n ? (Math.floor(n / 60) ? Math.floor(n / 60) + ' h ' + String(n % 60).padStart(2, '0') : n + ' min') : ''

/* autocomplete under an input: calls onPick(details) */
export function attach(input, onPick, { dark = false } = {}) {
  const box = document.createElement('div'); box.className = 'tmdb-ac' + (dark ? ' dark' : ''); box.setAttribute('role', 'listbox'); box.hidden = true
  input.parentElement.style.position = input.parentElement.style.position || 'relative'; input.insertAdjacentElement('afterend', box)
  input.setAttribute('autocomplete', 'off'); input.setAttribute('aria-autocomplete', 'list')
  let t = 0, seq = 0, items = [], active = -1
  const render = () => { box.textContent = ''; items.forEach((m, i) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'tmdb-it' + (i === active ? ' on' : ''); b.setAttribute('role', 'option'); const im = document.createElement('span'); im.className = 'tmdb-po'; if (m.poster) im.style.backgroundImage = `url(${IMG(m.poster, 'w92')})`; const tx = document.createElement('span'); tx.className = 'tmdb-tx'; const ti = document.createElement('b'); ti.textContent = m.title; const sub = document.createElement('small'); sub.textContent = [m.year, m.original !== m.title ? m.original : ''].filter(Boolean).join(' · '); tx.append(ti, sub); b.append(im, tx); b.onmousedown = e => e.preventDefault(); b.onclick = () => pick(i); box.appendChild(b); if (window.gsap) window.gsap.from(b, { y: 10, opacity: 0, duration: .35, delay: i * .03 }) }); box.hidden = !items.length }
  async function pick(i) { const m = items[i]; if (!m) return; box.hidden = true; input.value = m.title; try { onPick(await details(m.id)) } catch (e) { onPick({ title: m.title, year: m.year, poster: m.poster, tmdbId: m.id }) } }
  input.addEventListener('input', () => { clearTimeout(t); const q = input.value.trim(); if (q.length < 2) { items = []; render(); return } t = setTimeout(async () => { const my = ++seq; try { const r = await search(q); if (my !== seq) return; items = r; active = -1; render() } catch (e) { items = []; render() } }, 220) })
  input.addEventListener('keydown', e => { if (box.hidden) return; if (e.key === 'ArrowDown') { active = Math.min(items.length - 1, active + 1); render(); e.preventDefault() } else if (e.key === 'ArrowUp') { active = Math.max(0, active - 1); render(); e.preventDefault() } else if (e.key === 'Enter' && active >= 0) { e.preventDefault(); pick(active) } else if (e.key === 'Escape') box.hidden = true })
  input.addEventListener('blur', () => setTimeout(() => box.hidden = true, 150))
  if (!document.getElementById('tmdb-css')) { const s = document.createElement('style'); s.id = 'tmdb-css'; s.textContent = `.tmdb-ac{position:absolute;left:0;right:0;top:calc(100% + 6px);z-index:90;background:#fbf7f0;color:#1b1714;border-radius:16px;box-shadow:0 24px 50px -16px rgba(0,0,0,.5);padding:6px;max-height:420px;overflow:auto;text-align:left}
.tmdb-it{display:flex;gap:12px;align-items:center;width:100%;border:0;background:none;padding:6px;border-radius:12px;cursor:pointer;text-align:left;font:inherit;color:inherit}
.tmdb-it:hover,.tmdb-it.on{background:#ece3d5}
.tmdb-po{flex:none;width:40px;height:60px;border-radius:5px;background:#d9cfc0 center/cover}
.tmdb-tx b{display:block;font:400 19px/1.15 'Yomogi',cursive}.tmdb-tx small{font:400 12px 'Zen Kaku Gothic New',sans-serif;color:#7a7066}` ; document.head.appendChild(s) }
}
