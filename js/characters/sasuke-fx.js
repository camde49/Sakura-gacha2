/* =====================================================================
   SASUKE UCHIHA — Katon (attaque avancée) + Sharingan (transformation) : effets et animations
   Chargé APRÈS game.js et booster-permanent.js (voir la liste FILES de accounts.js), à côté de chidori-fx.js.

   Effet : inflige 195 % de l'Att. spé à 2 ennemis, avec 70 % de chances de brûler chaque cible touchée pendant 2 à 3 tours.
   L'ultime (Chidori) reste géré par chidori-fx.js ; l'attaque de base reste celle générée automatiquement.

   SHARINGAN : action libre (bouton de la case 4, comme la transformation de Zarbon), 1 seule fois par combat, sans perdre son tour.
     · stats +20 % (vitesse +30 %) · 20 % de coup critique · 20 % d'esquive en plus
     · après son attaque avancée ou son ultime : 20 % de chances d'enchaîner avec son attaque de base sur un ennemi au hasard
     · petite annonce animée (œil rouge qui tourne + texte), puis la vidéo assets/video/sharingan.mp4 en plein écran, format paysage
       (sur téléphone en mode portrait, la vidéo est tournée de 90° ; toucher l'écran passe la vidéo)
     Disponible à partir du 3e tour du combat (SHG_ROUND).
     Réglages : constantes SHG_* plus bas. ⚠️ À charger APRÈS js/items/permanent-kits.js dans FILES (accounts.js) :
     les enveloppes av / btMove / btAI de ce fichier doivent être les plus extérieures.
   Pour équilibrer : KATON_PCT (dégâts), KATON_BURN (chances de brûlure), KATON_T0 / KATON_T1 (durée mini / maxi de la brûlure).
   ⚠️ La brûlure est posée via le champ « brn » des unités (nombre de tours restants), comme les autres statuts du jeu
      (voir la liste MAL dans permanent-kits.js). Si ta brûlure utilise un autre champ, change-le dans burn() plus bas.

   L'illustration de la carte n'est jamais redessinée : la carte reste en place (légers mouvements) et tous les effets
   sont dessinés sur un calque canvas par-dessus.

   Chronologie (~5,4 s, réglable dans l'objet T, en secondes) :
     0.0 – 0.9   signes incantatoires : la carte tremble, des éclats de feu clignotent à hauteur des mains
     0.9 – 1.4   Sasuke inspire, la carte se penche en arrière, une lueur orange grandit devant sa bouche
     1.4 – ~1.9  il crache un torrent de flammes : une sphère de feu irrégulière (cœur jaune presque blanc, contours rouge orangé)
                 grossit en traversant l'écran vers chaque cible, longue traînée incandescente, flammes qui s'en échappent
     ~1.9        IMPACT sur chaque cible : déflagration, onde de choc orange, flammes projetées dans toutes les directions
     2.2 – 5.4   braises et étincelles qui retombent, grand nuage de fumée sombre qui se dissipe
   Le mode « réduction des animations » du système divise les particules par 2 et supprime les secousses.
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||!NV||typeof mkU0!="function")return;
const NAME="Sasuke Uchiha",VFX="katon",KATON_PCT=195,KATON_BURN=.7,KATON_T0=2,KATON_T1=3;

/* ---------- 1) L'attaque avancée de Sasuke : 195 % d'Att. spé sur 2 ennemis + brûlure ---------- */
const mkU0prev=mkU0;
mkU0=function(c,side,sh){
 const u=mkU0prev.apply(this,arguments);
 if(u&&u.n==NAME&&u.mv&&u.mv[1]){const m=u.mv[1];
  m.nm="Katon – Gōkakyū no Jutsu";m.t="s";m.pw=Math.round(KATON_PCT*.6);m.aoe=2;delete m.hits;delete m.two;
  m.kat=1;m.vfx=VFX;m.pre=1;
  m.ds="Inflige "+KATON_PCT+" % de son Att. spé à 2 ennemis<br>"+Math.round(KATON_BURN*100)+" % de chances de brûler chaque cible pendant "+KATON_T0+" à "+KATON_T1+" tours."}
 if(u&&u.n==NAME&&u.mv)u.mv[4]={k:4,t:"s",nm:"Sharingan",so:1,sup:1,self:1,fa:"shg",sm:"1×",
  ds:"Transformation (sans perdre son tour, 1 seule fois par combat, à partir du 3e tour)<br>Stats +"+Math.round((SHG_STATS-1)*100)+" % (vitesse +"+Math.round((SHG_SPD-1)*100)+" %)<br>+"+Math.round(SHG_CRIT*100)+" % de coups critiques, +"+Math.round(SHG_DODGE*100)+" % d’esquive<br>Après son attaque avancée ou son ultime : "+Math.round(SHG_CHAIN*100)+" % de chances d’enchaîner avec son attaque de base."};
 return u};

/* ---------- 2) Brûlure : après l'attaque, chaque cible touchée a 70 % de chances de brûler 2 à 3 tours ---------- */
function burn(x){const n=KATON_T0+Math.round(Math.random()*(KATON_T1-KATON_T0));x.brn=Math.max(x.brn||0,n);x.fx="🔥 Brûlure";return n}
if(typeof doAct=="function"){
 const _da=doAct;
 doAct=function(u,k,t){
  const r=_da.apply(this,arguments);
  try{const mv=u&&u.mv&&u.mv[k];
   if(mv&&mv.kat&&typeof B!="undefined"&&B&&B.ht){
    for(const x of B.ht){if(x===u||!x||x.hp<=0||x.side===u.side)continue;
     if(Math.random()<KATON_BURN){const n=burn(x);if(B.log)B.log.push("🔥 "+x.n+" est brûlé pendant "+n+" tours")}}}}
  catch(e){console.error("[sasuke-fx] brûlure",e)}
  /* Sharingan : 20 % de chances d'enchaîner avec l'attaque de base après l'attaque avancée ou l'ultime */
  try{if(u&&u.n==NAME&&u.shg&&(k==1||k==2)&&u.hp>0&&u.mv[0]&&Math.random()<SHG_CHAIN){const F=live(FOe(u));
   if(F.length)Q({u,k:3,t:rnd(F),txt:u.n+" (Sharingan) enchaîne avec son attaque de base",mvx:{...u.mv[0],k:3,aoe:0,noTwo:1,chn:1}})}}
  catch(e){console.error("[sasuke-fx] enchaînement",e)}
  return r}}

/* ---------- 2b) SHARINGAN : constantes, aides, enveloppes du moteur ---------- */
const SHG_STATS=1.2,SHG_SPD=1.3,SHG_CRIT=.2,SHG_DODGE=.2,SHG_CHAIN=.2,SHG_VIDEO="assets/video/sharingan.mp4";
const FOe=x=>x.side=="p"?B.E:B.P,live=a=>a.filter(x=>x&&x.hp>0),rnd=a=>a[Math.floor(Math.random()*a.length)];
const Q=e=>{(B.fr=B.fr||[]).push(e)},lg=s=>{if(typeof B!="undefined"&&B&&B.log)B.log.push(s)};
const isS=u=>!!(u&&u.n==NAME&&!u.isCl&&u.mv&&u.mv[4]&&u.mv[4].fa=="shg");
const SHG_ROUND=3;      /* la transformation n'est disponible qu'à partir du 3e tour du combat */
const shgOK=u=>isS(u)&&!u.shg&&u.hp>0&&!(u.imm>0)&&typeof B!="undefined"&&!!B&&!B.over&&(B.round||1)>=SHG_ROUND;
const wait=ms=>new Promise(r=>setTimeout(r,ms));

function doShg(u){u.shg=1;u.fst=u.fst||{};
 for(const k of["atk","spa","def","sdf"])u.fst[k]=(u.fst[k]||1)*SHG_STATS;
 u.fst.spd=(u.fst.spd||1)*SHG_SPD;
 if(u.mv[4])u.mv[4].sm="";u.fx="👁️ Sharingan";
 lg("👁️ "+u.n+" active le Sharingan : stats +"+Math.round((SHG_STATS-1)*100)+" % (vitesse +"+Math.round((SHG_SPD-1)*100)+" %), "+Math.round(SHG_CRIT*100)+" % de critique, "+Math.round(SHG_DODGE*100)+" % d’esquive")}

/* le bouton « Sharingan » apparaît tant que la transformation n'a pas été utilisée */
if(typeof av=="function"){const _av=av;
 av=function(u){const a=_av.apply(this,arguments);if(shgOK(u)&&!a.includes(4))a.push(4);return a}}
/* 20 % de coups critiques */
if(typeof hit=="function"){const _hit=hit;
 hit=function(a,d,mv){if(a&&a.shg&&a.n==NAME&&mv)mv={...mv,crit:Math.min(1,(mv.crit||0)+SHG_CRIT)};return _hit.call(this,a,d,mv)}}
/* 20 % d'esquive */
if(typeof dgc=="function"){const _dgc=dgc;
 dgc=function(d){let v=_dgc.apply(this,arguments);if(d&&d.shg&&d.n==NAME)v+=SHG_DODGE;return Math.min(.85,v)}}
/* bouton de transformation (joueur) */
if(typeof btMove=="function"){const _bm=btMove;
 btMove=function(k){const b=B;
  if(k==4&&b&&b.cur&&isS(b.cur)){if(!b.res||b.over||b.busy||!av(b.cur).includes(4))return;sfx("click");shgAct(b.cur);return}
  return _bm.apply(this,arguments)}}
async function shgAct(u){const b=B;b.busy=1;const st=openStage();       /* openStage doit être appelé tout de suite (geste du joueur → plein écran autorisé) */
 try{doShg(u);rb();await scene(u,st);rb()}catch(e){console.error("[sasuke-fx] Sharingan",e);closeStage(st)}finally{if(B===b)b.busy=0;rb()}}
/* transformation (ennemi / combat automatique) : dès le 3e tour */
if(typeof btAI=="function"){const _ai=btAI;
 btAI=function(u){if(shgOK(u)){doShg(u);const st=openStage();Q({fn:()=>scene(u,st)})}return _ai.apply(this,arguments)}}

/* ---------- 2c) SHARINGAN : annonce animée puis vidéo plein écran paysage ---------- */
const cssS=document.createElement("style");
cssS.textContent=`.shg{position:fixed;inset:0;z-index:99999;background:#000;overflow:hidden;font-family:system-ui,sans-serif;color:#fff}
.shg-bg{position:absolute;inset:0;background:radial-gradient(circle at 50% 50%,#5a0008 0,#1a0004 55%,#000 100%);opacity:0}
.shg-eye{position:absolute;left:50%;top:50%;width:min(62vmin,360px);height:min(62vmin,360px);margin:calc(min(62vmin,360px)/-2) 0 0 calc(min(62vmin,360px)/-2);opacity:0;filter:drop-shadow(0 0 22px #f00) drop-shadow(0 0 50px #a00)}
.shg-eye svg{width:100%;height:100%}
.shg-t{position:absolute;left:0;right:0;top:calc(50% + min(36vmin,206px));text-align:center;font-weight:900;font-size:clamp(28px,9vmin,64px);line-height:1;color:#ff2a2a;text-shadow:0 0 12px #f00,0 0 30px #a00;opacity:0;letter-spacing:6px}
.shg-s{position:absolute;left:0;right:0;top:calc(50% + min(36vmin,206px) + clamp(40px,11vmin,78px));text-align:center;font-size:clamp(12px,3.4vmin,20px);color:#ffd0d0;opacity:0;text-shadow:0 0 8px #000}
.shg-f{position:absolute;inset:0;background:#fff;opacity:0}`;
document.head.appendChild(cssS);

function openStage(){
 const root=document.createElement("div");root.className="shg";
 root.innerHTML=`<div class="shg-bg"></div>
<div class="shg-eye"><svg viewBox="-100 -100 200 200"><defs><radialGradient id="shgR"><stop offset="0" stop-color="#ff5a44"/><stop offset=".6" stop-color="#d00f14"/><stop offset="1" stop-color="#6a0008"/></radialGradient></defs>
<circle r="96" fill="url(#shgR)" stroke="#2a0004" stroke-width="4"/><circle r="64" fill="none" stroke="#1a0003" stroke-width="2.5"/>
<g class="shg-rot">${[0,120,240].map(a=>`<g transform="rotate(${a})"><g transform="translate(0,-64)"><circle r="13" fill="#0b0002"/><path d="M-9 -9 C 2 -32 34 -30 42 -6 C 28 -20 10 -18 2 -10 Z" fill="#0b0002"/></g></g>`).join("")}</g>
<circle r="22" fill="#050001"/></svg></div>
<div class="shg-t">SHARINGAN</div><div class="shg-s">Stats +${Math.round((SHG_STATS-1)*100)} % · Vitesse +${Math.round((SHG_SPD-1)*100)} % · Critique +${Math.round(SHG_CRIT*100)} % · Esquive +${Math.round(SHG_DODGE*100)} %</div><div class="shg-f"></div>`;
 document.body.appendChild(root);
 try{const r=root.requestFullscreen&&root.requestFullscreen({navigationUI:"hide"});
  if(r&&r.then)r.then(()=>{try{const o=screen.orientation;if(o&&o.lock)o.lock("landscape").catch(()=>{})}catch(e){}}).catch(()=>{})}catch(e){}
 return root}
function closeStage(root){
 try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{})}catch(e){}
 try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}
 try{root.remove()}catch(e){}}

async function scene(u,root){
 const q=s=>root.querySelector(s),bg=q(".shg-bg"),eye=q(".shg-eye"),rot=q(".shg-rot"),tx=q(".shg-t"),sb=q(".shg-s"),fl=q(".shg-f");
 /* sons : battements de cœur, montée, éclat */
 try{tone(58,0,.25,"sine",.28,38);tone(58,.38,.25,"sine",.28,38);tone(58,.76,.25,"sine",.3,38);tone(180,0,1.1,"sawtooth",.035,1500);noise(.05,1,.07);
  noise(1.05,.6,.3);tone(900,1.05,.5,"sine",.08,120);tone(70,1.05,.9,"square",.14,30)}catch(e){}
 bg.animate([{opacity:0},{opacity:1}],{duration:400,fill:"forwards"});
 eye.animate([{transform:"scale(.15) rotate(-220deg)",opacity:0},{transform:"scale(1) rotate(0deg)",opacity:1,offset:.55},{transform:"scale(1.07) rotate(0deg)",opacity:1}],{duration:1150,easing:"cubic-bezier(.2,.8,.2,1)",fill:"forwards"});
 rot.style.transformOrigin="0 0";rot.animate([{transform:"rotate(0deg)"},{transform:"rotate(900deg)"}],{duration:2000,easing:"cubic-bezier(.15,.7,.3,1)",fill:"forwards"});
 await wait(900);
 tx.animate([{opacity:0,letterSpacing:"34px"},{opacity:1,letterSpacing:"6px"}],{duration:600,easing:"ease-out",fill:"forwards"});
 sb.animate([{opacity:0},{opacity:1}],{duration:600,delay:250,fill:"forwards"});
 fl.animate([{opacity:0},{opacity:.85,offset:.15},{opacity:0}],{duration:450,delay:150});
 await wait(1300);
 /* fondu au noir, puis vidéo */
 root.animate([{opacity:1},{opacity:1}],{duration:10});
 await new Promise(r=>{const a=bg.animate([{opacity:1,background:"#000"},{opacity:1,background:"#000"}],{duration:300,fill:"forwards"});eye.animate([{opacity:1},{opacity:0}],{duration:300,fill:"forwards"});tx.animate([{opacity:1},{opacity:0}],{duration:300,fill:"forwards"});sb.animate([{opacity:1},{opacity:0}],{duration:300,fill:"forwards"});setTimeout(r,320)});
 await playVideo(root);
 await new Promise(r=>{const a=root.animate([{opacity:1},{opacity:0}],{duration:350,fill:"forwards"});setTimeout(r,360)});
 closeStage(root)}

function playVideo(root){return new Promise(res=>{
 root.innerHTML="";
 const box=document.createElement("div"),vd=document.createElement("video");
 vd.src=SHG_VIDEO;vd.playsInline=true;vd.setAttribute("playsinline","");vd.preload="auto";
 vd.style.cssText="width:100%;height:100%;object-fit:contain;background:#000;display:block";
 box.appendChild(vd);root.appendChild(box);
 /* format paysage : si l'écran est en portrait, on tourne la vidéo de 90° pour qu'elle remplisse l'écran */
 const fit=()=>{const w=innerWidth,h=innerHeight;
  box.style.cssText=h>w?`position:absolute;top:0;left:${w}px;width:${h}px;height:${w}px;transform-origin:0 0;transform:rotate(90deg)`:"position:absolute;inset:0"};
 fit();addEventListener("resize",fit);
 let end=false;const finish=()=>{if(end)return;end=true;removeEventListener("resize",fit);try{vd.pause()}catch(e){}res()};
 vd.onended=finish;vd.onerror=finish;root.onclick=finish;                  /* toucher l'écran passe la vidéo */
 const p=vd.play();if(p&&p.catch)p.catch(()=>{vd.muted=true;const r=vd.play();if(r&&r.catch)r.catch(finish)});
 setTimeout(finish,15000)})}

/* ---------- 3) Animation ---------- */
const css=document.createElement("style");
css.textContent=`.ktn{position:fixed;inset:0;z-index:75;pointer-events:none;overflow:hidden}
.ktn canvas{position:absolute;inset:0;width:100%;height:100%}`;
document.head.appendChild(css);

const T={S:.9,I:1.4,F:1.4,R1:2.8,END:5.4};

NV.katon=async function(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const W=innerWidth,H=innerHeight,TAU=Math.PI*2,R=(x,y)=>x+Math.random()*(y-x);
 const lo=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches),N=n=>Math.max(1,Math.round(n*(lo?.5:W<600?.7:1)));
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-clamp(x),3),sm=x=>{x=clamp(x);return x*x*(3-2*x)};
 const mn=Math.min(W,H),SC=Math.max(.6,Math.min(1.35,mn/640)),Rm=Math.hypot(W,H)*.8;

 /* ---------- cibles (2 maximum) : chaque boule de feu part de la bouche et finit sur sa cible ---------- */
 const tg=ts.slice(0,2).map((el,i)=>{const q=ctr(el);
  return{el,w:q.w,h:q.h,x:Math.min(W-30,Math.max(30,q.x)),y:Math.min(H*.88,Math.max(H*.12,q.y)),i,st:T.F+i*.12,b:0}});
 const dx0=tg[0].x-A.x,dy0=tg[0].y-A.y,dist0=Math.hypot(dx0,dy0)||1,ux=dx0/dist0,uy=dy0/dist0,sgn=Math.sign(dx0)||1;
 for(const q of tg){const d=Math.hypot(q.x-A.x,q.y-A.y);q.TH=q.st+Math.min(.8,Math.max(.4,d/(Math.max(W,H)*1.1)))}
 const TH0=tg[0].TH;

 /* ---------- calque ---------- */
 const root=document.createElement("div");root.className="ktn";
 const cv=document.createElement("canvas"),dpr=Math.min(window.devicePixelRatio||1,W<600?1.5:2);cv.width=W*dpr;cv.height=H*dpr;
 root.appendChild(cv);document.body.appendChild(root);
 const g=cv.getContext("2d");g.setTransform(dpr,0,0,dpr,0,0);
 const sprite=(c0,c1)=>{const s=document.createElement("canvas");s.width=s.height=64;const x=s.getContext("2d"),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,c0);gr.addColorStop(.3,c1);gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(0,0,64,64);return s};
 const FW=sprite("#ffffff","rgba(255,246,190,.8)"),FY=sprite("#fff0a0","rgba(255,200,40,.75)"),FO=sprite("#ffc060","rgba(255,110,10,.7)"),FR=sprite("#ff7040","rgba(190,25,5,.6)"),SMK=sprite("rgba(48,42,42,.9)","rgba(34,30,30,.65)");
 const dot=(s,x,y,r,al)=>{if(al<=.003||r<=0)return;g.globalAlpha=Math.min(1,al);g.drawImage(s,x-r,y-r,r*2,r*2)};

 /* ---------- particules : flammes, braises, fumée (les âges négatifs = pas encore nés) ---------- */
 let tn=0;const fl=[],em=[],sk=[];
 const add=(arr,x,y,vx,vy,l,s,d)=>{if(arr.length<(arr===sk?160:1100))arr.push({x,y,vx,vy,l,s,t0:tn+(d||0),r:R(0,TAU)})};
 function step(arr,dt,ay,drag,grow){for(let i=arr.length-1;i>=0;i--){const p=arr[i],age=tn-p.t0;if(age>p.l){arr.splice(i,1);continue}if(age<0)continue;
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=ay*dt;p.vx*=1-drag*dt;p.vy*=1-drag*dt*.5}}

 /* ---------- la boule de feu : contour irrégulier animé, cœur jaune presque blanc, langues de flammes ---------- */
 function fireball(x,y,r,tt,al){
  if(al<=.01||r<2)return;
  dot(FR,x,y,r*3.4,.5*al);dot(FO,x,y,r*2.3,.7*al);
  g.save();g.beginPath();
  for(let i=0;i<=40;i++){const an=i/40*TAU,rad=r*(1+.16*Math.sin(an*3+tt*13)+.10*Math.sin(an*5-tt*19)+.06*Math.sin(an*9+tt*27));
   const px=x+Math.cos(an)*rad,py=y+Math.sin(an)*rad;if(i)g.lineTo(px,py);else g.moveTo(px,py)}
  g.closePath();
  const gr=g.createRadialGradient(x,y,0,x,y,r*1.15);
  gr.addColorStop(0,"rgba(255,252,215,1)");gr.addColorStop(.3,"rgba(255,225,90,.97)");gr.addColorStop(.62,"rgba(255,120,25,.93)");gr.addColorStop(1,"rgba(200,30,10,.85)");
  g.globalAlpha=al;g.fillStyle=gr;g.fill();g.clip();
  g.globalCompositeOperation="lighter";g.lineCap="round";
  for(let j=0;j<12;j++){const d=j%2?-1:1,an=j*TAU/12+tt*2.2*d,w=.5+.5*Math.sin(tt*9+j*1.7),r0=r*.12,r1=r*(.7+.4*w);
   const x0=x+Math.cos(an)*r0,y0=y+Math.sin(an)*r0,x1=x+Math.cos(an+.7*d)*r1,y1=y+Math.sin(an+.7*d)*r1,xc=x+Math.cos(an+.35*d)*r1*.6,yc=y+Math.sin(an+.35*d)*r1*.6;
   g.globalAlpha=al*.7;g.lineWidth=Math.max(1,r*(.10+.06*w));g.strokeStyle=j%3?"rgba(255,200,60,.9)":"rgba(255,245,190,.95)";
   g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(xc,yc,x1,y1);g.stroke()}
  g.restore();
  dot(FY,x,y,r*1.15,.8*al);dot(FW,x,y,r*.7,.95*al)}

 /* ---------- mouvements de la carte : tremblement, inspiration, recul, crachat ---------- */
 function pose(t){
  let x=0,y=0,rot=0,sc=1;
  if(t<T.S){const q=sm(t/T.S);x=Math.sin(t*70)*1.6*q;y=Math.cos(t*61)*1.2*q;rot=sgn*2*q}
  else if(t<T.I){const q=sm((t-T.S)/(T.I-T.S));x=-ux*8*q;y=-uy*8*q;rot=sgn*(2-4*q);sc=1+.05*q}
  else if(t<T.I+.3){const q=sm((t-T.I)/.3);x=-ux*8+ux*30*q;y=-uy*8+uy*30*q;rot=sgn*(-2+5*q);sc=1.05+.02*q}
  else if(t<T.R1){const q=sm((t-T.I-.3)/(T.R1-T.I-.3));x=ux*30*(1-q);y=uy*30*(1-q);rot=sgn*3*(1-q);sc=1.07-.07*q}
  return `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`}
 const kf=[];for(let t=0;t<=T.R1+.001;t+=.04)kf.push({transform:pose(t),offset:Math.min(1,t/T.R1)});kf[kf.length-1].offset=1;
 const fk=[{filter:"none",offset:0},{filter:"brightness(1.1) drop-shadow(0 0 8px #ff7a1a)",offset:T.S/T.R1},{filter:"brightness(1.35) drop-shadow(0 0 18px #ffb040)",offset:T.F/T.R1},
  {filter:"brightness(1.2) drop-shadow(0 0 12px #ff7a1a)",offset:(T.F+.5)/T.R1},{filter:"none",offset:1}];
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 const mvA=a.animate(kf,{duration:T.R1*1000,easing:"linear",fill:"forwards"});
 const fxA=a.animate(fk,{duration:T.R1*1000,easing:"linear"});

 /* ---------- explosion d'une cible : flammes projetées, braises, fumée ---------- */
 function burst(q){const sc=q.i?.8:1,n=N(80*sc);
  for(let i=0;i<n;i++){const an=R(0,TAU),sp=R(120,560)*SC*sc;add(fl,q.x+R(-.3,.3)*q.w,q.y+R(-.3,.3)*q.h,Math.cos(an)*sp,Math.sin(an)*sp,R(.5,1.15),R(16,38)*SC*sc)}
  for(let i=0;i<N(70*sc);i++){const an=R(0,TAU),sp=R(80,420)*SC;add(em,q.x,q.y,Math.cos(an)*sp,Math.sin(an)*sp-60,R(1,2.4),R(2,4.5))}
  for(let i=0;i<N(26*sc);i++)add(sk,q.x+R(-.5,.5)*q.w,q.y+R(-.4,.3)*q.h,R(-25,25),-R(10,45),R(2,3.3),R(46,95)*SC*sc,R(.1,.6))}

 /* ---------- boucle ---------- */
 let last={x:A.x,y:A.y,w:A.w,h:A.h},lastNow=performance.now();const t0=lastNow;
 const done=new Promise(res=>{
  function frame(now){
   const t=(now-t0)/1000,dt=Math.min(.05,(now-lastNow)/1000);lastNow=now;tn=t;
   if(t>T.END||!root.isConnected){res();return}
   if(a.isConnected){const c0=ctr(a);if(c0.w)last=c0}
   const c=last,endF=1-sm((t-(T.END-.9))/.9),
    mouth={x:c.x+sgn*c.w*.28,y:c.y-c.h*.08},hands={x:c.x+sgn*c.w*.12,y:c.y+c.h*.14};
   g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);g.globalCompositeOperation="source-over";g.globalAlpha=1;

   /* fond sombre chaud (la carte de Sasuke reste lumineuse) */
   const dimA=sm(t/.5)*(1-sm((t-TH0)/.5))*.55;
   if(dimA>.01){g.save();g.beginPath();g.rect(0,0,W,H);g.rect(c.x-c.w/2-2,c.y-c.h/2-2,c.w+4,c.h+4);g.clip("evenodd");
    const rg=g.createRadialGradient(c.x,c.y,c.w*.6,c.x,c.y,Math.max(W,H)*.8);rg.addColorStop(0,"rgba(30,6,0,.15)");rg.addColorStop(.4,"rgba(30,6,0,.5)");rg.addColorStop(1,"rgba(14,2,0,.88)");
    g.globalAlpha=dimA;g.fillStyle=rg;g.fillRect(0,0,W,H);g.restore()}

   /* mise à jour des particules, puis fumée (dessinée derrière les flammes) */
   step(fl,dt,-70,.6);step(em,dt,150,.35);step(sk,dt,-12,.5);
   for(const p of sk){const age=t-p.t0;if(age<0)continue;const q=age/p.l;dot(SMK,p.x,p.y,p.s*(.6+1.2*q),Math.sin(Math.min(1,q)*Math.PI)*.55*endF)}
   g.globalCompositeOperation="lighter";

   /* signes de mains : éclats de feu qui clignotent, puis lueur dans la bouche */
   if(t<T.I+.2){
    const sI=sm(t/.2)*(1-sm((t-T.S)/.2));
    for(let i=0;i<8;i++){const ph=(t*7+i*.37)%1;dot(i%2?FO:FY,hands.x+Math.sin(i*2.1+t*11)*c.w*.12,hands.y+Math.cos(i*1.7+t*9)*c.h*.06,(6+10*(1-ph))*SC,sI*(1-ph)*.8)}
    const mI=sm((t-T.S)/(T.I-T.S))*(1-sm((t-T.I-.12)/.1));
    if(mI>.01){const pl=1+.15*Math.sin(t*40);dot(FR,mouth.x,mouth.y,(16+34*mI)*SC*pl,.6*mI);dot(FO,mouth.x,mouth.y,(10+22*mI)*SC*pl,.85*mI);dot(FW,mouth.x,mouth.y,(5+10*mI)*SC,.95*mI)}}

   /* torrent de feu : jet depuis la bouche + sphère irrégulière qui grossit jusqu'à la cible */
   for(const q of tg){
    const dur=q.TH-q.st,p=(t-q.st)/dur;
    if(p>=0&&p<1){
     const e=Math.pow(p,1.35),sc=q.i?.78:1,Rb=Math.max(24,Math.min(62*SC,c.w*.5))*sc,rb=Rb*(.35+.65*Math.min(1,p*2.2));
     const bx=mouth.x+(q.x-mouth.x)*e,by=mouth.y+(q.y-mouth.y)*e,L=Math.hypot(bx-mouth.x,by-mouth.y)||1,dx=(bx-mouth.x)/L,dy=(by-mouth.y)/L;
     /* jet continu entre la bouche et la boule */
     g.lineCap="round";
     for(const[w,col,al] of [[1.7,"rgba(255,70,10,",.34],[1.0,"rgba(255,170,40,",.5],[.4,"rgba(255,245,200,",.7]]){
      g.globalAlpha=Math.min(1,al*(1-sm((p-.85)/.15)));g.lineWidth=rb*w;g.strokeStyle=col+"1)";g.beginPath();g.moveTo(mouth.x,mouth.y);g.lineTo(bx,by);g.stroke()}
     /* flammes qui s'échappent de la sphère et de la traînée */
     const n=Math.max(1,Math.round(N(9)*dt*60));
     for(let k=0;k<n;k++){const f=R(0,1),px=bx-dx*L*f*.85+R(-.8,.8)*rb*.7,py=by-dy*L*f*.85+R(-.8,.8)*rb*.7;
      add(fl,px,py,-dx*R(30,170)+R(-60,60),-dy*R(30,170)+R(-60,60)-20,R(.4,.95),R(.5,1)*rb*R(.5,1.1));
      if(Math.random()<.35)add(em,px,py,R(-90,90)-dx*60,R(-90,90)-dy*60,R(.6,1.4),R(1.5,3.2))}
     fireball(bx,by,rb,t+q.i*.7,1)}}

   /* flammes puis braises (additif) */
   for(const p of fl){const age=t-p.t0;if(age<0)continue;const q=age/p.l,s=p.s*(1-.5*q),sp=q<.2?FW:q<.5?FY:q<.78?FO:FR;
    dot(sp,p.x,p.y,s*1.7,Math.pow(1-q,.7)*.85*endF);if(q<.45)dot(FO,p.x,p.y,s*2.4,(.45-q)*.5*endF)}
   for(const p of em){const age=t-p.t0;if(age<0)continue;const q=age/p.l,fl2=.6+.4*Math.sin(age*30+p.r);dot(q<.5?FY:FO,p.x,p.y,p.s*SC*1.5,(1-q)*fl2*.95*endF)}

   /* ---- IMPACTS ---- */
   for(const q of tg){const k=t-q.TH;if(k<0)continue;
    if(!q.b){q.b=1;burst(q)}
    const sc=q.i?.8:1,A0=k<.12?1:1-sm((k-.12)/.9);
    if(A0>0){const rad=Math.max(8,Rm*.34*sc*ease(k/.35)),rg=g.createRadialGradient(q.x,q.y,0,q.x,q.y,rad);
     rg.addColorStop(0,`rgba(255,252,220,${A0})`);rg.addColorStop(.28,`rgba(255,225,100,${A0*.95})`);rg.addColorStop(.6,`rgba(255,110,25,${A0*.65})`);rg.addColorStop(.88,`rgba(190,30,10,${A0*.3})`);rg.addColorStop(1,"rgba(120,10,0,0)");
     g.globalAlpha=1;g.fillStyle=rg;g.beginPath();g.arc(q.x,q.y,rad,0,TAU);g.fill();
     dot(FW,q.x,q.y,Math.max(q.w,q.h)*1.5*(1+k),A0*.8)}
    const fa=k<.05?k/.05:1-sm((k-.05)/.35);if(fa>0){g.globalAlpha=fa*(q.i?.25:.5);g.fillStyle="#ffc680";g.fillRect(0,0,W,H)}
    /* onde de choc circulaire orange et rouge */
    for(let i=0;i<3;i++){const s=(k-i*.08)/.9;if(s<=0||s>=1)continue;g.globalAlpha=(1-s)*.9;g.lineWidth=(22-i*5)*(1-s)*SC+2;g.strokeStyle=i%2?"#ff4a1a":"#ffa43a";g.beginPath();g.arc(q.x,q.y,Rm*.5*sc*ease(s),0,TAU);g.stroke()}}

   g.globalAlpha=1;g.globalCompositeOperation="source-over";
   requestAnimationFrame(frame)}
  requestAnimationFrame(frame)});

 /* ---------- sons : signes de mains, inspiration, souffle de feu, impact ---------- */
 for(let i=0;i<8;i++)noise(.1+i*.1,.04,.08);
 noise(T.S,T.I-T.S,.14);tone(140,T.S,T.I-T.S,"sawtooth",.04,520);
 sfxSwing();noise(T.F,.9,.34);tone(210,T.F,.8,"sawtooth",.1,70);
 for(let i=0;i<N(36);i++)noise(T.F+R(0,TH0-T.F+.3),R(.03,.08),.05+.05*Math.random());
 for(const q of tg){noise(q.TH,1.0,.5);noise(q.TH+.05,.6,.25);tone(100,q.TH,.9,"square",.2,30);tone(62,q.TH,1.4,"sine",.25,22)}
 for(let i=0;i<10;i++)noise(TH0+.3+i*.15,.06,.05);

 /* ---------- cibles touchées et fin ---------- */
 for(const q of tg)setTimeout(()=>{try{
  if(!lo){nShake(q.el);if(!q.i)nShake(a)}
  q.el.animate([{filter:"brightness(3) saturate(1.3) sepia(.6) drop-shadow(0 0 22px #ff8a2a)"},{filter:"brightness(1.5) drop-shadow(0 0 10px #ff5a1a)",offset:.35},{filter:"none"}],{duration:900});
  q.el.animate([{transform:"none"},{transform:`translate(${(ux*14).toFixed(1)}px,${(uy*14).toFixed(1)}px)`,offset:.2},{transform:"none"}],{duration:500})}catch(e){}},q.TH*1000);
 try{await done}catch(e){console.error("[katon-fx]",e)}
 finally{try{mvA.cancel();fxA.cancel()}catch(e){}root.remove();a.style.zIndex=prevZ}
};
})();
