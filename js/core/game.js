const K="sakura-gacha";
let S={d:1000,em:0,shop:null,sk:{},eq:{},col:{},sh:{},team:[null,null,null,null],pity:{},ur:{}},msg="";
try{const v=localStorage.getItem(K);if(v)S=Object.assign(S,JSON.parse(v))}catch(e){}
S.em=+S.em||0;S.sk=S.sk||{};S.it=(S.it&&typeof S.it=="object")?S.it:{};S.eq=S.eq||{};S.tw=(S.tw&&typeof S.tw=="object")?S.tw:{};
try{for(const k of["pity","ur"])if(typeof S[k]!="object"||S[k]===null)S[k]={0:+S[k]||0}}catch(e){}
try{for(const o of[S.col,S.sh])if(o["Chibi Ninja"]){o["Luna"]=(o["Luna"]||0)+o["Chibi Ninja"];delete o["Chibi Ninja"]}S.team=S.team.map(t=>t&&t.n=="Chibi Ninja"?{...t,n:"Luna"}:t)}catch(e){}
try{const RN={"Lapin Lune":"Sena","Renarde Miko":"Grenouille géante","Apprenti Mage":"Keith","Mage Étoilé":"Dust","Golem Gardien":"Mitsurugi","Archère du Vent":"Beldia","Samouraï":"Yunyun","Valkyrie Éclat":"Chris","Oni Écarlate":"Eris","Dragon Sakura":"Vanir","Kitsune Ultime":"Darkness","Déesse Lune":"Wiz","Impératrice Astrale":"Aqua","Dieu du Cosmos":"Satou Kazuma","Roi du Néant":"Megumin","Ange Immaculé":"Wolbach","Petit Diablotin":"Scharf","Salamandre":"Ehre","Braise Vivante":"Richter","Moine Ardent":"Laufen","Forgeron Oni":"Kanne","Chien d’Enfer":"Lawine","Archer Cendré":"Methode","Chevalier Magma":"Land","Phénix Vermeil":"Wirbel","Sorcière Écarlate":"Denken","Dragon Pourpre":"Genau","Seigneur Démon":"Sense","Reine des Cendres":"Edel","Titan Solaire":"Fern","Empereur Volcan":"Ubel","Faucheur d’Enfer":"Frieren","Flamme Originelle":"Serie","Poisson Lune":"Mari Ishida","Petit Poulpe":"Minoru Hoshino","Crabe Sentinelle":"Atsushi Kumamoto","Sirène Timide":"Hanekawa","Harponneur":"Ippei Izawa","Tortue Ancienne":"Kei","Requin Spectral":"Akari Shimizu","Capitaine Fantôme":"Kenzo Tanaka","Prêtresse des Marées":"Tatsumi Fushijima","Kraken Mineur":"Min Byung-Gyu","Léviathan":"Ma Dongwook","Amiral des Glaces":"Choi Jong-in","Reine Corail":"Baek Yoonho","Poséidon Éternel":"Cha Hae-In","Déesse des Abysses":"Goto Ryuji","Gouffre Éternel":"Sung Jin Woo","Perle Divine":"Beru"};for(const o of[S.col,S.sh])for(const k in RN)if(o[k]){o[RN[k]]=(o[RN[k]]||0)+o[k];delete o[k]}S.team=S.team.map(t=>t&&RN[t.n]?{...t,n:RN[t.n]}:t)}catch(e){}
const skOf=(n,sh)=>{const id=S.eq&&S.eq[sh?n+"|sh":n];return id&&S.sk[id]?SKINS.find(k=>k.id==id):null};
function acl(n,sh){const k=skOf(n,sh);if(k)return sh&&k.s?k.s:k.n;const a=ART[n];return a?(sh&&a.s?a.s:a.n):""}

const itOf=id=>ITEMS.find(x=>x.id==id);
const itD=it=>{const st=it.only?`Toutes les stats +${it.s.mh} %`:Object.keys(it.s||{}).map(k=>`${STN[k]} +${it.s[k]} %`).join(" · ");return (it.d?(st?st+" · ":"")+it.d:st)+(it.only?` · Cartes ${it.only} uniquement`:"")};   /* it.d = description d'un effet spécial (objets à passif : items2.js, raid.js) */
const itOk=(it,n)=>{if(!it||!it.only)return true;const c=POOL.find(x=>x.n==n);return !!c&&c.r==it.only};
/* Rareté des objets : calculée d’après la puissance = somme des bonus (en %). Seuils du plus haut au plus bas : [puissance min, rareté]. Pour AJOUTER un palier, ajoute une ligne. */
const itP=it=>Object.keys(it.s).reduce((a,k)=>a+it.s[k],0);
const itR=it=>it.r||(IRT.find(x=>itP(it)>=x[0])||IRT[IRT.length-1])[1];
const itCol=it=>{const r=R[itR(it)];return r.p||r.c};
const itS=it=>`style="--rc:${itCol(it)}"`;
const itB=it=>`<em class="irb">${itR(it)}</em>`;
const itSort=(a,b)=>itP(b)-itP(a)||a.p-b.p;
/* Objets : équipés par CARTE (S.ci = {nom de la carte:[objet1,objet2]}) depuis la Collection, donc actifs dans tous les modes
   (combat libre, tours, raid, donjon, boss…) dès que la carte combat. Un objet peut être désactivé par un passif/mode précis. */
const ciOf=n=>{const a=S.ci&&S.ci[n];return a?[a[0]||null,a[1]||null]:[null,null]};
const itEq=id=>Object.keys(S.ci||{}).reduce((a,n)=>a+(S.ci[n]||[]).filter(x=>x==id).length,0);
const itFree=id=>(S.it[id]||0)-itEq(id);
function fixIt(){
 if(!S.ci||typeof S.ci!="object"||Array.isArray(S.ci)){S.ci={};   /* ancienne sauvegarde : on reprend les objets des cases de Team */
  (S.team||[]).forEach(t=>{if(t&&t.it&&(t.it[0]||t.it[1])&&!S.ci[t.n])S.ci[t.n]=[t.it[0]||null,t.it[1]||null]})}
 const used={};
 for(const n of Object.keys(S.ci)){const a=S.ci[n];
  if(!Array.isArray(a)||!(S.col[n]>0)){delete S.ci[n];continue}
  const r=[0,1].map(j=>{const id=a[j];if(!id||!itOf(id)||!itOk(itOf(id),n))return null;used[id]=(used[id]||0)+1;return used[id]<=(S.it[id]||0)?id:null});
  if(r[0]&&r[0]==r[1]){used[r[1]]--;r[1]=null}
  if(r[0]||r[1])S.ci[n]=r;else delete S.ci[n]}
 S.team=S.team.map(t=>t?{...t,it:ciOf(t.n)}:t)}   /* t.it = simple copie de lecture des objets de la carte */
function applyIt(u,ids){const tot={},nm=[];(ids||[]).forEach(id=>{const it=itOf(id);if(!it)return;nm.push(it.e+" "+it.name);for(const k in it.s)tot[k]=(tot[k]||0)+it.s[k]});
 for(const k in tot){const f=1+tot[k]/100;if(k=="mh"){u.mh=Math.round(u.mh*f);u.hp=u.mh}else u[k]=Math.round(u[k]*f)}
 u.itn=nm.join(" · ");return u}
let COLT="card",ITP=null;
fixIt();
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
function pickR(min){
 
 if(FORCE){const f=FORCE;FORCE=null;return f}if((S.ur[BST]||0)>=199)return"UR";if((S.pity[BST]||0)>=49)return Math.random()<.1?"UR":"SSR";const ks=min?["SR","SSR","UR","LR","SEC"]:Object.keys(R);
 let t=ks.reduce((s,k)=>s+R[k].w,0)*Math.random();
 for(const k of ks){t-=R[k].w;if(t<=0)return k}return ks[0]}
let FCARD=null;
function roll(min){if(FCARD){const c=POOL.find(x=>x.n==FCARD);FCARD=null;if(c){FORCE=null;return c}}const fo=FORCE,r=pickR(min);if(!fo){S.pity[BST]=["SSR","UR","LR","SEC"].includes(r)?0:(S.pity[BST]||0)+1;S.ur[BST]=["UR","LR","SEC"].includes(r)?0:(S.ur[BST]||0)+1};
 const l=POOL.filter(c=>c.r==r&&(c.b||0)==BST);return l[Math.random()*l.length|0]}
function summon(n,c0){const cost=c0!=null?c0:n==1?50:450;
 if(S.d<cost){sfx("no");msg="Pas assez de diamants 💎";return render()}
 S.d-=cost;const res=[],seen={},fsh=FSH;FSH=0;
 for(let i=0;i<n;i++){
  const need=n==10&&i==9&&!res.some(c=>c.r!="N"&&c.r!="R");
  const c=roll(need);res.push({...c,sh:fsh||Math.random()<.001,nw:!S.col[c.n]&&!seen[c.n]});seen[c.n]=1}
 res.forEach(c=>{S.col[c.n]=(S.col[c.n]||0)+1;if(c.sh)S.sh[c.n]=(S.sh[c.n]||0)+1});
 save();msg="";const b=res.reduce((m,c)=>RK.indexOf(c.r)>RK.indexOf(m)?c.r:m,"N"),fk=["UR","LR","SEC"].includes(b)&&!isW(res)&&!isM(res)&&(FAKEF||Math.random()<.1),sh=res.some(c=>c.sh);FAKEF=0;isW(res)?wsfx(sh):isM(res)?msfx(sh):sfx(b,fk,sh);LASTR=[res,fk];render(res,fk)}
function rv(){if(Date.now()<(window.SPT||0))return;sfx("click");const o=document.getElementById("ov");if(o)o.classList.add("rv")}
/* Boutons admin / test : réservés au compte « camde49 » (les comptes sont locaux à chaque appareil, ce n’est donc pas une sécurité forte, seulement un masquage pour les autres joueurs). */
const ADM=()=>{try{return String(window.SG_ACCOUNT&&window.SG_ACCOUNT.id||"").trim().toLowerCase()=="camde49"}catch(e){return false}};
function free(){if(!ADM())return;sfx("click");S.d+=1000;save();render()}
function tstSh(){if(!ADM())return;sfx("click");FORCE=RK[Math.random()*RK.length|0];FSH=1;summon(1,0)}
function tst(r,f){if(!ADM())return;sfx("click");FORCE=r;FAKEF=f||0;summon(1,0)}
function kard(c,i,x){return `<div class="k ${c.r} ${x||""}${c.n=="Wolbach"?" wb":""}${c.sh?" sh":""}${acl(c.n,c.sh)?" art":""}" style="--rc:${R[c.r].c};animation-delay:${x=="res"?D+i*.12:i*.12}s${c.sh?`;--ph:${(Math.random()*4.2).toFixed(2)}s`:""}"><small>${c.r}</small>${acl(c.n,c.sh)?`<i class="ca ${acl(c.n,c.sh)}"></i>`:`<i>${c.sh?(ALT[c.n]||c.s):c.e}</i>`}<span>${c.n}</span>${skOf(c.n,c.sh)&&x!="lock"?'<var class="skfx"></var><var class="skfs"></var><var class="skfb">🎨</var>':""}${c.nw?"<u>NEW</u>":""}${c.sh||(x!="res"&&S.sh[c.n])?'<ins class="sp">✨</ins>':""}${x=="lock"||!S.col[c.n]||x=="res"?"":`<em>×${c.sh?S.sh[c.n]:S.col[c.n]}</em>`}</div>`}
function bnr(){const b=BN[BST];return `<div class="ban${b.i?" cov "+b.i:""}"${b.i?"":` style="background:linear-gradient(160deg,${b.c[0]},${b.c[1]})"`}><button class="ar" onclick="bs(-1)">◀</button><div>${b.i?`<span class="bnm${b.n.length>20?" lg":""}">Booster ${b.n}</span><small>${BST+1}/${BN.length}</small>`:`${b.e}<small>Booster ${b.n} · ${BST+1}/${BN.length}</small>`}</div><button class="ar" onclick="bs(1)">▶</button></div>`}
function render(res,fake){
 if(TAB!="gacha")return renderTab();
 const order=["LR","UR","SSR","SR","R","N"],own=POOL.filter(c=>c.r!="SEC"&&c.r!="Special"&&S.col[c.n]).length,tot=POOL.filter(c=>c.r!="SEC"&&c.r!="Special").length,best=res?[...res].sort((a,b)=>Object.keys(R).indexOf(b.r)-Object.keys(R).indexOf(a.r))[0].r:"N";
 const SHN=!!(res&&res.some(c=>c.sh));const W=isW(res),M=!W&&isM(res);D=SKIP?0:(W?WT:M?MT:TM(fake,SHN));
 const coll=[...POOL].filter(c=>c.r!="SEC").sort((a,b)=>order.indexOf(a.r)-order.indexOf(b.r))
  .map(c=>kard(c,0,S.col[c.n]?"":"lock")).join("");
 document.getElementById("w").innerHTML=
 `${hdr()}
  ${bnr()}<div class="row1"><button onclick="bc()">📖 Contenu du booster</button></div>${pityHTML()}
  <div class="row"><button ${S.d<50?"disabled":""} onclick="summon(1)">Invoquer x1<small>💎 50</small></button>
  <button ${S.d<450?"disabled":""} onclick="summon(10)">Invoquer x10<small>💎 450</small></button></div>
  <div id="msg">${msg}</div>${ADM()?`<div class="tst"><button onclick="tst('LR')">🧪 LR</button><button onclick="tst('SEC')">🧪 Secret</button><button onclick="tst('UR',1)">🧪 Fakeout</button><button onclick="tstSh()">🧪 Shiny</button></div>`:""}
  `+
 (res?`<div id="ov" class="${res.length==1?"one":res.length==10?"ov10"+(SKIP&&RK.indexOf(best)<RK.indexOf("UR")?" rv":""):""}">${res.length==10?(()=>{const bs=res.reduce((m,c)=>RK.indexOf(c.r)>RK.indexOf(m.r)||(RK.indexOf(c.r)==RK.indexOf(m.r)&&c.sh&&!m.sh)?c:m,res[0]);if(SKIP&&RK.indexOf(bs.r)<RK.indexOf("UR"))return"";window.SPT=Date.now()+D*1000;return `<div class="spot" style="--sd:${D}s;--rc:${bs.n=="Wolbach"?"#d61fff":(R[bs.r].p||R[bs.r].c)}" onclick="rv()"><h3>✨ Meilleure carte : ${bs.r}${bs.sh?" ✨ SHINY":""}</h3><div class="sk">${kard(bs,0,"res")}</div><p>Touche la carte pour voir les 10</p></div>`})():""}${SKIP?"":(W?wolHTML(SHN):M?megHTML(SHN):packHTML(fake,best,SHN))}${SKIP?"":`<button class="skip" style="--k:${D}s" onclick="skp()">Passer ⏩</button>`}<div class="grid">${(res.length==10&&(D=0),res.map((c,i)=>kard(c,i,"res")).join(""))}</div><button class="bt" style="animation-delay:${D+.5}s" onclick="sfx('click');render()">Continuer</button></div>`:"")}
render();
function tab(t){if(lk()&&t!="bt"){sfx("no");return}sfx("click");TAB=t;cm2();render()}
function hdr(){const t=(k,l)=>`<button class="${TAB==k?"on":""}" ${lk()&&k!="bt"?" disabled":""} onclick="tab('${k}')">${l.replace(" ","<br>")}</button>`;
 return `<div class="top"><span>💎 ${S.d} · 💚 ${S.em||0}</span><span><button onclick="vm()">${mute?"🔇":"🔊"}</button> <button onclick="bk()">💾</button>${ADM()?` <button onclick="free()">+1000 💎 (test)</button>`:""}</span></div><div class="tabs">${t("gacha","🎴 Gacha")}${t("col","📚 Collection")}${t("team","⚔️ Team")}${t("shop","🛒 Shop")}${t("bt","🥊 Combat")}</div>`}
function cl(){const o=["Special","SEC","LR","UR","SSR","SR","R","N"],l=POOL.filter(c=>!["SEC","Special"].includes(c.r)||S.col[c.n]).sort((a,b)=>(a.b||0)-(b.b||0)||o.indexOf(a.r)-o.indexOf(b.r));
 return FIL=="sh"?l.filter(c=>S.sh[c.n]).map(c=>({...c,sh:1})):l}
function fl(f){sfx("click");FIL=f;render()}
function renderTab(){
 const L=POOL.filter(c=>!["SEC","Special"].includes(c.r)||S.col[c.n]),own=L.filter(c=>S.col[c.n]).length,ns=Object.keys(S.sh).filter(n=>S.sh[n]).length;
 let h=hdr();
 if(TAB=="col"&&COLT=="item"){h+=itemsHTML()}else if(TAB=="col"){
  const l=cl();
  h+=`<h3>Collection · ${own}/${L.length}</h3>${colTabs()}<div class="fl"><button class="${FIL=="all"?"on":""}" onclick="fl('all')">Toutes</button><button class="${FIL=="sh"?"on":""}" onclick="fl('sh')">✨ Shiny (${ns})</button><button style="background:#1faa6b;color:#fff" onclick="SMSG='';dm()">♻️ Vendre doublons</button></div>`;
  h+=l.length?`<div class="grid">${l.map((c,i)=>(i&&(c.b||0)==(l[i-1].b||0)?"":`<h4 class="bh">${bi(BN[c.b||0])} ${BN[c.b||0].n}</h4>`)+`<div onclick="op(${i})">${kard(c,0,S.col[c.n]?"":"lock")}</div>`).join("")}</div>`:`<p class="hint">Aucune carte shiny pour l’instant (0,1 % par carte tirée).</p>`;
 }else if(TAB=="shop")h+=shopHTML();else if(TAB=="bt")h+=btHTML();else h+=teamHTML();
 document.getElementById("w").innerHTML=h}
const VC={fire:"#ff7a2f",bolt:"#ffe84a",saber:"#ffd34a",staff:"#ffffff",bomb:"#ff9a3c",boom:"#ff4a1c"};
function bacl(x){return x.duoArt?(x.n=="Yunyun"?"carYd":"carRd"):acl(x.n,x.sh)}
function hb(x){const s=Math.max(0,Math.round(x.shd||0)),t=Math.max(x.mh,x.hp+s);return `<div class="bar hb"><div style="width:${x.hp/t*100}%"></div>${s?`<div class="sd" style="width:${s/t*100}%"></div>`:""}</div>`}
function bi(b){return b.i?`<span class="bi ${b.i}"></span>`:b.e}
function bs(d){sfx("click");BST=(BST+d+BN.length)%BN.length;render()}
function bc(){sfx("click");const b=BN[BST],L=POOL.filter(c=>(c.b||0)==BST),f=w=>String(w).replace(".",",");
 box().innerHTML=`<div class="mb pm"><h2>${bi(b)} ${b.n}</h2>`+["LR","UR","SSR","SR","R","N"].map(r=>`<h4 class="bh">${r} · ${f(R[r].w)} %</h4><div class="grid">${L.filter(c=>c.r==r).map(c=>kard(c,0,S.col[c.n]?"":"lock")).join("")}</div>`).join("")+`<h4 class="bh">SEC · ${f(R.SEC.w)} %</h4><p class="hint">❓ Carte secrète : ???</p><div class="fl"><button onclick="cm2()">Fermer</button></div></div>`}
function rb(){if(TAB=="bt"){render();dkPos();if(window.FIO&&document.getElementById("dt"))fiche()}}
function hs(s){let h=7;for(const q of s)h=(h*31+q.charCodeAt(0))%100003;return h}
function has(u,p){return u.ps.includes(p)}
function spd(u){return u.spd*(has(u,"cel")?1.3:1)*(u.slt>0?1-(u.slw||0)/100:1)*cm(u,"spd")*(u.spt>0?1+(u.spb||0)/100:1)*(1+.05*(u.sps||0))}
function av(u){return[0,1,2].filter(k=>k==0?u.bcd<=0:k==1?u.cd<=0:u.ch>=u.need&&(!u.mv[2].rez||canRez(u))&&!(u.mv[2].dkult&&u.ut>0)&&(!u.mv[2].ex||(u.side=="p"?B.P:B.E).some(z=>z!==u&&z.hp>0)))}
const sl=ms=>new Promise(r=>setTimeout(r,ms));
function lk(){return !!(B&&!B.over)}
/* Équilibrage booster Konosuba : cd = recharge de l’attaque avancée (tours) · nd = dégâts infligés + reçus nécessaires à l’ultime (pour les PV de base) */
const BAL={
 "Luna":{cd:2,nd:60},
 "Sena":{cd:2,nd:80},
 "Keith":{cd:2,nd:85},
 "Grenouille géante":{cd:2,nd:64},
 "Yunyun":{cd:2,nd:145},
 "Mitsurugi":{cd:3,nd:135},
 "Beldia":{cd:2,nd:90},
 "Dust":{cd:2,nd:100},
 "Chris":{cd:2,nd:65},
 "Eris":{cd:3,nd:90},
 "Vanir":{cd:2,nd:165},
 "Darkness":{cd:3,nd:130},
 "Wiz":{cd:3,nd:210},
 "Aqua":{cd:3,nd:76},
 "Satou Kazuma":{cd:3,nd:70},
 "Megumin":{cd:3,nd:365},
 "Wolbach":{cd:4,nd:295}};
/* Durée des combats : multiplicateur de PV de toutes les unités (les jauges d’ultime augmentent d’un facteur NDM, moins vite que les PV pour garder des ultimes atteignables) */
let HPM=2.5,NDM=1.5;const EPUI=12;
function mkU(c,side,sh){const u=mkU0(c,side,sh),K=c.kit&&KITS[c.n];
 if(K){u.mh=u.hp=K.mh;u.atk=K.atk;u.spa=K.spa;u.def=K.def;u.sdf=K.sdf;u.spd=K.spd;u.ps=[...K.ps];u.mv=K.mv.map(m=>({...m}));u.need=Math.round(u.mh*(u.ndr||.8))}
 const Bl=BAL[c.n];if(Bl&&!(c.b>0)){u.ndr=Bl.nd/u.mh;u.need=Bl.nd;if(u.mv[1])u.mv[1].cd=Bl.cd}
 if(HPM!=1){u.mh=u.hp=Math.round(u.mh*HPM);u.need=Math.round(u.need*NDM);u.ndr=u.need/u.mh}
 u.bk=c.b||0;return u}
function mal(u){return u.blk>0||u.slt>0||u.imm>0||u.dfd>0||u.dft>0||u.rev>0||u.sdd>0||u.brn>0||(u.cur&&u.cur.t>0)}
function cm(u,k){return u.cur&&u.cur.t>0&&u.cur.k==k?.8:1}
function eatk(u){return u.atk*(1+(u.dkb||0)/100)*(1+.05*(u.ak||0)+(has(u,"gbo")?.25*(1-u.hp/u.mh):0))*cm(u,"atk")}
function edef(u){return Math.max(0,u.def-5*(u.dfd||0))*(u.dft>0?.9:1)*(u.jd>0?.5:1)*cm(u,"def")}
function esdf(u){const A=u.side=="p"?B.P:B.E;return cm(u,"sdf")*(u.sdd>0?.8:1)*(u.jd>0?.5:1)*u.sdf*(1+(A.some(a=>a.hp>0&&has(a,"emp"))?.05:0)+(u.sdb>0?.2:0))}
function mkU0(c,side,sh){const H=hs(c.k||c.n),ri=RK.indexOf(c.r),pw=1+ri*.08,ph=H%2==0,th=["Pétale","Flamme","Vague"][c.b||0],
 mh=c.h*12+40,ma=c.a*8+14,sb=c.a*4+10,df=c.h*3+14,T=ph?"p":"s",t2=H%3==0?(ph?"s":"p"):T,nm=(t,l)=>VB[t][l][H%3]+" "+th,ps=[],np=[H%2,1,1,2,2,3,3][ri];
 for(let k=0;ps.length<np;k++){const p=PK[(H+k*5)%PK.length];if(!ps.includes(p))ps.push(p)}
 return{n:c.n,r:c.r,sh:sh?1:0,e:sh?(ALT[c.n]||c.s):c.e,side,mh,hp:mh,atk:ph?ma:sb,spa:ph?sb:ma,def:df+(ph?6:-4),sdf:df+(ph?-4:6),spd:35+(H*7)%45+ri*3,
  mv:[{k:0,t:T,nm:nm(T,0),pw:Math.round(40*pw)},{k:1,t:t2,nm:nm(t2,1),pw:Math.round(70*pw),cd:ri>=2?3:2},{k:2,t:T,nm:nm(T,2),pw:Math.round(120*pw)}],
  ps,cd:0,bcd:0,ch:0,need:Math.round(mh*.8),fx:""}}
function ko(u){if(u.hp<=0&&!u.dead&&has(u,"kzr")&&!u.kzu&&(u.side=="p"?B.P:B.E).filter(z=>z!==u&&z.bk===0).length>=2){u.kzu=1;u.hp=Math.round(u.mh*.3);u.imm=0;u.frz=0;u.brn=0;u.fx="✨ "+u.hp;B.log.push(`✨ ${u.e} ${u.n} revient à la vie avec 30 % de ses PV (${u.hp}) !`);return}if(u.hp<=0&&!u.dead){u.hp=0;u.dead=1;B.log.push(`💀 ${u.n} est K.O.`);(u.side=="p"?B.P:B.E).forEach(v=>{if(v.hp>0&&has(v,"ven")&&!(v.ut>0))v.ch+=30;if(v.hp>0&&v!==u&&has(v,"wsa"))wolGrief(v,u)})}}
/* Affichage des dégâts au-dessus d’un personnage : cumule TOUS les coups reçus pendant la même action (attaques multi-coups, critique bonus…)
   et indique aussi le bouclier absorbé (avant : seul le dernier coup, après absorption du bouclier, était affiché).
   Le cumul repart de zéro dès que le texte affiché a été effacé ou remplacé (début de chaque action). */
function dfx(d,n,ab,cr){const k=d.dfk,s=k&&d.fx===k.t?k:{n:0,ab:0,cr:0,h:[]};s.n+=n;s.ab+=ab;if(cr)s.cr=1;
 /* chaque coup est listé séparément (attaques multi-coups : « −12 −13 −15 » puis le total), au lieu d’un seul chiffre */
 (s.h=s.h||[]).push({n,ab,cr:cr?1:0});
 const one=h=>(h.cr?"💥":"")+(h.n>0?"−"+h.n+(h.ab>0?" 🛡️−"+h.ab:""):h.ab>0?"🛡️−"+h.ab:"🛡️");
 if(s.h.length<2)s.t=(s.cr?"💥":"")+(s.n>0?"−"+s.n+(s.ab>0?" 🛡️−"+s.ab:""):s.ab>0?"🛡️−"+s.ab:"🛡️");
 else s.t=s.h.map(one).join(" ")+"\n= "+(s.n>0?"−"+s.n+(s.ab>0?" 🛡️−"+s.ab:""):s.ab>0?"🛡️−"+s.ab:"🛡️");
 d.fx=s.t;d.dfk=s}
function hit(a,d,mv){
 hit.ab=0;hit.crit=0;hit.dg=0;if(dgc(d)>0&&!(d.rev>0)&&Math.random()<dgc(d)){d.fx="💨";hit.dg=1;return 0}
 let x=mv.pw*(mv.t=="p"?eatk(a):a.spa*cm(a,"spa"))/((mv.t=="p"?edef(d):esdf(d))*(1-(mv.pen||0))+60);
 if(has(a,"rag")&&a.hp<a.mh/2)x*=1.3;
 if(has(a,"aut")&&mal(d))x*=1.1;
 if(has(a,"mit")&&d.boss)x*=1.1;
 if(has(a,"meg")&&mv.t=="s")x*=1+.1*(a.sdm||0);
 x*=hit.bm||1;if(a.blk)x*=.5;if(a.dgt>0)x*=1+(a.dgb||0)/100;
 hit.crit=0;const cc=(mv.crit||0)+((a.side=="p"?B.P:B.E).some(z=>z.hp>0&&has(z,"mit"))?.1:0);if(cc>0&&Math.random()<cc){x*=2;hit.crit=1}
 if(mv.k==0&&has(a,"bru"))x*=1.4;
 if(mv.t=="p"&&has(d,"arm")||mv.t=="s"&&has(d,"voi"))x*=.85;
 if(has(d,"dkp"))x*=1-dkRed(d);
 let n=Math.max(1,Math.round(x*(.9+Math.random()*.2))),ab=0;
 if(d.shd>0){ab=Math.min(Math.round(d.shd),n);d.shd=Math.max(0,d.shd-ab);n-=ab}
 hit.ab=ab;
 if(n>=d.hp&&has(d,"ten")&&!d.tu){d.tu=1;n=Math.max(0,d.hp-1);B.log.push(`${d.e} ${d.n} résiste (Ténacité) !`)}
 d.hp-=n;dfx(d,n,ab,hit.crit);
 /* Darkness : sa jauge d’ultime ne se charge pas pendant « Croisé indestructible » (u.ut>0) */
 if(!(a.ut>0))a.ch+=(n+ab)*(has(a,"cha")?1.5:1);if(!(d.ut>0))d.ch+=(n+ab)*(has(d,"cha")?1.5:1);
 if(has(a,"lic")&&mv.t=="s")a.hp=Math.min(a.mh,a.hp+Math.round(n*.1));
 if(has(a,"vam"))a.hp=Math.min(a.mh,a.hp+Math.round(n*.2));
 if(mv.k==2&&has(d,"mas")){const r=Math.round(n*.15);a.hp-=r;a.fx="−"+r;B.log.push(`🎭 Masque de Vanir renvoie ${r} dégâts à ${a.e} ${a.n}`)}
 if(mv.t=="p"&&has(d,"eps")){const r=Math.round(n*.1);a.hp-=r;a.fx="−"+r}
 if(d.hp>0&&d.hp<d.mh*.2&&!d.fz&&(d.side=="p"?B.P:B.E).some(z=>z.hp>0&&has(z,"for"))){d.fz=1;const hh=Math.round(d.mh*.15);d.hp=Math.min(d.mh,d.hp+hh);B.log.push(`🍀 Déesse de la fortune : ${d.e} ${d.n} est soigné (+${hh})`)}
 if(has(a,"gre"))d.dfd=Math.min(5,(d.dfd||0)+1);
 ko(d);ko(a);return n}
function doAct(u,k,t){const mv=u.mv[k];B.la=null;if(has(u,"meg")&&k!=2&&u.ch>=u.need)u.ovc=1;if(k==1)u.cd=mv.cd;if(k==0&&has(u,"bru"))u.bcd=2;
 if(mv.self)t=u;if(!mv.sup&&!mv.all){const tk=tauntOf(u);if(tk)t=tk}kzQ(u,k,mv.sup||mv.all?null:t);
 if(mv.blind){t.blk=1;t.fx="🌫️";u.vs=mv.vfx;t.va=mv.vfx;if(mv.pre)B.la={u,mv};B.log.push(`${u.e} ${u.n} → ${mv.nm} sur ${t.e} ${t.n} : tous ses coups ratent… mais ${t.n} est aveuglé (dégâts de sa prochaine attaque −50 %)`);if(!mv.pre)sfx("click");return}
 if(mv.sup){const p=[];if(mv.dkadv||mv.dkult){dkSelf(u,k,mv);return}
  if(mv.dgb){const AL=(u.side=="p"?B.P:B.E).filter(x=>x.hp>0);AL.forEach(x=>{x.dgb=mv.dgb;x.dgt=2;x.fx="⚔️+"+mv.dgb+" %";if(mv.vfx)x.va=mv.vfx});p.push("⚔️ dégâts et dégâts spé +"+mv.dgb+" % pendant 2 tours")}
  if(mv.rez){t.hp=Math.round(t.mh*mv.rez/100);t.dead=0;t.shd=0;t.ch=0;t.slt=0;t.imm=0;t.frz=0;t.brn=0;t.rev=0;t.sdd=0;t.dfd=0;t.dft=0;t.jd=0;t.cur=null;t.sdb=0;t.spt=0;u.rzu=1;p.push("✨ ressuscité ("+t.hp+" PV)")}
  if(mv.sh){const g=Math.round(t.mh*mv.sh/100);t.shd=Math.min(t.mh,Math.round((t.shd||0)+g));p.push("🛡️ +"+g)}
  if(mv.sb){t.sdb=2;p.push("🔰 +"+mv.sb+" %")}
  if(mv.heal){const h=Math.min(t.mh-t.hp,Math.round(t.mh*mv.heal/100));t.hp+=h;p.push("💚 +"+h+" PV")}
  if(mv.spb){t.spb=mv.spb;t.spt=2;p.push("⚡ +"+mv.spb+" %")}
  if(mv.ug){const pc=(mv.ugs||[]).includes(t.n)?mv.ugb:mv.ug;if(t.ut>0)p.push("⚡ jauge bloquée (ultime en cours)");else{t.ch=Math.min(t.need,t.ch+Math.round(t.need*pc/100));p.push("⚡ jauge d’ultime +"+pc+" %")}}
   if(k==2)u.ch=0;t.fx=p[0];if(mv.vfx){u.vs=mv.vfx;t.va=mv.vfx;if(mv.pre)B.la={u,mv}}
  B.log.push(`${u.e} ${u.n} → ${mv.nm} sur ${mv.dgb?"toute l’équipe":t.e+" "+t.n} (${p.join(" · ")})`);if(!mv.pre)sfx(k==2?"ult":"click");return}
 if(mv.all){const F=(u.side=="p"?B.E:B.P).filter(x=>x.hp>0);F.forEach(x=>{x.slw=Math.max(x.slt>0?x.slw||0:0,mv.sl);x.slt=2;x.fx="🐌"});if(mv.vfx){u.vs=mv.vfx;F.forEach(x=>{x.va=mv.vfx});if(mv.pre)B.la={u,mv}}B.log.push(`${u.e} ${u.n} → ${mv.nm} (🐌 vitesse −${mv.sl} % sur tous les ennemis)`);sfx("hit");return}
 hit.bm=1+((B.nx&&B.nx[u.side])||0);const bmv=hit.bm;if(B.nx)B.nx[u.side]=0;
 const L=B.log.length,tg=[t];
 if(mv.kn){const F=(u.side=="p"?B.E:B.P).filter(x=>x.hp>0);tg.push(F[Math.random()*F.length|0])}
 if(mv.aoe)(u.side=="p"?B.E:B.P).filter(x=>x.hp>0&&x!=t).sort(()=>Math.random()-.5).slice(0,mv.aoe-1).forEach(x=>tg.push(x));
 let n=0,ab=0,cr=0,dg=0;const sx=[];
 const adj=new Set(),FE=(u.side=="p"?B.E:B.P),mp=mv.adj&&u.ovc?1.5:1;
 if(mv.adj){if(u.ovc)FE.forEach(x=>{if(x.hp>0&&x!=t){tg.push(x);adj.add(x)}});else{const i=FE.indexOf(t);[i-1,i+1].forEach(j=>{const x=FE[j];if(x&&x.hp>0){tg.push(x);adj.add(x)}})}}
 {const tk=tauntOf(u);if(tk){tg.length=0;tg.push(tk);adj.clear()}}
 {const kz=(u.side=="p"?B.E:B.P).find(z=>z.hp>0&&z.pull>0&&has(z,"kzm")),i=kz?tg.findIndex(x=>x.n=="Megumin"):-1;if(i>=0){const m=tg[i];kz.pull=0;kz.atr=1;if(adj.has(m)){adj.delete(m);adj.add(kz)}if(tg.includes(kz))tg.splice(i,1);else tg[i]=kz;B.log.push(`${kz.e} ${kz.n} attire l’attaque visant ${m.n} !`)}}
 const W0=tg.filter(x=>x.hp>0),pwv=mv.wdec?Math.max(mv.wmin||60,mv.pw-mv.wdec*(u.wuse||0)):mv.pw;for(const x of tg){const mm=adj.has(x)?{...mv,pw:pwv*mp/2}:{...mv,pw:pwv*mp};if(mv.dm)mm.pw=isDM(x)?mv.dm[0]:mv.dm[1];if(mv.ib&&x.imm>0)mm.pw*=1+mv.ib;if(mv.rv)x.rev=2;if(mv.st==1)sx.push(stealB(u,x));for(let j=0,H=(u.lh=mv.h2&&Math.random()<mv.h2?2:(mv.hits||1));j<H&&x.hp>0;j++){n+=hit(u,x,mm);ab+=hit.ab||0;cr+=hit.crit||0;dg+=hit.dg||0}
  if(x.hp>0){if(mv.stl)sx.push(kzSteal(u,x,mv.stl));if(mv.sl){x.slw=Math.max(x.slt>0?x.slw||0:0,mv.sl);x.slt=2}if(mv.imm!=null&&Math.random()<mv.imm)x.imm=Math.max(x.imm||0,1);if(mv.fz!=null&&Math.random()<mv.fz){x.imm=Math.max(x.imm||0,Math.random()<.5?1:2);x.frz=1}if(mv.sdd)x.sdd=2;if(mv.brn!=null&&Math.random()<mv.brn)x.brn=2;if(mv.cu){const K=["atk","spa","def","sdf","spd"];let bk=K[0];K.forEach(q=>{if(x[q]>x[bk])bk=q});x.cur={k:bk,t:2}}}}
 if(mv.st==2)(u.side=="p"?B.E:B.P).filter(x=>x.hp>0).forEach(x=>sx.push(stealL(u,x)));
 if(mv.sd)u.dft=1;if(mv.wdec||mv.kheal)wolKill(u,mv,W0.filter(x=>x.hp<=0).length);
 for(const x of tg){if(x.hp>0&&has(x,"dkp")){const h=Math.min(x.mh-x.hp,Math.round(x.mh*.05));if(h>0){x.hp+=h;B.log.push(`💚 ${x.e} ${x.n} (Endurance de croisée) récupère ${h} PV`)}}if(x.ut>0)x.uhc=(x.uhc||0)+1}
 if(u.blk)u.blk=0;B.P.forEach(z=>z.atr=0);B.E.forEach(z=>z.atr=0);
 if(mv.vfx){u.vs=mv.vfx;tg.forEach(x=>{x.va=mv.vfx});if(mv.pre)B.la={u,mv}}
  if(mv.selfimm)u.imm=Math.max(u.imm||0,mv.selfimm);
 if(mv.selfimm&&has(u,"meg")){const kz=(u.side=="p"?B.P:B.E).find(z=>z.hp>0&&has(z,"kzm"));if(kz){u.imm=Math.ceil(u.imm/2);kz.pull=1;B.log.push(`${kz.e} ${kz.n} aide ${u.n} : immobilisation divisée par 2 (${u.imm} tours) et il attirera la prochaine attaque qui la vise`)}}
 if(has(u,"meg")){u.sdm=(u.sdm||0)+1;if(k==2)u.ovc=0}
 if(mv.nxb||(has(u,"tal")&&k==1)){B.nx=B.nx||{p:0,e:0};B.nx[u.side]+=(mv.nxb||0)+(has(u,"tal")&&k==1?.1:0)}
 if(has(u,"exp"))u.ak=Math.min(3,(u.ak||0)+1);
 if(k==2)u.ch=0;B.log.splice(L,0,`${u.e} ${u.n} → ${mv.nm} sur ${tg.map(x=>x.e+" "+x.n).join(", ")} (−${n}${ab?" · 🛡️ −"+ab:""}${cr?" · 💥 critique":""}${dg?" · 💨 esquive":""}${sx.length?" · 🥷 "+sx.join(", "):""}${bmv>1?" · ⬆️ +"+Math.round((bmv-1)*100)+" %":""}${mv.dm?(isDM(t)?" · 😈 démon / mort-vivant : 350 %":" · cible normale : 150 %"):""})`);
 if(!mv.pre)sfx(k==2?"ult":"hit");
 if(!B.E.some(x=>x.hp>0))B.over="p";else if(!B.P.some(x=>x.hp>0))B.over="e";
 if(B.over){sfx(B.over=="p"?"win":"lose");if(B.over=="p")(B.tw?twWin:frWin)()}}
function btAI(u){const dA=(x,k,t)=>k==2?(B.pend=()=>doAct(x,k,t)):doAct(x,k,t);const a=av(u),tg=B.P.filter(x=>x.hp>0);
 const k=a.includes(2)?2:a.includes(1)&&Math.random()<.8?1:a.includes(0)?0:a.includes(1)?1:-1;
 if(k<0){B.log.push(`${u.e} ${u.n} se repose.`);return}
 if(u.mv[k].ug){const m=u.mv[k],al=B.E.filter(x=>x!==u&&x.hp>0),pr=x=>(m.ugs||[]).includes(x.n)?1:0;return dA(u,k,al.sort((p,q)=>pr(q)-pr(p)||q.ch/q.need-p.ch/p.need)[0])}if(u.mv[k].sup){const al=B.E.filter(x=>u.mv[k].rez?x.hp<=0:x.hp>0);return dA(u,k,al.reduce((m,x)=>x.hp/x.mh<m.hp/m.mh?x:m))}
 dA(u,k,Math.random()<.6?tg.reduce((m,x)=>x.hp<m.hp?x:m):tg[Math.random()*tg.length|0])}
function btStart(){const T=S.team.filter(Boolean);if(!T.length)return;sfx("click");
 const P=T.map(t=>applyIt(mkU(POOL.find(c=>c.n==t.n),"p",t.sh),ciOf(t.n))),pl=[...POOL],E=[];
 while(E.length<P.length)E.push(mkU(pl.splice(Math.random()*pl.length|0,1)[0],"e",Math.random()<.001));
 B={P,E,round:1,order:[],cur:null,mv:null,info:null,log:["Le combat commence !"],over:null,res:null};btRun().catch(e=>console.error(e));render()}
async function btRun(){const b=B;
 if(!b.rvd){b.rvd=1;kzInit(b);[...b.P,...b.E].forEach(u=>{if(has(u,"dkp")){u.tnt=1;b.log.push(`📣 ${u.e} ${u.n} attire toutes les attaques ce tour-ci !`)}});const A=[...b.P,...b.E];if(A.some(z=>z.n=="Megumin"))A.forEach(u=>{if(has(u,"riv")){u.mh=Math.round(u.mh*1.2);u.hp=u.mh;for(const q of["atk","spa","def","sdf","spd"])u[q]=Math.round(u[q]*1.2);u.need=Math.round(u.mh*(u.ndr||.8));u.rvb=1;b.log.push(`🔥 Rival : ${u.n} gagne +20 % dans chaque stat !`)}})}
 if(!b.o0){b.o0=1;[...b.P,...b.E].forEach(u=>{u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd}})}
  while(!b.over&&B===b){
  b.order=[...b.P,...b.E].filter(u=>u.hp>0).sort((x,y)=>spd(y)-spd(x)||Math.random()-.5);
  for(const u of b.order){
   if(B!==b||b.over)return;if(u.hp<=0)continue;
   [...b.P,...b.E].forEach(x=>{x.fx="";x.va=x.vs=""});b.cur=u;b.mv=null;b.info=u;u.dft=0;rb();await duoCheck(b);if(B!==b||b.over)return;rb();
   if(u.imm>0){u.imm--;if(u.jd>0)u.jd--;b.log.push(`${u.frz?"❄️":"⛓️"} ${u.e} ${u.n} est ${u.frz?"gelé":"immobilisé"} et passe son tour.`);if(!u.imm&&u.frz){u.frz=0;u.slw=25;u.slt=2}rb();await sl(900);continue}
   if(has(u,"wso")&&!u.wsd&&(u.side=="p"?b.P:b.E).filter(z=>z.hp>0).length==1){u.wsd=1;await wolSolo(u);if(B!==b)return;await sl(900);continue}
    if(u.side=="e"){await sl(800);if(B!==b||b.over)return;if(duoOK(u)){await duoSeq(u);if(B!==b)return}else{btAI(u);if(b.pend){const f=b.pend;b.pend=null;await ultIntro(u,u.mv[2]);if(B!==b)return;f()}const po=await castAnim();if(B!==b)return;rb();po&&po();await kzChain()}}
   else if(av(u).length)await new Promise(r=>{b.res=r;rb()});
   else{b.log.push(`${u.e} ${u.n} ne peut pas agir.`);rb()}
   if(B!==b)return;await sl(900)}
  if(b.over)return;
  for(const u of [...b.P,...b.E]){if(u.hp<=0)continue;wolTick(u);if(u.cd>0)u.cd--;if(u.tnt>0)u.tnt--;dkTick(u);if(u.bcd>0)u.bcd--;if(u.sdb>0)u.sdb--;if(u.dgt>0)u.dgt--;if(u.slt>0)u.slt--;if(u.spt>0)u.spt--;if(u.rev>0)u.rev--;if(u.sdd>0)u.sdd--;if(u.cur&&u.cur.t>0)u.cur.t--;if(has(u,"reg"))u.hp=Math.min(u.mh,u.hp+Math.round(u.mh*.06));if(has(u,"cim"))u.hp=Math.min(u.mh,u.hp+Math.round(u.mh*.05));if(has(u,"aqp"))aquaPas(u);if(u.brn>0){u.brn--;const bd=Math.max(1,Math.round(u.mh*.1));u.hp-=bd;u.fx="🔥−"+bd;b.log.push(`🔥 ${u.e} ${u.n} subit la brûlure (−${bd})`);ko(u)}}
  if(b.round>=EPUI){const pc=Math.min(50,5*(b.round-EPUI+1));for(const u of[...b.P,...b.E])if(u.hp>0){const d=Math.max(1,Math.round(u.mh*pc/100));u.hp-=d;u.fx="⌛−"+d;ko(u)}b.log.push(`⌛ Épuisement : toutes les unités perdent ${pc} % de leurs PV max`)}
   kzTick();chkOver();if(b.over){rb();return}
  b.round++;b.log.push(`— Tour ${b.round} —`)}}
function btDo(i){const b=B;if(!b||!b.res||b.mv==null)return;const t=(b.cur.mv[b.mv].sup?b.P:b.E)[i];if(!t||(b.cur.mv[b.mv].ex&&t===b.cur)||(b.cur.mv[b.mv].rez?t.hp>0:t.hp<=0))return;
 const u=b.cur,k=b.mv,r=b.res;b.mv=null;b.res=null;
 const go=()=>{if(B!==b)return;doAct(u,k,t);
  if(b.la)castAnim().then(async po=>{if(B===b){rb();po&&po()}await kzChain();r()});else{rb();kzChain().then(r)}};
 if(k==2)ultIntro(u,u.mv[2]).then(go);else go()}
function btMove(k){const b=B;if(!b||!b.res||b.over)return;if(b.mv===k){sfx("click");b.mv=null;rb();return}/* re-cliquer sur l’attaque choisie = la désélectionner */
 if(!av(b.cur).includes(k))return;sfx("click");b.mv=k;
 const mm=b.cur.mv[k];if(mm.self){btDo(b.P.indexOf(b.cur));return}if(!mm.sup&&!mm.all){const tk=tauntOf(b.cur);if(tk){btDo(b.E.indexOf(tk));return}}
 const al=(mm.sup?b.P:b.E).map((u,i)=>(mm.rez?u.hp<=0:u.hp>0)&&!(mm.ex&&u===b.cur)?i:-1).filter(i=>i>=0);if(al.length==1||b.cur.mv[k].all||b.cur.mv[k].wall)btDo(al[0]);else rb()}

/* ===== Duo explosif (Yunyun + Megumin) ===== */
function duoPair(u){const A=u.side=="p"?B.P:B.E,y=A.find(z=>z.n=="Yunyun"&&has(z,"duo")),m=A.find(z=>z.n=="Megumin"&&has(z,"meg"));return y&&m?{y,m}:null}
async function duoCheck(b){for(const side of["p","e"]){const A=side=="p"?b.P:b.E;if(!A.length)continue;b.duo=b.duo||{};if(b.duo[side])continue;
  const pr=duoPair(A[0]);if(!pr)continue;const{y,m}=pr;if(y.hp<=0||m.hp<=0||y.ch<y.need||m.ch<m.need)continue;
  b.duo[side]={rd:b.round,used:0};b.log.push(`💞 ${y.n} et ${m.n} sont à leur apogée : le Duo explosif s’éveille !`);
  duoPre();y.duoAn=m.duoAn=1;rb();sfx("ult");await sl(1000);if(B!==b)return;
  y.duoArt=m.duoArt=1;y.duoAn=m.duoAn=2;rb();await sl(900);
  y.duoAn=m.duoAn=0;if(B===b)rb()}}
function duoOK(u){if(!B||B.over||!u||(!has(u,"duo")&&!has(u,"meg")))return false;const pr=duoPair(u),d=B.duo&&B.duo[u.side];
  return !!(pr&&d&&!d.used&&B.round>d.rd&&pr.y.hp>0&&pr.m.hp>0&&!(pr.y.imm>0)&&!(pr.m.imm>0)&&(u==pr.y||u==pr.m))}
function duoVideo(){return new Promise(res=>{let o=document.getElementById("duov");if(o)o.remove();
  if(!window.DUOURL){window.DUOURL="assets/video/duo_hd.mp4"}
  o=document.createElement("div");o.id="duov";o.innerHTML=`<video src="${window.DUOURL}" playsinline autoplay preload="auto"></video><button>Passer ⏭</button>`;document.body.appendChild(o);
  fsOn();try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock("landscape").catch(()=>{})}catch(e){}
  const v=o.querySelector("video");try{v.volume=FXV*VOLV}catch(e){}let done=0;const end=()=>{if(done)return;done=1;try{v.pause()}catch(e){}o.remove();res()};
  v.onended=end;v.onerror=end;o.querySelector("button").onclick=end;
  const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;v.play().catch(end)})})}
function duoAct(u){const{y,m}=duoPair(u),F=(u.side=="p"?B.E:B.P).filter(x=>x.hp>0);B.duo[u.side].used=1;m.vs="boom";y.vs="saber";F.forEach(x=>x.va="boom");
  hit.bm=1;let n=0,ab=0;const mv={k:3,t:"s",nm:"Attaque jointe",pw:480};
  for(const x of F){n+=hit(m,x,mv);ab+=hit.ab||0;if(x.hp>0)x.ch=Math.max(0,x.ch-.15*x.need)}
  m.sdm=(m.sdm||0)+1;
  for(const z of[y,m]){if(z.hp>0){z.imm=Math.max(z.imm||0,2);z.jd=2}}
  B.log.push(`💞 ${y.n} et ${m.n} → Attaque jointe sur tous les ennemis (−${n}${ab?" · 🛡️ −"+ab:""} · ⚡ jauge d’ultime −15 %)`);
  B.log.push(`⛓️ ${y.n} et ${m.n} sont immobilisées 2 tours (défense et déf. spé −50 %)`);
  sfx("ult");
  if(!B.E.some(x=>x.hp>0))B.over="p";else if(!B.P.some(x=>x.hp>0))B.over="e";
  if(B.over){sfx(B.over=="p"?"win":"lose");if(B.over=="p")(B.tw?twWin:frWin)()}}
async function btDuo(){const b=B;if(!b||!b.res||b.over||!duoOK(b.cur))return;fsOn();sfx("click");
  const u=b.cur,r=b.res;b.res=null;b.mv=null;rb();
  await duoSeq(u);if(B!==b)return;
  r()}

/* ===== Animations d'attaque de Megumin ===== */
const uEl=x=>{const A=x.side=="p"?B.P:B.E;return document.querySelector(`[data-u="${x.side}${A.indexOf(x)}"]`)};
const ctr=e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}};
function sfxSwing(){noise(0,.22,.12);tone(260,0,.26,"sine",.05,820)}
function sfxThwack(){tone(520,0,.07,"triangle",.22,240);tone(160,0,.12,"square",.16,55);noise(0,.1,.3)}
async function castAnim(){const la=B&&B.la;if(!la)return null;B.la=null;const b=B;let po=null;
 try{const v=la.mv.vfx;if(v=="staff")po=await staffAnim(la.u);else if(v=="bomb")await bombAnim(la.u);else if(v=="fire")await fireAnim(la.u);else if(v=="bolt")await boltAnim(la.u);else if(v=="saber")await saberAnim(la.u);else if(v=="boom")await boomAnim(la.u);else if(NV[v])await NV[v](la.u,v)}catch(e){console.error(e)}
 return B===b?po:null}
async function staffAnim(u){const L=u.side=="p"?B.E:B.P,t=L.find(x=>x.va=="staff"),a=uEl(u),e=t&&uEl(t);if(!a||!e){sfxThwack();return null}
 const A=ctr(a),T=ctr(e),dx=T.x-A.x,d0=T.y-A.y,dy=d0-Math.sign(d0||1)*A.h*.62,bk=`translate(${-dx*.06}px,${-dy*.06}px) rotate(-5deg) scale(1.03)`,hitT=`translate(${dx}px,${dy}px) rotate(6deg) scale(1.1)`;
 a.style.zIndex=10;
 a.animate([{transform:"none"},{transform:bk}],{duration:170,easing:"ease-out",fill:"forwards"});sfxSwing();await sl(170);
 a.animate([{transform:bk},{transform:hitT}],{duration:300,easing:"cubic-bezier(.5,0,.9,.4)",fill:"forwards"});await sl(300);
 sfxThwack();await sl(110);
 return()=>{const n=uEl(u);if(!n)return;n.style.zIndex=10;const an=n.animate([{transform:hitT},{transform:"none"}],{duration:450,easing:"ease-out"});an.onfinish=()=>{n.style.zIndex=""}}}
async function bombAnim(u){const L=u.side=="p"?B.E:B.P,ts=L.filter(x=>x.va=="bomb"),a=uEl(u);if(!a||!ts.length)return;
 const A=ctr(a),sg=u.side=="p"?-1:1;sfxSwing();a.animate([{transform:"none"},{transform:`translateY(${8*sg}px) scale(1.06)`},{transform:"none"}],{duration:260});
 const fl=ts.map((t,i)=>{const e=uEl(t);if(!e)return null;const T=ctr(e),f=document.createElement("div");f.className="flask";f.textContent="⚗️";document.body.appendChild(f);
  const mx=(A.x+T.x)/2,my=Math.min(A.y,T.y)-90,P=(x,y,r,s)=>`translate(${x-14}px,${y-14}px) rotate(${r}deg) scale(${s})`;
  f.animate([{transform:P(A.x,A.y,0,.8)},{transform:P(mx,my,300,1.2),offset:.5},{transform:P(T.x,T.y,640,1)}],{duration:650,delay:i*140,easing:"ease-in-out",fill:"both"});return f}).filter(Boolean);
 await sl(650+(ts.length-1)*140);fl.forEach(f=>f.remove());noise(0,.5,.4);tone(95,0,.5,"sawtooth",.16,30)}
function megCastHTML(){
 const K=[.9,.72,.58,.5,.58,.72,1],Y=[-.6,-.445,-.31,-.195,-.083,.07,.32],SP=[5,4,3.2,2.6,3.2,4,5.5];
 const P=(a,r)=>{const t=a*Math.PI/180;return(100+r*Math.cos(t)).toFixed(1)+" "+(100+r*Math.sin(t)).toFixed(1)};
 const blades=Array.from({length:10},(_,i)=>{const a=i*36;return `<path d="M100 100 Q${P(a-28,52)} ${P(a,88)} A88 88 0 0 1 ${P(a+36,88)} Q${P(a+8,52)} 100 100Z" fill="#b8140a" fill-opacity=".55" stroke="#ffb02e" stroke-width="1.6"/>`}).join("");
 const spokes=Array.from({length:12},(_,i)=>`<line x1="${P(i*30,40).split(" ")[0]}" y1="${P(i*30,40).split(" ")[1]}" x2="${P(i*30,86).split(" ")[0]}" y2="${P(i*30,86).split(" ")[1]}" stroke="#ffd23a" stroke-width="1.6"/>`).join("");
 const disc=i=>`<svg viewBox="0 0 200 200" fill="none"><circle cx="100" cy="100" r="95" stroke="#ff6a1a" stroke-opacity=".28" stroke-width="11"/><circle cx="100" cy="100" r="95" stroke="#ffd96a" stroke-width="2.4"/><circle cx="100" cy="100" r="90" fill="#8a0c06" fill-opacity=".35" stroke="#ff7a1a" stroke-width="1.6"/>${i==0||i==6?blades:`<circle cx="100" cy="100" r="62" stroke="#ffb02e" stroke-width="2"/>${spokes}`}<circle cx="100" cy="100" r="34" stroke="#ffcf4a" stroke-width="2.2"/><circle cx="100" cy="100" r="14" fill="#ffd96a" fill-opacity=".55"/></svg>`;
 const ds=K.map((k,i)=>`<div class="mdw" style="--k:${k};--y:${Y[i]};--t:${(.1+(6-i)*.2).toFixed(2)}s;--sp:${SP[i]}s;--dr:${i%2?"reverse":"normal"}">${disc(i)}</div>`).join("");
 return `<div class="mgbm"></div>${ds}<div class="mgf"></div>`}
async function boomAnim(u){const d=document.createElement("div");d.id="mcw";d.innerHTML=megCastHTML();document.body.appendChild(d);
 tone(70,0,1.3,"sawtooth",.07,150);tone(120,.3,1,"sine",.05,420);[.5,.8,1.05].forEach(x=>tone(60,x,.2,"sine",.2,40));tone(110,2.2,.3,"sawtooth",.1,600);
 noise(2.4,.7,.4);tone(55,2.4,2,"sawtooth",.15,28);[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,2.5+i*.08,.6,"triangle",.09));
 await sl(3000);d.remove()}

function stfx(x){let h="";
 if(x.imm>0)h+=`<var class="sf ${x.frz?"sf-frz":"sf-imm"}"></var>`;
 if(x.brn>0)h+=`<var class="sf sf-brn"></var>`;
 if(x.slt>0)h+=`<var class="sf sf-slo"><b>🐌</b></var>`;
 if(x.rev>0)h+=`<var class="sf sf-rev">👁️</var>`;
 if(x.cur&&x.cur.t>0)h+=`<var class="sf sf-cur">☠️</var>`;
 if(x.sdd>0||x.dfd>0||x.dft>0||x.jd>0)h+=`<var class="sf sf-dfd">🛡️</var>`;
 if(x.shd>0)h+=`<var class="sf sf-shd"></var>`;if(x.blk)h+=`<var class="sf sf-blk">🌫️</var>`;
 if(x.spt>0)h+=`<var class="sf sf-spd"></var>`;if(x.dgt>0)h+=`<var class="sf sf-atb">⚔️</var>`;
 return h}
/* ===== Animations d'attaque de Yunyun ===== */
const P2=(x,y,s,r)=>`translate(${x}px,${y}px) scale(${s})${r!=null?` rotate(${r}deg)`:""}`;
async function fireAnim(u){const L=u.side=="p"?B.E:B.P,t=L.find(x=>x.va=="fire"),a=uEl(u),e=t&&uEl(t);if(!a||!e)return;
 const A=ctr(a),T=ctr(e),sg=u.side=="p"?-1:1,f=document.createElement("div");f.className="fball";document.body.appendChild(f);const hy=A.y+sg*A.h*.35;
 tone(200,0,.3,"sawtooth",.06,700);
 f.animate([{transform:P2(A.x,A.y,.1),opacity:.6},{transform:P2(A.x,hy,1.1),opacity:1}],{duration:300,easing:"ease-out",fill:"forwards"});
 a.animate([{filter:"none"},{filter:"brightness(1.5) drop-shadow(0 0 8px #ff7a2f)"},{filter:"none"}],{duration:300});
 await sl(300);sfxSwing();
 f.animate([{transform:P2(A.x,hy,1.1)},{transform:P2(T.x,T.y,1.4)}],{duration:280,easing:"ease-in",fill:"forwards"});await sl(280);
 f.remove();noise(0,.3,.3);tone(140,0,.25,"sawtooth",.12,50)}
function zig(A,T,n,amp){const dx=T.x-A.x,dy=T.y-A.y,l=Math.hypot(dx,dy)||1,px=-dy/l,py=dx/l,pts=[[A.x,A.y]];
 for(let i=1;i<n;i++){const k=i/n,o=(Math.random()*2-1)*amp;pts.push([A.x+dx*k+px*o,A.y+dy*k+py*o])}pts.push([T.x,T.y]);return pts}
async function boltAnim(u){const L=u.side=="p"?B.E:B.P,t=L.find(x=>x.va=="bolt"),a=uEl(u),e=t&&uEl(t);if(!a||!e)return;
 const A=ctr(a),T=ctr(e),f=document.createElement("div");f.className="zball";document.body.appendChild(f);
 f.animate([{transform:P2(A.x,A.y,.2)},{transform:P2(A.x,A.y,1)}],{duration:200,fill:"forwards"});
 a.animate([{filter:"none"},{filter:"brightness(1.7) drop-shadow(0 0 8px #ffe84a)"},{filter:"none"}],{duration:220});
 [0,.06,.12,.17].forEach(d=>tone(1500+Math.random()*900,d,.05,"square",.05));
 await sl(220);f.remove();
 tone(2200,0,.22,"sawtooth",.1,160);noise(0,.25,.35);
 const sv=document.createElement("div");sv.className="zsvg";document.body.appendChild(sv);
 for(let i=0;i<4;i++){const pts=zig(A,T,9,14),br=zig(pts[4]?{x:pts[4][0],y:pts[4][1]}:A,{x:T.x+(Math.random()*80-40),y:T.y+(Math.random()*40-20)},4,8),pl=q=>q.map(z=>z.join(",")).join(" ");
  sv.innerHTML=`<svg width="100%" height="100%"><polyline points="${pl(pts)}" fill="none" stroke="#ffe84a" stroke-opacity=".55" stroke-width="9" stroke-linejoin="round"/><polyline points="${pl(pts)}" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><polyline points="${pl(br)}" fill="none" stroke="#fff" stroke-width="2"/></svg>`;
  await sl(i%2?45:80)}
 sv.remove()}
async function saberAnim(u){const L=u.side=="p"?B.E:B.P,ts=L.filter(x=>x.va=="saber").map(uEl).filter(Boolean),a=uEl(u);if(!a||!ts.length)return;
 const A=ctr(a),Ts=ts.map(ctr),C={x:Ts.reduce((m,q)=>m+q.x,0)/Ts.length,y:Ts.reduce((m,q)=>m+q.y,0)/Ts.length},ang=Math.atan2(C.y-A.y,C.x-A.x)*180/Math.PI+90,d={x:C.x-A.x,y:C.y-A.y};
 const sw=document.createElement("div");sw.className="gsword";sw.innerHTML=`<svg viewBox="0 0 60 300"><defs><linearGradient id="gb" x1="0" x2="1"><stop offset="0" stop-color="#8ad0ff"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#8ad0ff"/></linearGradient></defs><path d="M30 0 L43 46 L41 208 L19 208 L17 46Z" fill="url(#gb)" stroke="#fff" stroke-width="1.5"/><path d="M30 14 L30 200" stroke="#6ab4ff" stroke-width="3"/><rect x="2" y="208" width="56" height="12" rx="5" fill="#ffd34a" stroke="#fff6b0"/><rect x="25" y="220" width="10" height="46" fill="#a64bff"/><circle cx="30" cy="274" r="11" fill="#ffd34a" stroke="#fff6b0"/></svg>`;document.body.appendChild(sw);
 a.animate([{filter:"none"},{filter:"brightness(1.6) drop-shadow(0 0 10px #8ad0ff)"},{filter:"none"}],{duration:380});
 tone(300,0,.4,"sawtooth",.08,1200);
 sw.animate([{transform:P2(A.x,A.y,.1,ang),opacity:0},{transform:P2(A.x,A.y,.6,ang),opacity:1}],{duration:380,easing:"ease-out",fill:"forwards"});await sl(380);
 sfxSwing();sw.animate([{transform:P2(A.x,A.y,.6,ang)},{transform:P2(C.x,C.y,1.9,ang)}],{duration:380,easing:"cubic-bezier(.6,0,.9,.5)",fill:"forwards"});await sl(380);
 const k=1/Math.hypot(d.x,d.y);sw.animate([{transform:P2(C.x,C.y,1.9,ang),opacity:1},{transform:P2(C.x+d.x*k*160,C.y+d.y*k*160,2.2,ang),opacity:0}],{duration:260,fill:"forwards"});
 const sl2=document.createElement("div");sl2.className="gslash";document.body.appendChild(sl2);
 sl2.animate([{transform:P2(C.x,C.y,.05,-28),opacity:1},{transform:P2(C.x,C.y,1,-28),opacity:1,offset:.45},{transform:P2(C.x,C.y,1.05,-28),opacity:0}],{duration:420,fill:"forwards"});
 noise(0,.5,.4);tone(900,0,.3,"square",.1,200);
 const fl=document.createElement("div");fl.className="scrfx";fl.style.background="radial-gradient(circle,#fff 0,rgba(140,200,255,.6) 45%,transparent 75%)";fl.style.animationDuration=".6s";document.body.appendChild(fl);
 await sl(420);sw.remove();sl2.remove();fl.remove()}
function btPass(){const b=B;if(!b||!b.res)return;if(has(b.cur,"meg")&&b.cur.ch>=b.cur.need)b.cur.ovc=1;b.log.push(`${b.cur.e} ${b.cur.n} passe son tour.`);const r=b.res;b.res=null;b.mv=null;rb();r()}
function btU(s,i){const b=B;if(!b)return;const u=(s=="p"?b.P:b.E)[i];if(b.mv!=null&&b.res&&(b.cur.mv[b.mv].rez?u.hp<=0:u.hp>0)&&(s=="p")==!!b.cur.mv[b.mv].sup)return btDo(i);b.info=u;rb();fiche(u)}
function btI(s,i){const b=B;if(!b)return;const u=(s=="p"?b.P:b.E)[i];b.info=u;rb();fiche(u)}
function btAb(){const b=B;if(!b||b.over)return;b.over="e";b.log.push("🏳️ Tu abandonnes.");sfx("lose");rb()}
function btReset(){sfx("click");B=null;rb()}
/* ===================== TOURS DE COMBAT =====================
 Pour AJOUTER une tour : ajoute un objet dans TOWERS.
 Pour AJOUTER des étages : augmente "floors" (et ajoute éventuellement un boss dans "over").
 - rar : rareté des adversaires par étage (le dernier est réutilisé si on dépasse la liste)
 - cnt : nombre d'adversaires par étage (le dernier est réutilisé si on dépasse la liste)
 - base/step : puissance des adversaires = base + step × (étage-1)
 - rw : diamants par étage (première victoire uniquement)
 - over : réglages spéciaux d'un étage précis (boss, récompense, nb d'adversaires, carte imposée…) */

/* ===== Darkness : passif, provocation, tour de croisée ===== */
PS.dkp=["Endurance de croisée","Réduit de 25 % chaque attaque subie (non cumulable avec ses propres réductions de dégâts). Chaque attaque subie la soigne de 5 % de ses PV max. Au premier tour, attire toutes les attaques ennemies sur elle"];
KITS["Darkness"]={mh:100,atk:45,spa:15,def:100,sdf:85,spd:15,ps:["dkp"],mv:[
 {k:0,t:"p",nm:"Attaque aveugle",blind:1,pw:0,vfx:"dkblind",pre:1,ds:"Inflige 0 dégât, mais réduit de 50 % les dégâts de la prochaine attaque de la cible"},
 {k:1,t:"p",nm:"Je dois encaisser les attaques !",cd:3,sup:1,self:1,dkadv:1,vfx:"dkadv",pre:1,ds:"Pendant 2 tours : réduit de 80 % les dégâts subis et gagne un bouclier de 10 % de ses PV max à la fin de chaque tour"},
 {k:2,t:"p",nm:"Croisé indestructible",sup:1,self:1,dkult:1,vfx:"dkult",pre:1,ds:"Pendant 2 tours, attire toutes les attaques ennemies sur elle. 1er tour : réduit de 80 % les dégâts subis. 2e tour : réduit de seulement 30 % les dégâts subis mais gagne un bouclier de 50 % de ses PV max. À la fin de l’ultime, le bouclier de l’ultime disparaît et, si elle est encore en vie, l’allié ayant la plus haute attaque gagne +10 % d’attaque pendant 2 tours pour chaque attaque reçue pendant l’ultime"}]};
function tauntOf(u){const F=(u.side=="p"?B.E:B.P).filter(x=>x.hp>0&&(x.tnt>0||x.ut>0));return F[0]||null}
function dkRed(d){return Math.max(.25,d.adv>0?.8:0,d.ut>0?(d.ut>=2?.8:.3):0)}
function dkSelf(u,k,mv){
 if(mv.dkadv){u.adv=2;u.advf=1;u.fx="🟡 −80 %";B.log.push(`🟡 ${u.e} ${u.n} → ${mv.nm} (dégâts subis −80 % et +10 % de bouclier par tour pendant 2 tours)`)}
 else{u.ut=2;u.utf=1;u.uhc=0;u.fx="📣 Provocation";B.log.push(`📣 ${u.e} ${u.n} → ${mv.nm} : toutes les attaques ennemies sont attirées sur elle pendant 2 tours (1er tour : −80 % de dégâts subis)`);u.ch=0}
 u.vs=mv.vfx;u.va=mv.vfx;if(mv.pre)B.la={u,mv};if(!mv.pre)sfx(k==2?"ult":"click")}
function dkTick(u){
 if(u.dkbt>0){if(u.dkbf)u.dkbf=0;else{u.dkbt--;if(u.dkbt==0){u.dkb=0;B.log.push(`⚔️ ${u.e} ${u.n} : fin du bonus d’attaque du Croisé indestructible`)}}}
 if(u.adv>0){if(u.advf)u.advf=0;else{const g=Math.round(u.mh*.1);u.shd=Math.min(u.mh,Math.round((u.shd||0)+g));u.fx="🛡️+"+g;u.adv--;B.log.push(`🟡 ${u.e} ${u.n} gagne ${g} de bouclier (Je dois encaisser les attaques !)`)}}
 if(u.ut>0){if(u.utf)u.utf=0;else{u.ut--;
  if(u.ut==1){const b0=u.shd||0;u.shd=Math.min(u.mh,Math.round(b0+u.mh*.5));const g=Math.round(u.shd-b0);u.ush=g;u.fx="🛡️+"+g;B.log.push(`🔰 ${u.e} ${u.n} : 2e tour du Croisé indestructible (dégâts subis −30 %, bouclier +${g})`)}
  else if(u.ut==0){const n=u.uhc||0;u.uhc=0;
   if(u.ush>0&&u.hp>0){const lost=Math.min(u.shd||0,u.ush);u.shd=Math.max(0,(u.shd||0)-u.ush);u.fx="🛡️−"+lost;B.log.push(`🛡️ ${u.e} ${u.n} : le bouclier du Croisé indestructible disparaît (−${lost})`)}u.ush=0;
   if(u.hp>0&&n>0){const AL=(u.side=="p"?B.P:B.E).filter(x=>x!=u&&x.hp>0);
    if(AL.length){const al=AL.reduce((m,x)=>x.atk>m.atk?x:m);al.dkb=(al.dkb||0)+10*n;al.dkbt=2;al.dkbf=1;al.fx="⚔️+"+10*n+" %";B.log.push(`⚔️ ${u.e} ${u.n} a encaissé ${n} attaque${n>1?"s":""} : ${al.e} ${al.n} gagne +${10*n} % d’attaque pendant 2 tours`)}
    else B.log.push(`${u.e} ${u.n} a encaissé ${n} attaque${n>1?"s":""}, mais n’a aucun allié à renforcer`)}
   else B.log.push(`${u.e} ${u.n} : fin du Croisé indestructible`)}}}}
const DKS=96;
function dkPos(){if(!B)return;const sl=document.querySelector(".dkslot");if(!sl)return;const r=sl.getBoundingClientRect();
 const L=dkList();L.forEach((u,i)=>{const e=uEl(u);if(!e)return;const R=ctr(e);
  e.style.translate=`${Math.round((r.left+r.right)/2-R.x+dkOff(i,L.length,R.w))}px ${Math.round((r.top+r.bottom)/2-R.y)}px`;e.style.zIndex=8})}
/* plusieurs « Croisé indestructible » actifs en même temps : les cartes se rangent côte à côte dans l’emplacement au lieu de se superposer */
function dkList(){return B?[...B.P,...B.E].filter(u=>u.hp>0&&u.ut>0):[]}
function dkOff(i,n,w){return(i-(n-1)/2)*((w||DKS)+8)}

/* ===== Wolbach : passifs, compétences, animations (violet sombre) ===== */
PS.wlu=["Lune écarlate","Régénère automatiquement 10 % de son ultime à chaque tour"];
PS.wsa=["Deuil lunaire","Chaque fois qu’un allié meurt, elle se soigne de 20 % de ses PV max"];
PS.wso=["Dernière lune","Quand elle est seule sur le terrain, elle utilise automatiquement son attaque avancée (une seule fois), puis toutes ses stats augmentent de 15 %"];
const WOLU=p=>`Inflige ${p} % de l’attaque spéciale à 1 ennemi${p==500?"":" (500 % à la 1re utilisation)"}. Perd 100 % de dégâts à chaque utilisation (minimum 100 %). Si l’ennemi meurt, elle récupère 85 % de son ultime au tour suivant`;
KITS["Wolbach"]={mh:100,atk:70,spa:120,def:65,sdf:110,spd:85,ps:["wlu","wsa","wso"],mv:[
 {k:0,t:"p",nm:"Freeze gust",pw:66,sl:10,fz:.3,vfx:"wfrz",pre:1,ds:"Inflige 110 % de l’attaque, réduit la vitesse de la cible de 10 % et a 30 % de chances de la geler"},
 {k:1,t:"s",nm:"Inferno",pw:114,cd:2,aoe:9,wall:1,kheal:20,vfx:"winf",pre:1,ds:"Inflige 190 % de l’attaque spéciale à tous les ennemis. Chaque ennemi tué la soigne de 20 % de ses PV actuels (pas de ses PV max)"},
 {k:2,t:"s",nm:"Explosion divine",pw:300,wdec:60,wmin:60,kult:85,vfx:"wdiv",pre:1,ds:WOLU(500)}]};
function wolDs(u){const m=u.mv[2];if(!m||!m.wdec)return;m.ds=WOLU(Math.round(Math.max(m.wmin||60,m.pw-m.wdec*(u.wuse||0))/.6))}
function wolKill(u,mv,KL){
 if(mv.wdec){u.wuse=(u.wuse||0)+1;wolDs(u)}
 if(!KL||u.hp<=0)return;
 if(mv.kheal){let t=0;for(let i=0;i<KL;i++){const h=Math.min(u.mh-u.hp,Math.round(u.hp*mv.kheal/100));u.hp+=h;t+=h}
  if(t>0){u.fx="💚+"+t;B.log.push(`${u.e} ${u.n} dévore ${KL>1?KL+" ennemis":"un ennemi"} et se soigne de ${t} PV`)}}
 if(mv.kult){u.krc=1;B.log.push(`💥 ${u.e} ${u.n} anéantit sa cible : elle récupérera ${mv.kult} % de son ultime au prochain tour`)}}
function wolTick(u){
 if(u.krc){u.krc=0;u.ch=Math.min(u.need,u.ch+Math.round(u.need*.85));B.log.push(`${u.e} ${u.n} récupère 85 % de son ultime`)}
 if(has(u,"wlu"))u.ch=Math.min(u.need,u.ch+Math.round(u.need*.1))}
function wolGrief(v,u){const h=Math.min(v.mh-v.hp,Math.round(v.mh*.2));if(h>0){v.hp+=h;v.fx="💚+"+h;B.log.push(`${v.e} ${v.n} (${PS.wsa[0]}) : ${u.n} est tombé, elle se soigne de ${h} PV`)}}
async function wolSolo(u){const b=B,E=(u.side=="p"?b.E:b.P).filter(x=>x.hp>0);
 b.log.push(`${u.e} ${u.n} est seule sur le terrain : ${PS.wso[0]} !`);rb();
 if(E.length){u.cd=0;doAct(u,1,E[0]);const po=await castAnim();if(B!==b)return;rb();po&&po()}
 if(u.hp>0){const oh=u.mh;["mh","atk","spa","def","sdf","spd"].forEach(q=>{u[q]=Math.round(u[q]*1.15)});u.hp=Math.min(u.mh,u.hp+(u.mh-oh));u.need=Math.round(u.mh*(u.ndr||.8));u.ch=Math.min(u.ch,u.need);
  if(u.o)["atk","spa","def","sdf","spd"].forEach(q=>{u.o[q]=u[q]});(u.pb=u.pb||[]).push("🌑 Dernière lune : toutes les stats +15 %");
  u.fx="⬆️ +15 %";b.log.push(`${u.e} ${u.n} : toutes ses stats augmentent de 15 %`)}
 rb()}
