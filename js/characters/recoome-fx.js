/* =====================================================================
   RECOOME (R) — animations et effets visuels (aucune règle de combat ici)
   Chargement : js/loader-manifest.js, JUSTE APRÈS js/characters/guldo-fx.js.
   Fournit : NV.rcmPunch (attaque de base : coup de poing classique, 1 cible),
             NV.rcmPose  (attaque avancée : pose spéciale, sur lui-même),
             NV.rcmBeam  (ultime : gros rayon rose qui sort de sa bouche).
   Utilisation dans un kit : {..., vfx:"rcmPunch"} / "rcmPose" / "rcmBeam".
   Même convention que guldo-fx.js : la cible porte u.va == nom de l'animation (via vfx).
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
const SPIKE="polygon(50% 0,62% 34%,100% 18%,72% 48%,100% 82%,62% 64%,50% 100%,38% 64%,0 82%,28% 48%,0 18%,38% 34%)";

/* ---------- Attaque de base : coup de poing classique ----------
   Recul d'élan, ruée sur la cible, impact (flash, étoile, onde de choc), la cible tremble. */
NV.rcmPunch=async u=>{const a=uEl(u),T=tgOf(u,"rcmPunch")[0];if(!a||!T)return;
 const A=ctr(a),p=ctr(T),dx=p.x-A.x,dy=p.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,ang=Math.atan2(dy,dx);
 /* élan : il recule et bande le bras */
 tn(160,0,.25,"sine",.08,0);
 a.animate([{transform:"none"},
  {transform:`translate(${-ux*16}px,${-uy*16}px) scale(.94) rotate(${-ux*5}deg)`,offset:.35},
  {transform:`translate(${dx*.72}px,${dy*.72}px) scale(1.18) rotate(${ux*6}deg)`,offset:.5},
  {transform:`translate(${dx*.72}px,${dy*.72}px) scale(1.18) rotate(${ux*6}deg)`,offset:.62},
  {transform:"none"}],{duration:950,easing:"ease-in-out"});
 /* traînées de vitesse pendant la ruée */
 for(let i=0;i<6;i++){const o=R(-34,34),L=R(70,150);
  fx(A.x-uy*o,A.y+ux*o,`width:${L}px;height:3px;transform-origin:0 50%;background:linear-gradient(90deg,#fff,transparent);border-radius:3px`,
   [{transform:`rotate(${ang}rad) translateX(0px) scaleX(.2)`,opacity:0},{transform:`rotate(${ang}rad) translateX(${d*.35}px) scaleX(1)`,opacity:.9,offset:.5},{transform:`rotate(${ang}rad) translateX(${d*.7}px) scaleX(.4)`,opacity:0}],420,330+i*15)}
 await wait(470);
 /* impact */
 nz(0,.16,.4);tn(110,0,.5,"square",.2,0);
 dot(p,150,"radial-gradient(#fff,#ffd27a 35%,#ff6a3c 60%,transparent 72%)",pop(.2,1.5),380,0,"mix-blend-mode:screen");
 fx(p.x,p.y,"width:150px;height:150px;background:#fff;clip-path:"+SPIKE+";filter:drop-shadow(0 0 10px #ff9a3c)",
  [{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,1.1,15),opacity:1,offset:.25},{transform:at(0,0,1.4,30),opacity:0}],420);
 dot(p,110,"transparent",[{transform:at(0,0,.2),opacity:.95},{transform:at(0,0,2.4),opacity:0}],520,0,"border:5px solid #fff;box-shadow:0 0 18px #ff9a3c");
 fx(p.x,p.y-10,"font:900 62px/1 system-ui,sans-serif;filter:drop-shadow(0 0 10px #000)",
  [{transform:at(0,0,.3,-20),opacity:0},{transform:at(0,0,1.3,-10),opacity:1,offset:.25},{transform:at(0,-14,1.1,0),opacity:0}],620,0,"👊");
 debris(p,10,90,["#fff","#ffb04a","#ff6a3c"]);
 T.animate([{transform:"none"},{transform:`translate(${ux*30}px,${uy*30}px) scale(.92)`,offset:.2},{transform:`translate(${ux*8}px,${uy*8}px)`,offset:.6},{transform:"none"}],{duration:480,easing:"ease-out"});
 shake(T,8,300);
 await wait(560)};

/* ---------- Attaque avancée : pose spéciale (comme « Guldo ! », en rouge et or) ---------- */
NV.rcmPose=async u=>{const a=uEl(u);if(!a)return;const A=ctr(a);
 screen_("#1a000066",fade,1800);
 fx(A.x,A.y,"width:580px;height:580px;border-radius:50%;background:repeating-conic-gradient(from 0deg,#ff9a3c 0 6deg,transparent 6deg 18deg);-webkit-mask:radial-gradient(circle,#000 18%,transparent 68%);mask:radial-gradient(circle,#000 18%,transparent 68%);mix-blend-mode:screen",
  [{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,1,-90),opacity:.95,offset:.25},{transform:at(0,0,1.15,-200),opacity:.9,offset:.8},{transform:at(0,0,1.3,-260),opacity:0}],1800);
 dot(A,270,"radial-gradient(#fff2d0,#ffb04a 35%,#e23b2e 60%,transparent 72%)",pop(.3,1.4),1500,0,"mix-blend-mode:screen");
 /* la carte prend la pose : gonflée, bras en l'air, petit tremblement de fierté */
 a.animate([{transform:"none"},{transform:"scale(1.34) rotate(5deg)",offset:.18},{transform:"scale(1.26) rotate(-4deg)",offset:.4},{transform:"scale(1.32) rotate(3deg)",offset:.65},{transform:"scale(1.32)",offset:.85},{transform:"none"}],{duration:1700});
 /* anneaux d'énergie qui s'élèvent */
 for(let i=0;i<3;i++)dot({x:A.x,y:A.y+30},180,"transparent",[{transform:at(0,0,.4),opacity:.9},{transform:at(0,-70,1.5),opacity:0}],1000,i*260,"border:4px solid #ffcf7a;box-shadow:0 0 16px #ff6a3c;mix-blend-mode:screen");
 tn(150,0,.7,"sawtooth",.1,0);tn(330,0,.5,"triangle",.12,350);tn(660,0,.4,"triangle",.1,700);
 for(let i=0;i<18;i++){const ang=R(0,6.28),d=R(70,210),s=R(16,34);
  fx(A.x,A.y,`width:${s}px;height:${s}px;background:${i%3?"#ffe3a0":"#ff8a5c"};clip-path:${STAR};filter:drop-shadow(0 0 6px #ff9a3c)`,
   [{transform:at(0,0,.1,0),opacity:0},{transform:at(Math.cos(ang)*d*.6,Math.sin(ang)*d*.6,1.2,60),opacity:1,offset:.35},{transform:at(Math.cos(ang)*d,Math.sin(ang)*d,.2,160),opacity:0}],R(900,1500),R(0,500))}
 fx(A.x,A.y-95,"font:900 26px/1 system-ui,sans-serif;color:#fff;-webkit-text-stroke:2px #a31a12;text-shadow:0 0 14px #ffb04a,0 0 30px #e23b2e;white-space:nowrap;letter-spacing:2px",
  [{transform:at(0,10,.3),opacity:0},{transform:at(0,0,1.25),opacity:1,offset:.25},{transform:at(0,-6,1),opacity:1,offset:.8},{transform:at(0,-20,1),opacity:0}],1500,200,u.n=="Recoome et Guldo"?"GULDO ET RECOOME !":"POSE SPÉCIALE RECOOME !");
 await wait(1750)};

/* ---------- Ultime : gros rayon rose qui sort de la bouche ---------- */
const PINK="#ff5fb8";
const mouthOf=e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height*.4}};
function beamTo(O,p,w,delay){const dx=p.x-O.x,dy=p.y-O.y,len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);
 const K=(sx,sy)=>`rotate(${ang}rad) scaleX(${sx}) scaleY(${sy})`;
 /* halo large puis cœur blanc */
 fx(O.x,O.y,`width:${len}px;height:${w*2.4}px;margin-top:${-w*1.2}px;transform-origin:0 50%;border-radius:${w}px;background:linear-gradient(180deg,transparent,${PINK}66 30%,${PINK}aa 50%,${PINK}66 70%,transparent);filter:blur(6px);mix-blend-mode:screen`,
  [{transform:K(0,.2),opacity:0},{transform:K(1,1),opacity:1,offset:.18},{transform:K(1,1.15),opacity:1,offset:.78},{transform:K(1,.1),opacity:0}],1050,delay);
 fx(O.x,O.y,`width:${len}px;height:${w}px;margin-top:${-w/2}px;transform-origin:0 50%;border-radius:${w}px;background:linear-gradient(180deg,${PINK},#fff 35%,#fff 65%,${PINK});box-shadow:0 0 28px ${PINK},0 0 70px ${PINK};mix-blend-mode:screen`,
  [{transform:K(0,.2),opacity:0},{transform:K(1,1),opacity:1,offset:.18},{transform:K(1,1.12),opacity:1,offset:.78},{transform:K(1,.1),opacity:0}],1050,delay);
 /* boules d'énergie qui courent le long du rayon */
 for(let i=0;i<10;i++){const s=R(18,34),t=i/10;
  dot(O,s,`radial-gradient(#fff,${PINK} 60%,transparent 75%)`,[{transform:at(0,0,.5),opacity:0},{transform:at(dx*(t+.05),dy*(t+.05),1),opacity:.95,offset:.3},{transform:at(dx,dy,.6),opacity:0}],R(420,640),delay+i*55,"mix-blend-mode:screen")}}

NV.rcmBeam=async u=>{const a=uEl(u),Ts=tgOf(u,"rcmBeam");if(!a||!Ts.length)return;
 const O=mouthOf(a);
 /* 1) charge : boule rose à la bouche, particules qui convergent, la carte vibre */
 screen_("#2a0020aa",[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.85},{opacity:0}],2300);
 tn(120,0,1.1,"sawtooth",.08,0);tn(240,0,.9,"sawtooth",.1,500);
 a.animate([{transform:"none"},{transform:"scale(1.08)"},{transform:"scale(1.12) translateY(-3px)"},{transform:"scale(1.12)"},{transform:"none"}],{duration:1100});
 shake(a,3,1000);
 dot(O,230,`radial-gradient(#fff,${PINK} 40%,transparent 70%)`,[{transform:at(0,0,.1),opacity:0},{transform:at(0,0,.7),opacity:.9,offset:.6},{transform:at(0,0,1),opacity:1,offset:.95},{transform:at(0,0,1.3),opacity:0}],1100,0,"mix-blend-mode:screen");
 for(let i=0;i<22;i++){const ang=R(0,6.28),d=R(90,190),s=R(6,14);
  dot(O,s,i%2?"#fff":PINK,[{transform:at(Math.cos(ang)*d,Math.sin(ang)*d,1),opacity:0},{transform:at(Math.cos(ang)*d*.6,Math.sin(ang)*d*.6,1),opacity:1,offset:.4},{transform:at(0,0,.3),opacity:0}],R(600,950),R(0,350),"box-shadow:0 0 10px "+PINK)}
 await wait(1100);
 /* 2) tir : recul de la carte, rayon vers chaque cible */
 nz(0,.5,.4);tn(70,0,1.1,"sine",.3,0);tn(900,0,.6,"triangle",.1,100);
 const A0=ctr(a);
 a.animate([{transform:"none"},{transform:"translateX(-12px) scale(1.1)",offset:.1},{transform:"translateX(-6px) scale(1.1)",offset:.8},{transform:"none"}],{duration:1050});
 fx(O.x,O.y,"width:160px;height:160px;border-radius:50%;background:radial-gradient(#fff,#ff5fb8 45%,transparent 72%);mix-blend-mode:screen",
  [{transform:at(0,0,.4),opacity:0},{transform:at(0,0,1.4),opacity:1,offset:.2},{transform:at(0,0,1.1),opacity:.9,offset:.8},{transform:at(0,0,.3),opacity:0}],1050);
 screen_("#ff5fb833",[{opacity:0},{opacity:1,offset:.2},{opacity:.7,offset:.8},{opacity:0}],1050);
 Ts.forEach(T=>{const p=ctr(T);beamTo(O,p,70,0);
  /* 3) impact : explosion rose, onde de choc, la cible est repoussée */
  setTimeout(()=>{nz(0,.3,.4);
   dot(p,260,`radial-gradient(#fff,${PINK} 38%,#ff2a8a 58%,transparent 72%)`,pop(.2,2),900,0,"mix-blend-mode:screen");
   dot(p,140,"transparent",[{transform:at(0,0,.2),opacity:.95},{transform:at(0,0,3),opacity:0}],800,0,`border:6px solid ${PINK};box-shadow:0 0 22px ${PINK}`);
   debris(p,14,130,["#fff",PINK,"#ff2a8a"]);
   const dx=p.x-O.x,dy=p.y-O.y,d=Math.hypot(dx,dy)||1;
   T.animate([{transform:"none"},{transform:`translate(${dx/d*36}px,${dy/d*36}px) scale(.9)`,offset:.15},{transform:`translate(${dx/d*14}px,${dy/d*14}px)`,offset:.7},{transform:"none"}],{duration:900,easing:"ease-out"});
   shake(T,12,700)},180)});
 await wait(1250)};

/* Animations combinées : orchestration des animations existantes, sans nouveaux effets visuels. */
NV.rgBase=async u=>{
 const T=u.rgTarget&&u.rgTarget.hp>0?[u.rgTarget]:[];
 try{
  T.forEach(x=>x.va="rcmPunch");
  if(NV.rcmPunch)await NV.rcmPunch(u);
  const a=uEl(u);
  if(a){a.animate([{transform:"none"},{transform:"translateX(-16px) scale(.96)"},{transform:"none"}],{duration:360,easing:"ease-out"});await wait(360)}
  T.filter(x=>x.hp>0).forEach(x=>x.va="gldRock");
  if(NV.gldRock)await NV.gldRock(u);
 }finally{if(u.rgTarget)delete u.rgTarget}
};
NV.rgPose=async u=>{if(NV.rcmPose)await NV.rcmPose(u)};
NV.rgUlt=async u=>{
 const T=FO(u).filter(x=>x.hp>0),target=u.rgTarget&&u.rgTarget.hp>0?u.rgTarget:null;
 try{
  T.forEach(x=>x.va="gldStop");
  if(NV.gldStop)await NV.gldStop(u);
  if(target&&target.hp>0){target.va="rcmBeam";if(NV.rcmBeam)await NV.rcmBeam(u)}
 }finally{if(u.rgTarget)delete u.rgTarget}
};
})();
