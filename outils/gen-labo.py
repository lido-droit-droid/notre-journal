# Fabrique jeu/labo.js à partir de chambre-noire.html : tous les postes du labo (panneaux, gestes dans le noir, calculs)
# sans la scène 3D de l'ancienne page, pour qu'ils s'ouvrent directement dans le jeu. Relancer après chaque changement de chambre-noire.html.
import re, json
src = open('chambre-noire.html', encoding='utf-8').read()
L = src.split('\n')
css = '\n'.join(L[11:73])  # lignes 12 à 73
# découpe en règles, en gardant les @media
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
JETE = re.compile(r'^(html|body|canvas#c|#load|\.dest|#top|#bar|#labs|button,input,select)')
def pref(sel):
    parts = []
    for s in sel.split(','):
        s = s.strip()
        if not s or JETE.match(s): continue
        if s == ':root' or s == '*': parts.append('#labo' if s == ':root' else '#labo *'); continue
        parts.append('#labo ' + s)
    return ','.join(parts)
def rendre(rs):
    o = []
    for sel, body in rs:
        sel = re.sub(r'/\*.*?\*/', '', sel, flags=re.S).strip()
        if sel.startswith('@media'):
            inner = rendre(regles(body))
            if inner: o.append(sel + '{' + inner + '}')
            continue
        p = pref(sel)
        if p: o.append(p + '{' + body + '}')
    return ''.join(o)
CSS = rendre(regles(css)).replace('Archivo', "-apple-system,BlinkMacSystemFont,'Helvetica Neue',sans-serif")
CSS += "#labo{font:12px/1.4 'IBM Plex Mono',monospace;text-transform:uppercase;letter-spacing:.03em;color:var(--moon)}#labo button,#labo input,#labo select{font:inherit;color:inherit}#labo button{cursor:pointer;text-transform:inherit}#labo #pan{z-index:9000}#labo canvas{position:static;inset:auto;width:auto;height:auto}#labo .strip canvas{display:block;max-width:none}#labo #pan .pi canvas.cv{max-width:100%;max-height:62vh}#labo #hint{z-index:9100}"
deb = next(i for i, l in enumerate(L) if l.startswith('const $ = s =>'))
scene = next(i for i, l in enumerate(L) if 'la scène 3D' in l)
panneau = next(i for i, l in enumerate(L) if '/* ================= le panneau' in l)
demarr = next(i for i, l in enumerate(L) if '/* ================= le démarrage' in l)
corps = '\n'.join(L[deb:scene]) + '\n' + '\n'.join(L[panneau:demarr])
corps = corps.replace("GRM.init({ pan, B, BA, seg, segs, range, esc, toast, col, store, me, NAME, notify,", "GRM.init({ pan, B, BA, seg, segs, range, esc, toast, col, store, me, NAME, notify: () => { },")
corps = re.sub(r'\bnotify\(\{', 'void ({', corps)  # pas de notification dans le jeu
corps = corps.replace("const $ = s => document.querySelector(s), me = who()", "const $ = s => document.querySelector(s); let me = who()")
html = '<div id="pan"><div class="pi"><header><div><div class="k" id="pK"></div><h2 id="pH"></h2></div><button type="button" id="pX" aria-label="Fermer">✕</button></header><div id="pb"></div></div></div>' + re.search(r'<div id="noir">.*?</div>\n', src, re.S).group(0).strip() + '<div id="hint" class="off"></div><input type="file" id="fCam" accept="image/*" capture="environment" hidden><input type="file" id="fGal" accept="image/*" hidden>'
out = f'''// FICHIER FABRIQUÉ par outils/gen-labo.py à partir de chambre-noire.html : ne pas modifier à la main.
// Les postes de la chambre noire, ouverts directement dans le jeu (sans la scène 3D de l'ancienne page).
import {{ store, watch, who, NAME }} from '../lib.js?v=19'
import * as LAB from '../chambre-lab.js?v=2'
import {{ COURS, FORMULES }} from '../chambre-cours.js?v=1'
import {{ compress }} from '../photos-lib.js?v=8'
import * as GRM from '../chambre-gr.js?v=4'
{{ const st = document.createElement('style'); st.textContent = {json.dumps(CSS, ensure_ascii=False)}; document.head.appendChild(st)
  const r = document.createElement('div'); r.id = 'labo'; r.innerHTML = {json.dumps(html, ensure_ascii=False)}; document.body.appendChild(r) }}
{corps}
function majFil() {{ }}
let pret = null
function demarrer() {{ if (pret) return pret; return pret = (async () => {{ try {{ await store.ready }} catch (e) {{ }} me = who()
  if (store.db) {{
    watch('chambre', a => {{ const e = a.find(x => x && x.id === 'etat'); if (e) {{ const {{ id, by, at, ...rest }} = e; ETAT = Object.assign({{ roll: 1, rolls: {{}}, flacons: {{}}, fix: 0 }}, rest) }} const s = a.find(x => x && x.id === 'essai-' + me); if (s) {{ const {{ id, ...rest }} = s; ESSAI = rest }} }})
    watch('chambre_poses', a => {{ POSES = a.filter(x => x && !x.hidden) }})
    watch('chambre_tirages', a => {{ TIRAGES = a.filter(x => x && !x.hidden) }})
    watch('chambre_gr', a => GRM.setPhotos(a))
    watch('chambre', a => {{ const g = a.find(x => x && x.id === 'gr-' + me); GRM.setProg(g && g.missions) }})
    watch('photos', a => {{ PHOTOS = a.filter(x => x && !x.gone && x.th).sort((p, q) => (q.at || 0) - (p.at || 0)) }})
    await sleep(700) }}
  try {{ localStorage.setItem('nj-ouvert-chambre', '1') }} catch (e) {{ }} }})() }}
export async function poste(k) {{ await demarrer(); ouvrir(k) }}
export const estOuvert = () => $('#pan').classList.contains('on') || $('#noir').classList.contains('on')
'''
open('jeu/labo.js', 'w', encoding='utf-8').write(out)
print('jeu/labo.js', len(out))
