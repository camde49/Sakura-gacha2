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
const clone=P=>({unit:{...P,artO:P.artO||(()=>{try{return bacl(P)}catch(e){return""}})(),mv:(P.mv||[]).map(m=>m?{...m}:m),ps:[...(P.ps||[])],fst:{...(P.fst||{})}},art:(()=>{try{return bacl(P)}catch(e){return""}})(),mv:(P.mv||[]).map(m=>m?{...m}:m),ps:[...(P.ps||[])],fst:{...(P.fst||{})}});
function build(u){
 const key=u.n+"|"+(u.sh?1:0)+"|"+(window.MKSKIN?1:0);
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
const forms=u=>{if(!u)return null;const k=u.n+"|"+(u.sh?1:0);try{return cache[k]||(cache[k]=build(u))}catch(e){return null}};
window.FVDEBUG={forms,build};
const has=u=>!!(u&&((window.FORMVIEW&&FORMVIEW[u.n])||(window._trfInfo&&_trfInfo(u))));

let cur={s:"f",n:null,i:0};
function render(){
 const u=cur.s=="c"?window.CU:cur.s=="f"?window.FU:(typeof B!="undefined"&&B&&B.info);if(!u)return;
 const F=forms(u);if(!F)return;
 const tabs=F.map((x,j)=>`<button class="${j==cur.i?"on":""}" onclick="fvGo(${j})"><b>${x.n}</b><small>${j===0?"Forme de base":"Transformation / Tag"}</small></button>`).join("");
 dbx(`<div class="fvh"><button class="dmx" onclick="dc()" aria-label="Fermer">✕</button><h3>🔄 ${u.n} · Choisir une forme</h3><p class="fvn">Sélectionne la version dont tu veux consulter la fiche détaillée.</p><div class="fvtabs">${tabs}</div></div>
  <div class="dmsc fvb"><div class="fvn">Chaque option ouvre une fiche complète avec son illustration, ses statistiques, ses attaques et ses passifs.</div></div>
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
}
window.fvGo=function(i){try{sfx("click")}catch(e){}cur.i=i;window.FIO=0;showForm(i)};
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
.fvh{position:relative;padding:14px 44px 0 14px;background:linear-gradient(135deg,#5a2f9a,#221346 80%)}
.fvh h3{margin:0 0 10px;font-size:19px;text-shadow:0 2px 8px rgba(0,0,0,.5)}
.fvtabs{display:flex;gap:5px;overflow-x:auto;margin:0 -44px 0 -14px;padding:0 14px;-webkit-overflow-scrolling:touch}
.fvtabs button{flex:none;padding:7px 11px;border:0;border-radius:11px 11px 0 0;background:rgba(0,0,0,.25);color:#fff;opacity:.7;font-size:12px;font-weight:700;white-space:nowrap}
.fvtabs button.on{opacity:1;background:#2c1a5c;box-shadow:inset 0 3px 0 #ffd34a}
.fvb{padding-top:10px}
.fva{position:relative;height:240px;border-radius:14px;overflow:hidden;border:2px solid rgba(255,255,255,.25);background:rgba(0,0,0,.3);flex:none}
.fva .ca{position:absolute;inset:0}
.fva span{position:absolute;left:8px;bottom:8px;padding:3px 10px;border-radius:9px;background:rgba(0,0,0,.6);font-size:12px;font-weight:800}
.fvn{margin:0;font-size:12.5px;line-height:1.4;opacity:.9}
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
