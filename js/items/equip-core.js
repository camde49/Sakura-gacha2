/* =====================================================================
   ÉQUIPEMENTS — LOGIQUE (inventaire, génération, boîtes, amélioration, recyclage, stats)
   Données : S.eg dans la sauvegarde EXISTANTE (aucune clé de stockage parallèle) :
     S.eg = { v, n (prochain id), rev, inv:{id:pièce}, w:{carte:{emplacement:id}}, m:{shard,core} }
   Toutes les écritures passent par l'objet EQ (une seule porte d'entrée, prête à être validée côté serveur).
   Chaque pièce porte un sceau (g) recalculé à chaque modification : une pièce modifiée à la main est mise en quarantaine au chargement.
   Charger APRÈS dungeon-shop.js et les objets (applyIt doit exister). Publie window.EQ.
   ===================================================================== */
(function(){
"use strict";
if(typeof S=="undefined"||typeof applyIt!="function"||!window.EQD){console.error("[équipements] moteur introuvable : système désactivé");return}
const D=window.EQD,C=D.CFG,CAP=400;   /* CAP : pièces max dans l'inventaire (au-delà : recyclage automatique) */

/* ---------- Sceau d'intégrité (détecte l'édition manuelle d'une pièce ; ne remplace pas une validation serveur) ---------- */
function h32(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)}
const seal=p=>h32([p.id,p.set,p.slot,p.r,p.lv,p.m,JSON.stringify(p.s),"sg-eq-k7"].join("|"));
const sealed=p=>{p.g=seal(p);return p};
const sealOk=p=>p&&p.g===seal(p);

/* ---------- État ---------- */
function G(){
 if(!S.eg||typeof S.eg!="object"||Array.isArray(S.eg))S.eg={};
 const g=S.eg;g.v=1;g.n=+g.n||1;g.rev=+g.rev||0;
 for(const k of["inv","w","m"])if(!g[k]||typeof g[k]!="object"||Array.isArray(g[k]))g[k]={};
 g.m.shard=Math.max(0,Math.floor(+g.m.shard||0));g.m.core=Math.max(0,Math.floor(+g.m.core||0));
 return g}
const owned=n=>((S.col&&S.col[n])||0)>0||((S.sh&&S.sh[n])||0)>0;
const slotOk=s=>D.SLOTS.some(x=>x.id==s);
const commit=()=>{G().rev++;try{save()}catch(e){}};

/* Nettoyage au chargement : pièces invalides/falsifiées retirées, références d'équipement réparées, un seul porteur par pièce. */
function fix(){
 const g=G();let bad=0;
 for(const id of Object.keys(g.inv)){const p=g.inv[id];
  const ok=p&&p.id===id&&D.SETS[p.set]&&slotOk(p.slot)&&D.RAR[p.r]&&Number.isInteger(p.lv)&&p.lv>=0&&p.lv<=C.maxLv&&D.MAIN_OPT[p.slot].includes(p.m)&&Array.isArray(p.s)&&p.s.length<=D.RAR[p.r].smax&&p.s.every(x=>Array.isArray(x)&&D.SUB[x[0]]&&Number.isFinite(x[1])&&x[1]>0&&x[1]<500)&&sealOk(p);
  if(!ok){delete g.inv[id];bad++}}
 const used={};
 for(const n of Object.keys(g.w)){const w=g.w[n];
  if(!w||typeof w!="object"||!owned(n)){delete g.w[n];continue}
  for(const s of Object.keys(w)){const id=w[s],p=g.inv[id];
   if(!slotOk(s)||!p||p.slot!==s||used[id]){delete w[s];continue}used[id]=n}
  if(!Object.keys(w).length)delete g.w[n]}
 g.n=Math.max(g.n,...Object.keys(g.inv).map(k=>+k.slice(1)+1||1));
 if(bad){g.q=(g.q||0)+bad;console.warn("[équipements] "+bad+" pièce(s) invalide(s) retirée(s)")}
 return bad}

/* ---------- Tirages ---------- */
const rnd=(a,b)=>a+Math.random()*(b-a);
const r1=v=>Math.round(v*10)/10;
function wpick(o){const ks=Object.keys(o);let t=0;ks.forEach(k=>t+=o[k]);let x=Math.random()*t;for(const k of ks){x-=o[k];if(x<=0)return k}return ks[ks.length-1]}
const roll=(k,r)=>{const v=D.SUB[k][0]*D.RAR[r].rm*rnd(C.rollMin,C.rollMax);return D.baseK(k)=="spd"||D.isP(k)?r1(v):Math.max(1,Math.round(v))};
function subPool(p){const o={};for(const k of Object.keys(D.SUB))if(k!==p.m&&!p.s.some(x=>x[0]==k))o[k]=D.SUB[k][1];return o}
function addSub(p){const o=subPool(p);if(!Object.keys(o).length)return null;const k=wpick(o),v=roll(k,p.r);p.s.push([k,v]);return[k,v,1]}
function upSub(p){const i=Math.floor(Math.random()*p.s.length),x=p.s[i],v=roll(x[0],p.r);x[1]=r1(x[1]+v);if(!D.isP(x[0])&&D.baseK(x[0])!="spd")x[1]=Math.round(x[1]);return[x[0],v,0]}

function gen(setId,r,slot){
 const g=G(),R=D.RAR[r];slot=slot||D.SLOTS[Math.floor(Math.random()*6)].id;
 const o=D.MAIN_OPT[slot],p={id:"e"+g.n++,set:setId,slot,r,lv:0,m:o[Math.floor(Math.random()*o.length)],s:[],src:"main"};
 let n=R.s0[0];if(R.s0[1]>R.s0[0])n=Math.random()<C.urFour?R.s0[1]:R.s0[0];
 for(let i=0;i<n;i++)addSub(p);
 return sealed(p)}
function mainVal(p){const M=D.MAIN[p.m],v=(M[0]+(M[1]-M[0])*p.lv/C.maxLv)*D.RAR[p.r].mm*C.nerf;return D.isP(p.m)||D.baseK(p.m)=="spd"?r1(v):Math.round(v)}
const subVal=v=>r1(v*C.nerf);
const costOf=p=>Math.round(C.upg[p.lv]*D.RAR[p.r].lvl);
const coreOf=p=>C.core[p.lv+1]||0;
function invested(p){let sh=0,co=0;for(let l=0;l<p.lv;l++){sh+=Math.round(C.upg[l]*D.RAR[p.r].lvl);co+=C.core[l+1]||0}return{sh,co}}
const recVal=p=>{const i=invested(p);return{sh:D.RAR[p.r].rec+Math.floor(i.sh*C.refund),co:C.coreRec[p.r]+Math.floor(i.co*C.refund)}};

function grant(p){   /* ajoute une pièce ; inventaire plein → recyclage automatique */
 const g=G();
 if(Object.keys(g.inv).length>=CAP){const v=recVal(p);g.m.shard+=v.sh;g.m.core+=v.co;return{auto:1,sh:v.sh,co:v.co}}
 g.inv[p.id]=p;return{auto:0}}
const pieces=()=>Object.keys(G().inv).map(k=>G().inv[k]);
const wearer=id=>{const w=G().w;for(const n of Object.keys(w))for(const s of Object.keys(w[n]))if(w[n][s]===id)return n;return null};
const worn=n=>{const w=G().w[n]||{},g=G();const o={};for(const s of Object.keys(w))if(g.inv[w[s]])o[s]=g.inv[w[s]];return o};

/* ---------- Équiper / déséquiper ---------- */
function equip(n,id){
 const g=G(),p=g.inv[id];if(!p)return{ok:0,msg:"Pièce introuvable."};if(!owned(n))return{ok:0,msg:"Carte non possédée."};
 const o=wearer(id);if(o&&g.w[o]){delete g.w[o][p.slot];if(!Object.keys(g.w[o]).length)delete g.w[o]}
 (g.w[n]=g.w[n]||{})[p.slot]=id;commit();return{ok:1,from:o}}
function unequip(n,slot){const g=G();if(g.w[n]&&g.w[n][slot]){delete g.w[n][slot];if(!Object.keys(g.w[n]).length)delete g.w[n];commit();return{ok:1}}return{ok:0}}
function unequipAll(n){const g=G();if(g.w[n]){delete g.w[n];commit()}return{ok:1}}

/* ---------- Amélioration ---------- */
function upgrade(id){
 const g=G(),p=g.inv[id];if(!p)return{ok:0,msg:"Pièce introuvable."};
 if(p.lv>=C.maxLv)return{ok:0,msg:"Niveau maximum atteint."};
 const sh=costOf(p),co=coreOf(p);
 if(g.m.shard<sh)return{ok:0,msg:"Éclats runiques insuffisants."};
 if(g.m.core<co)return{ok:0,msg:"Noyaux de forge insuffisants."};
 g.m.shard-=sh;g.m.core-=co;p.lv++;
 let sub=null;if(p.lv%C.stepLv==0)sub=p.s.length<D.RAR[p.r].smax?addSub(p):upSub(p);
 sealed(p);commit();return{ok:1,sub,sh,co}}

/* ---------- Recyclage (jamais une pièce portée) ---------- */
function recycle(id){
 const g=G(),p=g.inv[id];if(!p)return{ok:0,msg:"Pièce introuvable."};
 if(wearer(id))return{ok:0,msg:"Cette pièce est équipée : retire-la d'abord."};
 const v=recVal(p);delete g.inv[id];g.m.shard+=v.sh;g.m.core+=v.co;commit();return{ok:1,sh:v.sh,co:v.co}}
function recycleMany(ids){
 let sh=0,co=0,n=0;const g=G();
 for(const id of ids){const p=g.inv[id];if(!p||wearer(id))continue;const v=recVal(p);delete g.inv[id];sh+=v.sh;co+=v.co;n++}
 g.m.shard+=sh;g.m.core+=co;if(n)commit();return{ok:1,n,sh,co}}

/* ---------- Boutique du donjon (médaillons S.dj.med, monnaie existante) ---------- */
const med=()=>{if(!S.dj||typeof S.dj!="object")S.dj={};return S.dj};
function buyBox(setId){
 const b=D.boxes().find(x=>x.set==setId);if(!b)return{ok:0,msg:"Boîte indisponible."};
 const d=med();if((+d.med||0)<b.price)return{ok:0,msg:"Pas assez de médaillons."};
 d.med-=b.price;const p=gen(setId,wpick(C.box)),r=grant(p);commit();return{ok:1,p,auto:r}}
function buyMat(id){
 const x=C.shop.find(z=>z.id==id);if(!x)return{ok:0,msg:"Article inconnu."};
 const d=med();if((+d.med||0)<x.price)return{ok:0,msg:"Pas assez de médaillons."};
 d.med-=x.price;G().m[x.t]+=x.per;commit();return{ok:1,t:x.t,n:x.per}}

/* ---------- Donjon : butin EN ATTENTE (comme les 💎/💚/🏅 : validé aux paliers, perdu si le run est perdu) ---------- */
function dungeonSets(){const dj=D.DUNGEONS.main;return dj.sets.filter(D.setActive)}
function dungeonPend(r,type,room,bonus,lm){
 const cf=C.room[type]||C.room.def,mul=(bonus?C.bonusMul:1)*(lm||1),e=r.eqp||(r.eqp={sh:0,co:0,p:[]});
 const sh=Math.round(rnd(cf.sh[0],cf.sh[1])*mul*(1+room*.03));e.sh+=sh;
 let co=0;if(Math.random()<cf.co*Math.min(1.5,lm||1)){co=type=="boss"?(room>=20?2:1):1;e.co+=co}
 let np=0;const sets=dungeonSets();
 if(sets.length&&Math.random()<Math.min(1,cf.eq*(bonus?1.5:1)*(lm||1))){
  const p=gen(sets[Math.floor(Math.random()*sets.length)],wpick(type=="boss"?C.dropBoss:C.drop));e.p.push(p);np=1}
 return{sh,co,np}}
function dungeonBank(r,room,res){
 const e=r.eqp;if(!e)return;const g=G();let auto=0;
 /* palier 10 et 20 (première victoire) : une pièce garantie de rareté au moins SR / SSR */
 const gmin=(window.DJ&&DJ.diffOf?DJ.diffOf(r).gear:{10:1,20:2})[room];
 if(res&&res.first&&gmin){const sets=dungeonSets();
  if(sets.length){const min=gmin;let rr=wpick(C.dropBoss);while(D.RK.indexOf(rr)<min)rr=wpick(C.dropBoss);e.p.push(gen(sets[Math.floor(Math.random()*sets.length)],rr))}}
 const got=[];
 for(const p of e.p){const x=grant(p);got.push(p);if(x.auto)auto++}
 g.m.shard+=e.sh;g.m.core+=e.co;
 if(res)res.eqb={sh:e.sh,co:e.co,p:got.map(p=>({id:p.id,set:p.set,slot:p.slot,r:p.r})),auto};
 r.eqp=null;commit()}
const pendingOf=r=>r&&r.eqp?{sh:r.eqp.sh,co:r.eqp.co,n:r.eqp.p.length}:{sh:0,co:0,n:0};

/* ---------- Statistiques ---------- */
function totals(n){
 const w=worn(n),T={flat:{},pct:{},sets:{},n:0,main:{},sub:{}};
 D.STATS.forEach(k=>{T.flat[k]=0;T.pct[k]=0});
 for(const s of Object.keys(w)){const p=w[s];T.n++;T.sets[p.set]=(T.sets[p.set]||0)+1;
  const add=(k,v,src)=>{const b=D.baseK(k);if(D.isP(k))T.pct[b]+=v;else T.flat[b]+=v;(src[k]=src[k]||0);src[k]+=v};
  add(p.m,mainVal(p),T.main);p.s.forEach(x=>add(x[0],subVal(x[1]),T.sub))}
 T.setB=[];
 for(const id of Object.keys(T.sets)){const S2=D.SETS[id],c=T.sets[id];
  if(c>=2&&S2.b2.mods){for(const k in S2.b2.mods)T.pct[k]+=S2.b2.mods[k]}
  if(c>=4&&S2.b4.mods){for(const k in S2.b4.mods)T.pct[k]+=S2.b4.mods[k]}}
 return T}
/* Applique les stats d'équipement à UNE unité de combat, une seule fois (u.eqA). Les bonus de set conditionnels sont lus par equip-combat.js via u.eqs. */
function applyEq(u){
 if(!u||u.eqA||u.side!="p")return u;
 const T=totals(u.n);if(!T.n)return u;u.eqA=1;
 for(const k of D.STATS){const b=k=="mh"?u.mh:u[k],v=(b+T.flat[k])*(1+T.pct[k]/100);
  const nv=k=="spd"?r1(v):Math.round(v);if(k=="mh"){u.mh=nv;u.hp=nv}else u[k]=nv}
 /* copie des pièces portées, lue par la fiche de combat (voyage avec l'unité, y compris en ligne) */
 u.eqL=Object.values(worn(u.n)).map(p=>({set:p.set,slot:p.slot,r:p.r,lv:p.lv,s:[[p.m,mainVal(p)],...p.s.map(x=>[x[0],subVal(x[1])])]}));
 u.eqs={};for(const id in T.sets)if(T.sets[id]>=2)u.eqs[id]=T.sets[id];
 u.eqT={};return u}
const _ai=applyIt;
applyIt=function(u){const r=_ai.apply(this,arguments);try{applyEq(r)}catch(e){console.error("[équipements] stats",e)}return r};

/* Aperçu : stats d'une carte avec un équipement hypothétique (menu : avant / après) */
function preview(n,slot,id){
 const g=G(),w=g.w[n],bk=w?w[slot]:undefined,had=!!(w&&slot in w);
 const o=id?wearer(id):null,ob=o&&g.w[o]?g.w[o][slot]===undefined?null:{...g.w[o]}:null;
 const snap=JSON.stringify(g.w);
 try{if(id){const p=g.inv[id];if(o&&g.w[o])delete g.w[o][p.slot];(g.w[n]=g.w[n]||{})[slot]=id}else if(g.w[n])delete g.w[n][slot];
  return totals(n)}finally{g.w=JSON.parse(snap)}}

window.EQ=Object.freeze({fix,gen,grant,pieces,wearer,worn,equip,unequip,unequipAll,upgrade,recycle,recycleMany,buyBox,buyMat,
 dungeonPend,dungeonBank,pendingOf,totals,applyEq,preview,mainVal,subVal,costOf,coreOf,recVal,invested,G,owned,commit,CAP,
 mats:()=>({shard:G().m.shard,core:G().m.core}),medals:()=>(+(S.dj&&S.dj.med)||0)});
fix();
})();
