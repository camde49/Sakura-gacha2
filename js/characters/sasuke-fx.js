/* =====================================================================
   SASUKE UCHIHA (PTS) — kit complet, passif, transformations et animations
   Chargé APRÈS js/items/permanent-kits.js (voir la liste FILES de accounts.js) : les enveloppes av / hit / dgc / btMove / btAI /
   doAct / ko / kzTick de ce fichier doivent être les plus extérieures. Chargé aussi après chidori-fx.js (qui garde l'animation du Chidori).

   ATTAQUES
     Base      « Coup de poing » : 100 % de l'Attaque sur 1 ennemi
     Avancée   « Katon – Gōkakyū no Jutsu » : 195 % d'Att. spé sur 2 ennemis, 70 % de brûlure 2 à 3 tours (KATON_*)
     Ultime    « Chidori » : 300 % de l'Attaque sur 1 ennemi, perfore 50 % de la défense ; à chaque utilisation sa Déf. et sa Déf. spé baissent de 20 %
   PASSIF « Prodige Uchiha » (constantes SHU_PCT, NAR_STATS, CM_HP, CM_STATS… plus bas)
     · un ennemi esquive une attaque de son équipe (Sasuke OU un allié) → réaction automatique inesquivable, 1 fois par tour :
         base : shuriken 125 % (NV.shuriken) · marque maudite niv. 1 : « Bras brisé » 15 % des PV max (boss : 200 % atk), atk −30 % (NV.armbreak)
         · niv. 2 : « Chidori noir » 220 % atk sur 2 ennemis (NV.bchidori)
     · Naruto dans l'équipe adverse → +50 % de toutes les stats et Sharingan disponible tout de suite
     · sous 40 % de PV → toutes les stats +40 % et illustration sasuke-cm1.jpg ; s'il était en Sharingan il obtient un VRAI tour supplémentaire (menu d'attaques normal, tu choisis) dès la fin de l'action en cours
   BOUTON DE TRANSFORMATION (case 4, action libre sans perdre son tour)
     · Sharingan (à partir du 3e tour, SHG_ROUND) : stats +20 % (vitesse +30 %), 20 % de critique, 20 % d'esquive,
       base → « La danse du lion » (160 %, animation NV.lion), 20 % d'enchaîner avec la base après l'avancée ou l'ultime ;
       annonce animée puis vidéo assets/video/sharingan.mp4 en plein écran paysage
     · Marque maudite niveau 2 : seulement s'il était en Sharingan quand la marque s'est activée ET après avoir tué un ennemi
       (tout de suite si Naruto est en face) : toutes les stats +35 %, illustration sasuke-cm2.jpg, transition puis vidéo assets/video/cursed-mark.mp4
   MARQUE MAUDITE NIVEAU 2 : la base devient « Perceuse maudite » (180 %, perfore 20 %, animation NV.drill : lévitation, charge, rotation comme une perceuse) ;
     le logo de la transition est cursed-mark-logo.png.
     Son ultime devient « Chidori Lament » (NV.lament : Chidori noir aux éclairs blancs, ailes électriques, charge fulgurante, vague d'énergie). Dès la marque maudite (niveau 1 et 2), le Chidori est bleu avec une teinte violette (CM_HUE).
   STATS : SAS_MULT ajuste les stats générées de la carte à son kit (physique et rapide, défenses réduites, Att. spé réduite).
   FICHIERS À AJOUTER AU JEU
     assets/images/sasuke-cm1.jpg · assets/images/sasuke-cm2.jpg · assets/images/sasuke-shuriken.jpg · assets/images/cursed-mark-logo.png
     assets/video/sharingan.mp4 · assets/video/cursed-mark.mp4
   ⚠️ Le moteur n'est modifié que par « enveloppes » ; la brûlure utilise le champ brn, l'inesquivable un indicateur lu par dgc.
   ===================================================================== */
(function(){
"use strict";
if(typeof NV=="undefined"||!NV||typeof mkU0!="function")return;
const NAME="Sasuke Uchiha",VFX="katon",KATON_PCT=195,KATON_BURN=.7,KATON_T0=2,KATON_T1=3;

/* ---------- 1) L'attaque avancée de Sasuke : 195 % d'Att. spé sur 2 ennemis + brûlure ---------- */
const mkU0prev=mkU0;
mkU0=function(c,side,sh){
 const u=mkU0prev.apply(this,arguments);
 if(u&&u.n==NAME&&u.mv&&u.mv[1]){const m=u.mv[1];
  m.nm="Katon – Gōkakyū no Jutsu";m.t="s";m.pw=Math.round(KATON_PCT*.6);m.aoe=2;delete m.hits;delete m.two;
  m.kat=1;m.vfx=VFX;m.pre=1;
  m.ds="Inflige "+KATON_PCT+" % de son Att. spé à 2 ennemis<br>"+Math.round(KATON_BURN*100)+" % de chances de brûler chaque cible pendant "+KATON_T0+" à "+KATON_T1+" tours."}
 if(u&&u.n==NAME&&u.mv&&!u.sasA){u.sasA=1;
  /* stats adaptées à son kit : beaucoup de bonus de passifs (+20 à +50 %), donc base plus resserrée ; physique + rapide, défenses réduites */
  for(const k of Object.keys(SAS_MULT)){if(u[k]>0)u[k]=Math.max(1,Math.round(u[k]*SAS_MULT[k]));if(u.o&&u.o[k]>0)u.o[k]=u[k]}
  u.hp=u.mh;u.need=Math.round(u.mh*(u.ndr||.8));
  /* attaque de base : Coup de poing, 100 % de l'Attaque sur 1 ennemi */
  if(u.mv[0])Object.assign(u.mv[0],{nm:"Coup de poing",t:"p",pw:Math.round(60),aoe:0,ds:"Inflige 100 % de son Attaque à 1 ennemi"});
  /* ultime : Chidori, 300 % de l'Attaque, perfore 50 % de la défense, −20 % de défense et de défense spéciale pour lui à chaque utilisation */
  if(u.mv[2]){const m=u.mv[2];m.t="p";m.pw=Math.round(300*.6);m.pen=.5;m.aoe=0;m.chd=1;delete m.hits;delete m.two;
   m.ds="Inflige 300 % de son Attaque à 1 ennemi et ignore 50 % de sa défense<br>À chaque utilisation : sa défense et sa défense spéciale baissent de 20 %"}
  /* passif unique */
  if(typeof PS!="undefined"){PS.psas=["Prodige Uchiha","Quand un ennemi esquive une attaque de son équipe (même d’un allié) : il réagit aussitôt, 1 fois par tour, sans pouvoir être esquivé : shuriken (125 % de l’attaque) ; avec la marque maudite niv. 1 : il lui brise le bras (15 % des PV max, 200 % de l’attaque sur un boss, attaque −30 %) ; niv. 2 : Chidori noir (220 % de l’attaque sur 2 ennemis). Avec Naruto dans l’équipe adverse : +50 % de toutes ses stats et Sharingan disponible tout de suite. Sous 40 % de PV : toutes ses stats +40 % et nouvelle apparence ; s’il était en Sharingan, il agit aussitôt. Ensuite, s’il était en Sharingan : après avoir tué un ennemi (ou tout de suite avec Naruto en face), il peut passer au niveau 2 de la marque maudite (+35 % de stats, base « Perceuse maudite »). Son Chidori devient bleu-violet avec la marque maudite"];u.ps=["psas"]}
  /* case 4 : bouton de transformation (Sharingan, puis marque maudite niveau 2) */
  u.mv[4]={k:4,t:"s",nm:"Sharingan",so:1,sup:1,self:1,fa:"shg",sm:"1×",ds:SHG_DS}}
 return u};

/* ---------- 2) Brûlure : après l'attaque, chaque cible touchée a 70 % de chances de brûler 2 à 3 tours ---------- */
function burn(x){const n=KATON_T0+Math.round(Math.random()*(KATON_T1-KATON_T0));x.brn=Math.max(x.brn||0,n);x.fx="🔥 Brûlure";return n}
if(typeof doAct=="function"){
 const _da=doAct;
 doAct=function(u,k,t){
  if(isS(u))ensure(u);
  const r=_da.apply(this,arguments);
  /* Katon : brûlure sur chaque cible touchée */
  try{const mv=u&&u.mv&&u.mv[k];
   if(mv&&mv.kat&&typeof B!="undefined"&&B&&B.ht){
    for(const x of B.ht){if(x===u||!x||x.hp<=0||x.side===u.side)continue;
     if(Math.random()<KATON_BURN){const n=burn(x);if(B.log)B.log.push("🔥 "+x.n+" est brûlé pendant "+n+" tours")}}}}
  catch(e){console.error("[sasuke-fx] brûlure",e)}
  /* Chidori : −20 % de défense et de défense spéciale à chaque utilisation */
  try{if(u&&u.n==NAME&&k==2&&u.mv[2]&&u.mv[2].chd&&u.hp>0){perm(u,"def",.8);perm(u,"sdf",.8);u.fx="🛡️ −20 %";lg("⚡ "+u.n+" : le Chidori l’épuise, sa défense et sa défense spéciale baissent de 20 %")}}
  catch(e){console.error("[sasuke-fx] chidori",e)}
  /* Sharingan : 20 % de chances d'enchaîner avec l'attaque de base après l'attaque avancée ou l'ultime */
  try{if(u&&u.n==NAME&&u.shg&&(k==1||k==2)&&u.hp>0&&u.mv[0]&&Math.random()<SHG_CHAIN){const F=live(FOe(u));
   if(F.length)Q({u,k:3,t:rnd(F),txt:u.n+" (Sharingan) enchaîne avec son attaque de base",mvx:{...u.mv[0],k:3,aoe:0,noTwo:1,chn:1}})}}
  catch(e){console.error("[sasuke-fx] enchaînement",e)}
  return r}}

/* ---------- 2b) Constantes, aides, enveloppes du moteur ---------- */
const SHG_STATS=1.2,SHG_SPD=1.3,SHG_CRIT=.2,SHG_DODGE=.2,SHG_CHAIN=.2,SHG_ROUND=3,         /* Sharingan */
 CM_HP=.4,CM_STATS=1.4,CM2_STATS=1.35,NAR_STATS=1.5,SHU_PCT=125,LION_PCT=160,               /* Marque maudite, Naruto, shuriken, danse du lion */
 V_SHG="assets/video/sharingan.mp4",V_CM2="assets/video/cursed-mark.mp4",IMG_SHU="assets/images/sasuke-shuriken.jpg",
 ART1="sasukeCm1",ART2="sasukeCm2",ART1S="sasukeCm1S",ART2S="sasukeCm2S",   /* S = version shiny */
                                                          /* classes d'illustration (voir CSS ci-dessous) */
 DRILL_PCT=180,DRILL_PEN=.2,DRILL_NAME="Perceuse maudite",
 ARM_PCT=.15,ARM_BOSS=200,ARM_ATK=.7,ARM_NAME="Bras brisé",BK_PCT=220,BK_NAME="Chidori noir",LAMENT_NAME="Chidori Lament",       /* réactions à une esquive : marque maudite niv. 1 et niv. 2 */                                  /* base en marque maudite niveau 2 */
 CM_HUE=38,                                                                                 /* teinte violette du Chidori en marque maudite (0 = bleu d'origine) */
 SAS_MULT={mh:1,atk:1.05,spa:.8,def:.85,sdf:.85,spd:1.1};                                   /* stats adaptées aux passifs (multiplicateurs des stats générées) */
const SO=window.SOLO||{},STKs=SO.STK||["atk","spa","def","sdf","spd"];
const TAU=Math.PI*2,R=(x,y)=>x+Math.random()*(y-x),clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-clamp(x),3),sm=x=>{x=clamp(x);return x*x*(3-2*x)};
const FOe=x=>x.side=="p"?B.E:B.P,live=a=>a.filter(x=>x&&x.hp>0),rnd=a=>a[Math.floor(Math.random()*a.length)];
const Q=e=>{(B.fr=B.fr||[]).push(e)},lg=s=>{if(typeof B!="undefined"&&B&&B.log)B.log.push(s)};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const perm=(u,k,m)=>{u.fst=u.fst||{};u.fst[k]=(u.fst[k]||1)*m},permAll=(u,m)=>STKs.forEach(k=>perm(u,k,m));
const isS=u=>!!(u&&u.n==NAME&&!u.isCl&&u.mv&&u.mv[4]&&u.mv[4].fa=="shg");
const narutoFoe=u=>typeof B!="undefined"&&!!B&&FOe(u).some(x=>x&&x.n=="Naruto Uzumaki");
const pc=x=>Math.round(x*100);

/* illustrations : sasuke-cm1.jpg (sous 40 % de PV) et sasuke-cm2.jpg (transformation) dans assets/images/ ; versions shiny animées : sasuke-cm1-shiny.webp et sasuke-cm2-shiny.webp */
const cssA=document.createElement("style");
cssA.textContent=`.${ART1}{background-image:url(assets/images/sasuke-cm1.jpg);background-size:cover;background-position:center}
.${ART2}{background-image:url(assets/images/sasuke-cm2.jpg);background-size:cover;background-position:center}
.${ART1S}{background-image:url(assets/images/sasuke-cm1-shiny.webp);background-size:cover;background-position:70% center}
.${ART2S}{background-image:url(assets/images/sasuke-cm2-shiny.webp);background-size:cover;background-position:35% center}`;
document.head.appendChild(cssA);
const shuImg=new Image();shuImg.src=IMG_SHU;

const SHG_DS="Transformation (sans perdre son tour, 1 seule fois par combat, à partir du 3e tour ou tout de suite si Naruto est dans l’équipe adverse)<br>Stats +"+pc(SHG_STATS-1)+" % (vitesse +"+pc(SHG_SPD-1)+" %)<br>+"+pc(SHG_CRIT)+" % de coups critiques, +"+pc(SHG_DODGE)+" % d’esquive<br>Sa base devient « La danse du lion »<br>Après son attaque avancée ou son ultime : "+pc(SHG_CHAIN)+" % de chances d’enchaîner avec son attaque de base.";
const CM2_DS="Marque maudite niveau 2 (sans perdre son tour, 1 seule fois)<br>Toutes ses stats +"+pc(CM2_STATS-1)+" % et nouvelle apparence<br>Sa base devient « "+DRILL_NAME+" » ("+DRILL_PCT+" %, perfore "+pc(DRILL_PEN)+" % de la défense)<br>Son ultime devient « "+LAMENT_NAME+" » (noir profond, éclairs blancs)<br>Disponible après avoir tué un ennemi (tout de suite si Naruto est dans l’équipe adverse).";

/* ---- Phase du bouton « transformation » (case 4) : Sharingan, puis Marque maudite niv. 2 ---- */
function phase(u){if(!isS(u)||u.hp<=0||u.imm>0||typeof B=="undefined"||!B||B.over)return null;
 const nf=narutoFoe(u);
 if(u.cmk&&u.cmS&&!u.cm2&&(u.kd||nf))return"cm2";
 if(!u.shg&&((B.round||1)>=SHG_ROUND||nf))return"shg";
 return null}
function setBtn(u,ph){const m=u.mv[4];if(!m)return;if(ph=="cm2"){m.nm="Marque maudite";m.sm="Niv. 2";m.ds=CM2_DS}else{m.nm="Sharingan";m.sm="1×";m.ds=SHG_DS}}

/* ---- Naruto dans l'équipe adverse : +50 % de toutes les stats ---- */
function ensure(u){if(!isS(u)||u.nrt||!narutoFoe(u))return;u.nrt=1;permAll(u,NAR_STATS);u.fx="+"+pc(NAR_STATS-1)+" %";
 lg("🍥 "+u.n+" : Naruto est dans l’équipe adverse, toutes ses stats +"+pc(NAR_STATS-1)+" %")}

/* ---- Sharingan ---- */
function doShg(u){u.shg=1;u.fst=u.fst||{};
 for(const k of["atk","spa","def","sdf"])u.fst[k]=(u.fst[k]||1)*SHG_STATS;
 u.fst.spd=(u.fst.spd||1)*SHG_SPD;
 u.mv[0]={...u.mv[0],nm:"La danse du lion",t:"p",pw:Math.round(LION_PCT*.6),aoe:0,vfx:"lion",pre:1,ds:"Inflige "+LION_PCT+" % de son Attaque à 1 ennemi (projette l’adversaire en l’air, le frappe plusieurs fois puis l’écrase au sol)"};
 delete u.mv[0].hits;delete u.mv[0].two;
 u.fx="👁️ Sharingan";
 lg("👁️ "+u.n+" active le Sharingan : stats +"+pc(SHG_STATS-1)+" % (vitesse +"+pc(SHG_SPD-1)+" %), "+pc(SHG_CRIT)+" % de critique, "+pc(SHG_DODGE)+" % d’esquive · sa base devient « La danse du lion »")}

/* ---- Tour supplémentaire : Sasuke joue tout de suite (comme dans la boucle de combat du jeu), puis le combat reprend là où il en était ---- */
async function extraTurn(u){const b=B;if(!b||b.over||!u||u.hp<=0||u.imm>0)return;
 const prev={cur:b.cur,info:b.info,mv:b.mv};
 lg("⚡ "+u.n+" obtient un tour supplémentaire !");
 [...b.P,...b.E].forEach(x=>{x.fx="";x.va=x.vs=""});
 b.cur=u;b.mv=null;b.info=u;rb();
 try{
  if(u.side=="e"){                                   /* Sasuke est contrôlé par l'adversaire : même déroulement qu'un tour d'ennemi */
   await wait(800);if(B!==b||b.over)return;
   btAI(u);if(b.pend){const f=b.pend;b.pend=null;await ultIntro(u,u.mv[2]);if(B!==b)return;f()}
   const po=await castAnim();if(B!==b)return;rb();po&&po();await kzChain()}
  else if(av(u).length){await new Promise(r=>{b.res=r;rb()})}   /* à toi de jouer : menu d'attaques normal, le combat attend ton action */
  else lg(u.n+" ne peut pas agir.");
 }catch(e){console.error("[sasuke-fx] tour supplémentaire",e)}
 finally{if(B===b){b.cur=prev.cur;b.info=prev.info;b.mv=null;rb()}}}

/* ---- Marque maudite (passif sous 40 % de PV) ---- */
function checkCm(d){if(!isS(d)||d.cmk||d.hp<=0||d.hp>=d.mh*CM_HP)return;
 d.cmk=1;d.cmS=!!d.shg;permAll(d,CM_STATS);d.artO=d.sh?ART1S:ART1;d.fx="+"+pc(CM_STATS-1)+" %";
 lg("🔥 "+d.n+" passe sous "+pc(CM_HP)+" % de PV : la marque maudite s’active, toutes ses stats +"+pc(CM_STATS-1)+" %");
 Q({fn:()=>cmFx(d)});
 if(d.cmS)Q({fn:()=>extraTurn(d)})}                              /* en Sharingan : tour supplémentaire immédiat, quelle que soit sa vitesse */
/* ---- Marque maudite niveau 2 (transformation) ---- */
function doCm2(u){u.cm2=1;permAll(u,CM2_STATS);u.artO=u.sh?ART2S:ART2;u.fx="+"+pc(CM2_STATS-1)+" %";
 u.mv[0]={...u.mv[0],nm:DRILL_NAME,t:"p",pw:Math.round(DRILL_PCT*.6),pen:DRILL_PEN,aoe:0,vfx:"drill",pre:1,ds:"Inflige "+DRILL_PCT+" % de son Attaque à 1 ennemi et ignore "+pc(DRILL_PEN)+" % de sa défense (il s’élève dans les airs, fonce à toute vitesse puis tourne sur lui comme une perceuse)"};
 delete u.mv[0].hits;delete u.mv[0].two;
 if(u.mv[2])u.mv[2]={...u.mv[2],nm:LAMENT_NAME,vfx:"lament"};              /* ultime : Chidori Lament (même effet que le Chidori) */
 lg("😈 "+u.n+" atteint le niveau 2 de la marque maudite : toutes ses stats +"+pc(CM2_STATS-1)+" % · sa base devient « "+DRILL_NAME+" »")}

/* le bouton de transformation apparaît selon la phase */
if(typeof av=="function"){const _av=av;
 av=function(u){ensure(u);const a=_av.apply(this,arguments);if(isS(u)){const ph=phase(u);if(ph){setBtn(u,ph);if(!a.includes(4))a.push(4)}}return a}}
/* coups : 20 % de critique (Sharingan), shuriken quand un ennemi esquive, marque maudite sous 40 % de PV */
/* dégâts fixes (bras brisé) : mêmes règles que hit() du jeu pour le bouclier, la Ténacité, la jauge d'ultime et le K.O. */
function fixedHit(a,d,n){hit.ab=0;hit.crit=0;hit.dg=0;let ab=0;
 if(d.shd>0){ab=Math.min(Math.round(d.shd),n);d.shd=Math.max(0,d.shd-ab);n-=ab}
 hit.ab=ab;
 if(n>=d.hp&&has(d,"ten")&&!d.tu){d.tu=1;n=Math.max(0,d.hp-1);B.log.push(`${d.e} ${d.n} résiste (Ténacité) !`)}
 d.hp-=n;dfx(d,n,ab,0);
 if(!(a.ut>0))a.ch+=(n+ab)*(has(a,"cha")?1.5:1);if(!(d.ut>0))d.ch+=(n+ab)*(has(d,"cha")?1.5:1);
 ko(d);ko(a);return n}
/* réaction quand un ennemi esquive : shuriken, puis bras brisé (marque maudite niv. 1), puis Chidori noir (niv. 2) */
function reactMv(s){const base={k:3,t:"p",aoe:0,nodg:1,shu:1,pre:1,so:1,noTwo:1,chn:1,noCl:1};
 if(s.cm2)return{n:BK_NAME,mvx:{...base,nm:BK_NAME,pw:Math.round(BK_PCT*.6),aoe:2,vfx:"bchidori"}};
 if(s.cmk)return{n:ARM_NAME,mvx:{...base,nm:ARM_NAME,pw:Math.round(ARM_BOSS*.6),armb:1,vfx:"armbreak"}};
 return{n:"Shuriken",mvx:{...base,nm:"Shuriken",pw:Math.round(SHU_PCT*.6),vfx:"shuriken"}}}
if(typeof hit=="function"){const _hit=hit;
 hit=function(a,d,mv){
  if(isS(a))ensure(a);if(isS(d))ensure(d);
  if(a&&a.shg&&a.n==NAME&&mv)mv={...mv,crit:Math.min(1,(mv.crit||0)+SHG_CRIT)};
  if(a&&a.n==NAME&&mv&&mv.nodg&&d)d._nd=1;                      /* inesquivable (lu par dgc) */
  let r;
  try{if(mv&&mv.armb&&d&&!d.boss)r=fixedHit(a,d,Math.max(1,Math.round(d.mh*ARM_PCT)));   /* bras brisé : 15 % des PV max (boss : 200 % de l'attaque, calcul normal) */
   else r=_hit.call(this,a,d,mv)}
  finally{if(d)delete d._nd}
  const dg=hit.dg;
  try{
   if(mv&&mv.armb&&d&&d.hp>0&&!d.armB){d.armB=1;perm(d,"atk",ARM_ATK);d.fx="💪 −"+pc(1-ARM_ATK)+" % atk";lg("💪 "+d.n+" a le bras brisé : son attaque baisse de "+pc(1-ARM_ATK)+" %")}
   /* un ennemi de Sasuke esquive une attaque de son équipe (Sasuke ou un allié) : il réagit, 1 fois par tour */
   if(dg&&a&&d&&d.hp>0&&a.side!=d.side&&mv&&!mv.nodg&&!mv.shu){
    const s=(a.side=="p"?B.P:B.E).find(z=>isS(z)&&z.hp>0&&!z.isCl&&z.shT!==B.round);
    if(s){s.shT=B.round;const m=reactMv(s);
     Q({u:s,k:3,t:d,txt:s.n+" : "+d.n+" a esquivé, "+m.n,mvx:m.mvx})}}
   if(isS(d))checkCm(d)}catch(e){console.error("[sasuke-fx] hit",e)}
  return r}}
/* esquive : +20 % (Sharingan) ; les shurikens ne peuvent pas être esquivés */
if(typeof dgc=="function"){const _dgc=dgc;
 dgc=function(d){let v=_dgc.apply(this,arguments);if(d&&d.shg&&d.n==NAME)v+=SHG_DODGE;if(d&&d._nd)return 0;return Math.min(.85,v)}}
/* fin de tour : vérifie aussi le seuil de 40 % (poison, brûlure…) */
if(typeof kzTick=="function"){const _kt=kzTick;
 kzTick=function(){const r=_kt.apply(this,arguments);try{if(B)for(const x of[...B.P,...B.E])checkCm(x)}catch(e){}return r}}
/* un ennemi tué après l'activation de la marque maudite débloque la transformation */
if(typeof ko=="function"){const _ko=ko;
 ko=function(x){const was=x.dead,r=_ko.apply(this,arguments);
  try{if(!was&&x.dead&&B){const k=B.lhA;if(k&&k.n==NAME&&k.side!=x.side&&k.cmk&&k.hp>0&&!x.isCl&&!k.kd){k.kd=1;lg("😈 "+k.n+" a tué un ennemi : la marque maudite niveau 2 est disponible")}}}catch(e){}
  return r}}

/* bouton de transformation (joueur) */
if(typeof btMove=="function"){const _bm=btMove;
 btMove=function(k){const b=B;
  if(k==4&&b&&b.cur&&isS(b.cur)){const ph=phase(b.cur);if(!b.res||b.over||b.busy||!ph)return;sfx("click");act(b.cur,ph);return}
  return _bm.apply(this,arguments)}}
async function act(u,ph){const b=B;b.busy=1;const st=openStage(ph);       /* openStage doit être appelé tout de suite (geste du joueur → plein écran autorisé) */
 try{if(ph=="cm2")doCm2(u);else doShg(u);rb();await (window.SGHUSH||(f=>f()))(()=>scene(u,st,ph));rb()}catch(e){console.error("[sasuke-fx] transformation",e);closeStage(st)}finally{if(B===b)b.busy=0;rb()}}
/* transformation (ennemi / combat automatique) */
if(typeof btAI=="function"){const _ai=btAI;
 btAI=function(u){if(isS(u)){ensure(u);const ph=phase(u);if(ph){if(ph=="cm2")doCm2(u);else doShg(u);const st=openStage(ph);Q({trf:1,fn:()=>(window.SGHUSH||(f=>f()))(()=>scene(u,st,ph))})}}return _ai.apply(this,arguments)}}

/* ---------- 2c) Annonce animée puis vidéo plein écran paysage ---------- */
const cssS=document.createElement("style");
cssS.textContent=`.shg-root{position:fixed;inset:0;z-index:99999;background:#000;overflow:hidden;font-family:system-ui,sans-serif;color:#fff}
.shg-bg{position:absolute;inset:0;opacity:0}
.shg-eye{position:absolute;left:50%;top:50%;width:min(62vmin,360px);height:min(62vmin,360px);margin:calc(min(62vmin,360px)/-2) 0 0 calc(min(62vmin,360px)/-2);opacity:0}
.shg-eye svg{width:100%;height:100%}
.shg-t{position:absolute;left:0;right:0;top:calc(50% + min(36vmin,206px));text-align:center;font-weight:900;font-size:clamp(26px,8vmin,60px);line-height:1;opacity:0;letter-spacing:6px}
.shg-s{position:absolute;left:0;right:0;top:calc(50% + min(36vmin,206px) + clamp(40px,11vmin,78px));text-align:center;font-size:clamp(12px,3.4vmin,20px);color:#ffd0d0;opacity:0;text-shadow:0 0 8px #000}
.shg-f{position:absolute;inset:0;background:#fff;opacity:0}
.shg-m{position:fixed;inset:0;z-index:99998;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;font-family:system-ui,sans-serif;opacity:0}`;
document.head.appendChild(cssS);

const eyeSVG=(id,c0,c1,c2,ink,star)=>`<svg viewBox="-100 -100 200 200"><defs><radialGradient id="${id}"><stop offset="0" stop-color="${c0}"/><stop offset=".6" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient></defs>
<circle r="96" fill="url(#${id})" stroke="${ink}" stroke-width="4"/><circle r="64" fill="none" stroke="${ink}" stroke-width="2.5"/>
<g class="shg-rot">${[0,120,240].map(a=>`<g transform="rotate(${a})"><g transform="translate(0,-64)"><circle r="13" fill="${ink}"/><path d="M-9 -9 C 2 -32 34 -30 42 -6 C 28 -20 10 -18 2 -10 Z" fill="${ink}"/></g></g>`).join("")}</g>
${star?`<path d="M0 -62 L9 -9 L62 0 L9 9 L0 62 L-9 9 L-62 0 L-9 -9 Z" fill="${ink}"/>`:`<circle r="22" fill="${ink}"/>`}</svg>`;

function openStage(ph){
 const root=document.createElement("div");root.className="shg-root";
 const cm=ph=="cm2",st=cm?"Toutes les stats +"+pc(CM2_STATS-1)+" % · Nouvelle apparence":"Stats +"+pc(SHG_STATS-1)+" % · Vitesse +"+pc(SHG_SPD-1)+" % · Critique +"+pc(SHG_CRIT)+" % · Esquive +"+pc(SHG_DODGE)+" %";
 root.innerHTML=`<div class="shg-bg" style="background:radial-gradient(circle at 50% 50%,${cm?"#3a0a5c 0,#12001f 55%":"#5a0008 0,#1a0004 55%"},#000 100%)"></div>
<div class="shg-eye" style="filter:drop-shadow(0 0 22px ${cm?"#9a3cff":"#f00"}) drop-shadow(0 0 50px ${cm?"#5a1aa0":"#a00"})">${cm?`<img class="shg-logo" src="assets/images/cursed-mark-logo.png" alt="" style="width:100%;height:100%;object-fit:contain;transform:scale(1.8)">`:eyeSVG("shgR","#ff5a44","#d00f14","#6a0008","#0b0002",0)}</div>
<div class="shg-t" style="color:${cm?"#c27bff":"#ff2a2a"};text-shadow:0 0 12px ${cm?"#8a2be2":"#f00"},0 0 30px ${cm?"#4a0a80":"#a00"}">${cm?"MARQUE MAUDITE":"SHARINGAN"}</div><div class="shg-s">${st}</div><div class="shg-f"></div>`;
 document.body.appendChild(root);
 try{const r=root.requestFullscreen&&root.requestFullscreen({navigationUI:"hide"});
  if(r&&r.then)r.then(()=>{try{const o=screen.orientation;if(o&&o.lock)o.lock("landscape").catch(()=>{})}catch(e){}}).catch(()=>{})}catch(e){}
 return root}
function closeStage(root){
 try{if(document.fullscreenElement&&document.exitFullscreen)document.exitFullscreen().catch(()=>{})}catch(e){}
 try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}
 try{root.remove()}catch(e){}}

async function scene(u,root,ph){
 const cm=ph=="cm2",q=s=>root.querySelector(s),bg=q(".shg-bg"),eye=q(".shg-eye"),rot=q(".shg-rot"),tx=q(".shg-t"),sb=q(".shg-s"),fl=q(".shg-f");
 try{tone(58,0,.25,"sine",.28,38);tone(58,.38,.25,"sine",.28,38);tone(58,.76,.25,"sine",.3,38);tone(cm?120:180,0,1.1,"sawtooth",.035,cm?900:1500);noise(.05,1,.07);
  noise(1.05,.6,.3);tone(cm?500:900,1.05,.5,"sine",.08,120);tone(70,1.05,.9,"square",.14,30)}catch(e){}
 bg.animate([{opacity:0},{opacity:1}],{duration:400,fill:"forwards"});
 eye.animate([{transform:"scale(.15) rotate(-220deg)",opacity:0},{transform:"scale(1) rotate(0deg)",opacity:1,offset:.55},{transform:"scale(1.07) rotate(0deg)",opacity:1}],{duration:1150,easing:"cubic-bezier(.2,.8,.2,1)",fill:"forwards"});
 if(rot){rot.style.transformOrigin="0 0";rot.animate([{transform:"rotate(0deg)"},{transform:"rotate(900deg)"}],{duration:2000,easing:"cubic-bezier(.15,.7,.3,1)",fill:"forwards"})}
 const lgo=q(".shg-logo");if(lgo)lgo.animate([{transform:"scale(1.8) rotate(0deg)"},{transform:"scale(1.8) rotate(-540deg)"}],{duration:2600,easing:"cubic-bezier(.15,.7,.3,1)",fill:"forwards"});
 await wait(900);
 tx.animate([{opacity:0,letterSpacing:"34px"},{opacity:1,letterSpacing:"6px"}],{duration:600,easing:"ease-out",fill:"forwards"});
 sb.animate([{opacity:0},{opacity:1}],{duration:600,delay:250,fill:"forwards"});
 fl.animate([{opacity:0},{opacity:.85,offset:.15},{opacity:0}],{duration:450,delay:150});
 await wait(1300);
 await new Promise(r=>{bg.animate([{opacity:1,background:"#000"},{opacity:1,background:"#000"}],{duration:300,fill:"forwards"});for(const e of[eye,tx,sb])e.animate([{opacity:1},{opacity:0}],{duration:300,fill:"forwards"});setTimeout(r,320)});
 await playVideo(root,cm?V_CM2:V_SHG);
 await new Promise(r=>{root.animate([{opacity:1},{opacity:0}],{duration:350,fill:"forwards"});setTimeout(r,360)});
 closeStage(root)}

function playVideo(root,src){return new Promise(res=>{
 root.innerHTML="";
 const box=document.createElement("div"),vd=document.createElement("video");
 vd.src=src;vd.playsInline=true;vd.setAttribute("playsinline","");vd.preload="auto";
 vd.style.cssText="width:100%;height:100%;object-fit:contain;background:#000;display:block";
 box.appendChild(vd);root.appendChild(box);
 /* format paysage : si l'écran est en portrait, on tourne la vidéo de 90° pour qu'elle remplisse l'écran */
 const fit=()=>{const w=innerWidth,h=innerHeight;
  box.style.cssText=h>w?`position:absolute;top:0;left:${w}px;width:${h}px;height:${w}px;transform-origin:0 0;transform:rotate(90deg)`:"position:absolute;inset:0"};
 fit();addEventListener("resize",fit);
 let end=false;const finish=()=>{if(end)return;end=true;removeEventListener("resize",fit);try{vd.pause()}catch(e){}res()};
 vd.onended=finish;vd.onerror=finish;root.onclick=finish;                  /* toucher l'écran passe la vidéo */
 const p=vd.play();if(p&&p.catch)p.catch(()=>{vd.muted=true;const r=vd.play();if(r&&r.catch)r.catch(finish)});
 setTimeout(finish,15000)})}

/* petite annonce quand la marque maudite s'active (passif sous 40 % de PV) */
async function cmFx(u){try{rb();
 const o=document.createElement("div");o.className="shg-m";
 o.style.background="radial-gradient(circle,rgba(110,30,190,.35) 0,rgba(20,0,40,.75) 75%)";
 o.innerHTML=`<div style="font-weight:900;font-size:clamp(26px,8vmin,60px);letter-spacing:5px;color:#c27bff;text-shadow:0 0 12px #8a2be2,0 0 30px #4a0a80">MARQUE MAUDITE</div><div style="margin-top:10px;font-size:clamp(12px,3.4vmin,20px);color:#e8d0ff;text-shadow:0 0 8px #000">Toutes les stats +${pc(CM_STATS-1)} %</div>`;
 document.body.appendChild(o);
 try{tone(80,0,.6,"sawtooth",.1,40);noise(0,.5,.25);tone(300,0,.5,"sine",.06,900)}catch(e){}
 o.animate([{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.7},{opacity:0}],{duration:1300,fill:"forwards"});
 await wait(1300);o.remove()}catch(e){console.error("[sasuke-fx] cmFx",e)}}

/* ---------- 3) Animation ---------- */
const css=document.createElement("style");
css.textContent=`.ktn{position:fixed;inset:0;z-index:75;pointer-events:none;overflow:hidden}
.ktn canvas{position:absolute;inset:0;width:100%;height:100%}`;
document.head.appendChild(css);

const T={S:.9,I:1.4,F:1.4,R1:2.8,END:5.4};

NV.katon=async function(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const W=innerWidth,H=innerHeight,TAU=Math.PI*2,R=(x,y)=>x+Math.random()*(y-x);
 const lo=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches),N=n=>Math.max(1,Math.round(n*(lo?.5:W<600?.7:1)));
 const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-Math.pow(1-clamp(x),3),sm=x=>{x=clamp(x);return x*x*(3-2*x)};
 const mn=Math.min(W,H),SC=Math.max(.6,Math.min(1.35,mn/640)),Rm=Math.hypot(W,H)*.8;

 /* ---------- cibles (2 maximum) : chaque boule de feu part de la bouche et finit sur sa cible ---------- */
 const tg=ts.slice(0,2).map((el,i)=>{const q=ctr(el);
  return{el,w:q.w,h:q.h,x:Math.min(W-30,Math.max(30,q.x)),y:Math.min(H*.88,Math.max(H*.12,q.y)),i,st:T.F+i*.12,b:0}});
 const dx0=tg[0].x-A.x,dy0=tg[0].y-A.y,dist0=Math.hypot(dx0,dy0)||1,ux=dx0/dist0,uy=dy0/dist0,sgn=Math.sign(dx0)||1;
 for(const q of tg){const d=Math.hypot(q.x-A.x,q.y-A.y);q.TH=q.st+Math.min(.8,Math.max(.4,d/(Math.max(W,H)*1.1)))}
 const TH0=tg[0].TH;

 /* ---------- calque ---------- */
 const root=document.createElement("div");root.className="ktn";
 const cv=document.createElement("canvas"),dpr=Math.min(window.devicePixelRatio||1,W<600?1.5:2);cv.width=W*dpr;cv.height=H*dpr;
 root.appendChild(cv);document.body.appendChild(root);
 const g=cv.getContext("2d");g.setTransform(dpr,0,0,dpr,0,0);
 const sprite=(c0,c1)=>{const s=document.createElement("canvas");s.width=s.height=64;const x=s.getContext("2d"),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,c0);gr.addColorStop(.3,c1);gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(0,0,64,64);return s};
 const FW=sprite("#ffffff","rgba(255,246,190,.8)"),FY=sprite("#fff0a0","rgba(255,200,40,.75)"),FO=sprite("#ffc060","rgba(255,110,10,.7)"),FR=sprite("#ff7040","rgba(190,25,5,.6)"),SMK=sprite("rgba(48,42,42,.9)","rgba(34,30,30,.65)");
 const dot=(s,x,y,r,al)=>{if(al<=.003||r<=0)return;g.globalAlpha=Math.min(1,al);g.drawImage(s,x-r,y-r,r*2,r*2)};

 /* ---------- particules : flammes, braises, fumée (les âges négatifs = pas encore nés) ---------- */
 let tn=0;const fl=[],em=[],sk=[];
 const add=(arr,x,y,vx,vy,l,s,d)=>{if(arr.length<(arr===sk?160:1100))arr.push({x,y,vx,vy,l,s,t0:tn+(d||0),r:R(0,TAU)})};
 function step(arr,dt,ay,drag,grow){for(let i=arr.length-1;i>=0;i--){const p=arr[i],age=tn-p.t0;if(age>p.l){arr.splice(i,1);continue}if(age<0)continue;
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=ay*dt;p.vx*=1-drag*dt;p.vy*=1-drag*dt*.5}}

 /* ---------- la boule de feu : contour irrégulier animé, cœur jaune presque blanc, langues de flammes ---------- */
 function fireball(x,y,r,tt,al){
  if(al<=.01||r<2)return;
  dot(FR,x,y,r*3.4,.5*al);dot(FO,x,y,r*2.3,.7*al);
  g.save();g.beginPath();
  for(let i=0;i<=40;i++){const an=i/40*TAU,rad=r*(1+.16*Math.sin(an*3+tt*13)+.10*Math.sin(an*5-tt*19)+.06*Math.sin(an*9+tt*27));
   const px=x+Math.cos(an)*rad,py=y+Math.sin(an)*rad;if(i)g.lineTo(px,py);else g.moveTo(px,py)}
  g.closePath();
  const gr=g.createRadialGradient(x,y,0,x,y,r*1.15);
  gr.addColorStop(0,"rgba(255,252,215,1)");gr.addColorStop(.3,"rgba(255,225,90,.97)");gr.addColorStop(.62,"rgba(255,120,25,.93)");gr.addColorStop(1,"rgba(200,30,10,.85)");
  g.globalAlpha=al;g.fillStyle=gr;g.fill();g.clip();
  g.globalCompositeOperation="lighter";g.lineCap="round";
  for(let j=0;j<12;j++){const d=j%2?-1:1,an=j*TAU/12+tt*2.2*d,w=.5+.5*Math.sin(tt*9+j*1.7),r0=r*.12,r1=r*(.7+.4*w);
   const x0=x+Math.cos(an)*r0,y0=y+Math.sin(an)*r0,x1=x+Math.cos(an+.7*d)*r1,y1=y+Math.sin(an+.7*d)*r1,xc=x+Math.cos(an+.35*d)*r1*.6,yc=y+Math.sin(an+.35*d)*r1*.6;
   g.globalAlpha=al*.7;g.lineWidth=Math.max(1,r*(.10+.06*w));g.strokeStyle=j%3?"rgba(255,200,60,.9)":"rgba(255,245,190,.95)";
   g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo(xc,yc,x1,y1);g.stroke()}
  g.restore();
  dot(FY,x,y,r*1.15,.8*al);dot(FW,x,y,r*.7,.95*al)}

 /* ---------- mouvements de la carte : tremblement, inspiration, recul, crachat ---------- */
 function pose(t){
  let x=0,y=0,rot=0,sc=1;
  if(t<T.S){const q=sm(t/T.S);x=Math.sin(t*70)*1.6*q;y=Math.cos(t*61)*1.2*q;rot=sgn*2*q}
  else if(t<T.I){const q=sm((t-T.S)/(T.I-T.S));x=-ux*8*q;y=-uy*8*q;rot=sgn*(2-4*q);sc=1+.05*q}
  else if(t<T.I+.3){const q=sm((t-T.I)/.3);x=-ux*8+ux*30*q;y=-uy*8+uy*30*q;rot=sgn*(-2+5*q);sc=1.05+.02*q}
  else if(t<T.R1){const q=sm((t-T.I-.3)/(T.R1-T.I-.3));x=ux*30*(1-q);y=uy*30*(1-q);rot=sgn*3*(1-q);sc=1.07-.07*q}
  return `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(3)})`}
 const kf=[];for(let t=0;t<=T.R1+.001;t+=.04)kf.push({transform:pose(t),offset:Math.min(1,t/T.R1)});kf[kf.length-1].offset=1;
 const fk=[{filter:"none",offset:0},{filter:"brightness(1.1) drop-shadow(0 0 8px #ff7a1a)",offset:T.S/T.R1},{filter:"brightness(1.35) drop-shadow(0 0 18px #ffb040)",offset:T.F/T.R1},
  {filter:"brightness(1.2) drop-shadow(0 0 12px #ff7a1a)",offset:(T.F+.5)/T.R1},{filter:"none",offset:1}];
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 const mvA=a.animate(kf,{duration:T.R1*1000,easing:"linear",fill:"forwards"});
 const fxA=a.animate(fk,{duration:T.R1*1000,easing:"linear"});

 /* ---------- explosion d'une cible : flammes projetées, braises, fumée ---------- */
 function burst(q){const sc=q.i?.8:1,n=N(80*sc);
  for(let i=0;i<n;i++){const an=R(0,TAU),sp=R(120,560)*SC*sc;add(fl,q.x+R(-.3,.3)*q.w,q.y+R(-.3,.3)*q.h,Math.cos(an)*sp,Math.sin(an)*sp,R(.5,1.15),R(16,38)*SC*sc)}
  for(let i=0;i<N(70*sc);i++){const an=R(0,TAU),sp=R(80,420)*SC;add(em,q.x,q.y,Math.cos(an)*sp,Math.sin(an)*sp-60,R(1,2.4),R(2,4.5))}
  for(let i=0;i<N(26*sc);i++)add(sk,q.x+R(-.5,.5)*q.w,q.y+R(-.4,.3)*q.h,R(-25,25),-R(10,45),R(2,3.3),R(46,95)*SC*sc,R(.1,.6))}

 /* ---------- boucle ---------- */
 let last={x:A.x,y:A.y,w:A.w,h:A.h},lastNow=performance.now();const t0=lastNow;
 const done=new Promise(res=>{
  function frame(now){
   const t=(now-t0)/1000,dt=Math.min(.05,(now-lastNow)/1000);lastNow=now;tn=t;
   if(t>T.END||!root.isConnected){res();return}
   if(a.isConnected){const c0=ctr(a);if(c0.w)last=c0}
   const c=last,endF=1-sm((t-(T.END-.9))/.9),
    mouth={x:c.x+sgn*c.w*.28,y:c.y-c.h*.08},hands={x:c.x+sgn*c.w*.12,y:c.y+c.h*.14};
   g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);g.globalCompositeOperation="source-over";g.globalAlpha=1;

   /* fond sombre chaud (la carte de Sasuke reste lumineuse) */
   const dimA=sm(t/.5)*(1-sm((t-TH0)/.5))*.55;
   if(dimA>.01){g.save();g.beginPath();g.rect(0,0,W,H);g.rect(c.x-c.w/2-2,c.y-c.h/2-2,c.w+4,c.h+4);g.clip("evenodd");
    const rg=g.createRadialGradient(c.x,c.y,c.w*.6,c.x,c.y,Math.max(W,H)*.8);rg.addColorStop(0,"rgba(30,6,0,.15)");rg.addColorStop(.4,"rgba(30,6,0,.5)");rg.addColorStop(1,"rgba(14,2,0,.88)");
    g.globalAlpha=dimA;g.fillStyle=rg;g.fillRect(0,0,W,H);g.restore()}

   /* mise à jour des particules, puis fumée (dessinée derrière les flammes) */
   step(fl,dt,-70,.6);step(em,dt,150,.35);step(sk,dt,-12,.5);
   for(const p of sk){const age=t-p.t0;if(age<0)continue;const q=age/p.l;dot(SMK,p.x,p.y,p.s*(.6+1.2*q),Math.sin(Math.min(1,q)*Math.PI)*.55*endF)}
   g.globalCompositeOperation="lighter";

   /* signes de mains : éclats de feu qui clignotent, puis lueur dans la bouche */
   if(t<T.I+.2){
    const sI=sm(t/.2)*(1-sm((t-T.S)/.2));
    for(let i=0;i<8;i++){const ph=(t*7+i*.37)%1;dot(i%2?FO:FY,hands.x+Math.sin(i*2.1+t*11)*c.w*.12,hands.y+Math.cos(i*1.7+t*9)*c.h*.06,(6+10*(1-ph))*SC,sI*(1-ph)*.8)}
    const mI=sm((t-T.S)/(T.I-T.S))*(1-sm((t-T.I-.12)/.1));
    if(mI>.01){const pl=1+.15*Math.sin(t*40);dot(FR,mouth.x,mouth.y,(16+34*mI)*SC*pl,.6*mI);dot(FO,mouth.x,mouth.y,(10+22*mI)*SC*pl,.85*mI);dot(FW,mouth.x,mouth.y,(5+10*mI)*SC,.95*mI)}}

   /* torrent de feu : jet depuis la bouche + sphère irrégulière qui grossit jusqu'à la cible */
   for(const q of tg){
    const dur=q.TH-q.st,p=(t-q.st)/dur;
    if(p>=0&&p<1){
     const e=Math.pow(p,1.35),sc=q.i?.78:1,Rb=Math.max(24,Math.min(62*SC,c.w*.5))*sc,rb=Rb*(.35+.65*Math.min(1,p*2.2));
     const bx=mouth.x+(q.x-mouth.x)*e,by=mouth.y+(q.y-mouth.y)*e,L=Math.hypot(bx-mouth.x,by-mouth.y)||1,dx=(bx-mouth.x)/L,dy=(by-mouth.y)/L;
     /* jet continu entre la bouche et la boule */
     g.lineCap="round";
     for(const[w,col,al] of [[1.7,"rgba(255,70,10,",.34],[1.0,"rgba(255,170,40,",.5],[.4,"rgba(255,245,200,",.7]]){
      g.globalAlpha=Math.min(1,al*(1-sm((p-.85)/.15)));g.lineWidth=rb*w;g.strokeStyle=col+"1)";g.beginPath();g.moveTo(mouth.x,mouth.y);g.lineTo(bx,by);g.stroke()}
     /* flammes qui s'échappent de la sphère et de la traînée */
     const n=Math.max(1,Math.round(N(9)*dt*60));
     for(let k=0;k<n;k++){const f=R(0,1),px=bx-dx*L*f*.85+R(-.8,.8)*rb*.7,py=by-dy*L*f*.85+R(-.8,.8)*rb*.7;
      add(fl,px,py,-dx*R(30,170)+R(-60,60),-dy*R(30,170)+R(-60,60)-20,R(.4,.95),R(.5,1)*rb*R(.5,1.1));
      if(Math.random()<.35)add(em,px,py,R(-90,90)-dx*60,R(-90,90)-dy*60,R(.6,1.4),R(1.5,3.2))}
     fireball(bx,by,rb,t+q.i*.7,1)}}

   /* flammes puis braises (additif) */
   for(const p of fl){const age=t-p.t0;if(age<0)continue;const q=age/p.l,s=p.s*(1-.5*q),sp=q<.2?FW:q<.5?FY:q<.78?FO:FR;
    dot(sp,p.x,p.y,s*1.7,Math.pow(1-q,.7)*.85*endF);if(q<.45)dot(FO,p.x,p.y,s*2.4,(.45-q)*.5*endF)}
   for(const p of em){const age=t-p.t0;if(age<0)continue;const q=age/p.l,fl2=.6+.4*Math.sin(age*30+p.r);dot(q<.5?FY:FO,p.x,p.y,p.s*SC*1.5,(1-q)*fl2*.95*endF)}

   /* ---- IMPACTS ---- */
   for(const q of tg){const k=t-q.TH;if(k<0)continue;
    if(!q.b){q.b=1;burst(q)}
    const sc=q.i?.8:1,A0=k<.12?1:1-sm((k-.12)/.9);
    if(A0>0){const rad=Math.max(8,Rm*.34*sc*ease(k/.35)),rg=g.createRadialGradient(q.x,q.y,0,q.x,q.y,rad);
     rg.addColorStop(0,`rgba(255,252,220,${A0})`);rg.addColorStop(.28,`rgba(255,225,100,${A0*.95})`);rg.addColorStop(.6,`rgba(255,110,25,${A0*.65})`);rg.addColorStop(.88,`rgba(190,30,10,${A0*.3})`);rg.addColorStop(1,"rgba(120,10,0,0)");
     g.globalAlpha=1;g.fillStyle=rg;g.beginPath();g.arc(q.x,q.y,rad,0,TAU);g.fill();
     dot(FW,q.x,q.y,Math.max(q.w,q.h)*1.5*(1+k),A0*.8)}
    const fa=k<.05?k/.05:1-sm((k-.05)/.35);if(fa>0){g.globalAlpha=fa*(q.i?.25:.5);g.fillStyle="#ffc680";g.fillRect(0,0,W,H)}
    /* onde de choc circulaire orange et rouge */
    for(let i=0;i<3;i++){const s=(k-i*.08)/.9;if(s<=0||s>=1)continue;g.globalAlpha=(1-s)*.9;g.lineWidth=(22-i*5)*(1-s)*SC+2;g.strokeStyle=i%2?"#ff4a1a":"#ffa43a";g.beginPath();g.arc(q.x,q.y,Rm*.5*sc*ease(s),0,TAU);g.stroke()}}

   g.globalAlpha=1;g.globalCompositeOperation="source-over";
   requestAnimationFrame(frame)}
  requestAnimationFrame(frame)});

 /* ---------- sons : signes de mains, inspiration, souffle de feu, impact ---------- */
 for(let i=0;i<8;i++)noise(.1+i*.1,.04,.08);
 noise(T.S,T.I-T.S,.14);tone(140,T.S,T.I-T.S,"sawtooth",.04,520);
 sfxSwing();noise(T.F,.9,.34);tone(210,T.F,.8,"sawtooth",.1,70);
 for(let i=0;i<N(36);i++)noise(T.F+R(0,TH0-T.F+.3),R(.03,.08),.05+.05*Math.random());
 for(const q of tg){noise(q.TH,1.0,.5);noise(q.TH+.05,.6,.25);tone(100,q.TH,.9,"square",.2,30);tone(62,q.TH,1.4,"sine",.25,22)}
 for(let i=0;i<10;i++)noise(TH0+.3+i*.15,.06,.05);

 /* ---------- cibles touchées et fin ---------- */
 for(const q of tg)setTimeout(()=>{try{
  if(!lo){nShake(q.el);if(!q.i)nShake(a)}
  q.el.animate([{filter:"brightness(3) saturate(1.3) sepia(.6) drop-shadow(0 0 22px #ff8a2a)"},{filter:"brightness(1.5) drop-shadow(0 0 10px #ff5a1a)",offset:.35},{filter:"none"}],{duration:900});
  q.el.animate([{transform:"none"},{transform:`translate(${(ux*14).toFixed(1)}px,${(uy*14).toFixed(1)}px)`,offset:.2},{transform:"none"}],{duration:500})}catch(e){}},q.TH*1000);
 try{await done}catch(e){console.error("[katon-fx]",e)}
 finally{try{mvA.cancel();fxA.cancel()}catch(e){}root.remove();a.style.zIndex=prevZ}
};

/* =====================================================================
   4) Animations de Sasuke : Shuriken (quand un ennemi esquive) et La danse du lion (base en Sharingan)
   ===================================================================== */
let SPR=null;
function sprites(){if(SPR)return SPR;const sp=(c0,c1)=>{const s=document.createElement("canvas");s.width=s.height=64;const x=s.getContext("2d"),gr=x.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,c0);gr.addColorStop(.3,c1);gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(0,0,64,64);return s};
 SPR={W:sp("#ffffff","rgba(220,235,255,.7)"),R:sp("#ffd8c8","rgba(255,70,50,.7)"),B:sp("#e8f6ff","rgba(60,140,255,.7)"),V:sp("#f3e6ff","rgba(150,70,255,.7)"),G:sp("#ffffff","rgba(205,205,210,.7)"),Y:sp("#fff6cc","rgba(255,210,90,.7)")};return SPR}
function layer(cls){const W=innerWidth,H=innerHeight,dpr=Math.min(window.devicePixelRatio||1,W<600?1.5:2),root=document.createElement("div");root.className=cls;
 root.style.cssText="position:fixed;inset:0;z-index:75;pointer-events:none;overflow:hidden";
 const cv=document.createElement("canvas");cv.width=W*dpr;cv.height=H*dpr;cv.style.cssText="position:absolute;inset:0;width:100%;height:100%";root.appendChild(cv);document.body.appendChild(root);
 const g=cv.getContext("2d");g.setTransform(dpr,0,0,dpr,0,0);
 const dot=(s,x,y,r,al)=>{if(al<=.003||r<=0)return;g.globalAlpha=Math.min(1,al);g.drawImage(s,x-r,y-r,r*2,r*2)};
 return{root,g,W,H,dpr,SC:Math.max(.6,Math.min(1.35,Math.min(W,H)/640)),dot,S:sprites()}}
function line(g,x1,y1,x2,y2,w,col,al){g.globalAlpha=Math.max(0,Math.min(1,al));g.lineWidth=Math.max(.5,w);g.strokeStyle=col;g.lineCap="round";g.beginPath();g.moveTo(x1,y1);g.lineTo(x2,y2);g.stroke()}
function star(g,dot,S,x,y,s,al,rot){if(al<=.01)return;dot(S.W,x,y,s*1.6,al*.5);g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=Math.min(1,al);g.fillStyle="#fff";g.beginPath();
 g.moveTo(0,-s);g.lineTo(s*.16,-s*.16);g.lineTo(s,0);g.lineTo(s*.16,s*.16);g.lineTo(0,s);g.lineTo(-s*.16,s*.16);g.lineTo(-s,0);g.lineTo(-s*.16,-s*.16);g.closePath();g.fill();g.restore()}
const lowMotion=()=>!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);

/* ---------- Shuriken : planche de manga (illustration fournie) puis le shuriken vole jusqu'à la cible ---------- */
NV.shuriken=async function(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const{root,g,W,H,SC,dot,S}=layer("sas-shu"),lo=lowMotion(),T0=ctr(ts[0]),Tg={x:T0.x,y:T0.y};
 const sgn=Math.sign(Tg.x-A.x)||1,dist=Math.hypot(Tg.x-A.x,Tg.y-A.y)||1,ux=(Tg.x-A.x)/dist,uy=(Tg.y-A.y)/dist;
 const TP={F0:.5,F1:1.1,END:2.2},hs={x:A.x+sgn*A.w*.3,y:A.y},r=Math.max(20,Math.min(46*SC,A.w*.36));
 /* planche de manga : l'illustration (Sasuke qui lance le shuriken) glisse depuis son côté sur un fond blanc rayé */
 let panel=null;
 if(shuImg.complete&&shuImg.naturalWidth>0){panel=document.createElement("div");panel.style.cssText="position:fixed;inset:0;z-index:77;pointer-events:none;background:#fff;overflow:hidden";
  panel.innerHTML=`<div style="position:absolute;inset:0;background:repeating-conic-gradient(from 0deg at ${sgn>0?30:70}% 42%,#000 0 .5deg,#fff .5deg 4.5deg);opacity:.2"></div><img src="${IMG_SHU}" alt="" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain;object-position:left center;transform:scaleX(${sgn})">`;
  document.body.appendChild(panel);
  panel.animate([{transform:`translateX(${-sgn*100}%)`,opacity:1,offset:0},{transform:"none",opacity:1,offset:.38},{transform:"none",opacity:1,offset:.78},{transform:"none",opacity:0,offset:1}],{duration:580,easing:"ease-out",fill:"forwards"})}
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 const mvA=a.animate([{transform:"none",offset:0},{transform:`translate(${-ux*10}px,${-uy*10}px) rotate(${-sgn*4}deg)`,offset:.35},{transform:`translate(${ux*16}px,${uy*16}px) rotate(${sgn*7}deg)`,offset:.5},{transform:"none",offset:1}],{duration:1100,easing:"ease-in-out"});

 function drawShu(x,y,rr,rot){g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=1;
  g.beginPath();for(let i=0;i<4;i++){const an=i*Math.PI/2;g.lineTo(Math.cos(an)*rr,Math.sin(an)*rr);g.lineTo(Math.cos(an+Math.PI/4)*rr*.34,Math.sin(an+Math.PI/4)*rr*.34)}
  g.closePath();g.moveTo(rr*.2,0);g.arc(0,0,rr*.2,0,TAU,true);
  const gr=g.createLinearGradient(-rr,-rr,rr,rr);gr.addColorStop(0,"#e8ecf2");gr.addColorStop(.5,"#8a919c");gr.addColorStop(1,"#3c424c");
  g.fillStyle=gr;g.fill("evenodd");g.lineWidth=Math.max(1.2,rr*.07);g.strokeStyle="#10163f";g.lineJoin="round";g.stroke();
  g.lineWidth=Math.max(1,rr*.04);g.strokeStyle="rgba(70,90,255,.9)";g.beginPath();for(let i=0;i<4;i++){const an=i*Math.PI/2;g.moveTo(Math.cos(an)*rr*.9,Math.sin(an)*rr*.9);g.lineTo(Math.cos(an+Math.PI/4)*rr*.4,Math.sin(an+Math.PI/4)*rr*.4)}g.stroke();g.restore()}
 const sparks=Array.from({length:lo?16:32},()=>({a:R(0,TAU),v:R(.2,1),s:R(4,11),r:R(0,TAU)})),hist=[];
 const t0=performance.now();
 const done=new Promise(res=>{function frame(now){const t=(now-t0)/1000;
  if(t>TP.END||!root.isConnected){res();return}
  g.clearRect(0,0,W,H);g.globalCompositeOperation="source-over";g.globalAlpha=1;
  const q=(t-TP.F0)/(TP.F1-TP.F0),k=t-TP.F1;
  const dimA=sm(t/.3)*(1-sm((t-TP.F1)/.4))*.35;if(dimA>.01){g.globalAlpha=dimA;g.fillStyle="#020614";g.fillRect(0,0,W,H)}
  if(q>=0&&q<1){const e=Math.pow(q,1.15),x=hs.x+(Tg.x-hs.x)*e,y=hs.y+(Tg.y-hs.y)*e;hist.push({x,y,t});
   while(hist.length&&t-hist[0].t>.22)hist.shift();
   g.globalCompositeOperation="lighter";
   for(let i=1;i<hist.length;i++){const p=hist[i-1],c=hist[i],ag=Math.max(0,1-(t-c.t)/.22);line(g,p.x,p.y,c.x,c.y,r*.7*ag,"rgba(70,140,255,1)",ag*.5);line(g,p.x,p.y,c.x,c.y,r*.22*ag,"#fff",ag*.9)}
   dot(S.B,x,y,r*2.4,.45);g.globalCompositeOperation="source-over";
   for(let i=3;i>=1;i--)if(hist.length>i*3){const h=hist[hist.length-1-i*3];g.globalAlpha=.18;drawShu(h.x,h.y,r*(1-i*.05),t*38*sgn-i*.4)}
   drawShu(x,y,r,t*38*sgn)}
  g.globalCompositeOperation="lighter";
  if(k>=0){const A0=k<.1?1:1-sm((k-.1)/.5);
   dot(S.W,Tg.x,Tg.y,Math.max(T0.w,T0.h)*(.6+k*1.2),A0*.9);dot(S.B,Tg.x,Tg.y,Math.max(T0.w,T0.h)*(1+k*1.6),A0*.5);
   const sl=Math.max(T0.w,T0.h)*1.5*ease(k/.15),fa=Math.max(0,1-k/.45);
   for(const[an,col,w]of[[-.7,"#fff",11],[.7,"#fff",11],[-.7,"rgba(80,150,255,1)",20],[.7,"rgba(80,150,255,1)",20]]){const dx=Math.cos(an)*sl/2,dy=Math.sin(an)*sl/2;line(g,Tg.x-dx,Tg.y-dy,Tg.x+dx,Tg.y+dy,w*fa*SC,col,fa)}
   const rq=k/.6;if(rq<1){g.globalAlpha=1-rq;g.lineWidth=14*(1-rq)*SC+2;g.strokeStyle="#9fd0ff";g.beginPath();g.arc(Tg.x,Tg.y,T0.w*2.2*ease(rq),0,TAU);g.stroke()}
   if(k<1)for(const s of sparks){const e=ease(k/1),d=s.v*Math.max(T0.w,T0.h)*1.6*e;star(g,dot,S,Tg.x+Math.cos(s.a)*d,Tg.y+Math.sin(s.a)*d,s.s*SC*(1-e*.4),(1-k)*.9,s.r+k*4)}}
  g.globalAlpha=1;g.globalCompositeOperation="source-over";requestAnimationFrame(frame)}requestAnimationFrame(frame)});
 try{noise(.1,.4,.18);tone(900,.15,.3,"sawtooth",.05,200);noise(TP.F0,.6,.2);tone(1400,TP.F0,.55,"triangle",.05,500);
  tone(2600,TP.F1,.25,"triangle",.12,1200);tone(180,TP.F1,.25,"square",.18,60);noise(TP.F1,.25,.35)}catch(e){}
 setTimeout(()=>{try{if(!lo)nShake(ts[0]);
  ts[0].animate([{filter:"brightness(3) saturate(.4) drop-shadow(0 0 16px #8fc0ff)"},{filter:"brightness(1.4)",offset:.4},{filter:"none"}],{duration:700});
  ts[0].animate([{transform:"none"},{transform:`translate(${(ux*12).toFixed(1)}px,${(uy*12).toFixed(1)}px)`,offset:.2},{transform:"none"}],{duration:450})}catch(e){}},TP.F1*1000);
 try{await done}catch(e){console.error("[sasuke-fx] shuriken",e)}
 finally{try{mvA.cancel()}catch(e){}if(panel)panel.remove();root.remove();a.style.zIndex=prevZ}};

/* ---------- La danse du lion : uppercut, saut, 5 coups dans les airs, coup final qui écrase la cible au sol ---------- */
NV.lion=async function(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const el=ts[0],{root,g,W,H,SC,dot,S}=layer("sas-lion"),lo=lowMotion(),T0=ctr(el),Tg={x:T0.x,y:T0.y};
 const sgn=Math.sign(Tg.x-A.x)||1,up=Math.min(H*.3,Math.max(110,T0.h*1.1)),GY=Tg.y+T0.h*.5,TL=2.7,END=3.2;
 const P1={x:Tg.x-sgn*T0.w*.8-A.x,y:Tg.y+T0.h*.08-A.y},P2={x:P1.x+sgn*T0.w*.1,y:P1.y-up},HT=[1.05,1.2,1.35,1.5,1.62];
 const kfA=[],kfT=[],ka=(t,x,y,rt,e)=>kfA.push({offset:t/TL,transform:`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rt}deg)`,easing:e||"ease-in-out"}),
  kt=(t,x,y,rt,e)=>kfT.push({offset:t/TL,transform:`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${rt}deg)`,easing:e||"ease-in-out"});
 ka(0,0,0,0);ka(.45,P1.x,P1.y,sgn*8);ka(.55,P1.x+sgn*18,P1.y,sgn*14);ka(.75,(P1.x+P2.x)/2-sgn*20,(P1.y+P2.y)/2-26,-sgn*4);ka(.95,P2.x,P2.y,-sgn*10);
 HT.forEach((t,i)=>ka(t,P2.x+sgn*(i%2?-8:12),P2.y+(i%2?6:-6),sgn*(i%2?-16:18)));
 ka(1.78,P2.x+sgn*8,P2.y-6,sgn*30);ka(2.1,P1.x,P1.y,0);ka(TL,0,0,0);
 kt(0,0,0,0);kt(.55,0,0,0,"ease-out");kt(.95,0,-up,sgn*20);
 HT.forEach((t,i)=>kt(t,(i%2?-8:8),-up+(i%2?5:-5),sgn*(i%2?8:16)));
 kt(1.75,0,-up,sgn*12);kt(1.95,0,10,-sgn*6,"ease-in");kt(2.1,0,-14,0);kt(2.3,0,0,0);kt(TL,0,0,0);
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 const mvA=a.animate(kfA,{duration:TL*1000,easing:"linear",fill:"forwards"}),mvT=el.animate(kfT,{duration:TL*1000,easing:"linear",fill:"forwards"});
 const dust=Array.from({length:lo?14:30},()=>({d:Math.random()<.5?-1:1,v:R(80,330),u:R(20,120),s:R(10,30)}));
 const cracks=Array.from({length:7},(_,i)=>({a:Math.PI+ (i/6)*Math.PI+R(-.12,.12),l:R(.7,1.5)}));
 const t0=performance.now();
 const done=new Promise(res=>{function frame(now){const t=(now-t0)/1000;
  if(t>END||!root.isConnected){res();return}
  g.clearRect(0,0,W,H);g.globalCompositeOperation="source-over";g.globalAlpha=1;
  const dimA=sm(t/.3)*(1-sm((t-2.1)/.5))*.4;if(dimA>.01){g.globalAlpha=dimA;g.fillStyle="#08020a";g.fillRect(0,0,W,H)}
  g.globalCompositeOperation="lighter";
  /* course vers la cible */
  if(t<.55){const q=sm(t/.45);for(let i=0;i<5;i++)line(g,A.x,A.y+(i-2)*A.h*.12,A.x+(P1.x)*q,A.y+P1.y+(i-2)*A.h*.12,3*SC,"#fff",.5*(1-t/.55))}
  /* uppercut */
  const ku=t-.55;if(ku>=0&&ku<.45){const f=1-ku/.45;dot(S.W,Tg.x,Tg.y,T0.w*(.6+ku*2),f*.9);dot(S.R,Tg.x,Tg.y,T0.w*(1+ku*3),f*.6);
   for(let j=-2;j<=2;j++)line(g,Tg.x+j*T0.w*.13,Tg.y+T0.h*.3,Tg.x+j*T0.w*.13,Tg.y+T0.h*.3-(up+T0.h*.4)*ease(ku/.3),5*SC,j%2?"#fff":"#ff8a7a",f);
   g.globalAlpha=f;g.lineWidth=10*f*SC+2;g.strokeStyle="#ffd0c0";g.beginPath();g.arc(Tg.x,Tg.y,T0.w*(.3+1.3*ku/.45),0,TAU);g.stroke()}
  /* saut : lignes de vitesse verticales */
  if(t>.55&&t<.95){const f=Math.sin((t-.55)/.4*Math.PI);for(let j=0;j<6;j++)line(g,Tg.x-sgn*T0.w*.8+(j-2.5)*T0.w*.1,Tg.y-up*.2+R(0,30),Tg.x-sgn*T0.w*.8+(j-2.5)*T0.w*.1,Tg.y+T0.h*.4,2.5*SC,"#fff",f*.6)}
  /* 5 coups dans les airs : éclairs de coups, étincelles */
  HT.forEach((ht,i)=>{const k=t-ht;if(k<0||k>=.3)return;const f=1-k/.3,x=Tg.x,y=Tg.y-up,an=i*1.15+.35,L=T0.w*1.1;
   dot(S.W,x,y,T0.w*(.5+k*3),f*.9);dot(S.R,x,y,T0.w*(.9+k*3.5),f*.55);
   for(const[w,c]of[[16,"#ff5a4a"],[7,"#fff"]])line(g,x-Math.cos(an)*L/2,y-Math.sin(an)*L/2,x+Math.cos(an)*L/2,y+Math.sin(an)*L/2,w*f*SC,c,f);
   if(!lo)for(let s=0;s<5;s++){const aa=R(0,TAU),d=R(.3,1)*T0.w*1.2*ease(k/.3);star(g,dot,S,x+Math.cos(aa)*d,y+Math.sin(aa)*d,R(4,9)*SC,f,aa)}});
  /* coup final : traînée de coup de pied puis impact au sol */
  if(t>1.7&&t<1.98){const f=1-Math.abs(t-1.84)/.14;line(g,Tg.x-sgn*T0.w*.9,Tg.y-up-T0.h*.5,Tg.x+sgn*T0.w*.2,Tg.y-up+T0.h*.4,18*SC,"#ff6a5a",Math.max(0,f)*.8);line(g,Tg.x-sgn*T0.w*.9,Tg.y-up-T0.h*.5,Tg.x+sgn*T0.w*.2,Tg.y-up+T0.h*.4,7*SC,"#fff",Math.max(0,f))}
  const ks=t-1.95;if(ks>=0){const f=Math.max(0,1-ks/.8);
   dot(S.W,Tg.x,GY,T0.w*(1+ks*2.4),Math.max(0,1-ks/.35));dot(S.R,Tg.x,GY,T0.w*(1.6+ks*3),f*.55);
   const rq=ks/.55;if(rq<1){g.globalAlpha=1-rq;g.lineWidth=22*(1-rq)*SC+2;g.strokeStyle="#ffb0a0";g.beginPath();g.ellipse(Tg.x,GY,T0.w*2.8*ease(rq),T0.h*.28*ease(rq),0,0,TAU);g.stroke()}
   for(const c of cracks){const L2=T0.w*c.l*ease(ks/.2);line(g,Tg.x,GY,Tg.x+Math.cos(c.a)*L2,GY+Math.sin(c.a)*L2*.35,5*SC,"#fff",f*.9)}
   const fa=ks<.25?.5*(1-ks/.25):0;if(fa>0){g.globalAlpha=fa;g.fillStyle="#fff";g.fillRect(0,0,W,H)}
   g.globalCompositeOperation="source-over";
   for(const p of dust){const x=Tg.x+p.d*p.v*ks,y=GY-p.u*ks+60*ks*ks;g.globalAlpha=Math.max(0,1-ks/.9)*.5;g.fillStyle="#d9cfc4";g.beginPath();g.arc(x,y,p.s*SC*(.5+ks),0,TAU);g.fill()}}
  g.globalAlpha=1;g.globalCompositeOperation="source-over";requestAnimationFrame(frame)}requestAnimationFrame(frame)});
 try{noise(.1,.3,.12);noise(.5,.2,.35);tone(120,.5,.2,"square",.22,50);noise(.55,.4,.12);tone(300,.55,.4,"sawtooth",.05,900);
  HT.forEach((t,i)=>{noise(t,.08,.3);tone(220+i*40,t,.1,"square",.15,90)});
  noise(1.75,.2,.2);tone(500,1.75,.2,"sawtooth",.08,120);noise(1.95,.5,.5);tone(70,1.95,.7,"sine",.3,25);tone(110,1.95,.3,"square",.2,40)}catch(e){}
 if(!lo){setTimeout(()=>{try{nShake(el)}catch(e){}},1950);setTimeout(()=>{try{nShake(a)}catch(e){}},1960)}
 try{await done}catch(e){console.error("[sasuke-fx] lion",e)}
 finally{try{mvA.cancel();mvT.cancel()}catch(e){}root.remove();a.style.zIndex=prevZ}};


/* ---------- Perceuse maudite (base en marque maudite niveau 2) : lévitation, charge à toute vitesse, rotation sur l'adversaire comme une perceuse ---------- */
NV.drill=async function(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const el=ts[0],{root,g,W,H,SC,dot,S}=layer("sas-drill"),lo=lowMotion(),T0=ctr(el),Tg={x:T0.x,y:T0.y};
 const dx0=Tg.x-A.x,dy0=Tg.y-A.y,dist=Math.hypot(dx0,dy0)||1,ux=dx0/dist,uy=dy0/dist,ang=Math.atan2(dy0,dx0),sgn=Math.sign(dx0)||1;
 const rN=((ang+Math.PI/2)*180/Math.PI+540)%360-180;                     /* la « pointe » de la carte (son haut) vise l'adversaire */
 const TL={H:1.4,D:1.65,S:2.65,R:3.5,END:4.1};
 const HP={x:0,y:-Math.max(34,A.h*.3)},C={x:Tg.x-ux*T0.h*.4-A.x,y:Tg.y-uy*T0.h*.4-A.y},PUSH=18,SPIN=55;
 function pose(t){let x=0,y=0,r=0,sx=1;
  if(t<TL.H){const q=sm(t/.45),bob=Math.sin(t*5)*5*q,pull=sm((t-1.2)/.2);x=-ux*14*pull;y=HP.y*q+bob-uy*14*pull;r=rN*sm((t-1.0)/.4)+Math.sin(t*3)*2.5*q*(1-sm((t-1.0)/.4))}
  else if(t<TL.D){const q=(t-TL.H)/(TL.D-TL.H),e=q*q*q,sx0=-ux*14,sy0=HP.y-uy*14;x=sx0+(C.x-sx0)*e;y=sy0+(C.y-sy0)*e;r=rN;sx=Math.cos(t*SPIN)}
  else if(t<TL.S){const q=sm((t-TL.D)/1.0),j=Math.sin(t*60)*3;x=C.x+ux*PUSH*q+j*-uy;y=C.y+uy*PUSH*q+j*ux;r=rN;sx=Math.cos(t*SPIN)}
  else if(t<TL.R){const q=sm((t-TL.S)/(TL.R-TL.S)),x0=C.x+ux*PUSH,y0=C.y+uy*PUSH;x=x0*(1-q);y=y0*(1-q);r=rN*(1-q)}
  return{x,y,r,sx}}
 const tf=p=>`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.r.toFixed(1)}deg) scaleX(${p.sx.toFixed(3)})`;
 const kfA=[];for(let t=0;t<=TL.R+.001;t+=.02)kfA.push({offset:Math.min(1,t/TL.R),transform:tf(pose(t))});kfA[kfA.length-1].offset=1;
 const kfT=[],tpose=t=>{let x=0,y=0,r=0;
  if(t>=TL.D&&t<TL.S){const q=sm((t-TL.D)/.2);x=(ux*PUSH*.8+Math.sin(t*70)*5*-uy)*q;y=(uy*PUSH*.8+Math.sin(t*70)*5*ux)*q;r=Math.sin(t*45)*3*q}
  else if(t>=TL.S&&t<3.4){const q=(t-TL.S)/.75,e=q<.35?ease(q/.35):1-sm((q-.35)/.65);x=ux*80*e;y=uy*80*e;r=sgn*20*e}
  return `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(1)}deg)`};
 for(let t=0;t<=3.5+.001;t+=.02)kfT.push({offset:Math.min(1,t/3.5),transform:tpose(t)});kfT[kfT.length-1].offset=1;
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 const mvA=a.animate(kfA,{duration:TL.R*1000,easing:"linear",fill:"forwards"}),mvT=el.animate(kfT,{duration:3500,easing:"linear",fill:"forwards"});
 const fkA=a.animate([{filter:"none",offset:0},{filter:"brightness(1.2) drop-shadow(0 0 12px #8a3cff)",offset:.25},{filter:"brightness(1.45) drop-shadow(0 0 22px #b88cff)",offset:.7},{filter:"none",offset:1}],{duration:TL.R*1000,easing:"linear"});
 const orb=Array.from({length:lo?16:34},()=>({a:R(0,TAU),rr:R(.5,1.1),sp:R(2,5)*(Math.random()<.5?-1:1),s:R(2,5)}));
 const sparks=Array.from({length:lo?30:70},()=>({a:R(-.9,.9),v:R(.2,1),s:R(4,11),r:R(0,TAU),d:Math.random()<.5?1:-1}));
 const hist=[],GY=A.y+A.h*.5;
 const t0=performance.now();
 const done=new Promise(res=>{function frame(now){const t=(now-t0)/1000;
  if(t>TL.END||!root.isConnected){res();return}
  g.clearRect(0,0,W,H);g.globalCompositeOperation="source-over";g.globalAlpha=1;
  const p=pose(Math.min(t,TL.R)),cx=A.x+p.x,cy=A.y+p.y;
  const dimA=sm(t/.4)*(1-sm((t-2.7)/.5))*.5;if(dimA>.01){g.globalAlpha=dimA;g.fillStyle="#0a0214";g.fillRect(0,0,W,H)}
  /* ombre au sol qui rétrécit pendant la lévitation */
  if(t<TL.D+.1){const q=sm(t/.45)*(1-sm((t-TL.H)/.25));g.globalAlpha=.35*(1-.35*q)*(1-sm((t-TL.D)/.1));g.fillStyle="#000";g.beginPath();g.ellipse(A.x,GY,A.w*.55*(1-.3*q),A.h*.1*(1-.3*q),0,0,TAU);g.fill()}
  g.globalCompositeOperation="lighter";
  /* lévitation : anneaux d'énergie au sol, courants d'air, aura violette et particules qui montent en spirale */
  if(t<TL.D){const hv=sm(t/.45)*(1-sm((t-TL.H)/.2));
   for(let i=0;i<3;i++){const q=((t*1.4+i/3)%1);g.globalAlpha=(1-q)*.55*hv;g.lineWidth=5*SC*(1-q)+1;g.strokeStyle="#b080ff";g.beginPath();g.ellipse(A.x,GY,A.w*(.5+1.5*q),A.h*(.08+.2*q),0,0,TAU);g.stroke()}
   for(let i=0;i<8;i++){const f=((t*2.2+i*.37)%1),xx=A.x+(i-3.5)*A.w*.1;line(g,xx,cy+A.h*.5,xx,cy+A.h*.5+(GY-cy-A.h*.5)*f+10,2.5*SC,"#e6d2ff",(1-f)*.45*hv)}
   dot(S.V,cx,cy,A.w*(.9+.3*Math.sin(t*20)),.55*hv+.3*sm((t-1)/.4));
   for(const o of orb){const an=o.a+t*o.sp,rr=A.w*o.rr*.7,up=((t*.8+o.a)%1);dot(o.s>3.5?S.W:S.V,cx+Math.cos(an)*rr,cy+A.h*.55-up*A.h*1.2+Math.sin(an)*rr*.25,o.s*SC*1.6,hv*(1-up)*.9)}}
  /* charge à toute vitesse : longue traînée violette et blanche */
  if(t>=TL.H&&t<TL.D+.35){hist.push({x:cx,y:cy,t})}
  while(hist.length&&t-hist[0].t>.3)hist.shift();
  for(let i=1;i<hist.length;i++){const a0=hist[i-1],b0=hist[i],ag=Math.max(0,1-(t-b0.t)/.3),fr=i/hist.length;line(g,a0.x,a0.y,b0.x,b0.y,(8+fr*A.w*.5)*SC,"rgba(130,60,255,1)",ag*.55);line(g,a0.x,a0.y,b0.x,b0.y,(3+fr*A.w*.14)*SC,"#fff",ag*.9)}
  if(t>=TL.H+.08&&t<TL.D+.1)for(let j=0;j<7;j++){const off=(j-3)*A.h*.14,nx=-uy*off,ny=ux*off;line(g,cx-ux*A.h*.4+nx,cy-uy*A.h*.4+ny,cx-ux*(A.h*1.8+j*18)+nx,cy-uy*(A.h*1.8+j*18)+ny,2.5*SC,"#fff",.55)}
  /* perceuse : filets en spirale autour de l'axe, anneaux de forage, étincelles, aura sombre */
  const ks=t-TL.D;
  if(ks>=0&&t<TL.S+.2){const act=sm(ks/.1)*(1-sm((t-TL.S)/.2)),tip={x:Tg.x-ux*T0.h*.12,y:Tg.y-uy*T0.h*.12},ang0=ang;
   dot(S.V,tip.x,tip.y,T0.w*(1.1+.25*Math.sin(t*35)),act*.85);dot(S.W,tip.x,tip.y,T0.w*.55,act*.9);
   for(let k=0;k<8;k++){const s=((t*3.2+k/8)%1),L=A.h*1.1,cxk=tip.x-ux*L*s,cyk=tip.y-uy*L*s,maj=A.w*.5*(.25+.75*s);
    g.globalAlpha=(1-s)*act*.9;g.lineWidth=(5-3*s)*SC;g.strokeStyle=k%2?"#fff":"#b980ff";g.beginPath();g.ellipse(cxk,cyk,A.w*.07,maj,ang0,0,TAU);g.stroke()}
   for(let j=0;j<4;j++){g.globalAlpha=act*.8;g.lineWidth=3*SC;g.strokeStyle=j%2?"rgba(255,255,255,.9)":"rgba(160,90,255,.9)";g.beginPath();
    for(let s=0;s<=18;s++){const q=s/18,al=-A.h*1.0*q,pp=Math.sin(t*SPIN+j*1.57+q*7)*A.w*.45*(.2+.8*q);const px=tip.x+ux*al+(-uy)*pp,py=tip.y+uy*al+ux*pp;if(s)g.lineTo(px,py);else g.moveTo(px,py)}g.stroke()}
   for(let i=0;i<3;i++){const q=((ks*1.6+i/3)%1);g.globalAlpha=(1-q)*act*.7;g.lineWidth=14*(1-q)*SC+2;g.strokeStyle=i%2?"#d8b8ff":"#8a3cff";g.beginPath();g.arc(Tg.x,Tg.y,T0.w*(.5+1.6*q),0,TAU);g.stroke()}
   if(!lo)for(const sp of sparks){const q=((ks*1.5+sp.r)%1),a2=Math.atan2(-uy,-ux)+sp.a*1.4,d=sp.v*Math.max(T0.w,T0.h)*1.4*q;star(g,dot,S,tip.x+Math.cos(a2)*d,tip.y+Math.sin(a2)*d,sp.s*SC*(1-q*.5),(1-q)*act*.9,sp.r+t*6)}}
  /* explosion finale : la cible est projetée */
  const kb=t-TL.S;if(kb>=0){const f=Math.max(0,1-kb/.9);
   dot(S.W,Tg.x,Tg.y,T0.w*(1+kb*3),Math.max(0,1-kb/.3));dot(S.V,Tg.x,Tg.y,T0.w*(1.4+kb*4),f*.7);
   for(let i=0;i<3;i++){const q=(kb-i*.08)/.8;if(q<=0||q>=1)continue;g.globalAlpha=(1-q)*.9;g.lineWidth=(26-i*6)*(1-q)*SC+2;g.strokeStyle=i%2?"#8a3cff":"#fff";g.beginPath();g.arc(Tg.x,Tg.y,T0.w*3.2*ease(q),0,TAU);g.stroke()}
   for(let j=0;j<10;j++){const an=j/10*TAU+.3,L=T0.w*(1.2+(j%3)*.5)*ease(kb/.25);line(g,Tg.x,Tg.y,Tg.x+Math.cos(an)*L,Tg.y+Math.sin(an)*L,5*SC*f,j%2?"#fff":"#b980ff",f*.9)}
   const fa=kb<.2?.55*(1-kb/.2):0;if(fa>0){g.globalAlpha=fa;g.fillStyle="#f0e2ff";g.fillRect(0,0,W,H)}}
  g.globalAlpha=1;g.globalCompositeOperation="source-over";requestAnimationFrame(frame)}requestAnimationFrame(frame)});
 try{tone(90,0,TL.H,"sawtooth",.04,260);noise(0,TL.H,.05);tone(300,1.0,.4,"sine",.05,900);noise(TL.H,.3,.3);tone(300,TL.H,.3,"sawtooth",.1,1600);
  for(let i=0;i<14;i++){noise(TL.D+i*.07,.06,.22);tone(700+i*60,TL.D+i*.07,.08,"sawtooth",.07,300)}
  tone(200,TL.D,1.0,"sawtooth",.06,1300);noise(TL.S,.7,.5);tone(1400,TL.S,.3,"sawtooth",.12,90);tone(70,TL.S,1.0,"square",.22,28);tone(55,TL.S,1.4,"sine",.28,22)}catch(e){}
 setTimeout(()=>{try{
  el.animate([{filter:"brightness(1.8) drop-shadow(0 0 14px #b980ff)"},{filter:"brightness(1.4) drop-shadow(0 0 8px #8a3cff)"},{filter:"brightness(1.8) drop-shadow(0 0 14px #b980ff)"}],{duration:TL.S*1000-TL.D*1000,easing:"linear"});
  if(!lo)for(let i=0;i<6;i++)setTimeout(()=>{try{nShake(el)}catch(e){}},i*160)}catch(e){}},TL.D*1000);
 if(!lo)setTimeout(()=>{try{nShake(el);nShake(a)}catch(e){}},TL.S*1000);
 try{await done}catch(e){console.error("[sasuke-fx] drill",e)}
 finally{try{mvA.cancel();mvT.cancel();fkA.cancel()}catch(e){}root.remove();a.style.zIndex=prevZ}};

/* ---------- Chidori en marque maudite : bleu avec une teinte violette ---------- */
if(NV.chidori){const _ch=NV.chidori;
 NV.chidori=async function(u){const tint=u&&u.n==NAME&&u.cmk;let st=null;
  if(tint){st=document.createElement("style");st.textContent=".chs canvas{filter:hue-rotate("+CM_HUE+"deg) saturate(1.12) drop-shadow(0 0 6px #9a5cff)}";document.head.appendChild(st)}
  try{return await _ch.apply(this,arguments)}finally{if(st)st.remove()}}}


/* ---------- Bras brisé (marque maudite niv. 1) : Sasuke passe derrière l'ennemi, tire sur son bras petit à petit… puis CRAC ---------- */
NV.armbreak=async function(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const el=ts[0],{root,g,W,H,SC,dot,S}=layer("sas-arm"),lo=lowMotion(),T0=ctr(el),Tg={x:T0.x,y:T0.y};
 const dx0=Tg.x-A.x,dy0=Tg.y-A.y,dist=Math.hypot(dx0,dy0)||1,ux=dx0/dist,uy=dy0/dist,sgn=Math.sign(dx0)||1,pnx=-uy*sgn,pny=ux*sgn;
 const TL={D0:.2,D1:.6,CR:2.55,R0:3.0,R1:3.6,END:4.0},NT=6,TUG=Array.from({length:NT},(_,i)=>.8+i*.27),PULL=26;
 const bxa=Math.min(W-A.w/2-6,Math.max(A.w/2+6,Tg.x+ux*(T0.w*.75+A.w*.35))),bya=Math.min(H-A.h/2-6,Math.max(A.h/2+6,Tg.y+uy*(T0.w*.75+A.w*.35)));
 const BK={x:bxa-A.x,y:bya-A.y};                                           /* derrière l'ennemi */
 const pull=t=>{let p=0;for(let i=0;i<NT;i++)p+=sm((t-TUG[i])/.12)/NT;return p};       /* traction par à-coups */
 const lerp=(a0,b0,q)=>a0+(b0-a0)*q;
 function pose(t){let x=0,y=0,r=0;
  if(t<TL.D0){const q=sm(t/TL.D0);x=-ux*10*q;y=-uy*10*q;r=-sgn*6*q}
  else if(t<TL.D1){const q=sm((t-TL.D0)/(TL.D1-TL.D0));x=lerp(-ux*10,BK.x,q);y=lerp(-uy*10,BK.y,q);r=sgn*10*Math.sin(q*Math.PI)}
  else if(t<TL.R0){const p=pull(Math.min(t,TL.CR)),j=Math.sin(t*45)*(1.2+p*3),k2=t>=TL.CR?Math.max(0,1-(t-TL.CR)/.25):0;
   x=BK.x+ux*(PULL*.6*p+12*k2)+j*-uy;y=BK.y+uy*(PULL*.6*p+12*k2)+j*ux;r=sgn*(8+p*10+k2*14)}
  else{const q=sm((t-TL.R0)/(TL.R1-TL.R0));x=BK.x*(1-q)+ux*PULL*.6*(1-q);y=BK.y*(1-q)+uy*PULL*.6*(1-q);r=sgn*18*(1-q)}
  return`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(1)}deg)`}
 const xy=t=>{const m=/translate\(([-\d.]+)px,([-\d.]+)px\)/.exec(pose(t));return{x:A.x+parseFloat(m[1]),y:A.y+parseFloat(m[2])}};
 const kfA=[];for(let t=0;t<=TL.R1+.001;t+=.02)kfA.push({offset:Math.min(1,t/TL.R1),transform:pose(t)});kfA[kfA.length-1].offset=1;
 const tpose=t=>{let x=0,y=0,r=0;
  if(t<TL.CR){const p=pull(t),j=Math.sin(t*50)*p*2.2;x=ux*PULL*p+j*-uy;y=uy*PULL*p+j*ux;r=sgn*p*14}
  else if(t<TL.R0){const q=t-TL.CR,spike=Math.max(0,1-q/.2),set=sm(q/.5);x=ux*(PULL+10*spike);y=uy*(PULL+10*spike);r=sgn*(14+16*spike-6*set)}
  else{const q=sm((t-TL.R0)/(TL.R1-TL.R0));x=ux*PULL*(1-q);y=uy*PULL*(1-q);r=sgn*8*(1-q)}
  return`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(1)}deg)`};
 const kfT=[];for(let t=0;t<=TL.R1+.001;t+=.02)kfT.push({offset:Math.min(1,t/TL.R1),transform:tpose(t)});kfT[kfT.length-1].offset=1;
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 const mvA=a.animate(kfA,{duration:TL.R1*1000,easing:"linear",fill:"forwards"}),mvT=el.animate(kfT,{duration:TL.R1*1000,easing:"linear",fill:"forwards"});
 const Ap={x:Tg.x+ux*T0.w*.25+pnx*T0.w*.38,y:Tg.y+uy*T0.w*.25+pny*T0.w*.38};      /* l'articulation du bras */
 const cracks=Array.from({length:10},(_,i)=>({a:i/10*TAU+R(-.2,.2),l:R(.5,1.2)})),hist=[];
 const t0=performance.now();
 const done=new Promise(res=>{function frame(now){const t=(now-t0)/1000;
  if(t>TL.END||!root.isConnected){res();return}
  g.clearRect(0,0,W,H);g.globalCompositeOperation="source-over";g.globalAlpha=1;
  const hush=sm((t-2.2)/.1)*(1-sm((t-TL.CR)/.05));                         /* le silence juste avant le CRAC */
  const dimA=sm((t-.1)/.3)*(1-sm((t-3.0)/.5))*(.45+.2*hush);if(dimA>.01){g.globalAlpha=dimA;g.fillStyle="#030208";g.fillRect(0,0,W,H)}
  const sp=xy(Math.min(t,TL.R1)),pr=pull(Math.min(t,TL.CR))*(t<TL.CR?1:0)+(t>=TL.CR?1:0);
  g.globalCompositeOperation="lighter";
  /* course : traînée et lignes de vitesse */
  if(t>=TL.D0&&t<TL.D1+.1){hist.push({x:sp.x,y:sp.y,t})}
  while(hist.length&&t-hist[0].t>.25)hist.shift();
  for(let i=1;i<hist.length;i++){const p0=hist[i-1],p1=hist[i],ag=Math.max(0,1-(t-p1.t)/.25);line(g,p0.x,p0.y,p1.x,p1.y,(6+i/hist.length*A.w*.4)*SC,"rgba(120,150,255,1)",ag*.5);line(g,p0.x,p0.y,p1.x,p1.y,2.5*SC,"#fff",ag*.9)}
  /* tension : le bras est tiré à chaque à-coup, l'articulation rougeoie et se fissure */
  if(t>=TL.D1&&t<TL.CR){const p=pull(t),gp={x:sp.x-ux*A.w*.2,y:sp.y-uy*A.w*.2},vib=Math.sin(t*90)*(1-p)*5+Math.sin(t*140)*p*3;
   g.globalAlpha=.8;g.lineWidth=3*SC;g.strokeStyle="#fff";g.beginPath();g.moveTo(gp.x,gp.y);g.quadraticCurveTo((gp.x+Ap.x)/2+pnx*vib,(gp.y+Ap.y)/2+pny*vib,Ap.x+ux*pull(t)*PULL,Ap.y+uy*pull(t)*PULL);g.stroke();
   const Ax=Ap.x+ux*p*PULL,Ay=Ap.y+uy*p*PULL;dot(S.R,Ax,Ay,T0.w*(.3+.5*p)*(1+.15*Math.sin(t*(12+30*p))),.35+.5*p);
   for(let i=0;i<NT;i++){const q=(t-TUG[i])/.35;if(q>0&&q<1){g.globalAlpha=(1-q)*.8;g.lineWidth=3*SC;g.strokeStyle="#ffd0c8";g.beginPath();g.arc(Ax,Ay,T0.w*(.15+.5*q),0,TAU);g.stroke()}}
   const nc=Math.ceil(p*cracks.length);for(let i=0;i<nc;i++){const c=cracks[i],L=T0.w*.3*c.l*(.4+p*.6);line(g,Ax,Ay,Ax+Math.cos(c.a)*L,Ay+Math.sin(c.a)*L,2*SC,"#fff",.55*p)}}
  if(hush>0){g.globalAlpha=hush*.8;g.lineWidth=2*SC;g.strokeStyle="#fff";g.beginPath();g.arc(Ap.x+ux*PULL,Ap.y+uy*PULL,T0.w*(.6-.5*sm((t-2.2)/.3)),0,TAU);g.stroke()}
  /* CRAC : flash, fracture, onde, texte */
  const kb=t-TL.CR;
  if(kb>=0){const f=Math.max(0,1-kb/.6),Ax=Ap.x+ux*PULL,Ay=Ap.y+uy*PULL;
   if(kb<.12){g.globalAlpha=.9*(1-kb/.12);g.fillStyle="#fff";g.fillRect(0,0,W,H)}
   dot(S.W,Ax,Ay,T0.w*(.8+kb*2),Math.max(0,1-kb/.3));dot(S.R,Ax,Ay,T0.w*(1.1+kb*2.5),f*.7);
   for(const c of cracks){const L=T0.w*(.6+.8*c.l)*ease(kb/.12);line(g,Ax,Ay,Ax+Math.cos(c.a)*L,Ay+Math.sin(c.a)*L,(6-3*c.l/1.2)*SC*f,"#fff",f)}
   const rq=kb/.5;if(rq<1){g.globalAlpha=1-rq;g.lineWidth=12*(1-rq)*SC+2;g.strokeStyle="#ffb8a8";g.beginPath();g.arc(Ax,Ay,T0.w*2*ease(rq),0,TAU);g.stroke()}
   g.globalCompositeOperation="source-over";g.globalAlpha=Math.max(0,1-kb/.9);g.font="900 "+Math.round(48*SC)+"px system-ui,sans-serif";g.textAlign="center";g.lineWidth=7*SC;g.strokeStyle="#000";g.fillStyle="#ff3b2e";
   const tx=Ax+pnx*T0.w*.5,ty=Ay+pny*T0.w*.5-10*SC-kb*30;g.save();g.translate(tx,ty);g.rotate(-.12);g.scale(1+Math.max(0,.4-kb*2),1+Math.max(0,.4-kb*2));g.strokeText("CRAC !",0,0);g.fillText("CRAC !",0,0);g.restore()}
  g.globalAlpha=1;g.globalCompositeOperation="source-over";requestAnimationFrame(frame)}requestAnimationFrame(frame)});
 try{noise(.12,.3,.2);tone(700,.2,.35,"sawtooth",.07,150);noise(.2,.4,.3);
  TUG.forEach((tt,i)=>{tone(170+i*45,tt,.22,"sawtooth",.06,110+i*18);noise(tt,.12,.12+i*.02);tone(60+i*10,tt,.1,"square",.06,40)});
  noise(TL.CR,.1,.8);tone(2400,TL.CR,.06,"square",.28,260);tone(95,TL.CR,.45,"square",.32,32);noise(TL.CR+.05,.5,.35);tone(55,TL.CR+.1,.9,"sine",.25,25)}catch(e){}
 setTimeout(()=>{try{
  el.animate([{filter:"brightness(3) saturate(.4) drop-shadow(0 0 16px #ff8070)"},{filter:"brightness(1.5) drop-shadow(0 0 8px #ff4030)",offset:.4},{filter:"none"}],{duration:900});
  if(!lo){nShake(el);nShake(a)}}catch(e){}},TL.CR*1000);
 try{await done}catch(e){console.error("[sasuke-fx] armbreak",e)}
 finally{try{mvA.cancel();mvT.cancel()}catch(e){}root.remove();a.style.zIndex=prevZ}};

/* ---------- Chidori noir (marque maudite niv. 2) : il s'envole, charge un Chidori blanc et noir, bondit sur les 2 cibles puis frappe le sol d'un impact de foudre ---------- */
function bolt(g,x1,y1,x2,y2,jit,w,al,depth){
 const n=Math.max(4,Math.round(Math.hypot(x2-x1,y2-y1)/22)),pts=[[x1,y1]],nx=-(y2-y1),ny=x2-x1,nl=Math.hypot(nx,ny)||1;
 for(let i=1;i<n;i++){const f=i/n,o=(Math.random()-.5)*2*jit;pts.push([x1+(x2-x1)*f+nx/nl*o,y1+(y2-y1)*f+ny/nl*o])}
 pts.push([x2,y2]);
 const path=()=>{g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]))};
 g.lineJoin="round";g.lineCap="round";g.globalAlpha=al;g.strokeStyle="#000";g.lineWidth=w+5;path();g.stroke();g.strokeStyle="#fff";g.lineWidth=w;path();g.stroke();
 if(depth>0)for(let i=2;i<pts.length-1;i+=3)if(Math.random()<.6){const p=pts[i],an=Math.atan2(y2-y1,x2-x1)+(Math.random()<.5?-1:1)*R(.5,1.1),L=Math.hypot(x2-x1,y2-y1)*R(.12,.3);
  bolt(g,p[0],p[1],p[0]+Math.cos(an)*L,p[1]+Math.sin(an)*L,jit*.6,Math.max(1,w*.55),al,depth-1)}}
NV.bchidori=async function(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const tgs=ts.slice(0,2).map(e=>{const q=ctr(e);return{el:e,w:q.w,h:q.h,x:q.x,y:q.y}});
 const{root,g,W,H,SC,dot,S}=layer("sas-bch"),lo=lowMotion(),sgn=Math.sign(tgs[0].x-A.x)||1;
 const GY=Math.max(...tgs.map(q=>q.y+q.h*.5)),M={x:tgs.reduce((s,q)=>s+q.x,0)/tgs.length,y:GY};
 const upH=Math.max(60,Math.min(H*.3,A.y-A.h*.6-10)),Jt=tgs.map((_,i)=>1.95+i*.25),Gt=Jt[Jt.length-1]+.3,R1=3.7,END=4.6;
 /* trajet : décollage → vol stationnaire (charge) → bond sur chaque cible → impact au sol → retour */
 const WP=[{t:0,x:0,y:0},{t:.9,x:0,y:-upH},{t:1.7,x:0,y:-upH}];
 tgs.forEach((q,i)=>WP.push({t:Jt[i],x:q.x-A.x,y:q.y-A.y-q.h*.12}));
 WP.push({t:Gt,x:M.x-A.x,y:GY-A.y-A.h*.45},{t:Gt+.4,x:M.x-A.x,y:GY-A.y-A.h*.45},{t:R1,x:0,y:0});
 const dive0=1.7,seg=t=>{let i=0;while(i<WP.length-2&&t>=WP[i+1].t)i++;return i};
 function pose(t){const i=seg(t),p0=WP[i],p1=WP[i+1],q=clamp((t-p0.t)/(p1.t-p0.t));
  const e=(t>=dive0&&t<=Gt)?q*q:sm(q);let x=p0.x+(p1.x-p0.x)*e,y=p0.y+(p1.y-p0.y)*e,r=0;
  if(t<dive0)y+=Math.sin(t*5)*5*sm(t/.9);
  if(t>=dive0-.05&&t<=Gt){const dxv=p1.x-p0.x,dyv=p1.y-p0.y;if(Math.hypot(dxv,dyv)>1)r=((Math.atan2(dyv,dxv)+Math.PI/2)*180/Math.PI+540)%360-180;r*=sm((t-dive0+.05)/.1)}
  else if(t>Gt)r=0;else r=sgn*3*Math.sin(t*3);
  return{x,y,r}}
 const tf=p=>`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.r.toFixed(1)}deg)`;
 const kfA=[];for(let t=0;t<=R1+.001;t+=.02)kfA.push({offset:Math.min(1,t/R1),transform:tf(pose(t))});kfA[kfA.length-1].offset=1;
 const tp=(q,i,t)=>{let x=0,y=0,r=0;const hs=t-Jt[i];
  if(hs>=0&&hs<.2){x=Math.sin(hs*90)*7*(1-hs/.2);y=3}
  if(t>=Gt&&t<Gt+.75){const k=t-Gt,e=k<.3?ease(k/.3):1-sm((k-.3)/.45)*1;x=(q.x-M.x)*.15*e;y=-110*e;r=((q.x>=M.x)?1:-1)*24*e}
  return`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(1)}deg)`};
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 const mvA=a.animate(kfA,{duration:R1*1000,easing:"linear",fill:"forwards"});
 const mvT=tgs.map((q,i)=>{const kf=[];for(let t=0;t<=R1+.001;t+=.02)kf.push({offset:Math.min(1,t/R1),transform:tp(q,i,t)});kf[kf.length-1].offset=1;return q.el.animate(kf,{duration:R1*1000,easing:"linear",fill:"forwards"})});
 const fkA=a.animate([{filter:"none",offset:0},{filter:"brightness(1.3) drop-shadow(0 0 14px #fff)",offset:.3},{filter:"brightness(1.6) drop-shadow(0 0 26px #fff) contrast(1.2)",offset:Gt/R1},{filter:"none",offset:1}],{duration:R1*1000,easing:"linear"});
 const debris=Array.from({length:lo?20:46},()=>({d:Math.random()<.5?-1:1,v:R(80,420),u:R(80,360),s:R(2,6)})),cracks=Array.from({length:9},(_,i)=>({a:Math.PI+(i/8)*Math.PI+R(-.1,.1),l:R(.6,1.4)}));
 const orb=(x,y,r,al)=>{if(al<=.01||r<3)return;
  dot(S.W,x,y,r*2.8,.55*al);
  g.globalCompositeOperation="source-over";const bg=g.createRadialGradient(x,y,r*.2,x,y,r*1.15);bg.addColorStop(0,`rgba(0,0,0,${.9*al})`);bg.addColorStop(.8,`rgba(10,10,18,${.6*al})`);bg.addColorStop(1,"rgba(0,0,0,0)");g.globalAlpha=1;g.fillStyle=bg;g.beginPath();g.arc(x,y,r*1.15,0,TAU);g.fill();
  for(let i=0;i<(lo?5:9);i++){const an=R(0,TAU),rr=r*R(.7,1.5);bolt(g,x,y,x+Math.cos(an)*rr,y+Math.sin(an)*rr,r*.18,Math.max(1.5,r*.07),al,0)}
  g.globalCompositeOperation="lighter";const cg=g.createRadialGradient(x,y,0,x,y,r*.7);cg.addColorStop(0,"rgba(255,255,255,1)");cg.addColorStop(.5,`rgba(235,235,255,${.7*al})`);cg.addColorStop(1,"rgba(255,255,255,0)");g.globalAlpha=al;g.fillStyle=cg;g.beginPath();g.arc(x,y,r*.7,0,TAU);g.fill();g.globalCompositeOperation="source-over"};
 const t0=performance.now();
 const done=new Promise(res=>{function frame(now){const t=(now-t0)/1000;
  if(t>END||!root.isConnected){res();return}
  g.clearRect(0,0,W,H);g.globalCompositeOperation="source-over";g.globalAlpha=1;
  const p=pose(Math.min(t,R1)),cx=A.x+p.x,cy=A.y+p.y,dimA=sm((t-.05)/.4)*(1-sm((t-3.2)/.5))*.55;
  if(dimA>.01){g.globalAlpha=dimA;g.fillStyle="#04040a";g.fillRect(0,0,W,H)}
  /* décollage : ombre au sol qui rétrécit, anneaux d'énergie, particules blanches et noires qui montent */
  if(t<2.0){const up=sm(t/.9)*(1-sm((t-1.7)/.2));g.globalAlpha=.35*(1-.3*up);g.fillStyle="#000";g.beginPath();g.ellipse(A.x,A.y+A.h*.5,A.w*.55*(1-.3*up),A.h*.1*(1-.3*up),0,0,TAU);g.fill()}
  g.globalCompositeOperation="lighter";
  if(t<1.75){const up=sm(t/.9);for(let i=0;i<3;i++){const q=((t*1.5+i/3)%1);g.globalAlpha=(1-q)*.5*up;g.lineWidth=4*SC*(1-q)+1;g.strokeStyle="#fff";g.beginPath();g.ellipse(A.x,A.y+A.h*.5,A.w*(.5+1.4*q),A.h*(.08+.18*q),0,0,TAU);g.stroke()}
   dot(S.W,cx,cy,A.w*(.8+.2*Math.sin(t*22)),.3*up)}
  /* charge du Chidori blanc et noir dans la main droite : la sphère grossit, des arcs de foudre l'entourent */
  const chg=sm((t-.6)/1.0),lead=t>=dive0&&t<=Gt;
  if(t>=.6&&t<=Gt+.05){const si=seg(Math.min(t,R1)),dv={x:WP[si+1].x-WP[si].x,y:WP[si+1].y-WP[si].y},dl=Math.hypot(dv.x,dv.y)||1;
   const hx=lead?cx+dv.x/dl*A.h*.5:cx+sgn*A.w*.36,hy=lead?cy+dv.y/dl*A.h*.5:cy-A.h*.04,rr=Math.max(20,A.w*.42)*(.15+.85*chg)*(1+.06*Math.sin(t*50));
   const ob=()=>orb(hx,hy,rr,1);
   g.globalCompositeOperation="source-over";ob();g.globalCompositeOperation="source-over"}
  g.globalCompositeOperation="source-over";
  /* éclairs qui crépitent pendant la charge */
  if(t>=1.0&&t<1.7&&!lo){const n=Math.round(1+chg*3);for(let i=0;i<n;i++){const an=R(0,TAU),L=A.w*R(.8,1.8);bolt(g,cx,cy,cx+Math.cos(an)*L,cy+Math.sin(an)*L,10*SC,2*SC,.8,1)}
   if(Math.random()<.12){g.globalCompositeOperation="lighter";g.globalAlpha=.1;g.fillStyle="#fff";g.fillRect(0,0,W,H);g.globalCompositeOperation="source-over"}}
  /* bonds sur les cibles */
  tgs.forEach((q,i)=>{const k=t-Jt[i];if(k<0||k>.4)return;const f=1-k/.4;
   g.globalCompositeOperation="lighter";dot(S.W,q.x,q.y,q.w*(.7+k*3),f);g.globalCompositeOperation="source-over";
   for(let j=0;j<(lo?3:6);j++){const an=R(0,TAU),L=q.w*R(.6,1.6)*ease(k/.15);bolt(g,q.x,q.y,q.x+Math.cos(an)*L,q.y+Math.sin(an)*L,10*SC,3.5*SC*f+1,f,1)}});
  /* IMPACT DE FOUDRE AU SOL */
  const k=t-Gt;
  if(k>=0){const f=Math.max(0,1-k/1.0),fl=Math.max(0,1-k/.45);
   g.globalCompositeOperation="lighter";
   if(fl>0){g.globalAlpha=fl*.95;g.fillStyle="#fff";g.fillRect(0,0,W,H)}
   dot(S.W,M.x,GY,W*.35*ease(k/.3),f);dot(S.V,M.x,GY,W*.2*ease(k/.4),f*.3);
   g.globalCompositeOperation="source-over";
   /* colonne de foudre du ciel et foudres le long du sol */
   if(k<.6&&Math.random()<.9){bolt(g,M.x+R(-12,12),-20,M.x,GY,34*SC,13*SC*(1-k/.7),1,3);tgs.forEach(q=>bolt(g,q.x+R(-8,8),-20,q.x,q.y-q.h*.1,26*SC,7*SC*(1-k/.7),.9,2))}
   for(let s=-1;s<=1;s+=2){const L=W*.55*ease(k/.28);for(let j=0;j<(lo?2:4);j++){if(k<.75)bolt(g,M.x,GY-j*3,M.x+s*L*R(.6,1),GY+R(-14,14)*SC,16*SC,(6-j)*SC*(1-k/.9)+1,f,2)}}
   /* fissures du sol, ondes de choc noires et blanches, débris */
   for(const c of cracks){const L=W*.2*c.l*ease(k/.25);line(g,M.x,GY,M.x+Math.cos(c.a)*L,GY+Math.sin(c.a)*L*.3,9*SC*f+1,"#000",f);line(g,M.x,GY,M.x+Math.cos(c.a)*L,GY+Math.sin(c.a)*L*.3,3.5*SC*f+.5,"#fff",f)}
   for(let i=0;i<3;i++){const q=(k-i*.1)/.8;if(q<=0||q>=1)continue;g.globalAlpha=(1-q)*.95;g.lineWidth=(22-i*6)*(1-q)*SC+2;g.strokeStyle=i%2?"#000":"#fff";g.beginPath();g.ellipse(M.x,GY,W*.55*ease(q),H*.1*ease(q),0,0,TAU);g.stroke()}
   for(const d of debris){const x=M.x+d.d*d.v*k,y=GY-d.u*k+300*k*k;g.globalAlpha=Math.max(0,1-k/1.1);g.fillStyle=d.s>4?"#fff":"#222";g.beginPath();g.arc(x,y,d.s*SC,0,TAU);g.fill()}}
  g.globalAlpha=1;g.globalCompositeOperation="source-over";requestAnimationFrame(frame)}requestAnimationFrame(frame)});
 try{tone(70,0,.9,"sine",.08,170);noise(.05,.9,.06);
  for(let i=0;i<18;i++){noise(.9+i*.045,.04,.1+.01*i);tone(900+i*80,.9+i*.045,.05,"sawtooth",.04,300)}
  noise(1.65,.35,.3);tone(300,1.65,.35,"sawtooth",.1,1800);
  Jt.forEach(tt=>{noise(tt,.2,.45);tone(1500,tt,.15,"sawtooth",.15,200);tone(110,tt,.3,"square",.2,45)});
  noise(Gt,1.2,.75);tone(60,Gt,1.3,"sine",.38,20);tone(2000,Gt,.25,"sawtooth",.22,100);tone(130,Gt,.5,"square",.25,35);noise(Gt+.25,1.5,.3)}catch(e){}
 tgs.forEach((q,i)=>setTimeout(()=>{try{q.el.animate([{filter:"brightness(3) saturate(0) drop-shadow(0 0 16px #fff)"},{filter:"brightness(1.4)",offset:.5},{filter:"none"}],{duration:900});if(!lo)nShake(q.el)}catch(e){}},Gt*1000));
 if(!lo)setTimeout(()=>{try{nShake(a)}catch(e){}},Gt*1000);
 try{await done}catch(e){console.error("[sasuke-fx] bchidori",e)}
 finally{try{mvA.cancel();fkA.cancel();mvT.forEach(m=>m.cancel())}catch(e){}root.remove();a.style.zIndex=prevZ}};


/* ---------- Chidori Lament (ultime en marque maudite niv. 2) : noir profond, éclairs blancs, ailes électriques, charge fulgurante, explosion et vague d'énergie ---------- */
NV.lament=async function(u,v){
 const{a,A,ts}=nT(u,v);if(!a||!ts[0])return;
 const el=ts[0],{root,g,W,H,SC,dot,S}=layer("sas-lam"),lo=lowMotion(),T0=ctr(el),Tg={x:T0.x,y:T0.y};
 const dx0=Tg.x-A.x,dy0=Tg.y-A.y,dist=Math.hypot(dx0,dy0)||1,ux=dx0/dist,uy=dy0/dist,sgn=Math.sign(dx0)||1;
 const rN=((Math.atan2(dy0,dx0)+Math.PI/2)*180/Math.PI+540)%360-180;
 const TL={A:1.1,C:1.5,TH:1.75,H:3.2,R:4.0,END:4.8},lerp=(a0,b0,q)=>a0+(b0-a0)*q;
 const C={x:Tg.x-ux*T0.h*.45-A.x,y:Tg.y-uy*T0.h*.45-A.y},GYt=Tg.y+T0.h*.5;
 function pose(t){let x=0,y=0,r=0;
  if(t<TL.A){const q=sm(t/TL.A);x=-ux*10*q+Math.sin(t*60)*1.2*q;y=-uy*10*q}
  else if(t<TL.C){const q=sm((t-TL.A)/(TL.C-TL.A));x=-ux*(10+8*q);y=-uy*(10+8*q);r=rN*q}
  else if(t<TL.TH){const q=(t-TL.C)/(TL.TH-TL.C),e=q*q;x=lerp(-ux*18,C.x,e);y=lerp(-uy*18,C.y,e);r=rN}
  else if(t<TL.H){const k=t-TL.TH,d=Math.max(0,1-k/.4);x=C.x+ux*(10*d+4*Math.sin(t*8));y=C.y+uy*(10*d+4*Math.sin(t*8));r=rN}
  else{const q=sm((t-TL.H)/(TL.R-TL.H));x=C.x*(1-q);y=C.y*(1-q);r=rN*(1-q)}
  return{x,y,r}}
 const tf=p=>`translate(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px) rotate(${p.r.toFixed(1)}deg)`;
 const kfA=[];for(let t=0;t<=TL.R+.001;t+=.02)kfA.push({offset:Math.min(1,t/TL.R),transform:tf(pose(t))});kfA[kfA.length-1].offset=1;
 const tpose=t=>{let x=0,y=0,r=0;
  if(t>=TL.TH&&t<TL.H){const k=t-TL.TH;
   if(k<.35){const e=ease(k/.35);x=ux*70*e;y=uy*70*e-34*Math.sin(Math.PI*e);r=sgn*80*e}
   else{const b=Math.max(0,1-(k-.35)/.2);x=ux*70;y=uy*70+T0.h*.12-8*Math.sin((k-.35)*16)*b;r=sgn*80}}
  else if(t>=TL.H){const q=sm((t-TL.H)/(TL.R-TL.H));x=ux*70*(1-q);y=(uy*70+T0.h*.12)*(1-q);r=sgn*80*(1-q)}
  return`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(1)}deg)`};
 const kfT=[];for(let t=0;t<=TL.R+.001;t+=.02)kfT.push({offset:Math.min(1,t/TL.R),transform:tpose(t)});kfT[kfT.length-1].offset=1;
 const prevZ=a.style.zIndex;a.style.zIndex=10;
 const mvA=a.animate(kfA,{duration:TL.R*1000,easing:"linear",fill:"forwards"}),mvT=el.animate(kfT,{duration:TL.R*1000,easing:"linear",fill:"forwards"});
 const fkA=a.animate([{filter:"none",offset:0},{filter:"brightness(1.15) drop-shadow(0 0 12px #000) drop-shadow(0 0 6px #fff)",offset:.25},{filter:"brightness(1.3) drop-shadow(0 0 20px #000) drop-shadow(0 0 10px #fff)",offset:TL.TH/TL.R},{filter:"none",offset:1}],{duration:TL.R*1000,easing:"linear"});
 const ptc=Array.from({length:lo?24:56},()=>({a:R(-Math.PI,Math.PI),v:R(.6,2.2),s:R(2,6),ph:Math.random()})),cracks=Array.from({length:10},(_,i)=>({a:i/10*TAU+R(-.15,.15),l:R(.6,1.4)})),hist=[];
 const hand=(c,lead,dv)=>lead?{x:c.x+ux*A.h*.5,y:c.y+uy*A.h*.5}:{x:c.x+sgn*A.w*.36,y:c.y-A.h*.04};
 /* sphère de Chidori noir : cœur noir profond, éclairs blancs très lumineux */
 function orb(x,y,r,al){if(al<=.01||r<3)return;
  dot(S.G,x,y,r*2.8,.5*al);
  const bg=g.createRadialGradient(x,y,r*.1,x,y,r*1.2);bg.addColorStop(0,`rgba(0,0,0,${.95*al})`);bg.addColorStop(.75,`rgba(6,6,10,${.85*al})`);bg.addColorStop(1,"rgba(0,0,0,0)");g.globalAlpha=1;g.fillStyle=bg;g.beginPath();g.arc(x,y,r*1.2,0,TAU);g.fill();
  for(let i=0;i<(lo?7:14);i++){const an=R(0,TAU),rr=r*R(.5,1.6);bolt(g,x,y,x+Math.cos(an)*rr,y+Math.sin(an)*rr,r*.2,Math.max(1.5,r*.08),al,0)}
  g.globalCompositeOperation="lighter";const cg=g.createRadialGradient(x,y,0,x,y,r*.35);cg.addColorStop(0,"rgba(255,255,255,1)");cg.addColorStop(1,"rgba(255,255,255,0)");g.globalAlpha=al;g.fillStyle=cg;g.beginPath();g.arc(x,y,r*.35,0,TAU);g.fill();g.globalCompositeOperation="source-over"}
 /* ailes électriques qui battent autour de Sasuke */
 function wings(cx,cy,t,al){if(al<=.02)return;const n=lo?5:8,flap=Math.sin(t*9)*.3;
  for(const side of[-1,1]){const sx=cx+side*A.w*.14,sy=cy-A.h*.06;
   for(let i=0;i<n;i++){const f=i/(n-1),th=-(.1+f*1.35)+flap*(.4+f*.8)+Math.sin(t*9-i*.5)*.06,ang=side>0?th:Math.PI-th,L=A.w*(1.2+.9*Math.sin(f*Math.PI*.9)+.25*f);
    bolt(g,sx,sy,sx+Math.cos(ang)*L,sy+Math.sin(ang)*L,A.w*.09,Math.max(1.5,(4-f*2)*SC),al*(.55+.35*(1-f)),0)}}}
 const t0=performance.now();
 const done=new Promise(res=>{function frame(now){const t=(now-t0)/1000;
  if(t>TL.END||!root.isConnected){res();return}
  g.clearRect(0,0,W,H);g.globalCompositeOperation="source-over";g.globalAlpha=1;
  const p=pose(Math.min(t,TL.R)),c={x:A.x+p.x,y:A.y+p.y},dimA=sm((t-.05)/.4)*(1-sm((t-3.3)/.6))*.6;
  if(dimA>.01){g.globalAlpha=dimA;g.fillStyle="#07070a";g.fillRect(0,0,W,H)}
  const lead=t>=TL.C&&t<TL.H,hp=hand(c,lead),chg=sm((t-.2)/.9),k=t-TL.TH;
  /* brume argentée derrière Sasuke pour que le noir ressorte */
  g.globalCompositeOperation="lighter";
  if(t<TL.H){const hz=sm(t/.5)*(1-sm((t-TL.TH)/.4));dot(S.G,c.x,c.y,A.w*(1.7+.15*Math.sin(t*14)),.2*hz);dot(S.G,hp.x,hp.y,A.w*1.1,.25*hz*chg)}
  g.globalCompositeOperation="source-over";
  /* particules noires qui s'échappent de l'énergie */
  if(t<TL.TH+.3)for(const q of ptc){const f=(t*.7+q.ph)%1;const px=hp.x+Math.cos(q.a)*q.v*A.w*.5*f,py=hp.y+Math.sin(q.a)*q.v*A.w*.5*f-A.h*.4*f;
   g.globalAlpha=(1-f)*.9*chg;g.fillStyle="#050507";g.beginPath();g.arc(px,py,q.s*SC*(1-f*.4),0,TAU);g.fill();g.globalAlpha*=.6;g.lineWidth=1;g.strokeStyle="#d8d8dc";g.stroke()}
  /* ailes + dizaines de décharges autour du bras + sphère */
  if(t<TL.TH+.25){const wa=sm((t-.15)/.5)*(1-sm((t-TL.TH)/.25));wings(c.x,c.y,t,wa);
   if(!lo||Math.random()<.5)for(let i=0;i<(lo?8:22)*chg;i++){const f=Math.random(),bx=lerp(c.x,hp.x,f),by=lerp(c.y,hp.y,f),an=R(0,TAU),L=A.w*R(.3,.9);bolt(g,bx,by,bx+Math.cos(an)*L,by+Math.sin(an)*L,A.w*.06,Math.max(1,2.2*SC),.8*chg,0)}
   orb(hp.x,hp.y,Math.max(22,A.w*.42)*(.12+.88*chg)*(1+.06*Math.sin(t*50)),1)}
  /* charge : longue traînée de foudre noire et blanche qui se ramifie */
  if(t>=TL.C&&t<TL.TH+.05)hist.push({x:c.x,y:c.y,t});
  while(hist.length&&t-hist[0].t>.5)hist.shift();
  for(let i=1;i<hist.length;i++){const p0=hist[i-1],p1=hist[i],ag=Math.max(0,1-(t-p1.t)/.5),fr=i/hist.length;
   g.globalAlpha=ag*.9;g.lineCap="round";g.lineWidth=(10+fr*A.h*.4)*SC;g.strokeStyle="#000";g.beginPath();g.moveTo(p0.x,p0.y);g.lineTo(p1.x,p1.y);g.stroke();
   g.globalAlpha=ag;g.lineWidth=(3+fr*A.h*.1)*SC;g.strokeStyle="#fff";g.beginPath();g.moveTo(p0.x,p0.y);g.lineTo(p1.x,p1.y);g.stroke();
   if(!lo&&i%2==0){const an=R(0,TAU),L=A.h*R(.5,1.2);bolt(g,p1.x,p1.y,p1.x+Math.cos(an)*L,p1.y+Math.sin(an)*L,12*SC,2*SC,ag*.85,1)}}
  /* IMPACT */
  if(k>=0){const f=Math.max(0,1-k/1.2),fl=Math.max(0,1-k/.3);
   g.globalCompositeOperation="lighter";if(fl>0){g.globalAlpha=fl*.95;g.fillStyle="#fff";g.fillRect(0,0,W,H)}dot(S.G,Tg.x,Tg.y,Math.max(W,H)*.4*ease(k/.35),f*.9);
   g.globalCompositeOperation="source-over";
   const bk=Math.max(0,1-k/.8),br=Math.max(10,T0.w*(1+3.5*ease(k/.5))),bgm=g.createRadialGradient(Tg.x,Tg.y,0,Tg.x,Tg.y,br);bgm.addColorStop(0,`rgba(0,0,0,${.92*bk})`);bgm.addColorStop(.7,`rgba(8,8,12,${.6*bk})`);bgm.addColorStop(1,"rgba(0,0,0,0)");g.globalAlpha=1;g.fillStyle=bgm;g.beginPath();g.arc(Tg.x,Tg.y,br,0,TAU);g.fill();
   /* vague d'énergie circulaire qui traverse le terrain */
   for(let i=0;i<3;i++){const q=(k-i*.12)/1.1;if(q<=0||q>=1)continue;const rr=Math.hypot(W,H)*.75*ease(q);
    g.globalAlpha=(1-q)*.95;g.lineWidth=(30-i*8)*(1-q)*SC+3;g.strokeStyle="#000";g.beginPath();g.arc(Tg.x,Tg.y,rr,0,TAU);g.stroke();
    g.lineWidth=(12-i*3)*(1-q)*SC+1.5;g.strokeStyle=i%2?"#c9c9ce":"#fff";g.beginPath();g.arc(Tg.x,Tg.y,rr,0,TAU);g.stroke()}
   /* éclairs noirs et blancs : au sol et dans toutes les directions */
   if(k<.9){const n=lo?4:9;for(let i=0;i<n;i++){const an=R(0,TAU),L=Math.max(W,H)*R(.25,.6)*ease(k/.25);bolt(g,Tg.x,Tg.y,Tg.x+Math.cos(an)*L,Tg.y+Math.sin(an)*L,22*SC,(7-3*k)*SC+1,f,2)}
    for(let s=-1;s<=1;s+=2)for(let j=0;j<(lo?2:4);j++){const L=W*.6*ease(k/.3);bolt(g,Tg.x,GYt-j*4,Tg.x+s*L*R(.6,1),GYt+R(-14,14)*SC,16*SC,(6-j)*SC*(1-k/1.1)+1,f,2)}}
   for(const cr of cracks){const L=W*.2*cr.l*ease(k/.25);line(g,Tg.x,GYt,Tg.x+Math.cos(cr.a)*L,GYt+Math.sin(cr.a)*L*.3,9*SC*f+1,"#000",f);line(g,Tg.x,GYt,Tg.x+Math.cos(cr.a)*L,GYt+Math.sin(cr.a)*L*.3,3*SC*f+.5,"#fff",f)}
   /* décharges résiduelles autour de l'adversaire à terre */
   if(k>.5&&k<2.1&&Math.random()<.5){const lx=Tg.x+ux*70,ly=Tg.y+uy*70+T0.h*.12,an=R(0,TAU),L=T0.w*R(.4,1);bolt(g,lx+R(-.3,.3)*T0.w,ly+R(-.2,.2)*T0.h,lx+Math.cos(an)*L,ly+Math.sin(an)*L*.6,8*SC,2*SC,Math.min(1,(2.1-k)),1)}}
  g.globalAlpha=1;g.globalCompositeOperation="source-over";requestAnimationFrame(frame)}requestAnimationFrame(frame)});
 try{tone(55,0,TL.C,"sawtooth",.05,130);noise(0,TL.C,.05);
  for(let i=0;i<26;i++){noise(.2+i*.05,.05,.1+.004*i);tone(500+i*60,.2+i*.05,.05,"sawtooth",.035,200)}
  for(let i=0;i<4;i++){noise(.3+i*.35,.25,.13)}
  noise(TL.C,.3,.4);tone(2000,TL.C,.26,"sawtooth",.12,180);tone(160,TL.C,.26,"square",.12,500);
  noise(TL.TH,1.5,.85);tone(48,TL.TH,1.7,"sine",.42,18);tone(1900,TL.TH,.4,"sawtooth",.26,90);tone(120,TL.TH,.6,"square",.28,32);
  for(let i=0;i<14;i++){noise(TL.TH+.3+i*.12,.05,.1);tone(1200+i*40,TL.TH+.3+i*.12,.05,"sawtooth",.04,200)}}catch(e){}
 setTimeout(()=>{try{el.animate([{filter:"brightness(3.2) saturate(0) drop-shadow(0 0 18px #fff)"},{filter:"brightness(.6) grayscale(1)",offset:.3},{filter:"none"}],{duration:1000});if(!lo){nShake(el);nShake(a)}}catch(e){}},TL.TH*1000);
 try{await done}catch(e){console.error("[sasuke-fx] lament",e)}
 finally{try{mvA.cancel();mvT.cancel();fkA.cancel()}catch(e){}root.remove();a.style.zIndex=prevZ}};

/* aperçu des formes dans la fiche (js/ui/form-view.js) */
(window.FORMVIEW=window.FORMVIEW||{})[NAME]=[
 {n:"Sharingan",apply:P=>doShg(P)},
 {n:"Marque maudite",apply:P=>{P.cmk=1;permAll(P,CM_STATS);P.artO=P.sh?ART1S:ART1}},
 {n:"Marque maudite niv. 2",apply:P=>doCm2(P)}];

})();
