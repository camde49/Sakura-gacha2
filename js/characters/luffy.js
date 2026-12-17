/* =====================================================================
   LUFFY (Enies Lobby) — UR, booster Permanent : kit, stacks Rubber, attaques améliorées (glisser vers le haut),
   renvoi des balles et transformation « Gear Second » face à un boss.
   À charger APRÈS zoro.js et avant buffs.js (voir js/loader-manifest.js) ; les animations sont dans luffy-fx.js (chargé juste après).
   Images : assets/images/permLf.webp (normale), permLfs.webp (shiny) — déclarées dans js/items/permanent-ur.js
            assets/images/luffy-gear2.webp (illustration Gear Second) · vidéo : assets/video/luffy-gear2.mp4
   Les stats de base viennent de la carte (rareté UR), comme Zoro. Ce fichier ne modifie aucun autre personnage :
   il n’enveloppe mkU0, doAct, hit, btMove, btPass, render, kzInit et stx que pour agir sur Luffy (et sur les coups qui le visent).

   ATTAQUES (100 % de l'attaque = pw 60, comme les autres cartes)
     Base      « GumGum Pistol »   : 70 % de l'Attaque sur 1 ennemi
     Avancée   « GumGum Bazooka »  : 160 % de l'Attaque sur 1 ennemi
     Ultime    « GumGum Axe »      : 200 % de l'Attaque sur 3 ennemis, 20 % de chances de les immobiliser 1 tour
   PASSIFS
     · Rubber : après chaque attaque, +1 à +3 stacks (max 15). À 5 stacks, glisser une attaque vers le haut la rend « améliorée » (flammes)
       et consomme 5 stacks.
         Pistol améliorée  : 70 % sur 1 ennemi, puis 50 % sur tous les ennemis (coup de jambe)
         Bazooka améliorée : 160 % sur 1 ennemi, puis 50 % sur ce même ennemi + immobilisation 1 tour
         Axe améliorée     : 200 % sur 3 ennemis (+ 20 % d'immobilisation), puis 20 coups de 5 % sur ces 3 ennemis
     · Rebond élastique : avec au moins 3 stacks, une attaque de type pistolet (balles, projectiles) qui le vise est absorbée puis
       renvoyée en bloc sur l'attaquant (les stacks ne sont pas consommés).
     · Gear Second : face à un boss, après 2 attaques améliorées : vidéo, nouvelle illustration, PV max / Atk / Att. spé / Déf / Déf. spé +20 %,
       Vitesse +50 %.
   Pour équilibrer : modifie CFG ci-dessous.
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||!NV||typeof mkU0!="function"||typeof hit!="function"||typeof doAct!="function"||typeof btMove!="function"||!window.SOLO)return;
const NAME="Luffy (Enies Lobby)",{FO,AL,live,rnd}=window.SOLO;
const CFG={
 pistolPct:70,                              /* base : 70 % de l'Attaque */
 bazookaPct:160,                            /* avancée : 160 % de l'Attaque */
 axePct:200,axeTargets:3,axeImm:.2,         /* ultime : 200 % sur 3 ennemis, 20 % d'immobilisation */
 stackMin:1,stackMax:3,stackCap:15,         /* après chaque attaque : +1 à +3 stacks Rubber, 15 au maximum */
 upCost:5,                                  /* stacks consommés par une attaque améliorée (et minimum pour la lancer) */
 upPistolAll:50,                            /* Pistol améliorée : puis 50 % sur tous les ennemis */
 upBazookaPct:50,upBazookaImm:1,            /* Bazooka améliorée : puis 50 % sur la même cible + immobilisation 1 tour */
 upAxeHits:20,upAxePct:5,                   /* Axe améliorée : puis 20 coups de 5 % sur les mêmes cibles */
 reflectMin:3,                              /* stacks nécessaires pour renvoyer les balles */
 bossUps:2,                                 /* attaques améliorées avant Gear Second (face à un boss) */
 formAll:1.2,formSpd:1.5,                   /* Gear Second : +20 % PV max / Atk / Att. spé / Déf / Déf. spé, +50 % Vitesse */
 aiUp:.5                                    /* ennemi : chance d'utiliser la version améliorée quand il a assez de stacks */
};
/* « attaque de type pistolet » : armes à feu et projectiles (nom de l'attaque) — ou une attaque marquée gun:1 */
const BULLET=/pistol|fusil|balle|bille|boulet|canon|rafale|bullet|mitraill|gatling|revolver/i;
const isBullet=mv=>!!mv&&(!!mv.gun||(!!mv.nm&&BULLET.test(mv.nm)));
const ART2="lfg2",VIDEO="assets/video/luffy-gear2.mp4";
const P=p=>Math.round(p*.6*100)/100,pc=x=>Math.round(x*100);
const inB=()=>typeof B!="undefined"&&!!B&&Array.isArray(B.P)&&Array.isArray(B.E);
const Q=e=>{(B.fr=B.fr||[]).push(e)},lg=s=>{if(inB()&&B.log)B.log.push(s)};
const isL=u=>!!(u&&u.lfA&&!u.isCl&&u.mv);
const perm=(u,k,m)=>{u.fst=u.fst||{};u.fst[k]=(u.fst[k]||1)*m};

/* ---------- Textes ---------- */
const HINT="<br><b>Glisser vers le haut</b> (5 stacks Rubber) : version améliorée, consomme 5 stacks.";
PS.lf1=["Corps de caoutchouc (Rubber)","Après chaque attaque, Luffy gagne 1 à 3 stacks Rubber (max "+CFG.stackCap+"). Avec "+CFG.upCost+" stacks ou plus, glisser une de ses attaques vers le haut la rend améliorée (des flammes sortent de l’attaque) : elle consomme "+CFG.upCost+" stacks"];
PS.lf2=["Rebond élastique","Avec au moins "+CFG.reflectMin+" stacks Rubber, une attaque de type pistolet (balles, projectiles) qui le vise étire sa carte puis est renvoyée en bloc sur l’attaquant : Luffy ne subit pas ces coups (les stacks ne sont pas consommés)"];
PS.lf3=["Gear Second","Face à un boss, après "+CFG.bossUps+" attaques améliorées, une vidéo se lance et Luffy se transforme : PV max, attaque, attaque spéciale, défense et défense spéciale +"+pc(CFG.formAll-1)+" %, vitesse +"+pc(CFG.formSpd-1)+" %"];

/* ---------- Attaques normales ---------- */
const DS0="Inflige "+CFG.pistolPct+" % de l’attaque à 1 ennemi<br>Son poing s’allonge et frappe l’ennemi aussi vite qu’une balle de pistolet."+HINT;
const DS1="Inflige "+CFG.bazookaPct+" % de l’attaque à 1 ennemi<br>Il tend les deux bras loin derrière lui puis les projette d’un coup sur l’ennemi : l’impact d’un bazooka."+HINT;
const DS2="Inflige "+CFG.axePct+" % de l’attaque à "+CFG.axeTargets+" ennemis, "+pc(CFG.axeImm)+" % de chances de les immobiliser 1 tour<br>Il s’approche de l’équipe adverse, allonge sa jambe vers le ciel puis la ramène à toute vitesse au sol : explosion, les 3 cartes sont projetées en l’air."+HINT;
const M0={k:0,t:"p",nm:"GumGum Pistol",pw:P(CFG.pistolPct),pre:1,vfx:"lfPistol",lf:0,ds:DS0};
const M1={k:1,t:"p",nm:"GumGum Bazooka",pw:P(CFG.bazookaPct),pre:1,vfx:"lfBazooka",lf:1,ds:DS1};
const M2={k:2,t:"p",nm:"GumGum Axe",pw:P(CFG.axePct),aoe:CFG.axeTargets,imm:CFG.axeImm,pre:1,vfx:"lfAxe",lf:2,ds:DS2};
const BASE=[M0,M1,M2];

/* ---------- Attaques améliorées : phase 1 (coup normal) + phase 2 (enchaînement) ---------- */
const U0={k:0,t:"p",nm:"GumGum Pistol (améliorée)",pw:P(CFG.pistolPct),pre:1,vfx:"lfPistolUp",lf:0,lfU:1,
 ds:"Inflige "+CFG.pistolPct+" % de l’attaque à 1 ennemi puis "+CFG.upPistolAll+" % de l’attaque à tous les ennemis<br>Pistol sur un ennemi, puis il enchaîne en allongeant sa jambe : un grand coup de pied en vague sur toute l’équipe adverse, encore allongée."};
const U1={k:1,t:"p",nm:"GumGum Bazooka (améliorée)",pw:P(CFG.bazookaPct),pre:1,vfx:"lfBazookaUp",lf:1,lfU:1,
 ds:"Inflige "+CFG.bazookaPct+" % de l’attaque à 1 ennemi puis "+CFG.upBazookaPct+" % de l’attaque au même ennemi et l’immobilise 1 tour<br>Bazooka, puis il se rapproche, tend un bras très loin derrière lui et le ramène d’un coup pour un coup de poing."};
const U2={k:2,t:"p",nm:"GumGum Axe (améliorée)",pw:P(CFG.axePct),aoe:CFG.axeTargets,imm:CFG.axeImm,pre:1,vfx:"lfAxeUp",lf:2,lfU:1,
 ds:"Inflige "+CFG.axePct+" % de l’attaque à "+CFG.axeTargets+" ennemis puis "+CFG.upAxeHits+" × "+CFG.upAxePct+" % de l’attaque à ces "+CFG.axeTargets+" ennemis<br>Même Axe, mais les ennemis sont propulsés plus haut : Luffy bondit à leur hauteur et les couvre d’un barrage de coups de poing allongés."};
const UPG=[U0,U1,U2];
/* phase 2 : appelée par doAct avec k=3 (même mécanisme que les contres de Zoro / Goku) */
const PH2=[
 {k:0,t:"p",nm:"GumGum Pistol (coup de jambe)",pw:P(CFG.upPistolAll),aoe:6},
 {k:1,t:"p",nm:"GumGum Bazooka (coup de poing)",pw:P(CFG.upBazookaPct),imm:CFG.upBazookaImm},
 {k:2,t:"p",nm:"GumGum Axe (barrage)",pw:P(CFG.upAxePct),hits:CFG.upAxeHits}
].map((m,k)=>({...m,vfx:UPG[k].vfx,pre:1,so:1,chn:1,noTwo:1,noCl:1,lf:k,lfPh:2}));

/* ---------- Armer / désarmer une attaque améliorée (la fiche et l'intro d'ultime affichent alors la version améliorée) ---------- */
function arm(u,k){
 if(!isL(u)||u.hp<=0||k<0||k>2||(u.lfSt||0)<CFG.upCost||!u.mv[k])return false;
 if(u.lfUp!=null)revert(u);
 const cd=u.mv[k].cd;u.lfOrig=u.mv[k];u.mv[k]={...UPG[k]};if(cd!=null)u.mv[k].cd=cd;u.lfUp=k;return true}
function revert(u){
 if(!u||u.lfUp==null)return;
 if(u.lfOrig&&u.mv)u.mv[u.lfUp]=u.lfOrig;
 u.lfUp=null;u.lfOrig=null}

/* ---------- Kit : on remplace les attaques générées de la carte ---------- */
const _mk0=mkU0;
mkU0=function(c,side,sh){const u=_mk0.apply(this,arguments);
 if(u&&u.n==NAME&&u.mv&&u.mv[0]&&u.mv[1]&&u.mv[2]&&!u.lfA){u.lfA=1;u.lfSt=0;u.lfUp=null;u.lfOrig=null;u.lfUC=0;u.lfG2=0;
  const cd=u.mv[1].cd;
  u.mv[0]={...M0};u.mv[1]={...M1};if(cd!=null)u.mv[1].cd=cd;u.mv[2]={...M2};
  u.ps=["lf1","lf2","lf3"];
  /* Stats dédiées Enies Lobby : profil UR physique, rapide et assez résistant. */
  u.mh=105;u.hp=u.mh;u.atk=95;u.spa=35;u.def=65;u.sdf=55;u.spd=80;
  u.need=Math.round(150*(typeof NDM!="undefined"?NDM:1));u.ndr=u.need/u.mh;
  u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd}
 }
 return u};

const bossIn=u=>{try{return FO(u).some(x=>x.hp>0&&x.boss)}catch(e){return false}};

/* ---------- Rubber : gain de stacks ---------- */
function gain(u){
 const n=CFG.stackMin+Math.floor(Math.random()*(CFG.stackMax-CFG.stackMin+1)),b=u.lfSt||0;
 u.lfSt=Math.min(CFG.stackCap,b+n);
 if(u.lfSt>b){u.fx="Rubber +"+(u.lfSt-b)+" ("+u.lfSt+"/"+CFG.stackCap+")";lg(`${u.e} ${u.n} : Rubber +${u.lfSt-b} (${u.lfSt}/${CFG.stackCap})`)}}

/* ---------- Gear Second ---------- */
function formStats(u){
 for(const q of["atk","spa","def","sdf"])perm(u,q,CFG.formAll);
 perm(u,"spd",CFG.formSpd);
 u.mh=Math.round(u.mh*CFG.formAll);u.hp=Math.min(u.mh,Math.round(u.hp*CFG.formAll));   /* PV max +20 % : les PV actuels suivent la même proportion (pas de soin complet) */
 u.artO=ART2;u.lfG2=1}
async function transform(u){
 const b=B;if(!b||b.over||u.hp<=0||u.lfG2)return;
 lg(`🔥 ${u.e} ${u.n} passe en Gear Second ! PV max, attaque, att. spé, défense, déf. spé +${pc(CFG.formAll-1)} %, vitesse +${pc(CFG.formSpd-1)} %`);
 const run=async()=>{
  if(window.LUFFY&&LUFFY.video)await LUFFY.video(VIDEO);
  if(B!==b)return;
  formStats(u);u.fx="Gear Second !";rb();
  if(NV.lfForm)await NV.lfForm(u,"lfForm")};
 await(window.SGHUSH||(f=>f()))(run);
 if(B===b)rb()}

/* ---------- Action : stacks, attaques améliorées, renvoi des balles ---------- */
const _da=doAct;
doAct=function(u,k,t){
 const b=B;
 /* ennemi : peut lancer la version améliorée quand il a assez de stacks */
 try{if(b&&isL(u)&&u.side=="e"&&!u.lfIn&&u.lfUp==null&&u.hp>0&&k<3&&(u.lfSt||0)>=CFG.upCost&&Math.random()<CFG.aiUp)arm(u,k)}catch(e){console.error("[luffy] ia",e)}
 const mv=u&&u.mv&&u.mv[k];
 let r;
 if(b&&isL(u)&&mv&&mv.lf!=null&&!mv.lfPh&&!u.lfIn){
  u.lfIn=1;
  try{r=act(u,k,t,mv)}catch(e){console.error("[luffy] action",e);try{revert(u)}catch(x){}}
  finally{u.lfIn=0}}
 else r=_da.apply(this,arguments);
 try{resolveReflect()}catch(e){console.error("[luffy] renvoi",e)}
 return r};

function act(u,k,t,mv){
 const b=B,up=!!mv.lfU;
 if(!up){const r=_da(u,k,t);if(u.hp>0)gain(u);return r}
 /* version améliorée : phase 1 (coup normal), puis phase 2 (enchaînement) dans la même action */
 u.lfSt=Math.max(0,(u.lfSt||0)-CFG.upCost);u.lfUC=(u.lfUC||0)+1;u.lfPh2=0;u.lfPri=null;
 lg(`${u.e} ${u.n} : attaque améliorée, ${CFG.upCost} stacks Rubber consommés (${u.lfSt}/${CFG.stackCap})`);
 let r;
 try{r=_da(u,k,t)}finally{const o=u.lfOrig;u.lfUp=null;u.lfOrig=null;if(o)u.mv[k]=o}   /* la case retrouve l'attaque normale dès que la phase 1 est résolue */
 const vf=UPG[k].vfx,F=FO(u);
 if(!b.over&&u.hp>0){
  const hitT=F.filter(x=>x.va===vf),alive=hitT.filter(x=>x.hp>0);
  const ph=PH2[k];
  const run=(m,tg)=>{u.mv[3]=m;try{_da(u,3,tg)}finally{delete u.mv[3]}};
  if(k==0){const tg=alive[0]||live(F)[0];u.lfPri=(hitT[0]||tg)||null;if(tg){u.lfPh2=1;lg(`${u.e} ${u.n} enchaîne : coup de jambe sur tous les ennemis`);run(ph,tg)}}
  else if(k==1){const tg=alive[0];u.lfPri=hitT[0]||null;if(tg){u.lfPh2=1;lg(`${u.e} ${u.n} enchaîne : coup de poing sur ${tg.n}`);run(ph,tg)}}
  else{u.lfPri=null;if(alive.length){u.lfPh2=1;lg(`${u.e} ${u.n} enchaîne : barrage de coups de poing`);for(const x of alive){if(b.over)break;if(x.hp>0)run(ph,x)}}}}
 if(k==2)u.ch=0;   /* l'ultime est consommé : les coups de la phase 2 ne doivent pas recharger la jauge */
 if(u.hp>0)gain(u);
 /* Gear Second : face à un boss, après 2 attaques améliorées (se joue après l'animation de l'attaque) */
 if(!u.lfG2&&u.hp>0&&!b.over&&(u.lfUC||0)>=CFG.bossUps&&bossIn(u))Q({fn:()=>transform(u)});
 return r}

/* ---------- Coups : renvoi des balles ---------- */
const _hit=hit;
hit=function(a,d,mv){
 try{
  if(inB()&&isL(d)&&d.hp>0&&!(d.imm>0)&&a&&a.side!==d.side&&mv&&mv.pw>0&&!mv.lfRf&&(d.lfSt||0)>=CFG.reflectMin&&isBullet(mv)){
   hit.ab=0;hit.crit=0;hit.dg=0;
   d.lfRef=(d.lfRef||0)+mv.pw;d.lfRefN=(d.lfRefN||0)+1;d.lfRefT=d.lfRefT||mv.t;d.lfRefBy=a;d.fx="Rebond !";
   return 0}
 }catch(e){console.error("[luffy] hit",e)}
 return _hit.apply(this,arguments)};
/* après l'action de l'attaquant : toutes les balles absorbées repartent en même temps */
function resolveReflect(){
 if(!inB())return;
 for(const d of[...B.P,...B.E]){
  if(!d||!(d.lfRef>0))continue;
  const pw=d.lfRef,n=d.lfRefN||1,by=d.lfRefBy,tt=d.lfRefT||"p";
  d.lfRef=0;d.lfRefN=0;d.lfRefT=null;d.lfRefBy=null;
  if(d.hp<=0||!by)continue;
  lg(`${d.e} ${d.n} : ses stacks Rubber absorbent ${n>1?n+" balles":"la balle"} de ${by.n}, il les renvoie !`);
  Q({u:d,k:3,t:by,txt:`${d.e} ${d.n} renvoie ${n>1?"toutes les balles":"la balle"} sur ${by.n} !`,
     mvx:{k:3,t:tt,nm:"GumGum Rebond",pw,so:1,pre:1,vfx:"lfRebound",chn:1,noTwo:1,noCl:1,lfRf:1,lfN:n}})}}

/* ---------- Interface : glisser une attaque vers le haut ---------- */
const _btMove=btMove;
btMove=function(k){
 try{const b=B,u=b&&b.cur;if(b&&u&&isL(u)&&u.lfUp!=null&&(b.mv===k||k!==u.lfUp))revert(u)}catch(e){console.error("[luffy] btMove",e)}
 return _btMove.apply(this,arguments)};
if(typeof btPass=="function"){const _btPass=btPass;
 btPass=function(){try{if(B&&B.cur&&isL(B.cur))revert(B.cur)}catch(e){console.error("[luffy] btPass",e)}return _btPass.apply(this,arguments)}}
/* fin de tour / début de combat : une attaque armée mais jamais lancée redevient normale */
const _kzInit=kzInit;
kzInit=function(b){_kzInit.apply(this,arguments);try{for(const u of[...b.P,...b.E])if(isL(u))revert(u)}catch(e){console.error("[luffy] kzInit",e)}};

function swipeUp(k){
 const b=B,u=b&&b.cur;
 if(!b||!b.res||b.over||b.busy||!u||!isL(u)||u.side!="p"||u.hp<=0)return false;
 if((u.lfSt||0)<CFG.upCost||!av(u).includes(k))return false;
 if(u.lfUp!==k&&!arm(u,k))return false;
 try{sfx("click")}catch(e){}
 if(b.mv!==k)btMove(k);else rb();
 return true}
let G=null,SUP=0;
const canSwipe=k=>{const b=B,u=b&&b.cur;return !!(b&&b.res&&!b.over&&!b.busy&&u&&isL(u)&&u.side=="p"&&k>=0&&k<=2&&(u.lfSt||0)>=CFG.upCost&&av(u).includes(k))};
document.addEventListener("pointerdown",e=>{
 try{G=null;if(e.button>0)return;
  const bt=e.target&&e.target.closest&&e.target.closest(".acts button");if(!bt)return;
  const m=/btMove\((\d+)\)/.exec(bt.getAttribute("onclick")||"");if(!m)return;
  const k=+m[1];if(!canSwipe(k))return;
  G={id:e.pointerId,x:e.clientX,y:e.clientY,k,sw:0}}catch(x){G=null}},true);
document.addEventListener("pointermove",e=>{
 if(!G||e.pointerId!==G.id)return;
 const dx=e.clientX-G.x,dy=e.clientY-G.y;
 if(!G.sw&&dy<=-34&&Math.abs(dx)<=Math.abs(dy)*.9){G.sw=1;document.body.classList.add("lf-pull")}},true);
const endG=e=>{
 if(!G||e.pointerId!==G.id)return;
 const g=G;G=null;document.body.classList.remove("lf-pull");
 if(g.sw){SUP=Date.now()+600;try{swipeUp(g.k)}catch(x){console.error("[luffy] glisser",x)}}};
document.addEventListener("pointerup",endG,true);
document.addEventListener("pointercancel",e=>{if(G&&e.pointerId===G.id){const g=G;G=null;document.body.classList.remove("lf-pull");if(g.sw){SUP=Date.now()+600;try{swipeUp(g.k)}catch(x){}}}},true);
/* le clic qui suit un glissement ne doit pas re-sélectionner / désélectionner l'attaque */
document.addEventListener("click",e=>{if(Date.now()<SUP){e.stopPropagation();e.preventDefault()}},true);

/* ---------- Affichage : boutons (flammes), pastille de stacks, aura Gear Second ---------- */
const css=document.createElement("style");css.id="luffy-css";
css.textContent=`
.acts button{touch-action:pan-x}
.acts button.lf-rdy{box-shadow:0 0 0 2px rgba(255,150,40,.85),0 0 14px rgba(255,120,20,.55);position:relative}
.acts button.lf-rdy::after{content:"⇧";position:absolute;right:6px;top:2px;font-size:14px;font-weight:900;color:#ffb347;text-shadow:0 0 6px #ff6a00;animation:lfHint 1.1s ease-in-out infinite}
.acts button.lf-up{position:relative;overflow:visible;background-image:linear-gradient(180deg,rgba(255,90,0,.55),rgba(255,200,40,.35));border-color:#ffb347!important;box-shadow:0 0 0 2px #ff7a1a,0 0 22px 4px rgba(255,110,10,.9)}
.acts button.lf-up::before{content:"";position:absolute;left:-4px;right:-4px;bottom:92%;height:30px;pointer-events:none;background:radial-gradient(ellipse at 14% 100%,#ffe27a 0,#ff8a1a 38%,transparent 70%),radial-gradient(ellipse at 38% 100%,#ffd24a 0,#ff6a00 40%,transparent 72%),radial-gradient(ellipse at 62% 100%,#ffe27a 0,#ff7a10 38%,transparent 70%),radial-gradient(ellipse at 86% 100%,#ffd24a 0,#ff5a00 40%,transparent 72%);filter:blur(1px);transform-origin:50% 100%;animation:lfFlame .45s ease-in-out infinite alternate}
body.lf-pull .acts button.lf-rdy{transform:translateY(-6px);box-shadow:0 0 0 3px #ff9a2a,0 0 24px 6px rgba(255,120,20,.9)}
.u .lfb{position:absolute;left:4px;top:4px;z-index:6;padding:1px 7px;border-radius:10px;background:linear-gradient(180deg,#ff8a3a,#c4361a);border:1px solid #ffd9a0;color:#fff;font:800 11px/16px system-ui,sans-serif;text-shadow:0 1px 2px #000;pointer-events:none}
.u .lfb.full{background:linear-gradient(180deg,#ffd24a,#ff6a00);color:#3a1400;text-shadow:none}
.u.lf-g2{box-shadow:0 0 0 2px #ff8fc8,0 0 22px 4px rgba(255,90,170,.75);animation:lfSteam 1.6s ease-in-out infinite alternate}
@keyframes lfHint{0%,100%{transform:translateY(0);opacity:.8}50%{transform:translateY(-3px);opacity:1}}
@keyframes lfFlame{0%{transform:scaleY(.8) translateY(2px);opacity:.85}100%{transform:scaleY(1.2) translateY(-3px);opacity:1}}
@keyframes lfSteam{0%{filter:saturate(1.05) brightness(1.02)}100%{filter:saturate(1.35) brightness(1.12)}}
`;
document.head.appendChild(css);
function decorate(){
 const b=B;if(!b)return;
 const cur=b.cur;
 if(cur&&isL(cur)&&cur.lfUp!=null&&(cur.hp<=0||(b.res&&b.mv==null)))revert(cur);   /* attaque armée mais plus choisie (désélection, changement de tour) */
 for(const u of[...b.P,...b.E]){if(!isL(u))continue;
  if(u.lfUp!=null&&b.cur!==u)revert(u);
  const e=uEl(u);if(!e)continue;
  let bd=e.querySelector(".lfb");if(!bd){bd=document.createElement("span");bd.className="lfb";e.appendChild(bd)}
  const n=u.lfSt||0;bd.textContent="Rubber "+n+"/"+CFG.stackCap;bd.classList.toggle("full",n>=CFG.upCost);
  e.classList.toggle("lf-g2",!!u.lfG2)}
 if(cur&&isL(cur)&&cur.side=="p"&&b.res){
  document.querySelectorAll(".acts button").forEach(bt=>{const m=/btMove\((\d+)\)/.exec(bt.getAttribute("onclick")||"");if(!m)return;const k=+m[1];
   bt.classList.toggle("lf-rdy",k<3&&(cur.lfSt||0)>=CFG.upCost&&!bt.disabled&&cur.lfUp==null);
   bt.classList.toggle("lf-up",cur.lfUp===k)})}}
const _render=render;
render=function(){const r=_render.apply(this,arguments);try{decorate()}catch(e){console.error("[luffy] affichage",e)}return r};

/* ---------- Fiche : stacks et état ---------- */
const _stx=stx;
stx=function(u){let h=_stx(u);const bo=[];
 if(isL(u)&&B){
  bo.push(`Stacks Rubber : ${u.lfSt||0}/${CFG.stackCap} (${CFG.upCost} pour une attaque améliorée${(u.lfSt||0)>=CFG.reflectMin?", renvoi des balles actif":""})`);
  if(u.lfUp!=null)bo.push("Attaque améliorée prête : "+u.mv[u.lfUp].nm);
  if(u.lfG2)bo.push(`Gear Second : PV max, Atk, Att. spé, Déf, Déf. spé +${pc(CFG.formAll-1)} %, Vitesse +${pc(CFG.formSpd-1)} %`);
  else if(bossIn(u))bo.push(`Gear Second : ${Math.min(CFG.bossUps,u.lfUC||0)}/${CFG.bossUps} attaques améliorées contre le boss`)}
 if(!bo.length)return h;
 const hint='<p class="hint" style="text-align:left">Aucun</p>',sp="<h4>⚠️ Malus actuels</h4>";
 const i=h.indexOf(sp);if(i<0)return h;
 const A=h.slice(0,i).replace(hint,"")+bo.map(x=>`<p>${x}</p>`).join("");
 return A+sp+h.slice(i+sp.length)};

/* ---------- Illustration Gear Second (combat) ---------- */
const sty=document.createElement("style");sty.id="luffy-art-css";
sty.textContent=`.${ART2}{background-image:url(assets/images/luffy-gear2.webp);background-size:cover;background-position:center 40%}`;
document.head.appendChild(sty);
if(typeof bacl=="function"&&!bacl.__artO){const _bacl=bacl;bacl=function(x){return(x&&x.artO)||_bacl.apply(this,arguments)};bacl.__artO=1}

/* ---------- Fiche « Formes » (form-view.js) ---------- */
(window.FORMVIEW=window.FORMVIEW||{})[NAME]=[
 {n:"Attaques améliorées",apply:Pu=>{Pu.mv=UPG.map((m,k)=>({...m,cd:Pu.mv&&Pu.mv[k]?Pu.mv[k].cd:undefined}))}},
 {n:"Gear Second",apply:Pu=>{Pu.mv=BASE.map((m,k)=>({...m,cd:Pu.mv&&Pu.mv[k]?Pu.mv[k].cd:undefined}));Pu.fst=Pu.fst||{};for(const q of["atk","spa","def","sdf"])perm(Pu,q,CFG.formAll);perm(Pu,"spd",CFG.formSpd);Pu.artO=ART2}}
];

window.LUFFY={CFG,NAME,isL,isBullet,arm,revert,swipeUp,gain,transform,formStats,UPG,PH2,BASE,VIDEO};
})();
