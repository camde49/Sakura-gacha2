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
   SOUS 40 % DE PV (passif) : toutes les stats +30 %, soin de 20 % des PV, illustration naruto-form1.jpg, la base devient « Coup de poing destructeur »
     (155 % de l'Attaque, +5 % de dégâts permanents à chaque coup) — animation NV.nrFist : grande aura rouge, il fonce, saute et frappe d'un énorme coup de poing.
   BOUTON D'ACTION LIBRE (case 4, au même endroit que le bouton de transformation de Sasuke ; sans perdre son tour) :
     · « Invocation » : sous 70 % de PV, s'il reste plus d'1 ennemi (et qu'il y en avait plusieurs au départ) : invoque la carte GAMABUNTA (1 fois par combat) ;
       cercle d'invocation au sol (four-symbols-seal.svg), grosse fumée, la carte apparaît.
     · « Transformation » : en forme rouge (sous 40 % de PV), si Gamabunta n'a pas été invoqué : après 1 tour ou tout de suite face à Sasuke (elle passe avant l'invocation) ;
       transition rapide, vidéo naruto-awakening.mp4 en plein écran, puis l'illustration devient naruto-form2.jpg. Aucun bonus de stats (KY_STATS = 1).
   GAMABUNTA (carte invoquée, stats = celles de Naruto × GAMA_MULT, à équilibrer) : base « Suiton » (120 % att. spé, −15 % de défense), avancée « Katon » (160 % att. spé,
     15 % de brûlure 2 tours), ultime « Slash rapide » (250 % de l'Attaque, exécute les ennemis sous 10 % de PV, boss exclus). Passif : base et avancée ont 40 % de chances de
     toucher tous les ennemis ; chaque exécution lui donne un bouclier de 15 % de ses PV max.
   FICHIERS À AJOUTER AU JEU
     assets/images/gamabunta.webp · assets/images/four-symbols-seal.svg · assets/images/naruto-form1.jpg · assets/images/naruto-form2.jpg · assets/video/naruto-awakening.mp4
   RÉGLAGES : tout est dans le bloc « Réglages » juste en dessous (pourcentages, nombre de clones, chance de leurre, bonus Sasuke, stats, forme, Gamabunta).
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
 STAT_MULT={mh:.85,atk:.85,spa:1,def:.85,sdf:.85,spd:1},   /* multiplicateurs des stats générées de la carte (1 = inchangé) */
 FORM_HP=.4,FORM_STATS=1.3,FORM_HEAL=.2,        /* sous 40 % de PV : stats ×1,3 et soin de 20 % des PV */
 FIST_PCT=155,FIST_BUFF=1.05,FIST_NAME="Coup de poing destructeur",   /* nouvelle base : 155 % de l'Attaque, +5 % de dégâts (permanent) à chaque coup */
 SUMMON_HP=.7,                                  /* invocation de Gamabunta possible à 70 % de PV ou moins */
 KY_STATS=1.2,KY_HEAL=.2,KY_REGEN=.1,           /* 2e forme (transformation) : stats ×1,2 · soin de 20 % à la transformation · +10 % de PV à chaque fin de tour (plus de clones) */
 KY_FIST_PCT=170,KY_TAIL_PCT=180,               /* 2e forme : base « Poing de chakra » (2 ennemis) · avancée « Queue déchaînée » (tous les ennemis) */
 GAMA="Gamabunta",GAMA_MULT={mh:1.6,atk:1.1,spa:1.1,def:1.1,sdf:1.1,spd:.7},   /* stats de Gamabunta = stats de base de Naruto × ces valeurs (à équilibrer) */
 GAMA_SUITON=120,GAMA_DEF=.85,GAMA_DEF_T=3,     /* Suiton : 120 % att. spé, défense ×0,85 pendant 3 tours */
 GAMA_KATON=160,GAMA_BURN=.15,GAMA_BURN_T=2,    /* Katon : 160 % att. spé, 15 % de brûlure pendant 2 tours */
 GAMA_SLASH=250,GAMA_EXEC=.1,GAMA_SHIELD=.15,   /* Slash rapide : 250 % de l'Attaque, exécute sous 10 % de PV, bouclier de 15 % des PV max par exécution */
 GAMA_AOE=.4,                                   /* base et avancée : 40 % de chances de toucher tous les ennemis */
 ART1="nrForm1",ART2="nrForm2",ART_G="nrGama",  /* classes d'illustration (voir CSS plus bas) */
 IMG_SEAL="assets/images/four-symbols-seal.svg",V_KY="assets/video/naruto-awakening.mp4",
 VFXK0="nrkFist",VFXK1="nrkTail",
 VFXF="nrFist",VFXG0="gbSuiton",VFXG1="gbKaton",VFXG2="gbSlash";

/* ---------- Aides moteur ---------- */
const SO=window.SOLO||{},STKs=SO.STK||["atk","spa","def","sdf","spd"];
const P=p=>Math.round(p*.6),pc=x=>Math.round(x*100);              /* 100 % de l'attaque = pw 60 */
const inB=()=>typeof B!="undefined"&&!!B&&Array.isArray(B.P)&&Array.isArray(B.E);
const AL=u=>u.side=="p"?B.P:B.E,FO=u=>u.side=="p"?B.E:B.P;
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
const PTXT_OLD="Avec Sasuke dans l’équipe : toutes ses stats +"+pc(SASUKE_MULT-1)+" %. À la fin de chaque tour, crée 1 clone (1 PV, attaque de base uniquement, "+CLONES_MAX+" au maximum) ; chaque clone a "+pc(CLONE_DECOY)+" % de chances d’attirer une attaque visant Naruto. Avec "+CLONES_MAX+" clones sur le terrain, « Clone throw » devient « 2k Barrage »";
const PTXT0=PTXT_OLD+". Sous "+pc(FORM_HP)+" % de PV : toutes ses stats +"+pc(FORM_STATS-1)+" %, il se soigne de "+pc(FORM_HEAL)+" % de ses PV, sa base devient « "+FIST_NAME+" » ("+FIST_PCT+" %, +"+pc(FIST_BUFF-1)+" % de dégâts permanents à chaque coup) et il change d’apparence. Bouton d’action libre : sous "+pc(SUMMON_HP)+" % de PV, s’il reste plus d’1 ennemi, il invoque Gamabunta ; en forme rouge, s’il ne l’a pas invoqué, il peut se transformer (après 1 tour, ou tout de suite face à Sasuke)";
const PTXT=PTXT0+". Dès la forme rouge, il ne peut plus invoquer Gamabunta. Après la transformation : toutes ses stats +"+pc(KY_STATS-1)+" %, il se soigne de "+pc(KY_HEAL)+" % de ses PV, ses trois attaques changent, il ne crée plus de clone et se soigne de "+pc(KY_REGEN)+" % de ses PV à la fin de chaque tour";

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
  u.nrC0={...u.mv[0]};                                /* la base d'origine, copiée par les clones même après le changement de forme */
  /* avancée : Clone throw, ou 2k Barrage quand il y a 3 clones (échangées par sync) */
  const b1=u.mv[1];
  u.nrCT={...b1,nm:"Clone throw",t:"p",pw:P(THROW_PCT),hits:THROW_HITS,aoe:0,ds:DS1,...V(VFX1)};delete u.nrCT.two;
  u.nrBR={...b1,nm:"2k Barrage",t:"p",pw:P(BARRAGE_PCT),aoe:0,ds:DS2,...V(VFX2)};delete u.nrBR.hits;delete u.nrBR.two;
  u.mv[1]=u.nrCT;
  if(typeof PS!="undefined")PS[PID]=["Ninja aux mille clones",PTXT];
  u.ps=[PID];
  /* case 4 : bouton d'action libre (Invocation de Gamabunta, puis Transformation) */
  u.mv[4]={k:4,t:"s",nm:"Invocation",so:1,sup:1,self:1,fa:"nrs",sm:"1×",ds:SUM_DS}}
 return u};

/* « Clone throw » ↔ « 2k Barrage » selon le nombre de clones vivants */
function sync(u){if(!isN(u)||u.nrKy||!inB()||!u.nrCT||!u.nrBR||!u.side)return;
 const want=clones(u).length>=CLONES_MAX?u.nrBR:u.nrCT;
 if(u.mv[1]!==want)u.mv[1]=want}
if(typeof av=="function"){const _av=av;
 av=function(u){try{sync(u)}catch(e){}const a=_av.apply(this,arguments);
  try{if(isN(u)){const ph=phase(u);if(ph){setBtn(u,ph);if(!a.includes(4))a.push(4)}}}catch(e){console.error("[naruto-fx] bouton",e)}
  return a}}
if(typeof render=="function"){const _r=render;
 render=function(){try{if(inB())for(const x of[...B.P,...B.E])sync(x)}catch(e){}return _r.apply(this,arguments)}}
if(typeof doAct=="function"){const _da=doAct;
 doAct=function(u,k,t){
  try{sync(u)}catch(e){}
  const mv=u&&u.mv&&u.mv[k];
  /* Gamabunta : base et avancée ont 40 % de chances de toucher tous les ennemis */
  try{if(isG(u)&&mv&&(k==0||k==1)&&inB()){const all=Math.random()<GAMA_AOE;mv.aoe=all?6:0;
    if(all)lg("🐸 "+u.n+" : l’attaque touche tous les ennemis !");
    else if(!t||t.hp<=0||t.side===u.side){const F=live(FO(u));if(F.length)t=rnd(F)}}}
  catch(e){console.error("[naruto-fx] zone",e)}
  const r=_da.call(this,u,k,t);
  try{
   if(mv&&isG(u)&&(k==0||k==1))mv.aoe=0;
   if(BARRAGE_CONSUMES_CLONES&&mv&&isN(u)&&mv===u.nrBR)for(const c of clones(u)){c.hp=0;c.dead=1;c.rmv=1;lg("💨 Un clone de "+u.n+" disparaît")}
   /* Coup de poing destructeur : +5 % de dégâts permanents */
   if(mv&&mv.fist&&isN(u)&&u.hp>0){perm(u,"atk",FIST_BUFF);u.fx="💥 +"+pc(FIST_BUFF-1)+" %";lg("💥 "+u.n+" : ses dégâts augmentent de "+pc(FIST_BUFF-1)+" % (permanent)")}
   if(mv&&isG(u)&&inB()){
    if(mv.gk&&B.ht)for(const x of B.ht){if(!x||x===u||x.hp<=0||x.side===u.side)continue;
     if(Math.random()<GAMA_BURN){x.brn=Math.max(x.brn||0,GAMA_BURN_T);x.fx="🔥 Brûlure";lg("🔥 "+x.n+" est brûlé pendant "+GAMA_BURN_T+" tours")}}
    if(mv.gs&&u.hp>0)execAll(u)}}
  catch(e){console.error("[naruto-fx] action",e)}
  return r}}

/* ---------- 2) Clones ---------- */
function mkClone(s){
 const c=mkU(POOL.find(z=>z.n==s.n),s.side,s.sh);
 c.mh=c.hp=1;["atk","spa","def","sdf","spd"].forEach(q=>c[q]=s[q]);
 const m0={...(s.nrC0||s.mv[0])};if(ANIM)m0.vfx=VFXC;
 c.mv=[m0];c.ps=[];c.need=1e9;c.ch=0;c.cd=9999;
 c.clo=s;c.owner=s;c.isCl=1;c.fbf=[];c.fst=s.fst?{...s.fst}:null;
 AL(s).push(c);if(B.order)B.order.push(c);return c}

async function spawn(o){const b=B;if(!inB()||b.over||!o||o.hp<=0||o.nrKy)return;
 if(clones(o).length>=CLONES_MAX||live(AL(o)).length>=MAX_UNITS)return;
 const c=mkClone(o),n=clones(o).length;
 lg("💨 "+o.n+" crée un clone ("+n+"/"+CLONES_MAX+")"+(n>=CLONES_MAX?" · « Clone throw » devient « 2k Barrage »":""));
 rb();await spawnFx(c);if(B===b)rb()}

/* début du combat : Sasuke dans l'équipe → toutes les stats +50 % */
if(typeof kzInit=="function"){const _ki=kzInit;
 kzInit=function(b){const r=_ki.apply(this,arguments);
  try{b.nrE0={p:live(b.E).length,e:live(b.P).length}}catch(e){}
  try{for(const A of[b.P,b.E])for(const u of[...A]){if(!isN(u))continue;
   if(A.some(z=>z!==u&&z.n==SASUKE&&!z.isCl)){permAll(u,SASUKE_MULT);u.fx="+"+pc(SASUKE_MULT-1)+" %";
    b.log&&b.log.push("🍥 "+u.n+" : Sasuke est dans l’équipe, toutes ses stats +"+pc(SASUKE_MULT-1)+" %")}}}
  catch(e){console.error("[naruto-fx] sasuke",e)}
  return r}}

/* fin de chaque tour : 1 clone de plus (3 au maximum) */
if(typeof kzTick=="function"){const _kt=kzTick;
 kzTick=function(){const b=B,r=_kt.apply(this,arguments);
  try{if(b&&B===b&&!b.over)for(const u of live([...b.P,...b.E])){if(!isN(u))continue;
   checkForm(u);
   if(u.nrKy){const hl=u.bld>0?0:Math.max(0,Math.min(u.mh-u.hp,Math.round(u.mh*KY_REGEN)));   /* saignement : pas de soin */
    if(hl){u.hp+=hl;u.fx="💚 +"+hl;lg("💚 "+u.n+" se régénère (+"+hl+" PV)")}continue}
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
  const r=_hit.call(this,a,d,mv);
  try{if(isN(d))checkForm(d)}catch(e){console.error("[naruto-fx] forme",e)}
  return r}}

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

/* ---------- 2b) Forme sous 40 % de PV, Gamabunta, bouton d'action libre, éveil ---------- */
const DSF="Inflige "+FIST_PCT+" % de son Attaque à 1 ennemi et augmente ses dégâts de "+pc(FIST_BUFF-1)+" % (permanent, cumulable)<br>Une grande aura rouge jaillit, il fonce sur l’adversaire, saute et lui met un énorme coup de poing.";
const SUM_DS="Invoque Gamabunta (sans perdre son tour, 1 seule fois par combat)<br>Disponible sous "+pc(SUMMON_HP)+" % de PV, s’il reste plus d’1 ennemi (et qu’il y en avait plusieurs au début du combat).";
const KY_DS="Transformation (sans perdre son tour, 1 seule fois)<br>Disponible en forme rouge (sous "+pc(FORM_HP)+" % de PV) si Gamabunta n’a pas été invoqué : après 1 tour, ou tout de suite face à Sasuke.<br>Toutes ses stats +"+pc(KY_STATS-1)+" % et soin de "+pc(KY_HEAL)+" % des PV. Nouvelles attaques.";
const KY0_DS="Inflige "+KY_FIST_PCT+" % de son Attaque à 2 ennemis<br>Son aura forme un immense poing rouge transparent qui s’écrase sur eux.";
const KY1_DS="Inflige "+KY_TAIL_PCT+" % de son Attaque à tous les ennemis<br>Il pousse un cri, puis fonce sur les ennemis un par un et les frappe avec sa queue de chakra.";
const isG=u=>!!(u&&u.nrG&&!u.isCl);
const sasukeFoe=u=>inB()&&FO(u).some(x=>x&&x.n==SASUKE&&!x.isCl);
const canSummon=u=>!u.nrGd&&!u.nrF1&&u.hp<=u.mh*SUMMON_HP&&live(FO(u)).length>1&&!!B.nrE0&&B.nrE0[u.side]>1&&live(AL(u)).length<MAX_UNITS;
const canKy=u=>!!u.nrF1&&!u.nrGd&&!u.nrKy&&((B.round||1)>(u.nrF1R||0)||sasukeFoe(u));
/* phase du bouton : « ky » (transformation) passe avant « gama » (invocation) ; elle devient disponible 1 tour après la forme rouge, ou tout de suite face à Sasuke */
function phase(u){if(!isN(u)||u.hp<=0||u.imm>0||!inB()||B.over)return null;
 if(canKy(u))return"ky";if(canSummon(u))return"gama";return null}
function setBtn(u,ph){const m=u.mv[4];if(!m)return;
 if(ph=="ky"){m.nm="Transformation";m.sm="1×";m.ds=KY_DS}else{m.nm="Invocation";m.sm="1×";m.ds=SUM_DS}}

/* sous 40 % de PV : stats +30 %, soin de 20 %, nouvelle apparence, base « Coup de poing destructeur » */
function checkForm(d){if(!isN(d)||d.nrF1||d.hp<=0||!inB()||d.hp>=d.mh*FORM_HP)return;
 d.nrF1=1;d.nrF1R=B.round||1;permAll(d,FORM_STATS);
 const hl=Math.max(0,Math.min(d.mh-d.hp,Math.round(d.mh*FORM_HEAL)));d.hp+=hl;
 d.artO=ART1;d.fx="💚 +"+hl+" · +"+pc(FORM_STATS-1)+" %";
 d.mv[0]={...d.mv[0],nm:FIST_NAME,t:"p",pw:P(FIST_PCT),aoe:0,fist:1,ds:DSF,...(ANIM?{vfx:VFXF,pre:1}:{})};delete d.mv[0].hits;delete d.mv[0].two;
 lg("🔥 "+d.n+" passe sous "+pc(FORM_HP)+" % de PV : toutes ses stats +"+pc(FORM_STATS-1)+" %, il se soigne de "+hl+" PV · sa base devient « "+FIST_NAME+" »");
 Q({fn:()=>(window.SGHUSH||(f=>f()))(()=>formFx(d))})}

/* Gamabunta : carte invoquée */
function mkGama(n){
 const base=POOL.find(z=>z.n==NAME),g=mkU({...base,n:GAMA,e:"🐸"},n.side,0);
 for(const k of Object.keys(GAMA_MULT))g[k]=Math.max(1,Math.round(n[k]*GAMA_MULT[k]));
 g.hp=g.mh;g.need=Math.round(g.mh*(g.ndr||.8));g.ch=0;g.fbf=g.fbf||[];g.o={atk:g.atk,spa:g.spa,def:g.def,sdf:g.sdf,spd:g.spd};
 const V=nm=>ANIM?{vfx:nm,pre:1}:{};
 Object.assign(g.mv[0],{nm:"Suiton",t:"s",pw:P(GAMA_SUITON),aoe:0,db:["def",GAMA_DEF,GAMA_DEF_T],
  ds:"Inflige "+GAMA_SUITON+" % de son Att. spé à 1 ennemi et baisse sa défense de "+pc(1-GAMA_DEF)+" % ("+GAMA_DEF_T+" tours)<br>"+pc(GAMA_AOE)+" % de chances de toucher tous les ennemis (plusieurs boules d’eau)",...V(VFXG0)});
 Object.assign(g.mv[1],{nm:"Katon",t:"s",pw:P(GAMA_KATON),aoe:0,gk:1,
  ds:"Inflige "+GAMA_KATON+" % de son Att. spé à 1 ennemi, "+pc(GAMA_BURN)+" % de chances de brûler "+GAMA_BURN_T+" tours<br>"+pc(GAMA_AOE)+" % de chances de toucher tous les ennemis (plusieurs boules de feu)",...V(VFXG1)});
 Object.assign(g.mv[2],{nm:"Slash rapide",t:"p",pw:P(GAMA_SLASH),aoe:0,gs:1,
  ds:"Inflige "+GAMA_SLASH+" % de son Attaque à 1 ennemi et exécute les ennemis sous "+pc(GAMA_EXEC)+" % de PV (hors boss)",...V(VFXG2)});
 for(const i of[0,1,2]){delete g.mv[i].hits;delete g.mv[i].two}
 if(typeof PS!="undefined")PS.pnrg=["Chef des crapauds","Sa base et son attaque avancée ont "+pc(GAMA_AOE)+" % de chances de toucher tous les adversaires. Quand il exécute un ennemi : bouclier de "+pc(GAMA_SHIELD)+" % de ses PV max"];
 g.ps=["pnrg"];g.nrG=1;g.owner=n;g.artO=ART_G;
 AL(n).push(g);if(B.order)B.order.push(g);return g}
/* Slash rapide : exécute les ennemis sous 10 % de PV (hors boss), bouclier de 15 % des PV max par exécution */
function execAll(u){const out=[];
 for(const x of live(FO(u))){if(x.boss||x.hp>=x.mh*GAMA_EXEC)continue;B.lhA=u;x.hp=0;x.fx="⚔️ Exécuté";ko(x);out.push(x)}
 if(!out.length)return;
 const sh=Math.round(u.mh*GAMA_SHIELD)*out.length;u.shd=Math.round((u.shd||0)+sh);u.fx="🛡️ +"+sh;
 lg("⚔️ "+u.n+" exécute "+out.map(x=>x.n).join(", ")+" · il gagne "+sh+" de bouclier");
 if(typeof chkOver=="function")chkOver()}
async function summon(u){const b=B;u.nrGd=1;
 const g=mkGama(u);lg("🐸 "+u.n+" invoque "+GAMA+" !");
 rb();await summonFx(g);if(B===b)rb()}
function doKy(u){u.nrKy=1;permAll(u,KY_STATS);
 const hl=u.bld>0?0:Math.max(0,Math.min(u.mh-u.hp,Math.round(u.mh*KY_HEAL)));u.hp+=hl;u.fx="🌀 +"+pc(KY_STATS-1)+" % · 💚 +"+hl;
 const V=n=>ANIM?{vfx:n,pre:1}:{};
 /* nouveau kit : on remplace les trois attaques */
 const m0={...u.mv[0],nm:"Poing de chakra",t:"p",pw:P(KY_FIST_PCT),aoe:2,fist:0,ds:KY0_DS,...V(VFXK0)};
 const m1={...(u.nrCT||u.mv[1]),nm:"Queue déchaînée",t:"p",pw:P(KY_TAIL_PCT),aoe:9,ds:KY1_DS,...V(VFXK1)};
 for(const m of[m0,m1]){delete m.hits;delete m.two}
 u.mv[0]=m0;u.mv[1]=m1;
 if(u.mv[2])u.mv[2]={...u.mv[2],nm:"Rasengan Vermillon",...(ANIM?{vfx:"rasenganV",pre:1}:{})};
 lg("🌀 "+u.n+" se transforme : toutes ses stats +"+pc(KY_STATS-1)+" %, il se soigne de "+hl+" PV et change d’attaques")}

/* bouton d'action libre (joueur) : openStage doit être appelé tout de suite (geste du joueur → plein écran autorisé) */
async function act(u,ph){const b=B;b.busy=1;const st=ph=="ky"?openStage():null;
 try{if(ph=="gama")await summon(u);else{doKy(u);rb();await (window.SGHUSH||(f=>f()))(()=>scene(st));u.artO=ART2;rb()}}
 catch(e){console.error("[naruto-fx] action libre",e);if(st)closeStage(st)}
 finally{if(B===b)b.busy=0;rb()}}
if(typeof btMove=="function"){const _bm=btMove;
 btMove=function(k){const b=B;
  if(k==4&&b&&b.cur&&isN(b.cur)){const ph=phase(b.cur);if(!b.res||b.over||b.busy||!ph)return;sfx("click");act(b.cur,ph);return}
  return _bm.apply(this,arguments)}}
/* ennemi / combat automatique : invocation ou transformation sans vidéo */
if(typeof btAI=="function"){const _ai=btAI;
 btAI=function(u){
  try{if(isN(u)){const ph=phase(u);
   if(ph=="gama"){u.nrGd=1;const o=u;Q({trf:1,fn:()=>summon(o)})}
   else if(ph=="ky"){doKy(u);const o=u;Q({trf:1,fn:async()=>{await (window.SGHUSH||(f=>f()))(()=>banner("TRANSFORMATION","Toutes les stats +"+pc(KY_STATS-1)+" % · soin de "+pc(KY_HEAL)+" % des PV","#ffb04a","#c04000"));o.artO=ART2;rb()}})}}}
  catch(e){console.error("[naruto-fx] ia",e)}
  return _ai.apply(this,arguments)}}

/* ---- illustrations (CSS) ---- */
if(typeof document!="undefined"){const cssN=document.createElement("style");
 cssN.textContent=`.${ART1}{background-image:url(assets/images/naruto-form1.jpg);background-size:cover;background-position:center 20%}
.${ART2}{background-image:url(assets/images/naruto-form2.jpg);background-size:cover;background-position:center 20%}
i.ca.${ART_G}{background-image:url(assets/images/gamabunta.webp);background-size:contain!important;background-repeat:no-repeat;background-position:center bottom!important;background-color:#2b1d33}
.nrk-root{position:fixed;inset:0;z-index:99999;background:#000;overflow:hidden;font-family:system-ui,sans-serif;color:#fff}
.nrk-bg{position:absolute;inset:0;opacity:0;background:radial-gradient(circle at 50% 50%,#ffb04a 0,#c23a05 38%,#3a0500 75%,#000 100%)}
.nrk-t{position:absolute;left:0;right:0;top:50%;margin-top:-.5em;text-align:center;font-weight:900;font-size:clamp(34px,11vmin,84px);letter-spacing:8px;color:#fff;opacity:0;text-shadow:0 0 14px #ff8a1a,0 0 40px #d02000}
.nrk-f{position:absolute;inset:0;background:#fff;opacity:0}
.nrk-m{position:fixed;inset:0;z-index:99998;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:system-ui,sans-serif;opacity:0}`;
 document.head.appendChild(cssN)}

/* ---- transition rapide puis vidéo plein écran paysage (même principe que Sasuke) ---- */
const tn=(...a)=>{try{if(typeof tone=="function")tone(...a)}catch(e){}},nzo=(...a)=>{try{if(typeof noise=="function")noise(...a)}catch(e){}};
function openStage(){
 const root=document.createElement("div");root.className="nrk-root";
 root.innerHTML='<div class="nrk-bg"></div><div class="nrk-t">ÉVEIL</div><div class="nrk-f"></div>';
 document.body.appendChild(root);
 try{const r=root.requestFullscreen&&root.requestFullscreen({navigationUI:"hide"});
  if(r&&r.then)r.then(()=>{try{const o=screen.orientation;if(o&&o.lock)o.lock("landscape").catch(()=>{})}catch(e){}}).catch(()=>{})}catch(e){}
 return root}
function closeStage(root){
 try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{})}catch(e){}
 try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}
 try{root.remove()}catch(e){}}
async function scene(root){
 const q=s=>root.querySelector(s),bg=q(".nrk-bg"),tx=q(".nrk-t"),fl=q(".nrk-f");
 tn(60,0,.5,"sine",.3,36);nzo(0,.5,.25);tn(200,0,.7,"sawtooth",.05,1200);
 bg.animate([{opacity:0,transform:"scale(.4)"},{opacity:1,transform:"scale(1)"}],{duration:350,easing:"ease-out",fill:"forwards"});
 tx.animate([{opacity:0,transform:"scale(2.4)"},{opacity:1,transform:"scale(1)"}],{duration:380,delay:120,easing:"ease-out",fill:"forwards"});
 fl.animate([{opacity:0},{opacity:.9,offset:.2},{opacity:0}],{duration:420});
 await wait(900);
 await new Promise(r=>{for(const e of[bg,tx])e.animate([{opacity:1},{opacity:0}],{duration:250,fill:"forwards"});setTimeout(r,260)});
 await playVideo(root,V_KY);
 await new Promise(r=>{root.animate([{opacity:1},{opacity:0}],{duration:350,fill:"forwards"});setTimeout(r,360)});
 closeStage(root)}
function playVideo(root,src){return new Promise(res=>{
 root.innerHTML="";
 const box=document.createElement("div"),vd=document.createElement("video");
 vd.src=src;vd.playsInline=true;vd.setAttribute("playsinline","");vd.preload="auto";
 vd.style.cssText="width:100%;height:100%;object-fit:contain;background:#000;display:block";
 box.appendChild(vd);root.appendChild(box);
 /* format paysage : si l'écran est en portrait, on tourne la vidéo de 90° pour qu'elle remplisse l'écran */
 const fit=()=>{const w=innerWidth,h=innerHeight;
  box.style.cssText=h>w?"position:absolute;top:0;left:"+w+"px;width:"+h+"px;height:"+w+"px;transform-origin:0 0;transform:rotate(90deg)":"position:absolute;inset:0"};
 fit();addEventListener("resize",fit);
 let end=false;const finish=()=>{if(end)return;end=true;removeEventListener("resize",fit);try{vd.pause()}catch(e){}res()};
 vd.onended=finish;vd.onerror=finish;root.onclick=finish;                  /* toucher l'écran passe la vidéo */
 const p=vd.play();if(p&&p.catch)p.catch(()=>{vd.muted=true;const r=vd.play();if(r&&r.catch)r.catch(finish)});
 setTimeout(finish,15000)})}

/* annonce courte (forme rouge, transformation d'un ennemi) */
async function banner(title,sub,col,gl){
 try{const o=document.createElement("div");o.className="nrk-m";
  o.style.background="radial-gradient(circle,"+gl+"55 0,rgba(20,0,0,.75) 75%)";
  o.innerHTML='<div style="font-weight:900;font-size:clamp(26px,8vmin,60px);letter-spacing:5px;color:'+col+';text-shadow:0 0 12px '+gl+',0 0 30px '+gl+'">'+title+'</div><div style="margin-top:10px;font-size:clamp(12px,3.4vmin,20px);color:#fff;text-shadow:0 0 8px #000">'+sub+'</div>';
  document.body.appendChild(o);
  tn(80,0,.6,"sawtooth",.1,40);nzo(0,.5,.25);
  o.animate([{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.7},{opacity:0}],{duration:1300,fill:"forwards"});
  await wait(1300);o.remove()}catch(e){console.error("[naruto-fx] annonce",e)}}
async function formFx(u){
 try{rb();
  if(ANIM){const e=uEl(u);if(e){const T=ctr(e);glow(e,"#ff2a14",1400);pillar(T,"#ff3a20",T.w*1.1,innerHeight*.7,900);gather(T,"#ff3a20",14,100,900);shakeScr(1.2);flash("#ff2a14",.3)}}
  await banner("AURA ROUGE","Toutes les stats +"+pc(FORM_STATS-1)+" % · soin de "+pc(FORM_HEAL)+" % des PV","#ff5a3a","#a00000")}
 catch(e){console.error("[naruto-fx] forme",e)}}

/* invocation : cercle d'invocation au sol, grosse fumée, la carte apparaît */
async function summonFx(g){
 const e0=typeof uEl=="function"?uEl(g):null;if(e0)e0.style.visibility="hidden";           /* masquée dès le rendu, avant le premier affichage */
 if(!ANIM){if(e0)e0.style.visibility="";return}
 let img=null,e=e0;
 try{await wait(30);e=uEl(g)||e0;if(!e)return;e.style.visibility="hidden";
  const T=ctr(e),S=Math.max(T.w*2.7,240),cx=T.x,cy=T.y+T.h*.42;
  img=document.createElement("img");img.src=IMG_SEAL;img.alt="";
  img.style.cssText="position:fixed;left:"+(cx-S/2)+"px;top:"+(cy-S/2)+"px;width:"+S+"px;height:"+S+"px;pointer-events:none;z-index:70;opacity:0;filter:invert(1) drop-shadow(0 0 10px #ffb04a) drop-shadow(0 0 26px #ff7a1a);transform-origin:50% 50%";
  document.body.appendChild(img);
  const tf=(r,s)=>"perspective(800px) rotateX(68deg) rotate("+r+"deg) scale("+s+")";
  img.animate([{opacity:0,transform:tf(0,.35)},{opacity:1,transform:tf(90,1),offset:.3},{opacity:1,transform:tf(250,1.05),offset:.8},{opacity:0,transform:tf(330,1.15)}],{duration:2100,easing:"ease-out",fill:"forwards"});
  snd(70,1.2,"sine",.25,35);nz(.6,.1);
  /* 0,7 s : explosion de fumée */
  setTimeout(()=>{try{smoke({x:cx,y:T.y},"rgba(238,238,238,.95)",N(22),T.w*.75,1500,0,T.w*.9);smoke({x:cx,y:T.y+T.h*.2},"rgba(120,110,100,.85)",N(12),T.w*.6,1400,120,T.w*.7);
   flash("#fff6e0",.35);shakeScr(1.4);hitS();nz(.9,.3);snd(55,.9,"sine",.3,25)}catch(x){}},700);
  /* 0,95 s : la carte surgit de la fumée */
  setTimeout(()=>{try{e.style.visibility="";e.animate([{opacity:0,transform:"scale(.35) translateY(40px)"},{opacity:1,transform:"none"}],{duration:650,easing:"cubic-bezier(.2,.9,.25,1.1)"})}catch(x){}},950);
  await wait(2150)}
 catch(x){console.error("[naruto-fx] invocation",x)}
 finally{if(e)e.style.visibility="";if(img)img.remove()}}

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

/* projectile (boule d'eau / de feu) avec traînée, et trait de lame */
function trail(x,y,col,sz){const d=document.createElement("div");
 d.style.cssText="position:fixed;left:0;top:0;width:"+sz+"px;height:"+sz+"px;border-radius:50%;pointer-events:none;z-index:9390;background:"+col+";opacity:.7;filter:blur(2px)";
 d.style.transform="translate("+(x-sz/2)+"px,"+(y-sz/2)+"px) scale(1)";document.body.appendChild(d);
 try{d.animate([{opacity:.7,transform:d.style.transform},{opacity:0,transform:"translate("+(x-sz/2)+"px,"+(y-sz/2)+"px) scale(.25)"}],{duration:280}).finished.catch(()=>{}).then(()=>d.remove())}catch(e){d.remove()}}
function proj(A,T,col,core,size,ms,arc){const el=document.createElement("div");
 el.style.cssText="position:fixed;left:0;top:0;width:"+size+"px;height:"+size+"px;border-radius:50%;pointer-events:none;z-index:9400;will-change:transform;background:radial-gradient(circle,"+core+" 0,"+col+" 52%,rgba(255,255,255,0) 72%);box-shadow:0 0 "+Math.round(size*.8)+"px "+col;
 document.body.appendChild(el);let last=0;
 return tween(ms,p=>{const x=lerp(A.x,T.x,p),y=lerp(A.y,T.y,p)-Math.sin(p*Math.PI)*(arc||0);
  el.style.transform="translate("+(x-size/2).toFixed(1)+"px,"+(y-size/2).toFixed(1)+"px) scale("+(.55+.45*p).toFixed(2)+")";
  if(p-last>.07){last=p;trail(x,y,col,size*.6)}}).then(()=>el.remove())}
function cut(T,ang,len,col,w,ms){const d=document.createElement("div");
 d.style.cssText="position:fixed;left:"+(T.x-len/2)+"px;top:"+(T.y-w/2)+"px;width:"+len+"px;height:"+w+"px;border-radius:"+w+"px;pointer-events:none;z-index:9450;background:linear-gradient(90deg,rgba(255,255,255,0),"+col+" 25%,#fff 50%,"+col+" 75%,rgba(255,255,255,0));box-shadow:0 0 14px "+col+";transform-origin:50% 50%";
 document.body.appendChild(d);
 try{d.animate([{transform:"rotate("+ang+"deg) scaleX(0)",opacity:1},{transform:"rotate("+ang+"deg) scaleX(1)",opacity:1,offset:.35},{transform:"rotate("+ang+"deg) scaleX(1)",opacity:0}],{duration:ms,easing:"ease-out",fill:"forwards"}).finished.catch(()=>{}).then(()=>d.remove())}catch(e){d.remove()}}
const WATER=["#4ac0ff","#eaf9ff"],FIRE=["#ff7a1a","#fff2b0"];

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

/* ---------- Coup de poing destructeur (forme rouge) : grande aura rouge, il fonce, saute et frappe d'un énorme coup de poing ---------- */
NV[VFXF]=async function(u,v){
 const c=ctx(u,v);if(!c)return;
 const{a,A,el,T0,Tg,W,H,sgn}=c,TL=2.5,S=mk(),an=[],sp=lspec(u),RED="#ff2a14",RED2="#ff7a1a";
 const up=Math.min(H*.26,Math.max(100,T0.h*.9));
 const P1={x:Tg.x-sgn*T0.w*.95,y:Tg.y+T0.h*.1},J={x:Tg.x-sgn*T0.w*.45,y:Tg.y-up},K={x:Tg.x-sgn*T0.w*.3,y:Tg.y-T0.h*.05},G={x:Tg.x,y:Tg.y+T0.h*.1};
 const rel=p=>({x:p.x-A.x,y:p.y-A.y}),p1=rel(P1),pj=rel(J),pk=rel(K);
 const size=Math.max(A.w,A.h)*2.6,aura=document.createElement("div");
 aura.style.cssText="position:fixed;left:0;top:0;width:"+size+"px;height:"+size+"px;border-radius:50%;pointer-events:none;z-index:9300;mix-blend-mode:screen;opacity:0;background:radial-gradient(circle,rgba(255,80,40,.8) 0,rgba(220,20,10,.5) 38%,rgba(120,0,0,0) 70%)";
 document.body.appendChild(aura);
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 try{
  an.push(track(a,TL,[[0,0,0,0,1,"linear"],[.55,0,0,0,1.05,"ease-in"],[1.0,p1.x,p1.y,sgn*10,1.06,"ease-out"],[1.3,pj.x,pj.y,-sgn*14,1.1,"ease-in"],[1.5,pk.x,pk.y,sgn*40,1.12,"ease-out"],[1.7,pk.x+sgn*10,pk.y-6,sgn*20,1.05,"ease-in-out"],[TL,0,0,0,1]]));
  an.push(track(el,TL,[[0,0,0,0,1,"linear"],[1.5,0,0,0,1,"ease-out"],[1.8,sgn*70,-20,sgn*28,1,"ease-in-out"],[2.1,sgn*20,0,sgn*6,1,"ease-in-out"],[TL,0,0,0,1]]));
  /* l'aura suit la carte pendant toute l'attaque */
  tween(TL*1000,p=>{if(!a.isConnected)return;const q=ctr(a),f=1+.08*Math.sin(performance.now()/60);
   aura.style.transform="translate("+(q.x-size/2).toFixed(1)+"px,"+(q.y-size/2).toFixed(1)+"px) scale("+f.toFixed(3)+")";
   aura.style.opacity=String(Math.min(1,p*8)*(1-Math.max(0,(p-.86)/.14)))});
  /* 0 → 0,6 s : l'aura rouge jaillit */
  glow(a,RED,2000);pillar({x:A.x,y:A.y},RED,A.w*1.2,H*.9,800);glowDisc(A,RED,A.w*2,A.h*2,900);gather(A,RED,14,90,600);
  shakeScr(.9);snd(80,.9,"sawtooth",.1,300);nz(.6,.12);flash(RED,.25);
  /* 0,6 → 1,0 s : il fonce (images rémanentes rouges) */
  if(sp)for(let i=0;i<4;i++)S.at(620+i*90,()=>{const q=ctr(a),g=mkG(sp);g.style.boxShadow="0 0 14px "+RED;g.style.borderColor="#ff8a7a";put(g,q.x,q.y,0,1);g.style.opacity=".55";popOut(g,320)});
  S.at(600,()=>{swS();snd(200,.4,"sawtooth",.05,900)});
  /* 1,0 → 1,3 s : il saute */
  S.at(1050,()=>{puff({x:P1.x,y:P1.y+A.h*.35},6,34,38);swS()});
  /* 1,5 s : énorme coup de poing */
  S.at(1500,()=>{hitFx(G,RED2,12);shock(G,RED,420,800);ring(G,WHT,4.6);ring(G,RED,3.4);burst(G,RED,22,150);sparks(G,WHT,8,60);puff(G,7,50,46);
   flash("#ff4a3a",.55);flashEl(el,RED);shakeScr(2.4);nz(.8,.3);snd(60,.8,"sine",.35,25);snd(140,.3,"square",.18,50)});
  await wait(TL*1000+60)}
 catch(e){console.error("[naruto-fx] coup de poing destructeur",e)}
 finally{S.clear();an.forEach(x=>{try{x&&x.cancel()}catch(e){}});aura.remove();a.style.zIndex=prevZ}};

/* ---------- Gamabunta : Suiton (boule d'eau à grande vitesse ; une par cible quand l'attaque touche tout le monde) ---------- */
NV[VFXG0]=async function(u,v){
 const o=nT(u,v);if(!o||!o.a||!o.ts||!o.ts[0])return;
 const{a,A,ts}=o,S=mk(),sgn=Math.sign(ctr(ts[0]).x-A.x)||1,mouth={x:A.x+sgn*A.w*.18,y:A.y-A.h*.08};
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 try{
  glow(a,BLU,700);bump(a,-sgn*10,0,250);snd(300,.3,"sine",.06,900);nz(.2,.1);gather(mouth,BLU,8,50,300);
  const jobs=ts.map((e,i)=>new Promise(res=>S.at(300+i*110,()=>{const T=ctr(e),Tp={x:T.x,y:T.y};swS();
   proj(mouth,Tp,WATER[0],WATER[1],34,260,0).then(()=>{hitFx(Tp,"#7fd0ff",10);ring(Tp,"#bfe6ff",2.6);burst(Tp,WHT,6,50);flashEl(e,BLU);bump(e,sgn*12,-4,160);res()})})));
  await Promise.all(jobs);await wait(450)}
 catch(e){console.error("[naruto-fx] suiton",e)}
 finally{S.clear();a.style.zIndex=prevZ}};

/* ---------- Gamabunta : Katon (boule de feu ; plusieurs quand l'attaque touche tout le monde) ---------- */
NV[VFXG1]=async function(u,v){
 const o=nT(u,v);if(!o||!o.a||!o.ts||!o.ts[0])return;
 const{a,A,ts}=o,S=mk(),sgn=Math.sign(ctr(ts[0]).x-A.x)||1,mouth={x:A.x+sgn*A.w*.18,y:A.y-A.h*.08};
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 try{
  glow(a,ORG,900);bump(a,-sgn*12,0,300);snd(180,.6,"sawtooth",.06,700);nz(.4,.12);gather(mouth,ORG,10,60,450);puff(mouth,3,16,22);
  const jobs=ts.map((e,i)=>new Promise(res=>S.at(500+i*130,()=>{const T=ctr(e),Tp={x:T.x,y:T.y};swS();nz(.3,.2);
   proj(mouth,Tp,FIRE[0],FIRE[1],46,430,24).then(()=>{hitFx(Tp,ORG,12);shock(Tp,ORG,280,560);ring(Tp,"#ff4a1a",3);burst(Tp,"#ff4a1a",14,90);puff(Tp,5,34,36);flashEl(e,ORG);bump(e,sgn*14,-5,170);flash(ORG,.18);res()})})));
  await Promise.all(jobs);shakeScr(1);await wait(500)}
 catch(e){console.error("[naruto-fx] katon",e)}
 finally{S.clear();a.style.zIndex=prevZ}};

/* ---------- Gamabunta : Slash rapide (il fonce, une rafale de coups de lame, croix finale) ---------- */
NV[VFXG2]=async function(u,v){
 const c=ctx(u,v);if(!c)return;
 const{a,A,el,T0,Tg,sgn}=c,TL=2.0,S=mk(),an=[];
 const P1={x:Tg.x-sgn*T0.w*.8,y:Tg.y+T0.h*.05},p1={x:P1.x-A.x,y:P1.y-A.y};
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 try{
  an.push(track(a,TL,[[0,0,0,0,1,"linear"],[.1,-sgn*10,0,-sgn*4,1.03,"ease-in"],[.4,p1.x,p1.y,sgn*8,1.06,"linear"],[.5,p1.x+sgn*10,p1.y,sgn*14,1.08,"ease-in-out"],[.62,p1.x-sgn*6,p1.y,-sgn*8,1.06,"ease-in-out"],
   [.74,p1.x+sgn*10,p1.y,sgn*14,1.08,"ease-in-out"],[.86,p1.x-sgn*6,p1.y,-sgn*8,1.06,"ease-in-out"],[.98,p1.x+sgn*10,p1.y,sgn*14,1.08,"ease-in-out"],[1.2,p1.x+sgn*16,p1.y,sgn*22,1.1,"ease-out"],[1.4,p1.x,p1.y,0,1.04,"ease-in-out"],[TL,0,0,0,1]]));
  an.push(track(el,TL,[[0,0,0,0,1,"linear"],[.45,0,0,0,1,"linear"],[.5,sgn*6,0,sgn*2,1,"linear"],[.62,-sgn*6,2,-sgn*2,1,"linear"],[.74,sgn*6,0,sgn*2,1,"linear"],[.86,-sgn*6,2,-sgn*2,1,"linear"],[.98,sgn*6,0,sgn*2,1,"linear"],[1.2,sgn*40,-8,sgn*16,1,"ease-out"],[1.6,0,0,0,1,"ease-in-out"],[TL,0,0,0,1]]));
  swS();snd(220,.35,"sawtooth",.06,800);S.at(120,()=>puff({x:A.x,y:A.y+A.h*.25},5,30,34));
  /* rafale de coups de lame */
  [.5,.62,.74,.86,.98].forEach((t,i)=>S.at(t*1000,()=>{const ang=(i%2?-1:1)*R(18,42)+(i>2?90:0)*(Math.random()<.4?1:0);
   cut(Tg,ang,T0.w*R(1.2,1.7),"#cfe6ff",7,260);sparks(Tg,WHT,3,30);hitS();bump(el,sgn*6,0,100)}));
  /* croix finale */
  S.at(1180,()=>{cut(Tg,-35,T0.w*2.2,"#ffffff",12,420);cut(Tg,35,T0.w*2.2,"#ffffff",12,420);hitFx(Tg,"#cfe6ff",12);ring(Tg,WHT,4.2);shock(Tg,"#9fd0ff",340,640);burst(Tg,"#cfe6ff",18,120);
   flash(WHT,.5);flashEl(el,"#cfe6ff");shakeScr(2);nz(.7,.3);snd(900,.3,"sawtooth",.12,120);snd(70,.6,"sine",.3,28)});
  await wait(TL*1000+60)}
 catch(e){console.error("[naruto-fx] slash rapide",e)}
 finally{S.clear();an.forEach(x=>{try{x&&x.cancel()}catch(e){}});a.style.zIndex=prevZ}};

/* aperçu des formes dans la fiche (js/ui/form-view.js) */
(window.FORMVIEW=window.FORMVIEW||{})["Naruto Uzumaki"]=[
 {n:"Forme rouge",apply:X=>{permAll(X,FORM_STATS);X.artO=ART1;X.mv[0]={...X.mv[0],nm:FIST_NAME,t:"p",pw:P(FIST_PCT),aoe:0,fist:1,ds:DSF,...(ANIM?{vfx:VFXF,pre:1}:{})};delete X.mv[0].hits;delete X.mv[0].two}},
 {n:"Transformation Kyūbi",apply:X=>{doKy(X);X.artO=ART2}}];
}/* fin ANIM */
})();
