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
/* Version /test/ : ses propres comptes (donc sa propre sauvegarde, son portefeuille et son Battle Pass côté serveur),
   pour ne jamais toucher à la progression du jeu principal, qui est sur la même adresse. */
const TEST=/\/test(\/|$)/.test(location.pathname);window.SG_TEST=TEST;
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
 const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode((TEST?"sg-test|":"sg|")+norm(pseudo)));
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
 if(TEST){   /* la sauvegarde passe par sg_save : le serveur vérifie chaque gain avant de l'enregistrer */
  let data;try{data=JSON.parse(d)}catch(e){return}
  const r=await api("/rest/v1/rpc/sg_save",{method:"POST",token:at,keepalive:!!ka&&d.length<60000,body:{p_data:data}});
  if(r&&r.clip)console.warn("[sauvegarde serveur] certains gains dépassent les limites et n'ont pas été enregistrés");
  put(TSP+id+":srv",String(ts||Date.now()));return}
 await api("/rest/v1/player_saves?on_conflict=user_id",{method:"POST",token:at,keepalive:!!ka&&d.length<60000,
  headers:{Prefer:"resolution=merge-duplicates,return=minimal"},
  body:[{user_id:S.uid,pseudo:String(S.pseudo||"joueur").slice(0,20),data:d,updated_at:new Date(ts||Date.now()).toISOString()}]})}

/* Compare local / serveur : la plus récente gagne (tolérance 1 s). */
async function reconcile(key,id){
 const at=await token();
 if(TEST){   /* version test : le serveur fait foi. On envoie d'abord ce qui n'est pas encore parti, puis on reprend sa version. */
  const lts=+get(TSP+id)||0;
  if(get(key)!=null&&lts>(+get(TSP+id+":srv")||0))await push(key,id,lts);
  const r=await rpc("sg_load");
  if(r&&r.data){put(key,JSON.stringify(r.data));const now=String(Date.now());put(TSP+id,now);put(TSP+id+":srv",now);return"pulled"}
  return"empty"}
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

/* ---------- Administration ----------
   Le statut admin vit UNIQUEMENT côté serveur (table public.admins). Les fonctions SQL
   admin_list_players / admin_delete_player refusent tout appel d'un non-admin ; ce panneau n'est qu'une façade. */
function setAdmin(){if(window.SG_ADMIN===true)return;window.SG_ADMIN=true;try{window.dispatchEvent(new Event("sg-admin"))}catch(e){}}
async function rpc(fn,args){const at=await token();return api("/rest/v1/rpc/"+fn,{method:"POST",token:at,body:args||{}})}
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const fmt=t=>{try{return t?new Date(t).toLocaleString("fr-FR"):"—"}catch(e){return"—"}};
function panel(){
 const old=document.getElementById("sgadm");if(old)old.remove();
 const P=document.createElement("div");P.id="sgadm";
 P.style.cssText="position:fixed;inset:0;z-index:10001;overflow:auto;background:#000c;color:#fff;font-family:system-ui,sans-serif;padding:14px";
 document.body.appendChild(P);
 const box=h=>{P.innerHTML=`<div style="max-width:560px;margin:4vh auto;background:#1c1226;border:1px solid #ffffff33;border-radius:14px;padding:16px">${h}</div>`};
 const btn="font:inherit;cursor:pointer;border:0;border-radius:8px;padding:8px 12px;background:#ff6fa8;color:#fff;font-weight:700;margin:4px 4px 4px 0";
 const close=()=>{P.remove();if(location.hash=="#admin")history.replaceState(null,"",location.pathname+location.search)};
 async function render(){
  box("<p>Chargement…</p>");
  let adm=false;try{adm=(await rpc("is_admin"))===true;if(adm)setAdmin()}catch(e){console.error("[admin] vérification is_admin impossible",e);box(`<p>${esc(SGCloud.msg(e))}</p><button id="sgax" style="${btn}">Fermer</button>`);P.querySelector("#sgax").onclick=close;return}
  if(!adm){
   box(`<h3 style="margin:0 0 8px">🛡️ Administration</h3><p style="opacity:.8;font-size:13px">Entre la clé admin pour activer les droits sur ce compte.</p><input id="sgak" type="password" autocomplete="off" placeholder="Clé admin" style="width:100%;box-sizing:border-box;padding:10px;border-radius:8px;border:1px solid #ffffff40;background:#00000055;color:#fff;font-size:15px"><div><button id="sgago" style="${btn}">Valider</button><button id="sgax" style="${btn};background:#ffffff22">Fermer</button></div><div id="sgam" style="color:#ffb3b3;font-size:13px;min-height:18px"></div>`);
   P.querySelector("#sgax").onclick=close;
   P.querySelector("#sgago").onclick=async()=>{const m=P.querySelector("#sgam");m.textContent="Vérification…";
    try{const ok=await rpc("claim_admin",{k:P.querySelector("#sgak").value});if(ok===true){setAdmin();addBtn();render()}else m.textContent="Clé invalide."}catch(e){console.error("[admin] claim_admin impossible",e);m.textContent=SGCloud.msg(e)}};
   return}
  let rows=[];try{rows=await rpc("admin_list_players")||[]}catch(e){box(`<p>${esc(SGCloud.msg(e))}</p><button id="sgax" style="${btn}">Fermer</button>`);P.querySelector("#sgax").onclick=close;return}
  box(`<h3 style="margin:0 0 8px">🛡️ Joueurs (${rows.length})</h3>`+
   (rows.length?rows.map(r=>`<div style="display:flex;gap:8px;align-items:center;padding:7px 0;border-top:1px solid #ffffff22"><div style="flex:1;min-width:0"><b>${esc(r.pseudo)}</b>${r.is_admin?" 🛡️":""}<div style="font-size:11px;opacity:.65">créé ${fmt(r.created_at)} · sauvegarde ${fmt(r.updated_at)} · ${Math.round((r.save_size||0)/1024)} Ko</div></div>${r.is_admin?"":`<button data-del="${esc(r.user_id)}" data-name="${esc(r.pseudo)}" style="${btn};background:#c0344f">Supprimer</button>`}</div>`).join(""):"<p>Aucun joueur.</p>")+
   `<div style="margin-top:10px"><button id="sgar" style="${btn};background:#ffffff22">Actualiser</button><button id="sgax" style="${btn};background:#ffffff22">Fermer</button></div><div id="sgam" style="color:#ffb3b3;font-size:13px;min-height:18px"></div>`);
  P.querySelector("#sgax").onclick=close;P.querySelector("#sgar").onclick=render;
  P.querySelectorAll("[data-del]").forEach(b=>b.onclick=async()=>{
   if(!confirm("Supprimer définitivement le compte « "+b.dataset.name+" » et sa sauvegarde ?"))return;
   try{await rpc("admin_delete_player",{target:b.dataset.del});render()}catch(e){P.querySelector("#sgam").textContent=SGCloud.msg(e)}})}
 render()}
function addBtn(){if(document.getElementById("sgadb"))return;
 const b=document.createElement("button");b.id="sgadb";b.textContent="🛡️";b.title="Administration";
 b.style.cssText="position:fixed;left:8px;bottom:8px;z-index:9000;width:34px;height:34px;border-radius:50%;border:1px solid #ffffff55;background:#1c1226cc;color:#fff;font-size:16px;cursor:pointer;opacity:.7";
 b.onclick=panel;document.body.appendChild(b)}
let adminInitStarted=false;
async function adminInit(){
 if(adminInitStarted)return;adminInitStarted=true;
 let lastError=null;
 for(let attempt=0;attempt<3;attempt++){
  try{if((await rpc("is_admin"))===true){setAdmin();addBtn();lastError=null;break}}
  catch(e){lastError=e;console.error("[admin] vérification is_admin (tentative "+(attempt+1)+"/3) impossible",e)}
  if(attempt<2)await new Promise(resolve=>setTimeout(resolve,1000*(attempt+1)));
 }
 if(lastError)console.warn("[admin] statut non confirmé après 3 tentatives; les droits serveur restent inchangés.");
 if(location.hash=="#admin")panel();
 addEventListener("hashchange",()=>{if(location.hash=="#admin")panel()})}

window.SGCloud={
 admin:adminInit,
 /* kind : "in" (connexion) ou "up" (création). Renvoie {id,name}. */
 async login(kind,pseudo,pw){
  if(!(window.crypto&&crypto.subtle))throw E("Le navigateur ne permet pas le compte en ligne (HTTPS requis).");
  const email=await emailOf(pseudo),id=(TEST?"cloud:test:":"cloud:")+norm(pseudo);let j;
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
 flush,rpc,async select(q){return api("/rest/v1/"+q,{token:await token()})},session:()=>S?{uid:S.uid,pseudo:S.pseudo}:null,token,isAdmin:()=>window.SG_ADMIN===true,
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
