# Met un numéro de version sur tous les fichiers du jeu (jeu/*.js, jeu/jeu.css), pour que les téléphones
# ne gardent jamais une vieille copie en mémoire. À lancer avant chaque mise en ligne du jeu.
import re, glob, time, os
os.chdir(os.path.join(os.path.dirname(__file__), '..'))
v = str(int(time.time()))
for f in glob.glob('jeu/*.js') + ['jeu.html']:
    s = open(f).read()
    s2 = re.sub(r"(['\"])(\./(?:jeu/)?[\w-]+\.(?:js|css))(?:\?v=\d+)?\1", lambda m: f"{m.group(1)}{m.group(2)}?v={v}{m.group(1)}", s)
    s2 = re.sub(r'href="jeu/jeu\.css(?:\?v=\d+)?"', f'href="jeu/jeu.css?v={v}"', s2)
    if s2 != s: open(f, 'w').write(s2)
print('jeu version', v)
