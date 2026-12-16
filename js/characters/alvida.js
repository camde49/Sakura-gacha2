/* =====================================================================
   ALVIDA (carte N du booster Permanent) — kit complet : attaques, passif, animations
   Chargé APRÈS booster-permanent.js (voir la liste FILES de js/accounts/accounts.js : à placer après "js/characters/usopp.js").
   Ce fichier ajoute le kit sans toucher à game.js : « enveloppes » autour de mkU, hit et doAct.
   L'illustration de la carte n'est jamais redessinée : c'est l'élément de combat lui-même qui bouge ;
   la masse, les traînées, les ondes de choc, les fissures et la poussière sont dessinées en CSS/SVG par-dessus.

   Pour équilibrer : modifie les valeurs de l'objet CFG juste en dessous, ou les pourcentages dans KITS["Alvida"].
   Convention : 100 % de l'attaque = pw 60 (P(100)), comme les autres boosters.
   ===================================================================== */
(function(){
"use strict";
if(typeof KITS=="undefined"||typeof POOL=="undefined"||typeof NV=="undefined"||typeof mkU!="function")return;
const NAME="Alvida";
if(!POOL.some(c=>c.n==NAME))return;

/* ---------- Réglages ---------- */
const CFG={
 stats:{mh:100,atk:72,spa:35,def:50,sdf:55,spd:55},  /* PV, attaque, att. spé, défense, déf. spé, vitesse */
 need:110,                                            /* coût de l'ultime (avant multiplicateur du jeu) */
 advCd:3,                                             /* recharge de l'attaque avancée */
 slip:.7,                                             /* passif : 70 % de chances de nullifier une attaque physique */
 spdMul:1.2,                                          /* attaque avancée : vitesse ×1,2 (+20 %) … */
 spdTurns:3                                           /* … pendant 3 tours (se réactualise à chaque utilisation) */
};

const P=p=>Math.round(p*.6);
const lg=s=>{if(B)B.log.push(s)};
const Q=e=>{(B.fr=B.fr||[]).push(e)};
const who=x=>x.e+" "+x.n;
const alv=u=>u&&u.n==NAME;

/* ---------- Passif ---------- */
PS.alv=["Sube Sube no Mi","Son corps est extrêmement glissant : 70 % de chances de nullifier une attaque physique. Chaque esquive lui donne aussi +10 % d’attaque pendant 2 tours (cumulable 2 fois)."];

/* ---------- Kit ---------- */
KITS[NAME]={...CFG.stats,ps:["alv"],mv:[
 {k:0,t:"p",nm:"Iron Mace",pw:P(80),aoe:3,vfx:"alMace",pre:1,ds:"Inflige 80 % de l’attaque à 3 ennemis"},
 {k:1,t:"p",nm:"Sube Sube Slide",pw:P(140),aoe:6,cd:CFG.advCd,alSpd:1,vfx:"alSlide",pre:1,ds:"Glisse sur le terrain : inflige 140 % de l’attaque à tous les ennemis et augmente sa vitesse de 20 % (3 tours)"},
 {k:2,t:"p",nm:"Iron Mace: Absolute Crush",pw:P(240),vfx:"alCrush",pre:1,ds:"Inflige 240 % de l’attaque à 1 ennemi"}]};
POOL.forEach(c=>{if(c.n==NAME)c.kit=1});

/* ---------- Création de l'unité ---------- */
const _mkU=mkU;
mkU=function(c,side,sh){
 if(c&&c.n==NAME)c.kit=1;
 const u=_mkU.apply(this,arguments);
 if(c&&c.n==NAME){u.need=Math.round(CFG.need*NDM);u.ndr=u.need/u.mh;u.fbf=u.fbf||[]}
 return u};

/* ---------- Passif : l'attaque physique glisse sur son corps ---------- */
const _hit=hit;
hit=function(a,d,mv){
 if(alv(d)&&d.hp>0&&a&&a.side!==d.side&&mv&&mv.t=="p"&&mv.pw&&Math.random()<CFG.slip){
  d.fx="✨ Glisse";hit.dg=0;hit.crit=0;hit.ab=0;d.fbf=d.fbf||[];if(d.fbf.filter(f=>f.alSlip).length<2)d.fbf.push({k:"atk",m:1.1,t:2,alSlip:1});
  lg(`✨ ${who(d)} : l’attaque de ${a.n} glisse sur son corps, dégâts nullifiés`);
  Q({fn:()=>alSlip(d)});
  return 0}
 return _hit.apply(this,arguments)};

/* ---------- Attaque avancée : +20 % de vitesse après la glissade ---------- */
const _doAct=doAct;
doAct=function(u,k,t){
 const mv=u&&u.mv&&u.mv[k],r=_doAct.apply(this,arguments);
 try{if(mv&&mv.alSpd&&alv(u)&&u.hp>0){
  u.fbf=(u.fbf||[]).filter(f=>!f.al);u.fbf.push({k:"spd",m:CFG.spdMul,t:CFG.spdTurns,al:1});
  u.fx="💨 Vitesse +"+Math.round((CFG.spdMul-1)*100)+" %";
  lg(`💨 ${who(u)} gagne +${Math.round((CFG.spdMul-1)*100)} % de vitesse (${CFG.spdTurns} tours)`)}}
 catch(e){console.error("[alvida]",e)}
 return r};

/* =====================================================================
   ANIMATIONS (CSS / SVG, sans emoji) : la carte bouge, tout le reste est dessiné par-dessus
   ===================================================================== */
const R=(x,y)=>x+Math.random()*(y-x),PI=Math.PI;
const SCL=()=>Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620));
const done=(e,p)=>{p.then(()=>e.remove());return p};
const PINK="#ff9ccf",PALE="#ffd6ec",IRON="#9aa3ad";
const hitFlash=(te,col)=>{if(te&&te.animate)te.animate([{filter:"none"},{filter:`brightness(2.2) drop-shadow(0 0 10px ${col||"#fff"})`,offset:.25},{filter:"none"}],{duration:380})};
const shakeScreen=(amp,ms)=>{const w=document.getElementById("w");if(!w||!w.animate)return;const k=[];for(let i=0;i<9;i++)k.push({transform:`translate(${R(-amp,amp)}px,${R(-amp,amp)}px) rotate(${R(-amp,amp)/14}deg)`});k.push({transform:"none"});w.animate(k,{duration:ms||420,easing:"ease-out"})};
function flash(T,col,sz,ms){
 const e=nEl("",T.x-sz/2,T.y-sz/2,sz,sz,`border-radius:50%;background:radial-gradient(circle,#fff 0,#fff 18%,${col} 48%,transparent 72%);opacity:0;z-index:76`);
 return done(e,nA(e,[{transform:"scale(.2)",opacity:1},{transform:"scale(1.1)",opacity:.9,offset:.4},{transform:"scale(1.5)",opacity:0}],{duration:ms||360,easing:"ease-out"}))}
function dust(T,col,n,sz,ms){
 for(let i=0;i<n;i++){const s=R(.6,1)*sz,dx=R(-1,1)*sz*1.5,dy=R(-.9,.1)*sz,e=nEl("",T.x-s/2+R(-10,10),T.y-s/2,s,s,`border-radius:50%;background:radial-gradient(circle,${col},transparent 70%);filter:blur(3px);opacity:0;z-index:66`);
  done(e,nA(e,[{transform:"translate(0,0) scale(.3)",opacity:.9},{transform:`translate(${dx}px,${dy}px) scale(1.6)`,opacity:0}],{duration:(ms||800)*R(.8,1.2),easing:"ease-out"}))}}
function chunks(T,n,s,col){
 for(let i=0;i<n;i++){const sz=R(6,14)*s,e=nEl("",T.x-sz/2,T.y-sz/2,sz,sz,`background:${col||"#6b6f78"};border-radius:25%;box-shadow:0 0 3px #0008;z-index:70`);
  done(e,nA(e,[{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${R(-90,90)}px,${-R(60,140)}px) rotate(${R(-300,300)}deg)`,opacity:1,offset:.5},{transform:`translate(${R(-120,120)}px,${R(10,60)}px) rotate(${R(-400,400)}deg)`,opacity:0}],{duration:R(650,1000),easing:"ease-out"}))}}
/* fissures rayonnantes dans le sol */
function crack(G,s){
 const w=260*s,h=90*s,e=nEl("",G.x-w/2,G.y-h/2,w,h,"z-index:65;opacity:0");let ln="";
 for(let i=0;i<9;i++){const an=-PI*(.05+i/8*.9)+R(-.08,.08),L=R(30,46);let x=100,y=45,p=`M${x},${y}`;
  for(let k=1;k<=4;k++){x+=Math.cos(an)*L/4*2+R(-3,3);y-=Math.sin(an)*L/4*.6*-1+R(-2,2);p+=` L${x.toFixed(1)},${Math.max(4,Math.min(86,y)).toFixed(1)}`}
  ln+=`<path d="${p}" fill="none" stroke="#14110e" stroke-width="2.4" stroke-linecap="round"/><path d="${p}" fill="none" stroke="#b9bec6" stroke-width=".8" opacity=".8"/>`}
 e.innerHTML=`<svg viewBox="0 0 200 90" width="${w}" height="${h}" style="display:block;overflow:visible">${ln}</svg>`;
 return done(e,nA(e,[{transform:"scale(.3)",opacity:1},{transform:"scale(1)",opacity:1,offset:.2},{transform:"scale(1)",opacity:1,offset:.7},{transform:"scale(1)",opacity:0}],{duration:1000,easing:"ease-out"}))}
/* onde de choc circulaire au sol (ellipse) */
function groundRing(G,w,col,ms,delay){
 const h=w*.32,e=nEl("",G.x-w/2,G.y-h/2,w,h,`border-radius:50%;border:4px solid ${col};box-shadow:0 0 14px ${col},inset 0 0 14px ${col};opacity:0;z-index:64`);
 return done(e,nA(e,[{transform:"scale(.15)",opacity:.95},{transform:"scale(1)",opacity:0}],{duration:ms||620,delay:delay||0,fill:"both",easing:"ease-out"}))}
/* traînée droite entre deux points */
function bar(P0,P1,th,bg,ms,delay,z){
 const L=Math.hypot(P1.x-P0.x,P1.y-P0.y),an=Math.atan2(P1.y-P0.y,P1.x-P0.x),
  e=nEl("",P0.x,P0.y-th/2,L,th,`background:${bg};border-radius:${th}px;transform-origin:0 50%;opacity:0;z-index:${z||74}`);
 return done(e,nA(e,[{transform:`rotate(${an}rad) scaleX(0)`,opacity:1},{transform:`rotate(${an}rad) scaleX(1)`,opacity:1,offset:.35},{transform:`rotate(${an}rad) scaleX(1)`,opacity:0}],{duration:ms,delay:delay||0,fill:"both",easing:"ease-out"}))}
/* croissant métallique : coup de masse (ang = orientation, (sx,sy) = décalage de départ) */
function slash(T,ang,sz,sx,sy,ms,delay,col){
 const w=sz,h=sz*.42,e=nEl("",T.x-w/2,T.y-h/2,w,h,"opacity:0;z-index:75;transform-origin:50% 50%");
 e.innerHTML=`<svg viewBox="0 0 200 84" width="${w}" height="${h}" style="overflow:visible;display:block"><path d="M4 62Q100 -22 196 62Q100 12 4 62Z" fill="${col||IRON}" stroke="#eef2f6" stroke-width="3" stroke-linejoin="round"/><path d="M30 52Q100 6 170 52" fill="none" stroke="#fff" stroke-width="2.4" opacity=".75"/></svg>`;
 return done(e,nA(e,[{transform:`translate(${sx}px,${sy}px) rotate(${ang}rad) scale(.4,.7)`,opacity:0},{transform:`translate(0,0) rotate(${ang}rad) scale(1.1,1)`,opacity:1,offset:.4},{transform:`translate(${-sx*.3}px,${-sy*.3}px) rotate(${ang}rad) scale(1.2,.9)`,opacity:0}],{duration:ms||340,delay:delay||0,fill:"both",easing:"ease-out"}))}
/* masse en fer dessinée en SVG (manche + tête hérissée de pointes) */
function maceSVG(){let sp="";for(let i=0;i<8;i++){const a=i*PI/4,x1=40+Math.cos(a)*27,y1=38+Math.sin(a)*27,x2=40+Math.cos(a)*40,y2=38+Math.sin(a)*40,nx=-Math.sin(a)*7,ny=Math.cos(a)*7;
  sp+=`<polygon points="${(x1+nx).toFixed(1)},${(y1+ny).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)} ${(x1-nx).toFixed(1)},${(y1-ny).toFixed(1)}" fill="#c9d0d8" stroke="#3b4048" stroke-width="2"/>`}
 return `<svg viewBox="-6 -6 92 172" width="100%" style="display:block;overflow:visible"><rect x="34" y="62" width="12" height="94" rx="5" fill="#6b4a2b" stroke="#3a2713" stroke-width="2"/><rect x="31" y="150" width="18" height="9" rx="4" fill="#3b4048"/>${sp}<circle cx="40" cy="38" r="29" fill="#838b95" stroke="#3b4048" stroke-width="3"/><circle cx="31" cy="27" r="9" fill="#e4e9ee" opacity=".65"/></svg>`}
const MACE=maceSVG();
const maceAt=(x,y,w,z)=>{const e=nEl("",x-w/2,y-w*1.0,w,w*1.9,`z-index:${z||77};opacity:0;transform-origin:50% 40%;filter:drop-shadow(0 0 6px rgba(255,214,236,.7))`);e.innerHTML=MACE;return e};
const reset=(a,te)=>{try{a.getAnimations().forEach(x=>x.cancel())}catch(e){}a.style.zIndex="";a.style.opacity=""};

/* ---------- Passif : l'attaque glisse sur son corps (reflet blanc et rose, traînée, glissade) ---------- */
async function alSlip(d){
 const el=uEl(d);if(!el)return;
 const T=ctr(el),s=SCL();
 tone(1250,0,.16,"triangle",.07,2000);tone(1800,.05,.14,"sine",.05,2400);
 el.animate([{filter:"none"},{filter:`brightness(2) drop-shadow(0 0 12px ${PINK})`,offset:.3},{filter:`brightness(1.3) drop-shadow(0 0 8px ${PALE})`,offset:.65},{filter:"none"}],{duration:520});
 el.animate([{transform:"none"},{transform:"translateX(9px) skewX(-4deg)",offset:.3},{transform:"translateX(-4px) skewX(2deg)",offset:.6},{transform:"none"}],{duration:440,easing:"ease-out"});
 bar({x:T.x-T.w*.5,y:T.y-T.h*.4},{x:T.x+T.w*.6,y:T.y+T.h*.35},7*s,`linear-gradient(90deg,rgba(255,255,255,0),#fff 45%,${PINK})`,420,0,76);
 bar({x:T.x-T.w*.4,y:T.y-T.h*.25},{x:T.x+T.w*.7,y:T.y+T.h*.5},3*s,`linear-gradient(90deg,rgba(255,255,255,0),${PALE})`,420,60,76);
 nRing(T,PALE,1.3);flash(T,PINK,90*s,320);
 await sl(430)}

/* ---------- Base : Iron Mace — un coup horizontal, un coup vertical, onde de choc au sol ---------- */
async function alMace(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts.length)return;
 const s=SCL(),L=ts.slice(0,3),TT=L.map(ctr),C={x:TT.reduce((q,t)=>q+t.x,0)/TT.length,y:TT.reduce((q,t)=>q+t.y,0)/TT.length},
  dx=C.x-A.x,dy=C.y-A.y,sg=Math.sign(dx)||1;a.style.zIndex=10;
 try{
  /* elle saisit la masse d'une main et s'avance */
  a.animate([{transform:"none"},{transform:`translate(${dx*.4}px,${dy*.4}px) rotate(${-sg*12}deg) scale(1.05)`}],{duration:380,easing:"ease-out",fill:"forwards"});
  tone(200,0,.3,"sawtooth",.05,520);await sl(380);
  /* coup horizontal */
  a.animate([{transform:`translate(${dx*.4}px,${dy*.4}px) rotate(${-sg*12}deg) scale(1.05)`},{transform:`translate(${dx*.47}px,${dy*.47}px) rotate(${sg*16}deg) scale(1.07)`}],{duration:170,easing:"ease-in",fill:"forwards"});
  sfxSwing();
  TT.forEach((T,i)=>{slash(T,0,150*s,-sg*60,0,320,i*80);bar({x:T.x-sg*90*s,y:T.y},{x:T.x+sg*90*s,y:T.y+4},9*s,`linear-gradient(90deg,rgba(150,160,172,0),${IRON} 40%,#e8edf2)`,330,i*80,74);
   setTimeout(()=>{try{sfxThwack();flash(T,"#c9d0d8",90*s,260);nBurst(T,8,70*s);hitFlash(L[i],"#c9d0d8");L[i].animate([{transform:"none"},{transform:`translateX(${sg*14}px)`,offset:.3},{transform:"none"}],{duration:320})}catch(e){}},i*80+130)});
  await sl(560);
  /* coup vertical */
  a.animate([{transform:`translate(${dx*.47}px,${dy*.47}px) rotate(${sg*16}deg) scale(1.07)`},{transform:`translate(${dx*.5}px,${dy*.5-26}px) rotate(${-sg*6}deg) scale(1.1)`,offset:.45},{transform:`translate(${dx*.55}px,${dy*.55}px) rotate(${sg*6}deg) scale(1.06)`}],{duration:340,easing:"ease-in",fill:"forwards"});
  tone(160,0,.3,"sawtooth",.05,400);await sl(200);
  sfxSwing();
  TT.forEach((T,i)=>{slash(T,PI/2,130*s,0,-80*s,320,i*80);bar({x:T.x,y:T.y-110*s},{x:T.x,y:T.y+T.h*.25},9*s,`linear-gradient(180deg,rgba(150,160,172,0),${IRON} 40%,#e8edf2)`,330,i*80,74)});
  await sl(150);
  /* dernier coup : onde de choc circulaire et fissures au sol */
  tone(70,0,.55,"square",.2,30);noise(0,.45,.4);shakeScreen(9,460);
  TT.forEach((T,i)=>{const G={x:T.x,y:T.y+T.h*.38};
   setTimeout(()=>{try{flash({x:T.x,y:T.y-T.h*.05},"#d8dde3",130*s,340);groundRing(G,T.w*2.3,"#e8edf2",640);groundRing(G,T.w*1.5,IRON,520,60);
    crack(G,s);chunks(G,10,s);dust(G,"rgba(150,155,165,.9)",7,50*s,800);hitFlash(L[i],"#fff");nShake(L[i]);
    L[i].animate([{transform:"none"},{transform:`translateY(${T.h*.12}px) scale(1.04,.93)`,offset:.2},{transform:"none"}],{duration:460,easing:"ease-out"})}catch(e){}},i*70)});
  await sl(760);
  /* retour à sa place */
  a.animate([{transform:`translate(${dx*.55}px,${dy*.55}px) rotate(${sg*6}deg) scale(1.06)`},{transform:"none"}],{duration:320,easing:"ease-out",fill:"forwards"});
  await sl(320);
 }finally{reset(a)}}

/* ---------- Avancée : Sube Sube Slide — aura rose/blanche, glissade fulgurante à travers tous les ennemis ---------- */
async function alSlide(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts.length)return;
 const s=SCL(),TT=ts.map((el,i)=>({T:ctr(el),el})).sort((p,q)=>Math.hypot(p.T.x-A.x,p.T.y-A.y)-Math.hypot(q.T.x-A.x,q.T.y-A.y)),
  off=(p,k)=>`translate(${p.x-A.x}px,${p.y-A.y}px)${k||""}`;
 a.style.zIndex=10;
 const Fy=A.y+A.h*.42,aura=nEl("",A.x-A.w*.75,Fy-16*s,A.w*1.5,32*s,`border-radius:50%;background:radial-gradient(ellipse,#fff 0,${PALE} 38%,rgba(255,150,205,0) 72%);opacity:0;z-index:8;filter:blur(1px)`);
 try{
  /* posture élégante : appuis légèrement relevés, aura rose pâle et blanche sous ses pieds */
  tone(520,0,.5,"triangle",.07,900);
  nA(aura,[{transform:"scale(.25)",opacity:0},{transform:"scale(1)",opacity:1,offset:.45},{transform:"scale(1.2)",opacity:.9}],{duration:560,fill:"forwards"});
  for(let i=0;i<8;i++){const sp=nEl("",A.x+R(-A.w*.5,A.w*.5)-3,Fy+R(-4,8),6*s,6*s,`border-radius:50%;background:#fff;box-shadow:0 0 8px ${PINK};opacity:0;z-index:9`);
   done(sp,nA(sp,[{transform:"translateY(0) scale(.4)",opacity:0},{transform:`translateY(${-R(40,90)*s}px) scale(1)`,opacity:1,offset:.4},{transform:`translateY(${-R(80,140)*s}px) scale(.3)`,opacity:0}],{duration:620,delay:i*40,fill:"both"}))}
  a.animate([{transform:"none"},{transform:"translateY(5px) scale(1.03,.93) skewX(-3deg)"}],{duration:480,easing:"ease-out",fill:"forwards"});
  nGlow(a,PINK,900);
  await sl(520);
  /* glissade : elle traverse chaque adversaire avec l'épaule, longue traînée brillante derrière elle */
  let cur={x:A.x,y:A.y};
  for(let i=0;i<TT.length;i++){const{T,el}=TT[i],sg=Math.sign(T.x-cur.x)||1,tgt={x:T.x-sg*T.w*.1,y:T.y};
   sfxSwing();noise(0,.22,.12);
   bar({x:cur.x,y:cur.y+A.h*.3},{x:tgt.x,y:tgt.y+A.h*.3},16*s,`linear-gradient(90deg,rgba(255,214,236,0),${PINK} 45%,#fff)`,620,0,60);
   bar({x:cur.x,y:cur.y+A.h*.18},{x:tgt.x,y:tgt.y+A.h*.18},5*s,`linear-gradient(90deg,rgba(255,255,255,0),#fff)`,520,30,61);
   a.animate([{transform:off(cur,` scale(1.03,.95) skewX(${-sg*14}deg)`)},{transform:off(tgt,` scale(1.05,.95) skewX(${-sg*14}deg)`)}],{duration:240,easing:"cubic-bezier(.35,0,.2,1)",fill:"forwards"});
   await sl(205);
   tone(110,0,.22,"square",.14,50);sfxThwack();flash({x:T.x,y:T.y-T.h*.05},PINK,110*s,300);nRing(T,PALE,1.8);nBurst(T,10,80*s);hitFlash(el,PINK);nShake(el);
   el.animate([{transform:"none"},{transform:`translate(${sg*26}px,${-8}px) rotate(${sg*7}deg)`,offset:.25},{transform:"none"}],{duration:420,easing:"ease-out"});
   cur=tgt;await sl(35)}
  /* elle termine en faisant tournoyer sa masse, puis frappe violemment le sol */
  const last=TT[TT.length-1].T,sg2=Math.sign(last.x-A.x)||1,G={x:cur.x,y:cur.y+A.h*.4};
  const m=maceAt(cur.x+sg2*A.w*.28,cur.y-A.h*.2,74*s);
  a.animate([{transform:off(cur," scale(1.05,.95)")},{transform:off({x:cur.x,y:cur.y-14}," scale(1.08) rotate("+(-sg2*8)+"deg)")}],{duration:300,easing:"ease-out",fill:"forwards"});
  tone(300,0,.5,"triangle",.08,900);
  await nA(m,[{transform:"rotate(-30deg) scale(.6)",opacity:0},{transform:"rotate(260deg) scale(1)",opacity:1,offset:.5},{transform:"rotate(700deg) scale(1.1)",opacity:1}],{duration:560,fill:"forwards"});
  a.animate([{transform:off({x:cur.x,y:cur.y-14}," scale(1.08)")},{transform:off({x:cur.x,y:cur.y+6}," scale(1.04,.94)")}],{duration:150,easing:"ease-in",fill:"forwards"});
  await nA(m,[{transform:"rotate(700deg) scale(1.1) translateY(0)",opacity:1},{transform:`rotate(${700+sg2*130}deg) scale(1.15) translateY(${A.h*.5}px)`,opacity:1}],{duration:150,easing:"ease-in",fill:"forwards"});
  tone(65,0,.55,"square",.22,30);noise(0,.5,.4);shakeScreen(11,520);
  flash(G,"#ffe6f3",200*s,380);groundRing(G,A.w*3,PALE,700);groundRing(G,A.w*1.8,PINK,560,70);crack(G,s*1.2);chunks(G,14,s);dust(G,"rgba(175,170,180,.9)",10,60*s,900);
  nA(m,[{opacity:1},{opacity:0}],{duration:420,fill:"forwards"}).then(()=>m.remove());
  await sl(520);
  /* elle repart glisser jusqu'à sa place */
  bar({x:cur.x,y:cur.y+A.h*.3},{x:A.x,y:A.y+A.h*.3},12*s,`linear-gradient(90deg,#fff,${PINK} 55%,rgba(255,214,236,0))`,420,0,60);
  a.animate([{transform:off({x:cur.x,y:cur.y+6}," scale(1.04,.94)")},{transform:"none"}],{duration:300,easing:"cubic-bezier(.35,0,.2,1)",fill:"forwards"});
  await sl(320);
 }finally{reset(a);try{aura.remove()}catch(e){}}}

/* ---------- Ultime : Iron Mace: Absolute Crush ---------- */
async function alCrush(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const te=ts[0],T=ctr(te),s=SCL(),dx=T.x-A.x,dy=T.y-A.y,sg=Math.sign(dx)||1,
  P1={x:A.x+dx*.82,y:A.y+dy*.82},G={x:T.x,y:T.y+T.h*.4};
 a.style.zIndex=10;let ov=null;
 try{
  /* 1. elle fait tourner sa masse sur son épaule */
  const M0=maceAt(A.x+sg*A.w*.3,A.y-A.h*.05,70*s);
  done(M0,nA(M0,[{transform:"rotate(-50deg) scale(.6)",opacity:0},{transform:"rotate(80deg) scale(1)",opacity:1,offset:.3},{transform:"rotate(440deg) scale(1)",opacity:1,offset:.85},{transform:"rotate(520deg) scale(1)",opacity:0}],{duration:900}));
  nGlow(a,PINK,900);tone(260,0,.8,"triangle",.06,700);
  /* 2. l'ennemi attaque : le coup glisse complètement sur son corps (distorsion blanche et rose) */
  await sl(380);
  const E=te.animate([{transform:"none"},{transform:`translate(${-dx*.5}px,${-dy*.5}px) scale(1.1)`,offset:.42},{transform:`translate(${-dx*.5}px,${-dy*.5}px) scale(1.1)`,offset:.55},{transform:"none"}],{duration:780,easing:"ease-in-out"});
  await sl(330);
  sfxSwing();
  bar({x:A.x-sg*A.w*.2,y:A.y-A.h*.4},{x:A.x+sg*A.w*.35,y:A.y+A.h*.2},12*s,"linear-gradient(90deg,rgba(255,255,255,0),#fff 40%,#ff7a8a)",300,0,76);
  await sl(120);
  tone(1500,0,.18,"triangle",.08,2300);
  a.animate([{filter:"none",transform:"none"},{filter:`brightness(2.3) blur(2px) drop-shadow(0 0 16px ${PALE})`,transform:"skewX(12deg) scaleX(.96)",offset:.28},{filter:`hue-rotate(-25deg) brightness(1.5)`,transform:"skewX(-8deg) scaleX(1.02)",offset:.6},{filter:"none",transform:"none"}],{duration:560});
  nRing(A,"#fff",1.9);nRing(A,PINK,2.6);flash(A,PINK,150*s,420);
  bar({x:A.x,y:A.y-A.h*.05},{x:A.x-sg*A.w*.9,y:A.y-A.h*.7},5*s,`linear-gradient(90deg,#fff,rgba(255,214,236,0))`,420,40,76);   /* l'attaque rebondit sur son corps */
  nPop(A,"0",44,520,-34);
  await sl(560);
  /* 3. elle prend appui et se propulse en glissant, longue traînée rose brillante */
  tone(480,0,.55,"sawtooth",.06,1300);noise(0,.4,.15);
  bar({x:A.x,y:A.y+A.h*.3},{x:P1.x,y:P1.y+A.h*.3},20*s,`linear-gradient(90deg,rgba(255,214,236,0),${PINK} 50%,#fff)`,700,0,60);
  bar({x:A.x,y:A.y+A.h*.12},{x:P1.x,y:P1.y+A.h*.12},6*s,"linear-gradient(90deg,rgba(255,255,255,0),#fff)",620,40,61);
  a.animate([{transform:"none"},{transform:`translate(${dx*.82}px,${dy*.82}px) scale(1.04,.95) skewX(${-sg*12}deg)`}],{duration:400,easing:"cubic-bezier(.5,0,.2,1)",fill:"forwards"});
  await sl(420);
  /* 4. elle soulève sa masse au-dessus de sa tête et la fait tournoyer */
  const m=maceAt(P1.x,P1.y-A.h*.55,130*s);
  a.animate([{transform:`translate(${dx*.82}px,${dy*.82}px) scale(1.04,.95) skewX(${-sg*12}deg)`},{transform:`translate(${dx*.82}px,${dy*.82-34*s}px) scale(1.1) rotate(${-sg*6}deg)`}],{duration:340,easing:"ease-out",fill:"forwards"});
  tone(300,0,.7,"triangle",.09,1100);nRing({x:P1.x,y:P1.y-A.h*.4},PALE,1.5);
  await nA(m,[{transform:"rotate(-20deg) scale(.5)",opacity:0},{transform:"rotate(300deg) scale(1)",opacity:1,offset:.45},{transform:"rotate(820deg) scale(1.15)",opacity:1}],{duration:620,fill:"forwards"});
  /* 5. coup vertical monumental */
  const D={x:T.x,y:T.y-T.h*.15};
  a.animate([{transform:`translate(${dx*.82}px,${dy*.82-34*s}px) scale(1.1) rotate(${-sg*6}deg)`},{transform:`translate(${dx*.9}px,${dy*.9}px) scale(1.08) rotate(${sg*5}deg)`}],{duration:170,easing:"ease-in",fill:"forwards"});
  await nA(m,[{transform:"rotate(820deg) scale(1.15) translate(0,0)",opacity:1},{transform:`translate(${D.x-P1.x}px,${D.y-(P1.y-A.h*.55)}px) rotate(${820+sg*130}deg) scale(1.5)`,opacity:1}],{duration:170,easing:"ease-in",fill:"forwards"});
  tone(55,0,.8,"square",.28,25);noise(0,.8,.55);sfxThwack();shakeScreen(18,760);
  flash({x:T.x,y:T.y-T.h*.05},"#ffffff",300*s,460);nRing(T,"#fff",3.4);
  groundRing(G,T.w*3.4,"#f1f3f6",780);groundRing(G,T.w*2.2,IRON,640,70);groundRing(G,T.w*1.2,PINK,520,130);
  crack(G,s*1.7);chunks(G,30,s*1.2);chunks({x:T.x,y:T.y},14,s,"#4a4e56");dust(G,"rgba(120,122,130,.95)",18,80*s,1100);dust({x:T.x,y:T.y-T.h*.1},"rgba(170,172,180,.9)",10,70*s,1000);
  hitFlash(te,"#fff");nShake(te);
  te.animate([{transform:"none"},{transform:`translateY(${T.h*.2}px) scale(1.08,.82)`,offset:.18},{transform:`translateY(${T.h*.06}px) scale(1.02,.96)`,offset:.5},{transform:"none"}],{duration:760,easing:"ease-out"});
  /* explosion de poussière grise qui recouvre l'écran */
  ov=nEl("",0,0,innerWidth,innerHeight,`background:radial-gradient(circle at ${T.x}px ${T.y}px,rgba(118,120,128,.9),rgba(96,98,106,.6) 45%,rgba(70,72,80,0) 85%);opacity:0;z-index:80;pointer-events:none`);
  done(ov,nA(ov,[{opacity:0},{opacity:1,offset:.22},{opacity:.85,offset:.55},{opacity:0}],{duration:1150,easing:"ease-out"}));
  nA(m,[{opacity:1},{opacity:0}],{duration:520,fill:"forwards"}).then(()=>m.remove());
  await sl(980);
  /* 6. elle repose élégamment sa masse sur son épaule */
  a.animate([{transform:`translate(${dx*.9}px,${dy*.9}px) scale(1.08) rotate(${sg*5}deg)`},{transform:"none"}],{duration:460,easing:"cubic-bezier(.3,0,.2,1)",fill:"forwards"});
  bar({x:P1.x,y:P1.y+A.h*.3},{x:A.x,y:A.y+A.h*.3},10*s,`linear-gradient(90deg,#fff,${PINK} 55%,rgba(255,214,236,0))`,420,0,60);
  await sl(470);
  const M2=maceAt(A.x+sg*A.w*.3,A.y-A.h*.05,78*s);
  done(M2,nA(M2,[{transform:`rotate(${-sg*40}deg) scale(.8)`,opacity:0},{transform:`rotate(${sg*28}deg) scale(1)`,opacity:1,offset:.3},{transform:`rotate(${sg*28}deg) scale(1)`,opacity:1,offset:.7},{transform:`rotate(${sg*28}deg) scale(1)`,opacity:0}],{duration:760,easing:"ease-out"}));
  nRing(A,PALE,1.7);flash(A,PINK,100*s,360);tone(880,0,.3,"triangle",.07,1200);
  await sl(420);
 }finally{reset(a)}}

Object.assign(NV,{alMace,alSlide,alCrush,alSlip});
})();
