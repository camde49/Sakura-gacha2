/* =====================================================================
   NAPPA (booster Permanent) — animations et effets visuels
   (aucune règle de combat ici : dégâts, invocation, Tag, fusion et passif
    restent dans js/items/permanent-kits.js)

   Chargement : js/loader-manifest.js, JUSTE APRÈS js/characters/krillin-fx.js
   (donc après permanent-kits.js, permanent-fx.js et solo.js).

   Fournit :
     NV.pNp0          Vague d'énergie          (attaque de base, 1 cible)
     NV.pNp1          Explosion d'énergie      (attaque avancée, tous les ennemis — les deux doigts)
     NV.pNp2          Invasion des Saibamen    (ultime : geste vers le sol, AVANT l'affichage des nouvelles cartes)
     PFX.nappaSpawn   Invasion des Saibamen    (suite : fissures, les NOUVELLES cartes sortent du sol)
     PFX.nappaSacrifice  Tag de Nappa sous 50 % de PV (Vegeta le tue) : vidéo plein écran puis la musique
                      assets/music/battle-vegeta-nappa.mp3 remplace celle du combat (flag B.nvMusic lu par js/ui/music.js)

   Les identifiants pNp0 / pNp1 / pNp2 sont ceux déjà déclarés dans le kit (champ vfx).
   La carte « Nappa et Vegeta (Tag) » réutilise ces trois attaques : les mêmes animations s'y appliquent.

   Invasion des Saibamen : PFX.nappaSpawn ne dessine AUCUN Saibaman. Il anime les vraies cartes
   Saibamen que PK.nappaSaibamen vient de créer (mkU) et que le moteur a déjà rendues avec
   leurs illustrations habituelles. Il est appelé par permanent-kits.js à la place de PFX.spawn.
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
function fx(x,y,css,frames,dur,delay,html){const e=mk(x,y,css,html);
 const an=e.animate(frames,{duration:dur,delay:delay||0,fill:"both",easing:"ease-out"});an.onfinish=()=>e.remove();an.oncancel=()=>e.remove();return e}
const dot=(p,sz,bg,frames,dur,delay,more)=>fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:${bg};${more||""}`,frames,dur,delay);
const pop=(s0,s1)=>[{transform:at(0,0,s0),opacity:0},{transform:at(0,0,(s0+s1)/2),opacity:1,offset:.2},{transform:at(0,0,s1),opacity:0}];
const ringF=(s0,s1)=>[{transform:at(0,0,s0),opacity:.95},{transform:at(0,0,s1),opacity:0}];
const screen_=(bg,frames,dur,delay,more)=>fx(0,0,`width:100vw;height:100vh;background:${bg};${more||""}`,frames,dur,delay);
function shake(e,amp,ms){const k=[];for(let i=0;i<9;i++)k.push({transform:`translate(${(i%2?-1:1)*amp*(1-i/8)}px,${(i%3-1)*amp*.4}px)`});e.animate(k,{duration:ms})}
function debris(p,n,dist,cols,delay){for(let i=0;i<n;i++){const a=R(0,6.28),d=R(.3,1)*dist,s=R(5,13);
 dot(p,s,cols[i%cols.length],[{transform:at(0,0,1),opacity:0},{transform:at(0,0,1),opacity:1,offset:.08},{transform:at(Math.cos(a)*d,Math.sin(a)*d*.7+32,.5,R(0,360)),opacity:0}],R(600,1200),delay||0,i%2?"border-radius:2px;":"")}}
/* fumée : disques gris-bruns qui montent en grossissant */
function smoke(p,n,spread,col,delay,sz){for(let i=0;i<n;i++){const x=R(-spread,spread),s=R(sz*.6,sz*1.2);
 dot({x:p.x+x,y:p.y+R(-8,14)},s,`radial-gradient(${col},${col.replace(/[\d.]+\)$/,".0)")} 70%)`,[{transform:at(0,0,.3),opacity:0},{transform:at(x*.3,-R(20,50),1),opacity:.8,offset:.3},{transform:at(x*.6,-R(70,130),1.8),opacity:0}],R(900,1500),(delay||0)+R(0,300))}}
const SPIKE="polygon(50% 0,62% 34%,100% 18%,72% 48%,100% 82%,62% 64%,50% 100%,38% 64%,0 82%,28% 48%,0 18%,38% 34%)";
const tgOf=(u,v)=>FO(u).filter(z=>z.va==v).map(z=>uEl(z)).filter(Boolean);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

const YEL="#ffd23a",ORG="#ff8a1f",RED="#ff4a1a",PALE="#fff1b0",SMK="rgba(90,72,60,.85)";

/* fissure dans le sol : ligne brisée qui s'écrit de l'origine vers l'extérieur */
function crack(p,len,ang,delay,col,w){const pts=[[0,0]];let x=0,y=0;const n=7;
 for(let i=1;i<=n;i++){x=len*i/n;y=R(-len*.09,len*.09);pts.push([x,y])}
 const d="M"+pts.map(q=>q[0].toFixed(1)+" "+q[1].toFixed(1)).join(" L");
 const br=[1,2,3,4].filter(()=>Math.random()<.55).map(i=>{const q=pts[i],a=R(-.9,.9),l=len*R(.18,.34);return`M${q[0].toFixed(1)} ${q[1].toFixed(1)} l${(Math.cos(a)*l).toFixed(1)} ${(Math.sin(a)*l).toFixed(1)}`}).join(" ");
 const e=mk(p.x,p.y,`width:0;height:0;transform:rotate(${ang}rad);overflow:visible`,
  `<svg width="${len}" height="${len}" viewBox="0 -${len/2} ${len} ${len}" style="position:absolute;left:0;top:${-len/2}px;overflow:visible">`+
  `<path d="${d} ${br}" pathLength="1" fill="none" stroke="${col||ORG}" stroke-width="${(w||4)+5}" stroke-linecap="round" stroke-linejoin="round" opacity=".55" style="filter:blur(3px)"/>`+
  `<path d="${d} ${br}" pathLength="1" fill="none" stroke="#1c0f08" stroke-width="${w||4}" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
 const paths=e.querySelectorAll("path");
 paths.forEach(pa=>{pa.style.strokeDasharray="1";pa.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:260,delay:delay||0,easing:"ease-out",fill:"both"})});
 const an=e.animate([{opacity:1},{opacity:1,offset:.7},{opacity:0}],{duration:1500,delay:delay||0,fill:"both"});an.onfinish=()=>e.remove();an.oncancel=()=>e.remove();return e}

/* =====================================================================
   1) VAGUE D'ÉNERGIE — boule jaune-orangé qui grossit dans la main, puissante vague jusqu'à la cible,
      explosion orange avec particules et fumée
   ===================================================================== */
NV.pNp0=async u=>{try{const a=uEl(u),T=tgOf(u,"pNp0")[0];if(!a||!T)return;
 const A=ctr(a),P=ctr(T),dir=P.x>=A.x?1:-1,H={x:A.x+dir*A.w*.32,y:A.y-A.h*.05},S=clamp(A.h*.42,34,84);
 /* 1) charge : la boule grossit rapidement dans la main */
 tn(140,0,.7,"sawtooth",.07,420);tn(280,.2,.5,"triangle",.06,900);
 a.animate([{transform:"none"},{transform:`translateX(${-dir*9}px) scale(1.06)`,offset:.5},{transform:`translateX(${-dir*7}px) scale(1.05)`}],{duration:520,fill:"forwards"});
 dot(H,S*2,`radial-gradient(#fff,${PALE} 22%,${YEL} 45%,${ORG} 62%,transparent 74%)`,[{transform:at(0,0,.08),opacity:0},{transform:at(0,0,.7),opacity:1,offset:.55},{transform:at(0,0,1),opacity:1}],540,0,"mix-blend-mode:screen");
 dot(H,S*2.4,"transparent",ringF(2.2,.5),460,0,`border:4px solid ${ORG};box-shadow:0 0 14px ${ORG}`);
 for(let i=0;i<12;i++){const g=R(0,6.28),r0=R(S*1.2,S*2.4);
  dot(H,R(5,11),i%2?"#fff":YEL,[{transform:at(Math.cos(g)*r0,Math.sin(g)*r0,1),opacity:0},{transform:at(Math.cos(g)*r0*.5,Math.sin(g)*r0*.5,1),opacity:1,offset:.5},{transform:at(0,0,.3),opacity:0}],R(380,560),R(0,200),`box-shadow:0 0 8px ${ORG}`)}
 await wait(540);
 /* 2) tir : vague épaisse et brute, traînée de flammes */
 nz(0,.3,.35);tn(90,0,.7,"sine",.22,0);tn(520,0,.4,"sawtooth",.1,180);sk(.7);
 const dx=P.x-H.x,dy=P.y-H.y,len=Math.hypot(dx,dy)*1.02||1,ang=Math.atan2(dy,dx),W=S*1.05;
 const K=(sx,sy)=>`rotate(${ang}rad) scaleX(${sx}) scaleY(${sy})`,F=[{transform:K(0,.25),opacity:0},{transform:K(1,1),opacity:1,offset:.17},{transform:K(1,1.12),opacity:1,offset:.75},{transform:K(1,.1),opacity:0}];
 fx(H.x,H.y,`width:${len}px;height:${W*2.5}px;margin-top:${-W*1.25}px;transform-origin:0 50%;border-radius:${W}px;background:linear-gradient(180deg,transparent,${RED}66 28%,${ORG}aa 50%,${RED}66 72%,transparent);filter:blur(7px);mix-blend-mode:screen`,F,820);
 fx(H.x,H.y,`width:${len}px;height:${W}px;margin-top:${-W/2}px;transform-origin:0 50%;border-radius:${W}px;background:linear-gradient(180deg,${ORG},${PALE} 38%,#fff 50%,${PALE} 62%,${ORG});box-shadow:0 0 26px ${ORG},0 0 60px ${RED};mix-blend-mode:screen`,F,820);
 for(let i=0;i<10;i++){const s=R(W*.5,W*.95),tt=i/10;
  dot(H,s,`radial-gradient(#fff,${YEL} 55%,transparent 75%)`,[{transform:at(0,0,.5),opacity:0},{transform:at(dx*(tt+.06),dy*(tt+.06),1),opacity:.95,offset:.3},{transform:at(dx,dy,.6),opacity:0}],R(360,520),i*45,"mix-blend-mode:screen")}
 dot(H,W*2.2,`radial-gradient(#fff,${YEL} 45%,transparent 72%)`,[{transform:at(0,0,.4),opacity:0},{transform:at(0,0,1.3),opacity:1,offset:.2},{transform:at(0,0,.3),opacity:0}],760,0,"mix-blend-mode:screen");
 await wait(240);
 /* 3) impact : explosion orange, particules et fumée */
 nz(0,.4,.45);tn(70,0,.6,"sine",.25,0);
 dot(P,clamp(P.h*1.6,130,230),`radial-gradient(#fff,${PALE} 20%,${YEL} 38%,${ORG} 54%,${RED} 64%,transparent 74%)`,pop(.2,1.9),820,0,"mix-blend-mode:screen");
 dot(P,120,"transparent",ringF(.2,3.4),760,0,`border:6px solid ${ORG};box-shadow:0 0 22px ${RED}`);
 fx(P.x,P.y,`width:150px;height:150px;background:#fff;clip-path:${SPIKE};filter:drop-shadow(0 0 12px ${ORG})`,[{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,1.2,15),opacity:1,offset:.25},{transform:at(0,0,1.7,30),opacity:0}],440);
 debris(P,16,130,["#fff",YEL,ORG,RED]);smoke(P,8,P.w*.45,SMK,120,70);
 screen_(`${ORG}33`,[{opacity:0},{opacity:1,offset:.2},{opacity:0}],340);
 T.animate([{transform:"none"},{transform:`translate(${dir*34}px,${dy/len*30}px) scale(.9)`,offset:.16},{transform:`translate(${dir*10}px,0)`,offset:.65},{transform:"none"}],{duration:780,easing:"ease-out"});
 shake(T,11,600);sk(.9);
 await wait(660)
 }catch(e){console.error("[nappa-fx] Vague d'énergie",e)}};

/* =====================================================================
   2) EXPLOSION D'ÉNERGIE — bras levé, index et majeur tendus, aura jaune-orangé autour des doigts,
      bras ramené sur le côté, mouvement brusque, immense vague explosive sur TOUS les ennemis :
      fissures au sol, débris, fumée, forte lumière orange
   ===================================================================== */
NV.pNp1=async u=>{try{const a=uEl(u),Ts=tgOf(u,"pNp1");if(!a||!Ts.length)return;
 const A=ctr(a),Ps=Ts.map(ctr),dir=(Ps.reduce((s,p)=>s+p.x,0)/Ps.length)>=A.x?1:-1,
  fs=clamp(A.h*.34,30,64),Hand={x:A.x+dir*A.w*.2,y:A.y-A.h*.72},Side={x:A.x-dir*A.w*.55,y:A.y-A.h*.18},
  VW=innerWidth,VH=innerHeight;
 /* 1) il lève le bras, index et majeur tendus : aura jaune-orangé autour des doigts */
 tn(180,0,.9,"sawtooth",.07,700);tn(360,.3,.7,"triangle",.06,1400);
 const hand=fx(Hand.x,Hand.y,`font-size:${fs}px;line-height:1;filter:drop-shadow(0 0 10px ${ORG})`,
  [{transform:at(0,20,.4,dir*10),opacity:0},{transform:at(0,0,1,dir*-4),opacity:1,offset:.25},{transform:at(0,0,1.05,dir*-4),opacity:1,offset:.8},
   {transform:at(Side.x-Hand.x,Side.y-Hand.y,1.1,dir*-70),opacity:1,offset:1}],1300,0,"✌️");
 hand.style.zIndex=9001;
 dot(Hand,fs*3,`radial-gradient(${PALE},${YEL}cc 35%,${ORG}88 55%,transparent 72%)`,[{transform:at(0,0,.2),opacity:0},{transform:at(0,0,.8),opacity:1,offset:.4},{transform:at(0,0,1.1),opacity:1,offset:.7},{transform:at(Side.x-Hand.x,Side.y-Hand.y,1.3),opacity:1}],1300,0,"mix-blend-mode:screen");
 for(let i=0;i<14;i++){const g=R(0,6.28),r0=R(fs*1.2,fs*2.6);
  dot(Hand,R(4,10),i%2?"#fff":YEL,[{transform:at(Math.cos(g)*r0,Math.sin(g)*r0,1),opacity:0},{transform:at(Math.cos(g)*r0*.5,Math.sin(g)*r0*.5,1),opacity:1,offset:.5},{transform:at(0,0,.3),opacity:0}],R(450,750),R(0,800),`box-shadow:0 0 8px ${ORG}`)}
 a.animate([{transform:"none"},{transform:`translateY(-6px) scale(1.05)`,offset:.35},{transform:`translateX(${-dir*14}px) rotate(${-dir*4}deg) scale(1.06)`,offset:.9},{transform:`translateX(${-dir*14}px) rotate(${-dir*4}deg) scale(1.06)`}],{duration:1300,fill:"forwards"});
 shake(a,2,1100);
 await wait(1300);
 /* 2) mouvement brusque du bras : la vague explosive se déchaîne vers l'adversaire */
 nz(0,.6,.5);tn(60,0,1.2,"sine",.3,0);tn(900,0,.6,"sawtooth",.1,120);sk(1.3);
 a.animate([{transform:`translateX(${-dir*14}px) rotate(${-dir*4}deg) scale(1.06)`},{transform:`translateX(${dir*16}px) rotate(${dir*5}deg) scale(1.1)`,offset:.25},{transform:"none"}],{duration:520,easing:"ease-out"});
 const O={x:A.x+dir*A.w*.4,y:A.y-A.h*.15},mx=Ps.reduce((s,p)=>s+p.x,0)/Ps.length,my=Ps.reduce((s,p)=>s+p.y,0)/Ps.length;
 /* onde massive qui balaie l'écran en direction des ennemis */
 const wA=Math.atan2(my-O.y,mx-O.x),wl=Math.hypot(VW,VH)*1.1;
 fx(O.x,O.y,`width:${wl}px;height:${Math.max(160,VH*.36)}px;margin-top:${-Math.max(160,VH*.36)/2}px;transform-origin:0 50%;border-radius:50%/50%;background:linear-gradient(90deg,#fff 0,${PALE} 4%,${YEL}dd 14%,${ORG}aa 40%,${RED}55 75%,transparent);filter:blur(5px);mix-blend-mode:screen`,
  [{transform:`rotate(${wA}rad) scaleX(0) scaleY(.3)`,opacity:0},{transform:`rotate(${wA}rad) scaleX(.55) scaleY(1)`,opacity:1,offset:.25},{transform:`rotate(${wA}rad) scaleX(1) scaleY(1.2)`,opacity:.9,offset:.6},{transform:`rotate(${wA}rad) scaleX(1) scaleY(1.3)`,opacity:0}],900);
 screen_(`radial-gradient(circle at ${mx}px ${my}px,#fff 0,${PALE} 14%,${ORG}cc 45%,${RED}66 100%)`,[{opacity:0},{opacity:.95,offset:.15},{opacity:.55,offset:.4},{opacity:.25,offset:.7},{opacity:0}],1500,260);
 await wait(260);
 /* 3) explosions massives : sur chaque ennemi, fissures, débris, fumée, lumière orange */
 nz(0,.7,.55);tn(50,0,1.3,"sine",.35,0);sk(1.6);
 Ps.forEach((P,i)=>{const dl=i*70,sz=clamp(P.h*2.4,180,340);
  dot(P,sz,`radial-gradient(#fff,${PALE} 16%,${YEL} 32%,${ORG} 50%,${RED} 62%,transparent 74%)`,pop(.15,2),1000,dl,"mix-blend-mode:screen");
  dot(P,140,"transparent",ringF(.2,4.6),900,dl,`border:8px solid ${YEL};box-shadow:0 0 30px ${RED}`);
  fx(P.x,P.y,`width:210px;height:210px;background:#fff;clip-path:${SPIKE};filter:drop-shadow(0 0 16px ${ORG})`,[{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,1.7,20),opacity:1,offset:.25},{transform:at(0,0,2.5,40),opacity:0}],640,dl);
  const gy={x:P.x,y:P.y+P.h*.46};
  for(let k=0;k<6;k++)crack(gy,clamp(P.w*R(1.1,1.9),90,230),R(-.5,.5)+(k%2?Math.PI:0),dl+k*28,k%2?ORG:YEL,4);
  debris(P,22,clamp(P.w*1.5,120,230),["#fff",YEL,ORG,RED,"#5a3a24"],dl);
  smoke(gy,10,P.w*.7,SMK,dl+80,90);
  setTimeout(()=>{const e=Ts[i];if(e&&e.isConnected){e.animate([{transform:"none",filter:"none"},{transform:`translate(${dir*26}px,-8px) scale(.9)`,filter:"brightness(2.2)",offset:.14},{transform:"translate(0,3px)",filter:"brightness(1.3)",offset:.6},{transform:"none",filter:"none"}],{duration:820,easing:"ease-out"});shake(e,10,620)}},dl)});
 await wait(1300)
 }catch(e){console.error("[nappa-fx] Explosion d'énergie",e)}};

/* =====================================================================
   3) INVASION DES SAIBAMEN
      NV.pNp2 : Nappa désigne le sol (jouée avant l'affichage des nouvelles cartes).
      PFX.nappaSpawn : le sol se fissure sous les emplacements, de la terre et des particules vertes jaillissent,
      puis les NOUVELLES cartes Saibamen (déjà créées et rendues par le moteur, avec leurs illustrations
      d'origine) remontent du sol et reprennent leur place. Rien n'est dessiné à la place des cartes.
   ===================================================================== */
NV.pNp2=async u=>{try{const a=uEl(u);if(!a)return;
 const A=ctr(a),F={x:A.x,y:A.y+A.h*.5},fs=clamp(A.h*.34,30,60);
 tn(100,0,.7,"sawtooth",.07,420);
 fx(A.x,A.y-A.h*.15,`font-size:${fs}px;line-height:1;filter:drop-shadow(0 0 8px ${ORG})`,
  [{transform:at(0,-14,.4,0),opacity:0},{transform:at(0,0,1,0),opacity:1,offset:.3},{transform:at(0,fs*.8,1.1,180),opacity:1,offset:.7},{transform:at(0,fs*.8,1.1,180),opacity:0}],620,0,"☝️");
 a.animate([{transform:"none"},{transform:"translateY(5px) scale(.97)",offset:.5},{transform:"none"}],{duration:520});
 dot(F,A.w*1.4,`radial-gradient(${YEL}aa,${ORG}66 40%,transparent 70%)`,[{transform:at(0,0,.2),opacity:0},{transform:at(0,0,1),opacity:.9,offset:.6},{transform:at(0,0,1.2),opacity:0}],620,0,"mix-blend-mode:screen");
 smoke(F,4,A.w*.4,"rgba(120,92,64,.8)",100,40);
 await wait(560)
 }catch(e){console.error("[nappa-fx] Invasion (geste)",e)}};

if(window.PFX)window.PFX.nappaSpawn=async(o,units)=>{const lifted=[];try{
 const L=(units||[]).filter(x=>x&&x.hp>0);if(!L.length)return;
 const pairs=L.map(x=>({x,e:uEl(x)})).filter(q=>q.e);
 if(!pairs.length)return;
 /* secousse de terrain et fissures sous chaque nouvel emplacement (les cartes sont déjà cachées par leur animation retardée) */
 nz(0,.5,.4);tn(60,0,.9,"sine",.25,0);sk(.9);
 const DL=650,RISE=720,STEP=170;
 pairs.forEach(({x,e},i)=>{const P=ctr(e),gy={x:P.x,y:P.y+P.h*.5},d0=i*STEP;
  for(let k=0;k<5;k++)crack(gy,clamp(P.w*R(.9,1.5),70,170),R(-.35,.35)+(k%2?Math.PI:0),d0+k*30,k%2?"#7ad84a":ORG,4);
  dot(gy,P.w*1.3,"radial-gradient(rgba(122,216,74,.55),rgba(60,120,30,.3) 45%,transparent 72%)",[{transform:at(0,0,.2),opacity:0},{transform:at(0,0,1),opacity:1,offset:.4},{transform:at(0,0,1.15),opacity:0}],DL+RISE,d0,"mix-blend-mode:screen");
  smoke(gy,6,P.w*.5,"rgba(110,84,58,.85)",d0+160,48);
  setTimeout(()=>{try{tn(R(90,140),0,.25,"sawtooth",.1,40);nz(0,.18,.3)}catch(_){}},d0+DL-40);
  /* la carte réelle sort du sol : révélée de bas en haut, elle remonte puis reprend sa place normale */
  lifted.push(e);
  e.animate([{transform:`translateY(${Math.round(P.h*.62)}px)`,clipPath:"inset(100% 0 0 0)",filter:"brightness(.55)"},
   {transform:`translateY(${Math.round(P.h*.28)}px)`,clipPath:"inset(45% 0 0 0)",filter:"brightness(.75)",offset:.45},
   {transform:"translateY(-8px)",clipPath:"inset(0 0 0 0)",filter:"brightness(1.15)",offset:.85},
   {transform:"none",clipPath:"inset(0 0 0 0)",filter:"none"}],
   {duration:RISE,delay:d0+DL,easing:"ease-out",fill:"backwards"});
  /* poussière, terre et particules vertes projetées pendant la sortie */
  const bx=d0+DL;
  for(let j=0;j<16;j++){const g=R(-Math.PI*.95,-Math.PI*.05),r0=R(P.w*.3,P.w*.95);
   dot(gy,R(4,11),j%3?"#7ad84a":j%3==1?"#5a3a24":"#a8f06a",[{transform:at(0,0,1),opacity:0},{transform:at(0,0,1),opacity:1,offset:.08},{transform:at(Math.cos(g)*r0,Math.sin(g)*r0*1.1+22,.5,R(0,300)),opacity:0}],R(650,1050),bx+R(0,260),"box-shadow:0 0 6px rgba(120,255,60,.6)")}
  smoke(gy,7,P.w*.55,"rgba(130,100,70,.85)",bx,54)});
 await wait(DL+RISE+(pairs.length-1)*STEP+260)
 }catch(e){console.error("[nappa-fx] Invasion (apparition)",e)}finally{
 /* sécurité anti-blocage : aucune carte ne reste masquée ou rognée, quoi qu'il arrive */
 lifted.forEach(e=>{try{if(e.isConnected){e.getAnimations().forEach(an=>an.cancel());e.style.clipPath="";e.style.filter=e.style.filter||""}}catch(_){}})}};

/* =====================================================================
   4) NAPPA SE SACRIFIE (Tag sous 50 % de PV) : Vegeta le tue.
      Vidéo plein écran (assets/video/vegeta-tue-nappa.mp4, 540×720, bouton « Passer »), puis la musique du combat
      est remplacée par assets/music/battle-vegeta-nappa.mp3 jusqu'à la fin du combat.
      Même mécanisme de vidéo que goku-piccolo-fx.js ; si la vidéo manque ou ne se lit pas, le combat continue
      (erreur de lecture = fin immédiate, délai maximum 40 s) et la musique change quand même.
   ===================================================================== */
const V_NP="assets/video/vegeta-tue-nappa.mp4";
function video(src,label){return new Promise(res=>{
 const root=document.createElement("div"),v=document.createElement("video"),sk=document.createElement("button");let done=0,tm=0;
 const wasFs=!!(document.fullscreenElement||document.webkitFullscreenElement);
 root.style.cssText="position:fixed;left:0;top:0;width:100vw;height:100vh;height:100dvh;z-index:2147483647;background:#000;overflow:hidden;touch-action:manipulation;margin:0;padding:0;border:0";
 root.setAttribute("data-animation-control","1");   /* anim-lock.js laisse passer les clics sur « Passer » et sur « Touche l'écran » */
 document.body.appendChild(root);
 try{if(typeof fsOn=="function")fsOn()}catch(e){}
 try{const f=root.requestFullscreen||root.webkitRequestFullscreen;if(f&&!document.fullscreenElement){const p=f.call(root);if(p&&p.catch)p.catch(()=>{})}}catch(e){}
 const fit=()=>{v.style.objectFit=innerHeight>=innerWidth?"cover":"contain"};
 const end=()=>{if(done)return;done=1;clearTimeout(tm);try{v.pause()}catch(e){}removeEventListener("resize",fit);
  if(!wasFs){try{const x=document.exitFullscreen||document.webkitExitFullscreen;if(x&&document.fullscreenElement)x.call(document)}catch(e){}}root.remove();res()};
 v.src=src;v.preload="auto";v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("webkit-playsinline","");v.controls=false;
 try{v.volume=Math.max(0,Math.min(1,(typeof FXV!="undefined"?FXV:1)*(typeof VOLV!="undefined"?VOLV:1)))}catch(e){}
 v.style.cssText="display:block;width:100%;height:100%;background:#000";fit();addEventListener("resize",fit);
 sk.textContent="Passer ⏭";sk.type="button";
 sk.style.cssText="padding:8px 14px;border:0;border-radius:10px;background:#000a;color:#fff;font:600 14px system-ui;position:fixed;right:12px;top:12px;z-index:2147483647;pointer-events:auto;touch-action:manipulation;cursor:pointer;min-height:44px;min-width:88px";
 const skipNow=ev=>{if(ev){ev.preventDefault();ev.stopPropagation();if(ev.stopImmediatePropagation)ev.stopImmediatePropagation()}end()};
 sk.onclick=skipNow;sk.addEventListener("pointerup",skipNow,{passive:false});sk.addEventListener("touchend",skipNow,{passive:false});root.appendChild(v);root.appendChild(sk);
 v.onended=end;v.onerror=end;
 const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;const q=v.play();if(q&&q.catch)q.catch(()=>{const tap=document.createElement("div");tap.textContent=label||"Touche l’écran pour lancer la vidéo";
  tap.style.cssText="position:absolute;inset:0;z-index:4;display:grid;place-items:center;background:#000b;color:#fff;font:700 20px system-ui;text-align:center;padding:24px";root.appendChild(tap);
  root.addEventListener("click",()=>{tap.remove();v.play().catch(end)},{once:true})})});
 tm=setTimeout(end,40000)})}
if(window.PFX)window.PFX.nappaSacrifice=async(vg,np)=>{const b=B;try{
 await (window.SGHUSH||(f=>f()))(()=>video(V_NP,"Touche l’écran pour lancer la vidéo"));
 }catch(e){console.error("[nappa-fx] sacrifice (vidéo)",e)}
 if(B===b&&b&&!b.over)b.nvMusic=1};
})();
