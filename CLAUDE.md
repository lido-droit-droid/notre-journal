# Akai Ito · 赤い糸 — règles du dépôt

## Écran iPhone : rien ne doit chevaucher (règle absolue de Lina)
Evan utilise le site comme appli sur l'écran d'accueil d'un iPhone 13 (barre d'état transparente, encoche).
Tout ce qu'on crée doit respecter la zone sûre :

- Toutes les pages ont `viewport-fit=cover` dans la balise viewport.
- Tout élément `position:fixed` (ou absolu au niveau de la page) placé avec `top:` ajoute `env(safe-area-inset-top)`,
  avec `left:`/`right:` ajoute `env(safe-area-inset-left/right)`, avec `bottom:` ajoute `env(safe-area-inset-bottom)`.
  Exemple : `top:calc(64px + env(safe-area-inset-top))`.
- Le haut du contenu d'une page commence sous la barre du site : `padding-top:calc(90px + env(safe-area-inset-top))`.
- Les étiquettes qui suivent une scène 3D se cachent quand elles passent sous la barre du site ou l'encoche.
- Les éléments qui bougent exprès partout (orbites) portent `data-libre`.

## Avant chaque push
1. `sh outils/installer-hooks.sh` (une fois par clone) : branche `outils/hooks/pre-push`.
2. Le hook lance `python3 outils/verif-iphone/verif.py` : chaque page en portrait (barre d'état 47 px)
   et en paysage (encoche 47 px). Le push est refusé si quelque chose chevauche.
   Ne jamais contourner avec `--no-verify`.
3. `python3 outils/gen-sw.py` puis `date +%s > version.txt`.

## Jeu (jeu.html, jeu/)
Avant chaque mise en ligne du jeu : `python3 outils/version-jeu.py` (numéro de version sur tous ses fichiers).
Fichiers fabriqués (ne pas modifier à la main) : `jeu/labo.js` (depuis chambre-noire.html, `python3 outils/gen-labo.py`),
`jeu/studio3d.js` et `jeu/magasin3d.js` (depuis studio.html et magasin.html, `python3 outils/gen-module.py studio.html studio3d`
et `python3 outils/gen-module.py magasin.html magasin3d`). Les relancer après tout changement de ces pages.
