/* =====================================================================
   COMPTES — chargé en premier (voir index.html)
   Chaque joueur a son propre compte et sa propre sauvegarde, stockés dans le navigateur
   (localStorage) de l'appareil. Le jeu (game.js & co) n'est chargé qu'après connexion ;
   sa clé de sauvegarde « sakura-gacha » est redirigée vers celle du compte connecté.
   ⚠️ Pas de serveur : un compte n'existe que sur l'appareil/navigateur où il a été créé
   (pour changer d'appareil : bouton 💾 dans le jeu = code de sauvegarde à copier/coller).
   ===================================================================== */
(function(){
"use strict";
const LEG="sakura-gacha",ACC="sg-accounts",AUTO="sg-auto",SES="sg-session",CLAIM="sg-legacy-claimed",PFX="sakura-gacha:save:";
const FILES=["assets/audio/megumin-audio.js","assets/audio/frieren-audio.js","js/core/game.js","js/core/hush.js","js/items/booster-permanent.js","js/items/permanent-sr.js","js/items/permanent-r.js","js/items/permanent-ur.js","js/modes/tower100.js","js/core/balance.js","js/characters/frieren.js","js/core/descriptions.js","js/characters/frieren-fx.js","js/ui/filters.js","js/ui/presets.js","js/ui/skins.js","js/summons/frieren-summon.js","js/core/ultcharge.js","js/ui/music.js","js/ui/combat-ui.js","js/accounts/accounts-ui.js","js/characters/serie-fx.js","js/characters/aqua-fx.js","js/characters/rasengan-fx.js","js/characters/chidori-fx.js","js/characters/kuro.js","js/characters/krieg.js","js/characters/wapol.js","js/characters/octy.js","js/characters/solo.js","js/characters/solo-fx.js","js/items/permanent-kits.js","js/characters/sasuke-fx.js","js/characters/sasuke-punch-fx.js","js/items/permanent-fx.js","js/characters/naruto-fx.js","js/characters/naruto-aura-fx.js","js/characters/baggy-fx.js","js/characters/usopp.js","js/characters/alvida.js","js/characters/franky.js","js/characters/chopper.js","js/modes/raid.js","js/ui/icons.js","js/modes/daily.js","js/modes/freecombat.js","js/modes/dungeon-data.js","js/modes/dungeon.js","js/modes/dungeon-shop.js","js/items/items2.js","js/core/levels.js","js/core/stars.js","js/modes/leiheng.js","js/ui/cardmenu.js","js/ui/combatmenu.js","js/ui/sfx-combat.js","js/ui/transform-view.js","js/characters/miku.js","js/characters/teto.js","js/characters/yunyun-fx.js","js/characters/ginyu.js","js/characters/freezer.js","js/summons/shenron-summon.js","js/characters/nami.js","js/characters/byakuya.js","js/characters/goku.js","js/characters/lucci.js","js/characters/zoro.js","js/core/buffs.js","js/core/control-fix.js","js/ui/detail-menu.js","js/ui/anim-lock.js","js/ui/form-view.js","js/ui/camera.js","js/ui/battle-result.js"];
const LS=window.localStorage,SS=window.sessionStorage;
const sg=(s,k)=>{try{return s.getItem(k)}catch(e){return null}};
const ss=(s,k,v)=>{try{s.setItem(k,v);return true}catch(e){return false}};
const sr=(s,k)=>{try{s.removeItem(k)}catch(e){}};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const idOf=n=>n.trim().normalize("NFC").toLowerCase();
const keyOf=id=>PFX+encodeURIComponent(id);
const accs=()=>{try{const o=JSON.parse(sg(LS,ACC)||"{}");return o&&typeof o=="object"?o:{}}catch(e){return{}}};
const putAccs=o=>ss(LS,ACC,JSON.stringify(o));
const legacy=()=>sg(LS,LEG);
const hasLegacy=()=>!!legacy()&&sg(LS,CLAIM)!="1";

/* ---------- Mot de passe (facultatif) : empreinte salée, jamais le mot de passe en clair ---------- */
const hex=b=>Array.from(b,x=>x.toString(16).padStart(2,"0")).join("");
function weak(s){let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return(h>>>0).toString(16)}
async function hashPw(pw,salt,mode){
 if(mode!="f1"){try{const e=new TextEncoder(),k=await crypto.subtle.importKey("raw",e.encode(pw),"PBKDF2",false,["deriveBits"]),
  b=await crypto.subtle.deriveBits({name:"PBKDF2",salt:e.encode(salt),iterations:100000,hash:"SHA-256"},k,256);return"p1:"+hex(new Uint8Array(b))}catch(e){}}
 return"f1:"+weak(salt+"|"+pw)}
const modeOf=h=>(h||"").slice(0,2);
const newSalt=()=>{try{return hex(crypto.getRandomValues(new Uint8Array(12)))}catch(e){return Math.random().toString(36).slice(2)+Date.now().toString(36)}};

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
 const L=document.getElementById("sgl");if(L)L.remove();
 const LD=window.SGLoad;if(LD){LD.show();LD.set(.04,"Connexion…")}
 (function load(i){if(i>=FILES.length){if(LD)LD.done(700);return}
  if(LD)LD.set(.08+.9*(i/FILES.length),i<FILES.length*.3?"Chargement des cartes…":i<FILES.length*.7?"Chargement des combats…":"Presque prêt…");
  const s=document.createElement("script");s.src=FILES[i];
  s.onload=()=>load(i+1);s.onerror=()=>{console.error("[comptes] échec de chargement :",FILES[i]);load(i+1)};document.body.appendChild(s)})(0)}

function logout(){sr(LS,AUTO);sr(SS,SES);location.reload()}
function remove(id,reload){const o=accs();delete o[id];putAccs(o);sr(LS,keyOf(id));
 if(sg(LS,AUTO)==id)sr(LS,AUTO);if(sg(SS,SES)==id)sr(SS,SES);if(reload)location.reload()}
window.SGAccounts={logout,remove};

/* ---------- Écran de connexion ---------- */
const CSS=`#sgl{position:fixed;inset:0;z-index:9999;overflow:auto;display:flex;align-items:flex-start;justify-content:center;padding:max(18px,env(safe-area-inset-top)) 14px 24px;background:radial-gradient(circle at 50% 0,#3a1630,#14091a 70%);color:#fff;font-family:system-ui,sans-serif}
#sgl .sgb{width:100%;max-width:380px;margin-top:6vh;background:#ffffff12;border:1px solid #ffffff2a;border-radius:16px;padding:20px 18px;box-shadow:0 10px 40px #0008}
#sgl h1{margin:0 0 4px;font-size:26px;text-align:center}#sgl h2{margin:14px 0 8px;font-size:16px}
#sgl p{margin:4px 0 10px;font-size:13px;opacity:.8;text-align:center}
#sgl input[type=text],#sgl input[type=password]{width:100%;box-sizing:border-box;margin:5px 0;padding:11px 12px;border-radius:10px;border:1px solid #ffffff40;background:#00000055;color:#fff;font-size:16px}
#sgl button{font:inherit;cursor:pointer;border:0;border-radius:10px;padding:11px 14px;background:#ff6fa8;color:#fff;font-weight:700;margin:4px 0}
#sgl button.sg2{background:#ffffff22;font-weight:500}
#sgl .sgu{display:flex;gap:6px;align-items:center}#sgl .sgu button:first-child{flex:1;text-align:left;margin:3px 0}
#sgl .sgu .sgx{background:transparent;padding:8px;opacity:.7}
#sgl .sgu.on button:first-child{background:#ff6fa8}
#sgl label{display:flex;gap:8px;align-items:center;font-size:13px;margin:8px 0;opacity:.9}
#sgl .sge{color:#ffb3b3;font-size:13px;min-height:18px;text-align:center;margin:6px 0 0}
#sgl .sgf{margin-top:10px;padding-top:6px;border-top:1px solid #ffffff22}`;
let sel=null,mode="list",busy=false;

function showLogin(){
 if(!document.getElementById("sgs")){const st=document.createElement("style");st.id="sgs";st.textContent=CSS;document.head.appendChild(st)}
 let L=document.getElementById("sgl");if(!L){L=document.createElement("div");L.id="sgl";document.body.appendChild(L)}
 const o=accs(),ids=Object.keys(o).sort((a,b)=>o[a].name.localeCompare(o[b].name,"fr"));
 if(!ids.length)mode="new";else if(mode=="list"&&sel&&!o[sel])sel=null;
 let h=`<div class="sgb"><h1>🌸 Sakura Gacha</h1>`;
 if(mode=="list"){
  h+=`<p>Choisis ton compte pour retrouver ta collection.</p>`+ids.map(id=>`<div class="sgu${sel==id?" on":""}"><button onclick="SGL.pick('${encodeURIComponent(id)}')">👤 ${esc(o[id].name)}${o[id].hash?" 🔒":""}</button><button class="sgx" aria-label="Supprimer le compte" onclick="SGL.del('${encodeURIComponent(id)}')">🗑️</button></div>`).join("");
  if(sel&&o[sel]){h+=(o[sel].hash?`<input id="sgp" type="password" placeholder="Mot de passe" autocomplete="current-password" onkeydown="if(event.key=='Enter')SGL.login()">`:"")+`<label><input id="sgr" type="checkbox" checked> Rester connecté sur cet appareil</label><button onclick="SGL.login()" style="width:100%">Jouer ▶</button>`}
  h+=`<div class="sge" id="sge"></div><div class="sgf"><button class="sg2" style="width:100%" onclick="SGL.mode('new')">＋ Nouveau compte</button></div>`}
 else{
  h+=`<p>Crée ton compte : ta progression sera à toi.</p><input id="sgn" type="text" maxlength="20" placeholder="Pseudo (2 à 20 caractères)" autocomplete="username" onkeydown="if(event.key=='Enter')document.getElementById('sgp1').focus()"><input id="sgp1" type="password" placeholder="Mot de passe (facultatif)" autocomplete="new-password" onkeydown="if(event.key=='Enter')SGL.create()">`+
  (hasLegacy()?`<label><input id="sgc" type="checkbox" checked> Reprendre la sauvegarde déjà présente sur cet appareil (cartes, 💎…)</label>`:"")+
  `<label><input id="sgr" type="checkbox" checked> Rester connecté sur cet appareil</label><button onclick="SGL.create()" style="width:100%">Créer et jouer ▶</button><div class="sge" id="sge"></div>`+
  (ids.length?`<div class="sgf"><button class="sg2" style="width:100%" onclick="SGL.mode('list')">← Comptes existants</button></div>`:"")}
 h+=`<p style="font-size:11px;opacity:.55;margin-top:14px">Les comptes sont enregistrés sur cet appareil, dans ce navigateur. Pour jouer ailleurs, utilise le code de sauvegarde 💾 dans le jeu.</p></div>`;
 L.innerHTML=h;
 const f=document.getElementById(mode=="new"?"sgn":"sgp");if(f&&mode=="new")f.focus()}

const err=t=>{const e=document.getElementById("sge");if(e)e.textContent=t};
window.SGL={
 mode(m){mode=m;sel=null;showLogin()},
 pick(eid){sel=decodeURIComponent(eid);showLogin();const p=document.getElementById("sgp");if(p)p.focus()},
 async login(){if(busy||!sel)return;const a=accs()[sel];if(!a)return showLogin();
  const rem=(document.getElementById("sgr")||{}).checked;
  if(a.hash){busy=true;const pw=(document.getElementById("sgp")||{}).value||"",h=await hashPw(pw,a.salt,modeOf(a.hash));busy=false;
   if(h!==a.hash){err("Mot de passe incorrect.");return}}
  start(sel,rem)},
 async create(){if(busy)return;const name=((document.getElementById("sgn")||{}).value||"").trim().replace(/\s+/g," "),pw=(document.getElementById("sgp1")||{}).value||"";
  if(name.length<2)return err("Le pseudo doit faire au moins 2 caractères.");
  const id=idOf(name),o=accs();if(o[id])return err("Ce pseudo est déjà pris sur cet appareil.");
  busy=true;const salt=newSalt(),hash=pw?await hashPw(pw,salt,""):null;busy=false;
  o[id]={name,salt,hash,created:Date.now()};
  const cl=document.getElementById("sgc");
  if(cl&&cl.checked&&hasLegacy()){const v=legacy();if(v&&ss(LS,keyOf(id),v))ss(LS,CLAIM,"1")}
  if(!putAccs(o))return err("Impossible d’enregistrer le compte (stockage du navigateur indisponible ?).");
  start(id,(document.getElementById("sgr")||{}).checked)},
 async del(eid){const id=decodeURIComponent(eid),a=accs()[id];if(!a)return;
  if(a.hash){const pw=prompt("Mot de passe du compte « "+a.name+" » pour le supprimer :");if(pw==null)return;
   if(await hashPw(pw,a.salt,modeOf(a.hash))!==a.hash){err("Mot de passe incorrect.");return}}
  if(!confirm("Supprimer définitivement le compte « "+a.name+" » et sa sauvegarde de cet appareil ?"))return;
  remove(id);if(sel==id)sel=null;showLogin()}
};

/* ---------- Démarrage ---------- */
const last=sg(SS,SES)||sg(LS,AUTO);
if(last&&accs()[last]){const rem=sg(LS,AUTO)==last;start(last,rem)}else{showLogin();if(window.SGLoad)SGLoad.done(900)}
})();
