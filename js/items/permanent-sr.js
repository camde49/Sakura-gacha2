/* Cartes SR du booster « Permanent » — chargé juste après booster-permanent.js (voir FILES dans accounts.js).
   Ajoute 22 cartes SR (Dragon Ball, Bleach, Naruto, One Piece) dans le POOL du booster Permanent, sans toucher à booster-permanent.js.
   [rareté, nom, code image, emoji, attaque, PV, emoji shiny]
   image normale = assets/images/perm<code>.webp · image shiny = assets/images/perm<code>s.webp (format 3:4)
   Les cartes sans fiche de combat (kit) utilisent les stats générées automatiquement d'après leur rareté. */
(function(){
"use strict";
if(typeof BN=="undefined"||typeof POOL=="undefined")return;
const PB=BN.findIndex(b=>b.i=="bimg3");          // index du booster Permanent
if(PB<0)return;
const CARDS=[
["SR","Piccolo (Saga Namek)","Pi","🟢",5,4,"🌩️"],
["SR","Jeice","Je","🔴",4,4,"⭐"],
["SR","Burta","Bt","🔵",4,5,"💫"],
["SR","Raditz","Ra","🐒",5,4,"🔥"],
["SR","Nappa","Np","💪",4,5,"💥"],
["SR","Uryu Ishida (Soul Society)","Uy","🏹",5,4,"💠"],
["SR","Ikkaku Madarame","Ik","🪓",5,4,"🐉"],
["SR","Menos Grande","Mg","💀",4,5,"🕳️"],
["SR","Shino Aburame","Sb","🪲",4,4,"🐛"],
["SR","Shikamaru Nara (PTS)","Sh","🧠",5,4,"♟️"],
["SR","Rock Lee (PTS)","Rl","🥋",5,4,"🌀"],
["SR","Neji Hyuga (PTS)","Nj","👁️",5,4,"🔷"],
["SR","Haku","Hk","❄️",4,4,"🪞"],
["SR","Zabuza Momochi","Zb","🗡️",5,4,"🩸"],
["SR","Tayuya","Ty","🪈",4,4,"🎶"],
["SR","Smoker","Sm","🌫️",5,4,"⚓"],
["SR","Mr.1","M1","💎",4,5,"🔪"],
["SR","Mr.2","M2","🦢",4,4,"🩰"],
["SR","Blueno","Bl","🚪",5,4,"🐂"],
["SR","Kaku","Kk","🦒",5,4,"🪚"],
["SR","Sado Yasutora (Chad)","Cd","🦾",5,5,"🛡️"],
["SR","Orihime Inoue","Oh","🌸",4,5,"✨"]
];
let css="";
CARDS.forEach(([r,n,k,e,a,h,s])=>{
 if(POOL.some(c=>c.n==n))return;
 POOL.push({n,e,r,a,h,b:PB,s});
 if(typeof ART!="undefined")ART[n]={n:"perm"+k,s:"perm"+k+"s"};
 css+=".perm"+k+"{background-image:url(assets/images/perm"+k+".webp)}.perm"+k+"s{background-image:url(assets/images/perm"+k+"s.webp)}"});
const st=document.createElement("style");
st.id="permanent-sr-css";
st.textContent=css;
document.head.appendChild(st);
})();
