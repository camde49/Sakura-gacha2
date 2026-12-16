/* =====================================================================
   LEI HENG — animations visuelles du boss.
   Chargées immédiatement après le module de mécaniques leiheng.js.
   ===================================================================== */
(function(){
"use strict";
const C=window.LEI_CORE;
if(!C||typeof NV=="undefined"||typeof nT!="function"||typeof sl!="function"){
 console.error("[Lei Heng FX] dépendances visuelles introuvables : animations désactivées");return}
const {ARM}=C;

/* ---------- Animations ---------- */
const R_=(a,b)=>a+Math.random()*(b-a);
const fx=(x,y,w,h,st,kf,o)=>{const e=nEl("",x,y,w,h,"pointer-events:none;z-index:75;"+st);return nA(e,kf,o).then(()=>e.remove())};
const slash=(T,ang,len,th,col,ms)=>fx(T.x-len/2,T.y-th/2,len,th,
 `background:linear-gradient(90deg,transparent,${col} 25%,#ffb347 50%,${col} 75%,transparent);clip-path:polygon(0 55%,50% 0,100% 45%,50% 100%);filter:drop-shadow(0 0 10px ${col})`,
 [{transform:`rotate(${ang}deg) scaleX(0)`,opacity:1},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:1,offset:.45},{transform:`rotate(${ang}deg) scaleX(1.1) scaleY(.2)`,opacity:0}],{duration:ms||330,easing:"ease-out"});
const bits=(T,col,n,r,sz)=>{for(let i=0;i<n;i++){const a=R_(0,6.28),d=R_(.4,1)*r,s=R_(.5,1)*(sz||7);
 fx(T.x,T.y,s,s,`border-radius:50%;background:${col};box-shadow:0 0 ${s*1.5}px ${col}`,[{transform:"translate(0,0)",opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px) scale(.2)`,opacity:0}],{duration:R_(450,800),easing:"ease-out"})}};
const boom=(T,s)=>{fx(T.x-s/2,T.y-s/2,s,s,"border-radius:50%;background:radial-gradient(circle,#fff 0,#ffd34a 18%,#ff5a1a 40%,#9a0a10 62%,transparent 72%)",[{transform:"scale(.2)",opacity:1},{transform:"scale(1.3)",opacity:0}],{duration:600,easing:"ease-out"});bits(T,"#ff9a3c",12,s*.8);noise(0,.35,.28);tone(90,0,.35,"square",.12,35)};
const crack=(T,s)=>{for(let i=0;i<7;i++){const a=i*51+R_(-15,15);fx(T.x,T.y+14,s*R_(.5,1),3,"transform-origin:0 50%;background:linear-gradient(90deg,#fff,#ff6a1a,transparent);box-shadow:0 0 8px #ff3a1a",[{transform:`rotate(${a}deg) scaleX(0)`,opacity:1},{transform:`rotate(${a}deg) scaleX(1)`,opacity:1,offset:.3},{transform:`rotate(${a}deg) scaleX(1)`,opacity:0}],{duration:800})}};
const smoke=T=>{for(let i=0;i<7;i++){const s=R_(30,60);fx(T.x-s/2,T.y-s/2,s,s,"border-radius:50%;background:radial-gradient(circle,#150b0bdd,transparent 70%)",[{transform:"scale(.3)",opacity:.9},{transform:`translate(${R_(-60,60)}px,${R_(-80,0)}px) scale(1.5)`,opacity:0}],{duration:R_(700,1100)})}};
const blade=(T,s,ms)=>fx(T.x-s/2,T.y-s*.43,s,s*.87,`background:url("${ARM}") center/contain no-repeat;filter:drop-shadow(0 0 12px #ff3a1a) drop-shadow(0 0 24px #ffb347)`,
 [{transform:"rotate(-50deg) scale(.4)",opacity:0},{transform:"rotate(0deg) scale(1)",opacity:1,offset:.45},{transform:"rotate(0deg) scale(1.05)",opacity:1,offset:.75},{transform:"rotate(70deg) scale(1.2)",opacity:0}],{duration:ms,easing:"ease-in-out"});
const ctx=(u,v)=>{const{a,A:S0,ts}=nT(u,v);return a&&ts.length?{a,S:S0,ts,T:ts.map(ctr)}:null};
const dash=(a,S0,T,f,ms)=>a.animate([{transform:"none"},{transform:`translate(${(T.x-S0.x)*f}px,${(T.y-S0.y)*f}px) scale(1.1)`,offset:.35},{transform:`translate(${(T.x-S0.x)*f}px,${(T.y-S0.y)*f}px)`,offset:.75},{transform:"none"}],{duration:ms});
const slashAll=(c,ang,len,th,col)=>c.T.forEach((T,i)=>{slash(T,ang,len,th,col);nShake(c.ts[i]);bits(T,"#ffd34a",7,50)});
Object.assign(NV,{
 async lh_ds(u,v){const c=ctx(u,v);if(!c)return;sfxSwing();dash(c.a,c.S,c.T[0],.7,700);await sl(260);slashAll(c,-35,190,34,"#ff4a1a");sfxThwack();await sl(190);slashAll(c,35,190,34,"#ff4a1a");sfxThwack();await sl(350)},
 async lh_ts(u,v){const c=ctx(u,v);if(!c)return;sfxSwing();dash(c.a,c.S,c.T[0],.7,900);await sl(260);
  slashAll(c,-40,180,34,"#d8101c");sfxThwack();await sl(160);slashAll(c,40,180,34,"#d8101c");sfxThwack();await sl(160);slashAll(c,-8,300,60,"#d8101c");c.T.forEach(T=>bits(T,"#ffd34a",16,120));sfxThwack();await sl(420)},
 async lh_dsb(u,v){const c=ctx(u,v);if(!c)return;sfxSwing();dash(c.a,c.S,c.T[0],.55,1000);await sl(230);c.T.forEach(T=>{boom(T,150);crack(T,90)});await sl(300);slashAll(c,0,280,48,"#ff7a1a");c.T.forEach(T=>{smoke(T);bits(T,"#ffd34a",14,110)});await sl(480)},
 async lh_tsb(u,v){const c=ctx(u,v);if(!c)return;sfxSwing();dash(c.a,c.S,c.T[0],.78,1100);await sl(280);
  for(const g of[-45,45,0]){slashAll(c,g,250,52,"#e0101c");c.T.forEach(T=>bits(T,"#fff04a",8,80));sfxThwack();await sl(180)}
  c.T.forEach((T,i)=>{boom(T,210);c.ts[i].animate([{transform:"none"},{transform:"translateY(-30px) rotate(-8deg)"},{transform:"none"}],{duration:500})});await sl(500)},
 async lh_tc(u,v){const c=ctx(u,v);if(!c)return;tone(120,0,1.2,"sawtooth",.1,400);blade(c.S,230,950);nGlow(c.a,"#ff3a1a",950);for(let i=0;i<16;i++)bits(c.S,i%2?"#ffd34a":"#ff4a1a",1,90,9);await sl(800);
  dash(c.a,c.S,c.T[0],.8,800);await sl(260);nFlash("#ff5a1a",.5);c.T.forEach((T,i)=>{slash(T,80,320,60,"#ff3a1a");boom(T,260);crack(T,150);bits(T,"#ff7a1a",24,170,10);nShake(c.ts[i])});await sl(800)},
 async lh_st(u,v){const c=ctx(u,v);if(!c)return;dash(c.a,c.S,c.T[0],.4,3000);blade(c.S,200,800);nGlow(c.a,"#ffb347",2800);await sl(800);
  for(let i=0;i<18;i++){const j=i%c.T.length,T={x:c.T[j].x+R_(-30,30),y:c.T[j].y+R_(-30,30)};slash(T,R_(-80,80),R_(180,300),R_(24,46),i%2?"#d8101c":"#ff7a1a",280);bits(T,"#ffd34a",5,60);if(i%3==0){nShake(c.ts[j]);sfxThwack()}await sl(80)}
  await sl(250);const M={x:c.T.reduce((s,t)=>s+t.x,0)/c.T.length,y:c.T.reduce((s,t)=>s+t.y,0)/c.T.length};slash(M,-22,innerWidth*1.2,110,"#ff3a1a",600);await sl(240);nFlash("#ff5a1a",.7);boom(M,360);c.T.forEach((T,i)=>{boom(T,200);nShake(c.ts[i])});await sl(750)},
 async lh_bs(u,v){const c=ctx(u,v);if(!c)return;nGlow(c.a,"#ff5a1a",800);for(let i=0;i<3;i++){c.T.forEach((T,j)=>{const Q={x:T.x+R_(-26,26),y:T.y+R_(-20,20)};slash(Q,R_(-60,60),180,34,"#ff4a1a");boom(Q,110);crack(Q,80);nShake(c.ts[j])});await sl(210)}
  c.T.forEach(T=>{bits(T,"#ffe27a",22,140,10);smoke(T)});await sl(450)},
 async lh_rl(u,v){const c=ctx(u,v);if(!c)return;tone(500,0,.15,"square",.08,200);c.a.animate([{transform:"none"},{transform:"scale(.9) rotate(-8deg)",offset:.5},{transform:"none"}],{duration:500});blade(c.S,150,600);await sl(420);
  dash(c.a,c.S,c.T[0],.7,550);await sl(180);nFlash("#ff9a1a",.3);slashAll(c,-25,240,44,"#ff6a1a");c.T.forEach(T=>bits(T,"#e0101c",12,90));sfxThwack();await sl(420);for(let i=0;i<3;i++){tone(900+i*100,i*.08,.05,"square",.07,500)}await sl(200)}
});

})();
