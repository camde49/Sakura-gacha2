/* =====================================================================
   ZARAKI KENPACHI — animations (aucune règle de combat ici)
   À charger juste après zaraki.js (voir loader-manifest.js).

   Points d'accroche utilisés (déclarés dans zaraki.js) :
     NV.zkTripleSlash        attaque de base      (3 grands slashs lents)
     NV.zkCaptainRush        attaque avancée      (charge + planté) — aussi le contre
     NV.zkDestructiveSlash   ultime               (colonne d'aura, saut, slash)
     NV.zkEyepatchlessSlash  ultime amélioré      (impact frame blanc/noir + explosion)
   + aura permanente pendant la posture de contre (u.zkCounterReady)
   + transformation « sans cache-œil » : transition, vidéo, puis aura constante.

   Fichiers à ajouter :
     assets/video/zaraki-sans-cache.mp4        (vidéo de transformation)
     assets/images/zaraki-sans-cache.webp      (illustration sans cache-œil, facultative :
                                                à défaut, la carte normale reste affichée)
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||typeof uEl!="function"||typeof hit!="function"||!window.SOLO)return;
const NAME="Zaraki Kenpachi",{FO}=window.SOLO;
const CFG={video:"assets/video/zaraki-sans-cache.mp4",art:"assets/images/zaraki-sans-cache.webp"};
const R=(a,b)=>a+Math.random()*(b-a),cl=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-cl(x),3),easeIn=x=>Math.pow(cl(x),3);
const snd=(...a)=>{try{tone(...a)}catch(e){}},nz=(...a)=>{try{noise(...a)}catch(e){}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const isZ=u=>!!(u&&u.zkK&&u.n===NAME&&!u.isCl);
const Q=e=>{if(typeof B!="undefined"&&B)(B.fr=B.fr||[]).push(e)};
const h1=i=>{const s=Math.sin(i*12.9898+.5)*43758.5453;return s-Math.floor(s)};

/* ---------- CSS : illustration sans cache-œil (seulement si elle n'est pas déjà définie) ---------- */
(function(){const p=document.createElement("div");p.className="zkNoEyepatch";p.style.display="none";document.body.appendChild(p);
 const def=getComputedStyle(p).backgroundImage!="none";p.remove();if(def)return;
 const st=document.createElement("style");
 st.textContent=`.zkNoEyepatch{background-image:url(${CFG.art}),url(assets/images/permKz.webp);background-size:cover;background-position:center top}`;
 document.head.appendChild(st)})();

/* ---------- Primitives canvas ---------- */
function ctx(u,v){const a=uEl(u),t=FO(u).find(z=>z.va==v),e=t&&uEl(t);return a&&e?{a,e,A:ctr(a),T:ctr(e),s:Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620))}:null}
function stage(ms,draw,z){const c=document.createElement("canvas"),d=Math.min(devicePixelRatio||1,1.5);
 c.width=innerWidth*d;c.height=innerHeight*d;c.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:"+(z||9100);
 document.body.appendChild(c);const g=c.getContext("2d"),t0=performance.now();g.scale(d,d);
 return new Promise(res=>{const f=n=>{const t=n-t0;if(t>=ms){c.remove();return res()}
  g.clearRect(0,0,innerWidth,innerHeight);try{draw(g,t)}catch(e){console.error("[zaraki-fx]",e);c.remove();return res()}requestAnimationFrame(f)};requestAnimationFrame(f)})}
/* le dégradé s'éteint dans sa propre teinte (col doit être au format rgba(...)) */
function glow(g,x,y,r,col,al){if(al<=0||r<=0)return;g.save();g.globalAlpha=cl(al);const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,col.replace(/[\d.]+\)$/,"0)"));g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
function hurt(e,amp){e.animate([{transform:"none",filter:"brightness(2.6)"},{transform:`translateX(${amp}px)`},{transform:`translateX(${-amp*.7}px)`},{transform:`translateX(${amp*.3}px)`},{transform:"none",filter:"none"}],{duration:420})}
function aglow(a,ms,pw){a.animate([{filter:"none"},{filter:`drop-shadow(0 0 ${pw||18}px #ffc400) brightness(1.3)`,offset:.15},{filter:`drop-shadow(0 0 ${pw||18}px #ffc400) brightness(1.3)`,offset:.85},{filter:"none"}],{duration:ms})}

/* Aura jaune : colonne de flammes (pointe fine en haut, corps renflé, nuages lumineux), mouvement lent.
   x,y = pied de la colonne · w = largeur du corps · hgt = hauteur · al = intensité */
function drawAura(g,x,y,w,hgt,t,al,n,sp){n=n||34;sp=sp||.0004;g.save();g.globalCompositeOperation="lighter";
 for(let i=0;i<n;i++){const v=.7+h1(i)*.6,k=((t*sp*v+h1(i+50))%1+1)%1,prof=Math.pow(Math.sin(Math.PI*k),.6)*(1-.3*k),
  xx=x+(h1(i+9)*2-1)*w*.5*prof+Math.sin(t*.0018+i*1.7)*w*.07,yy=y-k*hgt,r=w*(.13+.12*h1(i+3))*(.4+prof),a=al*Math.sin(Math.PI*k);
  glow(g,xx,yy,r*1.7,"rgba(255,140,0,.55)",a*.7);glow(g,xx,yy,r,"rgba(255,208,30,.8)",a);glow(g,xx,yy,r*.45,"rgba(255,250,200,.9)",a*.8)}
 /* pointe : filet lumineux étroit */
 const gr=g.createLinearGradient(0,y,0,y-hgt*1.05);gr.addColorStop(0,"rgba(255,230,90,.5)");gr.addColorStop(1,"rgba(255,230,90,0)");
 g.globalAlpha=cl(al)*.6;g.fillStyle=gr;g.fillRect(x-w*.05,y-hgt*1.05,w*.1,hgt*1.05);g.globalAlpha=1;
 for(let j=0;j<14;j++){const k=((t*.0006*(.6+h1(j+80))+h1(j+90))%1+1)%1,px=x+(h1(j+70)*2-1)*w*.65+Math.sin(t*.002+j)*10,py=y-k*hgt*1.2;
  glow(g,px,py,3+3*h1(j),"rgba(255,235,120,1)",al*(1-k))}
 g.restore()}
/* L'aura est dessinée sur un calque séparé dont on EFFACE les rectangles des cartes, puis collée sur l'écran :
   elle passe donc derrière toutes les cartes (infos visibles), sans effet de découpe parasite. */
let abuf=null,abg=null;
function behind(b){document.querySelectorAll("[data-u]").forEach(el=>{const r=el.getBoundingClientRect();if(r.width<2||r.height<2)return;
 b.beginPath();if(b.roundRect)b.roundRect(r.left,r.top,r.width,r.height,10);else b.rect(r.left,r.top,r.width,r.height);b.fill()})}
function aura(g,x,y,w,hgt,t,al,n,sp){if(al<=0)return;hgt=Math.min(hgt,y+40);if(hgt<30)return;
 const W=innerWidth,H=innerHeight;if(!abuf){abuf=document.createElement("canvas");abg=abuf.getContext("2d")}
 if(abuf.width!=W||abuf.height!=H){abuf.width=W;abuf.height=H}
 abg.clearRect(0,0,W,H);drawAura(abg,x,y,w,hgt,t,al,n,sp);
 abg.save();abg.globalCompositeOperation="destination-out";abg.fillStyle="#000";behind(abg);abg.restore();
 g.save();g.globalCompositeOperation="lighter";g.drawImage(abuf,0,0,W,H);g.restore()}
function ring(g,x,y,rw,t,al,lw){if(al<=0)return;g.save();g.globalCompositeOperation="lighter";g.globalAlpha=cl(al);g.lineWidth=lw||4;g.setLineDash([22,12]);
 for(const[k,c]of[[1,"#ffc400"],[.7,"#fff3a0"]]){g.strokeStyle=c;g.lineDashOffset=-t*.05*k;g.beginPath();g.ellipse(x,y,rw*k,rw*k*.3,0,0,Math.PI*2);g.stroke()}g.restore()}
/* slash en croissant effilé de A vers B ; head/tail = portion visible (0..1), bend = courbure */
function slash(g,A,Bp,bend,wid,head,tail,al,col,core){if(al<=0||head<=tail)return;const mx=(A.x+Bp.x)/2+bend.x,my=(A.y+Bp.y)/2+bend.y,N=30;
 const pass=(w,c,blur)=>{const L=[],Rr=[];
  for(let i=0;i<=N;i++){const u=tail+(head-tail)*i/N,x=(1-u)*(1-u)*A.x+2*(1-u)*u*mx+u*u*Bp.x,y=(1-u)*(1-u)*A.y+2*(1-u)*u*my+u*u*Bp.y,
   dx=2*(1-u)*(mx-A.x)+2*u*(Bp.x-mx),dy=2*(1-u)*(my-A.y)+2*u*(Bp.y-my),l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,ww=Math.pow(Math.sin(Math.PI*(.04+.92*i/N)),.8)*w;
   L.push([x+nx*ww,y+ny*ww]);Rr.push([x-nx*ww,y-ny*ww])}
  g.save();g.globalAlpha=cl(al);g.fillStyle=c;g.shadowColor=col||"#ffc400";g.shadowBlur=blur;g.beginPath();g.moveTo(L[0][0],L[0][1]);
  for(const p of L)g.lineTo(p[0],p[1]);for(let i=N;i>=0;i--)g.lineTo(Rr[i][0],Rr[i][1]);g.closePath();g.fill();g.restore()};
 pass(wid,col||"#ffc400",30);pass(wid*.45,core||"#fff8d0",14)}
function sparks(g,x,y,t0,t,s,n,al){const q=t-t0;if(q<0||q>700)return;const k=q/700;g.save();g.globalCompositeOperation="lighter";
 for(let i=0;i<n;i++){const an=h1(i+t0)*6.283,d=(30+h1(i+7)*170)*s*ease(k);glow(g,x+Math.cos(an)*d,y+Math.sin(an)*d,(5+6*h1(i+3))*s,"rgba(255,220,60,1)",(al==null?1:al)*(1-k))}g.restore()}
function lines(g,x,y,ang,len,n,s,al,col){g.save();g.globalAlpha=cl(al);g.strokeStyle=col||"rgba(255,225,80,.9)";g.lineCap="round";
 for(let i=0;i<n;i++){const o=(h1(i+1)*2-1)*70*s,l=len*(.4+h1(i+20)*.6),px=-Math.sin(ang)*o,py=Math.cos(ang)*o;g.lineWidth=(1+h1(i+40)*3)*s;
  g.beginPath();g.moveTo(x+px,y+py);g.lineTo(x+px-Math.cos(ang)*l,y+py-Math.sin(ang)*l);g.stroke()}g.restore()}

/* ===================== ATTAQUE DE BASE : 3 grands slashs lents ===================== */
NV.zkTripleSlash=async(u,v)=>{const c=ctx(u,v);if(!c)return;const{a,e,A,T,s}=c,dx=T.x-A.x,dy=T.y-A.y,z=a.style.zIndex;a.style.zIndex=10;
 const per=800,st0=420,tot=st0+per*3+250,K=n=>n/tot,px=dx*.6,py=dy*.6,Ls=230*s;
 const P=(x,y)=>({x:T.x+x*Ls,y:T.y+y*Ls});
 const S=[{a:P(-.8,-1),b:P(.8,.9),bd:{x:-70*s,y:50*s}},{a:P(.8,-1),b:P(-.8,.9),bd:{x:70*s,y:50*s}},{a:P(-1.15,.3),b:P(1.15,-.5),bd:{x:0,y:-85*s}}];
 a.animate([{transform:"none"},{transform:`translate(${px}px,${py}px)`,offset:K(380),easing:"ease-out"},{transform:`translate(${px}px,${py}px)`,offset:K(tot-250)},{transform:"none"}],{duration:tot});
 aglow(a,tot);snd(90,0,1,"sawtooth",.05,260);const hit=[0,0,0];
 await stage(tot,(g,t)=>{const r=ctr(a);aura(g,r.x,r.y+r.h*.5,r.w*1.25,r.h*1.2,t,cl(t/300)*.55,20);
  S.forEach((q,i)=>{const s0=st0+i*per,k=(t-s0)/340,head=ease(k);
   if(t>s0-320&&t<s0)glow(g,r.x,r.y,(70+60*(t-s0+320)/320)*s,"rgba(255,215,40,.8)",.5+.4*(t-s0+320)/320);   /* armé */
   if(t>=s0){slash(g,q.a,q.b,q.bd,34*s,head,0,1-cl((t-s0-340)/460));
    if(!hit[i]&&head>.6){hit[i]=1;hurt(e,16+i*5);nz(0,.22,.5);snd(1500,0,.1,"sawtooth",.12,300);snd(120,0,.3,"sine",.3,35)}
    if(hit[i]){glow(g,T.x,T.y,(190+i*25)*s,"rgba(255,235,120,.95)",1-cl((t-s0-200)/380));sparks(g,T.x,T.y,s0+200,t,s,14)}}})});
 a.style.zIndex=z};

/* ===================== ATTAQUE AVANCÉE : ruée du capitaine ===================== */
NV.zkCaptainRush=async(u,v)=>{const c=ctx(u,v);if(!c)return;const{a,e,A,T,s}=c,dx=T.x-A.x,dy=T.y-A.y,ang=Math.atan2(dy,dx),z=a.style.zIndex;a.style.zIndex=10;
 const tot=2500,K=n=>n/tot,px=dx*.88,py=dy*.88;
 a.animate([{transform:"none"},{transform:"none",offset:K(620),easing:"cubic-bezier(.7,0,1,.5)"},{transform:`translate(${px}px,${py}px)`,offset:K(960)},{transform:`translate(${px}px,${py}px)`,offset:K(1700),easing:"ease-out"},{transform:"none"}],{duration:tot});
 aglow(a,tot,26);snd(55,0,1.5,"sawtooth",.1,300);let hit=0;
 await stage(tot,(g,t)=>{const r=ctr(a),build=ease(t/450),out=cl((tot-t)/500);
  aura(g,r.x,r.y+r.h*.5,r.w*(1.4+.3*build),r.h*(1.3+.5*build),t,build*.9*out,40,.0006);
  if(t<620)ring(g,A.x,A.y+A.h*.45,A.w*.9*build,t,build*.8,5);
  if(t>=620&&t<1000){const k=(t-620)/340;lines(g,r.x,r.y,ang,320*s,16,s,.8*(1-k*.4));for(let i=0;i<7;i++)glow(g,r.x-Math.cos(ang)*i*34*s,r.y-Math.sin(ang)*i*34*s,(70-i*7)*s,"rgba(255,200,20,.8)",.6*(1-i/8))}
  /* planté : grande lame abattue sur la cible */
  if(t>=960){const k=ease((t-960)/200),top=T.y-460*s,y=top+(T.y+30*s-top)*k,al=1-cl((t-1500)/500);
   if(al>0){const gr=g.createLinearGradient(T.x-26*s,0,T.x+26*s,0);gr.addColorStop(0,"rgba(255,170,0,0)");gr.addColorStop(.5,"#fff8d0");gr.addColorStop(1,"rgba(255,170,0,0)");
    g.save();g.globalAlpha=al;g.shadowColor="#ffc400";g.shadowBlur=30;g.fillStyle=gr;g.beginPath();g.moveTo(T.x-26*s,top);g.lineTo(T.x+26*s,top);g.lineTo(T.x+8*s,y);g.lineTo(T.x,y+40*s);g.lineTo(T.x-8*s,y);g.fill();g.restore()}
   if(!hit&&k>.85){hit=1;e.animate([{transform:"none",filter:"brightness(3)"},{transform:`translateY(${22*s}px) scaleY(.82)`,offset:.25},{transform:`translateY(${12*s}px) scaleY(.9)`,offset:.6},{transform:"none",filter:"none"}],{duration:900});nz(0,.7,.7);snd(48,0,.9,"sine",.5,18);snd(1100,0,.2,"sawtooth",.14,90)}}
  if(hit){const q=t-1130,al=cl(1-q/1100);
   glow(g,T.x,T.y,(150+q*.32)*s,"rgba(255,215,40,.95)",al);glow(g,T.x,T.y+30*s,80*s,"rgba(255,255,230,1)",al);
   for(let i=0;i<3;i++){const rr=Math.max(0,q-i*130);g.save();g.globalAlpha=al*(1-i*.25);g.strokeStyle=i?"#ffd23a":"#fff8d0";g.lineWidth=(8-i*2)*s;g.beginPath();g.ellipse(T.x,T.y+40*s,(20+rr*.55)*s,(8+rr*.17)*s,0,0,Math.PI*2);g.stroke();g.restore()}
   for(let i=0;i<9;i++){const an=-Math.PI/2+(i-4)*.3,d=(40+q*.4)*s;g.save();g.globalAlpha=al;g.strokeStyle="#3a2200";g.lineWidth=4*s;g.beginPath();g.moveTo(T.x,T.y+40*s);g.lineTo(T.x+Math.cos(an)*d*.9,T.y+40*s+Math.sin(an+Math.PI)*0+Math.abs(Math.sin(an))*d*.3);g.stroke();g.restore()}
   sparks(g,T.x,T.y,1130,t,s,18)}});
 a.style.zIndex=z};

/* ===================== ULTIME : colonne d'aura, saut, slash surpuissant ===================== */
NV.zkDestructiveSlash=async(u,v)=>{const c=ctx(u,v);if(!c)return;const{a,e,A,T,s}=c,dx=T.x-A.x,dy=T.y-A.y,z=a.style.zIndex;a.style.zIndex=10;
 const tot=3500,K=n=>n/tot,jx=dx*.9,jy=dy*.9-170*s;
 a.animate([{transform:"none"},{transform:"none",offset:K(1550),easing:"cubic-bezier(.3,.7,.5,1)"},{transform:`translate(${jx*.55}px,${jy-60*s}px) rotate(-8deg)`,offset:K(1850)},
  {transform:`translate(${jx}px,${jy}px) rotate(14deg)`,offset:K(2080),easing:"ease-in"},{transform:`translate(${dx*.85}px,${dy*.85}px)`,offset:K(2200)},{transform:`translate(${dx*.85}px,${dy*.85}px)`,offset:K(2700),easing:"ease-out"},{transform:"none"}],{duration:tot});
 aglow(a,tot,28);snd(50,0,1.9,"sawtooth",.1,220);snd(110,.4,1.2,"sine",.06,420);let hit=0,jump=0;
 await stage(tot,(g,t)=>{const r=ctr(a);
  g.save();g.globalAlpha=.35*cl(t/600)*cl((tot-t)/600);g.fillStyle="#120a00";g.fillRect(0,0,innerWidth,innerHeight);g.restore();
  /* 1) l'aura jaillit lentement */
  const build=ease(t/1300),fade=cl((2800-t)/600);
  aura(g,A.x,A.y+A.h*.5,A.w*(1.5+.7*build),A.h*(1.6+2.2*build)+120*s,t,build*fade,52,.00032);
  ring(g,A.x,A.y+A.h*.5,A.w*(.6+.9*build),t,build*fade*.9,5);
  glow(g,A.x,A.y+A.h*.4,(170+90*build)*s,"rgba(255,190,0,.7)",build*.6*fade);
  if(t>1500&&t<2200){if(!jump){jump=1;nz(0,.35,.5);snd(260,0,.3,"sawtooth",.1,900)}glow(g,r.x,r.y,110*s,"rgba(255,225,70,.85)",.8);
   for(let i=1;i<6;i++)glow(g,r.x-(r.x-A.x)*i*.06,r.y-(r.y-A.y)*i*.06,(80-i*9)*s,"rgba(255,200,20,.7)",.5-i*.07)}
  /* 2) un seul slash surpuissant */
  if(t>=2000){const k=ease((t-2000)/150),al=1-cl((t-2200)/700),Ls=360*s;
   slash(g,{x:T.x-Ls*.9,y:T.y-Ls*1.1},{x:T.x+Ls*.9,y:T.y+Ls*.8},{x:-90*s,y:70*s},95*s,k,0,al);
   if(t<2260){g.save();g.globalAlpha=.9*(1-cl((t-2060)/200));g.fillStyle="#fffbe6";g.fillRect(0,0,innerWidth,innerHeight);g.restore()}
   if(!hit&&k>.5){hit=1;hurt(e,40);nz(0,1,.8);snd(45,0,1,"sine",.5,16);snd(900,0,.3,"sawtooth",.18,70)}}
  if(hit){const q=t-2090,al=cl(1-q/1300);
   glow(g,T.x,T.y,(180+q*.5)*s,"rgba(255,205,30,.95)",al);glow(g,T.x,T.y,110*s,"rgba(255,255,230,1)",al);
   g.save();g.globalAlpha=al;g.strokeStyle="#fff3a0";g.lineWidth=9*s;g.beginPath();g.arc(T.x,T.y,(30+q*.6)*s,0,Math.PI*2);g.stroke();g.restore();
   aura(g,T.x,T.y+80*s,260*s,300*s,t,al*.9,30,.0009);sparks(g,T.x,T.y,2090,t,s,22)}});
 a.style.zIndex=z};

/* ===================== ULTIME AMÉLIORÉ : impact frame blanc/noir puis explosion ===================== */
NV.zkEyepatchlessSlash=async(u,v)=>{const c=ctx(u,v);if(!c)return;const{a,e,A,T,s}=c,dx=T.x-A.x,dy=T.y-A.y,ang=Math.atan2(dy,dx),z=a.style.zIndex;a.style.zIndex=10;
 const tot=3700,K=n=>n/tot,F0=700,F1=2050,far=Math.hypot(innerWidth,innerHeight);
 a.animate([{transform:"none"},{transform:`translate(${dx*.82}px,${dy*.82}px)`,offset:K(380),easing:"cubic-bezier(.1,.8,.3,1)"},{transform:`translate(${dx*.82}px,${dy*.82}px)`,offset:K(2600),easing:"ease-out"},{transform:"none"}],{duration:tot});
 aglow(a,tot,30);snd(60,0,.7,"sawtooth",.1,500);nz(0,.3,.4);let boom=0;
 /* trajectoire de la lame : droite oblique passant par la cible */
 const da=ang+(dx>=0?-.55:.55),ux=Math.cos(da),uy=Math.sin(da),S0={x:T.x-ux*far,y:T.y-uy*far},S1={x:T.x+ux*far,y:T.y+uy*far};
 await stage(tot,(g,t)=>{const r=ctr(a);
  if(t<380){lines(g,r.x,r.y,ang,380*s,18,s,.9);aura(g,r.x,r.y+r.h*.5,r.w*1.3,r.h*1.4,t,.85,26,.0007)}
  else if(t<F0){const k=(t-380)/(F0-380);g.save();g.globalAlpha=.55*k;g.fillStyle="#000";g.fillRect(0,0,innerWidth,innerHeight);g.restore();
   g.save();g.globalAlpha=k;g.strokeStyle="#fff";g.lineWidth=2+4*k;g.shadowColor="#ffd200";g.shadowBlur=20;g.beginPath();g.moveTo(T.x-ux*70*s,T.y-uy*70*s);g.lineTo(T.x+ux*70*s*(1+k),T.y+uy*70*s*(1+k));g.stroke();g.restore()}
  else if(t<F1){const q=t-F0,inv=q<90,jit=((q/70|0)%2?2.5:-2.5)*s,bg=inv?"#000":"#fff",fg=inv?"#fff":"#000";
   g.fillStyle=bg;g.fillRect(0,0,innerWidth,innerHeight);g.save();g.translate(jit,-jit*.6);g.fillStyle=fg;
   const px=-uy,py=ux,W=(95+30*Math.sin(q/110))*s;
   g.beginPath();g.moveTo(S0.x,S0.y);
   for(let i=0;i<=24;i++){const p=i/24,w=Math.pow(Math.sin(Math.PI*p),.55)*W*(1+.12*Math.sin(i*5+q/40)),x=S0.x+(S1.x-S0.x)*p,y=S0.y+(S1.y-S0.y)*p;g.lineTo(x+px*w,y+py*w)}
   for(let i=24;i>=0;i--){const p=i/24,w=Math.pow(Math.sin(Math.PI*p),.55)*W*(1+.12*Math.cos(i*4+q/50)),x=S0.x+(S1.x-S0.x)*p,y=S0.y+(S1.y-S0.y)*p;g.lineTo(x-px*w,y-py*w)}
   g.closePath();g.fill();
   g.strokeStyle=fg;g.lineCap="round";for(let i=0;i<16;i++){const o=(h1(i+1)*2-1)*330*s,l=far*(.25+h1(i+9)*.5),sh=(h1(i+30)*2-1)*far*.3;
    g.lineWidth=(1+h1(i+60)*4)*s;g.beginPath();g.moveTo(T.x+px*o+ux*sh-ux*l/2,T.y+py*o+uy*sh-uy*l/2);g.lineTo(T.x+px*o+ux*sh+ux*l/2,T.y+py*o+uy*sh+uy*l/2);g.stroke()}
   g.restore();
   if(q<120&&!boom){hurt(e,10)}}
  else{const q=t-F1;
   if(!boom){boom=1;hurt(e,46);nz(0,1.2,.9);snd(40,0,1.4,"sine",.6,14);snd(700,0,.4,"sawtooth",.2,60)}
   g.save();g.globalAlpha=cl(1-q/260);g.fillStyle="#fffbe6";g.fillRect(0,0,innerWidth,innerHeight);g.restore();
   const al=cl(1-q/1350);
   glow(g,T.x,T.y,(120+q*.95)*s,"rgba(255,200,20,.95)",al);glow(g,T.x,T.y,(80+q*.4)*s,"rgba(255,255,235,1)",al);
   for(let i=0;i<3;i++){const rr=Math.max(0,q-i*140);g.save();g.globalAlpha=al*(1-i*.25);g.strokeStyle=i%2?"#ffd23a":"#fff8d0";g.lineWidth=(10-i*2)*s;g.beginPath();g.arc(T.x,T.y,(20+rr*.8)*s,0,Math.PI*2);g.stroke();g.restore()}
   aura(g,T.x,T.y+90*s,340*s,380*s,t,al,36,.0011);sparks(g,T.x,T.y,F1,t,s,26)}});
 a.style.zIndex=z};

/* ===================== AURA PERMANENTE (posture de contre / sans cache-œil) ===================== */
const flagged=u=>isZ(u)&&u.hp>0&&!u.dead&&((u.zkCounterReady&&!u.zkCounterSpent)||u.zkAuraOn);
let layer=null,lg=null,raf=0;
function kill(){if(raf){cancelAnimationFrame(raf);raf=0}if(layer){layer.remove();layer=null;lg=null}}
function loop(n){raf=0;if(typeof B=="undefined"||!B){kill();return}
 const L=[...B.P,...B.E].filter(flagged);if(!L.length){kill();return}
 if(!layer){const d=Math.min(devicePixelRatio||1,1.5);layer=document.createElement("canvas");layer.width=innerWidth*d;layer.height=innerHeight*d;
  layer.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:8800";document.body.appendChild(layer);lg=layer.getContext("2d");lg.scale(d,d)}
 lg.clearRect(0,0,innerWidth,innerHeight);
 for(const u of L){const el=uEl(u);if(!el)continue;const r=ctr(el),big=!!u.zkAuraOn;
  aura(lg,r.x,r.y+r.h*.95,r.w*(big?2.3:2),r.h*(big?1.9:1.5),n,big?.85:.65,big?44:34,.00038);
  }
 raf=requestAnimationFrame(loop)}
function auraSync(){if(!raf&&typeof B!="undefined"&&B&&[...B.P,...B.E].some(flagged))raf=requestAnimationFrame(loop)}
if(typeof render=="function"){const _r=render;render=function(){const r=_r.apply(this,arguments);try{auraSync()}catch(e){console.error("[zaraki-fx]",e)}return r}}

/* ===================== TRANSFORMATION : transition + vidéo ===================== */
function video(){return new Promise(res=>{
 const root=document.createElement("div"),frame=document.createElement("div"),v=document.createElement("video");let done=0,tm=0,tap=null;
 const wasFs=!!(document.fullscreenElement||document.webkitFullscreenElement);
 /* plein écran : d'abord la fonction du jeu (fsOn, comme pour la vidéo du duo), puis l'élément lui-même */
 root.style.cssText="position:fixed;left:0;top:0;width:100vw;height:100vh;height:100dvh;z-index:2147483647;background:#000;overflow:hidden;touch-action:manipulation;margin:0;padding:0;border:0";
 document.body.appendChild(root);
 try{if(typeof fsOn=="function")fsOn()}catch(e){}
 try{const f=root.requestFullscreen||root.webkitRequestFullscreen;if(f&&!document.fullscreenElement){const p=f.call(root);if(p&&p.catch)p.catch(()=>{})}}catch(e){}
 try{if(screen.orientation&&screen.orientation.lock){const p=screen.orientation.lock("landscape");if(p&&p.catch)p.catch(()=>{})}}catch(e){}
 const end=()=>{if(done)return;done=1;clearTimeout(tm);try{v.pause()}catch(e){}
  if(!wasFs){try{const x=document.exitFullscreen||document.webkitExitFullscreen;if(x&&document.fullscreenElement)x.call(document)}catch(e){}}
  try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}root.remove();res()};
 /* téléphone en portrait : la vidéo est tournée de 90° pour remplir tout l'écran */
 const portrait=()=>innerHeight>innerWidth;
 const lay=()=>{frame.style.cssText=portrait()
  ?"position:absolute;top:0;left:100vw;left:100%;width:100vh;width:100dvh;height:100vw;height:100%;transform-origin:0 0;transform:rotate(90deg);overflow:hidden;background:#000"
  :"position:absolute;left:0;top:0;width:100%;height:100%;overflow:hidden;background:#000";
  if(portrait()){frame.style.width=root.clientHeight+"px";frame.style.height=root.clientWidth+"px";frame.style.left=root.clientWidth+"px"}};
 lay();addEventListener("resize",lay);addEventListener("orientationchange",lay);
 const _end=end,end2=()=>{removeEventListener("resize",lay);removeEventListener("orientationchange",lay);_end()};
 v.src=CFG.video;v.preload="auto";v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("webkit-playsinline","");v.controls=false;
 try{v.volume=Math.max(0,Math.min(1,(typeof FXV!="undefined"?FXV:1)*(typeof VOLV!="undefined"?VOLV:1)))}catch(e){}
 v.style.cssText="display:block;width:100%;height:100%;object-fit:cover;background:#000";frame.appendChild(v);root.appendChild(frame);
 v.onended=end2;v.onerror=end2;
 const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;const q=v.play();if(q&&q.catch)q.catch(()=>{tap=document.createElement("div");tap.textContent="Touche l’écran pour lancer la transformation";
  tap.style.cssText="position:absolute;inset:0;z-index:5;display:grid;place-items:center;background:#000b;color:#fff;font:700 20px system-ui;text-align:center;padding:24px";root.appendChild(tap);
  root.addEventListener("click",()=>{tap.remove();try{const f=root.requestFullscreen||root.webkitRequestFullscreen;if(f&&!document.fullscreenElement)f.call(root)}catch(e){}v.play().catch(end2)},{once:true})})});
 tm=setTimeout(end2,30000);root.addEventListener("dblclick",end2,{once:true})})}

async function transition(u){const a=uEl(u);if(!a)return;const A=ctr(a),s=Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620));
 a.animate([{filter:"none"},{filter:"drop-shadow(0 0 30px #ffc400) brightness(1.6)",offset:.5},{filter:"none"}],{duration:1500});
 snd(45,0,1.6,"sawtooth",.12,200);snd(90,.3,1.1,"sine",.1,380);
 await stage(1500,(g,t)=>{const k=ease(t/1100);
  g.save();g.globalAlpha=.6*cl(t/300)*cl((1500-t)/250);g.fillStyle="#0a0600";g.fillRect(0,0,innerWidth,innerHeight);g.restore();
  aura(g,A.x,A.y+A.h*.95,A.w*(1.8+1*k),A.h*(1.2+1.6*k),t,k*cl((1500-t)/250),46,.0008);
  ring(g,A.x,A.y+A.h*.45,A.w*(.5+1.6*k),t,(1-k*.5)*cl((1500-t)/250),5);
  glow(g,A.x,A.y,(150+300*k)*s,"rgba(255,200,0,.7)",.7*cl((1500-t)/250));
  if(t>1250){g.save();g.globalAlpha=cl((t-1250)/250);g.fillStyle="#fff8d0";g.fillRect(0,0,innerWidth,innerHeight);g.restore()}})}
async function scene(u){try{await transition(u);await video()}catch(e){console.error("[zaraki-fx]",e)}
 /* l'illustration et l'aura permanente n'apparaissent qu'après la vidéo */
 if(u.zkArtPending){u.artO=u.zkArtPending;u.zkArtPending=null}u.zkAuraOn=1;
 if(typeof rb=="function")rb();
 const a=uEl(u);if(a)a.animate([{filter:"brightness(3)"},{filter:"none"}],{duration:600})}
const show=u=>(window.SGHUSH||(f=>f()))(()=>scene(u));

/* Détection du réveil (posée par zaraki.js dans hit) : on retarde le changement d'image,
   et la scène est jouée par kzChain via la file B.fr. */
const _hit=hit;
hit=function(a,d,mv){const was=d&&d.zkAwakened,r=_hit.apply(this,arguments);
 if(d&&isZ(d)&&d.zkAwakened&&!was&&!d.zkTrfQ){d.zkTrfQ=1;d.zkArtPending=d.artO;d.artO=undefined;Q({trf:1,fn:()=>show(d)})}
 return r};
})();
