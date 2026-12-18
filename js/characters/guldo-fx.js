/* =====================================================================
   GULDO — animations et effets visuels (aucune règle de combat ici)
   Chargement : js/loader-manifest.js, JUSTE APRÈS js/characters/guldo.js.
   Fournit : NV.gldRock (Télékinésie), NV.gldPose (Guldo !), NV.gldStop (Arrêt du temps),
             window.GULDO_FX = { fuse, fuseEnd } (appelées par guldo.js pour le Tag),
             et le rendu noir et blanc des cartes dont le temps est arrêté (u.tst, posé par guldo.js).
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||typeof uEl!="function"||typeof ctr!="function"||!window.SOLO)return;
const {FO}=window.SOLO;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const R=(a,b)=>a+Math.random()*(b-a);
const tn=(...a)=>{try{tone(...a)}catch(e){}},nz=(...a)=>{try{noise(...a)}catch(e){}};
const at=(x,y,s,r)=>`translate(-50%,-50%) translate(${x}px,${y}px) scale(${s}) rotate(${r||0}deg)`;
function fx(x,y,css,frames,dur,delay,html){const e=document.createElement("div");
 e.style.cssText=`position:fixed;pointer-events:none;z-index:9000;left:${x}px;top:${y}px;${css}`;e.innerHTML=html||"";document.body.appendChild(e);
 e.animate(frames,{duration:dur,delay:delay||0,fill:"both",easing:"ease-out"}).onfinish=()=>e.remove();return e}
const dot=(p,sz,bg,frames,dur,delay,more)=>fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:${bg};${more||""}`,frames,dur,delay);
const pop=(s0,s1)=>[{transform:at(0,0,s0),opacity:0},{transform:at(0,0,(s0+s1)/2),opacity:1,offset:.2},{transform:at(0,0,s1),opacity:0}];
const screen_=(bg,frames,dur,delay,more)=>fx(0,0,`width:100vw;height:100vh;background:${bg};${more||""}`,frames,dur,delay);
const fade=[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.8},{opacity:0}];
const tgOf=(u,v)=>FO(u).filter(z=>z.va==v).map(z=>uEl(z)).filter(Boolean);
function shake(e,amp,ms){const k=[];for(let i=0;i<9;i++)k.push({transform:`translate(${(i%2?-1:1)*amp*(1-i/8)}px,${(i%3-1)*amp*.4}px)`});e.animate(k,{duration:ms})}
function debris(p,n,dist,cols){for(let i=0;i<n;i++){const a=R(0,6.28),d=R(.3,1)*dist,s=R(5,13);
 dot(p,s,cols[i%cols.length],[{transform:at(0,0,1),opacity:1},{transform:at(Math.cos(a)*d,Math.sin(a)*d*.7+30,.5,R(0,360)),opacity:0}],R(600,1200),0,i%2?"border-radius:2px;":"")}}
const STAR="polygon(50% 0,60% 40%,100% 50%,60% 60%,50% 100%,40% 60%,0 50%,40% 40%)";
const ROCK=["polygon(10% 30%,40% 0,85% 15%,100% 55%,70% 100%,20% 90%,0 60%)","polygon(20% 10%,75% 0,100% 40%,85% 90%,35% 100%,0 65%)","polygon(0 40%,30% 5%,80% 10%,100% 50%,75% 95%,25% 100%)"];

/* ---------- Télékinésie : des cailloux se soulèvent autour de Guldo puis fusent sur l'ennemi ---------- */
NV.gldRock=async u=>{const a=uEl(u),T=tgOf(u,"gldRock")[0];if(!a||!T)return;
 const A=ctr(a),p=ctr(T),N=7;
 dot(A,150,"radial-gradient(#eaffd0,#5fd35f 40%,transparent 70%)",[{transform:at(0,0,.3),opacity:0},{transform:at(0,0,1),opacity:.9,offset:.3},{transform:at(0,0,1.1),opacity:.8,offset:.8},{transform:at(0,0,.6),opacity:0}],1150);
 a.animate([{transform:"none"},{transform:"translateY(-8px) scale(1.06)",offset:.3},{transform:"translateY(-8px) scale(1.06)",offset:.75},{transform:"none"}],{duration:1150});
 for(const dx of[-9,9])dot({x:A.x+dx,y:A.y-18},9,"radial-gradient(#fff,#8dff8d 60%,transparent 75%)",[{transform:at(0,0,.2),opacity:0},{transform:at(0,0,1),opacity:1,offset:.3},{transform:at(0,0,1.2),opacity:1,offset:.8},{transform:at(0,0,.3),opacity:0}],1150,0,"box-shadow:0 0 12px #5fd35f;");
 tn(180,0,.6,"sine",.1,900);
 const DUR=1250;
 for(let i=0;i<N;i++){const s=R(22,40),ox=A.x+R(-80,80),oy=A.y+R(10,50),hx=R(-45,45),hy=-R(70,125),del=i*85;
  fx(ox,oy,`width:${s}px;height:${s}px;background:radial-gradient(circle at 35% 30%,#b9b9b9,#6b6b6b 60%,#3d3d3d);clip-path:${ROCK[i%3]};filter:drop-shadow(0 0 6px #5fd35f)`,
   [{transform:at(0,0,.4,0),opacity:0},{transform:at(hx,hy,1,R(-40,40)),opacity:1,offset:.38},{transform:at(hx+R(-5,5),hy+R(-6,6),1,R(-60,60)),opacity:1,offset:.6},{transform:at(p.x-ox,p.y-oy,.8,R(200,420)),opacity:1,offset:.97},{transform:at(p.x-ox,p.y-oy,.4,480),opacity:0}],DUR,del);
  setTimeout(()=>{nz(0,.12,.3);dot(p,90,"radial-gradient(#fff,#9cff9c 40%,transparent 70%)",pop(.2,1.2),320);debris(p,5,60,["#8a8a8a","#5fd35f","#ccc"]);shake(T,7+i,260)},del+DUR*.97)}
 await wait(DUR+N*85+380)};

/* ---------- Guldo ! : la pose, rayons dorés et étincelles ---------- */
NV.gldPose=async u=>{const a=uEl(u);if(!a)return;const A=ctr(a);
 screen_("#00000055",fade,1800);
 fx(A.x,A.y,"width:560px;height:560px;border-radius:50%;background:repeating-conic-gradient(from 0deg,#ffe88a 0 6deg,transparent 6deg 18deg);-webkit-mask:radial-gradient(circle,#000 18%,transparent 68%);mask:radial-gradient(circle,#000 18%,transparent 68%);mix-blend-mode:screen",
  [{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,1,90),opacity:.95,offset:.25},{transform:at(0,0,1.15,200),opacity:.9,offset:.8},{transform:at(0,0,1.3,260),opacity:0}],1800);
 dot(A,260,"radial-gradient(#fffbe0,#ffe36a 35%,#5fd35f 60%,transparent 72%)",pop(.3,1.4),1500,0,"mix-blend-mode:screen");
 a.animate([{transform:"none"},{transform:"scale(1.32) rotate(-5deg)",offset:.18},{transform:"scale(1.25) rotate(4deg)",offset:.4},{transform:"scale(1.3) rotate(-3deg)",offset:.65},{transform:"scale(1.3)",offset:.85},{transform:"none"}],{duration:1700});
 tn(880,0,.5,"triangle",.12,100);tn(1320,0,.4,"triangle",.1,500);
 for(let i=0;i<16;i++){const ang=R(0,6.28),d=R(70,200),s=R(16,34);
  fx(A.x,A.y,`width:${s}px;height:${s}px;background:${i%3?"#fff6b0":"#bfffbf"};clip-path:${STAR};filter:drop-shadow(0 0 6px #ffe36a)`,
   [{transform:at(0,0,.1,0),opacity:0},{transform:at(Math.cos(ang)*d*.6,Math.sin(ang)*d*.6,1.2,60),opacity:1,offset:.35},{transform:at(Math.cos(ang)*d,Math.sin(ang)*d,.2,160),opacity:0}],R(900,1500),R(0,500))}
 fx(A.x,A.y-95,"font:900 40px/1 system-ui,sans-serif;color:#fff;-webkit-text-stroke:2px #1f8a2e;text-shadow:0 0 14px #ffe36a,0 0 30px #5fd35f;white-space:nowrap;letter-spacing:2px",
  [{transform:at(0,10,.3),opacity:0},{transform:at(0,0,1.25),opacity:1,offset:.25},{transform:at(0,-6,1),opacity:1,offset:.8},{transform:at(0,-20,1),opacity:0}],1500,200,"GULDO !");
 await wait(1750)};

/* ---------- Arrêt du temps : onde grise sur tout l'écran, horloge qui se fige ---------- */
NV.gldStop=async u=>{const a=uEl(u);if(!a)return;const A=ctr(a),W=Math.hypot(innerWidth,innerHeight)*1.05;
 screen_("#05050ccc",[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.78},{opacity:0}],2900);
 tn(900,0,.5,"square",.05,60);
 for(let i=0;i<4;i++){tn(600-i*40,0,.12,"square",.06,380+i*220)}
 /* horloge au centre : les aiguilles tournent vite puis se figent */
 const cx=innerWidth/2,cy=innerHeight/2,sz=Math.min(260,Math.min(innerWidth,innerHeight)*.5);
 const clock=fx(cx,cy,`width:${sz}px;height:${sz}px`,[{transform:at(0,0,.2),opacity:0},{transform:at(0,0,1),opacity:1,offset:.2},{transform:at(0,0,1),opacity:1,offset:.82},{transform:at(0,0,1.1),opacity:0}],2700,150,
  `<svg viewBox="-50 -50 100 100" width="100%" height="100%" style="filter:drop-shadow(0 0 10px #9cff9c)"><circle r="46" fill="#0008" stroke="#e8ffe8" stroke-width="3"/>${[...Array(12)].map((_,i)=>`<line x1="0" y1="-41" x2="0" y2="${i%3?-37:-33}" stroke="#e8ffe8" stroke-width="${i%3?1.5:3}" transform="rotate(${i*30})"/>`).join("")}<line class="gm" x1="0" y1="4" x2="0" y2="-36" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/><line class="gh" x1="0" y1="3" x2="0" y2="-24" stroke="#9cff9c" stroke-width="4" stroke-linecap="round"/><circle r="3" fill="#fff"/></svg>`);
 const gm=clock.querySelector(".gm"),gh=clock.querySelector(".gh");
 if(gm&&gm.animate)gm.animate([{transform:"rotate(0deg)"},{transform:"rotate(1080deg)",offset:.7},{transform:"rotate(1080deg)"}],{duration:1500,delay:300,fill:"both",easing:"cubic-bezier(.2,.8,.2,1)"});
 if(gh&&gh.animate)gh.animate([{transform:"rotate(0deg)"},{transform:"rotate(180deg)",offset:.7},{transform:"rotate(180deg)"}],{duration:1500,delay:300,fill:"both",easing:"cubic-bezier(.2,.8,.2,1)"});
 await wait(700);
 /* onde de gris qui part de Guldo et couvre tout l'écran */
 nz(0,.5,.3);tn(70,0,.9,"sine",.3,20);
 const c0=`circle(0px at ${A.x}px ${A.y}px)`,c1=`circle(${W}px at ${A.x}px ${A.y}px)`;
 fx(0,0,"width:100vw;height:100vh;backdrop-filter:grayscale(1) contrast(1.15);-webkit-backdrop-filter:grayscale(1) contrast(1.15);background:#8888881a",
  [{clipPath:c0,opacity:1},{clipPath:c1,opacity:1,offset:.5},{clipPath:c1,opacity:1,offset:.82},{clipPath:c1,opacity:0}],2200);
 for(let i=0;i<4;i++)fx(A.x,A.y,"width:240px;height:240px;border-radius:50%;border:4px solid #e8ffe8;box-shadow:0 0 22px #9cff9c,inset 0 0 22px #9cff9c",
  [{transform:at(0,0,.1),opacity:.95},{transform:at(0,0,W/120,0),opacity:0}],1500,i*170);
 /* poussière figée : étincelles qui s'arrêtent net */
 for(let i=0;i<24;i++){const x=R(0,innerWidth),y=R(0,innerHeight);
  fx(x,y,"width:6px;height:6px;border-radius:50%;background:#fff",[{transform:at(0,0,.2),opacity:0},{transform:at(R(-20,20),R(-30,0),1),opacity:.9,offset:.3},{transform:at(R(-20,20),R(-30,0),1),opacity:.9,offset:.85},{opacity:0}],1700,600+R(0,500))}
 fx(cx,cy+sz*.65,"font:900 28px/1 system-ui,sans-serif;color:#fff;letter-spacing:4px;text-shadow:0 0 12px #9cff9c,0 0 4px #000;white-space:nowrap",
  [{transform:at(0,8,.8),opacity:0},{transform:at(0,0,1),opacity:1,offset:.25},{transform:at(0,0,1),opacity:1,offset:.8},{transform:at(0,0,1),opacity:0}],1700,900,"⏸ TEMPS ARRÊTÉ");
 await wait(2300)};

/* ---------- Fusion (Tag) : appelée par guldo.js, avant puis après le remplacement des cartes ---------- */
async function fuse(g,r){const a=uEl(g),c=uEl(r);if(!a||!c)return;
 const A=ctr(a),C=ctr(c),M={x:(A.x+C.x)/2,y:(A.y+C.y)/2};
 screen_("#000a",fade,2200);
 a.animate([{transform:"none"},{transform:`translate(${M.x-A.x}px,${M.y-A.y}px) scale(1.12)`,offset:.65},{transform:`translate(${M.x-A.x}px,${M.y-A.y}px) scale(.3)`,opacity:0}],{duration:1500,fill:"both",easing:"ease-in-out"});
 c.animate([{transform:"none"},{transform:`translate(${M.x-C.x}px,${M.y-C.y}px) scale(1.12)`,offset:.65},{transform:`translate(${M.x-C.x}px,${M.y-C.y}px) scale(.3)`,opacity:0}],{duration:1500,fill:"both",easing:"ease-in-out"});
 dot(A,200,"radial-gradient(#fff,#5fd35f 40%,transparent 70%)",[{transform:at(0,0,.3),opacity:0},{transform:at(M.x-A.x,M.y-A.y,1.1),opacity:.95,offset:.7},{transform:at(M.x-A.x,M.y-A.y,.4),opacity:0}],1500,0,"mix-blend-mode:screen");
 dot(C,200,"radial-gradient(#fff,#ff5a3c 40%,transparent 70%)",[{transform:at(0,0,.3),opacity:0},{transform:at(M.x-C.x,M.y-C.y,1.1),opacity:.95,offset:.7},{transform:at(M.x-C.x,M.y-C.y,.4),opacity:0}],1500,0,"mix-blend-mode:screen");
 tn(220,0,.9,"sawtooth",.1,100);tn(440,0,.7,"sawtooth",.1,700);
 await wait(1400);
 screen_("#fff",[{opacity:0},{opacity:1,offset:.25},{opacity:1,offset:.5},{opacity:0}],650);nz(0,.4,.4);
 await wait(450)}
async function fuseEnd(F){const e=uEl(F);if(!e)return;const p=ctr(e);
 dot(p,300,"radial-gradient(#fff,#ffe36a 35%,#ff9a3c 55%,transparent 72%)",pop(.2,1.6),1100,0,"mix-blend-mode:screen");
 fx(p.x,p.y,"width:520px;height:520px;border-radius:50%;background:repeating-conic-gradient(from 0deg,#ffe88a 0 6deg,transparent 6deg 18deg);-webkit-mask:radial-gradient(circle,#000 18%,transparent 68%);mask:radial-gradient(circle,#000 18%,transparent 68%);mix-blend-mode:screen",
  [{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,1,60),opacity:.9,offset:.3},{transform:at(0,0,1.2,140),opacity:0}],1300);
 e.animate([{transform:"scale(.4)",opacity:0},{transform:"scale(1.25)",opacity:1,offset:.45},{transform:"none"}],{duration:900,easing:"ease-out"});
 for(let i=0;i<14;i++){const ang=R(0,6.28),d=R(80,200),s=R(16,32);
  fx(p.x,p.y,`width:${s}px;height:${s}px;background:${i%2?"#fff6b0":"#ffb27a"};clip-path:${STAR};filter:drop-shadow(0 0 6px #ffe36a)`,
   [{transform:at(0,0,.1,0),opacity:0},{transform:at(Math.cos(ang)*d*.6,Math.sin(ang)*d*.6,1.2,60),opacity:1,offset:.35},{transform:at(Math.cos(ang)*d,Math.sin(ang)*d,.2,160),opacity:0}],R(900,1400),R(0,400))}
 fx(p.x,p.y-110,"font:900 30px/1 system-ui,sans-serif;color:#fff;-webkit-text-stroke:2px #b8420f;text-shadow:0 0 14px #ffe36a,0 0 26px #ff9a3c;white-space:nowrap;letter-spacing:2px",
  [{transform:at(0,10,.3),opacity:0},{transform:at(0,0,1.2),opacity:1,offset:.25},{transform:at(0,-6,1),opacity:1,offset:.8},{transform:at(0,-18,1),opacity:0}],1500,150,"RECOOME ET GULDO !");
 tn(660,0,.6,"triangle",.12,60);tn(990,0,.5,"triangle",.1,400);shake(e,10,500);
 await wait(1400)}
/* ---------- Recoome : posture de combat ---------- */
NV.rcPose=async u=>{const a=uEl(u);if(!a)return;const A=ctr(a);
 screen_("#18090066",fade,1500);
 dot(A,260,"radial-gradient(#fff,#ff9a3c 35%,#d52b16 60%,transparent 72%)",pop(.25,1.35),1250,0,"mix-blend-mode:screen");
 fx(A.x,A.y,"width:390px;height:390px;border-radius:50%;border:5px solid #ff9a3c;box-shadow:0 0 35px #ff4b20,inset 0 0 30px #ff9a3c",
  [{transform:at(0,0,.25),opacity:0},{transform:at(0,0,1.05),opacity:1,offset:.35},{transform:at(0,0,1.2),opacity:0}],1100);
 a.animate([{transform:"none"},{transform:"scale(1.18) translateY(-8px)",offset:.35},{transform:"scale(1.08)",offset:.75},{transform:"none"}],{duration:1250});
 tn(180,0,.7,"triangle",.1,100);tn(260,0,.6,"triangle",.1,450);await wait(1300)};
/* ---------- Eraser Canon : sphère rouge puis rayon explosif ---------- */
NV.rcEraser=async u=>{const a=uEl(u),T=tgOf(u,"rcEraser");if(!a||!T.length)return;
 const A=ctr(a),TP=T.map(ctr),M={x:TP.reduce((s,p)=>s+p.x,0)/TP.length,y:TP.reduce((s,p)=>s+p.y,0)/TP.length};
 screen_("#170000bb",fade,2400);
 a.animate([{transform:"none"},{transform:"translateY(-10px) scale(1.08)",offset:.3},{transform:"translateY(-7px) scale(1.1)",offset:.75},{transform:"none"}],{duration:1500});
 const H={x:A.x+(M.x>=A.x?-58:58),y:A.y-35};
 dot(H,140,"radial-gradient(#fff,#ffb04a 22%,#ed3020 48%,#650000 68%,transparent 75%)",
  [{transform:at(0,0,.15),opacity:0},{transform:at(0,0,1),opacity:1,offset:.35},{transform:at(0,0,1.2),opacity:1,offset:.8},{transform:at(0,0,.5),opacity:0}],1300,0,"box-shadow:0 0 45px #f30");
 for(let i=0;i<10;i++){const ang=i*Math.PI/5;
  fx(H.x,H.y,"width:85px;height:3px;background:#ffb04a;box-shadow:0 0 12px #f30;transform-origin:0 50%",
   [{transform:`rotate(${ang}rad) scaleX(.1)`,opacity:0},{transform:`rotate(${ang}rad) scaleX(1)`,opacity:1},{transform:`rotate(${ang}rad) scaleX(.1)`,opacity:0}],650,250+i*25)}
 tn(95,0,.9,"sawtooth",.12,100);await wait(850);
 TP.forEach((p,i)=>{const len=Math.hypot(p.x-H.x,p.y-H.y),ang=Math.atan2(p.y-H.y,p.x-H.x)*180/Math.PI;
  fx(H.x,H.y-28,`width:${len}px;height:56px;border-radius:28px;transform-origin:0 50%;background:linear-gradient(transparent,#8e0800 18%,#ff3b20 38%,#fff 50%,#ff3b20 62%,#8e0800 82%,transparent);box-shadow:0 0 30px #f30`,
   [{transform:`rotate(${ang}deg) scale(0,.5)`,opacity:1},{transform:`rotate(${ang}deg) scale(1,1)`,opacity:1,offset:.35},{transform:`rotate(${ang}deg) scale(1,0)`,opacity:0}],750,i*100);
  dot(p,250,"radial-gradient(#fff,#ff4b20 35%,#7a0000 58%,transparent 72%)",pop(.15,1.5),850,i*100);
  debris(p,16,150,["#ff4b20","#9b1700","#ffb04a"]);shake(T[i],16,550)});
 nz(0,.8,.5);tn(55,0,.8,"sine",.3,20);await wait(1250)};
window.GULDO_FX={fuse,fuseEnd};

/* ---------- Rendu noir et blanc des cartes dont le temps est arrêté ----------
   u.tst est posé par l'ultime (guldo.js) ; la carte reste grise tant que l'unité est immobilisée (u.imm > 0). */
function bw(){if(typeof B=="undefined"||!B)return;
 for(const x of[...B.P,...B.E]){const e=uEl(x);if(!e)continue;
  if(x.tst&&x.imm>0&&x.hp>0){e.style.filter="grayscale(1) contrast(1.08)";e.dataset.gldBw="1"}
  else{if(x.tst&&!(x.imm>0))x.tst=0;if(e.dataset.gldBw){e.style.filter="";delete e.dataset.gldBw}}}}
if(typeof render=="function"){const _r=render;render=function(){const r=_r.apply(this,arguments);try{bw()}catch(e){}return r}}
})();
