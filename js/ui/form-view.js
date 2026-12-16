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
const clone=P=>({art:(()=>{try{return bacl(P)}catch(e){return""}})(),mv:(P.mv||[]).map(m=>m?{...m}:m),ps:[...(P.ps||[])],fst:{...(P.fst||{})}});
function build(u){
 const key=u.n+"|"+(u.sh?1:0)+"|"+(window.MKSKIN?1:0);
 const c=POOL.find(x=>x.n==u.n);if(!c)return null;
 const out=[];const regs=window.FORMVIEW&&FORMVIEW[u.n];
 const svB=B,svR=rb;
 try{B=null;rb=()=>{};
  const P=mkU(c,"p",u.sh);out.push({n:"Forme de base",...clone(P)});
  if(regs){for(const f of regs){try{f.apply(P);out.push({n:f.n,...clone(P)})}catch(e){console.error("[formes]",u.n,f.n,e);break}}}
  else{const I=window.trfInfo&&trfInfo(u);if(!I)return null;
   out[0].n=I.from.n;out[0].ps=[...(I.from.ps||[])];
   out.push({n:I.to.n,art:null,mv:I.to.mv?I.to.mv.map(m=>m?{...m}:m):out[0].mv,ps:[...(I.to.ps||[])],fst:{},note:I.to.note})}}
 catch(e){console.error("[formes]",e);return null}
 finally{B=svB;rb=svR}
 return out}
const forms=u=>{if(!u)return null;const k=u.n+"|"+(u.sh?1:0);try{return cache[k]||(cache[k]=build(u))}catch(e){return null}};
window.FVDEBUG={forms,build};
const has=u=>!!(u&&((window.FORMVIEW&&FORMVIEW[u.n])||(window._trfInfo&&_trfInfo(u))));

let cur={s:"f",n:null,i:0};
function render(){
 const u=cur.s=="c"?window.CU:cur.s=="f"?window.FU:(typeof B!="undefined"&&B&&B.info);if(!u)return;
 const F=forms(u);if(!F)return;const i=Math.min(cur.i,F.length-1),f=F[i],pv=i>0?F[i-1]:null;
 const tabs=F.map((x,j)=>`<button class="${j==i?"on":""}" onclick="fvGo(${j})">${x.n}</button>`).join("");
 /* bonus de stats cumulés */
 const ch=ST.map(([k,ic,n])=>{const v=f.fst[k]||1,w=pv?(pv.fst[k]||1):1;return v!=1?`<span class="${v>w?"up":""}">${ic} ${n} ${v>1?"+":""}${Math.round((v-1)*100)} %</span>`:""}).join("");
 const mvs=f.mv.map((m,k)=>{if(!m||m.fa&&k!=4)return"";const old=pv&&pv.mv[k]&&pv.mv[k].nm==m.nm,isNew=pv&&!old;
  const kd=k==4||m.fa?"Action libre":KIND[k]||"Attaque";
  return`<div class="fvm${isNew?" nw":""}"><div class="fvt"><i>${(()=>{try{return mi(m,k)}catch(e){return"✨"}})()}</i><b>${m.nm}</b>${isNew?'<em>NOUVEAU</em>':""}<small>${kd}</small></div>${m.ds?`<p>${m.ds}</p>`:""}</div>`}).join("");
 const pas=f.ps.map(p=>{const q=PS[p]||[p,""],isNew=pv&&!pv.ps.includes(p);return`<div class="fvm${isNew?" nw":""}"><div class="fvt"><i>${PI}</i><b>${q[0]}</b>${isNew?'<em>NOUVEAU</em>':""}</div><p>${q[1]}</p></div>`}).join("");
 dbx(`<div class="fvh"><button class="dmx" onclick="dc()" aria-label="Fermer">✕</button><h3>🔄 ${u.n}</h3><div class="fvtabs">${tabs}</div></div>
  <div class="dmsc fvb">
   ${f.art?`<div class="fva"><div class="ca ${f.art}"></div><span>${f.n}</span></div>`:""}
   ${f.note?`<p class="fvn">${f.note}</p>`:""}
   ${ch?`<div class="fvc">${ch}</div>`:""}
   <div class="dmt">Attaques</div>${mvs||'<p class="fvn">Aucune attaque.</p>'}
   <div class="dmt">Passifs</div>${pas||'<p class="fvn">Aucun passif.</p>'}
  </div>
  <div class="dmft">${cur.s=="f"?'<button class="dmb" onclick="fiche()">← Fiche</button>':""}<button class="dmc" onclick="dc()">Fermer</button></div>`);
 const p=document.querySelector("#dt .dp");if(p)p.classList.add("dpx")}
window.fvGo=function(i){try{sfx("click")}catch(e){}cur.i=i;window.FIO=0;render()};

const _dtr=window.dtr;
window.dtr=function(s){const u=s=="c"?window.CU:s=="f"?window.FU:(typeof B!="undefined"&&B&&B.info);
 if(u&&forms(u)){try{sfx("click")}catch(e){}window.FIO=0;cur={s,n:u.n,i:0};render();return}
 return _dtr&&_dtr.apply(this,arguments)};
/* la fiche et la collection affichent le bouton pour toutes les cartes qui ont des formes */
window._trfInfo=window.trfInfo;
window.trfInfo=function(u){const o=window._trfInfo&&window._trfInfo(u);if(o)return o;
 if(u&&window.FORMVIEW&&FORMVIEW[u.n])return{from:{n:u.n,ps:u.ps||[]},to:{n:"Formes",ps:u.ps||[]}};return null};
const _ir=icoRow;
icoRow=function(u,s){let h=_ir.apply(this,arguments);try{if(window.FORMVIEW&&FORMVIEW[u.n]&&!/dtr\(/.test(h))h=h.replace(/<\/div>\s*$/,`<button class="pa" onclick="dtr('${s}')"><i>🔄</i><small>Formes</small></button></div>`)}catch(e){}return h};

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
