/* =====================================================================
   MENU DE CARTE (Collection) — refonte visuelle
   Chargé en dernier (après stars.js et leiheng.js, voir FILES dans accounts.js).
   · Ne change aucune règle du jeu : on prend le menu produit par md() (game.js) et on le réorganise
     en sections propres. Tous les boutons gardent leurs actions d'origine.
   · En-tête (carte, nom, rareté, exemplaires, Normale/Shiny) puis onglets : Stats (niveau, étoiles,
     statistiques) · Attaques · Équipement · Objets · Skins · Vente (doublons).
   · Le menu « Nourrir » (fdm, levels.js) reçoit le même style.
   · Version Shiny : reflet holographique sur la carte (.cm .big .k.sh::after) + reflet qui traverse
     tout le menu (.cm-shw). Le badge « ✨ ×N » utilise la classe .cmsh (et non .sh, qui est réservée
     au reflet des cartes dans style.css : sinon le reflet s'échappait sur tout le menu).
   Pour modifier les couleurs / tailles : tout le CSS est dans la constante CSS ci-dessous.
   ===================================================================== */
(function(){
"use strict";
if(typeof md!="function"||typeof box!="function"){console.error("[menu carte] md/box introuvables : refonte non activée");return}

/* ---------- CSS ---------- */
const CSS=`
@keyframes cmRb{to{background-position:300% 0}}
@keyframes cmIn{from{opacity:0;transform:translateY(10px) scale(.97)}to{opacity:1;transform:none}}
#md .mb.cm,#md .mb.pm.cm-feed{position:relative;width:100%;max-width:410px;max-height:100%;overflow-x:hidden;overflow-y:auto;box-sizing:border-box;
 align-items:stretch;gap:10px;padding:14px 14px 16px;border-radius:24px;text-align:left;
 background:radial-gradient(130% 55% at 50% -8%,color-mix(in srgb,var(--rc,#ff6fa8) 42%,transparent),transparent 72%),linear-gradient(165deg,#2e1b58,#150f31);
 border:1px solid rgba(255,255,255,.15);box-shadow:0 20px 60px rgba(0,0,0,.6),0 0 0 1px color-mix(in srgb,var(--rc,#ff6fa8) 35%,transparent);
 scrollbar-width:thin;scrollbar-color:#ffffff40 transparent;animation:cmIn .22s ease-out both}
#md .mb.cm p{font-size:13px}
.cm-xw{position:sticky;top:0;height:0;z-index:8;align-self:stretch;overflow:visible}
.cm-x{position:absolute;top:-2px;right:-2px;width:34px;height:34px;padding:0;border-radius:50%;font-size:15px;line-height:1;background:rgba(0,0,0,.5);border:1px solid rgba(255,255,255,.2)}
.cm-hero{display:flex;gap:14px;align-items:center}
.cm .big{width:200px;zoom:.78;flex:none;filter:drop-shadow(0 8px 18px rgba(0,0,0,.5))}
.cm-id{flex:1;min-width:0;display:flex;flex-direction:column;gap:9px;padding-right:30px}
.cm-id h2{margin:0!important;font-size:21px;line-height:1.15;word-break:break-word}
.cm-tags{display:flex;flex-wrap:wrap;gap:5px}
.cm-tag{font-size:11.5px;font-weight:800;padding:3px 10px;border-radius:99px;background:rgba(255,255,255,.13);white-space:nowrap}
.cm-tag.r{background:var(--rc,#ff6fa8);color:var(--rt,#fff);border:1px solid rgba(255,255,255,.4);text-shadow:0 1px 2px #0008}
.cm-tag.cmsh{background:linear-gradient(90deg,#ffa6d6,#a6dcff);color:#2a1840}
.cm-tag.no{opacity:.65}
.cm-seg{display:flex;padding:3px;gap:3px;border-radius:13px;background:rgba(0,0,0,.38);margin:0}
.cm-seg button{flex:1;padding:7px 6px;font-size:12.5px;border-radius:10px;background:transparent;color:#ffffffb5}
.cm-seg button.on{background:var(--ac);color:#fff;box-shadow:0 2px 8px #0006}
.cm-sec{display:flex;flex-direction:column;gap:9px;padding:11px 12px 12px;border-radius:17px;background:rgba(255,255,255,.065);border:1px solid rgba(255,255,255,.09)}
.cm-sec>h4,.cm-sec>summary{margin:0;font-size:11.5px;font-weight:800;letter-spacing:.09em;text-transform:uppercase;opacity:.75}
.cm-sec>h4 small{text-transform:none;letter-spacing:0;font-weight:500;opacity:.8;margin-left:6px}
.cm-fold>summary{cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center}
.cm-fold>summary::-webkit-details-marker{display:none}
.cm-fold>summary::after{content:"▾";font-size:14px;transition:transform .2s}
.cm-fold[open]>summary::after{transform:rotate(180deg)}
.cm-fold[open]>summary{margin-bottom:9px}
.cm-prog{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.cm-prog.one{grid-template-columns:1fr}
.cm-pc{display:flex;flex-direction:column;gap:6px;min-width:0;padding:10px;border-radius:14px;background:rgba(0,0,0,.27);border:1px solid rgba(255,255,255,.07)}
.cm-pt{display:flex;justify-content:space-between;align-items:baseline;gap:6px}
.cm-pt span{font-size:11px;font-weight:700;opacity:.7;text-transform:uppercase;letter-spacing:.06em}
.cm-pt b{font-size:23px;line-height:1}
.cm-pt b em{font-style:normal;font-size:12px;font-weight:600;opacity:.6}
.cm-bar{height:9px;border-radius:6px;background:rgba(0,0,0,.45);overflow:hidden}
.cm-bar i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#5ad1ff,#b05aff);transition:width .4s}
.cm-pc small{font-size:11px;opacity:.8;line-height:1.3}
.cm-stars{display:flex;gap:3px;font-size:21px;line-height:1.1}
.cm-stars i{font-style:normal;color:#ffffff30}
.cm-stars i.on{color:#ffd34a;text-shadow:0 0 8px #ffb300}
.cm-stars.s5{background:linear-gradient(90deg,#ff4a6a,#ffd34a,#5affb0,#4ad1ff,#b05aff,#ff4a6a,#ffd34a,#5affb0,#4ad1ff,#b05aff,#ff4a6a);background-size:300% 100%;
 -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:cmRb 3s linear infinite}
.cm-stars.s5 i,.cm-stars.s5 i.on{color:inherit;text-shadow:none}
.cm-btn{width:100%;margin-top:auto;padding:9px 8px;border-radius:12px;font-size:13.5px;box-shadow:0 3px 10px #0005}
.cm-btn.lv{background:linear-gradient(135deg,#3ec97a,#1f9d63)}
.cm-btn.st{background:linear-gradient(135deg,#ffbd45,#ff7a2f)}
.cm-msg{font-size:12.5px;text-align:center;color:#6dffb4;min-height:0}
.cm .sg{gap:7px}
.cm .sg span{padding:8px 3px 7px;border-radius:13px;font-size:11px;background:rgba(0,0,0,.27);border:1px solid rgba(255,255,255,.07);gap:1px;opacity:1}
.cm .sg b{font-size:17px;margin-top:2px}
.cm .ico{margin:0;gap:7px}
.cm .ico button{max-width:none;padding:8px 2px;border-radius:13px;background:rgba(0,0,0,.27);border:1px solid rgba(255,255,255,.14)}
.cm .ico .pa{border-color:var(--ac)}
.cm .ico small{font-size:10px}
.cm .its{gap:7px}
.cm .its .is{padding:10px 0;font-size:21px;border-radius:13px;background:rgba(0,0,0,.27);border:1px dashed rgba(255,255,255,.3)}
.cm .its .is.on{border:1px solid var(--ac);background:rgba(255,111,168,.25)}
.cm .hint{font-size:11.5px;opacity:.6;margin:0}
.cm-sec .sell{width:100%;max-width:none;margin:0;padding:0;background:none;border:0}
.cm-sec .sell p{font-size:12px!important;opacity:.8;margin:0 0 7px!important;text-align:left}
.cm-sec .sell .fl{justify-content:flex-start;gap:7px}
.cm-sec .sell .fl button{border-radius:11px;padding:9px 12px}
.cm-sec .sellmsg{text-align:left;min-height:0}
.cm .skn .fl{justify-content:flex-start;flex-wrap:wrap;margin:0;gap:6px}
.cm .skn .fl button{padding:6px 12px;font-size:12px;border-radius:99px;background:rgba(255,255,255,.13);color:#fff}
.cm .skn .fl button.on{background:var(--ac)}
.cm>button.cm-close{background:rgba(255,255,255,.12);padding:11px;font-size:14px;border-radius:14px}
/* ✨ Shiny — reflet de la carte.
   Le dégradé fait 400 % de la largeur de la carte et la bande de lumière reste entre 40 % et 60 % :
   au début et à la fin du balayage elle est entièrement hors de la carte (plus de saut ni de coupure),
   puis elle traverse toute la carte de gauche à droite, avec une pause entre deux passages. */
@keyframes cmShn{0%{background-position:100% 0}55%,100%{background-position:0 0}}
.cm .big .k.sh{isolation:isolate}
.cm .big .k.sh::after{inset:0;border-radius:inherit;z-index:2;
 background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.1) 43%,rgba(255,255,255,.75) 47.5%,rgba(120,255,255,.55) 50%,rgba(255,120,255,.5) 52.5%,rgba(255,255,255,.1) 57%,transparent 60%) 100% 0/400% 100% no-repeat;
 animation:cmShn 3.6s ease-in-out infinite;animation-delay:calc(var(--ph,0s)*-1);mix-blend-mode:screen}
/* ✨ Shiny — reflet sur tout le menu (version shiny affichée uniquement).
   L'élément est collé en haut du menu (sticky, dans .cm-xw) et sa hauteur (--mh) suit celle du menu :
   il couvre donc toute la longueur visible, même quand on défile. */
@keyframes cmShw{0%{background-position:100% 0}60%,100%{background-position:0 0}}
#md .mb.cm.shy{box-shadow:0 20px 60px rgba(0,0,0,.6),0 0 0 1px color-mix(in srgb,var(--rc,#ff6fa8) 35%,transparent),0 0 30px -4px rgba(170,210,255,.45)}
.cm-shw{position:absolute;left:-14px;right:-14px;top:-14px;height:calc(var(--mh,640px) + 28px);overflow:hidden;pointer-events:none}
.cm-shw i{position:absolute;inset:0;mix-blend-mode:screen;
 background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.04) 43%,rgba(255,255,255,.17) 47.5%,rgba(120,255,255,.13) 50%,rgba(255,120,255,.13) 52.5%,rgba(255,255,255,.04) 57%,transparent 60%) 100% 0/400% 100% no-repeat;
 animation:cmShw 6.5s ease-in-out .4s infinite}
@media(prefers-reduced-motion:reduce){.cm .big .k.sh::after{animation:none;background-position:50% 0}.cm-shw{display:none}}
/* onglets de la fiche : une seule section visible à la fois */
.cm-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;padding:4px;border-radius:15px;background:rgba(0,0,0,.38)}
.cm-tabs button{padding:9px 4px;font-size:12.5px;border-radius:11px;background:transparent;color:#ffffffb5}
.cm-tabs button.on{background:var(--ac);color:#fff;box-shadow:0 2px 8px #0006}
#md .mb.cm .cm-sec[hidden]{display:none}
#md .mb.cm>.cm-sec{min-height:170px;flex:none}
#md .mb.cm .eqk .eqc{width:58px;height:58px;border-radius:12px}
/* menu « Nourrir » */
#md .mb.pm.cm-feed h2{margin:0;font-size:19px;text-align:left;padding-right:6px}
.cm-fprog{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border-radius:14px;background:rgba(0,0,0,.27);border:1px solid rgba(255,255,255,.07)}
.cm-fprog small{font-size:11.5px;opacity:.8}
#md .cm-feed .fdrow{padding:9px 10px;border-radius:14px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.09)}
#md .cm-feed .fdrow span{font-size:15px}
#md .cm-feed .fdrow small{font-size:11.5px}
#md .cm-feed .fdb button{padding:7px 10px;font-size:13px;border-radius:10px;background:linear-gradient(135deg,#3ec97a,#1f9d63)}
#md .cm-feed>.fl{gap:8px;margin:2px 0 0}
#md .cm-feed>.fl button{flex:1;padding:11px;font-size:14px;border-radius:13px}
#md .cm-feed>.fl button:last-child{background:rgba(255,255,255,.14)}
#md .cm-feed .sellmsg{text-align:center}
@media(max-width:360px){.cm-prog{grid-template-columns:1fr}.cm .big{zoom:.66}}
`;
const st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);

/* ---------- Outils ---------- */
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const rcOf=c=>{try{return (R[c.r]&&R[c.r].c)||"#ff6fa8"}catch(e){return"#ff6fa8"}};
/* texte lisible sur la couleur de rareté */
const txOf=col=>{const m=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(col||"");if(!m)return"#fff";let h=m[1];if(h.length==3)h=h.replace(/./g,"$&$&");
 const n=parseInt(h,16),l=(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255;return l>.72?"#1a1030":"#fff"};
const section=(title,nodes,tab)=>{const s=el("section","cm-sec",title?`<h4>${title}</h4>`:"");s.dataset.tab=tab||"stats";nodes.filter(Boolean).forEach(n=>s.appendChild(n));return s};

/* ---------- Bloc Progression : niveau + étoiles ---------- */
function progress(c){
 const k=POOL.findIndex(x=>x.n==c.n),X=window.LEVELS,T=window.STARS;let a="",b="";
 if(X){const L=X.lvOf(c.n),max=X.CFG.max,r=(S.lv&&S.lv[c.n])||{x:0},need=L>=max?0:X.lvNeed(L),pct=L>=max?100:Math.min(100,Math.round((r.x||0)/need*100));
  a=`<div class="cm-pc"><div class="cm-pt"><span>Niveau</span><b>${L}<em> / ${max}</em></b></div><div class="cm-bar"><i style="width:${pct}%"></i></div>
   <small>${L>=max?"Niveau maximum":`EXP ${r.x||0} / ${need}`}</small><small>Stats : ${Math.round(X.mult(L)*100)} % du niveau 100</small>
   <button class="cm-btn lv" onclick="fdm(${k})"${L>=max?" disabled":""}>🍙 Nourrir</button></div>`}
 if(T){const s=T.starsOf(c.n),max=T.CFG.max,bn=T.CFG.bonus||0,cost=s>=max?0:T.costOf(c,s),dup=T.dupOf(c.n);
  b=`<div class="cm-pc"><div class="cm-pt"><span>Étoiles</span><b>${s}<em> / ${max}</em></b></div>
   <div class="cm-stars${s>=max?" s5":""}">${Array.from({length:max},(_,i)=>`<i class="${i<s?"on":""}">★</i>`).join("")}</div>
   <small>${bn?`Bonus : +${Math.round(bn*s*100)} % de stats (+${Math.round(bn*100)} % par étoile)`:"Étoiles cosmétiques"}</small>
   <small>${s>=max?"Étoiles au maximum !":`${dup} doublon${dup>1?"s":""} · prochaine étoile : ${cost}`}</small>
   <button class="cm-btn st" onclick="starUp(${k})"${s>=max||dup<cost?" disabled":""}>⭐ Améliorer${s>=max?"":" · "+cost}</button></div>`}
 return{html:a+b,n:(a?1:0)+(b?1:0)}}

/* ---------- Réorganisation du menu produit par md() ---------- */
function skin(){
 const m=document.getElementById("md");if(!m)return;
 const mb=m.querySelector(":scope > .mb");
 if(!mb||mb.classList.contains("pm")||mb.classList.contains("cm"))return;
 const big=mb.querySelector(":scope > .big"),c=(typeof SEL!="undefined")?SEL:null;
 if(!big||!c)return;
 const kids=[...mb.children],used=new Set([big]);
 const take=f=>{const e=kids.find(x=>!used.has(x)&&f(x));if(e)used.add(e);return e||null};
 const name=take(x=>x.tagName=="H2");
 const pRar=take(x=>x.tagName=="P"&&!x.className),pOwn=take(x=>x.tagName=="P"&&!x.className);
 const lvx=take(x=>x.classList.contains("lvx")),stx=take(x=>x.classList.contains("stx"));
 const seg=take(x=>x.classList.contains("fl")),sg=take(x=>x.classList.contains("sg")),ico=take(x=>x.classList.contains("ico"));
 const ci=take(x=>x.classList.contains("its")),hint=take(x=>x.tagName=="P"&&x.classList.contains("hint"));
 const skn=take(x=>x.classList.contains("skn")),sell=take(x=>x.classList.contains("sell"));
 const close=[...kids].reverse().find(x=>x.tagName=="BUTTON"&&!used.has(x));if(close)used.add(close);
 const rest=kids.filter(x=>!used.has(x));
 const own=(S.col[c.n]||0)>0,col=rcOf(c);
 const msg=stx&&stx.querySelector(".sellmsg")?stx.querySelector(".sellmsg").textContent.trim():"";

 /* en-tête */
 const tags=el("div","cm-tags",`<span class="cm-tag r">${esc(pRar?pRar.textContent:c.r)}</span>`+
  ((pOwn?pOwn.textContent:"").split("·").map(t=>t.trim()).filter(Boolean).map(t=>`<span class="cm-tag${/✨/.test(t)?" cmsh":""}${/Non obtenue/.test(t)?" no":""}">${esc(t)}</span>`).join("")));
 const id=el("div","cm-id");if(name){name.removeAttribute("class");id.appendChild(name)}id.appendChild(tags);
 if(seg){seg.className="cm-seg";id.appendChild(seg)}
 const hero=el("div","cm-hero");hero.appendChild(big);hero.appendChild(id);

 const xw=el("div","cm-xw",`<button class="cm-x" onclick="cm2()" aria-label="Fermer">✕</button>`);
 if(c.sh)xw.insertAdjacentHTML("afterbegin",`<div class="cm-shw"><i></i></div>`);   /* reflet shiny sur tout le menu */
 const out=[xw,hero];

 /* progression */
 if(own){const p=progress(c);
  if(p.n){const s=el("section","cm-sec",`<h4>Progression</h4><div class="cm-prog${p.n==1?" one":""}">${p.html}</div>${msg?`<div class="cm-msg">${esc(msg)}</div>`:""}`);out.push(s)}
  else out.push(section("Progression",[lvx,stx]))}
 if(sg)out.push(section("Statistiques",[sg]));
 if(ico)out.push(section("Techniques <small>touche pour voir le détail</small>",[ico],"atk"));
 if(ci)out.push(section("Objets de combat",[ci,hint],"obj"));
 if(skn)out.push(section("Skins",[skn],"skin"));
 if(sell)out.push(section("Doublons &amp; vente",[sell],"sell"));
 if(rest.length)out.push(section("",rest));
 if(close){close.className="cm-close";out.push(close)}

 mb.className="mb cm"+(c.sh?" shy":"");mb.style.setProperty("--rc",col);mb.style.setProperty("--rt",txOf(col));
 mb.replaceChildren(...out);
 /* la hauteur du reflet suit celle du menu (ouverture de « Doublons & vente », rotation de l'écran…) */
 if(c.sh){const f=()=>mb.style.setProperty("--mh",mb.clientHeight+"px");f();if(window.ResizeObserver)new ResizeObserver(f).observe(mb)}}

/* ---------- Onglets ----------
   Appliqués après tous les ajouts à la fiche (équipement, tags…), d'où l'appel différé dans md(). */
const TABS=[["stats","Stats"],["atk","Attaques"],["eq","Équipement"],["obj","Objets"],["skin","Skins"],["sell","Vente"]];
let TABK="stats",TABC=null;
function tabify(){
 const mb=document.querySelector("#md .mb.cm"),c=(typeof SEL!="undefined")?SEL:null;if(!mb||!c)return;
 if(c.n!==TABC){TABC=c.n;TABK="stats"}
 const old=mb.querySelector(":scope > .cm-tabs");if(old)old.remove();
 const secs=[...mb.querySelectorAll(":scope > .cm-sec")];
 secs.forEach(x=>{x.dataset.tab=x.classList.contains("eq-sec")?"eq":x.dataset.tab||"stats"});
 const have=TABS.filter(t=>secs.some(x=>x.dataset.tab==t[0]));if(have.length<2)return;
 if(!have.some(t=>t[0]==TABK))TABK=have[0][0];
 const bar=el("div","cm-tabs");bar.setAttribute("role","tablist");
 const show=k=>{TABK=k;secs.forEach(x=>x.hidden=x.dataset.tab!=k);
  [...bar.children].forEach(b=>{const on=b.dataset.k==k;b.classList.toggle("on",on);b.setAttribute("aria-selected",on)})};
 have.forEach(([k,n])=>{const b=el("button","",n);b.dataset.k=k;b.setAttribute("role","tab");b.onclick=()=>{try{sfx("click")}catch(e){}show(k);mb.scrollTop=0};bar.appendChild(b)});
 mb.querySelector(":scope > .cm-hero").after(bar);show(TABK)}

const _md=md;
md=function(){
 const o=document.querySelector("#md .mb.cm"),sc=o?o.scrollTop:0;      /* on garde la position de défilement quand le menu se met à jour */
 const r=_md.apply(this,arguments);
 try{skin();queueMicrotask(()=>{try{tabify()}catch(e){console.error("[menu carte] onglets",e)}});const n=document.querySelector("#md .mb.cm");if(n&&sc)n.scrollTop=sc}catch(e){console.error("[menu carte]",e)}
 return r};

/* ---------- Menu « Nourrir » (levels.js) ---------- */
function feed(k){
 const mb=document.querySelector("#md .mb.pm");if(!mb||!mb.querySelector(".fdrow"))return;
 const c=POOL[k];if(!c)return;
 mb.classList.add("cm-feed");const col=rcOf(c);mb.style.setProperty("--rc",col);
 const X=window.LEVELS,p=mb.querySelector(":scope > p");
 if(X&&p){const L=X.lvOf(c.n),max=X.CFG.max,r=(S.lv&&S.lv[c.n])||{x:0},need=L>=max?0:X.lvNeed(L),pct=L>=max?100:Math.min(100,Math.round((r.x||0)/need*100));
  p.replaceWith(el("div","cm-fprog",`<div class="cm-pt"><span>Niveau</span><b>${L}<em> / ${max}</em></b></div><div class="cm-bar"><i style="width:${pct}%"></i></div><small>${L>=max?"Niveau maximum : stats complètes":`EXP ${r.x||0} / ${need} · stats : ${Math.round(X.mult(L)*100)} % du niveau 100`}</small>`))}}
if(typeof window.fdm=="function"){const _f=window.fdm;
 window.fdm=function(k){const r=_f.apply(this,arguments);try{feed(k)}catch(e){console.error("[menu carte] nourrir",e)}return r}}
})();
