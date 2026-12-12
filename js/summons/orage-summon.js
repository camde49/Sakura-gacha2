/* =====================================================================
   Drop LR « L'Orage écarlate » (animation originale, carte visée par son code permSs)
   Ne touche ni aux taux, ni à la pity, ni au tirage. La vraie carte du jeu (kard)
   est affichée ; les effets sont dessinés autour. Temps (secondes) : objet T.
   ===================================================================== */
(function(){
"use strict";
const CODE="permSs",is=x=>!!(x&&ART[x.n]&&ART[x.n].n==CODE);
const T={RISE:1.3,BLUE:2.6,BOOM:3.8,CARD:4,NAME:4.6,SUB:5.2,END:6.2};
[CODE,CODE+"s"].forEach(n=>{const i=new Image();i.src="assets/images/"+n+".webp"});

const st=document.createElement("style");
st.textContent=`
#ov.or-on{background:transparent}
#ov.or-on>.grid,#ov.or-on>.spot,#ov.or-on>.bt{visibility:hidden}
#ov.or-on>.skip{z-index:12;top:calc(14px + env(safe-area-inset-top,0px))}
.org{--cw:min(54vw,34vh,270px);--ch:calc(var(--cw) * 4 / 3);position:absolute;inset:0;z-index:8;overflow:hidden;color:#f2f2f4;font-family:Impact,"Arial Narrow",system-ui,sans-serif;transition:opacity .28s}
.org.out{opacity:0}
.org>*{position:absolute}
.org-bg{inset:0;background:radial-gradient(ellipse at 50% 46%,#10193a 0%,#070914 52%,#000 100%);animation:orFade 1.1s both}
.org-holo{inset:0;background:radial-gradient(circle at 18% 78%,rgba(150,10,25,.55),transparent 48%),radial-gradient(circle at 82% 20%,rgba(40,140,255,.45),transparent 48%),repeating-linear-gradient(0deg,rgba(255,255,255,.04) 0 1px,transparent 1px 7px);animation:orFade .8s ${T.BOOM}s both}
.org-cv{inset:0;width:100%;height:100%;pointer-events:none}
.org-slot{left:50%;top:46%;width:var(--cw);height:var(--ch);margin:calc(var(--ch) / -2) 0 0 calc(var(--cw) / -2);perspective:900px}
.org-in,.org-3d{position:absolute;inset:0}
.org-in{animation:orZoom .4s ${T.CARD}s cubic-bezier(.18,.85,.25,1) both}
@keyframes orZoom{0%{opacity:0;transform:scale(1.9)}60%{opacity:1;transform:scale(.94)}100%{opacity:1;transform:none}}
.org-halo{position:absolute;inset:-5px;border-radius:15px;box-shadow:0 0 0 2px #f2f2f4,0 0 24px 8px #2f8cff,0 0 70px 24px rgba(210,20,45,.75);animation:orHalo .9s ease-in-out infinite alternate}
@keyframes orHalo{from{opacity:.65}to{opacity:1}}
.org-slot .k{position:absolute;inset:0;width:100%;height:100%;box-sizing:border-box;animation:none!important;font-size:16px}
.org-slot .k span{font-size:16px;font-family:system-ui,sans-serif;padding-bottom:8px}
.org-flash{inset:0;pointer-events:none;background:linear-gradient(120deg,#bfe0ff,#fff);opacity:0;animation:orFlash .9s ${T.BOOM-.1}s ease-out both}
@keyframes orFlash{14%{opacity:.95}100%{opacity:0}}
.org-name{left:0;right:0;top:calc(46% + var(--ch) / 2 + 16px);text-align:center;white-space:nowrap;font-weight:900;font-size:clamp(19px,min(6.2vw,4.6vh),42px);letter-spacing:.08em;pointer-events:none}
.org-name i{display:inline-block;font-style:normal;text-shadow:0 0 6px #2f8cff,0 0 18px #2f8cff,3px 3px 0 #c0122a;animation:orLet .5s cubic-bezier(.2,1.5,.4,1) both}
@keyframes orLet{0%{opacity:0;transform:translateX(-18px) skewX(-35deg);clip-path:inset(0 0 60% 0)}55%{opacity:1;transform:translateX(7px) skewX(20deg);clip-path:inset(55% 0 0 0)}100%{opacity:1;transform:none;clip-path:inset(-40%)}}
.org-sub{left:0;right:0;top:calc(46% + var(--ch) / 2 + 18px + clamp(32px,min(10vw,6.5vh),58px));text-align:center;font-weight:700;font-size:clamp(12px,3.4vw,16px);letter-spacing:.14em;color:#f2f2f4;text-shadow:0 0 10px #c0122a;animation:orFade .5s ${T.SUB}s both;pointer-events:none}
@keyframes orFade{from{opacity:0}to{opacity:1}}
.org .org-go{left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);min-width:190px;font:700 16px system-ui,sans-serif;color:#fff;background:linear-gradient(90deg,#a3101f,#1668ff);border:1px solid #f2f2f4;box-shadow:0 0 18px #2f8cff;animation:orFade .4s ${T.END}s both}
.org-cv{animation:orQuake .3s ${T.BLUE}s,orQuake .6s ${T.BOOM-.25}s}
@keyframes orQuake{20%{transform:translate(-9px,5px)}40%{transform:translate(8px,-6px)}60%{transform:translate(-6px,-4px)}80%{transform:translate(4px,3px)}}
@keyframes orQuake2{25%{transform:translate(7px,4px)}55%{transform:translate(-8px,-3px)}80%{transform:translate(3px,-2px)}}
.org.calm .org-cv{animation:none}
.org.calm .org-flash{filter:opacity(.3)}
@media(max-height:520px){.org-sub{display:none}.org-name{top:calc(46% + var(--ch) / 2 + 6px)}.org .org-go{left:auto;right:14px;transform:none;min-width:0}}
`;
document.head.appendChild(st);

function startFx(root,cv,slot,calm){
 const g=cv.getContext("2d");if(!g)return;
 const R=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2;
 const small=Math.min(innerWidth,innerHeight)<600,N=n=>Math.round(n*(calm?.4:small?.6:1));
 const ease=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3);
 let W=0,H=0,cx=0,cy=0,cw=0,ch=0,bolts=[],next=T.BLUE;
 const size=()=>{const r=root.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,small?1.5:2);
  W=r.width;H=r.height;cw=slot.offsetWidth;ch=slot.offsetHeight;cx=W/2;cy=H*.46;
  cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0)};
 size();
 const sparks=Array.from({length:N(130)},()=>({x:Math.random(),y:Math.random(),v:R(.04,.14),s:R(1,3.5),a:R(0,TAU),d:R(.6,2)}));
 const cracks=Array.from({length:7},(_,i)=>{let x=0,y=0,a=i/7*TAU+R(-.3,.3);return Array.from({length:8},()=>{a+=R(-.6,.6);x+=Math.cos(a)*.09;y+=Math.sin(a)*.09;return[x,y]})});
 const jag=(a,b,off,out)=>{if(off<6){out.push(b);return}const m=[(a[0]+b[0])/2+R(-off,off),(a[1]+b[1])/2+R(-off,off)];jag(a,m,off/2,out);jag(m,b,off/2,out)};
 const path=(p,c,w,al)=>{g.globalAlpha=Math.max(0,al);g.strokeStyle=c;g.lineWidth=w;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()};
 const bolt=(a,b,w,t)=>{const p=[a];jag(a,b,Math.hypot(b[0]-a[0],b[1]-a[1])*.18,p);bolts.push({p,w,t})};
 /* anneaux d’hexagones et de losanges */
 const shape=(n,r,rot,c,w,al)=>path(Array.from({length:n+1},(_,i)=>[cx+Math.cos(i/n*TAU+rot)*r,cy+Math.sin(i/n*TAU+rot)*r]),c,w,al);
 const t0=performance.now();let lw=0,lh=0;
 function frame(now){
  if(!cv.isConnected)return;
  const t=(now-t0)/1000,blue=ease((t-T.BLUE)/.25),boom=t-T.BOOM,big=Math.max(W,H),col=blue>.5?"#2f8cff":"#e3213a";
  if(root.clientWidth!=lw||root.clientHeight!=lh){size();lw=root.clientWidth;lh=root.clientHeight}
  g.clearRect(0,0,W,H);g.save();
  if(t>T.CARD){const w=cw+14,h=ch+14;g.beginPath();g.rect(0,0,W,H);g.rect(cx-w/2,cy-h/2,w,h);g.clip("evenodd")}
  g.globalCompositeOperation="lighter";g.lineJoin="round";g.lineCap="round";
  /* battements */
  for(const at of[.35,.85,1.8]){const k=(t-at)/.55;if(k>0&&k<1){g.globalAlpha=.35*(1-k);g.fillStyle="#c0122a";g.beginPath();g.arc(cx,cy,cw*(.3+k),0,TAU);g.fill()}}
  /* particules : flottent, puis sont aspirées par l’orage */
  const pull=boom<0?ease((t-T.BLUE)/1.1):0;
  for(const p of sparks){const x0=p.x*W,y0=(((p.y-t*p.v)%1+1)%1)*H,a=p.a+t*3,x=x0+(cx+Math.cos(a)*cw*p.d*.4-x0)*pull,y=y0+(cy+Math.sin(a)*cw*p.d*.4-y0)*pull;
   g.globalAlpha=.8*ease(t);g.fillStyle=col;g.fillRect(x,y,p.s,p.s)}
  /* sceau géométrique derrière la carte */
  const seal=ease((t-.6)/1),after=boom>0?1-ease((boom-.5)/1):1;
  if(seal>0&&after>0){for(let i=0;i<4;i++)shape(i%2?4:6,cw*(.55+i*.23)*seal,t*(i%2?-.8:.5)+i,col,i?2:4,.7*after);
   for(let i=0;i<8;i++){const a=i/8*TAU+t*.9,x=cx+Math.cos(a)*cw*1.05*seal,y=cy+Math.sin(a)*cw*1.05*seal;g.globalAlpha=.85*after;g.fillStyle=col;g.beginPath();g.moveTo(x,y-9);g.lineTo(x+4,y);g.lineTo(x,y+9);g.lineTo(x-4,y);g.fill()}}
  /* fissures rouges */
  const cr=(t-T.RISE)/.3;
  if(cr>0&&t<T.BLUE+.3)for(const c of cracks){const p=[[cx,cy]].concat(c.slice(0,Math.ceil(8*Math.min(1,cr))).map(q=>[cx+q[0]*big,cy+q[1]*big]));path(p,"#c0122a",7,.45);path(p,"#ffd0d6",1.3,.9)}
  /* la foudre tombe du ciel et court sur les côtés ; ensuite elle longe la carte */
  if(t>=next){const final=boom>.3;
   if(final){const side=Math.random()<.5?-1:1,x=cx+side*(cw/2+14);bolt([x,cy+R(-ch/2,0)],[x+side*R(0,18),cy+R(0,ch/2)],1,t);next=t+R(.12,.3)}
   else{const x=R(0,W);bolt([x+R(-80,80),-20],[x,H*R(.6,1.05)],R(1,1.8),t);bolt([Math.random()<.5?0:W,R(0,H)],[cx+R(-cw,cw),cy+R(-ch,ch)],.8,t);next=t+(calm?.3:.09)}}
  bolts=bolts.filter(b=>t-b.t<.18);
  for(const b of bolts){const al=1-(t-b.t)/.18;path(b.p,"#2f8cff",b.w*9,al*.3);path(b.p,"#8cc4ff",b.w*3,al*.8);path(b.p,"#fff",b.w,al)}
  /* lignes de vitesse convergentes */
  if(blue>0&&boom<0)for(let i=0,n=N(46);i<n;i++){const a=i/n*TAU,k=(t*1.8+i*.618)%1,r=big*.75*(1-k)+cw*.6;path([[cx+Math.cos(a)*r,cy+Math.sin(a)*r],[cx+Math.cos(a)*(r+big*.12),cy+Math.sin(a)*(r+big*.12)]],"#cfe6ff",1.5,k*.7)}
  /* grand éclair transversal puis ondes */
  const s=(t-T.BOOM+.25)/.35;
  if(s>0&&s<1){const p=[[0,H*.12]];jag(p[0],[W,H*.8],big*.09,p);path(p,"#2f8cff",34,.4*(1-s));path(p,"#fff",7,1-s)}
  if(boom>0)for(let i=0;i<3;i++){const k=(boom-i*.12)/.8;if(k>0&&k<1)shape(48,cw*.4+ease(k)*big*.7,0,i==1?"#e3213a":"#8cc4ff",16*(1-k)+2,1-k)}
  g.restore();requestAnimationFrame(frame)}
 requestAnimationFrame(frame)}

/* sons synthétisés ; « Passer » les coupe */
function sfxM(sh){
 [.35,.85,1.8].forEach(d=>{tone(62,d,.2,"sine",.24,40);tone(52,d+.18,.25,"sine",.18,34)});
 tone(110,T.RISE,1.3,"sawtooth",.05,330);noise(T.BLUE,.5,.3);
 for(let i=0;i<14;i++){noise(T.BLUE+i*.085,.05,.09);tone(1400+i*90,T.BLUE+i*.085,.06,"square",.02,500)}
 noise(T.BOOM-.2,1.1,.45);tone(55,T.BOOM,1.8,"sawtooth",.13,24);
 [330,392,494,659].forEach((f,i)=>tone(f,T.NAME+i*.08,1.5,"triangle",.06));
 if(sh)for(let i=0;i<8;i++)tone(1800+i*250,T.SUB+i*.07,.2,"sine",.05)}

function apply(res,c){
 const ov=document.getElementById("ov");if(!ov||!ov.querySelector(".pk"))return;
 stopSnd();window.MGK=(window.MGK||0)+1;sfxM(c.sh);
 ov.querySelectorAll(":scope > .pk,:scope > .ff,:scope > .sfl,:scope > .sban").forEach(e=>e.remove());
 const sk=ov.querySelector(".skip");if(sk)sk.style.setProperty("--k",T.END+"s");
 ov.querySelectorAll(".grid .k.res").forEach(e=>{e.style.animationDelay="0s"});
 const bt=ov.querySelector(".bt");if(bt)bt.style.animationDelay="0s";
 const calm=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
 const name=c.n.toUpperCase().split("").map((l,i)=>`<i style="animation-delay:${(T.NAME+i*.04).toFixed(2)}s">${l==" "?"&nbsp;":l}</i>`).join("");
 const root=document.createElement("div");root.className="org"+(calm?" calm":"");
 root.innerHTML=`<div class="org-bg"></div><div class="org-holo"></div>
 <div class="org-slot"><div class="org-in"><div><div class="org-halo"></div>${kard(c,0,"res")}</div></div></div>
 <canvas class="org-cv"></canvas><div class="org-flash"></div>
 <div class="org-name" aria-label="${c.n}">${name}</div>
 <div class="org-sub">${c.sh?"✨ SHINY · ":""}LEGENDARY RARE</div>
 <button class="org-go">${res.length>1?"Voir mes cartes":"Continuer"}</button>`;
 ov.classList.add("or-on");ov.appendChild(root);
 root.querySelector(".org-go").onclick=()=>{
  sfx("click");
  if(res.length==1){root.classList.add("out");setTimeout(render,290);return}
  window.SPT=Date.now()+350;root.classList.add("out");
  setTimeout(()=>{root.remove();ov.classList.remove("or-on");if(sk)sk.remove()},290)};
 startFx(root,root.querySelector(".org-cv"),root.querySelector(".org-slot"),calm)}


const prevRender=render;
render=function(res,fake){
 const c=!SKIP&&TAB=="gacha"&&res&&res.find(is);
 const r=prevRender.call(this,res,c?false:fake);
 if(c){try{apply(res,c)}catch(e){console.error(e)}}
 return r};
})();
