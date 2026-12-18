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
function bindSkip(v){
 let root=null;
 for(let p=v.parentElement;p&&p!==document.body;p=p.parentElement){try{if(getComputedStyle(p).position==="fixed"){root=p;break}}catch(e){}}
 if(!root||v.dataset.sgSkipBound==="1")return;
 v.dataset.sgSkipBound="1";
 let b=[...root.querySelectorAll("button")].find(x=>/passer|skip|sauter/i.test((x.textContent||"")+" "+(x.getAttribute("aria-label")||"")));
 if(!b)b=[...root.querySelectorAll("button")][0];
 if(!b){b=document.createElement("button");root.appendChild(b)}
 if(!b.textContent.trim())b.textContent="Passer ⏭";
 b.setAttribute("aria-label","Passer la vidéo");
 b.style.cssText+=";position:absolute;right:12px;top:12px;z-index:2147483647;padding:9px 14px;border:0;border-radius:10px;background:#000b;color:#fff;font:600 14px system-ui;cursor:pointer;pointer-events:auto";
 if(b.dataset.sgSkipBound==="1")return;
 b.dataset.sgSkipBound="1";
 b.addEventListener("click",ev=>{ev.preventDefault();ev.stopPropagation();try{v.pause()}catch(e){}try{v.currentTime=Number.isFinite(v.duration)?v.duration:0}catch(e){}try{v.dispatchEvent(new Event("ended"))}catch(e){}},{once:false});
}
document.addEventListener("play",ev=>{fitVideo(ev.target);bindSkip(ev.target)},true);
})();
