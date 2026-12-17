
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
const isDM=u=>window.sgHasTag?(window.sgHasTag(u,"Démon")||window.sgHasTag(u,"Mort-vivant")):DEMS.has(u.n);
const isGod=u=>window.sgHasTag?window.sgHasTag(u,"Divinité"):GODS.has(u.n);
const isKS=u=>window.sgHasTag?window.sgHasTag(u,"Konosuba"):!(POOL.find(q=>q.n==u.n)&&POOL.find(q=>q.n==u.n).b>0);
PS.aqp=["Bénédiction d’Aqua","Chaque tour, soigne l’allié ayant le moins de PV de 15 % de ses PV max. Si cet allié vient du booster Konosuba ou est un dieu / une déesse : 30 % de soin et +5 % de vitesse (max 3 fois)"];
KITS["Aqua"]={mh:100,atk:82,spa:110,def:70,sdf:105,spd:85,ps:["aqp"],mv:[
 {k:0,t:"p",nm:"God blow",pw:84,vfx:"agod",pre:1,ds:"Inflige 140 % de l’attaque"},
 {k:1,t:"s",nm:"Sacred water",cd:2,sup:1,all:1,dgb:30,vfx:"asac",pre:1,ds:"Augmente de 30 % les dégâts et dégâts spéciaux de tous les alliés pendant 2 tours"},
 {k:2,t:"p",nm:"God requiem",pw:240,dm:[240,120],vfx:"areq",pre:1,ds:"Inflige 400 % de l’attaque à 1 ennemi démon ou mort-vivant (200 % si ce n’est pas le cas)"}]};
PS.kzd=["Chance du voleur","15 % d’esquive. +30 % d’esquive quand il attire une attaque sur lui"];
PS.kzm=["Duo d’aventuriers","Si Megumin est dans l’équipe : vitesse +25 %. Quand elle vient de faire son ultime : son immobilisation est divisée par 2 et il attire la première attaque qui la vise"];
PS.kzs=["Esprit d’équipe","Darkness dans l’équipe : défense et défense spéciale +25 %. Aqua dans l’équipe : toutes ses stats +20 %"];
PS.kzf=["Opportuniste","Quand un allié réalise son ultime, il enchaîne aussitôt avec son attaque de base sur le même ennemi (ou un ennemi automatique s’il est mort), quelle que soit sa vitesse"];
PS.kzr=["Dernière chance","1 fois par combat, avec au moins 2 alliés du booster Konosuba, revient à la vie avec 30 % de ses PV à sa mort"];
KITS["Satou Kazuma"]={mh:95,atk:82,spa:80,def:70,sdf:75,spd:100,ps:["kzd","kzm","kzs","kzf","kzr"],mv:[
 {k:0,t:"p",nm:"Tir à l’arc",pw:72,ib:.5,vfx:"kzarrow",pre:1,ds:"Inflige 120 % de l’attaque, avec +50 % de dégâts si l’ennemi est immobilisé"},
 {k:1,t:"s",nm:"Steal",pw:60,cd:2,stl:25,vfx:"kzsteal",pre:1,ds:"Inflige 100 % de l’attaque spéciale et vole 25 % de toutes les stats de l’adversaire pendant 2 tours"},
 {k:2,t:"s",nm:"Stratège",sup:1,ex:1,ug:40,ugb:60,ugs:["Megumin","Darkness","Aqua"],ds:"Augmente de 40 % la jauge d’ultime d’un allié (60 % si c’est Megumin, Darkness ou Aqua)"}]};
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
 const sp=isKS(t)||isGod(t),h=Math.min(t.mh-t.hp,Math.round(t.mh*(sp?.30:.15)));t.hp+=h;let ex="";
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
PS.lic=["Liche","Absorbe 12 % des dégâts spéciaux infligés pour se soigner"];
PS.mas=["Masque de Vanir","Renvoie 20 % des dégâts des attaques ultimes reçues"];
KITS["Wiz"]={mh:80,atk:35,spa:105,def:40,sdf:80,spd:45,ps:["lic"],mv:[
 {k:0,t:"s",nm:"Éclat de glace",pw:72,fz:.25,vfx:"wice",pre:1,ds:"Inflige 120 % de l’attaque spéciale, avec 25 % de chances de geler la cible (immobilisée 1 à 2 tours, puis vitesse −25 % pendant 1 tour)"},
 {k:1,t:"s",nm:"Crystal prison",pw:114,cd:2,fz:1,vfx:"wcage",pre:1,ds:"Inflige 190 % de l’attaque spéciale et gèle la cible"},
 {k:2,t:"s",nm:"Blizzard éternel",pw:156,aoe:2,fz:.4,vfx:"wrain",pre:1,ds:"Inflige 260 % de l’attaque spéciale à 2 ennemis, avec 40 % de chances de geler chacun"}]};
KITS["Vanir"]={mh:95,atk:70,spa:100,def:65,sdf:90,spd:75,ps:["mas"],mv:[
 {k:0,t:"s",nm:"Rayon démoniaque",pw:72,vfx:"vray",pre:1,ds:"Inflige 120 % de l’attaque spéciale"},
 {k:1,t:"p",nm:"Lecture de pensée",pw:96,cd:2,rv:1,vfx:"vmind",pre:1,ds:"Révèle la cible pendant 2 tours (elle ne peut plus esquiver) et inflige 160 % de l’attaque"},
 {k:2,t:"s",nm:"Regard du duc",pw:162,aoe:3,sdd:1,vfx:"vgaze",pre:1,ds:"Inflige 270 % de l’attaque spéciale à 3 ennemis et réduit leur défense spéciale de 20 % pendant 2 tours"}]};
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
