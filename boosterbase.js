/* Contenu du booster (bouton « 📖 Contenu du booster ») : toujours la version de base des cartes,
   jamais le skin équipé. Chargé après game.js. Les skins équipés restent visibles partout ailleurs
   (collection, team, combat…) : seul cet écran est concerné. */
(function(){
"use strict";
if(typeof bc!="function"||typeof S=="undefined")return;
const orig=bc;
bc=function(){
 const eq=S.eq;
 S.eq={};              // aucun skin équipé le temps de dessiner l'écran
 try{return orig.apply(this,arguments)}
 finally{S.eq=eq}      // on remet les skins équipés, rien n'est sauvegardé entre-temps
};
})();
