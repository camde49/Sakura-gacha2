/* =====================================================================
   DRAFT — règles pures (aucun DOM, aucun réseau)
   Miroir EXACT des fonctions SQL sg_draft_* (supabase/migrations/20261221000100_sg_draft.sql) : le serveur reste l'autorité,
   ce module sert à l'interface (cartes jouables, tour courant, aperçu) et aux tests de conformité (scripts/test-draft.cjs).
   Aucune dépendance au reste du jeu. Publie window.SG_DRAFT_CORE (ou module.exports sous Node).

   Déroulement : PREBAN (simultané, caché jusqu'aux deux validations) → SÉLECTION (J1 1, J2 2, J1 2, J2 2, J1 2, J2 1)
   → BAN (J1 puis J2, l'emplacement 3 « ANTI-BAN » est protégé) → DONE (4 personnages chacun).
   Chaque joueur pioche dans SA collection (déclarée à la création / au join) ; la collection de l'adversaire est consultable pour le preban.
   ===================================================================== */
(function(root,make){
 const m=make();
 if(typeof module=="object"&&module.exports)module.exports=m;else root.SG_DRAFT_CORE=m;
})(typeof window!="undefined"?window:globalThis,function(){
"use strict";
const SEQ_P=[1,2,1,2,1,2],SEQ_N=[1,2,2,2,2,1];   /* joueur / nombre de picks de chaque tour de sélection */
const SLOTS=5,ANTI=2,MIN_POOL=11,MAX_POOL=400,SECS={preban:45,select:40,ban:30};
const opp=p=>p==1?2:1;
const isNull=v=>v==null;

function cleanPool(a){
 if(!Array.isArray(a)||a.length>1000)throw new Error("pool");
 const seen=new Set(),r=[];
 for(const v of a){const x=String(v==null?"":v).trim().slice(0,60);if(x&&!seen.has(x)){seen.add(x);r.push(x)}}
 if(r.length<MIN_POOL||r.length>MAX_POOL)throw new Error("pool");
 return r}

function init(a,b){
 return{phase:"preban",pool:{1:cleanPool(a),2:cleanPool(b)},pre:{1:null,2:null},picks:{1:[],2:[]},ban:{1:null,2:null},si:0,left:1,turn:null}}

/* Cartes que p peut encore sélectionner : sa collection, sans le preban adverse, ses propres picks ni ceux de l'adversaire
   (un personnage pris est exclusif). MIN_POOL=11 garantit qu'il reste toujours un choix (1 preban + 5 adverses + 4 à soi). */
function avail(s,p){
 const pre=s.pre[opp(p)];
 return s.pool[p].filter(x=>x!==pre&&!s.picks[p].includes(x)&&!s.picks[opp(p)].includes(x))}
/* Cartes de l'adversaire que p peut prébannir : toute sa collection */
function prebanTargets(s,p){return s.pool[opp(p)].slice()}
/* Cartes bannissables par p : picks adverses sauf l'emplacement ANTI-BAN (3e) */
function banTargets(s,p){return s.picks[opp(p)].filter((x,i)=>i!==ANTI)}

/* Qui doit jouer maintenant */
function pending(s){
 if(s.phase=="preban")return[1,2].filter(k=>isNull(s.pre[k]));
 if(s.phase=="select"||s.phase=="ban")return[s.turn];
 return[]}

/* Applique une action ; lève Error(code) si illégale. Ne modifie pas l'état d'origine. */
function apply(st,p,a){
 const s=JSON.parse(JSON.stringify(st)),o=opp(p),c=a&&a.card,t=a&&a.t;
 if(p!==1&&p!==2)throw new Error("player");
 if(typeof c!="string"||!c)throw new Error("card");
 if(s.phase=="preban"){
  if(t!=="preban")throw new Error("phase");
  if(!isNull(s.pre[p]))throw new Error("already");
  if(!s.pool[o].includes(c))throw new Error("unavailable");
  s.pre[p]=c;
  if(!isNull(s.pre[o])){s.phase="select";s.si=0;s.left=SEQ_N[0];s.turn=SEQ_P[0]}
  return s}
 if(s.phase=="select"){
  if(t!=="pick")throw new Error("phase");
  if(p!==s.turn)throw new Error("turn");
  if(!avail(s,p).includes(c))throw new Error("unavailable");
  s.picks[p].push(c);
  if(--s.left>0)return s;
  s.si++;
  if(s.si>=SEQ_P.length){s.phase="ban";s.turn=1;s.left=0}
  else{s.left=SEQ_N[s.si];s.turn=SEQ_P[s.si]}
  return s}
 if(s.phase=="ban"){
  if(t!=="ban")throw new Error("phase");
  if(p!==s.turn)throw new Error("turn");
  if(c===s.picks[o][ANTI])throw new Error("anti");
  if(!s.picks[o].includes(c))throw new Error("unavailable");
  s.ban[p]=c;
  if(p===1){s.turn=2;return s}
  s.phase="done";s.turn=null;
  s.final={1:s.picks[1].filter(x=>x!==s.ban[2]),2:s.picks[2].filter(x=>x!==s.ban[1])};
  return s}
 throw new Error("phase")}

/* Action automatique (délai dépassé) : choix aléatoire parmi les coups légaux. rng() ∈ [0,1[ */
function auto(s,p,rng){
 const r=rng||Math.random,pickOf=l=>l[Math.floor(r()*l.length)];
 if(s.phase=="preban")return{t:"preban",card:pickOf(prebanTargets(s,p))};
 if(s.phase=="select")return{t:"pick",card:pickOf(avail(s,p))};
 if(s.phase=="ban")return{t:"ban",card:pickOf(banTargets(s,p))};
 return null}

/* Emplacement (0-4) qui recevra le prochain pick de p ; -1 si p ne peut pas choisir */
function nextSlot(s,p){return s.phase=="select"&&s.turn===p?s.picks[p].length:-1}

/* Vue d'un joueur : le preban adverse reste caché (true/null) tant que les deux n'ont pas validé */
function mask(st,p){
 const s=JSON.parse(JSON.stringify(st));
 if(s.phase=="preban"){const o=opp(p);s.pre[o]=isNull(s.pre[o])?null:true}
 return s}

const ERR={
 player:"Joueur invalide.",card:"Choisis un personnage.",phase:"Ce n'est pas le bon moment pour cette action.",turn:"Ce n'est pas ton tour.",
 already:"Tu as déjà validé cette étape.",unavailable:"Ce personnage n'est pas disponible.",anti:"Ce personnage est protégé (ANTI-BAN).",
 stale:"L'état du draft a changé, réessaie.",pool:"Il faut au moins "+MIN_POOL+" personnages différents pour participer.",
 forbidden:"Tu ne fais pas partie de ce draft.",notfound:"Draft introuvable : vérifie le code.",full:"Ce draft est déjà complet.",
 self:"Tu ne peux pas rejoindre ton propre draft.",closed:"Ce draft est terminé ou annulé.",auth:"Connexion au compte en ligne requise."};

return{SEQ_P,SEQ_N,SLOTS,ANTI,MIN_POOL,MAX_POOL,SECS,opp,cleanPool,init,avail,prebanTargets,banTargets,pending,apply,auto,nextSlot,mask,ERR}
});
