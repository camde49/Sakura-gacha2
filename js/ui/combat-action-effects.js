/* Animations d'action et helpers DOM de combat — extraits sans réécriture de game.js. */
const uEl=x=>{const A=x.side=="p"?B.P:B.E;return document.querySelector(`[data-u="${x.side}${A.indexOf(x)}"]`)};
const ctr=e=>{const r=e.getBoundingClientRect();return{x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}};
function sfxSwing(){noise(0,.22,.12);tone(260,0,.26,"sine",.05,820)}
function sfxThwack(){tone(520,0,.07,"triangle",.22,240);tone(160,0,.12,"square",.16,55);noise(0,.1,.3)}
async function castAnim(){const la=B&&B.la;if(!la)return null;B.la=null;const b=B;let po=null;
 try{const v=la.mv.vfx;if(v=="staff")po=await staffAnim(la.u);else if(v=="bomb")await bombAnim(la.u);else if(v=="fire")await fireAnim(la.u);else if(v=="bolt")await boltAnim(la.u);else if(v=="saber")await saberAnim(la.u);else if(v=="boom")await boomAnim(la.u);else if(NV[v])await NV[v](la.u,v)}catch(e){console.error(e)}
 return B===b?po:null}
async function staffAnim(u){const L=u.side=="p"?B.E:B.P,t=L.find(x=>x.va=="staff"),a=uEl(u),e=t&&uEl(t);if(!a||!e){sfxThwack();return null}
 const A=ctr(a),T=ctr(e),dx=T.x-A.x,d0=T.y-A.y,dy=d0-Math.sign(d0||1)*A.h*.62,bk=`translate(${-dx*.06}px,${-dy*.06}px) rotate(-5deg) scale(1.03)`,hitT=`translate(${dx}px,${dy}px) rotate(6deg) scale(1.1)`;
 a.style.zIndex=10;
 a.animate([{transform:"none"},{transform:bk}],{duration:170,easing:"ease-out",fill:"forwards"});sfxSwing();await sl(170);
 a.animate([{transform:bk},{transform:hitT}],{duration:300,easing:"cubic-bezier(.5,0,.9,.4)",fill:"forwards"});await sl(300);
 sfxThwack();await sl(110);
 return()=>{const n=uEl(u);if(!n)return;n.style.zIndex=10;const an=n.animate([{transform:hitT},{transform:"none"}],{duration:450,easing:"ease-out"});an.onfinish=()=>{n.style.zIndex=""}}}
async function bombAnim(u){const L=u.side=="p"?B.E:B.P,ts=L.filter(x=>x.va=="bomb"),a=uEl(u);if(!a||!ts.length)return;
 const A=ctr(a),sg=u.side=="p"?-1:1;sfxSwing();a.animate([{transform:"none"},{transform:`translateY(${8*sg}px) scale(1.06)`},{transform:"none"}],{duration:260});
 const fl=ts.map((t,i)=>{const e=uEl(t);if(!e)return null;const T=ctr(e),f=document.createElement("div");f.className="flask";f.textContent="⚗️";document.body.appendChild(f);
  const mx=(A.x+T.x)/2,my=Math.min(A.y,T.y)-90,P=(x,y,r,s)=>`translate(${x-14}px,${y-14}px) rotate(${r}deg) scale(${s})`;
  f.animate([{transform:P(A.x,A.y,0,.8)},{transform:P(mx,my,300,1.2),offset:.5},{transform:P(T.x,T.y,640,1)}],{duration:650,delay:i*140,easing:"ease-in-out",fill:"both"});return f}).filter(Boolean);
 await sl(650+(ts.length-1)*140);fl.forEach(f=>f.remove());noise(0,.5,.4);tone(95,0,.5,"sawtooth",.16,30)}
function megCastHTML(){
 const K=[.9,.72,.58,.5,.58,.72,1],Y=[-.6,-.445,-.31,-.195,-.083,.07,.32],SP=[5,4,3.2,2.6,3.2,4,5.5];
 const P=(a,r)=>{const t=a*Math.PI/180;return(100+r*Math.cos(t)).toFixed(1)+" "+(100+r*Math.sin(t)).toFixed(1)};
 const blades=Array.from({length:10},(_,i)=>{const a=i*36;return `<path d="M100 100 Q${P(a-28,52)} ${P(a,88)} A88 88 0 0 1 ${P(a+36,88)} Q${P(a+8,52)} 100 100Z" fill="#b8140a" fill-opacity=".55" stroke="#ffb02e" stroke-width="1.6"/>`}).join("");
 const spokes=Array.from({length:12},(_,i)=>`<line x1="${P(i*30,40).split(" ")[0]}" y1="${P(i*30,40).split(" ")[1]}" x2="${P(i*30,86).split(" ")[0]}" y2="${P(i*30,86).split(" ")[1]}" stroke="#ffd23a" stroke-width="1.6"/>`).join("");
 const disc=i=>`<svg viewBox="0 0 200 200" fill="none"><circle cx="100" cy="100" r="95" stroke="#ff6a1a" stroke-opacity=".28" stroke-width="11"/><circle cx="100" cy="100" r="95" stroke="#ffd96a" stroke-width="2.4"/><circle cx="100" cy="100" r="90" fill="#8a0c06" fill-opacity=".35" stroke="#ff7a1a" stroke-width="1.6"/>${i==0||i==6?blades:`<circle cx="100" cy="100" r="62" stroke="#ffb02e" stroke-width="2"/>${spokes}`}<circle cx="100" cy="100" r="34" stroke="#ffcf4a" stroke-width="2.2"/><circle cx="100" cy="100" r="14" fill="#ffd96a" fill-opacity=".55"/></svg>`;
 const ds=K.map((k,i)=>`<div class="mdw" style="--k:${k};--y:${Y[i]};--t:${(.1+(6-i)*.2).toFixed(2)}s;--sp:${SP[i]}s;--dr:${i%2?"reverse":"normal"}">${disc(i)}</div>`).join("");
 return `<div class="mgbm"></div>${ds}<div class="mgf"></div>`}
async function boomAnim(u){const d=document.createElement("div");d.id="mcw";d.innerHTML=megCastHTML();document.body.appendChild(d);
 tone(70,0,1.3,"sawtooth",.07,150);tone(120,.3,1,"sine",.05,420);[.5,.8,1.05].forEach(x=>tone(60,x,.2,"sine",.2,40));tone(110,2.2,.3,"sawtooth",.1,600);
 noise(2.4,.7,.4);tone(55,2.4,2,"sawtooth",.15,28);[523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,2.5+i*.08,.6,"triangle",.09));
 await sl(3000);d.remove()}

function stfx(x){let h="";
 if(x.imm>0)h+=`<var class="sf ${x.frz?"sf-frz":"sf-imm"}"></var>`;
 if(x.brn>0)h+=`<var class="sf sf-brn"></var>`;
 if(x.slt>0)h+=`<var class="sf sf-slo"><b>🐌</b></var>`;
 if(x.rev>0)h+=`<var class="sf sf-rev">👁️</var>`;
 if(x.cur&&x.cur.t>0)h+=`<var class="sf sf-cur">☠️</var>`;
 if(x.sdd>0||x.dfd>0||x.dft>0||x.jd>0)h+=`<var class="sf sf-dfd">🛡️</var>`;
 if(x.shd>0)h+=`<var class="sf sf-shd"></var>`;if(x.blk)h+=`<var class="sf sf-blk">🌫️</var>`;
 if(x.spt>0)h+=`<var class="sf sf-spd"></var>`;if(x.dgt>0)h+=`<var class="sf sf-atb">⚔️</var>`;
 return h}
/* ===== Animations d'attaque de Yunyun ===== */
const P2=(x,y,s,r)=>`translate(${x}px,${y}px) scale(${s})${r!=null?` rotate(${r}deg)`:""}`;
async function fireAnim(u){const L=u.side=="p"?B.E:B.P,t=L.find(x=>x.va=="fire"),a=uEl(u),e=t&&uEl(t);if(!a||!e)return;
 const A=ctr(a),T=ctr(e),sg=u.side=="p"?-1:1,f=document.createElement("div");f.className="fball";document.body.appendChild(f);const hy=A.y+sg*A.h*.35;
 tone(200,0,.3,"sawtooth",.06,700);
 f.animate([{transform:P2(A.x,A.y,.1),opacity:.6},{transform:P2(A.x,hy,1.1),opacity:1}],{duration:300,easing:"ease-out",fill:"forwards"});
 a.animate([{filter:"none"},{filter:"brightness(1.5) drop-shadow(0 0 8px #ff7a2f)"},{filter:"none"}],{duration:300});
 await sl(300);sfxSwing();
 f.animate([{transform:P2(A.x,hy,1.1)},{transform:P2(T.x,T.y,1.4)}],{duration:280,easing:"ease-in",fill:"forwards"});await sl(280);
 f.remove();noise(0,.3,.3);tone(140,0,.25,"sawtooth",.12,50)}
function zig(A,T,n,amp){const dx=T.x-A.x,dy=T.y-A.y,l=Math.hypot(dx,dy)||1,px=-dy/l,py=dx/l,pts=[[A.x,A.y]];
 for(let i=1;i<n;i++){const k=i/n,o=(Math.random()*2-1)*amp;pts.push([A.x+dx*k+px*o,A.y+dy*k+py*o])}pts.push([T.x,T.y]);return pts}
async function boltAnim(u){const L=u.side=="p"?B.E:B.P,t=L.find(x=>x.va=="bolt"),a=uEl(u),e=t&&uEl(t);if(!a||!e)return;
 const A=ctr(a),T=ctr(e),f=document.createElement("div");f.className="zball";document.body.appendChild(f);
 f.animate([{transform:P2(A.x,A.y,.2)},{transform:P2(A.x,A.y,1)}],{duration:200,fill:"forwards"});
 a.animate([{filter:"none"},{filter:"brightness(1.7) drop-shadow(0 0 8px #ffe84a)"},{filter:"none"}],{duration:220});
 [0,.06,.12,.17].forEach(d=>tone(1500+Math.random()*900,d,.05,"square",.05));
 await sl(220);f.remove();
 tone(2200,0,.22,"sawtooth",.1,160);noise(0,.25,.35);
 const sv=document.createElement("div");sv.className="zsvg";document.body.appendChild(sv);
 for(let i=0;i<4;i++){const pts=zig(A,T,9,14),br=zig(pts[4]?{x:pts[4][0],y:pts[4][1]}:A,{x:T.x+(Math.random()*80-40),y:T.y+(Math.random()*40-20)},4,8),pl=q=>q.map(z=>z.join(",")).join(" ");
  sv.innerHTML=`<svg width="100%" height="100%"><polyline points="${pl(pts)}" fill="none" stroke="#ffe84a" stroke-opacity=".55" stroke-width="9" stroke-linejoin="round"/><polyline points="${pl(pts)}" fill="none" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><polyline points="${pl(br)}" fill="none" stroke="#fff" stroke-width="2"/></svg>`;
  await sl(i%2?45:80)}
 sv.remove()}
async function saberAnim(u){const L=u.side=="p"?B.E:B.P,ts=L.filter(x=>x.va=="saber").map(uEl).filter(Boolean),a=uEl(u);if(!a||!ts.length)return;
 const A=ctr(a),Ts=ts.map(ctr),C={x:Ts.reduce((m,q)=>m+q.x,0)/Ts.length,y:Ts.reduce((m,q)=>m+q.y,0)/Ts.length},ang=Math.atan2(C.y-A.y,C.x-A.x)*180/Math.PI+90,d={x:C.x-A.x,y:C.y-A.y};
 const sw=document.createElement("div");sw.className="gsword";sw.innerHTML=`<svg viewBox="0 0 60 300"><defs><linearGradient id="gb" x1="0" x2="1"><stop offset="0" stop-color="#8ad0ff"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="#8ad0ff"/></linearGradient></defs><path d="M30 0 L43 46 L41 208 L19 208 L17 46Z" fill="url(#gb)" stroke="#fff" stroke-width="1.5"/><path d="M30 14 L30 200" stroke="#6ab4ff" stroke-width="3"/><rect x="2" y="208" width="56" height="12" rx="5" fill="#ffd34a" stroke="#fff6b0"/><rect x="25" y="220" width="10" height="46" fill="#a64bff"/><circle cx="30" cy="274" r="11" fill="#ffd34a" stroke="#fff6b0"/></svg>`;document.body.appendChild(sw);
 a.animate([{filter:"none"},{filter:"brightness(1.6) drop-shadow(0 0 10px #8ad0ff)"},{filter:"none"}],{duration:380});
 tone(300,0,.4,"sawtooth",.08,1200);
 sw.animate([{transform:P2(A.x,A.y,.1,ang),opacity:0},{transform:P2(A.x,A.y,.6,ang),opacity:1}],{duration:380,easing:"ease-out",fill:"forwards"});await sl(380);
 sfxSwing();sw.animate([{transform:P2(A.x,A.y,.6,ang)},{transform:P2(C.x,C.y,1.9,ang)}],{duration:380,easing:"cubic-bezier(.6,0,.9,.5)",fill:"forwards"});await sl(380);
 const k=1/Math.hypot(d.x,d.y);sw.animate([{transform:P2(C.x,C.y,1.9,ang),opacity:1},{transform:P2(C.x+d.x*k*160,C.y+d.y*k*160,2.2,ang),opacity:0}],{duration:260,fill:"forwards"});
 const sl2=document.createElement("div");sl2.className="gslash";document.body.appendChild(sl2);
 sl2.animate([{transform:P2(C.x,C.y,.05,-28),opacity:1},{transform:P2(C.x,C.y,1,-28),opacity:1,offset:.45},{transform:P2(C.x,C.y,1.05,-28),opacity:0}],{duration:420,fill:"forwards"});
 noise(0,.5,.4);tone(900,0,.3,"square",.1,200);
 const fl=document.createElement("div");fl.className="scrfx";fl.style.background="radial-gradient(circle,#fff 0,rgba(140,200,255,.6) 45%,transparent 75%)";fl.style.animationDuration=".6s";document.body.appendChild(fl);
 await sl(420);sw.remove();sl2.remove();fl.remove()}