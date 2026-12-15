/* =====================================================================
   BOOSTER SOLO LEVELING — animations (aucun emoji : tout est dessiné en CSS / SVG)
   Chargé APRÈS solo.js (voir FILES dans accounts.js). Ne touche pas aux mécaniques.

   Chaque attaque a un identifiant « vfx » (ex. sMa0 = Mari Ishida, attaque 0) enregistré dans NV.
   Les attaques se composent à partir de quelques éléments dessinés : trait de lame (slash), orbe, rayon, onde de choc,
   cercle magique, colonne de lumière, éclats, fumée, ailes, main d’ombre, fourmis…
   Le mode « réduction des animations » du système divise le nombre de particules par 2.
   Pour changer une couleur : modifie la couleur passée à l’élément (ex. "#5aa8ff") dans la fonction du personnage.
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||typeof nEl!="function")return;

/* ---------- CSS ---------- */
const st=document.createElement("style");
st.textContent=`
.sx{z-index:73}
.sx svg{display:block;overflow:visible}
.sx-full{position:fixed;inset:0;z-index:72;pointer-events:none;overflow:hidden}
.sx-full>*{position:absolute}
.sx-bar{left:0;right:0;height:11%;background:#000}.sx-bar.t{top:0}.sx-bar.b{bottom:0}
.sx-pan{top:-10%;bottom:-10%;left:18%;width:64%;overflow:hidden;transform:skewX(-12deg);box-shadow:0 0 0 3px #fff,0 0 44px 12px var(--c)}
.sx-pan .ca{position:absolute;inset:-6% -24%;background-size:cover;background-position:center 10%;transform:skewX(12deg)}
.sx-pan b{position:absolute;inset:0;background:linear-gradient(115deg,rgba(255,255,255,.5),rgba(255,255,255,0) 30%,rgba(255,255,255,0) 70%,var(--c))}
.sx-spd{inset:-30%;background:repeating-linear-gradient(98deg,transparent 0 22px,rgba(255,255,255,.85) 22px 24px,transparent 24px 70px,rgba(255,255,255,.4) 70px 71px,transparent 71px 120px);background-size:240px 100%}
.sx-menu,.sol-menu{position:fixed;inset:0;z-index:200;background:rgba(6,2,16,.82);display:flex;align-items:center;justify-content:center;padding:12px;overflow:auto}
.sol-mbox{width:min(440px,100%);background:linear-gradient(180deg,#1a0f33,#0b0618);border:2px solid #8a5cff;border-radius:16px;padding:14px;box-shadow:0 0 40px 6px rgba(138,92,255,.55);color:#fff}
.sol-mbox h3{margin:0 0 6px;text-align:center;font-size:20px;letter-spacing:.2em;text-transform:uppercase;color:#d9c6ff;text-shadow:0 0 12px #8a5cff}
.sol-gauge{display:flex;justify-content:space-between;margin:4px 2px;font-size:12px;color:#cdbbff}.sol-gauge b{font-size:16px;color:#fff}
.sol-gbar{height:10px;border-radius:6px;background:#2a1a4e;overflow:hidden;margin-bottom:10px}.sol-gbar i{display:block;height:100%;background:linear-gradient(90deg,#6a3df0,#c9a8ff);box-shadow:0 0 10px #a77bff}
.sol-sb{display:flex;align-items:center;gap:10px;width:100%;margin:6px 0;padding:6px 8px;border-radius:10px;border:1px solid #5b3fb0;background:#1f1340;color:#fff;text-align:left;cursor:pointer}
.sol-sb:disabled{opacity:.35;cursor:not-allowed}
.sol-sb .ca{flex:0 0 46px;height:46px;border-radius:8px;background-size:cover;background-position:center 15%;border:1px solid #8a5cff}
.sol-sb span{flex:1;min-width:0}.sol-sb b{display:block;font-size:14px}.sol-sb small{display:block;font-size:10px;color:#b9a6ee}
.sol-sb em{font-style:normal;font-weight:700;color:#d9c6ff;font-size:15px}
.sol-done{display:block;width:100%;margin-top:8px;padding:9px;border-radius:10px;border:0;background:linear-gradient(90deg,#6a3df0,#a77bff);color:#fff;font-weight:700;cursor:pointer}
/* états persistants sur les cartes de combat */
.u.sol-rage{box-shadow:0 0 0 2px #ff2b2b,0 0 18px 5px rgba(255,40,40,.85);animation:solrg .7s ease-in-out infinite alternate}
.u.sol-rage .ca{filter:saturate(1.4) contrast(1.05)}
.u.sol-rage::after{content:"";position:absolute;inset:0;background:linear-gradient(0deg,rgba(255,30,30,.55),rgba(255,30,30,0) 60%);pointer-events:none;animation:solfl 1.1s ease-in-out infinite alternate}
@keyframes solrg{to{box-shadow:0 0 0 2px #ff6a3a,0 0 28px 9px rgba(255,70,30,.95)}}
@keyframes solfl{to{opacity:.35}}
.u.sol-shade{box-shadow:0 0 0 2px #7a3df0,0 0 18px 4px rgba(120,60,255,.8)}
.u.sol-shade .ca{filter:grayscale(.55) brightness(.62) sepia(1) hue-rotate(228deg) saturate(3.2) contrast(1.15)}
.u.sol-shade::after{content:"";position:absolute;inset:0;background:radial-gradient(circle at 50% 100%,rgba(140,70,255,.55),rgba(20,0,40,.35) 70%);mix-blend-mode:multiply;pointer-events:none}
.u.sol-sh:not(.sol-shade){box-shadow:0 0 0 1px #5b3fb0,0 0 10px 2px rgba(110,70,220,.6)}
.u.sol-trf{box-shadow:0 0 0 2px #fff6c8,0 0 20px 6px rgba(255,235,150,.9);animation:soltr 1.2s ease-in-out infinite alternate}
@keyframes soltr{to{box-shadow:0 0 0 2px #fff,0 0 30px 10px rgba(255,255,255,.95)}}
.u.sol-wall{box-shadow:0 0 0 2px #9ec8ff,0 0 16px 4px rgba(120,180,255,.8)}
.u .sx-bd{position:absolute;left:3px;bottom:26px;width:12px;height:16px;z-index:4;pointer-events:none}
.u .sx-bd.bld{background:radial-gradient(circle at 50% 70%,#ff4a4a,#a30c0c);border-radius:50% 50% 50% 50%/65% 65% 35% 35%;clip-path:polygon(50% 0,100% 60%,85% 100%,15% 100%,0 60%);filter:drop-shadow(0 0 3px #f00)}
.u .sx-bd.acc{left:18px;width:12px;height:12px;border:2px solid #ffd34a;border-radius:50%;background:linear-gradient(135deg,transparent 42%,#ffd34a 42% 58%,transparent 58%)}
.sx-dom{position:absolute;left:0;top:0;width:100%;z-index:0;pointer-events:none;overflow:hidden;animation:soldin 1.6s ease-out both}
#w{position:relative;z-index:1}
@keyframes soldin{from{opacity:0}to{opacity:1}}
.sx-dom i{position:absolute;inset:0;background:radial-gradient(ellipse at 50% var(--cy,50%),rgba(60,10,110,.10) 0,rgba(30,0,64,.38) 45%,rgba(8,0,22,.68) 100%);animation:soldp 5s ease-in-out infinite}
@keyframes soldp{0%,100%{opacity:.82}50%{opacity:1}}
.sx-dom svg{position:absolute;left:50%;top:var(--cy,50%);width:104vmin;height:104vmin;transform:translate(-50%,-50%) scaleY(.42);opacity:.7;filter:drop-shadow(0 0 6px #8a4bff);animation:soldr 40s linear infinite}
.sx-dom svg.r2{width:72vmin;height:72vmin;opacity:.55;animation:soldr2 26s linear infinite}
.sx-dom b{position:absolute;bottom:-8vmax;width:26vmin;height:44vmax;border-radius:50%;background:radial-gradient(ellipse at 50% 100%,rgba(70,10,130,.55),rgba(30,0,60,.25) 55%,transparent 72%);filter:blur(10px);animation:soldw 9s ease-in infinite}
@keyframes soldw{0%{transform:translateY(8vmax) scaleX(.8);opacity:0}25%{opacity:.9}100%{transform:translateY(-22vmax) scaleX(1.5);opacity:0}}
.sx-dom s{position:absolute;bottom:-10px;width:4px;height:4px;border-radius:50%;background:#c9a0ff;box-shadow:0 0 8px 2px #8a4bff;text-decoration:none;animation:soldm 7s linear infinite}
@keyframes soldm{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(-70vh) translateX(24px);opacity:0}}
.sx-dom em{position:absolute;left:50%;top:6px;transform:translateX(-50%);font:700 10px/1 system-ui,sans-serif;letter-spacing:.3em;text-transform:uppercase;color:#d9c2ff;text-shadow:0 0 8px #8a4bff,0 0 16px #5b1fd0;padding:4px 10px;border:1px solid rgba(160,110,255,.6);border-radius:10px;background:rgba(20,0,40,.55);animation:soldp 4s ease-in-out infinite;white-space:nowrap}
@keyframes soldr2{to{transform:translate(-50%,-50%) scaleY(.42) rotate(-360deg)}}
@keyframes soldr{to{transform:translate(-50%,-50%) scaleY(.42) rotate(360deg)}}
`;
document.head.appendChild(st);

/* ---------- Outils ---------- */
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
function ghost(u,x,y,col,op){const a=uEl(u);if(!a)return null;const r=a.getBoundingClientRect(),art=bacl(u)||"";
 return E("gh ca "+art,x-r.width/2,y-r.height/2,r.width,r.height,`border-radius:8px;filter:brightness(0) drop-shadow(0 0 8px ${col});opacity:${op==null?.7:op};background-size:cover;background-position:center top`)}
/* disparition / réapparition du lanceur */
const vanish=(a,ms)=>a&&a.animate([{opacity:1},{opacity:0,offset:.2},{opacity:0,offset:.8},{opacity:1}],{duration:ms,easing:"linear"});
const wobble=(e,dx,ms)=>e&&e.animate([{transform:"none"},{transform:`translate(${dx}px,0)`,offset:.25},{transform:`translate(${-dx*.6}px,0)`,offset:.5},{transform:`translate(${dx*.3}px,0)`,offset:.75},{transform:"none"}],{duration:ms||360});
/* silhouettes dessinées */
const WING=(col,sh)=>`<svg viewBox="-130 -70 130 160" width="100%" height="100%"><path d="M0 50C-20 20-62-12-118-24C-96-2-88 14-78 26C-95 20-110 22-124 32C-98 42-76 50-62 60C-78 62-92 70-102 84C-66 78-32 72 0 62Z" fill="#0a0414" stroke="${col}" stroke-width="2" style="filter:drop-shadow(0 0 8px ${col})"/><path d="M-4 48C-30 28-60 8-100 -8M-4 54C-34 44-66 44-96 56" stroke="${col}" stroke-width="1" fill="none" opacity=".7"/></svg>`;
const HAND=(col)=>`<svg viewBox="0 0 100 130" width="100%" height="100%"><path d="M18 128L16 72Q14 62 22 60Q30 58 32 68L32 44Q32 32 41 32Q50 32 50 44L50 34Q50 22 59 22Q68 22 68 34L68 42Q68 30 77 30Q86 30 86 42L86 78Q90 104 66 124L60 130Z" fill="#07020f" stroke="${col}" stroke-width="2.4" style="filter:drop-shadow(0 0 10px ${col})"/><path d="M40 60L40 82M58 52L58 80M76 58L76 84" stroke="${col}" stroke-width="1.2" opacity=".6"/></svg>`;
const AXE=(col)=>`<svg viewBox="0 0 80 120" width="100%" height="100%"><rect x="38" y="6" width="5" height="112" rx="2" fill="#2a2c3a" stroke="${col}" stroke-width="1"/><path d="M41 12C70 4 82 22 76 44C70 62 56 64 41 58C47 44 47 28 41 12Z" fill="#0b0d1a" stroke="${col}" stroke-width="2.2" style="filter:drop-shadow(0 0 8px ${col})"/><path d="M41 12C28 6 10 18 12 38C14 54 30 62 41 58C36 44 36 28 41 12Z" fill="#0b0d1a" stroke="${col}" stroke-width="2.2"/></svg>`;
const ANT=(col)=>`<svg viewBox="-4 0 48 24" width="100%" height="100%" style="filter:drop-shadow(0 0 4px ${col})"><g fill="#08030f" stroke="${col}" stroke-width="1"><ellipse cx="7" cy="12" rx="6" ry="5"/><ellipse cx="19" cy="12" rx="4" ry="3.5"/><ellipse cx="31" cy="12" rx="7.5" ry="5.5"/></g><path d="M16 12L10 4M19 12L19 3M22 12L28 4M16 12L10 20M19 12L19 21M22 12L28 20M3 9L-2 3M3 15L-2 21" stroke="${col}" stroke-width="1" fill="none"/><circle cx="5" cy="10" r="1.2" fill="#fff"/></svg>`;
const STAR4=(col)=>`<svg viewBox="0 0 20 20" width="100%" height="100%"><polygon points="10,0 12.5,7.5 20,10 12.5,12.5 10,20 7.5,12.5 0,10 7.5,7.5" fill="${col}"/></svg>`;
const CRESC=(col)=>`<svg viewBox="0 0 120 120" width="100%" height="100%" style="filter:drop-shadow(0 0 10px ${col}) drop-shadow(0 0 22px ${col})"><path d="M20 100C-6 60 14 14 60 4C34 22 30 62 52 92C44 98 32 102 20 100Z" fill="#fff" stroke="${col}" stroke-width="3"/><path d="M26 92C8 60 24 24 54 12C40 30 40 62 56 88Z" fill="${col}" opacity=".55"/></svg>`;
const FLAME=(c1,c2)=>`<svg viewBox="0 0 60 90" width="100%" height="100%"><path d="M30 2C34 22 54 34 52 58C50 78 38 88 30 88C20 88 8 78 8 58C8 42 20 36 22 20C26 28 28 14 30 2Z" fill="${c1}"/><path d="M30 28C34 42 44 50 42 64C40 76 34 82 30 82C24 82 18 76 18 64C18 54 26 50 28 40Z" fill="${c2}"/></svg>`;
const CLAW=(col)=>`<svg viewBox="0 0 100 60" width="100%" height="100%" preserveAspectRatio="none" style="filter:drop-shadow(0 0 6px ${col})"><path d="M0 8Q50 -4 100 12Q50 8 0 8Z M0 30Q50 18 100 34Q50 30 0 30Z M0 52Q50 40 100 56Q50 52 0 52Z" fill="#fff" stroke="${col}" stroke-width="1.2"/></svg>`;

/* ========================= MARI ISHIDA (cyan / blanc) ========================= */
const CY="#7fe3ff";
NV.sMa0=async(u,v)=>{const{a,A,T}=who(u,v);if(!a||!T)return;swS();nDash(a,A,T,.5,420);beam(A,T,CY,8,260,60);await wait(190);slash(T,-24,190,CY,9,240);sparks(T,CY,5,30,40);hitS();await wait(260)};
NV.sMa1=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;nDash(a,A,T,.45,700);
 const L=[[-38,170],[22,180],[-6,220]];for(let i=0;i<3;i++){swS();beam({x:T.x-60+i*10,y:T.y-40+i*30},{x:T.x+60,y:T.y+10-i*20},CY,6,200);slash(T,L[i][0],L[i][1],CY,8+i*2,230);sparks(T,CY,3,24);hitS();if(i==2)bump(e0,26,-6,320);await wait(200)}await wait(180)};
NV.sMa2=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;const d=dim("rgba(0,20,40,.4)",.65,220),b=bars();swS();glow(a,CY,500);await wait(260);
 vanish(a,980);for(let i=0;i<7;i++){const an=R(-70,70)+(i%2?100:0);beam({x:T.x-Math.cos(an*D2R)*140,y:T.y-Math.sin(an*D2R)*140},{x:T.x+Math.cos(an*D2R)*140,y:T.y+Math.sin(an*D2R)*140},CY,5,150);slash(T,an,200,CY,7,170);sparks(T,"#fff",2,26);if(i%2==0)swS();await wait(95)}
 await wait(120);flash("rgba(160,235,255,.9)",.3);slash(T,-48,320,"#fff",15,340);ring(T,CY,3.4);burst(T,CY,14,120);hitS();shakeScr(1);glow(e0,CY,500);await wait(380);await d.off(300);await b.off()};

/* ========================= MINORU HOSHINO (turquoise) ========================= */
const TQ="#3ff0c6";
NV.sMi0=async(u,v)=>{const{a,A,T}=who(u,v);if(!a||!T)return;bump(a,-14,0,300);snd(500,.2,"triangle",.06,1200);await wait(180);orb(A,T,TQ,26,340);await wait(330);ring(T,TQ,2.2);burst(T,TQ,7,60);hitS();await wait(200)};
NV.sMi1=async(u,v)=>{const{a,A,Ts}=who(u,v);if(!a||!Ts.length)return;glow(a,TQ,450);snd(400,.4,"sawtooth",.04,900);await wait(200);
 for(let i=0;i<3;i++){const T=Ts[i%Ts.length];orb(A,T,TQ,20,300,0,(i-1)*46);setTimeout(()=>{ring(T,TQ,1.8);burst(T,TQ,5,46);hitS()},300);await wait(140)}await wait(420)};
NV.sMi2=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;const d=dim("rgba(0,30,26,.4)",.55,240);gather(A,TQ,16,150,800);glowDisc(A,TQ,110,110,820);snd(180,.8,"sine",.07,900);await wait(700);
 for(let i=0;i<9;i++){orb(A,{x:T.x+R(-40,40),y:T.y+R(-34,34)},TQ,16,230);setTimeout(()=>{ring({x:T.x+R(-40,40),y:T.y+R(-34,34)},TQ,1.4);hitS()},230);await wait(85)}
 await wait(200);flash("rgba(90,255,215,.85)",.4);ring(T,TQ,4);shock(T,TQ,300,600);burst(T,TQ,16,130);shakeScr(1);glow(e0,TQ,500);await wait(480);await d.off(280)};

/* ========================= ATSUSHI KUMAMOTO (terre / orange) ========================= */
const BR="#c98b4a";
NV.sAt0=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;bump(a,-16,0,260);await wait(240);nDash(a,A,T,.45,380);await wait(200);hitS();smoke(T,"#b08a5a",6,50,700);ring(T,BR,2.4);burst(T,BR,6,50);bump(e0,14,0,260);await wait(300)};
NV.sAt1=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;nz(.4,.12);const n=5;for(let i=1;i<=n;i++){setTimeout(()=>smoke({x:A.x+(T.x-A.x)*i/n,y:A.y+(T.y-A.y)*i/n+20},"#b08a5a",2,24,700),i*60)}
 nDash(a,A,T,.9,460);await wait(260);hitS();shakeScr(1.2);shock(T,BR,220,520);smoke(T,"#b08a5a",9,70,800);burst(T,BR,10,90);ring(T,"#ffd9a0",3);bump(e0,30,-4,360);await wait(380)};
NV.sAt2=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;snd(160,.5,"sine",.07,380);glow(a,"#ffb060",500);a.animate([{transform:"none"},{transform:"translateY(-64px) scale(1.12)",offset:.45},{transform:"translateY(-64px) scale(1.12)",offset:.62},{transform:"none"}],{duration:900,easing:"ease-in-out"});await wait(560);
 hitS();nz(.45,.2);shakeScr(1.8);shock(A,BR,520,800);shock(A,"#ffd9a0",340,640,120);shock(A,BR,200,500,240);
 const cr=E("cr",A.x-170,A.y-40,340,120);cr.innerHTML=`<svg viewBox="0 0 340 120" width="100%" height="100%" style="filter:drop-shadow(0 0 5px #ffb060)">${Array.from({length:9},(_,i)=>{const an=(i/9)*PI*2,x2=170+Math.cos(an)*160,y2=60+Math.sin(an)*54;return`<polyline points="170,60 ${170+Math.cos(an)*60+R(-8,8)},${60+Math.sin(an)*20+R(-4,4)} ${x2},${y2}" fill="none" stroke="#2a1608" stroke-width="3" stroke-linejoin="round"/>`}).join("")}</svg>`;
 gone(cr,[{opacity:1,transform:"scale(.3)"},{opacity:1,transform:"scale(1)",offset:.3},{opacity:0}],{duration:900});
 smoke(A,"#b08a5a",12,150,900);burst(A,BR,14,150);bump(e0,12,-8,380);ring(T,BR,2.6);await wait(800)};

/* ========================= HANEKAWA (bleu pâle / blanc) ========================= */
const PB="#bfe0ff";
NV.sHa0=async(u,v)=>{const{a,A,T}=who(u,v);if(!a||!T)return;glow(a,PB,300);gather(A,PB,6,40,300);await wait(240);orb(A,T,PB,22,380);await wait(370);ring(T,PB,2);burst(T,PB,5,40);hitS();await wait(200)};
NV.sHa1=async(u,v)=>{const{a,A,us,Ts}=who(u,v);if(!a||!Ts.length)return;const T=Ts[0];beam(A,T,PB,5,260);await wait(200);
 const s=E("shield",T.x-60,T.y-64,120,128,"");s.innerHTML=`<svg viewBox="0 0 100 110" width="100%" height="100%" style="filter:drop-shadow(0 0 8px ${PB}) drop-shadow(0 0 18px ${PB})"><path d="M50 4L92 20V56C92 84 70 100 50 106C30 100 8 84 8 56V20Z" fill="rgba(190,225,255,.22)" stroke="#fff" stroke-width="3"/><path d="M50 14L82 26V56C82 78 66 90 50 96C34 90 18 78 18 56V26Z" fill="none" stroke="${PB}" stroke-width="1.5"/><path d="M50 30L50 80M30 52L70 52" stroke="#fff" stroke-width="2" opacity=".7"/></svg>`;
 gone(s,[{transform:"scale(.2)",opacity:0},{transform:"scale(1.08)",opacity:1,offset:.35},{transform:"scale(1)",opacity:1,offset:.75},{transform:"scale(1.15)",opacity:0}],{duration:900,easing:"ease-out"});
 for(let i=0;i<3;i++)shock({x:T.x,y:T.y+40},PB,150,700,i*180);sparks(T,"#fff",6,44);plus(T,PB,4,1,200);glow(uEl(us[0]),PB,700);await wait(780)};
NV.sHa2=async(u,v)=>{const{a,A,T,us}=who(u,v);if(!a||!T)return;glow(a,"#fff",500);ring(A,PB,2.4);beam(A,T,"#fff",9,420);await wait(240);beam(A,T,PB,16,380);gather(T,PB,14,90,700);
 const sp=E("spl",T.x-70,T.y-80,140,160,"");sp.innerHTML=Array.from({length:6},(_,i)=>`<i style="position:absolute;left:${10+i*20}px;top:0;width:3px;height:160px;background:linear-gradient(180deg,#fff,transparent);opacity:.8"></i>`).join("");
 gone(sp,[{transform:"translateX(60px)",opacity:0},{opacity:1,offset:.3},{transform:"translateX(-60px)",opacity:0}],{duration:700});
 for(let i=0;i<3;i++){const c=E("chev",T.x-14,T.y-10,28,24,"");c.innerHTML=`<svg viewBox="0 0 28 24" width="100%" height="100%"><polyline points="2,18 14,6 26,18" fill="none" stroke="#fff" stroke-width="4" style="filter:drop-shadow(0 0 5px ${PB})"/></svg>`;gone(c,[{transform:"translateY(14px)",opacity:0},{opacity:1,offset:.4},{transform:"translateY(-50px)",opacity:0}],{duration:640,delay:i*160})}
 glow(uEl(us[0]),"#fff",800);ring(T,PB,3);await wait(820)};

/* ========================= IPPEI IZAWA (argent) ========================= */
const SV="#d6e6ff";
NV.sIp0=async(u,v)=>{const{a,A,T}=who(u,v);if(!a||!T)return;swS();nDash(a,A,T,.4,320);beam({x:T.x-130,y:T.y},{x:T.x+130,y:T.y},SV,7,240,50);await wait(130);slash(T,0,240,SV,10,230);sparks(T,SV,4,30);hitS();await wait(260)};
NV.sIp1=async(u,v)=>{const{a,A,T}=who(u,v);if(!a||!T)return;a.animate([{transform:"none"},{transform:"scaleX(.85) translateY(2px)",offset:.5},{transform:"none"}],{duration:380});glow(a,SV,380);await wait(320);swS();
 slash(T,42,260,SV,10,260);slash(T,-42,260,SV,10,260,90);await wait(130);hitS();sparks(T,"#fff",7,36);flash("rgba(220,235,255,.8)",.25);burst(T,SV,8,70);await wait(340)};
NV.sIp2=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;swS();for(let i=0;i<4;i++)beam({x:A.x-30,y:A.y-30+i*20},{x:T.x,y:T.y-30+i*20},SV,4,300,i*20);nDash(a,A,T,.85,460);await wait(280);
 slash({x:T.x,y:T.y-10},90,300,"#fff",14,280);hitS();shakeScr(1.4);shock({x:T.x,y:T.y+50},SV,240,500);burst(T,SV,12,100);ring(T,SV,3);bump(e0,0,16,300);glow(a,SV,600);await wait(380)};

/* ========================= KEI (noir / violet) ========================= */
const KV="#a06bff";
NV.sKe0=async(u,v)=>{const{a,A,T}=who(u,v);if(!a||!T)return;smoke(A,"#1a0a30",6,40,600,0,46);vanish(a,820);await wait(180);smoke(T,"#1a0a30",7,40,600,0,46);await wait(160);swS();slash(T,-20,170,KV,8,220);sparks(T,KV,4,26);hitS();await wait(380)};
NV.sKe1=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;vanish(a,1100);const pts=[[-90,-36],[86,-30],[-70,56],[78,58]],gs=[];
 for(let i=0;i<pts.length;i++){const g=ghost(u,T.x+pts[i][0],T.y+pts[i][1],KV,.0);if(!g)continue;gs.push(g);go(g,[{opacity:0},{opacity:.75,offset:.3},{opacity:.55}],{duration:700,delay:i*130});smoke({x:T.x+pts[i][0],y:T.y+pts[i][1]},"#1a0a30",3,24,500,i*130,34)}
 await wait(640);swS();const bk={x:T.x+60,y:T.y+10};beam({x:T.x+140,y:T.y-50},bk,KV,6,200);slash(T,155,230,KV,10,240);hitS();gs.forEach(g=>gone(g,[{opacity:.6},{opacity:0}],{duration:300}));smoke(T,"#1a0a30",8,60,700);sparks(T,KV,6,34);bump(e0,-16,0,260);await wait(420)};
NV.sKe2=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;const d=dim("rgba(10,0,30,.6)",.9,280),b=bars();vanish(a,1100);await wait(320);
 for(let i=0;i<7;i++){const an=R(0,180),l=520;const e=E("ln",T.x-l/2,T.y-2,l,4,`transform:rotate(${an}deg);background:linear-gradient(90deg,transparent,#fff 40%,${KV} 60%,transparent);box-shadow:0 0 12px 3px ${KV}`);gone(e,[{clipPath:"inset(0 100% 0 0)",opacity:1},{clipPath:"inset(0 0 0 0)",opacity:1,offset:.5},{clipPath:"inset(0 0 0 100%)",opacity:0}],{duration:200});sparks(T,KV,2,30);if(i%2==0)swS();await wait(105)}
 await d.off(220);flash("rgba(190,150,255,.8)",.25);slash(T,-30,330,"#fff",14,320);ring(T,KV,3.2);burst(T,KV,12,100);hitS();shakeScr(1);glow(e0,KV,500);await b.off()};

/* ========================= AKARI SHIMIZU (or) ========================= */
const GD="#ffd24a";
NV.sAk0=async(u,v)=>{const{a,A,T}=who(u,v);if(!a||!T)return;glow(a,GD,300);await wait(160);orb(A,T,GD,24,360);alliesOf(u).forEach(x=>{const e=uEl(x);if(e){glow(e,GD,700);plus(ctr(e),GD,2,1,300)}});await wait(350);ring(T,GD,2.2);burst(T,GD,6,50);hitS();await wait(220)};
NV.sAk1=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;snd(300,.5,"triangle",.05,700);circle({x:T.x,y:T.y+34},GD,190,900,{flat:1,end:.35,spin:200});await wait(620);
 flash("rgba(255,225,120,.7)",.3);hitS();for(let i=0;i<5;i++)pillar({x:T.x+(i-2)*22,y:T.y+34},GD,16,170,420,i*30);ring(T,GD,3.2);shock({x:T.x,y:T.y+34},GD,220,500);burst(T,GD,10,90);glow(e0,GD,500);await wait(480)};
NV.sAk2=async(u,v)=>{const{a,A}=who(u,v);if(!a)return;const al=alliesOf(u),C={x:A.x,y:A.y-110};const d=dim("rgba(40,28,0,.4)",.45,240);a.animate([{transform:"none"},{transform:"translateY(-8px)",offset:.4},{transform:"translateY(-8px)",offset:.7},{transform:"none"}],{duration:1100});
 circle(C,GD,300,1200,{spin:160,c2:"#fff"});gather(C,GD,16,170,800);snd(200,.9,"sine",.06,820);await wait(760);flash("rgba(255,225,120,.7)",.3);
 al.forEach((x,i)=>{const e=uEl(x);if(!e)return;const T=ctr(e);beam(C,T,GD,14,420,i*90);setTimeout(()=>{glow(e,GD,800);pillar({x:T.x,y:T.y+30},GD,40,190,700);plus(T,GD,3,1);ring(T,GD,2.4)},260+i*90)});await wait(900+al.length*90);await d.off(260)};

/* ========================= KENZO TANAKA (bleu) ========================= */
const BL="#5aa8ff";
NV.sKz0=async(u,v)=>{const{a,A,T}=who(u,v);if(!a||!T)return;swS();nDash(a,A,T,.42,340);beam({x:T.x-120,y:T.y+6},{x:T.x+120,y:T.y+6},BL,8,230,40);await wait(150);slash(T,-4,220,BL,9,240);sparks(T,BL,4,28);hitS();await wait(250)};
NV.sKz1=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;const sp=E("spn",A.x-50,A.y-50,100,100,"");sp.innerHTML=`<svg viewBox="0 0 100 100" width="100%" height="100%" style="filter:drop-shadow(0 0 6px ${BL})"><path d="M50 8A42 42 0 1 1 8 50" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><path d="M50 14A36 36 0 1 1 14 50" fill="none" stroke="${BL}" stroke-width="3" stroke-linecap="round"/></svg>`;
 gone(sp,[{transform:"rotate(0deg) scale(.7)",opacity:0},{opacity:1,offset:.3},{transform:"rotate(300deg) scale(1.1)",opacity:0}],{duration:520});swS();await wait(420);nDash(a,A,T,.4,260);await wait(150);slash(T,-80,240,BL,11,260);hitS();e0&&e0.animate([{transform:"none"},{transform:"translateY(-30px)",offset:.4},{transform:"none"}],{duration:520,easing:"ease-out"});sparks(T,BL,6,30);burst(T,BL,7,70);await wait(420)};
NV.sKz2=async(u,v)=>{const{a,A,Ts}=who(u,v);if(!a||!Ts.length)return;const d=dim("rgba(0,10,40,.4)",.55,240);gather(A,BL,18,160,800);glowDisc(A,BL,120,120,800);snd(180,.8,"sine",.07,700);await wait(720);
 Ts.forEach((T,i)=>{const sz=i?150:230,e=E("cres",A.x-sz/2,A.y-sz/2,sz,sz,"");e.innerHTML=CRESC(BL);const dx=T.x-A.x,dy=T.y-A.y;
  gone(e,[{transform:"translate(0,0) rotate(0deg) scale(.3)",opacity:0},{opacity:1,offset:.15},{transform:`translate(${dx}px,${dy}px) rotate(${rot(A,T)+720}deg) scale(1)`,opacity:1}],{duration:560,easing:"ease-in",delay:i*120});
  setTimeout(()=>{flash("rgba(120,180,255,.7)",.3);ring(T,BL,3.4);shock(T,BL,260,500);burst(T,BL,12,110);sparks(T,"#fff",6,40);hitS();shakeScr(1)},560+i*120)});
 await wait(900+Ts.length*100);await d.off(260)};

/* ========================= TATSUMI FUSHIJIMA (orange) ========================= */
const OR="#ff9a3c";
NV.sTa0=async(u,v)=>{const{a,A,T}=who(u,v);if(!a||!T)return;swS();nDash(a,A,T,.5,340);beam(A,T,OR,9,260,40);await wait(170);slash(T,-22,200,OR,10,240);sparks(T,OR,6,30);hitS();await wait(250)};
NV.sTa1=async(u,v)=>{const{a,A,Ts}=who(u,v);if(!a||!Ts.length)return;vanish(a,1000);for(let k=0;k<Ts.length;k++){const T=Ts[k];for(let i=0;i<5;i++){swS();slash(T,R(-70,70),R(160,230),OR,8,170);if(i%2==0)sparks(T,OR,3,28);await wait(80)}
  for(let i=0;i<7;i++){const dr=E("bd",T.x-3,T.y-4,6,9,"border-radius:50% 50% 50% 50%/65% 65% 35% 35%;background:#c4121b;box-shadow:0 0 6px #f00");const an=R(0,PI*2),dd=R(30,80);gone(dr,[{transform:"translate(0,0) scale(.6)",opacity:1},{transform:`translate(${Math.cos(an)*dd}px,${Math.sin(an)*dd+34}px) scale(1)`,opacity:0}],{duration:620})}
  hitS();await wait(70)}await wait(260)};
NV.sTa2=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;const d=dim("rgba(40,16,0,.4)",.5,240);gather(A,OR,16,130,700);glow(a,OR,700);snd(220,.7,"sawtooth",.04,900);await wait(640);
 swS();beam(A,T,OR,22,300);nDash(a,A,T,.95,340);await wait(260);flash("rgba(255,170,70,.85)",.35);hitS();shakeScr(1.3);ring(T,OR,4);shock(T,OR,300,560);
 for(let i=0;i<12;i++){const l=E("ry",T.x-3,T.y-90,6,90,`transform-origin:50% 100%;background:linear-gradient(0deg,#fff,${OR} 50%,transparent)`);const an=i*30;gone(l,[{transform:`translate(0,90px) rotate(${an}deg) scaleY(.2)`,opacity:0},{transform:`translate(0,90px) rotate(${an}deg) scaleY(1)`,opacity:1,offset:.4},{transform:`translate(0,90px) rotate(${an}deg) scaleY(1.2)`,opacity:0}],{duration:520})}
 burst(T,OR,14,130);bump(e0,0,-12,300);await wait(540);await d.off(260)};

/* ========================= MIN BYUNG-GYU (or doux) ========================= */
const SG="#ffe58a";
NV.sMb0=async(u,v)=>{const{a,A,T}=who(u,v);if(!a||!T)return;glow(a,SG,300);await wait(140);const l=dist(A,T),g=rot(A,T),e=E("wv",A.x,A.y-30,l,60,`transform-origin:0 50%`);
 e.innerHTML=`<svg viewBox="0 0 100 60" preserveAspectRatio="none" width="100%" height="100%" style="filter:drop-shadow(0 0 8px ${SG})"><path d="M0 30Q40 0 100 30Q40 60 0 30Z" fill="rgba(255,240,170,.8)" stroke="#fff" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`;
 gone(e,[{transform:`rotate(${g}deg) scaleX(.1)`,opacity:0},{opacity:1,offset:.2},{transform:`rotate(${g}deg) scaleX(1)`,opacity:.9,offset:.85},{transform:`rotate(${g}deg) scaleX(1)`,opacity:0}],{duration:420,easing:"ease-out"});await wait(380);ring(T,SG,2.2);burst(T,SG,6,46);hitS();await wait(220)};
NV.sMb1=async(u,v)=>{const{a,us,Ts}=who(u,v);const T=Ts[0];if(!T)return;glow(a,SG,300);const e0=uEl(us[0]);glowDisc({x:T.x,y:T.y+10},SG,120,150,1000);glow(e0,SG,900);plus(T,SG,8,1);for(let i=0;i<2;i++)pillar({x:T.x,y:T.y+40},SG,50,180,700,i*220);ring({x:T.x,y:T.y+30},SG,2.4);snd(520,.7,"sine",.05,900);await wait(960)};
NV.sMb2=async(u,v)=>{const{a,A,Ts,us}=who(u,v);const d=dim("rgba(40,34,0,.35)",.4,240);const C=Ts.length?Ts[Math.floor(Ts.length/2)]:A;circle({x:C.x,y:C.y+60},SG,Math.max(260,Ts.length*130),1400,{flat:1,spin:120,c2:"#fff"});snd(300,1,"sine",.05,900);await wait(500);
 Ts.forEach((T,i)=>{setTimeout(()=>{pillar({x:T.x,y:T.y+44},SG,64,230,800);glow(els(us)[i],SG,800);plus(T,SG,5,1);circle({x:T.x,y:T.y+44},SG,130,800,{flat:1,c2:"#fff"});ring(T,SG,2.6)},i*170)});await wait(1000+Ts.length*170);await d.off(240)};

/* ========================= MA DONGWOOK (acier) ========================= */
const ST="#9fb4d0";
NV.sMd0=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;a.animate([{transform:"none"},{transform:"scale(1.1) translateX(-8px)",offset:.35},{transform:"none"}],{duration:520});nDash(a,A,T,.48,520);await wait(330);hitS();shakeScr(1);ring(T,ST,3);shock(T,ST,240,520);burst(T,"#dfe8f5",9,80);smoke(T,"#8c97a8",4,40,600);bump(e0,22,0,300);await wait(360)};
NV.sMd1=async(u,v)=>{const{a,A}=who(u,v);if(!a)return;glow(a,ST,700);a.animate([{transform:"none"},{transform:"scale(1.06)",offset:.4},{transform:"none"}],{duration:700});
 const s=E("dome",A.x-100,A.y-110,200,210,"");s.innerHTML=`<svg viewBox="0 0 100 105" width="100%" height="100%" style="filter:drop-shadow(0 0 10px ${ST}) drop-shadow(0 0 22px #6fa0ff)"><ellipse cx="50" cy="54" rx="46" ry="50" fill="rgba(140,180,255,.16)" stroke="#fff" stroke-width="2.4"/>${Array.from({length:5},(_,i)=>`<path d="M${12+i*19} 20L${12+i*19+10} 40L${12+i*19} 60L${12+i*19+10} 80" fill="none" stroke="${ST}" stroke-width="1" opacity=".8"/>`).join("")}<ellipse cx="50" cy="54" rx="34" ry="38" fill="none" stroke="${ST}" stroke-width="1" stroke-dasharray="4 3"/></svg>`;
 gone(s,[{transform:"scale(.3)",opacity:0},{transform:"scale(1.05)",opacity:1,offset:.3},{transform:"scale(1)",opacity:.9,offset:.8},{transform:"scale(1.1)",opacity:0}],{duration:1100,easing:"ease-out"});
 for(let i=0;i<3;i++)shock(A,"#9ec8ff",260+i*80,800,i*200);snd(140,.6,"square",.06,300);nz(.4,.1);await wait(1000)};
NV.sMd2=async(u,v)=>{const{a,A,Ts,us}=who(u,v);if(!a||!Ts.length)return;snd(150,.5,"sine",.07,400);glow(a,ST,500);a.animate([{transform:"none"},{transform:"translateY(-70px) scale(1.12)",offset:.45},{transform:"translateY(-70px) scale(1.12)",offset:.6},{transform:"none"}],{duration:920,easing:"ease-in-out"});await wait(560);
 hitS();nz(.5,.22);shakeScr(2);shock(A,ST,560,900);shock(A,"#dfe8f5",340,700,100);ring(A,ST,3.6);
 Ts.forEach((T,i)=>{const l=dist(A,T),g=rot(A,T),e=E("fis",A.x,A.y,l,22,"transform-origin:0 50%");e.innerHTML=`<svg viewBox="0 0 100 20" preserveAspectRatio="none" width="100%" height="100%"><polyline points="0,10 18,4 30,14 52,5 70,15 100,10" fill="none" stroke="#1a1e2a" stroke-width="3.5" vector-effect="non-scaling-stroke" style="filter:drop-shadow(0 0 4px ${ST})"/></svg>`;
  gone(e,[{transform:`rotate(${g}deg) scaleX(0)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1,offset:.35},{transform:`rotate(${g}deg) scaleX(1)`,opacity:0}],{duration:900,delay:i*50});
  setTimeout(()=>{shock(T,ST,220,520);smoke(T,"#8c97a8",5,46,700);burst(T,"#dfe8f5",7,70);bump(els(us)[i],0,-14,300)},320+i*70)});await wait(1000)};

/* ========================= CHOI JONG-IN (feu) ========================= */
const FR="#ff5a1f",FR2="#ffb347";
const flame=(T,sz,ms,delay)=>{const e=E("fl",T.x-sz/2,T.y-sz*.9,sz,sz*1.5,"transform-origin:50% 100%;filter:drop-shadow(0 0 10px #ff6a1f)");e.innerHTML=FLAME(FR,FR2);return gone(e,[{transform:"scale(.2,.1)",opacity:0},{transform:"scale(1,1)",opacity:1,offset:.35},{transform:"scale(.9,1.15)",opacity:1,offset:.7},{transform:"scale(.4,1.3)",opacity:0}],{duration:ms,delay:delay||0,easing:"ease-out"})};
NV.sCj0=async(u,v)=>{const{a,A,T}=who(u,v);if(!a||!T)return;flame({x:A.x+10,y:A.y},34,420);snd(300,.4,"sawtooth",.04,500);await wait(330);
 const e=E("fb",A.x-16,A.y-20,32,46,"filter:drop-shadow(0 0 10px #ff6a1f)");e.innerHTML=FLAME(FR,FR2);const dx=T.x-A.x,dy=T.y-A.y;gone(e,[{transform:"translate(0,0) rotate(0deg) scale(.5)",opacity:0},{opacity:1,offset:.1},{transform:`translate(${dx}px,${dy}px) rotate(${rot(A,T)+90}deg) scale(1)`,opacity:1}],{duration:380,easing:"ease-in"});
 for(let i=1;i<=5;i++)smoke({x:A.x+dx*i/6,y:A.y+dy*i/6},"#ff8a30",1,18,400,i*55,22);await wait(380);ring(T,FR,2.6);burst(T,FR2,9,70);flame(T,50,500);hitS();await wait(360)};
NV.sCj1=async(u,v)=>{const{a,A,Ts}=who(u,v);if(!a||!Ts.length)return;const d=dim("rgba(50,6,0,.4)",.5,240);snd(200,.9,"sawtooth",.04,700);
 Ts.forEach((T,i)=>circle({x:T.x,y:T.y+38},"#ff3a1a",190,1100,{flat:1,spin:160,c2:FR2,delay:i*40}));await wait(560);
 Ts.forEach((T,i)=>{for(let k=-2;k<=2;k++)flame({x:T.x+k*22,y:T.y+44},46,640,i*30+Math.abs(k)*20);shock({x:T.x,y:T.y+38},FR,220,560,i*30)});hitS();nz(.5,.14);flash("rgba(255,110,40,.6)",.35);shakeScr(.8);Ts.forEach(T=>{smoke(T,"#ff7a30",5,50,700);burst(T,FR2,8,80)});await wait(760);await d.off(260)};
NV.sCj2=async(u,v)=>{const{a,A,Ts}=who(u,v);if(!a||!Ts.length)return;const d=dim("rgba(50,6,0,.5)",.7,300),b=bars();await closeUp(u,FR,700);a.animate([{transform:"none"},{transform:"translateY(-10px)",offset:.5},{transform:"translateY(-10px)",offset:.8},{transform:"none"}],{duration:1500});
 const W=innerWidth,C={x:W/2,y:innerHeight*.26};circle(C,"#ff3a1a",Math.min(W*.9,560),2200,{spin:120,c2:FR2});snd(100,1.4,"sawtooth",.06,500);await wait(900);
 const n=N(9);for(let i=0;i<n;i++){const T=Ts[i%Ts.length],tx=T.x+R(-70,70),ty=T.y+R(-30,40),sx=C.x+R(-150,150),sy=C.y,sz=R(60,100),e=E("mt",sx-sz/2,sy-sz/2,sz,sz*1.5,"filter:drop-shadow(0 0 14px #ff6a1f)");e.innerHTML=FLAME(FR,FR2);
  gone(e,[{transform:"translate(0,0) rotate(180deg) scale(.4)",opacity:0},{opacity:1,offset:.1},{transform:`translate(${tx-sx}px,${ty-sy}px) rotate(180deg) scale(1)`,opacity:1}],{duration:520,delay:i*130,easing:"ease-in"});
  setTimeout(()=>{ring({x:tx,y:ty},FR,3);shock({x:tx,y:ty+30},FR,200,500);burst({x:tx,y:ty},FR2,7,80);smoke({x:tx,y:ty},"#ff7a30",3,40,600);hitS();shakeScr(.8)},520+i*130)}
 await wait(520+n*130+160);flash("rgba(255,120,40,.9)",.6);shakeScr(1.6);Ts.forEach(T=>{flame({x:T.x,y:T.y+40},120,800);burst(T,FR2,12,120)});await wait(900);await d.off(300);await b.off()};

/* ========================= BAEK YOONHO (blanc / or) ========================= */
const WH="#fff3c4";
NV.sBy0=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;swS();nDash(a,A,T,.42,300);await wait(190);const e=E("cl",T.x-90,T.y-40,180,80,`transform:rotate(-14deg)`);e.innerHTML=CLAW(WH);
 gone(e,[{clipPath:"inset(0 100% 0 0)",opacity:1},{clipPath:"inset(0 0 0 0)",opacity:1,offset:.5},{clipPath:"inset(0 0 0 100%)",opacity:.8}],{duration:330,easing:"ease-out"});sparks(T,WH,5,30);hitS();bump(e0,16,0,260);await wait(340)};
NV.sBy1=async(u,v)=>{const{a,A,Ts,us}=who(u,v);if(!a||!Ts.length)return;const d=dim("rgba(30,28,10,.4)",.5,240);await closeUp(u,WH,620);glow(a,WH,600);snd(120,.7,"sawtooth",.08,70);nz(.5,.1);
 for(let i=0;i<4;i++){const sz=130+i*70,e=E("rw",A.x-sz/2,A.y-sz/2,sz,sz,"");e.innerHTML=`<svg viewBox="-50 -50 100 100" width="100%" height="100%" style="filter:drop-shadow(0 0 8px ${WH})"><path d="M${Math.cos(-40*D2R)*44} ${Math.sin(-40*D2R)*44}A44 44 0 0 1 ${Math.cos(40*D2R)*44} ${Math.sin(40*D2R)*44}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/></svg>`;
  const T=Ts[0],g=rot(A,T);gone(e,[{transform:`rotate(${g}deg) translateX(0) scale(.3)`,opacity:0},{opacity:1,offset:.25},{transform:`rotate(${g}deg) translateX(${dist(A,T)*.8}px) scale(1.3)`,opacity:0}],{duration:760,delay:i*110,easing:"ease-out"})}
 shakeScr(1.4);Ts.forEach((T,i)=>{setTimeout(()=>{ring(T,WH,2.4);burst(T,WH,6,60);bump(els(us)[i],18,0,300)},360+i*60)});await wait(1100);await d.off(240)};
NV.sBy1b=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;swS();nDash(a,A,T,.7,380);await wait(240);for(let i=0;i<2;i++){const e=E("cl",T.x-90,T.y-40,180,80,`transform:rotate(${i?18:-14}deg)`);e.innerHTML=CLAW(WH);gone(e,[{clipPath:"inset(0 100% 0 0)",opacity:1},{clipPath:"inset(0 0 0 0)",opacity:1,offset:.5},{clipPath:"inset(0 0 0 100%)",opacity:.8}],{duration:280,delay:i*150});}
 await wait(230);slash({x:T.x,y:T.y-10},90,280,"#fff",14,260);hitS();shakeScr(1.2);burst(T,WH,12,100);shock({x:T.x,y:T.y+44},WH,220,500);bump(e0,0,16,320);await wait(380)};
NV.sBy2=async(u,v)=>{const{a,A}=who(u,v);if(!a)return;const d=dim("rgba(40,36,10,.4)",.55,260);snd(110,1,"sawtooth",.07,330);glowDisc(A,WH,240,260,1300);gather(A,WH,20,170,900);await wait(700);
 flash("rgba(255,250,210,.95)",.55);shakeScr(1.3);pillar({x:A.x,y:A.y+50},"#fff",110,330,900);ring(A,WH,4.4);ring(A,"#ffd34a",3.2);shock({x:A.x,y:A.y+50},WH,420,800);
 for(let i=0;i<16;i++){const l=E("ry",A.x-3,A.y-110,6,110,`transform-origin:50% 100%;background:linear-gradient(0deg,#fff,#ffd34a 55%,transparent)`);const an=i*22.5;gone(l,[{transform:`translate(0,110px) rotate(${an}deg) scaleY(.1)`,opacity:0},{transform:`translate(0,110px) rotate(${an}deg) scaleY(1)`,opacity:1,offset:.35},{transform:`translate(0,110px) rotate(${an}deg) scaleY(1.2)`,opacity:0}],{duration:760})}
 burst(A,"#ffd34a",16,160);sparks(A,"#fff",8,70);glow(a,"#fff",900);await wait(900);await d.off(300)};

/* ========================= CHA HAE-IN (or) ========================= */
const CG="#ffcf4a";
NV.sCh0=async(u,v)=>{const{a,A,T}=who(u,v);if(!a||!T)return;swS();nDash(a,A,T,.5,300);beam(A,T,CG,7,240,30);await wait(160);slash(T,38,230,CG,10,230);sparks(T,CG,6,30);hitS();await wait(250)};
NV.sCh1=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;vanish(a,1250);const an=[200,-40,70,250,125];for(let i=0;i<5;i++){const o=an[i]*D2R,S={x:T.x+Math.cos(o)*170,y:T.y+Math.sin(o)*130};smoke(S,"#ffe08a",1,14,300,0,22);beam(S,T,CG,6,170);await wait(110);swS();slash(T,an[i]+180,210,CG,9,200);sparks(T,CG,3,26);hitS();if(i==4){burst(T,CG,8,70);bump(e0,0,0,0)}await wait(110)}await wait(260)};
NV.sCh2=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;const d=dim("rgba(40,30,0,.5)",.8,260),b=bars();glow(a,CG,900);const au=E("au",A.x-46,A.y-90,92,140,`background:linear-gradient(0deg,${CG},transparent);filter:blur(6px);border-radius:50% 50% 0 0`);gone(au,[{opacity:0,transform:"scaleY(.3)"},{opacity:.85,transform:"scaleY(1)",offset:.4},{opacity:0,transform:"scaleY(1.3)"}],{duration:1000});
 gather(A,CG,16,130,800);snd(200,.9,"sine",.06,700);await wait(640);await closeUp(u,CG,560);vanish(a,1100);
 for(let i=0;i<6;i++){const an=R(0,180),l=560;const e=E("ln",T.x-l/2,T.y-2,l,5,`transform:rotate(${an}deg);background:linear-gradient(90deg,transparent,#fff 40%,${CG} 60%,transparent);box-shadow:0 0 14px 4px ${CG}`);gone(e,[{clipPath:"inset(0 100% 0 0)",opacity:1},{clipPath:"inset(0 0 0 0)",opacity:1,offset:.5},{clipPath:"inset(0 0 0 100%)",opacity:0}],{duration:200});sparks(T,CG,2,30);swS();await wait(120)}
 await wait(140);flash("rgba(255,215,90,.95)",.55);shakeScr(1.8);
 for(const g of[45,-45]){const e=E("crs",T.x-210,T.y-7,420,14,`transform:rotate(${g}deg);background:linear-gradient(90deg,transparent,${CG} 25%,#fff 50%,${CG} 75%,transparent);box-shadow:0 0 22px 8px ${CG};border-radius:8px`);gone(e,[{transform:`rotate(${g}deg) scaleX(0)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1,offset:.3},{transform:`rotate(${g}deg) scaleX(1.1)`,opacity:0}],{duration:700})}
 ring(T,CG,4.4);ring(T,"#fff",3);shock(T,CG,340,700);burst(T,CG,16,150);sparks(T,"#fff",8,70);hitS();glow(e0,CG,600);await wait(780);await d.off(300);await b.off()};

/* ========================= GOTO RYUJI (blanc / bleu) ========================= */
const WB="#bfe4ff";
const arcWave=(A,T,col,n,ms)=>{for(let i=0;i<n;i++){const sz=120+i*60,e=E("aw",A.x-sz/2,A.y-sz/2,sz,sz,"");e.innerHTML=`<svg viewBox="-50 -50 100 100" width="100%" height="100%" style="filter:drop-shadow(0 0 8px ${col})"><path d="M${Math.cos(-45*D2R)*44} ${Math.sin(-45*D2R)*44}A44 44 0 0 1 ${Math.cos(45*D2R)*44} ${Math.sin(45*D2R)*44}" fill="none" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/></svg>`;
 const g=rot(A,T);gone(e,[{transform:`rotate(${g}deg) translateX(0) scale(.4)`,opacity:0},{opacity:1,offset:.25},{transform:`rotate(${g}deg) translateX(${dist(A,T)*.9}px) scale(1.2)`,opacity:0}],{duration:ms||560,delay:i*100,easing:"ease-out"})}};
NV.sGr0=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;swS();nDash(a,A,T,.38,300);await wait(170);slash(T,-6,250,WB,10,230);arcWave({x:T.x-70,y:T.y},{x:T.x+200,y:T.y},WB,2,500);hitS();sparks(T,WB,5,30);bump(e0,20,0,300);await wait(300)};
NV.sGr1=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;const d=dim("rgba(0,16,40,.45)",.6,240);glow(a,WB,700);for(let i=0;i<3;i++)shock({x:A.x,y:A.y+40},WB,180+i*60,700,i*160);await closeUp(u,WB,520);
 arcWave(A,T,WB,3,600);await wait(260);flash("rgba(190,228,255,.6)",.3);slash(T,-30,260,WB,12,240);hitS();shakeScr(1.1);ring(T,WB,3.2);burst(T,WB,9,90);bump(e0,26,0,340);await wait(420);await d.off(240)};
NV.sGr2=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;const d=dim("rgba(0,16,40,.5)",.75,240),b=bars();glow(a,"#fff",800);gather(A,WB,16,120,700);for(let i=0;i<4;i++)beam({x:A.x-40,y:A.y-60+i*24},{x:A.x+40,y:A.y-60+i*24},WB,3,500,i*40);snd(240,.7,"sine",.06,900);await wait(700);
 vanish(a,700);flash("rgba(220,240,255,.9)",.3);swS();await wait(120);slash({x:T.x,y:T.y},90,320,"#fff",14,260);
 const f=E("fis2",T.x-12,T.y-150,24,300,`background:radial-gradient(ellipse at center,#fff 0,${WB} 35%,transparent 70%);clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);filter:drop-shadow(0 0 16px ${WB})`);
 gone(f,[{transform:"scaleX(0) translateX(40px)",opacity:0},{transform:"scaleX(1.6) translateX(40px)",opacity:1,offset:.35},{transform:"scaleX(1.2) translateX(40px)",opacity:1,offset:.7},{transform:"scaleX(0) translateX(40px)",opacity:0}],{duration:900});
 hitS();shakeScr(1.5);ring(T,WB,3.8);burst(T,WB,12,120);sparks(T,"#fff",6,60);glow(e0,WB,500);await wait(960);await d.off(260);await b.off()};

/* ========================= SUNG JIN WOO (violet / noir) ========================= */
const VI="#9b5cff";
NV.sSj0=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;smoke(A,"#0a0214",8,46,700,0,50);vanish(a,820);await wait(200);smoke({x:T.x-40,y:T.y},"#0a0214",6,40,600,0,46);await wait(160);swS();beam({x:T.x-90,y:T.y+8},{x:T.x+10,y:T.y},"#e9d7ff",5,160);slash(T,-12,120,"#fff",7,180);await wait(120);hitS();smoke(T,"#7a3df0",8,60,800);burst(T,VI,8,70);ring(T,VI,2.6);bump(e0,12,0,260);await wait(340)};
NV.sSj1=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;a.animate([{transform:"none"},{transform:"translateY(5px)",offset:.4},{transform:"none"}],{duration:500});snd(120,.6,"sawtooth",.06,200);circle({x:T.x,y:T.y+44},VI,180,900,{flat:1,spin:140,c2:"#c9a8ff"});smoke({x:T.x,y:T.y+44},"#1a0a30",7,60,900);await wait(320);
 const h=E("hand",T.x-60,T.y-80,120,156,"transform-origin:50% 100%");h.innerHTML=HAND(VI);gone(h,[{transform:"translateY(130px) scale(.7)",opacity:0},{transform:"translateY(0) scale(1)",opacity:1,offset:.35},{transform:"translateY(0) scale(1.1)",opacity:1,offset:.55},{transform:"translateY(-6px) scale(.82,.95)",opacity:1,offset:.68},{transform:"translateY(40px) scale(.8)",opacity:0}],{duration:1000,easing:"ease-out"});
 await wait(650);hitS();shakeScr(1.1);ring(T,VI,3);burst(T,VI,10,90);smoke(T,"#7a3df0",8,56,800);glow(e0,VI,500);bump(e0,0,-14,300);await wait(420)};
NV.sSj2=async()=>{};
/* invocation d'une ombre : plus le pourcentage dépensé est grand, plus il y a d'effets */
NV.sSummon=async(x,pct)=>{const e=uEl(x);if(!e)return;const T=ctr(e),k=pct>=60?3:pct>=40?2:pct>=20?1:0;
 snd(110,.7+k*.2,"sawtooth",.05+k*.01,60);nz(.3,.06);
 const wv=E("wv2",T.x-100,T.y+20,200,70,"");wv.innerHTML=`<svg viewBox="0 0 200 70" width="100%" height="100%"><ellipse cx="100" cy="35" rx="96" ry="30" fill="rgba(10,2,24,.8)" stroke="${VI}" stroke-width="2" style="filter:drop-shadow(0 0 8px ${VI})"/></svg>`;
 gone(wv,[{transform:"scale(.2)",opacity:0},{transform:"scale(1)",opacity:1,offset:.35},{transform:"scale(1.2)",opacity:0}],{duration:900});
 for(let i=0;i<=k;i++)shock({x:T.x,y:T.y+40},i%2?"#c9a8ff":VI,200+i*70,700,i*130);
 smoke({x:T.x,y:T.y+10},"#120626",6+k*4,50+k*14,1000,0,60);smoke({x:T.x,y:T.y},VI,3+k*2,40,900,100,40);
 if(k>=1)gather(T,VI,8+k*4,120,700);if(k>=2){pillar({x:T.x,y:T.y+44},VI,50+k*14,200,800);ring(T,VI,3)}
 if(k>=3){flash("rgba(120,60,255,.55)",.4);shakeScr(.8);for(let i=0;i<3;i++){const p=[];let x=T.x+R(-30,30),y=T.y-90;for(let j=0;j<5;j++){p.push(x+","+y);x+=R(-14,14);y+=34}const z=E("lt",0,0,1,1,"");z.innerHTML=`<svg width="${innerWidth}" height="${innerHeight}" style="position:fixed;left:0;top:0"><polyline points="${p.join(" ")}" fill="none" stroke="#fff" stroke-width="3" style="filter:drop-shadow(0 0 8px ${VI})"/></svg>`;gone(z,[{opacity:1},{opacity:0}],{duration:300,delay:i*90})}}
 e.animate([{opacity:0,filter:"brightness(0)",transform:"translateY(14px)"},{opacity:1,filter:"brightness(.4)",offset:.6},{opacity:1,filter:"none",transform:"none"}],{duration:900,easing:"ease-out"});await wait(980)};
/* niveau supérieur : flèches qui montent */
NV.sLvl=async(u)=>{const e=uEl(u);if(!e)return;const T=ctr(e);glow(e,"#c9e4ff",600);snd(600,.25,"triangle",.05,1200);ring({x:T.x,y:T.y+30},"#c9e4ff",2.2);
 for(let i=0;i<4;i++){const c=E("chev",T.x-40+i*25,T.y+10,22,20,"");c.innerHTML=`<svg viewBox="0 0 28 24" width="100%" height="100%"><polyline points="2,18 14,6 26,18" fill="none" stroke="#fff" stroke-width="4.5" style="filter:drop-shadow(0 0 6px #7fbfff)"/><polyline points="2,26 14,14 26,26" fill="none" stroke="#7fbfff" stroke-width="3"/></svg>`;gone(c,[{transform:"translateY(20px)",opacity:0},{opacity:1,offset:.35},{transform:"translateY(-60px)",opacity:0}],{duration:760,delay:i*110})}await wait(560)};
/* résurrection en ombre : vague d'ombres noires et bleues, fumée sombre et éclairs bleus */
NV.sRez=async(x,j)=>{const e=uEl(x);if(!e)return;const T=ctr(e);const d=dim("rgba(2,2,30,.5)",.6,240);snd(80,1.2,"sawtooth",.07,40);nz(.6,.1);
 for(let i=0;i<3;i++)shock({x:T.x,y:T.y+40},i%2?"#2a6bff":"#2a0a5a",240+i*90,900,i*160);
 smoke({x:T.x,y:T.y+30},"#06021a",14,80,1300,0,70);smoke({x:T.x,y:T.y},"#2a4bff",7,60,1100,150,44);glowDisc(T,"#2a6bff",160,200,1200);
 for(let i=0;i<5;i++){const p=[];let px=T.x+R(-60,60),py=T.y-130;for(let k=0;k<6;k++){p.push(px+","+py);px+=R(-18,18);py+=34}const z=E("lt",0,0,1,1,"");z.innerHTML=`<svg width="${innerWidth}" height="${innerHeight}" style="position:fixed;left:0;top:0"><polyline points="${p.join(" ")}" fill="none" stroke="#bfe0ff" stroke-width="3" style="filter:drop-shadow(0 0 8px #2a6bff)"/></svg>`;gone(z,[{opacity:0},{opacity:1,offset:.2},{opacity:0}],{duration:360,delay:300+i*140})}
 pillar({x:T.x,y:T.y+44},"#2a6bff",60,240,1000,300);e.animate([{opacity:.15,filter:"brightness(0)"},{opacity:1,filter:"brightness(.5) saturate(2)",offset:.7},{opacity:1,filter:"none"}],{duration:1400});
 await wait(1400);await d.off(280)};
/* domaine du monarque : grand cercle noir sur tout le terrain */
NV.sDomain=async(j)=>{const e=uEl(j);const T=e?ctr(e):{x:innerWidth/2,y:innerHeight*.5};const d=dim("rgba(10,0,30,.5)",.7,300);snd(70,1.6,"sawtooth",.08,35);nz(.7,.1);
 const W=innerWidth,H=innerHeight,C={x:W/2,y:H*.56};circle(C,VI,Math.min(W*1.1,820),1800,{flat:1,spin:100,c2:"#c9a8ff",end:1.2});
 for(let i=0;i<4;i++)shock(C,i%2?"#c9a8ff":VI,300+i*180,1100,i*220);smoke(C,"#0a0214",16,Math.min(W*.4,260),1600,0,90);flash("rgba(80,30,160,.6)",.6);shakeScr(1.2);await wait(1700);await d.off(400)};
/* soif de sang : vague rouge qui part de Jin Woo vers les ennemis */
NV.sBlood=async(j)=>{const e=uEl(j);if(!e)return;const A=ctr(e),F=foesOf(j),Ts=ctrs(F);const d=dim("rgba(60,0,0,.5)",.55,240);glow(e,"#ff2030",700);snd(90,.9,"sawtooth",.07,50);
 const mid=Ts.length?{x:Ts.reduce((s,t)=>s+t.x,0)/Ts.length,y:Ts.reduce((s,t)=>s+t.y,0)/Ts.length}:{x:A.x,y:A.y-200};
 for(let i=0;i<4;i++){const l=dist(A,mid)+300,g=rot(A,mid),w=E("bw",A.x,A.y-80,l,160,`transform-origin:0 50%;background:linear-gradient(90deg,rgba(255,20,40,0),rgba(255,30,50,.55) 40%,rgba(255,80,80,.0));filter:blur(8px);border-radius:60px`);
  gone(w,[{transform:`rotate(${g}deg) scaleX(.1)`,opacity:0},{opacity:1,offset:.3},{transform:`rotate(${g}deg) scaleX(1)`,opacity:0}],{duration:900,delay:i*130,easing:"ease-out"})}
 flash("rgba(255,30,50,.55)",.5);Ts.forEach((T,i)=>{setTimeout(()=>{ring(T,"#ff2030",2.6);glow(els(F)[i],"#ff2030",600)},350+i*80)});await wait(1100);await d.off(300)};
/* rage : aura rouge */
NV.sRage=async(u)=>{const e=uEl(u);if(!e)return;const T=ctr(e);snd(110,.6,"sawtooth",.07,260);glow(e,"#ff2a1a",700);ring(T,"#ff2a1a",3);shock({x:T.x,y:T.y+36},"#ff2a1a",200,600);
 for(let i=0;i<6;i++)flame({x:T.x+R(-32,32),y:T.y+36},28,700,i*60);burst(T,"#ff5a3a",8,70);await wait(700)};
/* soin vital / protection */
NV.sHeal=async(x)=>{const e=uEl(x);if(!e)return;const T=ctr(e);glow(e,SG,700);plus(T,SG,6,1);pillar({x:T.x,y:T.y+34},SG,40,160,600);ring(T,SG,2.2);snd(560,.4,"sine",.05,900);await wait(640)};
NV.sGuard=async(x)=>{const e=uEl(x);if(!e)return;const T=ctr(e);glow(e,ST,500);ring(T,"#9ec8ff",2.6);shock({x:T.x,y:T.y+30},ST,160,500);bump(e,0,-8,260);await wait(420)};

/* ========================= BERU (violet / noir / rouge) ========================= */
const BV="#a35cff";
const wings=(A,ms,delay)=>{const l=E("wgl",A.x-210,A.y-90,210,230,"transform-origin:100% 55%"),r=E("wgr",A.x,A.y-90,210,230,"transform-origin:0 55%");l.innerHTML=WING(BV);r.innerHTML=WING(BV);r.firstChild.style.transform="scaleX(-1)";
 for(const w of[l,r])gone(w,[{transform:"scale(.2)",opacity:0},{transform:"scale(1)",opacity:1,offset:.3},{transform:"scale(1.02)",opacity:1,offset:.8},{transform:"scale(.8)",opacity:0}],{duration:ms||800,delay:delay||0,easing:"ease-out"})};
NV.sBe0=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;wings(A,700);swS();beam(A,T,BV,12,260,60);nDash(a,A,T,.55,300);await wait(200);const e=E("cl",T.x-100,T.y-44,200,88,`transform:rotate(-16deg)`);e.innerHTML=CLAW("#d9b8ff");gone(e,[{clipPath:"inset(0 100% 0 0)",opacity:1},{clipPath:"inset(0 0 0 0)",opacity:1,offset:.5},{clipPath:"inset(0 0 0 100%)",opacity:.8}],{duration:300});
 for(let i=0;i<5;i++){const dr=E("bd",T.x-3,T.y-4,6,9,"border-radius:50% 50% 50% 50%/65% 65% 35% 35%;background:#c4121b;box-shadow:0 0 6px #f00");const an=R(0,PI*2),dd=R(30,70);gone(dr,[{transform:"translate(0,0)",opacity:1},{transform:`translate(${Math.cos(an)*dd}px,${Math.sin(an)*dd+30}px)`,opacity:0}],{duration:560})}
 smoke(T,"#3a1a70",5,40,600);sparks(T,BV,5,30);hitS();bump(e0,18,0,260);await wait(380)};
NV.sBe1=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;vanish(a,1100);smoke(A,"#1a0a40",6,40,600,0,46);await wait(240);const B2={x:T.x+70,y:T.y};smoke(B2,"#1a0a40",6,40,600,0,46);
 for(let i=0;i<3;i++)ring(T,i%2?"#d9b8ff":BV,3.2-i*.6);glowDisc(T,"#5a2ac0",160,180,700);await wait(480);swS();const e=E("cl",T.x-100,T.y-44,200,88,`transform:rotate(160deg)`);e.innerHTML=CLAW("#d9b8ff");gone(e,[{clipPath:"inset(0 100% 0 0)",opacity:1},{clipPath:"inset(0 0 0 0)",opacity:1,offset:.5},{clipPath:"inset(0 0 0 100%)",opacity:.8}],{duration:300});hitS();
 await wait(180);for(let i=0;i<14;i++){const s=E("dr",T.x-4,T.y-4,8,8,`border-radius:50%;background:#fff;box-shadow:0 0 8px 3px ${BV}`);gone(s,[{transform:"translate(0,0) scale(.8)",opacity:0},{opacity:1,offset:.2},{transform:`translate(${A.x-T.x}px,${A.y-T.y}px) scale(.4)`,opacity:0}],{duration:620,delay:i*35,easing:"ease-in"})}
 glow(a,BV,700);bump(e0,-14,0,300);await wait(820)};
NV.sBe2=async(u,v)=>{const{a,A,Ts,us}=who(u,v);if(!a||!Ts.length)return;const d=dim("rgba(20,0,40,.55)",.8,280),b=bars();await closeUp(u,BV,620);
 const eyes=E("eye",A.x-16,A.y-20,32,12,"");eyes.innerHTML=`<svg viewBox="0 0 32 12" width="100%" height="100%" style="filter:drop-shadow(0 0 8px ${BV})"><ellipse cx="7" cy="6" rx="6" ry="3" fill="#e9d0ff"/><ellipse cx="25" cy="6" rx="6" ry="3" fill="#e9d0ff"/></svg>`;gone(eyes,[{opacity:0,transform:"scale(.4)"},{opacity:1,transform:"scale(1.4)",offset:.5},{opacity:0,transform:"scale(1.8)"}],{duration:500});
 snd(90,1.2,"sawtooth",.08,45);wings(A,1300);await wait(500);const f=full("");f.innerHTML=`<div style="inset:0;background:radial-gradient(circle at 50% 55%,rgba(150,60,255,0),rgba(110,30,230,.55) 70%,rgba(30,0,70,.8))"></div>`;f.firstChild.animate([{opacity:0},{opacity:1}],{duration:700,fill:"forwards"});
 vanish(a,1100);await wait(180);const C={x:innerWidth/2,y:innerHeight*.5};
 for(let i=0;i<Math.max(8,Ts.length*3);i++){const T=Ts[i%Ts.length],o={x:T.x+R(-30,30),y:T.y+R(-30,30)};beam({x:o.x-R(120,260),y:o.y+R(-90,90)},o,"#e9d0ff",6,160);slash(o,R(-60,60),R(150,220),BV,8,170);if(i%3==0){sparks(o,BV,2,26);swS()}if(i%2==0)hitS();await wait(95)}
 await wait(140);f.animate([{opacity:1},{opacity:0}],{duration:400,fill:"forwards"});setTimeout(()=>f.remove(),420);flash("rgba(150,70,255,.6)",.4);await wait(260);await d.off(240);await b.off()};
NV.sBe2b=async(u,v)=>{const{Ts}=who(u,v);const C=Ts.length?{x:Ts.reduce((s,t)=>s+t.x,0)/Ts.length,y:Ts.reduce((s,t)=>s+t.y,0)/Ts.length}:{x:innerWidth/2,y:innerHeight*.4};
 snd(70,1,"sawtooth",.09,40);nz(.6,.18);for(let i=0;i<3;i++){ring(C,i%2?"#d9b8ff":BV,4.6-i*.8);shock({x:C.x,y:C.y+40},BV,380+i*120,800,i*120)}glowDisc(C,"#8a3df0",440,300,900);
 Ts.forEach((T,i)=>{setTimeout(()=>{glowDisc(T,BV,200,200,700);burst(T,BV,12,110);smoke(T,"#3a1a70",6,50,700);ring(T,BV,3);hitS()},i*60)});
 flash("rgba(150,70,255,.9)",.55);shakeScr(1.8);burst(C,"#d9b8ff",18,170);await wait(960)};

/* ========================= IGRIS (rouge) ========================= */
const RD="#ff3040";
NV.sIg0=async(u,v)=>{const{a,A,Ts}=who(u,v);if(!a||!Ts.length)return;swS();nDash(a,A,Ts[0],.4,320);beam({x:Ts[0].x-150,y:Ts[0].y},{x:Ts[Ts.length-1].x+150,y:Ts[Ts.length-1].y},RD,9,260,40);await wait(160);Ts.forEach((T,i)=>{slash(T,-8,230,RD,11,230,i*80);setTimeout(()=>{sparks(T,RD,4,30);hitS()},i*80+120)});await wait(420)};
NV.sIg1=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;nDash(a,A,T,.4,900);const an=[-40,30,-15,50];for(let i=0;i<4;i++){swS();slash(T,an[i],200,RD,9,190);sparks(T,RD,3,28);hitS();await wait(130)}
 slash({x:T.x,y:T.y-10},90,300,"#fff",13,250);shakeScr(1);for(let i=0;i<3;i++)shock({x:T.x,y:T.y+44},RD,200+i*70,600,i*100);ring(T,RD,3.2);burst(T,RD,12,100);bump(e0,0,14,300);await wait(420)};
NV.sIg2=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;const d=dim("rgba(40,0,6,.5)",.6,240);glow(a,RD,500);slash({x:A.x,y:A.y-20},0,120,"#fff",8,200);slash({x:A.x,y:A.y-20},90,120,"#fff",8,200,60);await wait(320);
 vanish(a,900);for(let i=0;i<5;i++){const an=(i%2?1:-1)*R(10,40),o=(i%2?-1:1);beam({x:T.x-o*240,y:T.y+R(-40,40)},{x:T.x+o*240,y:T.y+R(-40,40)},RD,11,170);slash(T,an,260,RD,10,180);sparks(T,RD,2,30);swS();await wait(110)}
 flash("rgba(255,50,70,.75)",.4);slash({x:T.x,y:T.y-10},90,340,"#fff",16,300);hitS();shakeScr(1.5);ring(T,RD,4);shock({x:T.x,y:T.y+44},RD,300,600);burst(T,RD,16,130);bump(e0,0,16,340);await wait(500);await d.off(240)};

/* ========================= IRON (acier / bleu nuit) ========================= */
const IB="#6f9bff";
const axe=(T,sz,col)=>{const e=E("ax",T.x-sz/2,T.y-sz,sz,sz*1.5,"transform-origin:50% 90%");e.innerHTML=AXE(col);return e};
NV.sIr0=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;const ax=axe({x:T.x,y:T.y+10},120,IB);gone(ax,[{transform:"rotate(-85deg)",opacity:0},{opacity:1,offset:.15},{transform:"rotate(-85deg)",opacity:1,offset:.35},{transform:"rotate(28deg)",opacity:1,offset:.6},{transform:"rotate(28deg)",opacity:0}],{duration:620,easing:"ease-in"});swS();await wait(400);hitS();shakeScr(1.2);shock({x:T.x,y:T.y+40},IB,240,520);ring(T,IB,3);burst(T,"#dfe8ff",9,90);smoke(T,"#5a6482",4,40,600);bump(e0,0,12,280);await wait(340)};
NV.sIr1=async(u,v)=>{const{a,A,us,Ts}=who(u,v);if(!a)return;const ax=axe({x:A.x+8,y:A.y+30},120,IB);gone(ax,[{transform:"translateY(-120px) rotate(-30deg)",opacity:0},{transform:"translateY(0) rotate(0deg)",opacity:1,offset:.3},{transform:"translateY(0)",opacity:1,offset:.8},{opacity:0}],{duration:900,easing:"ease-in"});await wait(260);hitS();shock({x:A.x,y:A.y+44},IB,260,600);
 Ts.forEach((T,i)=>{setTimeout(()=>{const s=E("bar",T.x-52,T.y-58,104,116,"");s.innerHTML=`<svg viewBox="0 0 100 110" width="100%" height="100%" style="filter:drop-shadow(0 0 8px ${IB})"><path d="M50 4L92 20V56C92 84 70 100 50 106C30 100 8 84 8 56V20Z" fill="rgba(20,10,60,.4)" stroke="${IB}" stroke-width="3"/><path d="M50 18L80 28V56C80 76 66 88 50 94C34 88 20 76 20 56V28Z" fill="none" stroke="#7a3df0" stroke-width="1.6"/></svg>`;
  gone(s,[{transform:"scale(.2)",opacity:0},{transform:"scale(1.05)",opacity:1,offset:.35},{transform:"scale(1)",opacity:.9,offset:.75},{opacity:0}],{duration:800});smoke({x:T.x,y:T.y+30},"#2a1060",3,30,600,0,28)},300+i*90)});await wait(1000)};
NV.sIr2=async(u,v)=>{const{a,A,Ts,us}=who(u,v);if(!a||!Ts.length)return;a.animate([{transform:"none"},{transform:"translateY(-70px) scale(1.1)",offset:.45},{transform:"translateY(-70px) scale(1.1)",offset:.6},{transform:"none"}],{duration:900,easing:"ease-in-out"});snd(140,.5,"sine",.06,300);await wait(560);hitS();shakeScr(1.8);nz(.4,.2);
 shock(A,IB,420,700);Ts.forEach((T,i)=>{setTimeout(()=>{shock({x:T.x,y:T.y+40},"#7a3df0",240,600);smoke(T,"#1a0a40",7,60,800,0,50);smoke(T,"#6a3df0",3,40,700);ring(T,IB,3);burst(T,"#9b8cff",9,90);bump(els(us)[i],0,12,280)},i*60)});await wait(800)};

/* ========================= TANK (glace / violet) ========================= */
const IC="#8fe3ff";
const shards=(T,col,n,r)=>{n=N(n);for(let i=0;i<n;i++){const s=R(8,16),an=R(0,PI*2),dd=r*R(.5,1.2),e=E("ice",T.x-s/2,T.y-s,s,s*2,`background:linear-gradient(180deg,#fff,${col});clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%);filter:drop-shadow(0 0 5px ${col})`);gone(e,[{transform:"translate(0,0) rotate(0) scale(.4)",opacity:1},{transform:`translate(${Math.cos(an)*dd}px,${Math.sin(an)*dd}px) rotate(${R(-120,120)}deg) scale(1)`,opacity:0}],{duration:R(450,800)})}};
NV.sTk0=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;swS();nDash(a,A,T,.42,320);await wait(200);const e=E("cl",T.x-100,T.y-44,200,88,`transform:rotate(-12deg)`);e.innerHTML=CLAW(IC);gone(e,[{clipPath:"inset(0 100% 0 0)",opacity:1},{clipPath:"inset(0 0 0 0)",opacity:1,offset:.5},{clipPath:"inset(0 0 0 100%)",opacity:.8}],{duration:320});shards(T,IC,10,90);sparks(T,"#fff",4,30);hitS();bump(e0,16,0,260);await wait(340)};
NV.sTk1=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;nz(.4,.1);nDash(a,A,T,.88,440);await wait(280);hitS();shakeScr(1.3);shock({x:T.x,y:T.y+40},"#9b7cff",220,520);smoke(T,"#6a4ac0",6,50,700);burst(T,"#cdbbff",10,90);bump(e0,30,-4,380);
 for(let i=0;i<3;i++){const s=E("stn",T.x-10,T.y-80,20,20,"");s.innerHTML=STAR4("#ffe566");s.style.filter="drop-shadow(0 0 5px #ffd24a)";gone(s,[{transform:`rotate(${i*120}deg) translateX(30px) rotate(${-i*120}deg)`,opacity:0},{opacity:1,offset:.2},{transform:`rotate(${i*120+720}deg) translateX(30px) rotate(${-i*120-720}deg)`,opacity:.9,offset:.9},{opacity:0}],{duration:1100,easing:"linear"})}
 await wait(560)};
NV.sTk2=async(u,v)=>{const{a,A,Ts,us}=who(u,v);if(!a||!Ts.length)return;glow(a,"#9b7cff",500);ring(A,IC,3);snd(100,.8,"sawtooth",.08,60);nz(.5,.1);await wait(450);
 const far=Ts.reduce((m,t)=>dist(A,t)>dist(A,m)?t:m,Ts[0]);nDash(a,A,far,.95,640);const g=rot(A,far),l=dist(A,far)+300;
 const w=E("iw",A.x,A.y-120,l,240,`transform-origin:0 50%;background:linear-gradient(90deg,rgba(143,227,255,0),rgba(143,227,255,.6) 30%,rgba(60,20,120,.7) 70%,rgba(30,10,60,0));filter:blur(6px);border-radius:80px`);
 gone(w,[{transform:`rotate(${g}deg) scaleX(.1)`,opacity:0},{opacity:1,offset:.3},{transform:`rotate(${g}deg) scaleX(1)`,opacity:.9,offset:.7},{opacity:0}],{duration:900,easing:"ease-in"});
 Ts.forEach((T,i)=>{setTimeout(()=>{shards(T,IC,10,100);ring(T,IC,3);smoke(T,"#3a1a70",4,40,600);glow(els(us)[i],IC,500);hitS()},320+i*110)});shakeScr(1);await wait(1000)};

/* ========================= TUSK (violet) ========================= */
const TV="#b07cff";
NV.sTu0=async(u,v)=>{const{a,A,T}=who(u,v);if(!a||!T)return;glow(a,TV,300);await wait(140);orb(A,T,TV,30,380);await wait(370);ring(T,TV,2.4);burst(T,TV,8,60);hitS();await wait(220)};
NV.sTu1=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;snd(260,.6,"triangle",.05,120);circle({x:T.x,y:T.y+36},TV,180,1100,{flat:1,spin:160,c2:"#e0cdff"});await wait(480);
 for(let i=0;i<3;i++){const sz=170-i*30,e=E("gr",T.x-sz/2,T.y-sz/2,sz,sz,`border-radius:50%;border:3px solid ${TV};box-shadow:0 0 14px ${TV}`);gone(e,[{transform:"scale(1.8)",opacity:0},{opacity:1,offset:.3},{transform:"scale(.3)",opacity:0}],{duration:620,delay:i*120,easing:"ease-in"})}
 for(let i=0;i<6;i++){const l=E("dl",T.x-60+i*24,T.y-120,3,120,`background:linear-gradient(180deg,transparent,${TV})`);gone(l,[{transform:"translateY(-30px)",opacity:0},{opacity:1,offset:.4},{transform:"translateY(60px)",opacity:0}],{duration:520,delay:i*50})}
 e0&&e0.animate([{transform:"none"},{transform:"translateY(10px) scaleY(.88)",offset:.4},{transform:"translateY(10px) scaleY(.88)",offset:.7},{transform:"none"}],{duration:900});hitS();shock({x:T.x,y:T.y+40},TV,200,600);await wait(820)};
NV.sTu2=async(u,v)=>{const{a,A,Ts,us}=who(u,v);if(!a||!Ts.length)return;const d=dim("rgba(24,6,50,.5)",.6,260);glow(a,TV,700);const W=innerWidth,S={x:W*.15,y:-60};snd(90,1.2,"sawtooth",.07,50);await wait(500);
 const mid={x:Ts.reduce((s,t)=>s+t.x,0)/Ts.length,y:Ts.reduce((s,t)=>s+t.y,0)/Ts.length},sz=Math.min(220,W*.5),m=E("met",S.x-sz/2,S.y-sz/2,sz,sz,`border-radius:50%;background:radial-gradient(circle at 38% 34%,#fff 0,#e4d2ff 12%,${TV} 38%,#3a1a80 70%,#12062a 100%);box-shadow:0 0 50px 20px ${TV},0 0 120px 50px rgba(120,60,255,.6)`);
 const dx=mid.x-S.x,dy=mid.y-S.y;for(let i=1;i<=6;i++){const t=E("mt2",S.x-sz*.3,S.y-sz*.3,sz*.6,sz*.6,`border-radius:50%;background:radial-gradient(circle,${TV},transparent 70%);filter:blur(4px)`);gone(t,[{transform:"translate(0,0)",opacity:0},{opacity:.6/i*2,offset:.2},{transform:`translate(${dx*.9}px,${dy*.9}px)`,opacity:0}],{duration:700,delay:i*40,easing:"ease-in"})}
 gone(m,[{transform:"translate(0,0) scale(.4)",opacity:0},{opacity:1,offset:.1},{transform:`translate(${dx}px,${dy}px) scale(1)`,opacity:1}],{duration:760,easing:"ease-in"});await wait(750);
 flash("rgba(150,90,255,.85)",.5);shakeScr(1.6);nz(.5,.2);Ts.forEach((T,i)=>{ring(T,TV,3.6);shock({x:T.x,y:T.y+40},TV,300,700);burst(T,TV,12,120);smoke(T,"#3a1a80",6,60,800);glow(els(us)[i],TV,600)});ring(mid,"#fff",4);await wait(800);await d.off(260)};

/* ========================= KAISEL (violet sombre) ========================= */
const KD="#7a3df0";
NV.sKa0=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;a.animate([{transform:"none"},{transform:"translateY(-60px) scale(1.1)",offset:.35},{transform:`translate(${(T.x-A.x)*.8}px,${(T.y-A.y)*.8}px) scale(1.15)`,offset:.65},{transform:"none"}],{duration:760,easing:"ease-in-out"});swS();await wait(470);
 const e=E("cl",T.x-100,T.y-44,200,88,`transform:rotate(-24deg)`);e.innerHTML=CLAW("#c9a8ff");gone(e,[{clipPath:"inset(0 100% 0 0)",opacity:1},{clipPath:"inset(0 0 0 0)",opacity:1,offset:.5},{clipPath:"inset(0 0 0 100%)",opacity:.8}],{duration:300});
 for(let i=0;i<6;i++){const dr=E("bd",T.x-3,T.y-4,6,9,"border-radius:50% 50% 50% 50%/65% 65% 35% 35%;background:#c4121b;box-shadow:0 0 6px #f00");const an=R(0,PI*2),dd=R(30,70);gone(dr,[{transform:"translate(0,0)",opacity:1},{transform:`translate(${Math.cos(an)*dd}px,${Math.sin(an)*dd+30}px)`,opacity:0}],{duration:560})}
 smoke(T,"#2a1060",5,40,600);hitS();bump(e0,16,0,260);await wait(380)};
NV.sKa1=async(u,v)=>{const{a,A,Ts,us}=who(u,v);if(!a||!Ts.length)return;a.animate([{transform:"none"},{transform:"translateY(-56px) scale(1.12)",offset:.4},{transform:"translateY(-56px) scale(1.12)",offset:.8},{transform:"none"}],{duration:1100});snd(100,.9,"sawtooth",.07,50);await wait(420);
 Ts.forEach((T,i)=>{const l=dist(A,T)+40,g=rot(A,T),e=E("cone",A.x,A.y-70,l,140,`transform-origin:0 50%;background:linear-gradient(90deg,rgba(255,255,255,.9),${KD} 25%,rgba(60,20,140,.6) 70%,transparent);clip-path:polygon(0 42%,100% 0,100% 100%,0 58%);filter:blur(2px) drop-shadow(0 0 12px ${KD})`);
  gone(e,[{transform:`rotate(${g}deg) scaleX(.1)`,opacity:0},{opacity:1,offset:.3},{transform:`rotate(${g}deg) scaleX(1)`,opacity:.9,offset:.7},{opacity:0}],{duration:640,delay:i*60,easing:"ease-out"});
  setTimeout(()=>{smoke(T,"#2a1060",5,50,700);burst(T,KD,8,80);ring(T,KD,2.8);glow(els(us)[i],KD,500);hitS()},300+i*60)});await wait(900)};
NV.sKa2=async(u,v)=>{const{a,A,Ts}=who(u,v);if(!a||!Ts.length)return;const d=dim("rgba(20,4,50,.55)",.7,260),b=bars();snd(90,1.2,"sawtooth",.08,40);
 a.animate([{transform:"none"},{transform:"translateY(-150px) scale(1.2)",offset:.35},{transform:"translateY(-150px) scale(1.2)",offset:.55},{transform:"translate(0,20px) scale(1)",offset:.75},{transform:"none"}],{duration:1500,easing:"ease-in-out"});await wait(700);
 const mid={x:Ts.reduce((s,t)=>s+t.x,0)/Ts.length,y:Ts.reduce((s,t)=>s+t.y,0)/Ts.length};beam({x:A.x,y:A.y-150},mid,KD,28,260);await wait(180);
 flash("rgba(120,60,255,.8)",.5);shakeScr(1.6);nz(.5,.2);Ts.forEach(T=>{ring(T,KD,3.6);shock({x:T.x,y:T.y+40},KD,300,700);burst(T,"#c9a8ff",10,110);smoke(T,"#1a0a40",6,60,800)});await wait(700);await d.off(260);await b.off()};
NV.sKa2b=async(u,v)=>{const{Ts,us}=who(u,v);const mid=Ts.length?{x:Ts.reduce((s,t)=>s+t.x,0)/Ts.length,y:Ts.reduce((s,t)=>s+t.y,0)/Ts.length}:{x:innerWidth/2,y:innerHeight*.4};
 snd(70,1,"sawtooth",.09,40);for(let i=0;i<3;i++){ring(mid,i%2?"#c9a8ff":KD,5-i*.9);shock({x:mid.x,y:mid.y+40},KD,420+i*120,900,i*110)}glowDisc(mid,"#5a2ac0",460,320,900);
 Ts.forEach((T,i)=>{setTimeout(()=>{glowDisc(T,KD,220,220,700);burst(T,KD,12,120);smoke(T,"#2a1060",7,60,800);hitS();glow(els(us)[i],KD,500)},i*60)});flash("rgba(110,50,230,.9)",.55);shakeScr(1.8);await wait(960)};

/* ========================= FOURMIS DE L'OMBRE (violet / noir) ========================= */
const AN="#a35cff";
const swarm=(from,to,n,ms,spread,delay)=>{n=N(n);for(let i=0;i<n;i++){const s=R(22,34),o={x:from.x+R(-spread,spread),y:from.y+R(-spread*.6,spread*.6)},t={x:to.x+R(-40,40),y:to.y+R(-34,34)},e=E("ant",o.x-s/2,o.y-s*.3,s,s*.6,"");e.innerHTML=ANT(AN);e.firstChild.style.transform=`rotate(${rot(o,t)}deg)`;
 gone(e,[{transform:"translate(0,0)",opacity:0},{opacity:1,offset:.12},{transform:`translate(${(t.x-o.x)*.5+R(-24,24)}px,${(t.y-o.y)*.5+R(-24,24)}px)`,opacity:1,offset:.55},{transform:`translate(${t.x-o.x}px,${t.y-o.y}px)`,opacity:.9,offset:.9},{opacity:0}],{duration:ms*R(.85,1.15),delay:(delay||0)+i*(ms/n*.5),easing:"ease-in"})}};
NV.sFo0=async(u,v)=>{const{a,A,T,e0}=who(u,v);if(!a||!T)return;swarm(A,T,8,520,40);await wait(520);sparks(T,AN,5,30);smoke(T,"#1a0a40",4,36,600);hitS();bump(e0,10,0,260);await wait(300)};
NV.sFo1=async(u,v)=>{const{a,A,Ts,us}=who(u,v);if(!a||!Ts.length)return;snd(120,.7,"sawtooth",.05,60);const W=innerWidth,H=innerHeight;swarm({x:A.x,y:A.y},{x:W/2,y:H*.3},24,900,120);Ts.forEach((T,i)=>swarm({x:A.x,y:A.y},T,12,800,80,i*60));await wait(800);
 Ts.forEach((T,i)=>{setTimeout(()=>{sparks(T,AN,4,34);smoke(T,"#1a0a40",4,36,600);glow(els(us)[i],AN,400);hitS()},i*60)});await wait(520)};
NV.sFo2=async(u,v)=>{const{a,A,Ts,us}=who(u,v);if(!a||!Ts.length)return;const d=dim("rgba(18,4,40,.5)",.55,240);snd(100,1,"sawtooth",.06,50);
 Ts.forEach((T,i)=>{swarm({x:A.x,y:A.y},T,16,700,70,i*50);setTimeout(()=>{const c=els(us)[i];c&&c.animate([{filter:"none"},{filter:"brightness(.2)",offset:.2},{filter:"brightness(.2)",offset:.7},{filter:"none"}],{duration:900});for(let k=0;k<12;k++){const s=26,ang=k/12*PI*2,r=40,e=E("ant",T.x-s/2,T.y-s*.3,s,s*.6,"");e.innerHTML=ANT(AN);e.firstChild.style.transform=`rotate(${ang/D2R+90}deg)`;gone(e,[{transform:`translate(${Math.cos(ang)*r}px,${Math.sin(ang)*r}px)`,opacity:0},{opacity:1,offset:.2},{transform:`translate(${Math.cos(ang+1.6)*r*.3}px,${Math.sin(ang+1.6)*r*.3}px)`,opacity:1,offset:.7},{opacity:0}],{duration:800,delay:k*30})}},620+i*50)});
 await wait(1500);flash("rgba(140,70,255,.7)",.4);Ts.forEach(T=>{ring(T,AN,3.4);shock({x:T.x,y:T.y+40},AN,260,600);burst(T,AN,12,110);smoke(T,"#1a0a40",6,56,700);hitS()});shakeScr(1);await wait(700);await d.off(240)};

/* ========================= État persistant sur les cartes de combat ========================= */
function apply(){const b=(typeof B!="undefined")?B:null;if(!b)return;
 for(const u of[...b.P,...b.E]){const e=uEl(u);if(!e)continue;
  e.classList.toggle("sol-rage",u.rgt>0&&u.hp>0);e.classList.toggle("sol-shade",!!u.shade&&u.hp>0);e.classList.toggle("sol-sh",!!u.isSh&&u.hp>0);e.classList.toggle("sol-trf",!!u.trf&&u.hp>0);e.classList.toggle("sol-wall",(u.rdt>0||(u.tnt>0&&SOLO.SOLO_NAMES.has(u.n)))&&u.hp>0);
  if(u.shade){const sp=e.querySelector(":scope > span");if(sp&&!/ ombre$/.test(sp.textContent))sp.textContent=u.n+" ombre"}
  const bd=(c,on)=>{let x=e.querySelector(":scope > .sx-bd."+c);if(on&&!x){x=document.createElement("var");x.className="sx-bd "+c;e.appendChild(x)}else if(!on&&x)x.remove()};
  bd("bld",u.bld>0&&u.hp>0);bd("acc",u.acct>0&&u.accv>0&&u.hp>0)}
 let dm=document.querySelector(".sx-dom");const on=b.dom&&(b.dom.p||b.dom.e)&&!b.over;
 if(on&&!dm){dm=document.createElement("div");dm.className="sx-dom";dm.innerHTML=`<i></i>${Array.from({length:7},(_,k)=>`<b style="left:${k*15-4}%;animation-delay:${-k*1.3}s;animation-duration:${8+k%3*2}s"></b>`).join("")}${Array.from({length:22},(_,k)=>`<s style="left:${(k*37)%100}%;animation-delay:${-(k*0.9)%7}s;animation-duration:${5+k%4*1.5}s"></s>`).join("")}<em>Domaine du monarque</em><svg class="r2" viewBox="-50 -50 100 100"><circle r="44" fill="none" stroke="#a574ff" stroke-width=".8"/><polygon points="${poly(3,40)}" fill="none" stroke="#a574ff" stroke-width=".8"/><polygon points="${poly(3,40,60)}" fill="none" stroke="#a574ff" stroke-width=".8"/></svg><svg viewBox="-50 -50 100 100"><circle r="46" fill="none" stroke="${VI}" stroke-width="1.2"/><circle r="40" fill="none" stroke="${VI}" stroke-width=".6" stroke-dasharray="3 2"/><polygon points="${poly(6,34)}" fill="none" stroke="#c9a8ff" stroke-width="1"/><polygon points="${poly(6,34,30)}" fill="none" stroke="#c9a8ff" stroke-width="1"/></svg>`;document.body.appendChild(dm)}
 if(on&&dm){const r=[...b.P,...b.E].map(uEl).filter(Boolean).map(e=>e.getBoundingClientRect()),sy=window.scrollY||0;
  const H=Math.max(document.documentElement.scrollHeight,document.body.scrollHeight);
  if(r.length){const t=Math.min(...r.map(x=>x.top)),bt=Math.max(...r.map(x=>x.bottom));dm.style.setProperty("--cy",Math.round(sy+(t+bt)/2)+"px")}
  dm.style.height=H+"px"}
 else if(!on&&dm)dm.remove()}
window.addEventListener("resize",()=>{try{apply()}catch(e){}});
if(typeof render=="function"){const _r=render;render=function(){const r=_r.apply(this,arguments);try{apply()}catch(e){}return r}}
/* Outils d’animation réutilisables par d’autres boosters (ex. permanent-fx.js) */
window.SXH={E,go,gone,full,wait,who,els,foesOf,alliesOf,shakeScr,hitS,swS,snd,nz,flash,rot,dist,glow,bump,slash,orb,beam,burst,sparks,smoke,shock,ring,circle,pillar,plus,gather,glowDisc,dim,bars,closeUp,vanish,N,R,ctrs,STAR4};
/* Transformation du tigre blanc : son coupé pendant l’animation */
if(NV.sBy2){const f=NV.sBy2;NV.sBy2=(u,v)=>(window.SGHUSH||(f=>f()))(()=>f(u,v))}
})();
