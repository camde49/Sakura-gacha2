/* =====================================================================
   KRILLIN (booster Permanent) — animations et effets visuels
   (aucune règle de combat ici : dégâts, saignement, immobilisation, esquive,
    contre et passif restent dans js/items/permanent-kits.js)

   Chargement : js/loader-manifest.js, JUSTE APRÈS js/characters/recoome-fx.js
   (donc après permanent-kits.js, permanent-fx.js et solo.js).

   Fournit :
     NV.pKr0   Kienzan                    (attaque de base, 1 cible)
     NV.pKr1   Taiyoken                   (attaque avancée, tous les ennemis)
     NV.pKr2   Vague de ki déferlante     (ultime, Kakusandan : 2 branches, voir plus bas)
     PFX.krKame  Kamehameha du contre     (appelé par krillinCounter() dans permanent-kits.js)

   Les identifiants pKr0 / pKr1 / pKr2 sont ceux déjà déclarés dans le kit (champ vfx).
   Convention : la cible porte z.va == nom de l'animation (posé par le moteur via vfx).

   Seul lien avec la mécanique : une enveloppe de hit() qui LIT le résultat de l'esquive
   de la cible principale de l'ultime et le mémorise dans u.krDg (0 / 1). Elle ne modifie
   ni le retour, ni hit.dg / hit.crit / hit.ab. La mécanique « esquive → 170 % sur tous
   les ennemis » reste entièrement dans permanent-kits.js ; ici on ne fait que la mettre en scène.
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||typeof uEl!="function"||typeof ctr!="function"||!window.SOLO)return;
const {FO}=window.SOLO;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const R=(a,b)=>a+Math.random()*(b-a);
const tn=(...a)=>{try{tone(...a)}catch(e){}},nz=(...a)=>{try{noise(...a)}catch(e){}};
const sk=s=>{try{window.SXH&&window.SXH.shakeScr&&window.SXH.shakeScr(s)}catch(e){}};
const at=(x,y,s,r)=>`translate(-50%,-50%) translate(${x}px,${y}px) scale(${s}) rotate(${r||0}deg)`;
const at2=(x,y,r,s)=>`translate(${x}px,${y}px) rotate(${r}rad) scale(${s==null?1:s})`;
const mk=(x,y,css,html)=>{const e=document.createElement("div");
 e.style.cssText=`position:fixed;pointer-events:none;z-index:9000;left:${x}px;top:${y}px;${css}`;e.innerHTML=html||"";document.body.appendChild(e);return e};
/* élément jetable : retiré tout seul à la fin de son animation (les images clés retardées commencent à opacity 0) */
function fx(x,y,css,frames,dur,delay,html){const e=mk(x,y,css,html);
 const an=e.animate(frames,{duration:dur,delay:delay||0,fill:"both",easing:"ease-out"});an.onfinish=()=>e.remove();an.oncancel=()=>e.remove();return e}
const dot=(p,sz,bg,frames,dur,delay,more)=>fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:${bg};${more||""}`,frames,dur,delay);
const pop=(s0,s1)=>[{transform:at(0,0,s0),opacity:0},{transform:at(0,0,(s0+s1)/2),opacity:1,offset:.2},{transform:at(0,0,s1),opacity:0}];
const ringF=(s0,s1)=>[{transform:at(0,0,s0),opacity:.95},{transform:at(0,0,s1),opacity:0}];
const screen_=(bg,frames,dur,delay,more)=>fx(0,0,`width:100vw;height:100vh;background:${bg};${more||""}`,frames,dur,delay);
function shake(e,amp,ms){const k=[];for(let i=0;i<9;i++)k.push({transform:`translate(${(i%2?-1:1)*amp*(1-i/8)}px,${(i%3-1)*amp*.4}px)`});e.animate(k,{duration:ms})}
function debris(p,n,dist,cols){for(let i=0;i<n;i++){const a=R(0,6.28),d=R(.3,1)*dist,s=R(4,11);
 dot(p,s,cols[i%cols.length],[{transform:at(0,0,1),opacity:0},{transform:at(0,0,1),opacity:1,offset:.08},{transform:at(Math.cos(a)*d,Math.sin(a)*d*.7+26,.5,R(0,360)),opacity:0}],R(500,1000),0,i%2?"border-radius:2px;":"")}}
const SPIKE="polygon(50% 0,62% 34%,100% 18%,72% 48%,100% 82%,62% 64%,50% 100%,38% 64%,0 82%,28% 48%,0 18%,38% 34%)";
const tgOf=(u,v)=>FO(u).filter(z=>z.va==v).map(z=>uEl(z)).filter(Boolean);
/* tous les ennemis encore debout (à défaut, tous ceux qui ont une carte affichée) */
const foesEls=u=>{const f=FO(u),l=f.filter(z=>z.hp>0);return(l.length?l:f).map(z=>uEl(z)).filter(Boolean)};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wrapA=d=>{while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;return d};

const YEL="#ffe14a",PALE="#fff3a0",ORG="#ff9a2e",BLU="#4aa8ff",SKY="#6fc3ff",ICE="#e8f6ff";

/* ---------- Observation de l'esquive du Kakusandan (lecture seule) ---------- */
if(typeof hit=="function"){
 const _hit=hit;
 hit=function(a,d,mv){
  const n=_hit.apply(this,arguments);
  try{if(mv&&mv.krillinDodge&&a&&a.n=="Krillin")a.krDg=hit.dg?1:0}catch(e){}
  return n};
}

/* =====================================================================
   1) KIENZAN — disque d'énergie jaune qui tourne, lancé en traînée lumineuse,
      impact en coupure (étincelle + petite explosion)
   ===================================================================== */
const GEAR=(n,a,b)=>{const p=[];for(let i=0;i<n*2;i++){const r=i%2?b:a,t=i/(n*2)*6.2832;p.push(`${(50+Math.cos(t)*r).toFixed(1)}% ${(50+Math.sin(t)*r).toFixed(1)}%`)}return"polygon("+p.join(",")+")"};
const DISC=`<div style="position:absolute;inset:0;filter:drop-shadow(0 0 9px ${YEL})"><div style="position:absolute;inset:0;background:linear-gradient(135deg,#fff,${YEL} 45%,${ORG});clip-path:${GEAR(18,50,39)}"></div></div>`+
 `<div style="position:absolute;inset:15%;border-radius:50%;background:radial-gradient(#fff,${PALE} 45%,${YEL} 82%);box-shadow:0 0 24px 6px ${YEL}"></div>`+
 `<div style="position:absolute;inset:27%;border-radius:50%;border:3px solid #fff;opacity:.85"></div>`;

NV.pKr0=async u=>{let D=null;try{const a=uEl(u),T=tgOf(u,"pKr0")[0];if(!a||!T)return;
 const A=ctr(a),P=ctr(T),S=clamp(A.h*.55,70,130),H={x:A.x,y:A.y-A.h*.62};
 const dx=P.x-H.x,dy=P.y-H.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,ang=Math.atan2(dy,dx);
 /* 1) charge : l'énergie se rassemble au-dessus de la main, le disque apparaît et tourne de plus en plus vite */
 tn(300,0,.7,"sine",.07,900);tn(900,.3,.5,"triangle",.06,1800);
 a.animate([{transform:"none"},{transform:"translateY(-7px) scale(1.05)",offset:.5},{transform:"translateY(-5px) scale(1.05)"}],{duration:720,fill:"forwards"});
 dot(H,S*1.9,`radial-gradient(#fff6c0aa,${YEL}66 45%,transparent 70%)`,pop(.2,1.2),760,0,"mix-blend-mode:screen");
 for(let i=0;i<10;i++){const g=R(0,6.28),r0=R(S*.9,S*1.7);
  dot(H,R(5,10),i%2?"#fff":YEL,[{transform:at(Math.cos(g)*r0,Math.sin(g)*r0,1),opacity:0},{transform:at(Math.cos(g)*r0*.55,Math.sin(g)*r0*.55,1),opacity:1,offset:.45},{transform:at(0,0,.3),opacity:0}],R(450,700),R(0,220),`box-shadow:0 0 8px ${YEL}`)}
 D=mk(H.x,H.y,`width:${S}px;height:${S}px`,DISC);
 const c1=D.animate([{transform:at(0,0,.1,0),opacity:0,filter:"brightness(1)"},{transform:at(0,0,.7,380),opacity:1,filter:"brightness(1.3)",offset:.6},{transform:at(0,0,1,1000),opacity:1,filter:"brightness(2.2)"}],{duration:720,easing:"ease-in",fill:"both"});
 await wait(730);
 /* 2) lancer : le disque fonce vers la cible avec une traînée lumineuse */
 nz(0,.12,.25);tn(700,0,.45,"sawtooth",.08,260);
 const TH=420,c2=D.animate([{transform:at(0,0,1,1000),filter:"brightness(2.2)"},{transform:at(dx,dy,.88,3000),filter:"brightness(2.8)"}],{duration:TH,easing:"cubic-bezier(.45,0,.95,.55)",fill:"both"});
 c1.cancel();
 const hh=Math.max(8,S*.13);
 fx(H.x,H.y,`width:${d}px;height:${hh}px;margin-top:${-hh/2}px;transform-origin:0 50%;border-radius:${hh}px;background:linear-gradient(90deg,transparent,${PALE}99 55%,#fff);box-shadow:0 0 16px ${YEL};mix-blend-mode:screen`,
  [{transform:`rotate(${ang}rad) scaleX(0)`,opacity:0},{transform:`rotate(${ang}rad) scaleX(1)`,opacity:.95,offset:.62},{transform:`rotate(${ang}rad) scaleX(1)`,opacity:0}],TH+140);
 for(let i=1;i<=10;i++){const tt=i/10,k=Math.pow(tt,1.7);
  dot({x:H.x+dx*k,y:H.y+dy*k},S*.7,`radial-gradient(${PALE},${YEL}88 55%,transparent 72%)`,[{transform:at(0,0,1),opacity:0},{transform:at(0,0,.9),opacity:.8,offset:.15},{transform:at(0,0,.25),opacity:0}],300,tt*TH*.92,"mix-blend-mode:screen")}
 await wait(TH);
 D.remove();D=null;
 /* 3) impact : coupure nette, étincelle, petite explosion d'énergie */
 nz(0,.16,.4);tn(1400,0,.12,"square",.12,500);tn(180,0,.25,"sawtooth",.12,0);
 [-32,28].forEach((r,i)=>fx(P.x,P.y,`width:${P.w*1.8}px;height:${i?4:7}px;margin:${i?-2:-3}px 0 0 ${-P.w*.9}px;border-radius:7px;background:linear-gradient(90deg,transparent,#fff 22%,#fff 78%,transparent);box-shadow:0 0 14px ${YEL},0 0 32px ${ORG}`,
  [{transform:`rotate(${r}deg) scaleX(0)`,opacity:0},{transform:`rotate(${r}deg) scaleX(1)`,opacity:1,offset:.28},{transform:`rotate(${r}deg) scaleX(1.06)`,opacity:0}],i?300:380,i*70));
 dot(P,130,`radial-gradient(#fff,${PALE} 30%,${ORG} 58%,transparent 72%)`,pop(.2,1.5),420,0,"mix-blend-mode:screen");
 fx(P.x,P.y,`width:130px;height:130px;background:#fff;clip-path:${SPIKE};filter:drop-shadow(0 0 10px ${YEL})`,
  [{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,1.15,15),opacity:1,offset:.25},{transform:at(0,0,1.45,30),opacity:0}],440);
 dot(P,100,"transparent",ringF(.2,2.5),520,0,`border:5px solid #fff;box-shadow:0 0 18px ${YEL}`);
 debris(P,12,100,["#fff",YEL,ORG]);
 screen_(`${YEL}33`,[{opacity:0},{opacity:1,offset:.2},{opacity:0}],260);
 T.animate([{transform:"none"},{transform:"translate(8px,-3px) skewX(-7deg)",offset:.14},{transform:`translate(${ux*16}px,${uy*16}px) scale(.94)`,offset:.35},{transform:"none"}],{duration:520,easing:"ease-out"});
 shake(T,7,300);
 await wait(560)
 }catch(e){console.error("[krillin-fx] Kienzan",e)}finally{if(D)D.remove()}};

/* =====================================================================
   2) TAIYOKEN — mains près du visage, lumière entre les doigts, explosion blanc et or,
      aveuglement puis retour progressif à la normale
   ===================================================================== */
NV.pKr1=async u=>{try{const a=uEl(u);if(!a)return;
 const Ts=tgOf(u,"pKr1"),A=ctr(a),M={x:A.x,y:A.y-A.h*.3},fs=clamp(A.h*.34,30,64);
 /* mains près du visage, doigts écartés */
 [-1,1].forEach(s=>fx(A.x+s*A.w*.42,M.y,`font-size:${fs}px;line-height:1;filter:drop-shadow(0 0 10px ${YEL})`,
  [{transform:at(0,10,.3,s*-20),opacity:0},{transform:at(0,0,1,s*-8),opacity:1,offset:.25},{transform:at(0,0,1.08,s*-8),opacity:1,offset:.85},{transform:at(0,0,1.1,s*-8),opacity:1}],980,0,"🖐️"));
 /* la lumière blanche et jaune apparaît entre les mains et devient insoutenable */
 tn(500,0,.9,"sine",.07,1700);tn(1000,.4,.6,"triangle",.06,2200);
 dot(M,170,`radial-gradient(#fff,${PALE} 38%,${YEL}aa 60%,transparent 72%)`,
  [{transform:at(0,0,.05),opacity:0},{transform:at(0,0,.45),opacity:.9,offset:.45},{transform:at(0,0,.7,0),opacity:1,offset:.75},{transform:at(0,0,1.05),opacity:1}],980,0,"mix-blend-mode:screen");
 fx(M.x,M.y,"width:330px;height:330px;border-radius:50%;background:repeating-conic-gradient(from 0deg,#fff 0 4deg,transparent 4deg 16deg);-webkit-mask:radial-gradient(circle,#000 8%,transparent 66%);mask:radial-gradient(circle,#000 8%,transparent 66%);mix-blend-mode:screen",
  [{transform:at(0,0,.1,0),opacity:0},{transform:at(0,0,.8,90),opacity:.9,offset:.6},{transform:at(0,0,1.15,200),opacity:1}],980);
 for(let i=0;i<12;i++){const g=R(0,6.28),r0=R(90,190);
  dot(M,R(4,9),i%2?"#fff":YEL,[{transform:at(Math.cos(g)*r0,Math.sin(g)*r0,1),opacity:0},{transform:at(Math.cos(g)*r0*.5,Math.sin(g)*r0*.5,1),opacity:1,offset:.5},{transform:at(0,0,.3),opacity:0}],R(500,850),R(0,300))}
 shake(a,2,950);
 await wait(980);
 /* explosion de lumière : flash blanc et doré couvrant l'écran, puis retour progressif */
 nz(0,.35,.4);tn(1900,0,.5,"sine",.16,400);
 screen_(`radial-gradient(circle at ${M.x}px ${M.y}px,#fff 0,#fffbe3 28%,#ffe48a 68%,#ffd24a 100%)`,
  [{opacity:0},{opacity:1,offset:.07},{opacity:1,offset:.3},{opacity:.6,offset:.6},{opacity:.22,offset:.82},{opacity:0}],1900);
 fx(M.x,M.y,`width:150px;height:150px;background:#fff;clip-path:${SPIKE}`,[{transform:at(0,0,.3,0),opacity:1},{transform:at(0,0,10,60),opacity:0}],900);
 dot(M,150,"transparent",ringF(.2,14),1000,0,"border:7px solid #fff;box-shadow:0 0 30px #fff");
 /* les ennemis sont éblouis : leurs cartes se noient dans la lumière puis reviennent doucement */
 Ts.forEach(T=>T.animate([{filter:"none"},{filter:"brightness(5) saturate(.1)",offset:.08},{filter:"brightness(3.2) saturate(.25)",offset:.4},{filter:"brightness(1.6) saturate(.7)",offset:.75},{filter:"none"}],{duration:1900,easing:"ease-out"}));
 await wait(1750)
 }catch(e){console.error("[krillin-fx] Taiyoken",e)}};

/* =====================================================================
   3) VAGUE DE KI DÉFERLANTE (Kakusandan)
      Première partie IDENTIQUE dans les deux cas : préparation, puis deux rayons filent vers la cible.
        - sans esquive : les deux rayons touchent, fin de l'animation après l'impact ;
        - avec esquive (u.krDg, voir l'enveloppe de hit plus haut) : ce sont les MÊMES deux rayons qui
          remontent brusquement vers le ciel, y explosent en une multitude de petits rayons qui
          retombent en pluie sur les ennemis (les 170 % sur tous les ennemis du kit).
   ===================================================================== */
const rayHTML=(W,L)=>
 `<div style="position:absolute;right:0;top:${-W/2}px;width:${L}px;height:${W}px;border-radius:${W}px;background:linear-gradient(90deg,transparent,${SKY}66 35%,${SKY}cc 75%,${ICE})"></div>`+
 `<div style="position:absolute;right:0;top:${-W*.2}px;width:${L*.8}px;height:${W*.4}px;border-radius:${W}px;background:linear-gradient(90deg,transparent,#fff)"></div>`+
 `<div style="position:absolute;left:${-W*1.1}px;top:${-W*1.1}px;width:${W*2.2}px;height:${W*2.2}px;border-radius:50%;background:radial-gradient(#fff,${ICE} 35%,${SKY} 60%,transparent 72%);box-shadow:0 0 ${W*1.2}px ${SKY}"></div>`;
const rayAt=(O,W,L)=>mk(O.x,O.y,"width:0;height:0;mix-blend-mode:screen;opacity:0",rayHTML(W,L));
const hitSmall=(p,col)=>{dot(p,60,"transparent",ringF(.3,2.2),380,0,`border:3px solid ${col};box-shadow:0 0 10px ${col}`);
 dot(p,70,`radial-gradient(#fff,${col} 45%,transparent 72%)`,pop(.2,1.3),320,0,"mix-blend-mode:screen")};
const bigBlue=(P,sz)=>{nz(0,.3,.4);
 dot(P,sz,`radial-gradient(#fff,${ICE} 22%,${SKY} 48%,${BLU} 60%,transparent 72%)`,pop(.2,1.9),800,0,"mix-blend-mode:screen");
 dot(P,sz*.55,"transparent",ringF(.2,3),760,0,`border:6px solid ${SKY};box-shadow:0 0 22px ${SKY}`);
 debris(P,14,120,["#fff",SKY,BLU])};

NV.pKr2=async u=>{const rays=[];try{const a=uEl(u),T=tgOf(u,"pKr2")[0];if(!a||!T)return;
 const dodge=!!u.krDg;u.krDg=0;
 const A=ctr(a),P=ctr(T),VW=innerWidth,VH=innerHeight,W=clamp(A.h*.14,9,20),L=clamp(A.h*1.1,70,160);
 const Os=[{x:A.x-A.w*.3,y:A.y-A.h*.1},{x:A.x+A.w*.3,y:A.y-A.h*.1}];
 const Ps=[{x:P.x,y:P.y-P.h*.12},{x:P.x,y:P.y+P.h*.12}];
 /* préparation : deux boules d'énergie bleues et blanches grossissent dans les mains */
 tn(260,0,.8,"sine",.07,1300);tn(520,.3,.6,"triangle",.06,1900);
 a.animate([{transform:"none"},{transform:"translateY(-6px) scale(1.06)",offset:.6},{transform:"scale(1.04)"}],{duration:560,fill:"forwards"});
 Os.forEach(O=>{dot(O,W*5,`radial-gradient(#fff,${ICE} 30%,${SKY} 55%,transparent 72%)`,[{transform:at(0,0,.1),opacity:0},{transform:at(0,0,.8),opacity:1,offset:.7},{transform:at(0,0,1.1),opacity:1}],580,0,"mix-blend-mode:screen");
  dot(O,W*4,"transparent",ringF(1.8,.5),520,0,`border:3px solid ${SKY}`)});
 await wait(580);
 /* tir : deux puissants rayons, mêmes dans les deux cas */
 nz(0,.25,.35);tn(700,0,.5,"sawtooth",.1,300);
 const q=.86,legs=Os.map((O,i)=>{const ang=Math.atan2(Ps[i].y-O.y,Ps[i].x-O.x),dx=Ps[i].x-O.x,dy=Ps[i].y-O.y;
  return{O,ang,dx,dy,Q:{x:dx*q,y:dy*q},e:rayAt(O,W,L)}});
 legs.forEach(g=>{rays.push(g.e);g.e.animate([{transform:at2(0,0,g.ang,.3),opacity:0},{opacity:1,offset:.1},{transform:at2(g.Q.x,g.Q.y,g.ang,1),opacity:1}],{duration:430,easing:"cubic-bezier(.3,0,.8,.6)",fill:"both"})});
 if(dodge){const sx=P.x<VW/2?1:-1;
  T.animate([{transform:"none"},{transform:"none",offset:.55},{transform:`translate(${sx*64}px,-14px) rotate(${sx*7}deg)`,offset:.8},{transform:`translate(${sx*64}px,-14px) rotate(${sx*7}deg)`,offset:.9},{transform:"none"}],{duration:760,easing:"ease-out"})}
 await wait(440);
 if(!dodge){
  /* sans esquive : les deux rayons atteignent la cible, impact, fin */
  legs.forEach(g=>g.e.animate([{transform:at2(g.Q.x,g.Q.y,g.ang,1),opacity:1},{transform:at2(g.dx,g.dy,g.ang,1),opacity:1}],{duration:130,easing:"ease-in",fill:"both"}));
  await wait(130);
  rays.forEach(e=>e.remove());rays.length=0;
  bigBlue(P,clamp(P.h*1.6,130,230));hitSmall(Ps[0],ICE);hitSmall(Ps[1],ICE);
  screen_(`${SKY}33`,[{opacity:0},{opacity:1,offset:.2},{opacity:0}],300);
  const ux=P.x-A.x,uy=P.y-A.y,d=Math.hypot(ux,uy)||1;
  T.animate([{transform:"none"},{transform:`translate(${ux/d*26}px,${uy/d*26}px) scale(.92)`,offset:.2},{transform:"none"}],{duration:520,easing:"ease-out"});
  shake(T,9,380);sk(.8);
  await wait(620);return}
 /* avec esquive : les deux MÊMES rayons remontent brusquement vers le ciel */
 const SKYY=Math.max(60,VH*.12),sky=legs.map((g,i)=>({x:clamp(g.O.x+g.Q.x+(i?1:-1)*VW*.08,36,VW-36),y:SKYY}));
 tn(900,0,.35,"sine",.09,2200);
 legs.forEach((g,i)=>{const up=g.ang+wrapA(-Math.PI/2-g.ang),S=sky[i],Q=g.Q,qx=g.O.x+Q.x,qy=g.O.y+Q.y;
  g.up=up;g.S=S;
  g.e.animate([{transform:at2(Q.x,Q.y,g.ang,1)},
   {transform:at2(Q.x+(S.x-qx)*.12,Q.y+(S.y-qy)*.22,g.ang+(up-g.ang)*.7,1.05),offset:.3,easing:"cubic-bezier(.2,.8,.3,1)"},
   {transform:at2(S.x-g.O.x,S.y-g.O.y,up,1.2)}],{duration:430,easing:"cubic-bezier(.3,.1,.5,1)",fill:"both"})});
 await wait(440);
 /* explosion dans le ciel, très différente de l'impact normal */
 rays.forEach(e=>e.remove());rays.length=0;
 nz(0,.55,.5);tn(180,0,.7,"sawtooth",.12,0);tn(1500,0,.3,"triangle",.08,300);
 screen_(`${ICE}66`,[{opacity:0},{opacity:1,offset:.1},{opacity:0}],520);
 sky.forEach(S=>{
  dot(S,clamp(Math.min(VW,VH)*.62,200,420),`radial-gradient(#fff,${ICE} 22%,${SKY} 46%,${BLU}88 60%,transparent 72%)`,pop(.15,1.7),820,0,"mix-blend-mode:screen");
  dot(S,120,"transparent",ringF(.2,5),780,0,`border:6px solid #fff;box-shadow:0 0 28px ${SKY}`);
  fx(S.x,S.y,`width:200px;height:200px;background:#fff;clip-path:${SPIKE};filter:drop-shadow(0 0 14px ${SKY})`,[{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,1.6,20),opacity:1,offset:.25},{transform:at(0,0,2.4,40),opacity:0}],620);
  debris(S,12,170,["#fff",SKY,BLU])});
 sk(1.1);
 /* … et se divise en une multitude de petits rayons qui se dispersent puis retombent sur les ennemis */
 const Es=foesEls(u).map(ctr),NS=VW<600?10:16,sw=Math.max(5,W*.35);let last=0;
 if(!Es.length)Es.push(P);
 sky.forEach((S,si)=>{for(let j=0;j<NS;j++){
  const th=-Math.PI*(.06+.88*(j/(NS-1)))+R(-.1,.1),dist=R(80,210),
   C={x:S.x+Math.cos(th)*dist,y:Math.max(14,S.y+Math.sin(th)*dist)},
   Tg=Es[(j+si*3)%Es.length],E={x:Tg.x+R(-Tg.w*.3,Tg.w*.3),y:Tg.y+R(-Tg.h*.3,Tg.h*.3)},
   dur=R(720,980),delay=R(40,520)+j*6,N=9,kf=[];let prev=null;
  for(let k=0;k<=N;k++){const t=Math.pow(k/N,1.45),
    x=(1-t)*(1-t)*S.x+2*(1-t)*t*C.x+t*t*E.x,y=(1-t)*(1-t)*S.y+2*(1-t)*t*C.y+t*t*E.y,
    tx=2*(1-t)*(C.x-S.x)+2*t*(E.x-C.x),ty=2*(1-t)*(C.y-S.y)+2*t*(E.y-C.y);
   let r=Math.atan2(ty,tx);if(prev!=null)r=prev+wrapA(r-prev);prev=r;
   kf.push({transform:at2(x-S.x,y-S.y,r,k==0?.4:1),opacity:k==0?0:1,offset:k/N})}
  const e=mk(S.x,S.y,"width:0;height:0;mix-blend-mode:screen;opacity:0",rayHTML(sw,R(46,86)));rays.push(e);
  const an=e.animate(kf,{duration:dur,delay,easing:"linear",fill:"both"});an.onfinish=()=>e.remove();
  last=Math.max(last,delay+dur);
  setTimeout(()=>{hitSmall(E,j%2?ICE:SKY);if(Math.random()<.35)tn(R(700,1200),0,.08,"sine",.04,300)},delay+dur-30)}});
 Es.forEach((Tg,i)=>setTimeout(()=>{const el=foesEls(u)[i];if(el)shake(el,5,420)},300+i*60));
 await wait(last+380);
 }catch(e){console.error("[krillin-fx] Vague de ki déferlante",e)}finally{rays.forEach(e=>e.remove())}};

/* =====================================================================
   4) KAMEHAMEHA (contre de l'Instinct protecteur, quand un statut touche Goku)
      Posture de Kamehameha, boule bleue et blanche qui grossit, gros rayon, explosion bleue.
      Appelé par permanent-kits.js : await fxp("krKame", krillin, attaquant) AVANT les dégâts.
   ===================================================================== */
if(window.PFX)window.PFX.krKame=async(kr,t)=>{try{const a=kr&&uEl(kr),T=t&&uEl(t);if(!a||!T)return;
 const A=ctr(a),P=ctr(T),dx0=P.x-A.x,dy0=P.y-A.y,d0=Math.hypot(dx0,dy0)||1,ux=dx0/d0,uy=dy0/d0,
  O={x:A.x+ux*A.w*.35,y:A.y+uy*A.h*.35-A.h*.04},W=clamp(A.h*.5,40,110),
  dx=P.x-O.x,dy=P.y-O.y,len=Math.hypot(dx,dy)*1.04||1,ang=Math.atan2(dy,dx);
 /* posture : il se ramasse en arrière, l'énergie bleue et blanche se rassemble entre ses mains */
 tn(180,0,1,"sine",.08,520);tn(360,.4,.8,"triangle",.07,1100);
 a.animate([{transform:"none"},{transform:`translate(${-ux*10}px,${-uy*10}px) scale(1.05)`,offset:.35},{transform:`translate(${-ux*8}px,${-uy*8}px) scale(1.06)`,offset:.9},{transform:"none"}],{duration:1750});
 dot(O,W*2.6,`radial-gradient(#fff,${ICE} 28%,${SKY} 52%,transparent 72%)`,[{transform:at(0,0,.1),opacity:0},{transform:at(0,0,.55),opacity:.9,offset:.5},{transform:at(0,0,.95),opacity:1,offset:.9},{transform:at(0,0,1.15),opacity:1}],820,0,"mix-blend-mode:screen");
 dot(O,W*2.2,"transparent",ringF(2.2,.6),700,0,`border:4px solid ${SKY};box-shadow:0 0 14px ${SKY}`);
 dot(O,W*2.2,"transparent",ringF(2.2,.6),700,350,`border:3px solid #fff`);
 for(let i=0;i<16;i++){const g=R(0,6.28),r0=R(W*1.6,W*3);
  dot(O,R(4,9),i%2?"#fff":SKY,[{transform:at(Math.cos(g)*r0,Math.sin(g)*r0,1),opacity:0},{transform:at(Math.cos(g)*r0*.5,Math.sin(g)*r0*.5,1),opacity:1,offset:.5},{transform:at(0,0,.3),opacity:0}],R(500,800),R(0,300),`box-shadow:0 0 8px ${SKY}`)}
 await wait(830);
 /* rayon : épais, lumineux, avec traînée d'énergie */
 nz(0,.45,.4);tn(80,0,1,"sine",.25,0);tn(800,0,.7,"triangle",.09,100);sk(.9);
 const K=(sx,sy)=>`rotate(${ang}rad) scaleX(${sx}) scaleY(${sy})`,F=[{transform:K(0,.2),opacity:0},{transform:K(1,1),opacity:1,offset:.16},{transform:K(1,1.14),opacity:1,offset:.78},{transform:K(1,.1),opacity:0}];
 fx(O.x,O.y,`width:${len}px;height:${W*2.4}px;margin-top:${-W*1.2}px;transform-origin:0 50%;border-radius:${W}px;background:linear-gradient(180deg,transparent,${BLU}66 30%,${SKY}aa 50%,${BLU}66 70%,transparent);filter:blur(6px);mix-blend-mode:screen`,F,980);
 fx(O.x,O.y,`width:${len}px;height:${W}px;margin-top:${-W/2}px;transform-origin:0 50%;border-radius:${W}px;background:linear-gradient(180deg,${SKY},#fff 35%,#fff 65%,${SKY});box-shadow:0 0 26px ${SKY},0 0 64px ${BLU};mix-blend-mode:screen`,F,980);
 for(let i=0;i<10;i++){const s=R(W*.5,W*.9),tt=i/10;
  dot(O,s,`radial-gradient(#fff,${SKY} 60%,transparent 75%)`,[{transform:at(0,0,.5),opacity:0},{transform:at(dx*(tt+.06),dy*(tt+.06),1),opacity:.95,offset:.3},{transform:at(dx,dy,.6),opacity:0}],R(380,560),i*50,"mix-blend-mode:screen")}
 dot(O,W*2.4,`radial-gradient(#fff,${SKY} 45%,transparent 72%)`,[{transform:at(0,0,.4),opacity:0},{transform:at(0,0,1.3),opacity:1,offset:.2},{transform:at(0,0,.3),opacity:0}],900,0,"mix-blend-mode:screen");
 screen_(`${SKY}2a`,[{opacity:0},{opacity:1,offset:.2},{opacity:.6,offset:.8},{opacity:0}],980);
 await wait(190);
 /* impact : explosion lumineuse bleue */
 bigBlue(P,clamp(P.h*1.8,150,260));
 screen_(`${SKY}44`,[{opacity:0},{opacity:1,offset:.15},{opacity:0}],520);
 T.animate([{transform:"none"},{transform:`translate(${ux*34}px,${uy*34}px) scale(.9)`,offset:.15},{transform:`translate(${ux*12}px,${uy*12}px)`,offset:.7},{transform:"none"}],{duration:850,easing:"ease-out"});
 shake(T,11,650);sk(1.1);
 await wait(720)
 }catch(e){console.error("[krillin-fx] Kamehameha",e)}};
})();
