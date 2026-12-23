/* =====================================================================
   FX TOOLKIT — primitives graphiques partagées entre les personnages.
   Chargé après les fondations UI/audio et solo.js, avant solo-fx.js.
   Ne contient aucune règle de combat : il publie uniquement window.SXH.
   Les styles .sx-* sont posés par solo-fx.js, chargé immédiatement après.
   ===================================================================== */
(function(){
"use strict";
if(typeof nEl!="function"||typeof nA!="function"||typeof uEl!="function"||typeof ctr!="function")return;
const R=(a,b)=>a+Math.random()*(b-a),PI=Math.PI,D2R=PI/180;
const lo=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches),N=n=>lo?Math.ceil(n/2):n;
const E=(c,x,y,w,h,s)=>nEl("sx "+c,x,y,w,h,s);
const go=(e,k,o)=>nA(e,k,{fill:"both",...o});
const gone=(e,k,o)=>go(e,k,o).then(()=>e.remove());
const full=(c,html)=>{const e=document.createElement("div");e.className="sx-full "+(c||"");if(html)e.innerHTML=html;document.body.appendChild(e);return e};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const who=(u,v)=>{const a=uEl(u),A=a&&ctr(a);const us=[...B.P,...B.E].filter(x=>x.va==v);
 const Ts=us.map(x=>{const e=uEl(x);return e?ctr(e):null}).filter(Boolean);return{a,A,us,Ts,T:Ts[0],e0:us[0]&&uEl(us[0])}};
const els=us=>us.map(x=>uEl(x)).filter(Boolean);
const foesOf=u=>(u.side=="p"?B.E:B.P).filter(x=>x.hp>0),alliesOf=u=>(u.side=="p"?B.P:B.E).filter(x=>x.hp>0);
const ctrs=a=>a.map(x=>{const e=uEl(x);return e&&ctr(e)}).filter(Boolean);
const shakeScr=(s)=>{const w=document.getElementById("w")||document.body;w.animate([{transform:"none"},{transform:`translate(${-6*s}px,${3*s}px)`},{transform:`translate(${6*s}px,${-3*s}px)`},{transform:`translate(${-4*s}px,${-2*s}px)`},{transform:`translate(${3*s}px,${2*s}px)`},{transform:"none"}],{duration:380})};
const hitS=()=>{try{sfxThwack()}catch(e){}},swS=()=>{try{sfxSwing()}catch(e){}};
const snd=(f,d,t,v,f2)=>{try{tone(f,0,d,t||"sine",v||.06,f2)}catch(e){}};
const nz=(d,v)=>{try{noise(0,d,v||.1)}catch(e){}};
const flash=(col,s)=>nFlash(col,s||.4);
const rot=(A,T)=>Math.atan2(T.y-A.y,T.x-A.x)/D2R;
const dist=(A,T)=>Math.hypot(T.x-A.x,T.y-A.y);
const glow=(a,c,ms)=>{try{nGlow(a,c,ms)}catch(e){}};
const bump=(e,dx,dy,ms)=>e&&e.animate([{transform:"none"},{transform:`translate(${dx}px,${dy}px)`,offset:.35},{transform:"none"}],{duration:ms||260,easing:"ease-out"});
const poly=(n,r,a0)=>Array.from({length:n},(_,i)=>{const a=((a0||0)+i*360/n)*D2R;return(Math.cos(a)*r).toFixed(1)+","+(Math.sin(a)*r).toFixed(1)}).join(" ");

/* trait de lame */
function slash(T,ang,len,col,th,ms,delay){th=th||9;
 const e=E("sl",T.x-len/2,T.y-th,len,th*2,`transform:rotate(${ang}deg);filter:drop-shadow(0 0 5px ${col}) drop-shadow(0 0 12px ${col})`);
 e.innerHTML=`<svg viewBox="0 0 100 40" preserveAspectRatio="none" width="100%" height="100%"><path d="M0 20Q50 -6 100 20Q50 11 0 20Z" fill="#fff" stroke="${col}" stroke-width="1.6" vector-effect="non-scaling-stroke"/></svg>`;
 return gone(e,[{clipPath:"inset(0 100% 0 0)",opacity:1},{clipPath:"inset(0 0% 0 0)",opacity:1,offset:.45},{clipPath:"inset(0 0 0 100%)",opacity:.9}],{duration:ms||260,delay:delay||0,easing:"ease-out"})}
/* orbe projectile */
function orb(A,T,col,sz,ms,delay,off){const dx=T.x-A.x,dy=T.y-A.y,l=Math.hypot(dx,dy)||1,px=-dy/l*(off||0),py=dx/l*(off||0);
 for(let i=1;i<=4;i++){const t=E("orbt",A.x-sz*.35,A.y-sz*.35,sz*.7,sz*.7,`border-radius:50%;background:radial-gradient(circle,#fff,${col} 55%,transparent 75%);filter:blur(1px)`);
  gone(t,[{transform:"translate(0,0) scale(.5)",opacity:0},{opacity:.5/i*2,offset:.2},{transform:`translate(${dx*.5+px}px,${dy*.5+py}px) scale(.8)`,opacity:.4/i,offset:.6},{transform:`translate(${dx}px,${dy}px) scale(.3)`,opacity:0}],{duration:ms,delay:(delay||0)+i*ms*.07,easing:"ease-in"})}
 const e=E("orb",A.x-sz/2,A.y-sz/2,sz,sz,`border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff 0,#fff 18%,${col} 52%,transparent 74%);box-shadow:0 0 ${sz}px ${sz/3}px ${col}`);
 return gone(e,[{transform:"translate(0,0) scale(.4)",opacity:0},{opacity:1,offset:.12},{transform:`translate(${dx*.5+px}px,${dy*.5+py}px) scale(1)`,opacity:1,offset:.6},{transform:`translate(${dx}px,${dy}px) scale(1.05)`,opacity:1}],{duration:ms,delay:delay||0,easing:"ease-in"})}
/* rayon */
function beam(A,T,col,th,ms,delay){const l=dist(A,T),g=rot(A,T),e=E("bm",A.x,A.y-th/2,l,th,`transform-origin:0 50%;border-radius:${th}px;background:linear-gradient(180deg,transparent,#fff 45%,#fff 55%,transparent);box-shadow:0 0 ${th*1.6}px ${th/2}px ${col}`);
 return gone(e,[{transform:`rotate(${g}deg) scaleX(0)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1,offset:.5},{transform:`rotate(${g}deg) scaleX(1)`,opacity:0}],{duration:ms||320,delay:delay||0,easing:"ease-out"})}
/* éclats */
function burst(T,col,n,r,ms,delay){n=N(n);for(let i=0;i<n;i++){const an=R(0,PI*2),d=r*R(.5,1.2),s=R(5,12),e=E("sh",T.x-s/2,T.y-s/2,s,s*1.8,`background:${col};clip-path:polygon(50% 0,100% 100%,0 100%);filter:drop-shadow(0 0 4px ${col})`);
  gone(e,[{transform:`translate(0,0) rotate(${an/D2R+90}deg) scale(.4)`,opacity:1},{transform:`translate(${Math.cos(an)*d}px,${Math.sin(an)*d+r*.25}px) rotate(${an/D2R+90}deg) scale(1)`,opacity:0}],{duration:R(380,720)*(ms||1),delay:delay||0,easing:"ease-out"})}}
function sparks(T,col,n,r,delay){n=N(n);for(let i=0;i<n;i++){const s=R(9,22),e=E("sp",T.x+R(-r,r)-s/2,T.y+R(-r,r)-s/2,s,s,`filter:drop-shadow(0 0 4px ${col})`);
  e.innerHTML=`<svg viewBox="0 0 20 20" width="100%" height="100%"><polygon points="10,0 12.5,7.5 20,10 12.5,12.5 10,20 7.5,12.5 0,10 7.5,7.5" fill="#fff"/></svg>`;
  gone(e,[{transform:"scale(0) rotate(0)",opacity:0},{transform:"scale(1) rotate(45deg)",opacity:1,offset:.4},{transform:"scale(0) rotate(90deg)",opacity:0}],{duration:R(380,640),delay:(delay||0)+i*30})}}
function smoke(T,col,n,r,ms,delay,sz){n=N(n);for(let i=0;i<n;i++){const s=(sz||40)*R(.7,1.4),dx=R(-r,r),dy=R(-r*.8,r*.4),e=E("sm",T.x-s/2,T.y-s/2,s,s,`border-radius:50%;background:radial-gradient(circle,${col} 0,${col} 35%,transparent 70%);filter:blur(5px)`);
  gone(e,[{transform:"translate(0,0) scale(.3)",opacity:0},{opacity:.85,offset:.3},{transform:`translate(${dx}px,${dy-20}px) scale(1.8)`,opacity:0}],{duration:(ms||900)*R(.8,1.2),delay:(delay||0)+i*25,easing:"ease-out"})}}
/* onde de choc au sol */
function shock(T,col,sz,ms,delay){const e=E("shk",T.x-sz/2,T.y-sz/2,sz,sz,`border-radius:50%;border:5px solid ${col};box-shadow:0 0 18px 4px ${col},inset 0 0 18px 2px ${col}`);
 return gone(e,[{transform:"scale(.15,.06)",opacity:1},{transform:"scale(1,.38)",opacity:0}],{duration:ms||600,delay:delay||0,easing:"ease-out"})}
const ring=(T,col,s)=>{try{nRing(T,col,s||2.6)}catch(e){}};
/* cercle magique */
function circle(T,col,sz,ms,o){o=o||{};const c2=o.c2||col,e=E("mc",T.x-sz/2,T.y-sz/2,sz,sz,o.flat?"transform:scaleY(.4)":"");
 e.innerHTML=`<div style="width:100%;height:100%"><svg viewBox="-50 -50 100 100" width="100%" height="100%" style="filter:drop-shadow(0 0 5px ${col}) drop-shadow(0 0 12px ${col})"><circle r="46" fill="none" stroke="${col}" stroke-width="1.8"/><circle r="40" fill="none" stroke="${col}" stroke-width=".8" stroke-dasharray="3 2.2"/><polygon points="${poly(6,34)}" fill="none" stroke="${c2}" stroke-width="1.3"/><polygon points="${poly(6,34,30)}" fill="none" stroke="${c2}" stroke-width="1.3"/><circle r="17" fill="none" stroke="${col}" stroke-width="1.2"/>${Array.from({length:12},(_,i)=>`<line x1="${(Math.cos(i*30*D2R)*40).toFixed(1)}" y1="${(Math.sin(i*30*D2R)*40).toFixed(1)}" x2="${(Math.cos(i*30*D2R)*46).toFixed(1)}" y2="${(Math.sin(i*30*D2R)*46).toFixed(1)}" stroke="${col}" stroke-width="1.4"/>`).join("")}<polygon points="${poly(3,10,-90)}" fill="${col}" opacity=".85"/></svg></div>`;
 const inner=e.firstChild;inner.animate([{transform:"rotate(0deg)"},{transform:`rotate(${o.spin||240}deg)`}],{duration:ms,easing:"linear",fill:"both"});
 return gone(e,[{opacity:0,transform:(o.flat?"scaleY(.4) ":"")+"scale(.3)"},{opacity:1,transform:(o.flat?"scaleY(.4) ":"")+"scale(1)",offset:.25},{opacity:1,transform:(o.flat?"scaleY(.4) ":"")+"scale(1)",offset:.75},{opacity:0,transform:(o.flat?"scaleY(.4) ":"")+`scale(${o.end||1.1})`}],{duration:ms,delay:o.delay||0,easing:"ease-out"})}
/* colonne de lumière */
function pillar(T,col,w,h,ms,delay){const e=E("pl",T.x-w/2,T.y-h,w,h,`transform-origin:50% 100%;background:linear-gradient(90deg,transparent,${col} 30%,#fff 50%,${col} 70%,transparent);filter:blur(1px) drop-shadow(0 0 12px ${col});-webkit-mask:linear-gradient(0deg,#000 50%,transparent);mask:linear-gradient(0deg,#000 50%,transparent)`);
 return gone(e,[{transform:"scaleY(0) scaleX(.4)",opacity:0},{transform:"scaleY(1) scaleX(1)",opacity:1,offset:.3},{transform:"scaleY(1) scaleX(.5)",opacity:0}],{duration:ms||700,delay:delay||0,easing:"ease-out"})}
/* particules qui montent (petites croix de soin / étincelles) */
function plus(T,col,n,ms,delay){n=N(n);for(let i=0;i<n;i++){const s=R(10,18),e=E("pp",T.x+R(-34,34)-s/2,T.y+R(-10,30)-s/2,s,s,`filter:drop-shadow(0 0 4px ${col})`);
  e.innerHTML=`<svg viewBox="0 0 20 20" width="100%" height="100%"><rect x="7" y="1" width="6" height="18" rx="1.5" fill="${col}"/><rect x="1" y="7" width="18" height="6" rx="1.5" fill="${col}"/></svg>`;
  gone(e,[{transform:"translateY(0) scale(.4)",opacity:0},{opacity:1,offset:.25},{transform:`translateY(${-R(40,90)}px) scale(1)`,opacity:0}],{duration:R(700,1100)*(ms||1),delay:(delay||0)+i*60})}}
/* particules aspirées vers un point */
function gather(T,col,n,r,ms,delay,sz){n=N(n);for(let i=0;i<n;i++){const an=R(0,PI*2),d=R(r*.6,r),s=sz||R(5,9),e=E("gt",T.x-s/2,T.y-s/2,s,s,`border-radius:50%;background:#fff;box-shadow:0 0 8px 3px ${col}`);
  gone(e,[{transform:`translate(${Math.cos(an)*d}px,${Math.sin(an)*d}px) scale(.6)`,opacity:0},{opacity:1,offset:.3},{transform:"translate(0,0) scale(1.1)",opacity:0}],{duration:ms*R(.8,1.1),delay:(delay||0)+i*(ms/n*.6),easing:"ease-in"})}}
/* lueur au sol / aura derrière un perso */
function glowDisc(T,col,w,h,ms,delay){const e=E("gd",T.x-w/2,T.y-h/2,w,h,`border-radius:50%;background:radial-gradient(ellipse at center,${col} 0,${col} 25%,transparent 70%);filter:blur(4px)`);
 return gone(e,[{opacity:0,transform:"scale(.3)"},{opacity:.95,transform:"scale(1)",offset:.35},{opacity:0,transform:"scale(1.15)"}],{duration:ms,delay:delay||0})}
/* voile sombre sur l'écran */
function dim(col,op,inMs){const e=full("");const d=document.createElement("div");d.style.cssText=`inset:0;background:radial-gradient(circle at 50% 50%,${col||"rgba(0,0,12,.35)"},rgba(0,0,10,.92));opacity:0`;e.appendChild(d);d.animate([{opacity:0},{opacity:op||.7}],{duration:inMs||240,fill:"forwards"});
 return{off:async(ms)=>{await d.animate([{opacity:op||.7},{opacity:0}],{duration:ms||300,fill:"forwards"}).finished.catch(()=>{});e.remove()}}}
const bars=()=>{const e=full("");e.innerHTML='<i class="sx-bar t"></i><i class="sx-bar b"></i>';e.children[0].animate([{transform:"translateY(-100%)"},{transform:"none"}],{duration:260,fill:"forwards",easing:"ease-out"});e.children[1].animate([{transform:"translateY(100%)"},{transform:"none"}],{duration:260,fill:"forwards",easing:"ease-out"});
 return{off:async()=>{e.animate([{opacity:1},{opacity:0}],{duration:280,fill:"forwards"});await wait(290);e.remove()}}};
/* gros plan sur le visage du lanceur (comme les cinématiques d'ultime) */
async function closeUp(u,col,ms){const art=bacl(u),r=full("");r.innerHTML=`<div class="sx-pan" style="--c:${col}"><i class="ca ${art||""}"></i><b></b></div><div class="sx-spd" style="opacity:.8"></div>`;
 const pan=r.firstChild,im=pan.firstChild,sp=r.lastChild;
 pan.animate([{transform:"translateX(60%) skewX(-12deg)",opacity:0},{transform:"translateX(0) skewX(-12deg)",opacity:1}],{duration:220,fill:"both",easing:"cubic-bezier(.2,.9,.3,1)"});
 im.animate([{transform:"skewX(12deg) scale(1.05)"},{transform:"skewX(12deg) scale(1.4)"}],{duration:ms,fill:"both",easing:"linear"});
 sp.animate([{backgroundPosition:"0 0"},{backgroundPosition:"-1200px 0"}],{duration:ms,fill:"both",easing:"linear"});
 flash(col,.3);swS();await wait(ms);r.animate([{opacity:1},{opacity:0}],{duration:180,fill:"forwards"});await wait(190);r.remove()}
/* silhouette sombre d'un personnage (images rémanentes) */
const vanish=(a,ms)=>a&&a.animate([{opacity:1},{opacity:0,offset:.2},{opacity:0,offset:.8},{opacity:1}],{duration:ms,easing:"linear"});
const wobble=(e,dx,ms)=>e&&e.animate([{transform:"none"},{transform:`translate(${dx}px,0)`,offset:.25},{transform:`translate(${-dx*.6}px,0)`,offset:.5},{transform:`translate(${dx*.3}px,0)`,offset:.75},{transform:"none"}],{duration:ms||360});
/* silhouettes dessinées */
const WING=(col,sh)=>`<svg viewBox="-130 -70 130 160" width="100%" height="100%"><path d="M0 50C-20 20-62-12-118-24C-96-2-88 14-78 26C-95 20-110 22-124 32C-98 42-76 50-62 60C-78 62-92 70-102 84C-66 78-32 72 0 62Z" fill="#0a0414" stroke="${col}" stroke-width="2" style="filter:drop-shadow(0 0 8px ${col})"/><path d="M-4 48C-30 28-60 8-100 -8M-4 54C-34 44-66 44-96 56" stroke="${col}" stroke-width="1" fill="none" opacity=".7"/></svg>`;
const HAND=(col)=>`<svg viewBox="0 0 100 130" width="100%" height="100%"><path d="M18 128L16 72Q14 62 22 60Q30 58 32 68L32 44Q32 32 41 32Q50 32 50 44L50 34Q50 22 59 22Q68 22 68 34L68 42Q68 30 77 30Q86 30 86 42L86 78Q90 104 66 124L60 130Z" fill="#07020f" stroke="${col}" stroke-width="2.4" style="filter:drop-shadow(0 0 10px ${col})"/><path d="M40 60L40 82M58 52L58 80M76 58L76 84" stroke="${col}" stroke-width="1.2" opacity=".6"/></svg>`;
const AXE=(col)=>`<svg viewBox="0 0 80 120" width="100%" height="100%"><rect x="38" y="6" width="5" height="112" rx="2" fill="#2a2c3a" stroke="${col}" stroke-width="1"/><path d="M41 12C70 4 82 22 76 44C70 62 56 64 41 58C47 44 47 28 41 12Z" fill="#0b0d1a" stroke="${col}" stroke-width="2.2" style="filter:drop-shadow(0 0 8px ${col})"/><path d="M41 12C28 6 10 18 12 38C14 54 30 62 41 58C36 44 36 28 41 12Z" fill="#0b0d1a" stroke="${col}" stroke-width="2.2"/></svg>`;
const ANT=(col)=>`<svg viewBox="-4 0 48 24" width="100%" height="100%" style="filter:drop-shadow(0 0 4px ${col})"><g fill="#08030f" stroke="${col}" stroke-width="1"><ellipse cx="7" cy="12" rx="6" ry="5"/><ellipse cx="19" cy="12" rx="4" ry="3.5"/><ellipse cx="31" cy="12" rx="7.5" ry="5.5"/></g><path d="M16 12L10 4M19 12L19 3M22 12L28 4M16 12L10 20M19 12L19 21M22 12L28 20M3 9L-2 3M3 15L-2 21" stroke="${col}" stroke-width="1" fill="none"/><circle cx="5" cy="10" r="1.2" fill="#fff"/></svg>`;
const STAR4=(col)=>`<svg viewBox="0 0 20 20" width="100%" height="100%"><polygon points="10,0 12.5,7.5 20,10 12.5,12.5 10,20 7.5,12.5 0,10 7.5,7.5" fill="${col}"/></svg>`;
window.SXH={E,go,gone,full,wait,who,els,foesOf,alliesOf,shakeScr,hitS,swS,snd,nz,flash,rot,dist,glow,bump,slash,orb,beam,burst,sparks,smoke,shock,ring,circle,pillar,plus,gather,glowDisc,dim,bars,closeUp,vanish,N,R,ctrs,STAR4,WING,HAND,AXE,ANT};
})();
