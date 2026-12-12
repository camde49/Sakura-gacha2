/* =====================================================================
   FRIEREN — correctifs et effets codés (chargé APRÈS frieren.js)
   - fin de tour : l'attaque de base de Frieren est une vraie action (animation + stack de Zoltraak)
   - la file d'actions de fin de tour est jouée AVANT le tour suivant (pluie, Height of the magic…)
   - Height of the magic : Frieren reste à 1 PV, l'animation se joue, puis elle meurt
   - Champ de fleur (Scharf) : buff sur elle seule ; les alliés en profitent via son passif
   - illustration de Denken en forme corps à corps
   - tous les effets qui utilisaient des GIF sont recodés (Zoltraak, continu, barrage,
     Judrajim, Vollzanbel, Zoltraak ultime, pluie, Height of the magic)
   ===================================================================== */
(function(){
const ALLY=u=>u.side=="p"?B.P:B.E, FOE=u=>u.side=="p"?B.E:B.P;
const live=a=>a.filter(x=>x.hp>0), rnd=a=>a[Math.random()*a.length|0];
const FRN=new Set(POOL.filter(c=>c.b==1).map(c=>c.n)), isFR=u=>FRN.has(u.n);
const queue=e=>{(B.fr=B.fr||[]).push(e)};
const lg=s=>B.log.push(s);
const P=pct=>Math.round(pct*.6);

/* ---------- Textes ---------- */
PS.frp[1]=PS.frp[1].replace("(sans stack)","(compte comme une attaque de base : 1 stack de Zoltraak)");
if(KITS.Scharf)KITS.Scharf.mv[1].ds="Un champ de fleur augmente de 50 % les dégâts de Scharf pendant 3 tours (ses alliés en profitent grâce à son passif)";

/* ---------- Styles ---------- */
const st=document.createElement("style");st.textContent=`
.carFDe2{background-image:url(data:image/webp;base64,__B64__)}
.nfx.frspark{border-radius:50%;background:radial-gradient(circle,#fff 0,var(--c,#ffd24a) 55%,transparent 72%)}
.nfx.frember{border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:radial-gradient(circle at 50% 70%,#fff3a0,#ff9a2f 55%,#e8321a)}
.nfx.frflame{border-radius:50% 50% 40% 40%/70% 70% 30% 30%;background:linear-gradient(0deg,#ffe27a,#ff9a2f 35%,#e8321a 70%,rgba(120,0,10,0));filter:blur(1.5px) drop-shadow(0 0 14px #ff5a1a)}
.nfx.frcloud{border-radius:50%;background:radial-gradient(ellipse,rgba(70,82,105,.95),rgba(42,52,72,.8) 55%,transparent 72%);filter:blur(14px)}
.nfx.frbeam{border-radius:999px}
.nfx.frmc{pointer-events:none}
canvas.frrainc{position:fixed;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:72}
`.replace("__B64__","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");
document.head.appendChild(st);

/* ---------- Illustration de Denken en forme corps à corps ---------- */
const _bacl=bacl;
bacl=function(x){return x.form=="cac"&&x.dfAnim?"carFDe2":_bacl(x)};

/* ---------- Pluie permanente (calque léger après l'animation) ---------- */
function rainOn(){if(document.getElementById("frrain"))return;const d=document.createElement("div");d.id="frrain";document.body.appendChild(d)}

/* ---------- Pluie : démarre ici (l'animation se joue tout de suite après l'incantation) ---------- */
function startRain(b,f){b.rain=4;b.rainDone=1;
 for(const k of live([...b.P,...b.E]))if(has(k,"kan")){k.ch=Math.min(k.need,k.ch+Math.round(k.need*.5));k.fx="🌧️"}
 lg(`🌧️ ${f.e} ${f.n} fait tomber la pluie pendant 4 tours ! (Kanne : ultime +50 % et attaque spéciale +50 %)`);
 queue({fn:()=>NV.frrain(f)})}

/* ---------- Fin de tour : attaque de base de Frieren = vraie action (animation + passif) ---------- */
const _tick=kzTick;
kzTick=function(){const b=B;
 const frs=[...b.P,...b.E].filter(u=>u.hp>0&&u.ps.includes("frp"));
 frs.forEach(u=>{u.ps=u.ps.map(p=>p=="frp"?"frp~":p)});          /* on neutralise l'ancien bloc de frieren.js */
 try{_tick()}finally{frs.forEach(u=>{u.ps=u.ps.map(p=>p=="frp~"?"frp":p)})}
 if(b.over)return;
 for(const u of frs){if(u.hp<=0||u.hpend)continue;const A=ALLY(u),E=FOE(u);
  if(A.filter(z=>z.hp>0&&z!==u&&isFR(z)).length>2&&E.some(x=>x.hp>0)){const x=rnd(live(E)),m=u.mv[0];
   queue({u,k:3,t:x,mvx:{...m,k:0,pw:Math.round(m.pw*.65),base:1},txt:`🌙 ${u.e} ${u.n} : fin de tour, attaque de base à 65 % sur ${x.e} ${x.n}`})}
  if(!b.rainDone&&b.round>=2&&A.some(z=>z.hp>0&&z.n=="Kanne"))startRain(b,u)}};

/* ---------- Actions : stack de Zoltraak de l'attaque de fin de tour, Champ de fleur sur Scharf seule ---------- */
const _doAct=doAct;
doAct=function(u,k,t){const mv=u.mv[k]||{};
 if(mv.base&&has(u,"frp"))u.zs=(u.zs||0)+1;                         /* l'attaque de base de fin de tour compte pour le passif */
 let keep=null;if(mv.fid=="field")keep=ALLY(u).filter(x=>x!==u).map(x=>({x,b:x.dgb,t:x.dgt,f:x.fx}));
 const r=_doAct(u,k,t);
 if(keep){keep.forEach(o=>{o.x.dgb=o.b;o.x.dgt=o.t;o.x.fx=o.f});
  for(let i=B.log.length-1;i>=Math.max(0,B.log.length-4);i--)if(B.log[i].includes("pour l’équipe, 3 tours"))B.log[i]=B.log[i].replace("pour l’équipe, 3 tours","pour Scharf, 3 tours")}
 return r};
/* alliés de Scharf : bonus de dégâts tant que le Champ de fleur est actif (passif) */
const _hit=hit;
hit=function(a,d,mv){
 if(mv&&mv.pw&&!has(a,"sch")&&ALLY(a).some(z=>z!==a&&z.hp>0&&has(z,"sch")&&z.fld>0))mv={...mv,pw:mv.pw*1.5};
 return _hit(a,d,mv)};
const _stx=stx;
stx=function(u){let h=_stx(u);const sc=has(u,"sch")?null:ALLY(u).find(z=>z.hp>0&&has(z,"sch")&&z.fld>0);if(!sc)return h;
 const H="<h4>⚠️ Malus actuels</h4>",i=h.indexOf(H);if(i<0)return h;
 const NO='<p class="hint" style="text-align:left">Aucun</p>';
 return h.slice(0,i).replace(NO,"")+`<p>🌸 Champ de fleur (passif de ${sc.n}) : dégâts +50 % (${sc.fld} tour${sc.fld>1?"s":""})</p>`+h.slice(i)};

/* ---------- Height of the magic : Frieren reste à 1 PV, l'animation se joue, puis elle meurt ---------- */
const _ko=ko;
/* fin forcée de « Height of the magic » : évite qu'une Frieren reste bloquée à 1 PV (combat impossible à gagner) */
function hmFinish(u){if(!u.hpend)return;u.hpend=0;u.hp=0;lg(`🌌 ${u.e} ${u.n} s’éteint.`);ko(u)}
const _chkO=chkOver;
chkOver=function(){const b=B;if(b&&!b.over)for(const u of[...b.P,...b.E])if(u.hpend&&(Date.now()-(u.hpts||0)>6000||!b.hmN)){try{hmFinish(u)}catch(e){console.error(e)}}
 return _chkO.apply(this,arguments)};
ko=function(u){const b=B;
 if(u.hpend){if(Date.now()-(u.hpts||0)>6000){hmFinish(u);return}if(u.hp<=0)u.hp=1;return}   /* en attente de l'animation (6 s max) */
 if(b&&u.hp<=0&&!u.dead&&has(u,"frp")&&u.ultu&&!u.hom&&!(u.gsv&&!u.gsu)&&b.lhD===u&&b.lhA&&b.lhA.hp>0&&b.lhA.side!=u.side){
  u.hom=1;const a=b.lhA,dmg=Math.max(1,b.lhHp-(u.hp+Math.round(u.shd||0))),r=Math.round(dmg*1.5);
  u.hp=1;u.hpend=1;u.hpts=Date.now();b.hmN=(b.hmN||0)+1;u.fx="🌌";
  lg(`🌌 ${u.e} ${u.n} encaisse un coup mortel et reste à 1 PV : « Height of the magic » !`);
  queue({fn:async()=>{const b2=B;if(!b2)return;try{if(u.dead||!u.hpend)return;
   try{await NV.frheight(u,"frheight",a,a.hp-r<=0)}catch(e){console.error(e)}
   if(B!==b2)return;
   a.hp-=r;a.fx="🌌−"+r;lg(`🌌 ${a.e} ${a.n} subit ${r} dégâts (150 % de ${dmg})`);
   if(a.hp<=0){a.erased=1;a.noRez=1;a.hp=0}
   ko(a);
   u.hpend=0;u.hp=0;lg(`🌌 ${u.e} ${u.n} s’éteint.`);ko(u);
   }finally{b2.hmN=Math.max(0,(b2.hmN||1)-1);if(u.hpend)hmFinish(u)}
   chkOver();rb();await sl(500)}});
  return}
 return _ko(u)};

/* ---------- Denken : l'illustration change avec la forme ---------- */
Object.assign(NV,{
 frdenform:async(d)=>{const e=uEl(d);if(!e)return;const T=ctr(e);nGlow(e,"#fff",900);nFlash("#fff",.5);nPop(T,"👊",64,900,-24);nRing(T,"#fff",3);tone(300,0,.6,"sine",.1,900);
  await sl(450);d.dfAnim=1;rb();await sl(450);rb()}});

/* ---------- Vider la file d'actions en attente avant chaque tour ---------- */
const _duo=duoCheck;
duoCheck=async function(b){if(B&&B.fr&&B.fr.length&&!B.over)await kzChain();return _duo(b)};
/* … et à la fin de chaque tour, avant de passer au suivant (pluie, attaque de base de Frieren…) */
try{const src=String(btRun),re=/kzTick\(\);\s*chkOver\(\)/;
 if(!re.test(src))throw new Error("motif introuvable");
 (0,eval)("btRun="+src.replace(re,"kzTick();await kzChain();if(B!==b)return;chkOver()"))}
catch(e){console.warn("[frieren-fx] btRun non modifié : la file de fin de tour sera jouée au prochain tour",e)}

/* =====================================================================
   EFFETS CODÉS (plus aucun GIF)
   ===================================================================== */
const TGT=(u,v)=>{const{a,A,ts}=nT(u,v);return{a,A,ts:ts.filter(Boolean)}};
const MC=(c1,c2)=>{let t="";for(let i=0;i<24;i++){const an=i*15*Math.PI/180,r2=i%3?90:94;t+=`<line x1="${(100+85*Math.cos(an)).toFixed(1)}" y1="${(100+85*Math.sin(an)).toFixed(1)}" x2="${(100+r2*Math.cos(an)).toFixed(1)}" y2="${(100+r2*Math.sin(an)).toFixed(1)}" stroke="${c2}" stroke-width="2"/>`}
 const tri=rot=>{let p="";for(let i=0;i<3;i++){const an=(rot+i*120-90)*Math.PI/180;p+=`${(100+66*Math.cos(an)).toFixed(1)},${(100+66*Math.sin(an)).toFixed(1)} `}return `<polygon points="${p}" stroke="${c1}" stroke-width="2"/>`};
 return `<svg viewBox="0 0 200 200" width="100%" height="100%" fill="none"><circle cx="100" cy="100" r="96" stroke="${c1}" stroke-width="3"/><circle cx="100" cy="100" r="84" stroke="${c1}" stroke-width="1.5"/>${t}${tri(0)}${tri(180)}<circle cx="100" cy="100" r="40" stroke="${c2}" stroke-width="2"/><circle cx="100" cy="100" r="9" fill="${c1}" fill-opacity=".7"/></svg>`};
function circle(T,size,c1,c2,ms,o){o=o||{};const e=nEl("frmc",T.x-size/2,T.y-size/2,size,size,`opacity:0;filter:drop-shadow(0 0 10px ${c1})`),sp=o.spin==null?220:o.spin;e.innerHTML=MC(c1,c2);
 return nA(e,[{transform:"scale(.15) rotate(0deg)",opacity:0},{transform:`scale(1) rotate(${sp*.25}deg)`,opacity:1,offset:.22},{transform:`scale(1) rotate(${sp*.85}deg)`,opacity:1,offset:o.hold||.8},{transform:`scale(1.25) rotate(${sp}deg)`,opacity:0}],{duration:ms,easing:"ease-out"}).then(()=>e.remove())}
function sparks(T,n,r,col){for(let i=0;i<n;i++){const an=Math.random()*Math.PI*2,d=r*(.4+Math.random()*.8),s=4+Math.random()*6,e=nEl("frspark",T.x-s/2,T.y-s/2,s,s,`--c:${col}`);
 nA(e,[{transform:"translate(0,0) scale(1)",opacity:1},{transform:`translate(${Math.cos(an)*d}px,${Math.sin(an)*d}px) scale(.3)`,opacity:0}],{duration:420+Math.random()*380,easing:"ease-out"}).then(()=>e.remove())}}
function impact(T,col,s){s=s||1;nRing(T,"#fff",2.6*s);nRing(T,col,3.6*s);sparks(T,Math.round(10*s),70*s,col);noise(0,.15,.2)}
function zbeam(A,T,o){o=o||{};const th=o.th||12,c1=o.c1||"#ffffff",c2=o.c2||"#ffd24a",ms=o.ms||520,
 h=nLine("frbeam",A,T,th*3.4),k=nLine("frbeam",A,T,th),g=h.g;
 h.e.style.background=`linear-gradient(90deg,${c2}00,${c2}cc 12%,${c2}cc 88%,${c2})`;h.e.style.filter=`blur(${Math.max(2,th*.45)}px)`;
 k.e.style.background=`linear-gradient(90deg,${c1}00,${c1} 10%,${c1} 90%,#fff)`;k.e.style.boxShadow=`0 0 ${th}px ${c2}`;
 const kf=[{transform:`rotate(${g}deg) scaleX(0) scaleY(.4)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1) scaleY(1)`,opacity:1,offset:.18},{transform:`rotate(${g}deg) scaleX(1) scaleY(1.08)`,opacity:1,offset:.6},{transform:`rotate(${g}deg) scaleX(1) scaleY(.1)`,opacity:0}];
 return Promise.all([nA(h.e,kf,{duration:ms}),nA(k.e,kf,{duration:ms})]).then(()=>{h.e.remove();k.e.remove()})}
function lightning(P0,T,col){const W=innerWidth,H=innerHeight,pts=[],n=9;
 for(let i=0;i<=n;i++){const t=i/n,j=i&&i<n;pts.push((P0.x+(T.x-P0.x)*t+(j?(Math.random()-.5)*70:0)).toFixed(0)+","+(P0.y+(T.y-P0.y)*t+(j?(Math.random()-.5)*34:0)).toFixed(0))}
 const mid=pts[5].split(","),br=`${mid[0]},${mid[1]} ${(+mid[0]+(Math.random()-.5)*160).toFixed(0)},${(+mid[1]+60+Math.random()*60).toFixed(0)}`;
 const e=nEl("frbolt",0,0,W,H,`filter:drop-shadow(0 0 8px ${col})`);
 e.innerHTML=`<svg width="100%" height="100%" viewBox="0 0 ${W} ${H}" fill="none" stroke-linejoin="round" stroke-linecap="round"><polyline points="${pts.join(" ")}" stroke="${col}" stroke-width="10" opacity=".35"/><polyline points="${pts.join(" ")}" stroke="#fff" stroke-width="3"/><polyline points="${br}" stroke="#fff" stroke-width="2" opacity=".8"/></svg>`;
 return nA(e,[{opacity:1},{opacity:.25,offset:.3},{opacity:1,offset:.5},{opacity:0}],{duration:300}).then(()=>e.remove())}
function rainBurst(ms){return new Promise(res=>{const c=document.createElement("canvas");c.className="frrainc";c.width=innerWidth;c.height=innerHeight;document.body.appendChild(c);
 const g=c.getContext("2d"),D=[];for(let i=0;i<170;i++)D.push({x:Math.random()*c.width*1.2-c.width*.1,y:Math.random()*c.height,l:14+Math.random()*22,v:900+Math.random()*700});
 const t0=performance.now();let last=t0;noise(0,ms/1000,.1);
 const step=now=>{const dt=Math.min(.05,(now-last)/1000),el=now-t0,a=Math.min(1,el/500)*Math.min(1,(ms-el)/600);last=now;
  g.clearRect(0,0,c.width,c.height);g.strokeStyle=`rgba(190,215,255,${(.6*Math.max(0,a)).toFixed(2)})`;g.lineWidth=1.4;g.beginPath();
  for(const d of D){d.y+=d.v*dt;d.x-=d.v*dt*.22;if(d.y>c.height){d.y=-d.l;d.x=Math.random()*c.width*1.2}g.moveTo(d.x,d.y);g.lineTo(d.x+d.l*.22,d.y-d.l)}
  g.stroke();if(el<ms)requestAnimationFrame(step);else{c.remove();res()}};
 requestAnimationFrame(step)})}

Object.assign(NV,{
 /* Zoltraak (Fern) : cercle magique, puis un trait de lumière */
 frzol:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]),P0={x:A.x,y:A.y-30};
  circle(P0,95,"#fff0b0","#ffffff",900,{hold:.6});tone(520,0,.4,"sine",.08,900);await sl(380);
  sfxSwing();await zbeam(P0,T,{th:11,ms:420});impact(T,"#ffe08a");nShake(ts[0]);sfxThwack();await sl(160)},
 /* Zoltraak continu : tirs en rafale sur chaque ennemi, deux salves */
 frzolc:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const P0={x:A.x,y:A.y-30};
  circle(P0,120,"#fff0b0","#ffffff",1700,{spin:360,hold:.8});tone(480,0,.4,"sine",.08,900);await sl(380);
  for(let r=0;r<2;r++){await Promise.all(ts.map(async(te,i)=>{await sl(i*110);const T=ctr(te);sfxSwing();await zbeam(P0,T,{th:8,ms:300});impact(T,"#ffe08a",.8);nShake(te);tone(700,0,.12,"triangle",.1,1200)}));await sl(120)}
  sfxThwack();await sl(180)},
 /* Barrage de Zoltraak : une dizaine de cercles tirent en même temps */
 frzolb:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]),cs=[];
  for(let i=0;i<10;i++){const an=(-160+i*(140/9))*Math.PI/180,r=120+(i%2)*35,Q={x:A.x+Math.cos(an)*r,y:A.y-20+Math.sin(an)*r*.8};cs.push(Q);circle(Q,64,"#fff0b0","#ffffff",1300,{spin:300,hold:.75});await sl(60)}
  tone(300,0,.9,"sawtooth",.07,900);await sl(500);sfxSwing();noise(0,.7,.3);
  await Promise.all(cs.map(async(Q,i)=>{await sl(i*25);return zbeam(Q,{x:T.x+(Math.random()*30-15),y:T.y+(Math.random()*30-15)},{th:9,ms:480})}));
  nFlash("#fff1b8",.5);impact(T,"#ffd24a",2);ts.forEach(nShake);sfxThwack();await sl(250)},
 /* Judrajim : foudre violette qui s'abat sur chaque ennemi */
 frjudra:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!ts.length)return;const P0=a?{x:A.x,y:A.y-30}:null;
  if(a){circle(P0,90,"#d6a8ff","#ffffff",900,{hold:.6});nGlow(a,"#b46bff",700)}tone(220,0,.8,"sawtooth",.08,900);await sl(550);noise(0,.6,.3);
  await Promise.all(ts.map(async(te,i)=>{await sl(i*140);const T=ctr(te);for(let f=0;f<3;f++){lightning({x:T.x+(Math.random()*80-40),y:0},T,"#c58cff");nFlash("#b9a0ff",.25);await sl(110)}impact(T,"#b46bff");nShake(te)}));
  sfxThwack();await sl(200)},
 /* Vollzanbel : cercle de feu puis colonne de flammes */
 frvoll:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!ts.length)return;const T=ctr(ts[0]);
  if(a){circle({x:A.x,y:A.y-30},90,"#ff9a6b","#ffd2a0",900,{hold:.6});nGlow(a,"#ff5a1a",700)}
  circle({x:T.x,y:T.y+26},170,"#ff5a1a","#ffd24a",1500,{hold:.8,spin:180});tone(150,0,1.2,"sawtooth",.09,420);await sl(650);
  nFlash("#7a0010",.5);noise(0,.8,.3);const h=Math.max(260,innerHeight*.5);
  [[150,0],[110,90],[70,170]].forEach(([w,dl])=>{const e=nEl("frflame",T.x-w/2,T.y+34-h,w,h,"transform-origin:50% 100%;opacity:0");
   nA(e,[{transform:"scaleY(0) scaleX(.6)",opacity:0},{transform:"scaleY(1) scaleX(1)",opacity:1,offset:.25},{transform:"scaleY(1.08) scaleX(.9) skewX(4deg)",opacity:1,offset:.5},{transform:"scaleY(.98) scaleX(1.05) skewX(-4deg)",opacity:1,offset:.75},{transform:"scaleY(1.2) scaleX(.5)",opacity:0}],{duration:1100,delay:dl,easing:"ease-out"}).then(()=>e.remove())});
  for(let i=0;i<22;i++){const s=5+Math.random()*7,x=T.x+(Math.random()*150-75),e=nEl("frember",x-s/2,T.y,s,s*1.3);
   nA(e,[{transform:"translateY(0) scale(1)",opacity:1},{transform:`translateY(${-120-Math.random()*190}px) translateX(${Math.random()*50-25}px) scale(.3)`,opacity:0}],{duration:800+Math.random()*600,delay:i*35,easing:"ease-out"}).then(()=>e.remove())}
  nShake(ts[0]);impact(T,"#ff7a1a",2);sfxThwack();await sl(1100)},
 /* Zoltraak ultime : grands cercles, charge, énorme rayon */
 frzolu:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]),P0={x:A.x,y:A.y-30};
  circle(P0,260,"#ffffff","#ffd24a",1700,{spin:300,hold:.85});circle(P0,150,"#ffd24a","#ffffff",1600,{spin:-260,hold:.85});
  for(let i=0;i<22;i++){const an=Math.random()*6.283,r=120+Math.random()*160,e=nEl("frspark",P0.x+Math.cos(an)*r-5,P0.y+Math.sin(an)*r-5,10,10,"--c:#ffe9a0;opacity:0");
   nA(e,[{transform:"translate(0,0)",opacity:0},{transform:"translate(0,0)",opacity:1,offset:.2},{transform:`translate(${-Math.cos(an)*r}px,${-Math.sin(an)*r}px) scale(.4)`,opacity:0}],{duration:900,delay:i*30,easing:"ease-in"}).then(()=>e.remove())}
  tone(120,0,1.2,"sawtooth",.1,500);await sl(1200);nFlash("#fff7d0",.4);sfxSwing();noise(0,.8,.3);
  await zbeam(P0,T,{th:34,ms:850});nFlash("#ffffff",.5);impact(T,"#ffd24a",3);ts.forEach(nShake);sfxThwack();await sl(300)},
 /* Pluie : incantation, nuages, averse */
 frrain:async(f)=>{const fe=uEl(f),A=fe?ctr(fe):{x:innerWidth/2,y:innerHeight*.6};
  if(fe)nGlow(fe,"#9fd0ff",1400);circle(A,150,"#9fd0ff","#e8f4ff",1500);tone(300,0,1.2,"sine",.08,700);
  const col=nEl("frbeam",A.x-6,0,12,A.y,"transform-origin:50% 100%;background:linear-gradient(0deg,#cfe8ff,rgba(160,200,255,0));filter:blur(2px);opacity:0");
  nA(col,[{transform:"scaleY(0)",opacity:.9},{transform:"scaleY(1)",opacity:.9,offset:.35},{transform:"scaleY(1)",opacity:0}],{duration:1100}).then(()=>col.remove());
  await sl(700);
  const dim=nEl("frmc",0,0,innerWidth,innerHeight,"opacity:0;background:linear-gradient(#0a1426,#1a2a44)");nA(dim,[{opacity:0},{opacity:.55,offset:.35},{opacity:.55,offset:.8},{opacity:0}],{duration:3000}).then(()=>dim.remove());
  const cl=[];for(let i=0;i<7;i++){const w=innerWidth*(.32+Math.random()*.3),h=110+Math.random()*60,e=nEl("frcloud",(i/6)*innerWidth-w/2,-h*.6,w,h,"opacity:0");cl.push(e);
   nA(e,[{transform:`translate(0,${-h}px)`,opacity:0},{transform:`translate(${(Math.random()-.5)*60}px,${h*.25}px)`,opacity:1,offset:.3},{transform:`translate(${(Math.random()-.5)*120}px,${h*.3}px)`,opacity:1,offset:.8},{transform:`translate(0,${-h*.5}px)`,opacity:0}],{duration:3000,delay:i*70}).then(()=>e.remove())}
  await sl(500);nFlash("#cfe0ff",.3);tone(70,0,.9,"sawtooth",.1,40);noise(0,.5,.25);
  await rainBurst(2200);rainOn();await sl(250)},
 /* Height of the magic : gigantesque sceau, onde de lumière renvoyée sur l'attaquant */
 frheight:async(u,v,a,dead)=>{const fe=uEl(u);if(!fe)return;const F=ctr(fe),ae=a&&uEl(a),T=ae?ctr(ae):{x:F.x,y:Math.max(60,F.y-260)};
  const dim=nEl("frmc",0,0,innerWidth,innerHeight,"opacity:0;background:radial-gradient(circle at 50% 50%,rgba(20,10,50,.5),rgba(0,0,0,.88))");nA(dim,[{opacity:0},{opacity:1}],{duration:500});
  nGlow(fe,"#fff6c0",1900);tone(110,0,1.8,"sine",.12,420);
  for(let i=0;i<26;i++){const an=Math.random()*6.283,r=170+Math.random()*190,e=nEl("frspark",F.x+Math.cos(an)*r-5,F.y+Math.sin(an)*r-5,10,10,"--c:#ffe9a0;opacity:0");
   nA(e,[{transform:"translate(0,0) scale(.6)",opacity:0},{transform:"translate(0,0) scale(1)",opacity:1,offset:.2},{transform:`translate(${-Math.cos(an)*r}px,${-Math.sin(an)*r}px) scale(.4)`,opacity:0}],{duration:900,delay:i*35,easing:"ease-in"}).then(()=>e.remove())}
  circle(F,300,"#ffe9a0","#ffffff",2100,{spin:240,hold:.85});circle(F,190,"#a8d8ff","#ffffff",1900,{spin:-300,hold:.85});
  await sl(1300);nFlash("#fff7d0",.5);sfxSwing();noise(0,.9,.35);tone(70,0,.9,"sawtooth",.16,900);
  await zbeam(F,T,{th:46,ms:900});
  nFlash("#ffffff",.6);nRing(T,"#fff",6);nRing(T,"#ffe08a",8);sparks(T,26,170,"#ffe08a");sfxThwack();
  if(ae){nShake(ae);if(dead)ae.animate([{transform:"none",opacity:1},{transform:`translate(${(Math.random()<.5?-1:1)*innerWidth*.7}px,-260px) rotate(720deg) scale(.4)`,opacity:0}],{duration:900,easing:"ease-in",fill:"forwards"})}
  await sl(600);nA(dim,[{opacity:1},{opacity:0}],{duration:500}).then(()=>dim.remove());
  fe.animate([{opacity:1,filter:"none"},{opacity:0,filter:"brightness(3)"}],{duration:700});await sl(500)}
});
})();
