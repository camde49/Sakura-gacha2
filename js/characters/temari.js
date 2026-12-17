/* Temari (R) : animations des 3 attaques + passif « Protection contre les projectiles ».
   Les dégâts, cibles et recharges des attaques restent ceux d'origine : seuls le nom et l'animation changent. */
(function(){
"use strict";
if(typeof NV=="undefined"||typeof mkU0=="undefined")return;
const NAME="Temari",PID="ptem";
const CHANCE=1;  /* chance de dévier un projectile : 1 = toujours, 0.5 = une fois sur deux */
const PROJ=/kunai|shuriken|kikoha|boules? de ki|\btir\b|fl[eè]che|\bballes?\b|projectile|dague|boulet/i;

PS[PID]=["Protection contre les projectiles","Temari souffle les projectiles (kunai, shuriken, kikoha, tirs, flèches, balles) et les dévie : elle ne subit aucun dégât. Inactif si elle est immobilisée."];

const _mk=mkU0;
mkU0=function(){const u=_mk.apply(this,arguments);
 if(u&&u.n==NAME&&u.mv){u.ps=Array.from(new Set([...(u.ps||[]),PID]));
  [["Coup d’éventail","tmFan"],["Tornade","tmTornado"],["Tempête de lames","tmStorm"]].forEach(([nm,vfx],i)=>{
   if(u.mv[i])u.mv[i]={...u.mv[i],nm,vfx,pre:1}})}
 return u};

/* ---------- Dessins (sans emoji ni image) ---------- */
const FAN=`<svg viewBox="-60 -70 120 100" width="100%" height="100%"><path d="M0 20L-55 -18A68 68 0 0 1 55 -18Z" fill="#e9e1cf" stroke="#2b2b33" stroke-width="4"/><path d="M0 20L-38 -34M0 20L-14 -46M0 20L14 -46M0 20L38 -34" stroke="#2b2b33" stroke-width="3"/><g fill="#7b3fa8"><circle cx="-24" cy="-24" r="6"/><circle cy="-31" r="6"/><circle cx="24" cy="-24" r="6"/></g><circle cy="20" r="6" fill="#2b2b33"/></svg>`;
const WEAPONS=[
 `<svg viewBox="0 0 60 24" width="100%" height="100%"><path d="M60 12L34 3L24 12L34 21Z" fill="#c9d2e0" stroke="#fff"/><rect x="10" y="9" width="15" height="6" fill="#30343c"/><circle cx="6" cy="12" r="4" fill="none" stroke="#aab" stroke-width="2.5"/></svg>`,
 `<svg viewBox="-20 -20 40 40" width="100%" height="100%"><path d="M0 -19L5 -5L19 0L5 5L0 19L-5 5L-19 0L-5 -5Z" fill="#b9c3d3" stroke="#fff"/><circle r="3.5" fill="#222"/></svg>`,
 `<svg viewBox="0 0 70 16" width="100%" height="100%"><path d="M0 8L52 5L70 8L52 11Z" fill="#dfe6f2"/><path d="M14 2V14" stroke="#7a4a1a" stroke-width="4"/></svg>`];
const WIND=`<svg viewBox="-50 -50 100 100" width="100%" height="100%" fill="none" stroke-linecap="round"><path d="M-40 6C-30 -34 30 -38 38 -6C43 16 16 28 2 14C-8 2 8 -12 18 -2" stroke="#eafffb" stroke-width="6"/><path d="M-44 22C-20 44 24 40 42 16M-34 -24C-12 -46 22 -44 36 -30" stroke="#8fe8d6" stroke-width="4"/></svg>`;

/* ---------- Outils ---------- */
const mk=(x,y,w,h,html,css)=>{const e=document.createElement("div");
 e.style.cssText=`position:fixed;left:${x-w/2}px;top:${y-h/2}px;width:${w}px;height:${h}px;pointer-events:none;z-index:9400;${css||""}`;
 e.innerHTML=html||"";document.body.appendChild(e);return e};
const run=(e,kf,o)=>e.animate(kf,{fill:"forwards",...o}).finished.catch(()=>{}).then(()=>e.remove());
const move=(x,y,more="")=>({transform:`translate(${x}px,${y}px) ${more}`});
const reset=a=>a.getAnimations().forEach(x=>x.cancel());
const gust=(x,y,s,dx,dy,ms,delay)=>run(mk(x,y,s,s,WIND,"opacity:0;filter:drop-shadow(0 0 8px #8fe8d6)"),
 [{transform:"translate(0,0) rotate(0) scale(.3)",opacity:0},{opacity:1,offset:.25},{transform:`translate(${dx}px,${dy}px) rotate(420deg) scale(1.3)`,opacity:0}],{duration:ms,delay:delay||0,easing:"ease-out"});
const slash=(x,y,len,ang)=>run(mk(x,y,len,5,"","background:linear-gradient(90deg,transparent,#fff,transparent);filter:drop-shadow(0 0 7px #8fe8d6);border-radius:3px;z-index:9600"),
 [{transform:`rotate(${ang}deg) scaleX(0)`,opacity:1},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:1,offset:.45},{transform:`rotate(${ang}deg) scaleX(1.2)`,opacity:0}],{duration:240,easing:"ease-out"});
const shake=(el,px)=>el.animate([move(0,0),move(px,-4,"rotate(5deg)"),move(-px,3,"rotate(-5deg)"),move(0,0)],{duration:180});

/* tornade : anneaux empilés en entonnoir dont les traits tournent */
function tornado(T,w,h,ms){
 const rings=Array.from({length:11},(_,i)=>{const p=i/10,rx=12+p*42,y=148-p*132;
  return `<ellipse cx="60" cy="${y}" rx="${rx}" ry="${5+p*8}" stroke="${i%2?"#eafffb":"#6fd9c4"}" stroke-width="${3+p*3}" stroke-dasharray="${rx*2.4} ${rx*1.1}" opacity="${.95-p*.25}"/>`}).join("");
 const e=mk(T.x,T.y-h*.12,w,h,`<svg viewBox="0 0 120 165" width="100%" height="100%" fill="none" preserveAspectRatio="none">${rings}</svg>`,"filter:drop-shadow(0 0 12px #6fd9c4);transform-origin:50% 100%");
 e.querySelectorAll("ellipse").forEach((r,i)=>r.animate([{strokeDashoffset:0,transform:"translateX(-4px)"},{strokeDashoffset:-Number(r.getAttribute("rx"))*3.5,transform:"translateX(4px)"}],{duration:260+i*14,iterations:Infinity}));
 run(e,[{opacity:0,transform:"scale(.1,.1)"},{opacity:1,transform:"scale(1,1)",offset:.2},{opacity:1,transform:"scale(1.08,1.04)",offset:.85},{opacity:0,transform:"scale(1.6,1.2)"}],{duration:ms,easing:"ease-out"})}

/* la carte visée est soulevée et tourne dans la tornade */
const lift=(t,ms)=>t.animate([move(0,0),move(-12,-22,"rotate(-14deg)"),move(14,-40,"rotate(16deg) scale(.94)"),move(-14,-48,"rotate(-18deg) scale(.92)"),move(12,-36,"rotate(12deg) scale(.95)"),move(-8,-20,"rotate(-8deg)"),move(0,0)],{duration:ms,easing:"ease-in-out"}).finished.catch(()=>{});

/* ---------- Attaque de base : elle s'approche et frappe à l'éventail ---------- */
NV.tmFan=async(u,v)=>{const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const t=ts[0],T=ctr(t);
 const dx=T.x-A.x,dy=T.y-A.y,d=Math.hypot(dx,dy)||1,r=Math.max(0,d-T.h*.7),x=dx/d*r,y=dy/d*r;
 sfxSwing();
 await nA(a,[move(0,0),move(x,y,"scale(1.08)")],{duration:380,easing:"ease-in"});
 const S=T.h*1.1,side=A.x+x>T.x+5?-1:1;
 for(let i=0;i<3;i++){const s=(i%2?-1:1)*side,big=i==2;
  run(mk(T.x-s*T.h*.25,T.y,S,S,FAN,"z-index:9500;transform-origin:50% 75%"),
   [{transform:`rotate(${-s*110}deg) scale(.7)`,opacity:.3},{transform:`rotate(${s*20}deg) scale(${big?1.5:1.1})`,opacity:1,offset:.55},{transform:`rotate(${s*80}deg) scale(1)`,opacity:0}],{duration:big?340:260,easing:"ease-in"});
  nA(a,[move(x,y,"scale(1.08)"),move(x,y,`rotate(${s*12}deg) scale(1.14)`),move(x,y,"scale(1.08)")],{duration:220});
  sfxSwing();await sl(big?190:140);
  for(let k=0;k<(big?7:4);k++){const g=k/(big?7:4)*Math.PI*2+i;gust(T.x,T.y,T.h*(big?1:.7),Math.cos(g)*T.h*.8,Math.sin(g)*T.h*.6,big?520:380,k*20)}
  noise(0,.3,.35);sfxThwack();nRing(T,"#c9fff3",big?3.2:1.8);nBurst(T,big?16:7,big?100:60);shake(t,big?18:9);
  await sl(big?350:150)}
 await nA(a,[move(x,y,"scale(1.08)"),move(0,0)],{duration:300,easing:"ease-out"});reset(a)};

/* ---------- Attaque avancée : tornade sur 1 adversaire ---------- */
NV.tmTornado=async(u,v)=>{const{a,A,ts}=nT(u,v);if(!a||!ts.length)return;
 const C=ts.map(ctr),dir=C[0].y<A.y?1:-1;
 await nA(a,[move(0,0),move(0,dir*18,"rotate(-12deg) scale(1.08)")],{duration:260});
 const fan=mk(A.x,A.y,A.h*1.2,A.h*1.2,FAN,"z-index:9500;transform-origin:50% 75%");
 tone(140,0,1.2,"sawtooth",.05,700);
 await run(fan,[{transform:"rotate(-130deg) scale(.4)",opacity:0},{transform:"rotate(-110deg) scale(1.2)",opacity:1,offset:.5},{transform:"rotate(100deg) scale(1.2)",opacity:1,offset:.8},{transform:"rotate(120deg) scale(1)",opacity:0}],{duration:650,easing:"ease-in"});
 nA(a,[move(0,dir*18,"rotate(-12deg)"),move(0,-dir*14,"rotate(14deg)"),move(0,0)],{duration:350});
 C.forEach(T=>{for(let i=0;i<5;i++)gust(A.x,A.y,60,T.x-A.x+(i-2)*14,T.y-A.y,420,i*50)});
 await sl(500);
 noise(0,1.3,.5);
 C.forEach(T=>tornado(T,T.h*1.6,T.h*2.1,1500));
 await sl(220);
 const all=ts.map(t=>lift(t,1100));
 for(let i=0;i<5;i++){C.forEach(T=>{slash(T.x,T.y-35+Math.random()*30,T.h*.9,-30+Math.random()*60);nBurst(T,5,70)});sfxSwing();await sl(180)}
 await Promise.all(all);
 C.forEach(T=>nRing(T,"#c9fff3",3.5));sfxThwack();await sl(300);reset(a)};

/* ---------- Ultime : pluie d'armes ninja, puis tornade qui les aspire ---------- */
NV.tmStorm=async(u,v)=>{const{a,A,ts}=nT(u,v);if(!a||!ts.length)return;
 const C=ts.map(ctr),N=innerWidth<600?130:200,W=[];
 const veil=mk(innerWidth/2,innerHeight/2,innerWidth,innerHeight,"","background:#04141a;z-index:9300;opacity:0");
 veil.animate([{opacity:0},{opacity:.6}],{duration:300,fill:"forwards"});
 await nA(a,[move(0,0),move(0,-24,"scale(1.15)")],{duration:300});
 /* 1) des centaines de kunai, shuriken et dagues partent vers les cibles */
 for(let i=0;i<N;i++){const T=C[i%C.length],kind=i%3,size=kind==1?22:36;
  const x=T.x+(Math.random()-.5)*T.h*2.2,y=T.y+(Math.random()-.5)*T.h*1.8;
  const e=mk(A.x,A.y,size,kind==1?size:size*.4,WEAPONS[kind],"opacity:0;filter:drop-shadow(0 0 4px #bfefff)");
  const g=Math.atan2(y-A.y,x-A.x),end=`translate(${x-A.x}px,${y-A.y}px) rotate(${kind==1?g+9:g}rad)`;
  e.animate([{transform:`rotate(${g}rad)`,opacity:1},{transform:end,opacity:1}],{duration:420,delay:i*3.5,fill:"forwards",easing:"ease-out"});
  W.push({e,T,x,y,kind,dx:x-A.x,dy:y-A.y,a0:Math.random()*Math.PI*2,hgt:Math.random(),sp:.8+Math.random()*.5})}
 for(let i=0;i<8;i++){sfxSwing();await sl(90)}
 await sl(500);
 /* 2) la tornade se lève et aspire les armes */
 tone(100,0,2.4,"sawtooth",.08,900);noise(0,2.4,.55);
 C.forEach(T=>tornado(T,T.h*2.3,T.h*2.9,2700));
 nA(a,[move(0,-24,"scale(1.15)"),move(0,-10,"rotate(-18deg)"),move(0,-24,"rotate(18deg)"),move(0,0)],{duration:500});
 const DUR=2300,t0=performance.now();let alive=true;
 const spin=now=>{if(!alive)return;const s=now-t0,pull=Math.min(1,s/550);
  for(const w of W){const{T}=w,h=(w.hgt+s/1900*w.sp)%1,rx=T.h*(.2+h*.75),g=w.a0+s/1000*11*w.sp;
   const x=T.x+Math.cos(g)*rx,y=T.y+T.h*.7-h*T.h*2+Math.sin(g)*rx*.25;
   const X=w.x+(x-w.x)*pull,Y=w.y+(y-w.y)*pull;
   if(!w.c){w.c=1;w.e.style.opacity="1";w.e.getAnimations().forEach(n=>n.cancel())}
   w.e.style.transform=`translate(${X-(w.x-w.dx)}px,${Y-(w.y-w.dy)}px) rotate(${w.kind==1?g*3:g+Math.PI/2}rad) scale(${.85+Math.sin(g)*.25})`}
  requestAnimationFrame(spin)};
 requestAnimationFrame(spin);
 await sl(450);
 const all=ts.map(t=>lift(t,1850));
 /* 3) les armes tranchent la cible plusieurs fois */
 for(let i=0;i<12;i++){C.forEach((T,j)=>{slash(T.x+(Math.random()-.5)*30,T.y-30+(Math.random()-.5)*50,T.h*1.4,Math.random()*180);
   if(i%2==0)nBurst(T,6,90);shake(ts[j],i%2?10:-10)});
  if(i%3==0)sfxThwack();else sfxSwing();await sl(130)}
 await Promise.all(all);
 /* 4) explosion finale */
 alive=false;
 W.forEach(w=>{const{T}=w,bx=(Math.random()-.5)*T.h*6,by=(Math.random()-.5)*T.h*6,from=w.e.style.transform;
  run(w.e,[{transform:from,opacity:1},{transform:`translate(${T.x-(w.x-w.dx)+bx}px,${T.y-(w.y-w.dy)+by}px) rotate(${w.a0*3}rad)`,opacity:0}],{duration:450,easing:"ease-out"})});
 C.forEach((T,j)=>{slash(T.x,T.y,T.h*2.4,45);slash(T.x,T.y,T.h*2.4,-45);nRing(T,"#ffffff",4.5);nBurst(T,24,140);nShake(ts[j])});
 noise(0,.6,.6);sfxThwack();
 await run(veil,[{opacity:.6},{opacity:0}],{duration:450});reset(a)};

/* ---------- Passif : le vent dévie les projectiles ---------- */
function deflectFx(att,d){const e=uEl(d);if(!e)return;const T=ctr(e),ea=uEl(att),A=ea?ctr(ea):{x:T.x,y:T.y-200};
 const g=Math.atan2(A.y-T.y,A.x-T.x),px=T.x+Math.cos(g)*T.h*.65,py=T.y+Math.sin(g)*T.h*.65;
 run(mk(px,py,T.h*1.2,T.h*1.2,FAN,"z-index:9500;transform-origin:50% 75%"),[{transform:"rotate(-100deg) scale(.6)",opacity:0},{transform:"rotate(0) scale(1.1)",opacity:1,offset:.4},{transform:"rotate(100deg) scale(1)",opacity:0}],{duration:420});
 for(let i=0;i<6;i++)gust(px,py,T.h*.8,(i-2.5)*22,Math.sin(g)*60,520,i*35);
 [-1,1].forEach(s=>{const k=mk(px,py,40,16,WEAPONS[0],"z-index:9500");
  run(k,[{transform:`rotate(${g+Math.PI}rad)`,opacity:1},{transform:`translate(${s*T.h*1.8}px,${-T.h*.7}px) rotate(${s*14}rad)`,opacity:0}],{duration:650,easing:"ease-out"})});
 noise(0,.4,.4);sfxSwing();try{nPop(T,"Dévié !",30,900,-30)}catch(x){}}

const _hit=hit;
hit=function(a,d,mv){
 if(d&&d.n==NAME&&d.ps&&d.ps.includes(PID)&&d.hp>0&&!(d.imm>0)&&a&&a.side!=d.side&&mv&&PROJ.test(mv.nm||"")&&Math.random()<CHANCE){
  hit.dg=true;hit.crit=false;hit.ab=0;d.fx="Projectile dévié";
  try{deflectFx(a,d)}catch(x){console.error("[temari]",x)}
  if(B)B.log.push(`🌬️ ${d.n} dévie « ${mv.nm} » de ${a.n} avec son éventail`);
  return 0}
 return _hit.apply(this,arguments)};
})();
