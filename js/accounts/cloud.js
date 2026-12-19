/* =====================================================================
   COMPTE EN LIGNE (Supabase) — chargé avant accounts.js (voir index.html)
   Un compte ☁️ = pseudo + mot de passe (Supabase Auth). Sa sauvegarde du jeu (la même chaîne
   que la clé locale « sakura-gacha ») est copiée dans la table public.player_saves (1 ligne par joueur,
   protégée par RLS : chaque joueur ne voit que sa ligne).
   - À la connexion : on compare la sauvegarde locale et celle du serveur, la plus récente gagne.
   - Pendant le jeu : chaque écriture de la clé de sauvegarde déclenche un envoi (5 s après la dernière).
   - Hors ligne : le jeu reste jouable avec la sauvegarde locale, l'envoi reprend plus tard.
   Aucune e-mail réelle : le pseudo est converti en adresse technique (empreinte + domaine fixe).
   ⚠️ La clé ci-dessous est la clé « publishable » (publique par conception) ; la sécurité repose sur la RLS.
   ===================================================================== */
(function(){
"use strict";
const API="https://gbqrsuvshcpnmfenuovy.supabase.co",KEY="sb_publishable_hllgz31KPpePt3_74St28A_JEeSued_",
 DOM="camde49.github.io",LEG="sakura-gacha",SESP="sg-cloud-session:",TSP="sg-cloud-ts:",LS=window.localStorage;
const get=k=>{try{return LS.getItem(k)}catch(e){return null}};
const put=(k,v)=>{try{LS.setItem(k,v);return true}catch(e){return false}};
const del=k=>{try{LS.removeItem(k)}catch(e){}};
const norm=n=>String(n).trim().normalize("NFC").toLowerCase();
const E=(m,o)=>Object.assign(new Error(m),o||{});
let S=null,CUR=null,timer=0,pending=false,hooked=false;

async function api(path,o){o=o||{};
 const r=await fetch(API+path,{method:o.method||"GET",keepalive:!!o.keepalive,
  headers:Object.assign({apikey:KEY,"Content-Type":"application/json"},o.token?{Authorization:"Bearer "+o.token}:{},o.headers||{}),
  body:o.body?JSON.stringify(o.body):undefined});
 let j=null;try{j=await r.json()}catch(e){}
 if(!r.ok)throw E((j&&(j.msg||j.message||j.error_description||j.error))||("HTTP "+r.status),{status:r.status,code:j&&(j.error_code||j.code)});
 return j}

async function emailOf(pseudo){
 const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode("sg|"+norm(pseudo)));
 return"p"+Array.from(new Uint8Array(b).slice(0,20),x=>x.toString(16).padStart(2,"0")).join("")+"@"+DOM}

const ses=id=>{try{return JSON.parse(get(SESP+id)||"null")}catch(e){return null}};
const persist=()=>{if(S&&S.id)put(SESP+S.id,JSON.stringify({rt:S.rt,uid:S.uid,pseudo:S.pseudo}))};
const adopt=(j,pseudo,id)=>{S={id,rt:j.refresh_token,at:j.access_token,exp:Date.now()+(j.expires_in||3600)*1000,uid:j.user.id,pseudo}};

async function token(){
 if(!S)throw E("auth",{auth:true});
 if(Date.now()>S.exp-60000){let j;
  try{j=await api("/auth/v1/token?grant_type=refresh_token",{method:"POST",body:{refresh_token:S.rt}})}
  catch(e){if(e.status>=400&&e.status<500&&e.status!==429)e.auth=true;throw e}
  adopt(j,S.pseudo,S.id);persist()}
 return S.at}

async function push(key,id,ts,ka){
 const d=get(key);if(d==null)return;const at=await token();
 await api("/rest/v1/player_saves?on_conflict=user_id",{method:"POST",token:at,keepalive:!!ka&&d.length<60000,
  headers:{Prefer:"resolution=merge-duplicates,return=minimal"},
  body:[{user_id:S.uid,pseudo:String(S.pseudo||"joueur").slice(0,20),data:d,updated_at:new Date(ts||Date.now()).toISOString()}]})}

/* Compare local / serveur : la plus récente gagne (tolérance 1 s). */
async function reconcile(key,id){
 const at=await token();
 const rows=await api("/rest/v1/player_saves?select=data,updated_at&user_id=eq."+S.uid,{token:at});
 const row=rows&&rows[0],ldata=get(key),lts=+get(TSP+id)||0;
 if(row){const cts=Date.parse(row.updated_at)||0;
  if(!ldata||cts>lts+1000){put(key,row.data);put(TSP+id,String(cts));return"pulled"}
  if(lts>cts+1000){await push(key,id,lts);return"pushed"}
  return"same"}
 if(ldata){const ts=lts||Date.now();put(TSP+id,String(ts));await push(key,id,ts);return"pushed"}
 return"empty"}

function sched(){pending=true;clearTimeout(timer);timer=setTimeout(()=>flush(false),5000)}
async function flush(ka){
 if(!pending||!CUR||!S)return;clearTimeout(timer);pending=false;
 try{await push(CUR.key,CUR.id,+get(TSP+CUR.id)||Date.now(),ka)}
 catch(e){if(!(e&&e.auth)){pending=true;timer=setTimeout(()=>flush(false),30000)}}}

window.SGCloud={
 /* kind : "in" (connexion) ou "up" (création). Renvoie {id,name}. */
 async login(kind,pseudo,pw){
  if(!(window.crypto&&crypto.subtle))throw E("Le navigateur ne permet pas le compte en ligne (HTTPS requis).");
  const email=await emailOf(pseudo),id="cloud:"+norm(pseudo);let j;
  if(kind=="up"){j=await api("/auth/v1/signup",{method:"POST",body:{email,password:pw,data:{pseudo:pseudo.trim()}}});
   if(!j||!j.access_token)throw E("confirm",{code:"confirm"})}
  else j=await api("/auth/v1/token?grant_type=password",{method:"POST",body:{email,password:pw}});
  const name=((j.user&&j.user.user_metadata)||{}).pseudo||pseudo.trim();
  adopt(j,name,id);persist();return{id,name}},
 /* Synchronise avant le chargement du jeu. Renvoie "ok", "offline" (on joue en local) ou "auth" (reconnexion nécessaire). */
 async open(id,key){
  if(!S||S.id!==id){const s=ses(id);if(!s)return"auth";S={id,rt:s.rt,at:"",exp:0,uid:s.uid,pseudo:s.pseudo}}
  try{await reconcile(key,id);return"ok"}catch(e){return e&&e.auth?"auth":"offline"}},
 /* Active l'envoi automatique (à appeler une fois la clé de sauvegarde redirigée). */
 attach(id,key){CUR={id,key};
  if(hooked)return;hooked=true;
  const s=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k,v){const r=s.call(this,k,v);
   if(CUR&&this===LS&&k===LEG){try{s.call(LS,TSP+CUR.id,String(Date.now()))}catch(e){}sched()}
   return r};
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")flush(true)});
  addEventListener("pagehide",()=>flush(true))},
 flush,
 forget(id){del(SESP+id);del(TSP+id);if(S&&S.id===id)S=null},
 msg(e){const c=(e&&e.code)||"",m=(e&&e.message)||"";
  if(c=="invalid_credentials"||/invalid login/i.test(m))return"Pseudo ou mot de passe incorrect.";
  if(c=="user_already_exists"||/already registered/i.test(m))return"Ce pseudo est déjà pris.";
  if(c=="confirm")return"Compte créé, mais Supabase demande une confirmation par e-mail : désactive « Confirm email » (Authentication → Sign In / Providers → Email).";
  if(c=="weak_password")return"Mot de passe trop faible.";
  if(c=="email_not_confirmed")return"Ce compte n’est pas confirmé (réglage « Confirm email » de Supabase).";
  if(c=="over_request_rate_limit"||c=="over_email_send_rate_limit"||(e&&e.status==429))return"Trop d’essais, réessaie dans un moment.";
  if(e instanceof TypeError)return"Connexion impossible : vérifie ta connexion internet.";
  return"Erreur : "+m}
};
})();
