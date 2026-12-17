/* =====================================================================
   GRAND FISHER — animations de combat (DOM/CSS, sans asset externe).
   Hooks appelés par combat-action-effects.js via NV[vfx](u,vfx).
   ===================================================================== */
(function(){
"use strict";
if(typeof NV==="undefined"||typeof uEl!=="function"||typeof ctr!=="function"||!window.SOLO)return;
const {FO}=window.SOLO,wait=ms=>new Promise(r=>setTimeout(r,ms));
const R=(a,b)=>a+Math.random()*(b-a),cl=x=>Math.max(0,Math.min(1,x));
const snd=(...a)=>{try{tone(...a)}catch(e){}},nz=(...a)=>{try{noise(...a)}catch(e){}};
const targets=(u,v)=>FO(u).filter(x=>x.hp>0&&x.va===v).map(x=>({u:x,e:uEl(x)})).filter(x=>x.e);
const pos=e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}};
const P=(x,y,s,r=0)=>`translate(${x}px,${y}px) scale(${s}) rotate(${r}deg)`;
function fx(x,y,w,h,css,frames,dur,delay=0){
 const e=document.createElement("div");e.style.cssText=`position:fixed;left:${x}px;top:${y}px;width:${w}px;height:${h}px;pointer-events:none;z-index:9300;`+css;document.body.appendChild(e);
 const a=e.animate(frames,{duration:dur,delay,fill:"both",easing:"ease-out"});a.onfinish=()=>e.remove();return e;
}
function burst(p,color,size=130){
 fx(p.x-size/2,p.y-size/2,size,size,`border-radius:50%;background:radial-gradient(circle,#fff 0%,${color} 28%,transparent 72%);filter:drop-shadow(0 0 16px ${color})`,
 [{transform:"scale(.12)",opacity:0},{transform:"scale(1)",opacity:1,offset:.3},{transform:"scale(1.7)",opacity:0}],430);
 for(let i=0;i<12;i++){const a=R(0,Math.PI*2),d=R(35,115),s=R(4,11);
  fx(p.x,p.y,s,s,`border-radius:50%;background:${i%3?"#ffb0a5":"#fff"};box-shadow:0 0 8px ${color}`,
  [{transform:"translate(0,0) scale(.3)",opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(.1)`,opacity:0}],R(350,650))}
}
function shake(e,amp=12){if(!e)return;const f=[];for(let i=0;i<7;i++)f.push({transform:`translate(${(i%2?1:-1)*amp*(1-i/8)}px,${(i%3-1)*amp*.3}px)`});f.push({transform:"none"});e.animate(f,{duration:350})}
function beam(a,b,color,width,dur){
 const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),ang=Math.atan2(dy,dx);
 fx(a.x,a.y-width/2,len,width,`transform-origin:0 50%;transform:rotate(${ang}rad);border-radius:50%;background:linear-gradient(transparent,${color} 18%,#fff 48%,${color} 80%,transparent);filter:drop-shadow(0 0 15px ${color})`,
 [{transform:`rotate(${ang}rad) scaleX(.01)`,opacity:0},{transform:`rotate(${ang}rad) scaleX(1)`,opacity:1,offset:.35},{transform:`rotate(${ang}rad) scaleX(1.06)`,opacity:0}],dur);
}

/* Attaque de base : le filin de la canne jaillit et l'hameçon frappe la cible. */
NV.gfHook=async(u,v)=>{
 const a=uEl(u),t=targets(u,v)[0];if(!a||!t)return;
 const A=pos(a),T=pos(t.e),dx=T.x-A.x,dy=T.y-A.y,ang=Math.atan2(dy,dx);
 a.animate([{transform:"none"},{transform:"translateY(-7px) scale(1.06)",offset:.35},{transform:"none"}],{duration:500});
 snd(170,0,.24,"sawtooth",.1,70);await wait(130);
 fx(A.x,A.y-12,Math.hypot(dx,dy),13,`transform-origin:0 50%;transform:rotate(${ang}rad);border-radius:50%;background:linear-gradient(90deg,#4b1518,#e64b45,#fff);box-shadow:0 0 12px #e64b45`,
 [{transform:`rotate(${ang}rad) scaleX(.02)`,opacity:0},{transform:`rotate(${ang}rad) scaleX(1)`,opacity:1,offset:.72},{transform:`rotate(${ang}rad) scaleX(.1)`,opacity:0}],420);
 await wait(350);burst(T,"#e84a45",105);shake(t.e,10);snd(95,0,.18,"square",.16,35);nz(0,.15,.25);await wait(280);
};

/* Attaque avancée : hameçon, traction brutale et impact au sol. */
NV.gfReel=async(u,v)=>{
 const a=uEl(u),t=targets(u,v)[0];if(!a||!t)return;
 const A=pos(a),T=pos(t.e),dx=T.x-A.x,dy=T.y-A.y,ang=Math.atan2(dy,dx),len=Math.hypot(dx,dy);
 a.animate([{transform:"none"},{transform:"scale(1.13) rotate(-5deg)",offset:.25},{transform:"none"}],{duration:800});
 snd(110,0,.65,"sawtooth",.09,360);
 for(let i=0;i<3;i++){const q=i/3;fx(A.x,A.y-16,len,5,`transform-origin:0 50%;transform:rotate(${ang}rad);border-radius:50%;background:${i===2?"#fff":"#b83232"};box-shadow:0 0 9px #ed4c42`,
 [{transform:`rotate(${ang}rad) scaleX(.02)`,opacity:0},{transform:`rotate(${ang}rad) scaleX(1)`,opacity:.9},{transform:`rotate(${ang}rad) scaleX(.02)`,opacity:0}],520,i*90)}
 await wait(470);
 t.e.animate([{transform:"translate(0,0)"},{transform:`translate(${-dx*.08}px,${-dy*.08}px) rotate(-4deg)`,offset:.3},{transform:"translate(0,0)"}],{duration:480});
 burst(T,"#ff4a42",160);shake(t.e,19);nz(0,.38,.4);snd(55,0,.35,"square",.2,25);
 const ring=fx(T.x-95,T.y-95,190,190,"border:4px solid #ff8a75;border-radius:50%;box-shadow:0 0 18px #e33",
 [{transform:"scale(.1)",opacity:.9},{transform:"scale(1.5)",opacity:0}],550);
 await wait(520);
};

/* Ultime : révélation du masque, charge rouge puis Cero qui balaye tous les ennemis. */
NV.gfCero=async(u,v)=>{
 const a=uEl(u),ts=targets(u,v);if(!a||!ts.length)return;
 const A=pos(a),Ps=ts.map(t=>pos(t.e)),cx=Ps.reduce((s,p)=>s+p.x,0)/Ps.length,cy=Ps.reduce((s,p)=>s+p.y,0)/Ps.length;
 const origin={x:A.x+(cx>=A.x?1:-1)*A.w*.28,y:A.y-A.h*.12};
 const shade=document.createElement("div");shade.style.cssText="position:fixed;inset:0;background:radial-gradient(circle at 50% 50%,#3b0000aa,#000b);pointer-events:none;z-index:9250";document.body.appendChild(shade);
 shade.animate([{opacity:0},{opacity:.75,offset:.35},{opacity:0}],{duration:2200}).onfinish=()=>shade.remove();
 a.animate([{filter:"none"},{filter:"brightness(1.8) drop-shadow(0 0 26px #ff1b12)",offset:.65},{filter:"none"}],{duration:1900});
 const mask=fx(A.x-58,A.y-78,116,116,"border-radius:48% 48% 42% 42%;background:radial-gradient(ellipse at 50% 45%,#fff 0 7%,#d9d9d9 8% 18%,#262626 19% 34%,#bdbdbd 35% 58%,#3c0505 59% 100%);border:4px solid #eee;box-shadow:0 0 25px #ff271b",
 [{transform:"scale(.1) rotate(-25deg)",opacity:0},{transform:"scale(1.15) rotate(0)",opacity:1,offset:.35},{transform:"scale(1.2)",opacity:0}],1100);
 snd(72,0,1.1,"sawtooth",.15,28);nz(0,.75,.45);
 for(let i=0;i<9;i++){const ang=i*Math.PI*2/9,r=R(38,75);
  fx(origin.x,origin.y,8,8,"border-radius:50%;background:#ff4b32;box-shadow:0 0 14px #ff2b1c",
  [{transform:"translate(0,0) scale(.2)",opacity:0},{transform:`translate(${Math.cos(ang)*r}px,${Math.sin(ang)*r}px) scale(1.6)`,opacity:1},{transform:"translate(0,0) scale(.1)",opacity:0}],1000,i*35)}
 await wait(850);
 const width=Math.min(innerWidth,innerHeight)*.18;
 ts.forEach((t,i)=>{const T=pos(t.e);beam(origin,T,"#ff2518",width,720);burst(T,"#ff321e",210);shake(t.e,22)});
 const flash=document.createElement("div");flash.style.cssText="position:fixed;inset:0;background:#ff2418;pointer-events:none;z-index:9240";document.body.appendChild(flash);
 flash.animate([{opacity:0},{opacity:.48,offset:.2},{opacity:0}],{duration:450}).onfinish=()=>flash.remove();
 snd(48,0,.65,"sawtooth",.24,20);await wait(850);
};
})();