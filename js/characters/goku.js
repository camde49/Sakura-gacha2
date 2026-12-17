/* =====================================================================
   GOKU (Namek Saga) — UR, booster Permanent : kit, Kaioken, action active, pièges de ki et animations
   À charger APRÈS permanent-kits.js, solo.js et frieren.js (voir FILES dans js/accounts/accounts.js).
   Images : assets/images/goku-kaioken.jpg (illustration Kaioken) et assets/images/goku-aura.webp (4 images de l'aura animée).
   Aucune animation n'utilise d'emoji : tout est dessiné en CSS / canvas.

   FORME NORMALE
     Base      « Coup de poing » : 100 % de l'Attaque, 20 % de chances de passer en Kaioken (2 tours)
     Avancée   « Kamehameha » : 160 % de l'Att. spé, 20 % de chances de passer en Kaioken
     Ultime    « Mini Genkidama » : utilisable dès 50 % de la jauge, inflige (5 × % de jauge) % de l'Att. spé,
               puis toutes ses stats −10 %. À 100 % : « Genkidama » : 550 % de l'Att. spé, puis stats −10 %
               Sa jauge ne se charge QUE par l'action active (absorption des alliés)
     Action    « Énergie de la nature » (bouton libre, sans perdre son tour, dès le tour 2, hors Kaioken) :
     active    fin de chaque tour : absorbe 10 % de l'ultime de chaque allié (+5 % défense et déf. spé par 10 % absorbés) ;
               allié attaqué : 25 % de poser un piège de ki ; 2 pièges posés → envoyés un par un (60 % de l'Att. spé), pas en Kaioken
   FORME KAIOKEN (2 tours) : toutes les stats +50 %, nouvelle illustration, aura permanente
     Base      « Assaut Kaioken » : 70 % de l'Att. spé puis 80 % de l'Attaque, 25 % de critique
     Avancée   « Kaioken Kamehameha » : 160 % de l'Attaque, 20 % de critique
   PASSIF SUPER SAIYAN : quand un allié meurt (1 fois par combat), vidéo de transformation, Super Saiyan (toutes les stats +40 %,
     illustration assets/images/goku-ssj.webp, musique de combat assets/audio/goku-ssj.mp3 via miku.js) et il récupère aussitôt la prochaine action
   Vidéo : assets/video/goku-ssj.mp4
   FORME SUPER SAIYAN (après la transformation) : remplace Kaioken, action active et pièges
     Base      « Combo du Super Saiyan » : 80 % de l'Attaque puis 90 % de l'Attaque sur le même ennemi
     Avancée   « Maintenant je suis vraiment en colère » : attire toutes les attaques, dégâts subis −70 % (1 tour) ; chaque attaque encaissée : Attaque +20 %
     Ultime    « Kamehameha » : 60 % de l'Attaque puis 245 % de l'Att. spé (il attrape l'ennemi, le fait tournoyer puis le lance)
     Passifs   toutes les 3 attaques encaissées : jauge d'ultime +20 % · 20 % de critique, +2 % par critique (max +10 %)
               contre : un ennemi vise Goku avec une ultime à dégâts spéciaux → annulée, vidéo (assets/video/goku-counter.mp4), puis rayon jaune 330 % Att. spé (1 fois)
   Pour équilibrer : modifie CFG ci-dessous.
   ===================================================================== */
(function(){
"use strict";
if(typeof KITS=="undefined"||typeof POOL=="undefined"||!window.SOLO||typeof NV=="undefined")return;
const NAME="Goku (Namek Saga)",card=POOL.find(c=>c.n==NAME);if(!card)return;
const {AL,FO,live,rnd,STK}=window.SOLO;
const CFG={
 stats:{mh:100,atk:82,spa:90,def:58,sdf:58,spd:85,nd:240},
 kaioChance:.2,kaioTurns:2,kaioMult:1.5,
 actRound:2,absPts:10,absDef:.05,
 trapChance:.25,trapMax:2,trapPct:60,
 miniMin:.5,miniMult:5,genkiPct:550,ultDebuff:.9,ssjMult:1.4,
 rageRed:.7,rageAtk:.2,rageTurns:2,rageCd:3,ultEvery:3,ultGain:.2,ssjCrit:.2,critStep:.02,critMax:.1,ctrPct:330
};
const P=p=>Math.round(p*.6),wait=ms=>new Promise(r=>setTimeout(r,ms));
const lg=s=>{if(B)B.log.push(s)},Q=e=>{(B.fr=B.fr||[]).push(e)};
const isGk=u=>!!u&&u.n==NAME&&!u.isCl&&!!u.mv;
const perm=(u,k,m)=>{u.fst=u.fst||{};u.fst[k]=(u.fst[k]||1)*m},permAll=(u,m)=>STK.forEach(k=>perm(u,k,m));
const ART="gkk",ART_S="gkssj",VIDEO="assets/video/goku-ssj.mp4",VIDEO2="assets/video/goku-counter.mp4";

/* ---------- Textes ---------- */
PS.pgk1=["Énergie de la nature (action active)","Bouton libre (sans perdre son tour) utilisable à partir du 2e tour s’il n’est pas en Kaioken. Ensuite, à la fin de chaque tour, il absorbe "+CFG.absPts+" % de l’ultime de chacun de ses alliés : sa jauge d’ultime se remplit et, pour chaque 10 % récupéré, sa défense et sa déf. spé augmentent de "+Math.round(CFG.absDef*100)+" %. Sa jauge d’ultime ne se charge pas autrement"];
PS.pgk2=["Pièges de ki","Une fois l’action active lancée : chaque fois qu’un allié est attaqué, "+Math.round(CFG.trapChance*100)+" % de chances de poser un piège de ki (maximum "+CFG.trapMax+"). Dès que "+CFG.trapMax+" pièges sont posés, Goku les envoie un par un sur un ennemi ("+CFG.trapPct+" % de l’Att. spé chacun, explosion de fumée bleue). Impossible en Kaioken : les pièges attendent la fin de la transformation"];
PS.pgk3=["Kaioken","En forme normale uniquement, ses attaques de base et avancée ont "+Math.round(CFG.kaioChance*100)+" % de chances de le faire passer en Kaioken pendant "+CFG.kaioTurns+" tours : toutes ses stats +"+Math.round((CFG.kaioMult-1)*100)+" %, nouvelle illustration, aura permanente. Ses attaques de base et avancée deviennent Assaut Kaioken (70 % de l’Att. spé puis 80 % de l’Attaque, 25 % de critique) et Kaioken Kamehameha (160 % de l’Attaque, 20 % de critique)"];

PS.pgk4=["Super Saiyan","Quand un allié meurt (1 fois par combat) : une vidéo se lance et Goku se transforme en Super Saiyan : toutes ses stats +"+Math.round((CFG.ssjMult-1)*100)+" %, nouvelle illustration et musique de combat différente. Il se transforme pendant le tour et récupère aussitôt la prochaine action"];
PS.pgs1=["Rage du Super Saiyan","Toutes les "+CFG.ultEvery+" attaques encaissées, sa jauge d’ultime augmente de "+Math.round(CFG.ultGain*100)+" %"];
PS.pgs2=["Instinct du guerrier","Chance de coup critique "+Math.round(CFG.ssjCrit*100)+" %. À chaque coup critique, +"+Math.round(CFG.critStep*100)+" % de chance de coup critique (maximum +"+Math.round(CFG.critMax*100)+" %)"];
PS.pgs3=["Contre : rayon d’énergie","Si un ennemi le vise avec son attaque ultime et qu’elle inflige des dégâts spéciaux, Goku l’annule, une vidéo se lance, puis il riposte sur cet ennemi avec un énorme rayon jaune : "+CFG.ctrPct+" % de l’attaque spéciale. Ne s’active qu’une seule fois"];
const ULT_DS="Utilisable dès 50 % de la jauge : inflige (5 × le % de jauge) % de l’attaque spéciale à 1 ennemi (250 % à 50 %, jusqu’à 495 % à 99 %), puis toutes ses stats −10 %. À 100 % : Genkidama, 550 % de l’attaque spéciale à 1 ennemi, puis toutes ses stats −10 %<br>La jauge ne se charge que par l’action active";
const DB={k:0,t:"p",nm:"Coup de poing",pw:P(100),so:1,pre:1,vfx:"gkPunch",gkc:1,ds:"Inflige 100 % de l’attaque à 1 ennemi, 20 % de chances de passer en Kaioken (2 tours)<br>Il fonce sur l’ennemi et le frappe d’un coup de poing."};
const DA={k:1,t:"s",nm:"Kamehameha",pw:P(160),cd:2,so:1,pre:1,vfx:"gkKame",gkc:1,ds:"Inflige 160 % de l’attaque spéciale à 1 ennemi, 20 % de chances de passer en Kaioken (2 tours)<br>Une sphère d’énergie bleue grossit entre ses mains, puis un immense rayon bleu balaie l’écran."};
const DU={k:2,t:"s",nm:"Mini Genkidama",pw:P(250),so:1,pre:1,vfx:"gkMini",gku:1,ds:ULT_DS};
const GU={k:2,t:"s",nm:"Genkidama",pw:P(CFG.genkiPct),so:1,pre:1,vfx:"gkGenki",gku:1,gkg:1,ds:ULT_DS};
const KB={k:0,t:"s",nm:"Assaut Kaioken",pw:P(70),crit:.25,so:1,pre:1,vfx:"gkKaioB",gkb:1,ds:"Inflige 70 % de l’attaque spéciale puis 80 % de l’attaque à 1 ennemi, 25 % de chances de coup critique<br>Une boule de ki, puis il passe derrière l’ennemi en une traînée rouge et le frappe d’un coup de pied."};
const KB2={k:0,t:"p",nm:"Assaut Kaioken (coup de pied)",pw:P(80),crit:.25,gkb2:1};
const KA={k:1,t:"p",nm:"Kaioken Kamehameha",pw:P(160),cd:2,crit:.2,so:1,pre:1,vfx:"gkKaioK",ds:"Inflige 160 % de l’attaque à 1 ennemi, 20 % de chances de coup critique<br>Le Kamehameha, version Kaioken : tout est rouge."};
const BTN={k:4,t:"s",nm:"Énergie de la nature",so:1,sup:1,self:1,fa:"gkact",sm:"tour 2",ds:"Action active, sans perdre son tour : utilisable à partir du 2e tour s’il n’est pas en Kaioken. À la fin de chaque tour il absorbe 10 % de l’ultime de ses alliés (défenses +5 % par 10 % absorbé) et peut poser des pièges de ki quand un allié est attaqué"};
const SB={k:0,t:"p",nm:"Combo du Super Saiyan",pw:P(80),so:1,pre:1,vfx:"gkSsjB",gks1:1,ds:"Inflige 80 % de l’attaque puis 90 % de l’attaque au même ennemi<br>Son aura dorée jaillit, il fonce et frappe l’ennemi qui valse, puis il le rejoint et le frappe à nouveau."};
const SB2={k:0,t:"p",nm:"Combo du Super Saiyan (2e coup)",pw:P(90),gks1b:1};
const SA={k:1,t:"s",nm:"Maintenant je suis vraiment en colère",pw:0,cd:CFG.rageCd,sup:1,self:1,so:1,pre:1,vfx:"gkRage",gkrg:1,ds:"Attire toutes les attaques ennemies sur lui et réduit les dégâts subis de "+Math.round(CFG.rageRed*100)+" % pendant 1 tour. Pour chaque attaque encaissée, son attaque augmente de "+Math.round(CFG.rageAtk*100)+" %"};
const SU={k:2,t:"p",nm:"Kamehameha",pw:P(60),so:1,pre:1,vfx:"gkSsjU",gks3:1,ds:"Inflige 60 % de l’attaque puis 245 % de l’attaque spéciale à 1 ennemi<br>Il attrape l’ennemi, le fait tournoyer dans tous les sens puis le jette et lui lance un Kamehameha encore plus impressionnant."};
const SU2={k:2,t:"s",nm:"Kamehameha (rayon)",pw:P(245),gks3b:1};
const CTRM={k:3,t:"s",nm:"Rayon d’énergie",pw:P(CFG.ctrPct),so:1,pre:1,vfx:"gkCtr",chn:1,noTwo:1,noCl:1,gkC:1};
const TRAP={k:3,t:"s",nm:"Piège de ki",pw:P(CFG.trapPct),so:1,pre:1,vfx:"gkTrap",chn:1,noTwo:1,noCl:1,gkT:1};
KITS[NAME]={mh:CFG.stats.mh,atk:CFG.stats.atk,spa:CFG.stats.spa,def:CFG.stats.def,sdf:CFG.stats.sdf,spd:CFG.stats.spd,ps:["pgk1","pgk2","pgk3","pgk4"],mv:[DB,DA,DU]};
KITS[NAME].mv[4]=BTN;
card.kit=1;

/* ---------- Création de l'unité : jauge d'ultime verrouillée ---------- */
/* la jauge u.ch ne peut plus que baisser, sauf via gain() (absorption de l'action active) */
function guard(u){let v=u.ch||0;
 Object.defineProperty(u,"ch",{get(){return v},set(x){if(x<=v||u.__gkIn||u.gkSsj)v=x},enumerable:true,configurable:true})}
function gain(u,amt){u.__gkIn=1;try{u.ch=Math.min(u.need,u.ch+amt)}finally{u.__gkIn=0}}
const _mkU=mkU;
mkU=function(c,side,sh){const u=_mkU(c,side,sh);
 if(c.n==NAME&&u.mv){u.need=Math.round(CFG.stats.nd*NDM);u.ndr=u.need/u.mh;u.fbf=u.fbf||[];u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd};
  u.gkOn=0;u.gkK=0;u.gkKT=0;u.gkTr=0;guard(u)}
 return u};

/* ---------- Styles : illustration Kaioken, aura animée, pièges ---------- */
const sty=document.createElement("style");
sty.textContent=`.${ART}{background-image:url(assets/images/goku-kaioken.jpg);background-size:cover;background-position:center 10%}
.gkssj{background-image:url(assets/images/goku-ssj.webp);background-size:cover;background-position:center 10%}
.gkfx{position:fixed;pointer-events:none;z-index:9000;left:0;top:0;will-change:transform,opacity}
.cbt .u.gkk-on{overflow:visible}.cbt .u.gkk-on>i.ca{border-radius:inherit}
.gkaura.ssj{background-image:url(assets/images/goku-aura-ssj.webp);filter:drop-shadow(0 0 12px #ffc933);opacity:.95}
.gkaura{position:absolute;left:-30%;bottom:-14%;width:160%;height:150%;pointer-events:none;z-index:1;mix-blend-mode:screen;opacity:.85;
 background:url(assets/images/goku-aura.webp) 0 0/400% 100% no-repeat;filter:drop-shadow(0 0 10px #ff2a2a);animation:gkaf .24s step-end infinite}
@keyframes gkaf{0%{background-position:0 0}25%{background-position:33.333% 0}50%{background-position:66.666% 0}75%{background-position:100% 0}}
.cbt .u.gk-on{box-shadow:0 0 12px 2px rgba(90,175,255,.85);animation:gkon 1.6s ease-in-out infinite}
@keyframes gkon{50%{box-shadow:0 0 20px 5px rgba(150,215,255,.95)}}
.gktr{position:absolute;top:5px;left:5px;display:flex;gap:3px;z-index:6;pointer-events:none}
.gktr i{width:13px;height:13px;border-radius:50%;background:radial-gradient(#fff,#7fcbff 42%,#1e6fff 82%);box-shadow:0 0 8px #4da3ff;animation:gktp 1.1s ease-in-out infinite}
@keyframes gktp{50%{transform:scale(.72);opacity:.75}}`;
document.head.appendChild(sty);
if(typeof bacl=="function"&&!bacl.__artO){const _b=bacl;bacl=function(x){return(x&&x.artO)||_b.apply(this,arguments)};bacl.__artO=1}

/* aura, pièges et lueur de l'action active : redessinés après chaque rendu du combat */
function decor(){
 if(typeof B=="undefined"||!B||!B.P||!B.E)return;
 for(const u of[...B.P,...B.E]){if(!isGk(u))continue;const e=uEl(u);if(!e)continue;
  const kk=!!((u.gkK||u.gkSsj)&&u.hp>0),cls="gkaura"+(u.gkSsj?" ssj":"");e.classList.toggle("gkk-on",kk);e.classList.toggle("gk-on",!!(u.gkOn&&u.hp>0));
  let au=e.querySelector(":scope>.gkaura");
  if(kk&&!au){au=document.createElement("div");au.className=cls;e.appendChild(au)}else if(!kk&&au)au.remove();
  if(au&&au.className!==cls)au.className=cls;
  const n=u.hp>0?(u.gkTr||0):0;let tr=e.querySelector(":scope>.gktr");
  if(n&&(!tr||tr.children.length!=n)){if(tr)tr.remove();tr=document.createElement("div");tr.className="gktr";tr.innerHTML="<i></i>".repeat(n);e.appendChild(tr)}
  else if(!n&&tr)tr.remove()}}
let pend=0;
new MutationObserver(()=>{if(pend)return;pend=1;requestAnimationFrame(()=>{pend=0;try{decor()}catch(e){console.error("[goku] decor",e)}})}).observe(document.body,{childList:true,subtree:true});

/* ---------- Mécanique ---------- */
function ultForm(u){
 if(!isGk(u)||u.gkSsj||!u.mv[2]||!(u.need>0))return;
 const pc=Math.floor(Math.min(100,u.ch/u.need*100+1e-6));
 if(pc>=100)u.mv[2]={...GU};
 else u.mv[2]={...DU,pw:P(CFG.miniMult*Math.max(pc,50)),ds:ULT_DS}}
const freeOK=u=>{const b=B;return!!(b&&b.round!=null&&isGk(u)&&u.mv[4]&&u.mv[4].fa=="gkact"&&!u.gkOn&&!u.gkK&&!u.gkSsj&&(b.round||1)>=CFG.actRound&&u.hp>0&&!(u.imm>0))};
function label(u){const m=u.mv&&u.mv[4];if(m&&m.fa=="gkact")m.sm=u.gkOn?"actif":u.gkK?"Kaioken":(B&&(B.round||1)<CFG.actRound)?"tour "+CFG.actRound:"prêt"}

const _av=av;
av=function(u){
 if(!isGk(u)||u.gkSsj)return _av.apply(this,arguments);
 ultForm(u);label(u);
 const need=u.need;let a;u.need=need*CFG.miniMin;
 try{a=_av.apply(this,arguments)}finally{u.need=need}
 if(freeOK(u)&&!a.includes(4))a.push(4);
 return a};

function kaio(u){
 if(!isGk(u)||u.gkK||u.gkSsj||u.hp<=0)return;
 u.gkK=1;u.gkKT=CFG.kaioTurns;u.gkTr=0;permAll(u,CFG.kaioMult);if(!u.gkSsj)u.artO=ART;
 const cd=u.mv[1]&&u.mv[1].cd!=null?u.mv[1].cd:KA.cd;
 u.mv[0]={...KB};u.mv[1]={...KA,cd};u.fx="Kaioken";
 lg(`🔴 ${u.n} passe en Kaioken (${CFG.kaioTurns} tours) : toutes ses stats +${Math.round((CFG.kaioMult-1)*100)} %`);
 Q({fn:()=>kaioFx(u)})}
function unkaio(u){
 if(!u.gkK)return;
 permAll(u,1/CFG.kaioMult);u.gkK=0;u.gkKT=0;if(u.gkSsj)u.artO=ART_S;else delete u.artO;
 const cd=u.mv[1]&&u.mv[1].cd!=null?u.mv[1].cd:DA.cd;
 u.mv[0]={...DB};u.mv[1]={...DA,cd};u.fx="Fin du Kaioken";
 lg(`${u.n} sort du Kaioken`)}

function activate(u){u.gkOn=1;u.fx="Action active";label(u);lg(`🔵 ${u.n} lance l’action active : il absorbera l’ultime de ses alliés à la fin de chaque tour et posera des pièges de ki`)}

function absorb(g){
 const A=live(AL(g)).filter(z=>z!==g&&!z.isCl&&z.need>0&&z.need<1e8&&z.ch>0&&!(z.ut>0));
 let pts=0;const don=[];
 for(const z of A){const take=Math.min(z.need*CFG.absPts/100,z.ch);if(!(take>0))continue;z.ch-=take;pts+=take/z.need*100;don.push(z)}
 if(!don.length)return;
 gain(g,g.need*pts/100);
 const bst=pts/10*CFG.absDef;perm(g,"def",1+bst);perm(g,"sdf",1+bst);
 g.fx="Ultime +"+Math.round(pts)+" %";
 lg(`🔵 ${g.n} absorbe ${Math.round(pts)} % d’ultime à ${don.map(z=>z.n).join(", ")} : défense et déf. spé +${(bst*100).toFixed(1).replace(/\.0$/,"")} %`);
 Q({fn:()=>absorbFx(g,don)})}

function launch(g){
 if(!isGk(g)||g.gkK||g.gkSsj||g.hp<=0||g.gkTr<=0)return;
 const n=g.gkTr;g.gkTr=0;
 for(let i=0;i<n;i++){const t=rnd(live(FO(g)));if(!t)break;
  Q({u:g,k:3,t,txt:`${g.e} ${g.n} envoie un piège de ki sur ${t.n} !`,mvx:{...TRAP}})}}
function trapChance(d){
 const b=B;for(const g of live(AL(d))){
  if(!isGk(g)||g===d||g.gkK||g.gkSsj||!g.gkOn||g.gkTr>=CFG.trapMax||g.gkTA===b.gkAid||Math.random()>=CFG.trapChance)continue;
  g.gkTA=b.gkAid;g.gkTr++;lg(`🔵 ${g.n} pose un piège de ki (${g.gkTr}/${CFG.trapMax}) : ${d.n} vient d’être attaqué`);
  const gg=g,dd=d;Q({fn:()=>trapPlaceFx(gg,dd)});
  if(g.gkTr>=CFG.trapMax)launch(g)}}

const _hit=hit;
function taken(d){/* une attaque encaissée (comptée une seule fois par action ennemie) */
 const b=B;if(!isGk(d)||!d.gkSsj||d.gkTK===b.gkAid)return;d.gkTK=b.gkAid;
 if(d.gkRg>0){perm(d,"atk",1+CFG.rageAtk);d.fx="Attaque +"+Math.round(CFG.rageAtk*100)+" %";lg(`${d.n} encaisse l’attaque : son attaque +${Math.round(CFG.rageAtk*100)} %`)}
 d.gkHN=(d.gkHN||0)+1;
 if(d.gkHN%CFG.ultEvery==0){d.ch=Math.min(d.need,d.ch+Math.round(d.need*CFG.ultGain));lg(`${d.n} a encaissé ${CFG.ultEvery} attaques : jauge d’ultime +${Math.round(CFG.ultGain*100)} %`)}}
hit=function(a,d,mv){
 const foe=B&&a&&d&&a.side!==d.side&&mv&&mv.pw>0;
 if(foe&&isGk(d)&&d.gkSsj&&d.hp>0){
  /* contre : une ultime à dégâts spéciaux visant Goku est annulée */
  if(!mv.gkC&&((!d.gkCtr&&mv.k==2&&mv.t=="s")||d.gkCtrA===B.gkAid)){
   if(!d.gkCtr){d.gkCtr=1;d.gkCtrA=B.gkAid;const dd=d,aa=a;lg(`${d.n} annule l’attaque ultime de ${a.n} et prépare sa riposte !`);Q({fn:()=>counterScene(dd,aa)})}
   hit.ab=0;hit.crit=0;hit.dg=0;d.fx="Annulé";(B.gkBlk=B.gkBlk||new Set()).add(d);return 0}
  if(d.gkRg>0)mv={...mv,pw:mv.pw*(1-CFG.rageRed)}}
 const r=_hit.call(this,a,d,mv);
 try{
  if(B&&r>0&&foe&&!mv.gkT){trapChance(d);if(isGk(d)&&d.gkSsj)taken(d)}
  /* chance de coup critique : +2 % à chaque critique (max +10 %) */
  if(B&&a&&isGk(a)&&a.gkSsj&&hit.crit&&mv&&mv.pw>0&&(a.gkCB||0)<CFG.critMax-1e-9){a.gkCB=Math.min(CFG.critMax,(a.gkCB||0)+CFG.critStep);a.wc=CFG.ssjCrit+a.gkCB}
  if(isGk(a)&&mv&&mv.gkb&&!mv.gkb2)a.gkLT=d;
  if(isGk(a)&&mv&&(mv.gks1||mv.gks3))a.gkLT=d;
 }catch(e){console.error("[goku] hit",e)}
 return r};

function second(u,mm,what){
 const b=B,d=u.gkLT;
 if(!b||b.over||!d||d.hp<=0||d.side===u.side)return;
 const n=hit(u,d,{...mm});
 lg(`${u.e} ${u.n} enchaîne : ${what} sur ${d.e} ${d.n} (−${n}${hit.crit?" · critique":""}${hit.dg?" · esquive":""})`);
 if(!B.E.some(x=>x.hp>0))B.over="p";else if(!B.P.some(x=>x.hp>0))B.over="e";
 if(B.over){sfx(B.over=="p"?"win":"lose");if(B.over=="p")(B.tw?twWin:frWin)()}}
function rage(u,mv){
 u.cd=mv.cd;try{kzQ(u,1,null)}catch(e){}
 u.tnt=CFG.rageTurns;u.gkRg=CFG.rageTurns;u.fx="Colère";u.vs=mv.vfx;B.la={u,mv};
 lg(`${u.e} ${u.n} → ${mv.nm} : toutes les attaques ennemies sont attirées sur lui, dégâts subis −${Math.round(CFG.rageRed*100)} %, +${Math.round(CFG.rageAtk*100)} % d’attaque par attaque encaissée`)}

const _da=doAct;
doAct=function(u,k,t){
 const b=B;if(b)b.gkAid=(b.gkAid||0)+1;
 if(isGk(u)&&k==2&&!u.gkSsj)ultForm(u);
 const mv=u&&u.mv&&u.mv[k];
 if(isGk(u)&&u.gkSsj&&mv&&mv.gkrg){B.la=null;rage(u,mv);return}
 if(isGk(u))u.gkLT=null;
 const r=_da.apply(this,arguments);
 try{
  if(b&&b.gkBlk){for(const d of b.gkBlk)d.va="";b.gkBlk=null}
  if(isGk(u)&&mv){
   if(mv.gkb&&b&&!b.over)second(u,KB2,"un coup de pied");
   if(mv.gks1&&b&&!b.over)second(u,SB2,"un deuxième coup");
   if(mv.gks3&&b&&!b.over)second(u,SU2,"le Kamehameha");
   if(mv.gkc&&!u.gkK&&!u.gkSsj&&u.hp>0&&Math.random()<CFG.kaioChance)kaio(u);
   if(mv.gku&&k==2){permAll(u,CFG.ultDebuff);u.fx="Stats −10 %";lg(`${u.n} s’épuise après ${mv.nm} : toutes ses stats −${Math.round((1-CFG.ultDebuff)*100)} %`)}}
 }catch(e){console.error("[goku] doAct",e)}
 return r};

/* ---------- Super Saiyan : un allié meurt ---------- */
function ssjVideo(src){return new Promise(res=>{
 const root=document.createElement("div");root.dataset.animationControl="1";root.style.cssText="position:fixed;inset:0;z-index:99990;background:#000;display:flex;align-items:center;justify-content:center";
 const vd=document.createElement("video");vd.src=src||VIDEO;vd.playsInline=true;vd.setAttribute("playsinline","");vd.setAttribute("webkit-playsinline","");vd.preload="auto";vd.controls=false;
 vd.style.cssText="width:100%;height:100%;object-fit:contain;background:#000;display:block";root.appendChild(vd);document.body.appendChild(root);
 let done=0,tm=0,pr=null,fsT=0;
 const finish=()=>{if(done)return;done=1;clearTimeout(tm);clearTimeout(fsT);try{vd.pause()}catch(e){}
  try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen()}catch(e){}
  try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}root.remove();res()};
 vd.onended=finish;vd.onerror=finish;
 try{const rq=root.requestFullscreen||root.webkitRequestFullscreen;if(rq){const r=rq.call(root,{navigationUI:"hide"});if(r&&r.catch)r.catch(()=>{})}}catch(e){}
 const play=()=>{const p=vd.play();if(p&&p.catch)p.catch(()=>{
  if(pr||done)return;/* son bloqué par le navigateur : un toucher lance la vidéo (sinon elle part sans le son après 6 s) */
  pr=document.createElement("div");pr.style.cssText="position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;background:radial-gradient(circle,#5a4300,#000);color:#fff;font:700 clamp(18px,5vw,30px) system-ui,sans-serif";
  pr.textContent="Touche l’écran pour lancer la transformation";root.appendChild(pr);
  const go=()=>{if(pr){pr.remove();pr=null}vd.play().catch(()=>{vd.muted=true;vd.play().catch(finish)})};
  root.addEventListener("click",go,{once:true});fsT=setTimeout(go,6000)})};
 play();tm=setTimeout(finish,25000);setTimeout(()=>{root.onclick=()=>{if(!pr)finish()}},1500)})}
async function extraTurn(u){const b=B;if(!b||b.over||!u||u.hp<=0||u.imm>0)return;
 const prev={cur:b.cur,info:b.info,mv:b.mv};
 lg(`⚡ ${u.n} récupère la prochaine action !`);
 [...b.P,...b.E].forEach(x=>{x.fx="";x.va=x.vs=""});
 b.cur=u;b.mv=null;b.info=u;rb();
 try{
  if(u.side=="e"){await wait(800);if(B!==b||b.over)return;
   btAI(u);if(b.pend){const f=b.pend;b.pend=null;await ultIntro(u,u.mv[2]);if(B!==b)return;f()}
   const po=await castAnim();if(B!==b)return;rb();po&&po();await kzChain()}
  else if(av(u).length){await new Promise(r=>{b.res=r;rb()})}
  else lg(u.n+" ne peut pas agir.")}
 catch(e){console.error("[goku] action supplémentaire",e)}
 finally{if(B===b){b.cur=prev.cur;b.info=prev.info;b.mv=null;rb()}}}
function applySsj(g){
 if(g.gkK)unkaio(g);
 g.gkSsj=1;permAll(g,CFG.ssjMult);g.artO=ART_S;g.fx="Super Saiyan";
 g.gkOn=0;g.gkTr=0;delete g.mv[4];
 g.mv[0]={...SB};g.mv[1]={...SA};g.mv[2]={...SU};
 g.ps=["pgk4","pgs1","pgs2","pgs3"];g.wc=(g.wc||0)+CFG.ssjCrit;g.gkCB=0;g.gkHN=0;g.gkCtr=0;g.gkRg=0}
async function ssjScene(g){const b=B;if(!b||b.over||g.hp<=0)return;
 await (window.SGHUSH||(f=>f()))(()=>ssjVideo());if(B!==b||b.over||g.hp<=0)return;
 applySsj(g);b.gkOst=1;
 lg(`⭐ ${g.n} se transforme en Super Saiyan (toutes ses stats +${Math.round((CFG.ssjMult-1)*100)} %) : il récupère la prochaine action`);
 rb();await ssjFx(g);if(B!==b||b.over)return;
 await extraTurn(g)}
async function counterScene(g,a){const b=B;if(!b||b.over||g.hp<=0)return;
 await (window.SGHUSH||(f=>f()))(()=>ssjVideo(VIDEO2));if(B!==b||b.over||g.hp<=0)return;
 const t=a&&a.hp>0&&a.side!==g.side?a:rnd(live(FO(g)));if(!t)return;
 Q({u:g,k:3,t,txt:`${g.e} ${g.n} riposte : ${CTRM.nm} sur ${t.n} !`,mvx:{...CTRM}})}
function allyDied(d){
 const b=B;if(!b||b.over||!d||d.isCl||d.rmv)return;
 for(const g of AL(d)){if(!isGk(g)||g===d||g.gkSsj||g.gkSq||g.hp<=0)continue;
  g.gkSq=1;lg(`${g.n} voit ${d.n} tomber…`);const gg=g;Q({fn:()=>ssjScene(gg)})}}
const _ko=ko;
ko=function(u){const was=u&&u.dead,r=_ko.apply(this,arguments);
 try{if(u&&!was&&u.dead&&B)allyDied(u)}catch(e){console.error("[goku] mort d’un allié",e)}
 return r};

const _kzTick=kzTick;
kzTick=function(){const b=B;_kzTick.apply(this,arguments);if(!b||B!==b)return;
 for(const g of[...b.P,...b.E]){if(!isGk(g)||g.hp<=0)continue;
  try{if(g.gkRg>0)g.gkRg--;if(g.gkOn)absorb(g);
   if(g.gkK){g.gkKT--;if(g.gkKT<=0){unkaio(g);launch(g)}}}catch(e){console.error("[goku] fin de tour",e)}}};

/* action libre : bouton « Énergie de la nature » */
async function freeAct(u){const b=B;b.busy=1;try{activate(u);rb();await activateFx(u);rb()}catch(e){console.error("[goku] action active",e)}finally{if(B===b)b.busy=0;rb()}}
const _btMove=btMove;
btMove=function(k){const b=B;
 if(k==4&&b&&b.cur&&isGk(b.cur)&&b.cur.mv[4]&&b.cur.mv[4].fa=="gkact"){
  if(!b.res||b.over||b.busy||!av(b.cur).includes(4))return;
  try{sfx("click")}catch(e){}freeAct(b.cur);return}
 return _btMove.apply(this,arguments)};
const _btAI=btAI;
btAI=function(u){try{if(isGk(u)&&freeOK(u)){activate(u);Q({fn:()=>activateFx(u)})}}catch(e){console.error("[goku] ia",e)}return _btAI.apply(this,arguments)};

/* =====================================================================
   ANIMATIONS (CSS / canvas, aucun emoji)
   ===================================================================== */
const SC=()=>Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620));
const R=(a,b)=>a+Math.random()*(b-a),cl=x=>Math.max(0,Math.min(1,x)),easeO=x=>1-Math.pow(1-cl(x),3),easeI=x=>cl(x)*cl(x),sm=x=>{x=cl(x);return x*x*(3-2*x)};
const tn=(...a)=>{try{tone(...a)}catch(e){}},nz=(...a)=>{try{noise(...a)}catch(e){}};
const at=(x,y,s,r)=>`translate(-50%,-50%) translate(${x}px,${y}px) scale(${s}) rotate(${r||0}deg)`;
const tgOf=(u,v)=>FO(u).filter(z=>z.va==v).map(z=>({z,e:uEl(z)})).filter(o=>o.e);
const YEL={core:"#fffbe6",mid:"#ffe680",edge:"#ffb800",glow:"#ffc933",dim:"radial-gradient(circle at 50% 55%,#3a2a0022,#1a1000b8 88%)",rgb:"255,200,60"};
const BLUE={core:"#ffffff",mid:"#a8e0ff",edge:"#2f8bff",glow:"#3aa0ff",dim:"radial-gradient(circle at 50% 55%,#0a1a3a22,#02061ab8 88%)",rgb:"110,190,255"};
const RED={core:"#fff3ee",mid:"#ff9a9a",edge:"#ff2a2a",glow:"#ff3b3b",dim:"radial-gradient(circle at 50% 55%,#3a0a0a22,#1a0202b8 88%)",rgb:"255,90,80"};
function fx(x,y,style,frames,opt){const e=document.createElement("div");e.className="gkfx";e.style.cssText=`left:${x}px;top:${y}px;${style}`;document.body.appendChild(e);
 e.animate(frames,{fill:"both",easing:"ease-out",...opt}).onfinish=()=>e.remove();return e}
function glow(p,sz,col,dur,delay,peak){fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(#fff,${col} 42%,transparent 70%);mix-blend-mode:screen`,
 [{transform:at(0,0,.2),opacity:0},{transform:at(0,0,.7),opacity:peak||1,offset:.22},{transform:at(0,0,1.5),opacity:0}],{duration:dur,delay:delay||0})}
function ring(p,col,sz,dur,delay,w,end){fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;border:${w||4}px solid ${col};box-shadow:0 0 24px ${col},inset 0 0 24px ${col}`,
 [{transform:at(0,0,.1),opacity:0},{transform:at(0,0,.3),opacity:1,offset:.12},{transform:at(0,0,end||1),opacity:0}],{duration:dur,delay:delay||0})}
function sparks(p,n,dist,dur,cols){for(let i=0;i<n;i++){const a=Math.random()*6.283,d=dist*(.3+Math.random()*.7),sz=R(3,8);
 fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:${cols[i%cols.length]};box-shadow:0 0 8px ${cols[i%cols.length]}`,
  [{transform:at(0,0,1),opacity:1},{transform:at(Math.cos(a)*d,Math.sin(a)*d,.3),opacity:0}],{duration:dur*(.7+Math.random()*.6)})}}
function flash(ms,col,peak){fx(0,0,`width:100vw;height:100vh;background:${col||"#fff"}`,[{opacity:0},{opacity:peak==null?.8:peak,offset:.15},{opacity:0}],{duration:ms})}
function dim(ms,bg){fx(0,0,`width:100vw;height:100vh;background:${bg}`,[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.88},{opacity:0}],{duration:ms})}
function shk(u,amp,ms){const e=u&&uEl(u);if(!e)return;const k=[{transform:"none"}];for(let i=0;i<8;i++)k.push({transform:`translate(${(i%2?-1:1)*amp*(1-i/9)}px,${(i%3-1)*amp*.4}px)`});k.push({transform:"none"});e.animate(k,{duration:ms||360})}
function quake(amp,ms){const e=document.getElementById("w")||document.body,k=[{transform:"none"}];for(let i=0;i<14;i++)k.push({transform:`translate(${R(-1,1)*amp*(1-i/15)}px,${R(-1,1)*amp*(1-i/15)}px)`});k.push({transform:"none"});e.animate(k,{duration:ms})}
function bar(p,ang,len,h,bg,sh,frames,opt){return fx(p.x,p.y-h/2,`width:${len}px;height:${h}px;border-radius:${h}px;transform-origin:0 50%;background:${bg};box-shadow:${sh||"none"}`,frames,{easing:"linear",...opt})}
function ghost(a,col){if(!a.isConnected)return;const r=a.getBoundingClientRect(),c=a.cloneNode(true);c.removeAttribute("id");c.removeAttribute("data-u");
 c.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;pointer-events:none;z-index:68;transform:none;filter:drop-shadow(0 0 12px ${col}) saturate(1.4)`;
 (a.closest(".cbt")||document.body).appendChild(c);c.animate([{opacity:.65},{opacity:0}],{duration:420,fill:"forwards"}).onfinish=()=>c.remove()}
function orb(p,sz,C,frames,opt){return fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(#fff 0,${C.mid} 38%,${C.edge} 66%,transparent 74%);box-shadow:0 0 ${sz*.5}px ${C.glow};mix-blend-mode:screen`,frames,opt)}
function hit0(P,s,C,big){glow(P,(big?300:200)*s,C.glow,520);ring(P,"#fff",(big?170:110)*s,520,0,4,3);sparks(P,big?18:10,(big?140:90)*s,560,["#fff",C.mid,C.edge])}

/* Coup de poing */
NV.gkPunch=async(u,v)=>{const a=uEl(u),T=tgOf(u,v)[0];if(!a||!T)return;
 const s=SC(),A=ctr(a),P=ctr(T.e),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,HX=dx*.8,HY=dy*.8,prev=a.style.zIndex;a.style.zIndex=10;
 const m=a.animate([{transform:"none"},{transform:`translate(${-ux*12}px,${-uy*12}px) scale(.97)`,offset:.2},{transform:`translate(${HX}px,${HY}px) scale(1.1)`,offset:.42},{transform:`translate(${HX}px,${HY}px) scale(1.1)`,offset:.58},{transform:"none"}],{duration:950,easing:"ease-in-out"});
 tn(500,0,.2,"sine",.06,200);
 setTimeout(()=>ghost(a,"#ffd9a0"),180);
 setTimeout(()=>{nz(0,.12,.4);tn(140,0,.18,"square",.16,50);flash(120,"#fff",.4);hit0(P,s,BLUE);shk(T.z,14,340);T.e.animate([{filter:"brightness(2.4)"},{filter:"none"}],{duration:420})},400);
 try{await m.finished}catch(e){}a.style.zIndex=prev};

/* Kamehameha (bleu) et Kaioken Kamehameha (rouge) */
async function kame(u,v,C,kaio,o){o=o||{};const a=uEl(u),T=tgOf(u,v)[0];if(!a||!T)return;
 const s=SC(),A=ctr(a),P=o.P||ctr(T.e),W=o.big||1,dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,sg=Math.sign(dx)||1,ang=Math.atan2(dy,dx)*180/Math.PI;
 const S0={x:A.x-sg*A.w*.45,y:A.y+A.h*.12},F={x:A.x+ux*A.h*.38,y:A.y+uy*A.h*.38-6*s},L=d+Math.hypot(innerWidth,innerHeight),CH=o.CH||1500,DUR=CH+1800;
 dim(DUR+200,C.dim);
 a.animate([{transform:"none"},{transform:`translate(${-ux*9}px,${-uy*9}px) scale(.97)`,offset:.3},{transform:`translate(${-ux*9}px,${-uy*9}px) scale(.97)`,offset:.44},{transform:`translate(${ux*20}px,${uy*20}px) scale(1.07)`,offset:.5},{transform:`translate(${ux*20}px,${uy*20}px) scale(1.07)`,offset:.82},{transform:"none"}],{duration:DUR,easing:"ease-in-out"});
 if(kaio){glow(A,340*s,C.glow,CH,0,.8);glow(A,300*s,C.edge,1200,CH-300,.7)}
 /* sphère entre les paumes, qui grossit, arcs électriques */
 orb(S0,90*s*W,C,[{transform:at(0,0,.08),opacity:.2},{transform:at(0,0,.55),opacity:1,offset:.7},{transform:at(0,0,1),opacity:1}],{duration:CH,easing:"ease-in"});
 glow(S0,230*s*W,C.glow,CH+200,0,.7);
 tn(160,0,CH/1000,"sawtooth",.05,900);
 const arcs=setInterval(()=>{for(let i=0;i<3;i++){const an=R(0,360),len=R(45,100)*s;
  bar(S0,an,len,2.5,`linear-gradient(90deg,#fff,${C.mid})`,`0 0 8px ${C.glow}`,[{transform:`rotate(${an}deg) scaleX(.3)`,opacity:1},{transform:`rotate(${an+R(-25,25)}deg) scaleX(1)`,opacity:0}],{duration:200})}},90);
 await wait(CH);clearInterval(arcs);
 /* tir : l'immense rayon traverse l'écran */
 nz(0,.5,.5);tn(80,0,1,"sawtooth",.12,220);flash(260,C.mid,.55);glow(F,300*s,C.glow,700,0,.9);
 const mk=(w,bg,sh,dur,delay)=>bar(F,ang,L,w,bg,sh,[{transform:`rotate(${ang}deg) scale(0,1)`,opacity:1},{transform:`rotate(${ang}deg) scale(1,1)`,opacity:1,offset:.13},{transform:`rotate(${ang}deg) scale(1,1.1)`,opacity:1,offset:.4},{transform:`rotate(${ang}deg) scale(1,.92)`,opacity:1,offset:.65},{transform:`rotate(${ang}deg) scale(1,1)`,opacity:1,offset:.8},{transform:`rotate(${ang}deg) scale(1,0)`,opacity:0}],{duration:dur,delay:delay||0});
 mk(150*s*W,`linear-gradient(transparent,${C.edge}55 30%,${C.edge}88 50%,${C.edge}55 70%,transparent)`,`0 0 40px ${C.glow}`,1300);
 mk(86*s*W,`linear-gradient(transparent,${C.mid} 25%,#fff 50%,${C.mid} 75%,transparent)`,`0 0 30px ${C.glow}`,1250);
 mk(34*s*W,"#fff",`0 0 20px #fff,0 0 40px ${C.mid}`,1200);
 fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at ${P.x}px ${P.y}px,${C.mid}88,transparent 70%)`,[{opacity:0},{opacity:1,offset:.15},{opacity:.8,offset:.7},{opacity:0}],{duration:1300});
 const tHit=Math.max(120,d/innerHeight*160);
 await wait(tHit);
 /* impact : énorme explosion + onde de choc circulaire */
 flash(320,"#fff",.85);glow(P,560*s*Math.sqrt(W),C.glow,1000);glow(P,340*s*Math.sqrt(W),"#fff",760);
 ring(P,"#fff",200*s*W,850,0,7,5.2);ring(P,C.edge,170*s,950,140,6,6.4);ring(P,C.mid,140*s,1000,300,4,7.6);
 for(let i=0;i<(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches?14:34);i++){const an=R(0,6.283),r=R(90,320)*s,sz=R(5,12);
  fx(P.x,P.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:${i%2?"#fff":C.mid};box-shadow:0 0 12px ${C.glow}`,[{transform:at(0,0,1),opacity:1},{transform:at(Math.cos(an)*r,Math.sin(an)*r,.3),opacity:0}],{duration:R(700,1400)})}
 nz(0,.6,.55);tn(55,0,.9,"sine",.4,22);quake(10*s*Math.sqrt(W),600+300*(W>1));if(!o.hold)shk(T.z,20,600);
 T.e.animate([{filter:`brightness(3.2) saturate(.5)`},{filter:"none"}],{duration:900});
 await wait(DUR-CH-tHit)}
NV.gkKame=(u,v)=>kame(u,v,BLUE,false);
NV.gkKaioK=(u,v)=>kame(u,v,RED,true);

/* Assaut Kaioken : boule de ki, puis il passe derrière l'ennemi (traînée rouge) et le frappe d'un coup de pied */
NV.gkKaioB=async(u,v)=>{const a=uEl(u),T=tgOf(u,v)[0];if(!a||!T)return;
 const s=SC(),C=RED,A=ctr(a),P=ctr(T.e),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,sg=Math.sign(dx)||1,ang=Math.atan2(dy,dx)*180/Math.PI;
 const Bk={x:dx+ux*T.e.getBoundingClientRect().height*.75,y:dy+uy*T.e.getBoundingClientRect().height*.75},prev=a.style.zIndex;a.style.zIndex=10;
 dim(2500,C.dim);glow(A,320*s,C.glow,700,0,.8);
 /* boule de ki */
 const F={x:A.x+ux*A.h*.4,y:A.y+uy*A.h*.4};
 tn(700,0,.25,"sine",.06,260);
 const b=orb(F,44*s,C,[{transform:at(0,0,.3),opacity:0},{transform:at(0,0,1),opacity:1,offset:.2},{transform:at(dx-ux*A.h*.4,dy-uy*A.h*.4,1),opacity:1,offset:.95},{transform:at(dx-ux*A.h*.4,dy-uy*A.h*.4,.4),opacity:0}],{duration:520,delay:260,easing:"ease-in"});
 for(let i=0;i<9;i++)setTimeout(()=>{const q=(i+1)/10,p={x:F.x+(P.x-F.x)*q,y:F.y+(P.y-F.y)*q};glow(p,70*s,C.glow,260,0,.7)},300+i*55);
 setTimeout(()=>{nz(0,.15,.35);hit0(P,s,C);shk(T.z,10,300);T.e.animate([{filter:"brightness(2.4)"},{filter:"none"}],{duration:360})},800);
 /* déplacement derrière l'ennemi */
 setTimeout(()=>{ghost(a,C.edge);nz(0,.2,.3);tn(1800,0,.18,"sawtooth",.08,300);
  for(let i=0;i<12;i++){const q=Math.random(),pp=R(-26,26)*s;
   bar({x:A.x+dx*q-uy*pp,y:A.y+dy*q+ux*pp},ang,R(110,230)*s,R(3,7),`linear-gradient(90deg,transparent,${C.edge},#fff)`,`0 0 12px ${C.glow}`,[{transform:`rotate(${ang}deg) scaleX(.2)`,opacity:1},{transform:`translate(${-ux*30}px,${-uy*30}px) rotate(${ang}deg) scaleX(1)`,opacity:0}],{duration:420})}
  bar(A,ang,d+T.e.getBoundingClientRect().height*.75,38*s,`linear-gradient(90deg,${C.edge}00,${C.edge}aa 20%,${C.edge}cc 80%,${C.edge}00)`,`0 0 30px ${C.glow}`,[{transform:`rotate(${ang}deg) scale(.1,1)`,opacity:0},{transform:`rotate(${ang}deg) scale(1,1)`,opacity:1,offset:.25},{transform:`rotate(${ang}deg) scale(1,.2)`,opacity:0}],{duration:520})},1050);
 /* coup de pied */
 setTimeout(()=>{ghost(a,C.edge);glow(P,260*s,"#fff",420);nz(0,.14,.45);tn(150,0,.2,"square",.16,45);flash(160,"#fff",.5);
  const KA2=ang+180;bar({x:P.x+ux*90*s,y:P.y+uy*90*s},KA2+30,200*s,6*s,"linear-gradient(90deg,transparent,#fff 35%,#fff 65%,transparent)",`0 0 16px #fff,0 0 28px ${C.glow}`,[{transform:`rotate(${KA2+30}deg) scaleX(0)`,opacity:1},{transform:`rotate(${KA2+30}deg) scaleX(1)`,opacity:1,offset:.3},{transform:`rotate(${KA2+30}deg) scaleX(1)`,opacity:0}],{duration:360});
  ring(P,"#fff",140*s,520,0,5,3);ring(P,C.edge,120*s,620,100,4,3.8);sparks(P,16,130*s,620,["#fff",C.mid,C.edge]);shk(T.z,18,480);T.e.animate([{filter:"brightness(3) saturate(.4)"},{filter:"none"}],{duration:560})},1520);
 const m=a.animate([
  {transform:"none",opacity:1,offset:0},
  {transform:`translate(${-ux*10}px,${-uy*10}px)`,opacity:1,offset:.1},
  {transform:`translate(${Bk.x*.2}px,${Bk.y*.2}px) skewX(${-sg*18}deg)`,opacity:0,offset:.34},
  {transform:`translate(${Bk.x}px,${Bk.y}px)`,opacity:0,offset:.4},
  {transform:`translate(${Bk.x}px,${Bk.y}px)`,opacity:1,offset:.46},
  {transform:`translate(${Bk.x-ux*40}px,${Bk.y-uy*40}px) rotate(${sg*-14}deg) scale(1.1)`,opacity:1,offset:.6},
  {transform:`translate(${Bk.x-ux*40}px,${Bk.y-uy*40}px) rotate(${sg*-14}deg) scale(1.1)`,opacity:1,offset:.76},
  {transform:"none",opacity:1,offset:1}],{duration:2400,easing:"ease-in-out"});
 try{await m.finished}catch(e){}a.style.zIndex=prev};

/* ---------- Super Saiyan ---------- */
/* aura dorée qui jaillit (aura animée Super Saiyan : assets/images/goku-aura-ssj.webp) */
function aura(A,s,dur){
 const e=fx(A.x,A.y+A.h*.12,`width:${A.w*1.9}px;height:${A.h*1.7}px;background:url(assets/images/goku-aura-ssj.webp) 0 0/400% 100% no-repeat;mix-blend-mode:screen;filter:brightness(1.2) drop-shadow(0 0 16px #ffc933)`,
  [{transform:at(0,0,.4),opacity:0},{transform:at(0,0,1.05),opacity:1,offset:.2},{transform:at(0,0,1.15),opacity:.95,offset:.75},{transform:at(0,0,1.4),opacity:0}],{duration:dur});
 e.animate([{backgroundPosition:"0 0"},{backgroundPosition:"33.333% 0"},{backgroundPosition:"66.666% 0"},{backgroundPosition:"100% 0"}],{duration:240,iterations:Math.ceil(dur/240),easing:"steps(1,end)"});return e}

/* Combo : l'ennemi valse, Goku le rejoint et le frappe à nouveau */
NV.gkSsjB=async(u,v)=>{const a=uEl(u),T=tgOf(u,v)[0];if(!a||!T)return;
 const s=SC(),C=YEL,A=ctr(a),P=ctr(T.e),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,sg=Math.sign(dx)||1;
 const HX=dx*.78,HY=dy*.78,FL=Math.max(150*s,Math.min(240*s,d*.5)),FX=ux*FL,FY=uy*FL,G2={x:dx+FX-ux*T.e.getBoundingClientRect().height*.5,y:dy+FY-uy*T.e.getBoundingClientRect().height*.5},prev=a.style.zIndex;a.style.zIndex=10;
 dim(3400,C.dim);aura(A,s,1100);glow(A,360*s,C.glow,1100,0,.9);ring(A,C.mid,150*s,800,0,5,3.6);tn(90,0,.9,"sawtooth",.1,360);
 a.animate([{filter:"none"},{filter:"brightness(1.6) drop-shadow(0 0 26px #ffc933)",offset:.3},{filter:"brightness(1.3) drop-shadow(0 0 20px #ffc933)",offset:.85},{filter:"none"}],{duration:1000});
 await wait(900);
 ghost(a,"#ffd23a");tn(500,0,.2,"sine",.06,200);
 const m=a.animate([{transform:"none",offset:0},{transform:`translate(${-ux*14}px,${-uy*14}px) scale(.96)`,offset:.05},{transform:`translate(${HX}px,${HY}px) scale(1.12)`,offset:.16},{transform:`translate(${HX}px,${HY}px) scale(1.12)`,offset:.32},
  {transform:`translate(${G2.x}px,${G2.y}px) scale(1.12) rotate(${sg*-8}deg)`,offset:.4},{transform:`translate(${G2.x}px,${G2.y}px) scale(1.12) rotate(${sg*-8}deg)`,offset:.55},{transform:"none",offset:1}],{duration:2300,easing:"ease-in-out"});
 setTimeout(()=>{nz(0,.14,.45);tn(150,0,.2,"square",.16,45);flash(140,"#fff",.45);hit0(P,s,C);shk(T.z,16,360);
  T.e.animate([{transform:"none",filter:"brightness(2.6)",offset:0},{transform:`translate(${FX}px,${FY}px) rotate(${sg*26}deg) scale(.9)`,filter:"none",offset:.25},{transform:`translate(${FX}px,${FY}px) rotate(${sg*26}deg) scale(.9)`,offset:.36},
   {transform:`translate(${FX*1.12}px,${FY*1.12}px) rotate(${sg*34}deg) scale(.88)`,offset:.42},{transform:`translate(${FX*1.12}px,${FY*1.12}px) rotate(${sg*34}deg) scale(.88)`,offset:.62},{transform:"none",offset:1}],{duration:1550,easing:"ease-out"})},370);
 setTimeout(()=>ghost(a,"#ffd23a"),560);
 setTimeout(()=>{const Q2={x:P.x+FX,y:P.y+FY};nz(0,.2,.55);tn(130,0,.25,"square",.2,40);flash(200,"#fff",.6);glow(Q2,420*s,C.glow,720);glow(Q2,240*s,"#fff",560);ring(Q2,"#fff",170*s,700,0,6,4.2);ring(Q2,C.edge,140*s,800,120,5,5);sparks(Q2,22,170*s,700,["#fff",C.mid,C.edge]);quake(8*s,420);
  T.e.animate([{filter:"brightness(3) saturate(.4)"},{filter:"none"}],{duration:620})},930);
 try{await m.finished}catch(e){}a.style.zIndex=prev};

/* Maintenant je suis vraiment en colère */
NV.gkRage=async(u,v)=>{const a=uEl(u);if(!a)return;const s=SC(),C=YEL,A=ctr(a);
 dim(2400,"radial-gradient(circle at 50% 55%,#40100022,#240500c0 88%)");
 tn(60,0,1.4,"sawtooth",.12,180);nz(0,.9,.4);
 aura(A,s,1800);glow(A,520*s,"#ff9a1a",1500,0,.9);
 for(let i=0;i<4;i++)ring(A,i%2?"#fff":C.edge,160*s,1000,i*260,6,5.5);
 const el=setInterval(()=>{for(let i=0;i<4;i++){const an=R(0,360),len=R(80,200)*s,r=an*Math.PI/180;
  bar({x:A.x+Math.cos(r)*60*s,y:A.y+Math.sin(r)*60*s},an,len,3,`linear-gradient(90deg,#fff,${C.mid})`,`0 0 10px ${C.glow}`,[{transform:`rotate(${an}deg) scaleX(.2)`,opacity:1},{transform:`rotate(${an+R(-20,20)}deg) scaleX(1)`,opacity:0}],{duration:240})}},110);
 for(const z of FO(u)){const e=uEl(z);if(!e||z.hp<=0)continue;const Z=ctr(e),ddx=A.x-Z.x,ddy=A.y-Z.y,L=Math.hypot(ddx,ddy),an=Math.atan2(ddy,ddx)*180/Math.PI;
  bar(Z,an,L,5*s,`linear-gradient(90deg,transparent,${C.mid},${C.edge})`,`0 0 14px ${C.glow}`,[{transform:`rotate(${an}deg) scaleX(0)`,opacity:.9},{transform:`rotate(${an}deg) scaleX(1)`,opacity:.9,offset:.6},{transform:`rotate(${an}deg) scaleX(1)`,opacity:0}],{duration:1100,delay:600})}
 a.animate([{transform:"none",filter:"none"},{transform:"scale(1.1)",filter:"brightness(1.7) drop-shadow(0 0 28px #ffb000)",offset:.3},{transform:"scale(1.06)",filter:"brightness(1.4) drop-shadow(0 0 22px #ffb000)",offset:.8},{transform:"none",filter:"none"}],{duration:2000});
 quake(9*s,1200);await wait(2000);clearInterval(el)};

/* Kamehameha (ultime Super Saiyan) : il attrape l'ennemi, le fait tournoyer, le jette puis le Kamehameha */
NV.gkSsjU=async(u,v)=>{const a=uEl(u),T=tgOf(u,v)[0];if(!a||!T)return;
 const s=SC(),C=YEL,A=ctr(a),P=ctr(T.e),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,te=T.e;
 const G={x:dx*.72,y:dy*.72},Mc={x:(A.x+G.x+P.x)/2,y:(A.y+G.y+P.y)/2},r0=Math.max(48*s,Math.min(110*s,d*.14)),th0=Math.atan2(A.y+G.y-Mc.y,A.x+G.x-Mc.x);
 const FL=Math.max(170*s,Math.min(260*s,d*.5)),TF={x:P.x+ux*FL,y:P.y+uy*FL};
 const pa=a.style.zIndex,pt=te.style.zIndex,ta=a.style.transition,tt=te.style.transition;
 a.style.zIndex=10;te.style.zIndex=9;a.style.transition=te.style.transition="none";
 dim(8200,C.dim);aura(A,s,900);tn(90,0,.9,"sawtooth",.1,360);
 const set=(e,x0,y0,x,y,rot,sc)=>{e.style.transform=`translate(${x-x0}px,${y-y0}px) rotate(${rot}rad) scale(${sc||1})`};
 const T0=performance.now(),D1=420,D2=1700,D3=380;let did=0,ghosted=0;
 await new Promise(res=>{const f=now=>{const t=now-T0;
  if(t<D1){const e=easeO(t/D1);set(a,A.x,A.y,A.x+G.x*e,A.y+G.y*e,0,1+.1*e);if(!ghosted&&t>120){ghosted=1;ghost(a,"#ffd23a")}}
  else if(t<D1+D2){const q=(t-D1)/D2,ang=th0+30*q*q,rr=r0*(1+.6*q);
   if(!did){did=1;nz(0,.2,.5);tn(120,0,.2,"square",.16,50);ring(Mc,"#fff",120*s,500,0,5,3);glow(Mc,260*s,C.glow,600)}
   set(a,A.x,A.y,Mc.x+Math.cos(ang)*rr,Mc.y+Math.sin(ang)*rr,ang+1.5,1.12);set(te,P.x,P.y,Mc.x-Math.cos(ang)*rr,Mc.y-Math.sin(ang)*rr,ang+Math.PI*.5,.95);
   if(Math.random()<.35)glow({x:Mc.x+Math.cos(ang)*rr,y:Mc.y+Math.sin(ang)*rr},70*s,C.glow,260,0,.6)}
  else if(t<D1+D2+D3){const q=easeO((t-D1-D2)/D3),ang=th0+30+q*2;
   const gx=Mc.x+Math.cos(th0+30)*r0*1.6,gy=Mc.y+Math.sin(th0+30)*r0*1.6,tx0=Mc.x-Math.cos(th0+30)*r0*1.6,ty0=Mc.y-Math.sin(th0+30)*r0*1.6;
   set(a,A.x,A.y,gx+(A.x-gx)*q,gy+(A.y-gy)*q,(th0+31.5)*(1-q),1.12-.12*q);set(te,P.x,P.y,tx0+(TF.x-tx0)*q,ty0+(TF.y-ty0)*q,ang+Math.PI*.5+q*2,.95-.05*q)}
  else{res();return}
  requestAnimationFrame(f)};requestAnimationFrame(f)});
 /* lancé : il se place et tire */
 a.style.transform="";set(te,P.x,P.y,TF.x,TF.y,.35,.9);
 flash(200,"#fff",.4);nz(0,.3,.4);sparks(TF,12,120*s,500,["#fff",C.mid,C.edge]);
 await kame(u,v,C,false,{CH:950,big:1.7,P:{x:TF.x,y:TF.y},hold:1});
 a.style.transform="";a.style.zIndex=pa;a.style.transition=ta;
 const back=te.animate([{transform:`translate(${TF.x-P.x}px,${TF.y-P.y}px) rotate(.35rad) scale(.9)`},{transform:"none"}],{duration:420,easing:"ease-out"});
 try{await back.finished}catch(e){}te.style.transform="";te.style.zIndex=pt;te.style.transition=tt};

/* Contre : énorme rayon jaune, chargé très vite */
NV.gkCtr=(u,v)=>kame(u,v,YEL,false,{CH:520,big:2.7});

/* Mini Genkidama / Genkidama : canvas plein écran */
function stage(dur,draw){
 const W=innerWidth,H=innerHeight,dpr=Math.min(window.devicePixelRatio||1,W<600?1.5:2),cv=document.createElement("canvas");
 cv.width=W*dpr;cv.height=H*dpr;cv.style.cssText="position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9100";document.body.appendChild(cv);
 const g=cv.getContext("2d"),t0=performance.now();
 return new Promise(res=>{const frame=now=>{const t=(now-t0)/1000;
  if(t>=dur||!cv.isConnected){cv.remove();res();return}
  g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
  try{draw(g,t,W,H)}catch(e){console.error("[goku] canvas",e);cv.remove();res();return}
  requestAnimationFrame(frame)};requestAnimationFrame(frame)})}
function sphere(g,p,r,t,al){
 if(r<1||al<=0)return;g.save();g.globalCompositeOperation="lighter";g.globalAlpha=al;
 let q=g.createRadialGradient(p.x,p.y,r*.2,p.x,p.y,r*2.1);q.addColorStop(0,"rgba(150,215,255,.55)");q.addColorStop(1,"rgba(60,140,255,0)");g.fillStyle=q;g.beginPath();g.arc(p.x,p.y,r*2.1,0,6.283);g.fill();
 q=g.createRadialGradient(p.x,p.y,0,p.x,p.y,r*(1+.03*Math.sin(t*9)));q.addColorStop(0,"#fff");q.addColorStop(.35,"rgba(200,240,255,.97)");q.addColorStop(.72,"rgba(80,165,255,.78)");q.addColorStop(1,"rgba(40,110,255,0)");g.fillStyle=q;g.beginPath();g.arc(p.x,p.y,r*1.06,0,6.283);g.fill();
 g.restore()}
async function genki(u,v,full){const a=uEl(u),T=tgOf(u,v)[0];if(!a||!T)return;
 const s=SC(),W=innerWidth,H=innerHeight,A=ctr(a),P=ctr(T.e),Rm=full?Math.min(W,H)*.27:Math.min(W,H)*.07;
 const tCh=full?4.2:1.9,tTh=full?.9:.55,tIm=full?1.8:.9,tot=tCh+tTh+tIm;
 const O={x:A.x,y:Math.max(Rm*.95,A.y-A.h*.55-Rm*1.15)},prev=a.style.zIndex;a.style.zIndex=10;
 const N=full?250:60,parts=[];
 for(let i=0;i<N;i++)parts.push({a:R(0,6.283),d:R(.3,1)*Math.hypot(W,H)*(full?.55:.3),t0:R(0,tCh*.8),life:R(1.1,2.3),sz:R(1.2,3.6),c:["255,255,255","150,215,255","70,150,255"][i%3],sp:R(.6,1.5)*(i%2?1:-1)});
 const fil=[];if(full)for(let i=0;i<16;i++){const k=i%4,S=k==0?{x:R(0,W),y:H+10}:k==1?{x:-10,y:R(H*.3,H)}:k==2?{x:W+10,y:R(H*.3,H)}:{x:R(0,W),y:H*R(.7,1)};
  fil.push({S,C:{x:(S.x+O.x)/2+R(-.25,.25)*W,y:(S.y+O.y)/2+R(-.1,.2)*H},t0:R(0,2.2),per:R(1.5,2.4),col:i%2?"170,230,255":"255,255,255"})}
 const pose=full?[{transform:"none",filter:"none"},{transform:"scale(1.1,.96)",filter:"drop-shadow(0 0 24px #aee3ff) brightness(1.25)",offset:.1},{transform:"scale(1.1,.96)",filter:"drop-shadow(0 0 34px #ffffff) brightness(1.5)",offset:.97},{transform:"scale(1.1,.96)",filter:"drop-shadow(0 0 34px #ffffff) brightness(1.5)"}]
  :[{transform:"none",filter:"none"},{transform:"translateY(-8px)",filter:"drop-shadow(0 0 16px #aee3ff) brightness(1.2)",offset:.12},{transform:"translateY(-8px)",filter:"drop-shadow(0 0 16px #aee3ff) brightness(1.2)"}];
 a.animate(pose,{duration:tCh*1000,fill:"forwards",easing:"ease-out"});
 tn(120,0,tCh,"sawtooth",full?.06:.04,full?700:500);if(full)tn(60,0,tCh,"sine",.12,180);
 setTimeout(()=>{a.getAnimations().forEach(x=>x.cancel());
  a.animate([{transform:"scale(1.1,.96)",filter:"brightness(1.5)"},{transform:`translate(${(P.x-A.x)*.08}px,${(P.y-A.y)*.08}px) scale(1.12)`,filter:"brightness(1.4)",offset:.3},{transform:"none",filter:"none"}],{duration:(tTh+tIm)*1000,easing:"ease-out"});
  nz(0,.6,.4);tn(300,0,tTh,"sawtooth",.1,1400)},tCh*1000);
 let boom=0,hist=[];
 await stage(tot,(g,t,W2,H2)=>{
  const ch=cl(t/tCh);
  g.save();g.globalAlpha=cl(Math.min(t/.4,(tot-t)/.6))*(full?.55:.3);g.fillStyle="#020a22";g.fillRect(0,0,W2,H2);g.restore();
  g.save();g.globalCompositeOperation="lighter";
  /* particules d'énergie qui convergent vers la sphère */
  if(t<tCh+.3)for(const p of parts){const q=(t-p.t0)/p.life;if(q<=0||q>=1)continue;
   const e=easeI(q),r=p.d*(1-e),an=p.a+p.sp*q*1.8,x=O.x+Math.cos(an)*r,y=O.y+Math.sin(an)*r,e2=easeI(Math.max(0,q-.05)),r2=p.d*(1-e2),an2=p.a+p.sp*Math.max(0,q-.05)*1.8;
   g.strokeStyle=`rgba(${p.c},${Math.sin(q*3.14)*.9})`;g.lineWidth=p.sz*s*.8;g.beginPath();g.moveTo(O.x+Math.cos(an2)*r2,O.y+Math.sin(an2)*r2);g.lineTo(x,y);g.stroke();
   g.fillStyle=`rgba(${p.c},${Math.sin(q*3.14)})`;g.beginPath();g.arc(x,y,p.sz*s,0,6.283);g.fill()}
  /* filaments lumineux qui montent vers la sphère */
  if(full&&t<tCh+.2)for(const f of fil){const q=((t-f.t0)%f.per)/f.per;if(t<f.t0)continue;const h=q,tl=Math.max(0,h-.38),N2=14;
   g.beginPath();for(let i=0;i<=N2;i++){const k=tl+(h-tl)*i/N2,ik=1-k,x=ik*ik*f.S.x+2*ik*k*f.C.x+k*k*O.x,y=ik*ik*f.S.y+2*ik*k*f.C.y+k*k*O.y;i?g.lineTo(x,y):g.moveTo(x,y)}
   g.strokeStyle=`rgba(${f.col},${.55*Math.sin(q*3.14)})`;g.lineWidth=2.2*s;g.stroke()}
  g.restore();
  /* la sphère : grossit, puis part vers la cible */
  let pos=O,r=Rm*easeO(ch),al=1;
  if(t>=tCh){const q=cl((t-tCh)/tTh),e=easeI(q);pos={x:O.x+(P.x-O.x)*e,y:O.y+(P.y-O.y)*e};r=Rm*(full?1-.4*e:1);hist.push({x:pos.x,y:pos.y,r});if(hist.length>16)hist.shift();
   if(t>=tCh+tTh){al=0}
   hist.forEach((h,i)=>sphere(g,h,h.r*(i/hist.length)*.9,t,.12*i/hist.length))}
  if(t<tCh+tTh)sphere(g,pos,r,t,al);
  if(full&&t<tCh+tTh&&r>10){/* courants lumineux (aurores) autour de la sphère */
   g.save();g.globalCompositeOperation="lighter";
   for(let i=0;i<4;i++){const rr=r*(1.18+i*.16),rot=t*(.7+i*.35)*(i%2?-1:1);g.beginPath();g.ellipse(pos.x,pos.y,rr,rr*(.35+.12*i),rot+i,0,6.283);
    const gr=g.createLinearGradient(pos.x-rr,pos.y,pos.x+rr,pos.y);gr.addColorStop(0,"rgba(80,255,220,0)");gr.addColorStop(.3,"rgba(120,230,255,.55)");gr.addColorStop(.6,"rgba(160,140,255,.5)");gr.addColorStop(1,"rgba(255,255,255,0)");
    g.strokeStyle=gr;g.lineWidth=(6-i)*s*(.8+.3*Math.sin(t*3+i));g.stroke()}g.restore()}
  /* explosion */
  if(t>=tCh+tTh){const ti=t-tCh-tTh;
   if(!boom){boom=1;flash(full?500:260,"#fff",full?.95:.7);nz(0,full?1.2:.6,.6);tn(50,0,full?1.4:.8,"sine",.45,18);quake((full?22:9)*s,full?1500:600);shk(T.z,full?26:16,full?900:500);
    T.e.animate([{filter:"brightness(4) saturate(.3)"},{filter:"none"}],{duration:full?1600:800})}
   const k=easeO(ti/(tIm*.75)),maxR=full?Math.hypot(W2,H2)*.95:Rm*8,rr=maxR*k,fade=cl(1-ti/tIm);
   g.save();g.globalCompositeOperation="lighter";
   let q=g.createRadialGradient(P.x,P.y,0,P.x,P.y,rr);q.addColorStop(0,`rgba(255,255,255,${fade})`);q.addColorStop(.45,`rgba(200,236,255,${.9*fade})`);q.addColorStop(.8,`rgba(70,150,255,${.55*fade})`);q.addColorStop(1,"rgba(40,100,255,0)");
   g.fillStyle=q;g.beginPath();g.arc(P.x,P.y,rr,0,6.283);g.fill();
   for(let i=0;i<3;i++){const rk=maxR*easeO(cl(ti/tIm-i*.1))*1.05;g.strokeStyle=`rgba(${i?"150,215,255":"255,255,255"},${.8*cl(1-ti/tIm-i*.05)})`;g.lineWidth=(8-i*2)*s;g.beginPath();g.arc(P.x,P.y,rk,0,6.283);g.stroke()}
   g.restore()}
 });
 a.style.zIndex=prev}
NV.gkMini=(u,v)=>genki(u,v,false);
NV.gkGenki=(u,v)=>genki(u,v,true);

/* Piège de ki envoyé sur l'ennemi : fumée bleue à l'impact */
NV.gkTrap=async(u,v)=>{const a=uEl(u),T=tgOf(u,v)[0];if(!a||!T)return;
 const s=SC(),C=BLUE,A=ctr(a),P=ctr(T.e),O={x:A.x-A.w*.3,y:A.y-A.h*.35},dx=P.x-O.x,dy=P.y-O.y;
 tn(600,0,.25,"sine",.06,250);
 orb(O,38*s,C,[{transform:at(0,0,.4),opacity:0},{transform:at(0,-30*s,1),opacity:1,offset:.25},{transform:at(dx,dy,1),opacity:1,offset:.95},{transform:at(dx,dy,.5),opacity:0}],{duration:620,easing:"ease-in"});
 for(let i=0;i<8;i++)setTimeout(()=>{const q=(i+1)/9;glow({x:O.x+dx*q,y:O.y+dy*q-30*s*(1-q)},60*s,C.glow,240,0,.6)},150+i*55);
 await wait(640);
 nz(0,.4,.4);tn(90,0,.4,"sine",.2,40);flash(140,"#cfe9ff",.4);glow(P,260*s,C.glow,520);ring(P,C.mid,150*s,560,0,4,3.2);shk(T.z,12,380);
 for(let i=0;i<10;i++){const an=R(0,6.283),r=R(30,110)*s,sz=R(90,170)*s;
  fx(P.x,P.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(rgba(190,225,255,.9),rgba(70,140,230,.6) 50%,transparent 72%);filter:blur(9px)`,
   [{transform:at(0,0,.25),opacity:.9},{transform:at(Math.cos(an)*r,Math.sin(an)*r-r*.6,1.15),opacity:.75,offset:.5},{transform:at(Math.cos(an)*r*1.5,Math.sin(an)*r*1.5-r,1.7),opacity:0}],{duration:R(900,1400)})}
 T.e.animate([{filter:"brightness(2.2) hue-rotate(-20deg)"},{filter:"none"}],{duration:520});
 await wait(1100)};

/* ---------- Effets de passif ---------- */
function flow(from,to,n,dur,C,size){for(let i=0;i<n;i++){
 const nx=-(to.y-from.y),ny=to.x-from.x,L=Math.hypot(nx,ny)||1,off=R(-.35,.35)*L*.5,mx=(from.x+to.x)/2+nx/L*off,my=(from.y+to.y)/2+ny/L*off,sp={x:from.x+R(-20,20),y:from.y+R(-20,20)};
 orb(sp,size,C,[{transform:at(0,0,.4),opacity:0},{transform:at(0,0,1),opacity:1,offset:.15},{transform:at(mx-sp.x,my-sp.y,.8),opacity:1,offset:.6},{transform:at(to.x-sp.x,to.y-sp.y,.3),opacity:0}],{duration:dur,delay:i*70,easing:"ease-in"})}}
async function absorbFx(g,donors){const a=uEl(g);if(!a)return;const s=SC(),A=ctr(a);
 tn(400,0,.7,"sine",.07,900);
 for(const z of donors){const e=uEl(z);if(!e)continue;const D=ctr(e);glow(D,120*s,BLUE.glow,500,0,.6);ring(D,BLUE.mid,90*s,520,0,3,2);flow(D,A,6,800,BLUE,18*s)}
 await wait(900);
 glow(A,300*s,BLUE.glow,700);ring(A,BLUE.mid,160*s,700,0,4,3);
 a.animate([{filter:"none"},{filter:"drop-shadow(0 0 18px #6cc4ff) brightness(1.4)"},{filter:"none"}],{duration:800});
 await wait(650)}
async function trapPlaceFx(g,d){const a=uEl(g),e=uEl(d);if(!a||!e)return;const s=SC(),A=ctr(a),D=ctr(e),to={x:A.x-A.w*.3,y:A.y-A.h*.35};
 tn(700,0,.2,"sine",.06,400);glow(D,110*s,BLUE.glow,380,0,.6);
 orb({x:D.x,y:D.y},30*s,BLUE,[{transform:at(0,0,.3),opacity:0},{transform:at(0,-20*s,1),opacity:1,offset:.3},{transform:at(to.x-D.x,to.y-D.y,.8),opacity:1,offset:.85},{transform:at(to.x-D.x,to.y-D.y,.3),opacity:0}],{duration:640,easing:"ease-in-out"});
 await wait(720);ring(to,BLUE.mid,60*s,420,0,3,2.4)}
async function kaioFx(g){const a=uEl(g);if(!a)return;const s=SC(),A=ctr(a);
 flash(380,"#ff5a50",.55);tn(70,0,1,"sawtooth",.1,320);nz(0,.5,.3);
 glow(A,460*s,RED.glow,900);ring(A,"#fff",170*s,800,0,6,4);ring(A,RED.edge,140*s,900,150,5,5);
 sparks(A,18,150*s,800,["#fff",RED.mid,RED.edge]);
 const b=fx(A.x,A.y+A.h*.1,`width:${A.w*1.7}px;height:${A.h*1.6}px;background:url(assets/images/goku-aura.webp) 0 0/400% 100% no-repeat;mix-blend-mode:screen;filter:drop-shadow(0 0 14px #ff2a2a)`,
  [{transform:at(0,0,.4),opacity:0},{transform:at(0,0,1.1),opacity:1,offset:.3},{transform:at(0,0,1.5),opacity:0}],{duration:900});
 a.animate([{filter:"none"},{filter:"brightness(1.9) drop-shadow(0 0 24px #ff2a2a)",offset:.35},{filter:"none"}],{duration:900});
 quake(6*s,500);await wait(1000)}
async function ssjFx(g){const a=uEl(g);if(!a)return;const s=SC(),A=ctr(a),GD="#ffd23a";
 flash(600,"#fff2b0",.85);tn(90,0,1.2,"sawtooth",.1,420);nz(0,.7,.35);
 aura(A,s,1300);glow(A,520*s,GD,1100);glow(A,300*s,"#fff",800);ring(A,"#fff",180*s,900,0,6,4.5);ring(A,GD,150*s,1000,160,5,6);
 sparks(A,26,180*s,1000,["#fff","#ffe680",GD]);
 a.animate([{filter:"none"},{filter:"brightness(2.2) drop-shadow(0 0 28px #ffd23a)",offset:.35},{filter:"none"}],{duration:1100});
 quake(8*s,700);await wait(1200)}
async function activateFx(g){const a=uEl(g);if(!a)return;const s=SC(),A=ctr(a);
 tn(300,0,1.1,"sine",.08,900);
 for(let i=0;i<22;i++){const an=R(0,6.283),r=R(120,260)*s,p={x:A.x+Math.cos(an)*r,y:A.y+Math.sin(an)*r*.8};
  orb(p,R(10,20)*s,BLUE,[{transform:at(0,0,.4),opacity:0},{transform:at(0,0,1),opacity:1,offset:.2},{transform:at(A.x-p.x,A.y-p.y,.3),opacity:0}],{duration:R(700,1000),delay:i*35,easing:"ease-in"})}
 await wait(900);
 glow(A,320*s,BLUE.glow,700);ring(A,BLUE.mid,170*s,750,0,4,3.2);
 a.animate([{filter:"none"},{filter:"drop-shadow(0 0 20px #8fd4ff) brightness(1.5)",offset:.4},{filter:"none"}],{duration:900});
 await wait(700)}

/* aperçu des formes dans la fiche (js/ui/form-view.js) */
(window.FORMVIEW=window.FORMVIEW||{})[NAME]=[
 {n:"Kaioken",apply:P=>{try{kaio(P)}catch(e){}}},
 {n:"Super Saiyan",apply:P=>{try{applySsj(P)}catch(e){}}}];
window.GOKU={kaio,unkaio,activate,absorb,launch,applySsj,CTRM,CFG};
})();
