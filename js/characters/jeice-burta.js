/* JEICE & BURTA — kits, passifs et Tag fusionné.
   Chargement après ginyu.js. La fusion est une carte temporaire non obtenable au gacha. */
(function(){
"use strict";
if(typeof KITS==="undefined"||typeof POOL==="undefined"||typeof PS==="undefined"||!window.SOLO)return;
const jeice=POOL.find(c=>c.n==="Jeice"),burta=POOL.find(c=>c.n==="Burta"||c.n==="Burter");
if(!jeice||!burta)return;
const {AL,FO,live,rnd}=window.SOLO;
const P=p=>Math.round(p*.6),FUSED="Jeice et Burter",TAG_TURNS=3;
const lg=s=>{if(B)B.log.push(s)},Q=e=>{(B.fr=B.fr||[]).push(e)};
const STK=window.SOLO.STK||["atk","spa","def","sdf","spd"];
const mate=u=>live(AL(u)).find(x=>x!==u&&((u.n==="Jeice"&&/^(Burta|Burter)$/.test(x.n))||((u.n==="Burta"||u.n==="Burter")&&x.n==="Jeice"))&&!x.isCl);
const isPair=u=>u&&(u.n==="Jeice"||u.n==="Burta"||u.n==="Burter"||u.n===FUSED);
const CFG={tagTurns:TAG_TURNS,fuseBonus:1.5};
PS.pjce=["Force de frappe","Au début du combat : +150 % d’attaque spéciale. Ce bonus diminue de 15 points à chaque tour."];
PS.pbur=["Le plus rapide","Gagne +20 % de vitesse à chaque tour. La première immobilisation subie est annulée."];
PS.pjb=["Duo de choc","À chaque tour : +20 % de vitesse et +10 % d’attaque spéciale. Immunisé à la première immobilisation subie."];
const jeiceMoves=[
 {k:0,t:"p",nm:"Coup de poing",pw:P(100),so:1,pre:1,vfx:"jbPunch",ds:"Inflige 100 % de l’attaque à 1 ennemi"},
 {k:1,t:"s",nm:"Pose spécial Jeice",cd:3,so:1,pre:1,sup:1,self:1,jb:"jeicePose",vfx:"jbPose",ds:"La prochaine attaque de Jeice inflige 100 % de dégâts supplémentaires"},
 {k:2,t:"s",nm:"Crusher Ball",pw:P(300),so:1,pre:1,vfx:"jbCrusher",ds:"Inflige 300 % de l’attaque spéciale à 1 ennemi"}
];
const burtaMoves=[
 {k:0,t:"p",nm:"Coup rapide",pw:P(100),so:1,pre:1,vfx:"jbPunch",ds:"Inflige 100 % de l’attaque à 1 ennemi"},
 {k:1,t:"s",nm:"Pose spécial Burter",cd:3,so:1,pre:1,sup:1,self:1,jb:"burtaPose",vfx:"jbPose",ds:"Augmente son attaque selon sa vitesse actuelle, jusqu’à +100 %"},
 {k:2,t:"p",nm:"High speed rush",pw:P(250),so:1,pre:1,vfx:"jbRush",ds:"Inflige 250 % de l’attaque à 1 ennemi"}
];
const TAG={k:4,t:"s",nm:"Tag",so:1,sup:1,self:1,fa:"jbFuse",sm:"prêt",ds:"Après 3 tours passés ensemble avec Jeice et Burta : fusionne en une seule carte spéciale"};
KITS.Jeice={mh:jeice.h*20,atk:jeice.a*20,spa:jeice.a*20,def:55,sdf:55,spd:65,ps:["pjce"],mv:[...jeiceMoves,null,{...TAG}]};
KITS[burta.n]={mh:burta.h*20,atk:burta.a*20,spa:55,def:55,sdf:55,spd:burta.a*20,ps:["pbur"],mv:[...burtaMoves,null,{...TAG}]};
jeice.kit=1;burta.kit=1;
const fusedMoves=[
 {k:0,t:"p",nm:"Assaut synchronisé",pw:P(160),so:1,pre:1,vfx:"jbCombo",ds:"Jeice et Burta frappent ensemble : inflige 160 % de l’attaque à 1 ennemi"},
 {k:1,t:"s",nm:"Vitesse écarlate",so:1,pre:1,sup:1,self:1,jb:"fusedPose",vfx:"jbPose",ds:"Augmente son attaque et sa vitesse de 40 % pendant 3 tours"},
 {k:2,t:"s",nm:"Crusher Meteor",pw:P(360),aoe:2,so:1,pre:1,vfx:"jbMeteor",ds:"Jeice et Burta combinent leurs attaques : inflige 360 % de l’attaque spéciale à 2 ennemis"}
];
KITS[FUSED]={mh:110,atk:90,spa:100,def:65,sdf:65,spd:110,ps:["pjb"],mv:fusedMoves};
const SPC={n:FUSED,e:"💥",r:"SR",a:5,h:5,b:jeice.b,kit:1,s:""};
if(typeof ART!=="undefined")ART[FUSED]={n:"PermFuseJB",s:"PermFuseJB"};
const style=document.createElement("style");style.id="jeice-burta-fusion-css";
style.textContent=".PermFuseJB{background-image:url(assets/images/PermFuseJB.webp)}";
document.head.appendChild(style);
const _mkU=mkU;
mkU=function(c,side,sh){const u=_mkU.apply(this,arguments);
 if(c.n==="Jeice"||c.n==="Burta"||c.n==="Burter"||c.n===FUSED){
  u.fbf=u.fbf||[];u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd};u.jbTurns=0;u.jbImmune=1;
 }
 return u};
function mult(u,k,m){u.fst=u.fst||{};u.fst[k]=(u.fst[k]||1)*m}
function fuseOK(u){const r=mate(u);return !!(r&&u.hp>0&&r.hp>0&&!u.isCl&&!r.isCl&&!(u.imm>0)&&!(r.imm>0)&&(u.jbTurns||0)>=TAG_TURNS)}
function fuse(u){const b=B,A=AL(u),r=mate(u);if(!r)return null;
 const F=mkU(SPC,u.side,u.sh),M=CFG.fuseBonus;
 for(const k of["mh","atk","spa","def","sdf","spd"])F[k]=Math.round(((u[k]+r[k])/2)*M);
 F.hp=F.mh;F.need=Math.round((u.need+r.need)/2);F.ndr=F.need/F.mh;F.ch=Math.min(F.need,Math.round(((u.ch||0)+(r.ch||0))/2));
 F.fbf=[];F.o={atk:F.atk,spa:F.spa,def:F.def,sdf:F.sdf,spd:F.spd};F.jbTurns=0;F.jbImmune=1;
 A[A.indexOf(u)]=F;A.splice(A.indexOf(r),1);
 [u,r].forEach(x=>{x.hp=0;x.dead=1;x.fused=1;x.rmv=1});
 if(b.order){const i=b.order.indexOf(u);if(i>=0)b.order[i]=F;else b.order.push(F)}
 lg("💥 Jeice et Burta fusionnent ! Leur puissance et leur vitesse sont réunies dans une seule carte.");
 return F}
async function runFuse(u){const b=B;if(!fuseOK(u)||b.busy)return;b.busy=1;
 try{await fxFuse(u,mate(u));if(B!==b||b.over)return;const F=fuse(u);if(F){b.cur=F;b.info=F;rb();await fxFuseEnd(F)}}catch(e){console.error("[Jeice/Burta] fusion",e)}finally{if(B===b)b.busy=0;rb()}}
const _av=av;
av=function(u){const a=_av.apply(this,arguments);try{if(u&&u.mv&&u.mv[4]&&u.mv[4].fa==="jbFuse"&&fuseOK(u)&&!a.includes(4))a.push(4)}catch(e){}return a};
const _btMove=btMove;
btMove=function(k){const b=B;if(k===4&&b&&b.cur&&b.cur.mv&&b.cur.mv[4]&&b.cur.mv[4].fa==="jbFuse"){if(!b.res||b.over||b.busy||!av(b.cur).includes(4))return;sfx("click");runFuse(b.cur);return}return _btMove.apply(this,arguments)};
const _btAI=btAI;
btAI=function(u){if(u&&u.mv&&u.mv[4]&&u.mv[4].fa==="jbFuse"&&fuseOK(u)){Q({fn:()=>runFuse(u)});return}return _btAI.apply(this,arguments)};
const _kzInit=kzInit;
kzInit=function(b){_kzInit.apply(this,arguments);
 for(const u of [...b.P,...b.E]){
  if(u.n==="Jeice"){mult(u,"spa",2.5);u.jbSpaDrop=0;u.jbImmune=0;u.fx="✨ ATQ spé +150 %";lg("⭐ Jeice commence le combat avec +150 % d’attaque spéciale.")}
  if(u.n==="Burta"||u.n==="Burter")u.jbImmune=1;
 }};
const _kzTick=kzTick;
kzTick=function(){const b=B,r=_kzTick.apply(this,arguments);if(!b||B!==b)return r;
 for(const u of live([...b.P,...b.E])){
  if(u.n==="Jeice"){
   u.jbSpaDrop=Math.min(10,(u.jbSpaDrop||0)+1);
   u.fst=u.fst||{};u.fst.spa=Math.max(1,2.5-.15*u.jbSpaDrop);
   u.fx="✨ ATQ spé "+Math.round((u.fst.spa-1)*100)+" %";
  }
  if(u.n==="Burta"||u.n==="Burter"){mult(u,"spd",1.2);u.fx="💨 Vitesse +20 %"}
  if(u.n===FUSED){mult(u,"spd",1.2);mult(u,"spa",1.1)}
  if(u.mv&&u.mv[4]&&u.mv[4].fa==="jbFuse"&&mate(u))u.jbTurns=Math.min(TAG_TURNS,(u.jbTurns||0)+1);
  if(u.jbImmune&&u.imm>0){u.imm=0;u.jbImmune=0;u.fx="🛡️ Immobilisation annulée";lg(u.n+" annule sa première immobilisation !")}
 }
 return r};
const _doAct=doAct;
doAct=function(u,k,t){const mv=u&&u.mv&&u.mv[k];if(!mv||!mv.jb)return _doAct.apply(this,arguments);
 if(mv.jb==="jeicePose"){if(mv.cd!=null)u.cd=mv.cd;u.jbNext=1;u.vs=mv.vfx;u.va=mv.vfx;B.la={u,mv};lg("⭐ Jeice prépare sa prochaine attaque : dégâts +100 %");return}
 if(mv.jb==="burtaPose"){if(mv.cd!=null)u.cd=mv.cd;const bonus=Math.min(100,Math.max(0,Math.round(u.spd)));mult(u,"atk",1+bonus/100);u.vs=mv.vfx;u.va=mv.vfx;B.la={u,mv};u.fx="🌀 ATQ +"+bonus+" %";lg("💨 Burta augmente son attaque de "+bonus+" % selon sa vitesse.");return}
 if(mv.jb==="fusedPose"){for(const k of["atk","spd"])window.SOLO.addB?window.SOLO.addB(u,k,1.4,3):((u.fbf=u.fbf||[]).push({k,m:1.4,t:3}));u.vs=mv.vfx;u.va=mv.vfx;B.la={u,mv};lg("⚡ Jeice et Burta : ATQ et vitesse +40 % pendant 3 tours");return}
 return _doAct.apply(this,arguments)};
const _hit=hit;
hit=function(a,d,mv){if(a&&a.jbNext&&mv&&a.n==="Jeice"){const old=mv.pw;mv.pw=Math.round(old*2);try{return _hit.apply(this,arguments)}finally{mv.pw=old;a.jbNext=0;lg("⭐ La prochaine attaque renforcée de Jeice est consommée.")}}return _hit.apply(this,arguments)};
function fxNode(x,y,css,frames,dur,html){const e=document.createElement("div");e.style.cssText="position:fixed;pointer-events:none;z-index:9000;left:"+x+"px;top:"+y+"px;"+css;e.innerHTML=html||"";document.body.appendChild(e);e.animate(frames,{duration:dur,fill:"both",easing:"ease-out"}).onfinish=()=>e.remove();return e}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
async function fxFuse(a,b){if(window.JEIBUR_FX)return window.JEIBUR_FX.fuse(a,b);const x=uEl(a),y=uEl(b);if(!x||!y)return;const A=ctr(x),C=ctr(y),M={x:(A.x+C.x)/2,y:(A.y+C.y)/2};
 fxNode(0,0,"width:100vw;height:100vh;background:#16001dcc",[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.8},{opacity:0}],1800);
 for(const [e,p] of [[x,A],[y,C]])e.animate([{transform:"none"},{transform:"translate("+(M.x-p.x)+"px,"+(M.y-p.y)+"px) scale(1.2)",offset:.65},{transform:"translate("+(M.x-p.x)+"px,"+(M.y-p.y)+"px) scale(.1)",opacity:0}],{duration:1450,fill:"both",easing:"ease-in-out"});
 fxNode(M.x,M.y,"width:300px;height:300px;border-radius:50%;background:radial-gradient(#fff,#ff4141 30%,#258dff 55%,transparent 72%);box-shadow:0 0 90px #fff",[{transform:"translate(-50%,-50%) scale(.1)",opacity:0},{transform:"translate(-50%,-50%) scale(1.5)",opacity:1,offset:.65},{transform:"translate(-50%,-50%) scale(2)",opacity:0}],1500);
 await wait(1450)}
async function fxFuseEnd(F){if(window.JEIBUR_FX)return window.JEIBUR_FX.fuseEnd(F);const e=uEl(F);if(!e)return;const p=ctr(e);fxNode(p.x,p.y,"width:380px;height:380px;border-radius:50%;background:radial-gradient(#fff,#ff4646 35%,#287dff 58%,transparent 72%);box-shadow:0 0 80px #fff",[{transform:"translate(-50%,-50%) scale(.2)",opacity:0},{transform:"translate(-50%,-50%) scale(1.5)",opacity:1,offset:.4},{transform:"translate(-50%,-50%) scale(2)",opacity:0}],1000);e.animate([{transform:"scale(.4)",opacity:0},{transform:"scale(1.2)",opacity:1,offset:.5},{transform:"none"}],{duration:850});await wait(850)}

/* Effets 2D des attaques : rouge pour Jeice, bleu pour Burta, violet pour leur duo. */
if(typeof NV!=="undefined"){
 const fxTargets=(u,key)=>FO(u).filter(z=>z.va===key&&z.hp>0).map(z=>uEl(z)).filter(Boolean);
 const center=e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}};
 const burst=(p,color,size=150)=>fxNode(p.x,p.y,"width:"+size+"px;height:"+size+"px;border-radius:50%;background:radial-gradient(#fff,"+color+" 42%,transparent 72%);box-shadow:0 0 32px "+color,
  [{transform:"translate(-50%,-50%) scale(.15)",opacity:0},{transform:"translate(-50%,-50%) scale(1.3)",opacity:1,offset:.35},{transform:"translate(-50%,-50%) scale(1.8)",opacity:0}],620);
 const poseFX=async(u,color,label)=>{const e=uEl(u);if(!e)return;const p=center(e);
  burst(p,color,250);fxNode(p.x,p.y,"width:330px;height:330px;border-radius:50%;border:5px solid "+color+";box-shadow:0 0 35px "+color,
   [{transform:"translate(-50%,-50%) scale(.2)",opacity:0},{transform:"translate(-50%,-50%) scale(1.2)",opacity:1,offset:.35},{transform:"translate(-50%,-50%) scale(1.5)",opacity:0}],1000);
  e.animate([{transform:"none"},{transform:"scale(1.2) rotate(-5deg)",offset:.25},{transform:"scale(1.15) rotate(4deg)",offset:.65},{transform:"none"}],{duration:950});
  fxNode(p.x,p.y-95,"font:900 28px system-ui;color:#fff;text-shadow:0 0 14px "+color+";white-space:nowrap",
   [{transform:"translate(-50%,-50%) scale(.4)",opacity:0},{transform:"translate(-50%,-50%) scale(1.2)",opacity:1,offset:.3},{transform:"translate(-50%,-70%) scale(1)",opacity:0}],1100,label);
  await wait(850)};
 const attackFX=async(u,key,color,label,wide=false)=>{const a=uEl(u),T=fxTargets(u,key);if(!a||!T.length)return;const A=center(a);
  for(const t of T){const p=center(t),dx=p.x-A.x,dy=p.y-A.y,d=Math.hypot(dx,dy)||1;
   fxNode(A.x,A.y,"width:"+d+"px;height:"+(wide?62:28)+"px;transform-origin:0 50%;border-radius:40px;background:linear-gradient(transparent,"+color+",#fff,"+color+",transparent);box-shadow:0 0 24px "+color,
    [{transform:"rotate("+Math.atan2(dy,dx)+"rad) scaleX(.05)",opacity:0},{transform:"rotate("+Math.atan2(dy,dx)+"rad) scaleX(1)",opacity:1,offset:.25},{transform:"rotate("+Math.atan2(dy,dx)+"rad) scaleX(1)",opacity:0}],520);
   setTimeout(()=>{burst(p,color,wide?280:170);t.animate([{transform:"none"},{transform:"translate("+dx/d*24+"px,"+dy/d*24+"px) scale(.9)"},{transform:"none"}],{duration:420})},300)}
  a.animate([{transform:"none"},{transform:"translateX(12px) scale(1.08)",offset:.35},{transform:"none"}],{duration:650});
  await wait(700)};
 NV.jbPunch=u=>attackFX(u,"jbPunch","#ff4949","Coup");
 NV.jbPose=u=>poseFX(u,u.n==="Burta"||u.n==="Burter"?"#329cff":"#ff4545","POSE SPÉCIALE !");
 NV.jbCrusher=u=>attackFX(u,"jbCrusher","#ff4040","CRUSHER BALL",true);
 NV.jbRush=u=>attackFX(u,"jbRush","#35a6ff","HIGH SPEED RUSH");
 NV.jbCombo=u=>attackFX(u,"jbCombo","#b35cff","ASSAUT SYNCHRONISÉ",true);
 NV.jbMeteor=u=>attackFX(u,"jbMeteor","#9c5bff","CRUSHER METEOR",true);
}

window.JEICE_BURTA={CFG,FUSED,fuseOK,fuse};
})();
