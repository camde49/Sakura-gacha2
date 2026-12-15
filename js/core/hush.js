/* =====================================================================
   COUPURE DU SON PENDANT LES TRANSFORMATIONS
   window.SGHUSH(fn) : coupe la musique et les sons du jeu (éléments audio) pendant toute la durée de fn (l'animation),
   puis relance la musique. Le son des vidéos de transformation et les bruitages de l'animation ne sont pas coupés.
   À charger juste après js/core/game.js (voir FILES dans js/accounts/accounts.js).
   ===================================================================== */
(function(){
"use strict";
const P=window.HTMLMediaElement&&HTMLMediaElement.prototype;
let n=0;const all=new Set(),held=new Set();
if(P){const _play=P.play,_pause=P.pause;
 P.play=function(){if(this.tagName=="AUDIO"){all.add(this);
   if(n>0){if(this.loop)held.add(this);return Promise.resolve()}          /* demandé pendant l'animation : la musique attendra la fin */
   if(all.size>40)all.forEach(a=>{if(a!==this&&a.ended)all.delete(a)})}
  return _play.apply(this,arguments)};
 P.pause=function(){held.delete(this);return _pause.apply(this,arguments)};   /* arrêtée par le jeu : on ne la relance pas */
 window.SGHUSH=async fn=>{
  if(!n++)all.forEach(a=>{if(!a.paused&&!a.ended){_pause.call(a);if(a.loop)held.add(a)}});
  try{return await fn()}
  finally{if(!--n){held.forEach(a=>{const p=_play.call(a);if(p&&p.catch)p.catch(()=>{})});held.clear()}}}}
else window.SGHUSH=async fn=>fn();
/* Tour d'un ennemi / combat automatique : l'animation de transformation (entrées marquées trf:1 dans la file B.fr) se joue en entier
   AVANT l'animation de son attaque (et avant l'intro de l'ultime) : l'ennemi attend la fin de la transformation pour attaquer. */
const drain=async()=>{const b=typeof B!="undefined"?B:null;if(!b||!b.fr||!b.fr.some(e=>e&&e.trf))return true;
 const t=b.fr.filter(e=>e&&e.trf);b.fr=b.fr.filter(e=>!(e&&e.trf));
 for(const e of t){try{await e.fn()}catch(x){console.error("[hush] transformation",x)}if(B!==b)return false}return true};
if(typeof castAnim=="function"){const _ca=castAnim;castAnim=async function(){if(!(await drain()))return null;return _ca.apply(this,arguments)}}
if(typeof ultIntro=="function"){const _ui=ultIntro;ultIntro=async function(){if(!(await drain()))return;return _ui.apply(this,arguments)}}
})();
