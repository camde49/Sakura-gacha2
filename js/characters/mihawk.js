/* DRACULE MIHAWK — SSR, booster Permanent : kit, passifs et animations (vert, sans emoji).
   Chargé après les autres kits et avant js/core/buffs.js (voir js/loader-manifest.js). Réglages : CFG. */
(function(){
"use strict";
if(typeof NV=="undefined"||typeof mkU0!="function"||typeof hit!="function"||typeof doAct!="function")return;
const NAME="Dracule Mihawk";
const CFG={base:120,slashPct:9,slashHits:22,slashTargets:2,ult:300,upTargets:3,crit:.5,stacks:25,swordStats:1.5,lockDmg:1.25};
const P=p=>Math.round(p*.6*100)/100;
const M0={k:0,t:"p",nm:"Nightfall Rush",pw:P(CFG.base),so:1,pre:1,vfx:"mhRush",tr:1,ds:"Inflige 120 % de l’attaque à 1 ennemi<br>Il fonce, projette l’ennemi en l’air d’une entaille puis l’envoie voler d’une seconde."};
const M1={k:1,t:"p",nm:"Thousand Slices",pw:P(CFG.slashPct),hits:CFG.slashHits,aoe:CFG.slashTargets,so:1,pre:1,vfx:"mhSlices",tr:1,ds:"Inflige 22 × 9 % de l’attaque à 2 ennemis<br>Une entaille, puis un déluge de lames."};
const M2={k:2,t:"p",nm:"World’s Strongest Slash",pw:P(CFG.ult),so:1,pre:1,vfx:"mhWorld",tr:1,ds:"Inflige 300 % de l’attaque à 1 ennemi<br>À 25 cumuls de Hawk Eyes : 3 ennemis, coup critique garanti."};
const MU={...M2,aoe:CFG.upTargets,mhUp:1};

PS.pmh1=["Hawk Eyes","50 % de chances de coup critique. Chaque coup critique donne 1 cumul. À "+CFG.stacks+" cumuls, l’ultime touche "+CFG.upTargets+" ennemis avec critique garanti."];
PS.pmh2=["Meilleur épéiste du monde","Tant qu’un ennemi Épéiste est en vie : +50 % d’attaque, défense, défense spéciale et vitesse."];
PS.pmh3=["Lame noire","Ignore l’esquive des utilisateurs de Logia."];
PS.pmh4=["Regard du faucon","À chaque tour il choisit une cible (Épéiste en priorité) : ses attaques la visent et lui infligent +25 % de dégâts."];

const isM=u=>!!(u&&u.mhK&&!u.isCl);
const inB=()=>typeof B!="undefined"&&!!B&&Array.isArray(B.P)&&Array.isArray(B.E);
const foes=u=>(u.side=="p"?B.E:B.P).filter(z=>z.hp>0);
const tagged=(u,t)=>{const c=POOL.find(x=>x.n===u.n);return !!(c&&c.tags&&c.tags.includes(t))};
const swordBoost=u=>isM(u)&&inB()&&foes(u).some(z=>tagged(z,"Épéiste"))?CFG.swordStats:1;

function lock(u){
 const F=foes(u);if(!F.length)return null;
 if(u.mhR!==B.round||!F.includes(u.mhT)){
  const S_=F.filter(z=>tagged(z,"Épéiste")),L=S_.length?S_:F;
  u.mhT=L[Math.random()*L.length|0];u.mhR=B.round;
  if(B.log)B.log.push(`${u.n} fixe ${u.mhT.n} de son regard.`)}
 return u.mhT}
function ultForm(u){if(u.mv[2])u.mv[2]={...((u.mhS||0)>=CFG.stacks?MU:M2)}}

const _mk=mkU0;
mkU0=function(c){const u=_mk.apply(this,arguments);
 if(u&&u.n===NAME&&!u.mhK){u.mhK=1;u.mhS=0;const cd=u.mv[1].cd;u.mv=[{...M0},{...M1,cd},{...M2}];u.ps=["pmh1","pmh2","pmh3","pmh4"]}
 return u};
const _ea=eatk;eatk=function(u){return _ea.apply(this,arguments)*swordBoost(u)};
const _ed=edef;edef=function(u){return _ed.apply(this,arguments)*swordBoost(u)};
const _es=esdf;esdf=function(u){return _es.apply(this,arguments)*swordBoost(u)};
const _sp=spd;spd=function(u){return _sp.apply(this,arguments)*swordBoost(u)};

let pierce=null;
const _dg=dgc;dgc=function(d){return d===pierce?0:_dg.apply(this,arguments)};
const _hit=hit;
hit=function(a,d,mv){
 if(!isM(a))return _hit.apply(this,arguments);
 const mm={...mv,crit:mv.mhUp?1:Math.max(mv.crit||0,CFG.crit)};
 if(d===a.mhT)mm.pw*=CFG.lockDmg;
 const prev=pierce;if(tagged(d,"Logia"))pierce=d;
 let n;try{n=_hit.call(this,a,d,mm)}finally{pierce=prev}
 if(hit.crit){a.mhS=(a.mhS||0)+1;if(a.mhS===CFG.stacks){ultForm(a);if(inB()&&B.log)B.log.push(`${a.n} : Hawk Eyes au maximum, son ultime est amélioré !`)}}
 return n};

const _av=av;av=function(u){if(isM(u)){ultForm(u);if(inB()&&B.cur===u)lock(u)}return _av.apply(this,arguments)};
const _da=doAct;
doAct=function(u,k,t){
 if(isM(u)&&inB()){ultForm(u);const mv=u.mv[k];if(mv&&!mv.sup&&!tauntOf(u))t=lock(u)||t}
 return _da.call(this,u,k,t)};
/* Choix d'une attaque : elle part directement sur la cible verrouillée (une provocation reste prioritaire). */
const _bm=btMove;
btMove=function(k){const b=B,u=b&&b.cur;
 if(u&&isM(u)&&b.res&&!b.over&&av(u).includes(k)&&!u.mv[k].sup&&!tauntOf(u)){const t=lock(u);if(t){sfx("click");b.mv=k;btDo(b.E.indexOf(t));return}}
 return _bm.apply(this,arguments)};

/* ---------- Animations ---------- */
const R=(a,b)=>a+Math.random()*(b-a),cl=x=>Math.max(0,Math.min(1,x)),out=x=>1-Math.pow(1-cl(x),3);
function stage(dur,draw){
 const W=innerWidth,H=innerHeight,cv=document.createElement("canvas");cv.width=W;cv.height=H;
 cv.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9100";document.body.appendChild(cv);
 const g=cv.getContext("2d"),t0=performance.now();
 return new Promise(res=>{const f=now=>{const t=now-t0;if(t>=dur||!cv.isConnected){cv.remove();res();return}
  g.clearRect(0,0,W,H);g.globalCompositeOperation="source-over";try{draw(g,t,W,H)}catch(e){cv.remove();res();return}requestAnimationFrame(f)};requestAnimationFrame(f)})}
/* lame : fuseau lumineux vert à cœur blanc, p = progression 0..1 */
function blade(g,x,y,ang,len,w,p){if(p<=0||p>=1)return;const head=out(p*1.8),a=1-cl((p-.55)/.45);
 g.save();g.translate(x,y);g.rotate(ang);g.globalAlpha=a;g.shadowColor="#19ff7a";g.shadowBlur=24;
 for(const[c,k]of[["#0b8f4a",1.8],["#3dff94",1],["#eafff2",.35]]){g.fillStyle=c;g.beginPath();g.moveTo(-len/2,0);g.quadraticCurveTo(-len/2+len*head/2,-w*k,-len/2+len*head,0);g.quadraticCurveTo(-len/2+len*head/2,w*k*.4,-len/2,0);g.fill()}
 g.restore()}
/* croissant géant projeté dans la direction ang */
function crescent(g,x,y,ang,r){g.save();g.translate(x,y);g.rotate(ang);g.shadowColor="#19ff7a";g.shadowBlur=40;
 for(const[c,k]of[["#04361d",1.14],["#12c964",1],["#eafff2",.82]]){g.fillStyle=c;g.beginPath();g.arc(0,0,r*k,-1.45,1.45);g.quadraticCurveTo(r*.45*k,0,Math.cos(-1.45)*r*k,Math.sin(-1.45)*r*k);g.fill()}
 g.restore()}
function ctx(u,v){const a=uEl(u);
 /* Conserver les cibles de l'action même si elles viennent d'être mises K.O. :
    le moteur calcule les dégâts avant de jouer l'animation, y compris au dernier ennemi. */
 const ts=(u.side=="p"?B.E:B.P).filter(z=>z&&z.va==v).map(z=>uEl(z)).filter(Boolean);
 if(!a||!ts.length)return null;
 return{a,ts,A:ctr(a),Ps:ts.map(ctr),s:Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620))}}
const shake=(e,amp,ms)=>{const k=[{transform:"none",filter:"brightness(2.4)"}];for(let i=1;i<9;i++)k.push({transform:`translate(${(i%2?-1:1)*amp*(1-i/9)}px,0)`,filter:"none"});e.animate(k,{duration:ms})};
const snd=(f,d,v)=>{try{tone(f,0,d,"sawtooth",v,f/4)}catch(e){}try{noise(0,d,v,1800)}catch(e){}};
/* la carte de Mihawk fonce au contact puis revient */
function dash(a,A,P,ms){const dx=(P.x-A.x)*.8,dy=(P.y-A.y)*.8,at=`translate(${dx}px,${dy}px) scale(1.12)`;
 a.animate([{transform:"none"},{transform:at,offset:.18},{transform:at,offset:.78},{transform:"none"}],{duration:ms,easing:"ease-in-out"})}

NV.mhRush=async(u,v)=>{const c=ctx(u,v);if(!c)return;const{a,ts,A,Ps,s}=c,P=Ps[0],e=ts[0];
 dash(a,A,P,1600);snd(420,.3,.06);
 setTimeout(()=>{snd(900,.25,.09);e.animate([{transform:"none"},{transform:`translateY(${-60*s}px) rotate(-12deg)`,offset:.3},{transform:`translateY(${-60*s}px) rotate(-8deg)`,offset:.65},{transform:`translate(${90*s}px,${-130*s}px) rotate(200deg)`,offset:.85},{transform:"none"}],{duration:1300})},320);
 setTimeout(()=>{snd(1200,.4,.1)},1060);
 await stage(1700,(g,t)=>{g.globalCompositeOperation="lighter";
  blade(g,P.x,P.y-20*s,-1.2,300*s,22*s,(t-300)/450);
  blade(g,P.x,P.y-60*s,.45,420*s,30*s,(t-1050)/550)})};

NV.mhSlices=async(u,v)=>{const c=ctx(u,v);if(!c)return;const{a,ts,A,Ps,s}=c;
 const M={x:Ps.reduce((n,p)=>n+p.x,0)/Ps.length,y:Ps.reduce((n,p)=>n+p.y,0)/Ps.length};
 const L=[];Ps.forEach(p=>{for(let i=0;i<CFG.slashHits;i++)L.push({x:p.x+R(-30,30)*s,y:p.y+R(-40,40)*s,a:R(0,Math.PI),t:600+i*55+R(0,30),l:R(110,220)*s})});
 dash(a,A,M,2300);
 setTimeout(()=>{snd(700,.3,.08);ts.forEach(e=>shake(e,12,300))},300);
 setTimeout(()=>{ts.forEach(e=>shake(e,9,1250));for(let i=0;i<8;i++)setTimeout(()=>snd(800+i*90,.1,.05),i*150)},600);
 await stage(2300,(g,t)=>{g.globalCompositeOperation="lighter";
  Ps.forEach(p=>blade(g,p.x,p.y,-.6,340*s,26*s,(t-300)/400));
  L.forEach(l=>blade(g,l.x,l.y,l.a,l.l,9*s,(t-l.t)/260));
  Ps.forEach(p=>blade(g,p.x,p.y,.7,420*s,34*s,(t-1900)/400))})};

NV.mhWorld=async(u,v)=>{const c=ctx(u,v);if(!c)return;const{a,ts,A,Ps,s}=c;
 const M={x:Ps.reduce((n,p)=>n+p.x,0)/Ps.length,y:Ps.reduce((n,p)=>n+p.y,0)/Ps.length},ang=Math.atan2(M.y-A.y,M.x-A.x),D=Math.hypot(M.x-A.x,M.y-A.y),big=(ts.length>1?230:180)*s;
 const sp=Array.from({length:70},()=>({a:R(0,6.3),r:R(60,240)*s,w:R(1.5,4)}));
 a.animate([{transform:"none",filter:"none"},{transform:"scale(1.2) rotate(-10deg)",filter:"drop-shadow(0 0 24px #19ff7a)",offset:.45},{transform:"scale(1.15) rotate(14deg)",offset:.55},{transform:"none",filter:"none"}],{duration:2400});
 snd(90,.9,.09);
 setTimeout(()=>snd(1300,.8,.14),1100);
 setTimeout(()=>{ts.forEach(e=>shake(e,26,800));const w=document.getElementById("w");if(w)shake(w,14,600);snd(60,.9,.14)},1500);
 await stage(2600,(g,t,W,H)=>{
  g.fillStyle=`rgba(0,12,6,${.8*cl(t/300)*(1-cl((t-2100)/500))})`;g.fillRect(0,0,W,H);
  g.globalCompositeOperation="lighter";g.fillStyle="#3dff94";
  if(t<1100)for(const p of sp){const q=1-(t/1100+p.a/6.3)%1;g.beginPath();g.arc(A.x+Math.cos(p.a)*p.r*q,A.y+Math.sin(p.a)*p.r*q,p.w*s,0,6.3);g.fill()}
  blade(g,A.x,A.y,ang-1.25,(300+200*cl(t/1100))*s,26*s,(t-500)/900);
  if(t>1100&&t<1900){const q=(t-1100)/400,x=A.x+Math.cos(ang)*D*q,y=A.y+Math.sin(ang)*D*q;crescent(g,x,y,ang,big*(.5+.5*cl(q)))}
  if(t>1500){Ps.forEach(p=>{blade(g,p.x,p.y,ang+1.57,600*s,44*s,(t-1500)/800);const q=(t-1500)/900;if(q<1)for(const o of sp.slice(0,30)){g.globalAlpha=1-q;g.beginPath();g.arc(p.x+Math.cos(o.a)*o.r*out(q),p.y+Math.sin(o.a)*o.r*out(q),o.w*s,0,6.3);g.fill()}g.globalAlpha=1});
   blade(g,M.x,M.y,ang+1.57,Math.max(W,H)*1.4,14*s,(t-1500)/700)}})};
})();
