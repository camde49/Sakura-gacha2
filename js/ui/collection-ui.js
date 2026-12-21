/*
 * Interface de collection, boutique, équipe et gestion des cartes/objets.
 * Chargé après game.js : ses handlers utilisent les fonctions et l'état du moteur.
 * Conserver l'ordre du manifeste ; les déclarations globales restent compatibles
 * avec les scripts historiques qui appellent ces handlers après le démarrage.
 */
function colTabs(){const b=(k,t)=>`<button class="${COLT==k?"on":""}" onclick="colT('${k}')">${t}</button>`;const inv=COLT=="item"||COLT=="res"||COLT=="eqp";return `<div class="tabs">${b("card","🃏 Cartes")}<button class="${inv?"on":""}" onclick="colT('item')">🎒 Inventaire</button></div>`}
/* sous-parties de l'Inventaire : Objets · Ressources (ressources : js/items/black-market.js) */
function invSub(){const b=(k,t)=>`<button class="${COLT==k?"on":""}" onclick="colT('${k}')">${t}</button>`;return `<div class="tabs sub">${b("item","🧰 Objets")}${b("res","💰 Ressources")}${b("eqp","🛡️ Équipements")}</div>`}
function colT(k){sfx("click");COLT=k;render()}
function itemsHTML(){const l=ITEMS.filter(it=>(S.it[it.id]||0)>0).sort(itSort),n=l.reduce((a,it)=>a+S.it[it.id],0);
 return `<h3>Inventaire · Objets (${n})</h3>${colTabs()}${invSub()}`+(l.length?`<div class="itg">${l.map(it=>`<div class="itc ${itR(it)}" ${itS(it)} onclick="io('${it.id}')">${itB(it)}<i>${it.e}</i><b>${it.name}</b><span>${itD(it)}</span><small>×${S.it[it.id]} · équipé ×${itEq(it.id)}</small></div>`).join("")}</div><p class="hint">Équipe-les sur tes cartes depuis la Collection : touche une carte, puis une case 🎒 (valable dans tous les modes).</p>`
 :`<div class="shempty"><span>🧰</span>Tu n’as encore aucun objet.<br>Achète-en dans Shop → 🧰 Objets !</div>`)}
function io(id){const it=itOf(id);if(!it)return;sfx("click");
 const on=Object.keys(S.ci||{}).filter(n=>(S.ci[n]||[]).includes(id));
 box().innerHTML=`<div class="mb pm"><div class="itbig">${it.e}</div><h2>${it.name}</h2><p><span class="irb big ${itR(it)}" ${itS(it)}>${itR(it)}</span></p><p>${itD(it)}</p><p class="hint">Puissance totale : +${itP(it)} %</p><p class="hint">Possédé ×${S.it[id]||0} · libre ×${itFree(id)}</p><p class="hint">${on.length?"Équipé sur : "+on.join(", "):"Équipé sur aucune carte"}</p><div class="fl"><button onclick="cm2();COLT='card';tab('col')">🃏 Aller à la Collection</button><button onclick="cm2()">Fermer</button></div></div>`}
function teamHTML(){
 const T=S.team,cs=T.map(t=>t&&POOL.find(c=>c.n==t.n));
 return `<h3>Ton équipe</h3><div class="team">${T.map((t,i)=>cs[i]?`<div class="tm"><div onclick="pk2(${i})">${kard({...cs[i],sh:t.sh},0,"")}</div><div class="its">${ciOf(t.n).map(id=>{const it=id&&itOf(id);return `<span class="is${it?" on":""}">${it?it.e:"·"}</span>`}).join("")}</div></div>`:`<div class="slot" onclick="pk2(${i})">＋</div>`).join("")}</div><p class="hint">Touche un emplacement pour choisir une carte (4 maximum) · les objets 🎒 s’équipent depuis la Collection (touche une carte) et servent dans tous les modes.</p>`}

const EMV={N:1,R:3,SR:10,SSR:40,UR:150,LR:600,SEC:1500,Special:2500},emP=(c,sh)=>EMV[c.r]*(sh?5:1);
let CONF=0,SMSG="";
const cnt=(n,sh)=>sh?(S.sh[n]||0):Math.max(0,(S.col[n]||0)-(S.sh[n]||0));
function doSell(c,sh,q){if(q<=0||q>cnt(c.n,sh))return 0;const g=emP(c,sh)*q;
 S.col[c.n]-=q;if(sh)S.sh[c.n]-=q;if(S.col[c.n]<=0)delete S.col[c.n];if(S.sh[c.n]<=0)delete S.sh[c.n];
 if(!cnt(c.n,sh))S.team=S.team.map(t=>t&&t.n==c.n&&!!t.sh==!!sh?null:t);
 S.em=(S.em||0)+g;return g}
function coin(){tone(1250,0,.08,"triangle",.1);tone(1700,.07,.14,"triangle",.1)}
function sellN(q){const c=SEL,sh=!!c.sh,n=cnt(c.n,sh),k=q=="d"?n-1:q;if(k<=0)return;
 if(k>=n&&!CONF){CONF=1;SMSG="";return md()}
 const g=doSell(c,sh,k);CONF=0;SMSG=`+${g} 💚 (${k} carte${k>1?"s":""} vendue${k>1?"s":""})`;save();coin();render();md()}
function dupList(){const o=["Special","SEC","LR","UR","SSR","SR","R","N"],r={};
 POOL.forEach(c=>{const d=cnt(c.n,0)-1;if(d>0){const x=r[c.r]||(r[c.r]={k:0,g:0});x.k+=d;x.g+=d*emP(c,0)}});
 return o.filter(k=>r[k]).map(k=>({r:k,...r[k]}))}
function dm(){sfx("click");const l=dupList(),tot=l.reduce((s,x)=>s+x.g,0),nb=l.reduce((s,x)=>s+x.k,0);
 box().innerHTML=`<div class="mb pm"><h2>♻️ Vendre les doublons</h2><p class="hint">Garde toujours 1 exemplaire de chaque carte. Les doublons shiny ne sont jamais vendus en masse.</p><div class="sellmsg">${SMSG}</div>
 ${l.length?l.map(x=>`<div class="dupr"><span><b>${x.r}</b> ${x.k} doublon${x.k>1?"s":""} · 💚 ${x.g}</span><button onclick="sd('${x.r}')">Vendre</button></div>`).join(""):'<p class="hint">Aucun doublon à vendre.</p>'}
 <div class="fl">${l.length?`<button class="em-b" onclick="sd('all')">Tout vendre · ${nb} · 💚 ${tot}</button>`:""}<button onclick="cm2()">Fermer</button></div></div>`}
function sd(r){let g=0,k=0;POOL.forEach(c=>{if(r!="all"&&c.r!=r)return;const d=cnt(c.n,0)-1;if(d>0){g+=doSell(c,0,d);k+=d}});
 if(!k)return;SMSG=`+${g} 💚 (${k} doublon${k>1?"s":""} vendu${k>1?"s":""})`;save();coin();render();dm()}
function sellHTML(c){const sh=!!c.sh,n=cnt(c.n,sh),p=emP(c,sh);if(!n)return"";const d=n-1;
 const last=CONF?`<button class="cf" onclick="sellN(1)">Confirmer la vente · +${p} 💚</button><button onclick="CONF=0;md()">Annuler</button>`:"";
 return `<div class="sell"><p>${sh?"✨ Shiny":"Normale"} · ×${n} · 💚 ${p} l’unité</p>${CONF?`<div class="fl">${last}</div>`:`<div class="fl"><button onclick="sellN(1)">${n==1?"Vendre":"Vendre 1"} · +${p} 💚</button>${d>0?`<button onclick="sellN('d')" >Doublons ×${d} · +${d*p} 💚</button>`:""}</div>`}<div class="sellmsg">${SMSG}</div></div>`}

const SH12=12*36e5,SHP={R:12,SR:40,SSR:160,UR:600},SHN={UR:1,SSR:1,SR:2,R:3};
let SHT="card";
const shuf=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const shopSlot=()=>Math.floor(Date.now()/SH12);
function shopGen(){const sl=shopSlot();if(S.shop&&S.shop.slot==sl){if(!S.shop.items){S.shop.items=shuf(ITEMS.map(k=>k.id)).slice(0,6);save()}return S.shop}
 const cards=[];for(const r of["UR","SSR","SR","R"])shuf(POOL.filter(c=>c.r==r)).slice(0,SHN[r]).forEach(c=>cards.push(c.n));
 S.shop={slot:sl,cards,skins:shuf(SKINS.filter(k=>!k.nb).map(k=>k.id)).slice(0,5),items:shuf(ITEMS.map(k=>k.id)).slice(0,6),bought:{}};save();return S.shop}
const fmt=ms=>{const t=Math.max(0,ms/1000|0),f=n=>String(n).padStart(2,"0");return f(t/3600|0)+":"+f(t%3600/60|0)+":"+f(t%60)};
function shSub(k){sfx("click");SHT=k;render()}
function buyCard(i){const sh=shopGen(),n=sh.cards[i],c=POOL.find(x=>x.n==n);if(!c||sh.bought["c"+i])return;
 const p=SHP[c.r];if(S.em<p){sfx("no");return}
 S.em-=p;S.col[n]=(S.col[n]||0)+1;sh.bought["c"+i]=1;save();coin();render()}
function buyS(id){const sh=shopGen(),k=SKINS.find(x=>x.id==id);if(!k||k.nb||sh.bought["s"+id]||S.sk[id])return;
 const p=k.p||2000;if(S.em<p){sfx("no");return}
 S.em-=p;S.sk[id]=1;sh.bought["s"+id]=1;save();coin();render()}
function buyI(id){const sh=shopGen(),it=itOf(id);if(!it||sh.bought["i"+id])return;if(S.em<it.p){sfx("no");return}
  S.em-=it.p;S.it[id]=(S.it[id]||0)+1;sh.bought["i"+id]=1;save();coin();render()}
function refShop(){if(!ADM())return;sfx("click");S.shop=null;shopGen();save();render()}
function freeE(){if(!ADM())return;sfx("click");S.em+=500;save();render()}
function shopHTML(){const sh=shopGen(),l=(shopSlot()+1)*SH12-Date.now();
 const st=(k,t)=>`<button class="${SHT==k?"on":""}" onclick="shSub('${k}')">${t}</button>`;
 let h=`<h3>🛒 Shop</h3><div class="tabs">${st("card","🃏 Cartes")}${st("item","🧰 Objets")}${st("skin","🎨 Skins")}${st("bm","🕶️ Black market")}</div>${SHT=="bm"?"":`<p class="hint">Actualisation dans <b id="shT">${fmt(l)}</b> · toutes les 12 h</p>`}`;
 if(SHT=="card"){
  h+=`<div class="shg">${sh.cards.map((n,i)=>{const c=POOL.find(x=>x.n==n),p=SHP[c.r],b=sh.bought["c"+i];
   return `<div class="shc sr-${c.r}${i==0?" top":""}" style="--rc:${R[c.r].c}">${i==0?`<em class="shtag">⭐ La plus rare du shop</em>`:""}${kard({...c,nw:0},0,"")}<small class="own">Possédée ×${S.col[n]||0}</small><button class="shb${b?" done":""}" ${b||S.em<p?"disabled":""} onclick="buyCard(${i})">${b?"Acheté ✓":"💚 "+p}</button></div>`}).join("")}</div>`}
 else if(SHT=="bm")h+=typeof bmHTML=="function"?bmHTML():"";
 else if(SHT=="item")h+=`<div class="shg it3">${sh.items.map(itOf).filter(Boolean).sort(itSort).map((it,ix)=>{const b=sh.bought["i"+it.id];return `<div class="itt ${itR(it)}${ix==0&&itR(it)!="N"?" top":""}" ${itS(it)}>${itB(it)}<i>${it.e}</i><b>${it.name}</b><span>${itD(it)}</span><small class="own">Possédé ×${S.it[it.id]||0}</small><button class="shb${b?" done":""}" ${b||S.em<it.p?"disabled":""} onclick="buyI('${it.id}')">${b?"Acheté ✓":"💚 "+it.p}</button></div>`}).join("")}</div>`;
 else{const ks=sh.skins.map(id=>SKINS.find(k=>k.id==id)).filter(Boolean).sort((a,b)=>(b.p||2000)-(a.p||2000)||(b.a?1:0)-(a.a?1:0));
  h+=ks.length?`<div class="shg sk">${ks.map((k,ix)=>{const own=S.sk[k.id],p=k.p||2000;
   return `<div class="skt${ix==0?" top":""}${k.a?" anim":""}"><div class="ca ${k.n}"></div><b>${k.name}</b><span>Skin de ${k.c}${k.a?" · 🎞️ animé":""}</span><button class="shb${own?" done":""}" ${own||S.em<p?"disabled":""} onclick="buyS('${k.id}')">${own?"Possédé ✓":"💚 "+p}</button></div>`}).join("")}</div>`
  :`<div class="shempty"><span>🎨</span>Aucun skin pour le moment.<br>Les skins arrivent bientôt !</div>`}
 return h+`<div class="fl">${ADM()?`<button onclick="refShop()">🧪 Actualiser le shop</button><button onclick="freeE()">🧪 +500 💚 (test)</button>`:""}</div>`}
setInterval(()=>{if(TAB!="shop")return;const e=document.getElementById("shT");if(!e)return;const l=(shopSlot()+1)*SH12-Date.now();if(shopGen().slot!=shopSlot()||l<=0){render();return}e.textContent=fmt(l)},1000);
function skinHTML(c){const l=SKINS.filter(k=>k.c==c.n&&S.sk[k.id]);if(!l.length)return"";const sh=c.sh?1:0,eq=S.eq[sh?c.n+"|sh":c.n]||"";
  return `<div class="sell skn"><p>🎨 Skins · ${sh?"✨ version shiny":"version normale"}</p><div class="fl"><button class="${!eq?"on":""}" onclick="eqS('${c.n}','',${sh})">Défaut</button>${l.map(k=>`<button class="${eq==k.id?"on":""}" onclick="eqS('${c.n}','${k.id}',${sh})">${k.name}${k.a?" 🎞️":""}</button>`).join("")}</div></div>`}
function eqS(n,id,sh){sfx("click");const q=sh?n+"|sh":n;if(id)S.eq[q]=id;else delete S.eq[q];save();render();md()}
function op(i){sfx("click");SEL=cl()[i];CONF=0;SMSG="";md()}
function bk(){sfx("click");let c="";try{c=btoa(unescape(encodeURIComponent(JSON.stringify(S))))}catch(e){}
 box().innerHTML=`<div class="mb pm"><h2>💾 Sauvegarde</h2><p class="hint">Copie ce code et garde-le (notes, message à toi-même). Si tu perds tes cartes, colle-le ici à la place du code puis touche Importer.</p><textarea id="bkt" style="width:100%;height:120px;font-size:11px;background:#fff;color:#000" onfocus="this.select()">${c}</textarea><div class="fl"><button onclick="bkc()">Copier</button><button onclick="bki()">Importer</button><button onclick="cm2()">Fermer</button></div><div class="sellmsg" id="bkm"></div></div>`}
function bkm(t){const e=document.getElementById("bkm");if(e)e.textContent=t}
function bkc(){const t=document.getElementById("bkt");t.select();let ok=0;try{ok=document.execCommand("copy")}catch(e){}
 if(!ok&&navigator.clipboard)navigator.clipboard.writeText(t.value).then(()=>bkm("Code copié ✓"),()=>bkm("Copie impossible : appuie longuement sur le code pour le copier."));else bkm(ok?"Code copié ✓":"Copie impossible : appuie longuement sur le code pour le copier.")}
function bki(){try{const o=JSON.parse(decodeURIComponent(escape(atob(document.getElementById("bkt").value.trim()))));
 if(!o||typeof o.col!="object")throw 0;S=Object.assign(S,o);S.it=(S.it&&typeof S.it=="object")?S.it:{};if(!o.ci)S.ci=null;fixIt();save();cm2();render()}catch(e){bkm("Code invalide.")}}
function box(){let m=document.getElementById("md");if(!m){m=document.createElement("div");m.id="md";m.onclick=e=>{if(e.target==m)cm2()};document.body.appendChild(m)}return m}
function md(){const m=box(),c=SEL,own=S.col[c.n]||0,ns=S.sh[c.n]||0;window.CU=mkU(c,"p",c.sh?1:0);
 m.innerHTML=`<div class="mb"><div class="big">${kard({...c,nw:0},0,own?"":"lock")}</div><h2>${c.n}</h2><p>${c.r}</p><p>${own?"Possédée ×"+own+(ns?" · ✨ ×"+ns:""):"Non obtenue"}</p>${typeof lvHTML=="function"?lvHTML(c):""}${ns?`<div class="fl"><button class="${c.sh?"":"on"}" onclick="sv(0)">Normale</button><button class="${c.sh?"on":""}" onclick="sv(1)">✨ Shiny</button></div>`:""}${stH(window.CU)}${icoRow(window.CU,"c")}${ciHTML(c)}${skinHTML(c)}${sellHTML(c)}<button onclick="cm2()">Fermer</button></div>`}
function sv(s){sfx("click");SEL={...SEL,sh:s};CONF=0;SMSG="";md()}
function cm2(){CONF=0;SMSG="";dc();const m=document.getElementById("md");if(m)m.remove();SEL=null;PICK=null}
function pk2(i){sfx("click");PICK=i;pkQ="";pm()}
/* --- Choix d'une carte pour l'équipe : recherche, filtres de rareté, tri, stats visibles --- */
let pkQ="",pkR=[],pkS="rar",pkH="all";
const pkO=["Special","SEC","LR","UR","SSR","SR","R","N"],PKC={};
const pkSorts=[["rar","Rareté"],["az","Nom A → Z"],["qty","Plus d’exemplaires"],["hp","PV"],["atk","Attaque"],["spd","Vitesse"]];
const pkN=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
function pkSt(c){const k=c.n+"|"+(c.sh?1:0);if(!PKC[k]){const u=mkU(c,"p",c.sh?1:0);PKC[k]={hp:u.mh,atk:Math.max(u.atk,u.spa),spd:u.spd}}return PKC[k]}
function pkAll(){const used=S.team.map((t,j)=>t&&j!=PICK?t.n:null),l=[];
 POOL.filter(c=>S.col[c.n]&&!used.includes(c.n)).forEach(c=>{if(cnt(c.n,0)>0)l.push(c);if(S.sh[c.n])l.push({...c,sh:1})});return l}
function pkList(){let l=pkAll();const q=pkN(pkQ.trim());
 if(q)l=l.filter(c=>pkN(c.n).includes(q));
 if(pkR.length)l=l.filter(c=>pkR.includes(c.r));
 if(pkH=="sh")l=l.filter(c=>c.sh);else if(pkH=="n")l=l.filter(c=>!c.sh);
 const rk=c=>pkO.indexOf(c.r),sh=c=>c.sh?1:0,qt=c=>(c.sh?S.sh[c.n]:cnt(c.n,0))||0,az=(a,b)=>a.n.localeCompare(b.n,"fr")||sh(a)-sh(b);
 const by={rar:(a,b)=>rk(a)-rk(b)||az(a,b),az,qty:(a,b)=>qt(b)-qt(a)||rk(a)-rk(b)||az(a,b),
  hp:(a,b)=>pkSt(b).hp-pkSt(a).hp||az(a,b),atk:(a,b)=>pkSt(b).atk-pkSt(a).atk||az(a,b),spd:(a,b)=>pkSt(b).spd-pkSt(a).spd||az(a,b)};
 return l.sort(by[pkS]||by.rar)}
function pkBar(){const av=pkAll(),hasSh=av.some(c=>c.sh);
 const chips=pkO.filter(r=>av.some(c=>c.r==r)).map(r=>`<button class="${pkR.includes(r)?"on":""}${r=="SEC"||r=="Special"?" sec":""}" style="--rc:${R[r].c}" onclick="pkT('${r}')">${r}<b>${av.filter(c=>c.r==r).length}</b></button>`).join("");
 const so=pkSorts.map(([k,t])=>`<option value="${k}"${pkS==k?" selected":""}>${t}</option>`).join("");
 const seg=hasSh?`<div class="pkseg">${[["all","Toutes"],["n","Normales"],["sh","✨"]].map(([k,t])=>`<button class="${pkH==k?"on":""}" onclick="pkHs('${k}')">${t}</button>`).join("")}</div>`:"";
 const act=(pkQ.trim()?1:0)+(pkR.length?1:0)+(pkH!="all"?1:0);
 return `<div class="pkch">${chips}</div><div class="pkro"><select onchange="pkSo(this.value)" aria-label="Trier">${so}</select>${seg}${act?`<button class="pkrz" onclick="pkRz()">↺</button>`:""}</div>`}
function pkUp(){const r=document.getElementById("pkres");if(!r)return;const l=pkList(),tot=pkAll().length;window.PL=l;
 let h=`<div class="pki">${l.length} carte${l.length>1?"s":""}${l.length<tot?` sur ${tot}`:""}</div>`;
 if(!l.length)h+=`<p class="hint">Aucune carte ne correspond à ta recherche.</p>`;
 else{const g=pkS=="rar",cell=(c,k)=>{const s=pkSt(c),f=(x,v,e)=>pkS==x?`<b>${e} ${v}</b>`:`${e} ${v}`;
   return `<div class="pkc" onclick="tp(${k})">${kard(c,0,"")}<small class="pks">${f("hp",s.hp,"❤")} ${f("atk",s.atk,"⚔")} ${f("spd",s.spd,"⚡")}</small></div>`};
  h+=`<div class="grid">${l.map((c,k)=>(g&&(!k||l[k-1].r!=c.r)?`<h4 class="pkh" style="--rc:${R[c.r].c}">${c.r} · ${l.filter(x=>x.r==c.r).length}</h4>`:"")+cell(c,k)).join("")}</div>`}
 r.innerHTML=h}
function pkRe(){const b=document.getElementById("pkbar");if(b)b.innerHTML=pkBar();pkUp()}
function pkQi(v){pkQ=v;const b=document.getElementById("pkbar");if(b)b.innerHTML=pkBar();pkUp()}
function pkT(r){sfx("click");const i=pkR.indexOf(r);i<0?pkR.push(r):pkR.splice(i,1);pkRe();const g=document.getElementById("pkres");if(g)g.scrollTop=0}
function pkSo(v){sfx("click");pkS=v;pkRe()}
function pkHs(k){sfx("click");pkH=k;pkRe()}
function pkRz(){sfx("click");pkQ="";pkR=[];pkH="all";const q=document.getElementById("pkq");if(q)q.value="";pkRe()}
function pm(){const m=box(),rm=S.team[PICK]?`<button onclick="tr()">Retirer</button>`:"";
 if(!pkAll().length){m.innerHTML=`<div class="mb pm"><h2>Choisis une carte</h2><p>Aucune carte disponible : invoque-en dans l’onglet Gacha !</p><div class="fl">${rm}<button onclick="cm2()">Fermer</button></div></div>`;return}
 m.innerHTML=`<div class="mb pm pkm"><div class="pkt"><h2>Choisis une carte <small>· emplacement ${PICK+1}</small></h2><input id="pkq" class="pkq" type="search" inputmode="search" autocomplete="off" enterkeyhint="search" placeholder="🔍 Rechercher une carte…" value="${String(pkQ).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;")}" oninput="pkQi(this.value)"><div id="pkbar">${pkBar()}</div></div><div id="pkres" class="pkr"></div><div class="fl pkf">${rm}<button onclick="cm2()">Fermer</button></div></div>`;pkUp()}
function tp(k){const c=window.PL[k];S.team[PICK]={n:c.n,sh:c.sh?1:0,it:ciOf(c.n)};save();sfx("click");cm2();render()}
/* Objets d'une carte (depuis la Collection) : ITP=[nom de la carte, case 0/1] */
function ciHTML(c){if(!(S.col[c.n]>0))return"";const e=ciOf(c.n),k=POOL.findIndex(x=>x.n==c.n);
 return `<div class="its ci">${[0,1].map(j=>{const it=e[j]&&itOf(e[j]);return `<button class="is${it?" on":""}" onclick="pi(${k},${j})">${it?it.e:"＋"}</button>`}).join("")}</div><p class="hint">🎒 Objets de la carte · actifs dans tous les modes</p>`}
function ipx(){if(SEL)md();else cm2()}
function pi(k,j){const c=POOL[k];if(!c)return;sfx("click");ITP=[c.n,j];ipm()}
function ipm(){const [n,j]=ITP,c=POOL.find(x=>x.n==n);if(!c)return cm2();const e=ciOf(n),cur=e[j];
 const l=ITEMS.filter(it=>(S.it[it.id]||0)>0||it.id==cur).sort(itSort);
 const tot=e.filter(Boolean).map(itOf).filter(Boolean);
 box().innerHTML=`<div class="mb pm"><h2>🎒 Objet ${j+1}/2</h2><p>${c.n}</p>${tot.length?`<p class="hint">Équipé : ${tot.map(x=>x.e+" "+x.name).join(" · ")}</p>`:""}
 ${l.length?l.map(it=>`<div class="itrow${it.id==cur?" cur":""}" ${itS(it)}><span>${it.e} <b>${it.name}</b> ${itB(it)}<small>${itD(it)}</small></span>${it.id==cur?`<button onclick="ir()">Retirer</button>`:`<button ${itFree(it.id)>0&&itOk(it,n)&&e[1-j]!=it.id?"":"disabled"} onclick="ie('${it.id}')">${!itOk(it,n)?"Cartes "+it.only+" uniquement":e[1-j]==it.id?"Déjà équipé sur cette carte":"Équiper · ×"+itFree(it.id)}</button>`}</div>`).join(""):`<p class="hint">Tu n’as aucun objet.<br>Achète-en dans le Shop → 🧰 Objets.</p>`}
 <div class="fl">${l.length?"":`<button onclick="cm2();SHT='item';tab('shop')">🛒 Aller au shop</button>`}<button onclick="ipx()">Retour</button></div></div>`}
function ie(id){const [n,j]=ITP,e=ciOf(n);if(!n||itFree(id)<=0||!itOk(itOf(id),n)||e[1-j]==id)return;e[j]=id;S.ci[n]=e;fixIt();save();sfx("click");render();ipx()}
function ir(){const [n,j]=ITP,e=ciOf(n);if(!n)return;e[j]=null;if(e[0]||e[1])S.ci[n]=e;else delete S.ci[n];fixIt();save();sfx("click");render();ipx()}
function tr(){S.team[PICK]=null;save();cm2();render()}
