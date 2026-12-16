# Plan de test avant fusion

Ce document décrit les vérifications à effectuer avant de fusionner une branche de développement dans `main`.

## Tests automatiques

### 1. Contrôles statiques

Lancer :

```bash
npm test
```

Cela vérifie :
- que les fichiers du manifeste existent et ne sont pas déclarés deux fois dans une même liste ;
- que le manifeste est chargé avant le chargeur de comptes ;
- que les scripts complémentaires et les ressources utilisent les bonnes listes ;
- que les modules extraits restent aux positions attendues ;
- que tous les fichiers JavaScript passent `node --check`.

### 2. Test navigateur de démarrage et de session

Installer Playwright et Chromium une première fois :

```bash
npm install --no-save playwright
npx playwright install chromium
```

Puis lancer :

```bash
npm run test:browser
```

Le test ouvre le vrai `index.html` dans Chromium avec un stockage de navigateur neuf, crée un compte jetable, attend le chargement de tous les scripts `game` et `postLogin`, vérifie que l'interface du jeu apparaît, recharge la page et vérifie que la reconnexion automatique fonctionne, teste la déconnexion, la connexion manuelle à un compte existant et le refus d'un pseudo déjà utilisé.

Il échoue si un script local ne se charge pas ou si une erreur JavaScript non interceptée survient pendant le parcours.

Le test utilise un profil Chromium temporaire : il ne touche pas aux comptes ni aux sauvegardes de ton navigateur habituel. Le compte créé est jetable et reste confiné au profil temporaire.

GitHub Actions exécute automatiquement les contrôles statiques et le test navigateur sur les pushes de la branche de test et lors des pull requests vers `main`. L'installation CI utilise le Chromium headless shell pour limiter le téléchargement du navigateur.

**Limite importante :** ce test est un smoke test de démarrage. Il ne simule pas encore les clics et les combats dans chaque mode. Une page qui démarre correctement peut encore contenir un bug dans une attaque, un donjon ou une récompense.

## Données et comptes

Les comptes et sauvegardes actuels sont stockés dans le `localStorage` du navigateur, sans serveur de comptes. La clé historique `sakura-gacha` est redirigée vers la sauvegarde du compte connecté par le shim de `js/accounts/accounts.js`.

Conséquences :
- un navigateur de test séparé (ou un profil de navigateur distinct) dispose de son propre stockage local ;
- ne supprime pas les données du navigateur habituel pour tester ;
- ne teste pas avec ton profil habituel si tu veux éviter tout risque sur tes sauvegardes ;
- le code de sauvegarde reste le moyen de transfert prévu par le jeu.

## Parcours manuel de non-régression

Effectuer les étapes dans un profil de navigateur séparé, avec un compte de test :

1. Ouvrir la page et vérifier que l'écran de chargement disparaît.
2. Créer un compte de test, se déconnecter, puis se reconnecter.
3. Vérifier que le compte et sa progression restent présents après actualisation, puis se déconnecter et se reconnecter manuellement.
4. Ouvrir l'écran principal, le profil, les menus et les paramètres.
5. Effectuer une invocation et vérifier les résultats, les animations et les ressources.
6. Lancer un combat : attaque normale, attaque avancée, ultime, passifs, dégâts, victoire et défaite.
7. Vérifier les modes : Tours intégrées, Tour de 100 étages, donjon, raid et combat libre.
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
