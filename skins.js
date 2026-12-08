/* Nouveaux skins (boutique Skins) — chargé après game.js.
   Les images sont dans assets/images/ (skUbe, skFer, skSen, skFri = fixes ; skFe2, skWir, skLaw = animées). */
SKINS.push(
{id:"ubel-lumiere",name:"Anneaux de Lumière",c:"Ubel",n:"skUbe",p:2000},
{id:"fern-cercle",name:"Cercle Magique",c:"Fern",n:"skFer",p:2000},
{id:"sense-cape",name:"Cape Azur",c:"Sense",n:"skSen",p:2000},
{id:"frieren-nuit",name:"Voyageuse de la Nuit",c:"Frieren",n:"skFri",p:2000},
{id:"fern-lune",name:"Clair de Lune",c:"Fern",n:"skFe2",p:10000,a:1},
{id:"wirbel-sourire",name:"Sourire Complice",c:"Wirbel",n:"skWir",p:10000,a:1},
{id:"lawine-glace",name:"Éclats de Glace",c:"Lawine",n:"skLaw",p:10000,a:1}
);

/* Correctifs chargés à la suite, dans l'ordre, après game.js :
   - itemicons.js  : icônes des objets dessinées en SVG (plus d'emoji)
   - boosterbase.js : le contenu d'un booster montre les cartes sans le skin équipé */
(function(){const F=["itemicons.js","boosterbase.js"];(function n(i){if(i>=F.length)return;const s=document.createElement("script");s.src=F[i];s.onload=s.onerror=()=>n(i+1);document.body.appendChild(s)})(0)})();
