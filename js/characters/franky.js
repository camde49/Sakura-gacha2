/* Franky (PTS) : Coup de Boo, Marteau ultime, Coup de Vent + passif « Équipage du Chapeau de Paille ». */
(function(){
"use strict";
if(typeof NV=="undefined"||!window.SOLO)return;
const NAME="Franky (PTS)",PID="pfra",BONUS=.05;
/* membres de l'équipage reconnus dans l'équipe (Franky compte aussi) */
const CREW=/^(Monkey D\. Luffy|Luffy|Roronoa Zoro|Zoro|Nami|Usopp|Sogeking|Sanji|Tony Tony Chopper|Chopper|Nico Robin|Robin|Franky|Brook|Jinbe|Jinbei)\b/;
const P=p=>Math.round(p*.6),{STK,live}=window.SOLO,lg=s=>{if(B)B.log.push(s)};

PS[PID]=["Équipage du Chapeau de Paille","Au début du combat : toutes ses stats +5 % pour chaque pirate du Chapeau de Paille dans l’équipe (Franky compris)."];

const _mk=mkU0;
mkU0=function(){const u=_mk.apply(this,arguments);
 if(u&&u.n==NAME&&u.mv){u.ps=[PID];
  /* Statistiques fixes N : bruiser physique robuste, lent et peu spécialisé en ATQ SPÉ. */
  Object.assign(u,{mh:76,atk:62,spa:20,def:54,sdf:44,spd:38});u.hp=u.mh;
  u.o={...(u.o||{}),atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd};
  u.mv[0]={k:0,t:"p",nm:"Coup de Boo",pw:P(120),vfx:"frBoo",pre:1,ds:"Inflige 120 % de l’attaque"};
  u.mv[1]={k:1,t:"p",nm:"Marteau ultime",pw:P(200),cd:u.mv[1].cd,vfx:"frHammer",pre:1,ds:"Inflige 200 % de l’attaque"};
  u.mv[2]={k:2,t:"p",nm:"Coup de Vent",pw:P(220),aoe:2,vfx:"frWind",pre:1,ds:"Inflige 220 % de l’attaque à 2 ennemis"}}
 return u};

/* passif : appliqué au début du combat */
const _kz=kzInit;
kzInit=function(b){_kz.apply(this,arguments);
 for(const A of[b.P,b.E])for(const u of A){
  if(!u.ps||!u.ps.includes(PID))continue;
  const n=live(A).filter(z=>!z.isCl&&CREW.test(z.n)).length,m=1+BONUS*n;
  if(!n)continue;
  u.fst=u.fst||{};STK.forEach(k=>u.fst[k]=(u.fst[k]||1)*m);
  lg(`🏴‍☠️ ${u.n} : ${n} pirate${n>1?"s":""} du Chapeau de Paille, toutes ses stats +${5*n} %`)}};

/* ---------- Animations (c'est la carte de Franky qui bouge) ---------- */
const move=(x,y,more="")=>({transform:`translate(${x}px,${y}px) ${more}`});
const sprite=(x,y,s,txt)=>{const e=nEl("emo",x-s/2,y-s/2,s,s);e.style.fontSize=s*.8+"px";e.textContent=txt;return e};
const puff=(x,y,dx,dy,s,delay)=>{const e=sprite(x,y,s,"💨");
 nA(e,[{transform:"translate(0,0) scale(.4)",opacity:1},{transform:`translate(${dx}px,${dy}px) scale(1.8)`,opacity:0}],{duration:450,delay,easing:"ease-out"}).then(()=>e.remove())};
const reset=a=>a.getAnimations().forEach(x=>x.cancel());
/* point juste devant la cible, du côté de l'attaquant */
const front=(A,T,k)=>{const dx=T.x-A.x,dy=T.y-A.y,d=Math.hypot(dx,dy)||1,r=Math.max(0,d-T.h*k);return{x:dx/d*r,y:dy/d*r}};

/* Coup de Boo : souffle vers le sol, envol, puis coup de poing */
NV.frBoo=async(u,v)=>{const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),F=front(A,T,.55);
 for(let i=0;i<5;i++)puff(A.x+(i-2)*14,A.y+A.h*.45,(i-2)*16,70,40,i*40);
 noise(0,.5,.4);
 await nA(a,[move(0,0),move(0,14,"scale(1.08,.88)"),move(0,-130,"scale(1.05)")],{duration:520,easing:"ease-out"});
 sfxSwing();
 await nA(a,[move(0,-130),move(F.x,F.y,"rotate(8deg) scale(1.1)")],{duration:300,easing:"ease-in"});
 const f=sprite(T.x,T.y,70,"👊");nA(f,[{transform:"scale(.3)"},{transform:"scale(1.3)"}],{duration:180});
 nRing(T,"#ffffff",2.4);nBurst(T,16,90);nShake(ts[0]);sfxThwack();
 await sl(320);f.remove();
 await nA(a,[move(F.x,F.y),move(0,0)],{duration:320,easing:"ease-out"});reset(a)};

/* Marteau ultime : approche, regard, charge, énorme coup de poing */
NV.frHammer=async(u,v)=>{const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),F=front(A,T,.85);
 await nA(a,[move(0,0),move(F.x,F.y)],{duration:600,easing:"ease-in-out"});
 const eye=sprite(A.x+F.x,A.y+F.y-A.h*.6,40,"👀");await sl(550);eye.remove();
 const back=A.x>T.x?1:-1,up=u.side=="p"?30:-30,bx=F.x+back*20,by=F.y+up;
 const f=sprite(A.x+bx+back*A.w*.5,A.y+by,56,"👊");
 nA(f,[{transform:"scale(.6)"},{transform:"scale(1.9)",filter:"drop-shadow(0 0 18px #ffb020)"}],{duration:800});
 tone(90,0,.8,"sawtooth",.08,320);
 const shake=[move(F.x,F.y)];for(let i=1;i<=8;i++)shake.push(move(bx+(i%2?4:-4),by,"scale(1.12)"));
 await nA(a,shake,{duration:850});
 sfxSwing();
 const hx=A.x+bx+back*A.w*.5,hy=A.y+by;
 await Promise.all([
  nA(f,[move(0,0,"scale(1.9)"),move(T.x-hx,T.y-hy,"scale(2.8)")],{duration:170,easing:"ease-in"}),
  nA(a,[move(bx,by,"scale(1.12)"),move(F.x-back*10,F.y-up*.6,"scale(1.15)")],{duration:170,easing:"ease-in"})]);
 nRing(T,"#ffb020",4);nBurst(T,28,130);nPop(T,"💥",60,600,-20);noise(0,.6,.55);nShake(ts[0]);
 await sl(400);f.remove();
 await nA(a,[move(F.x,F.y),move(0,0)],{duration:350,easing:"ease-out"});reset(a)};

/* Coup de Vent : se rapproche des 2 cibles, charge ses poings, lâche une grande bourrasque */
NV.frWind=async(u,v)=>{const{a,A,ts}=nT(u,v);if(!a||!ts.length)return;
 const C=ts.map(ctr),M={x:C.reduce((s,c)=>s+c.x,0)/C.length,y:C.reduce((s,c)=>s+c.y,0)/C.length};
 const x=(M.x-A.x)*.8,y=(M.y-A.y)*.55,X=A.x+x,Y=A.y+y;
 await nA(a,[move(0,0),move(x,y)],{duration:550,easing:"ease-in-out"});
 const fists=[-1,1].map(s=>sprite(X+s*A.w*.55,Y,48,"👊"));
 fists.forEach(f=>nA(f,[{transform:"scale(.6)"},{transform:"scale(1.5)",filter:"drop-shadow(0 0 14px #9fe8ff)"}],{duration:900}));
 for(let i=0;i<12;i++){const g=i*Math.PI/3,w=sprite(X+Math.cos(g)*90,Y+Math.sin(g)*90,34,"🌀");
  nA(w,[{transform:"translate(0,0) rotate(0) scale(1.2)",opacity:0},{opacity:1,offset:.4},{transform:`translate(${-Math.cos(g)*90}px,${-Math.sin(g)*90}px) rotate(540deg) scale(.3)`,opacity:.3}],{duration:420,delay:i*50}).then(()=>w.remove())}
 tone(120,0,1,"sawtooth",.07,500);
 await sl(1050);
 fists.forEach(f=>f.remove());noise(0,.9,.65);sfxSwing();
 C.forEach(T=>{for(let i=0;i<7;i++)puff(X,Y,T.x-X+(i%3-1)*35,T.y-Y+(i%2?25:-25),56,i*45)});
 await sl(280);
 await Promise.all(ts.map((t,i)=>{const T=C[i],dx=T.x-X,dy=T.y-Y,d=Math.hypot(dx,dy)||1;
  nRing(T,"#dff6ff",3.6);nBurst(T,18,110);
  return t.animate([move(0,0),move(dx/d*50,dy/d*50,"rotate(14deg) scale(.9)"),move(dx/d*30,dy/d*30,"rotate(-8deg)"),move(0,0)],{duration:650,easing:"ease-out"}).finished.catch(()=>{})}));
 await nA(a,[move(x,y),move(0,0)],{duration:350,easing:"ease-out"});reset(a)};
})();
