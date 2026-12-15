/* =====================================================================
   BYAKUYA KUCHIKI (LR, booster Permanent) — kit, forme libérée (Senbonzakura) et animations
   À charger APRÈS js/characters/solo.js et nami.js (voir FILES dans js/accounts/accounts.js). Image de la forme libérée : assets/images/byakuya-2.jpg

   FORME NORMALE
     Base      « Vitesse fulgurante » : 100 % de l'Attaque sur 1 ennemi (il se téléporte devant lui)
     Avancée   « Byakurai » : 140 % de l'Att. spé, perfore 40 % de la défense
     Ultime    « Senbonzakura » : 230 % de l'Att. spé sur 1 ennemi + immobilisation 2 tours, puis Byakuya libère son épée :
               forme libérée (+15 % Attaque, Att. spé et Vitesse, nouvelle illustration, nouvelles attaques de base et avancée)
     Passif    30 % d'esquive. Une esquive déclenche un contre « Hadō 31 : Shakkahō » (80 % de l'Att. spé, 1 ennemi), 1 fois par tour
   FORME LIBÉRÉE
     Base      « Tempête de pétales » : 140 % de l'Att. spé sur 2 ennemis
     Avancée   « Cascade de pétales » : 200 % de l'Att. spé sur 1 ennemi
     Passif    40 % de chances d'annuler une attaque reçue (mur de pétales) puis contre « Hadō 33 : Sōkatsui » (110 % de l'Attaque, 20 % de brûlure)
   Pour équilibrer : modifie ST (stats, coût de l'ultime) et les pourcentages ci-dessous.
   ===================================================================== */
(function(){
"use strict";
if(typeof KITS=="undefined"||typeof POOL=="undefined"||!window.SOLO||typeof NV=="undefined")return;
const card=POOL.find(c=>c.n=="Byakuya Kuchiki");if(!card)return;
const {AL,FO,live,rnd}=window.SOLO;
const P=p=>Math.round(p*.6),wait=ms=>new Promise(r=>setTimeout(r,ms));
const lg=s=>{if(B)B.log.push(s)},Q=e=>{(B.fr=B.fr||[]).push(e)};
const isBy=u=>!!u&&u.n=="Byakuya Kuchiki"&&!u.isCl;
const DODGE=.3,BLOCK=.4,BUFF=1.15,ART2="by2",ART3="by3",BK=1.3,BK_WAIT=2,V_BK="assets/video/byakuya-bankai.mp4";

/* ---------- Kit ---------- */
const ST={mh:90,atk:75,spa:92,def:55,sdf:58,spd:85,nd:240};
PS.pby=["Fleur de cerisier","30 % de chances d’esquiver. Quand il esquive, il contre aussitôt (Hadō 31 : Shakkahō, 80 % de l’attaque spéciale sur 1 ennemi). Le contre ne marche qu’une fois par tour"];
PS.pby2=["Mur de pétales","Forme libérée : 40 % de chances d’annuler une attaque reçue (un mur de pétales s’interpose et annule son animation), puis il contre (Hadō 33 : Sōkatsui, 110 % de l’attaque, 20 % de chances de brûler)"];
const DB={k:0,t:"p",nm:"Vitesse fulgurante",pw:P(100),so:1,pre:1,vfx:"byFlash",ds:"Inflige 100 % de l’attaque à 1 ennemi<br>Il se déplace si vite qu’il semble se téléporter devant l’ennemi, puis lui met un coup d’épée."};
const DA={k:1,t:"s",nm:"Byakurai",pw:P(140),pen:.4,cd:2,so:1,pre:1,vfx:"byRai",ds:"Inflige 140 % de l’attaque spéciale à 1 ennemi et ignore 40 % de sa défense spéciale<br>Un éclair blanc extrêmement fin traverse l’écran."};
const DU={k:2,t:"s",nm:"Senbonzakura",pw:P(230),so:1,pre:1,vfx:"byUlt",byu:1,ds:"Inflige 230 % de l’attaque spéciale à 1 ennemi et l’immobilise 2 tours<br>Six rayons le verrouillent, puis Byakuya libère son épée : toutes ses stats +15 % sauf les défenses, nouvelle illustration, nouvelles attaques de base et avancée, et des vagues de pétales s’abattent sur l’ennemi."};
const LB={k:0,t:"s",nm:"Tempête de pétales",pw:P(140),aoe:2,so:1,pre:1,vfx:"byGust",ds:"Inflige 140 % de l’attaque spéciale à 2 ennemis<br>Il saute puis envoie une bourrasque de pétales de sakura vers les ennemis."};
const LA={k:1,t:"s",nm:"Cascade de pétales",pw:P(200),cd:2,so:1,pre:1,vfx:"byCascade",ds:"Inflige 200 % de l’attaque spéciale à 1 ennemi<br>Une cascade de pétales de sakura s’abat sur l’adversaire pendant plusieurs secondes."};
KITS[card.n]={mh:ST.mh,atk:ST.atk,spa:ST.spa,def:ST.def,sdf:ST.sdf,spd:ST.spd,ps:["pby"],mv:[DB,DA,DU]};
const CTR1={k:3,t:"s",nm:"Hadō 31 : Shakkahō",pw:P(80),so:1,pre:1,vfx:"byShak",byC:1,noTwo:1,chn:1,noCl:1};
const CTR2={k:3,t:"p",nm:"Hadō 33 : Sōkatsui",pw:P(110),brn:.2,so:1,pre:1,vfx:"byHado",byC:1,noTwo:1,chn:1,noCl:1};
card.kit=1;
const _mkU=mkU;
mkU=function(c,side,sh){const u=_mkU(c,side,sh);
 if(c.n==card.n){u.need=Math.round(ST.nd*NDM);u.ndr=u.need/u.mh;u.fbf=u.fbf||[];u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd}}
 return u};

const sty=document.createElement("style");
sty.textContent=`.${ART2}{background-image:url(assets/images/byakuya-2.jpg);background-size:cover;background-position:center 12%}
.${ART3}{background-image:url(assets/images/byakuya-3.jpg);background-size:cover;background-position:center 12%}
.byb-root{position:fixed;inset:0;z-index:99999;background:#000;overflow:hidden;font-family:system-ui,sans-serif;color:#fff}
.byb-bg{position:absolute;inset:0;opacity:0;background:radial-gradient(circle at 50% 50%,#6a1b4d 0,#1a0620 55%,#000 100%)}
.byb-t{position:absolute;left:0;right:0;top:40%;text-align:center;font-weight:900;font-size:clamp(40px,13vmin,100px);letter-spacing:10px;opacity:0;color:#ffe3f0;text-shadow:0 0 14px #ff6fb0,0 0 40px #d02a7a}
.byb-s{position:absolute;left:0;right:0;top:calc(40% + clamp(56px,16vmin,120px));text-align:center;font-size:clamp(14px,4vmin,24px);letter-spacing:4px;color:#ffd6e8;opacity:0}
.byb-f{position:absolute;inset:0;background:#fff;opacity:0}
.byfx{position:fixed;pointer-events:none;z-index:9000;left:0;top:0}`;
document.head.appendChild(sty);
if(typeof bacl=="function"&&!bacl.__artO){const _bacl=bacl;bacl=function(x){return(x&&x.artO)||_bacl.apply(this,arguments)};bacl.__artO=1}

/* ---------- Aides graphiques ---------- */
const SC=()=>Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620));
const lo=()=>!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
const R=(a,b)=>a+Math.random()*(b-a);
const tn=(...a)=>{try{tone(...a)}catch(e){}},nz=(...a)=>{try{noise(...a)}catch(e){}};
const at=(x,y,s,r)=>`translate(-50%,-50%) translate(${x}px,${y}px) scale(${s}) rotate(${r||0}deg)`;
const tgOf=(u,v)=>FO(u).filter(z=>z.va==v).map(z=>({z,e:uEl(z)})).filter(o=>o.e);
function fx(x,y,style,text,frames,opt){const e=document.createElement("div");e.className="byfx";e.textContent=text||"";
 e.style.cssText=`left:${x}px;top:${y}px;${style}`;document.body.appendChild(e);
 e.animate(frames,{fill:"both",easing:"ease-out",...opt}).onfinish=()=>e.remove();return e}
function ring(p,col,size,dur,delay,w,end){fx(p.x,p.y,`width:${size}px;height:${size}px;border-radius:50%;border:${w||4}px solid ${col};box-shadow:0 0 24px ${col},inset 0 0 24px ${col}`,"",
 [{transform:at(0,0,.1,0),opacity:0},{transform:at(0,0,.3,0),opacity:1,offset:.12},{transform:at(0,0,end||1,0),opacity:0}],{duration:dur,delay:delay||0})}
function glow(p,sz,col,dur,delay){fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(#fff,${col} 45%,transparent 70%)`,"",
 [{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,.6,0),opacity:1,offset:.2},{transform:at(0,0,1.6,0),opacity:0}],{duration:dur,delay:delay||0})}
function sparks(p,n,dist,dur,cols){for(let i=0;i<n;i++){const a=Math.random()*6.28,d=dist*(.3+Math.random()*.7);
 fx(p.x,p.y,`font-size:${12+Math.random()*14}px;color:${cols[i%cols.length]};text-shadow:0 0 8px currentColor`,i%2?"✦":"•",
  [{transform:at(0,0,.3,0),opacity:1},{transform:at(Math.cos(a)*d,Math.sin(a)*d,1.2,a*50),opacity:0}],{duration:dur*(.7+Math.random()*.6)})}}
function flash(ms,col,peak){fx(0,0,`width:100vw;height:100vh;background:${col||"#fff"}`,"",[{opacity:0},{opacity:peak==null?.8:peak,offset:.15},{opacity:0}],{duration:ms})}
function dim(ms,col){fx(0,0,`width:100vw;height:100vh;background:${col||"radial-gradient(circle at 50% 55%,#0a0a2022,#05050fcc 88%)"}`,"",[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.88},{opacity:0}],{duration:ms})}
function shk(u,amp,ms){const e=u&&uEl(u);if(!e)return;const k=[{transform:"none"}];for(let i=0;i<8;i++)k.push({transform:`translate(${(i%2?-1:1)*amp*(1-i/9)}px,${(i%3-1)*amp*.4}px)`});k.push({transform:"none"});e.animate(k,{duration:ms||360})}
function ghost(a,col){if(!a.isConnected)return;const r=a.getBoundingClientRect(),c=a.cloneNode(true);c.removeAttribute("id");c.removeAttribute("data-u");
 c.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;pointer-events:none;z-index:68;transform:none;filter:drop-shadow(0 0 10px ${col||"#fff"}) saturate(1.3)`;
 (a.closest(".cbt")||document.body).appendChild(c);c.animate([{opacity:.6},{opacity:0}],{duration:420,fill:"forwards"}).onfinish=()=>c.remove()}
function bar(p0,ang,len,h,bg,sh,frames,opt){return fx(p0.x,p0.y-h/2,`width:${len}px;height:${h}px;border-radius:${h}px;transform-origin:0 50%;background:${bg};box-shadow:${sh||"none"}`,"",frames,{easing:"linear",...opt})}
/* un pétale de sakura qui vole de p0 vers p1 (arc = courbure) */
function petal(p0,p1,o){o=o||{};const sz=o.sz||12,arc=o.arc||0,dx=p1.x-p0.x,dy=p1.y-p0.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,sp=o.spin||R(200,600);
 const e=fx(0,0,`width:${sz}px;height:${sz*.7}px;border-radius:70% 0 70% 0;background:linear-gradient(135deg,#ffe3ef,#ff8fbf);box-shadow:0 0 6px #ff9ac8`,"",
  [{transform:`translate(${p0.x}px,${p0.y}px) rotate(0deg) scale(.5)`,opacity:0},
   {transform:`translate(${p0.x+dx*.45+nx*arc}px,${p0.y+dy*.45+ny*arc}px) rotate(${sp*.5}deg) scale(1)`,opacity:1,offset:.35},
   {transform:`translate(${p1.x}px,${p1.y}px) rotate(${sp}deg) scale(.8)`,opacity:o.keep?.9:0}],{duration:(o.dur||800)*PSPD,delay:o.delay||0,easing:o.ease||"ease-in"});return e}
const edge=()=>{const W=innerWidth,H=innerHeight,k=Math.random()*4|0;return k==0?{x:R(0,W),y:-20}:k==1?{x:R(0,W),y:H+20}:k==2?{x:-20,y:R(0,H)}:{x:W+20,y:R(0,H)}};
const PINK="#ff9ac8",PSPD=.55;   /* pétales : durée ×0,55 (plus rapides) */

/* ---------- Vitesse fulgurante : il se téléporte devant l'ennemi puis le frappe d'un coup d'épée ---------- */
NV.byFlash=async u=>{const a=uEl(u),T=tgOf(u,"byFlash")[0];if(!a||!T)return;
 const s=SC(),A=ctr(a),P=ctr(T.e),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,sg=Math.sign(dx)||1,ang=Math.atan2(dy,dx)*180/Math.PI,
  HX=dx*.82,HY=dy*.82,DUR=1300,prevZ=a.style.zIndex;
 a.style.zIndex=10;
 const tr=(x,y,extra)=>`translate(${x}px,${y}px)${extra||""}`;
 const m=a.animate([{transform:"none",opacity:1,offset:0},{transform:tr(ux*14,uy*14," skewX("+(-sg*14)+"deg)"),opacity:1,offset:.1},{transform:tr(ux*50,uy*50," skewX("+(-sg*20)+"deg)"),opacity:0,offset:.16},
  {transform:tr(HX,HY),opacity:0,offset:.18},{transform:tr(HX,HY),opacity:1,offset:.24},{transform:tr(HX+sg*10,HY," rotate("+(sg*10)+"deg) scale(1.08)"),opacity:1,offset:.4},
  {transform:tr(HX,HY),opacity:1,offset:.62},{transform:tr(HX,HY),opacity:0,offset:.72},{transform:"none",opacity:0,offset:.74},{transform:"none",opacity:1,offset:1}],{duration:DUR,easing:"ease-out"});
 dim(DUR,"radial-gradient(circle at 50% 55%,#0a0a2822,#05050fb0 88%)");
 tn(900,0,.12,"sine",.05,2400);
 setTimeout(()=>{ghost(a,"#cfe8ff");nz(0,.15,.3);
  for(let i=0;i<10;i++){const q=Math.random(),pp=R(-40,40)*s;
   bar({x:A.x+dx*.82*q-uy*pp,y:A.y+dy*.82*q+ux*pp},ang,R(120,240)*s,R(2,4),"linear-gradient(90deg,transparent,#fff)","0 0 8px #bfe0ff",[{transform:`rotate(${ang}deg) scaleX(.2)`,opacity:.9},{transform:`translate(${-ux*60}px,${-uy*60}px) rotate(${ang}deg) scaleX(1)`,opacity:0}],{duration:280})}},170);
 setTimeout(()=>{ghost(a,"#cfe8ff");glow({x:A.x+HX,y:A.y+HY},120*s,"#bfe0ff",420)},230);
 /* 520 ms : coup d'épée en diagonale */
 setTimeout(()=>{nz(0,.12,.4);tn(2400,0,.1,"sawtooth",.12,500);flash(160,"#fff",.55);
  bar({x:P.x-sg*95*s,y:P.y-60*s},sg>0?28:152,200*s,5*s,"linear-gradient(90deg,transparent,#fff 30%,#fff 70%,transparent)","0 0 14px #fff,0 0 28px #9fd0ff",
   [{transform:`rotate(${sg>0?28:152}deg) scaleX(0)`,opacity:1},{transform:`rotate(${sg>0?28:152}deg) scaleX(1)`,opacity:1,offset:.3},{transform:`rotate(${sg>0?28:152}deg) scaleX(1)`,opacity:0}],{duration:360});
  glow(P,200*s,"#bfe0ff",460);ring(P,"#fff",130*s,480,0,4,2.4);sparks(P,10,90*s,560,["#fff","#bfe0ff"]);shk(T.z,12,340);
  T.e.animate([{filter:"brightness(2.6) saturate(.6)"},{filter:"none"}],{duration:420})},520);
 try{await m.finished}catch(e){}
 a.style.zIndex=prevZ};

/* ---------- Byakurai : étincelle blanche au bout de l'index, éclair très fin qui traverse l'écran ---------- */
NV.byRai=async u=>{const a=uEl(u),T=tgOf(u,"byRai")[0];if(!a||!T)return;
 const s=SC(),A=ctr(a),P=ctr(T.e),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,sg=Math.sign(dx)||1,ang=Math.atan2(dy,dx)*180/Math.PI,
  F={x:A.x+ux*50*s,y:A.y+uy*50*s-8*s},len=d+Math.hypot(innerWidth,innerHeight);
 dim(1500,"radial-gradient(circle at 50% 55%,#0a0a2822,#05050fb8 88%)");
 a.animate([{transform:"none"},{transform:`translate(${ux*8}px,${uy*8}px) rotate(${sg*3}deg)`,offset:.3},{transform:`translate(${ux*8}px,${uy*8}px) rotate(${sg*3}deg)`,offset:.7},{transform:"none"}],{duration:1200,easing:"ease-in-out"});
 fx(F.x,F.y,`width:${22*s}px;height:${22*s}px;border-radius:50%;background:radial-gradient(#fff,#cfe8ff 45%,transparent 72%);box-shadow:0 0 14px #fff`,"",
  [{transform:at(0,0,.1,0),opacity:0},{transform:at(0,0,1.3,0),opacity:1,offset:.5},{transform:at(0,0,.5,0),opacity:0}],{duration:560});
 tn(2000,0,.5,"sine",.04,3200);
 await wait(520);
 /* l'éclair : instantané, très fin, courte traînée électrique */
 bar(F,ang,len,26*s,"linear-gradient(transparent,#9fd0ff55 50%,transparent)","0 0 26px #7fb8ff",[{transform:`rotate(${ang}deg) scale(1,0)`,opacity:0},{transform:`rotate(${ang}deg) scale(1,1)`,opacity:1,offset:.05},{transform:`rotate(${ang}deg) scale(1,1)`,opacity:1,offset:.3},{transform:`rotate(${ang}deg) scale(1,0)`,opacity:0}],{duration:520});
 bar(F,ang,len,4*s,"#fff","0 0 10px #fff,0 0 20px #bfe0ff",[{transform:`rotate(${ang}deg) scale(1,0)`,opacity:0},{transform:`rotate(${ang}deg) scale(1,1)`,opacity:1,offset:.04},{transform:`rotate(${ang}deg) scale(1,1)`,opacity:1,offset:.3},{transform:`rotate(${ang}deg) scale(1,0)`,opacity:0}],{duration:360});
 tn(3200,0,.14,"sawtooth",.1,300);nz(0,.18,.28);
 flash(220,"#fff",.8);glow(P,200*s,"#bfe0ff",520);ring(P,"#fff",120*s,520,0,3,3);
 /* petite décharge électrique autour du point d'impact */
 for(let i=0;i<7;i++){const an=R(0,6.28),r=R(40,100)*s,q={x:P.x+Math.cos(an)*r,y:P.y+Math.sin(an)*r},L=Math.hypot(q.x-P.x,q.y-P.y);
  bar(P,an*180/Math.PI,L,2.5,"linear-gradient(90deg,#fff,#9fd0ff)","0 0 8px #9fd0ff",[{transform:`rotate(${an*180/Math.PI}deg) scaleX(0)`,opacity:1},{transform:`rotate(${an*180/Math.PI}deg) scaleX(1)`,opacity:1,offset:.3},{transform:`rotate(${an*180/Math.PI}deg) scaleX(1)`,opacity:0}],{duration:R(260,420)})}
 sparks(P,10,100*s,600,["#fff","#9fd0ff"]);
 T.e.animate([{transform:"none",filter:"brightness(3) saturate(.5)"},{transform:"skewX(8deg)",filter:"brightness(1.6)",offset:.3},{transform:"none",filter:"none"}],{duration:600});
 await wait(900)};

/* ---------- Senbonzakura : prison de six rayons jaunes, puis vagues de pétales de tous les côtés ---------- */
NV.byUlt=async u=>{const a=uEl(u),T=tgOf(u,"byUlt")[0];if(!a||!T)return;
 const s=SC(),W=innerWidth,H=innerHeight,A=ctr(a),P=ctr(T.e),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,
  F={x:A.x+ux*50*s,y:A.y+uy*50*s-8*s},C={x:P.x,y:P.y+P.h*.08},light=lo(),HY=Math.hypot(W,H),GOLD="#ffd54a";
 dim(7200,"radial-gradient(circle at 50% 55%,#1a1400aa,#07050ccc 88%)");
 a.animate([{transform:"none"},{transform:`translate(${ux*8}px,${uy*8}px)`,offset:.2},{transform:`translate(${ux*8}px,${uy*8}px)`,offset:.8},{transform:"none"}],{duration:1500,easing:"ease-in-out"});
 /* étincelle jaune au bout de l'index */
 fx(F.x,F.y,`width:${22*s}px;height:${22*s}px;border-radius:50%;background:radial-gradient(#fff,${GOLD} 45%,transparent 72%);box-shadow:0 0 16px ${GOLD}`,"",
  [{transform:at(0,0,.1,0),opacity:0},{transform:at(0,0,1.3,0),opacity:1,offset:.5},{transform:at(0,0,.8,0),opacity:1}],{duration:700});
 tn(300,0,1.2,"sine",.05,900);
 await wait(700);
 /* six larges rayons surgissent autour de la cible et se verrouillent à l'abdomen */
 /* Rikujōkōrō : six larges plaques de lumière jaune pâle, à bouts plats, qui s'abattent en étoile et se verrouillent sur son abdomen */
 const L=Math.min(W*.42,290*s),BH=L*.36,beams=[];
 for(let i=0;i<6;i++){const an=-90+i*60,far=HY*.6,T=(d,o,sc)=>`translate(${C.x}px,${C.y}px) rotate(${an}deg) translateX(${d}px) scaleY(${sc||1})`;
  const e=fx(0,0,`width:${L}px;height:${BH}px;margin:${-BH/2}px 0 0 0;transform-origin:0 50%;border-radius:4px;background:linear-gradient(90deg,#fffde0 0%,#fff7a8 55%,#ffe04a 100%);border:3px solid #ffd21a;box-sizing:border-box;box-shadow:0 0 26px 8px #ffe85a,0 0 60px 18px #ffc40088,inset 0 0 26px #fff`,"",
   [{transform:T(far,0,.5),opacity:0},{transform:T(far*.5,0,.9),opacity:1,offset:.1},{transform:T(L*.08,0,1),opacity:1,offset:.3},{transform:T(0,0,1),opacity:1,offset:.34},
    {transform:T(0,0,1.06),opacity:1,offset:.5},{transform:T(0,0,1),opacity:1,offset:.64},{transform:T(0,0,1),opacity:0}],{duration:2900,delay:i*90,easing:"cubic-bezier(.6,0,.9,.5)"});
  beams.push(e);
  setTimeout(()=>{ring(C,GOLD,90*s,420,0,3,2.4);nz(0,.1,.3);tn(900,0,.12,"square",.1,300)},i*90+2900*.3)}
 setTimeout(()=>{flash(220,"#fff4b0",.6);glow(C,260*s,GOLD,800);shk(T.z,10,400)},2900*.3+450);
 /* la cible ne bouge plus ; particules dorées qui flottent */
 T.e.animate([{filter:"brightness(1.4) sepia(.6)"},{filter:"brightness(1.8) sepia(.9) drop-shadow(0 0 14px #ffd54a)"},{filter:"brightness(1.4) sepia(.6)"}],{duration:1500,delay:900,iterations:1,fill:"both"});
 for(let i=0;i<(light?14:30);i++)fx(C.x+R(-.9,.9)*P.w,C.y+R(-.4,.6)*P.h,`width:${R(3,7)*s}px;height:${R(3,7)*s}px;border-radius:50%;background:${GOLD};box-shadow:0 0 8px ${GOLD}`,"",
  [{transform:at(0,0,.3,0),opacity:0},{opacity:1,offset:.3},{transform:at(R(-20,20),-R(40,110),1,0),opacity:0}],{duration:R(1000,1800),delay:700+R(0,1200)});
 await wait(2200);
 /* il libère son épée : lueur rose autour de lui puis trois vagues de pétales venues de tous les côtés */
 glow(A,200*s,PINK,900);ring(A,"#ffd6e8",150*s,900,0,5,3);tn(500,0,.8,"sine",.05,900);nz(0,.4,.15);
 a.animate([{filter:"none"},{filter:"brightness(1.5) drop-shadow(0 0 20px #ff9ac8)",offset:.4},{filter:"none"}],{duration:1100});
 for(let w=0;w<3;w++){
  const t0=w*700;
  for(let i=0;i<(light?50:100);i++)petal(edge(),{x:P.x+R(-.7,.7)*P.w,y:P.y+R(-.6,.6)*P.h},{dur:R(650,950),delay:t0+R(0,280),sz:R(10,20)*s,arc:R(-120,120),ease:"cubic-bezier(.5,0,.9,.6)",keep:1});
  setTimeout(()=>{flash(160,"#ffc0dc",.35);glow(P,260*s,PINK,520);ring(P,"#ffd6e8",150*s,640,0,5,3);sparks(P,10,110*s,640,["#fff","#ff9ac8"]);shk(T.z,12+w*4,400);nz(0,.2,.3);tn(120,0,.3,"sine",.25,40);
   T.e.animate([{filter:"brightness(2.4) saturate(1.4) hue-rotate(-30deg)"},{filter:"none"}],{duration:520})},t0+640)}
 await wait(3400)};

/* ---------- Hadō 31 : Shakkahō (contre sur esquive) : il passe derrière l'adversaire, sphère écarlate lancée à grande vitesse ---------- */
NV.byShak=async u=>{const a=uEl(u),T=tgOf(u,"byShak")[0];if(!a||!T)return;
 const s=SC(),A=ctr(a),P=ctr(T.e),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,
  BX=dx+ux*120*s,BY=dy+uy*120*s,DUR=2500,prevZ=a.style.zIndex,hand={x:P.x+ux*70*s,y:P.y+uy*70*s-10*s},RED="#ff2a2a";
 a.style.zIndex=10;
 const tr=(x,y)=>`translate(${x}px,${y}px)`;
 const m=a.animate([{transform:"none",opacity:1,offset:0},{transform:tr(ux*30,uy*30),opacity:0,offset:.08},{transform:tr(BX,BY),opacity:0,offset:.1},{transform:tr(BX,BY),opacity:1,offset:.16},
  {transform:tr(BX,BY),opacity:1,offset:.76},{transform:tr(BX,BY),opacity:0,offset:.84},{transform:"none",opacity:0,offset:.86},{transform:"none",opacity:1,offset:1}],{duration:DUR,easing:"ease-out"});
 dim(DUR,"radial-gradient(circle at 50% 55%,#2a000022,#0f0005c0 88%)");
 setTimeout(()=>{ghost(a,"#ffb0b0");nz(0,.15,.3)},120);
 /* sphère cramoisie au creux de la paume : elle grossit et libère des flammes */
 const sph=fx(hand.x,hand.y,`width:${70*s}px;height:${70*s}px;border-radius:50%;background:radial-gradient(#fff 0,#ffb0a0 22%,${RED} 55%,#7a0000 78%,transparent);box-shadow:0 0 30px 10px #ff2a2a,0 0 60px 16px #ff6a1a88`,"",
  [{transform:at(0,0,.1,0),opacity:0},{transform:at(0,0,.6,0),opacity:1,offset:.25},{transform:at(0,0,1.1,0),opacity:1,offset:.7},{transform:at(0,0,1.1,0),opacity:1,offset:.78},{transform:at(P.x-hand.x,P.y-hand.y,1,0),opacity:1,offset:.9},{transform:at(P.x-hand.x,P.y-hand.y,1.2,0),opacity:0}],{duration:1300,delay:500,easing:"ease-in"});
 sph.animate([{filter:"brightness(1)"},{filter:"brightness(1.4)"}],{duration:120,iterations:Infinity,direction:"alternate"});
 for(let i=0;i<14;i++){const an=R(0,6.28);fx(hand.x,hand.y,`width:${R(10,22)*s}px;height:${R(18,36)*s}px;border-radius:50% 50% 30% 30%;background:linear-gradient(#ffd070,#ff4a1a,transparent);filter:blur(1px)`,"",
  [{transform:at(Math.cos(an)*10,Math.sin(an)*10,.4,0),opacity:0},{transform:at(Math.cos(an)*30*s,Math.sin(an)*30*s-14,1,0),opacity:.9,offset:.4},{transform:at(Math.cos(an)*40*s,Math.sin(an)*40*s-50,.3,0),opacity:0}],{duration:R(500,800),delay:600+i*50})}
 tn(200,.5,1,"sawtooth",.05,700);
 /* impact : détonation écarlate, colonne de flammes, onde de choc */
 setTimeout(()=>{nz(0,.5,.55);tn(60,0,.8,"sine",.4,22);tn(1500,0,.3,"sawtooth",.15,100);flash(300,"#ff6a50",.7);
  glow(P,360*s,RED,800);ring(P,"#ffb0a0",180*s,800,0,6,4);ring(P,RED,140*s,900,140,5,5);
  fx(P.x,P.y+P.h*.4,`width:${90*s}px;height:${Math.max(280,innerHeight*.6)}px;transform-origin:50% 100%;background:linear-gradient(90deg,transparent,#a00000 15%,${RED} 35%,#ffd070 50%,${RED} 65%,#a00000 85%,transparent);filter:blur(2px);box-shadow:0 0 40px 10px #ff2a2a88`,"",
   [{transform:"translate(-50%,-100%) scaleY(0) scaleX(.4)",opacity:1},{transform:"translate(-50%,-100%) scaleY(1) scaleX(1)",opacity:1,offset:.2},{transform:"translate(-50%,-100%) scaleY(1) scaleX(1.2)",opacity:.9,offset:.55},{transform:"translate(-50%,-100%) scaleY(1) scaleX(.4)",opacity:0}],{duration:1000});
  for(let i=0;i<(lo()?16:36);i++){const an=R(0,6.28),r=R(60,260)*s;fx(P.x,P.y,`width:${R(3,8)}px;height:${R(3,8)}px;border-radius:50%;background:#ffb060;box-shadow:0 0 10px #ff3a1a`,"",[{transform:at(0,0,1,0),opacity:1},{transform:at(Math.cos(an)*r,Math.sin(an)*r-R(0,100),.3,0),opacity:0}],{duration:R(700,1400)})}
  shk(T.z,16,520);T.e.animate([{filter:"brightness(3) sepia(1) saturate(4)"},{filter:"none"}],{duration:900})},1300+500+60);
 try{await m.finished}catch(e){}
 a.style.zIndex=prevZ};

/* ---------- Hadō 33 : Sōkatsui (contre de la forme libérée) : torrent d'énergie bleue, traînée de flammes bleues, explosion bleue ---------- */
NV.byHado=async u=>{const a=uEl(u),T=tgOf(u,"byHado")[0];if(!a||!T)return;
 const s=SC(),A=ctr(a),P=ctr(T.e),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,ang=Math.atan2(dy,dx)*180/Math.PI,
  F={x:A.x+ux*55*s,y:A.y+uy*55*s-8*s},BL="#3a8bff";
 dim(2300,"radial-gradient(circle at 50% 55%,#00102a22,#02061cc4 88%)");
 a.animate([{transform:"none"},{transform:`translate(${ux*10}px,${uy*10}px) scale(1.04)`,offset:.3},{transform:`translate(${ux*10}px,${uy*10}px) scale(1.04)`,offset:.6},{transform:"none"}],{duration:1500,easing:"ease-in-out"});
 /* énergie bleue concentrée au creux de la paume */
 fx(F.x,F.y,`width:${80*s}px;height:${80*s}px;border-radius:50%;background:radial-gradient(#fff,#9fd0ff 30%,${BL} 60%,transparent 72%);box-shadow:0 0 30px ${BL}`,"",
  [{transform:at(0,0,.1,0),opacity:0},{transform:at(0,0,1,0),opacity:1,offset:.8},{transform:at(0,0,1.4,0),opacity:0}],{duration:800});
 for(let i=0;i<12;i++){const an=R(0,6.28),r=R(60,110)*s;fx(F.x,F.y,`width:6px;height:6px;border-radius:50%;background:#bfe0ff;box-shadow:0 0 8px ${BL}`,"",[{transform:at(Math.cos(an)*r,Math.sin(an)*r,1,0),opacity:0},{opacity:1,offset:.4},{transform:at(0,0,.3,0),opacity:0}],{duration:520,delay:i*45})}
 tn(220,0,.8,"sawtooth",.05,900);
 await wait(820);
 /* torrent flamboyant : il traverse l'écran en laissant une épaisse traînée de flammes bleues */
 const len=d+Math.hypot(innerWidth,innerHeight)*.2,H=64*s;
 bar(F,ang,len,H,`linear-gradient(90deg,#fff,#9fd0ff 12%,${BL} 40%,#1a3fbf 75%,transparent)`,`0 0 30px ${BL},0 0 60px #1a3fbf`,
  [{transform:`rotate(${ang}deg) scaleX(0)`,opacity:1},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:1,offset:.3},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:.8,offset:.6},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:0}],{duration:900,easing:"cubic-bezier(.4,0,.2,1)"});
 for(let i=0;i<18;i++){const q=Math.random(),pp=R(-34,34)*s;fx(F.x+dx*q-uy*pp,F.y+dy*q+ux*pp,`width:${R(14,30)*s}px;height:${R(30,60)*s}px;border-radius:50% 50% 30% 30%;background:linear-gradient(#bfe0ff,${BL},transparent);filter:blur(1.5px)`,"",
  [{transform:at(0,0,.4,ang+90),opacity:0},{transform:at(0,-8,1,ang+90),opacity:.9,offset:.3},{transform:at(0,-40,.3,ang+90),opacity:0}],{duration:R(500,900),delay:q*300})}
 tn(1800,0,.4,"sawtooth",.12,200);nz(0,.4,.25);
 await wait(330);
 /* impact : grande explosion bleue, particules dans toutes les directions */
 flash(300,"#9fd0ff",.7);nz(0,.5,.5);tn(60,0,.8,"sine",.4,22);
 glow(P,420*s,BL,900);ring(P,"#fff",180*s,800,0,6,4.4);ring(P,BL,140*s,900,140,5,5.5);
 for(let i=0;i<(lo()?16:36);i++){const an=R(0,6.28),r=R(80,300)*s;fx(P.x,P.y,`width:${R(4,10)}px;height:${R(4,10)}px;border-radius:50%;background:#bfe0ff;box-shadow:0 0 12px ${BL}`,"",[{transform:at(0,0,1,0),opacity:1},{transform:at(Math.cos(an)*r,Math.sin(an)*r,.3,0),opacity:0}],{duration:R(700,1400)})}
 shk(T.z,16,520);T.e.animate([{filter:"brightness(3) hue-rotate(180deg) saturate(2)"},{filter:"none"}],{duration:900});
 await wait(1000)};

/* ---------- Mur de pétales : s'interpose entre Byakuya et l'attaquant ---------- */
async function wall(d,att){const e=uEl(d),f=att&&uEl(att);if(!e)return;
 const s=SC(),D=ctr(e),Af=f?ctr(f):{x:D.x,y:D.y-200},M={x:D.x+(Af.x-D.x)*.38,y:D.y+(Af.y-D.y)*.38},hh=Math.min(innerHeight*.28,210*s);
 tn(500,0,.3,"sine",.06,1100);
 fx(M.x,M.y,`width:${50*s}px;height:${hh*2}px;border-radius:30px;background:linear-gradient(90deg,transparent,#ff9ac855,#ffe3ef88,#ff9ac855,transparent);filter:blur(4px)`,"",[{transform:at(0,0,.3,0),opacity:0},{transform:at(0,0,1,0),opacity:1,offset:.25},{transform:at(0,0,1,0),opacity:1,offset:.7},{transform:at(0,0,1.4,0),opacity:0}],{duration:1000});
 for(let i=0;i<(lo()?60:130);i++){const y=R(-hh,hh),x=R(-26,26)*s,p={x:M.x+x,y:M.y+y},q={x:M.x+x+R(-30,30),y:M.y+y+R(-30,30)};
  petal({x:D.x,y:D.y+R(-30,30)},p,{dur:380,delay:R(0,180),sz:R(12,22)*s,arc:R(-40,40),keep:1,ease:"ease-out"});
  petal(p,{x:M.x+R(-110,110)*s,y:M.y+R(-hh*1.1,hh*1.1)},{dur:600,delay:620+R(0,150),sz:R(12,22)*s,arc:R(-60,60)})}
 setTimeout(()=>{glow(M,200*s,PINK,500);ring(M,"#ffd6e8",120*s,520,0,4,2.4);nz(0,.1,.25)},260);
 if(f)setTimeout(()=>shk(att,10,300),300);
 await wait(1250)}

/* ---------- Tempête de pétales : il saute, puis une bourrasque de pétales vers deux ennemis ---------- */
NV.byGust=async u=>{const a=uEl(u),T=tgOf(u,"byGust");if(!a||!T.length)return;
 const s=SC(),A=ctr(a),TP=T.map(o=>ctr(o.e)),light=lo(),UP=Math.min(innerHeight*.12,80*s);
 dim(2300,"radial-gradient(circle at 50% 55%,#2a0a1822,#0f0510b8 88%)");
 a.animate([{transform:"none"},{transform:`translateY(${-UP}px) scale(1.08)`,offset:.28},{transform:`translateY(${-UP}px) scale(1.08)`,offset:.62},{transform:"none"}],{duration:1500,easing:"ease-in-out"});
 tn(300,0,.5,"sine",.05,900);
 await wait(430);
 const O={x:A.x,y:A.y-UP};
 glow(O,180*s,PINK,600);tn(500,0,.9,"sawtooth",.05,200);nz(0,.6,.14);
 T.forEach((o,i)=>{const p=TP[i];
  for(let k=0;k<(light?44:90);k++)petal({x:O.x+R(-30,30),y:O.y+R(-30,30)},{x:p.x+R(-.5,.5)*p.w,y:p.y+R(-.4,.4)*p.h},{dur:R(600,900),delay:k*7+i*90,sz:R(12,22)*s,arc:R(-110,110),ease:"cubic-bezier(.4,0,.8,.7)",keep:1});
  setTimeout(()=>{glow(p,240*s,PINK,520);ring(p,"#ffd6e8",150*s,620,0,5,3);sparks(p,8,100*s,620,["#fff","#ff9ac8"]);shk(o.z,13,420);nz(0,.2,.3);
   o.e.animate([{filter:"brightness(2.2) saturate(1.5) hue-rotate(-30deg)"},{filter:"none"}],{duration:520})},560+i*90)});
 await wait(1800)};

/* ---------- Cascade de pétales : pendant 3 à 4 secondes ---------- */
NV.byCascade=async u=>{const a=uEl(u),T=tgOf(u,"byCascade")[0];if(!a||!T)return;
 const s=SC(),A=ctr(a),P=ctr(T.e),light=lo(),TOP=-30,DUR=4300;
 dim(DUR+400,"radial-gradient(circle at 50% 55%,#2a0a1833,#0f0510c4 88%)");
 a.animate([{transform:"none",filter:"none"},{transform:"translateY(-10px) scale(1.06)",filter:"brightness(1.4) drop-shadow(0 0 18px #ff9ac8)",offset:.15},{transform:"translateY(-10px) scale(1.06)",filter:"brightness(1.5) drop-shadow(0 0 26px #ff9ac8)",offset:.85},{transform:"none",filter:"none"}],{duration:DUR,easing:"ease-in-out"});
 tn(240,0,2.5,"sine",.05,500);nz(0,2.6,.05);
 await wait(500);
 /* colonne lumineuse rose, puis un flot continu de pétales qui tombent sur l'adversaire */
 const cw=P.w*1.25,h=P.y-TOP;
 fx(P.x,TOP,`width:${cw}px;height:${h+P.h*.4}px;transform-origin:50% 0;background:linear-gradient(90deg,transparent,#ff9ac844 20%,#ffe3ef88 50%,#ff9ac844 80%,transparent);filter:blur(5px)`,"",
  [{transform:"translate(-50%,0) scaleY(0)",opacity:1},{transform:"translate(-50%,0) scaleY(1)",opacity:1,offset:.12},{transform:"translate(-50%,0) scaleY(1)",opacity:1,offset:.88},{transform:"translate(-50%,0) scaleY(1)",opacity:0}],{duration:3500,easing:"ease-out"});
 const N=light?120:320;
 for(let i=0;i<N;i++){const x=P.x+R(-.6,.6)*cw,t=R(0,3000),sw=R(-60,60);
  petal({x:x+sw,y:TOP},{x:x-sw,y:P.y+R(-.2,.4)*P.h},{dur:R(700,1100),delay:t,sz:R(11,22)*s,arc:R(-70,70),ease:"ease-in",spin:R(300,700)})}
 for(let k=0;k<6;k++)setTimeout(()=>{glow(P,230*s,PINK,520);ring(P,"#ffd6e8",130*s,600,0,4,2.8);sparks(P,6,90*s,560,["#fff","#ff9ac8"]);shk(T.z,8+k*2,320);nz(0,.12,.22);tn(110,0,.2,"sine",.2,40);
  T.e.animate([{filter:"brightness(2.2) saturate(1.5) hue-rotate(-30deg)"},{filter:"none"}],{duration:420})},400+k*560);
 await wait(3300);
 flash(240,"#ffc0dc",.5);glow(P,360*s,PINK,800);ring(P,"#fff",180*s,760,0,6,4);sparks(P,16,140*s,800,["#fff","#ff9ac8"]);shk(T.z,18,520);nz(0,.4,.4);
 await wait(700)};

/* ---------- Libération : lueur et pétales autour de lui ---------- */
async function libFx(u){const e=uEl(u);if(!e)return;
 const s=SC(),A=ctr(e);
 glow(A,260*s,PINK,1100);ring(A,"#ffd6e8",170*s,1000,0,5,3);ring(A,PINK,130*s,1100,200,4,3.6);flash(380,"#ffd6e8",.45);tn(440,0,1,"sine",.05,900);
 for(let i=0;i<(lo()?30:70);i++){const an=R(0,6.28),r=R(50,150)*s;petal({x:A.x+Math.cos(an)*r*.3,y:A.y+Math.sin(an)*r*.3},{x:A.x+Math.cos(an+1.4)*r*1.6,y:A.y+Math.sin(an+1.4)*r*1.2-70*s},{dur:R(800,1300),delay:R(0,500),sz:R(10,18)*s,arc:R(-60,60),ease:"ease-out"})}
 e.animate([{filter:"none"},{filter:"brightness(1.9) drop-shadow(0 0 22px #ff9ac8)",offset:.35},{filter:"none"}],{duration:1200});
 await wait(1300)}

/* ---------- Mécanique ---------- */
function liberate(u){if(!isBy(u)||u.by1||u.hp<=0)return;
 u.by1=1;u.fst=u.fst||{};for(const k of["atk","spa","spd"])u.fst[k]=(u.fst[k]||1)*BUFF;   /* +15 % sauf les deux défenses */
 u.artO=ART2;u.mv[0]={...LB};u.mv[1]={...LA,cd:u.mv[1]&&u.mv[1].cd!=null?u.mv[1].cd:LA.cd};
 u.ps=[...(u.ps||[]),...["pby2"].filter(x=>!(u.ps||[]).includes(x))];u.fx="🌸 Libération";u.libR=B?B.round:0;u.mv[4]={k:4,t:"s",nm:"Bankai",so:1,sup:1,self:1,fa:"bky",sm:"1×",ds:"Transformation (sans perdre son tour, 1 fois) : Senbonzakura Kageyoshi. Toutes les stats +30 % et nouvelle illustration. Disponible 2 tours après la libération."};
 lg(`🌸 ${u.n} libère son épée : Attaque, Att. spé et Vitesse +15 %, nouvelles attaques, 40 % de chances d’annuler une attaque reçue`);rb()}

/* ---------- Bankai ---------- */
const STK=["atk","spa","def","sdf","spd"];
const bkReady=u=>isBy(u)&&u.by1&&!u.bnk&&u.hp>0&&!(u.imm>0)&&B&&B.round>=(u.libR||0)+BK_WAIT;
const MOBILE=()=>{try{return/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&matchMedia("(pointer:coarse)").matches)}catch(e){return false}};
const inFs=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
async function enterFs(root,vd){const rq=root.requestFullscreen||root.webkitRequestFullscreen;
 if(rq){try{const r=rq.call(root,{navigationUI:"hide"});if(r&&r.then)await r}catch(e){}
  try{const o=screen.orientation;if(o&&o.lock)o.lock("landscape").catch(()=>{})}catch(e){}
  if(inFs())return true}
 if(vd&&vd.webkitEnterFullscreen){try{vd.webkitEnterFullscreen();return true}catch(e){}}
 return false}
function openStage(){const r=document.createElement("div");r.className="byb-root";
 r.innerHTML='<div class="byb-bg"></div><div class="byb-t">BANKAI</div><div class="byb-s">SENBONZAKURA KAGEYOSHI</div><div class="byb-f"></div>';document.body.appendChild(r);enterFs(r,null).catch(()=>{});return r}
function closeStage(r){try{if(inFs()){const x=document.exitFullscreen||document.webkitExitFullscreen;if(x)x.call(document)}}catch(e){}
 try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}
 try{r.remove()}catch(e){}}
function playVideo(root,src){return new Promise(res=>{root.innerHTML="";
 const box=document.createElement("div"),vd=document.createElement("video");let native=false,end=false,started=false,tm=0,pr=null;
 vd.src=src;vd.playsInline=true;vd.setAttribute("playsinline","");vd.setAttribute("webkit-playsinline","");vd.preload="auto";vd.controls=false;
 vd.style.cssText="width:100%;height:100%;object-fit:contain;background:#000;display:block";box.appendChild(vd);root.appendChild(box);
 const fit=()=>{if(native){box.style.cssText="position:absolute;inset:0";return}const w=innerWidth,h=innerHeight;
  box.style.cssText=h>w?`position:absolute;top:0;left:${w}px;width:${h}px;height:${w}px;transform-origin:0 0;transform:rotate(90deg)`:"position:absolute;inset:0"};
 fit();addEventListener("resize",fit);
 const finish=()=>{if(end)return;end=true;clearTimeout(tm);removeEventListener("resize",fit);try{vd.pause()}catch(e){}res()};
 vd.onended=finish;vd.onerror=finish;vd.addEventListener("webkitendfullscreen",()=>{if(native)finish()});
 const go=()=>{if(started||end)return;started=true;if(pr)pr.remove();
  const p=vd.play();if(p&&p.catch)p.catch(()=>{vd.muted=true;const r=vd.play();if(r&&r.catch)r.catch(finish)});
  enterFs(root,vd).then(ok=>{native=ok&&!inFs();fit()}).catch(()=>{});
  tm=setTimeout(finish,20000);setTimeout(()=>{root.onclick=finish},600)};
 if(MOBILE()&&!inFs()){pr=document.createElement("div");
  pr.style.cssText="position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:14px;padding:24px;text-align:center;background:radial-gradient(circle,#6a1b4d,#000);color:#fff;font:700 clamp(18px,5vw,30px) system-ui,sans-serif";
  pr.innerHTML='<div style="font-size:clamp(44px,13vw,76px)">👆</div><div>Touche l’écran pour lancer le Bankai</div>';
  pr.animate([{opacity:1},{opacity:.55},{opacity:1}],{duration:1200,iterations:Infinity});root.appendChild(pr);
  root.addEventListener("click",go,{once:true});tm=setTimeout(go,9000)}else go()})}
async function scene(root){const q=s=>root.querySelector(s),bg=q(".byb-bg"),tx=q(".byb-t"),sb=q(".byb-s"),fl=q(".byb-f");
 try{
  tn(80,0,.3,"sine",.25,40);tn(80,.4,.3,"sine",.25,40);tn(300,0,1.4,"sawtooth",.03,900);nz(.05,1,.07);
  bg.animate([{opacity:0},{opacity:1}],{duration:350,fill:"forwards"});
  for(let i=0;i<(lo()?20:60);i++){const e=document.createElement("div"),x=R(0,innerWidth);e.textContent="🌸";
   e.style.cssText=`position:absolute;left:${x}px;top:-30px;font-size:${R(14,30)}px;opacity:.9`;root.appendChild(e);
   e.animate([{transform:"translate(0,0) rotate(0)"},{transform:`translate(${R(-160,160)}px,${innerHeight+60}px) rotate(${R(200,700)}deg)`}],{duration:R(1100,1800),delay:R(0,700),easing:"ease-in"})}
  tx.animate([{opacity:0,letterSpacing:"44px",transform:"scale(1.4)"},{opacity:1,letterSpacing:"10px",transform:"scale(1)"}],{duration:700,easing:"ease-out",fill:"forwards"});
  sb.animate([{opacity:0},{opacity:1}],{duration:600,delay:350,fill:"forwards"});
  fl.animate([{opacity:0},{opacity:.9,offset:.2},{opacity:0}],{duration:500,delay:300});
  await wait(1700);
  await new Promise(r=>{bg.animate([{background:"#000"},{background:"#000"}],{duration:300,fill:"forwards"});for(const e of[...root.children])if(e!==bg)e.animate([{opacity:1},{opacity:0}],{duration:300,fill:"forwards"});setTimeout(r,320)});
  await playVideo(root,V_BK);
  await new Promise(r=>{root.animate([{opacity:1},{opacity:0}],{duration:350,fill:"forwards"});setTimeout(r,360)});
 }catch(e){console.error("[byakuya] bankai",e)}
 closeStage(root)}
function bankai(u){if(u.bnk)return;u.bnk=1;u.fst=u.fst||{};for(const k of STK)u.fst[k]=(u.fst[k]||1)*BK;
 u.artO=ART3;u.fx="🌸 Bankai";u.mv[4]={...u.mv[4],sm:"Utilisé"};
 u.ps=[...(u.ps||[])];lg(`🌸 ${u.n} : BANKAI — Senbonzakura Kageyoshi ! Toutes les stats +30 %`);rb()}
if(typeof av=="function"){const _av=av;
 av=function(u){const a=_av.apply(this,arguments);
  if(isBy(u)&&u.by1&&!u.bnk&&u.mv&&u.mv[4]){const w=(u.libR||0)+BK_WAIT-(B?B.round:0);u.mv[4].sm=w>0?`Dans ${w} tour${w>1?"s":""}`:"1×";
   if(bkReady(u)&&!a.includes(4))a.push(4)}
  return a}}
if(typeof btMove=="function"){const _bm=btMove;
 btMove=function(k){const b=B;
  if(k==4&&b&&b.cur&&isBy(b.cur)&&b.cur.mv[4]&&b.cur.mv[4].fa=="bky"){const u=b.cur;if(!b.res||b.over||b.busy||!bkReady(u))return;sfx("click");actB(u);return}
  return _bm.apply(this,arguments)}}
async function actB(u){const b=B;b.busy=1;const st=openStage();
 try{bankai(u);await (window.SGHUSH||(f=>f()))(()=>scene(st));rb()}catch(e){console.error("[byakuya] bankai",e);closeStage(st)}finally{if(B===b)b.busy=0;rb()}}
if(typeof btAI=="function"){const _ai=btAI;
 btAI=function(u){if(bkReady(u)&&u.mv[4]){bankai(u);Q({fn:()=>(window.SGHUSH||(f=>f()))(()=>scene(openStage()))})}return _ai.apply(this,arguments)}}

/* esquive : +30 % */
if(typeof dgc=="function"){const _dgc=dgc;
 dgc=function(d){let v=_dgc.apply(this,arguments);if(isBy(d)&&!d._nd)v+=DODGE;return Math.min(.85,v)}}

const _hit=hit;
hit=function(a,d,mv){
 /* forme libérée : 40 % de chances d'annuler l'attaque (mur de pétales) puis contre */
 if(B&&isBy(d)&&d.by1&&d.hp>0&&a&&a.side!==d.side&&mv&&!mv.byC&&mv.pw>0&&Math.random()<BLOCK){
  hit.ab=0;hit.crit=0;hit.dg=0;d.fx="🌸 Annulé";(B.byBlk=B.byBlk||new Set()).add(d);
  lg(`🌸 ${d.n} : un mur de pétales annule l’attaque de ${a.n} !`);
  const dd=d,aa=a;Q({fn:()=>wall(dd,aa)});
  Q({u:dd,k:3,t:aa,txt:`${dd.n} contre : ${CTR2.nm}`,mvx:{...CTR2}});
  return 0}
 const r=_hit.apply(this,arguments);
 try{if(B&&hit.dg&&isBy(d)&&d.hp>0&&a&&a.side!==d.side&&mv&&!mv.byC&&d.byCR!==B.round){
  d.byCR=B.round;lg(`💨 ${d.n} esquive et contre !`);
  Q({u:d,k:3,t:a,txt:`${d.n} contre : ${CTR1.nm}`,mvx:{...CTR1}})}}
 catch(e){console.error("[byakuya] contre",e)}
 return r};

const _da=doAct;
doAct=function(u,k,t){const b=B,mv=u&&u.mv&&u.mv[k];
 const r=_da.apply(this,arguments);
 try{
  /* les attaques annulées n'ont plus d'animation */
  if(b&&b.byBlk){for(const d of b.byBlk)d.va="";b.byBlk=null}
  /* Senbonzakura : immobilise 2 tours, puis libération */
  if(mv&&mv.byu&&isBy(u)){
   for(const x of[...(b.ht||[])]){if(!x||x===u||x.hp<=0||x.side===u.side)continue;x.imm=Math.max(x.imm||0,2);x.fx="⛓️ Immobilisé";lg(`⛓️ ${x.n} est emprisonné par les six rayons : immobilisé 2 tours`)}
   if(!u.by1&&u.hp>0){const o=u;Q({fn:()=>(window.SGHUSH||(f=>f()))(async()=>{liberate(o);await libFx(o)})})}}
 }catch(e){console.error("[byakuya] doAct",e)}
 return r};
window.BYK={wall,libFx,liberate,bankai,bkReady,scene,openStage};
})();
