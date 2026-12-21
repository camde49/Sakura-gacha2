/* =====================================================================
   NIVEAUX DES CARTES — chargé après items2.js, avant leiheng.js (voir FILES dans accounts.js)
   1. Chaque carte a un niveau (1 à 100), commun à sa version normale et shiny : S.lv = {nom:{l:niveau, x:EXP dans le niveau}}.
      Les stats « de base » du jeu sont celles du NIVEAU 100. Au niveau 1, une carte a MIN % de ses stats (PV, attaques,
      défenses ; la vitesse n'est réduite que d'un tiers de cet écart pour ne pas bouleverser l'ordre des tours).
   2. Nourriture : S.fd = {id:quantité}. S'achète au Shop (onglet 🧰 Objets, en bas) avec des 💚 ou des 💎 et se donne depuis la
      Collection (touche une carte → 🍙 Nourrir).
   3. Chaque ennemi tué donne de l'EXP à tous tes alliés encore debout (tous les modes). Le niveau gagné en plein combat
      s'applique au combat suivant.
   Les adversaires ne sont PAS ajustés au niveau : ils gardent leur puissance actuelle.
   Pour équilibrer : change CFG, FOODS (EXP et prix) et lvNeed() ci-dessous.
   ===================================================================== */
(function(){
"use strict";
const CFG={
 max:100,
 min:.5,        /* un niveau 1 a 50 % des stats du niveau 100 (monte jusqu'à 100 % au niveau 100, progression linéaire) */
 kill:120,      /* EXP de base par ennemi tué (× rareté de l'ennemi ; boss ×4 ; Lei Heng : 50000) — ×3 par rapport à l'ancienne valeur (40 / 1500) */
 boss:4,
 lei:50000,
 gift:{onigiri:10,dango:10,bento:8,festin:32},   /* cadeau unique de départ : ≈ 342 000 EXP = 2 cartes de 1 à 100 (il en faut 157 485 par carte) */
 giftOld:{onigiri:20,dango:10,bento:5,festin:1}    /* ancien cadeau (v1) : on ne donne que la différence aux joueurs qui l'ont déjà reçu */
};
const RAR={N:.6,R:.8,SR:1,SSR:1.3,UR:1.7,LR:2.2,SEC:2.5,Special:2.5};
const FOODS=[
 {id:"onigiri",name:"Onigiri",e:"🍙",xp:150,p:8,d:10},        /* p = prix en 💚 · d = prix en 💎 */
 {id:"dango",name:"Dango sakura",e:"🍡",xp:500,p:25,d:30},
 {id:"bento",name:"Bento",e:"🍱",xp:2000,p:90,d:100},
 {id:"festin",name:"Festin impérial",e:"🎏",xp:10000,p:400,d:450}];
const fOf=id=>FOODS.find(f=>f.id==id);
window.FOODS=FOODS;window.fOf=fOf;   /* utilisés par l'Inventaire et le Black market */
/* EXP nécessaire pour passer du niveau L au niveau L+1 (≈ 157 000 EXP en tout pour 1 → 100) */
const lvNeed=L=>Math.round(30+8*L+.35*L*L);

/* ---------- Données ---------- */
if(!S.lv||typeof S.lv!="object"||Array.isArray(S.lv))S.lv={};
if(!S.fd||typeof S.fd!="object"||Array.isArray(S.fd))S.fd={};
if(S.fdG!==2){const old=S.fdG==1?CFG.giftOld:{};S.fdG=2;
 for(const k in CFG.gift){const n=Math.max(0,CFG.gift[k]-(old[k]||0));if(n)S.fd[k]=(S.fd[k]||0)+n}try{save()}catch(e){}}
const owned=n=>(S.col[n]||0)>0;
const rec=n=>{const r=S.lv[n];return r&&r.l>=1?r:{l:1,x:0}};
/* niveau d'une carte (une carte non possédée est montrée au niveau max : ses stats « de base ») */
const lvOf=n=>owned(n)?Math.min(CFG.max,Math.max(1,rec(n).l|0)):CFG.max;
const mult=L=>CFG.min+(1-CFG.min)*(Math.min(CFG.max,Math.max(1,L))-1)/(CFG.max-1);
function lvAdd(n,xp){const r=S.lv[n]=rec(n);let up=0;r.l=Math.min(CFG.max,r.l|0||1);r.x=r.x||0;
 if(r.l>=CFG.max){r.x=0;return 0}
 r.x+=Math.max(0,Math.round(xp));
 while(r.l<CFG.max&&r.x>=lvNeed(r.l)){r.x-=lvNeed(r.l);r.l++;up++}
 if(r.l>=CFG.max)r.x=0;
 try{for(const k in PKC)delete PKC[k]}catch(e){}   /* cache des stats du sélecteur de cartes */
 return up}

/* ---------- Stats : niveau 100 = stats de base du jeu ---------- */
const _mkU=mkU;
mkU=function(c,side,sh){
 const u=_mkU.apply(this,arguments);
 try{
  if(side=="p"&&c&&POOL.some(x=>x.n==c.n)&&!u.isSh){
   const L=lvOf(c.n),m=mult(L);u.lv=L;
   if(m<1){
    u.mh=Math.max(1,Math.round(u.mh*m));u.hp=u.mh;
    for(const q of["atk","spa","def","sdf"])u[q]=Math.max(1,Math.round(u[q]*m));
    u.spd=Math.max(1,Math.round(u.spd*(1-(1-m)*.33)));
    if(u.need>0&&u.need<1e8)u.need=Math.max(1,Math.round(u.need*m))}}
 }catch(e){console.error("[niveaux]",e)}
 return u};

/* ---------- EXP : chaque ennemi tué ---------- */
const _ko=ko;
ko=function(u){
 const r=_ko.apply(this,arguments);
 try{
  const b=B;
  if(b&&u&&u.side=="e"&&u.dead&&!u.xpd&&!u.isSh&&!u.djSum&&!u.owner){
   u.xpd=1;
   const xp=u.lei?CFG.lei:Math.round(CFG.kill*(RAR[u.r]||1)*(u.boss?CFG.boss:1));
   const got=[];
   for(const p of b.P){
    if(p.hp<=0||p.isSh||p.owner||!POOL.some(x=>x.n==p.n)||!owned(p.n)||got.includes(p.n))continue;
    got.push(p.n);const l0=rec(p.n).l,up=lvAdd(p.n,xp);
    if(up>0)b.log.push(`🆙 ${p.e} ${p.n} passe niveau ${rec(p.n).l} ! (effet au prochain combat)`)}
   if(got.length){b.log.push(`⭐ +${xp} EXP pour chacun de tes alliés`);save()}}
 }catch(e){console.error("[niveaux] exp",e)}
 return r};

/* ---------- Badge de niveau sur les cartes (Collection, Team, Shop…) ---------- */
const st=document.createElement("style");st.textContent=`
.big .k .lvb{font-size:15px;padding:0 7px}
.k .lvb{position:absolute;top:2px;right:3px;font-style:normal;font-size:9px;font-weight:800;background:#000b;color:#fff;border-radius:6px;padding:0 4px;line-height:1.35;pointer-events:none}
.k .lvb.max{background:#ffd34aee;color:#3a2600}
.lvx{width:100%;max-width:340px;display:flex;flex-direction:column;gap:3px;align-items:center;margin:2px 0}
.lvx .lvbar{width:100%;height:9px;border-radius:6px;background:#0005;overflow:hidden}.lvx .lvbar div{height:100%;background:linear-gradient(90deg,#5ad1ff,#b05aff)}
.lvx small{opacity:.85}
.fdrow{display:flex;align-items:center;gap:6px;justify-content:space-between;width:100%;padding:6px 8px;border-radius:10px;background:#ffffff14;text-align:left}
.fdrow span{flex:1;min-width:0}.fdrow small{display:block;opacity:.8}
.fdrow .fdb{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end}.fdrow button{padding:5px 8px;font-size:12px}
.fdshop .itt .fb{display:flex;gap:4px;justify-content:center;flex-wrap:wrap}`;
document.head.appendChild(st);
const _kard=kard;
kard=function(c,i,x){
 const h=_kard.apply(this,arguments);
 try{
  if(!c||x=="res"||x=="lock"||!owned(c.n)||typeof h!="string")return h;
  const L=lvOf(c.n),j=h.lastIndexOf("</div>");if(j<0)return h;
  return h.slice(0,j)+`<dfn class="lvb${L>=CFG.max?" max":""}">Niv.${L}</dfn>`+h.slice(j)}
 catch(e){return h}};

/* ---------- Fiche d'une carte : niveau, EXP, bouton Nourrir ---------- */
window.lvHTML=function(c){
 if(!owned(c.n))return"";
 const r=rec(c.n),L=lvOf(c.n),need=L>=CFG.max?0:lvNeed(L),pct=L>=CFG.max?100:Math.min(100,Math.round(r.x/need*100)),k=POOL.findIndex(x=>x.n==c.n);
 return `<div class="lvx"><b>⭐ Niveau ${L} / ${CFG.max}</b><div class="lvbar"><div style="width:${pct}%"></div></div>
  <small>${L>=CFG.max?"Niveau maximum : stats complètes":"EXP "+r.x+" / "+need+" · stats actuelles : "+Math.round(mult(L)*100)+" % du niveau 100"}</small>
  <button onclick="fdm(${k})"${L>=CFG.max?" disabled":""}>🍙 Nourrir</button></div>`};
let FMSG="";
const fdStock=()=>FOODS.reduce((a,f)=>a+(S.fd[f.id]||0),0);
window.fdm=function(k){
 const c=POOL[k];if(!c)return;sfx("click");
 const L=lvOf(c.n),r=rec(c.n),need=L>=CFG.max?0:lvNeed(L);
 box().innerHTML=`<div class="mb pm"><h2>🍙 Nourrir ${c.n}</h2><p>Niveau <b>${L}</b> / ${CFG.max}${L<CFG.max?` · EXP ${r.x} / ${need}`:""}</p>${FMSG?`<p class="sellmsg">${FMSG}</p>`:""}
 ${FOODS.map(f=>{const n=S.fd[f.id]||0,off=n<1||L>=CFG.max;
  return `<div class="fdrow"><span>${f.e} <b>${f.name}</b><small>+${f.xp} EXP · possédé ×${n}</small></span><div class="fdb"><button ${off?"disabled":""} onclick="fdGive(${k},'${f.id}',1)">×1</button><button ${off?"disabled":""} onclick="fdGive(${k},'${f.id}',10)">×10</button><button ${off?"disabled":""} onclick="fdGive(${k},'${f.id}','max')">Max</button></div></div>`}).join("")}
 ${fdStock()?"":`<p class="hint">Tu n’as plus de nourriture.</p>`}
 <div class="fl"><button onclick="cm2();SHT='item';tab('shop')">🛒 Acheter</button><button onclick="FMSG='';SEL?md():cm2()">Retour</button></div></div>`};
window.fdGive=function(k,id,qty){
 const c=POOL[k],f=fOf(id);if(!c||!f)return;
 let n=S.fd[id]||0,used=0,ups=0;if(n<1||lvOf(c.n)>=CFG.max)return;
 const max=qty=="max"?n:Math.min(n,+qty||1);
 while(used<max&&lvOf(c.n)<CFG.max){ups+=lvAdd(c.n,f.xp);used++}
 S.fd[id]=n-used;if(S.fd[id]<=0)delete S.fd[id];
 FMSG=`${f.e} ×${used} → +${used*f.xp} EXP${ups?` · 🆙 +${ups} niveau${ups>1?"x":""} !`:""}`;
 save();sfx("click");render();fdm(k)};

/* ---------- Shop : nourriture (sous les objets) ---------- */
window.buyF=function(id,qty,cur){
 const f=fOf(id);if(!f)return;const q=+qty||1,dia=cur=="d",p=(dia?f.d:f.p)*q;
 if((dia?S.d:S.em)<p){sfx("no");return}
 if(dia)S.d-=p;else S.em-=p;
 S.fd[id]=(S.fd[id]||0)+q;save();try{coin()}catch(e){}sfx("click");render()};
function foodShop(){
 return `<h3 style="margin-top:14px">🍙 Nourriture · EXP pour tes cartes</h3><p class="hint">Toujours en stock · 💚 ou 💎 · se donne depuis la Collection (touche une carte → 🍙 Nourrir).</p>
 <div class="shg it3 fdshop">${FOODS.map(f=>`<div class="itt N" style="--rc:#6ad06a"><i>${f.e}</i><b>${f.name}</b><span>+${f.xp} EXP</span><small class="own">Possédé ×${S.fd[f.id]||0}</small>
  <div class="fb"><button class="shb" ${S.em<f.p?"disabled":""} onclick="buyF('${f.id}',1)">💚 ${f.p}</button><button class="shb" ${S.em<f.p*10?"disabled":""} onclick="buyF('${f.id}',10)">×10 · 💚 ${f.p*10}</button></div>
  <div class="fb"><button class="shb" ${S.d<f.d?"disabled":""} onclick="buyF('${f.id}',1,'d')">💎 ${f.d}</button><button class="shb" ${S.d<f.d*10?"disabled":""} onclick="buyF('${f.id}',10,'d')">×10 · 💎 ${f.d*10}</button></div></div>`).join("")}</div>`}
const _shopHTML=shopHTML;
shopHTML=function(){let h=_shopHTML.apply(this,arguments);try{if(SHT=="item"&&typeof h=="string")h+=foodShop()}catch(e){console.error("[niveaux] shop",e)}return h};

window.LEVELS={CFG,FOODS,lvNeed,lvOf,lvAdd,mult};
})();
