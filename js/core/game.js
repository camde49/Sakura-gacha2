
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
const K="sakura-gacha";
let S={d:1000,em:0,shop:null,sk:{},eq:{},col:{},sh:{},team:[null,null,null,null],pity:{},ur:{}},msg="";
try{const v=localStorage.getItem(K);if(v)S=Object.assign(S,JSON.parse(v))}catch(e){}
S.em=+S.em||0;S.sk=S.sk||{};S.it=(S.it&&typeof S.it=="object")?S.it:{};S.eq=S.eq||{};S.tw=(S.tw&&typeof S.tw=="object")?S.tw:{};
try{for(const k of["pity","ur"])if(typeof S[k]!="object"||S[k]===null)S[k]={0:+S[k]||0}}catch(e){}
try{for(const o of[S.col,S.sh])if(o["Chibi Ninja"]){o["Luna"]=(o["Luna"]||0)+o["Chibi Ninja"];delete o["Chibi Ninja"]}S.team=S.team.map(t=>t&&t.n=="Chibi Ninja"?{...t,n:"Luna"}:t)}catch(e){}
try{const RN={"Lapin Lune":"Sena","Renarde Miko":"Grenouille géante","Apprenti Mage":"Keith","Mage Étoilé":"Dust","Golem Gardien":"Mitsurugi","Archère du Vent":"Beldia","Samouraï":"Yunyun","Valkyrie Éclat":"Chris","Oni Écarlate":"Eris","Dragon Sakura":"Vanir","Kitsune Ultime":"Darkness","Déesse Lune":"Wiz","Impératrice Astrale":"Aqua","Dieu du Cosmos":"Satou Kazuma","Roi du Néant":"Megumin","Ange Immaculé":"Wolbach","Petit Diablotin":"Scharf","Salamandre":"Ehre","Braise Vivante":"Richter","Moine Ardent":"Laufen","Forgeron Oni":"Kanne","Chien d’Enfer":"Lawine","Archer Cendré":"Methode","Chevalier Magma":"Land","Phénix Vermeil":"Wirbel","Sorcière Écarlate":"Denken","Dragon Pourpre":"Genau","Seigneur Démon":"Sense","Reine des Cendres":"Edel","Titan Solaire":"Fern","Empereur Volcan":"Ubel","Faucheur d’Enfer":"Frieren","Flamme Originelle":"Serie","Poisson Lune":"Mari Ishida","Petit Poulpe":"Minoru Hoshino","Crabe Sentinelle":"Atsushi Kumamoto","Sirène Timide":"Hanekawa","Harponneur":"Ippei Izawa","Tortue Ancienne":"Kei","Requin Spectral":"Akari Shimizu","Capitaine Fantôme":"Kenzo Tanaka","Prêtresse des Marées":"Tatsumi Fushijima","Kraken Mineur":"Min Byung-Gyu","Léviathan":"Ma Dongwook","Amiral des Glaces":"Choi Jong-in","Reine Corail":"Baek Yoonho","Poséidon Éternel":"Cha Hae-In","Déesse des Abysses":"Goto Ryuji","Gouffre Éternel":"Sung Jin Woo","Perle Divine":"Beru"};for(const o of[S.col,S.sh])for(const k in RN)if(o[k]){o[RN[k]]=(o[RN[k]]||0)+o[k];delete o[k]}S.team=S.team.map(t=>t&&RN[t.n]?{...t,n:RN[t.n]}:t)}catch(e){}
const ART={"Luna":{n:"carL",s:"carLs"},"Sena":{n:"carS",s:"carSs"},"Grenouille géante":{n:"carG",s:"carGs"},"Keith":{n:"carK",s:"carKs"},"Dust":{n:"carD",s:"carDs"},"Mitsurugi":{n:"carM",s:"carMs"},"Beldia":{n:"carB",s:"carBs"},"Yunyun":{n:"carY",s:"carYs"},"Chris":{n:"carC",s:"carCs"},"Eris":{n:"carE",s:"carEs"},"Vanir":{n:"carV",s:"carVs"},"Darkness":{n:"carDk",s:"carDks"},"Wiz":{n:"carW",s:"carWs"},"Aqua":{n:"carA",s:"carAs"},"Satou Kazuma":{n:"carZ",s:"carZs"},"Megumin":{n:"carR",s:"carRs"},"Wolbach":{n:"carWo",s:"carWos"},"Scharf":{n:"carFSc",s:"carFScs"},"Ehre":{n:"carFEh",s:"carFEhs"},"Richter":{n:"carFRi",s:"carFRis"},"Laufen":{n:"carFLa",s:"carFLas"},"Kanne":{n:"carFKa",s:"carFKas"},"Lawine":{n:"carFLw",s:"carFLws"},"Methode":{n:"carFMe",s:"carFMes"},"Land":{n:"carFLa2",s:"carFLa2s"},"Wirbel":{n:"carFWi",s:"carFWis"},"Denken":{n:"carFDe",s:"carFDes"},"Genau":{n:"carFGe",s:"carFGes"},"Sense":{n:"carFSe",s:"carFSes"},"Edel":{n:"carFEd",s:"carFEds"},"Fern":{n:"carFFe",s:"carFFes"},"Ubel":{n:"carFUb",s:"carFUbs"},"Frieren":{n:"carFFr",s:"carFFrs"},"Serie":{n:"carFSr",s:"carFSrs"},"Mari Ishida":{n:"carSoMa",s:"carSoMas"},"Minoru Hoshino":{n:"carSoMi",s:"carSoMis"},"Atsushi Kumamoto":{n:"carSoAt",s:"carSoAts"},"Hanekawa":{n:"carSoHa",s:"carSoHas"},"Ippei Izawa":{n:"carSoIp",s:"carSoIps"},"Kei":{n:"carSoKe",s:"carSoKes"},"Akari Shimizu":{n:"carSoAk",s:"carSoAks"},"Kenzo Tanaka":{n:"carSoKz",s:"carSoKzs"},"Tatsumi Fushijima":{n:"carSoTa",s:"carSoTas"},"Min Byung-Gyu":{n:"carSoMb",s:"carSoMbs"},"Ma Dongwook":{n:"carSoMd",s:"carSoMds"},"Choi Jong-in":{n:"carSoCj",s:"carSoCjs"},"Baek Yoonho":{n:"carSoBy",s:"carSoBys"},"Cha Hae-In":{n:"carSoCh",s:"carSoChs"},"Goto Ryuji":{n:"carSoGr",s:"carSoGrs"},"Sung Jin Woo":{n:"carSoSj",s:"carSoSjs"},"Beru":{n:"carSoBe",s:"carSoBes"}};
/* Skins : { id:"megumin-xxx", name:"Nom", c:"Megumin", n:"classeCSSart", s:"classeCSSartShiny(optionnel)", p:prix en émeraudes } */
const SKINS=[
{id:"megumin-crepuscule",name:"Crépuscule Explosif",c:"Megumin",n:"skMeg",p:3000},
{id:"kazuma-archer",name:"Archer de la Forêt",c:"Satou Kazuma",n:"skKaz",p:2000},
{id:"aqua-eaux",name:"Déesse des Eaux",c:"Aqua",n:"skAqu",p:2000},
{id:"darkness-choux",name:"Tempête de Choux",c:"Darkness",n:"skDar",p:2000},
{id:"wiz-nuit",name:"Nuit Tranquille",c:"Wiz",n:"skWiz",p:2000},
{id:"wiz-reine",name:"Reine des Ténèbres",c:"Wiz",n:"skWi2",p:2500},
{id:"aqua-eclair",name:"Éclair Divin",c:"Aqua",n:"skAq2",p:12000,a:1},
{id:"kazuma-pensif",name:"Regard Pensif",c:"Satou Kazuma",n:"skKa3",p:10000,a:1},
{id:"yunyun-trio",name:"Trio de l’Académie",c:"Yunyun",n:"skYun",p:2000}];
const skOf=(n,sh)=>{const id=S.eq&&S.eq[sh?n+"|sh":n];return id&&S.sk[id]?SKINS.find(k=>k.id==id):null};
function acl(n,sh){const k=skOf(n,sh);if(k)return sh&&k.s?k.s:k.n;const a=ART[n];return a?(sh&&a.s?a.s:a.n):""}
/* Objets : { id, name, e:emoji, s:{stat:+%}, p:prix en émeraudes } — stats : mh (PV), atk, spa, def, sdf, spd */
const ITEMS=[
{id:"force",name:"Pierre de force",e:"💪",s:{atk:10},p:150},
{id:"magie",name:"Orbe de magie",e:"🔮",s:{spa:10},p:150},
{id:"fer",name:"Bouclier de fer",e:"🛡️",s:{def:10},p:150},
{id:"rune",name:"Talisman runique",e:"🧿",s:{sdf:10},p:150},
{id:"vent",name:"Bottes du vent",e:"👟",s:{spd:10},p:150},
{id:"vie",name:"Cœur de vie",e:"❤️",s:{mh:10},p:150},
{id:"guerrier",name:"Anneau du guerrier",e:"💍",s:{atk:6,def:6},p:280},
{id:"mage",name:"Anneau du mage",e:"💠",s:{spa:6,sdf:6},p:280},
{id:"cape",name:"Cape de l’aventurier",e:"🧣",s:{mh:6,spd:6},p:280},
{id:"force2",name:"Pierre de force ancestrale",e:"🗿",s:{atk:20},p:500},
{id:"sakura",name:"Couronne de Sakura",e:"🌸",s:{mh:5,atk:5,spa:5,def:5,sdf:5,spd:5},p:900},
/* Talismans : r = rareté forcée de l’objet, only = rareté des cartes qui peuvent l’équiper */
{id:"tal-n",name:"Talisman Normal",e:"N",s:{mh:100,atk:100,spa:100,def:100,sdf:100,spd:100},p:500,r:"UR",only:"N"},
{id:"tal-r",name:"Talisman Rare",e:"R",s:{mh:50,atk:50,spa:50,def:50,sdf:50,spd:50},p:1000,r:"UR",only:"R"},
{id:"tal-sr",name:"Talisman Super Rare",e:"SR",s:{mh:25,atk:25,spa:25,def:25,sdf:25,spd:25},p:1800,r:"UR",only:"SR"}];
const STN={mh:"❤️ PV",atk:"🗡️ ATK",spa:"✨ ATK Spé",def:"🛡️ DEF",sdf:"🔰 DEF Spé",spd:"💨 VIT"};
const itOf=id=>ITEMS.find(x=>x.id==id);
const itD=it=>{const st=it.only?`Toutes les stats +${it.s.mh} %`:Object.keys(it.s||{}).map(k=>`${STN[k]} +${it.s[k]} %`).join(" · ");return (it.d?(st?st+" · ":"")+it.d:st)+(it.only?` · Cartes ${it.only} uniquement`:"")};   /* it.d = description d'un effet spécial (objets à passif : items2.js, raid.js) */
const itOk=(it,n)=>{if(!it||!it.only)return true;const c=POOL.find(x=>x.n==n);return !!c&&c.r==it.only};
/* Rareté des objets : calculée d’après la puissance = somme des bonus (en %). Seuils du plus haut au plus bas : [puissance min, rareté]. Pour AJOUTER un palier, ajoute une ligne. */
const IRT=[[70,"LR"],[45,"UR"],[30,"SSR"],[20,"SR"],[12,"R"],[0,"N"]];
const itP=it=>Object.keys(it.s).reduce((a,k)=>a+it.s[k],0);
const itR=it=>it.r||(IRT.find(x=>itP(it)>=x[0])||IRT[IRT.length-1])[1];
const itCol=it=>{const r=R[itR(it)];return r.p||r.c};
const itS=it=>`style="--rc:${itCol(it)}"`;
const itB=it=>`<em class="irb">${itR(it)}</em>`;
const itSort=(a,b)=>itP(b)-itP(a)||a.p-b.p;
/* Objets : équipés par CARTE (S.ci = {nom de la carte:[objet1,objet2]}) depuis la Collection, donc actifs dans tous les modes
   (combat libre, tours, raid, donjon, boss…) dès que la carte combat. Un objet peut être désactivé par un passif/mode précis. */
const ciOf=n=>{const a=S.ci&&S.ci[n];return a?[a[0]||null,a[1]||null]:[null,null]};
const itEq=id=>Object.keys(S.ci||{}).reduce((a,n)=>a+(S.ci[n]||[]).filter(x=>x==id).length,0);
const itFree=id=>(S.it[id]||0)-itEq(id);
function fixIt(){
 if(!S.ci||typeof S.ci!="object"||Array.isArray(S.ci)){S.ci={};   /* ancienne sauvegarde : on reprend les objets des cases de Team */
  (S.team||[]).forEach(t=>{if(t&&t.it&&(t.it[0]||t.it[1])&&!S.ci[t.n])S.ci[t.n]=[t.it[0]||null,t.it[1]||null]})}
 const used={};
 for(const n of Object.keys(S.ci)){const a=S.ci[n];
  if(!Array.isArray(a)||!(S.col[n]>0)){delete S.ci[n];continue}
  const r=[0,1].map(j=>{const id=a[j];if(!id||!itOf(id)||!itOk(itOf(id),n))return null;used[id]=(used[id]||0)+1;return used[id]<=(S.it[id]||0)?id:null});
  if(r[0]&&r[0]==r[1]){used[r[1]]--;r[1]=null}
  if(r[0]||r[1])S.ci[n]=r;else delete S.ci[n]}
 S.team=S.team.map(t=>t?{...t,it:ciOf(t.n)}:t)}   /* t.it = simple copie de lecture des objets de la carte */
function applyIt(u,ids){const tot={},nm=[];(ids||[]).forEach(id=>{const it=itOf(id);if(!it)return;nm.push(it.e+" "+it.name);for(const k in it.s)tot[k]=(tot[k]||0)+it.s[k]});
 for(const k in tot){const f=1+tot[k]/100;if(k=="mh"){u.mh=Math.round(u.mh*f);u.hp=u.mh}else u[k]=Math.round(u[k]*f)}
 u.itn=nm.join(" · ");return u}
let COLT="card",ITP=null;
fixIt();
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
function pickR(min){
 
 if(FORCE){const f=FORCE;FORCE=null;return f}if((S.ur[BST]||0)>=199)return"UR";if((S.pity[BST]||0)>=49)return Math.random()<.1?"UR":"SSR";const ks=min?["SR","SSR","UR","LR","SEC"]:Object.keys(R);
 let t=ks.reduce((s,k)=>s+R[k].w,0)*Math.random();
 for(const k of ks){t-=R[k].w;if(t<=0)return k}return ks[0]}
let FCARD=null;
function roll(min){if(FCARD){const c=POOL.find(x=>x.n==FCARD);FCARD=null;if(c){FORCE=null;return c}}const fo=FORCE,r=pickR(min);if(!fo){S.pity[BST]=["SSR","UR","LR","SEC"].includes(r)?0:(S.pity[BST]||0)+1;S.ur[BST]=["UR","LR","SEC"].includes(r)?0:(S.ur[BST]||0)+1};
 const l=POOL.filter(c=>c.r==r&&(c.b||0)==BST);return l[Math.random()*l.length|0]}
function summon(n,c0){const cost=c0!=null?c0:n==1?50:450;
 if(S.d<cost){sfx("no");msg="Pas assez de diamants 💎";return render()}
 S.d-=cost;const res=[],seen={},fsh=FSH;FSH=0;
 for(let i=0;i<n;i++){
  const need=n==10&&i==9&&!res.some(c=>c.r!="N"&&c.r!="R");
  const c=roll(need);res.push({...c,sh:fsh||Math.random()<.001,nw:!S.col[c.n]&&!seen[c.n]});seen[c.n]=1}
 res.forEach(c=>{S.col[c.n]=(S.col[c.n]||0)+1;if(c.sh)S.sh[c.n]=(S.sh[c.n]||0)+1});
 save();msg="";const b=res.reduce((m,c)=>RK.indexOf(c.r)>RK.indexOf(m)?c.r:m,"N"),fk=["UR","LR","SEC"].includes(b)&&!isW(res)&&!isM(res)&&(FAKEF||Math.random()<.1),sh=res.some(c=>c.sh);FAKEF=0;isW(res)?wsfx(sh):isM(res)?msfx(sh):sfx(b,fk,sh);LASTR=[res,fk];render(res,fk)}
function rv(){if(Date.now()<(window.SPT||0))return;sfx("click");const o=document.getElementById("ov");if(o)o.classList.add("rv")}
/* Boutons admin / test : réservés au compte « camde49 » (les comptes sont locaux à chaque appareil, ce n’est donc pas une sécurité forte, seulement un masquage pour les autres joueurs). */
const ADM=()=>{try{return String(window.SG_ACCOUNT&&window.SG_ACCOUNT.id||"").trim().toLowerCase()=="camde49"}catch(e){return false}};
function free(){if(!ADM())return;sfx("click");S.d+=1000;save();render()}
function tstSh(){if(!ADM())return;sfx("click");FORCE=RK[Math.random()*RK.length|0];FSH=1;summon(1,0)}
function tst(r,f){if(!ADM())return;sfx("click");FORCE=r;FAKEF=f||0;summon(1,0)}
function kard(c,i,x){return `<div class="k ${c.r} ${x||""}${c.n=="Wolbach"?" wb":""}${c.sh?" sh":""}${acl(c.n,c.sh)?" art":""}" style="--rc:${R[c.r].c};animation-delay:${x=="res"?D+i*.12:i*.12}s${c.sh?`;--ph:${(Math.random()*4.2).toFixed(2)}s`:""}"><small>${c.r}</small>${acl(c.n,c.sh)?`<i class="ca ${acl(c.n,c.sh)}"></i>`:`<i>${c.sh?(ALT[c.n]||c.s):c.e}</i>`}<span>${c.n}</span>${skOf(c.n,c.sh)&&x!="lock"?'<var class="skfx"></var><var class="skfs"></var><var class="skfb">🎨</var>':""}${c.nw?"<u>NEW</u>":""}${c.sh||(x!="res"&&S.sh[c.n])?'<ins class="sp">✨</ins>':""}${x=="lock"||!S.col[c.n]||x=="res"?"":`<em>×${c.sh?S.sh[c.n]:S.col[c.n]}</em>`}</div>`}
function bnr(){const b=BN[BST];return `<div class="ban${b.i?" cov "+b.i:""}"${b.i?"":` style="background:linear-gradient(160deg,${b.c[0]},${b.c[1]})"`}><button class="ar" onclick="bs(-1)">◀</button><div>${b.i?`<span class="bnm${b.n.length>20?" lg":""}">Booster ${b.n}</span><small>${BST+1}/${BN.length}</small>`:`${b.e}<small>Booster ${b.n} · ${BST+1}/${BN.length}</small>`}</div><button class="ar" onclick="bs(1)">▶</button></div>`}
function render(res,fake){
 if(TAB!="gacha")return renderTab();
 const order=["LR","UR","SSR","SR","R","N"],own=POOL.filter(c=>c.r!="SEC"&&c.r!="Special"&&S.col[c.n]).length,tot=POOL.filter(c=>c.r!="SEC"&&c.r!="Special").length,best=res?[...res].sort((a,b)=>Object.keys(R).indexOf(b.r)-Object.keys(R).indexOf(a.r))[0].r:"N";
 const SHN=!!(res&&res.some(c=>c.sh));const W=isW(res),M=!W&&isM(res);D=SKIP?0:(W?WT:M?MT:TM(fake,SHN));
 const coll=[...POOL].filter(c=>c.r!="SEC").sort((a,b)=>order.indexOf(a.r)-order.indexOf(b.r))
  .map(c=>kard(c,0,S.col[c.n]?"":"lock")).join("");
 document.getElementById("w").innerHTML=
 `${hdr()}
  ${bnr()}<div class="row1"><button onclick="bc()">📖 Contenu du booster</button></div>${pityHTML()}
  <div class="row"><button ${S.d<50?"disabled":""} onclick="summon(1)">Invoquer x1<small>💎 50</small></button>
  <button ${S.d<450?"disabled":""} onclick="summon(10)">Invoquer x10<small>💎 450</small></button></div>
  <div id="msg">${msg}</div>${ADM()?`<div class="tst"><button onclick="tst('LR')">🧪 LR</button><button onclick="tst('SEC')">🧪 Secret</button><button onclick="tst('UR',1)">🧪 Fakeout</button><button onclick="tstSh()">🧪 Shiny</button></div>`:""}
  `+
 (res?`<div id="ov" class="${res.length==1?"one":res.length==10?"ov10"+(SKIP&&RK.indexOf(best)<RK.indexOf("UR")?" rv":""):""}">${res.length==10?(()=>{const bs=res.reduce((m,c)=>RK.indexOf(c.r)>RK.indexOf(m.r)||(RK.indexOf(c.r)==RK.indexOf(m.r)&&c.sh&&!m.sh)?c:m,res[0]);if(SKIP&&RK.indexOf(bs.r)<RK.indexOf("UR"))return"";window.SPT=Date.now()+D*1000;return `<div class="spot" style="--sd:${D}s;--rc:${bs.n=="Wolbach"?"#d61fff":(R[bs.r].p||R[bs.r].c)}" onclick="rv()"><h3>✨ Meilleure carte : ${bs.r}${bs.sh?" ✨ SHINY":""}</h3><div class="sk">${kard(bs,0,"res")}</div><p>Touche la carte pour voir les 10</p></div>`})():""}${SKIP?"":(W?wolHTML(SHN):M?megHTML(SHN):packHTML(fake,best,SHN))}${SKIP?"":`<button class="skip" style="--k:${D}s" onclick="skp()">Passer ⏩</button>`}<div class="grid">${(res.length==10&&(D=0),res.map((c,i)=>kard(c,i,"res")).join(""))}</div><button class="bt" style="animation-delay:${D+.5}s" onclick="sfx('click');render()">Continuer</button></div>`:"")}
render();
function tab(t){if(lk()&&t!="bt"){sfx("no");return}sfx("click");TAB=t;cm2();render()}
function hdr(){const t=(k,l)=>`<button class="${TAB==k?"on":""}" ${lk()&&k!="bt"?" disabled":""} onclick="tab('${k}')">${l.replace(" ","<br>")}</button>`;
 return `<div class="top"><span>💎 ${S.d} · 💚 ${S.em||0}</span><span><button onclick="vm()">${mute?"🔇":"🔊"}</button> <button onclick="bk()">💾</button>${ADM()?` <button onclick="free()">+1000 💎 (test)</button>`:""}</span></div><div class="tabs">${t("gacha","🎴 Gacha")}${t("col","📚 Collection")}${t("team","⚔️ Team")}${t("shop","🛒 Shop")}${t("bt","🥊 Combat")}</div>`}
function cl(){const o=["Special","SEC","LR","UR","SSR","SR","R","N"],l=POOL.filter(c=>!["SEC","Special"].includes(c.r)||S.col[c.n]).sort((a,b)=>(a.b||0)-(b.b||0)||o.indexOf(a.r)-o.indexOf(b.r));
 return FIL=="sh"?l.filter(c=>S.sh[c.n]).map(c=>({...c,sh:1})):l}
function fl(f){sfx("click");FIL=f;render()}
function renderTab(){
 const L=POOL.filter(c=>!["SEC","Special"].includes(c.r)||S.col[c.n]),own=L.filter(c=>S.col[c.n]).length,ns=Object.keys(S.sh).filter(n=>S.sh[n]).length;
 let h=hdr();
 if(TAB=="col"&&COLT=="item"){h+=itemsHTML()}else if(TAB=="col"){
  const l=cl();
  h+=`<h3>Collection · ${own}/${L.length}</h3>${colTabs()}<div class="fl"><button class="${FIL=="all"?"on":""}" onclick="fl('all')">Toutes</button><button class="${FIL=="sh"?"on":""}" onclick="fl('sh')">✨ Shiny (${ns})</button><button style="background:#1faa6b;color:#fff" onclick="SMSG='';dm()">♻️ Vendre doublons</button></div>`;
  h+=l.length?`<div class="grid">${l.map((c,i)=>(i&&(c.b||0)==(l[i-1].b||0)?"":`<h4 class="bh">${bi(BN[c.b||0])} ${BN[c.b||0].n}</h4>`)+`<div onclick="op(${i})">${kard(c,0,S.col[c.n]?"":"lock")}</div>`).join("")}</div>`:`<p class="hint">Aucune carte shiny pour l’instant (0,1 % par carte tirée).</p>`;
 }else if(TAB=="shop")h+=shopHTML();else if(TAB=="bt")h+=btHTML();else h+=teamHTML();
 document.getElementById("w").innerHTML=h}
function colTabs(){const b=(k,t)=>`<button class="${COLT==k?"on":""}" onclick="colT('${k}')">${t}</button>`;return `<div class="tabs">${b("card","🃏 Cartes")}${b("item","🧰 Objets")}</div>`}
function colT(k){sfx("click");COLT=k;render()}
function itemsHTML(){const l=ITEMS.filter(it=>(S.it[it.id]||0)>0).sort(itSort),n=l.reduce((a,it)=>a+S.it[it.id],0);
 return `<h3>Collection · Objets (${n})</h3>${colTabs()}`+(l.length?`<div class="itg">${l.map(it=>`<div class="itc ${itR(it)}" ${itS(it)} onclick="io('${it.id}')">${itB(it)}<i>${it.e}</i><b>${it.name}</b><span>${itD(it)}</span><small>×${S.it[it.id]} · équipé ×${itEq(it.id)}</small></div>`).join("")}</div><p class="hint">Équipe-les sur tes cartes depuis la Collection : touche une carte, puis une case 🎒 (valable dans tous les modes).</p>`
 :`<div class="shempty"><span>🧰</span>Tu n’as encore aucun objet.<br>Achète-en dans Shop → 🧰 Objets !</div>`)}
function io(id){const it=itOf(id);if(!it)return;sfx("click");
 const on=Object.keys(S.ci||{}).filter(n=>(S.ci[n]||[]).includes(id));
 box().innerHTML=`<div class="mb pm"><div class="itbig">${it.e}</div><h2>${it.name}</h2><p><span class="irb big ${itR(it)}" ${itS(it)}>${itR(it)}</span></p><p>${itD(it)}</p><p class="hint">Puissance totale : +${itP(it)} %</p><p class="hint">Possédé ×${S.it[id]||0} · libre ×${itFree(id)}</p><p class="hint">${on.length?"Équipé sur : "+on.join(", "):"Équipé sur aucune carte"}</p><div class="fl"><button onclick="cm2();COLT='card';tab('col')">🃏 Aller à la Collection</button><button onclick="cm2()">Fermer</button></div></div>`}
function teamHTML(){
 const T=S.team,cs=T.map(t=>t&&POOL.find(c=>c.n==t.n));
 return `<h3>Ton équipe</h3><div class="team">${T.map((t,i)=>cs[i]?`<div class="tm"><div onclick="pk2(${i})">${kard({...cs[i],sh:t.sh},0,"")}</div><div class="its">${ciOf(t.n).map(id=>{const it=id&&itOf(id);return `<span class="is${it?" on":""}">${it?it.e:"·"}</span>`}).join("")}</div></div>`:`<div class="slot" onclick="pk2(${i})">＋</div>`).join("")}</div><p class="hint">Touche un emplacement pour choisir une carte (4 maximum) · les objets 🎒 s’équipent depuis la Collection (touche une carte) et servent dans tous les modes.</p>`}

const EMV={N:1,R:3,SR:10,SSR:40,UR:150,LR:600,SEC:1500,Special:2500},emP=(c,sh)=>EMV[c.r]*(sh?5:1);
let CONF=0,SMSG="";
const cnt=(n,sh)=>sh?(S.sh[n]||0):Math.max(0,(S.col[n]||0)-(S.sh[n]||0));
function doSell(c,sh,q){if(q<=0||q>cnt(c.n,sh))return 0;const g=emP(c,sh)*q;
 S.col[c.n]-=q;if(sh)S.sh[c.n]-=q;if(S.col[c.n]<=0)delete S.col[c.n];if(S.sh[c.n]<=0)delete S.sh[c.n];
 if(!cnt(c.n,sh))S.team=S.team.map(t=>t&&t.n==c.n&&!!t.sh==!!sh?null:t);
 S.em=(S.em||0)+g;return g}
function coin(){tone(1250,0,.08,"triangle",.1);tone(1700,.07,.14,"triangle",.1)}
function sellN(q){const c=SEL,sh=!!c.sh,n=cnt(c.n,sh),k=q=="d"?n-1:q;if(k<=0)return;
 if(k>=n&&!CONF){CONF=1;SMSG="";return md()}
 const g=doSell(c,sh,k);CONF=0;SMSG=`+${g} 💚 (${k} carte${k>1?"s":""} vendue${k>1?"s":""})`;save();coin();render();md()}
function dupList(){const o=["Special","SEC","LR","UR","SSR","SR","R","N"],r={};
 POOL.forEach(c=>{const d=cnt(c.n,0)-1;if(d>0){const x=r[c.r]||(r[c.r]={k:0,g:0});x.k+=d;x.g+=d*emP(c,0)}});
 return o.filter(k=>r[k]).map(k=>({r:k,...r[k]}))}
function dm(){sfx("click");const l=dupList(),tot=l.reduce((s,x)=>s+x.g,0),nb=l.reduce((s,x)=>s+x.k,0);
 box().innerHTML=`<div class="mb pm"><h2>♻️ Vendre les doublons</h2><p class="hint">Garde toujours 1 exemplaire de chaque carte. Les doublons shiny ne sont jamais vendus en masse.</p><div class="sellmsg">${SMSG}</div>
 ${l.length?l.map(x=>`<div class="dupr"><span><b>${x.r}</b> ${x.k} doublon${x.k>1?"s":""} · 💚 ${x.g}</span><button onclick="sd('${x.r}')">Vendre</button></div>`).join(""):'<p class="hint">Aucun doublon à vendre.</p>'}
 <div class="fl">${l.length?`<button class="em-b" onclick="sd('all')">Tout vendre · ${nb} · 💚 ${tot}</button>`:""}<button onclick="cm2()">Fermer</button></div></div>`}
function sd(r){let g=0,k=0;POOL.forEach(c=>{if(r!="all"&&c.r!=r)return;const d=cnt(c.n,0)-1;if(d>0){g+=doSell(c,0,d);k+=d}});
 if(!k)return;SMSG=`+${g} 💚 (${k} doublon${k>1?"s":""} vendu${k>1?"s":""})`;save();coin();render();dm()}
function sellHTML(c){const sh=!!c.sh,n=cnt(c.n,sh),p=emP(c,sh);if(!n)return"";const d=n-1;
 const last=CONF?`<button class="cf" onclick="sellN(1)">Confirmer la vente · +${p} 💚</button><button onclick="CONF=0;md()">Annuler</button>`:"";
 return `<div class="sell"><p>${sh?"✨ Shiny":"Normale"} · ×${n} · 💚 ${p} l’unité</p>${CONF?`<div class="fl">${last}</div>`:`<div class="fl"><button onclick="sellN(1)">${n==1?"Vendre":"Vendre 1"} · +${p} 💚</button>${d>0?`<button onclick="sellN('d')" >Doublons ×${d} · +${d*p} 💚</button>`:""}</div>`}<div class="sellmsg">${SMSG}</div></div>`}

const SH12=12*36e5,SHP={R:12,SR:40,SSR:160,UR:600},SHN={UR:1,SSR:1,SR:2,R:3};
let SHT="card";
const shuf=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const shopSlot=()=>Math.floor(Date.now()/SH12);
function shopGen(){const sl=shopSlot();if(S.shop&&S.shop.slot==sl){if(!S.shop.items){S.shop.items=shuf(ITEMS.map(k=>k.id)).slice(0,6);save()}return S.shop}
 const cards=[];for(const r of["UR","SSR","SR","R"])shuf(POOL.filter(c=>c.r==r)).slice(0,SHN[r]).forEach(c=>cards.push(c.n));
 S.shop={slot:sl,cards,skins:shuf(SKINS.filter(k=>!k.nb).map(k=>k.id)).slice(0,5),items:shuf(ITEMS.map(k=>k.id)).slice(0,6),bought:{}};save();return S.shop}
const fmt=ms=>{const t=Math.max(0,ms/1000|0),f=n=>String(n).padStart(2,"0");return f(t/3600|0)+":"+f(t%3600/60|0)+":"+f(t%60)};
function shSub(k){sfx("click");SHT=k;render()}
function buyCard(i){const sh=shopGen(),n=sh.cards[i],c=POOL.find(x=>x.n==n);if(!c||sh.bought["c"+i])return;
 const p=SHP[c.r];if(S.em<p){sfx("no");return}
 S.em-=p;S.col[n]=(S.col[n]||0)+1;sh.bought["c"+i]=1;save();coin();render()}
function buyS(id){const sh=shopGen(),k=SKINS.find(x=>x.id==id);if(!k||k.nb||sh.bought["s"+id]||S.sk[id])return;
 const p=k.p||2000;if(S.em<p){sfx("no");return}
 S.em-=p;S.sk[id]=1;sh.bought["s"+id]=1;save();coin();render()}
function buyI(id){const sh=shopGen(),it=itOf(id);if(!it||sh.bought["i"+id])return;if(S.em<it.p){sfx("no");return}
  S.em-=it.p;S.it[id]=(S.it[id]||0)+1;sh.bought["i"+id]=1;save();coin();render()}
function refShop(){if(!ADM())return;sfx("click");S.shop=null;shopGen();save();render()}
function freeE(){if(!ADM())return;sfx("click");S.em+=500;save();render()}
function shopHTML(){const sh=shopGen(),l=(shopSlot()+1)*SH12-Date.now();
 const st=(k,t)=>`<button class="${SHT==k?"on":""}" onclick="shSub('${k}')">${t}</button>`;
 let h=`<h3>🛒 Shop</h3><div class="tabs">${st("card","🃏 Cartes")}${st("item","🧰 Objets")}${st("skin","🎨 Skins")}</div><p class="hint">Actualisation dans <b id="shT">${fmt(l)}</b> · toutes les 12 h</p>`;
 if(SHT=="card"){
  h+=`<div class="shg">${sh.cards.map((n,i)=>{const c=POOL.find(x=>x.n==n),p=SHP[c.r],b=sh.bought["c"+i];
   return `<div class="shc sr-${c.r}${i==0?" top":""}" style="--rc:${R[c.r].c}">${i==0?`<em class="shtag">⭐ La plus rare du shop</em>`:""}${kard({...c,nw:0},0,"")}<small class="own">Possédée ×${S.col[n]||0}</small><button class="shb${b?" done":""}" ${b||S.em<p?"disabled":""} onclick="buyCard(${i})">${b?"Acheté ✓":"💚 "+p}</button></div>`}).join("")}</div>`}
 else if(SHT=="item")h+=`<div class="shg it3">${sh.items.map(itOf).filter(Boolean).sort(itSort).map((it,ix)=>{const b=sh.bought["i"+it.id];return `<div class="itt ${itR(it)}${ix==0&&itR(it)!="N"?" top":""}" ${itS(it)}>${itB(it)}<i>${it.e}</i><b>${it.name}</b><span>${itD(it)}</span><small class="own">Possédé ×${S.it[it.id]||0}</small><button class="shb${b?" done":""}" ${b||S.em<it.p?"disabled":""} onclick="buyI('${it.id}')">${b?"Acheté ✓":"💚 "+it.p}</button></div>`}).join("")}</div>`;
 else{const ks=sh.skins.map(id=>SKINS.find(k=>k.id==id)).filter(Boolean).sort((a,b)=>(b.p||2000)-(a.p||2000)||(b.a?1:0)-(a.a?1:0));
  h+=ks.length?`<div class="shg sk">${ks.map((k,ix)=>{const own=S.sk[k.id],p=k.p||2000;
   return `<div class="skt${ix==0?" top":""}${k.a?" anim":""}"><div class="ca ${k.n}"></div><b>${k.name}</b><span>Skin de ${k.c}${k.a?" · 🎞️ animé":""}</span><button class="shb${own?" done":""}" ${own||S.em<p?"disabled":""} onclick="buyS('${k.id}')">${own?"Possédé ✓":"💚 "+p}</button></div>`}).join("")}</div>`
  :`<div class="shempty"><span>🎨</span>Aucun skin pour le moment.<br>Les skins arrivent bientôt !</div>`}
 return h+`<div class="fl">${ADM()?`<button onclick="refShop()">🧪 Actualiser le shop</button><button onclick="freeE()">🧪 +500 💚 (test)</button>`:""}</div>`}
setInterval(()=>{if(TAB!="shop")return;const e=document.getElementById("shT");if(!e)return;const l=(shopSlot()+1)*SH12-Date.now();if(shopGen().slot!=shopSlot()||l<=0){render();return}e.textContent=fmt(l)},1000);
function skinHTML(c){const l=SKINS.filter(k=>k.c==c.n&&S.sk[k.id]);if(!l.length)return"";const sh=c.sh?1:0,eq=S.eq[sh?c.n+"|sh":c.n]||"";
  return `<div class="sell skn"><p>🎨 Skins · ${sh?"✨ version shiny":"version normale"}</p><div class="fl"><button class="${!eq?"on":""}" onclick="eqS('${c.n}','',${sh})">Défaut</button>${l.map(k=>`<button class="${eq==k.id?"on":""}" onclick="eqS('${c.n}','${k.id}',${sh})">${k.name}${k.a?" 🎞️":""}</button>`).join("")}</div></div>`}
function eqS(n,id,sh){sfx("click");const q=sh?n+"|sh":n;if(id)S.eq[q]=id;else delete S.eq[q];save();render();md()}
function op(i){sfx("click");SEL=cl()[i];CONF=0;SMSG="";md()}
function bk(){sfx("click");let c="";try{c=btoa(unescape(encodeURIComponent(JSON.stringify(S))))}catch(e){}
 box().innerHTML=`<div class="mb pm"><h2>💾 Sauvegarde</h2><p class="hint">Copie ce code et garde-le (notes, message à toi-même). Si tu perds tes cartes, colle-le ici à la place du code puis touche Importer.</p><textarea id="bkt" style="width:100%;height:120px;font-size:11px;background:#fff;color:#000" onfocus="this.select()">${c}</textarea><div class="fl"><button onclick="bkc()">Copier</button><button onclick="bki()">Importer</button><button onclick="cm2()">Fermer</button></div><div class="sellmsg" id="bkm"></div></div>`}
function bkm(t){const e=document.getElementById("bkm");if(e)e.textContent=t}
function bkc(){const t=document.getElementById("bkt");t.select();let ok=0;try{ok=document.execCommand("copy")}catch(e){}
 if(!ok&&navigator.clipboard)navigator.clipboard.writeText(t.value).then(()=>bkm("Code copié ✓"),()=>bkm("Copie impossible : appuie longuement sur le code pour le copier."));else bkm(ok?"Code copié ✓":"Copie impossible : appuie longuement sur le code pour le copier.")}
function bki(){try{const o=JSON.parse(decodeURIComponent(escape(atob(document.getElementById("bkt").value.trim()))));
 if(!o||typeof o.col!="object")throw 0;S=Object.assign(S,o);S.it=(S.it&&typeof S.it=="object")?S.it:{};if(!o.ci)S.ci=null;fixIt();save();cm2();render()}catch(e){bkm("Code invalide.")}}
function box(){let m=document.getElementById("md");if(!m){m=document.createElement("div");m.id="md";m.onclick=e=>{if(e.target==m)cm2()};document.body.appendChild(m)}return m}
function md(){const m=box(),c=SEL,own=S.col[c.n]||0,ns=S.sh[c.n]||0;window.CU=mkU(c,"p",c.sh?1:0);
 m.innerHTML=`<div class="mb"><div class="big">${kard({...c,nw:0},0,own?"":"lock")}</div><h2>${c.n}</h2><p>${c.r}</p><p>${own?"Possédée ×"+own+(ns?" · ✨ ×"+ns:""):"Non obtenue"}</p>${typeof lvHTML=="function"?lvHTML(c):""}${ns?`<div class="fl"><button class="${c.sh?"":"on"}" onclick="sv(0)">Normale</button><button class="${c.sh?"on":""}" onclick="sv(1)">✨ Shiny</button></div>`:""}${stH(window.CU)}${icoRow(window.CU,"c")}${ciHTML(c)}${skinHTML(c)}${sellHTML(c)}<button onclick="cm2()">Fermer</button></div>`}
function sv(s){sfx("click");SEL={...SEL,sh:s};CONF=0;SMSG="";md()}
function cm2(){CONF=0;SMSG="";dc();const m=document.getElementById("md");if(m)m.remove();SEL=null;PICK=null}
function pk2(i){sfx("click");PICK=i;pkQ="";pm()}
/* --- Choix d'une carte pour l'équipe : recherche, filtres de rareté, tri, stats visibles --- */
let pkQ="",pkR=[],pkS="rar",pkH="all";
const pkO=["Special","SEC","LR","UR","SSR","SR","R","N"],PKC={};
const pkSorts=[["rar","Rareté"],["az","Nom A → Z"],["qty","Plus d’exemplaires"],["hp","PV"],["atk","Attaque"],["spd","Vitesse"]];
const pkN=s=>String(s||"").normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase();
function pkSt(c){const k=c.n+"|"+(c.sh?1:0);if(!PKC[k]){const u=mkU(c,"p",c.sh?1:0);PKC[k]={hp:u.mh,atk:Math.max(u.atk,u.spa),spd:u.spd}}return PKC[k]}
function pkAll(){const used=S.team.map((t,j)=>t&&j!=PICK?t.n:null),l=[];
 POOL.filter(c=>S.col[c.n]&&!used.includes(c.n)).forEach(c=>{if(cnt(c.n,0)>0)l.push(c);if(S.sh[c.n])l.push({...c,sh:1})});return l}
function pkList(){let l=pkAll();const q=pkN(pkQ.trim());
 if(q)l=l.filter(c=>pkN(c.n).includes(q));
 if(pkR.length)l=l.filter(c=>pkR.includes(c.r));
 if(pkH=="sh")l=l.filter(c=>c.sh);else if(pkH=="n")l=l.filter(c=>!c.sh);
 const rk=c=>pkO.indexOf(c.r),sh=c=>c.sh?1:0,qt=c=>(c.sh?S.sh[c.n]:cnt(c.n,0))||0,az=(a,b)=>a.n.localeCompare(b.n,"fr")||sh(a)-sh(b);
 const by={rar:(a,b)=>rk(a)-rk(b)||az(a,b),az,qty:(a,b)=>qt(b)-qt(a)||rk(a)-rk(b)||az(a,b),
  hp:(a,b)=>pkSt(b).hp-pkSt(a).hp||az(a,b),atk:(a,b)=>pkSt(b).atk-pkSt(a).atk||az(a,b),spd:(a,b)=>pkSt(b).spd-pkSt(a).spd||az(a,b)};
 return l.sort(by[pkS]||by.rar)}
function pkBar(){const av=pkAll(),hasSh=av.some(c=>c.sh);
 const chips=pkO.filter(r=>av.some(c=>c.r==r)).map(r=>`<button class="${pkR.includes(r)?"on":""}${r=="SEC"||r=="Special"?" sec":""}" style="--rc:${R[r].c}" onclick="pkT('${r}')">${r}<b>${av.filter(c=>c.r==r).length}</b></button>`).join("");
 const so=pkSorts.map(([k,t])=>`<option value="${k}"${pkS==k?" selected":""}>${t}</option>`).join("");
 const seg=hasSh?`<div class="pkseg">${[["all","Toutes"],["n","Normales"],["sh","✨"]].map(([k,t])=>`<button class="${pkH==k?"on":""}" onclick="pkHs('${k}')">${t}</button>`).join("")}</div>`:"";
 const act=(pkQ.trim()?1:0)+(pkR.length?1:0)+(pkH!="all"?1:0);
 return `<div class="pkch">${chips}</div><div class="pkro"><select onchange="pkSo(this.value)" aria-label="Trier">${so}</select>${seg}${act?`<button class="pkrz" onclick="pkRz()">↺</button>`:""}</div>`}
function pkUp(){const r=document.getElementById("pkres");if(!r)return;const l=pkList(),tot=pkAll().length;window.PL=l;
 let h=`<div class="pki">${l.length} carte${l.length>1?"s":""}${l.length<tot?` sur ${tot}`:""}</div>`;
 if(!l.length)h+=`<p class="hint">Aucune carte ne correspond à ta recherche.</p>`;
 else{const g=pkS=="rar",cell=(c,k)=>{const s=pkSt(c),f=(x,v,e)=>pkS==x?`<b>${e} ${v}</b>`:`${e} ${v}`;
   return `<div class="pkc" onclick="tp(${k})">${kard(c,0,"")}<small class="pks">${f("hp",s.hp,"❤")} ${f("atk",s.atk,"⚔")} ${f("spd",s.spd,"⚡")}</small></div>`};
  h+=`<div class="grid">${l.map((c,k)=>(g&&(!k||l[k-1].r!=c.r)?`<h4 class="pkh" style="--rc:${R[c.r].c}">${c.r} · ${l.filter(x=>x.r==c.r).length}</h4>`:"")+cell(c,k)).join("")}</div>`}
 r.innerHTML=h}
function pkRe(){const b=document.getElementById("pkbar");if(b)b.innerHTML=pkBar();pkUp()}
function pkQi(v){pkQ=v;const b=document.getElementById("pkbar");if(b)b.innerHTML=pkBar();pkUp()}
function pkT(r){sfx("click");const i=pkR.indexOf(r);i<0?pkR.push(r):pkR.splice(i,1);pkRe();const g=document.getElementById("pkres");if(g)g.scrollTop=0}
function pkSo(v){sfx("click");pkS=v;pkRe()}
function pkHs(k){sfx("click");pkH=k;pkRe()}
function pkRz(){sfx("click");pkQ="";pkR=[];pkH="all";const q=document.getElementById("pkq");if(q)q.value="";pkRe()}
function pm(){const m=box(),rm=S.team[PICK]?`<button onclick="tr()">Retirer</button>`:"";
 if(!pkAll().length){m.innerHTML=`<div class="mb pm"><h2>Choisis une carte</h2><p>Aucune carte disponible : invoque-en dans l’onglet Gacha !</p><div class="fl">${rm}<button onclick="cm2()">Fermer</button></div></div>`;return}
 m.innerHTML=`<div class="mb pm pkm"><div class="pkt"><h2>Choisis une carte <small>· emplacement ${PICK+1}</small></h2><input id="pkq" class="pkq" type="search" inputmode="search" autocomplete="off" enterkeyhint="search" placeholder="🔍 Rechercher une carte…" value="${String(pkQ).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;")}" oninput="pkQi(this.value)"><div id="pkbar">${pkBar()}</div></div><div id="pkres" class="pkr"></div><div class="fl pkf">${rm}<button onclick="cm2()">Fermer</button></div></div>`;pkUp()}
function tp(k){const c=window.PL[k];S.team[PICK]={n:c.n,sh:c.sh?1:0,it:ciOf(c.n)};save();sfx("click");cm2();render()}
/* Objets d'une carte (depuis la Collection) : ITP=[nom de la carte, case 0/1] */
function ciHTML(c){if(!(S.col[c.n]>0))return"";const e=ciOf(c.n),k=POOL.findIndex(x=>x.n==c.n);
 return `<div class="its ci">${[0,1].map(j=>{const it=e[j]&&itOf(e[j]);return `<button class="is${it?" on":""}" onclick="pi(${k},${j})">${it?it.e:"＋"}</button>`}).join("")}</div><p class="hint">🎒 Objets de la carte · actifs dans tous les modes</p>`}
function ipx(){if(SEL)md();else cm2()}
function pi(k,j){const c=POOL[k];if(!c)return;sfx("click");ITP=[c.n,j];ipm()}
function ipm(){const [n,j]=ITP,c=POOL.find(x=>x.n==n);if(!c)return cm2();const e=ciOf(n),cur=e[j];
 const l=ITEMS.filter(it=>(S.it[it.id]||0)>0||it.id==cur).sort(itSort);
 const tot=e.filter(Boolean).map(itOf).filter(Boolean);
 box().innerHTML=`<div class="mb pm"><h2>🎒 Objet ${j+1}/2</h2><p>${c.n}</p>${tot.length?`<p class="hint">Équipé : ${tot.map(x=>x.e+" "+x.name).join(" · ")}</p>`:""}
 ${l.length?l.map(it=>`<div class="itrow${it.id==cur?" cur":""}" ${itS(it)}><span>${it.e} <b>${it.name}</b> ${itB(it)}<small>${itD(it)}</small></span>${it.id==cur?`<button onclick="ir()">Retirer</button>`:`<button ${itFree(it.id)>0&&itOk(it,n)&&e[1-j]!=it.id?"":"disabled"} onclick="ie('${it.id}')">${!itOk(it,n)?"Cartes "+it.only+" uniquement":e[1-j]==it.id?"Déjà équipé sur cette carte":"Équiper · ×"+itFree(it.id)}</button>`}</div>`).join(""):`<p class="hint">Tu n’as aucun objet.<br>Achète-en dans le Shop → 🧰 Objets.</p>`}
 <div class="fl">${l.length?"":`<button onclick="cm2();SHT='item';tab('shop')">🛒 Aller au shop</button>`}<button onclick="ipx()">Retour</button></div></div>`}
function ie(id){const [n,j]=ITP,e=ciOf(n);if(!n||itFree(id)<=0||!itOk(itOf(id),n)||e[1-j]==id)return;e[j]=id;S.ci[n]=e;fixIt();save();sfx("click");render();ipx()}
function ir(){const [n,j]=ITP,e=ciOf(n);if(!n)return;e[j]=null;if(e[0]||e[1])S.ci[n]=e;else delete S.ci[n];fixIt();save();sfx("click");render();ipx()}
function tr(){S.team[PICK]=null;save();cm2();render()}
const VC={fire:"#ff7a2f",bolt:"#ffe84a",saber:"#ffd34a",staff:"#ffffff",bomb:"#ff9a3c",boom:"#ff4a1c"};
function bacl(x){return x.duoArt?(x.n=="Yunyun"?"carYd":"carRd"):acl(x.n,x.sh)}
function hb(x){const s=Math.max(0,Math.round(x.shd||0)),t=Math.max(x.mh,x.hp+s);return `<div class="bar hb"><div style="width:${x.hp/t*100}%"></div>${s?`<div class="sd" style="width:${s/t*100}%"></div>`:""}</div>`}
function bi(b){return b.i?`<span class="bi ${b.i}"></span>`:b.e}
function bs(d){sfx("click");BST=(BST+d+BN.length)%BN.length;render()}
function bc(){sfx("click");const b=BN[BST],L=POOL.filter(c=>(c.b||0)==BST),f=w=>String(w).replace(".",",");
 box().innerHTML=`<div class="mb pm"><h2>${bi(b)} ${b.n}</h2>`+["LR","UR","SSR","SR","R","N"].map(r=>`<h4 class="bh">${r} · ${f(R[r].w)} %</h4><div class="grid">${L.filter(c=>c.r==r).map(c=>kard(c,0,S.col[c.n]?"":"lock")).join("")}</div>`).join("")+`<h4 class="bh">SEC · ${f(R.SEC.w)} %</h4><p class="hint">❓ Carte secrète : ???</p><div class="fl"><button onclick="cm2()">Fermer</button></div></div>`}
function rb(){if(TAB=="bt"){render();dkPos();if(window.FIO&&document.getElementById("dt"))fiche()}}
function hs(s){let h=7;for(const q of s)h=(h*31+q.charCodeAt(0))%100003;return h}
function has(u,p){return u.ps.includes(p)}
function spd(u){return u.spd*(has(u,"cel")?1.3:1)*(u.slt>0?1-(u.slw||0)/100:1)*cm(u,"spd")*(u.spt>0?1+(u.spb||0)/100:1)*(1+.05*(u.sps||0))}
function av(u){return[0,1,2].filter(k=>k==0?u.bcd<=0:k==1?u.cd<=0:u.ch>=u.need&&(!u.mv[2].rez||canRez(u))&&!(u.mv[2].dkult&&u.ut>0)&&(!u.mv[2].ex||(u.side=="p"?B.P:B.E).some(z=>z!==u&&z.hp>0)))}
const sl=ms=>new Promise(r=>setTimeout(r,ms));
const ICO={p:["🗡️","⚔️","💥"],s:["✨","🔮","🌠"]},PI="💠";
function mi(m,k){return ICO[m.t][k]||"✨"}
function icoRow(u,s){return `<div class="ico">${u.mv.map((m,k)=>`<button onclick="dt('${s}',${k})"><i>${mi(m,k)}</i><small>${m.nm}</small></button>`).join("")}<button class="pa${u.ps.length?"":" none"}" onclick="dt('${s}','p')"><i>${PI}</i><small>Passif${u.ps.length>1?"s":""}</small></button></div>`}
function dbx(h){let d=document.getElementById("dt");if(!d){d=document.createElement("div");d.id="dt";d.onclick=e=>{if(e.target==d)dc()};document.body.appendChild(d)}d.innerHTML=`<div class="dp">${h}</div>`}
function stH(u,live){const L=live&&B,v=(b,e)=>e>b?`${e} ▲`:e<b?`${e} ▼`:b,
 a=L?v(u.atk,Math.round(eatk(u))):u.atk,d=L?v(u.def,Math.round(edef(u))):u.def,
 sd=L?v(u.sdf,Math.round(esdf(u))):u.sdf,sp=L?v(u.spd,Math.round(spd(u))):u.spd;
 return `<div class="sg"><span>❤️ PV<b>${live?u.hp+"/":""}${u.mh}</b></span><span>🗡️ Attaque<b>${a}</b></span><span>✨ Att. spé<b>${L?v(u.spa,Math.round(u.spa*cm(u,"spa"))):u.spa}</b></span><span>🛡️ Défense<b>${d}</b></span><span>🔰 Déf. spé<b>${sd}</b></span><span>⚡ Vitesse<b>${sp}</b></span></div>`}
function stx(u){const b=[],m=[],A=B?(u.side=="p"?B.P:B.E):[],t=n=>n+" tour"+(n>1?"s":"");
 if(u.shd>0)b.push(`🛡️ Bouclier : ${Math.round(u.shd)} PV`);
 if(has(u,"dkp"))b.push(`🛡️ Dégâts subis −${Math.round(dkRed(u)*100)} % (Endurance de croisée)`);
 if(u.tnt>0)b.push("📣 Provocation : attire toutes les attaques (1er tour)");
 if(u.adv>0)b.push(`🟡 Je dois encaisser les attaques ! : dégâts subis −80 % et +10 % de bouclier par tour (${t(u.adv)})`);
 if(u.ut>0)b.push(`📣 Croisé indestructible : attire toutes les attaques, dégâts subis −${u.ut>=2?80:30} % (${t(u.ut)})`);
 if(u.dkb>0)b.push(`🗡️ Attaque +${u.dkb} % (Croisé indestructible, ${t(u.dkbt||1)})`);
 if(u.blk)m.push("🌫️ Attaque aveuglée : dégâts de la prochaine attaque −50 %");
 if(u.sdb>0)b.push(`🔰 Défense spéciale +20 % (${t(u.sdb)})`);
 if(A.some(a=>a.hp>0&&has(a,"emp")))b.push("🔰 Défense spéciale +5 % (Employé dévoué)");
 if(A.some(a=>a.hp>0&&has(a,"mit")))b.push("🎯 Coup critique +10 % (Aura du héros)");
 if(has(u,"meg")&&u.sdm)b.push(`💥 Dégâts spéciaux +${10*u.sdm} % (Passion de l’explosion ×${u.sdm})`);
 if(u.ovc)b.push("💥 Explosion retenue : ultime +50 % et touche tous les ennemis");
 if(u.rvb)b.push("🔥 Rival : +20 % dans toutes les stats");
 if(B&&B.nx&&B.nx[u.side]>0)b.push(`⬆️ Prochaine attaque de l’équipe : +${Math.round(B.nx[u.side]*100)} % de dégâts`);
 if(u.spt>0)b.push(`⚡ Vitesse +${u.spb} % (${t(u.spt)})`);
 if(u.ak)b.push(`🗡️ Attaque +${5*u.ak} % (Expérience d’aventurier ×${u.ak})`);
 if(has(u,"gbo")&&Math.round(25*(1-u.hp/u.mh))>0)b.push(`🗡️ Attaque +${Math.round(25*(1-u.hp/u.mh))} % (Grande bouche)`);
   if(u.dft>0)m.push("🛡️ Défense −10 % (jusqu’à son prochain tour)");
  if(u.jd>0)m.push(`💞 Attaque jointe : défense et déf. spé −50 % (${t(u.jd)})`);
 if(u.cur&&u.cur.t>0)m.push(`☠️ Malédiction : ${({atk:"Attaque",spa:"Att. spé",def:"Défense",sdf:"Déf. spé",spd:"Vitesse"})[u.cur.k]} −20 % (${t(u.cur.t)})`);
 if(u.slt>0)m.push(`🐌 Vitesse −${u.slw} % (${t(u.slt)})`);
 if(u.imm>0)m.push(u.frz?`❄️ Gelé : passe ${u.imm} tour${u.imm>1?"s":""} (puis vitesse −25 %)`:"⛓️ Immobilisé : passe "+(u.imm>1?u.imm+" tours":"son prochain tour"));
 if(u.brn>0)m.push(`🔥 Brûlure : −10 % PV max par tour (${t(u.brn)})`);
 if(u.rev>0)m.push(`👁️ Révélé : ne peut plus esquiver (${t(u.rev)})`);
 if(u.sdd>0)m.push(`🔰 Défense spéciale −20 % (${t(u.sdd)})`);
 if(u.dfd)m.push(`🛡️ Défense −${5*u.dfd} (×${u.dfd})`);
  if(u.dgt>0)b.push(`⚔️ Dégâts et dégâts spé +${u.dgb||0} % (Sacred water, ${t(u.dgt)})`);
  if(u.sps)b.push(`⚡ Vitesse +${5*u.sps} % (Bénédiction d’Aqua ×${u.sps}/3)`);
  if(has(u,"cel"))b.push("⚡ Vitesse +30 % (Célérité)");
  if(has(u,"rag")&&u.hp<u.mh/2)b.push("🔥 Dégâts +30 % (Rage : PV sous 50 %)");
  (u.pb||[]).forEach(x=>b.push(x));
  if(u.pull>0)b.push("🏹 Attirera la prochaine attaque visant Megumin (tant qu’elle est immobilisée)");
  if(u.twm&&u.twm!=1)(u.twm>1?b:m).push(`🗼 Puissance de l’étage ×${u.twm.toFixed(2)} : PV et attaques ×${u.twm.toFixed(2)}, défenses ×${(1+(u.twm-1)/2).toFixed(2)}`);
  if(u.bcd>0)m.push("💪 Force brute : attaque de base indisponible à son prochain tour");
  {const kz={atk:0,spa:0,def:0,sdf:0,spd:0},ic={atk:"🗡️",spa:"✨",def:"🛡️",sdf:"🔰",spd:"⚡"};
   if(B)(B.stq||[]).forEach(e=>{if(e.t<=0)return;const gain=e.u===u,s2=SK.map(q=>ic[q]+(gain?"+":"−")+e.d[q]).join(" ");
    if(gain){SK.forEach(q=>kz[q]+=e.d[q]);b.push(`🏹 Butin volé à ${e.x.n} : ${s2} (${t(e.t)})`)}else if(e.x===u){SK.forEach(q=>kz[q]-=e.d[q]);m.push(`🏹 Stats volées par ${e.u.n} : ${s2} (${t(e.t)})`)}});
   if(u.o)SK.forEach(q=>{const d=u[q]-u.o[q]-kz[q];if(d>0)b.push(`${ic[q]} ${SL[q]} +${d} (stat volée)`);else if(d<0)m.push(`${ic[q]} ${SL[q]} −${-d} (stat volée)`)})}
 const l=a=>a.length?a.map(x=>`<p>${x}</p>`).join(""):`<p class="hint" style="text-align:left">Aucun</p>`;
 return `<div class="fxl"><h4>✅ Bonus actuels</h4>${l(b)}<h4>⚠️ Malus actuels</h4>${l(m)}</div>`}
function fiche(u){if(u)window.FU=u;u=window.FU;if(!u)return;window.FIO=1;
 dbx(`${bacl(u)?`<div class="ca pic ${bacl(u)}"></div>`:`<div class="di">${u.e}</div>`}<h3>${u.n}</h3><p>${u.r} · ${u.side=="p"?"ton équipe":"adversaire"}</p>${u.itn?`<p>🎒 ${u.itn}</p>`:""}${stH(u,1)}${stx(u)}${icoRow(u,"f")}<p class="hint">Touche une icône pour le détail</p><div class="fl"><button onclick="dc()">Fermer</button></div>`)}
function dt(s,k){sfx("click");window.FIO=0;const u=s=="c"?window.CU:s=="f"?window.FU:B&&B.info;if(!u)return;let h;
 if(k=="p")h=`<div class="di">${PI}</div><h3>Passifs</h3>${u.ps.length?u.ps.map(p=>`<p><b>${PS[p][0]}</b><br>${PS[p][1]}</p>`).join(""):"<p>Aucun passif</p>"}`;
 else{const m=u.mv[k],ph=m.t=="p";
  h=`<div class="di">${mi(m,k)}</div><h3>${m.nm}</h3><p>${["Attaque de base","Attaque avancée","Attaque ultime"][k]} · ${m.sup||m.all?"Soutien":ph?"Physique":"Spécial"}</p>${m.ds?`<p>${m.ds}</p>`:`<p>💥 Puissance : ${m.pw}</p><p>${ph?"Utilise 🗡️ "+u.atk+" contre 🛡️ de la cible":"Utilise ✨ "+u.spa+" contre 🔰 de la cible"}</p>`}<p>${k==0?"Utilisable à volonté"+(has(u,"bru")?" · Force brute : +40 % de dégâts, mais 1 tour de pause après usage":""):k==1?"⏳ Recharge : "+m.cd+" tours":"⚡ Se charge en infligeant ou en subissant des dégâts : "+u.need+" requis, remis à zéro après usage"}</p>`}
 dbx(h+`<div class="fl">${s=="f"?'<button onclick="fiche()">← Retour</button>':""}<button onclick="dc()">Fermer</button></div>`)}
function dc(){window.FIO=0;const d=document.getElementById("dt");if(d)d.remove()}
function lk(){return !!(B&&!B.over)}
/* Équilibrage booster Konosuba : cd = recharge de l’attaque avancée (tours) · nd = dégâts infligés + reçus nécessaires à l’ultime (pour les PV de base) */
const BAL={
 "Luna":{cd:2,nd:60},
 "Sena":{cd:2,nd:80},
 "Keith":{cd:2,nd:85},
 "Grenouille géante":{cd:2,nd:64},
 "Yunyun":{cd:2,nd:145},
 "Mitsurugi":{cd:3,nd:135},
 "Beldia":{cd:2,nd:90},
 "Dust":{cd:2,nd:100},
 "Chris":{cd:2,nd:65},
 "Eris":{cd:3,nd:90},
 "Vanir":{cd:2,nd:165},
 "Darkness":{cd:3,nd:130},
 "Wiz":{cd:3,nd:210},
 "Aqua":{cd:3,nd:76},
 "Satou Kazuma":{cd:3,nd:70},
 "Megumin":{cd:3,nd:365},
 "Wolbach":{cd:4,nd:295}};
/* Durée des combats : multiplicateur de PV de toutes les unités (les jauges d’ultime augmentent d’un facteur NDM, moins vite que les PV pour garder des ultimes atteignables) */
let HPM=2.5,NDM=1.5;const EPUI=12;
function mkU(c,side,sh){const u=mkU0(c,side,sh),K=c.kit&&KITS[c.n];
 if(K){u.mh=u.hp=K.mh;u.atk=K.atk;u.spa=K.spa;u.def=K.def;u.sdf=K.sdf;u.spd=K.spd;u.ps=[...K.ps];u.mv=K.mv.map(m=>({...m}));u.need=Math.round(u.mh*(u.ndr||.8))}
 const Bl=BAL[c.n];if(Bl&&!(c.b>0)){u.ndr=Bl.nd/u.mh;u.need=Bl.nd;if(u.mv[1])u.mv[1].cd=Bl.cd}
 if(HPM!=1){u.mh=u.hp=Math.round(u.mh*HPM);u.need=Math.round(u.need*NDM);u.ndr=u.need/u.mh}
 u.bk=c.b||0;return u}
function mal(u){return u.blk>0||u.slt>0||u.imm>0||u.dfd>0||u.dft>0||u.rev>0||u.sdd>0||u.brn>0||(u.cur&&u.cur.t>0)}
function cm(u,k){return u.cur&&u.cur.t>0&&u.cur.k==k?.8:1}
function eatk(u){return u.atk*(1+(u.dkb||0)/100)*(1+.05*(u.ak||0)+(has(u,"gbo")?.25*(1-u.hp/u.mh):0))*cm(u,"atk")}
function edef(u){return Math.max(0,u.def-5*(u.dfd||0))*(u.dft>0?.9:1)*(u.jd>0?.5:1)*cm(u,"def")}
function esdf(u){const A=u.side=="p"?B.P:B.E;return cm(u,"sdf")*(u.sdd>0?.8:1)*(u.jd>0?.5:1)*u.sdf*(1+(A.some(a=>a.hp>0&&has(a,"emp"))?.05:0)+(u.sdb>0?.2:0))}
function mkU0(c,side,sh){const H=hs(c.k||c.n),ri=RK.indexOf(c.r),pw=1+ri*.08,ph=H%2==0,th=["Pétale","Flamme","Vague"][c.b||0],
 mh=c.h*12+40,ma=c.a*8+14,sb=c.a*4+10,df=c.h*3+14,T=ph?"p":"s",t2=H%3==0?(ph?"s":"p"):T,nm=(t,l)=>VB[t][l][H%3]+" "+th,ps=[],np=[H%2,1,1,2,2,3,3][ri];
 for(let k=0;ps.length<np;k++){const p=PK[(H+k*5)%PK.length];if(!ps.includes(p))ps.push(p)}
 return{n:c.n,r:c.r,sh:sh?1:0,e:sh?(ALT[c.n]||c.s):c.e,side,mh,hp:mh,atk:ph?ma:sb,spa:ph?sb:ma,def:df+(ph?6:-4),sdf:df+(ph?-4:6),spd:35+(H*7)%45+ri*3,
  mv:[{k:0,t:T,nm:nm(T,0),pw:Math.round(40*pw)},{k:1,t:t2,nm:nm(t2,1),pw:Math.round(70*pw),cd:ri>=2?3:2},{k:2,t:T,nm:nm(T,2),pw:Math.round(120*pw)}],
  ps,cd:0,bcd:0,ch:0,need:Math.round(mh*.8),fx:""}}
function ko(u){if(u.hp<=0&&!u.dead&&has(u,"kzr")&&!u.kzu&&(u.side=="p"?B.P:B.E).filter(z=>z!==u&&z.bk===0).length>=2){u.kzu=1;u.hp=Math.round(u.mh*.3);u.imm=0;u.frz=0;u.brn=0;u.fx="✨ "+u.hp;B.log.push(`✨ ${u.e} ${u.n} revient à la vie avec 30 % de ses PV (${u.hp}) !`);return}if(u.hp<=0&&!u.dead){u.hp=0;u.dead=1;B.log.push(`💀 ${u.n} est K.O.`);(u.side=="p"?B.P:B.E).forEach(v=>{if(v.hp>0&&has(v,"ven")&&!(v.ut>0))v.ch+=30;if(v.hp>0&&v!==u&&has(v,"wsa"))wolGrief(v,u)})}}
/* Affichage des dégâts au-dessus d’un personnage : cumule TOUS les coups reçus pendant la même action (attaques multi-coups, critique bonus…)
   et indique aussi le bouclier absorbé (avant : seul le dernier coup, après absorption du bouclier, était affiché).
   Le cumul repart de zéro dès que le texte affiché a été effacé ou remplacé (début de chaque action). */
function dfx(d,n,ab,cr){const k=d.dfk,s=k&&d.fx===k.t?k:{n:0,ab:0,cr:0,h:[]};s.n+=n;s.ab+=ab;if(cr)s.cr=1;
 /* chaque coup est listé séparément (attaques multi-coups : « −12 −13 −15 » puis le total), au lieu d’un seul chiffre */
 (s.h=s.h||[]).push({n,ab,cr:cr?1:0});
 const one=h=>(h.cr?"💥":"")+(h.n>0?"−"+h.n+(h.ab>0?" 🛡️−"+h.ab:""):h.ab>0?"🛡️−"+h.ab:"🛡️");
 if(s.h.length<2)s.t=(s.cr?"💥":"")+(s.n>0?"−"+s.n+(s.ab>0?" 🛡️−"+s.ab:""):s.ab>0?"🛡️−"+s.ab:"🛡️");
 else s.t=s.h.map(one).join(" ")+"\n= "+(s.n>0?"−"+s.n+(s.ab>0?" 🛡️−"+s.ab:""):s.ab>0?"🛡️−"+s.ab:"🛡️");
 d.fx=s.t;d.dfk=s}
function hit(a,d,mv){
 hit.ab=0;hit.crit=0;hit.dg=0;if(dgc(d)>0&&!(d.rev>0)&&Math.random()<dgc(d)){d.fx="💨";hit.dg=1;return 0}
 let x=mv.pw*(mv.t=="p"?eatk(a):a.spa*cm(a,"spa"))/((mv.t=="p"?edef(d):esdf(d))*(1-(mv.pen||0))+60);
 if(has(a,"rag")&&a.hp<a.mh/2)x*=1.3;
 if(has(a,"aut")&&mal(d))x*=1.1;
 if(has(a,"mit")&&d.boss)x*=1.1;
 if(has(a,"meg")&&mv.t=="s")x*=1+.1*(a.sdm||0);
 x*=hit.bm||1;if(a.blk)x*=.5;if(a.dgt>0)x*=1+(a.dgb||0)/100;
 hit.crit=0;const cc=(mv.crit||0)+((a.side=="p"?B.P:B.E).some(z=>z.hp>0&&has(z,"mit"))?.1:0);if(cc>0&&Math.random()<cc){x*=2;hit.crit=1}
 if(mv.k==0&&has(a,"bru"))x*=1.4;
 if(mv.t=="p"&&has(d,"arm")||mv.t=="s"&&has(d,"voi"))x*=.85;
 if(has(d,"dkp"))x*=1-dkRed(d);
 let n=Math.max(1,Math.round(x*(.9+Math.random()*.2))),ab=0;
 if(d.shd>0){ab=Math.min(Math.round(d.shd),n);d.shd=Math.max(0,d.shd-ab);n-=ab}
 hit.ab=ab;
 if(n>=d.hp&&has(d,"ten")&&!d.tu){d.tu=1;n=Math.max(0,d.hp-1);B.log.push(`${d.e} ${d.n} résiste (Ténacité) !`)}
 d.hp-=n;dfx(d,n,ab,hit.crit);
 /* Darkness : sa jauge d’ultime ne se charge pas pendant « Croisé indestructible » (u.ut>0) */
 if(!(a.ut>0))a.ch+=(n+ab)*(has(a,"cha")?1.5:1);if(!(d.ut>0))d.ch+=(n+ab)*(has(d,"cha")?1.5:1);
 if(has(a,"lic")&&mv.t=="s")a.hp=Math.min(a.mh,a.hp+Math.round(n*.1));
 if(has(a,"vam"))a.hp=Math.min(a.mh,a.hp+Math.round(n*.2));
 if(mv.k==2&&has(d,"mas")){const r=Math.round(n*.15);a.hp-=r;a.fx="−"+r;B.log.push(`🎭 Masque de Vanir renvoie ${r} dégâts à ${a.e} ${a.n}`)}
 if(mv.t=="p"&&has(d,"eps")){const r=Math.round(n*.1);a.hp-=r;a.fx="−"+r}
 if(d.hp>0&&d.hp<d.mh*.2&&!d.fz&&(d.side=="p"?B.P:B.E).some(z=>z.hp>0&&has(z,"for"))){d.fz=1;const hh=Math.round(d.mh*.15);d.hp=Math.min(d.mh,d.hp+hh);B.log.push(`🍀 Déesse de la fortune : ${d.e} ${d.n} est soigné (+${hh})`)}
 if(has(a,"gre"))d.dfd=Math.min(5,(d.dfd||0)+1);
 ko(d);ko(a);return n}
function doAct(u,k,t){const mv=u.mv[k];B.la=null;if(has(u,"meg")&&k!=2&&u.ch>=u.need)u.ovc=1;if(k==1)u.cd=mv.cd;if(k==0&&has(u,"bru"))u.bcd=2;
 if(mv.self)t=u;if(!mv.sup&&!mv.all){const tk=tauntOf(u);if(tk)t=tk}kzQ(u,k,mv.sup||mv.all?null:t);
 if(mv.blind){t.blk=1;t.fx="🌫️";u.vs=mv.vfx;t.va=mv.vfx;if(mv.pre)B.la={u,mv};B.log.push(`${u.e} ${u.n} → ${mv.nm} sur ${t.e} ${t.n} : tous ses coups ratent… mais ${t.n} est aveuglé (dégâts de sa prochaine attaque −50 %)`);if(!mv.pre)sfx("click");return}
 if(mv.sup){const p=[];if(mv.dkadv||mv.dkult){dkSelf(u,k,mv);return}
  if(mv.dgb){const AL=(u.side=="p"?B.P:B.E).filter(x=>x.hp>0);AL.forEach(x=>{x.dgb=mv.dgb;x.dgt=2;x.fx="⚔️+"+mv.dgb+" %";if(mv.vfx)x.va=mv.vfx});p.push("⚔️ dégâts et dégâts spé +"+mv.dgb+" % pendant 2 tours")}
  if(mv.rez){t.hp=Math.round(t.mh*mv.rez/100);t.dead=0;t.shd=0;t.ch=0;t.slt=0;t.imm=0;t.frz=0;t.brn=0;t.rev=0;t.sdd=0;t.dfd=0;t.dft=0;t.jd=0;t.cur=null;t.sdb=0;t.spt=0;u.rzu=1;p.push("✨ ressuscité ("+t.hp+" PV)")}
  if(mv.sh){const g=Math.round(t.mh*mv.sh/100);t.shd=Math.min(t.mh,Math.round((t.shd||0)+g));p.push("🛡️ +"+g)}
  if(mv.sb){t.sdb=2;p.push("🔰 +"+mv.sb+" %")}
  if(mv.heal){const h=Math.min(t.mh-t.hp,Math.round(t.mh*mv.heal/100));t.hp+=h;p.push("💚 +"+h+" PV")}
  if(mv.spb){t.spb=mv.spb;t.spt=2;p.push("⚡ +"+mv.spb+" %")}
  if(mv.ug){const pc=(mv.ugs||[]).includes(t.n)?mv.ugb:mv.ug;if(t.ut>0)p.push("⚡ jauge bloquée (ultime en cours)");else{t.ch=Math.min(t.need,t.ch+Math.round(t.need*pc/100));p.push("⚡ jauge d’ultime +"+pc+" %")}}
   if(k==2)u.ch=0;t.fx=p[0];if(mv.vfx){u.vs=mv.vfx;t.va=mv.vfx;if(mv.pre)B.la={u,mv}}
  B.log.push(`${u.e} ${u.n} → ${mv.nm} sur ${mv.dgb?"toute l’équipe":t.e+" "+t.n} (${p.join(" · ")})`);if(!mv.pre)sfx(k==2?"ult":"click");return}
 if(mv.all){const F=(u.side=="p"?B.E:B.P).filter(x=>x.hp>0);F.forEach(x=>{x.slw=Math.max(x.slt>0?x.slw||0:0,mv.sl);x.slt=2;x.fx="🐌"});if(mv.vfx){u.vs=mv.vfx;F.forEach(x=>{x.va=mv.vfx});if(mv.pre)B.la={u,mv}}B.log.push(`${u.e} ${u.n} → ${mv.nm} (🐌 vitesse −${mv.sl} % sur tous les ennemis)`);sfx("hit");return}
 hit.bm=1+((B.nx&&B.nx[u.side])||0);const bmv=hit.bm;if(B.nx)B.nx[u.side]=0;
 const L=B.log.length,tg=[t];
 if(mv.kn){const F=(u.side=="p"?B.E:B.P).filter(x=>x.hp>0);tg.push(F[Math.random()*F.length|0])}
 if(mv.aoe)(u.side=="p"?B.E:B.P).filter(x=>x.hp>0&&x!=t).sort(()=>Math.random()-.5).slice(0,mv.aoe-1).forEach(x=>tg.push(x));
 let n=0,ab=0,cr=0,dg=0;const sx=[];
 const adj=new Set(),FE=(u.side=="p"?B.E:B.P),mp=mv.adj&&u.ovc?1.5:1;
 if(mv.adj){if(u.ovc)FE.forEach(x=>{if(x.hp>0&&x!=t){tg.push(x);adj.add(x)}});else{const i=FE.indexOf(t);[i-1,i+1].forEach(j=>{const x=FE[j];if(x&&x.hp>0){tg.push(x);adj.add(x)}})}}
 {const tk=tauntOf(u);if(tk){tg.length=0;tg.push(tk);adj.clear()}}
 {const kz=(u.side=="p"?B.E:B.P).find(z=>z.hp>0&&z.pull>0&&has(z,"kzm")),i=kz?tg.findIndex(x=>x.n=="Megumin"):-1;if(i>=0){const m=tg[i];kz.pull=0;kz.atr=1;if(adj.has(m)){adj.delete(m);adj.add(kz)}if(tg.includes(kz))tg.splice(i,1);else tg[i]=kz;B.log.push(`${kz.e} ${kz.n} attire l’attaque visant ${m.n} !`)}}
 const W0=tg.filter(x=>x.hp>0),pwv=mv.wdec?Math.max(mv.wmin||60,mv.pw-mv.wdec*(u.wuse||0)):mv.pw;for(const x of tg){const mm=adj.has(x)?{...mv,pw:pwv*mp/2}:{...mv,pw:pwv*mp};if(mv.dm)mm.pw=isDM(x)?mv.dm[0]:mv.dm[1];if(mv.ib&&x.imm>0)mm.pw*=1+mv.ib;if(mv.rv)x.rev=2;if(mv.st==1)sx.push(stealB(u,x));for(let j=0,H=(u.lh=mv.h2&&Math.random()<mv.h2?2:(mv.hits||1));j<H&&x.hp>0;j++){n+=hit(u,x,mm);ab+=hit.ab||0;cr+=hit.crit||0;dg+=hit.dg||0}
  if(x.hp>0){if(mv.stl)sx.push(kzSteal(u,x,mv.stl));if(mv.sl){x.slw=Math.max(x.slt>0?x.slw||0:0,mv.sl);x.slt=2}if(mv.imm!=null&&Math.random()<mv.imm)x.imm=Math.max(x.imm||0,1);if(mv.fz!=null&&Math.random()<mv.fz){x.imm=Math.max(x.imm||0,Math.random()<.5?1:2);x.frz=1}if(mv.sdd)x.sdd=2;if(mv.brn!=null&&Math.random()<mv.brn)x.brn=2;if(mv.cu){const K=["atk","spa","def","sdf","spd"];let bk=K[0];K.forEach(q=>{if(x[q]>x[bk])bk=q});x.cur={k:bk,t:2}}}}
 if(mv.st==2)(u.side=="p"?B.E:B.P).filter(x=>x.hp>0).forEach(x=>sx.push(stealL(u,x)));
 if(mv.sd)u.dft=1;if(mv.wdec||mv.kheal)wolKill(u,mv,W0.filter(x=>x.hp<=0).length);
 for(const x of tg){if(x.hp>0&&has(x,"dkp")){const h=Math.min(x.mh-x.hp,Math.round(x.mh*.05));if(h>0){x.hp+=h;B.log.push(`💚 ${x.e} ${x.n} (Endurance de croisée) récupère ${h} PV`)}}if(x.ut>0)x.uhc=(x.uhc||0)+1}
 if(u.blk)u.blk=0;B.P.forEach(z=>z.atr=0);B.E.forEach(z=>z.atr=0);
 if(mv.vfx){u.vs=mv.vfx;tg.forEach(x=>{x.va=mv.vfx});if(mv.pre)B.la={u,mv}}
  if(mv.selfimm)u.imm=Math.max(u.imm||0,mv.selfimm);
 if(mv.selfimm&&has(u,"meg")){const kz=(u.side=="p"?B.P:B.E).find(z=>z.hp>0&&has(z,"kzm"));if(kz){u.imm=Math.ceil(u.imm/2);kz.pull=1;B.log.push(`${kz.e} ${kz.n} aide ${u.n} : immobilisation divisée par 2 (${u.imm} tours) et il attirera la prochaine attaque qui la vise`)}}
 if(has(u,"meg")){u.sdm=(u.sdm||0)+1;if(k==2)u.ovc=0}
 if(mv.nxb||(has(u,"tal")&&k==1)){B.nx=B.nx||{p:0,e:0};B.nx[u.side]+=(mv.nxb||0)+(has(u,"tal")&&k==1?.1:0)}
 if(has(u,"exp"))u.ak=Math.min(3,(u.ak||0)+1);
 if(k==2)u.ch=0;B.log.splice(L,0,`${u.e} ${u.n} → ${mv.nm} sur ${tg.map(x=>x.e+" "+x.n).join(", ")} (−${n}${ab?" · 🛡️ −"+ab:""}${cr?" · 💥 critique":""}${dg?" · 💨 esquive":""}${sx.length?" · 🥷 "+sx.join(", "):""}${bmv>1?" · ⬆️ +"+Math.round((bmv-1)*100)+" %":""}${mv.dm?(isDM(t)?" · 😈 démon / mort-vivant : 350 %":" · cible normale : 150 %"):""})`);
 if(!mv.pre)sfx(k==2?"ult":"hit");
 if(!B.E.some(x=>x.hp>0))B.over="p";else if(!B.P.some(x=>x.hp>0))B.over="e";
 if(B.over){sfx(B.over=="p"?"win":"lose");if(B.over=="p")(B.tw?twWin:frWin)()}}
function btAI(u){const dA=(x,k,t)=>k==2?(B.pend=()=>doAct(x,k,t)):doAct(x,k,t);const a=av(u),tg=B.P.filter(x=>x.hp>0);
 const k=a.includes(2)?2:a.includes(1)&&Math.random()<.8?1:a.includes(0)?0:a.includes(1)?1:-1;
 if(k<0){B.log.push(`${u.e} ${u.n} se repose.`);return}
 if(u.mv[k].ug){const m=u.mv[k],al=B.E.filter(x=>x!==u&&x.hp>0),pr=x=>(m.ugs||[]).includes(x.n)?1:0;return dA(u,k,al.sort((p,q)=>pr(q)-pr(p)||q.ch/q.need-p.ch/p.need)[0])}if(u.mv[k].sup){const al=B.E.filter(x=>u.mv[k].rez?x.hp<=0:x.hp>0);return dA(u,k,al.reduce((m,x)=>x.hp/x.mh<m.hp/m.mh?x:m))}
 dA(u,k,Math.random()<.6?tg.reduce((m,x)=>x.hp<m.hp?x:m):tg[Math.random()*tg.length|0])}
function btStart(){const T=S.team.filter(Boolean);if(!T.length)return;sfx("click");
 const P=T.map(t=>applyIt(mkU(POOL.find(c=>c.n==t.n),"p",t.sh),ciOf(t.n))),pl=[...POOL],E=[];
 while(E.length<P.length)E.push(mkU(pl.splice(Math.random()*pl.length|0,1)[0],"e",Math.random()<.001));
 B={P,E,round:1,order:[],cur:null,mv:null,info:null,log:["Le combat commence !"],over:null,res:null};btRun().catch(e=>console.error(e));render()}
async function btRun(){const b=B;
 if(!b.rvd){b.rvd=1;kzInit(b);[...b.P,...b.E].forEach(u=>{if(has(u,"dkp")){u.tnt=1;b.log.push(`📣 ${u.e} ${u.n} attire toutes les attaques ce tour-ci !`)}});const A=[...b.P,...b.E];if(A.some(z=>z.n=="Megumin"))A.forEach(u=>{if(has(u,"riv")){u.mh=Math.round(u.mh*1.2);u.hp=u.mh;for(const q of["atk","spa","def","sdf","spd"])u[q]=Math.round(u[q]*1.2);u.need=Math.round(u.mh*(u.ndr||.8));u.rvb=1;b.log.push(`🔥 Rival : ${u.n} gagne +20 % dans chaque stat !`)}})}
 if(!b.o0){b.o0=1;[...b.P,...b.E].forEach(u=>{u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd}})}
  while(!b.over&&B===b){
  b.order=[...b.P,...b.E].filter(u=>u.hp>0).sort((x,y)=>spd(y)-spd(x)||Math.random()-.5);
  for(const u of b.order){
   if(B!==b||b.over)return;if(u.hp<=0)continue;
   [...b.P,...b.E].forEach(x=>{x.fx="";x.va=x.vs=""});b.cur=u;b.mv=null;b.info=u;u.dft=0;rb();await duoCheck(b);if(B!==b||b.over)return;rb();
   if(u.imm>0){u.imm--;if(u.jd>0)u.jd--;b.log.push(`${u.frz?"❄️":"⛓️"} ${u.e} ${u.n} est ${u.frz?"gelé":"immobilisé"} et passe son tour.`);if(!u.imm&&u.frz){u.frz=0;u.slw=25;u.slt=2}rb();await sl(900);continue}
   if(has(u,"wso")&&!u.wsd&&(u.side=="p"?b.P:b.E).filter(z=>z.hp>0).length==1){u.wsd=1;await wolSolo(u);if(B!==b)return;await sl(900);continue}
    if(u.side=="e"){await sl(800);if(B!==b||b.over)return;if(duoOK(u)){await duoSeq(u);if(B!==b)return}else{btAI(u);if(b.pend){const f=b.pend;b.pend=null;await ultIntro(u,u.mv[2]);if(B!==b)return;f()}const po=await castAnim();if(B!==b)return;rb();po&&po();await kzChain()}}
   else if(av(u).length)await new Promise(r=>{b.res=r;rb()});
   else{b.log.push(`${u.e} ${u.n} ne peut pas agir.`);rb()}
   if(B!==b)return;await sl(900)}
  if(b.over)return;
  for(const u of [...b.P,...b.E]){if(u.hp<=0)continue;wolTick(u);if(u.cd>0)u.cd--;if(u.tnt>0)u.tnt--;dkTick(u);if(u.bcd>0)u.bcd--;if(u.sdb>0)u.sdb--;if(u.dgt>0)u.dgt--;if(u.slt>0)u.slt--;if(u.spt>0)u.spt--;if(u.rev>0)u.rev--;if(u.sdd>0)u.sdd--;if(u.cur&&u.cur.t>0)u.cur.t--;if(has(u,"reg"))u.hp=Math.min(u.mh,u.hp+Math.round(u.mh*.06));if(has(u,"cim"))u.hp=Math.min(u.mh,u.hp+Math.round(u.mh*.05));if(has(u,"aqp"))aquaPas(u);if(u.brn>0){u.brn--;const bd=Math.max(1,Math.round(u.mh*.1));u.hp-=bd;u.fx="🔥−"+bd;b.log.push(`🔥 ${u.e} ${u.n} subit la brûlure (−${bd})`);ko(u)}}
  if(b.round>=EPUI){const pc=Math.min(50,5*(b.round-EPUI+1));for(const u of[...b.P,...b.E])if(u.hp>0){const d=Math.max(1,Math.round(u.mh*pc/100));u.hp-=d;u.fx="⌛−"+d;ko(u)}b.log.push(`⌛ Épuisement : toutes les unités perdent ${pc} % de leurs PV max`)}
   kzTick();chkOver();if(b.over){rb();return}
  b.round++;b.log.push(`— Tour ${b.round} —`)}}
function btDo(i){const b=B;if(!b||!b.res||b.mv==null)return;const t=(b.cur.mv[b.mv].sup?b.P:b.E)[i];if(!t||(b.cur.mv[b.mv].ex&&t===b.cur)||(b.cur.mv[b.mv].rez?t.hp>0:t.hp<=0))return;
 const u=b.cur,k=b.mv,r=b.res;b.mv=null;b.res=null;
 const go=()=>{if(B!==b)return;doAct(u,k,t);
  if(b.la)castAnim().then(async po=>{if(B===b){rb();po&&po()}await kzChain();r()});else{rb();kzChain().then(r)}};
 if(k==2)ultIntro(u,u.mv[2]).then(go);else go()}
function btMove(k){const b=B;if(!b||!b.res||b.over)return;if(b.mv===k){sfx("click");b.mv=null;rb();return}/* re-cliquer sur l’attaque choisie = la désélectionner */
 if(!av(b.cur).includes(k))return;sfx("click");b.mv=k;
 const mm=b.cur.mv[k];if(mm.self){btDo(b.P.indexOf(b.cur));return}if(!mm.sup&&!mm.all){const tk=tauntOf(b.cur);if(tk){btDo(b.E.indexOf(tk));return}}
 const al=(mm.sup?b.P:b.E).map((u,i)=>(mm.rez?u.hp<=0:u.hp>0)&&!(mm.ex&&u===b.cur)?i:-1).filter(i=>i>=0);if(al.length==1||b.cur.mv[k].all||b.cur.mv[k].wall)btDo(al[0]);else rb()}

/* ===== Duo explosif (Yunyun + Megumin) ===== */
function duoPair(u){const A=u.side=="p"?B.P:B.E,y=A.find(z=>z.n=="Yunyun"&&has(z,"duo")),m=A.find(z=>z.n=="Megumin"&&has(z,"meg"));return y&&m?{y,m}:null}
async function duoCheck(b){for(const side of["p","e"]){const A=side=="p"?b.P:b.E;if(!A.length)continue;b.duo=b.duo||{};if(b.duo[side])continue;
  const pr=duoPair(A[0]);if(!pr)continue;const{y,m}=pr;if(y.hp<=0||m.hp<=0||y.ch<y.need||m.ch<m.need)continue;
  b.duo[side]={rd:b.round,used:0};b.log.push(`💞 ${y.n} et ${m.n} sont à leur apogée : le Duo explosif s’éveille !`);
  duoPre();y.duoAn=m.duoAn=1;rb();sfx("ult");await sl(1000);if(B!==b)return;
  y.duoArt=m.duoArt=1;y.duoAn=m.duoAn=2;rb();await sl(900);
  y.duoAn=m.duoAn=0;if(B===b)rb()}}
function duoOK(u){if(!B||B.over||!u||(!has(u,"duo")&&!has(u,"meg")))return false;const pr=duoPair(u),d=B.duo&&B.duo[u.side];
  return !!(pr&&d&&!d.used&&B.round>d.rd&&pr.y.hp>0&&pr.m.hp>0&&!(pr.y.imm>0)&&!(pr.m.imm>0)&&(u==pr.y||u==pr.m))}
function duoVideo(){return new Promise(res=>{let o=document.getElementById("duov");if(o)o.remove();
  if(!window.DUOURL){window.DUOURL="assets/video/duo_hd.mp4"}
  o=document.createElement("div");o.id="duov";o.innerHTML=`<video src="${window.DUOURL}" playsinline autoplay preload="auto"></video><button>Passer ⏭</button>`;document.body.appendChild(o);
  fsOn();try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock("landscape").catch(()=>{})}catch(e){}
  const v=o.querySelector("video");try{v.volume=FXV*VOLV}catch(e){}let done=0;const end=()=>{if(done)return;done=1;try{v.pause()}catch(e){}o.remove();res()};
  v.onended=end;v.onerror=end;o.querySelector("button").onclick=end;
  const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;v.play().catch(end)})})}
function duoAct(u){const{y,m}=duoPair(u),F=(u.side=="p"?B.E:B.P).filter(x=>x.hp>0);B.duo[u.side].used=1;m.vs="boom";y.vs="saber";F.forEach(x=>x.va="boom");
  hit.bm=1;let n=0,ab=0;const mv={k:3,t:"s",nm:"Attaque jointe",pw:480};
  for(const x of F){n+=hit(m,x,mv);ab+=hit.ab||0;if(x.hp>0)x.ch=Math.max(0,x.ch-.15*x.need)}
  m.sdm=(m.sdm||0)+1;
  for(const z of[y,m]){if(z.hp>0){z.imm=Math.max(z.imm||0,2);z.jd=2}}
  B.log.push(`💞 ${y.n} et ${m.n} → Attaque jointe sur tous les ennemis (−${n}${ab?" · 🛡️ −"+ab:""} · ⚡ jauge d’ultime −15 %)`);
  B.log.push(`⛓️ ${y.n} et ${m.n} sont immobilisées 2 tours (défense et déf. spé −50 %)`);
  sfx("ult");
  if(!B.E.some(x=>x.hp>0))B.over="p";else if(!B.P.some(x=>x.hp>0))B.over="e";
  if(B.over){sfx(B.over=="p"?"win":"lose");if(B.over=="p")(B.tw?twWin:frWin)()}}
async function btDuo(){const b=B;if(!b||!b.res||b.over||!duoOK(b.cur))return;fsOn();sfx("click");
  const u=b.cur,r=b.res;b.res=null;b.mv=null;rb();
  await duoSeq(u);if(B!==b)return;
  r()}

/* ===== Animations d'attaque de Megumin ===== */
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
function btPass(){const b=B;if(!b||!b.res)return;if(has(b.cur,"meg")&&b.cur.ch>=b.cur.need)b.cur.ovc=1;b.log.push(`${b.cur.e} ${b.cur.n} passe son tour.`);const r=b.res;b.res=null;b.mv=null;rb();r()}
function btU(s,i){const b=B;if(!b)return;const u=(s=="p"?b.P:b.E)[i];if(b.mv!=null&&b.res&&(b.cur.mv[b.mv].rez?u.hp<=0:u.hp>0)&&(s=="p")==!!b.cur.mv[b.mv].sup)return btDo(i);b.info=u;rb();fiche(u)}
function btI(s,i){const b=B;if(!b)return;const u=(s=="p"?b.P:b.E)[i];b.info=u;rb();fiche(u)}
function btAb(){const b=B;if(!b||b.over)return;b.over="e";b.log.push("🏳️ Tu abandonnes.");sfx("lose");rb()}
function btReset(){sfx("click");B=null;rb()}
/* ===================== TOURS DE COMBAT =====================
 Pour AJOUTER une tour : ajoute un objet dans TOWERS.
 Pour AJOUTER des étages : augmente "floors" (et ajoute éventuellement un boss dans "over").
 - rar : rareté des adversaires par étage (le dernier est réutilisé si on dépasse la liste)
 - cnt : nombre d'adversaires par étage (le dernier est réutilisé si on dépasse la liste)
 - base/step : puissance des adversaires = base + step × (étage-1)
 - rw : diamants par étage (première victoire uniquement)
 - over : réglages spéciaux d'un étage précis (boss, récompense, nb d'adversaires, carte imposée…) */
const nAncS=new Set();let nAncOn=0;
function nAncLoop(){if(!nAncS.size){nAncOn=0;return}for(const o of nAncS){if(!o.e.isConnected){nAncS.delete(o);continue}o.e.style.translate=(o.x-scrollX)+"px "+(o.y-scrollY)+"px"}requestAnimationFrame(nAncLoop)}
function nAnc(e){nAncS.add({e,x:scrollX,y:scrollY});if(!nAncOn){nAncOn=1;requestAnimationFrame(nAncLoop)}}
const nEl=(c,x,y,w,h,s)=>{const e=document.createElement("div");e.className="nfx "+c;e.style.cssText=`left:${x}px;top:${y}px;width:${w}px;height:${h}px;${s||""}`;document.body.appendChild(e);nAnc(e);return e};
const nA=(e,k,o)=>e.animate(k,{fill:"forwards",...o}).finished.catch(()=>{});
const nT=(u,v)=>{const a=uEl(u),L=u.side=="p"?B.E:B.P;return{a,A:a&&ctr(a),ts:L.filter(x=>x.va==v).map(x=>uEl(x)).filter(Boolean)}};
const nRing=(T,c,s)=>{const e=nEl("rng",T.x-20,T.y-20,40,40,`--c:${c}`);nA(e,[{transform:"scale(.2)",opacity:1},{transform:`scale(${s||2.4})`,opacity:0}],{duration:420,easing:"ease-out"}).then(()=>e.remove())};
const nLine=(cls,A,T,th)=>({e:nEl(cls,A.x,A.y-th/2,Math.hypot(T.x-A.x,T.y-A.y),th,"transform-origin:0 50%;"),g:Math.atan2(T.y-A.y,T.x-A.x)*180/Math.PI});
const nShake=e=>e.animate([{transform:"none"},{transform:"translate(-5px,2px)"},{transform:"translate(5px,-2px)"},{transform:"translate(-3px,-1px)"},{transform:"none"}],{duration:300});
const nSlash=(T,g,len,th)=>{const e=nEl("slash",T.x-len/2,T.y-th/2,len,th);nA(e,[{transform:`rotate(${g}deg) scaleX(0)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1,offset:.45},{transform:`rotate(${g}deg) scaleX(1)`,opacity:0}],{duration:300,easing:"ease-out"}).then(()=>e.remove())};
const nDash=(a,A,T,f,ms)=>a.animate([{transform:"none"},{transform:`translate(${(T.x-A.x)*f}px,${(T.y-A.y)*f}px) scale(1.1)`,offset:.55},{transform:"none"}],{duration:ms,easing:"ease-in-out"});
const nAll=(u,v)=>({a:uEl(u),ts:[...B.P,...B.E].filter(x=>x.va==v).map(uEl).filter(Boolean)});
const nSlC=(T,g,len,th,cls)=>{const e=nEl("slash "+cls,T.x-len/2,T.y-th/2,len,th);nA(e,[{transform:`rotate(${g}deg) scaleX(0)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1,offset:.45},{transform:`rotate(${g}deg) scaleX(1)`,opacity:0}],{duration:300,easing:"ease-out"}).then(()=>e.remove())};
const nPop=(T,txt,sz,ms,dy)=>{const e=nEl("emo",T.x-sz/2,T.y-sz/2,sz,sz,`font-size:${Math.round(sz*.85)}px`);e.textContent=txt;nA(e,[{transform:"scale(.3)",opacity:0},{transform:"scale(1.15)",opacity:1,offset:.3},{transform:`translateY(${dy||0}px) scale(1)`,opacity:0}],{duration:ms||520,easing:"ease-out"}).then(()=>e.remove());return e};
const nFlash=(col,s)=>{const f=document.createElement("div");f.className="scrfx";f.style.background=`radial-gradient(circle,#fff 0,${col} 45%,transparent 75%)`;f.style.animationDuration=(s||.5)+"s";document.body.appendChild(f);setTimeout(()=>f.remove(),(s||.5)*1000+120)};
const nRune=(T,s)=>{const e=nEl("rcl",T.x-s/2,T.y-s/2,s,s);nA(e,[{transform:"scale(.2) rotate(0deg)",opacity:0},{transform:"scale(1) rotate(120deg)",opacity:1,offset:.4},{transform:"scale(1.15) rotate(240deg)",opacity:0}],{duration:620,easing:"ease-out"}).then(()=>e.remove())};
const nGlow=(a,c,ms)=>a.animate([{filter:"none"},{filter:`brightness(1.7) drop-shadow(0 0 10px ${c})`},{filter:"none"}],{duration:ms||420});
const nBurst=(T,n,r)=>{for(let i=0;i<n;i++){const an=Math.random()*Math.PI*2,d=(r||90)*(.5+Math.random()*.7),e=nEl("dr",T.x-4,T.y-6,8,11);nA(e,[{transform:"translate(0,0) scale(.5)",opacity:1},{transform:`translate(${Math.cos(an)*d}px,${Math.sin(an)*d}px) scale(1.2)`,opacity:0}],{duration:520+Math.random()*300,easing:"ease-out"}).then(()=>e.remove())}};
const FAN=(()=>{let r="";for(let i=0;i<7;i++){const a=(-137.3+i*(94.6/6))*Math.PI/180;r+=`<line x1="60" y1="78" x2="${(60+71*Math.cos(a)).toFixed(1)}" y2="${(78+71*Math.sin(a)).toFixed(1)}" stroke="#fff" stroke-opacity=".8" stroke-width="1.6"/>`}
 return `<svg viewBox="0 0 120 84" width="100%" height="100%"><defs><linearGradient id="afg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2f7fe0"/><stop offset="1" stop-color="#bfe6ff"/></linearGradient></defs><path d="M60 78 L8 30 A71 71 0 0 1 112 30 Z" fill="url(#afg)" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>${r}<circle cx="60" cy="78" r="5" fill="#ffd34a" stroke="#fff"/></svg>`})();
const NV={
 async luna(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);sfxSwing();
  a.animate([{filter:"none"},{filter:"brightness(1.6) drop-shadow(0 0 8px #9fd8ff)"},{filter:"none"}],{duration:300});
  const o=nEl("orb",A.x-14,A.y-14,28,28);
  await nA(o,[{transform:"scale(.3)",opacity:.6},{transform:"scale(1.2)",opacity:1,offset:.3},{transform:`translate(${T.x-A.x}px,${T.y-A.y}px) scale(1.5)`,opacity:1}],{duration:520,easing:"ease-in"});
  o.remove();nRing(T,"#9fd8ff");nShake(ts[0]);noise(0,.25,.25);tone(880,0,.2,"sine",.12,1500);await sl(200)},
 async sbeam(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),{e,g}=nLine("beam",A,T,10);tone(500,0,.5,"sawtooth",.06,1400);
  await nA(e,[{transform:`rotate(${g}deg) scaleX(0)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1,offset:.35},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1,offset:.7},{transform:`rotate(${g}deg) scaleX(1)`,opacity:0}],{duration:520});
  e.remove();nRing(T,"#ffd34a",2);nShake(ts[0]);sfxThwack();await sl(200)},
 async swarr(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);sfxSwing();const p=nEl("emo",A.x-22,A.y-22,44,44);p.textContent="📜";
  await nA(p,[{transform:"rotate(0) scale(.6)"},{transform:`translate(${(T.x-A.x)/2}px,${(T.y-A.y)/2-40}px) rotate(360deg) scale(1.2)`,offset:.5},{transform:`translate(${T.x-A.x}px,${T.y-A.y}px) rotate(720deg) scale(1)`}],{duration:520,easing:"ease-in-out"});
  p.remove();const s=nEl("emo",T.x-30,T.y-30,60,60,"font-size:56px");s.textContent="⛓️";
  nA(s,[{transform:"scale(3)",opacity:0},{transform:"scale(1)",opacity:1,offset:.4},{transform:"scale(1)",opacity:1,offset:.8},{transform:"scale(1)",opacity:0}],{duration:520}).then(()=>s.remove());
  nShake(ts[0]);sfxThwack();await sl(300)},
 async sgav(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),h=nEl("emo",T.x-40,T.y-150,80,80,"font-size:72px");h.textContent="🔨";
  nA(h,[{transform:"rotate(-50deg) scale(.5)",opacity:0},{transform:"rotate(-50deg) scale(1.1)",opacity:1,offset:.45},{transform:"rotate(15deg) translateY(90px) scale(1.2)",opacity:1,offset:.75},{transform:"rotate(15deg) translateY(90px) scale(1.2)",opacity:0}],{duration:760,easing:"ease-in"}).then(()=>h.remove());
  sfxSwing();await sl(560);nRing(T,"#fff",3);nRing(T,"#ffd34a",2);nShake(ts[0]);sfxThwack();tone(90,0,.4,"square",.15,40);await sl(300)},
 async kslash(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);a.style.zIndex=10;nDash(a,A,T,.55,460);sfxSwing();await sl(230);
  nSlash(T,-35,Math.max(70,T.w*1.1),8);nShake(ts[0]);sfxThwack();await sl(260);a.style.zIndex=""},
 async kheavy(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);a.style.zIndex=10;tone(150,0,.3,"sawtooth",.08,500);
  a.animate([{transform:"none",filter:"none"},{transform:"translateY(-14px) scale(1.18)",filter:"brightness(1.7) drop-shadow(0 0 10px #ff9a3c)",offset:.32},{transform:`translate(${(T.x-A.x)*.6}px,${(T.y-A.y)*.6}px) scale(1.12)`,filter:"brightness(1.4)",offset:.62},{transform:"none",filter:"none"}],{duration:740,easing:"ease-in-out"});
  await sl(460);nSlash(T,40,Math.max(90,T.w*1.4),16);nRing(T,"#ff9a3c",2.8);nShake(ts[0]);sfxThwack();tone(70,0,.35,"square",.2,35);await sl(320);a.style.zIndex=""},
 async kflur(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);a.style.zIndex=10;
  a.animate([{transform:"none"},{transform:`translate(${(T.x-A.x)*.5}px,${(T.y-A.y)*.5}px) scale(1.1)`,offset:.2},{transform:`translate(${(T.x-A.x)*.58}px,${(T.y-A.y)*.58}px) scale(1.14)`,offset:.8},{transform:"none"}],{duration:900,easing:"ease-in-out"});
  await sl(160);for(const g of[-35,30,-8]){sfxSwing();await sl(90);nSlash(T,g,Math.max(70,T.w*1.1),8);nShake(ts[0]);sfxThwack();await sl(120)}
  await sl(250);a.style.zIndex=""},
 async tongue(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts.length)return;tone(300,0,.2,"sine",.1,700);
  await Promise.all(ts.map(async(t,i)=>{await sl(i*140);const T=ctr(t),{e,g}=nLine("tng",A,T,14),
   p=nA(e,[{transform:`rotate(${g}deg) scaleX(0)`},{transform:`rotate(${g}deg) scaleX(1)`,offset:.45},{transform:`rotate(${g}deg) scaleX(1)`,offset:.6},{transform:`rotate(${g}deg) scaleX(0)`}],{duration:520,easing:"ease-in-out"});
   await sl(230);nShake(t);nRing(T,"#ff7aa0",1.6);sfxThwack();await p;e.remove()}));await sl(100)},
 async slime(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts.length)return;noise(0,.3,.15);
  await Promise.all(ts.map(async(t,i)=>{await sl(i*120);const T=ctr(t),e=nEl("slm",T.x-18,T.y-18,36,36);
   await nA(e,[{transform:"translateY(-130px) scale(.6)",opacity:1},{transform:"translateY(0) scale(1)",opacity:1,offset:.6},{transform:"translateY(6px) scale(2.2,.6)",opacity:1,offset:.75},{transform:"translateY(6px) scale(2.6,.4)",opacity:0}],{duration:620,easing:"ease-in"});
   e.remove();nShake(t);tone(160,0,.18,"sine",.1,60)}));await sl(120)},
 /* ---- R : Mitsurugi ---- */
 async mslash(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);a.style.zIndex=10;nDash(a,A,T,.6,420);sfxSwing();await sl(210);
  nSlC(T,-30,Math.max(80,T.w*1.2),9,"rsl");nRune(T,Math.max(70,T.w*1.1));nShake(ts[0]);sfxThwack();tone(1200,0,.2,"triangle",.08,700);await sl(300);a.style.zIndex=""},
 async mrune(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);nGlow(a,"#7fe3ff",500);tone(400,0,.5,"sine",.07,1400);
  nRune(T,Math.max(90,T.w*1.5));await sl(330);
  const b=nEl("beam rbm",T.x-9,T.y-340,18,340,"transform-origin:50% 0;");
  await nA(b,[{transform:"scaleY(0)",opacity:1},{transform:"scaleY(1)",opacity:1,offset:.25},{transform:"scaleY(1)",opacity:1,offset:.6},{transform:"scaleY(1)",opacity:0}],{duration:520});b.remove();
  nRing(T,"#7fe3ff",2.6);nSlC(T,-60,Math.max(90,T.w*1.4),10,"rsl");nShake(ts[0]);sfxThwack();noise(0,.25,.3);await sl(220)},
 async mhero(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);a.style.zIndex=10;tone(120,0,.7,"sawtooth",.1,900);
  a.animate([{transform:"none",filter:"none"},{transform:"translateY(-18px) scale(1.2)",filter:"brightness(1.8) drop-shadow(0 0 14px #ffd34a)",offset:.5},{transform:"none",filter:"none"}],{duration:700,easing:"ease-in-out"});
  await sl(480);const s=nEl("emo",T.x-70,T.y-230,140,140,"font-size:124px;filter:drop-shadow(0 0 14px #ffd34a)");s.textContent="🗡️";
  nA(s,[{transform:"translateY(-40px) rotate(-140deg) scale(.4)",opacity:0},{transform:"translateY(0) rotate(-140deg) scale(1)",opacity:1,offset:.45},{transform:"translateY(170px) rotate(40deg) scale(1.25)",opacity:1,offset:.75},{transform:"translateY(170px) rotate(40deg) scale(1.25)",opacity:0}],{duration:780,easing:"ease-in"}).then(()=>s.remove());
  sfxSwing();await sl(580);nFlash("rgba(255,215,90,.65)",.6);
  nSlC(T,-40,Math.max(130,T.w*1.9),16,"rsl");nSlC(T,40,Math.max(130,T.w*1.9),16,"rsl");nRing(T,"#ffd34a",3.2);nRing(T,"#fff",2);nShake(ts[0]);
  sfxThwack();tone(70,0,.5,"square",.2,35);noise(0,.5,.4);await sl(440);a.style.zIndex=""},
 /* ---- R : Beldia ---- */
 async bslash(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);a.style.zIndex=10;nGlow(a,"#b44bff",460);nDash(a,A,T,.55,440);sfxSwing();await sl(220);
  nSlC(T,35,Math.max(90,T.w*1.3),11,"dsl");nRing(T,"#b44bff",2);nShake(ts[0]);sfxThwack();tone(110,0,.3,"sawtooth",.1,50);await sl(300);a.style.zIndex=""},
 async bcurse(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);nGlow(a,"#b44bff",520);tone(180,0,.6,"sawtooth",.07,60);
  const o=nEl("orb dorb",A.x-16,A.y-16,32,32);
  await nA(o,[{transform:"scale(.3)",opacity:.6},{transform:"scale(1.2)",opacity:1,offset:.25},{transform:`translate(${T.x-A.x}px,${T.y-A.y}px) scale(1.5)`,opacity:1}],{duration:560,easing:"ease-in"});o.remove();
  nRing(T,"#b44bff",2.6);nPop(T,"☠️",64,1100,-24);nShake(ts[0]);noise(0,.3,.25);
  ts[0].animate([{filter:"none"},{filter:"hue-rotate(60deg) brightness(.7)"},{filter:"none"}],{duration:1000});await sl(700)},
 async bundead(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const tg=[ts[0],ts[1]||ts[0]];tone(90,0,.9,"sawtooth",.1,260);noise(0,.4,.2);nGlow(a,"#b44bff",700);
  const ks=tg.map((t,i)=>{const e=nEl("emo",A.x-26+(i?46:-46),A.y-26,52,52,"font-size:46px;filter:drop-shadow(0 0 10px #b44bff)");e.textContent="💀";return e});
  await Promise.all(ks.map(e=>nA(e,[{transform:"scale(.2)",opacity:0},{transform:"scale(1.1) translateY(-14px)",opacity:1,offset:.5},{transform:"scale(1) translateY(-14px)",opacity:1}],{duration:560,easing:"ease-out"})));
  await Promise.all(ks.map(async(e,i)=>{await sl(i*220);const T=ctr(tg[i]),dx=T.x-(A.x+(i?46:-46)),dy=T.y-A.y;
   await nA(e,[{transform:"scale(1) translateY(-14px)"},{transform:`translate(${dx}px,${dy}px) scale(1.4) rotate(${i?25:-25}deg)`}],{duration:340,easing:"ease-in"});
   nSlC(T,i?35:-35,Math.max(80,T.w*1.2),9,"dsl");nRing(T,"#b44bff",2);nShake(tg[i]);sfxThwack();
   await nA(e,[{opacity:1},{opacity:0,transform:`translate(${dx}px,${dy-30}px) scale(1.6)`}],{duration:380});e.remove()}));await sl(120)},
 /* ---- R : Dust ---- */
 async dpunch(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);a.style.zIndex=10;nDash(a,A,T,.5,380);sfxSwing();await sl(190);
  nPop(T,"💥",60,420,0);nRing(T,"#ff9a3c",2.2);nShake(ts[0]);sfxThwack();await sl(260);a.style.zIndex=""},
 async dcharge(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);a.style.zIndex=10;tone(130,0,.5,"sawtooth",.1,420);
  a.animate([{transform:"none"},{transform:`translate(${-(T.x-A.x)*.08}px,${-(T.y-A.y)*.08}px) scale(1.05)`,offset:.2},{transform:`translate(${(T.x-A.x)*.85}px,${(T.y-A.y)*.85}px) scale(1.16)`,offset:.62},{transform:"none"}],{duration:800,easing:"ease-in-out"});
  await sl(140);nPop(A,"💨",40,500,0);await sl(160);nPop({x:A.x+(T.x-A.x)*.3,y:A.y+(T.y-A.y)*.3},"💨",40,500,0);await sl(180);
  nRing(T,"#ff9a3c",3);nPop(T,"💢",64,520,-10);nShake(ts[0]);sfxThwack();tone(80,0,.3,"square",.2,40);await sl(400);a.style.zIndex=""},
 async dbarr(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),n=u.lh||3;a.style.zIndex=10;
  a.animate([{transform:"none"},{transform:`translate(${(T.x-A.x)*.5}px,${(T.y-A.y)*.5}px) scale(1.12)`,offset:.15},{transform:`translate(${(T.x-A.x)*.55}px,${(T.y-A.y)*.55}px) scale(1.16)`,offset:.85},{transform:"none"}],{duration:300+n*260,easing:"ease-in-out"});
  await sl(220);for(let i=0;i<n;i++){sfxSwing();const P={x:T.x+(Math.random()*60-30),y:T.y+(Math.random()*40-20)};nPop(P,i==n-1?"💥":"👊",i==n-1?64:44,360,0);nRing(P,"#ff9a3c",1.4);nShake(ts[0]);sfxThwack();await sl(230)}
  await sl(220);a.style.zIndex=""},
 /* ---- SR : Chris ---- */
 async cdag(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),n=u.lh||1;a.style.zIndex=10;
  a.animate([{transform:"none",opacity:1},{transform:`translate(${(T.x-A.x)*.6}px,${(T.y-A.y)*.6}px) scale(1.08)`,opacity:.55,offset:.35},{transform:`translate(${(T.x-A.x)*.6}px,${(T.y-A.y)*.6}px) scale(1.08)`,opacity:.9,offset:.7},{transform:"none",opacity:1}],{duration:260+n*200,easing:"ease-in-out"});
  sfxSwing();await sl(150);for(let i=0;i<n;i++){nSlC(T,i?35:-35,Math.max(70,T.w*1.1),7,"csl");nShake(ts[0]);sfxThwack();await sl(170)}
  await sl(150);a.style.zIndex=""},
 async csteal(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),{e,g}=nLine("sbm",A,T,12);
  tone(400,0,.45,"sine",.08,1700);nGlow(a,"#4aa8ff",420);
  await nA(e,[{transform:`rotate(${g}deg) scaleX(0)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1}],{duration:300,easing:"ease-out"});
  nRing(T,"#4aa8ff",2);sfxThwack();
  /* le rayon reste sur l'ennemi pendant ~2 s */
  e.animate([{opacity:.7,filter:"brightness(1)"},{opacity:1,filter:"brightness(1.7)"}],{duration:220,iterations:9,direction:"alternate"});
  ts[0].animate([{filter:"none",transform:"translate(0,0)"},{filter:"drop-shadow(0 0 10px #4aa8ff) brightness(1.35)",transform:"translate(-2px,1px)"},{filter:"drop-shadow(0 0 10px #4aa8ff) brightness(1.35)",transform:"translate(2px,-1px)"},{filter:"none",transform:"translate(0,0)"}],{duration:2000,easing:"linear"});
  for(let i=0;i<5;i++)tone(700+i*120,i*.3,.12,"sine",.04,400+i*60);
  await sl(2000);
  /* puis il revient vers Chris avec l'essence volée */
  const o=nEl("orb",T.x-14,T.y-14,28,28);nA(o,[{transform:"scale(1)",opacity:1},{transform:`translate(${A.x-T.x}px,${A.y-T.y}px) scale(.6)`,opacity:1}],{duration:480,easing:"ease-in"}).then(()=>o.remove());
  await nA(e,[{transform:`rotate(${g}deg) scaleX(1)`,opacity:1},{transform:`rotate(${g}deg) scaleX(0)`,opacity:1}],{duration:480,easing:"ease-in"});e.remove();
  nRing(A,"#4aa8ff",2.4);tone(900,0,.2,"sine",.1,1500);a.animate([{filter:"brightness(1.8) drop-shadow(0 0 12px #4aa8ff)"},{filter:"none"}],{duration:380});await sl(140)},
 async cperfect(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),L=(u.side=="p"?B.E:B.P).filter(x=>x.hp>0||x.va==v).map(uEl).filter(Boolean);
  tone(300,0,.5,"sine",.08,1800);nGlow(a,"#4aa8ff",520);
  const bs=L.map(el=>{const Q=ctr(el),{e,g}=nLine("sbm",A,Q,el==ts[0]?12:7);nA(e,[{transform:`rotate(${g}deg) scaleX(0)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1}],{duration:260,easing:"ease-out"});return{e,g,Q}});
  await sl(320);a.style.zIndex=10;nDash(a,A,T,.6,520);await sl(200);
  for(const g of[-40,25,-10]){nSlC(T,g,Math.max(90,T.w*1.4),9,"csl");nShake(ts[0]);sfxThwack();await sl(130)}
  nRing(T,"#4aa8ff",2.8);nFlash("rgba(90,170,255,.55)",.5);await sl(450);
  await Promise.all(bs.map(({e,g,Q})=>{const o=nEl("orb",Q.x-12,Q.y-12,24,24);nA(o,[{transform:"scale(1)",opacity:1},{transform:`translate(${A.x-Q.x}px,${A.y-Q.y}px) scale(.6)`,opacity:1}],{duration:480,easing:"ease-in"}).then(()=>o.remove());
   return nA(e,[{transform:`rotate(${g}deg) scaleX(1)`,opacity:1},{transform:`rotate(${g}deg) scaleX(0)`,opacity:1}],{duration:480,easing:"ease-in"}).then(()=>e.remove())}));
  nRing(A,"#4aa8ff",2.6);a.style.zIndex="";await sl(160)},
 /* ---- SR : Eris ---- */
 async elight(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);nGlow(a,"#ffd34a",520);tone(600,0,.6,"sine",.08,1800);
  const b=nEl("beam hbm",T.x-22,T.y-360,44,360,"transform-origin:50% 0;");
  await nA(b,[{transform:"scaleY(0)",opacity:.9},{transform:"scaleY(1)",opacity:1,offset:.3},{transform:"scaleY(1)",opacity:1,offset:.7},{transform:"scaleY(1)",opacity:0}],{duration:640});b.remove();
  nRing(T,"#fff6b0",2.6);nRing(T,"#ffd34a",1.8);for(let i=0;i<3;i++)nPop({x:T.x+(i-1)*T.w*.32,y:T.y-T.h*.1},"✨",32,700,-30);
  nShake(ts[0]);tone(1200,0,.25,"triangle",.1,700);noise(0,.2,.2);await sl(420)},
 async eheal(u,v){const{a,ts}=nAll(u,v);if(!a||!ts[0])return;const A=ctr(a),T=ctr(ts[0]);nGlow(a,"#ffd34a",520);[660,880,1100].forEach((f,i)=>tone(f,i*.1,.4,"sine",.07));
  if(ts[0]!=a){const o=nEl("orb hor",A.x-14,A.y-14,28,28);await nA(o,[{transform:"scale(.4)",opacity:.8},{transform:`translate(${T.x-A.x}px,${T.y-A.y}px) scale(1.3)`,opacity:1}],{duration:480,easing:"ease-in-out"});o.remove()}
  nRing(T,"#7dffb0",2.4);nRing(T,"#fff6b0",1.6);ts[0].animate([{filter:"none"},{filter:"brightness(1.5) drop-shadow(0 0 12px #7dffb0)"},{filter:"none"}],{duration:800});
  for(let i=0;i<5;i++){nPop({x:T.x+(i-2)*T.w*.18,y:T.y+T.h*.2},i%2?"✨":"💚",30,900,-T.h*.9);await sl(70)}await sl(480)},
 async emir(u,v){const{a,ts}=nAll(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);nGlow(a,"#fff6b0",900);tone(300,0,1.2,"sine",.08,1500);[523,659,784,1047].forEach((f,i)=>tone(f,.5+i*.12,.5,"triangle",.07));
  const b=nEl("beam hbm",T.x-34,T.y-380,68,380,"transform-origin:50% 0;");
  nA(b,[{transform:"scaleY(0)",opacity:.9},{transform:"scaleY(1)",opacity:1,offset:.25},{transform:"scaleY(1)",opacity:1,offset:.8},{transform:"scaleY(1)",opacity:0}],{duration:1300}).then(()=>b.remove());
  await sl(420);nRing(T,"#fff6b0",3);nRing(T,"#ffd34a",2);
  ts[0].animate([{filter:"grayscale(1) brightness(.6)"},{filter:"brightness(2.2) drop-shadow(0 0 16px #fff6b0)",offset:.5},{filter:"none"}],{duration:900});
  for(let i=0;i<6;i++){nPop({x:T.x+(Math.random()*T.w*.9-T.w*.45),y:T.y-T.h*.6},"🪶",30,1100,T.h*1.1);await sl(90)}await sl(500)},
 /* ---- UR : Aqua ---- */
 async agod(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);nGlow(a,"#ffd34a",640);tone(300,0,.5,"sine",.07,900);
  const f=nEl("emo",A.x-30,A.y-30,60,60,"font-size:52px;");f.textContent="👊";
  await nA(f,[{transform:"scale(.4)",opacity:0,filter:"none"},{transform:"scale(1.1)",opacity:1,filter:"none",offset:.3},{transform:"scale(1.5)",opacity:1,filter:"sepia(1) saturate(7) hue-rotate(5deg) brightness(1.2) drop-shadow(0 0 14px #ffd34a) drop-shadow(0 0 26px #fff27a)"}],{duration:640,easing:"ease-out"});
  a.style.zIndex=10;nDash(a,A,T,.3,520);sfxSwing();
  await nA(f,[{transform:"scale(1.5)"},{transform:`translate(${T.x-A.x}px,${T.y-A.y}px) scale(1.9)`}],{duration:240,easing:"cubic-bezier(.6,0,.9,.5)"});f.remove();
  nPop(T,"💥",70,420,0);nRing(T,"#ffd34a",3);nRing(T,"#fff",1.8);nFlash("rgba(255,215,60,.45)",.35);nShake(ts[0]);sfxThwack();tone(120,0,.3,"square",.2,50);await sl(320);a.style.zIndex=""},
 async asac(u,v){const{a,ts}=nAll(u,v);if(!a)return;const A=ctr(a);nGlow(a,"#4aa8ff",900);tone(500,0,.7,"sine",.07,1100);
  const mk=s=>{const f=nEl("afan",A.x+s*40-34,A.y-44,68,48,"transform-origin:50% 92%;");f.innerHTML=FAN;return f},fl=mk(-1),fr=mk(1);
  const open=(f,s)=>nA(f,[{transform:`scale(.2) rotate(${s*-50}deg)`,opacity:0},{transform:`scale(1) rotate(${s*18}deg)`,opacity:1,offset:.45},{transform:`scale(1) rotate(${s*-10}deg)`,opacity:1,offset:.7},{transform:`scale(1) rotate(${s*14}deg)`,opacity:1}],{duration:800,easing:"ease-out"});
  const po=[open(fl,-1),open(fr,1)];await sl(380);
  const dr=(F,s)=>{for(let i=0;i<8;i++){const d=nEl("dr",F.x-4,F.y-6,8,11),dx=s*(15+Math.random()*70),up=30+Math.random()*60,dn=20+Math.random()*50;
   nA(d,[{transform:"translate(0,0) scale(.6)",opacity:0},{transform:`translate(${dx*.5}px,${-up}px) scale(1)`,opacity:1,offset:.4},{transform:`translate(${dx}px,${dn}px) scale(.7)`,opacity:0}],{duration:620+Math.random()*300,delay:i*60,easing:"ease-out"}).then(()=>d.remove())}};
  dr({x:A.x-40,y:A.y-34},-1);dr({x:A.x+40,y:A.y-34},1);[900,1100,1300].forEach((q,i)=>tone(q,i*.12,.2,"sine",.05));
  await Promise.all(po);await sl(260);
  ts.forEach(el=>{const T=ctr(el);nRing(T,"#4aa8ff",2.2);nPop({x:T.x,y:T.y+T.h*.1},"⚔️",34,800,-T.h*.8);nGlow(el,"#7fd0ff",700)});
  await Promise.all([nA(fl,[{opacity:1},{opacity:0,transform:"scale(.4) rotate(-40deg)"}],{duration:420}),nA(fr,[{opacity:1},{opacity:0,transform:"scale(.4) rotate(40deg)"}],{duration:420})]);fl.remove();fr.remove();await sl(200)},
 async areq(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),dx=T.x-A.x,dy=T.y-A.y;a.style.zIndex=10;
  tone(90,0,1.4,"sine",.08,520);noise(0,.5,.12);nGlow(a,"#4aa8ff",1100);
  const p=nEl("wpil",T.x-30,T.y-460,60,460,"transform-origin:50% 0;");
  nA(p,[{transform:"scaleY(0)",opacity:.95},{transform:"scaleY(1)",opacity:1,offset:.6},{transform:"scaleY(1)",opacity:1,offset:.88},{transform:"scaleY(1)",opacity:0}],{duration:1500,easing:"ease-in"}).then(()=>p.remove());
  const c=nEl("acir",A.x-48,A.y-48,96,96),ca=nA(c,[{transform:"scale(.1) rotate(0deg)",opacity:0},{transform:"scale(1.6) rotate(220deg)",opacity:1}],{duration:1150,easing:"ease-in"});
  await sl(930);nRing(T,"#bfe6ff",3.2);nRing(T,"#4aa8ff",2);nBurst(T,10,70);nShake(ts[0]);noise(0,.3,.3);tone(70,0,.4,"square",.15,35);
  await ca;
  const aa=a.animate([{transform:"none"},{transform:`translate(${dx}px,${dy}px) scale(1.25)`}],{duration:330,easing:"cubic-bezier(.6,0,.9,.5)",fill:"forwards"});sfxSwing();
  await nA(c,[{transform:"scale(1.6) rotate(220deg)",opacity:1},{transform:`translate(${dx}px,${dy}px) scale(1.2) rotate(360deg)`,opacity:1}],{duration:330,easing:"cubic-bezier(.6,0,.9,.5)"});c.remove();
  nFlash("rgba(110,190,255,.8)",.8);const ex=nEl("arays",T.x-130,T.y-130,260,260);nA(ex,[{transform:"scale(.2) rotate(0deg)",opacity:1},{transform:"scale(1.3) rotate(40deg)",opacity:0}],{duration:700,easing:"ease-out"}).then(()=>ex.remove());
  nRing(T,"#fff",3.4);nRing(T,"#7fd0ff",4.2);nRing(T,"#2f7fe0",5);nBurst(T,18,130);nShake(ts[0]);ts[0].animate([{filter:"brightness(2.4) drop-shadow(0 0 16px #7fd0ff)"},{filter:"none"}],{duration:600});
  sfxThwack();noise(0,.6,.45);tone(900,0,.5,"sawtooth",.1,100);[784,1047,1319].forEach((q,i)=>tone(q,.1+i*.08,.4,"triangle",.07));
  await sl(260);aa.cancel();a.animate([{transform:`translate(${dx}px,${dy}px) scale(1.25)`},{transform:"none"}],{duration:420,easing:"ease-out"});await sl(460);a.style.zIndex=""}
};
const TOWERS=[
 {id:"defi",name:"Tour du Défi",e:"🗼",floors:10,rw:50,base:.6,step:.11,
  rar:["N","N","R","R","SR","SR","SR","SR","SSR","UR"],
  cnt:[1,1,2,2,2,3,3,3,3,3],
  over:{10:{boss:1,rw:450,rar:"LR",n:2,bm:1.4}}}
];
let BT="free",TWI=0;
const twDone=t=>+(S.tw[t.id]||0);
function twFloor(t,f){const o=(t.over&&t.over[f])||{},L=t.rar.length,
  r=o.rar||t.rar[Math.min(f,L)-1],
  n=o.n||(t.cnt?t.cnt[Math.min(f,t.cnt.length)-1]:Math.min(4,1+((f-1)/3|0))),
  m=(t.base!=null?t.base:.55)+(t.step!=null?t.step:.13)*(f-1);
 return{f,boss:!!o.boss,rw:o.rw!=null?o.rw:t.rw,rar:r,n,m:m*(o.mult||1),bm:o.bm||1.4,card:o.card,addRar:o.addRar||t.rar[Math.max(0,Math.min(f-1,L)-1)]||r}}
function scU(u,m){const d=1+(m-1)/2;
 u.mh=Math.round(u.mh*m);u.atk=Math.round(u.atk*m);u.spa=Math.round(u.spa*m);u.def=Math.round(u.def*d);u.sdf=Math.round(u.sdf*d);
 u.hp=u.mh;u.need=Math.round(u.mh*(u.ndr||.8));u.twm=m;return u}
function btSub(){const b=(k,l)=>`<button class="${BT==k?"on":""}" onclick="btTab('${k}')">${l}</button>`;
 return `<div class="fl">${b("free","🥊 Combat libre")}${b("tower","🗼 Tours")}</div>`}
function btTab(k){sfx("click");BT=k;rb()}
function twSel(i){sfx("click");TWI=i;rb()}
function towerHTML(){const tw=TOWERS[TWI]||TOWERS[0],dn=twDone(tw);
 const sel=TOWERS.length>1?`<div class="fl">${TOWERS.map((t,i)=>`<button class="${t==tw?"on":""}" onclick="twSel(${i})">${t.e} ${t.name}</button>`).join("")}</div>`:"";
 let rows="";
 for(let f=tw.floors;f>=1;f--){const c=twFloor(tw,f),st=f<=dn?"done":f==dn+1?"next":"lock";
  rows+=`<div class="tf ${st}${c.boss?" bs":""}"><span class="tn">${c.boss?"👑":f}</span><div class="ti"><b>${c.boss?"Boss · ":""}Étage ${f}</b><small>${c.n} adversaire${c.n>1?"s":""} · ${c.rar} · puissance ×${c.m.toFixed(2)}</small></div><span class="tr">${st=="done"?"✅":"💎 "+c.rw}</span>${st=="lock"?`<button disabled>🔒</button>`:`<button onclick="btStartTw('${tw.id}',${f})">${st=="done"?"Rejouer":"Combattre"}</button>`}</div>`}
 return `${sel}<h3>${tw.e} ${tw.name} · ${dn}/${tw.floors} étages</h3><p class="hint">Récompense à la première victoire de chaque étage. Étage ${tw.floors} : 💎 ${twFloor(tw,tw.floors).rw}</p>${rows}`}
function btStartTw(id,f){const tw=TOWERS.find(t=>t.id==id),T=S.team.filter(Boolean);
 if(!tw||!T.length||f<1||f>tw.floors||f>twDone(tw)+1)return;sfx("click");
 const c=twFloor(tw,f),P=T.map(t=>applyIt(mkU(POOL.find(x=>x.n==t.n),"p",t.sh),ciOf(t.n))),E=[],
  pick=r=>{const l=POOL.filter(x=>x.r==r);return l[Math.random()*l.length|0]};
 for(let i=0;i<c.n;i++){const isB=c.boss&&i==0,
   card=isB?(c.card?POOL.find(x=>x.n==c.card):pick(c.rar)):pick(c.boss?c.addRar:c.rar),
   u=scU(mkU(card,"e",0),isB?c.m*c.bm:c.m);if(isB)u.boss=1;E.push(u)}
 B={P,E,round:1,order:[],cur:null,mv:null,info:null,log:[c.boss?`👑 Boss de l’étage ${f} !`:`Étage ${f} : le combat commence !`],over:null,res:null,tw:{id,f,rw:c.rw,boss:c.boss}};
 btRun().catch(e=>console.error(e));render()}
/* Récompense à chaque victoire (en plus de la prime de première victoire d’un étage) */
const ARC=100;
function frWin(){if(!B||B.paid||B.tw)return;B.paid=1;S.d+=ARC;B.gain=ARC;B.log.push(`🎁 +${ARC} 💎`);save()}
function twWin(){const w=B.tw,tw=TOWERS.find(t=>t.id==w.id);if(!tw||B.paid)return;B.paid=1;
 if(w.f>twDone(tw)){S.tw[w.id]=w.f;S.d+=w.rw;B.gain=w.rw;B.first=1;B.log.push(`🎁 +${w.rw} 💎`)}else{S.d+=ARC;B.gain=ARC;B.log.push(`🎁 +${ARC} 💎`)}save()}
function btNext(){const w=B&&B.tw;if(!w)return;btStartTw(w.id,w.f+1)}
function btHTML(){
 const T=S.team.filter(Boolean);
 if(!B){
  if(!T.length)return `<p class="hint">Compose d’abord ton équipe dans l’onglet Team.</p><div class="row1"><button onclick="tab('team')">⚔️ Aller à Team</button></div>`;
  if(BT=="tower")return btSub()+towerHTML();
  const s=T.length>1?"s":"";
  return btSub()+`<h3>Combat contre un bot</h3><p class="hint">Tes ${T.length} carte${s} affrontent ${T.length} carte${s} aléatoire${s}.</p><div class="brow">${T.map(t=>{const c=POOL.find(x=>x.n==t.n);return `<div class="u">${acl(c.n,t.sh)?`<i class="ca ${acl(c.n,t.sh)}"></i>`:`<i>${t.sh?(ALT[c.n]||c.s):c.e}</i>`}<span>${c.n}</span>${(t.it||[]).filter(Boolean).length?`<span>${t.it.filter(Boolean).map(x=>itOf(x)?itOf(x).e:"").join("")}</span>`:""}</div>`}).join("")}</div><div class="row1"><button onclick="btStart()">🥊 Lancer le combat</button></div>`}
 const b=B,cur=b.cur,f=b.info||cur,
 chip=(x,i)=>`<div class="u${x.vs&&!["staff","fire","bolt","saber","bomb",...Object.keys(NV)].includes(x.vs)?" atk"+(x.side=="e"?" e":""):""}${x.va?" va-"+x.va:""}${x.duoAn?" duo"+x.duoAn:""}${x.boss?" boss":""}${x.hp<=0?" dead":""}${x.hp>0&&(x.tnt>0||x.ut>0||x.adv>0)?" dkaura":""}${cur==x&&!b.over?" cur":""}${b.mv!=null&&b.res&&(b.cur.mv[b.mv].rez?x.hp<=0:x.hp>0)&&(x.side=="p")==!!b.cur.mv[b.mv].sup?" tg":""}${x.fx?" hit":""}"${x.vs?` style="--vc:${VC[x.vs]}"`:""} data-u="${x.side}${i}" onclick="btU('${x.side}',${i})"><b class="inf" onclick="event.stopPropagation();btI('${x.side}',${i})">ⓘ</b>${x.fx?`<b class="fx">${x.fx}</b>`:""}${x.duoAn==1?`<var class="duofx"></var>`:""}${x.va?`<var class="vfx v-${x.va}"></var>`:""}${x.hp>0?stfx(x):""}${bacl(x)?`<i class="ca ${bacl(x)}"></i>`:`<i>${x.e}</i>`}<span>${x.n}</span>${hb(x)}<div class="bar ch"><div style="width:${Math.min(100,x.ch/x.need*100)}%"></div></div><small>${x.hp}/${x.mh}${x.shd>0?" 🛡️"+Math.round(x.shd):""}</small></div>`;
 let ap="";
 if(b.over){const w=b.tw,tw=w&&TOWERS.find(t=>t.id==w.id),nx=!!(w&&tw&&b.over=="p"&&w.f<tw.floors);
   ap=`<div class="bres">${b.over=="p"?"🏆 Victoire !":"💀 Défaite…"}${!w&&b.over=="p"&&b.gain?`<div class="hint">🎁 +${b.gain} 💎</div>`:""}${w&&b.over=="p"?`<div class="hint">${b.gain?"🎁 +"+b.gain+" 💎"+(b.first?" (première victoire)":" (victoire)"):""}</div>`:""}<div class="row1">${nx?`<button onclick="btNext()">▶ Étage ${w.f+1}</button>`:""}<button onclick="btReset()">${w?"🗼 Retour à la tour":"Rejouer"}</button></div></div>`}
 else if(cur&&cur.side=="p"&&b.res){const a=av(cur);
  ap=`<div class="actp"><p class="hint">${cur.e} ${cur.n} : ${b.mv!=null?"choisis une cible (re-clique l’attaque pour annuler)":"choisis une action"}</p><div class="acts">${cur.mv.map((m,k)=>`<button ${a.includes(k)?"":"disabled"} class="${b.mv==k?"on":""}" onclick="btMove(${k})">${mi(m,k)} ${m.nm}<small>${k==0?(cur.bcd>0?"pause":"∞"):k==1?(cur.cd>0?"⏳"+cur.cd:"prête"):k>2?(m.sm||""):Math.floor(cur.ch)+"/"+cur.need}</small></button>`).join("")}</div>${duoOK(cur)?`<button class="duob" onclick="btDuo()">💞 Attaque jointe<small>${duoPair(cur).y.n} + ${duoPair(cur).m.n} · 800 % att. spé de Megumin sur tous les ennemis</small></button>`:""}<div class="fl"><button onclick="btPass()">Passer</button></div></div>`}
 const inf=f?`<div class="binf"><b>${f.e} ${f.n}</b> (${f.side=="p"?"toi":"bot"})<br>❤️ ${f.hp}/${f.mh} · 🗡️ ${f.atk} · ✨ ${f.spa} · 🛡️ ${f.def} · 🔰 ${f.sdf} · ⚡ ${f.spd}${f.shd>0?" · 🛡️ "+Math.round(f.shd):""}${f.sdb>0?" · 🔰+20 % ("+f.sdb+" t)":""}${f.imm>0?(f.frz?" · ❄️ gelé":" · ⛓️ immobilisé"):""}${f.rev>0?" · 👁️ révélé":""}${f.brn>0?" · 🔥 brûlé":""}${f.sdd>0?" · 🔰 −20 %":""}${f.slt>0?" · 🐌 −"+f.slw+" %":""}${f.dfd?" · 🛡️ −"+5*f.dfd+" déf":""}${f.ak?" · 🗡️ +"+5*f.ak+" %":""}${f.cur&&f.cur.t>0?" · ☠️ maudit":""}${f.dft>0?" · 🛡️ −10 %":""}${f.jd>0?" · 💞 déf −50 %":""}${icoRow(f,"b")}<p class="hint">Touche une icône pour voir le détail</p></div>`:"";
 return `${[...b.P,...b.E].some(x=>x.vs=="boom")?`<div class="scrfx"></div>`:""}${b.over?"":`<p class="hint">🔒 Onglets verrouillés pendant le combat</p>`}<div class="ord">Tour ${b.round} · ${b.order.map(u=>u.hp>0?`<span class="os ${u.side} ${u==cur?"co":""}">${u.e}</span>`:"").join(" ")}</div><div class="brow">${b.E.map(chip).join("")}</div>${[...b.P,...b.E].some(x=>x.hp>0&&x.ut>0)?`<div class="dkslot"></div>`:""}<div class="blog">${b.log.slice(-4).join("<br>")}</div><div class="brow">${b.P.map(chip).join("")}</div>${ap}${inf}${b.over?"":`<div class="fl"><button onclick="btAb()">🏳️ Abandonner</button></div>`}`}

/* ===== Darkness : passif, provocation, tour de croisée ===== */
PS.dkp=["Endurance de croisée","Réduit de 25 % chaque attaque subie (non cumulable avec ses propres réductions de dégâts). Chaque attaque subie la soigne de 5 % de ses PV max. Au premier tour, attire toutes les attaques ennemies sur elle"];
KITS["Darkness"]={mh:100,atk:45,spa:15,def:100,sdf:85,spd:15,ps:["dkp"],mv:[
 {k:0,t:"p",nm:"Attaque aveugle",blind:1,pw:0,vfx:"dkblind",pre:1,ds:"Inflige 0 dégât, mais réduit de 50 % les dégâts de la prochaine attaque de la cible"},
 {k:1,t:"p",nm:"Je dois encaisser les attaques !",cd:3,sup:1,self:1,dkadv:1,vfx:"dkadv",pre:1,ds:"Pendant 2 tours : réduit de 80 % les dégâts subis et gagne un bouclier de 10 % de ses PV max à la fin de chaque tour"},
 {k:2,t:"p",nm:"Croisé indestructible",sup:1,self:1,dkult:1,vfx:"dkult",pre:1,ds:"Pendant 2 tours, attire toutes les attaques ennemies sur elle. 1er tour : réduit de 80 % les dégâts subis. 2e tour : réduit de seulement 30 % les dégâts subis mais gagne un bouclier de 50 % de ses PV max. À la fin de l’ultime, le bouclier de l’ultime disparaît et, si elle est encore en vie, l’allié ayant la plus haute attaque gagne +10 % d’attaque pendant 2 tours pour chaque attaque reçue pendant l’ultime"}]};
function tauntOf(u){const F=(u.side=="p"?B.E:B.P).filter(x=>x.hp>0&&(x.tnt>0||x.ut>0));return F[0]||null}
function dkRed(d){return Math.max(.25,d.adv>0?.8:0,d.ut>0?(d.ut>=2?.8:.3):0)}
function dkSelf(u,k,mv){
 if(mv.dkadv){u.adv=2;u.advf=1;u.fx="🟡 −80 %";B.log.push(`🟡 ${u.e} ${u.n} → ${mv.nm} (dégâts subis −80 % et +10 % de bouclier par tour pendant 2 tours)`)}
 else{u.ut=2;u.utf=1;u.uhc=0;u.fx="📣 Provocation";B.log.push(`📣 ${u.e} ${u.n} → ${mv.nm} : toutes les attaques ennemies sont attirées sur elle pendant 2 tours (1er tour : −80 % de dégâts subis)`);u.ch=0}
 u.vs=mv.vfx;u.va=mv.vfx;if(mv.pre)B.la={u,mv};if(!mv.pre)sfx(k==2?"ult":"click")}
function dkTick(u){
 if(u.dkbt>0){if(u.dkbf)u.dkbf=0;else{u.dkbt--;if(u.dkbt==0){u.dkb=0;B.log.push(`⚔️ ${u.e} ${u.n} : fin du bonus d’attaque du Croisé indestructible`)}}}
 if(u.adv>0){if(u.advf)u.advf=0;else{const g=Math.round(u.mh*.1);u.shd=Math.min(u.mh,Math.round((u.shd||0)+g));u.fx="🛡️+"+g;u.adv--;B.log.push(`🟡 ${u.e} ${u.n} gagne ${g} de bouclier (Je dois encaisser les attaques !)`)}}
 if(u.ut>0){if(u.utf)u.utf=0;else{u.ut--;
  if(u.ut==1){const b0=u.shd||0;u.shd=Math.min(u.mh,Math.round(b0+u.mh*.5));const g=Math.round(u.shd-b0);u.ush=g;u.fx="🛡️+"+g;B.log.push(`🔰 ${u.e} ${u.n} : 2e tour du Croisé indestructible (dégâts subis −30 %, bouclier +${g})`)}
  else if(u.ut==0){const n=u.uhc||0;u.uhc=0;
   if(u.ush>0&&u.hp>0){const lost=Math.min(u.shd||0,u.ush);u.shd=Math.max(0,(u.shd||0)-u.ush);u.fx="🛡️−"+lost;B.log.push(`🛡️ ${u.e} ${u.n} : le bouclier du Croisé indestructible disparaît (−${lost})`)}u.ush=0;
   if(u.hp>0&&n>0){const AL=(u.side=="p"?B.P:B.E).filter(x=>x!=u&&x.hp>0);
    if(AL.length){const al=AL.reduce((m,x)=>x.atk>m.atk?x:m);al.dkb=(al.dkb||0)+10*n;al.dkbt=2;al.dkbf=1;al.fx="⚔️+"+10*n+" %";B.log.push(`⚔️ ${u.e} ${u.n} a encaissé ${n} attaque${n>1?"s":""} : ${al.e} ${al.n} gagne +${10*n} % d’attaque pendant 2 tours`)}
    else B.log.push(`${u.e} ${u.n} a encaissé ${n} attaque${n>1?"s":""}, mais n’a aucun allié à renforcer`)}
   else B.log.push(`${u.e} ${u.n} : fin du Croisé indestructible`)}}}}
const DKS=96;
function dkPos(){if(!B)return;const sl=document.querySelector(".dkslot");if(!sl)return;const r=sl.getBoundingClientRect();
 const L=dkList();L.forEach((u,i)=>{const e=uEl(u);if(!e)return;const R=ctr(e);
  e.style.translate=`${Math.round((r.left+r.right)/2-R.x+dkOff(i,L.length,R.w))}px ${Math.round((r.top+r.bottom)/2-R.y)}px`;e.style.zIndex=8})}
/* plusieurs « Croisé indestructible » actifs en même temps : les cartes se rangent côte à côte dans l’emplacement au lieu de se superposer */
function dkList(){return B?[...B.P,...B.E].filter(u=>u.hp>0&&u.ut>0):[]}
function dkOff(i,n,w){return(i-(n-1)/2)*((w||DKS)+8)}
NV.dkblind=async function(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]);a.style.zIndex=10;
 for(let i=0;i<3;i++){const s=i%2?1:-1,ox=s*(T.w*.55+8*i),oy=(i-1)*14;
  sfxSwing();
  a.animate([{transform:"none"},{transform:`translate(${(T.x-A.x)*.7+ox*.4}px,${(T.y-A.y)*.7+oy}px) rotate(${s*12}deg) scale(1.1)`,offset:.55},{transform:"none"}],{duration:380,easing:"ease-in-out"});
  await sl(200);
  nSlash({x:T.x+ox,y:T.y+oy},s*35,Math.max(70,T.w),7);nPop({x:T.x+ox*1.1,y:T.y-T.h*.45+oy},"💨",30,520,-14);
  ts[0].animate([{transform:"none"},{transform:`translateX(${-s*10}px) rotate(${-s*4}deg)`},{transform:"none"}],{duration:260});
  tone(170,0,.12,"triangle",.05,110);await sl(190)}
 nPop(T,"🌫️",52,700,-10);tone(300,0,.35,"sine",.06,150);await sl(250);a.style.zIndex=""};
NV.dkadv=async function(u,v){const{a}=nAll(u,v);if(!a)return;const A=ctr(a);tone(220,0,.6,"sine",.08,520);nGlow(a,"#ffd34a",800);
 nRing(A,"#ffd34a",2.6);nRing(A,"#fff3b0",3.4);nPop({x:A.x,y:A.y-A.h*.45},"🛡️",46,800,-20);nBurst(A,14,70);await sl(700)};
NV.dkult=async function(u,v){const{a}=nAll(u,v);if(!a)return;const A=ctr(a);tone(110,0,.9,"sawtooth",.1,440);noise(0,.5,.2);nFlash("#ffd34a",.7);
 const rows=document.querySelectorAll(".brow");
 if(rows.length>1){const r0=rows[0].getBoundingClientRect(),r1=rows[1].getBoundingClientRect(),dx=(r0.left+r0.right)/2-A.x+(()=>{const L=dkList(),i=L.indexOf(u);return i<0?0:dkOff(i,L.length,A.w)})(),dy=r0.bottom+DKS/2+3-A.y;a.style.zIndex=10;
  await a.animate([{translate:"0 0",transform:"none",filter:"none"},{translate:`${dx}px ${dy}px`,transform:"scale(1.3)",filter:"brightness(1.6) drop-shadow(0 0 16px #ffd34a)",offset:.6},{translate:`${dx}px ${dy}px`,transform:"none",filter:"none"}],{duration:900,easing:"ease-in-out",fill:"forwards"}).finished.catch(()=>{});
  const C={x:A.x+dx,y:A.y+dy,w:A.w,h:A.h};nRing(C,"#ffd34a",3);nRing(C,"#fff",4.2);nPop(C,"🛡️",64,900,-20);nBurst(C,24,110);tone(660,0,.3,"triangle",.1,1100)}
 await sl(300);a.style.zIndex=""};
const nU=(u,v)=>(u.side=="p"?B.E:B.P).filter(x=>x.va==v).map(x=>({x,e:uEl(x)})).filter(o=>o.e);
const nShard=(T,n,r)=>{for(let i=0;i<n;i++){const an=-Math.PI/2+(Math.random()-.5)*Math.PI*1.3,d=(r||80)*(.5+Math.random()*.7),e=nEl("shd",T.x-5,T.y-5,10,14);nA(e,[{transform:"translate(0,0) rotate(0deg) scale(.6)",opacity:1},{transform:`translate(${Math.cos(an)*d}px,${Math.sin(an)*d+30}px) rotate(${Math.random()*360}deg) scale(1.1)`,opacity:0}],{duration:520+Math.random()*260,easing:"ease-out"}).then(()=>e.remove())}};
/* Wiz — Éclat de glace : un pique de glace tombe sur l'ennemi */
NV.wice=async function(u,v){const{a,A}=nT(u,v),us=nU(u,v);if(!a||!us[0])return;const t=us[0],T=ctr(t.e);
 nGlow(a,"#8fd8ff",500);nRune(A,70);tone(900,0,.35,"sine",.07,1500);await sl(350);
 const w=26,h=84,y0=Math.max(6,T.y-T.h/2-170),e=nEl("ice",T.x-w/2,y0,w,h);sfxSwing();
 await nA(e,[{transform:"translateY(0)",opacity:0},{transform:"translateY(8px)",opacity:1,offset:.12},{transform:`translateY(${T.y-h*.75-y0}px)`,opacity:1}],{duration:460,easing:"cubic-bezier(.4,0,.9,.7)"});
 e.remove();nShard(T,14,90);nRing(T,"#bfeaff",2.2);nShake(t.e);sfxThwack();tone(1800,0,.25,"triangle",.08,600);
 if(t.x.frz&&t.x.hp>0)nPop({x:T.x,y:T.y-T.h*.4},"❄️",40,700,-14);await sl(380)};
/* Wiz — Crystal prison : l'ennemi est enfermé dans un bloc de glace */
NV.wcage=async function(u,v){const{a,A}=nT(u,v),us=nU(u,v);if(!a||!us[0])return;const t=us[0],T=ctr(t.e),fr=t.x.frz&&t.x.hp>0;
 nGlow(a,"#8fd8ff",600);nRune(A,80);tone(500,0,.7,"sine",.07,1700);await sl(350);
 for(let i=0;i<5;i++){const w=14+Math.random()*12,hh=T.h*(.5+Math.random()*.6),x=T.x-T.w*.45+i*(T.w*.9/4),e=nEl("ice",x-w/2,T.y+T.h/2-hh,w,hh,"transform-origin:50% 100%;clip-path:polygon(50% 0,100% 100%,0 100%)");
  nA(e,[{transform:"scaleY(0)",opacity:1},{transform:"scaleY(1)",opacity:1,offset:.5},{transform:"scaleY(1)",opacity:0}],{duration:620,easing:"ease-out",delay:i*45}).then(()=>e.remove());tone(700+i*140,i*.045,.12,"triangle",.05,300)}
 await sl(260);const W=T.w+14,H=T.h+14,b=nEl("iceb",T.x-W/2,T.y-H/2,W,H,"transform-origin:50% 100%");
 await nA(b,[{transform:"scale(.6,.2)",opacity:0},{transform:"scale(1.06)",opacity:1,offset:.6},{transform:"scale(1)",opacity:1}],{duration:380,easing:"ease-out"});
 nRing(T,"#e4f8ff",2.4);nShake(t.e);sfxThwack();tone(2200,0,.3,"triangle",.07,900);noise(0,.15,.2);
 if(fr){nPop({x:T.x,y:T.y-T.h*.35},"❄️",44,800,-16);await sl(700);await nA(b,[{opacity:1},{opacity:0}],{duration:300});b.remove()}
 else{nShard(T,22,110);b.remove();tone(1400,0,.3,"square",.06,300)}
 await sl(200)};
/* Wiz — Blizzard éternel : pluie de piques de glace sur tous les ennemis visés */
NV.wrain=async function(u,v){const{a,A}=nT(u,v),us=nU(u,v);if(!a||!us.length)return;
 nGlow(a,"#8fd8ff",700);nRune(A,90);nFlash("#bfe9ff",.6);tone(300,0,.9,"sawtooth",.05,900);noise(0,.8,.12);await sl(450);
 await Promise.all(us.map(async(t,k)=>{const T=ctr(t.e);await sl(k*150);
  await Promise.all(Array.from({length:9},async(_,i)=>{await sl(i*70+Math.random()*60);const w=16+Math.random()*10,h=58+Math.random()*30,ox=(Math.random()-.5)*T.w*.9,y0=Math.max(6,T.y-T.h/2-150),e=nEl("ice",T.x+ox-w/2,y0,w,h);
   await nA(e,[{transform:"translateY(0)",opacity:1},{transform:`translateY(${T.y-h*.6+(Math.random()-.5)*T.h*.5-y0}px)`,opacity:1}],{duration:340,easing:"cubic-bezier(.4,0,.9,.7)"});
   e.remove();nShard({x:T.x+ox,y:T.y+(Math.random()-.5)*T.h*.4},5,50);if(i%3==0){nShake(t.e);tone(1400+Math.random()*900,0,.1,"triangle",.05,500)}}));
  nRing(T,"#bfeaff",2.6);nPop({x:T.x,y:T.y-T.h*.45},t.x.frz&&t.x.hp>0?"❄️":"✦",40,700,-14);sfxThwack()}));
 await sl(300)};
/* Vanir — Rayon démoniaque : rayon violet et rouge */
NV.vray=async function(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),{e,g}=nLine("dray",A,T,14);
 nGlow(a,"#c13bff",420);nRing(A,"#c13bff",2);tone(120,0,.55,"sawtooth",.1,700);await sl(220);
 await nA(e,[{transform:`rotate(${g}deg) scaleX(0)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1}],{duration:200,easing:"ease-in"});
 nRing(T,"#ff4d6d",2.4);nShake(ts[0]);sfxThwack();nPop(T,"💥",56,420,-8);
 e.animate([{transform:`rotate(${g}deg) scaleX(1) scaleY(1.3)`},{transform:`rotate(${g}deg) scaleX(1) scaleY(.7)`},{transform:`rotate(${g}deg) scaleX(1) scaleY(1.2)`}],{duration:160,iterations:3});
 await sl(480);await nA(e,[{opacity:1},{opacity:0}],{duration:180});e.remove()};
/* Vanir — Lecture de pensée : l'œil révèle la cible, puis frappe */
NV.vmind=async function(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),Y={x:T.x,y:T.y-T.h*.75};a.style.zIndex=10;
 tone(300,0,.8,"sine",.07,900);nGlow(a,"#c13bff",600);nPop(Y,"👁️",54,1100,-6);
 for(let i=0;i<3;i++){nRing(Y,"#c13bff",3);await sl(220)}
 const r=nEl("rng",T.x-T.w*.7,T.y-T.w*.7,T.w*1.4,T.w*1.4,"--c:#ff4d6d;border-style:dashed");nA(r,[{transform:"scale(2) rotate(0deg)",opacity:0},{transform:"scale(1) rotate(180deg)",opacity:1,offset:.6},{transform:"scale(.9) rotate(200deg)",opacity:0}],{duration:620,easing:"ease-out"}).then(()=>r.remove());
 await sl(520);nDash(a,A,T,.55,420);sfxSwing();await sl(210);nSlC(T,-30,Math.max(80,T.w*1.2),8,"vn");nShake(ts[0]);sfxThwack();await sl(300);a.style.zIndex=""};
/* Vanir — Regard du duc : un grand œil, des rayons sur chaque cible */
NV.vgaze=async function(u,v){const{a,A,ts}=nT(u,v);if(!a||!ts.length)return;const E={x:A.x,y:A.y-A.h*.9};
 tone(100,0,1,"sawtooth",.09,500);nFlash("#7a1fd0",.7);nGlow(a,"#ff4d6d",800);nPop(E,"👁️",84,1300,-10);nRing(E,"#ff4d6d",3.6);await sl(700);
 await Promise.all(ts.map(async(t,i)=>{await sl(i*120);const T=ctr(t),{e,g}=nLine("dray",E,T,7);
  await nA(e,[{transform:`rotate(${g}deg) scaleX(0)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1}],{duration:240,easing:"ease-in"});
  nRing(T,"#ff4d6d",2.2);nShake(t);sfxThwack();nPop({x:T.x,y:T.y-T.h*.4},"🔻",36,900,12);
  t.animate([{filter:"none"},{filter:"brightness(.6) saturate(1.8) drop-shadow(0 0 8px #a02bff)"},{filter:"none"}],{duration:700});
  await sl(380);await nA(e,[{opacity:1},{opacity:0}],{duration:200});e.remove()}));await sl(150)};
/* Kazuma — Tir à l’arc : une flèche file sur l’ennemi */
NV.kzarrow=async function(u,v){const{a,A,ts}=nT(u,v),us=nU(u,v);if(!a||!ts[0])return;const T=ctr(ts[0]),dx=T.x-A.x,dy=T.y-A.y,r=Math.atan2(dy,dx),g=r*180/Math.PI,len=Math.hypot(dx,dy)||1,L=48;
 a.animate([{transform:"none"},{transform:`translate(${-dx/len*7}px,${-dy/len*7}px) scale(1.06)`,offset:.6},{transform:"none"}],{duration:300,easing:"ease-out"});tone(180,0,.18,"triangle",.07,110);await sl(230);
 const e=nEl("arw",A.x-L/2,A.y-3,L,6);sfxSwing();
 await nA(e,[{transform:`translate(0px,0px) rotate(${g}deg)`,opacity:1},{transform:`translate(${dx-Math.cos(r)*L*.35}px,${dy-Math.sin(r)*L*.35}px) rotate(${g}deg)`,opacity:1}],{duration:230,easing:"cubic-bezier(.3,.6,.6,1)"});
 nRing(T,"#d9e2ea",1.7);nShake(ts[0]);sfxThwack();tone(900,0,.1,"square",.06,300);
 if(us[0]&&us[0].x.imm>0)nPop({x:T.x,y:T.y-T.h*.45},"🎯",36,700,-12);
 await sl(260);await nA(e,[{opacity:1},{opacity:0}],{duration:160});e.remove()};
/* Kazuma — Steal : comme Chris, mais il rentre avec un trésor */
NV.kzsteal=async function(u,v){await NV.csteal(u,v);const a=uEl(u);if(!a)return;const A=ctr(a);
 nGlow(a,"#ffd34a",1000);nRing(A,"#ffd34a",2.8);nRing(A,"#fff3b0",3.6);
 ["💰","💎","🪙","✨","💰"].forEach((m,i)=>setTimeout(()=>{nPop({x:A.x+(i-2)*24,y:A.y-A.h*.2},m,28+(i%2)*10,850,-38-i*5);tone(1500+i*170,0,.1,"sine",.07,2300)},i*110));
 for(let i=0;i<12;i++){const dx=(Math.random()-.5)*110,up=50+Math.random()*50,e=nEl("cn",A.x-5,A.y-5,10,10);
  nA(e,[{transform:"translate(0,0) scale(.6)",opacity:1},{transform:`translate(${dx}px,${-up}px) scale(1)`,opacity:1,offset:.5},{transform:`translate(${dx*1.25}px,${A.h*.4}px) scale(.8)`,opacity:0}],{duration:700+Math.random()*350,easing:"ease-out"}).then(()=>e.remove())}
 await sl(950)};
/* ===== Wolbach : passifs, compétences, animations (violet sombre) ===== */
PS.wlu=["Lune écarlate","Régénère automatiquement 10 % de son ultime à chaque tour"];
PS.wsa=["Deuil lunaire","Chaque fois qu’un allié meurt, elle se soigne de 20 % de ses PV max"];
PS.wso=["Dernière lune","Quand elle est seule sur le terrain, elle utilise automatiquement son attaque avancée (une seule fois), puis toutes ses stats augmentent de 15 %"];
const WOLU=p=>`Inflige ${p} % de l’attaque spéciale à 1 ennemi${p==500?"":" (500 % à la 1re utilisation)"}. Perd 100 % de dégâts à chaque utilisation (minimum 100 %). Si l’ennemi meurt, elle récupère 85 % de son ultime au tour suivant`;
KITS["Wolbach"]={mh:100,atk:70,spa:120,def:65,sdf:110,spd:85,ps:["wlu","wsa","wso"],mv:[
 {k:0,t:"p",nm:"Freeze gust",pw:66,sl:10,fz:.3,vfx:"wfrz",pre:1,ds:"Inflige 110 % de l’attaque, réduit la vitesse de la cible de 10 % et a 30 % de chances de la geler"},
 {k:1,t:"s",nm:"Inferno",pw:114,cd:2,aoe:9,wall:1,kheal:20,vfx:"winf",pre:1,ds:"Inflige 190 % de l’attaque spéciale à tous les ennemis. Chaque ennemi tué la soigne de 20 % de ses PV actuels (pas de ses PV max)"},
 {k:2,t:"s",nm:"Explosion divine",pw:300,wdec:60,wmin:60,kult:85,vfx:"wdiv",pre:1,ds:WOLU(500)}]};
function wolDs(u){const m=u.mv[2];if(!m||!m.wdec)return;m.ds=WOLU(Math.round(Math.max(m.wmin||60,m.pw-m.wdec*(u.wuse||0))/.6))}
function wolKill(u,mv,KL){
 if(mv.wdec){u.wuse=(u.wuse||0)+1;wolDs(u)}
 if(!KL||u.hp<=0)return;
 if(mv.kheal){let t=0;for(let i=0;i<KL;i++){const h=Math.min(u.mh-u.hp,Math.round(u.hp*mv.kheal/100));u.hp+=h;t+=h}
  if(t>0){u.fx="💚+"+t;B.log.push(`${u.e} ${u.n} dévore ${KL>1?KL+" ennemis":"un ennemi"} et se soigne de ${t} PV`)}}
 if(mv.kult){u.krc=1;B.log.push(`💥 ${u.e} ${u.n} anéantit sa cible : elle récupérera ${mv.kult} % de son ultime au prochain tour`)}}
function wolTick(u){
 if(u.krc){u.krc=0;u.ch=Math.min(u.need,u.ch+Math.round(u.need*.85));B.log.push(`${u.e} ${u.n} récupère 85 % de son ultime`)}
 if(has(u,"wlu"))u.ch=Math.min(u.need,u.ch+Math.round(u.need*.1))}
function wolGrief(v,u){const h=Math.min(v.mh-v.hp,Math.round(v.mh*.2));if(h>0){v.hp+=h;v.fx="💚+"+h;B.log.push(`${v.e} ${v.n} (${PS.wsa[0]}) : ${u.n} est tombé, elle se soigne de ${h} PV`)}}
async function wolSolo(u){const b=B,E=(u.side=="p"?b.E:b.P).filter(x=>x.hp>0);
 b.log.push(`${u.e} ${u.n} est seule sur le terrain : ${PS.wso[0]} !`);rb();
 if(E.length){u.cd=0;doAct(u,1,E[0]);const po=await castAnim();if(B!==b)return;rb();po&&po()}
 if(u.hp>0){const oh=u.mh;["mh","atk","spa","def","sdf","spd"].forEach(q=>{u[q]=Math.round(u[q]*1.15)});u.hp=Math.min(u.mh,u.hp+(u.mh-oh));u.need=Math.round(u.mh*(u.ndr||.8));u.ch=Math.min(u.ch,u.need);
  if(u.o)["atk","spa","def","sdf","spd"].forEach(q=>{u.o[q]=u[q]});(u.pb=u.pb||[]).push("🌑 Dernière lune : toutes les stats +15 %");
  u.fx="⬆️ +15 %";b.log.push(`${u.e} ${u.n} : toutes ses stats augmentent de 15 %`)}
 rb()}
const wShard=(T,n,r)=>{for(let i=0;i<n;i++){const an=Math.random()*Math.PI*2,d=(r||80)*(.4+Math.random()*.8),e=nEl("wsh",T.x-6,T.y-8,12,16);nA(e,[{transform:"translate(0,0) rotate(0deg) scale(.6)",opacity:1},{transform:`translate(${Math.cos(an)*d}px,${Math.sin(an)*d+20}px) rotate(${Math.random()*540}deg) scale(1.2)`,opacity:0}],{duration:600+Math.random()*400,easing:"ease-out"}).then(()=>e.remove())}};
const wEmb=(T,n,r)=>{for(let i=0;i<n;i++){const an=Math.random()*Math.PI*2,d=(r||80)*(.4+Math.random()*.8),e=nEl("wem",T.x-4,T.y-4,8,8);nA(e,[{transform:"translate(0,0) scale(.6)",opacity:1},{transform:`translate(${Math.cos(an)*d}px,${Math.sin(an)*d-30}px) scale(1.3)`,opacity:0}],{duration:600+Math.random()*500,easing:"ease-out"}).then(()=>e.remove())}};
const wHue=(e,x)=>{if(e&&e.style)e.style.filter=x||"hue-rotate(240deg) saturate(1.7) drop-shadow(0 0 10px #b028ff)"};
/* Freeze gust : rafale glaciale violette */
NV.wfrz=async function(u,v){const{a,A,ts}=nT(u,v),us=nU(u,v);if(!a||!ts[0]||!us[0])return;const t=us[0],T=ctr(t.e);
 nGlow(a,"#b028ff",520);tone(200,0,.6,"sawtooth",.05,1300);noise(0,.7,.14);
 const L=Math.hypot(T.x-A.x,T.y-A.y),g=Math.atan2(T.y-A.y,T.x-A.x)*180/Math.PI;
 await Promise.all([0,1,2,3,4].map(async i=>{await sl(i*70);const th=5+(i%2)*4,e=nEl("wgs",A.x,A.y-th/2+(i-2)*12,L,th,"transform-origin:0 50%;");
  await nA(e,[{transform:`rotate(${g}deg) scaleX(0)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1,offset:.55},{transform:`rotate(${g}deg) scaleX(1)`,opacity:0}],{duration:420,easing:"ease-out"});e.remove()}));
 nRing(T,"#e07bff",2.6);nRing(T,"#7a1fd0",3.4);nShake(t.e);sfxThwack();tone(1800,0,.25,"triangle",.07,600);wShard(T,16,100);
 if(t.x.frz&&t.x.hp>0){nPop({x:T.x,y:T.y-T.h*.35},"❄️",44,800,-16);t.e.animate([{filter:"none"},{filter:"hue-rotate(250deg) brightness(1.4) drop-shadow(0 0 10px #b028ff)"},{filter:"none"}],{duration:700})}
 else if(t.x.slt>0)nPop({x:T.x,y:T.y-T.h*.4},"🐌",36,700,-12);
 await sl(380)};
/* Inferno : colonnes de flammes violettes sous chaque ennemi */
NV.winf=async function(u,v){const{a,A}=nT(u,v),us=nU(u,v);if(!a||!us.length)return;
 nGlow(a,"#b028ff",900);nRune(A,90);nFlash("#5a0090",.7);
 tone(90,0,1,"sawtooth",.08,500);tone(180,.1,.8,"sawtooth",.04,900);noise(0,.9,.14);
 const wv=nEl("wor",A.x-30,A.y-30,60,60);nA(wv,[{transform:"scale(.3)",opacity:.9},{transform:"scale(12)",opacity:0}],{duration:900,easing:"ease-out"}).then(()=>wv.remove());
 await sl(380);
 await Promise.all(us.map(async(o,k)=>{await sl(k*140);const T=ctr(o.e),h=Math.max(120,T.h*2.4),w=Math.max(54,T.w*1.1),e=nEl("wfp",T.x-w/2,T.y+T.h*.5-h,w,h,"transform-origin:50% 100%;");
  tone(120+k*30,0,.5,"sawtooth",.06,60);
  const p=nA(e,[{transform:"scaleY(0)",opacity:1},{transform:"scaleY(1)",opacity:1,offset:.35},{transform:"scaleY(1.08) scaleX(.9)",opacity:.9,offset:.7},{transform:"scaleY(1.2) scaleX(.6)",opacity:0}],{duration:900,easing:"ease-out"});
  await sl(250);nRing(T,"#ff7bff",2.6);nRing(T,"#8a2be2",3.4);nShake(o.e);sfxThwack();wEmb(T,10,80);
  wHue(nPop({x:T.x,y:T.y-T.h*.3},"🔥",50,800,-26));
  o.e.animate([{filter:"none"},{filter:"brightness(.6) saturate(2) hue-rotate(230deg) drop-shadow(0 0 10px #b028ff)"},{filter:"none"}],{duration:700});
  if(o.x.hp<=0)nPop({x:T.x,y:T.y-T.h*.45},"💀",40,900,-20);
  await p;e.remove()}));
 if(/^💚/.test(u.fx||"")){const e2=uEl(u)||a,A2=ctr(e2);nRing(A2,"#7dffb0",2.4);nPop({x:A2.x,y:A2.y-A2.h*.4},"💚",36,900,-26)}
 await sl(150)};
/* Explosion divine : cercles magiques violets, lune rouge, tentacules d'énergie sombre */
function wolCastHTML(){
 const K=[.9,.72,.58,.5,.58,.72,1],Y=[-.6,-.445,-.31,-.195,-.083,.07,.32],SP=[6,4.6,3.6,2.8,3.6,4.6,6];
 const P=(a,r)=>{const t=a*Math.PI/180;return(100+r*Math.cos(t)).toFixed(1)+" "+(100+r*Math.sin(t)).toFixed(1)};
 const blades=Array.from({length:10},(_,i)=>{const a=i*36;return `<path d="M100 100 Q${P(a-28,52)} ${P(a,88)} A88 88 0 0 1 ${P(a+36,88)} Q${P(a+8,52)} 100 100Z" fill="#3a0066" fill-opacity=".6" stroke="#e07bff" stroke-width="1.6"/>`}).join("");
 const spokes=Array.from({length:12},(_,i)=>{const a=P(i*30,40).split(" "),b=P(i*30,86).split(" ");return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#ff7bff" stroke-width="1.6"/>`}).join("");
 const rn=Array.from({length:24},(_,i)=>{const t=i%3,d=t==0?"M0 0v9M0 2l5 4":t==1?"M0 0v9M0 3l-4 4M0 7l4 3":"M-4 3l4 4 4-4M0 0v9";return `<path transform="rotate(${i*15} 100 100) translate(100 12)" d="${d}"/>`}).join("");
 const disc=i=>`<svg viewBox="0 0 200 200" fill="none"><circle cx="100" cy="100" r="95" stroke="#a020f0" stroke-opacity=".3" stroke-width="11"/><circle cx="100" cy="100" r="95" stroke="#e8a6ff" stroke-width="2.4"/><circle cx="100" cy="100" r="90" fill="#1a0030" fill-opacity=".45" stroke="#c13bff" stroke-width="1.6"/><g stroke="#ff9bff" stroke-width="1.3" stroke-linecap="round">${rn}</g>${i==0||i==6?blades:`<circle cx="100" cy="100" r="62" stroke="#e07bff" stroke-width="2"/>${spokes}`}<circle cx="100" cy="100" r="34" stroke="#ff9bff" stroke-width="2.2"/><circle cx="100" cy="100" r="14" fill="#ff7bff" fill-opacity=".55"/></svg>`;
 const ds=K.map((k,i)=>`<div class="mdw" style="--k:${k};--y:${Y[i]};--t:${(.1+(6-i)*.22).toFixed(2)}s;--sp:${SP[i]}s;--dr:${i%2?"reverse":"normal"}">${disc(i)}</div>`).join("");
 const tp=["M-20 700C60 520 20 420 120 360S250 300 210 180","M420 690C330 560 380 470 290 400S160 360 190 240","M-20 330C80 300 110 220 60 120S120 20 190 40","M420 300C320 280 300 200 350 120S300 30 230 50","M-20 520C100 560 160 640 300 600","M420 560C300 520 260 600 120 640"].map((d,i)=>`<path class="a" d="${d}"/><path class="c" pathLength="100" d="${d}" style="animation-delay:${-i*.8}s"/>`).join("");
 const sh=Array.from({length:7},(_,i)=>`<i class="wvh" style="left:${8+i*13}%;top:${14+(i*37%55)}%;--r:${i*47%360}deg;--d:${3+i%3}s;--w:${10+i*3%9}px;animation-delay:${-i*.7}s"></i>`).join("");
 const em=Array.from({length:14},(_,i)=>`<i class="wve" style="left:${(i*29)%100}%;--d:${(i*.37)%2.6}s;--s:${3+i%4}px"></i>`).join("");
 return `<div class="wvm"></div><svg class="wvt" viewBox="0 0 400 700" preserveAspectRatio="xMidYMid slice">${tp}</svg>${em}${sh}<div class="mgbm"></div>${ds}<div class="mgf"></div>`}
NV.wdiv=async function(u,v){const{a}=nT(u,v),us=nU(u,v),t=us[0];
 const d=document.createElement("div");d.id="wcw";d.innerHTML=wolCastHTML();document.body.appendChild(d);
 try{
  tone(46,0,3.4,"sawtooth",.07,92);tone(69,.3,3.2,"triangle",.05,138);noise(.2,3,.05);
  [.9,1.6,2.2,2.7,3.05,3.3].forEach(x=>{tone(58,x,.22,"sine",.2,36);tone(58,x+.16,.2,"sine",.14,36)});
  for(let i=0;i<6;i++)tone(700+i*140,1+i*.35,.5,"sine",.025+i*.004,500+i*70);
  tone(110,3.1,.3,"sawtooth",.1,600);
  noise(3.4,.9,.45);tone(40,3.4,2.4,"sawtooth",.16,20);tone(30,3.4,2.4,"square",.05);
  [294,349,440,587].forEach((f,i)=>tone(f,3.45+i*.06,1.8,"sawtooth",.035));
  tone(2637,3.75,1.8,"sine",.08);tone(3136,3.95,1.8,"sine",.06);tone(3951,4.15,1.6,"sine",.04);
  if(a)nGlow(a,"#b028ff",1400);
  await sl(3400);
  if(t&&t.e){const T=ctr(t.e);
   nRing(T,"#fff",5);nRing(T,"#e07bff",7.5);nRing(T,"#8a2be2",10);
   const o=nEl("wor",T.x-30,T.y-30,60,60);nA(o,[{transform:"scale(.2)",opacity:1},{transform:"scale(7)",opacity:0}],{duration:1000,easing:"ease-out"}).then(()=>o.remove());
   wHue(nPop(T,"💥",100,950,-20));wShard(T,28,170);wEmb(T,22,150);nShake(t.e);
   t.e.animate([{filter:"none"},{filter:"brightness(.5) saturate(2) hue-rotate(230deg) drop-shadow(0 0 12px #b028ff)"},{filter:"none"}],{duration:900});
   if(t.x.hp<=0)nPop({x:T.x,y:T.y-T.h*.4},"💀",52,1000,-24)}
  if(u.krc){const e2=uEl(u)||a;if(e2){const A2=ctr(e2);nRing(A2,"#ff7bff",3);nGlow(e2,"#e07bff",900);nPop({x:A2.x,y:A2.y-A2.h*.4},"⚡",40,900,-26)}}
  await sl(1000)}finally{d.remove()}};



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
 const artOf=x=>x.artO||(x.side=="p"?acl(x.n,x.sh):(ART[x.n]?(x.sh&&ART[x.n].s?ART[x.n].s:ART[x.n].n):""));   /* artO : nouvelle illustration après une transformation / libération */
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
