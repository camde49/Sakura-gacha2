/* =====================================================================
   NARUTO UZUMAKI (UR, booster Permanent « PTS ») — kit : attaque de base, attaque avancée, passif, clones et animations
   Chargé APRÈS js/items/permanent-fx.js (voir la liste FILES de accounts.js) : les enveloppes mkU0 / hit / doAct / av / ko / kzInit / kzTick / render
   de ce fichier passent donc par-dessus celles de rasengan-fx.js, permanent-kits.js et sasuke-fx.js.
   L'ultime « Rasengan » (rasengan-fx.js) n'est pas touché. Les attaques de base / avancée générées automatiquement sont remplacées ici.

   ATTAQUES
     Base      « Clone combo » : 2 coups de 60 % de l'Attaque sur 1 ennemi
               Animation NV.nrCombo : il passe devant la carte adverse, crée un clone (petit nuage de fumée) qui la propulse en l'air d'un coup montant,
               puis l'original saute et lui met un coup de pied vers le sol ; le clone disparaît ensuite dans la fumée.
     Avancée   « Clone throw » : 3 coups de 80 % de l'Attaque sur 1 ennemi
               Animation NV.nrThrow : il crée 3 clones et les jette un par un sur la cible ; chaque clone disparaît dans un nuage de fumée après avoir touché.
     Avancée   « 2k Barrage » (remplace « Clone throw » tant qu'il y a 3 clones sur le terrain) : 300 % de l'Attaque sur 1 ennemi
               Animation NV.nrBarrage : Naruto et ses 3 vrais clones frappent ensemble et envoient la cible en l'air, des dizaines de clones se ruent
               sur elle de tous les côtés, puis Naruto et 1 clone sautent et lui mettent un énorme uppercut.
   PASSIF « Ninja aux mille clones »
     · Sasuke dans l'équipe (au début du combat) : toutes les stats +50 %
     · à la fin de chaque tour : 1 clone (1 PV, attaque de base uniquement, 3 au maximum) ; chaque clone a 20 % de chances d'attirer une attaque
       qui visait Naruto (CLONE_DECOY) ; les clones disparaissent si Naruto meurt
     · 3 clones sur le terrain : « Clone throw » devient « 2k Barrage » (et redevient « Clone throw » dès qu'il en reste moins de 3)
   RÉGLAGES : tout est dans le bloc « Réglages » juste en dessous (pourcentages, nombre de clones, chance de leurre, bonus Sasuke, stats).
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||!NV||typeof mkU0!="function")return;

/* ---------- Réglages ---------- */
const NAME="Naruto Uzumaki",SASUKE="Sasuke Uchiha",PID="pnr",
 VFX0="nrCombo",VFX1="nrThrow",VFX2="nrBarrage",VFXC="nrCloneHit",
 COMBO_PCT=60,COMBO_HITS=2,                 /* Clone combo : 2 × 60 % */
 THROW_PCT=80,THROW_HITS=3,                 /* Clone throw : 3 × 80 % (1 clone lancé par coup) */
 BARRAGE_PCT=300,                           /* 2k Barrage : 300 % en 1 coup */
 CLONES_MAX=3,                              /* clones maximum = clones nécessaires pour le 2k Barrage */
 CLONE_DECOY=.2,                            /* chance (par clone) d'attirer une attaque visant Naruto */
 DECOY_ALLIES=false,                        /* true : les clones peuvent aussi attirer les attaques visant les alliés de Naruto */
 MAX_UNITS=8,                               /* nombre maximum de cartes (vivantes) d'un camp ; l'interface passe à la ligne après 4 cartes */
 BARRAGE_CONSUMES_CLONES=false,             /* true : les 3 clones disparaissent après le 2k Barrage */
 SASUKE_MULT=1.5,                           /* Sasuke dans l'équipe : toutes les stats ×1,5 */
 STAT_MULT={mh:1,atk:1,spa:1,def:1,sdf:1,spd:1};   /* multiplicateurs des stats générées de la carte (1 = inchangé) */

/* ---------- Aides moteur ---------- */
const SO=window.SOLO||{},STKs=SO.STK||["atk","spa","def","sdf","spd"];
const P=p=>Math.round(p*.6),pc=x=>Math.round(x*100);              /* 100 % de l'attaque = pw 60 */
const inB=()=>typeof B!="undefined"&&!!B&&Array.isArray(B.P)&&Array.isArray(B.E);
const AL=u=>u.side=="p"?B.P:B.E;
const live=a=>a.filter(x=>x&&x.hp>0),rnd=a=>a[Math.floor(Math.random()*a.length)];
const Q=e=>{(B.fr=B.fr||[]).push(e)},lg=s=>{if(inB()&&B.log)B.log.push(s)};
const perm=(u,k,m)=>{u.fst=u.fst||{};u.fst[k]=(u.fst[k]||1)*m},permAll=(u,m)=>STKs.forEach(k=>perm(u,k,m));
const isN=u=>!!(u&&u.nrA&&!u.isCl&&u.mv);                        /* le vrai Naruto (pas un clone) */
const clones=u=>AL(u).filter(x=>x&&x.clo===u&&x.isCl&&x.hp>0);
const fxN=(n,...a)=>{try{return window.PFX&&PFX[n]?Promise.resolve(PFX[n](...a)):Promise.resolve()}catch(e){console.error(e);return Promise.resolve()}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));

/* ---------- Textes ---------- */
const DS0="Inflige "+COMBO_HITS+" coups de "+COMBO_PCT+" % de son Attaque à 1 ennemi ("+COMBO_HITS*COMBO_PCT+" % en tout)<br>Il crée un clone qui propulse la cible en l’air, puis saute et l’écrase au sol d’un coup de pied.";
const DS1="Inflige "+THROW_HITS+" coups de "+THROW_PCT+" % de son Attaque à 1 ennemi ("+THROW_HITS*THROW_PCT+" % en tout)<br>Il crée "+THROW_HITS+" clones et les jette un par un sur la cible.<br>Avec "+CLONES_MAX+" clones sur le terrain, cette attaque devient « 2k Barrage ».";
const DS2="Inflige "+BARRAGE_PCT+" % de son Attaque à 1 ennemi<br>Naruto et ses "+CLONES_MAX+" clones frappent en même temps et envoient la cible en l’air, des dizaines de clones se ruent sur elle, puis Naruto et un clone la frappent d’un énorme uppercut.";
const PTXT="Avec Sasuke dans l’équipe : toutes ses stats +"+pc(SASUKE_MULT-1)+" %. À la fin de chaque tour, crée 1 clone (1 PV, attaque de base uniquement, "+CLONES_MAX+" au maximum) ; chaque clone a "+pc(CLONE_DECOY)+" % de chances d’attirer une attaque visant Naruto. Avec "+CLONES_MAX+" clones sur le terrain, « Clone throw » devient « 2k Barrage »";

const ANIM=!!(window.SXH&&typeof nT=="function"&&typeof ctr=="function"&&typeof uEl=="function");

/* ---------- 1) Kit : base, avancée (2 formes), passif ---------- */
const mkU0prev=mkU0;
mkU0=function(c,side,sh){
 const u=mkU0prev.apply(this,arguments);
 if(u&&u.n==NAME&&u.mv&&u.mv[0]&&u.mv[1]&&!u.nrA){u.nrA=1;
  /* stats adaptées au kit (multiplicateurs ci-dessus, 1 = stats générées telles quelles) */
  for(const k of Object.keys(STAT_MULT)){const m=STAT_MULT[k];if(m!==1&&u[k]>0){u[k]=Math.max(1,Math.round(u[k]*m));if(u.o&&u.o[k]>0)u.o[k]=u[k]}}
  if(STAT_MULT.mh!==1)u.hp=u.mh;
  const V=(n)=>ANIM?{vfx:n,pre:1}:{};
  /* base : Clone combo */
  Object.assign(u.mv[0],{nm:"Clone combo",t:"p",pw:P(COMBO_PCT),hits:COMBO_HITS,aoe:0,ds:DS0},V(VFX0));delete u.mv[0].two;
  /* avancée : Clone throw, ou 2k Barrage quand il y a 3 clones (échangées par sync) */
  const b1=u.mv[1];
  u.nrCT={...b1,nm:"Clone throw",t:"p",pw:P(THROW_PCT),hits:THROW_HITS,aoe:0,ds:DS1,...V(VFX1)};delete u.nrCT.two;
  u.nrBR={...b1,nm:"2k Barrage",t:"p",pw:P(BARRAGE_PCT),aoe:0,ds:DS2,...V(VFX2)};delete u.nrBR.hits;delete u.nrBR.two;
  u.mv[1]=u.nrCT;
  if(typeof PS!="undefined")PS[PID]=["Ninja aux mille clones",PTXT];
  u.ps=[PID]}
 return u};

/* « Clone throw » ↔ « 2k Barrage » selon le nombre de clones vivants */
function sync(u){if(!isN(u)||!inB()||!u.nrCT||!u.nrBR||!u.side)return;
 const want=clones(u).length>=CLONES_MAX?u.nrBR:u.nrCT;
 if(u.mv[1]!==want)u.mv[1]=want}
if(typeof av=="function"){const _av=av;
 av=function(u){try{sync(u)}catch(e){}return _av.apply(this,arguments)}}
if(typeof render=="function"){const _r=render;
 render=function(){try{if(inB())for(const x of[...B.P,...B.E])sync(x)}catch(e){}return _r.apply(this,arguments)}}
if(typeof doAct=="function"){const _da=doAct;
 doAct=function(u,k,t){
  try{sync(u)}catch(e){}
  const mv=u&&u.mv&&u.mv[k],r=_da.apply(this,arguments);
  try{if(BARRAGE_CONSUMES_CLONES&&mv&&isN(u)&&mv===u.nrBR)for(const c of clones(u)){c.hp=0;c.dead=1;c.rmv=1;lg("💨 Un clone de "+u.n+" disparaît")}}
  catch(e){console.error("[naruto-fx] barrage",e)}
  return r}}

/* ---------- 2) Clones ---------- */
function mkClone(s){
 const c=mkU(POOL.find(z=>z.n==s.n),s.side,s.sh);
 c.mh=c.hp=1;["atk","spa","def","sdf","spd"].forEach(q=>c[q]=s[q]);
 const m0={...s.mv[0]};if(ANIM)m0.vfx=VFXC;
 c.mv=[m0];c.ps=[];c.need=1e9;c.ch=0;c.cd=9999;
 c.clo=s;c.owner=s;c.isCl=1;c.fbf=[];c.fst=s.fst?{...s.fst}:null;
 AL(s).push(c);if(B.order)B.order.push(c);return c}

async function spawn(o){const b=B;if(!inB()||b.over||!o||o.hp<=0)return;
 if(clones(o).length>=CLONES_MAX||live(AL(o)).length>=MAX_UNITS)return;
 const c=mkClone(o),n=clones(o).length;
 lg("💨 "+o.n+" crée un clone ("+n+"/"+CLONES_MAX+")"+(n>=CLONES_MAX?" · « Clone throw » devient « 2k Barrage »":""));
 rb();await spawnFx(c);if(B===b)rb()}

/* début du combat : Sasuke dans l'équipe → toutes les stats +50 % */
if(typeof kzInit=="function"){const _ki=kzInit;
 kzInit=function(b){const r=_ki.apply(this,arguments);
  try{for(const A of[b.P,b.E])for(const u of[...A]){if(!isN(u))continue;
   if(A.some(z=>z!==u&&z.n==SASUKE&&!z.isCl)){permAll(u,SASUKE_MULT);u.fx="+"+pc(SASUKE_MULT-1)+" %";
    b.log&&b.log.push("🍥 "+u.n+" : Sasuke est dans l’équipe, toutes ses stats +"+pc(SASUKE_MULT-1)+" %")}}}
  catch(e){console.error("[naruto-fx] sasuke",e)}
  return r}}

/* fin de chaque tour : 1 clone de plus (3 au maximum) */
if(typeof kzTick=="function"){const _kt=kzTick;
 kzTick=function(){const b=B,r=_kt.apply(this,arguments);
  try{if(b&&B===b&&!b.over)for(const u of live([...b.P,...b.E])){if(!isN(u))continue;
   if(clones(u).length<CLONES_MAX&&live(AL(u)).length<MAX_UNITS){const o=u;Q({fn:()=>spawn(o)})}}}
  catch(e){console.error("[naruto-fx] clone",e)}
  return r}}

/* un clone attire une attaque visant Naruto (chance par clone) */
if(typeof hit=="function"){const _hit=hit;
 hit=function(a,d,mv){
  try{if(inB()&&d&&d.hp>0&&!d.isCl&&mv&&!mv.noCl&&!(mv.aoe>0)&&a&&a.side!==d.side){
   const cl=live(AL(d)).filter(x=>x.isCl&&x.clo&&x.clo.nrA&&(DECOY_ALLIES||x.clo===d));
   for(const c of cl){if(Math.random()<CLONE_DECOY){const d0=d;lg("💨 Un clone de "+c.clo.n+" attire l’attaque de "+a.n+" !");Q({fn:()=>fxN("intercept",c,d0)});d=c;break}}}}
  catch(e){console.error("[naruto-fx] leurre",e)}
  return _hit.call(this,a,d,mv)}}

/* Naruto meurt : ses clones disparaissent */
if(typeof ko=="function"){const _ko=ko;
 ko=function(x){const was=x&&x.dead,r=_ko.apply(this,arguments);
  try{if(x&&!was&&x.dead&&x.nrA&&!x.isCl&&inB())for(const c of AL(x))if(c.clo===x&&c.hp>0){c.hp=0;c.dead=1;c.rmv=1;lg("💨 Un clone de "+x.n+" disparaît")}}
  catch(e){console.error("[naruto-fx] ko",e)}
  return r}}

/* fiche de statut : « Clone de Naruto » (permanent-kits.js écrit « Clone de Sakura ») */
if(typeof stx=="function"){const _stx=stx;
 stx=function(u){let h=_stx.apply(this,arguments);
  try{if(u&&u.isCl&&u.clo&&u.clo.n==NAME&&typeof h=="string")h=h.replace("Clone de Sakura (1 PV)","Clone de Naruto (1 PV)")}catch(e){}
  return h}}

/* ---------- 3) Animations (dessinées en CSS / canvas-free, comme permanent-fx.js ; l'illustration des cartes n'est jamais redessinée) ---------- */
const X=window.SXH||{},h=n=>typeof X[n]=="function"?X[n]:()=>{};
const flash=h("flash"),shakeScr=h("shakeScr"),hitS=h("hitS"),swS=h("swS"),snd=h("snd"),nz=h("nz"),glow=h("glow"),bump=h("bump"),
 burst=h("burst"),sparks=h("sparks"),smoke=h("smoke"),shock=h("shock"),ring=h("ring"),gather=h("gather"),glowDisc=h("glowDisc"),pillar=h("pillar"),circle=h("circle");
const dim=typeof X.dim=="function"?X.dim:()=>({off:()=>Promise.resolve()});
const ORG="#ff9a2e",BLU="#4ac0ff",WHT="#ffffff",SMK="rgba(245,245,245,.92)";
const R=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,p)=>a+(b-a)*p,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
const lo=()=>!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
const N=n=>Math.max(1,Math.round(n*(lo()?.5:innerWidth<600?.7:1)));
const tween=(ms,fn)=>new Promise(res=>{const t0=performance.now();const st=n=>{const p=Math.min(1,(n-t0)/ms);try{fn(p)}catch(e){}p<1?requestAnimationFrame(st):res()};requestAnimationFrame(st)});
const mk=()=>{const ids=[];return{at:(ms,fn)=>{ids.push(setTimeout(()=>{try{fn()}catch(e){console.error("[naruto-fx]",e)}},ms))},clear:()=>ids.forEach(clearTimeout)}};
const hitFx=(T,col,n)=>{ring(T,col,2.2);burst(T,col,n||6,55);sparks(T,WHT,3,26);hitS()};
const puff=(T,n,sp,sz)=>smoke(T,SMK,n||8,sp||36,700,0,sz||40);
const flashEl=(e,col)=>{try{e&&e.animate([{filter:"brightness(2.6) drop-shadow(0 0 16px "+(col||ORG)+")"},{filter:"none"}],{duration:380})}catch(x){}};

/* mouvement d'un élément réel : pts = [temps(s), x, y, rotation(°), échelle, easing vers le point suivant] ; le dernier point doit retomber à 0,0 */
function track(el,TL,pts){if(!el)return null;
 const kf=pts.map(p=>({offset:Math.max(0,Math.min(1,p[0]/TL)),transform:"translate("+p[1].toFixed(1)+"px,"+p[2].toFixed(1)+"px) rotate("+(p[3]||0).toFixed(1)+"deg) scale("+(p[4]||1).toFixed(3)+")",easing:p[5]||"ease-in-out"}));
 if(kf[0].offset>0)kf.unshift({offset:0,transform:"none",easing:"linear"});
 kf[kf.length-1].offset=1;
 try{return el.animate(kf,{duration:TL*1000,easing:"linear",fill:"forwards"})}catch(e){return null}}

/* clones visuels : copie légère de l'illustration de la carte (fond de .ca), jamais redessinée */
function lspec(u){const e=uEl(u);if(!e)return null;const r=e.getBoundingClientRect();if(r.width<4)return null;
 const ca=e.querySelector(":scope > i.ca")||e.querySelector(".ca"),cs=ca?getComputedStyle(ca):null,sp={w:r.width,h:r.height,host:e.closest(".cbt")||document.body};
 if(cs&&cs.backgroundImage&&cs.backgroundImage!="none")sp.bg=[cs.backgroundImage,cs.backgroundSize,cs.backgroundPosition];
 else{const n=e.cloneNode(true);n.querySelectorAll(".fx").forEach(x=>x.remove());n.className=n.className.split(" ").filter(x=>!/^va-|^atk|^dkaura|^hit$|^cur$|^tg$/.test(x)).join(" ");sp.node=n}
 return sp}
function mkG(sp){let d;
 if(sp.node)d=sp.node.cloneNode(true);
 else{d=document.createElement("div");d.style.backgroundImage=sp.bg[0];d.style.backgroundSize=sp.bg[1]||"cover";d.style.backgroundPosition=sp.bg[2]||"center 10%";d.style.backgroundRepeat="no-repeat"}
 d.style.cssText+=";position:fixed;left:0;top:0;width:"+sp.w+"px;height:"+sp.h+"px;margin:0;box-sizing:border-box;border:2px solid #ffd9a0;border-radius:14px;box-shadow:0 0 12px rgba(255,150,40,.85);pointer-events:none;z-index:9500;opacity:0;will-change:transform,opacity;translate:none;visibility:visible";
 sp.host.appendChild(d);d._w=sp.w;d._h=sp.h;return d}
const put=(d,x,y,rot,sc)=>{d.style.transform="translate("+(x-d._w/2).toFixed(1)+"px,"+(y-d._h/2).toFixed(1)+"px) rotate("+(rot||0).toFixed(1)+"deg) scale("+(sc||1).toFixed(3)+")"};
const popOut=(d,ms)=>{try{d.animate([{opacity:1},{opacity:0}],{duration:ms||140,fill:"forwards"}).finished.catch(()=>{}).then(()=>d.remove())}catch(e){d.remove()}};

function ctx(u,v){const o=nT(u,v);if(!o||!o.a||!o.ts||!o.ts[0])return null;
 const T0=ctr(o.ts[0]);return{a:o.a,A:o.A,el:o.ts[0],T0,Tg:{x:T0.x,y:T0.y},W:innerWidth,H:innerHeight,sgn:Math.sign(T0.x-o.A.x)||1}}

/* apparition d'un clone du passif (fin de tour) */
async function spawnFx(c){if(!ANIM)return;
 try{await wait(30);const e=uEl(c);if(!e)return;const T=ctr(e);
  puff(T,10,40,44);snd(300,.4,"triangle",.05,100);nz(.4,.1);
  e.animate([{opacity:0,transform:"scale(.4)"},{opacity:1,transform:"none"}],{duration:500});await wait(550)}
 catch(e){console.error("[naruto-fx] apparition",e)}}

if(ANIM){

/* ---------- Clone combo : devant la carte, clone (fumée) → coup montant, saut, coup de pied vers le sol, le clone disparaît ---------- */
NV[VFX0]=async function(u,v){
 const c=ctx(u,v);if(!c)return;
 const{a,A,el,T0,Tg,W,H,sgn}=c,TL=2.3,S=mk(),an=[],sp=lspec(u);let g=null;
 const up=Math.min(H*.3,Math.max(120,T0.h*1.05));
 const P1={x:Tg.x-sgn*T0.w*.85,y:Tg.y+T0.h*.06},J={x:Tg.x-sgn*T0.w*.3,y:Tg.y-up-T0.h*.5},K={x:Tg.x-sgn*T0.w*.25,y:Tg.y-T0.h*.5};
 const C0={x:cl(P1.x-sgn*A.w*.85,A.w*.55,W-A.w*.55),y:P1.y},Cp={x:Tg.x-sgn*T0.w*.5,y:Tg.y+T0.h*.4},G={x:Tg.x,y:Tg.y+T0.h*.4};
 const rel=p=>({x:p.x-A.x,y:p.y-A.y}),p1=rel(P1),pj=rel(J),pk=rel(K);
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 try{
  an.push(track(a,TL,[[0,0,0,0,1,"ease-out"],[.4,p1.x,p1.y,sgn*6,1.04,"linear"],[.9,p1.x,p1.y,sgn*6,1.04,"ease-out"],[1.2,pj.x,pj.y,-sgn*18,1.06,"ease-in"],
   [1.42,pk.x,pk.y,sgn*50,1.06,"ease-out"],[1.62,pk.x+sgn*8,pk.y-8,sgn*20,1.03,"ease-in-out"],[TL,0,0,0,1]]));
  an.push(track(el,TL,[[0,0,0,0,1,"linear"],[.8,0,0,0,1,"ease-out"],[1.2,0,-up,sgn*16,1,"linear"],[1.3,0,-up-8,sgn*20,1,"ease-in"],
   [1.42,0,8,-sgn*4,1,"ease-out"],[1.55,0,-14,0,1,"ease-in"],[1.7,0,0,0,1,"linear"],[TL,0,0,0,1]]));
  swS();snd(260,.3,"sawtooth",.05,700);
  S.at(120,()=>puff({x:A.x,y:A.y+A.h*.25},5,30,34));
  /* 0,45 s : le clone apparaît dans un nuage de fumée */
  S.at(450,()=>{if(!sp)return;g=mkG(sp);put(g,C0.x,C0.y,0,.5);puff(C0,10,40,44);snd(300,.3,"triangle",.05,100);nz(.3,.1);
   tween(160,p=>{if(g){g.style.opacity=String(p);put(g,C0.x,C0.y,0,.5+.45*p)}})});
  /* 0,6 s : le clone fonce sous la cible, coup montant à 0,8 s */
  S.at(600,()=>{if(!g)return;swS();tween(210,p=>{const e=1-Math.pow(1-p,2);if(g)put(g,lerp(C0.x,Cp.x,e),lerp(C0.y,Cp.y,e),-sgn*18*p,.95)})});
  S.at(800,()=>{hitFx(G,WHT,8);ring(G,ORG,3);sparks(G,WHT,4,34);flash(WHT,.25);flashEl(el);snd(140,.2,"square",.1,60);shakeScr(.8);if(g)put(g,Cp.x+sgn*10,Cp.y-12,-sgn*26,1)});
  /* 0,9 s : l'original saute */
  S.at(900,()=>{puff({x:P1.x,y:P1.y+A.h*.35},6,34,38);swS()});
  /* 1,42 s : coup de pied, la cible s'écrase au sol */
  S.at(1420,()=>{shock(G,ORG,340,640);ring(G,WHT,3.6);burst(G,ORG,14,110);puff(G,6,50,46);flash(WHT,.35);flashEl(el);shakeScr(1.4);hitS();snd(70,.5,"sine",.3,30)});
  /* 1,5 s : le clone disparaît dans la fumée */
  S.at(1500,()=>{if(!g)return;puff(Cp,9,40,44);const d=g;g=null;popOut(d,140)});
  await wait(TL*1000+60)}
 catch(e){console.error("[naruto-fx] clone combo",e)}
 finally{S.clear();an.forEach(x=>{try{x&&x.cancel()}catch(e){}});if(g)g.remove();a.style.zIndex=prevZ}};

/* ---------- Clone throw : 3 clones créés puis jetés un par un, chacun disparaît dans la fumée après avoir touché ---------- */
NV[VFX1]=async function(u,v){
 const c=ctx(u,v);if(!c)return;
 const{a,A,el,T0,Tg,W,sgn}=c,TL=2.4,S=mk(),sp=lspec(u),gs=[];
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 const B0=[{x:A.x-sgn*A.w*.95,y:A.y+A.h*.05},{x:A.x-sgn*A.w*.3,y:A.y-A.h*.95},{x:A.x+sgn*A.w*.5,y:A.y-A.h*.85}].map(p=>({x:cl(p.x,A.w*.5,W-A.w*.5),y:Math.max(A.h*.55,p.y)}));
 try{
  glow(a,ORG,900);gather(A,BLU,10,70,700);snd(200,.5,"sine",.05,900);
  if(sp)for(let i=0;i<THROW_HITS;i++)S.at(150+i*120,()=>{const s0=B0[i%B0.length],g=mkG(sp);gs[i]=g;put(g,s0.x,s0.y,0,.4);puff(s0,8,34,40);snd(280+i*40,.25,"triangle",.05,90);
   tween(180,p=>{g.style.opacity=String(p);put(g,s0.x,s0.y,0,.4+.5*p)})});
  for(let i=0;i<THROW_HITS;i++)S.at(850+i*430,()=>{
   const g=gs[i],s0=B0[i%B0.length],tx=Tg.x+R(-.15,.15)*T0.w,ty=Tg.y+R(-.15,.15)*T0.h,last=i==THROW_HITS-1;
   bump(a,sgn*16,-8,230);swS();
   const impact=()=>{const Ti={x:tx,y:ty};hitFx(Ti,ORG,6);flashEl(el);bump(el,sgn*14,-5,170);puff(Ti,7,30,36);flash(WHT,last?.3:.15);
    if(last){ring(Ti,WHT,3.6);shock(Ti,ORG,300,600);shakeScr(1.2)}};
   if(!g){impact();return}
   tween(300,p=>{put(g,lerp(s0.x,tx,p),lerp(s0.y,ty,p)-Math.sin(p*Math.PI)*70,sgn*540*p,.9-.15*p)})
    .then(()=>{try{impact()}catch(e){console.error(e)}g.remove();gs[i]=null})});
  await wait(TL*1000)}
 catch(e){console.error("[naruto-fx] clone throw",e)}
 finally{S.clear();gs.forEach(g=>{if(g)g.remove()});a.style.zIndex=prevZ}};

/* ---------- 2k Barrage : Naruto + 3 clones, cible en l'air, dizaines de clones de tous les côtés, uppercut final ---------- */
NV[VFX2]=async function(u,v){
 const c=ctx(u,v);if(!c)return;
 const{a,A,el,T0,Tg,W,H,sgn}=c,TL=5.7,TAU=Math.PI*2,S=mk(),sp=lspec(u),gs=new Set(),an=[];
 const cls=(inB()?clones(u):[]).slice(0,CLONES_MAX).map(x=>({u:x,e:uEl(x)})).filter(o=>o.e).map(o=>({u:o.u,e:o.e,C:ctr(o.e)}));
 const up=Math.min(H*.34,Math.max(150,T0.h*1.3)),up2=Math.min(H*.52,up+H*.2),Ta={x:Tg.x,y:Tg.y-up},G={x:Tg.x,y:Tg.y+T0.h*.45};
 const mgx=A.w*.5+4,mgy=A.h*.5+4,ang0=Math.atan2(A.y-Tg.y,A.x-Tg.x),rad=Math.max(T0.w*.75,T0.h*.55)+A.w*.3;
 const form=[0,-.8,.8,1.6,-1.6].map(d=>({x:cl(Tg.x+Math.cos(ang0+d)*rad,mgx,W-mgx),y:cl(Tg.y+Math.sin(ang0+d)*rad,mgy,H-mgy)}));
 const rel=(p,o)=>({x:p.x-o.x,y:p.y-o.y});
 const pu0={x:Tg.x-sgn*T0.w*.55,y:Ta.y+T0.h*.62},pu1={x:Tg.x-sgn*T0.w*.5,y:Tg.y-up2+T0.h*.7},land={x:Tg.x-sgn*T0.w*.8,y:Tg.y+T0.h*.1};
 const cu0={x:Tg.x-sgn*T0.w*.1,y:Ta.y+T0.h*.72},cu1={x:Tg.x,y:Tg.y-up2+T0.h*.8},cland={x:Tg.x-sgn*T0.w*.3,y:Tg.y+T0.h*.2};
 const D=dim("rgba(6,12,40,.5)",.55,300);
 const zs=[[a,a.style.zIndex]];a.style.zIndex=10;cls.forEach(o=>{zs.push([o.e,o.e.style.zIndex]);o.e.style.zIndex=10});
 try{
  /* Naruto : charge, reste sous la cible pendant les clones, puis saute avec 1 clone et lance l'uppercut */
  const f0=rel(form[0],A),a0=rel(pu0,A),a1=rel(pu1,A),a2=rel(land,A);
  an.push(track(a,TL,[[0,0,0,0,1,"ease-in"],[.5,f0.x,f0.y,sgn*8,1.06,"linear"],[2.9,f0.x,f0.y,sgn*4,1.06,"ease-in-out"],[3.5,a0.x,a0.y,-sgn*30,1.1,"linear"],
   [3.75,a0.x,a0.y,-sgn*55,1.12,"ease-out"],[4.3,a1.x,a1.y,-sgn*18,1.08,"ease-in"],[4.95,a2.x,a2.y,sgn*8,1.04,"ease-out"],[5.15,a2.x,a2.y,0,1,"ease-in-out"],[TL,0,0,0,1]]));
  /* les vrais clones : ils foncent avec lui, puis rentrent ; le premier revient pour l'uppercut */
  cls.forEach((o,i)=>{const pf=rel(form[Math.min(i+1,form.length-1)],o.C);
   if(i==0){const b0=rel(cu0,o.C),b1=rel(cu1,o.C),b2=rel(cland,o.C);
    an.push(track(o.e,TL,[[0,0,0,0,1,"ease-in"],[.5,pf.x,pf.y,sgn*8,1.05,"linear"],[.75,pf.x,pf.y,sgn*8,1.05,"ease-in-out"],[1.4,0,0,0,1,"linear"],[2.95,0,0,0,1,"ease-in"],
     [3.55,b0.x,b0.y,-sgn*26,1.08,"linear"],[3.75,b0.x,b0.y,-sgn*50,1.1,"ease-out"],[4.3,b1.x,b1.y,-sgn*16,1.06,"ease-in"],[4.95,b2.x,b2.y,sgn*6,1.03,"ease-out"],[5.15,b2.x,b2.y,0,1,"ease-in-out"],[TL,0,0,0,1]]))}
   else an.push(track(o.e,TL,[[0,0,0,0,1,"ease-in"],[.5,pf.x,pf.y,sgn*8,1.05,"linear"],[.75,pf.x,pf.y,sgn*8,1.05,"ease-in-out"],[1.4,0,0,0,1,"linear"],[TL,0,0,0,1]]))});
  /* la cible : coup groupé → en l'air, ballottée par les clones → uppercut → très haut → chute au sol */
  const tt=[[0,0,0,0,1,"linear"],[.5,0,0,0,1,"ease-out"],[1.15,0,-up,sgn*22,1,"linear"]];
  for(let t=1.37;t<3.6;t+=.22){const q=(t-1.15)*9;tt.push([t,Math.sin(q)*12,-up+Math.cos(q*1.3)*12,sgn*(22+Math.sin(q*.8)*14),1,"linear"])}
  tt.push([3.75,0,-up,sgn*22,1,"ease-out"],[4.3,0,-up2,sgn*180,1,"ease-in"],[4.95,0,6,sgn*360,1,"ease-out"],[5.1,0,-16,sgn*360,1,"ease-in"],[5.25,0,0,sgn*360,1,"linear"],[TL,0,0,sgn*360,1]);
  an.push(track(el,TL,tt));
  swS();snd(180,.5,"sawtooth",.05,900);puff({x:A.x,y:A.y+A.h*.25},5,30,34);cls.forEach(o=>puff({x:o.C.x,y:o.C.y+o.C.h*.25},4,26,30));

  /* 0,5 s : tous frappent en même temps */
  S.at(500,()=>{const cols=[ORG,BLU,WHT,ORG,BLU];
   for(let i=0;i<=cls.length;i++)setTimeout(()=>{try{hitFx({x:Tg.x+R(-.25,.25)*T0.w,y:Tg.y+R(-.25,.25)*T0.h},cols[i%cols.length],8)}catch(e){}},i*40);
   ring(Tg,WHT,4.4);shock(Tg,ORG,380,700);flash(WHT,.5);shakeScr(1.8);nz(.5,.25);snd(70,.6,"sine",.3,30);flashEl(el)});
  /* 1,25 s : mains jointes, aura orange */
  S.at(1250,()=>{glow(a,ORG,1500);gather(form[0],ORG,14,110,1400,0,7);glowDisc(form[0],ORG,110,120,1500);snd(160,1.2,"sawtooth",.05,700)});
  /* 1,3 → 2,85 s : des dizaines de clones surgissent de partout et se ruent sur la cible */
  if(sp){const M=N(30);
   for(let i=0;i<M;i++)S.at((1.3+i*1.55/M)*1000,()=>{
    const ag=R(0,TAU),d=R(.5,1)*Math.min(W,H)*.48+T0.w*.9;
    const sx=cl(Ta.x+Math.cos(ag)*d,mgx*.7,W-mgx*.7),sy=cl(Ta.y+Math.sin(ag)*d*.85,mgy*.7,H-mgy*.7);
    const tx=Ta.x+R(-.28,.28)*T0.w,ty=Ta.y+R(-.28,.28)*T0.h,g=mkG(sp),sc=R(.42,.6),r0=R(-30,30),spin=R(180,540)*(Math.random()<.5?-1:1);
    gs.add(g);put(g,sx,sy,r0,sc*.5);if(i%2==0)puff({x:sx,y:sy},4,22,30);
    tween(260,p=>{const e=p*p;g.style.opacity=String(Math.min(1,p*4));put(g,lerp(sx,tx,e),lerp(sy,ty,e),r0+spin*p,sc*(.5+.5*Math.min(1,p*3)))})
     .then(()=>{gs.delete(g);g.remove();const Ti={x:tx,y:ty};sparks(Ti,WHT,2,24);if(i%3==0)ring(Ti,ORG,1.8);if(i%2==0)hitS();if(i%4==0){puff(Ti,3,18,26);shakeScr(.5)}})})}
  /* 3,75 s : énorme uppercut de Naruto et du clone */
  S.at(3750,()=>{flash(WHT,.8);shock(Ta,ORG,460,860);shock(Ta,BLU,320,700);ring(Ta,WHT,5);ring(Ta,ORG,4);circle(Ta,ORG,230,800,{flat:1});pillar(Ta,WHT,120,260,700);
   burst(Ta,ORG,28,170);burst(Ta,BLU,16,130);sparks(Ta,WHT,10,70);shakeScr(2.8);hitS();nz(.8,.3);snd(60,.8,"sine",.3,30);snd(900,.4,"sawtooth",.12,100);flashEl(el,WHT)});
  /* 4,95 s : la cible retombe au sol */
  S.at(4950,()=>{shock(G,ORG,420,800);ring(G,WHT,4.4);burst(G,ORG,20,150);puff(G,10,60,52);flash(WHT,.5);shakeScr(2.4);hitS();nz(.6,.25);snd(55,.7,"sine",.3,25)});
  await wait(TL*1000+80)}
 catch(e){console.error("[naruto-fx] 2k barrage",e)}
 finally{S.clear();an.forEach(x=>{try{x&&x.cancel()}catch(e){}});gs.forEach(g=>g.remove());zs.forEach(z=>{try{z[0].style.zIndex=z[1]}catch(e){}});try{await D.off(260)}catch(e){}}};

/* ---------- Clones : attaque de base (« Clone combo » simplifié, sans créer de clone de plus) ---------- */
NV[VFXC]=async function(u,v){
 const c=ctx(u,v);if(!c)return;
 const{a,A,el,T0,Tg,sgn}=c,TL=1.25,S=mk(),an=[];
 const P1={x:Tg.x-sgn*T0.w*.8,y:Tg.y+T0.h*.05},p1={x:P1.x-A.x,y:P1.y-A.y};
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 try{
  an.push(track(a,TL,[[0,0,0,0,1,"ease-out"],[.3,p1.x,p1.y,sgn*6,1.04,"linear"],[.4,p1.x+sgn*12,p1.y,sgn*14,1.06,"ease-in-out"],[.5,p1.x,p1.y,sgn*4,1.04,"linear"],
   [.65,p1.x+sgn*12,p1.y,sgn*14,1.06,"ease-in-out"],[.8,p1.x,p1.y,sgn*4,1.04,"ease-in-out"],[TL,0,0,0,1]]));
  swS();S.at(100,()=>puff({x:A.x,y:A.y+A.h*.25},4,26,30));
  for(const ms of[380,650])S.at(ms,()=>{hitFx({x:Tg.x,y:Tg.y},ORG,4);flashEl(el);bump(el,sgn*10,-3,150)});
  await wait(TL*1000+40)}
 catch(e){console.error("[naruto-fx] clone",e)}
 finally{S.clear();an.forEach(x=>{try{x&&x.cancel()}catch(e){}});a.style.zIndex=prevZ}};

}/* fin ANIM */
})();
