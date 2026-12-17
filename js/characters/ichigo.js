/* =====================================================================
   ICHIGO (Soul Society) — UR, booster Permanent : kit, Zangetsu, Bankai, animations
   À charger après solo.js, permanent-kits.js et byakuya.js, avant buffs.js.
   Les stats restent celles de la carte (dont le bonus UR de buffs.js).
   Image facultative du passif : assets/images/zangetsu.webp (fond transparent).
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||typeof mkU0!="function"||typeof doAct!="function"||typeof av!="function"||typeof btMove!="function"||!window.SOLO)return;
const NAME="Ichigo (Soul Society)",{FO,STK}=window.SOLO;
const CFG={base:110,adv:140,ult:230,
 zgMax:.8,zgBoost:1.7,          /* passif : chance = PV manquants (max 80 %), dégâts +70 % */
 bkRound:4,bkStat:1.6,bkSpd:2,  /* Bankai : après 3 tours complets ; stats +60 %, vitesse +100 % */
 video:"assets/video/ichigo-bankai.mp4",ghost:"assets/images/zangetsu.webp"};
const P=p=>Math.round(p*.6*100)/100,wait=ms=>new Promise(r=>setTimeout(r,ms));
const isI=u=>!!(u&&u.icK&&u.n===NAME&&!u.isCl&&u.mv);
const lg=s=>{if(B&&B.log)B.log.push(s)};

PS.pic1=["Zangetsu","À chaque attaque, plus Ichigo a perdu de PV, plus il a de chances (80 % maximum) de faire apparaître Zangetsu : les dégâts de cette attaque sont augmentés de 70 %."];
PS.pic2=["Bankai","Après 3 tours, si Zangetsu est déjà apparu une fois : action libre Bankai. Toutes les stats +60 %, vitesse +100 %."];
const M0={k:0,t:"p",nm:"Coup d’épée",pw:P(CFG.base),so:1,pre:1,vfx:"icSlash",ds:"Inflige 110 % de l’attaque à 1 ennemi."};
const M1={k:1,t:"s",nm:"Zangetsu !",pw:P(CFG.adv),so:1,pre:1,vfx:"icZan",ds:"Inflige 140 % de l’attaque spéciale à 1 ennemi."};
const M2={k:2,t:"s",nm:"Getsuga Tensho",pw:P(CFG.ult),so:1,pre:1,vfx:"icGetsu",ds:"Inflige 230 % de l’attaque spéciale à 1 ennemi."};

const _mk=mkU0;
mkU0=function(c,side,sh){const u=_mk.apply(this,arguments);
 if(u&&u.n===NAME&&u.mv&&u.mv[1]&&!u.icK){u.icK=1;const cd=u.mv[1].cd;
  u.mv[0]={...M0};u.mv[1]={...M1,cd:cd!=null?cd:2};u.mv[2]={...M2};u.ps=["pic1","pic2"]}
 return u};

/* ---------- Passif : la copie boostée de l'attaque ne vit que le temps de l'action ---------- */
const _da=doAct;
doAct=function(u,k,t){
 if(!isI(u)||!u.mv[k])return _da.apply(this,arguments);
 const orig=u.mv[k];u.icZ=0;
 if(Math.random()<Math.min(CFG.zgMax,Math.max(0,1-u.hp/u.mh))){
  u.icZ=1;u.zgSeen=1;u.mv[k]={...orig,pw:orig.pw*CFG.zgBoost};lg(`🌙 Zangetsu apparaît derrière ${u.n} : dégâts +70 % !`)}
 try{return _da.apply(this,arguments)}finally{u.mv[k]=orig}};

/* ---------- Bankai (action libre, case 4) ---------- */
const ready=u=>isI(u)&&!!B&&!u.icBk&&u.zgSeen&&u.hp>0&&!(u.imm>0)&&B.round>=CFG.bkRound;
function bankai(u){if(u.icBk)return;u.icBk=1;u.fst=u.fst||{};
 for(const s of STK)u.fst[s]=(u.fst[s]||1)*(s=="spd"?CFG.bkSpd:CFG.bkStat);
 u.artO="icBk";u.fx="BANKAI";if(u.mv[4])u.mv[4]={...u.mv[4],sm:"Utilisé"};
 if(B){B.icOst=1;lg(`🌙 ${u.n} : BANKAI — Tensa Zangetsu !`)}}
const _av=av;
av=function(u){const a=_av.apply(this,arguments);
 if(isI(u)&&!u.icBk){
  const ok=ready(u);
  u.mv[4]={k:4,t:"s",nm:"Bankai",so:1,sup:1,self:1,fa:"ich",sm:!u.zgSeen?"Zangetsu requis":B&&B.round<CFG.bkRound?`Tour ${CFG.bkRound}`:"1×",
   ds:"Action libre (1 fois) : toutes les stats +60 %, vitesse +100 %. Disponible après 3 tours si Zangetsu est déjà apparu."};
  if(ok&&!a.includes(4))a.push(4)}
 return a};
function video(){return new Promise(res=>{
 const root=document.createElement("div"),frame=document.createElement("div"),v=document.createElement("video");
 let done=0,tm=0,tap=null,started=0,fs=0;
 root.style.cssText="position:fixed;inset:0;width:100vw;height:100dvh;z-index:2147483647;background:#020208;overflow:hidden;display:flex;align-items:center;justify-content:center;touch-action:manipulation";
 root.innerHTML='<div class="icb-bg"></div><div class="icb-ring"></div><div class="icb-slash"></div><div class="icb-title">BANKAI</div><div class="icb-sub">Tensa Zangetsu</div><div class="icb-flash"></div>';
 document.body.appendChild(root);
 const enter=()=>{try{const f=root.requestFullscreen||root.webkitRequestFullscreen;if(f){const p=f.call(root);if(p&&p.then)p.then(()=>{fs=1}).catch(()=>{})}}catch(e){}
  try{if(screen.orientation&&screen.orientation.lock){const p=screen.orientation.lock("landscape");if(p&&p.catch)p.catch(()=>{})}}catch(e){}};
 enter();
 const style=document.createElement("style");style.textContent=".icb-bg{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 55%,#142b58 0,#080b19 38%,#000 78%);animation:icbPulse 1.4s ease-in-out infinite alternate}.icb-ring{position:absolute;width:min(78vw,65vh);aspect-ratio:1;border:2px solid #b9d9ff;border-radius:50%;box-shadow:0 0 25px #6aaaff,inset 0 0 35px #6aaaff;opacity:0;animation:icbRing 1.4s ease-out forwards}.icb-slash{position:absolute;width:150vw;height:3px;background:linear-gradient(90deg,transparent,#fff,#a9d8ff,transparent);box-shadow:0 0 22px #8acbff;transform:rotate(-28deg) scaleX(0);animation:icbSlash .7s .65s ease-out forwards}.icb-title{position:relative;color:#fff;font:1000 clamp(52px,15vw,120px)/1 system-ui;letter-spacing:.28em;text-shadow:0 0 18px #76baff,0 0 48px #287bff;opacity:0;transform:scale(1.35);animation:icbTitle .7s .25s ease-out forwards}.icb-sub{position:absolute;top:calc(50% + clamp(48px,12vw,90px));color:#d7eaff;font:700 clamp(13px,3.8vw,25px) system-ui;letter-spacing:.35em;opacity:0;animation:icbSub .6s .65s ease forwards}.icb-flash{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;animation:icbFlash .45s 1.45s ease-out forwards}@keyframes icbPulse{to{filter:brightness(1.8)}}@keyframes icbRing{0%{opacity:0;transform:scale(.3)}35%{opacity:1}100%{opacity:0;transform:scale(1.8)}}@keyframes icbSlash{to{transform:rotate(-28deg) scaleX(1)}}@keyframes icbTitle{to{opacity:1;transform:scale(1);letter-spacing:.12em}}@keyframes icbSub{to{opacity:1}}@keyframes icbFlash{0%{opacity:0}35%{opacity:.95}100%{opacity:0}}";
 document.head.appendChild(style);
 const end=()=>{if(done)return;done=1;clearTimeout(tm);try{v.pause()}catch(e){}try{const x=document.exitFullscreen||document.webkitExitFullscreen;if(x&&document.fullscreenElement)x.call(document)}catch(e){}try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}root.remove();style.remove();res()};
 const start=()=>{if(started||done)return;started=1;if(tap)tap.remove();root.innerHTML="";frame.style.cssText="position:absolute;inset:0;width:100%;height:100%;overflow:hidden;background:#000";
  const W=innerWidth,H=innerHeight; if(H>W)frame.style.cssText=`position:absolute;top:0;left:${W}px;width:${H}px;height:${W}px;transform-origin:0 0;transform:rotate(90deg);overflow:hidden;background:#000`;
  v.src=CFG.video;v.preload="auto";v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("webkit-playsinline","");v.controls=false;v.style.cssText="display:block;width:100%;height:100%;object-fit:cover;background:#000";
  frame.appendChild(v);root.appendChild(frame);
  try{const f=root.requestFullscreen||root.webkitRequestFullscreen;if(f&&!document.fullscreenElement){const p=f.call(root);if(p&&p.catch)p.catch(()=>{})}}catch(e){}
  v.onended=end;v.onerror=end;const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;const q=v.play();if(q&&q.catch){tap=document.createElement("div");tap.textContent="Touche l’écran pour lancer le Bankai";tap.style.cssText="position:absolute;inset:0;z-index:5;display:grid;place-items:center;background:#000b;color:#fff;font:700 20px system-ui;text-align:center;padding:24px";root.appendChild(tap);root.addEventListener("click",()=>{tap.remove();v.play().catch(end)},{once:true})}});
  tm=setTimeout(end,30000);root.addEventListener("dblclick",end,{once:true})};
 setTimeout(start,1900);
 })}const show=()=>(window.SGHUSH||(f=>f()))(video);
const _bm=btMove;
btMove=function(k){const b=B;
 if(k==4&&b&&b.cur&&isI(b.cur)){const u=b.cur;if(!b.res||b.over||b.busy||!ready(u))return;
  sfx("click");b.busy=1;bankai(u);
  Promise.resolve(show()).catch(e=>console.error("[ichigo]",e)).then(()=>{if(B===b){b.busy=0;rb()}});return}
 return _bm.apply(this,arguments)};
if(typeof btAI=="function"){const _ai=btAI;
 btAI=function(u){if(ready(u)){bankai(u);(B.fr=B.fr||[]).push({trf:1,fn:show})}return _ai.apply(this,arguments)}}

/* ---------- Animations (canvas) ---------- */
const st=document.createElement("style");
st.textContent=".icBk{background-image:url(assets/images/ichigo-bankai.webp);background-size:cover;background-position:center top}";
document.head.appendChild(st);
const R=(a,b)=>a+Math.random()*(b-a),cl=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-cl(x),3);
const snd=(...a)=>{try{tone(...a)}catch(e){}},nz=(...a)=>{try{noise(...a)}catch(e){}};
function ctx(u,v){const a=uEl(u),t=FO(u).find(z=>z.va==v),e=t&&uEl(t);return a&&e?{a,e,A:ctr(a),T:ctr(e),s:Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620))}:null}
function stage(ms,draw){const c=document.createElement("canvas"),d=Math.min(devicePixelRatio||1,1.5);
 c.width=innerWidth*d;c.height=innerHeight*d;c.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9100";
 document.body.appendChild(c);const g=c.getContext("2d"),t0=performance.now();g.scale(d,d);
 return new Promise(res=>{const f=n=>{const t=n-t0;if(t>=ms){c.remove();return res()}
  g.clearRect(0,0,innerWidth,innerHeight);try{draw(g,t)}catch(e){console.error("[ichigo]",e);c.remove();return res()}requestAnimationFrame(f)};requestAnimationFrame(f)})}
function glow(g,x,y,r,col,al){if(al<=0)return;g.save();g.globalAlpha=cl(al);const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,"rgba(0,0,0,0)");g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
function moon(g,x,y,ang,r,w,edge,core,al){if(al<=0)return;g.save();g.translate(x,y);g.rotate(ang);g.globalAlpha=cl(al);
 g.shadowColor=edge;g.shadowBlur=28;
 for(const[k,c]of[[1,edge],[.55,core]]){g.fillStyle=c;g.beginPath();g.moveTo(r*Math.cos(-1.3),r*Math.sin(-1.3));g.arc(0,0,r,-1.3,1.3);g.quadraticCurveTo(1.73*r-w*k*2,0,r*Math.cos(-1.3),r*Math.sin(-1.3));g.fill()}
 g.restore()}
function blade(g,x,y,ang,len,col){g.save();g.translate(x,y);g.rotate(ang);g.shadowColor=col;g.shadowBlur=20;
 g.fillStyle="#1c1c22";g.fillRect(-len*.25,-3,len*.25,6);g.beginPath();g.moveTo(0,-6);g.lineTo(len*.9,-7);g.lineTo(len,0);g.lineTo(0,6);g.fill();
 g.strokeStyle=col;g.lineWidth=2.5;g.stroke();g.restore()}
function hurt(e,amp){e.animate([{transform:"none",filter:"brightness(2.6)"},{transform:`translateX(${amp}px)`},{transform:`translateX(${-amp*.7}px)`},{transform:`translateX(${amp*.3}px)`},{transform:"none",filter:"none"}],{duration:420})}
/* apparition du passif : grande silhouette translucide derrière la carte */
async function zangetsu(u){if(!u.icZ)return;u.icZ=0;const a=uEl(u);if(!a)return;
 const r=a.getBoundingClientRect(),d=document.createElement("div"),w=r.width*2.6,h=w,x=(w-r.width)/2,y=h*.7;   /* le visage dépasse au-dessus de la carte */
 /* découpe à l'emplacement de la carte : l'image paraît derrière elle, sans toucher aux z-index du combat */
 const hole=`polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${x}px ${y}px,${x+r.width}px ${y}px,${x+r.width}px ${y+r.height}px,${x}px ${y+r.height}px,${x}px ${y}px)`;
 d.style.cssText=`position:fixed;left:${r.left-x}px;top:${r.top-y}px;width:${w}px;height:${h}px;clip-path:${hole};pointer-events:none;z-index:9000;display:flex;justify-content:center;font:900 ${r.width*.55}px serif;color:#cfe0ff;text-shadow:0 0 18px #3b6dff;background:radial-gradient(ellipse,rgba(40,70,190,.75),rgba(5,5,20,.6) 40%,transparent 70%)`;
 d.textContent="斬月";
 const im=new Image();im.onload=()=>{d.textContent="";d.style.background=`url(${CFG.ghost}) center/contain no-repeat`};im.src=CFG.ghost;
 document.body.appendChild(d);snd(90,0,.8,"sine",.15,200);
 await d.animate([{opacity:0,transform:"scale(.85)"},{opacity:.6,transform:"scale(1)",offset:.3},{opacity:.6,offset:.75},{opacity:0,transform:"scale(1.08)"}],{duration:1100}).finished.catch(()=>{});
 d.remove()}

NV.icSlash=async(u,v)=>{await zangetsu(u);const c=ctx(u,v);if(!c)return;const{a,e,A,T,s}=c,dx=T.x-A.x,dy=T.y-A.y,ang=Math.atan2(dy,dx),z=a.style.zIndex;a.style.zIndex=10;
 a.animate([{transform:"none"},{transform:`translate(${dx*.72}px,${dy*.72}px)`,offset:.4},{transform:`translate(${dx*.72}px,${dy*.72}px)`,offset:.65},{transform:"none"}],{duration:900});
 let hit=0;await stage(900,(g,t)=>{const q=cl(t/360),x=A.x+dx*.72*ease(q),y=A.y+dy*.72*ease(q);
  if(t<600){blade(g,x,y,ang-1.6+ease((t-300)/200)*2.4,95*s,"#ffd438");glow(g,x,y,80*s,"rgba(255,212,56,.7)",.8)}
  if(t>370){const k=(t-370)/400;moon(g,T.x-50*s,T.y,0,70*s,26*s,"#ffc400","#fff7c2",1-k);if(!hit){hit=1;hurt(e,14);nz(0,.15,.4);snd(1800,0,.12,"sawtooth",.1,400)}}});
 a.style.zIndex=z};

NV.icZan=async(u,v)=>{await zangetsu(u);const c=ctx(u,v);if(!c)return;const{a,e,A,T,s}=c;
 const fl=Array.from({length:60},()=>({x:R(-1,1),t:R(0,1100),h:R(90,190),r:R(14,32)}));
 a.animate([{filter:"none"},{filter:"brightness(1.3) drop-shadow(0 0 22px #ffc400)",offset:.7},{filter:"none"}],{duration:2000});
 let hit=0;snd(110,0,1.4,"sawtooth",.07,500);
 await stage(2500,(g,t)=>{
  if(t<1700){const al=cl(t/300)*cl((1700-t)/200);
   for(const f of fl){const k=((t+f.t)%1100)/1100;glow(g,A.x+f.x*55*s*(1-k*.5),A.y+55*s-k*f.h*s,f.r*s*(1-k*.6),"rgba(255,200,30,.8)",al*Math.sin(k*Math.PI))}
   blade(g,A.x,A.y-30*s,-Math.PI/2+(t>1500?cl((t-1500)/200)*1.8*(T.x>=A.x?1:-1):0),130*s,"#ffd438")}
  if(t>1550){const k=ease((t-1550)/300),al=cl((2500-t)/450),top=T.y-innerHeight*.6,y=top+(T.y+150*s-top)*k;
   const gr=g.createLinearGradient(T.x-45*s,0,T.x+45*s,0);gr.addColorStop(0,"rgba(255,170,0,0)");gr.addColorStop(.5,"#fffbe0");gr.addColorStop(1,"rgba(255,170,0,0)");
   g.save();g.globalAlpha=al;g.fillStyle=gr;g.fillRect(T.x-45*s,top,90*s,y-top);g.restore();
   moon(g,T.x,y-120*s,Math.PI/2,130*s,45*s,"#ffc400","#fff7c2",al);
   if(!hit&&k>.7){hit=1;hurt(e,24);nz(0,.45,.55);snd(70,0,.5,"sine",.3,30)}
   if(hit)glow(g,T.x,T.y,210*s,"rgba(255,220,90,.9)",al)}})};

NV.icGetsu=async(u,v)=>{await zangetsu(u);const c=ctx(u,v);if(!c)return;const{a,e,A,T,s}=c,ang=Math.atan2(T.y-A.y,T.x-A.x);
 const fl=Array.from({length:70},()=>({x:R(-1,1),t:R(0,900),h:R(80,200),r:R(14,34),k:Math.random()<.4}));
 a.animate([{filter:"none"},{filter:"brightness(1.2) drop-shadow(0 0 26px #1e5bff)",offset:.5},{filter:"none"}],{duration:2200});
 let boom=0;snd(60,0,1.3,"sawtooth",.1,300);
 await stage(3000,(g,t)=>{
  if(t<1500){const al=cl(t/300);
   for(const f of fl){const k=((t+f.t)%900)/900;glow(g,A.x+f.x*60*s,A.y+55*s-k*f.h*s,f.r*s,f.k?"rgba(0,0,10,.95)":"rgba(30,90,255,.8)",al*Math.sin(k*Math.PI))}
   const sw=t<1250?-1.5:-1.5+ease((t-1250)/200)*3;blade(g,A.x,A.y,ang+sw,135*s,"#2f7bff")}
  if(t>=1400&&t<2150){const q=cl((t-1400)/600),x=A.x+(T.x-A.x)*q*q,y=A.y+(T.y-A.y)*q*q,al=cl((2150-t)/150);
   if(t<1500)nz(0,.3,.3);
   for(let i=6;i>=0;i--){const d=i*26*s;moon(g,x-Math.cos(ang)*d,y-Math.sin(ang)*d,ang,(70+90*q)*s,(30+30*q)*s,i?"#1746c8":"#2f7bff","#02030c",al*(1-i/8))}}
  if(t>=2000){const q=t-2000,al=cl(1-q/900);
   if(!boom){boom=1;hurt(e,30);nz(0,.8,.6);snd(55,0,.8,"sine",.4,20)}
   glow(g,T.x,T.y,(140+q*.4)*s,"rgba(30,90,255,.95)",al);glow(g,T.x,T.y,90*s,"rgba(0,0,8,1)",al);
   g.save();g.globalAlpha=al;g.strokeStyle="#9fc2ff";g.lineWidth=7*s;g.beginPath();g.arc(T.x,T.y,(30+q*.45)*s,0,Math.PI*2);g.stroke();g.restore()}})};

(window.FORMVIEW=window.FORMVIEW||{})[NAME]=[{n:"Bankai",apply:u=>{bankai(u);u.mv[4]=undefined}}];
window.ICHIGO={CFG,bankai,ready};
})();
