# Architecture technique — Sakura Gacha 2

Pour l'inventaire détaillé des 100 scripts, le découpage interne de `game.js`, les wrappers globaux et les risques de déplacement, consulter [CARTOGRAPHIE.md](CARTOGRAPHIE.md) et [DEPENDENCIES.md](DEPENDENCIES.md).

## État actuel (audit initial)

Sakura Gacha 2 est une application navigateur sans étape de compilation. `index.html` initialise l'écran de chargement, charge la version, puis le système de comptes. Après connexion, `js/accounts/accounts.js` injecte les scripts du jeu dans un ordre défini.

Le dépôt est déjà réparti par domaines (`core`, `accounts`, `characters`, `modes`, `items`, `summons`, `ui`). Le principal problème n'est donc pas l'absence de dossiers : c'est le couplage d'exécution entre fichiers.

## Constats importants

1. **Ordre de chargement déterminant.** Le moteur `js/core/game.js` est chargé avant les extensions. `balance.js`, les personnages et les modes enveloppent ou remplacent ensuite certaines fonctions globales (`hit`, `ko`, `doAct`, `render`, `kzTick`, etc.).
2. **État global partagé.** De nombreux modules accèdent directement à des objets globaux comme `B`, `S`, `POOL`, `KITS`, `PS` et à des fonctions comme `render()`, `save()`, `mkU()`.
3. **Points de concentration.** Le moteur principal était concentré dans un fichier de 169 Ko ; certains personnages, animations et invocations spéciales le sont également. Une première séparation a extrait le socle historique de 30 Ko vers `game-foundation.js`, laissant le contrôleur principal dans `game.js`. Les deux scripts conservent leur ordre d'exécution.
4. **Chargements secondaires.** `accounts-ui.js` charge des scripts complémentaires ; `skins.js` charge les ressources d'objets, boosters, quêtes et récompenses.
5. **Pas de garde-fou automatisé visible dans le dépôt au moment de l'audit initial.** Les modifications structurelles doivent donc être accompagnées de vérifications de syntaxe, de cohérence des chemins et de tests de non-régression.

## Carte fonctionnelle observée

- `core` : moteur de combat et gacha, règles, équilibrage, niveaux, étoiles, charge d'ultime, correctifs.
- `accounts` : connexion locale, isolation de sauvegarde par compte, profil et interface de compte.
- `characters` : kits, passifs, transformations et effets visuels propres aux personnages.
- `modes` : donjon, raid, tour de 100 étages, combat libre, boss Leiheng, quêtes et activités quotidiennes.
- `items` : boosters, objets, équipements, récompenses et kits permanents.
- `summons` : animations et séquences d'invocation dédiées.
- `ui` : menus, interface de combat, filtres, sons, caméra, fonds et résultats.
- `assets` / `css` : médias et présentation.

## Première étape sûre appliquée

Les trois listes de chargement sont centralisées dans `js/loader-manifest.js` :
- `game` : scripts chargés après connexion, dans leur ordre historique ;
- `postLogin` : scripts complémentaires chargés par `accounts-ui.js` ;
- `skinAssets` : scripts chargés par `skins.js` ;
- `cacheVersion` : version de cache des ressources de `skins.js`.

Cette étape ne change aucune instruction métier : les 30 604 premiers caractères de l'ancien `game.js` sont désormais dans `game-foundation.js`, et les 138 611 caractères restants restent dans `game.js`. La concaténation exacte des deux fichiers a été comparée au `game.js` de `main` : elle est identique octet pour octet. Le manifeste charge le socle immédiatement avant le contrôleur, sans modifier l'ordre des autres scripts. Le chargement séquentiel du jeu, le chargement complémentaire, et le comportement de cache sont conservés.
 
+Un contrôle automatique est maintenant disponible via `npm test` et GitHub Actions : vérification des chemins du manifeste, détection des doublons, ordre de démarrage HTML et analyse syntaxique de tous les fichiers JavaScript.

## Architecture cible — migration progressive

La cible est un **monolithe modulaire navigateur**, pas une réécriture en microservices :

1. `app/` : démarrage, composition et navigation entre modules.
2. `core/` : règles pures et état de combat ; les règles ne dépendent pas de l'interface.
3. `characters/<personnage>/` : données de kit, passifs et présentation du personnage, avec un point d'entrée explicite.
4. `modes/<mode>/` : règles et interface propres à chaque mode.
5. `items/` : catalogue, effets et règles d'application des objets.
6. `summons/` : séquences d'invocation.
7. `ui/` : rendu et interactions, sans posséder les règles métier.
8. `platform/` : stockage local, comptes et ressources du navigateur.

Les frontières seront introduites progressivement. Les fonctions globales et les surcharges existantes seront d'abord documentées puis encapsulées derrière des interfaces compatibles. Aucune conversion massive en ES modules ne doit être faite tant que les dépendances et effets de bord n'ont pas été recensés.

## Règles inviolables de refactorisation

- Ne pas modifier les formules, valeurs, probabilités, durées, conditions, textes fonctionnels ou récompenses.
- Ne pas supprimer de fonction, passif, animation, événement, mode, personnage, objet ou mécanisme.
- Ne pas changer l'ordre d'exécution d'une extension sans preuve et test.
- Conserver les clés et formats de sauvegarde existants.
- Pour chaque extraction : comparer les fonctions/exportations avant et après, vérifier les chemins, puis tester le parcours concerné.
- Préférer des changements petits, réversibles et isolés à une réécriture globale.

## Vérifications à effectuer à chaque étape

- Tous les chemins du manifeste existent.
- Le manifeste garde exactement le nombre et l'ordre des scripts attendus.
- Les fichiers JavaScript modifiés passent une vérification syntaxique.
- Les clés de sauvegarde et le shim localStorage restent inchangés.
- Tests manuels : connexion/création de compte, chargement, gacha, sauvegarde, combat, modes, personnages, invocations et objets.

## Deuxième extraction sûre : tours intégrées au combat

Le bloc du mode Tours qui se trouvait dans `js/core/game.js` a été déplacé sans réécriture vers `js/modes/towers.js` (données des tours, calcul des étages, sélection, démarrage et récompenses). Le nouveau script est chargé immédiatement après `game.js`, à la position nécessaire pour que les fonctions du moteur puissent le résoudre au moment de leur utilisation. Le bloc a été déplacé tel quel : aucune formule, récompense, valeur ou condition n'a été retouchée. Le mode Tours reste distinct du mode Tour de 100 étages déjà présent dans `js/modes/tower100.js`.


### Extraction des catalogues du moteur

Les données statiques `ART`, `SKINS`, `ITEMS`, `STN` et `IRT` ont été déplacées sans modification dans `js/core/catalogs.js`. Le manifeste charge ce fichier après `game-foundation.js` et avant `game.js`. Les fonctions qui consomment ces données restent dans `game.js` ; aucun calcul, prix, valeur ou règle n'a été changé. Le contenu extrait a été comparé directement aux segments d'origine avant la mise à jour.


### Extraction des animations d'ultime

Le bloc d'animations d'ultime et d'attaque jointe a été déplacé sans modification dans `js/ui/ultimate-intro.js`. Il est chargé immédiatement après `game.js` et avant `hush.js`, qui enveloppe notamment `ultIntro` pour synchroniser le son. Les appels du moteur restent dans `game.js` et ne sont déclenchés qu'en jeu, après le chargement complet des scripts.


## Deuxième étape sûre : interface de collection et boutique

Le bloc historique de gestion de collection, vente de doublons, boutique, skins, sauvegarde/import, fiche de carte, sélection d'équipe et équipement d'objets a été déplacé tel quel de `js/core/game.js` vers `js/ui/collection-ui.js`. Le nouveau script est chargé immédiatement après `game.js` : le rendu initial du gacha reste exécuté par le moteur, puis les interactions de collection sont disponibles avant toute interaction utilisateur. Les références aux fonctions du moteur (`mkU`, `stH`, `render`, `save`, etc.) sont résolues à l'exécution, après chargement de tous les scripts. Aucun calcul de vente, prix, coût, règle d'équipement ou format de sauvegarde n'a été modifié. La version de cache est passée à 14 pour forcer le chargement du nouveau fichier.


## Extraction de l'interface de détail du combat

Les fonctions de présentation des unités et de leurs compétences (`mi`, `icoRow`, `dbx`, `stH`, `stx`, `fiche`, `dt`, `dc`) sont maintenant dans `js/ui/combat-detail-ui.js`. Le bloc est déplacé sans réécriture ; il est chargé après `collection-ui.js` et avant les extensions qui décorent ces fonctions. Les règles de combat, les calculs de statistiques et les structures de données restent dans le moteur. Cache version : 15.


## Extraction des effets visuels de combat

Les helpers d'animation et le registre `NV` sont maintenant dans `js/ui/battle-effects.js`. Le bloc est déplacé sans réécriture et chargé après le moteur et les fiches de combat. `game.js` conserve les mécaniques, les données de kits, les passifs et la résolution des tours ; seules les fonctions d'affichage/animation visuelle de ce bloc sont déplacées. Cache version : 16.


Le registre `NV` et ses extensions visuelles de Darkness, Wiz, Vanir, Kazuma et Wolbach sont regroupés dans `js/ui/battle-effects.js`. Les fonctions qui modifient les PV, les états, les tours, les passifs et les jauges restent dans `game.js` : cette séparation ne déplace que le rendu animé.


## Extraction des animations d'action génériques

Les animations génériques de combat et leurs helpers DOM/audio sont regroupés dans `js/ui/combat-action-effects.js`. Ce module est chargé avant `battle-effects.js` et avant les extensions de personnages. Les calculs de dégâts, les choix de cible et l'état de tour restent dans le moteur. Cache version : 17.


## Extraction de l'état joueur

L'état persistant `S`, sa migration et les helpers d'objets sont maintenant dans `js/core/player-state.js`. Il est chargé après les catalogues et avant le moteur afin que les fonctions de gacha, de collection et de combat partagent toujours la même instance d'état. Le bloc a été déplacé sans réécriture. Cache version : 18.


## Extraction de l'interface Gacha

L'interface principale Gacha et le routeur de rendu des onglets sont dans `js/ui/gacha-ui.js`. Les règles de tirage et la modification des ressources restent dans le moteur. Le module est chargé après `collection-ui.js` et déclenche le rendu initial une fois les vues disponibles. Cache version : 19.


## Extraction du moteur de combat

Le cœur des mécaniques de combat et l'orchestration des tours sont maintenant dans `js/core/combat-engine.js`. Le fichier principal conserve le tirage Gacha et les règles spécifiques de quelques personnages qui seront isolées séparément. Le module est chargé après `game.js` et avant les interfaces. Aucun calcul n'a été réécrit. Cache version : 20.


## Extraction du Gacha et des mécaniques spécifiques

Le moteur Gacha est isolé dans `js/core/gacha-engine.js`. Les règles propres à Darkness et Wolbach sont dans `js/characters/darkness.js` et `js/characters/wolbach.js`. Les fonctions sont chargées après les fondations et le moteur de combat, avant les vues et les interactions utilisateur. Les probabilités, règles de combat et valeurs n'ont pas été réécrites. Cache version : 21.


## État final de la grande réorganisation

`js/core/game.js` est désormais un petit pont de compatibilité contenant uniquement `VC`, `bacl`, `hb` et `rb`. Le Gacha, le combat, l'état joueur, les mécaniques de Darkness/Wolbach et les vues/animations sont répartis dans `gacha-engine.js`, `combat-engine.js`, `player-state.js`, `characters/darkness.js`, `characters/wolbach.js` et les modules `ui/` dédiés. Les descriptions antérieures qui situent encore ces responsabilités dans `game.js` correspondent à des étapes intermédiaires de la refactorisation. L'ordre séquentiel du manifeste est contractuel et vérifié par CI.


## Séparation de Freezer

Le module Freezer est désormais scindé en deux responsabilités : `freezer.js` porte les mécaniques et `freezer-fx.js` porte les animations. Un pont `FREEZER_FX` relie les appels visuels au moteur sans exposer les helpers internes. L'ordre des deux scripts est contrôlé par les tests d'architecture. Cache version : 22.


## Asset de l'invocation Shenron

Le WebP de Shenron est maintenant isolé dans `js/summons/shenron-assets.js`, tandis que le scénario d'animation reste dans `shenron-summon.js`. Cela retire une grosse donnée binaire textuelle du fichier de logique sans changer le déroulement de l'invocation. Cache version : 23.


## Séparation de Frieren

Le kit et les règles de Frieren restent dans `frieren.js`. Les animations de compétences et effets visuels sont dans `frieren-animations.js`, puis les correctifs complémentaires sont appliqués par `frieren-fx.js`. L'ordre des trois modules est vérifié automatiquement. Cache version : 24.


## Audio et bannières Gacha

Le moteur audio partagé est isolé dans `audio-engine.js`. Les animations et rendus des bannières Wolbach/Megumin sont isolés dans `gacha-banner-effects.js`. Les fondations conservent l'état global et les données de base ; les deux modules sont chargés immédiatement après elles. Cache version : 25.


## Mode Raid

Le moteur et les règles du Raid Spiegel sont dans `raid.js`. Son interface (onglet, compte à rebours, résultat et boutique) est dans `raid-ui.js`. Les dépendances sont partagées par `window.RAID_CORE`, et l'ordre des deux scripts est contrôlé automatiquement. Cache version : 26.

## Luffy (Enies Lobby)

La carte UR du booster Permanent est déclarée dans `js/items/permanent-ur.js` (images `permLf` / `permLfs`). Sa mécanique est dans `js/characters/luffy.js` (stacks Rubber, versions améliorées par glissement vers le haut, renvoi des balles, transformation Gear Second face à un boss) et ses animations dans `js/characters/luffy-fx.js`, chargés juste après `zoro.js` et avant `buffs.js`. Les fonctions du moteur (`mkU0`, `doAct`, `hit`, `btMove`, `btPass`, `render`, `kzInit`, `stx`) ne sont enveloppées que pour agir sur Luffy ou sur les coups qui le visent ; aucun autre personnage n'est modifié. La phase 2 des attaques améliorées et le renvoi réutilisent la file d'actions `B.fr` (comme Zoro). La fiche « Formes » passe par `FORMVIEW`. Assets : `assets/images/luffy-gear2.webp`, `assets/video/luffy-gear2.mp4`. Test dédié : `npm run test:luffy`. Cache version : 46.

Gear Second (kit complet) : à la transformation, `formStats()` remplace les trois attaques par Jet Pistol / Jet Bazooka / Jet Gatling (`GM` dans `luffy.js`) et les passifs par `lg1`–`lg4`. Tous les bonus de la transformation passent par `gp()` qui mémorise le produit appliqué par stat (`u.lfFm`) : `endG2()` les retire exactement après 4 tours (décompte dans un wrapper de `kzTick`, le tour de la transformation ne compte pas), restaure attaques / passifs / illustration, puis applique −30 % à toutes les stats (`CFG.g.endMalus`). Inesquivable : `hit` met `rev` à 1 le temps du coup puis restaure la valeur d'origine. Représailles : `doAct` compare les malus des alliés de Luffy avant / après chaque action ennemie (`snapMal` / `checkMal`) et met en file une attaque `lfCt` (1 fois par tour). Animations : `lfJPistol`, `lfJBazooka`, `lfJGatling`, `lfStomp` dans `luffy-fx.js`. Réglages : `CFG.g`.
