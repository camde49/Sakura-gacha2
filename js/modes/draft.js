/* =====================================================================
   MODE DRAFT — interface + synchronisation (accès : Combat → Combat en ligne → carte « DRAFT »)
   Mode INDÉPENDANT : aucun classement, aucun ELO, aucune récompense, aucune file d'attente. Base du futur Ranked.
   · Règles : js/modes/draft-core.js (pur) = miroir de supabase/migrations/20261221000100_sg_draft.sql (le SERVEUR fait autorité :
     tour, phase, doublons, preban, ANTI-BAN, délais, déconnexions). Ici : affichage + envoi d'intentions (sg_draft_act).
   · Synchronisation : sondage du serveur (~0,8 s) ; chaque sondage sert aussi de « battement » (60 s sans nouvelles = draft annulé) et
     déclenche les délais côté serveur (coup automatique, 3 délais manqués = annulé).
   · Fin : les équipes validées (4 + 4) sont transmises au combat en ligne existant via OL.draftStart (js/modes/online.js).
   CONNEXION AU FUTUR RANKED : un matchmaking n'aura qu'à créer/joindre un draft (sg_draft_create / sg_draft_join) puis appeler
   SGDRAFT.attach(draftId) ; le point de sortie est SGDRAFT.handoff (remplaçable) — ex. pour enregistrer un résultat classé.
   ===================================================================== */
(function(){
"use strict";
const C=window.SG_DRAFT_CORE;
if(!C){console.error("[draft] draft-core.js absent : module non activé");return}
const guard=(f,d)=>{try{return f()}catch(e){return d}};
const esc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const cardOf=n=>guard(()=>POOL.find(c=>c.n==n),null);
const rcol=r=>{const x=guard(()=>R[r],null)||{c:"#9aa3b2"};return x.p||x.c};
const art=n=>{const a=guard(()=>acl(n,0),"");if(a)return`<i class="ca ${a}"></i>`;const c=cardOf(n)||{};return`<i class="em">${c.e||"❔"}</i>`};
const LSK="sg-draft-id",POLL=800,HANDOFF_MS=4500;
const STAGE={preban:"PREBAN",select:"SÉLECTION",ban:"BAN",done:"COMBAT"};
const ORDER=["preban","select","ban","done"];
const sfx=n=>guard(()=>window.sfx&&sfx(n));
const store={get:()=>guard(()=>localStorage.getItem(LSK)),set:v=>guard(()=>v?localStorage.setItem(LSK,v):localStorage.removeItem(LSK))};

/* ---------- État local ---------- */
const V={open:false,screen:"home",d:null,prev:null,off:0,sel:null,q:"",busy:false,err:"",join:"",poll:0,fx:null,handed:false,hand:0,id:null,title:null};
let root=null;
const sess=()=>guard(()=>SGCloud.session(),null);
const rpc=(fn,a)=>SGCloud.rpc(fn,a);
const errMsg=e=>{const m=String((e&&e.message)||e||"");return C.ERR[m]||(/Failed to fetch|NetworkError|injoignable/i.test(m)?"Serveur injoignable (es-tu hors ligne ?).":(e&&e.auth)?"Session expirée : reconnecte-toi.":/function .* does not exist|PGRST202/i.test(m)?"Le serveur Draft n'est pas encore installé (migration SQL à appliquer).":m||"Erreur inconnue.")};
const myPool=()=>guard(()=>POOL.filter(c=>S.col[c.n]>0).map(c=>c.n),[]);

/* ---------- Profils (pseudo + icône) ---------- */
function iconOf(side){
 const me=V.d&&V.d.me==side,pl=V.d&&V.d.players[side]||{};
 let ic=null;
 if(me)ic=guard(()=>SGPROF.ic(),null);
 else if(pl.icon)ic=guard(()=>SGCUS.icons.find(i=>i.id==pl.icon),null);
 const bg=ic&&ic.bg||"linear-gradient(135deg,#3b4a6b,#1c2236)",g=ic?(ic.g!==undefined?ic.g:"👤"):"👤";
 return`<span class="dr-ic" style="background:${bg}">${esc(g)}</span>`}
const nameOf=side=>esc((V.d&&V.d.players[side]&&V.d.players[side].name)||"…");

/* ---------- Réseau ---------- */
async function fetchNow(){
 if(!V.id)return;
 try{const d=await rpc("sg_draft_get",{p_id:V.id});apply(d)}
 catch(e){const m=String((e&&e.message)||"");if(m=="notfound"||m=="forbidden"){store.set(null);V.id=null;V.d=null;V.screen="home";V.err=errMsg(e);draw()}else if(V.screen!="home"){/* erreur réseau passagère : on réessaie */}}}
function loop(){
 clearTimeout(V.poll);if(!V.open)return;
 V.poll=setTimeout(async()=>{
  if(V.open&&V.id&&V.screen!="home"&&!V.handed){await fetchNow()}
  else if(V.open&&V.handed)watchCombat();
  loop()},POLL)}
function watchCombat(){
 const st=guard(()=>OL.draftState(),null);
 if(st&&(st.hasB||st.view=="starting"))close(true)}

function apply(d){
 if(!d||(V.d&&d.rev<V.d.rev))return;
 V.off=d.now-Date.now();
 const changed=!V.d||d.rev!==V.d.rev||d.status!==V.d.status;
 V.prev=V.d;V.d=d;
 V.screen=d.status=="waiting"?"wait":d.status=="active"?"play":d.status=="done"?"play":"ended";
 if(changed){V.fx=diff(V.prev,d);if(V.prev&&V.prev.state&&d.state&&V.prev.state.phase!=d.state.phase)V.sel=null;
  if(V.prev&&V.prev.state&&d.state&&(V.prev.state.turn!==d.state.turn||V.prev.state.phase!=d.state.phase))V.sel=null;
  draw()}
 if(d.status=="done"&&!V.handed){V.handed=true;store.set(null);V.hand=setTimeout(()=>SGDRAFT.handoff(d),HANDOFF_MS)}
 if(d.status=="cancelled"||d.status=="ended")store.set(null)}

/* Nouveautés depuis le dernier état (pour les animations) */
function diff(a,b){
 const fx={pick:{},ban:{},pre:{},anti:0,phase:null};
 const sa=a&&a.state,sb=b&&b.state;if(!sb)return fx;
 if(!sa||sa.phase!=sb.phase)fx.phase=sb.phase;
 for(const p of[1,2]){
  const na=sa?sa.picks[p].length:0;
  for(let i=na;i<sb.picks[p].length;i++){fx.pick[p+":"+i]=1;if(i==C.ANTI)fx.anti=p}
  const pa=sa?sa.pre[p]:null,pb=sb.pre[p];if(pb&&pb!==true&&pb!==pa)fx.pre[pb]=1;
  if(sb.ban[p]&&(!sa||sa.ban[p]!==sb.ban[p]))fx.ban[sb.ban[p]]=1}
 return fx}

/* ---------- Actions ---------- */
async function create(){
 if(V.busy)return;
 if(!sess()){V.err=C.ERR.auth;return draw()}
 const pool=myPool();if(pool.length<C.MIN_POOL){V.err=C.ERR.pool;return draw()}
 V.busy=true;V.err="";draw();
 try{const d=await rpc("sg_draft_create",{p_pool:pool});attach(d)}
 catch(e){V.err=errMsg(e)}
 V.busy=false;draw()}
async function join(){
 if(V.busy)return;
 const code=(V.join||"").toUpperCase().replace(/[^A-Z0-9]/g,"");
 if(code.length!=6){V.err="Entre un code de 6 caractères.";return draw()}
 if(!sess()){V.err=C.ERR.auth;return draw()}
 const pool=myPool();if(pool.length<C.MIN_POOL){V.err=C.ERR.pool;return draw()}
 V.busy=true;V.err="";draw();
 try{const d=await rpc("sg_draft_join",{p_code:code,p_pool:pool});attach(d)}
 catch(e){V.err=errMsg(e)}
 V.busy=false;draw()}
function attach(d){
 if(typeof d=="string"){V.id=d;V.d=null;V.prev=null;V.handed=false;store.set(d);V.screen="wait";V.open||open();loop();return fetchNow()}
 V.id=d.id;V.d=null;V.prev=null;V.handed=false;store.set(d.id);apply(d);loop()}
async function act(card){
 if(!V.d||V.busy||!card)return;
 const s=V.d.state,p=V.d.me,t=s.phase=="preban"?"preban":s.phase=="select"?"pick":"ban";
 V.busy=true;draw();sfx("click");
 try{apply(await rpc("sg_draft_act",{p_id:V.id,p_act:{t,card},p_rev:V.d.rev}));V.err=""}
 catch(e){V.err=errMsg(e);if(String(e&&e.message)=="stale")fetchNow()}
 V.busy=false;V.sel=null;draw()}
async function leave(){
 const id=V.id;V.id=null;store.set(null);V.d=null;V.prev=null;V.screen="home";V.handed=false;clearTimeout(V.hand);draw();
 if(id)guard(()=>rpc("sg_draft_leave",{p_id:id}).catch(()=>{}))}

/* Transmission des équipes validées au système de combat existant (point d'ancrage du futur Ranked) */
async function handoff(d){
 try{
  const f=d.state.final,me=d.me;
  if(!f||f[1].length!=4||f[2].length!=4)throw new Error("Équipes finales invalides.");
  const used=new Set([...f[1],...f[2]]);
  if([d.state.pre[1],d.state.pre[2],d.state.ban[1],d.state.ban[2]].some(x=>used.has(x)&&(f[1].includes(x)||f[2].includes(x))))throw new Error("Un personnage banni est présent dans les équipes.");
  await OL.draftStart({code:d.code,role:me==1?"host":"guest",mine:f[me],foe:f[C.opp(me)]});
  V.title="⚔️ Combat en cours…";draw()}
 catch(e){V.handed=false;V.err=errMsg(e)+" ";V.screen="fail";draw()}}

/* ---------- Rendu ---------- */
function tile(n,o){
 o=o||{};const c=cardOf(n)||{};
 return`<div class="dr-t ${o.cls||""}" style="--rc:${rcol(c.r)}" data-n="${esc(n)}" ${o.on?`onclick="SGDRAFT.sel(this.dataset.n)"`:""}>
  <div class="dr-art">${art(n)}</div><b>${esc(n)}</b>${c.r?`<small>${esc(c.r)}</small>`:""}${o.tag?`<u>${o.tag}</u>`:""}</div>`}

function slotsRow(side){
 const s=V.d.state,fx=V.fx||{pick:{},ban:{},pre:{}},o=C.opp(side),pk=s.picks[side],cur=s.phase=="select"&&s.turn===side?pk.length:-1;
 const bannedHere=s.ban[o],preHere=s.pre[o];
 let h=`<div class="dr-pre">${preHere&&preHere!==true?`<div class="dr-s pb ${fx.pre[preHere]?"fxban":""}">${art(preHere)}<em>🚫</em><small>PREBAN</small></div>`:`<div class="dr-s pb empty"><em>${s.phase=="preban"?(preHere?"🔒":"…"):"—"}</em><small>PREBAN</small></div>`}</div>`;
 for(let i=0;i<C.SLOTS;i++){
  const n=pk[i],anti=i===C.ANTI,isB=n&&n===bannedHere,cls=["dr-s",anti?"anti":"",n?"full":"",i===cur?"next":"",fx.pick[side+":"+i]?(anti?"fxanti":"fxpick"):"",isB?"banned "+(fx.ban[n]?"fxban":""):""].join(" ");
  h+=`<div class="${cls}" style="${n?`--rc:${rcol((cardOf(n)||{}).r)}`:""}">${n?`<div class="dr-art">${art(n)}</div><b>${esc(n)}</b>`:`<span class="no">${i+1}</span>`}
   ${anti?`<div class="shield"><span>🛡️</span><strong>ANTI-BAN</strong></div>`:""}${isB?`<div class="x">✖</div>`:""}</div>`}
 return h}

function playerBar(side){
 const s=V.d.state,me=V.d.me==side;
 const act=V.d.status=="active"&&s&&C.pending(s).includes(side);
 return`<div class="dr-pl p${side} ${act?"turn":""}">${iconOf(side)}<div><b>${nameOf(side)}</b><small>${me?"TOI":"ADVERSAIRE"} · J${side}</small></div>${act?`<em>${me?"À TOI !":"RÉFLÉCHIT…"}</em>`:""}</div>`}

function stepsBar(s){
 if(s.phase=="preban"||s.phase=="done"||!s.phase)return"";
 return`<div class="dr-steps">${C.SEQ_P.map((p,i)=>`<span class="p${p} ${s.phase=="select"&&i===s.si?"on":(s.phase!="select"||i<s.si?"done":"")}">J${p}×${C.SEQ_N[i]}</span>`).join("")}</div>`}

function infoLine(s){
 const me=V.d.me,pend=C.pending(s);
 if(V.d.status=="done")return"Équipes validées. Le combat va commencer…";
 if(s.phase=="preban")return pend.includes(me)?"Choisis 1 personnage de la collection adverse à PREBAN":`Preban validé · en attente de ${nameOf(C.opp(me))}…`;
 if(s.phase=="select"){
  if(s.turn!==me)return`${nameOf(s.turn)} choisit ${s.left} personnage${s.left>1?"s":""}…`;
  const slot=s.picks[me].length;
  return`À toi : encore ${s.left} personnage${s.left>1?"s":""} · emplacement ${slot+1}${slot===C.ANTI?" — ANTI-BAN 🛡️":""}`}
 if(s.phase=="ban")return s.turn===me?"Bannis 1 personnage adverse (🛡️ ANTI-BAN impossible)":`${nameOf(s.turn)} choisit son ban…`;
 return""}

function panel(s){
 const me=V.d.me,o=C.opp(me),mine=C.pending(s).includes(me)&&V.d.status=="active"&&!V.busy;
 let items=[],note="";
 if(s.phase=="preban"){
  items=s.pool[o].map(n=>({n,ok:mine&&s.pre[me]===null&&true,tag:""}));note=`Collection de ${nameOf(o)} · ${items.length} personnages`}
 else if(s.phase=="select"){
  const av=new Set(C.avail(s,me));
  items=s.pool[me].map(n=>{const pre=s.pre[o]===n,got=s.picks[me].includes(n);return{n,ok:mine&&av.has(n),tag:pre?"🚫 PREBAN":got?"✔ PRIS":"",dim:!av.has(n)}});
  note=`Ta collection · ${av.size} disponibles`}
 else if(s.phase=="ban"){
  items=s.picks[o].map((n,i)=>({n,ok:mine&&i!==C.ANTI,tag:i===C.ANTI?"🛡️ ANTI-BAN":"",dim:i===C.ANTI}));note=`Équipe de ${nameOf(o)} — choisis le ban`}
 else return"";
 const q=norm(V.q);
 const rows=items.map(x=>tile(x.n,{on:x.ok,tag:x.tag,cls:[x.ok?"ok":"",x.dim||!x.ok&&s.phase!="preban"?"dim":"",V.sel===x.n?"sel":"",q&&!norm(x.n).includes(q)?"hide":"",s.phase=="ban"?"big":""].join(" ")})).join("");
 const can=mine&&V.sel;
 const label=s.phase=="preban"?"🚫 PREBAN":s.phase=="select"?"✔ SÉLECTIONNER":"⛔ BANNIR";
 return`<div class="dr-panel"><div class="dr-pn"><span>${note}</span>${s.phase!="ban"?`<input id="drq" placeholder="Rechercher…" value="${esc(V.q)}" oninput="SGDRAFT.search(this.value)">`:""}</div>
  <div class="dr-grid ${s.phase=="ban"?"ban":""}">${rows||`<p class="dr-hint">Aucun personnage.</p>`}</div>
  <button class="dr-go ${s.phase}" id="drgo" ${can?"":"disabled"} onclick="SGDRAFT.ok()">${V.busy?"…":can?label+" · "+esc(V.sel):mine?"Choisis un personnage":"⏳ Patiente…"}</button></div>`}

function finalView(s){
 const f=s.final;if(!f)return"";
 const col=p=>`<div class="dr-fc p${p}"><h4>${nameOf(p)}</h4><div>${f[p].map(n=>tile(n,{cls:"big"})).join("")}</div></div>`;
 return`<div class="dr-final">${col(1)}<span class="dr-vs">VS</span>${col(2)}</div>`}

function timerHTML(){
 const d=V.d;if(!d||!d.deadline||d.status!="active")return`<div class="dr-tm"><i style="width:0"></i><span></span></div>`;
 return`<div class="dr-tm"><i id="drtb"></i><span id="drtt"></span></div>`}
function tick(){
 const d=V.d;if(!V.open||!d||!d.deadline||d.status!="active")return;
 const left=Math.max(0,d.deadline-(Date.now()+V.off)),tot=C.SECS[d.state.phase]*1000,b=document.getElementById("drtb"),t=document.getElementById("drtt");
 if(b)b.style.width=Math.min(100,left/tot*100)+"%";if(t){t.textContent=Math.ceil(left/1000)+"s";t.className=left<8000?"low":""}}
setInterval(tick,250);

function homeView(){
 const ok=!!sess();
 return`<div class="dr-card"><div class="dr-logo">DRAFT</div><p class="dr-sub">Preban · Sélection · Ban — puis combat 4 contre 4.<br><small>Mode de test indépendant : aucun classement, aucune récompense.</small></p>
 ${!ok?`<div class="dr-msg">Connecte-toi à ton compte en ligne pour jouer au Draft.</div>`:""}
 ${V.err?`<div class="dr-msg">${esc(V.err)}</div>`:""}
 <button class="dr-go select" ${V.busy||!ok?"disabled":""} onclick="SGDRAFT.create()">${V.busy?"Connexion…":"➕ Créer un Draft"}</button>
 <div class="dr-or">ou rejoindre</div>
 <div class="dr-jn"><input id="drj" maxlength="6" placeholder="CODE" autocomplete="off" value="${esc(V.join)}" oninput="SGDRAFT.code(this.value)" onkeydown="if(event.key=='Enter')SGDRAFT.join()"><button ${V.busy||!ok?"disabled":""} onclick="SGDRAFT.join()">Rejoindre ▶</button></div>
 <p class="dr-hint">Il faut au moins ${C.MIN_POOL} personnages différents dans ta collection.</p>
 <button class="dr-go alt" onclick="SGDRAFT.close()">Fermer</button></div>`}

function waitView(){
 return`<div class="dr-card"><div class="dr-logo sm">DRAFT</div><p class="dr-sub">Donne ce code à ton adversaire</p>
 <div class="dr-code"><b>${esc(V.d.code)}</b><button onclick="SGDRAFT.copy()">📋</button></div>
 <div class="dr-pulse">En attente d’un joueur…</div>${V.err?`<div class="dr-msg">${esc(V.err)}</div>`:""}
 <button class="dr-go alt" onclick="SGDRAFT.leave()">Annuler</button></div>`}

function endedView(){
 const r=String(V.d.reason||""),k=r.split(":"),who=k[1]?nameOf(+k[1]):"";
 const m=k[0]=="disconnect"?`${who} s’est déconnecté.`:k[0]=="timeout"?`${who} n’a pas joué (3 délais dépassés).`:k[0]=="left"?`${who} a quitté le Draft.`:k[0]=="expired"?"Personne n’a rejoint : le Draft a expiré.":k[0]=="replaced"?"Ce Draft a été remplacé par un autre.":"Le Draft a été annulé.";
 return`<div class="dr-card"><div class="dr-logo sm bad">DRAFT ANNULÉ</div><p class="dr-sub">${m}</p><button class="dr-go select" onclick="SGDRAFT.leave()">Retour</button></div>`}

function failView(){
 return`<div class="dr-card"><div class="dr-logo sm bad">COMBAT</div><div class="dr-msg">${esc(V.err)}</div><button class="dr-go select" onclick="SGDRAFT.retry()">Réessayer</button><button class="dr-go alt" onclick="SGDRAFT.leave()">Quitter</button></div>`}

function playView(){
 const d=V.d,s=d.state,fx=V.fx||{},ph=s.phase;
 const stage=ORDER.map(k=>`<span class="${k==ph?"on":ORDER.indexOf(k)<ORDER.indexOf(ph)?"past":""}">${STAGE[k]}</span>`).join("<i>›</i>");
 return`<div class="dr-top"><div class="dr-stage" data-ph="${ph}"><h2>${V.title||STAGE[ph]}</h2><nav>${stage}</nav></div>${timerHTML()}</div>
 <div class="dr-pls">${playerBar(1)}<span class="dr-vs">VS</span>${playerBar(2)}</div>
 <div class="dr-info">${esc(V.title?"":"")}${infoLine(s)}</div>${stepsBar(s)}
 ${ph=="done"?finalView(s):`<div class="dr-rows"><div class="dr-row p1">${slotsRow(1)}</div><div class="dr-row p2">${slotsRow(2)}</div></div>`}
 ${V.err?`<div class="dr-msg">${esc(V.err)}</div>`:""}
 ${panel(s)}
 <div class="dr-foot"><button class="dr-go alt sm" onclick="SGDRAFT.leave()">🚪 Quitter</button></div>
 ${fx.phase?`<div class="dr-banner ph-${fx.phase}"><span>${STAGE[fx.phase]}</span></div>`:""}`}

function draw(){
 if(!V.open||!root)return;
 const keepQ=document.activeElement&&document.activeElement.id=="drq";
 root.innerHTML=`<div class="dr-in">${V.screen=="home"?homeView():V.screen=="wait"&&V.d?waitView():V.screen=="ended"&&V.d?endedView():V.screen=="fail"?failView():V.d&&V.d.state?playView():`<div class="dr-card"><div class="dr-pulse">Chargement…</div></div>`}</div>`;
 root.dataset.ph=V.d&&V.d.state?V.d.state.phase:"";
 if(keepQ){const q=document.getElementById("drq");if(q){q.focus();try{q.setSelectionRange(q.value.length,q.value.length)}catch(e){}}}
 if(V.fx&&V.fx.phase)sfx("click");
 V.fx=null;tick()}

/* ---------- Style ---------- */
const CSS=`
#sgdr{position:fixed;inset:0;z-index:9600;overflow:auto;color:#eef1ff;font-family:inherit;background:radial-gradient(120% 80% at 50% -10%,#1b1233 0,#0a0a14 55%,#050509 100%);-webkit-overflow-scrolling:touch}
#sgdr:before{content:"";position:fixed;inset:0;pointer-events:none;background:repeating-linear-gradient(115deg,transparent 0 46px,rgba(79,208,255,.035) 46px 47px);opacity:.9}
#sgdr[data-ph=ban]{background:radial-gradient(120% 80% at 50% -10%,#35101e 0,#0d0810 55%,#050509 100%)}
#sgdr[data-ph=done]{background:radial-gradient(120% 80% at 50% -10%,#3a2c0c 0,#0d0a08 55%,#050509 100%)}
#sgdr *{box-sizing:border-box}
.dr-in{position:relative;max-width:1000px;margin:0 auto;padding:12px 12px 28px;min-height:100%}
.dr-card{max-width:380px;margin:9vh auto 0;padding:22px 18px;border-radius:22px;background:linear-gradient(165deg,#161628,#0c0c18);border:1px solid #4fd0ff55;box-shadow:0 0 40px -10px #4fd0ff88,inset 0 0 0 1px #ff4f7a22;text-align:center}
.dr-logo{font-size:46px;font-weight:900;letter-spacing:.2em;padding-left:.2em;background:linear-gradient(90deg,#4fd0ff,#fff,#ff4f7a);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 14px #4fd0ff66)}
.dr-logo.sm{font-size:28px}.dr-logo.bad{background:linear-gradient(90deg,#ff4f7a,#ffb0c0);-webkit-background-clip:text;background-clip:text}
.dr-sub{margin:8px 0 16px;font-size:14px;opacity:.85}.dr-sub small{opacity:.7}
.dr-msg{margin:0 0 10px;padding:9px 11px;border-radius:12px;font-size:13px;background:rgba(255,79,122,.16);border:1px solid #ff4f7a88;text-align:left}
.dr-hint{font-size:12px;opacity:.6;margin:10px 0 0}.dr-or{margin:12px 0 8px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;opacity:.55}
.dr-jn{display:flex;gap:8px}.dr-jn input{flex:1;min-width:0;padding:12px;font-size:20px;font-weight:800;letter-spacing:.3em;text-align:center;text-transform:uppercase;border-radius:12px;border:1px solid #ffffff33;background:#00000066;color:#fff}
.dr-jn button{padding:0 16px;border-radius:12px;font-weight:800;background:#4fd0ff;color:#06101a}
.dr-code{display:flex;justify-content:center;gap:10px;margin:6px 0 14px}.dr-code b{font-size:34px;letter-spacing:.28em;padding:6px 14px 6px 22px;border-radius:14px;background:#000a;border:1px dashed #4fd0ff99}
.dr-code button{padding:10px 12px;border-radius:12px;background:#ffffff22}
.dr-pulse{margin:8px 0 16px;font-size:14px;animation:drPulse 1.4s ease-in-out infinite}
@keyframes drPulse{0%,100%{opacity:.45}50%{opacity:1}}
.dr-go{display:block;width:100%;padding:14px;margin-top:10px;font-size:15px;font-weight:900;letter-spacing:.06em;border-radius:14px;color:#fff;background:linear-gradient(135deg,#2b6bff,#4fd0ff);box-shadow:0 6px 22px -4px #4fd0ff88;text-transform:uppercase}
.dr-go.preban,.dr-go.ban{background:linear-gradient(135deg,#ff2f5f,#ff7a2f);box-shadow:0 6px 22px -4px #ff4f7a99}
.dr-go.select{background:linear-gradient(135deg,#2b6bff,#4fd0ff)}
.dr-go:disabled{background:#ffffff1f;box-shadow:none;color:#fff8}.dr-go.alt{background:#ffffff1c;box-shadow:none;text-transform:none;letter-spacing:0}.dr-go.sm{display:inline-block;width:auto;padding:8px 16px;font-size:13px}
.dr-top{position:relative;text-align:center;padding:4px 0 8px}
.dr-stage h2{margin:0;font-size:clamp(28px,7vw,48px);font-weight:900;letter-spacing:.3em;padding-left:.3em;background:linear-gradient(90deg,#4fd0ff,#fff 50%,#ff4f7a);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 16px #4fd0ff55);animation:drTitle .7s cubic-bezier(.2,1.3,.4,1)}
#sgdr[data-ph=ban] .dr-stage h2{background:linear-gradient(90deg,#ff2f5f,#fff 50%,#ff9a2f);-webkit-background-clip:text;background-clip:text;filter:drop-shadow(0 0 16px #ff4f7a66)}
#sgdr[data-ph=done] .dr-stage h2{background:linear-gradient(90deg,#ffd34a,#fff 50%,#ff9f2f);-webkit-background-clip:text;background-clip:text}
@keyframes drTitle{from{transform:scale(1.5);opacity:0;letter-spacing:.8em}to{transform:none;opacity:1}}
.dr-stage nav{display:flex;justify-content:center;align-items:center;gap:6px;font-size:10px;font-weight:800;letter-spacing:.14em;opacity:.9}.dr-stage nav span{opacity:.35}.dr-stage nav span.past{opacity:.6}.dr-stage nav span.on{opacity:1;color:#4fd0ff;text-shadow:0 0 10px #4fd0ff}.dr-stage nav i{font-style:normal;opacity:.3}
.dr-tm{position:relative;height:8px;margin:8px auto 0;max-width:520px;border-radius:9px;background:#ffffff14;overflow:hidden}.dr-tm i{display:block;height:100%;background:linear-gradient(90deg,#4fd0ff,#ff4f7a);transition:width .25s linear}
.dr-tm span{position:absolute;right:6px;top:-1px;font-size:9px;font-weight:900}.dr-tm span.low{color:#ff4f7a}
.dr-pls{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;margin-top:8px}
.dr-vs{font-weight:900;opacity:.55;letter-spacing:.1em}
.dr-pl{position:relative;display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:16px;background:#0e0e1ccc;border:2px solid #ffffff1f;min-width:0;transition:.25s}
.dr-pl.p2{flex-direction:row-reverse;text-align:right}.dr-pl>div{min-width:0;flex:1}.dr-pl b{display:block;font-size:15px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.dr-pl small{font-size:10px;opacity:.65;letter-spacing:.08em}
.dr-pl.p1.turn{border-color:#4fd0ff;box-shadow:0 0 22px -2px #4fd0ff,inset 0 0 18px -8px #4fd0ff;animation:drTurn 1.2s ease-in-out infinite}
.dr-pl.p2.turn{border-color:#ff4f7a;box-shadow:0 0 22px -2px #ff4f7a,inset 0 0 18px -8px #ff4f7a;animation:drTurn 1.2s ease-in-out infinite}
@keyframes drTurn{50%{transform:translateY(-2px)}}
.dr-pl em{position:absolute;top:-9px;left:12px;font-style:normal;font-size:9px;font-weight:900;padding:2px 8px;border-radius:99px;background:#4fd0ff;color:#06101a;letter-spacing:.08em}.dr-pl.p2 em{left:auto;right:12px;background:#ff4f7a;color:#fff}
.dr-ic{flex:none;width:44px;height:44px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:22px;border:2px solid #fff6;box-shadow:0 3px 10px #0008;overflow:hidden}
.dr-info{margin:10px 0 4px;text-align:center;font-size:14px;font-weight:700;min-height:20px}
.dr-steps{display:flex;justify-content:center;gap:5px;margin:2px 0 8px;font-size:10px;font-weight:900}.dr-steps span{padding:3px 8px;border-radius:99px;background:#ffffff12;opacity:.5}.dr-steps span.done{opacity:.35;text-decoration:line-through}.dr-steps span.on{opacity:1;transform:scale(1.12)}.dr-steps .p1.on{background:#4fd0ff;color:#06101a}.dr-steps .p2.on{background:#ff4f7a}
.dr-rows{display:flex;flex-direction:column;gap:10px;margin:6px 0 12px}
.dr-row{display:grid;grid-template-columns:.8fr repeat(5,1fr);gap:6px;padding:8px;border-radius:16px;background:#0b0b16d9;border:1px solid #ffffff14}.dr-row.p1{border-color:#4fd0ff44}.dr-row.p2{border-color:#ff4f7a44}
.dr-s{position:relative;aspect-ratio:3/4;border-radius:12px;overflow:hidden;display:flex;align-items:flex-end;justify-content:center;background:#ffffff0d;border:2px dashed #ffffff30;min-width:0}
.dr-s .no{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:26px;font-weight:900;opacity:.25}
.dr-s.full{border:2px solid var(--rc,#fff);box-shadow:0 0 12px -3px var(--rc,#fff)}
.dr-s.next{border-color:#fff;animation:drNext 1s ease-in-out infinite}@keyframes drNext{50%{box-shadow:0 0 16px 0 #fff8}}
.dr-s .dr-art,.dr-t .dr-art{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:34px}
.dr-art .ca,.dr-s>.ca{position:absolute;inset:0;width:auto;height:auto;margin:0;border-radius:0;background-size:cover;background-position:center 8%}.dr-art .em,.dr-s>.em{font-style:normal}
.dr-s b{position:relative;z-index:2;width:100%;padding:12px 2px 3px;font-size:10px;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:linear-gradient(transparent,#000d)}
.dr-s.anti{border:2px solid #ffd34a;background:linear-gradient(160deg,#3a2c0c,#120d04);box-shadow:0 0 18px -2px #ffd34a,inset 0 0 14px -6px #ffd34a;animation:drAnti 2.4s ease-in-out infinite}
.dr-s.anti.full{border-color:#ffd34a;--rc:#ffd34a}
@keyframes drAnti{50%{box-shadow:0 0 26px 0 #ffd34add,inset 0 0 18px -4px #ffd34a}}
.dr-s .shield{position:absolute;top:0;left:0;right:0;z-index:3;display:flex;flex-direction:column;align-items:center;padding:2px 0;background:linear-gradient(#000c,transparent)}.dr-s .shield span{font-size:14px;line-height:1}.dr-s .shield strong{font-size:8px;letter-spacing:.12em;color:#ffd34a;text-shadow:0 0 6px #ffd34a}
.dr-s.pb{border-color:#ff4f7a66;align-items:center}.dr-s.pb small{position:absolute;bottom:2px;font-size:8px;font-weight:900;color:#ff4f7a;z-index:3;letter-spacing:.08em}.dr-s.pb em{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:30px;background:#0009;z-index:2}.dr-s.pb.empty em{background:none;opacity:.4;font-size:22px}.dr-s.pb>.ca{filter:grayscale(1)}
.dr-s.banned>.dr-art,.dr-s.banned b{filter:grayscale(1) brightness(.5)}.dr-s .x{position:absolute;inset:0;z-index:4;display:flex;align-items:center;justify-content:center;font-size:44px;color:#ff2f5f;text-shadow:0 0 14px #ff2f5f}
.dr-s.fxpick{animation:drPick .75s cubic-bezier(.2,1.4,.4,1)}@keyframes drPick{0%{transform:scale(.4) rotate(-6deg);filter:brightness(3);opacity:0}60%{transform:scale(1.14)}100%{transform:none;filter:none;opacity:1}}
.dr-s.fxanti{animation:drAntiFill 1.2s ease-out}@keyframes drAntiFill{0%{transform:scale(.4);filter:brightness(4)}40%{transform:scale(1.25);box-shadow:0 0 60px 14px #ffd34a}100%{transform:none}}
.dr-s.fxban,.dr-s.pb.fxban{animation:drBan .9s ease-out}@keyframes drBan{0%{transform:scale(1.3) rotate(4deg);filter:brightness(2.5) saturate(3)}30%{transform:translateX(-5px)}50%{transform:translateX(5px)}100%{transform:none}}
.dr-s.fxban .x,.dr-s.pb.fxban em{animation:drX .9s ease-out}@keyframes drX{0%{transform:scale(4);opacity:0}50%{transform:scale(.9);opacity:1}100%{transform:none}}
.dr-panel{margin-top:6px;padding:10px;border-radius:18px;background:#0b0b16e6;border:1px solid #ffffff18}
.dr-pn{display:flex;gap:8px;align-items:center;justify-content:space-between;margin-bottom:8px;font-size:12px;font-weight:700}.dr-pn input{width:42%;padding:7px 10px;border-radius:10px;border:1px solid #ffffff30;background:#000a;color:#fff;font-size:13px}
.dr-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(78px,1fr));gap:7px;max-height:42vh;overflow:auto;padding:2px}.dr-grid.ban{grid-template-columns:repeat(5,1fr);max-height:none}
.dr-t{position:relative;aspect-ratio:3/4;border-radius:12px;overflow:hidden;border:2px solid #ffffff22;background:#ffffff0d;cursor:default;transition:transform .15s}
.dr-t.ok{cursor:pointer;border-color:var(--rc,#fff)}.dr-t.ok:active{transform:scale(.96)}.dr-t.ok:hover{box-shadow:0 0 14px -2px var(--rc,#fff)}
.dr-t.dim{filter:grayscale(.8) brightness(.55)}.dr-t.hide{display:none}
.dr-t.sel{outline:3px solid #fff;box-shadow:0 0 22px 2px var(--rc,#fff);transform:translateY(-3px) scale(1.03);filter:none;z-index:2}
.dr-t b{position:absolute;left:0;right:0;bottom:0;padding:14px 2px 3px;font-size:10px;text-align:center;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;background:linear-gradient(transparent,#000e)}
.dr-t small{position:absolute;top:3px;left:3px;font-size:8px;font-weight:900;padding:1px 5px;border-radius:99px;background:#000a;color:var(--rc,#fff)}
.dr-t u{position:absolute;top:50%;left:0;right:0;transform:translateY(-50%);text-align:center;text-decoration:none;font-size:9px;font-weight:900;padding:3px 0;background:#000c;color:#ffd34a;letter-spacing:.06em}
.dr-t.big b{font-size:11px}
.dr-final{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:center;margin:10px 0}.dr-fc h4{margin:0 0 6px;text-align:center;letter-spacing:.1em}.dr-fc>div{display:grid;grid-template-columns:repeat(2,1fr);gap:7px}
.dr-fc .dr-t{animation:drPick .8s both}.dr-fc .dr-t:nth-child(2){animation-delay:.12s}.dr-fc .dr-t:nth-child(3){animation-delay:.24s}.dr-fc .dr-t:nth-child(4){animation-delay:.36s}
.dr-fc.p1 .dr-t{border-color:#4fd0ff}.dr-fc.p2 .dr-t{border-color:#ff4f7a}
.dr-foot{text-align:center;margin-top:14px}
.dr-banner{position:fixed;inset:0;z-index:20;pointer-events:none;display:flex;align-items:center;justify-content:center;background:linear-gradient(90deg,transparent,#000d 20%,#000d 80%,transparent);animation:drBn 1.7s ease both}
.dr-banner span{font-size:clamp(34px,11vw,92px);font-weight:900;letter-spacing:.3em;padding-left:.3em;color:#fff;text-shadow:0 0 30px #4fd0ff,0 0 60px #4fd0ff}.dr-banner.ph-ban span{text-shadow:0 0 30px #ff2f5f,0 0 60px #ff2f5f}.dr-banner.ph-done span{text-shadow:0 0 30px #ffd34a,0 0 60px #ffd34a}
@keyframes drBn{0%{opacity:0;clip-path:inset(48% 0 48% 0)}18%{opacity:1;clip-path:inset(0)}78%{opacity:1}100%{opacity:0;transform:scale(1.15)}}
@media(max-width:520px){.dr-pl b{font-size:13px}.dr-ic{width:36px;height:36px;font-size:18px}.dr-row{gap:4px;padding:6px}.dr-s b{font-size:8px}.dr-info{font-size:13px}}
@media(min-width:760px){.dr-grid{grid-template-columns:repeat(auto-fill,minmax(104px,1fr))}.dr-row{gap:10px;padding:12px}.dr-s b{font-size:12px}}
`;
function ensure(){
 if(root&&document.body.contains(root))return;
 if(!document.getElementById("sgdr-css")){const s=document.createElement("style");s.id="sgdr-css";s.textContent=CSS;document.head.appendChild(s)}
 root=document.createElement("div");root.id="sgdr";document.body.appendChild(root)}

/* ---------- API publique ---------- */
function open(){
 ensure();V.open=true;V.err="";V.q="";V.sel=null;root.style.display="";
 const id=store.get();
 if(id&&!V.id&&sess()){V.screen="home";draw();attach(id);return}
 if(V.id&&V.d){draw();loop();return}
 V.screen="home";draw()}
function close(keep){
 V.open=false;clearTimeout(V.poll);if(root){root.style.display="none";root.innerHTML=""}
 if(!keep&&V.id&&V.d&&V.d.status!="done")store.set(V.id)}
const SGDRAFT=window.SGDRAFT={
 open,close,attach,create,join,leave,
 handoff,                                   /* remplaçable (ex. : Ranked) : reçoit la vue serveur d'un draft terminé */
 retry(){if(V.d){V.err="";V.screen="play";V.handed=true;draw();handoff(V.d)}},
 code(v){V.join=String(v||"").toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,6);const i=document.getElementById("drj");if(i&&i.value!==V.join)i.value=V.join},
 copy(){guard(()=>navigator.clipboard.writeText(V.d.code));sfx("click")},
 search(v){
  V.q=v;const q=norm(v);
  root.querySelectorAll(".dr-grid .dr-t").forEach(t=>t.classList.toggle("hide",!!q&&!norm(t.dataset.n).includes(q)))},
 sel(n){
  if(!V.d||V.busy)return;V.sel=V.sel===n?null:n;sfx("click");
  root.querySelectorAll(".dr-grid .dr-t").forEach(t=>t.classList.toggle("sel",t.dataset.n===V.sel));
  const b=document.getElementById("drgo");
  if(b){const s=V.d.state,l=s.phase=="preban"?"🚫 PREBAN":s.phase=="select"?"✔ SÉLECTIONNER":"⛔ BANNIR";b.disabled=!V.sel;b.textContent=V.sel?l+" · "+V.sel:"Choisis un personnage"}},
 ok(){if(V.sel)act(V.sel)},
 get state(){return V}
};
})();
