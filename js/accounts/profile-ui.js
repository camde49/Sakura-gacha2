/* =====================================================================
   PROFIL — fenêtres : profil, niveaux, amis (Supabase), profil d'un autre joueur, paramètres
   Chargé dans postLogin APRÈS profile.js, player-level.js et profile-net.js.
   Utilise : window.SGPROF (profile.js), window.SGLV (player-level.js), window.SGNET (profile-net.js).
   Expose window.SGPUI.main() (écran principal, appelé par profile.js) et les handlers onclick (prof…).

   MISE EN PAGE : la fenêtre (#md .mb) est une colonne flex limitée à la hauteur de l'écran avec défilement.
   Tous les blocs de .pf2 ont donc « flex:none » : sinon le navigateur les écrase (la bannière disparaissait sur mobile).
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
/* Affiche un écran et remet toujours le défilement tout en haut (on voit donc la bannière dès l'ouverture) */
function put(html){const b=box();b.innerHTML=html;try{b.scrollTop=0;const m=b.querySelector(".mb");if(m)m.scrollTop=0}catch(e){}}

/* ---------- Styles ---------- */
const css=document.createElement("style");
css.textContent=`
.pbtn{position:relative}
.pf-dot{position:absolute;top:-3px;right:-3px;width:14px;height:14px;border-radius:50%;background:#ff3b5c;border:2px solid #fff;box-shadow:0 0 8px rgba(255,59,92,.9);animation:pfPulse 1.6s ease-in-out infinite}
@keyframes pfPulse{50%{transform:scale(1.18)}}
@keyframes pfGlow{0%,100%{box-shadow:0 6px 20px rgba(0,0,0,.5),0 0 14px -2px var(--ac,#ff6fa8)}50%{box-shadow:0 6px 20px rgba(0,0,0,.5),0 0 26px 2px var(--ac,#ff6fa8)}}
@keyframes pfShine{0%{transform:translateX(-120%)}100%{transform:translateX(320%)}}
@keyframes pfIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}

/* --- fenêtre : colonne flex, rien ne doit rétrécir --- */
.mb.pf2{padding:0 0 18px!important;gap:0!important;align-items:stretch!important;text-align:center;overflow-x:hidden;overflow-y:auto;overscroll-behavior:contain;max-height:100%}
.mb.pf2 *{box-sizing:border-box}
.mb.pf2>*{flex:none}
.mb.pf2.prof .pfav,.mb.pf2 .pfav0{margin-left:auto;margin-right:auto}

/* --- héros : bannière + avatar + niveau --- */
.pf-hero{position:relative;flex:none;animation:pfIn .35s ease both}
.pf-ban{position:relative;height:150px;min-height:150px;background-size:cover;background-position:center;background-color:#3a2a5a}
.pf-ban::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35) 0,rgba(0,0,0,0) 38%,rgba(0,0,0,.6) 100%)}
.pf-ib{position:absolute;top:10px;z-index:3;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.35);background:rgba(0,0,0,.5);color:#fff;font-size:18px;line-height:1;cursor:pointer;padding:0;display:flex;align-items:center;justify-content:center}
.pf-ib.l{left:10px}.pf-ib.r{right:10px}
.pf-id{position:relative;z-index:2;margin-top:-58px;padding:0 14px}
.pf-ring{position:relative;width:116px;height:116px;margin:0 auto;border-radius:50%;padding:5px;background:conic-gradient(var(--ac,#ff6fa8) calc(var(--p)*1%),rgba(255,255,255,.22) 0);animation:pfGlow 3.2s ease-in-out infinite}
.pf-av{display:flex;align-items:center;justify-content:center;width:100%;height:100%;border-radius:50%;font-size:44px;border:4px solid var(--cd,#1d1530);overflow:hidden;background-size:cover;background-position:center}
.pf-av.s{width:48px;height:48px;flex:none;font-size:21px;border:2px solid rgba(255,255,255,.3)}
.pf-lv{position:absolute;right:-6px;bottom:-2px;min-width:40px;height:40px;padding:0 8px;border-radius:20px;background:linear-gradient(135deg,#ffe27a,#ff9a2f);color:#2a1b4a;font-size:17px;font-weight:900;display:flex;align-items:center;justify-content:center;border:3px solid var(--cd,#1d1530);box-shadow:0 2px 8px rgba(0,0,0,.5)}
.pf-nm{margin:10px 0 0;font-size:24px;letter-spacing:.2px}
.pf-tt{display:inline-block;margin-top:5px;padding:4px 14px;border-radius:14px;font-size:12px;font-weight:800;letter-spacing:.3px;background:linear-gradient(135deg,rgba(255,207,74,.22),rgba(255,154,47,.16));color:#ffd866;border:1px solid rgba(255,207,74,.45)}
.pf-xp{padding:14px 18px 0}
.pf-bar{position:relative;height:10px;border-radius:6px;background:rgba(128,128,160,.3);overflow:hidden}
.pf-bar i{position:relative;display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,var(--ac2,#7b5cff),var(--ac,#ff6fa8));transition:width .5s;overflow:hidden}
.pf-bar i::after{content:"";position:absolute;top:0;bottom:0;width:35%;background:linear-gradient(90deg,transparent,rgba(255,255,255,.45),transparent);animation:pfShine 2.6s ease-in-out infinite}
.pf-bar.big{height:18px;border-radius:9px;box-shadow:inset 0 1px 4px rgba(0,0,0,.4)}
.pf-bar.big i{border-radius:9px}
.pf-bar.big span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:800;text-shadow:0 1px 3px rgba(0,0,0,.8);color:#fff}
.pf-xp small{display:block;margin-top:6px;font-size:12px;opacity:.85}
.pf-claim{display:block;width:calc(100% - 28px);margin:12px 14px 0;padding:12px;border:0;border-radius:14px;background:linear-gradient(135deg,#ffe27a,#ff9a2f);color:#2a1b4a;font:inherit;font-weight:900;cursor:pointer;box-shadow:0 0 18px -2px #ffcf4a;animation:pfPulse 2.2s ease-in-out infinite}

/* --- tuiles d'action --- */
.pf-acts{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:14px 14px 0}
.pf-acts.two{grid-template-columns:1fr 1fr;padding:8px 0 0}
.pf-tile{display:flex;flex-direction:column;align-items:center;gap:6px;padding:10px 4px;border:1px solid rgba(255,255,255,.12);border-radius:16px;background:linear-gradient(160deg,rgba(255,255,255,.1),rgba(255,255,255,.03));color:var(--tx,#fff);font:inherit;font-size:12px;font-weight:700;cursor:pointer}
.pf-tile i{font-style:normal;width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:20px;background:linear-gradient(135deg,var(--ac2,#7b5cff),var(--ac,#ff6fa8));box-shadow:0 3px 10px rgba(0,0,0,.35)}
.pf-tile:active{transform:scale(.96)}

.pf-b{padding:11px 10px;border:0;border-radius:12px;background:linear-gradient(135deg,var(--ac2,#7b5cff),var(--ac,#ff6fa8));color:#fff;font:inherit;font-weight:800;font-size:13px;cursor:pointer}
.pf-b.s{background:var(--pn,rgba(128,128,160,.25));color:var(--tx,#fff)}
.pf-b.wide{display:block;width:100%;margin-top:8px}
.pf-b.sm{padding:7px 11px;font-size:12px;border-radius:10px}
.pf-b:disabled{opacity:.45;cursor:default}

/* --- titres de section --- */
.mb.pf2 h3{display:flex;align-items:center;gap:8px;margin:20px 14px 10px;text-align:left;font-size:15px}
.mb.pf2 h3::before{content:"";flex:none;width:4px;height:16px;border-radius:2px;background:linear-gradient(180deg,var(--ac,#ff6fa8),var(--ac2,#7b5cff))}
.mb.pf2 h3 small{font-weight:400;opacity:.65;font-size:11px}
.pf-pad{padding:0 14px;text-align:left}
.pf-glass{margin:0 14px;padding:12px 8px;border-radius:18px;background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.1)}

/* --- statistiques --- */
.pf-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:0 14px}
.pf-st{position:relative;padding:12px 8px 10px;border-radius:16px;text-align:center;border:1px solid rgba(255,255,255,.1);border-top:3px solid var(--c,#9aa3b2);background:linear-gradient(180deg,color-mix(in srgb,var(--c,#9aa3b2) 18%,transparent),rgba(255,255,255,.03))}
.pf-st em{display:flex;align-items:center;justify-content:center;width:34px;height:34px;margin:0 auto 4px;border-radius:50%;font-style:normal;font-size:17px;background:color-mix(in srgb,var(--c,#9aa3b2) 30%,rgba(0,0,0,.25))}
.pf-st b{display:block;font-size:22px;line-height:1.1}
.pf-st span{display:block;font-size:12px;opacity:.9;margin-top:2px}
.pf-st small{display:block;font-size:10.5px;opacity:.7;margin-top:2px}
.pf-info{margin:0 14px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);overflow:hidden;text-align:left}
.pf-info>div{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 14px;font-size:13px;border-bottom:1px solid rgba(255,255,255,.08)}
.pf-info>div:last-child{border:0}
.pf-info b{text-align:right}
.pf-col{padding:0 14px 4px}.pf-col small{display:block;margin-top:6px;font-size:12px;opacity:.85;text-align:left}

/* --- écrans secondaires --- */
.pf-top{display:flex;align-items:center;gap:8px;padding:14px 14px 6px}
.pf-top h2{margin:0;font-size:19px;flex:1;text-align:left}
.pf-back{border:0;border-radius:12px;padding:9px 13px;background:var(--pn,rgba(128,128,160,.25));color:var(--tx,#fff);font:inherit;font-size:13px;font-weight:700;cursor:pointer}
.pf-in{width:100%;padding:11px 12px;margin:5px 0;border-radius:12px;border:1px solid rgba(128,128,160,.5);background:rgba(0,0,0,.25);color:inherit;font:inherit;font-size:16px}
.pf-err{color:#ff9aa8;font-size:13px;margin:8px 14px;font-weight:700;text-align:left}
.pf-ok{color:#6dffb4;font-size:13px;margin:8px 14px;font-weight:700;text-align:left}
.pf-sum{display:flex;align-items:center;gap:14px;margin:8px 14px 0;padding:12px 14px;border-radius:18px;background:linear-gradient(135deg,rgba(255,207,74,.18),rgba(255,255,255,.04));border:1px solid rgba(255,207,74,.35);text-align:left}
.pf-sum>b{flex:none;width:58px;height:58px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:26px;color:#2a1b4a;background:linear-gradient(135deg,#ffe27a,#ff9a2f);box-shadow:0 0 16px -2px #ffcf4a}
.pf-sum div{flex:1;min-width:0}.pf-sum small{display:block;font-size:12px;opacity:.85;margin-top:2px}
.pf-ll{position:relative;max-height:46vh;overflow:auto;margin:10px 14px 0;padding:0 2px 0 0}
.pf-lr{position:relative;display:flex;align-items:center;gap:10px;padding:10px;margin:7px 0;border-radius:14px;background:rgba(255,255,255,.06);border:2px solid transparent;text-align:left}
.pf-lr .pf-ln{flex:none;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(128,128,160,.35);font-size:14px;font-weight:800}
.pf-lr .pf-lt{flex:1;min-width:0;font-size:13px;font-weight:700;line-height:1.35}
.pf-lr .pf-lt em{display:block;font-style:normal;font-size:11px;color:#ffd866;font-weight:800}
.pf-lr>i{font-style:normal;flex:none;font-size:18px;opacity:.8}
.pf-lr button{flex:none;border:0;border-radius:10px;padding:8px 11px;background:linear-gradient(135deg,#2fd18a,#1faa6b);color:#fff;font:inherit;font-size:12px;font-weight:800;cursor:pointer}
.pf-lr.ok{border-color:#ffcf4a;box-shadow:0 0 12px -3px #ffcf4a;background:linear-gradient(135deg,rgba(255,207,74,.14),rgba(255,255,255,.05))}
.pf-lr.cl{opacity:.55}
.pf-lr.ms .pf-ln{background:linear-gradient(135deg,#ffe27a,#ff9a2f);color:#2a1b4a}
.pf-lr.cur{border-color:var(--ac,#ff6fa8)}
.pf-src{margin:12px 14px 0;border-radius:14px;background:rgba(255,255,255,.06);padding:10px 14px;text-align:left}
.pf-src summary{cursor:pointer;font-weight:800;font-size:13px}
.pf-src div{display:flex;justify-content:space-between;gap:8px;font-size:12.5px;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.08)}
.pf-src div:last-child{border:0}
.pf-pl{display:flex;align-items:center;gap:10px;padding:9px 10px;margin:7px 0;border-radius:14px;background:rgba(255,255,255,.06);text-align:left}
.pf-pn{flex:1;min-width:0}.pf-pn b{display:block;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pf-pn small{font-size:11.5px;opacity:.8}
.pf-pa{display:flex;gap:6px;flex:none;flex-wrap:wrap;justify-content:flex-end}
.pf-sec{margin:18px 14px 2px;text-align:left;font-size:13px;font-weight:800;opacity:.95}
.pf-srch{display:flex;gap:6px;padding:10px 14px 0}.pf-srch .pf-in{margin:0}
.pf-me{margin:8px 14px 0;font-size:12.5px;opacity:.9;text-align:left}
.pf-tg{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:11px 14px;border-radius:14px;background:rgba(255,255,255,.06);text-align:left;font-size:13px}
.mb.pf2 .vr{display:block;margin:10px 0;text-align:left}
.mb.pf2 .vr span{display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px}
.mb.pf2 .vr input{width:100%}
@media (prefers-reduced-motion:reduce){.pf-ring,.pf-claim,.pf-dot,.pf-bar i::after{animation:none}}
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
const rc=r=>{try{return R[r].p||R[r].c}catch(e){return"#9aa3b2"}};

/* Profil public envoyé à Supabase (colonnes de sg_profiles) */
function snapshot(){
 const i=LV.info(),p=P(),s=stats(),cv=x=>{const c=card(x);return c?{n:c.n,sh:c.sh?1:0}:null};
 return{level:i.lv,xp:i.xp,icon:ic().id,banner:bn().id,fav:cv(p.fav),team:p.team.map(cv),hidden:!!p.hidden,
  stats:{cards:s.tot,uni:s.uni,all:s.all,shiny:s.shT,wins:stq("win"),battles:stq("battle"),flawless:stq("flawless"),ult:stq("ult"),
   floors:s.floors,boss:stq("boss"),summons:stq("summon"),quests:stq("dqdone")+stq("wqdone"),ach:s.ach,achAll:s.achAll,best:s.best,since:since()}}}
PF.snapshot=snapshot;

const shell=(title,body,back)=>`<div class="mb pm prof pf2"><div class="pf-top"><button class="pf-back" onclick="${back||"profOpen()"}">‹ Retour</button><h2>${title}</h2></div>${body}</div>`;
const statBox=(c,ic_,v,l,sub)=>`<div class="pf-st" style="--c:${c}"><em>${ic_}</em><b>${v}</b><span>${l}</span>${sub?`<small>${sub}</small>`:""}</div>`;
const cardOf=x=>{if(!x||typeof x.n!="string")return null;const c=POOL.find(q=>q.n==x.n);return c?{...c,sh:x.sh?1:0}:null};
const kv=c=>kard(c,0,"").replace(/<em>×\d+<\/em>/,"");   /* carte d'un autre joueur : sans mon compteur d'exemplaires */
function hero(o){
 return `<div class="pf-hero"><div class="pf-ban" style="background:${o.bg}"></div>${o.btns||""}
  <div class="pf-id"><div class="pf-ring" style="--p:${o.pct}"><span class="pf-av" style="background:${o.av}">${o.g}</span><b class="pf-lv">${o.lv}</b></div>
  <h2 class="pf-nm">${o.name}</h2><div class="pf-tt">${o.title}</div></div></div>`}

/* =====================================================================
   ÉCRAN PRINCIPAL
   ===================================================================== */
function main(){
 go();
 const p=P(),s=stats(),i=LV.info(),f=card(p.fav),n=LV.claimable(),wins=stq("win"),bat=stq("battle");
 const tm=p.team.map((t,j)=>{const c=card(t);
  return c?`<div onclick="profPick(${j})">${kard(c,0,"")}</div>`:`<div class="slot" onclick="profPick(${j})">＋</div>`}).join("");
 const m=NET.me(),cr=since(),colPct=s.all?Math.round(s.uni/s.all*100):0;
 put(`<div class="mb pm prof pf2">
  ${hero({bg:bn().bg,av:ic().bg,g:glyph(ic()),pct:i.pct,lv:i.lv,name:esc(acct().name),title:esc(LV.titleOf(i.lv)),
   btns:`<button class="pf-ib l" aria-label="Fermer" onclick="cm2()">✕</button><button class="pf-ib r" aria-label="Paramètres" onclick="profSettings()">⚙️</button>`})}
  <div class="pf-xp"><div class="pf-bar big"><i style="width:${i.pct}%"></i><span>${i.max?"MAX":num(i.into)+" / "+num(i.need)+" XP"}</span></div>
   <small>${i.max?"Niveau maximum atteint 🎉":`Niveau ${i.lv} → niveau ${i.lv+1}`}</small></div>
  ${n?`<button class="pf-claim" onclick="profLv()">🎁 ${n} récompense${n>1?"s":""} de niveau à réclamer</button>`:""}
  <div class="pf-acts"><button class="pf-tile" onclick="profCus()"><i>🎨</i>Personnaliser</button><button class="pf-tile" onclick="profLv()"><i>🏅</i>Niveaux</button><button class="pf-tile" onclick="profFr()"><i>👥</i>Amis</button></div>
  <h3>⭐ Carte préférée</h3>
  <div class="pf-glass">${f?`<div class="big pfav" onclick="profPick('f')">${kard(f,0,"")}</div>`:`<div class="slot pfav0" onclick="profPick('f')">＋<small>Choisir ma carte préférée</small></div>`}</div>
  <h3>⚔️ Mon équipe <small>(affichage uniquement)</small></h3>
  <div class="pf-glass"><div class="team">${tm}</div></div>
  <h3>📊 Statistiques</h3>
  <div class="pf-grid">
   ${statBox("#ff6fa8","🃏",num(s.tot),"Cartes",s.uni+"/"+s.all+" différentes")}
   ${statBox("#c36bff","✨",num(s.shT),"Shiny",s.shU+" différent"+(s.shU>1?"s":""))}
   ${statBox("#ffcf4a","🏆",num(wins),"Victoires",bat?Math.round(wins/bat*100)+" % de réussite":"")}
   ${statBox("#4da3ff","⚔️",num(bat),"Combats")}
   ${statBox("#2fbf71","🛡️",num(stq("flawless")),"Sans perte d’allié")}
   ${statBox("#ff9a3d","💥",num(stq("ult")),"Ultimes lancés")}
   ${statBox("#9b5cff","🗼",num(s.floors),"Étages de la Tour",stq("boss")?num(stq("boss"))+" boss vaincu"+(stq("boss")>1?"s":""):"")}
   ${statBox("#ff5ad1","🎴",num(stq("summon")),"Invocations")}
   ${statBox("#3dd6c8","📅",num(stq("dqdone")+stq("wqdone")),"Quêtes terminées")}
   ${statBox("#ffd866","🏅",s.ach+(s.achAll?"/"+s.achAll:""),"Succès")}
  </div>
  <h3>📚 Collection</h3>
  <div class="pf-col"><div class="pf-bar big"><i style="width:${colPct}%"></i><span>${colPct} %</span></div><small>${s.uni} / ${s.all} cartes différentes</small></div>
  <h3>🧾 Informations</h3>
  <div class="pf-info">
   <div><span>🏷️ Titre</span><b>${esc(LV.titleOf(i.lv))}</b></div>
   <div><span>✨ Carte la plus rare</span><b style="color:${rc(s.best)}">${esc(s.best)}</b></div>
   <div><span>💎 Diamants</span><b>${num(S.d)}</b></div>
   <div><span>💚 Émeraudes</span><b>${num(S.em)}</b></div>
   <div><span>🎂 Joueur depuis</span><b>${cr?dateFr(cr):"—"}</b></div>
   <div><span>🌐 Profil en ligne</span><b>${m&&m.username?(P().hidden?"Masqué":"Visible"):"Indisponible"}</b></div>
  </div>
  <div class="pf-acts two" style="padding:16px 14px 0"><button class="pf-b s" onclick="sgOut()">🚪 Se déconnecter</button><button class="pf-b s" onclick="cm2()">Fermer</button></div>
 </div>`);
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
 put(shell("🏅 Niveaux",`
  <div class="pf-sum"><b>${i.lv}</b><div><strong>${esc(LV.titleOf(i.lv))}</strong><small>${i.max?"Niveau maximum":num(i.into)+" / "+num(i.need)+" XP pour le niveau "+(i.lv+1)}</small><div class="pf-bar" style="margin-top:8px"><i style="width:${i.pct}%"></i></div></div></div>
  ${LVMSG?`<p class="pf-ok">${esc(LVMSG)}</p>`:""}
  <div class="pf-pad" style="margin-top:6px"><button class="pf-b wide" ${n?"":"disabled"} onclick="profClaimAll()">🎁 Tout réclamer${n?" ("+n+")":""}</button></div>
  <details class="pf-src"><summary>📈 Comment gagner de l’XP ?</summary>${src}</details>
  <div class="pf-ll" id="pf-ll">${rows}</div>`));
 const l=document.getElementById("pf-ll"),c=document.getElementById("pf-cur");
 if(l){if(top!=null)l.scrollTop=top;else if(c)l.scrollTop=Math.max(0,c.offsetTop-l.clientHeight/2+c.offsetHeight/2)}}
function profLv(){clk();LVMSG="";levels()}
function profClaim(L){const r=LV.claim(L);if(!r)return;try{coin()}catch(e){}
 LVMSG="🎁 Niveau "+L+" : "+LV.rewardText(r);try{render()}catch(e){}levels(true)}
function profClaimAll(){const got=LV.claimAll();if(!got.length)return;try{coin()}catch(e){}
 LVMSG="🎁 "+got.length+" niveau"+(got.length>1?"x":"")+" réclamé"+(got.length>1?"s":"")+" : "+LV.rewardText(LV.sum(got));try{render()}catch(e){}levels(true)}

/* =====================================================================
   AMIS (Supabase) — automatique : on utilise la session du compte en ligne
   ===================================================================== */
const FR={list:null,res:null,q:"",err:"",msg:""};
function plRow(p,btns){
 const i=icOf(p&&p.icon);
 return `<div class="pf-pl"><span class="pf-av s" style="background:${i.bg}">${glyph(i)}</span><div class="pf-pn"><b>${p?esc(p.username):"Joueur masqué"}</b><small>${p?"Niveau "+(+p.level||1):"Profil non visible"}</small></div><div class="pf-pa">${btns}</div></div>`}
const msgs=()=>(FR.err?`<p class="pf-err">${esc(FR.err)}</p>`:"")+(FR.msg?`<p class="pf-ok">${esc(FR.msg)}</p>`:"");

async function frDraw(load){
 const tk=go(),m=NET.me();
 if(!NET.ready()||!m){
  put(shell("👥 Amis",`<p class="pf-err">${NET.ready()?"Connexion en ligne indisponible : reconnecte-toi (bouton Se déconnecter du profil).":"Fonction indisponible : mets à jour js/accounts/cloud.js (voir instructions)."}</p>`));return}
 if(load||!FR.list){
  put(shell("👥 Amis",`<p class="hint">Chargement…</p>`));
  try{await NET.sync(true).catch(()=>{});FR.list=await NET.friends()}catch(e){FR.err=e.message;FR.list=FR.list||[]}
  if(tk!==NAV)return}
 const L=FR.list,fr=L.filter(x=>x.status=="accepted"),inc=L.filter(x=>x.incoming),out=L.filter(x=>x.outgoing),V=u=>NET.isUuid(u);
 const resHTML=FR.res==null?"":
  `<div class="pf-sec">Résultats</div><div class="pf-pad">${FR.res.length?FR.res.map(p=>{
   const rel=L.find(x=>x.uid==p.user_id);let act;
   if(!rel)act=`<button class="pf-b sm" onclick="profAdd('${p.user_id}')">➕ Ajouter</button>`;
   else if(rel.incoming)act=`<button class="pf-b sm" onclick="profAccept(${rel.id})">✔ Accepter</button>`;
   else if(rel.outgoing)act=`<small>Demande envoyée</small>`;
   else act=`<small>Ami ✓</small>`;
   return V(p.user_id)?plRow(p,`<button class="pf-b s sm" onclick="profView('${p.user_id}')">Voir</button>${act}`):""}).join(""):`<p class="hint">Aucun joueur trouvé.</p>`}</div>`;
 put(shell("👥 Amis",`
  <div class="pf-me">Ton pseudo en ligne : <b>${esc(m.username||"")}</b>${P().hidden?" · profil masqué":""}</div>
  ${msgs()}
  <div class="pf-srch"><input id="pf-q" class="pf-in" type="text" maxlength="30" placeholder="Rechercher un joueur par pseudo…" value="${esc(FR.q)}" onkeydown="if(event.key=='Enter')profSearch()"><button class="pf-b" onclick="profSearch()">🔍</button></div>
  ${resHTML}
  ${inc.length?`<div class="pf-sec">📨 Demandes reçues (${inc.length})</div><div class="pf-pad">${inc.map(x=>V(x.uid)?plRow(x.p,`${x.p?`<button class="pf-b s sm" onclick="profView('${x.uid}')">Voir</button>`:""}<button class="pf-b sm" onclick="profAccept(${x.id})">✔</button><button class="pf-b s sm" onclick="profRemove(${x.id},1)">✖</button>`):"").join("")}</div>`:""}
  <div class="pf-sec">👥 Mes amis (${fr.length})</div><div class="pf-pad">${fr.length?fr.map(x=>V(x.uid)?plRow(x.p,`${x.p?`<button class="pf-b s sm" onclick="profView('${x.uid}')">Voir</button>`:""}<button class="pf-b s sm" aria-label="Retirer" onclick="profRemove(${x.id})">🗑️</button>`):"").join(""):`<p class="hint">Pas encore d’amis : cherche un joueur ci-dessus.</p>`}</div>
  ${out.length?`<div class="pf-sec">📤 Demandes envoyées (${out.length})</div><div class="pf-pad">${out.map(x=>V(x.uid)?plRow(x.p,`<button class="pf-b s sm" onclick="profRemove(${x.id},1)">Annuler</button>`):"").join("")}</div>`:""}`))}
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
 const tk=go();put(shell("Profil",`<p class="hint">Chargement…</p>`,"profFr()"));
 let p;try{p=await NET.getProfile(uid)}catch(e){if(tk===NAV)put(shell("Profil",`<p class="pf-err">${esc(e.message)}</p>`,"profFr()"));return}
 if(tk!==NAV)return;
 if(!p){put(shell("Profil",`<p class="hint">Ce profil n’est pas visible.</p>`,"profFr()"));return}
 const i=LV.infoFor(p.xp),st=p.stats&&typeof p.stats=="object"?p.stats:{},g=k=>+st[k]||0,ico=icOf(p.icon),f=cardOf(p.fav),
  team=(Array.isArray(p.team)?p.team:[]).map(cardOf).filter(Boolean),rel=(FR.list||[]).find(x=>x.uid==uid),
  me=NET.me(),self=me&&me.uid==uid,bat=g("battles"),best=typeof st.best=="string"?st.best:"",
  act=self?"":!FR.list?"":!rel?`<button class="pf-b wide" onclick="profAddV('${uid}')">➕ Ajouter en ami</button>`
   :rel.incoming?`<button class="pf-b wide" onclick="profAcceptV(${rel.id},'${uid}')">✔ Accepter la demande</button>`
   :rel.outgoing?`<p class="hint">Demande d’ami envoyée.</p>`:`<p class="hint">Vous êtes amis ✓</p>`;
 put(`<div class="mb pm prof pf2">
  ${hero({bg:bnOf(p.banner).bg,av:ico.bg,g:glyph(ico),pct:i.pct,lv:i.lv,name:esc(p.username),title:esc(LV.titleOf(i.lv)),
   btns:`<button class="pf-ib l" aria-label="Retour" onclick="profFr()">‹</button><button class="pf-ib r" aria-label="Fermer" onclick="cm2()">✕</button>`})}
  <div class="pf-xp"><small>${num(p.xp)} XP au total</small></div>
  <div class="pf-pad">${act}</div>
  ${f?`<h3>⭐ Carte préférée</h3><div class="pf-glass"><div class="big pfav">${kv(f)}</div></div>`:""}
  ${team.length?`<h3>⚔️ Équipe</h3><div class="pf-glass"><div class="team">${team.map(c=>`<div>${kv(c)}</div>`).join("")}</div></div>`:""}
  <h3>📊 Statistiques</h3>
  <div class="pf-grid">
   ${statBox("#ff6fa8","🃏",num(g("cards")),"Cartes",g("uni")&&g("all")?g("uni")+"/"+g("all")+" différentes":"")}
   ${statBox("#c36bff","✨",num(g("shiny")),"Shiny")}
   ${statBox("#ffcf4a","🏆",num(g("wins")),"Victoires",bat?Math.round(g("wins")/bat*100)+" % de réussite":"")}
   ${statBox("#4da3ff","⚔️",num(bat),"Combats")}
   ${statBox("#9b5cff","🗼",num(g("floors")),"Étages de la Tour",g("boss")?num(g("boss"))+" boss":"")}
   ${statBox("#ff5ad1","🎴",num(g("summons")),"Invocations")}
   ${statBox("#3dd6c8","📅",num(g("quests")),"Quêtes terminées")}
   ${statBox("#ffd866","🏅",g("ach")+(g("achAll")?"/"+g("achAll"):""),"Succès")}
  </div>
  <h3>🧾 Informations</h3>
  <div class="pf-info">
   <div><span>🏷️ Titre</span><b>${esc(LV.titleOf(i.lv))}</b></div>
   ${best?`<div><span>✨ Carte la plus rare</span><b style="color:${rc(best)}">${esc(best)}</b></div>`:""}
   ${g("since")?`<div><span>🎂 Joueur depuis</span><b>${dateFr(g("since"))}</b></div>`:""}
  </div>
  <div class="pf-acts two" style="padding:16px 14px 0"><button class="pf-b s" onclick="profFr()">‹ Amis</button><button class="pf-b s" onclick="cm2()">Fermer</button></div></div>`)}
function profAddV(uid){clk();NET.request(uid).then(()=>NET.friends()).then(l=>{FR.list=l;profView(uid)}).catch(e=>{FR.err=e.message;profFr()})}
function profAcceptV(id,uid){clk();NET.accept(id).then(()=>NET.friends()).then(l=>{FR.list=l;profView(uid)}).catch(e=>{FR.err=e.message;profFr()})}

/* =====================================================================
   PARAMÈTRES — mêmes réglages que le menu 🔊 du jeu (vm() de audio-engine.js) : Musique, Effets, Voix, Vidéos
   Les curseurs appellent vs(clé, valeur) du jeu : rien n'est dupliqué, les deux menus restent synchronisés.
   ===================================================================== */
function settings(){
 go();
 const p=x=>Math.round((+x||0)*100),mu=p(window.MUV?MUV():.5),
  row=(k,i_,lb,v,ex)=>`<label class="vr"><span>${i_} ${lb} <b id="v-${k}">${v}%</b></span><input type="range" min="0" max="100" value="${v}" oninput="vs('${k}',this.value)"${ex||""}></label>`,
  hid=!!P().hidden,m=NET.me();
 put(shell("⚙️ Paramètres",`
  <h3>🔊 Son</h3>
  <div class="pf-pad">
   ${row("mu","🎵","Musique",mu)}${row("fx","🔔","Effets",p(FXG)," onchange=\"sfx('click')\"")}${row("vo","🗣️","Voix",p(VCV))}${row("vd","🎬","Vidéos",p(VDV))}
   <button class="pf-b s wide" onclick="mt();profSettings()">${mute?"🔇 Réactiver le son":"🔊 Tout couper"}</button>
  </div>
  <h3>👁️ Confidentialité</h3>
  <div class="pf-pad"><div class="pf-tg"><span>Apparaître dans la recherche de joueurs</span><button class="pf-b sm${hid?" s":""}" onclick="profHide()">${hid?"Non":"Oui"}</button></div>
   <p class="hint" style="text-align:left">Si tu te masques, seuls tes amis peuvent voir ton profil.</p></div>
  <h3>☁️ Compte en ligne</h3>
  <div class="pf-pad"><div class="pf-tg"><span>Connecté : <b>${esc(m&&m.username?m.username:acct().name)}</b></span><button class="pf-b s sm" onclick="sgOut()">Se déconnecter</button></div>
   <button class="pf-b s wide" onclick="bk()">💾 Code de sauvegarde (export / import)</button></div>
  <p class="hint" style="padding:10px 14px 0">Version du jeu : ${esc(String(window.SG_LOAD_MANIFEST&&SG_LOAD_MANIFEST.cacheVersion||"?"))}</p>`))}
function profHide(){const p=P();p.hidden=!p.hidden;save();clk();settings();NET.sync(true).catch(()=>{})}

Object.assign(window,{profLv,profClaim,profClaimAll,profFr,profSearch,profAdd,profAccept,profRemove,
 profView,profAddV,profAcceptV,profSettings:()=>{clk();settings()},profHide});
window.SGPUI={main,levels,settings,snapshot};
})();
