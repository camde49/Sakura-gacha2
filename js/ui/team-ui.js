/* =====================================================================
   MENU ÉQUIPE — nouvelle présentation (remplace teamHTML).
   4 emplacements en grand (carte, objets 🎒, équipements, changer / retirer) puis les presets.
   La logique reste celle de collection-ui.js (pk2) et presets.js (tpLd, tpNew, tpRn, tpOv, tpDl).
   À charger après js/ui/presets.js.
   ===================================================================== */
(function(){
"use strict";
if(typeof teamHTML!="function"||typeof tpL!="function")return;

const artOf=(c,sh)=>{const a=acl(c.n,sh);return a?`<i class="ca ${a}"></i>`:`<i class="tu-em">${sh?(ALT[c.n]||c.s):c.e}</i>`};
const nbEq=n=>{try{return window.EQ?EQ.totals(n).n||0:0}catch(e){return 0}};

window.tuRemove=function(i){sfx("click");S.team[i]=null;save();render()};

function slot(t,i){
 const c=t&&POOL.find(x=>x.n==t.n);
 if(!c)return `<button class="tu-slot tu-empty" onclick="pk2(${i})" aria-label="Choisir la carte ${i+1}"><span class="tu-num">${i+1}</span><span class="tu-plus">＋</span><b>Choisir une carte</b></button>`;
 const col=R[c.r].p||R[c.r].c,its=ciOf(t.n).map(id=>{const it=id&&itOf(id);return `<span class="tu-it${it?" on":""}" title="${it?it.name:"Emplacement libre"}">${it?it.e:"＋"}</span>`}).join("");
 return `<div class="tu-slot" style="--rc:${col}">
  <span class="tu-num">${i+1}</span>
  <button class="tu-card" onclick="pk2(${i})" aria-label="Changer ${c.n}">${kard({...c,sh:t.sh},0,"")}</button>
  <div class="tu-gear"><div class="tu-its">${its}</div><span class="tu-eq">🛡️ ${nbEq(t.n)}/6</span></div>
  <div class="tu-act"><button onclick="pk2(${i})">Changer</button><button class="tu-rm" onclick="tuRemove(${i})" aria-label="Retirer ${c.n}">✕</button></div></div>`}

function preset(p){
 const on=tpSame(p.t,S.team),av=p.t.filter(Boolean),ko=av.length-av.filter(tpOk).length;
 const faces=p.t.map(t=>{const c=t&&POOL.find(x=>x.n==t.n);
  return c?`<span class="tu-face${tpOk(t)?"":" off"}" style="--rc:${R[c.r].p||R[c.r].c}" title="${c.n}">${artOf(c,t.sh)}</span>`:`<span class="tu-face none"></span>`}).join("");
 return `<div class="tu-pre${on?" on":""}"><div class="tu-ph"><b>${tpE(p.n)}</b>${on?"<em>Équipe active</em>":""}</div>
  <div class="tu-faces">${faces}</div>${ko?`<small class="tu-warn">⚠️ ${ko} carte${ko>1?"s":""} indisponible${ko>1?"s":""}</small>`:""}
  <div class="tu-pb"><button class="tu-load" onclick="tpLd('${p.id}')"${on?" disabled":""}>${on?"✓ Équipée":"Charger"}</button><button onclick="tpRn('${p.id}')" aria-label="Renommer">✏️</button><button onclick="tpOv('${p.id}')" aria-label="Remplacer par l’équipe actuelle">💾</button><button onclick="tpDl('${p.id}')" aria-label="Supprimer">🗑️</button></div></div>`}

teamHTML=function(){
 const T=[0,1,2,3].map(i=>S.team[i]||null),n=T.filter(Boolean).length,L=tpL();
 return `<div class="tu">
  <div class="tu-head"><div><h3>Ton équipe</h3><small>${n==4?"Prête au combat":"Complète tes emplacements"}</small></div><div class="tu-count"><b>${n}</b>/4<span>${[0,1,2,3].map(i=>`<i class="${i<n?"on":""}"></i>`).join("")}</span></div></div>
  <div class="tu-grid">${T.map(slot).join("")}</div>
  <p class="hint">Les objets 🎒 et les équipements 🛡️ se gèrent depuis la fiche de la carte, dans la Collection.</p>
  <div class="tu-bar"><h3>Presets <small>${L.length}/${TP_MAX}</small></h3><button onclick="tpNew()">＋ Sauvegarder l’équipe</button></div>
  ${tpM?`<p class="sellmsg">${tpM}</p>`:""}
  <div class="tu-pres">${L.map(preset).join("")||`<p class="hint">Aucun preset. Compose une équipe puis sauvegarde-la pour la retrouver en un geste.</p>`}</div></div>`};

const css=document.createElement("style");css.id="team-ui-css";css.textContent=`
.tu{display:flex;flex-direction:column;gap:12px}
.tu h3{margin:0;font-size:19px}.tu button{font:inherit}
.tu-head,.tu-bar{display:flex;justify-content:space-between;align-items:center;gap:10px}
.tu-head{padding:12px 16px;border-radius:18px;background:linear-gradient(120deg,#ff6fa8,#7b5cff 70%,#3a2a7a);color:#fff;box-shadow:0 8px 20px #0004}
.tu-head small{font-size:12px;opacity:.9}
.tu-count{text-align:right;font-size:15px;font-weight:800}.tu-count b{font-size:28px}
.tu-count span{display:flex;gap:3px}.tu-count i{width:14px;height:5px;border-radius:3px;background:#ffffff45}.tu-count i.on{background:#ffd54a;box-shadow:0 0 8px #ffd54a}
.tu-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.tu-slot{position:relative;display:flex;flex-direction:column;gap:7px;padding:8px;border-radius:18px;color:#fff;border:1.5px solid color-mix(in srgb,var(--rc,#8a7bd0) 75%,transparent);background:radial-gradient(120% 55% at 50% 0,color-mix(in srgb,var(--rc,#8a7bd0) 45%,transparent),transparent),linear-gradient(170deg,#2e1b58,#150f31);box-shadow:0 8px 18px #0005,0 0 18px -8px var(--rc,#8a7bd0)}
.tu-num{position:absolute;top:-5px;left:-3px;z-index:4;width:24px;height:24px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;background:#150f31;border:2px solid var(--rc,#8a7bd0)}
.tu .tu-card{display:block;width:100%;padding:0;background:none;border:0;box-shadow:none}
.tu .tu-card .k{width:100%;aspect-ratio:3/4;box-sizing:border-box;animation:none}
.tu .tu-card .k>small{padding-left:18px}
.tu-gear{display:flex;align-items:center;justify-content:space-between;gap:5px}
.tu-its{display:flex;gap:4px}.tu-it{width:34px;height:34px;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:18px;background:#0006;border:1px dashed #ffffff45;color:#ffffff60}
.tu-it.on{border:1px solid var(--rc);background:#ffffff1a;color:#fff}
.tu-eq{font-size:12px;font-weight:800;padding:6px 8px;border-radius:10px;background:#0006;white-space:nowrap}
.tu-act{display:flex;gap:5px}.tu-act button{flex:1;padding:8px 4px;font-size:12.5px;border-radius:11px;background:#ffffff20}.tu-act .tu-rm{flex:0 0 38px;background:#a8304a}
.tu .tu-empty{align-items:center;justify-content:center;min-height:230px;cursor:pointer;border:2px dashed #b9a6ff88;background:linear-gradient(170deg,#2e1b58aa,#150f31cc)}
.tu-plus{width:58px;height:58px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:30px;background:linear-gradient(135deg,#ff6fa8,#7b5cff)}
.tu-empty b{font-size:13px}
.tu-bar{margin-top:6px}.tu-bar small{font-size:13px;opacity:.7}.tu-bar button{padding:9px 13px;font-size:12.5px;border-radius:12px}
.tu-pres{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px}
.tu-pre{display:flex;flex-direction:column;gap:8px;padding:11px;border-radius:16px;color:#fff;background:linear-gradient(160deg,#2a1b4f,#171033);border:1.5px solid #ffffff1c}
.tu-pre.on{border-color:#ffd54a;box-shadow:0 0 16px -6px #ffd54a}
.tu-ph{display:flex;justify-content:space-between;align-items:center;gap:6px}.tu-ph em{font-style:normal;font-size:11px;font-weight:800;color:#ffd54a}
.tu-faces{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.tu-face{position:relative;aspect-ratio:1;border-radius:12px;overflow:hidden;border:2px solid var(--rc,#ffffff25);background:#0006}
.tu-face i{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:24px}
.tu-face.off{filter:grayscale(1);opacity:.45}.tu-face.none{border-style:dashed}
.tu-warn{font-size:11px;color:#ffc36b}
.tu-pb{display:flex;gap:5px}.tu-pb button{padding:8px 11px;border-radius:11px;font-size:13px;background:#ffffff1c}.tu-pb .tu-load{flex:1;background:linear-gradient(135deg,#ffbd45,#ff7a2f)}
.tu .hint{margin:0}
@media (min-width:700px){.tu-grid{grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}}`;
document.head.appendChild(css);
})();
