# Génère sw.js : la liste des fichiers du site (avec leur empreinte) que le téléphone garde pour marcher hors connexion.
# À relancer avant chaque mise en ligne : python3 outils/gen-sw.py
import hashlib, os, re, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
EXT = ('.html', '.js', '.css', '.png', '.jpg', '.jpeg', '.webp', '.json', '.svg')
EXT = EXT + ('.glb',)
files = sorted(f for f in os.listdir('.') if os.path.isfile(f) and f.endswith(EXT) and f != 'sw.js')
# le jeu et ses modèles 3D, dans leurs dossiers
for d in ('jeu', 'modeles'):
    if os.path.isdir(d): files += sorted(d + '/' + f for f in os.listdir(d) if f.endswith(EXT))
h = {f: hashlib.sha1(open(f, 'rb').read()).hexdigest()[:12] for f in files}
refs = set(files)
pat = re.compile(r'''(?<![\w/.-])\.?/?([A-Za-z0-9_-]+\.(?:js|css|png|jpg|jpeg|webp|json|svg))(\?v=[0-9A-Za-z.]+)''')
for f in files:
    if not f.endswith(('.html', '.js')): continue
    d = os.path.dirname(f)
    for m in re.finditer(r'''['"`(]((?:\.{1,2}/)?(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_-]+\.(?:js|css|png|jpg|jpeg|webp|json|svg|glb))(\?v=[0-9A-Za-z.]+)''', open(f, encoding='utf-8', errors='ignore').read()):
        cible = os.path.normpath(os.path.join(d, m.group(1))).replace(os.sep, '/')
        if cible in h: refs.add(cible + m.group(2))
liste = {r: h[r.split('?')[0]] for r in sorted(refs)}
CDN = [
 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js',
 *['https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/' + a for a in sorted(set(re.findall(r'three/addons/([A-Za-z0-9/_.-]+\.js)', ' '.join(open(f, encoding='utf-8', errors='ignore').read() for f in files if f.endswith(('.html', '.js'))))))],
 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js',
 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js',
 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js',
 'https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js',
 'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js',
 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js', 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css',
 'https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/4.7.1/maplibre-gl.min.js', 'https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/4.7.1/maplibre-gl.min.css',
 'https://www.gstatic.com/draco/versioned/decoders/1.5.6/draco_decoder.js', 'https://www.gstatic.com/draco/versioned/decoders/1.5.6/draco_decoder.wasm', 'https://www.gstatic.com/draco/versioned/decoders/1.5.6/draco_wasm_wrapper.js',
]
# les modules three.js importent eux-mêmes d'autres fichiers (EffectComposer → Pass, ShaderPass…) : on les ajoute aussi,
# sinon le jeu ne démarre pas hors connexion. On les lit dans la copie locale de three (outils/verif-iphone/node_modules).
JSM = 'outils/verif-iphone/node_modules/three/examples/jsm/'
DEJA = {'ShaderPass.js', 'Pass.js', 'MaskPass.js', 'CopyShader.js', 'LuminosityHighPassShader.js', 'OutputShader.js'}
if os.path.isdir(JSM):
    a_voir = [u.split('examples/jsm/')[1] for u in CDN if 'examples/jsm/' in u]; vus = set(a_voir)
    while a_voir:
        a = a_voir.pop(); chemin = JSM + a
        if not os.path.isfile(chemin): continue
        for imp in re.findall(r'''from\s+['"](\.{1,2}/[^'"]+)['"]''', open(chemin, encoding='utf-8').read()):
            r = os.path.normpath(os.path.join(os.path.dirname(a), imp)).replace(os.sep, '/')
            if r not in vus: vus.add(r); a_voir.append(r); CDN.append('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/' + r)
else:
    for r in ['postprocessing/Pass.js', 'postprocessing/ShaderPass.js', 'postprocessing/MaskPass.js', 'shaders/CopyShader.js', 'shaders/LuminosityHighPassShader.js', 'shaders/OutputShader.js', 'utils/BufferGeometryUtils.js']: CDN.append('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/' + r)
CDN += sorted(set(re.findall(r'https://fonts\.googleapis\.com/css2\?[^"\'` )]+', ' '.join(open(f, encoding='utf-8', errors='ignore').read() for f in files if f.endswith('.html')))))
tpl = open('outils/sw-modele.js', encoding='utf-8').read()
out = tpl.replace('/*FICHIERS*/{}', json.dumps(liste, separators=(',', ':'))).replace('/*CDN*/[]', json.dumps(CDN, separators=(',', ':')))
open('sw.js', 'w', encoding='utf-8').write(out)
print(len(liste), 'fichiers,', len(CDN), 'bibliothèques')
