/* =====================================================================
   Drop de FRIEREN (LR) — « La magie de la grande mage millénaire »
   Remplace l’ancienne animation (Zoltraak) : même nom de fichier, même chargement.
   Ne touche ni aux taux, ni à la pity, ni au tirage. La carte affichée est la vraie carte du jeu (kard) ;
   tous les effets passent derrière ou à côté d’elle. Aucun bouton ajouté.
   Réglages : objet T ci-dessous (temps en secondes).
   ===================================================================== */
(function(){
"use strict";
const NAME="Frieren";
const T={WAVE:4.1,BURST:5.3,CARD:5.45,SPIN:6.5,NAME:7.2,TITLE:7.85,END:8.7};

const RUNES=[
 [[0,-1,0,1],[0,-1,.7,-.4],[0,0,-.7,.5]],[[-.6,-1,.6,0],[.6,0,-.6,1],[-.6,-1,-.6,1]],
 [[0,-1,.7,0],[.7,0,0,1],[0,1,-.7,0],[-.7,0,0,-1]],[[-.6,-1,-.6,1],[.6,-1,.6,1],[-.6,.3,.6,-.3]],
 [[0,-1,0,1],[-.7,-.5,0,0],[.7,-.5,0,0]],[[-.7,-1,.7,-1],[0,-1,0,1],[0,.1,.7,.7]],
 [[-.6,1,0,-1],[0,-1,.6,1],[-.35,.2,.35,.2]],[[.5,-1,-.5,-.3],[-.5,-.3,.5,.4],[.5,.4,-.5,1]]];

const st=document.createElement("style");
st.textContent=`
#ov.fz-on{background:transparent}
#ov.fz-on>.grid,#ov.fz-on>.spot,#ov.fz-on>.bt{visibility:hidden}
#ov.fz-on>.skip{z-index:12;top:calc(14px + env(safe-area-inset-top,0px))}
.fz{--cw:min(54vw,33vh,270px);--ch:calc(var(--cw) * 4 / 3);position:absolute;inset:0;z-index:8;overflow:hidden;color:#fff;font-family:Georgia,"Times New Roman",serif;transition:opacity .28s}
.fz.out{opacity:0}
.fz>*{position:absolute}
.fz-bg{inset:0;background:radial-gradient(ellipse at 50% 46%,#10275a 0%,#08153a 42%,#030918 100%);animation:fzBg 2.6s ease-in-out both}
@keyframes fzBg{0%{opacity:0}40%{opacity:.62}100%{opacity:.98}}
.fz-stage{inset:0;animation:fzWarp 1.3s ${T.WAVE}s ease-in-out both,fzShake .55s ${T.BURST}s both}
.fz-stage>*{position:absolute}
@keyframes fzWarp{0%,100%{transform:none}22%{transform:skewX(.9deg) scale(1.012)}48%{transform:skewX(-.9deg) scaleY(1.02)}74%{transform:skewX(.5deg) scale(1.008)}}
@keyframes fzShake{15%{translate:-6px 4px}35%{translate:5px -5px}55%{translate:-3px -2px}80%{translate:2px 2px}}
.fz-cv{inset:0;width:100%;height:100%;pointer-events:none}
.fz-slot{left:50%;top:46%;width:var(--cw);height:var(--ch);margin:calc(var(--ch) / -2) 0 0 calc(var(--cw) / -2);perspective:900px}
.fz-in,.fz-3d{position:absolute;inset:0}
.fz-in{animation:fzCard 1.15s ${T.CARD}s cubic-bezier(.16,.8,.25,1) both}
@keyframes fzCard{0%{opacity:0;transform:scale(.55);filter:blur(14px) brightness(3.2)}35%{opacity:1;filter:blur(4px) brightness(1.9)}75%{transform:scale(1.05)}100%{opacity:1;transform:none;filter:none}}
.fz-3d{animation:fz3d 1.5s ${T.SPIN}s ease-in-out both}
@keyframes fz3d{0%,100%{transform:none}35%{transform:rotateY(-21deg) rotateX(5deg) scale(1.03)}72%{transform:rotateY(15deg) rotateX(-3deg) scale(1.03)}}
.fz-halo{position:absolute;inset:-4px;border-radius:13px;box-shadow:0 0 0 1.5px rgba(255,255,255,.92),0 0 16px 3px #8fd3ff,0 0 50px 13px rgba(110,185,255,.55),0 0 90px 26px rgba(243,220,154,.3);animation:fzHalo 2.2s ease-in-out infinite alternate}
@keyframes fzHalo{from{opacity:.62}to{opacity:1}}
.fz-slot .k{position:absolute;inset:0;width:100%;height:100%;box-sizing:border-box;animation:none!important;font-size:16px;box-shadow:0 0 14px 2px #7cc4ff}
.fz-slot .k small{font-size:17px;top:6px;left:9px}
.fz-slot .k span{font-size:16px;font-family:system-ui,sans-serif;padding-bottom:8px}
.fz-slot .k .sp{font-size:18px;top:7px}
.fz-wave{top:-12%;bottom:-12%;left:0;width:62%;pointer-events:none;transform:translateX(-125%) skewX(-14deg);background:linear-gradient(90deg,transparent 0,rgba(90,170,255,.22) 28%,rgba(255,255,255,.88) 52%,rgba(150,205,255,.42) 72%,transparent 100%);animation:fzWave 1.3s ${T.WAVE}s cubic-bezier(.45,0,.4,1) forwards}
.fz-wave.w2{width:30%;background:linear-gradient(90deg,transparent,rgba(185,163,255,.3) 45%,rgba(255,255,255,.5) 60%,transparent);animation-delay:${T.WAVE+.22}s}
@keyframes fzWave{to{transform:translateX(235%) skewX(-14deg)}}
.fz-flash{inset:0;pointer-events:none;opacity:0;background:radial-gradient(circle at 50% 46%,#fff 0%,#e6f4ff 24%,#8fd0ff 55%,rgba(40,90,190,.75) 100%);animation:fzFlash 1.25s ${T.BURST}s ease-out both}
@keyframes fzFlash{0%{opacity:0}9%{opacity:.97}34%{opacity:.7}100%{opacity:0}}
.fz-txt{isolation:isolate;left:0;right:0;top:calc(46% + var(--ch) / 2 + 14px);display:flex;flex-direction:column;align-items:center;gap:clamp(4px,1.2vh,10px);pointer-events:none}
.fz-txt::before{content:"";position:absolute;z-index:-1;left:50%;width:min(100%,460px);translate:-50% 0;top:-18px;bottom:-14px;background:radial-gradient(ellipse at 50% 50%,rgba(3,9,26,.82) 0%,rgba(3,9,26,.5) 50%,transparent 70%);animation:fzFade 1s ${T.NAME-.3}s both}
.fz-name{white-space:nowrap;font-size:clamp(28px,min(10vw,6.6vh),58px);line-height:1;letter-spacing:.26em;margin-right:-.26em;color:#fbf6e2}
.fz-name i{display:inline-block;font-style:normal;text-shadow:0 0 6px #fff,0 0 18px #8fd3ff,0 0 38px #4f9bff;animation:fzLet .9s cubic-bezier(.2,.7,.3,1) both,fzBreath 3s ease-in-out infinite alternate}
@keyframes fzLet{from{opacity:0;transform:translateY(14px) scale(1.25);filter:blur(9px)}to{opacity:1;transform:none;filter:blur(0)}}
@keyframes fzBreath{from{text-shadow:0 0 6px #fff,0 0 16px #8fd3ff,0 0 34px #4f9bff}to{text-shadow:0 0 8px #fff,0 0 24px #bfe3ff,0 0 52px #f3dc9a}}
.fz-sub{display:flex;align-items:center;gap:12px;animation:fzFade .9s ${T.TITLE}s both}
.fz-sub b{font-weight:400;font-size:clamp(11px,min(3.7vw,2.6vh),19px);letter-spacing:.3em;margin-right:-.3em;color:#f3dc9a;text-shadow:0 0 10px rgba(243,220,154,.7),0 0 22px rgba(110,185,255,.55);white-space:nowrap}
.fz-sub s{display:block;width:clamp(26px,9vw,70px);height:1px;text-decoration:none;background:linear-gradient(90deg,transparent,#f3dc9a);transform-origin:right;animation:fzLine .9s ${T.TITLE}s ease-out both}
.fz-sub s+b+s{background:linear-gradient(90deg,#f3dc9a,transparent);transform-origin:left}
@keyframes fzLine{from{transform:scaleX(0)}to{transform:none}}
.fz-shiny{font-size:12px;letter-spacing:.2em;color:#cfe6ff;animation:fzFade .8s ${T.TITLE+.3}s both}
@keyframes fzFade{from{opacity:0}to{opacity:1}}
.fz .fz-go{left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));translate:-50% 0;min-width:190px;font:700 16px system-ui,sans-serif;background:linear-gradient(90deg,#2b63c9,#5aa9f0 55%,#b9a3ff);border:1px solid #f3dc9a;box-shadow:0 0 18px #4f9bff;animation:fzFade .4s ${T.END}s both}
.fz.calm .fz-stage,.fz.calm .fz-3d{animation:none}
.fz.calm .fz-wave{display:none}
.fz.calm .fz-flash{filter:opacity(.35);animation-duration:1.6s}
@media(max-height:520px){.fz-txt{top:calc(46% + var(--ch) / 2 + 4px)}.fz .fz-go{left:auto;right:14px;translate:none;min-width:0}}
`;
document.head.appendChild(st);

/* canvas placé DERRIÈRE la carte : cercles runiques, mana, vague, rayons, libération, particules */
function startFx(root,cv,slot,calm){
 const g=cv.getContext("2d");if(!g)return;
 const R=(a,b)=>a+Math.random()*(b-a),TAU=Math.PI*2;
 const small=Math.min(innerWidth,innerHeight)<600,N=n=>Math.round(n*(calm?.4:small?.65:1));
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-clamp(x),3),sm=x=>{x=clamp(x);return x*x*(3-2*x)};
 const sprite=(a,b)=>{const s=document.createElement("canvas");s.width=s.height=64;const x=s.getContext("2d"),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,a);gr.addColorStop(.3,b);gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(0,0,64,64);return s};
 const GOLD=sprite("#fffdf0","rgba(243,205,120,.7)"),BLUE=sprite("#f4fbff","rgba(100,180,255,.7)"),WHITE=sprite("#fff","rgba(200,230,255,.6)"),VIO=sprite("#f6f0ff","rgba(170,140,255,.6)");
 let W=0,H=0,cx=0,cy=0,cw=0,ch=0,lw=0,lh=0,C=[],fil=[];
 const dot=(s,x,y,r,al)=>{if(al<=0.003||r<=0)return;g.globalAlpha=Math.min(1,al);g.drawImage(s,x-r,y-r,r*2,r*2)};
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 const mk=(t0,dur,r,kind,spd,dir,glow,core)=>({t0,dur,r,kind,spd,dir,glow,core,ang:R(0,TAU)});
 function build(){
  const R1=Math.hypot(cw,ch)*.64,Rg=Math.hypot(W,H)*.46;
  C=[mk(.4,1.9,R1,"A",.2,1,"#f3dc9a","#fff6d8"),mk(2.2,1.3,R1*1.3,"B",.15,-1,"#6fbcff","#e8f6ff"),mk(2.55,1.3,R1*.84,"C",.32,-1,"#a58bff","#f0eaff"),
   mk(2.9,1.3,R1*1.68,"D",.1,1,"#f3dc9a","#fff6d8"),mk(T.WAVE,1.2,Rg,"G",.05,-1,"#74c2ff","#ffffff")];
  /* filaments de mana : courbes qui convergent depuis les bords */
  fil=Array.from({length:N(18)},(_,i)=>{const a=i/N(18)*TAU+R(-.15,.15),d=Math.hypot(W,H)*.62,sx=cx+Math.cos(a)*d,sy=cy+Math.sin(a)*d,ex=cx+Math.cos(a)*cw*.3,ey=cy+Math.sin(a)*cw*.3,
   bend=R(.25,.5)*d*(i%2?1:-1),mx=(sx+ex)/2-Math.sin(a)*bend,my=(sy+ey)/2+Math.cos(a)*bend;
   return{sx,sy,mx,my,ex,ey,o:Math.random(),v:R(.18,.34),c:i%2?BLUE:GOLD}})}
 const size=()=>{const r=root.getBoundingClientRect(),d=Math.min(window.devicePixelRatio||1,small?1.5:2);
  W=r.width;H=r.height;cw=slot.offsetWidth;ch=slot.offsetHeight;cx=W/2;cy=H*.46;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);build()};
 const dust=Array.from({length:N(90)},(_,i)=>({x:Math.random(),y:Math.random(),v:R(.01,.035),s:R(1.6,5),w:R(0,TAU),f:R(1,3),c:i%3?(i%3==1?BLUE:GOLD):WHITE}));
 const orb=Array.from({length:N(50)},(_,i)=>({a:R(0,TAU),r:R(.62,1.2),v:R(.14,.38)*(i%2?1:-1),y:R(-.6,.6),s:R(3,8),w:R(0,TAU),c:i%3?(i%3==1?WHITE:BLUE):GOLD}));
 const bur=Array.from({length:N(130)},(_,i)=>({a:R(0,TAU),v:R(.25,1),s:R(3,9),c:i%4?GOLD:WHITE,sw:R(-.5,.5)}));
 const beams=Array.from({length:N(16)},(_,i)=>({a:i/N(16)*TAU+R(-.08,.08),d:R(0,.5)}));
 const rays=Array.from({length:14},(_,i)=>({a:i/14*TAU,w:R(.03,.07),p:R(0,TAU)}));
 /* tracés */
 const glyph=(i,x,y,s,rot)=>{const c=Math.cos(rot),n=Math.sin(rot);for(const l of RUNES[i%8]){const ax=l[0]*s*.6,ay=l[1]*s,bx=l[2]*s*.6,by=l[3]*s;g.moveTo(x+ax*c-ay*n,y+ax*n+ay*c);g.lineTo(x+bx*c-by*n,y+bx*n+by*c)}};
 const sk=(w,gl,co,al)=>{g.globalAlpha=al*.17;g.lineWidth=w*4.5;g.strokeStyle=gl;g.stroke();g.globalAlpha=al;g.lineWidth=w;g.strokeStyle=co;g.stroke()};
 const ring=(r,w,p,c,al)=>{g.beginPath();g.arc(0,0,r,0,TAU*p);sk(w,c.glow,c.core,al)};
 const band=(r,n,s,p,c,al)=>{g.beginPath();for(let i=0;i<n;i++)if(i/n<p){const a=i/n*TAU;glyph(i,Math.cos(a)*r,Math.sin(a)*r,s,a+Math.PI/2)}sk(1.2,c.glow,c.core,al)};
 const star=(n,k,r,p,c,al,w)=>{const d=gcd(n,k),per=n/d;g.beginPath();for(let s=0;s<d;s++)for(let i=0;i<=per;i++){const a=(((s+i*k)%n)/n)*TAU-Math.PI/2,x=Math.cos(a)*r,y=Math.sin(a)*r;i?g.lineTo(x,y):g.moveTo(x,y)}sk(w||1.2,c.glow,c.core,al*p)};
 const ticks=(n,r1,r2,p,c,al)=>{g.beginPath();for(let i=0;i<n;i++)if(i/n<p){const a=i/n*TAU,co=Math.cos(a),si=Math.sin(a);g.moveTo(co*r1,si*r1);g.lineTo(co*r2,si*r2)}sk(1,c.glow,c.core,al)};
 function circ(c,t,al){
  const p=ease((t-c.t0)/c.dur);if(p<=0)return;const r=c.r;
  g.save();g.translate(cx,cy);g.rotate(c.ang);g.lineCap="round";
  switch(c.kind){
   case"A":ring(r,1.8,p,c,al);ring(r*.9,1,p,c,al*.7);band(r*.95,28,r*.028,p,c,al*.9);star(6,2,r*.9,p,c,al*.8);break;
   case"B":ring(r,1.6,p,c,al);g.setLineDash([3,7]);ring(r*.96,1,p,c,al*.8);g.setLineDash([]);ticks(72,r*.9,r*.995,p,c,al*.7);star(8,3,r*.9,p,c,al*.75);break;
   case"C":ring(r,1.6,p,c,al);ring(r*.92,1,p,c,al*.7);star(5,2,r*.92,p,c,al*.85);band(r*.97,16,r*.038,p,c,al*.9);break;
   case"D":ring(r,1.3,p,c,al);band(r*.96,18,r*.05,p,c,al*.85);g.setLineDash([2,8]);ring(r*.9,1,p,c,al*.7);g.setLineDash([]);star(12,5,r*.88,p,c,al*.6,1);break;
   default:ring(r,2.4,p,c,al);ring(r*.97,1,p,c,al*.7);band(r*.985,44,r*.02,p,c,al*.9);star(12,5,r*.93,p,c,al*.55);star(9,2,r*.62,p,c,al*.4);ring(r*.7,1,p,c,al*.5);ticks(120,r*.9,r*.94,p,c,al*.5)}
  g.restore()}
 let last=performance.now();const t0=last;
 function frame(now){
  if(!cv.isConnected)return;
  const t=(now-t0)/1000,dt=Math.min(.05,(now-last)/1000);last=now;
  if(root.clientWidth!=lw||root.clientHeight!=lh){size();lw=root.clientWidth;lh=root.clientHeight}
  g.clearRect(0,0,W,H);g.globalCompositeOperation="lighter";g.lineJoin="round";
  const boom=t-T.BURST,far=Math.hypot(W,H)*.6;
  const build_=clamp((t-.8)/(T.BURST-.8)),accel=boom<0?1+4*build_*build_:1.3-.3*clamp(boom/2);
  const mul=boom<0?.55+.45*build_:.78;
  /* poussière magique dorée et bleue */
  const dIn=clamp(t/1.6);
  for(const d of dust){const y=((d.y-t*d.v)%1+1)%1,x=d.x+Math.sin(t*.6+d.w)*.012;dot(d.c,x*W,y*H,d.s*(1.2+.5*Math.sin(t*d.f+d.w)),dIn*(.35+.4*Math.sin(t*d.f*1.3+d.w)**2))}
  /* lumière blanche qui rayonne du centre */
  const q=clamp(t/T.BURST);dot(WHITE,cx,cy,cw*(.35+1.1*q*q),(.18+.4*q*q)*(boom<0?1:.5));
  /* filaments de mana */
  if(t>1.9&&boom<.5){const fa=sm((t-1.9)/1.2)*(1-clamp(boom/.5));
   for(const f of fil){g.globalAlpha=fa*.22;g.beginPath();g.moveTo(f.sx,f.sy);g.quadraticCurveTo(f.mx,f.my,f.ex,f.ey);g.lineWidth=1;g.strokeStyle="#bfe3ff";g.stroke();
    for(let j=0;j<3;j++){const k=((t*f.v*(1+build_)+f.o+j/3)%1),e=k*k,u=1-e,x=u*u*f.sx+2*u*e*f.mx+e*e*f.ex,y=u*u*f.sy+2*u*e*f.my+e*e*f.ey;dot(f.c,x,y,4+6*k,fa*Math.sin(k*Math.PI)*.95)}}}
  /* cercles runiques */
  for(const c of C){c.ang+=dt*c.spd*c.dir*accel;let al=mul;
   if(c.kind=="G"){const lit=boom<0?sm((t-T.WAVE)/1.1):1;al=boom<0?lit:.3+.06*Math.sin(t*1.6)}
   circ(c,t,al)}
  /* démonstration de puissance : symboles sur les bords et rayons convergents */
  if(t>T.WAVE&&boom<0){const e=sm((t-T.WAVE-.1)/.4)*(1-sm((t-T.BURST+.5)/.5)),s=Math.max(22,Math.min(42,W*.07));
   if(e>0)for(let i=0;i<14;i++){const x=i%2?W-s*.9:s*.9,y=H*(.1+.8*Math.floor(i/2)/6);dot(BLUE,x,y,s*1.1,e*.5);g.globalAlpha=e*.95;g.beginPath();glyph(i+(t*3|0),x,y,s*.55,0);g.lineWidth=1.8;g.strokeStyle="#eaf6ff";g.stroke()}
   const bq=clamp((t-T.WAVE-.2)/(T.BURST-T.WAVE-.3));
   for(const b of beams){const head=far*(1-ease(bq))*(1-b.d*.5)+cw*.55,tail=head+far*.45,c=Math.cos(b.a),s2=Math.sin(b.a),gr=g.createLinearGradient(cx+c*head,cy+s2*head,cx+c*tail,cy+s2*tail);
    gr.addColorStop(0,"rgba(235,248,255,.95)");gr.addColorStop(1,"rgba(110,185,255,0)");g.globalAlpha=Math.min(1,bq*3)*.9;g.strokeStyle=gr;g.lineWidth=2.4;g.beginPath();g.moveTo(cx+c*head,cy+s2*head);g.lineTo(cx+c*tail,cy+s2*tail);g.stroke()}}
  /* libération du mana */
  if(boom>0){
   dot(WHITE,cx,cy,far*.9*ease(boom/.5),(1-clamp(boom/.9))*.9);
   [[0,"rgba(120,195,255,.9)",30],[.14,"rgba(255,255,255,.95)",20],[.3,"rgba(243,220,154,.9)",16],[.5,"rgba(185,163,255,.7)",12]].forEach((rg,i)=>{const k=(boom-rg[0])/1.3;if(k<=0||k>=1)return;const rr=far*1.25*ease(k);
    g.globalAlpha=1-k;g.beginPath();g.arc(cx,cy,rr,0,TAU);g.lineWidth=rg[2]*(1-k)+1.5;g.strokeStyle=rg[1];g.stroke();
    if(i==1){g.lineWidth=2;g.strokeStyle="#fff6d8";g.beginPath();for(let j=0;j<60;j++){const a=j/60*TAU+boom*.4;g.moveTo(cx+Math.cos(a)*(rr-9),cy+Math.sin(a)*(rr-9));g.lineTo(cx+Math.cos(a)*(rr+9),cy+Math.sin(a)*(rr+9))}g.stroke()}});
   if(boom<2)for(const b of bur){const k=ease(boom/2),d=cw*.4+far*1.15*b.v*k,a=b.a+b.sw*k;dot(b.c,cx+Math.cos(a)*d,cy+Math.sin(a)*d,b.s*(1-k*.5),(1-boom/2)*.95)}
  }
  /* après la révélation : rayons de lumière, particules flottantes, pulsation de mana */
  const on=ease((t-T.CARD)/1.2);
  if(on>0){
   for(const r of rays){const a=r.a+t*.05,w=r.w*(.8+.3*Math.sin(t*.8+r.p));g.globalAlpha=on*(.055+.03*Math.sin(t*1.1+r.p));g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a-w)*far*1.7,cy+Math.sin(a-w)*far*1.7);g.lineTo(cx+Math.cos(a+w)*far*1.7,cy+Math.sin(a+w)*far*1.7);g.closePath();g.fillStyle="#cfe8ff";g.fill()}
   for(const o of orb){const a=o.a+t*o.v,x=cx+Math.cos(a)*cw*o.r,y=cy+o.y*ch+Math.sin(a)*cw*.2+Math.sin(t*.9+o.w)*7;dot(o.c,x,y,o.s*(.8+.3*Math.sin(t*2+o.w)),on*(.45+.45*Math.sin(t*1.7+o.w)**2))}
   const pr=((t-T.NAME)/3.4)%1;if(t>T.NAME&&pr>=0){const R1=Math.hypot(cw,ch)*.64;g.globalAlpha=(1-pr)*.55;g.beginPath();g.arc(cx,cy,R1*(1+pr*.9),0,TAU);g.lineWidth=2;g.strokeStyle="#f3dc9a";g.stroke()}
  }
  requestAnimationFrame(frame)}
 requestAnimationFrame(frame)}

/* ---------- sons : harmonie cristalline, carillons, vague, libération ---------- */
function sfxF(sh){
 tone(98,0,3.4,"sine",.06,196);tone(147,.4,3,"sine",.045,294);noise(.2,1.6,.02);
 [784,988,1175,1568,1976,2349,1760,1319].forEach((f,i)=>tone(f,.5+i*.26,1.2,"sine",.05+i*.003));
 [220,277,330,415].forEach((f,i)=>tone(f,2.2+i*.3,1.6,"triangle",.04,f*1.5));
 tone(120,2,T.BURST-2,"sawtooth",.018,700);
 noise(T.WAVE,1.2,.14);tone(300,T.WAVE,1.2,"sine",.07,1800);tone(1175,T.WAVE+.3,1,"triangle",.04,2350);
 for(let i=0;i<8;i++)tone(1400+i*180,T.WAVE+.35+i*.1,.4,"sine",.03);
 noise(T.BURST,1,.28);tone(60,T.BURST,2.4,"sine",.2,30);tone(1568,T.BURST,2.2,"sine",.06);
 [523,659,784,988,1175,1568].forEach((f,i)=>tone(f,T.BURST+.1+i*.09,1.8,"triangle",.07));
 [392,494,587].forEach(f=>tone(f,T.CARD+.5,3.2,"sine",.05));
 if(sh)for(let i=0;i<8;i++)tone(1800+i*250,T.NAME+.5+i*.07,.2,"sine",.05)}

/* ---------- branchement sur render() ---------- */
const prevRender=render;
render=function(res,fake){
 const F=!SKIP&&TAB=="gacha"&&res&&res.length&&res.some(x=>x.n==NAME)&&!isW(res)&&!isM(res);
 const r=prevRender.call(this,res,F?false:fake);
 if(F){try{apply(res,res.find(x=>x.n==NAME))}catch(e){console.error(e)}}
 return r};

function apply(res,c){
 const ov=document.getElementById("ov");if(!ov||!ov.querySelector(":scope > .pk"))return;
 stopSnd();window.MGK=(window.MGK||0)+1;sfxF(c.sh);
 ov.querySelectorAll(":scope > .pk,:scope > .ff,:scope > .sfl,:scope > .sban").forEach(e=>e.remove());
 const sk=ov.querySelector(".skip");if(sk)sk.style.setProperty("--k",T.END+"s");
 ov.querySelectorAll(".grid .k.res").forEach(e=>{e.style.animationDelay="0s"});
 const bt=ov.querySelector(".bt");if(bt)bt.style.animationDelay="0s";
 const calm=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
 const name=NAME.toUpperCase().split("").map((l,i)=>`<i style="animation-delay:${(T.NAME+i*.11).toFixed(2)}s,${(i*.35).toFixed(2)}s">${l}</i>`).join("");
 const root=document.createElement("div");root.className="fz"+(calm?" calm":"");
 root.innerHTML=`<div class="fz-bg"></div>
 <div class="fz-stage"><canvas class="fz-cv"></canvas>
  <div class="fz-slot"><div class="fz-in"><div class="fz-3d"><div class="fz-halo"></div>${kard(c,0,"res")}</div></div></div></div>
 <div class="fz-wave"></div><div class="fz-wave w2"></div><div class="fz-flash"></div>
 <div class="fz-txt"><div class="fz-name" aria-label="${NAME}">${name}</div>
  <div class="fz-sub"><s></s><b>LR – THE GREAT MAGE</b><s></s></div>${c.sh?'<div class="fz-shiny">✨ SHINY ✨</div>':""}</div>
 <button class="fz-go">${res.length>1?"Voir mes cartes":"Continuer"}</button>`;
 ov.classList.add("fz-on");ov.appendChild(root);
 root.querySelector(".fz-go").onclick=()=>{
  sfx("click");
  if(res.length==1)return render();
  window.SPT=Date.now()+350;root.classList.add("out");
  setTimeout(()=>{root.remove();ov.classList.remove("fz-on");if(sk)sk.remove()},290)};
 startFx(root,root.querySelector(".fz-cv"),root.querySelector(".fz-slot"),calm)}

/* comme avant : fonction de test appelable (aucun bouton n'est ajouté) */
window.tstF=function(){if(!ADM())return;sfx("click");FCARD=NAME;summon(1,0)};
})();
