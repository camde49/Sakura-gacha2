/* =====================================================================
   PORTAILS D'INVOCATION — 3 portails à la place du sélecteur de boosters ◀ ▶
   À charger dans postLogin, tout à la fin (après black-market.js) : ce module remplace bnr() et enveloppe
   render(), summon(), bc() et pityHTML() de gacha-ui.js / gacha-engine.js (voir js/loader-manifest.js).

   LES 3 PORTAILS
   1. Saison 1        : une seule bannière active à la fois, tirée au hasard toutes les 2 h parmi
                        Konosuba · Frieren · Solo Leveling (les mêmes pour tous les joueurs, calculé d'après l'horloge).
                        Chaque tranche de 3 × 2 h = 6 h contient chacune des 3 bannières une fois, dans un ordre aléatoire,
                        et la même bannière ne revient jamais deux fois de suite.
   2. Skins saison 1  : ne change jamais. Booster « Skins saison 1 » (js/items/skins-s1.js) : 20 skins à débloquer.
   3. Permanent       : le booster permanent existant (booster-permanent.js).

   Les cartes, les garanties (S.pity / S.ur) et les tickets de pity (S.tp, black-market.js) restent rangés PAR BANNIÈRE
   (indice BST dans BN) : changer de portail ne mélange donc aucun compteur. Les portails ne font que choisir quel BST est actif.
   Les compteurs de pity sont affichés sur chaque portail, et le détail des pity de tickets sous la bannière.

   POUR RÉGLER :  SLOT (durée d'une rotation) · SEASON (bannières de la saison) · image du portail skins : assets/images/bimg-skin1.webp
   PORTAIL SKINS : SKIN_POOL est trouvé automatiquement (booster dont le nom commence par « Skins saison 1 », voir skins-s1.js).
   S'il n'existe pas, le portail reste « Bientôt disponible ».
   ===================================================================== */
(function(){
"use strict";
if(typeof BN=="undefined"||typeof render!="function"||typeof bnr!="function"||typeof summon!="function")return;

const SLOT=2*3600*1000;                                        /* durée d'une rotation de la bannière Saison 1 */
const idx=(rx,fb)=>{const i=BN.findIndex(b=>rx.test(b.n||""));return i>=0?i:fb};
const SEASON=[idx(/^Konosuba/i,0),idx(/^Frieren/i,1),idx(/^Solo/i,2)];   /* indices de BN : Konosuba · Frieren · Solo Leveling */
const PERM=idx(/^Permanent/i,BN.findIndex(b=>b.i=="bimg3"));
const SKIN_POOL=idx(/^Skins saison 1/i,null);                  /* indice de BN du booster « Skins saison 1 » (null = absent → portail vide) */

const PT=[
 {id:"s1", t:"Saison 1",  e:"🌸"},
 {id:"sk1",t:"Skins S1",  e:"🎨",img:"bimgSk1"},
 {id:"perm",t:"Permanent",e:"♾️"}];

/* ---------- Rotation aléatoire (déterministe : même résultat pour tous) ---------- */
function h32(x){x=Math.imul(x^(x>>>16),0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return(x^(x>>>16))>>>0}
function perm(block){const a=[0,1,2];for(let i=2;i>0;i--){const j=h32(block*7919+i*104729+12345)%(i+1);const t=a[i];a[i]=a[j];a[j]=t}return a}
function order(block){const a=perm(block);if(block>0){const p=perm(block-1);if(a[0]==p[2]){const t=a[0];a[0]=a[1];a[1]=t}}return a}
const slotOf=(now)=>Math.floor((now||Date.now())/SLOT);
function seasonPool(now){const s=slotOf(now);return SEASON[order(Math.floor(s/3))[s%3]]}
const seasonEnd=now=>(slotOf(now)+1)*SLOT;
const fmt=ms=>{const t=Math.max(0,Math.ceil(ms/1000)),h=t/3600|0,m=Math.ceil(t%3600/60);return h?`${h} h ${String(m%60).padStart(2,"0")} min`:`${Math.max(1,m)} min`};

/* ---------- Portail courant ---------- */
const cur=()=>{const v=S&&S.ptl;return PT.some(p=>p.id==v)?v:"s1"};
function poolOf(id){return id=="s1"?seasonPool():id=="perm"?PERM:SKIN_POOL}
function syncBST(){const p=poolOf(cur());if(p!=null&&p>=0&&p<BN.length)BST=p}
const short=b=>String(b.n||"").split(" :")[0];

/* ---------- Pity affichée sur les portails ---------- */
const TKR=[["lr","LR","pityLR","#19d3c5"],["sec","SEC","pitySec","#ff3df2"],["sh","SHINY","pitySh","#ffd54a"]];
const tki=k=>{try{return window.tkIco?tkIco(k):"🎫"}catch(e){return"🎫"}};
function pityRows(pool){
 if(pool==null)return[];
 const rows=[["🌟 SSR+",S.pity&&S.pity[pool]||0,50,"#ffcf4a"],["💎 UR",S.ur&&S.ur[pool]||0,200,"#ff5ad1"]],a=S.tp&&S.tp[pool]||{};
 TKR.forEach(([k,l,t,c])=>{if(a[k])rows.push([tki(t)+" "+l,a[k].n||0,a[k].max||1,c])});
 return rows}
const miniBars=pool=>{const r=pityRows(pool);
 return r.length?`<span class="ptp">${r.map(x=>`<span class="ptr2" style="--c:${x[3]}"><span class="ptl2">${x[0]}<b>${x[1]}/${x[2]}</b></span><u><i style="width:${Math.min(100,x[1]/x[2]*100)}%"></i></u></span>`).join("")}</span>`:""};

function portalCard(p,c){
 const pool=poolOf(p.id),b=pool!=null?BN[pool]:null,img=p.img||(b&&b.i)||"";
 const sub=p.id=="s1"?`<small class="ptcd" data-ptend="${seasonEnd()}">⏱ ${fmt(seasonEnd()-Date.now())}</small>`:p.id=="sk1"?`<small>${SKIN_POOL==null?"Bientôt":"Toujours là"}</small>`:`<small>Toujours là</small>`;
 return `<button class="ptl${c==p.id?" on":""}" onclick="ptSel('${p.id}')" aria-label="${p.t}">
  <span class="ptth ${img}">${img?"":p.e}</span><b>${p.t}</b>${p.id=="s1"&&b?`<small class="ptnm">${short(b)}</small>`:""}${sub}${miniBars(pool)}</button>`}

/* ---------- Grande bannière du portail choisi (remplace bnr : plus de flèches ◀ ▶) ---------- */
function bnr_(){
 const c=cur(),row=`<div class="ptl-row">${PT.map(p=>portalCard(p,c)).join("")}</div>`;
 let big;
 if(c=="s1"){const b=BN[seasonPool()];
  big=`<div class="ban cov ptb ${b.i||""}"><div><span class="bnm${String(b.n).length>20?" lg":""}">Booster ${b.n}</span><small>Bannière Saison 1 · change dans <b class="ptcd" data-ptend="${seasonEnd()}">${fmt(seasonEnd()-Date.now())}</b></small></div></div>`}
 else if(c=="sk1")big=`<div class="ban cov ptb bimgSk1"><div><span class="bnm">Bannière skins · Saison 1</span><small>${SKIN_POOL==null?"🔒 Bientôt disponible":(window.SKINS_S1?SKINS_S1.CARDS.length:"")+" skins exclusifs · ne change jamais"}</small></div></div>`;
 else{const b=BN[PERM];big=`<div class="ban cov ptb ${b.i||""}"><div><span class="bnm">Booster Permanent</span><small>Toujours disponible</small></div></div>`}
 return row+big}
bnr=bnr_;

/* ---------- Détail des garanties : pity normale (original) + pity des tickets ---------- */
const _pity=pityHTML;
pityHTML=function(){
 const c=cur();
 if(c=="sk1"&&SKIN_POOL==null)return `<div class="pty"><div class="pth">🎯 Garanties · Skins saison 1</div><p class="hint" style="margin:6px 0">Les garanties seront disponibles avec les skins.</p></div>`;
 return _pity.apply(this,arguments)+ticketPity(c)};
function ticketPity(c){
 const pools=c=="s1"?SEASON:c=="sk1"?[SKIN_POOL]:[PERM];let rows="",any=false;
 pools.forEach(pool=>{const a=S.tp&&S.tp[pool]||{};
  TKR.forEach(([k,l,t,col])=>{const x=a[k];if(!x)return;any=true;const n=x.n||0,m=x.max||1,left=Math.max(0,m-n);
   rows+=`<div class="ptr${left<=Math.ceil(m*.05)?" hot":""}" style="--c:${col}"><span class="pi">${tki(t)}</span><div class="pm"><div class="pl"><span>Pity ${l}${pools.length>1?" · "+short(BN[pool]):""}</span><span>dans <b>${left}</b></span></div><div class="pbar"><i style="width:${Math.min(100,n/m*100)}%"></i></div></div></div>`})});
 return `<div class="pty ptk"><div class="pth">🎫 Pity des tickets${c=="s1"?" · Saison 1":c=="sk1"?" · Skins S1":" · Permanent"}</div>${any?rows:`<p class="hint" style="margin:6px 0">Aucun ticket de pity actif ici. Active-en un depuis Inventaire → Ressources (achat au Black market).</p>`}</div>`}

/* ---------- Invocation : bloquée tant que le portail skins est vide ---------- */
const _sm=summon;
summon=function(){
 if((cur()=="sk1"&&SKIN_POOL==null)||(cur()=="s1"&&poolOf("s1")==null)){try{sfx("no")}catch(e){}msg="🔒 Cette bannière sera bientôt disponible";return render()}
 syncBST();return _sm.apply(this,arguments)};
const _bc=bc;
bc=function(){
 if(cur()=="sk1"&&SKIN_POOL==null){try{sfx("click")}catch(e){}
  box().innerHTML=`<div class="mb pm"><h2>🎨 Bannière skins · Saison 1</h2><p class="hint">Cette bannière est vide pour l’instant : les skins arriveront bientôt.</p><div class="fl"><button onclick="cm2()">Fermer</button></div></div>`;return}
 syncBST();return _bc.apply(this,arguments)};

/* render : active la bonne bannière avant chaque affichage ; portail skins vide → boutons d'invocation grisés */
const _rd=render;
render=function(){
 syncBST();
 const r=_rd.apply(this,arguments);
 try{if(TAB=="gacha"&&cur()=="sk1"&&SKIN_POOL==null)document.querySelectorAll("#w .row button").forEach(b=>{b.disabled=true})}catch(e){}
 return r};

window.ptSel=function(id){
 if(!PT.some(p=>p.id==id))return;try{sfx("click")}catch(e){}
 S.ptl=id;try{save()}catch(e){}syncBST();render()};

/* ---------- Compte à rebours + changement de bannière à l'heure pile ---------- */
setInterval(()=>{
 try{
  const els=document.querySelectorAll("[data-ptend]");
  let over=false;
  els.forEach(e=>{const end=+e.getAttribute("data-ptend"),left=end-Date.now();if(left<=0){over=true;return}e.textContent=(e.tagName=="B"?"":"⏱ ")+fmt(left)});
  if((over||(cur()=="s1"&&TAB=="gacha"&&BST!==seasonPool()))&&TAB=="gacha"&&!document.getElementById("ov")&&!lk())render()}
 catch(e){}},15000);

/* ---------- Styles ---------- */
const st=document.createElement("style");
st.id="portals-css";
st.textContent=`
.bimgSk1{background-image:url(assets/images/bimg-skin1.webp)}
.ban.cov.bimgSk1{background-position:center}
.ban.ptb{justify-content:center;text-align:center}
.ptl-row{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:6px 0 8px}
.ptl{display:flex;flex-direction:column;align-items:stretch;gap:3px;padding:6px 6px 8px;min-width:0;border-radius:14px;border:2px solid rgba(255,255,255,.16);background:var(--pn,rgba(255,255,255,.08));color:var(--tx,#fff);font:inherit;cursor:pointer;text-align:center}
.ptl.on{border-color:var(--ac,#ff6fa8);box-shadow:0 0 14px -2px var(--ac,#ff6fa8)}
.ptl .ptth{display:flex;align-items:center;justify-content:center;height:52px;border-radius:9px;background-color:#2a1b4a;background-size:cover;background-position:center;font-size:24px}
.ptl b{font-size:12px;line-height:1.15}
.ptl small{font-size:10px;opacity:.85;line-height:1.2}
.ptl .ptnm{font-weight:700;opacity:1;color:#ffd866}
.ptp{display:flex;flex-direction:column;gap:3px;margin-top:3px}
.ptr2{display:block;text-align:left}
.ptr2 .ptl2{display:flex;justify-content:space-between;align-items:center;gap:2px;font-size:9px;white-space:nowrap}
.ptr2 .ptl2 b{font-weight:800}
.ptr2 u{display:block;height:4px;margin-top:1px;border-radius:3px;background:rgba(128,128,160,.35);overflow:hidden;text-decoration:none}
.ptr2 u i{display:block;height:100%;border-radius:3px;background:var(--c,#fff)}
.ptr2 svg{width:10px;height:10px}
.pty.ptk{margin-top:8px}
`;
document.head.appendChild(st);

window.PORTALS={PT,SEASON,PERM,SKIN_POOL,seasonPool,seasonEnd,slotOf,order};
})();
