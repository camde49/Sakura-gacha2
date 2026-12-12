/* =====================================================================
   MEGUMIN — ultime « EXPLOSION ! » : animation refaite
   Remplace boomAnim() (appelée par le combat pour le vfx « boom »). Les dégâts, le ciblage et l'immobilisation
   ne changent pas : seule l'animation est remplacée. Si quelque chose échoue, l'ancienne animation est utilisée.
   L'illustration de Megumin n'est jamais redessinée : c'est son élément de combat qui bouge ; seul le chapeau
   (qui tombe à côté d'elle à la fin) est dessiné en vectoriel.

   Chronologie (~7,8 s, réglable dans l'objet T, en secondes) :
     0.0 – 1.7  elle lève son bâton, un portail galactique bleu nuit à noyau orange s'ouvre dans le ciel,
                des courants bleus et violets s'enroulent autour et une sphère cyan se forme au-dessus de son bâton
     1.0 – 4.1  des étoiles géantes roses, violettes et cyan apparaissent, des anneaux dorés, des éclairs et des
                traînées multicolores tournent de plus en plus vite ; la sphère se déforme en étoile gigantesque
     4.15 – 4.5 l'énergie se comprime, puis détonation : flash doré et blanc qui recouvre tout l'écran
     4.5 – 6.2  explosion jaune doré et blanche, vagues d'énergie, éclats ; puis pluie d'étincelles dorées
     5.1 – 7.8  Megumin s'effondre au sol, son chapeau tombe à côté d'elle, puis elle se relève et le combat reprend
   ===================================================================== */
(function(){
"use strict";
if(typeof boomAnim=="undefined"||typeof nT=="undefined")return;
const orig=boomAnim;
const T={PORTAL:.2,SPH:.6,STAR0:1.0,RING:1.7,MORPH0:1.9,COMP:4.15,BOOM:4.5,FALL:5.15,GETUP:7.2,END:7.8};

const css=document.createElement("style");
css.textContent=`.mgu{position:fixed;inset:0;z-index:75;pointer-events:none;overflow:hidden}
.mgu canvas{position:absolute;inset:0;width:100%;height:100%}
.mgu .bar{position:absolute;left:0;right:0;height:8%;background:#000}.mgu .bar.t{top:0}.mgu .bar.b{bottom:0}`;
document.head.appendChild(css);

/* texture de galaxie (générée une seule fois) : bleu nuit, bras spiralés violets, noyau orange incandescent */
let GAL=null;
function galaxy(){
 if(GAL)return GAL;const S=512,c=document.createElement("canvas");c.width=c.height=S;const x=c.getContext("2d"),C=S/2;
 x.save();x.beginPath();x.arc(C,C,C-2,0,Math.PI*2);x.clip();
 let gr=x.createRadialGradient(C,C,0,C,C,C);gr.addColorStop(0,"#1a2a78");gr.addColorStop(.5,"#0b1650");gr.addColorStop(1,"#040a2a");x.fillStyle=gr;x.fillRect(0,0,S,S);
 for(let i=0;i<3400;i++){const arm=i%3,r=Math.pow(Math.random(),.72)*(C-6),an=arm*Math.PI*2/3+r*.021+(Math.random()+Math.random()-1)*(.12+.5*(1-r/C)),px=C+Math.cos(an)*r,py=C+Math.sin(an)*r,k=r/C;
  x.globalAlpha=.25+Math.random()*.7;x.fillStyle=k<.18?"#ffb04a":k<.4?(Math.random()<.5?"#ff9a3a":"#d79bff"):k<.75?(Math.random()<.5?"#8f7bff":"#69b6ff"):"#4f7bd8";
  x.beginPath();x.arc(px,py,.6+Math.random()*(k<.3?1.7:1.2),0,Math.PI*2);x.fill()}
 for(let i=0;i<300;i++){const an=Math.random()*Math.PI*2,r=Math.random()*C*.95;x.globalAlpha=.9;x.fillStyle="#fff";x.fillRect(C+Math.cos(an)*r,C+Math.sin(an)*r,1.6,1.6)}
 x.globalAlpha=1;gr=x.createRadialGradient(C,C,0,C,C,C*.34);gr.addColorStop(0,"rgba(255,235,170,1)");gr.addColorStop(.25,"rgba(255,160,50,.95)");gr.addColorStop(.6,"rgba(255,110,20,.45)");gr.addColorStop(1,"rgba(255,90,10,0)");x.fillStyle=gr;x.fillRect(0,0,S,S);
 x.restore();return GAL=c}

boomAnim=async function(u){
 let a,ts=[],A;
 try{const r=nT(u,"boom");a=r.a;A=r.A;ts=r.ts}catch(e){}
 if(!a||!A){return orig(u)}
 if(!ts.length){try{const L=u.side=="p"?B.E:B.P;ts=L.filter(x=>x.hp>0).map(uEl).filter(Boolean)}catch(e){}}
 const W=innerWidth,H=innerHeight,TAU=Math.PI*2,R=(x,y)=>x+Math.random()*(y-x),mn=Math.min(W,H);
 const lo=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches),N=n=>Math.round(n*(lo?.5:W<600?.7:1));
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-clamp(x),3),sm=x=>{x=clamp(x);return x*x*(3-2*x)};
 let tg={x:W/2,y:H*.3};if(ts.length){const cs=ts.map(ctr);tg={x:cs.reduce((s,c)=>s+c.x,0)/cs.length,y:cs.reduce((s,c)=>s+c.y,0)/cs.length}}
 const rB=Math.max(28,Math.min(56,mn*.07)),pr=Math.min(W*.36,H*.26),pcx=W/2,pcy=Math.max(pr+Math.max(16,H*.06),H*.1+pr);
 const dirx=Math.sign(tg.x-A.x)||1;

 /* ---------- calque, canvas, sprites ---------- */
 const root=document.createElement("div");root.className="mgu";
 const bt=document.createElement("div");bt.className="bar t";const bb=document.createElement("div");bb.className="bar b";
 const cv=document.createElement("canvas"),dpr=Math.min(window.devicePixelRatio||1,W<600?1.5:2);cv.width=W*dpr;cv.height=H*dpr;
 root.append(cv,bt,bb);document.body.appendChild(root);
 const kb=[{transform:"translateY(-100%)",offset:0},{transform:"none",offset:.04},{transform:"none",offset:.92},{transform:"translateY(-100%)",offset:1}];
 bt.animate(kb,{duration:T.END*1000,fill:"forwards"});bb.animate(kb.map(k=>({...k,transform:k.transform.replace("-100%","100%")})),{duration:T.END*1000,fill:"forwards"});
 const g=cv.getContext("2d");
 const sprite=(c0,c1)=>{const s=document.createElement("canvas");s.width=s.height=64;const x=s.getContext("2d"),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,c0);gr.addColorStop(.3,c1);gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(0,0,64,64);return s};
 const CY=sprite("#f2ffff","rgba(60,215,255,.75)"),PK=sprite("#fff0fb","rgba(255,110,215,.75)"),VI=sprite("#f6f0ff","rgba(160,110,255,.75)"),OR=sprite("#fff4d0","rgba(255,140,30,.75)"),GD=sprite("#fffbe0","rgba(255,215,70,.8)"),WH=sprite("#fff","rgba(255,248,220,.6)"),BL=sprite("#eef3ff","rgba(70,110,255,.75)");
 const dot=(s,x,y,r,al)=>{if(al<=.003||r<=0)return;g.globalAlpha=Math.min(1,al);g.drawImage(s,x-r,y-r,r*2,r*2)};
 const star5=(x,y,s,rot,inner)=>{g.beginPath();for(let i=0;i<10;i++){const an=rot+i*Math.PI/5-Math.PI/2,r=i%2?s*(inner||.45):s;i?g.lineTo(x+Math.cos(an)*r,y+Math.sin(an)*r):g.moveTo(x+Math.cos(an)*r,y+Math.sin(an)*r)}g.closePath()};
 const spark4=(x,y,s,al,rot,col)=>{if(al<=.01)return;dot(col||WH,x,y,s*1.5,al*.5);g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=Math.min(1,al);g.fillStyle="#fff";g.beginPath();
  g.moveTo(0,-s);g.lineTo(s*.16,-s*.16);g.lineTo(s,0);g.lineTo(s*.16,s*.16);g.lineTo(0,s);g.lineTo(-s*.16,s*.16);g.lineTo(-s,0);g.lineTo(-s*.16,-s*.16);g.closePath();g.fill();g.restore()};

 /* ---------- les mouvements de Megumin (son élément de combat) ---------- */
 function pose(t){
  const up=sm((t-.1)/.5)*(1-sm((t-T.BOOM)/.15));
  let x=0,y=-10*up,rot=-4*up+Math.sin(t*3.3)*1.4*up,sk=Math.sin(t*2.7)*2.5*up,sc=1+.06*up;
  if(t>1.9&&t<T.BOOM){const k=sm((t-1.9)/(T.COMP-1.9));x+=Math.sin(t*55)*(1+3*k)*.9;y+=Math.cos(t*47)*(.6+1.6*k)}
  const rc=sm((t-T.BOOM)/.12)*(1-sm((t-T.BOOM-.12)/.4));x-=dirx*16*rc;rot-=dirx*6*rc;
  const p=clamp((t-T.FALL)/.6),gu=1-sm((t-T.GETUP)/.5);
  const fall=(p<1?(p*p*(3-2*p)):1)+Math.sin(p*Math.PI*3)*(1-p)*.05*(p>0?1:0);
  rot+=-90*dirx*fall*gu;y+=A.h*.2*fall*gu;x+=dirx*A.w*.05*fall*gu;sc+=-.03*fall*gu;
  return `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) skewX(${(sk*(1-fall*gu)).toFixed(2)}deg) scale(${sc.toFixed(3)})`}
 const kf=[];for(let t=0;t<=T.END+.001;t+=.05)kf.push({transform:pose(t),offset:Math.min(1,t/T.END)});kf[kf.length-1].offset=1;
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 const mv=a.animate(kf,{duration:T.END*1000,easing:"linear",fill:"forwards"});

 /* ---------- éléments animés ---------- */
 const cols=[[PK,"#ff7ad9"],[VI,"#a56bff"],[CY,"#5fe6ff"]];
 const stars=Array.from({length:N(10)},(_,i)=>({a:i/N(10)*TAU+R(-.25,.25),rx:R(.55,1),ry:R(.45,1),s:R(1,1.7)*Math.max(26,mn*.055),t:T.STAR0+i*.3+R(0,.15),rot:R(0,TAU),v:R(-.7,.7),c:cols[i%3]}));
 const comets=Array.from({length:N(10)},(_,i)=>({a:R(0,TAU),r:R(1.3,2.9),y:R(.28,.45),tilt:R(-.7,.7),w:R(1.4,2.6)*(i%2?1:-1),c:[PK,CY,GD,VI,OR][i%5],col:["#ff7ad9","#5fe6ff","#ffd23a","#a56bff","#ff9a3a"][i%5]}));
 const rings=[{tilt:.35,r:1.75,ry:.3,w:1},{tilt:-.55,r:2.15,ry:.26,w:-1.25},{tilt:1.15,r:2.55,ry:.34,w:1.5}].map(r=>({...r,a:R(0,TAU)}));
 const flows=Array.from({length:6},(_,i)=>({th:i/6*TAU,bend:R(.2,.45)*(i%2?1:-1),o:Math.random(),c:i%2?VI:BL}));
 const cur=Array.from({length:5},(_,i)=>({a:R(0,TAU),r:1.06+i*.035,w:(i%2?-1:1)*R(.35,.7),c:i%2?"#a56bff":"#5fa8ff"}));
 const shards=Array.from({length:N(40)},()=>({a:R(0,TAU),v:R(.3,1),s:R(10,30),r:R(0,TAU),rt:R(-6,6),c:Math.random()<.5?"#fff6c8":"#ffc933"}));
 const spark=Array.from({length:N(120)},()=>({a:R(0,TAU),v:R(.2,1),s:R(5,16),r:R(0,TAU),c:Math.random()<.5?GD:WH}));
 const rain=Array.from({length:N(110)},()=>({x:R(0,W),y:R(-.1,.25)*H,vy:R(40,140),t:R(.5,2.1),s:R(1.5,4),w:R(0,TAU)}));
 let bolts=[],nextBolt=2.2;
 function jag(p,q,off,out){if(off<4){out.push(q);return}const m=[(p[0]+q[0])/2+R(-off,off),(p[1]+q[1])/2+R(-off,off)];jag(p,m,off/2,out);jag(m,q,off/2,out)}

 /* ---------- boucle ---------- */
 let last={x:A.x,y:A.y,w:A.w,h:A.h},sp={x:A.x+A.w*.3,y:A.y-A.h*.5},lt=performance.now();const t0=lt;
 const done=new Promise(res=>{
  function frame(now){try{step(now)}catch(e){console.error("[megumin-ult]",e);res()}}
  function step(now){
   const t=(now-t0)/1000,dt=Math.min(.05,(now-lt)/1000);lt=now;
   if(t>T.END||!root.isConnected){res();return}
   if(a.isConnected){const c=ctr(a);if(c.w)last=c}
   const ax=last.x,ay=last.y,aw=last.w,ah=last.h,boom=t-T.BOOM;
   g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);g.globalCompositeOperation="source-over";g.globalAlpha=1;
   const acc=1+2.2*sm((t-1.5)/(T.COMP-1.5)),mAmt=sm((t-T.MORPH0)/(T.COMP-T.MORPH0)),comp=sm((t-T.COMP)/.33);
   let sr=rB*(.3+1.3*sm((t-T.SPH)/1.2)+2.2*sm((t-T.STAR0)/(T.COMP-T.STAR0)));sr*=1-.88*comp;
   const tx=ax+aw*.3,ty=Math.max(sr+16,ay-ah*(.55+.95*sm((t-T.SPH)/2.6)));sp.x+=(tx-sp.x)*Math.min(1,dt*10);sp.y+=(ty-sp.y)*Math.min(1,dt*10);
   const pa=sm((t-T.PORTAL)/1.1)*(1-sm((boom+.05)/.3)),endF=1-sm((t-(T.END-.6))/.6);
   /* ---- passe arrière : ciel sombre, portail, étoiles ; avec un trou à l'emplacement de Megumin ---- */
   g.save();g.beginPath();g.rect(0,0,W,H);g.rect(ax-aw/2-2,ay-ah/2-2,aw+4,ah+4);g.clip("evenodd");
   const dimA=sm(t/.4)*(1-sm((boom+.05)/.3));
   if(dimA>0){const rg=g.createRadialGradient(ax,ay,aw*.6,ax,ay,Math.max(W,H)*.8);rg.addColorStop(0,"rgba(8,6,28,0)");rg.addColorStop(.25,"rgba(8,5,34,.55)");rg.addColorStop(1,"rgba(3,2,18,.93)");g.globalAlpha=dimA;g.fillStyle=rg;g.fillRect(0,0,W,H)}
   if(pa>0){
    const pk=ease((t-T.PORTAL)/1.1),Rp=pr*(.35+.65*pk);
    g.globalCompositeOperation="lighter";dot(VI,pcx,pcy,Rp*1.7,pa*.5);dot(BL,pcx,pcy,Rp*1.25,pa*.45);
    g.globalCompositeOperation="source-over";g.save();g.translate(pcx,pcy);g.rotate(t*.16*acc);g.globalAlpha=pa;g.drawImage(galaxy(),-Rp,-Rp,Rp*2,Rp*2);g.restore();
    g.globalCompositeOperation="lighter";dot(OR,pcx,pcy,Rp*.5,pa*(.55+.25*Math.sin(t*5)));
    g.lineWidth=2;g.strokeStyle="#9fb4ff";g.globalAlpha=pa*.8;g.beginPath();g.arc(pcx,pcy,Rp,0,TAU);g.stroke();
    for(const c of cur){c.a+=dt*c.w*acc;g.globalAlpha=pa*.85;g.lineWidth=3.2;g.strokeStyle=c.c;g.beginPath();g.arc(pcx,pcy,Rp*c.r,c.a,c.a+1.15);g.stroke();g.lineWidth=1.2;g.strokeStyle="#fff";g.stroke()}
   }
   g.globalCompositeOperation="lighter";
   const scx=ax,scy=ay-ah*.5;
   for(const s of stars){const k=ease((t-s.t)/.6);if(k<=0||boom>-.02)continue;const x=scx+Math.cos(s.a+t*.1)*Math.min(W*.42,aw*3.2)*s.rx,y=scy+Math.sin(s.a+t*.1)*Math.min(H*.34,ah*2.6)*s.ry*.9,sz=s.s*k*(1+.08*Math.sin(t*4+s.rot));
    dot(s.c[0],x,y,sz*2.4,.7*k);star5(x,y,sz,s.rot+t*s.v,.46);g.globalAlpha=.95*k;g.fillStyle=s.c[1];g.fill();star5(x,y,sz*.38,s.rot+t*s.v,.46);g.fillStyle="#fff";g.fill()}
   g.restore();
   /* ---- passe avant ---- */
   g.save();g.globalCompositeOperation="lighter";
   if(boom<.02){
    /* courants d'énergie du portail vers la sphère */
    const fa=sm((t-T.SPH)/.8)*(1-comp);
    for(const f of flows){const sx=pcx+Math.cos(f.th)*pr*.55,sy=pcy+Math.sin(f.th)*pr*.3,mx=(sx+sp.x)/2+f.bend*Math.abs(sp.y-sy)*1.2,my=(sy+sp.y)/2;
     g.globalAlpha=fa*.28;g.lineWidth=1.4;g.strokeStyle="#9fb0ff";g.beginPath();g.moveTo(sx,sy);g.quadraticCurveTo(mx,my,sp.x,sp.y);g.stroke();
     for(let j=0;j<3;j++){const k=((t*.45*acc+f.o+j/3)%1),e=k*k*(3-2*k),uu=1-e,x=uu*uu*sx+2*uu*e*mx+e*e*sp.x,y=uu*uu*sy+2*uu*e*my+e*e*sp.y;dot(f.c,x,y,5+7*Math.sin(k*Math.PI),fa*.9)}}
    /* éclairs autour de la sphère */
    if(t>=nextBolt&&sr>rB){const n=1+Math.floor(3*sm((t-2.2)/1.9));for(let i=0;i<n;i++){const an=R(0,TAU),p0=[sp.x+Math.cos(an)*sr*.9,sp.y+Math.sin(an)*sr*.9],r1=sr*R(1.8,3.6),p1=[sp.x+Math.cos(an+R(-.5,.5))*r1,sp.y+Math.sin(an+R(-.5,.5))*r1],pts=[p0];jag(p0,p1,r1*.22,pts);bolts.push({p:pts,t,col:["#ffe66a","#5fe6ff","#ff7ad9","#c8a2ff"][i%4]})}nextBolt=t+Math.max(.06,.3-.2*sm((t-2.2)/1.9))*(lo?2.5:1)}
    bolts=bolts.filter(b=>t-b.t<.16);
    for(const b of bolts){const al=1-(t-b.t)/.16;g.beginPath();b.p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.lineCap="round";g.globalAlpha=al*.3;g.lineWidth=9;g.strokeStyle=b.col;g.stroke();g.globalAlpha=al;g.lineWidth=2.5;g.stroke();g.lineWidth=1;g.strokeStyle="#fff";g.stroke()}
    /* anneaux dorés : moitié arrière, sphère, moitié avant */
    const ringHalf=(rg,front)=>{if(t<T.RING)return;const k=ease((t-T.RING)/.6),rr=sr*rg.r*(1-comp*.7);g.save();g.translate(sp.x,sp.y);g.rotate(rg.tilt+rg.a*0);g.scale(1,rg.ry);
     g.beginPath();g.arc(0,0,rr,front?0:Math.PI,front?Math.PI:TAU);g.restore();g.globalAlpha=.3*k;g.lineWidth=Math.max(5,sr*.12);g.strokeStyle="#ffb02e";g.stroke();g.globalAlpha=k;g.lineWidth=Math.max(1.6,sr*.035);g.strokeStyle="#fff1a8";g.stroke()};
    rings.forEach(rg=>{rg.a+=dt*rg.w*acc*1.3});
    rings.forEach(rg=>ringHalf(rg,false));
    /* sphère cyan qui devient une étoile gigantesque */
    const pulse=1+.04*Math.sin(t*13);dot(CY,sp.x,sp.y,sr*3.6,.55*(1-comp*.4));dot(BL,sp.x,sp.y,sr*2.3,.5);dot(PK,sp.x,sp.y,sr*2.6*mAmt,.28*mAmt);
    const rot=t*.5*acc*.6;g.globalCompositeOperation="source-over";
    const gr=g.createRadialGradient(sp.x-sr*.15,sp.y-sr*.18,0,sp.x,sp.y,sr*1.05);gr.addColorStop(0,"rgba(255,255,255,1)");gr.addColorStop(.25,"rgba(215,252,255,1)");gr.addColorStop(.55,"rgba(70,225,255,.97)");gr.addColorStop(.85,"rgba(40,120,255,.92)");gr.addColorStop(1,"rgba(110,60,255,0)");
    g.globalAlpha=1;g.fillStyle=gr;g.beginPath();
    for(let i=0;i<=120;i++){const th=i/120*TAU,f=Math.pow(Math.abs(Math.cos(2.5*(th-rot))),1.4),r=sr*pulse*((1-mAmt)+mAmt*(.4+.75*f));i?g.lineTo(sp.x+Math.cos(th)*r,sp.y+Math.sin(th)*r):g.moveTo(sp.x+Math.cos(th)*r,sp.y+Math.sin(th)*r)}
    g.closePath();g.fill();g.globalCompositeOperation="lighter";dot(WH,sp.x,sp.y,sr*.75,.8);
    rings.forEach(rg=>ringHalf(rg,true));
    /* traînées multicolores qui tournent de plus en plus vite */
    const ca=sm((t-T.RING)/.6)*(1-comp*.6);
    if(ca>0)for(const c of comets){
     for(let j=0;j<14;j++){const tt=j*.022,an=c.a+c.w*(t-tt)+.12*c.w*Math.pow(Math.max(0,t-tt-1.5),2),rr=sr*c.r*(1-comp*.7),x=sp.x+Math.cos(an)*rr,y=sp.y+Math.sin(an)*rr*c.y+Math.sin(an)*rr*c.tilt*.2;dot(c.c,x,y,(10-j*.55)*Math.max(.5,sr/90+.5),ca*(1-j/14)*.8)}}
    /* particules aspirées pendant la compression */
    if(t>T.COMP-.1)for(let i=0;i<N(50);i++){const k=((t-T.COMP)*2.2+i*.137)%1,an=i*2.399,d=(1-k)*Math.max(W,H)*.55,x=sp.x+Math.cos(an)*d,y=sp.y+Math.sin(an)*d;dot(i%3?GD:WH,x,y,3+7*k,Math.sin(k*Math.PI)*.9*comp)}
   }
   g.restore();
   /* ---- détonation et explosion : jaune doré et blanc, sur tout l'écran ---- */
   if(boom>=0){
    g.save();g.globalCompositeOperation="lighter";const k=boom,Rm=Math.hypot(W,H)*.9,sh=lo||k>.7?0:(1-k/.7)*12;if(sh)g.translate(R(-sh,sh),R(-sh,sh));
    const bx=sp.x,by=sp.y;
    if(k<.22){const q=k/.22;g.globalAlpha=1;g.strokeStyle="#fff7c4";g.lineCap="round";g.lineWidth=14*(1-q)+4;g.beginPath();g.moveTo(bx,by);g.lineTo(bx+(tg.x-bx)*q,by+(tg.y-by)*q);g.stroke();dot(WH,bx,by,sr*(4+14*q),1-q*.4)}
    const gw=ease((k-.05)/.55),A0=k<.5?1:1-sm((k-.5)/1.1);
    if(A0>0&&k>.05){const rg=g.createRadialGradient(tg.x,tg.y,0,tg.x,tg.y,Math.max(8,Rm*gw));
     rg.addColorStop(0,`rgba(255,255,255,${A0})`);rg.addColorStop(.28,`rgba(255,250,210,${A0*.97})`);rg.addColorStop(.55,`rgba(255,215,70,${A0*.85})`);rg.addColorStop(.8,`rgba(255,140,30,${A0*.5})`);rg.addColorStop(1,"rgba(255,90,10,0)");
     g.globalAlpha=1;g.fillStyle=rg;g.fillRect(-20,-20,W+40,H+40)}
    const fa=k<.06?k/.06:1-sm((k-.06)/.55);if(fa>0){g.globalAlpha=fa;g.fillStyle="#fff";g.fillRect(-20,-20,W+40,H+40)}
    for(let i=0;i<24;i++){const an=i/24*TAU+k*.4,l=Rm*(.45+.55*Math.abs(Math.sin(i*2.7))),w=.02;g.globalAlpha=(1-clamp(k/1.3))*.5;g.beginPath();g.moveTo(tg.x,tg.y);g.lineTo(tg.x+Math.cos(an-w)*l,tg.y+Math.sin(an-w)*l);g.lineTo(tg.x+Math.cos(an+w)*l,tg.y+Math.sin(an+w)*l);g.closePath();g.fillStyle="#ffe58a";g.fill()}
    [[.05,"#fff7c4",36],[.2,"#ffd23a",28],[.36,"#ffb02e",22],[.55,"#ffe98a",16]].forEach(r=>{const q=(k-r[0])/1.2;if(q<=0||q>=1)return;g.globalAlpha=1-q;g.lineWidth=r[2]*(1-q)+2;g.strokeStyle=r[1];g.beginPath();g.arc(tg.x,tg.y,Rm*.9*ease(q),0,TAU);g.stroke()});
    if(k<1.5)for(const s of shards){const q=ease(k/1.5),d=s.v*Rm*.8*q,x=tg.x+Math.cos(s.a)*d,y=tg.y+Math.sin(s.a)*d+q*q*60,an=s.r+s.rt*q;g.globalAlpha=(1-k/1.5)*.95;g.fillStyle=s.c;g.beginPath();g.moveTo(x+Math.cos(an)*s.s,y+Math.sin(an)*s.s);g.lineTo(x+Math.cos(an+2.6)*s.s*.4,y+Math.sin(an+2.6)*s.s*.4);g.lineTo(x+Math.cos(an-2.6)*s.s*.4,y+Math.sin(an-2.6)*s.s*.4);g.closePath();g.fill()}
    if(k<1.6)for(const s of spark){const q=ease(k/1.6),d=s.v*Rm*.85*q;spark4(tg.x+Math.cos(s.a)*d,tg.y+Math.sin(s.a)*d,s.s*(1-q*.4),(1-k/1.6)*.95,s.r+k*3,s.c)}
    /* pluie d'étincelles dorées */
    for(const r of rain){const q=k-r.t;if(q<0||q>2.3)continue;const y=r.y+r.vy*q+120*q*q,x=r.x+Math.sin(q*3+r.w)*10;g.globalAlpha=Math.sin(Math.min(1,q/2.3)*Math.PI)*(.6+.4*Math.sin(q*18+r.w))*endF;g.fillStyle="#ffe58a";g.fillRect(x-r.s/2,y-r.s*2,r.s,r.s*4);dot(GD,x,y,r.s*3.2,g.globalAlpha*.7)}
    g.restore()}
   /* ---- chapeau de Megumin : tombe à côté d'elle ---- */
   if(t>T.BOOM+.05){hat(t);}
   g.globalAlpha=1;g.globalCompositeOperation="source-over";
   requestAnimationFrame(frame)}
  /* chapeau de sorcière (vectoriel) : s'envole au moment du choc puis retombe en rebondissant */
  function hat(t){
   const HT0=T.BOOM+.05,HT1=T.FALL+.45,u0=clamp((t-HT0)/(HT1-HT0)),hs=A.w*.52,sx=A.x,sy=A.y-A.h*.55,ex=A.x+dirx*A.w*.9,ey=A.y+A.h*.4;
   let x=sx+(ex-sx)*u0,y=sy+(ey-sy)*u0-4*A.h*.8*u0*(1-u0),rot=dirx*(1-u0)*TAU*2.3-dirx*.38*u0+dirx*.05;
   if(t>HT1){const b=t-HT1;y-=Math.abs(Math.sin(b*9))*14*Math.exp(-b*5)}
   const al=sm((t-HT0)/.05)*(1-sm((t-(T.END-.6))/.6));if(al<=0)return;
   g.save();g.globalCompositeOperation="source-over";g.globalAlpha=al;g.translate(x,y);g.rotate(rot);
   g.fillStyle="#17143a";g.strokeStyle="#6d66c9";g.lineWidth=Math.max(1.2,hs*.04);
   g.beginPath();g.ellipse(0,hs*.22,hs*.95,hs*.26,0,0,TAU);g.fill();g.stroke();
   g.beginPath();g.moveTo(-hs*.52,hs*.16);g.quadraticCurveTo(-hs*.28,-hs*.55,hs*.12,-hs*.95);g.quadraticCurveTo(hs*.38,-hs*1.12,hs*.62,-hs*.72);g.quadraticCurveTo(hs*.3,-hs*.78,hs*.34,-hs*.42);g.quadraticCurveTo(hs*.4,-hs*.1,hs*.52,hs*.16);g.closePath();g.fill();g.stroke();
   g.fillStyle="#c4132a";g.beginPath();g.moveTo(-hs*.5,hs*.02);g.quadraticCurveTo(0,hs*.2,hs*.5,hs*.02);g.lineTo(hs*.52,hs*.17);g.quadraticCurveTo(0,hs*.34,-hs*.52,hs*.17);g.closePath();g.fill();
   g.fillStyle="rgba(150,140,255,.35)";g.beginPath();g.ellipse(-hs*.2,-hs*.3,hs*.08,hs*.3,.5,0,TAU);g.fill();
   g.restore()}
  requestAnimationFrame(frame)});

 /* ---------- sons ---------- */
 tone(60,0,2.8,"sawtooth",.06,150);tone(120,.2,2.5,"sine",.05,500);noise(.3,2,.03);tone(196,T.PORTAL,1,"triangle",.05,392);
 stars.forEach((s,i)=>tone(660+i*95,s.t,.5,"sine",.05,1320+i*40));tone(880,T.RING,.6,"triangle",.05,1760);
 for(let i=0;i<16;i++){const d=2.1+i*(.19-.0095*i);tone(380+i*65,d,.16,"square",.02+i*.002)}
 for(let i=0;i<9;i++)noise(2.3+i*.2+Math.random()*.1,.07,.05+i*.01);
 tone(1200,T.COMP,.35,"sine",.08,90);noise(T.COMP,.35,.12);
 noise(T.BOOM,1.7,.6);noise(T.BOOM+.05,1,.4);tone(80,T.BOOM,1.4,"square",.22,26);tone(50,T.BOOM,2.3,"sine",.3,24);tone(1700,T.BOOM,.4,"sawtooth",.08,100);
 [784,988,1175,1568,1976].forEach((f,i)=>tone(f,T.BOOM+.35+i*.1,1.1,"triangle",.05));
 for(let i=0;i<12;i++)tone(2000+Math.random()*1500,T.BOOM+.9+i*.13,.12,"sine",.03);
 noise(T.FALL+.45,.2,.2);tone(70,T.FALL+.45,.3,"sine",.2,40);tone(330,T.FALL+.5,.1,"triangle",.05);tone(260,T.FALL+.68,.1,"triangle",.04);

 /* ---------- cible et fin ---------- */
 setTimeout(()=>{try{ts.forEach(e=>{if(!lo)nShake(e);e.animate([{filter:"brightness(3) drop-shadow(0 0 20px #ffd23a)"},{filter:"none"}],{duration:900})})}catch(e){}},T.BOOM*1000);
 try{nGlow(a,"#ffd34a",900)}catch(e){}
 try{await done}catch(e){console.error("[megumin-ult]",e)}
 finally{mv.cancel();root.remove();a.style.zIndex=prevZ}
};
})();
