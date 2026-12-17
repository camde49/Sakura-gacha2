/* =====================================================================
   TASHIGI — animations et effets visuels (aucune règle de combat ici)
   Chargement : js/loader-manifest.js, JUSTE APRÈS js/characters/tashigi.js.
   Fournit : NV.tsBase     (Coupe précise)   : lumière, disparition, tranchage éclair
             NV.tsAdvanced (Désarmement)     : saut et épée plantée au sol
             NV.tsUltimate (Iai : Sentence)  : disparition, taillades sur tout le terrain
                                               (images rémanentes bleues), puis estocades
   Facultatif : si tashigi.js pose u.tsMain (cible principale de l'ultime),
   l'estocade la vise ; sinon c'est le premier ennemi touché.
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||typeof uEl!="function"||typeof ctr!="function"||!window.SOLO)return;
const {FO}=window.SOLO;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const R=(a,b)=>a+Math.random()*(b-a);
const tn=(...a)=>{try{tone(...a)}catch(e){}},nz=(...a)=>{try{noise(...a)}catch(e){}};
const at=(x,y,s,r)=>`translate(-50%,-50%) translate(${x}px,${y}px) scale(${s}) rotate(${r||0}deg)`;
const BLUE="#7fd6ff";

function fx(x,y,css,frames,dur,delay,html){const e=document.createElement("div");
 e.style.cssText=`position:fixed;pointer-events:none;z-index:9000;left:${x}px;top:${y}px;${css}`;e.innerHTML=html||"";document.body.appendChild(e);
 e.animate(frames,{duration:dur,delay:delay||0,fill:"both",easing:"ease-out"}).onfinish=()=>e.remove();return e}
const dot=(p,sz,bg,frames,dur,delay,more)=>fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:${bg};${more||""}`,frames,dur,delay);
const pop=(s0,s1)=>[{transform:at(0,0,s0),opacity:0},{transform:at(0,0,(s0+s1)/2),opacity:1,offset:.2},{transform:at(0,0,s1),opacity:0}];
const flash=(p,sz,col,dur,delay)=>dot(p,sz,`radial-gradient(#fff,${col||"#bfe9ff"} 40%,transparent 70%)`,pop(.2,1.3),dur||320,delay||0,"mix-blend-mode:screen");
const ring=(p,sz,dur,delay)=>fx(p.x,p.y,`width:${sz}px;height:${sz*.4}px;border-radius:50%;border:3px solid #cfeeff;box-shadow:0 0 14px ${BLUE}`,
 [{transform:at(0,0,.2),opacity:1},{transform:at(0,0,1.6),opacity:0}],dur||500,delay||0);
const scr=(bg,frames,dur)=>fx(0,0,`width:100vw;height:100vh;background:${bg}`,frames,dur);
const fade=[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.8},{opacity:0}];

/* trait lumineux centré en (x,y), long de len px, incliné de an degrés */
function slash(x,y,an,len,d,w,bg){const t=`translate(-50%,-50%) rotate(${an}deg)`;
 fx(x,y,`width:${len}px;height:${w||6}px;border-radius:4px;background:${bg||"linear-gradient(90deg,transparent,#fff 25%,#cfeeff 75%,transparent)"};box-shadow:0 0 14px ${BLUE},0 0 4px #fff`,
  [{transform:`${t} scaleX(0)`,opacity:1},{transform:`${t} scaleX(1)`,opacity:1,offset:.3},{transform:`${t} scaleX(1)`,opacity:0}],240,d)}
function line(p,q,d,w){slash((p.x+q.x)/2,(p.y+q.y)/2,Math.atan2(q.y-p.y,q.x-p.x)*180/Math.PI,Math.hypot(q.x-p.x,q.y-p.y),d,w)}
function burst(p,n,len,d){for(let i=0;i<n;i++)slash(p.x,p.y,i*180/n+R(-12,12),len*R(.7,1.1),d,4)}
function hurt(e,amp){if(!e)return;e.animate([{transform:"none",filter:"brightness(2.4)"},{transform:`translateX(${amp}px)`},{transform:`translateX(${-amp*.7}px)`},{transform:`translateX(${amp*.3}px)`},{transform:"none",filter:"none"}],{duration:380})}
function debris(p,n,dist){for(let i=0;i<n;i++){const a=R(0,6.28),d=R(.3,1)*dist,s=R(4,10);
 dot(p,s,i%2?"#cfeeff":"#8a8a8a",[{transform:at(0,0,1),opacity:1},{transform:at(Math.cos(a)*d,Math.sin(a)*d*.6-20,.5,R(0,360)),opacity:0}],R(500,900),0,"border-radius:2px;")}}

/* copie bleue translucide de la carte de Tashigi (image rémanente) */
function ghost(a,p,al){const el=a.querySelector(".ca")||a,c=getComputedStyle(el),r=a.getBoundingClientRect(),d=document.createElement("div");
 d.style.cssText=`position:fixed;left:${p.x-r.width/2}px;top:${p.y-r.height/2}px;width:${r.width}px;height:${r.height}px;border-radius:10px;pointer-events:none;z-index:9050;`+
  `background-image:${c.backgroundImage};background-size:${c.backgroundSize};background-position:${c.backgroundPosition};background-color:#0a2a44;`+
  `filter:sepia(1) hue-rotate(165deg) saturate(5) brightness(1.25);box-shadow:0 0 18px ${BLUE};mix-blend-mode:screen`;
 document.body.appendChild(d);
 d.animate([{opacity:0,transform:"scale(.95)"},{opacity:al||.7,transform:"scale(1)",offset:.25},{opacity:0,transform:"scale(1.04)"}],{duration:430}).onfinish=()=>d.remove();return d}
/* Tashigi disparaît complètement, puis revient */
const hide=(a,ms)=>a.animate([{opacity:1},{opacity:0,offset:.06},{opacity:0,offset:.94},{opacity:1}],{duration:ms});

function ctxOf(u,v){const a=uEl(u),L=FO(u).filter(z=>z.va==v&&uEl(z)),e=L[0]&&uEl(L[0]);
 return a&&e?{a,e,L,A:ctr(a),T:ctr(e),s:Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620))}:null}

/* ---------- Attaque de base : petite lumière, disparition, tranchage fulgurant ---------- */
NV.tsBase=async(u,v)=>{const c=ctxOf(u,v);if(!c)return;const{a,e,A,T,s}=c;
 const up={x:A.x,y:A.y-72*s};
 dot(up,36*s,"radial-gradient(#fff,#bfe9ff 40%,transparent 72%)",[{transform:at(0,0,.1),opacity:0},{transform:at(0,0,1),opacity:1,offset:.45},{transform:at(0,0,1.3),opacity:1,offset:.85},{transform:at(0,0,2.3),opacity:0}],640,0,"mix-blend-mode:screen;filter:drop-shadow(0 0 10px "+BLUE+")");
 for(let i=0;i<5;i++)dot({x:up.x+R(-26,26)*s,y:up.y+R(-20,20)*s},5,"#fff",[{transform:at(0,0,.2),opacity:0},{transform:at(0,-14,1),opacity:1,offset:.4},{transform:at(0,-26,.2),opacity:0}],R(400,620),R(0,300),"box-shadow:0 0 8px "+BLUE);
 tn(1500,0,.35,"sine",.07,0);
 await wait(560);
 /* elle disparaît, trait éclair jusqu'à l'ennemi */
 hide(a,620);flash(A,120*s,BLUE,300);nz(0,.1,.25);
 ghost(a,A,.6);
 await wait(70);
 line(A,T,0,8);tn(900,0,.12,"sawtooth",.08,0);
 await wait(110);
 slash(T.x,T.y,-35,230*s,0,8);slash(T.x,T.y,35,160*s,60,5);
 flash(T,150*s,"#fff",300);burst(T,3,110*s,40);
 hurt(e,14);nz(0,.18,.4);tn(1900,0,.1,"sawtooth",.1,40);
 await wait(520)};

/* ---------- Attaque avancée : saut, l'épée se plante dans le sol ---------- */
const SWORD=(s)=>`<div style="position:absolute;left:50%;top:0;width:${34*s}px;height:${7*s}px;transform:translateX(-50%);background:#8a6a2a;border-radius:3px;box-shadow:0 0 6px #000"></div>`+
 `<div style="position:absolute;left:50%;top:${7*s}px;width:${14*s}px;height:${18*s}px;transform:translateX(-50%);background:#3b2a14;border-radius:2px"></div>`+
 `<div style="position:absolute;left:50%;top:${25*s}px;width:${16*s}px;height:${135*s}px;transform:translateX(-50%);background:linear-gradient(90deg,#9db4c4,#fff 50%,#9db4c4);clip-path:polygon(0 0,100% 0,100% 88%,50% 100%,0 88%);filter:drop-shadow(0 0 6px ${BLUE})"></div>`;
NV.tsAdvanced=async(u,v)=>{const c=ctxOf(u,v);if(!c)return;const{a,e,A,T,s}=c,dx=(T.x-A.x)*.8,dy=(T.y-A.y)*.8,z=a.style.zIndex;
 const G={x:A.x+dx,y:A.y+dy+50*s};a.style.zIndex=10;
 tn(300,0,.2,"sine",.08,0);
 a.animate([{transform:"none"},{transform:"scale(1.02,.9)",offset:.1},
  {transform:`translate(${dx*.45}px,${dy*.45-170*s}px) scale(1.1) rotate(-8deg)`,offset:.45},
  {transform:`translate(${dx*.8}px,${dy*.8-120*s}px) scale(1.1)`,offset:.62},
  {transform:`translate(${dx}px,${dy}px) scale(1.04,.94)`,offset:.74},
  {transform:`translate(${dx}px,${dy}px)`,offset:.9},{transform:"none"}],{duration:1250,easing:"ease-in-out"});
 /* l'épée plonge et se plante au point d'atterrissage */
 fx(G.x,G.y-80*s,`width:${60*s}px;height:${160*s}px`,
  [{transform:at(0,-190*s,1),opacity:0},{transform:at(0,-190*s,1),opacity:1,offset:.05},{transform:at(0,0,1),opacity:1,offset:.3},{transform:at(0,0,1),opacity:1,offset:.85},{transform:at(0,0,1),opacity:0}],1000,640,SWORD(s));
 await wait(930);
 /* impact : onde, fissures, débris, éclat bleu */
 nz(0,.3,.5);tn(110,0,.4,"sine",.25,0);tn(1700,0,.12,"triangle",.08,30);
 ring(G,170*s,560);ring(G,110*s,480,90);flash(G,160*s,BLUE,420);
 for(let i=0;i<7;i++)slash(G.x,G.y,i*26-80+R(-6,6),R(70,130)*s,0,3,"linear-gradient(90deg,transparent,#14233a 30%,#14233a 70%,transparent)");
 debris(G,12,90*s);
 hurt(e,16);e.animate([{filter:"drop-shadow(0 0 0 "+BLUE+")"},{filter:"drop-shadow(0 0 14px "+BLUE+")",offset:.3},{filter:"drop-shadow(0 0 0 "+BLUE+")"}],{duration:900});
 await wait(520);a.style.zIndex=z};

/* ---------- Ultime : disparition, taillades sur tout le terrain, puis estocades ---------- */
NV.tsUltimate=async(u,v)=>{const c=ctxOf(u,v);if(!c)return;const{a,A,L,s}=c;
 const els=L.map(uEl),P=els.map(ctr);
 const main=u.tsMain&&L.includes(u.tsMain)?u.tsMain:L[0],mi=L.indexOf(main),Me=els[mi],M=P[mi];
 const xs=P.map(p=>p.x),ys=P.map(p=>p.y),x0=Math.min(...xs)-80*s,x1=Math.max(...xs)+80*s,y0=Math.min(...ys)-90*s,y1=Math.max(...ys)+90*s;
 const z=a.style.zIndex;
 scr("#02081a66",fade,3100);
 /* 1. elle disparaît */
 hide(a,1950);flash(A,170*s,BLUE,420);nz(0,.15,.35);tn(700,0,.3,"sawtooth",.06,0);
 await wait(380);
 /* 2. taillades partout, images rémanentes bleues de temps en temps */
 const N=18;let prev=A;
 for(let i=0;i<N;i++){const k=i%P.length,d=i*80,p={x:P[k].x+R(-55,55)*s,y:P[k].y+R(-50,50)*s};
  slash(p.x,p.y,R(-70,70)+(i%2?0:180),R(170,300)*s,d,i%4?5:8);
  setTimeout(()=>{nz(0,.08,.22);tn(R(1500,2400),0,.06,"sawtooth",.07,0);if(i%2===0)hurt(els[k],7);flash(p,70*s,"#fff",220)},d+40)}
 for(let i=0;i<4;i++){const y=R(y0,y1),l=Math.hypot(x1-x0,60);
  slash((x0+x1)/2,y,(i%2?-1:1)*R(4,14),(x1-x0)*1.25,i*300+150,3,"linear-gradient(90deg,transparent,#7fd6ff 20%,#fff 50%,#7fd6ff 80%,transparent)")}
 for(let i=0;i<6;i++){const p={x:R(x0,x1),y:R(y0,y1)};
  setTimeout(()=>{ghost(a,p,.75);line(prev,p,0,5);prev=p;tn(1100,0,.08,"sine",.06,0)},i*240+60)}
 await wait(N*80+300);
 /* 3. elle réapparaît et perce l'ennemi principal à toute vitesse */
 flash(A,170*s,BLUE,420);nz(0,.12,.3);
 const dx=M.x-A.x,dy=M.y-A.y,S=1.5*s,k=[{transform:"none"},{transform:`translate(${dx*.55}px,${dy*.55}px)`,offset:.16}];
 for(let i=0;i<6;i++)k.push({transform:`translate(${dx*(i%2?.7:.58)}px,${dy*(i%2?.7:.58)}px)`,offset:.16+(i+1)*.1});
 k.push({transform:`translate(${dx*.78}px,${dy*.78}px)`,offset:.88},{transform:"none"});
 a.style.zIndex=10;a.animate(k,{duration:1000,easing:"linear"});
 const base=70;
 for(let i=0;i<6;i++){const d=base+i*100,p0={x:A.x+dx*.6,y:A.y+dy*.6};
  setTimeout(()=>{line(p0,{x:M.x+R(-12,12)*s,y:M.y+R(-12,12)*s},0,7);burst(M,3,90*s,0);flash(M,90*s,"#fff",240);hurt(Me,5+i*2);nz(0,.07,.3);tn(1800+i*120,0,.08,"sawtooth",.1,0)},d)}
 await wait(base+6*100+60);
 /* coup final */
 line({x:A.x+dx*.5,y:A.y+dy*.5},M,0,12);slash(M.x,M.y,0,260*s,30,8);slash(M.x,M.y,90,200*s,30,6);
 flash(M,260*s,"#fff",520);ring(M,200*s,560);debris(M,10,80*s);
 hurt(Me,26);nz(0,.45,.55);tn(70,0,.5,"sine",.3,20);tn(2200,0,.1,"sawtooth",.12,60);
 await wait(560);a.style.zIndex=z};
})();
