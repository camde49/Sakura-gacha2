/* =====================================================================
   TOUR DU DÉFI — 100 étages (chargé juste après game.js, voir accounts.js)
   · 100 étages de plus en plus durs : puissance, rareté et nombre d'adversaires augmentent
   · étages normaux : adversaires tirés AU HASARD (la rareté est elle aussi tirée au sort autour de la rareté de l'étage)
   · 1 boss tous les 10 étages (10, 20 … 100) : ÉQUIPE FIXE, voir BOSSES ci-dessous
   · récompense à la première victoire : 100 💎 par étage, 450 💎 par boss · rejouer un étage déjà vaincu : 10 💎
   · 8 succès « 🗼 La Tour » ajoutés à l'onglet Quêtes (voir ACH en bas du fichier)
   · la progression déjà sauvegardée (S.tw.defi) est conservée
   Pour équilibrer : change STEP (difficulté), BOSSES (équipes) ou les fonctions baseRar / count.
   ===================================================================== */
(function(){
"use strict";
const TW=TOWERS.find(t=>t.id=="defi");
if(!TW){console.error("[tour] « Tour du Défi » introuvable");return}

/* ---------- Réglages ---------- */
const FLOORS=100,RW=100,RWB=450,REPLAY=10;   /* REPLAY : 💎 gagnés en rejouant un étage déjà vaincu */
const STEP=.0245;                                   /* gain de puissance par étage après le 10e */
const power=f=>f<=10?.6+.11*(f-1):1.59+STEP*(f-10); /* ×0,6 à l'étage 1 · ×1,59 à l'étage 10 · ×3,8 à l'étage 100 */
const RAR=["N","R","SR","SSR","UR","LR","SEC"];
const baseRar=f=>f<=2?0:f<=4?1:f<=8?2:f<=24?3:f<=54?4:f<=84?5:6;   /* rareté « de base » de l'étage */
const CNT10=[1,1,2,2,2,3,3,3,3,3];
const count=f=>f<=10?CNT10[f-1]:f<40?3:4;                          /* nombre d'adversaires (4 max) */
/* rareté tirée au sort pour chaque adversaire : 60 % la rareté de l'étage, 25 % un cran en dessous, 15 % un cran au-dessus */
const rollRar=bi=>{const x=Math.random(),i=x<.6?bi:x<.85?bi-1:bi+1;return RAR[Math.max(0,Math.min(RAR.length-1,i))]};

/* ---------- Boss : équipes fixes [carte, multiplicateur de puissance en plus] — le 1er est le chef ---------- */
const BOSSES={
 10:{name:"La Croisée de la guilde",team:[["Darkness",1.45],["Dust",1],["Chris",1]]},
 20:{name:"L’Armée du Roi-Démon",team:[["Vanir",1.4],["Beldia",1.15],["Wiz",1.1]]},
 30:{name:"Le Duo eau et glace",team:[["Lawine",1.35],["Kanne",1.1],["Methode",1.1]]},
 40:{name:"Les Chasseurs de rang S",team:[["Cha Hae-In",1.35],["Baek Yoonho",1.1],["Choi Jong-in",1.1],["Ma Dongwook",1.1]]},
 50:{name:"Les Prodiges de l’examen",team:[["Ubel",1.35],["Fern",1.15],["Land",1.1],["Denken",1.1]]},
 60:{name:"Le Groupe de Kazuma",team:[["Megumin",1.35],["Satou Kazuma",1.1],["Aqua",1.1],["Darkness",1.1]]},
 70:{name:"Les Archimages du continent",team:[["Frieren",1.3],["Fern",1.15],["Denken",1.1],["Genau",1.1]]},
 80:{name:"Le Monarque des Ombres",team:[["Sung Jin Woo",1.4],["Beru",1.15],["Goto Ryuji",1.1],["Cha Hae-In",1.1]]},
 90:{name:"Le Conseil des Mages",team:[["Serie",1.4],["Frieren",1.15],["Fern",1.1],["Sense",1.1]]},
 100:{name:"Les Quatre Calamités",team:[["Wolbach",1.5],["Sung Jin Woo",1.2],["Frieren",1.2],["Beru",1.2]]}
};

/* ---------- Compatibilité avec l'ancien format de TOWERS ---------- */
TW.floors=FLOORS;TW.rw=RW;TW.base=.6;TW.step=.11;
TW.rar=Array.from({length:FLOORS},(_,i)=>RAR[baseRar(i+1)]);
TW.cnt=Array.from({length:FLOORS},(_,i)=>count(i+1));
TW.over={};Object.keys(BOSSES).forEach(f=>{TW.over[f]={boss:1,rw:RWB,n:BOSSES[f].team.length}});

/* ---------- Description d'un étage ---------- */
const _twFloor=twFloor;
twFloor=function(t,f){
 if(t.id!="defi")return _twFloor(t,f);
 const bs=BOSSES[f],bi=baseRar(f);
 return{f,boss:!!bs,name:bs?bs.name:"",rw:bs?RWB:RW,rar:RAR[bi],bi,lo:RAR[Math.max(0,bi-1)],hi:RAR[Math.min(RAR.length-1,bi+1)],
  n:bs?bs.team.length:count(f),m:power(f),bm:1,card:null,addRar:RAR[bi],
  team:bs?bs.team.map(([c,k])=>({c,k})):null}};

/* ---------- Lancement d'un combat ---------- */
const _btStartTw=btStartTw;
btStartTw=function(id,f){
 const tw=TOWERS.find(t=>t.id==id);
 if(!tw||tw.id!="defi")return _btStartTw(id,f);
 const T=S.team.filter(Boolean);
 if(!T.length||f<1||f>tw.floors||f>twDone(tw)+1)return;
 sfx("click");
 const c=twFloor(tw,f),P=T.map(t=>applyIt(mkU(POOL.find(x=>x.n==t.n),"p",t.sh),ciOf(t.n))),E=[];
 if(c.team){
  c.team.forEach((e,i)=>{const card=POOL.find(x=>x.n==e.c);if(!card)return;
   const u=scU(mkU(card,"e",0),c.m*e.k);if(i==0)u.boss=1;E.push(u)})}
 if(!E.length){
  for(let i=0;i<c.n;i++){
   const r=rollRar(c.bi),l=POOL.filter(x=>x.r==r&&x.n!="Spiegel"),card=l[Math.random()*l.length|0]||POOL[0];
   E.push(scU(mkU(card,"e",0),c.m))}}
 B={P,E,round:1,order:[],cur:null,mv:null,info:null,
  log:[c.boss?`👑 Boss de l’étage ${f} : ${c.name} !`:`Étage ${f} : le combat commence !`],
  over:null,res:null,tw:{id,f,rw:c.rw,boss:c.boss}};
 btRun().catch(e=>console.error(e));render()};

/* ---------- Récompense de victoire : première victoire = prime de l'étage, rejeu = 10 💎 ---------- */
twWin=function(){
 const w=B&&B.tw,tw=w&&TOWERS.find(t=>t.id==w.id);
 if(!tw||B.paid)return;
 B.paid=1;
 if(w.f>twDone(tw)){S.tw[w.id]=w.f;S.d+=w.rw;B.gain=w.rw;B.first=1;B.log.push(`🎁 +${w.rw} 💎`)}
 else{S.d+=REPLAY;B.gain=REPLAY;B.log.push(`🎁 +${REPLAY} 💎`)}
 try{   /* statistiques pour les succès : victoire sans perdre d'allié */
  const P=(B.P||[]).filter(u=>!u.dbl);
  if(window.SGQ&&P.length&&P.every(u=>u.hp>0)){SGQ.emit("tflaw",1);if(w.boss)SGQ.emit("tbflaw",1)}
 }catch(e){console.error("[tour]",e)}
 save()};

/* ---------- Succès de la tour (catégorie « 🗼 La Tour » de l'onglet Quêtes, déjà alimentée par quests.js) ---------- */
const st=k=>(S.q&&S.q.st&&S.q.st[k])||0,fl=()=>+((S.tw||{}).defi||0),C5="🗼 La Tour";
const ACH=[
 {id:"a_t50",ic:"🗼",n:"À mi-chemin",t:"Franchis l’étage 50 de la Tour du Défi",g:50,v:fl,d:2500,e:500},
 {id:"a_t75",ic:"🗼",n:"Presque au sommet",t:"Franchis l’étage 75 de la Tour du Défi",g:75,v:fl,d:4000,e:800},
 {id:"a_t100",ic:"🏯",n:"Conquérant de la Tour",t:"Franchis l’étage 100 : bats les Quatre Calamités",g:100,v:fl,d:8000,e:1500},
 {id:"a_tw25",ic:"⚔️",n:"Habitué de la Tour",t:"Gagne 25 combats dans la Tour",g:25,v:()=>st("towin"),d:500,e:100},
 {id:"a_tw100",ic:"⚔️",n:"Seigneur de la Tour",t:"Gagne 100 combats dans la Tour",g:100,v:()=>st("towin"),d:2000,e:400},
 {id:"a_bs10",ic:"👑",n:"Chasseur de gardiens",t:"Bats 10 fois un boss de la Tour",g:10,v:()=>st("boss"),d:800,e:150},
 {id:"a_tfl10",ic:"🛡️",n:"Ascension parfaite",t:"Gagne 10 combats de la Tour sans perdre d’allié",g:10,v:()=>st("tflaw"),d:800,e:150},
 {id:"a_bsfl",ic:"🛡️",n:"Boss sans égratignure",t:"Bats un boss de la Tour sans perdre d’allié",g:1,v:()=>st("tbflaw"),d:1000,e:200}
].map(a=>({...a,c:C5,secret:false,sk:"",cu:""}));
let tries=0;const iv=setInterval(()=>{
 if(window.SGQ&&window.SGQ.AC){clearInterval(iv);const A=window.SGQ.AC,last=A.length&&A[A.length-1].id=="a_all"?A.pop():null;   /* « Chasseur de succès » reste en dernier */
  for(const x of ACH)if(!A.some(a=>a.id==x.id))A.push(x);if(last)A.push(last)}
 else if(++tries>150)clearInterval(iv)},300);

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
