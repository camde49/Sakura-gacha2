/* =====================================================================
   AQUA — ultime « God requiem » : animation refaite (sphère d'eau, cercles dorés, vague, explosion)
   Chargé APRÈS game.js (voir la liste FILES de accounts.js). Remplace uniquement NV.areq ;
   les dégâts, le ciblage et le reste du combat ne changent pas.
   L'illustration d'Aqua n'est jamais redessinée : c'est l'élément de combat lui-même qui bouge.

   Chronologie (~6,7 s, réglable dans l'objet T, en secondes) :
     0.0 – 1.5  la scène s'assombrit, une sphère d'eau cyan se forme entre ses mains, rayons et gouttes en orbite,
                des cercles magiques dorés à symboles se dessinent un à un (au sol et derrière elle)
     1.5 – 2.4  la sphère grossit très vite au-dessus d'elle, éclats bleus et blancs qui traversent l'écran
     2.4 – 4.0  mouvements gracieux : de grandes traînées d'eau suivent ses gestes, cheveux et tenue « flottent »
     4.0 – 5.0  toute la puissance se concentre, puis une immense vague turquoise part vers la cible
     5.0 – 6.7  explosion blanc-bleutée sur presque tout l'écran, étincelles et débris, puis elle se dissipe
                et il ne reste que quelques particules bleues avant le retour au combat
   Le mode « réduction des animations » du système divise le nombre de particules par 2 et supprime les secousses.
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||!NV)return;
const T={IN:.3,SPH:.15,C1:.35,C2:.85,C3:1.3,GROW:1.5,MOVE0:2.4,MOVE1:4.0,COMP:3.95,WAVE:4.45,BOOM:5.05,FADE:5.7,END:6.7};

const css=document.createElement("style");
css.textContent=`.aqs{position:fixed;inset:0;z-index:75;pointer-events:none;overflow:hidden}
.aqs canvas{position:absolute;inset:0;width:100%;height:100%}
.aqs .bar{position:absolute;left:0;right:0;height:9%;background:#000}.aqs .bar.t{top:0}.aqs .bar.b{bottom:0}`;
document.head.appendChild(css);

const RUNES=[
 [[0,-1,0,1],[0,-1,.7,-.4],[0,0,-.7,.5]],[[-.6,-1,.6,0],[.6,0,-.6,1],[-.6,-1,-.6,1]],
 [[0,-1,.7,0],[.7,0,0,1],[0,1,-.7,0],[-.7,0,0,-1]],[[-.6,-1,-.6,1],[.6,-1,.6,1],[-.6,.3,.6,-.3]],
 [[0,-1,0,1],[-.7,-.5,0,0],[.7,-.5,0,0]],[[-.7,-1,.7,-1],[0,-1,0,1],[0,.1,.7,.7]],
 [[-.6,1,0,-1],[0,-1,.6,1],[-.35,.2,.35,.2]],[[.5,-1,-.5,-.3],[-.5,-.3,.5,.4],[.5,.4,-.5,1]]];

NV.areq=async function(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const W=innerWidth,H=innerHeight,TAU=Math.PI*2,R=(x,y)=>x+Math.random()*(y-x);
 const lo=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches),N=n=>Math.round(n*(lo?.5:W<600?.7:1));
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-clamp(x),3),sm=x=>{x=clamp(x);return x*x*(3-2*x)};
 const T0=ctr(ts[0]),Tg={x:Math.min(W-30,Math.max(30,T0.x)),y:Math.min(H*.85,Math.max(H*.15,T0.y))};
 const mn=Math.min(W,H),rB=Math.max(26,Math.min(48,mn*.06));

 /* ---------- calque et sprites ---------- */
 const root=document.createElement("div");root.className="aqs";
 const bt=document.createElement("div");bt.className="bar t";const bb=document.createElement("div");bb.className="bar b";
 const cv=document.createElement("canvas"),dpr=Math.min(window.devicePixelRatio||1,W<600?1.5:2);cv.width=W*dpr;cv.height=H*dpr;
 root.append(cv,bt,bb);document.body.appendChild(root);
 const g=cv.getContext("2d");g.setTransform(dpr,0,0,dpr,0,0);
 const sprite=(c0,c1)=>{const s=document.createElement("canvas");s.width=s.height=64;const x=s.getContext("2d"),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,c0);gr.addColorStop(.3,c1);gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(0,0,64,64);return s};
 const CY=sprite("#f2ffff","rgba(60,215,255,.75)"),TQ=sprite("#eafffb","rgba(40,235,200,.7)"),EB=sprite("#eef3ff","rgba(50,115,255,.75)"),WH=sprite("#fff","rgba(215,245,255,.6)"),GD=sprite("#fff8dc","rgba(255,200,90,.7)");
 const dot=(s,x,y,r,al)=>{if(al<=.003||r<=0)return;g.globalAlpha=Math.min(1,al);g.drawImage(s,x-r,y-r,r*2,r*2)};
 const starP=(x,y,s,al,rot,col)=>{if(al<=.01)return;dot(col||WH,x,y,s*1.6,al*.5);g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=Math.min(1,al);g.fillStyle="#fff";g.beginPath();
  g.moveTo(0,-s);g.lineTo(s*.16,-s*.16);g.lineTo(s,0);g.lineTo(s*.16,s*.16);g.lineTo(0,s);g.lineTo(-s*.16,s*.16);g.lineTo(-s,0);g.lineTo(-s*.16,-s*.16);g.closePath();g.fill();g.restore()};

 /* ---------- mouvements d'Aqua (l'élément de combat lui-même, rien n'est redessiné) ---------- */
 const dx=Tg.x-A.x,dy=Tg.y-A.y,dist=Math.hypot(dx,dy)||1,lunge=Math.min(70,dist*.28);
 const gest=[[0,0],[-34,-16],[30,-30],[-26,-6],[22,-22],[0,-12]];
 function pose(t){
  const fl=sm((t-.15)/.6)*(1-sm((t-T.BOOM-.55)/.6));                 /* lévitation et flottement */
  let x=0,y=-12*fl+Math.sin(t*2.1)*3*fl,rot=Math.sin(t*3.1)*2.4*fl,sk=Math.sin(t*2.5+1)*3.2*fl,sc=1+.015*fl*Math.sin(t*4);
  if(t>T.GROW&&t<T.MOVE0)x+=Math.sin(t*60)*1.6;                       /* vibration sous la pression */
  if(t>=T.MOVE0&&t<=T.MOVE1+.25){const q=(t-T.MOVE0)/(T.MOVE1-T.MOVE0)*(gest.length-1),i=Math.min(gest.length-2,Math.floor(Math.max(0,q))),f=sm(q-i),p0=gest[i],p1=gest[i+1];
   x+=(p0[0]+(p1[0]-p0[0])*f)*clamp(1-(t-T.MOVE1)/.25);y+=(p0[1]+(p1[1]-p0[1])*f)*clamp(1-(t-T.MOVE1)/.25);rot+=Math.sin(q*Math.PI)*8*(i%2?-1:1);sk+=Math.cos(q*2.4)*5;sc+=.05*Math.sin(q*Math.PI)}
  const lg=sm((t-T.COMP)/.45)*(1-sm((t-T.BOOM-.1)/.55));            /* elan vers la cible au moment du tir */
  x+=dx/dist*lunge*lg;y+=dy/dist*lunge*lg;sc+=.12*lg;
  return `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) skewX(${sk.toFixed(2)}deg) scale(${sc.toFixed(3)})`}
 const kf=[];for(let t=0;t<=T.END+.001;t+=.06)kf.push({transform:pose(t),offset:Math.min(1,t/T.END)});kf[kf.length-1].offset=1;
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 const mv=a.animate(kf,{duration:T.END*1000,easing:"linear",fill:"forwards"});

 /* ---------- éléments animés ---------- */
 const circles=[
  {id:"v1",t0:T.C1,dur:1,k:"A",dir:1,spd:.22},{id:"v2",t0:T.C2,dur:1,k:"B",dir:-1,spd:.18},{id:"v3",t0:T.C3,dur:.9,k:"C",dir:1,spd:.4},{id:"gr",t0:.5,dur:1.1,k:"G",dir:-1,spd:.3}];
 circles.forEach(c=>c.ang=R(0,TAU));
 const orbit=Array.from({length:N(70)},(_,i)=>({a:R(0,TAU),r:R(1.2,2.5),v:R(.8,2.3)*(i%2?1:-1),y:R(.6,1),s:R(2.5,6.5),c:i%3?(i%3==1?CY:WH):TQ}));
 const rays=Array.from({length:16},(_,i)=>({a:i/16*TAU,w:R(.012,.03),l:R(2.4,4.2),p:R(0,TAU)}));
 const shards=Array.from({length:N(46)},()=>({t:R(T.GROW+.05,T.GROW+.95),a:R(0,TAU),v:R(.9,1.8),l:R(40,120),w:R(3,8),c:Math.random()<.5?WH:CY}));
 const stars=Array.from({length:N(40)},()=>({x:R(.03,.97)*W,y:R(.1,.9)*H,t:R(.5,T.BOOM-.6),s:R(7,20),d:R(.5,.9),rot:R(0,1.5)}));
 const rib=[{h:[],ph:0,w:1,c:CY},{h:[],ph:Math.PI,w:.8,c:TQ},{h:[],ph:Math.PI/2,w:.6,c:EB}];
 const spark=Array.from({length:N(120)},()=>({a:R(0,TAU),v:R(.2,1),s:R(5,15),r:R(0,TAU),c:Math.random()<.2?GD:Math.random()<.5?WH:CY}));
 const debris=Array.from({length:N(60)},()=>({a:R(0,TAU),v:R(.25,1),s:R(5,15),r:R(0,TAU),rt:R(-9,9)}));
 const bubbles=Array.from({length:N(34)},()=>({x:R(.03,.97)*W,y:R(.15,.95)*H,s:R(3,9),w:R(0,TAU),v:R(8,30),t:R(0,.8)}));
 const wind=Array.from({length:N(14)},()=>({y:R(-.5,.7),o:R(0,1),v:R(.5,1),side:Math.random()<.5?-1:1}));

 /* ---------- tracés de cercles magiques dorés ---------- */
 const GL="#ffb23a",GC="#fff0b8";
 const sk=(w,al)=>{w*=1.4;g.globalAlpha=al*.26;g.lineWidth=w*4.5;g.strokeStyle=GL;g.stroke();g.globalAlpha=al;g.lineWidth=w;g.strokeStyle=GC;g.stroke()};
 const glyph=(i,x,y,s,rot)=>{const c=Math.cos(rot),n=Math.sin(rot);for(const l of RUNES[i%8]){const ax=l[0]*s*.6,ay=l[1]*s,bx=l[2]*s*.6,by=l[3]*s;g.moveTo(x+ax*c-ay*n,y+ax*n+ay*c);g.lineTo(x+bx*c-by*n,y+bx*n+by*c)}};
 const ring=(r,w,p,al)=>{g.beginPath();g.arc(0,0,r,0,TAU*p);sk(w,al)};
 const band=(r,n,s,p,al)=>{g.beginPath();for(let i=0;i<n;i++)if(i/n<p){const an=i/n*TAU;glyph(i,Math.cos(an)*r,Math.sin(an)*r,s,an+Math.PI/2)}sk(1.2,al)};
 const poly=(n,k,r,p,al)=>{g.beginPath();for(let i=0;i<=n;i++){const an=((i*k)%n)/n*TAU-Math.PI/2;i?g.lineTo(Math.cos(an)*r,Math.sin(an)*r):g.moveTo(Math.cos(an)*r,Math.sin(an)*r)}sk(1.2,al*p)};
 function circ(c,t,al,cx,cy,r,sy){
  const p=ease((t-c.t0)/c.dur);if(p<=0||al<=0)return;
  g.save();g.translate(cx,cy);g.scale(1,sy);g.rotate(c.ang);g.lineCap="round";
  if(c.k=="A"){ring(r,1.8,p,al);ring(r*.9,1,p,al*.7);band(r*.95,30,r*.03,p,al*.9);poly(6,2,r*.9,p,al*.8);poly(3,1,r*.62,p,al*.6)}
  else if(c.k=="B"){ring(r,1.6,p,al);g.setLineDash([3,8]);ring(r*.96,1,p,al*.8);g.setLineDash([]);band(r*.9,24,r*.035,p,al*.85);poly(8,3,r*.88,p,al*.7)}
  else if(c.k=="C"){ring(r,1.6,p,al);ring(r*.85,1,p,al*.7);band(r*.92,14,r*.07,p,al*.9);poly(5,2,r*.84,p,al*.8)}
  else{ring(r,2,p,al);ring(r*.88,1,p,al*.8);band(r*.94,28,r*.05,p,al*.9);poly(6,2,r*.86,p,al*.8)}
  g.restore()}

 /* ---------- boule d'eau ---------- */
 function sphere(x,y,r,t,pw){
  dot(CY,x,y,r*3.4,.5*pw);dot(EB,x,y,r*2.1,.55*pw);
  const gr=g.createRadialGradient(x-r*.18,y-r*.2,0,x,y,r);
  gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(.2,"rgba(220,252,255,1)");gr.addColorStop(.5,"rgba(70,225,255,.95)");gr.addColorStop(.82,"rgba(20,130,255,.9)");gr.addColorStop(1,"rgba(10,70,220,0)");
  g.globalAlpha=1;g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,TAU);g.fill();
  g.lineWidth=Math.max(1.5,r*.05);g.strokeStyle="rgba(255,255,255,.75)";
  for(let i=0;i<3;i++){g.globalAlpha=.6;g.beginPath();g.arc(x,y,r*(.45+i*.2),t*(1.6+i*.7)+i*2,t*(1.6+i*.7)+i*2+1.25);g.stroke()}
  dot(WH,x,y,r*.7,.65)}

 /* ---------- boucle ---------- */
 let last={x:A.x,y:A.y,w:A.w,h:A.h},sp={x:A.x,y:A.y-A.h*.1},lt=performance.now();const t0=lt;
 const done=new Promise(res=>{
  function frame(now){
   const t=(now-t0)/1000,dt=Math.min(.05,(now-lt)/1000);lt=now;
   if(t>T.END||!root.isConnected){res();return}
   if(a.isConnected){const c=ctr(a);if(c.w)last=c}
   const ax=last.x,ay=last.y,aw=last.w,ah=last.h;
   g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);g.globalCompositeOperation="source-over";g.globalAlpha=1;
   const boom=t-T.BOOM,endF=1-sm((t-(T.END-.5))/.5);
   /* puissance et taille de la sphère */
   const form=ease((t-T.SPH)/1.25),grow=ease((t-T.GROW)/.75),comp=sm((t-T.COMP)/.5);
   let sr=rB*(.25+.75*form+2.5*grow);sr*=1-.82*comp;if(t<T.COMP)sr*=1+.05*Math.sin(t*14);
   const rise=ah*(.1+.95*grow*(1-comp*.7));
   const tx=ax,ty=Math.max(sr+14,ay-rise);sp.x+=(tx-sp.x)*Math.min(1,dt*12);sp.y+=(ty-sp.y)*Math.min(1,dt*12);
   /* ---- passe arrière : fond sombre, cercles, rayons… avec un trou à l'emplacement d'Aqua ---- */
   g.save();g.beginPath();g.rect(0,0,W,H);g.rect(ax-aw/2-2,ay-ah/2-2,aw+4,ah+4);g.clip("evenodd");
   const dimA=sm(t/T.IN)*(1-sm((t-T.BOOM+.05)/.35));
   if(dimA>0){const rg=g.createRadialGradient(ax,ay,aw*.6,ax,ay,Math.max(W,H)*.75);rg.addColorStop(0,"rgba(3,12,44,0)");rg.addColorStop(.25,"rgba(3,10,40,.55)");rg.addColorStop(1,"rgba(2,5,22,.94)");g.globalAlpha=dimA;g.fillStyle=rg;g.fillRect(0,0,W,H)}
   g.globalCompositeOperation="lighter";
   const Rc=Math.max(aw*2.3,mn*.3),cAl=(.55+.45*clamp((t-1)/2))*(1-sm((t-T.BOOM+.4)/.5)),acc=1+1.4*sm((t-1)/(T.BOOM-1));
   for(const c of circles){c.ang+=dt*c.spd*c.dir*acc;
    if(c.k=="A")circ(c,t,cAl,ax,ay-ah*.05,Rc,1);else if(c.k=="B")circ(c,t,cAl*.85,ax,ay-ah*.05,Rc*1.55,1);else if(c.k=="C")circ(c,t,cAl,ax,ay-ah*.05,Rc*.62,1);else circ(c,t,cAl,ax,ay+ah*.46,Rc*1.25,.28)}
   /* étoiles scintillantes */
   for(const s of stars){const k=t-s.t;if(k>0&&k<s.d)starP(s.x,s.y,s.s*Math.sin(k/s.d*Math.PI),1,s.rot+k*1.5)}
   /* vent : fines lignes d'eau qui font flotter la tenue */
   if(t>.4&&boom<0)for(const w of wind){const k=(t*w.v+w.o)%1,x=ax+w.side*(aw*.45+k*aw*1.1),y=ay+w.y*ah+Math.sin(k*5+w.o*9)*aw*.12;g.globalAlpha=Math.sin(k*Math.PI)*.55*clamp((t-.4)/.6);g.strokeStyle="#bff4ff";g.lineWidth=1.4;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+w.side*aw*.25,y-aw*.1,x+w.side*aw*.55,y+Math.sin(k*5+w.o*9)*aw*.06);g.stroke()}
   g.restore();
   /* ---- passe avant ---- */
   g.globalCompositeOperation="lighter";
   if(boom<0){
    /* rayons bleus et blancs autour de la sphère */
    const ra=(.35+.4*form)*(1-comp*.4);
    for(const r of rays){const an=r.a+t*.5,len=sr*r.l*(.85+.15*Math.sin(t*5+r.p)),w=r.w*(1+.5*grow);g.globalAlpha=ra*(.25+.2*Math.sin(t*3+r.p));g.beginPath();g.moveTo(sp.x,sp.y);g.lineTo(sp.x+Math.cos(an-w)*len,sp.y+Math.sin(an-w)*len);g.lineTo(sp.x+Math.cos(an+w)*len,sp.y+Math.sin(an+w)*len);g.closePath();g.fillStyle=r.p>3?"#bdf1ff":"#ffffff";g.fill()}
    /* gouttes et particules d'eau en orbite */
    const orbA=sm((t-.2)/.5);
    for(const o of orbit){const an=o.a+t*o.v*(1+form*.6),rr=sr*o.r*(1-comp*.7),x=sp.x+Math.cos(an)*rr,y=sp.y+Math.sin(an)*rr*o.y;dot(o.c,x,y,o.s*(1+.4*Math.sin(t*6+o.a)),orbA*(.55+.4*Math.sin(t*4+o.a)));dot(o.c,sp.x+Math.cos(an-.1*Math.sign(o.v))*rr,sp.y+Math.sin(an-.1*Math.sign(o.v))*rr*o.y,o.s*.7,orbA*.35)}
    /* particules aspirées vers la sphère pendant la concentration */
    if(t>T.COMP-.1)for(let i=0;i<N(40);i++){const k=((t-T.COMP)*1.6+i*.137)%1,an=i*2.399,d=(1-k)*Math.max(W,H)*.6,x=sp.x+Math.cos(an)*d,y=sp.y+Math.sin(an)*d;dot(i%2?CY:WH,x,y,3+6*k,Math.sin(k*Math.PI)*.9*comp)}
    /* sphère en gros plan par-dessus tout */
    sphere(sp.x,sp.y,sr,t,.5+.5*form);
    /* éclats lumineux bleus et blancs qui traversent l'écran */
    for(const s of shards){const k=t-s.t;if(k<0||k>.75)continue;const q=k/.75,c=Math.cos(s.a),n=Math.sin(s.a),d=s.v*q*Math.max(W,H)*.9+sr*.8,x=sp.x+c*d,y=sp.y+n*d;
     g.globalAlpha=(1-q)*.95;g.beginPath();g.moveTo(x+c*s.l*.5,y+n*s.l*.5);g.lineTo(x-n*s.w,y+c*s.w);g.lineTo(x-c*s.l,y-n*s.l);g.lineTo(x+n*s.w,y-c*s.w);g.closePath();g.fillStyle=s.c===WH?"#fff":"#8be9ff";g.fill();dot(s.c,x,y,s.w*3,(1-q)*.6)}
    /* grandes traînées d'eau qui suivent ses gestes */
    const mvq=clamp((t-T.MOVE0)/(T.MOVE1-T.MOVE0)),rl=Math.max(aw*1.5,mn*.2);
    if(t>T.MOVE0-.1&&t<T.COMP+.5)rib.forEach((rb,i)=>{const act=t<T.MOVE1+.15,ph=rb.ph+6.8*sm(mvq)+Math.sin((t-T.MOVE0)*4+i)*.3,rr=rl*(.65+.55*Math.sin(mvq*Math.PI)+.12*i)*(i==2?.7:1);
     if(act)rb.h.push({x:ax+Math.cos(ph)*rr,y:ay-ah*.08+Math.sin(ph)*rr*.75,t});
     while(rb.h.length&&t-rb.h[0].t>.75)rb.h.shift();
     const L=rb.h.length;for(let j=1;j<L;j++){const f=j/L,p0=rb.h[j-1],p1=rb.h[j],ag=1-(t-p1.t)/.75;g.globalAlpha=Math.max(0,ag)*.55;g.lineWidth=2+f*(22*rb.w)*(act?1:ag);g.lineCap="round";g.strokeStyle=i==0?"rgba(90,225,255,1)":i==1?"rgba(40,235,205,1)":"rgba(90,140,255,1)";g.beginPath();g.moveTo(p0.x,p0.y);g.lineTo(p1.x,p1.y);g.stroke();
      g.globalAlpha=Math.max(0,ag)*.8;g.lineWidth=1+f*6*rb.w;g.strokeStyle="#fff";g.stroke();
      if(j%4==0)dot(WH,p1.x+R(-6,6),p1.y+R(-6,6),2+R(0,4),Math.max(0,ag)*.8)}
     if(L&&act)dot(rb.c,rb.h[L-1].x,rb.h[L-1].y,16,.9)});
    /* la sphère lâche une vague turquoise vers la cible */
    if(t>=T.WAVE){const wq=clamp((t-T.WAVE)/(T.BOOM-T.WAVE)),ang=Math.atan2(Tg.y-sp.y,Tg.x-sp.x),len=Math.hypot(Tg.x-sp.x,Tg.y-sp.y)*ease(wq*1.05),wd=rB*(1.7+3.3*wq);
     g.save();g.translate(sp.x,sp.y);g.rotate(ang);const gr=g.createLinearGradient(0,-wd,0,wd);gr.addColorStop(0,"rgba(30,140,255,0)");gr.addColorStop(.3,"rgba(50,230,210,.65)");gr.addColorStop(.5,"rgba(255,255,255,1)");gr.addColorStop(.7,"rgba(50,230,210,.65)");gr.addColorStop(1,"rgba(30,140,255,0)");
     g.globalAlpha=.95;g.fillStyle=gr;g.fillRect(0,-wd,len,wd*2);g.restore();
     const hx=sp.x+Math.cos(ang)*len,hy=sp.y+Math.sin(ang)*len;dot(TQ,hx,hy,wd*1.6,.9);dot(WH,hx,hy,wd*.8,1);
     for(let i=0;i<N(26);i++){const q=Math.random(),x=sp.x+Math.cos(ang)*len*q+Math.sin(ang)*R(-wd,wd),y=sp.y+Math.sin(ang)*len*q-Math.cos(ang)*R(-wd,wd);dot(q>.5?WH:CY,x,y,R(2,6),.8)}}
   }
   /* ---- explosion blanc-bleutée sur presque tout l'écran ---- */
   if(boom>=0){
    const Rm=Math.hypot(W,H)*.85,k=boom,gw=ease(k/.5),A0=k<.45?1:1-sm((k-.45)/.95);
    if(A0>0){const rg=g.createRadialGradient(Tg.x,Tg.y,0,Tg.x,Tg.y,Math.max(8,Rm*gw));
     rg.addColorStop(0,`rgba(255,255,255,${A0})`);rg.addColorStop(.3,`rgba(225,252,255,${A0*.95})`);rg.addColorStop(.58,`rgba(80,225,255,${A0*.7})`);rg.addColorStop(.82,`rgba(30,140,255,${A0*.4})`);rg.addColorStop(1,"rgba(20,80,230,0)");
     g.globalAlpha=1;g.fillStyle=rg;g.fillRect(0,0,W,H)}
    const fa=k<.1?k/.1:1-sm((k-.1)/.6);if(fa>0){g.globalAlpha=fa*.95;g.fillStyle="#fff";g.fillRect(0,0,W,H)}
    for(let i=0;i<20;i++){const an=i/20*TAU+k*.5,l=Rm*(.5+.5*Math.sin(i*3.1)),w=.025;g.globalAlpha=(1-clamp(k/1.1))*.45;g.beginPath();g.moveTo(Tg.x,Tg.y);g.lineTo(Tg.x+Math.cos(an-w)*l,Tg.y+Math.sin(an-w)*l);g.lineTo(Tg.x+Math.cos(an+w)*l,Tg.y+Math.sin(an+w)*l);g.closePath();g.fillStyle="#fff";g.fill()}
    [[0,"#fff",34],[.12,"#7fe9ff",24],[.26,"#2fd8c8",18]].forEach(rg=>{const q=(k-rg[0])/1.1;if(q<=0||q>=1)return;g.globalAlpha=1-q;g.lineWidth=rg[2]*(1-q)+2;g.strokeStyle=rg[1];g.beginPath();g.arc(Tg.x,Tg.y,Rm*.95*ease(q),0,TAU);g.stroke()});
    if(k<1.5)for(const s of spark){const q=ease(k/1.5),d=s.v*Rm*.8*q,x=Tg.x+Math.cos(s.a)*d,y=Tg.y+Math.sin(s.a)*d;starP(x,y,s.s*(1-q*.4),(1-k/1.5)*.95,s.r+k*3,s.c)}
    if(k<1.3){g.fillStyle="#d9f8ff";for(const d of debris){const q=ease(k/1.3),dd=d.v*Rm*.75*q,x=Tg.x+Math.cos(d.a)*dd,y=Tg.y+Math.sin(d.a)*dd+q*q*70,an=d.r+d.rt*q;g.globalAlpha=(1-k/1.3)*.95;g.beginPath();g.moveTo(x+Math.cos(an)*d.s,y+Math.sin(an)*d.s);g.lineTo(x+Math.cos(an+2.4)*d.s*.5,y+Math.sin(an+2.4)*d.s*.5);g.lineTo(x+Math.cos(an-2.4)*d.s*.5,y+Math.sin(an-2.4)*d.s*.5);g.closePath();g.fill()}}
    /* il ne reste que quelques particules bleues qui flottent */
    for(const b of bubbles){const q=k-.55-b.t;if(q<0)continue;dot(b.s>6?WH:CY,b.x+Math.sin(q*2+b.w)*12,b.y-q*b.v,b.s,Math.sin(Math.min(1,q/1.4)*Math.PI)*.85*endF)}
   }
   g.globalAlpha=1;g.globalCompositeOperation="source-over";
   requestAnimationFrame(frame)}
  requestAnimationFrame(frame)});

 /* barres de cinéma */
 const kb=[{transform:"translateY(-100%)",offset:0},{transform:"none",offset:.045},{transform:"none",offset:.9},{transform:"translateY(-100%)",offset:1}];
 bt.animate(kb,{duration:T.END*1000,fill:"forwards"});bb.animate(kb.map(k=>({...k,transform:k.transform.replace("-100%","100%")})),{duration:T.END*1000,fill:"forwards"});

 /* ---------- sons ---------- */
 tone(220,T.SPH,1.4,"sine",.06,880);tone(330,.3,1.3,"triangle",.04,1320);noise(.2,1.1,.04);
 [[T.C1,988],[T.C2,1319],[T.C3,1568]].forEach(c=>{tone(c[1],c[0],.6,"sine",.05);tone(c[1]*1.5,c[0]+.05,.4,"triangle",.03)});
 tone(150,T.GROW,1,"sawtooth",.05,900);noise(T.GROW,.9,.1);sfxSwing();
 for(let i=0;i<7;i++)tone(1700+i*140,T.GROW+.1+i*.09,.16,"sine",.04);
 [0,1,2,3].forEach(i=>{const d=T.MOVE0+i*.4;noise(d,.3,.09);tone(500+i*90,d,.4,"sine",.05,1500)});
 tone(900,T.COMP,.5,"sine",.06,180);noise(T.COMP,.5,.08);
 noise(T.WAVE,.62,.3);tone(200,T.WAVE,.62,"sawtooth",.07,1600);tone(95,T.WAVE,.6,"sine",.14,260);
 noise(T.BOOM,1.3,.55);noise(T.BOOM+.05,.8,.35);tone(90,T.BOOM,1.2,"square",.2,30);tone(60,T.BOOM,1.9,"sine",.26,26);tone(1500,T.BOOM,.5,"sawtooth",.08,100);
 [1047,1319,1568,2093,2637].forEach((q,i)=>tone(q,T.BOOM+.25+i*.09,1.1,"triangle",.05));

 /* ---------- cible et fin ---------- */
 setTimeout(()=>{try{if(!lo)nShake(ts[0]);ts[0].animate([{filter:"brightness(2.8) drop-shadow(0 0 18px #7fe9ff)"},{filter:"none"}],{duration:700})}catch(e){}},T.BOOM*1000);
 try{nGlow(a,"#7fe9ff",1100)}catch(e){}
 try{await done}catch(e){console.error("[aqua-fx]",e)}
 finally{mv.cancel();root.remove();a.style.zIndex=prevZ}
};
})();
