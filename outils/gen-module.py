# Fabrique jeu/<nom>.js à partir d'une ancienne page 3D (studio.html, magasin.html) : la page tourne dans le jeu même,
# par-dessus la partie, sans changer de page. Usage : python3 outils/gen-module.py studio.html studio3d
import re, json, sys
page, nom = sys.argv[1], sys.argv[2]
ROOT = 'm-' + nom
src = open(page, encoding='utf-8').read()
css = re.search(r'<style>(.*?)</style>', src, re.S).group(1)
def regles(t):
    out, i, n = [], 0, len(t)
    while i < n:
        j = t.find('{', i)
        if j < 0: break
        sel = t[i:j].strip(); d = 1; k = j + 1
        while d and k < n:
            if t[k] == '{': d += 1
            elif t[k] == '}': d -= 1
            k += 1
        out.append((sel, t[j+1:k-1])); i = k
    return out
def pref(sel):
    o = []
    for s in sel.split(','):
        s = s.strip()
        if not s: continue
        if s in (':root', 'html', 'body', 'html,body'): o.append('#' + ROOT); continue
        if s == '*': o.append('#' + ROOT + ' *'); continue
        s = re.sub(r'^(html|body)\s+', '', s)
        o.append('#' + ROOT + ' ' + s)
    return ','.join(o)
def rendre(rs):
    o = []
    for sel, body in rs:
        sel = re.sub(r'/\*.*?\*/', '', sel, flags=re.S).strip()
        if sel.startswith('@keyframes'): o.append(sel + '{' + body + '}'); continue
        if sel.startswith('@media') or sel.startswith('@supports'):
            o.append(sel + '{' + rendre(regles(body)) + '}'); continue
        p = pref(sel)
        if p: o.append(p + '{' + body + '}')
    return ''.join(o)
CSS = rendre(regles(css)).replace("'Archivo'", "-apple-system").replace('Archivo', "-apple-system,sans-serif")
CSS += f"#{ROOT}{{position:fixed;inset:0;z-index:8000;display:none;overflow:hidden}}#{ROOT}.on{{display:block}}#{ROOT} canvas#c{{position:fixed;inset:0;width:100%;height:100%}}#{ROOT} .dest{{display:none!important}}#{ROOT} .m-ferme{{position:fixed;z-index:8100;right:calc(12px + env(safe-area-inset-right));top:calc(64px + env(safe-area-inset-top));width:42px;height:42px;border-radius:50%;border:1px solid #fff5;background:rgba(10,8,20,.7);color:#fff;font-size:18px}}"
corps = re.search(r'<body[^>]*>(.*?)<script', src, re.S).group(1)
corps = re.sub(r'<a href="cuisine\.html"[^>]*>.*?</a>', '', corps)
corps = re.sub(r'<a href="chambre-noire\.html"', '<a href="#" data-cn', corps)
corps += '<button type="button" class="m-ferme" aria-label="Revenir au jeu">✕</button>'
js = re.findall(r'<script type="module">(.*?)</script>', src, re.S)[-1]
imports = '\n'.join(l.replace("from './", "from '../") for l in js.split('\n') if l.startswith('import '))
code = '\n'.join(l for l in js.split('\n') if not l.startswith('import '))
code = code.replace("const $ = s => document.querySelector(s)", "const $ = s => RACINE.querySelector(s)")
code = code.replace("location.href = 'chambre-noire.html'", "(fermer(), window.__jeu && window.__jeu.aller('cn-jeu', 'debut'))")
code = re.sub(r'\bnotify\(\{', 'void ({', code)
if nom == 'magasin3d':
    R = [('ENVOYER DANS LA CUISINE', 'ACHETER POUR LA MAISON'), ('livré dans la cuisine, près de la porte.', 'dans le carton de la maison. Tu le poses où tu veux avec CONSTRUIRE.'),
         ("'LE MAGASIN', 'DANS LA CUISINE'", "'LE MAGASIN', 'NOS ACHATS'"), ('<a class="big" href="cuisine.html">ALLER LES PLACER</a>', '<button class="big" type="button" id="mPlacer">LES POSER DANS LA MAISON</button>'),
         ('envoyer dans la cuisine', 'acheter pour la maison'), ('« et la cuisine »', '« la maison »'), ('dans la cuisine', 'dans la maison')]
    for a, b in R: code = code.replace(a, b); corps = corps.replace(a, b)
    code = code.replace("$('#bK').onclick = openCuisine", "$('#bK').onclick = openCuisine\nRACINE.addEventListener('click', e => { if (!e.target.closest('#mPlacer')) return; fermer(); const J = window.__jeu; if (!J) return; const ici = J.ctx.PIECES_BATIR && J.L && J.ctx.PIECES_BATIR.includes(J.L.id); const go = () => J.ctx.carton && J.ctx.carton('achats'); if (ici) go(); else { J.aller('maison', 'debut'); setTimeout(go, 1600) } })")
out = f'''// FICHIER FABRIQUÉ par outils/gen-module.py à partir de {page} : ne pas modifier à la main.
// L'ancienne page tourne dans le jeu, par-dessus la partie, sans changer de page.
{imports}
const RACINE = document.createElement('div'); RACINE.id = {json.dumps(ROOT)}
{{ const st = document.createElement('style'); st.textContent = {json.dumps(CSS, ensure_ascii=False)}; document.head.appendChild(st)
  RACINE.innerHTML = {json.dumps(corps, ensure_ascii=False)}; document.body.appendChild(RACINE) }}
let VISIBLE = false, enAttente = null
const requestAnimationFrame = f => window.requestAnimationFrame(t => {{ if (VISIBLE) f(t); else enAttente = f }})
function fermer() {{ VISIBLE = false; RACINE.classList.remove('on'); window.__jeuPause && window.__jeuPause(false) }}
RACINE.querySelector('.m-ferme').onclick = fermer
RACINE.querySelectorAll('[data-cn]').forEach(a => a.onclick = e => {{ e.preventDefault(); fermer(); window.__jeu && window.__jeu.aller('cn-jeu', 'debut') }})
let lance = false
export function ouvrir() {{ VISIBLE = true; RACINE.classList.add('on'); window.__jeuPause && window.__jeuPause(true); dispatchEvent(new Event('resize'))
  if (!lance) {{ lance = true; lancer() }} else if (enAttente) {{ const f = enAttente; enAttente = null; window.requestAnimationFrame(f) }} }}
function lancer() {{
{code}
}}
'''
open(f'jeu/{nom}.js', 'w', encoding='utf-8').write(out)
print(f'jeu/{nom}.js', len(out))
