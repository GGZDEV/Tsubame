# Tsubame

Jeu d'action en pixel art dans le navigateur : un samouraï, une ville cyberpunk sous la pluie, et des tirs à renvoyer au sabre sur le rythme de la musique.

## Jouer

Ouvre `index.html` dans un navigateur. Tout est dedans, rien à installer.

- Q et D pour courir, Espace pour sauter (deux fois), Maj pour esquiver
- Clic gauche pare le rouge, clic droit le bleu, les deux ensemble les salves mixtes
- Les tirs noirs ne se parent pas : on roule à travers

Les touches se changent dans les réglages. La manette et le tactile marchent aussi.

## Modifier

`index.html` est généré : modifie `src/` ou `images/`, puis lance

    python3 construire.py

- `src/js/` : le code, recollé dans l'ordre des numéros. Les fichiers partagent la même portée, ce ne sont pas des modules.
- `src/style.css`, `src/page.html` : l'habillage et les menus
- `images/` : sprites, immeubles, ciels, logo, police
- La musique et les sons sont synthétisés dans `03_techno.js`, il n'y a pas de fichier audio.

## Atelier

`atelier/` garde les images d'origine et les scripts qui en ont tiré les sprites (`rig.py` pour le héros, `pack.py` pour le reste, `ui.py` pour l'interface). Ce sont des outils de travail, avec des chemins propres à la machine d'origine : ils ne servent pas à construire le jeu.

`teaser/` contient la mise en scène du teaser. Mêmes réserves.

## Mise en ligne

https://tsubame.ggz.ovh est servi par nginx dans Docker (`Dockerfile`, `compose.yaml`, port 3500, recette `deploy/application.json`). L'image relance `construire.py` : ce qui est en ligne vient de `src/` et `images/`.

Le jeu est entièrement statique : pas de secret, pas de base, pas de volume. Records et réglages restent dans le navigateur du joueur.
