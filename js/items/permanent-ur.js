/* Booster Permanent — cartes UR supplémentaires (Namek Saga, Enies Lobby, Soul Society, Kenpachi).
   Chargé juste après booster-permanent.js (voir FILES dans js/accounts/accounts.js).
   [rareté, nom, code image, emoji, attaque, PV, emoji shiny]
   image normale = assets/images/perm<code>.webp · image shiny = assets/images/perm<code>s.webp (format 3:4)
   Pour changer la rareté ou les stats d'une carte : modifier sa ligne ci-dessous. */
(function(){
"use strict";
if(typeof BN=="undefined"||typeof POOL=="undefined")return;
const PB=BN.findIndex(b=>b.i=="bimg3");                    // index du booster « Permanent »
if(PB<0)return;
const CARDS=[
["UR","Goku (Namek Saga)","Gk","🥋",8,8,"🔥"],
["UR","Vegeta (Namek Saga)","Vg","👑",8,8,"💥"],
["UR","Zoro (Enies Lobby)","Zo","⚔️",8,8,"🌀"],
["UR","Sanji (Enies Lobby)","Sn","🚬",8,8,"🔥"],
["UR","Ichigo (Soul Society)","Ic","🗡️",8,8,"🌙"],
["UR","Zaraki Kenpachi","Kz","💀",8,8,"🩸"]
];
let css="";
CARDS.forEach(([r,n,k,e,a,h,s])=>{
 if(POOL.some(c=>c.n==n))return;
 POOL.push({n,e,r,a,h,b:PB,s});
 if(typeof ART!="undefined")ART[n]={n:"perm"+k,s:"perm"+k+"s"};
 css+=".perm"+k+"{background-image:url(assets/images/perm"+k+".webp)}.perm"+k+"s{background-image:url(assets/images/perm"+k+"s.webp)}"});
const st=document.createElement("style");
st.id="booster-permanent-ur-css";
st.textContent=css;
document.head.appendChild(st);
})();
