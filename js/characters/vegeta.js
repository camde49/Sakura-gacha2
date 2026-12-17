/* =====================================================================
   VEGETA (Namek Saga) — UR, booster Permanent : kit, passifs et interaction avec Goku
   À charger APRÈS goku.js, permanent-kits.js et solo.js (voir js/loader-manifest.js) ; les animations sont dans vegeta-fx.js.
   Aucune animation ici : les appels visuels passent par le pont window.VEGETA_FX (publié par vegeta-fx.js).

   Base      « Charge et vague de ki » : 30 % de l'Attaque puis 80 % de l'Att. spé sur le même ennemi
   Avancée   « Assaut du prince » : 60 % de l'Attaque sur 1 ennemi, puis 80 % de l'Attaque sur 3 ennemis (recharge : 2 tours)
   Ultime    « Dirty Fireworks » : 100 % de l'Attaque puis 200 % de l'Att. spé sur le même ennemi
   Passifs
     Zenkai boost    chaque fois qu'il passe sous 20 % de PV : toutes les stats +50 % (se redéclenche s'il repasse au-dessus grâce à un soin)
     Scouter         début de combat : immunisé aux malus de stats pendant 2 tours ; face à un boss le scouter explose et rien ne s'active
     Fierté saiyan   Goku (Namek Saga) dans l'équipe + mort de Vegeta : Goku ne se transforme pas en Super Saiyan, une vidéo se lance
                     et Vegeta lui donne 50 % de ses stats (permanent)
   Pour équilibrer : modifie CFG (stats, seuil et bonus du Zenkai, nombre de cibles de l'avancée, durée du scouter, part donnée à Goku)
                     et les pourcentages P(...) dans les attaques.
   Vidéo à ajouter : assets/video/vegeta-fierte-saiyan.mp4 (si elle manque, la scène continue sans vidéo).
   ===================================================================== */
(function(){
"use strict";
if(typeof KITS=="undefined"||typeof POOL=="undefined"||!window.SOLO||typeof NV=="undefined")return;
const NAME="Vegeta (Namek Saga)",GOKU="Goku (Namek Saga)",card=POOL.find(c=>c.n==NAME);if(!card)return;
const {AL,FO,live,STK}=window.SOLO;
const CFG={
 stats:{mh:98,atk:86,spa:90,def:56,sdf:56,spd:88,nd:235},
 advCd:2,waveTargets:3,
 zkThr:.2,zkMult:1.5,zkStack:true,      /* zkStack:false → le bonus est retiré quand il repasse au-dessus du seuil */
 scTurns:2,
 prideShare:.5
};
const P=p=>Math.round(p*.6);
const lg=s=>{if(B)B.log.push(s)},Q=e=>{(B.fr=B.fr||[]).push(e)};
const isVg=u=>!!u&&u.n==NAME&&!u.isCl&&!!u.mv;
const perm=(u,k,m)=>{u.fst=u.fst||{};u.fst[k]=(u.fst[k]||1)*m},permAll=(u,m)=>STK.forEach(k=>perm(u,k,m));
const pc=x=>Math.round(x*100);
const VIDEO="assets/video/vegeta-fierte-saiyan.mp4";
window.VEGETA_FX_DATA={NAME,VIDEO};
const FXV=(n,...a)=>{try{const f=window.VEGETA_FX&&window.VEGETA_FX[n];return f?Promise.resolve(f(...a)):Promise.resolve()}catch(e){console.error("[vegeta] fx "+n,e);return Promise.resolve()}};

/* ---------- Textes ---------- */
PS.pvg1=["Zenkai boost","Chaque fois qu’il passe sous "+pc(CFG.zkThr)+" % de ses PV, toutes ses stats augmentent de "+pc(CFG.zkMult-1)+" %. Le bonus peut se redéclencher s’il repasse au-dessus de "+pc(CFG.zkThr)+" % grâce à un soin puis retombe sous ce seuil"];
PS.pvg2=["Scouter","Au début du combat, il analyse l’équipe adverse avec son scouter et devient immunisé aux malus de stats pendant "+CFG.scTurns+" tours. Face à un boss, le scouter fait un petit bruit puis explose sur lui : le passif ne s’active pas"];
PS.pvg3=["Fierté saiyan","Si Goku (Namek Saga) est dans l’équipe et que Vegeta meurt, Goku ne se transforme pas en Super Saiyan : une vidéo se lance et Vegeta lui donne "+pc(CFG.prideShare)+" % de ses stats (permanent)"];

/* ---------- Kit ---------- */
const MB={k:0,t:"p",nm:"Charge et vague de ki",pw:P(30),so:1,pre:1,vfx:"vgBase",vgB:1,ds:"Inflige 30 % de l’attaque puis 80 % de l’attaque spéciale à 1 ennemi<br>Il fonce sur l’ennemi, le frappe d’un coup puis lui jette une vague de ki bleue."};
const MA={k:1,t:"p",nm:"Assaut du prince",pw:P(60),cd:CFG.advCd,so:1,pre:1,vfx:"vgAdv",vgA:1,ds:"Inflige 60 % de l’attaque à 1 ennemi puis 80 % de l’attaque à "+CFG.waveTargets+" ennemis<br>Une rafale de coups, l’ennemi est envoyé dans les airs, poursuivi puis écrasé au sol ; une aura bleue jaillit et Vegeta se jette sur l’équipe ennemie dans une grosse explosion."};
const MU={k:2,t:"p",nm:"Dirty Fireworks",pw:P(100),so:1,pre:1,vfx:"vgUlt",vgU:1,ds:"Inflige 100 % de l’attaque puis 200 % de l’attaque spéciale à 1 ennemi<br>Deux coups, l’ennemi est projeté en haut à droite de l’écran, Vegeta lève deux doigts et le fait exploser."};
const SP_B={k:3,t:"s",nm:"Vague de ki",pw:P(80),noTwo:1,chn:1,noCl:1};
const SP_U={k:3,t:"s",nm:"Dirty Fireworks (explosion)",pw:P(200),noTwo:1,chn:1,noCl:1};
const SP_A={k:3,t:"p",nm:"Charge explosive",pw:P(80),noTwo:1,chn:1,noCl:1};
KITS[NAME]={mh:CFG.stats.mh,atk:CFG.stats.atk,spa:CFG.stats.spa,def:CFG.stats.def,sdf:CFG.stats.sdf,spd:CFG.stats.spd,ps:["pvg1","pvg2","pvg3"],mv:[MB,MA,MU]};
card.kit=1;

const _mkU=mkU;
mkU=function(c,side,sh){const u=_mkU(c,side,sh);
 if(c.n==NAME&&u.mv){u.need=Math.round(CFG.stats.nd*NDM);u.ndr=u.need/u.mh;u.fbf=u.fbf||[];u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd};
  u.vgZ=0;u.vgZn=0;u.vgImm=0;u.vgBoss=0;u.vgPr=0}
 return u};

/* ---------- Utilitaires de combat ---------- */
function overCheck(){if(!B)return;
 if(!B.E.some(x=>x.hp>0))B.over="p";else if(!B.P.some(x=>x.hp>0))B.over="e";
 if(B.over){sfx(B.over=="p"?"win":"lose");if(B.over=="p")(B.tw?twWin:frWin)()}}
function second(u,mm,what){const b=B,d=u.vgLT;
 if(!b||b.over||!d||d.hp<=0||d.side===u.side)return;
 const n=hit(u,d,{...mm});
 lg(`${u.e} ${u.n} enchaîne : ${what} sur ${d.e} ${d.n} (−${n}${hit.crit?" · critique":""}${hit.dg?" · esquive":""})`);
 overCheck()}
function wave(u,mv){const b=B;if(!b||b.over)return;
 const F=live(FO(u));if(!F.length)return;
 const tk=typeof tauntOf=="function"?tauntOf(u):null;
 const L=tk?[tk]:F.slice().sort(()=>Math.random()-.5).slice(0,CFG.waveTargets);
 let n=0;const nm=[];
 for(const x of L){x.vgx=1;x.va=mv.vfx;if(x.hp>0){n+=hit(u,x,{...SP_A});nm.push(x.e+" "+x.n)}}
 lg(`${u.e} ${u.n} se jette sur l’équipe ennemie : charge explosive sur ${nm.join(", ")} (−${n})`);
 overCheck()}

/* Scouter : immunité aux malus de stats (les champs de malus de stats du moteur : malédiction, défenses −, ralentissement, malus temporaires) */
function cleanse(u){
 if(!isVg(u)||!(u.vgImm>0)||u.hp<=0)return;
 let c=0;
 if(u.cur&&u.cur.t>0){u.cur=null;c=1}
 for(const k of["dfd","dft","sdd","jd"])if(u[k]>0){u[k]=0;c=1}
 if(u.slt>0){u.slt=0;u.slw=0;c=1}
 if(u.fbf&&u.fbf.some(x=>x.m<1&&x.t>0)){u.fbf=u.fbf.filter(x=>!(x.m<1&&x.t>0));c=1}
 if(c){u.fx="🛡️ Immunisé";lg(`🛡️ ${u.n} est immunisé aux malus de stats (scouter)`)}}

/* Zenkai boost */
function zk(u){
 if(!isVg(u)||u.hp<=0||u.dead)return;
 const low=u.hp<u.mh*CFG.zkThr;
 if(low&&!u.vgZ){u.vgZ=1;u.vgZn=(u.vgZn||0)+1;permAll(u,CFG.zkMult);u.fx="💢 Zenkai +"+pc(CFG.zkMult-1)+" %";
  lg(`💢 ${u.n} passe sous ${pc(CFG.zkThr)} % de PV : Zenkai boost, toutes ses stats +${pc(CFG.zkMult-1)} %`);
  if(B)Q({fn:()=>FXV("zenkai",u)})}
 else if(!low&&u.vgZ){u.vgZ=0;
  if(!CFG.zkStack){permAll(u,1/CFG.zkMult);u.vgZn=Math.max(0,(u.vgZn||1)-1)}}}

/* ---------- Enveloppes du moteur ---------- */
const _hit=hit;
hit=function(a,d,mv){
 if(a!==d&&isVg(a)&&mv&&(mv.vgB||mv.vgA||mv.vgU))a.vgLT=d;
 const r=_hit.apply(this,arguments);
 try{if(isVg(d)){cleanse(d);zk(d)}}catch(e){console.error("[vegeta] hit",e)}
 return r};

const _da=doAct;
doAct=function(u,k,t){const b=B,mv=u&&u.mv&&u.mv[k];
 const vg=!!(isVg(u)&&mv&&(mv.vgB||mv.vgA||mv.vgU));
 if(vg&&b){u.vgLT=null;for(const z of[...b.P,...b.E])z.vgx=0}
 const r=_da.apply(this,arguments);
 try{
  if(vg&&b&&!b.over&&u.hp>0){
   if(mv.vgB)second(u,SP_B,"la vague de ki");
   if(mv.vgU)second(u,SP_U,"l’explosion de Dirty Fireworks");
   if(mv.vgA)wave(u,mv)}
  if(B)for(const z of[...B.P,...B.E])if(isVg(z)){cleanse(z);zk(z)}
 }catch(e){console.error("[vegeta] doAct",e)}
 return r};

/* début de combat : scouter. Face à un boss il explose sur Vegeta et le passif ne s'active pas */
const _ki=kzInit;
kzInit=function(b){_ki.apply(this,arguments);b.vgSc=[];b.vgDone=0;
 for(const A of[b.P,b.E])for(const u of A){if(!isVg(u))continue;
  u.vgZ=0;u.vgZn=0;u.vgPr=0;
  const F=live(FO(u)),boss=F.some(x=>x.boss);
  u.vgBoss=boss?1:0;u.vgImm=boss?0:CFG.scTurns;
  b.vgSc.push({u,boss,foes:F});
  if(boss)lg(`📟 ${u.n} utilise son scouter : un boss lui fait face, le scouter explose sur lui !`);
  else lg(`📟 ${u.n} analyse l’équipe adverse avec son scouter : immunisé aux malus de stats pendant ${CFG.scTurns} tours`)}};
/* l'animation du scouter est jouée une seule fois, avant le premier tour (duoCheck est attendu au début de chaque tour) */
const _dc=duoCheck;
duoCheck=async function(b){
 try{if(b&&b.vgSc&&b.vgSc.length&&!b.vgDone){b.vgDone=1;
  for(const s of b.vgSc){if(s.u.hp>0)await FXV("scouter",s.u,s.foes,s.boss);if(B!==b)return}}}
 catch(e){console.error("[vegeta] scouter",e)}
 return _dc.apply(this,arguments)};

/* fin de tour : fin de l'immunité du scouter */
const _kt=kzTick;
kzTick=function(){const b=B;_kt.apply(this,arguments);if(!b||B!==b||b.over)return;
 for(const u of[...b.P,...b.E]){if(!isVg(u)||u.hp<=0)continue;
  try{cleanse(u);zk(u);
   if(u.vgImm>0){u.vgImm--;if(!u.vgImm)lg(`📟 ${u.n} : l’immunité du scouter prend fin`)}}
  catch(e){console.error("[vegeta] fin de tour",e)}}};

const _render=render;
render=function(){try{if(B&&B.P&&B.E)for(const u of[...B.P,...B.E])if(isVg(u)){cleanse(u);zk(u)}}catch(e){console.error("[vegeta] render",e)}
 return _render.apply(this,arguments)};

const _stx=stx;
stx=function(u){const h=_stx(u);try{
 if(!isVg(u))return h;
 const bo=[];
 if(u.vgZn>0)bo.push(`💢 Zenkai${u.vgZn>1?" ×"+u.vgZn:""} : toutes les stats +${pc(CFG.zkMult-1)} %`);
 if(u.vgImm>0)bo.push(`📟 Scouter : immunisé aux malus de stats (${u.vgImm} tour${u.vgImm>1?"s":""})`);
 if(!bo.length)return h;
 const H="<h4>⚠️ Malus actuels</h4>",i=h.indexOf(H);if(i<0)return h;
 const NO='<p class="hint" style="text-align:left">Aucun</p>';
 return h.slice(0,i).replace(NO,"")+bo.map(x=>`<p>${x}</p>`).join("")+h.slice(i)}catch(e){return h}};

/* ---------- Fierté saiyan : Vegeta meurt avec Goku (Namek Saga) vivant dans l'équipe ----------
   goku.js déclenche son Super Saiyan à la mort d'un allié sauf si g.gkSq est déjà posé : on le pose AVANT l'appel au ko précédent
   (et on le retire si Vegeta n'est finalement pas mort, par exemple revenu à la vie). goku.js n'est pas modifié. */
function giveStats(v,g){
 const out=[];
 for(const k of STK){
  const vv=v[k]*((v.fst&&v.fst[k])||1),gg=g[k]*((g.fst&&g.fst[k])||1);
  if(!(vv>0&&gg>0))continue;
  perm(g,k,1+CFG.prideShare*vv/gg);out.push(k)}
 return out}
async function prideScene(v,g){const b=B;if(!b||b.over||g.hp<=0||g.dead)return;
 lg(`🤝 ${g.n} reçoit la fierté de ${v.n}…`);
 await (window.SGHUSH||(f=>f()))(()=>FXV("prideVideo"));if(B!==b||b.over||g.hp<=0)return;
 giveStats(v,g);g.fx="🤝 +"+pc(CFG.prideShare)+" % de Vegeta";
 lg(`🤝 ${v.n} donne ${pc(CFG.prideShare)} % de ses stats à ${g.n} (permanent) : fierté saiyan`);
 rb();await FXV("prideFlow",v,g)}
const _ko=ko;
ko=function(x){let g=null,mark=0;
 try{if(x&&B&&isVg(x)&&!x.dead&&x.hp<=0&&!x.vgPr){
  g=AL(x).find(z=>z!==x&&z.n==GOKU&&!z.isCl&&z.hp>0&&!z.dead)||null;
  if(g&&!g.gkSsj&&!g.gkSq){g.gkSq=1;mark=1}}}catch(e){console.error("[vegeta] ko (avant)",e)}
 const was=x&&x.dead,r=_ko.apply(this,arguments);
 try{if(g&&B){
  if(!was&&x.dead){x.vgPr=1;const vv=x,gg=g;lg(`🤝 ${g.n} voit ${x.n} tomber : pas de Super Saiyan cette fois…`);Q({fn:()=>prideScene(vv,gg)})}
  else if(mark)g.gkSq=0}}catch(e){console.error("[vegeta] ko",e)}
 return r};
})();
