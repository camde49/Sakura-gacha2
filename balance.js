/* =====================================================================
   ÉQUILIBRAGE — chargé APRÈS game.js et AVANT frieren.js (voir FILES dans accounts.js)
   1) Perforation : une attaque avec perforation ignore aussi une part des RÉDUCTIONS DE DÉGÂTS
   2) Nerf de Darkness
   3) Ubel : copie dès la 3e utilisation + copie automatique si elle est frappée 2 fois d’affilée
   Pour régler : change les valeurs en haut de chaque section.
   ===================================================================== */
(function(){

/* ---------- 1) Perforation à travers les réductions de dégâts ----------
   Une attaque qui ignore X % de la défense ignore aussi X % de chaque réduction de dégâts subis :
   le multiplicateur de dégâts m (ex. 0,75 pour −25 %) devient 1 − (1 − m) × (1 − pen).
   → pen 30 % : −25 % devient −17,5 % · pen 100 % (Reelseiden) : réductions totalement ignorées.
   Réductions concernées : Endurance de croisée / Je dois encaisser / Croisé indestructible (Darkness),
   Barrière magique (−40 %), passifs « arm » et « voi » (−15 %).
   Non concernés : boucliers (PV), aveuglement de l’attaquant. */
const PM=(m,pen)=>1-(1-m)*(1-pen);
const _hit=hit;
hit=function(a,d,mv){
 let mg=0;
 /* Barrière magique : frieren.js a déjà appliqué −40 % sur pw juste avant d’appeler cette fonction
    (1re attaque du tour uniquement) : on le détecte via d.mgu / B.round */
 if(B&&d&&has(d,"mgb")&&d.mgu&&d.mgk!==B.round){d.mgk=B.round;mg=1}
 const pen=Math.min(1,(mv&&mv.pen)||0);
 if(pen>0&&mv.pw>0){
  let o=1,n=1;
  if(mv.t=="p"&&has(d,"arm")||mv.t=="s"&&has(d,"voi")){o*=.85;n*=PM(.85,pen)}
  if(has(d,"dkp")){const m=1-dkRed(d);o*=m;n*=PM(m,pen)}
  if(mg){o*=.6;n*=PM(.6,pen)}
  if(Math.abs(n-o)>1e-9){mv={...mv,pw:mv.pw*n/o}}}
 return _hit.call(this,a,d,mv)};

/* ---------- 2) Nerf de Darkness ----------
   Nerf 2 (Avant : −70 %/−70 %/−25 %, bouclier 40 % → maintenant −60 %/−60 %/−20 %, bouclier 30 %)
   Avant → après :
   · Endurance de croisée (passif) : −25 % → −20 % de dégâts subis
   · Je dois encaisser les attaques ! : −80 % → −60 %
   · Croisé indestructible : 1er tour −80 % → −60 % · 2e tour −30 % → −25 % · bouclier 50 % → 40 % des PV max
   · Jauge d’ultime : 130 → 150 de dégâts nécessaires
   Inchangés : soin de 5 % par attaque subie, bouclier de 10 % par tour de « Je dois encaisser… », stats. */
const DK={base:.2,adv:.6,ult1:.6,ult2:.2};
BAL.Darkness.nd=150;
dkRed=function(d){return Math.max(DK.base,d.adv>0?DK.adv:0,d.ut>0?(d.ut>=2?DK.ult1:DK.ult2):0)};
PS.dkp=["Endurance de croisée","Réduit de 20 % chaque attaque subie (non cumulable avec ses propres réductions de dégâts). Chaque attaque subie la soigne de 5 % de ses PV max. Au premier tour, attire toutes les attaques ennemies sur elle"];
KITS.Darkness.mv[1].ds="Pendant 2 tours : réduit de 60 % les dégâts subis et gagne un bouclier de 10 % de ses PV max à la fin de chaque tour";
KITS.Darkness.mv[2].ds="Pendant 2 tours, attire toutes les attaques ennemies sur elle. 1er tour : réduit de 60 % les dégâts subis. 2e tour : réduit de seulement 20 % les dégâts subis mais gagne un bouclier de 30 % de ses PV max. À la fin de l’ultime, le bouclier de l’ultime disparaît et, si elle est encore en vie, l’allié ayant la plus haute attaque gagne +10 % d’attaque pendant 2 tours pour chaque attaque reçue pendant l’ultime. Pendant l’ultime, sa jauge d’ultime ne se charge pas";
/* fonctions de game.js reprises avec les nouvelles valeurs (textes du journal et bouclier de l’ultime) */
function dkSelf(u,k,mv){
 if(mv.dkadv){u.adv=2;u.advf=1;u.fx="🟡 −60 %";B.log.push(`🟡 ${u.e} ${u.n} → ${mv.nm} (dégâts subis −60 % et +10 % de bouclier par tour pendant 2 tours)`)}
 else{u.ut=2;u.utf=1;u.uhc=0;u.fx="📣 Provocation";B.log.push(`📣 ${u.e} ${u.n} → ${mv.nm} : toutes les attaques ennemies sont attirées sur elle pendant 2 tours (1er tour : −60 % de dégâts subis)`);u.ch=0}
 u.vs=mv.vfx;u.va=mv.vfx;if(mv.pre)B.la={u,mv};if(!mv.pre)sfx(k==2?"ult":"click")}
function dkTick(u){
 /* filet de sécurité : pendant « Croisé indestructible » (u.ut>0), la jauge d’ultime reste vide quelle que soit la source de charge */
 if(u.ut>0)u.ch=0;
 if(u.dkbt>0){if(u.dkbf)u.dkbf=0;else{u.dkbt--;if(u.dkbt==0){u.dkb=0;B.log.push(`⚔️ ${u.e} ${u.n} : fin du bonus d’attaque du Croisé indestructible`)}}}
 if(u.adv>0){if(u.advf)u.advf=0;else{const g=Math.round(u.mh*.1);u.shd=Math.min(u.mh,Math.round((u.shd||0)+g));u.fx="🛡️+"+g;u.adv--;B.log.push(`🟡 ${u.e} ${u.n} gagne ${g} de bouclier (Je dois encaisser les attaques !)`)}}
 if(u.ut>0){if(u.utf)u.utf=0;else{u.ut--;
  if(u.ut==1){const b0=u.shd||0;u.shd=Math.min(u.mh,Math.round(b0+u.mh*.3));const g=Math.round(u.shd-b0);u.ush=g;u.fx="🛡️+"+g;B.log.push(`🔰 ${u.e} ${u.n} : 2e tour du Croisé indestructible (dégâts subis −20 %, bouclier +${g})`)}
  else if(u.ut==0){const n=u.uhc||0;u.uhc=0;
   if(u.ush>0&&u.hp>0){const lost=Math.min(u.shd||0,u.ush);u.shd=Math.max(0,(u.shd||0)-u.ush);u.fx="🛡️−"+lost;B.log.push(`🛡️ ${u.e} ${u.n} : le bouclier du Croisé indestructible disparaît (−${lost})`)}u.ush=0;
   if(u.hp>0&&n>0){const AL=(u.side=="p"?B.P:B.E).filter(x=>x!=u&&x.hp>0);
    if(AL.length){const al=AL.reduce((m,x)=>x.atk>m.atk?x:m);al.dkb=(al.dkb||0)+10*n;al.dkbt=2;al.dkbf=1;al.fx="⚔️+"+10*n+" %";B.log.push(`⚔️ ${u.e} ${u.n} a encaissé ${n} attaque${n>1?"s":""} : ${al.e} ${al.n} gagne +${10*n} % d’attaque pendant 2 tours`)}
    else B.log.push(`${u.e} ${u.n} a encaissé ${n} attaque${n>1?"s":""}, mais n’a aucun allié à renforcer`)}
   else B.log.push(`${u.e} ${u.n} : fin du Croisé indestructible`)}}}}
window.dkSelf=dkSelf;window.dkTick=dkTick;

/* textes de la fiche de statuts (game.js les écrit en dur) */
const _stx=stx;
stx=function(u){return _stx(u)
 .replace("dégâts subis −80 % et +10 % de bouclier par tour","dégâts subis −60 % et +10 % de bouclier par tour")
 .replace("attire toutes les attaques, dégâts subis −80 %","attire toutes les attaques, dégâts subis −60 %")
 .replace("attire toutes les attaques, dégâts subis −30 %","attire toutes les attaques, dégâts subis −20 %")};

/* ---------- 3) Ubel : passif « Haine accumulée » ----------
   · Copie une attaque ennemie utilisée plus de 2 fois (avant : 3), 1 fois par attaque
   · NOUVEAU : si l’équipe adverse frappe Ubel 2 fois d’affilée (2 attaques de suite qui la touchent),
     elle copie automatiquement la dernière attaque. Cette copie ne compte pas dans la limite
     « 1 copie par attaque » et ne consomme pas le compteur d’utilisations.
   Comme avant : jamais d’ultime, ni d’attaque de soutien, ni de copie d’une copie. */
const UB={uses:2,streak:2};
const rnd=a=>a[Math.random()*a.length|0];
const liveOf=(side)=>(side=="p"?B.P:B.E).filter(x=>x.hp>0);
const _doAct=doAct;
doAct=function(u,k,t){
 const b=B,mv=u&&u.mv?u.mv[k]:null;
 const elig=!!mv&&k<2&&mv.pw>0&&!mv.sup&&!mv.fid;       /* copiable */
 const dmg=!!mv&&k<3&&mv.pw>0&&!mv.sup&&!mv.fid;        /* attaque qui peut toucher (compte pour « d’affilée ») */
 if(b&&mv&&u&&dmg){b.uc=b.uc||{};for(const ub of liveOf(u.side=="p"?"e":"p"))if(has(ub,"ubl"))b.uc[ub.side+u.n+"|"+mv.nm+"c"]=1}  /* désactive l’ancien déclencheur (>3) de frieren.js */
 const r=_doAct.apply(this,arguments);
 try{if(b&&mv&&dmg){
  const tg=b.ht?[...b.ht]:[],cnt=(b.ubk=b.ubk||{});
  for(const ub of liveOf(u.side=="p"?"e":"p")){if(!has(ub,"ubl"))continue;
   const key=ub.side+u.n+"|"+mv.nm;let fired=0;
   const copy=txt=>{const x=rnd(liveOf(u.side));if(x)(b.fr=b.fr||[]).push({u:ub,k:3,mvx:{...mv,k:3,cd:0,nm:"Copie : "+mv.nm,auto:"copy"},t:x,txt})};
   if(elig&&!(ub.imm>0)){cnt[key]=(cnt[key]||0)+1;
    if(cnt[key]>UB.uses&&!cnt[key+"c"]){cnt[key+"c"]=1;fired=1;copy(`🦋 ${ub.e} ${ub.n} copie « ${mv.nm} » !`)}}
   if(tg.includes(ub))ub.ahs=(ub.ahs||0)+1;else ub.ahs=0;
   if(ub.ahs>=UB.streak){ub.ahs=0;
    if(elig&&!fired&&!(ub.imm>0))copy(`🦋 ${ub.e} ${ub.n} est frappée ${UB.streak} fois d’affilée : elle copie « ${mv.nm} » automatiquement !`)}}}
 }catch(e){console.error("[balance]",e)}
 return r};

/* frieren.js réécrit PS.ubl après nous : on verrouille donc la description */
const UBL=["Haine accumulée","Plus elle a de malus, plus ses stats augmentent (+5 % par malus, max 25 %). Quand une attaque ennemie a été utilisée plus de 2 fois, la copie sur un ennemi au hasard (1 fois par attaque ; ni ultimes ni attaques visant des alliés). Si elle est frappée 2 fois d’affilée, elle copie automatiquement la dernière attaque subie (hors ultime) ; cette copie ne compte pas dans la limite d’1 copie par attaque"];
Object.defineProperty(PS,"ubl",{configurable:true,enumerable:true,get:()=>UBL,set:()=>{}});

/* ---------- 4) Buff de Megumin ----------
   · À la fin de chaque tour : +25 % de sa jauge d’ultime
   · Si elle devait mourir avec au moins 50 % d’ultime : elle survit à 1 PV, consomme 50 % de sa jauge,
     récupère 50 % de ses PV max et gagne définitivement +30 % de défense et de défense spéciale. */
PS.meg[1]+=". À la fin de chaque tour : +25 % d’ultime. Chaque fois qu’elle devrait mourir avec au moins 50 % d’ultime : elle survit à 1 PV et récupère 50 % de ses PV max (sans consommer sa jauge). La 1re fois, elle gagne aussi définitivement +30 % de défense et de défense spéciale";
const _kzTickM=kzTick;
kzTick=function(){_kzTickM.apply(this,arguments);const b=B;if(!b||b.over)return;
 for(const u of[...b.P,...b.E])if(u.hp>0&&has(u,"meg")&&u.ch<u.need){u.ch=Math.min(u.need,u.ch+Math.round(u.need*.25));u.fx="💥+25 %"}};
const _koM=ko;
ko=function(u){
 if(u.hp<=0&&!u.dead&&has(u,"meg")&&u.ch>=u.need*.5){
  /* la jauge n'est PLUS consommée : le passif se redéclenche à chaque coup mortel tant qu'elle a ≥ 50 % d'ultime */
  u.hp=1;
  const h=Math.round(u.mh*.5);u.hp=Math.min(u.mh,1+h);u.imm=0;u.frz=0;u.brn=0;
  /* le bonus de défense (+30 %) ne s'applique qu'à la 1re survie, sinon il se cumulerait à l'infini */
  const first=!u.mgs;if(first){u.def=Math.round(u.def*1.3);u.sdf=Math.round(u.sdf*1.3);u.mgs=1}
  u.fx="💥 Survie";B.log.push(`💥 ${u.e} ${u.n} refuse de tomber : elle survit à 1 PV et récupère ${h} PV${first?", et gagne +30 % de défense et de défense spéciale (permanent)":""} !`);
  return}
 return _koM.apply(this,arguments)};
})();
