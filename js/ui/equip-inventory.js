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
window.eqInvHTML=function(){
 const bx=boxes(),l=EQ.pieces().slice().sort((a,b)=>D.RK.indexOf(b.r)-D.RK.indexOf(a.r)||b.lv-a.lv);
 const bh=bx.map(b=>`<div class="itc N" style="cursor:pointer" onclick="eqInvOpen('${b.key}')"><i>${SGBOXICON(b.id,60)}</i><b>${NAME[b.id]}</b><span>Battle Pass</span><small>Toucher pour ouvrir</small></div>`).join("");
 const ph=l.map(p=>`<div class="itc N" style="cursor:pointer;border-color:${col(p.r)}" onclick="eqInvPiece('${p.id}')"><i>${D.icon(p.slot,p.set,52)}</i><b>${label(p)}</b><span style="color:${col(p.r)}">${D.RAR[p.r].n}</span><small>+${p.lv}${EQ.wearer(p.id)?" · "+EQ.wearer(p.id):""}</small></div>`).join("");
 return `<h3>Inventaire · Équipements (${l.length}/${EQ.CAP})</h3>${colTabs()}${invSub()}
  <h4 class="bh">Boîtes d’équipement</h4>${bx.length?`<div class="itg">${bh}</div>`:`<p class="hint">Aucune boîte à ouvrir. Les boîtes du Pass apparaissent ici après une visite du Battle Pass.</p>`}
  <h4 class="bh">Pièces</h4>${l.length?`<div class="itg">${ph}</div>`:`<p class="hint">Aucune pièce pour le moment.</p>`}`};
window.eqInvOpen=function(key){sfx("click");
 if(window.BPBOX&&BPBOX.pick(key))return;
 if(window.BP)BP.open()};   /* pass pas encore chargé : le bouton « Ouvrir mes boîtes » y est */
let CONF=null,MSG="";
window.eqInvPiece=function(id,keep){const p=EQ.pieces().find(x=>x.id==id);if(!p)return;if(!keep){sfx("click");MSG="";CONF=null}
 const line=(k,v)=>`<p class="hint">${D.statName(k)} : ${D.fmtV(k,v)}</p>`,w=EQ.wearer(p.id),M=EQ.mats();
 const max=p.lv>=D.CFG.maxLv,cost=EQ.costOf(p),core=EQ.coreOf(p),can=!max&&M.shard>=cost&&M.core>=core,rv=EQ.recVal(p);
 const cards=[...new Set(POOL.filter(c=>EQ.owned(c.n)).map(c=>c.n))].sort((a,b)=>a.localeCompare(b,"fr"));
 const opts=cards.map((n,i)=>`<option value="${i}"${n==w?" selected":""}>${n}</option>`).join("");
 box().innerHTML=`<div class="mb pm"><div class="itbig">${D.icon(p.slot,p.set,80)}</div><h2>${label(p)}</h2><p style="color:${col(p.r)}">${D.RAR[p.r].n} · niveau ${p.lv}/${D.CFG.maxLv}</p>${line(p.m,EQ.mainVal(p))}${p.s.map(x=>line(x[0],EQ.subVal(x[1]))).join("")}<p class="hint">${w?"Portée par "+w:"Non équipée"}</p>
 <p class="hint">${D.matIcon("shard",16)} ${M.shard} · ${D.matIcon("core",16)} ${M.core}</p>${MSG?`<p><b>${MSG}</b></p>`:""}
 <div class="fl"><button ${can?"":"disabled"} onclick="eqInvDo('up','${p.id}')">${max?"Niveau max":`Améliorer · ${cost} ${D.matIcon("shard",14)}${core?` + ${core} ${D.matIcon("core",14)}`:""}`}</button></div>
 ${cards.length?`<div class="fl"><select id="eqsel" style="max-width:60%;padding:8px;border-radius:9px">${opts}</select><button onclick="eqInvDo('equip','${p.id}')">Équiper</button></div>`:""}
 <div class="fl">${w?`<button onclick="eqInvDo('off','${p.id}')">Retirer</button>`:`<button onclick="eqInvDo('rec','${p.id}')">${CONF==p.id?"Confirmer le recyclage":`Recycler · +${rv.sh} Éclats`}</button>`}<button onclick="cm2();render()">Fermer</button></div></div>`};
window.eqInvDo=function(op,id){const p=EQ.pieces().find(x=>x.id==id);if(!p)return;sfx("click");MSG="";
 if(op!="rec")CONF=null;
 if(op=="up"){const r=EQ.upgrade(id);MSG=r.ok?"Niveau "+EQ.G().inv[id].lv+" atteint."+(r.sub?" "+D.statName(r.sub[0])+" "+D.fmtV(r.sub[0],EQ.subVal(r.sub[1])):""):r.msg}
 else if(op=="equip"){const el=document.getElementById("eqsel"),n=el.options[el.selectedIndex].text,r=EQ.equip(n,id);MSG=r.ok?"Équipée sur "+n+".":r.msg}
 else if(op=="off"){const w=EQ.wearer(id);if(w)EQ.unequip(w,p.slot);MSG="Pièce retirée."}
 else if(op=="rec"){if(CONF!=id){CONF=id;MSG="Appuie à nouveau : la pièce sera détruite."}else{const r=EQ.recycle(id);if(r.ok){cm2();render();return}MSG=r.msg}}
 render();eqInvPiece(id,1)};

/* Ressources (monnaies, nourriture, tickets) : toucher une case ouvre son détail et son utilisation */
const css=document.createElement("style");css.textContent=".itg .itc{cursor:pointer}";document.head.appendChild(css);
document.addEventListener("click",e=>{
 if(typeof TAB=="undefined"||TAB!="col"||COLT!="res")return;
 const c=e.target.closest&&e.target.closest("#w .itc");if(!c||e.target.closest("button"))return;
 const q=s=>{const x=c.querySelector(s);return x?x.innerHTML:""},use=c.querySelector("button.shb");
 const name=q("b"),n=q("small"),money=name=="Diamants"||name=="Émeraudes",ticket=q("span")&&!q("span").includes("EXP chacun");
 const desc=name=="Diamants"?"Servent à invoquer des cartes dans l’onglet Gacha.":name=="Émeraudes"?"Monnaie du Shop, gagnée notamment en vendant des doublons.":q("span");
 const btn=use?`<button onclick="${use.getAttribute("onclick")}">Utiliser</button>`:money?`<button onclick="cm2();tab('${name=="Diamants"?"gacha":"shop"}')">${name=="Diamants"?"Aller au Gacha":"Aller au Shop"}</button>`:ticket?"":`<button onclick="cm2();COLT='card';tab('col')">Nourrir une carte</button>`;
 sfx("click");
 box().innerHTML=`<div class="mb pm"><div class="itbig">${q("i")}</div><h2>${name}</h2><p>${desc}</p><p class="hint">Possédé : ${n.replace("×","")}</p><div class="fl">${btn}<button onclick="cm2()">Fermer</button></div></div>`});
})();
