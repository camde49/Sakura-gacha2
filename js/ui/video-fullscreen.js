/* Règle commune : toute vidéo de cinématique placée dans un overlay fixe occupe l'écran.
   Le navigateur peut refuser le Fullscreen API sans geste utilisateur ; le mode viewport
   reste alors actif et couvre toute la surface de jeu. */
(function(){
"use strict";
function fitVideo(v){
 if(!(v instanceof HTMLVideoElement)||v.dataset.sgVideoFullscreen==="1")return;
 let root=null;
 for(let p=v.parentElement;p&&p!==document.body;p=p.parentElement){
  try{if(getComputedStyle(p).position==="fixed")root=p}catch(e){}
 }
 if(!root)root=v.parentElement;
 if(!root||root===document.body)return;
 v.dataset.sgVideoFullscreen="1";
 root.dataset.sgVideoFullscreen="1";
 const set=(el,k,val)=>{el.style.setProperty(k,val,"important")};
 set(root,"position","fixed");set(root,"inset","0");set(root,"width","100vw");
 set(root,"height","100vh");set(root,"height","100dvh");set(root,"max-width","none");
 set(root,"max-height","none");set(root,"z-index","2147483647");set(root,"overflow","hidden");
 set(v,"width","100%");set(v,"height","100%");set(v,"max-width","none");set(v,"max-height","none");
 try{
  if(!document.fullscreenElement){
   const f=root.requestFullscreen||root.webkitRequestFullscreen;
   if(f){const p=f.call(root,{navigationUI:"hide"});if(p&&p.catch)p.catch(()=>{})}
  }
 }catch(e){}
}
document.addEventListener("play",ev=>fitVideo(ev.target),true);
})();
