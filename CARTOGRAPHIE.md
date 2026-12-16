# Cartographie technique complète — Sakura Gacha 2

> Cartographie statique de l'état actuel de `main`. Elle décrit les responsabilités observées dans les 105 fichiers JavaScript du dépôt, les principaux flux de chargement et les dépendances connues. Elle ne remplace pas un test navigateur : les dépendances indirectes et les comportements déclenchés uniquement en jeu doivent encore être confirmés en test.

## 1. Vue d'ensemble

Le projet est une application navigateur sans bundler ni système de modules ES. Le navigateur exécute des scripts classiques dans un même contexte global. Les fichiers partagent donc des variables et fonctions globales ; plusieurs extensions sauvegardent une fonction existante dans une constante `_...`, puis la remplacent pour ajouter leur comportement.

Cela explique pourquoi le découpage physique en dossiers ne suffit pas à rendre le code indépendant. **Le manifeste de chargement est actuellement le contrat d'exécution principal.** Le tableau `game` est injecté séquentiellement ; son ordre ne doit pas être trié ni parallélisé.

- JavaScript recensé : **104 fichiers**.
- Manifeste : `js/loader-manifest.js`.
- Point d'entrée HTML : `index.html`.
- Chargement après connexion : `js/accounts/accounts.js`.
- Extensions secondaires : `js/accounts/accounts-ui.js` et `js/ui/skins.js`.
- Vérification locale : `npm test` (architecture + syntaxe).
- Intégration continue : workflow GitHub Actions `validate.yml`.

## 2. Carte des responsabilités — les 105 fichiers

### Démarrage, comptes et plateforme

| Fichier | Responsabilité observée |
| --- | --- |
| `js/loader-manifest.js` | Ordre des scripts, groupes `game`, `postLogin`, `skinAssets`, version de cache. |
| `js/accounts/accounts.js` | Comptes locaux, sélection/isolation de sauvegarde, chargement séquentiel du jeu. |
| `js/accounts/accounts-ui.js` | Interface après connexion et chargement des scripts complémentaires. |
| `js/accounts/profile.js` | Profil et données d'affichage du compte. |
| `js/core/version.js` | Version et informations de mise à jour. |
| `assets/audio/frieren-audio.js` | Ressources audio liées à Frieren. |
| `assets/audio/megumin-audio.js` | Ressources audio liées à Megumin. |

### Moteur central — `js/core`

| Fichier | Responsabilité observée |
| --- | --- |
| `game-foundation.js` | Socle historique extrait : utilitaires et fonctions communes du préfixe original ; le moteur audio partagé est désormais dans `audio-engine.js`. |
| `catalogs.js` | Données statiques `ART`, `SKINS`, `ITEMS`, `STN`, `IRT`. |
| `game.js` | Fichier historique réduit aux helpers partagés `VC`, `bacl`, `hb` et `rb`. L'état joueur, le Gacha, le combat et les principales interfaces sont désormais dans leurs modules dédiés. |
| `towers.js` est dans `js/modes` | Ancien bloc du mode Tours intégré, désormais isolé. |
| `balance.js` | Ajustements de combat et passifs/valeurs spécifiques. |
| `buffs.js` | Bonus de création d'unités pour certains kits permanents. |
| `control-fix.js` | Correctif de contrôle/actions. |
| `descriptions.js` | Textes de passifs et d'attaques. |
| `hush.js` | Synchronisation du son avec des animations/actions. |
| `levels.js` | Progression, expérience et niveau des cartes. |
| `patches.js` | Correctifs tardifs de comportements. |
| `rules.js` | Règles transversales et persistance de PV de boss de raid. |
| `stars.js` | Étoiles, doublons et bonus associés. |
| `ultcharge.js` | Règles de charge d'ultime. |

### Personnages et effets — `js/characters`

| Fichier | Domaine |
| --- | --- |
| `alvida.js` | Kit, passif et attaques d'Alvida. |
| `aqua-fx.js` | Effets visuels d'Aqua. |
| `baggy-fx.js` | Kit et effets/mécaniques de Baggy. |
| `byakuya.js` | Kit et animations de Byakuya. |
| `chidori-fx.js` | Animation Chidori de Sasuke. |
| `chopper.js` | Kit, formes et passif de Chopper. |
| `franky.js` | Kit, passif et animations de Franky. |
| `freezer.js` | Kit, transformations, passifs et animations de Freezer. |
| `frieren.js` | Données, passifs, formes et extensions profondes du moteur pour Frieren et son groupe. |
| `frieren-fx.js` | Effets et comportements complémentaires de Frieren. |
| `ginyu.js` | Kit, commando, changement de corps et invocations associées. |
| `goku.js` | Kit, formes, passifs et règles propres à Goku. |
| `krieg.js` | Kit, passif et attaques de Krieg. |
| `kuro.js` | Kit, vitesse, passif et actions de Kuro. |
| `lucci.js` | Kit, Tekai/Rokuogan et règles de combat de Lucci. |
| `megumin-ult.js` | Animation d'ultime de Megumin. |
| `miku.js` | Kit, musique, passifs et interactions avec Teto. |
| `nami.js` | Kit, mirages, nuages et passifs de Nami. |
| `naruto-aura-fx.js` | Dessin/animation de l'aura de Naruto. |
| `naruto-fx.js` | Kit et comportements de Naruto. |
| `octy.js` | Kit, passif et attaques d'Octy. |
| `rasengan-fx.js` | Animation Rasengan. |
| `sasuke-fx.js` | Kit et mécaniques de Sasuke. |
| `sasuke-punch-fx.js` | Effets du coup de poing de Sasuke. |
| `serie-fx.js` | Effets de Serie. |
| `solo.js` | Sung Jin Woo, ombres, passifs et extensions du moteur. |
| `solo-fx.js` | Effets visuels du système d'ombres/Sung Jin Woo. |
| `teto.js` | Kit, passifs et interactions avec Miku. |
| `usopp.js` | Kit, posture, passifs et attaques d'Usopp. |
| `wapol.js` | Kit, passif, plongée et interactions de Wapol. |
| `yunyun-fx.js` | Effets visuels de Yunyun. |
| `zoro.js` | Kit, contre-attaques et animations de Zoro. |

**Attention :** certains fichiers suffixés `-fx` ne sont pas purement visuels. Baggy, Sasuke, Naruto, Frieren et d'autres modules mélangent des effets avec des règles ou enveloppent des fonctions de combat. Le suffixe du nom n'est donc pas une preuve d'indépendance.

### Modes — `js/modes`

| Fichier | Responsabilité observée |
| --- | --- |
| `daily.js` | Activités et récompenses quotidiennes. |
| `dungeon-data.js` | Données de salles, ennemis, boss et contenu du donjon. |
| `dungeon-shop.js` | Boutique associée au donjon. |
| `dungeon.js` | Moteur de progression : sauvegarde de run, génération des salles, événements, marchand, bénédictions et récompenses. Publie `DJ_CORE`. |
| `dungeon-combat.js` | Enveloppes du combat du donjon : bonus de bénédictions, résurrection, mécaniques et phases de boss. |
| `dungeon-ui.js` | Vues du Double Donjon, sélection d’équipe, rendu du combat et wrappers d’interface. Consomme `window.DJ_CORE`. |
| `freecombat.js` | Combat libre, préparation des adversaires et récompenses. |
| `leiheng.js` | Moteur du boss Lei Heng : phases, attaques, IA, équipe/réserve, sélection et intégration au combat libre. Publie `LEI_CORE`. |
| `leiheng-fx.js` | Animations des attaques de Lei Heng et effets visuels ajoutés à `NV`. Consomme `LEI_CORE`. |
| `quests.js` | Quêtes, objectifs et succès. |
| `raid.js` | Raid, boss Spiegel, règles spéciales, récompenses et boutique. |
| `tower100.js` | Moteur de la Tour du Défi : difficulté, équipes de boss, lancement des combats, récompenses et succès. Publie `TOWER100_CORE`. |
| `tower100-ui.js` | Navigation mobile entre tours et paliers de 10 étages, rendu de la liste des combats et styles. |
| `towers.js` | Mode Tours historique : données, sélection, démarrage, victoire et récompenses. |

### Objets et systèmes permanents — `js/items`

| Fichier | Responsabilité observée |
| --- | --- |
| `booster-permanent.js` | Données du booster Permanent et extensions de création d'unités. |
| `boosterbase.js` | Ressources de base des boosters. |
| `itemicons.js` | Icônes des objets. |
| `items2.js` | Données/effets complémentaires des objets. |
| `permanent-fx.js` | Animations des personnages et effets du système Permanent. |
| `permanent-kits.js` | Kits, passifs, actions libres, invocations et règles du système Permanent. |
| `permanent-r.js` | Données de cartes R du booster Permanent. |
| `permanent-sr.js` | Données de cartes SR du booster Permanent. |
| `permanent-ur.js` | Données de cartes UR du booster Permanent. |
| `shiny-rewards.js` | Récompenses liées aux cartes shiny. |

### Invocations — `js/summons`

| Fichier | Responsabilité observée |
| --- | --- |
| `beru-summon.js` | Séquence d'invocation Beru. |
| `eclipse-summon.js` | Séquence d'invocation Éclipse. |
| `frieren-summon.js` | Séquence d'invocation Frieren. |
| `megumin-summon.js` | Séquence d'invocation Megumin. |
| `miku-summon.js` | Séquence d'invocation Miku. |
| `orage-summon.js` | Séquence d'invocation Orage. |
| `petales-summon.js` | Séquence d'invocation Pétales. |
| `predateur-summon.js` | Séquence d'invocation Prédateur. |
| `shenron-summon.js` | Séquences Fakeout/Shenron et animations associées. |
| `sung-summon.js` | Séquence d'invocation Sung Jin Woo. |
| `teto-summon.js` | Séquence d'invocation Teto. |

### Interface et présentation — `js/ui`

| Fichier | Responsabilité observée |
| --- | --- |
| `anim-lock.js` | Verrouillage des interactions pendant les animations. |
| `background.js` | Fond décoratif. |
| `battle-result.js` | Présentation du résultat de combat. |
| `camera.js` | Déplacement/centrage de caméra pendant les animations. |
| `cardmenu.js` | Menu détaillé de carte, progression et actions associées. |
| `combat-ui.js` | Rendu/structure de l'interface de combat. |
| `combatmenu.js` | Menus de choix des modes et du combat. |
| `detail-menu.js` | Fiche détaillée des unités et compétences. |
| `filters.js` | Filtres de collection. |
| `fx-toolkit.js` | Primitives graphiques partagées, publiées via `window.SXH`. |
| `form-view.js` | Présentation des formes/transformation. |
| `icons.js` | Remplacement/normalisation d'icônes. |
| `music.js` | Musiques selon le mode et le boss. |
| `presets.js` | Presets d'équipe. |
| `sfx-combat.js` | Effets sonores de combat ; enveloppe plusieurs fonctions du moteur. |
| `skins.js` | Données et corrections de skins, plus chargement secondaire de ressources. |
| `transform-view.js` | Présentation des transformations et de leurs attaques/passifs. |
| `ultimate-intro.js` | Intro d'ultime et d'attaque jointe, séparée du contrôleur principal. |

### Découpage interne du contrôleur `js/core/game.js`

Repères observés dans la version actuelle (les numéros de ligne peuvent évoluer lors d'une future extraction) :

| Zone approximative | Contenu | Couplage principal |
| --- | --- | --- |
| Début – ~180 | État `S`, migration des anciennes données, objets équipés, gacha, rendu gacha, collection, vente, shop, skins, export/import de sauvegarde. | `S`, `POOL`, `R`, `BN`, `ART`, `SKINS`, `ITEMS`, fonctions audio et rendu. |
| ~181 – ~234 | Sélection de l'équipe, filtres, choix de carte, équipement d'objets. | `S.team`, collection, niveaux/étoiles, `mkU`, `POOL`. |
| ~234 – ~305 | Helpers d'interface de combat, fiches, états, statuts et calculs de disponibilité. | `B`, `mkU`, `spd`, `av`, fonctions d'affichage et DOM. |
| ~306 – ~422 | Équilibrage local, création des unités, dégâts, K.O., actions, ciblage et résolution des attaques. | Cœur du moteur ; consommé et enveloppé par personnages, objets et modes. |
| ~423 – ~455 | Démarrage, boucle et interactions du combat de base. | Équipe sauvegardée, moteur, IA, rendu et événements. |
| ~456 – ~487 | Duo explosif Yunyun + Megumin : disponibilité, séquence, vidéo et action jointe. | État de combat, animations, fonctions d'ultime et audio. |
| ~488 – ~573 | Animations d'attaque (Megumin/Yunyun), effets, sons et transitions. | DOM, positions des cartes, état `B`, fonctions de combat. |
| ~574 – ~635 | Tours de combat, gestion de l'ordre, contrôles et infrastructure d'effets/animations. | Moteur et rendu ; plusieurs fonctions appelées par les extensions. |
| ~636 – ~750 | Attaques et effets de cartes Konosuba (Mitsurugi, Beldia, Dust, Chris, Eris, Aqua). | Les attaques écrivent des marqueurs consommés par les animations et le moteur. |
| ~751 – ~799 | Passif, provocation, tour et affichage de Darkness. | Cycle de tour, statut, rendu, effets visuels. |
| ~800 – ~862 | Effets et animations de Wiz, Vanir et Kazuma. | Marqueurs d'animation, cibles et fonctions du moteur. |
| ~863 – fin | Passifs, compétences et animations de Wolbach. | Mécaniques de dégâts/KO et animation d'ultime. |

Les extractions ont retiré de `game.js` les domaines Gacha, état joueur, combat et interfaces. Le couplage principal restant se trouve maintenant dans les extensions qui enveloppent le moteur global et communiquent via des marqueurs partagés. Les blocs de personnage ne sont pas automatiquement extractibles sans déplacer aussi leurs points d'appel et leurs dépendances.

## 3. Flux de chargement observé

1. `index.html` charge le manifeste avant le système de comptes.
2. `accounts.js` sélectionne la sauvegarde du compte puis charge chaque entrée de `SG_LOAD_MANIFEST.game` une par une.
3. Les scripts du jeu s'exécutent dans le même contexte global. Les déclarations de fonctions globales peuvent être remplacées par les extensions suivantes.
4. Après connexion, `accounts-ui.js` charge les extensions `postLogin`, notamment règles persistantes et invocations.
5. `skins.js` déclenche le chargement du groupe `skinAssets` et utilise la version de cache du manifeste.

### Ordre central à préserver

- `game-foundation.js` → `catalogs.js` → `game.js`
- `ultimate-intro.js` après `game.js`, mais avant `hush.js` (ce dernier enveloppe `ultIntro`).
- `towers.js` après `game.js` (les fonctions du mode sont appelées plus tard depuis l'interface).
- `balance.js`, personnages, modes, objets et interface étendent ensuite le moteur selon l'ordre exact du manifeste.
- `postLogin` n'est pas interchangeable avec `game` : ses correctifs sont chargés après le démarrage du compte.

## 4. Dépendances transversales et zones de couplage

### État partagé

Les extensions accèdent directement, selon leur domaine, à des éléments tels que :
- `S` : sauvegarde et progression ;
- `B` : combat courant ;
- `POOL`, `KITS`, `PS`, `R`, `RK`, `BN` : cartes, kits, passifs, raretés et boosters ;
- fonctions moteur : `mkU`, `mkU0`, `hit`, `ko`, `doAct`, `av`, `spd`, `dgc`, `kzInit`, `kzTick`, `kzChain`, `duoCheck`, `render`, `btHTML`, `btStart`, `btAI`, `stx`, `stfx`, `castAnim`, `ultIntro`.

Cette liste est indicative, pas un inventaire de chaque lecture de variable. Elle montre pourquoi extraire un bloc sans analyser ses consommateurs peut produire une erreur uniquement au moment d'un combat ou d'une animation.

### Familles de décorateurs repérées

Les modules ci-dessous conservent une fonction précédente dans une constante `_` puis remplacent cette fonction ou l'enrichissent. Les noms sont ceux repérés dans le code ; certaines extensions ont plusieurs couches.

| Domaine | Modules à examiner ensemble | Fonctions concernées (exemples observés) |
| --- | --- | --- |
| Noyau / équilibrage | `balance.js`, `rules.js`, `patches.js`, `control-fix.js`, `buffs.js`, `ultcharge.js` | `hit`, `stx`, `doAct`, `kzTick`, `ko`, `mkU0`, `kzInit`, `duoCheck`, `av` |
| Frieren | `frieren.js`, `frieren-fx.js` | `mkU`, `eatk`, `edef`, `esdf`, `spd`, `dgc`, `av`, `duoCheck`, `hit`, `ko`, `doAct`, `kzInit`, `kzTick`, `kzChain`, `stx`, `stfx`, `render`, `btReset`, `btAb`, `chkOver` |
| Sung Jin Woo | `solo.js`, `solo-fx.js` | `bacl`, `mkU`, `spd`, `dgc`, `av`, `hit`, `doAct`, `ko`, `kzInit`, `kzTick`, `stx` |
| Freezer | `freezer.js` | `mkU`, `av`, `btMove`, `btAI`, `render`, `stx`, `hit`, `ko`, `doAct`, `kzInit`, `kzTick` |
| Goku | `goku.js` | `mkU`, `av`, `hit`, `doAct`, `ko`, `kzTick`, `btMove`, `btAI` |
| Miku / Teto | `miku.js`, `teto.js` | `render`, `mkU`, `hit`, `doAct`, `duoCheck`, `kzInit`, `kzTick` |
| One Piece / autres kits | `byakuya.js`, `lucci.js`, `zoro.js`, `alvida.js`, `octy.js`, `nami.js`, `usopp.js`, `krieg.js`, `kuro.js`, `wapol.js`, `ginyu.js`, `chopper.js`, `franky.js`, `baggy-fx.js` | Selon le personnage : `mkU`/`mkU0`, `hit`, `ko`, `doAct`, `av`, `spd`, `dgc`, `kzInit`, `kzTick`, `stx`, `duoCheck` |
| Permanent | `permanent-kits.js`, `booster-permanent.js`, `permanent-fx.js` | `mkU`, `dgc`, `av`, `hit`, `doAct`, `ko`, `kzInit`, `kzTick`, `btMove`, `btAI`, `stx` |
| Raid | `raid.js` | `btHTML`, `btRun`, `doAct`, `duoCheck`, `hit`, `kzTick`, `ko`, `frWin`, `render`, `applyIt`, `spd`, `av`, `kzInit`, `shopGen`, `roll` |
| Donjon | `dungeon.js` | `hit`, `ko`, `kzInit`, `kzTick`, `render`, `btHTML` |
| Combat libre / Lei Heng | `freecombat.js`, `leiheng.js` | `mkU`, `btStart`, `frWin`, `btHTML`, `cm`, `hit`, `kzInit`, `kzTick`, `duoCheck`, `doAct`, `btPass`, `btAI`, `kzChain`, `stfx`, `stx`, `ko` |
| Interface / son | `hush.js`, `camera.js`, `sfx-combat.js`, `combat-ui.js`, `combatmenu.js`, `battle-result.js`, `cardmenu.js`, `form-view.js`, `transform-view.js` | `castAnim`, `ultIntro`, `btHTML`, `render`, `hit`, `doAct`, `ko`, `sfx`, `md`, `icoRow` |

La liste des décorateurs est une cartographie de signatures observées dans les scripts et non une preuve que chaque fonction est enveloppée dans chaque branche de code. Voir aussi `DEPENDENCIES.md` pour la liste de suivi maintenue séparément.

## 5. Zones de risque et frontières de refactorisation

### Risque très élevé — ne pas déplacer sans tests ciblés

- `js/core/combat-engine.js` : le moteur de combat partage ses structures et fonctions avec presque tous les personnages, modes et systèmes d'objets.
- `frieren.js`, `solo.js`, `freezer.js`, `goku.js`, `permanent-kits.js` : gros modules qui enveloppent de nombreuses fonctions moteur.
- `raid.js`, `dungeon.js`, `leiheng.js` : modes qui modifient le cycle de combat, les récompenses, le rendu ou les règles.
- `shenron-summon.js` : gros système d'animation autonome en apparence, mais à conserver dans son ordre de chargement et avec ses ressources DOM/audio.

### Risque élevé — extensions mêlant affichage et logique

- `baggy-fx.js`, `sasuke-fx.js`, `nami.js`, `teto.js`, `miku.js`, `byakuya.js`, `lucci.js`, `zoro.js`, `wapol.js`.
- `sfx-combat.js`, `combat-ui.js`, `combatmenu.js`, `cardmenu.js`, `battle-result.js`.

### Candidats à isoler plus tard, après tests et cartographie des consommateurs

1. Extensions du moteur de combat : les calculs et l'orchestration sont déjà dans `combat-engine.js`, mais les personnages, objets et modes enveloppent encore les mêmes fonctions globales. La priorité est de clarifier leurs contrats, pas de re-découper `game.js`.
2. Données statiques déjà regroupées dans `catalogs.js` : conserver ce module de données distinct des fonctions qui les consomment.
3. Invocations : les modules sont déjà séparés par séquence ; l'amélioration prioritaire est de documenter leurs points d'entrée et dépendances aux fonctions audio/DOM plutôt que de les rediviser.
4. Effets visuels : séparer progressivement les fonctions purement visuelles des wrappers de gameplay ; ne pas se fier au nom `-fx`.
5. Modes : conserver un point d'entrée par mode, puis isoler données, règles, récompenses et vues uniquement lorsque leurs interfaces sont explicites.

## 6. Invariants à préserver

- Aucun changement de statistiques, dégâts, multiplicateurs, probabilités, coûts, récompenses, durées, conditions, textes fonctionnels ou cooldowns dans une opération d'organisation.
- Aucun personnage, passif, objet, animation, mode, événement ou fonction supprimé.
- Ordre de chargement exact, y compris les groupes secondaires.
- Clés et formats de sauvegarde `localStorage` inchangés ; aucune remise à zéro de données utilisateur.
- Pas de migration globale vers ES modules tant que les dépendances circulaires et les effets d'évaluation ne sont pas traités.
- Chaque extraction doit avoir une preuve de conservation du code source, une vérification d'ordre et un contrôle de syntaxe.
- Un passage `npm test` vert ne prouve pas l'absence de régression visuelle ou de gameplay : les scénarios manuels de `TESTING.md` restent nécessaires.

## 7. Conclusion de la cartographie

Le dépôt est déjà organisé par domaines, mais plusieurs fichiers sont des **points d'extension globaux** plutôt que des modules indépendants. La priorité n'est donc pas de multiplier les fichiers : c'est de stabiliser les contrats entre le moteur, les personnages, les modes, les objets et l'interface.

Les premières extractions (socle, catalogues, intro d'ultime et mode Tours) ont été choisies parce que leur frontière et leur ordre pouvaient être vérifiés. Les autres gros blocs doivent rester en place jusqu'à ce qu'une extraction puisse prouver qu'elle conserve le comportement et les dépendances.


## Mise à jour après extraction de collection-ui.js

Le bloc historique des lignes 96–233 de `game.js` (collection, objets, boutique, skins, sauvegarde/import, fiche de carte, sélection d'équipe et équipement) est maintenant dans `js/ui/collection-ui.js`. Le fichier est chargé immédiatement après le moteur. Les fonctions de rendu qui l'appellent restent dans `game.js` et ne sont invoquées qu'après le chargement complet des scripts. Les mécaniques et valeurs ont été déplacées sans réécriture.


## Extraction de l'interface de détail du combat

Le groupe d'affichage des fiches de combat a été déplacé à l'identique de `js/core/game.js` vers `js/ui/combat-detail-ui.js`: icônes de compétences, helpers de fiche, statistiques, bonus/malus, fiche d'unité et détail d'une attaque/passif. Le module est chargé juste après `collection-ui.js` et avant les extensions qui enveloppent `stH`, `stx` ou `icoRow`. Le premier rendu du moteur reste dans `game.js` et n'utilise pas ces helpers ; ils sont disponibles avant toute interaction de combat ou de fiche. Aucun calcul de combat n'a été modifié. La version de cache passe à 15.


## Extraction des effets visuels de combat

L'infrastructure des effets visuels de combat et l'objet `NV` ont été déplacés à l'identique depuis `js/core/game.js` vers `js/ui/battle-effects.js`. Cela comprend le positionnement des effets, les helpers d'animation et les animations associées aux attaques. Les mécaniques de combat, les kits, les passifs et les fonctions de tour restent dans le moteur. Le module est chargé après `combat-detail-ui.js` et avant `ultimate-intro.js`. Cache version : 16.


### Complément : effets visuels de personnages

Les animations visuelles de Darkness, Wiz, Vanir, Kazuma et Wolbach ont également été déplacées dans `js/ui/battle-effects.js`. Les mécaniques associées (réductions de dégâts, états, passifs, soins, recharge d'ultime et kits) restent dans `game.js` à ce stade. Aucun calcul n'a été changé.


## Extraction des animations d'action génériques

Les helpers DOM de combat (`uEl`, `ctr`), les sons d'impact et les animations génériques staff/bomb/boom/fire/bolt/saber, ainsi que l'affichage des statuts visuels `stfx`, ont été déplacés à l'identique dans `js/ui/combat-action-effects.js`. Le module précède `battle-effects.js` car celui-ci et plusieurs modules de personnages utilisent ces helpers. La résolution des dégâts et la logique des tours restent dans `game.js`. Cache version : 17.


## Extraction de l'état joueur

L'initialisation de `S`, les migrations de sauvegarde historiques, les helpers de skins et d'objets, la réparation des équipements et la persistance `save` ont été déplacés à l'identique vers `js/core/player-state.js`. Ce module est chargé après les catalogues (dont il utilise les données) et avant `game.js`. Les règles de gacha et de combat restent dans le moteur. Cache version : 18.


## Extraction de l'interface Gacha

Le rendu de l'écran Gacha, la navigation des onglets, les cartes, le contenu des boosters, les filtres de collection utilisés par la navigation et les contrôles de test admin ont été déplacés à l'identique vers `js/ui/gacha-ui.js`. Le rendu initial est déclenché à la fin de ce module, chargé après `collection-ui.js` afin que toutes les vues d'onglets soient disponibles. Les probabilités, tirages, coûts et récompenses restent dans `game.js`. Cache version : 19.


## Extraction du moteur de combat

Les règles et l'orchestration du combat ont été déplacées à l'identique vers `js/core/combat-engine.js` : création des unités, statistiques, calcul des dégâts, états, résolution des actions, IA, déroulement des tours et duo explosif. Le module est chargé juste après `game.js` ; les vues et extensions le suivent. Les règles particulières de Darkness et Wolbach restent séparées dans `game.js` pour une extraction dédiée. Cache version : 20.


## Extraction du moteur Gacha et des mécaniques de personnages

- `js/core/gacha-engine.js` contient les probabilités, pity, tirages et invocations, dont `FCARD` partagé avec les modules de summons.
- `js/characters/darkness.js` contient les mécaniques de Darkness, ses réductions de dégâts, ses tours de provocation et son positionnement à l'écran.
- `js/characters/wolbach.js` contient le kit, les passifs, les soins et les mécaniques d'ultime de Wolbach.

Les blocs sont déplacés sans réécriture. `tauntOf` rejoint le moteur de combat comme helper de ciblage. Cache version : 21.


## État final du découpage de game.js

Après extraction du moteur de combat, du moteur Gacha et des mécaniques de Darkness/Wolbach, `js/core/game.js` ne conserve que quatre helpers partagés : `VC`, `bacl`, `hb` et `rb`. Les anciennes mentions indiquant que les mécaniques de Darkness/Wolbach ou les calculs de combat restent dans `game.js` décrivent les étapes intermédiaires et sont remplacées par les modules dédiés documentés plus haut. La branche de réorganisation réduit le fichier de 93 363 à 501 caractères, sans réécriture des blocs extraits.


## Séparation du module Freezer

`js/characters/freezer.js` conserve le kit, les passifs, les transformations et les règles de combat propres à Freezer. Le nouveau `js/characters/freezer-fx.js` contient les styles, aides graphiques, effets d'attaque, vidéos de transformation et scènes animées. Le module visuel est chargé immédiatement après le module mécanique et expose un petit pont `window.FREEZER_FX` pour les appels d'animation. Les deux parties restent dans leur IIFE et n'exposent pas leurs helpers internes.


## Séparation de l'asset Shenron

L'image WebP intégrée en base64 dans `shenron-summon.js` a été déplacée à l'identique vers `js/summons/shenron-assets.js` sous `window.SHENRON_IMAGE`. Le scénario, les probabilités de fakeout et toutes les animations restent dans `shenron-summon.js`, qui consomme maintenant l'asset par référence. Le manifeste charge l'asset juste avant le scénario.


## Séparation des animations Frieren

Le cœur `js/characters/frieren.js` conserve les passifs, les mécaniques et les enveloppes de combat. Les animations de compétences, effets d'écran et aides graphiques ont été déplacés à l'identique vers `js/characters/frieren-animations.js`. Un pont `window.FRIEREN_CORE` fournit uniquement les dépendances partagées (`FX`, `ALLY`, `FOE`, `live`, `rainOn`). Les correctifs et wrappers complémentaires de `frieren-fx.js` restent chargés ensuite.


## Séparation des fondations audio et bannières

Le moteur audio (`ac`, `tone`, `noise`, `stopSnd`, curseur d'effets) est maintenant dans `js/core/audio-engine.js`. Les animations de bannières Wolbach/Megumin (`wolHTML`, `megHTML`, `wsfx`, `msfx`) sont dans `js/ui/gacha-banner-effects.js`. Les deux modules sont chargés juste après `game-foundation.js`, avant les catalogues et l'interface Gacha.


## Séparation du mode Raid

`js/modes/raid.js` conserve la configuration, les règles du boss Spiegel, les combats, les récompenses, les objets, les skins et les succès. `js/modes/raid-ui.js` gère l'onglet Raid, les cartes de difficulté, le compte à rebours, le panneau de résultat et la boutique hebdomadaire. Le moteur expose ses helpers d'état via `window.RAID_CORE`. L'interface est chargée immédiatement après le moteur.


## Séparation du Double Donjon

`js/modes/dungeon.js` conserve le moteur : état de partie, génération des salles et compositions, bénédictions, objets, événements, économie, combats, mécaniques des boss et récompenses. Il publie `window.DJ_CORE`, un pont explicite vers les fonctions et données dont l'interface a besoin.

`js/modes/dungeon-ui.js` contient les vues du portail, de l'équipe, des salles, des événements, des bénédictions, du bilan et du combat, ainsi que les wrappers `render`, `btHTML` et `btSub`. Il doit être chargé immédiatement après `dungeon.js` et avant `dungeon-shop.js`, qui remplace ensuite l'écran de boutique du donjon.

Cette extraction ne modifie ni les règles de génération, ni les calculs, ni les récompenses, ni les clés de sauvegarde. Le pont est volontairement explicite pour limiter les dépendances implicites entre le moteur et ses vues.


## Séparation des extensions de combat du Double Donjon

`js/modes/dungeon-combat.js` regroupe les enveloppes `hit`, `ko`, `kzInit` et `kzTick`, ainsi que les mécaniques de boss (phases, régénération, boucliers, ralentissements, invocations et attaques de zone). Il consomme `cardOf` via `window.DJ_CORE` et conserve les mêmes conditions d'activation : les modifications ne s'appliquent que lorsqu'un combat du Double Donjon est actif.

Ordre requis : `dungeon.js` → `dungeon-combat.js` → `dungeon-ui.js` → `dungeon-shop.js`. Le moteur de progression ne contient plus les wrappers de combat ; l'interface reste indépendante de ces règles.


## Séparation de l'interface de la Tour du Défi

`js/modes/tower100.js` conserve les règles du mode : difficulté des 100 étages, raretés, compositions fixes des boss, lancement des combats, récompenses et succès. Il publie `window.TOWER100_CORE` pour partager les trois constantes de récompense avec la vue.

`js/modes/tower100-ui.js` contient les volets de navigation entre les tours et les paliers, le rendu des étages et les styles mobiles. Il est chargé immédiatement après `tower100.js`, avant les extensions de combat suivantes.


## Séparation des animations de Lei Heng

`js/modes/leiheng.js` conserve le kit du boss, ses phases, les attaques, les wrappers du moteur, la sélection de l'équipe de 12 personnages, la réserve et le déclenchement dans le combat libre. Il publie `window.LEI_CORE` avec le chemin de l'arme utilisé par les effets.

`js/modes/leiheng-fx.js` regroupe les primitives visuelles et les animations `lh_ds`, `lh_ts`, `lh_dsb`, `lh_tsb`, `lh_tc`, `lh_st`, `lh_bs` et `lh_rl`. Il étend `NV` et doit être chargé immédiatement après `leiheng.js`, une fois les primitives génériques de combat disponibles.


## Cartographie des gros modules restants

Les fichiers ci-dessous restent volumineux après les extractions déjà fusionnées. Ils ne doivent pas être découpés uniquement sur leur taille : plusieurs mêlent des hooks du moteur de combat, des états de transformation et des animations qui s'appellent mutuellement.

| Fichier | Responsabilités repérées | Frontière possible / précaution |
|---|---|---|
| `js/characters/sasuke-fx.js` (~87 Ko) | Kit et passifs de Sasuke, Sharingan, marque maudite, tours supplémentaires, scènes de transformation et animations de Katon/Chidori. | Séparer d'abord les wrappers mécaniques des scènes visuelles. Les animations utilisent des états de forme et des callbacks du kit : cartographier chaque liaison avant extraction. |
| `js/characters/solo-fx.js` (~82 Ko) | Primitives graphiques communes, animations de plusieurs ombres/commandants, états persistants et aides partagées. | Garder les primitives communes dans un noyau FX stable, puis envisager des modules par groupe de personnages. Vérifier les helpers consommés par `permanent-fx.js`. |
| `js/characters/freezer-fx.js` (~90 Ko) | Styles, helpers, attaques et scènes visuelles des différentes formes de Freezer. | Déjà séparé de `freezer.js`. Un découpage par forme est envisageable, mais seulement après validation navigateur du correctif `FO` et avec un pont explicite pour les helpers partagés. |
| `js/characters/frieren-animations.js` (~67 Ko) | Primitives d'impact, projectiles, SVG/GIF et animations pour plusieurs personnages de l'univers Frieren. | Les blocs par personnage sont visibles, mais les primitives sont communes. Préserver le chargement après `frieren.js` et les dépendances de `FRIEREN_CORE`. |
| `js/characters/byakuya.js` (~61 Ko) | Kit normal/libéré, passifs, Bankai, terrain Senkei, animations et hooks de combat. | Le bloc Bankai mélange changements de kit et effets visuels ; les wrappers `av` et `duoCheck` doivent rester synchronisés avec les effets. Ne pas déplacer le Bankai comme un simple bloc FX. |
| `js/characters/goku.js` (~56 Ko) | Kit, jauge et formes Kaioken/Super Saiyan, passifs, animations d'attaques et effets de passif. | Une extraction des scènes visuelles est possible, mais les aides de forme et les effets persistants sont utilisés par les mécaniques : établir la liste des symboles partagés avant séparation. |
| `js/items/permanent-fx.js` (~54 Ko) | Bibliothèque d'animations des kits permanents, exposée via `PFX`. | Déjà séparé de `permanent-kits.js`. Cartographier les clés exportées et les dépendances des kits avant de le subdiviser. |
| `js/modes/leiheng.js` (~33 Ko après extraction) | Mécaniques du boss, sélection des 12 personnages, réserve, déclenchement dans le combat libre et voix. | Les animations sont maintenant dans `leiheng-fx.js`. Une extraction ultérieure de l'écran de sélection/audio demanderait un pont séparé pour l'équipe et l'état du boss. |
| `js/modes/dungeon.js` (~32 Ko après extractions) | Progression du Double Donjon : salles, événements, économie, bénédictions et récompenses. | Combat et vues sont déjà séparés. Les événements peuvent être isolés ensuite, mais leurs callbacks modifient directement le run ; préserver l'ordre et les helpers de progression. |

### Modules déjà séparés qu'il ne faut pas re-mélanger

- `shenron-assets.js`, `megumin-audio.js` et `frieren-audio.js` sont des ressources/assets : les garder distincts des règles de jeu.
- `freezer.js` / `freezer-fx.js`, `frieren.js` / `frieren-animations.js`, `permanent-kits.js` / `permanent-fx.js` ont déjà une séparation mécanique/visuelle ; les prochaines modifications doivent conserver leurs ponts explicites.
- Les modes `raid`, Double Donjon, Tour du Défi et Lei Heng ont désormais des responsabilités réparties entre moteur, combat et/ou interface. Toujours contrôler leur ordre dans `loader-manifest.js` avant toute extraction supplémentaire.

### Ordre de priorité recommandé

1. Cartographie approfondie de `sasuke-fx.js`, `byakuya.js` et `goku.js` : réalisée en section 7. Aucune extraction ne doit commencer avant que les contrats de pont soient définis.
2. Stabiliser les primitives partagées de `solo-fx.js` et `permanent-fx.js` avant de les subdiviser.
3. Ne subdiviser `freezer-fx.js` ou `frieren-animations.js` qu'après des tests visuels réels, car leurs animations sont déjà isolées du gameplay et leur taille seule ne justifie pas le risque.

Cette cartographie distingue donc les extractions déjà réalisées des pistes restantes : les modules restants sont documentés, mais ne sont pas déclarés « refactorés » tant qu'une frontière de dépendances sûre et un test fonctionnel n'ont pas été établis.


## 7. Cartographie approfondie des personnages complexes

Cette section complète la carte générale par les dépendances directes des trois modules examinés après la stabilisation des modes. Elle décrit le code actuellement chargé par `js/loader-manifest.js` sur `main`. Les fonctions globales mentionnées sont des contrats d'exécution : elles ne sont pas des imports isolés.

### Sasuke — `js/characters/sasuke-fx.js` (~87 Ko)

**Responsabilité réelle :** module monolithique mixte, et non simple fichier d'effets. Il contient la personnalisation du kit, la brûlure du Katon, le Sharingan, la marque maudite niveaux 1 et 2, le tour supplémentaire, les contres aux esquives, les boutons de transformation, les transitions vidéo et les animations canvas.

**Ordre observé dans le manifeste :**
`solo.js` → `fx-toolkit.js` → `solo-fx.js` → `permanent-kits.js` → `sasuke-fx.js` → `sasuke-punch-fx.js`.
Le fichier `chidori-fx.js` est chargé bien avant Sasuke. Ce point est volontaire : Sasuke récupère l'animation `NV.chidori` déjà installée, tandis que `sasuke-punch-fx.js` complète ensuite l'attaque de base. Le commentaire d'en-tête de Sasuke mentionne `permanent-kits.js` et `chidori-fx.js`, mais l'ordre réel complet doit être lu dans le manifeste.

**Dépendances principales :**
- Moteur / état : `mkU0`, `mkU` indirectement via le cycle de création, `av`, `hit`, `doAct`, `dgc`, `kzTick`, `ko`, `btMove`, `btAI`, `act`, `perm`, `has`, `ko`, `dfx`, `rb`, `sfx`, `ultIntro`, `castAnim`, `kzChain`.
- État partagé : `B` (équipes, cible touchée, tour, file `B.fr`, animation en attente, verrouillage), `PS`, `SOLO`, `NV`, `FORMVIEW`.
- Ponts / modules voisins : `window.SOLO` pour `STK` et les helpers d'équipe ; `NV` pour `katon`, `lion`, `shuriken`, `armbreak`, `bchidori`, `drill`, `lament` et `chidori` ; `window.SGHUSH` pour séquencer les transitions ; `form-view.js` consomme les formes enregistrées dans `FORMVIEW`.
- Ressources : illustrations CM1/CM2 et shuriken, logo de marque maudite, vidéos Sharingan et marque maudite. Les noms de ressources sont documentés dans l'en-tête du fichier.

**Enveloppes installées :** `mkU0`, `doAct`, `av`, `hit`, `dgc`, `kzTick`, `ko`, `btMove`, `btAI`. Certaines sont conditionnelles à la présence de la fonction globale. Sasuke doit rester après les modules qu'il enveloppe ; déplacer ses animations séparément sans contrat explicite casserait les appels différés et les effets de combat.

**Frontière d'extraction possible, mais non prête :**
1. données du kit / textes / configuration ;
2. mécanique de transformation et contres ;
3. animations de transition ;
4. animations d'attaques.
Avant de couper, il faut d'abord remplacer les références croisées par un pont documenté et vérifier les effets de `NV` et la file `B.fr`. Le bloc de transformation et les callbacks d'animation ne peuvent pas être séparés par simple déplacement de lignes.

### Byakuya — `js/characters/byakuya.js` (~61 Ko)

**Responsabilité réelle :** kit, esquive/contre, libération, Bankai, terrain Senkei, skins, musique de Bankai et animations. Il est également responsable d'ajouter deux skins dans `SKINS` et d'enregistrer trois aperçus de forme.

**Ordre observé dans le manifeste :**
`solo.js` → `solo-fx.js` → `...` → `nami.js` → `byakuya.js` → `goku.js`.
L'en-tête indique explicitement que Byakuya doit suivre `solo.js` et `nami.js`. Le manifeste actuel le place également après les primitives visuelles et après le moteur de combat.

**Dépendances principales :**
- Moteur / combat : `mkU`, `av`, `btMove`, `btAI`, `dgc`, `hit`, `doAct`, `duoCheck`, `rb`, `act`, `sfx`, `perm`, `kzTick` et les états `B` / `B.fr`.
- Données : `KITS`, `POOL`, `PS`, `SKINS`, `NDM`.
- Helpers partagés : `window.SOLO` (`AL`, `FO`, `live`, `rnd`) ; `NV` pour les animations de Flash, Byakurai, Senbonzakura, Shakkahō, Sōkatsui, mur de pétales, tempêtes, Gokei, Senkei, Ikka Senjinka, Hakuteiken et effets de terrain ; `uEl`, `SC`, `tone`, `noise`, `rb`.
- Interface / ponts : `window.SGHUSH` pour la vidéo et la séquence de Bankai ; `window.MKSKIN` pour les skins ; `FORMVIEW` pour les aperçus ; `window.BYK` est publié en fin de fichier avec des helpers de libération, Bankai et terrain.
- Marqueur musical à vérifier : Byakuya écrit `B.bykOst` au Bankai, avec un commentaire qui renvoie à `miku.js`. Toutefois, la fonction `music()` actuelle de `miku.js` ne lit pas `bykOst` (elle traite notamment `fzOst`, `gkOst` et les thèmes Miku/Teto). Aucun consommateur de `bykOst` n'a été repéré : documenter ce point comme un hook potentiellement orphelin, pas comme une musique Bankai fonctionnelle.

**Enveloppes installées :** `mkU`, `bacl`, `av` (plusieurs couches), `btMove`, `btAI`, `dgc`, `hit`, `doAct`, `duoCheck`. Les wrappers `av` et `duoCheck` sont particulièrement sensibles à l'ordre, car le terrain Senkei et le bouton Bankai ajoutent des actions / effets selon l'état courant.

**Frontière d'extraction possible, mais non prête :**
- kit et données de cartes ;
- règles de libération / Bankai / Senkei ;
- effets visuels et vidéos ;
- pont musique / skins / aperçu de formes.
Le terrain Senkei maintient un état de combat sur plusieurs tours et des effets DOM persistants : il doit rester attaché au moteur de combat jusqu'à ce que son cycle de vie soit isolé et testé.

### Goku — `js/characters/goku.js` (~56 Ko)

**Responsabilité réelle :** kit Namek, jauge d'ultime spéciale, Kaioken, action libre Énergie de la nature, absorption d'ultime allié, pièges de ki, transformation Super Saiyan, tour supplémentaire, contre vidéo et animations CSS/canvas.

**Ordre observé dans le manifeste :**
`solo.js` → `solo-fx.js` → `permanent-kits.js` → … → `miku.js` → `teto.js` → … → `byakuya.js` → `goku.js`.
L'en-tête du fichier exige `permanent-kits.js`, `solo.js` et `frieren.js`. Le module est placé après `miku.js`, car la musique Super Saiyan est pilotée par ce dernier.

**Dépendances principales :**
- Moteur / combat : `mkU`, `av`, `hit`, `doAct`, `ko`, `kzTick`, `btMove`, `btAI`, `btRun` indirectement, `rb`, `kzQ`, `kzChain`, `castAnim`, `ultIntro`, `sfx`, `twWin`, `frWin`.
- Données / état : `KITS`, `POOL`, `PS`, `NDM`, `B` et les marqueurs Kaioken/Super Saiyan/pièges.
- Ponts : `window.SOLO` (`AL`, `FO`, `live`, `rnd`, `STK`) ; `NV` pour les effets d'attaque ; `window.SGHUSH` pour la synchronisation vidéo/audio ; `FORMVIEW` pour les aperçus ; `window.GOKU` expose les helpers `kaio`, `unkaio`, `activate`, `absorb`, `launch`, `applySsj`, `CTRM`, `CFG`.
- Dépendance musicale indirecte : la transformation définit `B.gkOst`; la fonction `music()` de `miku.js`, chargé avant Goku, lit cet état pour sélectionner la musique Super Saiyan. Il faut préserver ce contrat si l'ordre de chargement est modifié.
- Ressources : vidéos Super Saiyan et contre, illustrations/aura Kaioken et Super Saiyan, sons/effets audio.

**Enveloppes installées :** `mkU`, `bacl`, `av`, `hit`, `doAct`, `ko`, `kzTick`, `btMove`, `btAI`. La mécanique de Super Saiyan dépend de `ko` pour détecter la mort d'un allié ; l'action libre dépend de `btMove` et de `av` ; l'ultime et les pièges réutilisent `hit` et la file `B.fr`.

**Frontière d'extraction possible, mais non prête :**
1. données / kit / configuration ;
2. mécanique Kaioken et jauge ;
3. action active, absorption et pièges ;
4. transformation Super Saiyan et tour supplémentaire ;
5. animations et musique.
Le point le plus sensible est la transformation : elle modifie les attaques, les passifs, l'apparence, le thème musical et le tour courant en une séquence asynchrone. Toute séparation doit préserver l'ordre de cette séquence.

### Priorité de réorganisation après cette cartographie

1. **Ne pas commencer par extraire les animations de ces trois personnages.** Leurs effets sont appelés par les mécaniques et leurs données d'attaque portent les marqueurs `vfx` consommés par `NV`.
2. Commencer par une cartographie automatisée des lectures/écritures globales et des propriétés `NV.*`, puis documenter les points d'entrée et les états partagés.
3. Quand une extraction sera décidée, traiter un seul personnage par PR, conserver l'ordre exact dans `js/loader-manifest.js`, et ajouter des tests d'architecture sur les ponts / marqueurs.
4. Après chaque extraction, vérifier au minimum : création du personnage, attaques de base/avancée/ultime, passifs, transformations, forme alternative, aperçus de fiche et combat sur téléphone.

## 8. Bibliothèques d'effets partagées : Solo Leveling et Permanent

Cette passe examine les deux bibliothèques visuelles déjà séparées de leurs kits. Elles ne sont pas indépendantes : `solo-fx.js` publie une API commune utilisée par plusieurs personnages et par `permanent-fx.js`, tandis que `permanent-kits.js` appelle les événements de `permanent-fx.js` à l'exécution.

### FX Toolkit — `js/ui/fx-toolkit.js` (~13 Ko)

**Rôle :** fournit 40 helpers graphiques communs (DOM/SVG, particules, impacts, trajectoires, sons et transitions) via `window.SXH`. Aucune mécanique de combat, aucun wrapper `render` et aucune modification des statistiques.

**Prérequis et ordre :** nécessite `nEl`, `nA`, `uEl` et `ctr`, fournis par les modules UI chargés en amont. Il est chargé après `solo.js` et immédiatement avant `solo-fx.js`. Les styles `.sx-*` sont installés par `solo-fx.js` juste après, avant le premier consommateur de l'API.

**Consommateurs :** `solo-fx.js`, `permanent-fx.js`, `sasuke-punch-fx.js`, `naruto-fx.js`, `naruto-aura-fx.js`, `nami.js` et `chopper.js`.

### Solo Leveling — `js/characters/solo-fx.js` (~70 Ko)

**Rôle :** bibliothèque d'animations CSS/SVG/DOM pour les attaques Solo Leveling, plus les effets persistants des cartes (ombre, rage, transformation, blessures). Elle consomme `window.SXH`, ne calcule pas les dégâts ni les règles de combat, mais enveloppe `render` pour réappliquer les états visuels et écoute `resize`.

**Prérequis et ordre :** le module vérifie `NV`, `nEl` et `window.SXH`, puis suit immédiatement `fx-toolkit.js`. Ordre actuel : `solo.js` → `fx-toolkit.js` → `solo-fx.js` → `permanent-kits.js`. Il doit rester avant tous les consommateurs de `window.SXH`.

**Dépendances directes :** `NV`, `window.SXH`, `uEl`, `bacl`, `render`, DOM et Web Animations API. Le rendu persistant lit l'état de combat (`B`) et les marqueurs posés par les mécaniques.

**Registre d'animations :** 80 entrées `NV.s*`, réparties en familles d'attaques par personnage (`sMa*`, `sMi*`, `sAt*`, `sHa*`, `sIp*`, `sKe*`, `sAk*`, `sKz*`, `sTa*`, `sMb*`, `sMd*`, `sCj*`, `sBy*`, `sCh*`, `sGr*`, `sSj*`, `sBe*`, `sIg*`, `sIr*`, `sTk*`, `sTu*`, `sKa*`, `sFo*`) et fonctions d'événement (`sSummon`, `sLvl`, `sRez`, `sDomain`, `sBlood`, `sRage`, `sHeal`, `sGuard`). Les variantes `*b` sont des animations alternatives et font partie du contrat.

**API partagée fournie par `fx-toolkit.js` :** `window.SXH` expose 40 helpers : `E`, `go`, `gone`, `full`, `wait`, `who`, `els`, `foesOf`, `alliesOf`, `shakeScr`, `hitS`, `swS`, `snd`, `nz`, `flash`, `rot`, `dist`, `glow`, `bump`, `slash`, `orb`, `beam`, `burst`, `sparks`, `smoke`, `shock`, `ring`, `circle`, `pillar`, `plus`, `gather`, `glowDisc`, `dim`, `bars`, `closeUp`, `vanish`, `N`, `R`, `ctrs`, `STAR4`.

**Consommateurs repérés de `SXH` :** `permanent-fx.js`, `sasuke-punch-fx.js`, `naruto-fx.js`, `naruto-aura-fx.js`, `nami.js` et `chopper.js`. Certains récupèrent plusieurs helpers par destructuration, d'autres via un petit adaptateur (`h` / `hh`) ou par appel direct à `SXH.flash`.

**Frontière à risque :** `SXH` est désormais fourni par `fx-toolkit.js` et partagé par des personnages de plusieurs univers. Déplacer ou renommer un helper peut casser une animation éloignée de Solo Leveling. `solo-fx.js` conserve son wrapper `render` et son listener `resize` : ces effets globaux doivent rester en place même si les animations `NV.s*` sont subdivisées.

### Kits Permanent — `js/items/permanent-kits.js` (~40 Ko)

**Rôle :** mécaniques des kits permanents (passifs, transformations, pièges, clones, attaques jointes, Dragon Balls et vœux), avec affichage des états. Il nécessite `KITS`, `POOL`, `window.SOLO` et la carte Dende dans `POOL` ; il récupère `AL`, `FO`, `live`, `rnd` et `STK` depuis `window.SOLO`.

**Enveloppes installées :** `mkU`, `dgc`, `av`, `hit`, `doAct`, `ko`, `kzInit`, `kzTick`, `duoCheck`, `btMove`, `btAI`, `render` et `stx`. Le commentaire d'en-tête n'énumère pas tous les wrappers réellement présents : `mkU` et `stx` sont notamment à conserver dans l'inventaire.

**Pont public :** `window.PERM` est créé avec `P` et `PB`, puis enrichi en fin de fichier avec `T`, `SD`, `NAMES`, `SUPERZ` et `mate`. `PERM.T` expose `fuse`, `doTransform`, `joint`, `freeOK`, `wishes` et `summonSoldiers`.

**Consommateurs de `PERM` :** `freezer.js` appelle `PERM.T.summonSoldiers` ; `transform-view.js` lit `PERM.SUPERZ` ; `permanent-fx.js` vérifie la présence de `window.PERM` avant de s'initialiser. Ne pas déplacer la création de `PERM.T` après ces consommateurs.

### Effets Permanent — `js/items/permanent-fx.js` (~54 Ko)

**Prérequis :** `NV`, `window.SXH` (fourni par `fx-toolkit.js`) et `window.PERM` doivent exister. Le fichier est donc chargé après `fx-toolkit.js`, `solo-fx.js` et `permanent-kits.js`. Dans le manifeste actuel, il vient aussi après `sasuke-punch-fx.js`, qui consomme déjà `SXH`.

**Registre d'attaques :** 52 entrées `NV.p*` réparties entre Dende (`pDe*`), Nail (`pNa*`), Cui (`pCu*`), Dodoria (`pDo*`), Zarbon / Super Zarbon (`pZa*`, `pSz*`), Dodoria et Zarbon (`pDz*`), Bulma (`pBu*`), Soldat de Freezer (`pSo*`), Sakura (`pSa*`), Chaozu (`pCh*`), Yajirobe (`pYa*`), Fishbone (`pFi*`), Sasuke (`pSk*`), Ino (`pIn*`) et Tenten (`pTe*`). Les variantes `*b` font aussi partie du registre.

**API d'événements publiée :** `window.PFX` expose 18 événements : `trap`, `scroll`, `kunaiTrap`, `ropeHit`, `inoBoom`, `spawn`, `cloneIn`, `intercept`, `fuse`, `transform`, `joint`, `wish`, `shenronEnd`, `possess`, `absorb`, `ctl1`, `ball` et `radar`.

**Consommateurs de `PFX` :** `permanent-kits.js` les appelle via `fxp()` (avec `scroll` et `kunaiTrap` choisis dynamiquement) ; `naruto-fx.js` réutilise `PFX.intercept` pour l'interception d'un coup par un clone. `fxp()` vérifie la présence de `PFX` au moment de l'action et retourne une promesse vide si l'événement manque : une régression peut donc supprimer une animation sans nécessairement interrompre la mécanique.

**Effets globaux supplémentaires :** le module enveloppe `render` à deux endroits (états visuels persistants / bouton d'attaque jointe) et enveloppe `PFX.transform` et `PFX.fuse` avec `SGHUSH` pour synchroniser le son. `PFX.joint` utilise `assets/video/attaque-jointe.mp4` ; `PFX.shenronEnd` utilise `assets/images/fx-shenron.webp`.

**Frontière à risque :** ne pas subdiviser ce fichier uniquement par personnage avant d'avoir défini comment partager `SXH`, `NV` et `PFX`. Les événements peuvent être déclenchés depuis les mécaniques après plusieurs tours, et leurs promesses sont attendues par `permanent-kits.js`.

### Ordre de chargement à préserver

`solo.js` → `solo-fx.js` → `permanent-kits.js` → `sasuke-fx.js` → `sasuke-punch-fx.js` → `permanent-fx.js` → `naruto-fx.js` → `naruto-aura-fx.js`.

`chopper.js` et `nami.js` sont chargés plus tard mais consomment toujours `SXH`. `transform-view.js` et `freezer.js` consomment `PERM` après sa création. L'ordre des fichiers tardifs doit donc rester couvert par les tests d'architecture.
## 9. Cartographie approfondie des chaînes Freezer et Frieren

### Freezer — mécanique et FX en deux fichiers

**Ordre :** `permanent-kits.js` → `freezer.js` → `freezer-fx.js`. `freezer.js` doit aussi être après `solo.js`, car `freezer-fx.js` récupère `FO` depuis `window.SOLO`.

- `freezer.js` porte les règles, transformations, passifs, statistiques et hooks de combat. Il enveloppe `mkU`, `av`, `btMove`, `btAI`, `render`, `stx`, `stfx`, `hit`, `ko`, `doAct`, `kzInit` et `kzTick`.
- Il publie `window.FREEZER_FX_DATA` (constantes de formes, classes d'illustration et `wait`) puis appelle les fonctions visuelles par des wrappers différés vers `window.FREEZER_FX`.
- `freezer-fx.js` exige `window.FREEZER_FX_DATA`, `NV` et `window.SOLO`; il récupère `FO` depuis Solo, installe les styles/illustrations et enregistre 13 animations `NV.fz*`.
- Il publie `window.FREEZER_FX` avec `flash`, `execAnim`, `counterFx`, `rageAnim` et `scene`. Il enveloppe aussi `bacl` pour appliquer l'illustration `artO` des formes alternatives.
- `freezer.js` consomme `PERM.T.summonSoldiers` pour les soldats invoqués. Le contrat `PERM` vient de `permanent-kits.js` et doit être disponible avant le combat.

**Risque :** les mécaniques appellent les FX à travers le pont différé, mais les wrappers de combat restent dans `freezer.js`. Le correctif historique `const {FO}=window.SOLO` est indispensable à la sélection des cibles ; ne pas retirer ce lien en subdivisant les animations.

### Frieren — trois couches, pas deux

**Ordre actuel :** `frieren.js` → `frieren-animations.js` → `frieren-fx.js` (les deux derniers scripts suivent aussi les descriptions dans le manifeste). La chaîne entière est chargée avant `solo.js`.

- `frieren.js` porte les kits/passifs, les règles de combat et les wrappers principaux (`mkU`, `spd`, `dgc`, `av`, `duoCheck`, `hit`, `ko`, `doAct`, `kzInit`, `kzTick`, `kzChain`, `stx`, `stfx`, `render`). Il publie `window.FRIEREN_CORE` avec `FX`, `ALLY`, `FOE`, `live` et `rainOn`.
- `frieren-animations.js` consomme `FRIEREN_CORE` et `NV`, puis enregistre 57 animations `NV.fr*`. Il publie aussi `window.frShield`, appelé par le passif Barrière magique dans `frieren.js`. Les attaques ultimes sélectionnées sont enveloppées pour ajouter un assombrissement d'écran.
- `frieren-fx.js` est une troisième couche corrective/hybride : elle enveloppe `bacl`, `kzTick`, `doAct`, `hit`, `stx`, `ko` et `duoCheck`, et réécrit la fonction `btRun` en remplaçant une séquence de code source via `eval`.
- `frieren-fx.js` redéfinit ensuite 9 animations déjà présentes dans `frieren-animations.js` : `frdenform`, `frzol`, `frzolc`, `frzolb`, `frjudra`, `frvoll`, `frzolu`, `frrain` et `frheight`. Son ordre après `frieren-animations.js` est donc essentiel.

**Risque élevé :** le patch de `btRun` dépend d'un motif textuel exact (`kzTick(); chkOver()`). Une modification de `btRun` dans le moteur peut rendre ce patch inopérant sans erreur bloquante, auquel cas les actions différées de fin de tour ne sont plus jouées au bon moment. Ne pas déplacer ni réécrire cette couche sans remplacer le patch textuel par un point d'extension explicite et tester les passifs de fin de tour, la pluie et Height of the Magic.

### Conclusion

- Freezer possède un pont mécanique → FX clair, mais conserve un wrapper de présentation dans `freezer-fx.js`.
- Frieren possède un pont de données (`FRIEREN_CORE`), un registre d'animations (`NV.fr*`) et une couche corrective qui modifie aussi les mécaniques et l'orchestration du tour.
- Les deux chaînes sont déjà séparées ; leur prochaine étape n'est pas un découpage supplémentaire, mais la validation navigateur de leurs transformations, attaques multi-coups, animations et effets de fin de tour.