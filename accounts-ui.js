/* Bouton « compte » dans l'en-tête du jeu — chargé en dernier (après skins.js).
   Affiche le joueur connecté, permet de se déconnecter / changer de compte / supprimer le compte. */
(function(){
const A=window.SG_ACCOUNT||{name:"?"};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const clk=()=>{try{sfx("click")}catch(e){}};

const _hdr=hdr;
hdr=function(){
 const h=_hdr(),btn=`<button onclick="sgAcc()" title="Compte" style="max-width:96px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:middle">👤 ${esc(A.name)}</button> `,
  key='<button onclick="bk()">';
 return h.includes(key)?h.replace(key,btn+key):h};

window.sgAcc=function(){clk();
 box().innerHTML=`<div class="mb pm"><h2>👤 ${esc(A.name)}</h2><p class="hint">Ta progression (cartes, 💎, équipes, boutique…) est enregistrée sur cet appareil, dans ce navigateur, uniquement pour ce compte.</p><div class="fl"><button onclick="sgOut()">🚪 Changer de compte / Se déconnecter</button></div><div class="fl"><button style="background:#d6383f" onclick="sgDel()">🗑️ Supprimer ce compte</button><button onclick="cm2()">Fermer</button></div></div>`};
window.sgOut=function(){clk();try{save()}catch(e){}SGAccounts.logout()};
window.sgDel=function(){clk();
 box().innerHTML=`<div class="mb pm"><h2>Supprimer ce compte ?</h2><p>Le compte « ${esc(A.name)} » et toute sa sauvegarde seront effacés de cet appareil. Pense à copier ton code de sauvegarde 💾 avant si tu veux pouvoir le récupérer.</p><div class="fl"><button style="background:#d6383f" onclick="sgDelOk()">Supprimer définitivement</button><button onclick="cm2()">Annuler</button></div></div>`};
window.sgDelOk=function(){SGAccounts.remove(A.id,true)};

try{render()}catch(e){console.error(e)}
})();
