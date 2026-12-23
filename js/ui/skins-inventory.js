/* Inventaire → Skins : choisis une carte, puis vois TOUS ses skins (obtenus et à obtenir), équipe-les et vends les doublons.
   À charger après js/items/skins-s1.js (voir js/loader-manifest.js).
   - S.sk[id] = nombre d'exemplaires d'un skin (1 = obtenu, plus = doublons gardés).
   - Un doublon d'un skin de la bannière « Skins saison 1 » se vend contre des 💚 selon sa rareté (SKINS_S1.REFUND).
     Il reste toujours 1 exemplaire : le skin n'est jamais perdu. Les skins du shop et des succès n'ont pas de doublon.
   - Rien n'est vendu automatiquement. */
(function(){
"use strict";
if(typeof S=="undefined"||typeof SKINS=="undefined"||typeof renderTab!="function"||typeof colTabs!="function"||typeof invSub!="function")return;
const RF=()=>(window.SKINS_S1&&SKINS_S1.REFUND)||{};
const rarOf=id=>window.SKINS_S1?SKINS_S1.rar(id):null;
const cnt=id=>Math.max(0,+S.sk[id]||0);
const price=id=>RF()[rarOf(id)]||0;                  /* 0 = pas de vente possible pour ce skin */
const rc=r=>r&&R[r]?(R[r].p||R[r].c):"#c58cff";
let SKN=null,MSG="";

/* onglets : « Skins » dans les sous-parties de l'Inventaire */
const _ct=colTabs,_is=invSub;
colTabs=function(){const h=_ct.apply(this,arguments);
 return COLT=="skn"?h.replace(`class="" onclick="colT('item')"`,`class="on" onclick="colT('item')"`):h};
invSub=function(){const h=_is.apply(this,arguments);
 return h.replace(/<\/div>\s*$/,`<button class="${COLT=="skn"?"on":""}" onclick="colT('skn')">🎨 Skins</button></div>`)};

const _rt=renderTab;
renderTab=function(){
 if(TAB=="col"&&COLT=="skn"){document.getElementById("w").innerHTML=hdr()+sknHTML();return}
 return _rt.apply(this,arguments)};

/* cartes qui ont au moins un skin obtenu */
function owners(){
 const o=["Special","SEC","LR","UR","SSR","SR","R","N"];
 return POOL.filter(c=>SKINS.some(k=>k.c==c.n&&cnt(k.id)>0)).sort((a,b)=>(a.b||0)-(b.b||0)||o.indexOf(a.r)-o.indexOf(b.r)||a.n.localeCompare(b.n,"fr"))}
const dupTotal=n=>SKINS.filter(k=>k.c==n&&price(k.id)).reduce((a,k)=>a+Math.max(0,cnt(k.id)-1)*price(k.id),0);

function sknHTML(){
 let h=`<h3>Inventaire · Skins</h3>${colTabs()}${invSub()}`;
 if(SKN){
  const c=POOL.find(x=>x.n==SKN);
  if(!c){SKN=null;return sknHTML()}
  const l=SKINS.filter(k=>k.c==c.n).sort((a,b)=>(cnt(b.id)>0)-(cnt(a.id)>0)||RK.indexOf(rarOf(b.id)||"N")-RK.indexOf(rarOf(a.id)||"N")||a.name.localeCompare(b.name,"fr"));
  const eq=S.eq[c.n]||"",got=l.filter(k=>cnt(k.id)>0).length,dt=dupTotal(c.n),a=ART[c.n];
  const tile=(k)=>{const n=cnt(k.id),r=rarOf(k.id),d=Math.max(0,n-1),p=price(k.id),on=eq==k.id;
   return `<div class="sknT${n?"":" lock"}${on?" eq":""}" style="--rc:${rc(r)}"><div class="sknI ${k.n}"></div>${r?`<em>${r}</em>`:`<em class="sh">Shop</em>`}${k.a?`<u>🎞️</u>`:""}
    <b>${k.name}</b><small>${n?"×"+n+(on?" · équipé":""):"Non obtenu"}</small>
    ${n?`<div class="sknB"><button class="${on?"on":""}" ${on?"disabled":""} onclick="sknEq('${k.id}')">${on?"Équipé":"Équiper"}</button>${d>0&&p?`<button class="sell" onclick="sknSell('${k.id}',0)">Vendre 1 · +${p}💚</button>${d>1?`<button class="sell" onclick="sknSell('${k.id}',1)">Doublons ×${d} · +${d*p}💚</button>`:""}`:""}</div>`:""}</div>`};
  h+=`<div class="fl"><button onclick="sknBack()">← Choisir une autre carte</button></div>
   <h4 class="bh">${c.n} · ${got}/${l.length} skin${l.length>1?"s":""}</h4>${MSG?`<div class="sellmsg">${MSG}</div>`:""}
   <div class="sknG"><div class="sknT${eq?"":" eq"}" style="--rc:#c58cff"><div class="sknI ${a?a.n:""}"></div><em class="sh">Défaut</em><b>Illustration d’origine</b><small>${eq?"":"équipée"}</small><div class="sknB"><button class="${eq?"":"on"}" ${eq?"":"disabled"} onclick="sknEq('')">${eq?"Équiper":"Équipée"}</button></div></div>${l.map(tile).join("")}</div>
   ${dt?`<div class="fl"><button class="em-b" onclick="sknSellAll()">♻️ Vendre tous les doublons de ${c.n} · +${dt}💚</button></div>`:""}
   <p class="hint">Les doublons se gardent tant que tu ne les vends pas : il reste toujours 1 exemplaire de chaque skin.</p>`;
  return h}
 const l=owners();
 h+=l.length?`<p class="hint">Touche une carte pour voir tous ses skins.</p><div class="grid">${l.map(c=>`<div onclick="sknPick('${c.n.replace(/'/g,"\\'")}')">${kard(c,0,"")}<small class="sknCt">🎨 ${SKINS.filter(k=>k.c==c.n&&cnt(k.id)>0).length}/${SKINS.filter(k=>k.c==c.n).length}</small></div>`).join("")}</div>`
  :`<div class="shempty"><span>🎨</span>Tu n’as encore aucun skin.<br>Tente ta chance au portail « Skins S1 » du Gacha, ou achète-en dans Shop → 🎨 Skins.</div>`;
 return h}

window.sknPick=function(n){sfx("click");SKN=n;MSG="";render()};
window.sknBack=function(){sfx("click");SKN=null;MSG="";render()};
window.sknEq=function(id){if(!SKN)return;if(id&&cnt(id)<1)return;sfx("click");if(id)S.eq[SKN]=id;else delete S.eq[SKN];MSG="";save();render()};
/* vente : toujours 1 exemplaire gardé ; 💚 versés selon la rareté du skin */
function sell(id,all){const d=cnt(id)-1,p=price(id);if(d<=0||!p)return 0;const q=all?d:1;S.sk[id]=cnt(id)-q;S.em=(S.em||0)+p*q;return p*q}
/* Version test : la vente est faite et payée par le serveur (sg_sell_skin). */
const srvOn=()=>!!(window.SG_TEST&&window.SGE&&SGE.on&&SGE.sellSkin);
let BUSY=0;
async function sellSrv(ids,all){
 if(BUSY)return;BUSY=1;let g=0,q=0,err="";
 try{for(const id of ids){const d=all?cnt(id)-1:Math.min(1,cnt(id)-1),c=SKINS_S1.CARDS.find(x=>x.sk==id);
   if(d<=0||!c||!price(id))continue;
   const r=await SGE.sellSkin(c.n,d);
   if(r&&r.ok){S.sk[id]=r.qty;g+=r.gain;q+=d}else err="Vente refusée par le serveur."}}
 catch(e){console.warn("[skins] vente impossible",e);err="Serveur injoignable : réessaie dans un instant."}
 BUSY=0;
 MSG=(g?`+${g} 💚 (${q} doublon${q>1?"s":""} vendu${q>1?"s":""}) `:"")+err;
 if(g){save();try{coin()}catch(e){}}
 else if(err&&window.SKINS_S1.pull)SKINS_S1.pull();
 render()}

window.sknSell=function(id,all){if(srvOn())return sellSrv([id],all);const k=SKINS.find(x=>x.id==id),g=sell(id,all);if(!g)return;
 MSG=`+${g} 💚 (${k?k.name:"skin"})`;save();try{coin()}catch(e){}render()};
window.sknSellAll=function(){if(!SKN)return;if(srvOn())return sellSrv(SKINS.filter(k=>k.c==SKN).map(k=>k.id),1);let g=0,q=0;SKINS.filter(k=>k.c==SKN).forEach(k=>{const d=Math.max(0,cnt(k.id)-1),x=sell(k.id,1);if(x){g+=x;q+=d}});
 if(!g)return;MSG=`+${g} 💚 (${q} doublon${q>1?"s":""} vendu${q>1?"s":""})`;save();try{coin()}catch(e){}render()};

const st=document.createElement("style");st.id="skins-inv-css";
st.textContent=`
.sknG{display:grid;grid-template-columns:repeat(2,1fr);gap:10px;margin:8px 0}
.sknT{position:relative;display:flex;flex-direction:column;gap:3px;padding:0 0 8px;border-radius:14px;overflow:hidden;border:2px solid var(--rc,#c58cff);background:linear-gradient(170deg,color-mix(in srgb,var(--rc,#c58cff) 28%,#221346),#1a1038 75%);box-shadow:0 4px 12px #0005;text-align:center}
.sknT.eq{box-shadow:0 0 16px -2px var(--rc,#c58cff),0 4px 12px #0005}
.sknT.lock .sknI{filter:grayscale(1) brightness(.4)}
.sknT.lock b,.sknT.lock small{opacity:.6}
.sknI{aspect-ratio:3/4;width:100%;background-size:cover;background-position:center;background-color:#2a1b4a}
.sknT em{position:absolute;top:6px;left:6px;font-style:normal;font-size:11px;font-weight:800;padding:2px 8px;border-radius:99px;background:var(--rc,#c58cff);color:#fff;text-shadow:0 1px 2px #000c}
.sknT em.sh{background:#0009;border:1px solid #fff4}
.sknT u{position:absolute;top:6px;right:6px;text-decoration:none;font-size:12px;padding:1px 5px;border-radius:99px;background:#000a}
.sknT b{font-size:12.5px;padding:0 6px;line-height:1.2}
.sknT small{font-size:11px;opacity:.85}
.sknB{display:flex;flex-direction:column;gap:5px;padding:4px 8px 0}
.sknB button{padding:7px 6px;font-size:12px;border-radius:10px}
.sknB button.sell{background:#1faa6b;color:#fff}
.sknCt{display:block;text-align:center;font-size:11px;opacity:.85;margin-top:2px}
`;
document.head.appendChild(st);
})();
