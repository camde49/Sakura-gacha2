/* =====================================================================
   VEGETA (Namek Saga) — animations (CSS / SVG / DOM, aucun emoji dans les effets)
   À charger IMMÉDIATEMENT APRÈS vegeta.js (qui publie window.VEGETA_FX_DATA et consomme window.VEGETA_FX).
   Aura bleue : image intégrée dans vegeta-assets.js (window.VEGETA_AURA). Vidéo de la Fierté saiyan : assets/video/vegeta-fierte-saiyan.mp4

   NV.vgBase  Charge et vague de ki   NV.vgAdv  Assaut du prince   NV.vgUlt  Dirty Fireworks
   VEGETA_FX  scouter · zenkai · prideVideo · prideFlow
   ===================================================================== */
(function(){
"use strict";
const D=window.VEGETA_FX_DATA;
if(!D||typeof NV=="undefined"||typeof uEl!="function"||typeof ctr!="function"||!window.SOLO)return;
const {FO}=window.SOLO,{VIDEO}=D,AU=window.VEGETA_AURA||"";
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const SC=()=>Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620));
const R=(a,b)=>a+Math.random()*(b-a);
const tn=(...a)=>{try{tone(...a)}catch(e){}},nz=(...a)=>{try{noise(...a)}catch(e){}};
const at=(x,y,s,r)=>`translate(-50%,-50%) translate(${x}px,${y}px) scale(${s}) rotate(${r||0}deg)`;
const tgOf=(u,v)=>FO(u).filter(z=>z.va==v).map(z=>({z,e:uEl(z)})).filter(o=>o.e);
const BLUE={mid:"#a8e0ff",edge:"#2f8bff",glow:"#3aa0ff",dim:"radial-gradient(circle at 50% 55%,#0a1a3a22,#02061ab8 88%)"};
const PINK={mid:"#ffc2f0",edge:"#d23cff",glow:"#ff5ad2",dim:"radial-gradient(circle at 50% 55%,#2a0a3a22,#12021ab8 88%)"};
const ORG={mid:"#ffd27a",edge:"#ff8a1f",glow:"#ff9d2e"};
const sty=document.createElement("style");
sty.textContent=".vgfx{position:fixed;pointer-events:none;z-index:9000;left:0;top:0;will-change:transform,opacity}";
document.head.appendChild(sty);

/* ---------- primitives ---------- */
function fx(x,y,style,frames,opt){const e=document.createElement("div");e.className="vgfx";e.style.cssText=`left:${x}px;top:${y}px;${style}`;document.body.appendChild(e);
 e.animate(frames,{fill:"both",easing:"ease-out",...opt}).onfinish=()=>e.remove();return e}
function glow(p,sz,col,dur,delay,peak){fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(#fff,${col} 42%,transparent 70%);mix-blend-mode:screen`,
 [{transform:at(0,0,.2),opacity:0},{transform:at(0,0,.7),opacity:peak||1,offset:.22},{transform:at(0,0,1.5),opacity:0}],{duration:dur,delay:delay||0})}
function ring(p,col,sz,dur,delay,w,end){fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;border:${w||4}px solid ${col};box-shadow:0 0 24px ${col},inset 0 0 24px ${col}`,
 [{transform:at(0,0,.1),opacity:0},{transform:at(0,0,.3),opacity:1,offset:.12},{transform:at(0,0,end||1),opacity:0}],{duration:dur,delay:delay||0})}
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
 (a.closest(".cbt")||document.body).appendChild(c);c.animate([{opacity:.65},{opacity:0}],{duration:420,fill:"forwards"}).onfinish=()=>c.remove()}
function orb(p,sz,C,frames,opt){return fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(#fff 0,${C.mid} 38%,${C.edge} 66%,transparent 74%);box-shadow:0 0 ${sz*.5}px ${C.glow};mix-blend-mode:screen`,frames,opt)}
function hit0(P,s,C,big){glow(P,(big?300:200)*s,C.glow,520);ring(P,"#fff",(big?170:110)*s,520,0,4,3);sparks(P,big?18:10,(big?140:90)*s,560,["#fff",C.mid,C.edge])}
function punch(P,s,C,T,amp){nz(0,.12,.4);tn(140,0,.18,"square",.16,50);flash(120,"#fff",.4);hit0(P,s,C);shk(T.z,amp||14,340);T.e.animate([{filter:"brightness(2.4)"},{filter:"none"}],{duration:420})}
/* keyframe de déplacement relatif à la position d'origine (offset en ms / durée totale) */
const K=(TT,ms,x,y,sc,rot,eas)=>({transform:`translate(${x}px,${y}px) scale(${sc}) rotate(${rot||0}deg)`,offset:ms/TT,easing:eas||"linear"});
/* l'aura bleue (image fournie), ou un halo si l'image est absente */
function aura(A,dur,filt,scale,to){const h=A.h*1.9*(scale||1);
 return fx(A.x,A.y-A.h*.12,`width:${h}px;height:${h}px;mix-blend-mode:screen;filter:${filt||"drop-shadow(0 0 16px #3aa0ff)"};background:${AU?`url(${AU}) center/contain no-repeat`:"radial-gradient(#fff,#58b4ff 40%,transparent 70%)"}`,
  to?[{transform:at(0,0,.9),opacity:1},{transform:at(to.x,to.y,1.15),opacity:1,offset:.8},{transform:at(to.x,to.y,1.4),opacity:0}]
    :[{transform:at(0,0,.5),opacity:0},{transform:at(0,0,1),opacity:1,offset:.2},{transform:at(0,0,1.08),opacity:.95,offset:.75},{transform:at(0,0,1.3),opacity:0}],{duration:dur})}
/* traînée courbe (arc) dessinée en SVG */
function arcTrail(pts,col,dur){
 const NS="http://www.w3.org/2000/svg",sv=document.createElementNS(NS,"svg");
 sv.setAttribute("viewBox",`0 0 ${innerWidth} ${innerHeight}`);sv.style.cssText="position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:9000";
 document.body.appendChild(sv);
 for(const [w,c,bl] of[[16,col,"drop-shadow(0 0 14px "+col+")"],[5,"#fff","drop-shadow(0 0 6px #fff)"]]){
  const p=document.createElementNS(NS,"path");p.setAttribute("d","M"+pts.map(q=>q.x+","+q.y).join(" L"));p.setAttribute("fill","none");p.setAttribute("stroke",c);
  p.setAttribute("stroke-width",w);p.setAttribute("stroke-linecap","round");p.setAttribute("stroke-linejoin","round");p.style.filter=bl;sv.appendChild(p);
  const L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;
  p.animate([{strokeDashoffset:L},{strokeDashoffset:0}],{duration:dur*.7,fill:"forwards",easing:"ease-out"})}
 sv.animate([{opacity:1},{opacity:1,offset:.75},{opacity:0}],{duration:dur,fill:"forwards"}).onfinish=()=>sv.remove()}

/* vague de ki : orbe chargée dans la paume, puis grand rayon */
function kiWave(F,ang,len,C,s,W,P,T){
 orb(F,70*s*W,C,[{transform:at(0,0,.2),opacity:.2},{transform:at(0,0,1),opacity:1,offset:.6},{transform:at(0,0,1.3),opacity:0}],{duration:380});
 glow(F,220*s*W,C.glow,420,0,.8);tn(160,0,.4,"sawtooth",.05,700);
 setTimeout(()=>{nz(0,.4,.5);tn(90,0,.6,"sawtooth",.12,220);flash(200,C.mid,.5);
  const mk=(w,bg,sh,dur)=>bar(F,ang,len,w,bg,sh,[{transform:`rotate(${ang}deg) scale(0,1)`,opacity:1},{transform:`rotate(${ang}deg) scale(1,1)`,opacity:1,offset:.15},{transform:`rotate(${ang}deg) scale(1,1.1)`,opacity:1,offset:.45},{transform:`rotate(${ang}deg) scale(1,.92)`,opacity:1,offset:.7},{transform:`rotate(${ang}deg) scale(1,0)`,opacity:0}],{duration:dur});
  mk(130*s*W,`linear-gradient(transparent,${C.edge}55 30%,${C.edge}88 50%,${C.edge}55 70%,transparent)`,`0 0 40px ${C.glow}`,1000);
  mk(70*s*W,`linear-gradient(transparent,${C.mid} 25%,#fff 50%,${C.mid} 75%,transparent)`,`0 0 30px ${C.glow}`,950);
  mk(26*s*W,"#fff",`0 0 20px #fff,0 0 40px ${C.mid}`,900);
  setTimeout(()=>{flash(260,"#fff",.7);glow(P,460*s,C.glow,900);glow(P,280*s,"#fff",700);ring(P,"#fff",180*s,800,0,6,5);ring(P,C.edge,150*s,900,120,5,6);
   sparks(P,26,220*s,900,["#fff",C.mid,C.edge]);quake(9*s,520);shk(T.z,18,520);T.e.animate([{filter:"brightness(3) saturate(.5)"},{filter:"none"}],{duration:800})},160)},380)}

/* ---------- Attaque de base : charge, coup, vague de ki bleue ---------- */
NV.vgBase=async(u,v)=>{const a=uEl(u),T=tgOf(u,v)[0];if(!a||!T)return;
 const s=SC(),C=BLUE,A=ctr(a),P=ctr(T.e),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,ang=Math.atan2(dy,dx)*180/Math.PI,HX=dx*.78,HY=dy*.78,prev=a.style.zIndex,TT=2900;a.style.zIndex=10;
 dim(TT,C.dim);
 const m=a.animate([K(TT,0,0,0,1,0,"ease-out"),{transform:`translate(${-ux*12}px,${-uy*12}px) scale(.97)`,offset:80/TT,easing:"ease-in"},K(TT,300,HX,HY,1.1,0),K(TT,2300,HX,HY,1.1,0,"ease-in-out"),K(TT,TT,0,0,1,0)],{duration:TT});
 tn(500,0,.2,"sine",.06,200);
 setTimeout(()=>ghost(a,"#bfe6ff"),120);
 setTimeout(()=>punch(P,s,C,T),330);
 setTimeout(()=>kiWave({x:A.x+HX+ux*A.h*.35,y:A.y+HY+uy*A.h*.35},ang,Math.hypot(innerWidth,innerHeight),C,s,1,P,T),900);
 try{await m.finished}catch(e){}a.style.zIndex=prev};

/* ---------- Attaque avancée : rafale, envol, poursuite en arc, coup vers le sol, aura bleue, charge sur l'équipe ---------- */
NV.vgAdv=async(u,v)=>{const a=uEl(u),L=tgOf(u,v);if(!a||!L.length)return;
 const T=L.find(o=>o.z===u.vgLT)||L[0],s=SC(),C=BLUE,A=ctr(a),P=ctr(T.e),dx=P.x-A.x,dy=P.y-A.y,sg=Math.sign(dx)||1,TT=5800;
 const HX=dx*.78,HY=dy*.78,UP=Math.min(260*s,innerHeight*.32),r=150*s,Cu={x:dx,y:dy-UP},prev=a.style.zIndex,te=T.e,tz=te.style.zIndex;a.style.zIndex=10;te.style.zIndex=9;
 const G={x:L.reduce((m,o)=>m+ctr(o.e).x,0)/L.length,y:L.reduce((m,o)=>m+ctr(o.e).y,0)/L.length},GX=(G.x-A.x)*.9,GY=(G.y-A.y)*.9;
 /* points de l'arc (relatifs à la position d'origine) */
 const arc=[];for(let i=0;i<=8;i++){const th=(100-180*i/8)*Math.PI/180;arc.push({x:Cu.x+sg*r*Math.cos(th),y:Cu.y+r*Math.sin(th)})}
 const fr=[K(TT,0,0,0,1,0,"ease-out"),K(TT,300,HX,HY,1.1,0),K(TT,1000,HX,HY,1.1,0,"ease-out")];
 arc.forEach((q,i)=>fr.push(K(TT,1450+i*100,q.x,q.y,1.1,sg*i*6)));
 fr.push(K(TT,2400,Cu.x,Cu.y-r*.35,1.12,sg*-20,"ease-in"),K(TT,2560,HX,HY-30*s,1.1,sg*-10,"ease-in-out"),K(TT,2950,0,0,1,0),K(TT,3900,0,0,1.05,0,"ease-in"),K(TT,4350,GX,GY,1.25,0),K(TT,4800,GX,GY,1.25,0,"ease-in-out"),K(TT,TT,0,0,1,0));
 dim(TT-300,C.dim);tn(500,0,.2,"sine",.06,200);
 const m=a.animate(fr,{duration:TT});
 te.animate([K(TT,0,0,0,1,0),{...K(TT,1000,0,0,1,0),easing:"ease-out"},K(TT,1450,0,-UP,1,sg*18),{...K(TT,2380,0,-UP,1,sg*22),easing:"ease-in"},K(TT,2520,sg*14,14*s,.95,-sg*10,"ease-out"),K(TT,2800,0,0,1,0),K(TT,TT,0,0,1,0)],{duration:TT});
 setTimeout(()=>ghost(a,"#bfe6ff"),100);
 /* rafale de coups */
 [330,480,630,780,900].forEach((ms,i)=>setTimeout(()=>{nz(0,.1,.35);tn(150+i*20,0,.14,"square",.14,50);flash(80,"#fff",.3);hit0(P,s,C,i==4);shk(T.z,9+i*2,200)},ms));
 /* envol : coup de poing remontant */
 setTimeout(()=>{ghost(a,"#bfe6ff");flash(140,"#fff",.5);ring(P,"#fff",150*s,520,0,5,3.4);glow(P,300*s,C.glow,520);sparks(P,14,130*s,560,["#fff",C.mid,C.edge]);tn(220,0,.3,"sawtooth",.1,500)},1000);
 /* poursuite en arc */
 setTimeout(()=>{tn(1500,0,.8,"sawtooth",.07,300);arcTrail(arc.map(q=>({x:A.x+q.x,y:A.y+q.y})),C.edge,1000);
  arc.forEach((q,i)=>setTimeout(()=>glow({x:A.x+q.x,y:A.y+q.y},90*s,C.glow,300,0,.6),i*100))},1450);
 /* coup de pied : l'ennemi est propulsé au sol */
 setTimeout(()=>{nz(0,.2,.45);tn(130,0,.22,"square",.18,40);flash(160,"#fff",.55);const Pu={x:P.x,y:P.y-UP};glow(Pu,320*s,C.glow,520);ring(Pu,"#fff",160*s,520,0,5,3.4);sparks(Pu,16,140*s,560,["#fff",C.mid,C.edge])},2400);
 setTimeout(()=>{ghost(a,"#bfe6ff");nz(0,.5,.5);tn(60,0,.7,"sine",.3,22);flash(200,"#fff",.6);glow(P,420*s,C.glow,760);ring(P,"#fff",200*s,800,0,6,5);ring(P,C.mid,160*s,900,140,5,6);sparks(P,22,200*s,800,["#fff",C.mid,C.edge]);quake(12*s,600)},2560);
 /* l'aura bleue jaillit */
 setTimeout(()=>{aura(A,1500,"drop-shadow(0 0 22px #3aa0ff) brightness(1.2)",1.15);glow(A,420*s,C.glow,1200,0,.8);ring(A,C.mid,170*s,900,0,5,4);ring(A,"#fff",140*s,900,200,4,5);tn(90,0,1.2,"sawtooth",.1,380);quake(6*s,700);
  a.animate([{filter:"none"},{filter:"brightness(1.7) drop-shadow(0 0 26px #3aa0ff)",offset:.3},{filter:"brightness(1.4) drop-shadow(0 0 20px #3aa0ff)",offset:.85},{filter:"none"}],{duration:1500})},3100);
 /* il se jette sur l'équipe ennemie : l'aura le suit */
 setTimeout(()=>{ghost(a,"#bfe6ff");aura(A,820,"drop-shadow(0 0 22px #3aa0ff) brightness(1.2)",1.1,{x:GX,y:GY});tn(700,0,.4,"sawtooth",.1,200)},3900);
 setTimeout(()=>{nz(0,.9,.6);tn(50,0,1.1,"sine",.45,20);flash(380,"#fff",.9);glow(G,760*s,C.glow,1100);glow(G,460*s,"#fff",800);
  ring(G,"#fff",260*s,950,0,8,5.5);ring(G,C.edge,220*s,1050,150,7,6.6);ring(G,C.mid,180*s,1100,300,5,7.8);sparks(G,36,320*s,1200,["#fff",C.mid,C.edge]);quake(18*s,900);
  for(const o of L){shk(o.z,22,700);o.e.animate([{filter:"brightness(3.4) saturate(.4)"},{filter:"none"}],{duration:1000})}},4350);
 try{await m.finished}catch(e){}
 a.style.zIndex=prev;te.style.zIndex=tz};

/* ---------- Ultime : Dirty Fireworks ---------- */
function firework(p,col,s,big){glow(p,(big?520:170)*s,col,big?900:420,0,.9);ring(p,col,(big?240:90)*s,big?900:480,0,big?6:3,big?5:3);sparks(p,big?40:12,(big?320:100)*s,big?1100:560,["#fff",col,"#ffe680"]);nz(0,big?.8:.2,big?.6:.35);tn(big?60:220+R(0,260),0,big?1:.14,big?"sine":"square",big?.4:.1,big?22:80)}
NV.vgUlt=async(u,v)=>{const a=uEl(u),T=tgOf(u,v)[0];if(!a||!T)return;
 const s=SC(),C=PINK,A=ctr(a),P=ctr(T.e),dx=P.x-A.x,dy=P.y-A.y,sg=Math.sign(dx)||1,TT=4800;
 const HX=dx*.78,HY=dy*.78,TR={x:innerWidth*.84,y:innerHeight*.15},tx=TR.x-P.x,ty=TR.y-P.y,te=T.e,tz=te.style.zIndex,prev=a.style.zIndex;a.style.zIndex=10;te.style.zIndex=9;
 const ex=TR.x-A.x,ey=TR.y-A.y,el=Math.hypot(ex,ey)||1,ang=Math.atan2(ey,ex)*180/Math.PI,F={x:A.x+ex/el*A.h*.5,y:A.y-10*s+ey/el*A.h*.5};
 dim(TT-200,C.dim);tn(500,0,.2,"sine",.06,200);
 const m=a.animate([K(TT,0,0,0,1,0,"ease-out"),K(TT,300,HX,HY,1.1,0),K(TT,1000,HX,HY,1.1,0,"ease-in-out"),K(TT,1350,0,0,1,0),K(TT,1500,0,-10*s,1.04,0),K(TT,3500,0,-10*s,1.04,0,"ease-in-out"),K(TT,3900,0,0,1,0),K(TT,TT,0,0,1,0)],{duration:TT});
 te.animate([K(TT,0,0,0,1,0),{...K(TT,700,0,0,1,0),easing:"ease-out"},K(TT,1250,tx,ty,.72,sg*28),K(TT,3500,tx,ty,.72,sg*28,"ease-in"),K(TT,4000,0,0,1,0),K(TT,TT,0,0,1,0)],{duration:TT});
 setTimeout(()=>ghost(a,"#e8b0ff"),110);
 setTimeout(()=>punch(P,s,C,T,12),330);
 /* 2e coup : l'ennemi est projeté en haut à droite de l'écran */
 setTimeout(()=>{punch(P,s,C,{z:null,e:te},0);ring(P,"#fff",200*s,700,0,6,4.5);quake(9*s,500);tn(220,0,.5,"sawtooth",.1,600);
  for(let i=0;i<10;i++)setTimeout(()=>glow({x:P.x+tx*(i+1)/11,y:P.y+ty*(i+1)/11},70*s,C.glow,280,0,.7),i*45)},700);
 /* deux doigts levés vers l'ennemi, il ne bouge plus */
 setTimeout(()=>{tn(1200,0,.9,"sine",.05,600);glow(F,150*s,C.glow,1400,0,.7);
  for(const o of[-1,1])bar({x:F.x,y:F.y+o*5*s},ang,64*s,4*s,"linear-gradient(90deg,#fff,"+C.mid+")",`0 0 12px ${C.glow}`,[{transform:`rotate(${ang}deg) scaleX(0)`,opacity:0},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:1,offset:.2},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:1,offset:.9},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:0}],{duration:2000});
  bar(F,ang,el,2.5,`linear-gradient(90deg,${C.mid}00,${C.mid},#fff)`,`0 0 10px ${C.glow}`,[{transform:`rotate(${ang}deg) scaleX(0)`,opacity:0},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:.9,offset:.5},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:0}],{duration:1500,delay:300});
  glow(TR,120*s,C.glow,1300,300,.5);ring(TR,C.mid,120*s,1100,500,3,2.6)},1500);
 /* petites explosions colorées, puis la grosse */
 ["#ff5ad2","#ffd23a","#5ad2ff","#ff8a3a","#b060ff"].forEach((c,i)=>setTimeout(()=>{firework({x:TR.x+R(-70,70)*s,y:TR.y+R(-60,60)*s},c,s,false);shk(T.z,6,140)},2500+i*170));
 setTimeout(()=>{flash(420,"#fff",.9);firework(TR,"#ff5ad2",s,true);ring(TR,"#ffd23a",200*s,1000,200,6,6.4);quake(18*s,900);
  te.animate([{filter:"brightness(4) saturate(.3)"},{filter:"none"}],{duration:900})},3400);
 try{await m.finished}catch(e){}
 a.style.zIndex=prev;te.style.zIndex=tz};

/* ---------- Passif : scouter ---------- */
async function scouter(u,foes,boss){const a=uEl(u);if(!a)return;const s=SC(),A=ctr(a),GR="#5dff9a",lens={x:A.x+A.w*.1,y:A.y-A.h*.2};
 fx(lens.x,lens.y,`width:${26*s}px;height:${17*s}px;border-radius:4px;background:linear-gradient(135deg,rgba(120,255,170,.9),rgba(20,160,90,.55));border:2px solid #b9ffd6;box-shadow:0 0 14px ${GR},0 0 28px ${GR}66`,
  [{transform:at(0,0,.2),opacity:0},{transform:at(0,0,1),opacity:1,offset:.12},{transform:at(0,0,1),opacity:1,offset:.9},{transform:at(0,0,1),opacity:0}],{duration:boss?1900:2600});
 tn(1900,0,.09,"square",.08,0);await wait(260);
 if(boss){
  tn(1500,0,.09,"square",.08,0);await wait(420);tn(700,0,.12,"square",.08,-300);await wait(500);
  nz(0,.5,.5);tn(120,0,.4,"sawtooth",.15,60);flash(220,"#ffb060",.5);glow(lens,200*s,"#ff8a1f",600);ring(lens,"#ffd27a",90*s,500,0,4,3);sparks(lens,18,110*s,700,["#fff","#ffd27a","#ff8a1f"]);
  for(let i=0;i<6;i++)fx(lens.x,lens.y,`width:${R(50,90)*s}px;height:${R(50,90)*s}px;border-radius:50%;background:radial-gradient(rgba(90,90,90,.85),rgba(40,40,40,.5) 55%,transparent 72%);filter:blur(7px)`,[{transform:at(0,0,.3),opacity:.9},{transform:at(R(-50,50)*s,R(-90,-30)*s,1.5),opacity:0}],{duration:R(800,1300)});
  shk(u,12,420);a.animate([{filter:"none"},{filter:"brightness(1.8)",offset:.2},{filter:"none"}],{duration:600});await wait(900);return}
 /* analyse de chaque ennemi : cadre, ligne de balayage et relevé de puissance */
 for(const f of foes.slice(0,6)){const e=uEl(f);if(!e)continue;const Z=ctr(e);
  fx(Z.x,Z.y,`width:${Z.w*.96}px;height:${Z.h*.96}px;border:2px solid ${GR};border-radius:6px;box-shadow:0 0 10px ${GR},inset 0 0 10px ${GR}55`,[{transform:at(0,0,1.25),opacity:0},{transform:at(0,0,1),opacity:1,offset:.2},{transform:at(0,0,1),opacity:1,offset:.85},{transform:at(0,0,1),opacity:0}],{duration:900});
  fx(Z.x,Z.y,`width:${Z.w*.96}px;height:3px;background:${GR};box-shadow:0 0 12px ${GR}`,[{transform:at(0,-Z.h*.48,1),opacity:1},{transform:at(0,Z.h*.48,1),opacity:1,offset:.85},{transform:at(0,Z.h*.48,1),opacity:0}],{duration:900,easing:"linear"});
  const tx=fx(Z.x,Z.y-Z.h*.6,`color:${GR};font:700 ${Math.round(13*s)}px/1 monospace;text-shadow:0 0 8px ${GR};white-space:nowrap`,[{transform:at(0,0,1),opacity:0},{transform:at(0,0,1),opacity:1,offset:.15},{transform:at(0,0,1),opacity:1,offset:.85},{transform:at(0,0,1),opacity:0}],{duration:900});
  const val=Math.round((f.atk+f.spa+f.def+f.sdf+f.spd+f.mh/5)*37),iv=setInterval(()=>{tx.textContent=String(Math.floor(R(1000,99999)))},50);
  setTimeout(()=>{clearInterval(iv);tx.textContent=String(val)},650);
  tn(2200+R(0,300),0,.05,"square",.05,0);await wait(260)}
 await wait(500);
 tn(1100,0,.1,"sine",.07,200);glow(A,280*s,GR,700,0,.5);ring(A,GR,150*s,700,0,3,3);
 fx(A.x,A.y-A.h*.62,`color:${GR};font:700 ${Math.round(13*s)}px/1.2 monospace;text-shadow:0 0 8px ${GR};white-space:nowrap`,[{transform:at(0,10,1),opacity:0},{transform:at(0,0,1),opacity:1,offset:.2},{transform:at(0,0,1),opacity:1,offset:.8},{transform:at(0,-6,1),opacity:0}],{duration:1500}).textContent="IMMUNITÉ AUX MALUS";
 await wait(900)}

/* ---------- Passif : Zenkai boost ---------- */
async function zenkai(u){const a=uEl(u);if(!a)return;const s=SC(),A=ctr(a);
 flash(450,"#ffd9a0",.6);tn(70,0,1,"sawtooth",.1,320);nz(0,.6,.3);
 aura(A,1300,"hue-rotate(155deg) saturate(2.2) drop-shadow(0 0 18px #ff8a1f)",1.15);
 glow(A,480*s,ORG.glow,1000);glow(A,280*s,"#fff",700);ring(A,"#fff",170*s,850,0,6,4.2);ring(A,ORG.edge,140*s,950,150,5,5);
 sparks(A,22,170*s,900,["#fff",ORG.mid,ORG.edge]);
 a.animate([{filter:"none"},{filter:"brightness(2) drop-shadow(0 0 26px #ff8a1f)",offset:.35},{filter:"none"}],{duration:1100});
 quake(8*s,700);await wait(1200)}

/* ---------- Passif : Fierté saiyan ---------- */
function prideVideo(){return new Promise(res=>{
 const root=document.createElement("div");root.dataset.animationControl="1";root.style.cssText="position:fixed;inset:0;z-index:99990;background:#000;display:flex;align-items:center;justify-content:center";
 const vd=document.createElement("video");vd.src=VIDEO;vd.playsInline=true;vd.setAttribute("playsinline","");vd.setAttribute("webkit-playsinline","");vd.preload="auto";vd.controls=false;
 vd.style.cssText="width:100%;height:100%;object-fit:contain;background:#000;display:block";root.appendChild(vd);document.body.appendChild(root);
 let done=0,tm=0,pr=null,fsT=0;
 const finish=()=>{if(done)return;done=1;clearTimeout(tm);clearTimeout(fsT);try{vd.pause()}catch(e){}
  try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen()}catch(e){}
  try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}root.remove();res()};
 vd.addEventListener("ended",finish,{once:true});vd.addEventListener("error",finish,{once:true});
 const nearEnd=()=>{if(Number.isFinite(vd.duration)&&vd.duration>0&&vd.currentTime>=vd.duration-.18)finish()};
 vd.addEventListener("timeupdate",nearEnd);vd.addEventListener("loadedmetadata",()=>{clearTimeout(tm);const left=Number.isFinite(vd.duration)&&vd.duration>0?Math.max(0,vd.duration-vd.currentTime):0;tm=setTimeout(finish,left?left*1000+5000:90000)},{once:true});
 try{const rq=root.requestFullscreen||root.webkitRequestFullscreen;if(rq){const r=rq.call(root,{navigationUI:"hide"});if(r&&r.catch)r.catch(()=>{})}}catch(e){}
 const play=()=>{const p=vd.play();if(p&&p.catch)p.catch(()=>{
  if(pr||done)return;/* son bloqué par le navigateur : un toucher lance la vidéo (sinon elle part sans le son après 6 s) */
  pr=document.createElement("div");pr.style.cssText="position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;background:radial-gradient(circle,#0a2a5a,#000);color:#fff;font:700 clamp(18px,5vw,30px) system-ui,sans-serif";
  pr.textContent="Touche l’écran pour lancer la scène";root.appendChild(pr);
  const go=()=>{if(pr){pr.remove();pr=null}vd.play().catch(()=>{vd.muted=true;vd.play().catch(finish)})};
  root.addEventListener("click",go,{once:true});fsT=setTimeout(go,6000)})};
 play();tm=setTimeout(finish,90000);setTimeout(()=>{root.onclick=()=>{if(!pr)finish()}},1500)})}
async function prideFlow(v,g){const a=uEl(g),e=uEl(v);if(!a)return;const s=SC(),A=ctr(a),C=BLUE;
 tn(400,0,1,"sine",.07,900);
 if(e){const V=ctr(e);glow(V,160*s,C.glow,600,0,.6);
  for(let i=0;i<10;i++){const nx=-(A.y-V.y),ny=A.x-V.x,Ln=Math.hypot(nx,ny)||1,off=R(-.35,.35)*Ln*.5,mx=(V.x+A.x)/2+nx/Ln*off,my=(V.y+A.y)/2+ny/Ln*off,sp={x:V.x+R(-20,20),y:V.y+R(-20,20)};
   orb(sp,18*s,C,[{transform:at(0,0,.4),opacity:0},{transform:at(0,0,1),opacity:1,offset:.15},{transform:at(mx-sp.x,my-sp.y,.8),opacity:1,offset:.6},{transform:at(A.x-sp.x,A.y-sp.y,.3),opacity:0}],{duration:900,delay:i*70,easing:"ease-in"})}}
 await wait(1000);
 aura(A,1100,"drop-shadow(0 0 20px #3aa0ff) brightness(1.2)",1.1);glow(A,320*s,C.glow,800);ring(A,C.mid,170*s,750,0,4,3.2);sparks(A,16,140*s,800,["#fff",C.mid,C.edge]);
 a.animate([{filter:"none"},{filter:"drop-shadow(0 0 20px #8fd4ff) brightness(1.6)",offset:.4},{filter:"none"}],{duration:1000});
 await wait(900)}

window.VEGETA_FX={scouter,zenkai,prideVideo,prideFlow};
})();
