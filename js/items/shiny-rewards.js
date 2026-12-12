/* =====================================================================
   RÉCOMPENSES DE SUCCÈS « SHINY » : icônes et bannière de profil + succès correspondants
   (les skins Sung Jin Woo / Cha Hae-In sont dans skins.js, leurs images dans skins.css)
   Images : assets/images/pf-ac-*.webp (icônes carrées), pb-ac-ubel.webp (bannière).
   Chargé depuis skins.js, après quests.js. Attend que profile.js (SGCUS) et quests.js (SGQ) soient prêts.
   ===================================================================== */
(function(){
"use strict";
const BN=[{id:"pb-ac-ubel",n:"Sourire carnassier",r:"UR"}];
const IC=[
 {id:"pf-ac-wiz",n:"Wiz rêveuse"},
 {id:"pf-ac-vanir",n:"Vanir masqué"},
 {id:"pf-ac-eris",n:"Eris en larmes"},
 {id:"pf-ac-genau",n:"Genau au repos"},
 {id:"pf-ac-edel",n:"Edel et son cube"},
 {id:"pf-ac-kanne",n:"Kanne cristalline"},
 {id:"pf-ac-lawine",n:"Lawine en garde"},
 {id:"pf-ac-choi",n:"Choi chibi"}];

/* Le nom de la carte est retrouvé dans POOL sans tenir compte des accents, tirets, espaces et majuscules */
const nz=s=>String(s).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]/g,"");
const cardN=q=>{const k=nz(q),c=POOL.find(x=>nz(x.n)==k)||POOL.find(x=>nz(x.n).startsWith(k));return c?c.n:q};
/* id succès, emoji, titre, carte (affichage), carte (recherche), skin, icône/bannière */
const AC=[
 ["a_shubel","🔪","Ubel brillante","Ubel","Ubel","","pb-ac-ubel"],
 ["a_shwiz","🧙","Wiz brillante","Wiz","Wiz","","pf-ac-wiz"],
 ["a_shvan","🎭","Vanir brillant","Vanir","Vanir","","pf-ac-vanir"],
 ["a_sheri","😢","Eris brillante","Eris","Eris","","pf-ac-eris"],
 ["a_shgen","🍵","Genau brillant","Genau","Genau","","pf-ac-genau"],
 ["a_shede","🧊","Edel brillante","Edel","Edel","","pf-ac-edel"],
 ["a_shkan","💎","Kanne brillante","Kanne","Kanne","","pf-ac-kanne"],
 ["a_shlaw","❄️","Lawine brillante","Lawine","Lawine","","pf-ac-lawine"],
 ["a_shsjw","🌑","Sung Jin Woo brillant","Sung Jin Woo","Sung Jin Woo","sjw-monarque",""],
 ["a_shcha","⚔️","Cha Hae-In brillante","Cha Hae-In","Cha Hae-In","cha-lumiere",""],
 ["a_shcho","🔥","Choi Jong-in brillant","Choi Jong-in","Choi Jong-in","","pf-ac-choi"]];

let t=0;
(function w(){
 const ok=window.SGCUS&&SGCUS.icons&&SGCUS.banners&&window.SGQ&&SGQ.AC&&typeof POOL!="undefined";
 if(!ok){if(t++<300)setTimeout(w,100);return}
 BN.forEach(x=>{if(!SGCUS.banners.some(b=>b.id==x.id))SGCUS.banners.push({id:x.id,n:x.n,bg:`url(assets/images/${x.id}.webp) center/cover`,free:0,r:x.r,nb:1})});
 IC.forEach(x=>{if(!SGCUS.icons.some(b=>b.id==x.id))SGCUS.icons.push({id:x.id,n:x.n,bg:`url(assets/images/${x.id}.webp) center/cover`,g:"",free:0,r:"UR",nb:1})});
 AC.forEach(([id,ic,n,label,q,sk,cu])=>{if(SGQ.AC.some(a=>a.id==id))return;
  SGQ.AC.push({id,c:"🃏 Cartes",ic,n,t:"Obtiens "+label+" en version shiny",g:1,
   v:()=>{const c=cardN(q);return(S.sh&&S.sh[c]>0)?1:0},d:1000,e:200,secret:false,sk,cu})});
 try{SGQ.ensure()}catch(e){}
})();
})();
