/* =====================================================================
   Drop de MEGUMIN (LR) — « EXPLOSION !!! » (remplace l’ancienne animation)
   Chargé par accounts-ui.js. Ne touche ni aux taux, ni à la pity, ni au tirage.
   La carte affichée est la vraie carte du jeu (kard) ; les effets passent derrière ou à côté.
   Réglages : T = temps en secondes ; VOICE_BOOM = instant (dans le fichier audio) où tombe l’explosion.
   ===================================================================== */
(function(){
"use strict";
const NAME="Megumin",VOICE_BOOM=2.6;
const T={MANA:1.5,CAST:3.9,WORD:4.15,BOOM:5.2,CARD:6.0,SPIN:6.65,NAME:7.1,MINI:8.4,END:8.8};
const RUNES=[
 [[0,-1,0,1],[0,-1,.7,-.4],[0,0,-.7,.5]],[[-.6,-1,.6,0],[.6,0,-.6,1],[-.6,-1,-.6,1]],
 [[0,-1,.7,0],[.7,0,0,1],[0,1,-.7,0],[-.7,0,0,-1]],[[-.6,-1,-.6,1],[.6,-1,.6,1],[-.6,.3,.6,-.3]],
 [[0,-1,0,1],[-.7,-.5,0,0],[.7,-.5,0,0]],[[-.7,-1,.7,-1],[0,-1,0,1],[0,.1,.7,.7]],
 [[-.6,1,0,-1],[0,-1,.6,1],[-.35,.2,.35,.2]],[[.5,-1,-.5,-.3],[-.5,-.3,.5,.4],[.5,.4,-.5,1]]];

/* cercle magique ; c1 = trait principal, c2 = trait secondaire */
function circle(c1,c2,full){
 const pt=(a,r)=>[Math.cos(a*Math.PI/180)*r,Math.sin(a*Math.PI/180)*r].map(v=>v.toFixed(1));
 const poly=(n,r,a0)=>Array.from({length:n},(_,i)=>pt(a0+i*360/n,r).join(",")).join(" ");
 const glyphs=Array.from({length:20},(_,i)=>`<path transform="rotate(${i*18}) translate(0,-83)" d="${RUNES[i%8].map(l=>`M${l[0]*4} ${l[1]*5.5}L${l[2]*4} ${l[3]*5.5}`).join("")}"/>`).join("");
 return `<svg class="mx-r1" viewBox="-100 -100 200 200" fill="none" stroke-linecap="round"><circle r="94" stroke="${c1}" stroke-width="8" opacity=".25"/><g stroke="${c1}"><circle r="96" stroke-width="1.8"/><circle r="72" stroke-width="1.4"/></g><g stroke="#ffe2b0" stroke-width="1.3">${glyphs}</g></svg>`+
 `<svg class="mx-r2" viewBox="-100 -100 200 200" fill="none" stroke="${c2}" stroke-linejoin="round"><circle r="68" stroke-width=".8" stroke-dasharray="3 3"/><polygon points="${poly(3,68,-90)}" stroke-width="1.6"/><polygon points="${poly(3,68,90)}" stroke-width="1.6"/>${full?`<polygon points="${poly(8,50,0)}" stroke-width="1"/><circle r="40" stroke-width="2.4" stroke="${c1}"/><polygon points="${poly(4,40,0)}"/><polygon points="${poly(4,40,45)}"/><circle r="18" stroke="#ffe2b0" stroke-width="1.5"/>`:""}</svg>`}

const st=document.createElement("style");
st.textContent=`
#ov.mx-on{background:transparent}
#ov.mx-on>.grid,#ov.mx-on>.spot,#ov.mx-on>.bt{visibility:hidden}
#ov.mx-on>.skip{z-index:12;top:calc(14px + env(safe-area-inset-top,0px))}
.mx{--cw:min(54vw,33vh,270px);--ch:calc(var(--cw) * 4 / 3);position:absolute;inset:0;z-index:8;overflow:hidden;color:#fff;font-family:Impact,Haettenschweiler,"Arial Narrow",system-ui,sans-serif;transition:opacity .28s}
.mx.out{opacity:0}
.mx>*{position:absolute}
.mx-bg{inset:0;background:radial-gradient(ellipse at 50% 46%,#3d0a2e 0%,#16041f 50%,#050108 100%);animation:mxBg 3s ease-in both}
@keyframes mxBg{0%{opacity:0}30%{opacity:.6}100%{opacity:.97}}
.mx-pulse{inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,rgba(255,80,40,.4),rgba(140,30,220,.18) 45%,transparent 72%);animation:mxPulse .9s ease-in-out infinite alternate}
@keyframes mxPulse{from{opacity:.25}to{opacity:1}}
.mx-stage,.mx-cam{inset:0}
.mx-stage>*,.mx-cam>*{position:absolute}
.mx-stage{animation:mxZoom ${T.BOOM}s ease-in both,mxQuake .9s ${T.BOOM}s both,mxMini .35s ${T.MINI}s both}
@keyframes mxZoom{0%,30%{scale:1}96%{scale:1.14}100%{scale:1}}
.mx-cam{animation:mxRumble .11s ${T.MANA+.8}s linear ${Math.round((T.BOOM-T.MANA-.8)/.11)}}
@keyframes mxRumble{25%{translate:-3px 2px}50%{translate:3px -2px}75%{translate:-2px -3px}}
@keyframes mxQuake{6%{translate:-26px 18px}13%{translate:24px -22px}21%{translate:-21px -14px}30%{translate:18px 16px}40%{translate:-14px 9px}52%{translate:11px -9px}65%{translate:-7px -4px}80%{translate:4px 3px}}
@keyframes mxMini{20%{translate:-9px 6px}45%{translate:8px -7px}70%{translate:-4px -2px}}
.mx-big{left:50%;top:46%;width:calc(var(--cw) * 2.15);height:calc(var(--cw) * 2.15);margin:calc(var(--cw) * -1.075) 0 0 calc(var(--cw) * -1.075);animation:mxBig 1.1s cubic-bezier(.2,.9,.2,1) both,mxBlaze 1.3s ${T.CAST}s ease-in both;will-change:transform,opacity}
@keyframes mxBig{from{opacity:0;transform:scale(.1) rotate(-200deg)}to{opacity:1;transform:none}}
@keyframes mxBlaze{0%{filter:brightness(1)}100%{filter:brightness(2.4) drop-shadow(0 0 22px #ff8a2a)}}
.mx-big.after{animation:mxAfter .8s ${T.CARD}s both}
@keyframes mxAfter{from{opacity:0;transform:scale(1.8)}to{opacity:.8;transform:none}}
.mx svg{position:absolute;inset:0;width:100%;height:100%}
.mx-r1{animation:mxSpin 18s linear infinite}.mx-r2{animation:mxSpin 11s linear infinite reverse}
@keyframes mxSpin{to{transform:rotate(360deg)}}
.mx-tier{left:50%;width:var(--w);height:var(--w);margin:calc(var(--w) / -2) 0 0 calc(var(--w) / -2);top:var(--y);animation:mxTier .5s var(--d) cubic-bezier(.2,1.3,.4,1) both,mxGone .1s ${T.BOOM}s forwards}
.mx-tier>div{position:absolute;inset:0;transform:rotateX(74deg)}
@keyframes mxTier{from{opacity:0;scale:2.2}to{opacity:1;scale:1}}
@keyframes mxGone{to{opacity:0;visibility:hidden}}
.mx-cv{inset:0;width:100%;height:100%;pointer-events:none}
.mx-slot{left:50%;top:46%;width:var(--cw);height:var(--ch);margin:calc(var(--ch) / -2) 0 0 calc(var(--cw) / -2);perspective:900px}
.mx-in,.mx-3d{position:absolute;inset:0}
.mx-in{animation:mxCard .75s ${T.CARD}s cubic-bezier(.15,.9,.25,1) both}
@keyframes mxCard{0%{opacity:0;transform:scale(.1);filter:brightness(4)}40%{opacity:1}65%{transform:scale(1.14);filter:brightness(1.6)}100%{opacity:1;transform:none;filter:none}}
.mx-3d{animation:mx3d 1.15s ${T.SPIN}s ease-in-out both}
@keyframes mx3d{0%,100%{transform:none}32%{transform:rotateY(-26deg) rotateX(8deg) scale(1.04)}70%{transform:rotateY(18deg) rotateX(-4deg) scale(1.04)}}
.mx-halo{position:absolute;inset:-5px;border-radius:15px;box-shadow:0 0 0 2px #ffd08a,0 0 22px 8px #ff5a14,0 0 64px 22px rgba(230,20,30,.8);animation:mxHalo .8s ease-in-out infinite alternate}
@keyframes mxHalo{from{opacity:.65}to{opacity:1}}
.mx-slot .k{position:absolute;inset:0;width:100%;height:100%;box-sizing:border-box;animation:none!important;font-size:16px;box-shadow:0 0 16px 3px #ff5a14}
.mx-slot .k small{font-size:17px;top:6px;left:9px}
.mx-slot .k span{font-size:16px;font-family:system-ui,sans-serif;padding-bottom:8px}
.mx-slot .k .sp{font-size:18px;top:7px}
.mx-sweep{top:-20%;bottom:-20%;left:0;width:45%;pointer-events:none;background:linear-gradient(90deg,transparent,rgba(190,90,255,.8),#fff,rgba(255,110,60,.8),transparent);transform:translateX(-160%) skewX(-18deg);animation:mxSweep .5s ${T.CAST}s ease-in-out forwards}
@keyframes mxSweep{to{transform:translateX(330%) skewX(-18deg)}}
.mx-word{left:0;right:0;top:46%;translate:0 -50%;text-align:center;white-space:nowrap;font-size:clamp(30px,min(11.5vw,16vh),130px);font-style:italic;line-height:1.2;pointer-events:none;animation:mxWord ${T.BOOM-T.WORD+.12}s ${T.WORD}s both}
.mx-word b{font-weight:400;display:inline-block;padding:0 .15em;background:linear-gradient(180deg,#fff 18%,#ffd23a 45%,#ff5a14 68%,#c4001a);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(3px 4px 0 #4a0030) drop-shadow(0 0 14px #ff5a14) drop-shadow(0 0 30px #9b2bff)}
@keyframes mxWord{0%{opacity:0;transform:scale(3.5) rotate(-12deg)}18%{opacity:1;transform:scale(.92) rotate(-5deg)}28%{transform:scale(1) rotate(-5deg)}85%{opacity:1;transform:scale(1.08) rotate(-5deg)}100%{opacity:0;transform:scale(1.9) rotate(-5deg)}}
.mx-white{inset:0;pointer-events:none;background:#fff;opacity:0;animation:mxWhite .55s ${T.BOOM-.03}s ease-out both}
@keyframes mxWhite{0%{opacity:0}8%,20%{opacity:1}100%{opacity:0}}
.mx-title{left:0;right:0;bottom:calc(54% + var(--ch) / 2 + 12px);text-align:center;white-space:nowrap;pointer-events:none;font-size:clamp(18px,min(6.2vw,4.4vh),38px);letter-spacing:.12em;animation:mxTitle .5s ${T.NAME+.55}s cubic-bezier(.2,1.5,.4,1) both}
.mx-title b{font-weight:400;display:inline-block;padding:2px .7em;border-block:2px solid #ffc04a;background:linear-gradient(90deg,transparent,rgba(190,10,30,.9) 18% 82%,transparent);text-shadow:0 0 10px #ffb02e,0 2px 0 #4a0010}
@keyframes mxTitle{from{opacity:0;transform:scaleX(2.4)}to{opacity:1;transform:none}}
.mx-name{left:0;right:0;top:calc(46% + var(--ch) / 2 + 16px);text-align:center;white-space:nowrap;pointer-events:none;font-size:clamp(34px,min(13vw,8.4vh),80px);line-height:1;letter-spacing:.1em}
.mx-name i{display:inline-block;color:#fff;-webkit-text-stroke:5px #7a0014;paint-order:stroke fill;text-shadow:0 0 12px #ff8a2a,0 0 30px #ff3a10;animation:mxLet .4s cubic-bezier(.2,1.5,.4,1) both}
@keyframes mxLet{from{opacity:0;transform:translateY(-40px) scale(2.4)}to{opacity:1;transform:none}}
.mx .mx-go{left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));translate:-50% 0;min-width:190px;font:800 16px system-ui,sans-serif;background:linear-gradient(90deg,#c4001a,#ff6a14 55%,#8b2bd6);border:1px solid #ffd08a;box-shadow:0 0 18px #ff4a14;animation:mxFade .4s ${T.END}s both}
@keyframes mxFade{from{opacity:0}to{opacity:1}}
.mx.calm .mx-stage,.mx.calm .mx-cam,.mx.calm .mx-3d,.mx.calm .mx-pulse{animation:none}
.mx.calm .mx-sweep{display:none}
.mx.calm .mx-white{filter:opacity(.3);animation-duration:1.2s}
@media(max-height:520px){.mx-title{bottom:calc(54% + var(--ch) / 2 + 3px)}.mx-name{top:calc(46% + var(--ch) / 2 + 4px)}.mx .mx-go{left:auto;right:14px;translate:none;min-width:0}}
`;
document.head.appendChild(st);

/* canvas placé DERRIÈRE la carte : mana, boule d’énergie, éclairs, explosion, flammes */
function startFx(root,cv,slot,calm){
 const g=cv.getContext("2d");if(!g)return;
 const R=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2;
 const small=Math.min(innerWidth,innerHeight)<600,N=n=>Math.round(n*(calm?.4:small?.65:1));
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-clamp(x),3);
 const sprite=(a,b)=>{const s=document.createElement("canvas");s.width=s.height=96;const x=s.getContext("2d"),gr=x.createRadialGradient(48,48,0,48,48,48);gr.addColorStop(0,a);gr.addColorStop(.4,b);gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(0,0,96,96);return s};
 const RED=sprite("rgba(255,170,150,1)","rgba(225,15,40,.65)"),ORA=sprite("rgba(255,250,210,1)","rgba(255,110,10,.75)"),VIO=sprite("rgba(235,200,255,1)","rgba(135,30,235,.65)"),HOT=sprite("#fff","rgba(255,215,110,.85)"),COL=[RED,ORA,VIO];
 let W=0,H=0,cx=0,cy=0,cw=0,ch=0,lw=0,lh=0;
 const size=()=>{const d=Math.min(window.devicePixelRatio||1,small?1.5:2);W=root.clientWidth;H=root.clientHeight;cw=slot.offsetWidth;ch=slot.offsetHeight;cx=W/2;cy=H*.46;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0)};
 const conv=Array.from({length:N(130)},(_,i)=>({a:R(0,TAU),o:Math.random(),v:R(.45,1),r:R(.45,1),s:R(3,9),c:i%3?(i%3==1?RED:VIO):ORA}));
 const fire=Array.from({length:N(90)},(_,i)=>({a:R(0,TAU),d:Math.pow(Math.random(),.6),s:R(.18,.42),w:R(0,.25),c:COL[i%3]}));
 const debris=Array.from({length:N(150)},()=>({a:R(0,TAU),v:R(.25,1),l:R(10,46),w:R(1.5,4),col:["#fff1c0","#ff9a1f","#ff3b30","#b768ff"][Math.random()*4|0]}));
 const flames=Array.from({length:N(70)},(_,i)=>({u:Math.random(),o:Math.random(),v:R(.5,1.1),s:R(.1,.24),c:i%4?(i%2?ORA:RED):RED}));
 const orbit=Array.from({length:N(44)},(_,i)=>({a:R(0,TAU),r:R(.68,1.15),v:R(.7,1.8),y:R(-.55,.55),s:R(4,10),c:i%3==0?VIO:HOT}));
 let bolts=[],nextBolt=T.MANA;
 const dot=(s,x,y,r,al)=>{if(al<=0||r<=0)return;g.globalAlpha=Math.min(1,al);g.drawImage(s,x-r,y-r,r*2,r*2)};
 function jag(a,b,off,out){if(off<5){out.push(b);return}const m=[(a[0]+b[0])/2+R(-off,off),(a[1]+b[1])/2+R(-off,off)];jag(a,m,off/2,out);jag(m,b,off/2,out)}
 function bolt(t,r0,r1,w){const an=R(0,TAU),a=[cx+Math.cos(an)*r0,cy+Math.sin(an)*r0],b=[cx+Math.cos(an+R(-.5,.5))*r1,cy+Math.sin(an+R(-.5,.5))*r1],p=[a];jag(a,b,Math.abs(r1-r0)*.18,p);bolts.push({p,w,born:t,life:.17,red:Math.random()<.4})}
 function drawBolts(t){bolts=bolts.filter(b=>t-b.born<b.life);for(const b of bolts){const al=1-(t-b.born)/b.life;g.beginPath();b.p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));
   [[8,b.red?"rgba(255,20,40,.25)":"rgba(130,30,235,.28)"],[3,b.red?"#ff5a4a":"#b36bff"],[1,"#fff"]].forEach(l=>{g.globalAlpha=al;g.lineWidth=l[0]*b.w;g.strokeStyle=l[1];g.stroke()})}}
 function ring(k,r,width,col){if(k<=0||k>=1)return;g.globalAlpha=1-k;g.beginPath();g.arc(cx,cy,r*ease(k),0,TAU);g.lineWidth=width*(1-k)+2;g.strokeStyle=col;g.stroke();g.lineWidth=2;g.strokeStyle="#fff1d0";g.stroke()}
 const t0=performance.now();
 function frame(now){
  if(!cv.isConnected)return;
  const t=(now-t0)/1000;
  if(root.clientWidth!=lw||root.clientHeight!=lh){size();lw=root.clientWidth;lh=root.clientHeight}
  g.clearRect(0,0,W,H);g.globalCompositeOperation="lighter";g.lineCap="round";
  const far=Math.hypot(W,H)*.6,boom=t-T.BOOM;
  if(boom<0){
   /* mana qui converge */
   for(const p of conv){const k=(t*p.v*(1+t*.12)+p.o)%1,d=(1-k)*far*p.r+cw*.12,a=p.a+k*1.4;
    dot(p.c,cx+Math.cos(a)*d,cy+Math.sin(a)*d,p.s*(1+k),clamp(t/.6)*k);dot(p.c,cx+Math.cos(a-.09)*(d+12),cy+Math.sin(a-.09)*(d+12),p.s*.7,clamp(t/.6)*k*.5)}
   /* boule d’énergie */
   const q=clamp((t-T.MANA)/(T.BOOM-T.MANA));
   if(q>0){const squeeze=1-clamp((t-(T.BOOM-.18))/.18)*.75,r=cw*(.12+.55*q*q)*(1+.07*Math.sin(t*34))*squeeze;
    dot(RED,cx,cy,r*2.6,.5+q*.4);dot(VIO,cx+Math.cos(t*9)*r*.3,cy+Math.sin(t*9)*r*.3,r*1.7,.7);dot(ORA,cx,cy,r*1.6,1);dot(HOT,cx,cy,r*.8,.6+q*.4)}
   if(t>=nextBolt){const n=t>T.CAST?3:1;for(let i=0;i<n;i++)bolt(t,cw*(.1+.4*q),cw*(.7+1.1*q),.7+q);nextBolt=t+(calm?.6:.22-q*.15)}
  }else{
   /* boule de feu géante */
   if(boom<1.9){const k=ease(boom/.55),fade=1-clamp((boom-.55)/1.35);
    dot(ORA,cx,cy,far*1.5*k,fade);dot(HOT,cx,cy,far*.8*k,fade*fade);
    for(const f of fire){const q=ease((boom-f.w*.3)/(.9+f.w)),d=f.d*far*q,r=far*f.s*(.35+q*.8);dot(f.c,cx+Math.cos(f.a)*d,cy+Math.sin(f.a)*d-boom*boom*18,r,fade*.9)}}
   /* ondes de choc */
   ring(boom/.8,far*1.35,34,"rgba(255,120,20,.8)");ring((boom-.18)/.9,far*1.35,24,"rgba(240,20,50,.75)");ring((boom-.4)/1,far*1.35,18,"rgba(150,50,255,.75)");
   /* fragments projetés vers les bords */
   if(boom<1.8)for(const s of debris){const q=ease(boom/1.8),d=far*1.25*s.v*q,c=Math.cos(s.a),n=Math.sin(s.a),x=cx+c*d,y=cy+n*d+q*q*50*s.v;g.globalAlpha=1-boom/1.8;g.beginPath();g.moveTo(x,y);g.lineTo(x-c*s.l*(1-q*.6),y-n*s.l*(1-q*.6));g.lineWidth=s.w;g.strokeStyle=s.col;g.stroke()}
  }
  /* après la révélation : flammes, étincelles en orbite, éclairs violets */
  const on=ease((t-T.CARD)/.7);
  if(on>0){
   dot(RED,cx,cy,cw*(1.55+.08*Math.sin(t*5)),on*.65);
   for(const f of flames){const k=(t*f.v+f.o)%1,u=f.u*3;
    const side=u<1?-1:u<2?1:0,x=side?cx+side*(cw/2+3)+Math.sin(t*5+f.o*30)*7+side*k*10:cx+(u-2.5)*cw*1.05,y=side?cy+ch*.52-((f.u*17)%1)*ch*.85-k*ch*.3:cy+ch*.5-k*ch*.22;
    dot(f.c,x,y,cw*f.s*(1-k*.65),Math.sin(k*Math.PI)*on*.95)}
   for(const p of orbit){const a=p.a+t*p.v,x=cx+Math.cos(a)*cw*p.r,y=cy+p.y*ch+Math.sin(a)*cw*.22;dot(p.c,x,y,p.s*(.7+.3*Math.sin(a)),on*(.55+.45*Math.sin(t*7+p.a*5)))}
   if(t>=nextBolt){bolt(t,cw*.7,cw*R(1.15,1.7),.8);nextBolt=t+R(.5,1.3)*(calm?3:1)}
   /* petit effet d’explosion final */
   const m=t-T.MINI;
   if(m>0&&m<1){ring(m/.7,cw*1.9,20,"rgba(255,90,20,.85)");ring((m-.12)/.7,cw*1.6,12,"rgba(160,50,255,.8)");const q=ease(m);
    for(let i=0;i<debris.length;i+=2){const s=debris[i],d=cw*(.6+1.5*s.v*q);dot(i%4?HOT:ORA,cx+Math.cos(s.a)*d,cy+Math.sin(s.a)*d*1.2,7*(1-q)+2,1-m)}}
  }
  drawBolts(t);
  requestAnimationFrame(frame)}
 requestAnimationFrame(frame)}

/* ---------- sons : remplace msfx (même enregistrement vocal, calé sur la nouvelle explosion) ---------- */
msfx=function(sh){
 window.MGK=(window.MGK||0)+1;const k=window.MGK,st0=performance.now(),at=T.BOOM-VOICE_BOOM;
 tone(55,0,T.BOOM,"sawtooth",.05,130);tone(110,T.MANA,T.BOOM-T.MANA,"sine",.07,880);
 [0,.45,.9].forEach((d,i)=>tone(330+i*110,T.MANA+d,.5,"triangle",.06,660+i*220));
 for(let i=0;i<12;i++)noise(T.MANA+.3+i*.27,.07,.05+i*.012);
 noise(T.CAST,.45,.22);tone(300,T.CAST,.5,"sawtooth",.06,2400);
 noise(T.BOOM,1.8,.55);noise(T.BOOM+.15,1.4,.35);tone(90,T.BOOM,2.8,"sawtooth",.18,22);tone(38,T.BOOM,3,"sine",.3,22);tone(52,T.BOOM,2,"square",.06,20);
 [523,659,784,1047,1319].forEach((f,i)=>tone(f,T.NAME+i*.07,1.1,"triangle",.08));
 noise(T.MINI,.5,.35);tone(70,T.MINI,.7,"sine",.22,30);
 if(sh)for(let i=0;i<8;i++)tone(1800+i*250,T.NAME+.6+i*.07,.2,"sine",.06);
 const go=()=>{if(window.MGK!=k)return;const el=(performance.now()-st0)/1000;
  if(MGB){mplay(Math.max(0,at-el),Math.max(0,el-at))}else{mpre();if(el<at+1.5)setTimeout(go,40)}};go()};

/* ---------- branchement sur render() ---------- */
const prevRender=render;
render=function(res,fake){
 const r=prevRender.call(this,res,fake);
 if(!SKIP&&TAB=="gacha"&&res&&!isW(res)&&isM(res)){try{apply(res,res.find(x=>x.n==NAME))}catch(e){console.error(e)}}
 return r};

function apply(res,c){
 const ov=document.getElementById("ov"),old=ov&&ov.querySelector(":scope > .mgw");if(!old)return;
 old.remove();
 const sk=ov.querySelector(".skip");if(sk)sk.style.setProperty("--k",T.END+"s");
 ov.querySelectorAll(".grid .k.res").forEach(e=>{e.style.animationDelay="0s"});
 const bt=ov.querySelector(".bt");if(bt)bt.style.animationDelay="0s";
 const calm=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
 const name=NAME.toUpperCase().split("").map((l,i)=>`<i style="animation-delay:${(T.NAME+i*.07).toFixed(2)}s">${l}</i>`).join("");
 const tiers=[["14%",1.5,T.MANA],["25%",1.05,T.MANA+.45],["66%",1.25,T.MANA+.9],["77%",1.8,T.MANA+1.35]]
  .map((v,i)=>`<div class="mx-tier" style="--y:${v[0]};--w:calc(var(--cw) * ${v[1]});--d:${v[2]}s"><div>${circle(i%2?"#a845ff":"#ff2a3c",i%2?"#ff5a3c":"#c77dff",false)}</div></div>`).join("");
 const root=document.createElement("div");root.className="mx"+(calm?" calm":"");
 root.innerHTML=`<div class="mx-bg"></div><div class="mx-pulse"></div>
 <div class="mx-stage"><div class="mx-cam">
  <div class="mx-big">${circle("#ff2a3c","#a845ff",true)}</div>${tiers}
  <div class="mx-big after">${circle("#ff5a14","#a845ff",true)}</div>
  <canvas class="mx-cv"></canvas>
  <div class="mx-slot"><div class="mx-in"><div class="mx-3d"><div class="mx-halo"></div>${kard(c,0,"res")}</div></div></div>
 </div></div>
 <div class="mx-sweep"></div>
 <div class="mx-word" aria-hidden="true"><b>EXPLOSION !!!</b></div>
 <div class="mx-white"></div>
 <div class="mx-title"><b>LR – ARCHWIZARD</b></div>
 <div class="mx-name" aria-label="${NAME}">${name}</div>
 <button class="mx-go">${res.length>1?"Voir mes cartes":"Continuer"}</button>`;
 /* le premier grand cercle disparaît à l’explosion ; le second prend sa place avec la carte */
 root.querySelector(".mx-big").animate([{opacity:1},{opacity:0}],{delay:T.BOOM*1000,duration:100,fill:"forwards"});
 ov.classList.add("mx-on");ov.appendChild(root);
 root.querySelector(".mx-go").onclick=()=>{
  sfx("click");
  if(res.length==1)return render();
  window.SPT=Date.now()+350;root.classList.add("out");
  setTimeout(()=>{root.remove();ov.classList.remove("mx-on");if(sk)sk.remove()},290)};
 startFx(root,root.querySelector(".mx-cv"),root.querySelector(".mx-slot"),calm)}
})();
