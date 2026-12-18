/* ===== Bouton « Transformation » : voir les passifs (et attaques) de la forme transformée d’une carte =====
   Apparaît dans la fiche d’un personnage en combat (touche la carte → icônes) et dans la fiche de la collection, pour les cartes qui ont une
   transformation / fusion : Zarbon (→ Super Zarbon), Dodoria / Dodoria et Zarbon (fusion), Sasuke (Sharingan), Byakuya (Bankai), Baek Yoonho (tigre blanc).
   Pour ajouter une carte : compléter trfInfo() ci-dessous. Chargé en dernier (il enveloppe icoRow de game.js). */
(function(){
"use strict";
if(typeof icoRow!="function"||typeof dbx!="function"||typeof PS=="undefined")return;
const li=ids=>(ids||[]).map(p=>PS[p]?`<p><b>${PS[p][0]}</b><br>${PS[p][1]}</p>`:"").join("")||"<p>Aucun passif</p>";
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
 if(n=="Sung Jin Woo"){return{from:{n,ps:u.ps||[]},to:{n:"Armée des ombres",ps:u.ps||[],note:"Consulte les fiches détaillées des ombres que Sung Jin Woo peut invoquer."}}}
 return null}
const mvH=mv=>(mv||[]).filter(Boolean).map((m,k)=>m.fa?"":`<p>${["🗡️ Attaque de base","⚔️ Attaque avancée","💥 Ultime"][k]||"✨"} <b>${m.nm}</b>${m.ds?"<br>"+m.ds:""}</p>`).join("");
window.trfInfo=trfInfo;   /* utilisé par la nouvelle fiche (detail-menu.js) */
const _ir=icoRow;
icoRow=function(u,s){let h=_ir.apply(this,arguments);try{if(trfInfo(u))h=h.replace(/<\/div>\s*$/,`<button class="pa" onclick="dtr('${s}')"><i>🔄</i><small>Transformation</small></button></div>`)}catch(e){}return h};
window.dtr=function(s){try{sfx("click")}catch(e){}window.FIO=0;
 const u=s=="c"?window.CU:s=="f"?window.FU:(typeof B!="undefined"&&B&&B.info);const I=trfInfo(u);if(!I)return;
 const same=I.from.ps.join()==I.to.ps.join();
 dbx(`<div class="di">🔄</div><h3>${I.to.n}</h3>${I.to.note?`<p>${I.to.note}</p>`:""}
  ${same?"":`<h4>Passifs de la forme de base (${I.from.n})</h4>${li(I.from.ps)}`}
  <h4>${same?"Passifs":"Passifs de la forme transformée"} (${I.to.n})</h4>${li(I.to.ps)}
  ${I.to.mv?`<h4>Attaques de la forme transformée</h4>${mvH(I.to.mv)}`:""}
  <div class="fl">${s=="f"?'<button onclick="fiche()">← Retour</button>':""}<button onclick="dc()">Fermer</button></div>`)};
})();
