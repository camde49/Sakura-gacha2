/* Nouveaux skins (boutique Skins) — chargé après game.js.
   Les images sont dans assets/images/ (skUbe, skFer, skSen, skFri = fixes ; skFe2, skWir, skLaw = animées).
   Booster Permanent : skDen, skNai, skCui, skBu1-6, skCz, skSk, skBg1-4, skNa1-2 = fixes ; skBuA, skSkA = animées.
   Solo Leveling : skSjw, skCha, skChoi, skBer = fixes ; skSjwA, skChoiA, skChaA = animées. */
SKINS.push(
{id:"ubel-lumiere",name:"Anneaux de Lumière",c:"Ubel",n:"skUbe",p:2000},
{id:"fern-cercle",name:"Cercle Magique",c:"Fern",n:"skFer",p:2000},
{id:"sense-cape",name:"Cape Azur",c:"Sense",n:"skSen",p:2000},
{id:"frieren-nuit",name:"Voyageuse de la Nuit",c:"Frieren",n:"skFri",p:2000},
{id:"fern-lune",name:"Clair de Lune",c:"Fern",n:"skFe2",p:10000,a:1},
{id:"wirbel-sourire",name:"Sourire Complice",c:"Wirbel",n:"skWir",p:10000,a:1},
{id:"lawine-glace",name:"Éclats de Glace",c:"Lawine",n:"skLaw",p:10000,a:1},
/* Solo Leveling */
{id:"sjw-chasseur",name:"Chasseur Solitaire",c:"Sung Jin Woo",n:"skSjw",p:2000},
{id:"cha-etoiles",name:"Lumière des Étoiles",c:"Cha Hae-In",n:"skCha",p:2000},
{id:"choi-flammes",name:"Mage des Flammes",c:"Choi Jong-in",n:"skChoi",p:2000},
{id:"beru-roi",name:"Roi des Fourmis",c:"Beru",n:"skBer",p:2000},
{id:"sjw-ombres",name:"Monarque des Ombres",c:"Sung Jin Woo",n:"skSjwA",p:10000,a:1},
{id:"choi-dragon",name:"Dragon Ardent",c:"Choi Jong-in",n:"skChoiA",p:10000,a:1},
{id:"cha-brise",name:"Brise de Printemps",c:"Cha Hae-In",n:"skChaA",p:10000,a:1},
/* Dragon Ball / Naruto / One Piece (Booster Permanent) : fixes puis animés */
{id:"dende-namek",name:"Jeune Gardien",c:"Dende",n:"skDen",p:2000},
{id:"nail-fusion",name:"Garde du Namek",c:"Nail",n:"skNai",p:2000},
{id:"cui-fureur",name:"Sbire Sadique",c:"Cui",n:"skCui",p:2000},
{id:"bulma-paix",name:"Mécano Souriante",c:"Bulma",n:"skBu1",p:2000},
{id:"bulma-moto",name:"Aventurière du Radar",c:"Bulma",n:"skBu2",p:2000},
{id:"bulma-rocher",name:"Rêverie Violette",c:"Bulma",n:"skBu3",p:2000},
{id:"bulma-lapin",name:"Bunny Girl",c:"Bulma",n:"skBu4",p:2000},
{id:"bulma-colere",name:"Ingénieure en Colère",c:"Bulma",n:"skBu5",p:2000},
{id:"bulma-foulard",name:"Foulard Rouge",c:"Bulma",n:"skBu6",p:2000},
{id:"chaozu-energie",name:"Boule d’Énergie",c:"Chaozu",n:"skCz",p:2000},
{id:"bulma-aventure",name:"Cap sur l’Aventure",c:"Bulma",n:"skBuA",p:10000,a:1},
{id:"sakura-pts-foret",name:"Kunoichi de la Forêt",c:"Haruno Sakura (PTS)",n:"skSk",p:2000},
{id:"sakura-pts-chat",name:"Oreilles de Chat",c:"Haruno Sakura (PTS)",n:"skSkA",p:10000,a:1},
{id:"baggy-tonneau",name:"Tonneau de Bière",c:"Baggy le clown",n:"skBg1",p:2000},
{id:"baggy-flammes",name:"Capitaine Pyrotechnique",c:"Baggy le clown",n:"skBg2",p:2000},
{id:"baggy-prison",name:"Évadé d’Impel Down",c:"Baggy le clown",n:"skBg3",p:2000},
{id:"baggy-tresor",name:"Roi du Trésor",c:"Baggy le clown",n:"skBg4",p:2000},
{id:"nami-carte",name:"Navigatrice",c:"Nami (PTS)",n:"skNa1",p:2000},
{id:"nami-escalier",name:"Petite Pause",c:"Nami (PTS)",n:"skNa2",p:2000},
/* Skins de succès : nb:1 = jamais vendus au shop, uniquement gagnés en récompense */
{id:"megumin-punk",name:"Explosion Punk",c:"Megumin",n:"skMe2",p:0,nb:1},
{id:"frieren-rose",name:"Rose Noire",c:"Frieren",n:"skFr2",p:0,nb:1},
{id:"sjw-monarque",name:"Ombre Souveraine",c:"Sung Jin Woo",n:"skSjwR",p:0,nb:1},
{id:"cha-lumiere",name:"Lumière de la Chasseuse",c:"Cha Hae-In",n:"skChaR",p:0,nb:1}
);

/* Correctifs chargés à la suite, dans l'ordre, après game.js :
   - itemicons.js  : icônes des objets dessinées en SVG (plus d'emoji)
   - boosterbase.js : cartes sans le skin équipé (contenu du booster, shop, onglet Gacha)
   - quests.js     : quêtes quotidiennes, hebdomadaires et succès (onglet « 📜 Quêtes »)
   - shiny-rewards.js : succès shiny (icônes, bannière, skins) ajoutés aux succès de quests.js
   Le « ?v=… » force le navigateur à recharger ces fichiers quand on les met à jour (change le numéro à chaque modif). */
(function(){const V=13,F=["js/items/itemicons.js","js/items/boosterbase.js","js/modes/quests.js","js/items/shiny-rewards.js"];(function n(i){if(i>=F.length)return;const s=document.createElement("script");s.src=F[i]+"?v="+V;s.onload=s.onerror=()=>n(i+1);document.body.appendChild(s)})(0)})();
