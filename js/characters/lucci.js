/* =====================================================================
   ROB LUCCI (LR, booster Permanent) — kit complet : attaques, passifs, forme léopard, animations
   À charger APRÈS booster-permanent.js, solo.js et byakuya.js (voir FILES dans js/accounts/accounts.js).
   Image de la forme léopard (tours pairs) : assets/images/lucci-2.jpg
   Ce fichier ne touche pas à game.js : « enveloppes » autour de mkU, hit, dgc, av, doAct, kzInit, kzTick, stx.
   Les effets sont dessinés en CSS/SVG par-dessus la carte (aucun emoji dans les animations).

   KIT
     Base      « Shigan » : 80 % de l'Attaque sur 1 ennemi, perfore 30 % de la défense
     Avancée   « Rankyaku » : 100 % de l'Att. spé sur 2 ennemis
     Ultime    « Rokuogan » : inflige les DÉGÂTS STOCKÉS sur 1 ennemi, perfore 80 % de la défense, INESQUIVABLE
               Stockage : chaque attaque que Lucci inflige en stocke 30 % des dégâts infligés (remis à 0 après l'ultime)
               Plancher : si le stock est trop faible, l'ultime fait au moins 100 % de l'Attaque (CFG.minPct)
     Passif 1  « Tekai » : quand un ennemi utilise une attaque ultime sur lui (même de zone), il prend la posture Tekai
               pendant 1 tour : −60 % de dégâts subis, mais il ne peut pas attaquer
     Passif 2  « Forme léopard » : à chaque tour pair (2, 4, 6…) : +30 % Attaque et Att. spé, +10 % Défense et Déf. spé
               (cumulable, +X % de la valeur de base à chaque fois). Dès le tour 2 : nouvelle illustration et sa base
               devient un barrage de Shigan (6 coups de 30 % de l'Attaque, 30 % de perforation)

   Pour équilibrer : modifie l'objet CFG juste en dessous.
   Convention : 100 % de l'attaque = pw 60 (P(100)), comme les autres cartes.
   ===================================================================== */
(function(){
"use strict";
if(typeof KITS=="undefined"||typeof POOL=="undefined"||typeof NV=="undefined"||typeof mkU!="function")return;
const NAME="Rob Lucci";
const card=POOL.find(c=>c.n==NAME);if(!card)return;

/* ---------- Réglages ---------- */
const CFG={
 stats:{mh:100,atk:90,spa:85,def:65,sdf:60,spd:80},   /* PV, attaque, att. spé, défense, déf. spé, vitesse */
 need:200,          /* coût de l'ultime (avant multiplicateur du jeu) */
 advCd:2,           /* recharge du Rankyaku */
 store:.30,         /* part des dégâts infligés qui est stockée pour le Rokuogan */
 storeMul:1,        /* multiplicateur appliqué au stock au moment du Rokuogan */
 minPct:100,        /* plancher du Rokuogan (en % de l'attaque) quand le stock est faible */
 tekRed:.60,        /* Tekai : réduction des dégâts subis */
 evenAtk:.30,       /* tours pairs : +30 % attaque et att. spé (de la valeur de base, cumulable) */
 evenDef:.10,       /* tours pairs : +10 % défense et déf. spé */
 barHits:6,         /* barrage de Shigan : nombre de coups… */
 barPct:30          /* …et % de l'attaque par coup */
};
const ART2="lu2";

const P=p=>Math.round(p*.6);
const lg=s=>{if(B)B.log.push(s)};
const Q=e=>{(B.fr=B.fr||[]).push(e)};
const luc=u=>!!u&&u.n==NAME&&!u.isCl;
let NODG=0;   /* vrai pendant le Rokuogan : aucune esquive possible */

/* ---------- Passifs ---------- */
PS.lu1=["Tekai","Quand un ennemi utilise une attaque ultime sur lui (même de zone), il prend la posture Tekai pendant 1 tour : −60 % de dégâts subis, mais il ne peut pas attaquer pendant la posture"];
PS.lu2=["Forme léopard","À chaque tour pair (2, 4, 6…) : +30 % d’attaque et d’attaque spéciale, +10 % de défense et de défense spéciale (cumulable). Dès le tour 2 il change d’illustration et son attaque de base devient un barrage de Shigan"];

/* ---------- Kit ---------- */
const SH={k:0,t:"p",nm:"Shigan",pw:P(80),pen:.3,vfx:"luShigan",pre:1,ds:"Inflige 80 % de l’attaque à 1 ennemi et perfore 30 % de sa défense<br>Il tend brusquement le bras et frappe de l’index durci comme une balle : flash blanc au point de contact, onde de choc derrière l’adversaire."};
const BAR={k:0,t:"p",nm:"Shigan : Barrage",pw:P(CFG.barPct),hits:CFG.barHits,pen:.3,vfx:"luBar",pre:1,ds:`Forme léopard : inflige ${CFG.barHits} coups de ${CFG.barPct} % de l’attaque à 1 ennemi, chacun perfore 30 % de sa défense<br>Même Shigan, mais en barrage.`};
const ADV={k:1,t:"s",nm:"Rankyaku",pw:P(100),aoe:2,cd:CFG.advCd,vfx:"luRanky",pre:1,ds:"Inflige 100 % de l’attaque spéciale à 2 ennemis<br>Un coup de pied dans le vide envoie une lame d’air comprimé en croissant qui tranche tout sur son passage."};
const ULT={k:2,t:"p",nm:"Rokuogan",pw:P(100),pen:.8,lu3:1,vfx:"luRoku",pre:1,ds:`Inflige les dégâts stockés à 1 ennemi, perfore 80 % de sa défense, inesquivable<br>Chaque attaque de Lucci stocke ${Math.round(CFG.store*100)} % des dégâts qu’elle inflige. Une onde de choc invisible traverse le corps de la cible (plancher : ${CFG.minPct} % de l’attaque).`};
KITS[NAME]={...CFG.stats,ps:["lu1","lu2"],mv:[SH,ADV,ULT]};
card.kit=1;

const _mkU=mkU;
mkU=function(c,side,sh){
 if(c&&c.n==NAME)c.kit=1;
 const u=_mkU(c,side,sh);
 if(c&&c.n==NAME){u.need=Math.round(CFG.need*NDM);u.ndr=u.need/u.mh;u.fbf=u.fbf||[];u.luSt=0;u.luN=0;u.luTk=0;u.luSk=0;u.luR=0;u.luF=0}
 return u};

/* ---------- Illustration de la forme léopard ---------- */
const sty=document.createElement("style");
sty.id="lucci-css";
sty.textContent=`.${ART2}{background-image:url(assets/images/lucci-2.jpg);background-size:cover;background-position:center 8%}`;
document.head.appendChild(sty);
if(typeof bacl=="function"&&!bacl.__artO){const _bacl=bacl;bacl=function(x){return(x&&x.artO)||_bacl.apply(this,arguments)};bacl.__artO=1}

/* ---------- Rokuogan inesquivable ---------- */
const _dgc=dgc;
dgc=function(d){return NODG?0:_dgc.apply(this,arguments)};

/* ---------- Coups : Tekai (défenseur), stockage et Rokuogan (attaquant) ---------- */
const _hit=hit;
hit=function(a,d,mv){
 /* Tekai : une attaque ultime ennemie déclenche la posture (même de zone) ; tous les dégâts reçus pendant la posture sont réduits */
 if(B&&luc(d)&&a&&a.side!==d.side&&mv&&mv.pw>0){
  if(mv.k==2&&!d.luTk&&d.hp>0){d.luTk=1;d.luSk=0;d.fx="Tekai";lg(`${d.e} ${d.n} prend la posture Tekai : −${Math.round(CFG.tekRed*100)} % de dégâts subis, il ne peut pas attaquer`);const dd=d;Q({fn:()=>NV.luTekai(dd)})}
  if(d.luTk)mv={...mv,pw:mv.pw*(1-CFG.tekRed)}}
 /* Rokuogan : dégâts stockés (convertis en puissance : à défense nulle, ils sortent tels quels) */
 if(luc(a)&&mv&&mv.lu3){
  const D=(a.luSt||0)*CFG.storeMul,pw=Math.max(P(CFG.minPct),D*60/Math.max(1,eatk(a)));
  NODG=1;let n;try{n=_hit(a,d,{...mv,pw})}finally{NODG=0}
  return n}
 const n=_hit(a,d,mv);
 if(luc(a)&&d&&d!==a&&a.side!==d.side&&!hit.dg){const dealt=n+(hit.ab||0);if(dealt>0)a.luSt=(a.luSt||0)+dealt*CFG.store}
 return n};

/* Posture Tekai : il ne peut pas attaquer (le tour passe) */
const _av=av;
av=function(u){const a=_av.apply(this,arguments);
 if(luc(u)&&u.luTk){if(B&&B.cur===u)u.luSk=1;return[]}
 return a};

/* Après le Rokuogan : le stock repart à zéro */
const _doAct=doAct;
doAct=function(u,k,t){
 const mv=u&&u.mv&&u.mv[k],r=_doAct.apply(this,arguments);
 if(mv&&mv.lu3&&luc(u)){const s=Math.round(u.luSt||0);u.luSt=0;lg(`${u.e} ${u.n} : Rokuogan, ${s} dégâts stockés libérés`)}
 return r};

/* ---------- Début de combat / fin de tour : forme léopard aux tours pairs, fin de la posture ---------- */
const _kzInit=kzInit;
kzInit=function(b){_kzInit(b);for(const u of[...b.P,...b.E])if(luc(u)){u.luSt=0;u.luN=0;u.luTk=0;u.luSk=0;u.luR=0;u.luF=0}};
const STK2=["atk","spa","def","sdf"];
function evenBuff(u,round){
 u.luR=round;u.luN=(u.luN||0)+1;u.fst=u.fst||{};
 u.fst.atk=1+CFG.evenAtk*u.luN;u.fst.spa=1+CFG.evenAtk*u.luN;u.fst.def=1+CFG.evenDef*u.luN;u.fst.sdf=1+CFG.evenDef*u.luN;
 const first=!u.luF;
 if(first){u.luF=1;u.artO=ART2;u.mv[0]={...BAR}}
 lg(`${u.e} ${u.n} (tour ${round}) : Attaque et Att. spé +${Math.round(CFG.evenAtk*100)} %, Défense et Déf. spé +${Math.round(CFG.evenDef*100)} %${first?" — forme léopard, sa base devient un barrage":""}`);
 const o=u;
 if(first)Q({fn:()=>(window.SGHUSH||(f=>f()))(()=>NV.luForm(o))});else Q({fn:()=>NV.luAura(o)});
 rb()}
const _kzTick=kzTick;
kzTick=function(){const b=B;_kzTick();if(!b||B!==b)return;
 for(const u of[...b.P,...b.E]){if(!luc(u)||u.hp<=0)continue;
  if(u.luTk&&u.luSk){u.luTk=0;u.luSk=0;lg(`${u.e} ${u.n} quitte la posture Tekai`)}
  const nx=b.round+1;if(nx%2===0&&u.luR!==nx)evenBuff(u,nx);else if(nx%2===1&&u.luR!==nx&&u.luF){u.luR=nx;u.luF=0;u.artO=null;u.mv[0]={...SH};lg(`${u.e} ${u.n} (tour ${nx}) : retour à sa forme humaine`);rb()}}};

/* ---------- Statuts affichés dans la fiche ---------- */
const _stx=stx;
stx=function(u){let h=_stx(u);const bo=[];
 if(luc(u)&&B){
  if(u.luTk)bo.push(`Posture Tekai : dégâts subis −${Math.round(CFG.tekRed*100)} %, ne peut pas attaquer`);
  bo.push(`Dégâts stockés pour le Rokuogan : ${Math.round(u.luSt||0)}`);
  if(u.luN)bo.push(`Forme léopard : Attaque et Att. spé +${Math.round(CFG.evenAtk*100*u.luN)} %, Défense et Déf. spé +${Math.round(CFG.evenDef*100*u.luN)} %`)}
 if(!bo.length)return h;
 const hint='<p class="hint" style="text-align:left">Aucun</p>',sp="<h4>⚠️ Malus actuels</h4>";
 const i=h.indexOf(sp);if(i<0)return h;
 const A=h.slice(0,i).replace(hint,"")+bo.map(x=>`<p>${x}</p>`).join("");
 return A+sp+h.slice(i+sp.length)};

/* =====================================================================
   ANIMATIONS (CSS / SVG, sans emoji) : la carte bouge, les effets sont dessinés par-dessus
   ===================================================================== */
const R=(x,y)=>x+Math.random()*(y-x),PI=Math.PI;
const SCL=()=>Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620));
const done=(e,p)=>{p.then(()=>e.remove());return p};
const hitFlash=(te,col)=>{if(te&&te.animate)te.animate([{filter:"none"},{filter:`brightness(2.4) drop-shadow(0 0 10px ${col||"#fff"})`,offset:.25},{filter:"none"}],{duration:380})};
const shakeScreen=(amp,ms)=>{const w=document.getElementById("w");if(!w||!w.animate)return;const k=[];for(let i=0;i<9;i++)k.push({transform:`translate(${R(-amp,amp)}px,${R(-amp,amp)}px) rotate(${R(-amp,amp)/14}deg)`});k.push({transform:"none"});w.animate(k,{duration:ms||420,easing:"ease-out"})};
const warp=ms=>{const w=document.getElementById("w");if(!w||!w.animate)return;w.animate([{transform:"none",filter:"none"},{transform:"scale(1.03) skewX(1.4deg)",filter:"contrast(1.5) brightness(1.35) blur(1.2px)",offset:.18},{transform:"scale(.985) skewX(-.8deg)",filter:"contrast(1.2) brightness(1.1)",offset:.45},{transform:"none",filter:"none"}],{duration:ms||560,easing:"ease-out"})};
const pt=(x,y)=>({x,y,w:40,h:40});
function flash(T,col,sz,ms){
 const e=nEl("",T.x-sz/2,T.y-sz/2,sz,sz,`border-radius:50%;background:radial-gradient(circle,#fff 0,#fff 18%,${col} 48%,transparent 72%);opacity:0;z-index:76`);
 return done(e,nA(e,[{transform:"scale(.2)",opacity:1},{transform:"scale(1.1)",opacity:.9,offset:.4},{transform:"scale(1.5)",opacity:0}],{duration:ms||360,easing:"ease-out"}))}
function dust(T,col,n,sz,ms){
 for(let i=0;i<n;i++){const s=R(.6,1)*sz,dx=R(-1,1)*sz*1.5,dy=R(-.9,.1)*sz,e=nEl("",T.x-s/2+R(-10,10),T.y-s/2,s,s,`border-radius:50%;background:radial-gradient(circle,${col},transparent 70%);filter:blur(3px);opacity:0;z-index:66`);
  done(e,nA(e,[{transform:"translate(0,0) scale(.3)",opacity:.9},{transform:`translate(${dx}px,${dy}px) scale(1.6)`,opacity:0}],{duration:(ms||800)*R(.8,1.2),easing:"ease-out"}))}}
function screenTint(bg,peak,ms){
 const e=nEl("",0,0,innerWidth,innerHeight,`background:${bg};opacity:0;z-index:62`);
 return done(e,nA(e,[{opacity:0},{opacity:peak,offset:.2},{opacity:peak,offset:.75},{opacity:0}],{duration:ms}))}
/* traînée tranchante blanc / bleu clair */
function blade(T,ang,len,th,col,ms,delay){
 const e=nEl("",T.x-len/2,T.y-th/2,len,th,`filter:drop-shadow(0 0 5px ${col}) drop-shadow(0 0 12px ${col});z-index:76;opacity:0`);
 e.innerHTML=`<svg viewBox="0 0 100 10" preserveAspectRatio="none" width="${len}" height="${th}" style="display:block"><polygon points="0,5 50,0 100,5 50,10" fill="#fff"/></svg>`;
 return done(e,nA(e,[{transform:`rotate(${ang}deg) scaleX(.1)`,opacity:0},{transform:`rotate(${ang}deg) scaleX(.5)`,opacity:1,offset:.12},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:1,offset:.4},{transform:`rotate(${ang}deg) scaleX(1.06)`,opacity:0}],{duration:ms||220,delay:delay||0,fill:"both",easing:"ease-out"}))}
function sparksAt(T,n,len,col,ms){
 for(let i=0;i<n;i++){const an=R(0,360),L=R(.5,1)*len,e=nEl("",T.x-L/2,T.y-1.5,L,3,`background:linear-gradient(90deg,transparent,#fff,${col});border-radius:2px;box-shadow:0 0 6px ${col};z-index:77;opacity:0`);
  done(e,nA(e,[{transform:`rotate(${an}deg) translateX(0) scaleX(.3)`,opacity:1},{transform:`rotate(${an}deg) translateX(${R(30,90)}px) scaleX(1)`,opacity:.9,offset:.5},{transform:`rotate(${an}deg) translateX(${R(60,140)}px) scaleX(.2)`,opacity:0}],{duration:(ms||420)*R(.8,1.2),easing:"ease-out"}))}}

/* ---------- Un coup de Shigan : doigt durci, traînée, flash, onde de choc derrière la cible ---------- */
function strike(A,T,te,s,big,jit){
 const dx=T.x-A.x,dy=T.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,ang=Math.atan2(dy,dx)*180/PI,J=jit||0;
 const F={x:T.x-ux*T.w*.34+R(-J,J),y:T.y-uy*T.h*.34+R(-J,J)};                 /* point de contact */
 const H={x:A.x+ux*A.w*.36,y:A.y+uy*A.h*.36};                                  /* main */
 const len=Math.hypot(F.x-H.x,F.y-H.y)+8,th=(big?13:10)*s,a2=Math.atan2(F.y-H.y,F.x-H.x)*180/PI;
 /* doigt qui s'allonge */
 const f=nEl("",H.x,H.y-th/2,len,th,"transform-origin:0 50%;z-index:77;opacity:0;filter:drop-shadow(0 0 6px #fff) drop-shadow(0 0 12px #8fd4ff)");
 f.innerHTML=`<svg viewBox="0 0 100 10" preserveAspectRatio="none" width="${len}" height="${th}" style="display:block"><polygon points="0,0 100,5 0,10" fill="#fff"/><polygon points="0,2.5 100,5 0,7.5" fill="#bfe6ff" opacity=".8"/></svg>`;
 done(f,nA(f,[{transform:`rotate(${a2}deg) scaleX(.05)`,opacity:1},{transform:`rotate(${a2}deg) scaleX(1)`,opacity:1,offset:.28},{transform:`rotate(${a2}deg) scaleX(1)`,opacity:1,offset:.6},{transform:`rotate(${a2}deg) scaleX(1)`,opacity:0}],{duration:240,easing:"cubic-bezier(.1,.9,.2,1)"}));
 /* traînée de mouvement derrière le bras */
 for(let i=0;i<3;i++){const L=R(110,200)*s,o=R(-12,12)*s,e=nEl("",H.x-L,H.y-1.5+o,L,3,"background:linear-gradient(90deg,transparent,#fff);border-radius:2px;box-shadow:0 0 6px #8fd4ff;transform-origin:100% 50%;z-index:74;opacity:0");
  done(e,nA(e,[{transform:`rotate(${a2}deg) scaleX(.2)`,opacity:.9},{transform:`translate(${-ux*50}px,${-uy*50}px) rotate(${a2}deg) scaleX(1)`,opacity:0}],{duration:300,easing:"ease-out"}))}
 setTimeout(()=>{try{
  flash(F,"#ffffff",(big?120:96)*s,260);nRing(pt(F.x,F.y),"#ffffff",big?2.4:2);
  /* petite onde de choc qui se disperse derrière l'adversaire */
  const B2={x:T.x+ux*T.w*.5,y:T.y+uy*T.h*.5};nRing(pt(B2.x,B2.y),"#bfe6ff",2.6);
  blade(B2,ang+90,150*s,5*s,"#bfe6ff",260);sparksAt(F,big?9:6,44*s,"#8fd4ff",380);nBurst(pt(F.x,F.y),big?8:5,40*s);
  tone(1500+R(0,500),0,.06,"sawtooth",.08,400);noise(0,.06,.18);
  if(te){hitFlash(te,"#ffffff");nShake(te);te.animate([{transform:"none"},{transform:`translate(${ux*(big?20:12)}px,${uy*(big?20:12)}px)`,offset:.3},{transform:"none"}],{duration:260})}
 }catch(e){}},70)}

async function shigan(u,v,N){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const te=ts[0],T=ctr(te),s=SCL(),dx=T.x-A.x,dy=T.y-A.y,sg=Math.sign(dx)||1,D0=.58,prevZ=a.style.zIndex;a.style.zIndex=10;
 let D=null;
 try{
  /* il raidit l'index : petit éclat au bout du doigt */
  tone(500,0,.3,"sine",.05,1600);
  const H={x:A.x+Math.sign(dx)*A.w*.3,y:A.y-A.h*.05};flash(H,"#bfe6ff",50*s,300);
  a.animate([{transform:"none"},{transform:`translate(${-sg*8}px,3px) scale(1.03,.96)`,offset:.6},{transform:"none"}],{duration:300});
  await sl(280);
  /* il se fend vers l'adversaire */
  sfxSwing();
  D=a.animate([{transform:"none"},{transform:`translate(${dx*D0}px,${dy*D0}px) skewX(${-sg*9}deg) scale(1.05)`}],{duration:150,fill:"forwards",easing:"cubic-bezier(.2,.9,.3,1)"});
  await sl(140);
  if(N<=1){strike({x:A.x+dx*D0,y:A.y+dy*D0,w:A.w,h:A.h},T,te,s,0,0);await sl(300);shakeScreen(4,260)}
  else{
   for(let i=0;i<N;i++){const last=i==N-1;strike({x:A.x+dx*D0,y:A.y+dy*D0,w:A.w,h:A.h},T,te,s,last,i==0||last?0:14*s);await sl(last?200:105)}
   shakeScreen(7,380);sfxThwack();nRing(T,"#ffffff",3.2);await sl(300)}
  /* retour */
  if(D)D.cancel();D=null;
  a.animate([{transform:`translate(${dx*D0}px,${dy*D0}px) scale(1.03)`},{transform:"none"}],{duration:300,easing:"ease-in-out"});
  await sl(320);
 }finally{try{if(D)D.cancel()}catch(e){}a.style.zIndex=prevZ}}

/* ---------- Rankyaku : coup de pied dans le vide, croissant d'air comprimé bleu-blanc ---------- */
function crescent(O,T,s,delay,onHit){
 const dx=T.x-O.x,dy=T.y-O.y,ang=Math.atan2(dy,dx)*180/PI,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,w=150*s,h=118*s,id="lr"+Math.random().toString(36).slice(2,7);
 const e=nEl("",O.x-w/2,O.y-h/2,w,h,"z-index:76;opacity:0;filter:drop-shadow(0 0 8px #8fd4ff) drop-shadow(0 0 18px #3a8cff)");
 e.innerHTML=`<svg viewBox="0 0 100 80" width="${w}" height="${h}" style="display:block;overflow:visible"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a8cff" stop-opacity=".1"/><stop offset=".6" stop-color="#bfe6ff"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><path d="M12,2 Q104,40 12,78 Q50,40 12,2 Z" fill="url(#${id})"/><path d="M12,2 Q104,40 12,78" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>`;
 /* longue traînée */
 const L=Math.min(d*1.1,430*s),tr=nEl("",O.x-L,O.y-5*s,L,10*s,"transform-origin:100% 50%;z-index:74;opacity:0;background:linear-gradient(90deg,transparent,#8fd4ffaa,#fff);border-radius:6px;filter:blur(1px)");
 const T1=d*.92,hitAt=Math.max(220,d/2.6);
 done(e,nA(e,[{transform:`translate(0,0) rotate(${ang}deg) scale(.4)`,opacity:0},{transform:`translate(${ux*40}px,${uy*40}px) rotate(${ang}deg) scale(1)`,opacity:1,offset:.12},{transform:`translate(${ux*T1}px,${uy*T1}px) rotate(${ang}deg) scale(1.05)`,opacity:1,offset:.7},{transform:`translate(${ux*d*1.6}px,${uy*d*1.6}px) rotate(${ang}deg) scale(1.1)`,opacity:0}],{duration:hitAt*1.5,delay,fill:"both",easing:"cubic-bezier(.3,0,.6,1)"}));
 done(tr,nA(tr,[{transform:`translate(0,0) rotate(${ang}deg) scaleX(.1)`,opacity:0},{transform:`translate(${ux*T1}px,${uy*T1}px) rotate(${ang}deg) scaleX(1)`,opacity:.9,offset:.7},{transform:`translate(${ux*d*1.6}px,${uy*d*1.6}px) rotate(${ang}deg) scaleX(1)`,opacity:0}],{duration:hitAt*1.5,delay,fill:"both",easing:"cubic-bezier(.3,0,.6,1)"}));
 setTimeout(()=>{try{onHit(ang,ux,uy)}catch(x){}},delay+hitAt)}
async function ranky(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts.length)return;
 const s=SCL(),TT=ts.map(ctr),sg=Math.sign(TT[0].x-A.x)||1,prevZ=a.style.zIndex;a.style.zIndex=10;
 try{
  /* coup de pied : il se renverse puis balaie de la jambe */
  tone(220,0,.4,"sawtooth",.05,900);
  a.animate([{transform:"none"},{transform:`translate(${-sg*10}px,3px) rotate(${-sg*11}deg) scale(1.02,.97)`,offset:.35},{transform:`translate(${sg*16}px,-8px) rotate(${sg*15}deg) scale(1.07)`,offset:.55},{transform:"none"}],{duration:720,easing:"ease-in-out"});
  await sl(330);
  sfxSwing();noise(0,.25,.15);tone(700,0,.25,"sawtooth",.07,200);
  const O={x:A.x+sg*A.w*.5,y:A.y-A.h*.02};
  /* l'air se comprime devant lui */
  flash(O,"#bfe6ff",80*s,280);nRing(pt(O.x,O.y),"#ffffff",2);
  let last=0;
  TT.forEach((T,i)=>{const te=ts[i],delay=i*150;last=Math.max(last,delay);
   crescent(O,T,s,delay,(ang,ux,uy)=>{
    /* coupure nette : flash, entaille, particules */
    flash(T,"#bfe6ff",150*s,340);nRing(T,"#ffffff",2.4);blade(T,ang+(sg>0?62:-62),260*s,9*s,"#cfeaff",260);blade(T,ang-(sg>0?62:-62),170*s,6*s,"#8fd4ff",220,30);
    sparksAt(T,10,56*s,"#8fd4ff",460);nBurst(T,10,70*s);hitFlash(te,"#bfe6ff");nShake(te);sfxThwack();tone(1800,0,.08,"sawtooth",.09,400);
    /* entaille sur le décor derrière l'adversaire */
    const B2={x:T.x+ux*T.w*.62,y:T.y+uy*T.h*.62},L=320*s,e=nEl("",B2.x-L/2,B2.y-2,L,4,"background:linear-gradient(90deg,transparent,#0a1022 15%,#0a1022 85%,transparent);z-index:60;opacity:0;box-shadow:0 0 6px #8fd4ff");
    done(e,nA(e,[{transform:`rotate(${ang+90}deg) scaleX(0)`,opacity:1},{transform:`rotate(${ang+90}deg) scaleX(1)`,opacity:1,offset:.15},{transform:`rotate(${ang+90}deg) scaleX(1)`,opacity:1,offset:.7},{transform:`rotate(${ang+90}deg) scaleX(1)`,opacity:0}],{duration:800,easing:"ease-out"}));
    blade(B2,ang+90,L,3*s,"#ffffff",320)})});
  shakeScreen(5,520);
  await sl(900+last);
 }finally{a.style.zIndex=prevZ}}

/* ---------- Rokuogan : poings joints devant l'abdomen, onde de choc invisible ---------- */
function fist(x,y,r,s){
 const e=nEl("",x-r,y-r,r*2,r*2,"z-index:78;opacity:0;border-radius:50%;background:radial-gradient(circle at 35% 30%,#f6dcb8,#d9a974 70%,#8a5a30);border:2px solid #3a2510;box-shadow:0 0 10px #bfe6ff");return e}
function cracks(C,s){
 let l="";for(let i=0;i<9;i++){const an=R(0,PI*2),L=R(60,130);let x=100,y=100,p=`M${x},${y}`;for(let k=1;k<=4;k++){x+=Math.cos(an)*L/4+R(-6,6);y+=Math.sin(an)*L/4+R(-6,6);p+=` L${x.toFixed(1)},${y.toFixed(1)}`}
  l+=`<path d="${p}" fill="none" stroke="#0a0f1c" stroke-width="3" stroke-linecap="round"/><path d="${p}" fill="none" stroke="#bfe6ff" stroke-width="1" opacity=".85"/>`}
 const sz=260*s,e=nEl("",C.x-sz/2,C.y-sz/2,sz,sz,"z-index:61;opacity:0");
 e.innerHTML=`<svg viewBox="0 0 200 200" width="${sz}" height="${sz}" style="display:block;overflow:visible">${l}</svg>`;
 done(e,nA(e,[{transform:"scale(.3)",opacity:1},{transform:"scale(1)",opacity:1,offset:.15},{transform:"scale(1)",opacity:1,offset:.75},{transform:"scale(1)",opacity:0}],{duration:1300,easing:"ease-out"}))}
async function roku(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const te=ts[0],T=ctr(te),s=SCL(),dx=T.x-A.x,dy=T.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,sg=Math.sign(dx)||1,D0=.7,prevZ=a.style.zIndex;a.style.zIndex=10;
 const C={x:T.x-ux*T.w*.4,y:T.y-uy*T.h*.4+T.h*.08};   /* devant l'abdomen */
 let D=null;const els=[];
 try{
  /* il se rapproche tout près */
  tone(260,0,.4,"sawtooth",.05,1200);sfxSwing();
  D=a.animate([{transform:"none"},{transform:`translate(${dx*D0}px,${dy*D0}px) skewX(${-sg*8}deg) scale(1.05)`}],{duration:240,fill:"forwards",easing:"cubic-bezier(.4,0,.2,1)"});
  await sl(250);
  /* les deux poings se rejoignent devant l'abdomen */
  const r=15*s,f1=fist(C.x-sg*70*s,C.y-30*s,r,s),f2=fist(C.x-sg*70*s,C.y+30*s,r,s);els.push(f1,f2);
  nA(f1,[{transform:"scale(.6)",opacity:0},{transform:"scale(1)",opacity:1,offset:.3},{transform:`translate(${sg*66*s}px,${28*s}px)`,opacity:1}],{duration:420,fill:"forwards",easing:"ease-in"});
  nA(f2,[{transform:"scale(.6)",opacity:0},{transform:"scale(1)",opacity:1,offset:.3},{transform:`translate(${sg*66*s}px,${-28*s}px)`,opacity:1}],{duration:420,fill:"forwards",easing:"ease-in"});
  await sl(430);
  /* l'énergie se concentre entre ses mains */
  const g=nEl("",C.x-40*s,C.y-40*s,80*s,80*s,"border-radius:50%;background:radial-gradient(circle,#fff 0,#bfe6ff 35%,rgba(58,140,255,.45) 60%,transparent 72%);z-index:77;opacity:0");els.push(g);
  nA(g,[{transform:"scale(.2)",opacity:0},{transform:"scale(1)",opacity:1,offset:.7},{transform:"scale(1.25)",opacity:1}],{duration:700,fill:"forwards",easing:"ease-in"});
  tone(120,0,.8,"sine",.1,900);noise(0,.7,.08);
  for(let i=0;i<16;i++){const an=R(0,PI*2),rr=R(70,130)*s,sz=R(4,8)*s,e=nEl("",C.x-sz/2,C.y-sz/2,sz,sz,"background:#fff;border-radius:50%;box-shadow:0 0 8px #8fd4ff;z-index:77;opacity:0");
   done(e,nA(e,[{transform:`translate(${Math.cos(an)*rr}px,${Math.sin(an)*rr}px) scale(.6)`,opacity:0},{opacity:1,offset:.3},{transform:"translate(0,0) scale(.3)",opacity:0}],{duration:560,delay:i*30,easing:"ease-in"}))}
  a.animate([{transform:`translate(${dx*D0}px,${dy*D0}px) scale(1.05)`},{transform:`translate(${dx*D0-sg*4}px,${dy*D0}px) scale(1.07)`,offset:.5},{transform:`translate(${dx*D0}px,${dy*D0}px) scale(1.05)`}],{duration:700});
  await sl(720);
  /* libération : onde de choc invisible, distorsion, éclair blanc */
  tone(60,0,.9,"square",.3,22);noise(0,.8,.5);sfxThwack();
  els.forEach(e=>{try{e.remove()}catch(x){}});els.length=0;
  warp(620);shakeScreen(12,600);screenTint("#ffffff",.6,420);
  flash(C,"#ffffff",200*s,380);nRing(pt(C.x,C.y),"#ffffff",3.6);nRing(T,"#ffffff",4.4);nRing(T,"#bfe6ff",5.4);hitFlash(te,"#ffffff");
  /* la cible est brutalement projetée en arrière */
  te.animate([{transform:"none"},{transform:`translate(${ux*150*s}px,${uy*150*s}px) rotate(${sg*16}deg) scale(.95)`,offset:.3},{transform:`translate(${ux*60*s}px,${uy*60*s}px) rotate(${sg*6}deg)`,offset:.65},{transform:"none"}],{duration:950,easing:"cubic-bezier(.2,.8,.3,1)"});
  nShake(te);
  await sl(260);
  /* seconde onde de choc : elle continue derrière la cible et fissure le décor */
  const B2={x:T.x+ux*T.w*1.15,y:T.y+uy*T.h*1.15};
  nRing(pt(B2.x,B2.y),"#ffffff",5.2);nRing(pt(B2.x,B2.y),"#8fd4ff",6.4);cracks(B2,s);cracks({x:B2.x+R(-60,60),y:B2.y+R(-40,40)},s*.8);
  dust(B2,"rgba(150,160,180,.9)",10,70*s,1000);shakeScreen(9,500);tone(80,0,.5,"square",.2,40);
  await sl(900);
  if(D)D.cancel();D=null;
  a.animate([{transform:`translate(${dx*D0}px,${dy*D0}px)`},{transform:"none"}],{duration:420,easing:"ease-in-out"});
  await sl(440);
 }finally{try{if(D)D.cancel()}catch(e){}els.forEach(e=>{try{e.remove()}catch(x){}});a.style.zIndex=prevZ}}

/* ---------- Tekai : corps d'acier immobile, reflets métalliques, étincelles sans recul ---------- */
async function tekai(u){
 const e=uEl(u);if(!e)return;
 const C=ctr(e),s=SCL();
 tone(180,0,.5,"sawtooth",.05,500);
 /* aura gris métallique */
 const g=nEl("",C.x-C.w*.8,C.y-C.h*.8,C.w*1.6,C.h*1.6,"border-radius:50%;background:radial-gradient(circle,rgba(200,208,218,.55) 0,rgba(140,150,165,.35) 45%,transparent 70%);z-index:64;opacity:0");
 done(g,nA(g,[{transform:"scale(.6)",opacity:0},{transform:"scale(1)",opacity:1,offset:.25},{transform:"scale(1)",opacity:.9,offset:.75},{transform:"scale(1.1)",opacity:0}],{duration:1300,easing:"ease-out"}));
 /* le corps devient rigide comme du métal (aucun déplacement) */
 e.animate([{filter:"none"},{filter:"grayscale(.7) contrast(1.35) brightness(1.2) drop-shadow(0 0 14px #c9d1da)",offset:.2},{filter:"grayscale(.7) contrast(1.35) brightness(1.2) drop-shadow(0 0 14px #c9d1da)",offset:.8},{filter:"none"}],{duration:1300});
 /* reflets d'acier qui balaient la carte */
 const w=nEl("",C.x-C.w/2,C.y-C.h/2,C.w,C.h,"overflow:hidden;z-index:75;opacity:0;border-radius:8px");
 w.innerHTML='<div style="position:absolute;top:-10%;bottom:-10%;width:34%;left:-40%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.85),transparent);transform:skewX(-18deg)"></div>';
 done(w,nA(w,[{opacity:1},{opacity:1,offset:.9},{opacity:0}],{duration:1100}));
 const bar=w.firstChild;if(bar&&bar.animate){bar.animate([{left:"-40%"},{left:"110%"}],{duration:520,easing:"ease-in-out"});bar.animate([{left:"-40%"},{left:"110%"}],{duration:520,delay:560,easing:"ease-in-out"})}
 await sl(260);
 /* l'impact : étincelles métalliques qui jaillissent du corps, petite onde de choc, pas de recul */
 tone(2200,0,.06,"square",.08,900);noise(0,.2,.2);
 for(let k=0;k<3;k++)setTimeout(()=>{try{
  const P0={x:C.x+R(-.3,.3)*C.w,y:C.y+R(-.3,.3)*C.h};sparksAt(P0,8,40*s,"#ffe29a",380);flash(P0,"#ffe9b0",50*s,220);tone(1900+R(0,900),0,.05,"square",.07,600)}catch(x){}},k*150);
 nRing(C,"#c9d1da",2.2);
 await sl(900)}

/* ---------- Forme léopard (premier tour pair) ---------- */
async function form(u){
 const e=uEl(u);if(!e)return;
 const C=ctr(e),s=SCL();
 tone(90,0,1,"sawtooth",.08,300);noise(0,.8,.12);screenTint("radial-gradient(circle at 50% 55%,rgba(60,30,0,.2),rgba(8,4,0,.8))",1,1700);
 const g=nEl("",C.x-C.w,C.y-C.h,C.w*2,C.h*2,"border-radius:50%;background:radial-gradient(circle,rgba(255,196,60,.7) 0,rgba(255,120,20,.35) 45%,transparent 70%);z-index:64;opacity:0");
 done(g,nA(g,[{transform:"scale(.3)",opacity:0},{transform:"scale(1)",opacity:1,offset:.4},{transform:"scale(1.15)",opacity:0}],{duration:1400,easing:"ease-out"}));
 /* taches de léopard qui se dispersent */
 for(let i=0;i<22;i++){const an=R(0,PI*2),rr=R(40,150)*s,sz=R(8,18)*s,x=C.x+Math.cos(an)*C.w*.3,y=C.y+Math.sin(an)*C.h*.3,
  p=nEl("",x-sz/2,y-sz/2,sz,sz*.8,"background:radial-gradient(ellipse,#120a02 40%,transparent 42%);border:2px solid #120a02;border-radius:50%;z-index:70;opacity:0");
  done(p,nA(p,[{transform:"translate(0,0) scale(.3)",opacity:0},{opacity:1,offset:.3},{transform:`translate(${Math.cos(an)*rr}px,${Math.sin(an)*rr-30}px) scale(1.2) rotate(${R(-120,120)}deg)`,opacity:0}],{duration:R(800,1300),delay:R(0,400),easing:"ease-out"}))}
 e.animate([{transform:"none",filter:"none"},{transform:"scale(1.08)",filter:"brightness(1.8) drop-shadow(0 0 22px #ffb030)",offset:.4},{transform:"scale(1.03)",filter:"brightness(1.2) drop-shadow(0 0 10px #ffb030)",offset:.7},{transform:"none",filter:"none"}],{duration:1300,easing:"ease-in-out"});
 await sl(500);
 flash(C,"#ffd066",260*s,600);nRing(C,"#ffd066",3.4);nRing(C,"#ffffff",4.4);shakeScreen(7,500);tone(140,0,.5,"square",.15,50);
 await sl(900)}
async function aura(u){
 const e=uEl(u);if(!e)return;
 const C=ctr(e),s=SCL();
 tone(300,0,.4,"sine",.05,900);flash(C,"#ffd066",160*s,500);nRing(C,"#ffd066",2.6);sparksAt(C,10,50*s,"#ffd066",600);
 e.animate([{filter:"none"},{filter:"brightness(1.6) drop-shadow(0 0 16px #ffb030)",offset:.4},{filter:"none"}],{duration:800});
 await sl(850)}

const safe=f=>async(...a)=>{try{await f(...a)}catch(e){console.error("[lucci] animation",e)}};
Object.assign(NV,{
 luShigan:safe((u,v)=>shigan(u,v,1)),
 luBar:safe((u,v)=>shigan(u,v,CFG.barHits)),
 luRanky:safe(ranky),luRoku:safe(roku),
 luTekai:safe(tekai),luForm:safe(form),luAura:safe(aura)});
})();
