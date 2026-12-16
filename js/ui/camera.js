/* =====================================================================
   CAMÉRA DE COMBAT — cadrage automatique des attaques qui se déplacent
   Quand une attaque met en scène un lanceur et une (ou des) cible(s) qui ne tiennent pas tous à l'écran (téléphone : l'équipe en bas,
   les adversaires en haut), l'écran défile en douceur pour les cadrer AVANT l'animation, puis revient à sa position d'origine.
   (Le défilement ne se fait jamais pendant l'animation : les effets sont dessinés à des positions d'écran fixes.)
   Aucune mécanique de jeu n'est touchée. Pour désactiver : retire "js/ui/camera.js" de FILES (js/accounts/accounts.js).
   Chargé après anim-lock.js.
   ===================================================================== */
(function(){
"use strict";
if(typeof castAnim!="function"||typeof uEl!="function")return;
const reduce=()=>{try{return matchMedia("(prefers-reduced-motion: reduce)").matches}catch(e){return false}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const maxY=()=>Math.max(0,(document.scrollingElement||document.documentElement).scrollHeight-innerHeight);

/* défile jusqu'à y, puis attend la fin du mouvement (500 ms au plus) */
async function scrollTo(y){y=Math.max(0,Math.min(maxY(),Math.round(y)));
 if(Math.abs(y-scrollY)<4)return false;
 const smooth=!reduce();
 try{window.scrollTo({top:y,left:scrollX,behavior:smooth?"smooth":"auto"})}catch(e){window.scrollTo(scrollX,y)}
 if(!smooth)return true;
 let last=-1,t0=performance.now();
 while(performance.now()-t0<520){await wait(40);if(Math.abs(scrollY-y)<2||scrollY===last)break;last=scrollY}
 return true}

/* rectangle (coordonnées du document) qui contient le lanceur et toutes les cibles */
function frame(la){
 const els=[uEl(la.u)];
 for(const x of[...(B.P||[]),...(B.E||[])])if(x&&x!==la.u&&x.va)els.push(uEl(x));
 const rs=els.filter(Boolean).map(e=>e.getBoundingClientRect()).filter(r=>r.width>0);
 if(rs.length<2)return null;
 const top=Math.min(...rs.map(r=>r.top)),bot=Math.max(...rs.map(r=>r.bottom));
 return{top,bot}}

const _ca=castAnim;
castAnim=async function(){
 const la=B&&B.la;let y0=null;
 try{
  if(la&&la.u){const f=frame(la);
   if(f){const H=innerHeight,m=H*.08,out=f.top<m||f.bot>H-m;
    if(out){y0=scrollY;
     /* tout tient dans l'écran : on centre l'ensemble ; sinon on centre le lanceur et sa première cible */
     const h=f.bot-f.top,mid=h<=H-2*m?(f.top+f.bot)/2:(()=>{const a=uEl(la.u).getBoundingClientRect(),t=B.P.concat(B.E).filter(x=>x.va&&x!==la.u).map(uEl).filter(Boolean)[0];
       const tr=t?t.getBoundingClientRect():a;return((a.top+a.bottom)/2+(tr.top+tr.bottom)/2)/2})();
     await scrollTo(scrollY+mid-H/2)}}}
 }catch(e){console.error("[caméra]",e)}
 try{return await _ca.apply(this,arguments)}
 finally{if(y0!=null){try{await scrollTo(y0)}catch(e){}}}};
})();
