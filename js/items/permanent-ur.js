/* Booster Permanent — cartes supplémentaires : UR (Namek Saga, Enies Lobby, Soul Society, Kenpachi) et SSR (Ginyu, Goku & Piccolo, Vegeta Saiyan Saga, Renji, Tosen, Komamura, Mayuri, Yoruichi, Kakashi, Gaara PTS).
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
["UR","Luffy (Enies Lobby)","Lf","🍖",8,8,"🔥"],
["UR","Ichigo (Soul Society)","Ic","🗡️",8,8,"🌙"],
["UR","Zaraki Kenpachi","Kz","💀",8,8,"🩸"],
/* SSR */
["SSR","Dracule Mihawk","Dm","🦅",6,6,"💚"],
["SSR","Ginyu","Gi","🦎",6,6,"💜"],
["SSR","Goku et Piccolo","Gp","🤝",6,6,"💚"],
["SSR","Vegeta (Saiyan Saga)","Vs","🧬",6,6,"🌟"],
["SSR","Renji Abarai","Rn","🐍",6,6,"🦴"],
["SSR","Tosen Kaname","To","🌙",6,6,"⚖️"],
["SSR","Komamura","Km","🐺",6,6,"🩸"],
["SSR","Mayuri","My","🧪",6,6,"☠️"],
["SSR","Yoruichi","Yo","🐈‍⬛",6,6,"⚡"],
["SSR","Kakashi","Ka","⚡",6,6,"👁️"],
["SSR","Gaara (PTS)","Ga","🏜️",6,6,"🌪️"]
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
