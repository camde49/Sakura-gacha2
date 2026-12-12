/* Gestion du compte — chargé après combat-ui.js.
   Le bouton « compte » n'est plus dans l'en-tête : il est maintenant dans la fenêtre de profil (bouton ⚙️ Compte, voir profile.js).
   Ici : fenêtre de compte (déconnexion / changement de compte / suppression) + chargement de profile.js et rules.js. */
(function(){
const A=window.SG_ACCOUNT||{name:"?"};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const clk=()=>{try{sfx("click")}catch(e){}};

window.sgAcc=function(){clk();
 box().innerHTML=`<div class="mb pm"><h2>👤 ${esc(A.name)}</h2><p class="hint">Ta progression (cartes, 💎, équipes, boutique…) est enregistrée sur cet appareil, dans ce navigateur, uniquement pour ce compte.</p><div class="fl"><button onclick="sgOut()">🚪 Changer de compte / Se déconnecter</button></div><div class="fl"><button style="background:#d6383f" onclick="sgDel()">🗑️ Supprimer ce compte</button><button onclick="cm2()">Fermer</button></div></div>`};
window.sgOut=function(){clk();try{save()}catch(e){}SGAccounts.logout()};
window.sgDel=function(){clk();
 box().innerHTML=`<div class="mb pm"><h2>Supprimer ce compte ?</h2><p>Le compte « ${esc(A.name)} » et toute sa sauvegarde seront effacés de cet appareil. Pense à copier ton code de sauvegarde 💾 avant si tu veux pouvoir le récupérer.</p><div class="fl"><button style="background:#d6383f" onclick="sgDelOk()">Supprimer définitivement</button><button onclick="cm2()">Annuler</button></div></div>`};
window.sgDelOk=function(){SGAccounts.remove(A.id,true)};

/* Modules chargés ici : profile.js (profil joueur : enveloppe hdr() et shopHTML()) et rules.js (plafond de bouclier, soin du boss de raid), puis on réaffiche le jeu. */
["js/accounts/profile.js","js/core/rules.js","js/summons/sung-summon.js","js/summons/beru-summon.js","js/summons/megumin-summon.js","js/summons/teto-summon.js","js/summons/miku-summon.js","js/summons/petales-summon.js","js/summons/predateur-summon.js","js/summons/orage-summon.js","js/summons/eclipse-summon.js","js/characters/megumin-ult.js","js/core/patches.js"].forEach(f=>{const s=document.createElement("script");s.src=f;
 s.onload=()=>{try{render()}catch(e){console.error(e)}};
 s.onerror=()=>{console.error("[chargement] échec de",f)};
 document.body.appendChild(s)});

try{render()}catch(e){console.error(e)}
})();
