/* =====================================================================
   WAPOL (carte N du booster Permanent) — kit complet : attaques, passif, animations
   Chargé APRÈS booster-permanent.js et frieren.js (voir la liste FILES de accounts.js).
   Ce fichier ajoute le kit sans toucher à game.js : « enveloppes » autour de mkU, av, doAct, hit, kzInit, kzTick, render, stx.
   L'illustration de la carte n'est jamais redessinée : c'est l'élément de combat lui-même qui bouge ;
   le trou, la terre, les boulets de canon, la bulle de protection et tous les effets sont dessinés en CSS/SVG par-dessus.

   Pour équilibrer : modifie les valeurs dans l'objet CFG juste en dessous, ou les pourcentages dans KITS["Wapol"].
   Convention : 100 % de l'attaque = pw 60 (P(100)), comme les autres boosters.
   ===================================================================== */
(function(){
"use strict";
if(typeof KITS=="undefined"||typeof POOL=="undefined"||typeof NV=="undefined"||typeof mkU!="function")return;
const NAME="Wapol";
if(!POOL.some(c=>c.n==NAME))return;

/* ---------- Réglages ---------- */
const CFG={
 stats:{mh:105,atk:65,spa:40,def:70,sdf:55,spd:45},   /* PV, attaque, att. spé, défense, déf. spé, vitesse */
 need:110,                                            /* coût de l'ultime (avant multiplicateur du jeu) */
 advCd:2,                                             /* recharge de l'attaque avancée */
 shield:.55,                                           /* ultime : bouclier = 50 % de ses PV max */
 eatTicks:1,                                          /* ultime : durée en tours (1 = jusqu'à la fin du tour en cours, puis l'allié est relâché) */
 defBoost:.15                                         /* passif : +15 % de défense pour les 2 alliés */
};

const P=p=>Math.round(p*.6);
const lg=s=>{if(B)B.log.push(s)};
const AL=u=>u.side=="p"?B.P:B.E;
const live=a=>a.filter(x=>x.hp>0),rnd=a=>a[Math.random()*a.length|0];
const Q=e=>{(B.fr=B.fr||[]).push(e)};
const wapol=u=>u&&u.n==NAME&&has(u,"wpl");
function perm(u,k,m){u.fst=u.fst||{};u.fst[k]=(u.fst[k]||1)*m}

/* ---------- Passif ---------- */
PS.wpl=["Roi gourmand","S’il a utilisé son ultime sur 2 alliés différents, quand l’ultime se termine la défense de ces 2 alliés augmente de 15 % (permanent)"];

/* ---------- Kit ---------- */
const DIVE={k:0,t:"p",nm:"Plongée souterraine",sup:1,self:1,wdive:1,vfx:"wpDive",pre:1,
 ds:"Se jette dans le sol : invulnérable jusqu’à son prochain tour. À son prochain tour, il surgit sous un ennemi (attaque de base obligatoire) et lui inflige 150 % de l’attaque"};
const STRIKE={k:0,t:"p",nm:"Surgissement",pw:P(150),wstr:1,vfx:"wpStrike",pre:1,
 ds:"Surgit du sol sous un ennemi et le frappe : inflige 150 % de l’attaque"};
KITS[NAME]={...CFG.stats,ps:["wpl"],mv:[
 {...DIVE},
 {k:1,t:"p",nm:"Boulets de canon",pw:P(145),aoe:2,cd:CFG.advCd,vfx:"wpCannon",pre:1,ds:"Jette un boulet de canon sur 2 ennemis : inflige 145 % de l’attaque"},
 {k:2,t:"p",nm:"Festin protecteur",sup:1,wult:1,vfx:"wpEat",pre:1,ds:"Gagne un bouclier égal à 55 % de ses PV max (1 tour) et avale un allié : celui-ci est invulnérable mais ne peut pas agir. À la fin du tour, il le relâche"}]};
POOL.forEach(c=>{if(c.n==NAME)c.kit=1});

/* La case de base alterne entre « Plongée » et « Surgissement » selon l'état */
function syncMv(u){if(u&&u.mv&&u.mv[0])u.mv[0]={...(u.wDive?STRIKE:DIVE)}}

/* ---------- Création de l'unité ---------- */
const _mkU=mkU;
mkU=function(c,side,sh){
 if(c&&c.n==NAME)c.kit=1;
 const u=_mkU(c,side,sh);
 if(c&&c.n==NAME){u.need=Math.round(CFG.need*NDM);u.ndr=u.need/u.mh;u.fbf=u.fbf||[];u.wDive=0;u.wInv=0;u.wSet=[];u.wPass=0;syncMv(u)}
 return u};

/* ---------- Après la plongée, seule la case de base (Surgissement) est jouable ---------- */
const _av=av;
av=function(u){const a=_av(u);if(wapol(u)&&u.wDive)return a.filter(k=>k==0);return a};

/* ---------- Invulnérabilité : Wapol sous terre, allié dans son ventre ---------- */
const _hit=hit;
hit=function(a,d,mv){
 if(d&&(d.wInv||d.wEat>0)&&mv&&mv.pw){d.fx=d.wInv?"💨 Invulnérable":"🍽️ Protégé";hit.dg=0;hit.crit=0;hit.ab=0;return 0}
 return _hit(a,d,mv)};

/* ---------- Actions ---------- */
const _doAct=doAct;
doAct=function(u,k,t){
 const mv=u.mv[k];
 if(mv&&wapol(u)){
  if(mv.wdive){
   u.wDive=1;u.wInv=1;u.fx="💨 Sous terre";u.vs=mv.vfx;u.va=mv.vfx;if(mv.pre)B.la={u,mv};
   lg(`${u.e} ${u.n} → ${mv.nm} : il plonge dans le sol, invulnérable jusqu’à son prochain tour`);sfx("click");syncMv(u);return}
  if(mv.wult){
   u.ch=0;sfx("ult");
   const O=live(AL(u)).filter(x=>x!==u&&!x.wEat&&!x.isCl);
   const tg=(t&&t!==u&&t.hp>0&&t.side==u.side&&!t.wEat)?t:rnd(O);
   const sh=Math.round(u.mh*CFG.shield);u.shd=(u.shd||0)+sh;u.wSh=sh;u.wShT=CFG.eatTicks;u.fx="🛡️ "+sh;
   u.wEatT=tg||null;u.vs=mv.vfx;u.va=mv.vfx;
   if(tg){tg.wEat=CFG.eatTicks;tg.wBy=u;tg.wI=0;if((tg.imm||0)<1){tg.imm=1;tg.wI=1}tg.fx="🍽️ Avalé";tg.va=mv.vfx}
   if(mv.pre)B.la={u,mv};
   lg(`${u.e} ${u.n} → ${mv.nm} : bouclier de ${sh} PV${tg?` · il avale ${tg.e} ${tg.n} (invulnérable, ne peut pas agir)`:" (aucun allié à avaler)"}`);return}
  if(mv.wstr){const r=_doAct(u,k,t);u.wDive=0;u.wInv=0;syncMv(u);return r}}
 return _doAct(u,k,t)};

/* ---------- Début de combat / fin de tour : bouclier, libération, passif ---------- */
function release(x){
 const w=x.wBy;x.wEat=0;if(x.wI&&x.imm>0)x.imm=0;x.wI=0;x.wBy=null;x.fx="🍽️ Relâché";
 lg(`🍽️ ${w?w.n:"Wapol"} relâche ${x.n}`);
 if(w&&wapol(w)){
  if(!w.wSet.includes(x))w.wSet.push(x);
  if(w.wSet.length>=2&&!w.wPass){w.wPass=1;const two=w.wSet.slice(0,2);
   for(const y of two)if(y.hp>0){perm(y,"def",1+CFG.defBoost);y.fx="🛡️ Déf +"+Math.round(CFG.defBoost*100)+" %"}
   lg(`🛡️ ${w.n} (Roi gourmand) : ${two.map(z=>z.n).join(" et ")} gagnent +${Math.round(CFG.defBoost*100)} % de défense`)}}
 Q({fn:()=>wpRelease(w||x,x)})}
const _kzInit=kzInit;
kzInit=function(b){_kzInit(b);for(const u of[...b.P,...b.E])if(wapol(u)){u.wDive=0;u.wInv=0;u.wSet=[];u.wPass=0;syncMv(u)}};
const _kzTick=kzTick;
kzTick=function(){_kzTick();const b=B;if(!b)return;
 for(const u of[...b.P,...b.E]){
  if(u.wShT>0){u.wShT--;if(u.wShT<=0&&u.wSh){u.shd=Math.max(0,(u.shd||0)-u.wSh);u.wSh=0;lg(`🛡️ Le bouclier de ${u.n} disparaît`)}}
  if(u.wEat>0){u.wEat--;if(u.wEat<=0)release(u)}}};

/* ---------- Affichage : carte sous terre / avalée, statuts ---------- */
const st=document.createElement("style");
st.textContent=".wp-under{opacity:.25!important;filter:grayscale(.7) brightness(.6)!important}.wp-eaten{opacity:.35!important;filter:grayscale(.4) drop-shadow(0 0 8px #ffd56a)!important}";
document.head.appendChild(st);
function mark(){const b=B;if(!b)return;
 for(const u of[...b.P,...b.E]){let el=null;try{el=uEl(u)}catch(e){}if(!el||!el.classList)continue;
  el.classList.toggle("wp-under",!!(u.wDive&&u.hp>0));el.classList.toggle("wp-eaten",u.wEat>0&&u.hp>0)}}
if(typeof render=="function"){const _r=render;render=function(){const r=_r.apply(this,arguments);try{mark()}catch(e){}return r}}
const _stx=stx;
stx=function(u){let h=_stx(u);const bo=[];
 if(wapol(u)&&B){
  if(u.wDive)bo.push("💨 Sous terre : invulnérable, surgira à son prochain tour");
  if(u.wShT>0)bo.push(`🛡️ Bouclier de ${u.wSh} PV (${u.wShT} tour${u.wShT>1?"s":""})`);
  if(u.wSet&&u.wSet.length&&!u.wPass)bo.push(`🍽️ Alliés avalés : ${u.wSet.length}/2`)}
 if(u.wEat>0)bo.push(`🍽️ Dans le ventre de ${u.wBy?u.wBy.n:"Wapol"} : invulnérable, ne peut pas agir (${u.wEat} tour${u.wEat>1?"s":""})`);
 if(!bo.length)return h;
 const hint='<p class="hint" style="text-align:left">Aucun</p>',sp="<h4>⚠️ Malus actuels</h4>";
 const i=h.indexOf(sp);if(i<0)return h;
 const A=h.slice(0,i).replace(hint,"")+bo.map(x=>`<p>${x}</p>`).join("");
 return A+sp+h.slice(i+sp.length)};

/* =====================================================================
   ANIMATIONS (CSS / SVG, sans emoji) : la carte bouge, tout le reste est dessiné par-dessus
   ===================================================================== */
const R=(x,y)=>x+Math.random()*(y-x),PI=Math.PI;
const SCL=()=>Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620));
const done=(e,p)=>{p.then(()=>e.remove());return p};
const hitFlash=(te,col)=>{if(te&&te.animate)te.animate([{filter:"none"},{filter:`brightness(2.2) drop-shadow(0 0 10px ${col||"#fff"})`,offset:.25},{filter:"none"}],{duration:380})};
const shakeScreen=(amp,ms)=>{const w=document.getElementById("w");if(!w||!w.animate)return;const k=[];for(let i=0;i<9;i++)k.push({transform:`translate(${R(-amp,amp)}px,${R(-amp,amp)}px) rotate(${R(-amp,amp)/14}deg)`});k.push({transform:"none"});w.animate(k,{duration:ms||420,easing:"ease-out"})};
function flash(T,col,sz,ms){
 const e=nEl("",T.x-sz/2,T.y-sz/2,sz,sz,`border-radius:50%;background:radial-gradient(circle,#fff 0,#fff 18%,${col} 48%,transparent 72%);opacity:0;z-index:76`);
 return done(e,nA(e,[{transform:"scale(.2)",opacity:1},{transform:"scale(1.1)",opacity:.9,offset:.4},{transform:"scale(1.5)",opacity:0}],{duration:ms||360,easing:"ease-out"}))}
function dust(T,col,n,sz,ms){
 for(let i=0;i<n;i++){const s=R(.6,1)*sz,dx=R(-1,1)*sz*1.5,dy=R(-.9,.1)*sz,e=nEl("",T.x-s/2+R(-10,10),T.y-s/2,s,s,`border-radius:50%;background:radial-gradient(circle,${col},transparent 70%);filter:blur(3px);opacity:0;z-index:66`);
  done(e,nA(e,[{transform:"translate(0,0) scale(.3)",opacity:.9},{transform:`translate(${dx}px,${dy}px) scale(1.6)`,opacity:0}],{duration:(ms||800)*R(.8,1.2),easing:"ease-out"}))}}
function chunks(T,n,s,col){
 for(let i=0;i<n;i++){const sz=R(6,13)*s,e=nEl("",T.x-sz/2,T.y-sz/2,sz,sz,`background:${col||"#6b4a2b"};border-radius:25%;box-shadow:0 0 3px #0008;z-index:70`);
  done(e,nA(e,[{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${R(-80,80)}px,${-R(50,120)}px) rotate(${R(-300,300)}deg)`,opacity:1,offset:.5},{transform:`translate(${R(-110,110)}px,${R(10,50)}px) rotate(${R(-400,400)}deg)`,opacity:0}],{duration:R(600,950),easing:"ease-out"}))}}
function mound(P0,s){
 const e=nEl("",P0.x-26*s,P0.y-14*s,52*s,28*s,"border-radius:50% 50% 0 0/100% 100% 0 0;background:radial-gradient(ellipse at 50% 100%,#8a6238 0,#5c3f22 60%,#3a2713 100%);opacity:0;z-index:66;transform-origin:50% 100%");
 return done(e,nA(e,[{transform:"scaleY(.1)",opacity:0},{transform:"scaleY(1)",opacity:1,offset:.3},{transform:"scaleY(.2)",opacity:0}],{duration:420,easing:"ease-out"}))}
function holeAt(G,w,h,ms){
 const e=nEl("",G.x-w/2,G.y-h/2,w,h,"border-radius:50%;background:radial-gradient(ellipse,#05030a 0,#1a0f08 55%,#5a3d22 72%,transparent 75%);opacity:0;z-index:9");
 return done(e,nA(e,[{transform:"scaleX(.1)",opacity:0},{transform:"scaleX(1)",opacity:1,offset:.22},{transform:"scaleX(1)",opacity:1,offset:.78},{transform:"scaleX(.4)",opacity:0}],{duration:ms,fill:"both"}))}
function crack(G,s){
 const w=260*s,h=90*s,e=nEl("",G.x-w/2,G.y-h/2,w,h,"z-index:65;opacity:0");let ln="";
 for(let i=0;i<9;i++){const an=-PI*(.05+i/8*.9)+R(-.08,.08),L=R(30,46);let x=100,y=45,p=`M${x},${y}`;
  for(let k=1;k<=4;k++){x+=Math.cos(an)*L/4*2+R(-3,3);y-=Math.sin(an)*L/4*.6*-1+R(-2,2);p+=` L${x.toFixed(1)},${Math.max(4,Math.min(86,y)).toFixed(1)}`}
  ln+=`<path d="${p}" fill="none" stroke="#1b1208" stroke-width="2.4" stroke-linecap="round"/><path d="${p}" fill="none" stroke="#c98a45" stroke-width=".8" opacity=".8"/>`}
 e.innerHTML=`<svg viewBox="0 0 200 90" width="${w}" height="${h}" style="display:block;overflow:visible">${ln}</svg>`;
 return done(e,nA(e,[{transform:"scale(.3)",opacity:1},{transform:"scale(1)",opacity:1,offset:.2},{transform:"scale(1)",opacity:1,offset:.7},{transform:"scale(1)",opacity:0}],{duration:900,easing:"ease-out"}))}

/* ---------- Base 1/2 : il se jette dans le sol ---------- */
async function wpDive(u){
 const a=uEl(u);if(!a)return;
 const A=ctr(a),s=SCL(),G={x:A.x,y:A.y+A.h*.4};a.style.zIndex=10;
 tone(160,0,.4,"sawtooth",.05,400);noise(0,.3,.15);
 holeAt(G,A.w*1.05,A.h*.2,1000);
 const D=a.animate([
  {transform:"none",opacity:1,offset:0,easing:"ease-out"},
  {transform:`translateY(${-36*s}px) scale(1.05)`,opacity:1,offset:.28,easing:"ease-in"},
  {transform:`translateY(${A.h*.45}px) scale(.85,.12)`,opacity:.25,offset:.75},
  {transform:`translateY(${A.h*.45}px) scale(.85,.12)`,opacity:.25,offset:1}],{duration:950,fill:"forwards"});
 try{
  await sl(480);
  tone(70,0,.3,"square",.15,40);chunks(G,12,s);dust(G,"rgba(120,90,60,.9)",8,50*s,700);shakeScreen(4,260);
  await D.finished.catch(()=>{});
  a.classList.add("wp-under");
 }finally{try{D.cancel()}catch(e){}a.style.zIndex=""}}

/* ---------- Base 2/2 : il se déplace sous un ennemi et surgit du sol ---------- */
async function wpStrike(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const te=ts[0],T=ctr(te),s=SCL(),G0={x:A.x,y:A.y+A.h*.4},G1={x:T.x,y:T.y+T.h*.42},dx=T.x-A.x,dy=T.y-A.y,sg=Math.sign(dx)||1;
 a.classList.remove("wp-under");a.style.opacity="0";a.style.zIndex=10;
 let U=null;
 try{
  /* il avance sous terre : une bosse de terre file jusqu'à l'ennemi */
  const n=Math.max(8,Math.round(Math.hypot(G1.x-G0.x,G1.y-G0.y)/55));
  tone(90,0,.9,"sawtooth",.08,60);noise(0,.9,.2);
  for(let i=0;i<n;i++){const f=i/(n-1),Pn={x:G0.x+(G1.x-G0.x)*f,y:G0.y+(G1.y-G0.y)*f};setTimeout(()=>{try{mound(Pn,s);dust(Pn,"rgba(120,90,60,.85)",2,28*s,500)}catch(e){}},i*(620/n))}
  await sl(680);
  /* le sol se fissure sous l'ennemi */
  crack(G1,s);holeAt(G1,T.w*.9,T.h*.18,600);
  te.animate([{transform:"translateX(-4px)"},{transform:"translateX(4px)"},{transform:"translateX(-3px)"},{transform:"translateX(3px)"},{transform:"none"}],{duration:260});
  tone(110,0,.25,"square",.1,60);await sl(260);
  /* il ressort du sol en lui mettant un coup */
  U=a.animate([
   {transform:`translate(${dx}px,${dy+T.h*.5}px) scale(.7,.3)`,opacity:0,offset:0,easing:"ease-out"},
   {transform:`translate(${dx}px,${dy-T.h*.35}px) scale(1.12) rotate(${sg*6}deg)`,opacity:1,offset:.35,easing:"ease-in-out"},
   {transform:`translate(${dx}px,${dy-T.h*.22}px) scale(1.08) rotate(${sg*3}deg)`,opacity:1,offset:.6},
   {transform:`translate(${dx*.5}px,${dy*.5-30}px) scale(1.02)`,opacity:1,offset:.82},
   {transform:"none",opacity:1,offset:1}],{duration:950,fill:"forwards"});
  a.style.opacity="";
  await sl(310);
  tone(75,0,.5,"square",.2,35);noise(0,.4,.35);sfxThwack();shakeScreen(9,420);
  flash({x:T.x,y:T.y-T.h*.1},"#ffb02e",150*s,380);nRing({x:T.x,y:T.y+T.h*.3},"#ffffff",2.6);nRing({x:T.x,y:T.y+T.h*.3},"#c98a45",3.4);
  chunks(G1,16,s);dust(G1,"rgba(150,120,85,.9)",10,60*s,900);nBurst(T,14,90*s);hitFlash(te,"#ffb02e");
  te.animate([{transform:"none"},{transform:`translateY(${-T.h*.35}px) rotate(${sg*10}deg)`,offset:.35},{transform:"none"}],{duration:560,easing:"ease-out"});
  await U.finished.catch(()=>{});
 }finally{try{if(U)U.cancel()}catch(e){}a.style.opacity="";a.style.zIndex=""}}

/* ---------- Avancée : il jette des boulets de canon sur 2 ennemis ---------- */
async function wpCannon(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts.length)return;
 const s=SCL(),TT=ts.slice(0,2).map(ctr),sg=Math.sign(TT[0].x-A.x)||1;a.style.zIndex=10;
 tone(180,0,.4,"sawtooth",.05,600);
 const W=a.animate([{transform:"none"},{transform:`translate(${-sg*14}px,-6px) rotate(${-sg*8}deg) scale(1.04)`,offset:.35},{transform:`translate(${sg*10}px,0) rotate(${sg*6}deg)`,offset:.55},{transform:"none"}],{duration:700,easing:"ease-in-out"});
 try{
  await sl(300);
  const fl=TT.map((T,i)=>new Promise(res=>{setTimeout(async()=>{try{
   const bs=46*s,ball=nEl("",A.x-bs/2,A.y-bs/2,bs,bs,"border-radius:50%;background:radial-gradient(circle at 35% 30%,#8d96a2 0,#3a414b 40%,#14171c 100%);box-shadow:inset -4px -5px 8px #000a,0 3px 6px #0008;z-index:75;opacity:0");
   ball.innerHTML=`<i style="position:absolute;left:44%;top:-8px;width:9px;height:11px;border-radius:50%;background:radial-gradient(circle,#fff,#ffb02e 60%,transparent 70%)"></i>`;
   const ddx=T.x-A.x,ddy=T.y-A.y,arc=(120+Math.abs(ddx)*.15)*s,kf=[];
   for(let k=0;k<=12;k++){const f=k/12;kf.push({transform:`translate(${ddx*f}px,${ddy*f-4*arc*f*(1-f)}px) rotate(${f*540}deg) scale(${.6+.5*Math.sin(f*PI)})`,opacity:1,offset:f})}
   sfxSwing();tone(260,0,.5,"sine",.05,700);
   await nA(ball,kf,{duration:640,easing:"linear",fill:"forwards"});ball.remove();
   /* explosion */
   tone(70,0,.6,"square",.22,30);noise(0,.5,.4);shakeScreen(7,380);
   flash(T,"#ff9a3a",170*s,420);nRing(T,"#ffffff",2.6);nRing(T,"#ff7a1a",3.2);nBurst(T,16,100*s);
   dust(T,"rgba(40,32,28,.9)",8,60*s,900);chunks(T,8,s,"#2b2f36");hitFlash(ts[i],"#ff9a3a");nShake(ts[i]);
  }catch(e){}res()},i*240)}));
  await Promise.all(fl);await W.finished.catch(()=>{});await sl(250);
 }finally{a.style.zIndex=""}}

/* ---------- Ultime : il avale un allié et le protège dans son ventre ---------- */
function ghostAt(src,C,k){
 const c=src.cloneNode(true),r=src.getBoundingClientRect(),w=r.width*k,h=r.height*k;c.removeAttribute("data-u");
 c.style.cssText=`position:fixed;left:${C.x-w/2}px;top:${C.y-h/2}px;width:${w}px;height:${h}px;margin:0;pointer-events:none;z-index:73;opacity:0;transform:none;filter:drop-shadow(0 0 8px #ffd56a)`;
 document.body.appendChild(c);return c}
async function wpEat(u){
 const a=uEl(u),ally=u.wEatT;if(!a)return;
 const A=ctr(a),s=SCL();a.style.zIndex=10;
 tone(130,0,.5,"sawtooth",.06,300);noise(0,.4,.12);
 let ae=null,E=null;
 try{
  if(ally){ae=uEl(ally);
   if(ae){const B0=ctr(ae),dx=A.x-B0.x,dy=A.y-B0.y;ae.style.zIndex=9;
    const vx=nEl("",B0.x-B0.w*.45,B0.y-B0.w*.45,B0.w*.9,B0.w*.9,"border-radius:50%;background:radial-gradient(circle,#000 0,#2a0a45 45%,rgba(120,40,180,.5) 62%,transparent 72%);opacity:0;z-index:66");
    done(vx,nA(vx,[{transform:"scale(.2) rotate(0deg)",opacity:0},{transform:"scale(1) rotate(300deg)",opacity:1,offset:.35},{transform:"scale(1) rotate(520deg)",opacity:1,offset:.75},{transform:"scale(.2) rotate(700deg)",opacity:0}],{duration:900}));
    for(let i=0;i<10;i++){const L=R(60,120)*s,an=Math.atan2(dy,dx)+R(-.5,.5),sx=B0.x+Math.cos(an+PI)*L*0+R(-30,30),sy=B0.y+R(-30,30),
      ln=nEl("",sx,sy,L,2.5*s,"background:linear-gradient(90deg,transparent,#ffe9a8);border-radius:2px;opacity:0;z-index:70;transform-origin:0 50%");
     done(ln,nA(ln,[{transform:`rotate(${Math.atan2(A.y-sy,A.x-sx)}rad) translateX(0)`,opacity:0},{transform:`rotate(${Math.atan2(A.y-sy,A.x-sx)}rad) translateX(${Math.hypot(A.x-sx,A.y-sy)*.7}px)`,opacity:.9,offset:.6},{transform:`rotate(${Math.atan2(A.y-sy,A.x-sx)}rad) translateX(${Math.hypot(A.x-sx,A.y-sy)}px)`,opacity:0}],{duration:520,delay:i*55,fill:"both",easing:"ease-in"}))}
    E=ae.animate([{transform:"none",opacity:1},{transform:`translate(${dx*.08}px,${dy*.08}px) scale(.95) rotate(-6deg)`,offset:.2},{transform:`translate(${dx}px,${dy}px) scale(.12) rotate(540deg)`,opacity:.2}],{duration:850,easing:"cubic-bezier(.6,0,.9,.4)",fill:"forwards"})}}
  /* il avale : la carte se gonfle */
  const G=a.animate([{transform:"none"},{transform:"scale(1.1,1.16) translateY(-6px)",offset:.35},{transform:"scale(1.2,1.1)",offset:.78},{transform:"scale(.95,.93)",offset:.88},{transform:"scale(1.12,1.14)",offset:.95},{transform:"none"}],{duration:1150});
  await sl(850);
  if(ae){ae.classList.add("wp-eaten");try{E.cancel()}catch(e){}}
  tone(110,0,.35,"sine",.22,50);flash(A,"#ffd56a",120*s,420);
  /* l'allié, tout petit, protégé dans le ventre + bulle dorée et bouclier */
  if(ae){const gh=ghostAt(ae,{x:A.x,y:A.y+A.h*.12},.32);done(gh,nA(gh,[{opacity:0,transform:"scale(.4)"},{opacity:.9,transform:"scale(1)",offset:.3},{opacity:.9,transform:"translateY(-4px)",offset:.7},{opacity:0,transform:"scale(.9)"}],{duration:1000}))}
  const bub=nEl("",A.x-A.w*.7,A.y-A.h*.7,A.w*1.4,A.h*1.4,"border-radius:50%;border:3px solid rgba(255,213,106,.9);background:radial-gradient(circle,rgba(255,236,160,.05),rgba(255,213,106,.28));box-shadow:0 0 18px #ffd56a,inset 0 0 18px rgba(255,213,106,.55);z-index:72;opacity:0");
  done(bub,nA(bub,[{transform:"scale(.3)",opacity:0},{transform:"scale(1.1)",opacity:1,offset:.4},{transform:"scale(1)",opacity:.9,offset:.7},{transform:"scale(1)",opacity:0}],{duration:1100}));
  nRing(A,"#ffd56a",2.4);nGlow(a,"#ffd56a",1100);tone(520,0,.4,"triangle",.1,1000);
  await G.finished.catch(()=>{});await sl(550);
 }finally{try{if(E)E.cancel()}catch(e){}a.style.zIndex="";if(ae)ae.style.zIndex=""}}

/* ---------- Fin du tour : il relâche l'allié ---------- */
async function wpRelease(w,x){
 const wa=w&&uEl(w),xa=uEl(x);if(!xa)return;
 const s=SCL();xa.classList.remove("wp-eaten");
 if(wa){const A=ctr(wa),B0=ctr(xa),dx=A.x-B0.x,dy=A.y-B0.y;
  tone(300,0,.25,"triangle",.1,900);noise(0,.12,.15);flash(A,"#ffd56a",100*s,300);
  await xa.animate([{transform:`translate(${dx}px,${dy}px) scale(.15)`,opacity:.2},{transform:"translate(0,0) scale(1.1)",opacity:1,offset:.7},{transform:"none",opacity:1}],{duration:520,easing:"cubic-bezier(.2,.9,.3,1)"}).finished.catch(()=>{})}
 const C=ctr(xa);nRing(C,"#ffd56a",2);flash(C,"#ffe9a8",90*s,300);nBurst(C,8,60*s)}

Object.assign(NV,{wpDive,wpStrike,wpCannon,wpEat});
})();
