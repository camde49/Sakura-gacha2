/* ===== Intro d'attaque ultime : bande d'énergie, portrait, noms, effets selon la rareté ===== */
/* Couleurs par personnage : [clair, sombre, étincelles]. Les autres prennent la couleur de leur rareté. */
const UTH={"Megumin":["#ff2a1a","#7a0010","#ffb347"],"Aqua":["#29b6ff","#0a3d91","#bff4ff"],"Satou Kazuma":["#2f5bff","#061a6b","#9fd0ff"],"Wiz":["#a24bff","#3a0a8a","#f0c8ff"],"Yunyun":["#ff3fe0","#b3124f","#ffd0f5"],"Darkness":["#ffcf1a","#8a5a00","#fff1a0"],"Wolbach":["#d8d8e0","#050507","#ffffff"],"Vanir":["#7a1fd6","#1a0033","#ff8bff"],"Chris":["#35e0d0","#06504a","#d0fff8"],"Eris":["#ff3a6e","#6a0020","#ffc0d0"],"Dust":["#ffa21a","#6b3a00","#ffe0a0"],"Beldia":["#3ad06a","#07401a","#c8ffd8"],"Mitsurugi":["#7fd7ff","#10405a","#e8f8ff"],"Sena":["#ff9ad0","#6a1a4a","#ffe0f0"],"Keith":["#bfe9ff","#1a3a5a","#ffffff"],"Luna":["#8a9cff","#1a2060","#dfe4ff"],"Grenouille géante":["#5fe07a","#0a4a1a","#d8ffe0"]};
/* Durée (s) selon la rareté N, R, SR, SSR, UR, LR, SEC : de 1,3 s à 3 s */
const UDUR=[1.3,1.5,1.8,2.1,2.4,2.7,3];
function nzf(t0,d,v,ty,f){const a=ac();if(!a||mute)return;const n=Math.max(1,a.sampleRate*d|0),b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*Math.pow(1-i/n,1.4);const s=a.createBufferSource(),g=a.createGain(),q=a.createBiquadFilter();q.type=ty;q.frequency.value=f;g.gain.value=v;s.buffer=b;s.connect(q);q.connect(g);g.connect((a.mg||a.destination));s.start(a.currentTime+t0);reg(s)}
function ultSfx(lv,T){
 nzf(0,.45,.3,"bandpass",900);tone(180,0,.45,"sawtooth",.08,1000);           /* souffle d'arrivée */
 nzf(.1,T*.8,.22,"lowpass",1100);                                              /* rugissement de flammes */
 for(let i=0;i<6+lv*2;i++)nzf(.2+i*(T*.7/(6+lv*2))+(i*.037)%.05,.05,.22,"highpass",3200); /* crépitements */
 tone(85,.28,.4,"sine",.26,38);nzf(.28,.2,.3,"lowpass",600);                    /* impact */
 if(lv>=2){tone(880,.45,.5,"triangle",.07);tone(1320,.55,.45,"triangle",.05)}   /* onde */
 if(lv>=3){nzf(.7,.16,.4,"highpass",2200);tone(1400,.7,.14,"sawtooth",.09,180)} /* foudre */
 if(lv>=4)[262,330,392,523].forEach((f,i)=>tone(f,.6+i*.05,T*.55,"triangle",.05));
 if(lv>=5){tone(48,.4,T*.7,"sawtooth",.14,28);nzf(1.0,.25,.35,"highpass",1800)}
 if(lv>=6)for(let i=0;i<6;i++)tone(2000+i*330,.9+i*.08,.3,"sine",.05);
 tone(300,T-.55,.55,"sawtooth",.07,1900);nzf(T-.3,.35,.32,"highpass",1500)}    /* montée vers la transition */
async function ultIntro(u,mv,u2,u3){
 const b=B;if(!u||!mv)return;
 const tof=x=>UTH[x.n]||[R[x.r]?(R[x.r].p||R[x.r].c):"#ff6fa8","#1a1030","#ffffff"];
 let lv=Math.max(0,RK.indexOf(u.r));if(u2)lv=Math.max(lv,RK.indexOf(u2.r),5);
 if(u3)lv=Math.max(lv,RK.indexOf(u3.r));const T=u2?3:UDUR[Math.min(lv,6)],t1=tof(u),t2=u2?tof(u2):t1,th=u2?[t2[0],t2[1],t1[0]]:t1;
 const artOf=x=>(window.bpFormArt&&bpFormArt(x))||x.artO||(x.side=="p"?acl(x.n,x.sh):(ART[x.n]?(x.sh&&ART[x.n].s?ART[x.n].s:ART[x.n].n):""));   /* artO : nouvelle illustration après une transformation / libération */
 const ic=(x,t,c)=>{const a=artOf(x);return `<div class="uf-ic ${c}" style="--ic:${t[0]}">${a?`<i class="ca ${a}"></i>`:`<i class="em">${x.e||"✨"}</i>`}</div>`};
 const sp=Array.from({length:8+lv*4},(_,i)=>`<i class="ufs" style="--y:${(i*37)%100}%;--d:${((i*.137)%1.1).toFixed(2)}s;--h:${2+(i*3)%4}px;--w:${40+(i*13)%70}px"></i>`).join("");
 const em=lv>=4?Array.from({length:10+lv*2},(_,i)=>`<i class="ufe" style="--x:${(i*53)%100}%;--d:${((i*.11)%1).toFixed(2)}s;--s:${3+(i*2)%5}px"></i>`).join(""):"";
 const rg=lv>=2?Array.from({length:lv>=4?3:2},(_,i)=>`<i class="ufr" style="--d:${(.25+i*.22).toFixed(2)}s"></i>`).join(""):"";
 const bolt=lv>=3?`<svg class="ufb" viewBox="0 0 300 100" preserveAspectRatio="none"><polyline points="0,50 22,28 40,64 66,22 92,58 118,34"/><polyline points="300,50 278,72 260,36 234,78 208,42 182,66"/></svg>`:"";
 const cr=lv>=5?CR.replace('class="cr"','class="ufc"'):"";
 const d=document.createElement("div");d.id="uif";d.className="uif lv"+lv+(u2?" ud":"")+(u3?" ut":"");
 d.setAttribute("style",`--c1:${th[0]};--c2:${th[1]};--c3:${th[2]};--T:${T}s;--sh:${[0,0,2,3,5,7,9][lv]}px`);
 d.innerHTML=`<div class="uf-dim"></div>${lv>=4?'<div class="uf-rays"></div>':""}${lv>=6?'<div class="uf-rb"></div>':""}
 <div class="uf-wrap">${cr}${rg}<div class="uf-rot">
  ${lv>=3?'<div class="uf-thin t1"></div><div class="uf-thin t2"></div>':""}
  <div class="uf-band"><div class="uf-cloud"></div><div class="uf-str"></div><div class="uf-br t"></div><div class="uf-br b"></div><div class="uf-bm t"></div><div class="uf-bm b"></div></div>
  <div class="uf-sp">${sp}</div>${bolt}
  <div class="uf-nm"><b>${u3?[u,u2,u3].map(x=>({"Haruno Sakura (PTS)":"Sakura"}[x.n]||x.n.replace(/\s*\(.*\)/,"").split(" ")[0])).join(" × "):u.n+(u2?" × "+u2.n:"")}</b><small>${u2&&RK.indexOf(u2.r)>RK.indexOf(u.r)?u2.r:u.r}</small></div>
  ${ic(u,t1,u2?"ia":"")}${u2?ic(u2,t2,"ib"):""}${u3?ic(u3,tof(u3),"ic3"):""}
  <div class="uf-sk"><span>${mv.nm}</span></div>
 </div>${em}</div><div class="uf-flash"></div>`;
 document.body.appendChild(d);ultSfx(lv,T);
 await sl(T*1000);d.remove();if(u2)return;
 /* petit éclat lumineux qui fait la transition vers l'animation de l'ultime */
 const f=document.createElement("div");f.id="uflash";f.setAttribute("style",`--c1:${th[0]}`);document.body.appendChild(f);
 f.onanimationend=()=>f.remove();setTimeout(()=>f.remove(),900)}


/* ===== Attaque jointe : intro à 2 personnages → transition → vidéo plein écran → impact ===== */
function duoPre(){try{if(!window.DUOPRE){const v=document.createElement("video");v.preload="auto";v.muted=true;v.src="assets/video/duo_hd.mp4";window.DUOPRE=v}}catch(e){}}
function fsOn(){try{const e=document.documentElement,f=e.requestFullscreen||e.webkitRequestFullscreen;if(f&&!document.fullscreenElement&&!document.webkitFullscreenElement){const p=f.call(e);if(p&&p.catch)p.catch(()=>{});window.DFS=1}}catch(e){}}
function fsOff(){try{if(!window.DFS)return;window.DFS=0;try{screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock()}catch(e){}const x=document.exitFullscreen||document.webkitExitFullscreen;if(x&&(document.fullscreenElement||document.webkitFullscreenElement)){const p=x.call(document);if(p&&p.catch)p.catch(()=>{})}}catch(e){}}
/* Transition : rayons qui convergent, noyau lumineux, flash blanc, éclats — la vidéo démarre sous le flash */
function duoTrans(){const d=document.createElement("div");d.id="dutr";
 d.innerHTML='<i class="dtr"></i><i class="dtc"></i><i class="dtw"></i><i class="dts s1"></i><i class="dts s2"></i><i class="dts s3"></i>';document.body.appendChild(d);
 tone(200,0,.45,"sawtooth",.1,2600);nzf(0,.45,.3,"highpass",1500);tone(70,.42,.55,"sine",.3,34);nzf(.42,.35,.4,"lowpass",900);
 [2093,2637,3136].forEach((f,i)=>tone(f,.45+i*.05,.35,"sine",.05));
 setTimeout(()=>d.remove(),1150)}
/* Impact à la coupure de la vidéo : flash, tremblement de l'écran, ondes de choc, fissures, rayons, débris */
async function duoImpact(){const w=document.getElementById("w"),d=document.createElement("div");d.id="dimp";
 const ry=Array.from({length:18},(_,i)=>`<i class="dpr" style="--a:${i*20+(i%3)*4}deg;--l:${30+(i*17)%50}vmax;--d:${((i%4)*.03).toFixed(2)}s"></i>`).join("");
 const db=Array.from({length:28},(_,i)=>`<i class="dpd" style="--a:${(i*47)%360}deg;--r:${28+(i*23)%72}vmin;--s:${3+(i*5)%9}px;--d:${((i%5)*.04).toFixed(2)}s"></i>`).join("");
 d.innerHTML=`<i class="dvg"></i><i class="dw1"></i><i class="dw2"></i><i class="dw3"></i>${ry}${db}${CR.replace('class="cr"','class="dcr"')}${CR.replace('class="cr"','class="dcr c2"')}<i class="dfl"></i>`;
 document.body.appendChild(d);if(w)w.classList.add("dshake");
 tone(55,0,1.4,"sine",.4,22);nzf(0,.6,.55,"lowpass",700);nzf(0,.18,.6,"highpass",2500);tone(1800,0,.25,"sawtooth",.1,200);tone(48,.15,1.1,"sawtooth",.12,26);
 [.1,.22,.35,.5,.7].forEach(t=>nzf(t,.07,.25,"highpass",3500));
 await sl(1500);d.remove();if(w)w.classList.remove("dshake")}
async function duoSeq(u){const b=B,pr=duoPair(u);
 try{
  if(pr){await ultIntro(pr.y,{nm:"Attaque jointe"},pr.m);if(B!==b)return;duoTrans();await sl(480);if(B!==b)return}
  await duoVideo();if(B!==b)return;
  duoAct(u);rb();await duoImpact()
 }finally{fsOff();const x=document.getElementById("dutr");if(x&&B!==b)x.remove()}}
