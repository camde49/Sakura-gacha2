/* =====================================================================
   LUFFY (Enies Lobby) — animations de combat (le kit et les règles sont dans luffy.js, chargé juste avant).
   Enregistre dans NV : lfPistol, lfBazooka, lfAxe, lfPistolUp, lfBazookaUp, lfAxeUp (versions améliorées), lfRebound (renvoi des balles)
   lfForm (aura Gear Second), les attaques Gear Second lfJPistol / lfJBazooka / lfJGatling / lfStomp (représailles), plus LUFFY.video(src) pour la vidéo de transformation.
   Les membres allongés sont dessinés image par image (requestAnimationFrame) entre la carte de Luffy et la cible ; aucune règle de jeu ici.
   Chaque animation est protégée : en cas d'erreur, les éléments temporaires sont retirés et le combat continue.
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||!NV||typeof nEl!="function"||typeof nT!="function"||!window.LUFFY)return;
const PI=Math.PI,cl=x=>Math.max(0,Math.min(1,x)),eo=x=>1-Math.pow(1-cl(x),3),ei=x=>cl(x)*cl(x),lp=(a,b,p)=>a+(b-a)*p;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const pt=el=>{const r=el.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}};
const mix=(A,B,p)=>({x:lp(A.x,B.x,p),y:lp(A.y,B.y,p)});
const SK="linear-gradient(180deg,#ffd9b0,#e9a46e 55%,#c47a48)",OUT="2px solid #4a2a14";
const tmp=new Set();
const mk=(c,x,y,w,h,s)=>{const e=nEl(c,x,y,w,h,s);tmp.add(e);return e};
const rm=e=>{try{e.remove()}catch(x){}tmp.delete(e)};
const clean=()=>{[...tmp].forEach(rm)};
function frames(ms,fn,ease){return new Promise(res=>{const t0=performance.now();const f=now=>{const p=cl((now-t0)/ms);try{fn(ease?ease(p):p,p)}catch(e){}if(p<1)requestAnimationFrame(f);else res()};requestAnimationFrame(f)})}
/* membre allongé : une barre (peau) de A à F et un poing / pied rond en F */
function limb(th,foot){
 const bar=mk("",0,0,10,th,`transform-origin:0 50%;z-index:77;opacity:0;border-radius:${th}px;background:${SK};border:${OUT};box-shadow:inset 0 -3px 0 rgba(120,60,20,.35),0 0 10px rgba(255,200,120,.5)`);
 const f=th*(foot?2.2:1.9),fist=mk("",0,0,f,foot?f*.8:f,`z-index:78;opacity:0;border-radius:${foot?"45% 55% 50% 50%":"50%"};background:radial-gradient(circle at 35% 30%,#ffe2bf,#e9a46e 65%,#b86c3c);border:${OUT};box-shadow:0 0 12px rgba(255,190,110,.6)`);
 return{set(A,F){const dx=F.x-A.x,dy=F.y-A.y,len=Math.hypot(dx,dy)||1;
  bar.style.left=A.x+"px";bar.style.top=(A.y-th/2)+"px";bar.style.width=len+"px";bar.style.transform=`rotate(${Math.atan2(dy,dx)*180/PI}deg)`;bar.style.opacity=1;
  fist.style.left=(F.x-f/2)+"px";fist.style.top=(F.y-(foot?f*.4:f/2))+"px";fist.style.opacity=1},
  kill(){rm(bar);rm(fist)}}}
/* impacts */
function flash(T,s,col){const e=mk("",T.x-40*s,T.y-40*s,80*s,80*s,`z-index:80;border-radius:50%;background:radial-gradient(circle,#fff 0,${col||"#ffd27a"} 40%,transparent 70%)`);
 nA(e,[{transform:"scale(.3)",opacity:1},{transform:"scale(1.5)",opacity:0}],{duration:360,easing:"ease-out"}).then(()=>rm(e))}
function impact(T,te,s,big){flash(T,s*(big?2.2:1.3));nRing(T,"#ffd27a",big?4.2:2.6);if(big)setTimeout(()=>nRing(T,"#ff7a2a",5.5),90);nBurst(T,big?26:12,(big?150:80)*s);
 if(te)nShake(te);try{noise(0,big?.35:.18,big?.4:.25);tone(big?90:160,0,.25,"square",big?.2:.14,40)}catch(e){}}
function tint(bg,ms,op){const e=mk("",0,0,innerWidth,innerHeight,`z-index:60;background:${bg};opacity:0`);nA(e,[{opacity:0},{opacity:op||.5,offset:.2},{opacity:op||.5,offset:.75},{opacity:0}],{duration:ms}).then(()=>rm(e))}
function shakeAll(a,ms){const w=document.getElementById("w")||document.body;w.animate([{transform:"none"},{transform:`translate(${-a}px,${a/2}px)`},{transform:`translate(${a}px,${-a/2}px)`},{transform:`translate(${-a/2}px,${-a/2}px)`},{transform:"none"}],{duration:ms||320})}
const hop=(el,h,ms,dl,rot)=>el.animate([{transform:"none"},{transform:`translateY(${-h}px) rotate(${rot||0}deg)`,offset:.3},{transform:`translateY(${-h*.9}px) rotate(${-(rot||0)/2}deg)`,offset:.75},{transform:"none"}],{duration:ms,delay:dl||0,easing:"cubic-bezier(.2,.7,.3,1)"});
const kick=(el,A,T,d,ms)=>{const dx=T.x-A.x,dy=T.y-A.y,l=Math.hypot(dx,dy)||1;el.animate([{transform:"none"},{transform:`translate(${dx/l*d}px,${dy/l*d}px) scale(.96)`,offset:.25},{transform:"none"}],{duration:ms||420,easing:"ease-out"})};
const sc=A=>Math.max(.7,Math.min(1.4,A.w/110));
const cen=ts=>ts.reduce((c,e)=>{const p=pt(e);return{x:c.x+p.x/ts.length,y:c.y+p.y/ts.length}},{x:0,y:0});
const move=(a,A,P,ms,s)=>a.animate([{transform:"none"},{transform:`translate(${P.x-A.x}px,${P.y-A.y}px) scale(${s||1.08})`}],{duration:ms,fill:"forwards",easing:"ease-out"});
const safe=(name,fn)=>async function(u,v){let ctx;try{ctx=nT(u,v);if(!ctx.a||!ctx.ts.length)return;await fn(u,ctx)}catch(e){console.error("[luffy-fx]",name,e)}finally{clean()}};
const prim=(u,ts)=>{const p=u.lfPri&&uEl(u.lfPri);return p||ts[0]};

/* ---- Pistol : le poing part comme une balle ---- */
async function pistol(a,A,Tel,s,th){
 const T=pt(Tel),L=limb(th*s),F=mix(A,T,.82);
 try{tone(260,0,.15,"sine",.06,900);
  a.animate([{transform:"none"},{transform:`translate(${(A.x-T.x)*.03}px,${(A.y-T.y)*.03}px) scale(.97,1.04)`,offset:.5},{transform:"none"}],{duration:200});
  await wait(60);
  await frames(110,p=>L.set(A,mix(A,F,p)),eo);
  impact(T,Tel,s);kick(Tel,A,T,16);
  await wait(70);
  await frames(170,p=>L.set(A,mix(F,A,p)),ei)}
 finally{L.kill()}}
/* ---- Bazooka : deux bras tendus loin derrière, projetés d'un coup ---- */
async function bazooka(a,A,Tel,s,wind){
 const T=pt(Tel),dx=T.x-A.x,dy=T.y-A.y,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l,nx=-uy,ny=ux;
 const L1=limb(20*s),L2=limb(20*s),sp=A.w*.22;
 const sh=o=>({x:A.x+nx*o,y:A.y+ny*o}),back=(o,p,w)=>({x:A.x-ux*300*s*p+nx*(o+Math.sin(p*18)*w*(1-p*.4)),y:A.y-uy*300*s*p+ny*(o+Math.sin(p*18)*w*(1-p*.4))});
 try{tone(120,0,.5,"sawtooth",.05,420);
  await frames(wind||330,p=>{L1.set(sh(-sp),back(-sp*1.3,p,8*s));L2.set(sh(sp),back(sp*1.3,p,8*s))},eo);
  await frames(200,p=>{const w=(1-p)*5*s;L1.set(sh(-sp),back(-sp*1.3,1,w));L2.set(sh(sp),back(sp*1.3,1,-w))});
  try{tone(70,0,.12,"square",.14,30)}catch(e){}
  const E1={x:T.x+nx*-sp*.5,y:T.y+ny*-sp*.5},E2={x:T.x+nx*sp*.5,y:T.y+ny*sp*.5},B1=back(-sp*1.3,1,0),B2=back(sp*1.3,1,0);
  await frames(95,p=>{L1.set(sh(-sp),mix(B1,E1,p));L2.set(sh(sp),mix(B2,E2,p))},ei);
  impact(T,Tel,s,1);shakeAll(11,300);kick(Tel,A,T,38,520);
  await wait(110);
  await frames(240,p=>{L1.set(sh(-sp),mix(E1,sh(-sp),p));L2.set(sh(sp),mix(E2,sh(sp),p))},ei)}
 finally{L1.kill();L2.kill()}}
/* ---- Axe : jambe vers le ciel puis écrasée au sol ---- */
async function axe(a,A,ts,s,hi){
 const C=cen(ts),P1=mix(A,C,.62),L=limb(34*s,1);
 const top={x:P1.x,y:-180},mov=move(a,A,P1,260,1.12);
 try{await wait(250);tone(200,0,.5,"sawtooth",.05,700);
  await frames(380,p=>L.set(P1,mix(P1,top,p)),eo);
  tint("radial-gradient(circle at 50% 30%,rgba(0,0,0,0),rgba(0,0,0,.65))",900,.6);
  await frames(240,p=>{L.set(P1,{x:top.x+Math.sin(p*40)*4,y:top.y})});
  await frames(105,p=>L.set(P1,mix(top,C,p)),ei);
  shakeAll(16,420);
  for(const e of ts){const T=pt(e);impact(T,e,s,1);hop(e,(hi?135:70)*s,hi?1700:760,0,(T.x<C.x?-1:1)*7)}
  const g=mk("",C.x-170*s,C.y-26*s,340*s,52*s,"z-index:79;border-radius:50%;background:radial-gradient(ellipse,rgba(255,240,200,.95),rgba(255,120,30,.6) 45%,transparent 72%)");
  nA(g,[{transform:"scale(.2)",opacity:1},{transform:"scale(1.6)",opacity:0}],{duration:620,easing:"ease-out"}).then(()=>rm(g));
  if(!hi){await wait(220);await frames(260,p=>L.set(P1,mix(C,P1,p)),ei)}
  else await frames(120,p=>L.set(P1,mix(C,P1,p)),ei)}
 finally{L.kill();mov.cancel()}}
/* ---- barrage de coups de poing (Axe améliorée) ---- */
async function barrage(a,A,ts,s){
 const C=cen(ts),up=mix(A,{x:C.x,y:C.y+30*s},.7),mov=a.animate([{transform:"none"},{transform:`translate(${up.x-A.x}px,${up.y-A.y-60*s}px) scale(1.12)`}],{duration:230,fill:"forwards",easing:"ease-out"});
 const L1=limb(20*s),L2=limb(20*s);
 try{await wait(240);const Ao={x:up.x,y:up.y-60*s};tone(180,0,.8,"sawtooth",.04,500);
  const N=16;
  for(let i=0;i<N;i++){const e=ts[i%ts.length],T=pt(e),Lm=i%2?L1:L2,tgt={x:T.x+(Math.random()-.5)*T.w*.5,y:T.y+(Math.random()-.5)*T.h*.5},sh={x:Ao.x+(i%2?-1:1)*A.w*.2,y:Ao.y};
   Lm.set(sh,sh);
   await frames(52,p=>Lm.set(sh,mix(sh,tgt,p)),eo);
   flash(tgt,.9+i/N);nRing(tgt,"#ffd27a",1.6);nShake(e);if(i%3==0)nBurst(tgt,6,60*s);try{noise(0,.08,.2);tone(220+i*14,0,.07,"square",.1,90)}catch(x){}
   if(i%4==3)shakeAll(5+i/3,200);
   await frames(36,p=>Lm.set(sh,mix(tgt,sh,p)),ei)}
  L1.kill();L2.kill();
  for(const e of ts){impact(pt(e),e,s,1)}shakeAll(14,380);
  await wait(420)}
 finally{L1.kill();L2.kill();mov.cancel();
  a.animate([{transform:`translate(${up.x-A.x}px,${up.y-A.y-60*s}px)`},{transform:"none"}],{duration:300,easing:"ease-in"})}}

NV.lfPistol=safe("pistol",async(u,{a,A,ts})=>{const Ap=pt(a);await pistol(a,Ap,ts[0],sc(Ap),18)});
NV.lfBazooka=safe("bazooka",async(u,{a,ts})=>{const Ap=pt(a);await bazooka(a,Ap,ts[0],sc(Ap))});
NV.lfAxe=safe("axe",async(u,{a,ts})=>{const Ap=pt(a);await axe(a,Ap,ts.slice(0,3),sc(Ap),0)});

/* ---- Pistol améliorée : pistol puis coup de jambe en vague sur toute l'équipe ---- */
NV.lfPistolUp=safe("pistolUp",async(u,{a,ts})=>{
 const Ap=pt(a),s=sc(Ap),pr=prim(u,ts);
 aura(a);await pistol(a,Ap,pr,s,20);
 if(!u.lfPh2)return;
 const T=ts.map(e=>({e,p:pt(e)})).sort((x,y)=>x.p.x-y.p.x),C=cen(ts),L=limb(32*s,1);
 const y=C.y,x0=T[0].p.x-T[0].p.w,x1=T[T.length-1].p.x+T[T.length-1].p.w;const hitd=new Set();
 try{tone(150,0,.6,"sawtooth",.05,520);
  await frames(430,p=>{const F={x:lp(x0,x1,p),y:y+Math.sin(p*PI)*-10*s};L.set(Ap,F);
   for(const o of T)if(!hitd.has(o.e)&&F.x>=o.p.x-o.p.w*.25){hitd.add(o.e);impact(o.p,o.e,s,0);flash(o.p,2.2);hop(o.e,60*s,620,0,(o.p.x<C.x?-1:1)*6)}},ei);
  shakeAll(9,260);await wait(120);
  await frames(240,p=>L.set(Ap,mix({x:x1,y},Ap,p)),ei)}
 finally{L.kill()}});

/* ---- Bazooka améliorée : bazooka puis rapprochement et coup de poing à bras très tendu ---- */
NV.lfBazookaUp=safe("bazookaUp",async(u,{a,ts})=>{
 const Ap=pt(a),s=sc(Ap),pr=prim(u,ts);
 aura(a);await bazooka(a,Ap,pr,s,260);
 if(!u.lfPh2)return;
 const T=pt(pr),P=mix(Ap,T,.7),mov=move(a,Ap,P,200,1.1),L=limb(26*s),dx=T.x-P.x,dy=T.y-P.y,l=Math.hypot(dx,dy)||1,ux=dx/l,uy=dy/l;
 try{await wait(210);
  const back={x:P.x-ux*Math.max(innerWidth,innerHeight)*.55,y:P.y-uy*Math.max(innerWidth,innerHeight)*.55};
  tone(110,0,.45,"sawtooth",.05,380);
  await frames(300,p=>L.set(P,{x:lp(P.x,back.x,p)+Math.sin(p*24)*6*s,y:lp(P.y,back.y,p)+Math.cos(p*24)*6*s}),eo);
  await wait(130);
  await frames(85,p=>L.set(P,mix(back,T,p)),ei);
  impact(T,pr,s,1);shakeAll(13,320);kick(pr,P,T,44,560);
  const c=mk("",T.x-24*s,T.y-24*s,48*s,48*s,"z-index:79;border-radius:50%;border:3px dashed #9fd8ff");
  nA(c,[{transform:"scale(.5) rotate(0)",opacity:1},{transform:"scale(2.4) rotate(160deg)",opacity:0}],{duration:700}).then(()=>rm(c));
  await wait(100);
  await frames(260,p=>L.set(P,mix(T,P,p)),ei)}
 finally{L.kill();mov.cancel()}});

/* ---- Axe améliorée : Axe, ennemis propulsés plus haut, puis barrage de poings ---- */
NV.lfAxeUp=safe("axeUp",async(u,{a,ts})=>{
 const Ap=pt(a),s=sc(Ap),T3=ts.slice(0,3);
 aura(a);
 if(!u.lfPh2){await axe(a,Ap,T3,s,0);return}
 const task=axe(a,Ap,T3,s,1);
 await task;
 /* Garder les cibles en hauteur pendant tout le barrage : translate est indépendant
    de transform, utilisé par les secousses des impacts. */
 const lifted=T3.map(e=>({e,old:e.style.translate}));
 for(const o of lifted)o.e.style.translate=`0 ${-135*s}px`;
 try{await barrage(a,pt(a),T3,s)}
 finally{for(const o of lifted)o.e.style.translate=o.old}});

/* ---- Rebond : la carte s'étire, absorbe les balles, puis les renvoie toutes en même temps ---- */
NV.lfRebound=safe("rebound",async(u,{a,ts})=>{
 const Ap=pt(a),s=sc(Ap),Tel=ts[0],T=pt(Tel);
 const rn=(window.B&&B.la&&B.la.mv&&B.la.mv.lfN)||0,N=Math.max(3,Math.min(14,rn*2+2));
 const el=a.animate([{transform:"none"},{transform:"scale(1.22,.82)"},{transform:"scale(.86,1.16)"},{transform:"scale(1.14,.9)"},{transform:"scale(.95,1.05)"},{transform:"none"}],{duration:620,easing:"ease-in-out"});
 try{tone(300,0,.5,"sine",.08,120)}catch(e){}
 await el.finished.catch(()=>{});
 const balls=[];
 for(let i=0;i<N;i++){const o=(i-(N-1)/2)*Ap.w*.08;balls.push(mk("",Ap.x+o-7,Ap.y-7,14,14,"z-index:78;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff,#ffcf6a 50%,#c4611a);box-shadow:0 0 10px #ffb347"))}
 try{await Promise.all(balls.map((b,i)=>{const dx=T.x-Ap.x+((i%5)-2)*T.w*.1,dy=T.y-Ap.y+((i%3)-1)*T.h*.12;
  return nA(b,[{transform:"translate(0,0)",opacity:1},{transform:`translate(${dx}px,${dy}px)`,opacity:1}],{duration:260+Math.random()*60,easing:"cubic-bezier(.5,0,1,1)"})}));
  impact(T,Tel,s,1);balls.forEach(rm);shakeAll(8,240);kick(Tel,Ap,T,30)}
 finally{balls.forEach(rm)}});

/* ---- Aura de flammes autour de Luffy pendant une attaque améliorée ---- */
function aura(a){const A=pt(a),e=mk("",A.x-A.w*.6,A.y-A.h*.6,A.w*1.2,A.h*1.2,"z-index:70;border-radius:50%;background:radial-gradient(circle,rgba(255,200,60,.0) 35%,rgba(255,120,20,.75) 62%,rgba(255,60,0,0) 78%);filter:blur(2px)");
 nA(e,[{transform:"scale(.7)",opacity:0},{transform:"scale(1.15)",opacity:1,offset:.3},{transform:"scale(1.3)",opacity:.9,offset:.7},{transform:"scale(1.5)",opacity:0}],{duration:1100}).then(()=>rm(e))}

/* ---- Gear Second : vapeur rose, pulsation de la carte ---- */
NV.lfForm=async function(u){
 try{const a=uEl(u);if(!a)return;const A=pt(a),s=sc(A);
  try{tone(90,0,1.1,"sawtooth",.07,360);noise(.1,.5,.2)}catch(e){}
  tint("radial-gradient(circle at 50% 50%,rgba(255,120,190,.8),rgba(120,20,70,.6))",1300,.7);
  a.animate([{transform:"none",filter:"brightness(1)"},{transform:"scale(1.2)",filter:"brightness(1.8) saturate(1.6)",offset:.35},{transform:"scale(1.05)",filter:"brightness(1.2)",offset:.7},{transform:"none",filter:"none"}],{duration:1300,easing:"ease-out"});
  for(let i=0;i<22;i++){const x=A.x+(Math.random()-.5)*A.w*1.1,e=mk("",x-18,A.y+A.h*.2,36,36,"z-index:78;border-radius:50%;background:radial-gradient(circle,rgba(255,200,230,.9),rgba(255,110,180,.45) 60%,transparent 72%);filter:blur(3px)");
   nA(e,[{transform:"translateY(0) scale(.4)",opacity:0},{transform:`translateY(${-50*s}px) scale(1)`,opacity:.9,offset:.3},{transform:`translateY(${-(130+Math.random()*80)*s}px) scale(1.7)`,opacity:0}],{duration:900+Math.random()*600,delay:Math.random()*400,easing:"ease-out"}).then(()=>rm(e))}
  nRing(A,"#ff8fc8",3.4);setTimeout(()=>nRing(A,"#ffd0ea",5),160);nBurst(A,24,130*s);shakeAll(7,420);
  await wait(1350)}
 catch(e){console.error("[luffy-fx] forme",e)}finally{clean()}};

/* =====================================================================
   GEAR SECOND — Jet Pistol / Jet Bazooka / Jet Gatling / Représailles (piqué aérien)
   ===================================================================== */
/* nuage de vapeur : sert à la disparition / réapparition de Luffy et aux impacts */
function steam(P,s,n,spread){for(let i=0;i<(n||10);i++){const sz=(26+Math.random()*30)*s,x=P.x+(Math.random()-.5)*(spread||70)*s,y=P.y+(Math.random()-.5)*(spread||70)*s*.8,
  e=mk("",x-sz/2,y-sz/2,sz,sz,"z-index:79;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.95),rgba(255,205,230,.55) 60%,transparent 74%);filter:blur(2px)");
  nA(e,[{transform:"translateY(0) scale(.4)",opacity:0},{transform:`translateY(${-18*s}px) scale(1)`,opacity:.95,offset:.3},{transform:`translateY(${-(60+Math.random()*50)*s}px) scale(1.8)`,opacity:0}],{duration:620+Math.random()*420,delay:Math.random()*120,easing:"ease-out"}).then(()=>rm(e))}}
/* onde de choc : anneau + traînée */
function shock(T,s,col){nRing(T,col||"#ff9a9a",3.6*s);setTimeout(()=>nRing(T,"#ffffff",5*s),70)}
/* traînée rougeâtre derrière un poing */
function trail(A,F,th){const dx=F.x-A.x,dy=F.y-A.y,len=Math.hypot(dx,dy)||1,
 e=mk("",A.x,A.y-th/2,len,th,`transform-origin:0 50%;transform:rotate(${Math.atan2(dy,dx)*180/PI}deg);z-index:76;border-radius:${th}px;background:linear-gradient(90deg,rgba(255,60,60,0),rgba(255,70,60,.85));filter:blur(2px)`);
 nA(e,[{opacity:1},{opacity:0}],{duration:380,easing:"ease-out"}).then(()=>rm(e))}
/* Luffy se rapproche de l'ennemi (disparaît dans la vapeur, réapparaît devant lui) */
async function vanish(a,A,T,s,f){
 const P=mix(A,T,f||.68);steam(A,s,12,A.w*.9/s);
 try{tone(380,0,.18,"sine",.05,120)}catch(e){}
 const o=a.animate([{opacity:1},{opacity:0,offset:.35},{opacity:0,offset:1}],{duration:150,fill:"forwards"});
 await wait(150);
 const mv=a.animate([{transform:`translate(${P.x-A.x}px,${P.y-A.y}px) scale(1.1)`,opacity:0},{transform:`translate(${P.x-A.x}px,${P.y-A.y}px) scale(1.1)`,opacity:1}],{duration:90,fill:"forwards"});
 o.cancel();steam(P,s,10,A.w*.9/s);
 return{P,back(){mv.cancel()}}}

/* ---- Jet Pistol : disparition dans la vapeur, poing ultra-rapide, traînée rouge, onde de choc ---- */
NV.lfJPistol=safe("jPistol",async(u,{a,ts})=>{
 const A=pt(a),s=sc(A),Tel=ts[0],T=pt(Tel),ph=await vanish(a,A,T,s,.7),P=ph.P,L=limb(20*s),F=mix(P,T,.86);
 try{await wait(70);
  await frames(150,p=>L.set(P,mix(P,{x:P.x-(T.x-P.x)*.16,y:P.y-(T.y-P.y)*.16},p)),eo);   /* le bras recule */
  tone(520,0,.14,"sawtooth",.07,1300);
  await frames(55,p=>L.set(P,mix({x:P.x-(T.x-P.x)*.16,y:P.y-(T.y-P.y)*.16},F,p)),ei);      /* détente brutale */
  trail(P,F,18*s);impact(T,Tel,s,0);shock(T,s);steam(T,s,6,50);kick(Tel,P,T,26,420);shakeAll(6,220);
  await wait(80);
  await frames(120,p=>L.set(P,mix(F,P,p)),ei)}
 finally{L.kill();ph.back()}});

/* ---- Jet Bazooka : bras tendus en arrière, penchés en avant, deux poings simultanés + vapeur et onde de choc ---- */
NV.lfJBazooka=safe("jBazooka",async(u,{a,ts})=>{
 const A=pt(a),s=sc(A),Tel=ts[0],T=pt(Tel);
 steam(A,s,8,A.w*.8/s);
 a.animate([{transform:"none"},{transform:"rotate(-5deg) scale(1.04)",offset:.6},{transform:"rotate(4deg) scale(1.1)"}],{duration:260,fill:"none"});
 await bazooka(a,A,Tel,s,200);
 steam(T,s,12,90);shock(T,s,"#ff8f8f");shakeAll(13,320)});

/* ---- Jet Gatling : pluie de poings invisibles à force de vitesse, petite explosion par impact, grand coup final ---- */
NV.lfJGatling=safe("jGatling",async(u,{a,ts})=>{
 const A=pt(a),s=sc(A),Tel=ts[0],T=pt(Tel),ph=await vanish(a,A,T,s,.62),P=ph.P,N=6,Ls=[];
 try{for(let i=0;i<N;i++)Ls.push(limb(15*s));
  tone(240,0,1.5,"sawtooth",.05,520);
  const O=i=>({x:P.x+(i%2?-1:1)*A.w*(.18+.05*(i%3)),y:P.y-A.h*.15+((i%3)-1)*A.h*.1});
  const R=34;
  for(let i=0;i<R;i++){
   const Lm=Ls[i%N],sh=O(i%N),tg={x:T.x+(Math.random()-.5)*T.w*.7,y:T.y+(Math.random()-.5)*T.h*.7};
   /* plusieurs poings à la fois : les membres des coups précédents restent un instant autour de lui */
   Lm.set(sh,mix(sh,tg,.55));
   await wait(0);
   const j=(i+1)%N;Ls[j].set(O(j),mix(O(j),{x:T.x+(Math.random()-.5)*T.w*.6,y:T.y+(Math.random()-.5)*T.h*.6},.9));
   flash(tg,.55+Math.random()*.5);if(i%3==0)nBurst(tg,5,45*s);nShake(Tel);
   try{noise(0,.05,.12);tone(300+(i%7)*40,0,.04,"square",.07,120)}catch(x){}
   if(i%6==5)shakeAll(4,140);
   await wait(36)}
  Ls.forEach(l=>l.kill());
  /* dernier coup, nettement plus puissant */
  const L=limb(32*s),F=mix(P,T,.9);
  await frames(190,p=>L.set(P,mix(P,{x:P.x-(T.x-P.x)*.22,y:P.y-(T.y-P.y)*.22},p)),eo);
  try{tone(70,0,.25,"square",.2,25)}catch(e){}
  await frames(70,p=>L.set(P,mix({x:P.x-(T.x-P.x)*.22,y:P.y-(T.y-P.y)*.22},F,p)),ei);
  trail(P,F,34*s);impact(T,Tel,s,1);shock(T,s*1.3);steam(T,s,14,110);shakeAll(15,420);kick(Tel,P,T,60,600);
  await wait(160);
  await frames(160,p=>L.set(P,mix(F,P,p)),ei);L.kill()}
 finally{Ls.forEach(l=>l.kill());ph.back()}});

/* ---- Représailles : Luffy se téléporte dans les airs, les mains déjà accrochées à l'ennemi, puis se propulse sur lui ---- */
NV.lfStomp=safe("stomp",async(u,{a,ts})=>{
 const A=pt(a),s=sc(A),Tel=ts[0],T=pt(Tel),Hs={x:T.x,y:-Math.max(80,A.h)},old=a.style.transform;
 const L1=limb(16*s),L2=limb(16*s),pos=q=>{a.style.transform=`translate(${q.x-A.x}px,${q.y-A.y}px) scale(${1+.1*(1-Math.abs(q.y-T.y)/Math.max(1,Math.abs(Hs.y-T.y)))})`};
 const hands=(q)=>{L1.set({x:q.x-A.w*.2,y:q.y},{x:T.x-T.w*.16,y:T.y-T.h*.2});L2.set({x:q.x+A.w*.2,y:q.y},{x:T.x+T.w*.16,y:T.y-T.h*.2})};
 try{steam(A,s,10,A.w*.9/s);try{tone(420,0,.2,"sine",.06,200)}catch(e){}
  a.style.opacity=0;await wait(120);
  const top={x:T.x,y:Math.min(Hs.y,T.y-A.h*1.6)};pos(top);hands(top);a.style.opacity=1;steam(top,s,8,A.w*.8/s);   /* apparaît en l'air, mains déjà accrochées */
  await wait(260);
  try{tone(160,0,.4,"sawtooth",.05,700)}catch(e){}
  await frames(120,p=>{const q=mix(top,{x:T.x,y:T.y-A.h*.35},p);pos(q);hands(q)},ei);                                                              /* il se propulse sur l'ennemi */
  impact(T,Tel,s,1);shakeAll(15,420);
  const g=mk("",T.x-130*s,T.y+T.h*.25,260*s,46*s,"z-index:79;border-radius:50%;background:radial-gradient(ellipse,rgba(255,240,200,.95),rgba(180,90,40,.65) 45%,transparent 72%)");
  nA(g,[{transform:"scale(.2)",opacity:1},{transform:"scale(1.5)",opacity:0}],{duration:620,easing:"ease-out"}).then(()=>rm(g));
  nBurst({x:T.x,y:T.y+T.h*.3},18,120*s);kick(Tel,top,T,34,520);
  await wait(200);
  await frames(180,p=>{const q=mix({x:T.x,y:T.y-A.h*.35},A,p);pos(q);hands(q)},ei)}
 finally{L1.kill();L2.kill();a.style.transform=old||"";a.style.opacity=""}});

/* ---- Vidéo de transformation (plein écran, passable après 1,5 s) ---- */
window.LUFFY.video=function(src){return new Promise(res=>{
 let done=0,root,v,style,startTimer,endTimer,skipAt=0;
 const fin=()=>{if(done)return;done=1;clearTimeout(startTimer);clearTimeout(endTimer);try{if(v)v.pause()}catch(e){}
  try{const x=document.exitFullscreen||document.webkitExitFullscreen;if(x&&document.fullscreenElement)x.call(document)}catch(e){}
  try{root.remove();style.remove()}catch(e){}res()};
 try{
  root=document.createElement("div");
  root.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;height:100dvh;z-index:2147483647;background:#000;overflow:hidden;display:flex;align-items:center;justify-content:center;cursor:pointer;touch-action:manipulation";
  style=document.createElement("style");
  style.textContent=`
   .lfv-video{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;background:#000;opacity:0;transform:scale(1.08);transition:opacity .55s ease,transform 1.1s cubic-bezier(.16,1,.3,1)}
   .lfv-video.ready{opacity:1;transform:scale(1)}
   .lfv-shade{position:absolute;inset:0;z-index:2;background:radial-gradient(ellipse at 50% 50%,rgba(255,130,190,.18),rgba(0,0,0,.92) 72%);opacity:1;transition:opacity .7s ease}
   .lfv-ring{position:absolute;z-index:3;width:min(70vw,70vh);aspect-ratio:1;border:2px solid rgba(255,155,205,.9);border-radius:50%;box-shadow:0 0 24px #ff69ae,inset 0 0 35px #ff69ae;animation:lfvRing 1.1s ease-out forwards;pointer-events:none}
   .lfv-title{position:absolute;z-index:4;color:#fff;font:1000 clamp(30px,9vw,76px)/1 system-ui,sans-serif;letter-spacing:.22em;text-shadow:0 0 18px #ff4d9d,0 0 42px #ff1685;animation:lfvTitle 1s cubic-bezier(.16,1,.3,1) both;pointer-events:none}
   .lfv-slash{position:absolute;z-index:5;left:-20%;top:50%;width:140%;height:4px;background:linear-gradient(90deg,transparent,#fff,#ff8ec5,#fff,transparent);box-shadow:0 0 28px #ff4d9d;transform:rotate(-18deg) scaleX(0);animation:lfvSlash .65s .25s ease-out forwards;pointer-events:none}
   .lfv-hint{position:absolute;z-index:6;bottom:max(18px,env(safe-area-inset-bottom));left:0;right:0;text-align:center;color:#fff;opacity:.6;font:600 12px system-ui,sans-serif;pointer-events:none}
   @keyframes lfvRing{0%{opacity:0;transform:scale(.25)}35%{opacity:1}100%{opacity:0;transform:scale(1.65)}}
   @keyframes lfvTitle{0%{opacity:0;transform:scale(1.35);filter:blur(8px)}45%{opacity:1;filter:blur(0)}100%{opacity:1;transform:scale(1)}}
   @keyframes lfvSlash{to{transform:rotate(-18deg) scaleX(1)}}
  `;
  document.head.appendChild(style);
  v=document.createElement("video");v.className="lfv-video";v.src=src;v.preload="auto";v.playsInline=true;
  v.setAttribute("playsinline","");v.setAttribute("webkit-playsinline","");
  const shade=document.createElement("div");shade.className="lfv-shade";
  const ring=document.createElement("div");ring.className="lfv-ring";
  const title=document.createElement("div");title.className="lfv-title";title.textContent="GEAR SECOND";
  const slash=document.createElement("div");slash.className="lfv-slash";
  const hint=document.createElement("div");hint.className="lfv-hint";hint.textContent="Touche pour passer";
  root.append(v,shade,ring,title,slash,hint);document.body.appendChild(root);
  try{const fs=root.requestFullscreen||root.webkitRequestFullscreen;if(fs){const p=fs.call(root);if(p&&p.catch)p.catch(()=>{})}}catch(e){}
  const begin=()=>{if(done)return;v.classList.add("ready");shade.style.opacity="0";ring.remove();title.remove();slash.remove();
   const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;v.play().catch(fin)})};
  startTimer=setTimeout(begin,1150);v.onended=fin;v.onerror=fin;
  skipAt=Date.now()+1500;root.addEventListener("click",()=>{if(Date.now()>skipAt)fin()});
  endTimer=setTimeout(()=>{if(!done)fin()},35000);
 }catch(e){console.error("[luffy-fx] vidéo",e);fin()}
 })};
})();
