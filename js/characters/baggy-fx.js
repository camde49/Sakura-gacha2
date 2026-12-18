/* =====================================================================
   BAGGY LE CLOWN (N, booster Permanent) — kit : attaque de base, attaque avancée, ultime, passif et animations
   À ajouter dans la liste FILES de js/accounts/accounts.js, juste APRÈS "js/characters/naruto-fx.js" :
     ...,"js/characters/naruto-fx.js","js/characters/baggy-fx.js","js/modes/raid.js",...
   Il passe donc par-dessus permanent-kits.js (enveloppes mkU0 / hit / doAct), comme naruto-fx.js et sasuke-fx.js.
   Fichiers à ajouter : assets/images/baggy-hand.png (la main aux couteaux, pour l'attaque de base).

   ATTAQUES
     Base      « Couteaux entre les doigts » : 100 % de l'Attaque sur 1 ennemi, 50 % de chances de le faire saigner
               Animation NV.bgKnife : sa main (illustration fournie) se détache et file vers la cible, couteaux en avant, puis revient
     Avancée   « Bara Bara Festival » : 150 % de l'Attaque sur TOUS les ennemis, 20 % de chances de faire saigner chacun
               Animation NV.bgBara : il avance vers l'équipe adverse, sa carte se découpe en dizaines de morceaux qui fusent dans tous les sens
               sur les ennemis (éclats tranchants), puis les morceaux se recollent
     Ultime    « Baggy ball » : 350 % de l'Att. spé sur 2 ennemis ; Baggy reçoit 40 % des dégâts qu'il inflige (jamais mortel, voir RECOIL_LETHAL)
               Animation NV.bgBall : il envoie du pied une Baggy ball qui roule lentement vers l'équipe adverse puis explose ;
               la fumée prend la forme d'une tête de mort
   PASSIF « Corps tranchable »
     · immunisé à toutes les attaques tranchantes : sa carte se découpe en petits morceaux qui se recollent, les dégâts sont annulés
       (une attaque est « tranchante » si son nom correspond à SLASH_RX, si elle a le drapeau tr, ou si c'est une attaque à arme (SLASH_WP))
   RÉGLAGES : tout est dans le bloc « Réglages » juste en dessous (pourcentages, saignement, recul, stats, mots-clés des attaques tranchantes).
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||!NV||typeof mkU0!="function"||typeof hit!="function"||typeof doAct!="function")return;

/* ---------- Réglages ---------- */
const NAME="Baggy le clown",PID="pbg",VFX0="bgKnife",VFX1="bgBara",VFX2="bgBall",
 KNIFE_PCT=100,KNIFE_BLEED=.5,              /* base : 100 % de l'Attaque, 50 % de saignement */
 BARA_PCT=150,BARA_BLEED=.2,                /* avancée : 150 % de l'Attaque à tous les ennemis, 20 % de saignement */
 BALL_PCT=350,BALL_TARGETS=2,BALL_RECOIL=.4,/* ultime : 350 % de l'Att. spé sur 2 ennemis, Baggy reçoit 40 % des dégâts infligés */
 RECOIL_LETHAL=false,                       /* true : le recul peut le tuer ; false : il reste à 1 PV au minimum */
 BLEED_TURNS=2,                             /* durée du saignement (tours) */
 SLASH_WP=true,                             /* true : les attaques à arme (drapeau wp : Kunai de Tenten, Yajirobe…) comptent comme tranchantes */
 SLASH_RX=/épée|epee|sabre|katana|lame|kunai|couteau|tranch|coupe|coupure|griffe|hache|dague|faux|shuriken|zanpakut|slash|saber|blade|sword|claw|getsuga|bankai/i,
 STAT_MULT={mh:1.10,atk:1.15,spa:.80,def:1.0,sdf:.90,spd:1.05};   /* multiplicateurs des stats générées de la carte (1 = inchangé) */

const P=p=>Math.round(p*.6),pc=x=>Math.round(x*100);              /* 100 % de l'attaque = pw 60 */
const inB=()=>typeof B!="undefined"&&!!B&&Array.isArray(B.P)&&Array.isArray(B.E);
const Q=e=>{(B.fr=B.fr||[]).push(e)},lg=s=>{if(inB()&&B.log)B.log.push(s)};
const isB=u=>!!(u&&u.bgA&&!u.isCl&&u.mv);
const isSlash=mv=>!!mv&&(!!mv.tr||(SLASH_WP&&!!mv.wp)||mv.vfx=="saber"||SLASH_RX.test(mv.nm||""));

/* ---------- Textes ---------- */
const DS0="Inflige "+KNIFE_PCT+" % de son Attaque à 1 ennemi, "+pc(KNIFE_BLEED)+" % de chances de le faire saigner<br>Sa main se détache et fonce sur la cible, les couteaux entre les doigts.";
const DS1="Inflige "+BARA_PCT+" % de son Attaque à tous les ennemis, "+pc(BARA_BLEED)+" % de chances de les faire saigner<br>Sa carte se découpe en morceaux qui fusent dans tous les sens sur ses adversaires.";
const DS2="Inflige "+BALL_PCT+" % de son Att. spé à "+BALL_TARGETS+" ennemis ; il reçoit "+pc(BALL_RECOIL)+" % des dégâts infligés<br>Une Baggy ball roule lentement vers l’équipe adverse puis explose dans une fumée en forme de tête de mort.";
const PTXT="Immunisé à toutes les attaques tranchantes : quand une attaque le tranche, sa carte se découpe en petits morceaux puis se recolle, annulant tous les dégâts subis";

/* ---------- 1) Kit : base, avancée, ultime, passif ---------- */
const mkU0prev=mkU0;
mkU0=function(c,side,sh){
 const u=mkU0prev.apply(this,arguments);
 if(u&&u.n==NAME&&u.mv&&u.mv[0]&&u.mv[1]&&u.mv[2]&&!u.bgA){u.bgA=1;
  for(const k of Object.keys(STAT_MULT)){const m=STAT_MULT[k];if(m!==1&&u[k]>0){u[k]=Math.max(1,Math.round(u[k]*m));if(u.o&&u.o[k]>0)u.o[k]=u[k]}}
  if(STAT_MULT.mh!==1)u.hp=u.mh;
  Object.assign(u.mv[0],{nm:"Couteaux entre les doigts",t:"p",pw:P(KNIFE_PCT),aoe:0,blp:KNIFE_BLEED,tr:1,ds:DS0,vfx:VFX0,pre:1});delete u.mv[0].hits;delete u.mv[0].two;
  Object.assign(u.mv[1],{nm:"Bara Bara Festival",t:"p",pw:P(BARA_PCT),aoe:6,blp:BARA_BLEED,tr:1,ds:DS1,vfx:VFX1,pre:1});delete u.mv[1].hits;delete u.mv[1].two;
  Object.assign(u.mv[2],{nm:"Baggy ball",t:"s",pw:P(BALL_PCT),aoe:BALL_TARGETS,rcl:BALL_RECOIL,ds:DS2,vfx:VFX2,pre:1});delete u.mv[2].hits;delete u.mv[2].two;
  if(typeof PS!="undefined")PS[PID]=["Corps tranchable",PTXT];
  u.ps=[PID]}
 return u};

/* ---------- 2) Saignement (chance), recul de l'ultime ---------- */
const _da=doAct;
doAct=function(u,k,t){
 if(u)u._rcl=0;
 const mv=u&&u.mv&&u.mv[k],r=_da.apply(this,arguments);
 try{if(mv&&isB(u)&&inB()){
  if(mv.blp&&B.ht)for(const x of B.ht){if(x===u||!x||x.hp<=0||x.side===u.side)continue;
   if(Math.random()<mv.blp){x.bld=Math.max(x.bld||0,BLEED_TURNS);x.fx="🩸 Saigne";lg("🩸 "+x.n+" saigne pendant "+BLEED_TURNS+" tours")}}
  if(mv.rcl&&u._rcl>0&&u.hp>0){let n=Math.round(u._rcl*mv.rcl);if(!RECOIL_LETHAL)n=Math.min(n,u.hp-1);
   if(n>0){u.hp-=n;u.fx="💥 −"+n;lg("💥 "+u.n+" reçoit le souffle de sa Baggy ball (−"+n+" PV, "+pc(mv.rcl)+" % des dégâts infligés)");if(RECOIL_LETHAL&&typeof ko=="function")ko(u)}}
  u._rcl=0}}
 catch(e){console.error("[baggy-fx] action",e)}
 return r};

/* ---------- 3) Passif : immunisé aux attaques tranchantes ; cumul des dégâts pour le recul ---------- */
const _hit=hit;
hit=function(a,d,mv){
 try{if(inB()&&d&&d.hp>0&&isB(d)&&a&&a.side!==d.side&&isSlash(mv)){
  hit.dg=0;hit.crit=0;hit.ab=0;d.fx="✂️ Immunisé";
  lg("✂️ "+(a.n||"?")+" tranche "+d.n+"… mais sa carte se recolle : aucun dégât !");
  if(!d._sp){d._sp=1;Q({fn:()=>splitFx(d)})}
  return 0}}
 catch(e){console.error("[baggy-fx] immunité",e)}
 const n=_hit.call(this,a,d,mv);
 try{if(mv&&mv.rcl&&a&&n>0)a._rcl=(a._rcl||0)+n}catch(e){}
 return n};

/* =====================================================================
   4) Animations (canvas + vraies cartes ; l'illustration des cartes n'est jamais redessinée, seulement découpée / déplacée)
   ===================================================================== */
const TAU=Math.PI*2,R=(a,b)=>a+Math.random()*(b-a),clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-clamp(x),3),sm=x=>{x=clamp(x);return x*x*(3-2*x)},lerp=(a,b,p)=>a+(b-a)*p;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const lowMotion=()=>!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
const handImg=new Image();handImg.src="assets/images/baggy-hand.png";
let SPR=null;
function sprites(){if(SPR)return SPR;
 const sp=(c0,c1)=>{const s=document.createElement("canvas");s.width=s.height=64;const x=s.getContext("2d"),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,c0);gr.addColorStop(.3,c1);gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(0,0,64,64);return s};
 const smk=rgb=>{const s=document.createElement("canvas");s.width=s.height=64;const x=s.getContext("2d"),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,"rgba("+rgb+",.95)");gr.addColorStop(.55,"rgba("+rgb+",.65)");gr.addColorStop(1,"rgba("+rgb+",0)");x.fillStyle=gr;x.fillRect(0,0,64,64);return s};
 SPR={W:sp("#ffffff","rgba(255,255,255,.6)"),R:sp("#ffd0c0","rgba(255,50,40,.75)"),O:sp("#fff0c0","rgba(255,140,30,.75)"),Y:sp("#fff6cc","rgba(255,210,90,.7)"),SL:smk("205,205,210"),SM:smk("150,150,156"),SD:smk("26,26,30")};
 return SPR}
function layer(cls){const W=innerWidth,H=innerHeight,dpr=Math.min(window.devicePixelRatio||1,W<600?1.5:2),root=document.createElement("div");root.className=cls;
 root.style.cssText="position:fixed;inset:0;z-index:75;pointer-events:none;overflow:hidden";
 const cv=document.createElement("canvas");cv.width=W*dpr;cv.height=H*dpr;cv.style.cssText="position:absolute;inset:0;width:100%;height:100%";root.appendChild(cv);document.body.appendChild(root);
 const g=cv.getContext("2d");g.setTransform(dpr,0,0,dpr,0,0);
 const dot=(s,x,y,r,al)=>{if(al<=.003||r<=0)return;g.globalAlpha=Math.min(1,al);g.drawImage(s,x-r,y-r,r*2,r*2)};
 return{root,g,W,H,dpr,SC:Math.max(.6,Math.min(1.35,Math.min(W,H)/640)),dot,S:sprites()}}
function line(g,x1,y1,x2,y2,w,col,al){g.globalAlpha=Math.max(0,Math.min(1,al));g.lineWidth=Math.max(.5,w);g.strokeStyle=col;g.lineCap="round";g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
function star(g,dot,S,x,y,s,al,rot){if(al<=.01)return;dot(S.W,x,y,s*1.6,al*.5);g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=Math.min(1,al);g.fillStyle="#fff";g.beginPath();
 g.moveTo(0,-s);g.lineTo(s*.16,-s*.16);g.lineTo(s,0);g.lineTo(s*.16,s*.16);g.lineTo(0,s);g.lineTo(-s*.16,s*.16);g.lineTo(-s,0);g.lineTo(-s*.16,-s*.16);g.closePath();g.fill();g.restore()}
const flashEl=(e,col)=>{try{e&&e.animate([{filter:"brightness(2.8) drop-shadow(0 0 16px "+(col||"#ff4a3a")+")"},{filter:"none"}],{duration:420})}catch(x){}};

/* découpe la vraie carte en morceaux triangulaires : copies de l'élément, chacune rognée par un clip-path (centroïde = origine de rotation) */
function makePieces(el,cols,rows){
 const r=el.getBoundingClientRect(),pts=[],out=[];
 for(let j=0;j<=rows;j++){pts[j]=[];for(let i=0;i<=cols;i++){const jx=(i>0&&i<cols)?R(-.3,.3)/cols:0,jy=(j>0&&j<rows)?R(-.3,.3)/rows:0;pts[j][i]=[i/cols+jx,j/rows+jy]}}
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
  const a=pts[j][i],b=pts[j][i+1],c=pts[j+1][i+1],d=pts[j+1][i],tris=(i+j)%2?[[a,b,d],[b,c,d]]:[[a,b,c],[a,c,d]];
  for(const tri of tris){
   const cl=el.cloneNode(true);cl.removeAttribute("data-u");
   cl.style.cssText+=";position:fixed;left:"+r.left+"px;top:"+r.top+"px;width:"+r.width+"px;height:"+r.height+"px;margin:0;z-index:80;pointer-events:none;animation:none;transition:none;visibility:visible;will-change:transform;clip-path:polygon("+tri.map(p=>(p[0]*100).toFixed(2)+"% "+(p[1]*100).toFixed(2)+"%").join(",")+")";
   const cx=(tri[0][0]+tri[1][0]+tri[2][0])/3,cy=(tri[0][1]+tri[1][1]+tri[2][1])/3;
   cl.style.transformOrigin=(cx*100).toFixed(1)+"% "+(cy*100).toFixed(1)+"%";
   document.body.appendChild(cl);out.push({c:cl,ox:(cx-.5)*r.width,oy:(cy-.5)*r.height})}}
 return{pieces:out,rect:{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}}}
const putPiece=(p,base,x,y,rot)=>{p.c.style.transform="translate("+(x-(base.x+p.ox)).toFixed(1)+"px,"+(y-(base.y+p.oy)).toFixed(1)+"px) rotate("+rot.toFixed(1)+"deg)"};

/* ---------- Passif : la carte est tranchée, se découpe en morceaux qui se recollent ---------- */
async function splitFx(d){
 const el=typeof uEl=="function"?uEl(d):null;
 try{
  try{noise(0,.14,.3);tone(2200,0,.12,"sawtooth",.1,300);tone(900,.08,.1,"triangle",.06,1500)}catch(e){}
  if(!el)return;
  const{pieces,rect}=makePieces(el,4,5);el.style.visibility="hidden";
  for(const p of pieces){const an=Math.atan2(p.oy,p.ox)+R(-.5,.5);p.dir={x:Math.cos(an),y:Math.sin(an)};p.dist=R(26,72);p.rot=R(-70,70)}
  const t0=performance.now();
  await new Promise(res=>{function f(now){const t=(now-t0)/1000;if(t>1.2){res();return}
   for(const p of pieces){const q=t<.3?ease(t/.3):t<.6?1:1-sm((t-.6)/.5);
    p.c.style.transform="translate("+(p.dir.x*p.dist*q).toFixed(1)+"px,"+(p.dir.y*p.dist*q).toFixed(1)+"px) rotate("+(p.rot*q).toFixed(1)+"deg)"}
   requestAnimationFrame(f)}requestAnimationFrame(f)});
  pieces.forEach(p=>p.c.remove());
  try{tone(500,0,.08,"square",.08,900);noise(0,.06,.15)}catch(e){}
 }catch(e){console.error("[baggy-fx] découpe",e)}
 finally{if(el)el.style.visibility="";d._sp=0;flashEl(el,"#ffffff")}}

/* ---------- Couteaux entre les doigts : sa main (illustration) se détache et file vers la cible ---------- */
NV[VFX0]=async function(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const el=ts[0],{root,g,W,H,SC,dot,S}=layer("bg-kn"),lo=lowMotion(),T0=ctr(el),Tg={x:T0.x,y:T0.y};
 const dx0=Tg.x-A.x,dy0=Tg.y-A.y,dist=Math.hypot(dx0,dy0)||1,ux=dx0/dist,uy=dy0/dist,ang=Math.atan2(dy0,dx0),sgn=Math.sign(dx0)||1,pnx=-uy,pny=ux;
 const TL={F0:.4,F1:.8,END:1.9},hs={x:A.x+ux*A.w*.28,y:A.y+uy*A.h*.28},hw=Math.max(70,Math.min(150*SC,A.w*1.15));
 const ok=handImg.complete&&handImg.naturalWidth>0,hh=ok?hw*handImg.naturalHeight/handImg.naturalWidth:hw*1.04;
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 const mvA=a.animate([{transform:"none",offset:0},{transform:"translate("+(-ux*14)+"px,"+(-uy*14)+"px) rotate("+(-sgn*6)+"deg)",offset:.3},{transform:"translate("+(ux*18)+"px,"+(uy*18)+"px) rotate("+(sgn*8)+"deg)",offset:.45},{transform:"none",offset:1}],{duration:1100,easing:"ease-in-out"});
 const drops=Array.from({length:lo?8:18},()=>({a:ang+R(-1.3,1.3),v:R(120,420),s:R(2,5)})),sparks=Array.from({length:lo?8:16},()=>({a:R(0,TAU),v:R(.3,1),s:R(4,9),r:R(0,TAU)}));
 function drawHand(x,y,sc,al){if(al<=.01||sc<=.01)return;g.save();g.globalAlpha=al;g.translate(x,y);g.rotate(ang+Math.PI/2);g.scale(sc,sc);
  if(ok)g.drawImage(handImg,-hw/2,-hh/2,hw,hh);
  else{g.fillStyle="#f4eaea";g.strokeStyle="#3a1018";g.lineWidth=2;g.beginPath();g.ellipse(0,hh*.2,hw*.28,hh*.22,0,0,TAU);g.fill();g.stroke();
   for(let i=-1.5;i<=1.5;i++){g.beginPath();g.moveTo(i*hw*.13-hw*.04,0);g.lineTo(i*hw*.17,-hh*.5);g.lineTo(i*hw*.13+hw*.04,0);g.closePath();g.fillStyle="#cfd3dc";g.fill();g.stroke()}}
  g.restore()}
 const t0=performance.now();
 const done=new Promise(res=>{function frame(now){const t=(now-t0)/1000;
  if(t>TL.END||!root.isConnected){res();return}
  g.clearRect(0,0,W,H);g.globalCompositeOperation="source-over";g.globalAlpha=1;
  const dimA=sm(t/.25)*(1-sm((t-1.2)/.4))*.3;if(dimA>.01){g.globalAlpha=dimA;g.fillStyle="#08040a";g.fillRect(0,0,W,H)}
  const k=t-TL.F1;
  if(t<TL.F0){const s=sm(t/TL.F0);drawHand(hs.x-ux*10*(1-s),hs.y-uy*10*(1-s),.2+.8*s,s);
   g.globalCompositeOperation="lighter";dot(S.W,hs.x,hs.y,hw*.7*s,.25*s);g.globalCompositeOperation="source-over"}
  else if(t<TL.F1){const q=(t-TL.F0)/(TL.F1-TL.F0),e=Math.pow(q,1.7),x=lerp(hs.x,Tg.x,e),y=lerp(hs.y,Tg.y,e);
   for(let i=0;i<6;i++){const off=(i-2.5)*hw*.1,L=hw*(.6+.8*q);line(g,x+pnx*off,y+pny*off,x+pnx*off-ux*L,y+pny*off-uy*L,2.5*SC,"#fff",.45*(1-i/8))}
   drawHand(x,y,1,1)}
  else{const back=sm((k-.18)/.32),x=lerp(Tg.x,hs.x,back),y=lerp(Tg.y,hs.y,back);drawHand(x,y,1-.2*back,1-sm((k-.45)/.2))}
  if(k>=0){const f=Math.max(0,1-k/.55);
   g.globalCompositeOperation="lighter";dot(S.W,Tg.x,Tg.y,T0.w*(.6+k*2),Math.max(0,1-k/.25));dot(S.R,Tg.x,Tg.y,T0.w*(.9+k*2.5),f*.6);g.globalCompositeOperation="source-over";
   const sa=ang+1.15,L=T0.w*1.5*ease(k/.08),cx=Math.cos(sa),cy=Math.sin(sa);
   [-1.5,-.5,.5,1.5].forEach((j,i)=>{const ox=Tg.x+pnx*j*T0.w*.17,oy=Tg.y+pny*j*T0.w*.17,dl=k-i*.025;if(dl<0)return;const ff=Math.max(0,1-dl/.5),LL=L*ease(dl/.08+.0001);
    line(g,ox-cx*LL/2,oy-cy*LL/2,ox+cx*LL/2,oy+cy*LL/2,9*SC*ff+1,"#d01818",ff);line(g,ox-cx*LL/2,oy-cy*LL/2,ox+cx*LL/2,oy+cy*LL/2,3.5*SC*ff+.5,"#ffffff",ff)});
   for(const d of drops){const x=Tg.x+Math.cos(d.a)*d.v*k,y=Tg.y+Math.sin(d.a)*d.v*k+380*k*k;g.globalAlpha=Math.max(0,1-k/.8);g.fillStyle="#b00c0c";g.beginPath();g.arc(x,y,d.s*SC,0,TAU);g.fill()}
   for(const s of sparks){const e=ease(k/.5),dd=s.v*T0.w*1.2*e;star(g,dot,S,Tg.x+Math.cos(s.a)*dd,Tg.y+Math.sin(s.a)*dd,s.s*SC*(1-e*.5),f*.9,s.r+k*5)}}
  g.globalAlpha=1;g.globalCompositeOperation="source-over";requestAnimationFrame(frame)}requestAnimationFrame(frame)});
 try{noise(.05,.3,.15);tone(700,.1,.3,"sawtooth",.05,300);noise(TL.F0,.4,.22);tone(1200,TL.F0,.4,"triangle",.05,500);
  [0,.04,.08,.12].forEach((d,i)=>{tone(3200+i*300,TL.F1+d,.12,"triangle",.1,1600);noise(TL.F1+d,.06,.3)});tone(110,TL.F1,.25,"square",.2,50);noise(TL.F1+.1,.25,.2)}catch(e){}
 setTimeout(()=>{try{flashEl(el);if(!lo&&typeof nShake=="function")nShake(el);
  el.animate([{transform:"none"},{transform:"translate("+(ux*12).toFixed(1)+"px,"+(uy*12).toFixed(1)+"px)",offset:.2},{transform:"none"}],{duration:450})}catch(e){}},TL.F1*1000);
 try{await done}catch(e){console.error("[baggy-fx] couteaux",e)}
 finally{try{mvA.cancel()}catch(e){}root.remove();a.style.zIndex=prevZ}};

/* ---------- Bara Bara Festival : la carte se découpe et les morceaux fusent dans tous les sens sur les ennemis ---------- */
NV[VFX1]=async function(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts.length)return;
 const tgs=ts.map(e=>{const q=ctr(e);return{el:e,x:q.x,y:q.y,w:q.w,h:q.h}});
 const{root,g,W,H,SC,dot,S}=layer("bg-bara"),lo=lowMotion();
 const cx=tgs.reduce((s,q)=>s+q.x,0)/tgs.length,cy=tgs.reduce((s,q)=>s+q.y,0)/tgs.length,dx0=cx-A.x,dy0=cy-A.y,dist=Math.hypot(dx0,dy0)||1,ux=dx0/dist,uy=dy0/dist;
 const md=Math.max(0,dist-(Math.max(...tgs.map(q=>q.w))*1.05+A.w*.5)),D={x:ux*md,y:uy*md};
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 const mv1=a.animate([{transform:"none"},{transform:"translate("+D.x.toFixed(1)+"px,"+D.y.toFixed(1)+"px)"}],{duration:500,easing:"ease-in-out",fill:"forwards"});
 try{noise(0,.3,.18);tone(260,0,.45,"sawtooth",.05,700)}catch(e){}
 await wait(520);
 let pcs=[];
 try{
  if(!root.isConnected)return;
  const made=makePieces(a,lo?4:5,lo?5:6),base=made.rect;pcs=made.pieces;a.style.visibility="hidden";
  const ST=.25,events=[];
  pcs.forEach((p,i)=>{const d0=R(0,.3),h0={x:base.x+p.ox,y:base.y+p.oy},pt=q=>({x:q.x+R(-.42,.42)*q.w,y:q.y+R(-.42,.42)*q.h});
   const w=[{t:0,x:h0.x,y:h0.y},{t:ST,x:h0.x+p.ox*.5+R(-24,24),y:h0.y+p.oy*.5+R(-24,24)}];let tt=ST+.1+d0;
   for(let L=0;L<3;L++){const q=L==0?tgs[i%tgs.length]:tgs[Math.floor(Math.random()*tgs.length)],pp=pt(q);tt+=R(.26,.38);w.push({t:tt,x:pp.x,y:pp.y});events.push({t:tt,x:pp.x,y:pp.y,a:R(0,Math.PI)})}
   const last=w[w.length-1];w.push({t:tt+.1+R(0,.15),x:last.x+R(-40,40),y:last.y+R(-40,40)});w.push({t:w[w.length-1].t+.5,x:h0.x,y:h0.y});
   p.w=w;p.spin=R(-900,900)});
  const pos=(p,t)=>{const w=p.w;if(t>=w[w.length-1].t)return w[w.length-1];for(let i=0;i<w.length-1;i++)if(t<w[i+1].t){const q=sm((t-w[i].t)/(w[i+1].t-w[i].t));return{x:lerp(w[i].x,w[i+1].x,q),y:lerp(w[i].y,w[i+1].y,q)}}return w[0]};
  const rot=(p,t)=>{const tR=p.w[p.w.length-2].t,tE=p.w[p.w.length-1].t,rin=p.spin*Math.max(0,Math.min(t,tR)-ST);if(t<=tR)return rin;return lerp(rin,Math.round(rin/360)*360,sm((t-tR)/(tE-tR)))};
  const TEND=Math.max(...pcs.map(p=>p.w[p.w.length-1].t))+.15,t0=performance.now();
  try{noise(0,.3,.35);tone(2000,0,.2,"sawtooth",.1,300);events.filter((_,i)=>i%5==0).forEach(e=>{noise(e.t,.07,.25);tone(2600,e.t,.08,"triangle",.07,1400)});noise(TEND-.5,.4,.2)}catch(e){}
  [.5,.8,1.1,1.45].forEach(ms=>setTimeout(()=>{try{tgs.forEach(q=>{flashEl(q.el);if(!lo&&typeof nShake=="function")nShake(q.el)})}catch(e){}},ms*1000));
  await new Promise(res=>{function frame(now){const t=(now-t0)/1000;
   if(t>TEND||!root.isConnected){res();return}
   g.clearRect(0,0,W,H);g.globalCompositeOperation="source-over";g.globalAlpha=1;
   const dimA=sm(t/.2)*(1-sm((t-(TEND-.6))/.5))*.35;if(dimA>.01){g.globalAlpha=dimA;g.fillStyle="#08040a";g.fillRect(0,0,W,H)}
   g.globalCompositeOperation="lighter";
   for(const p of pcs){const ps=pos(p,t),pb=pos(p,Math.max(0,t-.045));putPiece(p,base,ps.x,ps.y,rot(p,t));
    if(Math.hypot(ps.x-pb.x,ps.y-pb.y)>8)line(g,pb.x,pb.y,ps.x,ps.y,2*SC,"#e9ecf4",.5)}
   if(t<.14){dot(S.W,base.x,base.y,A.w*(1+t*8),1-t/.14)}
   for(const e of events){const k=t-e.t;if(k<0||k>.3)continue;const f=1-k/.3,L=T0w()*1.1*ease(k/.1+.001),cx2=Math.cos(e.a),cy2=Math.sin(e.a);
    dot(S.W,e.x,e.y,28*SC*(1+k*3),f*.8);line(g,e.x-cx2*L/2,e.y-cy2*L/2,e.x+cx2*L/2,e.y+cy2*L/2,5*SC*f+1,"#d01818",f);line(g,e.x-cx2*L/2,e.y-cy2*L/2,e.x+cx2*L/2,e.y+cy2*L/2,2*SC*f+.5,"#fff",f)}
   g.globalAlpha=1;g.globalCompositeOperation="source-over";requestAnimationFrame(frame)}requestAnimationFrame(frame);
   function T0w(){return tgs[0].w*.6}});
 }catch(e){console.error("[baggy-fx] bara",e)}
 finally{pcs.forEach(p=>p.c.remove());a.style.visibility="";
  try{flashEl(a,"#ffffff");const back=a.animate([{transform:"translate("+D.x.toFixed(1)+"px,"+D.y.toFixed(1)+"px)"},{transform:"none"}],{duration:380,easing:"ease-in-out",fill:"forwards"});
   await wait(400);try{mv1.cancel();back.cancel()}catch(e){}}catch(e){try{mv1.cancel()}catch(x){}}
  root.remove();a.style.zIndex=prevZ}};

/* ---------- Baggy ball : une boule rouge roule lentement vers l'équipe adverse puis explose en fumée de tête de mort ---------- */
NV[VFX2]=async function(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const tgs=ts.slice(0,BALL_TARGETS).map(e=>{const q=ctr(e);return{el:e,x:q.x,y:q.y,w:q.w,h:q.h}});
 const{root,g,W,H,SC,dot,S}=layer("bg-ball"),lo=lowMotion();
 const Mx=tgs.reduce((s,q)=>s+q.x,0)/tgs.length,My=tgs.reduce((s,q)=>s+q.y,0)/tgs.length,M={x:Mx,y:My};
 const dx0=M.x-A.x,dy0=M.y-A.y,dist=Math.hypot(dx0,dy0)||1,ux=dx0/dist,uy=dy0/dist,sgn=Math.sign(dx0)||1;
 const TL={L:.45,TH:2.3,END:5.1},foot={x:A.x+ux*A.w*.3,y:A.y+A.h*.42},Rb=Math.max(26,Math.min(48*SC,A.w*.4));
 const span=Math.max(...tgs.map(q=>Math.hypot(q.x-Mx,q.y-My)))+Math.max(...tgs.map(q=>q.w))*.5,Rs=Math.max(120*SC,span*.9+90*SC);
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 const mvA=a.animate([{transform:"none",offset:0},{transform:"translate("+(-ux*12)+"px,"+(-uy*12)+"px) rotate("+(-sgn*5)+"deg)",offset:.25},{transform:"translate("+(ux*14)+"px,"+(uy*14)+"px) rotate("+(sgn*8)+"deg)",offset:.4},{transform:"none",offset:.9}],{duration:1100,easing:"ease-in-out"});
 /* fumée en forme de tête de mort : crâne, orbites, nez, mâchoire et dents faits de bouffées */
 const puffs=[],add=(x,y,s,dk)=>puffs.push({x,y,s,dk,ph:R(0,TAU)});
 for(let i=0;i<(lo?50:90);i++){const an=R(0,TAU),rd=Math.sqrt(Math.random());add(Math.cos(an)*rd*.95,-.2+Math.sin(an)*rd*.8,R(.16,.3),0)}
 for(let i=0;i<(lo?18:34);i++)add(R(-.5,.5),R(.45,.95),R(.12,.22),0);
 for(let i=0;i<(lo?10:18);i++){add(-.36+R(-.12,.12),-.18+R(-.12,.12),R(.1,.18),1);add(.36+R(-.12,.12),-.18+R(-.12,.12),R(.1,.18),1)}
 for(let i=0;i<7;i++)add(R(-.06,.06),.14+R(-.06,.1),R(.07,.12),1);
 for(const kx of[-.3,-.1,.1,.3])for(let j=0;j<3;j++)add(kx,.62+j*.1,R(.04,.06),1);
 const debris=Array.from({length:lo?20:44},()=>({a:R(0,TAU),v:R(80,420),s:R(2,6)})),sparks=Array.from({length:lo?14:30},()=>({a:R(0,TAU),v:R(.3,1),s:R(5,11),r:R(0,TAU)}));
 /* la boule : sphère rouge, os blanc et petite tête de mort */
 function ball(x,y,r,rot,al,glow){if(al<=.01)return;
  g.save();g.translate(x,y);g.globalAlpha=al;
  const gr=g.createRadialGradient(-r*.35,-r*.4,r*.1,0,0,r);gr.addColorStop(0,"#ff6a5a");gr.addColorStop(.35,"#d01818");gr.addColorStop(1,"#4a0606");
  g.fillStyle=gr;g.beginPath();g.arc(0,0,r,0,TAU);g.fill();
  g.save();g.beginPath();g.arc(0,0,r,0,TAU);g.clip();g.rotate(rot);g.fillStyle="#fff";g.strokeStyle="#2a0606";g.lineWidth=r*.035;
  for(const sx of[-1,1])for(const sy of[-1,1]){g.beginPath();g.arc(sx*r*.6,sy*r*.11,r*.09,0,TAU);g.fill();g.stroke()}
  g.fillRect(-r*.6,-r*.1,r*1.2,r*.2);g.strokeRect(-r*.6,-r*.1,r*1.2,r*.2);
  g.beginPath();g.arc(0,-r*.02,r*.26,0,TAU);g.fill();g.stroke();g.fillStyle="#1a0505";
  g.beginPath();g.arc(-r*.1,-r*.05,r*.07,0,TAU);g.arc(r*.1,-r*.05,r*.07,0,TAU);g.fill();g.fillStyle="#d01818";g.beginPath();g.arc(0,r*.06,r*.05,0,TAU);g.fill();
  g.restore();g.globalAlpha=al*.9;g.lineWidth=r*.06;g.strokeStyle="#240404";g.beginPath();g.arc(0,0,r,0,TAU);g.stroke();
  g.globalAlpha=al*.45;g.fillStyle="#fff";g.beginPath();g.ellipse(-r*.35,-r*.4,r*.2,r*.12,-.6,0,TAU);g.fill();g.restore();
  if(glow>0){g.globalCompositeOperation="lighter";dot(S.R,x,y,r*(2+glow),glow*.8);g.globalCompositeOperation="source-over"}}
 const t0=performance.now();
 const done=new Promise(res=>{function frame(now){const t=(now-t0)/1000;
  if(t>TL.END||!root.isConnected){res();return}
  g.clearRect(0,0,W,H);g.globalCompositeOperation="source-over";g.globalAlpha=1;
  const dimA=sm(t/.3)*(1-sm((t-(TL.TH+1))/.8))*.4;if(dimA>.01){g.globalAlpha=dimA;g.fillStyle="#0a0406";g.fillRect(0,0,W,H)}
  const k=t-TL.TH;
  /* fumée de tête de mort (derrière le feu) */
  if(k>=0){const q=sm(k/.8),al=sm(k/.25)*(1-sm((k-1.8)/1.6)),RR=Rs*(.35+.65*q),cx=M.x,cy=M.y-RR*.15-k*14;
   if(al>.01){const draw=dk=>{for(const p of puffs){if(p.dk!=dk)continue;const jx=Math.sin(t*1.4+p.ph)*.02*RR,jy=Math.cos(t*1.2+p.ph)*.02*RR;
    dot(dk?S.SD:(p.s>.22?S.SL:S.SM),cx+p.x*RR+jx,cy+p.y*RR+jy,p.s*RR*(dk?1.25:1.35),al*(dk?.95:.8))}};draw(0);draw(1)}}
  /* la boule qui roule */
  if(t>=TL.L&&t<TL.TH){const q=(t-TL.L)/(TL.TH-TL.L),sc=.55+.45*Math.min(1,q*4),bx=lerp(foot.x,M.x,q),by=lerp(foot.y,M.y,q)-Math.sin(q*Math.PI)*28*SC-Math.abs(Math.sin(q*Math.PI*7))*10*SC*(1-q);
   const blink=t>TL.TH-.7?(.5+.5*Math.sin(t*(30+(t-(TL.TH-.7))*60))):0;
   g.globalAlpha=.25*(1-q*.5);g.fillStyle="#cfc4b8";for(let i=0;i<3;i++){g.beginPath();g.arc(lerp(foot.x,bx,.1+i*.25)-ux*10,lerp(foot.y,by,.1+i*.25)+Rb*.7,(5+i*3)*SC,0,TAU);g.fill()}
   ball(bx,by,Rb*sc,t*4*sgn,1,blink)}
  g.globalCompositeOperation="lighter";
  if(k>=0){const f=Math.max(0,1-k/1.1),fl=Math.max(0,1-k/.35);
   if(fl>0){g.globalAlpha=fl*.95;g.fillStyle="#fff4e0";g.fillRect(0,0,W,H)}
   const rad=Math.max(10,Math.max(W,H)*.34*ease(k/.4)),rg=g.createRadialGradient(M.x,M.y,0,M.x,M.y,rad);
   rg.addColorStop(0,"rgba(255,255,230,"+f+")");rg.addColorStop(.3,"rgba(255,200,70,"+f*.9+")");rg.addColorStop(.62,"rgba(255,80,20,"+f*.6+")");rg.addColorStop(1,"rgba(120,10,0,0)");
   g.globalAlpha=1;g.fillStyle=rg;g.beginPath();g.arc(M.x,M.y,rad,0,TAU);g.fill();
   for(let i=0;i<3;i++){const q=(k-i*.1)/.8;if(q<=0||q>=1)continue;g.globalAlpha=(1-q)*.9;g.lineWidth=(24-i*6)*(1-q)*SC+2;g.strokeStyle=i%2?"#ff6a1a":"#ffe9b0";g.beginPath();g.arc(M.x,M.y,Math.hypot(W,H)*.55*ease(q),0,TAU);g.stroke()}
   for(const s of sparks){const e=ease(k/1),dd=s.v*Math.max(W,H)*.4*e;star(g,dot,S,M.x+Math.cos(s.a)*dd,M.y+Math.sin(s.a)*dd,s.s*SC*(1-e*.4),(1-k)*.9,s.r+k*4)}
   g.globalCompositeOperation="source-over";
   for(const d of debris){const x=M.x+Math.cos(d.a)*d.v*k,y=M.y+Math.sin(d.a)*d.v*k+320*k*k;g.globalAlpha=Math.max(0,1-k/1.2);g.fillStyle=d.s>4?"#d01818":"#2a1a14";g.beginPath();g.arc(x,y,d.s*SC,0,TAU);g.fill()}}
  g.globalAlpha=1;g.globalCompositeOperation="source-over";requestAnimationFrame(frame)}requestAnimationFrame(frame)});
 try{noise(.1,.3,.12);noise(.35,.2,.35);tone(130,.35,.25,"square",.2,55);tone(70,TL.L,TL.TH-TL.L,"sawtooth",.04,45);
  [1.55,1.75,1.9,2.0,2.07,2.13,2.18,2.22].forEach(tt=>tone(1300,tt,.06,"square",.08,1300));
  noise(TL.TH,1.4,.85);tone(60,TL.TH,1.3,"sine",.4,20);tone(1500,TL.TH,.3,"sawtooth",.2,80);tone(110,TL.TH,.5,"square",.25,35);noise(TL.TH+.3,1,.2)}catch(e){}
 setTimeout(()=>{try{tgs.forEach(q=>{flashEl(q.el,"#ff8a2a");if(!lo&&typeof nShake=="function")nShake(q.el);
  q.el.animate([{transform:"none"},{transform:"translate("+(ux*16).toFixed(1)+"px,"+(uy*16).toFixed(1)+"px)",offset:.2},{transform:"none"}],{duration:600})});if(!lo&&typeof nShake=="function")nShake(a)}catch(e){}},TL.TH*1000);
 try{await done}catch(e){console.error("[baggy-fx] baggy ball",e)}
 finally{try{mvA.cancel()}catch(e){}root.remove();a.style.zIndex=prevZ}};

})();
