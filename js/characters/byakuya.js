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
/* skin « TYBW » (boutique Skins, aussi cher que ceux de Miku et Teto) : autres illustrations (libération, Bankai) et autre vidéo de Bankai */
if(!SKINS.some(k=>k.id=="byakuya-bandeau"))SKINS.push({id:"byakuya-bandeau",name:"Bandeau Écarlate",c:"Byakuya Kuchiki",n:"skByB",p:15000});
if(!SKINS.some(k=>k.id=="byakuya-tybw"))SKINS.push({id:"byakuya-tybw",name:"TYBW",c:"Byakuya Kuchiki",n:"skByT",p:15000});
const tySkin=u=>{try{return!!(window.MKSKIN&&MKSKIN(u,"byakuya-tybw"))}catch(e){return false}};
const bdSkin=u=>{try{return!!(window.MKSKIN&&MKSKIN(u,"byakuya-bandeau"))}catch(e){return false}};
const lg=s=>{if(B)B.log.push(s)},Q=e=>{(B.fr=B.fr||[]).push(e)};
const isBy=u=>!!u&&u.n=="Byakuya Kuchiki"&&!u.isCl;
const DODGE=.3,BLOCK=.4,BUFF=1.15,ART2="by2",ART3="by3",ART2S="by2s",ART2T="by2t",ART2B="by2b",ART3B="by3b",ART3T="by3t",V_BKT="assets/video/byakuya-bankai-tybw.mp4",ART3S="by3s",BK=1.3,BK_WAIT=2,V_BK="assets/video/byakuya-bankai.mp4";

/* ---------- Kit ---------- */
const ST={mh:90,atk:75,spa:92,def:55,sdf:58,spd:85,nd:240};
PS.pby=["Fleur de cerisier","En forme normale uniquement : 30 % de chances d’esquiver. Quand il esquive, il contre aussitôt avec Hadō 31 : Shakkahō (80 % de l’Att. spé sur 1 ennemi). Le contre ne peut se déclencher qu’une fois par tour."];
PS.pby2=["Mur de pétales","En forme libérée, hors terrain Senkei : 40 % de chances d’annuler une attaque reçue grâce à son mur de pétales, puis de contre-attaquer avec Hadō 33 : Sōkatsui (110 % de l’Att. spé, 20 % de chances de brûler). Pendant Senkei, il perd ce mur, son esquive et son contre."];
const DB={k:0,t:"p",nm:"Vitesse fulgurante",pw:P(100),so:1,pre:1,vfx:"byFlash",ds:"Inflige 100 % de l’attaque à 1 ennemi<br>Il se déplace si vite qu’il semble se téléporter devant l’ennemi, puis lui met un coup d’épée."};
const DA={k:1,t:"s",nm:"Byakurai",pw:P(140),pen:.4,cd:2,so:1,pre:1,vfx:"byRai",ds:"Inflige 140 % de l’attaque spéciale à 1 ennemi et ignore 40 % de sa défense spéciale<br>Un puissant rayon de foudre bleu-blanc traverse l’écran."};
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
.skByT{background-image:url(assets/images/skByT.webp);background-size:cover;background-position:58% center}
.${ART2T}{background-image:url(assets/images/byakuya-2-tybw.jpg);background-size:cover;background-position:center 20%}
.${ART3T}{background-image:url(assets/images/byakuya-3-tybw.jpg);background-size:cover;background-position:center 15%}
.skByB{background-image:url(assets/images/skByB.jpg);background-size:cover;background-position:center 20%}
.${ART2B}{background-image:url(assets/images/byakuya-2-bandeau.gif);background-size:cover;background-position:50% center}
.${ART3B}{background-image:url(assets/images/byakuya-3-bandeau.jpg);background-size:cover;background-position:50% 20%}
.${ART2S}{background-image:url(assets/images/byakuya-2-shiny.gif);background-size:cover;background-position:50% center}
.${ART3S}{background-image:url(assets/images/byakuya-3-shiny.gif);background-size:cover;background-position:42% center}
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

/* ---------- Byakurai : grand rayon de foudre bleu-blanc, anneau de choc à l'index, filaments résiduels ---------- */
NV.byRai=async u=>{
 const a=uEl(u),T=tgOf(u,"byRai")[0];if(!a||!T)return;
 const s=SC(),A=ctr(a),P=ctr(T.e),ang=Math.atan2(P.y-A.y,P.x-A.x),ux=Math.cos(ang),uy=Math.sin(ang);
 const F={x:A.x+ux*46*s,y:A.y+uy*46*s},D=Math.hypot(P.x-F.x,P.y-F.y),W=innerWidth,H=innerHeight,L=Math.hypot(W,H),END=1750;
 const R=(a,b)=>a+Math.random()*(b-a),cl=x=>Math.max(0,Math.min(1,x));
 dim(END,"radial-gradient(circle at 50% 55%,#0a1028b0,#02030ce0 90%)");
 a.animate([{transform:"none"},{transform:`translate(${ux*6}px,${uy*6}px)`,offset:.12},{transform:`translate(${-ux*9}px,${-uy*9}px)`,offset:.2},{transform:`translate(${-ux*5}px,${-uy*5}px)`,offset:.68},{transform:"none"}],{duration:END});
 const cv=document.createElement("canvas"),r=Math.min(window.devicePixelRatio||1,1.5);
 cv.width=W*r;cv.height=H*r;cv.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9100";
 document.body.appendChild(cv);const g=cv.getContext("2d");
 const bits=Array.from({length:26},()=>({t:R(280,1100),a:R(0,Math.PI*2),v:R(50,150),l:R(8,24),w:R(2,5)}));
 let zig=[],zt=-99,shot=0,hit=0;
 /* corps du rayon : tête arrondie à la main, s'étend jusqu'à la longueur len */
 const beam=(h,len,col,al,blur)=>{g.save();g.globalAlpha=al;g.fillStyle=col;g.shadowColor="#2f9bff";g.shadowBlur=blur;
  g.beginPath();g.moveTo(0,0);g.bezierCurveTo(4*s,-h*1.1,h*1.1,-h*1.15,h*2,-h);g.lineTo(len,-h*.8);g.lineTo(len,h*.8);g.lineTo(h*2,h);g.bezierCurveTo(h*1.1,h*1.15,4*s,h*1.1,0,0);g.fill();g.restore()};
 const streak=(x,y,len,w,al,col)=>{g.save();g.globalAlpha=al;g.fillStyle=col;g.beginPath();g.moveTo(x,y);g.lineTo(x+len*.35,y-w);g.lineTo(x+len,y);g.lineTo(x+len*.35,y+w);g.fill();g.restore()};
 const line=(pts,w,col,al)=>{g.save();g.globalAlpha=al;g.strokeStyle=col;g.lineWidth=w;g.shadowColor="#48b0ff";g.shadowBlur=10;g.lineJoin="round";g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke();g.restore()};
 const draw=t=>{
  g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,W,H);g.translate(F.x,F.y);g.rotate(ang);
  /* lueur au bout de l'index */
  const core=t<220?cl(t/220):cl((1600-t)/300),rad=(t<220?26:44)*s*(1+.12*Math.sin(t*.06));
  if(core>0){const q=g.createRadialGradient(0,0,0,0,0,rad);q.addColorStop(0,"#fff");q.addColorStop(.35,"#9fe0ff");q.addColorStop(1,"rgba(40,140,255,0)");g.globalAlpha=core;g.fillStyle=q;g.beginPath();g.arc(0,0,rad,0,7);g.fill();g.globalAlpha=1}
  if(t<220){for(let i=0;i<8;i++){const an=i*.8+t*.004,k=1-cl(t/220);line([[Math.cos(an)*70*s*k,Math.sin(an)*70*s*k],[Math.cos(an)*(70*k+14)*s,Math.sin(an)*(70*k+14)*s]],2,"#cfeeff",cl(t/90))}return}
  const grow=cl((t-220)/150),len=L*grow,full=cl((t-300)/90)*cl((1230-t)/260),h=52*s*full*(1+.07*Math.sin(t*.09));
  /* traits de vitesse du départ et le long du rayon */
  if(t<1200)for(let i=0;i<10;i++){const y=(i-4.5)*9*s*(t<330?.6:1.15),x=((t*(1.6+i%3*.4)+i*137)%(L*.8));streak(x,y+Math.sin(i*7+t*.02)*3*s,Math.min(len,(90+i*14)*s),(1.5+i%3)*s,.85*cl((1200-t)/200),i%2?"#fff":"#9fdcff")}
  if(h>1){beam(h*1.3,len,"#1f86ff",.38,30);beam(h,len,"#55bcff",.9,22);beam(h*.68,len,"#c4ecff",.95,8);beam(h*.34,len,"#fff",1,14);
   /* éclairs brisés, redessinés toutes les 60 ms */
   if(t-zt>60){zt=t;zig=[0,1,2].map(()=>{const p=[[10*s,0]];for(let x=R(30,70)*s;x<Math.max(D*2,320*s);x+=R(28,75)*s)p.push([x,R(-1,1)*h*1.15]);return p})}
   zig.forEach((p,i)=>line(p.filter(q=>q[0]<=len),(i?1.5:2.6)*s,"#fff",.95*full))}
  /* anneaux de choc verticaux autour de la main */
  for(const[t0,size]of[[300,62],[420,84],[640,70]]){const k=(t-t0)/430;if(k<0||k>1)continue;
   g.save();g.globalAlpha=1-k;g.strokeStyle="#8fd6ff";g.shadowColor="#2f9bff";g.shadowBlur=12;g.lineWidth=(1-k)*7*s+1;g.beginPath();g.ellipse(14*s,0,(8+size*.28*k)*s,size*(.45+.65*k)*s,0,0,7);g.stroke();g.restore()}
  if(t>320&&t<1350){const v=cl((1350-t)/220)*cl((t-320)/80);line([[12*s,-92*s*v],[18*s,0],[12*s,92*s*v]],4*s,"#6cc8ff",.85*v)}
  /* filaments ondulants après le tir */
  if(t>950){const al=cl((t-950)/180)*cl((1700-t)/300);
   for(let i=0;i<3;i++){const p=[];for(let x=0;x<=L;x+=18)p.push([x,(i-1)*13*s*cl(x/(90*s))+Math.sin(x*.022-t*.018+i*2.1)*(i===1?3:9)*s*cl(x/(120*s))]);
    line(p,(i===1?7:3.5)*s*(1-cl((t-1300)/450)*.6),"#58c2ff",al);if(i===1)line(p,2.4*s,"#fff",al)}}
  /* éclats arrachés */
  for(const b of bits){const k=(t-b.t)/480;if(k<0||k>1)continue;const d=(18+b.v*k)*s,x=Math.cos(b.a)*d,y=Math.sin(b.a)*d;line([[x,y],[x+Math.cos(b.a)*b.l*s,y+Math.sin(b.a)*b.l*s]],b.w*s*(1-k),b.w>3.5?"#fff":"#6cc8ff",1-k)}
  for(const[t0,x,dir]of[[560,.45,-1],[800,.8,1],[1000,.55,-1]]){const k=(t-t0)/520;if(k<0||k>1)continue;const px=D*x+k*90*s,py=dir*(45+90*k)*s;line([[px,py],[px+24*s,py+dir*9*s],[px+33*s,py+dir*5*s],[px+62*s,py+dir*24*s]],6*s*(1-k),"#fff",1-k)}};
 tn(2600,0,.14,"sine",.03,500);
 await new Promise(res=>{const t0=performance.now(),frame=now=>{const t=now-t0;
  if(t>=END){cv.remove();res();return}
  if(!shot&&t>=220){shot=1;nz(0,.7,.4);tn(1500,0,.35,"sawtooth",.1,180);tn(90,0,.6,"sine",.22,45)}
  if(!hit&&t>=400){hit=1;shk(T.z,16,700);
   const red="brightness(1.1) sepia(1) saturate(7) hue-rotate(-50deg)",bx=ux*26*s,by=uy*26*s;
   T.e.animate([{transform:"none",filter:"brightness(3)"},{filter:red,offset:.12},{filter:"brightness(2.4)",offset:.22},{filter:red,offset:.34},{transform:`translate(${bx*.3}px,${by*.3}px)`,filter:"brightness(1.8)",offset:.48},{transform:`translate(${bx}px,${by-34*s}px) rotate(${ux>=0?14:-14}deg)`,filter:"none",offset:.72},{transform:"none",filter:"none"}],{duration:1300})}
  try{draw(t)}catch(e){console.error("[byakuya] byakurai",e);cv.remove();res();return}
  requestAnimationFrame(frame)};requestAnimationFrame(frame)})};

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
 u.artO=bdSkin(u)?ART2B:tySkin(u)?ART2T:u.sh?ART2S:ART2;u.mv[0]={...LB};u.mv[1]={...LA,cd:u.mv[1]&&u.mv[1].cd!=null?u.mv[1].cd:LA.cd};
 u.ps=[...(u.ps||[]).filter(x=>x!=="pby"&&x!=="pby2"),"pby2"];u.fx="🌸 Libération";u.libR=B?B.round:0;u.mv[4]={k:4,t:"s",nm:"Bankai",so:1,sup:1,self:1,fa:"bky",sm:"1×",ds:"Transformation (sans perdre son tour, 1 fois) : Senbonzakura Kageyoshi. Toutes les stats +30 % et nouvelle illustration. Disponible 2 tours après la libération."};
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
  tm=setTimeout(finish,30000);setTimeout(()=>{root.onclick=finish},600)};
 if(MOBILE()&&!inFs()){pr=document.createElement("div");
  pr.style.cssText="position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:14px;padding:24px;text-align:center;background:radial-gradient(circle,#6a1b4d,#000);color:#fff;font:700 clamp(18px,5vw,30px) system-ui,sans-serif";
  pr.innerHTML='<div style="font-size:clamp(44px,13vw,76px)">👆</div><div>Touche l’écran pour lancer le Bankai</div>';
  pr.animate([{opacity:1},{opacity:.55},{opacity:1}],{duration:1200,iterations:Infinity});root.appendChild(pr);
  root.addEventListener("click",go,{once:true});tm=setTimeout(go,9000)}else go()})}
async function scene(root,vid){const q=s=>root.querySelector(s),bg=q(".byb-bg"),tx=q(".byb-t"),sb=q(".byb-s"),fl=q(".byb-f");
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
  await playVideo(root,vid||V_BK);
  await new Promise(r=>{root.animate([{opacity:1},{opacity:0}],{duration:350,fill:"forwards"});setTimeout(r,360)});
 }catch(e){console.error("[byakuya] bankai",e)}
 closeStage(root)}
function bankai(u){if(u.bnk)return;u.bnk=1;u.fst=u.fst||{};for(const k of STK)u.fst[k]=(u.fst[k]||1)*BK;
 u.artO=bdSkin(u)?ART3B:tySkin(u)?ART3T:u.sh?ART3S:ART3;u.fx="🌸 Bankai";u.mv[4]={...u.mv[4],sm:"Utilisé"};
 setForm(u,0);u.ps=[...(u.ps||[]),...["pby3"].filter(x=>!(u.ps||[]).includes(x))];if(B)B.bykOst=u;   /* musique de combat du Bankai (voir miku.js) */
 lg(`🌸 ${u.n} : BANKAI — Senbonzakura Kageyoshi ! Toutes les stats +30 %`);rb()}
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
 try{bankai(u);await (window.SGHUSH||(f=>f()))(()=>scene(st,tySkin(u)?V_BKT:V_BK));rb()}catch(e){console.error("[byakuya] bankai",e);closeStage(st)}finally{if(B===b)b.busy=0;rb()}}
if(typeof btAI=="function"){const _ai=btAI;
 btAI=function(u){if(bkReady(u)&&u.mv[4]){bankai(u);Q({trf:1,fn:()=>(window.SGHUSH||(f=>f()))(()=>scene(openStage(),V_BK))})}return _ai.apply(this,arguments)}}

/* esquive : +30 % */
if(typeof dgc=="function"){const _dgc=dgc;
 dgc=function(d){let v=_dgc.apply(this,arguments);if(isBy(d)&&!d.by1&&!d._nd)v+=DODGE;return Math.min(.85,v)}}

const _hit=hit;
hit=function(a,d,mv){
 /* forme libérée : 40 % de chances d'annuler l'attaque (mur de pétales) puis contre */
 if(B&&isBy(d)&&d.by1&&!d.bkOn&&d.hp>0&&a&&a.side!==d.side&&mv&&!mv.byC&&mv.pw>0&&Math.random()<BLOCK){
  hit.ab=0;hit.crit=0;hit.dg=0;d.fx="🌸 Annulé";(B.byBlk=B.byBlk||new Set()).add(d);
  lg(`🌸 ${d.n} : un mur de pétales annule l’attaque de ${a.n} !`);
  const dd=d,aa=a;Q({fn:()=>wall(dd,aa)});
  if(!dd.bkOn)Q({u:dd,k:3,t:aa,txt:`${dd.n} contre : ${CTR2.nm}`,mvx:{...CTR2}});
  return 0}
 const r=_hit.apply(this,arguments);
 try{if(B&&hit.dg&&isBy(d)&&!d.by1&&!d.bkOn&&d.hp>0&&a&&a.side!==d.side&&mv&&!mv.byC&&d.byCR!==B.round){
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
  if(mv&&mv.bsk&&isBy(u)&&u.hp>0)startField(u);
  if(mv&&mv.once&&isBy(u))u.ikU=1;
  /* Senbonzakura : immobilise 2 tours, puis libération */
  if(mv&&mv.byu&&isBy(u)){
   for(const x of[...(b.ht||[])]){if(!x||x===u||x.hp<=0||x.side===u.side)continue;x.imm=Math.max(x.imm||0,2);x.fx="⛓️ Immobilisé";lg(`⛓️ ${x.n} est emprisonné par les six rayons : immobilisé 2 tours`)}
   if(!u.by1&&u.hp>0){const o=u;Q({fn:()=>(window.SGHUSH||(f=>f()))(async()=>{liberate(o);await libFx(o)})})}}
 }catch(e){console.error("[byakuya] doAct",e)}
 return r};

/* =====================================================================
   BANKAI : Senbonzakura Kageyoshi — nouvelles attaques, terrain Senkei
   ===================================================================== */
PS.pby3=["Kageyoshi","Bankai : toutes les stats +30 %. Ses attaques changent (vagues de pétales, Gokei, Senkei). Quand le terrain Senkei est actif, il perd son esquive, son contre et son mur de pétales et ses attaques deviennent offensives (Ikka senjinka, Hakuteiken)"];
const BBw={k:0,t:"s",nm:"Vagues de pétales",pw:P(70),hits:3,so:1,pre:1,vfx:"byWave",ds:"Inflige 3 coups de 70 % de l’attaque spéciale à 1 ennemi<br>Des vagues de pétales viennent de la gauche, de la droite, puis le percent en ligne droite"};
const BBs={...BBw,nm:"Lames de sakura",vfx:"byWaveS",ds:"Inflige 3 coups de 70 % de l’attaque spéciale à 1 ennemi<br>Terrain Senkei : les pétales sont remplacés par des épées de sakura"};
const BG={k:1,t:"s",nm:"Gokei",pw:P(150),aoe:3,cd:2,so:1,pre:1,vfx:"byGokei",ds:"Inflige 150 % de l’attaque spéciale à 3 ennemis<br>Une sphère de lames les emprisonne puis se referme sur eux<br>Recharge : 2 tours"};
const BS={k:2,t:"s",nm:"Senkei",pw:0,sup:1,self:1,so:1,pre:1,vfx:"bySenkei",bsk:1,ds:"Active le terrain Senkei pendant 3 tours : au début de chacun de ses tours, tous les ennemis subissent 50 % de l’attaque spéciale<br>Ses attaques deviennent Lames de sakura, Ikka senjinka et Hakuteiken<br>Il perd son esquive, son contre et son mur de pétales pendant le terrain<br>La jauge d’ultime est rechargée"};
const IK={k:1,t:"s",nm:"Ikka senjinka",pw:P(350),once:1,so:1,pre:1,vfx:"byIkka",ds:"Inflige 350 % de l’attaque spéciale à 1 ennemi<br>Toutes les épées de Senkei le frappent en même temps<br>1 seule utilisation"};
const HK={k:2,t:"s",nm:"Hakuteiken",pw:P(500),pen:.6,so:1,pre:1,vfx:"byHaku",ds:"Inflige 500 % de l’attaque spéciale à 1 ennemi et ignore 60 % de sa défense<br>Toutes les lames forment une épée blanche, des ailes et un halo"};
const TICK={k:3,t:"s",nm:"Senkei",pw:P(50),aoe:9,so:1,pre:1,vfx:"byTick",byC:1,noTwo:1,chn:1,noCl:1};
const BK_MV=[BBw,BG,BS,BBs,IK,HK];

function setForm(u,field){
 const cd1=u.mv[1]&&u.mv[1].cd!=null?u.mv[1].cd:0;
 if(field){u.mv[0]={...BBs};u.mv[1]={...IK,cd:0};u.mv[2]={...HK};u.cd=0}
 else{u.mv[0]={...BBw};u.mv[1]={...BG,cd:BG.cd};u.mv[2]={...BS}}}
function startField(u){u.bkOn=1;u.bkF=3;u.ikU=0;setForm(u,1);u.ch=u.need;u.fx="⚔️ Senkei";
 lg(`⚔️ ${u.n} déploie le terrain Senkei (3 tours) : il perd son esquive, son contre et son mur de pétales, ses attaques deviennent Lames de sakura, Ikka senjinka et Hakuteiken`);rb()}
function endField(u){if(!u.bkOn)return;u.bkOn=0;u.bkF=0;setForm(u,0);hideField();lg(`⚔️ Le terrain Senkei se dissipe`);rb()}
function fieldAlive(){return!!(B&&!B.over&&[...B.P,...B.E].some(x=>x.hp>0&&x.bkOn))}

/* terrain : anneaux d'épées autour de l'arène (reste affiché tant que Senkei est actif) */
function showField(){let f=document.getElementById("byField");if(f)return;
 f=document.createElement("div");f.id="byField";f.style.cssText="position:fixed;inset:0;z-index:2;pointer-events:none;opacity:0;transition:opacity .8s";
 const W=innerWidth,H=innerHeight,cx=W/2,cy=H/2,rows=[[.5,.42,26,.55],[.7,.58,34,.7],[.92,.74,44,.85]];
 for(const[rx,ry,n,sc]of rows)for(let i=0;i<n;i++){const th=i/n*6.283,x=cx+Math.cos(th)*rx*W*.62,y=cy+Math.sin(th)*ry*H*.62,d=th*180/Math.PI+180,e=document.createElement("div"),L=70*sc*SC();
  e.style.cssText=`position:absolute;left:${x}px;top:${y}px;width:${L}px;height:${Math.max(3,5*sc)}px;margin:${-2*sc}px 0 0 ${-L/2}px;background:linear-gradient(90deg,transparent,#ff8fd0 55%,#fff);box-shadow:0 0 10px #ff8fd0;border-radius:4px;transform:rotate(${d}deg);opacity:${.35+sc*.4}`;
  e.animate([{transform:`rotate(${d}deg) translateX(0)`},{transform:`rotate(${d}deg) translateX(${-10*sc}px)`}],{duration:R(1400,2600),iterations:Infinity,direction:"alternate",delay:-R(0,2000)});f.appendChild(e)}
 document.body.appendChild(f);requestAnimationFrame(()=>{f.style.opacity="1"});
 if(!showField.t)showField.t=setInterval(()=>{if(!fieldAlive())hideField()},700)}
function hideField(){const f=document.getElementById("byField");if(f){f.style.opacity="0";setTimeout(()=>f.remove(),900)}if(showField.t){clearInterval(showField.t);showField.t=0}}

/* ---------- aides ---------- */
const arena=()=>document.querySelector(".cbt");
function shakeScreen(amp,ms){const e=arena();if(!e)return;const k=[{transform:"none"}];for(let i=0;i<10;i++)k.push({transform:`translate(${(i%2?-1:1)*amp*(1-i/11)}px,${(i%3-1)*amp*.5}px)`});k.push({transform:"none"});e.animate(k,{duration:ms||500})}
function blade(p0,p1,o){o=o||{};const L=o.len||44,h=o.h||5,dx=p1.x-p0.x,dy=p1.y-p0.y,ang=Math.atan2(dy,dx)*180/Math.PI,Ln=Math.hypot(dx,dy)||1,nx=-dy/Ln,ny=dx/Ln,arc=o.arc||0,c=o.c||"#ff8fd0";
 return fx(0,0,`width:${L}px;height:${h}px;margin:${-h/2}px 0 0 ${-L/2}px;border-radius:${h}px;background:linear-gradient(90deg,transparent,${c} 55%,#fff);box-shadow:0 0 8px ${c}`,"",
  [{transform:`translate(${p0.x}px,${p0.y}px) rotate(${ang}deg) scaleX(.4)`,opacity:0},
   {transform:`translate(${p0.x+dx*.5+nx*arc}px,${p0.y+dy*.5+ny*arc}px) rotate(${ang}deg) scaleX(1)`,opacity:1,offset:.35},
   {transform:`translate(${p1.x}px,${p1.y}px) rotate(${ang}deg) scaleX(1)`,opacity:o.keep?1:0}],{duration:o.dur||600,delay:o.delay||0,easing:o.ease||"ease-in"})}
function impact(P,z,col,big){const s=SC();glow(P,(big?300:170)*s,col||PINK,700);ring(P,"#fff",(big?260:150)*s,650,0,4,2.2);flash(260,col||"#ffd6e8",big?.6:.3);sparks(P,big?26:12,(big?170:100)*s,700,["#fff",col||PINK]);if(z)shk(z,big?16:9,380);nz(.1,.7,big?.3:.18);tn(big?150:260,0,.4,"sine",.1,big?500:300)}
const lift=(a,s)=>a.animate([{transform:"none"},{transform:`translateY(${-20*s}px)`},{transform:`translateY(${-20*s}px)`},{transform:"none"}],{duration:900,easing:"ease-in-out"});

/* ---------- Bankai base : vagues de pétales (ou d'épées dans le terrain) ---------- */
async function waveFx(u,vfx,sword){const a=uEl(u),T=tgOf(u,vfx)[0];if(!a||!T)return;
 const s=SC(),A=ctr(a),P=ctr(T.e),W=innerWidth,n=lo()?18:44,mk=sword?blade:petal;
 dim(2700,"radial-gradient(circle at 50% 55%,#1a062822,#05050fb0 88%)");tn(500,0,.9,"sine",.05,1600);
 const stream=(x0,arc,t0)=>{for(let i=0;i<n;i++){const p0={x:x0+R(-30,30),y:P.y+R(-120,120)*s},p1={x:P.x+R(-30,30),y:P.y+R(-50,50)};
  mk(p0,p1,{dur:R(700,950),delay:t0+i*14,arc:arc*R(.6,1.3)*s,sz:R(11,18)*s,len:R(34,60)*s,h:R(4,6)*s})}};
 stream(-30,230,0);setTimeout(()=>impact(P,T.z,PINK),820);
 stream(W+30,-230,720);setTimeout(()=>impact(P,T.z,PINK),1540);
 for(let i=0;i<(lo()?30:80);i++){const p0={x:A.x+R(-14,14),y:A.y+R(-14,14)},p1={x:P.x+R(-10,10),y:P.y+R(-10,10)};
  mk(p0,p1,{dur:R(380,520),delay:1440+i*7,arc:R(-12,12),sz:R(14,22)*s,len:R(46,80)*s,h:R(5,7)*s,ease:"ease-in"})}
 setTimeout(()=>{impact(P,T.z,"#ffe0f0",1);shakeScreen(10,420)},2060);
 lift(a,s);await wait(2700)}
NV.byWave=u=>waveFx(u,"byWave",false);NV.byWaveS=u=>waveFx(u,"byWaveS",true);

/* ---------- Gokei : sphère de lames qui se referme ---------- */
NV.byGokei=async u=>{const a=uEl(u),T=tgOf(u,"byGokei");if(!a||!T.length)return;
 const s=SC(),A=ctr(a),R0=(T.length>1?150:190)*s;
 dim(3200,"radial-gradient(circle at 50% 55%,#12062022,#05050fc0 88%)");tn(300,0,1.4,"sine",.05,1800);
 glow(A,200*s,PINK,900);ring(A,"#ffd6e8",150*s,900,0,4,2.6);lift(a,s);
 for(const o of T){const P=ctr(o.e);
  fx(P.x,P.y,`width:${2*R0}px;height:${2*R0}px;border-radius:50%;background:repeating-conic-gradient(from 0deg,#ffb0d8dd 0 1.4deg,transparent 1.4deg 6deg),radial-gradient(circle,#ff9ac810 25%,#ff5fa84a 70%,#ffd6e899 100%);box-shadow:0 0 44px #ff7fb8,inset 0 0 50px #ff7fb8`,"",
   [{transform:at(0,0,.1,0),opacity:0},{transform:at(0,0,1,200),opacity:1,offset:.28},{transform:at(0,0,1,620),opacity:1,offset:.62},{transform:at(0,0,.55,820),opacity:1,offset:.8},{transform:at(0,0,.05,900),opacity:.9,offset:.93},{transform:at(0,0,0,900),opacity:0}],{duration:2300,delay:300,easing:"ease-in-out"});
  const N=lo()?20:46;
  for(let i=0;i<N;i++){const th=i/N*6.283,r=R0*R(.9,1.05),p0={x:P.x+Math.cos(th)*r,y:P.y+Math.sin(th)*r};
   blade(p0,{x:P.x,y:P.y},{dur:420,delay:1650+i*6,len:52*s,h:5*s,ease:"ease-in"})}
  for(let i=0;i<(lo()?10:24);i++){const th=R(0,6.283),r=R0*R(.5,1);const p0={x:P.x+Math.cos(th)*r,y:P.y+Math.sin(th)*r};
   blade(p0,{x:P.x+Math.cos(th+3.14)*r*.3,y:P.y+Math.sin(th+3.14)*r*.3},{dur:520,delay:1900+i*10,len:60*s,h:4*s,c:"#fff"})}
  setTimeout(()=>{glow(P,260*s,"#fff",600);flash(220,"#ffd6e8",.5);shk(o.z,10,300)},2050);
  setTimeout(()=>{impact(P,o.z,PINK,1);for(let i=0;i<(lo()?10:28);i++){const th=R(0,6.283);blade({x:P.x,y:P.y},{x:P.x+Math.cos(th)*R0*1.7,y:P.y+Math.sin(th)*R0*1.7},{dur:650,len:60*s,h:5*s,ease:"ease-out"})}},2330)}
 setTimeout(()=>shakeScreen(20,700),2330);await wait(3200)};

/* ---------- Senkei : naissance du terrain d'épées ---------- */
NV.bySenkei=async u=>{const a=uEl(u);if(!a)return;
 const s=SC(),A=ctr(a),W=innerWidth,H=innerHeight,C={x:W/2,y:H/2};
 dim(4300,"radial-gradient(circle at 50% 55%,#18062a33,#05050fd8 88%)");tn(200,0,3.2,"sine",.05,2400);
 /* le sang touche les lames */
 glow(A,120*s,"#ff3a5a",900);ring(A,"#ff6a80",90*s,900,100,3,2.2);
 fx(A.x,A.y-30*s,`width:9px;height:14px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:#d8142e;box-shadow:0 0 12px #ff4060`,"",[{transform:at(0,0,1,0),opacity:0},{transform:at(0,0,1,0),opacity:1,offset:.2},{transform:at(0,50*s,.8,0),opacity:0}],{duration:800});
 /* pétales en tourbillon qui deviennent des épées */
 for(let i=0;i<(lo()?30:80);i++){const th=R(0,6.283),r0=R(90,260)*s,r1=r0*R(.9,1.5);
  petal({x:C.x+Math.cos(th)*r0,y:C.y+Math.sin(th)*r0},{x:C.x+Math.cos(th+1.6)*r1,y:C.y+Math.sin(th+1.6)*r1},{dur:R(1400,1900),delay:R(300,1100),sz:R(10,17)*s,arc:R(-80,80)*s,ease:"ease-in-out"})}
 flash(500,"#ffd6e8",.55);
 for(const[k,n]of[[.55,22],[.78,30],[1,38]])for(let i=0;i<(lo()?Math.round(n/2):n);i++){const th=i/n*6.283,P1={x:C.x+Math.cos(th)*k*W*.38,y:C.y+Math.sin(th)*k*H*.34};
  blade({x:P1.x-Math.cos(th)*40*s,y:P1.y-Math.sin(th)*40*s},P1,{dur:700,delay:1500+k*500+i*20,len:70*s,h:5*s,keep:1,ease:"ease-out"})}
 setTimeout(()=>{showField();flash(500,"#fff",.7);shakeScreen(8,500)},2900);
 /* l'épée apparaît dans sa paume */
 const sw=fx(A.x,A.y,`width:${160*s}px;height:${6*s}px;margin:${-3*s}px 0 0 0;background:linear-gradient(90deg,#fff,#ff9ad0);box-shadow:0 0 14px #ff8fd0;border-radius:4px;transform-origin:0 50%`,"",
  [{transform:"rotate(-40deg) scaleX(0)",opacity:0},{transform:"rotate(-40deg) scaleX(1)",opacity:1,offset:.25},{transform:"rotate(-40deg) scaleX(1)",opacity:1,offset:.8},{transform:"rotate(-40deg) scaleX(1)",opacity:0}],{duration:1500,delay:2700});
 a.animate([{filter:"none"},{filter:"brightness(1.7) drop-shadow(0 0 20px #ff9ac8)",offset:.5},{filter:"none"}],{duration:2000,delay:1500});
 await wait(4300)};

/* ---------- Ikka senjinka : toutes les épées sur une cible ---------- */
NV.byIkka=async u=>{const a=uEl(u),T=tgOf(u,"byIkka")[0];if(!a||!T)return;
 const s=SC(),A=ctr(a),P=ctr(T.e),ang=Math.atan2(P.y-A.y,P.x-A.x),N=lo()?40:110;
 dim(3000,"radial-gradient(circle at 50% 55%,#12062022,#05050fc0 88%)");tn(400,0,1.6,"sine",.05,2000);
 glow(A,240*s,"#fff",900);
 const B1=[];
 /* les lames brillent autour de lui, pivotent vers la cible et s'immobilisent */
 for(let i=0;i<N;i++){const th=i/N*6.283,r=R(120,300)*s,p={x:A.x+Math.cos(th)*r,y:A.y+Math.sin(th)*r*.7-40*s},d0=th*180/Math.PI,d1=ang*180/Math.PI,L=64*s,h=5*s;
  const e=fx(0,0,`width:${L}px;height:${h}px;margin:${-h/2}px 0 0 ${-L/2}px;background:linear-gradient(90deg,transparent,#ff8fd0 55%,#fff);box-shadow:0 0 10px #ff8fd0;border-radius:4px`,"",
   [{transform:`translate(${p.x}px,${p.y}px) rotate(${d0}deg) scaleX(.2)`,opacity:0,filter:"brightness(1)"},
    {transform:`translate(${p.x}px,${p.y}px) rotate(${d0}deg) scaleX(1)`,opacity:1,filter:"brightness(1.4)",offset:.2},
    {transform:`translate(${p.x}px,${p.y}px) rotate(${d0}deg) scaleX(1)`,opacity:1,filter:"brightness(3)",offset:.42},
    {transform:`translate(${p.x}px,${p.y}px) rotate(${d1}deg) scaleX(1)`,opacity:1,filter:"brightness(3)",offset:.58},
    {transform:`translate(${p.x}px,${p.y}px) rotate(${d1}deg) scaleX(1)`,opacity:1,filter:"brightness(3)",offset:.7},
    {transform:`translate(${P.x+R(-20,20)}px,${P.y+R(-20,20)}px) rotate(${d1}deg) scaleX(2.2)`,opacity:1,filter:"brightness(3)",offset:.82},
    {transform:`translate(${P.x}px,${P.y}px) rotate(${d1}deg) scaleX(2.2)`,opacity:0}],{duration:2000,delay:i*4,easing:"ease-in-out"})}
 for(let i=0;i<18;i++)ring(A,"#ffd6e8",(80+i*10)*s,700,300+i*40,2,1.8);
 setTimeout(()=>{impact(P,T.z,"#fff",1);glow(P,420*s,PINK,900);ring(P,PINK,380*s,900,100,6,2.6);shakeScreen(22,750)},1700);
 setTimeout(()=>{for(let i=0;i<(lo()?14:40);i++){const th=R(0,6.283);blade(P,{x:P.x+Math.cos(th)*260*s,y:P.y+Math.sin(th)*260*s},{dur:700,len:70*s,h:5*s,ease:"ease-out"})}},1760);
 await wait(3000)};

/* ---------- Hakuteiken : l'épée blanche, les ailes et le halo ---------- */
NV.byHaku=async u=>{const a=uEl(u),T=tgOf(u,"byHaku")[0];if(!a||!T)return;
 const s=SC(),A=ctr(a),P=ctr(T.e),dx=P.x-A.x,dy=P.y-A.y,HX=dx*.85,HY=dy*.85,sg=Math.sign(dx)||1,W=innerWidth,H=innerHeight,prevZ=a.style.zIndex;
 a.style.zIndex=10;
 dim(4600,"radial-gradient(circle at 50% 55%,#0a0a2a44,#02020ad8 88%)");tn(160,0,4,"sine",.05,3000);
 /* 1) toutes les lames viennent vers lui et se défont en pétales */
 for(let i=0;i<(lo()?24:70);i++){const th=R(0,6.283),r=Math.max(W,H)*R(.3,.55),p0={x:W/2+Math.cos(th)*r,y:H/2+Math.sin(th)*r*.7};
  blade(p0,{x:A.x,y:A.y},{dur:R(800,1100),delay:R(0,700),len:R(50,80)*s,h:5*s,ease:"ease-in"});
  petal({x:A.x+R(-40,40),y:A.y+R(-40,40)},{x:A.x,y:A.y},{dur:R(700,900),delay:R(800,1400),sz:R(10,16)*s,arc:R(-60,60)*s})}
 glow(A,500*s,"#fff",1800,900);setTimeout(()=>flash(900,"#fff",.9),1500);
 /* 2) ailes, halo et aura d'oiseau */
 const g=document.createElement("div");g.className="byfx";g.style.cssText=`left:${A.x}px;top:${A.y}px;opacity:0;transform:scale(.2)`;
 const wing=(sc,op)=>{for(const sd of[-1,1])for(let i=0;i<11;i++){const f=document.createElement("div"),L=(150-i*6)*s*sc,ag=sd>0?-80+i*9:-100-i*9+0;
  f.style.cssText=`position:absolute;left:${sd*6*s}px;top:${-18*s}px;width:${L}px;height:${(20-i*.8)*s*sc}px;transform-origin:${sd>0?"0":"100%"} 50%;margin-left:${sd>0?0:-L}px;transform:rotate(${sd>0?ag:ag+180}deg);background:linear-gradient(${sd>0?90:270}deg,#fff,#cfe6ff00);border-radius:${sd>0?"0 100% 100% 0":"100% 0 0 100%"};box-shadow:0 0 14px #fff;opacity:${op}`;g.appendChild(f)}};
 wing(1,.95);wing(1.9,.28);
 const halo=document.createElement("div");halo.style.cssText=`position:absolute;left:${-62*s}px;top:${-128*s}px;width:${124*s}px;height:${124*s}px;border-radius:50%;border:${5*s}px solid #fff;box-shadow:0 0 24px #fff,inset 0 0 24px #fff`;g.appendChild(halo);
 const halo2=halo.cloneNode();halo2.style.cssText+=`;transform:scale(1.25);border-width:${2*s}px;opacity:.7`;g.appendChild(halo2);
 const aura=document.createElement("div");aura.style.cssText=`position:absolute;left:${-90*s}px;top:${-120*s}px;width:${180*s}px;height:${230*s}px;border-radius:50% 50% 45% 45%;background:radial-gradient(#fff9,#cfe6ff44 60%,transparent 75%);filter:blur(5px)`;g.appendChild(aura);
 document.body.appendChild(g);
 g.animate([{opacity:0,transform:"scale(.2)"},{opacity:1,transform:"scale(1)"}],{duration:900,delay:1500,fill:"forwards",easing:"ease-out"});
 ring(A,"#fff",300*s,900,1500,5,3);
 /* 3) épée blanche dans la main */
 const sw=fx(A.x,A.y,`width:${190*s}px;height:${8*s}px;margin:${-4*s}px 0 0 0;background:linear-gradient(90deg,#fff,#dff0ff);box-shadow:0 0 22px #fff,0 0 50px #bfe0ff;border-radius:4px;transform-origin:0 50%`,"",
  [{transform:`rotate(${sg>0?-50:-130}deg) scaleX(0)`,opacity:0},{transform:`rotate(${sg>0?-50:-130}deg) scaleX(1)`,opacity:1,offset:.2},{transform:`rotate(${sg>0?-50:-130}deg) scaleX(1)`,opacity:1,offset:1}],{duration:2000,delay:1700,fill:"forwards"});
 /* 4) il s'envole et fonce sur la cible, ailes comprises */
 const tr=(x,y)=>`translate(${x}px,${y}px)`,KF=[{transform:"none",offset:0},{transform:tr(0,-30*s),offset:.12},{transform:tr(0,-30*s),offset:.3},{transform:tr(dx*.3,dy*.3-30*s),opacity:1,offset:.38},{transform:tr(HX,HY),opacity:1,offset:.46},{transform:tr(HX+sg*14,HY),offset:.56},{transform:tr(HX,HY),offset:.7},{transform:tr(0,0),offset:1}];
 const D0=2700,DU=1600;
 a.animate(KF,{duration:DU,delay:D0,easing:"ease-in-out"});
 g.animate(KF.map(f=>({...f,transform:f.transform==="none"?"scale(1)":f.transform+" scale(1)"})),{duration:DU,delay:D0,easing:"ease-in-out"});
 sw.animate(KF.map(f=>({transform:f.transform,offset:f.offset})),{duration:DU,delay:D0,easing:"ease-in-out"});
 for(let i=0;i<(lo()?10:26);i++)ghost(a,"#fff");
 /* 5) coup d'épée */
 const hit0=D0+DU*.42;
 setTimeout(()=>{bar({x:P.x-130*s*sg,y:P.y-130*s},45*(sg>0?1:-1)+(sg>0?0:180)-0,300*s,12*s,"linear-gradient(90deg,transparent,#fff 40%,#fff)","0 0 24px #fff,0 0 50px #bfe0ff",
   [{transform:"rotate(45deg) scaleX(0)",opacity:1},{transform:"rotate(45deg) scaleX(1)",opacity:1,offset:.4},{transform:"rotate(45deg) scaleX(1)",opacity:0}],{duration:420});
  impact(P,T.z,"#fff",1);glow(P,520*s,"#fff",900);ring(P,"#fff",460*s,900,80,7,2.8);ring(P,"#bfe0ff",360*s,900,220,4,3);shakeScreen(26,800);
  for(let i=0;i<14;i++)bar({x:P.x,y:P.y},R(0,360),R(160,360)*s,R(3,7)*s,"linear-gradient(90deg,#fff,transparent)","0 0 10px #fff",[{transform:`rotate(0deg) scaleX(0)`,opacity:1},{transform:`rotate(0deg) scaleX(1)`,opacity:0}],{duration:700})},hit0);
 setTimeout(()=>{g.animate([{opacity:1},{opacity:0}],{duration:600,fill:"forwards"}).onfinish=()=>g.remove()},D0+DU-200);
 await wait(D0+DU+200);a.style.zIndex=prevZ};

/* ---------- Senkei : chaque tour, des épées du terrain découpent tous les ennemis ---------- */
NV.byTick=async u=>{const T=tgOf(u,"byTick");if(!T.length)return;const s=SC(),W=innerWidth;
 tn(700,0,.3,"sine",.05,600);
 for(const o of T){const P=ctr(o.e);
  for(let i=0;i<(lo()?4:9);i++){const p0={x:R(0,W),y:R(-30,innerHeight*.4)<0?-30:R(0,innerHeight*.3)},p1={x:P.x+R(-26,26),y:P.y+R(-40,40)};
   blade(p0,p1,{dur:R(380,520),delay:i*70,len:60*s,h:5*s,ease:"ease-in"})}
  setTimeout(()=>{impact(P,o.z,PINK);bar({x:P.x-60*s,y:P.y-60*s},45,150*s,5*s,"linear-gradient(90deg,transparent,#fff)","0 0 12px #fff",[{transform:"rotate(45deg) scaleX(0)",opacity:1},{transform:"rotate(45deg) scaleX(1)",opacity:0}],{duration:300})},560)}
 await wait(1300)};

if(typeof av=="function"){const _av2=av;
 av=function(u){const a=_av2.apply(this,arguments);if(isBy(u)&&u.mv&&u.mv[1]&&u.mv[1].once&&u.ikU){const i=a.indexOf(1);if(i>=0)a.splice(i,1)}return a}}
/* terrain Senkei : au début de chaque tour de Byakuya, 50 % de l'attaque spéciale à tous les ennemis ; fin après 3 tours */
if(typeof duoCheck=="function"){const _dc=duoCheck;
 duoCheck=async function(b){const r=await _dc.apply(this,arguments);
  try{const u=b&&b.cur;if(u&&isBy(u)&&u.bkOn&&u.hp>0&&!b.over&&B===b){
   if(u.bkF<=0)endField(u);
   else{u.bkF--;const F=FO(u).filter(x=>x.hp>0);
    if(F.length){lg(`⚔️ Senkei : les épées du terrain découpent tous les ennemis (${u.bkF} tour${u.bkF>1?"s":""} restant${u.bkF>1?"s":""})`);
     Q({u,k:3,t:F[0],txt:`${u.n} : terrain Senkei`,mvx:{...TICK}});rb();await kzChain();if(B!==b)return r;rb()}}}}
  catch(e){console.error("[byakuya] terrain",e)}
  return r}}

/* aperçu des formes dans la fiche (js/ui/form-view.js) : chaque forme est appliquée à la suite sur une copie */
(window.FORMVIEW=window.FORMVIEW||{})["Byakuya Kuchiki"]=[
 {n:"Libération",apply:P=>liberate(P)},{n:"Bankai",apply:P=>{P.libR=-9;bankai(P)}},{n:"Terrain Senkei",apply:P=>startField(P)}];
window.BYK={wall,libFx,liberate,bankai,bkReady,scene,openStage,startField,endField,showField,hideField,BK_MV};
})();
