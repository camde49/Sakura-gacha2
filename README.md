# Sakura Gacha 2

Jeu de gacha / combat par tours, 100 % navigateur (aucune compilation : on ouvre `index.html`).

## Organisation du dépôt

```
index.html            Page unique : charge les CSS, version.js, loader-manifest.js puis accounts.js
js/loader-manifest.js  Source unique des listes de scripts (ordre historique conservé)
css/                  Toutes les feuilles de style (style.css = base, une feuille par grande fonctionnalité)
assets/               Images, icônes, audio, musiques, vidéos (+ fichiers audio encodés en .js)
js/
  core/               Moteur et règles : game-foundation.js, catalogs.js, game.js, balance.js, descriptions.js, rules.js, levels.js, stars.js, ultcharge.js, version.js
  accounts/           Connexion locale, isolation de sauvegarde par compte et profil
  characters/         Kits, passifs, transformations et effets visuels des personnages
  summons/            Écrans d'invocation spéciaux
  modes/              Donjon, raid, tours, combat libre, boss, quêtes et activités
  items/              Objets, boosters, récompenses et kits permanents
  ui/                 Menus, interface de combat, filtres, sons, caméra et animations
scripts/              Vérifications statiques, syntaxe et test navigateur de non-régression
```

## Dépendances entre scripts

La [cartographie technique complète](CARTOGRAPHIE.md) recense les scripts, leurs responsabilités, le flux de chargement, les dépendances globales et les zones à risque. Le registre des fonctions redéfinies et des chaînes d'enveloppe est détaillé dans [DEPENDENCIES.md](DEPENDENCIES.md).

## Ajouter ou déplacer un fichier JavaScript

L'**ordre de chargement compte** (certains fichiers redéfinissent des fonctions de `game.js`, par exemple `balance.js`).

- Fichier de jeu : l'ajouter dans `game` de `js/loader-manifest.js`, à la bonne place.
- Fichier de profil / invocations : l'ajouter dans `postLogin` de `js/loader-manifest.js`.
- Icônes d'objets, boosters, quêtes : l'ajouter dans `skinAssets` de `js/loader-manifest.js`.
- La valeur `cacheVersion` de ce manifeste remplace l'ancienne constante `V` de `skins.js`.
- **Ne jamais réordonner `game` sans analyser les dépendances** : plusieurs scripts remplacent volontairement des fonctions globales. La liste est chargée séquentiellement.
- Chemins relatifs à `index.html` (donc `assets/...` et `js/...`), sauf dans les CSS où il faut `../assets/...`.

## Où corriger quoi ?

| Sujet | Fichier |
| --- | --- |
| Socle historique, catalogues et helpers de combat | `js/core/game-foundation.js` |
| État du jeu, sauvegarde, gacha et interface principale | `js/core/game.js` |
| Calculs étendus des dégâts, `hit`, `doAct`, `ko` | `js/core/game.js` et `js/core/balance.js` |
| Valeurs d'équilibrage, passifs modifiés (Darkness, Megumin…) | `js/core/balance.js` |
| Textes des capacités | `js/core/descriptions.js` |
| Charge d'ultime des attaques de soutien | `js/core/ultcharge.js` |
| Frieren et ses effets | `js/characters/frieren.js`, `frieren-fx.js` |
| Sung Jin Woo, Cha Hae-In, ombres | `js/characters/solo.js`, `solo-fx.js` |
| Booster Permanent (Dende, Nail, Cui, Dodoria, Zarbon, Bulma, Sakura PTS, Ino, Tenten…) | `js/items/permanent-kits.js` (kits, passifs, mécaniques), `permanent-fx.js` (animations) |

## Vérifications automatiques

- `npm test` vérifie les chemins et doublons du manifeste, l'ordre de démarrage et la syntaxe de tous les fichiers JavaScript.
- `npm run test:browser` lance Chromium avec un compte jetable et vérifie le démarrage, le chargement des scripts et la reconnexion après actualisation. Nécessite Playwright et Chromium.
- GitHub Actions exécute automatiquement ces deux niveaux de vérification sur la branche de test et les pull requests vers `main`.

Le test navigateur est un premier smoke test : il ne remplace pas encore le parcours manuel des combats, personnages, invocations et modes. Voir [TESTING.md](TESTING.md) pour le protocole complet.
