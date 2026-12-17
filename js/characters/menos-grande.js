/* =====================================================================
   MENOS GRANDE (SR, booster Permanent) — Gillian : kit, passif et animations
   Chargé après solo.js et les kits de personnages, avant buffs.js.
   Les effets visuels sont dessinés en DOM/CSS : aucune image supplémentaire.
   ===================================================================== */
(function(){
"use strict";
if(typeof KITS==="undefined"||typeof POOL==="undefined"||typeof NV==="undefined"||typeof hit!=="function"||typeof doAct!=="function"||!window.SOLO)return;
const NAME="Menos Grande",card=POOL.find(c=>c.n===NAME);
if(!card)return;
const {FO}=window.SOLO;
const P=p=>Math.round(p*.6*100)/100,wait=ms=>new Promise(r=>setTimeout(r,ms));
const CFG={
 stats:{mh:100,atk:70,spa:80,def:65,sdf:65,spd:35},
 need:175,physicalReduction:.12,regenChance:.20,regenPct:.06,
 tonguePct:105,tongueRoot:.25,ceroPct:140,ceroTargets:2,
 ultPct:190,ultBurn:.20,ultBurnTurns:2
};
const isMG=u=>!!(u&&u.n===NAME&&!u.isCl&&u.mv);
const log=s=>{if(typeof B!=="undefined"&&B&&B.log)B.log.push(s)};
const PCT=n=>Math.round(n*100);
PS.pmg1=["Régénération des Hollows",
 "Le corps du Menos est composé de centaines de Hollows. Il subit 12 % de dégâts physiques en moins. Après avoir été touché par une attaque, il a 20 % de chances de régénérer 6 % de ses PV max (une seule tentative par action ennemie)."];
const BASE={k:0,t:"p",nm:"Langue prédatrice",pw:P(CFG.tonguePct),imm:CFG.tongueRoot,so:1,pre:1,vfx:"mgTongue",
 ds:"Inflige 105 % de l’attaque à 1 ennemi. 25 % de chances de l’immobiliser pendant 1 tour. Le Menos projette sa langue à une vitesse fulgurante pour empaler sa cible et la ramener vers sa gueule."};
const CERO={k:1,t:"s",nm:"Cero",pw:P(CFG.ceroPct),aoe:CFG.ceroTargets,cd:2,so:1,pre:1,vfx:"mgCero",
 ds:"Inflige 140 % de l’attaque spéciale à 2 ennemis. Le Menos concentre son énergie spirituelle devant son masque avant de libérer un puissant rayon rouge."};
const ULT={k:2,t:"s",nm:"Cero colossal",pw:P(CFG.ultPct),aoe:6,brn:CFG.ultBurn,cd:0,so:1,pre:1,vfx:"mgUlt",
 ds:"Inflige 190 % de l’attaque spéciale à tous les ennemis. 20 % de chances de les brûler pendant 2 tours. Le Menos rassemble une immense quantité d’énergie dans son masque, puis déchaîne un Cero gigantesque qui balaie le terrain."};
KITS[NAME]={...CFG.stats,ps:["pmg1"],mv:[BASE,CERO,ULT]};
card.kit=1;
const _mkU=mkU;
mkU=function(c,side,sh){
 const u=_mkU.apply(this,arguments);
 if(c&&c.n===NAME){u.need=Math.round(CFG.need*NDM);u.ndr=u.need/u.mh;u.mgLastRegenAction=-1}
 return u;
};

/* Réduction des dégâts physiques et régénération : une seule tentative par action adverse,
   même si l'attaque comporte plusieurs coups. */
const _hit=hit;
hit=function(a,d,mv){
 let use=mv;
 if(isMG(d)&&a&&a.side!==d.side&&mv&&mv.t==="p")use={...mv,pw:mv.pw*(1-CFG.physicalReduction)};
 const n=_hit.apply(this,[a,d,use]);
 if(isMG(d)&&a&&a.side!==d.side&&d.hp>0&&n>0&&B){
  const id=B.mgActionId||0;
  if(d.mgLastRegenAction!==id){
   d.mgLastRegenAction=id;
   if(Math.random()<CFG.regenChance){
    const h=Math.min(d.mh-d.hp,Math.max(1,Math.round(d.mh*CFG.regenPct)));
    if(h>0){d.hp+=h;d.fx="💚 +"+h;log("💚 "+d.n+" régénère "+h+" PV grâce aux Hollows qui composent son corps.")}
   }
  }
 }
 return n;
};
const _doAct=doAct;
doAct=function(u,k,t){
 if(B&&u)B.mgActionId=(B.mgActionId||0)+1;
 return _doAct.apply(this,arguments);
};

/* ---------- Outils visuels ---------- */
const center=e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}};
const targets=(u,v)=>FO(u).filter(x=>x.hp>0&&x.va===v).map(x=>({u:x,e:uEl(x)})).filter(x=>x.e);
const scale=()=>Math.max(.7,Math.min(1.25,Math.min(innerWidth,innerHeight)/650));
const sound=(f,dur,type,vol,end)=>{try{tone(f,0,dur,type,vol,end)}catch(e){}};
const noiseSafe=(dur,vol)=>{try{noise(0,dur,vol)}catch(e){}};
function effect(x,y,w,h,css,frames,dur,delay=0){
 const e=document.createElement("div");
 e.style.cssText="position:fixed;left:"+x+"px;top:"+y+"px;width:"+w+"px;height:"+h+"px;pointer-events:none;z-index:9300;"+css;
 document.body.appendChild(e);
 const a=e.animate(frames,{duration:dur,delay,fill:"both",easing:"ease-out"});
 a.onfinish=()=>e.remove();
 return a;
}
function flash(p,color,size,dur){
 return effect(p.x-size/2,p.y-size/2,size,size,"border-radius:50%;background:radial-gradient(circle,#fff 0%, "+color+" 34%,transparent 72%);filter:drop-shadow(0 0 16px "+color+")",
 [{transform:"scale(.12)",opacity:0},{transform:"scale(1)",opacity:1,offset:.3},{transform:"scale(1.65)",opacity:0}],dur);
}
function ring(p,color,size,dur){
 return effect(p.x-size/2,p.y-size/2,size,size,"border:3px solid "+color+";border-radius:50%;box-shadow:0 0 16px "+color,
 [{transform:"scale(.1)",opacity:.95},{transform:"scale(1.5)",opacity:0}],dur);
}
function shake(el,amp,dur){
 if(!el)return;
 const f=[];for(let i=0;i<8;i++)f.push({transform:"translate("+(i%2?amp:-amp)*(1-i/9)+"px,"+(i%3-1)*amp*.3+"px)"});
 f.push({transform:"none"});el.animate(f,{duration:dur});
}
function screenFlash(color,opacity,dur){
 const e=document.createElement("div");
 e.style.cssText="position:fixed;inset:0;background:"+color+";opacity:0;pointer-events:none;z-index:9250";
 document.body.appendChild(e);
 const a=e.animate([{opacity:0},{opacity,offset:.18},{opacity:0}],{duration:dur});
 a.onfinish=()=>e.remove();
}
function beam(a,b,color,width,dur){
 const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);
 const e=effect(a.x,a.y-width/2,len,width,"transform-origin:0 50%;transform:rotate("+ang+"rad);border-radius:50%;background:linear-gradient(transparent,"+color+" 18%,#fff 48%,"+color+" 78%,transparent);filter:drop-shadow(0 0 13px "+color+")",
 [{transform:"rotate("+ang+"rad) scaleX(.02)",opacity:0},{transform:"rotate("+ang+"rad) scaleX(1)",opacity:1,offset:.3},{transform:"rotate("+ang+"rad) scaleX(1)",opacity:.9,offset:.72},{transform:"rotate("+ang+"rad) scaleX(1.08)",opacity:0}],dur);
 return e;
}
function debris(p,color,count,s){
 for(let i=0;i<count;i++){
  const a=Math.random()*Math.PI*2,d=(35+Math.random()*110)*s,sz=(3+Math.random()*9)*s;
  effect(p.x,p.y,sz,sz,"border-radius:50%;background:"+color+";box-shadow:0 0 7px "+color,
   [{transform:"translate(0,0) scale(.3)",opacity:1},{transform:"translate("+(Math.cos(a)*d)+"px,"+(Math.sin(a)*d)+"px) scale(1.2)",opacity:0}],420+Math.random()*450);
 }
}
async function charge(a,p,s,dur,color){
 a.animate([{filter:"none"},{filter:"brightness(1.5) drop-shadow(0 0 18px "+color+")"},{filter:"none"}],{duration:dur});
 flash(p,color,38*s,dur);
 for(let i=0;i<5;i++){
  const ang=i/5*Math.PI*2,r=35*s;
  effect(p.x+Math.cos(ang)*r-4*s,p.y+Math.sin(ang)*r-4*s,8*s,8*s,"border-radius:50%;background:#fff;box-shadow:0 0 12px "+color,
   [{transform:"scale(.2)",opacity:0},{transform:"scale(1.4)",opacity:1,offset:.5},{transform:"scale(.1)",opacity:0}],dur,i*45);
 }
 sound(115,.65,"sawtooth",.08,420);await wait(dur);
}

/* ---------- Langue prédatrice ---------- */
NV.mgTongue=async function(u,v){
 const a=uEl(u),T=targets(u,v)[0];if(!a||!T)return;
 const A=center(a),D=center(T.e),s=scale(),old=a.style.zIndex;
 a.style.zIndex=10;
 try{
  a.animate([{transform:"none"},{transform:"translateY(-5px) scale(1.04)",offset:.35},{transform:"none"}],{duration:430});
  await wait(100);
  const dx=D.x-A.x,dy=D.y-A.y,len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);
  effect(A.x,A.y-5*s,len,17*s,"transform-origin:0 50%;transform:rotate("+ang+"rad);border-radius:50%;background:linear-gradient(90deg,#7d1320,#e85a66 55%,#ffb0a7);box-shadow:0 0 12px #c51c37",
   [{transform:"rotate("+ang+"rad) scaleX(.02)",opacity:0},{transform:"rotate("+ang+"rad) scaleX(1)",opacity:1,offset:.7},{transform:"rotate("+ang+"rad) scaleX(.1)",opacity:0}],520);
  sound(180,.2,"sawtooth",.1,70);await wait(430);
  flash(D,"#ff455c",85*s,300);ring(D,"#ff9b9b",110*s,360);shake(T.e,13*s,330);debris(D,"#bd243a",9,s);
  noiseSafe(.2,.35);sound(85,.22,"square",.13,40);await wait(360);
 }finally{a.style.zIndex=old;a.style.transform=""}
};

/* ---------- Cero : tir rouge concentré ---------- */
async function cero(u,v,big){
 const a=uEl(u),T=targets(u,v);if(!a||!T.length)return;
 const A=center(a),Ps=T.map(x=>center(x.e)),s=scale(),mid={x:Ps.reduce((q,p)=>q+p.x,0)/Ps.length,y:Ps.reduce((q,p)=>q+p.y,0)/Ps.length};
 const dir=mid.x>=A.x?1:-1,origin={x:A.x+dir*A.w*.28,y:A.y-A.h*.05};
 const chargeTime=big?1250:850;
 await charge(a,origin,s,chargeTime,big?"#ff2525":"#ff4b32");
 const w=big?Math.min(innerWidth,innerHeight)*.16:Math.min(innerWidth,innerHeight)*.09;
 sound(big?65:95,.5,"sawtooth",big?.22:.14,35);noiseSafe(.45,big?.5:.32);
 a.animate([{transform:"none"},{transform:"translateX("+(dir*-12*s)+"px) scale(1.03)",offset:.2},{transform:"none"}],{duration:500});
 Ps.forEach((p,i)=>{
  const start={x:origin.x,y:origin.y};
  beam(start,p,big?"#ff1b12":"#ff4933",w,dur=big?760:570);
  flash(p,"#ff321e",big?210*s:135*s,big?700:480);
  ring(p,"#ffb05a",big?190*s:115*s,big?700:480);
  debris(p,"#ff4b26",big?18:10,s);
  shake(T[i].e,big?20*s:12*s,big?650:420);
 });
 if(big)screenFlash("#ff3a22",.58,420);
 await wait(big?850:620);
}
NV.mgCero=(u,v)=>cero(u,v,false);
NV.mgUlt=(u,v)=>cero(u,v,true);
})();