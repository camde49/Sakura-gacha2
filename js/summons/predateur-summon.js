/* =====================================================================
   Drop LR « L'Éveil du Prédateur » (carte visée par son code d'image permLu)
   Ne touche ni aux taux, ni à la pity, ni au tirage. La vraie carte du jeu (kard)
   est affichée ; les effets sont dessinés autour. Temps (secondes) : objet T.
   ===================================================================== */
(function(){
"use strict";
const CODE="permLu",is=x=>!!(x&&ART[x.n]&&ART[x.n].n==CODE);
const T={CHARGE:1.4,BOOM:3,CARD:3.25,NAME:3.9,SUB:4.6,END:5.6};
[CODE,CODE+"s"].forEach(n=>{const i=new Image();i.src="assets/images/"+n+".webp"});

const st=document.createElement("style");
st.textContent=`
#ov.pr-on{background:transparent}
#ov.pr-on>.grid,#ov.pr-on>.spot,#ov.pr-on>.bt{visibility:hidden}
#ov.pr-on>.skip{z-index:12;top:calc(14px + env(safe-area-inset-top,0px))}
.prd{--cw:min(54vw,34vh,270px);--ch:calc(var(--cw) * 4 / 3);position:absolute;inset:0;z-index:8;overflow:hidden;color:#f2f2f4;font-family:Impact,"Arial Narrow",system-ui,sans-serif;transition:opacity .28s}
.prd.out{opacity:0}
.prd>*{position:absolute}
.prd-bg{inset:0;background:radial-gradient(ellipse at 50% 46%,#2a1014 0%,#111215 52%,#000 100%);animation:prFade 1.1s both}
.prd-holo{inset:0;background:radial-gradient(circle at 18% 78%,rgba(150,10,25,.55),transparent 48%),radial-gradient(circle at 82% 20%,rgba(120,125,135,.3),transparent 48%),repeating-linear-gradient(0deg,rgba(255,255,255,.04) 0 1px,transparent 1px 7px);animation:prFade .8s ${T.BOOM}s both}
.prd-cv{inset:0;width:100%;height:100%;pointer-events:none}
.prd-slot{left:50%;top:46%;width:var(--cw);height:var(--ch);margin:calc(var(--ch) / -2) 0 0 calc(var(--cw) / -2);perspective:900px}
.prd-in,.prd-3d{position:absolute;inset:0}
.prd-in{animation:prZoom .4s ${T.CARD}s cubic-bezier(.18,.85,.25,1) both}
@keyframes prZoom{0%{opacity:0;transform:scale(1.9)}60%{opacity:1;transform:scale(.94)}100%{opacity:1;transform:none}}
.prd-halo{position:absolute;inset:-5px;border-radius:15px;box-shadow:0 0 0 2px #f2f2f4,0 0 24px 8px #e0202f,0 0 70px 24px rgba(120,0,15,.8);animation:prHalo .9s ease-in-out infinite alternate}
@keyframes prHalo{from{opacity:.65}to{opacity:1}}
.prd-slot .k{position:absolute;inset:0;width:100%;height:100%;box-sizing:border-box;animation:none!important;font-size:16px}
.prd-slot .k span{font-size:16px;font-family:system-ui,sans-serif;padding-bottom:8px}
.prd-flash{inset:0;pointer-events:none;background:linear-gradient(120deg,#fff,#fff);opacity:0;animation:prFlash .9s ${T.BOOM-.1}s ease-out both}
@keyframes prFlash{14%{opacity:.95}100%{opacity:0}}
.prd-name{left:0;right:0;top:calc(46% + var(--ch) / 2 + 16px);text-align:center;white-space:nowrap;font-weight:900;font-size:clamp(19px,min(6.2vw,4.6vh),42px);letter-spacing:.08em;pointer-events:none}
.prd-name i{display:inline-block;font-style:normal;text-shadow:0 0 6px #e0202f,0 0 18px #e0202f,3px 3px 0 #7a0010;animation:prLet .5s cubic-bezier(.2,1.5,.4,1) both}
@keyframes prLet{from{opacity:0;transform:translateY(24px) scale(1.7)}to{opacity:1;transform:none}}
.prd-sub{left:0;right:0;top:calc(46% + var(--ch) / 2 + 18px + clamp(32px,min(10vw,6.5vh),58px));text-align:center;font-weight:700;font-size:clamp(12px,3.4vw,16px);letter-spacing:.14em;color:#f2f2f4;text-shadow:0 0 10px #7a0010;animation:prFade .5s ${T.SUB}s both;pointer-events:none}
@keyframes prFade{from{opacity:0}to{opacity:1}}
.prd .prd-go{left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);min-width:190px;font:700 16px system-ui,sans-serif;color:#fff;background:linear-gradient(90deg,#8c0f1f,#d3202f);border:1px solid #f2f2f4;box-shadow:0 0 18px #e0202f;animation:prFade .4s ${T.END}s both}
.prd-cv{animation:prQuake .3s 1.8s,prQuake2 .3s 2.35s,prQuake .6s ${T.BOOM}s}
@keyframes prQuake{20%{transform:translate(-9px,5px)}40%{transform:translate(8px,-6px)}60%{transform:translate(-6px,-4px)}80%{transform:translate(4px,3px)}}
@keyframes prQuake2{25%{transform:translate(7px,4px)}55%{transform:translate(-8px,-3px)}80%{transform:translate(3px,-2px)}}
.prd.calm .prd-cv{animation:none}
.prd.calm .prd-flash{filter:opacity(.3)}
@media(max-height:520px){.prd-sub{display:none}.prd-name{top:calc(46% + var(--ch) / 2 + 6px)}.prd .prd-go{left:auto;right:14px;transform:none;min-width:0}}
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
 const mist=Array.from({length:N(26)},()=>({x:Math.random(),y:Math.random(),r:R(.18,.4),v:R(-.04,.04),p:R(0,TAU)}));
 const dust=Array.from({length:N(150)},(_,i)=>({a:R(0,TAU),r:R(.6,2.2),v:R(1,2.4),s:R(1.5,4.5),c:i%3?"#e0202f":"#050507"}));
 const speed=Array.from({length:N(70)},()=>({y:Math.random(),o:Math.random(),l:R(.15,.45),w:R(1,3.5),d:Math.random()<.5?1:-1}));
 /* griffures : [instant, x, y, angle, longueur] en proportion de l’écran / de la carte */
 const claws=[[.55,-.2,-.25,.9,1.3],[1.05,.25,.15,2.2,1.5],[1.8,-.75,.1,1.9,1],[2.35,.75,-.2,1.2,1],[2.75,0,0,.7,2],[T.CARD+.15,-.82,-.1,1.75,.9],[T.CARD+.4,.82,.1,1.4,.9]];
 const slash=(x,y,a,len,k,al)=>{const dx=Math.cos(a),dy=Math.sin(a);
  for(let i=-1;i<2;i++){const ox=x-dy*i*cw*.13,oy=y+dx*i*cw*.13,L=len*(i?.82:1),x0=ox-dx*L/2,y0=oy-dy*L/2,x1=x0+dx*L*k,y1=y0+dy*L*k,mx=(x0+x1)/2,my=(y0+y1)/2,w=cw*.028;
   [["#e0202f",2.4,.55],["#fff",1,1]].forEach(([c,m,o])=>{g.globalAlpha=al*o;g.fillStyle=c;g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(mx-dy*w*m,my+dx*w*m,x1,y1);g.quadraticCurveTo(mx+dy*w*m*.3,my-dx*w*m*.3,x0,y0);g.fill()})}};
 const ring=(r,c,w,al,dash)=>{g.globalAlpha=Math.max(0,al);g.strokeStyle=c;g.lineWidth=w;g.setLineDash(dash||[]);g.beginPath();g.arc(cx,cy,Math.max(0,r),0,TAU);g.stroke();g.setLineDash([])};
 const t0=performance.now();let lw=0,lh=0;
 function frame(now){
  if(!cv.isConnected)return;
  const t=(now-t0)/1000,boom=t-T.BOOM,big=Math.max(W,H),charge=ease((t-T.CHARGE)/1),pow=Math.pow(Math.max(0,Math.min(1,(t-2.3)/.7)),2);
  if(root.clientWidth!=lw||root.clientHeight!=lh){size();lw=root.clientWidth;lh=root.clientHeight}
  g.clearRect(0,0,W,H);g.save();
  if(t>T.CARD){const w=cw+14,h=ch+14;g.beginPath();g.rect(0,0,W,H);g.rect(cx-w/2,cy-h/2,w,h);g.clip("evenodd")}
  /* brume noire et grise */
  for(const m of mist){const x=(((m.x+t*m.v)%1+1)%1)*W,y=m.y*H+Math.sin(t+m.p)*20,r=m.r*big*.6,gr=g.createRadialGradient(x,y,0,x,y,r);
   gr.addColorStop(0,m.p>3?"rgba(105,108,118,.2)":"rgba(0,0,0,.45)");gr.addColorStop(1,"rgba(0,0,0,0)");g.globalAlpha=ease(t/1.2);g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)}
  /* deux éclats rouges dans le noir */
  const eye=Math.sin(Math.max(0,Math.min(1,(t-.7)/.8))*Math.PI);
  if(eye>0)for(const d of[-1,1]){const x=cx+d*cw*.3,y=cy-ch*.18;g.shadowColor="#ff1025";g.shadowBlur=30;g.globalAlpha=eye;g.fillStyle="#ff2a35";
   g.beginPath();g.ellipse(x,y,cw*.11,cw*.022*eye,d*-.28,0,TAU);g.fill();g.shadowBlur=0}
  /* cercle d’énergie sombre, qui se referme derrière la carte à la fin */
  if(charge>0){const close=boom>0?1.9-.95*ease((boom-.6)/.9):1.7-.55*charge-.5*pow;
   ring(cw*close,"#7a0010",12,.7*charge);ring(cw*close,"#f2f2f4",1.5,.7*charge,[30,12,4,12]);ring(cw*close*1.18,"#e0202f",3,.6*charge,[2,9])}
  /* particules en tourbillon, aspirées au centre puis en aura */
  for(const p of dust){const a=p.a+t*p.v*(1+pow*2),d=boom<0?cw*p.r*(1-.9*pow):cw*(.65+(p.r-.6)*.35)+Math.sin(t*5+p.a*9)*6;
   g.globalAlpha=charge;g.strokeStyle=p.c;g.lineWidth=p.s;g.lineCap="round";g.beginPath();g.ellipse(cx,cy,d,d*(boom<0?1:1.25),0,a-.22,a);g.stroke()}
  /* impacts successifs */
  for(const at of[1.8,2.35]){const k=(t-at)/.5;if(k>0&&k<1)ring(cw*.2+ease(k)*cw*1.6,"#9a9da6",10*(1-k)+1,1-k)}
  /* lignes de vitesse */
  if(boom>-.1&&boom<1)for(const s of speed){const k=(boom+.1)*2.2+s.o*.6-.4,x=s.d>0?k*W*1.3-W*.2:W*1.2-k*W*1.3;
   g.globalAlpha=Math.max(0,1-boom);g.fillStyle=s.o<.5?"#f2f2f4":"#8d919b";g.fillRect(x,s.y*H,W*s.l*s.d*-1,s.w)}
  /* onde de pression concentrique */
  if(boom>0)for(let i=0;i<6;i++){const k=(boom-i*.09)/.8;if(k>0&&k<1){const r=cw*.3+ease(k)*big*.7;ring(r,i%2?"#e0202f":"#f2f2f4",(i?4:22)*(1-k)+1,1-k)}}
  /* griffures */
  for(const c of claws){const age=t-c[0];if(age>0&&age<.6)slash(cx+c[1]*cw,cy+c[2]*ch,c[3],cw*c[4]*1.3,ease(age/.12),1-ease((age-.25)/.35)*(age>.25))}
  g.restore();
  /* distorsion : l’image des effets est décalée par bandes juste après l’impact */
  if(!calm&&boom>0&&boom<.35){const h=cv.height/18;g.save();g.setTransform(1,0,0,1,0,0);
   for(let i=0;i<18;i++)g.drawImage(cv,0,i*h,cv.width,h,Math.sin(i*1.9+t*60)*cv.width*.05*(1-boom/.35),i*h,cv.width,h);g.restore()}
  requestAnimationFrame(frame)}
 requestAnimationFrame(frame)}

/* sons synthétisés ; « Passer » les coupe */
function sfxM(sh){
 tone(48,0,3,"sawtooth",.08,70);
 [.55,1.05].forEach(d=>noise(d,.14,.18));
 [1.8,2.35].forEach(d=>{noise(d,.25,.28);tone(70,d,.4,"sine",.22,30)});
 tone(80,T.CHARGE,1.6,"sawtooth",.07,640);noise(T.BOOM,.9,.45);tone(52,T.BOOM,1.8,"square",.08,24);
 tone(196,T.NAME,.9,"sawtooth",.06,98);noise(T.NAME,.2,.25);[294,370,440].forEach(f=>tone(f,T.SUB,1.2,"triangle",.05));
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
 const root=document.createElement("div");root.className="prd"+(calm?" calm":"");
 root.innerHTML=`<div class="prd-bg"></div><div class="prd-holo"></div>
 <div class="prd-slot"><div class="prd-in"><div><div class="prd-halo"></div>${kard(c,0,"res")}</div></div></div>
 <canvas class="prd-cv"></canvas><div class="prd-flash"></div>
 <div class="prd-name" aria-label="${c.n}">${name}</div>
 <div class="prd-sub">${c.sh?"✨ SHINY · ":""}LEGENDARY RARE</div>
 <button class="prd-go">${res.length>1?"Voir mes cartes":"Continuer"}</button>`;
 ov.classList.add("pr-on");ov.appendChild(root);
 root.querySelector(".prd-go").onclick=()=>{
  sfx("click");
  if(res.length==1){root.classList.add("out");setTimeout(render,290);return}
  window.SPT=Date.now()+350;root.classList.add("out");
  setTimeout(()=>{root.remove();ov.classList.remove("pr-on");if(sk)sk.remove()},290)};
 startFx(root,root.querySelector(".prd-cv"),root.querySelector(".prd-slot"),calm)}


const prevRender=render;
render=function(res,fake){
 const c=!SKIP&&TAB=="gacha"&&res&&res.find(is);
 const r=prevRender.call(this,res,c?false:fake);
 if(c){try{apply(res,c)}catch(e){console.error(e)}}
 return r};
})();
