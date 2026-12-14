/* Kasane Teto (SEC, booster Permanent) — kit, pain, terrain joint avec Miku et animations.
   À charger APRÈS miku.js (le terrain Mesmerizer : stats +10 % et illustrations est géré dans miku.js). */
(function(){
"use strict";
if(typeof KITS=="undefined"||typeof POOL=="undefined"||!window.SOLO)return;
const card=POOL.find(c=>c.n=="Kasane Teto");if(!card)return;
const {AL,FO,live,rnd}=window.SOLO;
const P=p=>Math.round(p*.6), wait=ms=>new Promise(r=>setTimeout(r,ms));
const lg=s=>{if(B)B.log.push(s)};
const isT=u=>u.n=="Kasane Teto";

/* ---------- Kit (stats à équilibrer ici) ---------- */
const ST={mh:100,atk:90,spa:85,def:55,sdf:50,spd:65,nd:240};
PS.ttpain=["Pain de Teto","Ramasse 1 pain à chacun de ses tours. À 3 pains : un allié (Miku en priorité) gagne 30 % de perforation (2 tours)"];
PS.ttjoint=["Terrain joint : Mesmerizer","Avec Hatsune Miku au début du combat : stats de l’équipe +10 % (4 tours) ; à chaque attaque de Miku, Teto enchaîne avec Drill Strike"];
KITS[card.n]={mh:ST.mh,atk:ST.atk,spa:ST.spa,def:ST.def,sdf:ST.sdf,spd:ST.spd,ps:["ttpain","ttjoint"],mv:[
 {k:0,t:"p",nm:"Drill Strike",pw:P(100),imm:.1,so:1,pre:1,vfx:"ttDrill",ds:"Inflige 100 % de l’attaque, 10 % de chances d’immobiliser 1 tour"},
 {k:1,t:"s",nm:"Ochame Kinou",pw:P(55),hits:3,cd:2,so:1,pre:1,vfx:"ttChaos",ds:"3 × 55 % de l’attaque spéciale sur 1 ennemi. Critique de l’équipe +20 % (3 tours)"},
 {k:2,t:"s",nm:"Teto Territory",pw:P(140),aoe:6,so:1,pre:1,vfx:"ttTerr",ds:"140 % de l’attaque spéciale sur tous les ennemis. Équipe : critique +30 % et dégâts critiques +15 % (3 tours)"}]};
card.kit=1;
const _mkU=mkU;
mkU=function(c,side,sh){const u=_mkU(c,side,sh);
 if(c.n==card.n){u.need=Math.round(ST.nd*NDM);u.ndr=u.need/u.mh;u.fbf=u.fbf||[];u.pain=0;u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd}}
 return u};

/* ---------- Perforation et dégâts critiques ---------- */
const _hit=hit;
hit=function(a,d,mv){
 let n=_hit(a,d,a.tpn>0?{...mv,pen:Math.min(1,(mv.pen||0)+.3)}:mv);
 const cr=hit.crit,dg=hit.dg,ab=hit.ab;
 if(cr&&a.tcd>0&&d.hp>0){const x=Math.round(n*.15);if(x>0){d.hp-=x;n+=x;dfx(d,x,0,0);ko(d)}}
 hit.crit=cr;hit.dg=dg;hit.ab=ab;return n};

/* ---------- Actions et enchaînement du terrain joint ---------- */
function follow(miku,t){const b=B;if(!b||!(b.mkT>0))return;
 const u=live(AL(miku)).find(isT),F=live(FO(miku));
 if(u&&F.length&&!(u.imm>0))(b.fr=b.fr||[]).push({u,k:3,t:t&&t.hp>0&&t.side!=u.side?t:rnd(F),txt:`${u.n} rejoint ${miku.n} !`,mvx:{...u.mv[0],k:3,duo:1}})}
window.TETOFOLLOW=follow;
const _da=doAct;
doAct=function(u,k,t){const b=B,mv=u.mv[k];
 const r=_da(u,k,t);
 if(isT(u)&&mv&&(k==1||k==2)){
  live(AL(u)).forEach(x=>{(x.kcs=x.kcs||[]).push({c:k==2?.3:.2,t:3});if(k==2)x.tcd=3;x.fx=k==2?"Critique +30 %":"Critique +20 %"});
  if(k==2&&(!(b.mkT>0)||b.mkMort))b.mkTheme=(window.MKSKIN&&MKSKIN(u,"teto-birdbrain"))?"bird":"teto"}
 if(u.n=="Hatsune Miku"&&mv&&!mv.duo&&!mv.sup)follow(u,t);
 return r};

/* ---------- Pain : au début du tour de Teto ---------- */
const _dc=duoCheck;
duoCheck=async function(b){await _dc.apply(this,arguments);
 const u=b.cur;if(B!==b||b.over||!u||!isT(u)||u.hp<=0||u.imm>0||u.painR===b.round)return;
 u.painR=b.round;u.pain++;const p=uEl(u);if(p)float(ctr(p),"🍞",30,[{transform:at(0,-80,.5),opacity:0},{transform:at(0,0,1.4),opacity:1},{transform:at(0,0,.3),opacity:0}],800);
 if(u.pain<3){u.fx="🍞 "+u.pain+"/3";lg(`🍞 ${u.n} ramasse un pain (${u.pain}/3)`)}
 else{u.pain=0;const A=live(AL(u)),x=A.find(z=>z.n=="Hatsune Miku")||A.reduce((m,z)=>Math.max(z.atk,z.spa)>Math.max(m.atk,m.spa)?z:m);
  await giveBread(u,x);if(B!==b||b.over)return;
  x.tpn=2;x.fx="Perforation +30 %";lg(`🍞 ${u.n} : ${x.n} gagne 30 % de perforation (2 tours)`)}
 rb()};
const _kt=kzTick;
kzTick=function(){const b=B;_kt.apply(this,arguments);if(!b||B!==b)return;
 for(const x of[...b.P,...b.E]){if(x.tpn>0)x.tpn--;if(x.tcd>0)x.tcd--}};

/* ---------- Animations ---------- */
const PNK="#ff5fb0",RD="#ff2d55",CH=["♪","★","♫","✖","!","♥","✦","♬"];
const sty=document.createElement("style");sty.textContent=".ttfx{position:fixed;pointer-events:none;z-index:9000;left:0;top:0}";document.head.appendChild(sty);
const at=(x,y,s,r)=>`translate(-50%,-50%) translate(${x}px,${y}px) scale(${s}) rotate(${r||0}deg)`;
const SC=()=>Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620));
const tn=(...a)=>{try{tone(...a)}catch(e){}},nz=(...a)=>{try{noise(...a)}catch(e){}};
function float(p,text,size,frames,dur,css,delay){const e=document.createElement("div");e.className="ttfx";e.textContent=text;
 e.style.cssText=`left:${p.x}px;top:${p.y}px;font-size:${size}px;${css||""}`;document.body.appendChild(e);
 e.animate(frames,{duration:dur,delay:delay||0,fill:"both",easing:"ease-in-out"}).onfinish=()=>e.remove();return e}
const DR="width:34px;height:80px;background:repeating-linear-gradient(155deg,#ff2d55 0 8px,#8e0f2e 8px 14px,#ff7a9c 14px 17px);clip-path:polygon(0 0,100% 0,50% 100%);filter:drop-shadow(0 0 8px #ff2d55)";
const DG="width:58px;height:170px;background:repeating-linear-gradient(160deg,#ff2d55 0 10px,#7a0a24 10px 18px,#ffb3c6 18px 22px);clip-path:polygon(0 0,100% 0,50% 100%);filter:drop-shadow(0 0 12px #ff2d55)";
const spinE=e=>{try{e.animate([{scale:"1 1"},{scale:".7 1"}],{duration:110,iterations:Infinity,direction:"alternate"})}catch(x){}};
const tg=(u,v)=>FO(u).filter(z=>z.va==v).map(z=>uEl(z)).filter(Boolean).map(ctr);
function gl(p,sz,col,dur,delay){float(p,"",0,[{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,.6,0),opacity:1,offset:.2},{transform:at(0,0,1.6,0),opacity:0}],dur,`width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(#fff,${col} 45%,transparent 70%)`,delay)}
function rg(p,col,sz,dur,delay,end,w){float(p,"",0,[{transform:at(0,0,.1,0),opacity:0},{transform:at(0,0,.3,0),opacity:1,offset:.12},{transform:at(0,0,end||1,0),opacity:0}],dur,`width:${sz}px;height:${sz}px;border-radius:50%;border:${w||5}px solid ${col};box-shadow:0 0 20px ${col},inset 0 0 20px ${col}`,delay)}
function sparks(p,n,dist,dur,chars){for(let i=0;i<n;i++){const a=Math.random()*6.28,d=dist*(.35+Math.random()*.65);
 float(p,chars[i%chars.length],16+Math.random()*16,[{transform:at(0,0,.3,0),opacity:1},{transform:at(Math.cos(a)*d,Math.sin(a)*d,1.2,a*60),opacity:0}],dur*(.7+Math.random()*.6),`color:${i%2?PNK:RD};text-shadow:0 0 8px currentColor`)}}
function sh(u,amp,ms){const e=u&&uEl(u);if(!e)return;const k=[{transform:"none"}];for(let i=0;i<8;i++)k.push({transform:`translate(${(i%2?-1:1)*amp*(1-i/9)}px,${(i%3-1)*amp*.4}px)`});k.push({transform:"none"});e.animate(k,{duration:ms||360})}
function ghost(a){if(!a.isConnected)return;const r=a.getBoundingClientRect(),c=a.cloneNode(true);c.removeAttribute("id");
 c.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;pointer-events:none;z-index:68;transform:none;filter:drop-shadow(0 0 10px ${RD}) saturate(1.8)`;
 document.body.appendChild(c);c.animate([{opacity:.55},{opacity:0}],{duration:420,fill:"forwards"}).onfinish=()=>c.remove()}
function cracks(p,s){for(let i=0;i<8;i++){const r=i*45+20;float(p,"",0,[{transform:`translate(-50%,0) rotate(${r}deg) scaleY(0)`,opacity:1},{transform:`translate(-50%,0) rotate(${r}deg) scaleY(1)`,opacity:1,offset:.25},{transform:`translate(-50%,0) rotate(${r}deg) scaleY(1)`,opacity:0}],900,`width:4px;height:${130*s}px;transform-origin:50% 0;background:linear-gradient(#fff,${RD},transparent)`)}}

/* Attaque de base — Drill Strike : Teto fonce sur l’ennemi et le frappe d’une attaque tournoyante de ses couettes-foreuses */
NV.ttDrill=async u=>{const a=uEl(u),T=tg(u,"ttDrill")[0];if(!a||!T)return;
 const A=ctr(a),dx=T.x-A.x,dy=T.y-A.y,tx=dx*.85,ty=dy*.85,TE=FO(u).find(z=>z.va=="ttDrill"),s=SC(),P0={x:A.x+tx,y:A.y+ty},prevZ=a.style.zIndex;
 a.style.zIndex=10;sfxSwing();tn(200,0,.5,"sawtooth",.05,1400);
 /* les couettes se déploient en foreuses */
 for(const sg of[-1,1])spinE(float(A,"",0,[{transform:at(sg*18,-8,.2,sg*10),opacity:0},{transform:at(sg*52,-4,.9,sg*25),opacity:1,offset:.35},{transform:at(sg*52,-4,.9,sg*25),opacity:1,offset:.7},{transform:at(sg*52,-4,.3,sg*25),opacity:0}],450,DR));
 /* élan, charge, tourbillon sur place, retour */
 const D=a.animate([{transform:"none"},{transform:`translate(${-dx*.05}px,${-dy*.05}px) scale(.93)`,offset:.2},{transform:`translate(${tx}px,${ty}px) scale(1.1)`,offset:.4},
  {transform:`translate(${tx}px,${ty}px) scale(1.12) rotate(540deg)`,offset:.75},{transform:`translate(${tx}px,${ty}px) scale(1.05) rotate(720deg)`,offset:.82},{transform:"rotate(720deg)"}],{duration:1600,easing:"ease-in-out"});
 for(let t=300;t<=620;t+=45)setTimeout(()=>ghost(a),t);
 /* les foreuses tournent autour de la cible pendant le tourbillon */
 for(let k=0;k<2;k++){const fr=[],N=14,r=85*s;for(let j=0;j<=N;j++){const ang=k*Math.PI+j/N*6.283*3;fr.push({transform:at(Math.cos(ang)*r,Math.sin(ang)*r*.6,1.1,ang*57.3+90),opacity:j==0||j==N?0:1})}
  spinE(float(P0,"",0,fr,650,DR,640))}
 float(T,"",0,[{transform:at(0,0,.3,0),opacity:0},{transform:at(0,0,.8,360),opacity:1,offset:.2},{transform:at(0,0,1.9,900),opacity:0}],750,
  `width:200px;height:200px;border-radius:50%;background:conic-gradient(${RD},transparent 25%,${PNK} 50%,transparent 75%,${RD});-webkit-mask:radial-gradient(circle,transparent 38%,#000 40%);mask:radial-gradient(circle,transparent 38%,#000 40%)`,650);
 [700,900,1100].forEach(d=>setTimeout(()=>{sfxThwack();gl(T,120*s,RD,350);rg(T,PNK,110*s,500,0,2.6,4);sparks(T,6,90*s,500,["✦","•"]);sh(TE,12,300)},d));
 setTimeout(()=>{float(T,"💥",70,[{transform:at(0,0,.3,0),opacity:1},{transform:at(0,0,2,0),opacity:0}],600);rg(T,"#fff",160*s,800,0,4,7);sparks(T,14,150*s,800,["✦","•","▼"]);sh(TE,22,450)},1300);
 await D.finished.catch(()=>{});a.style.zIndex=prevZ};

/* Attaque avancée — Ochame Kinou : performance chaotique, ondes sonores roses et rouges qui explosent autour d’elle */
NV.ttChaos=async u=>{const a=uEl(u);if(!a)return;const A=ctr(a),TE=FO(u).find(z=>z.va=="ttChaos"),T=tg(u,"ttChaos")[0]||A,s=SC(),prevZ=a.style.zIndex;
 a.style.zIndex=10;
 float({x:0,y:0},"",0,[{opacity:0},{opacity:.9,offset:.08},{opacity:.4,offset:.2},{opacity:.95,offset:.35},{opacity:.35,offset:.5},{opacity:.9,offset:.65},{opacity:.4,offset:.8},{opacity:0}],2300,
  `width:100vw;height:100vh;background:radial-gradient(circle at ${A.x}px ${A.y}px,#ff2d5599,#b0002a88 55%,#3a001099)`);
 const k=[{transform:"none",filter:"none"}];for(let i=0;i<9;i++)k.push({transform:`scale(${i%2?1.04:1.16}) rotate(${(i%2?-1:1)*4}deg)`,filter:`drop-shadow(0 0 ${i%2?14:24}px ${i%2?PNK:RD}) brightness(${i%2?1.1:1.35})`});k.push({transform:"none",filter:"none"});
 a.animate(k,{duration:2100,easing:"ease-in-out"});
 for(let i=0;i<9;i++){const d=i*200,c=i%2?PNK:RD;
  setTimeout(()=>{rg(A,c,110*s,800,0,5.5,7);rg(A,i%2?RD:PNK,110*s,800,120,4.2,3);sparks(A,10,230*s,800,CH);tn(180+i%3*140,0,.18,"square",.05,300);nz(0,.12,.12)},d);
  if(i%3==2){
   float(A,"",0,[{transform:at(0,0,.3,0),opacity:0},{transform:at(0,0,1,0),opacity:1,offset:.15},{transform:at(T.x-A.x,T.y-A.y,1.6,0),opacity:1,offset:.9},{transform:at(T.x-A.x,T.y-A.y,2,0),opacity:0}],360,
    `width:80px;height:80px;border-radius:50%;border:7px solid ${c};box-shadow:0 0 26px ${c},inset 0 0 20px ${c};background:radial-gradient(#fff4,transparent 70%)`,d+120);
   setTimeout(()=>{sfxThwack();gl(T,200*s,c,500);rg(T,c,160*s,700,0,3.2,6);sparks(T,10,130*s,700,CH);sh(TE,16,340)},d+480)}}
 await wait(2000);
 rg(A,"#fff",200*s,1000,0,9,8);rg(A,RD,200*s,1100,100,11,6);rg(A,PNK,200*s,1100,200,13,5);sparks(A,24,300*s,1000,CH);
 await wait(900);a.style.zIndex=prevZ};

/* Attaque ultime — Teto Territory : scène écarlate, immenses foreuses qui tournent autour des ennemis avant de s’abattre */
NV.ttTerr=async u=>{const s=SC(),L=FO(u).filter(z=>z.va=="ttTerr").map(z=>({z,e:uEl(z)})).filter(o=>o.e).map(o=>({z:o.z,p:ctr(o.e)}));if(!L.length)return;
 float({x:0,y:0},"",0,[{opacity:0},{opacity:1,offset:.14},{opacity:1,offset:.9},{opacity:0}],3900,"width:100vw;height:100vh;background:radial-gradient(circle at 50% 62%,#c0002fdd,#4a0014f2 78%)");
 sfxSwing();tn(110,0,1.2,"sawtooth",.07,500);nz(0,1,.1);
 for(let i=0;i<6;i++)float({x:innerWidth*(i+.5)/6,y:0},"",0,[{transform:"translate(-50%,0) rotate(-16deg)",opacity:0},{transform:"translate(-50%,0) rotate(14deg)",opacity:.75,offset:.5},{transform:"translate(-50%,0) rotate(-10deg)",opacity:0}],3300,
  `width:80px;height:110vh;transform-origin:50% 0;background:linear-gradient(${i%2?"#ffb3c6":RD},transparent);clip-path:polygon(42% 0,58% 0,100% 100%,0 100%);mix-blend-mode:screen`,i*100);
 float({x:innerWidth/2,y:innerHeight*.2},"TETO TERRITORY",54,[{transform:at(0,0,.5,0),opacity:0},{transform:at(0,0,1.08,0),opacity:1,offset:.2},{transform:at(0,0,1,0),opacity:1,offset:.8},{transform:at(0,-14,1,0),opacity:0}],2400,
  `font-size:min(8vw,${54*s}px);font-weight:900;letter-spacing:.14em;white-space:nowrap;color:#fff;text-shadow:0 0 14px ${RD},0 0 34px ${RD}`,300);
 L.forEach(({z,p},ti)=>{const st=ti*90;
  float(p,"",0,[{transform:at(0,56,.3,0),opacity:0},{transform:at(0,56,1,0),opacity:1,offset:.2},{transform:at(0,56,1.08,0),opacity:.8,offset:.85},{transform:at(0,56,1,0),opacity:0}],3000,
   `width:${230*s}px;height:${66*s}px;border-radius:50%;border:3px solid ${RD};background:radial-gradient(#ff2d5566,transparent 70%);box-shadow:0 0 26px ${RD}`,st+300);
  /* 3 foreuses géantes : orbite autour de l’ennemi, élévation, puis chute */
  for(let k=0;k<3;k++){const base=k*2.094,fr=[],R=118*s,N=16,ox=(k-1)*34*s;
   for(let j=0;j<=N;j++){const ang=base+j/N*6.283*1.5,sn=Math.sin(ang);fr.push({transform:at(Math.cos(ang)*R,sn*R*.5-60*s,(1.1+.35*sn)*s,0),opacity:j==0?0:1,offset:j/N*.64})}
   fr.push({transform:at(ox,-250*s,1.7*s,0),opacity:1,offset:.78});
   fr.push({transform:at(ox*.15,-6*s,2*s,0),opacity:1,offset:.93});
   fr.push({transform:at(ox*.15,-6*s,2*s,0),opacity:0,offset:1});
   spinE(float(p,"",0,fr,2200,DG,st+500+k*60))}
  setTimeout(()=>{sfxThwack();gl(p,240*s,RD,600);rg(p,"#fff",160*s,800,0,3.4,7);rg(p,RD,160*s,900,100,4.4,5);
   float(p,"💥",84,[{transform:at(0,0,.3,0),opacity:1},{transform:at(0,0,2,0),opacity:0}],600);sparks(p,14,170*s,800,["✦","•","▼"]);cracks(p,s);sh(z,26,500)},st+2560)});
 setTimeout(()=>float({x:0,y:0},"",0,[{opacity:0},{opacity:.8,offset:.12},{opacity:0}],600,"width:100vw;height:100vh;background:radial-gradient(circle,#fff,#ff2d55 60%,transparent)"),2560);
 await wait(2560+(L.length-1)*90+900)};

/* Passif — Teto donne du pain à son allié (au 3e pain) */
async function giveBread(u,x){const pa=uEl(u),pb=uEl(x);if(!pa||!pb)return;const A=ctr(pa),T=ctr(pb),dx=T.x-A.x,dy=T.y-A.y,self=x===u,s=SC();
 const g=`filter:drop-shadow(0 0 8px #ffb347)`;
 if(self){for(let i=0;i<5;i++){const a0=i/5*6.283;float(A,"🍞",34,[{transform:at(Math.cos(a0)*70,Math.sin(a0)*40,.5,0),opacity:0},{transform:at(Math.cos(a0+2)*60,Math.sin(a0+2)*35-30,1.2,180),opacity:1,offset:.5},{transform:at(0,-10,.5,360),opacity:0}],900,g,i*90)}}
 else{
  float(A,"🍞",64,[{transform:at(0,-20,.3,0),opacity:0},{transform:at(0,-60,1.3,-10),opacity:1,offset:.4},{transform:at(0,-60,1.1,10),opacity:1,offset:.75},{transform:at(0,-60,.4,0),opacity:0}],600,g);
  for(let i=0;i<5;i++){const o=(i-2)*26;
   float(A,"🍞",34,[{transform:at(0,0,.4,0),opacity:0},{transform:at(0,-40,1.2,-20),opacity:1,offset:.2},{transform:at(dx*.5+o,dy*.5-90,1.4,160),opacity:1,offset:.6},{transform:at(dx,dy,.9,340),opacity:1,offset:.9},{transform:at(dx,dy,.3,360),opacity:0}],900,g,300+i*110)}}
 await wait(self?700:1550);
 /* l’allié reçoit : lueur, anneaux, pain qui s’élève */
 gl(T,150*s,"#ffb347",700);rg(T,PNK,140*s,800,0,2.4,5);rg(T,RD,140*s,800,150,3,3);sparks(T,8,90*s,700,["🍞","✦"]);
 float(T,"🍞",52,[{transform:at(0,10,.4,0),opacity:0},{transform:at(0,-30,1.4,0),opacity:1,offset:.4},{transform:at(0,-70,1,0),opacity:0}],900);
 pb.animate([{filter:"none"},{filter:`drop-shadow(0 0 16px ${RD}) brightness(1.3)`,offset:.4},{filter:"none"}],{duration:900});
 await wait(650)}
})();
