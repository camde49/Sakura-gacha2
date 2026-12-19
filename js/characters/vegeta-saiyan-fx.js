/* VEGETA (Saiyan Saga) — animations et vidéo de transformation Oozaru. */
(function(){
"use strict";
if(typeof NV==="undefined"||typeof uEl!=="function"||typeof ctr!=="function")return;
const wait=ms=>new Promise(r=>setTimeout(r,ms)),SC=()=>Math.max(.7,Math.min(1.35,Math.min(innerWidth,innerHeight)/650));
const targets=(u,v)=>{try{return window.SOLO.FO(u).filter(x=>x.va===v&&x.hp>0).map(x=>uEl(x)).filter(Boolean)}catch(e){return[]}};
/* Sécurité : aucune attaque ne peut infliger de dégâts pendant la cinématique Oozaru. */
const _hit=hit;
hit=function(a,d,mv){if(B&&B.vsOozaruVideo)return 0;return _hit.apply(this,arguments)};
const center=e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2}};
function fx(x,y,css,frames,dur){const e=document.createElement("div");e.style.cssText="position:fixed;left:"+x+"px;top:"+y+"px;pointer-events:none;z-index:9100;"+css;document.body.appendChild(e);e.animate(frames,{duration:dur,easing:"ease-out",fill:"forwards"}).onfinish=()=>e.remove()}
function burst(p,c,size,d){fx(p.x,p.y,"width:"+size+"px;height:"+size+"px;border-radius:50%;background:radial-gradient(circle,#fff 0,"+c+" 35%,transparent 72%);mix-blend-mode:screen;filter:drop-shadow(0 0 18px "+c+")",[{transform:"translate(-50%,-50%) scale(.1)",opacity:0},{transform:"translate(-50%,-50%) scale(1)",opacity:1,offset:.25},{transform:"translate(-50%,-50%) scale(2.4)",opacity:0}],d)}
function ring(p,c,size,d){fx(p.x,p.y,"width:"+size+"px;height:"+size+"px;border:5px solid "+c+";border-radius:50%;box-shadow:0 0 25px "+c,[{transform:"translate(-50%,-50%) scale(.1)",opacity:0},{transform:"translate(-50%,-50%) scale(1)",opacity:1,offset:.15},{transform:"translate(-50%,-50%) scale(1.8)",opacity:0}],d)}
function attack(u,v,c,big){const a=uEl(u);if(!a)return;const s=SC(),A=center(a),T=targets(u,v);burst(A,c,150*s,big?850:480);ring(A,c,100*s,big?900:500);a.animate([{filter:"none"},{filter:"brightness(1.8) drop-shadow(0 0 22px "+c+")",transform:"scale(1.06)"},{filter:"none",transform:"none"}],{duration:big?950:560});
 T.forEach((e,i)=>setTimeout(()=>{const p=center(e);burst(p,c,(big?270:140)*s,big?900:520);ring(p,"#fff",(big?160:85)*s,big?850:480);e.animate([{transform:"translateX(-8px)",filter:"brightness(3)"},{transform:"none",filter:"none"}],{duration:520})},i*100))}
NV.vsBarrage=(u,v)=>attack(u,v,"#55bfff",false);
NV.vsExplosive=(u,v)=>attack(u,v,"#50bfff",true);
NV.vsGalick=(u,v)=>attack(u,v,"#a34cff",true);
NV.ozPunch=(u,v)=>attack(u,v,"#ff9b36",false);
NV.ozJump=async(u,v)=>{const a=uEl(u);if(a)a.animate([{transform:"none"},{transform:"translateY(-65px) scale(1.08)"},{transform:"none"}],{duration:700,easing:"ease-in"});await wait(250);attack(u,v,"#ffb347",true);await wait(650)};
NV.ozMouthBeam=async(u,v)=>{const a=uEl(u);if(a){const p=center(a);burst(p,"#ffb34d",260*SC(),700);ring(p,"#fff",180*SC(),650)}await wait(250);attack(u,v,"#ff8b28",true);await wait(650)};
async function oozaruVideo(){
 const b=B;if(!b||b.over)return;
 b.vsOozaruVideo=1;
 const W=document.createElement("div");W.id="vegeta-oozaru-video";W.style.cssText="position:fixed;inset:0;width:100vw;height:100dvh;z-index:2147483646;background:#000;display:flex;align-items:center;justify-content:center;overflow:hidden";
 const v=document.createElement("video");v.src="assets/video/Oozaru_vegeta.mp4";v.preload="auto";v.playsInline=true;v.controls=false;v.style.cssText="width:100%;height:100%;object-fit:contain;background:#000";W.appendChild(v);
 const skip=document.createElement("button");skip.type="button";skip.textContent="Passer ⏭";skip.setAttribute("aria-label","Passer la vidéo de transformation");skip.style.cssText="position:absolute;right:max(18px,env(safe-area-inset-right));bottom:max(22px,env(safe-area-inset-bottom));z-index:2;padding:13px 22px;border:1px solid rgba(255,255,255,.75);border-radius:12px;background:rgba(15,15,20,.88);color:#fff;font:700 16px system-ui;cursor:pointer;touch-action:manipulation;box-shadow:0 3px 18px #000";
 W.appendChild(skip);document.body.appendChild(W);
 let ended=false,finish;const done=new Promise(r=>finish=()=>{if(!ended){ended=true;r()}});skip.addEventListener("click",finish);v.addEventListener("ended",finish,{once:true});v.addEventListener("error",finish,{once:true});const timeout=setTimeout(finish,26000);
 try{const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;v.play().catch(finish)});try{const fs=W.requestFullscreen||W.webkitRequestFullscreen;if(fs&&!document.fullscreenElement){const q=fs.call(W,{navigationUI:"hide"});if(q&&q.catch)q.catch(()=>{})}}catch(e){}try{if(screen.orientation&&screen.orientation.lock)await screen.orientation.lock("landscape")}catch(e){}await done}
 finally{clearTimeout(timeout);try{v.pause()}catch(e){}W.remove();if(B===b)b.vsOozaruVideo=0;try{if(document.fullscreenElement)await document.exitFullscreen()}catch(e){}try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}}
}
window.VEGETA_SAIYAN_FX={oozaruVideo};
})();