/* =====================================================================
   CAPITAINE KURO (carte N du booster Permanent) — kit complet : attaques, passif, animations
   Chargé APRÈS booster-permanent.js et frieren.js (voir la liste FILES de accounts.js).
   Ce fichier ajoute le kit sans toucher à game.js : « enveloppes » autour de mkU, doAct, hit, spd, kzInit, kzTick, stx.
   L'illustration de la carte n'est jamais redessinée : c'est l'élément de combat lui-même qui bouge
   (images rémanentes = copies de la carte), tous les effets sont dessinés en CSS/SVG par-dessus.

   Pour équilibrer : modifie les valeurs dans l'objet CFG juste en dessous, ou les pourcentages dans KITS["Capitaine Kuro"].
   Convention : 100 % de l'attaque = pw 60 (P(100)), comme les autres boosters.
   ===================================================================== */
(function(){
"use strict";
if(typeof KITS=="undefined"||typeof POOL=="undefined"||typeof NV=="undefined"||typeof mkU!="function")return;
const NAME="Capitaine Kuro";
if(!POOL.some(c=>c.n==NAME))return;

/* ---------- Réglages ---------- */
const CFG={
 stats:{mh:85,atk:80,spa:25,def:50,sdf:45,spd:75},   /* PV, attaque, att. spé, défense, déf. spé, vitesse */
 need:110,                                            /* coût de l'ultime (avant multiplicateur du jeu) */
 advCd:2,                                             /* recharge de l'attaque avancée */
 dblTurns:2,                                          /* nombre de tours pendant lesquels il attaque 2 fois */
 gain:.10,                                            /* passif : +10 % de vitesse × numéro du tour (tour 2 : +20 %, tour 3 : +30 %…) */
 cumul:true,                                          /* true : les gains s'additionnent (10 + 20 + 30…) · false : vitesse = 10 % × numéro du tour (10, 20, 30…) */
 step:1,                                              /* passif : pour chaque tranche de 100 % de vitesse gagnée… */
 dmgPerStep:1                                         /* …+100 % de dégâts sur chacune de ses attaques */
};

const P=p=>Math.round(p*.6);
const lg=s=>{if(B)B.log.push(s)};
const FO=u=>u.side=="p"?B.E:B.P;
const live=a=>a.filter(x=>x.hp>0),rnd=a=>a[Math.random()*a.length|0];
const Q=e=>{(B.fr=B.fr||[]).push(e)};
const kuro=u=>u&&u.n==NAME&&has(u,"kur");

/* ---------- Passif ---------- */
PS.kur=["Stratège aux cent plans","Chaque tour, il gagne 10 % de vitesse × le numéro du tour (tour 1 : +10 %, tour 2 : +20 %, tour 3 : +30 %… cumulé). Pour chaque 100 % de vitesse gagnée, toutes ses attaques infligent +100 % de dégâts"];

/* ---------- Kit ---------- */
KITS[NAME]={...CFG.stats,ps:["kur"],mv:[
 {k:0,t:"p",nm:"Griffes du chat",pw:P(100),vfx:"kuClaw",pre:1,ds:"Fonce sur l’ennemi et le griffe : inflige 100 % de l’attaque sur 1 ennemi"},
 {k:1,t:"p",nm:"Pas du chat noir",cd:CFG.advCd,sup:1,self:1,kf:"kdbl",vfx:"kuDbl",pre:1,ds:"Lui permet d’attaquer 2 fois par tour pendant "+CFG.dblTurns+" tours (une attaque de base supplémentaire après chacune de ses actions)"},
 {k:2,t:"p",nm:"Tempête de lames",pw:P(170),aoe:3,vfx:"kuUlt",pre:1,ds:"Fonce avec ses images rémanentes et tranche 3 ennemis de tous les côtés : inflige 170 % de l’attaque à 3 ennemis"}]};
POOL.forEach(c=>{if(c.n==NAME)c.kit=1});

/* ---------- Création de l'unité : coût de l'ultime, compteurs du passif ---------- */
const _mkU=mkU;
mkU=function(c,side,sh){
 if(c&&c.n==NAME)c.kit=1;
 const u=_mkU(c,side,sh);
 if(c&&c.n==NAME){u.need=Math.round(CFG.need*NDM);u.ndr=u.need/u.mh;u.fbf=u.fbf||[];u.kt=0;u.kspd=0;u.kdbl=0}
 return u};

/* ---------- Passif : vitesse et dégâts ---------- */
const _spd=spd;
spd=function(u){let v=_spd(u);if(kuro(u)&&u.kspd>0)v*=1+u.kspd;return v};
const _hit=hit;
hit=function(a,d,mv){
 if(kuro(a)&&mv&&mv.pw&&a.kspd>=CFG.step){const n=Math.floor(a.kspd/CFG.step);mv={...mv,pw:mv.pw*(1+n*CFG.dmgPerStep)}}
 return _hit(a,d,mv)};
function gainFor(u){return CFG.cumul?CFG.gain*u.kt:CFG.gain*u.kt-(u.kspd||0)}
const _kzInit=kzInit;
kzInit=function(b){_kzInit(b);
 for(const u of[...b.P,...b.E])if(kuro(u)){u.kt=1;u.kspd=0;u.kspd+=gainFor(u);u.kdbl=0;lg(`${u.n} : tour 1, vitesse +${Math.round(u.kspd*100)} %`)}};
const _kzTick=kzTick;
kzTick=function(){_kzTick();const b=B;if(!b)return;
 for(const u of live([...b.P,...b.E]))if(kuro(u)){
  if(u.kdbl>0)u.kdbl--;
  u.kt++;const g=gainFor(u);u.kspd+=g;
  const n=Math.floor(u.kspd/CFG.step);
  lg(`${u.n} : tour ${u.kt}, vitesse +${Math.round(g*100)} % (total +${Math.round(u.kspd*100)} %)${n>0?` · dégâts +${Math.round(n*CFG.dmgPerStep*100)} %`:""}`)}};

/* ---------- Actions : attaque avancée (double attaque) et attaque de base supplémentaire ---------- */
const _doAct=doAct;
doAct=function(u,k,t){
 const mv=u.mv[k];
 if(mv&&mv.kf=="kdbl"&&kuro(u)){
  if(k==1)u.cd=mv.cd;
  u.kdbl=CFG.dblTurns+1;u.fx="⚔️×2";
  u.vs=mv.vfx;u.va=mv.vfx;if(mv.pre)B.la={u,mv};
  lg(`${u.e} ${u.n} → ${mv.nm} : il attaquera 2 fois par tour pendant ${CFG.dblTurns} tours`);
  sfx("click");return}
 const r=_doAct(u,k,t);
 if(mv&&kuro(u)&&u.hp>0&&u.kdbl>0&&!mv.kx&&(k==0||k==2)){
  const F=live(FO(u));
  if(F.length)Q({u,k:3,t:rnd(F),mvx:{...u.mv[0],k:3,kx:1,nm:"Griffes du chat (2e attaque)"},txt:`${u.e} ${u.n} attaque une seconde fois !`})}
 return r};

/* ---------- Statuts affichés dans la fiche ---------- */
const _stx=stx;
stx=function(u){let h=_stx(u);const bo=[],t=n=>n+" tour"+(n>1?"s":"");
 if(kuro(u)&&B){
  if(u.kspd>0){const n=Math.floor(u.kspd/CFG.step);bo.push(`⚡ Vitesse +${Math.round(u.kspd*100)} % (tour ${u.kt})${n>0?` · dégâts +${Math.round(n*CFG.dmgPerStep*100)} %`:""}`)}
  if(u.kdbl>0)bo.push(`⚔️ Attaque 2 fois par tour (${t(u.kdbl)})`)}
 if(!bo.length)return h;
 const hint='<p class="hint" style="text-align:left">Aucun</p>',sp="<h4>⚠️ Malus actuels</h4>";
 const i=h.indexOf(sp);if(i<0)return h;
 const A=h.slice(0,i).replace(hint,"")+bo.map(x=>`<p>${x}</p>`).join("");
 return A+sp+h.slice(i+sp.length)};

/* =====================================================================
   ANIMATIONS (CSS / SVG, sans emoji) : la carte bouge, ses copies servent d'images rémanentes
   ===================================================================== */
const R=(x,y)=>x+Math.random()*(y-x),PI=Math.PI;
const SCL=()=>Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620));
const done=(e,p)=>{p.then(()=>e.remove());return p};
const TINT="brightness(.4) saturate(2.4) hue-rotate(250deg) drop-shadow(0 0 10px #8a2be2) drop-shadow(0 0 18px #3a0a6a)";
const hitFlash=(te,col)=>{if(te&&te.animate)te.animate([{filter:"none"},{filter:`brightness(2.4) drop-shadow(0 0 10px ${col||"#fff"})`,offset:.25},{filter:"none"}],{duration:380})};

/* copie de la carte (image rémanente) à sa position actuelle */
function ghost(a,tint){
 const c=a.cloneNode(true),r=a.getBoundingClientRect();c.removeAttribute("data-u");
 c.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;pointer-events:none;z-index:68;opacity:0;transform:none;filter:${tint||TINT}`;
 document.body.appendChild(c);return c}
/* lame blanche effilée (traînée tranchante) */
function blade(T,ang,len,th,col,ms,delay){
 const e=nEl("",T.x-len/2,T.y-th/2,len,th,`filter:drop-shadow(0 0 5px ${col}) drop-shadow(0 0 12px ${col});z-index:76;opacity:0`);
 e.innerHTML=`<svg viewBox="0 0 100 10" preserveAspectRatio="none" width="${len}" height="${th}" style="display:block"><polygon points="0,5 50,0 100,5 50,10" fill="#fff"/></svg>`;
 return done(e,nA(e,[{transform:`rotate(${ang}deg) scaleX(.1)`,opacity:0},{transform:`rotate(${ang}deg) scaleX(.5)`,opacity:1,offset:.12},{transform:`rotate(${ang}deg) scaleX(1)`,opacity:1,offset:.4},{transform:`rotate(${ang}deg) scaleX(1.06)`,opacity:0}],{duration:ms||220,delay:delay||0,fill:"both",easing:"ease-out"}))}
function flash(T,col,sz,ms){
 const e=nEl("",T.x-sz/2,T.y-sz/2,sz,sz,`border-radius:50%;background:radial-gradient(circle,#fff 0,#fff 18%,${col} 48%,transparent 72%);opacity:0;z-index:76`);
 return done(e,nA(e,[{transform:"scale(.2)",opacity:1},{transform:"scale(1.1)",opacity:.9,offset:.4},{transform:"scale(1.5)",opacity:0}],{duration:ms||360,easing:"ease-out"}))}
function smoke(P0,n,r){
 for(let i=0;i<n;i++){const s=R(24,60),col=Math.random()<.5?"rgba(20,0,40,.85)":"rgba(138,43,226,.7)",
  e=nEl("",P0.x+R(-r,r)-s/2,P0.y+R(-r*.6,r*.6)-s/2,s,s,`border-radius:50%;background:radial-gradient(circle,${col},transparent 70%);filter:blur(4px);opacity:0;z-index:66`);
  done(e,nA(e,[{transform:"translate(0,0) scale(.4)",opacity:0},{opacity:.9,offset:.3},{transform:`translate(${R(-30,30)}px,${-R(30,90)}px) scale(1.5)`,opacity:0}],{duration:R(700,1100),delay:i*35,fill:"both",easing:"ease-out"}))}}
function screenFlash(col,peak,ms){
 const e=nEl("",0,0,innerWidth,innerHeight,`background:radial-gradient(circle at 50% 45%,#fff 0,${col} 55%,transparent 100%);opacity:0;z-index:80`);
 done(e,nA(e,[{opacity:0},{opacity:peak,offset:.15},{opacity:0}],{duration:ms||420,easing:"ease-out"}))}

/* ---------- Attaque de base : il fonce et griffe ---------- */
async function kuClaw(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const te=ts[0],T=ctr(te),s=SCL(),dx=T.x-A.x,dy=T.y-A.y,sg=Math.sign(dx)||1,prevZ=a.style.zIndex;a.style.zIndex=10;
 sfxSwing();tone(300,0,.4,"sawtooth",.05,1400);
 const D=a.animate([{transform:"none"},
  {transform:`translate(${-dx*.05}px,${-dy*.05}px) scale(.97) skewX(${sg*4}deg)`,offset:.2},
  {transform:`translate(${dx*.8}px,${dy*.8}px) scale(1.08) skewX(${-sg*12}deg)`,offset:.5},
  {transform:`translate(${dx*.8}px,${dy*.8}px) scale(1.06)`,offset:.72},
  {transform:"none"}],{duration:800,easing:"ease-in-out"});
 try{
  for(let i=0;i<4;i++)setTimeout(()=>{try{const g=ghost(a);done(g,nA(g,[{opacity:.5},{opacity:0}],{duration:340}))}catch(e){}},160+i*60);
  await sl(400);
  const ang=R(-40,-20),rad=(ang+90)*PI/180;
  for(let i=-1;i<=1;i++){const off=i*16*s;blade({x:T.x+Math.cos(rad)*off,y:T.y+Math.sin(rad)*off},ang,190*s,8*s,"#d8c4ff",260,(i+1)*45)}
  await sl(120);
  flash(T,"#b78cff",90*s,320);nBurst(T,10,70*s);hitFlash(te,"#b78cff");nShake(te);sfxThwack();
  await D.finished.catch(()=>{});
 }finally{a.style.zIndex=prevZ}}

/* ---------- Attaque avancée : va-et-vient et images rémanentes noir/violet ---------- */
async function kuDbl(u){
 const a=uEl(u);if(!a)return;
 const A=ctr(a),s=SCL(),amp=34*s,prevZ=a.style.zIndex;a.style.zIndex=10;
 tone(220,0,.7,"sawtooth",.06,600);noise(0,.5,.12);
 const kf=[{transform:"none"}];for(let i=0;i<6;i++)kf.push({transform:`translateX(${(i%2?1:-1)*amp}px) skewX(${(i%2?-1:1)*8}deg)`});kf.push({transform:"none"});
 const sw=a.animate(kf,{duration:1100,easing:"ease-in-out"});
 try{
  nGlow(a,"#8a2be2",1100);smoke(A,10,50*s);
  for(let i=0;i<9;i++)setTimeout(()=>{try{const g=ghost(a);done(g,nA(g,[{opacity:.65,transform:"none"},{opacity:0,transform:`translateX(${(i%2?-1:1)*18}px) scale(1.04)`}],{duration:520,easing:"ease-out"}))}catch(e){}},i*105);
  await sw.finished.catch(()=>{});
  nRing(A,"#8a2be2",2.2);flash(A,"#8a2be2",110*s,400);nPop(A,"×2",56,900,-30);tone(520,0,.4,"sine",.1,1100);
  await sl(300);
 }finally{a.style.zIndex=prevZ}}

/* ---------- Ultime : images rémanentes, charge générale, tempête de lames blanches ---------- */
async function kuUlt(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts.length)return;
 const s=SCL(),TT=ts.map(ctr),T0=TT[0],prevZ=a.style.zIndex;a.style.zIndex=10;
 const dim=nEl("",0,0,innerWidth,innerHeight,"background:radial-gradient(circle at 50% 50%,rgba(10,0,25,.45),rgba(0,0,8,.9));opacity:0;z-index:60");nA(dim,[{opacity:0},{opacity:1}],{duration:350});
 const G=[];let dash=null;
 try{
  /* 1) va-et-vient de gauche à droite en laissant des images rémanentes */
  tone(150,0,1,"sawtooth",.07,900);noise(0,.8,.1);
  const amp=52*s,sw=a.animate([{transform:"none"},{transform:`translateX(${-amp}px) skewX(8deg)`,offset:.15},{transform:`translateX(${amp}px) skewX(-8deg)`,offset:.35},{transform:`translateX(${-amp}px) skewX(8deg)`,offset:.55},{transform:`translateX(${amp*.8}px) skewX(-8deg)`,offset:.75},{transform:"none"}],{duration:1050,easing:"ease-in-out"});
  nGlow(a,"#8a2be2",1100);smoke(A,12,60*s);
  for(let i=0;i<7;i++){await sl(120);const g=ghost(a),r=g.getBoundingClientRect();G.push({g,x:r.left+r.width/2,y:r.top+r.height/2});nA(g,[{opacity:0},{opacity:.6}],{duration:160});tone(400+i*60,0,.12,"sine",.05,200)}
  await sw.finished.catch(()=>{});
  /* 2) lui et les images rémanentes foncent sur les adversaires */
  const tx=(T0.x-A.x)*.88,ty=(T0.y-A.y)*.88;
  tone(250,0,.5,"sawtooth",.09,2400);noise(0,.5,.22);sfxSwing();
  dash=a.animate([{transform:"none"},{transform:`translate(${tx}px,${ty}px) scale(1.1) skewX(-12deg)`}],{duration:300,easing:"cubic-bezier(.6,0,.9,.5)",fill:"forwards"});
  G.forEach((o,i)=>{const T=TT[i%TT.length],an=R(0,2*PI),rr=R(30,70)*s;o.t=T;
   o.g.animate([{transform:"none"},{transform:`translate(${T.x+Math.cos(an)*rr-o.x}px,${T.y+Math.sin(an)*rr-o.y}px) scale(1.06)`}],{duration:280+i*18,easing:"cubic-bezier(.6,0,.9,.5)",fill:"forwards"})});
  await sl(400);
  G.forEach(o=>{o.g.getAnimations().forEach(x=>x.cancel());o.g.style.transition="transform .06s linear,opacity .06s linear"});
  /* 3) tempête de lames blanches de tous les côtés */
  const NB=12;
  TT.forEach((T,ti)=>{for(let j=0;j<NB;j++){const ang=j*(180/NB)+R(-8,8)+ti*17,d0=ti*40+j*55;
   setTimeout(()=>{try{blade(T,ang,R(210,300)*s,R(6,10)*s,"#cfe6ff",230);flash(T,"#fff",50*s,200);if(j%3==0){hitFlash(ts[ti],"#fff");nShake(ts[ti])}}catch(e){}},d0);
   tone(900+R(0,1200),d0/1000,.05,"sawtooth",.05,300);noise(d0/1000,.06,.1)}});
  for(let st=0;st<10;st++){
   G.forEach(o=>{const T=o.t,an=R(0,2*PI),rr=R(30,90)*s;o.g.style.transform=`translate(${T.x+Math.cos(an)*rr-o.x}px,${T.y+Math.sin(an)*rr-o.y}px) scale(${R(1,1.12)}) rotate(${R(-14,14)}deg)`;o.g.style.opacity=R(.35,.85)});
   await sl(70)}
  await sl(60);
  /* 4) coup final */
  screenFlash("#cfe6ff",.7,520);
  TT.forEach((T,i)=>{flash(T,"#cfe6ff",200*s,520);nRing(T,"#ffffff",3.4);nRing(T,"#b78cff",2.4);blade(T,35,360*s,12*s,"#fff",300);blade(T,-35,360*s,12*s,"#fff",300);nBurst(T,22,120*s);hitFlash(ts[i],"#fff");nShake(ts[i])});
  noise(0,.8,.5);tone(80,0,.8,"square",.2,30);tone(1600,0,.3,"sawtooth",.1,100);sfxThwack();
  G.forEach(o=>{o.g.style.opacity=0});
  await sl(380);
  /* 5) retour à sa place */
  dash.cancel();dash=null;
  a.animate([{transform:`translate(${tx}px,${ty}px) scale(1.1)`},{transform:"none"}],{duration:520,easing:"ease-out"});
  await sl(560);
 }finally{
  try{if(dash)dash.cancel()}catch(e){}
  G.forEach(o=>o.g.remove());
  nA(dim,[{opacity:1},{opacity:0}],{duration:300}).then(()=>dim.remove());
  a.style.zIndex=prevZ}}

Object.assign(NV,{kuClaw,kuDbl,kuUlt});
})();
