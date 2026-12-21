/* =====================================================================
   BOUTIQUE DU DONJON (médaillons 🏅) — à charger APRÈS dungeon.js (voir accounts.js : FILES)
   Remplace l'écran « Boutique du donjon » (vide) du Double Donjon.

   ⚠️ Les articles « exclusifs » ne sont vendus QUE ici :
     · skin de Beru animé : nb:1 → jamais proposé dans la boutique de skins (et filtré en plus dans shopGen ci-dessous)
     · icône + 2 bannières : pas dans PICS / BANS de profile.js → jamais proposées dans l'onglet Customisation du shop
   Les médaillons se gagnent dans le Double Donjon (S.dj.med). Les limites d'achat sont à VIE (S.dj.shp).

   POUR CHANGER LES PRIX / LIMITES : modifie SHOP juste en dessous.
     price = prix en 🏅 · max = nombre d'achats possibles au total · per = quantité reçue à chaque achat
   Images (dossier assets/images/) : skBerA.webp (skin animé) · pb-dj-lames.webp · pb-dj-chevalier.webp · pf-dj-beru.webp
   ===================================================================== */
(function(){
"use strict";
if(typeof S=="undefined"||typeof btHTML!="function"||typeof btSub!="function"||typeof SKINS=="undefined"){console.error("[boutique donjon] moteur introuvable : boutique désactivée");return}

/* ---------- Articles exclusifs ---------- */
const SKIN={id:"beru-eveil",name:"Beru Éveillé",c:"Beru",n:"skBerA",p:0,nb:1,a:1};
const BANS=[
 {id:"pb-dj-lames",n:"Lames du Monarque",r:"LR"},
 {id:"pb-dj-chevalier",n:"Chevalier de l’ombre",r:"LR"}];
const ICONS=[
 {id:"pf-dj-beru",n:"Beru, Arise !",r:"LR"}];

/* ---------- Catalogue (t : skin | banner | icon | dia | em | food) ---------- */
const SHOP=[
 {id:"skin_beru",t:"skin",ref:"beru-eveil",price:2500},
 {id:"bn_lames",t:"banner",ref:"pb-dj-lames",price:400},
 {id:"bn_chevalier",t:"banner",ref:"pb-dj-chevalier",price:400},
 {id:"ic_beru",t:"icon",ref:"pf-dj-beru",price:300},
 {id:"dia",t:"dia",per:1000,max:10,price:40},      /* 10 achats × 1 000 💎 = 10 000 💎 */
 {id:"em",t:"em",per:500,max:10,price:40},         /* 10 achats × 500 💚 = 5 000 💚 */
 {id:"festin",t:"food",ref:"festin",per:1,max:64,price:15}   /* 64 Festins impériaux, un par un */
];

/* ---------- Skin : déclaré mais invisible dans la boutique de skins ---------- */
if(!SKINS.some(k=>k.id==SKIN.id))SKINS.push(SKIN);
if(typeof shopGen=="function"){const _sg=shopGen;
 shopGen=function(){const sh=_sg.apply(this,arguments);
  try{if(sh&&Array.isArray(sh.skins)&&sh.skins.includes(SKIN.id)){
   sh.skins=sh.skins.filter(i=>i!=SKIN.id);
   const pool=SKINS.filter(k=>!k.nb&&!sh.skins.includes(k.id)).map(k=>k.id).sort(()=>Math.random()-.5);
   while(sh.skins.length<5&&pool.length)sh.skins.push(pool.pop());save()}}catch(e){console.error("[boutique donjon]",e)}
  return sh}}

/* ---------- Icône et bannières : ajoutées aux customisations (verrouillées tant que S.cus[id] n'est pas à 1) ---------- */
let tr=0;
(function w(){
 if(!(window.SGCUS&&SGCUS.icons&&SGCUS.banners)){if(tr++<300)setTimeout(w,100);return}
 BANS.forEach(x=>{if(!SGCUS.banners.some(b=>b.id==x.id))SGCUS.banners.push({id:x.id,n:x.n,bg:`url(assets/images/${x.id}.webp) center/cover`,free:0,r:x.r,nb:1})});
 ICONS.forEach(x=>{if(!SGCUS.icons.some(b=>b.id==x.id))SGCUS.icons.push({id:x.id,n:x.n,bg:`url(assets/images/${x.id}.webp) center/cover`,g:"",free:0,r:x.r,nb:1})})})();

/* ---------- Style (image du skin + aperçus) ---------- */
const st=document.createElement("style");
st.textContent=`.skBerA{background-image:url("assets/images/skBerA.webp")}
.djs-pv{flex:none;width:56px;height:56px;border-radius:10px;background-size:cover;background-position:center;border:1px solid #ffffff40;margin-right:8px}
.djs-pv.ic{border-radius:50%}.djs-pv.bn{width:96px;height:46px}.djs-pv.sk{width:60px;height:84px}
.djs-tag{display:inline-block;font-size:10px;font-weight:800;padding:1px 6px;border-radius:6px;background:#ffd34a;color:#3a2600;margin-left:6px;vertical-align:middle}
.djs-it{display:flex;align-items:center;gap:6px;width:100%;box-sizing:border-box;padding:8px;margin:5px 0;border-radius:12px;background:#ffffff14;text-align:left}
.djs-it.top{border:1px solid #ffd34a;background:linear-gradient(135deg,#ffd34a22,#b05aff22)}
.djs-it.sold{opacity:.6}.djs-it>div{flex:1;min-width:0}.djs-it small{display:block;opacity:.8}`;
document.head.appendChild(st);

/* ---------- Données ---------- */
const dj=()=>{if(!S.dj||typeof S.dj!="object")S.dj={};const d=S.dj;d.med=+d.med||0;if(!d.shp||typeof d.shp!="object")d.shp={};return d};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const nf=n=>n.toLocaleString("fr-FR");
const limit=x=>x.max||1;
const bought=x=>dj().shp[x.id]||0;
const isOwned=x=>x.t=="skin"?!!(S.sk&&S.sk[x.ref]):(x.t=="banner"||x.t=="icon")?!!(S.cus&&S.cus[x.ref]):false;
const isSold=x=>isOwned(x)||bought(x)>=limit(x);
const refresh=()=>{try{rb()}catch(e){try{render()}catch(x){}}};
let MSG="";

function buy(id){
 const x=SHOP.find(z=>z.id==id);if(!x)return;
 const d=dj(),n=bought(x);
 if(isSold(x)){try{sfx("no")}catch(e){}return}
 if(d.med<x.price){try{sfx("no")}catch(e){}MSG="Pas assez de médaillons.";refresh();return}
 d.med-=x.price;let nm="";
 if(x.t=="skin"){if(!S.sk||typeof S.sk!="object")S.sk={};S.sk[x.ref]=1;nm="skin « "+SKIN.name+" »"}
 else if(x.t=="banner"||x.t=="icon"){if(!S.cus||typeof S.cus!="object")S.cus={};S.cus[x.ref]=1;
  const l=x.t=="banner"?BANS:ICONS;nm=(x.t=="banner"?"bannière « ":"icône « ")+(l.find(i=>i.id==x.ref)||{}).n+" »"}
 else if(x.t=="dia"){S.d=(+S.d||0)+x.per;nm=nf(x.per)+" 💎"}
 else if(x.t=="em"){S.em=(+S.em||0)+x.per;nm=nf(x.per)+" 💚"}
 else if(x.t=="food"){if(!S.fd||typeof S.fd!="object")S.fd={};S.fd[x.ref]=(S.fd[x.ref]||0)+(x.per||1);nm="1 🎏 Festin impérial"}
 d.shp[x.id]=n+1;
 MSG="Acheté : "+nm;
 try{save()}catch(e){}try{coin()}catch(e){}try{sfx("click")}catch(e){}
 refresh()}
window.djsBuy=buy;

/* ---------- Affichage ---------- */
function row(x,top){
 const sold=isSold(x),lim=limit(x),n=bought(x),poor=dj().med<x.price;
 let pv="",nm="",ds="",tag="";
 if(x.t=="skin"){pv=`<span class="djs-pv sk" style="background-image:url(assets/images/skBerA.webp)"></span>`;nm=SKIN.name;ds=`Skin animé de ${SKIN.c} · à équiper depuis la Collection`;tag=`<span class="djs-tag">LE PLUS RARE</span>`}
 else if(x.t=="banner"){const b=BANS.find(i=>i.id==x.ref)||{};pv=`<span class="djs-pv bn" style="background-image:url(assets/images/${x.ref}.webp)"></span>`;nm=b.n;ds=`Bannière de profil ${b.r||""} · à équiper dans Profil → Personnaliser`}
 else if(x.t=="icon"){const b=ICONS.find(i=>i.id==x.ref)||{};pv=`<span class="djs-pv ic" style="background-image:url(assets/images/${x.ref}.webp)"></span>`;nm=b.n;ds=`Icône de profil ${b.r||""} · à équiper dans Profil → Personnaliser`}
 else if(x.t=="dia"){pv=`<span class="djs-pv" style="display:flex;align-items:center;justify-content:center;font-size:30px;background:#0006">💎</span>`;nm=`${nf(x.per)} diamants`;ds=`Achat ${Math.min(n+1,lim)}/${lim} · ${nf(x.per*lim)} 💎 au total`}
 else if(x.t=="em"){pv=`<span class="djs-pv" style="display:flex;align-items:center;justify-content:center;font-size:30px;background:#0006">💚</span>`;nm=`${nf(x.per)} émeraudes`;ds=`Achat ${Math.min(n+1,lim)}/${lim} · ${nf(x.per*lim)} 💚 au total`}
 else{pv=`<span class="djs-pv" style="display:flex;align-items:center;justify-content:center;font-size:30px;background:#0006">🎏</span>`;nm="Festin impérial";ds=`Un par un · ${n}/${lim} acheté${n>1?"s":""} · +10 000 EXP de carte chacun`}
 const lbl=sold?(lim>1?"Épuisé ✓":"Possédé ✓"):"🏅 "+nf(x.price);
 return `<div class="djs-it${sold?" sold":""}${top?" top":""}">${pv}<div><b>${esc(nm)}</b>${tag}<small>${ds}</small></div><button class="dj-b mini" ${sold||poor?"disabled":""} onclick="djsBuy('${x.id}')">${lbl}</button></div>`}

function view(){
 const d=dj(),msg=MSG;MSG="";
 const grp=(t,l)=>l.length?`<h3 class="dj-h">${t}</h3>`+l.map(x=>row(x,x.t=="skin")).join(""):"";
 const ex=SHOP.filter(x=>["skin","banner","icon"].includes(x.t)).sort((a,b)=>b.price-a.price);
 const rs=SHOP.filter(x=>["dia","em","food"].includes(x.t));
 return `<div class="dj"><div class="dj-win"><div class="dj-wt"><span>[ BOUTIQUE DU DONJON ]</span></div><div class="dj-wb">
  <div class="dj-stats"><span>🏅 Médaillons<b>${nf(d.med)}</b></span></div>
  <p class="dj-sub">Articles exclusifs : on ne les trouve nulle part ailleurs. Les limites d’achat sont définitives (à vie).</p>
  ${msg?`<div class="dj-msg">${msg}</div>`:""}
  ${grp("✨ Exclusivités",ex)}${grp("💰 Ressources",rs)}
  ${window.EQUI?EQUI.shopHTML():""}
  <button class="dj-b alt" onclick="djTab('hub')">◀ Retour</button></div></div></div>`}

/* ---------- Branchement : remplace l'écran « boutique » du donjon (hors partie en cours) ---------- */
const _bt=btHTML;
btHTML=function(){
 try{
  const V=window.DJTEST&&window.DJTEST.V;
  if(!B&&typeof BT!="undefined"&&BT=="dungeon"&&V&&V.tab=="shop"&&!(S.dj&&S.dj.run))return btSub()+view()}
 catch(e){console.error("[boutique donjon]",e)}
 return _bt.apply(this,arguments)};
})();
