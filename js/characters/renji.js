/* =====================================================================
   RENJI ABARAI (Soul Society) — SSR, booster Permanent : règles de combat.
   Animations dans renji-fx.js (window.RENJIFX et NV.rn*).
   À charger après les kits de personnages et avant core/buffs.js
   (le bonus SSR historique de buffs.js reste appliqué : stats inchangées).

     Base     « Coup d’épée » : 100 % de l’Attaque sur 1 ennemi
     Avancée  « Zabimaru » : 140 % de l’Att. spé sur 2 ou 3 ennemis (au hasard, 50/50)
     Ultime   « Bankai » : +35 % Attaque, Att. spé, Défense, Déf. spé et Vitesse (1 fois), nouvelle illustration
     Passif   Mode Rage : en passant sous 70 % de PV, pendant 2 tours (se réarme s’il remonte à 70 %)
     Contre   « Self Shakaho » : en Rage, 30 % sur une attaque physique subie, 1 fois par tour
     Bonus    ultime chargé au début du combat si un adversaire a le tag « Capitaine »
   ===================================================================== */
(function(){
"use strict";
if(typeof PS=="undefined"||typeof mkU0!="function"||typeof doAct!="function"||typeof hit!="function"||typeof av!="function")return;
const NAME="Renji Abarai";
const CFG={base:100,adv:140,bankai:1.35,rageHp:.7,rageTurns:2,ctrChance:.3,ctrSelf:50,ctrFoe:150,video:"assets/video/renji-bankai.mp4",art:"assets/images/renji-bankai.webp"};
const P=p=>Math.round(p*.6*100)/100;
const STATS=["atk","spa","def","sdf","spd"];
const isR=u=>!!(u&&u.rnK&&u.n===NAME&&!u.isCl&&u.mv);
const log=s=>{if(typeof B!="undefined"&&B&&B.log)B.log.push(s)};
const Q=e=>{(B.fr=B.fr||[]).push(e)};

PS.prn1=["Mode Rage","Quand Renji passe sous 70 % de ses PV, il entre en Rage pendant 2 tours (aura rouge). L’effet peut se redéclencher s’il remonte à 70 % puis repasse dessous."];
PS.prn2=["Self Shakahō","En Rage, quand il subit une attaque physique : 30 % de chances de saisir l’attaquant et de tirer un Shakahō à bout portant (1 fois par tour). Il inflige 150 % de son Att. spé à l’adversaire et en subit lui-même 50 %."];
PS.prn3=["Face aux capitaines","Si un adversaire a le tag « Capitaine », Renji commence le combat avec son ultime chargé."];
const M0={k:0,t:"p",nm:"Coup d’épée",pw:P(CFG.base),so:1,pre:1,vfx:"rnSlash",ds:"Inflige 100 % de l’attaque à 1 ennemi."};
const M1={k:1,t:"s",nm:"Zabimaru",pw:P(CFG.adv),aoe:3,so:1,pre:1,vfx:"rnZabimaru",ds:"Inflige 140 % de l’attaque spéciale à 2 ou 3 ennemis."};
const M2={k:2,t:"s",nm:"Bankai",pw:0,so:1,sup:1,self:1,pre:1,rnBankai:1,ds:"Toutes les stats +35 % (sauf PV) jusqu’à la fin du combat. Renji passe en Bankai (1 fois par combat)."};
const COUNTER={k:3,t:"s",nm:"Self Shakahō",pw:P(CFG.ctrFoe),vfx:"rnShakaho"};

const _mk=mkU0;
mkU0=function(c){const u=_mk.apply(this,arguments);
 if(u&&u.n===NAME&&u.mv&&!u.rnK){u.rnK=1;u.rnArm=1;u.rnRg=0;const cd=u.mv[1]&&u.mv[1].cd;
  u.mv=[{...M0},{...M1,cd:cd!=null?cd:2},{...M2}];u.ps=["prn1","prn2","prn3"]}
 return u};

/* ---------- Mode Rage ---------- */
function rageCheck(u){
 if(!isR(u)||u.hp<=0)return;
 if(u.hp>=u.mh*CFG.rageHp){u.rnArm=1;return}
 if(!u.rnArm)return;
 u.rnArm=0;u.rnRg=CFG.rageTurns;u.fx="😡 RAGE";log(`😡 ${u.n} passe en mode Rage (${CFG.rageTurns} tours) !`)}
const rageAll=()=>{if(typeof B!="undefined"&&B)[...B.P,...B.E].forEach(rageCheck)};
if(typeof kzTick=="function"){const _tick=kzTick;kzTick=function(){const r=_tick.apply(this,arguments);
 if(B){for(const u of[...B.P,...B.E])if(isR(u)&&u.rnRg>0&&!--u.rnRg)log(`${u.n} sort du mode Rage.`);rageAll()}
 return r}}

/* ---------- Bankai ---------- */
function bankai(u){if(u.rnBk)return false;u.rnBk=1;
 for(const s of STATS)u[s]=Math.round(u[s]*CFG.bankai);
 u.mv[2]={...u.mv[2],ds:"Bankai déjà activé."};
 log(`🐍 ${u.n} : BANKAI — Hihiō Zabimaru ! Toutes ses stats +35 %.`);return true}
const reveal=u=>{u.artO="rnBankai";u.fx="BANKAI"};
async function scene(u){
 try{if(window.RENJIFX)await window.RENJIFX.bankai(CFG.video)}catch(e){console.error("[renji] vidéo",e)}
 reveal(u);if(typeof rb=="function")rb()}
const show=u=>(window.SGHUSH||(f=>f()))(()=>scene(u));
const _av=av;
av=function(u){const a=_av.apply(this,arguments);return isR(u)&&u.rnBk?a.filter(k=>k!=2):a};

/* ---------- Actions ---------- */
let waiting=[];                       /* Renji touchés physiquement pendant l’action en cours */
const _da=doAct;
doAct=function(u,k,t){
 if(isR(u)&&k==2&&u.mv[2]&&u.mv[2].rnBankai){
  if(!bankai(u))return;
  u.ch=0;B.la=null;Q({trf:1,rn:1,fn:()=>show(u)});return}
 const orig=isR(u)&&k==1?u.mv[1]:null;
 if(orig)u.mv[1]={...orig,aoe:Math.random()<.5?2:3};
 waiting=[];
 let r;try{r=_da.apply(this,arguments)}finally{if(orig)u.mv[1]=orig}
 rageAll();
 for(const{d,a}of waiting){
  if(d.hp<=0||a.hp<=0||d.imm>0||d.rnCt===B.round||B.over||Math.random()>=CFG.ctrChance)continue;
  d.rnCt=B.round;Q({fn:()=>counter(d,a)})}
 waiting=[];
 return r};

const _hit=hit;
hit=function(a,d,mv){
 const enraged=isR(d)&&d.rnRg>0;
 const n=_hit.apply(this,arguments);
 if(enraged&&!hit.dg&&d.hp>0&&a&&a.side!==d.side&&mv&&mv.t==="p"&&!waiting.some(w=>w.d===d))waiting.push({d,a});
 if(isR(d))rageCheck(d);
 /* Bankai à usage unique : la jauge d’ultime reste vide ensuite */
 for(const x of[a,d])if(isR(x)&&x.rnBk)x.ch=0;
 return n};

/* ---------- Contre : Self Shakahō ---------- */
async function counter(d,a){
 const b=B;if(!b||d.hp<=0||a.hp<=0||d.imm>0)return;
 log(`💥 ${d.n} saisit ${a.n} : Self Shakahō !`);
 const impact=()=>{if(B!==b)return;
  const n=hit(d,a,COUNTER),miss=hit.dg;
  /* retour de souffle : même formule que les attaques, contre sa propre défense spéciale */
  const self=Math.max(1,Math.round(COUNTER.pw/CFG.ctrFoe*CFG.ctrSelf*d.spa*cm(d,"spa")/(esdf(d)+60)*(.9+Math.random()*.2)));
  d.hp-=self;if(typeof dfx=="function")dfx(d,self,0,0);
  log(`${a.n} ${miss?"esquive l’explosion":`subit ${n} dégâts`} · ${d.n} en subit ${self}.`);
  ko(d);rageCheck(d);if(typeof chkOver=="function")chkOver();if(typeof rb=="function")rb()};
 if(window.RENJIFX)await window.RENJIFX.shakaho(d,a,impact);else impact()}

/* Joueur : la vidéo est attendue en entier (btDo limiterait l’attente à 15 s). */
if(typeof btMove=="function"){const _bm=btMove;
 btMove=function(k){const b=B;
  if(k==2&&b&&b.cur&&isR(b.cur)&&b.cur.mv[2].rnBankai){
   const u=b.cur;if(!b.res||b.over||b.busy||!av(u).includes(2))return;
   sfx("click");const done=b.res;b.res=null;b.mv=null;b.busy=1;
   doAct(u,2,u);
   const scenes=(b.fr||[]).filter(e=>e.rn);b.fr=(b.fr||[]).filter(e=>!e.rn);
   rb();
   (async()=>{try{for(const e of scenes)await e.fn();if(B===b)await kzChain()}catch(e){console.error("[renji]",e)}
    finally{if(B===b){b.busy=0;rb();done()}}})();
   return}
  return _bm.apply(this,arguments)}}

/* ---------- Bonus contre les capitaines ---------- */
if(typeof kzInit=="function"){const _ki=kzInit;
 kzInit=function(b){const r=_ki.apply(this,arguments);
  for(const u of[...b.P,...b.E])if(isR(u)){
   const foes=u.side=="p"?b.E:b.P;
   if(typeof sgHasTag=="function"&&foes.some(f=>sgHasTag(f,"Capitaine"))){u.ch=u.need;b.log.push(`🔥 ${u.n} fait face à un capitaine : Bankai déjà chargé !`)}}
  return r}}

const st=document.createElement("style");
st.textContent=`.rnBankai{background-image:url(${CFG.art});background-size:cover;background-position:47% center}`;
document.head.appendChild(st);

(window.FORMVIEW=window.FORMVIEW||{})[NAME]=[{n:"Bankai",apply:u=>{if(bankai(u))reveal(u)}}];
window.RENJI={CFG,bankai,rageCheck,counter};
})();
