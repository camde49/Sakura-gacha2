/* =====================================================================
   RÈGLES DE COMBAT — chargé par accounts-ui.js (après game.js & co).
   1) Bouclier, deux plafonds (calculés sur les PV MAX de la carte, jamais sur ses PV actuels) :
      · une carte à PV pleins ne peut pas gagner de bouclier au-delà de 20 % de ses PV max ;
      · quelle que soit sa vie restante, une carte ne peut jamais dépasser 120 % de ses PV max en bouclier
        (ex. 100 PV max : 120 de bouclier au maximum, qu'elle soit à 100 PV ou à 20 PV).
      (Un bouclier déjà acquis n'est jamais retiré.)
      Valable pour toutes les sources (attaques de soutien, passifs, ultimes, boss de raid…) :
      on surveille directement la valeur « shd » de chaque carte, donc rien d'autre à modifier.
   2) Raid : le boss (Frieren Spiegel, difficultés Normal et Difficile) garde ses dégâts d'un essai à l'autre :
      entre deux essais de la même difficulté, il ne regagne que 10 % de ses PV max.
      Les PV du boss sont mémorisés pendant tout le combat (même si tu abandonnes) et repartent de zéro
      quand le raid change (toutes les heures). Les cartes Spiegel qui copient tes cartes ne sont pas concernées.
   Pour régler : change CAP (bouclier à PV pleins), MAX (plafond absolu) et REG (regain du boss entre deux essais) juste en dessous.
   ===================================================================== */
(function(){
const CAP=.2;     /* part des PV max : plafond de bouclier à PV pleins */
const MAX=1.2;    /* part des PV max : plafond absolu du bouclier, même blessée */
const REG=.1;     /* part des PV max : PV que le boss de raid regagne entre deux essais */

/* ---------- 1) Plafond de bouclier ---------- */
function guard(u){
 if(!u||typeof u!="object")return u;
 const d=Object.getOwnPropertyDescriptor(u,"shd");
 if(d&&d.get&&d.get.capped)return u;
 let v=+u.shd||0;
 const get=function(){return v};get.capped=1;
 Object.defineProperty(u,"shd",{configurable:true,enumerable:true,get,
  set(n){n=+n;if(!(n===n))n=0;
   if(n>v)n=Math.max(v,Math.min(n,Math.round(u.mh*(u.hp>=u.mh?CAP:MAX))));
   v=n}});
 return u}
const ensure=()=>{try{if(B){B.P.forEach(guard);B.E.forEach(guard)}}catch(e){}};
const _mkU0=mkU0;
mkU0=function(){return guard(_mkU0.apply(this,arguments))};

/* ---------- 2) Raid : PV du boss conservés entre les essais ---------- */
/* S.rd.h[clé de difficulté] = PV restants du boss à la fin du dernier essai (S.rd est remis à zéro à chaque nouveau raid) */
const bossOf=b=>{try{return b&&b.rd?b.E.find(x=>x.spgb):null}catch(e){return null}};
const mem=b=>{try{return S.rd&&b.rd&&S.rd.c===b.rd.cy?(S.rd.h||(S.rd.h={})):null}catch(e){return null}};
function track(){
 const b=B,bs=bossOf(b),h=bs&&mem(b);
 if(!h||!(bs.hp>0))return;
 const v=Math.round(bs.hp);
 if(h[b.rd.key]!==v){h[b.rd.key]=v;try{save()}catch(e){}}}
const _kzInit=kzInit;
kzInit=function(b){
 const r=_kzInit.apply(this,arguments);
 try{const bs=bossOf(b),h=bs&&mem(b),prev=h&&h[b.rd.key];
  if(prev>0){bs.hp=Math.max(1,Math.min(bs.mh,Math.round(prev+bs.mh*REG)));
   b.log.push(`💚 ${bs.e} ${bs.n} n’a regagné que ${Math.round(REG*100)} % de ses PV max depuis ton dernier essai : ${bs.hp}/${bs.mh} PV`)}
 }catch(e){console.error("[rules]",e)}
 return r};

const _doAct=doAct;
doAct=function(){ensure();const r=_doAct.apply(this,arguments);track();return r};
const _kzTick=kzTick;
kzTick=function(){ensure();const r=_kzTick.apply(this,arguments);ensure();track();return r};
const _duoCheck=duoCheck;
duoCheck=function(){ensure();return _duoCheck.apply(this,arguments)};
})();
