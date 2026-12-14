/* =====================================================================
   NARUTO — 2e forme : animations de l'aura (poing géant et queue de chakra)
   Chargé APRÈS naruto-fx.js (voir FILES dans js/accounts/accounts.js). Effets visuels uniquement : le kit est dans naruto-fx.js.
     NV.nrkFist  « Poing de chakra »  : l'aura forme un immense poing rouge transparent au-dessus des cibles, puis l'écrase au sol.
     NV.nrkTail  « Queue déchaînée »  : il crie (onde de choc), puis fonce sur chaque ennemi l'un après l'autre et le fouette avec sa queue.
   Formes et couleurs inspirées de l'aura à une queue : corps saumon translucide, liseré orange vif, contour rouge sombre,
   petites marques en « C », bords qui ondulent. Tout est dessiné sur un canvas (aucune image à ajouter).
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||!NV)return;
const FILL="rgba(226,108,82,.46)",FILL2="rgba(255,176,150,.30)",RIM="#ff7a50",LINE="rgba(176,52,34,.85)",MARK="rgba(188,66,44,.8)",GLOW="#ff5a2c";
const TAU=Math.PI*2,R=(a,b)=>a+Math.random()*(b-a),cl=(x)=>Math.max(0,Math.min(1,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,p)=>a+(b-a)*p,
 mix=(p,q,k)=>({x:lerp(p.x,q.x,k),y:lerp(p.y,q.y,k)});
const calm=()=>!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);

/* calque plein écran + boucle d'animation ; draw(g,t) en secondes */
function stage(dur,draw){
 const W=innerWidth,H=innerHeight,dpr=Math.min(window.devicePixelRatio||1,W<600?1.5:2),cv=document.createElement("canvas");
 cv.className="nrk-aura";cv.width=W*dpr;cv.height=H*dpr;cv.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9400";
 document.body.appendChild(cv);const g=cv.getContext("2d"),t0=performance.now();
 return new Promise(res=>{const frame=now=>{const t=(now-t0)/1000;
   if(t>=dur||!cv.isConnected){cv.remove();res();return}
   g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
   try{draw(g,t)}catch(e){console.error("[naruto-aura]",e);cv.remove();res();return}
   requestAnimationFrame(frame)};
  requestAnimationFrame(frame)})}

/* remplit un contour (liste de points) avec la matière de l'aura */
function paint(g,pts,al,w){
 if(al<=.01||pts.length<3)return;
 const path=()=>{g.beginPath();const n=pts.length;let p=mix(pts[n-1],pts[0],.5);g.moveTo(p.x,p.y);
  for(let i=0;i<n;i++){const m=mix(pts[i],pts[(i+1)%n],.5);g.quadraticCurveTo(pts[i].x,pts[i].y,m.x,m.y)}g.closePath()};
 g.save();g.globalAlpha=al;g.lineJoin="round";
 g.shadowColor=GLOW;g.shadowBlur=w*.55;path();g.fillStyle=FILL;g.fill();
 g.shadowBlur=w*.25;g.lineWidth=Math.max(3,w*.13);g.strokeStyle=RIM;g.globalAlpha=al*.55;path();g.stroke();
 g.shadowBlur=0;g.globalAlpha=al;g.lineWidth=Math.max(1.2,w*.022);g.strokeStyle=LINE;path();g.stroke();
 g.restore()}
/* petite marque en « C » de l'aura */
function mark(g,x,y,r,rot,al){g.save();g.globalAlpha=al;g.strokeStyle=MARK;g.lineWidth=Math.max(1,r*.34);g.beginPath();g.ellipse(x,y,r,r*.72,rot,.6,TAU-.6);g.stroke();g.restore()}

/* queue : courbe de Bézier épaisse, qui ondule et se termine en pointe recourbée */
function tail(g,B0,C1,C2,E,w,t,al,arm){
 if(al<=.01)return;
 const N=28,L=[],Rr=[],mid=[];
 const bz=q=>{const i=1-q;return{x:i*i*i*B0.x+3*i*i*q*C1.x+3*i*q*q*C2.x+q*q*q*E.x,y:i*i*i*B0.y+3*i*i*q*C1.y+3*i*q*q*C2.y+q*q*q*E.y}};
 for(let i=0;i<=N;i++){const q=i/N,p=bz(q),a=bz(Math.max(0,q-.02)),b=bz(Math.min(1,q+.02)),dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,nx=-dy/d,ny=dx/d;
  const half=arm?w*.5*(1-.45*q):w*.5*(.62+.5*Math.sin(Math.PI*Math.min(1,q*1.25)))*(q>.72?Math.pow(1-(q-.72)/.28,.8):1),
   wob=s=>half+Math.sin(q*17-t*11+s)*w*.05*(1-q);
  mid.push({x:p.x,y:p.y,nx,ny,h:half});L.push({x:p.x+nx*wob(0),y:p.y+ny*wob(0)});Rr.push({x:p.x-nx*wob(2.3),y:p.y-ny*wob(2.3)})}
 /* petit éperon près de la pointe, comme sur l'image */
 const k=Math.round(N*.8),m=mid[k];if(!arm)L[k]={x:m.x+m.nx*(m.h+w*.22),y:m.y+m.ny*(m.h+w*.22)};
 paint(g,L.concat(Rr.reverse()),al,w);
 for(let i=3;i<N-6;i+=4){const q=mid[i],s=i%8<4?.45:-.4;mark(g,q.x+q.nx*q.h*s,q.y+q.ny*q.h*s,w*.1*(1-i/N*.5),i,al)}}

/* poing fermé vu de face, phalanges vers le bas ; (x,y) = centre, s = largeur */
function fist(g,x,y,s,t,al,from){
 if(al<=.01)return;
 /* bras de chakra qui relie Naruto au poing */
 if(from){const top={x,y:y-s*.36};tail(g,from,{x:from.x,y:from.y-s*.9},{x:top.x,y:top.y-s*.6},top,s*.42,t,al*.7,true)}
 const P=(px,py,i)=>({x:x+(px+Math.sin(t*13+i*1.7)*.008)*s,y:y+(py+Math.cos(t*11+i*2.3)*.008)*s});
 const blob=(pts,a,w,k)=>paint(g,pts.map((p,i)=>P(p[0],p[1],i+k)),a,w);
 /* dos de la main */
 blob([[-.3,-.52],[0,-.56],[.3,-.52],[.46,-.34],[.5,-.08],[.34,.04],[0,.06],[-.34,.04],[-.5,-.08],[-.46,-.34]],al,s*.3,0);
 /* quatre doigts repliés, chacun bien détaché */
 [[-.36,.42],[-.12,.5],[.12,.5],[.36,.43]].forEach(([cx,bot],i)=>{const h=.125;
  blob([[cx-h,-.1],[cx,-.14],[cx+h,-.1],[cx+h*1.06,.16],[cx+h*.95,bot-.08],[cx+h*.5,bot],[cx-h*.5,bot],[cx-h*.95,bot-.08],[cx-h*1.06,.16]],al*.92,s*.2,i*3);
  const k=P(cx,.2,i);g.save();g.globalAlpha=al;g.strokeStyle=LINE;g.lineWidth=Math.max(1.2,s*.014);g.lineCap="round";
  g.beginPath();g.moveTo(k.x-s*.085,k.y);g.quadraticCurveTo(k.x,k.y+s*.035,k.x+s*.085,k.y);g.stroke();g.restore()});
 /* pouce qui barre les doigts */
 blob([[.5,-.28],[.62,-.08],[.57,.12],[.38,.19],[.1,.17],[-.1,.14],[-.17,.06],[-.1,-.02],[.12,-.03],[.33,-.05],[.38,-.22]],al,s*.22,7);
 g.save();g.globalAlpha=al*.8;g.fillStyle=FILL2;const C=P(-.1,-.34,5);g.beginPath();g.ellipse(C.x,C.y,s*.24,s*.1,.15,0,TAU);g.fill();g.restore();
 [[.24,-.34],[-.34,-.16],[.44,.0],[.02,-.46],[-.12,-.2],[-.36,.3]].forEach((p,i)=>{const q=P(p[0],p[1],i);mark(g,q.x,q.y,s*.04,i*1.3,al)})}

/* éclats et onde au sol */
function impact(g,x,y,k,sz){
 if(k<0||k>.8)return;const q=sm(k/.45),a=1-sm((k-.1)/.7);
 g.save();g.globalAlpha=a;g.strokeStyle=RIM;g.shadowColor=GLOW;g.shadowBlur=16;
 for(let i=0;i<3;i++){const r=sz*(.3+q*(1.1+i*.35));g.lineWidth=Math.max(1,(10-i*3)*(1-q)+1.5);g.beginPath();g.ellipse(x,y,r,r*.36,0,0,TAU);g.stroke()}
 g.lineCap="round";g.lineWidth=3;
 for(let i=0;i<14;i++){const an=i*TAU/14+i%3*.2,r0=sz*(.35+q*.7),r1=r0+sz*(.2+.25*(i%3))*(1-q*.6);g.beginPath();g.moveTo(x+Math.cos(an)*r0,y+Math.sin(an)*r0*.6);g.lineTo(x+Math.cos(an)*r1,y+Math.sin(an)*r1*.6);g.stroke()}
 g.restore()}

const flash=(col,a)=>{try{window.SXH&&SXH.flash(col,a)}catch(e){}};
const shake=k=>{if(!calm())try{window.SXH&&SXH.shakeScr(k)}catch(e){}};
const hurt=(el,dx,dy)=>{try{el.animate([{filter:"brightness(2.6) drop-shadow(0 0 18px "+GLOW+")",transform:"translate("+dx+"px,"+dy+"px) scale(.93)"},{filter:"none",transform:"none"}],{duration:420,easing:"ease-out"});nShake(el)}catch(e){}};
const boomS=()=>{try{noise(0,.45,.45);tone(65,0,.6,"sine",.3,26);tone(150,0,.25,"square",.14,45)}catch(e){}};
const roar=()=>{try{noise(0,.9,.3);tone(190,0,.9,"sawtooth",.14,75);tone(96,0,1,"square",.09,55);tone(420,.05,.7,"sawtooth",.05,150)}catch(e){}};

/* ---------- Poing de chakra ---------- */
NV.nrkFist=async function(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts.length)return;
 const T=ts.map(ctr),C={x:T.reduce((m,q)=>m+q.x,0)/T.length,y:T.reduce((m,q)=>m+q.y,0)/T.length};
 const span=Math.max(...T.map(q=>q.x))-Math.min(...T.map(q=>q.x))+T[0].w;
 const s=Math.min(innerWidth*.92,Math.max(T[0].w*2.2,span*1.12,170));
 const high={x:C.x,y:Math.max(s*.58,C.y-s*1.05)},ground={x:C.x,y:C.y-s*.14};
 const HIT=1.15,prevZ=a.style.zIndex;a.style.zIndex=10;let done=0;
 try{
  glow();function glow(){a.animate([{filter:"none"},{filter:"brightness(1.45) drop-shadow(0 0 22px "+GLOW+")",offset:.3},{filter:"none"}],{duration:1900})}
  try{tone(120,0,.9,"sawtooth",.07,520);noise(0,.7,.12)}catch(e){}
  await stage(2.1,(g,t)=>{
   const form=sm(t/.6),lift=sm((t-.6)/.3),fall=cl((t-.95)/(HIT-.95)),fade=1-sm((t-1.65)/.45);
   let p={x:high.x,y:high.y-lift*s*.12};if(t>.95)p=mix({x:high.x,y:high.y-s*.12},ground,fall*fall*fall);
   fist(g,p.x,p.y,s*(.3+.7*form),t,form*fade,t<HIT?ctr(a):null);
   if(t>=HIT){impact(g,C.x,C.y+T[0].h*.45,t-HIT,s*.55);
    if(!done){done=1;boomS();flash("#ff5a30",.5);shake(2.6);ts.forEach(e=>hurt(e,0,14))}}})}
 catch(e){console.error("[naruto-aura] poing",e)}
 finally{a.style.zIndex=prevZ}};

/* ---------- Queue déchaînée : le cri, puis un ennemi après l'autre ---------- */
NV.nrkTail=async function(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts.length)return;
 const Y=.85,STEP=.46,BACK=.5,END=Y+ts.length*STEP+BACK;
 const stops=[{x:0,y:0}].concat(ts.map(e=>{const q=ctr(e),dir=Math.sign(q.x-A.x)||1;return{x:q.x-dir*q.w*.55-A.x,y:q.y+q.h*.28-A.y,T:q,dir,e}}));
 const posAt=t=>{if(t<Y)return{x:0,y:0};const i=Math.floor((t-Y)/STEP);
  if(i>=ts.length)return mix(stops[ts.length],stops[0],sm((t-Y-ts.length*STEP)/BACK));
  return mix(stops[i],stops[i+1],sm((t-Y-i*STEP)/(STEP*.5)))};
 const kf=[];for(let t=0;t<END;t+=.03){const p=posAt(t),sh=t<Y?Math.sin(t*90)*3:0;
  kf.push({offset:t/END,transform:"translate("+(p.x+sh).toFixed(1)+"px,"+p.y.toFixed(1)+"px) scale("+(t<Y?1+.16*sm(t/.3):1.08)+")"})}
 kf.push({offset:1,transform:"none"});
 const prevZ=a.style.zIndex;a.style.zIndex=10;let mv=null,hit=-1;
 try{
  mv=a.animate(kf,{duration:END*1000,easing:"linear",fill:"forwards"});
  roar();shake(1.8);flash("#ff3a18",.28);
  ts.forEach((e,i)=>setTimeout(()=>{try{hurt(e,0,-5)}catch(x){}},320+i*40));            /* le cri blesse un peu tout le monde */
  await stage(END,(g,t)=>{
   const c=ctr(a),w=Math.max(34,c.w*.42),dir=Math.sign(stops[1].x)||1,al=sm(t/.3)*(1-sm((t-END+.3)/.3)),root={x:c.x-dir*c.w*.12,y:c.y+c.h*.12};
   /* ondes du cri */
   if(t<Y+.2)for(let i=0;i<4;i++){const q=(t-.12-i*.14)/.55;if(q<=0||q>=1)continue;g.save();g.globalAlpha=(1-q)*.85;g.strokeStyle=i%2?"#ffd0b8":RIM;g.shadowColor=GLOW;g.shadowBlur=18;g.lineWidth=12*(1-q)+2;
    g.beginPath();g.arc(c.x,c.y,c.w*.4+q*Math.max(innerWidth,innerHeight)*.55,0,TAU);g.stroke();g.restore()}
   /* queue au repos : grande boucle au-dessus de lui, comme sur l'image */
   const sway=Math.sin(t*6)*w*.25,rest={c1:{x:root.x-dir*w*3.2,y:root.y-w*.4},c2:{x:root.x-dir*w*2.6+sway,y:root.y-w*4.6},e:{x:root.x+dir*w*1.1+sway,y:root.y-w*3.1}};
   let E=rest.e,C1=rest.c1,C2=rest.c2;
   const i=Math.floor((t-Y)/STEP);
   if(t>=Y&&i<ts.length){const q=(t-Y-i*STEP)/STEP,s=stops[i+1],tg={x:s.T.x+s.dir*s.T.w*.2,y:s.T.y},
     k=q<.42?0:q<.64?sm((q-.42)/.22):1-sm((q-.74)/.26);                                   /* arrive, fouette, ramène */
    E=mix(rest.e,tg,k);C2=mix(rest.c2,{x:tg.x-s.dir*w*.4,y:tg.y-w*3},k);
    if(q>=.64){if(hit<i){hit=i;boomS();flash("#ff5a30",.2);shake(1.3);hurt(s.e,s.dir*16,-6)}impact(g,s.T.x,s.T.y,(q-.64)*STEP,s.T.w*.75)}}
   tail(g,root,C1,C2,E,w,t,al)})}
 catch(e){console.error("[naruto-aura] queue",e)}
 finally{try{mv&&mv.cancel()}catch(e){}a.style.zIndex=prevZ}};
})();
