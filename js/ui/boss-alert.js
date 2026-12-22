/* =====================================================================
   ALERTE BOSS SECRET — cinématique jouée avant l'apparition d'un boss caché.
   Usage : bossAlert({img,name,title}).then(()=>{ ...suite... })
     1) coupure + impact  2) triangles d'alerte un par un (rythme qui s'accélère) + sirène
     3) bandeau WARNING et rubans de danger  4) volets noirs, boss dans l'ombre puis révélé.
   L'écran reste entièrement couvert jusqu'à la fin.
   ===================================================================== */
(function(){
"use strict";
const css=document.createElement("style");css.textContent=`
#bossalert{position:fixed;inset:0;z-index:10001;overflow:hidden;background:#060001;touch-action:none;font-family:Impact,"Arial Narrow",system-ui,sans-serif;color:#fff;transition:opacity .45s}
#bossalert *{box-sizing:border-box;pointer-events:none}
#bossalert .ba-l{position:absolute;inset:0}
#bossalert .shake{position:absolute;inset:0}
.ba-hex{position:absolute;inset:-60px;opacity:0;background:repeating-linear-gradient(60deg,#ff17302b 0 1px,transparent 1px 34px),repeating-linear-gradient(-60deg,#ff17302b 0 1px,transparent 1px 34px),repeating-linear-gradient(0deg,#ff17301f 0 1px,transparent 1px 30px);animation:baFade .8s forwards,baDrift 3s linear infinite}
.ba-vig{position:absolute;inset:0;background:radial-gradient(ellipse at center,transparent 25%,#c0001499 70%,#ff0022 130%);animation:baPulse .9s ease-in-out infinite}
.ba-scan{position:absolute;inset:0;background:repeating-linear-gradient(0deg,#0007 0 2px,transparent 2px 5px);opacity:.55}
.ba-sweep{position:absolute;left:0;right:0;height:22%;top:-25%;background:linear-gradient(transparent,#ff2a3d55,#fff3,transparent);animation:baSweep 1.3s linear infinite}
.ba-tape{position:absolute;left:-20%;width:140%;height:34px;overflow:hidden;white-space:nowrap;background:#ffd400;color:#120000;font-size:20px;line-height:34px;letter-spacing:.18em;box-shadow:0 0 22px #000,0 0 18px #ff1730;transition:transform .45s cubic-bezier(.2,1.3,.4,1)}
.ba-tape span{display:inline-block;animation:baRun 6s linear infinite}
.ba-tape.rev span{animation-direction:reverse}
.ba-tri{position:absolute;translate:-50% -50%;filter:drop-shadow(0 0 10px #ff1730) drop-shadow(0 0 28px #ff1730)}
.ba-ring{position:absolute;translate:-50% -50%;border:3px solid #ff2a3d;border-radius:50%}
.ba-hud{position:absolute;left:0;right:0;bottom:17%;text-align:center;font:700 13px/1.7 ui-monospace,monospace;letter-spacing:.2em;color:#ff8a95;text-shadow:0 0 8px #ff1730}
.ba-band{position:absolute;left:-6%;right:-6%;top:50%;translate:0 -50%;background:linear-gradient(#7a0010,#e8001f 30%,#e8001f 70%,#7a0010);border-block:4px solid #fff;box-shadow:0 0 70px #ff1730,0 0 0 12px #0009}
.ba-hz{height:20px;background:repeating-linear-gradient(-45deg,#ffd400 0 18px,#111 18px 36px);background-size:51px 100%;animation:baHz .45s linear infinite}
.ba-word{position:relative;text-align:center;white-space:nowrap;font-size:clamp(52px,19vw,190px);line-height:1.15;letter-spacing:.09em;text-indent:.09em;text-shadow:0 5px 0 #4a0008,0 0 26px #fff9;animation:baGlitch 1.1s steps(1) infinite}
.ba-sub{text-align:center;font:800 clamp(10px,3vw,17px)/1 ui-monospace,monospace;letter-spacing:.32em;padding-bottom:10px;color:#ffe9a0}
.ba-shut{position:absolute;left:0;right:0;height:51%;background:repeating-linear-gradient(0deg,#160204 0 22px,#0a0001 22px 26px);z-index:6}
.ba-shut.a{top:0;border-bottom:3px solid #ff1730}.ba-shut.b{bottom:0;border-top:3px solid #ff1730}
.ba-rays{position:absolute;left:50%;top:42%;width:220vmax;height:220vmax;translate:-50% -50%;background:repeating-conic-gradient(#ff17304d 0 4deg,transparent 4deg 14deg);mask-image:radial-gradient(circle,#000,transparent 55%);-webkit-mask-image:radial-gradient(circle,#000,transparent 55%);animation:baSpin 14s linear infinite;opacity:0}
.ba-boss{position:absolute;left:50%;top:42%;width:min(92vw,66vh);aspect-ratio:1;translate:-50% -50%;background-size:cover;background-position:center;mask-image:radial-gradient(circle,#000 48%,transparent 71%);-webkit-mask-image:radial-gradient(circle,#000 48%,transparent 71%);filter:grayscale(1) sepia(1) hue-rotate(-50deg) saturate(5) brightness(.5) contrast(1.5);opacity:0}
.ba-name{position:absolute;left:0;right:0;bottom:12%;text-align:center;opacity:0;text-shadow:0 0 24px #ff1730,0 5px 0 #000}
.ba-name small{display:inline-block;font:800 13px/1 ui-monospace,monospace;letter-spacing:.5em;text-indent:.5em;padding:6px 12px;background:#e8001f;text-shadow:none}
.ba-name b{display:block;font-weight:400;font-size:clamp(52px,16vw,150px);line-height:1.1;letter-spacing:.04em}
.ba-name i{font:italic 600 clamp(12px,3.4vw,19px)/1.4 system-ui,sans-serif;color:#ffd6da}
.ba-flash{position:absolute;inset:0;background:#fff;opacity:0;z-index:9}
.ba-sparks{position:absolute;inset:0;width:100%;height:100%;z-index:7}
@keyframes baFade{to{opacity:1}}
@keyframes baDrift{to{transform:translateY(60px)}}
@keyframes baPulse{0%,100%{opacity:.35}45%{opacity:1}}
@keyframes baSweep{to{top:110%}}
@keyframes baRun{to{transform:translateX(-50%)}}
@keyframes baHz{to{background-position:51px 0}}
@keyframes baSpin{to{rotate:360deg}}
@keyframes baGlitch{0%,100%{translate:0;filter:none}8%{translate:-6px 0;filter:drop-shadow(8px 0 #00e5ff) drop-shadow(-8px 0 #ffd400)}14%{translate:5px 0}20%{translate:0;filter:none}}
@media (prefers-reduced-motion:reduce){#bossalert *{animation:none!important}.ba-hex{opacity:1}}`;
document.head.appendChild(css);

const calm=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const snd=f=>{try{f()}catch(e){}};   /* tone() et noise() respectent déjà le bouton muet */
const boom=v=>snd(()=>{tone(130,0,.7,"sine",v,32);tone(65,0,.9,"triangle",v*.8,28);noise(0,.35,v*.7)});
const siren=n=>snd(()=>{for(let i=0;i<n;i++){const t=i*.7;tone(440,t,.38,"sawtooth",.09,980);tone(980,t+.36,.34,"sawtooth",.09,440);tone(222,t,.7,"square",.035,490)}});
const TRI=id=>`<svg viewBox="0 0 100 90" width="100%"><defs><linearGradient id="bat${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3a0"/><stop offset=".5" stop-color="#ffd400"/><stop offset="1" stop-color="#ff8a00"/></linearGradient></defs><path d="M50 3 97 85H3Z" fill="#160003" stroke="#ff1730" stroke-width="5" stroke-linejoin="round"/><path d="M50 14 87 79H13Z" fill="url(#bat${id})"/><path d="M44 33h12l-3 27h-6Z" fill="#160003"/><circle cx="50" cy="70" r="6" fill="#160003"/></svg>`;

window.bossAlert=async function(boss){
 boss=boss||{};
 if(boss.img)new Image().src=boss.img;
 const o=document.createElement("div");o.id="bossalert";o.setAttribute("role","alert");o.setAttribute("aria-label","Warning : boss secret");
 o.innerHTML='<div class="shake"></div><canvas class="ba-sparks"></canvas><div class="ba-flash"></div>';
 document.body.appendChild(o);
 const S0=o.querySelector(".shake"),fl=o.querySelector(".ba-flash"),cv=o.querySelector("canvas"),g=cv.getContext("2d");
 const W=cv.width=innerWidth,H=cv.height=innerHeight,reduce=calm();
 const add=(cls,html,to)=>{const e=document.createElement("div");e.className=cls;if(html)e.innerHTML=html;(to||S0).appendChild(e);return e};
 const shake=(p,d)=>{if(!reduce)S0.animate(Array.from({length:9},(_,i)=>({transform:i<8?`translate(${(Math.random()-.5)*p}px,${(Math.random()-.5)*p}px)`:"none"})),{duration:d||320})};
 const flash=(a,c)=>{if(reduce)return;fl.style.background=c||"#fff";fl.animate([{opacity:a},{opacity:0}],{duration:380,easing:"ease-out"})};
 const vib=p=>snd(()=>navigator.vibrate&&navigator.vibrate(p));

 /* braises et étincelles */
 let P=[],alive=true;
 const burst=(x,y,n,s)=>{for(let i=0;i<n;i++){const a=Math.random()*6.28,v=Math.random()*s+2;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:1,c:i%3?"#ff3348":"#ffd400"})}};
 (function loop(){if(!alive)return;g.clearRect(0,0,W,H);
  if(!reduce&&Math.random()<.7)P.push({x:Math.random()*W,y:H+5,vx:Math.random()-.5,vy:-2-Math.random()*4,l:1.6,c:"#ff5a2a"});
  g.globalCompositeOperation="lighter";
  P=P.filter(p=>p.l>0);for(const p of P){p.x+=p.vx;p.y+=p.vy;p.vx*=.97;p.vy=p.vy*.97+.04;p.l-=.017;g.globalAlpha=Math.max(0,Math.min(1,p.l));g.strokeStyle=p.c;g.lineWidth=2.5;g.beginPath();g.moveTo(p.x,p.y);g.lineTo(p.x-p.vx*2.5,p.y-p.vy*2.5);g.stroke()}
  requestAnimationFrame(loop)})();

 try{
  /* 1) coupure : noir, impact, ligne rouge qui s'ouvre */
  boom(.3);vib(220);
  const line=add("ba-l");line.style.cssText="top:50%;bottom:auto;height:3px;background:#ff1730;box-shadow:0 0 30px 6px #ff1730";
  line.animate([{transform:"scaleX(0)"},{transform:"scaleX(1)"}],{duration:300,easing:"ease-in"});
  await wait(520);line.remove();flash(.7,"#ff1730");shake(26);

  /* 2) décor d'alerte + triangles */
  add("ba-hex");add("ba-vig");add("ba-sweep");
  const txt=("⚠ DANGER   ALERTE   ⚠ ZONE SCELLÉE   ").repeat(8);
  const tapes=[["top:7%","rotate(-5deg)","-130%",""],["bottom:7%","rotate(4deg)","130%"," rev"]].map(([pos,r,from,c])=>{
   const t=add("ba-tape"+c,`<span>${txt}${txt}</span>`);t.style.cssText=pos;t.style.transform=`translateX(${from}) ${r}`;t.offsetWidth;t.style.transform=r;return t});
  siren(5);
  const hud=add("ba-hud");const msgs=["ANALYSE DE LA SIGNATURE…","ÉNERGIE HORS NORME","PÉRIMÈTRE VERROUILLÉ","IDENTITÉ : INCONNUE"];
  const M=Math.min(W,H),spots=[[20,24],[78,62],[72,22],[24,68],[50,40],[14,46],[86,42],[42,76],[58,18],[30,34],[70,78],[50,57],[84,16],[16,82]];
  let gap=240;
  for(let i=0;i<spots.length;i++){
   const [x,y]=spots[i],size=M*(.17+Math.random()*.17)*(i==spots.length-1?1.7:1);
   const t=add("ba-tri",TRI(i));t.style.cssText=`left:${x}%;top:${y}%;width:${size}px`;
   t.animate([{opacity:0,transform:"scale(2.6) rotate(-14deg)"},{opacity:1,transform:"scale(.9)",offset:.2},{opacity:1,transform:"scale(1)",offset:.55},{opacity:.2,offset:.66},{opacity:1,offset:.74},{opacity:0,transform:"scale(1.25) skewX(20deg)"}],{duration:560,fill:"forwards"});
   const r=add("ba-ring");r.style.cssText=`left:${x}%;top:${y}%;width:${size}px;height:${size}px`;
   r.animate([{transform:"scale(.4)",opacity:1},{transform:"scale(2.4)",opacity:0}],{duration:500,fill:"forwards"});
   burst(W*x/100,H*y/100,14,9);shake(8,150);
   snd(()=>{tone(1250+i*55,0,.07,"square",.07);noise(0,.06,.08)});
   if(i%4==0)hud.textContent=msgs[i/4]||"";
   setTimeout(()=>{t.remove();r.remove()},600);
   await wait(gap);gap=Math.max(75,gap*.87)}
  await wait(260);hud.remove();

  /* 3) WARNING */
  boom(.4);vib([300,80,300]);siren(3);
  const band=add("ba-band",'<div class="ba-hz"></div><div class="ba-word">WARNING</div><div class="ba-sub">UNE PRÉSENCE REDOUTABLE APPROCHE</div><div class="ba-hz"></div>');
  band.animate([{transform:"scale(3,.02)",opacity:0},{transform:"scale(1,1.18)",opacity:1,offset:.55},{transform:"scale(1,.95)",offset:.78},{transform:"none"}],{duration:520,easing:"ease-out"});
  await wait(260);flash(.8);shake(44,520);burst(W/2,H/2,110,22);
  await wait(1900);
  band.animate([{transform:"none",filter:"brightness(1)"},{transform:"scale(1.4,.015)",filter:"brightness(4)"}],{duration:260,fill:"forwards",easing:"ease-in"});
  snd(()=>tone(200,0,.3,"sawtooth",.12,1600));
  await wait(260);

  /* 4) volets puis révélation du boss */
  if(boss.img){
   const a=add("ba-shut a"),b=add("ba-shut b"),slam=[{transform:"translateY(-100%)"},{transform:"none"}];
   a.animate(slam,{duration:220,easing:"ease-in",fill:"backwards"});b.animate([{transform:"translateY(100%)"},{transform:"none"}],{duration:220,easing:"ease-in",fill:"backwards"});
   await wait(230);boom(.35);shake(30);vib(150);
   S0.replaceChildren(a,b);
   const rays=add("ba-rays"),img=add("ba-boss"),vg=add("ba-vig");img.style.backgroundImage=`url("${boss.img}")`;vg.style.opacity=".4";
   const name=add("ba-name",`<small>BOSS SECRET</small><b></b><i></i>`);
   name.querySelector("b").textContent=boss.name||"???";name.querySelector("i").textContent=boss.title||"";
   await wait(250);
   snd(()=>{tone(55,0,2,"sawtooth",.12,110);tone(110,.2,1.5,"sine",.1,420);for(const t of[0,.35,.8,1.1])tone(70,t,.18,"sine",.3,35)});
   const open={duration:850,easing:"cubic-bezier(.7,0,.2,1)",fill:"forwards"};
   a.animate([{transform:"none"},{transform:"translateY(-101%)"}],open);b.animate([{transform:"none"},{transform:"translateY(101%)"}],open);
   img.animate([{opacity:0,transform:"scale(1.5)"},{opacity:1,transform:"scale(1.12)"}],{duration:1300,fill:"forwards",easing:"ease-out"});
   rays.animate([{opacity:0},{opacity:.6}],{duration:1300,fill:"forwards"});
   await wait(1450);
   /* la lumière tombe : couleurs, nom, onde de choc */
   flash(.95);boom(.45);vib(400);shake(40,550);burst(W/2,H*.42,160,26);
   img.style.filter="none";img.style.opacity="1";rays.style.opacity="1";
   img.animate([{transform:"scale(1.35)",filter:"brightness(3)"},{transform:"scale(1)",filter:"brightness(1)"}],{duration:500,fill:"forwards",easing:"ease-out"});
   name.animate([{opacity:0,transform:"scale(2.8)",letterSpacing:".5em"},{opacity:1,transform:"scale(1)",letterSpacing:"0em"}],{duration:420,fill:"forwards",easing:"cubic-bezier(.2,1.3,.4,1)"});
   await wait(2200)}
  o.style.opacity="0";await wait(450)}
 finally{alive=false;o.remove()}};
})();
