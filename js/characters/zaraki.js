/* =====================================================================
   ZARAKI KENPACHI (UR, booster Permanent) — gameplay uniquement.
   Les animations ne sont volontairement pas incluses : les identifiants vfx
   ci-dessous sont les points d'accroche réservés à zaraki-fx.js / Claude.
   Chargé après les kits de personnages et avant core/buffs.js.
   ===================================================================== */
(function(){
"use strict";
if(typeof PS=="undefined"||typeof mkU0!="function"||typeof doAct!="function"||typeof hit!="function")return;
const NAME="Zaraki Kenpachi";
const P=p=>Math.round(p*.6*100)/100;
const STATS=["atk","spa","def","sdf","spd"];
const CFG={lowHpMax:1.5,counterChance:.5,counterThreshold:.15,awakenBoost:1.25};
const isZ=u=>!!(u&&u.zkK&&u.n===NAME&&!u.isCl);
const log=s=>{if(typeof B!="undefined"&&B&&B.log)B.log.push(s)};
const hpRatio=u=>u&&u.mh>0?Math.max(0,Math.min(1,u.hp/u.mh)):1;
const rage=u=>1+CFG.lowHpMax*(1-hpRatio(u));

PS.pzk=["Instinct du combat","Plus ses PV diminuent, plus Kenpachi gagne de statistiques (jusqu’à +150 % à 0 % de PV). Après chacune de ses attaques, il a 50 % de chances d’entrer en posture de contre. La première attaque ennemie reçue déclenche automatiquement « Ruée du capitaine » (1 fois par combat). Si les dégâts réellement subis lors de ce coup dépassent 15 % de ses PV max, il gagne +25 % dans toutes ses statistiques et retire son cache-œil."];
const M0={k:0,t:"p",nm:"Triple slash lourd",pw:P(35),hits:3,so:1,pre:1,vfx:"zkTripleSlash",ds:"Inflige 3 × 35 % de l’attaque à 1 ennemi."};
const M1={k:1,t:"p",nm:"Ruée du capitaine",pw:P(150),so:1,pre:1,vfx:"zkCaptainRush",ds:"Inflige 150 % de l’attaque à 1 ennemi."};
const M2={k:2,t:"p",nm:"Tranchant destructeur",pw:P(230),so:1,pre:1,vfx:"zkDestructiveSlash",ds:"Inflige 230 % de l’attaque à 1 ennemi."};
const M2AW={...M2,pw:P(350),vfx:"zkEyepatchlessSlash",ds:"Sans cache-œil : inflige 350 % de l’attaque à 1 ennemi."};

/* Conserve le bonus UR historique appliqué auparavant par core/buffs.js. */
const _mk=mkU0;
mkU0=function(c){
 const u=_mk.apply(this,arguments);
 if(u&&u.n===NAME&&!u.zkK&&u.mv){
  u.zkK=1;u.zkCounterReady=0;u.zkCounterSpent=0;u.zkAwakened=0;
  for(const [k,m] of Object.entries({mh:1.1,atk:1.1,spa:1.1,def:1.15,sdf:1.15})){
   u[k]=Math.round(u[k]*m)}
  u.hp=u.mh;
  const cd=u.mv[1]&&u.mv[1].cd;
  u.mv=[{...M0},{...M1,cd:cd!=null?cd:2},{...M2}];
  u.ps=["pzk"];
 }
 return u
};

/* Bonus dynamique lié aux PV : les fonctions de combat le recalculent sans
   modifier définitivement les valeurs de base ni empiler les multiplicateurs. */
const _eatk=eatk;eatk=function(u){return _eatk.apply(this,arguments)*(isZ(u)?rage(u):1)};
const _edef=edef;edef=function(u){return _edef.apply(this,arguments)*(isZ(u)?rage(u):1)};
const _esdf=esdf;esdf=function(u){return _esdf.apply(this,arguments)*(isZ(u)?rage(u):1)};
const _spd=spd;spd=function(u){return _spd.apply(this,arguments)*(isZ(u)?rage(u):1)};

/* Après une attaque réellement exécutée, Kenpachi peut préparer son unique contre. */
const _da=doAct;
doAct=function(u,k,t){
 const r=_da.apply(this,arguments);
 if(pendingCounterAnim&&B){B.la=pendingCounterAnim;pendingCounterAnim=null}
 if(isZ(u)&&u.hp>0&&!u.zkCounterSpent&&!u.zkCounterReady&&B&&!B.over&&u.mv[k]&&!u.mv[k].sup&&Math.random()<CFG.counterChance){
  u.zkCounterReady=1;u.fx="⚔️ Posture de contre";
  log("⚔️ "+u.n+" adopte une posture de contre !");
 }
 return r
};

/* Le premier coup ennemi reçu consomme la posture et renvoie immédiatement
   l'attaque avancée. La transformation dépend des PV réellement perdus,
   après absorption éventuelle du bouclier. */
let resolvingCounter=false,pendingCounterAnim=null;
const _hit=hit;
hit=function(a,d,mv){
 const before=d&&d.hp,oldSpa=isZ(a)&&mv&&mv.t=="s"?a.spa:null;
 let result;
 if(oldSpa!==null)a.spa=oldSpa*rage(a);
 try{result=_hit.apply(this,arguments)}finally{if(oldSpa!==null)a.spa=oldSpa}
 if(!resolvingCounter&&isZ(d)&&d.zkCounterReady&&!d.zkCounterSpent&&a&&a.side!==d.side&&mv&&d.hp>0){
  d.zkCounterReady=0;d.zkCounterSpent=1;
  const lost=Math.max(0,before-d.hp),counter={...M1,k:1};
  log("⚔️ "+d.n+" contre-attaque avec Ruée du capitaine !");
  resolvingCounter=true;
  try{
   const dmg= _hit.call(this,d,a,counter);
   d.vs=counter.vfx;a.va=counter.vfx;
   if(typeof B!="undefined"&&B){pendingCounterAnim={u:d,mv:counter}}
   log("💥 Contre de "+d.n+" : "+a.n+" subit "+dmg+" dégâts.");
  }finally{resolvingCounter=false}
  if(lost>d.mh*CFG.counterThreshold&&!d.zkAwakened){
   d.zkAwakened=1;
   for(const k of STATS)d[k]=Math.round(d[k]*CFG.awakenBoost);
   d.artO="zkNoEyepatch";d.fx="🔥 SANS CACHE-ŒIL";
   d.mv[2]={...M2AW};
   log("🔥 "+d.n+" retire son cache-œil : +25 % dans toutes ses statistiques et ultime amélioré à 350 % !");
  }
 }
 return result
};
})();