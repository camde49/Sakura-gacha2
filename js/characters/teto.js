/* Kasane Teto (SEC, booster Permanent) — kit, pain, terrain joint avec Miku et animations.
   À charger APRÈS miku.js (le terrain Mesmerizer : stats +20 % et illustrations est géré dans miku.js). */
(function(){
"use strict";
if(typeof KITS=="undefined"||typeof POOL=="undefined"||!window.SOLO)return;
const card=POOL.find(c=>c.n=="Kasane Teto");if(!card)return;
const {AL,FO,live,rnd}=window.SOLO;
const P=p=>Math.round(p*.6), wait=ms=>new Promise(r=>setTimeout(r,ms));
const lg=s=>{if(B)B.log.push(s)};
const isT=u=>u.n=="Kasane Teto";

/* ---------- Kit (stats à équilibrer ici) ---------- */
const ST={mh:115,atk:105,spa:100,def:65,sdf:60,spd:70,nd:200};
PS.ttpain=["Pain de Teto","Ramasse 1 pain à chacun de ses tours. À 3 pains : un allié (Miku en priorité) gagne 50 % de perforation (2 tours)"];
PS.ttjoint=["Terrain joint : Mesmerizer","Avec Hatsune Miku au début du combat : stats de l’équipe +20 % (4 tours) ; à chaque attaque de Miku, Teto enchaîne avec Drill Strike"];
KITS[card.n]={mh:ST.mh,atk:ST.atk,spa:ST.spa,def:ST.def,sdf:ST.sdf,spd:ST.spd,ps:["ttpain","ttjoint"],mv:[
 {k:0,t:"p",nm:"Drill Strike",pw:P(120),imm:.1,so:1,pre:1,vfx:"ttDrill",ds:"Inflige 120 % de l’attaque, 10 % de chances d’immobiliser 1 tour"},
 {k:1,t:"s",nm:"Ochame Kinou",pw:P(65),hits:3,cd:2,so:1,pre:1,vfx:"ttChaos",ds:"3 × 65 % de l’attaque spéciale sur 1 ennemi. Critique de l’équipe +30 % (3 tours)"},
 {k:2,t:"s",nm:"Teto Territory",pw:P(170),aoe:6,so:1,pre:1,vfx:"ttTerr",ds:"170 % de l’attaque spéciale sur tous les ennemis. Équipe : critique +50 % et dégâts critiques +20 % (3 tours)"}]};
card.kit=1;
const _mkU=mkU;
mkU=function(c,side,sh){const u=_mkU(c,side,sh);
 if(c.n==card.n){u.need=Math.round(ST.nd*NDM);u.ndr=u.need/u.mh;u.fbf=u.fbf||[];u.pain=0;u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd}}
 return u};

/* ---------- Perforation et dégâts critiques ---------- */
const _hit=hit;
hit=function(a,d,mv){
 let n=_hit(a,d,a.tpn>0?{...mv,pen:Math.min(1,(mv.pen||0)+.5)}:mv);
 const cr=hit.crit,dg=hit.dg,ab=hit.ab;
 if(cr&&a.tcd>0&&d.hp>0){const x=Math.round(n*.2);if(x>0){d.hp-=x;n+=x;dfx(d,x,0,0);ko(d)}}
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
  live(AL(u)).forEach(x=>{(x.kcs=x.kcs||[]).push({c:k==2?.5:.3,t:3});if(k==2)x.tcd=3;x.fx=k==2?"Critique +50 %":"Critique +30 %"});
  if(k==2&&!(b.mkT>0))b.mkTheme="teto"}
 if(u.n=="Hatsune Miku"&&mv&&!mv.duo&&!mv.sup)follow(u,t);
 return r};

/* ---------- Pain : au début du tour de Teto ---------- */
const _dc=duoCheck;
duoCheck=async function(b){await _dc.apply(this,arguments);
 const u=b.cur;if(B!==b||b.over||!u||!isT(u)||u.hp<=0||u.imm>0||u.painR===b.round)return;
 u.painR=b.round;u.pain++;const p=uEl(u);if(p)float(ctr(p),"🍞",30,[{transform:at(0,-80,.5),opacity:0},{transform:at(0,0,1.4),opacity:1},{transform:at(0,0,.3),opacity:0}],800);
 if(u.pain<3){u.fx="🍞 "+u.pain+"/3";lg(`🍞 ${u.n} ramasse un pain (${u.pain}/3)`)}
 else{u.pain=0;const A=live(AL(u)),x=A.find(z=>z.n=="Hatsune Miku")||A.reduce((m,z)=>Math.max(z.atk,z.spa)>Math.max(m.atk,m.spa)?z:m);
  x.tpn=2;x.fx="Perforation +50 %";lg(`🍞 ${u.n} : ${x.n} gagne 50 % de perforation (2 tours)`)}
 rb()};
const _kt=kzTick;
kzTick=function(){const b=B;_kt.apply(this,arguments);if(!b||B!==b)return;
 for(const x of[...b.P,...b.E]){if(x.tpn>0)x.tpn--;if(x.tcd>0)x.tcd--}};

/* ---------- Animations ---------- */
const at=(x,y,s,r)=>`translate(-50%,-50%) translate(${x}px,${y}px) scale(${s}) rotate(${r||0}deg)`;
function float(p,text,size,frames,dur,css,delay){const e=document.createElement("div");e.className="mkfx";e.textContent=text;
 e.style.cssText=`left:${p.x}px;top:${p.y}px;font-size:${size}px;${css||""}`;document.body.appendChild(e);
 e.animate(frames,{duration:dur,delay:delay||0,fill:"both",easing:"ease-in-out"}).onfinish=()=>e.remove()}
const DR="width:34px;height:80px;background:repeating-linear-gradient(155deg,#ff2d55 0 8px,#8e0f2e 8px 14px,#ff7a9c 14px 17px);clip-path:polygon(0 0,100% 0,50% 100%);filter:drop-shadow(0 0 8px #ff2d55)";
const tg=(u,v)=>FO(u).filter(z=>z.va==v).map(z=>uEl(z)).filter(Boolean).map(ctr);
NV.ttDrill=async u=>{const a=uEl(u),T=tg(u,"ttDrill")[0];if(!a||!T)return;const A=ctr(a),dx=T.x-A.x,dy=T.y-A.y;sfxSwing();a.style.zIndex=10;
 a.animate([{transform:"none"},{transform:`translate(${dx*.8}px,${dy*.8}px)`},{transform:"none"}],{duration:800});
 for(const s of[-1,1])float(A,"",0,[{transform:at(s*30,0,1,-90*s)},{transform:at(dx+s*18,dy,1.3,1080*s),offset:.7},{transform:at(dx,dy,.2,1440*s),opacity:0}],750,DR);
 await wait(500);sfxThwack();float(T,"💥",60,[{transform:at(0,0,.3)},{transform:at(0,0,1.5),opacity:0}],450);await wait(350);a.style.zIndex=""};
NV.ttChaos=async u=>{const a=uEl(u);if(!a)return;const A=ctr(a),T=tg(u,"ttChaos")[0]||A;
 for(let i=0;i<9;i++){const p=i%3==2?T:A,c=i%2?"#ff5fb0":"#ff2d55";
  float(p,"",0,[{transform:at(0,0,.1),opacity:1},{transform:at(0,0,2.6),opacity:0}],600,`width:100px;height:100px;border-radius:50%;border:5px solid ${c};box-shadow:0 0 20px ${c}`,i*130);
  float(A,["♪","★","♫"][i%3],30,[{transform:at(0,0,.5)},{transform:at(T.x-A.x,T.y-A.y,1.5,360),opacity:.6}],500,`color:${c}`,i*130)}
 await wait(1600)};
NV.ttTerr=async u=>{float({x:0,y:0},"",0,[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.85},{opacity:0}],2800,"width:100vw;height:100vh;background:linear-gradient(#3a0010dd,#b0002a99 70%,#ff2d5566)");
 const T=tg(u,"ttTerr");sfxSwing();
 T.forEach(p=>{for(let i=0;i<4;i++){const a=i*1.57;
  float(p,"",0,[{transform:at(Math.cos(a)*80,Math.sin(a)*80,.2),opacity:0},{transform:at(Math.cos(a+3)*70,Math.sin(a+3)*70-30,1,360),opacity:1,offset:.5},{transform:at(Math.cos(a+5)*70,-150,1.4,720),offset:.75},{transform:at(0,0,1.6,1080),opacity:0}],2200,DR)}});
 await wait(2100);sfxThwack();T.forEach(p=>float(p,"💥",80,[{transform:at(0,0,.3)},{transform:at(0,0,2),opacity:0}],600));await wait(600)};
})();
