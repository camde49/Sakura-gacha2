/* Nouveaux skins (boutique Skins) — chargé après game.js.
   Les images sont dans assets/images/ (skUbe, skFer, skSen, skFri = fixes ; skFe2, skWir, skLaw = animées). */
SKINS.push(
{id:"ubel-lumiere",name:"Anneaux de Lumière",c:"Ubel",n:"skUbe",p:2000},
{id:"fern-cercle",name:"Cercle Magique",c:"Fern",n:"skFer",p:2000},
{id:"sense-cape",name:"Cape Azur",c:"Sense",n:"skSen",p:2000},
{id:"frieren-nuit",name:"Voyageuse de la Nuit",c:"Frieren",n:"skFri",p:2000},
{id:"fern-lune",name:"Clair de Lune",c:"Fern",n:"skFe2",p:10000,a:1},
{id:"wirbel-sourire",name:"Sourire Complice",c:"Wirbel",n:"skWir",p:10000,a:1},
{id:"lawine-glace",name:"Éclats de Glace",c:"Lawine",n:"skLaw",p:10000,a:1},
/* Skins de succès : nb:1 = jamais vendus au shop, uniquement gagnés en récompense */
{id:"megumin-punk",name:"Explosion Punk",c:"Megumin",n:"skMe2",p:0,nb:1},
{id:"frieren-rose",name:"Rose Noire",c:"Frieren",n:"skFr2",p:0,nb:1}
);

/* Correctifs chargés à la suite, dans l'ordre, après game.js :
   - itemicons.js  : icônes des objets dessinées en SVG (plus d'emoji)
   - boosterbase.js : cartes sans le skin équipé (contenu du booster, shop, onglet Gacha)
   - quests.js     : quêtes quotidiennes, hebdomadaires et succès (onglet « 📜 Quêtes »)
   Le « ?v=… » force le navigateur à recharger ces fichiers quand on les met à jour (change le numéro à chaque modif). */
(function(){const V=10,F=["itemicons.js","boosterbase.js","quests.js"];(function n(i){if(i>=F.length)return;const s=document.createElement("script");s.src=F[i]+"?v="+V;s.onload=s.onerror=()=>n(i+1);document.body.appendChild(s)})(0)})();
