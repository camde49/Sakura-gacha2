/* Buffs légers des cartes du booster « Permanent » qui n'ont pas encore de fiche de combat (stats générées d'après la rareté).
   En coefficients : bonus shiny, niveaux, étoiles et objets restent appliqués. Le jour où une de ces cartes reçoit son kit, retire son nom d'ici. */
(function(){
"use strict";
if(typeof mkU0!="function")return;
const UR=["Goku (Namek Saga)","Vegeta (Namek Saga)","Zoro (Enies Lobby)","Sanji (Enies Lobby)","Ichigo (Soul Society)","Zaraki Kenpachi"],
 SSR=["Goku et Piccolo","Vegeta (Saiyan Saga)","Renji Abarai","Tosen Kaname","Komamura","Mayuri","Yoruichi","Kakashi","Gaara (PTS)"];
const BUFF={UR:{mh:1.1,atk:1.1,spa:1.1,def:1.15,sdf:1.15},SSR:{mh:1.15,atk:1.1,spa:1.1,def:1.3,sdf:1.3}};
const _mk=mkU0;
mkU0=function(c){const u=_mk.apply(this,arguments);
 const b=u&&(UR.includes(u.n)?BUFF.UR:SSR.includes(u.n)?BUFF.SSR:null);
 if(b){for(const k in b)u[k]=Math.round(u[k]*b[k]);u.hp=u.mh;u.need=Math.round(u.mh*.8)}
 return u};
})();
