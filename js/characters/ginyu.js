/* =====================================================================
   GINYU (SSR, booster Permanent) — kit, passifs et animations
   Chargement : js/accounts/accounts.js, liste FILES, juste AVANT "js/characters/freezer.js".
   Pour équilibrer : ST (stats, coût d'ultime) et les pourcentages P(...).
   ===================================================================== */
(function(){
"use strict";
if(typeof KITS=="undefined"||typeof POOL=="undefined"||!window.SOLO||typeof NV=="undefined")return;
const card=POOL.find(c=>c.n=="Ginyu");if(!card)return;
const {AL,FO,live,rnd}=window.SOLO;
const P=p=>Math.round(p*.6),wait=ms=>new Promise(r=>setTimeout(r,ms));
const lg=s=>{if(B)B.log.push(s)},Q=e=>{(B.fr=B.fr||[]).push(e)};
/* Noms reconnus comme membres du commando (nom de la carte) */
const SQUAD=[/^Ginyu/,/^(Recoome|Reacum|Rikum)/,/^(Burter|Burta|Butta)/,/^(Jeice|Jeece)/,/^(Guldo|Gurdo)/];
const inSquad=u=>SQUAD.some(r=>r.test(u.n));
const power=x=>x.atk+x.spa+x.mh;
const strongest=a=>a.reduce((m,x)=>power(x)>power(m)?x:m);
const targets=u=>live(FO(u)).filter(x=>!x.boss);

/* ---------- Kit ---------- */
const ST={mh:95,atk:70,spa:75,def:55,sdf:55,spd:65,nd:180};
PS.pgi=["Capitaine du commando","Si toute l’équipe fait partie du commando Ginyu, invoque les membres manquants. Sous 10 % de PV (1 fois) : lance Body change sur l’ennemi le plus fort, avec 60 % de chances de rater"];
PS.pgt=["Esprit d’équipe","Si toute l’équipe est composée uniquement de membres du commando Ginyu : chacun gagne +30 % dans toutes ses stats, utilise son attaque avancée pour faire sa pose spéciale, puis Ginyu lance la vidéo GinyuForceIntro avec la musique GinyuForce."];
KITS[card.n]={mh:ST.mh,atk:ST.atk,spa:ST.spa,def:ST.def,sdf:ST.sdf,spd:ST.spd,ps:["pgi","pgt"],mv:[
 {k:0,t:"p",nm:"Coup de pied",pw:P(100),so:1,pre:1,vfx:"gnyKick",ds:"Inflige 100 % de l’attaque à 1 ennemi"},
 {k:1,t:"s",nm:"Attaque laiteuse",pw:P(185),aoe:2,cd:2,so:1,pre:1,vfx:"gnyBeam",ds:"Inflige 185 % de l’attaque spéciale à 2 ennemis"},
 {k:2,t:"s",nm:"Body change",so:1,pre:1,gbc:1,vfx:"gnyChange",ds:"Échange de corps avec la cible : illustration, attaques, stats, PV et passifs. Sans effet sur les boss"}]};
card.kit=1;
const _mkU=mkU;
mkU=function(c,side,sh){const u=_mkU(c,side,sh);
 if(c.n==card.n){u.need=Math.round(ST.nd*NDM);u.ndr=u.need/u.mh;u.fbf=u.fbf||[];u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd}}
 return u};
if(typeof bacl=="function"&&!bacl.__artO){const _b=bacl;bacl=function(x){return(x&&x.artO)||_b.apply(this,arguments)};bacl.__artO=1}

/* ---------- Body change ---------- */
const BODY=["n","e","r","sh","lv","mv","ps","mh","hp","atk","spa","def","sdf","spd","o","fst","fbf","need","ndr"];
function swap(g,t){const ag=bacl(g),at=bacl(t);
 for(const k of BODY){const v=g[k];g[k]=t[k];t[k]=v}
 g.artO=at;t.artO=ag;
 for(const x of[g,t]){x.cd=0;x.gAuto=1;x.ch=Math.min(x.ch||0,x.need)}
 g.fx="🔄 Nouveau corps";t.fx="🔄 Corps de Ginyu";
 lg(`🔄 Body change : le camp de Ginyu prend le corps de ${g.n}, l’adversaire se retrouve dans celui de ${t.n}`)}
function mark(u,t,mv){[...B.P,...B.E].forEach(z=>{z.va=z.vs=""});u.vs=mv.vfx;t.va=mv.vfx;B.la={u,mv}}

/* sous 10 % de PV : Body change automatique, 60 % d'échec */
function lowHp(d){if(!B||d.gAuto||d.hp<=0||d.hp>=d.mh*.1||!d.ps||!d.ps.includes("pgi"))return;
 d.gAuto=1;const b=B;
 Q({fn:async()=>{const F=targets(d);if(B!==b||b.over||d.hp<=0||!F.length)return;
  if(Math.random()<.6){d.fx="❌ Raté";lg(`❌ ${d.n} tente un Body change désespéré… raté !`);rb();return}
  const t=strongest(F),mv={nm:"Body change",vfx:"gnyChange",pre:1,t:"s",k:2};
  mark(d,t,mv);swap(d,t);const po=await castAnim();rb();po&&po()}})}
const _hit=hit;
hit=function(a,d,mv){const n=_hit.apply(this,arguments),dg=hit.dg,cr=hit.crit,ab=hit.ab;
 lowHp(d);hit.dg=dg;hit.crit=cr;hit.ab=ab;return n};

/* Commando complet au lancement : Ginyu survit une seule fois à un coup fatal avec 1 PV. */
const _ko=ko;
ko=function(u){if(B&&u&&u.gnyFullSquad&&!u.gnySurvived&&u.hp<=0&&!u.dead){u.gnySurvived=1;u.hp=1;u.fx="💥 1 PV";lg("💥 Ginyu aurait dû être K.O. : il survit avec 1 PV grâce au commando complet !");return}return _ko.apply(this,arguments)};

const _da=doAct;
doAct=function(u,k,t){const mv=u&&u.mv&&u.mv[k];
 if(!mv||!mv.gbc)return _da.apply(this,arguments);
 B.la=null;B.ht=new Set();
 if(!t||t.hp<=0||t.side==u.side){const F=targets(u);t=F.length?strongest(F):null}
 else if(t.boss&&u.side=="e"){const F=targets(u);t=F.length?strongest(F):t}
 if(!t||t.boss){lg(`❌ ${u.n} : Body change ne fonctionne pas sur les boss (jauge conservée)`);return}
 u.ch=0;sfx("ult");mark(u,t,mv);swap(u,t)};
const _av=av;
av=function(u){const a=_av.apply(this,arguments);
 if(u.mv[2]&&u.mv[2].gbc&&!targets(u).length){const i=a.indexOf(2);if(i>=0)a.splice(i,1)}
 return a};

/* ---------- Début de combat : poses du commando et survie de Ginyu ---------- */
const FULL_NAMES=["Ginyu","Jeice","Burta","Recoome","Guldo"];
const fullSquad=A=>FULL_NAMES.every(n=>A.some(u=>u.n===n));
function ginyuIntro(){
 const b=B;if(!b||b.over)return Promise.resolve();
 return new Promise(resolve=>{
  const wrap=document.createElement("div");wrap.id="ginyu-force-intro";
  wrap.style.cssText="position:fixed;inset:0;z-index:100000;background:#000;display:flex;align-items:center;justify-content:center";
  const v=document.createElement("video");v.src="assets/video/GinyuForceIntro.mp4";v.autoplay=true;v.playsInline=true;v.preload="auto";
  v.style.cssText="width:100%;height:100%;object-fit:contain";
  const skip=document.createElement("button");skip.type="button";skip.textContent="Passer ⏭";
  skip.style.cssText="position:absolute;right:18px;bottom:18px;z-index:2;padding:10px 16px;border:0;border-radius:10px;background:#ffffffdd;color:#111;font-weight:700";
  wrap.append(v,skip);document.body.appendChild(wrap);
  const fsOn=()=>{try{const e=document.documentElement,f=e.requestFullscreen||e.webkitRequestFullscreen;if(f&&!document.fullscreenElement&&!document.webkitFullscreenElement){const p=f.call(e);if(p&&p.catch)p.catch(()=>{})}}catch(e){}};
  const fsOff=()=>{try{const x=document.exitFullscreen||document.webkitExitFullscreen;if(x&&(document.fullscreenElement||document.webkitFullscreenElement)){const p=x.call(document);if(p&&p.catch)p.catch(()=>{})}}catch(e){}};
  const music=new Audio("assets/audio/GinyuForce.mp3");music.loop=false;
  try{music.volume=typeof MUV==="function"?Math.max(0,Math.min(1,MUV())):.35;if(typeof mute!=="undefined"&&mute)music.volume=0}catch(e){}
  let done=false;const end=()=>{if(done)return;done=true;try{v.pause();music.pause();music.currentTime=0}catch(e){}wrap.remove();fsOff();resolve()};
  v.onended=end;v.onerror=end;skip.onclick=end;fsOn();
  const ap=music.play();if(ap&&ap.catch)ap.catch(()=>{});
  const vp=v.play();if(vp&&vp.catch)vp.catch(()=>{v.muted=true;v.play().catch(end)});
 });
}
const _ki=kzInit;
kzInit=function(b){_ki.apply(this,arguments);
 for(const A of[b.P,b.E]){
  const startedFull=fullSquad(A);
  const g=A.find(u=>u.ps&&u.ps.includes("pgi"));if(!g)continue;
  if(A.every(inSquad))for(const r of SQUAD){if(A.some(u=>r.test(u.n)))continue;
   const c=POOL.find(z=>r.test(z.n));if(!c)continue;
   const u=mkU(c,g.side,0);u.fbf=u.fbf||[];A.push(u);if(b.order)b.order.push(u);lg(`🦎 ${g.n} appelle ${u.n} !`)}
  const S=A.filter(inSquad);
  if(startedFull)g.gnyFullSquad=1;
  if(!A.length||!A.every(inSquad)||S.length<2)continue;
  for(const u of S){u.fst=u.fst||{};for(const q of["atk","spa","def","sdf","spd"])u.fst[q]=(u.fst[q]||1)*1.3;u.fx="+30 %";
   /* Les quatre équipiers jouent leur attaque avancée en action bonus ; Ginyu garde son tour normal et ne lance pas cette attaque. */
   if(u===g||u.n==="Ginyu")continue;
   const F=live(FO(u));if(F.length&&u.mv[1])Q({u,k:3,t:rnd(F),txt:`${u.n} : pose spéciale (attaque avancée bonus) !`,mvx:{...u.mv[1],k:3,cd:0}})}
  /* L'intro est ajoutée après les quatre attaques bonus : Ginyu ne fait pas son attaque avancée. */
  Q({fn:()=>ginyuIntro()});
 }
};

/* =====================================================================
   Animations
   ===================================================================== */
const at=(x,y,s,r)=>`translate(-50%,-50%) translate(${x}px,${y}px) scale(${s}) rotate(${r||0}deg)`;
const R=(a,b)=>a+Math.random()*(b-a);
const tn=(...a)=>{try{tone(...a)}catch(e){}},nz=(...a)=>{try{noise(...a)}catch(e){}};
function fx(x,y,css,frames,dur,delay,html){const e=document.createElement("div");
 e.style.cssText=`position:fixed;pointer-events:none;z-index:9000;left:${x}px;top:${y}px;${css}`;e.innerHTML=html||"";document.body.appendChild(e);
 e.animate(frames,{duration:dur,delay:delay||0,fill:"both",easing:"ease-out"}).onfinish=()=>e.remove();return e}
const dot=(p,sz,bg,frames,dur,delay,more)=>fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:${bg};${more||""}`,frames,dur,delay);
const pop=(s0,s1)=>[{transform:at(0,0,s0),opacity:0},{transform:at(0,0,(s0+s1)/2),opacity:1,offset:.2},{transform:at(0,0,s1),opacity:0}];
const screen_=(bg,frames,dur,delay,more)=>fx(0,0,`width:100vw;height:100vh;background:${bg};${more||""}`,frames,dur,delay);
const fade=[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.8},{opacity:0}];
const tgOf=(u,v)=>FO(u).filter(z=>z.va==v).map(z=>uEl(z)).filter(Boolean);
function shake(e,amp,ms){const k=[];for(let i=0;i<9;i++)k.push({transform:`translate(${(i%2?-1:1)*amp*(1-i/8)}px,${(i%3-1)*amp*.4}px)`});e.animate(k,{duration:ms})}
function debris(p,n,dist,cols){for(let i=0;i<n;i++){const a=R(0,6.28),d=R(.3,1)*dist,s=R(5,13);
 dot(p,s,cols[i%cols.length],[{transform:at(0,0,1),opacity:1},{transform:at(Math.cos(a)*d,Math.sin(a)*d*.7+30,.5,R(0,360)),opacity:0}],R(600,1200),0,i%2?"border-radius:2px;":"")}}

NV.gnyKick=async u=>{const a=uEl(u),T=tgOf(u,"gnyKick")[0];if(!a||!T)return;
 const A=ctr(a),p=ctr(T),dx=p.x-A.x,dy=p.y-A.y;
 a.animate([{transform:"none"},{transform:`translate(${-dx*.08}px,${-dy*.08}px)`,offset:.2},{transform:`translate(${dx*.75}px,${dy*.75}px) rotate(${dx<0?-35:35}deg)`,offset:.55},{transform:"none"}],{duration:620});
 await wait(340);nz(0,.15,.4);dot(p,150,"radial-gradient(#fff,#c070ff 45%,transparent 70%)",pop(.2,1.4),380);debris(p,8,80,["#fff","#c070ff"]);shake(T,10,300);await wait(350)};

NV.gnyBeam=async u=>{const a=uEl(u),T=tgOf(u,"gnyBeam");if(!a||!T.length)return;
 const A=ctr(a),TP=T.map(ctr),M={x:TP.reduce((s,p)=>s+p.x,0)/TP.length,y:TP.reduce((s,p)=>s+p.y,0)/TP.length},
  side=M.x>=A.x?1:-1,H={x:A.x-side*55,y:A.y};
 screen_("#14002ccc",fade,2900);
 /* bras en arrière, sphère qui grandit, éclairs */
 a.animate([{transform:"none"},{transform:`translate(${-side*14}px,0) rotate(${-side*12}deg)`,offset:.3},{transform:`translate(${-side*18}px,0) rotate(${-side*14}deg)`,offset:.8},{transform:"none"}],{duration:1400});
 dot(H,110,"radial-gradient(#fff,#ff6ad5 35%,#8a2be2 60%,transparent 72%)",[{transform:at(0,0,.1),opacity:0},{transform:at(0,0,.7),opacity:1,offset:.4},{transform:at(0,0,1.25),opacity:1,offset:.9},{transform:at(0,0,.6),opacity:0}],1150,0,"box-shadow:0 0 45px #d44bff;");
 for(let i=0;i<14;i++)fx(H.x,H.y,`width:${R(30,70)}px;height:2px;background:#f4d0ff;box-shadow:0 0 8px #d44bff;transform-origin:0 50%`,[{transform:`rotate(${R(0,360)}deg) translateX(10px)`,opacity:1},{transform:`rotate(${R(0,360)}deg) translateX(30px)`,opacity:0}],170,200+i*60);
 tn(90,0,1,"sawtooth",.07,700);await wait(1050);
 /* rayon épais vers chaque cible */
 a.animate([{transform:`translate(${-side*16}px,0)`},{transform:`translate(${side*26}px,0) rotate(${side*9}deg)`,offset:.25},{transform:"none"}],{duration:800});
 tn(500,0,.6,"sawtooth",.15,80);nz(0,.5,.35);
 TP.forEach(p=>{const len=Math.hypot(p.x-H.x,p.y-H.y),an=Math.atan2(p.y-H.y,p.x-H.x)*180/Math.PI;
  fx(H.x,H.y-35,`width:${len}px;height:70px;border-radius:35px;transform-origin:0 50%;background:linear-gradient(transparent,#8a2be2 18%,#ff6ad5 35%,#fff 50%,#ff6ad5 65%,#8a2be2 82%,transparent);box-shadow:0 0 35px #c040ff`,
   [{transform:`rotate(${an}deg) scale(0,.5)`,opacity:1},{transform:`rotate(${an}deg) scale(1,1.1)`,opacity:1,offset:.25},{transform:`rotate(${an}deg) scale(1,1)`,opacity:1,offset:.65},{transform:`rotate(${an}deg) scale(1,0)`,opacity:0}],850)});
 await wait(260);
 /* explosion géante, débris, poussière, cratère */
 screen_("#e8b0ff",[{opacity:0},{opacity:.85,offset:.2},{opacity:0}],450);
 dot(M,Math.min(innerWidth,innerHeight)*.9,"radial-gradient(#fff,#ff6ad5 25%,#7a1fd0 50%,transparent 70%)",pop(.1,1.3),1100);
 nz(0,1,.55);tn(55,0,1,"sine",.35,20);
 TP.forEach((p,i)=>{
  fx(p.x,p.y+40,"width:170px;height:55px;border-radius:50%;background:radial-gradient(#000 25%,#2a1530 50%,#6b4a5a 62%,transparent 70%)",[{transform:at(0,0,.2),opacity:0},{transform:at(0,0,1),opacity:1,offset:.15},{transform:at(0,0,1),opacity:1,offset:.8},{transform:at(0,0,1),opacity:0}],1900,200);
  dot(p,240,"radial-gradient(#fff,#c040ff 40%,transparent 70%)",pop(.2,1.5),750);debris(p,18,190,["#8a2be2","#6b5a4a","#ff6ad5"]);
  for(let j=0;j<7;j++)dot(p,60,"radial-gradient(#b9a8b4bb,transparent 70%)",[{transform:at(0,0,.4),opacity:.8},{transform:at(R(-110,110),-R(20,100),1.8),opacity:0}],R(900,1400),j*40);
  shake(T[i],18,650)});
 await wait(1200)};

NV.gnyChange=async u=>{const a=uEl(u),T=tgOf(u,"gnyChange")[0];if(!a||!T)return;
 const A=ctr(a),p=ctr(T),ch={x:A.x,y:A.y+6},mouth={x:A.x,y:A.y-22};
 screen_("#10001ed9",fade,3200);
 /* poing dans la poitrine + blessure */
 fx(A.x+(p.x>A.x?-70:70),A.y,"font-size:46px",[{transform:at(0,0,1.3),opacity:1},{transform:at(p.x>A.x?70:-70,6,.9),opacity:1,offset:.7},{transform:at(p.x>A.x?70:-70,6,.9),opacity:0}],420,0,"👊");
 await wait(290);nz(0,.2,.5);tn(80,0,.3,"square",.25,40);shake(a,14,350);
 dot(ch,46,"radial-gradient(#500 25%,#c0102a 55%,transparent 70%)",[{transform:at(0,0,.3),opacity:1},{transform:at(0,0,1),opacity:1,offset:.85},{transform:at(0,0,1),opacity:0}],1700);
 debris(ch,9,60,["#c0102a","#7a0015"]);await wait(550);
 /* pose écartée */
 a.animate([{transform:"none"},{transform:"scale(1.35,1.08)",offset:.2},{transform:"scale(1.35,1.08)",offset:.85},{transform:"none"}],{duration:1500});
 for(const[x,y]of[[-1,-1],[1,-1],[-1,1],[1,1]])fx(A.x,A.y,"width:70px;height:8px;border-radius:8px;background:#b44bff;box-shadow:0 0 16px #b44bff;transform-origin:0 50%",[{transform:`rotate(${Math.atan2(y,x)*57.3}deg) translateX(20px)`,opacity:0},{opacity:1,offset:.2},{transform:`rotate(${Math.atan2(y,x)*57.3}deg) translateX(70px)`,opacity:0}],900);
 await wait(400);
 /* vague violette depuis la bouche */
 tn(200,0,.9,"sawtooth",.12,900);
 for(let i=0;i<14;i++)dot(mouth,70-i*2.5,"radial-gradient(#fff,#b44bff 45%,transparent 72%)",[{transform:at(0,0,.3),opacity:1},{transform:at(p.x-mouth.x,p.y-mouth.y,1.3),opacity:1,offset:.9},{transform:at(p.x-mouth.x,p.y-mouth.y,.5),opacity:0}],600,i*35);
 await wait(850);
 /* les deux corps s'illuminent, couleurs inversées, flash blanc */
 for(const q of[A,p])dot(q,230,"radial-gradient(#fff,#d88aff 40%,transparent 70%)",pop(.3,1.3),1000);
 screen_("transparent",[{opacity:0},{opacity:1,offset:.1},{opacity:0,offset:.3},{opacity:1,offset:.45},{opacity:1,offset:.85},{opacity:0}],900,0,"backdrop-filter:invert(1) hue-rotate(40deg);-webkit-backdrop-filter:invert(1) hue-rotate(40deg);");
 shake(a,9,900);shake(T,9,900);await wait(900);
 tn(1200,0,.4,"sine",.2,100);screen_("#fff",[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.5},{opacity:0}],650);
 await wait(300)};
})();
