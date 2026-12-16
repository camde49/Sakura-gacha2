/* Effets visuels et animations de combat — extrait sans réécriture de game.js. */
const nAncS=new Set();let nAncOn=0;
function nAncLoop(){if(!nAncS.size){nAncOn=0;return}for(const o of nAncS){if(!o.e.isConnected){nAncS.delete(o);continue}o.e.style.translate=(o.x-scrollX)+"px "+(o.y-scrollY)+"px"}requestAnimationFrame(nAncLoop)}
function nAnc(e){nAncS.add({e,x:scrollX,y:scrollY});if(!nAncOn){nAncOn=1;requestAnimationFrame(nAncLoop)}}
const nEl=(c,x,y,w,h,s)=>{const e=document.createElement("div");e.className="nfx "+c;e.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px;${s||""}`;document.body.appendChild(e);nAnc(e);return e};
const nA=(e,k,o)=>e.animate(k,{fill:"forwards",...o}).finished.catch(()=>{});
const nT=(u,v)=>{const a=uEl(u),L=u.side=="p"?B.E:B.P;return{a,A:a&&ctr(a),ts:L.filter(x=>x.va==v).map(x=>uEl(x)).filter(Boolean)}};
const nRing=(T,c,s)=>{const e=nEl("rng",T.x-20,T.y-20,40,40,`--c:${c}`);nA(e,[{transform:"scale(.2)",opacity:1},{transform:`scale(${s||2.4})`,opacity:0}],{duration:420,easing:"ease-out"}).then(()=>e.remove())};
const nLine=(cls,A,T,th)=>({e:nEl(cls,A.x,A.y-th/2,Math.hypot(T.x-A.x,T.y-A.y),th,"transform-origin:0 50%;"),g:Math.atan2(T.y-A.y,T.x-A.x)*180/Math.PI});
const nShake=e=>e.animate([{transform:"none"},{transform:"translate(-5px,2px)"},{transform:"translate(5px,-2px)"},{transform:"translate(-3px,-1px)"},{transform:"none"}],{duration:300});
const nSlash=(T,g,len,th)=>{const e=nEl("slash",T.x-len/2,T.y-th/2,len,th);nA(e,[{transform:`rotate(${g}deg) scaleX(0)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1,offset:.45},{transform:`rotate(${g}deg) scaleX(1)`,opacity:0}],{duration:300,easing:"ease-out"}).then(()=>e.remove())};
const nDash=(a,A,T,f,ms)=>a.animate([{transform:"none"},{transform:`translate(${(T.x-A.x)*f}px,${(T.y-A.y)*f}px) scale(1.1)`,offset:.55},{transform:"none"}],{duration:ms,easing:"ease-in-out"});
const nAll=(u,v)=>({a:uEl(u),ts:[...B.P,...B.E].filter(x=>x.va==v).map(uEl).filter(Boolean)});
const nSlC=(T,g,len,th,cls)=>{const e=nEl("slash "+cls,T.x-len/2,T.y-th/2,len,th);nA(e,[{transform:`rotate(${g}deg) scaleX(0)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1,offset:.45},{transform:`rotate(${g}deg) scaleX(1)`,opacity:0}],{duration:300,easing:"ease-out"}).then(()=>e.remove())};
const nPop=(T,txt,sz,ms,dy)=>{const e=nEl("emo",T.x-sz/2,T.y-sz/2,sz,sz,`font-size:${Math.round(sz*.85)}px`);e.textContent=txt;nA(e,[{transform:"scale(.3)",opacity:0},{transform:"scale(1.15)",opacity:1,offset:.3},{transform:`translateY(${dy||0}px) scale(1)`,opacity:0}],{duration:ms||520,easing:"ease-out"}).then(()=>e.remove());return e};
const nFlash=(col,s)=>{const f=document.createElement("div");f.className="scrfx";f.style.background=`radial-gradient(circle,#fff 0,${col} 45%,transparent 75%)`;f.style.animationDuration=(s||.5)+"s";document.body.appendChild(f);setTimeout(()=>f.remove(),(s||.5)*1000+120)};
const nRune=(T,s)=>{const e=nEl("rcl",T.x-s/2,T.y-s/2,s,s);nA(e,[{transform:"scale(.2) rotate(0deg)",opacity:0},{transform:"scale(1) rotate(120deg)",opacity:1,offset:.4},{transform:"scale(1.15) rotate(240deg)",opacity:0}],{duration:620,easing:"ease-out"}).then(()=>e.remove())};
const nGlow=(a,c,ms)=>a.animate([{filter:"none"},{filter:`brightness(1.7) drop-shadow(0 0 10px ${c})`},{filter:"none"}],{duration:ms||420});
const nBurst=(T,n,r)=>{for(let i=0;i<n;i++){const an=Math.random()*Math.PI*2,d=(r||90)*(.5+Math.random()*.7),e=nEl("dr",T.x-4,T.y-6,8,11);nA(e,[{transform:"translate(0,0) scale(.5)",opacity:1},{transform:`translate(${Math.cos(an)*d}px,${Math.sin(an)*d}px) scale(1.2)`,opacity:0}],{duration:520+Math.random()*300,easing:"ease-out"}).then(()=>e.remove())}};
const FAN=(()=>{let r="";for(let i=0;i<7;i++){const a=(-137.3+i*(94.6/6))*Math.PI/180;r+=`<line x1="60" y1="78" x2="${(60+71*Math.cos(a)).toFixed(1)}" y2="${(78+71*Math.sin(a)).toFixed(1)}" stroke="#fff" stroke-opacity=".8" stroke-width="1.6"/>`}
 return `<svg viewBox="0 0 120 84" width="100%" height="100%"><defs><linearGradient id="afg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2f7fe0"/><stop offset="1" stop-color="#bfe6ff"/></linearGradient></defs><path d="M60 78 L8 30 A71 71 0 0 1 112 30 Z" fill="url(#afg)" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>${r}<circle cx="60" cy="78" r="5" fill="#ffd34a" stroke="#fff"/></svg>`})();
const NV={
 async luna(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);sfxSwing();
  a.animate([{filter:"none"},{filter:"brightness(1.6) drop-shadow(0 0 8px #9fd8ff)"},{filter:"none"}],{duration:300});
  const o=nEl("orb",A.x-14,A.y-14,28,28);
  await nA(o,[{transform:"scale(.3)",opacity:.6},{transform:"scale(1.2)",opacity:1,offset:.3},{transform:`translate(${T.x-A.x}px,${T.y-A.y}px) scale(1.5)`,opacity:1}],{duration:520,easing:"ease-in"});
  o.remove();nRing(T,"#9fd8ff");nShake(ts[0]);noise(0,.25,.25);tone(880,0,.2,"sine",.12,1500);await sl(200)},
 async sbeam(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),{e,g}=nLine("beam",A,T,10);tone(500,0,.5,"sawtooth",.06,1400);
  await nA(e,[{transform:`rotate(${g}deg) scaleX(0)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1,offset:.35},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1,offset:.7},{transform:`rotate(${g}deg) scaleX(1)`,opacity:0}],{duration:520});
  e.remove();nRing(T,"#ffd34a",2);nShake(ts[0]);sfxThwack();await sl(200)},
 async swarr(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);sfxSwing();const p=nEl("emo",A.x-22,A.y-22,44,44);p.textContent="📜";
  await nA(p,[{transform:"rotate(0) scale(.6)"},{transform:`translate(${(T.x-A.x)/2}px,${(T.y-A.y)/2-40}px) rotate(360deg) scale(1.2)`,offset:.5},{transform:`translate(${T.x-A.x}px,${T.y-A.y}px) rotate(720deg) scale(1)`}],{duration:520,easing:"ease-in-out"});
  p.remove();const s=nEl("emo",T.x-30,T.y-30,60,60,"font-size:56px");s.textContent="⛓️";
  nA(s,[{transform:"scale(3)",opacity:0},{transform:"scale(1)",opacity:1,offset:.4},{transform:"scale(1)",opacity:1,offset:.8},{transform:"scale(1)",opacity:0}],{duration:520}).then(()=>s.remove());
  nShake(ts[0]);sfxThwack();await sl(300)},
 async sgav(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),h=nEl("emo",T.x-40,T.y-150,80,80,"font-size:72px");h.textContent="🔨";
  nA(h,[{transform:"rotate(-50deg) scale(.5)",opacity:0},{transform:"rotate(-50deg) scale(1.1)",opacity:1,offset:.45},{transform:"rotate(15deg) translateY(90px) scale(1.2)",opacity:1,offset:.75},{transform:"rotate(15deg) translateY(90px) scale(1.2)",opacity:0}],{duration:760,easing:"ease-in"}).then(()=>h.remove());
  sfxSwing();await sl(560);nRing(T,"#fff",3);nRing(T,"#ffd34a",2);nShake(ts[0]);sfxThwack();tone(90,0,.4,"square",.15,40);await sl(300)},
 async kslash(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);a.style.zIndex=10;nDash(a,A,T,.55,460);sfxSwing();await sl(230);
  nSlash(T,-35,Math.max(70,T.w*1.1),8);nShake(ts[0]);sfxThwack();await sl(260);a.style.zIndex=""},
 async kheavy(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);a.style.zIndex=10;tone(150,0,.3,"sawtooth",.08,500);
  a.animate([{transform:"none",filter:"none"},{transform:"translateY(-14px) scale(1.18)",filter:"brightness(1.7) drop-shadow(0 0 10px #ff9a3c)",offset:.32},{transform:`translate(${(T.x-A.x)*.6}px,${(T.y-A.y)*.6}px) scale(1.12)`,filter:"brightness(1.4)",offset:.62},{transform:"none",filter:"none"}],{duration:740,easing:"ease-in-out"});
  await sl(460);nSlash(T,40,Math.max(90,T.w*1.4),16);nRing(T,"#ff9a3c",2.8);nShake(ts[0]);sfxThwack();tone(70,0,.35,"square",.2,35);await sl(320);a.style.zIndex=""},
 async kflur(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);a.style.zIndex=10;
  a.animate([{transform:"none"},{transform:`translate(${(T.x-A.x)*.5}px,${(T.y-A.y)*.5}px) scale(1.1)`,offset:.2},{transform:`translate(${(T.x-A.x)*.58}px,${(T.y-A.y)*.58}px) scale(1.14)`,offset:.8},{transform:"none"}],{duration:900,easing:"ease-in-out"});
  await sl(160);for(const g of[-35,30,-8]){sfxSwing();await sl(90);nSlash(T,g,Math.max(70,T.w*1.1),8);nShake(ts[0]);sfxThwack();await sl(120)}
  await sl(250);a.style.zIndex=""},
 async tongue(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts.length)return;tone(300,0,.2,"sine",.1,700);
  await Promise.all(ts.map(async(t,i)=>{await sl(i*140);const T=ctr(t),{e,g}=nLine("tng",A,T,14),
   p=nA(e,[{transform:`rotate(${g}deg) scaleX(0)`},{transform:`rotate(${g}deg) scaleX(1)`,offset:.45},{transform:`rotate(${g}deg) scaleX(1)`,offset:.6},{transform:`rotate(${g}deg) scaleX(0)`}],{duration:520,easing:"ease-in-out"});
   await sl(230);nShake(t);nRing(T,"#ff7aa0",1.6);sfxThwack();await p;e.remove()}));await sl(100)},
 async slime(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts.length)return;noise(0,.3,.15);
  await Promise.all(ts.map(async(t,i)=>{await sl(i*120);const T=ctr(t),e=nEl("slm",T.x-18,T.y-18,36,36);
   await nA(e,[{transform:"translateY(-130px) scale(.6)",opacity:1},{transform:"translateY(0) scale(1)",opacity:1,offset:.6},{transform:"translateY(6px) scale(2.2,.6)",opacity:1,offset:.75},{transform:"translateY(6px) scale(2.6,.4)",opacity:0}],{duration:620,easing:"ease-in"});
   e.remove();nShake(t);tone(160,0,.18,"sine",.1,60)}));await sl(120)},
 /* ---- R : Mitsurugi ---- */
 async mslash(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);a.style.zIndex=10;nDash(a,A,T,.6,420);sfxSwing();await sl(210);
  nSlC(T,-30,Math.max(80,T.w*1.2),9,"rsl");nRune(T,Math.max(70,T.w*1.1));nShake(ts[0]);sfxThwack();tone(1200,0,.2,"triangle",.08,700);await sl(300);a.style.zIndex=""},
 async mrune(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);nGlow(a,"#7fe3ff",500);tone(400,0,.5,"sine",.07,1400);
  nRune(T,Math.max(90,T.w*1.5));await sl(330);
  const b=nEl("beam rbm",T.x-9,T.y-340,18,340,"transform-origin:50% 0;");
  await nA(b,[{transform:"scaleY(0)",opacity:1},{transform:"scaleY(1)",opacity:1,offset:.25},{transform:"scaleY(1)",opacity:1,offset:.6},{transform:"scaleY(1)",opacity:0}],{duration:520});b.remove();
  nRing(T,"#7fe3ff",2.6);nSlC(T,-60,Math.max(90,T.w*1.4),10,"rsl");nShake(ts[0]);sfxThwack();noise(0,.25,.3);await sl(220)},
 async mhero(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);a.style.zIndex=10;tone(120,0,.7,"sawtooth",.1,900);
  a.animate([{transform:"none",filter:"none"},{transform:"translateY(-18px) scale(1.2)",filter:"brightness(1.8) drop-shadow(0 0 14px #ffd34a)",offset:.5},{transform:"none",filter:"none"}],{duration:700,easing:"ease-in-out"});
  await sl(480);const s=nEl("emo",T.x-70,T.y-230,140,140,"font-size:124px;filter:drop-shadow(0 0 14px #ffd34a)");s.textContent="🗡️";
  nA(s,[{transform:"translateY(-40px) rotate(-140deg) scale(.4)",opacity:0},{transform:"translateY(0) rotate(-140deg) scale(1)",opacity:1,offset:.45},{transform:"translateY(170px) rotate(40deg) scale(1.25)",opacity:1,offset:.75},{transform:"translateY(170px) rotate(40deg) scale(1.25)",opacity:0}],{duration:780,easing:"ease-in"}).then(()=>s.remove());
  sfxSwing();await sl(580);nFlash("rgba(255,215,90,.65)",.6);
  nSlC(T,-40,Math.max(130,T.w*1.9),16,"rsl");nSlC(T,40,Math.max(130,T.w*1.9),16,"rsl");nRing(T,"#ffd34a",3.2);nRing(T,"#fff",2);nShake(ts[0]);
  sfxThwack();tone(70,0,.5,"square",.2,35);noise(0,.5,.4);await sl(440);a.style.zIndex=""},
 /* ---- R : Beldia ---- */
 async bslash(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);a.style.zIndex=10;nGlow(a,"#b44bff",460);nDash(a,A,T,.55,440);sfxSwing();await sl(220);
  nSlC(T,35,Math.max(90,T.w*1.3),11,"dsl");nRing(T,"#b44bff",2);nShake(ts[0]);sfxThwack();tone(110,0,.3,"sawtooth",.1,50);await sl(300);a.style.zIndex=""},
 async bcurse(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);nGlow(a,"#b44bff",520);tone(180,0,.6,"sawtooth",.07,60);
  const o=nEl("orb dorb",A.x-16,A.y-16,32,32);
  await nA(o,[{transform:"scale(.3)",opacity:.6},{transform:"scale(1.2)",opacity:1,offset:.25},{transform:`translate(${T.x-A.x}px,${T.y-A.y}px) scale(1.5)`,opacity:1}],{duration:560,easing:"ease-in"});o.remove();
  nRing(T,"#b44bff",2.6);nPop(T,"☠️",64,1100,-24);nShake(ts[0]);noise(0,.3,.25);
  ts[0].animate([{filter:"none"},{filter:"hue-rotate(60deg) brightness(.7)"},{filter:"none"}],{duration:1000});await sl(700)},
 async bundead(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const tg=[ts[0],ts[1]||ts[0]];tone(90,0,.9,"sawtooth",.1,260);noise(0,.4,.2);nGlow(a,"#b44bff",700);
  const ks=tg.map((t,i)=>{const e=nEl("emo",A.x-26+(i?46:-46),A.y-26,52,52,"font-size:46px;filter:drop-shadow(0 0 10px #b44bff)");e.textContent="💀";return e});
  await Promise.all(ks.map(e=>nA(e,[{transform:"scale(.2)",opacity:0},{transform:"scale(1.1) translateY(-14px)",opacity:1,offset:.5},{transform:"scale(1) translateY(-14px)",opacity:1}],{duration:560,easing:"ease-out"})));
  await Promise.all(ks.map(async(e,i)=>{await sl(i*220);const T=ctr(tg[i]),dx=T.x-(A.x+(i?46:-46)),dy=T.y-A.y;
   await nA(e,[{transform:"scale(1) translateY(-14px)"},{transform:`translate(${dx}px,${dy}px) scale(1.4) rotate(${i?25:-25}deg)`}],{duration:340,easing:"ease-in"});
   nSlC(T,i?35:-35,Math.max(80,T.w*1.2),9,"dsl");nRing(T,"#b44bff",2);nShake(tg[i]);sfxThwack();
   await nA(e,[{opacity:1},{opacity:0,transform:`translate(${dx}px,${dy-30}px) scale(1.6)`}],{duration:380});e.remove()}));await sl(120)},
 /* ---- R : Dust ---- */
 async dpunch(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);a.style.zIndex=10;nDash(a,A,T,.5,380);sfxSwing();await sl(190);
  nPop(T,"💥",60,420,0);nRing(T,"#ff9a3c",2.2);nShake(ts[0]);sfxThwack();await sl(260);a.style.zIndex=""},
 async dcharge(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);a.style.zIndex=10;tone(130,0,.5,"sawtooth",.1,420);
  a.animate([{transform:"none"},{transform:`translate(${-(T.x-A.x)*.08}px,${-(T.y-A.y)*.08}px) scale(1.05)`,offset:.2},{transform:`translate(${(T.x-A.x)*.85}px,${(T.y-A.y)*.85}px) scale(1.16)`,offset:.62},{transform:"none"}],{duration:800,easing:"ease-in-out"});
  await sl(140);nPop(A,"💨",40,500,0);await sl(160);nPop({x:A.x+(T.x-A.x)*.3,y:A.y+(T.y-A.y)*.3},"💨",40,500,0);await sl(180);
  nRing(T,"#ff9a3c",3);nPop(T,"💢",64,520,-10);nShake(ts[0]);sfxThwack();tone(80,0,.3,"square",.2,40);await sl(400);a.style.zIndex=""},
 async dbarr(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),n=u.lh||3;a.style.zIndex=10;
  a.animate([{transform:"none"},{transform:`translate(${(T.x-A.x)*.5}px,${(T.y-A.y)*.5}px) scale(1.12)`,offset:.15},{transform:`translate(${(T.x-A.x)*.55}px,${(T.y-A.y)*.55}px) scale(1.16)`,offset:.85},{transform:"none"}],{duration:300+n*260,easing:"ease-in-out"});
  await sl(220);for(let i=0;i<n;i++){sfxSwing();const P={x:T.x+(Math.random()*60-30),y:T.y+(Math.random()*40-20)};nPop(P,i==n-1?"💥":"👊",i==n-1?64:44,360,0);nRing(P,"#ff9a3c",1.4);nShake(ts[0]);sfxThwack();await sl(230)}
  await sl(220);a.style.zIndex=""},
 /* ---- SR : Chris ---- */
 async cdag(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),n=u.lh||1;a.style.zIndex=10;
  a.animate([{transform:"none",opacity:1},{transform:`translate(${(T.x-A.x)*.6}px,${(T.y-A.y)*.6}px) scale(1.08)`,opacity:.55,offset:.35},{transform:`translate(${(T.x-A.x)*.6}px,${(T.y-A.y)*.6}px) scale(1.08)`,opacity:.9,offset:.7},{transform:"none",opacity:1}],{duration:260+n*200,easing:"ease-in-out"});
  sfxSwing();await sl(150);for(let i=0;i<n;i++){nSlC(T,i?35:-35,Math.max(70,T.w*1.1),7,"csl");nShake(ts[0]);sfxThwack();await sl(170)}
  await sl(150);a.style.zIndex=""},
 async csteal(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),{e,g}=nLine("sbm",A,T,12);
  tone(400,0,.45,"sine",.08,1700);nGlow(a,"#4aa8ff",420);
  await nA(e,[{transform:`rotate(${g}deg) scaleX(0)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1}],{duration:300,easing:"ease-out"});
  nRing(T,"#4aa8ff",2);sfxThwack();
  /* le rayon reste sur l'ennemi pendant ~2 s */
  e.animate([{opacity:.7,filter:"brightness(1)"},{opacity:1,filter:"brightness(1.7)"}],{duration:220,iterations:9,direction:"alternate"});
  ts[0].animate([{filter:"none",transform:"translate(0,0)"},{filter:"drop-shadow(0 0 10px #4aa8ff) brightness(1.35)",transform:"translate(-2px,1px)"},{filter:"drop-shadow(0 0 10px #4aa8ff) brightness(1.35)",transform:"translate(2px,-1px)"},{filter:"none",transform:"translate(0,0)"}],{duration:2000,easing:"linear"});
  for(let i=0;i<5;i++)tone(700+i*120,i*.3,.12,"sine",.04,400+i*60);
  await sl(2000);
  /* puis il revient vers Chris avec l'essence volée */
  const o=nEl("orb",T.x-14,T.y-14,28,28);nA(o,[{transform:"scale(1)",opacity:1},{transform:`translate(${A.x-T.x}px,${A.y-T.y}px) scale(.6)`,opacity:1}],{duration:480,easing:"ease-in"}).then(()=>o.remove());
  await nA(e,[{transform:`rotate(${g}deg) scaleX(1)`,opacity:1},{transform:`rotate(${g}deg) scaleX(0)`,opacity:1}],{duration:480,easing:"ease-in"});e.remove();
  nRing(A,"#4aa8ff",2.4);tone(900,0,.2,"sine",.1,1500);a.animate([{filter:"brightness(1.8) drop-shadow(0 0 12px #4aa8ff)"},{filter:"none"}],{duration:380});await sl(140)},
 async cperfect(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),L=(u.side=="p"?B.E:B.P).filter(x=>x.hp>0||x.va==v).map(uEl).filter(Boolean);
  tone(300,0,.5,"sine",.08,1800);nGlow(a,"#4aa8ff",520);
  const bs=L.map(el=>{const Q=ctr(el),{e,g}=nLine("sbm",A,Q,el==ts[0]?12:7);nA(e,[{transform:`rotate(${g}deg) scaleX(0)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1}],{duration:260,easing:"ease-out"});return{e,g,Q}});
  await sl(320);a.style.zIndex=10;nDash(a,A,T,.6,520);await sl(200);
  for(const g of[-40,25,-10]){nSlC(T,g,Math.max(90,T.w*1.4),9,"csl");nShake(ts[0]);sfxThwack();await sl(130)}
  nRing(T,"#4aa8ff",2.8);nFlash("rgba(90,170,255,.55)",.5);await sl(450);
  await Promise.all(bs.map(({e,g,Q})=>{const o=nEl("orb",Q.x-12,Q.y-12,24,24);nA(o,[{transform:"scale(1)",opacity:1},{transform:`translate(${A.x-Q.x}px,${A.y-Q.y}px) scale(.6)`,opacity:1}],{duration:480,easing:"ease-in"}).then(()=>o.remove());
   return nA(e,[{transform:`rotate(${g}deg) scaleX(1)`,opacity:1},{transform:`rotate(${g}deg) scaleX(0)`,opacity:1}],{duration:480,easing:"ease-in"}).then(()=>e.remove())}));
  nRing(A,"#4aa8ff",2.6);a.style.zIndex="";await sl(160)},
 /* ---- SR : Eris ---- */
 async elight(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);nGlow(a,"#ffd34a",520);tone(600,0,.6,"sine",.08,1800);
  const b=nEl("beam hbm",T.x-22,T.y-360,44,360,"transform-origin:50% 0;");
  await nA(b,[{transform:"scaleY(0)",opacity:.9},{transform:"scaleY(1)",opacity:1,offset:.3},{transform:"scaleY(1)",opacity:1,offset:.7},{transform:"scaleY(1)",opacity:0}],{duration:640});b.remove();
  nRing(T,"#fff6b0",2.6);nRing(T,"#ffd34a",1.8);for(let i=0;i<3;i++)nPop({x:T.x+(i-1)*T.w*.32,y:T.y-T.h*.1},"✨",32,700,-30);
  nShake(ts[0]);tone(1200,0,.25,"triangle",.1,700);noise(0,.2,.2);await sl(420)},
 async eheal(u,v){const{a,ts}=nAll(u,v);if(!a||!ts[0])return;const A=ctr(a),T=ctr(ts[0]);nGlow(a,"#ffd34a",520);[660,880,1100].forEach((f,i)=>tone(f,i*.1,.4,"sine",.07));
  if(ts[0]!=a){const o=nEl("orb hor",A.x-14,A.y-14,28,28);await nA(o,[{transform:"scale(.4)",opacity:.8},{transform:`translate(${T.x-A.x}px,${T.y-A.y}px) scale(1.3)`,opacity:1}],{duration:480,easing:"ease-in-out"});o.remove()}
  nRing(T,"#7dffb0",2.4);nRing(T,"#fff6b0",1.6);ts[0].animate([{filter:"none"},{filter:"brightness(1.5) drop-shadow(0 0 12px #7dffb0)"},{filter:"none"}],{duration:800});
  for(let i=0;i<5;i++){nPop({x:T.x+(i-2)*T.w*.18,y:T.y+T.h*.2},i%2?"✨":"💚",30,900,-T.h*.9);await sl(70)}await sl(480)},
 async emir(u,v){const{a,ts}=nAll(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);nGlow(a,"#fff6b0",900);tone(300,0,1.2,"sine",.08,1500);[523,659,784,1047].forEach((f,i)=>tone(f,.5+i*.12,.5,"triangle",.07));
  const b=nEl("beam hbm",T.x-34,T.y-380,68,380,"transform-origin:50% 0;");
  nA(b,[{transform:"scaleY(0)",opacity:.9},{transform:"scaleY(1)",opacity:1,offset:.25},{transform:"scaleY(1)",opacity:1,offset:.8},{transform:"scaleY(1)",opacity:0}],{duration:1300}).then(()=>b.remove());
  await sl(420);nRing(T,"#fff6b0",3);nRing(T,"#ffd34a",2);
  ts[0].animate([{filter:"grayscale(1) brightness(.6)"},{filter:"brightness(2.2) drop-shadow(0 0 16px #fff6b0)",offset:.5},{filter:"none"}],{duration:900});
  for(let i=0;i<6;i++){nPop({x:T.x+(Math.random()*T.w*.9-T.w*.45),y:T.y-T.h*.6},"🪶",30,1100,T.h*1.1);await sl(90)}await sl(500)},
 /* ---- UR : Aqua ---- */
 async agod(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);nGlow(a,"#ffd34a",640);tone(300,0,.5,"sine",.07,900);
  const f=nEl("emo",A.x-30,A.y-30,60,60,"font-size:52px;");f.textContent="👊";
  await nA(f,[{transform:"scale(.4)",opacity:0,filter:"none"},{transform:"scale(1.1)",opacity:1,filter:"none",offset:.3},{transform:"scale(1.5)",opacity:1,filter:"sepia(1) saturate(7) hue-rotate(5deg) brightness(1.2) drop-shadow(0 0 14px #ffd34a) drop-shadow(0 0 26px #fff27a)"}],{duration:640,easing:"ease-out"});
  a.style.zIndex=10;nDash(a,A,T,.3,520);sfxSwing();
  await nA(f,[{transform:"scale(1.5)"},{transform:`translate(${T.x-A.x}px,${T.y-A.y}px) scale(1.9)`}],{duration:240,easing:"cubic-bezier(.6,0,.9,.5)"});f.remove();
  nPop(T,"💥",70,420,0);nRing(T,"#ffd34a",3);nRing(T,"#fff",1.8);nFlash("rgba(255,215,60,.45)",.35);nShake(ts[0]);sfxThwack();tone(120,0,.3,"square",.2,50);await sl(320);a.style.zIndex=""},
 async asac(u,v){const{a,ts}=nAll(u,v);if(!a)return;const A=ctr(a);nGlow(a,"#4aa8ff",900);tone(500,0,.7,"sine",.07,1100);
  const mk=s=>{const f=nEl("afan",A.x+s*40-34,A.y-44,68,48,"transform-origin:50% 92%;");f.innerHTML=FAN;return f},fl=mk(-1),fr=mk(1);
  const open=(f,s)=>nA(f,[{transform:`scale(.2) rotate(${s*-50}deg)`,opacity:0},{transform:`scale(1) rotate(${s*18}deg)`,opacity:1,offset:.45},{transform:`scale(1) rotate(${s*-10}deg)`,opacity:1,offset:.7},{transform:`scale(1) rotate(${s*14}deg)`,opacity:1}],{duration:800,easing:"ease-out"});
  const po=[open(fl,-1),open(fr,1)];await sl(380);
  const dr=(F,s)=>{for(let i=0;i<8;i++){const d=nEl("dr",F.x-4,F.y-6,8,11),dx=s*(15+Math.random()*70),up=30+Math.random()*60,dn=20+Math.random()*50;
   nA(d,[{transform:"translate(0,0) scale(.6)",opacity:0},{transform:`translate(${dx*.5}px,${-up}px) scale(1)`,opacity:1,offset:.4},{transform:`translate(${dx}px,${dn}px) scale(.7)`,opacity:0}],{duration:620+Math.random()*300,delay:i*60,easing:"ease-out"}).then(()=>d.remove())}};
  dr({x:A.x-40,y:A.y-34},-1);dr({x:A.x+40,y:A.y-34},1);[900,1100,1300].forEach((q,i)=>tone(q,i*.12,.2,"sine",.05));
  await Promise.all(po);await sl(260);
  ts.forEach(el=>{const T=ctr(el);nRing(T,"#4aa8ff",2.2);nPop({x:T.x,y:T.y+T.h*.1},"⚔️",34,800,-T.h*.8);nGlow(el,"#7fd0ff",700)});
  await Promise.all([nA(fl,[{opacity:1},{opacity:0,transform:"scale(.4) rotate(-40deg)"}],{duration:420}),nA(fr,[{opacity:1},{opacity:0,transform:"scale(.4) rotate(40deg)"}],{duration:420})]);fl.remove();fr.remove();await sl(200)},
 async areq(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),dx=T.x-A.x,dy=T.y-A.y;a.style.zIndex=10;
  tone(90,0,1.4,"sine",.08,520);noise(0,.5,.12);nGlow(a,"#4aa8ff",1100);
  const p=nEl("wpil",T.x-30,T.y-460,60,460,"transform-origin:50% 0;");
  nA(p,[{transform:"scaleY(0)",opacity:.95},{transform:"scaleY(1)",opacity:1,offset:.6},{transform:"scaleY(1)",opacity:1,offset:.88},{transform:"scaleY(1)",opacity:0}],{duration:1500,easing:"ease-in"}).then(()=>p.remove());
  const c=nEl("acir",A.x-48,A.y-48,96,96),ca=nA(c,[{transform:"scale(.1) rotate(0deg)",opacity:0},{transform:"scale(1.6) rotate(220deg)",opacity:1}],{duration:1150,easing:"ease-in"});
  await sl(930);nRing(T,"#bfe6ff",3.2);nRing(T,"#4aa8ff",2);nBurst(T,10,70);nShake(ts[0]);noise(0,.3,.3);tone(70,0,.4,"square",.15,35);
  await ca;
  const aa=a.animate([{transform:"none"},{transform:`translate(${dx}px,${dy}px) scale(1.25)`}],{duration:330,easing:"cubic-bezier(.6,0,.9,.5)",fill:"forwards"});sfxSwing();
  await nA(c,[{transform:"scale(1.6) rotate(220deg)",opacity:1},{transform:`translate(${dx}px,${dy}px) scale(1.2) rotate(360deg)`,opacity:1}],{duration:330,easing:"cubic-bezier(.6,0,.9,.5)"});c.remove();
  nFlash("rgba(110,190,255,.8)",.8);const ex=nEl("arays",T.x-130,T.y-130,260,260);nA(ex,[{transform:"scale(.2) rotate(0deg)",opacity:1},{transform:"scale(1.3) rotate(40deg)",opacity:0}],{duration:700,easing:"ease-out"}).then(()=>ex.remove());
  nRing(T,"#fff",3.4);nRing(T,"#7fd0ff",4.2);nRing(T,"#2f7fe0",5);nBurst(T,18,130);nShake(ts[0]);ts[0].animate([{filter:"brightness(2.4) drop-shadow(0 0 16px #7fd0ff)"},{filter:"none"}],{duration:600});
  sfxThwack();noise(0,.6,.45);tone(900,0,.5,"sawtooth",.1,100);[784,1047,1319].forEach((q,i)=>tone(q,.1+i*.08,.4,"triangle",.07));
  await sl(260);aa.cancel();a.animate([{transform:`translate(${dx}px,${dy}px) scale(1.25)`},{transform:"none"}],{duration:420,easing:"ease-out"});await sl(460);a.style.zIndex=""}
};