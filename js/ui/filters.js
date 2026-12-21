/* Filtres de la Collection (onglet Cartes) — chargé après game.js.
   Surcharge cl() (liste affichée, utilisée aussi par op(i) pour ouvrir une carte)
   et la branche « cartes » de renderTab(). Le reste du jeu n'est pas modifié. */
let cfQ="",cfR=[],cfB=-1,cfO="all",cfS="def",cfOpen=false;
const CF_RK=["N","R","SR","SSR","UR","LR","SEC","Special"],CF_ORD=["Special","SEC","LR","UR","SSR","SR","R","N"];
const CF_SORTS=[["def","Par booster"],["rar","Par rareté"],["az","Nom A → Z"],["za","Nom Z → A"],["qty","Plus d’exemplaires"]];
const cfN=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
/* perf : nom normalisé mémorisé par carte + collateur réutilisé (évite normalize()/localeCompare() à chaque frappe ou tri) */
const cfNC=new Map(),cfNn=n=>{let v=cfNC.get(n);if(v===undefined){v=cfN(n);cfNC.set(n,v)}return v},CF_COL=new Intl.Collator("fr");
const cfE=s=>String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const cfClick=()=>{try{sfx("click")}catch(e){}};
function cfAct(){return(cfQ.trim()?1:0)+(cfR.length?1:0)+(cfB>=0?1:0)+(cfO!="all"?1:0)+(cfS!="def"?1:0)}

cl=function(){
 let l=POOL.filter(c=>!["SEC","Special"].includes(c.r)||S.col[c.n]);
 if(FIL=="sh")l=l.filter(c=>S.sh[c.n]).map(c=>({...c,sh:1}));
 const q=cfN(cfQ.trim());
 if(q)l=l.filter(c=>cfNn(c.n).includes(q));
 if(cfR.length)l=l.filter(c=>cfR.includes(c.r));
 if(cfB>=0)l=l.filter(c=>(c.b||0)==cfB);
 if(cfO=="own")l=l.filter(c=>S.col[c.n]);
 else if(cfO=="miss")l=l.filter(c=>!S.col[c.n]);
 const rk=c=>CF_ORD.indexOf(c.r),bn=c=>c.b||0,qt=c=>(c.sh?S.sh[c.n]:S.col[c.n])||0;
 const by={
  def:(a,b)=>bn(a)-bn(b)||rk(a)-rk(b),
  rar:(a,b)=>rk(a)-rk(b)||bn(a)-bn(b),
  az:(a,b)=>CF_COL.compare(a.n,b.n),
  za:(a,b)=>CF_COL.compare(b.n,a.n),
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
 const tok=++cfTok;cfRest=null;if(cfObserver){cfObserver.disconnect();cfObserver=null}
 if(!l.length)return info+(FIL=="sh"&&!n?`<p class="hint">Aucune carte shiny pour l’instant (0,1 % par carte tirée).</p>`:`<p class="hint">Aucune carte ne correspond à tes filtres.</p>`);
 /* perf : seules les premières cartes sont construites tout de suite, la suite est ajoutée par lots (cfMore). Les index op(i) restent ceux de cl(). */
 const bh=cfS=="def",e=Math.min(l.length,CF_FIRST);let h="";
 for(let i=0;i<e;i++)h+=cfItem(l,i,bh);
 if(e<l.length)cfRest={l,i:e,bh,tok};
 return info+`<div class="grid">${h}</div>`}
const CF_FIRST=18,CF_STEP=18;let cfTok=0,cfRest=null,cfObserver=null,cfBusy=false;
function cfItem(l,i,bh){const c=l[i];let group="";try{if(bh&&!(i&&(c.b||0)==(l[i-1].b||0)))group=`<h4 class="bh">${bi(BN[c.b||0])} ${BN[c.b||0].n}</h4>`}catch(e){}
 try{return group+`<div onclick="op(${i})">${kard(c,0,S.col[c.n]?"":"lock")}</div>`}
 catch(e){return group+`<div class="kcard-error" title="Erreur d’affichage : ${String(e.message||e).replace(/["<>]/g," ")}"><span>⚠️</span><b>${String(c&&c.n||"Carte inconnue")}</b><small>Carte temporairement indisponible</small><button onclick="op(${i})">Ouvrir</button></div>`}}
function cfMore(){
 const s=cfRest;if(!s||cfBusy)return;
 const g=document.querySelector("#cfres .grid");if(!g){cfRest=null;return}
 let sentinel=g.querySelector(".cf-sentinel");
 if(!sentinel){sentinel=document.createElement("div");sentinel.className="cf-sentinel";sentinel.setAttribute("aria-hidden","true");g.appendChild(sentinel)}
 if(typeof IntersectionObserver==="function"){
  if(cfObserver)cfObserver.disconnect();
  cfObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))cfAppend(s)}, {root:null,rootMargin:"500px 0px"});
  cfObserver.observe(sentinel);
 }else setTimeout(()=>cfAppend(s),80)
}
function cfAppend(s){
 if(cfRest!==s||s.tok!==cfTok||cfBusy)return;
 const g=document.querySelector("#cfres .grid");if(!g){cfRest=null;return}
 cfBusy=true;const sentinel=g.querySelector(".cf-sentinel");let h="";
 const end=Math.min(s.l.length,s.i+CF_STEP);
 for(;s.i<end;s.i++)h+=cfItem(s.l,s.i,s.bh);
 if(sentinel)sentinel.insertAdjacentHTML("beforebegin",h);else g.insertAdjacentHTML("beforeend",h);
 cfBusy=false;
 if(s.i>=s.l.length){cfRest=null;if(cfObserver)cfObserver.disconnect();cfObserver=null;const x=g.querySelector(".cf-sentinel");if(x)x.remove()}
 else if(cfObserver){const x=g.querySelector(".cf-sentinel");if(x){cfObserver.unobserve(x);requestAnimationFrame(()=>{if(cfRest===s&&cfObserver)cfObserver.observe(x)})}}
 else setTimeout(()=>cfAppend(s),80)
}

/* mises à jour partielles (pas de re-render complet : pas de rejeu des animations, le champ de recherche garde le focus) */
function cfRe(){const b=document.getElementById("cfbox");if(!b)return render();
 b.innerHTML=`<div class="cf">${cfBar()}</div><div id="cfres" class="cfna">${cfGrid()}</div>`;cfMore()}
function cfUp(){const r=document.getElementById("cfres");if(r){r.className="cfna";r.innerHTML=cfGrid();cfMore()}
 const b=document.getElementById("cfn");if(b){const n=cfAct();b.textContent=n?" ("+n+")":""}}
/* perf : la recherche est appliquée après une courte pause de frappe (au lieu d'une reconstruction complète à chaque lettre) */
let cfQt=0;function cfQi(v){cfQ=v;clearTimeout(cfQt);cfQt=setTimeout(cfUp,110)}
function cfTg(){cfClick();cfOpen=!cfOpen;cfRe()}
function cfT(r){cfClick();const i=cfR.indexOf(r);i<0?cfR.push(r):cfR.splice(i,1);cfRe()}
function cfOw(k){cfClick();cfO=k;cfRe()}
function cfBn(v){cfClick();cfB=+v;cfRe()}
function cfSo(v){cfClick();cfS=v;cfRe()}
function cfRz(){cfClick();cfQ="";cfR=[];cfB=-1;cfO="all";cfS="def";cfRe()}

const cfOrig=renderTab;
renderTab=function(){
 if(!(TAB=="col"&&COLT!="item"&&COLT!="res"&&COLT!="eqp"))return cfOrig();
 const L=POOL.filter(c=>!["SEC","Special"].includes(c.r)||S.col[c.n]),own=L.filter(c=>S.col[c.n]).length,ns=Object.keys(S.sh).filter(n=>S.sh[n]).length;
 document.getElementById("w").innerHTML=hdr()+`<h3>Collection · ${own}/${L.length}</h3>${colTabs()}<div class="fl"><button class="${FIL=="all"?"on":""}" onclick="fl('all')">Toutes</button><button class="${FIL=="sh"?"on":""}" onclick="fl('sh')">✨ Shiny (${ns})</button><button style="background:#1faa6b;color:#fff" onclick="SMSG='';dm()">♻️ Vendre doublons</button></div><div id="cfbox"><div class="cf">${cfBar()}</div><div id="cfres" class="cfna">${cfGrid()}</div></div>`;cfMore()};
