/* =====================================================================
   BOOSTER PERMANENT — animations (dessinées en CSS / SVG, sans fichier image sauf Shenron)
   Chargé APRÈS permanent-kits.js (voir FILES dans accounts.js). Ne touche pas aux mécaniques.

   Chaque attaque a un identifiant « vfx » (ex. pDe0 = Dende, attaque 0) enregistré dans NV.
   Les animations « d’événement » (pièges, fusion, transformation, vœux, attaque jointe…) sont dans window.PFX.
   Pour changer une couleur : modifie les constantes YEL / PUR / GRN… ou la couleur passée à l’animation.
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||!window.SXH||!window.PERM)return;
const {E,go,gone,full,wait,who,els,foesOf,alliesOf,shakeScr,hitS,swS,snd,nz,flash,rot,dist,glow,bump,slash,orb,beam,burst,sparks,smoke,shock,ring,circle,pillar,plus,gather,glowDisc,dim,N,R,ctrs}=window.SXH;
const D2R=Math.PI/180,YEL="#ffe14a",PUR="#b45cff",GRN="#4cf08a",PNK="#ff7ad9",RED="#ff3b3b",ORG="#ff9a2e",DRK="#3a1646",CY="#7fe3ff";

/* ---------- CSS ---------- */
const st=document.createElement("style");
st.textContent=`
.pm-menu{position:fixed;inset:0;z-index:200;background:rgba(2,10,6,.84);display:flex;align-items:center;justify-content:center;padding:12px;overflow:auto}
.pm-box{width:min(460px,100%);background:linear-gradient(180deg,#0f2a14,#061208);border:2px solid #4cf08a;border-radius:16px;padding:14px;box-shadow:0 0 40px 6px rgba(76,240,138,.5);color:#fff}
.pm-box h3{margin:0 0 4px;text-align:center;font-size:20px;color:#c9ffd9;text-shadow:0 0 12px #4cf08a}
.pm-box p{margin:0 0 8px;text-align:center;font-size:12px;color:#a6e8bb}
.pm-w{display:flex;align-items:center;gap:10px;width:100%;margin:6px 0;padding:8px 10px;border-radius:10px;border:1px solid #2f9a58;background:#123a1d;color:#fff;text-align:left;cursor:pointer;flex-wrap:wrap}
.pm-w:disabled{opacity:.35;cursor:not-allowed}
.pm-w b{font-size:14px;flex:1 1 100%}.pm-w small{font-size:11px;color:#a6e8bb}
.pm-w .ca{flex:0 0 44px;height:44px;border-radius:8px;background-size:cover;background-position:center 15%;border:1px solid #4cf08a}
.pm-w .ca+b{flex:1;min-width:0}
.pm-ban{position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:75;pointer-events:none;font:800 22px/1.2 system-ui,sans-serif;letter-spacing:.04em;color:#fff;text-shadow:0 0 12px var(--c,#4cf08a),0 0 26px var(--c,#4cf08a),0 2px 0 #000;padding:6px 16px;white-space:nowrap;max-width:94vw;text-align:center}
.pm-st{position:absolute;left:3px;top:3px;z-index:4;pointer-events:none;font-style:normal;font-size:10px;line-height:1.3;background:#000b;color:#fff;border-radius:6px;padding:0 4px;white-space:nowrap}
.u.pm-dg{opacity:.62;box-shadow:0 0 0 2px #4cf08a,0 0 14px 3px rgba(76,240,138,.8)}
.u.pm-poi{box-shadow:0 0 0 2px #7cff3a,0 0 14px 3px rgba(120,255,60,.7)}
.u.pm-trf{box-shadow:0 0 0 2px #d9a0ff,0 0 20px 6px rgba(180,92,255,.95);animation:pmtr 1.1s ease-in-out infinite alternate}
@keyframes pmtr{to{box-shadow:0 0 0 2px #fff,0 0 30px 10px rgba(200,120,255,.95)}}
.u.pm-cl{opacity:.82;filter:saturate(.8)}
/* Vegeta protégé par Nappa : il recule d'un pas (propriété « translate », indépendante des transform des animations), n'est plus ciblable */
.u.pm-bk{transition:translate .45s ease-out,opacity .45s;opacity:.8;filter:saturate(.75)}
.cb-side.p .u.pm-bk{translate:0 10px}
.cb-side.e .u.pm-bk{translate:0 -10px}
.pm-hud{position:fixed;left:50%;top:9%;transform:translateX(-50%);z-index:76;display:flex;gap:4px;padding:6px 10px;border-radius:14px;background:rgba(10,20,50,.85);border:2px solid #ffb11f;box-shadow:0 0 18px #ffb11f;pointer-events:none}
.pm-trx{position:absolute;left:0;right:0;top:12%;text-align:center;font:900 clamp(26px,6vw,52px)/1 system-ui,sans-serif;color:#fff;font-style:italic;text-shadow:0 0 14px #ff5fc8,0 0 30px #ff5fc8,3px 3px 0 #8a1e6a;letter-spacing:.04em;pointer-events:none}
.pm-pan{position:absolute;overflow:hidden;border:3px solid #fff;box-shadow:0 0 30px 4px var(--c)}
.pm-pan .ca{position:absolute;inset:0;background-size:cover;background-position:center 12%}
`;
document.head.appendChild(st);

/* ---------- Outils spécifiques ---------- */
const hitFx=(T,col,n)=>{ring(T,col,2.2);burst(T,col,n||6,55);sparks(T,"#fff",3,26);hitS()};
const dashTo=(a,A,T,f,ms)=>{if(!a)return;a.style.zIndex=10;nDash(a,A,T,f,ms);setTimeout(()=>{a.style.zIndex=""},ms+60)};
const pop=(T,t,sz,ms,dy)=>{try{nPop(T,t,sz||44,ms||900,dy==null?-26:dy)}catch(e){}};
const banner=(txt,col)=>{const b=document.createElement("div");b.className="pm-ban";b.style.setProperty("--c",col||GRN);b.textContent=txt;document.body.appendChild(b);
 b.animate([{opacity:0,transform:"translateX(-50%) scale(.6)"},{opacity:1,transform:"translateX(-50%) scale(1)",offset:.15},{opacity:1,offset:.8},{opacity:0}],{duration:1500,fill:"forwards"}).finished.then(()=>b.remove(),()=>b.remove())};
const mid=(a)=>{const c=ctrs(a);if(!c.length)return{x:innerWidth/2,y:innerHeight/2};return{x:c.reduce((s,p)=>s+p.x,0)/c.length,y:c.reduce((s,p)=>s+p.y,0)/c.length}};
const el=u=>u&&uEl(u),pt=u=>{const e=el(u);return e?ctr(e):null};
/* boule du dragon (n étoiles) */
function DB(n,sz){const pos={1:[[0,0]],2:[[-13,0],[13,0]],3:[[-14,8],[14,8],[0,-14]],4:[[-14,-14],[14,-14],[-14,14],[14,14]],5:[[0,0],[-17,-17],[17,-17],[-17,17],[17,17]],6:[[-15,-18],[15,-18],[-20,0],[20,0],[-15,18],[15,18]],7:[[0,0],[-15,-18],[15,-18],[-21,0],[21,0],[-15,18],[15,18]]}[n]||[[0,0]];
 return`<svg viewBox="-50 -50 100 100" width="${sz}" height="${sz}" style="filter:drop-shadow(0 0 6px #ffb11f)"><defs><radialGradient id="pmdbg" cx=".35" cy=".3"><stop offset="0" stop-color="#fff3a0"/><stop offset=".5" stop-color="#ffb11f"/><stop offset="1" stop-color="#d36a00"/></radialGradient></defs><circle r="46" fill="url(#pmdbg)" stroke="#a24a00" stroke-width="3"/>${pos.map(p=>`<text x="${p[0]}" y="${p[1]+7}" font-size="${n>4?22:26}" text-anchor="middle" fill="#d11" font-family="system-ui">★</text>`).join("")}</svg>`}
function hud(n){const h=document.createElement("div");h.className="pm-hud";h.innerHTML=Array.from({length:7},(_,i)=>`<span style="opacity:${i<n?1:.22};filter:${i<n?"none":"grayscale(1)"}">${DB(i+1,30)}</span>`).join("");document.body.appendChild(h);
 h.animate([{opacity:0,transform:"translateX(-50%) translateY(-14px)"},{opacity:1,transform:"translateX(-50%)",offset:.12},{opacity:1,offset:.85},{opacity:0}],{duration:1700,fill:"forwards"}).finished.then(()=>h.remove(),()=>h.remove())}
const KUNAI=(col)=>`<svg viewBox="0 0 60 24" width="100%" height="100%" style="filter:drop-shadow(0 0 4px ${col||"#9cf"})"><path d="M0 12L18 6L52 11L60 12L52 13L18 18Z" fill="#cfd8e6" stroke="#fff" stroke-width="1"/><rect x="14" y="8" width="6" height="8" fill="#333"/><circle cx="10" cy="12" r="3.4" fill="none" stroke="#999" stroke-width="2"/></svg>`;
function kunai(A,T,ms,delay,off,col){const dx=T.x-A.x,dy=T.y-A.y,g=Math.atan2(dy,dx)/D2R,e=E("kn",A.x-22,A.y-9,44,18,"");e.innerHTML=KUNAI(col);
 return gone(e,[{transform:`translate(0,${off||0}px) rotate(${g}deg) scale(.6)`,opacity:0},{opacity:1,offset:.12},{transform:`translate(${dx}px,${dy+(off||0)}px) rotate(${g}deg) scale(1)`,opacity:1}],{duration:ms,delay:delay||0,easing:"ease-in"})}
const SWORD=`<svg viewBox="0 0 90 20" width="100%" height="100%" style="filter:drop-shadow(0 0 6px #fff)"><path d="M0 10L70 5L90 10L70 15Z" fill="#e8eef8" stroke="#fff" stroke-width="1"/><rect x="-6" y="3" width="6" height="14" fill="#7a4a1a"/></svg>`;
const CLAWS=(col)=>`<svg viewBox="0 0 100 60" width="100%" height="100%" preserveAspectRatio="none" style="filter:drop-shadow(0 0 6px ${col})"><path d="M0 8Q50 -4 100 12Q50 8 0 8Z M0 30Q50 18 100 34Q50 30 0 30Z M0 52Q50 40 100 56Q50 52 0 52Z" fill="#fff" stroke="${col}" stroke-width="1.4"/></svg>`;
const claw=(T,col,ang,len,ms,delay)=>{const e=E("cw",T.x-len/2,T.y-len*.3,len,len*.6,`transform:rotate(${ang}deg)`);e.innerHTML=CLAWS(col);
 return gone(e,[{clipPath:"inset(0 100% 0 0)",opacity:1},{clipPath:"inset(0 0 0 0)",opacity:1,offset:.45},{clipPath:"inset(0 0 0 100%)",opacity:.85}],{duration:ms||280,delay:delay||0,easing:"ease-out"})};
const SENZU=`<svg viewBox="0 0 40 40" width="100%" height="100%" style="filter:drop-shadow(0 0 8px #9f4)"><path d="M10 26C4 18 12 6 24 8C34 10 36 22 28 30C22 36 14 34 10 26Z" fill="#9ed43a" stroke="#4a8a10" stroke-width="2"/><path d="M13 18C16 12 22 11 26 13" stroke="#e8ff9a" stroke-width="2" fill="none"/></svg>`;
const SCROLL=`<svg viewBox="0 0 40 24" width="100%" height="100%" style="filter:drop-shadow(0 0 6px #f44)"><rect x="4" y="3" width="32" height="18" rx="3" fill="#f3e3b5" stroke="#8a5a20" stroke-width="1.6"/><rect x="0" y="1" width="6" height="22" rx="3" fill="#a5651e"/><rect x="34" y="1" width="6" height="22" rx="3" fill="#a5651e"/><path d="M12 8H28M12 12H28M12 16H24" stroke="#c0392b" stroke-width="1.6"/></svg>`;
const FIST=`<svg viewBox="0 0 120 120" width="100%" height="100%" style="filter:drop-shadow(0 0 18px #ff7ae0)"><path d="M20 70Q10 40 34 34Q40 18 58 22Q72 12 86 26Q108 28 104 56Q110 82 84 100Q62 112 40 100Q24 92 20 70Z" fill="#f6c9a2" stroke="#3a1a10" stroke-width="5"/><path d="M42 36V62M60 26V60M80 30V60" stroke="#3a1a10" stroke-width="4" fill="none"/><path d="M32 84Q60 96 94 80" stroke="#3a1a10" stroke-width="4" fill="none"/></svg>`;

/* ---------- Fabriques d’attaques ---------- */
const shot=(col,sz)=>async(u,v)=>{const{a,A,T}=who(u,v);if(!a||!T)return;bump(a,-12,0,260);glow(a,col,300);snd(500,.2,"triangle",.05,1100);await wait(170);orb(A,T,col,sz||24,340);await wait(330);hitFx(T,col);flash(col,.18);await wait(190)};
const dashHit=(col,n,fin)=>async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;dashTo(a,A,T,.58,420+n*110);swS();await wait(200);
 for(let i=0;i<n;i++){slash(T,R(-50,50),130,col,7,200);hitFx(T,col,3);bump(e0,10,-4,160);await wait(110)}
 if(fin){flash(col,.3);ring(T,col,3.2);burst(T,col,12,100);shakeScr(1);glow(e0,col,400)}await wait(240)};
const auraSelf=(col,txt,ms)=>async(u,v)=>{const{a,A}=who(u,v);if(!a)return;glow(a,col,ms||700);gather(A,col,12,70,ms||700);glowDisc(A,col,110,110,ms||700);pillar(A,col,70,150,ms||700);snd(300,.5,"sine",.06,700);if(txt)pop(A,txt,40,900);flash(col,.2);await wait(ms||700)};
const healFx=(col,big)=>async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!T)return;if(a&&A&&dist(A,T)>20){for(let i=0;i<(big?7:5);i++)orb(A,T,col,10,420,i*55,R(-26,26))}
 await wait(330);circle(T,col,big?180:130,big?900:700);glowDisc(T,col,120,140,800);plus(T,col,big?12:7,1);if(big)pillar(T,col,90,180,800);flash(col,big?.35:.2);glow(e0,col,700);snd(660,.5,"sine",.05,990);await wait(big?800:560)};
const salvo=(col,per,sz)=>async(u,v)=>{const{a,A,Ts}=who(u,v);if(!a||!Ts.length)return;glow(a,col,400);snd(420,.4,"sawtooth",.04,900);await wait(200);
 Ts.forEach((T,i)=>{for(let j=0;j<per;j++){orb(A,T,col,sz||16,300,j*85+i*40,(j-(per-1)/2)*26);setTimeout(()=>hitFx(T,col,4),300+j*85+i*40)}});await wait(320+per*85+Ts.length*40+200)};
const beamHit=(col,th,mouth)=>async(u,v)=>{const{a,A,Ts}=who(u,v);if(!a||!Ts.length)return;glow(a,col,500);gather(A,col,14,80,520,0,7);glowDisc(A,col,90,90,520);snd(160,.6,"sawtooth",.06,700);await wait(520);
 Ts.forEach(T=>{beam(A,T,col,th,420)});await wait(220);flash(col,.45);Ts.forEach(T=>{shock(T,col,260,560);burst(T,col,12,110);ring(T,col,3.4)});shakeScr(1.2);hitS();await wait(480)};

/* ========================= DENDE (vert) ========================= */
NV.pDe0=healFx(GRN,0);
NV.pDe1=async(u,v)=>{const{a,A}=who(u,v);if(!a)return;glow(a,GRN,800);a.animate([{opacity:1},{opacity:.35},{opacity:.5},{opacity:1}],{duration:900});gather(A,GRN,10,60,700);pop(A,"💨",44,900);snd(500,.4,"sine",.05,300);await wait(800)};
NV.pDe2=healFx(GRN,1);
/* ========================= NAIL (jaune / vert) ========================= */
NV.pNa0=shot(YEL,24);
NV.pNa1=auraSelf(GRN,"💚",800);
NV.pNa2=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;dashTo(a,A,T,.62,520);swS();await wait(250);slash(T,-10,150,"#fff",9,200);hitFx(T,YEL,8);flash("#fff",.3);bump(e0,22,-4,300);await wait(320)};
NV.pNa2b=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;bump(a,-16,0,380);gather(A,YEL,10,50,400,0,6);glowDisc(A,YEL,70,70,420);await wait(380);beam(A,T,YEL,16,380);await wait(240);flash(YEL,.4);shock(T,YEL,280,600);burst(T,YEL,16,120);ring(T,YEL,3.6);shakeScr(1.3);hitS();glow(e0,YEL,500);await wait(560)};
/* ========================= CUI (violet) ========================= */
NV.pCu0=shot(PUR,22);
NV.pCu1=salvo(PUR,3,16);
NV.pCu2=async(u,v)=>{const{a,Ts,us}=who(u,v);if(!Ts.length)return;const d=dim("rgba(30,0,50,.5)",.78,260);
 const f=full("");const sil=document.createElement("div");sil.style.cssText="left:50%;top:50%;width:min(420px,70vw);height:min(520px,70vh);transform:translate(-50%,-50%)";
 sil.innerHTML=`<svg viewBox="0 0 200 260" width="100%" height="100%" style="filter:drop-shadow(0 0 24px ${PUR}) drop-shadow(0 0 50px ${PUR})"><path d="M100 10L84 44L60 28L66 64L30 80L52 100L24 132L58 140L50 200L80 180L100 250L120 180L150 200L142 140L176 132L148 100L170 80L134 64L140 28L116 44Z" fill="#12051e" stroke="${PUR}" stroke-width="3"/><circle cx="82" cy="104" r="6" fill="#f33"/><circle cx="118" cy="104" r="6" fill="#f33"/></svg>`;
 f.appendChild(sil);sil.animate([{opacity:0,transform:"translate(-50%,-40%) scale(.4)"},{opacity:.95,transform:"translate(-50%,-50%) scale(1)"}],{duration:700,fill:"forwards",easing:"ease-out"});
 snd(90,1.1,"sawtooth",.1,60);nz(.8,.15);await wait(500);
 els(us.filter(x=>x!==u)).forEach(e=>{e.animate([{transform:"none"},{transform:"rotate(-14deg) scale(.94)"},{transform:"rotate(10deg) scale(.94)"},{transform:"rotate(-6deg)"},{transform:"none"}],{duration:1200})});
 Ts.forEach(T=>{circle(T,PUR,150,1100,{flat:1});pop(T,"⛓️",46,1100)});flash(PUR,.5);shakeScr(1.2);await wait(1050);f.animate([{opacity:1},{opacity:0}],{duration:300,fill:"forwards"});await wait(300);f.remove();await d.off(280)};
/* ========================= DODORIA (rose) ========================= */
NV.pDo0=dashHit(PNK,1,0);
NV.pDo1=async(u,v)=>{const{a,A}=who(u,v);if(!a)return;for(let i=0;i<3;i++)shock(A,YEL,100+i*60,700,i*140);
 for(let i=0;i<6;i++){const an=i*60*D2R,e=E("sc",A.x,A.y-1,150,2,`transform-origin:0 50%;background:linear-gradient(90deg,${YEL},transparent)`);gone(e,[{transform:`rotate(${an/D2R}deg) scaleX(0)`,opacity:1},{transform:`rotate(${an/D2R}deg) scaleX(1)`,opacity:0}],{duration:600,delay:i*40})}
 glow(a,YEL,600);await wait(450);flash(YEL,.25);pop(A,"🎯",40,700);await wait(300)};
NV.pDo2=beamHit(YEL,22);
/* ========================= ZARBON (vert / violet) ========================= */
NV.pZa0=dashHit("#9cf",1,1);
NV.pZa1=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;glow(a,PUR,400);await wait(160);
 for(let i=0;i<7;i++){const an=i/7*Math.PI*2,S={x:T.x+Math.cos(an)*170,y:T.y+Math.sin(an)*110};orb(S,T,PUR,16,360,i*60);setTimeout(()=>hitFx(T,PUR,3),360+i*60)}
 await wait(360+7*60+120);flash(PUR,.35);shock(T,PUR,260,500);glow(e0,PUR,400);await wait(300)};
NV.pZa2=beamHit(YEL,18);
/* ========================= SUPER ZARBON ========================= */
NV.pSz0=dashHit(PUR,1,1);
NV.pSz1=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;dashTo(a,A,T,.7,1500);swS();await wait(280);
 for(let i=0;i<3;i++){hitFx(T,PUR,4);flash("#fff",.15);bump(e0,12,-3,150);await wait(240)}
 await wait(120);flash(PUR,.5);shock(T,PUR,320,650);burst(T,PUR,18,140);ring(T,PUR,4);shakeScr(1.6);glow(e0,PUR,600);await wait(520)};
/* ---- Super Zarbon — « Tu vas mourir » ----
   1re partie (pSz2) : il fonce sur la carte, la rouste (5 coups), s’y accroche et s’envole avec elle en faisant le tour de l’écran
   (traînée violette), puis s’arrête en haut et fait apparaître son aura violette.
   2e partie (pSz2b = « l’explosion », les dégâts de zone) : il lance la carte au sol ; c’est la projection qui frappe (onde de choc sur tous les ennemis)
   pendant que lui vole encore, puis il redescend.
   « Caméra » : les deux cartes sont copiées (fantômes) et animées librement sur tout l’écran pendant que les vraies cartes sont masquées. */
let ZS=null;
function zsClean(){if(!ZS)return;const z=ZS;ZS=null;clearTimeout(z.to);try{z.d&&z.d.off&&z.d.off(250)}catch(x){}z.els.forEach(e=>{try{e.remove()}catch(x){}});z.us.forEach(x=>{const e=el(x);if(e)e.style.visibility=""})}
function zsHide(){if(!ZS)return;if(!B||B!==ZS.b){zsClean();return}ZS.us.forEach(x=>{const e=el(x);if(e)e.style.visibility="hidden"});
 const t=ZS.tu;if(t&&t.fx&&t.fx!==ZS.lfx&&ZS.ce&&ZS.ce.isConnected){ZS.lfx=t.fx;const r=ZS.ce.getBoundingClientRect();pop({x:r.left+r.width/2,y:r.top+r.height*.3},t.fx.split("\n")[0],34,1100,-30)}}
if(typeof render=="function"){const _r3=render;render=function(){const r=_r3.apply(this,arguments);try{zsHide()}catch(e){}return r}}
const ease=p=>p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2;
const tween=(ms,fn)=>new Promise(res=>{const t0=performance.now();const st=n=>{const p=Math.min(1,(n-t0)/ms);fn(p);p<1?requestAnimationFrame(st):res()};requestAnimationFrame(st)});
const lerp=(a,b,p)=>a+(b-a)*p;
function crm(P,p){const n=P.length-1,s=p*n,i=Math.min(n-1,Math.floor(s)),f=s-i,a=P[Math.max(i-1,0)],b=P[i],c=P[i+1],d=P[Math.min(i+2,n)];
 const f2=f*f,f3=f2*f,q=(k)=>.5*((2*b[k])+(-a[k]+c[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f2+(-a[k]+3*b[k]-3*c[k]+d[k])*f3);return{x:q("x"),y:q("y")}}
function ghost(u){const e=el(u);if(!e)return null;const r=e.getBoundingClientRect(),c=e.cloneNode(true);
 c.querySelectorAll(".fx").forEach(x=>x.remove());c.className=c.className.split(" ").filter(x=>!/^va-|^atk|^dkaura|^hit$/.test(x)).join(" ");
 c.style.cssText+=`;position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;translate:none;transform:none;z-index:9500;pointer-events:none;visibility:visible;opacity:1;will-change:transform`;
 (e.closest(".cbt")||document.body).appendChild(c);return{c,cx:r.left+r.width/2,cy:r.top+r.height/2,w:r.width,h:r.height}}
const put=(g,x,y,rot,sc)=>{g.c.style.transform=`translate(${x-g.cx}px,${y-g.cy}px) rotate(${rot||0}deg) scale(${sc||1})`};
const trail=(x,y,sz,col)=>{const e=E("pm-tr",x-sz/2,y-sz/2,sz,sz,`border-radius:50%;background:radial-gradient(circle,#fff 0,${col||PUR} 35%,rgba(120,40,200,0) 72%);mix-blend-mode:screen;z-index:9400`);gone(e,[{opacity:.95,transform:"scale(1)"},{opacity:0,transform:"scale(.3)"}],{duration:650,easing:"ease-out"})};
NV.pSz2=async(u,v)=>{const{a,A,T,e0,us}=who(u,v);if(!a||!T||!e0||!us[0])return;zsClean();
 const tu=us[0],gz=ghost(u),ge=ghost(tu);if(!gz||!ge){return}
 const z={b:B,u,tu,us:[u,tu],els:[gz.c,ge.c],gz,ge,A:{x:A.x,y:A.y},T:{x:T.x,y:T.y},lfx:null};z.to=setTimeout(zsClean,9000);ZS=z;
 a.style.visibility="hidden";e0.style.visibility="hidden";
 gz.c.style.filter=`drop-shadow(0 0 10px ${PUR})`;
 z.d=dim("rgba(20,0,40,.45)",.6,200);
 /* 1) il fonce sur la carte */
 const dxv=A.x-T.x,dyv=A.y-T.y,ln=Math.hypot(dxv,dyv)||1,nr={x:T.x+dxv/ln*ge.h*.5,y:T.y+dyv/ln*ge.h*.5};
 snd(220,.4,"sawtooth",.05,900);swS();
 await tween(340,p=>{const q=p*p;put(gz,lerp(A.x,nr.x,q),lerp(A.y,nr.y,q),-8*p,1+.1*p);if(p>.2)trail(gz.cx+(lerp(A.x,nr.x,q)-gz.cx),lerp(A.y,nr.y,q),26)});
 /* 2) plusieurs coups */
 for(let i=0;i<5;i++){const s=i%2?1:-1;slash(T,R(-50,50),140,PUR,7,200);hitFx(T,PUR,4);swS();
  await tween(95,p=>{const k=Math.sin(p*Math.PI);put(gz,lerp(nr.x,T.x,.35*k)+s*8*k,lerp(nr.y,T.y,.35*k),-8+s*6*k,1.1+.05*k);put(ge,T.x-s*10*k,T.y,s*-4*k,1)});
  if(i==4){flash("#fff",.3);shock(T,PUR,240,500)}}
 /* 3) il s’accroche */
 pop({x:T.x,y:T.y-ge.h*.5},"💢",44,700,-16);snd(140,.25,"square",.06,90);
 const hold=(x,y,p)=>{put(ge,x,y,0,1);put(gz,x,y-ge.h*.2,0,1.05)};
 await tween(180,p=>{put(gz,lerp(nr.x,T.x,p*.7),lerp(nr.y,T.y-ge.h*.2,p),0,1.1);put(ge,T.x,T.y,0,1)});
 /* 4) envol : tour de l’écran, traînée violette */
 const W=innerWidth,H=innerHeight,mx=ge.w*.62+6,my=ge.h*.78+8,cl=q=>({x:Math.max(mx,Math.min(W-mx,q.x)),y:Math.max(my,Math.min(H-ge.h*.6,q.y))}),pts=[{x:T.x,y:T.y},cl({x:W*.1,y:H*.7}),cl({x:W*.05,y:H*.4}),cl({x:W*.2,y:H*.14}),cl({x:W*.5,y:H*.12})];z.top={x:pts[4].x,y:pts[4].y};
 nz(1.6,.16);snd(180,1.6,"sawtooth",.05,1100);
 let k=0;await tween(1700,pp=>{const p=ease(pp),P=crm(pts,p),tg=crm(pts,Math.min(1,p+.02)),ang=Math.atan2(tg.y-P.y,tg.x-P.x)/D2R,tilt=Math.sin(pp*Math.PI*2)*18;
  put(ge,P.x,P.y,tilt+ang*.1,1-.12*Math.sin(pp*Math.PI));put(gz,P.x+Math.cos(ang*D2R)*4,P.y-ge.h*.2,tilt*.5,1.05);
  if(k++%2==0){trail(P.x,P.y,ge.w*.7);trail(P.x-Math.cos(ang*D2R)*ge.w*.35,P.y-Math.sin(ang*D2R)*ge.w*.35,ge.w*.5)}});
 /* 5) il s’arrête en haut, l’aura violette apparaît */
 const P=z.top;put(ge,P.x,P.y+ge.h*.3,0,1);put(gz,P.x,P.y-ge.h*.15,0,1.05);z.ge.y=P.y+ge.h*.3;z.gz.y=P.y-ge.h*.15;
 await wait(380);
 const ZP={x:P.x,y:P.y-ge.h*.15};glow(gz.c,PUR,900);gz.c.style.filter=`drop-shadow(0 0 22px ${PUR}) drop-shadow(0 0 44px ${PUR}) brightness(1.25)`;
 gather(ZP,PUR,18,150,800);glowDisc(ZP,PUR,170,170,900);pillar(ZP,PUR,110,220,900);ring(ZP,PUR,3);ring(ZP,"#fff",4.2);flash(PUR,.35);
 snd(90,.9,"sawtooth",.1,300);tween(700,p=>put(gz,ZP.x,ZP.y,0,1.05+.14*Math.sin(p*Math.PI)));
 await wait(850)};
NV.pSz2b=async(u,v)=>{const{Ts,us}=who(u,v);
 const z=ZS&&ZS.u===u&&ZS.b===B?ZS:null;
 if(!z){if(!Ts.length)return;flash(PUR,.7);Ts.forEach(T=>{shock(T,PUR,360,800);burst(T,PUR,18,150);ring(T,PUR,4.4);circle(T,PUR,230,700,{flat:1})});nz(.6,.2);shakeScr(2);hitS();await wait(850);return}
 const {ge,gz,T:T0}=z,P={x:z.top.x,y:z.top.y+ge.h*.3},ZP={x:z.top.x,y:z.top.y-ge.h*.15};
 /* 1) il lance la carte au sol : la projection est l’attaque */
 snd(300,.5,"sawtooth",.06,60);
 await tween(160,p=>put(gz,ZP.x,ZP.y-14*p,-10*p,1.19));
 nz(.5,.14);let k=0;
 await tween(360,p=>{const q=p*p,x=lerp(P.x,T0.x,q),y=lerp(P.y,T0.y,q);put(ge,x,y,540*q,1+.12*p);put(gz,ZP.x,ZP.y,-10*(1-p),1.19);if(k++%1==0)trail(x,y,ge.w*.6)});
 /* 2) impact au sol : onde de choc sur tous les ennemis, lui vole toujours */
 ge.c.remove();const eT=el(z.tu);if(eT)eT.style.visibility="";z.us=[u];
 flash(PUR,.75);shock(T0,PUR,380,850);circle(T0,PUR,250,800,{flat:1});ring(T0,PUR,4.6);ring(T0,"#fff",3.4);burst(T0,PUR,24,170);sparks(T0,"#fff",8,60);shakeScr(2.4);hitS();nz(.7,.26);snd(60,.8,"sine",.3,30);
 if(eT)glow(eT,PUR,700);
 Ts.forEach((T,i)=>{if(dist(T,T0)<30)return;orb(T0,T,PUR,22,300,i*40);setTimeout(()=>{shock(T,PUR,300,650);burst(T,PUR,16,120);ring(T,PUR,3.6);circle(T,PUR,200,600,{flat:1});hitS()},300+i*40)});
 await wait(900);
 /* 3) il redescend */
 const A0=z.A;await tween(420,p=>{const q=ease(p);put(gz,lerp(ZP.x,A0.x,q),lerp(ZP.y,A0.y,q),0,lerp(1.19,1,q))});
 zsClean();await wait(60)};
/* ========================= DODORIA ET ZARBON ========================= */
NV.pDz0=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;dashTo(a,A,T,.6,640);swS();await wait(220);hitFx(T,PNK,5);flash(PNK,.2);bump(e0,14,0,180);await wait(180);hitFx(T,GRN,5);flash(GRN,.2);bump(e0,-10,-6,180);await wait(260)};
NV.pDz1=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;dashTo(a,A,T,.68,1500);swS();await wait(260);for(let i=0;i<4;i++){hitFx(T,PNK,i==3?10:4);bump(e0,10,-4,150);if(i==3){flash(PNK,.5);shock(T,PNK,300,600)}await wait(i==3?60:240)}pop(T,"⛓️",44,900);await wait(420)};
NV.pDz2=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;glow(a,PNK,600);gather(A,PNK,10,70,500);gather(A,GRN,10,70,500);await wait(480);beam({x:A.x-14,y:A.y},T,PNK,16,420);beam({x:A.x+14,y:A.y},T,GRN,16,420);await wait(260);flash("#fff",.5);shock(T,PNK,320,700);shock(T,GRN,240,600,100);burst(T,PNK,14,130);burst(T,GRN,14,130);ring(T,"#fff",4);shakeScr(1.6);hitS();glow(a,"#fff",500);pop(A,"⚔️+25 %",36,900);await wait(560)};
/* ========================= BULMA (bleu / orange) ========================= */
NV.pBu0=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;dashTo(a,A,T,.5,380);swS();await wait(190);flash("#fff",.3);sparks(T,"#fff",4,24);hitFx(T,"#fff",4);bump(e0,10,0,160);await wait(200)};
NV.pBu1=async(u,v)=>{const{a,A}=who(u,v);if(!a)return;const r=E("rd",A.x-60,A.y-150,120,120,"border-radius:50%;background:radial-gradient(circle,#0b3a6a,#041a33);border:4px solid #7fe3ff;box-shadow:0 0 22px #4ac0ff");
 const sw=document.createElement("div");sw.style.cssText="position:absolute;inset:0;border-radius:50%;background:conic-gradient(from 0deg,rgba(127,227,255,.0),rgba(127,227,255,.7) 20%,rgba(127,227,255,0) 22%)";r.appendChild(sw);
 sw.animate([{transform:"rotate(0)"},{transform:"rotate(720deg)"}],{duration:1400,easing:"linear"});
 for(let i=0;i<5;i++){const d=document.createElement("i");d.style.cssText=`position:absolute;left:${20+Math.random()*70}%;top:${20+Math.random()*70}%;width:8px;height:8px;border-radius:50%;background:${ORG};box-shadow:0 0 8px ${ORG}`;r.appendChild(d);d.animate([{opacity:0},{opacity:1,offset:.5},{opacity:.6}],{duration:1400,delay:i*200,fill:"both"})}
 gone(r,[{opacity:0,transform:"scale(.4)"},{opacity:1,transform:"scale(1)",offset:.1},{opacity:1,offset:.9},{opacity:0}],{duration:1500});snd(900,1.3,"sine",.03,1400);await wait(1450);
 const n=(B.P.concat(B.E).find(x=>x===u)||u).dbn||1;hud(n);pop(A,"🐉",46,900);await wait(500)};
NV.pBu2=async(u,v)=>{const d=dim("rgba(0,10,30,.5)",.82,300),f=full(""),W=innerWidth,H=innerHeight;
 const balls=document.createElement("div");balls.style.cssText="left:50%;top:44%;width:0;height:0";f.appendChild(balls);
 for(let i=0;i<7;i++){const an=i/7*Math.PI*2,b=document.createElement("div");b.style.cssText=`position:absolute;left:-26px;top:-26px;width:52px;height:52px`;b.innerHTML=DB(i+1,52);balls.appendChild(b);
  b.animate([{transform:`translate(0,-${H*.4}px) scale(.3)`,opacity:0},{transform:`translate(${Math.cos(an)*90}px,${Math.sin(an)*60}px) scale(1)`,opacity:1}],{duration:700,delay:i*80,fill:"forwards",easing:"ease-out"})}
 snd(200,1.4,"sine",.07,900);await wait(1000);flash("#ffd34a",.5);
 for(let i=0;i<5;i++){const bo=E("bl",W*(.2+Math.random()*.6),H*(.1+Math.random()*.5),4,H*.35,`background:linear-gradient(180deg,#fff,#6af,transparent);filter:drop-shadow(0 0 10px #6af)`);gone(bo,[{opacity:0},{opacity:1,offset:.2},{opacity:0}],{duration:500,delay:i*120})}
 nz(.8,.14);await wait(700);flash("#4cf08a",.7);
 const sh=document.createElement("div");sh.style.cssText="left:50%;top:48%;width:min(98vw,820px);height:min(70vh,580px);transform:translate(-50%,-50%);background:url(assets/images/fx-shenron.webp) center/contain no-repeat;filter:drop-shadow(0 0 26px #4cf08a)";f.appendChild(sh);
 sh.animate([{opacity:0,transform:"translate(-50%,-50%) scale(.3) rotate(-12deg)"},{opacity:1,transform:"translate(-50%,-50%) scale(1) rotate(0)"}],{duration:900,fill:"forwards",easing:"cubic-bezier(.2,.9,.3,1)"});
 const eyes=document.createElement("div");eyes.style.cssText="left:50%;top:48%;width:20px;height:20px;border-radius:50%;background:#f22;box-shadow:0 0 30px 12px #f22;transform:translate(-50%,-50%)";f.appendChild(eyes);eyes.animate([{opacity:0},{opacity:0,offset:.6},{opacity:1}],{duration:1200,fill:"forwards"});
 snd(70,1.5,"sawtooth",.1,50);shakeScr(1.4);await wait(1500);f.animate([{opacity:1},{opacity:0}],{duration:350,fill:"forwards"});await wait(350);f.remove();await d.off(250)};
/* ========================= SOLDAT DE FREEZER ========================= */
NV.pSo0=shot(PUR,18);
NV.pSo1=async(u,v)=>{const{a,A}=who(u,v);if(!a)return;bump(a,0,-12,500);glow(a,PUR,800);gather(A,PUR,10,60,700);glowDisc(A,PUR,100,100,800);await wait(500);flash(PUR,.25);pop(A,"⚔️⬆️",40,900);await wait(350)};
NV.pSo2=dashHit(PUR,4,0);
NV.pSo2b=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;bump(a,-18,0,500);await wait(200);for(let i=0;i<6;i++){orb({x:A.x+R(-14,14),y:A.y+R(-14,14)},T,PUR,13,220,i*80);setTimeout(()=>hitFx(T,PUR,3),220+i*80)}await wait(220+6*80+180);flash(PUR,.3);glow(e0,PUR,300)};
/* ========================= SAIBAMEN (vert acide) ========================= */
NV.pSa0=shot(GRN,18);
NV.pSa1=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;bump(a,0,-10,400);await wait(220);orb(A,T,"#8cff3a",22,380);await wait(370);hitFx(T,"#8cff3a",8);smoke(T,"rgba(120,255,60,.7)",8,50,900,0,26);glow(e0,"#8cff3a",800);await wait(300)};
NV.pSa2=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;
 /* il fonce sur la carte, s’y accroche, brille de plus en plus fort, puis explose (explosion de couleur normale : orange / jaune / blanc) */
 const h=e0?ctr(e0).h:110,to={x:T.x,y:T.y+h*.3},dx=to.x-A.x,dy=to.y-A.y;a.style.zIndex=10;swS();snd(260,.4,"sawtooth",.05,800);
 await a.animate([{transform:"none"},{transform:`translate(${dx}px,${dy}px) scale(.82)`}],{duration:520,easing:"cubic-bezier(.5,0,.9,.5)",fill:"forwards"}).finished.catch(()=>{});
 hitFx(T,YEL,4);bump(e0,0,10,200);pop({x:T.x,y:T.y-h*.3},"😈",40,700,-14);snd(150,.2,"square",.07,90);
 const P={x:to.x,y:to.y},MS=1700;let k=0;
 tween(MS,p=>{const q=p*p,pu=Math.sin(p*p*70)*.5+.5,sc=.82+.1*q+.07*pu*q;
  a.style.scale=String(sc/.82);a.style.rotate=(Math.sin(p*90)*5*q)+"deg";
  a.style.filter=`brightness(${1+q*2.8}) saturate(${1-q*.6}) drop-shadow(0 0 ${6+q*34}px #fff) drop-shadow(0 0 ${q*50}px ${YEL})`;
  if(k++%6==0&&p>.3){sparks(P,"#fff",2+(q*4|0),20+q*50)}});
 snd(300,MS/1000,"sine",.05,2400);
 glowDisc(P,"#fff",90,90,MS-100);gather(P,YEL,14,90,MS-200,0,7);
 await wait(MS-250);glowDisc(P,YEL,140,150,260);await wait(250);
 flash("#fff",.9);a.style.opacity="0";
 shock(T,ORG,380,800);shock(T,YEL,260,600);burst(T,ORG,26,170);burst(T,YEL,14,120);ring(T,"#fff",4.8);ring(T,ORG,4);circle(T,YEL,190,700,{flat:1});smoke(T,"rgba(70,60,60,.75)",12,110,1000);nz(.8,.28);snd(70,.9,"sine",.3,28);shakeScr(2.2);hitS();if(e0)glow(e0,ORG,600);await wait(800)};
/* ========================= CHAOZU (jaune / violet) ========================= */
NV.pCh0=shot(YEL,22);
NV.pCh1=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;bump(a,0,-10,500);glow(a,PUR,700);await wait(260);circle(T,PUR,150,1000,{flat:1});
 if(e0)e0.animate([{transform:"none"},{transform:"translateY(-18px)"},{transform:"translateY(-6px)"},{transform:"translateY(-18px)"},{transform:"none"}],{duration:1000});
 for(let i=0;i<8;i++)gather(T,PUR,2,50,800,i*60,6);pop(T,"⛓️",44,900);await wait(850)};
NV.pCh2=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;bump(a,-10,0,400);glowDisc({x:A.x,y:A.y-30},YEL,26,26,400);gather({x:A.x,y:A.y-30},YEL,6,30,300,0,5);await wait(300);beam(A,T,YEL,8,200);await wait(130);flash(YEL,.35);hitFx(T,YEL,8);shock(T,YEL,200,400);glow(e0,YEL,400);pop(A,"⚡+20 %",34,900);glow(a,YEL,600);await wait(450)};
/* ========================= YAJIROBE ========================= */
NV.pYa0=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;dashTo(a,A,T,.58,420);swS();await wait(200);slash(T,-8,200,"#fff",12,260);slash(T,-8,200,CY,6,300,40);hitFx(T,"#fff",5);bump(e0,12,0,200);await wait(300)};
NV.pYa1=async(u,v)=>{const{a,A,Ts}=who(u,v);if(!a)return;const s=E("sw",A.x-40,A.y-16,90,22,"");s.innerHTML=SWORD;gone(s,[{opacity:0,transform:"translateX(-30px)"},{opacity:1,transform:"translateX(0)",offset:.3},{opacity:1,offset:.7},{opacity:0}],{duration:600});
 glow(a,"#fff",600);await wait(400);alliesOf(u).forEach(x=>{const e=el(x);if(!e)return;const T=ctr(e);orb(A,T,"#fff6a0",12,360,0,0);setTimeout(()=>{glow(e,"#fff6a0",600);pop(T,"💨+",34,800)},360)});await wait(900)};
NV.pYa2=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;dashTo(a,A,T,.5,500);const s=E("sz",A.x-16,A.y-16,32,32,"");s.innerHTML=SENZU;
 gone(s,[{opacity:0,transform:"translate(0,0) scale(.5)"},{opacity:1,transform:`translate(${(T.x-A.x)*.5}px,${(T.y-A.y)*.5-30}px) scale(1.2) rotate(120deg)`,offset:.6},{opacity:1,transform:`translate(${T.x-A.x}px,${T.y-A.y}px) scale(.8) rotate(240deg)`}],{duration:700});
 await wait(720);flash("#fff",.3);glow(e0,GRN,900);glowDisc(T,GRN,140,160,900);plus(T,GRN,12,1);pillar(T,GRN,90,170,800);circle(T,GRN,170,800);await wait(850)};
/* ========================= FISHBONE (sombre / rouge) ========================= */
NV.pFi0=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;dashTo(a,A,T,.58,600);swS();await wait(220);for(let i=0;i<3;i++){claw(T,"#fff",-20+i*20,150,260);hitFx(T,RED,3);bump(e0,8,-3,140);await wait(130)}
 for(let i=0;i<4;i++)gather({x:T.x,y:T.y-20},RED,2,40,700,i*80,5);await wait(400)};
NV.pFi1=async(u,v)=>{const{a,A,Ts}=who(u,v);if(!a)return;glow(a,DRK,600);glowDisc(A,"#1a0620",120,120,700);snd(110,.8,"sawtooth",.08,60);await wait(480);
 for(let i=0;i<3;i++)shock(A,"#7a2cc0",Math.min(innerWidth,900)+i*80,900,i*140);flash("#3a0a50",.5);shakeScr(1);await wait(300);
 Ts.forEach(T=>{burst(T,"#7a2cc0",8,60);pop(T,"⬇️🛡️",34,900)});await wait(700)};
NV.pFi2=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;dashTo(a,A,T,.62,500);swS();await wait(180);for(let i=0;i<4;i++){claw(T,"#fff",R(-40,40),130,200);hitFx(T,RED,3);bump(e0,8,-3,120);await wait(120)}
 bump(a,-22,0,300);await wait(280);dashTo(a,A,T,.7,360);await wait(180);flash(RED,.5);claw(T,RED,-26,300,420);shock(T,RED,280,600);burst(T,RED,16,120);shakeScr(1.4);glow(e0,RED,900);await wait(520)};
/* ========================= HARUNO SAKURA (rose) ========================= */
NV.pSk0=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;bump(a,16,0,300);await wait(150);kunai(A,T,300);await wait(300);flash("#fff",.2);hitFx(T,"#cfe",4);slash(T,-30,100,"#fff",5,180);bump(e0,8,0,150);await wait(220)};
NV.pSk1=async(u,v)=>{const{a,A}=who(u,v);if(!a)return;smoke({x:A.x-70,y:A.y},"rgba(240,240,240,.9)",10,40,800,0,44);smoke({x:A.x+70,y:A.y},"rgba(240,240,240,.9)",10,40,800,0,44);snd(300,.4,"triangle",.05,100);nz(.4,.1);await wait(850)};
NV.pSk2=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;
 /* une carte Sakura holographique grise, géante, apparaît, met un énorme coup de poing à la cible, puis se dissout en effets violets */
 const g=ghost(u);if(!g){return}
 const W=innerWidth,H=innerHeight,sc0=Math.min(3,Math.max(1.8,H*.42/g.h)),hs=g.h*sc0;
 g.c.style.filter="grayscale(1) contrast(1.15) brightness(1.3) drop-shadow(0 0 18px #dfe6ff) drop-shadow(0 0 40px #9fb0ff)";g.c.style.opacity="0";g.c.style.zIndex="9500";
 const sl=document.createElement("div");sl.style.cssText="position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:repeating-linear-gradient(0deg,rgba(190,205,255,.28) 0 2px,transparent 2px 5px),linear-gradient(180deg,rgba(210,220,255,.35),rgba(150,165,255,.1));mix-blend-mode:screen";g.c.appendChild(sl);
 const side=T.x>W/2?-1:1,S0={x:Math.max(g.w*sc0*.55,Math.min(W-g.w*sc0*.55,T.x+side*g.w*sc0*.85)),y:Math.max(hs*.55,Math.min(H-hs*.5,T.y-hs*.15))};
 glow(a,PNK,500);gather(A,PUR,10,60,500);snd(500,.6,"sine",.05,1500);nz(.4,.08);
 /* apparition (scintillement d’hologramme) */
 await tween(520,p=>{const fl=Math.random()<.35?.2:1;g.c.style.opacity=String(Math.min(.8,p*1.1)*fl);put(g,S0.x+(Math.random()-.5)*10*(1-p),S0.y,0,sc0*(.8+.2*ease(p)))});
 pop({x:S0.x,y:S0.y-hs*.5},"👊",46,700,-14);
 /* recul puis énorme coup de poing */
 const back={x:S0.x-side*40,y:S0.y+10};
 await tween(240,p=>{put(g,lerp(S0.x,back.x,p),lerp(S0.y,back.y,p),-side*6*p,sc0*(1-.04*p));g.c.style.opacity=String(.8+.05*p)});
 const fst=document.createElement("div");fst.style.cssText="position:fixed;left:0;top:0;width:min(46vw,300px);height:min(46vw,300px);z-index:9600;pointer-events:none;opacity:0;filter:grayscale(1) brightness(1.3) drop-shadow(0 0 20px #bfc9ff)";fst.innerHTML=FIST;document.body.appendChild(fst);
 const fs=parseFloat(getComputedStyle(fst).width)||200,dest={x:T.x,y:T.y};
 swS();snd(120,.3,"sawtooth",.08,40);
 await tween(210,p=>{const q=p*p,x=lerp(back.x,T.x-side*g.w*sc0*.1,q),y=lerp(back.y,T.y,q);put(g,x,y,side*10*p,sc0*(.96+.14*q));g.c.style.opacity=".85";
  fst.style.opacity=String(Math.min(1,p*3));fst.style.transform=`translate(${lerp(back.x,T.x,q)-fs/2}px,${lerp(back.y,T.y,q)-fs/2}px) scale(${.5+.9*q}) rotate(${side*-20}deg)`;
  if(p>.2)trail(lerp(back.x,T.x,q),lerp(back.y,T.y,q),70,"#cfd8ff")});
 flash("#fff",.55);shock(T,"#e8a0ff",420,850);ring(T,"#fff",4.6);ring(T,PUR,4);burst(T,"#fff",14,150);shakeScr(2.4);hitS();nz(.6,.25);snd(55,.7,"sine",.35,30);
 if(e0)e0.animate([{transform:"none"},{transform:`translate(${side*-40}px,-50px) rotate(${side*-10}deg) scale(.96)`,offset:.3},{transform:"none"}],{duration:800,easing:"ease-out"});
 fst.animate([{opacity:1},{opacity:1,offset:.3},{opacity:0}],{duration:420,fill:"forwards"}).finished.then(()=>fst.remove(),()=>fst.remove());
 await wait(260);
 /* disparition en effets violets */
 const C={x:g.cx+(parseFloat((g.c.style.transform.match(/translate\(([-\d.]+)px/)||[])[1])||0),y:T.y};
 flash(PUR,.5);burst(T,PUR,24,170);burst(C,PUR,22,150);ring(T,PUR,4.4);shock(T,PUR,300,700,80);smoke(T,"rgba(150,90,230,.7)",8,80,900);smoke(C,"rgba(150,90,230,.55)",8,90,900);pillar(C,PUR,120,hs,700);nz(.6,.18);
 for(let i=0;i<12;i++)gather(C,"#d9a0ff",1,110,700,i*30,6);
 g.c.animate([{opacity:.72,filter:g.c.style.filter},{opacity:.5,filter:"grayscale(0) hue-rotate(250deg) brightness(1.8) blur(2px) drop-shadow(0 0 30px #b45cff)",offset:.4},{opacity:0,filter:"grayscale(0) hue-rotate(250deg) brightness(2.4) blur(14px) drop-shadow(0 0 50px #b45cff)"}],{duration:720,fill:"forwards",easing:"ease-in"}).finished.catch(()=>{});
 await wait(780);g.c.remove()};
/* ========================= INO (violet / rose) ========================= */
NV.pIn0=dashHit(PNK,1,0);
NV.pIn1=async(u,v)=>{const{a,A}=who(u,v);if(!a)return;bump(a,0,-12,500);await wait(250);const T={x:innerWidth/2,y:innerHeight/2};circle(T,PUR,90,800,{flat:1});pop(T,"🪤",40,900);await wait(500)};
NV.pIn2=async(u,v)=>{const{a,A,Ts}=who(u,v);if(!a||!Ts.length)return;dashTo(a,A,mid(Ts),.45,600);glow(a,PNK,800);
 for(let i=0;i<N(26);i++){const p=E("pt",A.x+R(-60,60),A.y+R(-40,40),12,16,`border-radius:70% 0 70% 0;background:${i%2?PUR:PNK};filter:drop-shadow(0 0 4px ${PNK})`);gone(p,[{opacity:0,transform:"translate(0,0) rotate(0)"},{opacity:1,offset:.2},{opacity:0,transform:`translate(${R(-80,80)}px,${-R(40,120)}px) rotate(300deg)`}],{duration:R(700,1100),delay:i*20})}
 await wait(700);Ts.forEach(T=>{for(let i=0;i<N(14);i++){const p=E("pt",A.x,A.y,12,16,`border-radius:70% 0 70% 0;background:${i%2?PUR:PNK}`);gone(p,[{opacity:1,transform:"translate(0,0)"},{opacity:1,transform:`translate(${T.x-A.x+R(-30,30)}px,${T.y-A.y+R(-30,30)}px) rotate(420deg)`}],{duration:520,delay:i*25,easing:"ease-in"})}});
 await wait(780);flash(PNK,.5);Ts.forEach(T=>{shock(T,PNK,300,700);burst(T,PUR,18,140);ring(T,PNK,4)});shakeScr(1.3);hitS();await wait(600)};
/* ========================= TENTEN ========================= */
NV.pTe0=async(u,v)=>{const{a,A,Ts}=who(u,v);if(!a||!Ts.length)return;bump(a,-10,0,300);await wait(200);Ts.forEach((T,i)=>{kunai(A,T,300,i*90,(i-1)*14);setTimeout(()=>{flash("#fff",.12);hitFx(T,"#cfe",3)},300+i*90)});await wait(300+Ts.length*90+200)};
NV.pTe1=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;dashTo(a,A,T,.6,600);swS();await wait(220);for(let i=0;i<4;i++){slash(T,R(-60,60),150,"#fff",7,180);hitFx(T,"#fff",3);bump(e0,8,-3,130);await wait(130)}await wait(120)};
NV.pTe1b=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;bump(a,-16,0,500);for(let i=0;i<8;i++){kunai({x:A.x+R(-40,40),y:A.y+R(-50,50)},T,320,i*60)}
 for(let i=0;i<8;i++)setTimeout(()=>hitFx(T,"#cfe",2),320+i*60);await wait(320+8*60+200)};
NV.pTe2=async(u,v)=>{const{a,A,Ts}=who(u,v);if(!a||!Ts.length)return;dashTo(a,A,{x:innerWidth/2,y:(A.y+mid(Ts).y)/2},.6,500);smoke(A,"rgba(255,255,255,.85)",10,60,800,0,46);await wait(450);
 const sc=E("sc",A.x-60,A.y-110,120,70,"");sc.innerHTML=SCROLL;gone(sc,[{opacity:0,transform:"scale(.2)"},{opacity:1,transform:"scale(1)",offset:.25},{opacity:1,offset:.7},{opacity:0}],{duration:1100});
 const ws=[];for(let i=0;i<N(18);i++){const an=i/18*Math.PI*2,w=E("w",A.x-18,A.y-70,36,12,"");w.innerHTML=i%3?KUNAI("#9cf"):SWORD;ws.push([w,an])}
 ws.forEach(([w,an])=>w.animate([{transform:`translate(0,0) scale(.3) rotate(${an}rad)`,opacity:0},{transform:`translate(${Math.cos(an)*60}px,${Math.sin(an)*40}px) rotate(${an+3}rad)`,opacity:1}],{duration:500,fill:"forwards"}));
 await wait(700);ws.forEach(([w,an],i)=>{const T=Ts[i%Ts.length],dx=T.x-A.x+R(-30,30),dy=T.y-A.y+R(-30,30);w.animate([{transform:`translate(${Math.cos(an)*60}px,${Math.sin(an)*40}px) rotate(${an}rad)`},{transform:`translate(${dx}px,${dy}px) rotate(${Math.atan2(dy,dx)}rad)`,opacity:1}],{duration:380,delay:i*25,fill:"forwards",easing:"ease-in"}).finished.then(()=>{hitFx({x:A.x+dx,y:A.y+dy},"#fff",2);setTimeout(()=>w.remove(),300)}).catch(()=>{})});
 await wait(380+18*25+100);flash("#fff",.5);Ts.forEach(T=>{shock(T,"#cdb",340,800);smoke(T,"rgba(200,180,150,.8)",10,80,1000,0,50)});nz(.6,.2);shakeScr(1.8);hitS();await wait(900)};

/* ========================= Événements (PFX) ========================= */
window.PFX={
 trap:async(u,t)=>{const T=pt(u);if(!T)return;pop(T,{rope:"🪢",scroll:"📜",kunai:"🗡️"}[t]||"🪤",36,900);await wait(380)},
 scroll:async(o,x)=>{const A=pt(o),T=pt(x);if(!A||!T)return;const e=E("sc",T.x-30,T.y-60,60,36,"");e.innerHTML=SCROLL;gone(e,[{opacity:0,transform:"scale(.3)"},{opacity:1,transform:"scale(1)",offset:.3},{opacity:1,offset:.6},{opacity:0}],{duration:700});
  await wait(450);glow(el(x),RED,300);flash(ORG,.5);shock(T,ORG,300,600);burst(T,ORG,18,120);burst(T,RED,10,90);ring(T,ORG,3.6);shakeScr(1.2);hitS();await wait(520)},
 kunaiTrap:async(o,x)=>{const T=pt(x);if(!T)return;kunai({x:innerWidth/2,y:innerHeight/2},T,420);await wait(430);flash("#fff",.2);hitFx(T,"#cfe",5);slash(T,-30,100,"#fff",5,180);await wait(220)},
 ropeHit:async(o,att)=>{const T=pt(att);if(!T)return;const l=E("rp",T.x-110,T.y,220,4,"background:#8a5a28;box-shadow:0 0 6px #000;border-radius:3px");gone(l,[{transform:"scaleX(0)",opacity:1},{transform:"scaleX(1)",opacity:1,offset:.4},{transform:"scaleX(.4)",opacity:1,offset:.7},{opacity:0}],{duration:800});
  const e=el(att);e&&e.animate([{transform:"none"},{transform:"translateY(-14px)"},{transform:"none"}],{duration:420,delay:300});await wait(420);pop(T,"⛓️",46,900);await wait(400)},
 inoBoom:async(o,att)=>{const T=pt(att);if(!T)return;circle(T,PUR,90,420,{flat:1});await wait(260);flash(PNK,.4);shock(T,PNK,260,500);burst(T,PUR,14,100);hitS();await wait(320)},
 spawn:async(o,units)=>{for(const x of units){const e=el(x),T=pt(x);if(!T)continue;smoke(T,"rgba(120,60,180,.8)",10,50,900,0,46);if(e){e.animate([{transform:`translateX(${x.side=="p"?-400:400}px)`,opacity:0},{transform:"none",opacity:1}],{duration:650,easing:"ease-out"});glow(e,PUR,800)}}snd(200,.5,"sine",.05,500);await wait(800)},
 cloneIn:async(u)=>{const A=pt(u);if(!A)return;for(const x of AL2(u)){const e=el(x);if(x.clo===u&&e){e.animate([{opacity:0,transform:"scale(.4)"},{opacity:1,transform:"none"}],{duration:500});const T=ctr(e);smoke(T,"rgba(240,240,240,.9)",8,40,700,0,40)}}await wait(550)},
 intercept:async(c,d)=>{const e=el(c);e&&e.animate([{transform:"none"},{transform:"translateY(-26px) scale(1.1)"},{transform:"none"}],{duration:360});const T=pt(c);T&&smoke(T,"rgba(240,240,240,.9)",6,34,600,0,34);await wait(300)},
 fuse:async(F)=>{const e=el(F),T=pt(F);if(!T)return;const d=dim("rgba(20,0,30,.4)",.6,200);snd(200,.8,"sawtooth",.07,900);circle(T,PNK,210,1000,{flat:1});circle(T,GRN,170,1000,{flat:1,delay:100});gather(T,PNK,12,140,700);gather(T,GRN,12,140,700);
  if(e)e.animate([{transform:"scale(.2) rotate(-180deg)",opacity:0},{transform:"scale(1.15) rotate(0)",opacity:1,offset:.7},{transform:"none"}],{duration:1000,easing:"ease-out"});await wait(800);flash("#fff",.6);shock(T,PNK,360,700);burst(T,PNK,16,140);burst(T,GRN,16,140);ring(T,"#fff",4.2);shakeScr(1.6);pop(T,"💥",52,900);await wait(500);await d.off(260)},
 transform:async(u)=>{const e=el(u),T=pt(u);if(!T)return;const d=dim("rgba(30,0,50,.4)",.55,200);glow(e,PUR,1400);glowDisc(T,PUR,200,240,1300);gather(T,PUR,16,130,900);snd(160,1.2,"sawtooth",.08,700);
  for(let i=0;i<5;i++){const b=E("bl",T.x+R(-60,60),T.y-110,3,200,`background:linear-gradient(180deg,#fff,${PUR},transparent);filter:drop-shadow(0 0 8px ${PUR})`);gone(b,[{opacity:0},{opacity:1,offset:.3},{opacity:0}],{duration:420,delay:i*150})}
  if(e)e.animate([{transform:"none",filter:"none"},{transform:"scale(1.08) skewX(6deg)",filter:"hue-rotate(90deg) saturate(2)",offset:.4},{transform:"scale(.95) skewX(-6deg)",offset:.7},{transform:"none"}],{duration:1100});await wait(1000);
  flash(PUR,.6);shock(T,PUR,340,700);burst(T,PUR,16,130);ring(T,PUR,4);pop(T,"+35 %",40,1000);shakeScr(1.3);await wait(700);await d.off(240)},
 /* Attaque jointe : la vidéo est jouée en plein écran, avec une transition avant et après (assets/video/attaque-jointe.mp4) */
 joint:async(S,Nr,Sa,X)=>{
  /* intro façon Duo explosif : les 3 cartes s’illuminent, bandeau avec les 3 persos, transition, puis la vidéo */
  try{const b0=B,us=[S,Nr,Sa].filter(Boolean);us.forEach(x=>{x.duoAn=1});rb();sfx("ult");await wait(900);if(B!==b0)return;us.forEach(x=>{x.duoAn=2});rb();await wait(500);us.forEach(x=>{x.duoAn=0});rb();
   if(typeof ultIntro=="function"&&S&&Nr&&Sa){await ultIntro(S,{nm:"Attaque jointe"},Nr,Sa);if(B!==b0)return}
   if(typeof duoTrans=="function"){duoTrans();await wait(480)}}catch(e){console.error(e)}
  const W=document.createElement("div");W.style.cssText="position:fixed;inset:0;z-index:99998;background:#000;display:flex;align-items:center;justify-content:center;overflow:hidden;opacity:0";
  const v=document.createElement("video");v.src="assets/video/attaque-jointe.mp4";v.playsInline=true;v.preload="auto";v.style.cssText="width:100%;height:100%;object-fit:contain;background:#000";
  W.appendChild(v);
  /* transition : balayage rose + flash */
  const tr=(inn)=>{const t=document.createElement("div");t.style.cssText="position:fixed;inset:0;z-index:99999;pointer-events:none;background:linear-gradient(115deg,#ff5fc8 0,#ffa63a 50%,#5a8bff 100%)";document.body.appendChild(t);
   const k=inn?[{clipPath:"polygon(0 0,0 0,-30% 100%,-30% 100%)"},{clipPath:"polygon(0 0,130% 0,100% 100%,-30% 100%)",offset:.55},{clipPath:"polygon(130% 0,130% 0,130% 100%,130% 100%)"}]:[{clipPath:"polygon(0 0,0 0,-30% 100%,-30% 100%)"},{clipPath:"polygon(0 0,130% 0,100% 100%,-30% 100%)",offset:.5},{clipPath:"polygon(130% 0,130% 0,130% 100%,130% 100%)"}];
   return t.animate(k,{duration:700,easing:"ease-in-out"}).finished.catch(()=>{}).then(()=>t.remove())};
  let end;const done=new Promise(r=>end=r);
  v.addEventListener("ended",()=>end());v.addEventListener("error",()=>end());
  setTimeout(()=>end(),25000);   /* sécurité */
  try{snd(500,.3,"triangle",.07,1200)}catch(e){}
  const t1=tr(true);await wait(330);document.body.appendChild(W);W.style.opacity=1;
  /* mobile : lecture lancée d’abord (sinon le navigateur la bloque après le changement d’orientation), puis plein écran + paysage */
  let rotated=false,wasFs=false,ok=true;
  const tryPlay=async()=>{try{await v.play();return true}catch(e){try{v.muted=true;await v.play();return true}catch(e2){return false}}};
  ok=await tryPlay();
  const lim=(pr,ms)=>Promise.race([Promise.resolve(pr).catch(()=>{}),wait(ms)]);
  try{if(!document.fullscreenElement&&document.documentElement.requestFullscreen){await lim(document.documentElement.requestFullscreen(),800);wasFs=!!document.fullscreenElement}}catch(e){}
  try{if(screen.orientation&&screen.orientation.lock)await lim(screen.orientation.lock("landscape"),800)}catch(e){}
  await wait(250);
  const fit=()=>{if(innerHeight>innerWidth&&!rotated){rotated=true;W.style.cssText+=";inset:auto;left:0;top:0;width:100vh;height:100vw;transform-origin:0 0;transform:translateX(100vw) rotate(90deg)"}
   else if(innerWidth>=innerHeight&&rotated){rotated=false;W.style.transform="none";W.style.inset="0";W.style.left=W.style.top="0";W.style.width=W.style.height="100%"}
   if(v.paused&&!v.ended)v.play().catch(()=>{})};
  fit();addEventListener("resize",fit);addEventListener("orientationchange",fit);
  /* si la lecture est toujours bloquée : bouton « toucher pour lancer » */
  if(!ok||v.paused){await wait(300);if(v.paused&&!v.ended){const b=document.createElement("button");b.textContent="▶ Toucher pour lancer l’attaque jointe";b.style.cssText="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);padding:16px 22px;font:700 18px system-ui;border-radius:14px;border:0;background:#ff5fc8;color:#fff;z-index:2";W.appendChild(b);
   await new Promise(r=>{b.onclick=async()=>{b.remove();ok=await tryPlay();r()};setTimeout(r,8000)});if(v.paused&&!v.ended){ok=false}else ok=true}}
  if(!ok)end();
  await t1;await done;
  const t2=tr(false);await wait(330);try{v.pause()}catch(e){}W.remove();removeEventListener("resize",fit);removeEventListener("orientationchange",fit);try{screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock()}catch(e){}try{if(wasFs&&document.fullscreenElement)await document.exitFullscreen()}catch(e){}await t2;try{if(typeof duoImpact=="function")await duoImpact()}catch(e){}await wait(80)},
 wish:async(u,i,t)=>{const U=pt(u);const names={1:"Ressuscite mon camarade !",2:"Rends mon camarade plus puissant !",3:"Je veux survivre !",4:"Je veux progresser plus vite !",5:"Je veux la richesse !",6:"Redonne-lui tout son ki !"};
  banner(names[i],"#ffd34a");flash("#ffd34a",.4);snd(660,.6,"sine",.06,1320);
  if(i==1&&t){const T=pt(t);if(T){pillar(T,"#ffd34a",100,200,900);circle(T,"#ffd34a",190,900);plus(T,"#ffd34a",12,1)}}
  else if(i==2&&t){const T=pt(t);if(T){glowDisc(T,RED,130,150,900);gather(T,RED,14,100,800);pop(T,"⬆️",50,900)}}
  else if(i==3){alliesOf(u).forEach(x=>{const T=pt(x);if(T){circle(T,CY,150,900,{flat:1});glowDisc(T,CY,110,130,900)}})}
  else if(i==4){const T={x:innerWidth/2,y:innerHeight*.3};pop(T,"⭐ EXP ×3",58,1200)}
  else if(i==5){const T={x:innerWidth/2,y:innerHeight*.3};pop(T,"💎 ×2",58,1200)}
  else if(i==6&&t){const T=pt(t);if(T){for(let k=0;k<5;k++){const b=E("bl",T.x+R(-40,40),T.y-120,3,160,`background:linear-gradient(180deg,#fff,#ff0,transparent);filter:drop-shadow(0 0 8px #ff0)`);gone(b,[{opacity:0},{opacity:1,offset:.3},{opacity:0}],{duration:400,delay:k*90})}glowDisc(T,YEL,130,150,900);pop(T,"⚡",50,900)}}
  await wait(1100)},
 shenronEnd:async()=>{flash("#ffd34a",.5);await wait(200)},
 possess:async(d,x)=>{const A=pt(d),T=pt(x);if(!A||!T)return;glow(el(d),PUR,700);pop(A,"👻",44,800);await wait(350);for(let i=0;i<6;i++)orb(A,T,PUR,12,500,i*50,R(-30,30));await wait(600);circle(T,PUR,150,900,{flat:1});const e=el(x);e&&e.animate([{opacity:1,filter:"none"},{opacity:.55,filter:"hue-rotate(60deg) saturate(2)"},{opacity:.55,filter:"hue-rotate(60deg) saturate(2)",offset:.8},{opacity:1,filter:"none"}],{duration:1400});pop(T,"🌼",44,900);await wait(1000)},
 absorb:async(n,pc)=>{const A=pt(n),T=pt(pc);if(!T)return;if(A)for(let i=0;i<10;i++)orb(A,T,GRN,10,600,i*50,R(-30,30));await wait(650);glow(el(pc),GRN,800);flash(GRN,.5);shock(T,GRN,280,700);burst(T,GRN,16,120);pop(T,"+75 %",44,1000);await wait(700)},
 ctl1:async(u,x)=>{const T=pt(x);if(!T)return;circle(T,PUR,150,900,{flat:1});pop(T,"⛓️",44,900);await wait(700)},
 ball:async(u)=>{const T=pt(u);if(!T)return;const n=u.dbn||1,b=E("db",T.x-16,T.y-70,32,32,"");b.innerHTML=DB(Math.min(7,n),32);gone(b,[{opacity:0,transform:"translateY(20px) scale(.4)"},{opacity:1,transform:"translateY(0) scale(1)",offset:.4},{opacity:1,transform:"translateY(-10px)",offset:.7},{opacity:0,transform:`translate(${innerWidth/2-T.x}px,${innerHeight*.09-T.y}px) scale(.8)`}],{duration:1100});
  glow(el(u),"#ffb11f",700);snd(880,.4,"sine",.05,1320);await wait(900);hud(n);await wait(500)},
 radar:async(u)=>{const T=pt(u);if(!T)return;const r=E("rd",T.x-34,T.y-90,68,68,"border-radius:50%;background:radial-gradient(circle,#0b3a6a,#041a33);border:3px solid #7fe3ff;box-shadow:0 0 14px #4ac0ff;overflow:hidden");const sw=document.createElement("div");sw.style.cssText="position:absolute;inset:0;background:conic-gradient(from 0deg,rgba(127,227,255,0),rgba(127,227,255,.75) 20%,rgba(127,227,255,0) 22%)";r.appendChild(sw);
  sw.animate([{transform:"rotate(0)"},{transform:"rotate(360deg)"}],{duration:600,easing:"linear"});gone(r,[{opacity:0,transform:"scale(.5)"},{opacity:1,transform:"scale(1)",offset:.15},{opacity:1,offset:.85},{opacity:0}],{duration:650});await wait(560)}
};
const AL2=u=>u.side=="p"?B.P:B.E;

/* ========================= Badges et états sur les cartes de combat ========================= */
function apply(){const b=(typeof B!="undefined")?B:null;if(!b)return;
 for(const u of[...b.P,...b.E]){const e=uEl(u);if(!e)continue;
  e.classList.toggle("pm-dg",u.pdg>0&&u.hp>0);e.classList.toggle("pm-poi",u.psn>0&&u.hp>0);e.classList.toggle("pm-trf",!!u.tfd&&u.hp>0);e.classList.toggle("pm-cl",!!u.isCl&&u.hp>0);e.classList.toggle("pm-bk",!!u.tagLocked&&u.hp>0);if(u.tagLocked&&u.hp>0&&b.cur&&b.cur.side!==u.side)e.classList.remove("tg");
  const parts=[];if(u.prd>0)parts.push("🛡️−"+Math.round((u.prv||.1)*100)+"%");if(u.pdg>0)parts.push("💨"+Math.round((u.pdv||0)*100)+"%");if(u.psn>0)parts.push("☠️"+u.psn);
  if(has(u,"pbu"))parts.push("🐉"+(u.dbn||0)+"/7");if(has(u,"pza")&&!u.tfd)parts.push("💜"+Math.round(u.tg||0)+"%");
  if(has(u,"psk")&&b.trp){const n=b.trp[u.side].filter(t=>t.o===u).length;if(n)parts.push("🪤"+n)}
  if(has(u,"pin")&&u.pinU)parts.push("🌼");if(u.isCl)parts.push("clone");
  let x=e.querySelector(":scope > .pm-st");if(parts.length){if(!x){x=document.createElement("var");x.className="pm-st";e.appendChild(x)}const t=parts.join(" ");if(x.textContent!==t)x.textContent=t}else if(x)x.remove()}}
window.addEventListener("resize",()=>{try{apply()}catch(e){}});
/* bouton « Attaque jointe » de Sakura : même style que celui de Yunyun + Megumin (grand bouton sous les actions), au lieu d’une petite icône dans la rangée */
function jntBtn(){const b=B;if(!b||!b.cur||!b.cur.mv)return;const m=b.cur.mv[4];if(!m||m.fa!="jnt")return;
 const row=document.querySelector(".actp .acts");if(!row)return;
 const old=[...row.querySelectorAll("button")].find(x=>/btMove\(4\)/.test(x.getAttribute("onclick")||""));if(old)old.remove();
 if(!b.res||b.over||!av(b.cur).includes(4)||row.parentNode.querySelector(".duob.jnt"))return;
 const bt=document.createElement("button");bt.className="duob jnt";bt.setAttribute("onclick","btMove(4)");
 bt.innerHTML="💞 Attaque jointe<small>Sakura + Naruto + Sasuke · Sasuke 130 %, Naruto 120 %, Sakura 50 % · immobilise la cible 2 tours</small>";
 row.insertAdjacentElement("afterend",bt)}
if(typeof render=="function"){const _r=render;render=function(){const r=_r.apply(this,arguments);try{apply()}catch(e){}try{jntBtn()}catch(e){}return r}}
/* transformation (Super Zarbon) et fusion (Dodoria et Zarbon) : son coupé pendant l’animation */
["transform","fuse"].forEach(k=>{const f=window.PFX&&PFX[k];if(f)PFX[k]=(...a)=>(window.SGHUSH||(f=>f()))(()=>f(...a))});
})();
