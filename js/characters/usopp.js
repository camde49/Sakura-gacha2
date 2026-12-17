/* Usopp (PTS) : Bille, Billes explosives, Marteau de 5 tonnes, mensonges et posture Dial (Impact Dial). */
(function(){
"use strict";
if(typeof NV=="undefined"||!window.SOLO)return;
const NAME="Usopp (PTS)",PID="pusp",LIE=.4,STANCE=.40,DIAL="data:image/webp;base64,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";
const P=p=>Math.round(p*.6),{FO,live,rnd}=window.SOLO,lg=s=>{if(B)B.log.push(s)},who=x=>x.e+" "+x.n;
PS[PID]=["Roi des menteurs","À chacun de ses tours, 40 % de chances qu’un mensonge donne à un adversaire −20 % d’attaque et d’attaque spéciale, ou −20 % de défense ou de défense spéciale (2 tours). Sous 40 % de PV (une fois par combat) : posture Dial, il annule les dégâts physiques jusqu’à son tour suivant, puis son attaque de base devient « Impact Dial »."];

const _mk=mkU0;
mkU0=function(){const u=_mk.apply(this,arguments);
 if(u&&u.n==NAME&&u.mv){u.ps=[PID];
  /* stats adaptées aux passifs (en coefficients : le bonus shiny, les niveaux et les étoiles restent appliqués) :
     plus de PV pour tenir jusqu’à la posture, peu de DEF pour absorber davantage avec le dial,
     plus de DEF SPÉ (la magie n’est pas annulée), plus de vitesse pour mentir tôt, ATQ SPÉ inutile (tout est physique). */
  /* +10 % sur toutes les stats : conserve son profil de tireur et son rôle défensif au Dial. */
  for(const [k,c] of Object.entries({mh:190/160*1.10,atk:1.10,def:22/26*1.10,sdf:30/16*1.10,spd:70/43*1.10,spa:15/14*1.10}))u[k]=Math.round(u[k]*c);
  u.hp=u.mh;
  u.mv[0]={k:0,t:"p",nm:"Bille",pw:P(80),vfx:"usBille",pre:1,ds:"Inflige 80 % de l’attaque"};
  u.mv[1]={k:1,t:"p",nm:"Billes explosives",pw:P(154),brn:.3,cd:u.mv[1].cd,vfx:"usBoom",pre:1,ds:"Inflige 154 % de l’attaque, 30 % de chances de brûler"};
  u.mv[2]={k:2,t:"p",nm:"Marteau de 5 tonnes",pw:P(300),vfx:"usHammer",pre:1,ds:"Inflige 300 % de l’attaque à un ennemi"}}
 return u};

/* posture : les dégâts physiques sont mesurés, puis annulés et stockés */
const _hit=hit;
hit=function(a,d,mv){
 if(d&&d.usOn&&mv&&mv.t=="p"&&a&&a.side!==d.side){
  const hp=d.hp,shd=d.shd||0;d.hp=1e9;d.shd=0;
  _hit.apply(this,arguments);
  const n=Math.max(0,Math.round(1e9-d.hp));d.hp=hp;d.shd=shd;d.dead=0;d.usStock+=n;d.fx="🐚 "+n;
  if(n)lg(`🐚 ${who(d)} absorbe ${n} dégâts avec son dial`);
  return 0}
 const r=_hit.apply(this,arguments);
 if(d&&d.ps&&d.ps.includes(PID)&&!d.usUsed&&d.hp>0&&d.hp<d.mh*STANCE){
  d.usUsed=d.usOn=1;d.usStock=0;d.usRound=B.round;lg(`🐚 ${who(d)} passe en posture Dial !`)}
 return r};

/* début de son tour : fin de posture, puis mensonge */
const _duo=duoCheck;
duoCheck=async function(b){const u=b&&b.cur;
 if(u&&u.hp>0&&u.ps&&u.ps.includes(PID)){
  if(u.usOn&&b.round>u.usRound){u.usOn=0;
   if(u.usStock>0){u.usBase=u.mv[0];u.mv[0]={k:0,t:"p",nm:"Impact Dial",pw:0,impact:1,vfx:"usDial",pre:1,ds:`Renvoie les ${u.usStock} dégâts absorbés à un ennemi`}}}
  const F=live(FO(u));
  if(F.length&&Math.random()<LIE){const x=rnd(F),keys=Math.random()<.5?["atk","spa"]:[rnd(["def","sdf"])];
   x.fbf=(x.fbf||[]).filter(f=>!f.li);keys.forEach(k=>x.fbf.push({k,m:.8,t:2,li:1}));x.fx="🤥 −20 %";
   lg(`🤥 ${who(u)} ment à ${who(x)} : ${keys[0]=="atk"?"attaque et attaque spéciale":keys[0]=="def"?"défense":"défense spéciale"} −20 %`);rb();await sl(600)}}
 return _duo.apply(this,arguments)};

const _act=doAct;
doAct=function(u,k,t){const mv=u&&u.mv&&u.mv[k];
 if(!mv||!mv.impact)return _act.apply(this,arguments);
 t=tauntOf(u)||t;B.la=null;
 const dmg=u.usStock,abs=Math.min(t.shd||0,dmg);t.shd=(t.shd||0)-abs;t.hp-=dmg-abs;t.fx="−"+dmg;ko(t);
 lg(`${who(u)} → Impact Dial sur ${who(t)} (−${dmg})`);
 u.usStock=0;u.mv[0]=u.usBase;u.vs=t.va=mv.vfx;B.la={u,mv};chkOver()};

/* ---------- Animations ---------- */
const SLING=`<svg viewBox="0 0 40 50" width="100%"><path d="M20 48V28M20 28L7 6M20 28L33 6" stroke="#8a5a2b" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M7 8Q20 28 33 8" stroke="#e8c48a" stroke-width="2" fill="none"/></svg>`;
const HAMMER=`<svg viewBox="0 0 100 130" width="100%"><rect x="44" y="55" width="12" height="72" rx="5" fill="#9a6a3a"/><rect x="8" y="8" width="84" height="58" rx="16" fill="#4a5160"/><path d="M24 8v58M76 8v58" stroke="#c9ced8" stroke-width="7"/><text x="50" y="50" font-size="30" font-weight="900" text-anchor="middle" fill="#ff4d4d">5 t</text></svg>`;
const sprite=(x,y,s,html)=>{const e=nEl("emo",x-s/2,y-s/2,s,s);e.innerHTML=html;return e};
const move=(x,y,more="")=>({transform:`translate(${x}px,${y}px) ${more}`});
async function shot(u,v,boom){const{A,ts}=nT(u,v);if(!ts[0])return;const T=ctr(ts[0]),dx=T.x-A.x,dy=T.y-A.y;
 const s=sprite(A.x,A.y,56,SLING);sfxSwing();
 await nA(s,[{transform:"scale(.4)"},{transform:"scale(1.1) rotate(-12deg)",offset:.6},{transform:"scale(1)"}],{duration:380});
 const o=sprite(A.x,A.y,boom?28:18,`<div style="width:100%;height:100%;border-radius:50%;background:${boom?"#e5482f":"#6b6f78"};box-shadow:0 0 8px #000"></div>`);
 await nA(o,[move(0,0),move(dx,dy)],{duration:320,easing:"ease-in"});o.remove();s.remove();
 if(boom){nRing(T,"#ff8a2a",3);nBurst(T,22,110);noise(0,.45,.4)}else{nRing(T,"#ffffff",1.4);sfxThwack()}
 nShake(ts[0]);await sl(220)}
NV.usBille=(u,v)=>shot(u,v,0);
NV.usBoom=(u,v)=>shot(u,v,1);
NV.usHammer=async(u,v)=>{const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),dx=T.x-A.x,dy=T.y-A.y;
 const h=sprite(A.x,A.y,110,HAMMER);sfxSwing();
 const run=(el,fx,fy)=>nA(el,[move(0,0),move(fx*.5,fy*.5,el==h?"rotate(720deg)":""),move(fx*.8,fy*.8-110,el==h?"rotate(1420deg)":"")],{duration:900,easing:"ease-in-out",fill:"forwards"});
 await Promise.all([run(h,dx,dy),run(a,dx,dy)]);
 await Promise.all([nA(h,[move(dx*.8,dy*.8-110,"rotate(-60deg) scale(1.2)"),move(dx,dy-30,`rotate(${dx<0?-180:180}deg) scale(1.6)`)],{duration:220,easing:"ease-in",fill:"forwards"}),
  nA(a,[move(dx*.8,dy*.8-110),move(dx*.9,dy*.9-60)],{duration:220,fill:"forwards"})]);
 nRing(T,"#ffd34a",3.2);nBurst(T,24,120);nShake(ts[0]);noise(0,.6,.5);nPop(T,"💥",54,600,-20);await sl(380);h.remove();
 a.getAnimations().forEach(x=>x.cancel())};
NV.usDial=async(u,v)=>{const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),dx=T.x-A.x,dy=T.y-A.y;
 await nA(a,[move(0,0),move(dx*.65,dy*.65)],{duration:420,easing:"ease-out",fill:"forwards"});
 const s=sprite(A.x+dx*.78,A.y+dy*.78,62,`<img src="${DIAL}" style="width:100%">`);
 await nA(s,[{transform:"scale(.3)"},{transform:"scale(1.25)",offset:.7},{transform:"scale(1)"}],{duration:450,fill:"forwards"});
 noise(0,.8,.5);tone(180,0,.7,"sawtooth",.08,60);
 for(let i=0;i<9;i++){const w=sprite(A.x+dx*.8,A.y+dy*.8,46,"🌪️");nA(w,[move(0,0,"scale(.4)"),move(dx*.6+(i%3-1)*50,dy*.6+(i%3-1)*25,"scale(2)")],{duration:480,delay:i*50,fill:"forwards"}).then(()=>w.remove())}
 nRing(T,"#dff6ff",4);
 await nA(ts[0],[move(0,0),move(dx*.45,dy*.45-30,"rotate(400deg) scale(.6)"),move(0,0,"rotate(720deg)")],{duration:900,easing:"ease-out"});
 s.remove();a.getAnimations().forEach(x=>x.cancel())};
})();
