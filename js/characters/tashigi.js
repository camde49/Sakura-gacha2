/* =====================================================================
   TASHIGI (R, booster Permanent) — gameplay uniquement.
   Les animations sont réservées à Claude : vfx ci-dessous sont les hooks.
   ===================================================================== */
(function(){
"use strict";
if(typeof PS==="undefined"||typeof mkU0!=="function"||typeof hit!=="function"||typeof doAct!=="function")return;
const NAME="Tashigi",PID="pts";
const STATS=["atk","spa","def","sdf","spd"];
const LABEL={atk:"ATQ",spa:"ATQ SPÉ",def:"DEF",sdf:"DEF SPÉ",spd:"VIT"};
const P=p=>Math.round(p*.6*100)/100;
const isT=u=>!!(u&&u.n===NAME&&!u.isCl);
const log=s=>{if(typeof B!=="undefined"&&B&&B.log)B.log.push(s)};
const marine=u=>{const c=typeof POOL!=="undefined"&&POOL.find(x=>x.n===u.n);return !!(c&&Array.isArray(c.tags)&&c.tags.includes("Marine"))};

PS[PID]=["Sabreuse de la Marine","À chacune de ses attaques, inflige 1 ou 2 malus aléatoires à chaque ennemi touché : −10 % ATQ, ATQ SPÉ, DEF, DEF SPÉ ou VIT pendant 4 tours. Pour chaque allié portant le tag Marine, Tashigi commence le combat avec +10 % de jauge d’ultime."];

const _mk=mkU0;
mkU0=function(c){
 const u=_mk.apply(this,arguments);
 if(u&&c&&c.n===NAME&&u.mv){
  const cd=u.mv[1]&&u.mv[1].cd;
  u.ps=[PID];
  u.mv=[
   {k:0,t:"p",nm:"Coupe précise",pw:P(100),vfx:"tsBase",pre:1,ds:"Inflige 100 % de l’attaque et augmente ses chances d’esquiver de 5 % pendant 3 tours."},
   {k:1,t:"p",nm:"Désarmement",pw:P(140),cd:cd,imm:1,vfx:"tsAdvanced",pre:1,ds:"Inflige 140 % de l’attaque et immobilise 1 ennemi pendant 1 tour."},
   {k:2,t:"p",nm:"Iai : Sentence",pw:P(230),aoe:5,vfx:"tsUltimate",pre:1,ds:"Inflige 230 % de l’attaque à tous les ennemis et immobilise la cible principale pendant 1 tour."}
  ];
 }
 return u;
};

/* Esquive : bonus temporaire de 5 points de pourcentage, plafonné par le moteur. */
const _dgc=dgc;
dgc=function(d){
 let bonus=0;
 if(d&&d.fbf)for(const b of d.fbf)if(b.tsDodge&&b.t>0)bonus+=b.m||0;
 return Math.min(.85,_dgc.apply(this,arguments)+bonus);
};

/* Passif : 1 ou 2 malus distincts sur chaque ennemi réellement touché.
   Un même malus Tashigi est rafraîchi, pas empilé, pour éviter les réductions abusives. */
function debuff(d){
 const count=Math.random()<.5?1:2,keys=STATS.slice();
 for(let i=keys.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[keys[i],keys[j]]=[keys[j],keys[i]]}
 d.fbf=d.fbf||[];
 const applied=[];
 for(const k of keys.slice(0,count)){
  const old=d.fbf.find(b=>b.tsDebuff&&b.k===k);
  if(old){old.m=.9;old.t=4}
  else d.fbf.push({k,m:.9,t:4,tsDebuff:1});
  applied.push("−10 % "+LABEL[k]);
 }
 d.fx=applied.join(" · ");
 log("🗡️ Tashigi : "+d.n+" subit "+applied.join(" et ")+" (4 tours).");
}
const _hit=hit;
hit=function(a,d,mv){
 const r=_hit.apply(this,arguments);
 if(isT(a)&&d&&d.side!==a.side&&d.hp>0&&!hit.dg)debuff(d);
 return r;
};

/* Effets après l'action : esquive sur la base, immobilisation de la cible principale à l'ultime. */
const _doAct=doAct;
doAct=function(u,k,t){
 const mv=u&&u.mv&&u.mv[k];
 const target=u&&t?(tauntOf(u)||t):t;
 const r=_doAct.apply(this,arguments);
 if(isT(u)&&mv&&u.hp>0){
  if(k===0){
   u.fbf=u.fbf||[];
   let b=u.fbf.find(x=>x.tsDodge);
   if(b){b.m=.05;b.t=3}else u.fbf.push({k:"dodge",m:.05,t:3,tsDodge:1});
   u.fx="💨 Esquive +5 %";
   log("💨 Tashigi augmente ses chances d’esquiver de 5 % pendant 3 tours.");
  }
  if(k===2&&target&&target.side!==u.side&&target.hp>0){
   target.imm=Math.max(target.imm||0,1);
   target.fx="⛓️ Immobilisé";
   log("⛓️ "+target.n+" est immobilisé pendant 1 tour par l’ultime de Tashigi.");
  }
 }
 return r;
};

/* Début du combat : +10 % de jauge par allié Marine (Tashigi comprise si elle porte le tag). */
const _kzInit=kzInit;
kzInit=function(b){
 const r=_kzInit.apply(this,arguments);
 for(const A of[b.P,b.E]){
  for(const u of A){
   if(!isT(u)||u.hp<=0||!u.need)continue;
   const count=A.filter(x=>x.hp>0&&marine(x)).length;
   if(!count)continue;
   const gain=Math.round(u.need*.1*count),before=u.ch||0;
   u.ch=Math.min(u.need,before+gain);
   const actual=u.ch-before;
   log("⚓ Tashigi commence avec +"+Math.round(actual/u.need*100)+" % de jauge d’ultime ("+count+" allié(s) Marine).");
  }
 }
 return r;
};
})();