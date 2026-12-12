/* =====================================================================
   Drop SECRET de HATSUNE MIKU : « Miku Miku Beam, le concert dimensionnel »
   Chargé par accounts-ui.js. Ne touche ni aux taux, ni à la pity, ni au tirage.
   La carte affichée est la vraie carte du jeu (kard) ; rien n'est dessiné par-dessus.
   Réglage des temps (secondes) : objet T.
   ===================================================================== */
(function(){
"use strict";
const NAME="Hatsune Miku";
const T={STAGE:1.6,BEAM:3.1,WAVE:4.3,BOOM:4.9,CARD:5.1,SPIN:5.9,NAME:6.5,SUB:7.4,END:8.4};
["permMk","permMks"].forEach(n=>{const i=new Image();i.src="assets/images/"+n+".webp"});

const st=document.createElement("style");
st.textContent=`
#ov.mk-on{background:transparent}
#ov.mk-on>.grid,#ov.mk-on>.spot,#ov.mk-on>.bt{visibility:hidden}
#ov.mk-on>.skip{z-index:12;top:calc(14px + env(safe-area-inset-top,0px))}
.mks{--cw:min(54vw,34vh,270px);--ch:calc(var(--cw) * 4 / 3);position:absolute;inset:0;z-index:8;overflow:hidden;color:#eaffff;font-family:"Trebuchet MS",system-ui,sans-serif;transition:opacity .28s}
.mks.out{opacity:0}
.mks>*{position:absolute}
.mks-bg{inset:0;background:radial-gradient(ellipse at 50% 46%,#0b4a5c 0%,#071a36 48%,#05030f 100%);animation:mkFade 1.1s both}
.mks-holo{inset:0;background:radial-gradient(circle at 18% 78%,rgba(255,95,183,.55),transparent 48%),radial-gradient(circle at 82% 20%,rgba(25,240,255,.5),transparent 48%),repeating-linear-gradient(0deg,rgba(234,255,255,.07) 0 1px,transparent 1px 5px);animation:mkFade .8s ${T.BOOM}s both}
.mks-cv{inset:0;width:100%;height:100%;pointer-events:none}
.mks-slot{left:50%;top:46%;width:var(--cw);height:var(--ch);margin:calc(var(--ch) / -2) 0 0 calc(var(--cw) / -2);perspective:900px}
.mks-in,.mks-3d{position:absolute;inset:0}
.mks-in{animation:mkZoom .8s ${T.CARD}s cubic-bezier(.18,.85,.25,1) both}
.mks-3d{animation:mk3d 1.3s ${T.SPIN}s ease-in-out both}
@keyframes mkZoom{0%{opacity:0;transform:scale(.15)}60%{opacity:1;transform:scale(1.12)}100%{opacity:1;transform:none}}
@keyframes mk3d{0%,100%{transform:none}30%{transform:rotateY(-24deg) rotateX(6deg)}70%{transform:rotateY(17deg) rotateX(-3deg)}}
.mks-halo{position:absolute;inset:-5px;border-radius:15px;box-shadow:0 0 0 2px #eaffff,0 0 24px 8px #19f0ff,0 0 70px 24px rgba(255,95,183,.7);animation:mkHalo .9s ease-in-out infinite alternate}
@keyframes mkHalo{from{opacity:.65}to{opacity:1}}
.mks-slot .k{position:absolute;inset:0;width:100%;height:100%;box-sizing:border-box;animation:none!important;font-size:16px}
.mks-slot .k span{font-size:16px;font-family:system-ui,sans-serif;padding-bottom:8px}
.mks-flash{inset:0;pointer-events:none;background:linear-gradient(120deg,#19f0ff,#eaffff 50%,#ff5fb7);opacity:0;animation:mkFlash .9s ${T.BOOM-.1}s ease-out both}
@keyframes mkFlash{14%{opacity:.95}100%{opacity:0}}
.mks-name{left:0;right:0;top:calc(46% + var(--ch) / 2 + 16px);text-align:center;white-space:nowrap;font-weight:900;font-size:clamp(24px,min(8vw,5vh),46px);letter-spacing:.08em;pointer-events:none}
.mks-name i{display:inline-block;font-style:normal;text-shadow:0 0 6px #19f0ff,0 0 18px #19f0ff,3px 3px 0 #ff2f9c;animation:mkLet .5s cubic-bezier(.2,1.5,.4,1) both}
@keyframes mkLet{from{opacity:0;transform:translateY(24px) scale(1.7)}to{opacity:1;transform:none}}
.mks-sub{left:0;right:0;top:calc(46% + var(--ch) / 2 + 18px + clamp(32px,min(10vw,6.5vh),58px));text-align:center;font-weight:700;font-size:clamp(12px,3.4vw,16px);letter-spacing:.14em;color:#ffd3ec;text-shadow:0 0 10px #ff2f9c;animation:mkFade .5s ${T.SUB}s both;pointer-events:none}
@keyframes mkFade{from{opacity:0}to{opacity:1}}
.mks .mks-go{left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);min-width:190px;font:700 16px system-ui,sans-serif;color:#04202a;background:linear-gradient(90deg,#19f0ff,#ff8ccb);border:1px solid #eaffff;box-shadow:0 0 18px #19f0ff;animation:mkFade .4s ${T.END}s both}
.mks.calm .mks-flash{filter:opacity(.3)}
.mks.calm .mks-3d{animation:none}
@media(max-height:520px){.mks-sub{display:none}.mks-name{top:calc(46% + var(--ch) / 2 + 6px)}.mks .mks-go{left:auto;right:14px;transform:none;min-width:0}}
`;
document.head.appendChild(st);

function startFx(root,cv,slot,calm){
 const g=cv.getContext("2d");if(!g)return;
 const R=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2,C=["#19f0ff","#39c5bb","#ff5fb7","#eaffff"];
 const small=Math.min(innerWidth,innerHeight)<600,N=n=>Math.round(n*(calm?.4:small?.6:1));
 const ease=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3);
 let W=0,H=0,cx=0,cy=0,cw=0,ch=0;
 const size=()=>{const r=root.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,small?1.5:2);
  W=r.width;H=r.height;cw=slot.offsetWidth;ch=slot.offsetHeight;cx=W/2;cy=H*.46;
  cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0)};
 size();
 const dots=Array.from({length:N(90)},(_,i)=>({x:Math.random(),y:Math.random(),v:R(.03,.12),s:R(1.5,4),c:C[i%3]}));
 const notes=Array.from({length:N(26)},(_,i)=>({x:Math.random(),y:Math.random(),v:R(.04,.1),s:R(16,32),p:R(0,TAU),ch:"♪♫♩♬"[i%4],c:C[i%4]}));
 const burst=Array.from({length:N(80)},(_,i)=>({a:R(0,TAU),v:R(.3,1),s:R(8,24),r:R(-4,4),k:i%3,c:C[i%4]}));
 const conv=Array.from({length:N(70)},(_,i)=>({a:R(0,TAU),o:Math.random(),c:C[i%4]}));
 const circ=Array.from({length:N(16)},(_,i)=>({side:i%2?1:-1,y:Math.random(),a:R(.12,.3),b:R(-.08,.08),o:Math.random()}));
 const line=(pts,c,w,al)=>{g.globalAlpha=al;g.strokeStyle=c;g.lineWidth=w;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()};
 const disc=(x,y,r,c,al)=>{g.globalAlpha=al;g.fillStyle=c;g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);g.fill()};
 const ring=(x,y,rx,ry,c,w,al,rot,dash)=>{g.globalAlpha=al;g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash||[]);g.beginPath();g.ellipse(x,y,rx,ry,rot||0,0,TAU);g.stroke();g.setLineDash([])};
 const star=(s)=>{g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?s*.42:s;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.fill()};
 const t0=performance.now();let lw=0,lh=0;
 function frame(now){
  if(!cv.isConnected)return;
  const t=(now-t0)/1000,boom=t-T.BOOM,stage=ease((t-T.STAGE)/1),unit=Math.min(W,H);
  if(root.clientWidth!=lw||root.clientHeight!=lh){size();lw=root.clientWidth;lh=root.clientHeight}
  g.clearRect(0,0,W,H);g.save();
  if(t>T.CARD){const w=cw+14,h=ch+14;g.beginPath();g.rect(0,0,W,H);g.rect(cx-w/2,cy-h/2,w,h);g.clip("evenodd")}
  g.globalCompositeOperation="lighter";g.lineCap="round";
  /* égaliseur : apparaît, culmine à l'explosion, puis reste animé */
  const level=(.25+.35*stage+(boom>0?Math.max(0,.4-boom*.25):0))*ease(t/1.8),bars=small?24:44,bw=W/bars;
  for(let i=0;i<bars;i++){const h=H*.3*level*(.3+.7*Math.abs(Math.sin(t*5+i*.7)*Math.cos(t*2.3+i*.31)));
   for(let y=0;y<h;y+=10){g.globalAlpha=.65-.4*y/(H*.3);g.fillStyle=y>h*.65?C[2]:C[0];g.fillRect(i*bw+2,H-y-8,bw-4,6)}}
  /* lignes lumineuses sur les bords */
  const edge=ease(t/1.3),m=8;
  line([[m,H/2-H/2*edge],[m,H/2+H/2*edge]],C[0],3,.8);line([[W-m,H/2-H/2*edge],[W-m,H/2+H/2*edge]],C[2],3,.8);
  line([[W/2-W/2*edge,m],[W/2+W/2*edge,m]],C[0],3,.8);
  /* circuits, cercles de scène et ondes musicales */
  if(stage>0){
   for(const c of circ){const x=c.side<0?0:W,d=-c.side,y=c.y*H,x1=x+d*W*c.a*stage,x2=x1+d*Math.abs(c.b)*H*stage,y2=y+c.b*H*stage;
    line([[x,y],[x1,y],[x2,y2]],C[1],1.5,.55);disc(x2,y2,3.5,C[3],.4+.6*Math.abs(Math.sin(t*4+c.o*9)))}
   for(let i=0;i<4;i++)ring(cx,cy,cw*(.65+i*.2)*stage,cw*(.65+i*.2)*stage,C[i%3],i%2?1.5:3,.6,t*(i%2?-.8:.6),i%2?[4,10]:[40,14,6,14]);
   for(let k=0;k<3;k++){const y=H*(.22+k*.27),p=[];for(let x=0;x<=W;x+=8)p.push([x,y+Math.sin(x*.045-t*9+k*2)*16*Math.sin(x*.009-t*3)]);line(p,C[k%2?2:0],2,.4*stage)}
   for(let i=0;i<4;i++){const x=W*(.1+i*.27),a=Math.sin(t*1.8+i*1.9)*W*.22;g.globalAlpha=.09*stage;g.fillStyle=C[i%2?2:0];g.beginPath();g.moveTo(x,0);g.lineTo(x+a+W*.1,H);g.lineTo(x+a-W*.1,H);g.fill()}}
  /* Miku Miku Beam : charge puis faisceau horizontal */
  if(t>T.BEAM&&boom<.5){const k=ease((t-T.BEAM)/(T.WAVE-T.BEAM)),out=boom>0?1-boom/.5:1,r=unit*.17*k*(1+.08*Math.sin(t*30));
   for(const p of conv){const q=(t*1.4+p.o)%1,d=unit*.65*(1-q)+r*.4;disc(cx+Math.cos(p.a)*d,cy+Math.sin(p.a)*d,3*q+1,p.c,q*out*k)}
   disc(cx,cy,r*1.9,C[1],.25*out);disc(cx,cy,r,C[0],.75*out);disc(cx,cy,r*.5,C[3],out);
   for(let i=0;i<3;i++)ring(cx,cy,r*(1.8+i*.5),r*(.6+i*.18),C[i],3,out,t*(2.4+i)*(i%2?-1:1));
   if(t>T.WAVE){const s=ease((t-T.WAVE)/.5),h=unit*.34*s*out;
    [[1,C[1],.4],[.6,C[0],.7],[.24,C[3],.95]].forEach(l=>{g.globalAlpha=l[2]*out;g.fillStyle=l[1];g.fillRect(cx-W*s/2,cy-h*l[0]/2,W*s,h*l[0])});
    for(let i=0;i<6;i++){const x=(t*900+i*W/6)%W;ring(x,cy,h*.14,h*.65,C[i%2?2:3],2,.8*out*s)}}}
  /* particules et notes flottantes */
  for(const p of dots){const y=((p.y-t*p.v)%1+1)%1;disc(p.x*W+Math.sin(t*2+p.y*20)*10,y*H,p.s,p.c,.7*ease(t))}
  g.textAlign="center";g.textBaseline="middle";
  for(const p of notes){const y=((p.y-t*p.v)%1+1)%1,x=p.x*W+Math.sin(t*1.7+p.p)*18;
   g.globalAlpha=.85*ease((t-.3)/.8);g.fillStyle=p.c;g.font=`${p.s}px system-ui`;g.fillText(p.ch,x,y*H)}
  /* explosion musicale : ondes, notes, étoiles, fragments */
  if(boom>0){
   for(let i=0;i<4;i++){const k=(boom-i*.14)/.9;if(k>0&&k<1){const r=cw*.4+ease(k)*Math.max(W,H)*.7;ring(cx,cy,r,r,C[i%3],16*(1-k)+2,1-k)}}
   if(boom<2){const k=ease(boom/2);for(const p of burst){const d=Math.max(W,H)*.7*p.v*k;g.save();g.translate(cx+Math.cos(p.a)*d,cy+Math.sin(p.a)*d);g.rotate(boom*p.r);g.globalAlpha=1-boom/2;g.fillStyle=p.c;
     if(p.k==0){g.font=`${p.s*1.5}px system-ui`;g.fillText("♫",0,0)}else if(p.k==1)star(p.s*.6);else{g.globalAlpha*=.6;g.beginPath();g.moveTo(0,-p.s);g.lineTo(p.s*.7,p.s*.5);g.lineTo(-p.s*.6,p.s*.3);g.fill()}
     g.restore()}}
   const fade=1-ease((boom-.5)/1.2);if(fade>0)for(let i=0;i<3;i++)ring(cx,cy,cw*(1+i*.25),cw*(.45+i*.1),C[i],3,fade,boom*(6+i*2)*(i%2?-1:1))}
  g.restore();requestAnimationFrame(frame)}
 requestAnimationFrame(frame)}

/* musique originale synthétisée ; « Passer » la coupe comme les autres sons */
function sfxM(sh){
 const M=[523,659,784,988,880,784,988,1175];
 for(let i=0;i<20;i++){const d=i*.22;tone(M[i%8],d,.18,"square",.025);if(i%2==0){tone(65,d,.16,"sine",.18,40);noise(d+.22,.04,.05)}}
 tone(110,T.BEAM,1.8,"sawtooth",.08,1320);tone(220,T.WAVE,.7,"square",.05,1760);
 noise(T.BOOM,1,.4);tone(55,T.BOOM,1.8,"sine",.22,30);
 [523,659,784,1047,1319].forEach((f,i)=>tone(f,T.CARD+.3+i*.09,1.6,"triangle",.07));
 if(sh)for(let i=0;i<8;i++)tone(1800+i*250,T.NAME+i*.07,.2,"sine",.05)}

function apply(res,c){
 const ov=document.getElementById("ov");if(!ov||!ov.querySelector(".pk"))return;
 stopSnd();window.MGK=(window.MGK||0)+1;sfxM(c.sh);
 ov.querySelectorAll(":scope > .pk,:scope > .ff,:scope > .sfl,:scope > .sban").forEach(e=>e.remove());
 const sk=ov.querySelector(".skip");if(sk)sk.style.setProperty("--k",T.END+"s");
 ov.querySelectorAll(".grid .k.res").forEach(e=>{e.style.animationDelay="0s"});
 const bt=ov.querySelector(".bt");if(bt)bt.style.animationDelay="0s";
 const calm=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
 const name=NAME.toUpperCase().split("").map((l,i)=>`<i style="animation-delay:${(T.NAME+i*.06).toFixed(2)}s">${l==" "?"&nbsp;":l}</i>`).join("");
 const root=document.createElement("div");root.className="mks"+(calm?" calm":"");
 root.innerHTML=`<div class="mks-bg"></div><div class="mks-holo"></div>
 <div class="mks-slot"><div class="mks-in"><div class="mks-3d"><div class="mks-halo"></div>${kard(c,0,"res")}</div></div></div>
 <canvas class="mks-cv"></canvas><div class="mks-flash"></div>
 <div class="mks-name" aria-label="${NAME}">${name}</div>
 <div class="mks-sub">${c.sh?"✨ SHINY · ":""}SECRET – VIRTUAL SINGER</div>
 <button class="mks-go">${res.length>1?"Voir mes cartes":"Continuer"}</button>`;
 ov.classList.add("mk-on");ov.appendChild(root);
 root.querySelector(".mks-go").onclick=()=>{
  sfx("click");
  if(res.length==1)return render();
  window.SPT=Date.now()+350;root.classList.add("out");
  setTimeout(()=>{root.remove();ov.classList.remove("mk-on");if(sk)sk.remove()},290)};
 startFx(root,root.querySelector(".mks-cv"),root.querySelector(".mks-slot"),calm)}

/* bouton de test, compte admin uniquement */
window.tstMiku=function(){if(!ADM())return;sfx("click");FCARD=NAME;summon(1,0)};
function testBtn(){if(TAB!="gacha")return;const t=document.querySelector(".tst");if(t&&!t.querySelector(".tstmk")){const b=document.createElement("button");b.className="tstmk";b.textContent="🧪 Miku";b.setAttribute("onclick","tstMiku()");t.appendChild(b)}}

const prevRender=render;
render=function(res,fake){
 const c=!SKIP&&TAB=="gacha"&&res&&res.find(x=>x.n==NAME);
 const r=prevRender.call(this,res,c?false:fake);
 if(c){try{apply(res,c)}catch(e){console.error(e)}}
 testBtn();return r};
testBtn();
})();
