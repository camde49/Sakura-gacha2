/* =====================================================================
   GRAND FISHER (R, Permanent) — kit, passif et hooks d'animation.
   Les animations sont définies dans grand-fisher-fx.js.
   ===================================================================== */
(function(){
"use strict";
if(typeof KITS==="undefined"||typeof POOL==="undefined"||typeof PS==="undefined"||typeof hit!=="function"||typeof mkU!=="function"||!window.SOLO)return;
const NAME="Grand Fisher",card=POOL.find(c=>c.n===NAME);
if(!card)return;
const P=p=>Math.round(p*.6*100)/100;
const CFG={stats:{mh:82,atk:66,spa:84,def:48,sdf:62,spd:46},need:125};
const isGF=u=>!!(u&&u.n===NAME&&!u.isCl&&u.mv);
const log=s=>{if(typeof B!=="undefined"&&B&&B.log)B.log.push(s)};

/* Son leurre détourne le premier coup reçu. */
PS.pgf1=["Leurre du Hollow","La première attaque qui touche Grand Fisher à chaque combat lui inflige 30 % de dégâts en moins."];

const BASE={k:0,t:"p",nm:"Canne harponneuse",pw:P(100),so:1,pre:1,vfx:"gfHook",
 ds:"Inflige 100 % de l’attaque à un ennemi. Grand Fisher projette son hameçon pour empaler sa cible."};
const ADV={k:1,t:"p",nm:"Pêche macabre",pw:P(145),so:1,pre:1,cd:2,imm:.35,vfx:"gfReel",
 ds:"Inflige 145 % de l’attaque à un ennemi et a 35 % de chances de l’immobiliser pendant 1 tour. Son hameçon s’enfonce dans la cible avant de la ramener violemment."};
const ULT={k:2,t:"s",nm:"Cero du Hollow",pw:P(205),aoe:6,so:1,pre:1,imm:.25,vfx:"gfCero",
 ds:"Inflige 205 % de l’attaque spéciale à tous les ennemis. Chaque cible touchée a 25 % de chances d’être immobilisée pendant 1 tour. Grand Fisher révèle son masque de Hollow et déchaîne un Cero écarlate."};
KITS[NAME]={...CFG.stats,ps:["pgf1"],mv:[BASE,ADV,ULT]};
card.kit=1;
const _mkU=mkU;
mkU=function(c,side,sh){
 const u=_mkU.apply(this,arguments);
 if(c&&c.n===NAME){u.need=Math.round(CFG.need*NDM);u.ndr=u.need/u.mh;u.gfDecoyUsed=0}
 return u;
};

/* Réduction de dégâts sur la première attaque réellement subie, physique ou spéciale. */
const _hit=hit;
hit=function(a,d,mv){
 let use=mv;
 if(isGF(d)&&a&&a.side!==d.side&&!d.gfDecoyUsed&&mv&&mv.pw!=null){
  use={...mv,pw:mv.pw*.7};
  const n=_hit.apply(this,[a,d,use]);
  if(n>0&&!hit.dg){d.gfDecoyUsed=1;d.fx="🎭 Leurre";log("🎭 Grand Fisher détourne sa première attaque : dégâts reçus −30 %.")}
  return n;
 }
 return _hit.apply(this,arguments);
};
window.GRAND_FISHER={CFG};
})();