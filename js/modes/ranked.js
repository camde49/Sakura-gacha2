/* =====================================================================
   RANKED (Combat en ligne → bouton RANKED → SGRANK.open())
   · Le SERVEUR fait autorité (supabase/migrations/*_sg_ranked.sql) : saisons de 14 jours (remise à zéro le lundi, heure de Paris),
     points (+25 par victoire), matchmaking, historique, classement, récompenses de fin de saison, exclusion des admins,
     +1 niveau de Battle Pass par victoire. Ici : affichage + enchaînement d'un match.
   · Un match réutilise l'existant : salon en ligne (OL.create / OL.join) → mode Draft imposé (OL.launch → SGDRAFT)
     → combat en ligne. Le joueur qui attendait dans la file est l'hôte.
   · Résultat : chaque client déclare sa victoire / défaite (rk_report) ; le serveur tranche. Anti-triche côté serveur
     (*_sg_ranked_anticheat.sql) : pendant le match chaque client envoie un signal (rk_ping) ; une victoire non confirmée
     n'est accordée que si l'adversaire ne répond plus.
   ===================================================================== */
(function(){
"use strict";
if(typeof S=="undefined"||!window.OL)return;
const guard=(f,d)=>{try{return f()}catch(e){return d}};
const esc=s=>String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const nf=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g," ");
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const snd=n=>guard(()=>window.sfx&&sfx(n));
const rpc=(fn,a)=>SGCloud.rpc(fn,a);
const session=()=>guard(()=>SGCloud.session(),null);
const battle=()=>guard(()=>B&&B.pvp?B:null,null);

/* Mêmes paliers que rk_home (serveur) : 12 divisions de 100 points, puis Émeraude (1200) et Divin (1400). */
const GROUPS=[["Bronze","🥉","#d08a55"],["Argent","🥈","#c8d2e0"],["Or","🥇","#ffd34a"],["Diamant","💎","#6fd8ff"]];
const TIERS=[];
GROUPS.forEach(([n,e,c])=>["I","II","III"].forEach(d=>TIERS.push({n:n+" "+d,e,c,min:TIERS.length*100})));
TIERS.push({n:"Émeraude",e:"🟢",c:"#3fe08a",min:1200},{n:"Divin",e:"👑",c:"#ff8fe8",min:1400});
const REWARD=[200,300,400,600,800,1000,1300,1600,2000,2400,2900,3500,4200,5000];   /* 💚 ; 💎 = ×1,5 (Divin : 5000 💚 + 7500 💎) */
const tierOf=p=>{let t=0;TIERS.forEach((x,i)=>{if(p>=x.min)t=i});return t};

const V={open:false,tab:"rank",home:null,err:"",msg:"",loading:false,search:null,result:null,reward:null};
let M=null,root=null;

/* ---------- Données ---------- */
const errTxt=e=>{const m=String((e&&e.message)||e||"");return(e&&e.auth)?"Session expirée : reconnecte-toi.":/Failed to fetch|NetworkError/i.test(m)?"Serveur injoignable (es-tu hors ligne ?).":m||"Erreur inconnue."};
async function load(){
 if(!session()){V.err="Le mode classé demande un compte en ligne ☁️.";return draw()}
 V.loading=true;draw();
 try{
  const h=await rpc("rk_home");V.home=h;V.err="";
  if(h.reward){V.reward=h.reward;guard(()=>window.SGE&&SGE.refresh().then(draw).catch(()=>{}))}}
 catch(e){V.err=errTxt(e)}
 V.loading=false;draw()}

/* ---------- Matchmaking ---------- */
function blocker(){
 if(!session())return"Le mode classé demande un compte en ligne ☁️.";
 const core=window.SG_DRAFT_CORE;
 if(!core||!window.SGDRAFT)return"Le module Draft est indisponible.";
 const owned=guard(()=>POOL.filter(c=>S.col[c.n]>0).length,0);
 if(owned<core.MIN_POOL)return`Il faut au moins ${core.MIN_POOL} personnages différents (tu en as ${owned}).`;
 if(guard(()=>B,null))return"Termine d’abord ton combat en cours.";
 return""}
async function search(){
 if(V.search||M)return;
 const no=blocker();if(no){V.msg=no;snd("no");return draw()}
 if(OL.peek().room)OL.leave();
 const me=V.search={t0:Date.now()};V.msg="";V.result=null;snd("click");draw();
 let fails=0;
 while(V.search===me){
  try{
   const r=await rpc("rk_search");fails=0;
   if(V.search!==me)break;
   if(r&&r.match){V.search=null;return play(r)}}
  catch(e){if(++fails>=3){V.search=null;V.msg=errTxt(e);break}}
  draw();await sleep(2000)}
 if(!V.search){guard(()=>rpc("rk_cancel").catch(()=>{}));draw()}}
function cancel(){V.search=null;snd("click");guard(()=>rpc("rk_cancel").catch(()=>{}));draw()}

async function until(test,ms,why){
 const end=Date.now()+ms;
 while(Date.now()<end){const v=await test();if(v)return v;await sleep(400)}
 throw new Error(why)}
const draftOpen=()=>guard(()=>!!SGDRAFT.state.open,false);

/* Adversaire trouvé : salon → Draft imposé */
async function play(r){
 const m=M={id:r.match,host:!!r.host,foe:r.foe||"Adversaire",phase:"found",reported:null,idle:0};
 snd("click");draw();ping();
 try{
  await rpc("rk_cancel");
  if(m.host){
   await OL.create();
   const p=OL.peek();if(p.view!="lobby"||!p.code)throw new Error(p.msg||"Impossible de créer le salon.");
   await rpc("rk_room",{p_match:m.id,p_code:p.code});
   await until(()=>OL.peek().opp,30000,"L’adversaire n’a pas rejoint.");
   OL.mode("draft");OL.launch()}
  else{
   const code=await until(()=>rpc("rk_room",{p_match:m.id}),30000,"L’adversaire ne répond pas.");
   OL.code(code);await OL.join();
   await until(()=>OL.peek().view=="lobby",15000,"Connexion au salon impossible.")}
  await until(()=>draftOpen()||battle(),30000,OL.peek().msg||"Le Draft n’a pas démarré.");
  if(M===m){m.phase="draft";show(false)}}
 catch(e){if(M===m)abort(errTxt(e))}}

function release(){
 M=null;
 if(OL.peek().room)OL.leave();
 guard(()=>{BT="online"})}
function abort(why){
 if(draftOpen())guard(()=>SGDRAFT.leave());
 release();V.msg="Match annulé : "+why+" Aucun point perdu.";show(true)}

async function report(won){
 const m=M;if(!m||m.reported!==null)return;
 m.reported=won;
 for(let i=0;i<3;i++){
  try{await rpc("rk_report",{p_match:m.id,p_won:won});break}
  catch(e){console.error("[ranked] résultat non envoyé",e);await sleep(2000)}}}
async function finish(){
 const m=M;if(!m)return;
 const won=m.reported;
 M=null;
 V.result=won===null?null:{won,foe:m.foe,id:m.id};
 if(won===null)V.msg="Match interrompu : aucun résultat enregistré.";
 V.tab="rank";show(true);
 /* on laisse le temps à l'adversaire de voir la fin du combat avant de fermer le salon */
 setTimeout(()=>{if(!M&&!battle()&&OL.peek().room){OL.leave();guard(()=>{BT="online"})}},4000);
 await sleep(2500);await load();
 if(won){
  guard(()=>window.BP&&BP.refresh().catch(()=>{}));
  if(!row(m.id))setTimeout(load,70000)}}   /* adversaire parti sans répondre : le serveur valide après 60 s */
const row=id=>guard(()=>V.home.history.find(x=>x.id===id),null);
/* signal de présence : sans lui, l'autre joueur pourrait se déclarer vainqueur à notre place */
const ping=()=>{if(M)guard(()=>rpc("rk_ping",{p_match:M.id}).catch(()=>{}))};
setInterval(ping,10000);

/* Surveillance du match : fin de combat, abandon du Draft, salon perdu */
function watch(){
 const m=M;if(!m||m.phase=="found")return;
 const b=battle();
 if(b){m.phase="fight";m.idle=0;if(V.open)show(false);if(b.over)report(b.over=="p");return}
 if(m.phase=="fight")return finish();
 const st=OL.draftState(),busy=draftOpen()||st.view=="starting"||st.draft&&st.room;
 m.idle=busy?0:m.idle+1;
 if(m.idle>=6)abort("le Draft a été annulé.")}
setInterval(watch,500);
const _btReset=btReset;
btReset=function(){const b=battle();if(M&&b&&b.over)report(b.over=="p");return _btReset.apply(this,arguments)};

/* ---------- Rendu ---------- */
const badge=(t,cls)=>`<span class="rk-em ${cls||""}" style="--c:${TIERS[t].c}">${TIERS[t].e}</span>`;
const left=ms=>{const s=Math.max(0,Math.floor((ms-Date.now())/1000)),d=Math.floor(s/86400),h=Math.floor(s%86400/3600),mn=Math.floor(s%3600/60);return d?`${d} j ${h} h`:`${h} h ${mn} min`};

function rankView(){
 const h=V.home,p=h.me.pts,t=tierOf(p),cur=TIERS[t],nx=TIERS[t+1];
 const pct=nx?Math.min(100,(p-cur.min)/(nx.min-cur.min)*100):100;
 const x=V.result&&row(V.result.id),info=!V.result||!V.result.won?"":h.admin?" · admin : aucun point":!x?" · en attente de validation par le serveur":x.gain?` · +${x.gain} points · +1 niveau Battle Pass`:` · aucun point : ${x.note||"non comptée"}`;
 const res=V.result?`<div class="rk-res ${V.result.won?"win":"lose"}"><b>${V.result.won?"🏆 VICTOIRE":"💀 DÉFAITE"}</b><small>contre ${esc(V.result.foe)}${esc(info)}</small></div>`:"";
 let action;
 if(M)action=`<div class="rk-find"><div class="rk-spin">⚔️</div><b>Adversaire trouvé : ${esc(M.foe)}</b><small>Préparation du Draft…</small></div>`;
 else if(V.search)action=`<div class="rk-find"><div class="rk-spin">🔎</div><b>Recherche d’un adversaire…</b><small id="rk-el">${Math.floor((Date.now()-V.search.t0)/1000)} s</small><button class="rk-go alt" onclick="SGRANK.cancel()">Annuler</button></div>`;
 else action=`<button class="rk-go" onclick="SGRANK.search()">⚔️ Jouer en classé</button><p class="rk-hint">Match en mode Draft · ${nf(25)} points par victoire · pas de point perdu sur une défaite.</p><p class="rk-hint">Anti-triche : un combat de moins de 60 s ne rapporte rien, et 5 victoires maximum par jour contre le même joueur.</p>`;
 return`${res}<div class="rk-card rk-me">${badge(t,"big")}<h3 style="color:${cur.c}">${cur.n}</h3><b class="rk-pts">${nf(p)} points</b>
  <div class="rk-bar"><i style="width:${pct}%;background:${cur.c}"></i></div>
  <small>${nx?`Encore ${nx.min-p} points pour ${nx.n}`:"Rang maximal atteint"}</small>
  <div class="rk-wl"><span><b>${h.me.w}</b>victoires</span><span><b>${h.me.l}</b>défaites</span></div></div>
 ${h.admin?`<div class="rk-msg">🛡️ Compte admin : tu peux jouer, mais tu ne gagnes aucun point, tu n’apparais pas au classement et tu ne reçois pas de récompense.</div>`:""}
 ${V.msg?`<div class="rk-msg">${esc(V.msg)}</div>`:""}${action}`}

function boardView(){
 const l=V.home.board;
 if(!l.length)return`<div class="rk-card"><p class="rk-hint">Personne n’est encore classé cette saison. Sois le premier !</p></div>`;
 return`<div class="rk-list">${l.map((x,i)=>{const t=tierOf(x.pts);return`<div class="rk-row ${x.me?"me":""}"><em>${["🥇","🥈","🥉"][i]||i+1}</em>${badge(t)}<div><b>${esc(x.n)}</b><small>${TIERS[t].n} · ${x.w} victoire${x.w>1?"s":""}</small></div><strong>${nf(x.pts)}</strong></div>`}).join("")}</div>`}

function histView(){
 const l=V.home.history;
 if(!l.length)return`<div class="rk-card"><p class="rk-hint">Aucun combat classé pour le moment.</p></div>`;
 return`<div class="rk-list">${l.map(x=>`<div class="rk-row ${x.won?"win":"lose"}"><em>${x.won?"🏆":"💀"}</em><div><b>${x.won?"Victoire":"Défaite"} contre ${esc(x.foe)}</b><small>${esc(new Date(x.at).toLocaleString("fr-FR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}))}${x.note?" · non comptée : "+esc(x.note):""}</small></div><strong>${x.gain?"+"+x.gain:"0"}</strong></div>`).join("")}</div>`}

function rewardsView(){
 const t=tierOf(V.home.me.pts);
 return`<p class="rk-hint">Versées à la fin de la saison selon ton rang, à condition d’avoir au moins 1 victoire.</p>
 <div class="rk-list">${TIERS.map((x,i)=>`<div class="rk-row ${i==t?"me":""}">${badge(i)}<div><b style="color:${x.c}">${x.n}</b><small>${i==13?"1400 points et plus":"dès "+x.min+" points"}</small></div><strong>💚 ${nf(REWARD[i])}<br>💎 ${nf(REWARD[i]*3/2)}</strong></div>`).reverse().join("")}</div>`}

function rewardPop(){
 const r=V.reward;
 return`<div class="rk-mod"><div class="rk-card">${badge(r.tier,"big")}<h3>Récompense de saison</h3><p>Meilleur rang atteint : <b>${TIERS[r.tier].n}</b></p><p class="rk-gain">💚 ${nf(r.em)} &nbsp; 💎 ${nf(r.d)}</p><button class="rk-go" onclick="SGRANK.okReward()">Super !</button></div></div>`}

function draw(){
 if(!V.open||!root)return;
 const h=V.home,sc=root.scrollTop;
 const tabs=[["rank","Mon rang"],["board","Classement"],["hist","Historique"],["rew","Récompenses"]];
 const body=!h?`<div class="rk-card"><p class="rk-hint">${V.err?esc(V.err):"Chargement…"}</p>${V.err&&session()?`<button class="rk-go" onclick="SGRANK.reload()">Réessayer</button>`:""}</div>`
  :V.tab=="board"?boardView():V.tab=="hist"?histView():V.tab=="rew"?rewardsView():rankView();
 root.innerHTML=`<div class="rk-in"><header><button onclick="SGRANK.close()" aria-label="Retour" ${M?"disabled":""}>←</button><div><h2>RANKED</h2><small>${h?`Saison ${h.season} · fin dans ${left(h.ends)}`:"Saisons de 2 semaines"}</small></div></header>
  <nav>${tabs.map(([k,n])=>`<button class="${V.tab==k?"on":""}" onclick="SGRANK.tab('${k}')">${n}</button>`).join("")}</nav>${body}</div>${V.reward?rewardPop():""}`;
 root.scrollTop=sc}

const CSS=`
#sgrk{position:fixed;inset:0;z-index:9500;overflow:auto;color:#eef1ff;background:radial-gradient(120% 70% at 50% -5%,#3a2a10 0,#12101f 45%,#07070d 100%)}
#sgrk *{box-sizing:border-box}
.rk-in{max-width:560px;margin:0 auto;padding:12px 12px 40px}
.rk-in header{display:flex;align-items:center;gap:12px}
.rk-in header button{width:40px;height:40px;border-radius:12px;background:#ffffff1c;color:#fff;font-size:20px;border:0;cursor:pointer}
.rk-in header button:disabled{opacity:.3}
.rk-in h2{margin:0;font-size:28px;letter-spacing:.2em;background:linear-gradient(90deg,#ffd34a,#fff,#ff9f2f);-webkit-background-clip:text;background-clip:text;color:transparent}
.rk-in header small{opacity:.7;font-size:12px}
.rk-in nav{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin:12px 0}
.rk-in nav button{padding:9px 2px;border-radius:10px;border:0;background:#ffffff12;color:#fff;font-size:12px;font-weight:700;cursor:pointer}
.rk-in nav button.on{background:linear-gradient(135deg,#ffd34a,#ff9f2f);color:#2a1840}
.rk-card{padding:18px 16px;border-radius:20px;background:#14132299;border:1px solid #ffffff1f;text-align:center;margin-bottom:12px}
.rk-em{display:inline-flex;flex:none;align-items:center;justify-content:center;width:38px;height:38px;border-radius:50%;font-size:19px;border:2px solid var(--c);box-shadow:0 0 12px -3px var(--c);background:#0008}
.rk-em.big{width:104px;height:104px;font-size:52px;border-width:3px;box-shadow:0 0 34px -4px var(--c)}
.rk-me h3{margin:10px 0 2px;font-size:28px;letter-spacing:.06em}
.rk-pts{font-size:15px}
.rk-bar{height:9px;margin:12px 0 6px;border-radius:9px;background:#ffffff1a;overflow:hidden}.rk-bar i{display:block;height:100%}
.rk-me>small{opacity:.75;font-size:12px}
.rk-wl{display:flex;justify-content:center;gap:36px;margin-top:12px;font-size:11px;opacity:.85}.rk-wl b{display:block;font-size:22px}
.rk-go{display:block;width:100%;padding:15px;border:0;border-radius:14px;font-size:16px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;cursor:pointer;color:#2a1840;background:linear-gradient(135deg,#ffd34a,#ff9f2f);box-shadow:0 6px 22px -6px #ffb020}
.rk-go.alt{margin-top:10px;background:#ffffff1c;color:#fff;box-shadow:none}
.rk-hint{font-size:12px;opacity:.65;text-align:center;margin:10px 0}
.rk-msg{margin:0 0 12px;padding:10px 12px;border-radius:12px;font-size:13px;background:#ffb02022;border:1px solid #ffb02077}
.rk-find{text-align:center}.rk-find b,.rk-find small{display:block}.rk-find small{opacity:.7;margin-top:4px}
.rk-spin{font-size:40px;animation:rkPulse 1.2s ease-in-out infinite}@keyframes rkPulse{50%{transform:scale(1.25);opacity:.6}}
.rk-res{margin-bottom:12px;padding:12px;border-radius:14px;text-align:center}.rk-res b{display:block;font-size:22px;letter-spacing:.1em}.rk-res small{opacity:.85}
.rk-res.win{background:#3fe08a26;border:1px solid #3fe08a88}.rk-res.lose{background:#ff4f7a26;border:1px solid #ff4f7a88}
.rk-list{display:flex;flex-direction:column;gap:6px}
.rk-row{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:14px;background:#14132299;border:1px solid #ffffff1a}
.rk-row>div{flex:1;min-width:0}.rk-row b{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.rk-row small{font-size:11px;opacity:.65}
.rk-row em{font-style:normal;width:30px;text-align:center;font-weight:900}
.rk-row strong{font-size:13px;text-align:right}
.rk-row.me{border-color:#ffd34a;background:#ffd34a1c}.rk-row.win{border-color:#3fe08a55}.rk-row.lose{border-color:#ff4f7a55}
.rk-mod{position:fixed;inset:0;z-index:2;display:flex;align-items:center;justify-content:center;padding:18px;background:#000c}
.rk-mod .rk-card{width:100%;max-width:340px;background:#1b1830}
.rk-gain{font-size:22px;font-weight:900}
`;
function ensure(){
 if(root&&document.body.contains(root))return;
 const s=document.createElement("style");s.textContent=CSS;document.head.appendChild(s);
 root=document.createElement("div");root.id="sgrk";root.style.display="none";document.body.appendChild(root)}
function show(on){ensure();V.open=on;root.style.display=on?"":"none";if(on)draw()}
setInterval(()=>{if(!V.open||!V.search)return;const e=document.getElementById("rk-el");if(e)e.textContent=Math.floor((Date.now()-V.search.t0)/1000)+" s"},1000);
addEventListener("pagehide",()=>{if(V.search)guard(()=>rpc("rk_cancel").catch(()=>{}))});

window.SGRANK={
 open(){snd("click");V.tab="rank";V.msg="";V.result=null;show(true);load()},
 close(){if(M)return;if(V.search)cancel();show(false)},
 tab(t){V.tab=t;snd("click");draw()},
 reload:load,search,cancel,
 okReward(){V.reward=null;draw()},
 get state(){return{V,M}}
};

/* Récompense de fin de saison : versée dès la connexion, sans devoir ouvrir le Ranked */
if(session())setTimeout(async()=>{
 try{const h=await rpc("rk_home");if(h&&h.reward){V.home=h;V.reward=h.reward;if(window.SGE)await SGE.refresh();if(!guard(()=>B,null))show(true)}}
 catch(e){console.warn("[ranked] vérification de saison impossible",e)}},5000);
})();
