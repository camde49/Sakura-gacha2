/* =====================================================================
   Drop spécial de BERU (SECRET) — « Le Roi des Fourmis »
   Chargé par accounts-ui.js. Ne touche ni aux taux, ni à la pity, ni au tirage.
   La carte affichée est la vraie carte du jeu (kard) ; tous les effets passent derrière ou à côté.
   Pour régler les temps : modifie l’objet T ci-dessous (en secondes).
   ===================================================================== */
(function(){
"use strict";
const NAME="Beru";
const T={CRACK:.7,WARP:1.9,CARD:2.5,BOOM:2.65,CLAW:3.05,SPIN:3.45,REVEAL:4.35,END:5.7};
["carSoBe","carSoBes"].forEach(n=>{const i=new Image();i.src="assets/images/"+n+".webp"});

/* trois griffures effilées */
const CLAW=`<svg viewBox="0 0 100 200" preserveAspectRatio="none"><g fill="#fff4f4" stroke="#ff1633" stroke-width="2.5" stroke-linejoin="round"><path d="M8 4Q38 78 56 186Q22 90 8 4Z"/><path d="M36 0Q72 82 82 198Q50 96 36 0Z"/><path d="M66 12Q92 74 98 164Q76 88 66 12Z"/></g></svg>`;

const st=document.createElement("style");
st.textContent=`
#ov.br-on{background:transparent}
#ov.br-on>.grid,#ov.br-on>.spot,#ov.br-on>.bt{visibility:hidden}
#ov.br-on>.skip{z-index:12;top:calc(14px + env(safe-area-inset-top,0px))}
.brs{--cw:min(54vw,34vh,270px);--ch:calc(var(--cw) * 4 / 3);position:absolute;inset:0;z-index:8;overflow:hidden;color:#fff;font-family:Impact,Haettenschweiler,"Arial Narrow",system-ui,sans-serif;transition:opacity .28s}
.brs.out{opacity:0}
.brs>*{position:absolute}
.brs-bg{inset:0;background:radial-gradient(ellipse at 50% 46%,#3a0009 0%,#170004 52%,#030001 100%);animation:brsBg 2s ease-in both}
@keyframes brsBg{0%{opacity:0}35%{opacity:.6}100%{opacity:.98}}
.brs-beat{inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,transparent 38%,rgba(190,0,30,.55) 100%);animation:brsBeat 1.3s ease-out infinite}
@keyframes brsBeat{0%,45%,100%{opacity:.35}8%{opacity:1}18%{opacity:.5}26%{opacity:.85}}
.brs-stage{inset:0}
.brs-stage>*{position:absolute}
.brs-cv{inset:0;width:100%;height:100%;pointer-events:none}
.brs-claw{width:min(30vw,230px);height:56vh;pointer-events:none;opacity:0;filter:drop-shadow(0 0 7px #ff1633) drop-shadow(0 0 20px #8c00c8)}
.brs-claw svg{display:block;width:100%;height:100%}
.brs-claw.l{left:0;top:16%}.brs-claw.r{right:0;top:30%;scale:-1 1}
.brs-claw.go{animation:brsClaw .62s cubic-bezier(.1,.8,.2,1)}
@keyframes brsClaw{0%{opacity:1;clip-path:inset(0 0 100% 0)}28%{opacity:1;clip-path:inset(0 0 0 0)}60%{opacity:1;clip-path:inset(0 0 0 0)}100%{opacity:0;clip-path:inset(75% 0 0 0)}}
.brs-slot{left:50%;top:46%;width:var(--cw);height:var(--ch);margin:calc(var(--ch) / -2) 0 0 calc(var(--cw) / -2);perspective:850px}
.brs-in,.brs-3d{position:absolute;inset:0}
.brs-in{animation:brsSlam .42s ${T.CARD}s cubic-bezier(.5,0,.85,.4) both}
@keyframes brsSlam{0%{opacity:0;transform:scale(3.4) rotate(-9deg)}35%{opacity:1}74%{transform:scale(.9) rotate(2deg)}88%{transform:scale(1.07)}100%{opacity:1;transform:none}}
.brs-3d{animation:brs3d .85s ${T.SPIN}s cubic-bezier(.6,0,.3,1) both}
@keyframes brs3d{0%,100%{transform:none}35%{transform:rotateY(32deg) rotateZ(-3deg) scale(1.05)}72%{transform:rotateY(-24deg) rotateZ(2deg) scale(1.08)}}
.brs-halo{position:absolute;inset:-4px;border-radius:12px;box-shadow:0 0 0 2px #ff2947,0 0 20px 7px #ff0f30,0 0 52px 18px rgba(130,0,200,.85);animation:brsHalo .65s ease-in-out infinite alternate}
@keyframes brsHalo{from{opacity:.6}to{opacity:1}}
.brs-slot .k{position:absolute;inset:0;width:100%;height:100%;box-sizing:border-box;animation:brsLight ${T.REVEAL+.5}s linear both!important;font-size:16px;color:#fff;box-shadow:0 0 14px 2px #ff1633}
@keyframes brsLight{0%,${Math.round(T.REVEAL/(T.REVEAL+.5)*100)}%{filter:brightness(.3) sepia(.7) hue-rotate(-35deg) saturate(2.6)}${Math.round((T.REVEAL+.12)/(T.REVEAL+.5)*100)}%{filter:brightness(2.6)}100%{filter:none}}
.brs-slot .k small{font-size:16px;top:6px;left:8px;color:#fff}
.brs-slot .k span{font-size:16px;font-family:system-ui,sans-serif;padding-bottom:8px}
.brs-slot .k .sp{font-size:18px;top:7px}
.brs-warp{left:-10%;width:120%;top:0;height:26%;pointer-events:none;opacity:0;-webkit-backdrop-filter:hue-rotate(140deg) contrast(2.2) blur(2px);backdrop-filter:hue-rotate(140deg) contrast(2.2) blur(2px);background:repeating-linear-gradient(0deg,rgba(255,20,50,.5) 0 2px,transparent 2px 9px,rgba(150,0,220,.45) 9px 11px,transparent 11px 20px);animation:brsWarp .55s ${T.WARP}s ease-in-out both}
@keyframes brsWarp{0%{opacity:0;transform:translateY(-100%) skewY(-4deg)}12%{opacity:1}50%{transform:translateY(150%) skewY(5deg)}88%{opacity:1}100%{opacity:0;transform:translateY(390%) skewY(-3deg)}}
.brs-flash{inset:0;pointer-events:none;opacity:0}
.brs-flash.f1{background:radial-gradient(circle at 50% 46%,#ff9a9a 0%,#ff1233 35%,#5a0010 100%);animation:brsFl .65s ${T.WARP+.12}s ease-out both}
.brs-flash.f2{background:radial-gradient(circle at 50% 46%,#fff 0%,#ffd0d6 20%,#ff1c3c 52%,#4b0079 100%);animation:brsFl .9s ${T.REVEAL}s ease-out both}
@keyframes brsFl{0%{opacity:0}13%{opacity:.95}100%{opacity:0}}
.brs-stage.quake{animation:brsGlitch .55s ${T.WARP}s steps(2) both,brsQuake .6s ${T.CARD+.3}s both,brsQuake2 .45s ${T.REVEAL}s both}
@keyframes brsGlitch{20%{transform:translateX(-22px) skewX(7deg)}40%{transform:translateX(18px) skewX(-9deg) scaleY(1.03)}60%{transform:translate(-9px,7px) skewX(4deg)}80%{transform:translateX(12px) skewX(-3deg)}}
@keyframes brsQuake{10%{transform:translate(-20px,14px) rotate(-1.6deg)}22%{transform:translate(18px,-16px) rotate(1.4deg)}36%{transform:translate(-15px,-9px) rotate(-1deg)}52%{transform:translate(11px,10px) rotate(.8deg)}70%{transform:translate(-6px,4px)}86%{transform:translate(3px,-2px)}}
@keyframes brsQuake2{20%{transform:translate(-11px,7px)}45%{transform:translate(10px,-8px)}70%{transform:translate(-5px,-3px)}}
.brs-secret{left:0;right:0;bottom:calc(54% + var(--ch) / 2 + 14px);text-align:center;pointer-events:none;animation:brsIn .01s ${T.REVEAL+.65}s both}
.brs-secret b{position:relative;display:inline-block;padding:3px .55em;font-weight:400;font-size:clamp(28px,min(10vw,6.4vh),58px);line-height:1.1;letter-spacing:.34em;text-indent:.34em;white-space:nowrap;background:#050001;border:2px solid #ff1633;clip-path:polygon(5% 0,100% 0,95% 100%,0 100%);text-shadow:-3px 0 #ff1633,3px 0 #8d2bff;animation:brsTear 2.4s ${T.REVEAL+1.4}s steps(1) infinite}
.brs-secret b::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(0deg,transparent 0 3px,rgba(255,22,51,.22) 3px 4px);pointer-events:none}
.brs-secret s{position:absolute;inset:0;background:#e0001f;animation:brsBar .5s ${T.REVEAL+.65}s cubic-bezier(.7,0,.2,1) both;text-decoration:none}
@keyframes brsBar{0%{clip-path:inset(0 100% 0 0)}40%,55%{clip-path:inset(0 0 0 0)}100%{clip-path:inset(0 0 0 100%)}}
@keyframes brsTear{0%,100%{transform:none;text-shadow:-3px 0 #ff1633,3px 0 #8d2bff}88%{transform:translateX(-6px) skewX(14deg);text-shadow:-9px 0 #ff1633,9px 0 #8d2bff}92%{transform:translateX(5px) skewX(-10deg);text-shadow:7px 0 #ff1633,-7px 0 #8d2bff}96%{transform:none}}
.brs-name{left:0;right:0;top:calc(46% + var(--ch) / 2 + 14px);text-align:center;white-space:nowrap;font-size:clamp(46px,min(19vw,10.5vh),100px);line-height:1;letter-spacing:.16em;text-indent:.16em;pointer-events:none}
.brs-name i{display:inline-block;font-style:italic;color:#fff;-webkit-text-stroke:2px #3a0008;paint-order:stroke fill;text-shadow:0 0 10px #ff1633,0 0 28px #ff0026,5px 5px 0 #6d00a8;animation:brsLet .3s cubic-bezier(.6,0,.9,.5) both}
@keyframes brsLet{0%{opacity:0;transform:scale(4) rotate(-14deg)}60%{opacity:1}80%{transform:scale(.88) rotate(3deg)}100%{opacity:1;transform:none}}
@keyframes brsIn{from{opacity:0}to{opacity:1}}
.brs .brs-go{left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);min-width:190px;border-radius:0;clip-path:polygon(8% 0,100% 0,92% 100%,0 100%);font:800 16px system-ui,sans-serif;background:linear-gradient(90deg,#a30018,#ff1633 55%,#6d00a8);animation:brsIn .4s ${T.END}s both}
.brs .brs-go:focus-visible{outline:none;filter:brightness(1.5)}
.brs.calm .brs-stage.quake,.brs.calm .brs-3d,.brs.calm .brs-secret b,.brs.calm .brs-beat{animation:none}
.brs.calm .brs-warp{display:none}
.brs.calm .brs-flash{filter:opacity(.3)}
@media(max-height:520px){.brs-name{top:calc(46% + var(--ch) / 2 + 2px)}.brs-secret{bottom:calc(54% + var(--ch) / 2 + 4px)}.brs .brs-go{left:auto;right:14px;transform:none;min-width:0}}
`;
document.head.appendChild(st);

/* ---------- canvas (placé DERRIÈRE la carte) : fissures, braises, explosion, aura, étincelles ---------- */
function startFx(root,cv,slot,calm){
 const g=cv.getContext("2d");if(!g)return;
 const R=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2;
 const small=Math.min(innerWidth,innerHeight)<600,N=n=>Math.round(n*(calm?.4:small?.65:1));
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-clamp(x),3);
 let W=0,H=0,cx=0,cy=0,cw=0,ch=0,cracks=[];
 /* fissures : partent des bords, en zigzag anguleux, avec des branches */
 function crack(x,y,an,len,w,start){const p=[[x,y]];const n=7;
  for(let i=1;i<=n;i++){const a=an+R(-.75,.75),l=len/n*R(.7,1.35);x+=Math.cos(a)*l;y+=Math.sin(a)*l;p.push([x,y]);
   if(w>1.2&&i>1&&i<n&&Math.random()<.38)crack(x,y,a+(Math.random()<.5?-1:1)*R(.6,1.2),len*R(.25,.45),w*.55,start+i*.09)}
  cracks.push({p,w,start})}
 function makeCracks(){cracks=[];const m=Math.min(W,H),n=small?10:14;
  for(let i=0;i<n;i++){const side=i%4,u=(Math.floor(i/4)+R(.15,.85))/Math.ceil(n/4),
   x=side==0?u*W:side==1?W:side==2?(1-u)*W:0,y=side==0?0:side==1?u*H:side==2?H:(1-u)*H;
   crack(x,y,Math.atan2(H*.46-y,W/2-x)+R(-.45,.45),m*R(.22,.46),R(1.4,2.6),T.CRACK+R(0,.8))}}
 const size=()=>{const r=root.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,small?1.5:2);
  W=r.width;H=r.height;cw=slot.offsetWidth;ch=slot.offsetHeight;cx=W/2;cy=H*.46;
  cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);makeCracks()};
 const embers=Array.from({length:N(80)},()=>({x:Math.random(),o:Math.random(),v:R(.07,.22),s:R(1.2,3.6),w:R(0,TAU)}));
 const motes=Array.from({length:N(40)},()=>({a:R(0,TAU),r:R(.65,1.35),v:R(-.9,.9),s:R(3,9)}));
 const sparks=Array.from({length:N(46)},()=>({a:R(0,TAU),o:Math.random(),v:R(.5,1.3),l:R(8,24)}));
 const shards=Array.from({length:N(70)},()=>({a:R(0,TAU),v:R(.3,1),s:R(6,20),rt:R(-9,9)}));
 const spikes=Array.from({length:22},(_,i)=>({a:i/22*TAU+R(-.1,.1),l:R(.6,1.25),w:R(.035,.1),c:i%3==0}));
 let lw=0,lh=0;const t0=performance.now();
 function line(p,k,w,col){const f=k*(p.length-1),n=Math.floor(f);g.beginPath();g.moveTo(p[0][0],p[0][1]);for(let i=1;i<=n;i++)g.lineTo(p[i][0],p[i][1]);
  if(n<p.length-1){const a=p[n],b=p[n+1],r=f-n;g.lineTo(a[0]+(b[0]-a[0])*r,a[1]+(b[1]-a[1])*r)}g.lineWidth=w;g.strokeStyle=col;g.stroke()}
 /* aura en pointes autour de la carte, qui tremble sans arrêt */
 function aura(t,grow,pad,col){const w=cw/2+pad,h=ch/2+pad,n=44;g.beginPath();
  for(let i=0;i<=n*2;i++){const a=i/(n*2)*TAU,c=Math.cos(a),s=Math.sin(a),k=1/Math.max(Math.abs(c)/w,Math.abs(s)/h),
   tip=i%2?cw*.09*(1+Math.sin(t*11+i*2.3)*.6+Math.sin(t*7-i*.9)*.5)+(s<0?-s*cw*.16:0):0,d=(k+tip)*grow;
   i?g.lineTo(cx+c*d,cy+s*d):g.moveTo(cx+c*d,cy+s*d)}
  g.fillStyle=col;g.fill()}
 function frame(now){
  if(!cv.isConnected)return;
  const t=(now-t0)/1000;
  if(root.clientWidth!=lw||root.clientHeight!=lh){size();lw=root.clientWidth;lh=root.clientHeight}
  g.clearRect(0,0,W,H);g.globalAlpha=1;g.globalCompositeOperation="lighter";g.lineJoin="miter";g.lineCap="round";
  const boom=t-T.BOOM,beat=.75+.25*Math.pow(Math.abs(Math.sin(t*2.4)),8);
  /* fissures */
  for(const c of cracks){const k=ease((t-c.start)/.75);if(k<=0)continue;g.globalAlpha=beat*(t>T.REVEAL+.6?.6:1);
   line(c.p,k,c.w*6,"rgba(200,0,30,.22)");line(c.p,k,c.w*2,"rgba(255,26,55,.85)");line(c.p,k,c.w*.55,"#ffd9c9")}
  /* braises rouges qui montent */
  for(const e of embers){const k=(t*e.v+e.o)%1,x=e.x*W+Math.sin(t*2+e.w)*14,y=H*(1.04-k*1.1);g.globalAlpha=clamp(t/.8)*Math.sin(k*Math.PI);
   g.fillStyle="rgba(255,30,45,.25)";g.fillRect(x-e.s*2,y-e.s*2,e.s*4,e.s*4);g.fillStyle="#ff5a3c";g.fillRect(x-e.s/2,y-e.s/2,e.s,e.s*1.8)}
  if(boom>0){
   const k=ease(boom/.45),far=Math.max(W,H);
   /* explosion : grandes pointes rouges et violettes */
   const fade=boom<.5?1:Math.max(.28,1-(boom-.5)*.7);
   for(const s of spikes){const a=s.a+Math.sin(t*3+s.a*5)*.03,len=(cw*1.25*s.l+(boom<.9?far*.5*s.l*(1-clamp(boom/.9)):0))*k*(.92+.08*Math.sin(t*13+s.a*9));
    g.globalAlpha=fade;g.beginPath();g.moveTo(cx+Math.cos(a-s.w)*cw*.4,cy+Math.sin(a-s.w)*cw*.4);g.lineTo(cx+Math.cos(a)*len,cy+Math.sin(a)*len*1.15);g.lineTo(cx+Math.cos(a+s.w)*cw*.4,cy+Math.sin(a+s.w)*cw*.4);
    g.fillStyle=s.c?"rgba(125,20,230,.8)":"rgba(235,0,35,.7)";g.fill()}
   /* aura rouge et violette */
   g.globalAlpha=beat;aura(t,k,cw*.12,"rgba(110,0,185,.5)");aura(t*1.37+2,k,cw*.05,"rgba(230,0,35,.55)");
   /* éclats de l’impact */
   if(boom<1.3)for(const s of shards){const q=ease(boom/1.3),d=cw*.35+far*.7*s.v*q,x=cx+Math.cos(s.a)*d,y=cy+Math.sin(s.a)*d+q*q*60,r=s.s*(1-q*.5),a=s.rt*q;
    g.globalAlpha=1-boom/1.3;g.beginPath();g.moveTo(x+Math.cos(a)*r,y+Math.sin(a)*r);g.lineTo(x+Math.cos(a+2.5)*r*.45,y+Math.sin(a+2.5)*r*.45);g.lineTo(x+Math.cos(a-2.5)*r*.45,y+Math.sin(a-2.5)*r*.45);g.fillStyle=s.v>.65?"#ffb3a0":"#ff1d3c";g.fill()}
   /* étincelles vives */
   for(const s of sparks){const q=(t*s.v+s.o)%1,d=cw*(.55+q*.95),c=Math.cos(s.a),n=Math.sin(s.a);g.globalAlpha=(1-q)*k;g.beginPath();g.moveTo(cx+c*d,cy+n*d*1.25);g.lineTo(cx+c*(d+s.l*(1-q)),cy+n*(d+s.l*(1-q))*1.25);g.lineWidth=2;g.strokeStyle="#ff8a6a";g.stroke()}
   /* particules sombres */
   g.globalCompositeOperation="source-over";
   for(const m of motes){const a=m.a+t*m.v,x=cx+Math.cos(a)*cw*m.r,y=cy+Math.sin(a)*ch*m.r*.6+Math.sin(t*3+m.a*4)*8,r=m.s;g.globalAlpha=k*.95;
    g.beginPath();g.moveTo(x,y-r*1.4);g.lineTo(x+r*.7,y);g.lineTo(x,y+r*1.4);g.lineTo(x-r*.7,y);g.closePath();g.fillStyle="#0a0004";g.fill();g.lineWidth=1.3;g.strokeStyle="#ff1d3c";g.stroke()}
  }
  requestAnimationFrame(frame)}
 requestAnimationFrame(frame)}

/* ---------- sons : battements, craquements, cri strident, impact ---------- */
function sfxB(sh){
 tone(38,0,4.6,"sawtooth",.1,52);tone(40.5,0,4.6,"sawtooth",.08,49);
 [0,.22,.8,1,1.45,1.62].forEach(d=>tone(80,d,.2,"sine",.26,32));
 for(let i=0;i<10;i++)noise(T.CRACK+i*.11+Math.random()*.05,.06,.14+i*.012);
 tone(2900,T.WARP,.55,"sawtooth",.05,140);tone(3300,T.WARP+.06,.45,"square",.03,200);noise(T.WARP,.55,.3);
 noise(T.CARD+.28,.7,.5);tone(110,T.CARD+.28,1,"square",.16,24);tone(34,T.CARD+.28,1.8,"sine",.24,26);
 [0,.09,.2].forEach(d=>{noise(T.CLAW+d,.14,.4);tone(1800,T.CLAW+d,.16,"sawtooth",.04,300)});
 tone(120,T.SPIN,.9,"sawtooth",.07,900);
 noise(T.REVEAL,1.1,.5);tone(30,T.REVEAL,2.6,"sine",.26,24);
 [147,156,208,294,311].forEach(f=>tone(f,T.REVEAL,1.9,"sawtooth",.04,f*.97));
 for(let i=0;i<6;i++)tone(i%2?950:620,T.REVEAL+.65+i*.055,.05,"square",.04);
 if(sh)for(let i=0;i<8;i++)tone(1800+i*250,T.REVEAL+.9+i*.07,.2,"sine",.05)}

/* SECRET : les lettres sont d’abord brouillées puis se verrouillent une par une */
function decrypt(root,el,calm){
 const word="SECRET",G="#%&$@?/\\<>*=+";
 if(calm){el.textContent=word;return}
 setTimeout(()=>{let n=0;const id=setInterval(()=>{if(!root.isConnected){clearInterval(id);return}n++;const k=Math.floor(n/3);
  el.textContent=word.split("").map((l,i)=>i<k?l:G[Math.random()*G.length|0]).join("");if(k>=word.length)clearInterval(id)},55)},(T.REVEAL+.9)*1000)}

/* griffures : une salve à l’apparition puis de temps en temps */
function claws(root,calm){
 const l=root.querySelector(".brs-claw.l"),r=root.querySelector(".brs-claw.r");
 const hit=e=>{if(!root.isConnected)return;e.classList.remove("go");void e.offsetWidth;e.classList.add("go")};
 setTimeout(()=>hit(l),T.CLAW*1000);setTimeout(()=>hit(r),(T.CLAW+.14)*1000);
 if(calm)return;
 const again=()=>{if(!root.isConnected)return;const e=Math.random()<.5?l:r;e.style.top=(8+Math.random()*34)+"%";hit(e);if(Math.random()>.5){tone(1500,0,.12,"sawtooth",.02,300);noise(0,.1,.08)}setTimeout(again,1700+Math.random()*2200)};
 setTimeout(again,(T.END+.8)*1000)}

/* ---------- branchement sur render() ---------- */
const prevRender=render;
render=function(res,fake){
 const c=!SKIP&&TAB=="gacha"&&res&&res.find(x=>x.n==NAME);
 const on=!!c&&!isW(res)&&!isM(res)&&!res.some(x=>x.n=="Frieren");
 const r=prevRender.call(this,res,on?false:fake);
 if(on){try{apply(res,c)}catch(e){console.error(e)}}
 testBtn();return r};

function apply(res,c){
 const ov=document.getElementById("ov");if(!ov)return;
 /* Beru (SECRET) passe avant Sung Jin Woo (LR) s’ils sortent ensemble, quel que soit l’ordre de chargement */
 const sung=ov.querySelector(":scope > .sjs");
 if(!sung&&!ov.querySelector(".pk"))return;
 if(sung){sung.remove();ov.classList.remove("sj-on")}
 stopSnd();window.MGK=(window.MGK||0)+1;sfxB(c.sh);
 ov.querySelectorAll(":scope > .pk,:scope > .ff,:scope > .sfl,:scope > .sban").forEach(e=>e.remove());
 const sk=ov.querySelector(".skip");if(sk)sk.style.setProperty("--k",T.END+"s");
 ov.querySelectorAll(".grid .k.res").forEach(e=>{e.style.animationDelay="0s"});
 const bt=ov.querySelector(".bt");if(bt)bt.style.animationDelay="0s";
 const calm=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
 const name=NAME.toUpperCase().split("").map((l,i)=>`<i style="animation-delay:${(T.REVEAL+.2+i*.1).toFixed(2)}s">${l}</i>`).join("");
 const root=document.createElement("div");root.className="brs"+(calm?" calm":"");
 root.innerHTML=`<div class="brs-bg"></div><div class="brs-beat"></div>
 <div class="brs-stage quake"><canvas class="brs-cv"></canvas><div class="brs-claw l">${CLAW}</div><div class="brs-claw r">${CLAW}</div>
  <div class="brs-slot"><div class="brs-in"><div class="brs-3d"><div class="brs-halo"></div>${kard(c,0,"res")}</div></div></div></div>
 <div class="brs-warp"></div><div class="brs-flash f1"></div><div class="brs-flash f2"></div>
 <div class="brs-secret" aria-label="Secret"><b><span aria-hidden="true">######</span><s></s></b></div>
 <div class="brs-name" aria-label="${NAME}">${name}</div>
 <button class="brs-go">${res.length>1?"Voir mes cartes":"Continuer"}</button>`;
 ov.classList.add("br-on");ov.appendChild(root);
 root.querySelector(".brs-go").onclick=()=>{
  sfx("click");
  if(res.length==1)return render();
  window.SPT=Date.now()+350;root.classList.add("out");
  setTimeout(()=>{root.remove();ov.classList.remove("br-on");if(sk)sk.remove()},290)};
 startFx(root,root.querySelector(".brs-cv"),root.querySelector(".brs-slot"),calm);
 claws(root,calm);decrypt(root,root.querySelector(".brs-secret span"),calm)}

/* bouton de test (compte admin uniquement) */
window.tstB=function(){if(!ADM())return;sfx("click");FCARD=NAME;summon(1,0)};
function testBtn(){if(TAB!="gacha")return;const t=document.querySelector(".tst");if(t&&!t.querySelector(".tstb")){const b=document.createElement("button");b.className="tstb";b.textContent="🧪 Beru";b.setAttribute("onclick","tstB()");t.appendChild(b)}}
testBtn();
})();
