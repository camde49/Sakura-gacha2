/* Interface Gacha et navigation des onglets — déplacée sans réécriture de game.js. */
function rv(){if(Date.now()<(window.SPT||0))return;sfx("click");const o=document.getElementById("ov");if(o)o.classList.add("rv")}
/* Boutons admin / test : réservés au compte local « camde49 » (comme avant) et aux comptes en ligne ☁️ qui ont activé la clé admin (statut admin Supabase : window.SG_ADMIN, posé par cloud.js).
   Ce n’est qu’un masquage côté client pour les autres joueurs : les vrais droits d’administration restent vérifiés par le serveur. */
const ADM=()=>{try{return window.SG_ADMIN===true||String(window.SG_ACCOUNT&&window.SG_ACCOUNT.id||"").trim().toLowerCase()=="camde49"}catch(e){return false}};
function free(){if(!ADM())return;sfx("click");S.d+=1000;save();render()}
function tstSh(){if(!ADM())return;sfx("click");FORCE=RK[Math.random()*RK.length|0];FSH=1;summon(1,0)}
function tst(r,f){if(!ADM())return;sfx("click");FORCE=r;FAKEF=f||0;summon(1,0)}
function kard(c,i,x){const a=acl(c.n,c.sh),sk=skOf(c.n,c.sh);return `<div class="k ${c.r} ${x||""}${c.n=="Wolbach"?" wb":""}${c.sh?" sh":""}${a?" art":""}" style="--rc:${R[c.r].c};animation-delay:${x=="res"?D+i*.12:i*.12}s${c.sh?`;--ph:${(Math.random()*4.2).toFixed(2)}s`:""}"><small>${c.r}</small>${a?`<i class="ca ${a}"></i>`:`<i>${c.sh?(ALT[c.n]||c.s):c.e}</i>`}<span>${c.n}</span>${sk&&x!="lock"?'<var class="skfx"></var><var class="skfs"></var><var class="skfb">🎨</var>':""}${c.nw?"<u>NEW</u>":""}${c.sh||(x!="res"&&S.sh[c.n])?'<ins class="sp">✨</ins>':""}${x=="lock"||!S.col[c.n]||x=="res"?"":`<em>×${c.sh?S.sh[c.n]:S.col[c.n]}</em>`}</div>`}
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
/* Barre de navigation principale, fixée en bas (icônes dessinées, sans emoji) */
const nsvg=p=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const NAVI={col:nsvg('<rect x="3" y="7" width="12" height="14" rx="2"/><path d="M8 3h11a2 2 0 0 1 2 2v12"/>'),
 team:nsvg('<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.8a3.5 3.5 0 0 1 0 6.6M18 14.6c2.2.8 3.5 2.8 3.5 5.4"/>'),
 gacha:nsvg([0,72,144,216,288].map(r=>`<path transform="rotate(${r} 12 12)" d="M12 11C8.5 9 7.5 5.5 9.5 2.5L12 4.5l2.5-2C16.500 5.500 15.500 9 12 11Z"/>`).join("")+'<circle cx="12" cy="12" r="1.3"/>'),
 shop:nsvg('<path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 9V7a3 3 0 0 1 6 0v2"/>'),
 bt:nsvg('<path d="M4 4h3l11 11M20 4h-3L6 15M4 17l3 3M3 21l3.5-3.500M20 17l-3 3M21 21l-3.500-3.500M14.500 18.500l4-4M5.500 14.500l4 4"/>')};
{const c=document.createElement("style");c.textContent=`
#w>.tabs.mnav{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 8px);width:min(540px,calc(100% - 16px));max-width:none;margin:0;padding:0 4px;box-sizing:border-box;z-index:5;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:2px;background:var(--cd);border:1px solid #ffffff26;border-radius:20px;box-shadow:0 8px 24px #0007}
#w>.tabs.mnav.hide{display:none}
#w>.tabs.mnav button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;height:60px;padding:0;background:none;color:var(--tx);font-size:11px;font-weight:700;border-radius:16px;cursor:pointer}
#w>.tabs.mnav i{display:block;width:24px;height:24px}#w>.tabs.mnav svg{width:100%;height:100%}
#w>.tabs.mnav button.on{color:var(--ac);background:#ff6fa824}
#w>.tabs.mnav button.mn-gacha{height:74px;margin-top:-18px;background:var(--ac);color:#3a0b22;border:4px solid var(--bg1);border-radius:22px}
#w>.tabs.mnav button.mn-gacha i{width:30px;height:30px}
#w>.tabs.mnav button.mn-gacha.on{box-shadow:0 0 0 2px var(--ac),0 0 18px #ff6fa899}
#w:has(>.mnav:not(.hide)){padding-bottom:104px}
#ov{z-index:10}
.top .nq{position:relative;font-size:13px;padding:8px 12px}.top .nq.on{background:var(--ac);color:#fff}`;document.head.appendChild(c)}
render();
function tab(t){if(lk()&&t!="bt"){sfx("no");return}sfx("click");TAB=t;cm2();render()}
function hdr(){const off=k=>lk()&&k!="bt"?" disabled":"";
 const t=(k,l)=>`<button class="mn-${k}${TAB==k?" on":""}"${off(k)}${TAB==k?' aria-current="page"':""} onclick="tab('${k}')"><i>${NAVI[k]}</i>${l}</button>`;
 return `<div class="top"><span>💎 ${S.d} · 💚 ${S.em||0}</span><span><button onclick="vm()">${mute?"🔇":"🔊"}</button> <button onclick="bk()">💾</button>${ADM()?` <button onclick="free()">+1000 💎 (test)</button>`:""}</span></div><nav class="tabs mnav${lk()&&TAB=="bt"?" hide":""}">${t("col","Collection")}${t("team","Team")}${t("gacha","Gacha")}${t("shop","Shop")}${t("bt","Combat")}</nav>`}
function cl(){const o=["Special","SEC","LR","UR","SSR","SR","R","N"],l=POOL.filter(c=>!["SEC","Special"].includes(c.r)||S.col[c.n]).sort((a,b)=>(a.b||0)-(b.b||0)||o.indexOf(a.r)-o.indexOf(b.r));
 return FIL=="sh"?l.filter(c=>S.sh[c.n]).map(c=>({...c,sh:1})):l}
function fl(f){sfx("click");FIL=f;render()}
function renderTab(){
 const L=POOL.filter(c=>!["SEC","Special"].includes(c.r)||S.col[c.n]),own=L.filter(c=>S.col[c.n]).length,ns=Object.keys(S.sh).filter(n=>S.sh[n]).length;
 let h=hdr();
 if(TAB=="col"&&COLT=="eqp"&&window.eqInvHTML){h+=eqInvHTML()}else if(TAB=="col"&&COLT=="res"){h+=typeof resHTML=="function"?resHTML():itemsHTML()}else if(TAB=="col"&&COLT=="item"){h+=itemsHTML()}else if(TAB=="col"){
  const l=cl();
  h+=`<h3>Collection · ${own}/${L.length}</h3>${colTabs()}<div class="fl"><button class="${FIL=="all"?"on":""}" onclick="fl('all')">Toutes</button><button class="${FIL=="sh"?"on":""}" onclick="fl('sh')">✨ Shiny (${ns})</button><button style="background:#1faa6b;color:#fff" onclick="SMSG='';dm()">♻️ Vendre doublons</button></div>`;
  h+=l.length?`<div class="grid">${l.map((c,i)=>(i&&(c.b||0)==(l[i-1].b||0)?"":`<h4 class="bh">${bi(BN[c.b||0])} ${BN[c.b||0].n}</h4>`)+`<div onclick="op(${i})">${kard(c,0,S.col[c.n]?"":"lock")}</div>`).join("")}</div>`:`<p class="hint">Aucune carte shiny pour l’instant (0,1 % par carte tirée).</p>`;
 }else if(TAB=="shop")h+=shopHTML();else if(TAB=="bt")h+=btHTML();else h+=teamHTML();
 document.getElementById("w").innerHTML=h}
function bi(b){return b.i?`<span class="bi ${b.i}"></span>`:b.e}
function bs(d){sfx("click");BST=(BST+d+BN.length)%BN.length;render()}
function bc(){sfx("click");const b=BN[BST],L=POOL.filter(c=>(c.b||0)==BST),f=w=>String(w).replace(".",",");
 box().innerHTML=`<div class="mb pm"><h2>${bi(b)} ${b.n}</h2>`+["LR","UR","SSR","SR","R","N"].map(r=>`<h4 class="bh">${r} · ${f(R[r].w)} %</h4><div class="grid">${L.filter(c=>c.r==r).map(c=>kard(c,0,S.col[c.n]?"":"lock")).join("")}</div>`).join("")+`<h4 class="bh">SEC · ${f(R.SEC.w)} %</h4><p class="hint">❓ Carte secrète : ???</p><div class="fl"><button onclick="cm2()">Fermer</button></div></div>`}
