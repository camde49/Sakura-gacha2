/* Invocation « Fakeout » (LR ou +) : le booster se fait passer pour une rareté basse, les Dragon Balls appellent Shenron,
   puis le booster revient avec sa vraie couleur. Ensuite l'ouverture normale (ou l'animation propre à la carte) s'enchaîne.
   Ne touche ni aux taux, ni au tirage. Doit être chargé en DERNIER (voir FILES dans accounts.js). */
(function(){
"use strict";
const CHANCE=1/15;   /* 1 fois sur 15 quand le tirage contient une carte LR ou + */
const FAKE="R",SHEN=window.SHENRON_IMAGE;
/* position des 7 boules dans assets/images/pb-db-boules.webp : x, y, rayon */
const BALLS=[[56,54,43],[279,90,34],[638,38,38],[494,195,36],[332,299,53],[132,357,39],[628,326,76]];
new Image().src="assets/images/pb-db-boules.webp";
const st=document.createElement("style");
st.textContent=`
.shf{position:fixed;inset:0;z-index:9999;overflow:hidden;background:#05030d;color:#fff;font-family:system-ui,sans-serif;touch-action:none}
.shf>*,.shf-w>*{position:absolute}
.shf-sky{left:0;right:0;bottom:0;height:200%;background:linear-gradient(#02010a,#101a3c 35%,#1b1030 60%,#0b0716)}
.shf canvas{inset:0;width:100%;height:100%;pointer-events:none}
.shf-w{inset:0}
.shf-pk{left:50%;top:50%;width:150px;height:233px;margin:-137px 0 0 -75px;--rc:#4da3ff}
.shf-au{position:absolute;left:50%;top:50%;width:340px;height:340px;margin:-170px;border-radius:50%;background:radial-gradient(circle,var(--rc) 0%,transparent 66%);opacity:.55}
.shf-pk>.pb{position:absolute;inset:0;filter:drop-shadow(0 0 14px var(--rc)) drop-shadow(0 0 30px var(--rc));transition:filter .25s}
.shf-lab{position:absolute;left:50%;top:calc(100% + 18px);transform:translateX(-50%);min-width:74px;padding:3px 14px;border-radius:20px;border:2px solid #fff;background:var(--rc);text-align:center;font-weight:900;font-size:20px;letter-spacing:.1em;text-shadow:0 1px 4px #000,0 0 8px #000;box-shadow:0 0 20px var(--rc)}
.shf-orb{left:50%;top:50%;width:64px;height:64px;margin:-52px 0 0 -32px;border-radius:50%;background:radial-gradient(#fff 15%,#c8ff9a 35%,#3dff7a 55%,transparent 72%);box-shadow:0 0 40px 18px #3dff7a99;opacity:0;pointer-events:none}
.shf-b{left:50%;top:50%;width:46px;height:46px;margin:-23px;border-radius:50%;background:url(assets/images/pb-db-boules.webp) no-repeat;box-shadow:0 0 16px 5px #ffb52e;opacity:0}
.shf-sh{left:50%;top:38%;width:min(108vw,84vh,720px);transform:translate(-50%,-50%);opacity:0;filter:drop-shadow(0 0 24px #5cff8a)}
.shf-bob{position:relative;animation:shfBob 2.6s ease-in-out infinite alternate}
.shf-bob img{display:block;width:100%}
@keyframes shfBob{from{transform:translateY(-8px) rotate(-1.2deg)}to{transform:translateY(8px) rotate(1.2deg)}}
.shf-cl{inset:-20% -40%;opacity:0;background:radial-gradient(ellipse 40% 18% at 25% 30%,#1f5a46cc,transparent 70%),radial-gradient(ellipse 45% 20% at 75% 22%,#173a52cc,transparent 70%),radial-gradient(ellipse 55% 22% at 55% 62%,#12382bcc,transparent 70%),radial-gradient(ellipse 40% 16% at 15% 70%,#101c3acc,transparent 70%)}
.shf-eye{position:absolute;top:23.8%;width:4.4%;aspect-ratio:1;margin:-2.2%;border-radius:50%;background:radial-gradient(#fff,#ff2020 35%,transparent 70%);box-shadow:0 0 22px 10px #ff1010;opacity:0}
.shf-fl{inset:0;background:#fff;opacity:0;pointer-events:none}
.shf button{right:14px;top:calc(14px + env(safe-area-inset-top,0px));background:rgba(0,0,0,.5);color:#fff;border:1px solid #fff8;border-radius:20px;padding:8px 16px;font-weight:700}
`;
document.head.appendChild(st);

function play(best,done){
 const bn=BN[BST],real=R[best].p||R[best].c,W=innerWidth,H=innerHeight,timers=[],anims=[];
 const root=document.createElement("div");root.className="shf";
 root.innerHTML=`<div class="shf-sky"></div><div class="shf-cl"></div><div class="shf-sh"><div class="shf-bob"><img alt="Shenron" src="${SHEN}"><i class="shf-eye" style="left:43.4%"></i><i class="shf-eye" style="left:48.1%"></i></div></div>
 <div class="shf-w">${BALLS.map(([x,y,r])=>{const k=23/r;return `<i class="shf-b" style="background-size:${720*k}px ${405*k}px;background-position:${-(x-r)*k}px ${-(y-r)*k}px"></i>`}).join("")}
 <div class="shf-pk"><div class="shf-au"></div><div class="pb${bn.pk?" pimg "+bn.pk:""}"${bn.pk?"":` style="background:linear-gradient(160deg,${bn.c[0]},${bn.c[1]})"`}>${bn.pk?"":bn.e}</div><div class="shf-lab">${FAKE}</div></div><div class="shf-orb"></div></div>
 <canvas></canvas><div class="shf-fl"></div><button>Passer ▸▸</button>`;
 document.body.appendChild(root);
 const q=s=>root.querySelector(s),pk=q(".shf-pk"),balls=[...root.querySelectorAll(".shf-b")],sh=q(".shf-sh"),sky=q(".shf-sky"),fl=q(".shf-fl"),cl=q(".shf-cl"),orb=q(".shf-orb");
 const A=(el,kf,at,d,o)=>anims.push(el.animate(kf,{delay:at*1000,duration:d*1000,fill:"forwards",easing:"ease-in-out",...o}));
 const at=(t,f)=>timers.push(setTimeout(f,t*1000));
 const tr=(x,y,s=1)=>`translate(${x}px,${y}px) scale(${s})`;
 const flash=(t,c,p=1)=>at(t,()=>{fl.style.background=c;fl.animate([{opacity:p},{opacity:0}],{duration:600})});

 /* 1. booster ordinaire */
 A(pk,[{transform:"translateY(60px) scale(.6)",opacity:0},{transform:"none",opacity:1}],0,.5);
 A(pk,[{rotate:"0deg"},{rotate:"-3deg"},{rotate:"3deg"},{rotate:"0deg"}],.7,.5,{fill:"none"});
 /* 2. les boules surgissent derrière lui, 3. puis filent vers le ciel */
 balls.forEach((b,i)=>{const a=Math.PI*(1.05+i*.15),R1=Math.min(W*.4,170),x=Math.cos(a)*R1,y=Math.sin(a)*R1-30,
   cx=Math.cos(i/7*6.283)*Math.min(W*.36,190),cy=Math.sin(i/7*6.283)*46+H*.3,dx=Math.cos(i/7*6.283+.4),dy=Math.sin(i/7*6.283+.4);
  A(b,[{transform:tr(0,0,.2),opacity:0},{transform:tr(x,y,1.15),opacity:1}],1.4+i*.07,.45);
  A(b,[{transform:tr(x,y,1.15)},{transform:tr(x*.25,-H*.42,.8),offset:.55},{transform:tr(cx,cy)}],2.7+i*.05,2);
  A(b,[{transform:tr(cx,cy),opacity:1},{transform:tr(dx*W,dy*H,.3),opacity:0}],7.7,1.1,{easing:"ease-in"})});
 /* la caméra monte : le booster sort du champ, le ciel défile */
 A(pk,[{transform:"none"},{transform:`translateY(${H*1.2}px)`}],2.9,1.2);
 A(sky,[{transform:"translateY(0)"},{transform:"translateY(50%)"}],2.9,1.4);
 /* 4. Shenron, ses yeux, le vœu */
 A(sh,[{opacity:0,transform:"translate(-50%,20%) scale(.3)"},{opacity:1,transform:"translate(-50%,-50%) scale(1)"}],4.3,1.4,{easing:"cubic-bezier(.2,.8,.3,1)"});
 root.querySelectorAll(".shf-eye").forEach(e=>A(e,[{opacity:0,transform:"scale(.3)"},{opacity:1,transform:"scale(1.6)",offset:.2},{opacity:1,transform:"scale(1.3)",offset:.85},{opacity:0,transform:"scale(1)"}],6.2,1.2));
 A(cl,[{opacity:0,transform:"translateX(-6%) scale(1.2)"},{opacity:1,transform:"translateX(0) scale(1)",offset:.3},{opacity:1,transform:"translateX(5%) scale(1.05)",offset:.85},{opacity:0,transform:"translateX(8%) scale(1.1)"}],3.6,5.2,{easing:"linear"});
 [4.5,5.4,6.9].forEach(t=>flash(t,"#bfffd0",.22));
 flash(7.5,"#fff");
 A(sh,[{opacity:1,transform:"translate(-50%,-50%) scale(1)"},{opacity:0,transform:"translate(-50%,-70%) scale(1.15)"}],8,.8);
 /* 5. la caméra redescend : le booster est de retour */
 A(sky,[{transform:"translateY(50%)"},{transform:"translateY(0)"}],8.7,1.2);
 A(pk,[{transform:`translateY(${-H}px)`},{transform:"none"}],8.8,1.1,{easing:"cubic-bezier(.2,.8,.3,1)",fill:"forwards"});
 A(pk,[{rotate:"0deg"},{rotate:"-5deg"},{rotate:"5deg"},{rotate:"-6deg"},{rotate:"6deg"},{rotate:"0deg"}],10.3,.7,{fill:"none"});
 /* le vœu : une sphère d'énergie tombe du ciel dans le booster */
 A(orb,[{opacity:0,transform:`translateY(${-H*.6}px) scale(.3)`},{opacity:1,transform:`translateY(${-H*.3}px) scale(1.4)`,offset:.35},{opacity:1,transform:"translateY(0) scale(1)",offset:.92},{opacity:0,transform:"translateY(0) scale(3)"}],10.1,1.05,{easing:"ease-in"});
 /* 6. révélation : la couleur change, bien après le retour, pour que l'œil la voie */
 flash(11,real,.9);
 at(11,()=>{pk.style.setProperty("--rc",real);q(".shf-lab").textContent=best;noise(0,.8,.5);tone(110,0,.9,"sawtooth",.12,880);[523,659,784,1047].forEach((f,i)=>tone(f,.25+i*.1,.9,"triangle",.09));boom=performance.now()});
 A(pk,[{scale:"1"},{scale:"1.3",offset:.3},{scale:"1.15"}],11,.7);
 at(.1,()=>tone(520,0,.2,"sine",.08,780));
 at(1.4,()=>BALLS.forEach((_,i)=>tone(600+i*90,i*.07,.25,"sine",.07)));
 at(2.7,()=>{noise(0,1.6,.4);tone(90,0,1.8,"sawtooth",.1,700)});
 at(4.3,()=>{noise(0,1.2,.35);tone(55,0,2.5,"square",.09,40)});
 at(6.2,()=>tone(220,0,1,"sawtooth",.08,330));
 at(7.5,()=>{noise(0,.7,.5);tone(880,0,.8,"sine",.1,1760)});

 /* rayon doré et éclairs jaunes (puis anneaux à la révélation) */
 const cv=q("canvas"),g=cv.getContext("2d"),t0=performance.now();let boom=0;cv.width=W;cv.height=H;
 (function frame(now){if(!root.isConnected)return;const t=(now-t0)/1000;g.clearRect(0,0,W,H);
  if(t>2.5&&t<5){const k=Math.min(1,(t-2.5)*3)*Math.min(1,(5-t)*1.5),w=60+30*Math.sin(t*25),gr=g.createLinearGradient(W/2-w*2,0,W/2+w*2,0);
   gr.addColorStop(0,"rgba(255,190,0,0)");gr.addColorStop(.5,"rgba(255,245,170,.95)");gr.addColorStop(1,"rgba(255,190,0,0)");
   g.globalAlpha=k;g.fillStyle=gr;g.fillRect(W/2-w*2,0,w*4,H);
   g.strokeStyle="#ffe93b";g.shadowColor="#ffb300";g.shadowBlur=16;
   for(let j=0;j<5;j++){let x=W/2+(Math.random()-.5)*60,y=H*.6;g.lineWidth=1+Math.random()*3;g.beginPath();g.moveTo(x,y);
    const side=j%2?1:-1;while(y>0){y-=30+Math.random()*40;x+=side*Math.random()*45-side*8;g.lineTo(x,y)}g.stroke()}
   g.shadowBlur=0}
  if(boom){const s=(now-boom)/1000;for(let i=0;i<4;i++){const k=s-i*.15;if(k>0&&k<1){g.globalAlpha=1-k;g.strokeStyle=i%2?"#fff":real;g.lineWidth=20*(1-k)+2;g.beginPath();g.arc(W/2,H/2,90+k*Math.max(W,H)*.7,0,7);g.stroke()}}}
  g.globalAlpha=1;requestAnimationFrame(frame)})(t0);

 let over=false;const end=()=>{if(over)return;over=true;timers.forEach(clearTimeout);stopSnd();done();
  root.animate([{opacity:1},{opacity:0}],{duration:250,fill:"forwards"});setTimeout(()=>root.remove(),260)};
 q("button").onclick=end;at(13,end)}

let busy=false;
const prevRender=render;
render=function(res,fake){
 const top=res&&res.length?res.reduce((m,c)=>RK.indexOf(c.r)>RK.indexOf(m)?c.r:m,"N"):"N";
 if(busy||SKIP||TAB!="gacha"||RK.indexOf(top)<RK.indexOf("LR")||Math.random()>=CHANCE)return prevRender.apply(this,arguments);
 busy=true;stopSnd();
 try{play(top,()=>{busy=false;const s=res.some(c=>c.sh);isW(res)?wsfx(s):isM(res)?msfx(s):sfx(top,false,s);prevRender.call(this,res,false)})}
 catch(e){console.error(e);busy=false;return prevRender.call(this,res,fake)}};
})();
