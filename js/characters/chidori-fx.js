/* =====================================================================
   CHIDORI — ultime de Sasuke Uchiha (LR, booster Permanent) : renommage + animation
   Chargé APRÈS game.js et booster-permanent.js (voir la liste FILES de accounts.js).
   Ce fichier ne change AUCUNE statistique ni dégât : il renomme l'ultime « Chidori »
   et lui branche une animation (NV.chidori). Les attaques de base / avancée restent celles
   générées automatiquement en attendant les vraies attaques de Sasuke.
   L'illustration de la carte n'est jamais redessinée : c'est l'élément de combat lui-même qui bouge,
   tous les effets (éclairs, traînée, flash, particules) sont dessinés sur un calque canvas par-dessus.

   Chronologie (~4,6 s, réglable dans l'objet T, en secondes) :
     0.0 – 1.25  la scène s'assombrit, la carte se penche, une boule d'éclairs bleu électrique / blancs grossit côté main,
                 des dizaines de petits éclairs ramifiés crépitent dans toutes les directions + cris d'oiseaux de plus en plus nombreux
     1.25 – 1.8  la carte fonce sur la cible, longue traînée de foudre cyan et blanche + petites décharges qui parcourent l'écran
     ~1.7        IMPACT : flash blanc, onde de choc, arcs électriques géants dans toutes les directions, étincelles
     1.8 – 3.1   la carte termine derrière la cible, la main crépite encore puis l'électricité s'éteint doucement
     3.1 – 4.6   la carte revient à sa place, il ne reste que des particules bleues qui flottent
   Le mode « réduction des animations » du système divise les particules par 2 et supprime les secousses.
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||!NV||typeof mkU0!="function")return;
const NAME="Sasuke Uchiha",VFX="chidori";

/* ---------- 1) L'ultime de Sasuke LR s'appelle « Chidori » et utilise l'animation ci-dessous ---------- */
const mkU0prev=mkU0;
mkU0=function(c,side,sh){
 const u=mkU0prev.apply(this,arguments);
 if(u&&u.n==NAME&&u.mv&&u.mv[2]){const m=u.mv[2];m.nm="Chidori";m.vfx=VFX;m.pre=1}
 return u};

/* ---------- 2) Animation ---------- */
const css=document.createElement("style");
css.textContent=`.chs{position:fixed;inset:0;z-index:75;pointer-events:none;overflow:hidden}
.chs canvas{position:absolute;inset:0;width:100%;height:100%}`;
document.head.appendChild(css);

const T={D0:1.25,D1:1.85,R0:3.15,R1:3.7,END:4.6};

NV.chidori=async function(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const W=innerWidth,H=innerHeight,TAU=Math.PI*2,R=(x,y)=>x+Math.random()*(y-x);
 const lo=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches),N=n=>Math.max(1,Math.round(n*(lo?.5:W<600?.7:1)));
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-clamp(x),3),sm=x=>{x=clamp(x);return x*x*(3-2*x)};
 const T0=ctr(ts[0]),Tg={x:Math.min(W-30,Math.max(30,T0.x)),y:Math.min(H*.88,Math.max(H*.12,T0.y))};
 const mn=Math.min(W,H),SC=Math.max(.6,Math.min(1.35,mn/640)),Rm=Math.hypot(W,H)*.8;

 /* ---------- trajectoire : la carte traverse la cible et finit derrière elle ---------- */
 let dx0=Tg.x-A.x,dy0=Tg.y-A.y,dist0=Math.hypot(dx0,dy0);
 const sgn=Math.sign(dx0)||1;
 if(dist0<8){dx0=sgn;dy0=0;dist0=1}
 const ux=dx0/dist0,uy=dy0/dist0,over=T0.w*.75+30;
 const E={x:Math.min(W-A.w/2-8,Math.max(A.w/2+8,Tg.x+ux*over)),y:Math.min(H-A.h/2-8,Math.max(A.h/2+8,Tg.y+uy*over))};
 const dx=E.x-A.x,dy=E.y-A.y,distE=Math.hypot(dx,dy)||1;
 const f=Math.min(.95,Math.max(.4,dist0/distE)),TH=T.D0+(T.D1-T.D0)*Math.sqrt(f);   /* instant du contact */

 /* ---------- calque ---------- */
 const root=document.createElement("div");root.className="chs";
 const cv=document.createElement("canvas"),dpr=Math.min(window.devicePixelRatio||1,W<600?1.5:2);cv.width=W*dpr;cv.height=H*dpr;
 root.appendChild(cv);document.body.appendChild(root);
 const g=cv.getContext("2d");g.setTransform(dpr,0,0,dpr,0,0);
 const sprite=(c0,c1)=>{const s=document.createElement("canvas");s.width=s.height=64;const x=s.getContext("2d"),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,c0);gr.addColorStop(.3,c1);gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(0,0,64,64);return s};
 const CY=sprite("#f2ffff","rgba(60,215,255,.75)"),EB=sprite("#eef3ff","rgba(40,110,255,.75)"),WH=sprite("#fff","rgba(215,245,255,.6)");
 const dot=(s,x,y,r,al)=>{if(al<=.003||r<=0)return;g.globalAlpha=Math.min(1,al);g.drawImage(s,x-r,y-r,r*2,r*2)};
 const starP=(x,y,s,al,rot,col)=>{if(al<=.01)return;dot(col||WH,x,y,s*1.6,al*.5);g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=Math.min(1,al);g.fillStyle="#fff";g.beginPath();
  g.moveTo(0,-s);g.lineTo(s*.16,-s*.16);g.lineTo(s,0);g.lineTo(s*.16,s*.16);g.lineTo(0,s);g.lineTo(-s*.16,s*.16);g.lineTo(-s,0);g.lineTo(-s*.16,-s*.16);g.closePath();g.fill();g.restore()};

 /* ---------- éclairs ramifiés : déplacement du point milieu + branches ---------- */
 function bolt(x1,y1,x2,y2,off,out,cls,depth){
  let pts=[[x1,y1],[x2,y2]],d=off;
  for(let it=0;it<4;it++){const np=[pts[0]];for(let i=1;i<pts.length;i++){const p=pts[i-1],q=pts[i],L=Math.hypot(q[0]-p[0],q[1]-p[1])||1,nx=-(q[1]-p[1])/L,ny=(q[0]-p[0])/L,o=(Math.random()-.5)*d;np.push([(p[0]+q[0])/2+nx*o,(p[1]+q[1])/2+ny*o],q)}pts=np;d*=.55}
  out[cls].push(pts);
  if(depth>0){const L=Math.hypot(x2-x1,y2-y1),an=Math.atan2(y2-y1,x2-x1);
   for(let i=2;i<pts.length-2;i+=3+(Math.random()*3|0)){if(Math.random()<.55){const a2=an+(Math.random()<.5?-1:1)*R(.4,1.1),l2=L*R(.15,.38);
    bolt(pts[i][0],pts[i][1],pts[i][0]+Math.cos(a2)*l2,pts[i][1]+Math.sin(a2)*l2,off*.5,out,1,depth-1)}}}}
 function strokeBolts(out,al,sw){
  g.lineCap="round";g.lineJoin="round";
  for(const[w0,c]of [[5.5,"rgba(30,110,255,.22)"],[2.6,"rgba(80,205,255,.5)"],[1.1,"rgba(200,248,255,.95)"],[.45,"#fff"]])
   for(let cl=0;cl<2;cl++){const arr=out[cl];if(!arr.length)continue;g.globalAlpha=Math.min(1,al);g.strokeStyle=c;g.lineWidth=Math.max(.6,w0*sw*(cl?.55:1));g.beginPath();
    for(const p of arr){g.moveTo(p[0][0],p[0][1]);for(let i=1;i<p.length;i++)g.lineTo(p[i][0],p[i][1])}g.stroke()}}

 /* ---------- mouvements de la carte (l'élément de combat lui-même) ---------- */
 function pose(t){
  let x=0,y=0,rot=0,sk=0,sc=1;
  if(t<T.D0){const q=sm(t/T.D0);x=-ux*12*q+Math.sin(t*95)*1.3*q;y=-uy*12*q+Math.cos(t*83)*1.1*q;rot=sgn*5*q;sc=1+.035*q}
  else if(t<T.D1){const q=(t-T.D0)/(T.D1-T.D0),e=q*q;x=-ux*12*(1-e)+dx*e;y=-uy*12*(1-e)+dy*e;rot=sgn*(5+7*q);sk=-sgn*16*Math.sin(Math.min(1,q)*Math.PI*.8);sc=1.035+.035*q}
  else if(t<T.R0){const s1=sm((t-T.D1)/.4),tr=1-sm((t-T.D1)/1.0);x=dx+Math.sin(t*90)*1.6*tr;y=dy+Math.cos(t*77)*1.2*tr;rot=sgn*(12-6*s1);sk=-sgn*9.4*(1-sm((t-T.D1)/.15));sc=1.07-.05*s1}
  else if(t<T.R1){const q=sm((t-T.R0)/(T.R1-T.R0));x=dx*(1-q);y=dy*(1-q);rot=sgn*6*(1-q);sc=1.02-.02*q}
  return `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) skewX(${sk.toFixed(2)}deg) scale(${sc.toFixed(3)})`}
 const kf=[];for(let t=0;t<=T.R1+.001;t+=.04)kf.push({transform:pose(t),offset:Math.min(1,t/T.R1)});kf[kf.length-1].offset=1;
 const fk=[{filter:"none",offset:0},{filter:"brightness(1.15) drop-shadow(0 0 8px #4aa8ff)",offset:T.D0*.5/T.R1},{filter:"brightness(1.4) drop-shadow(0 0 16px #8fe3ff)",offset:T.D0/T.R1},
  {filter:"brightness(1.25) drop-shadow(0 0 12px #4aa8ff)",offset:T.R0/T.R1},{filter:"none",offset:1}];
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 const mvA=a.animate(kf,{duration:T.R1*1000,easing:"linear",fill:"forwards"});
 const fxA=a.animate(fk,{duration:T.R1*1000,easing:"linear"});

 /* ---------- particules ---------- */
 const sparks=Array.from({length:N(120)},()=>({a:R(0,TAU),v:R(.15,1),s:R(4,13),r:R(0,TAU),c:Math.random()<.5?WH:CY}));
 const resid=Array.from({length:N(80)},()=>({x:Tg.x+R(-1,1)*T0.w*.8,y:Tg.y+R(-.8,.8)*T0.h*.8,vx:R(-14,14),vy:-R(10,55),s:R(2,6),t0:R(0,1.4),c:Math.random()<.4?WH:CY}));
 const handDrip=Array.from({length:N(34)},()=>({t0:R(T.D1,T.R0),vx:R(-20,20),vy:R(-60,-10),s:R(1.5,4),ph:R(0,TAU)}));

 /* ---------- éclairs recalculés ~22 fois par seconde (effet de crépitement) ---------- */
 let hb=[[],[]],tb=[[],[]],bb=[[],[]];
 const handI=t=>t<T.D0?sm(t/T.D0):t<TH?1:(.2+.8*(1-sm((t-TH)/.5)))*(1-sm((t-T.R0)/.6));
 function regen(t,c,hand,hI,hist){
  hb=[[],[]];tb=[[],[]];bb=[[],[]];
  if(hI>.02){
   const n=N(4+16*hI);
   for(let i=0;i<n;i++){const an=R(0,TAU),l=R(18,70)*SC*(.4+hI);bolt(hand.x,hand.y,hand.x+Math.cos(an)*l,hand.y+Math.sin(an)*l,l*.35,hb,0,1)}
   const m=Math.round(1+4*hI);
   for(let i=0;i<m;i++){const an=R(0,TAU),l=R(90,230)*SC*hI;bolt(hand.x,hand.y,hand.x+Math.cos(an)*l,hand.y+Math.sin(an)*l,l*.3,hb,0,2)}
   if(hI>.4)for(let i=0;i<N(3);i++)bolt(hand.x,hand.y,c.x+R(-.5,.5)*c.w,c.y+R(-.5,.5)*c.h,c.w*.12,hb,1,0)}
  if(hist.length>1){
   for(const lane of[-1,0,1]){const off=lane*c.h*.12;
    for(let i=1;i<hist.length;i++){const p=hist[i-1],q=hist[i];bolt(p.x-uy*off,p.y+ux*off,q.x-uy*off,q.y+ux*off,Math.max(10,SC*24),tb,0,0)}}
   for(let i=0;i<N(8);i++){const p=hist[(Math.random()*hist.length)|0],an=R(0,TAU),l=R(60,200)*SC;bolt(p.x,p.y,p.x+Math.cos(an)*l,p.y+Math.sin(an)*l,l*.3,tb,0,1)}}
  const k=t-TH;
  if(k>=0&&k<1.4){const grow=ease(k/.16);
   for(let i=0;i<N(24);i++){const an=i/N(24)*TAU+R(-.15,.15),len=Rm*R(.3,.75)*grow;bolt(Tg.x,Tg.y,Tg.x+Math.cos(an)*len,Tg.y+Math.sin(an)*len,len*.18,bb,0,2)}}}

 /* ---------- boucle ---------- */
 let last={x:A.x,y:A.y,w:A.w,h:A.h},lt=performance.now(),tick=0;const t0=lt,hist=[];
 const done=new Promise(res=>{
  function frame(now){
   const t=(now-t0)/1000;lt=now;
   if(t>T.END||!root.isConnected){res();return}
   if(a.isConnected){const c0=ctr(a);if(c0.w)last=c0}
   const c=last,hand={x:c.x+sgn*c.w*.3,y:c.y+c.h*.02},hI=handI(t),k=t-TH,endF=1-sm((t-(T.END-.6))/.6);
   if(t>=T.D0-.02&&t<=T.D1+.3)hist.push({x:c.x,y:c.y,t});
   while(hist.length&&t-hist[0].t>.32)hist.shift();
   if(now-tick>45){tick=now;regen(t,c,hand,hI,hist)}
   g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);g.globalCompositeOperation="source-over";g.globalAlpha=1;

   /* fond sombre (la carte de Sasuke reste lumineuse, on la « découpe » de l'assombrissement) */
   const dimA=sm(t/.45)*(1-sm((t-TH)/.25))*.75;
   if(dimA>.01){g.save();g.beginPath();g.rect(0,0,W,H);g.rect(c.x-c.w/2-2,c.y-c.h/2-2,c.w+4,c.h+4);g.clip("evenodd");
    const rg=g.createRadialGradient(c.x,c.y,c.w*.6,c.x,c.y,Math.max(W,H)*.8);rg.addColorStop(0,"rgba(2,8,40,.15)");rg.addColorStop(.4,"rgba(2,8,40,.55)");rg.addColorStop(1,"rgba(1,3,18,.9)");
    g.globalAlpha=dimA;g.fillStyle=rg;g.fillRect(0,0,W,H);g.restore()}
   g.globalCompositeOperation="lighter";

   /* aura dans la paume + éclairs autour de la main */
   if(hI>.01){const pulse=1+.12*Math.sin(t*38)+.06*Math.sin(t*61),r=(12+46*hI)*SC*pulse;
    dot(EB,c.x+sgn*c.w*.18,c.y+c.h*.02,c.w*.7,.35*hI*(.8+.2*Math.sin(t*30)));
    dot(EB,hand.x,hand.y,r*2.6,.5*hI);dot(CY,hand.x,hand.y,r*1.5,.8*hI);dot(WH,hand.x,hand.y,r*.7,.95*hI);
    strokeBolts(hb,clamp(hI*1.1)*(.78+.22*Math.sin(t*90)),SC*1.15)}
   /* étincelles qui s'échappent de la main pendant le crépitement final */
   for(const d of handDrip){const q=t-d.t0;if(q<0||q>1.1)continue;dot(CY,hand.x+d.vx*q+Math.sin(q*9+d.ph)*4,hand.y+d.vy*q+q*q*60,d.s*SC,(1-q/1.1)*.8*clamp(hI*3))}
   /* traînée de foudre pendant la charge */
   if(hist.length>1){
    for(let i=1;i<hist.length;i++){const p=hist[i-1],q=hist[i],ag=Math.max(0,1-(t-q.t)/.32),fr=i/hist.length;g.lineCap="round";
     g.globalAlpha=ag*.55;g.lineWidth=(8+fr*c.h*.2)*SC;g.strokeStyle="rgba(60,190,255,1)";g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke();
     g.globalAlpha=ag*.9;g.lineWidth=(3+fr*c.h*.06)*SC;g.strokeStyle="#fff";g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()}
    strokeBolts(tb,clamp(1-(t-T.D1)/.3),SC*1.25)}

   /* ---- IMPACT ---- */
   if(k>=0){
    const A0=k<.2?1:1-sm((k-.2)/.9);
    if(A0>0){const gw=ease(k/.35),rg=g.createRadialGradient(Tg.x,Tg.y,0,Tg.x,Tg.y,Math.max(8,Rm*gw));
     rg.addColorStop(0,`rgba(255,255,255,${A0})`);rg.addColorStop(.3,`rgba(215,248,255,${A0*.9})`);rg.addColorStop(.6,`rgba(70,200,255,${A0*.6})`);rg.addColorStop(.85,`rgba(30,110,255,${A0*.3})`);rg.addColorStop(1,"rgba(20,70,230,0)");
     g.globalAlpha=1;g.fillStyle=rg;g.fillRect(0,0,W,H)}
    const fa=k<.06?k/.06:1-sm((k-.06)/.5);if(fa>0){g.globalAlpha=fa*.95;g.fillStyle="#fff";g.fillRect(0,0,W,H)}
    if(k<1.4)strokeBolts(bb,k<.9?1:1-(k-.9)/.5,SC*1.9);
    [[0,"#fff",34],[.1,"#7fe9ff",24],[.22,"#3d8bff",16]].forEach(rg=>{const q=(k-rg[0])/1.0;if(q<=0||q>=1)return;g.globalAlpha=1-q;g.lineWidth=rg[2]*(1-q)*SC+2;g.strokeStyle=rg[1];g.beginPath();g.arc(Tg.x,Tg.y,Rm*.85*ease(q),0,TAU);g.stroke()});
    if(k<1.5)for(const s of sparks){const q=ease(k/1.5),d=s.v*Rm*.75*q;starP(Tg.x+Math.cos(s.a)*d,Tg.y+Math.sin(s.a)*d,s.s*SC*(1-q*.4),(1-k/1.5)*.95,s.r+k*3,s.c)}
    for(const p of resid){const q=k-.4-p.t0;if(q<0)continue;dot(p.s>4?WH:CY,p.x+p.vx*q+Math.sin(q*3+p.t0*7)*10,p.y+p.vy*q,p.s*SC,Math.sin(Math.min(1,q/1.8)*Math.PI)*.85*endF)}}

   g.globalAlpha=1;g.globalCompositeOperation="source-over";
   requestAnimationFrame(frame)}
  requestAnimationFrame(frame)});

 /* son d’ultime (fichier fourni) : pendant la charge uniquement, coupé en fondu à la fin de la charge */
 try{window.SFXC&&SFXC.clip("assets/audio/chidori.mp3",T.D0+.1,.3,.9)}catch(e){}
 /* ---------- sons : cris d'oiseaux de plus en plus nombreux, course, impact, crépitements ---------- */
 for(let i=0;i<N(70);i++){const t1=T.D0*Math.pow(Math.random(),.55),f1=R(2400,5200);tone(f1,t1,R(.04,.09),"sine",.012+.03*(t1/T.D0),f1*R(1.4,2.2))}
 for(let i=0;i<14;i++)noise(R(.1,T.D0),R(.05,.12),.04+.05*Math.random());
 tone(180,0,T.D0,"sawtooth",.03,1400);
 sfxSwing();noise(T.D0,.6,.18);tone(260,T.D0,.55,"sawtooth",.08,2600);
 noise(TH,1.2,.55);noise(TH+.05,.7,.3);tone(1800,TH,.35,"sawtooth",.12,90);tone(70,TH,1.1,"square",.22,28);tone(55,TH,1.6,"sine",.28,22);
 for(let i=0;i<8;i++)tone(R(900,3000),TH+i*.07,.1,"sawtooth",.06,R(100,400));
 noise(TH+.4,.7,.2);for(let i=0;i<6;i++)noise(T.D1+.2+i*.2,.1,.07);

 /* ---------- cible et fin ---------- */
 setTimeout(()=>{try{
  if(!lo){nShake(ts[0]);nShake(a);setTimeout(()=>{try{nShake(ts[0])}catch(e){}},140)}
  ts[0].animate([{filter:"brightness(3.5) saturate(.3) drop-shadow(0 0 22px #7fe9ff)"},{filter:"brightness(1.6) drop-shadow(0 0 10px #3d8bff)",offset:.35},{filter:"none"}],{duration:900});
  ts[0].animate([{transform:"none"},{transform:`translate(${(ux*16).toFixed(1)}px,${(uy*16).toFixed(1)}px)`,offset:.2},{transform:"none"}],{duration:500})}catch(e){}},TH*1000);
 try{await done}catch(e){console.error("[chidori-fx]",e)}
 finally{try{mvA.cancel();fxA.cancel()}catch(e){}root.remove();a.style.zIndex=prevZ}
};
})();
