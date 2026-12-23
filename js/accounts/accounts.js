/* =====================================================================
   COMPTES — chargé en premier (voir index.html)
   Jeu EN LIGNE UNIQUEMENT : il faut un compte ☁️ (Supabase, voir cloud.js) pour jouer.
   La sauvegarde du jeu (clé « sakura-gacha ») est redirigée vers celle du compte connecté puis
   synchronisée avec le serveur. Le jeu (game.js & co) n'est chargé qu'après connexion.
   Les anciens comptes locaux (cet appareil seulement) sont supprimés sans import : purgeLocal() efface
   tous les comptes et sauvegardes locaux dès le chargement de la page.
   ===================================================================== */
(function(){
"use strict";
const T=window.SG_TEST?"-test":"";
const LEG="sakura-gacha",ACC="sg-accounts",AUTO="sg-auto"+T,SES="sg-session"+T,CLAIM="sg-legacy-claimed",PFX="sakura-gacha:save:";
const FILES=window.SG_LOAD_MANIFEST.game;
const LS=window.localStorage,SS=window.sessionStorage;
const sg=(s,k)=>{try{return s.getItem(k)}catch(e){return null}};
const ss=(s,k,v)=>{try{s.setItem(k,v);return true}catch(e){return false}};
const sr=(s,k)=>{try{s.removeItem(k)}catch(e){}};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const keyOf=id=>PFX+encodeURIComponent(id);
const accs=()=>{try{const o=JSON.parse(sg(LS,ACC)||"{}");return o&&typeof o=="object"?o:{}}catch(e){return{}}};
const putAccs=o=>ss(LS,ACC,JSON.stringify(o));

/* ---------- Anciens comptes locaux : suppression sèche (aucun import) ---------- */
function purgeLocal(){
 const o=accs();Object.keys(o).forEach(id=>{if(!o[id].cloud)delete o[id]});putAccs(o);
 try{const ks=[];for(let i=0;i<LS.length;i++)ks.push(LS.key(i));
  ks.forEach(k=>{if(k&&k.indexOf(PFX)==0){let id="";try{id=decodeURIComponent(k.slice(PFX.length))}catch(e){}if(id.indexOf("cloud:")!=0)sr(LS,k)}})}catch(e){}
 sr(LS,LEG);sr(LS,CLAIM)}

/* ---------- Redirection de la clé de sauvegarde du jeu vers le compte connecté ---------- */
function installShim(saveKey){
 const P=Storage.prototype,g=P.getItem,s=P.setItem,r=P.removeItem,m=(t,k)=>t===window.localStorage&&k===LEG?saveKey:k;
 P.getItem=function(k){return g.call(this,m(this,k))};
 P.setItem=function(k,v){return s.call(this,m(this,k),v)};
 P.removeItem=function(k){return r.call(this,m(this,k))}}

/* ---------- Démarrage du jeu ---------- */
function start(id,remember){
 const a=accs()[id];if(!a){showLogin();if(window.SGLoad)SGLoad.done(300);return}
 if(remember){ss(LS,AUTO,id);sr(SS,SES)}else{sr(LS,AUTO);ss(SS,SES,id)}
 window.SG_ACCOUNT={id,name:a.name};
 installShim(keyOf(id));
 if(window.SGCloud){SGCloud.attach(id,keyOf(id));SGCloud.admin()}
 const L=document.getElementById("sgl");if(L)L.remove();
 const LD=window.SGLoad;if(LD){LD.show();LD.set(.04,"Connexion…")}
 (function load(i){if(i>=FILES.length){
   const ready=window.SG_SKIN_ASSETS_READY||Promise.resolve();
   ready.catch(e=>console.error("[comptes] échec des ressources de skins :",e)).then(()=>loadPostLogin(0));
   return}
  if(LD)LD.set(.08+.75*(i/FILES.length),i<FILES.length*.3?"Chargement des cartes…":i<FILES.length*.7?"Chargement des combats…":"Presque prêt…");
  const s=document.createElement("script");s.src=FILES[i]+"?v="+encodeURIComponent(window.SG_LOAD_MANIFEST.cacheVersion||"1");
  s.onload=()=>load(i+1);s.onerror=()=>{console.error("[comptes] échec de chargement :",FILES[i]);load(i+1)};document.body.appendChild(s)})(0);
 function loadPostLogin(i){
  const files=window.SG_LOAD_MANIFEST.postLogin;
  if(i>=files.length){try{render()}catch(e){console.error("[comptes] rendu final impossible",e)}if(LD)LD.done(0);return}
  if(LD)LD.set(.83+.16*(i/files.length),"Chargement du profil et des fonctionnalités…");
  const f=files[i],s=document.createElement("script");
  s.src=f+"?v="+encodeURIComponent(window.SG_LOAD_MANIFEST.cacheVersion||"1");
  s.onload=()=>loadPostLogin(i+1);
  s.onerror=()=>{console.error("[comptes] échec de chargement :",f);loadPostLogin(i+1)};
  document.body.appendChild(s)
 }

}

/* Télécharge tous les fichiers du jeu en parallèle ; ils sont toujours exécutés un par un, dans l'ordre du manifeste. */
function preload(){
 const m=window.SG_LOAD_MANIFEST,v="?v="+encodeURIComponent(m.cacheVersion||"1");
 [...m.game,...m.skinAssets,...m.postLogin].forEach(f=>{const l=document.createElement("link");l.rel="preload";l.as="script";l.href=f+v;document.head.appendChild(l)})}

/* Point d'entrée : synchronise avec le serveur avant de charger le jeu. */
async function begin(id,remember){
 const a=accs()[id],LD=window.SGLoad;
 if(!a||!a.cloud||!window.SGCloud){showLogin();if(LD)LD.done(0);err("Le compte en ligne est indisponible.");return}
 if(LD){LD.show();LD.set(.04,"Synchronisation du compte en ligne…")}
 preload();
 const r=await SGCloud.open(id,keyOf(id));
 if(r=="auth"){if(LD)LD.done(0);onName=a.name;showLogin();err("Session expirée : reconnecte-toi.");return}
 start(id,remember)}

function logout(){sr(LS,AUTO);sr(SS,SES);let d=0;const go=()=>{if(!d){d=1;location.reload()}};
 if(window.SGCloud){setTimeout(go,2500);SGCloud.flush(false).then(go,go)}else go()}
/* Retire le compte de cet appareil (la sauvegarde en ligne est conservée). */
function remove(id,reload){const o=accs();delete o[id];putAccs(o);sr(LS,keyOf(id));if(window.SGCloud)SGCloud.forget(id);
 if(sg(LS,AUTO)==id)sr(LS,AUTO);if(sg(SS,SES)==id)sr(SS,SES);if(reload)location.reload()}
window.SGAccounts={logout,remove};

/* ---------- Écran de connexion (en ligne) ---------- */
const CSS=`#sgl{position:fixed;inset:0;z-index:9999;overflow:auto;display:flex;align-items:flex-start;justify-content:center;padding:max(18px,env(safe-area-inset-top)) 14px 24px;background:radial-gradient(circle at 50% 0,#3a1630,#14091a 70%);color:#fff;font-family:system-ui,sans-serif}
#sgl .sgb{width:100%;max-width:380px;margin-top:6vh;background:#ffffff12;border:1px solid #ffffff2a;border-radius:16px;padding:20px 18px;box-shadow:0 10px 40px #0008}
#sgl h1{margin:0 0 4px;font-size:26px;text-align:center}
#sgl p{margin:4px 0 10px;font-size:13px;opacity:.8;text-align:center}
#sgl input[type=text],#sgl input[type=password],#sgl select{width:100%;box-sizing:border-box;margin:5px 0;padding:11px 12px;border-radius:10px;border:1px solid #ffffff40;background:#00000055;color:#fff;font-size:16px}
#sgl select option{color:#000}
#sgl button{font:inherit;cursor:pointer;border:0;border-radius:10px;padding:11px 14px;background:#ff6fa8;color:#fff;font-weight:700;margin:4px 0}
#sgl button.sg2{background:#ffffff22;font-weight:500}
#sgl label{display:flex;gap:8px;align-items:center;font-size:13px;margin:8px 0;opacity:.9}
#sgl .sgi{font-size:12px;opacity:.75;margin:10px 0 2px}
#sgl .sge{color:#ffb3b3;font-size:13px;min-height:18px;text-align:center;margin:6px 0 0}`;
let busy=false,onName="";

function showLogin(){
 if(!document.getElementById("sgs")){const st=document.createElement("style");st.id="sgs";st.textContent=CSS;document.head.appendChild(st)}
 let L=document.getElementById("sgl");if(!L){L=document.createElement("div");L.id="sgl";document.body.appendChild(L)}
 let h=`<div class="sgb"><h1>🌸 Sakura Gacha</h1><p>☁️ Jeu en ligne : connecte-toi ou crée un compte pour jouer et retrouver ta collection sur tous tes appareils.</p>${window.SG_TEST?"<p><b>🧪 Version test</b> : les comptes sont séparés du jeu principal. La première fois, choisis « Créer un compte ».</p>":""}
<input id="sgn" type="text" maxlength="20" placeholder="Pseudo (2 à 20 caractères)" autocomplete="username" value="${esc(onName)}" onkeydown="if(event.key=='Enter')document.getElementById('sgp1').focus()">
<input id="sgp1" type="password" placeholder="Mot de passe (6 caractères minimum)" autocomplete="current-password" onkeydown="if(event.key=='Enter')SGL.online('in')">`;
 h+=`<label><input id="sgr" type="checkbox" checked> Rester connecté sur cet appareil</label>
<button onclick="SGL.online('in')" style="width:100%">Se connecter ▶</button>
<button class="sg2" style="width:100%" onclick="SGL.online('up')">Créer un compte</button>
<div class="sge" id="sge"></div></div>`;
 L.innerHTML=h;
 const f=document.getElementById("sgn");if(f&&!onName)f.focus()}

const err=t=>{const e=document.getElementById("sge");if(e)e.textContent=t};
window.SGL={
 /* kind = "in" (connexion) ou "up" (création). */
 async online(kind){if(busy)return;
  const name=((document.getElementById("sgn")||{}).value||"").trim().replace(/\s+/g," "),pw=(document.getElementById("sgp1")||{}).value||"";
  onName=name;
  if(name.length<2)return err("Le pseudo doit faire au moins 2 caractères.");
  if(pw.length<6)return err("Le mot de passe doit faire au moins 6 caractères.");
  if(!window.SGCloud)return err("Le compte en ligne est indisponible.");
  const rem=(document.getElementById("sgr")||{}).checked;
  busy=true;err("Connexion…");
  try{
   const r=await SGCloud.login(kind,name,pw),id=r.id,o=accs();
   if(!o[id]){o[id]={name:r.name,cloud:true,created:Date.now()};
    if(!putAccs(o)){busy=false;return err("Impossible d’enregistrer le compte (stockage du navigateur indisponible ?).")}}
   purgeLocal();
   await begin(id,rem)}
  catch(e){err(SGCloud.msg(e))}
  finally{busy=false}}
};

/* ---------- Démarrage ---------- */
purgeLocal();
const last=sg(SS,SES)||sg(LS,AUTO),A0=last&&accs()[last];
if(A0&&A0.cloud){begin(last,sg(LS,AUTO)==last)}else{showLogin();if(window.SGLoad)SGLoad.done(900)}
})();
