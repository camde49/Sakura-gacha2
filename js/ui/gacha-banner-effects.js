/* Animations et rendu des bannières Wolbach/Megumin — dépend des fondations et de l'audio. */
const TM=(fk,sh)=>fk?2.6:sh?4.5:3.3;
const WT=7,isW=r=>!!(r&&r.some(c=>c.n=="Wolbach"));
function wolHTML(sh){
 const sl=Array.from({length:6},(_,i)=>`<i class="wsl" style="--y:${8+i*11}%;--h:${5+(i*3)%9}px;--r:${(i%2?1:-1)*(8+i*5)}deg;--d:${1.2+i*.33}s"></i>`).join(""),
 pt=Array.from({length:18},(_,i)=>`<i class="wp${i%4==3?" sh2":""}" style="--x:${(i*37)%100}%;--s:${4+(i*5)%9}px;--d:${(i*.41)%4}s;--t:${2.6+(i*.37)%2}s;--dx:${((i*53)%80)-40}px"></i>`).join(""),
 ru=Array.from({length:12},(_,i)=>`<rect x="98" y="9" width="4" height="9" transform="rotate(${i*30} 100 100)"/>`).join(""),
 win=[[44,64],[113,76],[153,80],[243,70],[283,80],[363,68]].map((w,i)=>`<i class="ww" style="--d:${i*.37}s;left:${(w[0]/4).toFixed(2)}%;top:${(w[1]/1.2).toFixed(2)}%"></i>`).join("");
 return `<div class="wol" style="--W:${WT}s"><div class="wi"><div class="wbg"></div><div class="wmoon"></div>
 <svg class="wcas" viewBox="0 0 400 120" preserveAspectRatio="none"><path d="M0,120 L0,80 L12,80 L12,50 L18,20 L24,50 L24,70 L40,70 L40,40 L46,0 L52,40 L52,75 L70,75 L70,60 L76,60 L76,90 L110,90 L110,55 L116,30 L122,55 L122,85 L150,85 L150,65 L156,35 L162,65 L162,95 L200,95 L200,70 L206,45 L212,70 L212,90 L240,90 L240,50 L246,10 L252,50 L252,80 L280,80 L280,60 L286,40 L292,60 L292,95 L320,95 L320,70 L326,50 L332,70 L332,85 L360,85 L360,55 L366,25 L372,55 L372,80 L400,80 L400,120 Z" fill="#0d0118" stroke="#9b30ff" stroke-width="1"/></svg><div class="wwr">${win}</div>
 <div class="wcw"><div class="wc2"><svg viewBox="0 0 200 200" fill="none" stroke="#e07bff" stroke-width="1.4"><circle cx="100" cy="100" r="96" stroke-width="2"/><circle cx="100" cy="100" r="88" stroke-dasharray="2 4"/><circle cx="100" cy="100" r="70"/><circle cx="100" cy="100" r="34"/><polygon points="100,22 167.5,139 32.5,139"/><polygon points="100,178 32.5,61 167.5,61"/><g fill="#f0a8ff" stroke="none">${ru}</g></svg></div></div>
 ${sl}${pt}<div class="wban"><small>◆ CARTE SECRÈTE ◆</small><b>WOLBACH</b>${sh?"<small>✨ SHINY ✨</small>":""}</div></div>
 <div class="wrg"></div><div class="wfl"></div></div>`}
function wsfx(sh){const W=WT,t=W-1.2;
 tone(46,0,W-.8,"sawtooth",.07,92);tone(69,.4,W-1.2,"sine",.08,138);noise(.4,2.2,.05);
 [1.1,2,2.8,3.4,3.9,4.3,4.65,4.95,5.2].forEach(x=>{tone(75,x,.22,"sine",.22,38);tone(75,x+.17,.2,"sine",.16,38)});
 tone(180,1.5,W-2.8,"sawtooth",.035,1400);tone(660,2.2,.5,"triangle",.03,330);
 noise(t,.9,.45);tone(55,t,2.6,"sawtooth",.15,28);tone(37,t,2.6,"square",.05);
 [294,349,440,587].forEach((f,i)=>tone(f,t+.05+i*.06,1.8,"sawtooth",.035));
 tone(2637,t+.35,1.8,"sine",.08);tone(3136,t+.55,1.8,"sine",.06);tone(3951,t+.75,1.6,"sine",.04);
 if(sh)for(let i=0;i<8;i++)tone(2000+i*280,t+.4+i*.07,.2,"sine",.05)}

const MT=4.6,isM=r=>!!(r&&r.some(c=>c.n=="Megumin")),MGA=window.MEGUMIN_AUDIO;
let MGB=null,MGD=0;
function mpre(){const a=ac();if(!a||MGD)return;MGD=1;try{const s=atob(MGA.split(",")[1]),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);a.decodeAudioData(u.buffer,b=>{MGB=b},()=>{MGD=0})}catch(e){MGD=0}}
document.addEventListener("pointerdown",mpre,{once:true});
function mplay(wait,off){const a=ac();if(!a||mute||!MGB)return;if(off>=MGB.duration)return;const s=a.createBufferSource(),g=a.createGain();g.gain.value=.95*VOLV;s.buffer=MGB;s.connect(g);g.connect((a.mg||a.destination));s.start(a.currentTime+wait,off);reg(s)}
function msfx(sh){
 window.MGK=(window.MGK||0)+1;const k=window.MGK,st=performance.now();
 tone(70,0,1.3,"sawtooth",.07,150);tone(120,.3,1,"sine",.05,420);[.5,.8,1.05].forEach(x=>tone(60,x,.2,"sine",.2,40));
 const go=()=>{if(window.MGK!=k)return;if(MGB){const el=(performance.now()-st)/1000;if(el<1.3)mplay(1.3-el,0);else mplay(0,el-1.3)}else{mpre();if(performance.now()-st<2500)setTimeout(go,40)}};go();
 tone(110,3.7,.3,"sawtooth",.1,600);
 const t=3.9;noise(t,.7,.4);tone(55,t,2,"sawtooth",.15,28);tone(37,t,2,"square",.05);
 [523,659,784,1047,1319,1568].forEach((f,i)=>tone(f,t+.1+i*.08,.6,"triangle",.09));
 if(sh)for(let i=0;i<8;i++)tone(1800+i*250,t+.3+i*.07,.2,"sine",.06)}
function megHTML(sh){
 const b=BN[BST],K=[.9,.72,.58,.5,.58,.72,1],Y=[-.6,-.445,-.31,-.195,-.083,.07,.32],SP=[5,4,3.2,2.6,3.2,4,5.5];
 const P=(a,r)=>{const t=a*Math.PI/180;return(100+r*Math.cos(t)).toFixed(1)+" "+(100+r*Math.sin(t)).toFixed(1)};
 const blades=Array.from({length:10},(_,i)=>{const a=i*36;return `<path d="M100 100 Q${P(a-28,52)} ${P(a,88)} A88 88 0 0 1 ${P(a+36,88)} Q${P(a+8,52)} 100 100Z" fill="#b8140a" fill-opacity=".55" stroke="#ffb02e" stroke-width="1.6"/>`}).join("");
 const spokes=Array.from({length:12},(_,i)=>`<line x1="${P(i*30,40).split(" ")[0]}" y1="${P(i*30,40).split(" ")[1]}" x2="${P(i*30,86).split(" ")[0]}" y2="${P(i*30,86).split(" ")[1]}" stroke="#ffd23a" stroke-width="1.6"/>`).join("");
 const disc=i=>`<svg viewBox="0 0 200 200" fill="none"><circle cx="100" cy="100" r="95" stroke="#ff6a1a" stroke-opacity=".28" stroke-width="11"/><circle cx="100" cy="100" r="95" stroke="#ffd96a" stroke-width="2.4"/><circle cx="100" cy="100" r="90" fill="#8a0c06" fill-opacity=".35" stroke="#ff7a1a" stroke-width="1.6"/>${i==0||i==6?blades:`<circle cx="100" cy="100" r="62" stroke="#ffb02e" stroke-width="2"/>${spokes}`}<circle cx="100" cy="100" r="34" stroke="#ffcf4a" stroke-width="2.2"/><circle cx="100" cy="100" r="14" fill="#ffd96a" fill-opacity=".55"/></svg>`;
 const ds=K.map((k,i)=>`<div class="mdw" style="--k:${k};--y:${Y[i]};--t:${(1.5+(6-i)*.24).toFixed(2)}s;--sp:${SP[i]}s;--dr:${i%2?"reverse":"normal"}">${disc(i)}</div>`).join("");
 const sp=Array.from({length:12},(_,i)=>`<i class="sq" style="--x:${(i*37%120)-60}px;--d:${(i*.23)%1.6}s;--s:${5+(i*5)%8}px"></i>`).join("");
 return `<div class="mgw"><div class="mgbg"></div><div class="mgbm"></div>${ds}
 <div class="pk mgp${b.pk?" tall":""}" style="--rc:#ff5a1a;--o:3.9s"><div class="au"></div>${sp}<div class="pb${b.pk?" pimg "+b.pk:""}"${b.pk?"":` style="background:linear-gradient(160deg,${b.c[0]},${b.c[1]})"`}>${b.pk?"":b.e}</div><div class="pt${b.pk?" pimg "+b.pk:""}"></div><div class="bm"></div><div class="rg"></div></div>
 <div class="mgf"></div>${sh?`<div class="sban" style="--bd:2.2s;--so:3.8s"><b>✨ SHINY ✨</b></div>`:""}</div>`}
