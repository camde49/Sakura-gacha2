# Sakura Gacha 2

Jeu de gacha / combat par tours, 100 % navigateur (aucune compilation : on ouvre `index.html`).

## Organisation du dépôt

```
index.html            Page unique : charge les CSS, version.js puis accounts.js
css/                  Toutes les feuilles de style (style.css = base, une feuille par grande fonctionnalité)
assets/               Images, icônes, audio, musiques, vidéos (+ fichiers audio encodés en .js)
js/
  core/               Moteur et règles : game.js (combat, gacha), balance.js (équilibrage, passe après game.js),
                      descriptions.js (textes des capacités), rules.js, levels.js, stars.js, ultcharge.js, version.js
  accounts/           Comptes et profil : accounts.js (connexion + CHARGEUR PRINCIPAL), accounts-ui.js, profile.js
  characters/         Kits et effets visuels des personnages : frieren*, solo*, serie-fx, aqua-fx
  summons/            Écrans d'invocation spéciaux (Frieren, Beru, Megumin, Sung Jin Woo)
  modes/              Modes de jeu : dungeon*, raid, tower100, freecombat, leiheng (boss), daily, quests
  items/              Objets et boosters : booster-permanent, boosterbase, items2, itemicons, shiny-rewards
  ui/                 Interface : combat-ui, combatmenu, cardmenu, filters, presets, skins, icons, music, sfx-combat (sons de combat synthétisés), transform-view (bouton Transformation : passifs de la forme transformée), background (fond animé : lueurs, étoiles, pétales ; css/background.css); écran de chargement dans index.html (SGLoad)
```

## Ajouter ou déplacer un fichier JavaScript

L'**ordre de chargement compte** (certains fichiers redéfinissent des fonctions de `game.js`, par exemple `balance.js`).

- Fichier principal : l'ajouter dans la liste `FILES` de `js/accounts/accounts.js`, à la bonne place.
- Fichier de profil / invocations : liste dans `js/accounts/accounts-ui.js`.
- Icônes d'objets, boosters, quêtes : liste `F` dans `js/ui/skins.js` (la version `V` sert à vider le cache).
- Chemins relatifs à `index.html` (donc `assets/...` et `js/...`), sauf dans les CSS où il faut `../assets/...`.

## Où corriger quoi ?

| Sujet | Fichier |
| --- | --- |
| Calcul des dégâts, `hit`, `doAct`, `ko` | `js/core/game.js` |
| Valeurs d'équilibrage, passifs modifiés (Darkness, Megumin…) | `js/core/balance.js` |
| Textes des capacités | `js/core/descriptions.js` |
| Charge d'ultime des attaques de soutien | `js/core/ultcharge.js` |
| Frieren et ses effets | `js/characters/frieren.js`, `frieren-fx.js` |
| Sung Jin Woo, Cha Hae-In, ombres | `js/characters/solo.js`, `solo-fx.js` |
| Booster Permanent (Dende, Nail, Cui, Dodoria, Zarbon, Bulma, Sakura PTS, Ino, Tenten…) | `js/items/permanent-kits.js` (kits, passifs, mécaniques), `permanent-fx.js` (animations) |
