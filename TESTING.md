# Plan de test avant fusion

Ce document décrit les vérifications à effectuer avant de fusionner une branche de développement dans `main`.

## Tests automatiques

### Contrôles statiques

Lancer :

```bash
npm test
```

Cela vérifie les chemins et doublons du manifeste, l'ordre de chargement des modules et la syntaxe de tous les fichiers JavaScript.

### Tests navigateur (désactivés automatiquement)

Les tests navigateur sont désactivés dans GitHub Actions pour éviter les échecs et le bruit actuel dans les vérifications. Ils restent disponibles manuellement si on souhaite les relancer après correction :

Installer Playwright et Chromium une première fois :

```bash
npm install --no-save playwright
npx playwright install chromium
```

Puis lancer :

```bash
npm run test:browser
```

Le test ouvre le vrai `index.html` dans Chromium avec un stockage neuf et un compte jetable. Il vérifie :
- le chargement de tous les scripts `game`, `postLogin` et `skinAssets` ;
- la création du compte de test ;
- le calcul de dégâts de base : les PV de la cible doivent diminuer ;
- la construction du combat du premier étage de la Tour du Défi ;
- la copie de l'équipe dans le Double Donjon ;
- l'ouverture d'un événement, le clic sur une option et le passage à la salle suivante ;
- l'absence d'erreurs JavaScript non interceptées et d'échecs de chargement des scripts/ressources audio locaux.

Le test utilise un contexte Chromium temporaire. Il ne touche pas aux comptes ni aux sauvegardes du navigateur habituel de l'utilisateur. La progression et le compte créés sont jetables et confinés à ce contexte.

GitHub Actions exécute uniquement les contrôles statiques (`npm test`) sur les branches configurées et les pull requests vers `main`. Le test navigateur ne se lance plus automatiquement.

**Limites :** ce parcours couvre les flux testés ci-dessus, pas toutes les attaques de chaque personnage, les transformations, les raids, les récompenses de tous les modes ni l'import/export des sauvegardes. Ces scénarios doivent être ajoutés progressivement et les changements fonctionnels importants doivent encore être testés manuellement.

## Parcours manuel complémentaire

Effectuer les étapes dans un profil de navigateur séparé, avec un compte de test :

1. Ouvrir la page et vérifier que l'écran de chargement disparaît.
2. Créer un compte de test, se déconnecter, puis se reconnecter.
3. Vérifier que le compte et sa progression restent présents après actualisation.
4. Ouvrir le profil, les menus et les paramètres.
5. Effectuer une invocation et vérifier les résultats, les animations et les ressources.
6. Lancer un combat : attaque normale, attaque avancée, ultime, passifs, dégâts, victoire et défaite.
7. Vérifier les modes : tours, Tour du Défi, Double Donjon, raid et combat libre.
8. Vérifier plusieurs personnages et leurs transformations/effets propres.
9. Vérifier objets, équipements, récompenses et quêtes.
10. Exporter puis réimporter un code de sauvegarde sur le compte de test.

Noter toute différence par rapport à la version de référence avec le navigateur, l'étape, le résultat attendu et le résultat observé.

## Règle de fusion

Ne fusionner que lorsque :
- `npm test` réussit sur le dernier commit ;
- `npm run test:browser` réussit ;
- le parcours manuel des fonctionnalités touchées est validé ;
- les éventuelles erreurs de console et régressions sont corrigées.

La branche `main` reste inchangée pendant cette phase. La fusion est une décision séparée et nécessite une validation explicite.
