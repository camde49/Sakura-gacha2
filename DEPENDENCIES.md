# Carte des dépendances d'exécution

> Audit statique ciblé — ce document recense les redéfinitions et enveloppements de fonctions repérés dans les modules centraux et les principaux modules de personnages. Ce n'est pas encore une cartographie exhaustive de tous les scripts du dépôt.

## Pourquoi l'ordre de chargement est critique

Le chargeur principal exécute les fichiers de `SG_LOAD_MANIFEST.game` **séquentiellement**. Plusieurs modules conservent une référence à la fonction déjà chargée, puis la remplacent par une nouvelle fonction qui appelle l'ancienne. Le comportement final est donc une chaîne de décorateurs : déplacer un fichier peut changer l'ordre des effets ou supprimer une partie de la chaîne.

## Fonctions enveloppées repérées

| Module | Fonctions reprises / enveloppées | Rôle observé |
| --- | --- | --- |
| `js/core/balance.js` | `hit`, `stx`, `doAct`, `kzTick`, `ko` ; redéfinit aussi `dkRed` | Équilibrage et passifs de combat |
| `js/characters/frieren.js` | `mkU`, `eatk`, `edef`, `esdf`, `spd`, `dgc`, `av`, `duoCheck`, `hit`, `ko`, `doAct`, `kzInit`, `kzTick`, `kzChain`, `stx`, `stfx`, `render`, `btReset`, `btAb` | Formes, passifs, effets et règles propres à Frieren |
| `js/characters/solo.js` | `bacl`, `mkU`, `spd`, `dgc`, `av`, `hit`, `doAct`, `ko`, `kzInit`, `kzTick`, `stx` | Sung Jin Woo, ombres et effets associés |
| `js/items/permanent-kits.js` | `mkU`, `dgc`, `av`, `hit`, `doAct`, `ko`, `kzInit`, `kzTick` | Passifs et mécaniques des kits permanents |
| `js/core/rules.js` | `mkU0`, `kzInit`, `doAct`, `kzTick`, `duoCheck` | Plafond de bouclier et règles persistantes de raid |
| `js/core/patches.js` | `av`, `hit`, `kzTick` | Correctifs tardifs de passifs |
| `js/core/control-fix.js` | `doAct`, parfois `tauntOf` | Correctif du contrôle d'une unité |
| `js/core/buffs.js` | `mkU0` | Application de bonus lors de la création d'une unité |
| `js/ui/ultimate-intro.js` | Définit `ultIntro`, `duoSeq` et les helpers visuels d'ultime / attaque jointe | Animations d'ultime et attaques jointes ; chargé avant le wrapper audio |
| `js/core/hush.js` | `castAnim`, `ultIntro` | Coordination des animations et du son |

## Conséquences pour la réorganisation

1. Ne pas déplacer ni trier ces scripts sans vérifier toute la chaîne des fonctions qu'ils enveloppent.
2. Un module de personnage peut dépendre de plusieurs couches déjà installées par le moteur et par d'autres modules.
3. Les correctifs chargés après la connexion (`postLogin`) peuvent volontairement envelopper des fonctions déjà modifiées par `game`.
4. Avant toute extraction, identifier les variables globales lues, les fonctions redéfinies et les fonctions appelées immédiatement à l'évaluation du script.
5. Pour chaque extraction, conserver le texte du bloc et son ordre d'exécution ; ajouter un contrôle statique qui empêche un déplacement accidentel.

## Stratégie retenue

Les premières extractions ont été limitées aux blocs dont les frontières et l'ordre étaient faciles à prouver :
- `game-foundation.js` : préfixe historique du moteur, placé avant `game.js` ;
- `catalogs.js` : données statiques `ART`, `SKINS`, `ITEMS`, `STN` et `IRT`, placées après le socle et avant le moteur ;
- `modes/towers.js` : bloc de données du mode Tours, placé immédiatement après `game.js`.

Les grandes chaînes de combat et les modules de personnages restent volontairement en place tant que leurs dépendances ne sont pas isolées avec suffisamment de certitude.
