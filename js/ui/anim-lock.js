/* =====================================================================
   VERROU PENDANT LES ANIMATIONS DE COMBAT (attaques, transformations, événements)
   Tant qu'on est verrouillé : pas de défilement de l'écran, impossible d'ouvrir le détail d'un personnage,
   et un détail déjà ouvert se ferme.
   Verrouillé = combat en cours et le jeu n'attend pas ton action (ou une animation est en train de jouer).
   Les menus de combat à choisir (vœux, ombres…) restent utilisables et défilables.
   Chargé EN DERNIER (voir FILES dans js/accounts/accounts.js).
   ===================================================================== */
(function(){
"use strict";
let anim=0;
function locked(){try{
 if(anim>0)return true;
 return TAB=="bt"&&!!B&&!!B.rvd&&!B.over&&(!B.res||!!B.busy)}catch(e){return false}}
window.SGLOCKED=locked;
const close=()=>{if(locked()&&document.getElementById("dt"))dc()};

/* les animations comptent aussi (dernier coup du combat : B.over est parfois déjà vrai) */
/* le verrou saute de lui-même après 60 s : une animation qui ne se termine jamais ne doit pas bloquer tous les clics */
const during=async f=>{anim++;let done=0;const free=()=>{if(!done){done=1;anim--}},t=setTimeout(free,60000);
 try{close();return await f()}finally{clearTimeout(t);free()}};
if(typeof castAnim=="function"){const _ca=castAnim;
 castAnim=function(){const a=arguments;return B&&B.la?during(()=>_ca.apply(this,a)):_ca.apply(this,a)}}
if(window.SGHUSH){const _h=window.SGHUSH;window.SGHUSH=f=>during(()=>_h(f))}

/* détails (fiche, attaques, passifs, transformation) : tous passent par dbx() */
if(typeof dbx=="function"){const _dbx=dbx;dbx=function(){if(locked())return;return _dbx.apply(this,arguments)}}
if(typeof render=="function"){const _r=render;render=function(){const r=_r.apply(this,arguments);try{close()}catch(e){console.error(e)}return r}}
setInterval(close,100);

/* défilement bloqué, sauf dans un menu affiché par-dessus le combat (position fixed) qui a sa propre liste */
function menuScroll(t){let sc=false;
 for(let e=t&&t.nodeType==1?t:t&&t.parentElement;e&&e!==document.body&&e!==document.documentElement;e=e.parentElement){
  const s=getComputedStyle(e);
  if(/(auto|scroll)/.test(s.overflowY)&&e.scrollHeight>e.clientHeight)sc=true;
  if(s.position=="fixed")return sc}
 return false}
const block=ev=>{if(locked()&&ev.cancelable&&!menuScroll(ev.target))ev.preventDefault()};
addEventListener("wheel",block,{passive:false,capture:true});
addEventListener("touchmove",block,{passive:false,capture:true});

/* Pendant une animation, empêcher les clics/taps de traverser l'animation et
   d'activer une carte, une attaque ou une fiche située derrière. Les vrais
   contrôles de lecture (ex. bouton Passer du duo) restent utilisables. */
function animationControl(t){
 return !!(t&&t.closest&&t.closest(
  "#duov, #ultv, #ult-video, .ult-video, .video-overlay, .animation-overlay, [data-animation-control], video, .shg-m"
 ))}
const stopDuringAnimation=ev=>{
 if(anim<=0||animationControl(ev.target))return;
 ev.preventDefault();
 ev.stopPropagation();
 if(ev.stopImmediatePropagation)ev.stopImmediatePropagation();
};
["pointerdown","mousedown","touchstart","click","dblclick","contextmenu"].forEach(type=>
 addEventListener(type,stopDuringAnimation,{capture:true,passive:false}));
const KEYS=[" ","ArrowUp","ArrowDown","PageUp","PageDown","Home","End"];
addEventListener("keydown",ev=>{if(anim>0&&!animationControl(ev.target)){ev.preventDefault();ev.stopImmediatePropagation();return}
 if(KEYS.includes(ev.key)&&!/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(ev.target.tagName))block(ev)},{capture:true});
})();
