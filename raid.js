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
 diff:{
  easy:  {l:"Facile",    c:"easy",   tok:3 },
  /* hp/atk/def : multiplicateurs appliqués à Frieren · red : dégâts reçus en moins · shd : bouclier de fin de tour (% PV max)
     stMax : nombre de statuts qu'on peut lui infliger en même temps (0 = immunisée à tous les statuts) · rage : bonus sous 50 % de PV */
  normal:{l:"Normal",    c:"normal", tok:8,  hp:3,   atk:1,    def:1.2, red:.15, shd:.08, stMax:1, rage:0},
  hard:  {l:"Difficile", c:"hard",   tok:15, hp:4.5, atk:1.15, def:1.4, red:.25, shd:.10, stMax:0, rage:.25}
 }
};
const DK=["easy","normal","hard"];

/* ---------- Illustrations (classes dans raid-art.css) : utilisées aussi par l'intro d'ultime ---------- */
ART["Spiegel"]={n:"carSpg"};
ART["Frieren Spiegel"]={n:"carFSp"};

/* ---------- Passifs du boss ---------- */
PS.spg1=["Reflet de Spiegel","Subit 15 % de dégâts en moins. Ne peut subir qu’un seul statut à la fois (1 tour maximum) et un statut qui fait perdre un tour (immobilisation, gel, sommeil, paralysie, confusion) au plus tous les 3 tours. À la fin de chaque tour : bouclier de 8 % de ses PV max"];
PS.spg2=["Reflet de Spiegel (maître)","Subit 25 % de dégâts en moins et est immunisée à tous les statuts. À la fin de chaque tour : bouclier de 10 % de ses PV max. Sous 50 % de PV : « Miroir brisé » (+25 % d’attaque et d’attaque spéciale, une seule fois)"];

/* ---------- Données de sauvegarde : S.rd (essais de l'heure) et S.rt (tokens) ---------- */
const cyc=()=>Math.floor(Date.now()/CFG.cycleMs);
const curRaid=()=>CFG.raids[cyc()%CFG.raids.length];
const rById=id=>CFG.raids.find(r=>r.id==id)||CFG.raids[0];
function rs(){
 if(!S.rd||typeof S.rd!="object"||S.rd.c!==cyc())S.rd={c:cyc(),a:{},u:{},w:{}};
 for(const k of["a","u","w"])if(!S.rd[k]||typeof S.rd[k]!="object")S.rd[k]={};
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
 normal:`Boss : <b>Frieren Spiegel</b> (skin exclusif). −${Math.round(CFG.diff.normal.red*100)} % de dégâts reçus, un seul statut à la fois (1 tour max), pas plus d’une neutralisation (immobilisation, sommeil…) tous les 3 tours, un bouclier à chaque tour.`,
 hard:`<b>Frieren Spiegel</b> accompagnée de 3 Spiegel qui copient tes cartes. Le boss est <b>immunisée à tous les statuts</b>, −${Math.round(CFG.diff.hard.red*100)} % de dégâts reçus, bouclier à chaque tour et rage sous 50 % de PV.`};
function raidHTML(){
 const R=curRaid(),st=rs(),T=S.team.filter(Boolean);RDCY=cyc();
 const tk=S.rt[R.id]||0;
 if(RDV=="shop")return `<h3>🛒 Boutique du raid ${R.name}</h3><div class="rdb"><div class="rdt"><span>${R.te} ${tk} ${R.tok}</span></div></div>
  <div class="rdemp"><span>🛒</span>La boutique est vide pour l’instant.<br>Les articles arriveront bientôt !</div>
  <div class="row1"><button onclick="raidView('main')">◀ Retour au raid</button></div>`;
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
 const P=T.map(t=>applyIt(mkU(POOL.find(c=>c.n==t.n),"p",t.sh),t.it)),E=[];
 if(d=="easy"){for(let i=0;i<4;i++)E.push(mkPlace(i%P.length))}
 else{const bs=mkBoss(d);if(!bs){st.a[key]--;save();return}E.push(bs);
  if(d=="hard")for(let i=0;i<3;i++)E.push(mkPlace(i%P.length))}
 const b=B={P,E,round:1,order:[],cur:null,mv:null,info:null,over:null,res:null,
  log:[`${R.e} Raid ${R.name} — ${f.l} (essai ${st.a[key]}/${CFG.tries})`],rd:{id:R.id,d,key,cy:st.c}};
 render();raidStart(b).catch(e=>{console.error("[raid]",e);if(B===b&&!b.rvd)btRun().catch(x=>console.error(x))})};

/* ---------- Animation d'entrée : les cristaux Spiegel copient les cartes en face ---------- */
function banner(t,s){const e=document.createElement("div");e.className="spgtxt";e.innerHTML=esc(t)+(s?`<small>${esc(s)}</small>`:"");document.body.appendChild(e);setTimeout(()=>e.remove(),2300)}
function backdrop(){const e=document.createElement("div");e.className="spgbg";document.body.appendChild(e);
 e.animate([{opacity:0},{opacity:1}],{duration:350,fill:"forwards"});
 return()=>{e.animate([{opacity:1},{opacity:0}],{duration:450,fill:"forwards"}).finished.catch(()=>{}).then(()=>e.remove())}}
function copyInto(u,src){
 const c=JSON.parse(JSON.stringify(src));
 Object.keys(u).forEach(k=>delete u[k]);Object.assign(u,c);
 u.side="e";u.hp=u.mh;u.ch=0;u.shd=0;u.cd=0;u.bcd=0;u.fx="";u.va=u.vs="";u.boss=0;u.spgc=1}
async function flip(b,u){
 const ok=()=>B===b&&!b.over;
 let el=uEl(u);
 if(el){const T=ctr(el);nGlow(el,"#b98cff",520);nRing(T,"#b98cff",2.4);nBurst(T,10,60);tone(520,0,.45,"sine",.08,1300);
  await el.animate([{transform:"perspective(500px) rotateY(0)",filter:"none"},{transform:"perspective(500px) rotateY(90deg)",filter:"brightness(2.4) drop-shadow(0 0 12px #b98cff)"}],{duration:400,easing:"ease-in",fill:"forwards"}).finished.catch(()=>{})}
 if(!ok())return;
 const src=b.P[u.mir%b.P.length];
 copyInto(u,src);b.log.push(`🪞 Un Spiegel copie ${src.e} ${src.n} : apparence, passifs et techniques !`);
 rb();el=uEl(u);
 if(el){const T=ctr(el);
  el.animate([{transform:"perspective(500px) rotateY(-90deg)",filter:"brightness(2.4) drop-shadow(0 0 12px #b98cff)"},{transform:"perspective(500px) rotateY(0)",filter:"none"}],{duration:450,easing:"ease-out"});
  nRing(T,"#e6d4ff",3);nRing(T,"#b98cff",2.2);nBurst(T,14,80);nPop({x:T.x,y:T.y-T.h*.1},"🪞",42,700,-24);tone(880,0,.3,"triangle",.07,1500);sfxThwack()}
 await sl(420)}
async function raidStart(b){
 const ok=()=>B===b&&!b.over,off=backdrop();
 try{
  const bs=b.E.find(u=>u.spgb);
  if(bs){banner("Frieren Spiegel","Le reflet de la plus grande mage");tone(160,0,1,"sawtooth",.07,420);
   await sl(1000);const e=uEl(bs);if(e&&ok()){const T=ctr(e);nGlow(e,"#e6d4ff",900);nRing(T,"#ffe27a",3);nBurst(T,16,90)}await sl(900)}
  if(ok()&&b.E.some(u=>u.spgp)){banner("Spiegel","Les cristaux copient leurs adversaires…");await sl(1100);
   for(const u of b.E){if(!ok())break;if(u.spgp)await flip(b,u)}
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
 return _hit.call(this,a,d,mv)};
const _kzTick=kzTick;
kzTick=function(){
 _kzTick.apply(this,arguments);
 const b=B;if(!b)return;
 for(const u of b.E){if(!u.spgb||u.hp<=0)continue;const f=CFG.diff[u.spgb],s0=u.shd||0;
  u.shd=Math.min(u.mh,Math.round(s0+u.mh*f.shd));u.fx="🛡️+"+Math.round(u.shd-s0);
  b.log.push(`${u.e} ${u.n} : éclat de miroir, bouclier +${Math.round(u.shd-s0)}`);
  if(f.rage&&!u.enr&&u.hp<u.mh*.5){u.enr=1;u.atk=Math.round(u.atk*(1+f.rage));u.spa=Math.round(u.spa*(1+f.rage));
   b.log.push(`💥 ${u.e} ${u.n} : « Miroir brisé » ! Attaque et attaque spéciale +${Math.round(f.rage*100)} %`)}}};

/* ---------- Victoire : tokens de raid ---------- */
const _frWin=frWin;
frWin=function(){
 if(B&&B.rd){
  if(B.paid)return;B.paid=1;
  const rd=B.rd,R=rById(rd.id),f=CFG.diff[rd.d],st=rs();
  if(rd.cy===st.c)st.w[rd.key]=1;
  S.rt[R.id]=(S.rt[R.id]||0)+f.tok;B.tok=f.tok;
  B.log.push(`${R.te} +${f.tok} ${R.tok}`);save();return}
 return _frWin.apply(this,arguments)};
window.raidBack=function(){btReset()};

/* ---------- Affichage : marquage des Spiegel + panneau de résultat du raid ---------- */
const _render=render;
render=function(){
 const r=_render.apply(this,arguments);
 try{if(B&&B.rd){
  for(const u of[...B.P,...B.E]){if(!u.spgc&&!u.spgb)continue;const e=uEl(u);if(!e)continue;
   if(u.spgc){e.classList.add("spgu");if(!e.querySelector(".spgs"))e.insertAdjacentHTML("beforeend",'<i class="spgs"></i>')}
   if(u.spgb)e.classList.add("spgb")}
  if(B.over){const p=document.querySelector(".bres");
   if(p){const R=rById(B.rd.id),win=B.over=="p",left=Math.max(0,CFG.tries-used(R,B.rd.d));
    p.innerHTML=`${win?"🏆 Victoire !":"💀 Défaite…"}<div class="hint">${win?`${R.te} +${B.tok||0} ${R.tok}`:(left>0?`Il te reste ${left} essai${left>1?"s":""} : change d’équipe !`:"Plus d’essais pour ce raid.")}</div><div class="row1"><button onclick="raidBack()">🪞 Retour au raid</button></div>`}}}
 }catch(e){console.error("[raid]",e)}
 return r};
})();
