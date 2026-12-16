/* Frieren — animations visuelles et effets de compétences. Chargé après frieren.js. */
(function(){
"use strict";
const D=window.FRIEREN_CORE;
if(!D||typeof NV=="undefined")return;
const {FX,ALLY,FOE,live,rainOn}=D;
const R_=(a,b)=>a+Math.random()*(b-a),PI=Math.PI,pick=a=>a[Math.random()*a.length|0];
let _gid=0;const gid=()=>"g"+(++_gid);
const done=(e,p)=>{p.then(()=>e.remove());return p};
const TGT=(u,v)=>{const{a,A,ts}=nT(u,v);return{a,A,ts:ts.filter(Boolean)}};
const SUP=(u,v)=>{const a=uEl(u),ts=ALLY(u).filter(x=>x.va==v).map(uEl).filter(Boolean);return{a,A:a&&ctr(a),ts}};
const NSV=(x,y,w,h,inner,st,cls)=>{const e=nEl(cls||"",x,y,w,h,st||"");e.innerHTML=`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="overflow:visible;display:block">${inner}</svg>`;return e};
const lerp=(a,b,t)=>a+(b-a)*t;

/* --- écran : tremblement, flash, assombrissement --- */
const shakeScreen=(amp,ms)=>{const w=document.getElementById("w");if(!w||!w.animate)return;const k=[];for(let i=0;i<9;i++)k.push({transform:`translate(${R_(-amp,amp)}px,${R_(-amp,amp)}px) rotate(${R_(-amp,amp)/14}deg)`});k.push({transform:"none"});w.animate(k,{duration:ms||420,easing:"ease-out"})};
const flashScreen=(col,peak,ms)=>{const e=nEl("",0,0,innerWidth,innerHeight,`background:radial-gradient(circle at 50% 45%,#fff 0,${col} 55%,transparent 100%);opacity:0;z-index:80`);done(e,nA(e,[{opacity:0},{opacity:peak||.8,offset:.18},{opacity:0}],{duration:ms||420,easing:"ease-out"}))};
const dimScreen=(op,inMs)=>{const e=nEl("",0,0,innerWidth,innerHeight,"background:radial-gradient(circle at 50% 50%,rgba(0,0,0,.45),rgba(0,0,10,.92));opacity:0;z-index:60");nA(e,[{opacity:0},{opacity:op||.8}],{duration:inMs||300});return{off:ms=>done(e,nA(e,[{opacity:op||.8},{opacity:0}],{duration:ms||350}))}};

/* --- impact : onde de choc, éclat, rayons, débris, poussière --- */
const shock=(T,col,sz,ms,dl)=>{const e=nEl("",T.x-sz/2,T.y-sz/2,sz,sz,`border-radius:50%;border:${Math.max(3,sz/26)}px solid ${col};box-shadow:0 0 ${sz/5}px ${col},inset 0 0 ${sz/6}px ${col};opacity:0`);done(e,nA(e,[{transform:"scale(.1)",opacity:1},{transform:"scale(1)",opacity:0}],{duration:ms||600,delay:dl||0,fill:"both",easing:"cubic-bezier(.1,.7,.3,1)"}))};
const core=(T,col,sz,ms)=>{const e=nEl("",T.x-sz/2,T.y-sz/2,sz,sz,`border-radius:50%;background:radial-gradient(circle,#fff 0,#fff 20%,${col} 50%,transparent 72%);opacity:0`);done(e,nA(e,[{transform:"scale(.2)",opacity:1},{transform:"scale(1.1)",opacity:.9,offset:.4},{transform:"scale(1.5)",opacity:0}],{duration:ms||380,easing:"ease-out"}))};
const rays=(T,col,n,len,ms)=>{for(let i=0;i<n;i++){const a=i/n*2*PI+R_(-.2,.2),L=len*R_(.6,1.2),e=nEl("",T.x,T.y-1.5,L,3,`transform-origin:0 50%;background:linear-gradient(90deg,#fff,${col} 45%,transparent);border-radius:3px;box-shadow:0 0 6px ${col};opacity:0`);
 done(e,nA(e,[{transform:`rotate(${a}rad) scaleX(0)`,opacity:1},{transform:`rotate(${a}rad) scaleX(1)`,opacity:1,offset:.3},{transform:`rotate(${a}rad) translateX(${L*.35}px) scaleX(.9)`,opacity:0}],{duration:ms||460,easing:"ease-out"}))}};
const parts=(T,cols,n,r,sz,ms,grav,shape)=>{for(let i=0;i<n;i++){const a=R_(0,2*PI),d=R_(.35,1)*r,s=R_(.5,1)*sz,c=pick(cols),dx=Math.cos(a)*d,dy=Math.sin(a)*d*.75-(grav?r*.35:0),
  e=nEl("",T.x-s/2,T.y-s/2,s,s,`background:${c};box-shadow:0 0 ${s}px ${c};border-radius:${shape||"50%"}`);
  done(e,nA(e,[{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${dx}px,${dy}px) rotate(${R_(-200,200)}deg)`,opacity:1,offset:.55},{transform:`translate(${dx*1.15}px,${dy+(grav||0)}px) rotate(${R_(-300,300)}deg) scale(.3)`,opacity:0}],{duration:(ms||700)*R_(.8,1.2),easing:"ease-out"}))}};
const dust=(T,col,n,sz,ms)=>{for(let i=0;i<n;i++){const s=R_(.6,1)*sz,dx=R_(-1,1)*sz*1.4,dy=R_(-.9,.1)*sz,e=nEl("",T.x-s/2+R_(-10,10),T.y-s/2,s,s,`border-radius:50%;background:radial-gradient(circle,${col},transparent 70%);filter:blur(3px);opacity:0`);
 done(e,nA(e,[{transform:"translate(0,0) scale(.3)",opacity:.9},{transform:`translate(${dx}px,${dy}px) scale(1.6)`,opacity:0}],{duration:(ms||800)*R_(.8,1.2),easing:"ease-out"}))}};
const hitFlash=(te,col)=>{if(te&&te.animate)te.animate([{filter:"none"},{filter:`brightness(2.4) drop-shadow(0 0 10px ${col||"#fff"})`,offset:.25},{filter:"none"}],{duration:380})};
/* impact complet : lvl 1 = base, 2 = avancée, 3 = ultime */
const impact=(te,col,lvl,alt)=>{const T=ctr(te);lvl=lvl||1;alt=alt||"#fff";
 core(T,col,60+lvl*34);shock(T,col,70+lvl*60,420+lvl*120);if(lvl>1)shock(T,alt,110+lvl*70,520+lvl*120,90);if(lvl>2)shock(T,col,260,800,200);
 rays(T,col,6+lvl*4,50+lvl*22);parts(T,[col,alt,"#fff"],6+lvl*6,40+lvl*24,5+lvl,500+lvl*150,lvl*12);
 hitFlash(te,col);nShake(te);if(lvl>=2)shakeScreen(2+lvl*2.5,260+lvl*140);if(lvl>=3)flashScreen(col,.55,420);sfxThwack();if(lvl>=2)tone(90,0,.35,"square",.12,40)};

/* --- vol d’un projectile avec traînée (rAF) --- */
const fly=(e,A,T,ms,o)=>new Promise(res=>{o=o||{};const t0=performance.now(),dx=T.x-A.x,dy=T.y-A.y,w=parseFloat(e.style.width)||0,h=parseFloat(e.style.height)||0,ease=o.ease||(t=>t*t);let last=0;
 const step=now=>{const t=(now-t0)/ms;if(t>=1||!e.isConnected){res();return}const q=ease(Math.max(0,t)),x=A.x+dx*q,y=A.y+dy*q-(o.arc||0)*Math.sin(PI*q);
  e.style.left=(x-w/2)+"px";e.style.top=(y-h/2)+"px";
  const an=Math.atan2(dy,dx)*180/PI;e.style.transform=`rotate(${o.face?an:(o.rot||0)*q}deg) scale(${lerp(1,o.sc||1,q)})`;
  if(o.trail&&now-last>(o.gap||26)){last=now;o.trail({x,y},q)}requestAnimationFrame(step)};requestAnimationFrame(step)});
const trailDot=(P,col,s,ms)=>{const e=nEl("",P.x-s/2,P.y-s/2,s,s,`border-radius:50%;background:radial-gradient(circle,#fff,${col} 55%,transparent 72%);opacity:.9`);done(e,nA(e,[{transform:"scale(1)",opacity:.9},{transform:"scale(.2)",opacity:0}],{duration:ms||360}))};

/* --- formes SVG --- */
const crystalEl=(x,y,w,h,lt,dk,mid)=>{const e=nEl("",x,y,w,h,"filter:drop-shadow(0 0 8px rgba(130,210,255,.9));transform-origin:50% 100%");const a=gid(),b=gid();lt=lt||"#f2fdff";dk=dk||"#2a7fd4";mid=mid||"#8ad4ff";
 e.innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none" width="${w}" height="${h}" style="display:block"><defs><linearGradient id="${a}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${lt}"/><stop offset="1" stop-color="${mid}"/></linearGradient><linearGradient id="${b}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${mid}"/><stop offset="1" stop-color="${dk}"/></linearGradient></defs><polygon points="50,0 6,28 18,100 50,100 50,32" fill="url(#${a})" stroke="#fff" stroke-width="1.2"/><polygon points="50,0 94,28 82,100 50,100 50,32" fill="url(#${b})" stroke="#e8fbff" stroke-width="1.2"/><polygon points="50,0 50,32 30,40 22,26" fill="#fff" opacity=".55"/><polyline points="30,40 34,92" stroke="#fff" stroke-width="2" opacity=".6" fill="none"/></svg>`;return e};
const rockEl=(x,y,s,pal)=>{pal=pal||["#b9a58c","#7a6a58","#3d3329"];const e=nEl("",x-s/2,y-s/2,s,s,"filter:drop-shadow(0 4px 6px rgba(0,0,0,.6))"),a=gid(),n=9,pts=[];
 for(let i=0;i<n;i++){const an=i/n*2*PI,r=R_(.62,1)*50;pts.push([50+Math.cos(an)*r,50+Math.sin(an)*r])}
 const P=pts.map(p=>p.join(",")).join(" "),f1=[pts[0],pts[1],pts[2],[50,50]].map(p=>p.join(",")).join(" "),f2=[pts[4],pts[5],pts[6],[50,50]].map(p=>p.join(",")).join(" ");
 e.innerHTML=`<svg viewBox="0 0 100 100" width="${s}" height="${s}" style="display:block"><defs><radialGradient id="${a}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="${pal[0]}"/><stop offset=".55" stop-color="${pal[1]}"/><stop offset="1" stop-color="${pal[2]}"/></radialGradient></defs><polygon points="${P}" fill="url(#${a})" stroke="#2a2118" stroke-width="2.5" stroke-linejoin="round"/><polygon points="${f1}" fill="#fff" opacity=".16"/><polygon points="${f2}" fill="#000" opacity=".22"/><polyline points="${pts[7].join(",")} 50,50 ${pts[3].join(",")}" fill="none" stroke="#2a2118" stroke-width="1.6" opacity=".7"/></svg>`;return e};
const petalEl=(x,y,s,col)=>{col=col||"#e8eef8";const e=nEl("",x-s/2,y-s/2,s,s*1.6,"filter:drop-shadow(0 0 6px #cfe2ff)"),a=gid();
 e.innerHTML=`<svg viewBox="0 0 50 80" width="${s}" height="${s*1.6}" style="display:block"><defs><linearGradient id="${a}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="${col}"/><stop offset="1" stop-color="#7f8fb0"/></linearGradient></defs><path d="M25,0 C50,18 50,56 25,80 C0,56 0,18 25,0Z" fill="url(#${a})" stroke="#fff" stroke-width="1.2"/><path d="M25,6 L25,72" stroke="#7f8fb0" stroke-width="1" opacity=".7"/></svg>`;return e};
const circleSvg=(s,c1,c2)=>{let t="";for(let i=0;i<36;i++){const a=i*10*PI/180;t+=`<line x1="${Math.cos(a)*86}" y1="${Math.sin(a)*86}" x2="${Math.cos(a)*(i%3?92:98)}" y2="${Math.sin(a)*(i%3?92:98)}" stroke="${c1}" stroke-width="${i%3?1.2:2}"/>`}
 let g="";for(let i=0;i<8;i++){const a=i*45*PI/180;g+=`<rect x="${Math.cos(a)*66-4}" y="${Math.sin(a)*66-2}" width="8" height="4" fill="${c2}" transform="rotate(${i*45+90} ${Math.cos(a)*66} ${Math.sin(a)*66})"/>`}
 const tri=(r,o)=>`<polygon points="${[0,1,2].map(i=>`${Math.cos((i*120+o)*PI/180)*r},${Math.sin((i*120+o)*PI/180)*r}`).join(" ")}" fill="none" stroke="${c1}" stroke-width="1.6"/>`;
 return `<svg viewBox="-100 -100 200 200" width="${s}" height="${s}" style="display:block;overflow:visible"><circle r="97" fill="none" stroke="${c1}" stroke-width="3"/><circle r="82" fill="none" stroke="${c2}" stroke-width="1.5" stroke-dasharray="6 5"/><circle r="52" fill="none" stroke="${c1}" stroke-width="2"/>${t}${g}${tri(52,-90)}${tri(52,-30)}<circle r="14" fill="${c2}" opacity=".5"/><circle r="6" fill="#fff"/></svg>`};
const circleEl=(T,s,c1,c2,ms,spin)=>{const e=nEl("",T.x-s/2,T.y-s/2,s,s,`filter:drop-shadow(0 0 10px ${c1}) drop-shadow(0 0 22px ${c1})`);e.innerHTML=circleSvg(s,c1,c2||"#fff");
 const k=spin||1;return done(e,nA(e,[{transform:"scale(.2) rotate(0deg)",opacity:0},{transform:`scale(1) rotate(${60*k}deg)`,opacity:1,offset:.25},{transform:`scale(1) rotate(${200*k}deg)`,opacity:1,offset:.8},{transform:`scale(1.15) rotate(${260*k}deg)`,opacity:0}],{duration:ms||900,easing:"ease-out"}))};
const boltPts=(A,B,seg,amp)=>{const dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,p=[[A.x,A.y]];for(let i=1;i<seg;i++){const t=i/seg;p.push([A.x+dx*t+nx*R_(-amp,amp),A.y+dy*t+ny*R_(-amp,amp)])}p.push([B.x,B.y]);return p};
const boltFx=(A,B,col,w,ms,branches)=>{const e=nEl("",0,0,innerWidth,innerHeight,`filter:drop-shadow(0 0 6px ${col}) drop-shadow(0 0 14px ${col});z-index:75`);let s="";const pl=(p,sw,c,op)=>`<polyline points="${p.map(q=>q.join(",")).join(" ")}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" opacity="${op}"/>`;
 const main=boltPts(A,B,9,Math.hypot(B.x-A.x,B.y-A.y)*.07+6);s+=pl(main,w*3,col,.45)+pl(main,w,"#fff",1);
 for(let i=0;i<(branches==null?2:branches);i++){const o=main[2+i*2]||main[2],ang=R_(-1,1),L=R_(30,70),b=boltPts({x:o[0],y:o[1]},{x:o[0]+Math.cos(ang+1.2)*L,y:o[1]+Math.sin(ang+1.2)*L},4,8);s+=pl(b,w*1.8,col,.4)+pl(b,w*.6,"#fff",.9)}
 e.innerHTML=`<svg width="${innerWidth}" height="${innerHeight}" style="display:block">${s}</svg>`;
 return done(e,nA(e,[{opacity:0},{opacity:1,offset:.08},{opacity:.25,offset:.2},{opacity:1,offset:.32},{opacity:.4,offset:.55},{opacity:1,offset:.7},{opacity:0}],{duration:ms||420}))};
const slashFx=(T,ang,len,col,th,ms)=>{const L=len||160,H=th||44,a=gid(),e=nEl("",T.x-L/2,T.y-H/2,L,H,`filter:drop-shadow(0 0 8px ${col||"#fff"}) drop-shadow(0 0 16px ${col||"#fff"});transform:rotate(${ang}deg)`);
 e.innerHTML=`<svg viewBox="0 0 100 40" width="${L}" height="${H}" preserveAspectRatio="none" style="display:block"><defs><linearGradient id="${a}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${col||"#fff"}" stop-opacity="0"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="${col||"#fff"}"/></linearGradient></defs><path d="M0,34 Q50,-16 100,30 Q52,10 0,34Z" fill="url(#${a})"/></svg>`;
 return done(e,nA(e,[{clipPath:"inset(0 100% 0 0)",opacity:1},{clipPath:"inset(0 0% 0 0)",opacity:1,offset:.45},{clipPath:"inset(0 0% 0 0)",opacity:0}],{duration:ms||340,easing:"ease-out"}))};
const hexShield=(T,s,c1,c2)=>{const a=gid(),b=gid();let h="";const r=13,dx=r*1.732,dy=r*1.5;for(let row=-7;row<=7;row++)for(let col=-7;col<=7;col++){const cx=col*dx+(row&1?dx/2:0),cy=row*dy;if(cx*cx+cy*cy>9000)continue;h+=`<polygon points="${[0,1,2,3,4,5].map(i=>`${(cx+Math.cos((i*60+30)*PI/180)*r).toFixed(1)},${(cy+Math.sin((i*60+30)*PI/180)*r).toFixed(1)}`).join(" ")}" fill="none" stroke="${c1||"#bff4ff"}" stroke-width="1.6" opacity=".9"/>`}
 const e=nEl("",T.x-s/2,T.y-s/2,s,s,`filter:drop-shadow(0 0 10px ${c1||"#7fe3ff"}) drop-shadow(0 0 22px ${c2||"#3aa0ff"})`);
 e.innerHTML=`<svg viewBox="-100 -100 200 200" width="${s}" height="${s}" style="display:block"><defs><radialGradient id="${a}"><stop offset=".55" stop-color="${c2||"#3aa0ff"}" stop-opacity=".05"/><stop offset="1" stop-color="${c1||"#7fe3ff"}" stop-opacity=".5"/></radialGradient><clipPath id="${b}"><circle r="96"/></clipPath></defs><circle r="96" fill="url(#${a})"/><g clip-path="url(#${b})">${h}</g><circle r="96" fill="none" stroke="#fff" stroke-width="3"/></svg>`;
 return done(e,nA(e,[{transform:"scale(.4)",opacity:0},{transform:"scale(1)",opacity:1,offset:.22},{transform:"scale(1.03)",opacity:1,offset:.78},{transform:"scale(1.18)",opacity:0}],{duration:900,easing:"ease-out"}))};
const waterOrb=(x,y,s)=>{const e=nEl("",x-s/2,y-s/2,s,s,`border-radius:50% 48% 52% 50%/50% 52% 48% 50%;background:radial-gradient(circle at 30% 26%,rgba(255,255,255,.95) 0 5%,rgba(200,240,255,.85) 9%,#5cbcff 34%,#1e76e6 64%,#0a3fa8 100%);box-shadow:inset -${s*.1}px -${s*.12}px ${s*.22}px rgba(0,25,110,.6),inset ${s*.08}px ${s*.1}px ${s*.16}px rgba(255,255,255,.5),0 0 ${s*.5}px ${s*.12}px rgba(60,160,255,.7)`);
 e.innerHTML=`<i style="position:absolute;left:18%;top:12%;width:34%;height:20%;border-radius:50%;background:rgba(255,255,255,.8);transform:rotate(-30deg);filter:blur(1px)"></i><i style="position:absolute;right:20%;bottom:16%;width:20%;height:11%;border-radius:50%;background:rgba(190,235,255,.55);filter:blur(2px)"></i>`;
 e.animate([{borderRadius:"50% 48% 52% 50%/50% 52% 48% 50%"},{borderRadius:"44% 56% 47% 53%/55% 45% 55% 45%"},{borderRadius:"50% 48% 52% 50%/50% 52% 48% 50%"}],{duration:480,iterations:Infinity});return e};
const drop=(P,s,ang)=>{const e=nEl("",P.x-s/2,P.y-s/2,s,s*1.3,`border-radius:50% 50% 50% 50%/62% 62% 38% 38%;background:radial-gradient(circle at 35% 30%,#fff,#8ad4ff 45%,#2a7fe0);box-shadow:0 0 ${s}px rgba(80,170,255,.8);transform:rotate(${ang||0}deg)`);return e};
const splash=(T,k)=>{k=k||1;for(let i=0;i<3;i++){const s=(70+i*46)*k,e=nEl("",T.x-s/2,T.y-s*.18+8*k,s,s*.36,`border-radius:50%;border:${Math.max(2,3*k)}px solid rgba(190,235,255,${.9-i*.2});box-shadow:0 0 ${10*k}px #4aa8ff,inset 0 0 ${8*k}px #4aa8ff`);done(e,nA(e,[{transform:"scale(.2)",opacity:1},{transform:"scale(1)",opacity:0}],{duration:620+i*120,delay:i*90,fill:"both",easing:"ease-out"}))}
 for(let i=0;i<10+6*k;i++){const an=-PI/2+R_(-1.1,1.1),sp=R_(.5,1)*(70+40*k),s=R_(5,11)*Math.sqrt(k),e=drop(T,s,an*180/PI+90);
  done(e,nA(e,[{transform:`translate(0,0) rotate(${an*180/PI+90}deg)`,opacity:1},{transform:`translate(${Math.cos(an)*sp}px,${Math.sin(an)*sp*1.3}px) rotate(${an*180/PI+90}deg)`,opacity:1,offset:.5},{transform:`translate(${Math.cos(an)*sp*1.3}px,${Math.sin(an)*sp*.4+50*k}px) rotate(${an*180/PI+180}deg)`,opacity:0}],{duration:R_(520,860),easing:"ease-out"}))}
 const c=nEl("",T.x-30*k,T.y-90*k,60*k,110*k,`background:linear-gradient(to top,rgba(255,255,255,.85),rgba(120,200,255,.55) 45%,transparent);border-radius:50% 50% 8% 8%;filter:blur(2px);transform-origin:50% 100%`);done(c,nA(c,[{transform:"scaleY(0) scaleX(.6)",opacity:1},{transform:"scaleY(1) scaleX(1)",opacity:.9,offset:.35},{transform:"scaleY(.9) scaleX(1.4)",opacity:0}],{duration:620,easing:"ease-out"}));
 dust(T,"rgba(200,235,255,.9)",5+3*k,40*k,700)};
const flameEl=(x,y,s,dark)=>{const e=nEl("",x-s/2,y-s,s,s*1.3,`border-radius:50% 50% 45% 45%/70% 70% 30% 30%;filter:blur(${Math.max(1,s/18)}px);background:radial-gradient(ellipse at 50% 85%,${dark?"#ffb07a 0,#e0201a 28%,#6a0010 55%,#000 80%":"#fff6b0 0,#ffb02e 28%,#ff4a1a 55%,#7a1000 80%"},transparent 82%);mix-blend-mode:normal`);return e};

/* --- panneaux GIF fournis --- */
const gif=async(name,ms,w,h,x,y)=>{w=w||360;h=h||Math.round(w*.565);x=x==null?innerWidth/2-w/2:x;y=y==null?Math.max(8,innerHeight*.1):y;
 const e=nEl("",x,y,w,h,"opacity:0;border-radius:12px;overflow:hidden;background:#000;box-shadow:0 0 40px #000c,0 0 0 2px rgba(255,255,255,.35)");const im=new Image();im.onerror=()=>{e.style.display="none"};im.src=FX+name;if(im.style)im.style.cssText="display:block;width:100%;height:100%;object-fit:cover";e.appendChild(im);
 await nA(e,[{opacity:0,transform:"scale(.9)"},{opacity:1,transform:"scale(1)",offset:.12},{opacity:1,offset:.88},{opacity:0}],{duration:ms});e.remove()};
const grow=(e,ms,from,ease)=>e.animate([{transform:`scale(${from||.1})`},{transform:"scale(1)"}],{duration:ms,easing:ease||"ease-out"}).finished.catch(()=>{});
const beamBar=(A,T,w,c1,c2,ms,glow)=>{const{e,g}=nLine("",A,T,w);e.style.background=`linear-gradient(180deg,transparent,${c2} 22%,${c1} 50%,${c2} 78%,transparent)`;e.style.boxShadow=`0 0 ${w*1.2}px ${w*.4}px ${glow||c2}`;e.style.borderRadius=w+"px";
 return done(e,nA(e,[{transform:`rotate(${g}deg) scaleX(0) scaleY(.4)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1) scaleY(1)`,opacity:1,offset:.28},{transform:`rotate(${g}deg) scaleX(1) scaleY(1.25)`,opacity:1,offset:.6},{transform:`rotate(${g}deg) scaleX(1) scaleY(.2)`,opacity:0}],{duration:ms||520,easing:"ease-out"}))};
const ghostOf=a=>{const c=a.cloneNode(true),r=a.getBoundingClientRect();c.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;pointer-events:none;z-index:68;opacity:0`;document.body.appendChild(c);return c};
const star=(P,s,col)=>{const e=nEl("",P.x-s/2,P.y-s/2,s,s,`filter:drop-shadow(0 0 ${s/3}px ${col})`);e.innerHTML=`<svg viewBox="0 0 10 10" width="${s}" height="${s}" style="display:block"><polygon points="5,0 6.2,3.8 10,5 6.2,6.2 5,10 3.8,6.2 0,5 3.8,3.8" fill="${col}"/><circle cx="5" cy="5" r="1.4" fill="#fff"/></svg>`;return e};
const icon=(kind,col,s)=>{const f={plus:`<rect x="4" y="0" width="2.2" height="10" rx="1" fill="${col}"/><rect x="0" y="4" width="10" height="2.2" rx="1" fill="${col}"/>`,chev:`<polyline points="1,7 5,3 9,7" stroke="${col}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><polyline points="1,10 5,6 9,10" stroke="${col}" stroke-width="2" opacity=".6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  star:`<polygon points="5,0 6.2,3.8 10,5 6.2,6.2 5,10 3.8,6.2 0,5 3.8,3.8" fill="${col}"/>`,z:`<text x="1" y="9" font-size="10" font-weight="900" font-family="system-ui,sans-serif" fill="${col}">Z</text>`}[kind];return`<svg viewBox="0 0 10 10" width="${s}" height="${s}" style="display:block">${f}</svg>`};
const rise=(T,kind,col,n,h,sz)=>{for(let i=0;i<n;i++){const s=R_(.7,1)*sz,e=nEl("",T.x+R_(-26,26)-s/2,T.y+R_(-4,20),s,s,`filter:drop-shadow(0 0 5px ${col});opacity:0`);e.innerHTML=icon(kind,col,s);
 done(e,nA(e,[{transform:"translateY(0) scale(.5)",opacity:0},{opacity:1,offset:.25},{transform:`translateY(${-h*R_(.7,1.2)}px) scale(1) rotate(${R_(-25,25)}deg)`,opacity:0}],{duration:R_(800,1200),delay:i*70,fill:"both",easing:"ease-out"}))}};
const column=(T,col,w,h,ms)=>{const e=nEl("",T.x-w/2,T.y-h+30,w,h,`background:linear-gradient(to top,${col},transparent);filter:blur(3px);border-radius:${w}px ${w}px 0 0;opacity:0;transform-origin:50% 100%`);done(e,nA(e,[{transform:"scaleY(0)",opacity:0},{transform:"scaleY(1)",opacity:.85,offset:.3},{transform:"scaleY(1.05) scaleX(.6)",opacity:0}],{duration:ms||800,easing:"ease-out"}))};
const auraFx=(kind,col,lvl)=>async(u,v)=>{const{a,ts}=SUP(u,v);if(!a)return;const L=ts.length?ts:[a];tone(660,0,.5,"sine",.1,1100);
 L.forEach((te,i)=>{const T=ctr(te);column(T,col,60,120,900);shock(T,col,110,800,i*60);rise(T,kind,col,8,70,16);nGlow(te,col,700)});await sl(850)};
const melee=(col,lvl,o)=>async(u,v)=>{o=o||{};const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);sfxSwing();nDash(a,A,T,o.k||.8,o.dm||380);await sl((o.dm||380)*.55);const n=o.n||1;
 for(let i=0;i<n;i++){slashFx(T,o.ang!=null?o.ang+i*(o.step||0):R_(-35,-10),o.len||170,col,o.th||46);if(i<n-1){hitFlash(ts[0],col);rays(T,col,6,40);await sl(110)}}
 impact(ts[0],col,lvl,o.alt);await sl(320)};
const punch=(col,lvl)=>async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);sfxSwing();nDash(a,A,T,.82,360);await sl(210);
 const s=star(T,70+lvl*30,col);nA(s,[{transform:"scale(.2) rotate(0)",opacity:1},{transform:"scale(1.2) rotate(45deg)",opacity:1,offset:.4},{transform:"scale(1.5) rotate(60deg)",opacity:0}],{duration:360}).then(()=>s.remove());impact(ts[0],col,lvl);await sl(320)};
const SVGW='<path d="M0,64 C14,24 56,-6 100,6 C86,16 80,24 78,32 C88,30 97,32 106,38 C90,44 84,50 82,58 C92,58 100,62 108,70 C90,74 82,82 78,90 C60,82 28,82 0,64Z"';
const wingEl=(x,y,s,flip)=>{const a=gid(),e=nEl("",x,y,s,s*.9,`transform-origin:${flip?"100%":"0%"} 60%;filter:drop-shadow(0 0 8px #7a3cff) drop-shadow(0 0 16px #2a0a5a)`);
 e.innerHTML=`<svg viewBox="0 0 110 100" width="${s}" height="${s*.9}" style="display:block;transform:scaleX(${flip?-1:1})"><defs><linearGradient id="${a}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a2a8a"/><stop offset=".6" stop-color="#15082c"/><stop offset="1" stop-color="#05020c"/></linearGradient></defs>${SVGW} fill="url(#${a})" stroke="#b78cff" stroke-width="1.6"/><path d="M4,62 C30,40 60,22 98,10" stroke="#b78cff" stroke-width="1" fill="none" opacity=".6"/></svg>`;return e};
const feather=(P,col)=>{const e=nEl("",P.x-5,P.y-12,10,24,`border-radius:50% 50% 50% 50%/80% 80% 20% 20%;background:linear-gradient(90deg,#150a2e,${col||"#6a3cc0"});box-shadow:0 0 6px ${col||"#6a3cc0"}`);
 done(e,nA(e,[{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${R_(-60,60)}px,${R_(40,110)}px) rotate(${R_(-200,200)}deg)`,opacity:0}],{duration:R_(900,1400),easing:"ease-in-out"}))};

Object.assign(NV,{
 /* ---------- mêlée ---------- */
 frhit:melee("#fff",1),frdagger:melee("#cfd6ff",1,{n:2,ang:-30,step:40,len:150}),frslash:melee("#e8f0ff",1,{dm:520,len:190}),
 frexec:melee("#ff4a4a",3,{len:300,th:80,n:3,ang:-40,step:40,alt:"#ffd0d0",dm:420}),
 frfist:punch("#ffd9a0",1),
 frdouble:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]),g=ghostOf(a);sfxSwing();g.style.left=(T.x+70-g.offsetWidth/2)+"px";g.style.top=(T.y+10-g.offsetHeight/2)+"px";
  await nA(g,[{opacity:0,transform:"scale(.5)",filter:"brightness(2) hue-rotate(40deg)"},{opacity:.85,transform:"scale(1)",filter:"hue-rotate(40deg)"}],{duration:300});circleEl({x:T.x+70,y:T.y+10},90,"#c58cff","#fff",700);
  nDash(g,{x:T.x+70,y:T.y+10},T,.75,300);await sl(180);slashFx(T,-20,190,"#e8c8ff",50);impact(ts[0],"#c58cff",2);await nA(g,[{opacity:.85},{opacity:0}],{duration:300});g.remove();await sl(150)},
 frflurry:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);sfxSwing();a.animate([{transform:"none"},{transform:`translate(${(T.x-A.x)*.6}px,${(T.y-A.y)*.6-70}px) scale(1.1)`,offset:.4},{transform:`translate(${(T.x-A.x)*.7}px,${(T.y-A.y)*.7}px)`,offset:.8},{transform:"none"}],{duration:1000});await sl(380);
  for(let i=0;i<3;i++){slashFx(T,-50+i*45,150,"#ffd9a0",40,220);impact(ts[0],"#ffd9a0",i==2?2:1);await sl(170)}await sl(250)},
 frvanish:async(u)=>{const a=uEl(u);if(!a)return;const A=ctr(a);tone(900,0,.25,"sine",.1,300);
  for(let i=0;i<5;i++){const g=ghostOf(a);g.style.filter="hue-rotate(160deg) brightness(1.6)";nA(g,[{opacity:.7,transform:`translateX(${i*-14}px)`},{opacity:0,transform:`translateX(${i*-30}px)`}],{duration:520,delay:i*50,fill:"both"}).then(()=>g.remove())}
  for(let i=0;i<8;i++){const e=nEl("",A.x-90,A.y+R_(-30,30),R_(60,120),2,"background:linear-gradient(90deg,transparent,#bfe6ff);border-radius:2px");done(e,nA(e,[{transform:"translateX(60px)",opacity:.9},{transform:"translateX(-60px)",opacity:0}],{duration:420,delay:i*40,fill:"both"}))}
  a.animate([{opacity:1,filter:"none"},{opacity:0,filter:"blur(6px) brightness(2)",offset:.28},{opacity:0,offset:.7},{opacity:1,filter:"brightness(2)",offset:.82},{opacity:1,filter:"none"}],{duration:1000});await sl(700);shock(A,"#9fd8ff",120,500);core(A,"#9fd8ff",90);await sl(320)},
 frblitz:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]),B2={x:T.x,y:T.y-64};sfxSwing();
  a.animate([{opacity:1},{opacity:0,filter:"brightness(3)",offset:.12},{opacity:0,offset:.85},{opacity:1,filter:"brightness(2)",offset:.92},{opacity:1,filter:"none"}],{duration:1500});
  shock(A,"#bfe6ff",120,400);for(let i=0;i<7;i++){const g=ghostOf(a),q=i/6;g.style.left=(lerp(A.x,B2.x,q)-g.offsetWidth/2)+"px";g.style.top=(lerp(A.y,B2.y,q)-g.offsetHeight/2)+"px";g.style.filter="hue-rotate(160deg) brightness(1.8)";nA(g,[{opacity:0},{opacity:.7,offset:.3},{opacity:0}],{duration:420,delay:i*45,fill:"both"}).then(()=>g.remove())}
  await sl(520);const g2=ghostOf(a);g2.style.left=(B2.x-g2.offsetWidth/2)+"px";g2.style.top=(B2.y-g2.offsetHeight/2)+"px";g2.style.filter="brightness(1.6)";core(B2,"#bfe6ff",100);
  nA(g2,[{opacity:0,transform:"scale(.6)"},{opacity:1,transform:"scale(1)",offset:.25},{opacity:1,offset:.7},{opacity:0}],{duration:600,fill:"both"}).then(()=>g2.remove());await sl(220);
  slashFx(T,-30,260,"#bfe6ff",70);await sl(90);slashFx(T,28,240,"#fff",60);impact(ts[0],"#9fd8ff",3,"#fff");await sl(650)},
 /* ---------- projectiles ---------- */
 frrock:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;sfxSwing();const T=ctr(ts[0]),r=rockEl(A.x,A.y,34);r.style.zIndex=72;
  await fly(r,A,T,520,{arc:50,rot:540,ease:t=>t*t,trail:(P)=>dust(P,"rgba(170,150,125,.8)",1,16,420),gap:40});r.remove();dust(T,"rgba(150,130,105,.9)",9,46,800);impact(ts[0],"#a8896a",1,"#d8c09a");
  for(let i=0;i<5;i++){const s=rockEl(T.x,T.y,R_(8,14));done(s,nA(s,[{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${R_(-60,60)}px,${R_(-70,10)}px) rotate(${R_(-300,300)}deg)`,opacity:1,offset:.5},{transform:`translate(${R_(-80,80)}px,${R_(20,60)}px)`,opacity:0}],{duration:650,easing:"ease-out"}))}await sl(300)},
 frpetal:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;sfxSwing();const T=ctr(ts[0]);
  await Promise.all([0,1,2,3].map(async i=>{await sl(i*85);const p=petalEl(A.x,A.y,16,"#e6ecf8");p.style.zIndex=72;await fly(p,A,{x:T.x+R_(-14,14),y:T.y+R_(-10,10)},430,{arc:R_(-70,70),face:1,ease:t=>t,trail:P=>trailDot(P,"#cfe2ff",10,300),gap:22});p.remove();rays(T,"#e8f2ff",5,34,300);parts(T,["#fff","#cfe2ff"],5,34,5,420)}));
  impact(ts[0],"#cfe2ff",1,"#fff");await sl(250)},
 frwater:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;sfxSwing();const T=ctr(ts[0]),o=waterOrb(A.x,A.y,26);o.style.zIndex=72;await grow(o,160,.3);
  await fly(o,A,T,420,{arc:30,ease:t=>t*t,trail:P=>{const d=drop(P,R_(5,9),0);done(d,nA(d,[{opacity:.9,transform:"scale(1)"},{opacity:0,transform:"scale(.3)"}],{duration:380}))},gap:24});o.remove();splash(T,.8);impact(ts[0],"#4aa8ff",1,"#bfe6ff");await sl(250)},
 frmproj:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;sfxSwing();const T=ctr(ts[0]),o=nEl("",A.x-14,A.y-14,28,28,"border-radius:50%;background:radial-gradient(circle,#fff 0,#e8c8ff 28%,#a64bff 60%,transparent 74%);box-shadow:0 0 18px 6px #a64bff;z-index:72");
  await grow(o,150,.2);await fly(o,A,T,400,{ease:t=>t*t,trail:P=>trailDot(P,"#c58cff",16,320),gap:20});o.remove();impact(ts[0],"#c58cff",1,"#fff");await sl(250)},
 fricespike:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;sfxSwing();const T=ctr(ts[0]);shock(A,"#bfeaff",70,400);
  await Promise.all([-1,0,1].map(async i=>{await sl((i+1)*95);const c=crystalEl(A.x-9,A.y-26,18,52);c.style.zIndex=72;const an=Math.atan2(T.y-A.y,T.x-A.x)*180/PI+90;c.style.transform=`rotate(${an}deg)`;
   const T2={x:T.x+i*20,y:T.y+R_(-8,8)};
   await fly(c,A,T2,360,{ease:t=>t*t,trail:P=>trailDot(P,"#cfeeff",9,300),gap:22,rot:0});c.remove();
   for(let k=0;k<5;k++){const s=crystalEl(T2.x-5,T2.y-8,10,18);done(s,nA(s,[{transform:`translate(0,0) rotate(${R_(0,360)}deg)`,opacity:1},{transform:`translate(${R_(-50,50)}px,${R_(-50,30)}px) rotate(${R_(-200,200)}deg)`,opacity:0}],{duration:600,easing:"ease-out"}))}
   core(T2,"#bfeaff",60)}));
  impact(ts[0],"#8ad4ff",1,"#fff");await sl(250)},
 frbullets:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;sfxSwing();core(A,"#d8c09a",60);
  await Promise.all(ts.map(async(te,i)=>{const T=ctr(te);for(let j=0;j<7;j++){await sl(i*40+(j?55:0));const s=rockEl(A.x,A.y,15);s.style.zIndex=72;core(A,"#ffe0a0",26,180);
    fly(s,A,{x:T.x+R_(-16,16),y:T.y+R_(-12,12)},230,{ease:t=>t,face:1,trail:P=>trailDot(P,"#d8c09a",7,200),gap:20}).then(()=>{s.remove();dust(ctr(te),"rgba(170,150,125,.9)",2,24,420);parts(ctr(te),["#d8c09a","#fff"],3,24,4,350);hitFlash(te,"#d8c09a");nShake(te);tone(180+j*20,0,.08,"square",.08,90)})}}));
  await sl(480);ts.forEach(te=>impact(te,"#a8896a",1,"#d8c09a"));await sl(300)},
 frwblade:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;sfxSwing();const T=ctr(ts[0]),id=gid(),e=nEl("",A.x-40,A.y-22,80,44,"filter:drop-shadow(0 0 8px #4aa8ff) drop-shadow(0 0 16px #1e76e6);z-index:72");
  e.innerHTML=`<svg viewBox="0 0 100 40" width="80" height="44" preserveAspectRatio="none" style="display:block"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1e76e6" stop-opacity="0"/><stop offset=".5" stop-color="#bfe6ff"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><path d="M0,36 Q50,-18 100,22 Q54,8 0,36Z" fill="url(#${id})"/></svg>`;
  await fly(e,A,T,400,{ease:t=>t*t,face:1,trail:P=>{const d=drop(P,R_(6,10),0);done(d,nA(d,[{opacity:.9},{opacity:0,transform:"translateY(14px)"}],{duration:400}))},gap:20});e.remove();slashFx(T,-25,230,"#9fd8ff",60);splash(T,1.1);impact(ts[0],"#4aa8ff",2,"#bfe6ff");await sl(300)},
 frflood:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);
  /* gouttes aspirées autour de Kanne */
  for(let i=0;i<26;i++){const an=R_(0,2*PI),r=R_(80,130),P0={x:A.x+Math.cos(an)*r,y:A.y+Math.sin(an)*r*.8},d=drop(P0,R_(5,10),an*57);d.style.zIndex=71;
   done(d,nA(d,[{transform:`translate(0,0) rotate(${an*57}deg)`,opacity:0},{opacity:1,offset:.2},{transform:`translate(${A.x-P0.x}px,${A.y-P0.y}px) rotate(${an*57+240}deg) scale(.4)`,opacity:.9}],{duration:520,delay:i*22,fill:"both",easing:"ease-in"}))}
  circleEl(A,110,"#4aa8ff","#bfe6ff",1300);tone(220,0,.6,"sine",.1,500);await sl(300);
  const o1=waterOrb(A.x,A.y,34);o1.style.zIndex=72;await grow(o1,300,.1,"ease-out");
  await fly(o1,A,T,380,{arc:36,ease:t=>t*t,trail:P=>{const d=drop(P,R_(6,11),0);done(d,nA(d,[{opacity:.9},{opacity:0,transform:"translateY(16px)"}],{duration:400}))},gap:20});o1.remove();splash(T,1);impact(ts[0],"#4aa8ff",2,"#bfe6ff");await sl(380);
  /* seconde boule : 3 fois plus grosse */
  const o2=waterOrb(A.x,A.y,104);o2.style.zIndex=72;shock(A,"#7fd0ff",170,700);shakeScreen(3,500);tone(150,0,.8,"sine",.14,420);
  for(let i=0;i<3;i++)shock({x:A.x,y:A.y},"#bfe6ff",110+i*50,700,i*140);
  await o2.animate([{transform:"scale(.1)"},{transform:"scale(1.12)",offset:.7},{transform:"scale(1)"}],{duration:720,easing:"ease-out"}).finished.catch(()=>{});
  await fly(o2,A,T,520,{arc:50,ease:t=>t*t,trail:P=>{const d=drop(P,R_(10,20),0);done(d,nA(d,[{opacity:.9},{opacity:0,transform:"translateY(24px) scale(.4)"}],{duration:520}));if(Math.random()<.5)trailDot(P,"#7fd0ff",44,420)},gap:18});o2.remove();
  splash(T,3);column(T,"rgba(150,215,255,.95)",120,260,1000);flashScreen("#7fd0ff",.6,520);shakeScreen(16,800);
  const wv=nEl("",T.x-innerWidth*.45,T.y-26,innerWidth*.9,56,"border-radius:50%;background:linear-gradient(90deg,transparent,rgba(120,200,255,.9),rgba(255,255,255,.95) 50%,rgba(120,200,255,.9),transparent);filter:blur(2px)");done(wv,nA(wv,[{transform:"scaleX(.1)",opacity:1},{transform:"scaleX(1)",opacity:.8,offset:.5},{transform:"scaleX(1.1) translateY(10px)",opacity:0}],{duration:760,easing:"ease-out"}));
  impact(ts[0],"#2a8cff",3,"#bfe6ff");await sl(700)},
 friceP:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;tone(500,0,.6,"triangle",.1,1200);shock(A,"#bfeaff",160,800);
  const pw=54,ph=170,p=crystalEl(A.x-pw/2,A.y-ph+26,pw,ph);p.style.zIndex=72;nA(p,[{transform:"scaleY(0)"},{transform:"scaleY(1.06)",offset:.7},{transform:"scaleY(1)"}],{duration:480,easing:"cubic-bezier(.2,1.2,.4,1)"});
  for(let i=0;i<14;i++){const sx=A.x+R_(-70,70),c=crystalEl(sx-9,A.y-R_(30,60)+14,R_(14,24),R_(36,64));c.style.zIndex=71;nA(c,[{transform:"scaleY(0)"},{transform:"scaleY(1)"}],{duration:320,delay:i*28,fill:"both",easing:"cubic-bezier(.2,1.3,.4,1)"});done(c,nA(c,[{opacity:1},{opacity:1,offset:.7},{opacity:0}],{duration:1500,delay:0,fill:"both"}))}
  rise(A,"star","#e8fbff",10,90,14);await sl(560);nGlow(a,"#bfeaff",500);flashScreen("#bfeaff",.35,300);await sl(260);
  await Promise.all(ts.map(async(te,ti)=>{const T=ctr(te);await sl(ti*140);const n=8;
   for(let i=1;i<=n;i++){const q=i/n,x=lerp(A.x,T.x,q),y=lerp(A.y,T.y,q),w=R_(22,34)*(0.7+q),h=R_(50,90)*(.7+q*.6),c=crystalEl(x-w/2+R_(-14,14),y-h+24,w,h);c.style.zIndex=71;
    nA(c,[{transform:"scaleY(0)"},{transform:"scaleY(1)"}],{duration:230,delay:i*55,fill:"both",easing:"cubic-bezier(.2,1.3,.4,1)"});done(c,nA(c,[{opacity:1},{opacity:1,offset:.75},{opacity:0}],{duration:1200,fill:"both"}));sfxThwack()}
   await sl(n*55);for(let i=0;i<7;i++){const w=R_(34,56),h=R_(90,150),c=crystalEl(T.x-w/2+R_(-44,44),T.y-h+34+R_(-14,18),w,h);c.style.zIndex=73;nA(c,[{transform:"scaleY(0)"},{transform:"scaleY(1)"}],{duration:260,delay:i*30,fill:"both",easing:"cubic-bezier(.2,1.4,.4,1)"});
    done(c,nA(c,[{opacity:1,transform:"scale(1)"},{opacity:1,offset:.6},{opacity:0,transform:"scale(1.1)"}],{duration:1100,fill:"both"}))}
   await sl(240);const fr=nEl("",T.x-60,T.y-60,120,120,"border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.95),rgba(160,220,255,.6) 45%,transparent 72%)");done(fr,nA(fr,[{transform:"scale(.2)",opacity:1},{transform:"scale(1.6)",opacity:0}],{duration:600}));
   impact(te,"#8ad4ff",3,"#fff");for(let i=0;i<10;i++){const s=crystalEl(T.x-6,T.y-10,12,22);done(s,nA(s,[{transform:`translate(0,0) rotate(0)`,opacity:1},{transform:`translate(${R_(-110,110)}px,${R_(-110,40)}px) rotate(${R_(-400,400)}deg)`,opacity:0}],{duration:900,easing:"ease-out"}))}
   for(let i=0;i<12;i++){const sn=nEl("",T.x+R_(-70,70),T.y-90+R_(-20,20),6,6,"border-radius:50%;background:#fff;box-shadow:0 0 6px #bfeaff");done(sn,nA(sn,[{transform:"translateY(0)",opacity:1},{transform:`translateY(${R_(90,150)}px)`,opacity:0}],{duration:R_(900,1500),delay:i*40,fill:"both"}))}}));
  for(let i=0;i<10;i++){const sh=crystalEl(A.x-6,A.y-60,12,24);done(sh,nA(sh,[{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${R_(-90,90)}px,${R_(-120,20)}px) rotate(${R_(-300,300)}deg)`,opacity:0}],{duration:800,easing:"ease-out"}))}
  nA(p,[{opacity:1,transform:"scaleY(1)"},{opacity:0,transform:"scaleY(1.1) scaleX(1.3)"}],{duration:300}).then(()=>p.remove());shock(A,"#bfeaff",170,600);await sl(700)},
 /* ---------- Richter / Ehre / Edel ---------- */
 frwall:async(u)=>{const a=uEl(u);if(!a)return;const A=ctr(a),E=FOE(u).map(uEl).filter(Boolean),y=E.length?(A.y+ctr(E[0]).y)/2:A.y-120,w=innerWidth*.9,h=130,id=gid();tone(110,0,.7,"square",.14,60);shakeScreen(7,700);
  const e=nEl("",innerWidth*.05,y-h*.55,w,h,"filter:drop-shadow(0 8px 10px #000a);transform-origin:50% 100%;z-index:72");
  let br="";for(let r=0;r<5;r++)for(let c=0;c<16;c++){const ox=(r&1)?-.5:0,x=(c+ox)*w/15,ww=w/15-3,hh=h/5.4,sh=R_(0,40)|0;br+=`<rect x="${x}" y="${r*h/5.2+8}" width="${ww}" height="${hh}" rx="3" fill="rgb(${110+sh},${95+sh},${78+sh})" stroke="#2a2118" stroke-width="2"/>`}
  let top="M0,"+h;for(let i=0;i<=16;i++)top+=` L${i*w/16},${R_(0,16)}`;top+=` L${w},${h} Z`;
  e.innerHTML=`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="display:block"><defs><clipPath id="${id}"><path d="${top}"/></clipPath></defs><g clip-path="url(#${id})">${br}<rect width="${w}" height="${h}" fill="url(#${id}g)" opacity="0"/></g></svg>`;
  for(let i=0;i<8;i++)dust({x:R_(innerWidth*.1,innerWidth*.9),y:y+h*.4},"rgba(160,140,115,.9)",2,50,900);
  await nA(e,[{transform:"scaleY(0)",opacity:1},{transform:"scaleY(1.08)",opacity:1,offset:.35},{transform:"scaleY(1)",opacity:1,offset:.45},{transform:"scaleY(1)",opacity:1,offset:.85},{transform:"translateY(30px) scaleY(.9)",opacity:0}],{duration:1500,easing:"ease-out"});e.remove();
  const L=live(ALLY(u));L.forEach(x=>{const te=uEl(x);if(te){const T=ctr(te);shock(T,"#7fe3ff",100,700);rise(T,"star","#bff4ff",5,50,12)}});await sl(300)},
 frcage:async(u,v)=>{const{a,ts}=TGT(u,v);if(!ts.length)return;await Promise.all(ts.map(async te=>{const T=ctr(te);tone(140,0,.5,"square",.1,60);dust({x:T.x,y:T.y+30},"rgba(150,130,105,.9)",5,50,700);
  const n=9;for(let i=0;i<n;i++){const an=i/n*2*PI,rx=Math.cos(an)*44,ry=Math.sin(an)*20,h=R_(70,110),s=nEl("",T.x+rx-11,T.y+ry+24-h,22,h,"transform-origin:50% 100%;z-index:"+(ry>0?73:71)+";filter:drop-shadow(0 3px 4px #0008)");
   s.innerHTML=`<svg viewBox="0 0 22 100" preserveAspectRatio="none" width="22" height="${h}" style="display:block"><polygon points="11,0 22,100 0,100" fill="#8a7a66" stroke="#2a2118" stroke-width="2"/><polygon points="11,0 22,100 11,100" fill="#000" opacity=".25"/><polygon points="11,0 0,100 6,100" fill="#fff" opacity=".18"/></svg>`;
   done(s,nA(s,[{transform:`scaleY(0) rotate(${R_(-10,10)}deg)`},{transform:"scaleY(1.05)",offset:.2},{transform:"scaleY(1)",offset:.3},{transform:"scaleY(1)",offset:.8},{transform:"translateY(40px) scaleY(.5)",opacity:0}],{duration:1200,delay:i*40,fill:"both",easing:"ease-out"}))}
  await sl(440);impact(te,"#a8896a",2,"#d8c09a");parts(T,["#8a7a66","#b9a58c"],10,60,8,800,30,"30%")}));await sl(650)},
 frgiant:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);circleEl(A,120,"#d8b070","#fff3c0",1200);
  for(let i=0;i<24;i++){const an=R_(0,2*PI),r=R_(90,140),P0={x:A.x+Math.cos(an)*r,y:A.y-60+Math.sin(an)*r*.7},s=rockEl(P0.x,P0.y,R_(6,12));done(s,nA(s,[{opacity:0},{opacity:1,offset:.2},{transform:`translate(${A.x-P0.x}px,${A.y-60-P0.y}px) scale(.3)`,opacity:.9}],{duration:520,delay:i*24,fill:"both",easing:"ease-in"}))}
  const big=rockEl(A.x,A.y-60,26);big.style.zIndex=72;tone(120,0,.8,"sawtooth",.1,300);await big.animate([{transform:"scale(.3)"},{transform:"scale(3.4)"}],{duration:760,easing:"cubic-bezier(.2,1,.4,1)"}).finished.catch(()=>{});big.style.transform="scale(3.4)";
  await sl(120);sfxSwing();await fly(big,{x:A.x,y:A.y-60},T,430,{ease:t=>t*t,rot:260,sc:1.15,trail:P=>{dust(P,"rgba(170,150,125,.85)",1,40,500);trailDot(P,"#ffd9a0",34,300)},gap:22});big.remove();
  dust(T,"rgba(150,130,105,.9)",14,80,1000);impact(ts[0],"#c9a070",3,"#fff3c0");for(let i=0;i<8;i++){const s=rockEl(T.x,T.y,R_(12,26));done(s,nA(s,[{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${R_(-110,110)}px,${R_(-130,0)}px) rotate(${R_(-400,400)}deg)`,opacity:1,offset:.5},{transform:`translate(${R_(-140,140)}px,${R_(40,90)}px)`,opacity:0}],{duration:900,easing:"ease-out"}))}
  await sl(450);hexShield(A,150,"#bff4ff","#3aa0ff");tone(700,0,.5,"sine",.1,1200);await sl(700)},
 frtelek:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!ts.length)return;const R2=[];for(let i=0;i<6;i++){const s=rockEl(A.x+R_(-50,50),A.y+R_(-20,20),R_(14,22));s.style.zIndex=72;s.style.filter="drop-shadow(0 0 8px #c58cff) drop-shadow(0 0 14px #a64bff)";R2.push(s);nA(s,[{transform:"translateY(14px) scale(.5)",opacity:0},{transform:"translateY(-24px) scale(1)",opacity:1}],{duration:420,delay:i*40,fill:"both"})}
  circleEl(A,90,"#c58cff","#fff",900);tone(400,0,.5,"sine",.08,200);await sl(560);
  await Promise.all(R2.map(async(s,i)=>{const te=ts[i%ts.length],T=ctr(te),P=ctr(s);s.getAnimations().forEach(x=>x.cancel());await fly(s,{x:P.x,y:P.y-24},T,340,{ease:t=>t*t,rot:540,trail:Q=>trailDot(Q,"#c58cff",10,260),gap:24});s.remove();parts(T,["#c58cff","#fff"],4,30,5,400);hitFlash(te,"#c58cff");nShake(te);sfxThwack()}));
  ts.forEach(te=>impact(te,"#c58cff",1,"#fff"));await sl(300)},
 frhypno:async(u,v)=>{const{ts}=TGT(u,v);if(!ts.length)return;const T=ctr(ts[0]),id=gid();nGlow(ts[0],"#ff7ad9",1100);tone(400,0,.9,"sine",.08,200);
  const sp=nEl("",T.x-70,T.y-70,140,140,"opacity:0");let d="M0,0";for(let i=1;i<=120;i++){const an=i*.32,r=i*.55;d+=` L${(Math.cos(an)*r).toFixed(1)},${(Math.sin(an)*r).toFixed(1)}`}
  sp.innerHTML=`<svg viewBox="-70 -70 140 140" width="140" height="140" style="display:block;filter:drop-shadow(0 0 8px #ff7ad9)"><path d="${d}" fill="none" stroke="#ff9aea" stroke-width="3" stroke-linecap="round"/></svg>`;done(sp,nA(sp,[{transform:"scale(.3) rotate(0)",opacity:0},{transform:"scale(1) rotate(180deg)",opacity:.9,offset:.3},{transform:"scale(1.1) rotate(720deg)",opacity:.9,offset:.8},{opacity:0}],{duration:1100}));
  const eye=nEl("",T.x-34,T.y-62,68,40,"filter:drop-shadow(0 0 10px #ff4ad0);opacity:0");eye.innerHTML=`<svg viewBox="0 0 100 60" width="68" height="40" style="display:block"><defs><radialGradient id="${id}"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#ff7ad9"/><stop offset="1" stop-color="#5a0a6a"/></radialGradient></defs><path d="M2,30 Q50,-12 98,30 Q50,72 2,30Z" fill="#fff" stroke="#ff4ad0" stroke-width="3"/><circle cx="50" cy="30" r="19" fill="url(#${id})"/><circle cx="50" cy="30" r="8" fill="#14001e"/><circle cx="44" cy="24" r="4" fill="#fff"/></svg>`;
  done(eye,nA(eye,[{transform:"scale(.2)",opacity:0},{transform:"scale(1.15)",opacity:1,offset:.25},{transform:"scale(1)",opacity:1,offset:.8},{opacity:0}],{duration:1100}));
  for(let i=0;i<3;i++)shock(T,"#ff7ad9",120,800,i*220);await sl(1000)},
 frcube:async(u,v)=>{const{a,ts}=SUP(u,v);if(!a)return;const L=ts.length?ts:[a],C=L.reduce((s,e)=>{const c=ctr(e);return{x:s.x+c.x/L.length,y:s.y+c.y/L.length}},{x:0,y:0}),id=gid();tone(560,0,.7,"sine",.1,1400);
  const cs=Math.min(150,innerWidth*.3),e=nEl("",C.x-cs/2,C.y-cs/2,cs,cs,"filter:drop-shadow(0 0 14px #7fd8ff) drop-shadow(0 0 30px #3aa0ff);z-index:72");
  e.innerHTML=`<svg viewBox="0 0 100 100" width="${cs}" height="${cs}" style="display:block"><defs><linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2fdff" stop-opacity=".9"/><stop offset="1" stop-color="#7fd8ff" stop-opacity=".6"/></linearGradient><linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fe0ff" stop-opacity=".75"/><stop offset="1" stop-color="#2a7fd4" stop-opacity=".7"/></linearGradient><linearGradient id="${id}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5fb4ff" stop-opacity=".7"/><stop offset="1" stop-color="#1a4fa4" stop-opacity=".75"/></linearGradient></defs><polygon points="50,4 94,27 50,50 6,27" fill="url(#${id}a)" stroke="#fff" stroke-width="1.5"/><polygon points="6,27 50,50 50,96 6,73" fill="url(#${id}b)" stroke="#fff" stroke-width="1.5"/><polygon points="94,27 50,50 50,96 94,73" fill="url(#${id}c)" stroke="#fff" stroke-width="1.5"/><path d="M50,50 L50,96 M6,27 L50,50 L94,27" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/></svg>`;
  await nA(e,[{transform:"scale(.2) rotate(-40deg)",opacity:0},{transform:"scale(1) rotate(0deg)",opacity:1,offset:.35},{transform:"scale(1.15) rotate(20deg)",opacity:1,offset:.6},{transform:"scale(3.4) rotate(40deg)",opacity:.35,offset:.9},{transform:"scale(4) rotate(50deg)",opacity:0}],{duration:1300,easing:"ease-in-out"});e.remove();
  L.forEach((te,i)=>{const T=ctr(te);shock(T,"#7fd8ff",110,700,i*70);rise(T,"star","#bfeaff",7,70,14);nGlow(te,"#7fd8ff",600)});await sl(450)},
 frboulders:async(u,v)=>{const{ts}=TGT(u,v);if(!ts.length)return;await Promise.all(ts.map(async(te,i)=>{await sl(i*200);const T=ctr(te),sh=nEl("",T.x-10,T.y+10,20,10,"border-radius:50%;background:rgba(0,0,0,.55);filter:blur(3px)"),r=rockEl(T.x,T.y-300,86);r.style.zIndex=73;
  nA(sh,[{transform:"scale(.3)",opacity:.2},{transform:"scale(5)",opacity:.7}],{duration:620}).then(()=>sh.remove());tone(90,0,.5,"sawtooth",.1,40);await nA(r,[{transform:"translateY(0) rotate(0)"},{transform:"translateY(300px) rotate(220deg)"}],{duration:620,easing:"ease-in"});r.remove();dust(T,"rgba(150,130,105,.9)",10,60,900);impact(te,"#a8896a",3,"#d8c09a");shakeScreen(10,500);
  for(let k=0;k<6;k++){const s=rockEl(T.x,T.y,R_(10,20));done(s,nA(s,[{transform:"translate(0,0)",opacity:1},{transform:`translate(${R_(-90,90)}px,${R_(-100,0)}px) rotate(${R_(-300,300)}deg)`,opacity:1,offset:.5},{transform:`translate(${R_(-110,110)}px,${R_(30,70)}px)`,opacity:0}],{duration:800,easing:"ease-out"}))}}));await sl(400)},
 /* ---------- Scharf ---------- */
 frfield:async(u)=>{const a=uEl(u);if(!a)return;const A=ctr(a),L=live(ALLY(u)).map(uEl).filter(Boolean);tone(700,0,.7,"sine",.08,1200);
  for(let i=0;i<22;i++){const x=A.x+R_(-170,170),y=A.y+R_(-10,80),s=R_(18,30),f=nEl("",x-s/2,y-s/2,s,s,"transform-origin:50% 100%;filter:drop-shadow(0 0 6px #ffd0f0)"),id=gid(),c=pick(["#ff9ad1","#fff","#ffd24a","#c58cff"]);
   let pt="";for(let k=0;k<6;k++)pt+=`<ellipse cx="50" cy="22" rx="12" ry="22" fill="${c}" stroke="#fff" stroke-width="1.5" transform="rotate(${k*60} 50 50)"/>`;
   f.innerHTML=`<svg viewBox="0 0 100 100" width="${s}" height="${s}" style="display:block">${pt}<circle cx="50" cy="50" r="10" fill="#ffe27a" stroke="#fff" stroke-width="2"/></svg>`;
   done(f,nA(f,[{transform:"scale(0) rotate(-90deg)",opacity:0},{transform:"scale(1.15) rotate(10deg)",opacity:1,offset:.3},{transform:"scale(1) rotate(0)",opacity:1,offset:.8},{transform:"scale(1)",opacity:0}],{duration:1500,delay:i*38,fill:"both",easing:"ease-out"}))}
  for(let i=0;i<20;i++){const p=nEl("",A.x+R_(-150,150),A.y+R_(10,70),5,5,"border-radius:50%;background:#fff3a0;box-shadow:0 0 8px #ffe27a");done(p,nA(p,[{transform:"translateY(0)",opacity:0},{opacity:1,offset:.3},{transform:`translateY(${-R_(50,110)}px)`,opacity:0}],{duration:R_(900,1400),delay:i*50,fill:"both"}))}
  L.forEach((te,i)=>{const T=ctr(te);shock(T,"#ff9ad1",110,800,i*80);nGlow(te,"#ffb0e0",900);rise(T,"chev","#ffd0f0",4,60,14)});await sl(1300)},
 frblades:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!ts.length)return;const T=ctr(ts[0]);for(let r=0;r<3;r++){const n=11,rad=125-r*30;tone(800+r*200,0,.3,"triangle",.08,400);
   for(let i=0;i<n;i++){const an0=i/n*2*PI+r*.4,p=petalEl(T.x+Math.cos(an0)*rad,T.y+Math.sin(an0)*rad,16+r*2);p.style.zIndex=72;
    const dx=-Math.cos(an0)*rad,dy=-Math.sin(an0)*rad,sw=an0+PI*1.4;
    done(p,nA(p,[{transform:`translate(0,0) rotate(${an0*57+90}deg)`,opacity:0},{opacity:1,offset:.15},{transform:`translate(${dx*.5+Math.cos(sw)*30}px,${dy*.5+Math.sin(sw)*30}px) rotate(${an0*57+270}deg)`,opacity:1,offset:.6},{transform:`translate(${dx}px,${dy}px) rotate(${an0*57+450}deg)`,opacity:1}],{duration:480,delay:i*14,easing:"ease-in",fill:"both"}))}
   await sl(520);slashFx(T,R_(-60,60),200,"#e8f0ff",50,260);hitFlash(ts[0],"#cfe2ff");core(T,"#cfe2ff",70);shock(T,"#cfe2ff",110,400);nShake(ts[0]);sfxThwack();await sl(90)}
  for(let i=0;i<16;i++){const an=i/16*2*PI,p=petalEl(T.x,T.y,18,"#fff");p.style.zIndex=72;done(p,nA(p,[{transform:`translate(0,0) rotate(${an*57+90}deg) scale(.4)`,opacity:1},{transform:`translate(${Math.cos(an)*150}px,${Math.sin(an)*150}px) rotate(${an*57+260}deg) scale(1.2)`,opacity:0}],{duration:800,easing:"ease-out"}))}
  impact(ts[0],"#cfe2ff",3,"#fff");await sl(550)},
 /* ---------- Methode / Land ---------- */
 frconf:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);nDash(a,A,T,.75,380);await sl(220);slashFx(T,-20,120,"#9fd0ff",36,240);impact(ts[0],"#6aa8ff",1,"#fff");nGlow(ts[0],"#4da3ff",1000);
  for(let i=0;i<6;i++){const an=i/6*2*PI,s=star({x:T.x,y:T.y},14,"#9fd0ff");s.style.zIndex=72;const t0=performance.now();const step=now=>{const t=(now-t0)/900;if(t>1||!s.isConnected){s.remove();return}const q=an+t*7;s.style.left=(T.x+Math.cos(q)*34-7)+"px";s.style.top=(T.y-30+Math.sin(q)*10-7)+"px";s.style.opacity=1-t*.6;requestAnimationFrame(step)};requestAnimationFrame(step)}
  await sl(800)},
 frorbs:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const O=[],n=9;circleEl(A,120,"#ff4a4a","#ffd0d0",1400);tone(300,0,.8,"sine",.1,900);
  for(let i=0;i<n;i++){const an=i/n*2*PI,e=nEl("",A.x-13,A.y-13,26,26,"border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff 0 8%,#ffb0b0 22%,#ff3a3a 55%,#7a0010 100%);box-shadow:0 0 16px 5px rgba(255,60,60,.8);z-index:72");O.push({e,an});
   nA(e,[{transform:"translate(0,0) scale(.2)",opacity:0},{transform:`translate(${Math.cos(an)*68}px,${Math.sin(an)*50-20}px) scale(1.3)`,opacity:1}],{duration:700,delay:i*40,fill:"both",easing:"ease-out"})}
  await sl(1000);await Promise.all(O.map(async(o,i)=>{const te=ts[i%ts.length],T=ctr(te),P={x:A.x+Math.cos(o.an)*68,y:A.y+Math.sin(o.an)*50-20};o.e.getAnimations().forEach(x=>x.cancel());o.e.style.left=(P.x-13*1.3)+"px";o.e.style.top=(P.y-13*1.3)+"px";o.e.style.width=o.e.style.height="34px";await sl(i*60);
   await fly(o.e,P,{x:T.x+R_(-14,14),y:T.y+R_(-10,10)},360,{ease:t=>t*t,trail:Q=>trailDot(Q,"#ff6a6a",18,300),gap:20});o.e.remove();core(ctr(te),"#ff5a5a",56);parts(ctr(te),["#ff6a6a","#fff"],4,34,5,420);hitFlash(te,"#ff5a5a");nShake(te);sfxThwack()}));
  ts.forEach(te=>impact(te,"#ff3a3a",3,"#ffd0d0"));await sl(500)},
 frmult:async(u)=>{const a=uEl(u);if(!a)return;const A=ctr(a),g=ghostOf(a);tone(500,0,.5,"sine",.1,900);circleEl(A,140,"#c58cff","#fff",1100);
  for(let i=0;i<4;i++){const gg=ghostOf(a);gg.style.filter="hue-rotate(40deg) brightness(1.5)";nA(gg,[{opacity:.7,transform:"translateX(0)"},{opacity:0,transform:`translateX(${(i+1)*30}px)`}],{duration:700,delay:i*70,fill:"both"}).then(()=>gg.remove())}
  a.animate([{transform:"none"},{transform:"translateX(-24px)"},{transform:"none"}],{duration:900});flashScreen("#d8b0ff",.4,500);g.style.filter="hue-rotate(40deg)";await nA(g,[{opacity:.9,transform:"translateX(0)"},{opacity:.9,transform:"translateX(30px)",offset:.6},{opacity:0,transform:"translateX(30px)"}],{duration:1000});g.remove();shock(A,"#c58cff",160,600);await sl(200)},
 /* ---------- Wirbel / Ubel ---------- */
 frsorg:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!ts.length)return;tone(740,0,.6,"triangle",.08,300);
  ts.forEach(te=>{const T=ctr(te);for(let i=0;i<2;i++){const e=nEl("",T.x-50,T.y-24,100,48,"filter:drop-shadow(0 0 8px #ffe27a) drop-shadow(0 0 16px #ffc400);z-index:72;opacity:0");e.innerHTML=`<svg viewBox="0 0 100 48" width="100" height="48" style="display:block"><ellipse cx="50" cy="24" rx="46" ry="20" fill="none" stroke="#fff6b0" stroke-width="4"/><ellipse cx="50" cy="24" rx="46" ry="20" fill="none" stroke="#ffd34a" stroke-width="8" opacity=".5"/></svg>`;
   done(e,nA(e,[{transform:`rotate(${i*65-30}deg) scale(.2)`,opacity:0},{transform:`rotate(${i*65+20}deg) scale(1.1)`,opacity:1,offset:.25},{transform:`rotate(${i*65+200}deg) scale(1)`,opacity:1,offset:.8},{transform:`rotate(${i*65+260}deg) scale(1.2)`,opacity:0}],{duration:1100,easing:"ease-out"}))}
   shock(T,"#ffe27a",120,700);rise(T,"star","#fff3a0",5,50,12)});await sl(1100);ts.forEach(te=>impact(te,"#ffd34a",1,"#fff"));await sl(200)},
 frreel:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);nDash(a,A,T,.7,480);await sl(300);
  for(let i=0;i<7;i++){slashFx({x:T.x+R_(-24,24),y:T.y+R_(-22,22)},-80+i*26+R_(-8,8),R_(150,230),i%2?"#ffd34a":"#bff4ff",R_(34,56),260);hitFlash(ts[0],"#ffd34a");rays(T,"#ffd34a",6,50,280);tone(700+i*80,0,.06,"square",.06,1200);await sl(85)}
  flashScreen("#ffffff",.6,400);impact(ts[0],"#ffd34a",3,"#bff4ff");await sl(550)},
 /* ---------- Denken ---------- */
 frlight:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);noise(0,.3,.25);tone(1200,0,.2,"sawtooth",.08,300);core(A,"#ffe84a",50);await boltFx(A,T,"#ffe84a",3,420,2);impact(ts[0],"#ffe84a",1,"#fff");await sl(200)},
 frstorm:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!ts.length)return;noise(0,.9,.3);
  for(let i=0;i<5;i++){const c=nEl("",innerWidth*(.05+i*.2),-30,innerWidth*.34,110,"border-radius:50%;background:radial-gradient(ellipse,rgba(60,60,90,.95),rgba(25,25,45,.8) 60%,transparent 75%);filter:blur(10px);z-index:61;opacity:0");done(c,nA(c,[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.85},{opacity:0}],{duration:1500}))}
  await sl(300);await Promise.all(ts.map(async(te,i)=>{await sl(i*150);const T=ctr(te);await boltFx({x:T.x+R_(-40,40),y:0},T,"#ffe84a",4,460,3);flashScreen("#fff7b0",.35,220);impact(te,"#ffe84a",2,"#fff");noise(0,.25,.3)}));await sl(300)},
 frtornado:async(u,v)=>{const{ts}=TGT(u,v);if(!ts.length)return;const T=ctr(ts[0]);tone(200,0,1.2,"sawtooth",.08,500);noise(0,1.2,.25);const L=[];
  for(let i=0;i<9;i++){const w=34+i*16,h=22+i*3,e=nEl("",T.x-w/2,T.y+30-i*17-h/2,w,h,`border-radius:50%;border:3px solid rgba(220,235,255,${.85-i*.05});background:radial-gradient(ellipse,rgba(190,215,240,.35),rgba(140,170,210,.12));box-shadow:0 0 12px rgba(200,225,255,.6);z-index:${72+i}`);L.push(e);
   nA(e,[{transform:`translateX(${-6-i}px) scale(.2)`,opacity:0},{transform:`translateX(${8+i}px) scale(1)`,opacity:1,offset:.2},{transform:`translateX(${-8-i}px) scale(1)`,opacity:1,offset:.4},{transform:`translateX(${8+i}px) scale(1)`,opacity:1,offset:.6},{transform:`translateX(${-6-i}px) scale(1)`,opacity:1,offset:.85},{transform:"scale(1.2)",opacity:0}],{duration:1500,delay:i*35,fill:"both",easing:"ease-in-out"})}
  ts[0].animate([{transform:"none"},{transform:"translateY(-26px) rotate(-14deg)",offset:.3},{transform:"translateY(-30px) rotate(14deg)",offset:.6},{transform:"translateY(-20px) rotate(-8deg)",offset:.85},{transform:"none"}],{duration:1500});
  for(let i=0;i<20;i++){const s=R_(5,10),p=nEl("",T.x,T.y,s,s,"background:#cfd8e6;box-shadow:0 0 5px #fff;border-radius:30%");const t0=performance.now()+i*60,ph=R_(0,6.28),h=R_(20,150);const step=now=>{const t=(now-t0)/1200;if(t>1||!p.isConnected){p.remove();return}if(t<0){requestAnimationFrame(step);return}const q=ph+t*10;p.style.left=(T.x+Math.cos(q)*(30+h*.35))+"px";p.style.top=(T.y+30-h*t*1.2+Math.sin(q)*8)+"px";p.style.opacity=1-t*.5;requestAnimationFrame(step)};requestAnimationFrame(step)}
  await sl(1200);impact(ts[0],"#cfd8e6",3,"#fff");shakeScreen(9,500);L.forEach(e=>e.remove());await sl(400)},
 /* ---------- Genau ---------- */
 frwings:async(u)=>{const a=uEl(u);if(!a)return;const A=ctr(a),s=Math.max(110,a.getBoundingClientRect().width*1.5);tone(250,0,.7,"sine",.08,700);
  const wl=wingEl(A.x-s-6,A.y-s*.55,s,true),wr=wingEl(A.x+6,A.y-s*.55,s,false);wl.style.zIndex=wr.style.zIndex=69;
  [wl,wr].forEach(w=>done(w,nA(w,[{transform:"scaleX(0)",opacity:0},{transform:"scaleX(1.12)",opacity:1,offset:.3},{transform:"scaleX(1)",opacity:1,offset:.5},{transform:"scaleX(1.04)",opacity:1,offset:.8},{transform:"scaleX(1)",opacity:0}],{duration:1400,easing:"cubic-bezier(.2,1.2,.4,1)"})));
  nGlow(a,"#7a3cff",1200);shock(A,"#7a3cff",150,700);for(let i=0;i<14;i++){setTimeout(()=>feather({x:A.x+R_(-s,s),y:A.y+R_(-40,20)},"#7a3cff"),i*70)}await sl(1250)},
 frwingslash:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);sfxSwing();
  const wl=wingEl(A.x-130,A.y-60,120,true),wr=wingEl(A.x+10,A.y-60,120,false);[wl,wr].forEach(w=>{w.style.zIndex=69;done(w,nA(w,[{transform:"scaleX(0)",opacity:0},{transform:"scaleX(1)",opacity:1,offset:.3},{opacity:1,offset:.7},{opacity:0}],{duration:700}))});await sl(380);
  nDash(a,A,{x:T.x-40,y:T.y+20},.9,420);await sl(260);
  for(let i=0;i<2;i++){slashFx(T,-40+i*80,280,i?"#b78cff":"#e8d8ff",78,300);for(let k=0;k<6;k++)feather({x:T.x+R_(-50,50),y:T.y+R_(-30,30)},"#b78cff");await sl(130)}
  flashScreen("#3a1a70",.5,500);impact(ts[0],"#b66bff",3,"#fff");await sl(500)},
 /* ---------- Sense / Serie / soutiens ---------- */
 frdrill:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]),L0=150;tone(300,0,.8,"sawtooth",.07,900);circleEl(A,80,"#e8b890","#fff",800);
  const d=nEl("",A.x-L0/2,A.y-22,L0,44,"clip-path:polygon(0 30%,100% 50%,0 70%);background:repeating-linear-gradient(115deg,#f0d0a8 0 9px,#9a6a44 9px 18px);filter:drop-shadow(0 0 8px #ffcf9a);z-index:72;background-size:36px 36px");
  const bg=d.animate([{backgroundPosition:"0 0"},{backgroundPosition:"36px 0"}],{duration:140,iterations:Infinity});await grow(d,260,.2);
  await fly(d,A,T,420,{ease:t=>t*t,face:1,trail:P=>trailDot(P,"#e8b890",20,300),gap:20});bg.cancel();d.remove();
  for(let i=0;i<4;i++){const sp=star(T,40+i*14,"#ffd9a0");nA(sp,[{transform:`scale(.2) rotate(${i*40}deg)`,opacity:1},{transform:`scale(1.3) rotate(${i*40+120}deg)`,opacity:0}],{duration:480,delay:i*60,fill:"both"}).then(()=>sp.remove())}
  impact(ts[0],"#e8b890",3,"#fff");await sl(500)},
 frheal:auraFx("plus","#7dffa6"),frbuff:auraFx("chev","#ffe27a"),frclean:auraFx("star","#fff3a0"),frsleep:auraFx("z","#a8c8ff"),
 frgrim:async(u,v)=>{const{a,ts}=SUP(u,v);if(!a)return;const te=ts[0]||a,T=ctr(te),id=gid();tone(520,0,.9,"sine",.1,1300);circleEl(T,150,"#ffd34a","#fff3c0",1500);column(T,"rgba(255,225,120,.9)",90,200,1300);
  const bk=nEl("",T.x-32,T.y-100,64,44,"filter:drop-shadow(0 0 12px #ffd34a) drop-shadow(0 0 24px #fff3c0);z-index:73;opacity:0");bk.innerHTML=`<svg viewBox="0 0 100 70" width="64" height="44" style="display:block"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8d8"/><stop offset="1" stop-color="#f0d890"/></linearGradient></defs><path d="M50,12 C34,2 14,4 2,10 L2,62 C14,56 34,56 50,66 C66,56 86,56 98,62 L98,10 C86,4 66,2 50,12Z" fill="url(#${id})" stroke="#a8782a" stroke-width="3"/><line x1="50" y1="12" x2="50" y2="66" stroke="#a8782a" stroke-width="3"/><g stroke="#c8a050" stroke-width="2" opacity=".8"><line x1="10" y1="22" x2="42" y2="24"/><line x1="10" y1="32" x2="42" y2="34"/><line x1="10" y1="42" x2="42" y2="44"/><line x1="58" y1="24" x2="90" y2="22"/><line x1="58" y1="34" x2="90" y2="32"/><line x1="58" y1="44" x2="90" y2="42"/></g></svg>`;
  done(bk,nA(bk,[{transform:"translateY(20px) scale(.3)",opacity:0},{transform:"translateY(0) scale(1.15)",opacity:1,offset:.3},{transform:"translateY(-8px) scale(1)",opacity:1,offset:.8},{transform:"translateY(-20px) scale(1.2)",opacity:0}],{duration:1400,easing:"ease-out"}));
  rise(T,"star","#ffe27a",12,100,16);nGlow(te,"#ffd34a",1000);await sl(500);flashScreen("#fff3c0",.4,500);shock(T,"#ffd34a",180,800);await sl(850)},
 fraura:async(u)=>{const a=uEl(u);if(!a)return;const T=ctr(a);tone(660,0,.5,"sine",.1,1100);column(T,"rgba(255,255,255,.8)",60,110,800);shock(T,"#fff",110,700);rise(T,"star","#fff",8,70,14);nGlow(a,"#fff",700);await sl(750)},
 frbarrier:async(u)=>{const a=uEl(u);if(!a)return;const T=ctr(a);tone(500,0,.6,"sine",.1,1000);hexShield(T,130,"#bfeaff","#3a9be0");
  for(let i=0;i<5;i++){const c=crystalEl(T.x-8,T.y-24,16,36);c.style.zIndex=73;const t0=performance.now()+i*60,ph=i/5*2*PI;const step=now=>{const t=(now-t0)/1000;if(t>1||!c.isConnected){c.remove();return}if(t<0){requestAnimationFrame(step);return}const q=ph+t*6;c.style.left=(T.x+Math.cos(q)*58-8)+"px";c.style.top=(T.y+Math.sin(q)*34-18)+"px";c.style.opacity=t>.8?1-(t-.8)*5:1;requestAnimationFrame(step)};requestAnimationFrame(step)}
  await sl(900)},
 /* ---------- Fern / Frieren (GIF fournis + effets) ---------- */
 frzol:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;gif("zoltraak.gif",1500,300);circleEl(A,110,"#9fd8ff","#fff",1300);tone(500,0,.9,"sawtooth",.06,1200);await sl(700);
  const T=ctr(ts[0]);await beamBar(A,T,16,"#fff","#7fc8ff",520,"#4aa8ff");impact(ts[0],"#7fc8ff",1,"#fff");await sl(450)},
 frzolc:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;gif("continu.gif",2300,300);circleEl(A,120,"#9fd8ff","#fff",2200);await sl(500);
  for(let r=0;r<3;r++){await Promise.all(ts.map(async(te,i)=>{await sl(i*70);const T=ctr(te);tone(600+i*80,0,.2,"sawtooth",.06,1200);beamBar(A,{x:T.x+R_(-12,12),y:T.y+R_(-10,10)},11,"#fff","#7fc8ff",360,"#4aa8ff");await sl(180);core(T,"#7fc8ff",54);hitFlash(te,"#7fc8ff");nShake(te)}));await sl(120)}
  ts.forEach(te=>impact(te,"#7fc8ff",2,"#fff"));await sl(600)},
 frzolb:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);gif("barrage.gif",1700,380);await sl(300);
  const n=10,Cs=[];for(let i=0;i<n;i++){const an=i/n*2*PI,P={x:T.x+Math.cos(an)*125,y:T.y+Math.sin(an)*88};Cs.push(P);circleEl(P,58,"#9fd8ff","#fff",1500,i%2?1:-1)}
  tone(300,0,1.2,"sawtooth",.07,1500);await sl(1000);Cs.forEach(P=>beamBar(P,T,8,"#fff","#7fc8ff",460,"#4aa8ff"));tone(900,0,.5,"sawtooth",.1,200);await sl(240);
  flashScreen("#bfe6ff",.7,500);impact(ts[0],"#7fc8ff",3,"#fff");core(T,"#fff",200);await sl(700)},
 frfzol:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);a.animate([{transform:"none"},{transform:"translate(18px,-22px) rotate(8deg)"},{transform:"translate(-18px,8px) rotate(-8deg)"},{transform:"none"}],{duration:1000});
  for(let i=0;i<3;i++){const an=i*2.1+R_(-.3,.3),P={x:T.x+Math.cos(an)*115,y:T.y+Math.sin(an)*80};circleEl(P,72,"#9fd8ff","#fff",700,i%2?1:-1);await sl(220);tone(700+i*100,0,.15,"sawtooth",.07,1300);beamBar(P,T,13,"#fff","#7fc8ff",380,"#4aa8ff");await sl(150);core(T,"#7fc8ff",60);hitFlash(ts[0],"#7fc8ff");nShake(ts[0])}
  impact(ts[0],"#7fc8ff",1,"#fff");await sl(350)},
 frpoly:async()=>{},
 frjudra:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a)return;gif("judrajim.gif",2300,300);circleEl(A,110,"#b46bff","#fff",1700);await sl(1000);
  await Promise.all(ts.map(async(te,i)=>{await sl(i*130);const T=ctr(te);await boltFx(A,T,"#b46bff",3,420,3);impact(te,"#b46bff",2,"#fff");noise(0,.2,.25)}));await sl(300)},
 frvoll:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a)return;gif("vollzanbel.gif",1500,280);await sl(650);if(!ts[0])return;const T=ctr(ts[0]);tone(110,0,1.2,"sawtooth",.12,300);noise(0,1.2,.3);
  for(let i=0;i<18;i++){const f=flameEl(T.x+R_(-60,60),T.y+40+R_(-10,20),R_(40,90),i%3!=0);f.style.zIndex=72;done(f,nA(f,[{transform:"translateY(20px) scale(.2)",opacity:0},{transform:"translateY(-20px) scale(1)",opacity:1,offset:.35},{transform:`translate(${R_(-30,30)}px,${-R_(60,140)}px) scale(1.3)`,opacity:0}],{duration:R_(800,1200),delay:i*35,fill:"both",easing:"ease-out"}))}
  const vg=nEl("",0,0,innerWidth,innerHeight,"background:radial-gradient(circle at 50% 40%,transparent 30%,rgba(120,0,10,.7));z-index:75;opacity:0");done(vg,nA(vg,[{opacity:0},{opacity:1,offset:.3},{opacity:0}],{duration:1000}));
  shakeScreen(8,700);impact(ts[0],"#c1121f",2,"#ff9a3a");for(let i=0;i<14;i++)parts(T,["#ffb02e","#ff4a1a","#fff"],1,70,6,1000,-20);await sl(800)},
 frzolu:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);gif("zolult.gif",1800,380);circleEl(A,200,"#9a6bff","#e8d8ff",1800);tone(120,0,1.4,"sawtooth",.1,500);await sl(1100);
  await beamBar(A,T,34,"#0a0014","#7a3cff",700,"#5a1fd0");flashScreen("#2a0a5a",.65,600);impact(ts[0],"#7a3cff",3,"#e8d8ff");shock(T,"#000",300,900);await sl(650)},
 frblackhole:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const C=ts.reduce((s,e)=>{const c=ctr(e);return{x:s.x+c.x/ts.length,y:s.y+c.y/ts.length}},{x:0,y:0});
  const S=190,disk=nEl("",C.x-S/2,C.y-S/2,S,S,"border-radius:50%;background:conic-gradient(from 0deg,#fff,#c9a8ff,#3a1a7a,#8a5cff,#fff,#c9a8ff,#3a1a7a,#8a5cff,#fff);-webkit-mask:radial-gradient(circle,transparent 30%,#000 34%,#000 64%,transparent 72%);mask:radial-gradient(circle,transparent 30%,#000 34%,#000 64%,transparent 72%);filter:blur(1.5px) drop-shadow(0 0 14px #8a5cff);z-index:73;opacity:0"),
   cr=nEl("",C.x-S*.32,C.y-S*.32,S*.64,S*.64,"border-radius:50%;background:#000;box-shadow:0 0 30px 14px #000,0 0 60px 22px rgba(138,92,255,.7);z-index:74;opacity:0"),D=dimScreen(.75,400);
  tone(120,0,2,"sine",.16,40);noise(0,1.6,.18);disk.animate([{transform:"rotate(0)"},{transform:"rotate(360deg)"}],{duration:900,iterations:Infinity});
  nA(disk,[{transform:"scale(0)",opacity:0},{transform:"scale(1)",opacity:1}],{duration:700,easing:"ease-out"});nA(cr,[{transform:"scale(0)",opacity:0},{transform:"scale(1)",opacity:1}],{duration:700,easing:"ease-out"});await sl(500);
  for(let i=0;i<40;i++){const p=nEl("",C.x,C.y,R_(3,7),R_(3,7),"border-radius:50%;background:#e8d8ff;box-shadow:0 0 8px #8a5cff;z-index:75"),t0=performance.now()+i*30,ph=R_(0,6.28),R0=R_(80,190);const step=now=>{const t=(now-t0)/1100;if(t>1||!p.isConnected){p.remove();return}if(t<0){requestAnimationFrame(step);return}const q=ph+t*9,r=R0*(1-t);p.style.left=(C.x+Math.cos(q)*r)+"px";p.style.top=(C.y+Math.sin(q)*r*.7)+"px";p.style.opacity=1-t*.4;requestAnimationFrame(step)};requestAnimationFrame(step)}
  const anims=ts.map(te=>{const T=ctr(te);return te.animate([{transform:"none",filter:"none"},{transform:`translate(${(C.x-T.x)*.7}px,${(C.y-T.y)*.7}px) rotate(540deg) scale(.5)`,offset:.4},{transform:`translate(${C.x-T.x}px,${C.y-T.y}px) rotate(1260deg) scale(.15)`,filter:"brightness(2)",offset:.75},{transform:"none",filter:"none"}],{duration:1900,easing:"ease-in-out"}).finished.catch(()=>{})});
  await sl(1350);flashScreen("#e8d8ff",.85,600);shakeScreen(18,800);for(let i=0;i<4;i++)shock(C,i%2?"#fff":"#b9a6e8",160+i*90,800,i*110);core(C,"#fff",300,600);disk.remove();cr.remove();
  await Promise.all(anims);ts.forEach(te=>impact(te,"#b9a6e8",3,"#fff"));D.off(500);await sl(600)},
 frrain:async(f)=>{rainOn();gif("rain.gif",2800,280);const A=f&&uEl(f)?ctr(uEl(f)):{x:innerWidth/2,y:innerHeight/2};tone(660,0,.8,"sine",.08,1300);column(A,"rgba(190,225,255,.9)",70,240,1500);rise(A,"star","#fff",14,120,14);shock(A,"#bfe0ff",200,1000);await sl(2400)},
 frheight:async(u,v,a,dead)=>{const D=dimScreen(.7,250);await gif("height.gif",1500,420);flashScreen("#ffffff",.9,500);shakeScreen(20,900);const e=a&&uEl(a);if(e){const T=ctr(e);noise(0,.8,.4);tone(70,0,.9,"square",.2,25);for(let i=0;i<4;i++)shock(T,"#fff",160+i*90,800,i*90);rays(T,"#fff",18,160,700);
   await e.animate([{transform:"none",opacity:1},{transform:`translate(${(Math.random()<.5?-1:1)*innerWidth*.8}px,-300px) rotate(900deg) scale(.3)`,opacity:dead?0:.8,offset:.7},{transform:"none",opacity:dead?0:1}],{duration:1100,easing:"ease-in"}).finished.catch(()=>{})}D.off(400);rb()},
 frdenform:async(d)=>{const e=uEl(d);if(!e)return;const T=ctr(e);nGlow(e,"#fff",900);flashScreen("#fff",.5,500);column(T,"rgba(255,255,255,.9)",80,160,900);for(let i=0;i<3;i++)shock(T,"#fff",110+i*50,700,i*100);rise(T,"star","#fff",10,80,14);tone(300,0,.6,"sine",.1,900);await sl(800);rb()}
});
/* assombrit l’écran pendant les attaques ultimes */
["frblitz","frwall","frgiant","frblades","frflood","friceP","frorbs","frmult","frtornado","frwingslash","frexec","frreel","frzolb","frcube","frgrim","frdrill","frzolu"].forEach(k=>{const f=NV[k];NV[k]=async(u,v)=>{const D=dimScreen(.42,240);try{await f(u,v)}finally{D.off(320)}}});
/* barrière magique : bulle hexagonale quand −40 % s’applique */
window.frShield=function(d){try{const e=uEl(d);if(e)hexShield(ctr(e),120,"#bff4ff","#3aa0ff")}catch(x){}};

})();
