/* =====================================================================
   Drop spécial de SUNG JIN WOO (LR) — « L’Éveil du Monarque des Ombres »
   Chargé par accounts-ui.js. Ne touche ni aux taux, ni à la pity, ni au tirage :
   il remplace seulement l’ouverture du paquet quand la carte est dans le tirage.
   La carte affichée est la vraie carte du jeu (kard) ; les effets sont dessinés autour.
   Pour régler les temps : modifie l’objet T ci-dessous (en secondes).
   ===================================================================== */
(function(){
"use strict";
const NAME="Sung Jin Woo";
const T={BOLT:.9,CIRC:1.7,CARD:2.8,BOOM:3.1,SPIN:3.45,FINAL:4.7,END:5.4};
["carSoSj","carSoSjs"].forEach(n=>{const i=new Image();i.src="assets/images/"+n+".webp"});

/* ---------- runes inventées (traits dans un carré de -1 à 1) ---------- */
const RUNES=[
 [[0,-1,0,1],[0,-1,.7,-.4],[0,0,-.7,.5]],[[-.6,-1,.6,0],[.6,0,-.6,1],[-.6,-1,-.6,1]],
 [[0,-1,.7,0],[.7,0,0,1],[0,1,-.7,0],[-.7,0,0,-1],[0,-.4,0,.4]],[[-.6,-1,-.6,1],[.6,-1,.6,1],[-.6,.3,.6,-.3]],
 [[0,-1,0,1],[-.7,-.5,0,0],[.7,-.5,0,0]],[[-.7,-1,.7,-1],[0,-1,0,1],[0,.1,.7,.7]],
 [[-.6,1,0,-1],[0,-1,.6,1],[-.35,.2,.35,.2]],[[.5,-1,-.5,-.3],[-.5,-.3,.5,.4],[.5,.4,-.5,1]]];

/* ---------- cercle magique (SVG) ---------- */
function circleSVG(){
 const pt=(a,r)=>[Math.cos(a*Math.PI/180)*r,Math.sin(a*Math.PI/180)*r];
 const poly=(n,r,a0)=>Array.from({length:n},(_,i)=>pt(a0+i*360/n,r).map(v=>v.toFixed(1)).join(",")).join(" ");
 const glyphs=Array.from({length:16},(_,i)=>`<g transform="rotate(${i*22.5}) translate(0,-83)"><path d="${RUNES[i%8].map(l=>`M${l[0]*4} ${l[1]*5.5}L${l[2]*4} ${l[3]*5.5}`).join("")}"/></g>`).join("");
 const outer=`<svg class="sjs-c1" viewBox="-100 -100 200 200" fill="none"><g stroke="#8b3dff" stroke-width="7" opacity=".22"><circle r="95"/><circle r="72"/></g>
 <g stroke="#c79bff" stroke-linecap="round"><circle r="96" stroke-width="1.6"/><circle r="91" stroke-width=".6" stroke-dasharray="2 3"/><circle r="74" stroke-width="1.2"/><g stroke-width="1.3">${glyphs}</g></g></svg>`;
 const inner=`<svg class="sjs-c2" viewBox="-100 -100 200 200" fill="none" stroke="#a86bff" stroke-linejoin="round"><polygon points="${poly(4,72,0)}" stroke-width="1.4"/><polygon points="${poly(4,72,45)}" stroke-width="1.4"/>
 <circle r="51" stroke-width="2.2" stroke="#e2ccff"/><polygon points="${poly(3,51,-90)}"/><polygon points="${poly(3,51,90)}"/><circle r="26" stroke-width=".8" stroke-dasharray="6 3"/>
 ${[0,90,180,270].map(a=>{const p=pt(a,72);return `<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="6" fill="#12032a" stroke="#e2ccff"/>`}).join("")}</svg>`;
 return outer+inner}

/* ---------- styles ---------- */
const st=document.createElement("style");
st.textContent=`
#ov.sj-on{background:transparent}
#ov.sj-on>.grid,#ov.sj-on>.spot,#ov.sj-on>.bt{visibility:hidden}
#ov.sj-on>.skip{z-index:12;top:calc(14px + env(safe-area-inset-top,0px))}
.sjs{--cw:min(54vw,34vh,270px);--ch:calc(var(--cw) * 4 / 3);position:absolute;inset:0;z-index:8;overflow:hidden;color:#fff;font-family:Georgia,"Times New Roman",serif;transition:opacity .28s}
.sjs.out{opacity:0}
.sjs>*{position:absolute}
.sjs-bg{inset:0;background:radial-gradient(ellipse at 50% 46%,#25064c 0%,#0d0220 48%,#030007 100%);animation:sjsBg ${T.CARD}s ease-in both}
@keyframes sjsBg{0%{opacity:0}25%{opacity:.55}100%{opacity:.98}}
.sjs-stage{inset:0}
.sjs-stage>*{position:absolute}
.sjs-aura{left:50%;top:46%;width:calc(var(--cw) * 2.6);height:calc(var(--cw) * 2.6);margin:calc(var(--cw) * -1.3) 0 0 calc(var(--cw) * -1.3);border-radius:50%;background:radial-gradient(circle,rgba(188,130,255,.75) 0%,rgba(112,34,230,.48) 28%,rgba(60,8,140,.18) 50%,transparent 68%);animation:sjsAuraIn 1.8s .25s ease-out both,sjsBreath 1.9s 2.1s ease-in-out infinite alternate;will-change:transform,opacity}
@keyframes sjsAuraIn{from{opacity:0;transform:scale(.1)}to{opacity:1;transform:scale(.9)}}
@keyframes sjsBreath{from{opacity:1;transform:scale(.9)}to{opacity:.72;transform:scale(1.07)}}
.sjs-circle{left:50%;top:46%;width:calc(var(--cw) * 1.85);height:calc(var(--cw) * 1.85);margin:calc(var(--cw) * -.925) 0 0 calc(var(--cw) * -.925);animation:sjsCirc .9s ${T.CIRC}s cubic-bezier(.2,.9,.25,1) both;will-change:transform,opacity}
@keyframes sjsCirc{from{opacity:0;transform:scale(.15) rotate(-140deg)}to{opacity:1;transform:none}}
.sjs-circle svg{position:absolute;inset:0;width:100%;height:100%}
.sjs-c1{animation:sjsSpin 22s linear infinite}.sjs-c2{animation:sjsSpin 15s linear infinite reverse}
@keyframes sjsSpin{to{transform:rotate(360deg)}}
.sjs-slot{left:50%;top:46%;width:var(--cw);height:var(--ch);margin:calc(var(--ch) / -2) 0 0 calc(var(--cw) / -2);perspective:900px}
.sjs-in,.sjs-3d{position:absolute;inset:0}
.sjs-in{animation:sjsCard .75s ${T.CARD}s cubic-bezier(.18,.85,.25,1) both}
@keyframes sjsCard{0%{opacity:0;transform:scale(.2);filter:brightness(3.5)}45%{opacity:1}65%{transform:scale(1.13);filter:brightness(1.7)}100%{opacity:1;transform:scale(1);filter:brightness(1)}}
.sjs-3d{animation:sjs3d 1.2s ${T.SPIN}s ease-in-out both}
@keyframes sjs3d{0%,100%{transform:none}30%{transform:rotateY(-27deg) rotateX(7deg) scale(1.04)}70%{transform:rotateY(19deg) rotateX(-4deg) scale(1.04)}}
.sjs-halo{position:absolute;inset:-5px;border-radius:15px;box-shadow:0 0 0 2px #d6b8ff,0 0 22px 8px #8b3dff,0 0 70px 22px rgba(110,25,235,.75);animation:sjsHalo 1.1s ease-in-out infinite alternate}
@keyframes sjsHalo{from{opacity:.65}to{opacity:1}}
.sjs-slot .k{position:absolute;inset:0;width:100%;height:100%;box-sizing:border-box;animation:none!important;font-size:16px;box-shadow:0 0 18px 3px #6d1ee0}
.sjs-slot .k small{font-size:17px;top:6px;left:9px}
.sjs-slot .k span{font-size:16px;font-family:system-ui,sans-serif;padding-bottom:8px}
.sjs-slot .k .sp{font-size:18px;top:7px}
.sjs-cv{inset:0;width:100%;height:100%;pointer-events:none}
.sjs-flash{inset:0;pointer-events:none;background:radial-gradient(circle at 50% 46%,#fff 0%,#d9b8ff 18%,#8b3dff 46%,rgba(45,0,110,.85) 100%);opacity:0;animation:sjsFlash 1s ${T.CARD-.08}s ease-out both}
@keyframes sjsFlash{0%{opacity:0}12%{opacity:.96}100%{opacity:0}}
.sjs-stage.quake{animation:sjsQuake .6s ${T.BOOM}s both}
@keyframes sjsQuake{15%{transform:translate(-9px,5px)}30%{transform:translate(8px,-7px)}45%{transform:translate(-6px,-4px)}60%{transform:translate(5px,4px)}80%{transform:translate(-2px,2px)}}
.sjs-lr{left:0;right:0;bottom:calc(54% + var(--ch) / 2 + 2px);text-align:center;font:900 italic clamp(46px,min(17vw,10.5vh),92px)/1 Georgia,serif;letter-spacing:.04em;animation:sjsLr .65s ${T.FINAL+.35}s cubic-bezier(.15,1.5,.35,1) both;pointer-events:none}
.sjs-lr b{position:relative;display:inline-block;padding:0 .18em;background:linear-gradient(105deg,#a45cff 0%,#e9d6ff 28%,#fff 36%,#c28cff 46%,#7a22f0 62%,#fff 74%,#a45cff 100%) 0 0/260% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:sjsShine 2.2s linear infinite;filter:drop-shadow(0 0 6px #fff) drop-shadow(0 0 18px #9b4dff) drop-shadow(0 0 36px #7413ff)}
.sjs-lr::before{content:"";position:absolute;left:50%;top:50%;width:320px;height:320px;margin:-160px 0 0 -160px;z-index:-1;background:repeating-conic-gradient(rgba(190,140,255,.55) 0 4deg,transparent 4deg 18deg);-webkit-mask:radial-gradient(circle,#000 0,transparent 62%);mask:radial-gradient(circle,#000 0,transparent 62%);transform:scaleY(.42);opacity:.8;animation:sjsRays 3s ease-in-out infinite alternate}
@keyframes sjsRays{from{opacity:.35;transform:scale(.85,.36)}to{opacity:.85;transform:scale(1.1,.46)}}
@keyframes sjsShine{to{background-position:-260% 0}}
@keyframes sjsLr{from{opacity:0;transform:scale(3.2)}to{opacity:1;transform:none}}
.sjs-name{left:0;right:0;top:calc(46% + var(--ch) / 2 + 20px);text-align:center;white-space:nowrap;font-weight:700;font-size:clamp(22px,min(7.6vw,5vh),44px);letter-spacing:.12em;pointer-events:none}
.sjs-name i{display:inline-block;font-style:normal;text-shadow:0 0 8px #c79bff,0 0 20px #8b3dff,0 0 38px #6a0dff,0 3px 2px #000;animation:sjsLet .5s cubic-bezier(.2,1.4,.4,1) both}
.sjs-name i.sp0{width:.45em}
@keyframes sjsLet{from{opacity:0;transform:translateY(22px) scale(1.8);filter:blur(6px)}to{opacity:1;transform:none;filter:blur(0)}}
.sjs-sub{left:0;right:0;top:calc(46% + var(--ch) / 2 + 20px + clamp(30px,min(10vw,6.5vh),58px));text-align:center;font-size:clamp(11px,3.2vw,15px);font-style:italic;color:#d9c2ff;text-shadow:0 0 8px #7a22f0;animation:sjsFade .6s ${T.FINAL+.9}s both;pointer-events:none}
@keyframes sjsFade{from{opacity:0}to{opacity:1}}
.sjs .sjs-go{left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);min-width:190px;font:700 16px system-ui,sans-serif;background:linear-gradient(90deg,#5b16c9,#9b4dff);border:1px solid #d6b8ff;box-shadow:0 0 18px #7a22f0;animation:sjsFade .4s ${T.END}s both}
.sjs.calm .sjs-flash{animation-duration:1.4s;filter:opacity(.35)}
.sjs.calm .sjs-3d,.sjs.calm .sjs-stage.quake{animation:none}
@media(max-height:520px){.sjs-sub{display:none}.sjs-name{top:calc(46% + var(--ch) / 2 + 6px)}.sjs .sjs-go{left:auto;right:14px;transform:none;min-width:0}}
`;
document.head.appendChild(st);

/* ---------- canvas : éclairs, particules, runes, ombres (jamais par-dessus la carte) ---------- */
function startFx(root,cv,slot,calm){
 const g=cv.getContext("2d");if(!g)return;
 const R=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2;
 const small=Math.min(innerWidth,innerHeight)<600,N=n=>Math.round(n*(calm?.4:small?.65:1));
 const sprite=(c0,c1)=>{const s=document.createElement("canvas");s.width=s.height=64;const x=s.getContext("2d"),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,c0);gr.addColorStop(.35,c1);gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(0,0,64,64);return s};
 const glow=sprite("#fff","rgba(155,77,255,.75)"),dark=sprite("rgba(8,0,18,.95)","rgba(38,6,80,.6)");
 let W=0,H=0,cx=0,cy=0,cw=0,ch=0;
 const size=()=>{const r=root.getBoundingClientRect(),s=slot.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,small?1.5:2);
  W=r.width;H=r.height;cw=slot.offsetWidth;ch=slot.offsetHeight;cx=s.left-r.left+s.width/2;cy=s.top-r.top+s.height/2;
  cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0)};
 size();
 const orbit=Array.from({length:N(90)},()=>({a:R(0,TAU),r:R(.62,1.45),v:R(.6,1.9),y:R(-.5,.5),s:R(3,11),d:R(.5,1.8)}));
 const rise=Array.from({length:N(46)},()=>({o:Math.random(),side:Math.random(),v:R(.35,.8),s:R(8,22)}));
 const shade=Array.from({length:N(34)},()=>({a:R(0,TAU),d:R(.8,2.1),s:R(40,110),w:R(0,1)}));
 const sparks=Array.from({length:N(80)},()=>({a:R(0,TAU),v:R(.35,1),s:R(5,15)}));
 let bolts=[],nextBolt=T.BOLT;
 /* éclair en zigzag : on déplace récursivement le milieu */
 function jag(a,b,off,out){if(off<5){out.push(b);return}const m=[(a[0]+b[0])/2+R(-off,off),(a[1]+b[1])/2+R(-off,off)];jag(a,m,off/2,out);jag(m,b,off/2,out)}
 function bolt(a,b,w,life,t){const p=[a];jag(a,b,Math.hypot(b[0]-a[0],b[1]-a[1])*.16,p);bolts.push({p,w,born:t,life})}
 function spawnBolts(t){
  const final=t>T.FINAL+.5,n=final?1:t>T.BOOM&&t<T.BOOM+.7?5:2;
  for(let i=0;i<n;i++){const an=R(0,TAU),far=Math.max(W,H)*.7;
   if(!final&&Math.random()<.45){const y=R(0,H),dir=Math.random()<.5;bolt([dir?-20:W+20,y],[dir?W+20:-20,y+R(-H*.3,H*.3)],R(.7,1.2),.17,t)}
   else{const r0=cw*.78,r1=final?cw*R(1,1.5):far,p0=[cx+Math.cos(an)*r0,cy+Math.sin(an)*r0*1.15];
    bolt(p0,[cx+Math.cos(an+R(-.4,.4))*r1,cy+Math.sin(an+R(-.4,.4))*r1],final?.7:1.1,final?.14:.2,t)}}
  nextBolt=t+(final?R(.18,.45):t>T.BOOM&&t<T.BOOM+.7?.07:R(.09,.22))*(calm?3:1)}
 function stroke(p,w,al){g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));
  [[w*9,"rgba(110,30,230,.22)"],[w*3.5,"rgba(170,100,255,.7)"],[w*1.2,"#f4eaff"]].forEach(l=>{g.globalAlpha=al;g.lineWidth=l[0];g.strokeStyle=l[1];g.stroke()})}
 const dot=(img,x,y,s,al)=>{g.globalAlpha=Math.max(0,Math.min(1,al));g.drawImage(img,x-s,y-s,s*2,s*2)};
 const ease=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3);
 const t0=performance.now();let lw=0,lh=0;
 function frame(now){
  if(!cv.isConnected)return;
  const t=(now-t0)/1000;
  if(root.clientWidth!=lw||root.clientHeight!=lh){size();lw=root.clientWidth;lh=root.clientHeight}
  g.clearRect(0,0,W,H);g.save();
  /* trou à l’emplacement de la carte : rien n’est jamais dessiné dessus */
  if(t>T.CARD){const k=Math.min(1,(t-T.CARD)/.45),w=(cw+12)*k,h=(ch+12)*k;g.beginPath();g.rect(0,0,W,H);g.rect(cx-w/2,cy-h/2,w,h);g.clip("evenodd")}
  g.lineJoin="round";g.lineCap="round";
  const boom=t-T.BOOM;
  /* ombres de l’explosion */
  if(boom>0)for(const s of shade){const k=ease(boom/(1.1+s.w)),pulse=boom>1.4?Math.sin(t*1.3+s.w*9)*.06:0,d=cw*(.35+s.d*k*.7);
   dot(dark,cx+Math.cos(s.a+t*.12)*d*(1+pulse),cy+Math.sin(s.a+t*.12)*d*1.15,s.s*(.5+k*.7),.8-.35*k)}
  g.globalCompositeOperation="lighter";
  /* particules en orbite */
  const appear=ease((t-.5)/1.1),pull=1-ease((t-T.CIRC)/1.1)*.18+(boom>0?ease(boom/.5)*.18:0);
  for(const p of orbit){const a=p.a+t*p.v*(t<T.CARD?1+t*.4:1.1),rx=cw*p.r*pull*(2-appear),x=cx+Math.cos(a)*rx,y=cy+p.y*ch+Math.sin(a)*rx*.34,
   depth=.65+.35*Math.sin(a);dot(glow,x,y,p.s*depth*p.d*.8,appear*depth);dot(glow,cx+Math.cos(a-.12)*rx,cy+p.y*ch+Math.sin(a-.12)*rx*.34,p.s*depth*.5,appear*.4)}
  /* aura qui monte autour de la carte */
  if(t>T.BOOM)for(const p of rise){const k=(t*p.v+p.o)%1,left=p.side<.5,u=(p.side*4)%1,
   x=u<.6?cx+(left?-1:1)*(cw/2+6+Math.sin(t*3+p.o*20)*6+k*14):cx-cw/2+((u-.6)/.4)*cw,
   y=u<.6?cy+ch/2-k*ch*1.15:(left?cy-ch/2-6-k*60:cy+ch/2+10-k*18);
   dot(glow,x,y,p.s*(1-k*.7),Math.sin(k*Math.PI)*.9*ease(boom/.6))}
  /* gerbe d’étincelles */
  if(boom>0&&boom<1.5)for(const s of sparks){const k=ease(boom/1.5),d=cw*.4+Math.max(W,H)*.65*s.v*k;dot(glow,cx+Math.cos(s.a)*d,cy+Math.sin(s.a)*d,s.s*(1-k*.6),1-boom/1.5)}
  /* ondes de choc */
  for(let i=0;i<3;i++){const k=(boom-i*.16)/.85;if(k<=0||k>=1)continue;g.globalAlpha=1-k;g.beginPath();g.arc(cx,cy,cw*.5+ease(k)*Math.max(W,H)*.62,0,TAU);g.lineWidth=18*(1-k)+2;g.strokeStyle="rgba(139,61,255,.65)";g.stroke();g.lineWidth=2;g.strokeStyle="#f0e2ff";g.stroke()}
  /* runes qui tournent autour de la carte */
  if(boom>0){const k=ease(boom/.8),n=calm?6:10;for(let i=0;i<n;i++){const a=i/n*TAU+t*.45,x=cx+Math.cos(a)*cw*(.2+.72*k),y=cy+Math.sin(a)*ch*(.2+.45*k),s=Math.max(6,cw*.047),al=(.55+.45*Math.sin(t*4+i*1.7))*k;
    dot(glow,x,y,s*2.6,al*.5);g.globalAlpha=al;g.strokeStyle="#ead9ff";g.lineWidth=1.8;g.beginPath();for(const l of RUNES[i%8]){g.moveTo(x+l[0]*s*.75,y+l[1]*s);g.lineTo(x+l[2]*s*.75,y+l[3]*s)}g.stroke()}}
  /* éclairs */
  if(t>=nextBolt)spawnBolts(t);
  bolts=bolts.filter(b=>t-b.born<b.life);
  for(const b of bolts)stroke(b.p,b.w,(1-(t-b.born)/b.life)*(Math.random()*.4+.6));
  g.restore();requestAnimationFrame(frame)}
 requestAnimationFrame(frame)}

/* ---------- sons (coupés par « Passer » comme les autres) ---------- */
function sfxJ(sh){
 tone(46,0,2.9,"sawtooth",.09,92);tone(69,.2,2.5,"sine",.1,138);
 for(let i=0;i<9;i++){const d=T.BOLT+i*.2;noise(d,.09,.06+i*.012);tone(1900-i*90,d,.1,"sawtooth",.025,200)}
 [220,277,330,440].forEach((f,i)=>tone(f,T.CIRC+i*.14,1,"triangle",.05,f*1.5));
 noise(T.CARD,.5,.38);tone(90,T.CARD,1.4,"sawtooth",.16,30);
 noise(T.BOOM,1,.45);tone(55,T.BOOM,2.2,"square",.07,26);tone(41,T.BOOM,2.4,"sine",.2,30);
 [220,330,440,523,659,880].forEach((f,i)=>tone(f,T.FINAL+i*.07,1.5,"triangle",.07));
 tone(1760,T.FINAL+.35,1.4,"sine",.05);
 if(sh)for(let i=0;i<8;i++)tone(1800+i*250,T.FINAL+.5+i*.07,.2,"sine",.05)}

/* ---------- branchement sur render() ---------- */
const prevRender=render;
render=function(res,fake){
 const c=!SKIP&&TAB=="gacha"&&res&&res.find(x=>x.n==NAME);
 /* Wolbach, Megumin et Frieren gardent leur propre animation s’ils sortent dans le même tirage */
 const on=!!c&&!isW(res)&&!isM(res)&&!res.some(x=>x.n=="Frieren");
 const r=prevRender.call(this,res,on?false:fake);
 if(on){try{apply(res,c)}catch(e){console.error(e)}}
 testBtn();return r};

function apply(res,c){
 const ov=document.getElementById("ov");if(!ov||!ov.querySelector(".pk"))return;
 stopSnd();window.MGK=(window.MGK||0)+1;sfxJ(c.sh);
 ov.querySelectorAll(":scope > .pk,:scope > .ff,:scope > .sfl,:scope > .sban").forEach(e=>e.remove());
 const sk=ov.querySelector(".skip");if(sk)sk.style.setProperty("--k",T.END+"s");
 ov.querySelectorAll(".grid .k.res").forEach(e=>{e.style.animationDelay="0s"});
 const bt=ov.querySelector(".bt");if(bt)bt.style.animationDelay="0s";
 const calm=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
 let i=0;const name=NAME.toUpperCase().split("").map(l=>l==" "?'<i class="sp0">&nbsp;</i>':`<i style="animation-delay:${(T.FINAL+(i++)*.06).toFixed(2)}s">${l}</i>`).join("");
 const root=document.createElement("div");root.className="sjs"+(calm?" calm":"");
 root.innerHTML=`<div class="sjs-bg"></div>
 <div class="sjs-stage quake"><div class="sjs-aura"></div><div class="sjs-circle">${circleSVG()}</div>
  <div class="sjs-slot"><div class="sjs-in"><div class="sjs-3d"><div class="sjs-halo"></div>${kard(c,0,"res")}</div></div></div>
  <canvas class="sjs-cv"></canvas></div>
 <div class="sjs-flash"></div>
 <div class="sjs-lr"><b>LR</b></div>
 <div class="sjs-name" aria-label="${NAME}">${name}</div>
 <div class="sjs-sub">${c.sh?"✨ Version shiny ✨ · ":""}Le Monarque des Ombres s’éveille</div>
 <button class="sjs-go">${res.length>1?"Voir mes cartes":"Continuer"}</button>`;
 ov.classList.add("sj-on");ov.appendChild(root);
 root.querySelector(".sjs-go").onclick=()=>{
  sfx("click");
  if(res.length==1)return render();
  window.SPT=Date.now()+350;root.classList.add("out");
  setTimeout(()=>{root.remove();ov.classList.remove("sj-on");if(sk)sk.remove()},290)};
 startFx(root,root.querySelector(".sjs-cv"),root.querySelector(".sjs-slot"),calm)}

/* bouton de test (compte admin uniquement), comme pour Megumin et Frieren */
window.tstJ=function(){if(!ADM())return;sfx("click");FCARD=NAME;summon(1,0)};
function testBtn(){if(TAB!="gacha")return;const t=document.querySelector(".tst");if(t&&!t.querySelector(".tstj")){const b=document.createElement("button");b.className="tstj";b.textContent="🧪 Jin Woo";b.setAttribute("onclick","tstJ()");t.appendChild(b)}}
testBtn();
})();
