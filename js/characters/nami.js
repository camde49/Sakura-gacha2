/* =====================================================================
   NAMI (PTS) — Coup de bâton, Cyclone tempo, Fata Morgana et nuages d'orage.
   Chargé à la fin de FILES, juste avant control-fix.js (voir js/accounts/accounts.js). Illustrations des mirages : assets/images/namiM1..3.webp.
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||typeof mkU0!="function")return;
const NAME="Nami (PTS)",PID="pnami",
 BASE_PCT=90,HEAT=.3,COOL=.3,CLOUD_CHANCE=.8,COMBO_PCT=160,ADV_PCT=140,ADV_IMM=.4,FINAL_PCT=260,FINAL_STUN=.6,
 HEAT_DMG=.05,           /* chaleur : 5 % des PV max, 1 tour (la brûlure : 10 %, 2 tours) */
 COOL_FAIL=.25,          /* froid : 25 % de chances de rater son attaque au prochain tour */
 STACKS=3,EXP_BONUS=.35,
 XRAR={N:.6,R:.8,SR:1,SSR:1.3,UR:1.7,LR:2.2,SEC:2.5,Special:2.5};   /* mêmes coefficients d’EXP que js/core/levels.js */
const P=p=>Math.round(p*.6),pc=x=>Math.round(x*100),live=a=>a.filter(x=>x.hp>0),rnd=a=>a[Math.random()*a.length|0],
 AL=u=>u.side=="p"?B.P:B.E,FO=u=>u.side=="p"?B.E:B.P,who=x=>x.e+" "+x.n,lg=s=>{if(B)B.log.push(s)},
 isNami=u=>!!(u&&u.nmA&&!u.nmIl),shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

PS[PID]=["Navigatrice de l’orage","Chaque attaque d’un allié ajoute 1 nuage à l’ennemi touché. À "+STACKS+" nuages, un nuage d’orage se forme au-dessus de lui : les attaques de base de Nami ont alors "+pc(CLOUD_CHANCE)+" % de chances d’appliquer Chaleur et Froid. Le nuage disparaît après une attaque de Nami sur cet ennemi.<br>Toute l’équipe gagne +"+pc(EXP_BONUS)+" % d’EXP."];
const DS0="Inflige "+BASE_PCT+" % de l’attaque. "+pc(HEAT)+" % de chances d’appliquer Chaleur (−"+pc(HEAT_DMG)+" % des PV à la fin du tour) et "+pc(COOL)+" % d’appliquer Froid ("+pc(COOL_FAIL)+" % de chances que l’ennemi rate son prochain tour).<br>Si les deux s’activent : frappe un 2e ennemi et la foudre tombe sur la cible ("+COMBO_PCT+" % de l’attaque spéciale).",
 DS1="Inflige "+ADV_PCT+" % de l’attaque spéciale à 2 ennemis, avec "+pc(ADV_IMM)+" % de chances de les immobiliser 1 tour.",
 DS2="Nami crée 3 mirages et se mélange parmi eux : tous attaquent avec le coup de bâton. Si la vraie Nami n’est pas touchée avant son prochain tour, elle transperce un ennemi d’un éclair ("+FINAL_PCT+" % de l’attaque spéciale, "+pc(FINAL_STUN)+" % d’étourdir). Si elle est touchée, les mirages disparaissent et l’éclair est annulé.";

const _mk=mkU0;
mkU0=function(){const u=_mk.apply(this,arguments);
 if(u&&u.n==NAME&&u.mv){u.nmA=1;u.ps=[PID];
  /* stats adaptées au kit (en coefficients : bonus shiny, niveaux et étoiles restent appliqués) :
     ATQ relevée pour le coup de bâton, ATQ SPÉ la plus haute (cyclone, foudre, éclair), VIT pour poser Chaleur / Froid tôt. */
  /* +10 % sur toutes les stats : Nami conservait encore une base générique trop faible pour une carte N. */
  for(const [k,c] of Object.entries({mh:1.10,atk:22/14*1.10,spa:26/22*1.10,def:1.10,sdf:22/26*1.10,spd:64/56*1.10}))u[k]=Math.round(u[k]*c);
  u.mv[0]={k:0,t:"p",nm:"Coup de bâton",pw:P(BASE_PCT),nmS:1,vfx:"nmStick",pre:1,ds:DS0};
  u.mv[1]={k:1,t:"s",nm:"Cyclone tempo",pw:P(ADV_PCT),aoe:2,imm:ADV_IMM,cd:u.mv[1].cd,vfx:"nmTempo",pre:1,ds:DS1};
  u.mv[2]={k:2,t:"s",nm:"Fata Morgana",pw:P(FINAL_PCT),nmF:1,vfx:"nmFata",pre:1,ds:DS2}}
 return u};

/* ---------- Mirages ---------- */
const MIR=["imm","frz","brn","slt","slw","sdd","dfd","dft","jd","cur","rev","blk","sdb","spt","spb","shd","ch","need","mh","hp","nmHeat","nmCool","fx","va","atk","spa","def","sdf","spd"];
const mirages=u=>AL(u).filter(x=>x.nmIl===u&&x.hp>0);
function sync(){if(!B)return;for(const A of[B.P,B.E])for(const c of A){const u=c.nmIl;if(!u||c.hp<=0||u.hp<=0)continue;
  for(const k of MIR)c[k]=u[k];c.fbf=(u.fbf||[]).map(b=>({...b}));c.fst=u.fst?{...u.fst}:u.fst}}
function vanish(c){if(c.dead)return;c.hp=0;c.dead=1;c.rmv=1;c.fused=1;c.fx="💨"}
function dissolve(u){for(const c of mirages(u))vanish(c);u.artO=u.nmArt0}
function sweep(){if(!B)return;for(const A of[B.P,B.E])for(let i=A.length-1;i>=0;i--)if(A[i].nmIl&&A[i].hp<=0){if(B.info===A[i])B.info=null;A.splice(i,1)}}
/* les mirages n'ont pas de tour à eux */
if(typeof kzInit=="function"){const _ki=kzInit;
 kzInit=function(b){let o=b.order||[];
  Object.defineProperty(b,"order",{configurable:true,enumerable:true,get:()=>o,set:v=>{o=v.filter(x=>!x.nmIl)}});
  return _ki.apply(this,arguments)}}

/* ---------- Coups ---------- */
let got=null;                                        /* ennemis touchés pendant l'action en cours */
const _hit=hit;
hit=function(a,d,mv){
 if(d&&d.nmIl){if(a&&a.side!==d.side){vanish(d);lg("💨 C’était un mirage !")}hit.ab=0;hit.crit=0;hit.dg=0;return 0}
 const r=_hit.apply(this,arguments);
 try{if(a&&d&&a.side!==d.side&&!hit.dg){
  if(got)got.add(d);
  if(d.nmFM){d.nmFM=null;dissolve(d);lg("💥 "+who(d)+" (la vraie) est touchée : les mirages disparaissent, l’éclair est annulé")}}}
 catch(e){console.error("[nami] coup",e)}
 return r};
const _ko=ko;
ko=function(x){const r=_ko.apply(this,arguments);
 try{if(B&&x&&x.nmA&&!x.nmIl&&x.dead){x.nmFM=null;dissolve(x)}
  /* +35 % d'EXP à toute l'équipe (même calcul que js/core/levels.js) */
  if(B&&x&&x.side=="e"&&x.dead&&x.xpd&&!x.nmXp&&window.LEVELS&&B.P.some(z=>isNami(z)&&z.hp>0)){x.nmXp=1;
   const X=window.LEVELS,xp=Math.round((x.lei?X.CFG.lei:Math.round(X.CFG.kill*(XRAR[x.r]||1)*(x.boss?X.CFG.boss:1)))*EXP_BONUS),done=[];
   for(const p of B.P){if(p.hp<=0||p.isSh||p.owner||p.isCl||done.includes(p.n)||!POOL.some(c=>c.n==p.n)||!(S.col[p.n]>0||(S.sh&&S.sh[p.n]>0)))continue;done.push(p.n);X.lvAdd(p.n,xp)}
   if(done.length){lg("🍊 Nami : +"+xp+" EXP de plus pour chacun de tes alliés");save()}}}
 catch(e){console.error("[nami] ko",e)}
 return r};

/* coup de bâton (attaque de base) : renvoie ce que l'animation doit montrer */
function strike(u,t){
 const cloud=!!t.nmCloud,h=Math.random()<(cloud?CLOUD_CHANCE:HEAT),c=Math.random()<(cloud?CLOUD_CHANCE:COOL),
  o={t,h,c,combo:h&&c,t2:null},mv={k:0,t:"p",pw:P(BASE_PCT)};
 const one=x=>{const n=hit(u,x,mv);if(!hit.dg&&x.hp>0){if(h){x.nmHeat=1}if(c)x.nmCool=1}return n};
 let n=one(t),n2=0,bolt=0;
 if(o.combo){const l=t.side===u.side?[]:live(FO(u)).filter(x=>x!==t);if(l.length){o.t2=rnd(l);n2=one(o.t2)}
  if(t.hp>0)bolt=hit(u,t,{k:3,t:"s",pw:P(COMBO_PCT)})}
 lg(who(u)+" → Coup de bâton sur "+who(t)+" (−"+n+(h?" · ♨️ Chaleur":"")+(c?" · 🧊 Froid":"")+")"+(o.t2?" · 2e cible "+who(o.t2)+" (−"+n2+")":"")+(bolt?" · ⚡ foudre (−"+bolt+")":""));
 return o}
/* cible : la provocation d'abord, puis la cible choisie (même un allié si Nami est contrôlée par Ino), sinon un ennemi au hasard */
const aim=(u,t)=>tauntOf(u)||(t&&t.hp>0&&t!==u?t:rnd(live(FO(u))));

/* nuages : +1 par action d'un allié ; consommés par les attaques de Nami */
function clouds(u,set){
 if(!set.size)return;
 if(isNami(u)){for(const x of set)if(x.nmCloud){x.nmCloud=0;x.nmSt=0;lg("🌩️ Le nuage au-dessus de "+who(x)+" se dissipe")}return}
 if(!AL(u).some(z=>isNami(z)&&z.hp>0))return;
 for(const x of set){if(x.hp<=0||x.nmCloud||x.nmIl)continue;x.nmSt=(x.nmSt||0)+1;
  if(x.nmSt>=STACKS){x.nmCloud=1;lg("☁️ Un nuage d’orage se forme au-dessus de "+who(x))}}}

const _act=doAct;
doAct=function(u,k,t){
 const mv=u&&u.mv&&u.mv[k],prev=got,set=got=new Set();
 try{
  if(!mv||!isNami(u)||!(mv.nmS||mv.nmF))return _act.apply(this,arguments);
  B.la=null;t=aim(u,t);if(!t)return;
  if(mv.nmS){
   hit.bm=1+((B.nx&&B.nx[u.side])||0);if(B.nx)B.nx[u.side]=0;
   u.nmAnim=[strike(u,t)]}
  else{                                                    /* Fata Morgana */
   const A=AL(u);kzQ(u,2,t);u.ch=0;u.nmArt0=u.artO;
   const arts=shuffle([bacl(u),"namiM1","namiM2","namiM3"]);
   const group=[u];
   for(let i=0;i<3;i++){const c=Object.assign({},u,{mv:u.mv.map(m=>({...m})),ps:[...u.ps],nmIl:u,owner:u,nmFM:null,nmAnim:null,dfk:null});group.push(c)}
   group.forEach((x,i)=>x.artO=arts[i]);
   A.splice(A.indexOf(u),1,...shuffle(group.slice()));
   lg(who(u)+" → Fata Morgana : laquelle est la vraie ?");
   const list=[];for(let i=0;i<4;i++){const x=aim(u,t);if(!x)break;list.push(strike(u,x))}
   u.nmAnim=list;u.nmGroup=group;u.ch=0;
   u.nmFM={t,round:B.round}}
  if(u.blk)u.blk=0;B.la={u,mv};chkOver()}
 finally{got=prev;try{clouds(u,set);sync()}catch(e){console.error("[nami] nuages",e)}}};

/* ---------- Début de tour : éclair de Fata Morgana, Froid ---------- */
const _duo=duoCheck;
duoCheck=async function(b){
 sweep();const u=b&&b.cur;
 if(u&&u.hp>0&&u.nmFM){const f=u.nmFM;u.nmFM=null;dissolve(u);rb();await sl(450);if(B!==b)return;sweep();
  const t=aim(u,f.t);
  if(t){rb();try{await finalAnim(u,t)}catch(e){console.error("[nami] éclair",e)}if(B!==b)return;
   const set=got=new Set(),n=hit(u,t,{k:3,t:"s",pw:P(FINAL_PCT)});got=null;
   const st=!hit.dg&&t.hp>0&&Math.random()<FINAL_STUN;if(st)t.imm=Math.max(t.imm||0,1);
   lg("⚡ "+who(u)+" transperce "+who(t)+" (−"+n+(st?" · étourdi":"")+")");clouds(u,set);chkOver();rb();await sl(600);if(B!==b||b.over)return}}
 const r=await _duo.apply(this,arguments);
 if(B===b&&u&&u.hp>0&&u.nmCool){u.nmCool=0;
  if(!(u.imm>0)&&Math.random()<COOL_FAIL){u.fskip=1;u.fx="🧊";lg("🧊 "+who(u)+" est transi de froid et rate son attaque");rb();await sl(500)}}
 return r};
if(typeof av=="function"){const _av=av;av=function(u){return u&&(u.nmIl||u.fskip)?[]:_av.apply(this,arguments)}}

/* fin de tour : Chaleur */
const _tick=kzTick;
kzTick=function(){const r=_tick.apply(this,arguments);
 try{for(const u of[...B.P,...B.E])if(u.nmHeat){u.nmHeat=0;if(u.hp>0&&!u.nmIl){const d=Math.max(1,Math.round(u.mh*HEAT_DMG));u.hp-=d;u.fx="♨️−"+d;lg("♨️ "+who(u)+" souffre de la chaleur (−"+d+")");ko(u)}}
  sweep();sync()}catch(e){console.error("[nami] chaleur",e)}
 return r};

/* ---------- Affichage ---------- */
/* aucune surbrillance ne doit désigner la vraie Nami tant que les mirages sont là */
const _render=render;
render=function(){
 if(!B)return _render.apply(this,arguments);
 sync();const c=B.cur;
 if(c&&c.nmFM&&!B.res){B.cur=null;try{return _render.apply(this,arguments)}finally{B.cur=c}}
 return _render.apply(this,arguments)};
const _stfx=stfx;
stfx=function(x){let h=_stfx.apply(this,arguments);
 if(x.nmCloud)h+='<var class="nm-cl">🌩️</var>';else if(x.nmSt)h+='<var class="nm-st">☁️'+x.nmSt+'</var>';
 if(x.nmHeat)h+='<var class="nm-hc">♨️</var>';if(x.nmCool)h+='<var class="nm-hc c">🧊</var>';
 return h};
const _stx=stx;
stx=function(u){let h=_stx.apply(this,arguments);const m=[];
 if(u.nmCloud)m.push("🌩️ Nuage d’orage (les coups de Nami ont "+pc(CLOUD_CHANCE)+" % d’appliquer Chaleur et Froid)");else if(u.nmSt)m.push("☁️ Nuages : "+u.nmSt+"/"+STACKS);
 if(u.nmHeat)m.push("♨️ Chaleur : −"+pc(HEAT_DMG)+" % des PV à la fin du tour");
 if(u.nmCool)m.push("🧊 Froid : "+pc(COOL_FAIL)+" % de chances de rater son prochain tour");
 return m.length?h+m.map(s=>"<p>"+s+"</p>").join(""):h};
const css=document.createElement("style");
css.textContent=[1,2,3].map(i=>".namiM"+i+"{background-image:url(assets/images/namiM"+i+".webp)}").join("")+
 ".u var.nm-cl,.u var.nm-st,.u var.nm-hc{position:absolute;z-index:4;font-style:normal;pointer-events:none;text-shadow:0 1px 3px #000}"+
 ".u var.nm-cl{left:50%;top:-16px;transform:translateX(-50%);font-size:30px;animation:nmBob 1.6s ease-in-out infinite}"+
 ".u var.nm-st{left:50%;top:-8px;transform:translateX(-50%);font-size:11px;font-weight:900;color:#fff}"+
 ".u var.nm-hc{left:2px;top:38%;font-size:15px}.u var.nm-hc.c{left:auto;right:2px}"+
 "@keyframes nmBob{50%{margin-top:-4px}}";
document.head.appendChild(css);

/* =====================================================================
   Animations (canvas plein écran)
   ===================================================================== */
const TAU=Math.PI*2,cl=x=>Math.max(0,Math.min(1,x)),sm=x=>{x=cl(x);return x*x*(3-2*x)},lerp=(a,b,p)=>a+(b-a)*p,R=(a,b)=>a+Math.random()*(b-a);
function stage(dur,draw){
 const W=innerWidth,H=innerHeight,dpr=Math.min(window.devicePixelRatio||1,W<600?1.5:2),cv=document.createElement("canvas");
 cv.className="nami-fx";cv.width=W*dpr;cv.height=H*dpr;cv.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9400";
 document.body.appendChild(cv);const g=cv.getContext("2d"),t0=performance.now();
 return new Promise(res=>{const frame=now=>{const t=Math.max(0,(now-t0)/1000);
   if(t>=dur||!cv.isConnected){cv.remove();res();return}
   g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
   try{draw(g,t)}catch(e){console.error("[nami]",e);cv.remove();res();return}
   requestAnimationFrame(frame)};
  requestAnimationFrame(frame)})}
function staff(g,x,y,an,len){
 g.save();g.translate(x,y);g.rotate(an);g.lineCap="round";
 const bar=(w,c)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(-len/2,0);g.lineTo(len/2,0);g.stroke()};
 bar(8,"#14304a");bar(5,"#4fb8d4");
 for(const s of[-1,0,1]){g.fillStyle="#1d6a80";g.strokeStyle="#0d2a38";g.lineWidth=2;g.beginPath();g.arc(s*len/2,0,s?len*.075:len*.06,0,TAU);g.fill();g.stroke()}
 g.restore()}
/* traînée de bulles (rouge : chaleur) ou bleue (froid) le long de l'arc du bâton */
function trail(g,x,y,r,a0,a1,h,c){
 const n=16;
 for(let i=0;i<n;i++){const q=i/n,a=lerp(a0,a1,q),al=q*.95;
  const col=h&&c?(i%2?"255,70,50":"70,160,255"):h?"255,70,50":c?"70,160,255":"235,245,255";
  g.fillStyle="rgba("+col+","+al*(h||c?.85:.35)+")";g.strokeStyle="rgba(255,255,255,"+al*.7+")";g.lineWidth=1;
  for(let j=0;j<(h||c?3:1);j++){const rr=r*(.6+j*.22)+Math.sin(i*7+j*3)*4;g.beginPath();g.arc(x+Math.cos(a)*rr,y+Math.sin(a)*rr,2+q*(h||c?7:4)-j,0,TAU);g.fill();if(h||c)g.stroke()}}}
function bolt(g,x0,y0,x1,y1,al,w){
 if(al<=0)return;const pts=[[x0,y0]],n=9;
 for(let i=1;i<n;i++){const q=i/n;pts.push([lerp(x0,x1,q)+R(-16,16),lerp(y0,y1,q)+R(-8,8)])}pts.push([x1,y1]);
 g.save();g.globalAlpha=al;g.lineJoin="round";g.shadowColor="#ffe45a";g.shadowBlur=20;
 for(const[lw,c]of[[w,"#ffd92e"],[w*.4,"#fff"]]){g.strokeStyle=c;g.lineWidth=lw;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.stroke()}
 g.restore()}
function cloudShape(g,x,y,s,al){
 g.save();g.globalAlpha=al;g.fillStyle="#4a5573";g.shadowColor="#1d2238";g.shadowBlur=14;g.beginPath();
 for(const[dx,dy,r]of[[-.5,.05,.3],[-.18,-.14,.38],[.22,-.1,.34],[.52,.07,.27],[0,.1,.36]]){g.moveTo(x+dx*s+r*s,y+dy*s);g.arc(x+dx*s,y+dy*s,r*s,0,TAU)}
 g.fill();g.restore()}
const shakeEl=el=>{try{el&&nShake(el)}catch(e){}};
const whack=()=>{try{sfxThwack()}catch(e){}},thunder=()=>{try{noise(0,.6,.55);tone(90,0,.6,"sawtooth",.18,30)}catch(e){}};

/* une série de coups : chaque « from » est la carte qui frappe */
async function strikes(list,gap){
 const DUR=.62,END=(list.length-1)*gap+DUR+(list.some(s=>s.o.combo)?.75:.15);
 const data=list.map((s,i)=>{const F=ctr(s.from),e=uEl(s.o.t),e2=s.o.t2&&uEl(s.o.t2),T=e?ctr(e):null,T2=e2?ctr(e2):null;
  if(!T)return null;
  const dy=Math.sign(F.y-T.y)||1,at={x:T.x-F.x,y:T.y-F.y+dy*F.h*.55};
  setTimeout(()=>{try{s.from.style.zIndex=10;s.from.animate([{transform:"none"},{transform:"translate("+at.x+"px,"+at.y+"px) scale(1.08)",offset:.4},{transform:"translate("+at.x+"px,"+at.y+"px) scale(1.08)",offset:.75},{transform:"none"}],{duration:DUR*1000,easing:"ease-in-out"})}catch(x){}},i*gap*1000);
  return{s,T,T2,e,e2,t0:i*gap,side:dy}}).filter(Boolean);
 await stage(END,(g,t)=>{for(const d of data){const q=(t-d.t0)/DUR,o=d.s.o;
  if(q>.38&&q<1){const k=sm((q-.38)/.3),r=d.T.w*.75,base=d.side>0?Math.PI*.5:-Math.PI*.5,a0=base+Math.PI*.85,a=lerp(a0,base-Math.PI*.85,k),fade=1-sm((q-.75)/.25);
   const spots=[[d.T,d.e]].concat(d.T2?[[d.T2,d.e2]]:[]);
   for(const[T,el]of spots){g.save();g.globalAlpha=fade;trail(g,T.x,T.y,r,Math.min(a0,a+2.2),a,o.h,o.c);staff(g,T.x+Math.cos(a)*r*.5,T.y+Math.sin(a)*r*.5,a,r*1.5);g.restore()}
   if(!d.hit&&k>.55){d.hit=1;whack();spots.forEach(([T,el])=>shakeEl(el))}}
  if(o.combo){const b=t-d.t0-DUR*.85;if(b>0&&b<.75){const cy=d.T.y-d.T.h*.95;cloudShape(g,d.T.x,cy,d.T.w*.95,sm(b/.15)*(1-sm((b-.55)/.2)));
     if(b>.25){if(!d.th){d.th=1;thunder();shakeEl(d.e)}bolt(g,d.T.x,cy+d.T.w*.2,d.T.x,d.T.y+d.T.h*.2,1-sm((b-.4)/.3),9)}}}}});
 data.forEach(d=>{d.s.from.style.zIndex=""})}

NV.nmStick=async u=>{const a=uEl(u),l=u.nmAnim||[];if(a&&l.length)await strikes(l.map(o=>({from:a,o})),0)};

NV.nmFata=async u=>{const group=u.nmGroup||[],list=u.nmAnim||[];rb();
 const els=group.map(uEl).filter(Boolean);if(els.length<2)return;
 const C=els.map(ctr),mid={x:C.reduce((s,c)=>s+c.x,0)/C.length,y:C[0].y};
 /* les quatre cartes partent du même point et s'écartent : impossible de suivre la vraie */
 els.forEach((e,i)=>{const dx=mid.x-C[i].x,dy=mid.y-C[i].y;e.animate([{transform:"translate("+dx+"px,"+dy+"px)",filter:"blur(7px) brightness(1.9)",opacity:.5},{transform:"translate("+dx*.6+"px,"+dy+"px) skewX(9deg)",filter:"blur(5px) brightness(1.6)",opacity:.7,offset:.35},{transform:"none",filter:"none",opacity:1}],{duration:850,easing:"ease-in-out"})});
 try{tone(300,0,.8,"sine",.07,900)}catch(e){}
 await stage(.9,(g,t)=>{const al=Math.sin(cl(t/.9)*Math.PI);
  for(let i=0;i<9;i++){const y=mid.y+(i-4)*C[0].h*.15;g.strokeStyle="rgba(225,235,255,"+al*.55+")";g.lineWidth=3;g.beginPath();
   for(let x=-220;x<=220;x+=14){const px=mid.x+x,py=y+Math.sin(x*.05+t*14+i)*5;x==-220?g.moveTo(px,py):g.lineTo(px,py)}g.stroke()}});
 const order=els.slice().sort((a,b)=>ctr(a).x-ctr(b).x);
 await strikes(list.map((o,i)=>({from:order[i%order.length],o})),.34)};

/* tornade couchée : elle grandit de Nami vers l'ennemi */
NV.nmTempo=async(u,v)=>{const{a,A,ts}=nT(u,v);if(!a||!ts.length)return;
 const T=ts.map(ctr);
 try{a.animate([{transform:"none"},{transform:"rotate(-8deg) scale(1.1)",offset:.2},{transform:"rotate(8deg) scale(1.1)",offset:.5},{transform:"none"}],{duration:700});sfxSwing();noise(.2,1.2,.3);tone(140,.2,1.1,"sawtooth",.05,420)}catch(e){}
 let hitDone=0;
 await stage(1.75,(g,t)=>{
  if(t<.55){staff(g,A.x,A.y,t*26,A.w*1.15);g.strokeStyle="rgba(190,230,255,.7)";g.lineWidth=3;g.beginPath();g.arc(A.x,A.y,A.w*.6,t*26,t*26+4.2);g.stroke()}
  const grow=sm((t-.3)/.8),fade=1-sm((t-1.35)/.4);if(grow<=0)return;
  for(const Q of T){const dx=Q.x-A.x,dy=Q.y-A.y,L=Math.hypot(dx,dy)||1,an=Math.atan2(dy,dx),n=22;
   g.save();g.translate(A.x,A.y);g.rotate(an);
   for(let i=0;i<=n;i++){const q=i/n;if(q>grow)break;const rad=8+q*Q.w*.72,x=q*L,wob=Math.sin(t*14-i*.8)*q*9;
    for(let j=0;j<3;j++){const s=t*17+i*.55+j*2.1;g.globalAlpha=fade*(.75-j*.17);g.strokeStyle=["#ffffff","#a9dcff","#5fa8e8"][j];g.lineWidth=3.4-j*.7;
     g.beginPath();g.ellipse(x+j*4,wob,rad*.34,rad,.22,s,s+3.9);g.stroke()}
    g.globalAlpha=fade*.8;g.fillStyle="#eaf6ff";const s=t*19+i*1.9;g.beginPath();g.arc(x+Math.cos(s)*rad*.34,wob+Math.sin(s)*rad,2.2,0,TAU);g.fill()}
   g.restore()}
  if(!hitDone&&grow>=.98){hitDone=1;try{noise(0,.4,.45)}catch(e){}ts.forEach(e=>e.animate([{transform:"none"},{transform:"rotate(16deg) translate(6px,-9px)"},{transform:"rotate(-16deg) translate(-6px,-4px)"},{transform:"rotate(8deg)"},{transform:"none"}],{duration:560}))}})};

/* éclair au corps à corps */
async function finalAnim(u,t){const a=uEl(u),e=uEl(t);if(!a||!e)return;
 const A=ctr(a),T=ctr(e),dy=Math.sign(A.y-T.y)||1,at={x:T.x-A.x,y:T.y-A.y+dy*A.h*.6};
 a.style.zIndex=10;
 const mv=a.animate([{transform:"none",filter:"none"},{transform:"translate(0,"+dy*14+"px) scale(1.12)",filter:"drop-shadow(0 0 18px #ffe45a) brightness(1.3)",offset:.25},{transform:"translate("+at.x+"px,"+at.y+"px) scale(1.12)",filter:"drop-shadow(0 0 24px #ffe45a) brightness(1.4)",offset:.45},{transform:"translate("+at.x+"px,"+at.y+"px) scale(1.12)",filter:"drop-shadow(0 0 24px #ffe45a)",offset:.85},{transform:"none",filter:"none"}],{duration:1700,easing:"ease-in-out"});
 try{tone(500,0,.7,"square",.05,1600)}catch(x){}
 let done=0;
 await stage(1.7,(g,time)=>{
  if(time<.75){const c={x:A.x+at.x*sm((time-.42)/.34),y:A.y+at.y*sm((time-.42)/.34)};for(let i=0;i<4;i++)bolt(g,c.x+R(-A.w,A.w)*.7,c.y+R(-A.h,A.h)*.6,c.x,c.y,.8,3)}
  if(time>.76&&time<1.4){const k=(time-.76)/.64,P0={x:T.x,y:T.y+dy*A.h*.55},P1={x:T.x,y:T.y-dy*T.h*.9};
   if(!done){done=1;thunder();shakeEl(e);try{window.SXH&&SXH.flash("#fff3a0",.55)}catch(x){}}
   for(let i=0;i<3;i++)bolt(g,P0.x+R(-8,8),P0.y,P1.x+R(-30,30),P1.y,1-sm((k-.5)/.5),i?5:13);
   for(let i=0;i<10;i++){const an=i*TAU/10+time*3,r=T.w*(.4+k*.9);bolt(g,T.x,T.y,T.x+Math.cos(an)*r,T.y+Math.sin(an)*r,(1-k)*.9,3)}}});
 try{mv.cancel()}catch(x){}a.style.zIndex=""}
})();
