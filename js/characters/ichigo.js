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
 if(!isI(u)||u.icBk||!u.mv[k])return _da.apply(this,arguments);
 const orig=u.mv[k];u.icZ=0;
 if(Math.random()<Math.min(CFG.zgMax,Math.max(0,1-u.hp/u.mh))){
  u.icZ=1;u.zgSeen=1;u.mv[k]={...orig,pw:orig.pw*CFG.zgBoost};lg(`🌙 Zangetsu apparaît derrière ${u.n} : dégâts +70 % !`)}
 try{return _da.apply(this,arguments)}finally{u.mv[k]=orig}};

/* ---------- Bankai (action libre, case 4) ---------- */
const ready=u=>isI(u)&&!!B&&!u.icBk&&u.zgSeen&&u.hp>0&&!(u.imm>0)&&B.round>=CFG.bkRound;
function bankai(u){if(u.icBk)return;u.icBk=1;const heal=Math.min(Math.max(0,u.mh-u.hp),Math.round(u.mh*.15));if(heal>0){u.hp+=heal;lg(`💙 ${u.n} récupère ${heal} PV (15 % de ses PV max.) grâce au Bankai.`)}u.fst=u.fst||{};
 for(const s of STK)u.fst[s]=(u.fst[s]||1)*(s=="spd"?CFG.bkSpd:CFG.bkStat);
 u.artO="icBk";u.fx="BANKAI";if(u.mv[4])u.mv[4]={...u.mv[4],sm:"Utilisé"};
 bkKit(u);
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
/* =====================================================================
   Kit BANKAI (Tensa Zangetsu) : remplace les 3 attaques et le passif à l'activation
   ===================================================================== */
const BK={dodge:.4,gauge:.5,spa:.3,low:.3,boost:1.5,laugh:"assets/audio/ichigo-hollow-laugh.mp3"};
const isB=u=>isI(u)&&!!u.icBk;
const Q=e=>{(B.fr=B.fr||[]).push(e)};
PS.pbk1=["Instinct du Bankai","40 % d’esquive. Attaque de base esquivée : contre-déplacement derrière l’ennemi, jauge d’ultime +50 % et Attaque spé +30 % (cumulable). 2 attaques esquivées d’affilée : attaque de base gratuite sur un ennemi au hasard."];
PS.pbk2=["Masque Hollow","Sous 30 % de PV (1 fois par combat) : jusqu’à la fin de son prochain tour, toutes les stats +50 % et 2 attaques."];
const B0={k:0,t:"p",nm:"Coup d’épée",pw:P(50),hits:3,so:1,pre:1,vfx:"icB3",ds:"Inflige 3 fois 50 % de l’attaque à 1 ennemi."};
const B1={k:1,t:"s",nm:"Afterimage",pw:0,so:1,pre:1,vfx:"icAfter",ds:"Force 1 ennemi à n’utiliser que son attaque de base sur Ichigo pendant 2 tours."};
const B2={k:2,t:"s",nm:"Getsuga Tensho",pw:P(340),so:1,pre:1,vfx:"icBGetsu",ds:"Inflige 340 % de l’attaque spéciale à 1 ennemi."};
function bkKit(u){const cd=u.mv[1]&&u.mv[1].cd;u.mv[0]={...B0};u.mv[1]={...B1,cd:cd!=null?cd:2};u.mv[2]={...B2};u.ps=["pbk1","pbk2"];u.icSt=0;lowHp(u)}

/* ---- Masque Hollow sous 30 % de PV ---- */
const fstMul=(u,m)=>{u.fst=u.fst||{};for(const s of STK)u.fst[s]=(u.fst[s]||1)*m};
function lowHp(u){if(!B||!isB(u)||u.icHol||u.hp<=0||u.hp>=u.mh*BK.low)return;
 u.icHol=1;u.icBz=1;fstMul(u,BK.boost);u.artO="icHl";u.fx="👹";lg(`👹 ${u.n} : le masque Hollow apparaît ! Stats +50 % et 2 attaques à son prochain tour.`);hollowFx(u)}
function endBoost(u){if(!u.icBz)return;u.icBz=0;fstMul(u,1/BK.boost);lg(`${u.n} : la poussée Hollow se dissipe.`)}
async function extraAct(u){const b=B;if(!b||b.over||u.hp<=0||u.imm>0)return;
 const prev={cur:b.cur,info:b.info};lg(`👹 ${u.n} attaque une seconde fois !`);
 [...b.P,...b.E].forEach(x=>{x.fx="";x.va=x.vs=""});b.cur=u;b.info=u;b.mv=null;rb();
 try{if(u.side=="e"){await wait(700);if(B!==b||b.over)return;btAI(u);if(b.pend){const f=b.pend;b.pend=null;await ultIntro(u,u.mv[2]);if(B!==b)return;f()}
   const po=await castAnim();if(B!==b)return;rb();po&&po();await kzChain()}
  else if(av(u).length)await new Promise(r=>{b.res=r;rb()})}
 catch(e){console.error("[ichigo]",e)}
 finally{if(B===b){endBoost(u);b.cur=prev.cur;b.info=prev.info;b.mv=null;rb()}}}

/* ---- Esquive et contre ---- */
if(typeof dgc=="function"){const _dg=dgc;dgc=function(d){let v=_dg.apply(this,arguments);if(isB(d))v=Math.min(.85,v+BK.dodge);return v}}
const _hit=hit;
hit=function(a,d,mv){const n=_hit.apply(this,arguments);
 if(isB(d)){if(hit.dg)d.icDg=1;else d.icGot=1;const g=hit.dg,c=hit.crit,ab=hit.ab;lowHp(d);hit.dg=g;hit.crit=c;hit.ab=ab}
 return n};
function counter(d,a,basic){
 if(basic)Q({fn:async()=>{if(d.hp<=0||d.imm>0)return;d.ch=Math.min(d.need,d.ch+Math.round(d.need*BK.gauge));
  const n=d.icSp=(d.icSp||0)+1;d.fst.spa*=(1+BK.spa*n)/(1+BK.spa*(n-1));d.fx="⚡+50 %";
  lg(`💨 ${d.n} contre ${a.n} : jauge d’ultime +50 %, Attaque spé +${30*n} %`);rb();await counterFx(d,a)}});
 if(++d.icSt>=2){d.icSt=0;const F=FO(d).filter(x=>x.hp>0);
  if(F.length)Q({u:d,k:3,t:F[Math.random()*F.length|0],txt:`🗡️ ${d.n} : 2 esquives d’affilée, il riposte !`,mvx:{...B0,k:3}})}}

/* ---- Actions : Afterimage, contre, 2e attaque ---- */
const _act=doAct;
doAct=function(u,k,t){
 const mv=u.mv[k],own=!!(B&&B.cur===u&&k<3),forced=u.tzm>0;
 const bz=own&&isB(u)?u.icBz:0;
 if(bz==1){u.icBz=2;Q({fn:()=>extraAct(u)})}
 [...B.P,...B.E].forEach(x=>{x.icDg=x.icGot=0});
 if(isB(u)&&k==1&&mv&&mv.vfx=="icAfter"){
  B.la=null;t=tauntOf(u)||t;u.cd=mv.cd;t.tzm=2;t.tzs=u;t.fx="🌀";u.vs=mv.vfx;t.va=mv.vfx;B.la={u,mv};
  lg(`${u.e} ${u.n} → Afterimage sur ${t.e} ${t.n} : attaque de base sur Ichigo pendant 2 tours`)}
 else _act.apply(this,arguments);
 if(forced&&own&&k==0)u.tzm--;
 for(const d of[...B.P,...B.E])if(isB(d)&&d!==u){
  if(d.icGot)d.icSt=0;else if(d.icDg&&d.hp>0&&d.side!==u.side)counter(d,u,!!(mv&&(mv.k===0||k===0)));}
 if(bz==2)endBoost(u)};

/* ---- Provocation d'Afterimage ---- */
const held=u=>u&&u.tzm>0&&u.tzs&&u.tzs.hp>0&&u.tzs.side!==u.side;
if(typeof tauntOf=="function"){const _to=tauntOf;tauntOf=function(u){return held(u)?u.tzs:_to.apply(this,arguments)}}
const _av2=av;av=function(u){const a=_av2.apply(this,arguments);return held(u)?[0]:a};
const _tick=kzTick;
kzTick=function(){_tick.apply(this,arguments);if(!B)return;for(const u of[...B.P,...B.E])if(isB(u)){if(u.icBz==2)endBoost(u);lowHp(u)}};

/* ---------- Animations Bankai ---------- */
const st2=document.createElement("style");
st2.textContent=".icHl{background-image:url(assets/images/ichigo-hollow.webp);background-size:cover;background-position:center top}";
document.head.appendChild(st2);
const RED="#e0001f",DARK="#070006";
function look(a){const el=a.querySelector(".ca")||a,c=getComputedStyle(el);return`background-image:${c.backgroundImage};background-size:${c.backgroundSize};background-position:${c.backgroundPosition};background-color:#111`}
/* double de la carte (image fixe) centré sur p */
function twin(a,p,al){const r=a.getBoundingClientRect(),d=document.createElement("div");d.style.cssText=look(a);
 Object.assign(d.style,{position:"fixed",left:p.x-r.width/2+"px",top:p.y-r.height/2+"px",width:r.width+"px",height:r.height+"px",borderRadius:"10px",pointerEvents:"none",zIndex:9050,opacity:al,boxShadow:`0 0 16px ${RED}`});
 document.body.appendChild(d);return d}
const cut=(g,T,ang,s,q)=>{if(q<0||q>1)return;g.save();g.translate(T.x,T.y);g.rotate(ang);g.globalAlpha=1-q*q;const L=(70+120*ease(q*2))*s;
 g.shadowColor=RED;g.shadowBlur=22;for(const[w,c]of[[17,RED],[8,DARK]]){g.fillStyle=c;g.beginPath();g.moveTo(-L,0);g.quadraticCurveTo(0,-w*s*(1-q*.6),L,0);g.quadraticCurveTo(0,w*s*(1-q*.6),-L,0);g.fill()}g.restore()};

NV.icB3=async(u,v)=>{const c=ctx(u,v);if(!c)return;const{a,e,A,T,s}=c,dx=T.x-A.x,dy=T.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,g0=80*s;
 const pts=[{x:T.x-ux*g0,y:T.y-uy*g0},{x:T.x+ux*g0,y:T.y+uy*g0},{x:T.x,y:T.y-130*s}],ang=[-.5,.6,1.45],w=twin(a,A,0);
 const vis=a.style.opacity;a.style.opacity=0;const hitAt=[260,620,1000];let n=0;
 await stage(1500,(g,t)=>{const i=t<430?0:t<800?1:t<1300?2:3,from=i==0?A:i<3?pts[i-1]:pts[2],to=i<3?pts[i]:A,t0=[0,430,800,1300][i],q=ease((t-t0)/150);
  const x=from.x+(to.x-from.x)*q,y=from.y+(to.y-from.y)*q;w.style.opacity=1;w.style.transform=`translate(${x-A.x}px,${y-A.y}px)`;
  if(q<1){g.save();g.strokeStyle=RED;g.lineWidth=10*s;g.globalAlpha=.5;g.beginPath();g.moveTo(from.x,from.y);g.lineTo(x,y);g.stroke();g.restore()}
  hitAt.forEach((h,j)=>cut(g,T,ang[j],s,(t-h)/380));
  if(n<3&&t>=hitAt[n]){n++;hurt(e,16);nz(0,.12,.4);snd(1900-n*300,0,.1,"sawtooth",.1,300)}});
 w.remove();a.style.opacity=vis};

NV.icAfter=async(u,v)=>{const c=ctx(u,v);if(!c)return;const{a,e,A,T,s}=c,N=10+(Math.random()*4|0),R0=82*s,list=[twin(a,A,1)];
 const vis=a.style.opacity;a.style.opacity=0;let turn=0,last=0;snd(200,0,2.2,"sawtooth",.05,1400);
 await stage(3000,(g,t)=>{const q=ease(t/320),back=ease((t-2720)/260);turn+=(t-last)*(.006+Math.min(t,2400)*.000007);last=t;
  const want=t<2450?Math.min(N,1+Math.floor(cl((t-350)/1800)*(N-1))):list.length;
  while(list.length<want){list.push(twin(a,A,.75));nz(0,.06,.2)}
  list.forEach((w,i)=>{const an=turn+i*Math.PI*2/list.length;let x=T.x+Math.cos(an)*R0,y=T.y+Math.sin(an)*R0*.6;
   x=A.x+(x-A.x)*q;y=A.y+(y-A.y)*q;w.style.transform=`translate(${x-A.x}px,${y-A.y}px) scale(.72)`;w.style.zIndex=Math.sin(an)>0?9052:9048;
   if(t>2400){if(i){w.style.opacity=.75*cl(1-(t-2400)/150)}else{w.style.transform=`translate(${(x-A.x)*(1-back)}px,${(y-A.y)*(1-back)}px) scale(${.72+.28*back})`}}});
  if(t>300&&t<2450){g.save();g.strokeStyle=RED;g.globalAlpha=.35;g.lineWidth=14*s;g.beginPath();g.ellipse(T.x,T.y,R0,R0*.6,0,0,7);g.stroke();g.restore()}
  if(t>2400)glow(g,T.x,T.y,120*s,"rgba(224,0,31,.8)",1-(t-2400)/300)});
 list.forEach(w=>w.remove());a.style.opacity=vis;hurt(e,8)};

async function counterFx(d,a0){const a=uEl(d),e=uEl(a0);if(!a||!e)return;const A=ctr(a),T=ctr(e),dx=T.x-A.x,dy=T.y-A.y,m=Math.hypot(dx,dy)||1,s=1;
 const to={x:T.x+dx/m*75,y:T.y+dy/m*75},vis=a.style.opacity;
 await a.animate([{opacity:1,filter:"none"},{opacity:0,filter:"blur(5px)"}],{duration:520,fill:"forwards"}).finished.catch(()=>{});
 a.style.opacity=0;a.getAnimations().forEach(x=>x.cancel());
 const w=twin(a,to,0);w.animate([{opacity:0},{opacity:1,offset:.4},{opacity:1,offset:.8},{opacity:0}],{duration:900,fill:"forwards"});
 let h=0;await stage(900,(g,t)=>{cut(g,T,-.7,s,(t-380)/380);if(!h&&t>400){h=1;hurt(e,14);nz(0,.12,.4)}});
 w.remove();a.style.opacity=vis;a.animate([{opacity:0},{opacity:1}],{duration:200})}

NV.icBGetsu=async(u,v)=>{const c=ctx(u,v);if(!c)return;const{a,e,A,T,s}=c,ang=Math.atan2(T.y-A.y,T.x-A.x),ux=Math.cos(ang),uy=Math.sin(ang),D=Math.hypot(T.x-A.x,T.y-A.y);
 const S={x:A.x+ux*D*.3,y:A.y+uy*D*.3},far=Math.hypot(innerWidth,innerHeight),fl=Array.from({length:90},()=>({x:R(-1,1),t:R(0,900),h:R(70,210),r:R(12,34),k:Math.random()<.5}));
 let w=null,cutS=0,boom=0;const vis=a.style.opacity;snd(55,0,1.6,"sawtooth",.12,280);
 await stage(3300,(g,t)=>{
  g.save();g.globalAlpha=.7*cl(t/300)*cl((3300-t)/400);g.fillStyle="#0a0004";g.fillRect(0,0,innerWidth,innerHeight);g.restore();
  if(t<1200){const al=cl(t/700);for(const f of fl){const k=((t+f.t)%900)/900;glow(g,A.x+f.x*65*s*(.5+al*.5),A.y+60*s-k*f.h*s,f.r*s,f.k?"rgba(5,0,6,1)":"rgba(224,0,31,.85)",al*Math.sin(k*Math.PI))}
   blade(g,A.x,A.y-20*s,-Math.PI/2,140*s,RED)}
  if(t>=1200&&!w){w=twin(a,S,1);a.style.opacity=0;nz(0,.15,.4)}
  if(t>=1200&&t<1400){g.save();g.strokeStyle="#fff";g.lineWidth=(1400-t)/14;g.beginPath();g.moveTo(A.x,A.y);g.lineTo(S.x,S.y);g.stroke();g.restore()}
  if(t>=1300&&t<1750)blade(g,S.x,S.y,ang-2+ease((t-1450)/130)*3.6,150*s,RED);
  if(t>=1500){if(!cutS){cutS=1;nz(0,.6,.6);snd(1200,0,.35,"sawtooth",.16,90)}
   const q=cl((t-1500)/800),dist=far*q*q*.5+D*.7*ease(q*1.6),al=cl((2500-t)/250);
   for(let i=7;i>=0;i--){const k=dist-i*24*s;if(k<0)continue;moon(g,S.x+ux*k,S.y+uy*k,ang,(95+80*q)*s,(48+30*q)*s,i%2?"#8d0014":RED,DARK,al*(1-i/9))}
   if(!boom&&dist>=D*.7){boom=t;hurt(e,34);nz(0,.9,.7);snd(48,0,.9,"sine",.45,18)}}
  if(boom){const q=t-boom,al=cl(1-q/900);glow(g,T.x,T.y,(150+q*.45)*s,"rgba(224,0,31,.95)",al);glow(g,T.x,T.y,100*s,"rgba(5,0,6,1)",al);
   for(let i=0;i<14;i++){const an=i*.449;g.save();g.globalAlpha=al;g.strokeStyle=i%2?RED:DARK;g.lineWidth=(i%2?5:9)*s;g.beginPath();g.moveTo(T.x+Math.cos(an)*q*.12,T.y+Math.sin(an)*q*.12);g.lineTo(T.x+Math.cos(an)*(40+q*.38)*s,T.y+Math.sin(an)*(40+q*.38)*s);g.stroke();g.restore()}}});
 if(w)w.remove();a.style.opacity=vis};

/* transformation Hollow : rire + secousse de la carte */
function hollowFx(u){try{if(!(typeof mute!="undefined"&&mute)){const au=new Audio(BK.laugh);const p=au.play();if(p&&p.catch)p.catch(()=>{})}}catch(x){}
 setTimeout(()=>{rb();const a=uEl(u);if(!a)return;const A=ctr(a),s=1;
  a.animate([{transform:"scale(1)",filter:"brightness(3)"},{transform:"scale(1.3) rotate(-3deg)",filter:"sepia(1) saturate(6) hue-rotate(-40deg)",offset:.2},{transform:"scale(1.25) rotate(3deg)",filter:"none",offset:.45},{transform:"scale(1.2) rotate(-2deg)",offset:.7},{transform:"scale(1)",filter:"none"}],{duration:1600});
  stage(1600,(g,t)=>{const al=cl((1600-t)/600);glow(g,A.x,A.y,150*s,"rgba(224,0,31,.7)",al*(.7+.3*Math.sin(t/60)));
   for(let i=0;i<8;i++){const an=i*.785+t/500,r=(45+t*.06)*s;g.save();g.globalAlpha=al;g.strokeStyle=i%2?RED:DARK;g.lineWidth=4;g.beginPath();g.arc(A.x,A.y,r,an,an+.35);g.stroke();g.restore()}})},0)}

window.ICHIGO={CFG,BK,bankai,ready,lowHp};
})();
