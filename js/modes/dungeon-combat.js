/* =====================================================================
   DOUBLE DONJON — extensions du moteur de combat.
   Chargé immédiatement après dungeon.js et avant dungeon-ui.js.
   Consomme le pont window.DJ_CORE ; ne modifie les combats que si B.dj est actif.
   ===================================================================== */
(function(){
"use strict";
const C=window.DJ_CORE;
if(!C||typeof C.cardOf!=="function"||typeof hit!=="function"||typeof ko!=="function"||
 typeof kzInit!=="function"||typeof kzTick!=="function"||typeof PS=="undefined"||
 typeof mkU!="function"||typeof scU!="function"){
 console.error("[donjon combat] moteur introuvable : extensions de combat désactivées");return}
const {cardOf}=C;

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
   if(bf.open&&B.round<=1)m+=bf.open;
   if(bf.exec&&d.hp<d.mh*.35)m+=bf.exec;
   if(bf.full&&a.hp>a.mh*.8)m+=bf.full;
   pw*=Math.max(.2,m);crit+=bf.crit;pen+=bf.pen}
  if(d.side=="p")pw*=1-Math.min(.75,bf.red+(bf.low&&d.hp<d.mh*.5?bf.low:0));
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
 try{if(inDj()&&u&&!was&&u.dead&&u.side=="e"){b.djKills=(b.djKills||0)+1;if(b.djf.bloodl)b.djK=(b.djK||0)+b.djf.bloodl;
  if(b.djf.harv)b.P.forEach(x=>{if(x.hp>0)x.hp=Math.min(x.mh,x.hp+Math.round(x.mh*b.djf.harv))})}}catch(e){}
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


})();
