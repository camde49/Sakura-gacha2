/* Hatsune Miku (SEC, booster Permanent) — kit, passif, terrain joint avec Teto, sons et animations.
   À charger en DERNIER dans FILES (js/accounts/accounts.js). */
(function(){
"use strict";
if(typeof KITS=="undefined"||typeof POOL=="undefined"||!window.SOLO)return;
const card=POOL.find(c=>c.n=="Hatsune Miku");if(!card)return;
const {AL,FO,live,rnd,STK}=window.SOLO;
const P=p=>Math.round(p*.6), DIR="assets/audio/", TQ="#39e6d4";
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const lg=s=>{if(B)B.log.push(s)};
const addB=(u,k,m,t)=>window.SOLO.addB(u,k,m,t);
const isMiku=u=>u.n=="Hatsune Miku";

/* ---------- Kit (stats à équilibrer ici) ---------- */
const ST={mh:110,atk:40,spa:110,def:60,sdf:70,spd:80,nd:200};
PS.mkdiva=["Virtual Diva","Gagne 1 charge de mélodie à chacun de ses tours (max 3). Au tour suivant la 3e charge : Miku Miku Beam automatique (300 % att. spé sur 1 ennemi). Chaque attaque : att. spé +10 % (4 tours)"];
PS.mkjoint=["Terrain joint : Mesmerizer","Avec Kasane Teto au début du combat : stats de l’équipe +20 % pendant 4 tours ; à chaque attaque de Teto, Miku enchaîne avec Sonic Note"];
KITS[card.n]={mh:ST.mh,atk:ST.atk,spa:ST.spa,def:ST.def,sdf:ST.sdf,spd:ST.spd,ps:["mkdiva","mkjoint"],mv:[
 {k:0,t:"s",nm:"Sonic Note",pw:P(100),so:1,pre:1,vfx:"mkNote",ds:"Inflige 100 % de l’attaque spéciale"},
 {k:1,t:"s",nm:"Digital Concert",pw:P(50),hits:3,aoe:6,cd:2,so:1,pre:1,vfx:"mkConcert",mk:"concert",ds:"3 × 50 % de l’attaque spéciale sur tous les ennemis. Attaque des alliés +25 % (2 tours)"},
 {k:2,t:"s",nm:"World Is Mine",pw:0,so:1,pre:1,sup:1,self:1,vfx:"mkWorld",mk:"world",ds:"Alliés : bouclier de 25 % des PV max, vitesse +30 % et 25 % d’esquive (2 tours)"}]};
card.kit=1;
const _mkU=mkU;
mkU=function(c,side,sh){const u=_mkU(c,side,sh);
 if(c.n==card.n){u.need=Math.round(ST.nd*NDM);u.ndr=u.need/u.mh;u.fbf=u.fbf||[];u.mkc=0;u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd}}
 return u};

/* ---------- Sons et musique ---------- */
/* Les mp3 sont dans assets/audio/ : one, two, three, beam (sons de Miku), world-is-mine, mesmerizer (musiques de Miku), ochame (musique de Teto) */
const sounds={};["one","two","three","beam"].forEach(n=>{sounds[n]=new Audio(DIR+n+".mp3");sounds[n].preload="auto"});
const theme={world:new Audio(DIR+"world-is-mine.mp3"),mesm:new Audio(DIR+"mesmerizer.mp3"),teto:new Audio(DIR+"ochame.mp3")};
Object.values(theme).forEach(a=>{a.loop=true;a.preload="auto"});
[...Object.values(sounds),...Object.values(theme)].forEach(a=>a.addEventListener("error",()=>console.warn("[miku] fichier audio introuvable :",a.src)));
const game=new Set(),_play=HTMLMediaElement.prototype.play;
let cur=null,quiet=null;   /* quiet : son qui coupe la musique tant qu'il joue */
HTMLMediaElement.prototype.play=function(){if((this.src||"").includes("assets/music/")){game.add(this);this.muted=!!(cur||quiet)}return _play.apply(this,arguments)};
function music(){const b=B;let w=null;
 if(b&&!b.over&&!mute&&TAB=="bt")w=b.mkT>0?"mesm":b.mkTheme||null;
 if(quiet&&(quiet.ended||mute||!b||b.over))quiet=null;
 if(w!=cur){if(cur)theme[cur].pause();cur=w;if(w){theme[w].currentTime=0;theme[w].volume=.5}}
 if(w){theme[w].muted=!!quiet;if(theme[w].paused)theme[w].play().catch(()=>{})}
 game.forEach(a=>{a.muted=!!(w||quiet)})}
function snd(n){if(mute)return;const a=sounds[n];a.currentTime=0;a.volume=1;a.muted=false;quiet=a;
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
.ttMz{background-image:url(assets/images/teto-mesmerizer.gif),url(assets/images/permTt.webp)!important}`;
document.head.appendChild(css);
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
NV.mkNote=async u=>{const A=pos(u),t=FO(u).find(z=>z.va=="mkNote"),T=t&&pos(t);if(!A||!T)return;sfx("click");note(A,T,0);await wait(520);burst(T,8,["♪","✦"],50,500);await wait(250)};
NV.mkConcert=async u=>{const A=pos(u);if(!A)return;const T=FO(u).map(pos).filter(Boolean);
 fx(A.x,A.y,`width:150px;height:150px;border-radius:50%;border:3px solid ${TQ};box-shadow:0 0 30px ${TQ},inset 0 0 30px ${TQ}`,"",[{transform:at(0,0,.2),opacity:1},{transform:at(0,0,2),opacity:0}],{duration:900,iterations:2});
 for(let w=0;w<3;w++)T.forEach((p,i)=>note(A,p,w*380+i*50));
 await wait(1300);T.forEach(p=>burst(p,10,["♪","♫","✦"],60,600));await wait(500)};
NV.mkWorld=async u=>{
 fx(0,0,`width:100vw;height:100vh;background:linear-gradient(#06142acc,#0a4a55aa 70%,#39e6d455)`,"",[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.85},{opacity:0}],{duration:3200});
 for(let i=0;i<5;i++)fx(innerWidth*(i+.5)/5,0,`width:70px;height:110vh;margin-left:-35px;transform-origin:50% 0;background:linear-gradient(${i%2?"#ff7ac8":TQ},transparent);clip-path:polygon(45% 0,55% 0,100% 100%,0 100%);mix-blend-mode:screen`,"",
  [{transform:"rotate(-18deg)",opacity:0},{transform:"rotate(16deg)",opacity:.8},{transform:"rotate(-12deg)",opacity:0}],{duration:3000,delay:i*90});
 await wait(900);
 fx(0,innerHeight/2,`width:45vw;height:80vh;margin-top:-40vh;border-radius:50%;background:radial-gradient(closest-side,transparent 55%,${TQ},transparent)`,"",
  [{transform:"translateX(-60vw)"},{transform:"translateX(110vw)"}],{duration:1400});
 await wait(800);live(AL(u)).map(pos).filter(Boolean).forEach(p=>burst(p,10,["♪","★","✦"],55,900));await wait(1200)};

async function beam(u){const b=B,F=live(FO(u));if(!F.length)return;const x=rnd(F),el=uEl(u),A=pos(u),T=pos(x);
 let done;const end=wait(10400);
 if(el&&A&&T){
  const dx=T.x-A.x,dy=T.y-A.y,d=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)*180/Math.PI,O={x:A.x+dx/d*55,y:A.y+dy/d*55};
  el.style.zIndex=10;el.animate([{transform:"none"},{transform:`translate(${dx*.1}px,${dy*.1}px) scale(1.15)`}],{duration:500,fill:"forwards"});
  uEl(x)&&uEl(x).animate([{filter:"none"},{filter:`drop-shadow(0 0 14px ${TQ})`},{filter:"none"}],{duration:1400});
  fx(O.x,O.y,`width:46px;height:46px;border-radius:50%;background:radial-gradient(#fff,${TQ} 55%,transparent);box-shadow:0 0 30px ${TQ}`,"",[{transform:at(0,0,0)},{transform:at(0,0,1.5)}],{duration:1400});
  await wait(1200);done=snd("beam");await wait(200);
  const len=Math.hypot(T.x-O.x,T.y-O.y);
  fx(O.x,O.y-35,`width:${len}px;height:70px;border-radius:35px;transform-origin:0 50%;background:linear-gradient(transparent,${TQ} 22%,#fff 50%,${TQ} 78%,transparent);box-shadow:0 0 45px ${TQ}`,"",
   [{transform:`rotate(${ang}deg) scale(0,.3)`},{transform:`rotate(${ang}deg) scale(1,1.3)`,offset:.06},{transform:`rotate(${ang}deg) scale(1,.9)`,offset:.5},{transform:`rotate(${ang}deg) scale(1,1.25)`,offset:.9},{transform:`rotate(${ang}deg) scale(1,0)`}],{duration:6000});
  for(let i=0;i<24;i++){await wait(230);if(B!==b){if(done){done.pause();quiet=null;music()}return}const r=Math.random();
   burst({x:O.x+(T.x-O.x)*r,y:O.y+(T.y-O.y)*r},3,["★","♥","♪"],60,700);burst(T,4,["★","♥","♫"],80,700)}
  fx(T.x,T.y,`width:240px;height:240px;border-radius:50%;background:radial-gradient(#fff,${TQ} 40%,#ff7ac888 60%,transparent 72%)`,"",[{transform:at(0,0,0),opacity:1},{transform:at(0,0,2.4),opacity:0}],{duration:1800});
  burst(T,45,["★","♥","♪","✦"],200,1800);
 }else done=snd("beam");
 if(B!==b)return;
 [...b.P,...b.E].forEach(z=>{z.fx="";z.va=z.vs=""});
 const n=hit(u,x,{k:3,t:"s",nm:"Miku Miku Beam",pw:P(300)});lg(`💠 ${u.n} → Miku Miku Beam sur ${x.n} (−${n})`);
 addB(u,"spa",1.1,4);chkOver();rb();
 if(window.TETOFOLLOW){TETOFOLLOW(u,x);await kzChain();if(B!==b)return}
 await end;const e=uEl(u);if(e){e.getAnimations().forEach(a=>a.cancel());e.style.zIndex=""}}

/* ---------- Actions ---------- */
const _da=doAct;
doAct=function(u,k,t){const b=B,mv=u.mv[k];
 if(mv&&mv.mk=="world"){b.ht=new Set();u.ch=0;sfx("ult");const A=live(AL(u));
  A.forEach(x=>{const g=Math.round(x.mh*.25);x.shd=(x.shd||0)+g;x.mkS=g;x.mkST=2;addB(x,"spd",1.3,2);x.pdg=2;x.pdv=Math.max(x.pdv||0,.25);x.fx="🛡️ "+g});
  addB(u,"spa",1.1,4);u.vs=mv.vfx;b.la={u,mv};if(!(b.mkT>0))b.mkTheme="world";music();
  lg(`🎤 ${u.n} → World Is Mine : bouclier 25 %, vitesse +30 % et esquive 25 % (2 tours)`);return}
 const r=_da(u,k,t);
 if(isMiku(u)){addB(u,"spa",1.1,4);
  if(mv&&mv.mk=="concert")live(AL(u)).forEach(x=>{addB(x,"atk",1.25,2);addB(x,"spa",1.25,2);x.fx="ATK +25 %"})}
 if(u.n=="Kasane Teto"&&b.mkT>0&&mv&&!mv.duo&&!mv.sup&&!mv.self){
  const m=live(AL(u)).find(isMiku),F=live(FO(u));
  if(m&&F.length&&!(m.imm>0))(b.fr=b.fr||[]).push({u:m,k:3,t:t&&t.hp>0&&t.side!=u.side?t:rnd(F),txt:`${m.n} rejoint ${u.n} !`,mvx:{...m.mv[0],k:3,duo:1}})}
 return r};

/* ---------- Charges de mélodie : au début du tour de Miku ---------- */
const _dc=duoCheck;
duoCheck=async function(b){await _dc.apply(this,arguments);
 const u=b.cur;if(B!==b||b.over||!u||!isMiku(u)||u.hp<=0||u.imm>0||u.mkR===b.round)return;
 u.mkR=b.round;
 if(u.mkc>=3){u.mkc=0;await beam(u)}
 else{u.mkc++;u.fx="🎵 "+u.mkc+"/3";snd(["one","two","three"][u.mkc-1]);lg(`🎵 ${u.n} : charge de mélodie ${u.mkc}/3`);rb()}};

/* ---------- Terrain joint et durées ---------- */
const _ki=kzInit;
kzInit=function(b){_ki(b);b.mkT=0;b.mkTheme=null;
 for(const A of[b.P,b.E]){const m=A.find(isMiku),t=A.find(z=>z.n=="Kasane Teto");if(!m||!t)continue;
  b.mkT=4;A.forEach(x=>STK.forEach(q=>addB(x,q,1.2,4)));m.artO="mkMz";t.artO="ttMz";
  lg("🌀 Terrain joint Mesmerizer : stats de l’équipe +20 % (4 tours)")}};
const _kt=kzTick;
kzTick=function(){const b=B;_kt.apply(this,arguments);if(!b||B!==b)return;
 for(const x of[...b.P,...b.E])if(x.mkST>0&&!--x.mkST){x.shd=Math.max(0,(x.shd||0)-x.mkS);x.mkS=0}
 if(b.mkT>0&&!--b.mkT){[...b.P,...b.E].forEach(x=>{if(x.artO=="mkMz"||x.artO=="ttMz")x.artO=null});lg("🌀 Le terrain Mesmerizer se dissipe")}};
})();
