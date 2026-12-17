/* =====================================================================
   FREEZER (LR, booster Permanent) — kit, passifs, transformations (2e puis 3e forme, avec vidéos) et animations
   À charger APRÈS js/items/permanent-kits.js (voir FILES dans js/accounts/accounts.js).

   1re FORME
     Base      « Death beam » : 75 % de l'Att. spé, perfore 70 % de la défense
     Avancée   « Uppercut et lancer de queue » : 100 % de l'Attaque puis 15 % de l'Attaque + immobilise 1 tour (recharge : 2 tours)
     Ultime    « Supernova » : 300 % de l'Att. spé sur 3 ennemis
     Passif    1 soldat de Freezer à chaque fin de tour (plus aucun une fois transformé) · enchaîne avec Death beam quand un allié utilise son ultime
               À la fin du tour : se transforme en 2e forme (+10 % de toutes les stats). Si Dodoria et Zarbon sont dans l'équipe,
               il ne se transforme pas tant qu'il n'est pas seul (ses soldats invoqués ne comptent pas)
   2e FORME (base inchangée)
     Avancée   « Death fork » : 120 % de l'Attaque sur 1 ennemi + hémorragie 3 tours (comme saigner, mais chaque soin lui fait PERDRE des PV)
     Ultime    « Death storm » : 190 % de l'Att. spé sur tous les ennemis, immobilise 2 d'entre eux
     Passifs   Fin du tour suivant : 3e forme (+10 % de toutes les stats)
               Attaquer un ennemi qui a de la réduction de dégâts = coup critique garanti
               Tuer un ennemi : 10 % de réduction de dégâts pour le reste du combat (conservée à la transformation suivante)
   3e FORME (base inchangée)
     Avancée   « Barrage et boule de ki » : 100 % de l'Attaque puis 90 % de l'Att. spé sur 1 ennemi
     Ultime    « Pluie de Death beams » : 40 coups de 5 % de l'Att. spé (200 %) sur 1 ennemi
     Passifs   Fin du tour suivant : forme finale (+10 % de toutes les stats, vidéo + illustration)
               20 % de coup critique · un ennemi sous 50 % de PV : attaque de base automatique (1 fois par tour)
               un ennemi sous 20 % de PV : attaque ultime automatique sur lui (1 fois par combat)
   FORME FINALE
     Base      « Psycho blast » : 110 % de l'Attaque sur 1 ennemi + 1 stack de prison
     Avancée   « Death Wave » : 135 % de l'Att. spé sur 2 ennemis, perfore 20 % + 1 stack de prison (recharge : 2 tours)
     Ultime    « Death ball » : 315 % de l'Att. spé sur 3 ennemis
     Passifs   Bouton « 100 % » (action libre, seulement en 1 contre 1) : vidéo + illustration, toutes les stats +20 %
               Survit une fois à un coup mortel avec 1 PV et renvoie 70 % des dégâts reçus à l'ennemi qui a le moins de PV
               Exécute un ennemi (hors boss) sous 10 % de PV (télékinésie) puis se soigne de 30 % de ses PV
               3 stacks de prison : « Sphère de prison » automatique sur l'ennemi le plus puissant (110 % Att. spé, immobilise 1 tour)
               Une fois en forme finale : la musique de combat change (assets/audio/freezer-final.mp3, gérée dans miku.js)
   FORME 100 % (bouton « 100 % » de la forme finale)
     Base      « Barrage et coup de pied » : 110 % de l'Attaque sur 1 ennemi, Vitesse +10 % pendant 2 tours
     Avancée   « Death saucer » : 110 % de l'Att. spé sur 1 ennemi ; 50 % de chances que le disque revienne (au hasard sur Freezer
               ou sur l'ennemi) pour 40 % de l'Att. spé de Freezer (recharge : 2 tours)
     Ultime    « Death ball » (inchangée)
     Passif    Sous 15 % de ses PV : vidéo automatique puis rayon rose géant sur un ennemi (300 % de l'Att. spé), 1 fois par combat
   Pour équilibrer : modifie ST (stats, coût de l'ultime) et les pourcentages P(...) dans les kits ci-dessous.
   FICHIERS À AJOUTER AU JEU
     assets/images/freezer-2.jpg · -3.jpg · -4.jpg · freezer-100.jpg · supernova.webp — assets/video/freezer-transformation.mp4 · -2 · -3 · -4.mp4 — assets/audio/freezer-final.mp3 — assets/video/freezer-attaque-finale.mp4
   ===================================================================== */
(function(){
"use strict";
if(typeof KITS=="undefined"||typeof POOL=="undefined"||!window.SOLO||typeof NV=="undefined")return;
const card=POOL.find(c=>c.n=="Freezer");if(!card)return;
const {AL,FO,live,rnd,STK}=window.SOLO;
const addB=(u,k,m,t)=>window.SOLO.addB(u,k,m,t);
const P=p=>Math.round(p*.6),wait=ms=>new Promise(r=>setTimeout(r,ms));
const lg=s=>{if(B)B.log.push(s)},Q=e=>{(B.fr=B.fr||[]).push(e)};
const isFz=u=>!!u&&u.n=="Freezer"&&!u.isCl;
const V_TRF="assets/video/freezer-transformation.mp4",V_TRF3="assets/video/freezer-transformation-2.mp4",V_TRF4="assets/video/freezer-transformation-3.mp4",V_TRF100="assets/video/freezer-transformation-4.mp4",V_RAGE="assets/video/freezer-attaque-finale.mp4",ART2="frz2",ART3="frz3",ART4="frz4",ART5="frz5",ART2S="frz2s",ART3S="frz3s",ART4S="frz4s",ART5S="frz5s";

/* ---------- Kit (stats à équilibrer ici) ---------- */
const ST={mh:95,atk:80,spa:90,def:55,sdf:55,spd:75,nd:250};
PS.pfz=["Armée de Freezer","Tant qu’il n’est pas transformé, à la fin de chaque tour : invoque 1 soldat de Freezer. Si Dodoria et Zarbon sont tous les deux dans son équipe, chaque ultime utilisé par un allié déclenche aussi une attaque de base de Freezer (s’il peut agir)."];
PS.pfz2=["Seconde forme","À la fin du tour : se transforme en 2e forme (nouvelle apparence, +10 % dans toutes les stats). Si Dodoria et Zarbon sont dans l’équipe, il ne se transforme pas tant qu’il n’est pas seul (les soldats qu’il invoque ne comptent pas)"];
PS.pfz3=["Chasseur implacable","En 2e forme, attaquer un ennemi qui réduit les dégâts qu’il reçoit lui inflige un coup critique garanti. Tuer un ennemi lui donne 10 % de réduction de dégâts pour le reste du combat, bonus conservé lors des transformations suivantes."];
PS.pfz4=["Troisième forme","À la fin du tour : se transforme en 3e forme (nouvelle apparence, nouvelles attaques, +10 % dans toutes les stats)"];
PS.pfz5=["Dernière transformation","À la fin du tour : se transforme en forme finale (nouvelle apparence, +10 % dans toutes les stats)"];
PS.pfz7=["Bouton « 100 % »","Action libre utilisable seulement en 1 contre 1 : libère 100 % de sa puissance (vidéo, nouvelle apparence, toutes les stats +20 %) sans perdre son tour. À partir de la forme finale, la musique de combat change"];
PS.pfz8=["Orgueil de l’empereur","La première fois qu’il subirait des dégâts mortels : il survit avec 1 PV et inflige 70 % des dégâts reçus à l’ennemi qui a le moins de PV"];
PS.pfz9=["Exécution télékinétique","Quand sa résurrection inflige des dégâts, exécute la cible (hors boss) si ces dégâts la font passer sous 10 % de PV, puis se soigne de 30 % de ses PV"];
PS.pfz10=["Prison psychique","Ses attaques de base et avancée donnent 1 stack de prison. À 3 stacks : lance automatiquement « Sphère de prison » sur l’ennemi le plus puissant (110 % de l’att. spé, immobilise 1 tour)"];
PS.pfz11=["Instinct de tueur","20 % de chances de coup critique"];
PS.pfz12=["Dernier souffle","Sous 15 % de ses PV, déclenche automatiquement (1 fois par combat) une attaque finale : vidéo, puis un rayon rose géant sur un ennemi (300 % de l’attaque spéciale)"];
PS.pfz6=["Instinct de tueur","20 % de chances de coup critique. Quand un ennemi passe sous 50 % de PV, utilise automatiquement son attaque de base sur lui (1 fois par tour). Quand un ennemi passe sous 20 % de PV, utilise automatiquement son attaque ultime sur lui (1 fois par combat)"];
KITS[card.n]={mh:ST.mh,atk:ST.atk,spa:ST.spa,def:ST.def,sdf:ST.sdf,spd:ST.spd,ps:["pfz","pfz2"],mv:[
 {k:0,t:"s",nm:"Death beam",pw:P(75),pen:.7,so:1,pre:1,vfx:"fzBeam",ds:"Inflige 75 % de l’attaque spéciale et ignore 70 % de la défense spéciale de la cible"},
 {k:1,t:"p",nm:"Uppercut et lancer de queue",pw:P(100),cd:2,so:1,pre:1,vfx:"fzCombo",fzc:1,ds:"Inflige 100 % de l’attaque puis 15 % de l’attaque et immobilise la cible 1 tour"},
 {k:2,t:"s",nm:"Supernova",pw:P(300),aoe:3,so:1,pre:1,vfx:"fzSuper",ds:"Inflige 300 % de l’attaque spéciale à 3 ennemis"}]};
/* attaques de la 2e forme (la base « Death beam » reste la même) */
const DF={k:1,t:"p",nm:"Death fork",pw:P(120),cd:2,so:1,pre:1,vfx:"fzFork",fzf:1,ds:"Inflige 120 % de l’attaque à 1 ennemi et lui inflige une hémorragie pendant 3 tours (comme saigner, mais chaque fois qu’il essaie de se soigner il perd des PV)"};
const AD3={k:1,t:"p",nm:"Barrage et boule de ki",pw:P(100),cd:2,so:1,pre:1,vfx:"fzBarrage",fzb:1,ds:"Inflige 100 % de l’attaque puis 90 % de l’attaque spéciale à 1 ennemi : barrage de coups, puis grosse boule de ki rose"};
const UL3={k:2,t:"s",nm:"Pluie de Death beams",pw:P(5),hits:40,so:1,pre:1,vfx:"fzRafale",ds:"Inflige 40 coups de 5 % de l’attaque spéciale (200 % au total) à 1 ennemi : une pluie de rayons violets concentrés"};
/* attaques de la forme finale */
const PB={k:0,t:"p",nm:"Psycho blast",pw:P(110),so:1,pre:1,vfx:"fzPsy",fzp:1,ds:"Inflige 110 % de l’attaque à 1 ennemi et donne 1 stack de prison"};
const DW={k:1,t:"s",nm:"Death Wave",pw:P(135),aoe:2,pen:.2,cd:2,so:1,pre:1,vfx:"fzWave",fzw:1,ds:"Inflige 135 % de l’attaque spéciale à 2 ennemis, ignore 20 % de leur défense spéciale et donne 1 stack de prison"};
const DB={k:2,t:"s",nm:"Death ball",pw:P(315),aoe:3,so:1,pre:1,vfx:"fzBall",ds:"Inflige 315 % de l’attaque spéciale à 3 ennemis"};
const PR={k:3,t:"s",nm:"Sphère de prison",pw:P(110),imm:1,so:1,pre:1,vfx:"fzPrison",fzpr:1,ds:"Inflige 110 % de l’attaque spéciale à l’ennemi le plus puissant et l’immobilise 1 tour"};
const BTN={k:4,t:"s",nm:"100 %",so:1,sup:1,self:1,fa:"fz100",sm:"1 contre 1",ds:"Libère 100 % de sa puissance : nouvelle apparence et toutes les stats +20 %. Utilisable sans perdre son tour, uniquement en 1 contre 1 (Freezer seul contre 1 ennemi)"};
/* attaques de la forme 100 % (l'ultime « Death ball » reste la même) */
const B100={k:0,t:"p",nm:"Barrage et coup de pied",pw:P(110),so:1,pre:1,vfx:"fz100b",fz100b:1,ds:"Inflige 110 % de l’attaque à 1 ennemi et augmente la vitesse de Freezer de 10 % pendant 2 tours"};
const SAUC={k:1,t:"s",nm:"Death saucer",pw:P(110),cd:2,so:1,pre:1,vfx:"fzSaucer",fzsc:1,ds:"Inflige 110 % de l’attaque spéciale à 1 ennemi. 50 % de chances que le disque revienne, au hasard sur Freezer lui-même ou sur l’ennemi (40 % de l’attaque spéciale de Freezer)"};
const DS={k:2,t:"s",nm:"Death storm",pw:P(190),aoe:6,so:1,pre:1,vfx:"fzStorm",fzs:1,ds:"Inflige 190 % de l’attaque spéciale à tous les ennemis et en immobilise 2 d’entre eux"};
card.kit=1;
const _mkU=mkU;
mkU=function(c,side,sh){const u=_mkU(c,side,sh);
 if(c.n==card.n){u.need=Math.round(ST.nd*NDM);u.ndr=u.need/u.mh;u.fbf=u.fbf||[];u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd}}
 return u};

/* illustration de la 2e forme (u.artO) */
window.FREEZER_FX_DATA={wait,V_TRF,V_TRF3,V_TRF4,V_TRF100,V_RAGE,ART2,ART3,ART4,ART5,ART2S,ART3S,ART4S,ART5S};
const FREEZER_FX=()=>window.FREEZER_FX;
const flash=(...a)=>FREEZER_FX().flash(...a);
const execAnim=(...a)=>FREEZER_FX().execAnim(...a);
const counterFx=(...a)=>FREEZER_FX().counterFx(...a);
const rageAnim=(...a)=>FREEZER_FX().rageAnim(...a);
const scene=(...a)=>FREEZER_FX().scene(...a);

function boost(u,m){u.fst=u.fst||{};for(const k of STK)u.fst[k]=(u.fst[k]||1)*(m||1.1)}
async function transform(u,f){const b=B;if(!b||u.hp<=0)return;
 await (window.SGHUSH||(f=>f()))(()=>scene(f));if(B!==b)return;
 applyForm(u,f);
 rb();try{flash(500,"#e8c0ff",.7)}catch(e){}}
/* applique une forme (sans animation) : utilisée par transform() et par l'aperçu des formes de la fiche */
function applyForm(u,f){
 boost(u);const ps=u.ps||[];
 if(f==2){u.artO=u.sh?ART2S:ART2;
  u.mv=u.mv.map((m,i)=>i==1?{...DF}:i==2?{...DS}:m);   /* Death fork + Death storm, la base ne change pas */
  u.ps=[...ps.filter(x=>x!="pfz"&&x!="pfz2"),...["pfz3","pfz4"].filter(x=>!ps.includes(x))];
  u.fx="👹 2e forme";lg(`👹 ${u.n} se transforme en 2e forme (toutes les stats +10 %) : Death fork et Death storm`)}
 else if(f==3){u.artO=u.sh?ART3S:ART3;
  u.mv=u.mv.map((m,i)=>i==1?{...AD3}:i==2?{...UL3}:m);  /* Barrage et boule de ki + Pluie de Death beams */
  u.ps=[...ps.filter(x=>x!="pfz3"&&x!="pfz4"),...["pfz5","pfz6"].filter(x=>!ps.includes(x))];u.k3=1;
  u.fx="👹 3e forme";lg(`👹 ${u.n} se transforme en 3e forme (toutes les stats +10 %) : Barrage et boule de ki, Pluie de Death beams`)}
 else{u.artO=u.sh?ART4S:ART4;
  const kit=[{...PB},{...DW},{...DB}];kit[4]={...BTN};u.mv=kit;                      /* Psycho blast, Death Wave, Death ball + bouton « 100 % » */
  u.ps=[...ps.filter(x=>x!="pfz3"&&x!="pfz4"&&x!="pfz5"&&x!="pfz6"),...["pfz11","pfz7","pfz8","pfz9","pfz10"].filter(x=>!ps.includes(x))];u.k4=1;u.prs=0;
  if(B)B.fzOst=1;                                                                             /* musique de combat de la forme finale (voir miku.js) */
  u.fx="👹 Forme finale";lg(`👹 ${u.n} atteint sa forme finale (toutes les stats +10 %) : Psycho blast, Death Wave, Death ball, bouton « 100 % »`)}}


/* ---------- bouton « 100 % » (action libre, mv[4]) : seulement en 1 contre 1 ---------- */
const fz100OK=u=>{const b=B;return!!(b&&u&&isFz(u)&&u.k4&&!u.p100&&u.hp>0&&!(u.imm>0)&&live(AL(u)).length===1&&live(FO(u)).length===1)};
function apply100(u){u.p100=1;boost(u,1.2);u.artO=u.sh?ART5S:ART5;u.fx="🔥 100 %";if(u.mv[4])u.mv[4].sm="utilisé";
 u.mv=Object.assign([{...B100},{...SAUC},u.mv[2]],{4:u.mv[4]});          /* Barrage et coup de pied, Death saucer, Death ball (inchangée) */
 u.ps=[...(u.ps||[]).filter(x=>x!=="pfz10"),...["pfz12"].filter(x=>!(u.ps||[]).includes(x))];u.prs=0;lg(`🔥 ${u.n} libère 100 % de sa puissance (toutes les stats +20 %)`)}
async function transform100(u){const b=B;if(!b||u.hp<=0)return;
 await (window.SGHUSH||(f=>f()))(()=>scene(5));if(B!==b)return;   /* appelé tout de suite par le bouton : geste du joueur → plein écran autorisé */
 apply100(u);rb();try{flash(500,"#ffd0ec",.7)}catch(e){}}
async function freeAct100(u){const b=B;b.busy=1;try{await transform100(u)}catch(e){console.error("[freezer] 100 %",e)}finally{if(B===b)b.busy=0;rb()}}
const _av=av;
av=function(u){const a=_av.apply(this,arguments);try{if(u&&u.mv&&u.mv[4]&&u.mv[4].fa=="fz100"&&fz100OK(u)&&!a.includes(4))a.push(4)}catch(e){}return a};
const _btMove=btMove;
btMove=function(k){const b=B;
 if(k==4&&b&&b.cur&&b.cur.mv&&b.cur.mv[4]&&b.cur.mv[4].fa=="fz100"){
  if(!b.res||b.over||b.busy||!av(b.cur).includes(4))return;
  try{sfx("click")}catch(e){}freeAct100(b.cur);return}
 return _btMove.apply(this,arguments)};
const _btAI=btAI;
btAI=function(u){try{if(u&&u.mv&&u.mv[4]&&u.mv[4].fa=="fz100"&&fz100OK(u)){apply100(u);Q({trf:1,fn:()=>(window.SGHUSH||(f=>f()))(()=>scene(5))})}}catch(e){console.error("[freezer] ia",e)}
 return _btAI.apply(this,arguments)};
function labels(){const b=B;if(!b)return;for(const u of[...b.P,...b.E]){const m=u.mv&&u.mv[4];if(m&&m.fa=="fz100")m.sm=u.p100?"utilisé":fz100OK(u)?"prêt":"1 contre 1"}}

/* =====================================================================
   Hémorragie : comme saigner, mais chaque fois que la cible essaie de se soigner elle PERD autant de PV
   ===================================================================== */
function hemCheck(){const b=B;if(!b)return;
 for(const x of[...b.P,...b.E]){
  if(!(x.hem>0)||x.hp<=0){x.hemHp=x.hp;continue}
  if(x.hemHp!=null&&x.hp>x.hemHp){const h=x.hp-x.hemHp;x.hp=Math.max(0,x.hemHp-h);x.fx="🩸 −"+h;lg(`🩸 ${x.n} saigne : il essayait de se soigner (+${h}) et perd ${h} PV à la place`);if(x.hp<=0){try{ko(x)}catch(e){}}}
  x.hemHp=x.hp}}
const _render=render;
render=function(){try{hemCheck();labels()}catch(e){console.error("[freezer] hem",e)}return _render.apply(this,arguments)};
const _stx=stx;
stx=function(u){const h=_stx(u);try{
 const bo=[],ma=[];
 if(u.hem>0)ma.push(`🩸 Hémorragie : perd des PV à chaque soin (${u.hem} tour${u.hem>1?"s":""})`);
 if(u.fzRed>0)bo.push(`🛡️ Réduction de dégâts ${Math.round(u.fzRed*100)} % (reste du combat)`);
 if(isFz(u)&&u.k3)bo.push("🎯 Coup critique +20 %");
 if(isFz(u)&&u.k4)bo.push(`⛓️ Prison : ${u.prs||0}/3`);
 if(!bo.length&&!ma.length)return h;
 const H="<h4>⚠️ Malus actuels</h4>",i=h.indexOf(H);if(i<0)return h;
 let b1=h.slice(0,i),b2=h.slice(i+H.length,h.lastIndexOf("</div>"));const NO='<p class="hint" style="text-align:left">Aucun</p>';
 if(bo.length)b1=b1.replace(NO,"")+bo.map(x=>`<p>${x}</p>`).join("");
 if(ma.length)b2=b2.replace(NO,"")+ma.map(x=>`<p>${x}</p>`).join("");
 return b1+H+b2+"</div>"}catch(e){return h}};
if(typeof stfx=="function"){const _stfx=stfx;stfx=function(x){let h=_stfx(x);if(x.hem>0)h+='<var class="sf">🩸</var>';return h}}

/* =====================================================================
   Moteur : coup critique garanti, réduction de dégâts, 2e coup, ultime d'un allié, début et fin de tour
   ===================================================================== */
/* l'ennemi a-t-il une réduction de dégâts ? (réduction temporaire, passifs de réduction, barrière magique prête…) */
const hasRed=d=>{try{return d.prd>0||d.fzRed>0||(typeof has=="function"&&(has(d,"arm")||has(d,"voi")||has(d,"dkp")||(has(d,"mgb")&&!d.mgu)))}catch(e){return false}};
const _hit=hit;
hit=function(a,d,mv){const b=B;if(!b||!a||!d||!mv)return _hit.apply(this,arguments);
 let m=mv;
 if(isFz(a)){let cr=m.crit||0,ch=false;
  if(a.k3){cr+=.2;ch=true}                                                        /* 3e forme : 20 % de chances de coup critique */
  if(a.f2&&!a.f3&&a!==d&&hasRed(d)){cr=1;ch=true}                                              /* coup critique garanti contre une cible avec réduction de dégâts */
  if(ch)m={...m,crit:Math.min(1,cr)}}
 if(isFz(d)&&d.fzRed>0)m={...m,pw:(m.pw||0)*(1-d.fzRed)};                        /* 10 % de réduction de dégâts après un kill */
 const prev=b.fzK;b.fzK=a;let n;if(isFz(d))d.fzHp0=d.hp;
 try{n=_hit.call(this,a,d,m)}finally{b.fzK=prev;if(isFz(d))d.fzHp0=null}
 return n};
const _ko=ko;
/* forme finale : la première fois qu'il serait tué, il survit avec 1 PV et renvoie 70 % des dégâts reçus à l'ennemi qui a le moins de PV */
function fzSurvive(x){const b=B,took=x.fzHp0!=null?Math.max(1,x.fzHp0-x.hp):Math.max(1,Math.round(x.mh*.2));x.fzSurv=1;x.hp=1;x.fx="💥 1 PV";
 const F=live(FO(x));
 if(F.length){const t=F.reduce((m,z)=>z.hp<m.hp?z:m),dmg=Math.max(1,Math.round(took*.7));let n=dmg,ab=0;
  if(t.shd>0){ab=Math.min(Math.round(t.shd),n);t.shd=Math.max(0,t.shd-ab);n-=ab}
  t.hp-=n;try{dfx(t,n,ab,0)}catch(e){}
  lg(`💥 ${x.n} aurait dû mourir : il survit avec 1 PV et renvoie ${dmg} dégâts (70 % de ${took}) à ${t.n}`);
  Q({fn:()=>counterFx(x,t)});const prev=b.fzK;b.fzK=x;try{ko(t)}finally{b.fzK=prev}
  if(t.hp>0&&t.hp<t.mh*.1&&!t.boss&&!t.fzExe){t.fzExe=1;Q({fn:()=>execute(x,t)})}}
 else lg(`💥 ${x.n} survit avec 1 PV`)}
ko=function(x){
 if(x&&isFz(x)&&x.k4&&!x.fzSurv&&!x.dead&&x.hp<=0&&B&&!B.over){fzSurvive(x);return}
 const was=x&&x.dead,r=_ko.apply(this,arguments);
 try{const b=B,k=b&&b.fzK;
  if(!was&&x&&x.dead&&k&&isFz(k)&&k.f2&&k.hp>0&&k.side!==x.side&&!k.fzKd){k.fzKd=1;k.fzRed=.1;k.fx="🛡️ −10 %";lg(`🛡️ ${k.n} a tué ${x.n} : 10 % de réduction de dégâts pour le reste du combat`)}}catch(e){}
 return r};

const _da=doAct;
doAct=function(u,k,t){const b=B,mv=u&&u.mv&&u.mv[k];
 const r=_da.apply(this,arguments);
 try{
  /* 1re forme — Uppercut et lancer de queue : 100 % puis 15 % de l'attaque + immobilise 1 tour */
  if(mv&&mv.fzc&&isFz(u)){
   for(const x of[...(b.ht||[])]){if(x===u||!x||x.hp<=0||x.side===u.side)continue;
    const n=hit(u,x,{k:3,t:"p",nm:"Lancer de queue",pw:P(15),noTwo:1,chn:1,noCl:1});
    if(x.hp>0){x.imm=Math.max(x.imm||0,1);x.fx="⛓️ Immobilisé"}
    lg(`🐍 ${u.n} lance ${x.n} avec sa queue (−${n})${x.hp>0?" · immobilisé 1 tour":""}`)}}
  /* 2e forme — Death fork : hémorragie 3 tours */
  if(mv&&mv.fzf&&isFz(u)){
   for(const x of[...(b.ht||[])]){if(x===u||!x||x.hp<=0||x.side===u.side)continue;
    x.hem=Math.max(x.hem||0,3);x.hemHp=x.hp;x.fx="🩸 Hémorragie";lg(`🩸 ${x.n} est empalé : hémorragie pendant 3 tours (chaque soin lui fait perdre des PV)`)}}
  /* 2e forme — Death storm : immobilise 2 ennemis touchés */
  if(mv&&mv.fzs&&isFz(u)){
   const L=[...(b.ht||[])].filter(x=>x&&x!==u&&x.hp>0&&x.side!==u.side).sort(()=>Math.random()-.5).slice(0,2);
   L.forEach(x=>{x.imm=Math.max(x.imm||0,1);x.fx="⛓️ Immobilisé"});
   if(L.length)lg(`⛓️ ${u.n} : Death storm immobilise ${L.map(x=>x.n).join(" et ")} (1 tour)`)}
  /* 3e forme — Barrage et boule de ki : 100 % de l'attaque puis 90 % de l'attaque spéciale */
  if(mv&&mv.fzb&&isFz(u)){
   for(const x of[...(b.ht||[])]){if(x===u||!x||x.hp<=0||x.side===u.side)continue;
    const n=hit(u,x,{k:3,t:"s",nm:"Boule de ki rose",pw:P(90),noTwo:1,chn:1,noCl:1});
    lg(`🌸 ${u.n} jette une grosse boule de ki rose sur ${x.n} (−${n})`)}}
  /* forme finale — Psycho blast / Death Wave : 1 stack de prison ; à 3 stacks : Sphère de prison sur l'ennemi le plus puissant */
  if(mv&&(mv.fzp||mv.fzw)&&isFz(u)&&u.hp>0){u.prs=(u.prs||0)+1;u.fx="⛓️ Prison "+u.prs+"/3";
   if(u.prs>=3){u.prs=0;const F=live(FO(u));
    if(F.length){const x=F.reduce((m,z)=>(z.atk+z.spa+z.mh)>(m.atk+m.spa+m.mh)?z:m);
     Q({u,k:3,t:x,txt:`${u.n} : 3 stacks de prison, il emprisonne ${x.n} dans une sphère dorée`,mvx:{...PR,k:3,noTwo:1,chn:1,auto:1}})}}}
  if(mv&&mv.fzpr&&isFz(u)){for(const x of[...(b.ht||[])]){if(x&&x.hp>0&&x.side!==u.side){x.imm=Math.max(x.imm||0,1);x.fx="⛓️ Immobilisé"}}}
  /* 100 % — Barrage et coup de pied : vitesse +10 % pendant 2 tours */
  if(mv&&mv.fz100b&&isFz(u)&&u.hp>0){addB(u,"spd",1.1,2);u.fx="⚡ Vitesse +10 %"}
  /* 100 % — Death saucer : 50 % de chances que le disque revienne (au hasard sur Freezer ou sur l'ennemi) pour 40 % de l'att. spé */
  if(mv&&mv.fzsc&&isFz(u)){u.fzRet=null;
   const x=[...(b.ht||[])].find(z=>z&&z!==u&&z.side!==u.side);
   if(x&&Math.random()<.5){const self=Math.random()<.5,tg=self?u:x;
    if(tg.hp>0){u.fzRet=self?"self":"enemy";const n=hit(u,tg,{k:3,t:"s",nm:"Retour du disque",pw:P(40),noTwo:1,chn:1,noCl:1});
     lg(`💿 Le disque revient sur ${self?u.n+" lui-même":x.n} (−${n})`)}}}
  /* un allié utilise son ultime : Freezer enchaîne avec son attaque de base */
  if(mv&&k==2&&!isFz(u)&&b&&!b.over){
   const team=live(AL(u)),hasZarbon=team.some(z=>/^(Zarbon|Super Zarbon|Dodoria et Zarbon)/.test(z.n)),hasDodoria=team.some(z=>/^Dodoria/.test(z.n));
   if(hasZarbon&&hasDodoria)for(const fz of team.filter(isFz)){if(fz===u||fz.hp<=0||fz.imm>0||!fz.mv||!fz.mv[0])continue;
    const F=live(FO(u));if(!F.length)continue;
    Q({u:fz,k:3,t:rnd(F),txt:`${fz.n} : ${u.n} a utilisé son ultime, il enchaîne avec son attaque de base`,mvx:{...fz.mv[0],k:3,noTwo:1,chn:1}})}}
 }catch(e){console.error("[freezer] doAct",e)}
 try{autoCheck()}catch(e){console.error("[freezer] auto",e)}
 return r};

async function rage(u,x){const b=B;if(!b||b.over||u.hp<=0)return;
 lg(`🔥 ${u.n} est sous 15 % de PV : il déchaîne son attaque finale !`);
 await (window.SGHUSH||(f=>f()))(()=>scene(6));if(B!==b||u.hp<=0)return;
 const F=live(FO(u));if(!F.length)return;if(!(x&&x.hp>0))x=F.reduce((m,z)=>(z.atk+z.spa+z.mh)>(m.atk+m.spa+m.mh)?z:m);
 await (window.SGHUSH||(f=>f()))(()=>rageAnim(u,x));if(B!==b)return;
 if(x.hp>0){const n=hit(u,x,{k:3,t:"s",nm:"Rayon final",pw:P(300),noTwo:1,chn:1,noCl:1});lg(`🌸 ${u.n} balaie ${x.n} d'un rayon rose géant (−${n})`)}
 rb();chkOver()}
async function execute(u,x){const b=B;if(!b||b.over||u.hp<=0||x.hp<=0||u.imm>0)return;
 lg(`🫳 ${u.n} lève le poing : ${x.n} est exécuté par télékinésie`);
 await (window.SGHUSH||(f=>f()))(()=>execAnim(u,x));if(B!==b)return;
 if(x.hp>0){const dmg=Math.round(x.hp);x.hp=0;try{dfx(x,dmg,0,0)}catch(e){}const prev=b.fzK;b.fzK=u;try{ko(x)}finally{b.fzK=prev}}
 const hh=Math.min(u.mh-u.hp,Math.round(u.mh*.3));if(hh>0&&!(u.bld>0)){u.hp+=hh;u.fx="💚+"+hh;lg(`💚 ${u.n} se soigne de ${hh} PV`)}
 rb();chkOver()}

/* 3e forme : ennemi sous 50 % de PV → attaque de base automatique (1 fois par tour) ; ennemi sous 20 % → ultime automatique (1 fois par combat) */
function autoCheck(){const b=B;if(!b||b.over)return;
 for(const fz of[...b.P,...b.E]){if(!isFz(fz)||!fz.k3||fz.hp<=0||fz.imm>0||!fz.mv||!fz.mv[2])continue;
  const F=live(FO(fz));if(!F.length)continue;
  if(fz.p100&&!fz.rageUsed&&fz.hp>0&&fz.hp<fz.mh*.15){                 /* 100 % : sous 15 % de PV → vidéo puis rayon rose géant (1 fois par combat) */
   fz.rageUsed=1;const x=F.reduce((m,z)=>(z.atk+z.spa+z.mh)>(m.atk+m.spa+m.mh)?z:m),o=fz;Q({fn:()=>rage(o,x)})}
  if(fz.k4)continue; /* L’exécution est réservée aux dégâts de la résurrection. */
  const l20=F.filter(x=>x.hp<x.mh*.2).sort((x,y)=>x.hp-y.hp)[0];
  if(l20&&!fz.autoUlt){fz.autoUlt=1;Q({u:fz,k:3,t:l20,txt:`${fz.n} : ${l20.n} est sous 20 % de PV, il lance aussitôt son attaque ultime sur lui !`,mvx:{...fz.mv[2],k:2,cd:0,auto:1}});continue}
  const l50=F.filter(x=>x.hp<x.mh*.5).sort((x,y)=>x.hp-y.hp)[0];
  if(l50&&fz.autoR!==b.round){fz.autoR=b.round;Q({u:fz,k:3,t:l50,txt:`${fz.n} : ${l50.n} est sous 50 % de PV, il enchaîne avec son attaque de base`,mvx:{...fz.mv[0],k:3,noTwo:1,chn:1,auto:1}})}}}

/* début de combat : Dodoria et Zarbon dans l'équipe → la transformation est bloquée jusqu'à ce que Freezer soit seul */
const _ki=kzInit;
kzInit=function(b){_ki(b);b.fzOst=0;
 for(const A of[b.P,b.E])for(const u of A){if(!isFz(u))continue;
  u.f2=0;u.f3=0;u.f4=0;u.f2R=null;u.f3R=null;u.k3=0;u.k4=0;u.prs=0;u.p100=0;u.fzSurv=0;u.fzHp0=null;u.rageUsed=0;u.fzRet=null;u.autoUlt=0;u.autoR=null;u.fzRed=0;u.fzKd=0;
  u.fzLock=A.some(z=>z!==u&&/^Dodoria/.test(z.n))&&A.some(z=>z!==u&&/^(Zarbon|Super Zarbon|Dodoria et Zarbon)/.test(z.n));
  if(u.fzLock)lg(`👹 ${u.n} : Dodoria et Zarbon sont là, il ne se transformera pas tant qu’il n’est pas seul`)}};

/* fin de tour : durée de l'hémorragie, 1 soldat de Freezer (1re forme seulement), puis transformations (2e forme, puis 3e forme, puis forme finale aux tours suivants) */
const _kt=kzTick;
kzTick=function(){const b=B;_kt.apply(this,arguments);if(!b||B!==b||b.over)return;
 for(const x of[...b.P,...b.E])if(x.hem>0){x.hem--;if(x.hem<=0)x.hemHp=null}
 for(const u of[...b.P,...b.E]){if(!isFz(u)||u.hp<=0)continue;
  const S=window.PERM&&PERM.T&&PERM.T.summonSoldiers;
  if(!u.f2&&S&&live(AL(u)).length<6){const o=u;Q({fn:()=>S(o,1)})}
  if(!u.f2){const others=live(AL(u)).filter(z=>z!==u&&z.n!="Soldat de Freezer");
   if(!u.fzLock||!others.length){u.f2=1;u.f2R=b.round;Q({fn:()=>transform(u,2)})}}
  else if(!u.f3&&u.f2R!=null&&b.round>u.f2R){u.f3=1;u.f3R=b.round;Q({fn:()=>transform(u,3)})}
  else if(u.f3&&!u.f4&&u.f3R!=null&&b.round>u.f3R){u.f4=1;Q({fn:()=>transform(u,4)})}}};
/* aperçu des formes dans la fiche (js/ui/form-view.js) : chaque forme est appliquée à la suite sur une copie */
(window.FORMVIEW=window.FORMVIEW||{})["Freezer"]=[
 {n:"2e forme",apply:P=>applyForm(P,2)},{n:"3e forme",apply:P=>applyForm(P,3)},{n:"Forme finale",apply:P=>applyForm(P,4)},{n:"100 %",apply:P=>apply100(P)}];
})();
