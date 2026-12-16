/* =====================================================================
   TOUR DU DÉFI — interface de sélection des tours et des étages.
   Chargée immédiatement après tower100.js.
   ===================================================================== */
(function(){
"use strict";
const C=window.TOWER100_CORE;
if(!C){console.error("[tour 100 UI] moteur introuvable : interface désactivée");return}
const {RW,RWB,REPLAY}=C;

/* ---------- Affichage : volets « Tour » et « Étages » (pensés pour le mobile, valables pour toutes les tours) ---------- */
let TWPG=0,TWOP="";   /* TWPG : palier affiché (0 = celui de ton étage en cours) · TWOP : volet ouvert ("t" = tours, "p" = étages) */
const twCur=(tw,dn)=>{const pages=Math.ceil(tw.floors/10);return TWPG>0?Math.min(TWPG,pages):Math.min(pages,Math.ceil(Math.max(1,Math.min(tw.floors,dn+1))/10))};
window.twMenu=function(k){sfx("click");TWOP=TWOP==k?"":k;rb()};
window.twPg=function(p){sfx("click");TWPG=p;TWOP="";rb()};
window.twAuto=function(){sfx("click");TWPG=0;TWOP="";rb()};
window.twStep=function(d){const tw=TOWERS[TWI]||TOWERS[0],pages=Math.ceil(tw.floors/10);sfx("click");TWPG=Math.max(1,Math.min(pages,twCur(tw,twDone(tw))+d));TWOP="";rb()};
twSel=function(i){sfx("click");TWI=i;TWPG=0;TWOP="";rb()};

const css=document.createElement("style");
css.textContent=`.twn{display:flex;gap:8px;margin:8px 0;align-items:stretch}
.twn button{min-height:50px;border-radius:14px;font-size:15px}
.twn .twa{flex:none;width:54px;font-size:18px}
.twn .twm{flex:1;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 14px;text-align:left}
.twm span{display:flex;flex-direction:column;gap:2px;min-width:0}
.twm b{font-size:15px}.twm small{font-size:11.5px;opacity:.8}
.twm>i{font-style:normal;font-size:18px;transition:transform .2s}
.twm.open>i{transform:rotate(180deg)}.twm.open{outline:2px solid var(--ac)}
.twpn{margin:0 0 12px;padding:10px;border-radius:14px;background:var(--pn);border:1px solid rgba(128,128,160,.35)}
.twg{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}
.twg.one{grid-template-columns:1fr}
.twg button{display:flex;flex-direction:column;align-items:center;gap:3px;min-height:52px;padding:8px 6px;border-radius:12px;font-size:14px}
.twg button small{font-size:11.5px;opacity:.85}
.twg button.on{outline:2px solid var(--ac)}.twg button.nx{box-shadow:0 0 10px -1px #ffcf4a}
.twauto{width:100%;min-height:46px;margin-bottom:8px;border-radius:12px;font-weight:700}
.twbar{width:100%;height:6px;border-radius:4px;background:rgba(128,128,160,.3);overflow:hidden}
.twbar i{display:block;height:100%;background:linear-gradient(90deg,var(--ac2),var(--ac))}`;
document.head.appendChild(css);

towerHTML=function(){
 const tw=TOWERS[TWI]||TOWERS[0],dn=twDone(tw),pages=Math.ceil(tw.floors/10),cur=twCur(tw,dn),
  nxF=Math.min(tw.floors,dn+1),nxP=Math.ceil(nxF/10),lo=(cur-1)*10+1,hi=Math.min(tw.floors,cur*10),
  bar=(d,n)=>`<div class="twbar"><i style="width:${Math.min(100,n?d/n*100:0)}%"></i></div>`;
 /* volet « Tour » */
 let h=`<div class="twn"><button class="twm${TWOP=="t"?" open":""}" onclick="twMenu('t')"><span><b>${tw.e} ${tw.name}</b><small>${dn}/${tw.floors} étages · toucher pour changer de tour</small></span><i>▾</i></button></div>`;
 if(TWOP=="t")h+=`<div class="twpn"><div class="twg one">${TOWERS.map((t,i)=>{const d=twDone(t);return `<button class="${t==tw?"on":""}" onclick="twSel(${i})"><b>${t.e} ${t.name}</b><small>${d}/${t.floors} étages</small>${bar(d,t.floors)}</button>`}).join("")}</div><p class="hint" style="margin:8px 0 0;text-align:center">Les nouvelles tours apparaîtront ici.</p></div>`;
 /* volet « Étages » : flèches + liste des paliers de 10 étages */
 if(pages>1){
  h+=`<div class="twn"><button class="twa" ${cur<=1?"disabled":""} onclick="twStep(-1)">◀</button><button class="twm${TWOP=="p"?" open":""}" onclick="twMenu('p')"><span><b>Étages ${lo} – ${hi}</b><small>${cur==nxP?"🎯 ton étage en cours est ici":"toucher pour changer de palier"}</small></span><i>▾</i></button><button class="twa" ${cur>=pages?"disabled":""} onclick="twStep(1)">▶</button></div>`;
  if(TWOP=="p")h+=`<div class="twpn"><button class="twauto" onclick="twAuto()">🎯 Aller à mon étage en cours (${nxF})</button><div class="twg">${Array.from({length:pages},(_,i)=>{const p=i+1,a=(p-1)*10+1,b=Math.min(tw.floors,p*10),n=Math.max(0,Math.min(b-a+1,dn-a+1));
   return `<button class="${p==cur?"on":""}${p==nxP?" nx":""}" onclick="twPg(${p})"><b>${a}–${b}</b><small>${n==b-a+1?"✅ ":""}${n}/${b-a+1}${p==nxP?" 🎯":""}</small></button>`}).join("")}</div></div>`}
 /* étages du palier affiché */
 const hint=tw.id=="defi"?`Première victoire : 💎 ${RW} par étage, 💎 ${RWB} par boss (tous les 10 étages) · rejouer un étage : 💎 ${REPLAY}. Adversaires aléatoires de plus en plus forts, boss à équipe fixe.`:"Récompense à la première victoire de chaque étage.";
 let rows="";
 for(let f=hi;f>=lo;f--){
  const c=twFloor(tw,f),st=f<=dn?"done":f==dn+1?"next":"lock",rar=c.lo?(c.lo==c.hi?c.lo:c.lo+"–"+c.hi):c.rar,
   info=c.team?`${c.team.map(e=>e.c).join(", ")} · puissance ×${c.m.toFixed(2)} (chef ×${(c.m*c.team[0].k).toFixed(2)})`
    :`${c.n} adversaire${c.n>1?"s":""}${tw.id=="defi"?" aléatoire"+(c.n>1?"s":""):""} · ${rar} · puissance ×${c.m.toFixed(2)}`;
  rows+=`<div class="tf ${st}${c.boss?" bs":""}"><span class="tn">${c.boss?"👑":f}</span><div class="ti"><b>${c.boss?"Boss · ":""}Étage ${f}${c.name?" — "+c.name:""}</b><small>${info}</small></div><span class="tr">${st=="done"?"✅":"💎 "+c.rw}</span>${st=="lock"?`<button disabled>🔒</button>`:`<button onclick="btStartTw('${tw.id}',${f})">${st=="done"?"Rejouer":"Combattre"}</button>`}</div>`}
 return h+`<p class="hint">${hint}</p>${rows}`};

})();
