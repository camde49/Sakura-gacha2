/* Cartes sans skin là où le skin n'a pas à apparaître. Chargé après game.js.
   Cartes affichées en version de base (jamais avec le skin équipé) dans :
   - « 📖 Contenu du booster »
   - le Shop (cartes en vente)
   - l'onglet Gacha (liste des cartes + cartes obtenues à l'ouverture d'un booster)
   Les skins équipés restent visibles dans la Collection, la Team, la fiche d'une carte et les combats.
   Rien n'est modifié dans la sauvegarde : on change seulement l'affichage. */
(function(){
"use strict";
if(typeof kard!="function"||typeof acl!="function"||typeof ART=="undefined")return;
let off=0;
const aclO=acl,kardO=kard;
const BADGE='<var class="skfx"></var><var class="skfs"></var><var class="skfb">🎨</var>';
acl=function(n,sh){
 if(!off)return aclO(n,sh);
 const a=ART[n];return a?(sh&&a.s?a.s:a.n):"";        // illustration de base
};
kard=function(){const h=kardO.apply(this,arguments);return off?h.split(BADGE).join(""):h};  // sans le badge 🎨
const noSkin=fn=>function(){const p=off;off=1;try{return fn.apply(this,arguments)}finally{off=p}};
if(typeof bc=="function")bc=noSkin(bc);
if(typeof shopHTML=="function")shopHTML=noSkin(shopHTML);
if(typeof render=="function"){const r=render,rn=noSkin(r);render=function(){return(TAB=="gacha"?rn:r).apply(this,arguments)}}
})();
