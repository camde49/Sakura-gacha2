/* =====================================================================
   ICHIGO — couleurs claires avant Bankai et vraies images des épées.
   Chargé juste après ichigo.js : remplace NV.icSlash, icZan, icGetsu
   et icBGetsu. Aucune règle de combat ici.
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||!NV.icGetsu||!window.SOLO||typeof uEl!="function")return;
const {FO}=window.SOLO;
const R=(a,b)=>a+Math.random()*(b-a),cl=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-cl(x),3);
const snd=(...a)=>{try{tone(...a)}catch(e){}},nz=(...a)=>{try{noise(...a)}catch(e){}};
const RED="#e0001f",DARK="#070006",SKY="#6fd0ff",GHOST="assets/images/zangetsu.webp";

/* gx, gy : position de la garde dans l'image (pixels) */
const sword=(src,gx,gy)=>{const im=new Image();im.src=src;return{im,gx,gy}};
const SHIKAI=sword("assets/images/ichigo-epee-base.webp",55,40);
const TENSA=sword("assets/images/ichigo-epee-bankai.webp",112,40);
function blade(g,sw,x,y,ang,len,col){const{im,gx,gy}=sw;g.save();g.translate(x,y);g.rotate(ang);g.shadowColor=col;g.shadowBlur=22;
 if(im.complete&&im.naturalWidth){const k=len/(im.naturalWidth-gx);g.drawImage(im,-gx*k,-gy*k,im.naturalWidth*k,im.naturalHeight*k)}
 else{g.fillStyle="#f4f8ff";g.fillRect(-len*.25,-3,len*.25,6);g.beginPath();g.moveTo(0,-6);g.lineTo(len*.9,-7);g.lineTo(len,0);g.lineTo(0,6);g.fill()}
 g.restore()}

function ctx(u,v){const a=uEl(u),t=FO(u).find(z=>z.va==v),e=t&&uEl(t);return a&&e?{a,e,A:ctr(a),T:ctr(e),s:Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620))}:null}
function stage(ms,draw){const c=document.createElement("canvas"),d=Math.min(devicePixelRatio||1,1.5);
 c.width=innerWidth*d;c.height=innerHeight*d;c.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9100";
 document.body.appendChild(c);const g=c.getContext("2d"),t0=performance.now();g.scale(d,d);
 return new Promise(res=>{const f=n=>{const t=n-t0;if(t>=ms){c.remove();return res()}
  g.clearRect(0,0,innerWidth,innerHeight);try{draw(g,t)}catch(e){console.error("[ichigo-fx]",e);c.remove();return res()}requestAnimationFrame(f)};requestAnimationFrame(f)})}
/* le dégradé s'éteint dans sa propre teinte : pas de frange grise autour du clair */
function glow(g,x,y,r,col,al){if(al<=0||r<=0)return;g.save();g.globalAlpha=cl(al);const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,col);q.addColorStop(1,col.replace(/[\d.]+\)$/,"0)"));g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.restore()}
function moon(g,x,y,ang,r,w,edge,core,al){if(al<=0)return;g.save();g.translate(x,y);g.rotate(ang);g.globalAlpha=cl(al);
 g.shadowColor=edge;g.shadowBlur=28;
 for(const[k,c]of[[1,edge],[.55,core]]){g.fillStyle=c;g.beginPath();g.moveTo(r*Math.cos(-1.3),r*Math.sin(-1.3));g.arc(0,0,r,-1.3,1.3);g.quadraticCurveTo(1.73*r-w*k*2,0,r*Math.cos(-1.3),r*Math.sin(-1.3));g.fill()}
 g.restore()}
function hurt(e,amp){e.animate([{transform:"none",filter:"brightness(2.6)"},{transform:`translateX(${amp}px)`},{transform:`translateX(${-amp*.7}px)`},{transform:`translateX(${amp*.3}px)`},{transform:"none",filter:"none"}],{duration:420})}

/* passif : silhouette derrière la carte, sur halo blanc */
async function zangetsu(u){if(!u.icZ)return;u.icZ=0;const a=uEl(u);if(!a)return;
 const r=a.getBoundingClientRect(),d=document.createElement("div"),w=r.width*2.6,h=w,x=(w-r.width)/2,y=h*.7;
 const hole=`polygon(evenodd,0 0,100% 0,100% 100%,0 100%,0 0,${x}px ${y}px,${x+r.width}px ${y}px,${x+r.width}px ${y+r.height}px,${x}px ${y+r.height}px,${x}px ${y}px)`;
 d.style.cssText=`position:fixed;left:${r.left-x}px;top:${r.top-y}px;width:${w}px;height:${h}px;clip-path:${hole};pointer-events:none;z-index:9000;display:flex;justify-content:center;font:900 ${r.width*.55}px serif;color:#fff;text-shadow:0 0 18px #6fd0ff;background:radial-gradient(ellipse,rgba(255,255,255,.9),rgba(160,215,255,.6) 40%,transparent 70%)`;
 d.textContent="斬月";
 const im=new Image();im.onload=()=>{d.textContent="";d.style.background=`url(${GHOST}) center/contain no-repeat, radial-gradient(ellipse,rgba(255,255,255,.85),transparent 68%)`};im.src=GHOST;
 document.body.appendChild(d);snd(90,0,.8,"sine",.15,200);
 await d.animate([{opacity:0,transform:"scale(.85)"},{opacity:.8,transform:"scale(1)",offset:.3},{opacity:.8,offset:.75},{opacity:0,transform:"scale(1.08)"}],{duration:1100}).finished.catch(()=>{});
 d.remove()}

NV.icSlash=async(u,v)=>{await zangetsu(u);const c=ctx(u,v);if(!c)return;const{a,e,A,T,s}=c,dx=T.x-A.x,dy=T.y-A.y,ang=Math.atan2(dy,dx),z=a.style.zIndex;a.style.zIndex=10;
 a.animate([{transform:"none"},{transform:`translate(${dx*.72}px,${dy*.72}px)`,offset:.4},{transform:`translate(${dx*.72}px,${dy*.72}px)`,offset:.65},{transform:"none"}],{duration:900});
 let hit=0;await stage(900,(g,t)=>{const q=cl(t/360),x=A.x+dx*.72*ease(q),y=A.y+dy*.72*ease(q);
  if(t<600){glow(g,x,y,90*s,"rgba(255,248,200,.9)",.8);blade(g,SHIKAI,x,y,ang-1.6+ease((t-300)/200)*2.4,105*s,"#fff")}
  if(t>370){const k=(t-370)/400;moon(g,T.x-50*s,T.y,0,70*s,26*s,"#ffe066","#fff",1-k);if(!hit){hit=1;hurt(e,14);nz(0,.15,.4);snd(1800,0,.12,"sawtooth",.1,400)}}});
 a.style.zIndex=z};

NV.icZan=async(u,v)=>{await zangetsu(u);const c=ctx(u,v);if(!c)return;const{a,e,A,T,s}=c;
 const fl=Array.from({length:60},()=>({x:R(-1,1),t:R(0,1100),h:R(90,190),r:R(14,32),w:Math.random()<.4}));
 a.animate([{filter:"none"},{filter:"brightness(1.5) drop-shadow(0 0 22px #fff2a8)",offset:.7},{filter:"none"}],{duration:2000});
 let hit=0;snd(110,0,1.4,"sawtooth",.07,500);
 await stage(2500,(g,t)=>{
  if(t<1700){const al=cl(t/300)*cl((1700-t)/200);
   for(const f of fl){const k=((t+f.t)%1100)/1100;glow(g,A.x+f.x*55*s*(1-k*.5),A.y+55*s-k*f.h*s,f.r*s*(1-k*.6),f.w?"rgba(255,255,255,.95)":"rgba(255,230,110,.85)",al*Math.sin(k*Math.PI))}
   blade(g,SHIKAI,A.x,A.y-30*s,-Math.PI/2+(t>1500?cl((t-1500)/200)*1.8*(T.x>=A.x?1:-1):0),140*s,"#fff2a8")}
  if(t>1550){const k=ease((t-1550)/300),al=cl((2500-t)/450),top=T.y-innerHeight*.6,y=top+(T.y+150*s-top)*k;
   const gr=g.createLinearGradient(T.x-45*s,0,T.x+45*s,0);gr.addColorStop(0,"rgba(255,230,120,0)");gr.addColorStop(.5,"#fff");gr.addColorStop(1,"rgba(255,230,120,0)");
   g.save();g.globalAlpha=al;g.fillStyle=gr;g.fillRect(T.x-45*s,top,90*s,y-top);g.restore();
   moon(g,T.x,y-120*s,Math.PI/2,130*s,45*s,"#ffe066","#fff",al);
   if(!hit&&k>.7){hit=1;hurt(e,24);nz(0,.45,.55);snd(70,0,.5,"sine",.3,30)}
   if(hit)glow(g,T.x,T.y,210*s,"rgba(255,246,190,.95)",al)}})};

NV.icGetsu=async(u,v)=>{await zangetsu(u);const c=ctx(u,v);if(!c)return;const{a,e,A,T,s}=c,ang=Math.atan2(T.y-A.y,T.x-A.x);
 const fl=Array.from({length:70},()=>({x:R(-1,1),t:R(0,900),h:R(80,200),r:R(14,34),w:Math.random()<.5}));
 a.animate([{filter:"none"},{filter:"brightness(1.5) drop-shadow(0 0 26px #bfe9ff)",offset:.5},{filter:"none"}],{duration:2200});
 let boom=0;snd(60,0,1.3,"sawtooth",.1,300);
 await stage(3000,(g,t)=>{
  if(t<1500){const al=cl(t/300);
   for(const f of fl){const k=((t+f.t)%900)/900;glow(g,A.x+f.x*60*s,A.y+55*s-k*f.h*s,f.r*s,f.w?"rgba(255,255,255,.95)":"rgba(120,205,255,.85)",al*Math.sin(k*Math.PI))}
   blade(g,SHIKAI,A.x,A.y,ang+(t<1250?-1.5:-1.5+ease((t-1250)/200)*3),145*s,"#bfe9ff")}
  if(t>=1400&&t<2150){const q=cl((t-1400)/600),x=A.x+(T.x-A.x)*q*q,y=A.y+(T.y-A.y)*q*q,al=cl((2150-t)/150);
   if(t<1500)nz(0,.3,.3);
   for(let i=6;i>=0;i--){const d=i*26*s;moon(g,x-Math.cos(ang)*d,y-Math.sin(ang)*d,ang,(70+90*q)*s,(30+30*q)*s,SKY,"#fff",al*(1-i/8))}}
  if(t>=2000){const q=t-2000,al=cl(1-q/900);
   if(!boom){boom=1;hurt(e,30);nz(0,.8,.6);snd(55,0,.8,"sine",.4,20)}
   glow(g,T.x,T.y,(140+q*.4)*s,"rgba(130,210,255,.95)",al);glow(g,T.x,T.y,95*s,"rgba(255,255,255,1)",al);
   g.save();g.globalAlpha=al;g.strokeStyle="#fff";g.lineWidth=7*s;g.beginPath();g.arc(T.x,T.y,(30+q*.45)*s,0,Math.PI*2);g.stroke();g.restore()}})};

/* Bankai : mêmes couleurs qu'avant, avec l'image de Tensa Zangetsu */
function twin(a,p){const el=a.querySelector(".ca")||a,c=getComputedStyle(el),r=a.getBoundingClientRect(),d=document.createElement("div");
 d.style.cssText=`background-image:${c.backgroundImage};background-size:${c.backgroundSize};background-position:${c.backgroundPosition};background-color:#111`;
 Object.assign(d.style,{position:"fixed",left:p.x-r.width/2+"px",top:p.y-r.height/2+"px",width:r.width+"px",height:r.height+"px",borderRadius:"10px",pointerEvents:"none",zIndex:9050,boxShadow:`0 0 16px ${RED}`});
 document.body.appendChild(d);return d}
NV.icBGetsu=async(u,v)=>{const c=ctx(u,v);if(!c)return;const{a,e,A,T,s}=c,ang=Math.atan2(T.y-A.y,T.x-A.x),ux=Math.cos(ang),uy=Math.sin(ang),D=Math.hypot(T.x-A.x,T.y-A.y);
 const S={x:A.x+ux*D*.3,y:A.y+uy*D*.3},far=Math.hypot(innerWidth,innerHeight),fl=Array.from({length:90},()=>({x:R(-1,1),t:R(0,900),h:R(70,210),r:R(12,34),k:Math.random()<.5}));
 let w=null,cutS=0,boom=0;const vis=a.style.opacity;snd(55,0,1.6,"sawtooth",.12,280);
 await stage(3300,(g,t)=>{
  g.save();g.globalAlpha=.7*cl(t/300)*cl((3300-t)/400);g.fillStyle="#0a0004";g.fillRect(0,0,innerWidth,innerHeight);g.restore();
  if(t<1200){const al=cl(t/700);for(const f of fl){const k=((t+f.t)%900)/900;glow(g,A.x+f.x*65*s*(.5+al*.5),A.y+60*s-k*f.h*s,f.r*s,f.k?"rgba(5,0,6,1)":"rgba(224,0,31,.85)",al*Math.sin(k*Math.PI))}
   blade(g,TENSA,A.x,A.y-20*s,-Math.PI/2,160*s,RED)}
  if(t>=1200&&!w){w=twin(a,S);a.style.opacity=0;nz(0,.15,.4)}
  if(t>=1200&&t<1400){g.save();g.strokeStyle="#fff";g.lineWidth=(1400-t)/14;g.beginPath();g.moveTo(A.x,A.y);g.lineTo(S.x,S.y);g.stroke();g.restore()}
  if(t>=1300&&t<1750)blade(g,TENSA,S.x,S.y,ang-2+ease((t-1450)/130)*3.6,170*s,RED);
  if(t>=1500){if(!cutS){cutS=1;nz(0,.6,.6);snd(1200,0,.35,"sawtooth",.16,90)}
   const q=cl((t-1500)/800),dist=far*q*q*.5+D*.7*ease(q*1.6),al=cl((2500-t)/250);
   for(let i=7;i>=0;i--){const k=dist-i*24*s;if(k<0)continue;moon(g,S.x+ux*k,S.y+uy*k,ang,(95+80*q)*s,(48+30*q)*s,i%2?"#8d0014":RED,DARK,al*(1-i/9))}
   if(!boom&&dist>=D*.7){boom=t;hurt(e,34);nz(0,.9,.7);snd(48,0,.9,"sine",.45,18)}}
  if(boom){const q=t-boom,al=cl(1-q/900);glow(g,T.x,T.y,(150+q*.45)*s,"rgba(224,0,31,.95)",al);glow(g,T.x,T.y,100*s,"rgba(5,0,6,1)",al);
   for(let i=0;i<14;i++){const an=i*.449;g.save();g.globalAlpha=al;g.strokeStyle=i%2?RED:DARK;g.lineWidth=(i%2?5:9)*s;g.beginPath();g.moveTo(T.x+Math.cos(an)*q*.12,T.y+Math.sin(an)*q*.12);g.lineTo(T.x+Math.cos(an)*(40+q*.38)*s,T.y+Math.sin(an)*(40+q*.38)*s);g.stroke();g.restore()}}});
 if(w)w.remove();a.style.opacity=vis};
})();
