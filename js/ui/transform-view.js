/* ===== Bouton « Transformation » : voir les passifs (et attaques) de la forme transformée d’une carte =====
   Apparaît dans la fiche d’un personnage en combat (touche la carte → icônes) et dans la fiche de la collection, pour les cartes qui ont une
   transformation / fusion : Zarbon (→ Super Zarbon), Dodoria / Dodoria et Zarbon (fusion), Sasuke (Sharingan), Byakuya (Bankai), Baek Yoonho (tigre blanc).
   Pour ajouter une carte : compléter trfInfo() ci-dessous. Chargé en dernier (il enveloppe icoRow de game.js). */
(function(){
"use strict";
if(typeof icoRow!="function"||typeof dbx!="function"||typeof PS=="undefined")return;
const li=ids=>(ids||[]).map(p=>PS[p]?`<div class="tvc"><h4>${PS[p][0]}</h4><p>${PS[p][1]}</p></div>`:"").join("")||`<div class="tvempty"><span>🌫️</span>Aucun passif</div>`;
const kit=n=>(typeof KITS!="undefined"&&KITS[n])||null;
/* renvoie {from:{n,ps,note}, to:{n,ps,mv,note}} ou null */
function trfInfo(u){if(!u)return null;const n=u.n;
 if(n=="Goku et Piccolo"){const k=kit(n);return{from:{n:"Piccolo",ps:["pg1","pg2"]},to:{n:"Goku",ps:["pg1","pg2"],mv:k&&k.mv?[{...k.mv[0]},{...k.mv[1]},{...k.mv[2]}]:null,note:"Après sa transformation, défense et défense spéciale +50 % de façon permanente. La posture défensive déclenche Combinaison du météore après 2 attaques reçues."}}}
 if(n=="Zarbon"){const sz=(window.PERM&&PERM.SUPERZ)||[];return{from:{n:"Zarbon",ps:["pza"]},to:{n:"Super Zarbon",ps:["pza","psz"],mv:sz,note:"Toutes les stats +35 % et nouvelles attaques. Se transforme quand la jauge de transformation est pleine."}}}
 if(n=="Dodoria"||n=="Dodoria et Zarbon"){const k=kit("Dodoria et Zarbon");return{from:{n:"Dodoria",ps:["pdo"]},to:{n:"Dodoria et Zarbon",ps:["pdz"],mv:k&&k.mv,note:"Fusion avec Zarbon (les deux sous 50 % de PV, Zarbon non transformé) via le bouton Tag."}}}
 if(n=="Sasuke Uchiha"){const m=u.mv&&u.mv[4];return{from:{n:"Sasuke Uchiha",ps:u.ps},to:{n:"Sharingan",ps:u.ps,note:m&&m.ds?m.ds:"Active le Sharingan (bouton dans le combat, 1 fois)."}}}
 if(n=="Byakuya Kuchiki"){const m=u.mv&&u.mv[4];return{from:{n:"Byakuya Kuchiki",ps:u.ps},to:{n:"Bankai",ps:(u.ps||[]).includes("pby3")?u.ps:[...(u.ps||[]),"pby3"],mv:window.BYK&&BYK.BK_MV,note:m&&m.ds?m.ds:"Bankai : toutes les stats +30 % (disponible 2 tours après la libération)."}}}
 if(n=="Baek Yoonho"){const m=u.mv&&u.mv[2];return{from:{n:"Baek Yoonho",ps:u.ps},to:{n:"Tigre blanc",ps:u.ps,note:m&&m.ds?m.ds:"Toutes les stats +35 %."}}}
 if(n=="Guldo"||n=="Recoome"){const k=kit("Recoome et Guldo");return{from:{n,ps:u.ps||[]},to:{n:"Recoome et Guldo",ps:k&&k.ps||["prg"],mv:k&&k.mv,note:"Tag : fusionne Guldo et Recoome en une seule unité. La fiche présente le kit et le passif de la fusion."}}}
 if(n=="Jeice"||n=="Burta"||n=="Burter"){const k=kit("Jeice et Burter");return{from:{n,ps:u.ps||[]},to:{n:"Jeice et Burter",ps:k&&k.ps||["pjb"],mv:k&&k.mv,note:"Tag : après 3 tours passés ensemble, Jeice et Burta fusionnent en une seule carte avec leur kit combiné."}}}
 if(n=="Nappa"){const k=kit("Nappa et Vegeta (Tag)");return{from:{n:"Nappa",ps:u.ps||["pnp"]},to:{n:"Nappa et Vegeta (Tag)",ps:k&&k.ps||["pnp"],mv:k&&k.mv,note:"Tag disponible sous 60 % de PV avec Vegeta (Saiyan Saga). Sous 50 % : Nappa se sacrifie et Vegeta gagne +100 % de stats. Sinon, les deux fusionnent en une seule carte, soignée entièrement et avec +50 % de stats."}}}
 if(n=="Nappa et Vegeta (Tag)"){const k=kit(n);return{from:{n,ps:u.ps||["pnp"]},to:{n,ps:k&&k.ps||["pnp"],mv:k&&k.mv,note:"Carte fusionnée : Nappa et Vegeta réunis en une seule unité. Les attaques reprennent le kit de Nappa."}}}
 if(n=="Sung Jin Woo"){return{from:{n,ps:u.ps||[]},to:{n:"Armée des ombres",ps:u.ps||[],note:"Consulte les fiches détaillées des ombres que Sung Jin Woo peut invoquer."}}}
 return null}
const MVK=[["🗡️","Attaque de base","#6fd3ff"],["⚔️","Attaque avancée","#ffb347"],["💥","Ultime","#ff6b9a"]];
const mvH=mv=>(mv||[]).filter(Boolean).map((m,k)=>m.fa?"":`<div class="tvm" style="--tc:${(MVK[k]||[])[2]||"#c9a6ff"}"><i>${(MVK[k]||[])[0]||"✨"}</i><span><small>${(MVK[k]||[])[1]||"Compétence"}</small><b>${m.nm}</b>${m.ds?`<em>${m.ds}</em>`:""}</span></div>`).join("");
const sec=(ic,t,b)=>`<div class="tvs"><div class="tvt"><i>${ic}</i>${t}</div>${b}</div>`;
window.trfInfo=trfInfo;   /* utilisé par la nouvelle fiche (detail-menu.js) */
const _ir=icoRow;
icoRow=function(u,s){let h=_ir.apply(this,arguments);try{if(trfInfo(u))h=h.replace(/<\/div>\s*$/,`<button class="pa" onclick="dtr('${s}')"><i>🔄</i><small>Transformation</small></button></div>`)}catch(e){}return h};
window.dtr=function(s){try{sfx("click")}catch(e){}window.FIO=0;
 const u=s=="c"?window.CU:s=="f"?window.FU:(typeof B!="undefined"&&B&&B.info);const I=trfInfo(u);if(!I)return;
 const same=I.from.ps.join()==I.to.ps.join();
 dbx(`<div class="tvh"><button class="dmx" onclick="dc()" aria-label="Fermer">✕</button>
   <div class="tvhd"><div class="tvic">🔄</div><div class="tvht"><h3>${I.to.n}</h3><div class="chips"><span class="chip kd">Transformation</span>${same?"":`<span class="chip">${I.from.n} → ${I.to.n}</span>`}</div></div></div></div>
  <div class="dmsc tvb">
   ${I.to.note?`<div class="tvnote"><i>💡</i><p>${I.to.note}</p></div>`:""}
   ${same?"":sec("🌱",`Passifs de base <small>· ${I.from.n}</small>`,li(I.from.ps))}
   ${sec("✨",same?"Passifs":`Passifs transformés <small>· ${I.to.n}</small>`,li(I.to.ps))}
   ${I.to.mv?sec("⚔️","Attaques de la forme transformée",mvH(I.to.mv)):""}
  </div>
  <div class="dmft">${s=="f"?'<button class="dmb" onclick="fiche()">← Retour</button>':""}<button class="dmc" onclick="dc()">Fermer</button></div>`);
 const p=document.querySelector("#dt .dp");if(p)p.classList.add("dpx")};
const css=document.createElement("style");css.textContent=`
.tvh{position:relative;padding:16px 44px 14px 14px;background:linear-gradient(135deg,#6a3bb8,#221346 78%);border-bottom:1px solid rgba(255,255,255,.12)}
.tvhd{display:flex;gap:12px;align-items:center}
.tvic{flex:none;width:54px;height:54px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:27px;background:rgba(0,0,0,.35);border:2px solid #ffd34a;box-shadow:0 0 20px -2px #ffd34a}
.tvht{min-width:0;flex:1}
.tvh h3{margin:0 0 6px;font-size:20px;line-height:1.15;text-shadow:0 2px 8px rgba(0,0,0,.5)}
.tvb{padding-top:12px;gap:12px}
.tvnote{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:13px;background:linear-gradient(100deg,rgba(255,211,74,.18),rgba(255,255,255,.05));border-left:4px solid #ffd34a}
.tvnote i{flex:none;font-style:normal;font-size:18px}
.tvnote p{margin:0;font-size:12.5px;line-height:1.45}
.tvs{display:flex;flex-direction:column;gap:7px}
.tvt{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:900;letter-spacing:.09em;text-transform:uppercase;opacity:.9}
.tvt i{font-style:normal;font-size:14px}
.tvt small{font-weight:600;text-transform:none;letter-spacing:0;opacity:.75}
.tvc{padding:10px 12px;border-radius:13px;background:rgba(255,255,255,.07);border-left:4px solid #c9a6ff}
.tvc h4{margin:0 0 4px;font-size:14px;color:#d9c2ff}
.tvc p{margin:0;font-size:12.5px;line-height:1.45;opacity:.95}
.tvm{display:flex;align-items:flex-start;gap:10px;padding:9px 10px;border-radius:13px;border-left:5px solid var(--tc);background:linear-gradient(90deg,color-mix(in srgb,var(--tc) 22%,transparent),rgba(255,255,255,.06))}
.tvm>i{flex:none;width:36px;height:36px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-style:normal;font-size:19px;background:color-mix(in srgb,var(--tc) 35%,rgba(0,0,0,.3));box-shadow:0 0 10px -2px var(--tc)}
.tvm>span{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.tvm small{font-size:10.5px;font-weight:800;color:var(--tc);text-transform:uppercase;letter-spacing:.05em}
.tvm b{font-size:14px}
.tvm em{font-style:normal;font-size:12px;line-height:1.4;opacity:.9}
.tvempty{text-align:center;padding:16px 10px;border-radius:13px;background:rgba(255,255,255,.06);font-size:13px;opacity:.9}
.tvempty span{display:block;font-size:28px;margin-bottom:2px}
`;
document.head.appendChild(css);
})();
