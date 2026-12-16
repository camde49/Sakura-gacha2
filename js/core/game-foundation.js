
const R={N:{c:"#9aa3b2",w:54.4},R:{c:"#4da3ff",w:30},SR:{c:"#c36bff",w:11},SSR:{c:"#ffcf4a",w:3},UR:{c:"#ff5ad1",w:1},LR:{c:"#6b6b78",p:"#b3122b",w:.5},SEC:{c:"#fff",p:"#fff",w:.1},Special:{c:"#2ff3e0",p:"#ff5ad1",w:0}};
const POOL=[
{n:"Luna",k:"Chibi Ninja",e:"📋",r:"N",a:1,h:2,kit:1},{n:"Sena",e:"⚖️",r:"N",a:1,h:3,kit:1},
{n:"Keith",e:"⚔️",r:"N",a:2,h:1,kit:1},{n:"Grenouille géante",e:"🐸",r:"N",a:2,h:2,kit:1},
{n:"Yunyun",e:"⚡",r:"SR",a:3,h:3,kit:1},{n:"Mitsurugi",e:"🗡️",r:"R",a:1,h:6,kit:1},{n:"Beldia",e:"🏇",r:"R",a:3,h:2,kit:1},
{n:"Dust",e:"🍺",r:"R",a:4,h:3,kit:1},{n:"Chris",e:"🥷",r:"SR",a:4,h:5,kit:1},{n:"Eris",e:"🪙",r:"SR",a:5,h:4,kit:1},
{n:"Vanir",e:"🎭",r:"SSR",a:6,h:6,kit:1},{n:"Darkness",e:"🛡️",r:"SSR",a:7,h:5,kit:1},{n:"Wiz",e:"💀",r:"SSR",a:5,h:8,kit:1},
{n:"Aqua",e:"💧",r:"UR",a:8,h:8,kit:1},{n:"Satou Kazuma",e:"🏹",r:"UR",a:9,h:7,kit:1},
{n:"Megumin",e:"💥",r:"LR",a:10,h:10,kit:1},{n:"Wolbach",e:"🌑",r:"SEC",a:12,h:12,kit:1}];
const ALT={"Luna":"🌑","Sena":"💜","Keith":"❄️","Grenouille géante":"🪷","Yunyun":"🎎","Mitsurugi":"⚡","Beldia":"🌑","Dust":"🔮","Chris":"🦅","Eris":"👺","Vanir":"🐲","Darkness":"🌺","Wiz":"🌕","Aqua":"💫","Satou Kazuma":"🪐","Megumin":"🖤","Wolbach":"🔴","Scharf":"💠","Ehre":"💎","Richter":"🔶","Laufen":"🌸","Kanne":"🍃","Lawine":"❄️","Methode":"🔴","Land":"📚","Wirbel":"💠","Denken":"🔮","Genau":"🪽","Sense":"🍵","Edel":"🌸","Fern":"🌙","Ubel":"🦋","Frieren":"🌙"};
let D=1.35,mute=false,AC,FORCE=null,FSH=0,FAKEF=0,TAB="gacha",FIL="all",SEL=null,PICK=null,BST=0,B=null;
try{mute=localStorage.getItem("sg-mute")=="1"}catch(e){}
const RK=Object.keys(R);
/* Volume des gros sons « vidéo » (attaque jointe, animations de Megumin / Frieren) : 0.4 = 40 % de leur volume d’origine, multiplié par le curseur Effets. Pour les baisser/monter : change VOLV. */
const VOLV=.4;
let FXV=1;try{const x=parseFloat(localStorage.getItem("sg-fx"));if(x>=0&&x<=1)FXV=x}catch(e){}
function ac(){if(!AC){try{AC=new(window.AudioContext||window.webkitAudioContext)();AC.mg=AC.createGain();AC.mg.gain.value=FXV;AC.mg.connect(AC.destination)}catch(e){}}if(AC&&AC.state=="suspended")AC.resume();return AC}
const SRC=new Set();function reg(n){SRC.add(n);n.onended=()=>SRC.delete(n)}
function stopSnd(){SRC.forEach(n=>{try{n.onended=null;n.stop()}catch(e){}});SRC.clear()}
function tone(f,t0,d,ty,v,f2){const a=ac();if(!a||mute)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+t0;o.type=ty||"sine";o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect((a.mg||a.destination));o.start(t);o.stop(t+d);reg(o)}
function noise(t0,d,v){const a=ac();if(!a||mute)return;const n=Math.max(1,a.sampleRate*d|0),b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n);const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();f.type="highpass";f.frequency.value=1500;g.gain.value=v;s.buffer=b;s.connect(f);f.connect(g);g.connect((a.mg||a.destination));s.start(a.currentTime+t0);reg(s)}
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
let SKIP=0,LASTR=[];
function skp(){stopSnd();window.MGK=0;sfx("click");SKIP=1;render(LASTR[0],LASTR[1]);SKIP=0}
function packHTML(fake,best,sh){
 const b=BN[BST],o=fake?0:sh?3.2:2,bd=fake?1.1:1.6,so=fake?2:o+.9,
 sp=Array.from({length:12},(_,i)=>`<i class="sq" style="--x:${(i*37%120)-60}px;--d:${(i*.23)%1.6}s;--s:${6+(i*5)%9}px;--h:${i*30}"></i>`).join("");
 return `<div class="pk${fake?" fk":" slow"}${sh?" shn":""}${b.pk?" tall":""}" style="--rc:${fake?R.SR.c:(R[best].p||R[best].c)};--o:${o}s"><div class="au"></div>${sp}<div class="pb${b.pk?" pimg "+b.pk:""}"${b.pk?"":` style="background:linear-gradient(160deg,${b.c[0]},${b.c[1]})"`}>${b.pk?"":b.e}</div><div class="pt${b.pk?" pimg "+b.pk:""}"></div><div class="bm"></div><div class="rg"></div>${fake?CR:""}</div>${fake?'<div class="ff"></div>':""}${sh?`<div class="sfl" style="--bd:${bd}s"></div><div class="sban" style="--bd:${bd}s;--so:${so}s"><b>✨ SHINY ✨</b><small>Une carte brillante se cache dans ce paquet…</small></div>`:""}`}
function pityHTML(){
 const p=S.pity[BST]||0,u=S.ur[BST]||0,rows=[["🌟","SSR+ garanti",p,50,"#ffcf4a",50-p,5],["💎","UR garantie",u,200,"#ff5ad1",200-u,20]];
 return `<div class="pty"><div class="pth">🎯 Garanties · ${BN[BST].n}</div>${rows.map(r=>`<div class="ptr${r[5]<=r[6]?" hot":""}" style="--c:${r[4]}"><span class="pi">${r[0]}</span><div class="pm"><div class="pl"><span>${r[1]}</span><span>dans <b>${r[5]}</b>${r[3]==50?" max":""}</span></div><div class="pbar"><i style="width:${Math.min(100,r[2]/r[3]*100)}%"></i></div></div></div>`).join("")}<div class="pchips"><span>🎁 x10 = au moins 1 SR</span><span>🎰 10 % d’UR sur la garantie SSR+</span></div></div>`}
function sfx(k,fk,sh){
 if(k=="click")return tone(700,0,.07,"square",.05);
 if(k=="no")return tone(160,0,.2,"sawtooth",.1,100);
 if(k=="hit"){noise(0,.12,.3);return tone(180,0,.12,"square",.1,60)}
 if(k=="ult"){noise(0,.4,.3);return tone(110,0,.5,"sawtooth",.12,440)}
 if(k=="win"){[523,659,784,1047].forEach((f,i)=>tone(f,i*.12,.3,"triangle",.1));return}
 if(k=="lose")return tone(300,0,.8,"sawtooth",.1,80);
 const t=TM(fk,sh),o=t-1.3,n=[1,2,3,5,7,7,7][RK.indexOf(k)],sc=[523,659,784,1047,1319,1568,2093];
 tone(70,0,.9,"sawtooth",.07,140);
 if(fk){tone(500,.3,.6,"sine",.08,900);noise(1.3,.06,.25);noise(1.4,.06,.3);noise(1.5,.08,.35);tone(2400,1.3,.3,"triangle",.04,800);noise(2,.5,.4)}
 else{for(let i=1;i<7;i++){tone(90+i*28,o*i/7,.35,"sawtooth",.03+i*.008,160+i*45);noise(o*i/7+.1,.1,.05+i*.02)}noise(o,.6,.25);tone(400,o,.6,"sine",.06,1600);if(sh)for(let i=0;i<8;i++)tone(1800+i*250,1.6+i*.07,.2,"sine",.06)}
 for(let i=0;i<n;i++)tone(sc[i],t+i*.08,.5,"triangle",.1);
 if(n>=5)tone(262,t,1.2,"sawtooth",.04);
 if(n>=7)tone(sc[6],t+.6,1.2,"sine",.1);
 if(k=="LR"){tone(55,t,2,"sawtooth",.12);tone(82,t,2,"square",.04)}
 if(k=="SEC"){tone(2637,t+.5,1.6,"sine",.08);tone(3136,t+.7,1.6,"sine",.06)}
 if(sh)for(let i=0;i<6;i++)tone(2000+i*300,t+.3+i*.06,.15,"sine",.05)}
function vm(){sfx("click");const mu=Math.round((window.MUV?MUV():.5)*100),fx=Math.round(FXV*100);
 box().innerHTML=`<div class="mb pm"><h2>🔊 Son</h2><label class="vr"><span>🎵 Musique <b id="v-mu">${mu}%</b></span><input type="range" min="0" max="100" value="${mu}" oninput="vs('mu',this.value)"></label><label class="vr"><span>🔔 Effets <b id="v-fx">${fx}%</b></span><input type="range" min="0" max="100" value="${fx}" oninput="vs('fx',this.value)" onchange="sfx('click')"></label><div class="fl"><button onclick="mt();vm()">${mute?"🔇 Réactiver le son":"🔊 Tout couper"}</button><button onclick="cm2()">Fermer</button></div></div>`}
function vs(k,v){v=Math.max(0,Math.min(1,(+v||0)/100));const e=document.getElementById("v-"+k);if(e)e.textContent=Math.round(v*100)+"%";
 if(k=="fx"){FXV=v;try{localStorage.setItem("sg-fx",v)}catch(e){}if(AC&&AC.mg)AC.mg.gain.value=v;const d=document.querySelector("#duov video");if(d)d.volume=v*VOLV}
 else if(window.setMUV)setMUV(v)}
function mt(){mute=!mute;try{localStorage.setItem("sg-mute",mute?"1":"0")}catch(e){}if(!mute)sfx("click");render()}
const CR='<svg class="cr" viewBox="0 0 130 180"><polyline points="65,0 60,40 72,70 58,110 68,150 64,180"/><polyline points="60,40 30,60 10,90"/><polyline points="72,70 105,85 125,120"/><polyline points="58,110 35,135 20,170"/></svg>';
const BN=[{n:"Konosuba",e:"🌸",i:"bimg0",pk:"bimgP",c:["#ff8ac0","#7b5cff"]},{n:"Frieren : examen des mages de première classe",e:"🔥",i:"bimg1",pk:"bimg1P",c:["#ff9a3c","#c1121f"]},{n:"Solo leveling : Île de Jeju",e:"🌊",i:"bimg2",pk:"bimg2P",c:["#8a5cff","#e0243c"]}];
[[1,"N","Scharf","🥼",1,2,"✨"],[1,"N","Ehre","🪨",1,3,"✨"],[1,"N","Richter","🎩",2,1,"✨"],[1,"N","Laufen","🥢",2,2,"✨"],
[1,"R","Kanne","🌿",3,3,"✨"],[1,"R","Lawine","💙",1,6,"✨"],[1,"R","Methode","🩸",3,2,"✨"],
[1,"SR","Land","🧐",4,3,"✨"],[1,"SR","Wirbel","🧊",4,5,"✨"],[1,"SR","Denken","🧙",5,4,"✨"],
[1,"SSR","Genau","🗡️",6,6,"✨"],[1,"SSR","Sense","📖",7,5,"✨"],[1,"SSR","Edel","🌷",5,8,"✨"],
[1,"UR","Fern","🔮",8,8,"✨"],[1,"UR","Ubel","🔱",9,7,"✨"],[1,"LR","Frieren","🧝",10,10,"✨"],[1,"SEC","Serie","🕯️",12,12,"🔆"],
[2,"N","Mari Ishida","🐟",1,2,"🎏"],[2,"N","Minoru Hoshino","🐙",1,3,"🦑"],[2,"N","Atsushi Kumamoto","🦀",2,1,"🦞"],[2,"N","Hanekawa","🧜",2,2,"🐚"],
[2,"R","Ippei Izawa","🪝",3,3,"🎣"],[2,"R","Kei","🐢",1,6,"🏝️"],[2,"R","Akari Shimizu","🦈",3,2,"🌊"],
[2,"SR","Kenzo Tanaka","⛵",4,3,"👻"],[2,"SR","Tatsumi Fushijima","🌊",4,5,"🌀"],[2,"SR","Min Byung-Gyu","🐳",5,4,"🐬"],
[2,"SSR","Ma Dongwook","🐋",6,6,"💧"],[2,"SSR","Choi Jong-in","🧊",7,5,"❄️"],[2,"SSR","Baek Yoonho","🐠",5,8,"💎"],
[2,"UR","Cha Hae-In","🔱",8,8,"⚡"],[2,"UR","Goto Ryuji","🐚",9,7,"🌌"],[2,"LR","Sung Jin Woo","⚫",10,10,"🌑"],[2,"SEC","Beru","🤍",12,12,"💠"]
].forEach(([b,r,n,e,a,h,s])=>POOL.push({n,e,r,a,h,b,s}));
const VB={p:[["Frappe","Taillade","Charge"],["Lame","Griffe","Assaut"],["Tempête","Fracas","Cataclysme"]],s:[["Éclat","Souffle","Onde"],["Vague","Rayon","Nova"],["Déluge","Aurore","Apocalypse"]]};
const PS={arm:["Armure","−15 % dégâts physiques reçus"],voi:["Voile","−15 % dégâts spéciaux reçus"],rag:["Rage","+30 % de dégâts sous 50 % PV"],vam:["Vampirisme","soigne 20 % des dégâts infligés"],eps:["Épines","renvoie 10 % des dégâts physiques reçus"],cel:["Célérité","vitesse ×1,3"],cha:["Surcharge","l’ultime se charge 50 % plus vite"],reg:["Régénération","+6 % PV max par tour"],ten:["Ténacité","survit une fois à un coup mortel"],bru:["Force brute","attaque 1 +40 % mais 1 tour de pause après usage"],ven:["Vengeance","+30 de charge quand un allié tombe"]};
const PK=Object.keys(PS);
PS.emp=["Employé dévoué","La défense spéciale de tous les alliés augmente de 5 %"];
const KITS={"Luna":{mh:75,atk:35,spa:65,def:45,sdf:75,spd:50,ps:["emp"],mv:[
 {k:0,t:"s",nm:"Éclat magique",pw:60,vfx:"luna",pre:1,ds:"Inflige 100 % de l’attaque spéciale"},
 {k:1,t:"s",nm:"Bénédiction mineure",cd:2,sup:1,sh:20,ds:"Donne un bouclier de 20 % des PV max de la cible à un allié"},
 {k:2,t:"s",nm:"Protection de guilde",sup:1,sh:25,sb:20,ds:"Donne un bouclier de 25 % des PV max de la cible à un allié et augmente sa défense spéciale de 20 % pendant 2 tours"}]}};
PS.aut=["Autorité judiciaire","Inflige 10 % de dégâts en plus à un ennemi affecté par un malus (ralentissement, immobilisation, défense réduite)"];
PS.exp=["Expérience d’aventurier","Gagne 5 % d’attaque après chaque attaque (max 3 fois)"];
PS.mit=["Aura du héros","+10 % d’attaque contre un boss ; donne 10 % de chances de coup critique à toute son équipe (lui compris)"];
KITS["Mitsurugi"]={mh:75,atk:85,spa:25,def:65,sdf:45,spd:75,ps:["mit"],mv:[
 {k:0,t:"p",nm:"Tranche Runique",vfx:"mslash",pre:1,pw:66,ds:"Inflige 110 % de l’attaque"},
 {k:1,t:"p",nm:"Rune of saber",vfx:"mrune",pre:1,pw:102,cd:2,crit:.2,ds:"Inflige 170 % de l’attaque avec 20 % de chances de coup critique (×2 dégâts)"},
 {k:2,t:"p",nm:"Lame du héros",vfx:"mhero",pre:1,pw:156,pen:.2,ds:"Inflige 260 % de l’attaque en ignorant 20 % de la défense"}]};
PS.gbo=["Grande bouche","Plus ses PV sont bas, plus son attaque augmente (jusqu’à +25 % à 0 PV)"];
PS.cim=["Corps immortel","Insensible au poison et soigne 5 % de ses PV max à chaque tour"];
KITS["Dust"]={mh:85,atk:80,spa:20,def:60,sdf:35,spd:55,ps:["gbo"],mv:[
 {k:0,t:"p",nm:"Coup brutal",vfx:"dpunch",pre:1,pw:66,ds:"Inflige 110 % de l’attaque"},
 {k:1,t:"p",nm:"Charge sauvage",vfx:"dcharge",pre:1,pw:96,cd:2,sd:1,ds:"Inflige 160 % de l’attaque mais réduit sa défense de 10 % pendant 1 tour (jusqu’à son prochain tour)"},
 {k:2,t:"p",nm:"Tempête de bagarreur",vfx:"dbarr",pre:1,pw:54,hits:3,ds:"Inflige 3 coups de 90 % de l’attaque"}]};
KITS["Beldia"]={mh:90,atk:85,spa:45,def:75,sdf:55,spd:40,ps:["cim"],mv:[
 {k:0,t:"p",nm:"Entaille funeste",vfx:"bslash",pre:1,pw:66,ds:"Inflige 110 % de l’attaque"},
 {k:1,t:"p",nm:"Herald death",vfx:"bcurse",pre:1,pw:78,cd:2,cu:1,ds:"Inflige 130 % de l’attaque et maudit la cible pendant 2 tours : −20 % sur sa statistique la plus haute"},
 {k:2,t:"p",nm:"Armée de mort-vivants",vfx:"bundead",pre:1,pw:48,kn:1,ds:"Invoque 2 chevaliers morts-vivants qui frappent chacun pour 80 % de l’attaque (le 1er la cible, le 2e un ennemi au hasard)"}]};
PS.esq=["Esquive","20 % de chances d’esquiver une attaque"];
PS.for=["Déesse de la fortune","La première fois qu’un allié passe sous 20 % de PV, il est soigné de 15 % de ses PV max"];
KITS["Chris"]={mh:70,atk:65,spa:35,def:45,sdf:50,spd:100,ps:["esq"],mv:[
 {k:0,t:"p",nm:"Dague rapide",vfx:"cdag",pre:1,pw:54,h2:.5,ds:"Inflige 90 % de l’attaque, avec 50 % de chances de frapper 2 fois"},
 {k:1,t:"p",nm:"Steal",vfx:"csteal",pre:1,pw:60,cd:2,st:1,ds:"Vole un bonus aléatoire à l’ennemi (s’il n’en a aucun, vole 10 % d’une stat aléatoire) et inflige 100 % de l’attaque"},
 {k:2,t:"p",nm:"Vol parfait",vfx:"cperfect",pre:1,pw:132,st:2,ds:"Inflige 220 % de l’attaque à 1 ennemi et vole 5 % de la stat la plus basse de tous les adversaires"}]};
KITS["Eris"]={mh:80,atk:45,spa:80,def:50,sdf:90,spd:80,ps:["for"],mv:[
 {k:0,t:"s",nm:"Lumière divine",vfx:"elight",pre:1,pw:57,ds:"Inflige 95 % de l’attaque spéciale"},
 {k:1,t:"s",nm:"Bénédiction d’Eris",vfx:"eheal",pre:1,cd:2,sup:1,heal:30,spb:15,ds:"Soigne un allié de 30 % de ses PV max et augmente sa vitesse de 15 % pendant 2 tours"},
 {k:2,t:"s",nm:"Miracle divin",vfx:"emir",pre:1,sup:1,rez:40,ds:"Ressuscite un allié avec 40 % de ses PV max (1 seule fois par combat)"}]};
/* ===== Aqua ===== */
const DEMS=new Set(["Vanir","Wiz","Beldia","Capitaine Fantôme","Requin Spectral"]);
const GODS=new Set(["Aqua","Eris","Wolbach","Poséidon Éternel","Déesse des Abysses"]);
const isDM=u=>DEMS.has(u.n),isGod=u=>GODS.has(u.n),isKS=u=>{const c=POOL.find(q=>q.n==u.n);return !(c&&c.b>0)};
PS.aqp=["Bénédiction d’Aqua","Chaque tour, soigne l’allié ayant le moins de PV de 10 % de ses PV max. Si cet allié vient du booster Konosuba ou est un dieu / une déesse : 25 % de soin et +5 % de vitesse (max 3 fois)"];
KITS["Aqua"]={mh:95,atk:75,spa:100,def:65,sdf:100,spd:80,ps:["aqp"],mv:[
 {k:0,t:"p",nm:"God blow",pw:72,vfx:"agod",pre:1,ds:"Inflige 120 % de l’attaque"},
 {k:1,t:"s",nm:"Sacred water",cd:2,sup:1,all:1,dgb:25,vfx:"asac",pre:1,ds:"Augmente de 25 % les dégâts et dégâts spéciaux de tous les alliés pendant 2 tours"},
 {k:2,t:"p",nm:"God requiem",pw:210,dm:[210,90],vfx:"areq",pre:1,ds:"Inflige 350 % de l’attaque à 1 ennemi démon ou mort-vivant (150 % si ce n’est pas le cas)"}]};
PS.kzd=["Chance du voleur","15 % d’esquive. +30 % d’esquive quand il attire une attaque sur lui"];
PS.kzm=["Duo d’aventuriers","Si Megumin est dans l’équipe : vitesse +25 %. Quand elle vient de faire son ultime : son immobilisation est divisée par 2 et il attire la première attaque qui la vise"];
PS.kzs=["Esprit d’équipe","Darkness dans l’équipe : défense et défense spéciale +25 %. Aqua dans l’équipe : toutes ses stats +20 %"];
PS.kzf=["Opportuniste","Quand un allié réalise son ultime, il enchaîne aussitôt avec son attaque de base sur le même ennemi (ou un ennemi automatique s’il est mort), quelle que soit sa vitesse"];
PS.kzr=["Dernière chance","1 fois par combat, avec au moins 2 alliés du booster Konosuba, revient à la vie avec 30 % de ses PV à sa mort"];
KITS["Satou Kazuma"]={mh:85,atk:75,spa:75,def:65,sdf:70,spd:95,ps:["kzd","kzm","kzs","kzf","kzr"],mv:[
 {k:0,t:"p",nm:"Tir à l’arc",pw:72,ib:.5,vfx:"kzarrow",pre:1,ds:"Inflige 120 % de l’attaque, avec +50 % de dégâts si l’ennemi est immobilisé"},
 {k:1,t:"s",nm:"Steal",pw:48,cd:2,stl:20,vfx:"kzsteal",pre:1,ds:"Inflige 80 % de l’attaque spéciale et vole 20 % de toutes les stats de l’adversaire pendant 2 tours"},
 {k:2,t:"s",nm:"Stratège",sup:1,ex:1,ug:30,ugb:50,ugs:["Megumin","Darkness","Aqua"],ds:"Augmente de 30 % la jauge d’ultime d’un allié (50 % si c’est Megumin, Darkness ou Aqua)"}]};
function dgc(d){return(has(d,"esq")?.2:0)+(has(d,"kzd")?.15+(d.atr?.3:0):0)}
function kzInit(b){for(const A of[b.P,b.E])for(const u of A){if(!has(u,"kzm")&&!has(u,"kzs"))continue;const al=n=>A.some(z=>z!==u&&z.n==n),up=(q,f)=>{u[q]=Math.round(u[q]*f)};
 if(al("Megumin")){up("spd",1.25);(u.pb=u.pb||[]).push("🏹 Duo d’aventuriers : vitesse +25 % (Megumin dans l’équipe)");b.log.push(`🏹 ${u.n} : Megumin est dans l’équipe (vitesse +25 %)`)}
 if(al("Darkness")){up("def",1.25);up("sdf",1.25);(u.pb=u.pb||[]).push("🏹 Esprit d’équipe : défense et défense spé +25 % (Darkness dans l’équipe)");b.log.push(`🏹 ${u.n} : Darkness est dans l’équipe (défenses +25 %)`)}
 if(al("Aqua")){["mh","atk","spa","def","sdf","spd"].forEach(q=>up(q,1.2));u.hp=u.mh;u.need=Math.round(u.mh*(u.ndr||.8));(u.pb=u.pb||[]).push("🏹 Esprit d’équipe : toutes les stats +20 % (Aqua dans l’équipe)");b.log.push(`🏹 ${u.n} : Aqua est dans l’équipe (toutes les stats +20 %)`)}}}
function kzSteal(u,x,pc){const d={};SK.forEach(q=>{d[q]=Math.max(1,Math.round(x[q]*pc/100));x[q]-=d[q];u[q]+=d[q]});(B.stq=B.stq||[]).push({u,x,d,t:2});return `vole ${pc} % des stats de ${x.n} (2 tours)`}
function kzTick(){const b=B;(b.stq||[]).forEach(e=>{e.t--;if(e.t<=0){SK.forEach(q=>{e.x[q]+=e.d[q];e.u[q]-=e.d[q]});b.log.push(`⏳ le butin de ${e.u.n} sur ${e.x.n} se dissipe`)}});b.stq=(b.stq||[]).filter(e=>e.t>0);
 [...b.P,...b.E].forEach(z=>{if(z.pull>0){const m=(z.side=="p"?b.P:b.E).find(y=>y.n=="Megumin");if(!m||!(m.imm>0))z.pull=0}})}
function kzQ(u,k,t){if(k!=2)return;const kz=(u.side=="p"?B.P:B.E).find(z=>z!==u&&z.hp>0&&has(z,"kzf")&&!(z.imm>0));if(kz)(B.fq=B.fq||[]).push({kz,t})}
async function kzChain(){const b=B;while(b&&b.fq&&b.fq.length&&!b.over&&B===b){const{kz,t}=b.fq.shift();if(kz.hp<=0||kz.imm>0)continue;
  const E=kz.side=="p"?b.E:b.P;let tg=t&&t.hp>0?t:null;if(!tg){const l=E.filter(x=>x.hp>0);if(!l.length)break;tg=l.reduce((m,x)=>x.hp<m.hp?x:m)}
  await sl(700);if(B!==b||b.over)return;b.log.push(`${kz.e} ${kz.n} enchaîne après l’ultime !`);rb();doAct(kz,0,tg);const po=await castAnim();if(B!==b)return;rb();po&&po();await sl(500)}
 if(b)b.fq=[]}
function aquaPas(u){const AL=(u.side=="p"?B.P:B.E).filter(x=>x.hp>0);if(!AL.length)return;const t=AL.reduce((m,x)=>x.hp<m.hp?x:m);
 const sp=isKS(t)||isGod(t),h=Math.min(t.mh-t.hp,Math.round(t.mh*(sp?.25:.1)));t.hp+=h;let ex="";
 if(sp){if((t.sps||0)<3){t.sps=(t.sps||0)+1;ex=` · ⚡ vitesse +5 % (${t.sps}/3)`}else if(h>0)ex=" · ⚡ vitesse au maximum"}
 if(h>0||ex){t.fx="💚+"+h;B.log.push(`💧 ${u.n} (Bénédiction d’Aqua) soigne ${t.e} ${t.n} de ${h} PV${ex}`)}}
const SL={atk:"Attaque",spa:"Att. spé",def:"Défense",sdf:"Déf. spé",spd:"Vitesse"},SK=Object.keys(SL);
function stealB(u,x){const o=[];if(x.shd>0)o.push(0);if(x.sdb>0)o.push(1);if(x.ak>0)o.push(2);if(x.spt>0)o.push(3);
 if(!o.length){const q=SK[Math.random()*5|0],d=Math.max(1,Math.round(x[q]*.1));x[q]-=d;u[q]+=d;return `vole ${d} ${SL[q]}`}
 const c=o[Math.random()*o.length|0];
 if(c==0){const a=x.shd;x.shd=0;u.shd=Math.min(u.mh,Math.round((u.shd||0)+a));return `vole un bouclier (${Math.round(a)})`}
 if(c==1){u.sdb=Math.max(u.sdb||0,x.sdb);x.sdb=0;return "vole un bonus de Déf. spé"}
 if(c==2){x.ak--;u.ak=Math.min(3,(u.ak||0)+1);return "vole un bonus d’attaque"}
 u.spb=x.spb;u.spt=x.spt;x.spt=0;return "vole un bonus de vitesse"}
function stealL(u,x){let q=SK[0];SK.forEach(k=>{if(x[k]<x[q])q=k});const d=Math.max(1,Math.round(x[q]*.05));x[q]-=d;u[q]+=d;return `vole ${d} ${SL[q]} à ${x.n}`}
function canRez(u){return !u.rzu&&(u.side=="p"?B.P:B.E).some(x=>x.hp<=0)}
PS.lic=["Liche","Absorbe 10 % des dégâts spéciaux infligés pour se soigner"];
PS.mas=["Masque de Vanir","Renvoie 15 % des dégâts des attaques ultimes reçues"];
KITS["Wiz"]={mh:75,atk:35,spa:100,def:40,sdf:80,spd:40,ps:["lic"],mv:[
 {k:0,t:"s",nm:"Éclat de glace",pw:66,fz:.2,vfx:"wice",pre:1,ds:"Inflige 110 % de l’attaque spéciale, avec 20 % de chances de geler la cible (immobilisée 1 à 2 tours, puis vitesse −25 % pendant 1 tour)"},
 {k:1,t:"s",nm:"Crystal prison",pw:102,cd:2,fz:1,vfx:"wcage",pre:1,ds:"Inflige 170 % de l’attaque spéciale et gèle la cible"},
 {k:2,t:"s",nm:"Blizzard éternel",pw:144,aoe:2,fz:.35,vfx:"wrain",pre:1,ds:"Inflige 240 % de l’attaque spéciale à 2 ennemis, avec 35 % de chances de geler chacun"}]};
KITS["Vanir"]={mh:90,atk:65,spa:95,def:65,sdf:90,spd:75,ps:["mas"],mv:[
 {k:0,t:"s",nm:"Rayon démoniaque",pw:66,vfx:"vray",pre:1,ds:"Inflige 110 % de l’attaque spéciale"},
 {k:1,t:"p",nm:"Lecture de pensée",pw:84,cd:2,rv:1,vfx:"vmind",pre:1,ds:"Révèle la cible pendant 2 tours (elle ne peut plus esquiver) et inflige 140 % de l’attaque"},
 {k:2,t:"s",nm:"Regard du duc",pw:150,aoe:3,sdd:1,vfx:"vgaze",pre:1,ds:"Inflige 250 % de l’attaque spéciale à 3 ennemis et réduit leur défense spéciale de 20 % pendant 2 tours"}]};
PS.tal=["Talent exceptionnel","Après une attaque avancée, la prochaine attaque d’un allié inflige 10 % de dégâts en plus"];
PS.riv=["Rival","Si Megumin est dans l’équipe ou en face : +20 % dans chaque stat"];
PS.duo=["Duo explosif","Si Megumin est dans l’équipe et que Yunyun et elle ont leur ultime prêt, leurs illustrations changent. Un tour plus tard, si toutes les deux sont en vie, elles peuvent lancer l’Attaque jointe (1 fois par combat) : 800 % de l’attaque spéciale de Megumin à tous les ennemis et −15 % de leur jauge d’ultime. Yunyun et Megumin sont ensuite immobilisées 2 tours avec −50 % de défense et de défense spéciale"];
KITS["Yunyun"]={mh:75,atk:40,spa:85,def:40,sdf:75,spd:70,ps:["tal","riv","duo"],mv:[
 {k:0,t:"s",nm:"Boule de feu",pw:66,vfx:"fire",pre:1,brn:.2,ds:"Inflige 110 % de l’attaque spéciale, avec 20 % de chances de brûler la cible (10 % de ses PV max par tour pendant 2 tours)"},
 {k:1,t:"s",nm:"Foudre",pw:90,vfx:"bolt",pre:1,cd:2,imm:.25,ds:"Inflige 150 % de l’attaque spéciale, avec 25 % de chances d’immobiliser la cible"},
 {k:2,t:"s",nm:"Light of saber",pw:156,vfx:"saber",pre:1,aoe:2,nxb:.2,ds:"Inflige 260 % de l’attaque spéciale à 2 ennemis et augmente de 20 % les dégâts de la prochaine attaque d’un allié"}]};
function chkOver(){if(B.over)return;if(!B.E.some(x=>x.hp>0))B.over="p";else if(!B.P.some(x=>x.hp>0))B.over="e";if(B.over){sfx(B.over=="p"?"win":"lose");if(B.over=="p")(B.tw?twWin:frWin)()}}
PS.meg=["Passion de l’explosion","Chaque attaque réalisée donne +10 % de dégâts spéciaux (cumulable). Si son ultime est prêt mais qu’elle ne l’utilise pas ce tour-là, il gagne +50 % de dégâts et touche tous les ennemis. Après l’ultime, elle est immobilisée 5 tours"];
KITS["Megumin"]={mh:60,atk:70,spa:130,def:25,sdf:65,spd:45,ps:["meg"],mv:[
 {k:0,t:"p",nm:"Coup de bâton",pw:60,vfx:"staff",pre:1,imm:.35,ds:"Inflige 100 % de l’attaque, avec 35 % de chances d’immobiliser la cible pendant 1 tour"},
 {k:1,t:"s",nm:"Bombe explosive",pw:108,vfx:"bomb",pre:1,cd:2,aoe:2,ds:"Inflige 180 % de l’attaque spéciale à 2 ennemis"},
 {k:2,t:"s",nm:"EXPLOSIONNN !!",pw:360,vfx:"boom",pre:1,adj:1,selfimm:5,ds:"Inflige 600 % de l’attaque spéciale à un ennemi et 300 % aux ennemis adjacents. Si l’ultime a été retenu : +50 % de dégâts et tous les ennemis sont touchés. Megumin est ensuite immobilisée 5 tours"}]};
PS.gre=["Bave corrosive","Chaque attaque réduit la défense de l’adversaire de 5 (max 5 fois)"];
KITS["Sena"]={mh:65,atk:40,spa:60,def:50,sdf:70,spd:65,ps:["aut"],mv:[
 {k:0,t:"s",nm:"Rayon Accusateur",pw:60,vfx:"sbeam",pre:1,ds:"Inflige 100 % de l’attaque spéciale"},
 {k:1,t:"s",nm:"Mandat d’arrêt",pw:45,cd:2,sl:10,vfx:"swarr",pre:1,ds:"Inflige 75 % de l’attaque spéciale et réduit la vitesse de l’adversaire de 10 % pendant 2 tours"},
 {k:2,t:"s",nm:"Jugement Officiel",pw:105,imm:1,vfx:"sgav",pre:1,ds:"Inflige 175 % de l’attaque spéciale et immobilise l’adversaire (il passe son prochain tour)"}]};
KITS["Keith"]={mh:70,atk:65,spa:25,def:55,sdf:35,spd:65,ps:["exp"],mv:[
 {k:0,t:"p",nm:"Coup d’épée",pw:60,vfx:"kslash",pre:1,ds:"Inflige 100 % de l’attaque"},
 {k:1,t:"p",nm:"Frappe puissante",pw:90,cd:2,vfx:"kheavy",pre:1,ds:"Inflige 150 % de l’attaque"},
 {k:2,t:"p",nm:"Assaut du guerrier",pw:48,hits:3,vfx:"kflur",pre:1,ds:"Inflige 3 coups de 80 % de l’attaque"}]};
KITS["Grenouille géante"]={mh:80,atk:40,spa:20,def:70,sdf:60,spd:30,ps:["gre"],mv:[
 {k:0,t:"p",nm:"Coup de langue",pw:60,vfx:"tongue",pre:1,ds:"Inflige 100 % de l’attaque"},
 {k:1,t:"s",nm:"Bave",cd:2,all:1,sl:15,vfx:"slime",pre:1,ds:"Ralentit tous les ennemis de 15 % pendant 2 tours"},
 {k:2,t:"p",nm:"Langue baveuse",pw:42,aoe:3,imm:.3,vfx:"tongue",pre:1,ds:"Inflige 70 % de l’attaque à 3 ennemis, avec 30 % de chance d’immobiliser chacun"}]};
