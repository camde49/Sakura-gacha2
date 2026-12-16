# Sakura Gacha 2

Jeu de gacha / combat par tours, 100 % navigateur (aucune compilation : on ouvre `index.html`).

## Organisation du dépôt

```
index.html            Page unique : charge les CSS, version.js, loader-manifest.js puis accounts.js
js/loader-manifest.js  Source unique des listes de scripts (ordre historique conservé)
css/                  Feuilles de style
assets/               Images, icônes, audio, musiques et vidéos
js/
  core/               Moteur, état joueur, sauvegarde, gacha, combat et règles
  accounts/           Connexion locale, isolation de sauvegarde et profil
  characters/         Kits, passifs, transformations et effets visuels
  summons/            Écrans d'invocation spéciaux
  modes/              Donjon, raid, tours, combat libre et activités
  items/              Objets, boosters, récompenses et kits permanents
  ui/                 Menus, interfaces, sons, caméra et animations
scripts/              Vérifications statiques, syntaxe et tests navigateur
```

## Dépendances entre scripts

La [cartographie technique complète](CARTOGRAPHIE.md) recense les scripts, leurs responsabilités, le flux de chargement, les dépendances globales et les zones à risque. Le registre des fonctions redéfinies et des chaînes d'enveloppe est détaillé dans [DEPENDENCIES.md](DEPENDENCIES.md).

## Ajouter ou déplacer un fichier JavaScript

L'**ordre de chargement compte** : certains fichiers étendent ou remplacent volontairement des fonctions globales.

- Fichier de jeu : l'ajouter dans `game` de `js/loader-manifest.js`, à la bonne place.
- Fichier de profil / invocations : l'ajouter dans `postLogin`.
- Icônes d'objets, boosters et quêtes : l'ajouter dans `skinAssets`.
- Ne jamais réordonner les listes sans analyser les dépendances : elles sont chargées séquentiellement.
- Les chemins sont relatifs à `index.html`, sauf dans les CSS où il faut généralement `../assets/...`.

## Où corriger quoi ?

| Sujet | Fichier |
| --- | --- |
| Socle, catalogues et helpers | `js/core/game-foundation.js`, `js/core/catalogs.js` |
| État du jeu et sauvegarde | `js/core/player-state.js` |
| Gacha et probabilités | `js/core/gacha-engine.js` |
| Dégâts et orchestration du combat | `js/core/combat-engine.js` |
| Interface principale et collection | `js/ui/gacha-ui.js`, `js/ui/collection-ui.js` |
| Donjon | `js/modes/dungeon.js`, `dungeon-ui.js`, `dungeon-combat.js` |
| Tours | `js/modes/towers.js`, `tower100.js`, `tower100-ui.js` |
| Raid | `js/modes/raid.js`, `raid-ui.js` |
| Kits et passifs | `js/characters/` |

## Vérifications automatiques

- `npm test` vérifie le manifeste, l'ordre des modules et la syntaxe JavaScript.
- `npm run test:browser` lance Chromium avec un compte jetable et teste le démarrage, le calcul de dégâts, une tour et un parcours d'événement du Double Donjon.
- GitHub Actions exécute automatiquement les deux niveaux de tests sur la branche de test et les pull requests vers `main`.

Voir [TESTING.md](TESTING.md) pour le protocole détaillé et les limites des tests.
