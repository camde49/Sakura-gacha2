/* =====================================================================
   DON KRIEG (carte N du booster Permanent) — kit complet : attaques, passif, animations
   Chargé APRÈS booster-permanent.js et frieren.js (voir la liste FILES de accounts.js).
   Ce fichier ajoute le kit sans toucher à game.js : « enveloppes » autour de mkU, doAct, hit, stx.
   L'illustration de la carte n'est jamais redessinée : c'est l'élément de combat lui-même qui bouge ;
   les pistolets, le filet, le lance-flammes et tous les effets sont dessinés en CSS/SVG par-dessus (aucun emoji).

   Pour équilibrer : modifie les valeurs dans l'objet CFG juste en dessous, ou les pourcentages dans KITS["Don Krieg"].
   Convention : 100 % de l'attaque = pw 60 (P(100)), comme les autres boosters.
   ===================================================================== */
(function(){
"use strict";
if(typeof KITS=="undefined"||typeof POOL=="undefined"||typeof NV=="undefined"||typeof mkU!="function")return;
const NAME="Don Krieg";
if(!POOL.some(c=>c.n==NAME))return;

/* ---------- Réglages ---------- */
const CFG={
 stats:{mh:85,atk:52,spa:50,def:62,sdf:48,spd:42},   /* PV, attaque, att. spé, défense, déf. spé, vitesse */
 need:120,                                            /* coût de l'ultime (avant multiplicateur du jeu) */
 advCd:3,                                             /* recharge de l'attaque avancée */
 chain:.20,                                           /* chances que l'attaque de base déclenche aussitôt l'attaque avancée */
 red:.35,                                             /* passif : réduction des dégâts reçus */
 immTurns:2                                           /* ultime : durée de l'immobilisation (la brûlure dure 2 tours) */
};

const P=p=>Math.round(p*.6);
const lg=s=>{if(B)B.log.push(s)};
const FO=u=>u.side=="p"?B.E:B.P;
const live=a=>a.filter(x=>x.hp>0),rnd=a=>a[Math.random()*a.length|0];
const Q=e=>{(B.fr=B.fr||[]).push(e)};
const krg=u=>u&&u.n==NAME&&has(u,"krg");

/* ---------- Passif ---------- */
PS.krg=["Armure du capitaine pirate","Réduit de 35 % tous les dégâts reçus. S’il subit un coup critique, il perd cette réduction et utilise automatiquement son attaque ultime sur celui qui l’a frappé"];

/* ---------- Kit ---------- */
KITS[NAME]={...CFG.stats,ps:["krg"],mv:[
 {k:0,t:"p",nm:"Plongeon écrasant",pw:P(100),vfx:"dkSmash",pre:1,ds:"Saute sur l’ennemi et le frappe depuis les airs : inflige 100 % de l’attaque. "+Math.round(CFG.chain*100)+" % de chances de déclencher aussitôt son attaque avancée"},
 {k:1,t:"s",nm:"Rafale de pistolets",pw:P(10),hits:15,aoe:2,cd:CFG.advCd,vfx:"dkGuns",pre:1,ds:"Des pistolets sortent de sa carte et tirent en rafale : 15 coups de 10 % de l’attaque spéciale sur 2 ennemis"},
 {k:2,t:"s",nm:"Filet ardent",pw:P(180),brn:1,dkU:1,vfx:"dkNet",pre:1,ds:"Jette un filet de métal sur 1 ennemi (immobilisé "+CFG.immTurns+" tours) puis le brûle au lance-flammes : inflige 180 % de l’attaque spéciale et brûle 2 tours"}]};
POOL.forEach(c=>{if(c.n==NAME)c.kit=1});

/* ---------- Création de l'unité : coût de l'ultime ---------- */
const _mkU=mkU;
mkU=function(c,side,sh){
 if(c&&c.n==NAME)c.kit=1;
 const u=_mkU(c,side,sh);
 if(c&&c.n==NAME){u.need=Math.round(CFG.need*NDM);u.ndr=u.need/u.mh;u.fbf=u.fbf||[]}
 return u};

/* ---------- Passif : réduction de dégâts, perdue au premier coup critique (qui déclenche l'ultime) ---------- */
const _hit=hit;
hit=function(a,d,mv){
 if(krg(d)&&!d.krBrk&&mv&&mv.pw)mv={...mv,pw:mv.pw*(1-CFG.red)};
 const n=_hit(a,d,mv);
 if(krg(d)&&!d.krBrk&&hit.crit&&!hit.dg){
  d.krBrk=1;d.fx="💥";
  lg(`💥 ${d.e} ${d.n} subit un coup critique : il perd sa réduction de dégâts !`);
  if(d.hp>0&&a&&a!==d&&a.hp>0&&a.side!=d.side&&d.mv[2]){const m=d.mv[2];
   Q({u:d,k:3,t:a,mvx:{...m,k:2,auto:1,kx:1},txt:`${d.e} ${d.n} riposte aussitôt avec ${m.nm} sur ${a.e} ${a.n} !`})}}
 return n};

/* ---------- Actions : immobilisation de l'ultime, déclenchement de l'attaque avancée ---------- */
const _doAct=doAct;
doAct=function(u,k,t){
 const mv=u.mv[k],r=_doAct(u,k,t);
 if(mv&&krg(u)){
  if(mv.dkU)for(const x of[...(B.ht||[])])if(x!==u&&x.hp>0)x.imm=Math.max(x.imm||0,CFG.immTurns);
  if(k==0&&!mv.kx&&u.hp>0&&Math.random()<CFG.chain){const F=live(FO(u)),m=u.mv[1];
   if(F.length&&m)Q({u,k:3,t:rnd(F),mvx:{...m,k:1,cd:0,kx:1},txt:`${u.e} ${u.n} : son attaque de base déclenche aussitôt ${m.nm} !`})}}
 return r};

/* ---------- Statuts affichés dans la fiche ---------- */
const _stx=stx;
stx=function(u){let h=_stx(u);const bo=[],ma=[];
 if(krg(u)&&B){if(u.krBrk)ma.push("💥 Réduction de dégâts perdue (coup critique subi)");else bo.push(`🛡️ Dégâts reçus −${Math.round(CFG.red*100)} %`)}
 if(!bo.length&&!ma.length)return h;
 const hint='<p class="hint" style="text-align:left">Aucun</p>',sp="<h4>⚠️ Malus actuels</h4>",li=a=>a.map(x=>`<p>${x}</p>`).join("");
 const i=h.indexOf(sp);if(i<0)return h;
 let A=h.slice(0,i),Bm=h.slice(i+sp.length);
 if(bo.length)A=A.replace(hint,"")+li(bo);
 if(ma.length){Bm=Bm.replace(hint,"");const j=Bm.lastIndexOf("</div>");Bm=(j>=0?Bm.slice(0,j)+li(ma)+Bm.slice(j):Bm+li(ma))}
 return A+sp+Bm};

/* =====================================================================
   ANIMATIONS (CSS / SVG, sans emoji)
   ===================================================================== */
const R=(x,y)=>x+Math.random()*(y-x),PI=Math.PI;
const SCL=()=>Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620));
const done=(e,p)=>{p.then(()=>e.remove());return p};
let _id=0;const gid=()=>"dk"+(++_id);
const hitFlash=(te,col)=>{if(te&&te.animate)te.animate([{filter:"none"},{filter:`brightness(2.4) drop-shadow(0 0 10px ${col||"#fff"})`,offset:.25},{filter:"none"}],{duration:380})};
const shakeScreen=(amp,ms)=>{const w=document.getElementById("w");if(!w||!w.animate)return;const k=[];for(let i=0;i<9;i++)k.push({transform:`translate(${R(-amp,amp)}px,${R(-amp,amp)}px) rotate(${R(-amp,amp)/14}deg)`});k.push({transform:"none"});w.animate(k,{duration:ms||420,easing:"ease-out"})};
function flash(T,col,sz,ms){
 const e=nEl("",T.x-sz/2,T.y-sz/2,sz,sz,`border-radius:50%;background:radial-gradient(circle,#fff 0,#fff 18%,${col} 48%,transparent 72%);opacity:0;z-index:76`);
 return done(e,nA(e,[{transform:"scale(.2)",opacity:1},{transform:"scale(1.1)",opacity:.9,offset:.4},{transform:"scale(1.5)",opacity:0}],{duration:ms||360,easing:"ease-out"}))}
function dust(T,col,n,sz,ms){
 for(let i=0;i<n;i++){const s=R(.6,1)*sz,dx=R(-1,1)*sz*1.5,dy=R(-.9,.1)*sz,e=nEl("",T.x-s/2+R(-10,10),T.y-s/2,s,s,`border-radius:50%;background:radial-gradient(circle,${col},transparent 70%);filter:blur(3px);opacity:0;z-index:66`);
  done(e,nA(e,[{transform:"translate(0,0) scale(.3)",opacity:.9},{transform:`translate(${dx}px,${dy}px) scale(1.6)`,opacity:0}],{duration:(ms||800)*R(.8,1.2),easing:"ease-out"}))}}
function screenTint(bg,peak,ms){
 const e=nEl("",0,0,innerWidth,innerHeight,`background:${bg};opacity:0;z-index:62`);
 return done(e,nA(e,[{opacity:0},{opacity:peak,offset:.2},{opacity:peak,offset:.75},{opacity:0}],{duration:ms}))}

/* ---------- Attaque de base : saut puis coup puissant depuis les airs ---------- */
async function dkSmash(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const te=ts[0],T=ctr(te),s=SCL(),dx=T.x-A.x,dy=T.y-A.y,sg=Math.sign(dx)||1,up=(110+Math.abs(dy)*.3)*s,prevZ=a.style.zIndex;a.style.zIndex=10;
 tone(200,0,.5,"sawtooth",.05,700);
 const D=a.animate([
  {transform:"none",offset:0,easing:"ease-out"},
  {transform:`translate(${-dx*.04}px,6px) scale(1.05,.94)`,offset:.12,easing:"ease-out"},
  {transform:`translate(${dx*.42}px,${dy*.42-up}px) rotate(${-sg*14}deg) scale(1.1)`,offset:.42,easing:"ease-in"},
  {transform:`translate(${dx*.8}px,${dy*.8-up*.3}px) rotate(${sg*22}deg) scale(1.16)`,offset:.58,easing:"ease-in"},
  {transform:`translate(${dx*.86}px,${dy*.86}px) rotate(${sg*6}deg) scale(1.1,.92)`,offset:.64,easing:"ease-out"},
  {transform:`translate(${dx*.86}px,${dy*.86}px) scale(1.04)`,offset:.8,easing:"ease-in-out"},
  {transform:"none",offset:1}],{duration:1100,easing:"linear"});
 try{
  await sl(430);
  /* arc de l'arme qui s'abat */
  const aw=230*s,id=gid(),arc=nEl("",T.x-aw/2,T.y-aw*.62,aw,aw*.62,"z-index:75;opacity:0;filter:drop-shadow(0 0 8px #ffb02e) drop-shadow(0 0 16px #ff7a1a);transform-origin:50% 100%");
  arc.innerHTML=`<svg viewBox="0 0 100 60" width="${aw}" height="${aw*.62}" style="display:block;overflow:visible"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ffb02e" stop-opacity="0"/><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#ffd56a"/></linearGradient></defs><path d="M6,52 A46,46 0 0 1 94,52" fill="none" stroke="#ff7a1a" stroke-width="9" stroke-linecap="round" opacity=".55"/><path d="M6,52 A46,46 0 0 1 94,52" fill="none" stroke="url(#${id})" stroke-width="5" stroke-linecap="round"/></svg>`;
  done(arc,nA(arc,[{transform:`rotate(${-sg*95}deg) scale(.7)`,opacity:0},{transform:`rotate(${-sg*55}deg) scale(1)`,opacity:1,offset:.35},{transform:`rotate(${sg*35}deg) scale(1.08)`,opacity:1,offset:.75},{transform:`rotate(${sg*50}deg) scale(1.1)`,opacity:0}],{duration:280,easing:"ease-in"}));
  await sl(275);
  /* impact */
  const G={x:T.x,y:T.y+Math.min(40,T.h*.28)};
  tone(70,0,.5,"square",.2,35);noise(0,.4,.35);sfxThwack();shakeScreen(9,420);
  flash(T,"#ffb02e",150*s,380);nRing(T,"#ffffff",2.6);nRing(T,"#ff9a3a",3.4);nBurst(T,16,100*s);hitFlash(te,"#ffb02e");nShake(te);
  dust(G,"rgba(170,150,125,.9)",9,60*s,900);
  const cr=nEl("",G.x-120*s,G.y-40*s,240*s,80*s,"z-index:65;opacity:0");let ln="";
  for(let i=0;i<9;i++){const an=PI*(.08+i/8*.84)+R(-.08,.08),L=R(34,46);let p=`M50,40`,x=50,y=40;for(let k=1;k<=4;k++){x+=Math.cos(an)*L/4*(i<4?-1:1)*(Math.abs(Math.cos(an))<.01?1:1)+R(-3,3);y+=Math.sin(an)*L/5+R(-2,2);p+=` L${x.toFixed(1)},${Math.min(78,y).toFixed(1)}`}
   ln+=`<path d="${p}" fill="none" stroke="#1b1208" stroke-width="2.2" stroke-linecap="round"/><path d="${p}" fill="none" stroke="#ff9a3a" stroke-width=".8" opacity=".8"/>`}
  cr.innerHTML=`<svg viewBox="0 0 100 80" width="${240*s}" height="${80*s}" style="display:block;overflow:visible">${ln}</svg>`;
  done(cr,nA(cr,[{transform:"scale(.3)",opacity:1},{transform:"scale(1)",opacity:1,offset:.2},{transform:"scale(1)",opacity:1,offset:.7},{transform:"scale(1)",opacity:0}],{duration:900,easing:"ease-out"}));
  for(let i=0;i<8;i++){const sz=R(6,13)*s,e=nEl("",G.x-sz/2,G.y-sz/2,sz,sz,"background:#8a8f98;border-radius:30%;box-shadow:0 0 4px #000;z-index:70");
   done(e,nA(e,[{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${R(-90,90)}px,${-R(40,110)}px) rotate(${R(-300,300)}deg)`,opacity:1,offset:.5},{transform:`translate(${R(-120,120)}px,${R(10,40)}px) rotate(${R(-400,400)}deg)`,opacity:0}],{duration:R(600,900),easing:"ease-out"}))}
  await D.finished.catch(()=>{});
 }finally{a.style.zIndex=prevZ}}

/* ---------- Attaque avancée : des pistolets sortent de la carte et tirent en rafale ---------- */
function pistolEl(x,y,w,h){
 const id=gid(),e=nEl("",x-w/2,y-h/2,w,h,"z-index:72;opacity:0;filter:drop-shadow(0 3px 4px #000a)");
 e.innerHTML=`<svg viewBox="0 0 100 50" width="${w}" height="${h}" style="display:block;overflow:visible"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2e7ee"/><stop offset=".5" stop-color="#8d96a2"/><stop offset="1" stop-color="#4a525d"/></linearGradient></defs>
 <rect x="30" y="8" width="66" height="13" rx="3" fill="url(#${id})" stroke="#1d2229" stroke-width="2"/><rect x="93" y="6" width="6" height="17" rx="2" fill="#2b3139"/>
 <rect x="10" y="6" width="36" height="19" rx="4" fill="url(#${id})" stroke="#1d2229" stroke-width="2"/><circle cx="28" cy="16" r="6" fill="#59616c" stroke="#1d2229" stroke-width="1.5"/>
 <polygon points="12,24 34,24 27,48 6,46" fill="#8a5428" stroke="#2a1608" stroke-width="2"/><path d="M34,25 q7,10 -2,13" fill="none" stroke="#1d2229" stroke-width="2"/></svg>`;
 return e}
async function dkGuns(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts.length)return;
 const s=SCL(),TT=ts.slice(0,2).map(ctr),pw=84*s,ph=42*s,N=6,C=ctr(a);
 const mid={x:TT.reduce((q,t)=>q+t.x,0)/TT.length,y:TT.reduce((q,t)=>q+t.y,0)/TT.length},base=Math.atan2(mid.y-C.y,mid.x-C.x),PS_=[];
 tone(250,0,.4,"square",.07,500);noise(0,.25,.12);
 for(let i=0;i<N;i++){
  const phi=base+(i-(N-1)/2)*.52,rad=Math.max(C.w,C.h)*.46,px=C.x+Math.cos(phi)*rad,py=C.y+Math.sin(phi)*rad,ti=i%TT.length,ang=Math.atan2(TT[ti].y-py,TT[ti].x-px);
  const e=pistolEl(px,py,pw,ph);nA(e,[{transform:`translate(${C.x-px}px,${C.y-py}px) rotate(${ang}rad) scale(.2)`,opacity:0},{transform:`rotate(${ang}rad) scale(1)`,opacity:1}],{duration:260,delay:i*45,fill:"forwards",easing:"cubic-bezier(.2,1.3,.4,1)"});
  PS_.push({e,px,py,ang,ti,mx:px+Math.cos(ang)*pw*.5,my:py+Math.sin(ang)*pw*.5})}
 await sl(520);
 const SH=26,done_=[];
 for(let i=0;i<SH;i++){
  const p=PS_[i%N],T=TT[p.ti],dst={x:T.x+R(-T.w*.3,T.w*.3),y:T.y+R(-T.h*.3,T.h*.3)},ang=Math.atan2(dst.y-p.my,dst.x-p.mx),len=Math.hypot(dst.x-p.mx,dst.y-p.my);
  p.e.animate([{transform:`rotate(${p.ang}rad)`},{transform:`rotate(${p.ang}rad) translateX(-9px)`,offset:.3},{transform:`rotate(${p.ang}rad)`}],{duration:90});
  flash({x:p.mx,y:p.my},"#ffd56a",30*s,160);
  noise(0,.05,.16);tone(140+R(0,90),0,.05,"square",.08,60);
  const tr=nEl("",p.mx,p.my-1.5*s,30*s,3*s,"background:linear-gradient(90deg,transparent,#fff,#ffd56a);border-radius:2px;box-shadow:0 0 6px #ffb02e;z-index:73;opacity:0;transform-origin:0 50%");
  done_.push(done(tr,nA(tr,[{transform:`rotate(${ang}rad) translateX(0)`,opacity:1},{transform:`rotate(${ang}rad) translateX(${len}px)`,opacity:1,offset:.9},{transform:`rotate(${ang}rad) translateX(${len}px)`,opacity:0}],{duration:Math.max(90,len/5),easing:"linear"})).then(()=>{
   flash(dst,"#ffd56a",34*s,200);nBurst(dst,3,26*s);if(i%3==0){hitFlash(ts[p.ti],"#ffd56a");nShake(ts[p.ti])}sfxThwack&&i%4==0&&tone(520,0,.04,"triangle",.08,240)}));
  await sl(46)}
 await Promise.all(done_);await sl(120);
 PS_.forEach((p,i)=>{nA(p.e,[{opacity:1},{transform:`translate(${C.x-p.px}px,${C.y-p.py}px) rotate(${p.ang}rad) scale(.2)`,opacity:0}],{duration:240,delay:i*30,fill:"forwards"}).then(()=>p.e.remove())});
 TT.forEach((T,i)=>{nRing(T,"#ffd56a",2.2);flash(T,"#ffb02e",90*s,300)});
 await sl(420)}

/* ---------- Ultime : filet de métal, puis lance-flammes ---------- */
function netEl(cx,cy,sz){
 const e=nEl("",cx-sz/2,cy-sz/2,sz,sz,"z-index:74;filter:drop-shadow(0 3px 5px #000a);opacity:0"),id=gid();let l="",nd="";
 for(let c=-100;c<=200;c+=14){l+=`<line x1="${c}" y1="0" x2="${c-100}" y2="100"/><line x1="${c-100}" y1="0" x2="${c}" y2="100"/>`}
 for(let i=-4;i<=18;i++)for(let j=-4;j<=18;j++){const x=i*14-(j%2?7:0)+0,y=j*7;if((x-50)**2+(y-50)**2<2300)nd+=`<circle cx="${x}" cy="${y}" r="1.7" fill="#eef3f8"/>`}
 e.innerHTML=`<svg viewBox="0 0 100 100" width="${sz}" height="${sz}" style="display:block;overflow:visible"><defs><clipPath id="${id}"><circle cx="50" cy="50" r="48"/></clipPath></defs>
 <g clip-path="url(#${id})" stroke="#aeb7c2" stroke-width="1.6" opacity=".95">${l}${nd}</g><circle cx="50" cy="50" r="48" fill="none" stroke="#7d8793" stroke-width="3.4"/><circle cx="50" cy="50" r="48" fill="none" stroke="#e8eef4" stroke-width="1" opacity=".7"/>
 ${[0,1,2,3,4,5,6,7].map(i=>`<circle cx="${50+Math.cos(i*PI/4)*48}" cy="${50+Math.sin(i*PI/4)*48}" r="4" fill="#3a414b" stroke="#c5ccd5" stroke-width="1.2"/>`).join("")}</svg>`;
 return e}
function throwerEl(x,y,w,h){
 const e=nEl("",x-w/2,y-h/2,w,h,"z-index:72;opacity:0;filter:drop-shadow(0 3px 4px #000a)"),id=gid();
 e.innerHTML=`<svg viewBox="0 0 120 50" width="${w}" height="${h}" style="display:block;overflow:visible"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2e7ee"/><stop offset=".55" stop-color="#8d96a2"/><stop offset="1" stop-color="#4a525d"/></linearGradient></defs>
 <rect x="2" y="8" width="28" height="36" rx="11" fill="url(#${id})" stroke="#1d2229" stroke-width="2"/><rect x="8" y="14" width="16" height="4" rx="2" fill="#c9302c" opacity=".85"/><rect x="31" y="15" width="12" height="22" rx="3" fill="#4a525d" stroke="#1d2229" stroke-width="2"/>
 <path d="M43,26 Q58,48 72,30" fill="none" stroke="#2b3139" stroke-width="5" stroke-linecap="round"/><rect x="70" y="18" width="34" height="15" rx="3" fill="url(#${id})" stroke="#1d2229" stroke-width="2"/>
 <rect x="102" y="21" width="15" height="9" rx="2" fill="#2b3139" stroke="#1d2229" stroke-width="1.5"/><ellipse cx="119" cy="25.5" rx="3" ry="2.6" fill="#ffb02e"/><rect x="78" y="31" width="6" height="12" rx="2" fill="#6a4a2a" stroke="#2a1608" stroke-width="1.5"/></svg>`;
 return e}
function blob(P0,P1,sz,dur,delay,jit){
 const e=nEl("",P0.x-sz/2,P0.y-sz/2,sz,sz,"border-radius:50% 50% 45% 45%/60% 60% 40% 40%;background:radial-gradient(circle at 50% 62%,#fff6b0 0,#ffc23a 30%,#ff5a1a 62%,rgba(120,10,0,.55) 78%,transparent 80%);filter:blur(1.5px);opacity:0;z-index:75");
 return done(e,nA(e,[{transform:"translate(0,0) scale(.35)",opacity:0},{opacity:.95,offset:.2},{transform:`translate(${P1.x-P0.x+R(-jit,jit)}px,${P1.y-P0.y+R(-jit,jit)}px) scale(1.5)`,opacity:.85,offset:.75},{transform:`translate(${(P1.x-P0.x)*1.05+R(-jit,jit)}px,${(P1.y-P0.y)*1.05-R(10,40)}px) scale(1.9)`,opacity:0}],{duration:dur,delay:delay||0,fill:"both",easing:"ease-out"}))}
async function dkNet(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const te=ts[0],T=ctr(te),s=SCL(),sg=Math.sign(T.x-A.x)||1,prevZ=a.style.zIndex;a.style.zIndex=10;
 const C=ctr(a),ang=Math.atan2(T.y-C.y,T.x-C.x),dirx=Math.cos(ang),diry=Math.sin(ang);
 let net=null,ft=null;
 try{
  /* 1) il lance un filet de métal sur l'ennemi */
  tone(180,0,.5,"sawtooth",.06,500);noise(0,.35,.12);
  a.animate([{transform:"none"},{transform:`translate(${-sg*10}px,-8px) rotate(${-sg*6}deg)`,offset:.35},{transform:`translate(${sg*14}px,0) rotate(${sg*5}deg)`,offset:.6},{transform:"none"}],{duration:640,easing:"ease-in-out"});
  await sl(360);
  const ns=58*s,full=Math.max(T.w,T.h)*1.55;net=netEl(C.x,C.y,ns);net.style.zIndex=74;
  const k=full/ns,ddx=T.x-C.x,ddy=T.y-C.y;
  sfxSwing();tone(420,0,.3,"triangle",.05,900);
  await nA(net,[{transform:"translate(0,0) scale(.4) rotate(0deg)",opacity:0},{transform:`translate(${ddx*.5}px,${ddy*.5-70*s}px) scale(${k*.65}) rotate(110deg)`,opacity:1,offset:.5},{transform:`translate(${ddx}px,${ddy}px) scale(${k}) rotate(210deg)`,opacity:1}],{duration:520,easing:"ease-out",fill:"forwards"});
  /* le filet s'abat et immobilise */
  tone(260,0,.25,"square",.1,120);noise(0,.15,.2);for(let i=0;i<5;i++)tone(900+R(0,700),i*.04,.04,"square",.05,400);
  nRing(T,"#c5ccd5",2.2);nShake(te);dust({x:T.x,y:T.y+T.h*.3},"rgba(190,200,210,.8)",5,40*s,600);
  net.animate([{transform:`translate(${ddx}px,${ddy}px) scale(${k}) rotate(210deg)`},{transform:`translate(${ddx}px,${ddy}px) scale(${k*1.07}) rotate(212deg)`,offset:.4},{transform:`translate(${ddx}px,${ddy}px) scale(${k}) rotate(210deg)`}],{duration:320});
  await sl(380);
  /* 2) un lance-flammes sort de la carte */
  const tw=112*s,th=46*s,off=Math.max(C.w,C.h)*.48,fx=C.x+dirx*off,fy=C.y+diry*off;
  ft=throwerEl(fx,fy,tw,th);tone(300,0,.3,"square",.06,600);
  await nA(ft,[{transform:`translate(${C.x-fx}px,${C.y-fy}px) rotate(${ang}rad) scale(.2)`,opacity:0},{transform:`rotate(${ang}rad) scale(1)`,opacity:1}],{duration:260,fill:"forwards",easing:"cubic-bezier(.2,1.3,.4,1)"});
  const N0={x:fx+dirx*tw*.5,y:fy+diry*tw*.5};
  flash(N0,"#ffb02e",46*s,260);await sl(200);
  /* 3) jet de flammes sur l'ennemi pris dans le filet */
  noise(0,1.5,.33);tone(95,0,1.5,"sawtooth",.1,60);tone(180,0,1.2,"sawtooth",.05,90);
  const tint=screenTint("radial-gradient(circle at 50% 50%,rgba(255,120,30,.0) 30%,rgba(140,20,0,.55) 100%)",1,1700);
  nGlow(te,"#ff7a1a",1400);
  for(let i=0;i<46;i++){
   setTimeout(()=>{try{
    blob(N0,{x:T.x+R(-T.w*.2,T.w*.2),y:T.y+R(-T.h*.2,T.h*.2)},R(26,50)*s,R(360,480),0,22*s);
    if(i>8)blob({x:T.x+R(-T.w*.4,T.w*.4),y:T.y+T.h*.3+R(-8,8)},{x:T.x+R(-T.w*.3,T.w*.3),y:T.y-T.h*.4-R(0,60)},R(34,64)*s,R(500,760),0,16*s)}catch(e){}},i*26);
   if(i%5==0)setTimeout(()=>{try{noise(0,.1,.14)}catch(e){}},i*26)}
  /* le filet chauffe à blanc */
  net.animate([{filter:"drop-shadow(0 3px 5px #000a)"},{filter:"drop-shadow(0 0 8px #ff6a1a) sepia(1) saturate(4) hue-rotate(-15deg) brightness(1.4)",offset:.5},{filter:"drop-shadow(0 0 14px #ffd56a) brightness(2.2)"}],{duration:1250,fill:"forwards"});
  await sl(620);hitFlash(te,"#ff7a1a");nShake(te);shakeScreen(5,500);await sl(640);
  /* 4) le filet se consume */
  flash(T,"#ff7a1a",200*s,500);nRing(T,"#ffd56a",3);
  nA(net,[{opacity:1},{opacity:0,transform:`translate(${ddx}px,${ddy}px) scale(${k*1.15}) rotate(220deg)`}],{duration:520,fill:"forwards"});
  for(let i=0;i<16;i++){const sz=R(3,7)*s,e=nEl("",T.x+R(-T.w*.4,T.w*.4),T.y+R(-T.h*.3,T.h*.3),sz,sz,"background:#2b2622;border-radius:30%;box-shadow:0 0 5px #ff7a1a;z-index:74");
   done(e,nA(e,[{transform:"translate(0,0)",opacity:1},{transform:`translate(${R(-30,30)}px,${R(30,110)}px) rotate(${R(-300,300)}deg)`,opacity:0}],{duration:R(800,1300),delay:i*30,fill:"both"}))}
  nA(ft,[{opacity:1},{transform:`translate(${C.x-fx}px,${C.y-fy}px) rotate(${ang}rad) scale(.2)`,opacity:0}],{duration:260,fill:"forwards"});
  await sl(620);
 }finally{
  try{if(net)net.remove()}catch(e){}try{if(ft)ft.remove()}catch(e){}
  a.style.zIndex=prevZ}}

Object.assign(NV,{dkSmash,dkGuns,dkNet});
})();
