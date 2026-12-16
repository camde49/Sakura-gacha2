/* =====================================================================
   SANJI (Enies Lobby) — UR, booster Permanent
   Kit, passifs, Diable Jambe et animations dédiées.
   Chargé après Zoro et avant buffs.js dans loader-manifest.js.
   Illustration de transformation : assets/images/Sanjigpt.jpg
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||!NV||typeof mkU0!="function"||typeof hit!="function"||typeof doAct!="function"||!window.SOLO||typeof PS=="undefined")return;

const NAME="Sanji (Enies Lobby)";
const ART_DJ="sanjiDJ";
const {AL,FO,live,rnd,STK}=window.SOLO;
const CFG={crit:.40,baseHits:3,basePct:33,partyHits:20,partyPct:6,partyTargets:2,
 ultHits:10,ultPct:10,ultFinalPct:150,concasserPct:130,concasserPen:.20,
 statBuff:1.10,statBuffTurns:2,flameStacks:3,transformBuff:1.40,burnChance:.25,burnTurns:2};
const P=p=>Math.round(p*.6*100)/100;
const lg=s=>{if(typeof B!="undefined"&&B&&B.log)B.log.push(s)};
const Q=e=>{if(typeof B!="undefined"&&B)(B.fr=B.fr||[]).push(e)};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const isSanji=u=>!!(u&&u.n===NAME&&!u.isCl&&u.mv);
const FEMALE=new Set([
 "luna","sena","yunyun","chris","eris","darkness","wiz","aqua","megumin","wolbach",
 "frieren","serie","fern","flamme","ehre","laufen","kanne","lawine","methode","ubel","sense","edel",
 "nami","alvida","nico robin","robin","vivi","perona","boa hancock",
 "bulma","android 18","c18","videl","chi-chi","chichi",
 "haruno sakura","haruno sakura (pts)","sakura","ino yamanaka","tenten","hinata","tsunade","temari",
 "hatsune miku","kasane teto","mari ishida","hanekawa","akari shimizu","cha hae-in","esil radiru",
 "yoruichi","rukia","rukia kuchiki","orihime","rangiku","soi fon","unohana",
 "mai ishida","shizuka","hinata hyuga"
]);
function isFemale(u){
 if(!u)return false;
 if(u.isFemale===true||u.female===true||u.gender==="female"||u.gender==="f"||u.sex==="female"||u.sex==="f")return true;
 const n=String(u.n||"").trim().toLowerCase();
 return FEMALE.has(n)||FEMALE.has(n.replace(/\s*\([^)]*\)$/,""));
}
const BASE={k:0,t:"p",nm:"Anti manner kick course",pw:P(CFG.basePct),hits:CFG.baseHits,crit:CFG.crit,so:1,pre:1,
 vfx:"sanjiBase",sanjiPrimary:1,ds:"Inflige 3 coups de 33 % de l'attaque à 1 ennemi. Sanji enchaîne deux coups de pied puis un dernier coup ascendant qui propulse légèrement la cible."};
const PARTY={k:1,t:"p",nm:"Party table kick course",pw:P(CFG.partyPct),hits:CFG.partyHits,aoe:CFG.partyTargets,crit:CFG.crit,cd:3,so:1,pre:1,
 vfx:"sanjiParty",sanjiPrimary:1,ds:"Inflige 20 coups de 6 % de l'attaque à 2 ennemis. Sanji prend appui sur ses mains et tourne sur lui-même en balayant la zone de puissants coups de pied circulaires."};
const ULT={k:2,t:"p",nm:"Extra hachis",pw:P(CFG.ultPct),hits:CFG.ultHits,crit:CFG.crit,so:1,pre:1,
 vfx:"sanjiExtra",sanjiPrimary:1,sanjiUltimate:1,ds:"Inflige 10 coups de 10 % de l'attaque à 1 ennemi, puis 150 % de l'attaque à tous les ennemis. Sanji se propulse vers sa cible et l'écrase sous une rafale de coups de pied avant un puissant coup final."};
const ULT_FINAL={k:3,t:"p",nm:"Extra hachis — coup final",pw:P(CFG.ultFinalPct),aoe:6,crit:CFG.crit,so:1,pre:1,
 vfx:"sanjiFinal",sanjiPrimary:1,noTwo:1,ds:"Le coup final d'Extra hachis inflige 150 % de l'attaque à tous les ennemis."};
const CONCASSER={k:3,t:"p",nm:"Concasser",pw:P(CFG.concasserPct),pen:CFG.concasserPen,crit:CFG.crit,so:1,pre:1,
 vfx:"sanjiConcasser",sanjiConcasser:1,noTwo:1,ds:"Inflige 130 % de l'attaque et ignore 20 % de la défense. Sanji bondit au-dessus de sa cible avant de plonger pied en avant et d'écraser sa tête dans une onde de choc."};
const LOVE={k:0,t:"p",nm:"Je t'aime ! Ma chérie !",pw:P(1),crit:0,so:1,pre:1,
 vfx:"sanjiLove",sanjiLove:1,noTwo:1,ds:"Inflige 1 dégât. Sanji lance un ou deux petits cœurs vers la cible, incapable de frapper une femme."};

PS.psanji1=["Cœur ardent du cuisinier","40 % de chances de coup critique. Lorsqu'une attaque de Sanji inflige un coup critique, il augmente toutes ses stats de 10 % pendant 2 tours puis enchaîne automatiquement avec Concasser."];
PS.psanji2=["Diable Jambe","Lorsque Concasser inflige un coup critique, Sanji gagne 1 Flame Stack. À 3 Flame Stacks, il se transforme en Diable Jambe : toutes ses stats augmentent de 40 % de façon permanente et chacune de ses attaques a 25 % de chances de brûler sa cible pendant 2 tours."];
PS.psanji3=["Gentleman","Sanji refuse d'attaquer les personnages féminins. À la place, il utilise « Je t'aime ! Ma chérie ! », qui inflige 1 dégât et projette un ou deux cœurs."];

const _mkU0=mkU0;
mkU0=function(c,side,sh){
 const u=_mkU0.apply(this,arguments);
 if(u&&u.n===NAME&&u.mv&&u.mv[0]&&u.mv[1]&&u.mv[2]&&!u.sanjiKit){
  const cd=u.mv[1].cd;
  u.mv[0]={...BASE};u.mv[1]={...PARTY,cd:cd==null?PARTY.cd:cd};u.mv[2]={...ULT};
  u.ps=["psanji1","psanji2","psanji3"];
  u.sanjiKit=1;u.sanjiFlames=0;u.sanjiDemon=0;
 }
 return u;
};

function resetSanji(u){
 if(!isSanji(u))return;
 u.sanjiFlames=0;u.sanjiDemon=0;u.sanjiTransformPending=0;u.sanjiActionId=0;u.sanjiKit=1;
 delete u.artO;
}
if(typeof kzInit==="function"){
 const _kzInit=kzInit;
 kzInit=function(b){
  const r=_kzInit.apply(this,arguments);
  const battle=b||B;
  if(battle&&battle.P&&battle.E)[...battle.P,...battle.E].forEach(resetSanji);
  return r;
 };
}

/* Une attaque choisie sur une femme devient immédiatement le lancer de cœurs.
   Les femmes touchées par une attaque de zone sont également protégées dans hit(). */
const _doAct=doAct;
doAct=function(u,k,t){
 if(!isSanji(u)||k<0||k>2||!u.mv||!u.mv[k])return _doAct.apply(this,arguments);
 const original=u.mv[k];
 const woman=isFemale(t);
 const mv=woman?{...LOVE,k,cd:original.cd}:({...original});
 if(u.sanjiDemon&&!woman){mv.sanjiFire=1}
 u.mv[k]=mv;
 const battle=B;
 if(!woman&&battle){
  battle.sanjiAction=(battle.sanjiAction||0)+1;
  u.sanjiActionId=battle.sanjiAction;
  if(k===2&&mv.sanjiUltimate){
   Q({u,k:3,t,txt:u.n+" termine Extra hachis sur tous les ennemis !",
    mvx:{...ULT_FINAL,k:3,cd:0,auto:1,sanjiFire:!!mv.sanjiFire}});
  }
 }
 try{return _doAct.apply(this,arguments)}
 finally{u.mv[k]=original}
};

/* Critiques, bonus temporaires, Concasser et Flame Stacks. */
const _hit=hit;
hit=function(a,d,mv){
 if(isSanji(a)&&isFemale(d)){
  hit.ab=0;hit.crit=0;hit.dg=0;
  if(d&&d.hp>0){
   d.hp=Math.max(0,d.hp-1);d.fx="💗 −1";
   if(typeof dfx==="function")dfx(d,1,0,0);
  }
  if(typeof B!="undefined"&&B){B.ht=B.ht||new Set();B.ht.add(d)}
  if(a&&!(a.ut>0))a.ch=(a.ch||0)+1;
  if(d&&!(d.ut>0))d.ch=(d.ch||0)+1;
  if(typeof ko==="function"&&d&&d.hp<=0)ko(d);
  if(!mv.sanjiLove)Q({fn:()=>heartProjectile(a,d)});
  if(!mv.sanjiLove)lg(a.n+" lance un cœur à "+d.n+" au lieu de l'attaquer.");
  return 1;
 }
 const n=_hit.apply(this,arguments);
 const cr=hit.crit,dg=hit.dg,ab=hit.ab;
 if(isSanji(a)&&a.sanjiDemon&&mv&&mv.sanjiFire&&!dg&&d&&d.hp>0&&!isFemale(d)&&B){
  B.sanjiBurns=B.sanjiBurns||new WeakMap();
  let seen=B.sanjiBurns.get(d);if(!seen){seen=new Set();B.sanjiBurns.set(d,seen)}
  const burnKey=(a.sanjiActionId||0)+"|"+(mv.nm||"attaque");
  if(!seen.has(burnKey)){seen.add(burnKey);if(Math.random()<CFG.burnChance){d.brn=CFG.burnTurns;d.fx="🔥 Brûlé";lg("🔥 "+d.n+" est brûlé pendant "+CFG.burnTurns+" tours !")}}
 }
 if(isSanji(a)&&cr&&!dg&&mv&&mv.sanjiPrimary&&a.hp>0&&a.sanjiActionId&&B.sanjiCritAction!==a.sanjiActionId){
  B.sanjiCritAction=a.sanjiActionId;
  STK.forEach(k=>window.SOLO.addB(a,k,CFG.statBuff,CFG.statBuffTurns));
  a.fx="Toutes stats +10 %";
  lg("💥 "+a.n+" inflige un coup critique : toutes ses stats +10 % pendant 2 tours, puis Concasser !");
  if(d&&d.side!==a.side&&d.hp>0)Q({u:a,k:3,t:d,txt:a.n+" enchaîne automatiquement avec Concasser !",
   mvx:{...CONCASSER,k:3,cd:0,auto:1,sanjiFire:!!a.sanjiDemon}});
 }
 if(isSanji(a)&&cr&&!dg&&mv&&mv.sanjiConcasser){
  a.sanjiFlames=(a.sanjiFlames||0)+1;
  a.fx="🔥 Flame Stack "+a.sanjiFlames+"/"+CFG.flameStacks;
  lg("🔥 "+a.n+" réussit un coup critique avec Concasser : Flame Stack "+a.sanjiFlames+"/"+CFG.flameStacks+".");
  if(a.sanjiFlames>=CFG.flameStacks&&!a.sanjiDemon&&!a.sanjiTransformPending){
   a.sanjiTransformPending=1;
   Q({fn:()=>transformSanji(a)});
  }
 }
 hit.crit=cr;hit.dg=dg;hit.ab=ab;return n;
};

async function transformSanji(u){
 const battle=B;
 if(!isSanji(u)||u.hp<=0||u.sanjiDemon)return;
 await NV.sanjiTransform(u);
 if(B!==battle||u.hp<=0)return;
 u.sanjiDemon=1;u.sanjiTransformPending=0;u.fst=u.fst||{};
 STK.forEach(k=>{u.fst[k]=(u.fst[k]||1)*CFG.transformBuff});
 u.artO=ART_DJ;u.fx="🔥 Diable Jambe";
 lg("🔥 "+u.n+" s'éveille au Diable Jambe : toutes ses stats +40 % et ses attaques peuvent brûler !");
 try{if(typeof rb==="function")rb();else if(typeof render==="function")render()}catch(e){console.error("[sanji] rafraîchissement",e)}
}

/* ---------- Animations : carte animée, impacts et flammes dessinés en DOM ---------- */
function center(el){
 const r=el.getBoundingClientRect();
 return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height};
}
function context(u,v,allowWomen){
 const a=uEl(u);if(!a)return null;
 const ts=FO(u).filter(x=>x.va===v&&(allowWomen||!isFemale(x))).map(x=>({u:x,e:uEl(x)})).filter(x=>x.e);
 if(!ts.length)return null;
 return{a,A:center(a),ts,s:Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620))};
}
function ring(p,color,size,dur){
 const e=document.createElement("div");
 e.style.cssText="position:fixed;left:"+(p.x-size/2)+"px;top:"+(p.y-size/2)+"px;width:"+size+"px;height:"+size+"px;border:3px solid "+color+";border-radius:50%;box-shadow:0 0 18px "+color+";pointer-events:none;z-index:9200";
 document.body.appendChild(e);
 const a=e.animate([{transform:"scale(.12)",opacity:.95},{transform:"scale(1.65)",opacity:0}],{duration:dur,easing:"ease-out"});
 a.onfinish=()=>e.remove();
}
function slash(p,q,color,width,dur){
 const dx=q.x-p.x,dy=q.y-p.y,len=Math.hypot(dx,dy);
 const e=document.createElement("div");
 e.style.cssText="position:fixed;left:"+p.x+"px;top:"+p.y+"px;width:"+len+"px;height:"+width+"px;transform-origin:0 50%;transform:rotate("+Math.atan2(dy,dx)+"rad) scaleX(.05);background:linear-gradient(90deg,transparent,#fff 18%,"+color+" 52%,transparent);filter:drop-shadow(0 0 7px "+color+");pointer-events:none;z-index:9201;border-radius:99px";
 document.body.appendChild(e);
 const a=e.animate([{transform:"rotate("+Math.atan2(dy,dx)+"rad) scaleX(.05)",opacity:0},{transform:"rotate("+Math.atan2(dy,dx)+"rad) scaleX(1)",opacity:1,offset:.35},{transform:"rotate("+Math.atan2(dy,dx)+"rad) scaleX(1.1)",opacity:0}],{duration:dur,easing:"ease-out"});
 a.onfinish=()=>e.remove();
}
function fireBurst(p,size,dur){
 const e=document.createElement("div");
 e.style.cssText="position:fixed;left:"+(p.x-size/2)+"px;top:"+(p.y-size/2)+"px;width:"+size+"px;height:"+size+"px;border-radius:50%;pointer-events:none;z-index:9200;background:conic-gradient(from 0deg,transparent 0 8%,rgba(255,60,0,.9) 12%,rgba(255,190,35,.95) 19%,transparent 28%,rgba(255,65,0,.85) 42%,rgba(255,190,35,.9) 51%,transparent 60%,rgba(255,65,0,.9) 76%,transparent 88%);filter:blur(3px) drop-shadow(0 0 12px #ff5b12)";
 document.body.appendChild(e);
 const a=e.animate([{transform:"scale(.25) rotate(0deg)",opacity:0},{transform:"scale(1) rotate(300deg)",opacity:.95,offset:.35},{transform:"scale(1.5) rotate(720deg)",opacity:0}],{duration:dur,easing:"ease-out"});
 a.onfinish=()=>e.remove();
}
function shake(el,amp,dur){
 if(!el)return;
 const frames=[];
 for(let i=0;i<8;i++)frames.push({transform:"translate("+((i%2?1:-1)*amp*(1-i/9))+"px,"+((i%3-1)*amp*.35)+"px)"});
 frames.push({transform:"none"});
 el.animate(frames,{duration:dur});
}
function fireIfNeeded(u,p,s){
 if(u&&u.sanjiDemon){fireBurst(p,105*s,520);ring(p,"#ff6a19",80*s,520)}
}
async function dash(a,A,T,dur,rot){
 const dx=T.x-A.x,dy=T.y-A.y;
 const an=a.animate([{transform:"translate(0,0) scale(1)"},{transform:"translate("+(dx*.78)+"px,"+(dy*.78)+"px) rotate("+rot+"deg) scale(1.08)",offset:.72},{transform:"translate(0,0) rotate(0deg) scale(1)"}],{duration:dur,easing:"cubic-bezier(.3,0,.2,1)"});
 try{await an.finished}catch(e){}
}
function makeLove(p,q){
 const count=Math.random()<.5?1:2;
 for(let i=0;i<count;i++){
  const h=document.createElement("div"),dx=q.x-p.x,dy=q.y-p.y;
  h.textContent="♥";h.style.cssText="position:fixed;left:"+(p.x-12+i*12)+"px;top:"+(p.y-12-i*7)+"px;font-size:30px;color:#ff6bb5;text-shadow:0 0 12px #ff2f96;pointer-events:none;z-index:9300";
  document.body.appendChild(h);
  const an=h.animate([{transform:"translate(0,0) scale(.3) rotate(-20deg)",opacity:0},{transform:"translate("+(dx*.45)+"px,"+(dy*.45)+"px) scale(1.3) rotate(18deg)",opacity:1,offset:.45},{transform:"translate("+dx+"px,"+dy+"px) scale(.7) rotate(35deg)",opacity:0}],{duration:650+i*100,easing:"ease-out"});
  an.onfinish=()=>h.remove();
 }
}
function heartProjectile(u,d){
 const a=uEl(u),te=uEl(d);if(!a||!te)return;
 const A=center(a),T=center(te);makeLove(A,T);ring(T,"#ff9bce",46,480);
}
NV.sanjiLove=async function(u,v){
 const c=context(u,v,true);if(!c)return;
 const T=center(c.ts[0].e);
 makeLove(c.A,T);ring(T,"#ff9bce",46*c.s,480);
 const dx=T.x-c.A.x,dy=T.y-c.A.y;
 c.a.animate([{transform:"none"},{transform:"translate("+(-dx*.06)+"px,"+(-dy*.06)+"px) rotate(-5deg)",offset:.3},{transform:"none"}],{duration:500});
 try{tone(1050,0,.18,"sine",.07,1500);tone(1320,.12,.2,"sine",.06,1800)}catch(e){}
 await wait(520);
};
NV.sanjiBase=async function(u,v){
 const c=context(u,v,false);if(!c)return;
 const T=center(c.ts[0].e);
 c.a.style.zIndex=10;
 for(let i=0;i<3;i++){
  await dash(c.a,c.A,T,260,i===2?-18:12);
  const p={x:T.x+(i-1)*12*c.s,y:T.y+(i===2?-20:8)*c.s};
  slash({x:p.x-45*c.s,y:p.y+25*c.s},{x:p.x+45*c.s,y:p.y-25*c.s},u.sanjiDemon?"#ff6a18":"#ffe0a6",10*c.s,240);
  ring(p,u.sanjiDemon?"#ff6a18":"#fff0c9",48*c.s,260);shake(c.ts[0].e,7*c.s,190);fireIfNeeded(u,p,c.s);
  try{sfxSwing();sfxThwack();tone(170+i*45,0,.12,"triangle",.09,420)}catch(e){}
  await wait(175);
 }
 c.a.style.zIndex="";
};
NV.sanjiParty=async function(u,v){
 const c=context(u,v,false);if(!c)return;
 const targets=c.ts.slice(0,CFG.partyTargets);if(!targets.length)return;
 const mid={x:targets.reduce((n,x)=>n+center(x.e).x,0)/targets.length,y:targets.reduce((n,x)=>n+center(x.e).y,0)/targets.length};
 const dx=mid.x-c.A.x,dy=mid.y-c.A.y;
 const wind=document.createElement("div");
 const size=Math.max(150,Math.min(innerWidth,innerHeight)*.48);
 wind.style.cssText="position:fixed;left:"+(mid.x-size/2)+"px;top:"+(mid.y-size/2)+"px;width:"+size+"px;height:"+size+"px;border-radius:50%;pointer-events:none;z-index:9198;opacity:0;background:repeating-conic-gradient(from 0deg,transparent 0deg 9deg,rgba(210,240,255,.0) 9deg 13deg,rgba(220,245,255,.8) 13deg 14deg,transparent 14deg 23deg);mask-image:radial-gradient(circle,transparent 0 24%,#000 29% 42%,transparent 68%);filter:drop-shadow(0 0 9px rgba(170,220,255,.85))";
 document.body.appendChild(wind);
 c.a.style.zIndex=10;fireIfNeeded(u,c.A,c.s);
 const approach=c.a.animate([{transform:"translate(0,0) scale(1)"},{transform:"translate("+dx*.82+"px,"+dy*.82+"px) scale(1.1)"}],{duration:420,easing:"cubic-bezier(.15,.8,.2,1)",fill:"forwards"});
 const spin=wind.animate([{transform:"rotate(0deg) scale(.65)",opacity:0},{transform:"rotate(220deg) scale(1)",opacity:.95,offset:.35},{transform:"rotate(560deg) scale(1.12)",opacity:.85},{transform:"rotate(900deg) scale(1.35)",opacity:0}],{duration:2200,easing:"linear"});
 const cardSpin=c.a.animate([{transform:"translate("+dx*.82+"px,"+dy*.82+"px) rotate(0deg) scale(1.1)"},{transform:"translate("+dx*.82+"px,"+dy*.82+"px) rotate(720deg) scale(1.14)",offset:.5},{transform:"translate("+dx*.82+"px,"+dy*.82+"px) rotate(1440deg) scale(1.06)"}],{duration:2100,easing:"linear",delay:410});
 ring(mid,u.sanjiDemon?"#ff641c":"#dff5ff",210*c.s,1100);ring(mid,"#fff",145*c.s,900);
 try{
  await approach.finished.catch(()=>{});
  for(let i=0;i<CFG.partyHits;i++){
   const z=targets[i%targets.length],p=center(z.e),ang=i*Math.PI*.72;
   slash({x:p.x-Math.cos(ang)*65*c.s,y:p.y-Math.sin(ang)*65*c.s},{x:p.x+Math.cos(ang)*65*c.s,y:p.y+Math.sin(ang)*65*c.s},u.sanjiDemon?"#ff6a18":"#dff5ff",9*c.s,190);
   if(i%2===0)shake(z.e,6*c.s,140);
   if(i%2===0){const wp={x:mid.x+Math.cos(ang)*48*c.s,y:mid.y+Math.sin(ang)*48*c.s};slash({x:wp.x-45*c.s,y:wp.y+12*c.s},{x:wp.x+45*c.s,y:wp.y-12*c.s},"rgba(220,245,255,.95)",5*c.s,230)}
   if(u.sanjiDemon&&i%3===0)fireIfNeeded(u,p,c.s);
   try{if(i%2===0)sfxThwack();else sfxSwing();tone(240+i*13,0,.07,"triangle",.045,620)}catch(e){}
   await wait(72);
  }
  await cardSpin.finished.catch(()=>{});
 }finally{
  try{approach.cancel();cardSpin.cancel();spin.cancel()}catch(e){}
  wind.remove();c.a.style.zIndex="";c.a.style.transform="";
 }
};
NV.sanjiExtra=async function(u,v){
 const c=context(u,v,false);if(!c)return;
 const z=c.ts[0],T=center(z.e);c.a.style.zIndex=10;
 for(let i=0;i<CFG.ultHits;i++){
  const p={x:T.x+(Math.random()-.5)*60*c.s,y:T.y+(Math.random()-.5)*50*c.s};
  slash({x:p.x-38*c.s,y:p.y+24*c.s},{x:p.x+38*c.s,y:p.y-24*c.s},u.sanjiDemon?"#ff5b13":"#fff0ce",9*c.s,160);
  if(i%2===0)shake(z.e,6*c.s,120);
  if(u.sanjiDemon&&i%2===0)fireIfNeeded(u,p,c.s);
  try{sfxThwack();tone(180+i*22,0,.06,"sawtooth",.05,700)}catch(e){}
  if(i%2===0)await dash(c.a,c.A,T,125,i%4?8:-8);else await wait(55);
 }
 ring(T,u.sanjiDemon?"#ff5b13":"#fff",180*c.s,500);c.a.style.zIndex="";
};
NV.sanjiFinal=async function(u,v){
 const c=context(u,v,false);if(!c)return;
 const targets=c.ts,T=targets[0]&&center(targets[0].e);if(!T)return;
 c.a.style.zIndex=10;await dash(c.a,c.A,T,420,24);
 targets.forEach(z=>{const p=center(z.e);ring(p,u.sanjiDemon?"#ff641c":"#fff0b5",155*c.s,720);fireIfNeeded(u,p,c.s);shake(z.e,14*c.s,420)});
 fireBurst(T,280*c.s,720);ring(T,"#fff",250*c.s,700);
 try{noise(0,.6,.35);sfxThwack();tone(75,0,.45,"sawtooth",.18,30)}catch(e){}
 await wait(650);c.a.style.zIndex="";
};
NV.sanjiConcasser=async function(u,v){
 const c=context(u,v,false);if(!c)return;
 const z=c.ts[0],T=center(z.e),lift={x:c.A.x,y:c.A.y-105*c.s};
 c.a.style.zIndex=10;
 c.a.animate([{transform:"none"},{transform:"translate(0,-105px) scale(1.08)",offset:.45},{transform:"translate("+((T.x-c.A.x)*.8)+"px,"+((T.y-c.A.y)*.8-120*c.s)+"px) scale(1.12)"}],{duration:650,easing:"ease-out"});
 ring(lift,u.sanjiDemon?"#ff5b13":"#fff0c4",95*c.s,480);fireIfNeeded(u,lift,c.s);
 await wait(650);
 c.a.animate([{transform:"translate("+((T.x-c.A.x)*.8)+"px,"+((T.y-c.A.y)*.8-120*c.s)+"px) scale(1.12)"},{transform:"translate("+((T.x-c.A.x)*.82)+"px,"+((T.y-c.A.y)*.82)+"px) rotate(12deg) scale(1.18,.88)"}],{duration:250,easing:"ease-in",fill:"forwards"});
 slash({x:T.x-90*c.s,y:T.y-20*c.s},{x:T.x+90*c.s,y:T.y+20*c.s},u.sanjiDemon?"#ff5b13":"#fff",18*c.s,300);
 await wait(250);fireBurst(T,245*c.s,720);ring(T,"#fff",220*c.s,700);ring(T,"#ff8b38",170*c.s,620);shake(z.e,20*c.s,650);
 try{noise(0,.7,.5);sfxThwack();tone(60,0,.65,"square",.2,25)}catch(e){}
 await wait(650);
 c.a.animate([{transform:"translate("+((T.x-c.A.x)*.82)+"px,"+((T.y-c.A.y)*.82)+"px) rotate(12deg) scale(1.18,.88)"},{transform:"none"}],{duration:420,easing:"ease-out"});
 c.a.style.zIndex="";
};
NV.sanjiTransform=async function(u){
 const a=uEl(u);if(!a)return;
 const A=center(a),size=Math.max(A.w,A.h)*2.5;
 const tornado=document.createElement("div");
 tornado.style.cssText="position:fixed;left:"+(A.x-size/2)+"px;top:"+(A.y-size/2)+"px;width:"+size+"px;height:"+size+"px;border-radius:50%;pointer-events:none;z-index:9400;background:conic-gradient(from 0deg,transparent 0 12%,rgba(255,55,0,.95) 17%,rgba(255,180,25,.9) 24%,transparent 32%,rgba(255,65,0,.9) 46%,rgba(255,205,45,.95) 55%,transparent 64%,rgba(255,65,0,.9) 78%,transparent 88%);filter:blur(4px) drop-shadow(0 0 20px #ff4b08)";
 document.body.appendChild(tornado);
 const spin=a.animate([{transform:"rotateY(0deg) rotate(0deg) scale(1)"},{transform:"rotateY(900deg) rotate(1080deg) scale(.82)",offset:.45},{transform:"rotateY(1800deg) rotate(2160deg) scale(1.08)"}],{duration:1900,easing:"cubic-bezier(.2,.8,.2,1)"});
 const tw=tornado.animate([{transform:"scale(.1) rotate(0deg)",opacity:0},{transform:"scale(1) rotate(540deg)",opacity:1,offset:.55},{transform:"scale(1.25) rotate(1080deg)",opacity:0}],{duration:1900,easing:"ease-in-out"});
 ring(A,"#ff5a0a",size*.55,1400);fireBurst(A,size*.8,1500);
 try{noise(0,1.1,.55);tone(80,0,1.5,"sawtooth",.12,900);tone(120,.15,1.3,"triangle",.1,1200)}catch(e){}
 await Promise.all([spin.finished.catch(()=>{}),tw.finished.catch(()=>{})]);
 tornado.remove();
};
Object.assign(NV,{sanjiBase:NV.sanjiBase,sanjiParty:NV.sanjiParty,sanjiExtra:NV.sanjiExtra,sanjiFinal:NV.sanjiFinal,sanjiConcasser:NV.sanjiConcasser,sanjiLove:NV.sanjiLove,sanjiTransform:NV.sanjiTransform});

/* Illustration de la forme éveillée et effets de feu permanents sur la carte. */
const style=document.createElement("style");
style.id="sanji-enies-lobby-style";
style.textContent=".sanjiDJ{background-image:url(assets/images/Sanjigpt.jpg)!important;background-size:cover!important;background-position:center 24%!important;filter:drop-shadow(0 0 8px rgba(255,85,12,.9))}.sanjiDJ:after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(0deg,rgba(255,65,0,.32),transparent 58%,rgba(255,170,35,.12));mix-blend-mode:screen;animation:sanjiDjPulse 1.1s ease-in-out infinite alternate}@keyframes sanjiDjPulse{from{opacity:.45}to{opacity:1}}";
document.head.appendChild(style);

/* Le panneau « Formes » reprend aussi l'illustration et les bonus du Diable Jambe. */
window.FORMVIEW=window.FORMVIEW||{};
window.FORMVIEW[NAME]=[{n:"Diable Jambe",apply:P0=>{
 P0.artO=ART_DJ;P0.fst=P0.fst||{};
 STK.forEach(k=>{P0.fst[k]=(P0.fst[k]||1)*CFG.transformBuff});
 P0.mv[0]={...P0.mv[0],sanjiFire:1,vfx:"sanjiBase"};
 P0.mv[1]={...P0.mv[1],sanjiFire:1,vfx:"sanjiParty"};
 P0.mv[2]={...P0.mv[2],sanjiFire:1,vfx:"sanjiExtra"};
 }}];
window.SANJI_ENIES_LOBBY={CFG,isFemale};
})();
