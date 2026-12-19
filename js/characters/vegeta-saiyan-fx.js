/* =====================================================================
   VEGETA (Saiyan Saga) + OOZARU — animations (CSS / SVG / DOM, aucun emoji dans les effets)
   À charger APRÈS vegeta-saiyan.js (qui déclare les kits et appelle ces animations par leur nom « vfx »).
   Aucune mécanique ici : seuls le rendu, la vidéo Oozaru et la garde « aucun dégât pendant la cinématique » vivent dans ce fichier.

   NV.vsBarrage     Ki blast barrage    10 salves alternées, traînées, 10 impacts distincts
   NV.vsExplosive   Explosive wave      aura qui monte, onde de choc circulaire, dôme d'énergie
   NV.vsGalick      Canon Galick        sphère violette, éclairs, grand rayon turbulent, explosion
   NV.ozPunch       Coup de poing       poings géants qui écrasent chaque cible, poussière, fissures
   NV.ozJump        Saut                accroupi, envol hors écran, ombres au sol, chute et onde de choc
   NV.ozMouthBeam   Mouth beam          rugissement, charge dans la gueule, rayon massif qui balaie
   VEGETA_SAIYAN_FX.oozaruVideo   lune + vidéo de transformation (assets/video/Oozaru_vegeta.mp4)
   Passif Oozaru    aura défensive dorée suivie après chaque render (intensité = ennemis vivants × stats restantes)
   Transformation   apparition Oozaru / retour à la forme normale détectés via u.oz au render (aucun hook gameplay)
   ===================================================================== */
(function(){
"use strict";
if(typeof NV==="undefined"||typeof uEl!=="function"||typeof ctr!=="function")return;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const SC=()=>Math.max(.7,Math.min(1.35,Math.min(innerWidth,innerHeight)/650));
const R=(a,b)=>a+Math.random()*(b-a);
const tn=(...a)=>{try{tone(...a)}catch(e){}},nz=(...a)=>{try{noise(...a)}catch(e){}};
const at=(x,y,s,r)=>`translate(-50%,-50%) translate(${x}px,${y}px) scale(${s}) rotate(${r||0}deg)`;
const FOES=u=>{try{return window.SOLO.FO(u)}catch(e){return[]}};
/* pas de filtre sur les PV : une cible tuée par le coup doit quand même recevoir l'animation */
const tgs=(u,v)=>FOES(u).filter(x=>x.va===v).map(z=>({z,e:uEl(z)})).filter(o=>o.e);
const AU=window.VEGETA_AURA||"";
const BLUE={mid:"#a8e0ff",edge:"#2f8bff",glow:"#3aa0ff",dim:"radial-gradient(circle at 50% 55%,#0a1a3a22,#02061ab8 88%)"};
const PURP={mid:"#d8a8ff",edge:"#8a2be2",glow:"#a34cff",dim:"radial-gradient(circle at 50% 55%,#2a0a4a22,#10021fc0 88%)"};
const ORG={mid:"#ffd27a",edge:"#ff8a1f",glow:"#ff9d2e",dim:"radial-gradient(circle at 50% 60%,#3a180622,#120602c0 88%)"};

/* Sécurité : aucune attaque ne peut infliger de dégâts pendant la cinématique Oozaru. */
const _hit=hit;
hit=function(a,d,mv){if(B&&B.vsOozaruVideo)return 0;return _hit.apply(this,arguments)};

const sty=document.createElement("style");
sty.textContent=".vsfx{position:fixed;pointer-events:none;z-index:9000;left:0;top:0;will-change:transform,opacity}"+
".vsaura{position:fixed;pointer-events:none;z-index:66;border-radius:50%;mix-blend-mode:screen;transition:opacity 1.3s ease,transform 1.3s ease;"+
"background:radial-gradient(ellipse at 50% 58%,rgba(255,226,140,.55) 0,rgba(255,160,50,.34) 42%,rgba(255,120,20,.0) 70%);animation:vsPulse 1.9s ease-in-out infinite}"+
"@keyframes vsPulse{0%,100%{filter:brightness(1) blur(2px)}50%{filter:brightness(1.35) blur(3px)}}";
document.head.appendChild(sty);
if(!document.getElementById("vs-turb")){const d=document.createElement("div");d.id="vs-turb";d.style.cssText="position:absolute;width:0;height:0;overflow:hidden";
 d.innerHTML='<svg width="0" height="0"><filter id="vs-turb-f" x="-10%" y="-40%" width="120%" height="180%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.06" numOctaves="2" seed="3"><animate attributeName="baseFrequency" dur="0.9s" values="0.012 0.06;0.016 0.08;0.012 0.06" repeatCount="indefinite"/></feTurbulence><feDisplacementMap in="SourceGraphic" scale="46"/></filter></svg>';
 document.body.appendChild(d)}

/* ---------- primitives ---------- */
function fx(x,y,style,frames,opt){const e=document.createElement("div");e.className="vsfx";e.style.cssText=`left:${x}px;top:${y}px;${style}`;document.body.appendChild(e);
 e.animate(frames,{fill:"both",easing:"ease-out",...opt}).onfinish=()=>e.remove();return e}
function glow(p,sz,col,dur,delay,peak){fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(#fff,${col} 42%,transparent 70%);mix-blend-mode:screen`,
 [{transform:at(0,0,.2),opacity:0},{transform:at(0,0,.7),opacity:peak||1,offset:.22},{transform:at(0,0,1.5),opacity:0}],{duration:dur,delay:delay||0})}
function ring(p,col,sz,dur,delay,w,end){fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;border:${w||4}px solid ${col};box-shadow:0 0 24px ${col},inset 0 0 24px ${col}`,
 [{transform:at(0,0,.1),opacity:0},{transform:at(0,0,.3),opacity:1,offset:.12},{transform:at(0,0,end||1),opacity:0}],{duration:dur,delay:delay||0})}
/* onde de choc au sol (anneau aplati) */
function gring(p,col,sz,dur,delay,w,end,flat){const f=flat||.36,E=end||4;
 fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;border:${w||5}px solid ${col};box-shadow:0 0 22px ${col},inset 0 0 22px ${col}`,
 [{transform:`translate(-50%,-50%) scale(.1,${.1*f})`,opacity:0},{transform:`translate(-50%,-50%) scale(${E*.15},${E*.15*f})`,opacity:1,offset:.12},{transform:`translate(-50%,-50%) scale(${E},${E*f})`,opacity:0}],{duration:dur,delay:delay||0})}
function sparks(p,n,dist,dur,cols){for(let i=0;i<n;i++){const a=Math.random()*6.283,d=dist*(.3+Math.random()*.7),sz=R(3,8),c=cols[i%cols.length];
 fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:${c};box-shadow:0 0 8px ${c}`,
  [{transform:at(0,0,1),opacity:1},{transform:at(Math.cos(a)*d,Math.sin(a)*d,.3),opacity:0}],{duration:dur*(.7+Math.random()*.6)})}}
function flash(ms,col,peak){fx(0,0,`width:100vw;height:100vh;background:${col||"#fff"}`,[{opacity:0},{opacity:peak==null?.8:peak,offset:.15},{opacity:0}],{duration:ms})}
function dim(ms,bg){fx(0,0,`width:100vw;height:100vh;background:${bg}`,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.88},{opacity:0}],{duration:ms})}
function shk(u,amp,ms){const e=u&&uEl(u);if(!e)return;const k=[{transform:"none"}];for(let i=0;i<8;i++)k.push({transform:`translate(${(i%2?-1:1)*amp*(1-i/9)}px,${(i%3-1)*amp*.4}px)`});k.push({transform:"none"});e.animate(k,{duration:ms||360})}
function quake(amp,ms){const e=document.getElementById("w")||document.body,k=[{transform:"none"}];for(let i=0;i<14;i++)k.push({transform:`translate(${R(-1,1)*amp*(1-i/15)}px,${R(-1,1)*amp*(1-i/15)}px)`});k.push({transform:"none"});e.animate(k,{duration:ms})}
function bar(p,ang,len,h,bg,sh,frames,opt){return fx(p.x,p.y-h/2,`width:${len}px;height:${h}px;border-radius:${h}px;transform-origin:0 50%;background:${bg};box-shadow:${sh||"none"}`,frames,{easing:"linear",...opt})}
function ghost(a,col){if(!a.isConnected)return;const r=a.getBoundingClientRect(),c=a.cloneNode(true);c.removeAttribute("id");c.removeAttribute("data-u");
 c.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;pointer-events:none;z-index:68;transform:none;filter:drop-shadow(0 0 12px ${col}) saturate(1.4)`;
 (a.closest(".cbt")||document.body).appendChild(c);c.animate([{opacity:.6},{opacity:0}],{duration:420,fill:"forwards"}).onfinish=()=>c.remove()}
function orb(p,sz,C,frames,opt){return fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(#fff 0,${C.mid} 38%,${C.edge} 66%,transparent 74%);box-shadow:0 0 ${sz*.5}px ${C.glow};mix-blend-mode:screen`,frames,opt)}
function dust(p,n,s,spread,col){for(let i=0;i<n;i++){const sz=R(40,90)*s,dir=Math.random()<.5?-1:1,dx=R(.3,1)*spread*dir,dy=R(-60,-10)*s;
 fx(p.x+R(-spread*.2,spread*.2),p.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(${col||"rgba(200,170,125,.85)"},rgba(120,100,80,.4) 55%,transparent 72%);filter:blur(5px)`,
  [{transform:at(0,0,.3),opacity:.9},{transform:at(dx*.6,dy,1),opacity:.7,offset:.4},{transform:at(dx,dy*1.4-20,1.7),opacity:0}],{duration:R(700,1200)})}}
function debris(p,n,s,power){for(let i=0;i<n;i++){const sz=R(8,22)*s,dx=R(-1,1)*power,up=R(.5,1)*power*.9;
 fx(p.x,p.y,`width:${sz}px;height:${sz*.7}px;background:linear-gradient(135deg,#8a6f4d,#4a3a28);clip-path:polygon(10% 0,100% 30%,80% 100%,0 70%)`,
  [{transform:at(0,0,1,0),opacity:1},{transform:at(dx*.55,-up,1,R(90,360)),opacity:1,offset:.45,easing:"ease-out"},{transform:at(dx,power*.25,.8,R(360,720)),opacity:0,easing:"ease-in"}],{duration:R(800,1300),easing:"linear"})}}
function svgLayer(dur){const NS="http://www.w3.org/2000/svg",sv=document.createElementNS(NS,"svg");
 sv.setAttribute("viewBox",`0 0 ${innerWidth} ${innerHeight}`);sv.style.cssText="position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:8999";document.body.appendChild(sv);
 sv.animate([{opacity:1},{opacity:1,offset:.7},{opacity:0}],{duration:dur,fill:"forwards"}).onfinish=()=>sv.remove();return sv}
/* fissures du sol qui partent d'un point */
function cracks(p,n,len,dur,col){const NS="http://www.w3.org/2000/svg",sv=svgLayer(dur);
 for(let i=0;i<n;i++){let x=p.x,y=p.y,a=(i/n)*6.283+R(-.2,.2),d="M"+x+","+y;
  for(let k=0;k<4;k++){a+=R(-.35,.35);const l=len/4*R(.7,1.2);x+=Math.cos(a)*l;y+=Math.sin(a)*l*.45;d+=" L"+x.toFixed(1)+","+y.toFixed(1)}
  const pa=document.createElementNS(NS,"path");pa.setAttribute("d",d);pa.setAttribute("fill","none");pa.setAttribute("stroke",col||"#2a1c10");pa.setAttribute("stroke-width",R(2,5));pa.setAttribute("stroke-linecap","round");sv.appendChild(pa);
  const L=pa.getTotalLength();pa.style.strokeDasharray=L;pa.style.strokeDashoffset=L;pa.animate([{strokeDashoffset:L},{strokeDashoffset:0}],{duration:260,fill:"forwards",easing:"ease-out"})}}
/* éclair court autour d'une source d'énergie */
function bolt(p,len,col,dur){const NS="http://www.w3.org/2000/svg",sv=svgLayer(dur||180);sv.style.zIndex=9000;
 let x=p.x,y=p.y,a=R(0,6.283),d="M"+x+","+y;for(let k=0;k<6;k++){a+=R(-.7,.7);x+=Math.cos(a)*len/6;y+=Math.sin(a)*len/6;d+=" L"+x.toFixed(1)+","+y.toFixed(1)}
 for(const [w,c] of[[6,col],[2,"#fff"]]){const pa=document.createElementNS(NS,"path");pa.setAttribute("d",d);pa.setAttribute("fill","none");pa.setAttribute("stroke",c);pa.setAttribute("stroke-width",w);pa.setAttribute("stroke-linecap","round");pa.style.filter=`drop-shadow(0 0 6px ${col})`;sv.appendChild(pa)}}
/* particules d'énergie aspirées vers un point */
function converge(p,n,dist,dur,col,sz){for(let i=0;i<n;i++){const a=R(0,6.283),d=dist*R(.6,1.1),z=sz||6;
 fx(p.x,p.y,`width:${z}px;height:${z}px;border-radius:50%;background:${col};box-shadow:0 0 10px ${col}`,
  [{transform:at(Math.cos(a)*d,Math.sin(a)*d,1),opacity:0},{transform:at(Math.cos(a)*d*.8,Math.sin(a)*d*.8,1.1),opacity:1,offset:.2},{transform:at(0,0,.2),opacity:0}],{duration:dur*R(.7,1),delay:R(0,dur*.8),easing:"ease-in"})}}
/* l'aura bleue (image fournie) ; teinte modifiable par filtre */
function aura(A,dur,filt,scale,to){const h=A.h*1.9*(scale||1);
 return fx(A.x,A.y-A.h*.12,`width:${h}px;height:${h}px;mix-blend-mode:screen;filter:${filt||"drop-shadow(0 0 16px #3aa0ff)"};background:${AU?`url(${AU}) center/contain no-repeat`:"radial-gradient(#fff,#58b4ff 40%,transparent 70%)"}`,
  to?[{transform:at(0,0,.9),opacity:1},{transform:at(to.x,to.y,1.15),opacity:1,offset:.8},{transform:at(to.x,to.y,1.4),opacity:0}]
    :[{transform:at(0,0,.5),opacity:0},{transform:at(0,0,1),opacity:1,offset:.2},{transform:at(0,0,1.08),opacity:.95,offset:.75},{transform:at(0,0,1.3),opacity:0}],{duration:dur})}
/* rayon : couches superposées, balayage d'un angle à l'autre, épaisseur qui ondule */
function beamFrames(a1,a2,amp,N){const f=[{transform:`rotate(${a1}deg) scale(0,1)`,opacity:1,offset:0}];
 for(let i=1;i<N;i++){const t=i/N,k=t<.34?0:t>.66?1:(t-.34)/.32,an=a1+(a2-a1)*k;
  f.push({transform:`rotate(${an}deg) scale(1,${(1+R(-amp,amp)).toFixed(3)})`,opacity:1,offset:Math.max(t,.06)})}
 f.push({transform:`rotate(${a2}deg) scale(1,0)`,opacity:0,offset:1});return f}
/* particules qui filent le long du rayon en spirale */
function beamFlow(F,ang,len,n,sz,cols,dur,spread){const ux=Math.cos(ang*Math.PI/180),uy=Math.sin(ang*Math.PI/180),px=-uy,py=ux;
 for(let i=0;i<n;i++){const c=cols[i%cols.length],o1=R(-spread,spread),o2=R(-spread,spread),o3=R(-spread,spread),d=len;
  fx(F.x,F.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:${c};box-shadow:0 0 12px ${c};mix-blend-mode:screen`,
   [{transform:at(px*o1,py*o1,.6),opacity:0},{transform:at(ux*d*.3+px*o2,uy*d*.3+py*o2,1),opacity:1,offset:.25},{transform:at(ux*d*.65+px*o3,uy*d*.65+py*o3,1.1),opacity:1,offset:.6},{transform:at(ux*d,uy*d,.5),opacity:0}],{duration:dur*R(.7,1),delay:R(0,dur*.5),easing:"linear"})}}

/* =====================================================================
   VEGETA — Ki blast barrage : posture de combat, mains qui tirent à tour de rôle, 10 impacts distincts
   ===================================================================== */
NV.vsBarrage=async(u,v)=>{const a=uEl(u),L=tgs(u,v);if(!a||!L.length)return;
 const s=SC(),C=BLUE,A=ctr(a),prev=a.style.zIndex;a.style.zIndex=10;
 const F1=ctr(L[0].e),sg=Math.sign(F1.x-A.x)||1,N=10,GAP=150,TT=450+N*GAP+750;
 dim(TT-100,C.dim);
 a.animate([{transform:"none"},{transform:`translate(${-sg*8*s}px,${-4*s}px) scale(1.04) rotate(${-sg*2}deg)`,offset:.12},{transform:`translate(${-sg*8*s}px,${-4*s}px) scale(1.04) rotate(${-sg*2}deg)`,offset:.9},{transform:"none"}],{duration:TT});
 aura(A,TT,"drop-shadow(0 0 14px #3aa0ff)",.9);
 tn(500,0,.25,"sine",.06,200);glow(A,260*s,C.glow,500,0,.6);converge({x:A.x+sg*A.w*.3,y:A.y},12,120*s,420,C.mid,5);
 for(let i=0;i<N;i++){const o=L[i%L.length],P=ctr(o.e),hand=i%2?1:-1;
  const H={x:A.x+sg*A.w*.34,y:A.y-A.h*.02+hand*A.h*.13};
  const P2={x:P.x+R(-.28,.28)*P.w,y:P.y+R(-.3,.3)*P.h},dx=P2.x-H.x,dy=P2.y-H.y,dist=Math.hypot(dx,dy)||1,ang=Math.atan2(dy,dx)*180/Math.PI,fl=Math.round(Math.max(170,Math.min(300,dist*.5)));
  setTimeout(()=>{
   glow(H,76*s,C.glow,220,0,.95);ring(H,C.mid,44*s,260,0,3,3);nz(0,.05,.16);tn(520+i*30,0,.1,"square",.1,-200);
   try{a.animate([{transform:"none"},{transform:`translate(${-sg*6*s}px,${hand*2*s}px) rotate(${hand*2.2}deg)`,offset:.4},{transform:"none"}],{duration:150,composite:"add"})}catch(e){}
   orb(H,36*s,C,[{transform:at(0,0,.6),opacity:1},{transform:at(dx,dy,1),opacity:1,offset:.9},{transform:at(dx,dy,1.3),opacity:0}],{duration:fl,easing:"linear"});
   bar(H,ang,dist,13*s,`linear-gradient(90deg,transparent,${C.mid}aa 55%,#fff)`,`0 0 14px ${C.glow}`,
    [{transform:`rotate(${ang}deg) scale(0,1)`,opacity:.9},{transform:`rotate(${ang}deg) scale(1,1)`,opacity:.9,offset:.6},{transform:`rotate(${ang}deg) scale(1,.2)`,opacity:0}],{duration:fl+140});
   setTimeout(()=>{const last=i==N-1;nz(0,last?.3:.1,last?.45:.3);tn(180+R(0,120),0,.1,"square",.1,60);
    glow(P2,(last?240:120)*s,C.glow,last?600:320);ring(P2,"#fff",(last?130:70)*s,last?560:320,0,last?5:3,3);
    sparks(P2,last?18:8,(last?120:70)*s,last?600:360,["#fff",C.mid,C.edge]);shk(o.z,last?12:6,last?320:160);
    if(last){flash(180,"#fff",.4);quake(7*s,360)}
    o.e.animate([{filter:"brightness(2.4)"},{filter:"none"}],{duration:last?420:200})},fl)
  },450+i*GAP)}
 await wait(TT);a.style.zIndex=prev};

/* =====================================================================
   VEGETA — Explosive wave : l'énergie se concentre, puis explosion circulaire autour de lui
   ===================================================================== */
NV.vsExplosive=async(u,v)=>{const a=uEl(u),L=tgs(u,v);if(!a||!L.length)return;
 const s=SC(),C={mid:"#cfeeff",edge:"#3aa0ff",glow:"#4db2ff"},A=ctr(a),prev=a.style.zIndex,TT=3300,BL=1350;a.style.zIndex=10;
 const Rm=Math.hypot(innerWidth,innerHeight)*.62,gr={x:A.x,y:A.y+A.h*.42};
 dim(TT-200,BLUE.dim);
 /* tremblement croissant puis détente du corps */
 const kf=[{transform:"none",offset:0}];for(let i=1;i<=14;i++){const am=i*.7*s;kf.push({transform:`translate(${R(-am,am)}px,${R(-am,am)*.5}px) scale(${1+i*.006})`,offset:i/14*BL/TT})}
 kf.push({transform:`scale(1.16) translateY(${-8*s}px)`,offset:(BL+160)/TT,easing:"ease-out"},{transform:"scale(1.04)",offset:(BL+900)/TT},{transform:"none",offset:1});
 a.animate(kf,{duration:TT});
 /* charge : aura qui monte, anneaux aspirés, particules, sol qui craque */
 tn(140,0,1.3,"sawtooth",.06,640);tn(300,0,1.3,"sine",.05,500);
 aura(A,BL+500,"drop-shadow(0 0 22px #3aa0ff) brightness(1.15)",1.1);
 glow(A,300*s,C.glow,1200,0,.6);
 for(let i=0;i<3;i++)fx(A.x,A.y,`width:${240*s}px;height:${240*s}px;border-radius:50%;border:4px solid ${C.mid};box-shadow:0 0 20px ${C.glow},inset 0 0 20px ${C.glow}`,
  [{transform:at(0,0,3.4),opacity:0},{transform:at(0,0,1.9),opacity:.9,offset:.5},{transform:at(0,0,.3),opacity:0}],{duration:760,delay:120+i*340,easing:"ease-in"});
 converge(A,34,230*s,1200,C.mid,6);
 for(let i=0;i<4;i++)setTimeout(()=>{gring(gr,C.edge,110*s,500,0,3,2.4);dust(gr,2,s*.6,90*s,"rgba(170,200,230,.7)")},200+i*280);
 setTimeout(()=>cracks(gr,8,120*s,1600,"#14202e"),700);
 /* explosion */
 setTimeout(()=>{
  nz(0,1,.7);tn(46,0,1.2,"sine",.5,20);tn(180,0,.6,"sawtooth",.12,60);flash(480,"#fff",.95);
  glow(A,900*s,C.glow,1000);glow(A,520*s,"#fff",760);
  fx(A.x,A.y,`width:${400*s}px;height:${400*s}px;border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.92) 0,rgba(150,215,255,.6) 42%,rgba(60,150,255,.28) 62%,transparent 70%);mix-blend-mode:screen`,
   [{transform:at(0,0,.15),opacity:1},{transform:at(0,0,Rm*2/(400*s)*.55),opacity:.85,offset:.45},{transform:at(0,0,Rm*2/(400*s)),opacity:0}],{duration:1000});
  ring(A,"#fff",260*s,1000,0,9,Rm*2/(260*s));ring(A,C.edge,220*s,1100,140,7,Rm*2/(220*s)*.85);ring(A,C.mid,180*s,1200,300,5,Rm*2/(180*s)*.7);
  gring(gr,"#fff",240*s,1000,0,8,Rm*2/(240*s),.34);gring(gr,C.edge,200*s,1100,160,6,Rm*2/(200*s)*.8,.34);
  for(let i=0;i<18;i++){const an=i*20+R(-5,5);bar(A,an,Rm*R(.5,.95),R(6,13)*s,`linear-gradient(90deg,#fff,${C.mid} 30%,transparent)`,`0 0 12px ${C.glow}`,
   [{transform:`rotate(${an}deg) scale(0,1)`,opacity:1},{transform:`rotate(${an}deg) scale(1,1)`,opacity:.9,offset:.3},{transform:`rotate(${an}deg) scale(1,.2)`,opacity:0}],{duration:R(550,800)})}
  sparks(A,44,Rm*.55,1100,["#fff",C.mid,C.edge]);quake(22*s,1000);
  try{a.animate([{filter:"none"},{filter:"brightness(2.2) drop-shadow(0 0 28px #3aa0ff)",offset:.3},{filter:"none"}],{duration:1000})}catch(e){}
  for(const o of L){const P=ctr(o.e),dxx=P.x-A.x,dyy=P.y-A.y,d=Math.hypot(dxx,dyy)||1,ux=dxx/d,uy=dyy/d,dl=Math.min(650,d/Rm*620);
   setTimeout(()=>{nz(0,.4,.5);tn(110,0,.3,"square",.16,40);flash(160,"#fff",.5);glow(P,380*s,C.glow,600);ring(P,"#fff",160*s,600,0,6,4);sparks(P,20,170*s,700,["#fff",C.mid,C.edge]);
    shk(o.z,22,650);quake(10*s,400);
    o.e.animate([{transform:"none",filter:"brightness(3.4) saturate(.4)"},{transform:`translate(${ux*60*s}px,${uy*34*s}px) scale(.96)`,filter:"brightness(1.8)",offset:.3,easing:"ease-out"},{transform:"none",filter:"none"}],{duration:900})},dl)}
 },BL);
 await wait(TT);a.style.zIndex=prev};

/* =====================================================================
   VEGETA — Canon Galick : mains rassemblées, sphère violette, éclairs, grand rayon turbulent
   ===================================================================== */
NV.vsGalick=async(u,v)=>{const a=uEl(u),L=tgs(u,v);if(!a||!L.length)return;
 const s=SC(),C=PURP,A=ctr(a),prev=a.style.zIndex,TT=4700,FIRE=2300,BD=1750;a.style.zIndex=10;
 const G={x:L.reduce((m,o)=>m+ctr(o.e).x,0)/L.length,y:L.reduce((m,o)=>m+ctr(o.e).y,0)/L.length},sg=Math.sign(G.x-A.x)||1;
 const H={x:A.x+sg*A.w*.3,y:A.y+A.h*.1},ang=Math.atan2(G.y-H.y,G.x-H.x)*180/Math.PI,len=Math.hypot(innerWidth,innerHeight)*1.25;
 const ux=Math.cos(ang*Math.PI/180),uy=Math.sin(ang*Math.PI/180);
 dim(TT-200,C.dim);
 /* posture : mains jointes sur le côté, corps penché, puis poussée en avant */
 a.animate([{transform:"none",offset:0,easing:"ease-out"},
  {transform:`translate(${-sg*20*s}px,${8*s}px) rotate(${-sg*8}deg) scale(1.04)`,offset:480/TT},
  {transform:`translate(${-sg*24*s}px,${10*s}px) rotate(${-sg*9}deg) scale(1.06)`,offset:(FIRE-80)/TT,easing:"ease-in"},
  {transform:`translate(${sg*16*s}px,0) rotate(${sg*4}deg) scale(1.1)`,offset:(FIRE+130)/TT},
  {transform:`translate(${sg*8*s}px,0) rotate(${sg*2}deg) scale(1.08)`,offset:(FIRE+BD)/TT},{transform:"none",offset:1}],{duration:TT});
 /* charge */
 tn(120,0,2,"sawtooth",.06,780);tn(240,0,2,"sine",.05,600);
 aura(A,FIRE+300,"hue-rotate(72deg) saturate(1.7) drop-shadow(0 0 24px #a34cff) brightness(1.1)",1.15);
 glow(A,340*s,C.glow,1500,0,.55);
 orb(H,210*s,C,[{transform:at(0,0,.08),opacity:.3},{transform:at(0,0,.55),opacity:.9,offset:.6},{transform:at(0,0,1),opacity:1,offset:.94},{transform:at(0,0,1.3),opacity:0}],{duration:FIRE-150,delay:150,easing:"ease-in"});
 converge(H,46,240*s,1900,C.mid,6);
 for(let i=0;i<11;i++)setTimeout(()=>bolt(H,R(60,140)*s,C.glow,170),420+i*165);
 for(let i=0;i<5;i++)setTimeout(()=>{gring({x:A.x,y:A.y+A.h*.42},C.glow,120*s,560,0,3,2.8);dust({x:A.x,y:A.y+A.h*.42},2,s*.6,100*s,"rgba(160,120,200,.65)")},250+i*330);
 setTimeout(()=>cracks({x:A.x,y:A.y+A.h*.42},9,150*s,2200,"#2a0a4a"),800);
 /* tir */
 setTimeout(()=>{
  nz(0,.8,.6);tn(70,0,1.5,"sawtooth",.18,60);tn(300,0,1.6,"sine",.12,-200);flash(380,"#f1ddff",.92);ghost(a,"#e0b8ff");
  glow(H,460*s,C.glow,1300);glow(H,240*s,"#fff",900);ring(H,"#fff",180*s,800,0,7,4);ring(H,C.edge,150*s,900,120,5,5);
  const bw=(h,bg,sh,flt)=>bar(H,ang,len,h,bg,sh,beamFrames(ang,ang,.1,18),{duration:BD,...(flt?{}:{})});
  const outer=bar(H,ang,len,200*s,`linear-gradient(transparent,${C.edge}66 25%,${C.edge}aa 50%,${C.edge}66 75%,transparent)`,`0 0 60px ${C.glow}`,beamFrames(ang,ang,.12,18),{duration:BD});
  try{outer.style.filter="url(#vs-turb-f)"}catch(e){}
  bw(124*s,`linear-gradient(transparent,${C.glow}aa 28%,${C.mid} 50%,${C.glow}aa 72%,transparent)`,`0 0 40px ${C.glow}`);
  bw(66*s,`linear-gradient(transparent,${C.mid} 22%,#fff 50%,${C.mid} 78%,transparent)`,`0 0 30px ${C.mid}`);
  bw(26*s,"#fff",`0 0 22px #fff,0 0 46px ${C.mid}`);
  beamFlow(H,ang,len*.85,34,10*s,["#fff",C.mid,C.glow],BD*.8,70*s);
  for(let i=0;i<7;i++)setTimeout(()=>{bolt({x:H.x+ux*R(60,500)*s,y:H.y+uy*R(60,500)*s},R(80,170)*s,C.mid,150)},80+i*190);
  quake(12*s,BD);
  /* impacts */
  for(const o of L){const P=ctr(o.e),d=Math.hypot(P.x-H.x,P.y-H.y),dl=Math.min(420,120+d*.25);
   setTimeout(()=>{nz(0,.8,.6);tn(55,0,1,"sine",.45,20);flash(360,"#fff",.85);
    glow(P,640*s,C.glow,1000);glow(P,380*s,"#fff",760);ring(P,"#fff",230*s,850,0,7,5);ring(P,C.edge,190*s,950,130,6,6);gring({x:P.x,y:P.y+P.h*.38},C.mid,170*s,900,0,5,6,.34);
    sparks(P,34,270*s,1000,["#fff",C.mid,C.edge]);dust({x:P.x,y:P.y+P.h*.4},6,s,200*s,"rgba(170,120,220,.7)");quake(20*s,900);shk(o.z,26,800);
    o.e.animate([{transform:"none",filter:"brightness(4) saturate(.3)"},{transform:`translate(${ux*46*s}px,${uy*26*s}px) scale(.95)`,filter:"brightness(2)",offset:.25,easing:"ease-out"},{transform:"none",filter:"none"}],{duration:1100})},dl)}
  setTimeout(()=>{flash(520,"#fff",1);glow(G,900*s,C.glow,1200);glow(G,520*s,"#fff",900);ring(G,"#fff",320*s,1100,0,9,6.5);ring(G,C.glow,260*s,1200,170,7,7.5);quake(24*s,1100);
   for(let i=0;i<6;i++)setTimeout(()=>{const q={x:G.x+R(-150,150)*s,y:G.y+R(-110,110)*s};glow(q,R(220,380)*s,C.glow,520);sparks(q,10,110*s,520,["#fff",C.mid])},i*130)},520);
 },FIRE);
 await wait(TT);a.style.zIndex=prev};

/* =====================================================================
   OOZARU — Coup de poing : un poing géant s'abat sur chaque cible
   ===================================================================== */
const FIST='<svg viewBox="0 0 120 130" width="100%" height="100%"><defs><linearGradient id="vsf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a5429"/><stop offset="1" stop-color="#3b2312"/></linearGradient></defs>'+
 '<path d="M18 60 Q10 28 34 24 Q40 8 58 14 Q74 4 88 18 Q108 18 106 44 Q112 66 100 88 Q96 116 64 124 Q34 124 26 98 Q16 80 18 60Z" fill="url(#vsf)" stroke="#1e1108" stroke-width="3"/>'+
 '<path d="M36 28 Q38 50 36 66 M58 16 Q60 44 58 62 M82 20 Q84 46 82 62" stroke="#24150a" stroke-width="3" fill="none" stroke-linecap="round"/>'+
 '<path d="M30 78 Q50 70 70 76 M30 92 Q52 84 76 92 M44 104 Q60 100 78 106" stroke="#c28a54" stroke-width="2" opacity=".55" fill="none"/></svg>';
NV.ozPunch=async(u,v)=>{const a=uEl(u),L=tgs(u,v);if(!a||!L.length)return;
 const s=SC(),A=ctr(a),prev=a.style.zIndex,sg=Math.sign(ctr(L[0].e).x-A.x)||1,TT=650+(L.length-1)*260+1150;a.style.zIndex=10;
 dim(TT-150,ORG.dim);
 tn(65,0,.9,"sawtooth",.2,34);nz(0,.4,.25);quake(5*s,500);
 a.animate([{transform:"none",easing:"ease-out"},{transform:`translate(${-sg*14*s}px,${-30*s}px) scale(1.12) rotate(${-sg*3}deg)`,offset:.2},{transform:`translate(${-sg*14*s}px,${-30*s}px) scale(1.12) rotate(${-sg*3}deg)`,offset:.3,easing:"ease-in"},
  {transform:`translate(${sg*10*s}px,${14*s}px) scale(1.06) rotate(${sg*2}deg)`,offset:.4,easing:"ease-out"},{transform:"none",offset:.62},{transform:"none",offset:1}],{duration:TT});
 setTimeout(()=>ghost(a,"#ffb347"),160);
 L.forEach((o,i)=>{const P=ctr(o.e),d0=650+i*260,fh=Math.max(P.h*1.15,120*s),G={x:P.x,y:P.y+P.h*.38};
  const F=fx(P.x,0,`width:${fh}px;height:${fh*1.08}px;z-index:9001;filter:drop-shadow(0 0 14px #000a)`,
   [{transform:at(-sg*40,-fh*1.2,1.7,-12*sg),opacity:0},{transform:at(-sg*20,P.y*.45,1.5,-8*sg),opacity:1,offset:.45,easing:"ease-in"},{transform:at(0,P.y-fh*.05,1,0),opacity:1,offset:.82},{transform:at(0,P.y-fh*.05,1,0),opacity:1,offset:.9},{transform:at(0,P.y-fh*.4,1.05,0),opacity:0}],{duration:520,delay:d0,easing:"linear"});
  F.innerHTML=FIST;
  fx(P.x-fh*.35,0,`width:${fh*.7}px;height:${P.y}px;background:linear-gradient(transparent,rgba(255,200,120,.5));filter:blur(7px)`,[{opacity:0},{opacity:.85,offset:.5},{opacity:0}],{duration:400,delay:d0+110});
  setTimeout(()=>{nz(0,.5,.55);tn(70,0,.5,"sine",.3,26);tn(150,0,.2,"square",.16,50);flash(150,"#fff",.5);
   gring(G,"#ffe0a0",150*s,700,0,6,5);gring(G,"#fff",120*s,600,80,4,6.5);ring(P,"#fff",130*s,500,0,5,3.2);glow(P,340*s,ORG.glow,560);
   dust(G,8,s,200*s);debris(G,10,s,170*s);cracks(G,9,150*s,1100);sparks(P,16,150*s,600,["#fff",ORG.mid,ORG.edge]);quake(16*s,520);shk(o.z,20,520);
   o.e.animate([{transform:"none",filter:"brightness(3.4) saturate(.4)"},{transform:`translate(${sg*34*s}px,${10*s}px) scaleY(.78)`,filter:"brightness(1.6)",offset:.22},{transform:"none",filter:"none"}],{duration:780,easing:"ease-out"})},d0+430)});
 await wait(TT);a.style.zIndex=prev};

/* =====================================================================
   OOZARU — Saut : il s'accroupit, quitte l'écran, retombe sur toute l'équipe ennemie
   ===================================================================== */
NV.ozJump=async(u,v)=>{const a=uEl(u),L=tgs(u,v);if(!a||!L.length)return;
 const s=SC(),A=ctr(a),prev=a.style.zIndex,TT=3900;a.style.zIndex=10;
 const G={x:L.reduce((m,o)=>m+ctr(o.e).x,0)/L.length,y:L.reduce((m,o)=>m+ctr(o.e).y,0)/L.length},GX=G.x-A.x,GY=G.y-A.y,UPY=-(A.y+A.h*1.5);
 const gr={x:A.x,y:A.y+A.h*.42},GG={x:G.x,y:G.y+ctr(L[0].e).h*.38};
 const T=(ms,tr,eas)=>({transform:tr,offset:ms/TT,easing:eas||"linear"});
 dim(TT-300,ORG.dim);
 a.animate([T(0,"none","ease-in-out"),T(450,`translateY(${A.h*.1}px) scale(1.1,.8)`,"ease-out"),T(950,`translateY(${UPY}px) scale(1.3) rotate(-6deg)`),T(1750,`translate(${GX}px,${UPY}px) scale(1.3)`,"ease-in"),
  T(2130,`translate(${GX}px,${GY}px) scale(1.8)`,"ease-out"),T(2260,`translate(${GX}px,${GY+A.h*.06}px) scale(2,1.62)`,"ease-out"),T(2900,`translate(${GX}px,${GY}px) scale(1.8)`,"ease-in-out"),T(3800,"none"),T(TT,"none")],{duration:TT});
 /* accroupi : sol qui se fissure, poussière */
 tn(70,0,.5,"sawtooth",.15,34);
 setTimeout(()=>{gring(gr,"#e8c890",130*s,600,0,4,3.6);dust(gr,6,s*.8,150*s);cracks(gr,8,130*s,1500);nz(0,.3,.35);quake(6*s,400)},250);
 /* envol : traînées, caméra qui monte */
 setTimeout(()=>{nz(0,.5,.5);tn(180,0,.6,"sawtooth",.1,500);flash(150,"#fff",.4);gring(gr,"#fff",180*s,700,0,5,5);dust(gr,10,s,220*s);debris(gr,8,s,150*s);quake(10*s,500);
  [0,120,240,380].forEach(d=>setTimeout(()=>ghost(a,"#ffd27a"),d));
  for(let i=0;i<12;i++){const x=A.x+R(-A.w,A.w);fx(x,A.y-A.h,`width:3px;height:${R(90,170)*s}px;background:linear-gradient(transparent,#fffa)`,[{transform:at(0,-80,1),opacity:0},{transform:at(0,300*s,1),opacity:.9,offset:.4},{transform:at(0,520*s,1),opacity:0}],{duration:R(380,560),delay:R(0,200),easing:"linear"})}
  const W=document.getElementById("w")||document.body;W.animate([{transform:"none"},{transform:`translateY(${80*s}px)`,offset:.35},{transform:`translateY(${80*s}px)`,offset:.7},{transform:"none"}],{duration:1500,easing:"ease-in-out"})},450);
 /* ombres qui grandissent sous les cibles */
 for(const o of L){const P=ctr(o.e);fx(P.x,P.y+P.h*.42,`width:${300*s}px;height:${300*s}px;border-radius:50%;background:radial-gradient(rgba(0,0,0,.7),transparent 70%)`,
  [{transform:`translate(-50%,-50%) scale(.15,.05)`,opacity:0},{transform:`translate(-50%,-50%) scale(1,.32)`,opacity:.9}],{duration:1100,delay:1000,easing:"ease-in"})}
 /* chute */
 setTimeout(()=>{tn(900,0,.4,"sawtooth",.08,-700);for(const d of[0,80,160])setTimeout(()=>ghost(a,"#ffb347"),d)},1750);
 setTimeout(()=>{
  nz(0,1,.7);tn(45,0,1.2,"sine",.5,18);tn(110,0,.5,"square",.2,40);flash(400,"#fff",.9);
  glow(G,720*s,ORG.glow,1000);glow(G,420*s,"#fff",700);ring(G,"#fff",240*s,700,0,6,4.5);
  gring(GG,"#ffe0a0",220*s,1100,0,9,9,.34);gring(GG,"#fff",180*s,1000,120,6,11,.34);gring(GG,ORG.edge,160*s,1200,260,5,13,.34);
  dust(GG,16,s,380*s);debris(GG,24,s,320*s);cracks(GG,16,330*s,1700);sparks(G,34,300*s,1000,["#fff",ORG.mid,ORG.edge]);quake(26*s,1000);
  for(const o of L){const P=ctr(o.e),d=Math.hypot(P.x-GG.x,P.y-GG.y),dl=Math.min(480,100+d*.45);
   setTimeout(()=>{shk(o.z,24,700);glow(P,260*s,ORG.glow,500);sparks(P,12,110*s,560,["#fff",ORG.mid]);
    o.e.animate([{transform:"none",filter:"brightness(3.5) saturate(.3)"},{transform:`translateY(${-64*s}px) rotate(${R(-8,8)}deg)`,filter:"brightness(1.8)",offset:.3,easing:"ease-in"},{transform:"none",filter:"none"}],{duration:900})},dl)}
 },2130);
 await wait(TT);a.style.zIndex=prev};

/* =====================================================================
   OOZARU — Mouth beam : rugissement, énergie dans la gueule, rayon massif qui balaie les deux cibles
   ===================================================================== */
function beamImpact(o,s,C){const P=ctr(o.e);
 flash(300,"#fff",.8);nz(0,.9,.6);tn(60,0,1,"sine",.4,22);
 glow(P,660*s,C.glow,950);glow(P,380*s,"#fff",720);ring(P,"#fff",230*s,820,0,7,5);ring(P,C.edge,190*s,920,120,6,6);gring({x:P.x,y:P.y+P.h*.4},"#ffe0a0",180*s,900,0,6,6,.34);
 sparks(P,36,270*s,1000,["#fff",C.mid,C.edge]);dust({x:P.x,y:P.y+P.h*.4},7,s,220*s);debris({x:P.x,y:P.y+P.h*.4},10,s,200*s);quake(18*s,800);shk(o.z,24,700);
 o.e.animate([{transform:"none",filter:"brightness(4) saturate(.3)"},{transform:`translate(${R(-20,20)*s}px,${-18*s}px)`,filter:"brightness(2)",offset:.25},{transform:"none",filter:"none"}],{duration:1000})}
NV.ozMouthBeam=async(u,v)=>{const a=uEl(u),L=tgs(u,v);if(!a||!L.length)return;
 const s=SC(),C={mid:"#ffd88a",edge:"#ff8b28",glow:"#ffa13a"},A=ctr(a),prev=a.style.zIndex,TT=4500,FIRE=1900,BD=2000;a.style.zIndex=10;
 const T1=ctr(L[0].e),T2=L[1]?ctr(L[1].e):null,sg=Math.sign(T1.x-A.x)||1;
 const M={x:A.x+sg*A.w*.05,y:A.y-A.h*.22};
 const an1=Math.atan2(T1.y-M.y,T1.x-M.x)*180/Math.PI,an2=T2?Math.atan2(T2.y-M.y,T2.x-M.x)*180/Math.PI:an1,len=Math.hypot(innerWidth,innerHeight)*1.25;
 dim(TT-250,ORG.dim);
 /* rugissement */
 const kf=[{transform:"none",offset:0}];for(let i=1;i<=18;i++)kf.push({transform:`translate(${R(-1,1)*7*s}px,${-10*s+R(-1,1)*5*s}px) scale(${1.07+R(0,.03)}) rotate(${-sg*3+R(-1,1)}deg)`,offset:(150+i*40)/TT});
 kf.push({transform:`translate(${-sg*10*s}px,${-8*s}px) scale(1.1) rotate(${-sg*3}deg)`,offset:(FIRE-100)/TT});
 for(let i=1;i<=22;i++)kf.push({transform:`translate(${-sg*(18+R(0,6))*s}px,${R(-3,3)*s}px) scale(1.12) rotate(${sg*2}deg)`,offset:(FIRE+i*80)/TT});
 kf.push({transform:"none",offset:(FIRE+BD+300)/TT},{transform:"none",offset:1});
 a.animate(kf,{duration:TT});
 tn(60,0,1.2,"sawtooth",.22,28);nz(0,.9,.35);quake(7*s,900);
 for(let i=0;i<3;i++)ring(M,"rgba(255,235,200,.85)",110*s,800,i*220,3,6);
 setTimeout(()=>ghost(a,"#ffb347"),200);
 /* charge : énergie dans la gueule, chaleur qui monte */
 setTimeout(()=>{tn(110,0,1,"sawtooth",.1,900);
  glow(M,200*s,C.glow,1000,0,.7);glow(M,340*s,C.edge,1000,200,.6);converge(M,42,260*s,950,C.mid,6);
  for(let i=0;i<4;i++)setTimeout(()=>{ring(M,C.mid,70*s,500,0,3,4)},i*230);
  /* voile de chaleur */
  fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at ${M.x}px ${M.y}px,rgba(255,150,40,.45),transparent 55%);mix-blend-mode:screen`,[{opacity:0},{opacity:1,offset:.7},{opacity:.4,offset:.85},{opacity:1}],{duration:1000,easing:"linear"})},800);
 /* tir */
 setTimeout(()=>{
  nz(0,1,.7);tn(60,0,1.6,"sawtooth",.22,40);tn(320,0,1.8,"sine",.1,-120);flash(420,"#fff",.95);
  glow(M,560*s,C.glow,1500);glow(M,300*s,"#fff",1000);ring(M,"#fff",220*s,900,0,8,5);ring(M,C.edge,180*s,1000,140,6,6);
  const outer=bar(M,an1,len,320*s,`linear-gradient(transparent,${C.edge}66 22%,${C.edge}aa 50%,${C.edge}66 78%,transparent)`,`0 0 80px ${C.glow}`,beamFrames(an1,an2,.12,22),{duration:BD});
  try{outer.style.filter="url(#vs-turb-f)"}catch(e){}
  const bw=(h,bg,sh)=>bar(M,an1,len,h,bg,sh,beamFrames(an1,an2,.09,22),{duration:BD});
  bw(200*s,`linear-gradient(transparent,${C.glow}bb 26%,${C.mid} 50%,${C.glow}bb 74%,transparent)`,`0 0 50px ${C.glow}`);
  bw(110*s,`linear-gradient(transparent,${C.mid} 22%,#fff 50%,${C.mid} 78%,transparent)`,`0 0 36px ${C.mid}`);
  bw(44*s,"#fff",`0 0 26px #fff,0 0 56px ${C.mid}`);
  beamFlow(M,an1,len*.85,22,14*s,["#fff",C.mid,C.glow],BD*.45,110*s);
  if(T2)setTimeout(()=>beamFlow(M,an2,len*.85,22,14*s,["#fff",C.mid,C.glow],BD*.45,110*s),BD*.4);
  quake(14*s,BD);
  setTimeout(()=>beamImpact(L[0],s,C),240);
  if(L[1])setTimeout(()=>beamImpact(L[1],s,C),BD*.6);
  setTimeout(()=>glow(M,300*s,C.glow,700,0,.8),BD*.8);
 },FIRE);
 await wait(TT);a.style.zIndex=prev};

/* =====================================================================
   Cinématique de transformation : lune, puis vidéo déjà prévue (aucun dégât pendant ce temps)
   ===================================================================== */
async function moonIntro(){
 const s=SC(),W=Math.min(innerWidth,innerHeight)*.5,cx=innerWidth/2,cy=innerHeight*.3;
 dim(1500,"radial-gradient(circle at 50% 30%,#10163a55,#02030ee6 85%)");tn(55,0,1.5,"sine",.16,18);
 fx(cx,cy,`width:${W}px;height:${W}px;border-radius:50%;background:radial-gradient(circle at 40% 38%,#fffbe8,#f6ecc0 55%,#d9cc94 100%);box-shadow:0 0 120px #fff7c8,0 0 320px #ffe99a66;mix-blend-mode:screen`,
  [{transform:at(0,60,.4),opacity:0},{transform:at(0,0,1),opacity:1,offset:.55},{transform:at(0,0,1.12),opacity:1,offset:.85},{transform:at(0,0,1.3),opacity:0}],{duration:1400,easing:"ease-out"});
 for(let i=0;i<4;i++)ring({x:cx,y:cy},"#fff7c8",W*.9,1100,300+i*240,3,3.2);
 for(const [dx,dy] of[[-1,0],[1,0],[0,1]])fx(cx,cy,`width:6px;height:${W*.5}px;background:linear-gradient(#fff7c8,transparent)`,[{transform:`translate(-50%,0) translate(${dx*W*.5}px,${dy*W*.5}px) scaleY(0)`,opacity:0},{transform:`translate(-50%,0) translate(${dx*W*.5}px,${dy*W*.5}px) scaleY(1)`,opacity:.7,offset:.5},{opacity:0}],{duration:1300});
 await wait(1350)}
/* vidéo de transformation : même système que la vidéo Super Saiyan de Goku (goku.js, ssjVideo).
   Un toucher n'importe où passe la vidéo (après 1,5 s) ; finish() nettoie lui-même l'overlay, sans rien attendre. */
function oozaruVideo(){const b=B;if(!b||b.over)return Promise.resolve();
 b.vsOozaruVideo=1;
 return moonIntro().catch(e=>console.error("[vegeta-saiyan-fx] lune",e)).then(()=>new Promise(res=>{
  const root=document.createElement("div");root.id="vegeta-oozaru-video";root.dataset.animationControl="1";root.style.cssText="position:fixed;inset:0;z-index:99990;background:#000;display:flex;align-items:center;justify-content:center";
  const vd=document.createElement("video");vd.src="assets/video/Oozaru_vegeta.mp4";vd.playsInline=true;vd.setAttribute("playsinline","");vd.setAttribute("webkit-playsinline","");vd.preload="auto";vd.controls=false;
  vd.style.cssText="width:100%;height:100%;object-fit:contain;background:#000;display:block";root.appendChild(vd);document.body.appendChild(root);
  let done=0,tm=0,pr=null,fsT=0;
  const finish=()=>{if(done)return;done=1;clearTimeout(tm);clearTimeout(fsT);try{vd.pause()}catch(e){}
   try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen()}catch(e){}
   try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}root.remove();if(B===b)b.vsOozaruVideo=0;res()};
  vd.onended=finish;vd.onerror=finish;
  try{const rq=root.requestFullscreen||root.webkitRequestFullscreen;if(rq){const r=rq.call(root,{navigationUI:"hide"});if(r&&r.catch)r.catch(()=>{})}}catch(e){}
  const play=()=>{const p=vd.play();if(p&&p.catch)p.catch(()=>{
   if(done||pr)return;/* son bloqué par le navigateur : un toucher lance la vidéo (sinon elle part sans le son après 6 s) */
   pr=document.createElement("div");pr.style.cssText="position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;background:radial-gradient(circle,#5a3300,#000);color:#fff;font:700 clamp(18px,5vw,30px) system-ui,sans-serif";
   pr.textContent="Touche l’écran pour lancer la transformation";root.appendChild(pr);
   const go=()=>{if(pr){pr.remove();pr=null}vd.play().catch(()=>{vd.muted=true;vd.play().catch(finish)})};
   root.addEventListener("click",go,{once:true});fsT=setTimeout(go,6000)})};
  play();tm=setTimeout(finish,26000);setTimeout(()=>{root.onclick=()=>{if(!pr)finish()}},1500)}))}

/* =====================================================================
   Apparition Oozaru (après la vidéo) et retour à la forme normale
   ===================================================================== */
function ozRise(u){const a=uEl(u);if(!a)return;const s=SC(),A=ctr(a),big=/^Vegeta/.test(u.n),gr={x:A.x,y:A.y+A.h*.42};
 flash(big?520:300,"#ffe0a0",big?.85:.55);nz(0,.9,.5);tn(55,0,1.1,"sawtooth",.22,25);
 aura(A,1700,"hue-rotate(155deg) saturate(2.2) drop-shadow(0 0 24px #ff8a1f) brightness(1.2)",big?1.5:1.25);
 glow(A,(big?700:480)*s,ORG.glow,1100);glow(A,300*s,"#fff",700);ring(A,"#fff",200*s,900,0,7,5);ring(A,ORG.edge,170*s,1000,150,5,6);
 fx(A.x,gr.y,`width:${150*s}px;height:${innerHeight}px;transform-origin:50% 100%;background:linear-gradient(transparent,rgba(255,210,120,.0),rgba(255,230,160,.65));mix-blend-mode:screen`,
  [{transform:"translate(-50%,-100%) scaleY(0)",opacity:1},{transform:"translate(-50%,-100%) scaleY(1)",opacity:.9,offset:.25},{transform:"translate(-50%,-100%) scaleY(1)",opacity:0}],{duration:1100});
 gring(gr,"#ffd27a",200*s,1000,0,7,7,.34);dust(gr,10,s,220*s);debris(gr,10,s,160*s);cracks(gr,10,170*s,1300);sparks(A,28,220*s,1000,["#fff",ORG.mid,ORG.edge]);quake(big?16*s:9*s,900);
 a.animate([{transform:"scale(.55)",filter:"brightness(4) saturate(.2)"},{transform:"scale(1.14)",filter:"brightness(1.8)",offset:.35,easing:"ease-out"},{transform:"none",filter:"none"}],{duration:900,easing:"ease-out"})}
function ozEnd(u){const a=uEl(u);if(!a)return;const s=SC(),A=ctr(a);
 tn(320,0,.9,"sine",.1,-220);nz(0,.4,.2);flash(260,"#ffd9a0",.4);
 for(let i=0;i<3;i++)fx(A.x,A.y,`width:${240*s}px;height:${240*s}px;border-radius:50%;border:3px solid ${ORG.mid};box-shadow:0 0 18px ${ORG.glow},inset 0 0 18px ${ORG.glow}`,
  [{transform:at(0,0,2.8),opacity:0},{transform:at(0,0,1.6),opacity:.8,offset:.5},{transform:at(0,0,.2),opacity:0}],{duration:700,delay:i*200,easing:"ease-in"});
 glow(A,420*s,ORG.glow,700,0,.7);
 for(let i=0;i<7;i++)fx(A.x+R(-A.w*.35,A.w*.35),A.y,`width:${R(40,80)*s}px;height:${R(40,80)*s}px;border-radius:50%;background:radial-gradient(rgba(230,200,160,.7),transparent 70%);filter:blur(6px)`,
  [{transform:at(0,0,.5),opacity:.7},{transform:at(R(-30,30)*s,R(-130,-60)*s,1.5),opacity:0}],{duration:R(800,1300)});
 sparks(A,18,150*s,1000,[ORG.mid,ORG.edge,"#fff"]);
 a.animate([{transform:"scale(1.25)",filter:"brightness(2.2) saturate(.4)"},{transform:"scale(.92)",filter:"brightness(1.3)",offset:.4},{transform:"none",filter:"none"}],{duration:800,easing:"ease-out"})}
function ozWatch(){if(typeof B==="undefined"||!B||!B.P||!B.E)return;let idx=0;
 for(const u of[...B.P,...B.E]){if(!u)continue;
  if(u.oz&&u.hp>0&&!u._vsOz){u._vsOz=1;const d=idx++*140;setTimeout(()=>{try{ozRise(u)}catch(e){console.error("[vegeta-saiyan-fx] rise",e)}},30+d)}
  else if(!u.oz&&u._vsOz){u._vsOz=0;if(u.hp>0){const d=idx++*100;setTimeout(()=>{try{ozEnd(u)}catch(e){console.error("[vegeta-saiyan-fx] end",e)}},30+d)}}}}

/* =====================================================================
   Passif Oozaru : aura défensive dorée. Plus d'ennemis vivants = plus intense ; chaque perte de stats l'atténue.
   Les halos sont repositionnés après chaque render (le DOM du combat est reconstruit) et restent discrets (mix-blend screen, opacité plafonnée).
   ===================================================================== */
const auras=new Map();
function syncAuras(){
 const live=new Set();
 if(typeof B!=="undefined"&&B&&B.P&&B.E&&!B.over)for(const u of[...B.P,...B.E]){
  if(!u||!u.oz||u.hp<=0||u.dead)continue;
  const e=uEl(u);if(!e||!e.isConnected)continue;
  live.add(u);
  const r=e.getBoundingClientRect(),n=FOES(u).filter(x=>x.hp>0).length,dec=((u.ozFactor&&u.ozFactor.atk)||1.75)/1.75;
  const k=Math.max(.12,Math.min(1,.25+.15*n)*dec),host=e.closest(".cbt")||document.body;
  let el=auras.get(u);
  if(!el||!el.isConnected){el=document.createElement("div");el.className="vsaura";el.style.opacity="0";auras.set(u,el);host.appendChild(el);void el.offsetWidth}
  el.style.left=(r.left+r.width/2)+"px";el.style.top=(r.top+r.height/2)+"px";
  el.style.width=(r.width*1.5)+"px";el.style.height=(r.height*1.5)+"px";
  el.style.transform=`translate(-50%,-50%) scale(${(.78+.3*k).toFixed(3)})`;
  el.style.opacity=(.12+.5*k).toFixed(3);
  el.style.boxShadow=`0 0 ${Math.round(14+30*k)}px rgba(255,190,80,${(.15+.4*k).toFixed(3)})`}
 for(const [u,el] of auras)if(!live.has(u)){auras.delete(u);el.style.opacity="0";setTimeout(()=>el.remove(),1300)}}
if(typeof render==="function"){const _render=render;
 render=function(){const r=_render.apply(this,arguments);try{syncAuras();ozWatch()}catch(e){console.error("[vegeta-saiyan-fx] render",e)}return r}}
window.addEventListener("resize",()=>{try{syncAuras()}catch(e){}});

window.VEGETA_SAIYAN_FX={oozaruVideo};
})();
