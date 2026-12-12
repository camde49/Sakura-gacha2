/* =====================================================================
   VERSION — petit texte discret en bas à droite : « v1.0 · maj 8 déc. 2026 »
   Chargé par index.html AVANT accounts.js : visible aussi sur l'écran de connexion.

   - VERSION : à changer à la main à chaque nouvelle version du jeu (ex. "1.1").
   - La date de mise à jour est lue automatiquement sur GitHub (dernier commit du dépôt) ;
     si GitHub ne répond pas (hors-ligne, limite atteinte), on affiche seulement la version.
   - Pour déplacer le texte : changer bottom / right dans le CSS ci-dessous.
   ===================================================================== */
(function(){
"use strict";
const VERSION="1.0",REPO="camde49/Sakura-gacha2",KEY="sg-ver-date";

const st=document.createElement("style");
st.textContent="#sgver{position:fixed;right:6px;bottom:max(3px,env(safe-area-inset-bottom));z-index:10000;"+
 "font:10px/1 system-ui,sans-serif;color:#fff;opacity:.35;letter-spacing:.2px;pointer-events:none;user-select:none;"+
 "text-shadow:0 0 3px #000,0 0 3px #000}";
document.head.appendChild(st);

const el=document.createElement("div");el.id="sgver";
const show=d=>{el.textContent="v"+VERSION+(d?" · maj "+d:"")};
show("");
const add=()=>document.body.appendChild(el);
if(document.body)add();else document.addEventListener("DOMContentLoaded",add);

/* date du dernier commit (mise en cache pour la session : on évite de solliciter GitHub à chaque ouverture) */
let cached=null;try{cached=sessionStorage.getItem(KEY)}catch(e){}
if(cached){show(cached)}
else if(window.fetch){
 fetch("https://api.github.com/repos/"+REPO+"/commits?per_page=1").then(r=>r.ok?r.json():null).then(j=>{
  const iso=j&&j[0]&&j[0].commit&&(j[0].commit.committer||j[0].commit.author||{}).date;if(!iso)return;
  const d=new Date(iso).toLocaleDateString("fr-FR",{day:"numeric",month:"short",year:"numeric"});
  show(d);try{sessionStorage.setItem(KEY,d)}catch(e){}
 }).catch(()=>{})}
})();
