/* =====================================================================
   PROFIL — fenêtres : profil, niveaux, amis (Supabase), profil d'un autre joueur, paramètres
   Chargé dans postLogin APRÈS profile.js, player-level.js et profile-net.js.
   Utilise : window.SGPROF (profile.js), window.SGLV (player-level.js), window.SGNET (profile-net.js).
   Expose window.SGPUI.main() (écran principal, appelé par profile.js) et les handlers onclick (prof…).
   ===================================================================== */
(function(){
"use strict";
const PF=window.SGPROF,LV=window.SGLV,NET=window.SGNET;
if(!PF||!LV||!NET){console.error("[profil] modules manquants (SGPROF / SGLV / SGNET) : vérifie l'ordre de postLogin");return}
const{P,card,ic,bn,glyph,esc,clk}=PF;
const acct=()=>window.SG_ACCOUNT||{id:"",name:"Joueur"};
const num=n=>(+n||0).toLocaleString("fr-FR");
const val=id=>{const e=document.getElementById(id);return e?e.value:""};
let NAV=0;const go=()=>++NAV;                  /* jeton de navigation : une réponse réseau tardive ne redessine pas un autre écran */
const stq=k=>{const q=S.q&&S.q.st;return q&&q[k]?(+q[k]||0):0};
const icOf=id=>SGCUS.icons.find(x=>x.id==id)||SGCUS.icons[0];
const bnOf=id=>SGCUS.banners.find(x=>x.id==id)||SGCUS.banners[0];

/* ---------- Styles ---------- */
const css=document.createElement("style");
css.textContent=`
.pbtn{position:relative}
.pf-dot{position:absolute;top:-3px;right:-3px;width:13px;height:13px;border-radius:50%;background:#ff3b5c;border:2px solid #fff;box-shadow:0 0 6px rgba(255,59,92,.8)}
.mb.pf2{padding:0 0 16px!important;text-align:center}
.pf2 *{box-sizing:border-box}
.pf-ban{position:relative;height:128px;background-color:#3a2a5a}
.pf-ban::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.5))}
.pf-ib{position:absolute;top:10px;z-index:2;width:38px;height:38px;border-radius:50%;border:0;background:rgba(0,0,0,.5);color:#fff;font-size:17px;line-height:1;cursor:pointer;padding:0}
.pf-ib.l{left:10px}.pf-ib.r{right:10px}
.pf-id{margin-top:-52px;position:relative;z-index:1;padding:0 14px}
.pf-ring{position:relative;width:108px;height:108px;margin:0 auto;border-radius:50%;padding:5px;background:conic-gradient(var(--ac,#ff6fa8) calc(var(--p)*1%),rgba(255,255,255,.22) 0);box-shadow:0 6px 18px rgba(0,0,0,.45)}
.pf-av{display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:50%;font-size:40px;border:4px solid var(--cd,#1d1530);overflow:hidden}
.pf-av.s{width:46px;height:46px;flex:none;font-size:20px;border:2px solid rgba(255,255,255,.25)}
.pf-lv{position:absolute;right:-4px;bottom:0;min-width:36px;height:36px;padding:0 7px;border-radius:18px;background:linear-gradient(135deg,#ffcf4a,#ff9a2f);color:#2a1b4a;font-size:15px;font-weight:900;display:flex;align-items:center;justify-content:center;border:3px solid var(--cd,#1d1530)}
.pf-nm{margin:8px 0 0;font-size:22px}
.pf-tt{display:inline-block;margin-top:4px;padding:3px 12px;border-radius:12px;font-size:12px;font-weight:700;background:rgba(255,207,74,.16);color:#ffcf4a;border:1px solid rgba(255,207,74,.4)}
.pf-xp{padding:12px 20px 0}
.pf-bar{height:10px;border-radius:6px;background:rgba(128,128,160,.3);overflow:hidden}
.pf-bar i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,var(--ac2,#7b5cff),var(--ac,#ff6fa8));transition:width .4s}
.pf-xp small{display:block;margin-top:5px;font-size:12px;opacity:.85}
.pf-claim{display:block;width:calc(100% - 28px);margin:10px 14px 0;padding:11px;border:0;border-radius:12px;background:linear-gradient(135deg,#ffcf4a,#ff9a2f);color:#2a1b4a;font:inherit;font-weight:800;cursor:pointer;box-shadow:0 0 14px -2px #ffcf4a}
.pf-acts{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:12px 14px 0}
.pf-acts.two{grid-template-columns:1fr 1fr;padding:6px 0 0}
.pf-b{padding:10px 8px;border:0;border-radius:12px;background:var(--ac,#ff6fa8);color:#fff;font:inherit;font-weight:700;font-size:13px;cursor:pointer}
.pf-b.s{background:var(--pn,rgba(128,128,160,.25));color:var(--tx,#fff)}
.pf-b.wide{display:block;width:100%;margin-top:8px}
.pf-b.sm{padding:7px 10px;font-size:12px;border-radius:10px}
.pf-b:disabled{opacity:.5;cursor:default}
.pf2 h3{margin:18px 14px 8px;text-align:left;font-size:15px}
.pf-h{margin:18px 14px 6px!important}
.pf-pad{padding:0 14px;text-align:left}
.pf-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:0 14px}
.pf-st{background:var(--pn,rgba(128,128,160,.2));border-radius:14px;padding:11px 8px;text-align:center}
.pf-st b{display:block;font-size:21px}
.pf-st span{display:block;font-size:12px;opacity:.9;margin-top:1px}
.pf-st small{display:block;font-size:10.5px;opacity:.7;margin-top:2px}
.pf-info{margin:0 14px;border-radius:14px;background:var(--pn,rgba(128,128,160,.2));overflow:hidden;text-align:left}
.pf-info>div{display:flex;justify-content:space-between;gap:10px;padding:10px 12px;font-size:13px;border-bottom:1px solid rgba(128,128,160,.22)}
.pf-info>div:last-child{border:0}
.pf-info b{text-align:right}
.pf-col{padding:0 14px 6px}.pf-col small{display:block;margin-top:4px;font-size:12px;opacity:.85;text-align:left}
.pf-top{display:flex;align-items:center;gap:8px;padding:14px 14px 4px}
.pf-top h2{margin:0;font-size:18px;flex:1;text-align:left}
.pf-back{border:0;border-radius:10px;padding:8px 12px;background:var(--pn,rgba(128,128,160,.25));color:var(--tx,#fff);font:inherit;font-size:13px;cursor:pointer}
.pf-in{width:100%;padding:11px 12px;margin:5px 0;border-radius:10px;border:1px solid rgba(128,128,160,.5);background:rgba(0,0,0,.25);color:inherit;font:inherit;font-size:16px}
.pf-err{color:#ff9aa8;font-size:13px;margin:8px 0;font-weight:700}
.pf-ok{color:#6dffb4;font-size:13px;margin:8px 0;font-weight:700}
.pf-sum{display:flex;align-items:center;gap:12px;margin:8px 14px 0;padding:10px 12px;border-radius:14px;background:var(--pn,rgba(128,128,160,.2));text-align:left}
.pf-sum b{font-size:26px;color:#ffcf4a}.pf-sum div{flex:1}.pf-sum small{display:block;font-size:12px;opacity:.85}
.pf-ll{position:relative;max-height:46vh;overflow:auto;margin:8px 14px 0;padding-right:2px}
.pf-lr{display:flex;align-items:center;gap:10px;padding:9px 10px;margin:6px 0;border-radius:12px;background:var(--pn,rgba(128,128,160,.2));border:2px solid transparent;text-align:left}
.pf-lr .pf-ln{flex:none;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(128,128,160,.3);font-size:14px}
.pf-lr .pf-lt{flex:1;min-width:0;font-size:13px;font-weight:700;line-height:1.3}
.pf-lr .pf-lt em{display:block;font-style:normal;font-size:11px;color:#ffcf4a;font-weight:700}
.pf-lr>i{font-style:normal;flex:none;font-size:18px;opacity:.8}
.pf-lr button{flex:none;border:0;border-radius:10px;padding:7px 10px;background:#1faa6b;color:#fff;font:inherit;font-size:12px;font-weight:700;cursor:pointer}
.pf-lr.ok{border-color:#ffcf4a;box-shadow:0 0 10px -3px #ffcf4a}
.pf-lr.cl{opacity:.55}
.pf-lr.ms .pf-ln{background:linear-gradient(135deg,#ffcf4a,#ff9a2f);color:#2a1b4a;font-weight:900}
.pf-lr.cur{border-color:var(--ac,#ff6fa8)}
.pf-src{margin:10px 14px 0;border-radius:12px;background:var(--pn,rgba(128,128,160,.2));padding:8px 12px;text-align:left}
.pf-src summary{cursor:pointer;font-weight:700;font-size:13px}
.pf-src div{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;padding:4px 0;border-bottom:1px solid rgba(128,128,160,.18)}
.pf-src div:last-child{border:0}
.pf-pl{display:flex;align-items:center;gap:10px;padding:8px 10px;margin:6px 0;border-radius:12px;background:var(--pn,rgba(128,128,160,.2));text-align:left}
.pf-pn{flex:1;min-width:0}.pf-pn b{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pf-pn small{font-size:11.5px;opacity:.8}
.pf-pa{display:flex;gap:6px;flex:none;flex-wrap:wrap;justify-content:flex-end}
.pf-sec{margin:16px 14px 2px;text-align:left;font-size:13px;font-weight:800;opacity:.95}
.pf-srch{display:flex;gap:6px;padding:8px 14px 0}.pf-srch .pf-in{margin:0}
.pf-me{margin:6px 14px 0;font-size:12.5px;opacity:.9;display:flex;justify-content:space-between;align-items:center;gap:8px;text-align:left}
.pf-tg{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border-radius:12px;background:var(--pn,rgba(128,128,160,.2));text-align:left;font-size:13px}
`;
document.head.appendChild(css);

/* ---------- Statistiques du joueur ---------- */
const ORDER=["Special","SEC","LR","UR","SSR","SR","R","N"];
function stats(){
 const L=POOL.filter(c=>!["SEC","Special"].includes(c.r)||S.col[c.n]),own=L.filter(c=>S.col[c.n]>0);
 const tot=POOL.reduce((s,c)=>s+(+S.col[c.n]||0),0),shT=POOL.reduce((s,c)=>s+(+S.sh[c.n]||0),0),shU=POOL.filter(c=>S.sh[c.n]>0).length;
 const floors=Object.values(S.tw||{}).reduce((a,b)=>a+(+b||0),0);
 const ach=S.q&&S.q.ach?Object.keys(S.q.ach).length:0,achAll=window.SGQ?SGQ.AC.length:0;
 const best=ORDER.find(r=>POOL.some(c=>c.r==r&&S.col[c.n]>0))||"N";
 return{tot,uni:own.length,all:L.length,shT,shU,floors,ach,achAll,best}}
function since(){
 try{const o=JSON.parse(localStorage.getItem("sg-accounts")||"{}"),a=o[acct().id];return a&&a.created?+a.created:0}catch(e){return 0}}
const dateFr=t=>t?new Date(t).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"}):null;

/* Profil public envoyé à Supabase (colonnes de sg_profiles) */
function snapshot(){
 const i=LV.info(),p=P(),s=stats(),cv=x=>{const c=card(x);return c?{n:c.n,sh:c.sh?1:0}:null};
 return{level:i.lv,xp:i.xp,icon:ic().id,banner:bn().id,fav:cv(p.fav),team:p.team.map(cv),hidden:!!p.hidden,
  stats:{cards:s.tot,uni:s.uni,all:s.all,shiny:s.shT,wins:stq("win"),battles:stq("battle"),flawless:stq("flawless"),ult:stq("ult"),
   floors:s.floors,boss:stq("boss"),summons:stq("summon"),quests:stq("dqdone")+stq("wqdone"),ach:s.ach,achAll:s.achAll,best:s.best,since:since()}}}
PF.snapshot=snapshot;

const shell=(title,body,back)=>`<div class="mb pm pf2"><div class="pf-top"><button class="pf-back" onclick="${back||"profOpen()"}">‹ Retour</button><h2>${title}</h2></div>${body}</div>`;
const statBox=(ic_,v,l,sub)=>`<div class="pf-st"><b>${ic_} ${v}</b><span>${l}</span>${sub?`<small>${sub}</small>`:""}</div>`;
const cardOf=x=>{if(!x||typeof x.n!="string")return null;const c=POOL.find(q=>q.n==x.n);return c?{...c,sh:x.sh?1:0}:null};
const kv=c=>kard(c,0,"").replace(/<em>×\d+<\/em>/,"");   /* carte d'un autre joueur : sans mon compteur d'exemplaires */

/* =====================================================================
   ÉCRAN PRINCIPAL
   ===================================================================== */
function main(){
 go();
 const p=P(),s=stats(),i=LV.info(),f=card(p.fav),n=LV.claimable(),wins=stq("win"),bat=stq("battle");
 const tm=p.team.map((t,j)=>{const c=card(t);
  return c?`<div onclick="profPick(${j})">${kard(c,0,"")}</div>`:`<div class="slot" onclick="profPick(${j})">＋</div>`}).join("");
 const m=NET.me(),cr=since(),colPct=s.all?Math.round(s.uni/s.all*100):0;
 box().innerHTML=`<div class="mb pm pf2">
  <div class="pf-ban" style="background:${bn().bg}"><button class="pf-ib l" aria-label="Fermer" onclick="cm2()">✕</button><button class="pf-ib r" aria-label="Paramètres" onclick="profSettings()">⚙️</button></div>
  <div class="pf-id"><div class="pf-ring" style="--p:${i.pct}"><span class="pf-av" style="background:${ic().bg}">${glyph(ic())}</span><b class="pf-lv">${i.lv}</b></div>
   <h2 class="pf-nm">${esc(acct().name)}</h2><div class="pf-tt">${esc(LV.titleOf(i.lv))}</div></div>
  <div class="pf-xp"><div class="pf-bar"><i style="width:${i.pct}%"></i></div>
   <small>${i.max?"Niveau maximum atteint 🎉":`Niveau ${i.lv} · ${num(i.into)} / ${num(i.need)} XP → niveau ${i.lv+1}`}</small></div>
  ${n?`<button class="pf-claim" onclick="profLv()">🎁 ${n} récompense${n>1?"s":""} de niveau à réclamer</button>`:""}
  <div class="pf-acts"><button class="pf-b s" onclick="profCus()">🎨<br>Personnaliser</button><button class="pf-b s" onclick="profLv()">🏅<br>Niveaux</button><button class="pf-b s" onclick="profFr()">👥<br>Amis</button></div>
  <h3>⭐ Carte préférée</h3>
  <div class="pf-pad">${f?`<div class="big pfav" onclick="profPick('f')">${kard(f,0,"")}</div>`:`<div class="slot pfav0" onclick="profPick('f')">＋<small>Choisir ma carte préférée</small></div>`}</div>
  <h3>⚔️ Mon équipe <small class="hint">(affichage uniquement)</small></h3>
  <div class="pf-pad"><div class="team">${tm}</div></div>
  <h3>📊 Statistiques</h3>
  <div class="pf-grid">
   ${statBox("🃏",num(s.tot),"Cartes",s.uni+"/"+s.all+" différentes")}
   ${statBox("✨",num(s.shT),"Shiny",s.shU+" différent"+(s.shU>1?"s":""))}
   ${statBox("🏆",num(wins),"Victoires",bat?Math.round(wins/bat*100)+" % de réussite":"")}
   ${statBox("⚔️",num(bat),"Combats")}
   ${statBox("🛡️",num(stq("flawless")),"Sans perte d’allié")}
   ${statBox("💥",num(stq("ult")),"Ultimes lancés")}
   ${statBox("🗼",num(s.floors),"Étages de la Tour",stq("boss")?num(stq("boss"))+" boss vaincu"+(stq("boss")>1?"s":""):"")}
   ${statBox("🎴",num(stq("summon")),"Invocations")}
   ${statBox("📅",num(stq("dqdone")+stq("wqdone")),"Quêtes terminées")}
   ${statBox("🏅",s.ach+(s.achAll?"/"+s.achAll:""),"Succès")}
  </div>
  <h3>📚 Collection</h3>
  <div class="pf-col"><div class="pf-bar"><i style="width:${colPct}%"></i></div><small>${colPct} % · ${s.uni} / ${s.all} cartes différentes</small></div>
  <h3>🧾 Informations</h3>
  <div class="pf-info">
   <div><span>🏷️ Titre</span><b>${esc(LV.titleOf(i.lv))}</b></div>
   <div><span>✨ Carte la plus rare</span><b>${esc(s.best)}</b></div>
   <div><span>💎 Diamants</span><b>${num(S.d)}</b></div>
   <div><span>💚 Émeraudes</span><b>${num(S.em)}</b></div>
   <div><span>🎂 Joueur depuis</span><b>${cr?dateFr(cr):"—"}</b></div>
   <div><span>🌐 Profil en ligne</span><b>${m&&m.username?esc(m.username):"Non connecté"}</b></div>
  </div>
  <div class="pf-acts two" style="padding:14px 14px 0"><button class="pf-b s" onclick="sgAcc()">👤 Compte</button><button class="pf-b s" onclick="cm2()">Fermer</button></div>
 </div>`;
 NET.sync().catch(()=>{});
}

/* =====================================================================
   NIVEAUX
   ===================================================================== */
let LVMSG="";
function levels(keep){
 go();
 const old=document.getElementById("pf-ll"),top=keep&&old?old.scrollTop:null,i=LV.info(),n=LV.claimable(),max=LV.CFG.max;
 let rows="";
 for(let L=1;L<=max;L++){
  const r=LV.reward(L),got=LV.claimed(L),ok=L<=i.lv,cur=L==i.lv,tt=LV.TITLES.find(t=>t[0]==L&&L>1);
  rows+=`<div class="pf-lr${got?" cl":ok?" ok":""}${cur?" cur":""}${(r.e||r.sp)?" ms":""}"${cur?' id="pf-cur"':""}><b class="pf-ln">${L}</b>`+
   `<div class="pf-lt">${esc(LV.rewardText(r))}${tt?`<em>🏷️ Nouveau titre : ${esc(tt[1])}</em>`:""}</div>`+
   (got?`<i>✓</i>`:ok?`<button onclick="profClaim(${L})">Réclamer</button>`:`<i>🔒</i>`)+`</div>`}
 const src=LV.SOURCES.map(o=>`<div><span>${esc(o.n)}</span><b>+${o.xp} XP</b></div>`).join("");
 box().innerHTML=shell("🏅 Niveaux",`
  <div class="pf-sum"><b>${i.lv}</b><div><strong>${esc(LV.titleOf(i.lv))}</strong><small>${i.max?"Niveau maximum":num(i.into)+" / "+num(i.need)+" XP pour le niveau "+(i.lv+1)}</small><div class="pf-bar" style="margin-top:6px"><i style="width:${i.pct}%"></i></div></div></div>
  ${LVMSG?`<p class="pf-ok">${esc(LVMSG)}</p>`:""}
  <div class="pf-pad"><button class="pf-b wide" ${n?"":"disabled"} onclick="profClaimAll()">🎁 Tout réclamer${n?" ("+n+")":""}</button></div>
  <details class="pf-src"><summary>📈 Comment gagner de l’XP ?</summary>${src}</details>
  <div class="pf-ll" id="pf-ll">${rows}</div>`);
 const l=document.getElementById("pf-ll"),c=document.getElementById("pf-cur");
 if(l){if(top!=null)l.scrollTop=top;else if(c)l.scrollTop=Math.max(0,c.offsetTop-l.clientHeight/2+c.offsetHeight/2)}}
function profLv(){clk();LVMSG="";levels()}
function profClaim(L){const r=LV.claim(L);if(!r)return;try{coin()}catch(e){}
 LVMSG="🎁 Niveau "+L+" : "+LV.rewardText(r);try{render()}catch(e){}levels(true)}
function profClaimAll(){const got=LV.claimAll();if(!got.length)return;try{coin()}catch(e){}
 LVMSG="🎁 "+got.length+" niveau"+(got.length>1?"x":"")+" réclamé"+(got.length>1?"s":"")+" : "+LV.rewardText(LV.sum(got));try{render()}catch(e){}levels(true)}

/* =====================================================================
   AMIS (Supabase)
   ===================================================================== */
const FR={list:null,res:null,q:"",err:"",msg:"",em:"",busy:false};
function plRow(p,btns){
 const i=icOf(p&&p.icon);
 return `<div class="pf-pl"><span class="pf-av s" style="background:${i.bg}">${glyph(i)}</span><div class="pf-pn"><b>${p?esc(p.username):"Joueur masqué"}</b><small>${p?"Niveau "+(+p.level||1):"Profil non visible"}</small></div><div class="pf-pa">${btns}</div></div>`}
const msgs=()=>(FR.err?`<p class="pf-err">${esc(FR.err)}</p>`:"")+(FR.msg?`<p class="pf-ok">${esc(FR.msg)}</p>`:"");

function frLogin(){
 go();const b=FR.busy?" disabled":"";
 box().innerHTML=shell("👥 Amis",`<div class="pf-pad">
  <p class="hint">Crée un compte en ligne (email + mot de passe) pour rechercher d’autres joueurs et les ajouter en amis. Il est séparé de ton compte local : ta sauvegarde n’est pas envoyée, seul ton profil public l’est (pseudo, niveau, icône, bannière, carte préférée, équipe, statistiques).</p>
  ${msgs()}
  <input id="pf-em" class="pf-in" type="email" placeholder="Email" autocomplete="email" value="${esc(FR.em)}">
  <input id="pf-pw" class="pf-in" type="password" placeholder="Mot de passe (6 caractères minimum)" autocomplete="current-password" onkeydown="if(event.key=='Enter')profNetAuth('in')">
  <div class="pf-acts two"><button class="pf-b"${b} onclick="profNetAuth('in')">Se connecter</button><button class="pf-b s"${b} onclick="profNetAuth('up')">Créer un compte</button></div></div>`)}
async function profNetAuth(mode){
 if(FR.busy)return;
 const em=val("pf-em").trim(),pw=val("pf-pw");FR.em=em;
 if(!em||!pw){FR.err="Renseigne ton email et ton mot de passe.";return frLogin()}
 if(mode=="up"&&pw.length<6){FR.err="Mot de passe : 6 caractères minimum.";return frLogin()}
 FR.err="";FR.msg="Connexion…";FR.busy=true;frLogin();
 try{
  const r=mode=="up"?await NET.signUp(em,pw):await NET.signIn(em,pw);
  FR.busy=false;
  if(r&&r.confirm){FR.msg="Compte créé ! Vérifie ta boîte mail pour confirmer l’adresse, puis reviens te connecter.";return frLogin()}
  FR.msg="";FR.list=null;FR.res=null;frDraw(true)}
 catch(e){FR.busy=false;FR.msg="";FR.err=e.message;frLogin()}}

function frName(){
 go();
 box().innerHTML=shell("👥 Pseudo en ligne",`<div class="pf-pad">
  <p class="hint">Choisis le pseudo que les autres joueurs verront (2 à 20 caractères, unique).</p>${msgs()}
  <input id="pf-un" class="pf-in" type="text" maxlength="20" placeholder="Pseudo en ligne" value="${esc(FR.un!=null?FR.un:acct().name.slice(0,20))}" onkeydown="if(event.key=='Enter')profNetName()">
  <div class="pf-acts two"><button class="pf-b" onclick="profNetName()">Valider</button><button class="pf-b s" onclick="profNetOut()">Se déconnecter</button></div></div>`)}
async function profNetName(){
 const un=val("pf-un");FR.un=un;FR.err="";
 try{await NET.claimName(un);FR.un=null;FR.msg="";FR.list=null;frDraw(true)}
 catch(e){FR.err=e.message;frName()}}
async function profNetOut(){await NET.signOut();FR.list=null;FR.res=null;FR.err="";FR.msg="";FR.un=null;frLogin()}

async function frDraw(load){
 const tk=go(),m=NET.me();
 if(!m)return frLogin();
 if(!m.username)return frName();
 if(load||!FR.list){
  box().innerHTML=shell("👥 Amis",`<p class="hint">Chargement…</p>`);
  try{FR.list=await NET.friends()}catch(e){FR.err=e.message;FR.list=FR.list||[]}
  if(tk!==NAV)return;
  if(!NET.me())return frLogin()}
 const L=FR.list,fr=L.filter(x=>x.status=="accepted"),inc=L.filter(x=>x.incoming),out=L.filter(x=>x.outgoing),V=u=>NET.isUuid(u);
 const resHTML=FR.res==null?"":
  `<div class="pf-sec">Résultats</div><div class="pf-pad">${FR.res.length?FR.res.map(p=>{
   const rel=L.find(x=>x.uid==p.user_id);let act;
   if(!rel)act=`<button class="pf-b sm" onclick="profAdd('${p.user_id}')">➕ Ajouter</button>`;
   else if(rel.incoming)act=`<button class="pf-b sm" onclick="profAccept(${rel.id})">✔ Accepter</button>`;
   else if(rel.outgoing)act=`<small>Demande envoyée</small>`;
   else act=`<small>Ami ✓</small>`;
   return V(p.user_id)?plRow(p,`<button class="pf-b s sm" onclick="profView('${p.user_id}')">Voir</button>${act}`):""}).join(""):`<p class="hint">Aucun joueur trouvé.</p>`}</div>`;
 box().innerHTML=shell("👥 Amis",`
  <div class="pf-me"><span>Connecté : <b>${esc(m.username)}</b></span><button class="pf-b s sm" onclick="profNetOut()">Se déconnecter</button></div>
  ${msgs()}
  <div class="pf-srch"><input id="pf-q" class="pf-in" type="text" maxlength="30" placeholder="Rechercher un joueur…" value="${esc(FR.q)}" onkeydown="if(event.key=='Enter')profSearch()"><button class="pf-b" onclick="profSearch()">🔍</button></div>
  ${resHTML}
  ${inc.length?`<div class="pf-sec">📨 Demandes reçues (${inc.length})</div><div class="pf-pad">${inc.map(x=>V(x.uid)?plRow(x.p,`${x.p?`<button class="pf-b s sm" onclick="profView('${x.uid}')">Voir</button>`:""}<button class="pf-b sm" onclick="profAccept(${x.id})">✔</button><button class="pf-b s sm" onclick="profRemove(${x.id},1)">✖</button>`):"").join("")}</div>`:""}
  <div class="pf-sec">👥 Mes amis (${fr.length})</div><div class="pf-pad">${fr.length?fr.map(x=>V(x.uid)?plRow(x.p,`${x.p?`<button class="pf-b s sm" onclick="profView('${x.uid}')">Voir</button>`:""}<button class="pf-b s sm" aria-label="Retirer" onclick="profRemove(${x.id})">🗑️</button>`):"").join(""):`<p class="hint">Pas encore d’amis : cherche un joueur ci-dessus.</p>`}</div>
  ${out.length?`<div class="pf-sec">📤 Demandes envoyées (${out.length})</div><div class="pf-pad">${out.map(x=>V(x.uid)?plRow(x.p,`<button class="pf-b s sm" onclick="profRemove(${x.id},1)">Annuler</button>`):"").join("")}</div>`:""}`)}
function profFr(){clk();FR.err="";FR.msg="";FR.res=null;FR.q="";frDraw(true)}
async function profSearch(){
 const q=val("pf-q");FR.q=q;FR.err="";FR.msg="";const tk=NAV;
 try{FR.res=await NET.search(q)}catch(e){FR.err=e.message;FR.res=null}
 if(tk===NAV)frDraw(false)}
async function frAct(fn,ok){
 const tk=NAV;FR.err="";FR.msg="";
 try{await fn();if(ok)FR.msg=ok}catch(e){FR.err=e.message}
 if(tk===NAV){FR.list=null;frDraw(true)}}
function profAdd(uid){clk();frAct(()=>NET.request(uid),"Demande d’ami envoyée !")}
function profAccept(id){clk();frAct(()=>NET.accept(id),"Ami ajouté !")}
function profRemove(id,soft){if(!soft&&!confirm("Retirer cet ami ?"))return;clk();frAct(()=>NET.remove(id),soft?"":"Ami retiré.")}

/* ---------- Profil d'un autre joueur ---------- */
async function profView(uid){
 if(!NET.isUuid(uid))return;clk();
 const tk=go();box().innerHTML=shell("Profil",`<p class="hint">Chargement…</p>`,"profFr()");
 let p;try{p=await NET.getProfile(uid)}catch(e){if(tk===NAV)box().innerHTML=shell("Profil",`<p class="pf-err">${esc(e.message)}</p>`,"profFr()");return}
 if(tk!==NAV)return;
 if(!p){box().innerHTML=shell("Profil",`<p class="hint">Ce profil n’est pas visible.</p>`,"profFr()");return}
 const i=LV.infoFor(p.xp),st=p.stats&&typeof p.stats=="object"?p.stats:{},g=k=>+st[k]||0,ico=icOf(p.icon),f=cardOf(p.fav),
  team=(Array.isArray(p.team)?p.team:[]).map(cardOf).filter(Boolean),rel=(FR.list||[]).find(x=>x.uid==uid),
  me=NET.me(),self=me&&me.uid==uid,bat=g("battles"),
  act=self?"":!FR.list?"":!rel?`<button class="pf-b wide" onclick="profAddV('${uid}')">➕ Ajouter en ami</button>`
   :rel.incoming?`<button class="pf-b wide" onclick="profAcceptV(${rel.id},'${uid}')">✔ Accepter la demande</button>`
   :rel.outgoing?`<p class="hint">Demande d’ami envoyée.</p>`:`<p class="hint">Vous êtes amis ✓</p>`;
 box().innerHTML=`<div class="mb pm pf2">
  <div class="pf-ban" style="background:${bnOf(p.banner).bg}"><button class="pf-ib l" aria-label="Retour" onclick="profFr()">‹</button></div>
  <div class="pf-id"><div class="pf-ring" style="--p:${i.pct}"><span class="pf-av" style="background:${ico.bg}">${glyph(ico)}</span><b class="pf-lv">${i.lv}</b></div>
   <h2 class="pf-nm">${esc(p.username)}</h2><div class="pf-tt">${esc(LV.titleOf(i.lv))}</div></div>
  <div class="pf-xp"><small>${num(p.xp)} XP au total</small></div>
  <div class="pf-pad">${act}</div>
  ${f?`<h3>⭐ Carte préférée</h3><div class="pf-pad"><div class="big pfav">${kv(f)}</div></div>`:""}
  ${team.length?`<h3>⚔️ Équipe</h3><div class="pf-pad"><div class="team">${team.map(c=>`<div>${kv(c)}</div>`).join("")}</div></div>`:""}
  <h3>📊 Statistiques</h3>
  <div class="pf-grid">
   ${statBox("🃏",num(g("cards")),"Cartes",g("uni")&&g("all")?g("uni")+"/"+g("all")+" différentes":"")}
   ${statBox("✨",num(g("shiny")),"Shiny")}
   ${statBox("🏆",num(g("wins")),"Victoires",bat?Math.round(g("wins")/bat*100)+" % de réussite":"")}
   ${statBox("⚔️",num(bat),"Combats")}
   ${statBox("🗼",num(g("floors")),"Étages de la Tour",g("boss")?num(g("boss"))+" boss":"")}
   ${statBox("🎴",num(g("summons")),"Invocations")}
   ${statBox("📅",num(g("quests")),"Quêtes terminées")}
   ${statBox("🏅",g("ach")+(g("achAll")?"/"+g("achAll"):""),"Succès")}
  </div>
  <div class="pf-info" style="margin-top:12px">
   ${g("best")||st.best?`<div><span>✨ Carte la plus rare</span><b>${esc(String(st.best||""))}</b></div>`:""}
   ${g("since")?`<div><span>🎂 Joueur depuis</span><b>${dateFr(g("since"))}</b></div>`:""}
  </div>
  <div class="pf-acts two" style="padding:14px 14px 0"><button class="pf-b s" onclick="profFr()">‹ Amis</button><button class="pf-b s" onclick="cm2()">Fermer</button></div></div>`}
function profAddV(uid){clk();NET.request(uid).then(()=>{FR.list=null;return NET.friends()}).then(l=>{FR.list=l;profView(uid)}).catch(e=>{FR.err=e.message;profFr()})}
function profAcceptV(id,uid){clk();NET.accept(id).then(()=>NET.friends()).then(l=>{FR.list=l;profView(uid)}).catch(e=>{FR.err=e.message;profFr()})}

/* =====================================================================
   PARAMÈTRES
   ===================================================================== */
function settings(){
 go();
 const mu=Math.round((window.MUV?MUV():.5)*100),fx=Math.round(FXV*100),hid=!!P().hidden,m=NET.me();
 box().innerHTML=shell("⚙️ Paramètres",`
  <h3 class="pf-h">🔊 Son</h3>
  <div class="pf-pad">
   <label class="vr"><span>🎵 Musique <b id="v-mu">${mu}%</b></span><input type="range" min="0" max="100" value="${mu}" oninput="vs('mu',this.value)"></label>
   <label class="vr"><span>🔔 Effets <b id="v-fx">${fx}%</b></span><input type="range" min="0" max="100" value="${fx}" oninput="vs('fx',this.value)" onchange="sfx('click')"></label>
   <button class="pf-b s wide" onclick="mt();profSettings()">${mute?"🔇 Réactiver le son":"🔊 Tout couper"}</button>
  </div>
  <h3 class="pf-h">👁️ Confidentialité</h3>
  <div class="pf-pad"><div class="pf-tg"><span>Apparaître dans la recherche de joueurs</span><button class="pf-b sm${hid?" s":""}" onclick="profHide()">${hid?"Non":"Oui"}</button></div>
   <p class="hint" style="text-align:left">Si tu te masques, seuls tes amis peuvent voir ton profil en ligne.</p></div>
  <h3 class="pf-h">🌐 Compte en ligne</h3>
  <div class="pf-pad"><div class="pf-tg"><span>${m&&m.username?"Connecté : <b>"+esc(m.username)+"</b>":"Non connecté"}</span>${m&&m.username?`<button class="pf-b s sm" onclick="profNetOut()">Déconnexion</button>`:`<button class="pf-b sm" onclick="profFr()">Se connecter</button>`}</div></div>
  <h3 class="pf-h">💾 Sauvegarde et compte local</h3>
  <div class="pf-pad"><button class="pf-b s wide" style="margin-top:0" onclick="bk()">💾 Code de sauvegarde (export / import)</button><button class="pf-b s wide" onclick="sgAcc()">👤 Compte local</button></div>
  <p class="hint" style="padding:0 14px">Version du jeu : ${esc(String(window.SG_LOAD_MANIFEST&&SG_LOAD_MANIFEST.cacheVersion||"?"))}</p>`)}
function profHide(){const p=P();p.hidden=!p.hidden;save();clk();settings();NET.sync(true).catch(()=>{})}

Object.assign(window,{profLv,profClaim,profClaimAll,profFr,profNetAuth,profNetName,profNetOut,profSearch,profAdd,profAccept,profRemove,
 profView,profAddV,profAcceptV,profSettings:()=>{clk();settings()},profHide});
window.SGPUI={main,levels,settings,snapshot};
})();
