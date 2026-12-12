/* =====================================================================
   Drop SECRET de KASANE TETO — « LE CHAOS DE LA REINE UTAULOID »
   Même principe que megumin-summon.js : s’ajoute APRÈS le rendu normal de render(),
   ne touche ni aux taux, ni à la pity, ni au tirage, ni à game.js.
   La carte affichée est la vraie carte du jeu (kard) : son illustration n’est jamais retouchée,
   tous les effets passent derrière ou autour d’elle.
   Réglages : T = temps en secondes (durée totale ≈ 9 s, bouton « Continuer » à T.END).
   Chargé par accounts-ui.js (liste des invocations spéciales), après megumin-summon.js.
   ===================================================================== */
(function(){
"use strict";
const NAME="Kasane Teto",BEAT=.4;
const T={MUS:1.6,DRL:3.4,MRG:4.85,BOOM:5.3,FLASH:5.9,CARD:6.0,SPIN:6.75,NAME:6.9,SUB:7.7,END:8.8};

/* ---------- styles ---------- */
const st=document.createElement("style");
st.textContent=`
#ov.tt-on{background:transparent}
#ov.tt-on>.grid,#ov.tt-on>.spot,#ov.tt-on>.bt{visibility:hidden}
#ov.tt-on>.skip{z-index:12;top:calc(14px + env(safe-area-inset-top,0px))}
.tt{--cw:min(54vw,33vh,270px);--ch:calc(var(--cw) * 4 / 3);position:absolute;inset:0;z-index:8;overflow:hidden;color:#fff;background:#050001;font-family:Impact,Haettenschweiler,"Arial Narrow",system-ui,sans-serif;transition:opacity .28s}
.tt.out{opacity:0}
.tt *{box-sizing:border-box}
.tt>*{position:absolute}
.tt-bg{inset:0;background:radial-gradient(ellipse at 50% 46%,#4d0012 0%,#1d0008 46%,#050001 100%);animation:ttBg 1.6s ease-out both}
@keyframes ttBg{from{opacity:0}to{opacity:1}}
.tt-str{inset:-20%;background:repeating-linear-gradient(115deg,transparent 0 46px,rgba(255,20,60,.07) 46px 52px);animation:ttStr 1.4s linear infinite;opacity:0;animation-name:ttStr,ttStrOn;animation-duration:1.4s,.6s;animation-delay:0s,${T.MUS}s;animation-fill-mode:none,both;animation-iteration-count:infinite,1}
@keyframes ttStr{to{background-position:104px 0}}
@keyframes ttStrOn{to{opacity:1}}
.tt-scan{inset:0;pointer-events:none;background:repeating-linear-gradient(0deg,rgba(0,0,0,.18) 0 1px,transparent 1px 3px);mix-blend-mode:multiply;z-index:9}
.tt-vig{inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,transparent 55%,rgba(0,0,0,.65) 100%);z-index:9}
.tt-stage{inset:0;animation:ttDist 1.6s steps(1) both,ttRumble .09s ${T.DRL}s linear ${Math.round((T.BOOM-T.DRL)/.09)},ttQuake 1s ${T.BOOM}s both}
.tt-stage>*{position:absolute}
@keyframes ttDist{0%{transform:none}8%{transform:skewX(-2deg) scaleX(1.02)}14%{transform:skewX(3deg) scale(.985,1.01)}22%{transform:none}33%{transform:skewX(-4deg) scaleX(1.03)}38%{transform:skewY(1.4deg)}47%{transform:none}58%{transform:skewX(2.5deg) scaleY(1.02)}63%{transform:skewX(-3deg) scaleX(.98)}72%{transform:none}84%{transform:skewX(-1.5deg) scaleX(1.025)}90%{transform:skewY(-1deg)}100%{transform:none}}
@keyframes ttRumble{25%{translate:-4px 3px}50%{translate:4px -3px}75%{translate:-3px -4px}}
@keyframes ttQuake{6%{translate:-24px 17px}13%{translate:22px -20px}21%{translate:-19px -13px}30%{translate:16px 15px}40%{translate:-12px 8px}52%{translate:9px -8px}65%{translate:-6px -3px}80%{translate:3px 3px}}
.tt-bigc{left:50%;top:46%;width:calc(var(--cw) * 2.4);height:calc(var(--cw) * 2.4);margin:calc(var(--cw) * -1.2) 0 0 calc(var(--cw) * -1.2);border-radius:50%;
 background:radial-gradient(circle,#ff2c52 0%,#b3001f 38%,#4a000d 58%,rgba(60,0,10,0) 69%);
 box-shadow:0 0 46px 12px rgba(255,26,70,.55),inset 0 0 60px 14px rgba(255,70,150,.45);
 opacity:0;animation:ttBigIn .5s ${T.MUS}s cubic-bezier(.2,.9,.2,1) both,ttBeat ${BEAT}s ${T.MUS}s ease-out infinite}
@keyframes ttBigIn{from{opacity:0;transform:scale(.1) rotate(-160deg)}to{opacity:.95;transform:none}}
@keyframes ttBeat{0%{scale:1.07}100%{scale:1}}
.tt-bigc.after{animation:ttAfter .7s ${T.BOOM}s cubic-bezier(.2,.9,.2,1) both,ttBeat ${BEAT}s ${T.CARD}s ease-out infinite;box-shadow:0 0 70px 20px rgba(255,26,70,.65),0 0 130px 40px rgba(255,60,160,.35),inset 0 0 70px 16px rgba(255,90,170,.55)}
@keyframes ttAfter{from{opacity:0;transform:scale(2.4)}to{opacity:1;transform:none}}
.tt-bigc svg{position:absolute;inset:0;width:100%;height:100%}
.tt-r1{animation:ttSpin 14s linear infinite}.tt-r2{animation:ttSpin 8s linear infinite reverse}
@keyframes ttSpin{to{transform:rotate(360deg)}}
.tt-cv{inset:0;width:100%;height:100%;pointer-events:none}
.tt-slot{left:50%;top:46%;width:var(--cw);height:var(--ch);margin:calc(var(--ch) / -2) 0 0 calc(var(--cw) / -2);perspective:900px}
.tt-in,.tt-3d{position:absolute;inset:0}
.tt-in{animation:ttCard .75s ${T.CARD}s cubic-bezier(.15,.9,.25,1) both}
@keyframes ttCard{0%{opacity:0;transform:scale(.05);filter:brightness(5) saturate(2)}35%{opacity:1}62%{transform:scale(1.2);filter:brightness(1.7)}100%{opacity:1;transform:none;filter:none}}
.tt-3d{animation:tt3d 1.2s ${T.SPIN}s ease-in-out both}
@keyframes tt3d{0%,100%{transform:none}30%{transform:rotateY(-27deg) rotateX(8deg) scale(1.04)}68%{transform:rotateY(20deg) rotateX(-5deg) scale(1.04)}}
.tt-halo{position:absolute;inset:-5px;border-radius:15px;box-shadow:0 0 0 2px #ff9ac8,0 0 24px 8px #ff1a3c,0 0 70px 24px rgba(255,40,150,.75);animation:ttHalo .4s ease-out infinite alternate}
@keyframes ttHalo{from{opacity:.6}to{opacity:1}}
.tt-gl{position:absolute;inset:-7px;pointer-events:none;opacity:0;animation:ttGl 2.3s ${T.CARD+.9}s steps(1) infinite}
.tt-gl:before,.tt-gl:after{content:"";position:absolute;inset:0;border:3px solid #ff1a3c;border-radius:13px}
.tt-gl:after{border-color:#ff5ac8;translate:6px -3px}
@keyframes ttGl{0%,84%{opacity:0}85%{opacity:1;clip-path:inset(0 0 72% 0);translate:-4px 0}89%{clip-path:inset(42% 0 22% 0);translate:5px 0}93%{clip-path:inset(78% 0 0 0);translate:-6px 0}96%{clip-path:inset(0 62% 0 0);translate:3px 0}98%,100%{opacity:0}}
.tt-slot .k{position:absolute;inset:0;width:100%;height:100%;box-sizing:border-box;animation:none!important;font-size:16px;box-shadow:0 0 16px 3px #ff1a3c}
.tt-slot .k small{font-size:17px;top:6px;left:9px}
.tt-slot .k span{font-size:16px;font-family:system-ui,sans-serif;padding-bottom:8px}
.tt-slot .k .sp{font-size:18px;top:7px}
.tt-edge{inset:0;pointer-events:none;z-index:7}
.tt-edge i{position:absolute;background:#ff1232;box-shadow:0 0 14px 2px #ff1232,0 0 3px #fff;opacity:0;animation:ttEdge 1.9s var(--d) steps(1) both}
@keyframes ttEdge{0%{opacity:0}4%{opacity:1}14%{opacity:0}22%{opacity:1}40%{opacity:.25}46%{opacity:1}78%{opacity:1}86%{opacity:0}100%{opacity:0}}
.tt-flash{inset:0;pointer-events:none;z-index:7;mix-blend-mode:screen;background:radial-gradient(ellipse at 50% 50%,rgba(255,40,70,.85),rgba(255,0,40,.55) 55%,rgba(120,0,20,.3));opacity:0;animation:ttFl 1.7s steps(1) both}
@keyframes ttFl{0%{opacity:0}9%{opacity:.9}12%{opacity:0}27%{opacity:.55}30%{opacity:0}36%{opacity:1}39%{opacity:.2}41%{opacity:0}58%{opacity:.7}61%{opacity:0}73%{opacity:1}75%{opacity:.3}78%{opacity:0}90%{opacity:.8}93%,100%{opacity:0}}
.tt-white{inset:0;pointer-events:none;z-index:8;opacity:0;background:radial-gradient(circle at 50% 46%,#fff 0 28%,#ffb0c4 52%,#ff1a3c 100%);animation:ttWhite .65s ${T.FLASH}s ease-out both}
@keyframes ttWhite{0%{opacity:0}10%,24%{opacity:1}100%{opacity:0}}
.tt-sub{left:0;right:0;bottom:calc(54% + var(--ch) / 2 + 12px);text-align:center;white-space:nowrap;pointer-events:none;font-size:clamp(15px,min(5.2vw,3.9vh),32px);letter-spacing:.13em;animation:ttSub .5s ${T.SUB}s cubic-bezier(.2,1.5,.4,1) both}
.tt-sub b{font-weight:400;display:inline-block;padding:2px .7em;border-block:2px solid #ff9ac8;background:linear-gradient(90deg,transparent,rgba(190,0,40,.92) 16% 84%,transparent);text-shadow:0 0 10px #ff2a6a,0 2px 0 #3a0010}
@keyframes ttSub{from{opacity:0;transform:scaleX(2.6)}to{opacity:1;transform:none}}
.tt-name{left:0;right:0;top:calc(46% + var(--ch) / 2 + 14px);text-align:center;white-space:nowrap;pointer-events:none;font-size:clamp(28px,min(9.6vw,8vh),78px);line-height:1;letter-spacing:.06em;animation:ttNameG 2.4s ${T.NAME+1.2}s steps(1) infinite}
.tt-name i{display:inline-block;font-style:normal;color:#fff;-webkit-text-stroke:5px #8a0020;paint-order:stroke fill;text-shadow:3px 3px 0 #ff2fa0,0 0 14px #ff1a3c,0 0 32px #ff2a6a;animation:ttLet .4s cubic-bezier(.2,1.5,.4,1) both}
@keyframes ttLet{from{opacity:0;transform:translateY(-46px) scale(2.5) skewX(-18deg)}to{opacity:1;transform:none}}
@keyframes ttNameG{0%,90%{transform:none;filter:none}91%{transform:translateX(-7px) skewX(8deg);filter:hue-rotate(-18deg)}94%{transform:translateX(6px) skewX(-6deg)}97%,100%{transform:none;filter:none}}
.tt .tt-go{left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));translate:-50% 0;min-width:190px;z-index:10;font:800 16px system-ui,sans-serif;background:linear-gradient(90deg,#c4001a,#ff2a6a 55%,#ff5ac8);border:1px solid #ffc0da;color:#fff;border-radius:12px;padding:12px 20px;box-shadow:0 0 18px #ff1a5a;animation:ttFade .4s ${T.END}s both}
@keyframes ttFade{from{opacity:0}to{opacity:1}}
.tt.calm .tt-stage,.tt.calm .tt-flash,.tt.calm .tt-gl,.tt.calm .tt-3d,.tt.calm .tt-name{animation:none}
.tt.calm .tt-white{filter:opacity(.3);animation-duration:1.2s}
@media(max-height:520px){.tt-sub{bottom:calc(54% + var(--ch) / 2 + 3px)}.tt-name{top:calc(46% + var(--ch) / 2 + 4px)}.tt .tt-go{left:auto;right:14px;translate:none;min-width:0}}
`;
document.head.appendChild(st);

/* anneaux décoratifs du grand cercle rouge */
function ringSvg(){
 const tk=Array.from({length:60},(_,i)=>`<rect x="-1" y="-98" width="2" height="${i%5?5:10}" transform="rotate(${i*6})"/>`).join("");
 const tri=Array.from({length:6},(_,i)=>`<path d="M-6 -78 L6 -78 L0 -64 Z" transform="rotate(${i*60})"/>`).join("");
 return `<svg class="tt-r1" viewBox="-100 -100 200 200"><g fill="#ffb0c8" opacity=".85">${tk}</g><circle r="94" fill="none" stroke="#ff1a3c" stroke-width="2"/></svg>
 <svg class="tt-r2" viewBox="-100 -100 200 200"><circle r="72" fill="none" stroke="#ff7ab8" stroke-width="1.6" stroke-dasharray="4 5"/><g fill="#ff2a6a" opacity=".9">${tri}</g><circle r="50" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="1 7" stroke-linecap="round"/></svg>`}

/* ---------- canvas : tout ce qui bouge AUTOUR de la carte (derrière elle) ---------- */
function startFx(root,cv,slot,calm){
 const g=cv.getContext("2d");if(!g)return;
 const R=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-clamp(x),3);
 const small=Math.min(innerWidth,innerHeight)<600,N=n=>Math.max(2,Math.round(n*(calm?.4:small?.65:1)));
 const sprite=(a,b)=>{const s=document.createElement("canvas");s.width=s.height=96;const x=s.getContext("2d"),gr=x.createRadialGradient(48,48,0,48,48,48);gr.addColorStop(0,a);gr.addColorStop(.4,b);gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(0,0,96,96);return s};
 const RED=sprite("rgba(255,170,180,1)","rgba(255,20,55,.7)"),PINK=sprite("rgba(255,225,242,1)","rgba(255,50,165,.7)"),WHT=sprite("#fff","rgba(255,190,205,.8)"),SPR=[RED,PINK,WHT,RED];
 let W=0,H=0,cx=0,cy=0,cw=0,ch=0,d=1,lw=0,lh=0;
 const size=()=>{d=Math.min(window.devicePixelRatio||1,small?1.5:2);W=root.clientWidth;H=root.clientHeight;cw=slot.offsetWidth;ch=slot.offsetHeight;cx=W/2;cy=H*.46;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0)};
 const dot=(s,x,y,r,al)=>{if(al<=0||r<=0)return;g.globalAlpha=Math.min(1,al);g.drawImage(s,x-r,y-r,r*2,r*2)};
 const LT=()=>{g.globalCompositeOperation="lighter"},SO=()=>{g.globalCompositeOperation="source-over"};
 const beat=t=>t<T.MUS?0:Math.pow(1-(((t-T.MUS)%BEAT)/BEAT),3);
 const GL="700 {s}px \"Segoe UI Symbol\",\"Noto Sans Symbols2\",\"Apple Symbols\",system-ui,sans-serif";
 function note(ch0,x,y,s,rot,al,fill){g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=al;g.font=GL.replace("{s}",s|0);g.textAlign="center";g.textBaseline="middle";g.lineJoin="round";g.lineWidth=Math.max(2,s*.09);g.strokeStyle="#ff1a3c";g.strokeText(ch0,0,0);g.fillStyle=fill;g.fillText(ch0,0,0);g.restore()}
 function jag(a,b,off,out){if(off<4){out.push(b);return}const m=[(a[0]+b[0])/2+R(-off,off),(a[1]+b[1])/2+R(-off,off)];jag(a,m,off/2,out);jag(m,b,off/2,out)}
 let bolts=[];
 function bolt(t,a,b,w){const p=[a];jag(a,b,Math.hypot(b[0]-a[0],b[1]-a[1])*.17,p);bolts.push({p,w,born:t,life:.18,pink:Math.random()<.5})}
 function edgeBolt(t,w){const e=Math.random()*4|0,u=Math.random(),v=Math.random(),P=[[W*u,0],[W,H*u],[W*u,H],[0,H*u]],Q=[[W*v,H],[0,H*v],[W*v,0],[W,H*v]];bolt(t,P[e],Q[e],w)}
 function centerBolt(t,w){const an=R(0,TAU),far=Math.hypot(W,H)*.62;bolt(t,[cx+Math.cos(an)*cw*.45,cy+Math.sin(an)*ch*.45],[cx+Math.cos(an+R(-.35,.35))*far,cy+Math.sin(an+R(-.35,.35))*far],w)}
 function drawBolts(t){bolts=bolts.filter(b=>t-b.born<b.life);LT();g.lineCap="round";g.lineJoin="round";for(const b of bolts){const al=1-(t-b.born)/b.life;g.beginPath();b.p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));
   [[9,b.pink?"rgba(255,40,160,.3)":"rgba(255,20,50,.32)"],[3.2,b.pink?"#ff7ac8":"#ff4a5a"],[1.1,"#fff"]].forEach(l=>{g.globalAlpha=al;g.lineWidth=l[0]*b.w;g.strokeStyle=l[1];g.stroke()})}}
 /* portées musicales qui défilent (haut et bas) */
 function staff(y,dir,t,al){if(al<=0)return;const sp=Math.max(5,H*.011),gap=W/5;SO();g.globalAlpha=al*.8;g.strokeStyle="#ff1a3c";g.lineWidth=1.4;
  for(let k=0;k<5;k++){g.beginPath();g.moveTo(0,y+k*sp);g.lineTo(W,y+k*sp);g.stroke()}
  for(let i=-1;i<7;i++){const x=((i*gap+t*dir*W*.55)%(W+gap*2)+(W+gap*2))%(W+gap*2)-gap,k=(i*7+3)%6;note("♪♫♬♩"[(i+8)%4],x,y+k*sp*.7,sp*5.2,0,al,(i&1)?"#12000a":"#ff2fa0")}}
 /* digital : fragments qui se désynchronisent */
 let frags=[],nextF=0;
 const FC=["#ff1030","#ff2fa0","#0a0003","#ffffff","#ff5a7a"];
 function drawFrags(t){frags=frags.filter(f=>t-f.born<f.life);SO();for(const f of frags){const al=1-(t-f.born)/f.life;g.globalAlpha=al;g.fillStyle=f.c;g.fillRect(f.x,f.y,f.w,f.h);if(f.c=="#0a0003"){g.strokeStyle="#ff1a3c";g.lineWidth=1.5;g.strokeRect(f.x,f.y,f.w,f.h)}
   g.globalAlpha=al*.65;g.fillStyle="#ff2fa0";g.fillRect(f.x+f.dx,f.y+R(-2,2),f.w,Math.max(2,f.h*.5))}}
 function spawnFrags(t,n){for(let i=0;i<n;i++)frags.push({x:R(-20,W),y:R(0,H),w:R(16,W*.28),h:R(3,20),born:t,life:R(.07,.24),c:FC[Math.random()*FC.length|0],dx:R(-30,30)*(Math.random()<.5?-1:1)})}
 function slices(n,mx){SO();g.globalAlpha=1;for(let i=0;i<n;i++){const y=R(0,H),h=R(5,H*.07),dx=R(-mx,mx);g.drawImage(cv,0,y*d,W*d,h*d,dx,y,W,h)}}
 /* ondes sonores */
 let waves=[],nextWave=T.MUS;
 function drawWave(w,t){const k=(t-w.born)/1.5;if(k>=1)return;const far=Math.hypot(W,H)*.62,r=cw*.5+ease(k)*far,al=1-k;g.beginPath();const n=small?44:72;
  for(let i=0;i<=n;i++){const a=i/n*TAU,rr=r*(1+.035*Math.sin(a*11+t*9+w.born*3)*(1-k)),px=cx+Math.cos(a)*rr,py=cy+Math.sin(a)*rr*.94;i?g.lineTo(px,py):g.moveTo(px,py)}g.closePath();
  if(w.dark){SO();g.globalAlpha=al*.9;g.lineWidth=14*(1-k)+3;g.strokeStyle="#0a0003";g.stroke();g.globalAlpha=al;g.lineWidth=2;g.strokeStyle="#ff1a3c";g.stroke()}
  else{LT();g.globalAlpha=al*.35;g.lineWidth=16*(1-k)+3;g.strokeStyle="#ff1a3c";g.stroke();g.globalAlpha=al;g.lineWidth=2.2;g.strokeStyle="#ff7ac8";g.stroke()}}
 /* égaliseurs latéraux */
 function eq(t){const on=ease((t-(T.MUS+.25))/.7);if(on<=0)return;const sw=Math.min(Math.max(W*.08,30),88),nb=small?6:9,bw=sw/nb,bp=beat(t),seg=Math.max(6,H*.016);SO();
  for(let s=0;s<2;s++)for(let i=0;i<nb;i++){const lv=.25+.75*Math.abs(Math.sin(t*3.3+i*1.7+s*2.1)*Math.sin(t*5.1+i*.83)),h=Math.min(H*.82,(H*.1+H*.42*lv*(.7+.6*bp))*on),x=s?W-sw+i*bw:i*bw;
   for(let y=H;y>H-h;y-=seg){const q=(H-y)/H;g.globalAlpha=.95;g.fillStyle=q>.55?"#ff5ac8":q>.3?"#ff1a3c":"#b3001f";g.fillRect(x+1,y-seg+2,bw-2,seg-2)}
   g.globalAlpha=1;g.fillStyle="#fff";g.fillRect(x+1,H-h-5,bw-2,3)}}
 /* notes en orbite, puis projetées par l’explosion */
 const orbit=Array.from({length:N(22)},(_,i)=>({a:R(0,TAU),r:R(.78,1.55),v:R(2.2,4.4)*(i&1?1:-1),gl:"♪♫♬♩"[i%4],s:R(.17,.3),y:R(-.5,.5),pk:i%3==0}));
 const fly=Array.from({length:N(34)},(_,i)=>({a:R(0,TAU),v:R(.35,1),gl:"♪♫♬♩"[i%4],s:R(.14,.3),rv:R(-9,9),pk:i%2==0}));
 /* spirales-forets */
 function spiral(x,y,Rr,rot,dir,al,w){const n=small?42:62,turns=3.4,gh=small?3:4;let tip=[x,y];
  for(let k=0;k<gh;k++){const a=al*(1-k/gh)*(k?.6:1),rr=rot-dir*k*.2;g.beginPath();
   for(let i=0;i<=n;i++){const u=i/n,ang=rr+dir*u*turns*TAU,rad=Rr*(.05+.95*u),px=x+Math.cos(ang)*rad,py=y+Math.sin(ang)*rad;if(!k&&i==n)tip=[px,py];i?g.lineTo(px,py):g.moveTo(px,py)}
   g.globalAlpha=a*.4;g.lineWidth=w*2.7;g.strokeStyle="#ff1634";g.stroke();g.globalAlpha=a*.9;g.lineWidth=w;g.strokeStyle="#ff4fa6";g.stroke();if(!k){g.globalAlpha=a;g.lineWidth=w*.33;g.strokeStyle="#fff";g.stroke()}}
  return tip}
 let trail=[];
 const debris=Array.from({length:N(130)},()=>({a:R(0,TAU),v:R(.25,1),l:R(10,46),w:R(1.5,4),col:["#fff","#ff1a3c","#ff5ac8","#ff7a8a"][Math.random()*4|0]}));
 const shards=Array.from({length:N(46)},()=>({a:R(0,TAU),v:R(.3,1),w:R(10,46),h:R(3,14),c:FC[Math.random()*FC.length|0],rv:R(-6,6)}));
 const sparks=Array.from({length:N(52)},(_,i)=>({a:R(0,TAU),r:R(.62,1.25),v:R(.5,1.5)*(i&1?1:-1),y:R(-.55,.55),s:R(4,10),c:SPR[i%4]}));
 const fire=Array.from({length:N(80)},(_,i)=>({a:R(0,TAU),d:Math.pow(Math.random(),.6),s:R(.18,.4),w:R(0,.25),c:i%3?PINK:RED}));
 let nextBolt=T.MUS,nextEdge=0,glitchOnce=0;
 const t0=performance.now();
 function frame(now){
  if(!cv.isConnected)return;
  const t=(now-t0)/1000;
  if(root.clientWidth!=lw||root.clientHeight!=lh){size();lw=root.clientWidth;lh=root.clientHeight}
  g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
  const far=Math.hypot(W,H)*.6,boom=t-T.BOOM,card=t-T.CARD;
  /* 1) perturbation du système */
  if(t<T.MUS+.25){if(t>=nextF){spawnFrags(t,calm?1:2+(Math.random()*3|0));nextF=t+.045}}
  else if(boom>-.9&&boom<.8&&t>=nextF){spawnFrags(t,calm?1:3);nextF=t+.05}
  drawFrags(t);
  const sa=clamp((t-.12)/.25)*(1-clamp((t-(T.MUS+1.2))/.8));
  if(sa>0){staff(H*.075,1,t,sa);staff(H*.9,-1,t,sa)}
  /* 2) déchaînement musical */
  if(t>=T.MUS){
   while(t>=nextWave&&nextWave<T.BOOM-.05){waves.push({born:nextWave,dark:(Math.round((nextWave-T.MUS)/BEAT)&1)==1});nextWave+=BEAT*(t>T.DRL?.5:1)}
   if(card>0&&card<T.END&&t>=nextWave){waves.push({born:t,dark:false});nextWave=t+BEAT*2}
   waves=waves.filter(w=>t-w.born<1.5);for(const w of waves)drawWave(w,t);
   eq(t);
   if(t>=nextBolt&&(boom<0||card>.3)){const dense=boom<0?(t<T.DRL?2:1):1;for(let i=0;i<dense;i++)edgeBolt(t,.8+Math.random()*.5);nextBolt=t+(boom<0?(t<T.DRL?.3:.4):R(.55,1.3))*(calm?2.5:1)}
  }
  /* notes en orbite */
  if(t>=T.MUS+.3&&boom<0){const q=clamp((t-(T.MUS+.3))/(T.BOOM-T.MUS-.3)),mg=ease((t-T.MRG)/(T.BOOM-T.MRG)),on=clamp((t-T.MUS-.3)/.4);
   for(const o of orbit){const ang=o.a+o.v*(t-T.MUS)*(1+q*1.2),rr=cw*o.r*(1-mg*.8);for(let k=0;k<3;k++){const aa=ang-o.v*.03*k,x=cx+Math.cos(aa)*rr*1.15,y=cy+o.y*ch*.2*(1-mg)+Math.sin(aa)*rr*.6;note(o.gl,x,y,cw*o.s*(1-k*.12),aa+k*.2,on*(1-k*.3)*(1-mg*.5),o.pk?"#ff5ac8":"#12000a")}}}
  /* 3) tempête de forets */
  if(t>=T.DRL&&boom<0){const q=clamp((t-T.DRL)/(T.MRG-T.DRL)),pre=ease((t-T.DRL)/.5),sq=1-clamp((t-(T.BOOM-.2))/.2)*.7;LT();
   if(t<T.MRG){const ro=Math.min(W*.36,cw*2.3)*(1-ease(q)*.97),om=3.8+q*q*13,ph=(t-T.DRL)*om,Rr=cw*(.8+.5*q)*pre,wd=Math.max(3,cw*.045);
    for(let s=0;s<2;s++){const a=ph+s*Math.PI,x=cx+Math.cos(a)*ro,y=cy+Math.sin(a)*ro*.9,tip=spiral(x,y,Rr,ph*2.3*(s?-1:1),s?-1:1,pre,wd);
     if(!calm||Math.random()<.4)trail.push({x:tip[0],y:tip[1],born:t,life:.5,s:R(10,22),c:Math.random()<.5?RED:PINK});
     trail.push({x:x+R(-8,8),y:y+R(-8,8),born:t,life:.4,s:R(8,16),c:PINK})}}
   else{const m=clamp((t-T.MRG)/(T.BOOM-T.MRG)),Rr=cw*(1.35+.35*m)*sq,ph=(t-T.MRG)*(14+m*10),wd=Math.max(4,cw*.06);
    dot(RED,cx,cy,cw*(1.4+m*.6)*sq,.55+.3*m);dot(PINK,cx,cy,cw*.8*sq,.5*m+.2);
    for(let s=0;s<2;s++){const tip=spiral(cx,cy,Rr,ph*(s?-1:1)+s*Math.PI,s?-1:1,1,wd);trail.push({x:tip[0],y:tip[1],born:t,life:.45,s:R(12,26),c:s?PINK:RED})}
    for(let i=0;i<3;i++){const a=R(0,TAU);trail.push({x:cx+Math.cos(a)*Rr*.9,y:cy+Math.sin(a)*Rr*.9,born:t,life:.35,s:R(8,16),c:WHT})}}
   trail=trail.filter(p=>t-p.born<p.life);for(const p of trail){const k=(t-p.born)/p.life;dot(p.c,p.x,p.y,p.s*(1-k*.6),(1-k)*.9)}}
  else if(boom>=0)trail.length=0;
  /* 4) explosion du chaos */
  if(boom>=0){LT();
   if(boom<1.9){const k=ease(boom/.55),fade=1-clamp((boom-.55)/1.35);dot(RED,cx,cy,far*1.5*k,fade);dot(PINK,cx,cy,far*1.05*k,fade*fade);dot(WHT,cx,cy,far*.55*k,fade*fade*.9);
    for(const f of fire){const q=ease((boom-f.w*.3)/(.9+f.w)),dd=f.d*far*q,r=far*f.s*(.35+q*.8);dot(f.c,cx+Math.cos(f.a)*dd,cy+Math.sin(f.a)*dd-boom*boom*14,r,fade*.9)}}
   for(const [dl,wd,col] of [[0,34,"rgba(255,30,70,.85)"],[.16,24,"rgba(255,90,190,.8)"],[.34,16,"rgba(255,255,255,.7)"]]){const k=(boom-dl)/.95;if(k>0&&k<1){g.globalAlpha=1-k;g.beginPath();g.arc(cx,cy,far*1.35*ease(k),0,TAU);g.lineWidth=wd*(1-k)+2;g.strokeStyle=col;g.stroke()}}
   if(boom<1.8){const q=ease(boom/1.8);for(const s of debris){const dd=far*1.25*s.v*q,c=Math.cos(s.a),n=Math.sin(s.a),x=cx+c*dd,y=cy+n*dd+q*q*50*s.v;g.globalAlpha=1-boom/1.8;g.beginPath();g.moveTo(x,y);g.lineTo(x-c*s.l*(1-q*.6),y-n*s.l*(1-q*.6));g.lineWidth=s.w;g.strokeStyle=s.col;g.stroke()}}
   if(boom<1.5){SO();const q=ease(boom/1.5),al=1-boom/1.5;
    for(const s of shards){const dd=far*1.2*s.v*q,x=cx+Math.cos(s.a)*dd,y=cy+Math.sin(s.a)*dd;g.save();g.translate(x,y);g.rotate(s.rv*boom);g.globalAlpha=al;g.fillStyle=s.c;g.fillRect(-s.w/2,-s.h/2,s.w,s.h);g.globalAlpha=al*.6;g.fillStyle="#ff2fa0";g.fillRect(-s.w/2+7,-s.h/2+2,s.w,s.h);g.restore()}
    for(const f of fly){const dd=far*1.15*f.v*q;note(f.gl,cx+Math.cos(f.a)*dd,cy+Math.sin(f.a)*dd,cw*f.s*(1+q*.6),f.rv*boom,al,f.pk?"#ff5ac8":"#12000a")}}
   if(!glitchOnce&&boom>.02){glitchOnce=1;for(let i=0;i<(calm?3:10);i++)centerBolt(t+i*.012,1.4)}
   if(boom<.85&&Math.random()<.35&&!calm)centerBolt(t,1.1)}
  /* 5) après la révélation : aura, particules, spirales décoratives, éclairs */
  const on=ease(card/.7);
  if(on>0&&t<T.END+30){LT();
   dot(RED,cx,cy,cw*(1.6+.08*Math.sin(t*6)),on*.7);dot(PINK,cx,cy,cw*1.15,on*.32*(.7+.3*beat(t)+.3));
   const so=on*.6,wd=Math.max(3,cw*.035);
   for(let s=0;s<2;s++){const sgn=s?-1:1,x=cx+sgn*cw*.98,y=cy-ch*.1,tip=spiral(x,y,cw*.52,t*(2.4+beat(t))*sgn,sgn,so,wd);if(Math.random()<.3)trail.push({x:tip[0],y:tip[1],born:t,life:.5,s:R(8,16),c:s?PINK:RED})}
   if(boom>=0){trail=trail.filter(p=>t-p.born<p.life);for(const p of trail){const k=(t-p.born)/p.life;dot(p.c,p.x,p.y,p.s*(1-k*.6),(1-k)*.8)}}
   for(const p of sparks){const a=p.a+t*p.v,x=cx+Math.cos(a)*cw*p.r,y=cy+p.y*ch+Math.sin(a)*cw*.2;dot(p.c,x,y,p.s*(.75+.25*Math.sin(a+t*3)),on*(.55+.45*Math.sin(t*8+p.a*5)))}
   const m=t-(T.CARD+.15);if(m>0&&m<1.1){const k=m/1.1;g.globalAlpha=(1-k)*.9;g.beginPath();g.arc(cx,cy,cw*(.6+1.9*ease(k)),0,TAU);g.lineWidth=14*(1-k)+2;g.strokeStyle="#ff2a6a";g.stroke()}}
  drawBolts(t);
  /* glitchs écran : perturbation + explosion */
  if(!calm&&((t<T.MUS+.1&&Math.random()<.4)||(boom>0&&boom<.9&&Math.random()<.6)||(card>0&&card<.35&&Math.random()<.4)))slices(2+(Math.random()*4|0),boom>0?60:34);
  g.globalAlpha=1;g.globalCompositeOperation="source-over";
  requestAnimationFrame(frame)}
 requestAnimationFrame(frame)}

/* ---------- sons (remplacent le son SEC par défaut) ---------- */
function tsfx(sh){
 const P=[523,622,784,932,1047];
 /* 1 · perturbation */
 tone(62,0,T.MUS,"sawtooth",.05,110);
 for(let i=0;i<16;i++){const x=i*.1+Math.random()*.04;tone(220+Math.random()*1700,x,.05,"square",.045);if(i%3==0)noise(x,.05,.09)}
 noise(T.MUS-.25,.3,.2);tone(200,T.MUS-.3,.3,"sawtooth",.07,1800);
 /* 2 · déchaînement musical */
 for(let b=0;b<Math.round((T.DRL-T.MUS)/BEAT);b++){const x=T.MUS+b*BEAT;tone(160,x,.2,"sine",.34,42);noise(x+BEAT/2,.04,.1);tone(55*(b%4==2?1.19:1),x,.34,"sawtooth",.06,50);tone(P[b%5],x+.1,.14,"square",.035);if(b&1)noise(x,.1,.1)}
 /* 3 · tempête de forets : arpège qui monte + kicks doublés */
 for(let i=0;i<19;i++){const x=T.DRL+i*.1,f=P[i%5]*(1+Math.floor(i/5)*.5);tone(f,x,.09,"sawtooth",.05,f*1.4)}
 for(let b=0;b<Math.round((T.BOOM-T.DRL)/.2);b++){const x=T.DRL+b*(b<8?.4:.2);if(x<T.BOOM-.05)tone(160,x,.17,"sine",.3,42)}
 noise(T.DRL,.5,.12);noise(T.MRG,.45,.16);tone(160,T.MRG-.3,T.BOOM-T.MRG+.3,"sawtooth",.08,3400);
 /* 4 · explosion */
 noise(T.BOOM,1.8,.55);noise(T.BOOM+.12,1.3,.32);tone(95,T.BOOM,2.4,"sawtooth",.2,22);tone(40,T.BOOM,2.8,"sine",.34,20);tone(60,T.BOOM,1.6,"square",.06,24);
 for(let i=0;i<9;i++){const x=T.BOOM+.05+i*.06;tone(300+Math.random()*1500,x,.05,"square",.05);noise(x,.04,.1)}
 noise(T.FLASH,.5,.3);tone(140,T.FLASH-.1,.6,"sine",.3,36);
 /* 5 · révélation : accord puissant + étincelles, puis pulsation douce jusqu’à la fin */
 [262,330,392,523].forEach((f,i)=>tone(f,T.CARD+i*.02,1.7,"sawtooth",.045));
 [1568,1976,2349,3136].forEach((f,i)=>tone(f,T.CARD+.1+i*.07,.6,"triangle",.05));
 for(let b=0;b<6;b++)tone(150,T.CARD+.6+b*BEAT,.18,"sine",.14,45);
 "KASANE TETO".split("").forEach((l,i)=>{if(l!=" ")tone(780+i*70,T.NAME+i*.07,.16,"square",.04)});
 tone(1175,T.SUB,.4,"triangle",.07);tone(1568,T.SUB+.08,.5,"triangle",.06);
 if(sh)for(let i=0;i<8;i++)tone(1800+i*250,T.SUB+.3+i*.07,.2,"sine",.06)}

/* ---------- branchement sur render() : s’applique après le rendu normal ---------- */
const prevRender=render;
render=function(res,fake){
 const r=prevRender.call(this,res,fake);
 if(!SKIP&&TAB=="gacha"&&res&&!isW(res)&&!isM(res)&&res.some(x=>x.n==NAME)){try{apply(res,res.find(x=>x.n==NAME))}catch(e){console.error(e)}}
 return r};

function apply(res,c){
 const ov=document.getElementById("ov");if(!ov)return;
 if([...ov.classList].some(x=>/-on$/.test(x)))return;      /* une autre animation spéciale est déjà en cours */
 ov.querySelectorAll(":scope > .pk,:scope > .ff,:scope > .sfl,:scope > .sban").forEach(e=>e.remove());
 const sk=ov.querySelector(".skip");if(sk)sk.style.setProperty("--k",T.END+"s");
 ov.querySelectorAll(".grid .k.res").forEach(e=>{e.style.animationDelay="0s"});
 const bt=ov.querySelector(".bt");if(bt)bt.style.animationDelay="0s";
 try{stopSnd()}catch(e){}tsfx(!!c.sh);
 const calm=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
 const name="KASANE TETO".split("").map((l,i)=>l==" "?`<i style="width:.35em;animation:none"></i>`:`<i style="animation-delay:${(T.NAME+i*.07).toFixed(2)}s">${l}</i>`).join("");
 const edges=[["left:0;top:0;height:4px;width:72%",.1],["right:0;top:11px;height:2px;width:44%",.22],["right:0;bottom:0;height:4px;width:63%",.05],["left:0;bottom:12px;height:2px;width:38%",.3],["left:0;top:0;width:4px;height:58%",.16],["right:0;bottom:0;width:4px;height:66%",.08],["left:11px;bottom:0;width:2px;height:34%",.27],["right:12px;top:0;width:2px;height:40%",.12]]
  .map(e=>`<i style="${e[0]};--d:${e[1]}s"></i>`).join("");
 const root=document.createElement("div");root.className="tt"+(calm?" calm":"");
 root.innerHTML=`<div class="tt-bg"></div><div class="tt-str"></div>
 <div class="tt-stage">
  <div class="tt-bigc">${ringSvg()}</div>
  <div class="tt-bigc after">${ringSvg()}</div>
  <canvas class="tt-cv"></canvas>
  <div class="tt-slot"><div class="tt-in"><div class="tt-3d"><div class="tt-halo"></div>${kard(c,0,"res")}<div class="tt-gl"></div></div></div></div>
 </div>
 <div class="tt-edge">${edges}</div><div class="tt-flash"></div><div class="tt-white"></div>
 <div class="tt-scan"></div><div class="tt-vig"></div>
 <div class="tt-sub"><b>SECRET – UTAU QUEEN</b></div>
 <div class="tt-name" aria-label="Kasane Teto">${name}</div>
 <button class="tt-go">${res.length>1?"Voir mes cartes":"Continuer"}</button>`;
 /* le premier cercle disparaît à l’explosion ; le second (plus grand, plus lumineux) le remplace derrière la carte */
 root.querySelector(".tt-bigc").animate([{opacity:.95},{opacity:0}],{delay:T.BOOM*1000,duration:100,fill:"forwards"});
 ov.classList.add("tt-on");ov.appendChild(root);
 root.querySelector(".tt-go").onclick=()=>{
  sfx("click");
  if(res.length==1)return render();
  window.SPT=Date.now()+350;root.classList.add("out");
  setTimeout(()=>{root.remove();ov.classList.remove("tt-on");if(sk)sk.remove()},290)};
 startFx(root,root.querySelector(".tt-cv"),root.querySelector(".tt-slot"),calm)}
})();
