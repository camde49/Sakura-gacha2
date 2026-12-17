/* =====================================================================
   CHOPPER (PTS) — kit : Coup de sabot, Rumble Ball (4 « points » au hasard), Monster point, passifs et animations
   Chargé APRÈS permanent-kits.js / permanent-fx.js (voir la liste FILES de accounts.js).
   STATS : les stats générées d'après la rareté sont multipliées par STAT_MULT (voir « Réglages ») ; le bonus shiny, les niveaux et les étoiles restent appliqués.

   ATTAQUES
     Base      « Coup de sabot » : 40 % de l'Attaque sur 1 ennemi (animation NV.cpHoof : un petit coup de sabot)
     Avancée   « Rumble Ball » : SANS COOLDOWN, déclenche au hasard l'un des 4 points suivants (le changement d'illustration a lieu dans l'animation) :
        Heavy point    170 % de l'Attaque sur 1 ennemi — il fonce, l'attrape, saute et le jette au sol (NV.cpHeavy)
        Horn point     120 % de l'Attaque, 50 % de coup critique — 2 petits sauts en arrière puis il se jette sur la cible et la plante avec ses cornes (NV.cpHorn)
        Defense point  −60 % de dégâts reçus pendant 1 tour (NV.cpGuard)
        Kung Fu point  150 % de l'Attaque, 40 % de perforation — il charge et lance une rafale de coups (NV.cpKung)
     Ultime    « Monster point » : 300 % de l'Attaque sur tous les ennemis — il devient géant (nouvelle illustration) et balaie l'équipe adverse de la main (NV.cpMonster)
   PASSIFS « Rumble Ball »
     · forme de base : soigne toute l'équipe de 5 % de ses PV max à la fin de chaque tour
     · Heavy : ATQ et DÉF +30 % · Horn : vitesse +20 % et 10 % d'esquive · Defense : DÉF et DÉF SPÉ +30 % · Kung Fu : vitesse +50 %
       Le bonus (et l'illustration) dure jusqu'au début de son tour suivant ; il retrouve alors sa forme de base.
     · s'il a déjà utilisé son ultime et qu'il passe sous 30 % de PV (sans y être déjà), il relance Monster point automatiquement (sans consommer sa jauge)
   RÉGLAGES : tout est dans le bloc « Réglages » juste en dessous.
   FICHIERS À AJOUTER : assets/images/chopper-heavy.webp · chopper-horn.webp · chopper-guard.webp · chopper-kung.webp · chopper-monster.webp
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||!window.SOLO||typeof mkU0!="function")return;

/* ---------- Réglages ---------- */
const NAME="Chopper (PTS)",PID="pcp",
 BASE_PCT=40,                                        /* Coup de sabot */
 HEAVY_PCT=170,HEAVY_ST={atk:1.3,def:1.3},           /* Heavy point : dégâts, stats pendant la forme */
 HORN_PCT=120,HORN_CRIT=.5,HORN_ST={spd:1.2},HORN_DODGE=.1,
 GUARD_RD=.6,GUARD_ST={def:1.3,sdf:1.3},             /* Defense point : −60 % de dégâts reçus 1 tour */
 KUNG_PCT=150,KUNG_PEN=.4,KUNG_ST={spd:1.5},
 MONSTER_PCT=300,                                    /* Monster point : tous les ennemis */
 TEAM_HEAL=.05,                                      /* forme de base : soin d'équipe en fin de tour */
 AUTO_HP=.3;                                         /* seuil de PV du lancement automatique de l'ultime */
/* Stats adaptées au kit (coefficients sur les stats générées, 1 = inchangé) :
   · PV +25 % et DÉF +30 % : il soigne l'équipe en fin de tour, doit tenir longtemps et ses formes ajoutent de la défense ;
   · DÉF SPÉ +10 % : la magie passe mieux que le physique, mais il reste un peu protégé ;
   · ATQ +15 % : toutes ses attaques sont physiques et sa base ne fait que 40 % ;
   · ATQ SPÉ −50 % : inutilisée (aucune attaque spéciale) ;
   · vitesse +5 % : ses formes Horn (+20 %) et Kung Fu (+50 %) ajoutent déjà de la vitesse ;
   · ULT_COST : coût de l'ultime ×1,15 (300 % sur toute l'équipe adverse, relancé gratuitement sous 30 % de PV). */
/* +10 % sur toutes les stats par rapport à la base adaptée au kit, sans modifier les bonus de forme. */
const STAT_MULT={mh:1.43,atk:1.32,spa:.77,def:1.43,sdf:1.265,spd:1.21},ULT_COST=1.15;
const FORMS={heavy:HEAVY_ST,horn:HORN_ST,guard:GUARD_ST,kung:KUNG_ST,monster:{}};
const CLS={heavy:"cpHeavy",horn:"cpHorn",guard:"cpGuard",kung:"cpKung",monster:"cpMonster"};

/* ---------- Aides moteur ---------- */
const {AL,FO,live,rnd}=window.SOLO;
const P=p=>Math.round(p*.6),pc=x=>Math.round(x*100);
const inB=()=>typeof B!="undefined"&&!!B&&Array.isArray(B.P)&&Array.isArray(B.E);
const lg=s=>{if(inB()&&B.log)B.log.push(s)},Q=e=>{(B.fr=B.fr||[]).push(e)};
const isC=u=>!!(u&&u.cpA&&!u.isCl&&u.mv);
const ANIM=!!(window.SXH&&typeof nT=="function"&&typeof ctr=="function"&&typeof uEl=="function");
const V=n=>ANIM?{vfx:n,pre:1}:{};
const perm=(u,k,m)=>{u.fst=u.fst||{};u.fst[k]=(u.fst[k]||1)*m};

/* ---------- Textes ---------- */
const stTxt=o=>Object.entries(o).map(([k,m])=>({atk:"ATQ",def:"DÉF",sdf:"DÉF SPÉ",spd:"vitesse"}[k]+" +"+pc(m-1)+" %")).join(", ");
const DS0="Inflige "+BASE_PCT+" % de l’attaque<br>Un petit coup de sabot.";
const DS1="Sans cooldown. Déclenche au hasard :<br>• Heavy point : "+HEAVY_PCT+" % de l’attaque à 1 ennemi (il l’attrape et le jette au sol) · "+stTxt(HEAVY_ST)+"<br>• Horn point : "+HORN_PCT+" % de l’attaque, "+pc(HORN_CRIT)+" % de coup critique · "+stTxt(HORN_ST)+" et "+pc(HORN_DODGE)+" % d’esquive<br>• Defense point : −"+pc(GUARD_RD)+" % de dégâts reçus pendant 1 tour · "+stTxt(GUARD_ST)+"<br>• Kung Fu point : "+KUNG_PCT+" % de l’attaque, "+pc(KUNG_PEN)+" % de perforation · "+stTxt(KUNG_ST)+"<br>Le bonus dure jusqu’à son prochain tour.";
const DS2="Inflige "+MONSTER_PCT+" % de l’attaque à tous les ennemis<br>Il devient géant et balaie l’équipe adverse de la main.";
const PTXT="Son attaque avancée (Rumble Ball) n’a pas de cooldown : elle déclenche au hasard Heavy point ("+stTxt(HEAVY_ST)+"), Horn point ("+stTxt(HORN_ST)+", esquive +"+pc(HORN_DODGE)+" %), Defense point ("+stTxt(GUARD_ST)+") ou Kung Fu point ("+stTxt(KUNG_ST)+") jusqu’à son tour suivant. En forme de base : soigne toute l’équipe de "+pc(TEAM_HEAL)+" % à la fin du tour. S’il a déjà utilisé son ultime et passe sous "+pc(AUTO_HP)+" % de PV (sans y être déjà) : il relance Monster point automatiquement";
if(typeof PS!="undefined")PS[PID]=["Rumble Ball",PTXT];

/* ---------- Kit ---------- */
const ADV={
 heavy:()=>({k:1,t:"p",nm:"Heavy point",pw:P(HEAVY_PCT),cd:0,...V("cpHeavy"),ds:"Inflige "+HEAVY_PCT+" % de l’attaque"}),
 horn:()=>({k:1,t:"p",nm:"Horn point",pw:P(HORN_PCT),crit:HORN_CRIT,cd:0,...V("cpHorn"),ds:"Inflige "+HORN_PCT+" % de l’attaque avec "+pc(HORN_CRIT)+" % de coup critique"}),
 kung:()=>({k:1,t:"p",nm:"Kung Fu point",pw:P(KUNG_PCT),pen:KUNG_PEN,cd:0,...V("cpKung"),ds:"Inflige "+KUNG_PCT+" % de l’attaque avec "+pc(KUNG_PEN)+" % de perforation"}),
 guard:()=>({k:1,t:"s",nm:"Defense point",so:1,sup:1,self:1,pre:1,pk:"gen",rd:GUARD_RD,cd:0,...V("cpGuard"),ds:"Réduit ses dégâts reçus de "+pc(GUARD_RD)+" % pendant 1 tour"})};
const _mk=mkU0;
mkU0=function(){const u=_mk.apply(this,arguments);
 if(u&&u.n==NAME&&u.mv&&!u.cpA){u.cpA=1;u.ps=[PID];u.cpAbove=true;
  for(const [k,m] of Object.entries(STAT_MULT))if(u[k]>0){u[k]=Math.max(1,Math.round(u[k]*m));if(u.o&&u.o[k]>0)u.o[k]=u[k]}
  u.hp=u.mh;if(u.need>0&&u.need<1e8)u.need=Math.round(u.need*ULT_COST);
  u.mv[0]={k:0,t:"p",nm:"Coup de sabot",pw:P(BASE_PCT),...V("cpHoof"),ds:DS0};
  u.cpAdv={k:1,t:"p",nm:"Rumble Ball",pw:P(HEAVY_PCT),cd:0,...V("cpHeavy"),ds:DS1};
  u.mv[1]=u.cpAdv;
  u.mv[2]={k:2,t:"p",nm:"Monster point",pw:P(MONSTER_PCT),aoe:6,cpU:1,...V("cpMonster"),ds:DS2}}
 return u};

/* ---------- Formes ---------- */
function setForm(u,f){
 for(const [k,m] of Object.entries(u.cpM||{}))if(u.fst)u.fst[k]=(u.fst[k]||1)/m;
 u.cpM={};u.cpForm=f||null;
 if(f&&FORMS[f])for(const [k,m] of Object.entries(FORMS[f])){perm(u,k,m);u.cpM[k]=m}}
const NMS={heavy:"Heavy point",horn:"Horn point",guard:"Defense point",kung:"Kung Fu point",monster:"Monster point"};
function enter(u,f){setForm(u,f);u.cpRound=B.round||1;u.artO=CLS[f];
 const s=f=="horn"?stTxt(FORMS.horn)+", esquive +"+pc(HORN_DODGE)+" %":stTxt(FORMS[f]||{});
 u.fx="🦌 "+NMS[f];lg("🦌 "+u.n+" passe en "+NMS[f]+(s?" : "+s:""))}
function leave(u){setForm(u,null);delete u.artO}

/* esquive de Horn point */
if(typeof dgc=="function"){const _dgc=dgc;
 dgc=function(d){let v=_dgc.apply(this,arguments);if(d&&isC(d)&&d.cpForm=="horn")v+=HORN_DODGE;return Math.min(.85,v)}}
/* aucun cooldown sur l'attaque avancée */
if(typeof av=="function"){const _av=av;
 av=function(u){if(isC(u)&&u.cd>0)u.cd=0;return _av.apply(this,arguments)}}

/* Rumble Ball : un point au hasard ; Monster point : mémorise l'ultime et passe en forme géante */
if(typeof doAct=="function"){const _da=doAct;
 doAct=function(u,k,t){
  if(!isC(u)||!inB())return _da.apply(this,arguments);
  let f=null;u.cd=0;
  try{if(k==1){f=rnd(["heavy","horn","guard","kung"]);u.mv[1]=ADV[f]()}}catch(e){console.error("[chopper] choix",e)}
  const mv=u.mv[k],r=_da.call(this,u,k,t);
  try{if(f){u.mv[1]=u.cpAdv;u.cd=0;enter(u,f)}
   else if(mv&&mv.cpU){u.cpUlt=1;enter(u,"monster")}}
  catch(e){console.error("[chopper] forme",e)}
  return r}}

/* sous 30 % de PV après avoir utilisé l'ultime : Monster point automatique (une seule fois par passage sous le seuil) */
function watch(u){if(!isC(u)||u.hp<=0||!inB())return;
 const above=u.hp>=u.mh*AUTO_HP;
 if(u.cpAbove&&!above&&u.cpUlt&&!B.over&&u.mv[2]){const F=live(FO(u));
  if(F.length){lg("🦌 "+u.n+" passe sous "+pc(AUTO_HP)+" % de PV : il relance Monster point !");
   Q({u,k:3,t:rnd(F),txt:u.n+" : sous "+pc(AUTO_HP)+" % de PV, il utilise automatiquement son ultime",mvx:{...u.mv[2],k:3,cd:0,keepCh:1,auto:1}})}}
 u.cpAbove=above}
if(typeof hit=="function"){const _hit=hit;
 hit=function(a,d,mv){const r=_hit.apply(this,arguments);try{if(isC(d))watch(d)}catch(e){console.error("[chopper] seuil",e)}return r}}

/* fin de tour : forme de base → soigne toute l'équipe */
if(typeof kzTick=="function"){const _kt=kzTick;
 kzTick=function(){const b=B,r=_kt.apply(this,arguments);
  try{if(b&&B===b&&!b.over)for(const u of live([...b.P,...b.E])){if(!isC(u))continue;
   if(!u.cpForm){let tot=0;const got=[];
    for(const x of live(AL(u))){if(x.bld>0)continue;const h=Math.max(0,Math.min(x.mh-x.hp,Math.round(x.mh*TEAM_HEAL)));if(h>0){x.hp+=h;x.fx="💚+"+h;tot+=h;got.push(x)}}
    if(tot){lg("💚 "+u.n+" soigne son équipe de "+pc(TEAM_HEAL)+" % de ses PV (+"+tot+" PV en tout)");if(ANIM)Q({fn:()=>healFx(got)})}}
   watch(u)}}
  catch(e){console.error("[chopper] fin de tour",e)}
  return r}}
/* début de son tour : retour à la forme de base */
if(typeof duoCheck=="function"){const _dc=duoCheck;
 duoCheck=async function(b){const u=b&&b.cur;
  try{if(u&&isC(u)&&u.cpForm&&u.hp>0&&b.round>(u.cpRound||0)){leave(u);lg("🦌 "+u.n+" reprend sa forme normale");rb()}}catch(e){console.error("[chopper] retour",e)}
  return _dc.apply(this,arguments)}}

/* ---------- Illustrations (CSS) ---------- */
if(typeof document!="undefined"){const st=document.createElement("style");
 st.textContent=".cpHeavy{background-image:url(assets/images/chopper-heavy.webp);background-size:cover;background-position:center 12%}"+
 ".cpHorn{background-image:url(assets/images/chopper-horn.webp);background-size:cover;background-position:center}"+
 ".cpGuard{background-image:url(assets/images/chopper-guard.webp);background-size:cover;background-position:center}"+
 ".cpKung{background-image:url(assets/images/chopper-kung.webp);background-size:cover;background-position:center}"+
 ".cpMonster{background-image:url(assets/images/chopper-monster.webp);background-size:cover;background-position:center 8%}";
 document.head.appendChild(st)}

/* ---------- Animations (même principe que naruto-fx.js : Web Animations sur les vraies cartes + effets SXH) ---------- */
const X=window.SXH||{},hh=n=>typeof X[n]=="function"?X[n]:()=>{};
const flash=hh("flash"),shakeScr=hh("shakeScr"),hitS=hh("hitS"),swS=hh("swS"),snd=hh("snd"),nz=hh("nz"),glow=hh("glow"),bump=hh("bump"),
 burst=hh("burst"),sparks=hh("sparks"),smoke=hh("smoke"),shock=hh("shock"),ring=hh("ring"),gather=hh("gather"),pillar=hh("pillar"),circle=hh("circle");
const ORG="#ff9a2e",BLU="#7fd0ff",WHT="#ffffff",GRN="#5ef08a",SMK="rgba(245,245,245,.92)";
const R=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,p)=>a+(b-a)*p;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const tween=(ms,fn)=>new Promise(res=>{const t0=performance.now();const st=n=>{const p=Math.min(1,(n-t0)/ms);try{fn(p)}catch(e){}p<1?requestAnimationFrame(st):res()};requestAnimationFrame(st)});
const mk=()=>{const ids=[];return{at:(ms,fn)=>{ids.push(setTimeout(()=>{try{fn()}catch(e){console.error("[chopper]",e)}},ms))},clear:()=>ids.forEach(clearTimeout)}};
const hitFx=(T,col,n)=>{ring(T,col,2.2);burst(T,col,n||6,55);sparks(T,WHT,3,26);hitS()};
const puff=(T,n,sp,sz)=>smoke(T,SMK,n||8,sp||36,700,0,sz||40);
const flashEl=(e,col)=>{try{e&&e.animate([{filter:"brightness(2.4) drop-shadow(0 0 16px "+(col||ORG)+")"},{filter:"none"}],{duration:380})}catch(x){}};
function track(el,TL,pts){if(!el)return null;
 const kf=pts.map(p=>({offset:Math.max(0,Math.min(1,p[0]/TL)),transform:"translate("+p[1].toFixed(1)+"px,"+p[2].toFixed(1)+"px) rotate("+(p[3]||0).toFixed(1)+"deg) scale("+(p[4]||1).toFixed(3)+")",easing:p[5]||"ease-in-out"}));
 if(kf[0].offset>0)kf.unshift({offset:0,transform:"none",easing:"linear"});
 kf[kf.length-1].offset=1;
 try{return el.animate(kf,{duration:TL*1000,easing:"linear",fill:"forwards"})}catch(e){return null}}
function cut(T,ang,len,col,w,ms){const d=document.createElement("div");
 d.style.cssText="position:fixed;left:"+(T.x-len/2)+"px;top:"+(T.y-w/2)+"px;width:"+len+"px;height:"+w+"px;border-radius:"+w+"px;pointer-events:none;z-index:9450;background:linear-gradient(90deg,rgba(255,255,255,0),"+col+" 25%,#fff 50%,"+col+" 75%,rgba(255,255,255,0));box-shadow:0 0 12px "+col+";transform-origin:50% 50%";
 document.body.appendChild(d);
 try{d.animate([{transform:"rotate("+ang+"deg) scaleX(0)",opacity:1},{transform:"rotate("+ang+"deg) scaleX(1)",opacity:1,offset:.35},{transform:"rotate("+ang+"deg) scaleX(1)",opacity:0}],{duration:ms,easing:"ease-out",fill:"forwards"}).finished.catch(()=>{}).then(()=>d.remove())}catch(e){d.remove()}}
function ctx(u,v){const o=nT(u,v);if(!o||!o.a)return null;const el=o.ts&&o.ts[0]||null,T0=el?ctr(el):null;
 return{a:o.a,A:o.A,ts:o.ts||[],el,T0,Tg:T0?{x:T0.x,y:T0.y}:null,W:innerWidth,H:innerHeight,sgn:T0?(Math.sign(T0.x-o.A.x)||1):1}}
/* changement d'illustration avec un petit effet visuel (fumée + éclat) */
function morph(a,A,cls,big){
 puff(A,big?16:9,big?70:44,big?80:50);flash("#fff6d0",big?.4:.3);glow(a,"#ffd9a0",600);swS();snd(300,.3,"triangle",.06,100);nz(.3,.1);
 const ca=a.querySelector(":scope > i.ca")||a.querySelector(".ca");if(ca)ca.className="ca "+cls}
async function healFx(list){try{for(const x of list){const e=uEl(x);if(!e)continue;const T=ctr(e);flashEl(e,GRN);burst(T,"#7dff9b",6,40)}await wait(450)}catch(e){console.error("[chopper] soin",e)}}

if(ANIM){

/* ---------- Coup de sabot ---------- */
NV.cpHoof=async function(u,v){const c=ctx(u,v);if(!c||!c.el)return;
 const{a,A,el,T0,Tg,sgn}=c,TL=1.0,S=mk(),an=[];
 const P1={x:Tg.x-sgn*T0.w*.75,y:Tg.y+T0.h*.1},p1={x:P1.x-A.x,y:P1.y-A.y},z=a.style.zIndex;a.style.zIndex=10;
 try{
  an.push(track(a,TL,[[0,0,0,0,1,"ease-out"],[.3,p1.x,p1.y,sgn*6,1.03,"linear"],[.4,p1.x+sgn*14,p1.y-6,-sgn*20,1.05,"ease-out"],[.52,p1.x,p1.y,0,1.03,"ease-in-out"],[TL,0,0,0,1]]));
  swS();S.at(380,()=>{hitFx(Tg,WHT,3);flashEl(el);bump(el,sgn*8,-2,120);snd(150,.15,"square",.1,70)});
  await wait(TL*1000+40)}
 catch(e){console.error("[chopper] sabot",e)}
 finally{S.clear();an.forEach(x=>{try{x&&x.cancel()}catch(e){}});a.style.zIndex=z}};

/* ---------- Heavy point : il fonce, attrape l'ennemi, saute et le jette au sol ---------- */
NV.cpHeavy=async function(u,v){const c=ctx(u,v);if(!c||!c.el)return;
 const{a,A,el,T0,Tg,H,sgn}=c,TL=2.8,S=mk(),an=[],up=Math.min(H*.3,Math.max(120,T0.h*1.1));
 const P1={x:Tg.x-sgn*T0.w*.85,y:Tg.y+T0.h*.08},J={x:Tg.x-sgn*T0.w*.3,y:Tg.y-up},K={x:Tg.x-sgn*T0.w*.35,y:Tg.y-T0.h*.4},G={x:Tg.x,y:Tg.y+T0.h*.4};
 const hold=p=>({x:p.x+sgn*T0.w*.5,y:p.y-T0.h*.05}),relA=p=>({x:p.x-A.x,y:p.y-A.y}),relT=p=>({x:p.x-Tg.x,y:p.y-Tg.y});
 const p1=relA(P1),pj=relA(J),pk=relA(K),h1=relT(hold(P1)),hj=relT(hold(J)),z=a.style.zIndex;a.style.zIndex=10;
 try{
  an.push(track(a,TL,[[0,0,0,0,1,"linear"],[.5,0,0,0,1.12,"ease-in"],[.95,p1.x,p1.y,sgn*10,1.12,"linear"],[1.05,p1.x,p1.y,sgn*6,1.12,"ease-out"],[1.55,pj.x,pj.y,-sgn*14,1.14,"ease-in"],
   [1.75,pk.x,pk.y,sgn*30,1.14,"ease-out"],[1.95,pk.x+sgn*6,pk.y-4,sgn*10,1.1,"ease-in-out"],[TL,0,0,0,1]]));
  an.push(track(el,TL,[[0,0,0,0,1,"linear"],[.95,0,0,0,1,"ease-out"],[1.1,h1.x,h1.y,sgn*10,1,"ease-out"],[1.55,hj.x,hj.y,sgn*40,1,"ease-in"],[1.75,0,0,sgn*360,1,"ease-out"],
   [1.88,0,-18,sgn*360,1,"ease-in"],[2.0,0,0,sgn*360,1,"linear"],[TL,0,0,sgn*360,1]]));
  S.at(100,()=>morph(a,A,CLS.heavy));
  S.at(600,()=>{swS();snd(180,.4,"sawtooth",.05,800)});
  S.at(950,()=>{hitFx({x:Tg.x,y:Tg.y},ORG,6);flashEl(el);snd(140,.2,"square",.1,60)});
  S.at(1050,()=>{puff({x:P1.x,y:P1.y+A.h*.35},6,34,38);swS()});
  S.at(1750,()=>{shock(G,ORG,380,700);ring(G,WHT,4);burst(G,ORG,18,130);puff(G,8,56,50);flash(WHT,.4);flashEl(el);shakeScr(2);hitS();nz(.7,.3);snd(60,.7,"sine",.35,25)});
  await wait(TL*1000+60)}
 catch(e){console.error("[chopper] heavy",e)}
 finally{S.clear();an.forEach(x=>{try{x&&x.cancel()}catch(e){}});a.style.zIndex=z}};

/* ---------- Horn point : 2 petits sauts en arrière, puis il se jette sur la cible et la plante avec ses cornes ---------- */
NV.cpHorn=async function(u,v){const c=ctx(u,v);if(!c||!c.el)return;
 const{a,A,el,T0,Tg,W,H,sgn}=c,TL=3.4,S=mk(),an=[],d=Math.max(A.w*.55,60),up=Math.min(H*.2,Math.max(70,T0.h*.6));
 const cx=x=>Math.max(A.w*.5,Math.min(W-A.w*.5,x));
 const B1={x:cx(A.x-sgn*d)-A.x,y:0},B2={x:cx(A.x-sgn*2*d)-A.x,y:0};
 const L={x:Tg.x-sgn*T0.w*.35,y:Tg.y+T0.h*.05},mid={x:(B2.x+A.x+L.x)/2,y:Math.min(A.y,L.y)-up},rel=p=>({x:p.x-A.x,y:p.y-A.y}),pl=rel(L),pm=rel(mid),G={x:Tg.x,y:Tg.y};
 const z=a.style.zIndex;a.style.zIndex=10;
 try{
  an.push(track(a,TL,[[0,0,0,0,1,"linear"],[.5,0,0,0,1.1,"ease-out"],[.7,B1.x*.5,-34,-sgn*8,1.1,"ease-in"],[.85,B1.x,0,0,1.1,"linear"],[.95,B1.x,0,0,1.1,"ease-out"],
   [1.15,(B1.x+B2.x)/2,-34,-sgn*8,1.1,"ease-in"],[1.3,B2.x,0,0,1.1,"linear"],[1.5,B2.x,6,-sgn*10,1.1,"ease-out"],[1.75,pm.x,pm.y,sgn*25,1.12,"ease-in"],[2.0,pl.x,pl.y,sgn*50,1.12,"linear"],
   [2.5,pl.x+sgn*3,pl.y-3,sgn*46,1.12,"ease-in-out"],[TL,0,0,0,1]]));
  an.push(track(el,TL,[[0,0,0,0,1,"linear"],[2.0,0,0,0,1,"ease-out"],[2.15,-sgn*8,-46,-sgn*14,1,"linear"],[2.55,-sgn*8,-46,-sgn*14,1,"ease-in"],[2.75,0,0,0,1,"ease-out"],[2.9,0,-10,0,1,"ease-in"],[3.0,0,0,0,1,"linear"],[TL,0,0,0,1]]));
  S.at(100,()=>morph(a,A,CLS.horn));
  S.at(850,()=>{puff({x:A.x+B1.x,y:A.y+A.h*.35},5,30,34);swS()});
  S.at(1300,()=>{puff({x:A.x+B2.x,y:A.y+A.h*.35},5,30,34);swS()});
  S.at(1450,()=>{glow(a,ORG,500);gather({x:A.x+B2.x,y:A.y},ORG,8,50,400);snd(200,.3,"sawtooth",.05,700)});
  S.at(1700,()=>swS());
  S.at(2000,()=>{hitFx(G,"#ff3a1a",12);shock(G,"#ff3a1a",360,700);ring(G,WHT,4.2);burst(G,ORG,16,120);sparks(G,WHT,8,56);flash("#ff5a3a",.45);flashEl(el,"#ff3a1a");shakeScr(1.8);nz(.6,.3);snd(80,.6,"sine",.3,28);snd(700,.2,"sawtooth",.1,120)});
  await wait(TL*1000+60)}
 catch(e){console.error("[chopper] horn",e)}
 finally{S.clear();an.forEach(x=>{try{x&&x.cancel()}catch(e){}});a.style.zIndex=z}};

/* ---------- Defense point : il se gonfle et se protège ---------- */
NV.cpGuard=async function(u,v){const c=ctx(u,v);if(!c)return;
 const{a,A}=c,TL=1.9,S=mk(),an=[],aura=document.createElement("div");
 aura.style.cssText="position:fixed;left:"+(A.x-A.w)+"px;top:"+(A.y-A.h*.9)+"px;width:"+A.w*2+"px;height:"+A.h*1.8+"px;border-radius:50%;pointer-events:none;z-index:9300;opacity:0;mix-blend-mode:screen;background:radial-gradient(circle,rgba(150,215,255,.75) 0,rgba(90,160,255,.4) 45%,rgba(60,120,255,0) 72%)";
 document.body.appendChild(aura);
 try{
  an.push(track(a,TL,[[0,0,0,0,1,"ease-in-out"],[.3,0,0,0,1.25,"ease-in-out"],[.6,0,0,0,1.12,"ease-in-out"],[.9,0,0,0,1.22,"ease-in-out"],[1.2,0,0,0,1.14,"ease-in-out"],[TL,0,0,0,1]]));
  try{aura.animate([{opacity:0,transform:"scale(.5)"},{opacity:1,transform:"scale(1)",offset:.3},{opacity:.8,transform:"scale(1.08)",offset:.7},{opacity:0,transform:"scale(1.2)"}],{duration:1500,delay:200,fill:"forwards"})}catch(e){}
  S.at(80,()=>morph(a,A,CLS.guard));
  S.at(450,()=>{ring(A,BLU,3.2);circle(A,BLU,A.w*1.6,900,{flat:1});glow(a,BLU,1100);snd(300,.5,"sine",.08,700)});
  S.at(900,()=>{ring(A,"#dff6ff",2.4);sparks(A,"#dff6ff",6,50)});
  await wait(TL*1000+60)}
 catch(e){console.error("[chopper] defense",e)}
 finally{S.clear();an.forEach(x=>{try{x&&x.cancel()}catch(e){}});aura.remove()}};

/* ---------- Kung Fu point : il charge l'ennemi et lui met une rafale de coups ---------- */
NV.cpKung=async function(u,v){const c=ctx(u,v);if(!c||!c.el)return;
 const{a,A,el,T0,Tg,sgn}=c,TL=3.0,S=mk(),an=[];
 const P1={x:Tg.x-sgn*T0.w*.8,y:Tg.y+T0.h*.05},p1={x:P1.x-A.x,y:P1.y-A.y},z=a.style.zIndex;a.style.zIndex=10;
 const pts=[[0,0,0,0,1,"linear"],[.5,0,0,0,1.1,"ease-in"],[.95,p1.x,p1.y,sgn*8,1.1,"linear"]];
 for(let i=0;i<8;i++){const t=1.0+i*.12,f=i%2==0;pts.push([t,p1.x+sgn*(f?18:-4),p1.y+(f?-6:6),sgn*(f?16:-6),1.12,"linear"])}
 pts.push([2.0,p1.x+sgn*26,p1.y-8,sgn*24,1.14,"ease-out"],[2.3,p1.x,p1.y,0,1.1,"ease-in-out"],[TL,0,0,0,1]);
 try{
  an.push(track(a,TL,pts));
  an.push(track(el,TL,[[0,0,0,0,1,"linear"],[2.0,0,0,0,1,"ease-out"],[2.25,sgn*60,-16,sgn*18,1,"ease-in-out"],[2.6,0,0,0,1,"linear"],[TL,0,0,0,1]]));
  S.at(100,()=>morph(a,A,CLS.kung));
  S.at(600,()=>{swS();snd(220,.4,"sawtooth",.05,900)});
  for(let i=0;i<8;i++)S.at(1000+i*120,()=>{const q={x:Tg.x+R(-.25,.25)*T0.w,y:Tg.y+R(-.25,.25)*T0.h};
   cut(q,R(-40,40),T0.w*R(.7,1.1),i%2?"#ffe29a":WHT,6,200);sparks(q,WHT,3,30);ring(q,ORG,1.6);hitS();bump(el,sgn*5,0,80)});
  S.at(2000,()=>{hitFx(Tg,ORG,14);shock(Tg,ORG,340,640);ring(Tg,WHT,4);burst(Tg,"#ffe29a",18,120);flash(WHT,.45);flashEl(el);shakeScr(2);nz(.6,.3);snd(70,.6,"sine",.3,28)});
  await wait(TL*1000+60)}
 catch(e){console.error("[chopper] kung fu",e)}
 finally{S.clear();an.forEach(x=>{try{x&&x.cancel()}catch(e){}});a.style.zIndex=z}};

/* ---------- Monster point : il devient géant, nouvelle illustration, puis balaie l'équipe adverse de la main ---------- */
NV.cpMonster=async function(u,v){const c=ctx(u,v);if(!c||!c.ts.length)return;
 const{a,A,ts,W,H}=c,TL=4.4,S=mk(),an=[],z=a.style.zIndex;a.style.zIndex=10;
 const cs=ts.map(e=>({e,T:ctr(e)})),xs=cs.map(o=>o.T.x),minX=Math.min(...xs),maxX=Math.max(...xs),my=cs.reduce((s,o)=>s+o.T.y,0)/cs.length;
 const dir=Math.random()<.5?1:-1,x0=dir>0?minX-240:maxX+240,x1=dir>0?maxX+240:minX-240,dur=1000;
 const lift=Math.max(-A.h*.4,A.h*.95+8-A.y),hand=document.createElement("div");
 hand.textContent="🤚";
 hand.style.cssText="position:fixed;left:0;top:0;font-size:260px;line-height:1;pointer-events:none;z-index:9460;opacity:0;filter:sepia(.9) saturate(2.4) hue-rotate(-18deg) drop-shadow(0 0 12px #000);transform-origin:50% 50%";
 document.body.appendChild(hand);
 const d=dim("rgba(10,10,30,.45)",.5,300);
 try{
  an.push(track(a,TL,[[0,0,0,0,1,"ease-out"],[.9,0,lift,0,1.9,"linear"],[1.4,0,lift,-dir*6,1.9,"ease-in-out"],[1.5,0,lift,dir*10,1.9,"linear"],[2.6,0,lift,dir*10,1.9,"ease-in-out"],[3.3,0,lift,0,1.9,"ease-in"],[TL,0,0,0,1]]));
  /* 0 → 0,9 s : il grandit et change d'illustration */
  S.at(100,()=>{morph(a,A,CLS.monster,true);shakeScr(1.6);snd(60,.9,"sawtooth",.1,300)});
  S.at(500,()=>{shock(A,ORG,520,900);ring(A,WHT,5);pillar(A,"#ffd9a0",A.w*1.4,H*.7,800)});
  /* 1,5 → 2,5 s : la main géante balaie l'équipe adverse */
  S.at(1450,()=>{swS();snd(120,.8,"sawtooth",.08,400);nz(.7,.2);tween(dur,p=>{const e=p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2,x=lerp(x0,x1,e);
    hand.style.opacity=String(Math.min(1,p*6)*Math.min(1,(1-p)*6));
    hand.style.transform="translate("+(x-130).toFixed(1)+"px,"+(my-130+Math.sin(p*Math.PI)*-40).toFixed(1)+"px) rotate("+(dir*(-25+p*50)).toFixed(1)+"deg) scaleX("+dir+")";
    if(Math.random()<.35)puff({x,y:my+90},2,20,40)})});
  cs.forEach(o=>{const f=Math.max(0,Math.min(1,(o.T.x-x0)/(x1-x0))),tm=1450+f*dur+120;
   S.at(tm,()=>{hitFx(o.T,ORG,12);shock(o.T,ORG,300,600);ring(o.T,WHT,3.6);burst(o.T,"#ffd9a0",12,100);flashEl(o.e);bump(o.e,dir*80,-14,320);shakeScr(1.4);nz(.5,.25);snd(70,.5,"sine",.3,28)})});
  await wait(TL*1000+60)}
 catch(e){console.error("[chopper] monster",e)}
 finally{S.clear();an.forEach(x=>{try{x&&x.cancel()}catch(e){}});hand.remove();a.style.zIndex=z;try{await d.off(260)}catch(e){}}};

}/* fin ANIM */
const dim=typeof X.dim=="function"?X.dim:()=>({off:()=>Promise.resolve()});
})();
