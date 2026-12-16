# Plan de test de non-régression

Ce document rassemble les contrôles automatiques et les parcours manuels à utiliser après les réorganisations de Sakura Gacha 2. Il sert de référence pour valider `main` sur ordinateur et téléphone.

## Ce que les tests automatiques garantissent

Lancer :

```bash
npm test
```

Cela vérifie :
- que les fichiers du manifeste existent et ne sont pas déclarés deux fois dans une même liste ;
- que le manifeste est chargé avant le chargeur de comptes ;
- que les scripts complémentaires et les ressources utilisent les bonnes listes ;
- que le module `js/modes/towers.js` est placé juste après le moteur et que son bloc n'est plus dupliqué dans `game.js` ;
- que tous les fichiers JavaScript passent `node --check`.

GitHub Actions exécute automatiquement ces contrôles sur chaque pull request et sur les mises à jour de `main`.

**Limite :** ces contrôles statiques ne lancent pas le jeu dans un navigateur et ne prouvent pas que les animations, combats ou sauvegardes fonctionnent à l'exécution.

## Données et comptes

Les comptes et sauvegardes actuels sont stockés dans le `localStorage` du navigateur, sans serveur de comptes. La clé historique `sakura-gacha` est redirigée vers la sauvegarde du compte connecté par le shim de `js/accounts/accounts.js`.

Conséquences :
- un navigateur de test séparé (ou un profil de navigateur distinct) dispose de son propre stockage local ;
- ne supprime pas les données du navigateur habituel pour tester ;
- ne teste pas avec ton profil habituel si tu veux éviter tout risque sur tes sauvegardes ;
- le code de sauvegarde 💾 reste le moyen de transfert prévu par le jeu.

## Parcours manuel de non-régression

Effectuer les étapes dans un profil de navigateur séparé, avec un compte de test :

1. Ouvrir la page et vérifier que l'écran de chargement disparaît.
2. Créer un compte de test, se déconnecter, puis se reconnecter.
3. Vérifier que le compte et sa progression restent présents après actualisation.
4. Ouvrir l'écran principal, le profil, les menus et les paramètres.
5. Effectuer une invocation et vérifier les résultats, les animations et les ressources.
6. Lancer un combat : attaque normale, attaque avancée, ultime, passifs, dégâts, victoire et défaite.
7. Vérifier les modes : Tours intégrées, Tour de 100 étages, donjon, raid et combat libre.
8. Vérifier plusieurs personnages et leurs transformations/effets propres.
9. Vérifier objets, équipements, récompenses et quêtes.
10. Exporter puis réimporter un code de sauvegarde sur le compte de test.

Noter toute différence par rapport à `main` avec le navigateur, l'étape, le résultat attendu et le résultat observé.

## Règle de fusion et de stabilisation

Pour chaque nouvelle réorganisation :
- examiner le diff et vérifier que les mécaniques, les données et les sauvegardes ne sont pas modifiées sans raison ;
- attendre que `npm test` et la CI réussissent sur le dernier commit ;
- fusionner une seule étape à la fois, sans empiler plusieurs refactorisations non testées ;
- après une étape importante touchant le gameplay ou les animations, faire le parcours manuel avant de commencer l'extraction suivante.

La CI valide la syntaxe, les fichiers et les contrats statiques ; elle ne remplace jamais le test réel dans le navigateur.


## Après extraction de collection-ui.js

- Ouvrir Collection et vérifier les filtres cartes/shiny et l'affichage des objets.
- Ouvrir une carte, basculer normale/shiny, afficher les skins et la fiche détaillée.
- Tester vente unitaire, vente de doublons avec confirmation et vente groupée.
- Ouvrir la boutique, vérifier les onglets cartes/objets/skins, les achats et le compte à rebours.
- Modifier l'équipe, rechercher/filtrer/trier les cartes et retirer une carte.
- Équiper/retirer les deux emplacements d'objets et vérifier les restrictions de rareté.
- Exporter puis réimporter une sauvegarde de test et vérifier que les données persistent.


## Après extraction de combat-detail-ui.js

- Lancer un combat et ouvrir la fiche d'une unité alliée puis ennemie.
- Vérifier les PV, statistiques, bonus/malus, boucliers et jauge d'ultime affichés.
- Ouvrir les détails des trois compétences et des passifs.
- Vérifier les boutons « Formes » et « Transformation » lorsqu'ils sont disponibles.
- Fermer les fiches en touchant le fond, puis avec le bouton Fermer ; vérifier le retour à l'interface de combat.
- Depuis la Collection, ouvrir une carte et vérifier que sa fiche, ses statistiques et ses compétences s'affichent toujours.


## Après extraction de battle-effects.js

- Lancer plusieurs combats avec des personnages aux animations variées (attaques de base, avancées et ultimes).
- Vérifier les effets visuels de Luna, Mitsurugi, Beldia, Darkness, Wiz, Kazuma et Wolbach lorsqu'ils sont présents.
- Tester les animations de coups multiples, les effets de zone et les animations d'ultime.
- Vérifier qu'aucun effet ne reste bloqué à l'écran après la fin d'une animation ou l'abandon d'un combat.
- Vérifier le défilement de la page pendant les effets et l'affichage sur petit écran.


Compléments à couvrir pour les effets déplacés : animations de Darkness (attaques et ultimes), les trois attaques de Wiz, les animations de Vanir et Kazuma, ainsi que Freeze gust, Inferno et Explosion divine de Wolbach.


## Après extraction de combat-action-effects.js

- Tester les animations staff, bomb, boom, fire, bolt et saber sur les attaques qui les utilisent.
- Vérifier le retour visuel après l'animation et le bon enchaînement de l'action suivante.
- Vérifier l'affichage des icônes d'états (gel, brûlure, ralentissement, malédiction, bouclier, etc.) sur les unités concernées.
- Vérifier les attaques de personnages utilisant directement `uEl`, `ctr`, `sfxSwing` et `sfxThwack`.


## Après extraction de player-state.js

- Charger le jeu avec une sauvegarde existante et vérifier que les diamants, la collection, les shiny, l'équipe et les objets sont conservés.
- Vérifier les migrations de noms historiques et la réparation des équipements invalides/doublons.
- Recharger la page et confirmer que la progression persiste.
- Exporter/importer une sauvegarde depuis l'interface et vérifier que les données restent intactes.


## Après extraction de gacha-ui.js

- Vérifier le premier affichage du Gacha après connexion et le changement d'onglets.
- Naviguer entre Gacha, Collection, Team, Shop et Combat.
- Changer de booster, ouvrir son contenu et vérifier les probabilités affichées.
- Lancer une invocation x1 et x10, passer/terminer l'animation et vérifier la mise à jour des diamants et de la collection.
- Vérifier les contrôles de test administrateur et le rendu des cartes normales/shiny.


## Après extraction de combat-engine.js

- Lancer un combat libre contre l'IA et vérifier l'enchaînement complet des tours.
- Tester attaque de base, avancée, ultime, attaques de soutien, auto-ciblage, multi-cibles et résurrection.
- Vérifier les calculs affichés : PV, attaque, défense, défense spéciale, vitesse, dégâts et boucliers.
- Vérifier les statuts, bonus/malus, cooldowns et jauges d'ultime.
- Tester le duo explosif Yunyun + Megumin et la fin du combat (victoire, défaite, abandon).


## Après extraction de gacha-engine.js et des modules Darkness/Wolbach

- Tester les invocations x1/x10, pity SSR/UR, carte garantie du 10e tirage, shiny et fakeout.
- Vérifier les invocations personnalisées des modules de summons (FCARD) et les invocations forcées réservées au compte admin.
- Tester Darkness : provocation, réduction de dégâts, bouclier de second tour, bonus d'attaque accordé à un allié et plusieurs Darkness actives.
- Tester Wolbach : Freeze gust, Inferno, Explosion divine, soins sur élimination, récupération d'ultime et bonus lorsqu'elle est seule.


## Après séparation de freezer.js / freezer-fx.js

- Vérifier le chargement du kit Freezer et de ses quatre formes.
- Tester les transformations 2e, 3e, finale et 100 %, y compris les vidéos et l'aperçu des formes dans la fiche.
- Tester Death beam, Supernova, Death fork, Death storm, Pluie de Death beams, Psycho blast, Death Wave, Death ball, Sphère de prison, Death saucer et le bouton 100 %.
- Vérifier les passifs : soldats, enchaînement après ultime allié, hémorragie, réduction après élimination, survie à 1 PV, exécution, prison, auto-attaques sous 50/20 % et rayon final sous 15 %.
- Vérifier la version shiny, les effets visuels sur petit écran et le retour normal après fermeture de chaque scène/vidéo.


## Après séparation de l'asset Shenron

- Déclencher une invocation qui contient une carte LR ou supérieure et vérifier l'apparition de Shenron.
- Vérifier les sept Dragon Balls, les éclairs, le rayon et le retour du booster à l'écran.
- Vérifier aussi les invocations ordinaires sans fakeout et les autres animations de rareté.
- Confirmer qu'aucune image ne manque sur ordinateur et téléphone.


## Après séparation de frieren.js / frieren-animations.js

- Tester les animations Zoltraak, Zoltraak continu, barrage, Vollzanbel, Judrajim et Zoltraak ultime.
- Vérifier les animations de pluie, Height of the magic, forme corps à corps de Denken, ailes et champ de fleur.
- Vérifier que les wrappers de fin de tour, les stacks de Zoltraak, le champ de fleur de Scharf et la gestion du 1 PV de Frieren fonctionnent toujours.
- Vérifier les effets de statut et les fiches des personnages Frieren, Fern, Lawine, Kanne et Denken.


## Après séparation de l'audio et des bannières

- Vérifier le curseur Effets, le curseur Musique, le bouton muet et la reprise audio après interaction.
- Tester les sons de base, les impacts, les invocations et les effets audio des bannières.
- Afficher les bannières Wolbach/Megumin, versions shiny et non-shiny.
- Vérifier que les animations de bannière ne bloquent pas les sons ou le bouton Skip.


## Après séparation de raid.js / raid-ui.js

- Ouvrir l'onglet Combat puis Raid, vérifier les trois difficultés et le compte à rebours.
- Vérifier les essais restants, le verrouillage des cartes déjà utilisées et le changement de raid à l'heure prévue.
- Tester Facile, Normal et Difficile, les copies Spiegel, les passifs du boss, la victoire, la défaite et le retour au raid.
- Vérifier les tokens, les achats de skins/objets/ressources, les plafonds hebdomadaires et le reset du mercredi à midi.
- Vérifier les deux succès, l'obtention unique de la carte Spiegel et l'absence des objets réservés dans la boutique normale.


## Après séparation de dungeon-ui.js

- Ouvrir Combat → Double Donjon et vérifier l'affichage du portail, des statistiques, des règles et des trophées.
- Composer une équipe, rechercher/filtrer les personnages, choisir une version shiny et copier l'équipe Team.
- Démarrer une partie et vérifier la carte des salles, les combats, les événements, les trésors, le repos et le marchand.
- Vérifier les objets, les bénédictions, les récompenses en attente et leur validation aux paliers.
- Tester un boss, son bandeau et son introduction, puis une victoire et une défaite.
- Recharger pendant une partie et vérifier la reprise prévue ; vérifier également l'abandon et le bilan final.
- Ouvrir la boutique du donjon hors partie et vérifier qu'elle remplace toujours l'écran vide prévu à cet effet.

Les tests statiques contrôlent aussi que `dungeon-ui.js` est chargé entre `dungeon.js` et `dungeon-shop.js`, et que les responsabilités UI ne sont plus présentes dans le moteur.


## Après séparation de dungeon-combat.js

- Tester des combats du Double Donjon avec plusieurs bénédictions : dégâts, ultimes, critique, vampirisme, épines, pénétration, régénération et bouclier de dernier rempart.
- Vérifier les bénédictions de résurrection et le suivi des ennemis vaincus / cumuls de Soif de sang.
- Affronter les boss et confirmer leurs phases, boucliers, régénérations, ralentissements, invocations de sbires et attaques de zone.
- Vérifier que les mécaniques spécifiques au donjon ne s'appliquent jamais dans un combat libre ou un autre mode.
- Contrôler que les effets visuels et les journaux de combat restent cohérents.


## Après séparation de tower100-ui.js

- Ouvrir Combat → Tours → Tour du Défi et vérifier l'affichage des 100 étages et des récompenses.
- Ouvrir le volet de sélection des tours, puis les paliers de 10 étages ; vérifier les flèches et le retour automatique à l'étage en cours.
- Vérifier les états verrouillé, à combattre et rejouable, ainsi que l'affichage des boss fixes.
- Lancer un étage normal et un boss, puis vérifier les récompenses de première victoire et de rejeu.
- Vérifier l'affichage et les contrôles sur téléphone et ordinateur.


## Après séparation de leiheng-fx.js

- Déclencher Lei Heng en combat libre et vérifier l'écran d'alerte puis la sélection de l'équipe et de la réserve.
- Tester les animations de ses attaques normales, avancées, spéciales et ultime : Double Slash, Twin Slash, Double Smash, Twin Smash, Tanglecleaver, Tanglecleaver Storm, Blazing Storm et Reload.
- Vérifier les effets de lame, impacts, fissures, fumée, secousses et sons sur petit écran et ordinateur.
- Vérifier les phases du boss, les changements d'arme, la réserve qui remplace un allié K.O. et le retour au combat normal.


## Correctif du pont des événements du Double Donjon

- Lancer une nouvelle partie et atteindre une salle événementielle.
- Vérifier que le titre, la description et tous les choix de l'événement s'affichent.
- Cliquer chaque type de choix pertinent : choix direct, choix demandant une cible, option conditionnelle désactivée et portail rouge.
- Vérifier que le résultat s'affiche puis que le bouton de progression fonctionne.
- Revenir au portail, changer d'onglet, retourner dans le donjon et lancer une nouvelle partie.
- Vérifier la console : aucune erreur `EV is not defined` ni erreur de rendu de l'interface du donjon.

## Parcours de validation après la cartographie approfondie

À effectuer dans un profil de navigateur de test séparé, sans supprimer les sauvegardes du navigateur habituel. Les tests statiques ne remplacent pas ce parcours réel.

### Solo Leveling et Permanent

- Solo Leveling : tester attaques de base/avancée/ultime de plusieurs cartes, invocation, domaine, rage, soin et états persistants sur les cartes.
- Permanent : tester les pièges corde/parchemin/kunai, clones et interception, soldats de Freezer, absorption, transformation Super Zarbon, fusion Dodoria/Zarbon, Dragon Balls/vœux et attaque jointe.
- Activer puis désactiver la réduction des animations ; vérifier qu'aucun calque, particule ou effet persistant ne reste bloqué.

### Sasuke, Byakuya et Goku

- Sasuke : Katon, Chidori, Sharingan, marque maudite niveaux 1 et 2, contre, tour supplémentaire et transitions vidéo.
- Byakuya : libération, Bankai, Senkei sur plusieurs tours, changements d'attaques, actions disponibles et fin de tour. Vérifier l'absence d'erreur audio ; le marqueur `B.bykOst` est documenté comme non consommé par le contrôleur musical actuel.
- Goku : jauge, Kaioken, Super Saiyan, absorption d'ultime allié, pièges de ki, attaques multi-coups, contre vidéo et passifs automatiques.

### Freezer et Frieren

- Freezer : 2e/3e forme, forme finale, 100 %, soldats invoqués, Death Wave/Death ball, auto-attaques, survie à 1 PV, exécution et aperçus de formes.
- Frieren : Zoltraak et variantes, Judrajim, Vollzanbel, pluie, Champ de fleur de Scharf, attaque de fin de tour, Height of the magic et gestion de la file d'actions.
- Pour Frieren, contrôler particulièrement que les actions différées se jouent avant le tour suivant et que le combat ne reste pas bloqué après Height of the magic.

### Modes déjà stabilisés

- Double Donjon : atteindre un événement, choisir une option, continuer, revenir au portail et relancer une partie.
- Tour du Défi : lancer un étage normal et un boss, vérifier progression et récompenses.
- Lei Heng : déclencher le boss, choisir l'équipe/la réserve et terminer plusieurs attaques.

### Appareils et console

- Répéter les parcours principaux sur ordinateur et téléphone, en particulier les vidéos de transformation, les animations plein écran et les interfaces de sélection.
- Contrôler la console après les attaques et les changements de forme ; relever le nom du module, l'étape, le résultat attendu et le résultat observé pour toute anomalie.
## Après extraction du FX Toolkit partagé

- Solo Leveling : vérifier plusieurs animations `NV.s*`, les domaines/cercle magique, les particules et les états persistants ; confirmer que les effets CSS `.sx-*` sont présents.
- Permanent : tester les pièges, clones, interceptions, transformations, fusion et attaque jointe (consommateur indirect de `SXH`).
- Sasuke : tester les attaques de base et les effets Chidori qui utilisent `SXH`.
- Naruto : tester l'interception par clone et les effets d'aura.
- Nami et Chopper : tester au moins une animation de chaque personnage.
- Vérifier la réduction des animations, les effets plein écran et la suppression des éléments FX à la fin de chaque animation.