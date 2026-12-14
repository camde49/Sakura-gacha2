/* =====================================================================
   RAID — nouvel onglet « 🪞 Raid » dans la partie Combat (chargé en dernier, voir accounts.js)
   · un raid à la fois, qui change toutes les heures (pour l'instant : un seul, « Spiegel »)
   · 3 essais par difficulté et par heure : à chaque essai il faut changer d'équipe
     (une carte déjà utilisée lors d'un essai précédent de la même difficulté est refusée)
   · 3 difficultés : Facile (4 Spiegel qui copient tes cartes) · Normal (Frieren Spiegel) ·
     Difficile (Frieren Spiegel + 3 Spiegel)
   · une victoire rapporte des tokens de raid (S.rt.spiegel), utilisables dans la boutique du raid (vide pour l'instant)
   · le skin « Frieren Spiegel » n'est PAS dans SKINS : il n'apparaît donc jamais dans la boutique de skins
   Le moteur de combat (game.js / frieren.js) n'est pas modifié : on le prolonge par des « crochets ».
   Pour équilibrer : tout se règle dans CFG juste en dessous.
   ===================================================================== */
(function(){
/* ---------- Réglages ---------- */
const CFG={
 tries:3,                    /* essais par difficulté et par raid */
 cycleMs:3600000,            /* durée d'un raid : 1 heure */
 raids:[
  {id:"spiegel",name:"Spiegel",e:"🪞",tok:"Tokens Spiegel",te:"🪙",art:"carSpg"}
 ],
 /* Boutique du raid : se remet à zéro chaque mercredi à 12 h (heure de l'appareil).
    t = skin | item | dia | em · price = prix en tokens (pour dia/em : prix d'UNE part de per, plafonnée à cap par semaine)
    objets : 1 seul exemplaire de chaque par semaine · skins : une seule fois (possédés) */
 shop:[
  {id:"skin",   t:"skin", ref:"frieren-spiegel", price:150},
  {id:"sense",  t:"skin", ref:"sense-souvenir",  price:60 },
  {id:"insigne",t:"item", ref:"insigne",         price:80 },
  {id:"mimic",  t:"item", ref:"mimic",           price:40 },
  {id:"stille", t:"item", ref:"stille",          price:40 },
  {id:"dia",    t:"dia",  per:450, cap:4500,     price:1  },   /* 1 token = 450 💎, max 4 500 par semaine */
  {id:"em",     t:"em",   per:200, cap:2000,     price:1  }    /* 1 token = 200 💚, max 2 000 par semaine */
 ],
 diff:{
  easy:  {l:"Facile",    c:"easy",   tok:3 },
  /* hp/atk/def : multiplicateurs appliqués à Frieren · red : dégâts reçus en moins · shd : bouclier de fin de tour (% PV max)
     stMax : nombre de statuts qu'on peut lui infliger en même temps (0 = immunisée à tous les statuts) · rage : bonus sous 50 % de PV */
  normal:{l:"Normal",    c:"normal", tok:8,  hp:3,   atk:1,    def:1.2, red:.15, shd:.04, stMax:1, rage:0},
  hard:  {l:"Difficile", c:"hard",   tok:15, hp:4.5, atk:1.15, def:1.4, red:.25, shd:.05, stMax:0, rage:.25}
 }
};
const DK=["easy","normal","hard"];

/* ---------- Illustrations (classes dans raid-art.css) : utilisées aussi par l'intro d'ultime ---------- */
ART["Spiegel"]={n:"carSpg"};
ART["Frieren Spiegel"]={n:"carFSp"};

/* ---------- Passifs du boss ---------- */
PS.spg1=["Reflet de Spiegel","Subit 15 % de dégâts en moins. Ne peut subir qu’un seul statut à la fois (1 tour maximum) et un statut qui fait perdre un tour (immobilisation, gel, sommeil, paralysie, confusion) au plus tous les 3 tours. Un tour sur deux, à la fin du tour : bouclier de 4 % de ses PV max"];
PS.spg2=["Reflet de Spiegel (maître)","Subit 25 % de dégâts en moins et est immunisée à tous les statuts. Un tour sur deux, à la fin du tour : bouclier de 5 % de ses PV max. Sous 50 % de PV : « Miroir brisé » (+25 % d’attaque et d’attaque spéciale, une seule fois)"];

/* ---------- Données de sauvegarde : S.rd (essais de l'heure) et S.rt (tokens) ---------- */
const cyc=()=>Math.floor(Date.now()/CFG.cycleMs);
const curRaid=()=>CFG.raids[cyc()%CFG.raids.length];
const rById=id=>CFG.raids.find(r=>r.id==id)||CFG.raids[0];
function rs(){
 if(!S.rd||typeof S.rd!="object"||S.rd.c!==cyc())S.rd={c:cyc(),a:{},u:{},w:{},k:{}};
 for(const k of["a","u","w","k"])if(!S.rd[k]||typeof S.rd[k]!="object")S.rd[k]={};
 if(!S.rt||typeof S.rt!="object")S.rt={};
 return S.rd}
const kOf=(R,d)=>R.id+"."+d;
const used=(R,d)=>rs().a[kOf(R,d)]||0;
const lockedCards=(R,d)=>{const u=rs().u[kOf(R,d)]||[];return[...new Set(S.team.filter(Boolean).map(t=>t.n).filter(n=>u.includes(n)))]};
const nextMs=()=>(cyc()+1)*CFG.cycleMs-Date.now();
const fmt=ms=>{const s=Math.max(0,Math.ceil(ms/1000)),m=Math.floor(s/60);return String(m).padStart(2,"0")+":"+String(s%60).padStart(2,"0")};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");

/* ---------- Onglet Raid dans la partie Combat ---------- */
let RDV="main",RDCY=0;
btSub=function(){const b=(k,l)=>`<button class="${BT==k?"on":""}" onclick="btTab('${k}')">${l}</button>`;
 return `<div class="fl">${b("free","🥊 Combat libre")}${b("tower","🗼 Tours")}${b("raid","🪞 Raid")}</div>`};
const _btHTML=btHTML;
btHTML=function(){
 if(!B&&BT=="raid")return btSub()+raidHTML();
 return _btHTML.apply(this,arguments)};
window.raidView=function(v){sfx("click");RDV=v;rb()};

const DESC={
 easy:"4 cartes Spiegel (des cristaux). Chacune copie à l’identique la carte en face d’elle : apparence, stats, passifs et techniques.",
 normal:`Boss : <b>Frieren Spiegel</b> (skin exclusif). −${Math.round(CFG.diff.normal.red*100)} % de dégâts reçus, un seul statut à la fois (1 tour max), pas plus d’une neutralisation (immobilisation, sommeil…) tous les 3 tours, un petit bouclier un tour sur deux.`,
 hard:`<b>Frieren Spiegel</b> accompagnée de 3 Spiegel qui copient tes cartes. Le boss est <b>immunisée à tous les statuts</b>, −${Math.round(CFG.diff.hard.red*100)} % de dégâts reçus, petit bouclier un tour sur deux et rage sous 50 % de PV.`};
function raidHTML(){
 const R=curRaid(),st=rs(),T=S.team.filter(Boolean);RDCY=cyc();
 const tk=S.rt[R.id]||0;
 if(RDV=="shop")return raidShopHTML(R,tk);
 const head=`<div class="rdb"><div class="rdh"><div class="rdi"><i class="ca ${R.art}"></i></div><div><b>${R.e} Raid ${R.name}</b><small>Raid du moment · prochain raid dans <span class="rdcd" id="rdcd">${fmt(nextMs())}</span></small><small>${CFG.tries} essais par difficulté · change d’équipe à chaque essai</small></div></div>
  <div class="rdt"><span>${R.te} ${tk} ${R.tok}</span><button onclick="raidView('shop')">🛒 Boutique du raid</button></div></div>`;
 const rows=DK.map(d=>{
  const c=CFG.diff[d],key=kOf(R,d),u=used(R,d),left=Math.max(0,CFG.tries-u),won=!!st.w[key],lk=lockedCards(R,d);
  let bt;
  if(won)bt=`<button class="go" disabled>✅ Terminé pour ce raid</button>`;
  else if(!T.length)bt=`<button class="go" disabled>Compose d’abord une équipe</button>`;
  else if(left<=0)bt=`<button class="go" disabled>Plus d’essais pour ce raid</button>`;
  else if(lk.length)bt=`<button class="go" disabled>Change d’équipe pour combattre</button>`;
  else bt=`<button class="go" onclick="raidGo('${d}')">⚔️ Combattre (essai ${u+1}/${CFG.tries})</button>`;
  return `<div class="rdd ${c.c}${won?" done":""}"><h4>${c.l}<em>${won?"✅ Vaincu":left+"/"+CFG.tries+" essai"+(left>1?"s":"")}</em></h4><p>${DESC[d]}</p>
   <div class="rdp">${Array.from({length:CFG.tries},(_,i)=>`<i class="${i<left&&!won?"on":""}"></i>`).join("")}</div>
   <p class="rdr">Récompense : ${R.te} ${c.tok} ${R.tok}</p>
   ${!won&&left>0&&lk.length?`<div class="rdw">⚠️ ${lk.map(esc).join(", ")} ${lk.length>1?"ont":"a"} déjà servi lors d’un essai précédent. Change d’équipe (Team ou équipe rapide ci-dessus).</div>`:""}
   ${bt}</div>`}).join("");
 return head+(typeof tpBar=="function"?tpBar():"")+rows+`<p class="hint">Le raid change toutes les heures : essais et victoires sont remis à zéro.</p>`}

/* compte à rebours + passage automatique au raid suivant */
setInterval(()=>{const e=document.getElementById("rdcd");if(e)e.textContent=fmt(nextMs());
 if(typeof TAB!="undefined"&&TAB=="bt"&&BT=="raid"&&!B&&RDCY&&RDCY!==cyc())rb()},1000);

/* ---------- Construction du combat ---------- */
function mkBoss(d){
 const c=POOL.find(x=>x.n=="Frieren"),f=CFG.diff[d];if(!c)return null;
 const u=mkU(c,"e",0),need=u.need;
 u.mh=Math.round(u.mh*f.hp);u.hp=u.mh;
 u.atk=Math.round(u.atk*f.atk);u.spa=Math.round(u.spa*f.atk);
 u.def=Math.round(u.def*f.def);u.sdf=Math.round(u.sdf*f.def);
 u.need=need;u.ndr=need/u.mh;                 /* la jauge d'ultime ne grossit pas avec les PV */
 u.n="Frieren Spiegel";u.e="🪞";u.boss=1;u.spgb=d;
 u.ps=[...u.ps,d=="hard"?"spg2":"spg1"];
 return u}
const mkPlace=i=>{const u=mkU0({n:"Spiegel",e:"💎",s:"💎",r:"SR",a:4,h:4,b:0},"e",0);u.spgp=1;u.mir=i;return u};

window.raidGo=function(d){
 if(B&&!B.over)return;
 const R=curRaid(),st=rs(),key=kOf(R,d),T=S.team.filter(Boolean),f=CFG.diff[d];
 if(!f||!T.length||st.w[key]||used(R,d)>=CFG.tries||lockedCards(R,d).length)return;
 sfx("click");
 st.a[key]=used(R,d)+1;st.u[key]=[...(st.u[key]||[]),...T.map(t=>t.n)];save();   /* l'essai est consommé dès le lancement */
 const P=T.map(t=>applyIt(mkU(POOL.find(c=>c.n==t.n),"p",t.sh),ciOf(t.n))),E=[];
 const kl=Math.min(st.k[key]||0,d=="easy"?4:3);   /* les Spiegel tués lors d’un essai précédent ne reviennent pas */
 if(d=="easy"){for(let i=0;i<4-kl;i++)E.push(mkPlace(i%P.length))}
 else{const bs=mkBoss(d);if(!bs){st.a[key]--;save();return}E.push(bs);
  if(d=="hard")for(let i=0;i<3-kl;i++)E.push(mkPlace(i%P.length))}
 const b=B={P,E,round:1,order:[],cur:null,mv:null,info:null,over:null,res:null,
  log:[`${R.e} Raid ${R.name} — ${f.l} (essai ${st.a[key]}/${CFG.tries})`].concat(kl?[`${R.e} ${kl} Spiegel déjà détruit${kl>1?"s":""} lors d’un essai précédent : ils ne reviennent pas`]:[]),rd:{id:R.id,d,key,cy:st.c}};
 render();raidStart(b).catch(e=>{console.error("[raid]",e);if(B===b&&!b.rvd)btRun().catch(x=>console.error(x))})};

/* ---------- Animation d'entrée : les cristaux Spiegel copient les cartes en face ---------- */
function banner(t,s){const e=document.createElement("div");e.className="spgtxt";e.innerHTML=esc(t)+(s?`<small>${esc(s)}</small>`:"");document.body.appendChild(e);setTimeout(()=>e.remove(),2300)}
function backdrop(){const e=document.createElement("div");e.className="spgbg";document.body.appendChild(e);
 e.animate([{opacity:0},{opacity:1}],{duration:350,fill:"forwards"});
 return()=>{e.animate([{opacity:1},{opacity:0}],{duration:450,fill:"forwards"}).finished.catch(()=>{}).then(()=>e.remove())}}
function copyInto(u,src,side){
 const c=JSON.parse(JSON.stringify(src));
 if(src.mv)c.mv=src.mv.map(m=>m&&JSON.parse(JSON.stringify(m)));   /* garde les cases vides (mv[3] de Naruto) : JSON les changerait en null et bloquerait le combat */
 if(c.spgb){const f=CFG.diff[c.spgb];                         /* copier Frieren Spiegel : sans ses bonus de boss */
  if(f){c.mh=Math.round(c.mh/f.hp);c.atk=Math.round(c.atk/f.atk);c.spa=Math.round(c.spa/f.atk);c.def=Math.round(c.def/f.def);c.sdf=Math.round(c.sdf/f.def)}
  c.ps=(c.ps||[]).filter(p=>p!="spg1"&&p!="spg2");delete c.spgb;delete c.enr}
 Object.keys(u).forEach(k=>delete u[k]);Object.assign(u,c);
 u.side=side||"e";u.hp=u.mh;u.ch=0;u.shd=0;u.cd=0;u.bcd=0;u.fx="";u.va=u.vs="";u.boss=0;u.spgc=1}
/* un Spiegel (cristal ennemi du raid, ou carte Spiegel du joueur) se retourne et copie la carte src */
async function flip(b,u,src,side,ids){
 const ok=()=>B===b&&!b.over;
 let el=uEl(u);
 if(el){const T=ctr(el);nGlow(el,"#b98cff",520);nRing(T,"#b98cff",2.4);nBurst(T,10,60);tone(520,0,.45,"sine",.08,1300);
  await el.animate([{transform:"perspective(500px) rotateY(0)",filter:"none"},{transform:"perspective(500px) rotateY(90deg)",filter:"brightness(2.4) drop-shadow(0 0 12px #b98cff)"}],{duration:400,easing:"ease-in",fill:"forwards"}).finished.catch(()=>{})}
 if(!ok())return;
 copyInto(u,src,side);
 if(ids){u.iid=ids;applyIt(u,ids)}                           /* la carte Spiegel du joueur garde ses propres objets */
 b.log.push(`🪞 ${side=="p"?"Ta carte Spiegel":"Un Spiegel"} copie ${src.e} ${src.n} : apparence, stats, passifs et techniques !`);
 rb();el=uEl(u);
 if(el){const T=ctr(el);
  el.animate([{transform:"perspective(500px) rotateY(-90deg)",filter:"brightness(2.4) drop-shadow(0 0 12px #b98cff)"},{transform:"perspective(500px) rotateY(0)",filter:"none"}],{duration:450,easing:"ease-out"});
  nRing(T,"#e6d4ff",3);nRing(T,"#b98cff",2.2);nBurst(T,14,80);nPop({x:T.x,y:T.y-T.h*.1},"🪞",42,700,-24);tone(880,0,.3,"triangle",.07,1500);sfxThwack()}
 await sl(420)}
/* la carte Spiegel du joueur copie la carte en face d'elle (même rang dans l'équipe adverse) au début de tout combat */
async function mirrorPlayers(b){
 const ok=()=>B===b&&!b.over;
 const tg=b.P.map((u,i)=>[u,b.E[i%Math.max(1,b.E.length)]]).filter(([u,t])=>u.n=="Spiegel"&&!u.spgc&&t&&t.n!="Spiegel"&&!t.spgp);
 if(!tg.length)return;
 const off=backdrop();
 try{banner("Spiegel","Le cristal copie la carte en face de lui…");await sl(900);
  for(const[u,t]of tg){if(!ok())break;await flip(b,u,t,"p",u.iid||[])}}
 finally{off()}}
const _btRun=btRun;
btRun=async function(){
 const b=B;
 if(b&&!b.rvd&&!b.mirD&&b.P.some(u=>u.n=="Spiegel")){b.mirD=1;try{await mirrorPlayers(b)}catch(e){console.error("[raid]",e)}
  if(B!==b||b.over)return}
 return _btRun.apply(this,arguments)};
async function raidStart(b){
 const ok=()=>B===b&&!b.over,off=backdrop();
 try{
  const bs=b.E.find(u=>u.spgb);
  if(bs){banner("Frieren Spiegel","Le reflet de la plus grande mage");tone(160,0,1,"sawtooth",.07,420);
   await sl(1000);const e=uEl(bs);if(e&&ok()){const T=ctr(e);nGlow(e,"#e6d4ff",900);nRing(T,"#ffe27a",3);nBurst(T,16,90)}await sl(900)}
  if(ok()&&b.E.some(u=>u.spgp)){banner("Spiegel","Les cristaux copient leurs adversaires…");await sl(1100);
   for(const u of b.E){if(!ok())break;if(u.spgp)await flip(b,u,b.P[u.mir%b.P.length],"e")}
   await sl(300)}
 }finally{off()}
 if(!ok())return;
 b.log.push("Le combat commence !");rb();
 await btRun()}

/* ---------- Règles du boss : statuts, dégâts réduits, bouclier, rage ---------- */
const SKIP=["imm","slp","par","cnf"];
const MAL=["imm","slt","brn","sdd","dfd","dft","rev","blk","cnf","par","slp","jd"];
const actives=u=>[...MAL.filter(k=>u[k]>0),...(u.cur&&u.cur.t>0?["cur"]:[]),...((u.fbf||[]).some(x=>x.m<1&&x.t>0)?["fbd"]:[])];
function purge(u,keep){
 for(const k of MAL)if(k!=keep)u[k]=0;
 if(keep!="imm")u.frz=0;if(keep!="slt")u.slw=0;
 if(keep!="cur")u.cur=null;
 if(keep!="fbd")u.fbf=(u.fbf||[]).filter(x=>x.m>=1)}
function enforce(u,pre){
 if(!u||!u.spgb||u.hp<=0||!B)return;
 const f=CFG.diff[u.spgb],now=actives(u);if(!now.length)return;
 if(f.stMax==0){purge(u,null);if(u.spl!==B.round){u.spl=B.round;B.log.push(`${u.e} ${u.n} est immunisée aux statuts`)}return}
 const keep=(pre&&pre.length)?pre[0]:now[0];
 /* statuts qui font perdre un tour : au plus un tous les 3 tours (sinon le boss serait bloqué en boucle) */
 if(SKIP.includes(keep)&&!(pre&&pre.includes(keep))){
  if(u.skr!=null&&B.round-u.skr<3){purge(u,null);B.log.push(`${u.e} ${u.n} résiste : elle a été neutralisée récemment`);return}
  u.skr=B.round}
 if(now.length>1||now[0]!=keep){purge(u,keep);B.log.push(`${u.e} ${u.n} ne peut subir qu’un seul statut à la fois`)}
 for(const k of actives(u)){if(k=="cur")u.cur.t=Math.min(u.cur.t,1);else if(k!="fbd")u[k]=Math.min(u[k],1)}}

const _doAct=doAct;
doAct=function(u,k,t){
 const bs=B?[...B.P,...B.E].filter(x=>x.spgb):[],pre=new Map(bs.map(x=>[x,actives(x)]));
 const r=_doAct.apply(this,arguments);
 for(const x of bs)enforce(x,pre.get(x));
 return r};
const _duoCheck=duoCheck;
duoCheck=async function(b){const u=b&&b.cur;if(u&&u.spgb)enforce(u,[]);return _duoCheck.apply(this,arguments)};
const _hit=hit;
hit=function(a,d,mv){
 if(d&&d.spgb&&mv&&typeof mv.pw=="number")mv={...mv,pw:mv.pw*(1-CFG.diff[d.spgb].red)};
 if(a&&a.icr&&mv)mv={...mv,crit:(mv.crit||0)+a.icr};            /* Insigne : +10 % de critique */
 const n=_hit.call(this,a,d,mv),dg=hit.dg;
 if(n>0&&a&&d&&a!==d&&a.side!==d.side&&B){
  if(d.imi&&!dg&&a.hp>0){a.imm=Math.max(a.imm||0,1);a.fx="⛓️";B.log.push(`⛓️ ${d.e} ${d.n} porte le Mimic : ${a.e} ${a.n} est immobilisé 1 tour`)}
  }
 return n};
const _kzTick=kzTick;
kzTick=function(){
 _kzTick.apply(this,arguments);
 const b=B;if(!b)return;
 for(const u of b.E){if(!u.spgb||u.hp<=0||b.round%2==0)continue;const f=CFG.diff[u.spgb],s0=u.shd||0;
  u.shd=Math.min(u.mh,Math.round(s0+u.mh*f.shd));u.fx="🛡️+"+Math.round(u.shd-s0);
  b.log.push(`${u.e} ${u.n} : éclat de miroir, bouclier +${Math.round(u.shd-s0)}`);
  if(f.rage&&!u.enr&&u.hp<u.mh*.5){u.enr=1;u.atk=Math.round(u.atk*(1+f.rage));u.spa=Math.round(u.spa*(1+f.rage));
   b.log.push(`💥 ${u.e} ${u.n} : « Miroir brisé » ! Attaque et attaque spéciale +${Math.round(f.rage*100)} %`)}}
 for(const u of[...b.P,...b.E])if(u.hp>0&&u.stl&&(b.round+1)%2==1)b.log.push(`${u.e} ${u.n} (Stille) : vitesse +100 % au prochain tour, attaque de base uniquement`)};

/* ---------- Spiegel détruits : ils ne reviennent pas aux essais suivants ---------- */
const _koR=ko;
ko=function(u){const was=u.hp<=0&&u.dead;_koR.apply(this,arguments);
 try{if(B&&B.rd&&u.side=="e"&&(u.spgp||u.spgc)&&u.hp<=0&&!u.kcnt&&!u.boss){u.kcnt=1;const st=rs();if(B.rd.cy===st.c){st.k[B.rd.key]=(st.k[B.rd.key]||0)+1;save()}}}catch(e){console.error("[raid]",e)}};

/* ---------- Victoire : tokens de raid ---------- */
const _frWin=frWin;
frWin=function(){
 if(B&&B.rd){
  if(B.paid)return;B.paid=1;
  const rd=B.rd,R=rById(rd.id),f=CFG.diff[rd.d],st=rs();
  if(rd.cy===st.c)st.w[rd.key]=1;
  S.rt[R.id]=(S.rt[R.id]||0)+f.tok;B.tok=f.tok;
  if(!S.rv||typeof S.rv!="object")S.rv={};S.rv[rd.d]=1;       /* victoires à vie par difficulté (succès) */
  B.log.push(`${R.te} +${f.tok} ${R.tok}`);save();try{if(window.SGQ)SGQ.emit("raidwin",1)}catch(e){}return}
 return _frWin.apply(this,arguments)};
window.raidBack=function(){btReset()};

/* ---------- Affichage : marquage des Spiegel + panneau de résultat du raid ---------- */
const _render=render;
render=function(){
 const r=_render.apply(this,arguments);
 try{if(B){
  for(const u of[...B.P,...B.E]){if(!u.spgc&&!u.spgb)continue;const e=uEl(u);if(!e)continue;
   if(u.spgc){e.classList.add("spgu");if(!e.querySelector(".spgs"))e.insertAdjacentHTML("beforeend",'<i class="spgs"></i>')}
   if(u.spgb)e.classList.add("spgb")}
  if(B.rd&&B.over){const p=document.querySelector(".bres");
   if(p){const R=rById(B.rd.id),win=B.over=="p",left=Math.max(0,CFG.tries-used(R,B.rd.d));
    p.innerHTML=`${win?"🏆 Victoire !":"💀 Défaite…"}<div class="hint">${win?`${R.te} +${B.tok||0} ${R.tok}`:(left>0?`Il te reste ${left} essai${left>1?"s":""} : change d’équipe !`:"Plus d’essais pour ce raid.")}</div><div class="row1"><button onclick="raidBack()">🪞 Retour au raid</button></div>`}}}
 }catch(e){console.error("[raid]",e)}
 return r};

/* =====================================================================
   OBJETS, SKINS, CARTE SPIEGEL ET BOUTIQUE DU RAID
   ===================================================================== */
const IMG=n=>`<img class="ii" src="assets/images/${n}.webp" alt="">`;
const NEWIT=[
 {id:"mimic",name:"Mimic",e:IMG("it-mimic"),s:{},p:0,r:"SSR",d:"Quand le porteur se fait attaquer, l’attaquant est immobilisé pendant 1 tour"},
 {id:"stille",name:"Stille",e:IMG("it-stille"),s:{},p:0,r:"SSR",d:"Augmente la vitesse du porteur de 100 % un tour sur deux (tours 1, 3, 5…). Pendant ce tour, il ne peut utiliser que son attaque de base"},
 {id:"insigne",name:"Insigne de mage de première classe",e:IMG("it-insigne"),s:{},p:0,r:"UR",d:"Si le porteur vient du booster Frieren ou du raid Spiegel : toutes ses stats +15 % et 10 % de chances de coup critique"}];
const RITEMS=new Set(NEWIT.map(i=>i.id));
NEWIT.forEach(i=>{if(!ITEMS.some(x=>x.id==i.id))ITEMS.push(i)});

/* description des objets spéciaux : le moteur n'affiche que des bonus de stats, on complète le texte */
const reEsc=t=>t.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
function fixDesc(h){if(typeof h!="string")return h;
 for(const it of NEWIT){const n=reEsc(it.name);
  h=h.replace(new RegExp("(<b>"+n+"</b><span>)(</span>)","g"),"$1"+it.d+"$2")
   .replace(new RegExp('(<b>'+n+'</b> <em class="irb">[^<]*</em><small>)(</small>)',"g"),"$1"+it.d+"$2")
   .replace(new RegExp('(<h2>'+n+'</h2><p><span class="irb[^"]*"[^>]*>[^<]*</span></p><p>)(</p>)',"g"),"$1"+it.d+"$2")}
 return h.replace("Puissance totale : +0 %","Objet à effet spécial")}
if(typeof itemsHTML=="function"){const o=itemsHTML;itemsHTML=function(){return fixDesc(o.apply(this,arguments))}}
for(const nm of["io","ipm"]){if(typeof window[nm]!="function")continue;const o=window[nm];
 window[nm]=function(){const r=o.apply(this,arguments);const m=document.getElementById("md");if(m)m.innerHTML=fixDesc(m.innerHTML);return r}}

/* effets des objets : posés sur l'unité au moment où l'objet est équipé (les copies Spiegel les héritent) */
const fromRaidSet=n=>{const c=POOL.find(x=>x.n==n);return !!c&&(c.b==1||n=="Spiegel")};
const _applyIt=applyIt;
applyIt=function(u,ids){const r=_applyIt.apply(this,arguments),L=ids||[],ni=L.filter(x=>x=="insigne").length;
 u.iid=L.slice();
 if(L.includes("mimic"))u.imi=1;
 if(L.includes("stille"))u.stl=1;
 if(ni&&fromRaidSet(u.n)){const f=1+.15*ni;
  for(const q of["mh","atk","spa","def","sdf","spd"]){if(q=="mh"){u.mh=Math.round(u.mh*f);u.hp=u.mh}else u[q]=Math.round(u[q]*f)}
  u.icr=.10*ni}
 return r};
/* Stille : tours impairs = vitesse ×2 et attaque de base uniquement */
const stOn=u=>!!(u&&u.stl&&B&&B.round%2==1);
const _spd=spd;spd=function(u){const v=_spd.apply(this,arguments);return stOn(u)?v*2:v};
const _av=av;av=function(u){const a=_av.apply(this,arguments);return stOn(u)?a.filter(k=>k==0):a};
const _kzInit=kzInit;
kzInit=function(b){_kzInit.apply(this,arguments);for(const u of[...b.P,...b.E])if(u.stl)b.log.push(`${u.e} ${u.n} (Stille) : vitesse +100 % ce tour, attaque de base uniquement`)};

/* skins réservés à la boutique du raid : Frieren Spiegel et Souvenir de Sense
   (nb:1 = jamais vendus dans la boutique de skins normale, uniquement achetables avec des tokens de raid) */
[{id:"frieren-spiegel",name:"Frieren Spiegel",c:"Frieren",n:"carFSp",p:0,nb:1},
 {id:"sense-souvenir",name:"Souvenir de Sense",c:"Sense",n:"skSe2",p:2500,nb:1}].forEach(k=>{if(!SKINS.some(x=>x.id==k.id))SKINS.push(k)});
/* les articles réservés au raid ne sortent pas du shop normal */
const _shopGen=shopGen;
shopGen=function(){const sh=_shopGen.apply(this,arguments);let ch=false;
 if(sh&&Array.isArray(sh.items)&&sh.items.some(i=>RITEMS.has(i))){
  sh.items=sh.items.filter(i=>!RITEMS.has(i));
  const pool=ITEMS.filter(k=>!RITEMS.has(k.id)&&!sh.items.includes(k.id)).map(k=>k.id).sort(()=>Math.random()-.5);
  while(sh.items.length<6&&pool.length)sh.items.push(pool.pop());ch=true}
 if(sh&&Array.isArray(sh.skins)){const nb=new Set(SKINS.filter(k=>k.nb).map(k=>k.id)),ok=sh.skins.filter(i=>!nb.has(i));
  if(ok.length!=sh.skins.length){const pool=SKINS.filter(k=>!k.nb&&!ok.includes(k.id)).map(k=>k.id).sort(()=>Math.random()-.5);
   while(ok.length<5&&pool.length)ok.push(pool.pop());sh.skins=ok;ch=true}}
 if(ch)save();return sh};

/* carte secrète « Spiegel » : donnée par le succès du raid, jamais tirée au gacha */
PS.spm=["Miroir de Spiegel","Au début du combat, copie la carte en face d’elle : apparence, stats, passifs et techniques (elle garde ses objets)"];
KITS.Spiegel={mh:90,atk:60,spa:95,def:55,sdf:70,spd:65,ps:["spm"],mv:[
 {k:0,t:"s",nm:"Éclat de cristal",pw:Math.round(110*.6),vfx:"fricespike",pre:1,ds:"Inflige 110 % de l’attaque spéciale (remplacée par la technique de la carte copiée)"},
 {k:1,t:"s",nm:"Prisme réfléchissant",pw:Math.round(140*.6),aoe:2,cd:3,fp:"par50",vfx:"friceP",pre:1,ds:"Inflige 140 % de l’attaque spéciale à 2 ennemis (remplacée par la technique copiée)"},
 {k:2,t:"s",nm:"Miroir infini",pw:Math.round(260*.6),aoe:9,wall:1,vfx:"frstorm",pre:1,ds:"Inflige 260 % de l’attaque spéciale à tous les ennemis (remplacée par la technique copiée)"}]};
BAL.Spiegel={cd:3,nd:140};
ALT["Spiegel"]="🔷";
if(!POOL.some(c=>c.n=="Spiegel"))POOL.push({n:"Spiegel",e:"💎",r:"Special",a:10,h:10,b:1,s:"🔷",kit:1});
const _roll=roll;
roll=function(){const c=POOL.find(x=>x.n=="Spiegel"),i=c?POOL.indexOf(c):-1;if(i>=0)POOL.splice(i,1);
 try{return _roll.apply(this,arguments)}finally{if(i>=0)POOL.splice(i,0,c)}};

/* succès « Maître du miroir » (onglet Quêtes) : gagner le raid dans les 3 difficultés → la carte Spiegel (1 exemplaire) */
const ACH={id:"a_spiegel",c:"🪞 Raid",ic:"🪞",n:"Maître du miroir",t:"Bats le raid Spiegel dans les 3 difficultés (Facile, Normal, Difficile) · récompense : la carte Spiegel (1 exemplaire)",g:3,v:()=>DK.filter(d=>S.rv&&S.rv[d]).length,d:0,e:0,secret:false,sk:""};
/* succès « Collectionneur de miroirs » : récupérer tous les articles de la boutique du raid (chaque skin possédé, chaque objet et chaque ressource achetés au moins une fois) */
const ACH2={id:"a_rshop",c:"🪞 Raid",ic:'<img src="assets/images/raidAch.webp" alt="🛒" style="width:40px;height:40px;border-radius:50%;object-fit:cover">',n:"Collectionneur de miroirs",t:"Récupère tous les articles de la boutique du raid : les 2 skins, les 3 objets, des diamants et des émeraudes",g:()=>CFG.shop.length,
 v:()=>{const rb=S.rbt||{};return CFG.shop.filter(x=>x.t=="skin"?(S.sk&&S.sk[x.ref]):rb[x.id]).length},d:2000,e:400,secret:false,sk:""};
let tr=0;const iv=setInterval(()=>{
 if(window.SGQ&&window.SGQ.AC){clearInterval(iv);const A=window.SGQ.AC;
  const last=A.length&&A[A.length-1].id=="a_all"?A.pop():null;for(const x of[ACH,ACH2])if(!A.some(a=>a.id==x.id))A.push(x);if(last)A.push(last)}
 else if(++tr>150)clearInterval(iv)},300);
setInterval(()=>{try{
 if(S.rcard||!(S.q&&S.q.ach&&S.q.ach.a_spiegel)||(B&&!B.over))return;
 S.rcard=1;S.col.Spiegel=(S.col.Spiegel||0)+1;save();banner("Carte obtenue !","Spiegel ajoutée à ta collection");
 if(TAB=="col")render()}catch(e){}},1500);

/* ---------- Boutique du raid (remise à zéro chaque mercredi à 12 h) ---------- */
let RMSG="";
function wkStart(){const n=new Date(),d=new Date(n);d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()+4)%7));if(d>n)d.setDate(d.getDate()-7);return d.getTime()}
function wkNext(){const d=new Date(wkStart());d.setDate(d.getDate()+7);return d.getTime()}
function shp(){const w=wkStart();if(!S.rsh||typeof S.rsh!="object"||S.rsh.w!==w)S.rsh={w,b:{}};if(!S.rsh.b||typeof S.rsh.b!="object")S.rsh.b={};return S.rsh}
const dur=ms=>{const m=Math.max(0,Math.floor(ms/6e4)),h=Math.floor(m/60),j=Math.floor(h/24);return j>0?j+" j "+(h%24)+" h":h>0?h+" h "+String(m%60).padStart(2,"0"):m+" min"};
const nf=n=>n.toLocaleString("fr-FR");
function raidShopHTML(R,tk){
 const W=shp().b,rows=CFG.shop.slice().sort((a,b)=>b.price*(b.cap?b.cap/b.per:1)-a.price*(a.cap?a.cap/a.per:1));
 let h=`<h3>🛒 Boutique du raid ${R.name}</h3><div class="rdb"><div class="rdt"><span>${R.te} ${tk} ${R.tok}</span></div><p class="hint" style="text-align:center">La boutique se remet à zéro chaque mercredi à 12 h · dans <b>${dur(wkNext()-Date.now())}</b></p>${RMSG?`<p class="sellmsg" style="text-align:center">${RMSG}</p>`:""}</div>`;
 const bt=(x,dis,t)=>`<button class="shb${dis==2?" done":""}" ${dis?"disabled":""} onclick="raidBuy('${x.id}')">${t}</button>`;
 const sk=rows.filter(x=>x.t=="skin").map(x=>({x,k:SKINS.find(q=>q.id==x.ref)})).filter(o=>o.k);
 if(sk.length)h+=`<div class="shg sk">${sk.map((o,i)=>{const own=S.sk[o.k.id];return `<div class="skt${i==0?" top":""}"><div class="ca ${o.k.n}"></div><b>${o.k.name}</b><span>Skin de ${o.k.c}</span>${bt(o.x,own?2:(tk<o.x.price?1:0),own?"Possédé ✓":R.te+" "+o.x.price)}</div>`}).join("")}</div>`;
 const it=rows.filter(x=>x.t=="item").map(x=>({x,i:itOf(x.ref)})).filter(o=>o.i);
 if(it.length)h+=`<h3>🧰 Objets · 1 exemplaire par semaine</h3><div class="shg it3">${it.map((o,n)=>{const got=(W[o.x.id]||0)>=1;return `<div class="itt ${itR(o.i)}${n==0?" top":""}" ${itS(o.i)}>${itB(o.i)}<i>${o.i.e}</i><b>${o.i.name}</b><span>${o.i.d||itD(o.i)}</span><small class="own">Possédé ×${S.it[o.i.id]||0}</small>${bt(o.x,got?2:(tk<o.x.price?1:0),got?"Acheté cette semaine ✓":R.te+" "+o.x.price)}</div>`}).join("")}</div>`;
 const rs2=rows.filter(x=>x.t=="dia"||x.t=="em");
 if(rs2.length)h+=`<h3>💰 Ressources · plafond par semaine</h3><div class="shg it3">${rs2.map(x=>{const d=x.t=="dia",units=Math.round(x.cap/x.per),b=W[x.id]||0,left=units-b,mx=Math.min(left,tk);
  return `<div class="itt N"><i>${d?"💎":"💚"}</i><b>${nf(x.cap)} ${d?"diamants":"émeraudes"} max</b><span>1 token = ${nf(x.per)} ${d?"💎":"💚"}</span><small class="own">Cette semaine : ${nf(b*x.per)} / ${nf(x.cap)}</small>
   <div class="fl" style="margin:4px 0 0;gap:6px"><button class="shb" ${left<1||tk<1?"disabled":""} onclick="raidBuy('${x.id}',1)">+${nf(x.per)} · ${R.te} 1</button><button class="shb" ${mx<1?"disabled":""} onclick="raidBuy('${x.id}',0)">${left<1?"Plafond atteint":"Max · "+R.te+" "+mx}</button></div></div>`}).join("")}</div>`;
 return h+`<div class="row1"><button onclick="raidView('main')">◀ Retour au raid</button></div>`}
window.raidBuy=function(id,q){
 const R=curRaid(),x=CFG.shop.find(z=>z.id==id);if(!x)return;rs();
 const W=shp().b,tk=S.rt[R.id]||0;let nm,cost;
 if(x.t=="skin"){if(S.sk[x.ref]||tk<x.price){sfx("no");return}S.sk[x.ref]=1;cost=x.price;nm="skin "+(SKINS.find(k=>k.id==x.ref)||{}).name}
 else if(x.t=="item"){if((W[id]||0)>=1||tk<x.price){sfx("no");return}W[id]=1;S.it[x.ref]=(S.it[x.ref]||0)+1;cost=x.price;nm=itOf(x.ref).name}
 else{const units=Math.round(x.cap/x.per),left=units-(W[id]||0);let n=q>0?q:Infinity;n=Math.min(n,left,Math.floor(tk/x.price));
  if(n<1){sfx("no");return}
  W[id]=(W[id]||0)+n;cost=n*x.price;const g=n*x.per;
  if(x.t=="dia"){S.d+=g;nm=nf(g)+" 💎"}else{S.em=(S.em||0)+g;nm=nf(g)+" 💚"}}
 S.rt[R.id]=tk-cost;if(!S.rbt||typeof S.rbt!="object")S.rbt={};S.rbt[id]=1;RMSG="Acheté : "+nm;save();try{coin()}catch(e){}try{if(window.SGQ)SGQ.emit("raidbuy",1)}catch(e){}rb()};
})();
