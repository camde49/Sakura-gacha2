/* =====================================================================
   FORMES D'UN PERSONNAGE — bouton « Formes » de la fiche (combat, équipe, collection)
   Affiche, pour chaque forme (de base, transformations, libération…) : l'illustration, les bonus de stats, les attaques et les passifs.
   Chaque forme est appliquée à la suite sur une COPIE du personnage (le combat en cours n'est jamais modifié).
   Pour ajouter un personnage : dans son fichier, ajouter
     (window.FORMVIEW=window.FORMVIEW||{})["Nom de la carte"]=[{n:"Nom de la forme",apply:P=>{ ...modifier l'unité P... }}, ...];
   (apply reçoit l'unité et applique la forme comme le ferait le jeu ; les formes sont cumulées dans l'ordre).
   Les cartes sans entrée FORMVIEW qui ont une transformation (Zarbon, Dodoria, Baek Yoonho…) utilisent transform-view.js.
   Chargé après detail-menu.js.
   ===================================================================== */
(function(){
"use strict";
if(typeof dbx!="function"||typeof mkU!="function"||typeof POOL=="undefined")return;
const KIND=["Attaque de base","Attaque avancée","Attaque ultime"],ST=[["atk","🗡️","Attaque"],["spa","✨","Att. spé"],["def","🛡️","Défense"],["sdf","🔰","Déf. spé"],["spd","⚡","Vitesse"]];
const cache={};
const skinArt=P=>(window.bpFormArt&&bpFormArt(P))||"";
const clone=P=>({unit:{...P,artO:skinArt(P)||P.artO||(()=>{try{return bacl(P)}catch(e){return""}})(),mv:(P.mv||[]).map(m=>m?{...m}:m),ps:[...(P.ps||[])],fst:{...(P.fst||{})}},art:(()=>{try{return bacl(P)}catch(e){return""}})(),mv:(P.mv||[]).map(m=>m?{...m}:m),ps:[...(P.ps||[])],fst:{...(P.fst||{})}});
function build(u){
 const key=u.n+"|"+(u.sh?1:0)+"|"+(window.MKSKIN?1:0)+"|"+((S.eq||{})[u.sh?u.n+"|sh":u.n]||"");
 const c=POOL.find(x=>x.n==u.n);if(!c&&u.n!=="Sung Jin Woo")return null;
 const out=[];const regs=window.FORMVIEW&&FORMVIEW[u.n];
 const svB=B,svR=rb;
 try{B=null;rb=()=>{};
  const P=mkU(c||POOL.find(x=>x.n=="Sung Jin Woo"),"p",u.sh);out.push({n:"Forme de base",...clone(P)});
  if(u.n==="Sung Jin Woo"&&window.SOLO&&window.SOLO.SCOST){Object.keys(window.SOLO.SCOST).forEach(n=>{try{const shadowCard=window.SOLO&&window.SOLO.SHC&&window.SOLO.SHC[n]||{n,e:"",r:"SR",a:5,h:5,b:2,kit:1,s:""};const sh=mkU({...shadowCard},"p",0);sh.isSh=1;sh.owner=P;out.push({n,...clone(sh)})}catch(e){console.error("[ombres]",n,e)}})}else if(regs){for(const f of regs){try{f.apply(P);out.push({n:f.n,...clone(P)})}catch(e){console.error("[formes]",u.n,f.n,e);break}}}
  else{const I=window.trfInfo&&trfInfo(u);if(!I)return null;
   out[0].n=I.from.n;out[0].ps=[...(I.from.ps||[])];
   const tc=POOL.find(x=>x.n==I.to.n),baseTo=tc?mkU(tc,"p",u.sh):mkU({n:I.to.n,e:"",r:u.r||"R",b:2,kit:1,s:""},"p",u.sh),tm=I.to.mv?I.to.mv.map(m=>m?{...m}:m):(baseTo.mv||out[0].mv).map(m=>m?{...m}:m),tp=[...(I.to.ps||baseTo.ps||[])],tu={...baseTo,n:I.to.n,mv:tm.map(m=>m?{...m}:m),ps:[...tp],artO:I.to.art||baseTo.artO||bacl(baseTo)||bacl(P),fst:{...(baseTo.fst||{})}};out.push({n:I.to.n,unit:tu,art:null,mv:tm,ps:tp,fst:{...(tu.fst||{})},note:I.to.note})}}
 catch(e){console.error("[formes]",e);return null}
 finally{B=svB;rb=svR}
 return out}
const forms=u=>{if(!u)return null;const k=u.n+"|"+(u.sh?1:0)+"|"+((S.eq||{})[u.sh?u.n+"|sh":u.n]||"");try{return cache[k]||(cache[k]=build(u))}catch(e){return null}};
window.FVDEBUG={forms,build};
const has=u=>!!(u&&((window.FORMVIEW&&FORMVIEW[u.n])||(window._trfInfo&&_trfInfo(u))));

let cur={s:"f",n:null,i:0};
/* illustration d'une forme (classe .ca) — vide si aucune */
const artOf=f=>(f&&((f.unit&&f.unit.artO)||f.art))||"";
function render(){
 const u=cur.s=="c"?window.CU:cur.s=="f"?window.FU:(typeof B!="undefined"&&B&&B.info);if(!u)return;
 const F=forms(u);if(!F)return;
 cur.base=u;
 const cards=F.map((x,j)=>{
  const a=artOf(x),nm=(x.mv||[]).filter(Boolean).length,np=(x.ps||[]).length,base=j===0;
  return `<button class="fvk${j==cur.i?" on":""}${base?" bs":""}" style="--i:${j}" onclick="fvGo(${j})"><div class="fvth">${a?`<div class="ca ${a}"></div>`:`<div class="em">${u.e||"🔄"}</div>`}<span class="fvbd">${j+1}</span></div><span class="fvi"><b>${x.n}</b><span class="fvtg"><u class="${base?"b":"t"}">${base?"Forme de base":"Transformation / Tag"}</u></span><small>⚔️ ${nm} compétence${nm>1?"s":""} · ✨ ${np} passif${np>1?"s":""}</small>${x.note?`<em>${x.note}</em>`:""}</span><i class="fvar">›</i></button>`}).join("");
 dbx(`<div class="fvh" style="--tc:#ffd34a"><button class="dmx" onclick="dc()" aria-label="Fermer">✕</button><div class="fvhd"><div class="fvic">🔄</div><div class="fvht"><h3>${u.n}</h3><div class="chips"><span class="chip kd">${F.length} forme${F.length>1?"s":""}</span><span class="chip">Choisir une forme</span></div></div></div></div>
  <div class="dmsc fvb"><div class="fvn">Touche une forme pour ouvrir sa fiche complète : illustration, statistiques, attaques et passifs.</div><div class="fvl">${cards}</div></div>
  <div class="dmft">${cur.s=="f"?'<button class="dmb" onclick="fiche()">← Fiche de base</button>':""}<button class="dmc" onclick="dc()">Fermer</button></div>`);
 const p=document.querySelector("#dt .dp");if(p)p.classList.add("dpx")
}
function showForm(i){
 const u=cur.s=="c"?window.CU:cur.s=="f"?window.FU:(typeof B!="undefined"&&B&&B.info);if(!u)return;
 const F=forms(u);if(!F||!F[i])return;
 const f=F[i],preview={...(f.unit||{}),n:f.n,artO:(f.unit&&f.unit.artO)||f.art||"",mv:(f.mv||[]).map(m=>m?{...m}:m),ps:[...(f.ps||[])],fst:{...(f.fst||{})}};
 const oldB=typeof B!="undefined"?B:null;
 try{if(typeof B!="undefined")B=null;window.FU=preview;window.FIO=0;fiche(preview)}
 finally{if(typeof B!="undefined")B=oldB}
 const foot=document.querySelector("#dt .dmft");
 if(foot){const back=document.createElement("button");back.className="dmb";back.textContent="← Choisir une forme";back.onclick=()=>{window.FU=u;render()};foot.insertBefore(back,foot.firstChild)}
 /* barre de miniatures : passer d'une forme à l'autre sans repasser par la liste */
 try{const hd=document.querySelector("#dt .dp .dmh");
  if(hd&&F.length>1){const sw=document.createElement("div");sw.className="fvsw";
   sw.innerHTML=F.map((x,j)=>{const a=artOf(x);return `<button class="${j==i?"on":""}" onclick="fvSw(${j})"><div class="fvsth">${a?`<div class="ca ${a}"></div>`:`<div class="em">${u.e||"🔄"}</div>`}</div><small>${j===0?"Base":x.n}</small></button>`}).join("");
   hd.insertAdjacentElement("afterend",sw);
   const on=sw.querySelector("button.on");if(on&&on.scrollIntoView)try{on.scrollIntoView({inline:"center",block:"nearest"})}catch(e){}}}
 catch(e){console.error("[formes] barre",e)}
}
window.fvGo=function(i){try{sfx("click")}catch(e){}cur.i=i;window.FIO=0;showForm(i)};
/* depuis la fiche d'une forme : FU contient la copie de la forme, on remet d'abord le personnage d'origine */
window.fvSw=function(i){if(cur.s=="f"&&cur.base)window.FU=cur.base;window.fvGo(i)};
const _dtr=window.dtr;
window.dtr=function(s){const u=s=="c"?window.CU:s=="f"?window.FU:(typeof B!="undefined"&&B&&B.info);
 if(u&&forms(u)){try{sfx("click")}catch(e){}window.FIO=0;cur={s,n:u.n,i:0};render();return}
 return _dtr&&_dtr.apply(this,arguments)};
window._trfInfo=window.trfInfo;
window.trfInfo=function(u){const o=window._trfInfo&&window._trfInfo(u);if(o)return o;
 if(u&&window.FORMVIEW&&FORMVIEW[u.n])return{from:{n:u.n,ps:u.ps||[]},to:{n:"Formes",ps:u.ps||[]}};return null};
const _ir=icoRow;
icoRow=function(u,s){let h=_ir.apply(this,arguments);try{if(window.FORMVIEW&&FORMVIEW[u.n]&&!/dtr\(/.test(h))h=h.replace(/<\/div>\s*$/, `<button class="pa" onclick="dtr('${s}')"><i>🔄</i><small>Formes</small></button></div>`)}catch(e){}return h};
const css=document.createElement("style");css.textContent=`
.fvh{position:relative;padding:16px 44px 14px 14px;background:linear-gradient(135deg,#6a3bb8,#221346 78%);border-bottom:1px solid rgba(255,255,255,.12)}
.fvhd{display:flex;gap:12px;align-items:center}
.fvic{flex:none;width:54px;height:54px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:27px;background:rgba(0,0,0,.35);border:2px solid #ffd34a;box-shadow:0 0 20px -2px #ffd34a}
.fvht{min-width:0;flex:1}
.fvh h3{margin:0 0 6px;font-size:20px;line-height:1.15;text-shadow:0 2px 8px rgba(0,0,0,.5)}
.fvb{padding-top:12px}
.fvn{margin:0;font-size:12.5px;line-height:1.4;opacity:.85}
.fvl{display:flex;flex-direction:column;gap:12px;padding-bottom:4px}
.fvk{position:relative;display:flex;align-items:center;gap:12px;width:100%;padding:10px 12px 10px 10px;border:0;border-radius:16px;text-align:left;color:#fff;font-weight:400;background:linear-gradient(100deg,rgba(255,255,255,.13),rgba(255,255,255,.05));box-shadow:inset 0 0 0 1px rgba(255,255,255,.12);animation:fvIn .35s both;animation-delay:calc(var(--i,0)*60ms);transition:transform .15s,box-shadow .15s}
.fvk:active{transform:scale(.98)}
.fvk.on{background:linear-gradient(100deg,rgba(255,211,74,.22),rgba(255,255,255,.06));box-shadow:inset 0 0 0 2px #ffd34a,0 0 18px -6px #ffd34a}
.fvk+.fvk::before{content:"";position:absolute;left:41px;top:-12px;width:3px;height:12px;border-radius:2px;background:linear-gradient(rgba(255,211,74,.25),#ffd34a)}
.fvth{position:relative;flex:none;width:64px;height:84px;border-radius:12px;overflow:hidden;border:2px solid #8fe3ff;background:rgba(0,0,0,.3);box-shadow:0 0 14px -4px #8fe3ff}
.fvk:not(.bs) .fvth{border-color:#ffd34a;box-shadow:0 0 14px -3px #ffd34a}
.fvth .ca{position:absolute;inset:0}
.fvth .em{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:34px}
.fvbd{position:absolute;left:4px;top:4px;min-width:19px;height:19px;padding:0 4px;box-sizing:border-box;border-radius:10px;background:rgba(0,0,0,.7);font-size:11px;font-weight:900;display:flex;align-items:center;justify-content:center}
.fvi{flex:1;min-width:0;display:flex;flex-direction:column;align-items:flex-start;gap:4px}
.fvi b{font-size:15px;line-height:1.2}
.fvi small{font-size:11px;opacity:.8}
.fvi em{font-style:normal;font-size:11px;opacity:.85;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.fvtg u{display:inline-block;text-decoration:none;padding:2px 8px;border-radius:8px;font-size:10px;font-weight:900;letter-spacing:.04em;text-transform:uppercase}
.fvtg u.b{background:rgba(143,227,255,.2);color:#8fe3ff}
.fvtg u.t{background:linear-gradient(135deg,#ffd34a,#ff9a2f);color:#2a1b4a}
.fvar{flex:none;font-style:normal;font-size:26px;line-height:1;opacity:.55}
.fvk.on .fvar{opacity:1;color:#ffd34a}
.fvsw{flex:none;display:flex;gap:8px;overflow-x:auto;padding:8px 14px;background:rgba(0,0,0,.22);border-bottom:1px solid rgba(255,255,255,.1);-webkit-overflow-scrolling:touch}
.fvsw button{flex:none;width:62px;padding:0;border:0;background:none;color:#fff;display:flex;flex-direction:column;align-items:center;gap:3px;opacity:.6;font-weight:400}
.fvsw button.on{opacity:1}
.fvsth{position:relative;width:46px;height:46px;border-radius:50%;overflow:hidden;border:2px solid rgba(255,255,255,.3);background:rgba(0,0,0,.3)}
.fvsw button.on .fvsth{border-color:#ffd34a;box-shadow:0 0 12px -1px #ffd34a}
.fvsth .ca{position:absolute;inset:0}
.fvsth .em{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:22px}
.fvsw small{max-width:62px;font-size:10px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@keyframes fvIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.fvk{animation:none!important}}
.fva{position:relative;height:240px;border-radius:14px;overflow:hidden;border:2px solid rgba(255,255,255,.25);background:rgba(0,0,0,.3);flex:none}
.fva .ca{position:absolute;inset:0}
.fva span{position:absolute;left:8px;bottom:8px;padding:3px 10px;border-radius:9px;background:rgba(0,0,0,.6);font-size:12px;font-weight:800}
.fvc{display:flex;flex-wrap:wrap;gap:5px}
.fvc span{padding:3px 8px;border-radius:9px;font-size:11.5px;font-weight:800;background:rgba(255,255,255,.14)}
.fvc span.up{background:rgba(76,217,100,.28);color:#8dffa6}
.fvm{padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.07);border-left:4px solid #888}
.fvm.nw{border-left-color:#ffd34a;background:rgba(255,211,74,.1)}
.fvt{display:flex;align-items:center;gap:7px;flex-wrap:wrap}
.fvt i{font-style:normal;font-size:17px}.fvt b{font-size:14px}.fvt small{font-size:10.5px;opacity:.7;margin-left:auto}
.fvt em{font-style:normal;font-size:9.5px;font-weight:900;padding:2px 6px;border-radius:7px;background:linear-gradient(135deg,#ffd34a,#ff9a2f);color:#2a1b4a}
.fvm p{margin:4px 0 0;font-size:12px;line-height:1.4;opacity:.92}
`;
document.head.appendChild(css);
})();
