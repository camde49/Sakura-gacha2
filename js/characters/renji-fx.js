/* =====================================================================
   RENJI ABARAI — animations (aucune règle de combat ici). Chargé juste après renji.js.
     NV.rnSlash        coup d’épée horizontal puis retour
     NV.rnZabimaru     lame segmentée qui s’allonge, balaie les cibles une à une et se rétracte
     RENJIFX.shakaho   saisie, concentration, explosion rouge, relâchement
     RENJIFX.bankai    vidéo du Bankai
   + vapeur rouge autour de la carte pendant le mode Rage (u.rnRg>0)
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||typeof uEl!="function"||!window.SOLO)return;
const {FO}=window.SOLO;
const cl=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-cl(x),3);
const snd=(...a)=>{try{tone(...a)}catch(e){}},nz=(...a)=>{try{noise(...a)}catch(e){}};
const h1=i=>{const s=Math.sin(i*12.9898+.5)*43758.5453;return s-Math.floor(s)};
const scale=()=>Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620));
function canvas(z){const c=document.createElement("canvas"),d=Math.min(devicePixelRatio||1,1.5);
 c.width=innerWidth*d;c.height=innerHeight*d;c.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:"+z;
 document.body.appendChild(c);const g=c.getContext("2d");g.scale(d,d);return{c,g}}
function stage(ms,draw){const{c,g}=canvas(9100),t0=performance.now();
 return new Promise(res=>{const f=n=>{const t=n-t0;if(t>=ms){c.remove();return res()}
  g.clearRect(0,0,innerWidth,innerHeight);try{draw(g,t)}catch(e){console.error("[renji-fx]",e);c.remove();return res()}requestAnimationFrame(f)};requestAnimationFrame(f)})}
function glow(g,x,y,r,col,al){if(al<=0||r<=0)return;g.save();g.globalAlpha=cl(al);const q=g.createRadialGradient(x,y,0,x,y,r);
 q.addColorStop(0,col);q.addColorStop(1,col.replace(/[\d.]+\)$/,"0)"));g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
function hurt(e,amp){e.animate([{transform:"none",filter:"brightness(2.6)"},{transform:`translateX(${amp}px)`},{transform:`translateX(${-amp*.7}px)`},{transform:`translateX(${amp*.3}px)`},{transform:"none",filter:"none"}],{duration:420})}
function burst(g,x,y,q,s,col){if(q<0||q>1)return;g.save();g.globalAlpha=1-q;g.strokeStyle=col;g.lineCap="round";
 for(let i=0;i<10;i++){const an=i*.628+h1(i)*.5,a=(14+60*ease(q))*s,b=a+(26*(1-q))*s;g.lineWidth=(2+3*h1(i+4))*s;
  g.beginPath();g.moveTo(x+Math.cos(an)*a,y+Math.sin(an)*a);g.lineTo(x+Math.cos(an)*b,y+Math.sin(an)*b);g.stroke()}g.restore()}

/* ===================== BASE : coup d’épée horizontal ===================== */
NV.rnSlash=async(u,v)=>{const a=uEl(u),t=FO(u).find(z=>z.va==v),e=t&&uEl(t);if(!a||!e)return;
 const A=ctr(a),T=ctr(e),s=scale(),dx=T.x-A.x,dy=T.y-A.y+(u.side=="p"?1:-1)*A.h*.55,z=a.style.zIndex;a.style.zIndex=10;
 a.animate([{transform:"none"},{transform:`translate(${dx}px,${dy}px)`,offset:.3},{transform:`translate(${dx}px,${dy}px)`,offset:.65},{transform:"none"}],{duration:700,easing:"ease-in-out"});
 let done=0;
 await stage(700,(g,t)=>{const k=ease((t-210)/130),al=1-cl((t-340)/220);if(t<210||al<=0)return;
  if(!done){done=1;hurt(e,16);nz(0,.12,.4);snd(1700,0,.1,"sawtooth",.1,350)}
  const L=115*s,x0=T.x-L,x1=x0+2*L*k;
  g.save();g.globalAlpha=al;g.fillStyle="#fff";g.shadowColor="#cfe0ff";g.shadowBlur=14;
  g.beginPath();g.moveTo(x0,T.y);g.quadraticCurveTo((x0+x1)/2,T.y-11*s,x1,T.y);g.quadraticCurveTo((x0+x1)/2,T.y+3*s,x0,T.y);g.fill();g.restore()});
 a.style.zIndex=z};

/* ===================== AVANCÉE : Zabimaru ===================== */
function segment(g,x,y,ang,s,head){g.save();g.translate(x,y);g.rotate(ang);const L=25*s,H=8*s;
 g.shadowColor="rgba(255,90,90,.7)";g.shadowBlur=8;
 g.fillStyle="#17181f";g.strokeStyle="#dfe6f2";g.lineWidth=1.6*s;
 g.beginPath();g.moveTo(-L*.5,-H);g.lineTo(L*.45,-H*.8);g.lineTo(L*.6,0);g.lineTo(L*.45,H*.6);g.lineTo(-L*.5,H*.6);g.closePath();g.fill();g.stroke();
 /* crochet */
 g.fillStyle="#aeb6c6";g.beginPath();g.moveTo(-L*.3,-H);g.lineTo(-L*.55,-H*2.3);g.lineTo(L*.15,-H*.9);g.closePath();g.fill();
 if(head){g.fillStyle="#eef2fa";g.beginPath();g.moveTo(L*.45,-H);g.lineTo(L*1.5,0);g.lineTo(L*.45,H*.7);g.closePath();g.fill()}
 g.restore()}
NV.rnZabimaru=async(u,v)=>{const a=uEl(u);if(!a)return;
 const A=ctr(a),s=scale(),targets=FO(u).filter(z=>z.va==v).map(z=>({e:uEl(z)})).filter(o=>o.e).map(o=>({...o,p:ctr(o.e)}));
 if(!targets.length)return;
 targets.sort((p,q)=>p.p.x-q.p.x);
 /* trajet : de la garde à chaque cible, en arcs alternés (balayage), jusqu’au-delà de la dernière */
 const hand={x:A.x,y:A.y-A.h*.15},pts=[hand],marks=[],add=p=>pts.push(p);
 let prev=hand;
 targets.forEach((o,i)=>{const p=o.p,dx=p.x-prev.x,dy=p.y-prev.y,d=Math.hypot(dx,dy)||1,bend=(i%2?-1:1)*Math.min(110*s,d*.45),
   cx=(prev.x+p.x)/2-dy/d*bend,cy=(prev.y+p.y)/2+dx/d*bend;
  for(let j=1;j<=30;j++){const q=j/30;add({x:(1-q)*(1-q)*prev.x+2*(1-q)*q*cx+q*q*p.x,y:(1-q)*(1-q)*prev.y+2*(1-q)*q*cy+q*q*p.y})}
  marks.push(pts.length-1);prev=p});
 const len=[0];for(let i=1;i<pts.length;i++)len.push(len[i-1]+Math.hypot(pts[i].x-pts[i-1].x,pts[i].y-pts[i-1].y));
 const total=len[len.length-1];
 const at=d=>{let i=1;while(i<len.length-1&&len[i]<d)i++;const p=pts[i-1],q=pts[i],k=cl((d-len[i-1])/((len[i]-len[i-1])||1));
  return{x:p.x+(q.x-p.x)*k,y:p.y+(q.y-p.y)*k,a:Math.atan2(q.y-p.y,q.x-p.x)}};
 const WIND=220,OUT=300+220*targets.length,HOLD=160,BACK=340,END=WIND+OUT+HOLD+BACK;
 const hits=targets.map(()=>0),when=[];
 a.animate([{transform:"none"},{transform:"translateX(-9px) rotate(-7deg)",offset:WIND/END},{transform:"translateX(9px) rotate(6deg)",offset:(WIND+OUT*.5)/END},{transform:"none"}],{duration:END});
 nz(0,.25,.25);snd(300,0,.4,"sawtooth",.07,1400);
 await stage(END,(g,t)=>{
  const out=cl((t-WIND)/OUT),back=cl((t-WIND-OUT-HOLD)/BACK),reach=total*out*(1-ease(back));
  if(t<WIND){glow(g,hand.x,hand.y,60*s,"rgba(255,80,80,.8)",t/WIND);return}
  /* câble puis segments */
  g.save();g.strokeStyle="#8d93a3";g.lineWidth=3*s;g.beginPath();g.moveTo(hand.x,hand.y);
  for(let i=1;i<pts.length&&len[i]<=reach;i++)g.lineTo(pts[i].x,pts[i].y);const tip=at(reach);g.lineTo(tip.x,tip.y);g.stroke();g.restore();
  /* traits de vitesse derrière la pointe */
  if(back<=0&&out<1)for(let i=0;i<9;i++){const d=reach-20*s-i*14*s;if(d<0)break;const p=at(d),o=(h1(i+3)*2-1)*26*s;
   g.save();g.globalAlpha=.7*(1-i/9);g.strokeStyle=i%2?"#fff":"#ff9a9a";g.lineWidth=2*s;g.translate(p.x,p.y);g.rotate(p.a);
   g.beginPath();g.moveTo(-34*s,o);g.lineTo(12*s,o);g.stroke();g.restore()}
  for(let d=26*s;d<reach-20*s;d+=27*s){const p=at(d);segment(g,p.x,p.y,p.a,s)}
  if(reach>10)segment(g,tip.x,tip.y,tip.a,s*1.15,true);
  marks.forEach((m,i)=>{if(!hits[i]&&reach>=len[m]-2){hits[i]=1;when[i]=t;hurt(targets[i].e,18);nz(0,.18,.45);snd(1500-i*220,0,.12,"sawtooth",.11,260)}
   if(hits[i]){const q=(t-when[i])/380,p=targets[i].p;burst(g,p.x,p.y,q,s,"#fff");glow(g,p.x,p.y,85*s,"rgba(255,70,60,.85)",1-q)}})})};

/* ===================== CONTRE : Self Shakahō ===================== */
async function shakaho(d,foe,impact){const a=uEl(d),e=uEl(foe);if(!a||!e){impact();return}
 const A=ctr(a),T=ctr(e),s=scale(),dir=T.y>=A.y?1:-1,gap=A.h*.82,
  /* Renji bondit sur son adversaire, qu’il maintient à bout portant */
  dx=T.x-A.x-A.w*.2,dy=T.y-dir*gap-A.y,z=a.style.zIndex,END=2300;
 a.style.zIndex=10;e.style.zIndex=9;
 const hold=`translate(${dx}px,${dy}px)`,grab=`translate(0,${-dir*12}px) scale(1.06)`;
 a.animate([{transform:"none"},{transform:hold,offset:.14},{transform:hold,offset:.6},{transform:`translate(${dx}px,${dy-dir*26}px) rotate(-6deg)`,offset:.72},{transform:`translate(${dx}px,${dy-dir*14}px)`,offset:.84},{transform:"none"}],{duration:END,easing:"ease-in-out"});
 e.animate([{transform:"none"},{transform:"none",offset:.12},{transform:grab,offset:.18},{transform:grab+" rotate(2deg)",offset:.35},{transform:grab+" rotate(-2deg)",offset:.48},{transform:grab,offset:.62},{transform:`translate(0,${dir*24}px) rotate(7deg)`,offset:.72},{transform:"none",offset:.88},{transform:"none"}],{duration:END});
 const C={x:T.x+A.w*.12,y:T.y-dir*gap*.45};
 let boom=0;snd(120,0,1.2,"sawtooth",.08,700);
 await stage(END,(g,t)=>{
  if(t>330&&t<1400){const k=cl((t-330)/1000);
   for(let i=0;i<16;i++){const p=1-((t*.0016+h1(i))%1),an=h1(i+20)*6.283,r=90*s*p;glow(g,C.x+Math.cos(an)*r,C.y+Math.sin(an)*r,6*s,"rgba(255,90,70,1)",(1-p)*k)}
   glow(g,C.x,C.y,(16+52*k)*s,"rgba(255,30,20,.95)",1);glow(g,C.x,C.y,(8+18*k)*s,"rgba(255,235,220,1)",1)}
  if(t>=1400){const q=(t-1400)/800;
   if(!boom){boom=1;nz(0,.7,.7);snd(60,0,.7,"sine",.45,22);hurt(e,26);a.animate([{filter:"brightness(2.4)"},{filter:"none"}],{duration:380});impact()}
   glow(g,C.x,C.y,(90+170*ease(q))*s,"rgba(255,25,10,.95)",1-q);glow(g,C.x,C.y,(60+40*q)*s,"rgba(255,230,210,1)",1-q*1.6);
   g.save();g.globalAlpha=cl(1-q);g.strokeStyle="#ff6a50";g.lineWidth=8*s*(1-q)+1;g.beginPath();g.arc(C.x,C.y,(20+190*ease(q))*s,0,Math.PI*2);g.stroke();g.restore();
   burst(g,C.x,C.y,q*1.3,s*1.8,"#ffd0c0")}});
 if(!boom)impact();
 a.style.zIndex=z;e.style.zIndex=""}

/* ===================== Vidéo du Bankai ===================== */
function video(src){return new Promise(res=>{
 const root=document.createElement("div"),frame=document.createElement("div"),v=document.createElement("video");let done=0,tm=0;
 root.style.cssText="position:fixed;left:0;top:0;width:100vw;height:100vh;height:100dvh;z-index:2147483647;background:#000;overflow:hidden;touch-action:manipulation";
 document.body.appendChild(root);
 try{if(typeof fsOn=="function")fsOn()}catch(e){}
 try{if(screen.orientation&&screen.orientation.lock){const p=screen.orientation.lock("landscape");if(p&&p.catch)p.catch(()=>{})}}catch(e){}
 /* téléphone en portrait : la vidéo est tournée de 90° */
 const lay=()=>{const port=innerHeight>innerWidth;frame.style.cssText=port
  ?`position:absolute;top:0;left:${root.clientWidth}px;width:${root.clientHeight}px;height:${root.clientWidth}px;transform-origin:0 0;transform:rotate(90deg);overflow:hidden`
  :"position:absolute;inset:0;overflow:hidden"};
 lay();addEventListener("resize",lay);
 const end=()=>{if(done)return;done=1;clearTimeout(tm);removeEventListener("resize",lay);try{v.pause()}catch(e){}
  try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}root.remove();res()};
 v.src=src;v.preload="auto";v.playsInline=true;v.setAttribute("playsinline","");v.setAttribute("webkit-playsinline","");
 try{v.volume=cl((typeof FXV!="undefined"?FXV:1)*(typeof VOLV!="undefined"?VOLV:1))}catch(e){}
 v.style.cssText="display:block;width:100%;height:100%;object-fit:cover;background:#000";frame.appendChild(v);root.appendChild(frame);
 v.onended=end;v.onerror=end;
 const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;const q=v.play();if(q&&q.catch)q.catch(()=>{
  const tap=document.createElement("div");tap.textContent="Touche l’écran pour lancer le Bankai";
  tap.style.cssText="position:absolute;inset:0;z-index:5;display:grid;place-items:center;background:#000b;color:#fff;font:700 20px system-ui;text-align:center;padding:24px";root.appendChild(tap);
  root.addEventListener("click",()=>{tap.remove();v.play().catch(end)},{once:true})})});
 tm=setTimeout(end,30000);root.addEventListener("dblclick",end,{once:true})})}

/* ===================== Vapeur rouge du mode Rage ===================== */
const raging=u=>!!(u&&u.rnK&&u.rnRg>0&&u.hp>0&&!u.dead);
let layer=null,raf=0;
function kill(){if(raf){cancelAnimationFrame(raf);raf=0}if(layer){layer.c.remove();layer=null}}
function loop(n){raf=0;const L=typeof B!="undefined"&&B?[...B.P,...B.E].filter(raging):[];if(!L.length){kill();return}
 if(!layer||!layer.c.isConnected)layer=canvas(8800);
 const g=layer.g;g.clearRect(0,0,innerWidth,innerHeight);
 for(const u of L){const el=uEl(u);if(!el)continue;const r=ctr(el);
  g.save();
  for(let i=0;i<22;i++){const k=(n*.00045*(.7+h1(i)*.6)+h1(i+31))%1,side=i%2?1:-1,
    x=r.x+side*r.w*(.46+.1*h1(i+7))*(i%3?1:h1(i+11))+Math.sin(n*.003+i)*5,y=r.y+r.h*.45-k*r.h*1.1;
   glow(g,x,y,r.w*(.11+.09*k),"rgba(255,45,35,.65)",Math.sin(Math.PI*k)*.85)}
  g.globalCompositeOperation="destination-out";g.fillStyle="rgba(0,0,0,.82)";g.fillRect(r.x-r.w*.42,r.y-r.h*.42,r.w*.84,r.h*.84);
  g.restore()}
 raf=requestAnimationFrame(loop)}
if(typeof render=="function"){const _r=render;render=function(){const r=_r.apply(this,arguments);
 try{if(!raf&&typeof B!="undefined"&&B&&[...B.P,...B.E].some(raging))raf=requestAnimationFrame(loop)}catch(e){console.error("[renji-fx]",e)}return r}}

window.RENJIFX={shakaho,bankai:video};
})();
