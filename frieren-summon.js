/* =====================================================================
   Animation d'invocation spéciale de FRIEREN (Zoltraak) — comme celle de Megumin.
   Chargé APRÈS game.js (et filters/presets/skins/frieren.js, l'ordre importe peu).
   Déroulé : 1) le booster apparaît, des cercles magiques l'entourent
             2) Frieren dit « Zoltraak » (assets/audio/frieren-audio.js)
             3) chaque cercle tire un rayon sur le booster (rayons du GIF en fond)
             4) le booster est détruit morceau par morceau → la carte de Frieren est révélée.
   Pour régler les temps : modifie l'objet FS ci-dessous (en secondes).
   ===================================================================== */
(function(){
const FS={
 VS:1.9,    /* la voix démarre à cet instant (le clip dure 2,88 s) */
 C0:.9,     /* apparition du 1er cercle */
 CD:.22,    /* délai entre deux cercles */
 B0:2.9,    /* 1er rayon */
 BD:.26,    /* délai entre deux rayons */
 TF:4.7,    /* flash final (révélation) */
 FT:5.5     /* les cartes apparaissent */
};
["zoltraak","frieren-summon-beams"].forEach(n=>{const i=new Image();i.src="assets/images/"+n+".webp"});
const isF=r=>!!(r&&r.some(c=>c.n=="Frieren"));
const FRA=window.FRIEREN_AUDIO;let FRB=null,FRD=0;
function fpre(){const a=ac();if(!a||FRD||!FRA)return;FRD=1;try{const s=atob(FRA.split(",")[1]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);a.decodeAudioData(u.buffer,b=>{FRB=b},()=>{FRD=0})}catch(e){FRD=0}}
document.addEventListener("pointerdown",fpre,{once:true});
function fvPlay(wait,off){const a=ac();if(!a||mute||!FRB||off>=FRB.duration)return;const s=a.createBufferSource(),g=a.createGain();g.gain.value=.95*VOLV;s.buffer=FRB;s.connect(g);g.connect((a.mg||a.destination));s.start(a.currentTime+wait,off);reg(s)}

/* ---------- géométrie : 6 cercles en ellipse autour du booster ---------- */
const RX=.37,RY=.47,CDm=.36;                       /* rayons de l'ellipse et diamètre d'un cercle (fractions de --ms) */
const PA=[-90,-30,30,90,150,210].map(a=>{const t=a*Math.PI/180,x=RX*Math.cos(t),y=RY*Math.sin(t);return{x,y,ang:Math.atan2(y,x)*180/Math.PI,len:Math.hypot(x,y)}});
const cs=(t,i)=>({c:FS.C0+i*FS.CD,b:FS.B0+i*FS.BD,h:FS.B0+i*FS.BD+.28});
/* secteur du booster (polygone en %) entre deux angles, vu depuis le centre */
function wedge(p1,p2,w,h){
 const pt=a=>{const t=a*Math.PI/180,c=Math.cos(t),s=Math.sin(t),k=Math.min(c?(w/2)/Math.abs(c):1e9,s?(h/2)/Math.abs(s):1e9);return[50+k*c/w*100,50+k*s/h*100]};
 const pts=[[50,50],pt(p1)];
 [[w/2,h/2],[-w/2,h/2],[-w/2,-h/2],[w/2,-h/2]].map(q=>Math.atan2(q[1],q[0])*180/Math.PI).sort((x,y)=>x-y).forEach(a=>{if(a>p1+.01&&a<p2-.01)pts.push(pt(a))});
 pts.push(pt(p2));return"polygon("+pts.map(q=>q[0].toFixed(1)+"% "+q[1].toFixed(1)+"%").join(",")+")"}
function ffHTML(sh){
 const b=BN[BST],tall=!!b.pk,pw=tall?150:130,ph=tall?233:180;
 const order=PA.map((p,i)=>({i,a:p.ang})).sort((u,v)=>u.a-v.a),ed={};
 order.forEach((o,k)=>{const prv=order[(k+order.length-1)%order.length],nxt=order[(k+1)%order.length];
  let lo=(o.a+(prv.a>o.a?prv.a-360:prv.a))/2,hi=(o.a+(nxt.a<o.a?nxt.a+360:nxt.a))/2;ed[o.i]=[lo,hi]});
 const cir=PA.map((p,i)=>{const t=cs(0,i);return `<div class="frci" style="--x:calc(var(--ms) * ${p.x.toFixed(3)});--y:calc(var(--ms) * ${p.y.toFixed(3)});--d:${t.c.toFixed(2)}s;--t:${t.b.toFixed(2)}s;--dir:${i%2?"reverse":"normal"}"><div class="frcs"><i class="frcimg"></i></div></div>`}).join("");
 const bms=PA.map((p,i)=>{const t=cs(0,i);return `<div class="frbw" style="--a:${p.ang.toFixed(1)}deg;--R:calc(var(--ms) * ${p.len.toFixed(3)});--t:${t.b.toFixed(2)}s"><i class="frb"></i></div>`}).join("");
 const hit=PA.map((p,i)=>{const t=cs(0,i),k=.16/p.len;return `<div class="frip" style="--x:calc(var(--ms) * ${(p.x*k).toFixed(3)});--y:calc(var(--ms) * ${(p.y*k).toFixed(3)})"><i class="frih" style="--h:${(t.h-.04).toFixed(2)}s"></i></div>`}).join("");
 const inner=b.pk?`<div class="pb pimg ${b.pk}"></div>`:`<div class="pb" style="background:linear-gradient(160deg,${b.c[0]},${b.c[1]})">${b.e}</div>`;
 const pcs=PA.map((p,i)=>{const t=cs(0,i),[lo,hi]=ed[i],mid=(lo+hi)/2*Math.PI/180;
  return `<div class="frpc" style="--cp:${wedge(lo,hi,pw,ph)};--h:${t.h.toFixed(2)}s;--fx:calc(var(--ms) * ${(Math.cos(mid)*.85).toFixed(3)});--fy:calc(var(--ms) * ${(Math.sin(mid)*.85).toFixed(3)});--rt:${(i%2?1:-1)*(160+i*40)}deg">${inner}</div>`}).join("");
 const mo=Array.from({length:16},(_,i)=>`<i class="frm" style="--x:${(i*37)%100}%;--s:${3+(i*5)%6}px;--d:${((i*.31)%2.4).toFixed(2)}s;--t:${(2.6+(i*.37)%1.8).toFixed(2)}s"></i>`).join("");
 return `<div class="frw" style="--TF:${FS.TF}s;--FT:${FS.FT}s;--pw:${pw}px;--ph:${ph}px">
 <div class="frbg"></div>${mo}
 <div class="frc"><div class="fraur"></div>${cir}
  <div class="frpk">${pcs}</div>${hit}${bms}</div>
 <i class="frgf"></i><div class="frfl"></div><i class="frrg"></i><i class="frrg r2"></i>
 ${sh?`<div class="sban" style="--bd:${(FS.C0+.4).toFixed(1)}s;--so:${FS.TF}s"><b>✨ SHINY ✨</b></div>`:""}</div>`}

/* ---------- sons : harmonie bleue, tintements des cercles, rayons, impacts, explosion ---------- */
function ffsfx(sh){
 window.MGK=(window.MGK||0)+1;const k=window.MGK,st=performance.now();
 tone(98,0,1.8,"sine",.07,330);tone(196,.3,1.6,"triangle",.045,520);noise(.2,1.2,.025);
 tone(140,FS.C0,FS.B0-FS.C0+.4,"sawtooth",.028,620);
 for(let i=0;i<6;i++){const c=FS.C0+i*FS.CD;tone(660+i*110,c,.45,"sine",.07);tone(1320+i*165,c+.04,.3,"triangle",.035)}
 const go=()=>{if(window.MGK!=k)return;if(FRB){const el=(performance.now()-st)/1000;if(el<FS.VS)fvPlay(FS.VS-el,0);else fvPlay(0,el-FS.VS)}else{fpre();if(performance.now()-st<2500)setTimeout(go,40)}};go();
 for(let i=0;i<6;i++){const b=FS.B0+i*FS.BD;tone(2600,b,.28,"sawtooth",.045,420);noise(b,.22,.09);tone(95,b+.27,.26,"sine",.2,42);noise(b+.27,.12,.16)}
 const t=FS.TF;noise(t,.8,.4);tone(55,t,2.2,"sawtooth",.15,28);tone(37,t,2.2,"square",.05);
 [523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,t+.1+i*.08,.8,"triangle",.08));
 if(sh)for(let i=0;i<8;i++)tone(1800+i*250,t+.3+i*.07,.2,"sine",.06)}

/* ---------- branchement sur render() : remplace l'animation du booster par celle de Frieren ---------- */
const fiRender=render;
render=function(res,fake){
 const F=!SKIP&&TAB=="gacha"&&res&&res.length&&isF(res)&&!isW(res)&&!isM(res);
 const r=fiRender.call(this,res,F?false:fake);
 if(F){try{fiApply(res)}catch(e){console.error(e)}}
 fiTst();return r};
function fiApply(res){
 const ov=document.getElementById("ov");if(!ov)return;
 const pk=ov.querySelector(".pk"),sk=ov.querySelector(".skip");if(!pk)return;
 const sh=res.some(c=>c.sh),D0=sk?parseFloat(sk.style.getPropertyValue("--k"))||0:0,FT=FS.FT;
 stopSnd();ffsfx(sh);const tk=window.MGK;
 pk.insertAdjacentHTML("beforebegin",ffHTML(sh));
 setTimeout(()=>{if(window.MGK!=tk)return;const g=ov.querySelector(".frgf");if(g)g.style.backgroundImage='url("assets/images/frieren-summon-beams.webp")'},(FS.TF-.4)*1000);
 ov.querySelectorAll(":scope > .pk,:scope > .ff,:scope > .sfl,:scope > .sban").forEach(e=>e.remove());
 /* les temps d'origine (D0) sont remplacés par ceux de l'animation de Frieren */
 if(sk)sk.style.setProperty("--k",FT+"s");
 if(res.length==10){
  const sp=ov.querySelector(".spot");if(sp){sp.style.setProperty("--sd",FT+"s");const k=sp.querySelector(".k");if(k)k.style.animationDelay=FT+"s"}
  window.SPT=Date.now()+FT*1000}
 else{ov.querySelectorAll(".grid .k.res").forEach((e,i)=>{e.style.animationDelay=(FT+i*.12)+"s"});
  const bt=ov.querySelector(".bt");if(bt)bt.style.animationDelay=(FT+.5)+"s"}}

/* bouton de test, comme pour Megumin */
window.tstF=function(){if(!ADM())return;sfx("click");FCARD="Frieren";summon(1,0)};
function fiTst(){if(TAB!="gacha")return;const t=document.querySelector(".tst");if(t&&!t.querySelector(".tstf")){const b=document.createElement("button");b.className="tstf";b.textContent="🧪 Frieren";b.setAttribute("onclick","tstF()");t.appendChild(b)}}
fiTst();
})();
