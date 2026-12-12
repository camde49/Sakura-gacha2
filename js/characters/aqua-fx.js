/* =====================================================================
   AQUA — ultime « God requiem » : animation refaite (inspirée d'une cinématique de gacha)
   Chargé APRÈS game.js (voir la liste FILES de accounts.js). Remplace uniquement NV.areq ;
   les dégâts, le ciblage et le reste du combat ne changent pas.

   Chronologie (~3,6 s) :
     0.0 – 0.6  la scène s'assombrit autour d'Aqua (bandes cinéma), une sphère d'eau se charge
                entre ses mains, particules aspirées, lueur rose/violette au sol
     0.6 – 1.2  la sphère devient blanc-bleu, grille magique orange qui apparaît, ondes, étoiles
     1.2 – 1.8  PLAN 1 : flash, panneau en biais avec l'illustration d'Aqua en gros plan (zoom),
                lignes de vitesse bleues, titre « GOD REQUIEM »
     1.8 – 2.4  PLAN 2 : flash, autre cadrage inversé, grand ruban de lumière balayant l'écran
     2.4 – 2.8  Aqua s'élance, la sphère part vers l'ennemi en traînée lumineuse
     2.8 – 3.6  IMPACT : explosion blanche/bleue géante, rayons, ondes, éclats, gouttes, secousse

   Réglages : durées des « await sl(...) » dans NV.areq, couleurs dans CSS.
   Le mode « réduction des animations » du système divise le nombre de particules par 2.
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||!NV)return;

const css=document.createElement("style");
css.textContent=`
.aqs{position:fixed;inset:0;z-index:75;pointer-events:none;overflow:hidden}
.aqs>*{position:absolute}
.aqs .dim{inset:0}
.aqs .bar{left:0;right:0;height:11%;background:#000}
.aqs .bar.t{top:0}.aqs .bar.b{bottom:0}
.aqs .hex{inset:-8%;opacity:0;-webkit-mask-image:radial-gradient(circle at 50% 52%,#000 8%,transparent 74%);mask-image:radial-gradient(circle at 50% 52%,#000 8%,transparent 74%)}
.aqs .hex svg{width:100%;height:100%;display:block}
.aqs .flr{border-radius:50%;background:radial-gradient(ellipse at center,rgba(255,130,225,.85) 0,rgba(110,120,255,.5) 45%,transparent 72%)}
.aqs .orb{border-radius:50%;overflow:hidden;background:radial-gradient(circle at 38% 34%,#fff 0,#e2f8ff 16%,#79d4ff 44%,#2a78e0 74%,#1544a8 100%);box-shadow:0 0 34px 14px rgba(110,200,255,.8),0 0 100px 36px rgba(60,140,255,.5)}
.aqs .orb::after{content:"";position:absolute;inset:-20%;border-radius:50%;background:conic-gradient(from 0deg,rgba(255,255,255,0),rgba(255,255,255,.65),rgba(255,255,255,0) 30%,rgba(160,230,255,.5) 55%,rgba(255,255,255,0) 80%);animation:aqsp .7s linear infinite}
@keyframes aqsp{to{transform:rotate(360deg)}}
.aqs .cdot{width:7px;height:7px;border-radius:50%;background:#e8fbff;box-shadow:0 0 8px 3px #6fd0ff}
.aqs .st{background:#fff;clip-path:polygon(50% 0,59% 41%,100% 50%,59% 59%,50% 100%,41% 59%,0 50%,41% 41%);filter:drop-shadow(0 0 4px #9fe3ff)}
.aqs .spd{inset:-30%;background:repeating-linear-gradient(98deg,transparent 0 22px,rgba(200,242,255,.9) 22px 24px,transparent 24px 70px,rgba(110,200,255,.6) 70px 71px,transparent 71px 120px);background-size:240px 100%;opacity:.9}
.aqs .pan{top:-12%;bottom:-12%;left:17%;width:66%;overflow:hidden;transform:skewX(-14deg);background:linear-gradient(160deg,#b9efff,#2f7fe0 55%,#0b2b78);box-shadow:0 0 0 3px #fff,0 0 46px 12px rgba(130,215,255,.85)}
.aqs .pan .ca{position:absolute;inset:-8% -26%;background-position:center 12%}
.aqs .pan .shn{position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.55) 0,rgba(255,255,255,0) 28%,rgba(255,255,255,0) 72%,rgba(150,225,255,.5) 100%)}
.aqs .cap{left:0;right:0;top:42%;text-align:center;font:900 clamp(26px,8vw,70px)/1 system-ui,sans-serif;letter-spacing:.14em;color:#fff;-webkit-text-stroke:2px #1a58c8;text-shadow:0 0 14px #4aa8ff,0 0 34px #2a78e0,0 4px 0 #0b2b78}
.aqs .sw{top:-20%;bottom:-20%;left:-10%;width:34%;background:linear-gradient(90deg,transparent,rgba(190,240,255,.85) 35%,#fff 50%,rgba(190,240,255,.85) 65%,transparent);filter:blur(2px)}
.aqs .bm{height:26px;border-radius:14px;transform-origin:0 50%;background:linear-gradient(180deg,rgba(120,200,255,0),#fff 50%,rgba(120,200,255,0));box-shadow:0 0 22px 8px rgba(120,205,255,.8)}
.aqs .shd{width:14px;height:34px;background:linear-gradient(180deg,#fff,#7fd0ff);clip-path:polygon(50% 0,100% 100%,0 100%)}
.aqs .rays{border-radius:50%;background:repeating-conic-gradient(#fff 0 4deg,rgba(120,200,255,0) 4deg 15deg);-webkit-mask:radial-gradient(circle,#000 0,transparent 70%);mask:radial-gradient(circle,#000 0,transparent 70%)}
`;
document.head.appendChild(css);

const E=(cls,st,html)=>{const e=document.createElement("div");e.className=cls;if(st)e.style.cssText=st;if(html)e.innerHTML=html;return e};
const an=(e,k,o)=>e.animate(k,{fill:"forwards",...o}).finished.catch(()=>{});
const R=(a,b)=>a+Math.random()*(b-a);
/* grille de motifs hexagonaux orange (comme les circuits magiques du fond de la cinématique) */
const HEX=`<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><defs><pattern id="aqh" width="56" height="100" patternUnits="userSpaceOnUse" patternTransform="scale(.24)"><path d="M28 66L0 50L0 16L28 0L56 16L56 50L28 66L28 100" fill="none" stroke="#ffa53a" stroke-width="1.6" opacity=".9"/><path d="M28 0L28 34L0 50L0 84L28 100L56 84L56 50L28 34" fill="none" stroke="#ffd27a" stroke-width="1" opacity=".7"/></pattern></defs><rect width="100%" height="100%" fill="url(#aqh)"/></svg>`;

NV.areq=async function(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const W=innerWidth,H=innerHeight,cl=P=>({...P,x:Math.min(W-40,Math.max(40,P.x)),y:Math.min(H*.8,Math.max(H*.2,P.y))});
 const T0=ctr(ts[0]),dx=T0.x-A.x,dy=T0.y-A.y;   /* dx/dy réels (élan d’Aqua) ; les effets visuels restent dans l’écran */
 const A0=A,Ac=cl(A),T=cl(T0),vx=T.x-Ac.x,vy=T.y-Ac.y;
 const lo=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches),N=n=>lo?Math.ceil(n/2):n;
 const art=(typeof acl=="function"&&acl(u.n,u.sh))||"";

 const root=E("aqs");document.body.appendChild(root);
 const add=e=>{root.appendChild(e);return e};
 const star=(x,y,s,d,ms)=>{const e=add(E("st",`left:${x-s/2}px;top:${y-s/2}px;width:${s}px;height:${s}px`));
  an(e,[{transform:"scale(0) rotate(0deg)",opacity:0},{transform:"scale(1) rotate(45deg)",opacity:1,offset:.4},{transform:"scale(0) rotate(90deg)",opacity:0}],{duration:ms||520,delay:d||0}).then(()=>e.remove())};
 const spot=P=>`radial-gradient(circle farthest-corner at ${P.x}px ${P.y}px,rgba(4,10,40,0) 0,rgba(3,8,34,.5) 100px,rgba(2,4,20,.93) 400px)`;
 a.style.zIndex=10;
 try{
 /* ---------- 0.0 – 0.6 : charge de la sphère ---------- */
 const dim=add(E("dim"));dim.style.background=spot(Ac);an(dim,[{opacity:0},{opacity:1}],{duration:320});
 const bt=add(E("bar t")),bb=add(E("bar b"));
 an(bt,[{transform:"translateY(-100%)"},{transform:"none"}],{duration:300,easing:"ease-out"});an(bb,[{transform:"translateY(100%)"},{transform:"none"}],{duration:300,easing:"ease-out"});
 const ox=Ac.x,oy=Ac.y-A0.h*.12;
 const fl=add(E("flr",`left:${Ac.x-140}px;top:${Ac.y+A0.h*.26}px;width:280px;height:76px`));an(fl,[{opacity:0,transform:"scale(.3)"},{opacity:1,transform:"scale(1)"}],{duration:520,easing:"ease-out"});
 const orb=add(E("orb",`left:${ox-45}px;top:${oy-45}px;width:90px;height:90px`));
 an(orb,[{transform:"scale(0)",opacity:0},{transform:"scale(1)",opacity:1,offset:.6},{transform:"scale(1.15)",opacity:1}],{duration:600,easing:"ease-out"});
 for(let i=0;i<N(18);i++){const g=R(0,6.28),r=R(110,210),d=add(E("cdot",`left:${ox-3}px;top:${oy-3}px`));
  an(d,[{transform:`translate(${Math.cos(g)*r}px,${Math.sin(g)*r}px) scale(.5)`,opacity:0},{opacity:1,offset:.3},{transform:"translate(0,0) scale(1.2)",opacity:0}],{duration:520,delay:i*28,easing:"ease-in"}).then(()=>d.remove())}
 nGlow(a,"#7fd0ff",900);tone(180,0,.7,"sine",.07,950);noise(0,.45,.05);
 await sl(600);
 /* ---------- 0.6 – 1.2 : la sphère s'embrase, grille magique ---------- */
 const hex=add(E("hex",null,HEX));root.insertBefore(hex,orb);
 an(hex,[{opacity:0,transform:"scale(1.18) rotate(-4deg)"},{opacity:.9,transform:"scale(1) rotate(0deg)"}],{duration:560,easing:"ease-out"});
 an(orb,[{transform:"scale(1.15)"},{transform:"scale(1.9)"}],{duration:600,easing:"ease-in"});
 nRing({x:ox,y:oy},"#bff4ff",2.8);setTimeout(()=>nRing({x:ox,y:oy},"#7fd0ff",3.6),220);
 for(let i=0;i<N(10);i++)star(ox+R(-150,150),oy+R(-110,110),R(10,26),i*45,520);
 tone(400,0,.6,"triangle",.06,1600);noise(0,.5,.08);
 await sl(600);
 /* ---------- 1.2 – 1.8 : PLAN 1 — gros plan d'Aqua ---------- */
 nFlash("rgba(160,220,255,.95)",.35);sfxSwing();tone(1300,0,.22,"sawtooth",.05,320);
 dim.style.background="linear-gradient(180deg,#04103a,#0b2f86 58%,#04103a)";an(orb,[{opacity:0}],{duration:80});
 const spd=add(E("spd"));an(spd,[{backgroundPosition:"0 0"},{backgroundPosition:"-1200px 0"}],{duration:620,easing:"linear"});
 const pan=add(E("pan",null,`<i class="ca ${art}"></i><b class="shn"></b>`)),im=pan.firstChild;
 an(pan,[{transform:"translateX(60%) skewX(-14deg)",opacity:0},{transform:"translateX(0) skewX(-14deg)",opacity:1}],{duration:240,easing:"cubic-bezier(.2,.9,.3,1)"});
 an(im,[{transform:"skewX(14deg) scale(1.05)"},{transform:"skewX(14deg) scale(1.3)"}],{duration:760,easing:"linear"});
 const cap=add(E("cap"));cap.textContent="GOD REQUIEM";
 an(cap,[{transform:"scale(2.4) skewX(-10deg)",opacity:0},{transform:"scale(1) skewX(-10deg)",opacity:1,offset:.35},{transform:"scale(1.06) skewX(-10deg)",opacity:1}],{duration:620,easing:"ease-out"});
 for(let i=0;i<N(8);i++)star(R(W*.1,W*.9),R(H*.15,H*.85),R(12,30),i*60,480);
 await sl(600);
 /* ---------- 1.8 – 2.4 : PLAN 2 — autre cadrage + ruban de lumière ---------- */
 nFlash("rgba(255,255,255,.9)",.3);sfxSwing();tone(900,0,.25,"sawtooth",.05,180);
 im.style.backgroundPosition="center 4%";
 an(im,[{transform:"skewX(14deg) scaleX(-1.2) scaleY(1.2)"},{transform:"skewX(14deg) scaleX(-1.55) scaleY(1.55)"}],{duration:560,easing:"linear"});
 an(pan,[{transform:"translateX(-5%) skewX(-14deg)"},{transform:"translateX(5%) skewX(-14deg)"}],{duration:560,easing:"linear"});
 an(cap,[{opacity:1},{opacity:0}],{duration:200});
 const sw=add(E("sw"));an(sw,[{transform:"translateX(-60%) skewX(-24deg)",opacity:1},{transform:"translateX(340%) skewX(-24deg)",opacity:1}],{duration:460,easing:"cubic-bezier(.5,0,.8,.6)"}).then(()=>sw.remove());
 for(let i=0;i<N(12);i++)star(R(0,W),R(0,H),R(10,28),i*38,420);
 await sl(540);
 /* ---------- 2.4 – 2.8 : Aqua s'élance, la sphère part ---------- */
 [pan,cap,spd,hex,dim].forEach(e=>an(e,[{opacity:1},{opacity:0}],{duration:200}));
 await sl(120);
 an(orb,[{opacity:1,transform:"scale(1.9)"}],{duration:60});
 const L=Math.hypot(vx,vy),ang=Math.atan2(vy,vx)*180/Math.PI,bm=add(E("bm",`left:${ox}px;top:${oy-13}px;width:${L}px;transform:rotate(${ang}deg) scaleX(0)`));
 an(bm,[{transform:`rotate(${ang}deg) scaleX(0)`,opacity:1},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:1,offset:.6},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:0}],{duration:360,easing:"ease-in"});
 const ad=a.animate([{transform:"none"},{transform:`translate(${dx*.7}px,${dy*.7}px) scale(1.2)`}],{duration:320,easing:"cubic-bezier(.6,0,.9,.5)",fill:"forwards"});sfxSwing();
 await an(orb,[{transform:"scale(1.9)"},{transform:`translate(${vx}px,${vy}px) scale(1.5)`}],{duration:320,easing:"cubic-bezier(.6,0,.9,.5)"});
 /* ---------- 2.8 – 3.6 : IMPACT ---------- */
 orb.remove();bm.remove();
 const bl=add(E("orb",`left:${T.x-60}px;top:${T.y-60}px;width:120px;height:120px`));
 an(bl,[{transform:"scale(.3)",opacity:1},{transform:"scale(6)",opacity:1,offset:.45},{transform:"scale(16)",opacity:0}],{duration:780,easing:"ease-out"});
 const ry=add(E("rays",`left:${T.x-170}px;top:${T.y-170}px;width:340px;height:340px`));
 an(ry,[{transform:"scale(.2) rotate(0deg)",opacity:1},{transform:"scale(1.5) rotate(50deg)",opacity:0}],{duration:760,easing:"ease-out"});
 nFlash("rgba(170,225,255,.95)",.9);
 nRing(T,"#fff",3.4);nRing(T,"#7fd0ff",4.8);setTimeout(()=>nRing(T,"#2f7fe0",6.2),90);
 nBurst(T,N(24),160);nShake(ts[0]);
 ts[0].animate([{filter:"brightness(2.6) drop-shadow(0 0 18px #7fd0ff)"},{filter:"none"}],{duration:650});
 for(let i=0;i<N(20);i++){const g=R(0,6.28),d=R(110,330),s=add(E("shd",`left:${T.x-7}px;top:${T.y-17}px`));
  an(s,[{transform:"translate(0,0) rotate(0deg) scale(.6)",opacity:1},{transform:`translate(${Math.cos(g)*d}px,${Math.sin(g)*d}px) rotate(${R(-420,420)}deg) scale(1.1)`,opacity:0}],{duration:R(520,900),easing:"cubic-bezier(.1,.7,.3,1)"}).then(()=>s.remove())}
 for(let i=0;i<N(10);i++)star(T.x+R(-170,170),T.y+R(-120,120),R(12,34),i*40,560);
 sfxThwack();noise(0,.8,.5);tone(900,0,.5,"sawtooth",.1,90);tone(70,0,.5,"square",.2,30);[784,1047,1319,1568].forEach((q,i)=>tone(q,.1+i*.07,.45,"triangle",.07));
 await sl(300);
 ad.cancel();a.animate([{transform:`translate(${dx*.7}px,${dy*.7}px) scale(1.2)`},{transform:"none"}],{duration:420,easing:"ease-out"});
 await sl(520);
 }catch(e){console.error("[aqua-fx]",e)}
 finally{root.remove();a.style.zIndex=""}
};
})();
