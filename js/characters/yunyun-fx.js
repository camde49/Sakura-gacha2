/* Yunyun — « Light of saber » : un faisceau de lumière tranche proprement la cible.
   Remplace l'animation d'origine (saberAnim de game.js). À charger APRÈS game.js (à la fin de FILES dans js/accounts/accounts.js).
   Déroulé : Yunyun charge la lumière (orbe + particules aspirées) → un faisceau part vers chaque cible et passe à travers
   → la carte est coupée en deux le long du faisceau, les deux moitiés s'écartent, un trait de lumière brille dans la fente → elles se rejoignent. */
(function(){
"use strict";
if(typeof saberAnim!="function"||typeof uEl!="function"||typeof ctr!="function"||typeof B=="undefined")return;
const BL="#8ad0ff",GD="#ffd34a",wait=ms=>new Promise(r=>setTimeout(r,ms));
const sty=document.createElement("style");sty.textContent=".ysfx{position:fixed;pointer-events:none;z-index:9000;left:0;top:0}";document.head.appendChild(sty);
const at=(x,y,s,r)=>`translate(-50%,-50%) translate(${x}px,${y}px) scale(${s}) rotate(${r||0}deg)`;
const SC=()=>Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620));
const tn=(...a)=>{try{tone(...a)}catch(e){}},nz=(...a)=>{try{noise(...a)}catch(e){}};
function fx(x,y,style,text,frames,opt){const e=document.createElement("div");e.className="ysfx";e.textContent=text||"";
 e.style.cssText=`left:${x}px;top:${y}px;${style}`;document.body.appendChild(e);
 e.animate(frames,{fill:"both",easing:"ease-out",...opt}).onfinish=()=>e.remove();return e}
function ring(p,col,size,dur,delay,w,end){fx(p.x,p.y,`width:${size}px;height:${size}px;border-radius:50%;border:${w||4}px solid ${col};box-shadow:0 0 24px ${col},inset 0 0 24px ${col}`,"",
 [{transform:at(0,0,.1,0),opacity:0},{transform:at(0,0,.3,0),opacity:1,offset:.12},{transform:at(0,0,end||1,0),opacity:0}],{duration:dur,delay:delay||0})}
function glow(p,sz,col,dur,delay){fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(#fff,${col} 45%,transparent 70%)`,"",
 [{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,.6,0),opacity:1,offset:.2},{transform:at(0,0,1.6,0),opacity:0}],{duration:dur,delay:delay||0})}
function spark(p,n,dist,dur,cols){for(let i=0;i<n;i++){const a=Math.random()*6.28,d=dist*(.3+Math.random()*.7);
 fx(p.x,p.y,`font-size:${12+Math.random()*14}px;color:${cols[i%cols.length]};text-shadow:0 0 8px currentColor`,i%2?"✦":"•",
  [{transform:at(0,0,.3,0),opacity:1},{transform:at(Math.cos(a)*d,Math.sin(a)*d,1.2,a*50),opacity:0}],{duration:dur*(.7+Math.random()*.6)})}}

/* Coupe la carte `t.e` en deux le long de la droite d'angle `ang` (celle du faisceau) et renvoie la fonction qui remet tout en place */
function cut(e,ang,s){const r=e.getBoundingClientRect(),w=r.width,h=r.height,cx=w/2,cy=h/2,R=Math.max(w,h)*2,rad=ang*Math.PI/180,
 dx=Math.cos(rad),dy=Math.sin(rad),nx=-dy,ny=dx,C={x:r.left+cx,y:r.top+cy};
 const poly=sg=>[[cx-dx*R,cy-dy*R],[cx+dx*R,cy+dy*R],[cx+dx*R+nx*R*sg,cy+dy*R+ny*R*sg],[cx-dx*R+nx*R*sg,cy-dy*R+ny*R*sg]].map(q=>`${q[0]}px ${q[1]}px`).join(",");
 const halves=[1,-1].map(sg=>{const c=e.cloneNode(true);c.removeAttribute("data-u");c.removeAttribute("onclick");c.querySelectorAll(".fx,.inf").forEach(x=>x.remove());
  c.className=c.className.split(" ").filter(k=>!/^va-|^atk|^dkaura|^hit$|^cur$|^tg$/.test(k)).join(" ");
  c.style.cssText+=`;position:fixed;left:${r.left}px;top:${r.top}px;width:${w}px;height:${h}px;margin:0;translate:none;transform:none;z-index:9100;pointer-events:none;visibility:visible;opacity:1;clip-path:polygon(${poly(sg)})`;
  (e.closest(".cbt")||document.body).appendChild(c);
  c.animate([{transform:"none"},{transform:`translate(${nx*sg*16}px,${ny*sg*16}px) rotate(${sg*2.2}deg)`,offset:.16},{transform:`translate(${nx*sg*11}px,${ny*sg*11}px) rotate(${sg*1.6}deg)`,offset:.68},{transform:"none"}],{duration:780,easing:"ease-out"});
  return c});
 e.style.visibility="hidden";
 const len=Math.hypot(w,h)*1.6+60;
 /* trait de lumière dans la fente */
 fx(C.x,C.y,`width:${len}px;height:${7*s}px;border-radius:4px;background:#fff;box-shadow:0 0 18px 6px ${BL},0 0 44px 14px ${GD}88`,"",
  [{transform:`translate(-50%,-50%) rotate(${ang}deg) scale(0,1)`,opacity:1},{transform:`translate(-50%,-50%) rotate(${ang}deg) scale(1,1)`,opacity:1,offset:.12},{transform:`translate(-50%,-50%) rotate(${ang}deg) scale(1,.9)`,opacity:1,offset:.6},{transform:`translate(-50%,-50%) rotate(${ang}deg) scale(1,.1)`,opacity:0}],{duration:780});
 glow(C,200*s,BL,520);ring(C,"#fff",150*s,600,0,4,3);
 for(let i=0;i<10;i++){const k=(i/9-.5)*len*.9;spark({x:C.x+dx*k,y:C.y+dy*k},2,60*s,700,["#fff",BL,GD])}
 return()=>{halves.forEach(c=>c.remove());e.style.visibility=""}}

saberAnim=async function(u){
 const b=B,L=u.side=="p"?b.E:b.P,a=uEl(u);if(!a)return;
 const T=L.filter(x=>x.va=="saber").map(x=>{const e=uEl(x);return e?{x,e}:null}).filter(Boolean);if(!T.length)return;
 const s=SC(),A=ctr(a),GAP=430,TOT=700+(T.length-1)*GAP+900+250,undo=[];
 const p0=ctr(T[0].e),d0=Math.hypot(p0.x-A.x,p0.y-A.y)||1,O={x:A.x+(p0.x-A.x)/d0*60*s,y:A.y+(p0.y-A.y)/d0*60*s};
 const zi=a.style.zIndex;
 try{
  /* 1) charge : écran assombri autour de Yunyun, orbe de lumière, particules aspirées */
  a.style.zIndex=10;
  fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at ${A.x}px ${A.y}px,#0a143a33,#050a1fcc 80%)`,"",[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.92},{opacity:0}],{duration:TOT});
  a.animate([{filter:"none"},{filter:`brightness(1.4) drop-shadow(0 0 12px ${BL})`,offset:.18},{filter:"brightness(1.8) drop-shadow(0 0 24px #fff)",offset:.4},{filter:"none"}],{duration:TOT});
  tn(260,0,.7,"sawtooth",.06,1500);nz(0,.4,.06);
  fx(O.x,O.y,`width:50px;height:50px;border-radius:50%;background:radial-gradient(#fff,${BL} 45%,transparent 72%);box-shadow:0 0 30px ${BL}`,"",[{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,1.2,0),opacity:1,offset:.5},{transform:at(0,0,2.6*s,0),opacity:1}],{duration:700});
  for(let i=0;i<24;i++){const an=Math.random()*6.28,r=(150+Math.random()*120)*s;
   fx(O.x,O.y,`width:9px;height:9px;border-radius:50%;background:${i%3?"#fff":GD};box-shadow:0 0 10px ${BL}`,"",[{transform:at(Math.cos(an)*r,Math.sin(an)*r,1,0),opacity:0},{opacity:1,offset:.3},{transform:at(0,0,.3,0),opacity:0}],{duration:520+Math.random()*180,delay:i*22})}
  for(let i=0;i<3;i++)ring(O,i%2?GD:BL,200*s,520,i*150,3,.15);
  await wait(700);if(B!==b)return;
  /* 2) un faisceau par cible : il passe à travers et coupe la carte en deux */
  for(let i=0;i<T.length;i++){const t=T[i];if(B!==b)return;
   const P=ctr(t.e),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ang=Math.atan2(dy,dx)*180/Math.PI,len=d+Math.max(innerWidth,innerHeight)*.7,
    Ob={x:A.x+dx/d*60*s,y:A.y+dy/d*60*s};
   const layer=(H,bg,sh)=>fx(Ob.x,Ob.y-H/2,`width:${len}px;height:${H}px;border-radius:${H/2}px;transform-origin:0 50%;background:${bg};box-shadow:${sh}`,"",
    [{transform:`rotate(${ang}deg) scale(0,.2)`,opacity:1},{transform:`rotate(${ang}deg) scale(1,1.2)`,opacity:1,offset:.14},{transform:`rotate(${ang}deg) scale(1,1)`,opacity:1,offset:.55},{transform:`rotate(${ang}deg) scale(1,0)`,opacity:0}],{duration:540});
   layer(96*s,`linear-gradient(transparent,${BL}99 28%,${BL}dd 50%,${BL}99 72%,transparent)`,`0 0 50px ${BL}`);
   layer(42*s,`linear-gradient(transparent,${GD} 30%,#fff 50%,${GD} 70%,transparent)`,`0 0 30px ${GD}`);
   layer(14*s,"#fff","0 0 24px #fff");
   a.animate([{transform:"none"},{transform:`translate(${dx/d*20}px,${dy/d*20}px) scale(1.08)`,offset:.2},{transform:"none"}],{duration:540});
   glow(Ob,160*s,BL,420);
   tn(2000,0,.3,"sawtooth",.1,200);nz(0,.35,.28);
   await wait(95);if(B!==b)return;
   /* flash blanc bref + coupure de la carte */
   fx(0,0,"width:100vw;height:100vh;background:#fff","",[{opacity:0},{opacity:.4,offset:.2},{opacity:0}],{duration:260});
   tn(3200,0,.12,"square",.07,900);try{sfxThwack()}catch(e){}
   undo.push(cut(t.e,ang,s));
   if(i<T.length-1)await wait(GAP-95)}
  await wait(780);
 }finally{
  undo.forEach(f=>{try{f()}catch(e){}});
  T.forEach(t=>{try{t.e.style.visibility=""}catch(e){}});
  a.style.zIndex=zi}
};
})();
