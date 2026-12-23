/* =====================================================================
   ÉCONOMIE CÔTÉ SERVEUR (phase 1) — window.SGE
   Pour un compte ☁️ uniquement : le portefeuille (💎 S.d, 💚 S.em, 🏅 S.dj.med, tokens de raid S.rt), la pity (S.pity / S.ur)
   et la boutique hebdomadaire du raid (S.rsh) appartiennent au SERVEUR (tables sg_*, fonctions SQL sg_*).
   - Tirages de bannière et achats de la boutique du raid : exécutés par le serveur (sg_summon, sg_raid_buy). Le client ne fait qu'afficher.
   - Tous les autres gains / dépenses du jeu passent par les accesseurs ci-dessous → sg_apply : plafonnés par heure côté serveur,
     jamais sous zéro (les admins ne sont pas plafonnés). Modifier S.d dans la console ne crée donc plus de ressources utilisables.
   - Les champs protégés de la sauvegarde en ligne sont réécrits par le serveur (trigger sg_save_guard).
   Comptes locaux (sans ☁️) : rien ne change, ce module ne fait rien.
   ===================================================================== */
(function(){
"use strict";
const acc=window.SG_ACCOUNT;
if(typeof S==="undefined"||!window.SGCloud||!acc||!/^cloud:/.test(String(acc.id))||!SGCloud.session())return;
const uid=SGCloud.session().uid,PK="sg-pend:"+uid,LS=window.localStorage;
const M={d:Math.max(0,Math.floor(+S.d||0)),em:Math.max(0,Math.floor(+S.em||0)),med:Math.max(0,Math.floor(+(S.dj&&S.dj.med)||0)),rt:{}};
if(S.rt&&typeof S.rt=="object")for(const k of Object.keys(S.rt))M.rt[k]=Math.max(0,Math.floor(+S.rt[k]||0));
let pend={d:0,em:0,med:0,rt:{}},W=null,ready=false,timer=0,chain=Promise.resolve(),dead=false;
const zero=p=>!p.d&&!p.em&&!p.med&&!Object.values(p.rt).some(Boolean);
try{const o=JSON.parse(LS.getItem(PK)||"null");if(o&&typeof o=="object"){pend.d=+o.d||0;pend.em=+o.em||0;pend.med=+o.med||0;pend.rt=o.rt&&typeof o.rt=="object"?o.rt:{}}}catch(e){}
const keep=()=>{try{zero(pend)?LS.removeItem(PK):LS.setItem(PK,JSON.stringify(pend))}catch(e){}};
const sched=()=>{keep();if(!ready||dead)return;clearTimeout(timer);timer=setTimeout(()=>flush("auto"),1500)};
const paint=()=>{try{if(typeof render=="function"&&!(typeof B!="undefined"&&B))render()}catch(e){}};

/* Accesseurs : toute écriture devient un delta à envoyer au serveur. */
const num=v=>Math.max(0,Math.floor(+v||0));
function defCur(o,key,mk){Object.defineProperty(o,key,{enumerable:true,configurable:true,get:()=>M[mk],set:v=>{v=num(v);pend[mk]+=v-M[mk];M[mk]=v;sched()}})}
defCur(S,"d","d");defCur(S,"em","em");
const wrapDj=o=>{if(o&&typeof o=="object"){const x=num(o.med);delete o.med;defCur(o,"med","med");if(x!==M.med){pend.med+=x-M.med;M.med=x;sched()}}};
let DJ=S.dj;if(DJ)wrapDj(DJ);
Object.defineProperty(S,"dj",{enumerable:true,configurable:true,get:()=>DJ,set:o=>{DJ=o;wrapDj(o)}});
const RT=new Proxy(M.rt,{
 set(t,k,v){const n=num(v);pend.rt[k]=(pend.rt[k]||0)+n-(t[k]||0);t[k]=n;sched();return true},
 deleteProperty(t,k){pend.rt[k]=(pend.rt[k]||0)-(t[k]||0);delete t[k];sched();return true}});
Object.defineProperty(S,"rt",{enumerable:true,configurable:true,get:()=>RT,set:o=>{
 if(!o||typeof o!="object")o={};for(const k of Object.keys(M.rt))if(!(k in o))delete RT[k];for(const k of Object.keys(o))RT[k]=o[k]}});

/* Applique l'état serveur : solde = serveur + gains/dépenses locaux pas encore envoyés. */
function applyW(w){if(!w||typeof w!="object")return;W=w;
 M.d=num(w.d+pend.d);M.em=num(w.em+pend.em);M.med=num(w.med+pend.med);
 for(const k of new Set([...Object.keys(M.rt),...Object.keys(w.rt||{})]))M.rt[k]=num((w.rt&&w.rt[k]||0)+(pend.rt[k]||0));
 for(const k of Object.keys(M.rt))if(!(k in (w.rt||{}))&&!pend.rt[k]&&M.rt[k]===0)delete M.rt[k];
 if(w.pity)S.pity=w.pity;if(w.ur)S.ur=w.ur;if(w.rsh)S.rsh=w.rsh}

async function flush(src){
 return chain=chain.then(async()=>{
  if(!ready||dead||zero(pend))return;
  const p=pend;pend={d:0,em:0,med:0,rt:{}};
  try{const w=await SGCloud.rpc("sg_apply",{p:{d:p.d,em:p.em,med:p.med,rt:p.rt,src:src||"auto"}});
   applyW(w);keep();if(w&&w.clip)console.warn("[économie] gains plafonnés par le serveur");if(w&&w.clip)paint()}
  catch(e){pend.d+=p.d;pend.em+=p.em;pend.med+=p.med;for(const k of Object.keys(p.rt))pend.rt[k]=(pend.rt[k]||0)+p.rt[k];keep();
   if(e&&e.auth){dead=true;return}clearTimeout(timer);timer=setTimeout(()=>flush("retry"),30000)}})}

let initP=null;
const ensure=()=>initP||(initP=(async()=>{
 const snap={d:M.d-pend.d,em:M.em-pend.em,med:M.med-pend.med,rt:Object.assign({},M.rt),rsh:S.rsh,pity:S.pity,ur:S.ur};
 for(const k of Object.keys(pend.rt))snap.rt[k]=Math.max(0,(snap.rt[k]||0)-pend.rt[k]);
 const w=await SGCloud.rpc("sg_wallet_sync",{p:snap});applyW(w);ready=true;await flush("init");paint()})().catch(e=>{initP=null;if(e&&e.auth)dead=true;throw e}));
const call=async(fn,args)=>{await ensure();await flush("pre");return SGCloud.rpc(fn,args)};
const SGE=window.SGE={
 on:true,
 ready:null,
 flush:()=>flush("manual"),
 /* reprend le solde serveur (ex. : récompense de saison Ranked versée directement dans le portefeuille) */
 async refresh(){await ensure();applyW(await SGCloud.rpc("sg_wallet_sync",{p:{}}));paint()},
 rsh:()=>W&&W.rsh||null,next:()=>W&&W.next||0,own:()=>W&&W.own||{},
 /* Version test : sg_summon2 enregistre en plus chaque carte tirée dans la collection serveur (sg_cards). */
 async summon(n,bst,tp){const r=await call("sg_summon2",{p_n:n,p_bst:bst,p_tp:tp||null});if(r&&r.w)applyW(r.w);return r},
 async cards(){await ensure();return SGCloud.select("sg_cards?select=n,qty,sh")},
 async sellSkin(name,q){const r=await call("sg_sell_skin",{p_name:name,p_qty:q});if(r&&r.w)applyW(r.w);return r},
 async shop(){return call("sg_shop")},
 async shopBuy(slot,i){const r=await call("sg_shop_buy",{p_slot:slot,p_i:i});if(r&&r.w)applyW(r.w);return r},
 async raidBuy(raid,item,q){const r=await call("sg_raid_buy",{p_raid:raid,p_item:item,p_q:q||0});if(r&&r.w)applyW(r.w);return r}
};
const boot=()=>ensure().catch(e=>{console.warn("[économie] serveur injoignable, nouvel essai dans 15 s",e);if(!dead)setTimeout(boot,15000)});
boot();
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")flush("hide")});
addEventListener("pagehide",()=>flush("hide"));
})();
