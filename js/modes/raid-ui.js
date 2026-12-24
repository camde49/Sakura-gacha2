/* Interface du raid Spiegel — séparée des règles de combat. */
(function(){
"use strict";
const C=window.RAID_CORE;if(!C)return;
const {CFG,DK,cyc,curRaid,rById,rs,kOf,used,lockedCards,nextMs,fmt,esc}=C;
/* ---------- Onglet Raid dans la partie Combat ---------- */
let RDV="main",RDCY=0;
btSub=function(){const b=(k,l)=>`<button class="${BT==k?"on":""}" onclick="btTab('${k}')">${l}</button>`;
 return `<div class="fl">${b("free","🥊 Combat libre")}${b("tower","🗼 Tours")}${b("raid","🪞 Raid")}</div>`};
const _btHTML=btHTML;
btHTML=function(){
 if(!B&&BT=="raid")return btSub()+raidHTML();
 return _btHTML.apply(this,arguments)};
window.raidView=function(v){sfx("click");RDV=v;rb()};

const DESC={
 easy:"4 cartes Spiegel (des cristaux). Chacune copie à l’identique la carte en face d’elle : apparence, stats, passifs et techniques.",
 normal:`Boss : <b>Frieren Spiegel</b> (skin exclusif). −${Math.round(CFG.diff.normal.red*100)} % de dégâts reçus, un seul statut à la fois (1 tour max), pas plus d’une neutralisation (immobilisation, sommeil…) tous les 3 tours, un petit bouclier un tour sur deux.`,
 hard:`<b>Frieren Spiegel</b> accompagnée de 3 Spiegel qui copient tes cartes. Le boss est <b>immunisée à tous les statuts</b>, −${Math.round(CFG.diff.hard.red*100)} % de dégâts reçus, petit bouclier un tour sur deux et rage sous 50 % de PV.`};
function raidHTML(){
 const R=curRaid(),st=rs(),T=S.team.filter(Boolean);RDCY=cyc();
 const tk=S.rt[R.id]||0;
 if(RDV=="shop")return raidShopHTML(R,tk);
 const head=`<div class="rdb"><div class="rdh"><div class="rdi"><i class="ca ${R.art}"></i></div><div><b>${R.e} Raid ${R.name}</b><small>Raid du moment · prochain raid dans <span class="rdcd" id="rdcd">${fmt(nextMs())}</span></small><small>${CFG.tries} essais par difficulté · change d’équipe à chaque essai</small></div></div>
  <div class="rdt"><span>${R.te} ${tk} ${R.tok}</span><button onclick="raidView('shop')">🛒 Boutique du raid</button></div></div>`;
 const rows=DK.map(d=>{
  const c=CFG.diff[d],key=kOf(R,d),u=used(R,d),left=Math.max(0,CFG.tries-u),won=!!st.w[key],lk=lockedCards(R,d);
  let bt;
  if(won)bt=`<button class="go" disabled>✅ Terminé pour ce raid</button>`;
  else if(!T.length)bt=`<button class="go" disabled>Compose d’abord une équipe</button>`;
  else if(left<=0)bt=`<button class="go" disabled>Plus d’essais pour ce raid</button>`;
  else if(lk.length)bt=`<button class="go" disabled>Change d’équipe pour combattre</button>`;
  else bt=`<button class="go" onclick="raidGo('${d}')">⚔️ Combattre (essai ${u+1}/${CFG.tries})</button>`;
  return `<div class="rdd ${c.c}${won?" done":""}"><h4>${c.l}<em>${won?"✅ Vaincu":left+"/"+CFG.tries+" essai"+(left>1?"s":"")}</em></h4><p>${DESC[d]}</p>
   <div class="rdp">${Array.from({length:CFG.tries},(_,i)=>`<i class="${i<left&&!won?"on":""}"></i>`).join("")}</div>
   <p class="rdr">Récompense : ${R.te} ${c.tok} ${R.tok}</p>
   ${!won&&left>0&&lk.length?`<div class="rdw">⚠️ ${lk.map(esc).join(", ")} ${lk.length>1?"ont":"a"} déjà servi lors d’un essai précédent. Change d’équipe (Team ou équipe rapide ci-dessus).</div>`:""}
   ${bt}</div>`}).join("");
 return head+(typeof tpBar=="function"?tpBar():"")+rows+`<p class="hint">Le raid change toutes les heures : essais et victoires sont remis à zéro.</p>`}

/* compte à rebours + passage automatique au raid suivant */
setInterval(()=>{const e=document.getElementById("rdcd");if(e)e.textContent=fmt(nextMs());
 if(typeof TAB!="undefined"&&TAB=="bt"&&BT=="raid"&&!B&&RDCY&&RDCY!==cyc())rb()},1000);


window.raidBack=function(){btReset()};

/* ---------- Affichage : marquage des Spiegel + panneau de résultat du raid ---------- */
const _render=render;
render=function(){
 const r=_render.apply(this,arguments);
 try{if(B){
  for(const u of[...B.P,...B.E]){if(!u.spgc&&!u.spgb)continue;const e=uEl(u);if(!e)continue;
   if(u.spgc){e.classList.add("spgu");if(!e.querySelector(".spgs"))e.insertAdjacentHTML("beforeend",'<i class="spgs"></i>')}
   if(u.spgb)e.classList.add("spgb")}
  if(B.rd&&B.over){const p=document.querySelector(".bres");
   if(p){const R=rById(B.rd.id),win=B.over=="p",left=Math.max(0,CFG.tries-used(R,B.rd.d));
    p.innerHTML=`${win?"🏆 Victoire !":"💀 Défaite…"}<div class="hint">${win?`${R.te} +${B.tok||0} ${R.tok}`:(left>0?`Il te reste ${left} essai${left>1?"s":""} : change d’équipe !`:"Plus d’essais pour ce raid.")}</div><div class="row1"><button onclick="raidBack()">🪞 Retour au raid</button></div>`}}}
 }catch(e){console.error("[raid]",e)}
 return r};


/* ---------- Boutique du raid (remise à zéro chaque mercredi à 12 h) ---------- */
let RMSG="";
function wkStart(){const n=new Date(),d=new Date(n);d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()+4)%7));if(d>n)d.setDate(d.getDate()-7);return d.getTime()}
function wkNext(){if(window.SGE&&SGE.on&&SGE.next())return SGE.next();const d=new Date(wkStart());d.setDate(d.getDate()+7);return d.getTime()}
function shp(){if(window.SGE&&SGE.on&&SGE.rsh())return SGE.rsh();const w=wkStart();if(!S.rsh||typeof S.rsh!="object"||S.rsh.w!==w)S.rsh={w,b:{}};if(!S.rsh.b||typeof S.rsh.b!="object")S.rsh.b={};return S.rsh}
const dur=ms=>{const m=Math.max(0,Math.floor(ms/6e4)),h=Math.floor(m/60),j=Math.floor(h/24);return j>0?j+" j "+(h%24)+" h":h>0?h+" h "+String(m%60).padStart(2,"0"):m+" min"};
const nf=n=>n.toLocaleString("fr-FR");
function raidShopHTML(R,tk){
 const W=shp().b,rows=CFG.shop.slice().sort((a,b)=>b.price*(b.cap?b.cap/b.per:1)-a.price*(a.cap?a.cap/a.per:1));
 let h=`<h3>🛒 Boutique du raid ${R.name}</h3><div class="rdb"><div class="rdt"><span>${R.te} ${tk} ${R.tok}</span></div><p class="hint" style="text-align:center">La boutique se remet à zéro chaque mercredi à 12 h · dans <b>${dur(wkNext()-Date.now())}</b></p>${RMSG?`<p class="sellmsg" style="text-align:center">${RMSG}</p>`:""}</div>`;
 const bt=(x,dis,t)=>`<button class="shb${dis==2?" done":""}" ${dis?"disabled":""} onclick="raidBuy('${x.id}')">${t}</button>`;
 const sk=rows.filter(x=>x.t=="skin").map(x=>({x,k:SKINS.find(q=>q.id==x.ref)})).filter(o=>o.k);
 if(sk.length)h+=`<div class="shg sk">${sk.map((o,i)=>{const own=S.sk[o.k.id];return `<div class="skt${i==0?" top":""}"><div class="ca ${o.k.n}"></div><b>${o.k.name}</b><span>Skin de ${o.k.c}</span>${bt(o.x,own?2:(tk<o.x.price?1:0),own?"Possédé ✓":R.te+" "+o.x.price)}</div>`}).join("")}</div>`;
 const it=rows.filter(x=>x.t=="item").map(x=>({x,i:itOf(x.ref)})).filter(o=>o.i);
 if(it.length)h+=`<h3>🧰 Objets · 1 exemplaire par semaine</h3><div class="shg it3">${it.map((o,n)=>{const got=(W[o.x.id]||0)>=1;return `<div class="itt ${itR(o.i)}${n==0?" top":""}" ${itS(o.i)}>${itB(o.i)}<i>${o.i.e}</i><b>${o.i.name}</b><span>${o.i.d||itD(o.i)}</span><small class="own">Possédé ×${S.it[o.i.id]||0}</small>${bt(o.x,got?2:(tk<o.x.price?1:0),got?"Acheté cette semaine ✓":R.te+" "+o.x.price)}</div>`}).join("")}</div>`;
 const bx=window.EQ?rows.filter(x=>x.t=="box"):[];
 if(bx.length)h+=`<h3>🎁 Boîtes d’équipement · limite par semaine</h3><p class="hint" style="text-align:center">1 pièce de la rareté indiquée · set et emplacement au hasard</p><div class="shg it3">${bx.map(x=>{const b=W[x.id]||0,done=b>=x.max,bn=BOXES[x.ref];
  return `<div class="itt ${bn.rar}" style="--rc:${window.EQD.RAR[bn.rar].c}"><i>${window.SGBOXICON?SGBOXICON(x.ref,54):"🎁"}</i><b>${bn.n}</b><span>Pièce ${window.EQD.RAR[bn.rar].n}</span><small class="own">Cette semaine : ${b} / ${x.max}</small>${bt(x,done?2:(tk<x.price?1:0),done?"Acheté cette semaine ✓":R.te+" "+x.price)}</div>`}).join("")}</div>`;
 const rs2=rows.filter(x=>x.t=="dia"||x.t=="em");
 if(rs2.length)h+=`<h3>💰 Ressources · plafond par semaine</h3><div class="shg it3">${rs2.map(x=>{const d=x.t=="dia",units=Math.round(x.cap/x.per),b=W[x.id]||0,left=units-b,mx=Math.min(left,tk);
  return `<div class="itt N"><i>${d?"💎":"💚"}</i><b>${nf(x.cap)} ${d?"diamants":"émeraudes"} max</b><span>1 token = ${nf(x.per)} ${d?"💎":"💚"}</span><small class="own">Cette semaine : ${nf(b*x.per)} / ${nf(x.cap)}</small>
   <div class="fl" style="margin:4px 0 0;gap:6px"><button class="shb" ${left<1||tk<1?"disabled":""} onclick="raidBuy('${x.id}',1)">+${nf(x.per)} · ${R.te} 1</button><button class="shb" ${mx<1?"disabled":""} onclick="raidBuy('${x.id}',0)">${left<1?"Plafond atteint":"Max · "+R.te+" "+mx}</button></div></div>`}).join("")}</div>`;
 return h+`<div class="row1"><button onclick="raidView('main')">◀ Retour au raid</button></div>`}
let RBUSY=0;
const BOXES={R:{n:"Boîte Rare",rar:"R"},E:{n:"Boîte Épique",rar:"SR"},L:{n:"Boîte Légendaire",rar:"SSR"}};
const eqFull=()=>!window.EQ||EQ.pieces().length>=EQ.CAP;
/* ouvre la boîte : une pièce d'un set actif au hasard, à la rareté de la boîte */
function openBox(ref){
 const D=window.EQD,sets=Object.keys(D.SETS).filter(D.setActive),set=sets[Math.floor(Math.random()*sets.length)],p=EQ.gen(set,BOXES[ref].rar);
 EQ.grant(p);EQ.commit();return BOXES[ref].n+" → "+D.slotName(p.slot)+" · "+D.SETS[set].n+" ("+D.RAR[p.r].n+")"}
const RERR={poor:"Pas assez de tokens",owned:"Déjà possédé",done:"Déjà acheté cette semaine",cap:"Plafond hebdomadaire atteint",item:"Article inconnu"};
async function raidBuySrv(id,q){
 if(RBUSY)return;const R=curRaid(),x=CFG.shop.find(z=>z.id==id);if(!x)return;rs();
 if(x.t=="skin"&&S.sk[x.ref]){sfx("no");return}
 if(x.t=="box"&&eqFull()){sfx("no");RMSG="Inventaire d’équipement plein : libère une place.";return rb()}
 RBUSY=1;
 try{const r=await SGE.raidBuy(R.id,id,q||0);
  if(!r||!r.ok){sfx("no");RMSG=(r&&RERR[r.e])||"Achat refusé par le serveur";return rb()}
  const g=r.grant||{};let nm;
  if(g.t=="skin"){S.sk[g.ref]=1;nm="skin "+(SKINS.find(k=>k.id==g.ref)||{}).name}
  else if(g.t=="box")nm=openBox(g.ref);
  else if(g.t=="item"){S.it[g.ref]=(S.it[g.ref]||0)+1;nm=(itOf(g.ref)||{}).name}
  else nm=nf(g.n)+(g.t=="dia"?" 💎":" 💚");
  if(!S.rbt||typeof S.rbt!="object")S.rbt={};S.rbt[id]=1;RMSG="Acheté : "+nm;save();try{coin()}catch(e){}try{if(window.SGQ)SGQ.emit("raidbuy",1)}catch(e){}rb()}
 catch(e){console.warn("[raid] serveur injoignable",e);sfx("no");RMSG="Serveur injoignable : réessaie.";rb()}
 finally{RBUSY=0}}
window.raidBuy=function(id,q){
 if(window.SGE&&SGE.on)return raidBuySrv(id,q);
 const R=curRaid(),x=CFG.shop.find(z=>z.id==id);if(!x)return;rs();
 const W=shp().b,tk=S.rt[R.id]||0;let nm,cost;
 if(x.t=="skin"){if(S.sk[x.ref]||tk<x.price){sfx("no");return}S.sk[x.ref]=1;cost=x.price;nm="skin "+(SKINS.find(k=>k.id==x.ref)||{}).name}
 else if(x.t=="box"){if(eqFull()){sfx("no");RMSG="Inventaire d’équipement plein : libère une place.";return rb()}
  if((W[id]||0)>=x.max||tk<x.price){sfx("no");return}W[id]=(W[id]||0)+1;cost=x.price;nm=openBox(x.ref)}
 else if(x.t=="item"){if((W[id]||0)>=1||tk<x.price){sfx("no");return}W[id]=1;S.it[x.ref]=(S.it[x.ref]||0)+1;cost=x.price;nm=itOf(x.ref).name}
 else{const units=Math.round(x.cap/x.per),left=units-(W[id]||0);let n=q>0?q:Infinity;n=Math.min(n,left,Math.floor(tk/x.price));
  if(n<1){sfx("no");return}
  W[id]=(W[id]||0)+n;cost=n*x.price;const g=n*x.per;
  if(x.t=="dia"){S.d+=g;nm=nf(g)+" 💎"}else{S.em=(S.em||0)+g;nm=nf(g)+" 💚"}}
 S.rt[R.id]=tk-cost;if(!S.rbt||typeof S.rbt!="object")S.rbt={};S.rbt[id]=1;RMSG="Acheté : "+nm;save();try{coin()}catch(e){}try{if(window.SGQ)SGQ.emit("raidbuy",1)}catch(e){}rb()};

})();
