/* =====================================================================
   CORRECTIF — unité contrôlée (Ino Yamanaka : « Possession »)
   Chargé EN DERNIER dans la liste FILES de js/accounts/accounts.js (après permanent-kits.js).
   Problème : l'unité contrôlée attaque un de SES alliés, mais une attaque à plusieurs cibles
   (aoe, adjacentes, rebond…) allait chercher les cibles suivantes chez ses ennemis, donc chez Ino et son équipe.
   Correctif : quand une attaque offensive vise un allié de celui qui attaque (= unité contrôlée),
   elle est limitée à cette seule cible, et la provocation (Darkness…) ne la détourne plus vers l'équipe d'Ino.
   Ce fichier ne modifie aucun autre fichier : il entoure doAct (même principe que les autres kits).
   ===================================================================== */
(function(){
"use strict";
if(typeof doAct!="function")return;
const _doAct=doAct;
doAct=function(u,k,t){
 const mv=u&&u.mv&&u.mv[k];
 if(mv&&t&&t!==u&&t.side===u.side&&!mv.sup&&!mv.self&&!mv.all&&mv.pw>0){
  const orig=u.mv[k],_taunt=typeof tauntOf=="function"?tauntOf:null;
  const one={...mv,aoe:0,adj:0,kn:0};                                   /* une seule cible : l'allié choisi */
  if(one.two&&one.two.tg=="all")one.two={...one.two,tg:"same"};         /* 2e coup « sur tous les ennemis » : seulement la même cible */
  u.mv[k]=one;
  if(_taunt)tauntOf=function(x){return x===u?null:_taunt.apply(this,arguments)};   /* pas de provocation : l'unité contrôlée frappe son allié */
  try{return _doAct.apply(this,arguments)}
  finally{u.mv[k]=orig;if(_taunt)tauntOf=_taunt}}
 return _doAct.apply(this,arguments)};
})();
