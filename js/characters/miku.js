/* Hatsune Miku (SEC, booster Permanent) — kit, passif, terrain joint avec Teto, sons et animations.
   À charger en DERNIER dans FILES (js/accounts/accounts.js). */
(function(){
"use strict";
if(typeof KITS=="undefined"||typeof POOL=="undefined"||!window.SOLO)return;
const card=POOL.find(c=>c.n=="Hatsune Miku");if(!card)return;
const {AL,FO,live,rnd,STK}=window.SOLO;
const P=p=>Math.round(p*.6), DIR="assets/audio/", TQ="#39e6d4";
/* Volumes (0 à 1) : sons « one/two/three/beam » et musiques de Miku / Teto */
/* Volumes : alignés sur la musique du jeu (curseur Musique × 0,3, voir music.js) puis corrigés selon la puissance de chaque mp3
   (mesurée : musiques du jeu ≈ −11,7 dB) et légèrement plus fort (×1,15). K > 1 = fichier plus faible à remonter. */
const K={one:.83,two:.83,three:.83,beam:2.4,world:1.15,mesm:.81,teto:1.22,tak:.85,rinne:.78,bird:1.29,fz:.74,gk:.65,gny:1};
const lvl=k=>{let m=.5;try{if(window.MUV)m=MUV()}catch(e){}return Math.min(1,m*.3*(K[k]||1))};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const lg=s=>{if(B)B.log.push(s)};
const addB=(u,k,m,t)=>window.SOLO.addB(u,k,m,t);
const isMiku=u=>u.n=="Hatsune Miku";

/* ---------- Skins animés (boutique Skins) : les plus chers du jeu (15 000 💚) ---------- */
[{id:"miku-retry-now",name:"Retry Now",c:"Hatsune Miku",n:"skMkR",p:15000,a:1},
 {id:"teto-birdbrain",name:"BirdBrain",c:"Kasane Teto",n:"skTtB",p:15000,a:1}].forEach(k=>{if(!SKINS.some(x=>x.id==k.id))SKINS.push(k)});
/* vrai si l’unité est dans ton équipe et porte (équipé) le skin d’id donné */
const skinOn=(u,id)=>{try{if(!u||u.side!="p")return false;const k=skOf(u.n,u.sh);return!!k&&k.id==id}catch(e){return false}};
window.MKSKIN=skinOn;

/* ---------- Kit (stats à équilibrer ici) ---------- */
const ST={mh:95,atk:40,spa:90,def:50,sdf:60,spd:70,nd:240};
PS.mkdiva=["Virtual Diva","Gagne 1 charge de mélodie à chacun de ses tours (max 3). Au tour suivant la 3e charge : Miku Miku Beam automatique (220 % att. spé sur 1 ennemi), 1 seule fois par combat. Chaque attaque : att. spé +10 % (4 tours)"];
PS.mkjoint=["Terrain joint : Mesmerizer","Avec Kasane Teto au début du combat : stats de l’équipe +10 % pendant 4 tours ; à chaque attaque de Teto, Miku enchaîne avec Sonic Note"];
KITS[card.n]={mh:ST.mh,atk:ST.atk,spa:ST.spa,def:ST.def,sdf:ST.sdf,spd:ST.spd,ps:["mkdiva","mkjoint"],mv:[
 {k:0,t:"s",nm:"Sonic Note",pw:P(80),so:1,pre:1,vfx:"mkNote",ds:"Inflige 80 % de l’attaque spéciale"},
 {k:1,t:"s",nm:"Digital Concert",pw:P(40),hits:3,aoe:6,cd:2,so:1,pre:1,vfx:"mkConcert",mk:"concert",ds:"3 × 40 % de l’attaque spéciale sur tous les ennemis. Attaque des alliés +15 % (2 tours)"},
 {k:2,t:"s",nm:"World Is Mine",pw:0,so:1,pre:1,sup:1,self:1,vfx:"mkWorld",mk:"world",ds:"Alliés : bouclier de 15 % des PV max, vitesse +20 % et 15 % d’esquive (2 tours)"}]};
card.kit=1;
const _mkU=mkU;
mkU=function(c,side,sh){const u=_mkU(c,side,sh);
 if(c.n==card.n){u.need=Math.round(ST.nd*NDM);u.ndr=u.need/u.mh;u.fbf=u.fbf||[];u.mkc=0;u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd}}
 return u};

/* ---------- Sons et musique ---------- */
/* Les mp3 sont dans assets/audio/ : freezer-final (musique de combat de Freezer en forme finale, b.fzOst), retry-now (skin Retry Now de Miku), birdbrain (skin BirdBrain de Teto), one, two, three, beam (sons de Miku), world-is-mine, mesmerizer (musiques de Miku), ochame (musique de Teto), tak-pppp (duo shiny Miku + Teto) */
const sounds={};["one","two","three","beam"].forEach(n=>{sounds[n]=new Audio(DIR+n+".mp3");sounds[n].preload="auto"});
const theme={world:new Audio(DIR+"world-is-mine.mp3"),mesm:new Audio(DIR+"mesmerizer.mp3"),teto:new Audio(DIR+"ochame.mp3"),tak:new Audio(DIR+"tak-pppp.mp3"),rinne:new Audio(DIR+"retry-now.mp3"),bird:new Audio(DIR+"birdbrain.mp3"),fz:new Audio(DIR+"freezer-final.mp3"),gk:new Audio(DIR+"goku-ssj.mp3"),ic:new Audio(DIR+"ichigo-bankai.mp3"),gny:new Audio(DIR+"GinyuForce.mp3")};
Object.values(theme).forEach(a=>{a.loop=true;a.preload="auto"});
["tak","rinne","bird","fz","gk","ic"].forEach(k=>{theme[k].preload="none"});   /* musiques optionnelles : chargées seulement quand elles servent */
[...Object.values(sounds),...Object.values(theme)].forEach(a=>a.addEventListener("error",()=>console.warn("[miku] fichier audio introuvable :",a.src)));
const game=new Set(),_play=HTMLMediaElement.prototype.play;
let cur=null,quiet=null;   /* quiet : son qui coupe la musique tant qu'il joue */
HTMLMediaElement.prototype.play=function(){if((this.src||"").includes("assets/music/")){game.add(this);this.muted=!!(cur||quiet)}return _play.apply(this,arguments)};
function music(){const b=B;let w=null;
 /* musique du duo : coupée pour le reste du combat dès que Miku ou Teto meurt */
 if(b&&b.mkT>0&&!b.mkMort&&b.mkDuo&&b.mkDuo.every(d=>d.some(z=>z.hp<=0)))b.mkMort=1;
 const lei=!!(b&&b.lhMusic),gnyIntro=!!(b&&b.gnyIntro); /* pendant la vidéo Ginyu : silence musical complet */
 if(b&&!b.over&&!mute&&TAB=="bt"&&!gnyIntro&&!lei)w=b.gnyOst?"gny":b.fzOst?"fz":b.gkOst?"gk":b.icOst?"ic":(b.mkT>0&&!b.mkMort?(b.mkTak?"tak":"mesm"):b.mkTheme||null);   /* Les thèmes de personnage remplacent la BGM du combat */
 if(quiet&&(quiet.ended||mute||!b||b.over))quiet=null;
 if(w!=cur){if(cur)theme[cur].pause();cur=w;if(w){theme[w].currentTime=0}}
 if(w)theme[w].volume=lvl(w)
 if(w){theme[w].muted=!!quiet;if(theme[w].paused)theme[w].play().catch(()=>{})}
 game.forEach(a=>{a.muted=!!(w||(quiet&&!lei)||gnyIntro)})}
function snd(n){if(mute)return;const a=sounds[n];a.currentTime=0;a.volume=lvl(n);a.muted=false;quiet=a;
 a.onended=a.onerror=()=>{if(quiet===a)quiet=null;music()};music();
 a.play().catch(()=>{quiet=null;music()});return a}
/* iPhone / Safari : chaque son doit être « débloqué » par un premier toucher */
const unlock=()=>{removeEventListener("pointerdown",unlock,true);
 [...Object.values(sounds),...Object.values(theme)].forEach(a=>{if(!a.paused)return;a.muted=true;const p=a.play();
  if(p)p.then(()=>{if(a!==quiet&&a!==theme[cur]){a.pause();a.currentTime=0}a.muted=false}).catch(()=>{a.muted=false})})};
addEventListener("pointerdown",unlock,true);
const _r=render;render=function(){const r=_r.apply(this,arguments);try{music()}catch(e){console.error(e)}return r};
setInterval(()=>{if(cur||quiet)music()},300);

/* ---------- Animations ---------- */
const css=document.createElement("style");
css.textContent=`.mkfx{position:fixed;pointer-events:none;z-index:9000;left:0;top:0}
.mkMz{background-image:url(assets/images/miku-mesmerizer.gif)!important}
.ttMz{background-image:url(assets/images/teto-mesmerizer.gif),url(assets/images/permTt.webp)!important}
.skMkR{background-image:url(assets/images/skMkR.webp)}
.skTtB{background-image:url(assets/images/skTtB.webp)}
.mkMzT{background-image:url(assets/images/miku-tak.gif)!important}
.ttMzT{background-image:url(assets/images/teto-tak.gif),url(assets/images/permTt.webp)!important}`;
document.head.appendChild(css);
/* l’illustration choisie pour le combat (x.artO) prime sur celle de la carte */
if(typeof bacl=="function"){const _bacl=bacl;bacl=function(x){return(x&&x.artO)||_bacl.apply(this,arguments)}}
function fx(x,y,style,text,frames,opt){const e=document.createElement("div");e.className="mkfx";e.textContent=text||"";
 e.style.cssText=`left:${x}px;top:${y}px;${style}`;document.body.appendChild(e);
 e.animate(frames,{fill:"both",easing:"ease-out",...opt}).onfinish=()=>e.remove();return e}
const at=(dx,dy,s,r)=>`translate(-50%,-50%) translate(${dx||0}px,${dy||0}px) scale(${s==null?1:s}) rotate(${r||0}deg)`;
const pos=u=>{const e=uEl(u);return e?ctr(e):null};
function burst(p,n,chars,dist,dur){for(let i=0;i<n;i++){const a=Math.random()*6.28,d=dist*(.3+Math.random());
 fx(p.x,p.y,`font-size:${14+Math.random()*18}px;color:${i%3?TQ:"#ff7ac8"};text-shadow:0 0 8px currentColor`,rnd(chars),
  [{transform:at(0,0,.3),opacity:1},{transform:at(Math.cos(a)*d,Math.sin(a)*d,1.2,a*40),opacity:0}],{duration:dur*(.6+Math.random()*.6)})}}
function note(A,T,delay){fx(A.x,A.y,`font-size:34px;color:${TQ};text-shadow:0 0 12px ${TQ}`,rnd(["♪","♫","♬"]),
 [{transform:at(0,0,.5),opacity:1},{transform:at((T.x-A.x)/2,(T.y-A.y)/2-50,1.4,20),opacity:1,offset:.5},{transform:at(T.x-A.x,T.y-A.y,1),opacity:.9}],{duration:520,delay})}
const SC=()=>Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620)),PK="#ff7ac8",RD="#ff2d55";
const tn=(...a)=>{try{tone(...a)}catch(e){}},nz=(...a)=>{try{noise(...a)}catch(e){}};
function ring(p,col,size,dur,delay,w,end){fx(p.x,p.y,`width:${size}px;height:${size}px;border-radius:50%;border:${w||4}px solid ${col};box-shadow:0 0 24px ${col},inset 0 0 24px ${col}`,"",
 [{transform:at(0,0,.1),opacity:0},{transform:at(0,0,.3),opacity:1,offset:.12},{transform:at(0,0,end||1),opacity:0}],{duration:dur,delay:delay||0})}
function glow(p,sz,col,dur,delay){fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(#fff,${col} 45%,transparent 70%)`,"",
 [{transform:at(0,0,.2),opacity:0},{transform:at(0,0,.6),opacity:1,offset:.2},{transform:at(0,0,1.6),opacity:0}],{duration:dur,delay:delay||0})}
function shk(u,amp,ms){const e=u&&uEl(u);if(!e)return;const k=[{transform:"none"}];for(let i=0;i<8;i++)k.push({transform:`translate(${(i%2?-1:1)*amp*(1-i/9)}px,${(i%3-1)*amp*.4}px)`});k.push({transform:"none"});e.animate(k,{duration:ms||360})}
function noteW(A,T,delay,col,size){const px=-(T.y-A.y),py=T.x-A.x,n=Math.hypot(px,py)||1,o=(Math.random()*2-1)*80;
 fx(A.x,A.y,`font-size:${size||30}px;color:${col};text-shadow:0 0 12px ${col}`,rnd(["♪","♫","♬","♩"]),
  [{transform:at(0,0,.4,0),opacity:0},{transform:at(0,-20,1,-15),opacity:1,offset:.15},{transform:at((T.x-A.x)/2+px/n*o,(T.y-A.y)/2+py/n*o-40,1.5,25),opacity:1,offset:.55},{transform:at(T.x-A.x,T.y-A.y,1,-10),opacity:.9}],{duration:560,delay})}
NV.mkNote=async u=>{const A=pos(u),t=FO(u).find(z=>z.va=="mkNote"),T=t&&pos(t);if(!A||!T)return;sfx("click");note(A,T,0);await wait(520);burst(T,8,["♪","✦"],50,500);await wait(250)};
NV.mkConcert=async u=>{const A=pos(u);if(!A)return;const el=uEl(u),U=FO(u).filter(z=>pos(z)),T=U.map(pos),s=SC(),COL=[TQ,PK,"#fff"];
 /* scène holographique : fond sombre, disque, colonne de lumière, égaliseur */
 fx(0,0,`width:100vw;height:100vh;background:linear-gradient(#04122acc,#0a3a55aa 70%,#39e6d433)`,"",[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.88},{opacity:0}],{duration:3800});
 fx(A.x,A.y+72*s,`width:${280*s}px;height:${76*s}px;border-radius:50%;border:3px solid ${TQ};background:radial-gradient(${TQ}66,transparent 70%);box-shadow:0 0 30px ${TQ}`,"",
  [{transform:at(0,0,.2),opacity:0},{transform:at(0,0,1),opacity:1,offset:.15},{transform:at(0,0,1.08),opacity:.8,offset:.85},{transform:at(0,0,1),opacity:0}],{duration:3600});
 fx(A.x,A.y,`width:${130*s}px;height:${300*s}px;background:linear-gradient(transparent,${TQ}99 60%,#fff9);clip-path:polygon(15% 0,85% 0,100% 100%,0 100%);mix-blend-mode:screen`,"",
  [{transform:"translate(-50%,-78%) scaleY(0)",opacity:0},{transform:"translate(-50%,-78%) scaleY(1)",opacity:.9,offset:.15},{transform:"translate(-50%,-78%) scaleY(1)",opacity:.7,offset:.85},{transform:"translate(-50%,-78%) scaleY(1)",opacity:0}],{duration:3600});
 for(let i=0;i<11;i++){const h=[];for(let j=0;j<10;j++)h.push({transform:`translate(-50%,-100%) scaleY(${.2+Math.random()*.9})`,opacity:.9});
  fx(A.x+(i-5)*22*s,A.y+84*s,`width:9px;height:${70*s}px;border-radius:5px;background:linear-gradient(${PK},${TQ});box-shadow:0 0 10px ${TQ}`,"",h,{duration:3400,easing:"ease-in-out",delay:200})}
 if(el){el.style.zIndex=10;el.animate([{transform:"none",filter:"none"},{transform:"scale(1.12) translateY(-10px)",filter:`drop-shadow(0 0 16px ${TQ})`,offset:.12},{transform:"scale(1.1) translateY(-10px)",filter:`drop-shadow(0 0 22px ${PK})`,offset:.85},{transform:"none",filter:"none"}],{duration:3600,easing:"ease-in-out"})}
 nz(0,.4,.08);
 /* 3 vagues de notes */
 for(let w=0;w<3;w++){const d=500+w*900,c=COL[w];
  setTimeout(()=>{if(!B)return;ring(A,c,260*s,1000,0,6,5);ring(A,c,260*s,1000,150,3,4);tn(520+w*160,0,.35,"sine",.07,900)},d);
  T.forEach((p,i)=>{for(let k=0;k<3;k++)noteW(A,p,d+i*40+k*70,k?COL[(w+k)%3]:c,34);
   setTimeout(()=>{glow(p,150*s,c,500);burst(p,7,["♪","♫","✦"],70,600);shk(U[i],10,320)},d+560+i*40)})}
 await wait(3000);
 /* final */
 fx(A.x,A.y,`font-size:${120*s}px;color:#fff;text-shadow:0 0 24px ${TQ},0 0 48px ${PK}`,"♫",[{transform:at(0,0,.3),opacity:1},{transform:at(0,-40,1.4,10),opacity:1,offset:.5},{transform:at(0,-80,2.2),opacity:0}],{duration:900});
 T.forEach((p,i)=>{ring(p,"#fff",180*s,800,i*30,5,2.2);burst(p,12,["♪","♫","✦","★"],110,900);shk(U[i],16,400)});
 await wait(900);if(el)el.style.zIndex=""};
NV.mkWorld=async u=>{
 fx(0,0,`width:100vw;height:100vh;background:linear-gradient(#06142acc,#0a4a55aa 70%,#39e6d455)`,"",[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.85},{opacity:0}],{duration:3200});
 for(let i=0;i<5;i++)fx(innerWidth*(i+.5)/5,0,`width:70px;height:110vh;margin-left:-35px;transform-origin:50% 0;background:linear-gradient(${i%2?"#ff7ac8":TQ},transparent);clip-path:polygon(45% 0,55% 0,100% 100%,0 100%);mix-blend-mode:screen`,"",
  [{transform:"rotate(-18deg)",opacity:0},{transform:"rotate(16deg)",opacity:.8},{transform:"rotate(-12deg)",opacity:0}],{duration:3000,delay:i*90});
 await wait(900);
 fx(0,innerHeight/2,`width:45vw;height:80vh;margin-top:-40vh;border-radius:50%;background:radial-gradient(closest-side,transparent 55%,${TQ},transparent)`,"",
  [{transform:"translateX(-60vw)"},{transform:"translateX(110vw)"}],{duration:1400});
 await wait(800);live(AL(u)).map(pos).filter(Boolean).forEach(p=>burst(p,10,["♪","★","✦"],55,900));await wait(1200)};

async function beam(u){const b=B,F=live(FO(u));if(!F.length)return;const x=rnd(F),el=uEl(u),A=pos(u),T=pos(x),s=SC();
 let done;const end=wait(10400);
 if(el&&A&&T){
  const dx=T.x-A.x,dy=T.y-A.y,d=Math.hypot(dx,dy)||1,ang=Math.atan2(dy,dx)*180/Math.PI,O={x:A.x+dx/d*60,y:A.y+dy/d*60};
  el.style.zIndex=10;el.animate([{transform:"none",filter:"none"},{transform:`translate(${dx*.08}px,${dy*.08}px) scale(1.18)`,filter:`drop-shadow(0 0 20px ${TQ})`}],{duration:1500,fill:"forwards"});
  /* écran assombri autour de Miku, cible verrouillée */
  fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at ${A.x}px ${A.y}px,#00061a55,#00061ad9 75%)`,"",[{opacity:0},{opacity:1,offset:.06},{opacity:1,offset:.93},{opacity:0}],{duration:7600});
  fx(T.x,T.y,`width:${150*s}px;height:${150*s}px;border-radius:50%;border:3px dashed ${RD};box-shadow:0 0 20px ${RD}`,"",[{transform:at(0,0,2,0),opacity:0},{transform:at(0,0,1,90),opacity:1,offset:.5},{transform:at(0,0,.9,180),opacity:.8}],{duration:1500});
  /* charge : orbe qui grossit, particules aspirées, anneaux qui se contractent */
  fx(O.x,O.y,`width:56px;height:56px;border-radius:50%;background:radial-gradient(#fff,${TQ} 50%,transparent);box-shadow:0 0 40px ${TQ}`,"",[{transform:at(0,0,.2),opacity:1},{transform:at(0,0,1.4),offset:.6},{transform:at(0,0,3.4)}],{duration:1500});
  for(let i=0;i<30;i++){const a=Math.random()*6.28,r=(160+Math.random()*140)*s;
   fx(O.x,O.y,`width:10px;height:10px;border-radius:50%;background:${i%2?"#fff":i%3?TQ:PK};box-shadow:0 0 10px ${TQ}`,"",[{transform:at(Math.cos(a)*r,Math.sin(a)*r,1),opacity:0},{opacity:1,offset:.3},{transform:at(0,0,.3),opacity:0}],{duration:700+Math.random()*500,delay:i*40})}
  for(let i=0;i<3;i++)fx(O.x,O.y,`width:${240*s}px;height:${240*s}px;border-radius:50%;border:4px solid ${i?PK:TQ};box-shadow:0 0 24px ${TQ}`,"",[{transform:at(0,0,1.8),opacity:0},{opacity:.9,offset:.3},{transform:at(0,0,.1),opacity:0}],{duration:700,delay:i*380});
  tn(180,0,1.5,"sawtooth",.05,2000);
  await wait(1500);done=snd("beam");
  /* tir : flash blanc, éclat à la bouche du rayon, trois couches de faisceau */
  fx(0,0,`width:100vw;height:100vh;background:#fff`,"",[{opacity:0},{opacity:.85,offset:.12},{opacity:0}],{duration:500});
  glow(O,300*s,TQ,700);ring(O,"#fff",200*s,700,0,6,4);
  await wait(120);
  const len=Math.hypot(T.x-O.x,T.y-O.y),L=(H,bg,sh,ph)=>{const k=[{transform:`rotate(${ang}deg) scale(0,.2)`}];
   for(let i=0;i<14;i++)k.push({transform:`rotate(${ang}deg) scale(1,${(i%2?1.25:.85)*(ph||1)})`,offset:.04+i*.065});k.push({transform:`rotate(${ang}deg) scale(1,0)`});
   fx(O.x,O.y-H/2,`width:${len}px;height:${H}px;border-radius:${H/2}px;transform-origin:0 50%;background:${bg};box-shadow:${sh}`,"",k,{duration:5400})};
  L(150*s,`linear-gradient(transparent,${TQ}88 25%,${TQ}cc 50%,${TQ}88 75%,transparent)`,`0 0 60px ${TQ}`,1);
  L(90*s,`linear-gradient(transparent,${PK} 25%,#fff 50%,${PK} 75%,transparent)`,`0 0 40px ${PK}`,1.05);
  L(34*s,"#fff","0 0 30px #fff",.9);
  for(let i=0;i<36;i++){await wait(150);if(B!==b){if(done){done.pause();quiet=null;music()}return}const r=Math.random();
   burst({x:O.x+(T.x-O.x)*r,y:O.y+(T.y-O.y)*r},3,["★","♥","♪"],70,700);
   if(i%3==0){ring(T,i%2?PK:TQ,260*s,800,0,5,3);glow(T,220*s,i%2?PK:TQ,500);burst(T,6,["★","♥","♫"],110,800)}
   if(i%4==0){shk(x,14,360);glow(O,120*s,TQ,300)}}
  /* explosion finale */
  fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at ${T.x}px ${T.y}px,#fff,${TQ}88 50%,transparent 85%)`,"",[{opacity:0},{opacity:1,offset:.1},{opacity:0}],{duration:900});
  glow(T,520*s,"#fff",1500);[300,520,760].forEach((z,i)=>ring(T,i%2?PK:TQ,z*s,1200,i*130,6,3));
  burst(T,60,["★","♥","♪","✦","♫"],300,2000);shk(x,30,700);
 }else done=snd("beam");
 if(B!==b)return;
 [...b.P,...b.E].forEach(z=>{z.fx="";z.va=z.vs=""});
 const n=hit(u,x,{k:3,t:"s",nm:"Miku Miku Beam",pw:P(220)});lg(`💠 ${u.n} → Miku Miku Beam sur ${x.n} (−${n})`);
 addB(u,"spa",1.1,4);chkOver();rb();
 if(window.TETOFOLLOW){TETOFOLLOW(u,x);await kzChain();if(B!==b)return}
 await end;const e=uEl(u);if(e){e.getAnimations().forEach(a=>a.cancel());e.style.zIndex=""}}

/* ---------- Actions ---------- */
const _da=doAct;
doAct=function(u,k,t){const b=B,mv=u.mv[k];
 if(mv&&mv.mk=="world"){b.ht=new Set();u.ch=0;sfx("ult");const A=live(AL(u));
  A.forEach(x=>{const g=Math.round(x.mh*.15);x.shd=(x.shd||0)+g;x.mkS=g;x.mkST=2;addB(x,"spd",1.2,2);x.pdg=2;x.pdv=Math.max(x.pdv||0,.15);x.fx="🛡️ "+g});
  addB(u,"spa",1.1,4);u.vs=mv.vfx;b.la={u,mv};if(!(b.mkT>0)||b.mkMort)b.mkTheme=skinOn(u,"miku-retry-now")?"rinne":"world";music();
  lg(`🎤 ${u.n} → World Is Mine : bouclier 15 %, vitesse +20 % et esquive 15 % (2 tours)`);return}
 const r=_da(u,k,t);
 if(isMiku(u)){addB(u,"spa",1.1,4);
  if(mv&&mv.mk=="concert")live(AL(u)).forEach(x=>{addB(x,"atk",1.15,2);addB(x,"spa",1.15,2);x.fx="ATK +15 %"})}
 if(u.n=="Kasane Teto"&&b.mkT>0&&mv&&!mv.duo&&!mv.sup&&!mv.self){
  const m=live(AL(u)).find(isMiku),F=live(FO(u));
  if(m&&F.length&&!(m.imm>0))(b.fr=b.fr||[]).push({u:m,k:3,t:t&&t.hp>0&&t.side!=u.side?t:rnd(F),txt:`${m.n} rejoint ${u.n} !`,mvx:{...m.mv[0],k:3,duo:1}})}
 return r};

/* ---------- Charges de mélodie : au début du tour de Miku ---------- */
const _dc=duoCheck;
duoCheck=async function(b){await _dc.apply(this,arguments);
 const u=b.cur;if(B!==b||b.over||!u||!isMiku(u)||u.hp<=0||u.imm>0||u.mkR===b.round)return;
 u.mkR=b.round;
 if(u.mkBeam)return;                                   /* Miku Miku Beam : 1 seule fois par combat, puis plus de charges */
 if(u.mkc>=3){u.mkc=0;u.mkBeam=1;await beam(u)}
 else{u.mkc++;u.fx="🎵 "+u.mkc+"/3";snd(["one","two","three"][u.mkc-1]);lg(`🎵 ${u.n} : charge de mélodie ${u.mkc}/3`);rb()}};

/* ---------- Intro du terrain Mesmerizer (début de combat) ---------- */
/* tak : Miku ET Teto sont shiny → version « Tak » : fond pastel, illustrations qui entrent des deux côtés, fleurs, titre PPPP */
function mzIntro(m,t,tak){const pm=pos(m),pt=pos(t);if(!pm||!pt)return false;const mid={x:(pm.x+pt.x)/2,y:(pm.y+pt.y)/2},s=SC(),C1=tak?"#7fd8ee":TQ,C2=tak?"#ff9a5a":RD,D=tak?3800:3200;
 fx(0,0,`width:100vw;height:100vh;background:${tak?"linear-gradient(105deg,#7fd8eecc,#fff1e0dd 50%,#ff9a5acc)":"linear-gradient(105deg,#0a4a55cc,#0a0a24dd 50%,#7a0a2acc)"}`,"",[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.8},{opacity:0}],{duration:D});
 [[pm,C1,0],[pt,C2,1]].forEach(([p,c,i])=>{
  fx(p.x,0,`width:90px;height:110vh;margin-left:-45px;background:linear-gradient(${c},transparent);clip-path:polygon(35% 0,65% 0,100% 100%,0 100%);mix-blend-mode:${tak?"normal":"screen"}`,"",[{opacity:0},{opacity:tak?.7:.9,offset:.3},{opacity:0}],{duration:2400});
  ring(p,c,160*s,1200,300,5,4);ring(p,c,160*s,1200,700,5,4);
  for(let k=0;k<10;k++){const a=k/10*6.28;
   fx(p.x,p.y,`font-size:26px;color:${c};text-shadow:0 0 10px ${c}`,tak?(i?rnd(["✿","❀"]):rnd(["♪","★"])):(i?"▼":rnd(["♪","♫"])),[{transform:at(0,0,.4,0),opacity:0},{transform:at(Math.cos(a)*70,Math.sin(a)*70-20,1,a*30),opacity:1,offset:.3},{transform:at(mid.x-p.x,mid.y-p.y,.6,360),opacity:0}],{duration:1300,delay:500+k*60})}});
 if(tak)[["assets/images/miku-tak.gif",.24,-1,C1],["assets/images/teto-tak.gif",.76,1,C2]].forEach(([img,fx0,sg,c])=>
  fx(innerWidth*fx0,innerHeight*.55,`width:${190*s}px;height:${190*s}px;border-radius:50%;background:url(${img}) center 15%/cover;border:4px solid #fff;box-shadow:0 0 28px ${c}`,"",
   [{transform:at(sg*innerWidth*.5,0,.6,sg*14),opacity:0},{transform:at(0,0,1,0),opacity:1,offset:.3},{transform:at(0,0,1,0),opacity:1,offset:.78},{transform:at(0,-24,.9,0),opacity:0}],{duration:2300,delay:300}));
 [m,t].forEach((z,i)=>{const e=uEl(z);if(e)e.animate([{filter:"none"},{filter:`drop-shadow(0 0 18px ${i?C2:C1}) brightness(1.3)`,offset:.4},{filter:"none"}],{duration:2400})});
 setTimeout(()=>{glow(mid,300*s,"#fff",900);ring(mid,"#fff",200*s,1000,0,6,6);ring(mid,C1,200*s,1100,120,4,7);ring(mid,C2,200*s,1100,240,4,8);burst(mid,tak?34:26,tak?["✿","❀","★","♪","♫"]:["♪","★","✦","♫"],240,1400)},1700);
 fx(innerWidth/2,innerHeight*.28,`font-size:min(11vw,${64*s}px);font-weight:900;letter-spacing:.14em;color:#fff;white-space:nowrap;${tak?"-webkit-text-stroke:2px #7a4a2a;":""}text-shadow:0 0 12px ${C1},0 0 28px ${C2}`,tak?"✿ PPPP ✿":"MESMERIZER",
  [{transform:at(0,0,.5,0),opacity:0},{transform:at(0,0,1.05,0),opacity:1,offset:.25},{transform:at(0,0,1,0),opacity:1,offset:.8},{transform:at(0,10,1,0),opacity:0}],{duration:2200,delay:1400});
 tn(300,0,1.2,"sine",.05,1200);return true}

/* ---------- Terrain joint et durées ---------- */
const _ki=kzInit;
kzInit=function(b){_ki(b);b.mkT=0;b.mkTheme=null;b.mkTak=0;b.mkMort=0;b.mkDuo=[];
 for(const A of[b.P,b.E]){const m=A.find(isMiku),t=A.find(z=>z.n=="Kasane Teto");if(!m||!t)continue;
  const tak=!!(m.sh&&t.sh);   /* Miku ET Teto shiny : duo « Tak » (illustrations, intro et musique PPPP) */
  b.mkT=4;b.mkDuo.push([m,t]);if(tak)b.mkTak=1;A.forEach(x=>STK.forEach(q=>addB(x,q,1.1,4)));m.artO=tak?"mkMzT":"mkMz";t.artO=tak?"ttMzT":"ttMz";
  lg("🌀 Terrain joint Mesmerizer"+(tak?" ✨ version Tak":"")+" : stats de l’équipe +10 % (4 tours)");
  const go=n=>{if(B!==b||b.over)return;if(!mzIntro(m,t,tak)&&n<12)setTimeout(()=>go(n+1),250)};setTimeout(()=>go(0),600)}};
const _kt=kzTick;
kzTick=function(){const b=B;_kt.apply(this,arguments);if(!b||B!==b)return;
 for(const x of[...b.P,...b.E])if(x.mkST>0&&!--x.mkST){x.shd=Math.max(0,(x.shd||0)-x.mkS);x.mkS=0}
 if(b.mkT>0&&!--b.mkT){[...b.P,...b.E].forEach(x=>{if(/^(mkMz|ttMz)T?$/.test(x.artO||""))x.artO=null});lg("🌀 Le terrain Mesmerizer se dissipe")}};
})();
