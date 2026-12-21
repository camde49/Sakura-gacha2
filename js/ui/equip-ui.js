/* =====================================================================
   ÉQUIPEMENTS — INTERFACE
   · bouton « Équipement » dans le menu d'une carte (section ajoutée après chaque md())
   · menu Équipement plein écran : illustration de la carte au centre, 6 emplacements autour, stats à côté, inventaire en bas
   · section « Équipements » de la boutique du donjon (boîtes de set, matériaux)
   · lignes de récompense du donjon (butin en attente / validé)
   Charger APRÈS equip-core.js et cardmenu.js. Publie window.EQUI. Aucune émoji pour les pièces, sets et matériaux (SVG de equip-data.js).
   ===================================================================== */
(function(){
"use strict";
if(typeof S=="undefined"||!window.EQ||!window.EQD){console.error("[équipements] interface désactivée : moteur introuvable");return}
const D=window.EQD,Q=window.EQ;
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
const nf=n=>Number(n).toLocaleString("fr-FR");
const SN=id=>(D.SETS[id]||{}).n||id;
const stars=r=>Array.from({length:D.RK.indexOf(r)+1},()=>"<i class=\"eqs\"></i>").join("");
const V={n:null,sh:0,sel:null,fSet:"",fRar:"",fSlot:"",sort:"lv",conf:null,confM:0,showSets:0,msg:""};

/* ---------- Styles ---------- */
const st=document.createElement("style");
st.textContent=`
.eqc{--rc:#4da3ff;position:relative;border-radius:12px;background:linear-gradient(#241638,#170e29);border:2px solid var(--rc);box-sizing:border-box;display:flex;align-items:center;justify-content:center;flex:none}
.eqc.rR{--rc:#4da3ff}.eqc.rSR{--rc:#c36bff;box-shadow:0 0 9px #c36bff88}
.eqc.rSSR{--rc:#ffcf4a;box-shadow:0 0 0 2px #170e29,0 0 0 4px #ffcf4a,0 0 14px #ffcf4acc}
.eqc.rUR{border:2px solid transparent;background:linear-gradient(#241638,#170e29) padding-box,linear-gradient(120deg,#ff5ad1,#5ae0ff,#ffe36b,#ff5ad1) border-box;background-size:100% 100%,300% 300%;animation:eqUr 4s linear infinite;box-shadow:0 0 14px #ff5ad199}
@keyframes eqUr{to{background-position:0 0,300% 0}}
.eqc .eqi{display:block;max-width:86%;max-height:86%}
.eqc .eqs-r{position:absolute;left:3px;bottom:2px;display:flex;gap:1px}
.eqs{display:block;width:7px;height:7px;background:var(--rc);clip-path:polygon(50% 0,62% 36%,100% 38%,70% 60%,80% 100%,50% 76%,20% 100%,30% 60%,0 38%,38% 36%);filter:drop-shadow(0 0 1px #000)}
.eqc .eql{position:absolute;right:3px;top:2px;font:800 11px/1 system-ui,sans-serif;color:#fff;background:#000a;border-radius:6px;padding:2px 4px}
.eqc .eqw{position:absolute;right:3px;bottom:3px;width:9px;height:9px;border-radius:50%;background:#7dffb5;box-shadow:0 0 6px #7dffb5;border:1px solid #06321a}
.eqc.emp{background:#120a20;border:2px dashed #ffffff30;box-shadow:none;animation:none}.eqc.emp .eqi{opacity:.16;filter:grayscale(1)}
.eqc.on{outline:3px solid #fff;outline-offset:2px}
#eqm{position:fixed;inset:0;z-index:30;background:#0b0620;overflow:auto;color:#fff;font-family:inherit;-webkit-overflow-scrolling:touch}
.eqm-win{max-width:1040px;margin:0 auto;padding:12px 12px 28px;box-sizing:border-box;display:flex;flex-direction:column;gap:12px}
.eqm-hd{display:flex;align-items:center;gap:10px;flex-wrap:wrap;position:sticky;top:0;z-index:2;background:#0b0620;padding:6px 0 8px;border-bottom:1px solid #ffffff14}
.eqm-hd h2{margin:0;font-size:18px;flex:1;min-width:140px;text-align:left}
.eqm-mat{display:flex;gap:6px}.eqm-mat span{display:flex;align-items:center;gap:5px;background:#ffffff14;border-radius:999px;padding:4px 10px 4px 6px;font-weight:700;font-size:13px}
.eqm-x{font:inherit;cursor:pointer;border:0;border-radius:10px;padding:8px 14px;background:#ffffff22;color:#fff;font-weight:700}
.eqm-top{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:12px}
.eqm-box{background:rgba(255,255,255,.065);border:1px solid rgba(255,255,255,.1);border-radius:16px;padding:11px;box-sizing:border-box}
.eqm-box h4{margin:0 0 8px;font-size:11.5px;letter-spacing:.09em;text-transform:uppercase;opacity:.75;font-weight:800}
.eqm-stage{display:grid;grid-template-columns:72px minmax(0,1fr) 72px;gap:10px;align-items:center}
.eqm-col{display:flex;flex-direction:column;gap:10px;align-items:center}
.eqm-col .eqc{width:72px;height:72px;cursor:pointer;padding:0;font:inherit;color:#fff}
.eqm-art{position:relative;aspect-ratio:3/4;border-radius:16px;overflow:hidden;border:2px solid #ffffff30;background:#0d0820;box-shadow:0 8px 30px #0008}
.eqm-art .ca{position:absolute;inset:0;width:100%;height:100%;margin:0;border-radius:0;background-size:cover;background-position:center 8%}
.eqm-art b{position:absolute;left:0;right:0;bottom:0;padding:18px 8px 7px;background:linear-gradient(#0000,#000c);font-size:14px;text-align:center}
.eqm-st{width:100%;border-collapse:collapse;font-size:13px}.eqm-st th{font-size:10.5px;opacity:.6;font-weight:700;text-align:right;padding:2px 4px}.eqm-st th:first-child,.eqm-st td:first-child{text-align:left}
.eqm-st td{padding:4px;text-align:right;border-top:1px solid #ffffff14}.eqm-st .eqp{color:#7dffb5;font-weight:700}.eqm-st .eqn{color:#ff8a8a;font-weight:700}.eqm-st .eqf{font-weight:800}
.eqm-set{display:flex;gap:9px;align-items:flex-start;padding:8px;border-radius:12px;background:#ffffff0f;margin-top:7px;text-align:left}
.eqm-set>div{flex:1;min-width:0;font-size:12.5px;line-height:1.35}.eqm-set b{font-size:13.5px}
.eqm-set .l{opacity:.45}.eqm-set .l.a{opacity:1;color:#c8ffe0}.eqm-set small{opacity:.7}
.eqm-none{font-size:12.5px;opacity:.65;text-align:left}
.eqm-det{display:flex;gap:12px;flex-wrap:wrap;text-align:left}
.eqm-det .eqc{width:88px;height:88px}
.eqm-det>div.tx{flex:1;min-width:210px}.eqm-det h3{margin:0 0 2px;font-size:16px}.eqm-det .rar{font-size:12px;font-weight:800}
.eqm-ln{display:flex;justify-content:space-between;font-size:13px;padding:3px 0;border-top:1px solid #ffffff12}.eqm-ln.m{font-weight:800;font-size:14px;border-top:0}
.eqm-ln.n{color:#ffe36b}
.eqm-btns{display:flex;gap:7px;flex-wrap:wrap;margin-top:9px}
.eqm-b{font:inherit;cursor:pointer;border:0;border-radius:10px;padding:9px 13px;background:#ff6fa8;color:#fff;font-weight:800;font-size:13px}
.eqm-b.alt{background:#ffffff24}.eqm-b.red{background:#c0344f}.eqm-b:disabled{opacity:.4;cursor:default}
.eqm-cmp{display:grid;grid-template-columns:1fr 1fr;gap:10px;width:100%}
.eqm-cmp>div{background:#00000030;border-radius:12px;padding:9px}.eqm-cmp h5{margin:0 0 5px;font-size:11px;opacity:.7;text-transform:uppercase;letter-spacing:.08em}
.eqm-flt{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:9px}
.eqm-flt select{font:inherit;font-size:12.5px;color:#fff;background:#2a1b45;border:1px solid #ffffff30;border-radius:9px;padding:7px 8px;max-width:100%}
.eqm-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:9px}
.eqm-grid .eqc{width:100%;aspect-ratio:1;cursor:pointer;padding:0}
.eqm-msg{background:#ffd34a22;border:1px solid #ffd34a66;border-radius:11px;padding:8px 11px;font-size:13px;text-align:left}
.eqm-sets{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:8px}
@media(max-width:760px){.eqm-top{grid-template-columns:1fr}.eqm-stage{grid-template-columns:62px minmax(0,1fr) 62px;gap:7px}.eqm-col .eqc{width:62px;height:62px}.eqm-cmp{grid-template-columns:1fr}}
/* carte : section dans le menu */
.eqk{display:flex;gap:6px;justify-content:center;flex-wrap:wrap;margin-bottom:2px}.eqk .eqc{width:38px;height:38px;border-radius:9px;border-width:1.5px}.eqk .eqc .eqs-r,.eqk .eqc .eql,.eqk .eqc .eqw{display:none}
/* boutique du donjon */
.eqshop-bx{display:flex;align-items:center;gap:8px;padding:8px;margin:5px 0;border-radius:12px;background:#ffffff14;text-align:left}
.eqshop-bx>div{flex:1;min-width:0}.eqshop-bx small{display:block;opacity:.8}
.eqshop-got{margin:6px 0;padding:9px;border-radius:12px;background:linear-gradient(135deg,#ffd34a22,#b05aff22);border:1px solid #ffd34a66;display:flex;gap:10px;align-items:center;text-align:left}
.eqres{display:inline-flex;align-items:center;gap:4px}.eqres .eqi{vertical-align:middle}
.eqres-p{display:inline-flex;vertical-align:middle;margin:0 2px}.eqres-p .eqc{width:30px;height:30px;border-radius:8px;border-width:1.5px}.eqres-p .eqc .eqs-r,.eqres-p .eqc .eql,.eqres-p .eqc .eqw{display:none}
.eqf-p{display:flex;gap:9px;align-items:center;padding:6px 9px;border-radius:11px;background:#ffffff0f;font-size:12px;line-height:1.35}.eqf-p>div{flex:1;min-width:0}.eqf-p small{display:block;opacity:.8}
`;
document.head.appendChild(st);

/* ---------- Briques ---------- */
const pcell=(p,o)=>{o=o||{};const w=Q.wearer(p.id);
 return `<button class="eqc r${p.r}${o.on?" on":""}" ${o.act?`onclick="${o.act}"`:""} aria-label="${esc(SN(p.set)+" "+D.slotName(p.slot))}">${D.icon(p.slot,p.set,56)}<span class="eqs-r">${stars(p.r)}</span><span class="eql">+${p.lv}</span>${w&&o.worn!==0?`<span class="eqw" title="Équipé"></span>`:""}</button>`};
const ecell=(slot,act)=>`<button class="eqc emp" onclick="${act}" aria-label="${D.slotName(slot)} vide">${D.icon(slot,"fortress",56)}</button>`;
const nm=p=>`${D.slotName(p.slot)} · ${SN(p.set)}`;
const lines=p=>{const mv=Q.mainVal(p);
 return `<div class="eqm-ln m"><span>${D.statName(p.m)}</span><span>${D.fmtV(p.m,mv)}</span></div>`+p.s.map(x=>`<div class="eqm-ln"><span>${D.statName(x[0])}</span><span>${D.fmtV(x[0],Q.subVal(x[1]))}</span></div>`).join("")};
const bonusTxt=id=>{const s=D.SETS[id];return `<div class="l a2">2 pièces : ${esc(s.b2.txt)}</div><div class="l a4">4 pièces : ${esc(s.b4.txt)}</div><div class="l a4">Passif (4 pièces) : ${esc(s.ps.txt)}</div>`};

function baseUnit(){
 const c=POOL.find(x=>x.n==V.n);if(!c)return null;
 const u=mkU(c,"p",V.sh?1:0);u.eqA=1;try{applyIt(u,ciOf(V.n))}catch(e){}return u}
const withT=(u,T)=>{const o={};for(const k of D.STATS){const b=u[k],v=(b+T.flat[k])*(1+T.pct[k]/100);o[k]=k=="spd"?Math.round(v*10)/10:Math.round(v)}return o};
const fv=(k,v)=>k=="spd"?(Math.round(v*10)/10):Math.round(v);

/* ---------- Données affichées ---------- */
function visible(){
 let l=Q.pieces();
 if(V.fSet)l=l.filter(p=>p.set==V.fSet);if(V.fRar)l=l.filter(p=>p.r==V.fRar);if(V.fSlot)l=l.filter(p=>p.slot==V.fSlot);
 const sc=p=>{let t=0;const a=(k,v)=>{t+=D.isP(k)?v:v/D.MAIN[D.baseK(k)][1]*26};a(p.m,Q.mainVal(p));p.s.forEach(x=>a(x[0],Q.subVal(x[1])));return t};
 const bs=k=>p=>{let t=0;const a=(kk,v)=>{if(D.baseK(kk)==k)t+=D.isP(kk)?v:v/D.MAIN[k][1]*26};a(p.m,Q.mainVal(p));p.s.forEach(x=>a(x[0],Q.subVal(x[1])));return t};
 const key=V.sort=="lv"?p=>p.lv*10+D.RK.indexOf(p.r):V.sort=="rar"?p=>D.RK.indexOf(p.r)*100+p.lv:V.sort=="all"?sc:bs(V.sort);
 return l.sort((a,b)=>key(b)-key(a)||(+b.id.slice(1))-(+a.id.slice(1)))}

/* ---------- Rendu du menu ---------- */
function render(){
 const m=document.getElementById("eqm");if(!m)return;
 const sc=m.querySelector(".eqm-win")?m.scrollTop:0;
 const g=Q.G(),n=V.n,w=Q.worn(n),T=Q.totals(n),u=baseUnit();
 if(V.sel&&!g.inv[V.sel])V.sel=null;
 const sp=V.sel?g.inv[V.sel]:null;
 const mat=Q.mats();
 /* stats : base / équipement / final (+ aperçu si une pièce non portée est sélectionnée) */
 let after=null;if(sp&&w[sp.slot]!==sp)after=withT(u,Q.preview(n,sp.slot,sp.id));
 const fin=withT(u,T);
 const rows=D.STATS.map(k=>{const b=u[k],bonus=fin[k]-b,d=after?after[k]-fin[k]:0;
  return `<tr><td>${D.STAT[k]}</td><td>${fv(k,b)}</td><td class="${bonus>0?"eqp":""}">${bonus>0?"+"+fv(k,bonus):"—"}</td><td class="eqf">${fv(k,fin[k])}${after?`<span class="${d>0?"eqp":d<0?"eqn":""}"> → ${fv(k,after[k])}</span>`:""}</td></tr>`}).join("");
 const sets=Object.keys(T.sets).map(id=>{const c=T.sets[id],s=D.SETS[id];
  return `<div class="eqm-set">${D.setIcon(id,38)}<div><b>${esc(s.n)}</b> <small>${c}/6 pièces</small>
   <div class="l${c>=2?" a":""}">2 pièces : ${esc(s.b2.txt)}</div><div class="l${c>=4?" a":""}">4 pièces : ${esc(s.b4.txt)}</div>
   <div class="l${c>=4?" a":""}">Passif : ${esc(s.ps.txt)}</div></div></div>`}).join("");
 const slot=id=>w[id]?pcell(w[id],{on:V.sel==w[id].id,act:`EQUI.act('sel','${w[id].id}')`,worn:0}):ecell(id,`EQUI.act('slot','${id}')`);
 const SL=D.SLOTS.map(s=>s.id);
 /* détail de la pièce sélectionnée */
 let det="";
 if(sp){
  const wo=Q.wearer(sp.id),mine=w[sp.slot]&&w[sp.slot].id==sp.id,old=w[sp.slot]&&!mine?w[sp.slot]:null;
  const cost=Q.costOf(sp),core=Q.coreOf(sp),max=sp.lv>=D.CFG.maxLv,rv=Q.recVal(sp),canUp=!max&&mat.shard>=cost&&mat.core>=core;
  det=`<div class="eqm-box"><h4>Pièce sélectionnée</h4><div class="eqm-det">${pcell(sp,{worn:0})}
   <div class="tx"><h3>${esc(nm(sp))}</h3><div class="rar" style="color:${D.RAR[sp.r].c}">${D.RAR[sp.r].n} · niveau ${sp.lv}/${D.CFG.maxLv}</div>
   ${lines(sp)}
   ${wo?`<div class="eqm-ln"><span>Portée par</span><span>${esc(wo)}</span></div>`:""}
   <div class="eqm-btns">
    ${mine?`<button class="eqm-b alt" onclick="EQUI.act('unequip','${sp.slot}')">Retirer</button>`:`<button class="eqm-b" onclick="EQUI.act('equip','${sp.id}')">Équiper${wo&&wo!=n?" (déplacer)":""}</button>`}
    <button class="eqm-b alt" ${canUp?"":"disabled"} onclick="EQUI.act('up','${sp.id}')">${max?"Niveau max":`Améliorer · ${nf(cost)} ${D.matIcon("shard",14)}${core?` + ${core} ${D.matIcon("core",14)}`:""}`}</button>
    <button class="eqm-b red" ${wo?"disabled":""} onclick="EQUI.act('rec','${sp.id}')">${wo?"Équipée : non recyclable":V.conf==sp.id?"Confirmer le recyclage":`Recycler · +${rv.sh} ${D.matIcon("shard",14)}${rv.co?` +${rv.co} ${D.matIcon("core",14)}`:""}`}</button>
   </div>
   ${!max&&!canUp?`<div class="eqm-none" style="margin-top:6px">Il te manque des matériaux : ils tombent dans le Double Donjon et s'achètent à la boutique du donjon.</div>`:""}</div></div>
   ${old?`<div class="eqm-cmp"><div><h5>Équipée actuellement</h5>${pcell(old,{worn:0})}${lines(old)}</div><div><h5>Sélection</h5>${pcell(sp,{worn:0})}${lines(sp)}</div></div>`:""}</div>`}
 else det=`<div class="eqm-box"><h4>Pièce sélectionnée</h4><div class="eqm-none">Touche une pièce (équipée ou de l'inventaire) pour voir son détail, la comparer, l'améliorer ou la recycler.</div></div>`;
 /* inventaire */
 const inv=visible(),recN=Q.pieces().filter(p=>!Q.wearer(p.id)&&p.lv==0&&(p.r=="R"||p.r=="SR")).length;
 const opt=(v,l,c)=>`<option value="${v}"${c==v?" selected":""}>${l}</option>`;
 const flt=`<div class="eqm-flt">
  <select onchange="EQUI.act('fset',this.value)">${opt("","Tous les sets",V.fSet)}${Object.keys(D.SETS).map(i=>opt(i,esc(SN(i)),V.fSet)).join("")}</select>
  <select onchange="EQUI.act('frar',this.value)">${opt("","Toutes raretés",V.fRar)}${D.RK.map(r=>opt(r,D.RAR[r].n,V.fRar)).join("")}</select>
  <select onchange="EQUI.act('fslot',this.value)">${opt("","Tous emplacements",V.fSlot)}${D.SLOTS.map(s=>opt(s.id,s.n,V.fSlot)).join("")}</select>
  <select onchange="EQUI.act('sort',this.value)">${opt("lv","Tri : niveau",V.sort)}${opt("rar","Tri : rareté",V.sort)}${opt("all","Tri : stats totales",V.sort)}${D.STATS.map(k=>opt(k,"Tri : "+D.STAT[k],V.sort)).join("")}</select></div>`;
 m.innerHTML=`<div class="eqm-win">
  <div class="eqm-hd"><h2>Équipement · ${esc(V.n)}</h2><div class="eqm-mat"><span title="Éclats runiques">${D.matIcon("shard",22)}${nf(mat.shard)}</span><span title="Noyaux de forge">${D.matIcon("core",22)}${nf(mat.core)}</span></div><button class="eqm-x" onclick="EQUI.close()">Fermer</button></div>
  ${V.msg?`<div class="eqm-msg">${V.msg}</div>`:""}
  <div class="eqm-top">
   <div class="eqm-box"><h4>Emplacements</h4><div class="eqm-stage">
    <div class="eqm-col">${slot(SL[0])}${slot(SL[1])}${slot(SL[2])}</div>
    <div class="eqm-art"><i class="ca ${esc(acl(V.n,V.sh))}"></i><b>${esc(V.n)}</b></div>
    <div class="eqm-col">${slot(SL[3])}${slot(SL[4])}${slot(SL[5])}</div></div>
    <div class="eqm-btns" style="justify-content:center"><button class="eqm-b alt" ${T.n?"":"disabled"} onclick="EQUI.act('unall')">Tout retirer</button><button class="eqm-b alt" onclick="EQUI.act('sets')">${V.showSets?"Masquer":"Bonus des sets"}</button></div></div>
   <div class="eqm-box"><h4>Statistiques</h4><table class="eqm-st"><tr><th></th><th>Base</th><th>Équip.</th><th>Final${after?" (après)":""}</th></tr>${rows}</table>
    <h4 style="margin-top:12px">Sets portés</h4>${sets||`<div class="eqm-none">Aucun bonus de set : équipe 2 ou 4 pièces d'un même set.</div>`}</div></div>
  ${V.showSets?`<div class="eqm-box"><h4>Tous les sets</h4><div class="eqm-sets">${Object.keys(D.SETS).map(id=>{const s=D.SETS[id];return `<div class="eqm-set">${D.setIcon(id,42)}<div><b>${esc(s.n)}</b><br><small>${esc(s.theme)}${s.lim?" · édition limitée":""}</small>${bonusTxt(id)}</div></div>`}).join("")}</div></div>`:""}
  ${det}
  <div class="eqm-box"><h4>Inventaire · ${inv.length}/${Q.pieces().length} pièces <small style="text-transform:none;letter-spacing:0">(max ${Q.CAP})</small></h4>${flt}
   ${inv.length?`<div class="eqm-grid">${inv.map(p=>pcell(p,{on:V.sel==p.id,act:`EQUI.act('sel','${p.id}')`})).join("")}</div>`:`<div class="eqm-none">Aucune pièce. Fais le Double Donjon ou achète une boîte de set à la boutique du donjon.</div>`}
   <div class="eqm-btns"><button class="eqm-b red" ${recN?"":"disabled"} onclick="EQUI.act('recmany')">${V.confM?"Confirmer : recycler "+recN+" pièce(s)":`Recycler en masse (R/SR niv. 0 non équipées : ${recN})`}</button></div></div>
 </div>`;
 m.scrollTop=sc}

/* ---------- Actions ---------- */
function act(op,a){
 let r;V.msg="";if(op!="rec")V.conf=null;if(op!="recmany")V.confM=0;
 const rar=id=>{const p=Q.G().inv[id];return p?nm(p):""};
 switch(op){
  case"sel":V.sel=V.sel==a?null:a;break;
  case"slot":V.fSlot=a;V.sel=null;V.msg="Filtre : "+D.slotName(a)+". Choisis une pièce dans l'inventaire.";break;
  case"fset":V.fSet=a;break;case"frar":V.fRar=a;break;case"fslot":V.fSlot=a;break;case"sort":V.sort=a;break;
  case"sets":V.showSets=V.showSets?0:1;break;
  case"equip":r=Q.equip(V.n,a);V.msg=r.ok?"Équipé : "+esc(rar(a))+(r.from&&r.from!=V.n?" (retiré de "+esc(r.from)+")":""):r.msg;break;
  case"unequip":r=Q.unequip(V.n,a);V.msg=r.ok?"Pièce retirée.":"";break;
  case"unall":Q.unequipAll(V.n);V.msg="Tous les équipements ont été retirés.";V.sel=null;break;
  case"up":{r=Q.upgrade(a);if(!r.ok)V.msg=r.msg;else{const p=Q.G().inv[a];V.msg=`Niveau ${p.lv} atteint.`+(r.sub?(r.sub[2]?` Nouvelle sous-stat : ${D.statName(r.sub[0])} ${D.fmtV(r.sub[0],Q.subVal(r.sub[1]))}.`:` ${D.statName(r.sub[0])} améliorée (${D.fmtV(r.sub[0],Q.subVal(r.sub[1]))}).`):"")}break}
  case"rec":if(V.conf!=a){V.conf=a;V.msg="Appuie à nouveau pour confirmer le recyclage (la pièce sera détruite).";break}
   r=Q.recycle(a);V.conf=null;if(r.ok){V.sel=null;V.msg=`Recyclée : +${r.sh} Éclats${r.co?` et +${r.co} Noyau(x)`:""}.`}else V.msg=r.msg;break;
  case"recmany":{const ids=Q.pieces().filter(p=>!Q.wearer(p.id)&&p.lv==0&&(p.r=="R"||p.r=="SR")).map(p=>p.id);
   if(!V.confM){V.confM=1;V.msg="Appuie à nouveau pour confirmer. Les pièces équipées ne sont jamais recyclées.";break}
   r=Q.recycleMany(ids);V.confM=0;V.sel=null;V.msg=`${r.n} pièce(s) recyclée(s) : +${r.sh} Éclats${r.co?` et +${r.co} Noyau(x)`:""}.`;break}
 }
 try{sfx("click")}catch(e){}
 render()}

function open(){
 const c=(typeof SEL!="undefined")?SEL:null;if(!c||!Q.owned(c.n))return;
 V.n=c.n;V.sh=c.sh?1:0;V.sel=null;V.conf=null;V.confM=0;V.msg="";
 let m=document.getElementById("eqm");if(!m){m=document.createElement("div");m.id="eqm";document.body.appendChild(m)}
 render();m.scrollTop=0}
function close(){const m=document.getElementById("eqm");if(m)m.remove();try{md()}catch(e){}}   /* le menu de la carte est reconstruit (le bouton montre les pièces à jour) */

/* ---------- Section dans le menu de carte ---------- */
function inject(){
 const mb=document.querySelector("#md .mb.cm"),c=(typeof SEL!="undefined")?SEL:null;
 if(!mb||!c||!Q.owned(c.n)||mb.querySelector(".eq-sec"))return;
 const w=Q.worn(c.n),T=Q.totals(c.n);
 const sec=document.createElement("section");sec.className="cm-sec eq-sec";
 sec.innerHTML=`<h4>Équipement <small>${T.n}/6 pièces</small></h4><div class="eqk">${D.SLOTS.map(s=>w[s.id]?`<span class="eqc r${w[s.id].r}">${D.icon(s.id,w[s.id].set,30)}</span>`:`<span class="eqc emp">${D.icon(s.id,"fortress",30)}</span>`).join("")}</div><button class="cm-btn" style="width:100%" onclick="EQUI.open()">Équipement</button>`;
 const cl=mb.querySelector(".cm-close");cl?mb.insertBefore(sec,cl):mb.appendChild(sec)}
const _md=md;
md=function(){const r=_md.apply(this,arguments);try{inject()}catch(e){console.error("[équipements] menu carte",e)}return r};

/* ---------- Fiche de combat : pièces équipées ---------- */
if(typeof fiche=="function"){const _f=fiche;
 fiche=function(){const r=_f.apply(this,arguments);try{
  const u=window.FU,sc=document.querySelector("#dt .dmsc");
  if(u&&sc&&!sc.querySelector(".eqf-t")&&(u.eqL||u.side=="p")){
   const L=u.eqL||[],cnt={};L.forEach(p=>cnt[p.set]=(cnt[p.set]||0)+1);
   const pc=L.map(p=>`<div class="eqf-p">${D.icon(p.slot,p.set,34)}<div><b>${esc(nm(p))}</b> <span style="color:${D.RAR[p.r].c};font-weight:800">${D.RAR[p.r].n} +${p.lv}</span><small>${p.s.map(x=>D.statName(x[0])+" "+D.fmtV(x[0],x[1])).join(" · ")}</small></div></div>`).join("");
   const st=Object.keys(cnt).filter(id=>cnt[id]>=2).map(id=>{const s=D.SETS[id];return `<div class="eqf-p">${D.setIcon(id,30)}<div><b>${esc(s.n)} (${cnt[id]}/6)</b><small>2 pièces : ${esc(s.b2.txt)}</small>${cnt[id]>=4?`<small>4 pièces : ${esc(s.b4.txt)}</small><small>Passif : ${esc(s.ps.txt)}</small>`:""}</div></div>`}).join("");
   sc.insertAdjacentHTML("beforeend",`<div class="dmt eqf-t">Équipements <small>· ${L.length}/6</small></div>${pc||`<p class="hint">Aucun équipement.</p>`}${st}`)}
 }catch(e){console.error("[équipements] fiche",e)}return r}}

/* ---------- Boutique du donjon ---------- */
let SHOPMSG="";
function shopHTML(){
 const bx=D.boxes(),mats=D.CFG.shop,med=Q.medals(),ms=Q.mats(),msg=SHOPMSG;SHOPMSG="";
 return `<h3 class="dj-h">Équipements</h3>
 <p class="dj-sub">Chaque boîte garantit une pièce du set choisi. Rareté, stat principale et sous-stats sont aléatoires. Possédés : ${D.matIcon("shard",16)} ${nf(ms.shard)} · ${D.matIcon("core",16)} ${nf(ms.core)}</p>
 ${msg}
 ${bx.map(b=>{const s=D.SETS[b.set];return `<div class="eqshop-bx">${D.boxIcon(b.set,46)}<div><b>Boîte : ${esc(s.n)}</b>${s.lim?` <span class="djs-tag">LIMITÉ</span>`:""}<small>${esc(s.theme)} · 1 pièce garantie</small></div><button class="dj-b mini" ${med<b.price?"disabled":""} onclick="EQUI.buyBox('${b.set}')">🏅 ${b.price}</button></div>`}).join("")}
 ${mats.map(x=>`<div class="eqshop-bx">${D.matIcon(x.t,40)}<div><b>${x.t=="shard"?`${x.per} Éclats runiques`:`${x.per} Noyau de forge`}</b><small>${x.t=="shard"?"Améliorer les équipements":"Requis aux niveaux 3, 6, 9, 12 et 15"}</small></div><button class="dj-b mini" ${med<x.price?"disabled":""} onclick="EQUI.buyMat('${x.id}')">🏅 ${x.price}</button></div>`).join("")}`}
function buyBox(set){
 const r=Q.buyBox(set);
 if(!r.ok)SHOPMSG=`<div class="dj-msg">${esc(r.msg)}</div>`;
 else{const p=r.p;SHOPMSG=`<div class="eqshop-got">${pcell(p,{worn:0})}<div><b>${esc(nm(p))}</b><br><span style="color:${D.RAR[p.r].c};font-weight:800">${D.RAR[p.r].n}</span>${r.auto&&r.auto.auto?" · inventaire plein : recyclée automatiquement":""}${lines(p)}</div></div>`}
 try{sfx(r.ok?"click":"no")}catch(e){}try{rb()}catch(e){}}
function buyMat(id){const r=Q.buyMat(id);SHOPMSG=r.ok?`<div class="dj-msg">Acheté : ${r.n} ${r.t=="shard"?"Éclats runiques":"Noyau de forge"}.</div>`:`<div class="dj-msg">${esc(r.msg)}</div>`;try{sfx(r.ok?"click":"no")}catch(e){}try{rb()}catch(e){}}

/* ---------- Récompenses du donjon (lignes ajoutées au bilan d'une salle) ---------- */
function resHTML(x){
 let h="";const p=(sh,co)=>[sh?`<span class="eqres">${D.matIcon("shard",16)} ${nf(sh)}</span>`:"",co?`<span class="eqres">${D.matIcon("core",16)} ${co}</span>`:""].filter(Boolean).join(" ");
 if(x.eq&&(x.eq.sh||x.eq.co||x.eq.np))h+=`<span>⏳ équipement en attente : ${p(x.eq.sh,x.eq.co)}${x.eq.np?` <span class="eqres">+${x.eq.np} pièce</span>`:""}</span>`;
 if(x.eqb){const b=x.eqb;h+=`<span class="ok">✅ Équipement validé : ${p(b.sh,b.co)} ${b.p.map(q=>`<span class="eqres-p"><span class="eqc r${q.r}">${D.icon(q.slot,q.set,24)}</span></span>`).join("")}${b.auto?" (inventaire plein : "+b.auto+" recyclée(s))":""}</span>`}
 return h}

window.EQUI=Object.freeze({open,close,act,shopHTML,buyBox,buyMat,resHTML,render});
})();
