/* =====================================================================
   BOSS LEI HENG — combat libre (chargé EN DERNIER, après dungeon.js : voir FILES dans accounts.js)
   · à partir de 10 victoires consécutives : 5 % de chance par combat libre, puis +5 % à chaque victoire supplémentaire (CFG.step / CFG.max)
   · le moteur n'est pas modifié : tout passe par des « enveloppes » actives seulement si Lei Heng est là
   · images : assets/images/lei-heng.webp et assets/images/lei-heng-arme.webp
   · avant le combat : écran de sélection de 12 persos (6 sur le terrain + 6 en réserve : un allié remplace chaque K.O.)
   · musique du combat : assets/music/battle-leiheng.mp3 (branchée dans music.js via b.lhMusic)
   · voix : assets/audio/leiheng/ — une réplique tirée au hasard (jamais la même deux fois de suite) à chaque début de tour,
     et 8SV-030.wav quand il lance son ultime
   Pour équilibrer : change CFG ci-dessous.
   ===================================================================== */
(function(){
"use strict";
const CFG={
 streak:10, chance:.05, step:.05, max:1,   /* 5 % à la 10e victoire d'affilée, puis +5 % à chaque victoire supplémentaire (max = plafond, 1 = 100 %) */
 hp:1.0,      /* (inutilisé tant que hpFixed est > 0) PV du boss = total des PV max de ton équipe × hp */
 hpMin:300,
 hpFixed:7500, /* PV du boss : valeur fixe (mets 0 pour revenir au calcul « PV de ton équipe × hp ») */
 stat:2,      /* multiplicateur de ses stats : attaque (dégâts), attaque spé, défense et défense spé (1.5 = plus facile, 2 = plus dur) */
 hit:.015     /* puissance des coups : 100 % d'attaque ≈ 1,5 % des PV moyens avant bonus (les bonus du boss montent jusqu'à ×5) */
};
const BURN_MAX=500;   /* brûlure sur Lei Heng : 10 % de ses PV max par tour, plafonnée à cette valeur */
const IMG="assets/images/lei-heng.webp",ARM="assets/images/lei-heng-arme.webp",NAME="Lei Heng";
let FORCE=0;
const lg=s=>B.log.push(s);
const boss=b=>b&&b.E?b.E.find(u=>u.lei):null;
const live=a=>a.filter(x=>x.hp>0);
const rnd=a=>a[Math.random()*a.length|0];
const P=pct=>pct*.6;   /* 100 % de l'attaque = pw 60 */

/* ---------- Attaques ---------- */
const mk=(k,id,nm,pct,vfx,ds,x)=>Object.assign({k,t:"p",lei:id,nm,pw:P(pct),pct,vfx:"lh_"+vfx,pre:1,cd:0,ds},x||{});
const A={
 ds:mk(0,"ds","Double Slash",100,"ds","100 % de l’attaque · 5 Tremor · +20 % par tranche de 4 Burn et 4 Tremor sur la cible (max 2)",{tr:5}),
 ts:mk(1,"ts","Triple Slash",150,"ts","150 % de l’attaque · inflige 2 Tremor puis en consomme 1 pour +20 % · +20 % par tranche de 4 Burn et 4 Tremor (max 2)",{tr:1}),
 dsb:mk(0,"ds","Double Slash - Blast 爆",175,"dsb","175 % de l’attaque · 5 Tremor et 5 Burn · +20 % par tranche de 4/4 (max 2) · 1 Tigermark Round",{tr:5,br:5,tm:1}),
 tsb:mk(1,"ts","Triple Slash - Blast 爆",220,"tsb","220 % de l’attaque · 2 Tremor dont 1 consommé pour +20 % · 4 Burn · +20 % par tranche de 4/4 (max 2) · 2 Tigermark Rounds",{tr:1,br:4,tm:2}),
 tc:mk(2,"tc","Tanglecleaver 快刀亂麻",350,"tc","350 % de l’attaque, priorité à la proie. Consomme tout l’Inner Strength : +1 cible tous les 10 stacks (max 2) ; à 25 : +20 % par tranche de 4/4 sur la cible principale (max 5). −80 % si Lei Heng a perdu plus de 10 % de ses PV ce tour. Puis Reload"),
 st:mk(2,"st","Savage Tigerslayer's Perfected Flurry of Blades [超絕猛虎殺擊亂斬]",500,"st","500 % de l’attaque sur 3 ennemis, priorité à la proie. Consomme tout : à 25+, touche tout le monde et +10 % par tranche de 4/4 ; à 50, +50 %. −80 % si Lei Heng a perdu plus de 10 % de ses PV ce tour. Puis Reload"),
 bs:mk(3,"bs","Blasting Shatterslash [爆碎斬]",240,"bs","240 % de l’attaque, priorité à la proie · +10 % par tranche de 6/6 (max 3) · 1 Tigermark Round (+50 %) · 5 Burn et 5 Tremor",{tr:5,br:5,tm:1}),
 rl:mk(3,"rl","Reloading Tiantui Star's Blade",150,"rl","150 % de l’attaque · 3 Burn et 5 Tremor · puis Reload",{tr:5,br:3})
};

/* ---------- Passifs ---------- */
PS.leiX=["Extreme mode","Les malus reçus ne dépassent pas −30 %. 4 attaques par tour, toujours en dernier. À partir du tour 2 : ajoute Blasting Shatterslash et Reloading Tiantui Star's Blade"];
PS.leiC=["The Thumb's Officer, Capo IIII","−30 % de dégâts reçus des effets (brûlure, renvois). Un statut bloquant ne lui fait perdre qu’une seule attaque. Sans munition, ses attaques continuent et infligent 1 Burn de plus"];
PS.leiP=["Chosen prey","Au début de chaque tour, marque « Prey » celui qui lui a infligé le plus de dégâts. S’il le tue : l’équipe perd 10 % d’ultime et 10 % de sa meilleure stat (1 tour)"];
PS.leiB=["Tiantui Star's Blade [天退星刀]","Les attaques utilisant un Tigermark Round infligent +20 % et réduisent la Défense et la Déf. spé de la cible de 20 %"];
PS.leiH=["Chachihu [揷翅虎]","Chaque baisse de sa vitesse réduit sa Défense et sa Déf. spé de 5 % (max 9 par tour)"];
PS.leiR=["Tigermark Round Reload","À la fin du tour 1 : Reload (6 Tigermark Rounds)"];
PS.leiL=["Lei Heng [雷橫]","À 85 % de PV ou à la fin du tour 2 : obtient son ultime, utilisé tous les 3 tours avec +25 Inner Strength"];
PS.leiS=["Tiantui Star [天退星]","À 66 % de PV : le tour s’arrête, phase 2 avec 18 Savage Tigermark Rounds. À 50 % : ultime amélioré, Extreme Strength et Shin"];

/* ---------- Illustration ---------- */
ART[NAME]={n:"carLeiH"};
UTH[NAME]=["#ff3a1a","#2a0008","#ffb347"];
const css=document.createElement("style");css.textContent=`
.carLeiH{background-image:url("${IMG}"),linear-gradient(160deg,#5a0d18,#14040a);background-position:center 20%}
.sf-lb,.sf-lt,.sf-prey,.sf-tm{font-style:normal;font-weight:800;font-size:11px;line-height:1.2;padding:0 3px;border-radius:6px;background:#000b;color:#fff}
.sf-lb{color:#ff9a3c}.sf-lt{color:#ffe27a}.sf-prey{color:#ff5a6a}
/* « .sf » couvre toute la carte : ces compteurs doivent rester de petites pastilles, sinon leur fond noir assombrit l'illustration */
.sf.sf-lb,.sf.sf-lt,.sf.sf-prey,.sf.sf-tm{inset:auto;left:2px;width:max-content;height:auto;border-radius:6px;background:#000a}
.sf.sf-lb{top:2px}.sf.sf-lt{top:17px}.sf.sf-prey{top:32px}.sf.sf-tm{top:47px}
.lh-ov{position:fixed;inset:0;z-index:200;display:flex;flex-direction:column;align-items:center;justify-content:center;background:radial-gradient(circle,#3a060cee,#080203f5);color:#fff;text-align:center;padding:16px}
.lh-ov img.c{width:min(72vw,340px);border-radius:14px;box-shadow:0 0 50px #ff3a1a99}
.lh-ov img.w{width:min(50vw,220px);margin-top:-40px;filter:drop-shadow(0 0 14px #ff5a1a)}
.lh-ov small{letter-spacing:4px;color:#ffb347}.lh-ov b{font-size:30px;margin:6px 0;text-shadow:0 0 16px #ff3a1a}`;
document.head.appendChild(css);
function overlay(small,title,sub,ms){return new Promise(res=>{try{
 const o=document.createElement("div");o.className="lh-ov";
 o.innerHTML=`<small>${small}</small><b>${title}</b><img class="c" src="${IMG}" alt=""><img class="w" src="${ARM}" alt=""><em>${sub}</em>`;
 document.body.appendChild(o);let d=0;const end=()=>{if(d)return;d=1;o.remove();res()};
 o.onclick=end;setTimeout(end,ms||2400);noise(0,.6,.25);tone(90,0,1,"sawtooth",.1,40)
}catch(e){res()}})}

/* ---------- Création du boss ---------- */
function mkBoss(team){
 const n=team.length,sum=team.reduce((s,u)=>s+u.mh,0),def=team.reduce((s,u)=>s+(u.def+u.sdf)/2,0)/n;
 const u=mkU0({n:NAME,e:"🚬",s:"🚬",r:"LR",a:4,h:4,b:0},"e",0);
 u.mh=u.hp=CFG.hpFixed>0?CFG.hpFixed:Math.round(Math.max(CFG.hpMin,sum*CFG.hp));
 u.atk=u.spa=Math.round(Math.max(20,Math.round(team.reduce((t,x)=>t+Math.max(x.atk,x.spa),0)/n))*CFG.stat);
 u.def=u.sdf=Math.round(def*CFG.stat);u.spd=1;
 u.ps=["leiX","leiC","leiP","leiB","leiH","leiR","leiL","leiS"];
 u.mv=[{...A.ds},{...A.ts},{...A.tc}];
 u.boss=1;u.bk=9;u.need=100;u.ndr=100/u.mh;
 u.spgp=1;                       /* la carte Spiegel du joueur ne peut pas le copier */
 u.lei={phase:1,tm:0,ammo:0,sav:0,str:0,ex:0,ultAt:0,ult:0,hp0:u.mh,chn:0,skip:0,blocked:0,p2:0,cine:null,k:sum/n*CFG.hit*(def+60)/(60*u.atk)*CFG.stat};
 return u}

/* ---------- Seuils de PV ---------- */
const lost=u=>u.lei.hp0-u.hp;
const tooHurt=u=>lost(u)>u.mh*.1;
function unlockUlt(u){const L=u.lei;if(L.ultAt)return;L.ultAt=B.round+1;lg(`⚡ ${NAME} [雷橫] obtient son ultime : Tanglecleaver !`)}
function phase3(u){const L=u.lei;if(L.phase!=2)return;L.phase=3;L.ex=1;u.mv[2]={...A.st};L.cine=["LEI HENG, THE PINKY'S TIANTUI STAR","Shin (心) - Tiantui Star","Savage Tigerslayer remplace Tanglecleaver"];
 lg(`🌟 ${NAME}, The Pinky's Tiantui Star ! Inner Strength → Extreme Strength · Tiantui Star → Shin (心)`)}
function check(){
 const u=boss(B);if(!u||u.hp<=0)return;const L=u.lei;
 if(tooHurt(u)&&L.str>0){L.str=0;lg(`💨 ${NAME} a perdu plus de 10 % de ses PV ce tour : sa Strength est annulée !`)}
 if(u.hp<=u.mh*.85)unlockUlt(u);
 if(L.phase==1&&!L.p2&&u.hp<=u.mh*.66){L.p2=1;if(B.order)B.order.length=0;lg(`⛔ ${NAME} : « Tiantui Star »… le tour s’arrête !`)}
 if(L.phase==2&&u.hp<=u.mh*.5)phase3(u)}
const stacks=u=>{const L=u.lei;if(L.phase<2)return 0;return Math.max(0,Math.min(L.phase==3?5:3,Math.floor((1-u.hp/u.mh)/(L.phase==3?.15:.2))))};

/* ---------- Statuts Limbus ---------- */
function direct(d,n,ic,txt){if(d.hp<=0||n<=0)return;d.hp-=n;d.fx=ic+"−"+n;lg(`${ic} ${d.e} ${d.n} : ${txt} (−${n})`);ko(d)}
function addTremor(d,n){const b0=d.ltr||0;d.ltr=Math.min(99,b0+n);if(Math.floor(d.ltr/10)>Math.floor(b0/10))direct(d,d.ltr*2,"💢","Tremor explose à "+d.ltr+" stacks")}
const addBurn=(d,n)=>{d.lbu=Math.min(99,(d.lbu||0)+n)};
const pairs=(d,n)=>Math.min(Math.floor((d.lbu||0)/n),Math.floor((d.ltr||0)/n));

/* ---------- Malus : prime sur la meilleure stat et défense brisée (via cm), plafond −30 % pour le boss ---------- */
const _cm=cm;
cm=function(u,k){let m=_cm(u,k);if(u.lhW&&u.lhW.t>0&&u.lhW.k==k)m*=.9;if(u.lhD>0&&(k=="def"||k=="sdf"))m*=.8;return m};
const floor=(u,v,k)=>u.o?Math.max(v,u.o[k]*.7):v;
const buff=u=>1+.1*stacks(u);
const _eatk=eatk,_edef=edef,_esdf=esdf,_spd=spd,_stH=stH;
eatk=function(u){return u.lei?floor(u,_eatk(u),"atk")*buff(u):_eatk(u)};
edef=function(u){return u.lei?floor(u,_edef(u),"def")*buff(u)*(1-.05*u.lei.chn):_edef(u)};
esdf=function(u){return u.lei?floor(u,_esdf(u),"sdf")*buff(u)*(1-.05*u.lei.chn):_esdf(u)};
spd=function(u){return u.lei?-1:_spd(u)};   /* toujours en dernier */
stH=function(u){const h=_stH.apply(this,arguments);return u.lei?h.replace(/(⚡ Vitesse<b>)[^<]*/,"$1en dernier"):h};

/* ---------- Dégâts ---------- */
const _hit=hit;
hit=function(a,d,mv){
 if(!B||!boss(B)||!a||!d||!mv)return _hit.apply(this,arguments);
 const m={...mv};let attacking=a.lei&&m.lei;
 if(a.lei){
  if(a.blk){a.blk=0;m.pw*=.7}                      /* aveuglement limité à −30 % */
  const L=a.lei,s=L.shot||{};
  m.pw*=L.k*(1+.2*stacks(a));
  if(d.prey){if(d.preyPass)m.pw*=.25;else if(L.phase>=2)m.pw*=1.5}
  if(attacking){
   const p=pairs(d,4);
   if(m.lei=="ds")m.pw*=1+.2*Math.min(2,p);
   if(m.lei=="ts")m.pw*=1.2*(1+.2*Math.min(2,p));
   if(m.lei=="tc"){if(s.used>=25&&d===L.main)m.pw*=1+.2*Math.min(5,p);if(s.hurt)m.pw*=.2}
   if(m.lei=="st"){if(s.used>=25)m.pw*=1+.1*p;if(s.used>=50)m.pw*=1.5;if(s.hurt)m.pw*=.2}
   if(m.lei=="bs")m.pw*=1+.1*Math.min(3,pairs(d,6));
   if(s.round){m.pw*=1.2*(s.round=="sav"?1.3:1)*(m.lei=="bs"?1.5:1);d.lhD=2}}}
 if(d.lei){
  if(a.prey)m.pw*=.5;
  if(a.prey&&d.lei.phase>=2)m.pw*=.5}              /* Tribulation */
 const hp=a.hp,refl=a.lei&&d.mrefl&&has(d,"mtd");
 const n=_hit.call(this,a,d,m),dg=hit.dg,cr=hit.crit,ab=hit.ab||0;
 if(a.lei&&a.hp>0&&hp>a.hp)a.hp+=Math.round((hp-a.hp)*.3);   /* −30 % sur les effets renvoyés */
 if(attacking&&!dg&&!refl&&d.hp>0){
  const s=a.lei.shot||{};
  const br=(m.br||0)+(s.dry?1:0);if(br)addBurn(d,br);
  if(m.tr)addTremor(d,m.tr+(a.lei.phase==3?3:a.lei.phase==2?2:0))}
 if(d.lei){if(!dg)a.lhDmg=(a.lhDmg||0)+n+ab;check()}
 hit.dg=dg;hit.crit=cr;hit.ab=ab;
 return n};

/* ---------- Début / fin de tour ---------- */
const _kzInit=kzInit;
kzInit=function(b){_kzInit.apply(this,arguments);const u=boss(b);if(u){u.hp=u.mh;u.lei.hp0=u.hp}};
const _kzTick=kzTick;
kzTick=function(){
 const b=B,u=boss(b);
 if(!u)return _kzTick.apply(this,arguments);
 const brn=u.brn;u.brn=0;                          /* brûlure du jeu remplacée par des dégâts fixes pour le boss */
 _kzTick.apply(this,arguments);
 if(brn>0&&u.hp>0){u.brn=brn-1;const n=Math.min(BURN_MAX,Math.round(u.mh*.1));u.hp-=n;u.fx="🔥−"+n;lg(`🔥 ${NAME} subit la brûlure (−${n}, ${BURN_MAX} maximum)`);ko(u)}
 const L=u.lei;
 for(const p of b.P){
  if(p.lhW&&p.lhW.t>0)p.lhW.t--;if(p.lhD>0)p.lhD--;
  p.prey=p.preyPass=0;
  if(p.hp<=0)continue;
  if(p.lbu>0){direct(p,p.lbu,"🔥","Limbus Burn");p.lbu--}
  if(p.ltr>0)p.ltr--}
 if(u.hp<=0){return}
 check();
 if(b.round==1){L.tm=1;L.ammo=6;u.mv[0]={...A.dsb};u.mv[1]={...A.tsb};lg(`🔄 ${NAME} : Reload ! 6 Tigermark Rounds, attaques « Blast 爆 »`)}
 if(b.round>=2&&!L.ultAt){L.ultAt=b.round+1;lg(`⚡ ${NAME} [雷橫] obtient son ultime : Tanglecleaver !`)}
 if(L.p2&&L.phase==1){L.phase=2;L.sav=18;L.cine=["PHASE 2","Tiantui Star 天退星","18 Savage Tigermark Rounds"];lg(`🌟 ${NAME} obtient Tiantui Star [天退星] et 18 Savage Tigermark Rounds !`);if(u.hp<=u.mh*.5)phase3(u)}
 L.hp0=u.hp;L.chn=0;L.blocked=0;L.skip=0;
 L.ult=L.ultAt&&b.round+1>=L.ultAt?1:0;
 if(L.ult){L.str=Math.min(L.ex?50:25,L.str+25);lg(`🔴 ${NAME} prépare son ultime : +25 ${L.ex?"Extreme":"Inner"} Strength. Infligez-lui plus de 10 % de ses PV ce tour !`)}
 const best=live(b.P).filter(p=>p.lhDmg>0).sort((x,y)=>y.lhDmg-x.lhDmg)[0];
 if(best){best.prey=1;best.ch=Math.max(0,best.ch-Math.round(best.need*.15));best.fx="🎯";lg(`🎯 ${best.e} ${best.n} devient la proie (Prey) : −15 % d’ultime`)}
 b.P.forEach(p=>p.lhDmg=0);
 gauge(u,b.round+1);
 if(b.lh6&&!b.over&&u.hp>0&&b.P.some(p=>p.hp>0))turnVoice()};   /* début du tour suivant */
function gauge(u,r){const L=u.lei;u.ch=L.ult?100:L.ultAt?Math.max(0,100-(L.ultAt-r)*33):0}

/* Statuts bloquants : une seule attaque perdue par tour */
function unblock(u){
 if(!(u.imm>0||u.slp>0||u.par>0||u.cnf>0))return;
 u.imm=u.frz=u.slp=u.par=u.cnf=0;
 if(!u.lei.blocked){u.lei.blocked=1;u.lei.skip=1}}
const _duoCheck=duoCheck;
duoCheck=async function(b){
 const u=boss(b);
 if(u){
  if(u.lei.cine){const c=u.lei.cine;u.lei.cine=null;await overlay(c[0],c[1],c[2]);if(B!==b)return}
  if(b.cur===u)unblock(u)}
 return _duoCheck.apply(this,arguments)};

/* Chachihu : chaque ralentissement subi affaiblit sa défense */
const _doAct=doAct;
doAct=function(u,k,t){
 const bs=B&&boss(B);
 if(!bs||u===bs)return _doAct.apply(this,arguments);
 const mv=u.mv[k],s=bs.slt||0,w=bs.slw||0,v=bs.spd;
 const r=_doAct.apply(this,arguments);
 if(mv&&((mv.sl&&(mv.all||(B.ht&&B.ht.has(bs))))||(bs.slt||0)>s||(bs.slw||0)>w||bs.spd<v)&&bs.lei.chn<9){
  bs.lei.chn++;lg(`🐅 Chachihu : ${NAME} est ralenti, Défense et Déf. spé −${bs.lei.chn*5} %`)}
 check();return r};
const _btPass=btPass;
btPass=function(){const u=B&&B.res&&B.cur;if(u&&u.prey){u.preyPass=1;lg(`🎯 ${u.n} passe son tour : −75 % de dégâts reçus de ${NAME}`)}return _btPass.apply(this,arguments)};

/* ---------- Tour du boss ---------- */
const _btAI=btAI;
btAI=function(u){if(u.lei){B.leiTurn=u;return}return _btAI.apply(this,arguments)};
function reload(u){u.lei.ammo=6;lg(`🔄 ${NAME} : ${u.lei.sav>0?"Reload-tactical":"Reload"} (6 Tigermark Rounds)`)}
function shoot(L,m){
 const s={};if(!m.tm||!L.tm)return s;
 if(L.sav>0){s.round="sav";L.sav=Math.max(0,L.sav-m.tm);if(!L.sav){L.ammo=6;lg("🔄 Savage Rounds épuisées : 6 Tigermark Rounds")}}
 else if(L.ammo>0){s.round="tm";L.ammo=Math.max(0,L.ammo-m.tm)}
 else s.dry=1;
 return s}
async function attack(b,u,id){
 const L=u.lei,F=live(b.P);if(!F.length)return;
 const base=id==2?u.mv[2]:typeof id=="string"?A[id]:u.mv[id],m={...base},k=id==2?2:typeof id=="string"?3:id;
 const prey=F.find(p=>p.prey),t=prey&&(m.lei=="tc"||m.lei=="st"||m.lei=="bs")?prey:rnd(F);
 const s=shoot(L,m);
 if(k==2){
  voice(ULTV);
  s.used=L.str;s.hurt=tooHurt(u);L.str=0;L.main=t;
  m.aoe=m.lei=="tc"?1+Math.min(2,Math.floor(s.used/10)):(s.used>=25?9:3);
  if(s.hurt)lg(`💥 Ultime brisé : ${NAME} a trop souffert ce tour (−80 % de dégâts)`);
  u.mv[2]=m;L.ultAt=b.round+3;L.ult=0}
 else if(k==3)u.mv[3]=m;
 else u.mv[k]=m;
 L.shot=s;
 const had=prey&&prey.hp>0;
 [...b.P,...b.E].forEach(x=>{x.fx="";x.va=x.vs=""});
 try{
  if(k==2){await ultIntro(u,m);if(B!==b||b.over)return}
  doAct(u,k,t)
 }finally{if(k==3)delete u.mv[3];L.shot=null}
 if(had&&prey.hp<=0){
  lg(`🩸 La proie est tombée : l’équipe vacille (ultime −10 %, meilleure stat −10 %)`);
  for(const p of live(b.P)){p.ch=Math.max(0,p.ch-Math.round(p.need*.1));
   const q=["atk","spa","def","sdf","spd"].reduce((x,y)=>p[y]>p[x]?y:x);p.lhW={k:q,t:2}}}
 if(k<2){L.str=tooHurt(u)?0:Math.min(L.ex?50:25,L.str+(k==0?2:3)*(L.ex?2:1))}
 const po=await castAnim();if(B!==b)return;rb();po&&po();
 if((m.lei=="tc"||m.lei=="st"||m.lei=="rl")&&u.hp>0)reload(u)}
const _kzChain=kzChain;
kzChain=async function(){
 const b=B,u=b&&b.leiTurn;
 if(u){
  b.leiTurn=null;const L=u.lei,ult=L.ult;
  const list=[0,1,0,ult?2:1];if(b.round>=2)list.push("bs","rl");
  for(const id of list){
   if(B!==b||b.over||u.hp<=0||(L.p2&&L.phase==1))break;
   unblock(u);
   if(L.skip&&id!=2){L.skip=0;lg(`⛓️ ${NAME} est entravé : il perd une attaque`);continue}
   try{await attack(b,u,id)}catch(e){console.error("[lei heng]",e)}
   if(B!==b)return;
   gauge(u,b.round);rb();await sl(450);
   await _kzChain.apply(this,arguments)}}
 return _kzChain.apply(this,arguments)};

/* ---------- Affichage des statuts ---------- */
const _stfx=stfx;
stfx=function(x){let h=_stfx(x);
 if(x.lbu>0)h+=`<var class="sf sf-lb">🔥${x.lbu}</var>`;if(x.ltr>0)h+=`<var class="sf sf-lt">💢${x.ltr}</var>`;
 if(x.prey)h+=`<var class="sf sf-prey">🎯</var>`;
 if(x.lei&&x.lei.tm)h+=`<var class="sf sf-tm">${x.lei.sav>0?"🐅"+x.lei.sav:"🔸"+x.lei.ammo}</var>`;
 return h};
const _stx=stx;
stx=function(u){const h=_stx(u),bo=[],ma=[],L=u.lei;
 if(L){bo.push(`${L.ex?"Extreme":"Inner"} Strength : ${L.str}/${L.ex?50:25}`);
  if(L.tm)bo.push(`Tigermark Rounds : ${L.ammo}/6${L.sav?" · Savage : "+L.sav:""}`);
  if(L.phase>1)bo.push(`${L.phase==3?"Shin (心) - ":""}Tiantui Star ×${stacks(u)} · Tribulation`);
  if(L.chn)ma.push(`Chachihu : défenses −${L.chn*5} %`)}
 if(u.lbu>0)ma.push(`🔥 Limbus Burn : ${u.lbu}`);
 if(u.ltr>0)ma.push(`💢 Limbus Tremor : ${u.ltr}`);
 if(u.prey)ma.push("🎯 Prey : −50 % de dégâts contre Lei Heng");
 if(u.lhD>0)ma.push("🗡️ Défense et Déf. spé −20 % (Tiantui Star's Blade)");
 if(u.lhW&&u.lhW.t>0)ma.push(`Meilleure stat −10 % (${u.lhW.k})`);
 const add=a=>a.map(x=>`<p>${x}</p>`).join(""),H="<h4>⚠️ Malus actuels</h4>",i=h.indexOf(H);
 if(i<0||!(bo.length||ma.length))return h;
 const j=h.lastIndexOf("</div>");
 return h.slice(0,i)+add(bo)+H+h.slice(i+H.length,j)+add(ma)+h.slice(j)};

/* ---------- Voix (réplique à chaque début de tour, ultime) ---------- */
const VDIR="assets/audio/leiheng/";
const VOICES=["026","027","028","029","031","032"].map(n=>VDIR+"8SV-"+n+".wav");   /* tirées au hasard à chaque début de tour */
const ULTV=VDIR+"8SV-030.wav";                                                       /* réservée à l’ultime */
const VA={};let vLast=-1,vCur=null;
function vEl(src){if(!VA[src]){const a=new Audio(src);a.preload="auto";VA[src]=a}return VA[src]}
function voice(src){try{
 let m=false;try{m=!!mute}catch(e){}
 if(m)return;
 if(vCur){vCur.pause()}
 const a=vEl(src);a.currentTime=0;let v=1;try{if(typeof FXV=="number")v=FXV}catch(e){}
 a.volume=Math.max(0,Math.min(1,v));vCur=a;const p=a.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function turnVoice(){let i;do{i=Math.random()*VOICES.length|0}while(i===vLast&&VOICES.length>1);vLast=i;voice(VOICES[i])}
function preloadVoices(){try{[...VOICES,ULTV].forEach(vEl)}catch(e){}}

/* ---------- Écran de sélection : 12 persos (6 terrain + 6 réserve) ----------
   Toucher un EMPLACEMENT le rend actif (cadre jaune) ; toucher une carte de la liste la place dans l'emplacement actif ;
   retoucher l'emplacement actif le vide ; « Échanger » intervertit l'emplacement actif avec le suivant touché. */
const NF=6,NR=6,NT=NF+NR;
const css2=document.createElement("style");css2.textContent=`
.lh-sel{position:fixed;inset:0;z-index:210;display:flex;flex-direction:column;gap:7px;padding:10px 10px max(10px,env(safe-area-inset-bottom));box-sizing:border-box;background:radial-gradient(circle at 50% 0,#3a060cf2,#080203fa);color:#fff;overflow:hidden}
.lh-sel .lhh{text-align:center;flex:none}.lh-sel .lhh small{letter-spacing:4px;color:#ffb347}.lh-sel .lhh b{display:block;font-size:21px;text-shadow:0 0 14px #ff3a1a}.lh-sel .lhh em{font-size:11.5px;opacity:.8;font-style:normal}
.lh-sel .lhz{flex:none;display:flex;flex-direction:column;gap:4px}
.lh-sel .lhz h4{margin:0;font-size:12px;color:#ffb347;display:flex;justify-content:space-between;align-items:center}.lh-sel .lhz h4 i{font-style:normal;opacity:.7;font-weight:600}
.lh-sel .lhg{display:grid;gap:5px}
.lh-sel .lhg.f,.lh-sel .lhg.r{grid-template-columns:repeat(6,1fr)}
@media(min-height:920px) and (max-width:700px){.lh-sel .lhg.f{grid-template-columns:repeat(3,1fr)}}
.lh-sel .sl{position:relative;aspect-ratio:5/6;border-radius:10px;overflow:hidden;border:2px solid var(--rc,#ffffff44);background:#1a0a10;cursor:pointer;padding:0;color:#fff;font-weight:400}
.lh-sel .lhg.r .sl{aspect-ratio:4/5;border-radius:8px}
.lh-sel .sl .ca{position:absolute;inset:0;background-size:cover;background-position:center 18%}
.lh-sel .sl .em{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:30px}
.lh-sel .sl span.nm{position:absolute;left:0;right:0;bottom:0;padding:10px 3px 2px;font-size:10px;line-height:1.1;text-align:center;background:linear-gradient(transparent,#000c);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.lh-sel .sl b.no{position:absolute;top:2px;left:2px;min-width:16px;padding:0 4px;border-radius:7px;background:#000a;font-size:10px;text-align:center}
.lh-sel .sl.em0{border:2px dashed #ffffff55;display:flex;align-items:center;justify-content:center;font-size:22px;opacity:.55;background:transparent}
.lh-sel .sl.act{outline:3px solid #ffe27a;box-shadow:0 0 14px #ffb347;opacity:1;z-index:1}
.lh-sel .sl.sw{outline:3px dashed #5ec8ff}
.lh-sel .lhb{display:flex;gap:6px;flex:none}.lh-sel .lhb input{flex:1;min-width:0}
.lh-sel .lhp{flex:1;min-height:0;overflow:auto;-webkit-overflow-scrolling:touch;position:relative;z-index:0;isolation:isolate;border-radius:10px;background:#0006;padding:4px}
.lh-sel .lhc{position:relative;cursor:pointer}.lh-sel .lhc.on{outline:3px solid #ffe27a;border-radius:10px;box-shadow:0 0 14px #ffb347}.lh-sel .lhc.alt{opacity:.7;outline:2px dashed #ffb347;border-radius:10px}
.lh-sel .lhn{position:absolute;top:14px;left:2px;font-size:11px;background:#ffe27a;color:#300;border-radius:8px;padding:0 5px;pointer-events:none}.lh-sel .lhn:empty{display:none}
.lh-sel .lhf{display:flex;gap:6px;flex-wrap:wrap;justify-content:center;flex:none;position:relative;z-index:3}.lh-sel .lhf button{flex:1 1 auto;padding:8px 6px;font-size:13px}.lh-sel .lhf .go{flex:2 1 100%}
.lh-sel .lhf .go{font-weight:800;background:#c4161c;color:#fff}.lh-sel .lhf button:disabled{opacity:.4}.lh-sel .lhf .swb.on{background:#5ec8ff;color:#012}
.lh6 .blog+.brow{grid-template-columns:repeat(3,1fr)}
@media(min-width:640px){.lh6 .blog+.brow{grid-template-columns:repeat(6,1fr)}}
.lhres{text-align:center;font-size:13px;margin:4px 0;color:#ffb347}.lhres span{font-size:18px;margin:0 2px}`;
document.head.appendChild(css2);
const nrm=t=>String(t||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
const RO=["Special","SEC","LR","UR","SSR","SR","R","N"];
function ownedCards(){const l=[];
 POOL.filter(c=>S.col[c.n]).forEach(c=>{if(cnt(c.n,0)>0)l.push(c);if(S.sh[c.n])l.push({...c,sh:1})});
 return l.sort((a,b)=>RO.indexOf(a.r)-RO.indexOf(b.r)||a.n.localeCompare(b.n,"fr")||(a.sh?1:0)-(b.sh?1:0))}
const mkP=t=>{const u=applyIt(mkU(POOL.find(c=>c.n==t.n),"p",t.sh),ciOf(t.n));u.lhT=1;return u};   /* lhT : membre de l'équipe choisie (les invocations n'en ont pas) */
/* ouvre l'écran ; résout true (équipe prête dans b.P / b.lhRes) ou false (annulé, test admin seulement) */
function pickTeam(b,canCancel){return new Promise(res=>{
 const all=ownedCards(),need=Math.min(NT,new Set(all.map(c=>c.n)).size);
 const slots=Array(NT).fill(null);let act=0,swap=-1,qq="",rar="",cur=[];
 const itOf=c=>{const old=S.team.find(t=>t&&t.n==c.n);return old&&old.it?old.it:[null,null]};
 {let k=0;S.team.filter(Boolean).forEach(t=>{if(k<NT&&POOL.find(c=>c.n==t.n)&&slots.every(x=>!x||x.n!=t.n))slots[k++]={n:t.n,sh:t.sh?1:0,it:t.it||[null,null]}})}
 act=Math.max(0,slots.findIndex(x=>!x));
 const o=document.createElement("div");o.className="lh-sel";
 const rs=RO.filter(r=>all.some(c=>c.r==r));
 o.innerHTML=`<div class="lhh"><small>[ BOSS ] LEI HENG</small><b>Compose ton équipe</b><em>${need<NT?need+" combattants disponibles":NT+" combattants"} · un allié de la réserve remplace chaque K.O.</em></div>
 <div class="lhz"><h4>⚔️ Sur le terrain <i class="cf"></i></h4><div class="lhg f" data-z="f"></div></div>
 <div class="lhz"><h4>🔄 En réserve <i class="cr"></i></h4><div class="lhg r" data-z="r"></div></div>
 <div class="hint" style="margin:0;font-size:11px;flex:none">1) Touche un emplacement · 2) touche une carte ci-dessous pour la placer · retouche l’emplacement pour le vider.</div>
 <div class="lhb"><input type="search" placeholder="🔍 Rechercher une carte…" autocomplete="off"><select><option value="">Toutes raretés</option>${rs.map(r=>`<option>${r}</option>`).join("")}</select></div>
 <div class="lhp"><div class="grid"></div></div>
 <div class="lhf"><button class="lhauto">✨ Compléter</button><button class="swb">⇄ Échanger</button><button class="cl">Vider</button>${canCancel?`<button class="ca2">Annuler</button>`:""}<button class="go"></button></div>`;
 document.body.appendChild(o);
 const F=o.querySelector('[data-z="f"]'),Rr=o.querySelector('[data-z="r"]'),G=o.querySelector(".grid"),go=o.querySelector(".go"),swb=o.querySelector(".swb");
 const col=c=>{try{return R[c.r].c}catch(e){return"#ffffff66"}};
 const chip=i=>{const t=slots[i],cls=(i==act?" act":"")+(i==swap?" sw":"");
  if(!t)return `<button class="sl em0${cls}" data-i="${i}">＋</button>`;
  const c=POOL.find(x=>x.n==t.n),a=acl(c.n,t.sh);
  return `<button class="sl${cls}" data-i="${i}" style="--rc:${col(c)}">${a?`<i class="ca ${a}"></i>`:`<i class="em">${t.sh?(ALT[c.n]||c.s):c.e}</i>`}<b class="no">${i<NF?i+1:"R"+(i-NF+1)}</b><span class="nm">${c.n}</span></button>`};
 const n=()=>slots.filter(Boolean).length;
 function draw(){F.innerHTML=Array.from({length:NF},(_,i)=>chip(i)).join("");Rr.innerHTML=Array.from({length:NR},(_,i)=>chip(NF+i)).join("");
  o.querySelector(".cf").textContent=slots.slice(0,NF).filter(Boolean).length+"/"+NF;o.querySelector(".cr").textContent=slots.slice(NF).filter(Boolean).length+"/"+NR;
  go.textContent=`⚔️ Lancer le combat (${n()}/${need})`;go.disabled=n()<need;swb.classList.toggle("on",swap>=0);swb.textContent=swap>=0?"⇄ Touche l’autre emplacement…":"⇄ Échanger";mark()}
 function mark(){G.querySelectorAll(".lhc").forEach(e=>{const c=cur[e.dataset.k],i=slots.findIndex(x=>x&&x.n==c.n),on=i>=0&&!!slots[i].sh==!!c.sh;
  e.classList.toggle("on",on);e.classList.toggle("alt",i>=0&&!on);e.querySelector(".lhn").textContent=on?(i<NF?"T"+(i+1):"R"+(i-NF+1)):""})}
 function pool(){cur=all.filter(c=>(!rar||c.r==rar)&&(!qq||nrm(c.n).includes(qq)));
  G.innerHTML=cur.length?cur.map((c,k)=>`<div class="lhc" data-k="${k}">${kard(c,0,"")}<b class="lhn"></b></div>`).join(""):`<p class="hint">Aucune carte ne correspond.</p>`;mark()}
 const nextEmpty=from=>{for(let d=0;d<NT;d++){const j=(from+d)%NT;if(!slots[j])return j}return from};
 G.onclick=e=>{const el=e.target.closest(".lhc");if(!el)return;const c=cur[el.dataset.k];if(!c)return;sfx("click");
  const i=slots.findIndex(x=>x&&x.n==c.n);
  if(i>=0){if(!!slots[i].sh==!!c.sh){slots[i]=null;act=i}else slots[i]={n:c.n,sh:c.sh?1:0,it:itOf(c)}}   /* même carte : retirée ; autre version (shiny) : remplacée */
  else{const j=slots[act]?(slots.some(x=>!x)?nextEmpty(act):act):act;slots[j]={n:c.n,sh:c.sh?1:0,it:itOf(c)};act=slots.some(x=>!x)?nextEmpty(j):j}
  swap=-1;draw()};
 const tap=e=>{const el=e.target.closest(".sl");if(!el)return;const i=+el.dataset.i;sfx("click");
  if(swap>=0){if(swap!=i){const t=slots[swap];slots[swap]=slots[i];slots[i]=t}swap=-1;act=i}
  else if(i==act&&slots[i])slots[i]=null;
  else act=i;
  draw()};
 F.onclick=tap;Rr.onclick=tap;
 swb.onclick=()=>{sfx("click");swap=swap>=0?-1:(slots[act]?act:-1);draw()};
 o.querySelector("input").oninput=e=>{qq=nrm(e.target.value.trim());pool()};
 o.querySelector("select").onchange=e=>{rar=e.target.value;pool()};
 o.querySelector(".lhauto").onclick=()=>{sfx("click");for(const c of all){if(!slots.some(x=>!x))break;if(slots.every(x=>!x||x.n!=c.n)){slots[slots.findIndex(x=>!x)]={n:c.n,sh:c.sh?1:0,it:itOf(c)}}}swap=-1;act=nextEmpty(0);draw()};
 o.querySelector(".cl").onclick=()=>{sfx("click");slots.fill(null);act=0;swap=-1;draw()};
 const ca=o.querySelector(".ca2");if(ca)ca.onclick=()=>{o.remove();res(false)};
 go.onclick=()=>{if(n()<need)return;
  const sel=slots.filter(Boolean);                       /* les trous du terrain sont comblés par la réserve */
  b.P=sel.slice(0,NF).map(mkP);b.lhRes=sel.slice(NF).map(mkP);
  b.E=[mkBoss(b.P)];
  b.log.push(`👥 Équipe : ${b.P.length} sur le terrain, ${b.lhRes.length} en réserve`);
  o.remove();res(true)};
 pool();draw()})}

/* Réserve : dès qu'un allié tombe, le suivant de la réserve prend sa place (même emplacement, il agit dès le tour suivant) */
const _ko=ko;
ko=function(u){const r=_ko.apply(this,arguments);
 try{const b=B;
  if(b&&b.lh6&&u&&u.dead&&u.side=="p"&&u.lhT&&b.lhRes&&b.lhRes.length){   /* seulement les membres choisis : une invocation qui meurt ne fait pas entrer la réserve */
   const i=b.P.indexOf(u);
   if(i>=0){const n=b.lhRes.shift();
    if(has(n,"kzm")||has(n,"kzs"))kzInit({P:[n,...b.P.filter(z=>z!==u&&z.hp>0).map(z=>({n:z.n,ps:[]}))],E:[],log:b.log});
    n.o={atk:n.atk,spa:n.spa,def:n.def,sdf:n.sdf,spd:n.spd};
    b.P[i]=n;n.fx="🔄";
    b.log.push(`🔄 ${n.e} ${n.n} entre en jeu à la place de ${u.e} ${u.n} ! (réserve : ${b.lhRes.length})`)}}
 }catch(e){console.error("[lei heng] réserve",e)}
 return r};

/* ---------- Apparition dans le combat libre ---------- */
const _btStart=btStart;
const lhChance=()=>Math.min(CFG.max,CFG.chance+CFG.step*Math.max(0,(+S.fw||0)-CFG.streak));
btStart=function(){
 const test=FORCE;FORCE=0;
 const prev=B,run=btRun;
 /* le tirage du boss est fait AVANT la création du combat : LHPRE évite qu'une musique de combat au hasard démarre un instant (music.js) */
 const pre=!!test||((S.fpend?0:Math.max(0,+S.fw||0))>=CFG.streak&&Math.random()<lhChance());
 btRun=function(){return Promise.resolve()};
 window.LHPRE=pre;
 try{_btStart.apply(this,arguments)}finally{btRun=run;window.LHPRE=0}
 const b=B;if(!b||b===prev||b.tw)return;
 const f=b.frs;
 if(pre&&(test||f)){
  const u=mkBoss(b.P);b.E=[u];
  b.lh6=1;b.lhSel=1;b.lhRes=[];                    /* combat 6 contre 1 avec réserve ; lhSel : musique du menu pendant le choix */
  b.log=[`👑 BOSS : ${NAME} apparaît !`,"Le combat commence !"];
  if(test){delete b.frs;S.fpend=0;save()}          /* essai admin : la série n'est pas touchée */
  else{if(!f.boss)f.rw*=2;f.boss=true;f.n=1;b.log.push(`🔥 Série de ${f.s} victoires : 💎 ${f.rw} à gagner`)}
  render();
  overlay("[ ALERTE · BOSS ]","LEI HENG","The Thumb's Officer, Capo IIII",3000)
   .then(()=>{if(B===b)return pickTeam(b,!!test)})
   .then(ok=>{
    if(B!==b||ok===undefined)return;
    if(!ok){B=null;render();return}                 /* annulé (test admin) */
    b.lhSel=0;b.lhMusic=1;                          /* musique de combat : battle-leiheng.mp3 (voir music.js) */
    preloadVoices();render();turnVoice();           /* tour 1 : première réplique */
    return btRun()})
   .catch(e=>console.error(e));
  return}
 btRun().catch(e=>console.error(e));render()};
window.leiTest=function(){if(!ADM())return;FORCE=1;btStart()};
const _btHTML=btHTML;
btHTML=function(){
 let h=_btHTML.apply(this,arguments);
 if(!B&&BT=="free"&&ADM()&&typeof h=="string"&&h.indexOf('onclick="btStart()"')>=0)h+=`<div class="row1"><button onclick="leiTest()">🧪 Test boss Lei Heng (admin)</button></div>`;
 if(B&&B.lh6&&typeof h=="string"){
  const R=B.lhRes||[],strip=`<div class="lhres">🔄 Réserve (${R.length}) : ${R.map(x=>`<span title="${x.n}">${x.e}</span>`).join("")||"vide"}</div>`,
   m=h.search(/<div class="(actp|bres|binf)"/);
  h=m>=0?h.slice(0,m)+strip+h.slice(m):h+strip;
  h=`<div class="lh6">${h}</div>`}
 return h};

/* ---------- Animations ---------- */
const R_=(a,b)=>a+Math.random()*(b-a);
const fx=(x,y,w,h,st,kf,o)=>{const e=nEl("",x,y,w,h,"pointer-events:none;z-index:75;"+st);return nA(e,kf,o).then(()=>e.remove())};
const slash=(T,ang,len,th,col,ms)=>fx(T.x-len/2,T.y-th/2,len,th,
 `background:linear-gradient(90deg,transparent,${col} 25%,#ffb347 50%,${col} 75%,transparent);clip-path:polygon(0 55%,50% 0,100% 45%,50% 100%);filter:drop-shadow(0 0 10px ${col})`,
 [{transform:`rotate(${ang}deg) scaleX(0)`,opacity:1},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:1,offset:.45},{transform:`rotate(${ang}deg) scaleX(1.1) scaleY(.2)`,opacity:0}],{duration:ms||330,easing:"ease-out"});
const bits=(T,col,n,r,sz)=>{for(let i=0;i<n;i++){const a=R_(0,6.28),d=R_(.4,1)*r,s=R_(.5,1)*(sz||7);
 fx(T.x,T.y,s,s,`border-radius:50%;background:${col};box-shadow:0 0 ${s*1.5}px ${col}`,[{transform:"translate(0,0)",opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(.2)`,opacity:0}],{duration:R_(450,800),easing:"ease-out"})}};
const boom=(T,s)=>{fx(T.x-s/2,T.y-s/2,s,s,"border-radius:50%;background:radial-gradient(circle,#fff 0,#ffd34a 18%,#ff5a1a 40%,#9a0a10 62%,transparent 72%)",[{transform:"scale(.2)",opacity:1},{transform:"scale(1.3)",opacity:0}],{duration:600,easing:"ease-out"});bits(T,"#ff9a3c",12,s*.8);noise(0,.35,.28);tone(90,0,.35,"square",.12,35)};
const crack=(T,s)=>{for(let i=0;i<7;i++){const a=i*51+R_(-15,15);fx(T.x,T.y+14,s*R_(.5,1),3,"transform-origin:0 50%;background:linear-gradient(90deg,#fff,#ff6a1a,transparent);box-shadow:0 0 8px #ff3a1a",[{transform:`rotate(${a}deg) scaleX(0)`,opacity:1},{transform:`rotate(${a}deg) scaleX(1)`,opacity:1,offset:.3},{transform:`rotate(${a}deg) scaleX(1)`,opacity:0}],{duration:800})}};
const smoke=T=>{for(let i=0;i<7;i++){const s=R_(30,60);fx(T.x-s/2,T.y-s/2,s,s,"border-radius:50%;background:radial-gradient(circle,#150b0bdd,transparent 70%)",[{transform:"scale(.3)",opacity:.9},{transform:`translate(${R_(-60,60)}px,${R_(-80,0)}px) scale(1.5)`,opacity:0}],{duration:R_(700,1100)})}};
const blade=(T,s,ms)=>fx(T.x-s/2,T.y-s*.43,s,s*.87,`background:url("${ARM}") center/contain no-repeat;filter:drop-shadow(0 0 12px #ff3a1a) drop-shadow(0 0 24px #ffb347)`,
 [{transform:"rotate(-50deg) scale(.4)",opacity:0},{transform:"rotate(0deg) scale(1)",opacity:1,offset:.45},{transform:"rotate(0deg) scale(1.05)",opacity:1,offset:.75},{transform:"rotate(70deg) scale(1.2)",opacity:0}],{duration:ms,easing:"ease-in-out"});
const ctx=(u,v)=>{const{a,A:S0,ts}=nT(u,v);return a&&ts.length?{a,S:S0,ts,T:ts.map(ctr)}:null};
const dash=(a,S0,T,f,ms)=>a.animate([{transform:"none"},{transform:`translate(${(T.x-S0.x)*f}px,${(T.y-S0.y)*f}px) scale(1.1)`,offset:.35},{transform:`translate(${(T.x-S0.x)*f}px,${(T.y-S0.y)*f}px)`,offset:.75},{transform:"none"}],{duration:ms});
const slashAll=(c,ang,len,th,col)=>c.T.forEach((T,i)=>{slash(T,ang,len,th,col);nShake(c.ts[i]);bits(T,"#ffd34a",7,50)});
Object.assign(NV,{
 async lh_ds(u,v){const c=ctx(u,v);if(!c)return;sfxSwing();dash(c.a,c.S,c.T[0],.7,700);await sl(260);slashAll(c,-35,190,34,"#ff4a1a");sfxThwack();await sl(190);slashAll(c,35,190,34,"#ff4a1a");sfxThwack();await sl(350)},
 async lh_ts(u,v){const c=ctx(u,v);if(!c)return;sfxSwing();dash(c.a,c.S,c.T[0],.7,900);await sl(260);
  slashAll(c,-40,180,34,"#d8101c");sfxThwack();await sl(160);slashAll(c,40,180,34,"#d8101c");sfxThwack();await sl(160);slashAll(c,-8,300,60,"#d8101c");c.T.forEach(T=>bits(T,"#ffd34a",16,120));sfxThwack();await sl(420)},
 async lh_dsb(u,v){const c=ctx(u,v);if(!c)return;sfxSwing();dash(c.a,c.S,c.T[0],.55,1000);await sl(230);c.T.forEach(T=>{boom(T,150);crack(T,90)});await sl(300);slashAll(c,0,280,48,"#ff7a1a");c.T.forEach(T=>{smoke(T);bits(T,"#ffd34a",14,110)});await sl(480)},
 async lh_tsb(u,v){const c=ctx(u,v);if(!c)return;sfxSwing();dash(c.a,c.S,c.T[0],.78,1100);await sl(280);
  for(const g of[-45,45,0]){slashAll(c,g,250,52,"#e0101c");c.T.forEach(T=>bits(T,"#fff04a",8,80));sfxThwack();await sl(180)}
  c.T.forEach((T,i)=>{boom(T,210);c.ts[i].animate([{transform:"none"},{transform:"translateY(-30px) rotate(-8deg)"},{transform:"none"}],{duration:500})});await sl(500)},
 async lh_tc(u,v){const c=ctx(u,v);if(!c)return;tone(120,0,1.2,"sawtooth",.1,400);blade(c.S,230,950);nGlow(c.a,"#ff3a1a",950);for(let i=0;i<16;i++)bits(c.S,i%2?"#ffd34a":"#ff4a1a",1,90,9);await sl(800);
  dash(c.a,c.S,c.T[0],.8,800);await sl(260);nFlash("#ff5a1a",.5);c.T.forEach((T,i)=>{slash(T,80,320,60,"#ff3a1a");boom(T,260);crack(T,150);bits(T,"#ff7a1a",24,170,10);nShake(c.ts[i])});await sl(800)},
 async lh_st(u,v){const c=ctx(u,v);if(!c)return;dash(c.a,c.S,c.T[0],.4,3000);blade(c.S,200,800);nGlow(c.a,"#ffb347",2800);await sl(800);
  for(let i=0;i<18;i++){const j=i%c.T.length,T={x:c.T[j].x+R_(-30,30),y:c.T[j].y+R_(-30,30)};slash(T,R_(-80,80),R_(180,300),R_(24,46),i%2?"#d8101c":"#ff7a1a",280);bits(T,"#ffd34a",5,60);if(i%3==0){nShake(c.ts[j]);sfxThwack()}await sl(80)}
  await sl(250);const M={x:c.T.reduce((s,t)=>s+t.x,0)/c.T.length,y:c.T.reduce((s,t)=>s+t.y,0)/c.T.length};slash(M,-22,innerWidth*1.2,110,"#ff3a1a",600);await sl(240);nFlash("#ff5a1a",.7);boom(M,360);c.T.forEach((T,i)=>{boom(T,200);nShake(c.ts[i])});await sl(750)},
 async lh_bs(u,v){const c=ctx(u,v);if(!c)return;nGlow(c.a,"#ff5a1a",800);for(let i=0;i<3;i++){c.T.forEach((T,j)=>{const Q={x:T.x+R_(-26,26),y:T.y+R_(-20,20)};slash(Q,R_(-60,60),180,34,"#ff4a1a");boom(Q,110);crack(Q,80);nShake(c.ts[j])});await sl(210)}
  c.T.forEach(T=>{bits(T,"#ffe27a",22,140,10);smoke(T)});await sl(450)},
 async lh_rl(u,v){const c=ctx(u,v);if(!c)return;tone(500,0,.15,"square",.08,200);c.a.animate([{transform:"none"},{transform:"scale(.9) rotate(-8deg)",offset:.5},{transform:"none"}],{duration:500});blade(c.S,150,600);await sl(420);
  dash(c.a,c.S,c.T[0],.7,550);await sl(180);nFlash("#ff9a1a",.3);slashAll(c,-25,240,44,"#ff6a1a");c.T.forEach(T=>bits(T,"#e0101c",12,90));sfxThwack();await sl(420);for(let i=0;i<3;i++){tone(900+i*100,i*.08,.05,"square",.07,500)}await sl(200)}
});
window.LEITEST={mkBoss,CFG,A,pickTeam};
})();
