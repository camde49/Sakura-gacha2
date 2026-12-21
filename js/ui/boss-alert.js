/* =====================================================================
   ALERTE BOSS SECRET — à jouer juste avant l'apparition d'un boss caché.
   Usage : bossAlert().then(()=>{ ...afficher le boss... })
   Triangles d'alerte un par un, sirène, voile rouge, puis grand bandeau WARNING.
   L'écran est entièrement couvert : le boss reste invisible jusqu'à la fin.
   ===================================================================== */
(function(){
"use strict";
const css=document.createElement("style");css.textContent=`
#bossalert{position:fixed;inset:0;z-index:10001;overflow:hidden;background:#090002;transition:opacity .35s;touch-action:none}
#bossalert .veil{position:absolute;inset:0;background:radial-gradient(circle,#4a000855 20%,#e00018cc 100%);animation:baVeil .7s ease-in-out infinite alternate}
#bossalert .tri{position:absolute;transform:translate(-50%,-50%);filter:drop-shadow(0 0 14px #ff1a2a);animation:baTri .42s ease-out forwards}
#bossalert .band{position:absolute;left:-5%;right:-5%;top:50%;transform:translateY(-50%) scaleX(0);background:#d4001a;box-shadow:0 0 50px #ff1a2a;animation:baBand .35s cubic-bezier(.2,1.3,.4,1) forwards}
#bossalert .hz{height:18px;background:repeating-linear-gradient(-45deg,#ffd400 0 18px,#111 18px 36px);background-size:51px 100%;animation:baHz .6s linear infinite}
#bossalert .band b{display:block;padding:14px 0;text-align:center;white-space:nowrap;color:#fff;font:900 clamp(44px,15vw,150px)/1 Impact,"Arial Narrow",system-ui,sans-serif;letter-spacing:.14em;text-indent:.14em;text-shadow:0 4px 0 #5a0008,0 0 22px #fff8}
@keyframes baVeil{from{opacity:.25}to{opacity:1}}
@keyframes baTri{0%{opacity:0;scale:1.8}25%{opacity:1;scale:1}70%{opacity:1}100%{opacity:0;scale:.85}}
@keyframes baBand{to{transform:translateY(-50%) scaleX(1)}}
@keyframes baHz{to{background-position:51px 0}}
@media (prefers-reduced-motion:reduce){#bossalert .veil,#bossalert .hz{animation:none}}`;
document.head.appendChild(css);

const TRI='<svg viewBox="0 0 100 90" width="100%"><path d="M50 4 96 85H4Z" fill="#ffd400" stroke="#e00018" stroke-width="7" stroke-linejoin="round"/><path d="M45 30h10l-2 30h-6Z" fill="#160003"/><circle cx="50" cy="71" r="6" fill="#160003"/></svg>';
const wait=ms=>new Promise(r=>setTimeout(r,ms));
/* sirène synthétisée : deux tons alternés (tone() respecte déjà le bouton muet) */
const siren=()=>{try{for(let i=0;i<8;i++){const hi=i%2==0;tone(hi?880:620,i*.45,.42,"sawtooth",.13,hi?960:560)}}catch(e){}};

window.bossAlert=async function(){
 const o=document.createElement("div");o.id="bossalert";o.setAttribute("role","alert");o.setAttribute("aria-label","Warning");
 o.innerHTML='<div class="veil"></div>';document.body.appendChild(o);
 siren();
 try{if(navigator.vibrate)navigator.vibrate([200,120,200,120,200])}catch(e){}
 /* grille 3×5 mélangée : les triangles couvrent tout l'écran sans se suivre au même endroit */
 const cells=Array.from({length:15},(_,i)=>i).sort(()=>Math.random()-.5);
 for(const c of cells){
  const t=document.createElement("div");t.className="tri";t.innerHTML=TRI;
  t.style.cssText=`left:${(c%3)*33+17+Math.random()*10-5}%;top:${Math.floor(c/3)*19+12+Math.random()*7-3}%;width:${60+Math.random()*80}px`;
  o.appendChild(t);setTimeout(()=>t.remove(),450);
  await wait(120)}
 await wait(250);
 o.insertAdjacentHTML("beforeend",'<div class="band"><div class="hz"></div><b>WARNING</b><div class="hz"></div></div>');
 await wait(1600);
 o.style.opacity="0";await wait(350);
 o.remove()};
})();
