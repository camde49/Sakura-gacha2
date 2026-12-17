# Sakura Gacha 2 — Guide de travail IA

> **But : modifier une zone précise sans relire tout le jeu.**
> Ce fichier est le point d'entrée. Lis-le en premier, puis uniquement les ressources indiquées par la mission.

## Règle principale : lecture ciblée

Le dépôt contient déjà une documentation technique détaillée. **Ne lis jamais intégralement** `CARTOGRAPHIE.md`, `DEPENDENCIES.md`, tous les fichiers de personnages ou tout le dossier `js/` pour une tâche locale.

Procédure obligatoire :

1. Identifier le personnage, le mode ou le système exact demandé.
2. Lire `js/loader-manifest.js` uniquement pour trouver son chemin et son ordre de chargement (si le fichier ou l'ordre est pertinent).
3. Ouvrir seulement le fichier de logique ciblé et, si nécessaire, son fichier `-fx.js` / animation.
4. Dans `CARTOGRAPHIE.md`, rechercher uniquement le titre ou le nom exact de cette zone. Lire seulement la section correspondante et ses éventuelles dépendances directes.
5. Dans `DEPENDENCIES.md`, rechercher uniquement le nom du fichier ou les fonctions globales qu'il enveloppe, seulement si la modification touche ces fonctions ou l'ordre de chargement.
6. Lire un module partagé supplémentaire uniquement si le code ciblé l'appelle réellement ou si la mission modifie son contrat.

Si une information manque, élargir la recherche d'un seul niveau à la fois. Ne jamais lancer une lecture globale « par sécurité ».

## Carte rapide du dépôt

| Besoin | Zone à consulter en premier |
|---|---|
| Ajouter/modifier un personnage | `js/characters/<nom>.js` |
| Animation d'un personnage | `js/characters/<nom>-fx.js` ou fichier d'animation associé |
| Kit permanent / carte permanente | `js/items/permanent-kits.js` et section du personnage concerné |
| Données de carte / booster permanent | `js/items/permanent-ur.js` ou fichier de données indiqué par le manifeste |
| Mécaniques communes de combat | `js/core/combat-engine.js`, puis dépendance précise |
| Effets visuels communs | `js/ui/battle-effects.js`, `js/ui/combat-action-effects.js`, `js/ui/fx-toolkit.js` |
| Gacha / invocations | `js/core/gacha-engine.js`, puis `js/summons/` pour la séquence visuelle |
| Mode de jeu | fichier correspondant dans `js/modes/` |
| Interface / filtres / collection | fichier correspondant dans `js/ui/` |
| Ordre et chargement des scripts | `js/loader-manifest.js` |
| Tests | `package.json`, puis script de test ciblé |

Cette table est un index de départ, pas une autorisation à lire tous les fichiers de la ligne. Vérifie le chemin exact dans le manifeste ou la cartographie.

## Ajouter ou modifier un personnage

Pour une mission limitée à un personnage :

- Lire le fichier de logique de ce personnage.
- Lire son fichier FX uniquement si des animations sont demandées ou si la logique appelle ses fonctions.
- Lire sa section précise dans `CARTOGRAPHIE.md` pour connaître ses prérequis, globals, wrappers et exports.
- Vérifier dans `js/loader-manifest.js` la présence et la position des fichiers concernés.
- Ne pas ouvrir les autres personnages pour comparer leur implémentation, sauf demande explicite ou dépendance identifiée.
- Ne pas analyser les 105+ scripts du projet pour ajouter une seule carte.
- Ne pas déplacer ni réordonner les scripts pour une simple modification de kit.

Pour un nouveau personnage, réutiliser les conventions d'un seul personnage proche uniquement après avoir identifié une ressemblance technique pertinente. Ne pas copier un système complet au hasard.

## Modifications sensibles

L'ordre de chargement est contractuel : plusieurs scripts enveloppent des fonctions globales comme `hit`, `doAct`, `ko`, `render`, `kzTick` et `mkU`.

Avant de modifier une de ces fonctions, ou le manifeste :

- rechercher uniquement les wrappers de cette fonction dans `DEPENDENCIES.md` ;
- préserver la chaîne existante et appeler correctement la fonction précédente ;
- vérifier les dépendances directes du module touché ;
- ne jamais trier ou déplacer le manifeste « pour faire propre ».

Ne jamais modifier les formules, dégâts, statistiques, probabilités, durées, conditions, récompenses, sauvegardes ou mécaniques non demandés.

## Exécution efficace

- Commencer à coder dès que les fichiers strictement nécessaires sont compris.
- Faire un diff petit et local ; ne pas réécrire un fichier entier pour quelques lignes.
- Ne pas produire un long plan avant l'action.
- Ne pas lancer un audit global ni des tests navigateur complets pour une modification qui ne les concerne pas.
- Exécuter le test le plus ciblé disponible, puis `npm test` si le temps et le périmètre le permettent.
- Si une limite approche : sauvegarder les fichiers déjà terminés, puis fournir un état de reprise précis (fichiers modifiés, reste à faire, tests effectués). Ne pas recommencer l'analyse au prochain message.

## Sécurité Git

- Respecter strictement la branche indiquée par l'utilisateur.
- Pour le travail de développement courant, utiliser la branche de test indiquée par l'utilisateur ; ne jamais basculer sur `main` de sa propre initiative.
- Ne jamais fusionner vers `main`, supprimer un fichier ou écraser une version plus récente sans autorisation.
- Avant de remplacer un fichier, vérifier sa version actuelle et son diff.
- Après modification, résumer brièvement les fichiers touchés et les tests réellement exécutés.

## Documentation existante

- `ARCHITECTURE.md` : vue d'ensemble et historique des extractions.
- `CARTOGRAPHIE.md` : inventaire détaillé ; consulter par recherche ciblée, jamais en entier.
- `DEPENDENCIES.md` : wrappers et dépendances d'exécution ; consulter par recherche ciblée.
- `TESTING.md` : procédures et périmètre des tests.

**Rappel : une tâche sur un personnage n'est pas une tâche sur tout le jeu.**
