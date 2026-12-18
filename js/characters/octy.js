/* =====================================================================
   OCTY (carte N du booster Permanent) — kit complet : attaques, passif, animations
   Chargé APRÈS booster-permanent.js et frieren.js (voir la liste FILES de accounts.js).
   Ce fichier ajoute le kit sans toucher à game.js : « enveloppes » autour de mkU, doAct, kzInit, kzTick, stx.
   L'illustration de la carte n'est jamais redessinée : c'est l'élément de combat lui-même qui bouge ;
   les six sabres, l'encre, la tornade de lames et tous les effets sont dessinés en CSS/SVG par-dessus (aucun emoji).

   Pour équilibrer : modifie les valeurs dans l'objet CFG juste en dessous, ou les pourcentages dans KITS["Octy"].
   Convention : 100 % de l'attaque = pw 60 (P(100)), comme les autres boosters.
   ===================================================================== */
(function(){
"use strict";
if(typeof KITS=="undefined"||typeof POOL=="undefined"||typeof NV=="undefined"||typeof mkU!="function")return;
const NAME="Octy";
if(!POOL.some(c=>c.n==NAME))return;

/* ---------- Réglages ---------- */
const CFG={
 stats:{mh:82,atk:58,spa:48,def:48,sdf:48,spd:60},   /* PV, attaque, att. spé, défense, déf. spé, vitesse */
 need:115,                                            /* coût de l'ultime (avant multiplicateur du jeu) */
 advCd:3,                                             /* recharge de l'attaque avancée */
 rep:.45,                                             /* passif : chances de refaire la même attaque… */
 repDmg:.50                                           /* …avec 50 % de ses dégâts (1 fois par tour) */
};

const P=p=>Math.round(p*.6);
const lg=s=>{if(B)B.log.push(s)};
const FO=u=>u.side=="p"?B.E:B.P;
const live=a=>a.filter(x=>x.hp>0),rnd=a=>a[Math.random()*a.length|0];
const Q=e=>{(B.fr=B.fr||[]).push(e)};
const octy=u=>u&&u.n==NAME&&has(u,"otp");

/* ---------- Passif ---------- */
PS.otp=["Corps de poulpe","À chaque attaque, 45 % de chances de refaire la même attaque avec 50 % de ses dégâts (1 fois par tour)"];

/* ---------- Kit ---------- */
KITS[NAME]={...CFG.stats,ps:["otp"],mv:[
 {k:0,t:"p",nm:"Six Sword Style",pw:P(23),hits:6,vfx:"otSix",pre:1,ds:"Enchaîne plusieurs coups de sabre avec ses six bras, chacun sous un angle différent : 6 coups de 23 % de l’attaque sur 1 ennemi"},
 {k:1,t:"s",nm:"Takohachi Black",pw:P(85),aoe:6,imm:.35,cd:CFG.advCd,vfx:"otInk",pre:1,ds:"Crache un énorme jet d’encre noire sur ses adversaires : inflige 85 % de l’attaque spéciale à tous les ennemis, avec 35 % de chances d’immobiliser chacun"},
 {k:2,t:"p",nm:"Rokuto no Waltz",pw:P(240),imm:1,vfx:"otWaltz",pre:1,ds:"Rokutoryu Ogi : il brise la garde de l’ennemi, le projette dans les airs puis déclenche une tornade de six lames : inflige 240 % de l’attaque à 1 ennemi et l’immobilise"}]};
POOL.forEach(c=>{if(c.n==NAME)c.kit=1});

/* ---------- Création de l'unité ---------- */
const _mkU=mkU;
mkU=function(c,side,sh){
 if(c&&c.n==NAME)c.kit=1;
 const u=_mkU(c,side,sh);
 if(c&&c.n==NAME){u.need=Math.round(CFG.need*NDM);u.ndr=u.need/u.mh;u.fbf=u.fbf||[];u.otRep=0}
 return u};

/* ---------- Passif : l'attaque se répète (40 %, 1 fois par tour, à 50 % des dégâts) ---------- */
const _doAct=doAct;
doAct=function(u,k,t){
 const mv=u.mv[k],r=_doAct(u,k,t);
 if(mv&&octy(u)&&u.hp>0&&!mv.kx&&k<=2&&!u.otRep&&Math.random()<CFG.rep){
  const F=live(FO(u)),tg=(t&&t.hp>0&&t.side!=u.side)?t:rnd(F);
  if(tg){u.otRep=1;
   Q({u,k:3,t:tg,mvx:{...mv,k,kx:1,cd:0,pw:mv.pw*CFG.repDmg},txt:`${u.e} ${u.n} (Corps de poulpe) : ${mv.nm} se répète avec ${Math.round(CFG.repDmg*100)} % des dégâts !`})}}
 return r};
const _kzInit=kzInit;
kzInit=function(b){_kzInit(b);for(const u of[...b.P,...b.E])if(octy(u))u.otRep=0};
const _kzTick=kzTick;
kzTick=function(){_kzTick();if(!B)return;for(const u of[...B.P,...B.E])if(octy(u))u.otRep=0};

/* ---------- Statuts affichés dans la fiche ---------- */
const _stx=stx;
stx=function(u){let h=_stx(u);const bo=[];
 if(octy(u)&&B)bo.push(u.otRep?"🐙 Corps de poulpe : déjà déclenché ce tour":`🐙 Corps de poulpe : ${Math.round(CFG.rep*100)} % de répéter son attaque (${Math.round(CFG.repDmg*100)} % des dégâts)`);
 if(!bo.length)return h;
 const hint='<p class="hint" style="text-align:left">Aucun</p>',sp="<h4>⚠️ Malus actuels</h4>";
 const i=h.indexOf(sp);if(i<0)return h;
 const A=h.slice(0,i).replace(hint,"")+bo.map(x=>`<p>${x}</p>`).join("");
 return A+sp+h.slice(i+sp.length)};

/* =====================================================================
   ANIMATIONS (CSS / SVG, sans emoji) : la carte bouge, sabres et effets sont dessinés par-dessus
   ===================================================================== */
const R=(x,y)=>x+Math.random()*(y-x),PI=Math.PI;
const SCL=()=>Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620));
const done=(e,p)=>{p.then(()=>e.remove());return p};
const kids=e=>Array.from(e.children||[]);
const hitFlash=(te,col)=>{if(te&&te.animate)te.animate([{filter:"none"},{filter:`brightness(2.2) drop-shadow(0 0 10px ${col||"#fff"})`,offset:.25},{filter:"none"}],{duration:380})};
const shakeScreen=(amp,ms)=>{const w=document.getElementById("w");if(!w||!w.animate)return;const k=[];for(let i=0;i<9;i++)k.push({transform:`translate(${R(-amp,amp)}px,${R(-amp,amp)}px) rotate(${R(-amp,amp)/14}deg)`});k.push({transform:"none"});w.animate(k,{duration:ms||420,easing:"ease-out"})};
function flash(T,col,sz,ms){
 const e=nEl("",T.x-sz/2,T.y-sz/2,sz,sz,`border-radius:50%;background:radial-gradient(circle,#fff 0,#fff 18%,${col} 48%,transparent 72%);opacity:0;z-index:76`);
 return done(e,nA(e,[{transform:"scale(.2)",opacity:1},{transform:"scale(1.1)",opacity:.9,offset:.4},{transform:"scale(1.5)",opacity:0}],{duration:ms||360,easing:"ease-out"}))}
function dust(T,col,n,sz,ms){
 for(let i=0;i<n;i++){const s=R(.6,1)*sz,dx=R(-1,1)*sz*1.5,dy=R(-.9,.1)*sz,e=nEl("",T.x-s/2+R(-10,10),T.y-s/2,s,s,`border-radius:50%;background:radial-gradient(circle,${col},transparent 70%);filter:blur(3px);opacity:0;z-index:66`);
  done(e,nA(e,[{transform:"translate(0,0) scale(.3)",opacity:.9},{transform:`translate(${dx}px,${dy}px) scale(1.6)`,opacity:0}],{duration:(ms||800)*R(.8,1.2),easing:"ease-out"}))}}
function chunks(T,n,s,col){
 for(let i=0;i<n;i++){const sz=R(6,13)*s,e=nEl("",T.x-sz/2,T.y-sz/2,sz,sz,`background:${col||"#6b4a2b"};border-radius:25%;box-shadow:0 0 3px #0008;z-index:70`);
  done(e,nA(e,[{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${R(-80,80)}px,${-R(50,120)}px) rotate(${R(-300,300)}deg)`,opacity:1,offset:.5},{transform:`translate(${R(-110,110)}px,${R(10,50)}px) rotate(${R(-400,400)}deg)`,opacity:0}],{duration:R(600,950),easing:"ease-out"}))}}
function screenTint(bg,peak,ms){
 const e=nEl("",0,0,innerWidth,innerHeight,`background:${bg};opacity:0;z-index:62`);
 return done(e,nA(e,[{opacity:0},{opacity:peak,offset:.2},{opacity:peak,offset:.8},{opacity:0}],{duration:ms}))}
/* traînée tranchante blanc / bleu clair */
function blade(T,ang,len,th,col,ms,delay){
 const e=nEl("",T.x-len/2,T.y-th/2,len,th,`filter:drop-shadow(0 0 5px ${col}) drop-shadow(0 0 12px ${col});z-index:76;opacity:0`);
 e.innerHTML=`<svg viewBox="0 0 100 10" preserveAspectRatio="none" width="${len}" height="${th}" style="display:block"><polygon points="0,5 50,0 100,5 50,10" fill="#fff"/></svg>`;
 return done(e,nA(e,[{transform:`rotate(${ang}deg) scaleX(.1)`,opacity:0},{transform:`rotate(${ang}deg) scaleX(.5)`,opacity:1,offset:.12},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:1,offset:.4},{transform:`rotate(${ang}deg) scaleX(1.06)`,opacity:0}],{duration:ms||220,delay:delay||0,fill:"both",easing:"ease-out"}))}
/* six sabres (silhouettes de katana originales) disposés en cercle ou en éventail */
const SW=(len,th)=>`<svg viewBox="0 0 120 14" width="${len}" height="${th}" style="display:block;overflow:visible"><polygon points="24,4.5 119,7 24,9.5" fill="#e8f3ff" stroke="#8fd4ff" stroke-width=".8"/><polygon points="24,4.5 119,7 24,7" fill="#fff" opacity=".8"/><rect x="18" y="1" width="5" height="12" rx="2" fill="#3a414b" stroke="#c5ccd5" stroke-width=".8"/><rect x="0" y="5" width="19" height="4" rx="2" fill="#2b3a6a"/></svg>`;
function swords(C,len,th,r,angles,z){
 const cw=2*(r+len)+24,e=nEl("",C.x-cw/2,C.y-cw/2,cw,cw,`z-index:${z||73};opacity:0;filter:drop-shadow(0 0 6px #8fd4ff)`);
 e.innerHTML=angles.map(an=>`<div style="position:absolute;left:50%;top:50%;width:${len}px;height:${th}px;margin-top:${-th/2}px;transform-origin:0 50%;transform:rotate(${an}deg) translateX(${r}px)">${SW(len,th)}</div>`).join("");
 return e}
const RING=[0,60,120,180,240,300];
/* cercle lumineux blanc / bleu qui tourne autour de lui */
function arcCircle(C,rad,ms){
 const sz=rad*2+30,e=nEl("",C.x-sz/2,C.y-sz/2,sz,sz,"z-index:75;opacity:0"),id="oa"+Math.random().toString(36).slice(2,7);
 e.innerHTML=`<svg viewBox="0 0 100 100" width="${sz}" height="${sz}" style="display:block;overflow:visible"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#8fd4ff"/><stop offset="1" stop-color="#fff" stop-opacity=".1"/></linearGradient></defs><circle cx="50" cy="50" r="44" fill="none" stroke="#3a8cff" stroke-width="7" opacity=".5" stroke-dasharray="190 90"/><circle cx="50" cy="50" r="44" fill="none" stroke="url(#${id})" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="190 90"/></svg>`;
 return done(e,nA(e,[{transform:"scale(.5) rotate(0deg)",opacity:0},{transform:"scale(.9) rotate(140deg)",opacity:1,offset:.3},{transform:"scale(1.15) rotate(360deg)",opacity:0}],{duration:ms,easing:"ease-out"}))}

/* ---------- Base : Six Sword Style ---------- */
async function otSix(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const te=ts[0],T=ctr(te),s=SCL(),dx=T.x-A.x,dy=T.y-A.y,sg=Math.sign(dx)||1,D0=.78,C2={x:A.x+dx*D0,y:A.y+dy*D0};a.style.zIndex=10;
 const ring=swords(A,100*s,12*s,A.w*.3,RING.map(x=>x+R(-6,6)));
 let D=null,rD=null,rS=null;
 try{
  /* il sort ses six sabres, puis fonce */
  tone(300,0,.4,"sawtooth",.05,1500);sfxSwing();
  nA(ring,[{transform:"scale(.3) rotate(-40deg)",opacity:0},{transform:"scale(1) rotate(0deg)",opacity:1}],{duration:260,fill:"forwards",easing:"cubic-bezier(.2,1.3,.4,1)"});
  await sl(300);
  const o={duration:260,fill:"forwards",easing:"cubic-bezier(.6,0,.9,.5)"};
  D=a.animate([{transform:"none"},{transform:`translate(${dx*D0}px,${dy*D0}px) skewX(${-sg*10}deg) scale(1.06)`}],o);
  rD=ring.animate([{transform:"translate(0,0) rotate(0deg)"},{transform:`translate(${dx*D0}px,${dy*D0}px) rotate(0deg)`}],o);
  await sl(280);
  /* trois séries de frappes croisées */
  const series=[[-38,32],[-62,12],[-20,58]];
  for(let i=0;i<3;i++){
   for(let k=0;k<2;k++){
    blade(T,series[i][k],R(220,270)*s,9*s,"#8fd4ff",230,k*70);
    setTimeout(()=>{try{flash(T,"#bfe6ff",70*s,220);tone(900+R(0,900),0,.05,"sawtooth",.06,300);noise(0,.05,.1);nBurst(T,3,36*s);if(k==1){hitFlash(te,"#8fd4ff");nShake(te)}}catch(e){}},k*70+40)}
   rD.cancel();rD=ring.animate([{transform:`translate(${dx*D0}px,${dy*D0}px) rotate(${i%2?14:-14}deg)`},{transform:`translate(${dx*D0}px,${dy*D0}px) rotate(0deg)`}],{duration:200,fill:"forwards"});
   await sl(270)}
  /* dernier coup : grand mouvement circulaire des six sabres */
  tone(200,0,.5,"sawtooth",.08,2000);sfxSwing();
  rD.cancel();rS=ring.animate([{transform:`translate(${dx*D0}px,${dy*D0}px) rotate(0deg)`},{transform:`translate(${dx*D0}px,${dy*D0}px) rotate(360deg)`}],{duration:380,fill:"forwards",easing:"cubic-bezier(.3,0,.2,1)"});
  arcCircle(C2,Math.max(A.w,A.h)*.95,420);arcCircle(T,Math.max(T.w,T.h)*.8,420);
  await sl(300);
  flash(T,"#bfe6ff",190*s,420);nRing(T,"#ffffff",2.8);nRing(T,"#8fd4ff",3.4);nBurst(T,18,110*s);hitFlash(te,"#8fd4ff");nShake(te);sfxThwack();shakeScreen(7,360);
  await sl(380);
  /* il range ses sabres et revient */
  nA(ring,[{opacity:1},{opacity:0}],{duration:240,fill:"forwards"});
  a.animate([{transform:`translate(${dx*D0}px,${dy*D0}px) scale(1.04)`},{transform:"none"}],{duration:420,easing:"ease-in-out"});
  await sl(440);
 }finally{
  try{if(D)D.cancel()}catch(e){}try{if(rD)rD.cancel()}catch(e){}try{if(rS)rS.cancel()}catch(e){}
  ring.remove();a.style.zIndex=""}}

/* ---------- Avancée : Takohachi Black (jet d'encre en cône) ---------- */
function splat(w,h,s){
 let b="";for(let i=0;i<10;i++){const r=R(.1,.26)*Math.min(w,h);b+=`<circle cx="${R(.15,.85)*w}" cy="${R(.15,.85)*h}" r="${r}"/>`}
 for(let i=0;i<4;i++)b+=`<ellipse cx="${R(.2,.8)*w}" cy="${R(.2,.8)*h}" rx="${R(.1,.22)*w}" ry="${R(.06,.14)*h}" transform="rotate(${R(-40,40)} ${w/2} ${h/2})"/>`;
 for(let i=0;i<5;i++){const x=R(.15,.85)*w,y=R(.35,.8)*h;b+=`<rect x="${x}" y="${y}" width="${R(2,5)*s}" height="${R(.15,.35)*h}" rx="2"/>`}
 return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="display:block;overflow:visible"><g fill="#07060b" stroke="#2a1f3d" stroke-width="1">${b}</g></svg>`}
async function otInk(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts.length)return;
 const s=SCL(),TT=ts.map(ctr),mid={x:TT.reduce((q,t)=>q+t.x,0)/TT.length,y:TT.reduce((q,t)=>q+t.y,0)/TT.length};
 const base=Math.atan2(mid.y-A.y,mid.x-A.x),ux=Math.cos(base),uy=Math.sin(base),sg=Math.sign(ux)||1;a.style.zIndex=10;
 tone(220,0,.5,"sine",.06,120);noise(0,.4,.08);
 /* il recule la tête et gonfle les joues, puis se détend en crachant */
 const W=a.animate([{transform:"none"},{transform:`translate(${-ux*10}px,${-uy*10}px) rotate(${-sg*9}deg) scale(1.1,1.06)`,offset:.35},{transform:`translate(${-ux*14}px,${-uy*14}px) rotate(${-sg*12}deg) scale(1.14,1.08)`,offset:.6},{transform:`translate(${ux*12}px,${uy*12}px) rotate(${sg*5}deg) scale(.96)`,offset:.72},{transform:"none"}],{duration:1000});
 try{
  await sl(600);
  const M={x:A.x+ux*A.w*.5,y:A.y+uy*A.h*.5},ang=base*180/PI;
  let half=.3,L=120;for(const T of TT){const d=Math.hypot(T.x-M.x,T.y-M.y);L=Math.max(L,d+70);half=Math.max(half,Math.abs(Math.atan2(T.y-M.y,T.x-M.x)-base)+.22)}
  half=Math.min(half,1.2);const Hh=2*L*Math.tan(half),id="oi"+Math.random().toString(36).slice(2,7);
  tone(120,0,.7,"sawtooth",.12,50);noise(0,.8,.35);shakeScreen(4,500);
  const cone=nEl("",M.x,M.y-Hh/2,L,Hh,"z-index:74;opacity:0;transform-origin:0 50%;filter:blur(1.5px)");
  cone.style.transform=`rotate(${ang}deg)`;
  cone.innerHTML=`<svg viewBox="0 0 ${L} ${Hh}" width="${L}" height="${Hh}" style="display:block;overflow:visible"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".98"/><stop offset=".7" stop-color="#0b0612" stop-opacity=".82"/><stop offset="1" stop-color="#1a0f2a" stop-opacity=".35"/></linearGradient></defs><polygon points="0,${Hh/2} ${L},0 ${L},${Hh}" fill="url(#${id})"/></svg>`;
  done(cone,nA(cone,[{transform:`rotate(${ang}deg) scaleX(.05)`,opacity:0},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:1,offset:.25},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:.95,offset:.65},{transform:`rotate(${ang}deg) scaleX(1.04)`,opacity:0}],{duration:900,easing:"ease-out"}));
  /* nuages et gouttes d'encre propulsés dans le cône */
  for(let i=0;i<22;i++){const f=R(.25,1),an=base+R(-half,half)*.9,d=L*f,sz=R(26,60)*s,P1={x:M.x+Math.cos(an)*d,y:M.y+Math.sin(an)*d},
   e=nEl("",M.x-sz/2,M.y-sz/2,sz,sz,"border-radius:50%;background:radial-gradient(circle,#000 0,#0b0612 55%,transparent 72%);filter:blur(2px);opacity:0;z-index:75");
   done(e,nA(e,[{transform:"translate(0,0) scale(.3)",opacity:0},{opacity:.95,offset:.25},{transform:`translate(${P1.x-M.x}px,${P1.y-M.y}px) scale(1.5)`,opacity:.85,offset:.7},{transform:`translate(${(P1.x-M.x)*1.08}px,${(P1.y-M.y)*1.08+R(10,40)}px) scale(1.9)`,opacity:0}],{duration:R(520,800),delay:i*18,fill:"both",easing:"ease-out"}))}
  await sl(320);
  /* la carte de chaque adversaire est recouverte d'éclaboussures noires */
  TT.forEach((T,i)=>{
   const w=T.w*1.1,h=T.h*1.1,sp=nEl("",T.x-w/2,T.y-h/2,w,h,"z-index:74;opacity:0;transform-origin:50% 0");sp.innerHTML=splat(w,h,s);
   done(sp,nA(sp,[{transform:"scale(.5)",opacity:0},{transform:"scale(1.04)",opacity:1,offset:.12},{transform:"scale(1) translateY(0)",opacity:1,offset:.7},{transform:"scale(1) translateY(10px)",opacity:0}],{duration:1500,easing:"ease-out"}));
   ts[i].animate([{filter:"none"},{filter:"brightness(.45) saturate(.6)",offset:.15},{filter:"brightness(.55) saturate(.7)",offset:.7},{filter:"none"}],{duration:1500});
   nShake(ts[i]);dust(T,"rgba(10,6,18,.85)",6,50*s,800);flash(T,"#3a2a5a",90*s,320);
   for(let k=0;k<6;k++){const sz=R(5,11)*s,e=nEl("",T.x+R(-w*.4,w*.4),T.y-h*.2,sz,sz*1.4,"background:#07060b;border-radius:50% 50% 60% 60%;z-index:75");done(e,nA(e,[{transform:"translateY(0)",opacity:1},{transform:`translateY(${R(40,110)}px)`,opacity:0}],{duration:R(600,1000),delay:k*60,easing:"ease-in"}))}});
  noise(0,.5,.3);tone(100,0,.4,"sawtooth",.1,40);
  await W.finished.catch(()=>{});await sl(900);
 }finally{a.style.zIndex=""}}

/* ---------- Ultime : Rokuto no Waltz ---------- */
function tornadoEl(G,height,w){
 const e=nEl("",G.x-w/2,G.y-height,w,height,"z-index:72;opacity:0;transform-origin:50% 100%"),id="ot"+Math.random().toString(36).slice(2,7);let r="";const N=8;
 for(let i=0;i<N;i++){const f=i/(N-1),ww=w*(.32+.68*f),y=height*(1-f)*.96+height*.02;
  r+=`<ellipse class="ot-r" cx="${w/2}" cy="${y}" rx="${ww/2}" ry="${ww*.09}" fill="none" stroke="${i%2?"#8fd4ff":"#fff"}" stroke-width="${3.5-f*1.4}" stroke-dasharray="${26+i*3} ${14+i*2}" opacity="${.95-f*.25}"/>`}
 e.innerHTML=`<svg viewBox="0 0 ${w} ${height}" width="${w}" height="${height}" style="display:block;overflow:visible"><defs><linearGradient id="${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3a8cff" stop-opacity=".1"/><stop offset=".5" stop-color="#8fd4ff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity=".25"/></linearGradient></defs><polygon points="${w*.34},${height} ${w*.66},${height} ${w},0 0,0" fill="url(#${id})"/>${r}</svg>`;
 return e}
async function otWaltz(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const te=ts[0],T=ctr(te),s=SCL(),dx=T.x-A.x,dy=T.y-A.y,sg=Math.sign(dx)||1,fw=Math.atan2(dy,dx)*180/PI,D0=.78,C2={x:A.x+dx*D0,y:A.y+dy*D0};
 const H=Math.max(110*s,Math.min(T.y-70,230*s));a.style.zIndex=10;
 let cur="none",cardA=null;
 const go=(tf,ms,ease)=>{const prev=cardA;cardA=a.animate([{transform:cur},{transform:tf}],{duration:ms,fill:"forwards",easing:ease||"ease-in-out"});cur=tf;if(prev)try{prev.cancel()}catch(e){}return cardA};
 const els=[],anims=[];let E=null;
 const keep=e=>{els.push(e);return e};
 try{
  /* 1) posture de combat : les six sabres devant lui */
  tone(140,0,.8,"sawtooth",.06,500);noise(0,.5,.08);
  go(`translate(${-Math.cos(fw*PI/180)*8}px,${-Math.sin(fw*PI/180)*8+6}px) scale(1.03,.95)`,420);
  const fan=keep(swords(A,104*s,12*s,A.w*.28,[0,1,2,3,4,5].map(i=>fw+(i-2.5)*9)));
  nA(fan,[{transform:"scale(.4)",opacity:0},{transform:"scale(1)",opacity:1}],{duration:360,fill:"forwards",easing:"cubic-bezier(.2,1.3,.4,1)"});
  nRing(A,"#8fd4ff",2);await sl(580);
  /* 2) il fonce et écarte brutalement ses six lames pour briser la garde */
  tone(250,0,.4,"sawtooth",.09,2400);sfxSwing();
  go(`translate(${dx*D0}px,${dy*D0}px) skewX(${-sg*10}deg) scale(1.06)`,260,"cubic-bezier(.6,0,.9,.5)");
  anims.push(fan.animate([{transform:"translate(0,0)"},{transform:`translate(${dx*D0}px,${dy*D0}px)`}],{duration:260,fill:"forwards",easing:"cubic-bezier(.6,0,.9,.5)"}));
  await sl(270);
  kids(fan).forEach((c,i)=>{const r0=A.w*.28;anims.push(c.animate([{transform:`rotate(${fw+(i-2.5)*9}deg) translateX(${r0}px)`},{transform:`rotate(${fw+(i-2.5)*40}deg) translateX(${r0}px)`}],{duration:170,fill:"forwards",easing:"ease-out"}))});
  tone(1500,0,.2,"triangle",.1,300);noise(0,.15,.25);
  blade(T,0,300*s,10*s,"#ffffff",260);blade(T,90,200*s,8*s,"#8fd4ff",260,30);
  nRing(T,"#ffffff",2.6);flash(T,"#bfe6ff",120*s,300);nShake(te);
  for(let i=0;i<10;i++){const sz=R(8,16)*s,e=nEl("",T.x-sz/2,T.y-sz/2,sz,sz,"background:#e8f3ff;clip-path:polygon(50% 0,100% 100%,0 80%);z-index:75;filter:drop-shadow(0 0 4px #8fd4ff)");
   done(e,nA(e,[{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${R(-130,130)}px,${R(-110,110)}px) rotate(${R(-500,500)}deg)`,opacity:0}],{duration:R(450,750),easing:"ease-out"}))}
  await sl(210);
  /* 3) coup de tête : l'adversaire est projeté dans les airs */
  go(`translate(${dx*(D0+.12)}px,${dy*(D0+.12)-6}px) scale(1.12) rotate(${sg*8}deg)`,130,"ease-out");
  await sl(110);
  tone(80,0,.5,"square",.2,40);noise(0,.35,.35);sfxThwack();shakeScreen(9,420);
  flash({x:T.x,y:T.y-T.h*.15},"#ffffff",170*s,380);nBurst(T,16,100*s);nRing(T,"#ffffff",3);hitFlash(te,"#ffffff");
  E=te.animate([{transform:"none"},{transform:`translateY(${-H}px) rotate(${sg*540}deg) scale(.95)`}],{duration:520,easing:"cubic-bezier(.2,.8,.3,1)",fill:"forwards"});
  nA(fan,[{opacity:1},{opacity:0}],{duration:200,fill:"forwards"});
  await sl(150);go(`translate(${dx*D0}px,${dy*D0}px)`,170);
  await sl(330);
  /* 4) il fait tournoyer ses six sabres au-dessus de sa tête */
  const hy=C2.y-A.h*.6,orb=keep(swords({x:C2.x,y:hy},92*s,11*s,8*s,RING));
  const o1=orb.animate([{transform:"scaleY(.32) rotate(0deg)",opacity:0},{transform:"scaleY(.32) rotate(240deg)",opacity:1,offset:.2},{transform:"scaleY(.32) rotate(1080deg)",opacity:1}],{duration:560,fill:"forwards",easing:"ease-in"});anims.push(o1);
  tone(180,0,.6,"sawtooth",.07,1200);go(`translate(${dx*D0}px,${dy*D0+8}px) scale(1.02,.95)`,260);
  await sl(560);
  /* 5) il bondit sous l'adversaire : tornade de six lames */
  go(`translate(${T.x-A.x}px,${T.y-A.y-70*s}px) scale(1.05)`,210,"ease-out");
  const G={x:T.x,y:T.y+T.h*.42},th=(G.y-(T.y-H))+T.h*.35,tw=keep(tornadoEl(G,th,Math.max(T.w*2.4,170*s)));
  const tint=screenTint("radial-gradient(circle at 50% 55%,rgba(30,70,160,.12),rgba(2,6,24,.82))",1,1500);
  tone(160,0,1.3,"sawtooth",.1,900);noise(0,1.4,.3);
  anims.push(tw.animate([{transform:"scaleY(.05)",opacity:0},{transform:"scaleY(1)",opacity:1,offset:.25},{transform:"scaleY(1)",opacity:1,offset:.85},{transform:"scaleX(1.25)",opacity:0}],{duration:1400,fill:"forwards",easing:"ease-out"}));
  Array.from(tw.querySelectorAll?tw.querySelectorAll(".ot-r"):[]).forEach((el,i)=>{try{anims.push(el.animate([{strokeDashoffset:0},{strokeDashoffset:(i%2?1:-1)*320}],{duration:520+i*40,iterations:Infinity,easing:"linear"}))}catch(e){}});
  [.25,.55,.85].forEach((f,i)=>{const o=keep(swords({x:G.x,y:G.y-th*f},(78+i*10)*s,10*s,(26+f*60)*s,RING));
   anims.push(o.animate([{transform:"scaleY(.28) rotate(0deg)",opacity:0},{transform:"scaleY(.28) rotate(200deg)",opacity:1,offset:.15},{transform:`scaleY(.28) rotate(${(i%2?-1:1)*1800}deg)`,opacity:1,offset:.85},{transform:`scaleY(.28) rotate(${(i%2?-1:1)*2100}deg)`,opacity:0}],{duration:1400,fill:"forwards",easing:"linear"}))});
  orb.remove();
  try{E.cancel()}catch(e){}
  E=te.animate([{transform:`translateY(${-H}px) rotate(${sg*540}deg) scale(.95)`},{transform:`translateY(${-H}px) rotate(${sg*2160}deg) scale(.95)`}],{duration:1250,fill:"forwards",easing:"linear"});
  for(let k=0;k<9;k++)setTimeout(()=>{try{const P1={x:T.x+R(-T.w*.5,T.w*.5),y:T.y-H+R(-T.h*.4,T.h*.4)};flash(P1,"#bfe6ff",60*s,220);blade(P1,R(-70,70),R(130,200)*s,7*s,"#8fd4ff",200);tone(900+R(0,1200),0,.05,"sawtooth",.06,300);if(k%3==0)hitFlash(te,"#8fd4ff")}catch(e){}},200+k*125);
  await sl(1300);
  /* 6) il retombe, six sabres pointés vers l'extérieur ; l'adversaire s'écrase */
  const C3={x:T.x,y:T.y},fin=keep(swords(C3,100*s,12*s,A.w*.3,RING));
  go(`translate(${T.x-A.x}px,${T.y-A.y}px) scale(1.04,.96)`,160,"ease-in");
  nA(fin,[{transform:"scale(.4)",opacity:0},{transform:"scale(1)",opacity:1,offset:.5},{transform:"scale(1)",opacity:1}],{duration:380,fill:"forwards",easing:"cubic-bezier(.2,1.3,.4,1)"});
  try{E.cancel()}catch(e){}
  E=te.animate([{transform:`translateY(${-H}px) rotate(${sg*2160}deg) scale(.95)`},{transform:`translateY(0) rotate(${sg*2160}deg) scale(1.08,.9)`,offset:.82},{transform:`translateY(0) rotate(${sg*2160}deg) scale(1)`}],{duration:340,fill:"forwards",easing:"cubic-bezier(.6,0,1,.6)"});
  await sl(320);
  tone(60,0,.9,"square",.28,22);noise(0,.8,.5);sfxThwack();shakeScreen(14,650);
  screenTint("#ffffff",.55,420);flash(T,"#ffffff",240*s,520);nRing(T,"#ffffff",3.8);nRing(T,"#8fd4ff",4.6);nRing({x:T.x,y:T.y+T.h*.3},"#3a8cff",5);
  nBurst(T,26,150*s);chunks({x:T.x,y:T.y+T.h*.35},18,s);chunks({x:T.x,y:T.y+T.h*.35},8,s,"#8fd4ff");dust({x:T.x,y:T.y+T.h*.4},"rgba(150,160,180,.9)",12,70*s,1000);
  for(let i=0;i<6;i++)blade(T,i*30,330*s,11*s,"#bfe6ff",340);
  hitFlash(te,"#ffffff");
  await sl(620);
  /* 7) retour à sa place */
  nA(fin,[{opacity:1},{opacity:0}],{duration:260,fill:"forwards"});
  go("none",520,"ease-in-out");
  await sl(560);
 }finally{
  try{if(E)E.cancel()}catch(e){}try{if(cardA)cardA.cancel()}catch(e){}anims.forEach(x=>{try{x.cancel()}catch(e){}});
  els.forEach(e=>{try{e.remove()}catch(x){}});a.style.zIndex=""}}

Object.assign(NV,{otSix,otInk,otWaltz});
})();
