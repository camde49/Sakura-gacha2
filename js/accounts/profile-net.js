/* =====================================================================
   RÉSEAU DU PROFIL — profil public, recherche de joueurs, amis (Supabase)
   Chargé dans postLogin AVANT profile.js. Expose window.SGNET. Aucune dépendance (fetch direct sur l'API REST).

   Le jeu est en ligne uniquement : le joueur est déjà connecté avec son pseudo (cloud.js, window.SGCloud).
   Ce module RÉUTILISE cette session (SGCloud.session() / SGCloud.token()) : il n'y a donc aucune connexion à faire
   pour les amis, et le pseudo en ligne est le pseudo du compte.

   Base de données (projet « Sakura gacha2 ») :
   • sg_profiles    : un profil public par joueur (pseudo unique, niveau, xp, icône, bannière,
                      carte préférée, équipe, statistiques, hidden = masqué de la recherche)
   • sg_friendships : demandes d'amis (pending) et amitiés (accepted), une seule ligne par paire
   La sécurité repose sur les règles RLS côté Supabase (chacun ne modifie que son propre profil).
   ⚠️ Niveau / xp / stats sont envoyés par le navigateur du joueur : ce sont des données d'affichage, pas une preuve.
   ===================================================================== */
(function(){
"use strict";
const URL_="https://gbqrsuvshcpnmfenuovy.supabase.co";
const KEY="sb_publishable_hllgz31KPpePt3_74St28A_JEeSued_";
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid=u=>typeof u=="string"&&UUID.test(u);
const C=()=>window.SGCloud;

/* ---------- Messages d'erreur lisibles ---------- */
function msgOf(j,st){
 const c=j&&(j.error_code||j.code)||"",m=String(j&&(j.msg||j.message||j.error_description||j.error)||"");
 if(c=="23505"){if(/friendship/i.test(m))return"Une demande existe déjà avec ce joueur.";return"Ce pseudo en ligne est déjà utilisé par un autre profil."}
 if(c=="23514")return"Données refusées par le serveur.";
 if(c=="42501"||st==401||st==403)return"Action refusée : reconnecte-toi.";
 if(st==429)return"Trop de tentatives, réessaie dans un moment.";
 return m||("Erreur serveur ("+st+")")}

async function http(path,o){
 o=o||{};let r;
 try{r=await fetch(URL_+path,{method:o.method||"GET",
  headers:Object.assign({apikey:KEY,"Content-Type":"application/json"},o.token?{Authorization:"Bearer "+o.token}:{},o.headers||{}),
  body:o.body!==undefined?JSON.stringify(o.body):undefined})}
 catch(e){throw new Error("Serveur injoignable (es-tu hors ligne ?).")}
 const t=await r.text();let j=null;try{j=t?JSON.parse(t):null}catch(e){}
 if(!r.ok){const e=new Error(msgOf(j,r.status));e.status=r.status;e.code=j&&(j.error_code||j.code)||"";throw e}
 return j}

/* ---------- Session : celle du compte en ligne du jeu ---------- */
function me(){
 const c=C(),s=c&&typeof c.session=="function"?c.session():null;
 /* Les pseudos publics sont uniques : en version test on ajoute un suffixe. */
 const n=String(s&&s.pseudo||"");
 return s&&s.uid?{uid:s.uid,username:(window.SG_TEST&&n?n.slice(0,13)+" (test)":n.slice(0,20))||null}:null}
async function token(){
 const c=C();
 if(!c||typeof c.token!="function")throw new Error("Mets à jour js/accounts/cloud.js (ajout de session et token dans window.SGCloud).");
 try{return await c.token()}
 catch(e){throw new Error(e&&e.auth?"Session expirée : reconnecte-toi.":"Serveur injoignable (es-tu hors ligne ?).")}}
const ready=()=>{const c=C();return !!(c&&typeof c.token=="function"&&typeof c.session=="function")};

/* ---------- Profil public ---------- */
let last=0,running=false;
async function sync(force){
 const s=me();
 if(!s||!s.username||!window.SGPROF||typeof window.SGPROF.snapshot!="function")return false;
 if(running||(!force&&Date.now()-last<20000))return false;
 running=true;
 try{
  const t=await token(),snap=window.SGPROF.snapshot();
  await http("/rest/v1/sg_profiles?on_conflict=user_id",{method:"POST",token:t,headers:{Prefer:"resolution=merge-duplicates,return=minimal"},
   body:Object.assign({user_id:s.uid,username:s.username,updated_at:new Date().toISOString()},snap)});
  last=Date.now();return true}
 finally{running=false}}
async function getProfile(uid){
 if(!isUuid(uid))return null;
 const t=await token(),l=await http("/rest/v1/sg_profiles?select=*&user_id=eq."+uid,{token:t});
 return l&&l[0]||null}

/* ---------- Recherche et amis ---------- */
async function search(q){
 q=String(q||"").replace(/[*,()%\\:"'.]/g," ").replace(/\s+/g," ").trim();
 if(q.length<2)throw new Error("Tape au moins 2 caractères.");
 const t=await token(),s=me();
 const l=await http("/rest/v1/sg_profiles?select=user_id,username,level,icon,banner&username=ilike."+encodeURIComponent("*"+q+"*")+"&order=level.desc&limit=20",{token:t});
 return(l||[]).filter(p=>!s||p.user_id!=s.uid)}
async function friends(){
 const s=me();if(!s)throw new Error("Non connecté.");const t=await token();
 const f=await http("/rest/v1/sg_friendships?select=id,requester,addressee,status,created_at&or=(requester.eq."+s.uid+",addressee.eq."+s.uid+")&order=created_at.desc",{token:t})||[];
 const ids=[...new Set(f.map(x=>x.requester==s.uid?x.addressee:x.requester))].filter(isUuid),ps={};
 if(ids.length){const l=await http("/rest/v1/sg_profiles?select=user_id,username,level,icon,banner&user_id=in.("+ids.join(",")+")",{token:t});(l||[]).forEach(p=>{ps[p.user_id]=p})}
 return f.map(x=>{const o=x.requester==s.uid?x.addressee:x.requester;
  return{id:x.id,uid:o,status:x.status,incoming:x.addressee==s.uid&&x.status=="pending",outgoing:x.requester==s.uid&&x.status=="pending",p:ps[o]||null}})}
async function request(uid){
 if(!isUuid(uid))return;const s=me();if(s&&uid==s.uid)throw new Error("Tu ne peux pas t’ajouter toi-même.");
 await http("/rest/v1/sg_friendships",{method:"POST",token:await token(),headers:{Prefer:"return=minimal"},body:{addressee:uid}})}
async function accept(id){
 id=parseInt(id,10);if(!(id>0))return;
 await http("/rest/v1/sg_friendships?id=eq."+id,{method:"PATCH",token:await token(),headers:{Prefer:"return=minimal"},body:{status:"accepted"}})}
async function remove(id){
 id=parseInt(id,10);if(!(id>0))return;
 await http("/rest/v1/sg_friendships?id=eq."+id,{method:"DELETE",token:await token(),headers:{Prefer:"return=minimal"}})}

/* Synchronisation discrète : une première fois peu après le chargement, puis toutes les 2 minutes et quand la page est masquée */
setTimeout(()=>{sync().catch(()=>{})},4000);
setInterval(()=>{sync().catch(()=>{})},120000);
document.addEventListener("visibilitychange",()=>{if(document.hidden)sync().catch(()=>{})});

window.SGNET={me,ready,isUuid,sync,getProfile,search,friends,request,accept,remove};
})();
