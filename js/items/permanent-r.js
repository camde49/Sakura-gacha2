/* Cartes R du booster « Permanent » — chargé juste après booster-permanent.js (voir FILES dans accounts.js).
   Ajoute 21 cartes R (Dragon Ball, Bleach, Naruto, One Piece) dans le POOL du booster Permanent, sans toucher à booster-permanent.js.
   [rareté, nom, code image, emoji, attaque, PV, emoji shiny]
   image normale = assets/images/perm<code>.webp · image shiny = assets/images/perm<code>s.webp (format 3:4)
   Les cartes sans fiche de combat (kit) utilisent les stats générées automatiquement d'après leur rareté. */
(function(){
"use strict";
if(typeof BN=="undefined"||typeof POOL=="undefined")return;
const PB=BN.findIndex(b=>b.i=="bimg3");          // index du booster Permanent
if(PB<0)return;
const CARDS=[
["R","Guldo","Gu","🟢",2,4,"⏱️"],
["R","Recoome","Rc","🔴",4,3,"💥"],
["R","Krillin","Kr","🥋",3,3,"💿"],
["R","Gohan (Saga Namek)","Gh","👦",3,4,"💢"],
["R","Tien","Tn","👁️",4,3,"🔆"],
["R","Yamcha","Yc","🐺",3,3,"🌪️"],
["R","Grand Fisher","Gf","🎣",4,3,"🦅"],
["R","Hinata Hyuga","Hn","🤍",3,4,"🌙"],
["R","Kiba Inuzuka (PTS)","Kb","🐕",4,3,"🦴"],
["R","Choji Akimichi (PTS)","Cj","🍙",3,4,"🥩"],
["R","Temari","Tm","🌬️",4,3,"🌪️"],
["R","Kankuro","Kn","🎭",3,4,"🪆"],
["R","Jirobo","Jr","🪨",4,3,"🧱"],
["R","Kabuto Yakushi","Kt","🩺",3,3,"🧬"],
["R","Ukon et Sakon","Uk","👥",3,4,"🐆"],
["R","Kidomaru","Kd","🕷️",4,3,"🕸️"],
["R","Tashigi","Ts","👓",3,4,"🗡️"],
["R","Jabura","Jb","🐺",4,3,"🌙"],
["R","Mr.3","M3","🕯️",3,4,"🎨"],
["R","Arlong","Ar","🦈",4,3,"🔱"],
["R","Nico Robin (PTS)","Rb","📖",3,4,"🖐️"]
];
let css="";
CARDS.forEach(([r,n,k,e,a,h,s])=>{
 if(!POOL.some(c=>c.n==n))POOL.push({n,e,r,a,h,b:PB,s});
 // Même si la carte existe déjà dans POOL, son illustration doit être enregistrée.
 if(typeof ART!="undefined")ART[n]={n:"perm"+k,s:"perm"+k+"s"};
 css+=".perm"+k+"{background-image:url(assets/images/perm"+k+".webp)}.perm"+k+"s{background-image:url(assets/images/perm"+k+"s.webp)}"});
const st=document.createElement("style");
st.id="permanent-r-css";
st.textContent=css;
document.head.appendChild(st);
})();
