/* Inventaire → Équipements : boîtes du Pass (icône par rareté) et pièces. Charger après js/ui/equip-ui.js. */
(function(){
"use strict";
if(typeof S=="undefined"||!window.EQ||!window.EQD)return;
const D=window.EQD,NAME={R:"Boîte Rare",E:"Boîte Épique",L:"Boîte Légendaire"};
let U=0;
/* R : coffre de bois cerclé d'acier bleu · E : coffre violet à cristal · L : coffre d'or couronné */
window.SGBOXICON=function(r,px){
 const p={R:["#8fd0ff","#2f6fc4","#6b4326"],E:["#e7b8ff","#8b35d6","#2c1247"],L:["#fff3a8","#f0a818","#8a1420"]}[r]||["#ddd","#888","#444"],g="bxg"+(++U);
 let lid="M8 28V23Q8 14 18 14H46Q56 14 56 23V28Z",deco="";
 if(r=="R")deco='<path d="M17 14V54M47 14V54" stroke="url(#'+g+')" stroke-width="5"/><g fill="#fff"><circle cx="17" cy="21" r="1.4"/><circle cx="47" cy="21" r="1.4"/><circle cx="17" cy="47" r="1.4"/><circle cx="47" cy="47" r="1.4"/></g><rect x="27" y="24" width="10" height="11" rx="2" fill="url(#'+g+')" stroke="#10243f"/><circle cx="32" cy="29" r="2" fill="#10243f"/>';
 if(r=="E")deco='<path d="M8 41L16 34L8 30ZM56 41L48 34L56 30Z" fill="url(#'+g+')"/><path d="M32 3L39 13L32 22L25 13Z" fill="url(#'+g+')" stroke="#fff" stroke-width="1.2"/><path d="M32 23L41 32L32 45L23 32Z" fill="url(#'+g+')" stroke="#f6e3ff" stroke-width="1.5"/><path d="M32 27V41M26 32H38" stroke="#fff" stroke-width="1" opacity=".8"/>';
 if(r=="L")deco='<path d="M17 15L19 3L26 9L32 1L38 9L45 3L47 15Z" fill="url(#'+g+')" stroke="#6b4300"/><circle cx="32" cy="10" r="2.5" fill="#e8243c"/><path d="M14 16V54M50 16V54M8 46H56" stroke="url(#'+g+')" stroke-width="3.5"/><circle cx="32" cy="34" r="9" fill="url(#'+g+')" stroke="#6b4300" stroke-width="1.5"/><path d="M32 28L34 32.5L39 33L35.3 36L36.5 41L32 38.3L27.5 41L28.7 36L25 33L30 32.5Z" fill="#fff"/><path d="M5 8l1.5 4 4 1.5-4 1.5L5 19l-1.5-4-4-1.5 4-1.5ZM59 38l1 3 3 1-3 1-1 3-1-3-3-1 3-1Z" fill="#fff3a8"/>';
 return '<svg viewBox="0 0 64 64" width="'+(px||48)+'" height="'+(px||48)+'" aria-hidden="true" style="display:inline-block;vertical-align:middle"><defs><linearGradient id="'+g+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+p[0]+'"/><stop offset="1" stop-color="'+p[1]+'"/></linearGradient></defs><ellipse cx="32" cy="58" rx="24" ry="4" fill="#000" opacity=".35"/><rect x="8" y="28" width="48" height="27" rx="3" fill="'+p[2]+'" stroke="'+p[1]+'" stroke-width="2"/><path d="'+lid+'" fill="'+p[2]+'" stroke="'+p[0]+'" stroke-width="2"/><path d="M8 28H56" stroke="'+p[0]+'" stroke-width="3"/>'+deco+'</svg>'};

const col=r=>(D.RAR[r]||{}).c||"#888",label=p=>D.slotName(p.slot)+" · "+D.SETS[p.set].n;
const boxes=()=>(S.bpBoxes||[]).filter(b=>!(S.bpDone||{})[b.key]);

/* ---------- Style commun des fiches (équipement, objet de combat, ressource) ---------- */
const css=document.createElement("style");css.textContent=`
#md .mb.pm.sgs{position:relative;max-width:390px;max-height:100%;align-items:stretch;gap:10px;padding:18px 14px 14px;border-radius:24px;box-sizing:border-box;
 background:radial-gradient(120% 50% at 50% 0,color-mix(in srgb,var(--rc) 48%,transparent),transparent 75%),linear-gradient(165deg,#2e1b58,#150f31);
 border:2px solid color-mix(in srgb,var(--rc) 70%,transparent);box-shadow:0 20px 60px #000a,0 0 34px -8px var(--rc);animation:sgsIn .25s cubic-bezier(.2,1.2,.4,1) both}
@keyframes sgsIn{from{opacity:0;transform:translateY(14px) scale(.93)}to{opacity:1;transform:none}}
.sgs-x{position:absolute;top:10px;right:10px;width:32px;height:32px;padding:0;border-radius:50%;font-size:14px;background:#0008;border:1px solid #fff3}
.sgs-ico{align-self:center;width:104px;height:104px;border-radius:26px;display:flex;align-items:center;justify-content:center;font-size:58px;line-height:1;background:radial-gradient(circle,color-mix(in srgb,var(--rc) 45%,#150f31),#150f31 75%);border:2px solid var(--rc);box-shadow:0 0 22px -4px var(--rc),inset 0 0 18px #0008}
#md .sgs h2{margin:0;font-size:20px;line-height:1.2;text-align:center}
.sgs-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:5px}
.sgs-chips span{font-size:11.5px;font-weight:800;padding:3px 10px;border-radius:99px;background:#ffffff1f}
.sgs-chips span:first-child{background:var(--rc);text-shadow:0 1px 2px #000c}
.sgs-box{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-radius:16px;background:#ffffff11;border:1px solid #ffffff17;font-size:13px;line-height:1.4;text-align:left}
.sgs-row{display:flex;justify-content:space-between;align-items:center;gap:10px}.sgs-row b{color:#ffd34a;text-align:right}
.sgs-row.main{font-size:16px;font-weight:800;padding-bottom:6px;border-bottom:1px solid #ffffff1f}.sgs-row.main b{font-size:20px}
.sgs-bar{height:8px;border-radius:6px;background:#0007;overflow:hidden}.sgs-bar i{display:block;height:100%;background:linear-gradient(90deg,#5ad1ff,var(--rc))}
.sgs-btns{display:flex;gap:7px}.sgs-btns button{flex:1;padding:11px 8px;font-size:13.5px;border-radius:13px;box-shadow:0 3px 10px #0005}
.sgs-btns .go{background:linear-gradient(135deg,#ffbd45,#ff7a2f)}.sgs-btns .alt{background:#ffffff22}.sgs-btns .red{background:#a8304a}
.sgs select,.eqf-bar select{font:inherit;color:#fff;background:#2a1b45;border:1px solid #ffffff30;border-radius:12px;padding:9px;min-width:0}
.sgs select{flex:2}
.sgs-msg{text-align:center;font-weight:800;color:#7dffb5;font-size:13px}
.eqf-bar{display:grid;grid-template-columns:1fr 1fr;gap:7px;padding:10px;margin:6px 0 10px;border-radius:16px;background:#ffffff11;border:1px solid #ffffff17}
.eqf-bar select{font-size:12.5px}.eqf-bar button{grid-column:1/-1;padding:8px;font-size:12.5px;border-radius:12px;background:#ffffff22}
#w .itg .itc{cursor:pointer;background:linear-gradient(170deg,color-mix(in srgb,var(--rc,#8a7bd0) 34%,#221346),#1a1038 75%);border:1.5px solid color-mix(in srgb,var(--rc,#8a7bd0) 70%,transparent);box-shadow:0 4px 12px #0005}
#md .mb.pm:has(.itrow){border-radius:24px;padding:16px 14px;background:linear-gradient(165deg,#2e1b58,#150f31);border:2px solid #ff6fa877;box-shadow:0 20px 60px #000a}
#md .itrow{border:1px solid color-mix(in srgb,var(--rc,#8a7bd0) 70%,transparent);border-radius:15px;background:linear-gradient(90deg,color-mix(in srgb,var(--rc,#8a7bd0) 28%,transparent),#ffffff0d)}
@media (prefers-reduced-motion:reduce){#md .mb.pm.sgs{animation:none}}`;
document.head.appendChild(css);

/* fiche commune : {color, icon, title, chips:[], body, actions, close} */
function sheet(o){
 const m=box();m.innerHTML=`<div class="mb pm sgs" style="--rc:${o.color}"><button class="sgs-x" aria-label="Fermer" onclick="${o.close||"cm2()"}">✕</button><div class="sgs-ico">${o.icon}</div><h2>${o.title}</h2><div class="sgs-chips">${(o.chips||[]).filter(Boolean).map(c=>`<span>${c}</span>`).join("")}</div>${o.body||""}${o.actions||""}</div>`}

/* ---------- Inventaire des équipements + filtres ---------- */
const F={set:"",r:"",slot:"",use:"",sort:"rar"};
window.eqInvFilter=function(k,v){sfx("click");if(k=="reset")Object.assign(F,{set:"",r:"",slot:"",use:"",sort:"rar"});else F[k]=v;render()};
function filtered(all){
 const rk=p=>D.RK.indexOf(p.r);
 return all.filter(p=>(!F.set||p.set==F.set)&&(!F.r||p.r==F.r)&&(!F.slot||p.slot==F.slot)&&(!F.use||(F.use=="on")==!!EQ.wearer(p.id)))
  .sort(F.sort=="lv"?(a,b)=>b.lv-a.lv||rk(b)-rk(a):F.sort=="new"?(a,b)=>+b.id.slice(1)-+a.id.slice(1):(a,b)=>rk(b)-rk(a)||b.lv-a.lv)}
function filterBar(){
 const sel=(k,label,opts)=>`<select aria-label="${label}" onchange="eqInvFilter('${k}',this.value)">${opts.map(([v,t])=>`<option value="${v}"${F[k]==v?" selected":""}>${t}</option>`).join("")}</select>`;
 return `<div class="eqf-bar">${sel("set","Set",[["","Tous les sets"],...Object.keys(D.SETS).map(i=>[i,D.SETS[i].n])])}${sel("r","Rareté",[["","Toutes raretés"],...D.RK.map(r=>[r,D.RAR[r].n])])}${sel("slot","Emplacement",[["","Tous emplacements"],...D.SLOTS.map(s=>[s.id,s.n])])}${sel("use","État",[["","Équipées et libres"],["on","Équipées"],["off","Libres"]])}${sel("sort","Tri",[["rar","Tri : rareté"],["lv","Tri : niveau"],["new","Tri : récentes"]])}${F.set||F.r||F.slot||F.use||F.sort!="rar"?`<button onclick="eqInvFilter('reset')">Réinitialiser les filtres</button>`:""}</div>`}
window.eqInvHTML=function(){
 const bx=boxes(),all=EQ.pieces(),l=filtered(all);
 const bh=bx.map(b=>`<div class="itc N" style="--rc:${col({R:"R",E:"SR",L:"SSR"}[b.id])}" onclick="eqInvOpen('${b.key}')"><i>${SGBOXICON(b.id,60)}</i><b>${NAME[b.id]}</b><span>Battle Pass</span><small>Toucher pour ouvrir</small></div>`).join("");
 const ph=l.map(p=>`<div class="itc N" style="--rc:${col(p.r)}" onclick="eqInvPiece('${p.id}')"><i>${D.icon(p.slot,p.set,52)}</i><b>${label(p)}</b><span style="color:${col(p.r)}">${D.RAR[p.r].n}</span><small>+${p.lv}${EQ.wearer(p.id)?" · "+EQ.wearer(p.id):""}</small></div>`).join("");
 return `<h3>Inventaire · Équipements (${all.length}/${EQ.CAP})</h3>${colTabs()}${invSub()}
  <h4 class="bh">Boîtes d’équipement</h4>${bx.length?`<div class="itg">${bh}</div>`:`<p class="hint">Aucune boîte à ouvrir. Les boîtes du Pass apparaissent ici après une visite du Battle Pass.</p>`}
  <h4 class="bh">Pièces (${l.length})</h4>${all.length?filterBar():""}${l.length?`<div class="itg">${ph}</div>`:`<p class="hint">${all.length?"Aucune pièce ne correspond à ces filtres.":"Aucune pièce pour le moment."}</p>`}`};
window.eqInvOpen=async function(key){sfx("click");
 if(!window.BPBOX||BPBOX.pick(key))return;
 try{await BP.refresh();BPBOX.pick(key)}catch(e){alert("Connexion au serveur impossible. Réessaie dans un instant.")}};

/* ---------- Fiche d'une pièce ---------- */
let CONF=null,MSG="";
window.eqInvPiece=function(id,keep){const p=EQ.pieces().find(x=>x.id==id);if(!p)return;if(!keep){sfx("click");MSG="";CONF=null}
 const row=(k,v,c)=>`<div class="sgs-row${c||""}"><span>${D.statName(k)}</span><b>${D.fmtV(k,v)}</b></div>`,w=EQ.wearer(p.id),M=EQ.mats(),S2=D.SETS[p.set];
 const max=p.lv>=D.CFG.maxLv,cost=EQ.costOf(p),core=EQ.coreOf(p),can=!max&&M.shard>=cost&&M.core>=core,rv=EQ.recVal(p);
 const cards=[...new Set(POOL.filter(c=>EQ.owned(c.n)).map(c=>c.n))].sort((a,b)=>a.localeCompare(b,"fr"));
 const opts=cards.map((n,i)=>`<option value="${i}"${n==w?" selected":""}>${n}</option>`).join("");
 sheet({color:col(p.r),icon:D.icon(p.slot,p.set,80),title:label(p),close:"cm2();render()",
  chips:[D.RAR[p.r].n,D.slotName(p.slot),w?"Portée par "+w:"Libre"],
  body:`<div class="sgs-box"><div class="sgs-row"><span>Niveau</span><b>${p.lv} / ${D.CFG.maxLv}</b></div><div class="sgs-bar"><i style="width:${p.lv/D.CFG.maxLv*100}%"></i></div></div>
  <div class="sgs-box">${row(p.m,EQ.mainVal(p)," main")}${p.s.map(x=>row(x[0],EQ.subVal(x[1]))).join("")}</div>
  <div class="sgs-box"><b>${S2.n}</b><span>2 pièces : ${S2.b2.txt}</span><span>4 pièces : ${S2.b4.txt}</span></div>${MSG?`<div class="sgs-msg">${MSG}</div>`:""}`,
  actions:`<div class="sgs-btns"><button class="go" ${can?"":"disabled"} onclick="eqInvDo('up','${p.id}')">${max?"Niveau max":`Améliorer · ${cost} ${D.matIcon("shard",14)}${core?` + ${core} ${D.matIcon("core",14)}`:""}`}</button></div>
  <div class="sgs-row" style="justify-content:center;font-size:12px">Tu as ${D.matIcon("shard",15)} ${M.shard} ${D.matIcon("core",15)} ${M.core}</div>
  ${cards.length?`<div class="sgs-btns"><select id="eqsel" aria-label="Carte">${opts}</select><button onclick="eqInvDo('equip','${p.id}')">Équiper</button></div>`:""}
  <div class="sgs-btns">${w?`<button class="alt" onclick="eqInvDo('off','${p.id}')">Retirer</button>`:`<button class="red" onclick="eqInvDo('rec','${p.id}')">${CONF==p.id?"Confirmer le recyclage":`Recycler · +${rv.sh} Éclats`}</button>`}</div>`})};
window.eqInvDo=function(op,id){const p=EQ.pieces().find(x=>x.id==id);if(!p)return;sfx("click");MSG="";
 if(op!="rec")CONF=null;
 if(op=="up"){const r=EQ.upgrade(id);MSG=r.ok?"Niveau "+EQ.G().inv[id].lv+" atteint."+(r.sub?" "+D.statName(r.sub[0])+" "+D.fmtV(r.sub[0],EQ.subVal(r.sub[1])):""):r.msg}
 else if(op=="equip"){const el=document.getElementById("eqsel"),n=el.options[el.selectedIndex].text,r=EQ.equip(n,id);MSG=r.ok?"Équipée sur "+n+".":r.msg}
 else if(op=="off"){const w=EQ.wearer(id);if(w)EQ.unequip(w,p.slot);MSG="Pièce retirée."}
 else if(op=="rec"){if(CONF!=id){CONF=id;MSG="Appuie à nouveau : la pièce sera détruite."}else{const r=EQ.recycle(id);if(r.ok){cm2();render();return}MSG=r.msg}}
 render();eqInvPiece(id,1)};

/* ---------- Fiche d'un objet de combat (reprend la description de la fiche d'origine) ---------- */
if(typeof io=="function"){const _io=io;
 io=function(id){const r=_io.apply(this,arguments);try{
  const it=itOf(id),mb=document.querySelector("#md .mb.pm");if(!it||!mb)return r;
  const desc=mb.querySelectorAll(":scope > p")[1],on=Object.keys(S.ci||{}).filter(n=>(S.ci[n]||[]).includes(id));
  sheet({color:itCol(it),icon:it.e,title:it.name,chips:[itR(it),"Objet de combat",it.only?"Cartes "+it.only:""],
   body:`<div class="sgs-box">${desc?desc.innerHTML:itD(it)}</div>
    <div class="sgs-box">${itP(it)?`<div class="sgs-row"><span>Puissance totale</span><b>+${itP(it)} %</b></div>`:""}<div class="sgs-row"><span>Possédés</span><b>×${S.it[id]||0}</b></div><div class="sgs-row"><span>Libres</span><b>×${itFree(id)}</b></div><div class="sgs-row"><span>Équipé sur</span><b>${on.join(", ")||"aucune carte"}</b></div></div>`,
   actions:`<div class="sgs-btns"><button onclick="cm2();COLT='card';tab('col')">Équiper sur une carte</button></div>`})
 }catch(e){console.error("[fiche objet]",e)}return r}}

/* ---------- Ressources (monnaies, nourriture, tickets) ---------- */
document.addEventListener("click",e=>{
 if(typeof TAB=="undefined"||TAB!="col"||COLT!="res")return;
 const c=e.target.closest&&e.target.closest("#w .itc");if(!c||e.target.closest("button"))return;
 const q=s=>{const x=c.querySelector(s);return x?x.innerHTML:""},use=c.querySelector("button.shb");
 const name=q("b"),n=q("small").replace("×",""),dia=name=="Diamants",money=dia||name=="Émeraudes",food=q("span").includes("EXP chacun"),ticket=!money&&!food;
 const desc=dia?"Servent à invoquer des cartes dans l’onglet Gacha.":money?"Monnaie du Shop, gagnée notamment en vendant des doublons.":q("span");
 const btn=use?`<button class="go" onclick="${use.getAttribute("onclick")}">Utiliser</button>`:money?`<button onclick="cm2();tab('${dia?"gacha":"shop"}')">${dia?"Aller au Gacha":"Aller au Shop"}</button>`:food?`<button onclick="cm2();COLT='card';tab('col')">Nourrir une carte</button>`:"";
 sfx("click");
 sheet({color:dia?"#5ad1ff":money?"#3ec97a":food?"#ff9a3f":c.style.getPropertyValue("--rc")||"#c58cff",icon:q("i"),title:name,chips:[money?"Monnaie":ticket?"Ticket":"Nourriture"],
  body:`<div class="sgs-box">${desc}</div><div class="sgs-box"><div class="sgs-row main"><span>Possédé</span><b>${n}</b></div></div>`,
  actions:btn?`<div class="sgs-btns">${btn}</div>`:""})});
})();
