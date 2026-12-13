/* =====================================================================
   SASUKE — animation du « Coup de poing » (attaque de base)
   Chargé APRÈS sasuke-fx.js (voir FILES de accounts.js). Ne touche pas aux dégâts : il ajoute seulement vfx:"sspunch" (+ pre:1) à l'attaque de base
   quand elle s'appelle « Coup de poing » (les formes Sharingan / Marque maudite gardent leurs propres animations).
   Séquence (~0,9 s) : il se ramasse, bondit sur la cible en laissant des images rémanentes, coup de poing droit (poing en surimpression + traits de vitesse),
   impact bleu électrique / blanc (onde de choc, éclairs, étincelles), la cible est projetée en arrière puis revient.
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||typeof mkU0!="function"||!window.SXH)return;
const {E,gone,wait,who,shakeScr,hitS,swS,snd,nz,flash,glow,bump,burst,sparks,shock,ring,slash,dist}=window.SXH;
const CY="#7fe9ff",WH="#ffffff",NAME="Sasuke Uchiha";
const FIST=`<svg viewBox="0 0 120 120" width="100%" height="100%" style="filter:drop-shadow(0 0 14px ${CY}) drop-shadow(0 0 28px #3d8bff)"><path d="M20 70Q10 40 34 34Q40 18 58 22Q72 12 86 26Q108 28 104 56Q110 82 84 100Q62 112 40 100Q24 92 20 70Z" fill="#f6dcc4" stroke="#1a2a55" stroke-width="5"/><path d="M42 36V62M60 26V60M80 30V60" stroke="#1a2a55" stroke-width="4" fill="none"/></svg>`;

const prev=mkU0;
mkU0=function(c,side,sh){const u=prev.apply(this,arguments);
 try{if(u&&u.n==NAME&&u.mv&&u.mv[0]&&u.mv[0].nm=="Coup de poing"&&!u.mv[0].vfx){u.mv[0].vfx="sspunch";u.mv[0].pre=1}}catch(e){}
 return u};

NV.sspunch=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;
 const dx=T.x-A.x,dy=T.y-A.y,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,sg=ux>=0?1:-1,stop=Math.max(0,L-Math.max(T.h*.55,60)),sx=ux*stop,sy=uy*stop;
 a.style.zIndex=10;glow(a,CY,500);
 /* images rémanentes pendant le bond */
 const ghosts=()=>{for(let i=0;i<4;i++)setTimeout(()=>{const g=E("ssg",A.x+sx*(.25+i*.2)-22,A.y+sy*(.25+i*.2)-30,44,60,`border-radius:12px;background:linear-gradient(180deg,${CY},#2b5cff);opacity:.5;filter:blur(2px);mix-blend-mode:screen`);gone(g,[{opacity:.55,transform:"scale(1)"},{opacity:0,transform:"scale(.7)"}],{duration:320})},i*45)};
 snd(300,.15,"sawtooth",.05,900);
 const mv=a.animate([{transform:"none"},
  {transform:`translate(${-ux*14}px,${-uy*14}px) rotate(${-sg*7}deg) scale(.96)`,offset:.22,easing:"ease-out"},
  {transform:`translate(${sx}px,${sy}px) rotate(${sg*5}deg) scale(1.12)`,offset:.5,easing:"cubic-bezier(.6,0,.9,.5)"},
  {transform:`translate(${sx*1.04}px,${sy*1.04}px) rotate(${sg*5}deg) scale(1.14)`,offset:.64},
  {transform:"none"}],{duration:900,easing:"ease-in-out"});
 await wait(200);swS();ghosts();
 /* traits de vitesse */
 for(let i=0;i<5;i++){const o=(i-2)*14,ang=Math.atan2(dy,dx)/(Math.PI/180);const s=E("ssl",A.x+ux*20-60,A.y+uy*20+o-1,120,2,`background:linear-gradient(90deg,transparent,${WH});transform:rotate(${ang}deg)`);gone(s,[{opacity:0,transform:`rotate(${ang}deg) translateX(0)`},{opacity:.9,offset:.3},{opacity:0,transform:`rotate(${ang}deg) translateX(${L*.7}px)`}],{duration:260,delay:i*20})}
 await wait(190);
 /* le poing frappe */
 const sz=Math.max(70,Math.min(150,T.w*1.1)),f=E("ssf",T.x-sz/2,T.y-sz/2,sz,sz,"pointer-events:none;z-index:9000");f.innerHTML=FIST;
 gone(f,[{opacity:0,transform:`translate(${-ux*60}px,${-uy*60}px) scale(.4) rotate(${-sg*25}deg)`},{opacity:1,transform:"translate(0,0) scale(1.25) rotate(0deg)",offset:.35},{opacity:1,transform:`translate(${ux*8}px,${uy*8}px) scale(1.4)`,offset:.65},{opacity:0,transform:`scale(1.7)`}],{duration:420,easing:"ease-out"});
 await wait(110);
 hitS();flash(WH,.35);shock(T,CY,300,520);ring(T,WH,3.4);ring(T,CY,2.6);burst(T,CY,16,120);sparks(T,WH,8,60);nz(.5,.22);snd(70,.35,"sine",.3,32);shakeScr(1.4);
 for(let i=0;i<3;i++)slash(T,i*60-60,150,CY,6,200);
 if(e0){glow(e0,CY,500);e0.animate([{transform:"none"},{transform:`translate(${ux*34}px,${uy*34}px) rotate(${sg*6}deg) scale(.95)`,offset:.25},{transform:"none"}],{duration:520,easing:"ease-out"})}
 await wait(520);try{mv.cancel()}catch(e){}a.style.zIndex=""};
})();
