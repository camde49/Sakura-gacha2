/* =====================================================================
   ÉCRAN DE VICTOIRE / DE DÉFAITE
   Chargé EN DERNIER (voir FILES dans js/accounts/accounts.js). S'affiche tout seul à la fin d'un combat
   (combat libre, tour, donjon… tous les modes qui affichent le bloc « Victoire ! / Défaite… » habituel).
   Ce fichier ne change AUCUNE mécanique et ne touche pas aux récompenses : il présente le résultat.
   · Plein écran : grande illustration (ton MVP en victoire, l'adversaire le plus fort en défaite), titre incliné,
     compteur de 💎, liste de ton équipe avec PV et dégâts. Or et confettis en victoire, rouge et braises en défaite.
   · Dans les deux cas : récapitulatif de ton équipe et des adversaires (barres de vie, K.O.), tours, survivants,
     infos du mode (série du combat libre, première victoire de la tour…) et les mêmes boutons que d'habitude
     (Rejouer, Étage suivant, Retour à la tour…). « Voir le combat » ferme l'écran ; « Résultat » le rouvre.
   · Trois onglets : Résumé (MVP, équipes), Statistiques (par combattant) et Journal (battle-journal.js).
   Les infos du mode sont lues dans le bloc de résultat existant : aucun mode n'a besoin d'être modifié.
   ===================================================================== */
(function(){
"use strict";
if(typeof btHTML!="function")return;

const REAL=u=>u&&!u.dbl&&!u.owner&&!u.djSum;
const num=v=>(+v||0).toLocaleString("fr-FR");
const art=u=>{try{return bacl(u)}catch(e){return""}};
const hpp=u=>Math.max(0,Math.min(100,(u.hp||0)/(u.mh||1)*100));
const TIPS=["Une équipe équilibrée (tank, soutien, dégâts) tient plus longtemps.","Pense à équiper tes objets et à nourrir tes cartes pour gagner des niveaux.","Garde ton ultime pour les moments où il change le combat.","Regarde la fiche des adversaires (ⓘ) : leurs passifs peuvent tout changer.","Change l’ordre de ton équipe ou tes cartes avant de réessayer."];
const LOSS=["Ton équipe est tombée…","Les adversaires l’emportent cette fois.","Ce n’était pas la bonne stratégie."];
const WIN=["Bien joué !","Ton équipe sort victorieuse !","Quelle belle performance !"];
const pick=a=>a[Math.random()*a.length|0];

function unit(u){
 const a=art(u),ko=u.hp<=0;
 return`<div class="rsu${ko?" ko":""}${u.boss?" bs":""}" title="${u.n}">${a?`<i class="ca ${a}"></i>`:`<i class="em">${u.e}</i>`}${ko?"<s>💀</s>":""}<div class="rsb"><div style="width:${hpp(u)}%"></div></div></div>`}

function close(){const o=document.getElementById("rsv");if(o)o.remove();const r=document.getElementById("rsre");if(r)r.remove()}
window.rsClose=close;

const METRICS=[["dmg","⚔️","Dégâts infligés"],["taken","🛡️","Dégâts reçus"],["heal","💚","Soins"],["kills","☠️","K.O."]];
let view=null;   /* combat affiché : {b,tab,metric,filter} */
const stats=()=>window.SGJ?SGJ.stats(view.b):[];
const portrait=u=>{const a=art(u);return a?`<i class="ca ${a}"></i>`:`<i class="em">${u.e}</i>`};
/* meilleur combattant d'un camp : dégâts + soins + une part des dégâts encaissés, bonus par K.O. */
const score=r=>r.dmg+r.heal+r.taken*.35+r.kills*150;
const best=side=>stats().filter(x=>x.side==side&&score(x)>0).sort((a,b)=>score(b)-score(a))[0];
/* illustration d'en-tête : ton MVP en victoire, l'adversaire le plus fort en défaite */
function hero(win,P,E){
 const r=best(win?"p":"e"),L=win?P:E,u=r?r.u:(L.find(x=>x.hp>0)||L[0]);if(!u)return"";
 const a=art(u);
 return`<div class="rxart">${a?`<i class="ca ${a}"></i>`:`<i class="em">${u.e}</i>`}</div>
  <div class="rxwho"><small>${win?"👑 MVP":"Vainqueur adverse"}</small><b>${u.n}</b>${r?`<span>⚔️ ${num(r.dmg)}${r.heal?` · 💚 ${num(r.heal)}`:""}${r.kills?` · ☠️ ${r.kills}`:""}</span>`:""}</div>`}
/* ton équipe, une ligne par personnage : PV restants et part des dégâts */
function roster(P){
 const L=stats(),of=u=>L.find(r=>r.u===u),total=P.reduce((n,u)=>n+((of(u)||{}).dmg||0),0);
 return P.map((u,i)=>{const r=of(u)||{dmg:0},pc=total?Math.round(r.dmg/total*100):0,ko=u.hp<=0;
  return`<div class="rxrow${ko?" ko":""}" style="--i:${i}"><div class="rxpic">${portrait(u)}</div>
   <div class="rxinfo"><b>${u.n}</b><div class="rxhp"><i style="width:${hpp(u)}%"></i></div><small>${ko?"K.O.":`${num(Math.ceil(u.hp))} / ${num(u.mh)} PV`}</small></div>
   <div class="rxdmg"><b>${num(r.dmg)}</b><small>dégâts · ${pc} %</small></div></div>`}).join("")}
function statsHTML(){
 const m=view.metric,list=stats().filter(r=>REAL(r.u)||r.dmg||r.heal||r.taken);
 const max=Math.max(1,...list.map(r=>r[m]));
 const rows=side=>list.filter(r=>r.side==side).sort((a,b)=>b[m]-a[m]).map(r=>{
  const extra=[r.crit?`💥 ${r.crit} critique${r.crit>1?"s":""}`:"",r.dodge?`💨 ${r.dodge} esquive${r.dodge>1?"s":""}`:"",r.shield?`🛡️ ${num(r.shield)} absorbés`:"",r.best?`Meilleur coup ${num(r.best)}`:""].filter(Boolean).join(" · ");
  return`<div class="rxline s-${side}"><div class="rsmi">${portrait(r.u)}</div><div><span><b>${r.u.n}</b><em>${num(r[m])}</em></span><p><i style="width:${r[m]/max*100}%"></i></p>${extra?`<small>${extra}</small>`:""}</div></div>`}).join("");
 return`<div class="jrf">${METRICS.map(([id,i,n])=>`<button class="${m==id?"on":""}" onclick="rsMetric('${id}')">${i} ${n}</button>`).join("")}</div>
  ${list.length?`<div class="rst">Ton équipe</div>${rows("p")}<div class="rst">Adversaires</div>${rows("e")}`:`<p class="jre">Aucune statistique pour ce combat.</p>`}`}
function logHTML(){
 if(!window.SGJ)return`<p class="jre">Journal indisponible.</p>`;
 return SGJ.chips(view.filter,"rsFilter")+`<div class="rslog">${SGJ.listHTML(view.b,view.filter)}</div>`}
function paneHTML(){
 const o=document.getElementById("rsv");if(!o)return;
 o.querySelectorAll(".rstabs button").forEach(x=>x.classList.toggle("on",x.dataset.t==view.tab));
 o.querySelector(".rsp0").hidden=view.tab!="sum";
 const p=o.querySelector(".rsp1");p.hidden=view.tab=="sum";
 p.innerHTML=view.tab=="stats"?statsHTML():view.tab=="log"?logHTML():""}
window.rsTab=t=>{view.tab=t;paneHTML();const k=document.querySelector("#rsv .rsbody");if(k)k.scrollTop=0};
window.rsMetric=m=>{view.metric=m;paneHTML()};
window.rsFilter=f=>{view.filter=f;paneHTML()};
/* « Voir le combat » : on ferme l'écran et on laisse un bouton pour le rouvrir */
window.rsPeek=()=>{const b=view&&view.b;close();if(!b)return;
 const x=document.createElement("button");x.id="rsre";x.textContent="📊 Résultat";x.onclick=()=>show(b);document.body.appendChild(x)};

function confetti(o,win){
 const b=o.querySelector(".rsc");if(!b||!b.animate)return;
 const C=win?["#ffd34a","#ff6fa8","#ffffff","#7be0ff","#b78cff","#6dffb4"]:["#7a1d2e","#b3122b","#444","#222","#ff6a3d"];
 const n=win?44:26;
 for(let i=0;i<n;i++){
  const e=document.createElement("i"),s=win?6+Math.random()*7:3+Math.random()*4;
  e.className="rsf";e.style.cssText=`left:${Math.random()*100}%;width:${s}px;height:${win?s*(Math.random()<.5?1:.45):s}px;background:${C[i%C.length]};border-radius:${win&&Math.random()<.6?"2px":"50%"}`;
  b.appendChild(e);
  const dx=Math.random()*80-40,t=win?2200+Math.random()*1800:3200+Math.random()*2200;
  e.animate(win
   ?[{transform:"translate(0,-20px) rotate(0)",opacity:1},{transform:`translate(${dx}px,105vh) rotate(${Math.random()*720-360}deg)`,opacity:1}]
   :[{transform:"translate(0,-20px)",opacity:0},{opacity:.9,offset:.15},{transform:`translate(${dx}px,105vh)`,opacity:0}],
   {duration:t,delay:Math.random()*1400,iterations:Infinity,easing:"linear"})}}

function countUp(el,to){
 if(!el)return;const t0=performance.now(),D=900;
 (function f(t){const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);el.textContent=num(Math.round(to*e));if(k<1)requestAnimationFrame(f)})(t0)}

function show(b){
 if(typeof B=="undefined"||B!==b||!b.over)return;
 const bres=document.querySelector(".bres");if(!bres)return;
 close();
 if(window.SGJ){SGJ.sync();SGJ.close()}
 view={b,tab:"sum",metric:"dmg",filter:"all"};
 const win=b.over=="p",P=(b.P||[]).filter(REAL),E=(b.E||[]).filter(REAL),
  alive=P.filter(u=>u.hp>0).length,dead=E.filter(u=>u.hp<=0).length,left=E.length-dead;
 /* infos du mode : lignes « hint » du bloc de résultat existant (la ligne 🎁 gain est remplacée par le compteur) */
 const notes=[];let extra="";
 bres.querySelectorAll(".hint").forEach(h=>{
  const t=(h.textContent||"").trim();if(!t)return;
  if(/^🎁/.test(t)){const m=t.match(/\(([^)]+)\)/);if(m)extra=m[1];else if(!b.gain)notes.push(t)}else notes.push(t)});
 if(extra&&!/première|boss/i.test(extra))notes.push("🎁 "+extra);
 const w=b.tw,f=b.frs;
 const sub=win?(w&&w.f?`Étage ${w.f} terminé`:(f&&S.fw>1?`🔥 Série de ${S.fw} victoires`:pick(WIN))):(w&&w.f?`Tu bloques à l’étage ${w.f}`:(f&&f.lost>0?`Série de ${f.lost} victoire${f.lost>1?"s":""} perdue`:pick(LOSS)));
 const chips=[];
 if(extra&&/première/i.test(extra))chips.push("🏆 Première victoire");
 if(extra&&/boss/i.test(extra))chips.push("👑 Boss vaincu");
 if(b.first&&!chips.length)chips.push("🏆 Première victoire");
 const kpis=[["⏱️","Tours",(+b.round>0?b.round:"–")],["👥","Survivants",alive+" / "+P.length],[win?"🎯":"⚔️",win?"Ennemis vaincus":"Ennemis restants",win?dead+" / "+E.length:left+" / "+E.length]];
 const btn=[...bres.querySelectorAll(".row1 button")].filter(x=>!x.disabled).map((x,i)=>{
  const oc=x.getAttribute("onclick")||"";
  return`<button class="${i?"sec":"pri"}" onclick="rsClose();${oc.replace(/"/g,"&quot;")}">${x.innerHTML}</button>`}).join("");
 const o=document.createElement("div");o.id="rsv";o.className=win?"win":"lose";
 o.innerHTML=`<div class="rsc"></div><div class="rxbox">
  <header class="rxhero">${hero(win,P,E)}
   ${b.gain>0?`<div class="rxgain">💎 <b>+<em id="rsn">0</em></b></div>`:""}
   <div class="rxtitle"><h2>${win?"VICTOIRE":"DÉFAITE"}</h2><p>${sub}</p></div></header>
  <section class="rxpanel">
   <div class="rstabs">${[["sum","Résumé"],["stats","Statistiques"],["log","Journal"]].map(([t,n])=>`<button data-t="${t}" class="${t=="sum"?"on":""}" onclick="rsTab('${t}')">${n}</button>`).join("")}</div>
   <div class="rsbody">
    <div class="rsp rsp0">
     <div class="rxkpi">${kpis.map(([i,a,v])=>`<div><b>${v}</b><small>${a}</small></div>`).join("")}</div>
     ${chips.length?`<div class="rschips">${chips.map(c=>`<span>${c}</span>`).join("")}</div>`:""}
     <div class="rst">Ton équipe</div>${roster(P)}
     <div class="rst">Adversaires</div><div class="rsrow">${E.map(unit).join("")}</div>
     ${notes.length?`<div class="rsn">${notes.map(n=>`<p>${n}</p>`).join("")}</div>`:""}
     ${win?"":`<p class="rstip">💡 ${pick(TIPS)}</p>`}
    </div>
    <div class="rsp rsp1" hidden></div>
   </div>
   <footer class="rsbt">${btn}<button class="rsv" onclick="rsPeek()">👁️<span>Voir le combat</span></button></footer>
  </section></div>`;
 document.body.appendChild(o);
 confetti(o,win);
 if(b.gain>0)setTimeout(()=>countUp(document.getElementById("rsn"),b.gain),450)}

const _btHTML=btHTML;
btHTML=function(){
 const h=_btHTML.apply(this,arguments);
 try{
  const b=typeof B!="undefined"?B:null;
  if(!b||!b.over||(view&&view.b!==b)){close()}
  if(b&&b.over&&!b.rsd&&typeof h=="string"&&h.indexOf('class="bres"')>=0){
   b.rsd=1;setTimeout(()=>{try{show(b)}catch(e){console.error("[écran de fin]",e)}},850)}}
 catch(e){console.error("[écran de fin]",e)}
 return h};

const css=document.createElement("style");css.id="rscss";css.textContent=`
#rsv{--ac:#ffd34a;--ac2:#ff9a2f;--bg:#150f2e;position:fixed;inset:0;z-index:32;display:flex;justify-content:center;color:#fff;overflow:hidden;background:rgba(6,3,16,.92);animation:rsFade .35s both}
#rsv.lose{--ac:#ff4d63;--ac2:#b3122b;--bg:#160a14}
.rsc{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:2}
.rsf{position:absolute;top:0;display:block}
.rxbox{position:relative;display:flex;flex-direction:column;width:100%;max-width:480px;height:100%;background:var(--bg);overflow:hidden}
.rxhero{position:relative;flex:none;height:36%;min-height:190px;overflow:hidden;background:linear-gradient(160deg,var(--ac2),var(--bg) 80%)}
.rxart{position:absolute;inset:0;animation:rxZoom 1.2s cubic-bezier(.2,.8,.2,1) both}
.rxart i{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:90px;background-size:cover;background-position:center 15%}
#rsv.lose .rxart{filter:saturate(.55) brightness(.75)}
.rxhero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.25),transparent 30%,transparent 45%,var(--bg) 98%),linear-gradient(90deg,color-mix(in srgb,var(--ac2) 45%,transparent),transparent 55%)}
.rxwho{position:absolute;z-index:1;top:calc(12px + env(safe-area-inset-top));left:0;padding:6px 16px 7px 14px;background:rgba(8,4,18,.72);border-left:4px solid var(--ac);clip-path:polygon(0 0,100% 0,calc(100% - 10px) 100%,0 100%);max-width:62%}
.rxwho small,.rxwho b,.rxwho span{display:block}
.rxwho small{font-size:10px;font-weight:900;letter-spacing:.12em;text-transform:uppercase;color:var(--ac)}
.rxwho b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rxwho span{font-size:11px;opacity:.85}
.rxgain{position:absolute;z-index:1;top:calc(12px + env(safe-area-inset-top));right:12px;padding:7px 14px;border-radius:99px;font-size:18px;background:rgba(8,4,18,.75);border:1.5px solid var(--ac);animation:rsPop .5s .5s both}
.rxgain b{color:var(--ac)}.rxgain em{font-style:normal}
.rxtitle{position:absolute;z-index:1;left:16px;right:16px;bottom:2px}
.rxtitle h2{margin:0;font-size:clamp(46px,14vw,68px);line-height:.95;font-weight:900;font-style:italic;letter-spacing:-.01em;color:#fff;text-shadow:3px 3px 0 var(--ac2),0 0 24px color-mix(in srgb,var(--ac) 70%,transparent);animation:rxSlide .55s .15s cubic-bezier(.2,1.3,.4,1) both}
.rxtitle p{margin:4px 0 0;font-size:13px;font-weight:700;color:var(--ac)}
.rxpanel{position:relative;flex:1;min-height:0;display:flex;flex-direction:column;padding:0 14px}
.rstabs{flex:none;display:flex;gap:18px;border-bottom:1px solid rgba(255,255,255,.14)}
.rstabs button{padding:11px 2px 9px;border-radius:0;background:none;box-shadow:none;color:#ffffff80;font-size:13px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;border-bottom:3px solid transparent}
.rstabs button.on{color:#fff;border-bottom-color:var(--ac)}
.rsbody{flex:1;min-height:0;overflow-y:auto;padding:12px 0;-webkit-overflow-scrolling:touch}
.rsp{display:flex;flex-direction:column;gap:8px}
.rsp[hidden]{display:none}
.rsp>*{flex:none}
.rxkpi{display:flex}
.rxkpi div{flex:1;text-align:center;border-left:1px solid rgba(255,255,255,.14)}.rxkpi div:first-child{border-left:0}
.rxkpi b{display:block;font-size:22px;font-weight:900;font-style:italic;line-height:1.1}.rxkpi small{font-size:10px;text-transform:uppercase;letter-spacing:.08em;opacity:.6}
.rschips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.rschips span{padding:4px 12px;border-radius:99px;font-size:12px;font-weight:800;background:var(--ac);color:var(--bg)}
.rst{font-size:10.5px;font-weight:900;letter-spacing:.14em;text-transform:uppercase;color:var(--ac);margin-top:6px}
.rxrow{display:flex;align-items:center;gap:11px;padding:6px 12px 6px 6px;border-radius:12px;background:linear-gradient(90deg,rgba(255,255,255,.11),rgba(255,255,255,.03));animation:rxSlide .4s calc(.25s + var(--i) * .08s) both}
.rxpic{position:relative;flex:none;width:48px;height:56px;border-radius:9px;overflow:hidden;background:rgba(255,255,255,.1)}
.rxpic i,.rsmi i{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:26px;background-position:center 8%}
.rxrow.ko .rxpic{filter:grayscale(1) brightness(.55)}
.rxinfo{flex:1;min-width:0}.rxinfo b{display:block;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rxhp{height:5px;margin:5px 0 3px;border-radius:3px;background:rgba(0,0,0,.5);overflow:hidden}.rxhp i{display:block;height:100%;background:#4cd964}
.rxinfo small,.rxdmg small{display:block;font-size:10px;opacity:.65}
.rxrow.ko .rxinfo small{color:#ff6b7d;opacity:1;font-weight:900}
.rxdmg{flex:none;text-align:right}.rxdmg b{font-size:19px;font-weight:900;font-style:italic;color:var(--ac)}
.rsrow{display:flex;flex-wrap:wrap;gap:6px}
.rsu{position:relative;width:46px;height:58px;border-radius:9px;overflow:hidden;background:rgba(255,255,255,.1)}
.rsu .ca,.rsu .em{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:24px}
.rsu .ca{background-position:center 8%}
.rsu.bs{box-shadow:0 0 0 2px #ffcf4a inset}
.rsu.ko .ca,.rsu.ko .em{filter:grayscale(1) brightness(.45)}
.rsu s{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-decoration:none;font-size:20px}
.rsb{position:absolute;left:3px;right:3px;bottom:3px;height:4px;border-radius:3px;background:rgba(0,0,0,.6);overflow:hidden}
.rsb div{height:100%;background:#4cd964}
.rsn{display:flex;flex-direction:column;gap:4px;padding:9px 11px;border-radius:10px;border-left:3px solid var(--ac);background:rgba(255,255,255,.06)}
.rsn p,.rstip{margin:0;font-size:12.5px}
.rstip{opacity:.75;text-align:center}
.rsp1 .jrf{flex-wrap:wrap}.rsp1 .jrf button{flex:1 0 40%}
.rxline{display:flex;gap:9px;align-items:center;padding:6px 8px;border-radius:12px;background:rgba(255,255,255,.07)}
.rxline>div:last-child{flex:1;min-width:0}
.rxline span{display:flex;justify-content:space-between;gap:8px;font-size:12.5px}.rxline b{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.rxline em{font-style:normal;font-weight:900}
.rxline p{margin:3px 0;height:7px;border-radius:4px;background:rgba(0,0,0,.45);overflow:hidden}.rxline p i{display:block;height:100%;background:#5ab8ff}.rxline.s-e p i{background:#ff5d6c}
.rxline small{display:block;font-size:10.5px;opacity:.75}
.rsmi{position:relative;flex:none;width:40px;height:48px;border-radius:9px;overflow:hidden;background:rgba(255,255,255,.1)}
.rslog{display:flex;flex-direction:column;gap:4px}
.rsbt{flex:none;display:flex;gap:8px;padding:10px 0 calc(12px + env(safe-area-inset-bottom));border-top:1px solid rgba(255,255,255,.14)}
.rsbt button{padding:14px 10px;font-size:15px;border-radius:12px;box-shadow:none}
.rsbt .pri{flex:1.4;color:var(--bg);font-weight:900;font-style:italic;text-transform:uppercase;letter-spacing:.04em;background:linear-gradient(135deg,var(--ac),var(--ac2))}
#rsv.lose .rsbt .pri{color:#fff}
.rsbt .sec{flex:1;background:rgba(255,255,255,.14);color:#fff}
.rsbt .rsv{flex:none;min-width:56px;background:rgba(255,255,255,.08);color:#fff}
.rsbt .rsv span{display:none}
.rsbt .rsv:only-child{flex:1}.rsbt .rsv:only-child span{display:inline;margin-left:8px}
@media (min-width:900px){
 #rsv{align-items:center}
 .rxbox{flex-direction:row;max-width:920px;height:min(620px,92vh);border-radius:20px;border:1px solid rgba(255,255,255,.14);box-shadow:0 24px 70px rgba(0,0,0,.6)}
 .rxhero{width:44%;height:auto}
 .rxpanel{padding:6px 22px 0}}
#rsre{position:fixed;right:12px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:31;padding:11px 16px;border-radius:99px;font-weight:900;color:#2a1b4a;background:linear-gradient(135deg,#ffe27a,#ffb02f);box-shadow:0 6px 18px rgba(0,0,0,.45)}
@keyframes rsFade{from{opacity:0}to{opacity:1}}
@keyframes rsPop{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:none}}
@keyframes rxZoom{from{opacity:0;transform:scale(1.18)}to{opacity:1;transform:none}}
@keyframes rxSlide{from{opacity:0;transform:translateX(-30px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){#rsv *{animation:none!important}}
`;
if(!document.getElementById("rscss"))document.head.appendChild(css);
})();
