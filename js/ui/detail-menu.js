/* =====================================================================
   MENU DÉTAIL — fiche d'une carte en combat + détail des attaques et des passifs
   Chargé EN DERNIER (voir FILES dans js/accounts/accounts.js). Remplace fiche() et dt() de game.js
   (mêmes noms et même fonctionnement : le combat rafraîchit toujours la fiche, la Collection garde son menu).
   Ce fichier ne change AUCUNE mécanique : il ne fait que présenter les données (stats, statuts, jauge, recharges, textes).
   · Fiche : portrait encadré aux couleurs de la rareté, PV + bouclier, jauge d'ultime, stats en barres (▲ bonus / ▼ malus),
     bonus et malus actuels, puis les 4 compétences (base, avancée, ultime, passifs) avec leur état (prêt / recharge / charge).
   · Détail d'une attaque : type, cible, effet en gros, lignes d'explication avec chiffres mis en valeur,
     puissance, stat utilisée, recharge ou charge d'ultime, état actuel. Onglets pour passer d'une compétence à l'autre.
   · Détail des passifs : une carte par passif, texte découpé ligne par ligne.
   Pour changer l'apparence : modifie la section CSS tout en bas.
   ===================================================================== */
(function(){
"use strict";
if(typeof dbx!="function"||typeof dt!="function"||typeof fiche!="function"||typeof mi!="function")return;

const KIND=["Attaque de base","Attaque avancée","Attaque ultime"],SHORT=["Base","Avancée","Ultime"];
const TCOL={p:"#ff9a62",s:"#7fb4ff",u:"#5fe0a0",x:"#ffd34a",pa:"#c58cff"};
const num=v=>(+v||0).toLocaleString("fr-FR");
const rcol=u=>{try{return R[u.r].c}catch(e){return"#9aa3b2"}};
const kind=m=>m.sup||m.all?"u":m.t=="p"?"p":"s";
const tname={p:"Physique",s:"Spécial",u:"Soutien"};
const strip=h=>String(h||"").replace(/<br\s*\/?>/gi," · ").replace(/<[^>]+>/g,"");
const pct=m=>m&&m.pw>0?Math.round(m.pw/.6):0;
/* La case 4 (mv[4]) est l'« action libre » (Transformation, Invocation, Tag, Attaque jointe) ; la case 3 est alors vide */
const isFree=k=>k>2;
const moves=u=>(u.mv||[]).map((m,k)=>[m,k]).filter(x=>x&&x[0]&&x[0].nm);   /* saute les cases vides (null ou {} : mkU copie chaque case avec {...m}) */
const safe=(f,d)=>{try{const v=f();return v==null?d:v}catch(e){return d}};

/* Cible de l'attaque, déduite de ses réglages (aoe = nombre de cibles, 6 = tous) */
function target(m){
 if(m.all)return"Toute l’équipe";
 if(m.self)return"Elle-même";
 if(m.sup)return m.aoe>1?m.aoe+" alliés":"1 allié";
 const n=m.aoe||0;
 return n>=6?"Tous les ennemis":n>1?n+" ennemis":"1 ennemi"}

/* Mise en valeur des chiffres et des mots-clés (les textes ne contiennent que des <br>) */
const KW=[[/(Immobilis\w*|Gèle\w*|Gelé\w*|geler|Brûl\w*|brûler|Paralys\w*|Confus\w*|Maudit\w*|Révèl\w*|Endort\w*|Ralenti\w*|saigne\w*)/g,"s"],
          [/(Soigne\w*|soin\b|Ressuscit\w*|Récupère\w*)/g,"h"],[/(bouclier\w*|Bouclier\w*)/g,"b"],[/(Ignore\w*|perforation\w*)/g,"i"]];
function hl(t){
 let s=String(t);
 s=s.replace(/(\d+(?:[.,]\d+)?\s?%)/g,'<b class="n">$1</b>').replace(/(\d+\s(?:tours?|coups?))/g,'<b class="t">$1</b>');
 KW.forEach(([re,c])=>{s=s.replace(re,(m,a)=>`<b class="k${c}">${a}</b>`)});
 return s}
const lines=ds=>String(ds||"").split(/<br\s*\/?>/i).map(x=>x.trim()).filter(Boolean);
const rows=(ds,fallback)=>{
 const L=lines(ds);if(!L.length)return fallback?`<p class="dml main">${hl(fallback)}</p>`:"";
 return L.map((x,i)=>`<p class="dml${i?"":" main"}">${hl(x)}</p>`).join("")};

/* ---------- Statistiques (mêmes calculs que l'ancienne fiche) ---------- */
function stats(u){
 const L=!!B,r=(b,f)=>{if(!L)return b;try{return Math.round(f())}catch(e){return b}};
 return[
  {i:"🗡️",n:"Attaque",c:"#ff8a6a",b:u.atk,v:r(u.atk,()=>eatk(u))},
  {i:"✨",n:"Att. spé",c:"#b78cff",b:u.spa,v:r(u.spa,()=>u.spa*cm(u,"spa"))},
  {i:"🛡️",n:"Défense",c:"#6fb7ff",b:u.def,v:r(u.def,()=>edef(u))},
  {i:"🔰",n:"Déf. spé",c:"#6fe0d0",b:u.sdf,v:r(u.sdf,()=>esdf(u))},
  {i:"⚡",n:"Vitesse",c:"#ffd34a",b:u.spd,v:r(u.spd,()=>spd(u))}]}
const statMax=u=>{let m=100;try{(B?[...B.P,...B.E]:[u]).forEach(x=>["atk","spa","def","sdf","spd"].forEach(k=>{m=Math.max(m,x[k]||0)}))}catch(e){}return m*1.05};

/* Bonus / malus actuels : on relit ce que stx() calcule déjà */
function effects(u){
 const b=[],m=[];
 try{const d=document.createElement("div");d.innerHTML=stx(u);let cur=null;
  d.querySelectorAll(".fxl>*").forEach(e=>{if(e.tagName=="H4")cur=/Bonus/i.test(e.textContent)?b:m;else if(cur&&!e.classList.contains("hint"))cur.push(e.innerHTML)})}
 catch(e){}
 return{b,m}}

/* État d'une compétence en combat */
function state(u,k){
 if(!B||!u.mv[k])return null;
 try{
  const ok=av(u).includes(k);
  if(isFree(k))return ok?{t:"✅ Prêt",c:"o"}:{t:u.mv[k].sm||"Indisponible",c:"w"};
  if(k==0)return u.bcd>0?{t:"⏸ Pause",c:"w"}:{t:"✅ Prêt",c:"o"};
  if(k==1)return u.cd>0?{t:"⏳ "+u.cd+" tour"+(u.cd>1?"s":""),c:"w"}:{t:"✅ Prêt",c:"o"};
  if(ok)return{t:"⚡ PRÊT",c:"o up"};
  if(u.need>0&&u.need<1e8)return{t:Math.min(99,Math.floor(u.ch/u.need*100))+" %",c:"w"};
  return null}
 catch(e){return null}}
const ultOn=u=>u.need>0&&u.need<1e8&&u.mv[2];

/* ---------- Fiche de la carte ---------- */
fiche=function(u){
 if(u)window.FU=u;u=window.FU;if(!u)return;window.FIO=1;
 const rc=rcol(u),live=!!B,hp=Math.max(0,Math.round(u.hp)),mh=u.mh||1,shd=Math.round(u.shd||0),
  hpp=Math.min(100,hp/mh*100),shp=Math.min(100-hpp,shd/mh*100),hc=hpp>50?"#4cd964":hpp>25?"#ffcf4a":"#ff4d6d",
  art=bacl(u),ult=ultOn(u),up=ult?Math.min(100,u.ch/u.need*100):0,ready=ult&&safe(()=>av(u).includes(2),false),
  S=stats(u),mx=statMax(u),fx=effects(u),L=u.lv;
 const chips=[`<span class="chip r">${u.r}</span>`,`<span class="chip">${u.side=="p"?"🟦 Ton équipe":"🟥 Adversaire"}</span>`,
  L?`<span class="chip">⭐ Niv. ${L}</span>`:"",u.boss?`<span class="chip bs">👑 Boss</span>`:"",u.sh?`<span class="chip sh2">✨ Shiny</span>`:"",
  u.itn?`<span class="chip">🎒 ${u.itn}</span>`:""].join("");
 const stat=s=>{const d=s.v-s.b,vv=d>0?`<b class="up">${num(s.v)} ▲</b>`:d<0?`<b class="dn">${num(s.v)} ▼</b>`:`<b>${num(s.v)}</b>`;
  return`<div class="dms"><span>${s.i} ${s.n}</span><div class="bar2"><i style="width:${Math.min(100,s.v/mx*100)}%;background:${s.c}"></i></div>${vv}</div>`};
 const fl=(a,c,ti)=>a.length?`<div class="dmf2 ${c}"><h5>${ti}</h5>${a.map(x=>`<p>${x}</p>`).join("")}</div>`:"";
 const fxh=fx.b.length||fx.m.length?`<div class="dmt">Effets en cours</div>${fl(fx.b,"gd","✅ Bonus")}${fl(fx.m,"bd","⚠️ Malus")}`:"";
 const sk=moves(u).map(([m,k])=>{
  const t=isFree(k)?"u":kind(m),s=state(u,k),e=lines(m.ds)[0]||(pct(m)?`Inflige ${pct(m)} % de son ${m.t=="p"?"Attaque":"Att. spé"}`:"");
  return`<button class="dmk" style="--tc:${t=="u"?TCOL.u:t=="p"?TCOL.p:TCOL.s}${k==2?";--tc:"+TCOL.x:""}" onclick="dt('f',${k})"><i>${mi(m,k)}</i><span><b>${m.nm}</b><small>${isFree(k)?"Action libre · sans perdre son tour":KIND[k]+" · "+tname[t]}</small><em>${strip(e)}</em></span>${s?`<u class="${s.c}">${s.t}</u>`:""}<s>›</s></button>`}).join("");
 const PL=window.SG_PERM_PASSIVES?window.SG_PERM_PASSIVES(u):(u.ps||[]);
 const pn=PL.map(p=>PS[p]?PS[p][0]:p);
 const pas=`<button class="dmk" style="--tc:${TCOL.pa}" onclick="dt('f','p')"><i>${PI}</i><span><b>Passif${pn.length>1?"s":""}</b><small>${pn.length?pn.join(" · "):"Aucun passif"}</small></span><s>›</s></button>`;
 const trf=safe(()=>window.trfInfo&&window.trfInfo(u),null)?`<button class="dmk" style="--tc:${TCOL.pa}" onclick="dtr('f')"><i>🔄</i><span><b>Formes</b><small>Illustration, attaques et passifs de chaque forme</small></span><s>›</s></button>`:"";
 dbx(`<div class="dmh" style="--rc:${rc}"><button class="dmx" onclick="dc()" aria-label="Fermer">✕</button>
   <div class="dmp${u.sh?" sh":""}">${art?`<div class="ca ${art}"></div>`:`<div class="em">${u.e}</div>`}</div>
   <div class="dmi"><h3>${u.n}</h3><div class="chips">${chips}</div></div></div>
  <div class="dmsc">
   <div class="dmt">Vie${ult?" et ultime":""}</div>
   <div class="dmbars">
    <div class="bar2 big"><i style="width:${hpp}%;background:${hc}"></i><i style="width:${shp}%;background:#5ec8ff"></i><span>❤️ ${live?num(hp)+" / ":""}${num(mh)}${shd?` · 🛡️ ${num(shd)}`:""}</span></div>
    ${ult?`<div class="bar2 big ult${ready?" rdy":""}"><i style="width:${up}%"></i><span>⚡ Ultime ${ready?"PRÊT":Math.floor(up)+" %"}</span></div>`:""}
   </div>
   <div class="dmt">Statistiques</div><div class="dmst">${S.map(stat).join("")}</div>
   ${fxh}
   <div class="dmt">Compétences <small>· touche pour le détail</small></div><div class="dmsk">${sk}${pas}${trf}</div>
  </div>
  <div class="dmft"><button class="dmc" onclick="dc()">Fermer</button></div>`);
 const p=document.querySelector("#dt .dp");if(p){p.classList.add("dpx");p.classList.toggle("shine-sheet",!!u.sh)}};

/* ---------- Détail d'une attaque / des passifs ---------- */
dt=function(s,k){
 try{sfx("click")}catch(e){}
 window.FIO=0;
 const u=s=="c"?window.CU:s=="f"?window.FU:B&&B.info;if(!u)return;
 const tabs=[...moves(u).map(([m,i])=>[i,mi(m,i),isFree(i)?"Action":SHORT[i]]),["p",PI,"Passif"]].map(([i,ic,n])=>`<button class="${i==k?"on":""}" onclick="dt('${s}',${typeof i=="number"?i:"'p'"})"><i>${ic}</i><small>${n}</small></button>`).join("");
 let col,head,body;
 if(k=="p"){
  col=TCOL.pa;
  const L=window.SG_PERM_PASSIVES?window.SG_PERM_PASSIVES(u):(u.ps||[]);
  head=`<div class="dmhd"><div class="dmic">${PI}</div><div><h3>Passif${L.length>1?"s":""}</h3><div class="chips"><span class="chip">Toujours actif${L.length>1?"s":""}</span></div></div></div>`;
  body=L.length?L.map(p=>{const q=PS[p]||[p,""];return`<div class="dmc2"><h4>${q[0]}</h4>${rows(q[1])}</div>`}).join(""):`<div class="dmempty"><span>🌫️</span>Cette carte n’a aucun passif.</div>`}
 else{
  const m=u.mv[k];if(!m)return;
  const free=isFree(k),t=free?"u":kind(m),ph=m.t=="p";col=k==2?TCOL.x:t=="u"?TCOL.u:ph?TCOL.p:TCOL.s;
  const st=state(u,k),P=pct(m),stat=ph?{i:"🗡️",n:"Attaque",v:u.atk,d:"🛡️ Défense"}:{i:"✨",n:"Att. spé",v:u.spa,d:"🔰 Déf. spé"};
  const g=[];
  if(P&&!m.sup&&!m.all)g.push(["💥","Puissance",P+" %"]);
  if(!m.sup&&!m.all&&m.pw>0)g.push([stat.i,"Utilise",stat.n+" "+num(stat.v)],["🎯","Contre",stat.d.replace(/^\S+\s/,"")]);
  if(m.crit)g.push(["🎯","Critique","+"+Math.round(m.crit*100)+" %"]);
  const grid=g.length?`<div class="dmg">${g.map(([i,a,b])=>`<div><small>${i} ${a}</small><b>${b}</b></div>`).join("")}</div>`:"";
  let use;
  if(free){const s2=st?`<span class="${st.c}">${st.t}</span>`:"";use=`<div class="dmu"><b>🎬 Action libre</b><p>S’utilise sans perdre son tour, quand ses conditions sont remplies.</p>${s2}</div>`}
  else if(k==0)use=`<div class="dmu"><b>♾️ Utilisable à volonté</b>${has(u,"bru")?`<p>💪 Force brute : +40 % de dégâts, mais 1 tour de pause après usage.</p>`:""}${st?`<span class="${st.c}">${st.t}</span>`:""}</div>`;
  else if(k==1)use=`<div class="dmu"><b>⏳ Recharge : ${m.cd} tour${m.cd>1?"s":""}</b><p>Après usage, il faut attendre ${m.cd} tour${m.cd>1?"s":""} pour la relancer.</p>${st?`<span class="${st.c}">${st.t}</span>`:""}</div>`;
  else{const c=ultOn(u)?Math.min(100,u.ch/u.need*100):0;
   use=`<div class="dmu"><b>⚡ Se charge en combattant : ${num(u.need)} requis</b><p>La jauge monte en infligeant ou en subissant des dégâts, puis revient à zéro après usage.</p>${B&&ultOn(u)?`<div class="bar2 big ult${st&&/PRÊT/.test(st.t)?" rdy":""}"><i style="width:${c}%"></i><span>${num(Math.min(u.ch,u.need))} / ${num(u.need)}</span></div>`:""}</div>`}
  head=`<div class="dmhd"><div class="dmic">${mi(m,k)}</div><div><h3>${m.nm}</h3><div class="chips"><span class="chip kd">${free?"Action libre":KIND[k]}</span><span class="chip">${tname[t]}</span>${free?"":`<span class="chip">🎯 ${target(m)}</span>`}</div></div></div>`;
  body=`<div class="dmc2">${rows(m.ds,P?`Inflige ${P} % de son ${ph?"Attaque":"Att. spé"} à ${target(m).toLowerCase()}`:"")}</div>${grid}${use}`}
 dbx(`<div class="dmx2" style="--tc:${col}"><button class="dmx" onclick="dc()" aria-label="Fermer">✕</button>${head}<div class="dmtabs">${tabs}</div></div>
  <div class="dmsc">${body}</div>
  <div class="dmft">${s=="f"?'<button class="dmb" onclick="fiche()">← Fiche</button>':""}<button class="dmc" onclick="dc()">Fermer</button></div>`);
 const p=document.querySelector("#dt .dp");if(p){p.classList.add("dpx");p.style.setProperty("--tc",col)}};

/* ---------- Styles ---------- */
const css=document.createElement("style");css.id="dmcss";css.textContent=`
#dt{backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);animation:dmFade .2s both}
.dp.dpx{padding:0;gap:0;max-width:410px;overflow:hidden;display:flex;flex-direction:column;text-align:left;border:2px solid var(--tc,var(--ac2));background:linear-gradient(180deg,#34206a,#221346);box-shadow:0 14px 44px rgba(0,0,0,.65),0 0 30px -8px var(--tc,#6fd3ff);animation:dmPop .3s cubic-bezier(.2,1.2,.4,1) both}
.dp.dpx p{font-size:inherit}
.dmsc{flex:1;min-height:0;overflow:auto;padding:4px 14px 10px;display:flex;flex-direction:column;gap:8px;-webkit-overflow-scrolling:touch}
.dmx{position:absolute;top:8px;right:8px;z-index:3;width:30px;height:30px;padding:0;border:0;border-radius:50%;background:rgba(0,0,0,.35);color:#fff;font-size:14px;line-height:30px}
.dmh{position:relative;display:flex;gap:12px;align-items:center;padding:16px 44px 12px 14px;background:linear-gradient(135deg,color-mix(in srgb,var(--rc) 50%,#221346),#221346 75%);border-bottom:1px solid rgba(255,255,255,.12)}
.dmp{position:relative;flex:none;width:90px;height:120px;border-radius:12px;overflow:hidden;border:2px solid var(--rc);box-shadow:0 0 18px -2px var(--rc);background:rgba(0,0,0,.3)}
.dmp .ca{position:absolute;inset:0}
.dmp .em{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:52px}
.dmi{min-width:0;flex:1}
.dmi h3{margin:0 0 6px;font-size:21px;line-height:1.1;text-shadow:0 2px 8px rgba(0,0,0,.5)}
.chips{display:flex;flex-wrap:wrap;gap:5px}
.chip{display:inline-flex;align-items:center;gap:3px;padding:3px 8px;border-radius:9px;font-size:11px;font-weight:800;background:rgba(255,255,255,.15);color:#fff;white-space:nowrap}
.chip.r{background:var(--rc);text-shadow:0 0 3px #000,0 0 2px #000}
.chip.bs{background:linear-gradient(135deg,#ffd34a,#ff9a2f);color:#2a1b4a}
.chip.sh2{background:linear-gradient(120deg,#ff5ad1,#ffd84a,#5affb0,#5ab4ff);color:#2a1b4a}
.chip.kd{background:var(--tc);color:#2a1b4a}
.dmt{margin:6px 0 0;font-size:11px;font-weight:900;letter-spacing:.09em;text-transform:uppercase;opacity:.8}
.dmt small{font-weight:600;text-transform:none;letter-spacing:0;opacity:.8}
.dmbars{display:flex;flex-direction:column;gap:6px}
.bar2{position:relative;display:flex;height:9px;border-radius:7px;background:rgba(0,0,0,.42);overflow:hidden;border:1px solid rgba(255,255,255,.1)}
.bar2 i{display:block;height:100%;flex:none;transition:width .4s}
.bar2.big{height:22px}
.bar2.big span{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;text-shadow:0 1px 3px #000,0 0 3px #000}
.bar2.ult i{background:linear-gradient(90deg,#ff9a2f,#ffd34a)}
.bar2.ult.rdy{box-shadow:0 0 12px #ffd34a;animation:dmPulse 1s ease-in-out infinite alternate}
.dmst{display:flex;flex-direction:column;gap:5px}
.dms{display:grid;grid-template-columns:86px 1fr 62px;align-items:center;gap:8px;font-size:12px}
.dms>b{text-align:right;font-size:13px}.dms>b.up{color:#6dffb4}.dms>b.dn{color:#ff7a8a}
.dmf2{border-radius:10px;padding:6px 9px;background:rgba(255,255,255,.07);border-left:4px solid #888}
.dmf2.gd{border-left-color:#4cd964}.dmf2.bd{border-left-color:#ff4d6d}
.dmf2 h5{margin:0 0 3px;font-size:11px;opacity:.85}
.dmf2 p{margin:2px 0;font-size:12px;line-height:1.35}
.dmsk{display:flex;flex-direction:column;gap:7px}
.dmk{display:flex;align-items:center;gap:10px;width:100%;padding:9px 10px;border-radius:13px;border:0;border-left:5px solid var(--tc);background:linear-gradient(90deg,color-mix(in srgb,var(--tc) 22%,transparent),rgba(255,255,255,.06));color:#fff;text-align:left;font-weight:400}
.dmk>i{flex:none;width:38px;height:38px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:20px;background:color-mix(in srgb,var(--tc) 35%,rgba(0,0,0,.3));box-shadow:0 0 10px -2px var(--tc)}
.dmk>span{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.dmk b{font-size:14px}.dmk small{font-size:11px;opacity:.75}
.dmk em{font-style:normal;font-size:11.5px;opacity:.95;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.dmk u{flex:none;text-decoration:none;font-size:11px;font-weight:800;padding:3px 7px;border-radius:9px;background:rgba(255,255,255,.14);white-space:nowrap}
.dmk s,.dmu span{text-decoration:none}
.dmk s{flex:none;font-size:22px;opacity:.6;line-height:1}
.dmk u.o,.dmu span.o{background:rgba(76,217,100,.28);color:#8dffa6}
.dmk u.up,.dmu span.up{background:linear-gradient(135deg,#ffd34a,#ff9a2f);color:#2a1b4a;animation:dmPulse 1s ease-in-out infinite alternate}
.dmk u.w,.dmu span.w{background:rgba(255,200,80,.2);color:#ffd98a}
/* détail d'une attaque */
.dmx2{position:relative;padding:14px 44px 0 14px;background:linear-gradient(135deg,color-mix(in srgb,var(--tc) 48%,#221346),#221346 80%)}
.dmhd{display:flex;gap:12px;align-items:center;padding-bottom:10px}
.dmhd h3{margin:0 0 6px;font-size:19px;line-height:1.15;text-shadow:0 2px 8px rgba(0,0,0,.5)}
.dmic{flex:none;width:58px;height:58px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:30px;background:color-mix(in srgb,var(--tc) 38%,rgba(0,0,0,.35));border:2px solid var(--tc);box-shadow:0 0 20px -2px var(--tc)}
.dmtabs{display:flex;gap:5px;margin:0 -44px 0 -14px;padding:0 14px 0}
.dmtabs button{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:1px;padding:6px 2px 7px;border:0;border-radius:11px 11px 0 0;background:rgba(0,0,0,.25);color:#fff;opacity:.7;font-weight:400}
.dmtabs button i{font-style:normal;font-size:17px;line-height:1.1}.dmtabs button small{font-size:10px;font-weight:700}
.dmtabs button.on{opacity:1;background:#2c1a5c;box-shadow:inset 0 3px 0 var(--tc)}
.dmc2{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-radius:13px;background:rgba(255,255,255,.07)}
.dmc2 h4{margin:0;font-size:14px;color:var(--tc)}
.dml{margin:0;font-size:13px;line-height:1.45;padding-left:14px;position:relative}
.dml::before{content:"▸";position:absolute;left:0;color:var(--tc);opacity:.9}
.dml.main{font-size:14.5px;font-weight:700;padding-left:0}.dml.main::before{content:none}
.dml b.n{color:#ffd34a;font-weight:900}.dml b.t{color:#8fe3ff;font-weight:800}
.dml b.ks{color:#ff9ad0}.dml b.kh{color:#7dffb0}.dml b.kb{color:#7fd0ff}.dml b.ki{color:#ffb86a}
.dmg{display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:6px}
.dmg div{display:flex;flex-direction:column;gap:2px;align-items:center;text-align:center;padding:7px 4px;border-radius:11px;background:rgba(255,255,255,.08)}
.dmg small{font-size:10.5px;opacity:.75}.dmg b{font-size:14px}
.dmu{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-radius:13px;background:rgba(255,255,255,.07);border-left:4px solid var(--tc)}
.dmu>b{font-size:13.5px}.dmu p{margin:0;font-size:12px;opacity:.85;line-height:1.4}
.dmu>span{align-self:flex-start;font-size:12px;font-weight:800;padding:3px 9px;border-radius:9px;background:rgba(255,255,255,.14)}
.dmempty{text-align:center;padding:22px 10px;border-radius:13px;background:rgba(255,255,255,.06);font-size:13px;opacity:.9}
.dmempty span{display:block;font-size:34px;margin-bottom:4px}
.dmft{display:flex;gap:8px;padding:10px 14px;border-top:1px solid rgba(255,255,255,.12);background:rgba(0,0,0,.2)}
.dmft button{flex:1;padding:10px;font-size:14px}
.dmft .dmb{background:rgba(255,255,255,.15);color:#fff}
@keyframes dmFade{from{opacity:0}to{opacity:1}}
@keyframes dmPop{from{opacity:0;transform:scale(.9) translateY(14px)}to{opacity:1;transform:none}}
@keyframes dmPulse{to{filter:brightness(1.35)}}
.dp.dpx.shine-sheet{isolation:isolate;position:relative}
.dp.dpx.shine-sheet::after{content:"";position:absolute;inset:0;z-index:20;pointer-events:none;border-radius:inherit;background:linear-gradient(112deg,transparent 2%,rgba(255,255,255,.10) 16%,rgba(255,255,255,.42) 30%,rgba(120,255,255,.32) 43%,rgba(255,120,255,.30) 56%,rgba(255,255,255,.14) 70%,transparent 88%);background-size:220% 100%;animation:dmShine 3.8s linear infinite;mix-blend-mode:screen}
@keyframes dmShine{from{background-position:100% 0}to{background-position:-140% 0}}
@media (prefers-reduced-motion:reduce){.dp.dpx,#dt,.bar2.ult.rdy,.dmk u.up{animation:none!important}}
`;
if(!document.getElementById("dmcss"))document.head.appendChild(css);
})();
