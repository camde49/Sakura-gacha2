/* =====================================================================
   OBJETS À EFFET (passifs) VENDUS AU SHOP — chargé après dungeon.js, avant leiheng.js (voir FILES dans accounts.js)
   · Ce sont de vrais objets : ils s'équipent par carte depuis la Collection (2 cases), comme les objets de stats.
   · Le moteur n'est pas modifié : tout passe par des « enveloppes » (hit, ko, doAct, kzTick, applyIt), comme raid.js.
   · Équilibrage : effets volontairement MODESTES (les cartes ont déjà leurs propres passifs : vampirisme, épines, résurrection…).
     Aucun objet ne réduit les dégâts reçus (Darkness & co seraient trop fortes). Un objet ne peut pas être équipé 2 fois sur la même carte.
   Pour équilibrer : change les nombres dans CFG (ou le prix p / la rareté r de chaque objet dans NI).
   ===================================================================== */
(function(){
"use strict";
const CFG={
 thorn:.06,     /* Épines : % des dégâts directs reçus renvoyés à l'attaquant */
 calm:.03,      /* Sérénité : % des PV max soignés à la fin de chaque tour */
 fang:.06,      /* Croc : % des dégâts infligés rendus en PV */
 phoenix:.20,   /* Plume de phénix : % des PV max au retour (1 fois par combat) */
 awake:.25,     /* Cristal d'éveil : % d'ultime au début du combat */
 ward:.12,      /* Écu du gardien : bouclier de départ en % des PV max */
 clover:.08,    /* Trèfle : chances de coup critique en plus */
 glove:.30      /* Gant d'ouverture : bonus de dégâts de la 1re attaque */
};
const pc=x=>Math.round(x*100);
const NI=[
 {id:"epines",name:"Cuirasse à épines",e:"🌹",s:{def:5},p:700,r:"SR",d:`Renvoie ${pc(CFG.thorn)} % des dégâts directs reçus à l’attaquant`},
 {id:"serenite",name:"Fiole de sérénité",e:"🧪",s:{mh:5},p:650,r:"SR",d:`Soigne ${pc(CFG.calm)} % des PV max à la fin de chaque tour`},
 {id:"croc",name:"Croc de vampire",e:"🧛",s:{atk:5},p:900,r:"SSR",d:`Rend ${pc(CFG.fang)} % des dégâts infligés en PV`},
 {id:"phenix",name:"Plume de phénix",e:"🪶",s:{},p:1400,r:"UR",d:`Une fois par combat, au lieu de tomber K.O., revient avec ${pc(CFG.phoenix)} % de ses PV max`},
 {id:"eveil",name:"Cristal d’éveil",e:"✨",s:{},p:800,r:"SSR",d:`Commence le combat avec ${pc(CFG.awake)} % d’ultime`},
 {id:"ecu",name:"Écu du gardien",e:"🔰",s:{},p:700,r:"SR",d:`Commence le combat avec un bouclier de ${pc(CFG.ward)} % de ses PV max`},
 {id:"trefle",name:"Trèfle porte-bonheur",e:"🍀",s:{spd:5},p:750,r:"SR",d:`+${pc(CFG.clover)} % de chances de coup critique`},
 {id:"gant",name:"Gant d’ouverture",e:"🥊",s:{},p:700,r:"SR",d:`Sa première attaque offensive du combat inflige +${pc(CFG.glove)} % de dégâts`}
];
NI.forEach(i=>{if(!ITEMS.some(x=>x.id==i.id))ITEMS.push(i)});
const IDS=new Set(NI.map(i=>i.id));

/* Pose les effets sur l'unité au moment où l'objet est équipé (u.ix = effets actifs) */
const _applyIt=applyIt;
applyIt=function(u,ids){
 const r=_applyIt.apply(this,arguments),L=ids||[];
 if(!u||!L.some(id=>IDS.has(id)))return r;
 u.ix=u.ix||{};
 for(const id of L)if(IDS.has(id))u.ix[id]=1;
 if(u.ix.eveil&&u.need>0&&u.need<1e8)u.ch=Math.max(u.ch||0,Math.round(u.need*CFG.awake));
 if(u.ix.ecu)u.shd=(u.shd||0)+Math.round(u.mh*CFG.ward);
 return r};

/* Gant d'ouverture : le bonus vaut pour toute la première attaque offensive (même si elle touche plusieurs cibles) */
const _doAct=doAct;
doAct=function(u,k,t){
 const mv=u&&u.mv?u.mv[k]:null,on=!!(u&&u.ix&&u.ix.gant&&!u.ixg&&mv&&mv.pw>0);
 if(on)u.ixgOn=1;
 try{return _doAct.apply(this,arguments)}
 finally{if(on){u.ixgOn=0;u.ixg=1}}};

/* Dégâts : critique (Trèfle), bonus du Gant, vol de vie (Croc), épines */
const _hit=hit;
hit=function(a,d,mv){
 if(a&&a.ix&&mv){
  if(a.ix.trefle)mv={...mv,crit:(mv.crit||0)+CFG.clover};
  if(a.ixgOn&&typeof mv.pw=="number")mv={...mv,pw:mv.pw*(1+CFG.glove)}}
 const n=_hit.call(this,a,d,mv),dg=hit.dg,cr=hit.crit,ab=hit.ab||0;
 try{
  if(n>0&&a&&d&&a!==d&&a.side!==d.side&&B){
   if(a.ix&&a.ix.croc&&a.hp>0){const h=Math.min(a.mh-a.hp,Math.round(n*CFG.fang));if(h>0){a.hp+=h;a.fx="🧛+"+h}}
   if(d.ix&&d.ix.epines&&a.hp>0){const r=Math.round(n*CFG.thorn);if(r>0){a.hp-=r;a.fx="🌹−"+r;B.log.push(`🌹 ${d.e} ${d.n} (épines) renvoie ${r} dégâts à ${a.e} ${a.n}`);ko(a)}}}
 }catch(e){console.error("[items2]",e)}
 hit.dg=dg;hit.crit=cr;hit.ab=ab;
 return n};

/* Plume de phénix : évite un K.O. (1 fois par combat) */
const _ko=ko;
ko=function(u){
 if(u&&u.hp<=0&&!u.dead&&u.ix&&u.ix.phenix&&!u.ixp&&B){
  u.ixp=1;u.hp=Math.max(1,Math.round(u.mh*CFG.phoenix));u.imm=0;u.frz=0;u.brn=0;u.fx="🪶 "+u.hp;
  B.log.push(`🪶 ${u.e} ${u.n} renaît de ses cendres avec ${pc(CFG.phoenix)} % de ses PV (${u.hp}) !`);return}
 return _ko.apply(this,arguments)};

/* Fiole de sérénité : soin à la fin de chaque tour */
const _kzTick=kzTick;
kzTick=function(){
 _kzTick.apply(this,arguments);
 const b=B;if(!b)return;
 for(const u of[...b.P,...b.E]){
  if(u.hp<=0||!u.ix||!u.ix.serenite||u.hp>=u.mh)continue;
  const h=Math.min(u.mh-u.hp,Math.round(u.mh*CFG.calm));
  if(h>0){u.hp+=h;u.fx="🧪+"+h;b.log.push(`🧪 ${u.e} ${u.n} récupère ${h} PV (sérénité)`)}}};

window.ITEMS2={CFG,NI};
})();
