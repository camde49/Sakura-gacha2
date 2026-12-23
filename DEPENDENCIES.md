# Carte des dépendances d'exécution

> Index de suivi des décorateurs globaux. Pour la cartographie fonctionnelle complète des 105 scripts, les familles de dépendances, les zones de risque et les frontières de refactorisation, voir [CARTOGRAPHIE.md](CARTOGRAPHIE.md). Les signatures ci-dessous sont les principaux wrappers directement repérés ; elles ne prétendent pas recenser chaque accès global.

## Pourquoi l'ordre de chargement est critique

Le chargeur principal exécute les fichiers de `SG_LOAD_MANIFEST.game` **séquentiellement**. Plusieurs modules conservent une référence à la fonction déjà chargée, puis la remplacent par une nouvelle fonction qui appelle l'ancienne. Le comportement final est donc une chaîne de décorateurs : déplacer un fichier peut changer l'ordre des effets ou supprimer une partie de la chaîne.

## Fonctions enveloppées repérées

| Module | Fonctions reprises / enveloppées | Rôle observé |
| --- | --- | --- |
| `js/core/balance.js` | `hit`, `stx`, `doAct`, `kzTick`, `ko` ; redéfinit aussi `dkRed` | Équilibrage et passifs de combat |
| `js/characters/frieren.js` | `mkU`, `eatk`, `edef`, `esdf`, `spd`, `dgc`, `av`, `duoCheck`, `hit`, `ko`, `doAct`, `kzInit`, `kzTick`, `kzChain`, `stx`, `stfx`, `render`, `btReset`, `btAb` | Formes, passifs, effets et règles propres à Frieren |
| `js/characters/solo.js` | `bacl`, `mkU`, `spd`, `dgc`, `av`, `hit`, `doAct`, `ko`, `kzInit`, `kzTick`, `stx` | Sung Jin Woo, ombres et effets associés |
| `js/ui/fx-toolkit.js` | — | Primitives graphiques partagées ; publie `window.SXH` |
| `js/characters/solo-fx.js` | `render` | Animations Solo Leveling ; consomme `window.SXH` et ajoute les `NV.s*` |
| `js/items/permanent-kits.js` | `mkU`, `dgc`, `av`, `hit`, `doAct`, `ko`, `kzInit`, `kzTick`, `duoCheck`, `btMove`, `btAI`, `render`, `stx` | Passifs, mécaniques, états et actions libres des kits permanents ; publie `window.PERM` |
| `js/items/permanent-fx.js` | `render` (2 couches), `PFX.transform`, `PFX.fuse` | Bibliothèque visuelle Permanent ; publie `window.PFX` et ajoute les `NV.p*` |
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


## Autres extensions repérées pendant la cartographie

Les modules suivants ont également été repérés comme enveloppant ou remplaçant des fonctions globales (les signatures exactes et leur contexte sont détaillés dans [CARTOGRAPHIE.md](CARTOGRAPHIE.md)) :

- **Freezer** : `mkU`, `av`, `btMove`, `btAI`, `render`, `stx`, `hit`, `ko`, `doAct`, `kzInit`, `kzTick`.
- **Sasuke** : `mkU0`, `doAct`, `av`, `hit`, `dgc`, `kzTick`, `ko`, `btMove`, `btAI` ; étend aussi `NV.chidori`.
- **Byakuya** : `mkU`, `bacl`, `av` (2 couches), `btMove`, `btAI`, `dgc`, `hit`, `doAct`, `duoCheck`.
- **Goku** : `mkU`, `bacl`, `av`, `hit`, `doAct`, `ko`, `kzTick`, `btMove`, `btAI`.
- **Miku / Teto** : `render`, `mkU`, `hit`, `doAct`, `duoCheck`, `kzInit`, `kzTick`.
- **Baggy** : `doAct`, `hit`.
- **Lucci** : `mkU`, `dgc`, `hit`, `av`, `doAct`, `kzInit`, `kzTick`, `stx`.
- **Zoro** : `mkU0`, `av`, `doAct`, `hit`.
- **Alvida** : `mkU`, `hit`, `doAct`.
- **Octy** : `mkU`, `doAct`, `kzInit`, `kzTick`, `stx`.
- **Nami** : `mkU0`, `hit`, `ko`, `doAct`, `duoCheck`, `kzTick`, `render`, `stfx`, `stx`.
- **Usopp** : `mkU0`, `hit`, `duoCheck`, `doAct`.
- **Krieg** : `mkU`, `hit`, `doAct`, `stx`.
- **Kuro** : `mkU`, `spd`, `hit`, `kzInit`, `kzTick`, `doAct`, `stx`.
- **Wapol** : `mkU`, `av`, `hit`, `doAct`, `kzInit`, `kzTick`, `stx`.
- **Ginyu** : `mkU`, `hit`, `doAct`, `av`, `kzInit`.
- **Chopper** : `mkU0`.
- **Franky** : `mkU0`, `kzInit`.
- **SFX / UI** : `sfx-combat.js` enveloppe `hit`, `castAnim`, `doAct`, `ko`, `sfx`; `combat-ui.js` enveloppe `btHTML` et `render`; `battle-journal.js` (fin de `postLogin`) enveloppe `hit`, `doAct`, `rb` et `btHTML` en observation seule ; `combatmenu.js` enveloppe `btHTML`; `battle-result.js` enveloppe `btHTML`; `cardmenu.js` enveloppe `md`; `camera.js` enveloppe `castAnim`; `form-view.js` et `transform-view.js` enveloppent `icoRow`.

Ces éléments confirment qu'un fichier de personnage ou d'interface peut participer au calcul du combat. Le suffixe `-fx` ou un dossier `ui` ne garantit pas une séparation purement visuelle.


## Extraction de l'interface de collection

`js/ui/collection-ui.js` regroupe les handlers et vues de collection, vente, boutique, skins, sauvegarde/import, fiche de carte, sélection d'équipe et équipement. Il dépend volontairement de l'état et des fonctions initialisés par `game.js` et doit donc rester immédiatement après celui-ci dans le manifeste. Ne pas déplacer avant le moteur ni charger en parallèle.


## Interface de détail du combat

`js/ui/combat-detail-ui.js` contient les fonctions globales d'affichage `mi`, `icoRow`, `dbx`, `stH`, `stx`, `fiche`, `dt` et `dc`, ainsi que `ICO` et `PI`. Il doit être chargé après `collection-ui.js` et avant `ultimate-intro.js` puis les modules d'extension. Plusieurs fichiers enveloppent ensuite `stH`, `stx` ou `icoRow` : ne pas déplacer ce module plus bas dans le manifeste sans réexaminer ces wrappers.


## Effets visuels de combat

`js/ui/battle-effects.js` fournit `NV`, `nEl`, `nA`, `nT` et les helpers visuels. Il dépend de l'état de combat `B` et des sons `tone`/`noise` des fondations, de `sl` dans `combat-engine.js`, de `uEl`, `ctr`, `sfxSwing` et `sfxThwack` dans `combat-action-effects.js`, ainsi que de `dkList`/`dkOff` dans `characters/darkness.js`. Il contient les animations de Darkness, Wiz, Vanir, Kazuma et Wolbach. Il doit rester chargé après ces modules et avant les scripts qui étendent `NV`.


## Animations d'action génériques

`js/ui/combat-action-effects.js` fournit `uEl`, `ctr`, `sfxSwing`, `sfxThwack`, `castAnim`, les animations génériques et `stfx`. Il utilise l'état de combat `B` et les helpers audio des fondations, ainsi que `sl` fourni par `combat-engine.js`. Il doit être chargé après `combat-detail-ui.js` et avant `battle-effects.js`, car ce dernier et les extensions de personnages utilisent ses helpers. Les animations personnalisées étendent ensuite `NV`.


## État joueur et sauvegarde

`js/core/player-state.js` initialise `S`, lit et migre la sauvegarde locale, définit les helpers d'objets (`itOf`, `fixIt`, `applyIt`, `ciOf`, etc.) et fournit `save`. Il dépend des catalogues (`ART`, `SKINS`, `ITEMS`, `POOL`, `R`, `IRT`) et doit donc être chargé après `catalogs.js` mais avant `game.js` et les modules d'interface.


## Interface Gacha

`js/ui/gacha-ui.js` fournit `render`, `renderTab`, `hdr`, `kard`, `bnr`, `tab` et les handlers visuels associés. Il dépend des données et fonctions du moteur (`S`, `summon`, `BST`, `R`) ainsi que des vues de collection/boutique/équipe définies dans `collection-ui.js`. Il doit donc être chargé juste après `collection-ui.js`. Il exécute le premier `render()` à sa fin.


## Moteur de combat

`js/core/combat-engine.js` fournit les fonctions globales du combat (`has`, `av`, `mkU`, `hit`, `doAct`, `btStart`, `btRun`, `btDo`, etc.) ainsi que les réglages `BAL`, `HPM` et `NDM`. Il dépend de l'état joueur, des catalogues, des kits et de l'état global `B` initialisé par les fondations. Il doit être chargé immédiatement après `game.js` et avant les interfaces qui appellent ses fonctions. Les animations sont fournies ensuite par `combat-action-effects.js` et `battle-effects.js`.


## Moteur Gacha

`js/core/gacha-engine.js` fournit `pickR`, `roll`, `summon` et `FCARD`. Il dépend de l'état joueur, des catalogues, des probabilités `R`, du booster sélectionné `BST` et des effets sonores/animations définis par les fondations. Il appelle `render` uniquement lors d'une action utilisateur ; `gacha-ui.js` est chargé plus tard avant toute interaction.

## Modules de personnages

`js/characters/darkness.js` fournit `dkRed`, `dkSelf`, `dkTick` et les helpers de positionnement. Il est chargé après `combat-engine.js` car le moteur appelle ces règles pendant la résolution des actions.

`js/characters/wolbach.js` fournit son kit et `wolDs`, `wolKill`, `wolTick`, `wolGrief`, `wolSolo`. Il est chargé après le moteur afin que les callbacks de mécaniques soient disponibles avant le premier combat.


## État final des dépendances après la grande extraction

`js/core/game.js` ne contient plus que les helpers visuels `VC`, `bacl`, `hb` et le pont de rafraîchissement `rb`. Le moteur de tirage, le moteur de combat, les règles de Darkness/Wolbach et les interfaces sont maintenant dans leurs modules dédiés. Ordre critique : fondations → catalogues → état joueur → game.js → gacha-engine → combat-engine → Darkness → Wolbach → collection-ui → gacha-ui → fiches → combat-action-effects → battle-effects → ultimate-intro.


## Freezer

`js/characters/freezer.js` dépend des fondations, du moteur Gacha/combat, de `window.SOLO`, des kits permanents et de `NV`. Il publie `window.FREEZER_FX_DATA` avec les constantes de forme et les fonctions d'animation différées.

`js/characters/freezer-fx.js` est chargé immédiatement après. Il consomme `FREEZER_FX_DATA`, `NV`, `uEl`, `ctr`, `tone` et `noise`, puis publie `window.FREEZER_FX` (`flash`, `execAnim`, `counterFx`, `rageAnim`, `scene`). Ne pas inverser ces deux scripts.


## Invocation Shenron

`js/summons/shenron-assets.js` fournit `window.SHENRON_IMAGE` (image WebP intégrée). `js/summons/shenron-summon.js` consomme cette valeur pour le rendu de Shenron. Le fichier d'asset doit être chargé juste avant le scénario d'invocation ; ne pas déplacer le chargement après.


## Frieren

`js/characters/frieren.js` publie `window.FRIEREN_CORE` avec les helpers partagés nécessaires aux effets. `js/characters/frieren-animations.js` consomme ce pont et les primitives `NV`, `nEl`, `nA`, `nT`, `uEl`, `ctr`, `tone`, `noise` et `sl`. `js/characters/frieren-fx.js` doit rester chargé après les animations car il enveloppe plusieurs fonctions de `NV` et ajoute les correctifs de fin de tour.


## Audio partagé et bannières Gacha

`js/core/audio-engine.js` utilise `AC` et `mute` initialisés dans `game-foundation.js`. Il fournit `ac`, `tone`, `noise`, `stopSnd`, `FXV` et `VOLV`.

`js/ui/gacha-banner-effects.js` utilise le moteur audio, `BN`, `BST` et `window.MEGUMIN_AUDIO` ; il fournit les rendus et effets sonores de Wolbach/Megumin. Il est chargé après `audio-engine.js` et avant les catalogues, le moteur Gacha et `gacha-ui.js`.


## Mode Raid

`js/modes/raid.js` fournit `window.RAID_CORE` avec `CFG`, `DK`, `curRaid`, `rById`, `rs`, `kOf`, `used`, `lockedCards`, `nextMs`, `fmt` et `esc`. Il conserve les mécaniques de combat et les données de récompense.

`js/modes/raid-ui.js` consomme ce pont et les fonctions globales de rendu, boutique, objets et sauvegarde. Il doit être chargé juste après `raid.js` afin d'installer les wrappers `btHTML` et `render` avant les interactions.


## Double Donjon

`js/modes/dungeon.js` conserve le moteur de progression et publie `window.DJ_CORE` (configuration, données, état, helpers, `cardOf` et résolution de combat).

`js/modes/dungeon-combat.js` consomme ce pont pour installer les enveloppes `hit`, `ko`, `kzInit` et `kzTick`, et gérer les phases/mécaniques de boss. Il ne s'active que lorsque `B.dj` identifie un combat du donjon.

`js/modes/dungeon-ui.js` consomme ce pont et enveloppe `render`, `btHTML` et `btSub`. Il doit être chargé après `dungeon-combat.js`. Ordre complet : `dungeon.js` → `dungeon-combat.js` → `dungeon-ui.js` → `dungeon-shop.js`. `js/modes/dungeon-shop.js` reste juste après l'interface car il enveloppe à son tour `btHTML` pour afficher la boutique dédiée.


## Tour du Défi — 100 étages

`js/modes/tower100.js` conserve les règles, les boss, les récompenses, le lancement et les succès. Il expose `window.TOWER100_CORE` pour les constantes `RW`, `RWB` et `REPLAY`.

`js/modes/tower100-ui.js` consomme ce pont et remplace `towerHTML`, surcharge `twSel` et expose les contrôles de navigation des paliers. Il doit être chargé immédiatement après `tower100.js` afin de préserver l'ordre des extensions qui suivent.


## Boss Lei Heng

`js/modes/leiheng.js` installe les mécaniques et wrappers du boss, la sélection de l'équipe/réserve et son apparition dans le combat libre. Il publie `window.LEI_CORE`.

`js/modes/leiheng-fx.js` consomme `LEI_CORE`, les primitives `NV`, `nT`, `nEl`, `nA`, `sl`, les sons et les helpers visuels. Il étend `NV` et doit suivre immédiatement `leiheng.js`.


### Correctif du pont des événements

Le catalogue `EV` est défini dans `dungeon.js`, puis exposé par `window.DJ_CORE` et importé par `dungeon-ui.js`. L'interface l'utilise pour construire les choix d'événement ; toute nouvelle donnée partagée entre ces modules doit être ajoutée explicitement au pont et contrôlée par le test d'architecture.


## Analyse détaillée : Sasuke, Byakuya et Goku

### Sasuke — `js/characters/sasuke-fx.js`

- **Prérequis de chargement :** `NV` et les primitives d'effets doivent exister ; `solo.js`, `chidori-fx.js` et `permanent-kits.js` doivent précéder ce module. `sasuke-punch-fx.js` vient immédiatement après.
- **État/données lus ou modifiés :** `PS`, `B`, `NV`, `window.SOLO.STK`, unités et marqueurs Sharingan/marque maudite.
- **Enveloppes globales :** `mkU0`, `doAct`, `av`, `hit`, `dgc`, `kzTick`, `ko`, `btMove`, `btAI`.
- **Extension non globale :** enveloppe `NV.chidori` si elle existe.
- **Consommateurs/effets :** callbacks `B.fr`, `rb`, `sfx`, `ultIntro`, `castAnim`, `kzChain`, `SGHUSH`, DOM et vidéos. Le module écrit également son aperçu dans `window.FORMVIEW`.
- **Risque :** les wrappers appellent des scènes de transformation et des animations définies dans le même IIFE ; extraire l'un sans pont explicite casserait les appels différés.

### Byakuya — `js/characters/byakuya.js`

- **Prérequis de chargement :** `catalogs.js` (`SKINS`), `solo.js` (`AL`, `FO`, `live`, `rnd`), `nami.js`, `miku.js` (`MKSKIN`), `battle-effects.js` (`NV`) et `combat-action-effects.js` (`uEl`, `ctr`) doivent précéder ce module.
- **État/données lus ou modifiés :** `POOL`, `KITS`, `PS`, `SKINS`, `B`, `NV`, état de forme/terrain et skins.
- **Enveloppes globales :** `mkU`, `bacl`, deux couches de `av`, `btMove`, `btAI`, `dgc`, `hit`, `doAct`, `duoCheck`.
- **Exports :** `window.BYK` (helpers de Bankai/Senkei) et `window.FORMVIEW["Byakuya Kuchiki"]`.
- **Point à vérifier :** Byakuya écrit `B.bykOst` au Bankai, mais la fonction `music()` de `miku.js` ne lit actuellement pas ce marqueur. Aucun consommateur n'a été trouvé ; ne pas documenter une musique Bankai comme fonctionnelle sans corriger ce contrat séparément.
- **Risque :** Bankai/Senkei associent les règles, les attaques et les animations ; conserver les deux couches de `av` et le comportement de fin de tour.

### Goku — `js/characters/goku.js`

- **Prérequis de chargement :** `catalogs.js`, `permanent-kits.js`, `solo.js`, `frieren.js`, `miku.js` (contrôleur musical qui lit `B.gkOst`), `audio-engine.js`, `battle-effects.js` et `combat-action-effects.js` doivent précéder le module.
- **État/données lus ou modifiés :** `KITS`, `POOL`, `PS`, `ART`, `B`, jauge d'ultime et marqueurs Kaioken/Super Saiyan/pièges.
- **API récupérée depuis `window.SOLO` :** `AL`, `FO`, `live`, `rnd`, `STK`.
- **Enveloppes globales :** `mkU`, `bacl`, `av`, `hit`, `doAct`, `ko`, `kzTick`, `btMove`, `btAI`.
- **Exports :** `window.GOKU` et `window.FORMVIEW[NAME]`.
- **Risque :** les mécaniques appellent directement les effets de transformation, absorption et pièges. Le DOM persistant/aura utilise aussi `MutationObserver`. Toute extraction devra séparer les callbacks gameplay des rendus, sans modifier la séquence des attaques multi-coups.

**Règle de lecture :** le fait que Goku soit placé après Byakuya dans le manifeste ne prouve pas une dépendance directe entre ces deux personnages. Les prérequis listés ici sont les symboles et modules effectivement identifiés dans leurs propres fichiers.

## Bibliothèques partagées : `SXH`, `PFX` et `PERM`

### `window.SXH` — fourni par `js/ui/fx-toolkit.js`

`SXH` est une API de 40 primitives d'animation et de positionnement (SVG/DOM, trajectoires, impacts, particules, lumière, sons, ciblage et helpers d'équipe). Elle est consommée par `permanent-fx.js`, `sasuke-punch-fx.js`, `naruto-fx.js`, `naruto-aura-fx.js`, `nami.js` et `chopper.js`. Le fournisseur doit donc être chargé avant chacun de ces fichiers.

`solo-fx.js` consomme cette API, ajoute 80 animations `NV.s*`, réapplique les états visuels persistants via `render` et écoute `resize`. Le toolkit doit rester avant Solo FX et tous les autres consommateurs.

### `window.PFX` — fourni par `js/items/permanent-fx.js`

Les 18 événements sont : `trap`, `scroll`, `kunaiTrap`, `ropeHit`, `inoBoom`, `spawn`, `cloneIn`, `intercept`, `fuse`, `transform`, `joint`, `wish`, `shenronEnd`, `possess`, `absorb`, `ctl1`, `ball`, `radar`.

- `permanent-kits.js` appelle ces événements via `fxp()` ; `scroll` et `kunaiTrap` sont sélectionnés dynamiquement pour les pièges.
- `naruto-fx.js` réutilise `PFX.intercept` pour les clones.
- `PFX.transform` et `PFX.fuse` sont enveloppés à la fin de `permanent-fx.js` par `SGHUSH`.
- Le `fxp()` des kits retourne une promesse vide si `PFX` ou une clé manque : la mécanique peut continuer, mais l'animation peut disparaître sans erreur bloquante.

`permanent-fx.js` ajoute également 52 animations `NV.p*` et deux couches d'enveloppement de `render`.

### `window.PERM` — fourni par `js/items/permanent-kits.js`

Le pont commence par `{P, PB}`, puis expose `T`, `SD`, `NAMES`, `SUPERZ` et `mate`. `T` contient `fuse`, `doTransform`, `joint`, `freeOK`, `wishes` et `summonSoldiers`. `freezer.js` consomme `T.summonSoldiers` et `transform-view.js` consomme `SUPERZ`.

**Ordre obligatoire :** `solo.js` → `solo-fx.js` → `permanent-kits.js` → `sasuke-fx.js` → `sasuke-punch-fx.js` → `permanent-fx.js` → `naruto-fx.js` → `naruto-aura-fx.js`. `chopper.js` et `nami.js` consomment `SXH` plus tard dans le manifeste.
## Chaînes Freezer et Frieren

### Freezer

- `freezer.js` doit suivre `permanent-kits.js` et publie `window.FREEZER_FX_DATA` ; il enveloppe `mkU`, `av`, `btMove`, `btAI`, `render`, `stx`, `stfx`, `hit`, `ko`, `doAct`, `kzInit` et `kzTick`.
- `freezer-fx.js` doit suivre immédiatement `freezer.js`. Il exige `FREEZER_FX_DATA`, `NV` et `window.SOLO`, récupère `FO` depuis Solo, enregistre 13 `NV.fz*`, enveloppe `bacl` et publie `window.FREEZER_FX` (`flash`, `execAnim`, `counterFx`, `rageAnim`, `scene`).
- `freezer.js` appelle `PERM.T.summonSoldiers` ; `permanent-kits.js` doit donc être chargé avant Freezer.

### Frieren

- `frieren.js` publie `window.FRIEREN_CORE` (`FX`, `ALLY`, `FOE`, `live`, `rainOn`) et porte les mécaniques ainsi que leurs wrappers de combat.
- `frieren-animations.js` consomme `FRIEREN_CORE`, enregistre 57 animations `NV.fr*` et publie `window.frShield`, appelé par `frieren.js`.
- `frieren-fx.js` doit rester après `frieren-animations.js` : il enveloppe `bacl`, `kzTick`, `doAct`, `hit`, `stx`, `ko`, `duoCheck`, redéfinit 9 animations `fr*` et patche `btRun` en remplaçant une séquence source via `eval`.
- Le patch de `btRun` dépend du motif `kzTick(); chkOver()`. C'est une dépendance fragile au code source du moteur ; tout changement du déroulement des tours doit vérifier ce patch et les actions différées.

## Système d'équipement (Fleur/Plume/Sablier/Coupe/Collier/Couronne)

Quatre scripts en fin de la liste `game` (ordre obligatoire) : `equip-data.js` (données pures : sets, raretés, coûts, drops, illustrations SVG ; publie `window.EQD`) → `equip-core.js` (inventaire, génération, boîtes, amélioration, recyclage ; publie `window.EQ`) → `equip-combat.js` (bonus 4 pièces et passifs) → `equip-ui.js` (menu Équipement, boutique, bilan donjon ; publie `window.EQUI`).

- Données dans `S.eg` (sauvegarde cloud existante, aucune clé parallèle). Toute écriture passe par `EQ` ; chaque pièce porte un sceau (`g`) contrôlé par `EQ.fix()` au chargement. Ce n'est PAS une validation serveur : la sauvegarde cloud est un bloc recopié tel quel.
- `equip-core.js` enveloppe `applyIt` : toutes les équipes de tous les modes sont construites par `applyIt(mkU(...), ciOf(nom))`, donc un seul point couvre donjon, tours, raid et combat en ligne (les unités construites sont envoyées à l'hôte avec `eqs`/`eqT`). Garde-fou `u.eqA` : jamais appliqué deux fois ; uniquement `side==="p"`.
- `equip-combat.js` enveloppe `hit` (via `hit.bm`), `doAct`, `kzTick`, `spd`. Sans `u.eqs` sur le terrain, `doAct` appelle directement la version précédente.
- `equip-ui.js` enveloppe `md` (section dans le menu de carte). Hooks dans `dungeon.js` (`EQ.dungeonPend` à la victoire d'une salle, `EQ.dungeonBank` au palier), `dungeon-ui.js` (`EQUI.resHTML`) et `dungeon-shop.js` (`EQUI.shopHTML`).
- Ajouter un set : une entrée dans `EQD.SETS` (+ passif dans `equip-combat.js`). Set limité : champ `lim:{from,until}`. Nouveau donjon : entrée dans `EQD.DUNGEONS` et appel `EQ.dungeonPend` depuis son moteur.
- Test : `npm run test:equip` (navigateur ; connexion simulée, serveur de sauvegarde simulé).

## Économie côté serveur (phase 1) — `js/accounts/economy.js` (`window.SGE`)
- Comptes ☁️ uniquement. Charge à la fin de `game` (après `equip-ui.js`). Redéfinit en accesseurs `S.d`, `S.em`, `S.dj.med`, `S.rt` : chaque écriture devient un delta envoyé à `sg_apply` (plafond horaire serveur, jamais < 0, admins non plafonnés).
- `summon()` (`gacha-engine.js`) → `summonSrv()` → `sg_summon` ; `raidBuy()` (`raid-ui.js`) → `sg_raid_buy`. Les tirages de test admin (coût/force) restent locaux.
- Base : `supabase/migrations/20260101000000_sg_economy_phase1.sql` (tables sg_wallet / sg_ledger / sg_pool / sg_rates / sg_config, fonctions sg_*, trigger `sg_save_guard` sur `player_saves`). **À garder synchrones avec le client** : pool de cartes (`POOL`), taux (`R`), boutique du raid (`CFG.shop` de `raid.js`), prix 50/450. Plafonds réglables dans `sg_config` (clé `caps`).
- Pas encore côté serveur (phase 2) : collection `S.col/S.sh`, objets `S.it`, garanties du marché noir (`S.tp`, fournies par le client et bornées), boutiques standard/marché noir/donjon (le serveur ne fait que débiter), équipements `S.eg`, récompenses de combat (plafonnées, non vérifiées).
- Test : `npm run test:economy` (faux serveur, aucun accès réseau).

## Mode Draft (indépendant, base du futur Ranked) — `js/modes/draft-core.js`, `js/modes/draft.js`
- Chargés juste après `online.js` (qui expose `OL.draftStart` / `OL.draftState` ; le Draft est un mode de jeu du **salon privé**, à côté de « Classique » : `MODES`, `launchDraft`, `guestDraft`, événements Realtime `draftgo` / `draftfail`). Aucun wrapper de fonction globale ajouté.
- `draft-core.js` = règles pures (`window.SG_DRAFT_CORE`), miroir EXACT de `supabase/migrations/20261221000100_sg_draft.sql` (table `sg_drafts` sans RLS, fonctions `sg_draft_*` SECURITY DEFINER pour comptes connectés). Toute règle modifiée doit l'être aux deux endroits ; `npm run test:draft` couvre le JS.
- `draft.js` = interface (overlay `#sgdr`) + sondage serveur ~0,8 s via `SGCloud.rpc` ; l'hôte appelle `SGDRAFT.host()` puis envoie le code à l'invité (`draftgo`) qui appelle `SGDRAFT.guest(code)` ; la fin du draft appelle `SGDRAFT.handoff` → `OL.draftStart`, qui réutilise le MÊME salon (équipes 4+4 ; l'hôte refuse le lancement si les équipes ne correspondent pas au draft).
- Connexion future au Ranked : appeler `SGDRAFT.host()` / `SGDRAFT.guest(code)` ; remplacer `SGDRAFT.handoff` pour enregistrer un résultat. **À garder** : la migration doit être appliquée sur Supabase avant de tester.

## Mode Ranked — `js/modes/ranked.js`
- Chargé après `draft.js`. Ouvert par `OL.ranked()` (overlay `#sgrk`, `window.SGRANK`). Enveloppe `btReset` (envoie le résultat avant que `B` soit effacé).
- Match : `rk_search` → l'hôte `OL.create` + `rk_room`, l'invité `OL.join` → Draft imposé (`OL.mode("draft")`, `OL.launch`) → combat en ligne → `rk_report`.
- Serveur (autorité) : `supabase/migrations/20261223171215_sg_ranked.sql` — saisons de 14 jours depuis le lundi 21/12/2026, +25 points par victoire, +1 niveau Battle Pass, récompenses versées dans `sg_wallet` (`SGE.refresh()` côté client), admins exclus.
- Anti-triche : `*_sg_ranked_anticheat.sql` (`rk_ping`, victoire seule validée seulement si l'adversaire a disparu, 60 s minimum, 5 victoires/24 h par adversaire, équipe vérifiée). Le combat reste calculé par l'hôte.
- Paliers et récompenses dupliqués dans `ranked.js` (`TIERS`, `REWARD`) et `rk_home` : à modifier ensemble.
- Test : `npm run test:ranked` (deux navigateurs, faux serveur).
