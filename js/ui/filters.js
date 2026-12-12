/* Filtres de la Collection (onglet Cartes) — chargé après game.js.
   Surcharge cl() (liste affichée, utilisée aussi par op(i) pour ouvrir une carte)
   et la branche « cartes » de renderTab(). Le reste du jeu n'est pas modifié. */
let cfQ="",cfR=[],cfB=-1,cfO="all",cfS="def",cfOpen=false;
const CF_RK=["N","R","SR","SSR","UR","LR","SEC","Special"],CF_ORD=["Special","SEC","LR","UR","SSR","SR","R","N"];
const CF_SORTS=[["def","Par booster"],["rar","Par rareté"],["az","Nom A → Z"],["za","Nom Z → A"],["qty","Plus d’exemplaires"]];
const cfN=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const cfE=s=>String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const cfClick=()=>{try{sfx("click")}catch(e){}};
function cfAct(){return(cfQ.trim()?1:0)+(cfR.length?1:0)+(cfB>=0?1:0)+(cfO!="all"?1:0)+(cfS!="def"?1:0)}

cl=function(){
 let l=POOL.filter(c=>!["SEC","Special"].includes(c.r)||S.col[c.n]);
 if(FIL=="sh")l=l.filter(c=>S.sh[c.n]).map(c=>({...c,sh:1}));
 const q=cfN(cfQ.trim());
 if(q)l=l.filter(c=>cfN(c.n).includes(q));
 if(cfR.length)l=l.filter(c=>cfR.includes(c.r));
 if(cfB>=0)l=l.filter(c=>(c.b||0)==cfB);
 if(cfO=="own")l=l.filter(c=>S.col[c.n]);
 else if(cfO=="miss")l=l.filter(c=>!S.col[c.n]);
 const rk=c=>CF_ORD.indexOf(c.r),bn=c=>c.b||0,qt=c=>(c.sh?S.sh[c.n]:S.col[c.n])||0;
 const by={
  def:(a,b)=>bn(a)-bn(b)||rk(a)-rk(b),
  rar:(a,b)=>rk(a)-rk(b)||bn(a)-bn(b),
  az:(a,b)=>a.n.localeCompare(b.n,"fr"),
  za:(a,b)=>b.n.localeCompare(a.n,"fr"),
  qty:(a,b)=>qt(b)-qt(a)||rk(a)-rk(b)
 };
 return l.sort(by[cfS]||by.def)};

function cfPanel(){
 const hasSec=POOL.some(c=>["SEC","Special"].includes(c.r)&&S.col[c.n]);
 const chips=CF_RK.filter(r=>!["SEC","Special"].includes(r)||hasSec).map(r=>`<button class="cfc${cfR.includes(r)?" on":""}${r=="SEC"||r=="Special"?" sec":""}" style="--rc:${R[r].c}" onclick="cfT('${r}')">${r}</button>`).join("");
 const ow=[["all","Toutes"],["own","Possédées"],["miss","Manquantes"]].map(([k,t])=>`<button class="${cfO==k?"on":""}" onclick="cfOw('${k}')">${t}</button>`).join("");
 const bs=`<option value="-1">Tous les boosters</option>`+BN.map((b,i)=>`<option value="${i}"${cfB==i?" selected":""}>${cfE(b.n)}</option>`).join("");
 const so=CF_SORTS.map(([k,t])=>`<option value="${k}"${cfS==k?" selected":""}>${t}</option>`).join("");
 return `<div class="cfp"><div><div class="cfl">Rareté</div><div class="cfr">${chips}</div></div><div><div class="cfl">Statut</div><div class="cfo">${ow}</div></div><div class="cfg"><div><div class="cfl">Booster</div><select onchange="cfBn(this.value)">${bs}</select></div><div><div class="cfl">Tri</div><select onchange="cfSo(this.value)">${so}</select></div></div></div>`}

function cfBar(){
 const n=cfAct();
 return `<div class="cfs"><input id="cfq" type="search" inputmode="search" autocomplete="off" enterkeyhint="search" placeholder="🔍 Rechercher une carte…" value="${cfE(cfQ)}" oninput="cfQi(this.value)"><button class="cft${cfOpen?" on":""}" onclick="cfTg()">⚙️ Filtres<b id="cfn">${n?" ("+n+")":""}</b></button></div>${cfOpen?cfPanel():""}`}

function cfGrid(){
 const l=cl(),n=cfAct();
 const info=`<div class="cfi"><span>${l.length} carte${l.length>1?"s":""}</span>${n?`<button onclick="cfRz()">↺ Réinitialiser</button>`:""}</div>`;
 if(!l.length)return info+(FIL=="sh"&&!n?`<p class="hint">Aucune carte shiny pour l’instant (0,1 % par carte tirée).</p>`:`<p class="hint">Aucune carte ne correspond à tes filtres.</p>`);
 const bh=cfS=="def";
 return info+`<div class="grid">${l.map((c,i)=>(bh&&!(i&&(c.b||0)==(l[i-1].b||0))?`<h4 class="bh">${bi(BN[c.b||0])} ${BN[c.b||0].n}</h4>`:"")+`<div onclick="op(${i})">${kard(c,0,S.col[c.n]?"":"lock")}</div>`).join("")}</div>`}

/* mises à jour partielles (pas de re-render complet : pas de rejeu des animations, le champ de recherche garde le focus) */
function cfRe(){const b=document.getElementById("cfbox");if(!b)return render();
 b.innerHTML=`<div class="cf">${cfBar()}</div><div id="cfres" class="cfna">${cfGrid()}</div>`}
function cfUp(){const r=document.getElementById("cfres");if(r){r.className="cfna";r.innerHTML=cfGrid()}
 const b=document.getElementById("cfn");if(b){const n=cfAct();b.textContent=n?" ("+n+")":""}}
function cfQi(v){cfQ=v;cfUp()}
function cfTg(){cfClick();cfOpen=!cfOpen;cfRe()}
function cfT(r){cfClick();const i=cfR.indexOf(r);i<0?cfR.push(r):cfR.splice(i,1);cfRe()}
function cfOw(k){cfClick();cfO=k;cfRe()}
function cfBn(v){cfClick();cfB=+v;cfRe()}
function cfSo(v){cfClick();cfS=v;cfRe()}
function cfRz(){cfClick();cfQ="";cfR=[];cfB=-1;cfO="all";cfS="def";cfRe()}

const cfOrig=renderTab;
renderTab=function(){
 if(!(TAB=="col"&&COLT!="item"))return cfOrig();
 const L=POOL.filter(c=>!["SEC","Special"].includes(c.r)||S.col[c.n]),own=L.filter(c=>S.col[c.n]).length,ns=Object.keys(S.sh).filter(n=>S.sh[n]).length;
 document.getElementById("w").innerHTML=hdr()+`<h3>Collection · ${own}/${L.length}</h3>${colTabs()}<div class="fl"><button class="${FIL=="all"?"on":""}" onclick="fl('all')">Toutes</button><button class="${FIL=="sh"?"on":""}" onclick="fl('sh')">✨ Shiny (${ns})</button><button style="background:#1faa6b;color:#fff" onclick="SMSG='';dm()">♻️ Vendre doublons</button></div><div id="cfbox"><div class="cf">${cfBar()}</div><div id="cfres">${cfGrid()}</div></div>`};
