// Notre journal — shared finishing touches: custom cursor, ambient sound, presence of the other
import { store, resolveNames, nameOf } from './lib.js'

const page = document.body.dataset.page || 'monde'
const css = document.createElement('style')
css.textContent = `
@media (pointer:fine){html.nj-cur,html.nj-cur *{cursor:none!important}html.nj-cur input,html.nj-cur textarea{cursor:text!important}}
.nj-cursor{position:fixed;left:0;top:0;z-index:2147483646;pointer-events:none;width:34px;height:34px;margin:-17px 0 0 -17px;transition:width .25s,height .25s,margin .25s,opacity .3s}
.nj-cursor svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 3px 4px rgba(0,0,0,.25))}
.nj-cursor.big{width:54px;height:54px;margin:-27px 0 0 -27px}
.nj-dot{position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;width:6px;height:6px;margin:-3px 0 0 -3px;border-radius:50%;background:#ff3b2f}
.nj-sound{position:fixed;right:28px;top:86px;z-index:30;height:36px;padding:0 14px 0 10px;border-radius:18px;border:2px solid #17132b;background:#fff8f0;color:#17132b;font:500 11px 'Unbounded',sans-serif;text-transform:uppercase;letter-spacing:.04em;display:flex;align-items:center;gap:8px;box-shadow:0 3px 0 #ff3b2f}
.nj-sound i{display:flex;gap:2px;align-items:flex-end;height:14px}
.nj-sound i b{width:3px;background:#ff3b2f;border-radius:2px;height:4px;transition:height .2s}
.nj-sound.on i b{animation:njeq .9s ease-in-out infinite}
.nj-sound.on i b:nth-child(2){animation-delay:.2s}.nj-sound.on i b:nth-child(3){animation-delay:.4s}
@keyframes njeq{50%{height:14px}}
.nj-here{position:fixed;left:50%;top:84px;transform:translate(-50%,-140px);z-index:30;display:flex;align-items:center;gap:10px;padding:8px 16px 8px 12px;border-radius:20px;background:#fff8f0;color:#17132b;border:2px solid #17132b;box-shadow:0 4px 0 #ff3b2f;font:500 13px 'Familjen Grotesk',sans-serif;transition:transform .6s cubic-bezier(.2,.9,.2,1.2)}
.nj-here.on{transform:translate(-50%,0)}
.nj-here i{width:10px;height:10px;border-radius:50%;background:#30d67a;box-shadow:0 0 0 0 rgba(48,214,122,.6);animation:njping 1.6s infinite}
@keyframes njping{70%{box-shadow:0 0 0 10px rgba(48,214,122,0)}100%{box-shadow:0 0 0 0 rgba(48,214,122,0)}}
.nj-here b{font-weight:600}`
document.head.appendChild(css)

/* ---------- custom cursor: a little envelope (a nib on the journal) ---------- */
if (matchMedia('(pointer:fine)').matches && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  document.documentElement.classList.add('nj-cur')
  const cur = document.createElement('div'); cur.className = 'nj-cursor'; cur.setAttribute('aria-hidden', 'true')
  cur.innerHTML = page === 'journal'
    ? '<svg viewBox="0 0 40 40"><path d="M6 34 L14 18 L26 6 L34 14 L22 26 Z" fill="#17132b"/><path d="M6 34 L14 18 L22 26 Z" fill="#c9a35b"/><circle cx="12.5" cy="27.5" r="1.6" fill="#17132b"/></svg>'
    : '<svg viewBox="0 0 40 40"><rect x="5" y="10" width="30" height="20" rx="2.5" fill="#fff8f0" stroke="#17132b" stroke-width="2"/><path d="M6 11 L20 22 L34 11" fill="none" stroke="#17132b" stroke-width="2"/><circle cx="20" cy="22" r="3.4" fill="#ff3b2f"/></svg>'
  const dot = document.createElement('div'); dot.className = 'nj-dot'; dot.setAttribute('aria-hidden', 'true')
  document.body.append(cur, dot)
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y, vx = 0
  addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; const t = e.target; const hot = t.closest && (t.closest('a,button,label,select,[role=button],.poster') || (t.tagName === 'CANVAS' && /pointer|text/.test(t.style.cursor))); cur.classList.toggle('big', !!hot) }, { passive: true })
  addEventListener('pointerleave', () => { cur.style.opacity = 0 }); addEventListener('pointerenter', () => { cur.style.opacity = 1 })
  ;(function loop() { const nx = cx + (x - cx) * .22; vx = nx - cx; cx = nx; cy += (y - cy) * .22; cur.style.transform = `translate(${cx}px,${cy}px) rotate(${Math.max(-25, Math.min(25, vx * 2))}deg)`; dot.style.transform = `translate(${x}px,${y}px)`; requestAnimationFrame(loop) })()
}

/* ---------- ambient sound ---------- */
let AC = null, master = null, started = false, timers = []
let on = (() => { try { return localStorage.getItem('nj-sound') !== 'off' } catch (e) { return true } })()
const btn = document.createElement('button'); btn.className = 'nj-sound'; btn.type = 'button'
btn.innerHTML = '<i><b></b><b></b><b></b></i><span></span>'
const label = () => { btn.querySelector('span').textContent = on ? 'son' : 'son coupé'; btn.classList.toggle('on', on && started); btn.setAttribute('aria-pressed', String(on)) }
label(); document.body.appendChild(btn)
btn.addEventListener('click', () => { on = !on; try { localStorage.setItem('nj-sound', on ? 'on' : 'off') } catch (e) { } if (on) start(); else stop(); label() })
addEventListener('pointerdown', () => { if (on && !started) start() }, { once: false })
addEventListener('keydown', () => { if (on && !started) start() })

function start() {
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)() } catch (e) { return }
  if (AC.state === 'suspended') AC.resume()
  if (started) return; started = true; label()
  master = AC.createGain(); master.gain.value = 0; master.connect(AC.destination); master.gain.setTargetAtTime(.9, AC.currentTime, 1.5)
  // soft city bed (brown noise, low)
  const n = AC.sampleRate * 3, buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0); let last = 0
  for (let i = 0; i < n; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3 }
  const src = AC.createBufferSource(); src.buffer = buf; src.loop = true; const lp = AC.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = page === 'films' ? 220 : 380; const g = AC.createGain(); g.gain.value = page === 'monde' ? .05 : .09; src.connect(lp); lp.connect(g); g.connect(master); src.start()
  // slow dreamy pad
  const chords = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60, 64], [48, 52, 55, 59]], f = m => 440 * Math.pow(2, (m - 69) / 12)
  const padBus = AC.createGain(); padBus.gain.value = page === 'musique' ? .018 : .03; const plp = AC.createBiquadFilter(); plp.type = 'lowpass'; plp.frequency.value = 900; padBus.connect(plp); plp.connect(master)
  let ci = 0
  const playChord = () => { const t = AC.currentTime; for (const m of chords[ci % chords.length]) for (const det of [-6, 6]) { const o = AC.createOscillator(), gg = AC.createGain(); o.type = 'triangle'; o.frequency.value = f(m); o.detune.value = det; gg.gain.setValueAtTime(0, t); gg.gain.linearRampToValueAtTime(.5, t + 2.5); gg.gain.linearRampToValueAtTime(0, t + 9); o.connect(gg); gg.connect(padBus); o.start(t); o.stop(t + 9.2) } ci++ }
  playChord(); timers.push(setInterval(playChord, 8000))
  // music box on the planet
  if (page === 'monde') {
    const scale = [72, 74, 76, 79, 81, 84, 86, 88], box = AC.createGain(); box.gain.value = .05; box.connect(master)
    const pluck = () => { const t = AC.currentTime; for (let k = 0; k < 4; k++) { if (Math.random() < .3) continue; const o = AC.createOscillator(), gg = AC.createGain(); o.type = 'sine'; o.frequency.value = f(scale[Math.floor(Math.random() * scale.length)]); gg.gain.setValueAtTime(0, t + k * .45); gg.gain.linearRampToValueAtTime(.8, t + k * .45 + .01); gg.gain.exponentialRampToValueAtTime(.001, t + k * .45 + 2.2); o.connect(gg); gg.connect(box); o.start(t + k * .45); o.stop(t + k * .45 + 2.3) } }
    timers.push(setInterval(pluck, 2000))
  }
  // a cinema hum
  if (page === 'films') { const o = AC.createOscillator(), gg = AC.createGain(); o.frequency.value = 50; gg.gain.value = .012; o.connect(gg); gg.connect(master); o.start() }
}
function stop() { if (!started) return; started = false; timers.forEach(clearInterval); timers = []; const m = master; m.gain.setTargetAtTime(0, AC.currentTime, .3); setTimeout(() => { try { m.disconnect() } catch (e) { } }, 1500); label() }

/* ---------- presence of the other (shared version only) ---------- */
const here = document.createElement('div'); here.className = 'nj-here'; here.setAttribute('role', 'status'); here.innerHTML = '<i></i><span></span>'; document.body.appendChild(here)
const pageName = { monde: 'la planète', journal: 'le journal', musique: 'la musique', films: 'les films' }
;(async () => {
  await store.ready
  if (!(window.claude && window.claude.use)) return
  let room = null; try { room = await window.claude.use('room') } catch (e) { }
  if (!room) return
  try { await room.presence({ page, city: store.owner ? 'Paris' : 'Tokyo' }) } catch (e) { }
  room.onPeers(async ch => {
    const others = ch.peers.filter(p => !p.isMe && p.kind === 'viewer')
    window.dispatchEvent(new CustomEvent('nj-presence', { detail: others.map(p => ({ city: p.presence && p.presence.city, page: p.presence && p.presence.page })) }))
    if (!others.length) { here.classList.remove('on'); return }
    const o = others[0]; if (o.by) await resolveNames([o.by])
    const who = o.by ? nameOf(o.by) : 'Ton amour'
    here.querySelector('span').textContent = `${who === 'toi' ? 'L’autre' : who} est là, en ce moment, sur ${pageName[o.presence && o.presence.page] || 'le site'}`
    here.classList.add('on')
  }, () => { })
})()
