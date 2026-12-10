#!/usr/bin/env python3
"""Vérifie qu'aucune page ne passe sous l'encoche / la barre d'état de l'iPhone,
ni sous la barre du site, en portrait et en paysage.

Usage : python3 outils/verif-iphone/verif.py [page.html,...]
Sort avec le code 1 (et liste les fautes) si quelque chose chevauche.
Captures dans /tmp/verif-iphone/.
"""
import glob, json, os, re, subprocess, sys, time

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
NM = os.path.join(ICI, 'node_modules')
OUT = '/tmp/verif-iphone'
PORT = 8799

# Pages qui n'ont pas la barre du site (outils internes)
IGNORE = {'nettoyage.html', 'mot-de-passe.html'}

if not os.path.isdir(os.path.join(NM, 'three')):
    subprocess.run(['npm', 'i', '--silent', '--prefix', ICI, 'three@0.160.0', 'gsap', 'leaflet@1.9.4'], check=True)

try:
    from playwright.sync_api import sync_playwright
except ImportError:
    subprocess.run([sys.executable, '-m', 'pip', 'install', '-q', '--break-system-packages', 'playwright'], check=True)
    subprocess.run([sys.executable, '-m', 'playwright', 'install', 'chromium'], check=True)
    from playwright.sync_api import sync_playwright

if len(sys.argv) > 1:
    pages = sys.argv[1].split(',')
else:
    pages = sorted(os.path.basename(p) for p in glob.glob(os.path.join(RACINE, '*.html')))
pages = [p for p in pages if p not in IGNORE]

# Le contrôle fait dans la page : liste des éléments visibles mal placés
SONDE = r"""
(ins) => {
  const fautes = [], W = innerWidth, H = innerHeight
  const bar = document.querySelector('.cx-bar')
  // la barre « utile » : ses boutons et son titre, pas sa marge transparente
  const B = bar && [...bar.querySelectorAll('a,button,span,b,div')].map(e => e.getBoundingClientRect()).filter(r => r.width && r.height)
    .reduce((u, r) => u ? { top: Math.min(u.top, r.top), bottom: Math.max(u.bottom, r.bottom), left: Math.min(u.left, r.left), right: Math.max(u.right, r.right) } : r, null)
  const vu = el => {
    for (let e = el; e && e !== document.body; e = e.parentElement) {
      const s = getComputedStyle(e)
      if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < .05) return false
    }
    return true
  }
  const nom = el => (el.id ? '#' + el.id : el.tagName.toLowerCase() + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\s+/).join('.') : '')).slice(0, 60)
  const texte = el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())
  for (const el of document.body.querySelectorAll('*')) {
    const tag = el.tagName
    const cible = texte(el) || ['BUTTON', 'A', 'INPUT', 'SELECT', 'TEXTAREA', 'IMG'].includes(tag)
    if (!cible) continue
    const r = el.getBoundingClientRect()
    if (r.width < 2 || r.height < 2 || r.bottom <= 0 || r.top >= H || r.right <= 0 || r.left >= W) continue
    if (tag === 'IMG' && r.width > W * .6) continue
    if (!vu(el)) continue
    if (el.closest('[data-libre]')) continue
    // dans une bande qui défile sur le côté : seul le premier élément doit démarrer hors de l'encoche
    const sc = [...(function* (e) { for (e = e.parentElement; e && e !== document.body; e = e.parentElement) yield e })(el)].find(e => /auto|scroll/.test(getComputedStyle(e).overflowX) && e.scrollWidth > e.clientWidth + 1)
    if (sc) { const f = sc.firstElementChild; if (f && (el === f || f.contains(el))) { const fr = f.getBoundingClientRect(); if (ins.left && fr.left < ins.left - 1) fautes.push('bande qui défile collée à l’encoche : ' + nom(sc)) } continue }  // éléments qui tournent/bougent exprès (orbites), marqués data-libre
    // réellement peint à cet endroit (pas recouvert par un fond opaque)
    const cx = Math.min(W - 1, Math.max(0, (Math.max(r.left, 0) + Math.min(r.right, W)) / 2))
    const cy = Math.min(H - 1, Math.max(0, (Math.max(r.top, 0) + Math.min(r.bottom, H)) / 2))
    const dessus = document.elementFromPoint(cx, cy)
    const peint = dessus && (dessus === el || el.contains(dessus) || dessus.contains(el))
    const quoi = nom(el) + ' « ' + (el.innerText || el.value || el.alt || '').trim().slice(0, 30) + ' »'
    // 1. sous la barre d'état / l'encoche
    if (r.top < ins.top - 1 && r.bottom > 0 && peint) fautes.push('sous la barre d’état : ' + quoi)
    else if (ins.left && r.left < ins.left - 1 && peint) fautes.push('sous l’encoche (gauche) : ' + quoi)
    else if (ins.right && r.right > W - ins.right + 1 && peint) fautes.push('sous l’encoche (droite) : ' + quoi)
    // 2. sur la barre du site
    else if (B && !bar.contains(el) && !el.closest('#nj-chat,#essai,#cx-sky,#cx-sonne') && peint &&
             r.top < B.bottom - 2 && r.bottom > B.top + 2 && r.left < B.right && r.right > B.left)
      fautes.push('chevauche la barre du site : ' + quoi)
  }
  if (document.documentElement.scrollWidth > W + 1) fautes.push('la page déborde sur le côté (' + document.documentElement.scrollWidth + ' px pour ' + W + ')')
  return [...new Set(fautes)].slice(0, 25)
}
"""

# Le menu (la carte du ciel) : aucun texte ne doit en toucher un autre, ni un astre voisin, ni l'en-tête
SONDE_MENU = r"""
async (ins) => {
  const f = [], W = innerWidth, sky = document.getElementById('cx-sky'); if (!sky) return f
  const sc = sky.querySelector('.sc'), top = sky.querySelector('.top').getBoundingClientRect()
  for (const b of sky.querySelectorAll('.top button')) if (b.getBoundingClientRect().height > 48) f.push('menu : bouton coupé sur deux lignes « ' + b.innerText.replace(/\s+/g, ' ') + ' »')
  const H = sc ? sc.scrollHeight : innerHeight
  for (let pos = 0; pos <= Math.max(0, H - innerHeight); pos += Math.max(200, innerHeight * .6)) {
    if (sc) { sc.scrollTop = pos; await new Promise(r => setTimeout(r, 60)) }
    const T = [...sky.querySelectorAll('.bd')].map(a => ({ a, txt: [...a.querySelectorAll('text')].map(t => t.getBoundingClientRect()), corps: [...a.querySelectorAll('.mv > :not(.hit):not(text)')].map(e => e.getBoundingClientRect()).filter(r => r.width > 1 && r.width < W * .6) }))
    const inter = (p, q, m = 1) => p.left < q.right - m && p.right > q.left + m && p.top < q.bottom - m && p.bottom > q.top + m
    const nom = a => a.getAttribute('aria-label')
    for (const x of T) for (const r of x.txt) {
      if (r.bottom < 0 || r.top > innerHeight) continue
      if (r.left < ins.left - 1 || r.right > W - ins.right + 1) f.push('menu : « ' + nom(x.a) + ' » sort de l’écran')
      if (r.top < top.bottom - 2 && r.bottom > top.top && (!sc || sc.scrollTop === 0)) f.push('menu : « ' + nom(x.a) + ' » sous l’en-tête')
      for (const y of T) { if (y === x) continue
        if (y.txt.some(q => inter(r, q))) f.push('menu : « ' + nom(x.a) + ' » touche « ' + nom(y.a) + ' »')
        if (y.corps.some(q => inter(r, q, 3))) f.push('menu : le texte de « ' + nom(x.a) + ' » passe sur l’astre de « ' + nom(y.a) + ' »') }
      for (const ft of sky.querySelectorAll('.foot, text.ft')) { const q = ft.getBoundingClientRect(); if (q.width && getComputedStyle(ft).display !== 'none' && inter(r, q)) f.push('menu : « ' + nom(x.a) + ' » touche le texte du bas') }
      const cur = x.a.querySelector('circle[stroke-dasharray]'); if (cur && inter(r, cur.getBoundingClientRect(), 2)) f.push('menu : « ' + nom(x.a) + ' » touche son cercle rouge')
    }
    if (!sc || sc.scrollHeight <= innerHeight) break
  }
  if (sc) sc.scrollTop = 0
  return [...new Set(f)]
}
"""
MENU_PAGES = {'index.html', 'cuisine.html', 'journal.html', 'chambre-noire.html'}

MODES = [
    ('portrait', {'width': 390, 'height': 844}, {'top': 47, 'bottom': 34, 'left': 0, 'right': 0}),
    ('paysage', {'width': 844, 'height': 390}, {'top': 0, 'bottom': 21, 'left': 47, 'right': 47}),
]

os.makedirs(OUT, exist_ok=True)
srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=RACINE,
                       stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1.5)
bilan = {}
try:
    with sync_playwright() as p:
        b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
        for mode, vp, ins in MODES:
            ctx = b.new_context(viewport=vp, has_touch=True, is_mobile=True, device_scale_factor=1,
                                user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 18_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.6 Mobile/15E148 Safari/604.1')
            ctx.add_init_script("window.__NJ_VERIF=true;document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='#essai{display:none!important}';document.head.appendChild(s)});try{for(const[k,v]of Object.entries({'nj-who':'evan','nj-cle':'local','nj-cabine-vu-evan':'1','nj-notif':'off','nj-essai':'1','nj-cuisine':'1'}))localStorage.setItem(k,v);sessionStorage.setItem('cx-sonne-x','1')}catch(e){}")

            def rt(r):
                u = r.request.url
                if re.search(r'/lib\.js(\?|$)', u) and u.startswith(f'http://127.0.0.1:{PORT}'):
                    return r.fulfill(path=os.path.join(ICI, 'stub-lib.js'), headers={'Content-Type': 'application/javascript'})
                if u.startswith(f'http://127.0.0.1:{PORT}'):
                    if u.split('?')[0].endswith('/sw.js'):
                        return r.abort()
                    return r.continue_()
                if 'three@0.160.0/' in u:
                    return r.fulfill(path=os.path.join(NM, 'three', u.split('three@0.160.0/')[1].split('?')[0]))
                if 'gsap' in u:
                    return r.fulfill(path=os.path.join(NM, 'gsap/dist/gsap.min.js'))
                if 'fonts.googleapis' in u:
                    return r.fulfill(path=os.path.join(ICI, 'fonts.css'), headers={'Content-Type': 'text/css'})
                if 'leaflet@1.9.4' in u:
                    return r.fulfill(path=os.path.join(NM, 'leaflet/dist', u.split('/dist/')[1].split('?')[0]))
                return r.abort()
            ctx.route('**/*', rt)
            for n in pages:
                pg = ctx.new_page()
                s = ctx.new_cdp_session(pg)
                s.send('Emulation.setSafeAreaInsetsOverride', {'insets': ins})
                try:
                    pg.goto(f'http://127.0.0.1:{PORT}/{n}', wait_until='commit', timeout=20000)
                    pg.wait_for_timeout(8000)
                    f = pg.evaluate(SONDE, ins)
                    if n in MENU_PAGES:
                        pg.evaluate("document.querySelector('.cx-burger') && document.querySelector('.cx-burger').click()")
                        pg.wait_for_timeout(700)
                        f += pg.evaluate(SONDE_MENU, ins)
                        pg.screenshot(path=f'{OUT}/{mode}_menu_{n}.png')
                        pg.evaluate("document.querySelector('.cx-fermer') && document.querySelector('.cx-fermer').click()")
                except Exception as e:
                    f = ['la page n’a pas pu être vérifiée : ' + str(e)[:120]]
                pg.screenshot(path=f'{OUT}/{mode}_{n}.png')
                if f:
                    bilan[f'{n} ({mode})'] = f
                pg.close()
            ctx.close()
        b.close()
finally:
    srv.kill()

if bilan:
    print('✗ CHEVAUCHEMENTS TROUVÉS\n')
    for k, v in bilan.items():
        print(k)
        for x in v:
            print('   -', x)
    print(f'\nCaptures : {OUT}/')
    sys.exit(1)
print(f'✓ {len(pages)} pages vérifiées en portrait et en paysage, rien ne chevauche.')
