/* =====================================================================
   DOUBLE DONJON — mode roguelike « Solo Leveling » (chargé en dernier, voir accounts.js)
   Nouveau sous-onglet « 🌀 Donjon » dans Combat. 20 salles générées au hasard à chaque partie,
   équipe de 4 tirée de ta collection, bénédictions, objets, événements, marchand, boss.
   Le moteur de combat (game.js / frieren.js / solo.js) n'est PAS modifié : on le prolonge par des
   « enveloppes » (hit, ko, kzInit, kzTick, btHTML, btSub, render), exactement comme raid.js.
   Les données (boss, bénédictions, objets, réglages) sont dans dungeon-data.js ; le style dans dungeon.css.
   Sauvegarde : S.dj (dans la sauvegarde normale du compte) · partie en cours : S.dj.run
   ===================================================================== */
(function(){
"use strict";
const D=window.DJ;
try{
 if(!D||typeof S=="undefined"||typeof mkU!="function"||typeof scU!="function"||typeof hit!="function"||typeof ko!="function"||
  typeof kzInit!="function"||typeof kzTick!="function"||typeof btHTML!="function"||typeof btSub!="function"||typeof render!="function"){
  console.error("[donjon] moteur de combat introuvable : mode désactivé");return}
}catch(e){console.error("[donjon]",e);return}
const {CFG,BOSSES,BL,BW,RARN,ITM,UPG,SHOP,EXTRA,NOMOB}=D;
const RAR=["N","R","SR","SSR","UR","LR"];
const RT={combat:{n:"Combat",ic:"⚔️",c:"#4da3ff"},elite:{n:"Élite",ic:"💀",c:"#ff5ad1"},mini:{n:"Mini-boss",ic:"👹",c:"#ff9a3c"},
 treasure:{n:"Trésor",ic:"💰",c:"#ffcf4a"},event:{n:"Événement",ic:"❓",c:"#a06bff"},rest:{n:"Repos",ic:"🔥",c:"#4cd964"},
 shop:{n:"Marchand",ic:"🛒",c:"#2ff3e0"},boss:{n:"Boss",ic:"👑",c:"#ff3d6f"},special:{n:"Événement spécial",ic:"🌀",c:"#b05aff"}};
const FIGHT=new Set(["combat","elite","mini","boss"]);

/* ---------- Petits outils ---------- */
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mul32=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const pickOf=(a,rng)=>a[(rng||Math.random)()*a.length|0];
const wpick=(o,rng)=>{let s=0;for(const k in o)s+=o[k];let x=(rng||Math.random)()*s;for(const k in o){x-=o[k];if(x<0)return k}return Object.keys(o)[0]};
const shuf=(a,rng)=>a.map(x=>[(rng||Math.random)(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const cardOf=n=>POOL.find(c=>c.n==n)||EXTRA[n]||null;
const guard=(f,fb)=>{try{return f()}catch(e){console.error("[donjon]",e);return fb}};
const sv=()=>{try{save()}catch(e){}};
const rr=()=>{try{rb()}catch(e){try{render()}catch(x){}}};
const say=t=>{V.msg=t};

/* ---------- Sauvegarde ---------- */
const V={tab:"hub",slot:null,q:"",rf:"all",msg:"",tp:null,rules:0};
function dS(){
 const d=S.dj=(S.dj&&typeof S.dj=="object")?S.dj:{};
 if(!Array.isArray(d.team))d.team=[];
 d.team=[0,1,2,3].map(i=>d.team[i]||null);
 d.best=+d.best||0;d.wins=+d.wins||0;d.runs=+d.runs||0;d.med=+d.med||0;
 if(!d.fc||typeof d.fc!="object")d.fc={};if(!d.bk||typeof d.bk!="object")d.bk={};
 if(d.run===undefined)d.run=null;
 return d}
const run=()=>dS().run;

/* =====================================================================
   BÉNÉDICTIONS : cumul des effets, tirage des propositions
   ===================================================================== */
function bfOf(r){
 const f={dmg:0,red:0,regen:0,hpp:0,spd:0,ultc:0,crit:0,critd:0,lr:0,vamp:0,pen:0,boss:0,thorn:0,bloodl:0,sh0:0,ult:0,start:0,rev:0,loot:0};
 for(const id in r.bl){const b=BL[id];if(b)b.fx(f,r.bl[id])}
 f.dmg+=(r.xtra&&r.xtra.dmg)||0;
 f.red=clamp(f.red,-.5,.65);f.ultc=clamp(f.ultc,0,.6);f.pen=clamp(f.pen,0,.6);f.vamp=clamp(f.vamp,0,.5);f.crit=clamp(f.crit,0,.6);
 return f}
function rollBless(r,src,n,rng){
 const w=BW[src]||BW.norm,out=[],have=r.bl||{};
 const avail=Object.keys(BL).filter(id=>(have[id]||0)<BL[id].mx);
 for(let i=0;i<(n||3);i++){
  const pool=avail.filter(id=>!out.includes(id));if(!pool.length)break;
  let rar=wpick(w,rng),cand=pool.filter(id=>BL[id].r==rar);
  if(!cand.length)cand=pool.filter(id=>w[BL[id].r]>0);
  if(!cand.length)cand=pool;
  out.push(pickOf(cand,rng))}
 return out}
const giveBless=(r,id)=>{r.bl[id]=(r.bl[id]||0)+1};
const blTxt=(id,s)=>BL[id].d(s);

/* =====================================================================
   OBJETS
   ===================================================================== */
const invN=r=>Object.values(r.inv).reduce((a,b)=>a+b,0);
function addItem(r,id){
 const it=ITM[id];if(!it)return"";
 if((r.inv[id]||0)>=CFG.invCap||invN(r)>=CFG.invTotal){const g=Math.round(it.cost/2);r.coins+=g;return`Inventaire plein : ${it.ic} ${it.n} converti en +${g} 🪙`}
 r.inv[id]=(r.inv[id]||0)+1;return`+1 ${it.ic} ${it.n}`}
const rollItem=(rng,min)=>{const o={};for(const k in ITM)if(!min||ITM[k].w<=min)o[k]=ITM[k].w;return wpick(o,rng)};
const alive=r=>r.team.map((m,i)=>m.dead?-1:i).filter(i=>i>=0);
const dead=r=>r.team.map((m,i)=>m.dead?i:-1).filter(i=>i>=0);
function healT(r,pc){alive(r).forEach(i=>{r.team[i].hp=Math.min(1,r.team[i].hp+pc)})}
function hurtT(r,pc){alive(r).forEach(i=>{r.team[i].hp=Math.max(.02,r.team[i].hp-pc)})}
function revive(r,i,pc){const m=r.team[i];if(!m)return;m.dead=0;m.hp=Math.max(m.hp,pc)}
/* retourne { ok, msg } */
function useItem(r,id,i){
 const it=ITM[id];if(!it||!(r.inv[id]>0))return{ok:0,msg:"Objet indisponible."};
 const m=r.team[i];let msg="";
 if(id=="potion"){if(!m||m.dead||m.hp>=1)return{ok:0,msg:"Inutile sur ce personnage."};m.hp=Math.min(1,m.hp+.3);msg=`${esc(m.n)} récupère 30 % de ses PV.`}
 else if(id=="potion_g"){if(!alive(r).some(k=>r.team[k].hp<1))return{ok:0,msg:"Toute l’équipe est en pleine forme."};healT(r,.15);msg="L’équipe récupère 15 % de ses PV."}
 else if(id=="pierre"){if(!m||!m.dead)return{ok:0,msg:"Il faut un personnage K.O."};revive(r,i,.3);msg=`${esc(m.n)} revient à la vie (30 % des PV).`}
 else if(id=="cristal"){if(!m||m.dead)return{ok:0,msg:"Choisis un personnage en vie."};m.cr=3;msg=`${esc(m.n)} : +30 % de dégâts pendant 3 combats.`}
 else if(id=="relique"){const l=rollBless(r,"norm",1);if(!l.length)return{ok:0,msg:"Toutes tes bénédictions sont au maximum."};giveBless(r,l[0]);msg=`Bénédiction obtenue : ${BL[l[0]].ic} ${BL[l[0]].n} (niv. ${r.bl[l[0]]}).`}
 r.inv[id]--;if(r.inv[id]<=0)delete r.inv[id];
 return{ok:1,msg}}

/* =====================================================================
   GÉNÉRATION DES SALLES ET DES COMBATS
   ===================================================================== */
const rngFor=(r,room,salt)=>mul32((r.seed|0)+room*977+(salt||0)*131);
function genRooms(rng){
 const N=CFG.rooms,T=Array(N+1).fill(null),W=o=>wpick(o,rng),cnt=(a,b,t)=>{let n=0;for(let i=a;i<=b;i++)if(T[i]==t)n++;return n};
 T[1]="combat";for(let i=2;i<=4;i++)T[i]=W({combat:55,event:45});
 T[5]="mini";
 for(let i=6;i<=9;i++)T[i]=W({combat:42,elite:26,treasure:22,event:10});
 let s=shuf([6,7,8,9],rng);T[s[0]]="rest";T[s[1]]="shop";if(!cnt(6,9,"elite"))T[s[2]]="elite";
 T[10]="boss";
 for(let i=11;i<=14;i++)T[i]=W({combat:36,elite:32,event:16,treasure:10,rest:3,shop:3});
 s=shuf([11,12,13,14],rng);T[s[0]]="elite";if(cnt(11,14,"elite")<2)T[s[1]]="elite";if(rng()<.5)T[s[2]]="rest";
 T[15]=rng()<.65?"mini":"special";
 for(let i=16;i<=18;i++)T[i]=W({combat:46,elite:36,event:8,treasure:6,rest:4});
 T[pickOf([16,17,18],rng)]="shop";
 T[19]="rest";T[20]="boss";
 return T}
function pickBosses(rng){
 const o={};for(const room of CFG.miles){const l=BOSSES.filter(b=>b.room==room);if(l.length)o[room]=pickOf(l,rng).id}
 return o}
const roomPow=room=>CFG.base+CFG.step*(room-1);
const RANK=room=>CFG.rank[room-1]||"S";
function compFor(r,room,type,rng){
 const base=CFG.rar[Math.min(room,CFG.rooms)-1]||0;
 let n=room<=2?1+(rng()<.5?1:0):room<=6?2+(rng()<.4?1:0):room<=11?3:3+(rng()<.5?1:0),vn="patrouille",k=1;
 if(type=="combat"){const v=rng();if(v<.2&&room>=3){vn="horde";n=Math.min(4,n+1);k=.85}else if(v<.34){vn="duel";n=Math.max(1,Math.min(2,n-1));k=1.35}}
 if(type=="elite"){n=clamp(n,2,4);vn="élite"}
 const list=[];
 for(let i=0;i<n;i++){
  const lead=type=="elite"&&i==0,x=rng();let ri=x<.6?base:x<.85?base-1:base+1;if(lead)ri=base+1;ri=clamp(ri,0,5);
  let pool=POOL.filter(c=>c.r==RAR[ri]&&!NOMOB.has(c.n));
  if(!pool.length)pool=POOL.filter(c=>!NOMOB.has(c.n)&&["N","R","SR","SSR","UR"].includes(c.r));
  list.push({c:pickOf(pool,rng).n,k:lead?CFG.eliteK:k,el:lead?1:0})}
 return{vn,list}}
function mkBossUnit(spec,m,leader){
 const card=cardOf(spec.c);if(!card)return null;
 const u=scU(mkU(card,"e",0),m*(spec.k||1));
 if(leader)u.boss=1;
 if(spec.mv)for(const k in spec.mv)if(u.mv[k])Object.assign(u.mv[k],spec.mv[k]);
 u.dm=(spec.mech||[]).map(x=>({...x,n:0}));
 u.dm.forEach(x=>{const p="dj"+x.t;if(PS[p]&&!u.ps.includes(p))u.ps.push(p)});
 return u}
function buildEnemies(r,c){
 const room=r.room,m0=roomPow(room),E=[];
 if(c.bossId){
  const bs=BOSSES.find(x=>x.id==c.bossId);if(!bs)return null;
  const m=m0*(bs.pm||1);
  bs.team.forEach((sp,i)=>{const u=mkBossUnit(sp,m,i==0);if(u)E.push(u)});
  return{E,m,bs}}
 c.comp.list.forEach(sp=>{const card=cardOf(sp.c);if(!card)return;const u=scU(mkU(card,"e",0),m0*sp.k);if(sp.el){u.elite=1;u.boss=0}E.push(u)});
 return{E,m:m0,bs:null}}
function mkPlayers(r,bf){
 const P=[];
 r.team.forEach((m,i)=>{
  if(m.dead)return;const c=POOL.find(x=>x.n==m.n);if(!c)return;
  const tm=S.team.find(t=>t&&t.n==m.n&&!!t.sh==!!m.sh);
  const u=applyIt(mkU(c,"p",m.sh?1:0),ciOf(m.n)),md=m.mods||{};
  if(md.hp||bf.hpp)u.mh=Math.max(1,Math.round(u.mh*(1+(md.hp||0)+bf.hpp)));
  if(md.atk){u.atk=Math.round(u.atk*(1+md.atk));u.spa=Math.round(u.spa*(1+md.atk))}
  if(md.spd||bf.spd)u.spd=Math.round(u.spd*(1+(md.spd||0)+bf.spd));
  if(bf.ultc)u.need=Math.max(10,Math.round(u.need*(1-bf.ultc)));
  u.hp=Math.max(1,Math.round(u.mh*clamp(m.hp,.01,1)));
  u.dji=i;u.djC=(m.cr>0?.3:0)+(md.dmg||0);
  P.push(u)});
 return P}

/* =====================================================================
   ENVELOPPES DU MOTEUR DE COMBAT (actives seulement dans un combat du donjon : B.dj)
   ===================================================================== */
const inDj=()=>!!(B&&B.dj&&B.djf);
PS.djenr=["Fureur du donjon","Sous la moitié de ses PV, ses statistiques augmentent fortement"];
PS.djpul=["Onde du donjon","À intervalle régulier, inflige des dégâts à toute l’équipe adverse"];
PS.djshd=["Carapace dimensionnelle","Gagne régulièrement un bouclier"];
PS.djsum=["Appel de l’essaim","Invoque régulièrement des sbires"];
PS.djph2=["Éveil","Sous la moitié de ses PV : se soigne, gagne un bouclier et de l’attaque (une fois)"];
PS.djreg=["Régénération du donjon","Récupère des PV à chaque tour"];
PS.djslow=["Gravité","Ralentit régulièrement toute l’équipe adverse"];
const _hit=hit;
hit=function(a,d,mv){
 if(!inDj()||!a||!d||!mv||typeof mv.pw!="number")return _hit.apply(this,arguments);
 let n,cr,dg,ab;
 try{
  const bf=B.djf;let pw=mv.pw,crit=mv.crit||0,pen=mv.pen||0;
  if(a.side=="p"){
   let m=1+bf.dmg+(B.djK||0)+(a.djC||0);
   if(mv.k==2)m+=bf.ult;
   if((d.boss||d.elite)&&bf.boss)m+=bf.boss;
   pw*=Math.max(.2,m);crit+=bf.crit;pen+=bf.pen}
  if(d.side=="p")pw*=1-bf.red;
  n=_hit.call(this,a,d,{...mv,pw,crit:Math.min(1,crit),pen:Math.min(.7,pen)});
  cr=hit.crit;dg=hit.dg;ab=hit.ab;
  if(!dg&&n>0){
   if(a.side=="p"){
    if(cr&&bf.critd&&d.hp>0){const ex=Math.round(n*bf.critd);if(ex>0){d.hp-=ex;n+=ex;dfx(d,ex,0,0);ko(d)}}
    if(bf.vamp&&a.hp>0)a.hp=Math.min(a.mh,a.hp+Math.round(n*bf.vamp))}
   if(d.side=="p"){
    if(bf.thorn&&a.side=="e"&&a.hp>0){const t=Math.round(n*bf.thorn);if(t>0){a.hp-=t;a.fx="🌵−"+t;ko(a)}}
    if(bf.lr&&d.hp>0&&d.hp<d.mh*.2&&!d.djLr){d.djLr=1;const g=Math.round(d.mh*bf.lr);d.shd=Math.min(d.mh,Math.round((d.shd||0)+g));d.fx="🧱 "+g;B.log.push(`🧱 ${d.e} ${d.n} : Dernier rempart, bouclier de ${g} PV !`)}}}
  hit.crit=cr;hit.dg=dg;hit.ab=ab;
  if(d.dm)bossCheck(d);
  return n
 }catch(e){console.error("[donjon] hit",e);return n!=null?n:_hit.apply(this,arguments)}};
const _ko=ko;
ko=function(u){
 const b=B;
 try{
  if(inDj()&&u&&u.side=="p"&&u.hp<=0&&!u.dead&&b.djf.rev>0&&!u.djRv){
   u.djRv=1;u.hp=Math.max(1,Math.round(u.mh*b.djf.rev));u.fx="✨ "+u.hp;b.log.push(`🌑 ${u.e} ${u.n} est ranimé par le souffle de l’ombre (${u.hp} PV) !`);return}
 }catch(e){console.error("[donjon] ko",e)}
 const was=u&&u.dead,r=_ko.apply(this,arguments);
 try{if(inDj()&&u&&!was&&u.dead&&u.side=="e"){b.djKills=(b.djKills||0)+1;if(b.djf.bloodl)b.djK=(b.djK||0)+b.djf.bloodl}}catch(e){}
 return r};
const _kzInit=kzInit;
kzInit=function(b){
 _kzInit.apply(this,arguments);
 try{if(b&&b.dj&&b.djf){
  const f=b.djf;
  b.P.forEach(u=>{if(f.start)u.ch=Math.min(u.need,u.ch+Math.round(u.need*f.start));if(f.sh0)u.shd=Math.round((u.shd||0)+u.mh*f.sh0)});
  const ids=Object.keys(B.djr?B.djr.bl:{});
  b.E.forEach(u=>{if(u.dm&&u.dm.length)b.log.push(`${u.e} ${u.n} : ${u.dm.map(mechName).join(" · ")}`)})
 }}catch(e){console.error("[donjon] init",e)}};
const mechName=m=>({enr:"fureur à 50 % de PV",pulse:m.nm||"onde dévastatrice",shd:"carapace",sum:"invocation de sbires",ph2:m.nm||"deuxième phase",reg:"régénération",slow:m.nm||"gravité"}[m.t]||m.t);
const _kzTick=kzTick;
kzTick=function(){
 _kzTick.apply(this,arguments);
 try{if(inDj())mechTick(B)}catch(e){console.error("[donjon] tick",e)}};

/* ---------- Mécaniques des boss ---------- */
function fxFlash(col){try{if(typeof nFlash=="function")nFlash(col||"#8a2bff",1)}catch(e){}}
function fxShake(){try{const w=document.getElementById("w");if(w){w.classList.remove("dshake");void w.offsetWidth;w.classList.add("dshake");setTimeout(()=>w.classList.remove("dshake"),1500)}}catch(e){}}
function bossCheck(u){
 if(!u||!u.dm||u.hp<=0||!B)return;
 for(const m of u.dm){
  if(m.n||(m.t!="enr"&&m.t!="ph2")||u.hp>u.mh*(m.at||.5))continue;
  m.n=1;
  if(m.t=="enr"){u.atk=Math.round(u.atk*(1+(m.atk||.3)));u.spa=Math.round(u.spa*(1+(m.atk||.3)));u.spd=Math.round(u.spd*(1+(m.spd||0)));u.fx="🔥 Fureur";
   B.log.push(`🔥 ${u.e} ${u.n} entre en fureur ! (attaque +${Math.round((m.atk||.3)*100)} %)`);fxFlash("#ff3d3d");fxShake()}
  else{const h=Math.round(u.mh*(m.heal||0));u.hp=Math.min(u.mh,u.hp+h);u.shd=Math.min(u.mh,Math.round((u.shd||0)+u.mh*(m.shd||0)));
   u.atk=Math.round(u.atk*(1+(m.atk||0)));u.spa=Math.round(u.spa*(1+(m.atk||0)));u.fx="✨ "+(m.nm||"Phase 2");
   B.log.push(`🌑 ${u.e} ${u.n} : ${m.nm||"seconde phase"} ! Il se soigne (+${h}), gagne un bouclier et +${Math.round((m.atk||0)*100)} % d’attaque`);fxFlash("#8a2bff");fxShake()}}}
function mechTick(b){
 const bf=b.djf;
 for(const u of b.E.slice()){
  if(u.hp<=0||!u.dm)continue;
  for(const m of u.dm){
   if(u.hp<=0)break;
   const st=m.start||1,due=m.every&&b.round>=st&&(b.round-st)%m.every==0;
   if(m.t=="reg"){const h=Math.min(u.mh-u.hp,Math.round(u.mh*(m.pct||.03)));if(h>0){u.hp+=h;u.fx="💚+"+h}}
   else if(m.t=="shd"&&due){const g=Math.round(u.mh*(m.pct||.05));u.shd=Math.min(u.mh,Math.round((u.shd||0)+g));u.fx="🛡️+"+g;b.log.push(`🛡️ ${u.e} ${u.n} se couvre d’une carapace (+${g})`)}
   else if(m.t=="slow"&&due){b.P.forEach(x=>{if(x.hp>0){x.slw=Math.max(x.slt>0?x.slw||0:0,m.v||25);x.slt=2;x.fx="🐌"}});b.log.push(`❄️ ${u.e} ${u.n} → ${m.nm||"Gravité"} : toute l’équipe est ralentie de ${m.v||25} %`);fxFlash("#6fd3ff")}
   else if(m.t=="sum"&&due){
    const al=b.E.filter(x=>x.hp>0&&x.djSum&&x.n==m.card).length;
    const card=cardOf(m.card);
    if(card&&al<(m.max||2)){
     const x=scU(mkU(card,"e",0),b.dj.m*(m.k||1));x.djSum=1;x.fbf=x.fbf||[];x.o={atk:x.atk,spa:x.spa,def:x.def,sdf:x.sdf,spd:x.spd};
     b.E.push(x);if(b.order)b.order.push(x);b.log.push(`🐜 ${u.e} ${u.n} appelle un renfort : ${x.e||""} ${x.n} !`)}}
   else if(m.t=="pulse"&&due){
    const T=b.P.filter(x=>x.hp>0);
    if(T.length){
     b.log.push(`🌑 ${u.e} ${u.n} → ${m.nm||"Onde"} : ${Math.round((m.pct||.1)*100)} % des PV max de toute l’équipe !`);
     T.forEach(x=>{let d=Math.max(1,Math.round(x.mh*(m.pct||.1)*(1-bf.red)));const ab=Math.min(Math.round(x.shd||0),d);if(ab){x.shd-=ab;d-=ab}
      x.hp-=d;x.fx="🌑−"+(d+ab);ko(x)});
     fxFlash(m.col||"#8a2bff");fxShake()}}
  }
  bossCheck(u)}}

/* =====================================================================
   RÉSOLUTION D'UN COMBAT
   ===================================================================== */
function fightStart(){
 const r=run();if(!r||(r.ph!="room"&&r.ph!="event"))return;
 const room=r.room,c=r.cur=r.cur||{},type=c.forced?"mini":r.rooms[room];
 c.type=type;
 if(!c.bossId&&!c.comp){
  if(type=="mini"||type=="boss"){
   const id=c.forced||(r.boss&&r.boss[room]);c.bossId=id||(BOSSES.find(b=>b.room==room)||{}).id}
  else c.comp=compFor(r,room,type,rngFor(r,room,type=="elite"?5:1))}
 const bf=bfOf(r),en=buildEnemies(r,c);
 if(!en||!en.E.length){console.error("[donjon] composition introuvable");say("Erreur de génération : salle ignorée.");r.ph="done";c.res={msg:"Le portail se referme…"};sv();rr();return}
 const P=mkPlayers(r,bf);
 if(!P.length){lose(r,null);rr();return}
 sfx("click");
 const bs=en.bs,boss=bs||null;
 const meta={room,type,m:en.m,bossId:c.bossId||null,bonus:c.bonus?1:0,final:!!(bs&&bs.final),bossNm:bs?bs.nm:"",sub:bs?bs.sub:"",col:bs?bs.col:"",ic:bs?bs.ic:""};
 r.ph="battle";c.resolved=0;sv();
 const lines=[`🌀 Double Donjon — salle ${room}/${CFG.rooms} · ${RT[type].n} · rang ${RANK(room)}`];
 if(bs)lines.push(`${bs.ic} ${bs.nm}`);else lines.push(`Adversaires : ${en.E.map(u=>u.n).join(", ")}`);
 const b=B={P,E:en.E,round:1,order:[],cur:null,mv:null,info:null,over:null,res:null,paid:1,log:lines,dj:meta,djf:bf};
 render();
 djGo(b).catch(e=>{console.error("[donjon]",e);if(B===b&&!b.rvd)btRun().catch(x=>console.error(x))})}
async function djGo(b){
 if(b.dj.bossId)await bossIntro(b.dj);
 if(B!==b||b.over)return;
 b.log.push("Le combat commence !");rr();
 await btRun()}

function bankAdd(r,d,em,med){S.d=(+S.d||0)+d;S.em=(+S.em||0)+em;dS().med+=med;r.bank.d+=d;r.bank.em+=em;r.bank.med+=med}
function resolve(b){
 if(b.djDone)return;b.djDone=1;
 const r=run();if(!r||r.ph!="battle")return;
 b.P.forEach(u=>{if(u.dji==null)return;const m=r.team[u.dji];if(!m)return;
  if(u.hp<=0){m.dead=1;m.hp=0}else{m.dead=0;m.hp=clamp(u.hp/u.mh,.01,1)}});
 if(b.over=="p"&&r.team.some(m=>!m.dead))win(r,b);else lose(r,b);
 sv()}
function win(r,b){
 const c=r.cur,room=r.room,type=c.type,f=b.djf,lm=1+f.loot,bn=c.bonus?2:1,res=c.res={};
 r.st.kills+=b.djKills||0;r.st.fights++;
 res.coin=Math.round((CFG.coins[type]||CFG.coins.combat)(room)*bn*lm);r.coins+=res.coin;
 res.pd=Math.round((CFG.pend[type]||CFG.pend.combat)(room)*bn*lm);
 res.pe=Math.round((CFG.pendEm[type]||0)*bn*lm);res.pm=Math.round((CFG.pendMed[type]||0)*lm);
 const bs=c.bossId&&BOSSES.find(x=>x.id==c.bossId);
 if(bs&&bs.rw){res.pd+=Math.round((bs.rw.d||0)*lm);res.pe+=Math.round((bs.rw.em||0)*lm);res.pm+=Math.round((bs.rw.med||0)*lm)}
 r.pend.d+=res.pd;r.pend.em+=res.pe;r.pend.med+=res.pm;
 if(f.regen){healT(r,f.regen);res.regen=Math.round(f.regen*100)}
 r.team.forEach(m=>{if(!m.dead&&m.cr>0)m.cr--});
 if(type!="combat"||Math.random()<.3){const id=rollItem(null);res.item=addItem(r,id)}
 const d=dS();
 if(bs){const first=!d.bk[bs.id];d.bk[bs.id]=(d.bk[bs.id]||0)+1;if(first){res.bm=bs.final?15:bs.t=="boss"?5:2;bankAdd(r,0,0,res.bm);res.bk=bs.nm}}
 let offer=null;
 if(room<CFG.rooms){
  if(type=="boss")offer="boss";else if(type=="mini")offer="rare";else if(type=="elite")offer="elite";
  else{r.nb=(r.nb||0)+1;if(r.nb>=3||Math.random()<.38)offer="norm"}
  if(c.bonus)offer="epic";
  if(offer)r.nb=0}
 c.offer=offer;
 if(CFG.miles.includes(room))milestone(r,room,res);
 r.ph="done"}
function milestone(r,room,res){
 const d=dS();
 bankAdd(r,r.pend.d,r.pend.em,r.pend.med);res.bank={d:r.pend.d,em:r.pend.em,med:r.pend.med};r.pend={d:0,em:0,med:0};
 const fr=CFG.first[room];
 if(fr&&!d.fc[room]){d.fc[room]=1;bankAdd(r,fr[0],fr[1],fr[2]);res.first={d:fr[0],em:fr[1],med:fr[2]}}
 d.best=Math.max(d.best,room);
 if(room>=CFG.rooms){d.wins++;r.won=1}}
function lose(r,b){
 const d=dS();
 r.lost={...r.pend};r.pend={d:0,em:0,med:0};r.ph="end";r.out="lose";
 if(r.room>1)d.best=Math.max(d.best,r.room-1);
 if(b&&r.cur)r.cur.type=r.cur.type||"combat"}
function nextRoom(r){
 r.room++;r.cur=null;
 if(r.room>CFG.rooms){r.ph="end";r.out="win";sv();return}
 r.ph="room";sv()}
function advance(){
 const r=run();if(!r)return;
 const c=r.cur||{};
 if(c.offer){const src=c.offer;r.cur={...c,offer:null,bl:rollBless(r,src,3),bsrc:src};r.ph="bless";sv();return}
 if(r.room>=CFG.rooms&&r.won){r.ph="end";r.out="win";sv();return}
 nextRoom(r)}

/* ---------- Événements ---------- */
const ok1=r=>true;
const gold=(r,a,b)=>{const g=Math.round((a+Math.random()*(b-a))*(1+bfOf(r).loot));r.coins+=g;return g};
const EV={
 autel:{ic:"🩸",n:"Autel maudit",d:"Un autel noir, gravé de runes qui pulsent comme un cœur, réclame un tribut de sang.",o:[
  {t:"Sacrifier 20 % des PV max de toute l’équipe",s:"Bénédiction rare (ou mieux) · ne peut pas tuer",f:r=>{hurtT(r,.2);return{msg:"L’autel boit votre sang… puis vous accorde sa puissance.",offer:"rare"}}},
  {t:"Refuser",s:"Continuer sans récompense",f:r=>({msg:"Vous tournez le dos à l’autel."})}]},
 tresor:{ic:"🏺",n:"Trésor ancien",d:"Un coffre antique entouré d’ossements luit faiblement dans la pénombre.",o:[
  {t:"Prendre les pièces",s:"Une bourse bien remplie",f:r=>({msg:`+${gold(r,50,90)+r.room*3} 🪙`})},
  {t:"Prendre l’objet de soin",s:"Potion de soin",f:r=>({msg:addItem(r,"potion")})},
  {t:"Tenter sa chance",s:"50 % bénédiction aléatoire · 30 % rien · 20 % piège (−10 % PV)",f:r=>{const x=Math.random();
   if(x<.5)return{msg:"Le coffre libère une énergie étrange…",offer:"norm"};if(x<.8)return{msg:"Le coffre est vide."};hurtT(r,.1);return{msg:"Piège ! L’équipe perd 10 % de ses PV max."}}}]},
 statue:{ic:"🗿",n:"Statue du Monarque",d:"Une statue colossale vous toise. Ses yeux s’illuminent d’un éclat violet.",o:[
  {t:"Ressusciter un personnage K.O.",s:"Revient avec 30 % de ses PV",tg:"dead",ok:r=>dead(r).length>0,f:(r,i)=>{revive(r,i,.3);return{msg:`${esc(r.team[i].n)} se relève, ranimé par la statue.`}}},
  {t:"Soigner toute l’équipe de 30 %",s:"Les PV de tous les personnages en vie",ok:r=>alive(r).some(i=>r.team[i].hp<1),f:r=>{healT(r,.3);return{msg:"Une lumière violette referme les blessures de l’équipe (+30 %)."}}},
  {t:"Bonus de dégâts permanent",s:"+10 % de dégâts jusqu’à la fin de la partie",f:r=>{r.xtra.dmg+=.1;return{msg:"La puissance de la statue vous envahit : +10 % de dégâts pour toute la partie."}}}]},
 fontaine:{ic:"⛲",n:"Fontaine miroitante",d:"Une eau cristalline coule d’une fontaine sans source. Elle semble vous appeler.",o:[
  {t:"Boire",s:"60 % soin de 35 % · 25 % rien · 15 % eau empoisonnée (−10 %)",f:r=>{const x=Math.random();if(x<.6){healT(r,.35);return{msg:"L’eau est pure : l’équipe récupère 35 % de ses PV."}}if(x<.85)return{msg:"L’eau n’a aucun effet."};hurtT(r,.1);return{msg:"L’eau est empoisonnée ! −10 % de PV pour l’équipe."}}},
  {t:"Remplir une fiole",s:"Potion de soin",f:r=>({msg:addItem(r,"potion")})},
  {t:"Passer son chemin",s:"Rien",f:r=>({msg:"Vous ignorez la fontaine."})}]},
 blesse:{ic:"🩹",n:"Chasseur blessé",d:"Un chasseur gît contre le mur, son équipement en lambeaux. Il vous supplie du regard.",o:[
  {t:"Lui donner une potion de soin",s:"Coûte 1 potion · bénédiction + pièces",ok:r=>(r.inv.potion||0)>0,f:r=>{r.inv.potion--;if(!r.inv.potion)delete r.inv.potion;const g=gold(r,30,50);return{msg:`Il vous remercie et vous confie ${g} 🪙 et un secret du donjon.`,offer:"norm"}}},
  {t:"Le dépouiller",s:"+80 pièces mais l’équipe perd 8 % de PV (il se débat)",f:r=>{const g=gold(r,70,100);hurtT(r,.08);return{msg:`Il se débat… vous repartez avec ${g} 🪙 et quelques blessures.`}}},
  {t:"Passer son chemin",s:"Rien",f:r=>({msg:"Vous détournez le regard."})}]},
 coffre:{ic:"📦",n:"Coffre piégé",d:"Un coffre en fer, couvert de glyphes d’alarme. Une aiguille dépasse de la serrure.",o:[
  {t:"Forcer la serrure",s:"55 % un objet rare · 45 % piège (−15 % PV)",f:r=>{if(Math.random()<.55){const id=pickOf(["pierre","cristal","relique"]);return{msg:addItem(r,id)}}hurtT(r,.15);return{msg:"Le piège se déclenche ! −15 % de PV pour l’équipe."}}},
  {t:"Désamorcer (50 pièces)",s:"Objet rare garanti",ok:r=>r.coins>=50,f:r=>{r.coins-=50;return{msg:addItem(r,pickOf(["pierre","cristal","relique"]))}}},
  {t:"Ignorer",s:"Rien",f:r=>({msg:"Vous laissez le coffre."})}]},
 forge:{ic:"⚒️",n:"Forge oubliée",d:"Une forge abandonnée, encore tiède. Des armes et armures inachevées jonchent le sol.",o:[
  {t:"Aiguiser une arme",s:"+15 % de dégâts pour un personnage (partie)",tg:"alive",f:(r,i)=>{const m=r.team[i];m.mods=m.mods||{};m.mods.dmg=(m.mods.dmg||0)+.15;return{msg:`${esc(m.n)} : +15 % de dégâts pour toute la partie.`}}},
  {t:"Renforcer une armure",s:"+12 % de PV max pour un personnage (partie)",tg:"alive",f:(r,i)=>{const m=r.team[i];m.mods=m.mods||{};m.mods.hp=(m.mods.hp||0)+.12;return{msg:`${esc(m.n)} : +12 % de PV max pour toute la partie.`}}},
  {t:"Fondre le métal",s:"+60 pièces",f:r=>({msg:`+${gold(r,55,70)} 🪙`})}]},
 pierre:{ic:"💎",n:"Pierre d’ombre",d:"Un éclat de pierre noire flotte au-dessus d’un piédestal. L’énergie qui s’en dégage vous donne le vertige.",o:[
  {t:"Absorber l’énergie",s:"+20 % d’attaque (et att. spé) pour un personnage, −15 % de PV max",tg:"alive",f:(r,i)=>{const m=r.team[i];m.mods=m.mods||{};m.mods.atk=(m.mods.atk||0)+.2;m.mods.hp=(m.mods.hp||0)-.15;return{msg:`${esc(m.n)} absorbe la pierre : +20 % d’attaque, −15 % de PV max.`}}},
  {t:"Briser la pierre",s:"+80 pièces",f:r=>({msg:`+${gold(r,70,90)} 🪙`})}]},
 rouge:{sp:1,ic:"🔴",n:"Portail rouge",d:"Un portail rouge sang s’ouvre devant vous. Des hurlements en sortent. Récompenses doublées… si vous survivez.",o:[
  {t:"Entrer dans le portail rouge",s:"Combat contre un mini-boss · récompenses ×2 · bénédiction épique garantie",f:r=>({fight:1})},
  {t:"Ignorer le portail",s:"Une potion de groupe",f:r=>({msg:addItem(r,"potion_g")})}]},
 sanct:{sp:1,ic:"⛩️",n:"Sanctuaire des ombres",d:"Un sanctuaire silencieux, éclairé d’une lueur bleue. Les ombres des chasseurs tombés y reposent.",o:[
  {t:"Se purifier",s:"Ressuscite les K.O. (40 %) et soigne l’équipe de 40 %",f:r=>{dead(r).forEach(i=>revive(r,i,.4));healT(r,.4);return{msg:"Les ombres vous bénissent : l’équipe est ranimée et soignée."}}},
  {t:"Méditer",s:"Choisir une bénédiction épique (ou mieux)",f:r=>({msg:"Les ombres murmurent leurs secrets…",offer:"epic"})},
  {t:"Piller le sanctuaire",s:"+150 pièces et une Relique dimensionnelle",f:r=>({msg:`+${gold(r,140,160)} 🪙 · ${addItem(r,"relique")}`})}]}
};
const EVN=Object.keys(EV).filter(k=>!EV[k].sp),EVS=Object.keys(EV).filter(k=>EV[k].sp);
function openEvent(r){
 const sp=r.rooms[r.room]=="special",pool=(sp?EVS:EVN).filter(k=>!(r.seen||{})[k]);
 const rng=rngFor(r,r.room,9),id=pickOf(pool.length?pool:(sp?EVS:EVN),rng);
 r.seen=r.seen||{};r.seen[id]=1;r.cur={k:id};r.ph="event";sv()}
function pickEvOpt(i){
 const r=run();if(!r||r.ph!="event")return;const e=EV[r.cur.k],o=e&&e.o[i];if(!o)return;
 if(o.ok&&!o.ok(r)){sfx("no");return}
 sfx("click");
 if(o.tg){V.tp={t:"opt",i,need:o.tg};rr();return}
 doOpt(r,o)}
function doOpt(r,o,ti){
 const x=guard(()=>o.f(r,ti),{msg:"Rien ne se passe."});
 if(x.fight){r.cur={...r.cur,forced:pickBossFor(r),bonus:1};V.tp=null;fightStart();return}
 closeRoom(r,x.msg,x.offer)}
function pickBossFor(r){const l=BOSSES.filter(b=>b.t=="mini");return pickOf(l.length?l:BOSSES).id}
function closeRoom(r,msg,offer){r.cur={...r.cur,res:{msg},offer:offer||null};r.ph="done";V.tp=null;sv();rr()}

/* ---------- Marchand ---------- */
function openShop(r){
 const rng=rngFor(r,r.room,7),off=[];
 shuf(Object.keys(ITM),rng).slice(0,3).forEach(k=>off.push({k:"i:"+k,p:Math.round(ITM[k].cost*(.9+rng()*.3)),sold:0}));
 shuf(Object.keys(UPG),rng).slice(0,2).forEach(k=>off.push({k:"u:"+k,p:Math.round(UPG[k].cost*(.9+rng()*.2)),sold:0}));
 off.push({k:"b:rare",p:Math.round(140+rng()*20),sold:0});
 r.cur={k:"shop",off};r.ph="shop";sv()}
function buyOffer(i){
 const r=run();if(!r||r.ph!="shop")return;const o=r.cur.off[i];if(!o||o.sold)return;
 if(r.coins<o.p){sfx("no");say("Pas assez de pièces.");rr();return}
 const [t,k]=o.k.split(":");
 if(t=="i"){const it=ITM[k];if((r.inv[k]||0)>=CFG.invCap||invN(r)>=CFG.invTotal){sfx("no");say("Inventaire plein pour cet objet.");rr();return}
  r.coins-=o.p;o.sold=1;r.inv[k]=(r.inv[k]||0)+1;say(`Acheté : ${it.ic} ${it.n}`)}
 else if(t=="u"){V.tp={t:"buy",i,need:"alive"};sfx("click");rr();return}
 else{r.coins-=o.p;o.sold=1;r.cur={...r.cur,bl:rollBless(r,"rare",3),bsrc:"rare",back:"shop"};r.ph="bless"}
 try{coin()}catch(e){}sv();rr()}

/* ---------- Choix d'une cible (objets, événements, marchand, repos) ---------- */
function eligible(r,need){return r.team.map((m,i)=>need=="dead"?(m.dead?i:-1):need=="alive"?(m.dead?-1:i):i).filter(i=>i>=0)}
function applyTp(i){
 const r=run(),tp=V.tp;if(!r||!tp)return;
 const m=r.team[i];if(!m)return;
 if(tp.t=="item"){const x=useItem(r,tp.id,i);if(!x.ok){sfx("no");say(x.msg);V.tp=null;rr();return}
  sfx("click");say(x.msg);V.tp=null;sv();rr();return}
 if(tp.t=="opt"){const o=EV[r.cur.k].o[tp.i];V.tp=null;doOpt(r,o,i);return}
 if(tp.t=="rest"){V.tp=null;revive(r,i,.25);closeRoom(r,`${esc(m.n)} se relève devant le brasier (25 % des PV).`);return}
 if(tp.t=="buy"){const o=r.cur.off[tp.i],k=o.k.split(":")[1];
  if(!o||o.sold||r.coins<o.p){V.tp=null;rr();return}
  r.coins-=o.p;o.sold=1;m.mods=m.mods||{};
  if(k=="hp")m.mods.hp=(m.mods.hp||0)+.12;else if(k=="atk")m.mods.atk=(m.mods.atk||0)+.12;else m.mods.spd=(m.mods.spd||0)+.1;
  say(`${UPG[k].ic} ${UPG[k].n} équipé sur ${esc(m.n)}.`);V.tp=null;try{coin()}catch(e){}sv();rr()}}
function restPick(k){
 const r=run();if(!r||r.ph!="rest")return;
 if(k=="heal"){sfx("click");healT(r,.5);closeRoom(r,"Vous vous reposez au coin du feu : l’équipe récupère 50 % de ses PV.")}
 else if(k=="pray"){if(!dead(r).length){sfx("no");return}sfx("click");V.tp={t:"rest",need:"dead"};rr()}}

/* =====================================================================
   FLUX DE LA PARTIE
   ===================================================================== */
function newRun(){
 const d=dS(),T=d.team.filter(Boolean);
 if(!T.length){sfx("no");say("Choisis au moins un personnage.");rr();return}
 const seed=(Math.random()*2147483647)|0,rng=mul32(seed);
 d.run={v:1,seed,room:1,ph:"room",rooms:genRooms(rng),boss:pickBosses(rng),
  team:T.map(t=>({n:t.n,sh:t.sh?1:0,hp:1,dead:0,mods:{},cr:0})),
  bl:{},xtra:{dmg:0},inv:{potion:1},coins:20,pend:{d:0,em:0,med:0},bank:{d:0,em:0,med:0},
  st:{kills:0,fights:0},seen:{},nb:0,cur:null,t:Date.now()};
 d.runs++;V.tab="hub";V.tp=null;sv();sfx("click");rr();
 portalIntro()}
function enterRoom(){
 const r=run();if(!r||r.ph!="room")return;
 const t=r.rooms[r.room];sfx("click");
 if(FIGHT.has(t)){r.cur={};fightStart();return}
 if(t=="treasure"){
  const g=gold(r,35,60)+r.room*3,id=rollItem(rngFor(r,r.room,3)),lines=[`+${g} 🪙`,addItem(r,id)];
  r.pend.d+=Math.round(CFG.pend.treasure(r.room)*(1+bfOf(r).loot));
  let off=null;if(Math.random()<.2){off="rare";lines.push("Une aura étrange émane du coffre…")}
  closeRoom(r,lines.join(" · "),off);return}
 if(t=="event"||t=="special"){openEvent(r);rr();return}
 if(t=="rest"){r.cur={k:"rest"};r.ph="rest";sv();rr();return}
 if(t=="shop"){openShop(r);rr();return}}
function pickBless(i){
 const r=run();if(!r||r.ph!="bless")return;
 const id=r.cur.bl&&r.cur.bl[i];if(!id||!BL[id])return;
 giveBless(r,id);sfx("click");
 say(`${BL[id].ic} ${BL[id].n} — niveau ${r.bl[id]}`);
 const back=r.cur.back;r.cur={...r.cur,bl:null,bsrc:null,back:null};
 if(back){r.ph=back;sv();rr();return}
 nextRoom(r);rr()}
function skipBless(){
 const r=run();if(!r||r.ph!="bless")return;
 const g=Math.round(20+r.room*3);r.coins+=g;say(`Bénédictions refusées : +${g} 🪙`);
 const back=r.cur.back;r.cur={...r.cur,bl:null,bsrc:null,back:null};
 if(back){r.ph=back;sv();rr();return}
 nextRoom(r);rr()}
function leaveShop(){const r=run();if(!r||r.ph!="shop")return;sfx("click");nextRoom(r);rr()}
function endRun(clear){const d=dS();d.run=null;V.tab="hub";V.tp=null;sv();rr()}
function abandonRun(){
 const r=run();if(!r)return;
 let okk=true;try{okk=typeof confirm!="function"||confirm("Abandonner la partie ? Les récompenses en attente (non validées) seront perdues.")}catch(e){}
 if(!okk)return;
 if(r.ph!="end")lose(r,null);
 sv();rr()}

/* =====================================================================
   VUES
   ===================================================================== */
const por=(n,sh)=>{const a=guard(()=>acl(n,sh),"");if(a)return`<i class="ca ${a}"></i>`;const c=POOL.find(x=>x.n==n)||{};return`<i class="em">${sh?(ALT[n]||c.s||c.e||"❔"):(c.e||"❔")}</i>`};
const rcol=r=>{const x=R[r]||{c:"#9aa3b2"};return x.p||x.c};
const particles=()=>`<div class="dj-px">${Array.from({length:16},(_,i)=>`<i style="--x:${(i*61)%100}%;--d:${(i*37%50)/10}s;--s:${2+(i%4)}px;--t:${4+(i%5)}s"></i>`).join("")}</div>`;
const win_=(t,b,c)=>`<div class="dj-win${c?" "+c:""}"><div class="dj-wt"><span>${t}</span></div><div class="dj-wb">${b}</div></div>`;
const btn=(t,fn,c,dis)=>`<button class="dj-b${c?" "+c:""}" ${dis?"disabled":""} onclick="${fn}">${t}</button>`;
const bar=p=>`<div class="dj-hp"><i style="width:${clamp(p,0,100)}%"></i></div>`;
const money=r=>`<span class="dj-st">🪙 ${r.coins}</span>`;
const pn=(d,em,med)=>[d?`💎 ${d}`:"",em?`💚 ${em}`:"",med?`🏅 ${med}`:""].filter(Boolean).join(" · ")||"—";

function djView(){
 const d=dS(),r=d.run;
 let h=`<div class="dj">${particles()}`;
 if(r)h+=viewRun(r,d);else h+=V.tab=="team"?viewTeam(d):V.tab=="shop"?viewShopHub(d):V.tab=="trophy"?viewTrophy(d):viewHub(d);
 return h+"</div>"}
function msgBox(){const m=V.msg;V.msg="";return m?`<div class="dj-msg">${m}</div>`:""}

/* ----- Accueil (portail) ----- */
function viewHub(d){
 const rules=V.rules?`<ul class="dj-rl"><li>20 salles générées au hasard à chaque partie : combats, élites, événements, trésors, repos, marchand, mini-boss (salles 5 et 15), boss (salles 10 et 20).</li><li>Tu choisis jusqu’à 4 personnages. Leurs PV restent entre les salles ; un personnage K.O. ne peut plus combattre (sauf Pierre de résurrection, statue, repos…).</li><li>Après certains combats : choix d’une <b>bénédiction</b> parmi 3. Elles se cumulent et durent toute la partie.</li><li>Les objets du donjon sont limités (3 par type, 8 au total) et s’utilisent entre les salles.</li><li>Diamants, émeraudes et médaillons gagnés sont « en attente » et <b>validés aux salles 5, 10, 15 et 20</b>. Si tu perds, l’attente est perdue, le reste est conservé.</li><li>Ta collection n’est jamais modifiée : tes personnages retrouvent leur état normal à la fin.</li></ul>`:"";
 return win_("[ SYSTÈME ] PORTAIL DÉTECTÉ",`<div class="dj-portal"><i></i><i></i><i></i><b>🌀</b></div>
  <h2 class="dj-ti">DOUBLE DONJON</h2><p class="dj-sub">Un portail dimensionnel instable. 20 salles. Un Monarque t’attend au bout.</p>
  <div class="dj-stats"><span>🏁 Meilleure salle<b>${d.best}/${CFG.rooms}</b></span><span>👑 Victoires<b>${d.wins}</b></span><span>🏅 Médaillons<b>${d.med}</b></span></div>
  ${msgBox()}
  ${btn("⚔️ Entrer dans le portail","djTab('team')","go")}
  <div class="dj-row">${btn("🛒 Boutique du donjon","djTab('shop')")}${btn("🏆 Trophées","djTab('trophy')")}</div>
  ${btn((V.rules?"▲":"▼")+" Règles du donjon","djRules()","alt")}${rules}`)}
function viewTrophy(d){
 const rows=BOSSES.map(b=>{const n=d.bk[b.id]||0;return`<div class="dj-tr${n?" on":""}"><i>${n?b.ic:"❔"}</i><div><b>${n?esc(b.nm):"???"}</b><small>${n?`Vaincu ${n} fois · salle ${b.room}`:`Salle ${b.room} · pas encore vaincu`}</small></div></div>`}).join("");
 const fc=CFG.miles.map(m=>`<span class="${d.fc[m]?"on":""}">Salle ${m} ${d.fc[m]?"✅":"🔒"}</span>`).join("");
 return win_("[ TROPHÉES ]",`<h3 class="dj-h">Boss vaincus</h3>${rows}<h3 class="dj-h">Première victoire des paliers</h3><div class="dj-chips">${fc}</div>${btn("◀ Retour","djTab('hub')","alt")}`)}
function viewShopHub(d){
 const rows=SHOP.map(x=>`<div class="dj-tr"><i>🛒</i><div><b>${esc(x.ref||x.id)}</b><small>${x.price} 🏅</small></div></div>`).join("");
 return win_("[ BOUTIQUE DU DONJON ]",`<div class="dj-stats"><span>🏅 Médaillons<b>${d.med}</b></span></div>${rows||`<div class="dj-empty"><span>🕳️</span>La boutique du donjon est vide pour le moment.<br><small>Les médaillons que tu gagnes sont conservés pour la prochaine mise à jour.</small></div>`}${btn("◀ Retour","djTab('hub')","alt")}`)}

/* ----- Sélection de l'équipe ----- */
function pickList(d){
 const used=new Set(d.team.map((t,i)=>t&&i!=V.slot?t.n:null).filter(Boolean)),q=norm(V.q),out=[];
 POOL.forEach(c=>{if(!(S.col[c.n]>0)||used.has(c.n))return;
  if(V.rf!="all"&&c.r!=V.rf)return;if(q&&!norm(c.n).includes(q))return;
  out.push({n:c.n,sh:0,c});if(S.sh&&S.sh[c.n]>0)out.push({n:c.n,sh:1,c})});
 const o=["Special","SEC","LR","UR","SSR","SR","R","N"];
 out.sort((a,b)=>o.indexOf(a.c.r)-o.indexOf(b.c.r)||a.n.localeCompare(b.n,"fr")||a.sh-b.sh);
 return out}
function viewTeam(d){
 if(V.slot!=null){
  const L=pickList(d),chips=["all","N","R","SR","SSR","UR","LR","SEC"].map(x=>`<button class="${V.rf==x?"on":""}" onclick="djRar('${x}')">${x=="all"?"Toutes":x}</button>`).join("");
  const tiles=L.map(x=>{const st=guard(()=>pkSt({n:x.n,sh:x.sh}),{hp:0,atk:0,spd:0});
   return`<div class="dj-pc" style="--rc:${rcol(x.c.r)}" onclick="djSet('${encodeURIComponent(x.n)}',${x.sh})">${por(x.n,x.sh)}<b>${esc(x.n)}${x.sh?" ✨":""}</b><small>${x.c.r}</small><em>❤️${st.hp} 🗡️${st.atk} 💨${st.spd}</em></div>`}).join("");
  return win_(`[ CHOISIS UN PERSONNAGE · EMPLACEMENT ${V.slot+1} ]`,`<input class="dj-q" id="djq" placeholder="Rechercher…" value="${esc(V.q)}" oninput="djSearch(this.value)"><div class="dj-chips f">${chips}</div><div class="dj-pg">${tiles||`<p class="dj-sub">Aucun personnage ne correspond.</p>`}</div>${btn("Annuler","djSlot(null)","alt")}`)}
 const n=d.team.filter(Boolean).length;
 const slots=d.team.map((t,i)=>t?`<div class="dj-sl on" style="--rc:${rcol((POOL.find(c=>c.n==t.n)||{}).r)}" onclick="djSlot(${i})">${por(t.n,t.sh)}<b>${esc(t.n)}${t.sh?" ✨":""}</b><button class="dj-x" onclick="event.stopPropagation();djClr(${i})">✕</button></div>`:`<div class="dj-sl" onclick="djSlot(${i})"><span>＋</span><small>Emplacement ${i+1}</small></div>`).join("");
 return win_("[ COMPOSE TON ÉQUIPE ]",`<p class="dj-sub">4 personnages maximum, choisis librement dans ta collection.</p><div class="dj-sls">${slots}</div>${msgBox()}
  <div class="dj-row">${btn("📋 Copier mon équipe Team","djCopy()","alt")}${btn("🗑️ Vider","djClrAll()","alt")}</div>
  ${btn(`🌀 Lancer l’exploration (${n}/4)`,"djLaunch()","go",!n)}${btn("◀ Retour","djTab('hub')","alt")}`)}

/* ----- Partie en cours ----- */
function hud(r){
 const t=r.rooms[r.room]||"combat",ty=RT[t]||RT.combat;
 return`<div class="dj-hd"><div><small>DOUBLE DONJON</small><b>Salle ${Math.min(r.room,CFG.rooms)}/${CFG.rooms}</b><em>Rang ${RANK(Math.min(r.room,CFG.rooms))}</em></div><div class="dj-hr">${money(r)}<span class="dj-st" title="En attente">⏳ ${pn(r.pend.d,r.pend.em,r.pend.med)}</span></div></div>`}
function mapHTML(r){
 const reveal=i=>i<=r.room+2||CFG.miles.includes(i)&&i!=15;
 return`<div class="dj-map">${Array.from({length:CFG.rooms},(_,k)=>{const i=k+1,t=r.rooms[i],ty=RT[t]||RT.combat,st=i<r.room||(i==r.room&&r.ph=="done")?"done":i==r.room?"cur":"nx";
  return`<div class="dj-n ${st}${i==CFG.rooms?" fin":""}" style="--c:${ty.c}" title="Salle ${i}"><i>${reveal(i)?ty.ic:"❔"}</i><small>${i}</small></div>`}).join("")}</div>`}
function viewRun(r,d){
 if(r.ph=="end")return viewEnd(r,d);
 let h=hud(r)+mapHTML(r)+msgBox();
 if(V.tp)h+=viewTp(r);
 else if(r.ph=="room")h+=viewRoom(r);
 else if(r.ph=="event")h+=viewEvent(r);
 else if(r.ph=="rest")h+=viewRest(r);
 else if(r.ph=="shop")h+=viewShopRun(r);
 else if(r.ph=="done")h+=viewDone(r);
 else if(r.ph=="bless")h+=viewBless(r);
 else if(r.ph=="battle")h+=win_("[ COMBAT ]",`<p class="dj-sub">Le combat est en cours…</p>${btn("▶ Reprendre le combat","djResume()","go")}`);
 if(r.ph!="bless"&&!V.tp)h+=invHTML(r);
 h+=teamHTML(r)+blHTML(r);
 return h+`<div class="dj-foot">${btn("🏳️ Abandonner la partie","djAbandon()","alt")}</div>`}
function viewRoom(r){
 const t=r.rooms[r.room],ty=RT[t]||RT.combat;let sub="",hid="";
 if(t=="mini"||t=="boss"){const id=r.boss&&r.boss[r.room],bs=BOSSES.find(x=>x.id==id);if(bs)sub=`<p class="dj-bn">${bs.ic} ${esc(bs.nm)}</p>`}
 const txt={combat:"Une patrouille de monstres garde cette salle.",elite:"Des ennemis particulièrement puissants… de meilleures récompenses.",mini:"Un adversaire spécial bloque le passage.",boss:"Un boss majeur. Prépare-toi.",treasure:"Une salle au trésor.",event:"Quelque chose se passe ici…",special:"L’énergie du portail est étrange…",rest:"Un coin tranquille pour reprendre des forces.",shop:"Un marchand des ombres propose ses services."}[t]||"";
 return win_(`[ SALLE ${r.room} ] ${ty.ic} ${ty.n.toUpperCase()}`,`<div class="dj-rm" style="--c:${ty.c}"><b>${ty.ic}</b></div>${sub}<p class="dj-sub">${txt}</p>${btn(FIGHT.has(t)?"⚔️ Affronter":"🚪 Entrer","djEnter()","go")}`)}
function viewEvent(r){
 const e=EV[r.cur.k];if(!e)return"";
 return win_(`[ ÉVÉNEMENT ] ${e.ic} ${e.n.toUpperCase()}`,`<p class="dj-sub">${e.d}</p>`+e.o.map((o,i)=>{const dis=o.ok&&!o.ok(r);return`<button class="dj-o${dis?" off":""}" ${dis?"disabled":""} onclick="djOpt(${i})"><b>${o.t}</b><small>${o.s||""}</small></button>`}).join(""))}
function viewRest(r){
 const hurt=alive(r).some(i=>r.team[i].hp<1),dd=dead(r).length;
 return win_("[ REPOS ] 🔥 BIVOUAC",`<p class="dj-sub">Un feu de camp crépite dans la pénombre.</p>
  <button class="dj-o" onclick="djRest('heal')"><b>Se reposer</b><small>Toute l’équipe récupère 50 % de ses PV${hurt?"":" (déjà en forme)"}</small></button>
  <button class="dj-o${dd?"":" off"}" ${dd?"":"disabled"} onclick="djRest('pray')"><b>Prier devant le brasier</b><small>Ressusciter un personnage K.O. (25 % des PV)${dd?"":" — personne à ressusciter"}</small></button>`)}
function viewShopRun(r){
 const rows=r.cur.off.map((o,i)=>{const [t,k]=o.k.split(":");let ic,n,dsc;
  if(t=="i"){ic=ITM[k].ic;n=ITM[k].n;dsc=ITM[k].d}else if(t=="u"){ic=UPG[k].ic;n=UPG[k].n;dsc=UPG[k].d}else{ic="🌀";n="Autel mineur";dsc="Choisir 1 bénédiction rare (ou mieux) parmi 3"}
  const poor=r.coins<o.p;
  return`<div class="dj-it${o.sold?" sold":""}"><i>${ic}</i><div><b>${n}</b><small>${dsc}</small></div><button class="dj-b mini" ${o.sold||poor?"disabled":""} onclick="djBuy(${i})">${o.sold?"Vendu":"🪙 "+o.p}</button></div>`}).join("");
 return win_("[ MARCHAND ] 🛒 BAZAR DES OMBRES",`<p class="dj-sub">Tu as ${r.coins} 🪙.</p>${rows}${btn("🚪 Quitter la boutique","djLeave()","go")}`)}
function viewBless(r){
 const c=r.cur,l=(c.bl||[]).map((id,i)=>{const b=BL[id],s=(r.bl[id]||0)+1;
  return`<button class="dj-bc r${b.r}" onclick="djBless(${i})"><i>${b.ic}</i><div><em>${RARN[b.r]}${b.r=="L"?" · extrêmement rare":""}</em><b>${b.n}</b><small>${blTxt(id,s)}</small><u>${(r.bl[id]||0)?`Niveau ${r.bl[id]} → ${s}`:"Nouveau"}</u></div></button>`}).join("");
 const src={boss:"Récompense de boss",elite:"Récompense d’élite",rare:"Récompense rare",epic:"Récompense épique",norm:"Récompense"}[c.bsrc]||"Récompense";
 return win_(`[ BÉNÉDICTION ] ${src.toUpperCase()}`,`<p class="dj-sub">Choisis une bénédiction. Elle durera toute la partie et se cumule avec les autres.</p>${l}${btn("Refuser (+"+Math.round(20+r.room*3)+" 🪙)","djSkip()","alt")}`)}
function viewDone(r){
 const c=r.cur||{},x=c.res||{};let body="";
 if(x.msg)body+=`<p class="dj-res">${x.msg}</p>`;
 else body+=resLines(x);
 const lbl=c.offer?"✨ Choisir une bénédiction":r.room>=CFG.rooms?"🏁 Terminer":"➡️ Salle suivante";
 return win_("[ SALLE TERMINÉE ]",`${body}${btn(lbl,"djNext()","go")}`)}
function resLines(x){
 let h=`<div class="dj-rw">`;
 if(x.coin)h+=`<span>🪙 +${x.coin}</span>`;
 if(x.pd||x.pe||x.pm)h+=`<span>⏳ en attente : ${pn(x.pd,x.pe,x.pm)}</span>`;
 if(x.regen)h+=`<span>💚 Régénération +${x.regen} % PV</span>`;
 if(x.item)h+=`<span>${x.item}</span>`;
 if(x.bk)h+=`<span>🏆 Premier boss vaincu : ${esc(x.bk)} (+${x.bm} 🏅)</span>`;
 if(x.bank)h+=`<span class="ok">✅ Palier validé : ${pn(x.bank.d,x.bank.em,x.bank.med)}</span>`;
 if(x.first)h+=`<span class="ok">🎁 Première victoire du palier : ${pn(x.first.d,x.first.em,x.first.med)}</span>`;
 return h+"</div>"}
function viewTp(r){
 const tp=V.tp,l=eligible(r,tp.need);
 return win_("[ CHOISIS UN PERSONNAGE ]",`<div class="dj-tps">${l.map(i=>{const m=r.team[i];return`<button class="dj-tp" onclick="djTarget(${i})">${por(m.n,m.sh)}<b>${esc(m.n)}</b><small>${m.dead?"K.O.":Math.round(m.hp*100)+" % PV"}</small></button>`}).join("")||`<p class="dj-sub">Aucune cible.</p>`}</div>${btn("Annuler","djCancelTp()","alt")}`)}
function teamHTML(r){
 const cards=r.team.map((m,i)=>{const tags=[m.cr>0?`💠${m.cr}`:"",m.mods&&m.mods.dmg?`🗡️+${Math.round(m.mods.dmg*100)}%`:"",m.mods&&m.mods.hp?`❤️${m.mods.hp>0?"+":""}${Math.round(m.mods.hp*100)}%`:"",m.mods&&m.mods.atk?`⚔️+${Math.round(m.mods.atk*100)}%`:"",m.mods&&m.mods.spd?`💨+${Math.round(m.mods.spd*100)}%`:""].filter(Boolean).join(" ");
  return`<div class="dj-tm${m.dead?" ko":""}">${por(m.n,m.sh)}<b>${esc(m.n)}</b>${bar(m.hp*100)}<small>${m.dead?"💀 K.O.":"❤️ "+Math.round(m.hp*100)+" %"}</small>${tags?`<em>${tags}</em>`:""}</div>`}).join("");
 return`<details class="dj-dt" open><summary>👥 Équipe</summary><div class="dj-tms">${cards}</div></details>`}
function invHTML(r){
 const ids=Object.keys(r.inv).filter(k=>ITM[k]&&r.inv[k]>0);
 const rows=ids.map(k=>`<button class="dj-iv" onclick="djUse('${k}')"><i>${ITM[k].ic}</i><b>${ITM[k].n} ×${r.inv[k]}</b><small>${ITM[k].d}</small></button>`).join("");
 return`<details class="dj-dt" open><summary>🎒 Objets (${invN(r)}/${CFG.invTotal})</summary>${rows||`<p class="dj-sub">Aucun objet.</p>`}</details>`}
function blHTML(r){
 const ids=Object.keys(r.bl).filter(k=>BL[k]);
 const rows=ids.map(k=>`<div class="dj-bl r${BL[k].r}"><i>${BL[k].ic}</i><div><b>${BL[k].n} <u>niv. ${r.bl[k]}</u></b><small>${blTxt(k,r.bl[k])}</small></div></div>`).join("");
 const x=r.xtra&&r.xtra.dmg?`<div class="dj-bl rR"><i>🗿</i><div><b>Bénédiction de la statue</b><small>+${Math.round(r.xtra.dmg*100)} % de dégâts</small></div></div>`:"";
 return`<details class="dj-dt"><summary>✨ Bénédictions (${ids.length})</summary>${rows+x||`<p class="dj-sub">Aucune bénédiction pour le moment.</p>`}</details>`}
function viewEnd(r,d){
 const win=r.out=="win",rooms=Math.min(CFG.rooms,win?CFG.rooms:r.room-1);
 const bl=Object.keys(r.bl).map(k=>`<span>${BL[k].ic} ${BL[k].n} ${r.bl[k]>1?"×"+r.bl[k]:""}</span>`).join("")||"<span>—</span>";
 return win_(win?"[ DONJON CONQUIS ]":"[ ÉQUIPE ANÉANTIE ]",`<div class="dj-end ${win?"w":"l"}"><b>${win?"👑":"💀"}</b><h2>${win?"VICTOIRE":"DÉFAITE"}</h2><p class="dj-sub">${win?"Le Monarque des Ombres est tombé. Le portail se referme.":"Le portail t’expulse. Ta collection est intacte."}</p></div>
  <div class="dj-stats"><span>Salles franchies<b>${rooms}/${CFG.rooms}</b></span><span>Ennemis vaincus<b>${r.st.kills}</b></span><span>Combats<b>${r.st.fights}</b></span></div>
  <h3 class="dj-h">Récompenses validées</h3><p class="dj-res ok">${pn(r.bank.d,r.bank.em,r.bank.med)}</p>
  ${r.lost&&(r.lost.d||r.lost.em||r.lost.med)?`<h3 class="dj-h">Perdues (non validées)</h3><p class="dj-res bad">${pn(r.lost.d,r.lost.em,r.lost.med)}</p>`:""}
  <h3 class="dj-h">Bénédictions de la partie</h3><div class="dj-chips">${bl}</div>
  ${btn("🌀 Nouvelle partie","djAgain()","go")}${btn("◀ Retour au portail","djEnd()","alt")}`)}

/* =====================================================================
   COMBAT : bandeau, panneau de résultat, thème
   ===================================================================== */
function hudBattle(b){
 const m=b.dj,ty=RT[m.type]||RT.combat,bl=Object.keys((run()||{}).bl||{}).filter(k=>BL[k]).map(k=>`<i title="${esc(BL[k].n)} niv. ${run().bl[k]}">${BL[k].ic}</i>`).join("");
 const ld=b.E.find(u=>u.boss);
 let h=`<div class="dj-bh"><div><small>🌀 DOUBLE DONJON</small><b>Salle ${m.room}/${CFG.rooms} · ${ty.n}${m.bonus?" rouge":""}</b></div><div class="dj-bbl">${bl}</div></div>`;
 if(m.bossId&&ld){const p=clamp(ld.hp/ld.mh*100,0,100);
  h+=`<div class="dj-bb" style="--c:${m.col||"#ff3d6f"}"><b>${m.ic} ${esc(m.bossNm)}</b><div class="dj-hp bossbar"><i style="width:${p}%"></i></div><small>${m.sub?esc(m.sub)+" · ":""}${Math.round(p)} %</small></div>`}
 return h}
function resPanel(b){
 const r=run();let x="";
 if(b.over=="p"&&r&&r.ph=="done"){x=`🏆 Salle ${r.room} vaincue !<div class="hint dj-rwp">${resLines(r.cur.res||{}).replace(/<\/?div[^>]*>/g,"")}</div><div class="row1"><button onclick="djAdvB()">${r.cur.offer?"✨ Bénédiction":r.room>=CFG.rooms?"🏁 Terminer":"➡️ Continuer"}</button></div>`}
 else x=`💀 L’équipe est tombée…<div class="hint">Les récompenses en attente sont perdues.</div><div class="row1"><button onclick="djAdvB()">📜 Voir le bilan</button></div>`;
 return x}
function post(){
 const on=typeof TAB!="undefined"&&TAB=="bt"&&(BT=="dungeon"||(B&&B.dj));
 try{document.body.classList.toggle("dj-on",!!on)}catch(e){}
 if(!(B&&B.dj))return;
 const b=B;
 if(b.over&&!b.djDone){resolve(b)}
 const w=document.getElementById("w");if(!w||!w.querySelector)return;
 const cbt=w.querySelector(".cbt");
 if(cbt&&!cbt.querySelector(".dj-bh"))cbt.insertAdjacentHTML("afterbegin",hudBattle(b));
 else if(cbt){const o=cbt.querySelector(".dj-bh"),bb=cbt.querySelector(".dj-bb");if(o){const t=document.createElement("div");t.innerHTML=hudBattle(b);o.replaceWith(t.firstChild);if(bb)bb.remove();const nb=t.querySelector(".dj-bb");if(nb)cbt.querySelector(".dj-bh").after(nb)}}
 if(b.over){const p=w.querySelector(".bres");if(p)p.innerHTML=resPanel(b)}}
const _render=render;
render=function(){
 const r=_render.apply(this,arguments);
 try{post()}catch(e){console.error("[donjon] rendu",e)}
 return r};
const _btHTML=btHTML;
btHTML=function(){
 if(B&&B.dj){let h=_btHTML.apply(this,arguments);return typeof h=="string"?h.replace('onclick="btAb()"','onclick="djAbandonB()"'):h}
 if(!B&&BT=="dungeon")return btSub()+djView();
 return _btHTML.apply(this,arguments)};
const _btSub=btSub;
btSub=function(){
 const h=_btSub.apply(this,arguments),b=`<button class="${BT=="dungeon"?"on":""}" onclick="btTab('dungeon')">🌀 Donjon</button>`;
 return typeof h=="string"?h.replace(/<\/div>\s*$/,b+"</div>"):h};

/* ---------- Animations d'ambiance ---------- */
function overlay(html,cls,ms){
 return new Promise(res=>{
  try{if(typeof document=="undefined"||!document.body)return res();
   const o=document.createElement("div");o.className="dj-ov "+(cls||"");o.innerHTML=html;document.body.appendChild(o);
   let done=0;const end=()=>{if(done)return;done=1;o.classList.add("out");setTimeout(()=>{try{o.remove()}catch(e){}res()},350)};
   o.onclick=end;setTimeout(end,ms||2600)}catch(e){res()}})}
function portalIntro(){
 return overlay(`<div class="dj-pt"><i></i><i></i><i></i><i></i></div><div class="dj-ot"><small>[ SYSTÈME ]</small><b>ENTRÉE DANS LE PORTAIL</b><em>Double Donjon — 20 salles</em></div>`,"pt",2100)}
function bossIntro(m){
 const fin=m.final;
 return overlay(`<div class="dj-pt big"><i></i><i></i><i></i><i></i></div><div class="dj-ot" style="--c:${m.col||"#ff3d6f"}"><small>${fin?"[ ALERTE · BOSS FINAL ]":m.type=="mini"?"[ ALERTE · MINI-BOSS ]":"[ ALERTE · BOSS ]"}</small><b>${m.ic||""} ${esc(m.bossNm)}</b><em>${esc(m.sub||"")}</em>${fin?`<strong>ARISE</strong>`:""}</div>`,"boss"+(fin?" fin":""),fin?3600:2800)}

/* =====================================================================
   COMMANDES (appelées par les boutons)
   ===================================================================== */
const W=window;
W.djTab=k=>{sfx("click");V.tab=k;V.msg="";rr()};
W.djRules=()=>{sfx("click");V.rules=V.rules?0:1;rr()};
W.djSlot=i=>{sfx("click");V.slot=i;V.q="";V.rf="all";rr()};
W.djRar=f=>{sfx("click");V.rf=f;rr()};
W.djSearch=v=>{V.q=v;rr();setTimeout(()=>{const e=document.getElementById("djq");if(e){e.focus();try{e.setSelectionRange(v.length,v.length)}catch(x){}}},0)};
W.djSet=(n,sh)=>{n=decodeURIComponent(n);const d=dS();if(V.slot==null||!(S.col[n]>0))return;d.team[V.slot]={n,sh:sh?1:0};V.slot=null;sfx("click");sv();rr()};
W.djClr=i=>{sfx("click");dS().team[i]=null;sv();rr()};
W.djClrAll=()=>{sfx("click");dS().team=[null,null,null,null];sv();rr()};
W.djCopy=()=>{sfx("click");const d=dS(),T=S.team.filter(Boolean);if(!T.length){say("Ton équipe Team est vide.");rr();return}
 d.team=[0,1,2,3].map(i=>T[i]?{n:T[i].n,sh:T[i].sh?1:0}:null);sv();rr()};
W.djLaunch=()=>newRun();
W.djResume=()=>{const r=run();if(r&&r.ph=="battle")fightStart()};
W.djEnter=enterRoom;
W.djOpt=pickEvOpt;
W.djRest=restPick;
W.djBuy=buyOffer;
W.djLeave=leaveShop;
W.djBless=pickBless;
W.djSkip=skipBless;
W.djNext=()=>{sfx("click");advance();rr()};
W.djTarget=applyTp;
W.djCancelTp=()=>{sfx("click");V.tp=null;rr()};
W.djUse=id=>{const r=run();if(!r||r.ph=="battle"||r.ph=="bless")return;const it=ITM[id];if(!it)return;sfx("click");
 if(it.tg=="one"){V.tp={t:"item",id,need:id=="pierre"?"dead":"alive"};if(!eligible(r,V.tp.need).length){V.tp=null;say(id=="pierre"?"Personne n’est K.O.":"Aucune cible.");}rr();return}
 const x=useItem(r,id,0);say(x.msg);if(x.ok)sv();rr()};
W.djAbandon=abandonRun;
W.djAgain=()=>{const d=dS();d.run=null;sv();newRun()};
W.djEnd=()=>endRun();
W.djAdvB=()=>{sfx("click");const r=run();B=null;if(r&&r.ph=="done")advance();rr()};
W.djAbandonB=()=>{let okk=true;try{okk=typeof confirm!="function"||confirm("Abandonner le donjon ? Les récompenses en attente seront perdues.")}catch(e){}if(okk)btAb()};
W.DJTEST={bfOf,genRooms,compFor,mkBossUnit,fightStart,resolve,dS,newRun,enterRoom,advance,EV,useItem,rollBless,giveBless,V};

/* =====================================================================
   SUCCÈS (catégorie « 🌀 Donjon » de l'onglet Quêtes)
   ===================================================================== */
const ACH=[
 {id:"a_dj5",ic:"👹",n:"Premier sang",t:"Bats le mini-boss de la salle 5 du Double Donjon",g:5,v:()=>dS().best,d:300,e:50},
 {id:"a_dj10",ic:"🐚",n:"Chasseur de rang S",t:"Bats le boss de la salle 10 du Double Donjon",g:10,v:()=>dS().best,d:700,e:120},
 {id:"a_dj15",ic:"🐜",n:"Au cœur du portail",t:"Franchis la salle 15 du Double Donjon",g:15,v:()=>dS().best,d:1200,e:200},
 {id:"a_dj20",ic:"🌑",n:"Monarque des Ombres",t:"Bats Sung Jin-Woo et termine le Double Donjon",g:1,v:()=>dS().wins>0?1:0,d:3000,e:500},
 {id:"a_djw5",ic:"👑",n:"Maître du donjon",t:"Termine 5 fois le Double Donjon",g:5,v:()=>dS().wins,d:2500,e:400}
].map(a=>({...a,c:"🌀 Donjon",secret:false,sk:"",cu:""}));
let tries=0;const iv=setInterval(()=>{
 if(window.SGQ&&window.SGQ.AC){clearInterval(iv);const A=window.SGQ.AC,last=A.length&&A[A.length-1].id=="a_all"?A.pop():null;
  for(const x of ACH)if(!A.some(a=>a.id==x.id))A.push(x);if(last)A.push(last)}
 else if(++tries>150)clearInterval(iv)},300);

/* ---------- Reprise après rechargement de la page : un combat interrompu reprend au début de la salle ---------- */
try{const r=dS().run;if(r&&r.ph=="battle"&&!(B&&B.dj)){r.ph=(r.cur&&r.cur.forced)?"event":"room";if(r.cur&&r.cur.forced)r.cur={...r.cur,forced:null,bonus:0,k:"rouge"};sv()}}catch(e){}
})();
