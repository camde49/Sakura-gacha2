/* =====================================================================
   ZORO (Enies Lobby) — UR, booster Permanent : kit, contres, riposte aux provocations, ultime contre les boss et animations
   À charger APRÈS permanent-kits.js, solo.js et frieren.js : dans FILES de js/accounts/accounts.js, juste après "js/characters/lucci.js"
   (avant "js/core/buffs.js"). Retirer aussi "Zoro (Enies Lobby)" de la liste UR de js/core/buffs.js.
   Aucune image à ajouter : toutes les animations sont dessinées (canvas / CSS), sans emoji. Les stats viennent de la carte (rareté UR).

   ATTAQUES
     Base      « Oni giri » : 100 % de l'Attaque sur 1 ennemi, 40 % de chances de le faire saigner
     Avancée   « 180 pound phoenix » : (nombre d'ennemis × 30 %) de l'Attaque à TOUS les ennemis
     Ultime    « Three thousand world » : 300 % de l'Attaque sur 1 ennemi + saignement
               Face à un boss : « Ashura – Ichibugin » : 30 coups de 9 % de l'Attaque sur 3 ennemis + saignement
   PASSIFS
     · Un ennemi lui lance une attaque de base : contre « Gorilla cut » (130 % de l'Attaque sur l'attaquant, Attaque +20 % pendant 2 tours)
     · Un ennemi utilise une provocation : Zoro riposte au hasard avec
         « Shi shi son son » : 150 % de l'Attaque sur le provocateur, ignore 100 % de la défense
         « Rashomon » : 80 % de l'Attaque sur 3 ennemis malgré la provocation, qui est annulée
   Pour équilibrer : modifie CFG ci-dessous.
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||!NV||typeof mkU0!="function"||typeof hit!="function"||typeof doAct!="function"||!window.SOLO)return;
const NAME="Zoro (Enies Lobby)",{FO,AL,live,rnd}=window.SOLO;
const CFG={
 oniPct:100,oniBleed:.4,                 /* base : 100 % de l'Attaque, 40 % de saignement */
 phoenixPerFoe:30,                       /* avancée : 30 % de l'Attaque par ennemi vivant, sur tous les ennemis */
 threePct:300,                           /* ultime : 300 % de l'Attaque + saignement */
 ashuraHits:30,ashuraPct:9,ashuraTargets:3,   /* ultime contre un boss : 30 coups de 9 % sur 3 ennemis + saignement */
 gorillaPct:130,gorillaAtk:1.2,gorillaTurns:2,/* contre sur attaque de base : 130 % de l'Attaque, Attaque +20 % (2 tours) */
 shishiPct:150,shishiPen:1,              /* provocation : 150 % de l'Attaque, ignore 100 % de la défense */
 rashoPct:80,rashoTargets:3              /* provocation : 80 % de l'Attaque sur 3 ennemis, annule la provocation */
};
const P=p=>Math.round(p*.6*100)/100,pc=x=>Math.round(x*100);
const inB=()=>typeof B!="undefined"&&!!B&&Array.isArray(B.P)&&Array.isArray(B.E);
const Q=e=>{(B.fr=B.fr||[]).push(e)},lg=s=>{if(inB()&&B.log)B.log.push(s)},wait=ms=>new Promise(r=>setTimeout(r,ms));
const isZ=u=>!!(u&&u.zoA&&!u.isCl&&u.mv);

/* ---------- Textes ---------- */
PS.pzo1=["Contre : Gorilla cut","Quand un ennemi utilise une attaque de base sur Zoro, il contre avec Gorilla cut : "+CFG.gorillaPct+" % de l’attaque sur l’attaquant et +"+pc(CFG.gorillaAtk-1)+" % d’attaque pendant "+CFG.gorillaTurns+" tours"];
PS.pzo2=["Riposte aux provocations","Quand un ennemi utilise une provocation, Zoro riposte avec l’une des deux attaques : Shi shi son son ("+CFG.shishiPct+" % de l’attaque sur le provocateur, ignore "+pc(CFG.shishiPen)+" % de sa défense) ou Rashomon ("+CFG.rashoPct+" % de l’attaque sur "+CFG.rashoTargets+" ennemis malgré la provocation, qui est annulée)"];
PS.pzo3=["Ashura – Ichibugin","Face à un boss, son attaque ultime devient Ashura – Ichibugin : "+CFG.ashuraHits+" coups de "+CFG.ashuraPct+" % de l’attaque sur "+CFG.ashuraTargets+" ennemis, et les fait saigner"];
const DS0="Inflige "+CFG.oniPct+" % de l’attaque à 1 ennemi, "+pc(CFG.oniBleed)+" % de chances de le faire saigner<br>Trois lames croisées, il fonce et trace trois entailles diagonales.";
const DS1="Inflige (nombre d’ennemis × "+CFG.phoenixPerFoe+" %) de l’attaque à tous les ennemis<br>Ses sabres tournent, une gigantesque onde de choc en forme de lame traverse l’écran.";
const DS2="Inflige "+CFG.threePct+" % de l’attaque à 1 ennemi et le fait saigner<br>Ses sabres tournoient de plus en plus vite, puis un tourbillon tranchant engloutit la cible.<br>Face à un boss : Ashura – Ichibugin, "+CFG.ashuraHits+" × "+CFG.ashuraPct+" % de l’attaque sur "+CFG.ashuraTargets+" ennemis + saignement.";
const M0={k:0,t:"p",nm:"Oni giri",pw:P(CFG.oniPct),bld:CFG.oniBleed,so:1,pre:1,vfx:"zoOni",tr:1,ds:DS0};
const M1={k:1,t:"p",nm:"180 pound phoenix",pw:P(CFG.phoenixPerFoe*3),aoe:6,so:1,pre:1,vfx:"zoPhoenix",tr:1,zoP:1,ds:DS1};
const M2={k:2,t:"p",nm:"Three thousand world",pw:P(CFG.threePct),bld:1,so:1,pre:1,vfx:"zoThree",tr:1,ds:DS2};
const MA={k:2,t:"p",nm:"Ashura – Ichibugin",pw:P(CFG.ashuraPct),hits:CFG.ashuraHits,aoe:CFG.ashuraTargets,bld:1,so:1,pre:1,vfx:"zoAshura",tr:1,zoAs:1,ds:DS2};
const GORILLA={k:3,t:"p",nm:"Gorilla cut",pw:P(CFG.gorillaPct),so:1,pre:1,vfx:"zoGorilla",tr:1,chn:1,noTwo:1,noCl:1,zoC:1,zoG:1};
const SHISHI={k:3,t:"p",nm:"Shi shi son son",pw:P(CFG.shishiPct),pen:CFG.shishiPen,so:1,pre:1,vfx:"zoShishi",tr:1,chn:1,noTwo:1,noCl:1,zoC:1};
const RASHO={k:3,t:"p",nm:"Rashomon",pw:P(CFG.rashoPct),aoe:CFG.rashoTargets,so:1,pre:1,vfx:"zoRasho",tr:1,chn:1,noTwo:1,noCl:1,zoC:1,zoR:1};

/* ---------- Kit : on remplace les attaques générées de la carte ---------- */
const _mk0=mkU0;
mkU0=function(c,side,sh){const u=_mk0.apply(this,arguments);
 if(u&&u.n==NAME&&u.mv&&u.mv[0]&&u.mv[1]&&u.mv[2]&&!u.zoA){u.zoA=1;
  const cd=u.mv[1].cd;
  u.mv[0]={...M0};u.mv[1]={...M1};if(cd!=null)u.mv[1].cd=cd;u.mv[2]={...M2};
  u.ps=["pzo1","pzo2","pzo3"]}
 return u};
const bossIn=u=>{try{return FO(u).some(x=>x.hp>0&&x.boss)}catch(e){return false}};
function ultForm(u){if(isZ(u)&&u.mv[2])u.mv[2]=bossIn(u)?{...MA}:{...M2}}
const _av=av;
av=function(u){if(isZ(u))ultForm(u);return _av.apply(this,arguments)};

/* ---------- Action : avancée dynamique, provocations ---------- */
const _da=doAct;
doAct=function(u,k,t){
 const b=B;if(b)b.zoAid=(b.zoAid||0)+1;
 if(isZ(u)){if(k==2)ultForm(u);if(k==1){const n=Math.max(1,live(FO(u)).length),cd=u.mv[1].cd;u.mv[1]={...M1,pw:P(CFG.phoenixPerFoe*n)};if(cd!=null)u.mv[1].cd=cd}}
 const mv=u&&u.mv&&u.mv[k];
 let tn0=null;
 try{
  if(isZ(u)&&mv&&mv.zoR){for(const x of FO(u))if(x.tnt>0){x.tnt=0}}              /* Rashomon : annule les provocations */
  if(b&&u&&!isZ(u)&&u.hp>0)tn0=u.tnt||0;
 }catch(e){console.error("[zoro] pré-action",e)}
 const r=_da.apply(this,arguments);
 try{
  if(b&&isZ(u)&&mv&&mv.zoG&&u.hp>0){(u.fbf=u.fbf||[]).push({k:"atk",m:CFG.gorillaAtk,t:CFG.gorillaTurns});u.fx="Attaque +"+pc(CFG.gorillaAtk-1)+" %";lg(`${u.n} : attaque +${pc(CFG.gorillaAtk-1)} % pendant ${CFG.gorillaTurns} tours`)}
  /* un ennemi vient d'utiliser une provocation : Zoro riposte */
  if(b&&!b.over&&tn0!=null&&u.hp>0&&(u.tnt||0)>tn0){
   for(const z of FO(u)){if(!isZ(z)||z.hp<=0||z.imm>0||z.zoPA===b.zoAid)continue;
    z.zoPA=b.zoAid;const mm=Math.random()<.5?SHISHI:RASHO,zz=z,tt=u;
    lg(`${z.n} répond à la provocation de ${u.n} !`);
    Q({u:zz,k:3,t:tt,txt:`${zz.e} ${zz.n} riposte à la provocation : ${mm.nm} !`,mvx:{...mm}})}}
 }catch(e){console.error("[zoro] doAct",e)}
 return r};

/* ---------- Contre sur attaque de base ---------- */
const _hit=hit;
hit=function(a,d,mv){
 const n=_hit.apply(this,arguments);
 try{if(inB()&&isZ(d)&&d.hp>0&&a&&a.side!==d.side&&mv&&mv.k==0&&mv.pw>0&&!mv.zoC&&!mv.chn&&B.zoCA!==B.zoAid){
  B.zoCA=B.zoAid;const aa=a,dd=d;
  lg(`${d.n} contre l’attaque de base de ${a.n} !`);
  Q({u:dd,k:3,t:aa,txt:`${dd.e} ${dd.n} contre : ${GORILLA.nm} !`,mvx:{...GORILLA}})}}
 catch(e){console.error("[zoro] contre",e)}
 return n};

/* =====================================================================
   ANIMATIONS (canvas + vraies cartes déplacées ; aucune illustration redessinée, aucun emoji)
   ===================================================================== */
const TAU=Math.PI*2,R=(a,b)=>a+Math.random()*(b-a),cl=x=>Math.max(0,Math.min(1,x)),easeO=x=>1-Math.pow(1-cl(x),3),easeI=x=>cl(x)*cl(x),sm=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,p)=>a+(b-a)*p;
const SC=()=>Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620));
const tn=(...a)=>{try{tone(...a)}catch(e){}},nz=(...a)=>{try{noise(...a)}catch(e){}};
const tgOf=(u,v)=>FO(u).filter(z=>z.va==v).map(z=>({z,e:uEl(z)})).filter(o=>o.e);
const SIDEC=(a)=>{const r=a.getBoundingClientRect();return{w:r.width,h:r.height}};
function ctxOf(u,v){const a=uEl(u),ts=tgOf(u,v);if(!a||!ts.length)return null;const Ps=ts.map(o=>ctr(o.e));return{a,ts,s:SC(),A:ctr(a),Ps,P:Ps[0]}}
/* canvas plein écran, redessiné à chaque image ; draw(g,t en ms,W,H) */
function stage(dur,draw){
 const W=innerWidth,H=innerHeight,dpr=Math.min(window.devicePixelRatio||1,W<600?1.5:2),cv=document.createElement("canvas");
 cv.width=W*dpr;cv.height=H*dpr;cv.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9100";document.body.appendChild(cv);
 const g=cv.getContext("2d"),t0=performance.now();
 return new Promise(res=>{const frame=now=>{const t=now-t0;
  if(t>=dur||!cv.isConnected){cv.remove();res();return}
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  try{draw(g,t,W,H)}catch(e){console.error("[zoro] canvas",e);cv.remove();res();return}
  requestAnimationFrame(frame)};requestAnimationFrame(frame)})}
/* la carte suit pf(t) → {x,y,s,r} (échantillonné pour WAAPI ; le canvas relit la même fonction : synchro parfaite) */
function drive(a,dur,pf){const kf=[];for(let t=0;t<=dur+1;t+=33){const p=pf(Math.min(t,dur));kf.push({offset:Math.min(1,t/dur),transform:`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${(p.r||0).toFixed(1)}deg) scale(${(p.s||1).toFixed(3)})`,opacity:p.o==null?1:p.o})}
 kf[kf.length-1].offset=1;return a.animate(kf,{duration:dur,easing:"linear"})}
function hurt(e,amp,ms,br){if(!e)return;const k=[{transform:"none",filter:`brightness(${br||2.6})`}];for(let i=0;i<8;i++)k.push({transform:`translate(${(i%2?-1:1)*amp*(1-i/9)}px,${(i%3-1)*amp*.4}px)`,filter:"none"});k.push({transform:"none"});e.animate(k,{duration:ms||420})}
function quake(amp,ms){const e=document.getElementById("w")||document.body,k=[{transform:"none"}];for(let i=0;i<14;i++)k.push({transform:`translate(${R(-1,1)*amp*(1-i/15)}px,${R(-1,1)*amp*(1-i/15)}px)`});k.push({transform:"none"});e.animate(k,{duration:ms})}
function ghost(a,col){if(!a.isConnected)return;const r=a.getBoundingClientRect(),c=a.cloneNode(true);c.removeAttribute("id");c.removeAttribute("data-u");
 c.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;pointer-events:none;z-index:68;transform:none;filter:drop-shadow(0 0 12px ${col}) saturate(1.3)`;
 document.body.appendChild(c);c.animate([{opacity:.6},{opacity:0}],{duration:420,fill:"forwards"}).onfinish=()=>c.remove()}
function veil(ms,css,peak){const e=document.createElement("div");e.style.cssText="position:fixed;inset:0;pointer-events:none;z-index:9050;"+css;document.body.appendChild(e);
 e.animate([{opacity:0},{opacity:peak==null?1:peak,offset:.12},{opacity:peak==null?1:peak,offset:.85},{opacity:0}],{duration:ms}).onfinish=()=>e.remove();return e}
/* ---- dessin ---- */
function blade(g,x,y,ang,len,w,al,glow,tint){
 g.save();g.translate(x,y);g.rotate(ang);g.globalAlpha=Math.max(0,Math.min(1,al));const hl=len*.2;
 g.fillStyle="#2a1a12";g.fillRect(-hl,-w*.34,hl,w*.68);g.fillStyle="#c9a24a";g.fillRect(-w*.1,-w*.85,w*.5,w*1.7);
 if(glow){g.shadowColor=glow;g.shadowBlur=16}
 const gr=g.createLinearGradient(0,-w/2,0,w/2);gr.addColorStop(0,"#fff");gr.addColorStop(.5,tint||"#c8d4e0");gr.addColorStop(1,"#6d7b8a");
 g.fillStyle=gr;g.beginPath();g.moveTo(w*.4,-w*.5);g.lineTo(len-w*2,-w*.44);g.lineTo(len,-w*.08);g.lineTo(len-w*2.4,w*.5);g.lineTo(w*.4,w*.5);g.closePath();g.fill();
 g.restore()}
/* trace de coupe effilée de p1 vers p2 (q = avancement) */
function slash(g,x1,y1,x2,y2,w,col,al,q){
 if(al<=.005||q<=0)return;q=cl(q);const hx=x1+(x2-x1)*q,hy=y1+(y2-y1)*q,dx=hx-x1,dy=hy-y1,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,mx=(x1+hx)/2,my=(y1+hy)/2;
 g.save();g.globalCompositeOperation="lighter";
 for(const[k,c,a]of[[1,col,.6],[.42,"#fff",1]]){g.globalAlpha=Math.min(1,al*a);g.fillStyle=c;g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo(mx+nx*w*k,my+ny*w*k,hx,hy);g.quadraticCurveTo(mx-nx*w*k,my-ny*w*k,x1,y1);g.fill()}
 g.restore()}
/* onde de choc en forme de lame (croissant) */
function crescent(g,x,y,ang,r,thick,col,al){
 if(al<=.005)return;g.save();g.translate(x,y);g.rotate(ang);g.globalCompositeOperation="lighter";const sp=1.1;
 for(const[k,c,a]of[[1,col,.55],[.5,"#fff",1]]){g.globalAlpha=Math.min(1,al*a);g.fillStyle=c;g.beginPath();g.arc(0,0,r,-sp,sp);g.arc(-thick*k,0,r*(1+.0),sp,-sp,true);g.closePath();g.fill()}
 g.restore()}
function glowDot(g,x,y,r,col,al){if(al<=.005||r<=0)return;g.save();g.globalCompositeOperation="lighter";g.globalAlpha=Math.min(1,al);const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,"#fff");q.addColorStop(.3,col);q.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.restore()}
function ringC(g,x,y,r,w,col,al){if(al<=.005||r<=0)return;g.save();g.globalCompositeOperation="lighter";g.globalAlpha=Math.min(1,al);g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.arc(x,y,r,0,TAU);g.stroke();g.restore()}
function sparkSet(n,x,y,spd,life){const a=[];for(let i=0;i<n;i++){const an=R(0,TAU),v=R(.3,1)*spd;a.push({x,y,vx:Math.cos(an)*v,vy:Math.sin(an)*v,l:R(.6,1)*life,s:R(1.5,4)})}return a}
function drawSparks(g,arr,q,col){g.save();g.globalCompositeOperation="lighter";for(const p of arr){const k=q/p.l;if(k<0||k>1)continue;g.globalAlpha=1-k;g.fillStyle=col||"#fff";g.fillRect(p.x+p.vx*q*.06-p.s/2,p.y+p.vy*q*.06-p.s/2,p.s,p.s)}g.restore()}
const lineDir=(A,P)=>{const dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1;return{dx,dy,d,ux:dx/d,uy:dy/d}};

/* ---------- Oni giri : trois lames croisées, trois entailles diagonales ---------- */
NV.zoOni=async(u,v)=>{const c=ctxOf(u,v);if(!c)return;const{a,ts,s,A,P}=c,{dx,dy,d,ux,uy}=lineDir(A,P),pa=a.style.zIndex;a.style.zIndex=10;
 const HX=dx*.84+ux*34*s,HY=dy*.84+uy*34*s,T=2300;
 const pf=t=>{if(t<700)return{x:-ux*8*sm(t/700),y:-uy*8*sm(t/700),s:1+.04*sm(t/700)};if(t<960){const q=easeO((t-700)/260);return{x:-ux*8+(HX+ux*8)*q,y:-uy*8+(HY+uy*8)*q,s:1.08+.04*q}}
  if(t<1500)return{x:HX,y:HY,s:1.12};const q=sm((t-1500)/700);return{x:HX*(1-q),y:HY*(1-q),s:1.12-.12*q}};
 const m=drive(a,T,pf);tn(300,0,.5,"triangle",.05,900);setTimeout(()=>ghost(a,"#cfe3ff"),720);
 const an=Math.atan2(dy,dx);
 const sp=sparkSet(26,P.x,P.y,420*s,520);let boom=0;
 setTimeout(()=>{nz(0,.16,.5);tn(2400,0,.12,"sawtooth",.1,500);tn(1800,.05,.1,"sawtooth",.08,300);hurt(ts[0].e,16,460,3);quake(7*s,300)},980);
 await stage(T,(g,t)=>{
  const p=pf(t),cx=A.x+p.x,cy=A.y+p.y;
  if(t<980){const q=sm(t/600),spread=lerp(1.25,.5,q),dir=an;
   blade(g,cx,cy+8*s,dir-spread,92*s,7*s,q,"#bfe0ff");blade(g,cx,cy+8*s,dir+spread,92*s,7*s,q,"#bfe0ff");blade(g,cx+ux*8*s,cy-26*s,dir,62*s,5.5*s,q,"#bfe0ff");
   glowDot(g,cx,cy,70*s,"rgba(160,200,255,.6)",.5*q)}
  else if(t<1500){const q=(t-980)/520;blade(g,cx,cy,an-.5,92*s,7*s,1-q*.5,"#bfe0ff");blade(g,cx,cy,an+.5,92*s,7*s,1-q*.5,"#bfe0ff")}
  if(t>=980){const q=(t-980),al=1-cl((q-420)/520),diag=-.62*(ux>=0?1:-1)+(ux>=0?0:Math.PI),L=270*s;
   for(let i=-1;i<=1;i++){const ox=Math.cos(diag+Math.PI/2)*i*38*s,oy=Math.sin(diag+Math.PI/2)*i*38*s,qq=easeO((q-i*-20)/150);
    slash(g,P.x+ox-Math.cos(diag)*L/2,P.y+oy-Math.sin(diag)*L/2,P.x+ox+Math.cos(diag)*L/2,P.y+oy+Math.sin(diag)*L/2,15*s,"#8fc4ff",al,qq)}
   glowDot(g,P.x,P.y,190*s,"rgba(180,215,255,.7)",.7*(1-cl(q/420)));drawSparks(g,sp,q,"#e6f2ff");
   if(q<110){g.save();g.globalAlpha=.55*(1-q/110);g.fillStyle="#fff";g.fillRect(0,0,innerWidth,innerHeight);g.restore()}}});
 try{await m.finished}catch(e){}a.style.zIndex=pa};

/* ---------- 180 pound phoenix : onde de choc en lame qui traverse l'écran ---------- */
NV.zoPhoenix=async(u,v)=>{const c=ctxOf(u,v);if(!c)return;const{a,ts,s,A,Ps}=c,C={x:Ps.reduce((q,p)=>q+p.x,0)/Ps.length,y:Ps.reduce((q,p)=>q+p.y,0)/Ps.length},{d,ux,uy}=lineDir(A,C),ang=Math.atan2(uy,ux),T=2900;
 const t0=1350,tw=520,end=Math.hypot(innerWidth,innerHeight)*.55+d,nx=-uy,ny=ux;
 const pf=t=>{const q=t<t0?sm(t/t0):1;const k=t>t0+200?sm((t-t0-200)/500):0;return{x:ux*14*q*(1-k),y:uy*14*q*(1-k),s:1+.06*q*(1-k)}};
 drive(a,T,pf);tn(160,0,1.3,"sawtooth",.05,700);
 const hitT=Ps.map(p=>t0+tw*cl(((p.x-A.x)*ux+(p.y-A.y)*uy)/end)+40),spk=Ps.map(p=>sparkSet(20,p.x,p.y,360*s,560));const hurt0=Ps.map(()=>0),gust=[];
 for(let i=0;i<40;i++)gust.push({a:R(0,TAU),r:R(150,330)*s,t:R(0,1100),l:R(500,900)});
 await stage(T,(g,t)=>{
  const p=pf(Math.min(t,T)),cx=A.x+p.x,cy=A.y+p.y;
  /* vent qui converge, deux sabres parallèles puis en rotation */
  if(t<t0){const q=sm(t/700);
   g.save();g.globalCompositeOperation="lighter";g.strokeStyle="#cfe6ff";for(const w of gust){const k=(t-w.t)/w.l;if(k<0||k>1)continue;const r=w.r*(1-k),r2=w.r*(1-Math.max(0,k-.08));g.globalAlpha=Math.sin(k*Math.PI)*.7;g.lineWidth=2*s;g.beginPath();g.moveTo(cx+Math.cos(w.a+k*2)*r2,cy+Math.sin(w.a+k*2)*r2);g.lineTo(cx+Math.cos(w.a+k*2+.1)*r,cy+Math.sin(w.a+k*2+.1)*r);g.stroke()}g.restore();
   if(t<700){blade(g,cx+nx*16*s,cy+ny*16*s,ang,100*s,7*s,q,"#bfe0ff");blade(g,cx-nx*16*s,cy-ny*16*s,ang,100*s,7*s,q,"#bfe0ff")}
   else{const w=(t-700)/650,th=w*w*22;for(const sgn of[1,-1])blade(g,cx+Math.cos(th*sgn+(sgn>0?0:Math.PI))*46*s,cy+Math.sin(th*sgn+(sgn>0?0:Math.PI))*46*s,th*sgn+(sgn>0?0:Math.PI)+Math.PI/2,96*s,7*s,1,"#bfe0ff");
    ringC(g,cx,cy,52*s+w*40*s,3*s,"#dff0ff",.5*w);glowDot(g,cx,cy,120*s,"rgba(170,210,255,.6)",.6*w)}}
  /* l'onde */
  if(t>=t0){const q=(t-t0)/tw;
   for(let i=0;i<7;i++){const qq=Math.max(0,q-i*.045);if(qq<=0&&i)continue;const dd=cl(qq)*end;crescent(g,A.x+ux*dd,A.y+uy*dd,ang,150*s,34*s,"#8fc4ff",(1-i/7)*(q<1.35?1:cl(1-(q-1.35)*2))*(i?.5:1))}
   Ps.forEach((P,i)=>{const hq=t-hitT[i];if(hq<0)return;const al=1-cl(hq/600);glowDot(g,P.x,P.y,210*s,"rgba(190,220,255,.8)",.9*al);ringC(g,P.x,P.y,30*s+hq*.5*s,5*s,"#fff",al);
    slash(g,P.x-80*s,P.y-60*s,P.x+80*s,P.y+60*s,14*s,"#8fc4ff",al,easeO(hq/120));slash(g,P.x+80*s,P.y-60*s,P.x-80*s,P.y+60*s,14*s,"#8fc4ff",al,easeO((hq-40)/120));drawSparks(g,spk[i],hq,"#e6f2ff");
    if(!hurt0[i]){hurt0[i]=1;hurt(ts[i].e,16,460,3);nz(0,.2,.5);tn(120,0,.3,"square",.12,40)}});
   if(t>t0+60&&t<t0+160){g.save();g.globalAlpha=.4;g.fillStyle="#fff";g.fillRect(0,0,innerWidth,innerHeight);g.restore()}}});
 };

/* ---------- Three thousand world : sabres qui tournoient, tourbillon qui engloutit la cible ---------- */
NV.zoThree=async(u,v)=>{const c=ctxOf(u,v);if(!c)return;const{a,ts,s,A,P}=c,{dx,dy,ux,uy}=lineDir(A,P),pa=a.style.zIndex;a.style.zIndex=10;
 const HX=dx*.8,HY=dy*.8,T=3700,Td=1400,Te=1900;
 const pf=t=>{if(t<Td)return{x:0,y:0,s:1+.05*sm(t/Td)};if(t<Te){const q=easeO((t-Td)/(Te-Td));return{x:HX*q,y:HY*q,s:1.1,r:q*20}}
  if(t<3000)return{x:HX+R(-3,3),y:HY+R(-3,3),s:1.1,r:20+(t-Te)*.4};const q=sm((t-3000)/700);return{x:HX*(1-q),y:HY*(1-q),s:1.1-.1*q,r:(20+(3000-Te)*.4)*(1-q)}};
 const m=drive(a,T,pf);let hitDone=0,tq=0,sp=sparkSet(40,P.x,P.y,500*s,700);
 const th=t=>t<Td?.0003*t*t*t*.7:(Td*Td*Td*.0003*.7+(t-Td)*(Td*Td*.0009*.7));   /* l'angle accélère puis reste rapide */
 setTimeout(()=>ghost(a,"#cfe3ff"),Td+60);tn(120,0,Td/1000,"sawtooth",.05,900);
 await stage(T,(g,t)=>{
  const p=pf(t),cx=A.x+p.x,cy=A.y+p.y,w=th(t),ap=Math.min(1,t/400);
  if(t<3000){/* deux sabres en orbite, le troisième entre les dents */
   for(const k of[0,1]){const an=w+k*Math.PI;blade(g,cx+Math.cos(an)*58*s,cy+Math.sin(an)*58*s,an+Math.PI/2,104*s,7*s,ap,"#bfe0ff")}
   blade(g,cx+ux*6*s,cy-30*s,Math.atan2(uy,ux),54*s,5*s,ap,"#bfe0ff");
   g.save();g.globalCompositeOperation="lighter";g.strokeStyle="#dff0ff";g.lineWidth=3*s;g.globalAlpha=.5*Math.min(1,t/Td);for(let i=0;i<3;i++){g.beginPath();g.arc(cx,cy,68*s+i*14*s,w,w+1.6);g.stroke()}g.restore();
   if(t>Td){g.save();g.globalCompositeOperation="lighter";g.globalAlpha=.6;g.strokeStyle="#bfe0ff";for(let i=0;i<8;i++){const k=R(0,1),an=Math.atan2(-uy,-ux)+R(-.4,.4);g.lineWidth=2*s;g.beginPath();g.moveTo(cx-ux*20*s*i,cy-uy*20*s*i);g.lineTo(cx-ux*(70+R(0,90)*s)*1,cy-uy*(70+R(0,90))*s);g.stroke()}g.restore()}}
  if(t>=Te-100&&t<3050){/* tourbillon tranchant autour de la cible */
   const q=cl((t-(Te-100))/900),rad=lerp(40,150,Math.sin(q*Math.PI*.9))*s,al=t<2800?1:1-cl((t-2800)/250);
   for(let i=0;i<14;i++){const an=t*.012+i*TAU/14,r=rad*(.55+.45*((i%3)/2)),yy=Math.sin(an)*r*.55;const x1=P.x+Math.cos(an)*r,y1=P.y+yy-90*s+(i%5)*40*s;
    slash(g,x1,y1,P.x+Math.cos(an+1.1)*r,P.y+Math.sin(an+1.1)*r*.55-90*s+(i%5)*40*s,9*s,"#8fc4ff",.85*al,1)}
   ringC(g,P.x,P.y,rad*1.15,4*s,"#cfe6ff",.5*al);glowDot(g,P.x,P.y,200*s,"rgba(170,210,255,.7)",.7*al);
   if(!hitDone){hitDone=1;nz(0,1.2,.5);tn(2000,0,.18,"sawtooth",.1,400);for(const o of ts)o.e.animate([{transform:"none",filter:"brightness(2.2)"},{transform:"rotate(8deg) scale(.95)"},{transform:"rotate(-8deg) scale(.95)"},{transform:"rotate(6deg) scale(.95)"},{transform:"none",filter:"none"}],{duration:1100})}}
  if(t>=2950){const q=t-2950,al=1-cl(q/500);glowDot(g,P.x,P.y,320*s,"rgba(220,235,255,.9)",al);ringC(g,P.x,P.y,50*s+q*.9*s,7*s,"#fff",al);drawSparks(g,sp,q,"#e6f2ff");
   if(q<120){g.save();g.globalAlpha=.6*(1-q/120);g.fillStyle="#fff";g.fillRect(0,0,innerWidth,innerHeight);g.restore()}
   if(!tq){tq=1;quake(9*s,420)}}});
 try{await m.finished}catch(e){}a.style.zIndex=pa};

/* ---------- Gorilla cut : muscles contractés, onde de choc qui repousse l'ennemi ---------- */
NV.zoGorilla=async(u,v)=>{const c=ctxOf(u,v);if(!c)return;const{a,ts,s,A,P}=c,{d,ux,uy}=lineDir(A,P),ang=Math.atan2(uy,ux),T=2300,pa=a.style.zIndex;a.style.zIndex=10;
 const pf=t=>{if(t<800){const sh=t>200?(Math.random()-.5)*5*s:0;return{x:sh,y:sh*.4,s:1+.16*sm(t/500)}}if(t<1000){const q=easeO((t-800)/200);return{x:ux*30*s*q,y:uy*30*s*q,s:1.16+.04*q}}
  if(t<1500)return{x:ux*30*s,y:uy*30*s,s:1.18};const q=sm((t-1500)/600);return{x:ux*30*s*(1-q),y:uy*30*s*(1-q),s:1.18-.18*q}};
 const m=drive(a,T,pf);let done=0,sp=sparkSet(34,P.x,P.y,520*s,700);const fl=[];for(let i=0;i<46;i++)fl.push({x:R(-60,60),t:R(0,700),l:R(400,800),h:R(60,150)});
 tn(70,0,.8,"sawtooth",.12,140);
 a.animate([{filter:"none"},{filter:"brightness(1.4) drop-shadow(0 0 20px #ff5a2a)",offset:.25},{filter:"brightness(1.5) drop-shadow(0 0 26px #ff3a1a)",offset:.45},{filter:"none"}],{duration:1100});
 await stage(T,(g,t)=>{
  const p=pf(t),cx=A.x+p.x,cy=A.y+p.y;
  if(t<1000){g.save();g.globalCompositeOperation="lighter";for(const f of fl){const k=(t-f.t)/f.l;if(k<0||k>1)continue;g.globalAlpha=Math.sin(k*Math.PI)*.7;g.fillStyle="#ff6a30";const fx=cx+f.x*s,fy=cy+60*s-k*f.h*s;g.beginPath();g.moveTo(fx-5*s,fy+16*s);g.lineTo(fx,fy-10*s);g.lineTo(fx+5*s,fy+16*s);g.fill()}g.restore();
   glowDot(g,cx,cy,120*s,"rgba(255,110,50,.6)",.5*sm(t/500));
   blade(g,cx+ux*12*s,cy+uy*12*s,ang-.35,100*s,7*s,sm(t/400),"#ffb08a");blade(g,cx+ux*12*s,cy+uy*12*s,ang+.35,100*s,7*s,sm(t/400),"#ffb08a")}
  const t1=1000;
  if(t>=t1){const q=(t-t1)/520,dd=cl(q)*d;
   for(let i=0;i<6;i++){const qq=Math.max(0,q-i*.05);crescent(g,A.x+ux*cl(qq)*d,A.y+uy*cl(qq)*d,ang,200*s,46*s,"#ffb070",(1-i/6)*(i?.5:1)*(q<1.1?1:cl(1-(q-1.1)*3)))}
   if(q>=1){const hq=(q-1)*520,al=1-cl(hq/700);glowDot(g,P.x,P.y,300*s,"rgba(255,200,150,.8)",al);ringC(g,P.x,P.y,30*s+hq*.7*s,8*s,"#fff",al);ringC(g,P.x,P.y,10*s+hq*.5*s,5*s,"#ffb070",al);drawSparks(g,sp,hq,"#ffe3c8");
    if(!done){done=1;nz(0,.7,.55);tn(70,0,.6,"sine",.35,25);quake(12*s,550);for(const o of ts)o.e.animate([{transform:"none",filter:"brightness(2.4)"},{transform:`translate(${ux*110*s}px,${uy*110*s}px) rotate(${ux>=0?16:-16}deg)`,filter:"none",offset:.3},{transform:`translate(${ux*110*s}px,${uy*110*s}px) rotate(${ux>=0?16:-16}deg)`,offset:.5},{transform:"none"}],{duration:1200,easing:"ease-out"})}}}});
 try{await m.finished}catch(e){}a.style.zIndex=pa};

/* ---------- Shi shi son son : l'écran se fige, éclair, immense entaille, il réapparaît derrière ---------- */
NV.zoShishi=async(u,v)=>{const c=ctxOf(u,v);if(!c)return;const{a,ts,s,A,P}=c,{d,ux,uy}=lineDir(A,P),T=2900,pa=a.style.zIndex;a.style.zIndex=10;
 const BX=(P.x-A.x)+ux*ts[0].e.getBoundingClientRect().height*.8,BY=(P.y-A.y)+uy*ts[0].e.getBoundingClientRect().height*.8;
 const pf=t=>{if(t<500)return{x:-ux*6*sm(t/500),y:-uy*6*sm(t/500)+5*s*sm(t/500),s:1-.04*sm(t/500)};if(t<1000)return{x:-ux*6,y:-uy*6+5*s,s:.96,o:1};
  if(t<1750)return{x:BX,y:BY,s:1,o:0};if(t<1850)return{x:BX,y:BY,s:1,o:cl((t-1750)/100)};if(t<2200)return{x:BX,y:BY,s:1,o:1};const q=sm((t-2200)/600);return{x:BX*(1-q),y:BY*(1-q),s:1,o:1}};
 const m=drive(a,T,pf);let cut=0;
 setTimeout(()=>{veil(560,"backdrop-filter:grayscale(1) contrast(1.25) brightness(.75);-webkit-backdrop-filter:grayscale(1) contrast(1.25) brightness(.75);background:rgba(0,0,10,.25)",1);tn(70,0,.3,"sine",.06,60)},500);
 const sl=-.42*(ux>=0?1:-1)+(ux>=0?0:Math.PI),bolt=[];let bx=A.x,by=A.y;for(let i=0;i<9;i++){bx+=(P.x-A.x)/9+R(-14,14)*s;by+=(P.y-A.y)/9+R(-14,14)*s;bolt.push([bx,by])}
 await stage(T,(g,t)=>{
  if(t<500){const q=sm(t/500);blade(g,A.x+ux*14*s+pf(t).x,A.y+uy*14*s+pf(t).y,Math.atan2(uy,ux),84*s,6*s,q,"#bfe0ff");glowDot(g,A.x,A.y,80*s,"rgba(180,215,255,.6)",.4*q)}
  if(t>=1000&&t<1300){const q=(t-1000)/300,al=1-q;g.save();g.globalCompositeOperation="lighter";g.globalAlpha=al;g.strokeStyle="#fff";g.shadowColor="#9fd0ff";g.shadowBlur=18;g.lineWidth=5*s;g.beginPath();g.moveTo(A.x,A.y);for(const[x,y]of bolt)g.lineTo(x,y);g.stroke();g.restore();
   if(t<1080){g.save();g.globalAlpha=.7;g.fillStyle="#fff";g.fillRect(0,0,innerWidth,innerHeight);g.restore()}}
  if(t>=1050){const q=t-1050,L=Math.hypot(innerWidth,innerHeight)*1.1,al=1-cl((q-900)/700);
   slash(g,P.x-Math.cos(sl)*L/2,P.y-Math.sin(sl)*L/2,P.x+Math.cos(sl)*L/2,P.y+Math.sin(sl)*L/2,26*s,"#9fd0ff",al,easeO(q/110));
   glowDot(g,P.x,P.y,230*s,"rgba(200,225,255,.85)",.8*(1-cl(q/500)));
   if(!cut&&q>100){cut=1;nz(0,.3,.55);tn(2600,0,.15,"sawtooth",.12,300);hurt(ts[0].e,22,520,3.2);quake(8*s,420)}}
  if(t>=1800&&t<2300){const q=(t-1800)/500;ringC(g,A.x+BX,A.y+BY,20*s+q*60*s,3*s,"#cfe6ff",1-q);blade(g,A.x+BX+ux*10*s,A.y+BY+uy*10*s,Math.atan2(-uy,-ux)+Math.PI,70*s,5*s,1-q*.6,"#bfe0ff")}});
 try{await m.finished}catch(e){}a.style.zIndex=pa};

/* ---------- Rashomon : il traverse les ennemis, les entailles apparaissent juste après son passage ---------- */
NV.zoRasho=async(u,v)=>{const c=ctxOf(u,v);if(!c)return;const{a,ts,s,A,Ps}=c,pa=a.style.zIndex;a.style.zIndex=10;
 const ord=Ps.map((p,i)=>({p,i})).sort((q,r)=>Math.hypot(q.p.x-A.x,q.p.y-A.y)-Math.hypot(r.p.x-A.x,r.p.y-A.y));
 const pts=[{x:0,y:0},...ord.map(o=>({x:o.p.x-A.x,y:o.p.y-A.y}))];const last=pts[pts.length-1],pv=pts[pts.length-2],ldx=last.x-pv.x,ldy=last.y-pv.y,ll=Math.hypot(ldx,ldy)||1;
 pts.push({x:last.x+ldx/ll*80*s,y:last.y+ldy/ll*80*s});
 const T0=750,TD=1000,T=T0+TD+1100,segL=[];let tot=0;for(let i=1;i<pts.length;i++){const l=Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y);segL.push(l);tot+=l}
 const at=q=>{let d=q*tot;for(let i=0;i<segL.length;i++){if(d<=segL[i]){const k=d/segL[i];return{x:lerp(pts[i].x,pts[i+1].x,k),y:lerp(pts[i].y,pts[i+1].y,k)}}d-=segL[i]}return pts[pts.length-1]};
 const pf=t=>{if(t<T0)return{x:0,y:6*s*sm(t/T0),s:1+.03*sm(t/T0)*0-.0,r:0};if(t<T0+TD){const p=at(easeO((t-T0)/TD)*.999+.001*(t>T0));return{x:p.x,y:p.y,s:1.1}}
  if(t<T0+TD+300)return{x:pts[pts.length-1].x,y:pts[pts.length-1].y,s:1.1};const q=sm((t-T0-TD-300)/800),e=pts[pts.length-1];return{x:e.x*(1-q),y:e.y*(1-q),s:1.1-.1*q}};
 const m=drive(a,T,pf);const cuts=ord.map((o,i)=>({o,t:T0+TD*cl(((segL.slice(0,i+1).reduce((q,r)=>q+r,0))/tot))+260,done:0}));
 setTimeout(()=>{ghost(a,"#cfe3ff");nz(0,.25,.4);tn(1900,0,.22,"sawtooth",.1,250)},T0);
 await stage(T,(g,t)=>{
  if(t<T0+TD){const p=pf(t),cx=A.x+p.x,cy=A.y+p.y;
   if(t<T0){const q=sm(t/T0);blade(g,cx-16*s,cy+10*s,-.18,86*s,6*s,q,"#bfe0ff");blade(g,cx+16*s,cy+10*s,Math.PI+.18,86*s,6*s,q,"#bfe0ff")}
   else{g.save();g.globalCompositeOperation="lighter";g.strokeStyle="#dff0ff";g.lineCap="round";for(let i=0;i<6;i++){const k=Math.max(0,(t-T0)/TD-i*.04),p2=at(easeO(k));g.globalAlpha=(1-i/6)*.55;g.lineWidth=(16-i*2)*s;g.beginPath();g.moveTo(A.x+p2.x,A.y+p2.y);const p3=at(easeO(Math.max(0,k-.05)));g.lineTo(A.x+p3.x,A.y+p3.y);g.stroke()}g.restore()}}
  for(const cu of cuts){const q=t-cu.t;if(q<0)continue;const P=Ps[cu.o.i],al=1-cl((q-350)/600),w=ts[cu.o.i].e.getBoundingClientRect().width;
   slash(g,P.x-w*.8,P.y+4*s,P.x+w*.8,P.y-4*s,17*s,"#9fd0ff",al,easeO(q/130));glowDot(g,P.x,P.y,170*s,"rgba(190,220,255,.75)",.7*(1-cl(q/450)));
   if(!cu.done){cu.done=1;nz(0,.14,.45);tn(1500,0,.12,"square",.1,400);hurt(ts[cu.o.i].e,14,420,2.8)}}});
 try{await m.finished}catch(e){}a.style.zIndex=pa};

/* ---------- Ashura – Ichibugin : aura démoniaque, neuf sabres, trois têtes, distorsion, 30 coups ---------- */
let WARP=null;
function warpFilter(){if(WARP)return WARP;const d=document.createElement("div");d.style.cssText="position:absolute;width:0;height:0;overflow:hidden";
 d.innerHTML='<svg width="0" height="0"><filter id="zoWarp" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.008 0.016" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="0" id="zoWarpMap" xChannelSelector="R" yChannelSelector="G"/></filter></svg>';
 document.body.appendChild(d);return WARP=d.querySelector("#zoWarpMap")}
NV.zoAshura=async(u,v)=>{const c=ctxOf(u,v);if(!c)return;const{a,ts,s,A,Ps,P}=c,{dx,dy,ux,uy}=lineDir(A,P),pa=a.style.zIndex;a.style.zIndex=10;
 const root=document.getElementById("w")||document.body,map=warpFilter(),ang0=Math.atan2(uy,ux),T=6600,Tb=2500,Td=3000,Te=3350,Tf=5300;
 const HX=dx*.78,HY=dy*.78;
 const pf=t=>{if(t<Tb)return{x:0,y:0,s:1+.05*sm(t/Tb)};if(t<Td)return{x:0,y:0,s:1.05};if(t<Te){const q=easeO((t-Td)/(Te-Td));return{x:HX*q,y:HY*q,s:1.1}}
  if(t<Tf)return{x:HX+R(-3,3),y:HY+R(-3,3),s:1.1};const q=sm((t-Tf)/900);return{x:HX*(1-q),y:HY*(1-q),s:1.1-.1*q}};
 const m=drive(a,T,pf);
 /* dédoublement : deux têtes de plus (copies violettes de la carte) */
 const heads=[];const ra=a.getBoundingClientRect();
 for(const k of[-1,1]){const cp=a.cloneNode(true);cp.removeAttribute("id");cp.removeAttribute("data-u");cp.style.cssText=`position:fixed;left:${ra.left}px;top:${ra.top}px;width:${ra.width}px;height:${ra.height}px;margin:0;pointer-events:none;z-index:9;opacity:0;filter:hue-rotate(250deg) saturate(2) brightness(.8) drop-shadow(0 0 16px #8a2cff);mix-blend-mode:screen`;document.body.appendChild(cp);heads.push({e:cp,k})}
 tn(55,0,Tb/1000,"sawtooth",.08,160);tn(110,.2,Tb/1000,"sine",.06,240);
 let warpOn=true;root.style.filter="url(#zoWarp)";
 const flames=[];for(let i=0;i<90;i++)flames.push({x:R(-1,1),t:R(0,Td+1500),l:R(600,1300),h:R(.6,1.7),w:R(.5,1.3)});
 const hitsList=[];for(let i=0;i<46;i++){const o=ts[i%ts.length],q=Ps[i%ts.length],an=R(0,TAU),L=R(150,300)*s;hitsList.push({t:Te+80+i*(Tf-Te-300)/46,P:q,an,L,off:R(-30,30)*s,d:0,i:i%ts.length})}
 let boom=0,qk=-999;const spk=Ps.map(p=>sparkSet(34,p.x,p.y,520*s,800));
 const bladeAng=i=>ang0+(i-4)*.36;                                  /* éventail de neuf sabres */
 await stage(T,(g,t)=>{
  const p=pf(t),cx=A.x+p.x,cy=A.y+p.y,wq=t<Tb?sm(t/Tb):t<Tf?1:1-sm((t-Tf)/800);
  map.setAttribute("scale",String(warpOn?(14*wq*(.6+.4*Math.sin(t*.012))).toFixed(1):0));
  /* aura sombre et violette : flammes qui montent */
  if(t<Tf+400){g.save();g.globalCompositeOperation="lighter";
   for(const f of flames){const k=(t-f.t)/f.l;if(k<0||k>1)continue;const fx=cx+f.x*70*s*(1+k*.6),fy=cy+70*s-k*f.h*210*s,r=(26-k*16)*s*f.w;const q=g.createRadialGradient(fx,fy,0,fx,fy,r);q.addColorStop(0,`rgba(190,120,255,${.85*Math.sin(k*Math.PI)})`);q.addColorStop(.5,`rgba(90,20,170,${.55*Math.sin(k*Math.PI)})`);q.addColorStop(1,"rgba(20,0,40,0)");g.fillStyle=q;g.beginPath();g.arc(fx,fy,r,0,TAU);g.fill()}
   g.restore();glowDot(g,cx,cy,170*s,"rgba(120,40,220,.7)",.7*wq)}
  heads.forEach((h,i)=>{const o=wq*.55,off=h.k*50*s*sm(t/1800);h.e.style.opacity=String(t<Tf+300?o:0);h.e.style.transform=`translate(${p.x+off}px,${p.y-16*s*wq}px) scale(${(.92+.04*Math.sin(t*.01+i))*(p.s||1)})`});
  /* neuf sabres qui apparaissent un à un */
  for(let i=0;i<9;i++){const ts0=250+i*190,q=sm((t-ts0)/280);if(q<=0)continue;const an=bladeAng(i),fo=(i%3)*8*s,bx=cx-Math.cos(an)*10*s,by=cy-Math.sin(an)*10*s+fo-10*s;
   blade(g,bx+Math.cos(an)*30*s,by+Math.sin(an)*30*s,an,(98+(i%3)*10)*s*q,6*s,q,"#c77bff","#d8c4ff")}
  if(t>=Td-250&&t<Te+60){g.save();g.globalCompositeOperation="lighter";g.globalAlpha=.55;g.strokeStyle="#c77bff";for(let i=0;i<9;i++){g.lineWidth=3*s;g.beginPath();g.moveTo(cx-ux*20*s*i,cy-uy*20*s*i+(i-4)*8*s);g.lineTo(cx-ux*(120+R(0,60))*s,cy-uy*(120+R(0,60))*s+(i-4)*10*s);g.stroke()}g.restore()}
  /* 30 coups : entailles croisées sur les cibles */
  for(const h of hitsList){const q=t-h.t;if(q<0||q>520)continue;const al=1-cl(q/520);
   slash(g,h.P.x-Math.cos(h.an)*h.L/2+h.off,h.P.y-Math.sin(h.an)*h.L/2,h.P.x+Math.cos(h.an)*h.L/2+h.off,h.P.y+Math.sin(h.an)*h.L/2,12*s,"#b96bff",al,easeO(q/70));
   if(!h.d){h.d=1;if(h.i==0||Math.random()<.4)hurt(ts[h.i].e,7,200,1.8);if(h.i==0&&Math.random()<.5)nz(0,.08,.25)}}
  if(t>=Te+60&&t<Tf){const q=cl((t-Te)/(Tf-Te));g.save();g.globalAlpha=.1+.1*Math.sin(t*.05);g.fillStyle="#d8b8ff";g.fillRect(0,0,innerWidth,innerHeight);g.restore();if(t-qk>140){qk=t;quake(2+q*5,160)}}
  /* onde de choc finale */
  if(t>=Tf){const q=t-Tf,al=1-cl(q/900),max=Math.hypot(innerWidth,innerHeight)*.8;
   if(!boom){boom=1;nz(0,1.1,.6);tn(55,0,1,"sine",.4,20);quake(20*s,800)}
   Ps.forEach((Pq,i)=>{glowDot(g,Pq.x,Pq.y,320*s,"rgba(200,150,255,.9)",.9*al);drawSparks(g,spk[i],q,"#efe0ff")});
   ringC(g,P.x,P.y,easeO(q/800)*max,12*s,"#e5c9ff",al);ringC(g,P.x,P.y,easeO(q/800)*max*.7,7*s,"#fff",al*.8);
   if(q<150){g.save();g.globalAlpha=.7*(1-q/150);g.fillStyle="#fff";g.fillRect(0,0,innerWidth,innerHeight);g.restore()}}});
 warpOn=false;map.setAttribute("scale","0");root.style.filter="";heads.forEach(h=>h.e.remove());
 try{await m.finished}catch(e){}a.style.zIndex=pa};

window.ZORO={CFG};
})();
