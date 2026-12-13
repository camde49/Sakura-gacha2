/* =====================================================================
   RASENGAN — ultime de Naruto Uzumaki (UR, booster Permanent) : kit + animation
   Chargé APRÈS game.js et booster-permanent.js (voir la liste FILES de accounts.js), juste après chidori-fx.js.

   Effet : « Rasengan » inflige 250 % de l'Attaque à 1 ennemi et ignore 80 % de sa défense
   (et de ses réductions de dégâts) — même mécanique de perforation que « pen » dans permanent-kits.js.
   Les attaques de base / avancée de Naruto restent celles générées automatiquement.
   Pour équilibrer : changer RASENGAN_PCT (dégâts) et RASENGAN_PEN (perforation) ci-dessous.

   L'illustration de la carte n'est jamais redessinée : c'est l'élément de combat lui-même qui bouge,
   tous les effets sont dessinés sur un calque canvas par-dessus (comme chidori-fx.js).

   Chronologie (~4,8 s, réglable dans l'objet T, en secondes) :
     0.0 – 1.3   la scène s'assombrit, la carte se penche, une petite sphère bleue apparaît dans la paume et grossit en tournoyant :
                 plusieurs couches de spirales cyan / blanches tournent à des vitesses différentes, des filaments lumineux s'en échappent,
                 des particules de chakra gravitent autour de Naruto, aura bleue sur le bras
     1.3 – 1.9   Naruto fonce sur la cible, longue traînée de chakra bleu et blanc
     ~1.8        IMPACT : flash, immense explosion circulaire, anneaux d'énergie concentriques, spirales dans toutes les directions,
                 puis un gigantesque vortex bleu qui engloutit l'ennemi avant de se dissiper en pluie de particules
     1.9 – 3.2   la carte termine derrière la cible, la sphère est éteinte, il reste des particules
     3.2 – 3.8   la carte revient à sa place
   Le mode « réduction des animations » du système divise les particules par 2 et supprime les secousses.
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||!NV||typeof mkU0!="function")return;
const NAME="Naruto Uzumaki",VFX="rasengan",RASENGAN_PCT=250,RASENGAN_PEN=.8;

/* ---------- 1) L'ultime de Naruto s'appelle « Rasengan » : 250 % de l'Attaque, 80 % de perforation ---------- */
const mkU0prev=mkU0;
mkU0=function(c,side,sh){
 const u=mkU0prev.apply(this,arguments);
 if(u&&u.n==NAME&&u.mv&&u.mv[2]){const m=u.mv[2];
  m.nm="Rasengan";m.t="p";m.pw=Math.round(RASENGAN_PCT*.6);m.pen=RASENGAN_PEN;m.aoe=0;delete m.hits;delete m.two;
  m.vfx=VFX;m.pre=1;
  m.ds="Inflige "+RASENGAN_PCT+" % de son Attaque à 1 ennemi<br>Ignore "+Math.round(RASENGAN_PEN*100)+" % de sa défense et des réductions de dégâts de la cible."}
 return u};

/* ---------- 2) Animation ---------- */
const css=document.createElement("style");
css.textContent=`.rsg{position:fixed;inset:0;z-index:75;pointer-events:none;overflow:hidden}
.rsg canvas{position:absolute;inset:0;width:100%;height:100%}`;
document.head.appendChild(css);

const T={D0:1.3,D1:1.9,R0:3.2,R1:3.8,END:4.8};

NV.rasengan=async function(u,v){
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
 const root=document.createElement("div");root.className="rsg";
 const cv=document.createElement("canvas"),dpr=Math.min(window.devicePixelRatio||1,W<600?1.5:2);cv.width=W*dpr;cv.height=H*dpr;
 root.appendChild(cv);document.body.appendChild(root);
 const g=cv.getContext("2d");g.setTransform(dpr,0,0,dpr,0,0);
 const sprite=(c0,c1)=>{const s=document.createElement("canvas");s.width=s.height=64;const x=s.getContext("2d"),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,c0);gr.addColorStop(.3,c1);gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(0,0,64,64);return s};
 const CY=sprite("#f2ffff","rgba(60,215,255,.75)"),BL=sprite("#e8f6ff","rgba(30,130,255,.7)"),WH=sprite("#fff","rgba(215,245,255,.6)");
 const dot=(s,x,y,r,al)=>{if(al<=.003||r<=0)return;g.globalAlpha=Math.min(1,al);g.drawImage(s,x-r,y-r,r*2,r*2)};
 const starP=(x,y,s,al,rot,col)=>{if(al<=.01)return;dot(col||WH,x,y,s*1.6,al*.5);g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=Math.min(1,al);g.fillStyle="#fff";g.beginPath();
  g.moveTo(0,-s);g.lineTo(s*.16,-s*.16);g.lineTo(s,0);g.lineTo(s*.16,s*.16);g.lineTo(0,s);g.lineTo(-s*.16,s*.16);g.lineTo(-s,0);g.lineTo(-s*.16,-s*.16);g.closePath();g.fill();g.restore()};

 /* ---------- la sphère de Rasengan : corps lumineux, spirales en couches, anneaux gyroscopiques, cœur blanc ---------- */
 function ball(x,y,r,tt,al){
  if(al<=.01||r<2)return;
  dot(BL,x,y,r*3.6,.45*al);dot(CY,x,y,r*2.3,.7*al);dot(WH,x,y,r*1.4,.9*al);
  g.save();g.beginPath();g.arc(x,y,r,0,TAU);g.clip();
  const gr=g.createRadialGradient(x,y,0,x,y,r);
  gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(.35,"rgba(190,240,255,.95)");gr.addColorStop(.75,"rgba(70,190,255,.9)");gr.addColorStop(1,"rgba(20,110,240,.85)");
  g.globalAlpha=al;g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2);
  g.globalCompositeOperation="lighter";g.lineCap="round";
  for(let L=0;L<6;L++){
   const sp=(L%2?-1:1)*(2.2+L*1.7),ph=tt*sp+L*1.1,arms=3+(L%3),rr=r*(.38+L*.13);
   g.lineWidth=Math.max(.7,r*(.055-L*.004));g.strokeStyle=L%2?"rgba(255,255,255,.95)":"rgba(120,225,255,.95)";g.globalAlpha=al*(.5+.06*L);
   for(let j=0;j<arms;j++){g.beginPath();
    for(let s=0;s<=24;s++){const q=s/24,rad=rr*(.1+.9*q),ang=ph+j*TAU/arms+q*(2.6+L*.25),px=x+Math.cos(ang)*rad,py=y+Math.sin(ang)*rad;if(s)g.lineTo(px,py);else g.moveTo(px,py)}
    g.stroke()}}
  for(let i=0;i<4;i++){const rot=tt*(1.5+i*.9)*(i%2?-1:1)+i;
   g.globalAlpha=al*.7;g.lineWidth=Math.max(.8,r*.035);g.strokeStyle=i%2?"rgba(255,255,255,.95)":"rgba(100,215,255,.95)";
   g.beginPath();g.ellipse(x,y,r*.96,r*(.22+.14*i),rot,0,TAU);g.stroke()}
  const cg=g.createRadialGradient(x,y,0,x,y,r*.5);cg.addColorStop(0,"rgba(255,255,255,1)");cg.addColorStop(1,"rgba(255,255,255,0)");
  g.globalAlpha=al;g.fillStyle=cg;g.fillRect(x-r,y-r,r*2,r*2);
  g.restore();
  g.globalAlpha=al*.9;g.lineWidth=Math.max(1,r*.05);g.strokeStyle="rgba(235,252,255,.95)";g.beginPath();g.arc(x,y,r,0,TAU);g.stroke()}

 /* filaments lumineux qui s'échappent en spirale de la sphère */
 function filaments(x,y,r,tt,al){
  if(al<=.01)return;const n=N(18);g.lineCap="round";
  for(let i=0;i<n;i++){
   const d=i%2?-1:1,ph=(tt*.9+i/n)%1,an=i*2.399+tt*1.7*d,len=r*(1.2+2.6*ph),
    x0=x+Math.cos(an)*r*.9,y0=y+Math.sin(an)*r*.9,a1=an+.9*ph*d,
    x1=x+Math.cos(a1)*(r*.9+len),y1=y+Math.sin(a1)*(r*.9+len),
    xc=x+Math.cos(an+.5*d)*(r*.9+len*.55),yc=y+Math.sin(an+.5*d)*(r*.9+len*.55);
   g.globalAlpha=al*(1-ph)*.8;g.lineWidth=Math.max(.6,r*.04*(1-ph));g.strokeStyle=i%3?"rgba(130,225,255,1)":"#fff";
   g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(xc,yc,x1,y1);g.stroke()}}

 /* ---------- mouvements de la carte (l'élément de combat lui-même) ---------- */
 function pose(t){
  let x=0,y=0,rot=0,sk=0,sc=1;
  if(t<T.D0){const q=sm(t/T.D0);x=-ux*10*q+Math.sin(t*80)*1.2*q;y=-uy*10*q+Math.cos(t*71)*1.0*q;rot=sgn*4*q;sc=1+.04*q}
  else if(t<T.D1){const q=(t-T.D0)/(T.D1-T.D0),e=q*q;x=-ux*10*(1-e)+dx*e;y=-uy*10*(1-e)+dy*e;rot=sgn*(4+8*q);sk=-sgn*14*Math.sin(Math.min(1,q)*Math.PI*.8);sc=1.04+.03*q}
  else if(t<T.R0){const s1=sm((t-T.D1)/.4),tr=1-sm((t-T.D1)/1.0);x=dx+Math.sin(t*85)*1.5*tr;y=dy+Math.cos(t*73)*1.1*tr;rot=sgn*(12-6*s1);sk=-sgn*8.4*(1-sm((t-T.D1)/.15));sc=1.07-.05*s1}
  else if(t<T.R1){const q=sm((t-T.R0)/(T.R1-T.R0));x=dx*(1-q);y=dy*(1-q);rot=sgn*6*(1-q);sc=1.02-.02*q}
  return `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) skewX(${sk.toFixed(2)}deg) scale(${sc.toFixed(3)})`}
 const kf=[];for(let t=0;t<=T.R1+.001;t+=.04)kf.push({transform:pose(t),offset:Math.min(1,t/T.R1)});kf[kf.length-1].offset=1;
 const fk=[{filter:"none",offset:0},{filter:"brightness(1.15) drop-shadow(0 0 8px #3aa0ff)",offset:T.D0*.5/T.R1},{filter:"brightness(1.4) drop-shadow(0 0 18px #8fe3ff)",offset:T.D0/T.R1},
  {filter:"brightness(1.25) drop-shadow(0 0 12px #3aa0ff)",offset:T.R0/T.R1},{filter:"none",offset:1}];
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 const mvA=a.animate(kf,{duration:T.R1*1000,easing:"linear",fill:"forwards"});
 const fxA=a.animate(fk,{duration:T.R1*1000,easing:"linear"});

 /* ---------- particules ---------- */
 const sparks=Array.from({length:N(110)},()=>({a:R(0,TAU),v:R(.15,1),s:R(4,13),r:R(0,TAU),c:Math.random()<.5?WH:CY}));
 const rain=Array.from({length:N(140)},()=>({x:Tg.x+R(-1.1,1.1)*T0.w,y:Tg.y+R(-1.2,.2)*T0.h,vx:R(-12,12),vy:R(25,95),s:R(1.5,5),t0:R(.5,1.6),c:Math.random()<.4?WH:CY}));
 const orb=Array.from({length:N(64)},()=>({a:R(0,TAU),rr:R(.5,1.05),sp:R(1.5,4)*(Math.random()<.5?-1:1),s:R(1.5,4.5),yo:R(-.5,.5)}));

 const handI=t=>t<T.D0?sm(t/T.D0):t<TH?1:1-sm((t-TH)/.15);

 /* ---------- boucle ---------- */
 let last={x:A.x,y:A.y,w:A.w,h:A.h};const t0=performance.now(),hist=[];
 const done=new Promise(res=>{
  function frame(now){
   const t=(now-t0)/1000;
   if(t>T.END||!root.isConnected){res();return}
   if(a.isConnected){const c0=ctr(a);if(c0.w)last=c0}
   const c=last,hand={x:c.x+sgn*c.w*.32,y:c.y+c.h*.03},hI=handI(t),k=t-TH,endF=1-sm((t-(T.END-.7))/.7),Rs=Math.max(22,Math.min(70*SC,c.w*.5));
   if(t>=T.D0-.02&&t<=T.D1+.3)hist.push({x:c.x,y:c.y,hx:hand.x,hy:hand.y,t});
   while(hist.length&&t-hist[0].t>.38)hist.shift();
   g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);g.globalCompositeOperation="source-over";g.globalAlpha=1;

   /* fond sombre (la carte de Naruto reste lumineuse, on la « découpe » de l'assombrissement) */
   const dimA=sm(t/.45)*(1-sm((t-TH)/.35))*.72;
   if(dimA>.01){g.save();g.beginPath();g.rect(0,0,W,H);g.rect(c.x-c.w/2-2,c.y-c.h/2-2,c.w+4,c.h+4);g.clip("evenodd");
    const rg=g.createRadialGradient(c.x,c.y,c.w*.6,c.x,c.y,Math.max(W,H)*.8);rg.addColorStop(0,"rgba(2,10,45,.15)");rg.addColorStop(.4,"rgba(2,10,45,.55)");rg.addColorStop(1,"rgba(1,4,20,.9)");
    g.globalAlpha=dimA;g.fillStyle=rg;g.fillRect(0,0,W,H);g.restore()}
   g.globalCompositeOperation="lighter";

   /* aura bleue sur le bras et autour de Naruto + particules de chakra en orbite */
   if(hI>.01){const pulse=1+.08*Math.sin(t*30)+.05*Math.sin(t*47);
    dot(BL,c.x,c.y,c.w*.95*pulse,.28*hI);
    for(let i=0;i<=6;i++){const q=i/6;dot(CY,c.x+(hand.x-c.x)*q,c.y+(hand.y-c.y)*q,(c.w*.28+10*SC)*(.7+.5*q)*pulse,.4*hI*(.5+.5*q))}
    for(const p of orb){const an=p.a+t*p.sp;dot(p.s>3?WH:CY,c.x+Math.cos(an)*c.w*p.rr*.75,c.y+Math.sin(an)*c.h*p.rr*.55+p.yo*c.h*.4,p.s*SC*1.6,.8*hI*(.6+.4*Math.sin(t*9+p.a)))}
    /* sphère de Rasengan dans la paume : elle grossit pendant la charge */
    const rs=Rs*(.12+.88*ease(Math.min(1,t/(T.D0*.9))))*(1+.05*Math.sin(t*34));
    filaments(hand.x,hand.y,rs,t,hI);
    ball(hand.x,hand.y,rs,t,hI)}

   /* traînée de chakra pendant la charge */
   if(hist.length>1){
    for(let i=1;i<hist.length;i++){const p=hist[i-1],q=hist[i],ag=Math.max(0,1-(t-q.t)/.38),fr=i/hist.length;g.lineCap="round";
     g.globalAlpha=ag*.5;g.lineWidth=(10+fr*c.h*.24)*SC;g.strokeStyle="rgba(40,150,255,1)";g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke();
     g.globalAlpha=ag*.9;g.lineWidth=(3+fr*c.h*.07)*SC;g.strokeStyle="#fff";g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke();
     dot(CY,q.hx+Math.sin(q.t*40+i)*c.h*.12,q.hy+Math.cos(q.t*37+i)*c.h*.12,(6+fr*16)*SC,ag*.7);
     if(i%3==0)dot(WH,q.hx,q.hy,Rs*.5*fr,ag*.6)}}

   /* ---- IMPACT ---- */
   if(k>=0){
    const A0=k<.15?1:1-sm((k-.15)/1.0);
    if(A0>0){const gw=ease(k/.4),rad=Math.max(8,Rm*.6*gw),rg=g.createRadialGradient(Tg.x,Tg.y,0,Tg.x,Tg.y,rad);
     rg.addColorStop(0,`rgba(255,255,255,${A0})`);rg.addColorStop(.3,`rgba(205,245,255,${A0*.9})`);rg.addColorStop(.62,`rgba(70,195,255,${A0*.6})`);rg.addColorStop(.88,`rgba(30,110,255,${A0*.3})`);rg.addColorStop(1,"rgba(20,80,230,0)");
     g.globalAlpha=1;g.fillStyle=rg;g.fillRect(0,0,W,H)}
    const fa=k<.05?k/.05:1-sm((k-.05)/.45);if(fa>0){g.globalAlpha=fa*.9;g.fillStyle="#fff";g.fillRect(0,0,W,H)}
    /* anneaux d'énergie concentriques */
    for(let i=0;i<7;i++){const q=(k-i*.07)/1.1;if(q<=0||q>=1)continue;g.globalAlpha=(1-q)*.95;g.lineWidth=(26-i*2.4)*(1-q)*SC+2;g.strokeStyle=i%2?"#7fe9ff":"#fff";g.beginPath();g.arc(Tg.x,Tg.y,Rm*.7*ease(q),0,TAU);g.stroke()}
    /* spirales de chakra dans toutes les directions */
    const sg=ease(k/.9),sa=Math.max(0,1-k/1.5);
    if(sa>0){g.lineCap="round";for(let j=0;j<6;j++){g.beginPath();
     for(let s=0;s<=36;s++){const q=s/36,rad=Rm*.62*sg*q,ang=j*TAU/6+q*5.5-k*5,px=Tg.x+Math.cos(ang)*rad,py=Tg.y+Math.sin(ang)*rad;if(s)g.lineTo(px,py);else g.moveTo(px,py)}
     g.globalAlpha=sa*.85;g.lineWidth=(5+3*(j%2))*SC;g.strokeStyle=j%2?"rgba(255,255,255,.95)":"rgba(100,215,255,.95)";g.stroke()}}
    /* gigantesque vortex qui engloutit l'ennemi puis se dissipe */
    const vg=sm((k-.05)/.3)*(1-sm((k-1.45)/.9)),Rv=Math.max(T0.w,T0.h)*(.7+.35*sm(k/1.2));
    if(vg>.01){filaments(Tg.x,Tg.y,Rv,t*1.4,vg*.8);ball(Tg.x,Tg.y,Rv,t*1.6+3,vg*.75)}
    /* étincelles, puis pluie de particules bleues */
    if(k<1.5)for(const s of sparks){const q=ease(k/1.5),d=s.v*Rm*.75*q;starP(Tg.x+Math.cos(s.a)*d,Tg.y+Math.sin(s.a)*d,s.s*SC*(1-q*.4),(1-k/1.5)*.95,s.r+k*3,s.c)}
    for(const p of rain){const q=k-p.t0;if(q<0)continue;dot(p.c,p.x+p.vx*q+Math.sin(q*3+p.t0*7)*8,p.y+p.vy*q,p.s*SC,Math.sin(Math.min(1,q/1.8)*Math.PI)*.85*endF)}}

   g.globalAlpha=1;g.globalCompositeOperation="source-over";
   requestAnimationFrame(frame)}
  requestAnimationFrame(frame)});

 /* son d’ultime (fichier fourni) : pendant la charge uniquement, coupé en fondu à la fin de la charge */
 try{window.SFXC&&SFXC.clip("assets/audio/rasengan.mp3",T.D0+.1,.3,.9)}catch(e){}
 /* ---------- sons : chakra qui tourbillonne, course, impact, vortex ---------- */
 for(let i=0;i<N(40);i++){const t1=T.D0*Math.pow(Math.random(),.6),f1=R(300,900)+(t1/T.D0)*1400;tone(f1,t1,R(.05,.12),"sine",.012+.03*(t1/T.D0),f1*R(1.1,1.6))}
 tone(120,0,T.D0,"sawtooth",.03,900);for(let i=0;i<10;i++)noise(R(.1,T.D0),R(.06,.14),.04+.05*Math.random());
 sfxSwing();noise(T.D0,.6,.18);tone(240,T.D0,.55,"sawtooth",.08,2200);
 noise(TH,1.2,.55);noise(TH+.05,.7,.3);tone(1200,TH,.35,"sawtooth",.12,80);tone(70,TH,1.1,"square",.22,28);tone(55,TH,1.6,"sine",.28,22);
 for(let i=0;i<8;i++)tone(R(500,2200),TH+i*.07,.12,"triangle",.05,R(100,300));
 noise(TH+.4,.8,.2);

 /* ---------- cible et fin ---------- */
 setTimeout(()=>{try{
  if(!lo){nShake(ts[0]);nShake(a);setTimeout(()=>{try{nShake(ts[0])}catch(e){}},140)}
  ts[0].animate([{filter:"brightness(3.5) saturate(.3) drop-shadow(0 0 22px #7fe9ff)"},{filter:"brightness(1.6) drop-shadow(0 0 10px #3d8bff)",offset:.35},{filter:"none"}],{duration:900});
  ts[0].animate([{transform:"none"},{transform:`translate(${(ux*16).toFixed(1)}px,${(uy*16).toFixed(1)}px)`,offset:.2},{transform:"none"}],{duration:500})}catch(e){}},TH*1000);
 try{await done}catch(e){console.error("[rasengan-fx]",e)}
 finally{try{mvA.cancel();fxA.cancel()}catch(e){}root.remove();a.style.zIndex=prevZ}
};
})();
