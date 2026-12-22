/* =====================================================================
   BLACK MARKET (onglet du Shop) + RESSOURCES / TICKETS (Inventaire)
   À charger APRÈS collection-ui.js, gacha-engine.js, levels.js, skins.js, profile.js et shiny-rewards.js (voir js/loader-manifest.js).

   Black market  5 offres tirées au hasard chaque SEMAINE (lundi), payées en 💚 émeraudes, toutes moins chères que leur prix de base.
     Rareté de l'offre : N 50 % · SR 25 % · SSR 15 % · UR 5 % · LR 4,4 % · SECRET 0,5 % · SHINY 0,1 %
       N       objet N · Onigiri (1-50)
       SR      objet SR · Dango sakura (1-50)
       SSR     objet SSR
       UR      Bento (1-25) · objet UR · skin à 2000
       LR      Festin impérial (1-10) · skin à 2000 · Ticket Pity LR · icône · bannière
       SECRET  Ticket Pass de combat · skin à 10000 et plus · Ticket Pity Secret · Ticket Niveau 100
       SHINY   Ticket Pity Shiny
   Pour équilibrer : modifie WEIGHTS (probabilités), DISC (réduction min/max), TK (prix de base et seuils des tickets), ITEM_BASE (prix inventé des objets hors shop, ex. raid) et GEN (contenu de chaque rareté).

   Arrivage spécial « Femme Soûle » (EXCL) : carte Special, icône et bannière, en vente en permanence sous le présentoir.

   Tickets (S.tk = {id:quantité}) : rangés dans Inventaire → Ressources.
     Pity LR      un LR garanti après 750 invocations sans LR, sur UNE bannière (S.tp[bannière].lr)
     Pity Secret  un SECRET garanti après 2000 invocations sans SECRET, sur UNE bannière (S.tp[bannière].sec)
     Pity Shiny   un SHINY SSR+ garanti à la 1000e invocation, sur UNE bannière (S.tp[bannière].sh), puis le ticket est épuisé
     Niveau 100   passe une carte possédée au niveau 100 instantanément
     Pass de combat  conservé en attendant l'arrivée du Pass de combat payant (prix de base = prix du Pass : 45 000 💚)

   Logos : chaque ticket a un logo SVG intégré (fonction tkIco, table ICON). L'emoji `e` de TK reste le secours si un logo manque.
   ===================================================================== */
(function(){
"use strict";
if(typeof S==="undefined"||typeof ITEMS==="undefined"||typeof shopHTML!=="function"||typeof pickR!=="function")return;

const WEIGHTS=[["N",50],["SR",25],["SSR",15],["UR",5],["LR",4.4],["SEC",.5],["SH",.1]];
const DISC=[.55,.8];                       /* prix = base × (entre 55 % et 80 %) : 20 à 45 % de réduction */
const ORD=["N","R","SR","SSR","UR","LR","SEC"];
const DAY=864e5,WEEK=7*DAY;
/* tickets : base = prix de base en 💚 (référence pour la réduction) · max = nombre d'invocations du pity */
const TK={
 pityLR:{n:"Ticket Pity LR",e:"🎫",r:"LR",base:8000,max:750,key:"lr",d:"Sur une bannière : un LR est garanti au bout de 750 invocations sans LR."},
 pitySec:{n:"Ticket Pity Secret",e:"🎟️",r:"SEC",base:20000,max:2000,key:"sec",d:"Sur une bannière : un SECRET est garanti au bout de 2000 invocations sans SECRET."},
 pitySh:{n:"Ticket Pity Shiny",e:"✨",r:"SH",base:15000,max:1000,key:"sh",d:"Sur une bannière : au bout de 1000 invocations, 1 shiny SSR ou mieux est garanti (utilisable sur 1 seule bannière)."},
 lv100:{n:"Ticket Niveau 100",e:"⚡",r:"SEC",base:10000,d:"Passe instantanément une carte que tu possèdes au niveau 100."},
 bp:{n:"Ticket Pass de combat",e:"🏅",r:"SEC",base:45000,d:"Donne le Pass de combat payant (il sera ajouté prochainement)."}};
const RC={N:"#9aa0a6",R:"#4aa3ff",SR:"#b266ff",SSR:"#ffb020",UR:"#ff5a5a",LR:"#19d3c5",SEC:"#ff3df2",SH:"#ffd54a"};
const rcol=r=>(r=="SH"?RC.SH:(typeof R!="undefined"&&R[r]&&(R[r].p||R[r].c))||RC[r]||"#999");
const rlab=r=>r=="SH"?"SHINY":r=="SEC"?"SECRET":r;
const rnd=a=>a[Math.random()*a.length|0],rint=(a,b)=>a+(Math.random()*(b-a+1)|0);
const shuf=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);

/* ---------- Logos SVG des tickets (1em × 1em : ils prennent la taille de police du conteneur) ---------- */
let _gid=0;
const TBODY="M11 16H53A5 5 0 0 1 58 21V27A5 5 0 0 0 58 37V43A5 5 0 0 1 53 48H11A5 5 0 0 1 6 43V37A5 5 0 0 0 6 27V21A5 5 0 0 1 11 16Z";
const svgStar=(x,y,s,f)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0-10L2.4-3.2 9.5-3 3.8 1.2 5.9 8 0 4-5.9 8-3.8 1.2-9.5-3-2.4-3.2Z" fill="${f}"/>`;
const svgSpark=(x,y,s,f)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0-10C1-3 3-1 10 0 3 1 1 3 0 10-1 3-3 1-10 0-3-1-1-3 0-10Z" fill="${f}"/>`;
const svgTxt=(t,x,y,sz,f,sk)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="${sz}" fill="${f}" stroke="${sk}" stroke-width=".7" paint-order="stroke">${t}</text>`;
const mkTk=(c1,c2,edge,inner)=>{const id="tkg"+(++_gid);
 return `<svg viewBox="0 0 64 64" width="1em" height="1em" style="display:inline-block;vertical-align:middle;filter:drop-shadow(0 2px 3px #0009)" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><g transform="rotate(-10 32 32)"><path d="${TBODY}" fill="url(#${id})" stroke="${edge}" stroke-width="1.6"/><path d="M44 19V45" stroke="${edge}" stroke-width="1.4" stroke-dasharray="2.5 2.5" opacity=".75"/>${inner}</g></svg>`};
const ICON={
 /* Pity LR : ticket turquoise « LR » */
 pityLR:()=>mkTk("#2af0e0","#0a8f9a","#e6fffc",svgTxt("LR",25,38,16,"#fff","#055")+svgStar(51,32,.55,"#fff")),
 /* Pity Secret : ticket violet sombre, point d'interrogation magenta */
 pitySec:()=>mkTk("#5a1a78","#1b0a2e","#ff3df2",svgTxt("?",25,40,24,"#ff7bf6","#2a0b3d")+svgSpark(14,23,.5,"#ff3df2")+svgSpark(36,42,.4,"#ff3df2")+svgStar(51,32,.55,"#ff3df2")),
 /* Pity Shiny : ticket doré scintillant */
 pitySh:()=>mkTk("#ffe27a","#e0a400","#fff6c8",svgSpark(25,32,1.5,"#fff")+svgSpark(14,22,.5,"#fff8d6")+svgSpark(36,42,.5,"#fff8d6")+svgStar(51,32,.55,"#fff")),
 /* Niveau 100 : ticket bleu électrique « 100 » + éclair */
 lv100:()=>mkTk("#4aa3ff","#1a3fa8","#cfe6ff",svgTxt("100",25,37.5,15,"#fff","#0d2a7a")+'<path d="M50 21L45.5 33H49.5L47.5 44L52.5 30.5H49Z" fill="#ffe94a" stroke="#fff6a0" stroke-width=".6"/>'),
 /* Pass de combat : ticket orange/rose avec médaille étoilée */
 bp:()=>mkTk("#ff9a3d","#c2185b","#ffe2b8",'<path d="M19 38L15.5 47.5L21 45.5L24 48L25.5 39Z" fill="#e53935" stroke="#ffe2b8" stroke-width=".6"/><path d="M31 38L34.5 47.5L29 45.5L26 48L24.5 39Z" fill="#e53935" stroke="#ffe2b8" stroke-width=".6"/><circle cx="25" cy="30" r="10.5" fill="#ffd54a" stroke="#fff6c8" stroke-width="1.4"/><circle cx="25" cy="30" r="7.2" fill="none" stroke="#c2185b" stroke-width=".8" opacity=".6"/>'+svgStar(25,30.5,.78,"#c2185b")+svgSpark(51,32,.55,"#fff"))};
const tkIco=k=>{const f=ICON[k];if(f){try{return f()}catch(e){console.error("[black-market] logo",k,e)}}return TK[k]?TK[k].e:""};
window.tkIco=tkIco;

function init(){
 if(!S.tk||typeof S.tk!="object"||Array.isArray(S.tk))S.tk={};
 tpMigrate();                              /* anciens presets rangés dans S.tp : déplacés avant remise à zéro */
 if(!S.tp||typeof S.tp!="object")S.tp={};
 if(!S.fd||typeof S.fd!="object"||Array.isArray(S.fd))S.fd={};
 if(!S.cus||typeof S.cus!="object")S.cus={};
 if(!S.sk||typeof S.sk!="object")S.sk={}}

/* ---------- Arrivage spécial « Femme Soûle » : toujours en vente (hors tirage hebdomadaire) ----------
   Carte Special (poids 0 : jamais tirée au gacha), rachetable : SHINY_RATE de chance d’obtenir la version shiny.
   Icône et bannière : achat unique (p:0 dans SGCUS = jamais vendues ailleurs). */
const FS="Femme Soûle",SHINY_RATE=.01;
const EXCL=[
 {id:"card",k:"card",n:FS,price:10000},
 {id:"pf-femme-soule",k:"icons",n:"Femme Soûle",price:3000},
 {id:"pb-femme-soule",k:"banners",n:"Femme Soûle",price:5000}];
function registerExcl(){
 if(typeof POOL!="undefined"&&!POOL.some(c=>c.n==FS)){
  if(!R.Special)R.Special=Object.assign({},R.SEC,{w:0});
  POOL.push({n:FS,e:"🍷",r:"Special",a:8,h:8,b:Math.max(0,BN.findIndex(b=>b.i=="bimg3")),s:"✨",kit:1});
  /* stats et attaques provisoires, comme les autres cartes spéciales */
  KITS[FS]={mh:100,atk:60,spa:60,def:60,sdf:60,spd:55,ps:[],mv:[{k:0,t:"p",nm:"Attaque (provisoire)",pw:45},{k:1,t:"s",nm:"Compétence (provisoire)",pw:80,cd:3},{k:2,t:"s",nm:"Ultime (provisoire)",pw:140}]};
  ART[FS]={n:"permFs",s:"permFss"}}
 const C=window.SGCUS;
 if(C)EXCL.forEach(x=>{if(x.k!="card"&&C[x.k]&&!C[x.k].some(y=>y.id==x.id))C[x.k].push({id:x.id,n:x.n,r:"LR",p:0,g:"",free:0,bg:`url(assets/images/${x.id}.webp) center/cover`})})}
registerExcl();
const exclOwned=x=>x.k!="card"&&!!(S.cus&&S.cus[x.id]);
function exclHTML(){
 const rows=EXCL.map(x=>{const own=exclOwned(x),card=x.k=="card",n=card?+S.col[FS]||0:0,sh=card?+S.sh[FS]||0:0;
  const vis=card?`<i class="ca permFs bmx-v card"></i>`:`<i class="bmx-v ${x.k}" style="background:url(assets/images/${x.id}.webp) center/cover"></i>`;
  const info=card?`Carte Special · 1 % de chance d’être shiny${n?` · possédée ×${n}${sh?` (✨ ×${sh})`:""}`:""}`:x.k=="icons"?"Icône de profil":"Bannière de profil";
  return `<div class="bmx-it ${x.k}">${vis}<b>${x.n}</b><small>${info}</small><button class="shb${own?" done":""}" ${own||S.em<x.price?"disabled":""} onclick="bmBuyX('${x.id}')">${own?"Possédé ✓":"💚 "+x.price}</button></div>`}).join("");
 return `<h4 class="bh">🍷 Arrivage spécial · Femme Soûle</h4><div class="bmx">${rows}</div>`}
function bmBuyX(id){init();const x=EXCL.find(y=>y.id==id);if(!x||exclOwned(x))return;if(S.em<x.price){sfx("no");return}
 S.em-=x.price;let shiny=0;
 if(x.k=="card"){shiny=Math.random()<SHINY_RATE;S.col[FS]=(S.col[FS]||0)+1;if(shiny)S.sh[FS]=(S.sh[FS]||0)+1}
 else S.cus[x.id]=1;
 save();try{coin()}catch(e){}render();
 if(x.k=="card")box().innerHTML=`<div class="mb pm"><h2>${shiny?"✨ SHINY !":"Carte obtenue"}</h2><div class="bmx-got">${kard({...POOL.find(c=>c.n==FS),sh:!!shiny},0,"res")}</div><div class="fl"><button onclick="cm2()">Continuer</button></div></div>`}

/* ---------- Semaine ---------- */
const weekNo=()=>Math.floor((Date.now()/DAY+3)/7);                  /* semaine qui commence le lundi */
const weekEnd=w=>((w+1)*7-3)*DAY;
const fmtT=ms=>{const t=Math.max(0,ms/1000|0),d=t/86400|0,h=t%86400/3600|0,m=t%3600/60|0;return d?`${d} j ${h} h`:h?`${h} h ${m} min`:`${m} min`};

/* ---------- Générateurs d'offres (null si rien de disponible) ---------- */
const mk=(k,id,r,base,q)=>({k,id,q:q||1,r,base,price:Math.max(1,Math.floor(base*(DISC[0]+Math.random()*(DISC[1]-DISC[0]))))});
/* Objets qui ne viennent pas du shop (objets de raid : p = 0) : prix de base inventé d'après leur rareté. Un peu plus chers que les objets du shop de même rareté (ils sont exclusifs). */
const ITEM_BASE={N:150,R:300,SR:800,SSR:1800,UR:3200,LR:6500,SEC:10000};
const itemBase=it=>it.p>0?it.p:(ITEM_BASE[typeof itR=="function"?itR(it):it.r]||1000);
const gItem=r=>{const l=ITEMS.filter(it=>(typeof itR=="function"?itR(it):it.r)==r);if(!l.length)return null;const it=rnd(l);return mk("item",it.id,r,itemBase(it))};
const gFood=(id,a,b,r)=>{const f=typeof fOf=="function"?fOf(id):null;if(!f)return null;const q=rint(a,b);return mk("food",id,r,f.p*q,q)};
/* min=true : tous les skins dont le prix est au moins p (le « skin à 12000 » = skins à 10000 et plus, vendus à leur propre prix de base) */
const gSkin=(p,r,min)=>{const l=(typeof SKINS!="undefined"?SKINS:[]).filter(k=>!k.nb&&(min?(k.p||2000)>=p:(k.p||2000)==p)&&!S.sk[k.id]);if(!l.length)return null;const k=rnd(l);return mk("skin",k.id,r,k.p||2000)};
const gCus=(type,r)=>{const l=(window.SGCUS&&SGCUS[type]||[]).filter(x=>!x.free&&x.p&&!S.cus[x.id]&&(x.r=="LR"||x.r=="UR"));if(!l.length)return null;
 const top=l.filter(x=>x.r=="LR"),x=rnd(top.length?top:l);return mk(type=="icons"?"icon":"banner",x.id,r,x.p)};
const gTk=(id,r)=>mk("tk",id,r,TK[id].base);
const GEN={
 N:[()=>gItem("N"),()=>gFood("onigiri",1,50,"N")],
 SR:[()=>gItem("SR"),()=>gFood("dango",1,50,"SR")],
 SSR:[()=>gItem("SSR")],
 UR:[()=>gFood("bento",1,25,"UR"),()=>gItem("UR"),()=>gSkin(2000,"UR")],
 LR:[()=>gFood("festin",1,10,"LR"),()=>gSkin(2000,"LR"),()=>gTk("pityLR","LR"),()=>gCus("icons","LR"),()=>gCus("banners","LR")],
 SEC:[()=>gTk("bp","SEC"),()=>gSkin(10000,"SEC",1),()=>gTk("pitySec","SEC"),()=>gTk("lv100","SEC")],
 SH:[()=>gTk("pitySh","SH")]};
function rollRar(){let t=Math.random()*WEIGHTS.reduce((s,x)=>s+x[1],0);for(const [r,w] of WEIGHTS){t-=w;if(t<=0)return r}return"N"}
function genOffers(){const o=[],keys=new Set();
 for(let n=0;o.length<5&&n<400;n++){const r=rollRar();
  for(const g of shuf(GEN[r])){const x=g();if(x&&!keys.has(x.k+":"+x.id)){keys.add(x.k+":"+x.id);o.push(x);break}}}
 return o}
function bmGen(){init();const wk=weekNo();
 if(S.bm&&S.bm.wk===wk&&Array.isArray(S.bm.o)&&S.bm.o.length)return S.bm;
 S.bm={wk,o:genOffers(),bought:{}};try{save()}catch(e){}return S.bm}

/* ---------- Affichage d'une offre ---------- */
function info(o){
 if(o.k=="item"){const it=itOf(o.id);return{name:it.name,desc:itD(it),vis:`<span>${it.e}</span>`}}
 if(o.k=="food"){const f=fOf(o.id);return{name:`${f.name} ×${o.q}`,desc:`${f.xp} EXP chacun · ${f.xp*o.q} EXP au total`,vis:`<span>${f.e}</span>`}}
 if(o.k=="skin"){const k=SKINS.find(x=>x.id==o.id);return{name:k.name,desc:`Skin de ${k.c}${k.a?" · animé":""}`,vis:`<div class="ca ${k.n}" style="width:100%;height:100%"></div>`}}
 if(o.k=="icon"||o.k=="banner"){const l=SGCUS[o.k=="icon"?"icons":"banners"],x=l.find(y=>y.id==o.id);return{name:x.n,desc:o.k=="icon"?"Icône de profil":"Bannière de profil",vis:`<div style="width:100%;height:100%;background:${x.bg}"></div>`}}
 const t=TK[o.id];return{name:t.n,desc:t.d,vis:`<span>${tkIco(o.id)}</span>`}}
const owned=o=>o.k=="skin"?!!S.sk[o.id]:(o.k=="icon"||o.k=="banner")?!!S.cus[o.id]:false;

/* ---------- Personnage d'arrière-plan : 3 animations alternatives (jamais affichées ensemble) ----------
   Une animation au hasard à l'ouverture, puis une autre toutes les 30 s ; le changement attend la fin de la boucle en cours. */
const BMCH=[{f:"assets/black-market/bm-char-1.webp",d:4554},{f:"assets/black-market/bm-char-2.webp",d:451},{f:"assets/black-market/bm-char-3.webp",d:960}];
const BMC={cur:-1,t0:0,timer:0,pre:0};
function bmCharPick(){let n;do{n=Math.random()*BMCH.length|0}while(BMCH.length>1&&n===BMC.cur);return n}
function bmCharSwap(n){const img=document.getElementById("bmcimg");BMC.cur=n;BMC.t0=Date.now();if(!img)return;
 img.classList.add("out");setTimeout(()=>{const el=document.getElementById("bmcimg");if(!el)return;el.src=BMCH[n].f;el.classList.remove("out")},460)}
function bmCharTick(){const n=bmCharPick(),c=BMCH[BMC.cur]||BMCH[0];
 /* fin de la boucle en cours (au plus une boucle d'attente) puis changement */
 const left=c.d-((Date.now()-BMC.t0)%c.d);setTimeout(()=>bmCharSwap(n),Math.min(left,5000))}
function bmCharInit(){
 if(!BMC.pre){BMC.pre=1;try{BMCH.forEach(x=>{new Image().src=x.f})}catch(e){}}
 if(BMC.cur<0){BMC.cur=bmCharPick()}
 BMC.t0=Date.now();
 if(!BMC.timer)BMC.timer=setInterval(bmCharTick,30000)}
const esc=t=>String(t==null?"":t).replace(/[&<>"']/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[m]));

function bmHTML(){const b=bmGen(),left=weekEnd(b.wk)-Date.now();bmCharInit();
 const cards=b.o.map((o,i)=>{const f=info(o),done=b.bought[i],own=!done&&owned(o),off=Math.round((1-o.price/o.base)*100),c=rcol(o.r);
  return `<div class="bmi bmc r-${o.r}${done||own?" sold":""}" style="--rc:${c}" title="${esc(f.name+" — "+f.desc)}"><div class="bmv">${f.vis}</div>
   <div class="bmtag"><em class="bmr" style="background:${c}">${rlab(o.r)}</em><b>${f.name}</b>
   <small class="bmp">Prix normal <s>💚 ${o.base}</s><span class="bmd">−${off} %</span></small>
   <button class="shb${done||own?" done":""}" ${done||own||S.em<o.price?"disabled":""} onclick="bmBuy(${i})">${done?"Acheté ✓":own?"Possédé ✓":"💚 "+o.price}</button></div></div>`}).join("");
 const dust=[8,22,37,51,66,80,92].map((x,k)=>`<b style="left:${x}%;top:${30+k*7%40}%;animation-delay:-${k*1.6}s"></b>`).join("");
 return `<p class="hint">🕶️ 5 offres au hasard · renouvelées chaque semaine (lundi) · nouvelle sélection dans <b>${fmtT(left)}</b></p>
  <div class="bmstage"><div class="bmwall"></div><div class="bmarch l"></div><div class="bmarch r"></div><div class="bmglow"></div><div class="bmdust">${dust}</div>
   <div class="bmsign">BLACK MARKET</div><div class="bmlamp l"><i></i></div><div class="bmlamp r"><i></i></div>
   <div class="bmchar"><img id="bmcimg" src="${BMCH[BMC.cur].f}" alt="" draggable="false"></div>
   <div class="bmtable"><div class="bmface"></div><div class="bmtop"></div></div>
   <div class="bmprop bmcrate"></div><div class="bmprop bmjar"></div>
   <div class="bmrow">${cards}</div></div>
  ${exclHTML()}
  ${typeof ADM=="function"&&ADM()?`<div class="fl"><button onclick="bmRef()">🧪 Actualiser le Black market</button></div>`:""}`}
function bmRef(){if(typeof ADM!="function"||!ADM())return;sfx("click");S.bm=null;bmGen();save();render()}
function bmGrant(o){init();
 if(o.k=="item")S.it[o.id]=(S.it[o.id]||0)+1;
 else if(o.k=="food")S.fd[o.id]=(S.fd[o.id]||0)+o.q;
 else if(o.k=="skin")S.sk[o.id]=1;
 else if(o.k=="icon"||o.k=="banner")S.cus[o.id]=1;
 else S.tk[o.id]=(S.tk[o.id]||0)+1}
function bmBuy(i){const b=bmGen(),o=b.o[i];if(!o||b.bought[i]||owned(o))return;if(S.em<o.price){sfx("no");return}
 S.em-=o.price;bmGrant(o);b.bought[i]=1;save();try{coin()}catch(e){}render()}
/* nouvelle semaine : on rafraîchit l'onglet s'il est ouvert */
setInterval(()=>{try{if(typeof TAB!="undefined"&&TAB=="shop"&&typeof SHT!="undefined"&&SHT=="bm"&&S.bm&&S.bm.wk!==weekNo())render()}catch(e){}},30000);

/* ---------- Pity : hooks sur le moteur d'invocation ---------- */
const _pickR=pickR;
pickR=function(min){
 try{const a=S.tp&&S.tp[BST];
  if(a&&!FORCE&&!FCARD){const can=r=>POOL.some(c=>c.r==r&&(c.b||0)==BST);
   if(a.sec&&a.sec.n>=a.sec.max-1&&can("SEC"))return"SEC";
   if(a.lr&&a.lr.n>=a.lr.max-1&&can("LR"))return"LR";
   if(a.sh&&a.sh.n>=a.sh.max-1){const r=_pickR.apply(this,arguments);return ORD.indexOf(r)>=ORD.indexOf("SSR")||!can("SSR")?r:"SSR"}}}
 catch(e){console.error("[black-market] pity",e)}
 return _pickR.apply(this,arguments)};
/* appelé par summon() pour chaque carte tirée : compte les invocations et renvoie vrai si le shiny garanti tombe sur ce tirage */
window.bmPull=function(c){try{const a=S.tp&&S.tp[BST];if(!a)return 0;let sh=0;
 if(a.lr){if(c.r=="LR"||c.r=="SEC")delete a.lr;else a.lr.n++}
 if(a.sec)a.sec.n=c.r=="SEC"?0:a.sec.n+1;
 if(a.sh){a.sh.n++;if(a.sh.n>=a.sh.max){sh=1;delete a.sh}}
 return sh}catch(e){console.error("[black-market] bmPull",e);return 0}};

/* ---------- Inventaire → Ressources ---------- */
const bnName=i=>(typeof BN!="undefined"&&BN[i]&&BN[i].n)||"Bannière "+(i+1);
window.resHTML=function(){init();
 const foods=(typeof FOODS!="undefined"?FOODS:[]).map(f=>`<div class="itc N"><i>${f.e}</i><b>${f.name}</b><span>${f.xp} EXP chacun</span><small>×${S.fd[f.id]||0}</small></div>`).join("");
 const tks=Object.keys(TK).map(k=>{const t=TK[k],n=S.tk[k]||0;return `<div class="itc ${t.r=="SH"?"UR":t.r}" style="--rc:${rcol(t.r)}"><em class="irb" style="background:${rcol(t.r)}">${rlab(t.r)}</em><i>${tkIco(k)}</i><b>${t.n}</b><span>${t.d}</span><small>×${n}</small>${n>0?`<button class="shb" onclick="tkUse('${k}')">Utiliser</button>`:""}</div>`}).join("");
 const act=Object.keys(S.tp).map(b=>{const a=S.tp[b],p=[];if(a.lr)p.push(`LR ${a.lr.n}/${a.lr.max}`);if(a.sec)p.push(`Secret ${a.sec.n}/${a.sec.max}`);if(a.sh)p.push(`Shiny ${a.sh.n}/${a.sh.max}`);return p.length?`<p class="hint">🎯 ${bnName(+b)} : ${p.join(" · ")}</p>`:""}).join("");
 return `<h3>Inventaire · Ressources</h3>${colTabs()}${invSub()}
  <h4 class="bh">💰 Monnaies</h4><div class="itg"><div class="itc N"><i>💚</i><b>Émeraudes</b><small>${S.em||0}</small></div><div class="itc N"><i>💎</i><b>Diamants</b><small>${S.d||0}</small></div></div>
  <h4 class="bh">🍙 Nourriture (EXP des cartes)</h4><div class="itg">${foods}</div>
  <h4 class="bh">🎫 Tickets</h4><div class="itg">${tks}</div>${act}
  <p class="hint">Les tickets s’achètent au Black market (Shop). Les tickets de pity s’activent sur la bannière affichée dans l’onglet Gacha.</p>`};

/* ---------- Utilisation des tickets ---------- */
let LVL=[];
window.tkUse=function(k){init();const t=TK[k];if(!t||!(S.tk[k]>0))return;sfx("click");
 if(k=="bp"){box().innerHTML=`<div class="mb pm"><div class="itbig">${tkIco(k)}</div><h2>${t.n}</h2><p>${t.d}</p><p class="hint">Le Pass de combat n’est pas encore disponible : ton ticket est conservé et sera utilisable dès son arrivée.</p><div class="fl"><button onclick="cm2()">Fermer</button></div></div>`;return}
 if(k=="lv100"){tkLvOpen();return}
 const a=S.tp[BST]||{},on=!!a[t.key];
 box().innerHTML=`<div class="mb pm"><div class="itbig">${tkIco(k)}</div><h2>${t.n}</h2><p>${t.d}</p><p><b>Bannière : ${bnName(BST)}</b></p>
  <div class="fl"><button onclick="tkBn(-1,'${k}')">◀</button><button onclick="tkBn(1,'${k}')">▶</button></div>
  ${on?`<p class="hint">Ce pity est déjà actif sur cette bannière (${a[t.key].n}/${a[t.key].max}).</p>`:`<p class="hint">Le ticket sera consommé et lié à cette bannière.</p>`}
  <div class="fl">${on?"":`<button class="cf" onclick="tkAct('${k}')">Activer sur cette bannière</button>`}<button onclick="cm2()">Fermer</button></div></div>`};
window.tkBn=function(d,k){BST=(BST+d+BN.length)%BN.length;tkUse(k)};
window.tkAct=function(k){init();const t=TK[k];if(!t||!(S.tk[k]>0))return;const a=S.tp[BST]=S.tp[BST]||{};if(a[t.key]){sfx("no");return}
 S.tk[k]--;a[t.key]={n:0,max:t.max};save();sfx("click");cm2();render()};
function tkLvOpen(q){const f=String(q||"").toLowerCase();
 LVL=POOL.filter(c=>S.col[c.n]&&(typeof lvOf=="function"?lvOf(c.n):1)<100&&(!f||c.n.toLowerCase().includes(f))).sort((a,b)=>ORD.indexOf(b.r)-ORD.indexOf(a.r)||a.n.localeCompare(b.n)).slice(0,40);
 const m=box();if(!document.getElementById("tkq")){m.innerHTML=`<div class="mb pm"><div class="itbig">${tkIco("lv100")}</div><h2>Ticket Niveau 100</h2><p class="hint">Choisis la carte à passer au niveau 100 (le ticket est consommé).</p><input id="tkq" placeholder="Rechercher une carte…" oninput="tkLvOpen(this.value)" style="width:100%;padding:8px;margin:6px 0"><div id="tkl"></div><div class="fl"><button onclick="cm2()">Fermer</button></div></div>`}
 document.getElementById("tkl").innerHTML=LVL.length?LVL.map((c,i)=>`<div class="itrow"><span><b>${c.n}</b> <small>${c.r} · niv. ${lvOf(c.n)}</small></span><button onclick="tkLv(${i})">Niveau 100</button></div>`).join(""):`<p class="hint">Aucune carte trouvée (ou toutes sont déjà niveau 100).</p>`}
window.tkLvOpen=tkLvOpen;
window.tkLv=function(i){init();const c=LVL[i];if(!c||!(S.tk.lv100>0))return;
 S.tk.lv100--;S.lv=S.lv&&typeof S.lv=="object"?S.lv:{};S.lv[c.n]={l:100,x:0};save();sfx("click");cm2();render()};

/* ---------- Styles ---------- */
const st=document.createElement("style");
st.textContent=".bmv svg,.itc i svg,.itbig svg{display:inline-block;vertical-align:middle}"
 +".permFs{background-image:url(assets/images/permFs.webp)}.permFss{background-image:url(assets/images/permFss.webp)}"
 +".bmx{display:grid;grid-template-columns:1fr 1fr;gap:8px}.bmx-it{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:5px;padding:8px;border-radius:12px;text-align:center;color:#fff;background:linear-gradient(160deg,#3a1030,#14061a);border:1px solid #ff5ad1}"
 +".bmx-it.banners{grid-column:1/-1}.bmx-v{display:block;background-size:cover;background-position:center;border-radius:8px}.bmx-v.card{width:100%;max-width:120px;aspect-ratio:3/4}.bmx-v.icons{width:96px;height:96px;border-radius:50%}.bmx-v.banners{width:100%;aspect-ratio:764/401;max-width:460px}"
 +".bmx-it small{opacity:.8;font-size:11px}.bmx-it .shb{width:100%;max-width:220px}.bmx-got{width:170px;margin:0 auto 10px}";
document.head.appendChild(st);

window.bmHTML=bmHTML;window.bmBuyX=bmBuyX;window.bmBuy=bmBuy;window.bmRef=bmRef;window.bmGen=bmGen;
})();
