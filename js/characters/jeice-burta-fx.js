/* =====================================================================
   JEICE · BURTA · fusion « Jeice et Burter » — animations (aucune règle de combat ici)
   Chargement : js/loader-manifest.js, JUSTE APRÈS js/characters/jeice-burta.js (il remplace ses NV.jb*).
   Noms repris du kit de jeice-burta.js :
     jbPunch   coup de poing de base : rouge (Jeice), bleu (Burta)
     jbPose    pose avec le nom au-dessus : rouge / bleu / rouge et bleu (fusion), selon u.n
     jbCrusher Crusher Ball de Jeice (boule rouge chargée au-dessus de lui puis lancée)
     jbRush    High speed rush de Burta (assaut éclair tout autour de l'ennemi)
     jbCombo   Assaut synchronisé de la fusion (coup rouge puis coup bleu)
     jbMeteor  Crusher Meteor de la fusion (ultime : assaut à deux, arrêt sur image, double poing, grande lame, énorme boule)
   window.JEIBUR_FX = { fuse, fuseEnd } : animation du Tag (voir la note de branchement dans la réponse).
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

/* ---------- Thèmes ---------- */
const RED ={c:"#ff3b30",l:"#ffb4a6",d:"#8a0f0a",g:"#ff6a5a",bg:"#2a0505"};
const BLUE={c:"#2f8cff",l:"#b0d8ff",d:"#0a2f7a",g:"#5aaeff",bg:"#04102a"};
const MIXG=`${RED.c},${BLUE.c}`;

/* ---------- Coup de poing classique (couleur selon le thème) ----------
   Élan en arrière, ruée sur la cible, impact : flash, éclat, onde de choc, croix de traits. Sans emoji. */
async function punchHit(a,T,th,flip){
 const A=ctr(a),p=ctr(T),dx=p.x-A.x,dy=p.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,ang=Math.atan2(dy,dx),sg=flip?-1:1;
 tn(160,0,.25,"sine",.08,0);
 a.animate([{transform:"none"},
  {transform:`translate(${-ux*16}px,${-uy*16}px) scale(.94) rotate(${-ux*5*sg}deg)`,offset:.35},
  {transform:`translate(${dx*.72}px,${dy*.72}px) scale(1.18) rotate(${ux*6*sg}deg)`,offset:.5},
  {transform:`translate(${dx*.72}px,${dy*.72}px) scale(1.18) rotate(${ux*6*sg}deg)`,offset:.62},
  {transform:"none"}],{duration:950,easing:"ease-in-out"});
 for(let i=0;i<6;i++){const o=R(-34,34),L=R(70,150);
  fx(A.x-uy*o,A.y+ux*o,`width:${L}px;height:3px;transform-origin:0 50%;background:linear-gradient(90deg,${th.l},${th.c},transparent);border-radius:3px;box-shadow:0 0 8px ${th.g}`,
   [{transform:`rotate(${ang}rad) translateX(0px) scaleX(.2)`,opacity:0},{transform:`rotate(${ang}rad) translateX(${d*.35}px) scaleX(1)`,opacity:.95,offset:.5},{transform:`rotate(${ang}rad) translateX(${d*.7}px) scaleX(.4)`,opacity:0}],420,330+i*15)}
 await wait(470);
 nz(0,.16,.4);tn(110,0,.5,"square",.2,0);
 dot(p,160,`radial-gradient(#fff,${th.l} 30%,${th.c} 58%,transparent 72%)`,pop(.2,1.5),380,0,"mix-blend-mode:screen");
 fx(p.x,p.y,`width:190px;height:190px;background:${th.c};clip-path:${SPIKE};filter:drop-shadow(0 0 12px ${th.g})`,
  [{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,1.1,15),opacity:.95,offset:.25},{transform:at(0,0,1.4,30),opacity:0}],440);
 fx(p.x,p.y,"width:120px;height:120px;background:#fff;clip-path:"+SPIKE,
  [{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,1,-10),opacity:1,offset:.25},{transform:at(0,0,1.2,-25),opacity:0}],380);
 for(const s of[-1,1])fx(p.x,p.y,`width:220px;height:6px;border-radius:6px;background:linear-gradient(90deg,transparent,#fff,${th.c},transparent);box-shadow:0 0 14px ${th.g};mix-blend-mode:screen`,
  [{transform:at(0,0,.2,s*35),opacity:0},{transform:at(0,0,1,s*35),opacity:1,offset:.3},{transform:at(0,0,1.2,s*35),opacity:0}],420);
 dot(p,110,"transparent",[{transform:at(0,0,.2),opacity:.95},{transform:at(0,0,2.4),opacity:0}],520,0,`border:5px solid ${th.l};box-shadow:0 0 18px ${th.g}`);
 debris(p,10,90,["#fff",th.l,th.c]);
 T.animate([{transform:"none"},{transform:`translate(${ux*30}px,${uy*30}px) scale(.92)`,offset:.2},{transform:`translate(${ux*8}px,${uy*8}px)`,offset:.6},{transform:"none"}],{duration:480,easing:"ease-out"});
 shake(T,8,300);
 await wait(560)}
async function punchNV(u,name,ths){const a=uEl(u),T=tgOf(u,name)[0];if(!a||!T)return;
 for(let i=0;i<ths.length;i++)await punchHit(a,T,ths[i],i%2)}
const isBur=u=>/^(Burta|Burter)$/.test(u.n),isFus=u=>u.n==="Jeice et Burter";
NV.jbPunch=u=>punchNV(u,"jbPunch",isFus(u)?[RED,BLUE]:isBur(u)?[BLUE]:[RED]);
NV.jbCombo=u=>punchNV(u,"jbCombo",[RED,BLUE]);      /* fusion : un coup rouge puis un coup bleu */

/* ---------- Pose avec le nom au-dessus (comme Guldo / Recoome) ---------- */
async function poseFx(u,cols,label,stroke,g1,g2,fs){const a=uEl(u);if(!a)return;const A=ctr(a);
 const c0=cols[0],c1=cols[1]||cols[0];
 screen_(cols[1]?"#10061a66":"#0a0a1466",fade,1800);
 fx(A.x,A.y,`width:580px;height:580px;border-radius:50%;background:repeating-conic-gradient(from 0deg,${c0} 0 6deg,transparent 6deg 12deg,${c1} 12deg 18deg,transparent 18deg 24deg);-webkit-mask:radial-gradient(circle,#000 18%,transparent 68%);mask:radial-gradient(circle,#000 18%,transparent 68%);mix-blend-mode:screen`,
  [{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,1,90),opacity:.95,offset:.25},{transform:at(0,0,1.15,200),opacity:.9,offset:.8},{transform:at(0,0,1.3,260),opacity:0}],1800);
 dot(A,270,`radial-gradient(#fff,${g1} 38%,${g2} 60%,transparent 72%)`,pop(.3,1.4),1500,0,"mix-blend-mode:screen");
 a.animate([{transform:"none"},{transform:"scale(1.34) rotate(-5deg)"  ,offset:.18},{transform:"scale(1.26) rotate(4deg)",offset:.4},{transform:"scale(1.32) rotate(-3deg)",offset:.65},{transform:"scale(1.32)",offset:.85},{transform:"none"}],{duration:1700});
 for(let i=0;i<3;i++)dot({x:A.x,y:A.y+30},180,"transparent",[{transform:at(0,0,.4),opacity:.9},{transform:at(0,-70,1.5),opacity:0}],1000,i*260,`border:4px solid ${g1};box-shadow:0 0 16px ${g2};mix-blend-mode:screen`);
 tn(150,0,.7,"sawtooth",.1,0);tn(330,0,.5,"triangle",.12,350);tn(660,0,.4,"triangle",.1,700);
 for(let i=0;i<18;i++){const ang=R(0,6.28),d=R(70,210),s=R(16,34),col=cols[1]?(i%2?RED.l:BLUE.l):(i%3?"#fff":g1);
  fx(A.x,A.y,`width:${s}px;height:${s}px;background:${col};clip-path:${STAR};filter:drop-shadow(0 0 6px ${g2})`,
   [{transform:at(0,0,.1,0),opacity:0},{transform:at(Math.cos(ang)*d*.6,Math.sin(ang)*d*.6,1.2,60),opacity:1,offset:.35},{transform:at(Math.cos(ang)*d,Math.sin(ang)*d,.2,160),opacity:0}],R(900,1500),R(0,500))}
 fx(A.x,A.y-95,`font:900 ${fs||40}px/1 system-ui,sans-serif;color:#fff;-webkit-text-stroke:2px ${stroke};text-shadow:0 0 14px ${g1},0 0 30px ${g2};white-space:nowrap;letter-spacing:2px`,
  [{transform:at(0,10,.3),opacity:0},{transform:at(0,0,1.25),opacity:1,offset:.25},{transform:at(0,-6,1),opacity:1,offset:.8},{transform:at(0,-20,1),opacity:0}],1500,200,label);
 await wait(1750)}
NV.jbPose=u=>isFus(u)?poseFx(u,[RED.c,BLUE.c],"JEICE ET BURTER !","#3a1060",RED.l,BLUE.c,34)   /* fusion : rayons rouges et bleus mêlés */
 :isBur(u)?poseFx(u,[BLUE.c],String(u.n).toUpperCase()+" !",BLUE.d,BLUE.l,BLUE.c)
 :poseFx(u,[RED.c],"JEICE !",RED.d,RED.l,RED.c);

/* ---------- Ultime à boule : charge au-dessus de lui puis lancer ----------
   Jeice : « Crusher Ball » rouge de taille moyenne. Fusion : grosse boule rouge et bleue, deux sphères
   (une rouge, une bleue) spiralent vers elle pendant la charge. */
async function ballUlt(u,name,cf){const a=uEl(u),Ts=tgOf(u,name);if(!a||!Ts.length)return;
 const A=ctr(a),rc=a.getBoundingClientRect(),S=cf.size,oy=-(rc.height/2+S*.42+8);
 const CH=cf.ch||1100,HOLD=450,TH=650,DUR=CH+HOLD+TH,t1=CH/DUR,t2=(CH+HOLD)/DUR,Oc={x:A.x,y:A.y+oy};
 screen_(cf.dark,[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.86},{opacity:0}],DUR+450);
 tn(120,0,1.1,"sawtooth",.08,0);tn(240,0,.9,"sawtooth",.1,500);tn(480,0,.5,"triangle",.1,CH-300);
 a.animate([{transform:"none"},{transform:"translateY(-6px) scale(1.07)",offset:t1*.6},{transform:"translateY(-8px) scale(1.1)",offset:t2},
  {transform:"translateY(-14px) scale(1.14)",offset:t2+.04},{transform:"translateY(8px) scale(1.02)",offset:t2+.16},{transform:"none"}],{duration:DUR});
 /* particules qui convergent vers la boule */
 for(let i=0;i<24;i++){const ang=R(0,6.28),d=R(S*.8,S*1.6),s=R(6,14),col=cf.cols[i%cf.cols.length];
  dot(Oc,s,i%3?col:"#fff",[{transform:at(Math.cos(ang)*d,Math.sin(ang)*d,1),opacity:0},{transform:at(Math.cos(ang)*d*.6,Math.sin(ang)*d*.6,1),opacity:1,offset:.4},{transform:at(0,0,.3),opacity:0}],R(600,950),R(0,CH-400),`box-shadow:0 0 10px ${col}`)}
 /* sphères jumelles qui spiralent (fusion) */
 (cf.orbit||[]).forEach((th,j)=>{const fr=[],N=14,ph=j*Math.PI;
  for(let k=0;k<=N;k++){const f=k/N,ang=ph+f*7,rad=S*1.1*(1-f*.92);fr.push({transform:at(Math.cos(ang)*rad,Math.sin(ang)*rad*.55,.5+f*.5,0),opacity:k==0?0:1,offset:f*t1})}
  fr.push({transform:at(0,0,.2),opacity:0,offset:Math.min(1,t1+.03)});
  dot(Oc,S*.34,`radial-gradient(#fff,${th.c} 55%,transparent 75%)`,fr,DUR,0,`box-shadow:0 0 20px ${th.g};mix-blend-mode:screen`)});
 const swirl=`repeating-conic-gradient(${cf.stripe} 0 14deg,transparent 14deg 34deg)`;
 Ts.forEach((T,i)=>{const p=ctr(T),dx=p.x-Oc.x,dy=p.y-Oc.y;
  fx(Oc.x,Oc.y,`width:${S}px;height:${S}px;border-radius:50%;background:${swirl},${cf.ball};box-shadow:0 0 ${S*.35}px ${cf.glow},inset 0 0 ${S*.2}px #fff8;mix-blend-mode:screen`,
   [{transform:at(0,12,.08,0),opacity:0},{transform:at(0,0,1,180),opacity:1,offset:t1},{transform:at(0,-5,1.06,320),opacity:1,offset:t2},
    {transform:at(dx,dy,1.15,760),opacity:1,offset:.985},{transform:at(dx,dy,1.7,820),opacity:0}],DUR);
  /* traînée pendant le lancer */
  for(let k=0;k<9;k++){const f=k/9;setTimeout(()=>dot({x:Oc.x+dx*f,y:Oc.y+dy*f},S*.7,`radial-gradient(${cf.cols[k%cf.cols.length]},transparent 70%)`,
   [{transform:at(0,0,.9),opacity:.7},{transform:at(0,0,.3),opacity:0}],380,0,"mix-blend-mode:screen"),DUR*t2+f*TH)}
  /* impact */
  setTimeout(()=>{nz(0,.35,.45);tn(70,0,.9,"sine",.3,0);
   dot(p,S*2.2,`radial-gradient(#fff,${cf.cols[0]} 36%,${cf.cols[cf.cols.length-1]} 58%,transparent 72%)`,pop(.2,2.1),950,0,"mix-blend-mode:screen");
   cf.cols.forEach((col,k)=>dot(p,140,"transparent",[{transform:at(0,0,.2),opacity:.95},{transform:at(0,0,3+k*.8),opacity:0}],820,k*110,`border:6px solid ${col};box-shadow:0 0 22px ${col}`));
   screen_(cf.flash,[{opacity:0},{opacity:1,offset:.18},{opacity:0}],650);
   debris(p,16,140,["#fff",...cf.cols]);
   const d=Math.hypot(dx,dy)||1;
   T.animate([{transform:"none"},{transform:`translate(${dx/d*40}px,${dy/d*40}px) scale(.9)`,offset:.15},{transform:`translate(${dx/d*14}px,${dy/d*14}px)`,offset:.7},{transform:"none"}],{duration:900,easing:"ease-out"});
   shake(T,13,700)},DUR*.985)});
 await wait(DUR+800)}
NV.jbCrusher=u=>ballUlt(u,"jbCrusher",{size:130,ch:1100,cols:[RED.l,RED.c,RED.g],ball:`radial-gradient(circle at 35% 30%,#ffd9cf,${RED.c} 45%,${RED.d} 82%)`,
 stripe:"#ffffff30",glow:RED.g,dark:RED.bg+"aa",flash:RED.c+"44"});
/* ---------- Ultime de Burta : assaut éclair, il tourne autour de l'ennemi et frappe de tous les côtés ---------- */
NV.jbRush=async u=>{const a=uEl(u),T=tgOf(u,"jbRush")[0];if(!a||!T)return;
 const A=ctr(a),p=ctr(T),rc=a.getBoundingClientRect(),dx=p.x-A.x,dy=p.y-A.y,N=10,DUR=2100,RAD=Math.max(95,Math.max(rc.width,rc.height)*.75);
 screen_(BLUE.bg+"bb",[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.88},{opacity:0}],DUR+400);
 tn(300,0,.6,"sawtooth",.08,0);
 /* positions autour de la cible, dans le désordre */
 const base=R(0,6.28),order=[...Array(N).keys()].sort(()=>Math.random()-.5);
 const pts=order.map(k=>{const ang=base+k*(6.28/N);return{ang,x:dx+Math.cos(ang)*RAD,y:dy+Math.sin(ang)*RAD*.8}});
 const fr=[{transform:"none",offset:0}],t0=.1,span=.76;
 pts.forEach((q,i)=>fr.push({transform:`translate(${q.x}px,${q.y}px) scale(1.06) rotate(${(q.x<dx?1:-1)*8}deg)`,offset:t0+(i+1)*span/N}));
 fr.push({transform:`translate(${dx*.82}px,${dy*.82}px) scale(1.25)`,offset:.93});
 fr.push({transform:"none",offset:1});
 a.animate(fr,{duration:DUR,easing:"linear"});
 /* départ : onde bleue et traînée vers la cible */
 dot(A,200,`radial-gradient(${BLUE.l},${BLUE.c} 45%,transparent 72%)`,pop(.3,1.4),600,0,"mix-blend-mode:screen");
 /* à chaque arrivée : image rémanente, trait de coup sur la cible, petit tremblement */
 const ghost=(x,y,al)=>fx(x,y,`width:${rc.width}px;height:${rc.height}px;border-radius:12px;background:linear-gradient(180deg,${BLUE.l}aa,${BLUE.c}88);box-shadow:0 0 22px ${BLUE.g};mix-blend-mode:screen;filter:blur(1px)`,
  [{transform:at(0,0,1.05,al),opacity:.85},{transform:at(0,0,.9,al),opacity:0}],420);
 pts.forEach((q,i)=>{const when=DUR*(t0+(i+1)*span/N);
  setTimeout(()=>{ghost(A.x+q.x,A.y+q.y,(q.x<dx?-1:1)*6);
   const sa=Math.atan2(p.y-(A.y+q.y),p.x-(A.x+q.x))*180/Math.PI+R(-12,12);
   fx(p.x,p.y,`width:230px;height:6px;border-radius:6px;background:linear-gradient(90deg,transparent,#fff,${BLUE.c},transparent);box-shadow:0 0 14px ${BLUE.g};mix-blend-mode:screen`,
    [{transform:at(0,0,.2,sa),opacity:0},{transform:at(0,0,1,sa),opacity:1,offset:.3},{transform:at(0,0,1.15,sa),opacity:0}],300);
   dot(p,70,`radial-gradient(#fff,${BLUE.c} 50%,transparent 72%)`,pop(.3,1.1),260,0,"mix-blend-mode:screen");
   nz(0,.07,.25);tn(380+i*30,0,.1,"square",.07,0);shake(T,4+i*.4,150)},when)});
 /* coup final */
 setTimeout(()=>{nz(0,.4,.45);tn(80,0,.8,"sine",.3,0);
  dot(p,260,`radial-gradient(#fff,${BLUE.l} 30%,${BLUE.c} 58%,transparent 72%)`,pop(.2,2),800,0,"mix-blend-mode:screen");
  fx(p.x,p.y,`width:260px;height:260px;background:${BLUE.c};clip-path:${SPIKE};filter:drop-shadow(0 0 16px ${BLUE.g})`,
   [{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,1.1,20),opacity:1,offset:.25},{transform:at(0,0,1.5,40),opacity:0}],600);
  dot(p,140,"transparent",[{transform:at(0,0,.2),opacity:.95},{transform:at(0,0,3.2),opacity:0}],760,0,`border:6px solid ${BLUE.l};box-shadow:0 0 22px ${BLUE.g}`);
  screen_(BLUE.c+"44",[{opacity:0},{opacity:1,offset:.2},{opacity:0}],600);
  debris(p,16,140,["#fff",BLUE.l,BLUE.c]);
  T.animate([{transform:"none"},{transform:`translate(${(dx/Math.hypot(dx,dy||1))*44}px,${(dy/Math.hypot(dx,dy||1))*44}px) scale(.88)`,offset:.15},{transform:"none"}],{duration:800,easing:"ease-out"});
  shake(T,14,650)},DUR*.93);
 await wait(DUR+500)};

/* ---------- Ultime de la fusion : Crusher Meteor (2 ennemis) ----------
   1) assaut à deux : ruée puis rafale de coups rouges et bleus
   2) arrêt sur image en noir et blanc, deux poings se rejoignent au centre
   3) grande lame bleue qui balaie l'écran, les ennemis sont projetés en l'air
   4) énorme boule violette (rouge + bleu) chargée au-dessus de lui, puis lancée : explosion sur les deux ennemis */
NV.jbMeteor=async u=>{const a=uEl(u),Ts=tgOf(u,"jbMeteor");if(!a||!Ts.length)return;
 const A=ctr(a),rc=a.getBoundingClientRect(),P=Ts.map(ctr),M={x:P.reduce((q,z)=>q+z.x,0)/P.length,y:P.reduce((q,z)=>q+z.y,0)/P.length};
 const cx=innerWidth/2,cy=innerHeight/2,after=(ms,fn)=>setTimeout(fn,ms),dxm=M.x-A.x,dym=M.y-A.y;
 const T1=1750,T2=T1+500,T3=T2+550,T4=T3+500,S=280,CH=950,HOLD=350,TH=600,BD=CH+HOLD+TH,TIMP=T4+BD*.985,END=TIMP+900;
 screen_("#0a0518cc",[{opacity:0},{opacity:1,offset:.04},{opacity:1,offset:.95},{opacity:0}],END+300);
 tn(200,0,.5,"sawtooth",.08,0);
 /* 1) assaut à deux */
 const fr=[{transform:"none",offset:0},{transform:`translate(${dxm*.78}px,${dym*.78}px) scale(1.2)`,offset:.1}];
 for(let i=0;i<10;i++)fr.push({transform:`translate(${dxm*.78+R(-18,18)}px,${dym*.78+R(-14,14)}px) scale(${1.2+R(-.06,.06)}) rotate(${R(-6,6)}deg)`,offset:.1+(i+1)*.08});
 fr.push({transform:"none",offset:1});
 a.animate(fr,{duration:T1,easing:"linear"});
 dot(A,220,`radial-gradient(#fff,${RED.c} 40%,${BLUE.c} 60%,transparent 72%)`,pop(.3,1.4),600,0,"mix-blend-mode:screen");
 const slash=(p,th,ang,len)=>fx(p.x,p.y,`width:${len||240}px;height:7px;border-radius:7px;background:linear-gradient(90deg,transparent,#fff,${th.c},transparent);box-shadow:0 0 16px ${th.g};mix-blend-mode:screen`,
  [{transform:at(0,0,.2,ang),opacity:0},{transform:at(0,0,1,ang),opacity:1,offset:.3},{transform:at(0,0,1.15,ang),opacity:0}],300);
 for(let i=0;i<14;i++)after(220+i*100,()=>{const th=i%2?BLUE:RED,q=P[i%P.length];
  slash(q,th,R(-70,70)+(i%2?30:-30));dot(q,80,`radial-gradient(#fff,${th.c} 50%,transparent 72%)`,pop(.3,1.1),260,0,"mix-blend-mode:screen");
  nz(0,.07,.25);tn(300+i*25,0,.08,"square",.07,0);shake(Ts[i%Ts.length],5,130)});
 /* 2) arrêt sur image noir et blanc + double poing */
 const fist=(x,y,th,dir,dl)=>fx(x,y,"width:150px;height:130px",
  [{transform:`translate(-50%,-50%) translateX(${-dir*430}px) scale(.8)`,opacity:0},{transform:`translate(-50%,-50%) translateX(${-dir*30}px) scale(1.15)`,opacity:1,offset:.45},
   {transform:`translate(-50%,-50%) translateX(${-dir*30}px) scale(1.28)`,opacity:1,offset:.8},{transform:`translate(-50%,-50%) translateX(${-dir*30}px) scale(1.3)`,opacity:0}],520,dl,
  `<div style="position:absolute;inset:0;border-radius:38px;background:linear-gradient(135deg,#fff,${th.l} 35%,${th.c});box-shadow:0 0 30px ${th.g}"></div>`
  +[0,1,2,3].map(k=>`<div style="position:absolute;top:${6+k*30}px;${dir>0?"right":"left"}:-14px;width:44px;height:30px;border-radius:50%;background:${th.c};box-shadow:inset 0 0 8px #fff8"></div>`).join(""));
 after(T1,()=>{nz(0,.25,.4);tn(90,0,.6,"square",.25,0);
  fx(0,0,"width:100vw;height:100vh;background:#fff2;backdrop-filter:grayscale(1) contrast(2.4) invert(1);-webkit-backdrop-filter:grayscale(1) contrast(2.4) invert(1)",
   [{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.85},{opacity:0}],520);
  fist(cx-130,cy,RED,1,0);fist(cx+130,cy,BLUE,-1,0);
  after(230,()=>{dot({x:cx,y:cy},240,"radial-gradient(#fff,#d8b0ff 40%,transparent 70%)",pop(.2,1.6),380,0,"mix-blend-mode:screen");nz(0,.2,.4)})});
 /* 3) grande lame bleue, ennemis projetés */
 after(T2,()=>{nz(0,.3,.45);tn(700,0,.4,"triangle",.1,0);
  fx(cx,cy,`width:560px;height:560px;border-radius:50%;border-top:18px solid #fff;border-left:6px solid ${BLUE.l};filter:drop-shadow(0 0 16px ${BLUE.g});mix-blend-mode:screen`,
   [{transform:at(0,0,.3,-80),opacity:0},{transform:at(0,0,1.3,-20),opacity:1,offset:.35},{transform:at(0,0,2.4,50),opacity:0}],550);
  fx(M.x,M.y,`width:300px;height:300px;background:${BLUE.l};clip-path:${STAR};filter:drop-shadow(0 0 14px ${BLUE.g})`,
   [{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,1,25),opacity:1,offset:.3},{transform:at(0,0,1.5,60),opacity:0}],520);
  Ts.forEach(T=>T.animate([{transform:"none"},{transform:"translate(0,-70px) rotate(14deg) scale(.9)",offset:.3},{transform:"translate(0,-70px) rotate(14deg) scale(.9)",offset:.8},{transform:"none"}],{duration:1500,easing:"ease-out"}))});
 /* 4) énorme boule violette chargée au-dessus de lui puis lancée */
 const Oc={x:A.x,y:A.y-(rc.height/2+S*.42+8)},t1=CH/BD,t2=(CH+HOLD)/BD,dx=M.x-Oc.x,dy=M.y-Oc.y;
 after(T4,()=>{tn(120,0,1.2,"sawtooth",.08,0);tn(240,0,.9,"sawtooth",.1,500);
  a.animate([{transform:"none"},{transform:"translateY(-8px) scale(1.1)",offset:t1*.7},{transform:"translateY(-10px) scale(1.14)",offset:t2},{transform:"translateY(-16px) scale(1.18)",offset:t2+.04},{transform:"translateY(8px) scale(1.02)",offset:t2+.16},{transform:"none"}],{duration:BD});
  for(let i=0;i<30;i++){const ang=R(0,6.28),d=R(S*.7,S*1.5),s=R(6,15),col=i%2?RED.c:BLUE.c;
   dot(Oc,s,i%3?col:"#fff",[{transform:at(Math.cos(ang)*d,Math.sin(ang)*d,1),opacity:0},{transform:at(Math.cos(ang)*d*.6,Math.sin(ang)*d*.6,1),opacity:1,offset:.4},{transform:at(0,0,.3),opacity:0}],R(600,950),R(0,CH-400),`box-shadow:0 0 10px ${col}`)}
  [RED,BLUE].forEach((th,j)=>{const f=[],N=14,ph=j*Math.PI;
   for(let k=0;k<=N;k++){const q=k/N,ang=ph+q*7,rad=S*1.1*(1-q*.92);f.push({transform:at(Math.cos(ang)*rad,Math.sin(ang)*rad*.55,.5+q*.5,0),opacity:k==0?0:1,offset:q*t1})}
   f.push({transform:at(0,0,.2),opacity:0,offset:Math.min(1,t1+.03)});
   dot(Oc,S*.3,`radial-gradient(#fff,${th.c} 55%,transparent 75%)`,f,BD,0,`box-shadow:0 0 20px ${th.g};mix-blend-mode:screen`)});
  fx(Oc.x,Oc.y,`width:${S}px;height:${S}px;border-radius:50%;background:repeating-conic-gradient(#ffffff38 0 14deg,transparent 14deg 34deg),radial-gradient(circle at 35% 30%,#fff,${RED.c} 30%,${BLUE.c} 62%,#1a0a50 90%);box-shadow:0 0 ${S*.35}px #a060ff,inset 0 0 ${S*.2}px #fff8;mix-blend-mode:screen`,
   [{transform:at(0,12,.08,0),opacity:0},{transform:at(0,0,1,180),opacity:1,offset:t1},{transform:at(0,-5,1.06,320),opacity:1,offset:t2},
    {transform:at(dx,dy,1.2,760),opacity:1,offset:.985},{transform:at(dx,dy,1.9,820),opacity:0}],BD);
  for(let k=0;k<10;k++){const q=k/10;after(BD*t2+q*TH,()=>dot({x:Oc.x+dx*q,y:Oc.y+dy*q},S*.7,`radial-gradient(${k%2?RED.l:BLUE.l},transparent 70%)`,[{transform:at(0,0,.9),opacity:.7},{transform:at(0,0,.3),opacity:0}],380,0,"mix-blend-mode:screen"))}});
 /* impact : explosion sur les deux ennemis, projection */
 after(TIMP,()=>{nz(0,.5,.5);tn(60,0,1,"sine",.35,0);
  dot(M,S*2.6,`radial-gradient(#fff,${RED.l} 28%,#a060ff 52%,${BLUE.c} 64%,transparent 74%)`,pop(.2,2.2),1100,0,"mix-blend-mode:screen");
  [RED.c,"#a060ff",BLUE.c,"#fff"].forEach((col,k)=>dot(M,150,"transparent",[{transform:at(0,0,.2),opacity:.95},{transform:at(0,0,3.6+k*.9),opacity:0}],900,k*110,`border:7px solid ${col};box-shadow:0 0 24px ${col}`));
  screen_("#a060ff55",[{opacity:0},{opacity:1,offset:.15},{opacity:0}],800);
  P.forEach(q=>debris(q,14,150,["#fff",RED.c,BLUE.c,"#a060ff"]));
  Ts.forEach((T,i)=>{const q=P[i],ux=q.x-A.x,uy=q.y-A.y,d=Math.hypot(ux,uy)||1;
   T.animate([{transform:"none"},{transform:`translate(${ux/d*60}px,${uy/d*60-20}px) rotate(${i%2?-12:12}deg) scale(.86)`,offset:.2},{transform:`translate(${ux/d*18}px,${uy/d*18}px)`,offset:.7},{transform:"none"}],{duration:1000,easing:"ease-out"});
   shake(T,14,800)})});
 await wait(END)};

/* ---------- Fusion (Tag) : appelée par le kit, avant puis après le remplacement des cartes ---------- */
async function fuse(j,b){const a=uEl(j),c=uEl(b);if(!a||!c)return;
 const A=ctr(a),C=ctr(c),M={x:(A.x+C.x)/2,y:(A.y+C.y)/2};
 screen_("#000a",fade,2200);
 a.animate([{transform:"none"},{transform:`translate(${M.x-A.x}px,${M.y-A.y}px) scale(1.12)`,offset:.65},{transform:`translate(${M.x-A.x}px,${M.y-A.y}px) scale(.3)`,opacity:0}],{duration:1500,fill:"both",easing:"ease-in-out"});
 c.animate([{transform:"none"},{transform:`translate(${M.x-C.x}px,${M.y-C.y}px) scale(1.12)`,offset:.65},{transform:`translate(${M.x-C.x}px,${M.y-C.y}px) scale(.3)`,opacity:0}],{duration:1500,fill:"both",easing:"ease-in-out"});
 dot(A,200,`radial-gradient(#fff,${RED.c} 40%,transparent 70%)`,[{transform:at(0,0,.3),opacity:0},{transform:at(M.x-A.x,M.y-A.y,1.1),opacity:.95,offset:.7},{transform:at(M.x-A.x,M.y-A.y,.4),opacity:0}],1500,0,"mix-blend-mode:screen");
 dot(C,200,`radial-gradient(#fff,${BLUE.c} 40%,transparent 70%)`,[{transform:at(0,0,.3),opacity:0},{transform:at(M.x-C.x,M.y-C.y,1.1),opacity:.95,offset:.7},{transform:at(M.x-C.x,M.y-C.y,.4),opacity:0}],1500,0,"mix-blend-mode:screen");
 tn(220,0,.9,"sawtooth",.1,100);tn(440,0,.7,"sawtooth",.1,700);
 await wait(1400);
 screen_("#fff",[{opacity:0},{opacity:1,offset:.25},{opacity:1,offset:.5},{opacity:0}],650);nz(0,.4,.4);
 await wait(450)}
async function fuseEnd(F){const e=uEl(F);if(!e)return;const p=ctr(e);
 dot(p,300,`radial-gradient(#fff,${RED.l} 28%,${BLUE.c} 52%,transparent 72%)`,pop(.2,1.6),1100,0,"mix-blend-mode:screen");
 fx(p.x,p.y,`width:540px;height:540px;border-radius:50%;background:repeating-conic-gradient(from 0deg,${RED.c} 0 6deg,transparent 6deg 12deg,${BLUE.c} 12deg 18deg,transparent 18deg 24deg);-webkit-mask:radial-gradient(circle,#000 18%,transparent 68%);mask:radial-gradient(circle,#000 18%,transparent 68%);mix-blend-mode:screen`,
  [{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,1,60),opacity:.9,offset:.3},{transform:at(0,0,1.2,140),opacity:0}],1300);
 e.animate([{transform:"scale(.4)",opacity:0},{transform:"scale(1.25)",opacity:1,offset:.45},{transform:"none"}],{duration:900,easing:"ease-out"});
 for(let i=0;i<14;i++){const ang=R(0,6.28),d=R(80,200),s=R(16,32);
  fx(p.x,p.y,`width:${s}px;height:${s}px;background:${i%2?RED.l:BLUE.l};clip-path:${STAR};filter:drop-shadow(0 0 6px ${i%2?RED.c:BLUE.c})`,
   [{transform:at(0,0,.1,0),opacity:0},{transform:at(Math.cos(ang)*d*.6,Math.sin(ang)*d*.6,1.2,60),opacity:1,offset:.35},{transform:at(Math.cos(ang)*d,Math.sin(ang)*d,.2,160),opacity:0}],R(900,1400),R(0,400))}
 fx(p.x,p.y-110,`font:900 28px/1 system-ui,sans-serif;color:#fff;-webkit-text-stroke:2px #3a1060;text-shadow:0 0 14px ${RED.c},0 0 26px ${BLUE.c};white-space:nowrap;letter-spacing:2px`,
  [{transform:at(0,10,.3),opacity:0},{transform:at(0,0,1.2),opacity:1,offset:.25},{transform:at(0,-6,1),opacity:1,offset:.8},{transform:at(0,-18,1),opacity:0}],1500,150,"JEICE ET BURTER !");
 tn(660,0,.6,"triangle",.12,60);tn(990,0,.5,"triangle",.1,400);shake(e,10,500);
 await wait(1400)}
window.JEIBUR_FX={fuse,fuseEnd};
})();
