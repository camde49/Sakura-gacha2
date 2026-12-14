/* =====================================================================
   FREEZER (LR, booster Permanent) — kit, passifs, transformation en 2e forme (avec vidéo) et animations
   À charger APRÈS js/items/permanent-kits.js (voir FILES dans js/accounts/accounts.js).

   ATTAQUES
     Base      « Death beam » : 100 % de l'Att. spé, perfore 70 % de la défense
     Avancée   « Uppercut et lancer de queue » : 130 % de l'Attaque puis 20 % de l'Attaque + immobilise 1 tour (recharge : 2 tours)
     Ultime    « Supernova » : 400 % de l'Att. spé sur 3 ennemis
   PASSIFS
     · Chaque fin de tour : invoque 1 soldat de Freezer. Quand un allié utilise son ultime : Freezer enchaîne avec son attaque de base
     · À la fin du tour : se transforme en 2e forme (nouvelle illustration + vidéo de transformation).
       Si Dodoria et Zarbon sont dans l'équipe, il ne se transforme pas tant qu'il n'est pas seul (ses soldats invoqués ne comptent pas)
   Pour équilibrer : modifie ST (stats, coût de l'ultime) et les pourcentages P(...) dans le kit ci-dessous.
   FICHIERS À AJOUTER AU JEU
     assets/images/freezer-2.jpg · assets/images/supernova.webp · assets/video/freezer-transformation.mp4
   ===================================================================== */
(function(){
"use strict";
if(typeof KITS=="undefined"||typeof POOL=="undefined"||!window.SOLO||typeof NV=="undefined")return;
const card=POOL.find(c=>c.n=="Freezer");if(!card)return;
const {AL,FO,live,rnd}=window.SOLO;
const P=p=>Math.round(p*.6),wait=ms=>new Promise(r=>setTimeout(r,ms));
const lg=s=>{if(B)B.log.push(s)},Q=e=>{(B.fr=B.fr||[]).push(e)};
const isFz=u=>!!u&&u.n=="Freezer"&&!u.isCl;
const V_TRF="assets/video/freezer-transformation.mp4",ART2="frz2";

/* ---------- Kit (stats à équilibrer ici) ---------- */
const ST={mh:95,atk:80,spa:90,def:55,sdf:55,spd:75,nd:250};
PS.pfz=["Armée de Freezer","À la fin de chaque tour : invoque 1 soldat de Freezer. Quand un allié utilise son attaque ultime, Freezer enchaîne aussitôt avec son attaque de base"];
PS.pfz2=["Seconde forme","À la fin du tour : se transforme en 2e forme (nouvelle apparence). Si Dodoria et Zarbon sont dans l’équipe, il ne se transforme pas tant qu’il n’est pas seul (les soldats qu’il invoque ne comptent pas)"];
KITS[card.n]={mh:ST.mh,atk:ST.atk,spa:ST.spa,def:ST.def,sdf:ST.sdf,spd:ST.spd,ps:["pfz","pfz2"],mv:[
 {k:0,t:"s",nm:"Death beam",pw:P(100),pen:.7,so:1,pre:1,vfx:"fzBeam",ds:"Inflige 100 % de l’attaque spéciale et ignore 70 % de la défense spéciale de la cible"},
 {k:1,t:"p",nm:"Uppercut et lancer de queue",pw:P(130),cd:2,so:1,pre:1,vfx:"fzCombo",fzc:1,ds:"Inflige 130 % de l’attaque puis 20 % de l’attaque et immobilise la cible 1 tour"},
 {k:2,t:"s",nm:"Supernova",pw:P(400),aoe:3,so:1,pre:1,vfx:"fzSuper",ds:"Inflige 400 % de l’attaque spéciale à 3 ennemis"}]};
card.kit=1;
const _mkU=mkU;
mkU=function(c,side,sh){const u=_mkU(c,side,sh);
 if(c.n==card.n){u.need=Math.round(ST.nd*NDM);u.ndr=u.need/u.mh;u.fbf=u.fbf||[];u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd}}
 return u};

/* illustration de la 2e forme (u.artO) */
const sty=document.createElement("style");
sty.textContent=`.${ART2}{background-image:url(assets/images/freezer-2.jpg);background-size:cover;background-position:center 12%}
.fzfx{position:fixed;pointer-events:none;z-index:9000;left:0;top:0}
.fz-root{position:fixed;inset:0;z-index:99999;background:#000;overflow:hidden;font-family:system-ui,sans-serif;color:#fff}
.fz-bg{position:absolute;inset:0;opacity:0;background:radial-gradient(circle at 50% 50%,#4a1a7a 0,#14002a 55%,#000 100%)}
.fz-t{position:absolute;left:0;right:0;top:42%;text-align:center;font-weight:900;font-size:clamp(34px,11vmin,84px);letter-spacing:8px;opacity:0;color:#e6c8ff;text-shadow:0 0 14px #b44bff,0 0 38px #7a1fd0}
.fz-s{position:absolute;left:0;right:0;top:calc(42% + clamp(48px,14vmin,104px));text-align:center;font-size:clamp(14px,4vmin,24px);letter-spacing:4px;color:#f0dcff;opacity:0;text-shadow:0 0 8px #000}
.fz-f{position:absolute;inset:0;background:#fff;opacity:0}`;
document.head.appendChild(sty);
if(typeof bacl=="function"&&!bacl.__artO){const _bacl=bacl;bacl=function(x){return(x&&x.artO)||_bacl.apply(this,arguments)};bacl.__artO=1}

/* ---------- Aides graphiques ---------- */
const SC=()=>Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620));
const at=(x,y,s,r)=>`translate(-50%,-50%) translate(${x}px,${y}px) scale(${s}) rotate(${r||0}deg)`;
const tf=(x,y,r,s)=>`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r}deg) scale(${s})`;
const tn=(...a)=>{try{tone(...a)}catch(e){}},nz=(...a)=>{try{noise(...a)}catch(e){}};
const R=(a,b)=>a+Math.random()*(b-a),lo=()=>!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
function fx(x,y,style,text,frames,opt){const e=document.createElement("div");e.className="fzfx";e.textContent=text||"";
 e.style.cssText=`left:${x}px;top:${y}px;${style}`;document.body.appendChild(e);
 e.animate(frames,{fill:"both",easing:"ease-out",...opt}).onfinish=()=>e.remove();return e}
function ring(p,col,size,dur,delay,w,end){fx(p.x,p.y,`width:${size}px;height:${size}px;border-radius:50%;border:${w||4}px solid ${col};box-shadow:0 0 24px ${col},inset 0 0 24px ${col}`,"",
 [{transform:at(0,0,.1,0),opacity:0},{transform:at(0,0,.3,0),opacity:1,offset:.12},{transform:at(0,0,end||1,0),opacity:0}],{duration:dur,delay:delay||0})}
function glow(p,sz,col,dur,delay){fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(#fff,${col} 45%,transparent 70%)`,"",
 [{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,.6,0),opacity:1,offset:.2},{transform:at(0,0,1.6,0),opacity:0}],{duration:dur,delay:delay||0})}
function sparks(p,n,dist,dur,cols,chars){for(let i=0;i<n;i++){const a=Math.random()*6.28,d=dist*(.3+Math.random()*.7);
 fx(p.x,p.y,`font-size:${12+Math.random()*14}px;color:${cols[i%cols.length]};text-shadow:0 0 8px currentColor`,(chars||["✦","•"])[i%2],
  [{transform:at(0,0,.3,0),opacity:1},{transform:at(Math.cos(a)*d,Math.sin(a)*d,1.2,a*50),opacity:0}],{duration:dur*(.7+Math.random()*.6)})}}
function flash(ms,col,peak){fx(0,0,`width:100vw;height:100vh;background:${col||"#fff"}`,"",[{opacity:0},{opacity:peak==null?.8:peak,offset:.15},{opacity:0}],{duration:ms})}
function shk(u,amp,ms){const e=u&&uEl(u);if(!e)return;const k=[{transform:"none"}];for(let i=0;i<8;i++)k.push({transform:`translate(${(i%2?-1:1)*amp*(1-i/9)}px,${(i%3-1)*amp*.4}px)`});k.push({transform:"none"});e.animate(k,{duration:ms||360})}
function ghost(a){if(!a.isConnected)return;const r=a.getBoundingClientRect(),c=a.cloneNode(true);c.removeAttribute("id");c.removeAttribute("data-u");
 c.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;pointer-events:none;z-index:68;transform:none;filter:drop-shadow(0 0 10px #b44bff) saturate(1.6)`;
 (a.closest(".cbt")||document.body).appendChild(c);c.animate([{opacity:.55},{opacity:0}],{duration:420,fill:"forwards"}).onfinish=()=>c.remove()}
const tgOf=(u,v)=>FO(u).filter(z=>z.va==v).map(z=>({z,e:uEl(z)})).filter(o=>o.e);

/* =====================================================================
   Animations
   ===================================================================== */

/* ---------- Death beam : lumière violette au bout du doigt, rayon ultra fin instantané, flash, petite explosion + distorsion ---------- */
NV.fzBeam=async u=>{const a=uEl(u),T=tgOf(u,"fzBeam")[0];if(!a||!T)return;
 const s=SC(),A=ctr(a),P=ctr(T.e),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,sg=ux>=0?1:-1,ang=Math.atan2(dy,dx)*180/Math.PI,
  F={x:A.x+ux*58*s,y:A.y+uy*58*s-6*s},len=d+Math.hypot(innerWidth,innerHeight),prevZ=a.style.zIndex;
 a.style.zIndex=10;
 a.animate([{transform:"none"},{transform:`translate(${ux*10}px,${uy*10}px) rotate(${sg*4}deg)`,offset:.3},{transform:`translate(${ux*10}px,${uy*10}px) rotate(${sg*4}deg)`,offset:.72},{transform:"none"}],{duration:1250,easing:"ease-in-out"});
 fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at ${A.x}px ${A.y}px,#12002244,#07000fcc 85%)`,"",[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.8},{opacity:0}],{duration:1600});
 /* petite lumière violette au bout de l'index */
 fx(F.x,F.y,`width:${28*s}px;height:${28*s}px;border-radius:50%;background:radial-gradient(#fff,#c070ff 45%,transparent 72%);box-shadow:0 0 18px #b44bff`,"",
  [{transform:at(0,0,.1,0),opacity:0},{transform:at(0,0,1.3,0),opacity:1,offset:.45},{transform:at(0,0,1,0),opacity:1,offset:.75},{transform:at(0,0,.4,0),opacity:0}],{duration:640});
 tn(1500,0,.55,"sine",.04,2600);
 await wait(540);
 /* l'éclair : instantané, extrêmement fin, il traverse tout l'écran et laisse une traînée violette */
 const L=(H,bg,sh,dur)=>fx(F.x,F.y-H/2,`width:${len}px;height:${H}px;border-radius:${H}px;transform-origin:0 50%;background:${bg};box-shadow:${sh}`,"",
  [{transform:`rotate(${ang}deg) scale(1,0)`,opacity:0},{transform:`rotate(${ang}deg) scale(1,1)`,opacity:1,offset:.05},{transform:`rotate(${ang}deg) scale(1,1)`,opacity:1,offset:.3},{transform:`rotate(${ang}deg) scale(1,0)`,opacity:0}],{duration:dur,easing:"linear"});
 L(40*s,"linear-gradient(transparent,#7a1fd066 50%,transparent)","0 0 40px #7a1fd0",950);
 L(18*s,"linear-gradient(transparent,#b44bff 45%,#e8c0ff 50%,#b44bff 55%,transparent)","0 0 26px #9a2bff",450);
 L(4*s,"#fff","0 0 12px #fff",330);
 tn(3000,0,.18,"sawtooth",.1,300);nz(0,.2,.25);
 /* impact : flash blanc, petite explosion violette, distorsion */
 flash(260,"#fff",.85);
 glow(P,260*s,"#b44bff",620);ring(P,"#e8c0ff",170*s,650,0,4,3);ring(P,"#9a2bff",130*s,700,120,3,3.4);
 sparks(P,14,110*s,650,["#fff","#c070ff","#9a2bff"]);
 fx(P.x,P.y,`width:${240*s}px;height:${240*s}px;border-radius:50%;backdrop-filter:blur(3px) hue-rotate(50deg) saturate(1.8);-webkit-backdrop-filter:blur(3px) hue-rotate(50deg) saturate(1.8);border:2px solid #ffffff66`,"",
  [{transform:at(0,0,.3,0),opacity:0},{transform:at(0,0,.9,0),opacity:1,offset:.25},{transform:at(0,0,1.9,0),opacity:0}],{duration:780});
 T.e.animate([{transform:"none",filter:"brightness(3) saturate(.6) drop-shadow(0 0 16px #b44bff)"},{transform:"skewX(9deg) scale(1.06)",filter:"brightness(1.6)",offset:.25},{transform:"skewX(-6deg) scale(.97)",offset:.5},{transform:"none",filter:"none"}],{duration:700});
 tn(110,0,.5,"square",.2,35);
 await wait(1000);a.style.zIndex=prevZ};

/* ---------- Uppercut et lancer de queue : charge, uppercut qui envoie la cible en l'air, queue enroulée, lancer au sol ---------- */
NV.fzCombo=async u=>{const a=uEl(u),T=tgOf(u,"fzCombo")[0];if(!a||!T)return;
 const s=SC(),el=T.e,A=ctr(a),P=ctr(el),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,sg=Math.sign(dx)||1,
  UP=Math.min(innerHeight*.28,170*s),GR=P.h*.15,TX=sg*230*s,DUR=2900,prevZ=a.style.zIndex,prevT=el.style.zIndex,
  AA={x:A.x+dx*.8+sg*10,y:A.y+dy*.8-UP*.9},PA={x:P.x,y:P.y-UP},G={x:P.x+TX,y:P.y+GR+P.h*.5};
 a.style.zIndex=10;el.style.zIndex=9;
 const mk=(arr,ease)=>arr.map((q,i)=>({offset:q[0]/DUR,transform:tf(q[1],q[2],q[3],q[4]),easing:ease[i]||"ease-in-out"}));
 const kA=mk([[0,0,0,0,1],[350,-ux*14,-uy*14,-sg*6,.93],[700,dx*.8,dy*.8,sg*8,1.08],[760,dx*.8,dy*.8,0,1.08],[1250,AA.x-A.x,AA.y-A.y,-sg*14,1.1],[1750,AA.x-A.x,AA.y-A.y,-sg*14,1.1],[2050,dx*.45,dy*.45-UP*.2,sg*360,1.05],[2600,dx*.2,dy*.2,sg*360,1],[DUR,0,0,sg*360,1]],
  ["ease-in-out","cubic-bezier(.6,0,.9,.4)","linear","ease-out","linear","ease-in-out","ease-out","ease-in-out"]);
 const kT=mk([[0,0,0,0,1],[700,0,0,0,1],[760,sg*10,0,sg*6,1.05],[1250,0,-UP,sg*25,1],[1750,0,-UP+12,sg*25,.92],[2050,TX,GR,sg*720,1],[2150,TX,GR-26,sg*720,1],[2300,TX,GR,sg*720,1],[DUR,0,0,sg*720,1]],
  ["linear","ease-out","ease-out","ease-in-out","cubic-bezier(.5,0,1,.6)","ease-out","ease-in","ease-in-out"]);
 const mA=a.animate(kA,{duration:DUR,fill:"forwards"}),mT=el.animate(kT,{duration:DUR,fill:"forwards"});
 /* ombre sombre + élan */
 fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at 50% 55%,#12002233,#07000fcc 88%)`,"",[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.88},{opacity:0}],{duration:DUR});
 tn(120,0,.35,"sawtooth",.05,500);
 for(let t=380;t<=680;t+=45)setTimeout(()=>ghost(a),t);
 /* 700 ms : uppercut */
 setTimeout(()=>{nz(0,.2,.4);tn(160,0,.25,"square",.25,50);flash(220,"#fff",.55);glow(P,230*s,"#ffd0f0",480);ring(P,"#fff",160*s,520,0,5,2.6);sparks(P,12,100*s,600,["#fff","#ff9ad0","#c070ff"]);
  for(let j=-2;j<=2;j++)fx(P.x+j*P.w*.13,P.y+P.h*.2,`width:5px;height:${UP+P.h*.4}px;background:linear-gradient(#fff,#ffb0e0,transparent);transform-origin:50% 100%`,"",[{transform:"translate(-50%,-100%) scaleY(0)",opacity:1},{transform:"translate(-50%,-100%) scaleY(1)",opacity:1,offset:.3},{transform:"translate(-50%,-100%) scaleY(1)",opacity:0}],{duration:520})},700);
 /* 760 → 1250 : Freezer suit sa cible dans les airs (lignes de vitesse) */
 for(let t=780;t<=1200;t+=70)setTimeout(()=>{const k=(t-760)/490,y=P.y-UP*k;fx(P.x+R(-.5,.5)*P.w,y+P.h*.4,`width:3px;height:${70*s}px;background:linear-gradient(transparent,#fff);transform-origin:50% 100%`,"",[{transform:"translate(-50%,-100%)",opacity:.8},{transform:"translate(-50%,-100%) translateY(70px)",opacity:0}],{duration:320})},t);
 /* 1250 → 1750 : la queue s'enroule autour de la cible */
 setTimeout(()=>{const bx=AA.x-sg*28*s,by=AA.y+36*s,vx=PA.x-bx,vy=PA.y-by,Lt=Math.hypot(vx,vy),an=Math.atan2(vy,vx)*180/Math.PI;
  fx(bx,by-9*s,`width:${Lt}px;height:${18*s}px;border-radius:${18*s}px;transform-origin:0 50%;background:linear-gradient(90deg,#e9b3d0,#c86aa8 65%,#7a2ea8);box-shadow:0 0 14px #c86aa8`,"",
   [{transform:`rotate(${an}deg) scale(0,1)`,opacity:1},{transform:`rotate(${an}deg) scale(1,1)`,opacity:1,offset:.25},{transform:`rotate(${an}deg) scale(1,1)`,opacity:1,offset:.9},{transform:`rotate(${an}deg) scale(1.3,.6)`,opacity:0}],{duration:520});
  [-1,0,1].forEach((k,i)=>fx(PA.x,PA.y+k*P.h*.26,`width:${P.w*1.1}px;height:${30*s}px;border-radius:50%;border:${8*s}px solid #e9a3c8;box-shadow:0 0 12px #c86aa8`,"",
   [{transform:at(0,0,1.7,-18),opacity:0},{transform:at(0,0,1,-18),opacity:1,offset:.3},{transform:at(0,0,.9,-18),opacity:1,offset:.85},{transform:at(0,0,.8,-18),opacity:0}],{duration:520-i*60,delay:i*110}));
  tn(300,0,.3,"sawtooth",.05,150);shk(T.z,6,420)},1250);
 /* 1750 → 2050 : lancer, Freezer pivote et la queue fouette l'air */
 setTimeout(()=>{nz(0,.25,.3);tn(500,0,.3,"sawtooth",.1,120);
  fx(AA.x,AA.y,`width:${260*s}px;height:${260*s}px;border-radius:50%;border:${12*s}px solid transparent;border-top-color:#f0b8d8;border-right-color:#c86aa8`,"",[{transform:at(0,0,.5,0),opacity:1},{transform:at(0,0,1.1,sg*320),opacity:0}],{duration:340});
  for(let i=0;i<6;i++)fx(P.x+TX*(i/6),PA.y+(G.y-PA.y)*Math.pow(i/6,2),`width:${60*s}px;height:6px;background:linear-gradient(90deg,transparent,#fff);border-radius:3px`,"",[{transform:at(0,0,1,sg*25),opacity:.8},{transform:at(0,0,.4,sg*25),opacity:0}],{duration:260,delay:i*30})},1750);
 /* 2050 : impact au sol */
 setTimeout(()=>{nz(0,.4,.5);tn(60,0,.6,"sine",.35,22);flash(300,"#fff",.4);glow(G,280*s,"#ffd0f0",600);
  fx(G.x,G.y,`width:${P.w*2.4}px;height:${P.h*.5}px;border-radius:50%;border:${10*s}px solid #fff;box-shadow:0 0 22px #c070ff`,"",[{transform:at(0,0,.2,0),opacity:1},{transform:at(0,0,1.6,0),opacity:0}],{duration:620});
  ring(G,"#c070ff",140*s,700,100,4,3);sparks(G,14,120*s,650,["#fff","#ffb0e0","#c070ff"]);
  for(let i=0;i<10;i++){const dir=i<5?-1:1;fx(G.x,G.y,`width:${34*s}px;height:${34*s}px;border-radius:50%;background:radial-gradient(#d9cfc4cc,transparent 70%)`,"",[{transform:at(0,0,.4,0),opacity:.8},{transform:at(dir*R(40,150)*s,-R(20,90)*s,1.6,0),opacity:0}],{duration:R(500,800)})}
  for(let i=0;i<7;i++){const r=i*25+10;fx(G.x,G.y,`width:4px;height:${110*s}px;transform-origin:50% 0;background:linear-gradient(#fff,#c070ff,transparent)`,"",[{transform:`translate(-50%,0) rotate(${r+90}deg) scaleY(0)`,opacity:1},{transform:`translate(-50%,0) rotate(${r+90}deg) scaleY(1)`,opacity:1,offset:.25},{transform:`translate(-50%,0) rotate(${r+90}deg) scaleY(1)`,opacity:0}],{duration:800})}
  shk(T.z,16,500);shk(u,8,400)},2050);
 try{await Promise.all([mA.finished,mT.finished])}catch(e){}
 finally{try{mA.cancel();mT.cancel()}catch(e){}a.style.zIndex=prevZ;el.style.zIndex=prevT}};

/* ---------- Supernova : sphère rouge-orangée géante, éclairs rouges, particules incandescentes, lancer, flash, explosion, onde de choc ---------- */
function bolts(svg){let h="";for(let i=0;i<7;i++){const a0=Math.random()*6.283,r0=Math.random()*38,a1=a0+(Math.random()-.5)*1.2,r1=50+Math.random()*10;
 let d=`M${(Math.cos(a0)*r0).toFixed(1)} ${(Math.sin(a0)*r0).toFixed(1)}`;
 for(let k=1;k<=6;k++){const f=k/6,r=r0+(r1-r0)*f,a=a0+(a1-a0)*f+(Math.random()-.5)*.35;d+=` L${(Math.cos(a)*r).toFixed(1)} ${(Math.sin(a)*r).toFixed(1)}`}
 h+=`<path d="${d}" stroke="#ff1a1a" stroke-width="1.8" fill="none" opacity=".9"/><path d="${d}" stroke="#ffd0b0" stroke-width=".6" fill="none"/>`}
 svg.innerHTML=h}
NV.fzSuper=async u=>{const a=uEl(u),T=tgOf(u,"fzSuper");if(!a||!T.length)return;
 const s=SC(),W=innerWidth,H=innerHeight,A=ctr(a),TP=T.map(o=>ctr(o.e)),M={x:TP.reduce((q,p)=>q+p.x,0)/TP.length,y:TP.reduce((q,p)=>q+p.y,0)/TP.length},
  RM=Math.min(W,H)*.34,S0={x:A.x,y:A.y-A.h*.5-RM*.85},HY=Math.hypot(W,H),light=lo(),prevZ=a.style.zIndex;
 let iv=null;a.style.zIndex=10;
 try{
  /* ambiance : l'écran rougeoie, Freezer lève le bras */
  fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at ${S0.x}px ${S0.y}px,#3a0800aa,#0a0100ee 85%)`,"",[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.9},{opacity:0}],{duration:6300});
  a.animate([{transform:"none",filter:"none"},{transform:"translateY(-14px) scale(1.06)",filter:"brightness(1.3) drop-shadow(0 0 18px #ff5a1a)",offset:.15},{transform:"translateY(-14px) scale(1.06)",filter:"brightness(1.5) drop-shadow(0 0 28px #ff3a00)",offset:.9},{transform:"none",filter:"none"}],{duration:2500,easing:"ease-in-out"});
  tn(50,0,2.3,"sawtooth",.06,220);nz(0,2.2,.07);
  /* la sphère : aura, texture de la supernova, éclairs, particules incandescentes en orbite */
  const sph=document.createElement("div");sph.className="fzfx";
  sph.style.cssText=`left:${S0.x}px;top:${S0.y}px;width:${RM*2}px;height:${RM*2}px`;
  sph.innerHTML=`<div style="position:absolute;inset:-32%;border-radius:50%;background:radial-gradient(circle,#ffb03088 0,#ff5a1a77 38%,#d0200055 55%,transparent 70%);filter:blur(10px)"></div>
<div class="fz-disc" style="position:absolute;inset:0;border-radius:50%;background:url(assets/images/supernova.webp) center/cover;filter:hue-rotate(-14deg) saturate(1.35);box-shadow:0 0 70px 24px #ff6a1a,inset 0 0 70px 20px #ff2a00"></div>
<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle,transparent 52%,#c01800d0 100%)"></div>
<svg viewBox="-60 -60 120 120" style="position:absolute;inset:-8%;width:116%;height:116%;overflow:visible;filter:drop-shadow(0 0 3px #ff1a1a)"></svg>
<div class="fz-orb" style="position:absolute;inset:0"></div>`;
  document.body.appendChild(sph);
  const orb=sph.querySelector(".fz-orb");
  for(let i=0;i<(light?14:30);i++){const sz=R(5,13)*s,dist=RM*R(1.02,1.45);
   const d=document.createElement("div");d.style.cssText=`position:absolute;left:50%;top:50%;width:${sz}px;height:${sz}px;margin:${-sz/2}px 0 0 ${-sz/2}px;border-radius:50%;background:radial-gradient(#fff,#ffb030 50%,transparent);box-shadow:0 0 10px #ff7a1a;transform:rotate(${R(0,360)}deg) translateX(${dist}px)`;orb.appendChild(d)}
  orb.animate([{transform:"rotate(0deg)"},{transform:"rotate(360deg)"}],{duration:3600,iterations:Infinity});
  sph.querySelector(".fz-disc").animate([{transform:"rotate(0deg)"},{transform:"rotate(360deg)"}],{duration:12000,iterations:Infinity});
  sph.animate([{filter:"brightness(1)"},{filter:"brightness(1.28)"}],{duration:280,iterations:Infinity,direction:"alternate"});
  const svg=sph.querySelector("svg");iv=setInterval(()=>bolts(svg),90);
  /* la boule grossit progressivement au-dessus de Freezer */
  sph.animate([{transform:at(0,0,.04,0),opacity:0},{transform:at(0,0,.35,0),opacity:1,offset:.2},{transform:at(0,0,1,0),opacity:1}],{duration:2000,easing:"cubic-bezier(.2,.7,.3,1)",fill:"forwards"});
  for(let i=0;i<(light?10:22);i++)fx(A.x+R(-.4,.4)*A.w,A.y+A.h*.3,`width:${R(4,9)*s}px;height:${R(4,9)*s}px;border-radius:50%;background:#ffb030;box-shadow:0 0 10px #ff5a1a`,"",
   [{transform:at(0,0,1,0),opacity:0},{opacity:1,offset:.2},{transform:at(R(-40,40),-R(80,200),.3,0),opacity:0}],{duration:R(1000,1700),delay:i*70});
  await wait(2300);
  /* projetée vers les cibles : elle grossit et envahit l'écran */
  tn(130,0,.9,"sawtooth",.1,1600);nz(0,.9,.3);
  sph.animate([{transform:at(0,0,1,0)},{transform:at(M.x-S0.x,M.y-S0.y,3.4,0)}],{duration:1000,easing:"cubic-bezier(.65,0,.9,.55)",fill:"forwards"});
  a.animate([{transform:"translateY(-14px) scale(1.06)"},{transform:`translate(${(M.x-A.x)*.06}px,${(M.y-A.y)*.06}px) scale(1.02)`,offset:.3},{transform:"none"}],{duration:700});
  await wait(980);
  /* impact : flash blanc, énorme explosion rouge-orangée, onde de choc sur tout l'écran, feu et fumée */
  fx(0,0,"width:100vw;height:100vh;background:#fff","",[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.35},{opacity:0}],{duration:1100});
  sph.remove();clearInterval(iv);iv=null;
  tn(45,0,1.6,"sine",.4,18);nz(0,1.9,.6);tn(1900,0,.3,"sawtooth",.18,90);
  fx(M.x,M.y,`width:${HY*1.1}px;height:${HY*1.1}px;border-radius:50%;background:radial-gradient(circle,#fff 0,#ffe27a 14%,#ff8a1a 34%,#d02000 58%,transparent 74%)`,"",
   [{transform:at(0,0,.05,0),opacity:1},{transform:at(0,0,.9,0),opacity:1,offset:.4},{transform:at(0,0,1.25,0),opacity:0}],{duration:2000});
  [[0,"#fff"],[130,"#ffb03a"],[260,"#ff4a1a"]].forEach(([dl,c],i)=>{const sz=Math.min(W,H)*.5;
   fx(M.x,M.y,`width:${sz}px;height:${sz}px;border-radius:50%;border:${24-i*6}px solid ${c};box-shadow:0 0 30px ${c}`,"",[{transform:at(0,0,.1,0),opacity:0},{transform:at(0,0,.25,0),opacity:1,offset:.1},{transform:at(0,0,HY*1.6/sz,0),opacity:0}],{duration:1500,delay:dl,easing:"cubic-bezier(.2,.6,.3,1)"})});
  for(let i=0;i<(light?36:70);i++){const an=R(0,6.283),dist=R(.1,.75)*HY,sz=R(40,120)*s;
   fx(M.x,M.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(#fff3b0,#ff9a2a 45%,#d02000 70%,transparent)`,"",[{transform:at(0,0,.3,0),opacity:1},{transform:at(Math.cos(an)*dist,Math.sin(an)*dist,1.3,0),opacity:0}],{duration:R(1200,2300),delay:R(0,250)})}
  for(let i=0;i<(light?14:26);i++){const sz=R(100,260)*s,x0=M.x+R(-.5,.5)*W*.7,y0=M.y+R(-.4,.4)*H*.5;
   fx(x0,y0,`width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(#3a3330cc,#1f1a18aa 55%,transparent)`,"",[{transform:at(0,0,.4,0),opacity:0},{transform:at(R(-40,40),-R(40,120),1,0),opacity:.7,offset:.3},{transform:at(R(-60,60),-R(160,300),1.7,0),opacity:0}],{duration:R(1800,2700),delay:R(200,600)})}
  for(let i=0;i<(light?20:50);i++){const an=R(0,6.283),dist=R(.15,.8)*HY;
   fx(M.x,M.y,`width:${R(4,9)*s}px;height:${R(4,9)*s}px;border-radius:50%;background:#ffc060;box-shadow:0 0 10px #ff5a1a`,"",[{transform:at(0,0,1,0),opacity:1},{transform:at(Math.cos(an)*dist,Math.sin(an)*dist+R(0,120),.4,0),opacity:0}],{duration:R(1000,2400)})}
  T.forEach((o,i)=>{const p=TP[i];glow(p,260*s,"#ff6a1a",900,i*80);ring(p,"#ffb03a",180*s,800,i*80,6,3);
   setTimeout(()=>{try{o.e.animate([{filter:"brightness(3) sepia(1) saturate(3) drop-shadow(0 0 22px #ff5a1a)"},{filter:"brightness(1.6) sepia(.6)",offset:.4},{filter:"none"}],{duration:1100});
    const dx=p.x-M.x,dy=p.y-M.y,l=Math.hypot(dx,dy)||1;o.e.animate([{transform:"none"},{transform:`translate(${dx/l*26}px,${dy/l*26}px)`,offset:.2},{transform:"none"}],{duration:700});shk(o.z,14,520)}catch(e){}},i*80)});
  shk(u,8,400);
  await wait(3100);
 }finally{if(iv)clearInterval(iv);a.style.zIndex=prevZ}};

/* =====================================================================
   Transformation en 2e forme : annonce animée, puis vidéo plein écran paysage (même principe que Sasuke), puis nouvelle illustration
   ===================================================================== */
function openStage(){const root=document.createElement("div");root.className="fz-root";
 root.innerHTML=`<div class="fz-bg"></div><div class="fz-t">FREEZER</div><div class="fz-s">2e FORME</div><div class="fz-f"></div>`;document.body.appendChild(root);
 try{const r=root.requestFullscreen&&root.requestFullscreen({navigationUI:"hide"});
  if(r&&r.then)r.then(()=>{try{const o=screen.orientation;if(o&&o.lock)o.lock("landscape").catch(()=>{})}catch(e){}}).catch(()=>{})}catch(e){}
 return root}
function closeStage(root){
 try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{})}catch(e){}
 try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}
 try{root.remove()}catch(e){}}
function playVideo(root,src){return new Promise(res=>{
 root.innerHTML="";
 const box=document.createElement("div"),vd=document.createElement("video");
 vd.src=src;vd.playsInline=true;vd.setAttribute("playsinline","");vd.preload="auto";
 vd.style.cssText="width:100%;height:100%;object-fit:contain;background:#000;display:block";
 box.appendChild(vd);root.appendChild(box);
 /* si l'écran est en portrait, la vidéo (paysage) est tournée de 90° pour remplir l'écran */
 const fit=()=>{const w=innerWidth,h=innerHeight;
  box.style.cssText=h>w?`position:absolute;top:0;left:${w}px;width:${h}px;height:${w}px;transform-origin:0 0;transform:rotate(90deg)`:"position:absolute;inset:0"};
 fit();addEventListener("resize",fit);
 let end=false;const finish=()=>{if(end)return;end=true;removeEventListener("resize",fit);try{vd.pause()}catch(e){}res()};
 vd.onended=finish;vd.onerror=finish;root.onclick=finish;                  /* toucher l'écran passe la vidéo */
 const p=vd.play();if(p&&p.catch)p.catch(()=>{vd.muted=true;const r=vd.play();if(r&&r.catch)r.catch(finish)});
 setTimeout(finish,15000)})}
async function scene(){const root=openStage(),q=s=>root.querySelector(s),bg=q(".fz-bg"),tx=q(".fz-t"),sb=q(".fz-s"),fl=q(".fz-f");
 try{
  tn(58,0,.25,"sine",.28,38);tn(58,.38,.25,"sine",.28,38);tn(58,.76,.25,"sine",.3,38);tn(120,0,1.1,"sawtooth",.035,900);nz(.05,1,.07);nz(1.05,.6,.3);tn(70,1.05,.9,"square",.14,30);
  bg.animate([{opacity:0},{opacity:1}],{duration:350,fill:"forwards"});
  tx.animate([{opacity:0,letterSpacing:"40px",transform:"scale(1.4)"},{opacity:1,letterSpacing:"8px",transform:"scale(1)"}],{duration:700,easing:"ease-out",fill:"forwards"});
  sb.animate([{opacity:0},{opacity:1}],{duration:600,delay:350,fill:"forwards"});
  fl.animate([{opacity:0},{opacity:.9,offset:.2},{opacity:0}],{duration:500,delay:300});
  await wait(1500);
  await new Promise(r=>{bg.animate([{background:"#000"},{background:"#000"}],{duration:300,fill:"forwards"});for(const e of[tx,sb])e.animate([{opacity:1},{opacity:0}],{duration:300,fill:"forwards"});setTimeout(r,320)});
  await playVideo(root,V_TRF);
  await new Promise(r=>{root.animate([{opacity:1},{opacity:0}],{duration:350,fill:"forwards"});setTimeout(r,360)});
 }catch(e){console.error("[freezer] transformation",e)}
 closeStage(root)}
async function transform(u){const b=B;if(!b||u.hp<=0)return;
 await scene();if(B!==b)return;
 u.artO=ART2;u.fx="👹 2e forme";lg(`👹 ${u.n} se transforme en 2e forme`);rb();
 try{flash(500,"#e8c0ff",.7)}catch(e){}}

/* =====================================================================
   Moteur : 2e coup de l'attaque avancée, ultime d'un allié → Death beam, début et fin de tour
   ===================================================================== */
const _da=doAct;
doAct=function(u,k,t){const b=B,mv=u&&u.mv&&u.mv[k];
 const r=_da.apply(this,arguments);
 try{
  /* Uppercut et lancer de queue : 130 % (coup de base) puis 20 % de l'attaque + immobilise 1 tour */
  if(mv&&mv.fzc&&isFz(u)){
   for(const x of[...(b.ht||[])]){if(x===u||!x||x.hp<=0||x.side===u.side)continue;
    const n=hit(u,x,{k:3,t:"p",nm:"Lancer de queue",pw:P(20),noTwo:1,chn:1,noCl:1});
    if(x.hp>0){x.imm=Math.max(x.imm||0,1);x.fx="⛓️ Immobilisé"}
    lg(`🐍 ${u.n} lance ${x.n} avec sa queue (−${n})${x.hp>0?" · immobilisé 1 tour":""}`)}}
  /* un allié utilise son ultime : Freezer enchaîne avec son attaque de base */
  if(mv&&k==2&&!isFz(u)&&b&&!b.over){
   for(const fz of live(AL(u)).filter(isFz)){if(fz===u||fz.hp<=0||fz.imm>0||!fz.mv||!fz.mv[0])continue;
    const F=live(FO(u));if(!F.length)continue;
    Q({u:fz,k:3,t:rnd(F),txt:`${fz.n} : ${u.n} a utilisé son ultime, il enchaîne avec son attaque de base`,mvx:{...fz.mv[0],k:3,noTwo:1,chn:1}})}}
 }catch(e){console.error("[freezer] doAct",e)}
 return r};

/* début de combat : Dodoria et Zarbon dans l'équipe → la transformation est bloquée jusqu'à ce que Freezer soit seul */
const _ki=kzInit;
kzInit=function(b){_ki(b);
 for(const A of[b.P,b.E])for(const u of A){if(!isFz(u))continue;
  u.f2=0;u.fzLock=A.some(z=>z!==u&&/^Dodoria/.test(z.n))&&A.some(z=>z!==u&&/^(Zarbon|Super Zarbon|Dodoria et Zarbon)/.test(z.n));
  if(u.fzLock)lg(`👹 ${u.n} : Dodoria et Zarbon sont là, il ne se transformera pas tant qu’il n’est pas seul`)}};

/* fin de tour : 1 soldat de Freezer, puis transformation en 2e forme */
const _kt=kzTick;
kzTick=function(){const b=B;_kt.apply(this,arguments);if(!b||B!==b||b.over)return;
 for(const u of[...b.P,...b.E]){if(!isFz(u)||u.hp<=0)continue;
  const S=window.PERM&&PERM.T&&PERM.T.summonSoldiers;
  if(S&&live(AL(u)).length<6){const o=u;Q({fn:()=>S(o,1)})}
  if(!u.f2){const others=live(AL(u)).filter(z=>z!==u&&z.n!="Soldat de Freezer");
   if(!u.fzLock||!others.length){u.f2=1;Q({fn:()=>transform(u)})}}}};
})();
