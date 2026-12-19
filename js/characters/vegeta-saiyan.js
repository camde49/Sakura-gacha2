/* VEGETA (Saiyan Saga) — kit et transformation Oozaru. FX séparés dans vegeta-saiyan-fx.js. */
(function(){
"use strict";
if(typeof KITS==="undefined"||typeof POOL==="undefined"||typeof PS==="undefined"||typeof NV==="undefined"||!window.SOLO)return;
const NAME="Vegeta (Saiyan Saga)",card=POOL.find(c=>c.n===NAME);
if(!card)return;
const {FO}=window.SOLO,P=p=>Math.round(p*.6*100)/100;
const log=s=>{if(typeof B!=="undefined"&&B&&B.log)B.log.push(s)};
const queue=fn=>{if(typeof B!=="undefined"&&B)(B.fr=B.fr||[]).push({fn})};
const FX=()=>window.VEGETA_SAIYAN_FX||{},STAT=["atk","spa","def","sdf","spd"];
const CAPABLE=/^(Vegeta \(Saiyan Saga\)|Nappa|Raditz|Gohan \(Saga Namek\))$/;
const GALICK={k:2,t:"s",nm:"Canon garlic",pw:P(250),so:1,pre:1,vfx:"vsGalick",ds:"Inflige 250 % de l’attaque spéciale à 1 ennemi."};
const NORMAL=[
 {k:0,t:"s",nm:"Ki blast barrage",pw:P(12),hits:10,so:1,pre:1,vfx:"vsBarrage",ds:"Inflige 10 coups de 12 % de l’attaque spéciale (120 % au total)."},
 {k:1,t:"s",nm:"Explosive wave",pw:P(160),aoe:6,cd:2,so:1,pre:1,vfx:"vsExplosive",ds:"Inflige 160 % de l’attaque spéciale à tous les ennemis."},
 {k:2,t:"s",nm:"Oozaru",so:1,sup:1,self:1,pre:1,ozTransform:1,ds:"Se transforme en Oozaru. Les autres Saiyans capables de devenir Oozaru présents des deux côtés se transforment aussi. Tous gagnent +75 % de stats pendant 3 tours, puis retrouvent leur forme normale."}
];
const OZA=[
 {k:0,t:"p",nm:"Coup de poing",pw:P(120),aoe:2,so:1,pre:1,vfx:"ozPunch",ds:"Inflige 120 % de l’attaque à 2 ennemis."},
 {k:1,t:"p",nm:"Saut",pw:P(160),aoe:6,cd:2,so:1,pre:1,vfx:"ozJump",ds:"Inflige 160 % de l’attaque à tous les ennemis."},
 {k:2,t:"s",nm:"Mouth beam",pw:P(300),aoe:2,so:1,pre:1,vfx:"ozMouthBeam",ds:"Inflige 300 % de l’attaque spéciale à 2 ennemis."}
];
PS.pvs1=["Rage du prince","Lorsqu’il passe sous 20 % de ses PV, charge immédiatement 25 % de sa jauge d’ultime et remplace Oozaru par « Canon garlic ». Face à un Goku adverse, son ultime est toujours « Canon garlic »."];
PS.pvo=["Puissance écrasante","Pour chaque ennemi vivant, gagne +15 % de défense et de défense spéciale. À la fin de chaque tour, toutes ses stats diminuent de 25 % (multiplicatif). La forme prend fin après 3 tours."];
KITS[NAME]={mh:82,atk:64,spa:72,def:50,sdf:50,spd:55,ps:["pvs1"],mv:NORMAL.map(m=>({...m}))};card.kit=1;
const _mkU=mkU;
mkU=function(c,side,sh){const u=_mkU.apply(this,arguments);if(c&&c.n===NAME&&u&&u.mv){u.need=150;u.ndr=u.need/u.mh;u.fbf=u.fbf||[];u.vsLowUsed=0;u.vsGalick=0}return u};
function isV(u){return!!u&&u.n===NAME&&!u.isCl&&!!u.mv}
function enemyGoku(u){return FO(u).some(x=>/^Goku(?:\b| )/.test(x.n))}
function mul(u,k,m){u.fst=u.fst||{};u.fst[k]=(u.fst[k]||1)*m}
function setGalick(u,why){if(!isV(u)||u.oz)return;u.mv[2]={...GALICK};u.vsGalick=1;if(why)log("💥 "+u.n+" : Canon garlic disponible ("+why+").")}
function lowHp(u){if(!isV(u)||u.hp<=0||u.oz||u.vsLowUsed||u.hp>=u.mh*.2)return;u.vsLowUsed=1;u.ch=Math.min(u.need,(u.ch||0)+Math.round(u.need*.25));setGalick(u,"moins de 20 % de PV");u.fx="⚡ Ultime +25 %";log("⚡ "+u.n+" passe sous 20 % de PV : jauge d’ultime +25 % et Canon garlic disponible.")}
function setDef(u){const n=FO(u).filter(x=>x.hp>0).length,want=1+.15*n,old=u.ozDefFactor||1;if(Math.abs(want-old)<1e-8)return;mul(u,"def",want/old);mul(u,"sdf",want/old);u.ozDefFactor=want}
function applyOza(u){
 if(!u||!u.mv||u.hp<=0||u.oz||!CAPABLE.test(u.n))return false;
 u.oz=1;u.ozTurns=3;u.ozBaseMv=u.mv.map(m=>m?({...m}):m);u.ozBasePs=(u.ps||[]).slice();u.ozBaseArt=u.artO||null;
 u.ozFactor={};for(const k of STAT){mul(u,k,1.75);u.ozFactor[k]=1.75}
 u.ozHpFactor=1.75;u.mh=Math.round(u.mh*1.75);u.hp=Math.min(u.mh,Math.round(u.hp*1.75));
 /* Vegeta reçoit le kit Oozaru ; Nappa, Gohan et Raditz gardent leur kit de base (seuls leurs stats et leur illustration changent) */
 const ART_OZ={"Nappa":"oozaruNappa","Gohan (Saga Namek)":"oozaruGohan","Raditz":"oozaruRaditz"},own=!!ART_OZ[u.n];
 if(own){u.ps=[...u.ozBasePs,"pvo"];u.artO=ART_OZ[u.n]}
 else{u.mv=OZA.map(m=>({...m}));if(u.ozBaseMv[4])u.mv[4]={...u.ozBaseMv[4]};u.ps=["pvo"];u.artO="oozaruVegita"}
 u.fx="🐒 Oozaru";setDef(u);
 log("🐒 "+u.n+" se transforme en Oozaru : toutes ses stats +75 % (3 tours).");return true
}
function endOza(u){
 if(!u||!u.oz)return;
 const d=u.ozDefFactor||1;if(d!==1){mul(u,"def",1/d);mul(u,"sdf",1/d)}
 for(const k of STAT){const f=u.ozFactor&&u.ozFactor[k]||1;if(f!==1)mul(u,k,1/f)}
 const h=u.ozHpFactor||1;if(h!==1){u.mh=Math.max(1,Math.round(u.mh/h));u.hp=Math.max(0,Math.min(u.mh,Math.round(u.hp/h)))}
 u.mv=(u.ozBaseMv||NORMAL).map(m=>m?({...m}):m);u.ps=(u.ozBasePs||[]).slice();u.artO=u.ozBaseArt||null;
 u.oz=0;u.ozTurns=0;u.ozBaseMv=null;u.ozBasePs=null;u.ozBaseArt=null;u.ozFactor=null;u.ozHpFactor=1;u.ozDefFactor=1;u.fx="🐒 Forme normale";
 log("🐒 "+u.n+" retrouve sa forme normale.")
}
function decay(u){
 for(const k of STAT){mul(u,k,.75);u.ozFactor[k]*=.75}
 u.mh=Math.max(1,Math.round(u.mh*.75));u.hp=Math.max(0,Math.round(u.hp*.75));u.ozHpFactor*=.75;u.ozTurns--;setDef(u);
 if(u.ozTurns<=0)endOza(u);else log("🐒 "+u.n+" perd 25 % de ses stats : "+u.ozTurns+" tour(s) d’Oozaru restant(s).")
}
/* ---------- Kit « Nappa et Vegeta (Tag) » : chaque attaque combine celle de Nappa et celle de Vegeta ----------
   Base      Vague d’énergie (Nappa, 150 % Att. spé) puis Ki blast barrage (Vegeta, 10 × 12 %) sur la même cible
   Avancée   Explosion d’énergie (Nappa, 200 %) puis Explosive wave (Vegeta, 160 %) sur tous les ennemis (recharge de Nappa : 2 tours)
   Ultime    Explosion d’énergie (Nappa, 200 % sur tous) puis Canon garlic (Vegeta, 250 % sur la cible choisie)
   Le premier coup est celui de la carte Nappa (animations pNp0 / pNp1 existantes) ; le second est enchaîné par la file B.fr
   (même mécanisme que le « two » de solo.js) avec les animations de Vegeta. Aucune autre mécanique du Tag n’est modifiée. */
const TAGN="Nappa et Vegeta (Tag)";
const isTag=u=>!!u&&u.n===TAGN&&!u.isCl&&!!u.mv;
const chain=e=>{if(typeof B!=="undefined"&&B)(B.fr=B.fr||[]).push(e)};
const TAGFX={base:{...NORMAL[0],k:3,noTwo:1,chn:1,noCl:1},adv:{...NORMAL[1],k:3,noTwo:1,chn:1,noCl:1},ult:{...GALICK,k:3,noTwo:1,chn:1,noCl:1}};
(function(){
 const N=KITS.Nappa&&KITS.Nappa.mv,T=KITS[TAGN];if(!N||!N[0]||!N[1]||!T)return;
 T.mv=[
  {...N[0],k:0,nm:"Vague d’énergie + Ki blast barrage",tagCombo:"base",ds:"Inflige 150 % de l’attaque spéciale à 1 ennemi (Vague d’énergie de Nappa), puis 10 coups de 12 % de l’attaque spéciale à la même cible (Ki blast barrage de Vegeta)"},
  {...N[1],k:1,nm:"Explosion d’énergie + Explosive wave",tagCombo:"adv",ds:"Inflige 200 % de l’attaque spéciale à tous les ennemis (Explosion d’énergie de Nappa), puis 160 % de l’attaque spéciale à tous les ennemis (Explosive wave de Vegeta)"},
  {...N[1],k:2,cd:0,nm:"Explosion d’énergie + Canon garlic",tagCombo:"ult",ds:"Inflige 200 % de l’attaque spéciale à tous les ennemis (Explosion d’énergie de Nappa), puis 250 % de l’attaque spéciale à l’ennemi choisi (Canon garlic de Vegeta)"}
 ];
})();
function tagFollow(u,mv,t){const b=B;if(!b||b.over||u.hp<=0||!TAGFX[mv.tagCombo])return;
 const tk=typeof tauntOf==="function"?tauntOf(u):null,m=TAGFX[mv.tagCombo];
 chain({u,k:3,t:tk||t,txt:u.n+" enchaîne : "+m.nm,mvx:{...m}})}
const _do=doAct;
doAct=function(u,k,t){
 const mv=u&&u.mv&&u.mv[k];
 if(isTag(u)&&mv&&mv.tagCombo&&k<3){
  const r=_do.apply(this,arguments);
  try{tagFollow(u,mv,t)}catch(e){console.error("[vegeta-saiyan] kit tag",e)}
  return r
 }
 if(isV(u)&&k===2&&mv&&mv.ozTransform){
  const b=B;if(!b||b.over||u.hp<=0||u.dead)return;
  u.ch=0;b.la=null;b.ht=new Set();sfx("ult");log("🌕 "+u.n+" déclenche la transformation Oozaru !");
  queue(async()=>{if(B!==b||b.over||u.hp<=0)return;try{if(FX().oozaruVideo)await FX().oozaruVideo()}catch(e){console.error("[vegeta-saiyan] vidéo",e)}if(B!==b||b.over)return;
   let n=0;for(const x of[...b.P,...b.E])if(applyOza(x))n++;if(!u.oz)applyOza(u);log("🌕 Transformation Oozaru : "+n+" Saiyan(s) transformé(s).");rb()});
  return
 }
 return _do.apply(this,arguments)
};
const _init=kzInit;
kzInit=function(b){_init.apply(this,arguments);for(const u of[...b.P,...b.E])if(isV(u)){u.vsLowUsed=0;u.vsGalick=0;if(enemyGoku(u))setGalick(u,"un Goku est dans l’équipe adverse");lowHp(u)}};
const _hit=hit;
hit=function(a,d,mv){const r=_hit.apply(this,arguments);try{if(isV(d))lowHp(d)}catch(e){console.error("[vegeta-saiyan] passif PV",e)}return r};
const _tick=kzTick;
kzTick=function(){const b=B;_tick.apply(this,arguments);if(!b||B!==b)return;for(const u of[...b.P,...b.E]){if(u.oz){if(u.hp>0){setDef(u);decay(u)}else if(u.ozTurns<=0)endOza(u)}else if(isV(u))lowHp(u)}try{rb()}catch(e){}};
const st=document.createElement("style");st.id="vegeta-saiyan-oozaru-style";st.textContent=".oozaruVegita{background-image:url(assets/images/OozaruVegita.jpg)!important;background-size:cover!important;background-position:center center!important}.oozaruNappa{background-image:url(assets/images/OozaruNappa.png)!important;background-size:cover!important;background-position:center center!important}.oozaruGohan{background-image:url(assets/images/OozaruGohan.webp)!important;background-size:cover!important;background-position:center center!important}.oozaruRaditz{background-image:url(assets/images/OozaruRaditz.jpg)!important;background-size:cover!important;background-position:center center!important}";document.head.appendChild(st);
if(typeof ART!=="undefined")ART[NAME]=ART[NAME]||{n:"permVs",s:"permVss"};
window.VEGETA_SAIYAN={applyOozaru:applyOza,endOozaru:endOza};
})();