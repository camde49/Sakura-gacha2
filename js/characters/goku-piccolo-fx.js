/* =====================================================================
   GOKU ET PICCOLO — animations (aucune règle de combat ici)
   À charger juste après goku-piccolo.js (voir loader-manifest.js).

   Les attaques de goku-piccolo.js n'ont pas de champ « vfx » : ce fichier le pose
   lui-même juste avant doAct, d'après les marqueurs déjà présents dans le kit
   (gpBase, gpAdv, gpTransform, gpGBase, gpGuard, gpUlt). Aucun changement à faire
   dans goku-piccolo.js.

   Points d'accroche (NV.*) :
     Forme Piccolo   NV.gpKiBlast       attaque de base     (gros tir de ki rapide)
                     NV.gpRushBlast     attaque avancée     (charge, coups, recul, grosse boule de ki)
                     NV.gpRelayVideo    ultime « Relais »   (vidéo 1 en plein écran)
     Forme Goku      NV.gpKamehameha    attaque de base     (Kamehameha ondulant)
                     NV.gpGuardPose     attaque avancée     (posture défensive)
                     NV.gpSpecialBeam   ultime              (Goku retient la cible, Piccolo tire ;
                                                              si la cible meurt : vidéo 2 AVANT, puis
                                                              l'animation reprend au moment du tir)
     Passif          NV.gpMeteorCombo   « Combinaison du météore » (coups, saut, Kamehameha vers le sol)
                     jouée à la fin de castAnim, quand le contre du kit vient de se déclencher.

   Fichiers à ajouter :
     assets/video/gp-relais.mp4          (vidéo 1, recadrée 540×720)
     assets/video/gp-makankosappo.mp4    (vidéo 2, recadrée 540×720)
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||typeof uEl!="function"||typeof ctr!="function"||typeof hit!="function"||typeof doAct!="function"||!window.GOKU_PICCOLO)return;
const NAME="Goku et Piccolo";
const CFG={videoRelay:"assets/video/gp-relais.mp4",videoFinish:"assets/video/gp-makankosappo.mp4"};
CFG.art="assets/images/permGpGoku.webp";CFG.artPiccolo="assets/images/piccolo-return.webp";
/* illustration de la forme Goku (classe appliquée via u.artO, comme Zaraki) */
(function(){const st=document.createElement("style");st.textContent=".gpGokuArt{background-image:url("+CFG.art+"),url(assets/images/permGp.webp)!important;background-size:cover;background-position:center top}";document.head.appendChild(st)})();
const gokuArt=u=>{if(u&&u.gpForm&&u.artO!=="gpGokuArt"){u.artO="gpGokuArt";u.gpArtWait=0;if(typeof rb=="function")rb()}};
const cl=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-cl(x),3),easeIO=x=>{x=cl(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
const h1=i=>{const s=Math.sin(i*12.9898+.5)*43758.5453;return s-Math.floor(s)};
const snd=(...a)=>{try{tone(...a)}catch(e){}},nz=(...a)=>{try{noise(...a)}catch(e){}};
const isGP=u=>!!u&&u.n===NAME&&!u.isCl&&!!u.mv;
const foes=u=>u.side=="p"?B.E:B.P;
/* palettes (rgba obligatoire : le dégradé s'éteint dans sa propre teinte) */
const PIC={c:"rgba(255,255,235,1)",m:"rgba(214,255,96,.9)",o:"rgba(80,210,70,.65)",ring:"#d6ff60",ln:"#7fe0ff"};
const GOK={c:"rgba(255,255,255,1)",m:"rgba(130,205,255,.95)",o:"rgba(40,110,255,.65)",ring:"#9fd8ff",ln:"#ffffff"};
const ORA={c:"rgba(255,245,200,1)",m:"rgba(255,170,40,.9)",o:"rgba(255,100,0,.6)",ring:"#ffb02e",ln:"#ffe08a"};

/* ---------- contexte : carte qui agit + cible ---------- */
function ctx(u,v,t){const a=uEl(u);t=t||foes(u).find(z=>z.va==v);const e=t&&uEl(t);if(!a||!e)return null;
 const A=ctr(a),T=ctr(e),dx=T.x-A.x,dy=T.y-A.y,L=Math.hypot(dx,dy)||1;
 return{a,e,t,A,T,dx,dy,L,ux:dx/L,uy:dy/L,s:Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620))}}
function selfCtx(u){const a=uEl(u);if(!a)return null;return{a,A:ctr(a),s:Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620))}}

/* ---------- primitives canvas ---------- */
function stage(ms,draw,z){const c=document.createElement("canvas"),d=Math.min(devicePixelRatio||1,1.5);
 c.width=innerWidth*d;c.height=innerHeight*d;c.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:"+(z||9100);
 document.body.appendChild(c);const g=c.getContext("2d"),t0=performance.now();g.scale(d,d);
 return new Promise(res=>{const f=n=>{const t=n-t0;if(t>=ms){c.remove();return res()}
  g.clearRect(0,0,innerWidth,innerHeight);try{draw(g,t)}catch(e){console.error("[goku-piccolo-fx]",e);c.remove();return res()}requestAnimationFrame(f)};requestAnimationFrame(f)})}
function glow(g,x,y,r,col,al){if(al<=0||r<=0)return;g.save();g.globalAlpha=cl(al);g.globalCompositeOperation="lighter";const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,col.replace(/[\d.]+\)$/,"0)"));g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
function hurt(e,amp){e.animate([{transform:"none",filter:"brightness(2.6)"},{transform:`translateX(${amp}px)`},{transform:`translateX(${-amp*.7}px)`},{transform:`translateX(${amp*.3}px)`},{transform:"none",filter:"none"}],{duration:420})}
function tint(a,ms,col,pw){a.animate([{filter:"none"},{filter:`drop-shadow(0 0 ${pw||18}px ${col}) brightness(1.3)`,offset:.15},{filter:`drop-shadow(0 0 ${pw||18}px ${col}) brightness(1.3)`,offset:.85},{filter:"none"}],{duration:ms})}
function sparks(g,x,y,t0,t,s,n,pal){const q=t-t0;if(q<0||q>700)return;const k=q/700;
 for(let i=0;i<n;i++){const an=h1(i+t0)*6.283,d=(30+h1(i+7)*170)*s*ease(k);glow(g,x+Math.cos(an)*d,y+Math.sin(an)*d,(5+6*h1(i+3))*s,pal.m,1-k)}}
function zig(g,x,y,ang,len,col,lw,seed){g.save();g.globalCompositeOperation="lighter";g.strokeStyle=col;g.lineWidth=lw;g.shadowColor=col;g.shadowBlur=8;g.beginPath();g.moveTo(x,y);
 for(let i=1;i<=6;i++){const k=i/6,o=(h1(seed*7+i)*2-1)*len*.22;g.lineTo(x+Math.cos(ang)*len*k-Math.sin(ang)*o,y+Math.sin(ang)*len*k+Math.cos(ang)*o)}g.stroke();g.restore()}
function crackle(g,x,y,s,t,n,col,len){for(let i=0;i<n;i++){const sd=Math.floor(t/60)+i*13;zig(g,x,y,h1(sd)*6.283,(len||70)*s*(.5+h1(sd+3)),col,1.4*s,sd)}}
/* explosion : halo, anneaux, étincelles */
function impact(g,x,y,s,q,dur,pal,big){if(q<0)return;const al=cl(1-q/dur),k=big||1;if(al<=0)return;
 glow(g,x,y,(110+q*.4)*s*k,pal.o,al);glow(g,x,y,(70+q*.22)*s*k,pal.m,al);glow(g,x,y,48*s*k,pal.c,al);
 for(let i=0;i<3;i++){const rr=Math.max(0,q-i*110);g.save();g.globalAlpha=al*(1-i*.25);g.strokeStyle=i%2?pal.ring:"#fff";g.lineWidth=(8-i*2)*s;g.beginPath();g.arc(x,y,(18+rr*.7)*s*k,0,Math.PI*2);g.stroke();g.restore()}}
/* étoile de coup (poing/pied) */
function star(g,x,y,s,q,pal){if(q<0||q>260)return;const al=1-q/260;glow(g,x,y,(70+q*.2)*s,pal.m,al);glow(g,x,y,34*s,pal.c,al);
 g.save();g.globalAlpha=al;g.strokeStyle="#fff";g.lineWidth=3*s;g.lineCap="round";for(let i=0;i<8;i++){const an=i*Math.PI/4+.3,r0=14*s,r1=(42+q*.15)*s;g.beginPath();g.moveTo(x+Math.cos(an)*r0,y+Math.sin(an)*r0);g.lineTo(x+Math.cos(an)*r1,y+Math.sin(an)*r1);g.stroke()}g.restore()}
/* faisceau (de A vers Bp, visible entre tail et head ∈ [0,1]) : ondulant si amp>0 */
function beamPoly(g,A,Bp,head,tail,w,amp,freq,ph,col,blur){if(head<=tail||w<=0)return;const dx=Bp.x-A.x,dy=Bp.y-A.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,N=44,Lp=[],Rp=[];
 for(let i=0;i<=N;i++){const p=tail+(head-tail)*i/N,x=A.x+dx*p,y=A.y+dy*p,off=amp*Math.sin(p*freq+ph)*Math.min(1,p*4),ww=w*(1+.12*Math.sin(p*freq*1.7+ph*1.3))*(i==N?.55:1);
  Lp.push([x+nx*(off+ww),y+ny*(off+ww)]);Rp.push([x+nx*(off-ww),y+ny*(off-ww)])}
 g.save();g.globalCompositeOperation="lighter";g.fillStyle=col;g.shadowColor=col;g.shadowBlur=blur;g.beginPath();g.moveTo(Lp[0][0],Lp[0][1]);
 for(const q of Lp)g.lineTo(q[0],q[1]);for(let i=N;i>=0;i--)g.lineTo(Rp[i][0],Rp[i][1]);g.closePath();g.fill();g.restore()}
function beam(g,A,Bp,head,tail,w,amp,freq,ph,pal,fade){const f=fade==null?1:fade;g.save();g.globalAlpha=cl(f);
 beamPoly(g,A,Bp,head,tail,w*1.7,amp,freq,ph,pal.o,34);beamPoly(g,A,Bp,head,tail,w,amp,freq,ph,pal.m,20);beamPoly(g,A,Bp,head,tail,w*.45,amp,freq,ph,pal.c,10);g.restore()}
function aura(g,x,y,w,hgt,t,al,pal,n){n=n||18;for(let i=0;i<n;i++){const v=.7+h1(i)*.6,k=((t*.0005*v+h1(i+50))%1+1)%1,prof=Math.sin(Math.PI*k),
  xx=x+(h1(i+9)*2-1)*w*.5*prof,yy=y-k*hgt,r=w*(.14+.1*h1(i+3))*(.5+prof),a=al*Math.sin(Math.PI*k);glow(g,xx,yy,r*1.6,pal.o,a*.7);glow(g,xx,yy,r*.7,pal.m,a*.8)}}
function dim(g,al){g.save();g.globalAlpha=al;g.fillStyle="#05060f";g.fillRect(0,0,innerWidth,innerHeight);g.restore()}
function flash(g,al,col){if(al<=0)return;g.save();g.globalAlpha=cl(al);g.fillStyle=col||"#fff";g.fillRect(0,0,innerWidth,innerHeight);g.restore()}
function lines(g,x,y,ang,len,n,s,al,col){g.save();g.globalAlpha=cl(al);g.strokeStyle=col;g.lineCap="round";
 for(let i=0;i<n;i++){const o=(h1(i+1)*2-1)*70*s,l=len*(.4+h1(i+20)*.6),px=-Math.sin(ang)*o,py=Math.cos(ang)*o;g.lineWidth=(1+h1(i+40)*3)*s;
  g.beginPath();g.moveTo(x+px,y+py);g.lineTo(x+px-Math.cos(ang)*l,y+py-Math.sin(ang)*l);g.stroke()}g.restore()}

/* ---------- vidéo plein écran (vidéos 540×720, format portrait natif) ---------- */
function video(src,label){return new Promise(res=>{
 const root=document.createElement("div"),v=document.createElement("video"),sk=document.createElement("button");let done=0,tm=0;
 const wasFs=!!(document.fullscreenElement||document.webkitFullscreenElement);
 root.style.cssText="position:fixed;left:0;top:0;width:100vw;height:100vh;height:100dvh;z-index:2147483647;background:#000;overflow:hidden;touch-action:manipulation;margin:0;padding:0;border:0";
 document.body.appendChild(root);
 try{if(typeof fsOn=="function")fsOn()}catch(e){}
 try{const f=root.requestFullscreen||root.webkitRequestFullscreen;if(f&&!document.fullscreenElement){const p=f.call(root);if(p&&p.catch)p.catch(()=>{})}}catch(e){}
 const end=()=>{if(done)return;done=1;clearTimeout(tm);try{v.pause()}catch(e){}removeEventListener("resize",fit);
  if(!wasFs){try{const x=document.exitFullscreen||document.webkitExitFullscreen;if(x&&document.fullscreenElement)x.call(document)}catch(e){}}root.remove();res()};
 /* écran portrait : la vidéo remplit tout ; écran large : elle garde son format (bandes noires sur les côtés) */
 const fit=()=>{v.style.objectFit=innerHeight>=innerWidth?"cover":"contain"};
 v.src=src;v.preload="auto";v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("webkit-playsinline","");v.controls=false;
 try{v.volume=Math.max(0,Math.min(1,(typeof FXV!="undefined"?FXV:1)*(typeof VOLV!="undefined"?VOLV:1)))}catch(e){}
 v.style.cssText="display:block;width:100%;height:100%;background:#000";fit();addEventListener("resize",fit);
 sk.textContent="Passer ⏭";sk.style.cssText="position:absolute;right:12px;top:12px;z-index:5;padding:8px 14px;border:0;border-radius:10px;background:#000a;color:#fff;font:600 14px system-ui";
 sk.type="button";sk.style.cssText+=";position:fixed;right:12px;top:12px;z-index:2147483647;pointer-events:auto;touch-action:manipulation;cursor:pointer;min-height:44px;min-width:88px";
 const skipNow=ev=>{if(ev){ev.preventDefault();ev.stopPropagation();if(ev.stopImmediatePropagation)ev.stopImmediatePropagation()}end()};
 sk.onclick=skipNow;sk.addEventListener("pointerup",skipNow,{passive:false});sk.addEventListener("touchend",skipNow,{passive:false});root.appendChild(v);root.appendChild(sk);
 v.addEventListener("ended",end,{once:true});v.addEventListener("error",end,{once:true});
 const nearEnd=()=>{if(Number.isFinite(v.duration)&&v.duration>0&&v.currentTime>=v.duration-.18)end()};
 v.addEventListener("timeupdate",nearEnd);v.addEventListener("loadedmetadata",()=>{clearTimeout(tm);const left=Number.isFinite(v.duration)&&v.duration>0?Math.max(0,v.duration-v.currentTime):0;tm=setTimeout(end,left?left*1000+5000:90000)},{once:true});
 const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;const q=v.play();if(q&&q.catch)q.catch(()=>{const tap=document.createElement("div");tap.textContent=label||"Touche l’écran pour lancer la vidéo";
  tap.style.cssText="position:absolute;inset:0;z-index:4;display:grid;place-items:center;background:#000b;color:#fff;font:700 20px system-ui;text-align:center;padding:24px";root.appendChild(tap);
  root.addEventListener("click",()=>{tap.remove();v.play().catch(end)},{once:true})})});
 tm=setTimeout(end,90000)})}
const hush=f=>(window.SGHUSH||(g=>g()))(f);

/* ===================== PICCOLO — BASE : gros tir de ki rapide ===================== */
NV.gpKiBlast=async(u,v)=>{const c=ctx(u,v);if(!c)return;const{a,e,T,ux,uy,s}=c,z=a.style.zIndex;a.style.zIndex=10;
 const tot=1700,F0=420,F1=670;let L0=null,hitD=0;
 a.animate([{transform:"none"},{transform:`translate(${-ux*10*s}px,${-uy*10*s}px) scale(.97)`,offset:.2},{transform:`translate(${ux*16*s}px,${uy*16*s}px) scale(1.05)`,offset:.28},{transform:"none"}],{duration:tot});
 tint(a,tot,"#b6ff4a");snd(180,0,.4,"sawtooth",.06,620);
 const H=()=>{const r=ctr(a);return{x:r.x+ux*r.w*.35,y:r.y+uy*r.h*.35}};
 try{await stage(tot,(g,t)=>{const h=H();
  if(t<F0){const k=ease(t/F0);dim(g,.25*k);glow(g,h.x,h.y,(30+80*k)*s,PIC.o,.5+.4*k);glow(g,h.x,h.y,(14+38*k)*s,PIC.c,.95);crackle(g,h.x,h.y,s,t,4,PIC.ln,60)}
  else if(t<F1){if(!L0){L0={...h};snd(900,0,.25,"sawtooth",.1,160);nz(0,.2,.4)}const p=ease((t-F0)/(F1-F0)),Pt={x:L0.x+(T.x-L0.x)*p,y:L0.y+(T.y-L0.y)*p};
   dim(g,.25);beam(g,L0,T,p,Math.max(0,p-.5),30*s,0,0,0,PIC);glow(g,Pt.x,Pt.y,95*s,PIC.o,1);glow(g,Pt.x,Pt.y,58*s,PIC.m,1);glow(g,Pt.x,Pt.y,34*s,PIC.c,1)}
  else{if(!hitD){hitD=1;hurt(e,24);nz(0,.5,.6);snd(60,0,.7,"sine",.4,20);snd(1100,0,.18,"sawtooth",.14,100)}
   const q=t-F1;dim(g,.25*cl(1-q/500));impact(g,T.x,T.y,s,q,tot-F1,PIC,1.25);sparks(g,T.x,T.y,F1,t,s,22,PIC);flash(g,.5*(1-q/160))}
 })}finally{a.style.zIndex=z}};

/* ===================== PICCOLO — AVANCÉE : charge, coups, recul, grosse boule de ki ===================== */
NV.gpRushBlast=async(u,v)=>{const c=ctx(u,v);if(!c)return;const{a,e,T,dx,dy,ux,uy,s}=c,z=a.style.zIndex;a.style.zIndex=10;
 const tot=2600,TD0=350,TD1=640,TR1=1060,TC=1080,TF0=1300,TF1=1560;let L0=null,hit1=0,hit2=0,hit3=0,off=0;const K=n=>n/tot;
 a.animate([{transform:"none"},{transform:`translate(${-ux*12*s}px,${-uy*12*s}px) scale(.96)`,offset:K(TD0),easing:"cubic-bezier(.7,0,1,.5)"},
  {transform:`translate(${dx*.82}px,${dy*.82}px)`,offset:K(TD1)},{transform:`translate(${dx*.82+ux*8*s}px,${dy*.82+uy*8*s}px) rotate(3deg)`,offset:K(TD1+90)},{transform:`translate(${dx*.82}px,${dy*.82}px)`,offset:K(TD1+170)},
  {transform:`translate(${dx*.42}px,${dy*.42}px) scale(1.03)`,offset:K(TR1),easing:"ease-out"},{transform:`translate(${dx*.42}px,${dy*.42}px) scale(1.06)`,offset:K(TF1)},{transform:`translate(${dx*.42}px,${dy*.42}px)`,offset:K(1900)},{transform:"none"}],{duration:tot});
 tint(a,tot,"#b6ff4a",24);snd(55,0,.9,"sawtooth",.08,260);
 const H=()=>{const r=ctr(a);return{x:r.x+ux*r.w*.35,y:r.y+uy*r.h*.35}};
 try{await stage(tot,(g,t)=>{const r=ctr(a),h=H();
  if(t<TD0){const k=ease(t/TD0);dim(g,.2*k);aura(g,r.x,r.y+r.h*.5,r.w*1.3,r.h*1.2,t,k*.8,PIC,16)}
  else if(t<TD1){const k=(t-TD0)/(TD1-TD0);dim(g,.2);lines(g,r.x,r.y,Math.atan2(dy,dx),300*s,16,s,.8,"rgba(214,255,96,.9)");
   for(let i=0;i<6;i++)glow(g,r.x-ux*i*30*s,r.y-uy*i*30*s,(64-i*8)*s,PIC.m,.6*(1-i/7))}
  /* coups au contact : deux impacts rapprochés */
  if(t>=TD1&&!hit1){hit1=1;hurt(e,20);nz(0,.35,.5);snd(130,0,.25,"square",.2,40)}
  if(t>=TD1+90&&!hit2){hit2=1;hurt(e,14);nz(0,.25,.4);snd(190,0,.2,"square",.16,50)}
  if(t>=TD1&&t<TD1+300){star(g,T.x-ux*20*s,T.y-uy*20*s,s,t-TD1,PIC);star(g,T.x+14*s,T.y-12*s,s*.8,t-TD1-90,PIC)}
  if(t>=TD1&&t<TR1){const q=t-TD1;glow(g,T.x,T.y,(80+q*.15)*s,PIC.o,.5*(1-q/(TR1-TD1)))}
  /* recul puis boule de ki */
  if(t>=TC&&t<TF0){const k=ease((t-TC)/(TF0-TC));dim(g,.25);glow(g,h.x,h.y,(24+90*k)*s,PIC.o,.7);glow(g,h.x,h.y,(14+46*k)*s,PIC.c,.95);crackle(g,h.x,h.y,s,t,3,PIC.ln,50)}
  if(t>=TF0&&t<TF1){if(!L0){L0={...h};snd(700,0,.3,"sawtooth",.1,140);nz(0,.25,.4)}const p=ease((t-TF0)/(TF1-TF0)),Pt={x:L0.x+(T.x-L0.x)*p,y:L0.y+(T.y-L0.y)*p};
   dim(g,.25);beam(g,L0,T,p,Math.max(0,p-.4),34*s,0,0,0,PIC);glow(g,Pt.x,Pt.y,110*s,PIC.o,1);glow(g,Pt.x,Pt.y,66*s,PIC.m,1);glow(g,Pt.x,Pt.y,40*s,PIC.c,1)}
  if(t>=TF1){if(!hit3){hit3=1;hurt(e,28);nz(0,.7,.7);snd(50,0,.9,"sine",.5,18);snd(1000,0,.2,"sawtooth",.14,90)}
   const q=t-TF1;dim(g,.25*cl(1-q/600));impact(g,T.x,T.y,s,q,tot-TF1,PIC,1.45);sparks(g,T.x,T.y,TF1,t,s,26,PIC);flash(g,.55*(1-q/180))}
 })}finally{a.style.zIndex=z}};

/* ===================== PICCOLO — ULTIME « Relais » : vidéo 1 plein écran ===================== */
NV.gpRelayVideo=async(u,v)=>{
 const c=selfCtx(u);
 if(c){tint(c.a,700,"#b6ff4a",24);snd(60,0,.7,"sawtooth",.1,300);await stage(500,(g,t)=>{const k=ease(t/350);flash(g,.7*k*cl((500-t)/150),"#e8ffb0")})}
 try{await hush(()=>video(CFG.videoRelay,"Touche l’écran pour lancer la vidéo"))}catch(e){console.error("[goku-piccolo-fx]",e)}
 gokuArt(u);const a=uEl(u);if(a)a.animate([{filter:"brightness(3)"},{filter:"none"}],{duration:600})};

/* ===================== GOKU — BASE : Kamehameha ondulant ===================== */
NV.gpKamehameha=async(u,v)=>{const c=ctx(u,v);if(!c)return;const{a,e,T,ux,uy,s}=c,z=a.style.zIndex;a.style.zIndex=10;
 const tot=2500,CH=720,FI=CH+240,HT=FI+60,FD=1750;let hitD=0;const nx=-uy,ny=ux;
 a.animate([{transform:"none"},{transform:`translate(${-ux*14*s}px,${-uy*14*s}px) scale(.96)`,offset:CH/tot},{transform:`translate(${-ux*22*s}px,${-uy*22*s}px) scale(1.03)`,offset:(FI+60)/tot},{transform:`translate(${-ux*22*s}px,${-uy*22*s}px)`,offset:FD/tot},{transform:"none"}],{duration:tot});
 tint(a,tot,"#7fc8ff",22);snd(70,0,.8,"sawtooth",.07,260);
 const H=()=>{const r=ctr(a);return{x:r.x+ux*r.w*.4,y:r.y+uy*r.h*.4}};
 try{await stage(tot,(g,t)=>{const h=H();dim(g,.3*cl(t/300)*cl((tot-t)/400));
  if(t<CH){const k=ease(t/CH);for(let i=0;i<10;i++){const an=h1(i+Math.floor(t/90))*6.283,d=(90-70*k)*s*(.6+h1(i+4)),al=.8*k;glow(g,h.x+Math.cos(an)*d,h.y+Math.sin(an)*d,6*s,GOK.m,al)}
   glow(g,h.x,h.y,(20+90*k)*s,GOK.o,.8);glow(g,h.x,h.y,(10+44*k)*s,GOK.c,.95)}
  else{if(t<CH+8){nz(0,.5,.5);snd(120,0,1.1,"sawtooth",.1,900)}
   const p=ease((t-CH)/240),fade=cl((FD-t)/300),ph=-t*.014,sway=Math.sin(t*.011)*55*s,Tw={x:T.x+nx*sway,y:T.y+ny*sway};
   const tail=t>FD-300?ease((t-(FD-300))/300)*.9:0;
   /* le faisceau ondule et balaie la cible */
   beam(g,h,Tw,p,tail,26*s,22*s,16,ph,GOK,fade);glow(g,h.x,h.y,(70+8*Math.sin(t*.05))*s,GOK.m,.9*fade);glow(g,h.x,h.y,36*s,GOK.c,fade);
   if(p>=1){if(!hitD){hitD=1;hurt(e,26);nz(0,.6,.6);snd(60,0,.9,"sine",.4,20)}
    const q=t-HT;impact(g,Tw.x,Tw.y,s,q,tot-HT,GOK,1.2);sparks(g,T.x,T.y,HT,t,s,22,GOK);if(t<HT+200)flash(g,.4*(1-(t-HT)/200),"#bfe3ff")}}
 })}finally{a.style.zIndex=z}};

/* ===================== GOKU — AVANCÉE : posture défensive ===================== */
NV.gpGuardPose=async(u,v)=>{const c=selfCtx(u);if(!c)return;const{a,A,s}=c,tot=1700;
 a.animate([{transform:"none"},{transform:`translateY(${8*s}px) scale(.94)`,offset:.16},{transform:`translateY(${8*s}px) scale(.95)`,offset:.82},{transform:"none"}],{duration:tot});
 tint(a,tot,"#ffb02e",20);snd(110,0,.5,"sawtooth",.07,360);snd(420,.15,.25,"triangle",.1,900);
 await stage(tot,(g,t)=>{const r=ctr(a),k=ease(t/450),out=cl((tot-t)/350),al=k*out,R=Math.max(r.w,r.h)*.78;
  aura(g,r.x,r.y+r.h*.5,r.w*1.5,r.h*1.4,t,al*.9,ORA,22);
  /* bouclier d'énergie : dôme + alvéoles + ondes */
  g.save();g.globalCompositeOperation="lighter";g.globalAlpha=al*.9;g.lineWidth=4*s;g.strokeStyle=ORA.ring;g.shadowColor="#ffa31a";g.shadowBlur=18;
  g.beginPath();g.ellipse(r.x,r.y,R*(.7+.3*k),R*(.9+.1*k),0,0,Math.PI*2);g.stroke();
  g.lineWidth=1.5*s;g.globalAlpha=al*.5;g.strokeStyle="#fff";
  for(let i=-3;i<=3;i++){g.beginPath();g.ellipse(r.x,r.y,R*.7*Math.abs(Math.cos(i*.22))+4,R,0,0,Math.PI*2);g.stroke()}
  g.restore();glow(g,r.x,r.y,R*1.05,ORA.o,al*.35);
  for(let i=0;i<2;i++){const q=Math.max(0,t-250-i*300);if(q>0&&q<800){g.save();g.globalAlpha=(1-q/800)*.7;g.strokeStyle=GOK.ring;g.lineWidth=4*s;g.beginPath();g.ellipse(r.x,r.y,R*(.8+q/700),R*(1+q/900),0,0,Math.PI*2);g.stroke();g.restore()}}
  /* bras croisés : éclat en X */
  if(t<420){const q=t/420;g.save();g.globalAlpha=1-q;g.strokeStyle="#fff";g.lineWidth=5*s;g.lineCap="round";g.shadowColor="#ffb02e";g.shadowBlur=14;
   g.beginPath();g.moveTo(r.x-60*s,r.y-40*s);g.lineTo(r.x+60*s,r.y+40*s);g.moveTo(r.x+60*s,r.y-40*s);g.lineTo(r.x-60*s,r.y+40*s);g.stroke();g.restore()}
 })};

/* ===================== GOKU — ULTIME : Goku retient la cible, Piccolo tire ===================== */
/* sprite plein cadre posé sur la carte (illustration choisie, indépendante de l'illustration de la carte) */
function sprite(a,src,size,pos,filter){const r=a.getBoundingClientRect(),d=document.createElement("div");
 d.style.cssText="position:fixed;left:"+r.left+"px;top:"+r.top+"px;width:"+r.width+"px;height:"+r.height+"px;margin:0;pointer-events:none;z-index:9050;border-radius:"+(getComputedStyle(a).borderRadius||"10px")+";background:#000 url("+src+") "+pos+" / "+size+" no-repeat;filter:"+filter;
 document.body.appendChild(d);return d}
NV.gpSpecialBeam=async(u,v)=>{let c=ctx(u,v);if(!c)return;
 const kill=c.t.hp<=0;
 /* la cible meurt : la vidéo passe d'abord, puis l'animation reprend au tir (début sauté) */
 if(kill){try{await hush(()=>video(CFG.videoFinish,"Touche l’écran pour lancer la vidéo"))}catch(e){console.error("[goku-piccolo-fx]",e)}c=ctx(u,v);if(!c)return}
 const{a,e,A,T,ux,uy,s}=c,z=a.style.zIndex;a.style.zIndex=10;
 const GRAB=1150,FIRE=2150,END=4700,skip=kill?FIRE:0,tot=END-skip,far=1.7;
 const op=a.style.opacity,pic=sprite(a,CFG.artPiccolo,"112% auto","50% 6%","drop-shadow(0 0 18px #9aff4a)"),gh=sprite(a,CFG.art,"cover","center top","drop-shadow(0 0 16px #ff9a1a)");
 pic.style.zIndex=9049;a.style.opacity=0;
 let bx=T.x+ux*T.h*.5,by=T.y+uy*T.h*.5;bx=Math.max(A.w/2,Math.min(innerWidth-A.w/2,bx));by=Math.max(A.h/2,Math.min(innerHeight-A.h/2,by));
 const ddx=bx-A.x,ddy=by-A.y,mx=ddx/2-uy*170*s,my=ddy/2+ux*170*s;let pin=null,hitD=0,hitAt=0,rel=0,fired=0;
 const cleanup=()=>{try{gh.remove()}catch(_){}try{pic.remove()}catch(_){}try{pin&&pin.cancel()}catch(_){}a.style.opacity=op;a.style.zIndex=z};
 try{
  if(skip){gh.style.transform=`translate(${ddx}px,${ddy}px)`}
  else{gh.style.opacity=0;gh.animate([{transform:"none",opacity:0,offset:0},{transform:"none",opacity:1,offset:.12},{transform:`translate(${mx}px,${my}px)`,opacity:1,offset:.55},{transform:`translate(${ddx}px,${ddy}px)`,opacity:1,offset:1}],{duration:GRAB-250,delay:250,easing:"ease-in-out",fill:"forwards"});
   snd(55,0,2,"sawtooth",.09,300);snd(100,.5,1.4,"sine",.07,420)}
  const F=()=>{const r=ctr(a);return{x:r.x,y:r.y-r.h*.28}};
  await stage(tot,(g,t)=>{const tt=t+skip,r=ctr(a),f=F(),pinned=tt>=GRAB&&tt<FIRE+300;
   dim(g,.4*cl(tt/500)*cl((END-tt)/600));
   if(pinned&&!pin&&!hitD){pin=e.animate([{transform:"translate(0,0)"},{transform:"translate(3px,-2px)"},{transform:"translate(-3px,2px)"},{transform:"translate(0,0)"}],{duration:140,iterations:Infinity})}
   /* Piccolo charge : aura verte, étincelles, boule de ki au bout des doigts */
   if(tt<FIRE+250){const k=ease(tt/FIRE);aura(g,r.x,r.y+r.h*.55,r.w*1.5,r.h*1.5,tt,.4+.5*k,PIC,22);
    glow(g,f.x,f.y,(24+110*k)*s,PIC.o,.5+.4*k);glow(g,f.x,f.y,(12+52*k)*s,PIC.c,.95);crackle(g,f.x,f.y,s,tt,3+Math.round(4*k),PIC.ln,60+60*k)}
   /* Goku (la copie de la carte) bloque la cible : cercles orange + éclairs */
   if(tt>=GRAB&&tt<2900){const q=tt-GRAB,al=cl(q/200)*cl((2900-tt)/250),gx=bx,gy=by;
    glow(g,T.x,T.y,(120+10*Math.sin(tt*.03))*s,ORA.o,.5*al);
    g.save();g.globalCompositeOperation="lighter";g.globalAlpha=.8*al;g.strokeStyle=ORA.ring;g.lineWidth=4*s;g.shadowColor="#ffa31a";g.shadowBlur=14;g.setLineDash([16,10]);g.lineDashOffset=-tt*.06;
    g.beginPath();g.ellipse(T.x,T.y,T.w*.62,T.h*.62,0,0,Math.PI*2);g.stroke();g.restore();
    g.save();g.globalAlpha=.9*al;g.strokeStyle="#ffd27a";g.lineWidth=7*s;g.lineCap="round";g.shadowColor="#ff9a1a";g.shadowBlur=12;
    for(const sd of[-1,1]){g.beginPath();g.moveTo(gx+sd*A.w*.32,gy-A.h*.05);g.lineTo(T.x+sd*T.w*.34,T.y+T.h*.12);g.stroke()}g.restore()}
   /* tir : spirale jaune/violette */
   if(tt>=FIRE){const q=tt-FIRE,p=ease(q/520),Bf={x:f.x+(T.x-f.x)*far,y:f.y+(T.y-f.y)*far},fade=cl((3500-tt)/700);
    if(!fired){fired=1;nz(0,.6,.7);snd(900,0,.5,"sawtooth",.12,120);snd(70,0,1.2,"sine",.4,30)}
    const w=24*s*(1+.1*Math.sin(tt*.06));
    beam(g,f,Bf,p,0,w,0,0,0,{c:"rgba(255,255,220,1)",m:"rgba(255,226,70,.95)",o:"rgba(150,80,255,.6)"},fade);
    g.save();g.globalAlpha=fade;g.globalCompositeOperation="lighter";g.lineCap="round";
    for(let j=0;j<2;j++){const dx=Bf.x-f.x,dy=Bf.y-f.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L;g.strokeStyle=j?"#fff6a8":"#ffd23a";g.lineWidth=6*s;g.shadowColor="#ffe34a";g.shadowBlur=14;g.beginPath();
     for(let i=0;i<=40;i++){const pp=p*i/40,off=w*1.15*Math.sin(pp*34-tt*.03+j*Math.PI);const x=f.x+dx*pp+nx*off,y=f.y+dy*pp+ny*off;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke()}
    g.restore();
    for(let i=0;i<5;i++){const sd=Math.floor(tt/50)+i*11,pp=h1(sd)*p;zig(g,f.x+(Bf.x-f.x)*pp,f.y+(Bf.y-f.y)*pp,Math.atan2(Bf.y-f.y,Bf.x-f.x)+(h1(sd+2)-.5)*1.6,70*s,i%2?"#9b6bff":"#7fe0ff",2*s,sd)}
    glow(g,f.x+(Bf.x-f.x)*p,f.y+(Bf.y-f.y)*p,70*s,"rgba(255,230,80,.9)",fade);
    if(p*far>=1&&!hitD){hitD=1;hitAt=tt;try{pin&&pin.cancel();pin=null}catch(_){}hurt(e,46);nz(0,1.1,.9);snd(40,0,1.4,"sine",.6,14);snd(800,0,.4,"sawtooth",.2,60)}}
   if(hitD){const Qh=Math.max(0,tt-hitAt);
    impact(g,T.x,T.y,s,Qh,END-FIRE-480,{c:"rgba(255,255,235,1)",m:"rgba(255,220,60,.95)",o:"rgba(160,90,255,.7)",ring:"#ffe34a"},1.6);
    sparks(g,T.x,T.y,FIRE+480,tt,s,28,{m:"rgba(255,235,120,1)"});flash(g,.8*(1-Qh/260),"#fff")}
   /* Goku lâché : il disparaît dans l'éclat */
   if(tt>=2650&&!rel){rel=1;gh.animate([{opacity:1,filter:"brightness(1)"},{opacity:0,filter:"brightness(4)"}],{duration:300,fill:"forwards"});glow(g,bx,by,100*s,ORA.m,1)}
  })}
 finally{cleanup()}};

/* ===================== PASSIF — Combinaison du météore ===================== */
NV.gpMeteorCombo=async(u,v,t)=>{const c=ctx(u,v,t);if(!c)return;const{a,e,T,dx,dy,s}=c,z=a.style.zIndex;a.style.zIndex=10;
 const N=8,GAP=140,T0=420,TH=T0+60,TJ=TH+N*GAP+40,TA=TJ+420,TF=TA+520,THIT=TF+230,tot=THIT+1650,K=n=>n/tot,hd=[];
 const kf=[{transform:"none",offset:0},{transform:`translate(${dx*.8}px,${dy*.8}px)`,offset:K(T0),easing:"cubic-bezier(.7,0,1,.5)"}];
 for(let i=0;i<N;i++){const sd=i*5+1,rx=(h1(sd)*2-1)*14*s,ry=(h1(sd+2)*2-1)*10*s,rot=(i%2?1:-1)*(5+4*h1(sd+4));
  kf.push({transform:`translate(${dx*.8+rx}px,${dy*.8+ry}px) rotate(${rot}deg)`,offset:K(TH+i*GAP+GAP*.5)})}
 kf.push({transform:`translate(${dx*.8}px,${dy*.8}px)`,offset:K(TJ)},{transform:`translate(${dx*.92}px,${dy*.92-300*s}px) rotate(-6deg)`,offset:K(TA),easing:"ease-out"},
  {transform:`translate(${dx*.92}px,${dy*.92-300*s}px)`,offset:K(THIT+700)},{transform:"none",offset:1});
 a.animate(kf,{duration:tot});tint(a,tot,"#7fc8ff",22);snd(80,0,.5,"sawtooth",.08,500);let hitK=0,L0=null;
 try{await stage(tot,(g,t)=>{const r=ctr(a);dim(g,.28*cl(t/300)*cl((tot-t)/500));
  if(t<T0){lines(g,r.x,r.y,Math.atan2(dy,dx),300*s,14,s,.8*cl(t/150),"rgba(190,225,255,.9)");for(let i=0;i<5;i++)glow(g,r.x-dx/Math.hypot(dx,dy)*i*28*s,r.y-dy/Math.hypot(dx,dy)*i*28*s,(56-i*8)*s,GOK.m,.5*(1-i/6))}
  /* rafale : poings et pieds en alternance */
  for(let i=0;i<N;i++){const th=TH+i*GAP;if(t>=th&&!hd[i]){hd[i]=1;hurt(e,i%2?10:-10);nz(0,.18,.35);snd(i%2?140:210,0,.12,"square",.16,50)}
   if(t>=th&&t<th+280){const sd=i*5+1,px=T.x+(h1(sd+6)*2-1)*T.w*.32,py=T.y+(h1(sd+7)*2-1)*T.h*.32;star(g,px,py,s*(i%2?1.15:.9),t-th,GOK);
    if(i%2){g.save();g.globalAlpha=1-(t-th)/280;g.strokeStyle="#cfe9ff";g.lineWidth=5*s;g.lineCap="round";g.beginPath();g.arc(px,py+30*s,50*s,Math.PI*1.1,Math.PI*1.8);g.stroke();g.restore()}}}
  if(t>=TJ&&t<TA){glow(g,r.x,r.y,90*s,GOK.m,.7);for(let i=1;i<6;i++)glow(g,r.x,r.y+i*34*s,(70-i*9)*s,GOK.o,.5-i*.07)}
  /* Kamehameha depuis les airs, vers le sol */
  if(t>=TA&&t<TF){const k=ease((t-TA)/(TF-TA));glow(g,r.x,r.y+r.h*.25,(24+90*k)*s,GOK.o,.8);glow(g,r.x,r.y+r.h*.25,(12+44*k)*s,GOK.c,.95);crackle(g,r.x,r.y+r.h*.25,s,t,3,GOK.ln,60)}
  if(t>=TF){const hnd={x:r.x,y:r.y+r.h*.3},p=ease((t-TF)/220);
   if(!L0){L0=1;nz(0,.5,.5);snd(120,0,1,"sawtooth",.1,900)}
   beam(g,hnd,T,p,0,28*s,14*s,14,-t*.014,GOK,t<tot-700?1:cl((tot-t)/700));glow(g,hnd.x,hnd.y,(64+8*Math.sin(t*.05))*s,GOK.m,.9);
   if(p>=1){if(!hitK){hitK=1;hurt(e,40);nz(0,.8,.7);snd(50,0,1,"sine",.5,16)}
    const q=t-THIT;impact(g,T.x,T.y,s,q,tot-THIT,GOK,1.5);sparks(g,T.x,T.y,THIT,t,s,26,GOK);if(q<180)flash(g,.5*(1-q/180),"#bfe3ff");
    for(let i=0;i<3;i++){const rr=Math.max(0,q-i*130);g.save();g.globalAlpha=cl(1-q/1200)*(1-i*.25);g.strokeStyle=GOK.ring;g.lineWidth=(7-i*2)*s;g.beginPath();g.ellipse(T.x,T.y+40*s,(20+rr*.7)*s,(8+rr*.22)*s,0,0,Math.PI*2);g.stroke();g.restore()}}}
 })}finally{a.style.zIndex=z}};

/* ===================== BRANCHEMENTS (aucune règle de jeu modifiée) ===================== */
/* 1) vfx : posé sur l'attaque juste avant doAct, d'après les marqueurs du kit */
const KEYS=m=>m.gpBase?"gpKiBlast":m.gpAdv?"gpRushBlast":m.gpTransform?"gpRelayVideo":m.gpGBase?"gpKamehameha":m.gpGuard?"gpGuardPose":m.gpUlt?"gpSpecialBeam":null;
const _da=doAct;
doAct=function(u,k,t){try{const mv=isGP(u)&&u.mv[k];if(mv&&!mv.vfx){const key=KEYS(mv);if(key)mv.vfx=key}}catch(e){console.error("[goku-piccolo-fx]",e)}
 const was=isGP(u)&&u.gpForm,r=_da.apply(this,arguments);
 try{if(isGP(u)&&u.gpForm&&!was){const w=B&&B.la&&B.la.mv&&B.la.mv.vfx=="gpRelayVideo";if(w)u.gpArtWait=1;else gokuArt(u)}}catch(e){console.error("[goku-piccolo-fx]",e)}
 return r};
/* 2) passif : le kit déclenche le contre dans hit() — on repère le déclenchement, l'animation est jouée à la fin de castAnim */
const _hit=hit;
hit=function(a,d,mv){const r=_hit.apply(this,arguments);
 try{if(isGP(d)&&d.gpMeteorPending){d.gpMeteorPending=0;a.va="gpMeteorCombo";NV.gpMeteorCombo(d,"gpMeteorCombo",a).catch(e=>console.error("[goku-piccolo-fx]",e))}}catch(e){console.error("[goku-piccolo-fx]",e)}
 return r};
})();
