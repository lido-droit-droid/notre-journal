# Génère sw.js : la liste des fichiers du site (avec leur empreinte) que le téléphone garde pour marcher hors connexion.
# À relancer avant chaque mise en ligne : python3 outils/gen-sw.py
import hashlib, os, re, json
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)
EXT = ('.html', '.js', '.css', '.png', '.jpg', '.jpeg', '.webp', '.json', '.svg')
files = sorted(f for f in os.listdir('.') if os.path.isfile(f) and f.endswith(EXT) and f != 'sw.js')
h = {f: hashlib.sha1(open(f, 'rb').read()).hexdigest()[:12] for f in files}
refs = set(files)
pat = re.compile(r'''(?<![\w/.-])\.?/?([A-Za-z0-9_-]+\.(?:js|css|png|jpg|jpeg|webp|json|svg))(\?v=[0-9A-Za-z.]+)''')
for f in files:
    if not f.endswith(('.html', '.js')): continue
    for m in pat.finditer(open(f, encoding='utf-8', errors='ignore').read()):
        if m.group(1) in h: refs.add(m.group(1) + m.group(2))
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
CDN += sorted(set(re.findall(r'https://fonts\.googleapis\.com/css2\?[^"\'` )]+', ' '.join(open(f, encoding='utf-8', errors='ignore').read() for f in files if f.endswith('.html')))))
tpl = open('outils/sw-modele.js', encoding='utf-8').read()
out = tpl.replace('/*FICHIERS*/{}', json.dumps(liste, separators=(',', ':'))).replace('/*CDN*/[]', json.dumps(CDN, separators=(',', ':')))
open('sw.js', 'w', encoding='utf-8').write(out)
print(len(liste), 'fichiers,', len(CDN), 'bibliothèques')
