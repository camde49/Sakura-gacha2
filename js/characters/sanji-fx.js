/* =====================================================================
   SANJI (Enies Lobby) — animations retravaillées.
   Chargé juste après sanji.js : remplace uniquement les NV.sanji*.
   Aucune règle de combat ici.
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||!NV||!window.SXH||!NV.sanjiBase||typeof uEl!="function")return;
const {E,gone,wait,who,burst,sparks,smoke,shock,ring,pillar,gather,glowDisc,dim,bars,closeUp,flash,shakeScr,hitS,swS,snd,nz,R,N}=window.SXH;

const col=u=>u.sanjiDemon?"#ff5a14":"#ffd66b";
const scale=()=>Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620));
const tr=(x,y,r,s)=>`translate(${x}px,${y}px) rotate(${r||0}deg) scale(${s||1})`;

/* contexte : carte de Sanji + cibles ; les mouvements sont annulés à la fin */
async function scene(u,v,fn){
 const c=who(u,v);if(!c.a||!c.A||!c.T)return;
 const list=c.us.map(x=>({e:uEl(x)})).filter(x=>x.e).map(x=>{const r=x.e.getBoundingClientRect();return{e:x.e,x:r.left+r.width/2,y:r.top+r.height/2}});
 const moves=[],old=c.a.style.zIndex;let pos=tr(0,0);
 c.a.style.zIndex=30;
 const s=scale();
 const move=(to,ms,ease,mid)=>{const k=[{transform:pos}];if(mid)k.push({transform:mid});k.push({transform:to});pos=to;
  const an=c.a.animate(k,{duration:ms,easing:ease||"ease-out",fill:"forwards"});moves.push(an);return an.finished.catch(()=>{})};
 const at=(p,ox,oy,r,sc)=>tr(p.x-c.A.x+(ox||0)*s,p.y-c.A.y+(oy||0)*s,r,sc);
 try{await fn({a:c.a,A:c.A,list,s,move,at,color:col(u)})}
 finally{moves.forEach(m=>m.cancel());c.a.style.zIndex=old}
}

/* traînée de coup de pied en croissant */
function arc(p,ang,size,color,ms,flip){
 const e=E("sjarc",p.x-size/2,p.y-size/2,size,size,`filter:drop-shadow(0 0 6px ${color}) drop-shadow(0 0 14px ${color})`);
 e.innerHTML=`<svg viewBox="-50 -50 100 100" width="100%" height="100%"><path d="M-44 8C-30-42 30-46 46 6C24-24-20-24-44 8Z" fill="#fff" stroke="${color}" stroke-width="3"/></svg>`;
 const f=flip?-1:1;
 return gone(e,[{transform:`rotate(${ang-110*f}deg) scale(.5)`,opacity:0},{transform:`rotate(${ang}deg) scale(1.1)`,opacity:1,offset:.45},{transform:`rotate(${ang+60*f}deg) scale(1.3)`,opacity:0}],{duration:ms||260,easing:"ease-out"});
}
/* étoile d'impact */
function star(p,size,color){
 const e=E("sjstar",p.x-size/2,p.y-size/2,size,size,`filter:drop-shadow(0 0 10px ${color})`);
 const pts=Array.from({length:20},(_,i)=>{const a=i*Math.PI/10,r=i%2?16:48;return(Math.cos(a)*r).toFixed(1)+","+(Math.sin(a)*r).toFixed(1)}).join(" ");
 e.innerHTML=`<svg viewBox="-50 -50 100 100" width="100%" height="100%"><polygon points="${pts}" fill="#fff" stroke="${color}" stroke-width="5"/></svg>`;
 gone(e,[{transform:"scale(.2) rotate(0deg)",opacity:1},{transform:"scale(1.15) rotate(25deg)",opacity:.9,offset:.35},{transform:"scale(.6) rotate(40deg)",opacity:0}],{duration:240});
}
/* flammes montantes */
function flames(p,s,n,spread){
 for(let i=0;i<N(n);i++){const w=R(14,30)*s,e=E("sjfl",p.x+R(-spread,spread)*s-w/2,p.y+R(-10,25)*s-w,w,w*1.7,"border-radius:50% 50% 45% 45%/65% 65% 35% 35%;background:radial-gradient(ellipse at 50% 70%,#fff6b0,#ffae1f 35%,#ff3b00 65%,transparent 75%);mix-blend-mode:screen");
  gone(e,[{transform:"translateY(0) scale(.3)",opacity:0},{opacity:1,offset:.25},{transform:`translate(${R(-18,18)}px,${-R(45,100)*s}px) scale(.5,1.3)`,opacity:0}],{duration:R(400,750),delay:i*18})}
}
/* fissures au sol */
function cracks(p,size,color){
 const e=E("sjcr",p.x-size/2,p.y-size/2,size,size,`filter:drop-shadow(0 0 7px ${color})`);
 let d="";for(let i=0;i<9;i++){const a=i*Math.PI*2/9;d+="M0 0";for(let j=1;j<4;j++){const b=a+R(-.22,.22);d+=`L${(Math.cos(b)*j*16).toFixed(1)} ${(Math.sin(b)*j*16*.55).toFixed(1)}`}}
 e.innerHTML=`<svg viewBox="-50 -50 100 100" width="100%" height="100%"><path d="${d}" fill="none" stroke="#120804" stroke-width="3"/><path d="${d}" fill="none" stroke="${color}" stroke-width="1"/></svg>`;
 gone(e,[{transform:"scale(.2)",opacity:1},{transform:"scale(1)",opacity:1,offset:.2},{transform:"scale(1)",opacity:1,offset:.7},{transform:"scale(1.05)",opacity:0}],{duration:900});
}
/* texte animé (nom d'attaque, compteur) */
function label(text,x,y,px,color,ms){
 const e=E("sjtx",x-200,y-px,400,px*2,`display:flex;align-items:center;justify-content:center;text-align:center;font:italic 900 ${px}px/1 Impact,system-ui,sans-serif;color:#fff;-webkit-text-stroke:1px #2a0d00;text-shadow:0 0 8px ${color},0 0 20px ${color},3px 3px 0 #000;text-transform:uppercase;z-index:9600;white-space:nowrap`);
 e.textContent=text;
 gone(e,[{transform:"scale(2.2) rotate(-8deg)",opacity:0},{transform:"scale(1) rotate(-5deg)",opacity:1,offset:.18},{transform:"scale(1.04) rotate(-5deg)",opacity:1,offset:.8},{transform:"translateX(60px) scale(1) rotate(-5deg)",opacity:0}],{duration:ms||800});
}
const title=(t,color,ms)=>label(t,innerWidth/2,innerHeight*.2,Math.min(34,innerWidth/13),color,ms);
/* image rémanente */
function after(x,y,w,h,color){
 const e=E("sjaf",x-w/2,y-h/2,w,h,`border-radius:10px;border:2px solid ${color};background:linear-gradient(160deg,${color},transparent 75%);mix-blend-mode:screen`);
 gone(e,[{opacity:.55,transform:"scale(1)"},{opacity:0,transform:"scale(.9)"}],{duration:260});
}
function trail(c,p){const r=c.a.getBoundingClientRect(),w=r.width,h=r.height;
 for(let i=1;i<5;i++)setTimeout(()=>after(c.A.x+(p.x-c.A.x)*i/5,c.A.y+(p.y-c.A.y)*i/5,w,h,c.color),i*28)}
const recoil=(e,x,y,r,ms)=>e.animate([{transform:"none",filter:"none"},{transform:tr(x,y,r),filter:"brightness(2.4)",offset:.25},{transform:"none",filter:"none"}],{duration:ms||240,easing:"ease-out"});
function kick(u,c,z,p,ang,power,flip){
 arc(p,ang,(105+power*45)*c.s,c.color,230+power*60,flip);
 star(p,(55+power*40)*c.s,c.color);
 burst(p,c.color,5+power*5,(55+power*45)*c.s);
 recoil(z.e,(flip?-1:1)*(8+power*10)*c.s,-power*8*c.s,(flip?-1:1)*(5+power*5));
 if(u.sanjiDemon)flames(p,c.s,4+power*4,28);
 hitS();snd(150+power*40,.11,"triangle",.09,60);
}

/* 1 · Anti manner kick course : deux balayages puis une montée */
NV.sanjiBase=(u,v)=>scene(u,v,async c=>{
 const z=c.list[0],s=c.s;
 title("Anti-Manner Kick Course",c.color,900);
 await c.move(c.at(c.A,0,14,-12,.96),120);
 swS();trail(c,z);
 await c.move(c.at(z,-48,18,18,1.08),170,"cubic-bezier(.5,0,.2,1)");
 kick(u,c,z,z,-20,0,false);
 await c.move(c.at(z,46,4,-24,1.1),150);
 kick(u,c,z,z,160,1,true);
 await c.move(c.at(z,-12,52,-20,.95),140);
 swS();
 const up=c.move(c.at(z,6,-44,200,1.12),190,"cubic-bezier(.2,.9,.3,1)");
 await wait(80);
 kick(u,c,z,z,-90,2,false);
 pillar(z,c.color,70*s,190*s,480);smoke({x:z.x,y:z.y+40*s},"rgba(220,205,180,.8)",8,55*s,650);
 z.e.animate([{transform:"none"},{transform:tr(0,-48*s,14),offset:.45},{transform:"none"}],{duration:520,easing:"ease-out"});
 shakeScr(.8);
 await up;await wait(170);
 await c.move(tr(0,0,360),300,"ease-in-out");
});

/* 2 · Party table kick course : toupie sur les mains, d'une cible à l'autre */
NV.sanjiParty=(u,v)=>scene(u,v,async c=>{
 const s=c.s,T=c.list.slice(0,2),mid={x:T.reduce((n,z)=>n+z.x,0)/T.length,y:T.reduce((n,z)=>n+z.y,0)/T.length};
 title("Party Table Kick Course",c.color,1100);
 swS();trail(c,mid);
 await c.move(c.at(mid,0,0,180,1.12),320,"cubic-bezier(.4,0,.2,1)");
 shock({x:mid.x,y:mid.y+35*s},c.color,260*s,500);
 let turn=180;
 for(let i=0;i<20;i++){
  const z=T[i%T.length];
  if(i%4===0){const q=T[(i/4)%T.length|0];turn+=720;c.move(c.at(q,0,-6,turn,1.14),310,"linear");shock({x:q.x,y:q.y+35*s},c.color,150*s,380);swS()}
  const a=i*137.5,p={x:z.x+R(-22,22)*s,y:z.y+R(-28,28)*s};
  arc(p,a,(90+R(0,45))*s,c.color,200,i%2);arc(mid,a*2,190*s,"rgba(225,245,255,.85)",210,i%2);
  if(i%2===0){star(p,48*s,c.color);recoil(z.e,(i%4?-9:9)*s,0,i%4?-6:6,130);hitS()}
  if(u.sanjiDemon&&i%3===0)flames(p,s,4,30);
  snd(230+i*18,.06,"triangle",.045,500);
  await wait(75);
 }
 T.forEach((z,i)=>{kick(u,c,z,z,i?150:30,2,i);ring(z,c.color,2.4)});
 shakeScr(1);await wait(160);
 await c.move(tr(0,0,turn+180),320,"ease-in-out");
});

/* 3 · Extra hachis : rafale de dix coups avec compteur */
NV.sanjiExtra=(u,v)=>scene(u,v,async c=>{
 const z=c.list[0],s=c.s,shade=dim("rgba(20,6,0,.25)",.55);
 try{
  await closeUp(u,c.color,520);
  title("Extra Hachis !",c.color,1500);
  trail(c,z);
  await c.move(c.at(z,0,72,-14,1.14),230,"cubic-bezier(.5,0,.2,1)");
  for(let i=0;i<10;i++){
   const side=i%2?1:-1,p={x:z.x+side*R(6,30)*s,y:z.y+R(-34,26)*s};
   c.move(c.at(z,side*30,62,side*24,1.14),65,"ease-out");
   kick(u,c,z,p,side>0?150+R(-40,40):30+R(-40,40),i%3===2?1:0,side>0);
   label("×"+(i+1),z.x+70*s,z.y-55*s,(20+i*2)*s,c.color,260);
   await wait(92-i*3);
  }
  await c.move(c.at(z,0,85,-35,.9),170);
  gather({x:z.x,y:z.y+50*s},c.color,14,90*s,240);await wait(220);
  await c.move(c.at(z,0,4,190,1.3),120,"cubic-bezier(.6,0,1,1)");
  kick(u,c,z,z,-90,3,false);flash(c.color,.45);shakeScr(1.3);ring(z,"#fff",3);
  z.e.animate([{transform:"none"},{transform:tr(0,-70*s,28,.9),offset:.4},{transform:"none"}],{duration:560,easing:"ease-out"});
  await wait(330);
  await c.move(tr(0,0,360),300,"ease-in-out");
 }finally{await shade.off(220)}
});

/* 3 bis · coup final sur toute l'équipe ennemie */
NV.sanjiFinal=(u,v)=>scene(u,v,async c=>{
 const s=c.s,L=c.list,mid={x:L.reduce((n,z)=>n+z.x,0)/L.length,y:L.reduce((n,z)=>n+z.y,0)/L.length},cine=bars(),shade=dim("rgba(20,6,0,.25)",.5);
 try{
  title("Coup final !",c.color,1100);swS();
  await c.move(c.at(mid,0,-190,-25,1.3),380,"cubic-bezier(.2,.9,.3,1)");
  gather({x:mid.x,y:mid.y-190*s},c.color,22,130*s,360);snd(120,.4,"sawtooth",.08,700);
  if(u.sanjiDemon)flames({x:mid.x,y:mid.y-170*s},s*1.3,16,45);
  await wait(360);
  trail(c,mid);
  await c.move(c.at(mid,0,0,335,1.4),140,"cubic-bezier(.7,0,1,1)");
  flash("#fff",.6);cracks(mid,460*s,c.color);shock(mid,"#fff",520*s,620);shock(mid,c.color,380*s,720,90);
  nz(.6,.35);snd(70,.5,"sawtooth",.16,28);shakeScr(2);
  L.forEach((z,i)=>setTimeout(()=>{kick(u,c,z,z,R(-140,-40),2,i%2);smoke(z,"rgba(90,60,45,.85)",6,50*s,750);
   z.e.animate([{transform:"none"},{transform:tr(0,-30*s,i%2?12:-12),offset:.35},{transform:"none"}],{duration:450})},i*45));
  await wait(620);
  await c.move(tr(0,0,360),320,"ease-in-out");
 }finally{cine.off();await shade.off(220)}
});

/* 4 · Concasser : saut périlleux et talon en hache */
NV.sanjiConcasser=(u,v)=>scene(u,v,async c=>{
 const z=c.list[0],s=c.s,top={x:z.x,y:z.y-165*s};
 title("Concasser !",c.color,1000);
 await c.move(c.at(c.A,0,16,0,.9),140);
 smoke(c.A,"rgba(220,205,180,.8)",6,45*s,500);swS();trail(c,top);
 await c.move(c.at(top,0,0,360,1.15),390,"cubic-bezier(.15,.8,.3,1)");
 gather(top,c.color,12,85*s,250);ring(top,c.color,2);snd(300,.25,"sine",.08,900);
 await wait(230);
 arc({x:z.x,y:z.y-55*s},90,240*s,c.color,330,false);
 await c.move(c.at(z,0,-22,900,1.28),230,"cubic-bezier(.6,0,1,.8)");
 flash(c.color,.4);star(z,190*s,c.color);cracks({x:z.x,y:z.y+28*s},300*s,c.color);
 shock({x:z.x,y:z.y+30*s},"#fff",300*s,520);burst(z,"#c9a27a",16,140*s);sparks(z,c.color,10,70*s);
 if(u.sanjiDemon){flames(z,s*1.4,18,55);pillar(z,"#ff5a14",100*s,230*s,600)}
 z.e.animate([{transform:"none"},{transform:`translate(0,${20*s}px) scale(1.18,.68)`,filter:"brightness(2.6)",offset:.2},{transform:`translate(0,${-12*s}px) scale(.94,1.06)`,offset:.6},{transform:"none",filter:"none"}],{duration:520});
 nz(.5,.3);snd(60,.45,"square",.14,25);hitS();shakeScr(1.6);
 await wait(430);
 await c.move(tr(0,0,1080),340,"ease-in-out");
});

/* Gentleman : Sanji fond d'amour */
function heart(x,y,size,frames,ms,delay){
 const e=E("sjh",x-size/2,y-size/2,size,size,"filter:drop-shadow(0 0 8px #ff2f96)");
 e.innerHTML='<svg viewBox="0 0 32 30" width="100%" height="100%"><path d="M16 28C-6 14 3-3 16 7C29-3 38 14 16 28Z" fill="#ff5fab" stroke="#fff" stroke-width="1.6"/></svg>';
 gone(e,frames,{duration:ms,delay:delay||0,easing:"ease-in-out"});
}
NV.sanjiLove=(u,v)=>scene(u,v,async c=>{
 const z=c.list[0],s=c.s,A=c.A,dx=z.x-A.x,dy=z.y-A.y;
 title("Mellorine ♥","#ff5fab",1100);
 [1050,1320,1560].forEach((f,i)=>setTimeout(()=>snd(f,.16,"sine",.06,f*1.4),i*110));
 for(let i=0;i<10;i++){const x=R(-55,55)*s;heart(A.x+x,A.y,R(14,26)*s,[{transform:"translateY(0) scale(0)",opacity:0},{opacity:1,offset:.25},{transform:`translate(${x*.4}px,${-R(60,130)*s}px) scale(1)`,opacity:0}],750,i*45)}
 await c.move(c.at(A,0,-12,-14,1.1),150);
 await c.move(c.at(A,0,0,14,1.1),150);
 await c.move(c.at(A,0,-16,-10,1.14),150);
 heart(A.x,A.y,58*s,[{transform:"translate(0,0) scale(.2)",opacity:0},{transform:`translate(${dx*.3}px,${dy*.3-55*s}px) scale(1.3) rotate(-15deg)`,opacity:1,offset:.4},{transform:`translate(${dx}px,${dy}px) scale(1) rotate(10deg)`,opacity:1}],520);
 await wait(510);
 for(let i=0;i<8;i++){const a=i*Math.PI/4;heart(z.x,z.y,18*s,[{transform:"translate(0,0) scale(.4)",opacity:1},{transform:`translate(${Math.cos(a)*65*s}px,${Math.sin(a)*65*s}px) scale(1)`,opacity:0}],480)}
 ring(z,"#ff9bce",2);await wait(180);
 await c.move(tr(0,0),220);
});

/* Éveil du Diable Jambe */
NV.sanjiTransform=async function(u){
 const a=uEl(u);if(!a)return;
 const r=a.getBoundingClientRect(),P={x:r.left+r.width/2,y:r.top+r.height/2},s=scale(),old=a.style.zIndex;
 const shade=dim("rgba(45,8,0,.3)",.75);let spin;a.style.zIndex=30;
 try{
  spin=a.animate([{transform:"rotateY(0deg) scale(1)"},{transform:"rotateY(1440deg) scale(1.16)"}],{duration:1150,easing:"cubic-bezier(.55,0,.9,.6)",fill:"forwards"});
  glowDisc({x:P.x,y:P.y+r.height/2},"#ff4b08",190*s,70*s,1500);
  nz(1,.3);snd(80,1.2,"sawtooth",.1,700);
  for(let i=0;i<6;i++){flames({x:P.x,y:P.y+40*s},s,7,48);arc(P,i*75,(120+i*18)*s,"#ff6a19",280,false);await wait(180)}
  gather(P,"#ffb02e",26,170*s,300);await wait(320);
  flash("#ff6a19",.7);pillar({x:P.x,y:P.y+r.height/2},"#ff5a14",150*s,420*s,900);
  shock({x:P.x,y:P.y+r.height/2},"#ffcc58",420*s,700);flames(P,s*1.6,26,70);burst(P,"#ffcc58",22,190*s);
  snd(55,.7,"square",.16,30);shakeScr(1.6);
  await wait(380);
  title("Diable Jambe","#ff4b08",1150);
  await closeUp(Object.assign({},u,{artO:"sanjiDJ"}),"#ff5a14",800);
 }finally{if(spin)spin.cancel();a.style.zIndex=old;await shade.off(250)}
};
})();
