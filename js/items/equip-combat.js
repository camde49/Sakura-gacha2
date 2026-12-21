/* =====================================================================
   ÉQUIPEMENTS — COMBAT (bonus de set 4 pièces conditionnels + passifs)
   Les stats fixes (2 pièces, pièces) sont appliquées une seule fois à la création de l'unité (equip-core.js : applyEq).
   Ici : uniquement des effets lus sur u.eqs (sets actifs) / u.eqT (état temporaire). Tout vit sur l'objet unité :
   il disparaît donc avec le combat, et est sérialisé avec l'unité dans les combats en ligne (mêmes règles pour les deux joueurs).
   Un personnage sans équipement n'a ni eqs ni eqT : aucun comportement ne change.
   Chargé APRÈS equip-core.js (et après tous les autres wrappers : hit, doAct, kzTick, spd).
   ===================================================================== */
(function(){
"use strict";
if(typeof hit!="function"||typeof doAct!="function"||typeof kzTick!="function"||typeof spd!="function"||!window.EQ){console.error("[équipements] combat : moteur introuvable, passifs désactivés");return}
const has4=(u,s)=>!!(u&&u.eqs&&u.eqs[s]>=4);
const T=u=>u.eqT||(u.eqT={});
const side=u=>u.side=="p"?B.P:B.E;

/* ----- Multiplicateur de dégâts d'un coup (passe par hit.bm, déjà lu par le moteur) ----- */
function mul(a,d,mv){
 let m=1;
 if(a&&a.eqs){const t=a.eqT||{},ph=mv.t=="p";
  if(has4(a,"berserk")&&a.hp<a.mh*.5)m*=1.12;
  if(t.bz>0&&ph)m*=1.1;                                   /* Berserker : passif +10 % ATK (n'agit que sur ce qui dépend de l'ATK) */
  if(has4(a,"predator")&&d&&d.hp<d.mh*.5)m*=1.1;
  if(has4(a,"arcane")&&mv.t=="s")m*=1.12;
  if(t.arc&&mv.t=="s")m*=1.15;
  if(has4(a,"sovereign")&&mv.k==2)m*=1.12;
  if(t.sov>0)m*=1.1;
  if(has4(a,"void")&&a.eqH&&ph)m*=1.1;
  if(t.vp&&!(t.vc>0))m*=1.15;
  if(has4(a,"emperor")&&t.em>0&&ph)m*=1+.02*t.em}
 if(d&&d.eqT){const t=d.eqT;if(t.fo>0)m*=.88;if(t.ce>0)m*=.95}
 return m}

const _hit=hit;
hit=function(a,d,mv){
 let m=1;try{m=mul(a,d,mv)}catch(e){console.error("[équipements] hit",e)}
 if(m===1)return _hit.apply(this,arguments);
 const o=hit.bm;hit.bm=(o||1)*m;try{return _hit.apply(this,arguments)}finally{hit.bm=o}};

/* ----- Vitesse temporaire (Prédateur) ----- */
const _spd=spd;
spd=function(u){const v=_spd.apply(this,arguments);return u&&u.eqT&&u.eqT.pk>0?v*1.12:v};

/* ----- Observation autour d'une action / d'un tick : seuils, dégâts subis, soins, éliminations ----- */
function snap(){const o=[];[...(B.P||[]),...(B.E||[])].forEach(u=>{if(u&&(u.eqs||(u.side=="e")))o.push([u,u.hp,u.hp>0&&!u.dead])});return o}
function scan(before,actor,mv,isAct){
 let dealt=false,kills=0;
 before.forEach(([u,hp0,alive0])=>{
  if(actor&&u.side!=actor.side&&u.hp<hp0)dealt=true;
  if(actor&&u.side!=actor.side&&alive0&&(u.hp<=0||u.dead))kills++;
  if(!u.eqs)return;
  const t=T(u);
  if(alive0&&u.hp<hp0){   /* a subi des dégâts */
   u.eqH=1;
   if(isAct&&actor&&actor.side!=u.side&&has4(u,"void")&&u.hp>0&&!t.vp&&!(t.vc>0))t.vp=1}   /* riposte armée (pas par les dégâts de poison, pas pendant la recharge) */
  if(alive0&&u.hp>hp0&&has4(u,"celest")){   /* soins reçus +10 % */
   const x=Math.round((u.hp-hp0)*.1);if(x>0)u.hp=Math.min(u.mh,u.hp+x);
   if(u===actor)t.ce=2}                                /* se soigne lui-même : bonus défensif court */
  if(u.hp>0){
   if(has4(u,"berserk")&&!t.bzU&&u.hp<u.mh*.3){t.bzU=1;t.bz=3}
   if(has4(u,"fortress")&&!t.foU&&u.hp<u.mh*.4){t.foU=1;t.fo=3}}});
 return{dealt,kills}}

const _doAct=doAct;
doAct=function(u,k){
 if(!(B&&[...(B.P||[]),...(B.E||[])].some(x=>x&&x.eqs)))return _doAct.apply(this,arguments);   /* aucun équipement sur le terrain : comportement d'origine */
 const own=!!(u&&u.eqs),t=own?T(u):null,mv=u&&u.mv&&u.mv[k],before=snap(),arc0=own&&!!t.arc;
 if(own)["bz","pk","fo","ce","sov","vc"].forEach(x=>{if(t[x]>0)t[x]--});   /* les durées comptent les actions du porteur */
 const post=r=>{
  try{
   const s=scan(before,u,mv,true);
   if(own){
    if(has4(u,"predator")&&s.kills>0)t.pk=2;
    if(has4(u,"arcane")&&mv&&mv.t=="s"){if(arc0)t.arc=0;else t.arc=1}           /* alterne : pas de boucle permanente */
    if(has4(u,"sovereign")&&mv&&mv.k==2)t.sov=2;
    if(has4(u,"void")&&t.vp&&s.dealt){t.vp=0;t.vc=2}
    if(has4(u,"emperor")&&u.hp>0)t.em=Math.min(5,(t.em||0)+1)}
  }catch(e){console.error("[équipements] doAct",e)}
  return r};
 const r=_doAct.apply(this,arguments);
 return r&&typeof r.then=="function"?r.then(post):post(r)};

const _kz=kzTick;
kzTick=function(){
 const before=snap(),r=_kz.apply(this,arguments);
 const f=()=>{try{scan(before,null,null,false)}catch(e){console.error("[équipements] kzTick",e)}};
 if(r&&typeof r.then=="function")return r.then(v=>{f();return v});f();return r};
})();
