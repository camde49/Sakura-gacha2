/* =====================================================================
   CORRECTIFS DE COMBAT (chargé APRÈS solo.js et leiheng.js : voir la liste dans accounts-ui.js)
   1. Combat contre Lei Heng : suppression des nuages de fumée sombre qui assombrissaient les cartes visées
      (effet visuel seulement : les attaques, les dégâts et les autres animations ne changent pas).
   2. Baek Yoonho : une fois transformé (Transformation du tigre blanc), il ne peut plus utiliser son ultime.
      Son ultime est retiré de ses actions, et sa jauge reste à zéro pour que « ULTIME » ne s'affiche plus sur sa carte.
   ===================================================================== */
(function(){
"use strict";

/* ---------- 1. Lei Heng : plus de fumée sombre sur les cartes ---------- */
try{
 const isSmoke=n=>n.nodeType==1&&n.classList&&n.classList.contains("nfx")&&/\b21,\s*11,\s*11\b/.test((n.style&&(n.style.backgroundImage||n.style.background))||"");
 new MutationObserver(list=>{for(const m of list)for(const n of m.addedNodes)if(isSmoke(n))n.remove()}).observe(document.body,{childList:true});
}catch(e){console.error("[patches] fumée Lei Heng",e)}

/* ---------- 2. Baek Yoonho : plus d'ultime après la transformation ---------- */
const baekDone=u=>!!(u&&u.trf&&typeof has=="function"&&has(u,"sby"));
if(typeof av=="function"){
 const _av=av;
 av=function(u){const a=_av.apply(this,arguments);if(baekDone(u)){const i=a.indexOf(2);if(i>=0)a.splice(i,1)}return a};
}
if(typeof hit=="function"){
 const _hit=hit;
 hit=function(a,d){const n=_hit.apply(this,arguments);try{if(baekDone(a))a.ch=0;if(baekDone(d))d.ch=0}catch(e){}return n};
}
if(typeof kzTick=="function"){
 const _kzTick=kzTick;
 kzTick=function(){const r=_kzTick.apply(this,arguments);try{if(B)[...B.P,...B.E].forEach(u=>{if(baekDone(u))u.ch=0})}catch(e){}return r};
}

/* ---------- 3. Invocation x10 : un clic en dehors des cartes ferme l'affichage ---------- */
/* Actif seulement une fois les 10 cartes affichées (classe « rv ») : l'animation et la « meilleure carte » ne sont pas coupées. */
document.addEventListener("click",e=>{
 const t=e.target;
 if(!t.closest||!t.closest("#ov.ov10.rv")||t.closest(".k,.spot,button"))return;
 sfx("click");render();
});
})();
