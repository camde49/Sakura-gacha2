/* =====================================================================
   ÉCRAN DE VICTOIRE / DE DÉFAITE
   Chargé EN DERNIER (voir FILES dans js/accounts/accounts.js). S'affiche tout seul à la fin d'un combat
   (combat libre, tour, donjon… tous les modes qui affichent le bloc « Victoire ! / Défaite… » habituel).
   Ce fichier ne change AUCUNE mécanique et ne touche pas aux récompenses : il présente le résultat.
   · Victoire : rayons dorés, pluie de confettis, titre doré, 💎 gagnés avec compteur animé.
   · Défaite : ambiance sombre, braises qui tombent, titre rouge, rappel de ce qui restait à vaincre.
   · Dans les deux cas : récapitulatif de ton équipe et des adversaires (barres de vie, K.O.), tours, survivants,
     infos du mode (série du combat libre, première victoire de la tour…) et les mêmes boutons que d'habitude
     (Rejouer, Étage suivant, Retour à la tour…). « Voir le combat » ferme l'écran pour relire le journal.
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

function close(){const o=document.getElementById("rsv");if(o)o.remove()}
window.rsClose=close;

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
 const stats=[["⏱️","Tours",(+b.round>0?b.round:"–")],["👥","Survivants",alive+" / "+P.length],[win?"🎯":"⚔️",win?"Ennemis vaincus":"Ennemis restants",win?dead+" / "+E.length:left+" / "+E.length]];
 const btn=[...bres.querySelectorAll(".row1 button")].filter(x=>!x.disabled).map((x,i)=>{
  const oc=x.getAttribute("onclick")||"";
  return`<button class="${i?"sec":"pri"}" onclick="rsClose();${oc.replace(/"/g,"&quot;")}">${x.innerHTML}</button>`}).join("");
 const o=document.createElement("div");o.id="rsv";o.className=win?"win":"lose";
 o.innerHTML=`<div class="rsc"></div><div class="rsk">
  ${win?'<div class="rsy"></div>':""}
  <div class="rsh"><small>${win?"Combat terminé":"Combat terminé"}</small><h2>${win?"VICTOIRE !":"DÉFAITE…"}</h2><p>${sub}</p></div>
  ${b.gain>0?`<div class="rsg"><span>💎</span><b>+<em id="rsn">0</em></b><small>diamants gagnés</small></div>`:""}
  ${chips.length?`<div class="rschips">${chips.map(c=>`<span>${c}</span>`).join("")}</div>`:""}
  <div class="rsr"><div class="rst">Ton équipe</div><div class="rsrow">${P.map(unit).join("")}</div>
   <div class="rst">Adversaires</div><div class="rsrow">${E.map(unit).join("")}</div></div>
  <div class="rsst">${stats.map(([i,a,v])=>`<div><small>${i} ${a}</small><b>${v}</b></div>`).join("")}</div>
  ${notes.length?`<div class="rsn">${notes.map(n=>`<p>${n}</p>`).join("")}</div>`:""}
  ${win?"":`<p class="rstip">💡 ${pick(TIPS)}</p>`}
  <div class="rsbt">${btn}</div>
  <button class="rsv" onclick="rsClose()">Voir le combat</button></div>`;
 document.body.appendChild(o);
 confetti(o,win);
 if(b.gain>0)setTimeout(()=>countUp(document.getElementById("rsn"),b.gain),450)}

const _btHTML=btHTML;
btHTML=function(){
 const h=_btHTML.apply(this,arguments);
 try{
  const b=typeof B!="undefined"?B:null;
  if(!b){close()}
  else if(b.over&&!b.rsd&&typeof h=="string"&&h.indexOf('class="bres"')>=0){
   b.rsd=1;setTimeout(()=>{try{show(b)}catch(e){console.error("[écran de fin]",e)}},850)}}
 catch(e){console.error("[écran de fin]",e)}
 return h};

const css=document.createElement("style");css.id="rscss";css.textContent=`
#rsv{position:fixed;inset:0;z-index:32;display:flex;align-items:center;justify-content:center;padding:14px;box-sizing:border-box;color:#fff;overflow:hidden;animation:rsFade .35s both}
#rsv.win{background:radial-gradient(circle at 50% 30%,rgba(255,200,80,.5),rgba(40,18,90,.93) 62%)}
#rsv.lose{background:radial-gradient(circle at 50% 35%,rgba(140,20,40,.5),rgba(8,4,16,.95) 66%)}
.rsc{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.rsf{position:absolute;top:0;display:block}
.rsk{position:relative;width:100%;max-width:420px;max-height:100%;overflow:auto;display:flex;flex-direction:column;align-items:center;gap:12px;padding:20px 16px 16px;border-radius:24px;box-sizing:border-box;-webkit-overflow-scrolling:touch;animation:rsPop .55s cubic-bezier(.2,1.25,.4,1) both}
#rsv.win .rsk{background:linear-gradient(180deg,rgba(63,40,130,.96),rgba(30,18,70,.97));border:2px solid #ffd34a;box-shadow:0 0 40px -4px rgba(255,211,74,.7),0 16px 50px rgba(0,0,0,.6)}
#rsv.lose .rsk{background:linear-gradient(180deg,rgba(42,22,52,.97),rgba(16,8,26,.98));border:2px solid #b3122b;box-shadow:0 0 36px -6px rgba(255,40,70,.6),0 16px 50px rgba(0,0,0,.7)}
.rsy{position:absolute;left:50%;top:-30px;width:520px;height:520px;margin-left:-260px;pointer-events:none;opacity:.6;animation:rsSpin 14s linear infinite;
 background:repeating-conic-gradient(rgba(255,214,90,.5) 0 6deg,transparent 6deg 18deg);-webkit-mask:radial-gradient(circle,#000 0,transparent 62%);mask:radial-gradient(circle,#000 0,transparent 62%)}
.rsh{position:relative;text-align:center}
.rsh small{display:block;font-size:11px;font-weight:800;letter-spacing:.3em;text-transform:uppercase;opacity:.75}
.rsh h2{margin:4px 0 2px;font-size:44px;line-height:1.05;font-weight:900;letter-spacing:.06em;animation:rsTitle .7s .15s cubic-bezier(.2,1.5,.4,1) both}
#rsv.win .rsh h2{background:linear-gradient(180deg,#fff7c2,#ffd34a 55%,#ff9a2f);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 14px rgba(255,200,60,.8)) drop-shadow(0 3px 0 rgba(120,60,0,.6))}
#rsv.lose .rsh h2{background:linear-gradient(180deg,#ffb3b3,#d6283f 55%,#6e0a1c);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 12px rgba(220,30,60,.7)) drop-shadow(0 3px 0 #000);animation:rsTitle .7s .15s cubic-bezier(.2,1.5,.4,1) both,rsShake .5s .8s}
.rsh p{margin:0;font-size:14px;font-weight:700;opacity:.92}
.rsg{display:flex;align-items:center;justify-content:center;gap:8px;padding:8px 18px;border-radius:16px;background:rgba(255,211,74,.16);border:1px solid rgba(255,211,74,.55);animation:rsPop .5s .35s both}
.rsg span{font-size:28px}.rsg b{font-size:30px;font-weight:900;color:#ffd34a;text-shadow:0 0 12px rgba(255,200,60,.6)}.rsg em{font-style:normal}
.rsg small{font-size:11px;opacity:.85;align-self:flex-end;padding-bottom:5px}
.rschips{display:flex;flex-wrap:wrap;gap:6px;justify-content:center}
.rschips span{padding:4px 10px;border-radius:10px;font-size:12px;font-weight:800;background:linear-gradient(135deg,#ffd34a,#ff9a2f);color:#2a1b4a}
.rsr{width:100%;display:flex;flex-direction:column;gap:4px}
.rst{font-size:10.5px;font-weight:900;letter-spacing:.1em;text-transform:uppercase;opacity:.7;margin-top:2px}
.rsrow{display:flex;flex-wrap:wrap;gap:7px;justify-content:center}
.rsu{position:relative;width:54px;height:72px;border-radius:10px;overflow:hidden;background:rgba(255,255,255,.1);border:2px solid rgba(255,255,255,.25)}
.rsu .ca,.rsu .em{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:30px}
.rsu .ca{background-position:center 8%}
.rsu.bs{border-color:#ffcf4a}
.rsu.ko .ca,.rsu.ko .em{filter:grayscale(1) brightness(.45)}
.rsu s{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;text-decoration:none;font-size:22px}
.rsb{position:absolute;left:3px;right:3px;bottom:3px;height:5px;border-radius:3px;background:rgba(0,0,0,.6);overflow:hidden}
.rsb div{height:100%;background:#4cd964}
.rsu.ko .rsb div{background:#ff4d6d}
.rsst{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;width:100%}
.rsst div{display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px;border-radius:12px;background:rgba(255,255,255,.09)}
.rsst small{font-size:10.5px;opacity:.8;text-align:center}.rsst b{font-size:17px}
.rsn{width:100%;display:flex;flex-direction:column;gap:4px;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.07)}
.rsn p{margin:0;font-size:12.5px;text-align:center}
.rstip{margin:0;font-size:12px;opacity:.85;text-align:center}
.rsbt{display:flex;flex-direction:column;gap:8px;width:100%}
.rsbt button{width:100%;padding:13px 10px;font-size:16px;border-radius:14px}
.rsbt .pri{color:#2a1b4a;font-weight:900;background:linear-gradient(135deg,#ffe27a,#ffb02f);box-shadow:0 4px 0 #c27a12}
#rsv.lose .rsbt .pri{color:#fff;background:linear-gradient(135deg,#e0394a,#a8122b);box-shadow:0 4px 0 #5e0716}
.rsbt .sec{background:rgba(255,255,255,.16);color:#fff}
.rsv{background:none!important;color:#fff;opacity:.75;font-size:13px;padding:6px;text-decoration:underline;font-weight:600}
@keyframes rsFade{from{opacity:0}to{opacity:1}}
@keyframes rsPop{from{opacity:0;transform:scale(.8) translateY(20px)}to{opacity:1;transform:none}}
@keyframes rsTitle{from{opacity:0;transform:scale(2.4);letter-spacing:.4em}to{opacity:1;transform:none;letter-spacing:.06em}}
@keyframes rsSpin{to{transform:rotate(360deg)}}
@keyframes rsShake{0%,100%{transform:none}20%{transform:translateX(-7px)}40%{transform:translateX(7px)}60%{transform:translateX(-4px)}80%{transform:translateX(4px)}}
@media (prefers-reduced-motion:reduce){#rsv *{animation:none!important}}
`;
if(!document.getElementById("rscss"))document.head.appendChild(css);
})();
