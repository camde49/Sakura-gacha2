/* GOKU ET PICCOLO — SSR, booster Permanent */
(function(){
"use strict";
if(typeof KITS=="undefined"||typeof POOL=="undefined"||!window.SOLO||typeof NV=="undefined")return;
const NAME="Goku et Piccolo",card=POOL.find(c=>c.n==NAME);if(!card)return;
const {AL,FO,live,STK}=window.SOLO;
const P=p=>Math.round(p*.6),lg=s=>{if(B)B.log.push(s)};
const addB=(u,k,m,t)=>window.SOLO.addB?window.SOLO.addB(u,k,m,t):((u.fbf=u.fbf||[]).push({k,m,t}));
const isGP=u=>!!u&&u.n==NAME&&!u.isCl&&!!u.mv;
const perm=(u,k,m)=>{u.fst=u.fst||{};u.fst[k]=(u.fst[k]||1)*m};
const CFG={stats:{mh:100,atk:72,spa:88,def:62,sdf:62,spd:72,nd:180},turnUlt:10,hitUlt:5,hitHeal:.05,guardDef:1.55,guardDR:.2,counterAtk:100,counterSpa:150};
PS.pg1=["Ki partagé","En forme Piccolo uniquement : récupère 10 % de sa jauge d’ultime à chaque tour. Chaque attaque reçue lui rend 5 % de jauge et soigne 5 % de ses PV max. Ce passif cesse dès sa transformation en Goku."];
PS.pg2=["Défense implacable","En forme Goku, son attaque avancée augmente sa défense et sa défense spéciale de 55 % et réduit les dégâts reçus de 20 % pendant 3 tours. Pendant toute la posture, Goku ne peut utiliser aucune attaque. S’il reçoit 2 attaques pendant cette posture, il déclenche automatiquement « Combinaison du météore » : 100 % de l’attaque puis 150 % de l’attaque spéciale sur l’assaillant."];
const B0={k:0,t:"s",nm:"Kikoha",pw:P(90),so:1,pre:1,gpBase:1,ds:"Inflige 90 % de l’attaque spéciale à 1 ennemi."};
const A0={k:1,t:"p",nm:"Enchaînement de ki",pw:P(40),so:1,pre:1,gpAdv:1,ds:"Inflige 40 % de l’attaque puis 110 % de l’attaque spéciale à 1 ennemi."};
const U0={k:2,t:"s",nm:"Relais du combattant",so:1,pre:1,sup:1,self:1,heal:50,gpTransform:1,ds:"Piccolo transmet le combat à Goku et change de forme."};
const GB={k:0,t:"s",nm:"Kamehameha",pw:P(100),so:1,pre:1,gpGBase:1,ds:"Inflige 100 % de l’attaque spéciale à 1 ennemi."};
const GA={k:1,t:"s",nm:"Posture défensive",pw:0,cd:4,so:1,pre:1,sup:1,self:1,gpGuard:1,ds:"Augmente la défense et la défense spéciale de 55 % et réduit les dégâts reçus de 20 % pendant 3 tours. Goku ne peut pas attaquer pendant la posture. Après 2 attaques reçues, déclenche automatiquement Combinaison du météore."};
const GU={k:2,t:"s",nm:"Makankosappo",pw:P(350),pen:1,so:1,pre:1,gpUlt:1,ds:"Inflige 350 % de l’attaque spéciale à 1 ennemi en ignorant entièrement sa défense."};
const COUNTER={k:3,t:"s",nm:"Combinaison du météore",pw:P(CFG.counterAtk),noCl:1,gpCounter:1};
KITS[NAME]={mh:CFG.stats.mh,atk:CFG.stats.atk,spa:CFG.stats.spa,def:CFG.stats.def,sdf:CFG.stats.sdf,spd:CFG.stats.spd,ps:["pg1","pg2"],mv:[B0,A0,U0]};
card.kit=1;
const _mkU=mkU;
mkU=function(c,side,sh){const u=_mkU.apply(this,arguments);if(c&&c.n==NAME&&u.mv){u.need=Math.round(CFG.stats.nd*NDM);u.ndr=u.need/u.mh;u.gpForm=0;u.gpReturn=0;u.gpFormTurns=0;u.gpUltReady=0;u.gpGuard=0;u.gpHits=0;u.gpCountering=0;u.fbf=u.fbf||[];u.gpBaseFst={...(u.fst||{})};u.gpBaseFbf=[...u.fbf];u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd}}return u};
function transform(u){if(u.gpForm)return;u.gpForm=1;u.gpReturn=0;u.gpFormTurns=0;u.gpUltReady=0;u.gpNoHeal=1;u.mv=[{...GB},{...GA},{...GU}];u.cd=0;u.gpGuard=0;u.gpHits=0;u.gpBaseFst={...(u.fst||{})};u.gpBaseFbf=[...(u.fbf||[])];perm(u,"def",1.5);perm(u,"sdf",1.5);u.fx="🟠 Goku";lg("🟠 Piccolo se transforme en Goku !") }
function returnPiccolo(u){if(!u||!u.gpForm)return;u.gpForm=0;u.gpReturn=1;u.gpFormTurns=0;u.gpUltReady=0;u.gpNoHeal=0;u.artO="";u.mv=[{...B0},{...A0},{...U0}];u.fst={...(u.gpBaseFst||{})};u.fbf=[...(u.gpBaseFbf||[])];u.prd=0;u.prv=0;u.gpGuard=0;u.gpHits=0;u.gpCountering=0;u.fx="🟢 Piccolo";lg("🟢 Le Makankosappo est terminé : Piccolo reprend sa place.") }
const _av=av;
av=function(u){const a=_av.apply(this,arguments);if(isGP(u)&&u.gpGuard>0)return[];return isGP(u)&&u.gpReturn?a.filter(k=>k!==2):a};
const _bacl=bacl;
bacl=function(u){if(isGP(u)&&u.gpReturn)return "gpPiccoloReturn";return _bacl.apply(this,arguments)};
if(!document.getElementById("gp-piccolo-return-art")){const st=document.createElement("style");st.id="gp-piccolo-return-art";st.textContent='.ca.gpPiccoloReturn{background-image:url("assets/images/piccolo-return.webp?v=1")!important;background-size:cover!important;background-position:center 12%!important;background-repeat:no-repeat!important}';document.head.appendChild(st)}
const _da=doAct;
doAct=function(u,k,t){const mv=u&&u.mv&&u.mv[k],gp=isGP(u);if(gp&&u.gpForm&&u.gpGuard>0){lg("Goku ne peut pas attaquer pendant sa posture défensive.");return}if(gp&&u.gpReturn&&k===2){lg("Piccolo ne peut plus utiliser son ultime après le retour de Goku.");return}if(gp&&mv&&mv.gpTransform){const r=_da.apply(this,arguments);transform(u);rb();return r}
 const r=_da.apply(this,arguments);
 if(gp&&mv&&mv.gpGuard&&u.hp>0){addB(u,"def",CFG.guardDef,4);addB(u,"sdf",CFG.guardDef,4);u.prd=4;u.prv=CFG.guardDR;u.gpGuard=4;u.gpHits=0;u.fx="🛡️ Posture défensive";lg("🛡️ Goku adopte sa posture défensive : défenses +55 %, dégâts reçus −20 % pendant 3 tours. Il ne peut pas attaquer pendant la posture.")}
 if(gp&&mv&&mv.gpAdv&&u.hp>0){const F=FO(u).filter(x=>x.hp>0);if(F.length){const x=typeof tauntOf=="function"&&tauntOf(u)||t||F[0];if(x&&x.hp>0){const n=hit(u,x,{k:3,t:"s",pw:P(110),nm:"Enchaînement de ki (rayon)",noCl:1});lg("Goku et Piccolo : second coup spécial (110 % de l’attaque spéciale) : "+x.n+" (−"+n+")");if(B&&!B.over&&!B.E.some(z=>z.hp>0)){B.over="p";sfx("win");(B.tw?twWin:frWin)()}}}}
 if(gp&&mv&&mv.gpBase&&u.hp>0){/* 90 % special base is handled by the primary move */}
 return r};
const _hit=hit;
hit=function(a,d,mv){const r=_hit.apply(this,arguments);try{
 if(isGP(d)&&a!==d&&mv&&!mv.gpCounter&&!mv.noCl&&d.hp>0){
  if(!d.gpForm&&!d.gpNoHeal){const h=Math.min(d.mh-d.hp,Math.round(d.mh*CFG.hitHeal));if(h>0){d.hp+=h;d.fx="💚 +"+h}
   if(!(d.ut>0)&&d.need>0)d.ch=Math.min(d.need,d.ch+Math.round(d.need*CFG.hitUlt/100))}
  if(d.gpForm&&d.gpGuard>0){d.gpHits=(d.gpHits||0)+1;if(d.gpHits>=2&&!d.gpCountering){d.gpCountering=1;const n1=hit(d,a,{...COUNTER,t:"p",pw:CFG.counterAtk});let n2=0;if(a.hp>0)n2=hit(d,a,{...COUNTER,t:"s",pw:CFG.counterSpa});lg("⚡ Goku déclenche Combinaison du météore sur "+a.n+" : 100 % attaque + 150 % attaque spéciale (−"+(n1+n2)+").");d.gpMeteorPending=1;d.gpGuard=0;d.gpHits=0;d.gpCountering=0;rb()}}
 } }catch(e){console.error("[goku-piccolo] hit",e)}return r};
const _kt=kzTick;
kzTick=function(){const b=B;_kt.apply(this,arguments);if(!b||B!==b)return;for(const u of[...b.P,...b.E])if(isGP(u)&&u.hp>0){if(!u.gpForm&&!(u.ut>0)){const g=Math.round(u.need*CFG.turnUlt/100);u.ch=Math.min(u.need,u.ch+g);u.fx="⚡ +10 % ultime"}if(u.gpForm&&!u.gpUltReady){u.gpFormTurns=(u.gpFormTurns||0)+1;if(u.gpFormTurns>=3){u.ch=u.need;u.gpUltReady=1;u.fx="⚡ Ultime chargé à 100 %";lg("⚡ Après 3 tours sous sa forme Goku, sa jauge d’ultime est remplie à 100 % !")}}if(u.gpGuard>0){u.gpGuard--;if(u.gpGuard<=0){u.prd=0;u.gpHits=0}}}};
const _ca=castAnim;
castAnim=async function(){const la=B&&B.la,returnAfter=!!(la&&isGP(la.u)&&la.mv&&la.mv.gpUlt);const r=await _ca.apply(this,arguments);if(returnAfter&&B&&la.u.hp>0){returnPiccolo(la.u);rb()}return r};
const _stx=stx;
stx=function(u){let h=_stx.apply(this,arguments);if(!isGP(u))return h;const info=[];if(u.gpForm)info.push("Goku : défenses +50 % permanent");if(u.gpGuard>0)info.push("Posture défensive : dégâts reçus −20 %, attaques encaissées "+(u.gpHits||0)+"/2");if(!info.length)return h;const i=h.indexOf('<h4>⚠️ Malus actuels</h4>');return i>=0?h.slice(0,i)+info.map(x=>"<p>"+x+"</p>").join("")+h.slice(i):h+"<p>"+info.join("</p><p>")+"</p>"};
/* Aperçu des deux formes dans la fiche « Formes » : Piccolo → Goku → retour de Piccolo après le Makankosappo. */
(window.FORMVIEW=window.FORMVIEW||{})[NAME]=[
 {n:"Piccolo",apply:P=>{}},
 {n:"Goku",apply:P=>{transform(P)}},
 {n:"Piccolo (après l’ultime)",apply:P=>{transform(P);returnPiccolo(P)}}
];
window.GOKU_PICCOLO={CFG,transform,returnPiccolo};
})();