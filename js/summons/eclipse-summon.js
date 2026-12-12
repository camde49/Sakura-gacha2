/* =====================================================================
   Drop LR « L'Éclipse impériale » (animation originale, carte visée par son code permFz)
   Ne touche ni aux taux, ni à la pity, ni au tirage. La vraie carte du jeu (kard)
   est affichée ; les effets sont dessinés autour. Temps (secondes) : objet T.
   ===================================================================== */
(function(){
"use strict";
const CODE="permFz",is=x=>!!(x&&ART[x.n]&&ART[x.n].n==CODE);
const T={ECL:1.3,FALL:3.1,BOOM:4.5,CARD:4.75,NAME:5.4,SUB:6,END:7};
[CODE,CODE+"s"].forEach(n=>{const i=new Image();i.src="assets/images/"+n+".webp"});

const st=document.createElement("style");
st.textContent=`
#ov.ec-on{background:transparent}
#ov.ec-on>.grid,#ov.ec-on>.spot,#ov.ec-on>.bt{visibility:hidden}
#ov.ec-on>.skip{z-index:12;top:calc(14px + env(safe-area-inset-top,0px))}
.ecl{--cw:min(54vw,34vh,270px);--ch:calc(var(--cw) * 4 / 3);position:absolute;inset:0;z-index:8;overflow:hidden;color:#f2f2f4;font-family:Impact,"Arial Narrow",system-ui,sans-serif;transition:opacity .28s}
.ecl.out{opacity:0}
.ecl>*{position:absolute}
.ecl-bg{inset:0;background:radial-gradient(ellipse at 50% 46%,#24103f 0%,#0c0618 52%,#000 100%);animation:ecFade 1.1s both}
.ecl-holo{inset:0;background:radial-gradient(circle at 18% 78%,rgba(150,10,25,.55),transparent 48%),radial-gradient(circle at 82% 20%,rgba(150,70,255,.4),transparent 48%),repeating-linear-gradient(0deg,rgba(255,255,255,.04) 0 1px,transparent 1px 7px);animation:ecFade .8s ${T.BOOM}s both}
.ecl-cv{inset:0;width:100%;height:100%;pointer-events:none}
.ecl-slot{left:50%;top:46%;width:var(--cw);height:var(--ch);margin:calc(var(--ch) / -2) 0 0 calc(var(--cw) / -2);perspective:900px}
.ecl-in,.ecl-3d{position:absolute;inset:0}
.ecl-in{animation:ecZoom .4s ${T.CARD}s cubic-bezier(.18,.85,.25,1) both}
@keyframes ecZoom{0%{opacity:0;transform:scale(1.9)}60%{opacity:1;transform:scale(.94)}100%{opacity:1;transform:none}}
.ecl-halo{position:absolute;inset:-5px;border-radius:15px;box-shadow:0 0 0 2px #f2f2f4,0 0 24px 8px #a35cff,0 0 70px 24px rgba(255,200,110,.6);animation:ecHalo .9s ease-in-out infinite alternate}
@keyframes ecHalo{from{opacity:.65}to{opacity:1}}
.ecl-slot .k{position:absolute;inset:0;width:100%;height:100%;box-sizing:border-box;animation:none!important;font-size:16px}
.ecl-slot .k span{font-size:16px;font-family:system-ui,sans-serif;padding-bottom:8px}
.ecl-flash{inset:0;pointer-events:none;background:linear-gradient(120deg,#e6d2ff,#fff);opacity:0;animation:ecFlash .9s ${T.BOOM-.1}s ease-out both}
@keyframes ecFlash{14%{opacity:.95}100%{opacity:0}}
.ecl-name{left:0;right:0;top:calc(46% + var(--ch) / 2 + 16px);text-align:center;white-space:nowrap;font-weight:900;font-size:clamp(19px,min(6.2vw,4.6vh),42px);letter-spacing:.08em;pointer-events:none}
.ecl-name i{display:inline-block;font-style:normal;text-shadow:0 0 6px #a35cff,0 0 18px #a35cff,3px 3px 0 #5b1bb0;animation:ecLet .5s cubic-bezier(.2,1.5,.4,1) both}
@keyframes ecLet{0%{opacity:0;transform:translateX(-18px) skewX(-35deg);clip-path:inset(0 0 60% 0)}55%{opacity:1;transform:translateX(7px) skewX(20deg);clip-path:inset(55% 0 0 0)}100%{opacity:1;transform:none;clip-path:inset(-40%)}}
.ecl-sub{left:0;right:0;top:calc(46% + var(--ch) / 2 + 18px + clamp(32px,min(10vw,6.5vh),58px));text-align:center;font-weight:700;font-size:clamp(12px,3.4vw,16px);letter-spacing:.14em;color:#f2f2f4;text-shadow:0 0 10px #5b1bb0;animation:ecFade .5s ${T.SUB}s both;pointer-events:none}
@keyframes ecFade{from{opacity:0}to{opacity:1}}
.ecl .ecl-go{left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);min-width:190px;font:700 16px system-ui,sans-serif;color:#fff;background:linear-gradient(90deg,#5b1bb0,#b01850);border:1px solid #f2f2f4;box-shadow:0 0 18px #a35cff;animation:ecFade .4s ${T.END}s both}
.ecl-cv{animation:ecQuake .4s ${T.FALL}s,ecQuake .7s ${T.BOOM-.2}s}
@keyframes ecQuake{20%{transform:translate(-9px,5px)}40%{transform:translate(8px,-6px)}60%{transform:translate(-6px,-4px)}80%{transform:translate(4px,3px)}}
@keyframes ecQuake2{25%{transform:translate(7px,4px)}55%{transform:translate(-8px,-3px)}80%{transform:translate(3px,-2px)}}
.ecl.calm .ecl-cv{animation:none}
.ecl.calm .ecl-flash{filter:opacity(.3)}
@media(max-height:520px){.ecl-sub{display:none}.ecl-name{top:calc(46% + var(--ch) / 2 + 6px)}.ecl .ecl-go{left:auto;right:14px;transform:none;min-width:0}}
`;
document.head.appendChild(st);

function startFx(root,cv,slot,calm){
 const g=cv.getContext("2d");if(!g)return;
 const R=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2;
 const small=Math.min(innerWidth,innerHeight)<600,N=n=>Math.round(n*(calm?.4:small?.6:1));
 const ease=x=>1-Math.pow(1-Math.max(0,Math.min(1,x)),3);
 let W=0,H=0,cx=0,cy=0,cw=0,ch=0;
 const size=()=>{const r=root.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,small?1.5:2);
  W=r.width;H=r.height;cw=slot.offsetWidth;ch=slot.offsetHeight;cx=W/2;cy=H*.46;
  cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0)};
 size();
 const stars=Array.from({length:N(120)},()=>({x:Math.random(),y:Math.random(),s:R(.6,2.2),p:R(0,TAU)}));
 const shards=Array.from({length:N(54)},(_,i)=>({a:R(0,TAU),r:R(.8,2),v:R(.25,.8),s:R(7,24),spin:R(-3,3),c:["#5b1bb0","#a35cff","#e6d2ff","#ffc86e"][i%4]}));
 const burst=Array.from({length:N(110)},(_,i)=>({a:R(0,TAU),v:R(.25,1),s:R(5,20),c:["#a35cff","#ff4d85","#fff","#ffc86e"][i%4]}));
 const shard=(x,y,s,rot,c,al)=>{g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=Math.max(0,Math.min(1,al));g.fillStyle=c;g.beginPath();g.moveTo(0,-s);g.lineTo(s*.35,0);g.lineTo(0,s*.7);g.lineTo(-s*.3,-s*.1);g.fill();g.restore()};
 const t0=performance.now();let lw=0,lh=0;
 function frame(now){
  if(!cv.isConnected)return;
  const t=(now-t0)/1000,boom=t-T.BOOM,big=Math.max(W,H),fall=Math.pow(Math.max(0,Math.min(1,(t-T.FALL)/(T.BOOM-T.FALL))),3);
  if(root.clientWidth!=lw||root.clientHeight!=lh){size();lw=root.clientWidth;lh=root.clientHeight}
  g.clearRect(0,0,W,H);g.save();
  if(t>T.CARD){const w=cw+14,h=ch+14;g.beginPath();g.rect(0,0,W,H);g.rect(cx-w/2,cy-h/2,w,h);g.clip("evenodd")}
  /* étoiles, aspirées pendant l’effondrement */
  for(const p of stars){const k=boom<0?1-fall*.85:1,x=cx+(p.x*W-cx)*k,y=cy+(p.y*H-cy)*k;g.globalAlpha=ease(t)*(.4+.6*Math.abs(Math.sin(t*2+p.p)));g.fillStyle="#fff";g.fillRect(x,y,p.s,p.s)}
  /* éclipse : disque noir et couronne, derrière la carte */
  const e=ease((t-T.ECL)/1.4),r=cw*1.05*e*(boom<0?1-.75*fall:ease(boom/.5))*(1+.03*Math.sin(t*9));
  if(e>0&&r>1){const gr=g.createRadialGradient(cx,cy,r*.8,cx,cy,r*2);gr.addColorStop(0,"rgba(255,230,190,.95)");gr.addColorStop(.12,"rgba(180,90,255,.75)");gr.addColorStop(.5,"rgba(176,24,80,.28)");gr.addColorStop(1,"rgba(0,0,0,0)");
   g.globalAlpha=1;g.fillStyle=gr;g.fillRect(0,0,W,H);
   g.strokeStyle="#ffc86e";g.lineWidth=2;for(let i=0;i<48;i++){const a=i/48*TAU+t*.15,l=r*(1.15+.35*Math.abs(Math.sin(t*3+i*1.7)));g.globalAlpha=.5;g.beginPath();g.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);g.lineTo(cx+Math.cos(a)*l,cy+Math.sin(a)*l);g.stroke()}
   g.globalAlpha=1;g.fillStyle="#030106";g.beginPath();g.arc(cx,cy,r,0,TAU);g.fill()}
  g.globalCompositeOperation="lighter";
  /* piliers de lumière */
  const pil=ease((t-2)/.8)*(boom<0?1:1-ease(boom));
  if(pil>0)for(let i=0;i<6;i++){const side=i<3?-1:1,x=cx+side*(cw*.75+(i%3)*cw*.38),h=H*ease((t-2-(i%3)*.2)/.6),w=cw*.07;g.globalAlpha=.3*pil;g.fillStyle="#a35cff";g.fillRect(x-w,H-h,w*2,h);g.globalAlpha=.8*pil;g.fillStyle="#e6d2ff";g.fillRect(x-1,H-h,2,h)}
  /* éclats de cristal en orbite, puis engloutis */
  for(const p of shards){const a=p.a+t*p.v*(1+fall*5),d=cw*p.r*(boom<0?1-.95*fall:.75+(p.r-.8)*.5+Math.max(0,.6-boom)*3);
   shard(cx+Math.cos(a)*d,cy+Math.sin(a)*d*(boom<0?.55+fall*.45:1),p.s,t*p.spin,p.c,.85*ease((t-.8)/1))}
  /* fractures de l’espace */
  if(fall>0&&boom<.2)for(let i=0;i<9;i++){const a=i/9*TAU+.4;g.globalAlpha=fall;g.strokeStyle=i%2?"#ff4d85":"#e6d2ff";g.lineWidth=2;g.beginPath();g.moveTo(cx,cy);
   for(let k=1;k<=6;k++){const d=big*.11*k*ease((t-T.FALL)/.8),j=(k%2?.09:-.07);g.lineTo(cx+Math.cos(a+j)*d,cy+Math.sin(a+j)*d)}g.stroke()}
  /* explosion à plusieurs couches */
  if(boom>0){if(boom<2){const k=ease(boom/2);for(const p of burst){const d=big*.75*p.v*k;shard(cx+Math.cos(p.a)*d,cy+Math.sin(p.a)*d,p.s*(1.4-k*.6),p.a+boom*4,p.c,1-boom/2)}}
   for(let i=0;i<5;i++){const k=(boom-i*.13)/1;if(k>0&&k<1){g.globalAlpha=1-k;g.strokeStyle=["#fff","#a35cff","#ff4d85","#ffc86e","#5b1bb0"][i];g.lineWidth=26*(1-k)+2;g.beginPath();g.arc(cx,cy,cw*.3+ease(k)*big*.75,0,TAU);g.stroke()}}}
  g.restore();requestAnimationFrame(frame)}
 requestAnimationFrame(frame)}

/* sons synthétisés ; « Passer » les coupe */
function sfxM(sh){
 [98,117,147].forEach(f=>tone(f,.2,2.8,"sawtooth",.03));
 tone(49,T.ECL,3,"sine",.2,65);[2,2.2,2.4].forEach(d=>noise(d,.3,.14));
 tone(392,T.FALL,1.3,"sawtooth",.07,40);noise(T.BOOM-.15,1.4,.5);tone(46,T.BOOM,2.2,"square",.09,22);
 [294,349,440,587].forEach((f,i)=>tone(f,T.NAME+i*.1,1.7,"triangle",.06));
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
 const root=document.createElement("div");root.className="ecl"+(calm?" calm":"");
 root.innerHTML=`<div class="ecl-bg"></div><div class="ecl-holo"></div>
 <div class="ecl-slot"><div class="ecl-in"><div><div class="ecl-halo"></div>${kard(c,0,"res")}</div></div></div>
 <canvas class="ecl-cv"></canvas><div class="ecl-flash"></div>
 <div class="ecl-name" aria-label="${c.n}">${name}</div>
 <div class="ecl-sub">${c.sh?"✨ SHINY · ":""}LEGENDARY RARE</div>
 <button class="ecl-go">${res.length>1?"Voir mes cartes":"Continuer"}</button>`;
 ov.classList.add("ec-on");ov.appendChild(root);
 root.querySelector(".ecl-go").onclick=()=>{
  sfx("click");
  if(res.length==1){root.classList.add("out");setTimeout(render,290);return}
  window.SPT=Date.now()+350;root.classList.add("out");
  setTimeout(()=>{root.remove();ov.classList.remove("ec-on");if(sk)sk.remove()},290)};
 startFx(root,root.querySelector(".ecl-cv"),root.querySelector(".ecl-slot"),calm)}


const prevRender=render;
render=function(res,fake){
 const c=!SKIP&&TAB=="gacha"&&res&&res.find(is);
 const r=prevRender.call(this,res,c?false:fake);
 if(c){try{apply(res,c)}catch(e){console.error(e)}}
 return r};
})();
