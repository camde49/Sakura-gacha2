/* =====================================================================
   DOUBLE DONJON — interface et intégration au rendu du jeu.
   Chargé immédiatement après dungeon.js et avant dungeon-shop.js.
   Le moteur expose ses données et fonctions via window.DJ_CORE.
   ===================================================================== */
(function(){
"use strict";
const C=window.DJ_CORE;
if(!C||typeof C.dS!=="function"){console.error("[donjon UI] moteur introuvable : interface désactivée");return}
const {CFG,BOSSES,BL,RARN,ITM,UPG,SHOP,RT,FIGHT,EV,esc,clamp,norm,guard,sv,rr,say,dS,run,bfOf,blTxt,invN,alive,dead,eligible,RANK}=C;
const V=C.V;
const {DIFFS,diffOf,prog}=C;

/* =====================================================================
   VUES
   ===================================================================== */
const por=(n,sh)=>{const a=guard(()=>acl(n,sh),"");if(a)return`<i class="ca ${a}"></i>`;const c=POOL.find(x=>x.n==n)||{};return`<i class="em">${sh?(ALT[n]||c.s||c.e||"❔"):(c.e||"❔")}</i>`};
const rcol=r=>{const x=R[r]||{c:"#9aa3b2"};return x.p||x.c};
const particles=()=>`<div class="dj-px">${Array.from({length:16},(_,i)=>`<i style="--x:${(i*61)%100}%;--d:${(i*37%50)/10}s;--s:${2+(i%4)}px;--t:${4+(i%5)}s"></i>`).join("")}</div>`;
const win_=(t,b,c)=>`<div class="dj-win${c?" "+c:""}"><div class="dj-wt"><span>${t}</span></div><div class="dj-wb">${b}</div></div>`;
const btn=(t,fn,c,dis)=>`<button class="dj-b${c?" "+c:""}" ${dis?"disabled":""} onclick="${fn}">${t}</button>`;
const bar=p=>`<div class="dj-hp"><i style="width:${clamp(p,0,100)}%"></i></div>`;
const money=r=>`<span class="dj-st">🪙 ${r.coins}</span>`;
const pn=(d,em,med)=>[d?`💎 ${d}`:"",em?`💚 ${em}`:"",med?`🏅 ${med}`:""].filter(Boolean).join(" · ")||"—";

function djView(){
 const d=dS(),r=d.run;
 let h=`<div class="dj">${particles()}`;
 if(r)h+=viewRun(r,d);else h+=V.tab=="team"?viewTeam(d):V.tab=="shop"?viewShopHub(d):V.tab=="trophy"?viewTrophy(d):viewHub(d);
 return h+"</div>"}
function msgBox(){const m=V.msg;V.msg="";return m?`<div class="dj-msg">${m}</div>`:""}

const diffBar=d=>`<div class="dj-row">${Object.values(DIFFS).map(x=>btn(`${x.ic} ${x.n}<br><small>${x.rooms} salles</small>`,`djDiff('${x.id}')`,d.diff==x.id?"go":"alt")).join("")}</div>`;
const diffNote={easy:"Ennemis plus faibles · 💎💚🏅 ×0,5",norm:"Le Double Donjon classique · récompenses ×1",hard:"Ennemis plus forts · 💎💚🏅 ×1,2 par salle et gros paliers"};

/* ----- Accueil (portail) ----- */
function viewHub(d){
 const cf=DIFFS[d.diff],p=prog(d.diff),ms=cf.slots,list=t=>Object.keys(ms).filter(n=>(n%10==0)==t).join(", ");
 const rules=V.rules?`<ul class="dj-rl"><li>${cf.rooms} salles générées au hasard à chaque partie : combats, élites, événements, trésors, repos, marchand, mini-boss (salles ${list(false)}), boss (salles ${list(true)}).</li><li>Tu choisis jusqu’à 4 personnages. Leurs PV restent entre les salles ; un personnage K.O. ne peut plus combattre (sauf Pierre de résurrection, statue, repos…).</li><li>Après certains combats : choix d’une <b>bénédiction</b> parmi 3. Elles se cumulent et durent toute la partie.</li><li>Les objets du donjon sont limités (3 par type, 8 au total) et s’utilisent entre les salles.</li><li>Diamants, émeraudes et médaillons gagnés sont « en attente » et <b>validés aux salles ${cf.miles.join(", ")}</b>. Si tu perds, l’attente est perdue, le reste est conservé.</li><li>Ta collection n’est jamais modifiée : tes personnages retrouvent leur état normal à la fin.</li></ul>`:"";
 return win_("[ SYSTÈME ] PORTAIL DÉTECTÉ",`<div class="dj-portal"><i></i><i></i><i></i><b>🌀</b></div>
  <h2 class="dj-ti">DOUBLE DONJON</h2><p class="dj-sub">Un portail dimensionnel instable. Choisis ta difficulté.</p>
  ${diffBar(d)}<p class="dj-sub">${diffNote[d.diff]}</p>
  <div class="dj-stats"><span>🏁 Meilleure salle<b>${p.best}/${cf.rooms}</b></span><span>👑 Victoires<b>${p.wins}</b></span><span>🏅 Médaillons<b>${d.med}</b></span></div>
  ${msgBox()}
  ${btn("⚔️ Entrer dans le portail","djTab('team')","go")}
  <div class="dj-row">${btn("🛒 Boutique du donjon","djTab('shop')")}${btn("🏆 Trophées","djTab('trophy')")}</div>
  ${btn((V.rules?"▲":"▼")+" Règles du donjon","djRules()","alt")}${rules}`)}
function viewTrophy(d){
 const rows=BOSSES.map(b=>{const n=d.bk[b.id]||0;return`<div class="dj-tr${n?" on":""}"><i>${n?b.ic:"❔"}</i><div><b>${n?esc(b.nm):"???"}</b><small>${n?`Vaincu ${n} fois`:`Pas encore vaincu`}</small></div></div>`}).join("");
 const fc=Object.values(DIFFS).map(x=>{const p=prog(x.id);return`<h3 class="dj-h">${x.ic} ${x.n} · première victoire des paliers</h3><div class="dj-chips">${Object.keys(x.first).map(m=>`<span class="${p.fc[m]?"on":""}">Salle ${m} ${p.fc[m]?"✅":"🔒"}</span>`).join("")}</div>`}).join("");
 return win_("[ TROPHÉES ]",`<h3 class="dj-h">Boss vaincus</h3>${rows}${fc}${btn("◀ Retour","djTab('hub')","alt")}`)}
function viewShopHub(d){
 const rows=SHOP.map(x=>`<div class="dj-tr"><i>🛒</i><div><b>${esc(x.ref||x.id)}</b><small>${x.price} 🏅</small></div></div>`).join("");
 return win_("[ BOUTIQUE DU DONJON ]",`<div class="dj-stats"><span>🏅 Médaillons<b>${d.med}</b></span></div>${rows||`<div class="dj-empty"><span>🕳️</span>La boutique du donjon est vide pour le moment.<br><small>Les médaillons que tu gagnes sont conservés pour la prochaine mise à jour.</small></div>`}${btn("◀ Retour","djTab('hub')","alt")}`)}

/* ----- Sélection de l'équipe ----- */
function pickList(d){
 const used=new Set(d.team.map((t,i)=>t&&i!=V.slot?t.n:null).filter(Boolean)),q=norm(V.q),out=[];
 POOL.forEach(c=>{if(!(S.col[c.n]>0)||used.has(c.n))return;
  if(V.rf!="all"&&c.r!=V.rf)return;if(q&&!norm(c.n).includes(q))return;
  out.push({n:c.n,sh:0,c});if(S.sh&&S.sh[c.n]>0)out.push({n:c.n,sh:1,c})});
 const o=["Special","SEC","LR","UR","SSR","SR","R","N"];
 out.sort((a,b)=>o.indexOf(a.c.r)-o.indexOf(b.c.r)||a.n.localeCompare(b.n,"fr")||a.sh-b.sh);
 return out}
function viewTeam(d){
 if(V.slot!=null){
  const L=pickList(d),chips=["all","N","R","SR","SSR","UR","LR","SEC"].map(x=>`<button class="${V.rf==x?"on":""}" onclick="djRar('${x}')">${x=="all"?"Toutes":x}</button>`).join("");
  const tiles=L.map(x=>{const st=guard(()=>pkSt({n:x.n,sh:x.sh}),{hp:0,atk:0,spd:0});
   return`<div class="dj-pc" style="--rc:${rcol(x.c.r)}" onclick="djSet('${encodeURIComponent(x.n)}',${x.sh})">${por(x.n,x.sh)}<b>${esc(x.n)}${x.sh?" ✨":""}</b><small>${x.c.r}</small><em>❤️${st.hp} 🗡️${st.atk} 💨${st.spd}</em></div>`}).join("");
  return win_(`[ CHOISIS UN PERSONNAGE · EMPLACEMENT ${V.slot+1} ]`,`<input class="dj-q" id="djq" placeholder="Rechercher…" value="${esc(V.q)}" oninput="djSearch(this.value)"><div class="dj-chips f">${chips}</div><div class="dj-pg">${tiles||`<p class="dj-sub">Aucun personnage ne correspond.</p>`}</div>${btn("Annuler","djSlot(null)","alt")}`)}
 const n=d.team.filter(Boolean).length;
 const slots=d.team.map((t,i)=>t?`<div class="dj-sl on" style="--rc:${rcol((POOL.find(c=>c.n==t.n)||{}).r)}" onclick="djSlot(${i})">${por(t.n,t.sh)}<b>${esc(t.n)}${t.sh?" ✨":""}</b><button class="dj-x" onclick="event.stopPropagation();djClr(${i})">✕</button></div>`:`<div class="dj-sl" onclick="djSlot(${i})"><span>＋</span><small>Emplacement ${i+1}</small></div>`).join("");
 return win_("[ COMPOSE TON ÉQUIPE ]",`<p class="dj-sub">4 personnages maximum, choisis librement dans ta collection.</p><div class="dj-sls">${slots}</div>${msgBox()}
  <div class="dj-row">${btn("📋 Copier mon équipe Team","djCopy()","alt")}${btn("🗑️ Vider","djClrAll()","alt")}</div>
  <p class="dj-sub">${DIFFS[d.diff].ic} ${DIFFS[d.diff].n} · ${DIFFS[d.diff].rooms} salles</p>
  ${btn(`🌀 Lancer l’exploration (${n}/4)`,"djLaunch()","go",!n)}${btn("◀ Retour","djTab('hub')","alt")}`)}

/* ----- Partie en cours ----- */
function hud(r){
 const cf=diffOf(r);
 return`<div class="dj-hd"><div><small>DOUBLE DONJON · ${cf.n.toUpperCase()}</small><b>Salle ${Math.min(r.room,cf.rooms)}/${cf.rooms}</b><em>Rang ${RANK(Math.min(r.room,cf.rooms),cf)}</em></div><div class="dj-hr">${money(r)}<span class="dj-st" title="En attente">⏳ ${pn(r.pend.d,r.pend.em,r.pend.med)}</span></div></div>`}
function mapHTML(r){
 const cf=diffOf(r),reveal=i=>i<=r.room+2||cf.miles.includes(i)&&i%10!=5||i==5;
 return`<div class="dj-map">${Array.from({length:cf.rooms},(_,k)=>{const i=k+1,t=r.rooms[i],ty=RT[t]||RT.combat,st=i<r.room||(i==r.room&&r.ph=="done")?"done":i==r.room?"cur":"nx";
  return`<div class="dj-n ${st}${i==cf.rooms?" fin":""}" style="--c:${ty.c}" title="Salle ${i}"><i>${reveal(i)?ty.ic:"❔"}</i><small>${i}</small></div>`}).join("")}</div>`}
function viewRun(r,d){
 if(r.ph=="end")return viewEnd(r,d);
 let h=hud(r)+mapHTML(r)+msgBox();
 if(V.tp)h+=viewTp(r);
 else if(r.ph=="room")h+=viewRoom(r);
 else if(r.ph=="event")h+=viewEvent(r);
 else if(r.ph=="rest")h+=viewRest(r);
 else if(r.ph=="shop")h+=viewShopRun(r);
 else if(r.ph=="done")h+=viewDone(r);
 else if(r.ph=="bless")h+=viewBless(r);
 else if(r.ph=="battle")h+=win_("[ COMBAT ]",`<p class="dj-sub">Le combat est en cours…</p>${btn("▶ Reprendre le combat","djResume()","go")}`);
 if(r.ph!="bless"&&!V.tp)h+=invHTML(r);
 h+=teamHTML(r)+blHTML(r);
 return h+`<div class="dj-foot">${btn("🏳️ Abandonner la partie","djAbandon()","alt")}</div>`}
function viewRoom(r){
 const t=r.rooms[r.room],ty=RT[t]||RT.combat;let sub="",hid="";
 if(t=="mini"||t=="boss"){const id=r.boss&&r.boss[r.room],bs=BOSSES.find(x=>x.id==id);if(bs)sub=`<p class="dj-bn">${bs.ic} ${esc(bs.nm)}</p>`}
 const txt={combat:"Une patrouille de monstres garde cette salle.",elite:"Des ennemis particulièrement puissants… de meilleures récompenses.",mini:"Un adversaire spécial bloque le passage.",boss:"Un boss majeur. Prépare-toi.",treasure:"Une salle au trésor.",event:"Quelque chose se passe ici…",special:"L’énergie du portail est étrange…",rest:"Un coin tranquille pour reprendre des forces.",shop:"Un marchand des ombres propose ses services."}[t]||"";
 return win_(`[ SALLE ${r.room} ] ${ty.ic} ${ty.n.toUpperCase()}`,`<div class="dj-rm" style="--c:${ty.c}"><b>${ty.ic}</b></div>${sub}<p class="dj-sub">${txt}</p>${btn(FIGHT.has(t)?"⚔️ Affronter":"🚪 Entrer","djEnter()","go")}`)}
function viewEvent(r){
 const e=EV[r.cur.k];if(!e)return"";
 return win_(`[ ÉVÉNEMENT ] ${e.ic} ${e.n.toUpperCase()}`,`<p class="dj-sub">${e.d}</p>`+e.o.map((o,i)=>{const dis=o.ok&&!o.ok(r);return`<button class="dj-o${dis?" off":""}" ${dis?"disabled":""} onclick="djOpt(${i})"><b>${o.t}</b><small>${o.s||""}</small></button>`}).join(""))}
function viewRest(r){
 const hurt=alive(r).some(i=>r.team[i].hp<1),dd=dead(r).length;
 return win_("[ REPOS ] 🔥 BIVOUAC",`<p class="dj-sub">Un feu de camp crépite dans la pénombre.</p>
  <button class="dj-o" onclick="djRest('heal')"><b>Se reposer</b><small>Toute l’équipe récupère 50 % de ses PV${hurt?"":" (déjà en forme)"}</small></button>
  <button class="dj-o${dd?"":" off"}" ${dd?"":"disabled"} onclick="djRest('pray')"><b>Prier devant le brasier</b><small>Ressusciter un personnage K.O. (25 % des PV)${dd?"":" — personne à ressusciter"}</small></button>`)}
function viewShopRun(r){
 const rows=r.cur.off.map((o,i)=>{const [t,k]=o.k.split(":");let ic,n,dsc;
  if(t=="i"){ic=ITM[k].ic;n=ITM[k].n;dsc=ITM[k].d}else if(t=="u"){ic=UPG[k].ic;n=UPG[k].n;dsc=UPG[k].d}else{ic="🌀";n="Autel mineur";dsc="Choisir 1 bénédiction rare (ou mieux) parmi 3"}
  const poor=r.coins<o.p;
  return`<div class="dj-it${o.sold?" sold":""}"><i>${ic}</i><div><b>${n}</b><small>${dsc}</small></div><button class="dj-b mini" ${o.sold||poor?"disabled":""} onclick="djBuy(${i})">${o.sold?"Vendu":"🪙 "+o.p}</button></div>`}).join("");
 return win_("[ MARCHAND ] 🛒 BAZAR DES OMBRES",`<p class="dj-sub">Tu as ${r.coins} 🪙.</p>${rows}${btn("🚪 Quitter la boutique","djLeave()","go")}`)}
function viewBless(r){
 const c=r.cur,l=(c.bl||[]).map((id,i)=>{const b=BL[id],s=(r.bl[id]||0)+1;
  return`<button class="dj-bc r${b.r}" onclick="djBless(${i})"><i>${b.ic}</i><div><em>${RARN[b.r]}${b.r=="L"?" · extrêmement rare":""}</em><b>${b.n}</b><small>${blTxt(id,s)}</small><u>${(r.bl[id]||0)?`Niveau ${r.bl[id]} → ${s}`:"Nouveau"}</u></div></button>`}).join("");
 const src={boss:"Récompense de boss",elite:"Récompense d’élite",rare:"Récompense rare",epic:"Récompense épique",norm:"Récompense"}[c.bsrc]||"Récompense";
 return win_(`[ BÉNÉDICTION ] ${src.toUpperCase()}`,`<p class="dj-sub">Choisis une bénédiction. Elle durera toute la partie et se cumule avec les autres.</p>${l}${btn("Refuser (+"+Math.round(20+r.room*3)+" 🪙)","djSkip()","alt")}`)}
function viewDone(r){
 const c=r.cur||{},x=c.res||{};let body="";
 if(x.msg)body+=`<p class="dj-res">${x.msg}</p>`;
 else body+=resLines(x);
 const lbl=c.offer?"✨ Choisir une bénédiction":r.room>=diffOf(r).rooms?"🏁 Terminer":"➡️ Salle suivante";
 return win_("[ SALLE TERMINÉE ]",`${body}${btn(lbl,"djNext()","go")}`)}
function resLines(x){
 let h=`<div class="dj-rw">`;
 if(x.coin)h+=`<span>🪙 +${x.coin}</span>`;
 if(x.pd||x.pe||x.pm)h+=`<span>⏳ en attente : ${pn(x.pd,x.pe,x.pm)}</span>`;
 if(x.regen)h+=`<span>💚 Régénération +${x.regen} % PV</span>`;
 if(x.raised)h+=`<span>🫴 Extraction d’ombre : ${esc(x.raised)} revient au combat</span>`;
 if(x.item)h+=`<span>${x.item}</span>`;
 if(x.bk)h+=`<span>🏆 Premier boss vaincu : ${esc(x.bk)} (+${x.bm} 🏅)</span>`;
 if(x.bank)h+=`<span class="ok">✅ Palier validé : ${pn(x.bank.d,x.bank.em,x.bank.med)}</span>`;
 if(x.first)h+=`<span class="ok">🎁 Première victoire du palier : ${pn(x.first.d,x.first.em,x.first.med)}</span>`;
 try{if(window.EQUI)h+=EQUI.resHTML(x)}catch(e){console.error("[équipements] bilan",e)}
 return h+"</div>"}
function viewTp(r){
 const tp=V.tp,l=eligible(r,tp.need);
 return win_("[ CHOISIS UN PERSONNAGE ]",`<div class="dj-tps">${l.map(i=>{const m=r.team[i];return`<button class="dj-tp" onclick="djTarget(${i})">${por(m.n,m.sh)}<b>${esc(m.n)}</b><small>${m.dead?"K.O.":Math.round(m.hp*100)+" % PV"}</small></button>`}).join("")||`<p class="dj-sub">Aucune cible.</p>`}</div>${btn("Annuler","djCancelTp()","alt")}`)}
function teamHTML(r){
 const cards=r.team.map((m,i)=>{const tags=[m.cr>0?`💠${m.cr}`:"",m.mods&&m.mods.dmg?`🗡️+${Math.round(m.mods.dmg*100)}%`:"",m.mods&&m.mods.hp?`❤️${m.mods.hp>0?"+":""}${Math.round(m.mods.hp*100)}%`:"",m.mods&&m.mods.atk?`⚔️+${Math.round(m.mods.atk*100)}%`:"",m.mods&&m.mods.spd?`💨+${Math.round(m.mods.spd*100)}%`:""].filter(Boolean).join(" ");
  return`<div class="dj-tm${m.dead?" ko":""}">${por(m.n,m.sh)}<b>${esc(m.n)}</b>${bar(m.hp*100)}<small>${m.dead?"💀 K.O.":"❤️ "+Math.round(m.hp*100)+" %"}</small>${tags?`<em>${tags}</em>`:""}</div>`}).join("");
 return`<details class="dj-dt" open><summary>👥 Équipe</summary><div class="dj-tms">${cards}</div></details>`}
function invHTML(r){
 const ids=Object.keys(r.inv).filter(k=>ITM[k]&&r.inv[k]>0);
 const act=Object.keys(r.buff||{}).map(k=>({dmg:"📿 Fureur",sh0:"📜 Barrière",start:"⏳ Sablier"}[k]||k)+` (${r.buff[k].n} combat${r.buff[k].n>1?"s":""})`).join(" · ");
 const rows=(act?`<p class="dj-sub">Actif : ${act}</p>`:"")+ids.map(k=>`<button class="dj-iv" onclick="djUse('${k}')"><i>${ITM[k].ic}</i><b>${ITM[k].n} ×${r.inv[k]}</b><small>${ITM[k].d}</small></button>`).join("");
 return`<details class="dj-dt" open><summary>🎒 Objets (${invN(r)}/${CFG.invTotal})</summary>${rows||`<p class="dj-sub">Aucun objet.</p>`}</details>`}
function blHTML(r){
 const ids=Object.keys(r.bl).filter(k=>BL[k]);
 const rows=ids.map(k=>`<div class="dj-bl r${BL[k].r}"><i>${BL[k].ic}</i><div><b>${BL[k].n} <u>niv. ${r.bl[k]}</u></b><small>${blTxt(k,r.bl[k])}</small></div></div>`).join("");
 const x=r.xtra&&r.xtra.dmg?`<div class="dj-bl rR"><i>🗿</i><div><b>Bénédiction de la statue</b><small>+${Math.round(r.xtra.dmg*100)} % de dégâts</small></div></div>`:"";
 return`<details class="dj-dt"><summary>✨ Bénédictions (${ids.length})</summary>${rows+x||`<p class="dj-sub">Aucune bénédiction pour le moment.</p>`}</details>`}
function viewEnd(r,d){
 const cf=diffOf(r),win=r.out=="win",rooms=Math.min(cf.rooms,win?cf.rooms:r.room-1);
 const bl=Object.keys(r.bl).map(k=>`<span>${BL[k].ic} ${BL[k].n} ${r.bl[k]>1?"×"+r.bl[k]:""}</span>`).join("")||"<span>—</span>";
 return win_(win?"[ DONJON CONQUIS ]":"[ ÉQUIPE ANÉANTIE ]",`<div class="dj-end ${win?"w":"l"}"><b>${win?"👑":"💀"}</b><h2>${win?"VICTOIRE":"DÉFAITE"}</h2><p class="dj-sub">${win?(cf.id=="easy"?"Le gardien est tombé. Le portail se referme.":"Le Monarque des Ombres est tombé. Le portail se referme."):"Le portail t’expulse. Ta collection est intacte."}</p></div>
  <div class="dj-stats"><span>Salles franchies<b>${rooms}/${cf.rooms}</b></span><span>Ennemis vaincus<b>${r.st.kills}</b></span><span>Combats<b>${r.st.fights}</b></span></div>
  <h3 class="dj-h">Récompenses validées</h3><p class="dj-res ok">${pn(r.bank.d,r.bank.em,r.bank.med)}</p>
  ${r.lost&&(r.lost.d||r.lost.em||r.lost.med)?`<h3 class="dj-h">Perdues (non validées)</h3><p class="dj-res bad">${pn(r.lost.d,r.lost.em,r.lost.med)}</p>`:""}
  <h3 class="dj-h">Bénédictions de la partie</h3><div class="dj-chips">${bl}</div>
  ${btn("🌀 Nouvelle partie","djAgain()","go")}${btn("◀ Retour au portail","djEnd()","alt")}`)}

/* =====================================================================
   COMBAT : bandeau, panneau de résultat, thème
   ===================================================================== */
function hudBattle(b){
 const m=b.dj,ty=RT[m.type]||RT.combat,bl=Object.keys((run()||{}).bl||{}).filter(k=>BL[k]).map(k=>`<i title="${esc(BL[k].n)} niv. ${run().bl[k]}">${BL[k].ic}</i>`).join("");
 const ld=b.E.find(u=>u.boss);
 let h=`<div class="dj-bh"><div><small>🌀 DOUBLE DONJON</small><b>Salle ${m.room}/${diffOf(run()).rooms} · ${ty.n}${m.bonus?" rouge":""}</b></div><div class="dj-bbl">${bl}</div></div>`;
 if(m.bossId&&ld){const p=clamp(ld.hp/ld.mh*100,0,100);
  h+=`<div class="dj-bb" style="--c:${m.col||"#ff3d6f"}"><b>${m.ic} ${esc(m.bossNm)}</b><div class="dj-hp bossbar"><i style="width:${p}%"></i></div><small>${m.sub?esc(m.sub)+" · ":""}${Math.round(p)} %</small></div>`}
 return h}
function resPanel(b){
 const r=run();let x="";
 if(b.over=="p"&&r&&r.ph=="done"){x=`🏆 Salle ${r.room} vaincue !<div class="hint dj-rwp">${resLines(r.cur.res||{}).replace(/<\/?div[^>]*>/g,"")}</div><div class="row1"><button onclick="djAdvB()">${r.cur.offer?"✨ Bénédiction":r.room>=diffOf(r).rooms?"🏁 Terminer":"➡️ Continuer"}</button></div>`}
 else x=`💀 L’équipe est tombée…<div class="hint">Les récompenses en attente sont perdues.</div><div class="row1"><button onclick="djAdvB()">📜 Voir le bilan</button></div>`;
 return x}
function post(){
 const on=typeof TAB!="undefined"&&TAB=="bt"&&(BT=="dungeon"||(B&&B.dj));
 try{document.body.classList.toggle("dj-on",!!on)}catch(e){}
 if(!(B&&B.dj))return;
 const b=B;
 if(b.over&&!b.djDone){C.resolve(b)}
 const w=document.getElementById("w");if(!w||!w.querySelector)return;
 const cbt=w.querySelector(".cbt");
 if(cbt&&!cbt.querySelector(".dj-bh"))cbt.insertAdjacentHTML("afterbegin",hudBattle(b));
 else if(cbt){const o=cbt.querySelector(".dj-bh"),bb=cbt.querySelector(".dj-bb");if(o){const t=document.createElement("div");t.innerHTML=hudBattle(b);o.replaceWith(t.firstChild);if(bb)bb.remove();const nb=t.querySelector(".dj-bb");if(nb)cbt.querySelector(".dj-bh").after(nb)}}
 if(b.over){const p=w.querySelector(".bres");if(p)p.innerHTML=resPanel(b)}}
const _render=render;
render=function(){
 const r=_render.apply(this,arguments);
 try{post()}catch(e){console.error("[donjon] rendu",e)}
 return r};
const _btHTML=btHTML;
btHTML=function(){
 if(B&&B.dj){let h=_btHTML.apply(this,arguments);return typeof h=="string"?h.replace('onclick="btAb()"','onclick="djAbandonB()"'):h}
 if(!B&&BT=="dungeon")return btSub()+djView();
 return _btHTML.apply(this,arguments)};
const _btSub=btSub;
btSub=function(){
 const h=_btSub.apply(this,arguments),b=`<button class="${BT=="dungeon"?"on":""}" onclick="btTab('dungeon')">🌀 Donjon</button>`;
 return typeof h=="string"?h.replace(/<\/div>\s*$/,b+"</div>"):h};


})();
