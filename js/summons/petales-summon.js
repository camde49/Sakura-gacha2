/* =====================================================================
   Drop LR « Le Jardin des mille pétales » (animation originale)
   Carte visée par son code d'image (permBy). Ne touche ni aux taux, ni à la pity, ni au tirage.
   La vraie carte du jeu (kard) est affichée ; rien n'est dessiné par-dessus. Temps : objet T.
   ===================================================================== */
(function(){
"use strict";
const CODE="permBy",is=x=>!!(x&&ART[x.n]&&ART[x.n].n==CODE);
const T={BLOOM:1.6,STORM:3.2,PULL:4.3,BOOM:5,CARD:5.2,SPIN:6,NAME:6.6,SUB:7.5,END:8.5};
[CODE,CODE+"s"].forEach(n=>{const i=new Image();i.src="assets/images/"+n+".webp"});

const st=document.createElement("style");
st.textContent=`
#ov.jp-on{background:transparent}
#ov.jp-on>.grid,#ov.jp-on>.spot,#ov.jp-on>.bt{visibility:hidden}
#ov.jp-on>.skip{z-index:12;top:calc(14px + env(safe-area-inset-top,0px))}
.jmp{--cw:min(54vw,34vh,270px);--ch:calc(var(--cw) * 4 / 3);position:absolute;inset:0;z-index:8;overflow:hidden;color:#fff5fa;font-family:Georgia,"Times New Roman",serif;transition:opacity .28s}
.jmp.out{opacity:0}
.jmp>*{position:absolute}
.jmp-bg{inset:0;background:radial-gradient(ellipse at 50% 46%,#4a2250 0%,#1c0f33 50%,#07040f 100%);animation:jpFade 1.1s both}
.jmp-holo{inset:0;background:radial-gradient(circle at 18% 78%,rgba(255,183,213,.5),transparent 48%),radial-gradient(circle at 82% 20%,rgba(178,140,255,.4),transparent 48%),repeating-linear-gradient(0deg,rgba(255,255,255,.04) 0 1px,transparent 1px 7px);animation:jpFade .8s ${T.BOOM}s both}
.jmp-cv{inset:0;width:100%;height:100%;pointer-events:none}
.jmp-slot{left:50%;top:46%;width:var(--cw);height:var(--ch);margin:calc(var(--ch) / -2) 0 0 calc(var(--cw) / -2);perspective:900px}
.jmp-in,.jmp-3d{position:absolute;inset:0}
.jmp-in{animation:jpZoom .8s ${T.CARD}s cubic-bezier(.18,.85,.25,1) both}
.jmp-3d{animation:jp3d 1.3s ${T.SPIN}s ease-in-out both}
@keyframes jpZoom{0%{opacity:0;transform:scale(.15)}60%{opacity:1;transform:scale(1.12)}100%{opacity:1;transform:none}}
@keyframes jp3d{0%,100%{transform:none}30%{transform:rotateY(-24deg) rotateX(6deg)}70%{transform:rotateY(17deg) rotateX(-3deg)}}
.jmp-halo{position:absolute;inset:-5px;border-radius:15px;box-shadow:0 0 0 2px #fff5fa,0 0 24px 8px #ff9fc6,0 0 70px 24px rgba(178,140,255,.65);animation:jpHalo .9s ease-in-out infinite alternate}
@keyframes jpHalo{from{opacity:.65}to{opacity:1}}
.jmp-slot .k{position:absolute;inset:0;width:100%;height:100%;box-sizing:border-box;animation:none!important;font-size:16px}
.jmp-slot .k span{font-size:16px;font-family:system-ui,sans-serif;padding-bottom:8px}
.jmp-flash{inset:0;pointer-events:none;background:linear-gradient(120deg,#ffc2dc,#fff 50%,#d9c4ff);opacity:0;animation:jpFlash .9s ${T.BOOM-.1}s ease-out both}
@keyframes jpFlash{14%{opacity:.95}100%{opacity:0}}
.jmp-name{left:0;right:0;top:calc(46% + var(--ch) / 2 + 16px);text-align:center;white-space:nowrap;font-weight:900;font-size:clamp(19px,min(6.2vw,4.6vh),42px);letter-spacing:.08em;pointer-events:none}
.jmp-name i{display:inline-block;font-style:normal;text-shadow:0 0 6px #ff9fc6,0 0 18px #ff9fc6,3px 3px 0 #8a5bd6;animation:jpLet .5s cubic-bezier(.2,1.5,.4,1) both}
@keyframes jpLet{from{opacity:0;transform:translateY(24px) scale(1.7)}to{opacity:1;transform:none}}
.jmp-sub{left:0;right:0;top:calc(46% + var(--ch) / 2 + 18px + clamp(32px,min(10vw,6.5vh),58px));text-align:center;font-weight:700;font-size:clamp(12px,3.4vw,16px);letter-spacing:.14em;color:#ffd3ec;text-shadow:0 0 10px #8a5bd6;animation:jpFade .5s ${T.SUB}s both;pointer-events:none}
@keyframes jpFade{from{opacity:0}to{opacity:1}}
.jmp .jmp-go{left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);min-width:190px;font:700 16px system-ui,sans-serif;color:#3a1230;background:linear-gradient(90deg,#ffd1e4,#d9c4ff);border:1px solid #fff5fa;box-shadow:0 0 18px #ff9fc6;animation:jpFade .4s ${T.END}s both}
.jmp-cv{animation:jpQuake .55s ${T.BOOM-.3}s}
@keyframes jpQuake{20%{transform:translate(-7px,4px)}40%{transform:translate(6px,-5px)}60%{transform:translate(-5px,-3px)}80%{transform:translate(3px,2px)}}
.jmp.calm .jmp-cv{animation:none}
.jmp.calm .jmp-flash{filter:opacity(.3)}
.jmp.calm .jmp-3d{animation:none}
@media(max-height:520px){.jmp-sub{display:none}.jmp-name{top:calc(46% + var(--ch) / 2 + 6px)}.jmp .jmp-go{left:auto;right:14px;transform:none;min-width:0}}
`;
document.head.appendChild(st);

function startFx(root,cv,slot,calm){
 const g=cv.getContext("2d");if(!g)return;
 const R=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2,C=["#ffc2dc","#ff8fbc","#fff5fa","#b892ff"];
 const small=Math.min(innerWidth,innerHeight)<600,N=n=>Math.round(n*(calm?.4:small?.6:1));
 const ease=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3);
 let W=0,H=0,cx=0,cy=0,cw=0,ch=0;
 const size=()=>{const r=root.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,small?1.5:2);
  W=r.width;H=r.height;cw=slot.offsetWidth;ch=slot.offsetHeight;cx=W/2;cy=H*.46;
  cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0)};
 size();
 const fall=Array.from({length:N(70)},(_,i)=>({x:Math.random(),y:Math.random(),v:R(.05,.13),s:R(5,11),p:R(0,TAU),c:C[i%3]}));
 const swirl=Array.from({length:N(260)},(_,i)=>({a:R(0,TAU),r:R(.65,2.4),v:R(.5,1.6),s:R(3,10),c:C[i%7==0?3:i%3],o:Math.random()}));
 const burst=Array.from({length:N(170)},(_,i)=>({a:R(0,TAU),v:R(.2,1),s:R(8,22),r:R(-5,5),c:C[i%3]}));
 const petal=(x,y,s,rot,c,al)=>{if(al<=0)return;g.save();g.translate(x,y);g.rotate(rot);g.scale(1,.5+.5*Math.abs(Math.cos(rot*1.7)));g.globalAlpha=Math.min(1,al);g.fillStyle=c;
  g.beginPath();g.moveTo(0,s);g.bezierCurveTo(-s,s*.3,-s*.8,-s,-s*.2,-s*.8);g.lineTo(0,-s*.55);g.lineTo(s*.2,-s*.8);g.bezierCurveTo(s*.8,-s,s,s*.3,0,s);g.fill();g.restore()};
 const disc=(x,y,r,c,al)=>{g.globalAlpha=al;g.fillStyle=c;g.beginPath();g.arc(x,y,Math.max(0,r),0,TAU);g.fill()};
 const t0=performance.now();let lw=0,lh=0;
 function frame(now){
  if(!cv.isConnected)return;
  const t=(now-t0)/1000,boom=t-T.BOOM,big=Math.max(W,H);
  if(root.clientWidth!=lw||root.clientHeight!=lh){size();lw=root.clientWidth;lh=root.clientHeight}
  g.clearRect(0,0,W,H);g.save();
  if(t>T.CARD){const w=cw+14,h=ch+14;g.beginPath();g.rect(0,0,W,H);g.rect(cx-w/2,cy-h/2,w,h);g.clip("evenodd")}
  /* lueur pâle derrière la carte */
  const glow=ease((t-.4)/1.5),gr=g.createRadialGradient(cx,cy,0,cx,cy,cw*1.6);
  gr.addColorStop(0,"rgba(255,215,232,.55)");gr.addColorStop(1,"rgba(255,160,200,0)");g.globalAlpha=glow;g.fillStyle=gr;g.fillRect(0,0,W,H);
  /* grande fleur qui s’ouvre : trois couronnes de pétales géants */
  const open=ease((t-T.BLOOM)/1.3);
  if(open>0)for(let k=0;k<3;k++){const n=8+k*4,d=cw*(.55+k*.34)*open;
   for(let i=0;i<n;i++){const a=i/n*TAU+t*(k%2?-.25:.2);petal(cx+Math.cos(a)*d,cy+Math.sin(a)*d,cw*(.2+k*.03)*open,a-Math.PI/2,C[k==1?3:k],.3-k*.05)}}
  g.globalCompositeOperation="lighter";
  /* rubans de vent */
  const wind=ease((t-1)/1);
  g.lineCap="round";
  for(let k=0;k<4;k++){g.globalAlpha=.28*wind;g.strokeStyle=C[k];g.lineWidth=2+k%2*3;g.beginPath();const a=t*(1.3+k*.3)+k*1.6,r=cw*(.8+k*.28);g.ellipse(cx,cy,r,r*.55,k*.45-.6,a,a+2.1);g.stroke()}
  /* tourbillon : se resserre brutalement avant l’éclosion */
  const appear=ease((t-.9)/2),storm=ease((t-T.STORM)/.8),pull=boom<0?1-.92*Math.pow(Math.max(0,(t-T.PULL)/(T.BOOM-T.PULL)),3):ease(boom/.6);
  for(const p of swirl){const a=p.a+t*p.v*(1+storm*1.4),d=cw*p.r*Math.max(.08,pull)*(2-appear),x=cx+Math.cos(a)*d,y=cy+Math.sin(a)*d*.85;
   petal(x,y,p.s,a*3+p.o*9,p.c,appear*.85);if(storm>0&&p.o<.25)disc(cx+Math.cos(a-.12)*d,cy+Math.sin(a-.12)*d*.85,p.s*.25,C[2],.6*storm)}
  /* grande vague de pétales en diagonale */
  const w=(t-T.STORM)/1.2;
  if(w>0&&w<1)for(let i=0,n=N(160);i<n;i++){const u=(i*.618)%1,v=(i*.377)%1,x=-W*.6+(w*2.2-u*.6)*W,y=H*(.85-.7*(x/W))+(v-.5)*H*.3+Math.sin(u*20+t*7)*18;
   petal(x,y,5+v*11,t*6+i,C[i%3],.9);if(i%5==0){g.globalAlpha=.45;g.strokeStyle=C[2];g.lineWidth=2;g.beginPath();g.moveTo(x,y);g.lineTo(x-W*.09,y+H*.063);g.stroke()}}
  /* chute lente et éclats argentés */
  for(const p of fall){const y=((p.y+t*p.v)%1.1)-.05,x=p.x*W+Math.sin(t*1.4+p.p)*28;petal(x,y*H,p.s,t*1.3+p.p,p.c,.8*ease(t/1.2))}
  for(let i=0,n=N(30);i<n;i++){const s=Math.pow(Math.abs(Math.sin(t*2+i*2.4)),6);disc(((i*.618)%1)*W,((i*.381)%1)*H,1+s*2.5,C[2],s*ease(t))}
  /* éclosion */
  if(boom>0&&boom<2.2){const k=ease(boom/2.2);for(const p of burst){const d=big*.75*p.v*k;petal(cx+Math.cos(p.a)*d,cy+Math.sin(p.a)*d,p.s*(1.4-k*.6),p.a+boom*p.r,p.c,1-boom/2.2)}
   for(let i=0;i<3;i++){const q=(boom-i*.15)/.9;if(q>0&&q<1){g.globalAlpha=1-q;g.strokeStyle=C[i+1];g.lineWidth=14*(1-q)+2;g.beginPath();g.arc(cx,cy,cw*.4+ease(q)*big*.65,0,TAU);g.stroke()}}}
  g.restore();requestAnimationFrame(frame)}
 requestAnimationFrame(frame)}

/* musique originale synthétisée ; « Passer » la coupe */
function sfxM(sh){
 [392,466,523,622,698,784].forEach((f,i)=>tone(f,.2+i*.45,1.1,"triangle",.05));
 noise(T.BLOOM,.8,.05);tone(98,T.BLOOM,3,"sine",.14,196);
 for(let i=0;i<10;i++)noise(T.STORM+i*.17,.12,.05+i*.012);
 tone(147,T.PULL,.7,"sawtooth",.07,880);noise(T.BOOM,1.1,.35);tone(58,T.BOOM,2,"sine",.22,34);
 [523,622,784,932,1047].forEach((f,i)=>tone(f,T.CARD+.3+i*.1,1.8,"triangle",.06));
 if(sh)for(let i=0;i<8;i++)tone(1800+i*250,T.NAME+i*.07,.2,"sine",.05)}

function apply(res,c){
 const ov=document.getElementById("ov");if(!ov||!ov.querySelector(".pk"))return;
 stopSnd();window.MGK=(window.MGK||0)+1;sfxM(c.sh);
 ov.querySelectorAll(":scope > .pk,:scope > .ff,:scope > .sfl,:scope > .sban").forEach(e=>e.remove());
 const sk=ov.querySelector(".skip");if(sk)sk.style.setProperty("--k",T.END+"s");
 ov.querySelectorAll(".grid .k.res").forEach(e=>{e.style.animationDelay="0s"});
 const bt=ov.querySelector(".bt");if(bt)bt.style.animationDelay="0s";
 const calm=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
 const name=c.n.toUpperCase().split("").map((l,i)=>`<i style="animation-delay:${(T.NAME+i*.06).toFixed(2)}s">${l==" "?"&nbsp;":l}</i>`).join("");
 const root=document.createElement("div");root.className="jmp"+(calm?" calm":"");
 root.innerHTML=`<div class="jmp-bg"></div><div class="jmp-holo"></div>
 <div class="jmp-slot"><div class="jmp-in"><div class="jmp-3d"><div class="jmp-halo"></div>${kard(c,0,"res")}</div></div></div>
 <canvas class="jmp-cv"></canvas><div class="jmp-flash"></div>
 <div class="jmp-name" aria-label="${c.n}">${name}</div>
 <div class="jmp-sub">${c.sh?"✨ SHINY · ":""}LR – LE JARDIN DES MILLE PÉTALES</div>
 <button class="jmp-go">${res.length>1?"Voir mes cartes":"Continuer"}</button>`;
 ov.classList.add("jp-on");ov.appendChild(root);
 root.querySelector(".jmp-go").onclick=()=>{
  sfx("click");
  if(res.length==1)return render();
  window.SPT=Date.now()+350;root.classList.add("out");
  setTimeout(()=>{root.remove();ov.classList.remove("jp-on");if(sk)sk.remove()},290)};
 startFx(root,root.querySelector(".jmp-cv"),root.querySelector(".jmp-slot"),calm)}

/* bouton de test, compte admin uniquement */
window.tstPetales=function(){if(!ADM())return;sfx("click");const p=POOL.find(is);if(!p)return;FCARD=p.n;summon(1,0)};
function testBtn(){if(TAB!="gacha")return;const t=document.querySelector(".tst");if(t&&!t.querySelector(".tstpt")){const b=document.createElement("button");b.className="tstpt";b.textContent="🧪 Pétales";b.setAttribute("onclick","tstPetales()");t.appendChild(b)}}

const prevRender=render;
render=function(res,fake){
 const c=!SKIP&&TAB=="gacha"&&res&&res.find(is);
 const r=prevRender.call(this,res,c?false:fake);
 if(c){try{apply(res,c)}catch(e){console.error(e)}}
 testBtn();return r};
testBtn();
})();
