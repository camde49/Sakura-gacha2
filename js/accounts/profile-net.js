/* =====================================================================
   RÉSEAU DU PROFIL — Supabase : compte en ligne, profil public, recherche de joueurs, amis
   Chargé dans postLogin AVANT profile.js. Expose window.SGNET. Aucune dépendance (fetch direct sur l'API REST).

   Base de données (projet « Sakura gacha2 », déjà en place) :
   • sg_profiles    : un profil public par compte en ligne (pseudo unique, niveau, xp, icône, bannière,
                      carte préférée, équipe, statistiques, hidden = masqué de la recherche)
   • sg_friendships : demandes d'amis (pending) et amitiés (accepted), une seule ligne par paire
   La sécurité est assurée par les règles RLS côté Supabase : seul un utilisateur connecté peut lire / écrire,
   et chacun ne peut modifier que son propre profil. La clé ci-dessous est une clé PUBLIQUE (publishable) : elle
   peut être dans le code du jeu.

   Le compte en ligne (email + mot de passe) est distinct du compte local du jeu. La session est gardée dans
   le localStorage sous « sg-net:<compte local> » (jamais dans la sauvegarde, donc jamais dans le code 💾).
   ⚠️ Niveau / xp / stats sont envoyés par le navigateur du joueur : ce sont des données d'affichage, pas une preuve.
   ===================================================================== */
(function(){
"use strict";
const URL_="https://gbqrsuvshcpnmfenuovy.supabase.co";
const KEY="sb_publishable_hllgz31KPpePt3_74St28A_JEeSued_";
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isUuid=u=>typeof u=="string"&&UUID.test(u);

const acc=()=>{try{return String(window.SG_ACCOUNT&&window.SG_ACCOUNT.id||"")}catch(e){return""}};
const SK=()=>"sg-net:"+encodeURIComponent(acc());
const rd=()=>{try{return JSON.parse(localStorage.getItem(SK())||"null")}catch(e){return null}};
const wr=o=>{try{if(o)localStorage.setItem(SK(),JSON.stringify(o));else localStorage.removeItem(SK())}catch(e){}};

/* ---------- Messages d'erreur lisibles ---------- */
function msgOf(j,st){
 const c=j&&(j.error_code||j.code)||"",m=String(j&&(j.msg||j.message||j.error_description||j.error)||"");
 if(c=="invalid_credentials")return"Email ou mot de passe incorrect.";
 if(c=="user_already_exists"||/already registered/i.test(m))return"Cet email a déjà un compte en ligne : connecte-toi.";
 if(c=="email_not_confirmed")return"Confirme ton email (lien reçu par mail), puis réessaie.";
 if(c=="weak_password")return"Mot de passe trop faible (6 caractères minimum).";
 if(c=="validation_failed"||/valid email|invalid format/i.test(m))return"Adresse email invalide.";
 if(c=="signup_disabled"||c=="email_provider_disabled")return"Les inscriptions par email sont désactivées côté serveur.";
 if(c=="over_email_send_rate_limit"||c=="over_request_rate_limit"||st==429)return"Trop de tentatives, réessaie dans un moment.";
 if(c=="23505"){if(/friendship/i.test(m))return"Une demande existe déjà avec ce joueur.";return"Ce pseudo en ligne est déjà pris."}
 if(c=="23514")return"Données refusées par le serveur (pseudo trop court / trop long ?).";
 if(c=="42501"||st==401||st==403)return"Action refusée : reconnecte-toi.";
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

/* ---------- Session ---------- */
function store(j,old){
 old=old||{};
 const s={at:j.access_token,rt:j.refresh_token,exp:Date.now()+(+j.expires_in||3600)*1000,
  uid:(j.user&&j.user.id)||old.uid,email:(j.user&&j.user.email)||old.email,un:old.un||null};
 wr(s);return s}
let refreshing=null;
async function token(){
 const s=rd();if(!s)throw new Error("Non connecté.");
 if(s.exp>Date.now()+60000)return s.at;
 if(!refreshing)refreshing=(async()=>{
  try{const j=await http("/auth/v1/token?grant_type=refresh_token",{method:"POST",body:{refresh_token:s.rt}});return store(j,s).at}
  catch(e){if(e.status>=400&&e.status<500)wr(null);throw e}
  finally{refreshing=null}})();
 return refreshing}
function me(){const s=rd();return s?{uid:s.uid,email:s.email,username:s.un||null}:null}

/* ---------- Compte en ligne ---------- */
async function signUp(email,pw){
 const j=await http("/auth/v1/signup",{method:"POST",body:{email:String(email).trim().toLowerCase(),password:pw}});
 if(!j||!j.access_token)return{confirm:true};              /* confirmation par email activée côté serveur */
 store(j);return{ok:true}}
async function signIn(email,pw){
 const j=await http("/auth/v1/token?grant_type=password",{method:"POST",body:{email:String(email).trim().toLowerCase(),password:pw}});
 const s=store(j);
 try{const p=await getProfile(s.uid);if(p){s.un=p.username;wr(s)}}catch(e){}   /* retrouve le pseudo en ligne déjà choisi */
 return{ok:true}}
async function signOut(){
 try{const s=rd();if(s)await http("/auth/v1/logout",{method:"POST",token:s.at})}catch(e){}
 wr(null)}

/* ---------- Profil public ---------- */
let last=0,running=false;
async function sync(force){
 const s=rd();
 if(!s||!s.un||!window.SGPROF||typeof window.SGPROF.snapshot!="function")return false;
 if(running||(!force&&Date.now()-last<20000))return false;
 running=true;
 try{
  const t=await token(),snap=window.SGPROF.snapshot();
  await http("/rest/v1/sg_profiles?on_conflict=user_id",{method:"POST",token:t,headers:{Prefer:"resolution=merge-duplicates,return=minimal"},
   body:Object.assign({user_id:s.uid,username:s.un,updated_at:new Date().toISOString()},snap)});
  last=Date.now();return true}
 finally{running=false}}
/* Choisit / change le pseudo en ligne (unique, insensible à la casse) puis publie le profil. */
async function claimName(un){
 un=String(un||"").trim().replace(/\s+/g," ");
 if(un.length<2||un.length>20)throw new Error("Le pseudo doit faire entre 2 et 20 caractères.");
 const s=rd();if(!s)throw new Error("Non connecté.");
 const old=s.un;s.un=un;wr(s);
 try{await sync(true)}catch(e){s.un=old||null;wr(s);throw e}}
async function getProfile(uid){
 if(!isUuid(uid))return null;
 const t=await token(),l=await http("/rest/v1/sg_profiles?select=*&user_id=eq."+uid,{token:t});
 return l&&l[0]||null}

/* ---------- Recherche et amis ---------- */
async function search(q){
 q=String(q||"").replace(/[*,()%\\:"'.]/g," ").replace(/\s+/g," ").trim();
 if(q.length<2)throw new Error("Tape au moins 2 caractères.");
 const t=await token(),s=rd();
 const l=await http("/rest/v1/sg_profiles?select=user_id,username,level,icon,banner&username=ilike."+encodeURIComponent("*"+q+"*")+"&order=level.desc&limit=20",{token:t});
 return(l||[]).filter(p=>p.user_id!=s.uid)}
async function friends(){
 const s=rd(),t=await token();
 const f=await http("/rest/v1/sg_friendships?select=id,requester,addressee,status,created_at&or=(requester.eq."+s.uid+",addressee.eq."+s.uid+")&order=created_at.desc",{token:t})||[];
 const ids=[...new Set(f.map(x=>x.requester==s.uid?x.addressee:x.requester))].filter(isUuid),ps={};
 if(ids.length){const l=await http("/rest/v1/sg_profiles?select=user_id,username,level,icon,banner&user_id=in.("+ids.join(",")+")",{token:t});(l||[]).forEach(p=>{ps[p.user_id]=p})}
 return f.map(x=>{const o=x.requester==s.uid?x.addressee:x.requester;
  return{id:x.id,uid:o,status:x.status,incoming:x.addressee==s.uid&&x.status=="pending",outgoing:x.requester==s.uid&&x.status=="pending",p:ps[o]||null}})}
async function request(uid){
 if(!isUuid(uid))return;const s=rd();if(s&&uid==s.uid)throw new Error("Tu ne peux pas t’ajouter toi-même.");
 await http("/rest/v1/sg_friendships",{method:"POST",token:await token(),headers:{Prefer:"return=minimal"},body:{addressee:uid}})}
async function accept(id){
 id=parseInt(id,10);if(!(id>0))return;
 await http("/rest/v1/sg_friendships?id=eq."+id,{method:"PATCH",token:await token(),headers:{Prefer:"return=minimal"},body:{status:"accepted"}})}
async function remove(id){
 id=parseInt(id,10);if(!(id>0))return;
 await http("/rest/v1/sg_friendships?id=eq."+id,{method:"DELETE",token:await token(),headers:{Prefer:"return=minimal"}})}

/* Synchronisation discrète : toutes les 2 minutes et quand la page est masquée */
setInterval(()=>{if(rd())sync().catch(()=>{})},120000);
document.addEventListener("visibilitychange",()=>{if(document.hidden&&rd())sync().catch(()=>{})});

window.SGNET={me,isUuid,signUp,signIn,signOut,claimName,sync,getProfile,search,friends,request,accept,remove};
})();
