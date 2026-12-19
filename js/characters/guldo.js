/* =====================================================================
   GULDO (R, booster Permanent) — kit, passif, Tag et fusion « Recoome et Guldo »
   Chargement : js/loader-manifest.js, liste "game", après ichigo-fx.js et avant core/buffs.js.
   Les animations de Guldo et de la fusion sont dans guldo-fx.js ; les animations propres à Recoome sont dans recoome-fx.js (les deux sont chargés juste après ce fichier dans le manifeste).

   Pour équilibrer : ST / STF (stats, coût d'ultime) et l'objet CFG juste en dessous.
   Convention : 100 % de l'attaque = pw 60 (P(100)), comme les autres kits.
   Ce fichier n'enveloppe que : mkU, doAct, av, btMove, btAI, kzTick, render.
   Il ne modifie aucun autre personnage : tout est filtré sur Guldo / « Recoome et Guldo ».
   Cases de la fiche : mv[0] base · mv[1] avancée · mv[2] ultime · mv[4] action libre (Tag).
   ===================================================================== */
(function(){
"use strict";
if(typeof KITS=="undefined"||typeof POOL=="undefined"||typeof PS=="undefined"||!window.SOLO)return;
const card=POOL.find(c=>c.n=="Guldo");if(!card)return;                 /* carte absente : rien à faire */
const recoomCard=POOL.find(c=>c.n=="Recoome");
const {AL,FO,live,rnd}=window.SOLO;
const STK=window.SOLO.STK||["atk","spa","def","sdf","spd"];
const P=p=>Math.round(p*.6);
const lg=s=>{if(B)B.log.push(s)};
const Q=e=>{(B.fr=B.fr||[]).push(e)};
const FUSED="Recoome et Guldo";

/* ---------- Réglages ---------- */
const CFG={
 advPct:20,        /* « Guldo ! » : bonus de stats (%) */
 advTurns:3,       /* durée du bonus de « Guldo ! » (tours) */
 advCd:3,          /* recharge de « Guldo ! » (tours) */
 rcoAdvCd:3,       /* recharge de « Posture de Ginyu » (tours) */
 allyPct:10,       /* passif : bonus de stats des alliés quand il lance son ultime (%) */
 tagTurns:3,       /* tours passés ensemble avant que le Tag soit disponible */
 fuseMult:1.5      /* fusion : bonus de stats (+50 %) appliqué à la moyenne des deux cartes */
};
const ST ={mh:70,atk:20,spa:60,def:35,sdf:40,spd:55,nd:100};     /* Guldo */
const STF={mh:110,atk:45,spa:75,def:50,sdf:55,spd:55,nd:130};    /* « Recoome et Guldo » (valeurs de repli : écrasées à la fusion) */

/* ---------- Passif ---------- */
PS.pgld=["Maître du temps",`Quand il lance son ultime, toute son équipe gagne +${CFG.allyPct} % dans toutes ses stats`];
PS.prco=["Force du commando","À chaque attaque physique reçue : +20 % de défense. À chaque attaque spéciale reçue : +20 % de défense spéciale. S’il survit à une attaque ultime, récupère immédiatement sa jauge d’ultime et gagne +100 % d’attaque spéciale."];

/* ---------- Kit ---------- */
const baseMv=()=>[
 {k:0,t:"s",nm:"Télékinésie",pw:P(90),so:1,pre:1,vfx:"gldRock",ds:"Inflige 90 % de l’attaque spéciale à 1 ennemi"},
 {k:1,t:"s",nm:"Pose spécial Guldo",so:1,pre:1,sup:1,self:1,cd:CFG.advCd,gld:"pose",vfx:"gldPose",ds:`Augmente toutes ses stats de ${CFG.advPct} % pendant ${CFG.advTurns} tours`},
 {k:2,t:"s",nm:"Arrêt du temps",so:1,pre:1,sup:1,gld:"stop",vfx:"gldStop",ds:`Arrête le temps pour toute l’équipe adverse et toute son équipe pendant 1 tour : aucune unité n’agit. Son passif donne +${CFG.allyPct} % de stats à ses alliés`}];
const TAG={k:4,t:"s",nm:"Tag",so:1,sup:1,self:1,fa:"gfu",sm:"prêt",
 ds:`Si l’autre membre du commando est dans l’équipe depuis ${CFG.tagTurns} tours : fusionne avec lui en une seule carte « ${FUSED} » (+${Math.round((CFG.fuseMult-1)*100)} % dans toutes les stats, PV restaurés, nouvelle illustration)`};
const mk=(S,withTag)=>{const mv=baseMv();if(withTag)mv[4]={...TAG};
 return{mh:S.mh,atk:S.atk,spa:S.spa,def:S.def,sdf:S.sdf,spd:S.spd,ps:["pgld"],mv}};
KITS[card.n]=mk(ST,true);
const fusedMoves=[
 {k:0,t:"p",nm:"Double frappe",pw:P(100),so:1,pre:1,rg:"base",vfx:"rgBase",ds:"Inflige 100 % de l’attaque puis 90 % de l’attaque spéciale à 1 ennemi"},
 {k:1,t:"s",nm:"Guldo et Recoome",so:1,pre:1,sup:1,self:1,rg:"pose",vfx:"rgPose",ds:"Augmente toutes ses stats de 20 %, puis sa défense et sa défense spéciale de 50 %"},
 {k:2,t:"s",nm:"Arrêt du temps : Eraser Canon",pw:P(250),aoe:2,so:1,pre:1,rg:"ult",vfx:"rgUlt",ds:"Immobilise tous les combattants sauf lui-même et inflige 250 % de l’attaque spéciale à 2 ennemis"}
];
PS.prg=["Duo du commando","À chaque attaque reçue : +20 % de défense et de défense spéciale. S’il survit à une attaque ultime, récupère sa jauge d’ultime et gagne +150 % d’attaque spéciale. Quand il lance son ultime, toute son équipe gagne +20 % dans toutes ses stats."];
KITS[FUSED]={mh:STF.mh,atk:STF.atk,spa:STF.spa,def:STF.def,sdf:STF.sdf,spd:STF.spd,ps:["prg"],mv:fusedMoves};
card.kit=1;
if(recoomCard){
 const RMV=[
  {k:0,t:"p",nm:"Coup puissant",pw:P(100),so:1,pre:1,vfx:"rcmPunch",ds:"Inflige 100 % de l’attaque à 1 ennemi"},
  {k:1,t:"s",nm:"Posture de Ginyu",so:1,pre:1,sup:1,self:1,cd:CFG.rcoAdvCd,rco:"pose",vfx:"rcmPose",ds:`Gagne +50 % de défense et +50 % de défense spéciale (recharge : ${CFG.rcoAdvCd} tours)`},
  {k:2,t:"s",nm:"Eraser Canon",pw:P(230),so:1,pre:1,rco:"eraser",vfx:"rcmBeam",ds:"Inflige 230 % de l’attaque spéciale à 1 ou 2 ennemis aléatoires"}
 ];
 RMV[4]={...TAG};
 const rStats=mkU0(recoomCard,"p",0);KITS[recoomCard.n]={mh:rStats.mh,atk:rStats.atk,spa:rStats.spa,def:rStats.def,sdf:rStats.sdf,spd:rStats.spd,ps:["prco"],mv:RMV};recoomCard.kit=1;
}

/* ---------- Carte spéciale (non obtenable au gacha) ---------- */
const SPC={n:FUSED,e:"💥",r:"R",a:5,h:5,b:card.b,kit:1,s:""};
if(typeof ART!="undefined")ART[FUSED]={n:"permRG",s:"permRG"};
{const st=document.createElement("style");st.id="guldo-css";
 st.textContent=".permRG{background-image:url(assets/images/permRG.webp)}";document.head.appendChild(st)}

/* ---------- Bonus de stats (mêmes systèmes que permanent-kits.js : u.fbf temporaires, u.fst permanents) ---------- */
const addB=(u,k,m,t)=>window.SOLO.addB?window.SOLO.addB(u,k,m,t):((u.fbf=u.fbf||[]).push({k,m,t}));
function perm(u,k,m){u.fst=u.fst||{};u.fst[k]=(u.fst[k]||1)*m}
const permAll=(u,m)=>STK.forEach(k=>perm(u,k,m));
const permAllStats=(u,m)=>{permAll(u,m);u.mh=Math.round(u.mh*m);u.hp=Math.min(u.mh,Math.round(u.hp*m))};

/* ---------- Création des unités : coût de l'ultime ---------- */
const _mkU=mkU;
mkU=function(c,side,sh){const u=_mkU.apply(this,arguments);
 if(c.n==card.n||c.n==FUSED){const d=c.n==FUSED?STF:ST;
  u.need=Math.round(d.nd*NDM);u.ndr=u.need/u.mh;u.fbf=u.fbf||[];u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd};u.gfT=0}
 if(c.n=="Recoome"){u.fbf=u.fbf||[];u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd};u.gfT=0}
 return u};

/* ---------- Animations (guldo-fx.js) : sans animation, la mécanique continue ---------- */
const fxg=(n,...a)=>{try{return window.GULDO_FX&&GULDO_FX[n]?Promise.resolve(GULDO_FX[n](...a)).catch(e=>console.error("[guldo]",e)):Promise.resolve()}catch(e){console.error("[guldo]",e);return Promise.resolve()}};

/* ---------- Attaque avancée : « Guldo ! » (+20 % de stats sur lui-même) ---------- */
function pose(u,k,mv){const b=B;if(mv.cd!=null)u.cd=mv.cd;sfx("click");
 const m=1+CFG.advPct/100;STK.forEach(q=>addB(u,q,m,CFG.advTurns));
 u.fx="✨ Stats +"+CFG.advPct+" %";u.vs=mv.vfx;u.va=mv.vfx;if(mv.pre)b.la={u,mv};
 lg(`${u.e} ${u.n} → ${mv.nm} (toutes ses stats +${CFG.advPct} % pendant ${CFG.advTurns} tours)`)}

/* ---------- Ultime : arrêt du temps (toutes les unités vivantes des deux camps) ----------
   Le moteur retire déjà un tour à chaque unité immobilisée (u.imm) : chacune passe donc exactement 1 tour.
   u.tst sert uniquement à l'affichage noir et blanc (guldo-fx.js). */
function stop(u,k,mv){const b=B;u.ch=0;sfx("ult");
 const all=live([...b.P,...b.E]),targets=all.filter(x=>x!==u);
 /* Guldo lance l’arrêt du temps sans se bloquer lui-même. */
 u.imm=0;u.tst=0;
 for(const x of targets){x.imm=Math.max(x.imm||0,1);x.tst=1;x.fx="⏸️ Temps arrêté"}
 u.vs=mv.vfx;targets.forEach(x=>{x.va=mv.vfx});if(mv.pre)b.la={u,mv};
 lg(`${u.e} ${u.n} → ${mv.nm} (⏸️ le temps s’arrête pour tous les combattants pendant 1 tour)`);
 if(has(u,"pgld")){
  for(const a of live(AL(u))){permAll(a,1+CFG.allyPct/100);a.fx="⏸️ · +"+CFG.allyPct+" %"}
  lg(`⏱️ ${u.n} : toute son équipe gagne +${CFG.allyPct} % dans toutes ses stats`)}}

const _da=doAct;
doAct=function(u,k,t){const mv=u&&u.mv&&u.mv[k];
 if(!mv||!mv.gld)return _da.apply(this,arguments);
 const b=B;b.la=null;b.ht=new Set();
 if(mv.gld=="pose")pose(u,k,mv);else if(mv.gld=="stop")stop(u,k,mv)};

/* ---------- Tag : fusion avec Recoome ---------- */
const mate=u=>live(AL(u)).find(z=>z!==u&&((u.n=="Guldo"&&z.n=="Recoome")||(u.n=="Recoome"&&z.n=="Guldo"))&&!z.isCl);
function gfuOK(u){const m=u&&u.mv&&u.mv[4];
 if(!m||m.fa!="gfu"||!B||B.over||u.hp<=0||u.imm>0||u.isCl)return false;
 const R=mate(u);return !!(R&&!(R.imm>0)&&(u.gfT||0)>=CFG.tagTurns)}

function fuse(G){const b=B,A=AL(G),Rc=mate(G);if(!Rc)return null;
 const F=mkU(SPC,G.side,G.sh),M=CFG.fuseMult,av2=q=>Math.round(((G[q]+Rc[q])/2)*M);
 F.mh=av2("mh");F.hp=F.mh;                                   /* soin complet */
 for(const q of["atk","spa","def","sdf","spd"])F[q]=av2(q);
 F.need=Math.round(STF.nd*NDM);F.ndr=F.need/F.mh;F.ch=Math.min(F.need,Math.round((G.ch+Rc.ch)/2));
 F.fbf=[];F.o={atk:F.atk,spa:F.spa,def:F.def,sdf:F.sdf,spd:F.spd};F.gfT=0;
 F.fx="💚 PV entièrement restaurés";
 A[A.indexOf(G)]=F;A.splice(A.indexOf(Rc),1);
 [G,Rc].forEach(x=>{x.hp=0;x.dead=1;x.fused=1;x.rmv=1});
 if(b.order){const i=b.order.indexOf(G);if(i>=0)b.order[i]=F;else b.order.push(F)}  /* F reprend la place de Guldo dans l'ordre : pas de tour en plus */
 lg(`💥 ${G.n} et ${Rc.n} fusionnent en « ${FUSED} » (toutes les stats +${Math.round((M-1)*100)} %, PV restaurés)`);return F}

async function gfuRun(u){const b=B,R=mate(u);if(!R||u.hp<=0||b.over)return;
 await fxg("fuse",u,R);if(B!==b||b.over)return;
 const F=fuse(u);if(!F)return;b.cur=F;b.info=F;rb();
 await fxg("fuseEnd",F);if(B===b)rb()}
async function gfuAct(u){const b=B;b.busy=1;
 try{await gfuRun(u)}catch(e){console.error("[guldo] tag",e)}finally{if(B===b)b.busy=0;rb()}}

const _av=av;
av=function(u){const a=_av.apply(this,arguments);
 try{if(u&&u.mv&&u.mv[4]&&u.mv[4].fa=="gfu"&&gfuOK(u)&&!a.includes(4))a.push(4)}catch(e){}
 return a};
const _btMove=btMove;
btMove=function(k){const b=B;
 if(k==4&&b&&b.cur&&b.cur.mv&&b.cur.mv[4]&&b.cur.mv[4].fa=="gfu"){
  if(!b.res||b.over||b.busy||!av(b.cur).includes(4))return;
  sfx("click");gfuAct(b.cur);return}
 return _btMove.apply(this,arguments)};
const _btAI=btAI;
btAI=function(u){
 if(u&&u.mv&&u.mv[4]&&u.mv[4].fa=="gfu"&&gfuOK(u)){Q({fn:()=>gfuRun(u)});return}
 return _btAI.apply(this,arguments)};

/* ---------- Fin de tour : compte les tours passés avec Recoome ---------- */
const _kzTick=kzTick;
kzTick=function(){const b=B,r=_kzTick.apply(this,arguments);if(!b||B!==b)return r;
 for(const u of live([...b.P,...b.E]))
  if(u.mv&&u.mv[4]&&u.mv[4].fa=="gfu"&&mate(u))u.gfT=Math.min(CFG.tagTurns,(u.gfT||0)+1);
 return r};

/* ---------- Affichage : libellé du bouton Tag ---------- */
function labels(){const b=B;if(!b)return;
 for(const u of[...b.P,...b.E]){const m=u.mv&&u.mv[4];if(!m||m.fa!="gfu")continue;
  m.sm=gfuOK(u)?"prêt":mate(u)?Math.min(CFG.tagTurns,u.gfT||0)+"/"+CFG.tagTurns:(u.n=="Guldo"?"Recoome":"Guldo")}}
if(typeof render=="function"){const _r=render;render=function(){try{labels()}catch(e){}return _r.apply(this,arguments)}}

/* ---------- Recoome : posture, Eraser Canon et passif cumulatif ---------- */
const _hitRecoome=hit;
hit=function(a,d,mv){
 const n=_hitRecoome.apply(this,arguments);
 if(d&&(d.n=="Recoome"||d.n==FUSED)&&(n>0||(hit.ab||0)>0)){
  if(!d.rcHitReact){
   d.rcHitReact=1;
   if(d.n==FUSED){
    d.def=Math.round(d.def*1.2);d.sdf=Math.round(d.sdf*1.2);
    if(d.o){d.o.def=d.def;d.o.sdf=d.sdf}
    d.fx="🛡️ Défense et défense spéciale +20 %";
    lg("🛡️ Recoome et Guldo : défense et défense spéciale +20 % (attaque reçue)");
   }else if(mv.t=="p"){
    d.def=Math.round(d.def*1.2);if(d.o)d.o.def=d.def;
    d.fx="🛡️ Défense +20 %";
    lg("🛡️ Recoome : défense +20 % (attaque physique reçue)");
   }else if(mv.t=="s"){
    d.sdf=Math.round(d.sdf*1.2);if(d.o)d.o.sdf=d.sdf;
    d.fx="🛡️ Défense spéciale +20 %";
    lg("🛡️ Recoome : défense spéciale +20 % (attaque spéciale reçue)");
   }
  }
  if(mv.k==2&&d.hp>0&&!d.rcUltReact){
   d.rcUltReact=1;
   d.ch=d.need;
   const boost=d.n==FUSED?2.5:2;
   d.spa=Math.round(d.spa*boost);if(d.o)d.o.spa=d.spa;
   d.fx=d.n==FUSED?"⚡ Ultime récupéré · ATQ spé +150 %":"⚡ Ultime récupéré · ATQ spé +100 %";
   lg(d.n==FUSED?"💥 Recoome et Guldo survivent à une attaque ultime : jauge remplie et attaque spéciale +150 %":"💥 Recoome survit à une attaque ultime : sa jauge d’ultime est remplie et son attaque spéciale augmente de 100 %");
  }
 }
 return n;
};
const _doActRecoome=doAct;
doAct=function(u,k,t){
 const mv=u&&u.mv&&u.mv[k];
 if(B)for(const z of [...B.P,...B.E])if(z.n=="Recoome"||z.n==FUSED){z.rcUltReact=0;z.rcHitReact=0;}
 if(u&&u.n==FUSED&&mv&&mv.rg){
  if(mv.rg=="base"){
   const target=t&&t.hp>0?t:live(FO(u))[0];if(!target)return;
   u.rgTarget=target;
   const old=u.mv[k];
   try{
    u.mv[k]={...old,rg:null,t:"p",pw:P(100),aoe:0,vfx:"rgBase",pre:1};
    _doActRecoome.call(this,u,k,target);
    if(target.hp>0&&!B.over){
     u.mv[k]={...old,rg:null,t:"s",pw:P(90),aoe:0,vfx:"rgBase",pre:1};
     _doActRecoome.call(this,u,k,target);
    }
   }finally{u.mv[k]=old}
   return;
  }
  if(mv.rg=="pose"){
   permAllStats(u,1.2);
   perm(u,"def",1.5);perm(u,"sdf",1.5);
   u.fx="✨ Toutes les stats +20 % · Défenses +50 %";
   u.vs=mv.vfx;u.va=mv.vfx;B.la={u,mv};
   lg("💥 Recoome et Guldo : toutes les stats +20 %, défense et défense spéciale +50 %");
   return;
  }
  if(mv.rg=="ult"){
   const foes=live(FO(u));if(!foes.length)return;
   const target=t&&t.hp>0&&foes.includes(t)?t:foes[Math.random()*foes.length|0];
   u.rgTarget=target;
   stop(u,k,mv);
   for(const ally of live(AL(u))){permAllStats(ally,1.2);ally.fx="⚡ Toutes les stats +20 %"}
   lg("💥 Recoome et Guldo : toute l’équipe gagne +20 % dans toutes ses stats");
   const old=u.mv[k];
   try{
    u.mv[k]={...old,rg:null,t:"s",pw:P(250),aoe:2,pre:1,sup:0,vfx:"rgUlt"};
    _doActRecoome.call(this,u,k,target);
   }finally{u.mv[k]=old}
   return;
  }
 }
 if(u&&u.n=="Recoome"){
  const mv=u.mv&&u.mv[k];
  if(mv&&mv.rco=="pose"){
   if(mv.cd!=null)u.cd=mv.cd;
   B.la=null;B.ht=new Set();
   u.def=Math.round(u.def*1.5);u.sdf=Math.round(u.sdf*1.5);if(u.o){u.o.def=u.def;u.o.sdf=u.sdf;}
   u.fx="🛡️ Défense et défense spéciale +50 %";
   u.vs=mv.vfx;u.va=mv.vfx;if(mv.pre)B.la={u,mv};
   lg("🛡️ Recoome utilise Posture de Ginyu : défense et défense spéciale +50 %");
   return;
  }
  if(mv&&mv.rco=="eraser"){
   const foes=live(FO(u));if(!foes.length)return;
   t=foes[Math.random()*foes.length|0];
   const old=u.mv[k];u.mv[k]={...old,aoe:Math.random()<.5?2:0};
   try{return _doActRecoome.call(this,u,k,t)}finally{u.mv[k]=old}
  }
 }
 return _doActRecoome.apply(this,arguments);
};
window.GULDO={CFG,ST,STF,FUSED,mate,gfuOK,fuse};
})();
