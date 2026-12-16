/* =====================================================================
   FREEZER (LR, booster Permanent) — kit, passifs, transformations (2e puis 3e forme, avec vidéos) et animations
   À charger APRÈS js/items/permanent-kits.js (voir FILES dans js/accounts/accounts.js).

   1re FORME
     Base      « Death beam » : 100 % de l'Att. spé, perfore 70 % de la défense
     Avancée   « Uppercut et lancer de queue » : 130 % de l'Attaque puis 20 % de l'Attaque + immobilise 1 tour (recharge : 2 tours)
     Ultime    « Supernova » : 400 % de l'Att. spé sur 3 ennemis
     Passif    1 soldat de Freezer à chaque fin de tour (plus aucun une fois transformé) · enchaîne avec Death beam quand un allié utilise son ultime
               À la fin du tour : se transforme en 2e forme (+10 % de toutes les stats). Si Dodoria et Zarbon sont dans l'équipe,
               il ne se transforme pas tant qu'il n'est pas seul (ses soldats invoqués ne comptent pas)
   2e FORME (base inchangée)
     Avancée   « Death fork » : 160 % de l'Attaque sur 1 ennemi + hémorragie 3 tours (comme saigner, mais chaque soin lui fait PERDRE des PV)
     Ultime    « Death storm » : 250 % de l'Att. spé sur tous les ennemis, immobilise 2 d'entre eux
     Passifs   Fin du tour suivant : 3e forme (+10 % de toutes les stats)
               Attaquer un ennemi qui a de la réduction de dégâts = coup critique garanti
               Tuer un ennemi : 10 % de réduction de dégâts pour le reste du combat (conservée à la transformation suivante)
   3e FORME (base inchangée)
     Avancée   « Barrage et boule de ki » : 130 % de l'Attaque puis 120 % de l'Att. spé sur 1 ennemi
     Ultime    « Pluie de Death beams » : 50 coups de 5 % de l'Att. spé (250 %) sur 1 ennemi
     Passifs   Fin du tour suivant : forme finale (+10 % de toutes les stats, vidéo + illustration)
               20 % de coup critique · un ennemi sous 50 % de PV : attaque de base automatique (1 fois par tour)
               un ennemi sous 20 % de PV : attaque ultime automatique sur lui (1 fois par combat)
   FORME FINALE
     Base      « Psycho blast » : 150 % de l'Attaque sur 1 ennemi + 1 stack de prison
     Avancée   « Death Wave » : 180 % de l'Att. spé sur 2 ennemis, perfore 20 % + 1 stack de prison (recharge : 2 tours)
     Ultime    « Death ball » : 420 % de l'Att. spé sur 3 ennemis
     Passifs   Bouton « 100 % » (action libre, seulement en 1 contre 1) : vidéo + illustration, toutes les stats +20 %
               Survit une fois à un coup mortel avec 1 PV et renvoie 70 % des dégâts reçus à l'ennemi qui a le moins de PV
               Exécute un ennemi (hors boss) sous 20 % de PV (télékinésie) puis se soigne de 30 % de ses PV
               3 stacks de prison : « Sphère de prison » automatique sur l'ennemi le plus puissant (150 % Att. spé, immobilise 1 tour)
               Une fois en forme finale : la musique de combat change (assets/audio/freezer-final.mp3, gérée dans miku.js)
   FORME 100 % (bouton « 100 % » de la forme finale)
     Base      « Barrage et coup de pied » : 150 % de l'Attaque sur 1 ennemi, Vitesse +10 % pendant 2 tours
     Avancée   « Death saucer » : 145 % de l'Att. spé sur 1 ennemi ; 50 % de chances que le disque revienne (au hasard sur Freezer
               ou sur l'ennemi) pour 50 % de l'Att. spé de Freezer (recharge : 2 tours)
     Ultime    « Death ball » (inchangée)
     Passif    Sous 15 % de ses PV : vidéo automatique puis rayon rose géant sur un ennemi (400 % de l'Att. spé), 1 fois par combat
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
PS.pfz=["Armée de Freezer","Tant qu’il n’est pas transformé, à la fin de chaque tour : invoque 1 soldat de Freezer. Quand un allié utilise son attaque ultime, Freezer enchaîne aussitôt avec son attaque de base"];
PS.pfz2=["Seconde forme","À la fin du tour : se transforme en 2e forme (nouvelle apparence, +10 % dans toutes les stats). Si Dodoria et Zarbon sont dans l’équipe, il ne se transforme pas tant qu’il n’est pas seul (les soldats qu’il invoque ne comptent pas)"];
PS.pfz3=["Chasseur implacable","Attaquer un ennemi qui a de la réduction de dégâts lui donne un coup critique garanti. Tuer un ennemi donne 10 % de réduction de dégâts pour le reste du combat (conservée à la transformation suivante)"];
PS.pfz4=["Troisième forme","À la fin du tour : se transforme en 3e forme (nouvelle apparence, nouvelles attaques, +10 % dans toutes les stats)"];
PS.pfz5=["Dernière transformation","À la fin du tour : se transforme en forme finale (nouvelle apparence, +10 % dans toutes les stats)"];
PS.pfz7=["Bouton « 100 % »","Action libre utilisable seulement en 1 contre 1 : libère 100 % de sa puissance (vidéo, nouvelle apparence, toutes les stats +20 %) sans perdre son tour. À partir de la forme finale, la musique de combat change"];
PS.pfz8=["Orgueil de l’empereur","La première fois qu’il subirait des dégâts mortels : il survit avec 1 PV et inflige 70 % des dégâts reçus à l’ennemi qui a le moins de PV"];
PS.pfz9=["Exécution télékinétique","Exécute tout ennemi (hors boss) qui passe sous 20 % de PV, puis se soigne de 30 % de ses PV"];
PS.pfz10=["Prison psychique","Ses attaques de base et avancée donnent 1 stack de prison. À 3 stacks : lance automatiquement « Sphère de prison » sur l’ennemi le plus puissant (150 % de l’att. spé, immobilise 1 tour)"];
PS.pfz11=["Instinct de tueur","20 % de chances de coup critique"];
PS.pfz12=["Dernier souffle","Sous 15 % de ses PV, déclenche automatiquement (1 fois par combat) une attaque finale : vidéo, puis un rayon rose géant sur un ennemi (400 % de l’attaque spéciale)"];
PS.pfz6=["Instinct de tueur","20 % de chances de coup critique. Quand un ennemi passe sous 50 % de PV, utilise automatiquement son attaque de base sur lui (1 fois par tour). Quand un ennemi passe sous 20 % de PV, utilise automatiquement son attaque ultime sur lui (1 fois par combat)"];
KITS[card.n]={mh:ST.mh,atk:ST.atk,spa:ST.spa,def:ST.def,sdf:ST.sdf,spd:ST.spd,ps:["pfz","pfz2"],mv:[
 {k:0,t:"s",nm:"Death beam",pw:P(100),pen:.7,so:1,pre:1,vfx:"fzBeam",ds:"Inflige 100 % de l’attaque spéciale et ignore 70 % de la défense spéciale de la cible"},
 {k:1,t:"p",nm:"Uppercut et lancer de queue",pw:P(130),cd:2,so:1,pre:1,vfx:"fzCombo",fzc:1,ds:"Inflige 130 % de l’attaque puis 20 % de l’attaque et immobilise la cible 1 tour"},
 {k:2,t:"s",nm:"Supernova",pw:P(400),aoe:3,so:1,pre:1,vfx:"fzSuper",ds:"Inflige 400 % de l’attaque spéciale à 3 ennemis"}]};
/* attaques de la 2e forme (la base « Death beam » reste la même) */
const DF={k:1,t:"p",nm:"Death fork",pw:P(160),cd:2,so:1,pre:1,vfx:"fzFork",fzf:1,ds:"Inflige 160 % de l’attaque à 1 ennemi et lui inflige une hémorragie pendant 3 tours (comme saigner, mais chaque fois qu’il essaie de se soigner il perd des PV)"};
const AD3={k:1,t:"p",nm:"Barrage et boule de ki",pw:P(130),cd:2,so:1,pre:1,vfx:"fzBarrage",fzb:1,ds:"Inflige 130 % de l’attaque puis 120 % de l’attaque spéciale à 1 ennemi : barrage de coups, puis grosse boule de ki rose"};
const UL3={k:2,t:"s",nm:"Pluie de Death beams",pw:P(5),hits:50,so:1,pre:1,vfx:"fzRafale",ds:"Inflige 50 coups de 5 % de l’attaque spéciale (250 % au total) à 1 ennemi : une pluie de rayons violets concentrés"};
/* attaques de la forme finale */
const PB={k:0,t:"p",nm:"Psycho blast",pw:P(150),so:1,pre:1,vfx:"fzPsy",fzp:1,ds:"Inflige 150 % de l’attaque à 1 ennemi et donne 1 stack de prison"};
const DW={k:1,t:"s",nm:"Death Wave",pw:P(180),aoe:2,pen:.2,cd:2,so:1,pre:1,vfx:"fzWave",fzw:1,ds:"Inflige 180 % de l’attaque spéciale à 2 ennemis, ignore 20 % de leur défense spéciale et donne 1 stack de prison"};
const DB={k:2,t:"s",nm:"Death ball",pw:P(420),aoe:3,so:1,pre:1,vfx:"fzBall",ds:"Inflige 420 % de l’attaque spéciale à 3 ennemis"};
const PR={k:3,t:"s",nm:"Sphère de prison",pw:P(150),imm:1,so:1,pre:1,vfx:"fzPrison",fzpr:1,ds:"Inflige 150 % de l’attaque spéciale à l’ennemi le plus puissant et l’immobilise 1 tour"};
const BTN={k:4,t:"s",nm:"100 %",so:1,sup:1,self:1,fa:"fz100",sm:"1 contre 1",ds:"Libère 100 % de sa puissance : nouvelle apparence et toutes les stats +20 %. Utilisable sans perdre son tour, uniquement en 1 contre 1 (Freezer seul contre 1 ennemi)"};
/* attaques de la forme 100 % (l'ultime « Death ball » reste la même) */
const B100={k:0,t:"p",nm:"Barrage et coup de pied",pw:P(150),so:1,pre:1,vfx:"fz100b",fz100b:1,ds:"Inflige 150 % de l’attaque à 1 ennemi et augmente la vitesse de Freezer de 10 % pendant 2 tours"};
const SAUC={k:1,t:"s",nm:"Death saucer",pw:P(145),cd:2,so:1,pre:1,vfx:"fzSaucer",fzsc:1,ds:"Inflige 145 % de l’attaque spéciale à 1 ennemi. 50 % de chances que le disque revienne, au hasard sur Freezer lui-même ou sur l’ennemi (50 % de l’attaque spéciale de Freezer)"};
const DS={k:2,t:"s",nm:"Death storm",pw:P(250),aoe:6,so:1,pre:1,vfx:"fzStorm",fzs:1,ds:"Inflige 250 % de l’attaque spéciale à tous les ennemis et en immobilise 2 d’entre eux"};
card.kit=1;
const _mkU=mkU;
mkU=function(c,side,sh){const u=_mkU(c,side,sh);
 if(c.n==card.n){u.need=Math.round(ST.nd*NDM);u.ndr=u.need/u.mh;u.fbf=u.fbf||[];u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd}}
 return u};

/* illustration de la 2e forme (u.artO) */
const sty=document.createElement("style");
sty.textContent=`.${ART2}{background-image:url(assets/images/freezer-2.jpg);background-size:cover;background-position:center 12%}
.${ART3}{background-image:url(assets/images/freezer-3.jpg);background-size:cover;background-position:center 8%}
.${ART4}{background-image:url(assets/images/freezer-4.jpg);background-size:cover;background-position:center 18%}
.${ART5}{background-image:url(assets/images/freezer-100.jpg);background-size:cover;background-position:center 16%}
/* versions shiny (gifs animés) */
.${ART2S}{background-image:url(assets/images/freezer-2-shiny.gif);background-size:cover;background-position:50% center}
.${ART3S}{background-image:url(assets/images/freezer-3-shiny.gif);background-size:cover;background-position:50% center}
.${ART4S}{background-image:url(assets/images/freezer-4-shiny.gif);background-size:cover;background-position:50% center}
.${ART5S}{background-image:url(assets/images/freezer-100-shiny.gif);background-size:cover;background-position:50% 30%}
.fzfx{position:fixed;pointer-events:none;z-index:9000;left:0;top:0}
.fz-root{position:fixed;inset:0;z-index:99999;background:#000;overflow:hidden;font-family:system-ui,sans-serif;color:#fff}
.fz-bg{position:absolute;inset:0;opacity:0;background:radial-gradient(circle at 50% 50%,#4a1a7a 0,#14002a 55%,#000 100%)}
.fz-t{position:absolute;left:0;right:0;top:42%;text-align:center;font-weight:900;font-size:clamp(34px,11vmin,84px);letter-spacing:8px;opacity:0;color:#e6c8ff;text-shadow:0 0 14px #b44bff,0 0 38px #7a1fd0}
.fz-s{position:absolute;left:0;right:0;top:calc(42% + clamp(48px,14vmin,104px));text-align:center;font-size:clamp(14px,4vmin,24px);letter-spacing:4px;color:#f0dcff;opacity:0;text-shadow:0 0 8px #000}
.fz-f{position:absolute;inset:0;background:#fff;opacity:0}`;
document.head.appendChild(sty);
if(typeof bacl=="function"&&!bacl.__artO){const _bacl=bacl;bacl=function(x){return(x&&x.artO)||_bacl.apply(this,arguments)};bacl.__artO=1}

/* ---------- Aides graphiques ---------- */
const SC=()=>Math.max(.7,Math.min(1.3,Math.min(innerWidth,innerHeight)/620));
const at=(x,y,s,r)=>`translate(-50%,-50%) translate(${x}px,${y}px) scale(${s}) rotate(${r||0}deg)`;
const tf=(x,y,r,s)=>`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r}deg) scale(${s})`;
const tn=(...a)=>{try{tone(...a)}catch(e){}},nz=(...a)=>{try{noise(...a)}catch(e){}};
const R=(a,b)=>a+Math.random()*(b-a),lo=()=>!!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches);
function fx(x,y,style,text,frames,opt){const e=document.createElement("div");e.className="fzfx";e.textContent=text||"";
 e.style.cssText=`left:${x}px;top:${y}px;${style}`;document.body.appendChild(e);
 e.animate(frames,{fill:"both",easing:"ease-out",...opt}).onfinish=()=>e.remove();return e}
function ring(p,col,size,dur,delay,w,end){fx(p.x,p.y,`width:${size}px;height:${size}px;border-radius:50%;border:${w||4}px solid ${col};box-shadow:0 0 24px ${col},inset 0 0 24px ${col}`,"",
 [{transform:at(0,0,.1,0),opacity:0},{transform:at(0,0,.3,0),opacity:1,offset:.12},{transform:at(0,0,end||1,0),opacity:0}],{duration:dur,delay:delay||0})}
function glow(p,sz,col,dur,delay){fx(p.x,p.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(#fff,${col} 45%,transparent 70%)`,"",
 [{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,.6,0),opacity:1,offset:.2},{transform:at(0,0,1.6,0),opacity:0}],{duration:dur,delay:delay||0})}
function sparks(p,n,dist,dur,cols,chars){for(let i=0;i<n;i++){const a=Math.random()*6.28,d=dist*(.3+Math.random()*.7);
 fx(p.x,p.y,`font-size:${12+Math.random()*14}px;color:${cols[i%cols.length]};text-shadow:0 0 8px currentColor`,(chars||["✦","•"])[i%2],
  [{transform:at(0,0,.3,0),opacity:1},{transform:at(Math.cos(a)*d,Math.sin(a)*d,1.2,a*50),opacity:0}],{duration:dur*(.7+Math.random()*.6)})}}
function flash(ms,col,peak){fx(0,0,`width:100vw;height:100vh;background:${col||"#fff"}`,"",[{opacity:0},{opacity:peak==null?.8:peak,offset:.15},{opacity:0}],{duration:ms})}
function shk(u,amp,ms){const e=u&&uEl(u);if(!e)return;const k=[{transform:"none"}];for(let i=0;i<8;i++)k.push({transform:`translate(${(i%2?-1:1)*amp*(1-i/9)}px,${(i%3-1)*amp*.4}px)`});k.push({transform:"none"});e.animate(k,{duration:ms||360})}
function ghost(a){if(!a.isConnected)return;const r=a.getBoundingClientRect(),c=a.cloneNode(true);c.removeAttribute("id");c.removeAttribute("data-u");
 c.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;pointer-events:none;z-index:68;transform:none;filter:drop-shadow(0 0 10px #b44bff) saturate(1.6)`;
 (a.closest(".cbt")||document.body).appendChild(c);c.animate([{opacity:.55},{opacity:0}],{duration:420,fill:"forwards"}).onfinish=()=>c.remove()}
const tgOf=(u,v)=>FO(u).filter(z=>z.va==v).map(z=>({z,e:uEl(z)})).filter(o=>o.e);

/* =====================================================================
   Animations
   ===================================================================== */

/* ---------- Death beam : lumière violette au bout du doigt, rayon ultra fin instantané, flash, petite explosion + distorsion ---------- */
NV.fzBeam=async u=>{const a=uEl(u),T=tgOf(u,"fzBeam")[0];if(!a||!T)return;
 const s=SC(),A=ctr(a),P=ctr(T.e),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,sg=ux>=0?1:-1,ang=Math.atan2(dy,dx)*180/Math.PI,
  F={x:A.x+ux*58*s,y:A.y+uy*58*s-6*s},len=d+Math.hypot(innerWidth,innerHeight),prevZ=a.style.zIndex;
 a.style.zIndex=10;
 a.animate([{transform:"none"},{transform:`translate(${ux*10}px,${uy*10}px) rotate(${sg*4}deg)`,offset:.3},{transform:`translate(${ux*10}px,${uy*10}px) rotate(${sg*4}deg)`,offset:.72},{transform:"none"}],{duration:1250,easing:"ease-in-out"});
 fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at ${A.x}px ${A.y}px,#12002244,#07000fcc 85%)`,"",[{opacity:0},{opacity:1,offset:.15},{opacity:1,offset:.8},{opacity:0}],{duration:1600});
 /* petite lumière violette au bout de l'index */
 fx(F.x,F.y,`width:${28*s}px;height:${28*s}px;border-radius:50%;background:radial-gradient(#fff,#c070ff 45%,transparent 72%);box-shadow:0 0 18px #b44bff`,"",
  [{transform:at(0,0,.1,0),opacity:0},{transform:at(0,0,1.3,0),opacity:1,offset:.45},{transform:at(0,0,1,0),opacity:1,offset:.75},{transform:at(0,0,.4,0),opacity:0}],{duration:640});
 tn(1500,0,.55,"sine",.04,2600);
 await wait(540);
 /* l'éclair : instantané, extrêmement fin, il traverse tout l'écran et laisse une traînée violette */
 const L=(H,bg,sh,dur)=>fx(F.x,F.y-H/2,`width:${len}px;height:${H}px;border-radius:${H}px;transform-origin:0 50%;background:${bg};box-shadow:${sh}`,"",
  [{transform:`rotate(${ang}deg) scale(1,0)`,opacity:0},{transform:`rotate(${ang}deg) scale(1,1)`,opacity:1,offset:.05},{transform:`rotate(${ang}deg) scale(1,1)`,opacity:1,offset:.3},{transform:`rotate(${ang}deg) scale(1,0)`,opacity:0}],{duration:dur,easing:"linear"});
 L(40*s,"linear-gradient(transparent,#7a1fd066 50%,transparent)","0 0 40px #7a1fd0",950);
 L(18*s,"linear-gradient(transparent,#b44bff 45%,#e8c0ff 50%,#b44bff 55%,transparent)","0 0 26px #9a2bff",450);
 L(4*s,"#fff","0 0 12px #fff",330);
 tn(3000,0,.18,"sawtooth",.1,300);nz(0,.2,.25);
 /* impact : flash blanc, petite explosion violette, distorsion */
 flash(260,"#fff",.85);
 glow(P,260*s,"#b44bff",620);ring(P,"#e8c0ff",170*s,650,0,4,3);ring(P,"#9a2bff",130*s,700,120,3,3.4);
 sparks(P,14,110*s,650,["#fff","#c070ff","#9a2bff"]);
 fx(P.x,P.y,`width:${240*s}px;height:${240*s}px;border-radius:50%;backdrop-filter:blur(3px) hue-rotate(50deg) saturate(1.8);-webkit-backdrop-filter:blur(3px) hue-rotate(50deg) saturate(1.8);border:2px solid #ffffff66`,"",
  [{transform:at(0,0,.3,0),opacity:0},{transform:at(0,0,.9,0),opacity:1,offset:.25},{transform:at(0,0,1.9,0),opacity:0}],{duration:780});
 T.e.animate([{transform:"none",filter:"brightness(3) saturate(.6) drop-shadow(0 0 16px #b44bff)"},{transform:"skewX(9deg) scale(1.06)",filter:"brightness(1.6)",offset:.25},{transform:"skewX(-6deg) scale(.97)",offset:.5},{transform:"none",filter:"none"}],{duration:700});
 tn(110,0,.5,"square",.2,35);
 await wait(1000);a.style.zIndex=prevZ};

/* ---------- Uppercut et lancer de queue : charge, uppercut qui envoie la cible en l'air, queue enroulée, lancer au sol ---------- */
NV.fzCombo=async u=>{const a=uEl(u),T=tgOf(u,"fzCombo")[0];if(!a||!T)return;
 const s=SC(),el=T.e,A=ctr(a),P=ctr(el),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,sg=Math.sign(dx)||1,
  UP=Math.min(innerHeight*.28,170*s),GR=P.h*.15,TX=sg*230*s,DUR=2900,prevZ=a.style.zIndex,prevT=el.style.zIndex,
  AA={x:A.x+dx*.8+sg*10,y:A.y+dy*.8-UP*.9},PA={x:P.x,y:P.y-UP},G={x:P.x+TX,y:P.y+GR+P.h*.5};
 a.style.zIndex=10;el.style.zIndex=9;
 const mk=(arr,ease)=>arr.map((q,i)=>({offset:q[0]/DUR,transform:tf(q[1],q[2],q[3],q[4]),easing:ease[i]||"ease-in-out"}));
 const kA=mk([[0,0,0,0,1],[350,-ux*14,-uy*14,-sg*6,.93],[700,dx*.8,dy*.8,sg*8,1.08],[760,dx*.8,dy*.8,0,1.08],[1250,AA.x-A.x,AA.y-A.y,-sg*14,1.1],[1750,AA.x-A.x,AA.y-A.y,-sg*14,1.1],[2050,dx*.45,dy*.45-UP*.2,sg*360,1.05],[2600,dx*.2,dy*.2,sg*360,1],[DUR,0,0,sg*360,1]],
  ["ease-in-out","cubic-bezier(.6,0,.9,.4)","linear","ease-out","linear","ease-in-out","ease-out","ease-in-out"]);
 const kT=mk([[0,0,0,0,1],[700,0,0,0,1],[760,sg*10,0,sg*6,1.05],[1250,0,-UP,sg*25,1],[1750,0,-UP+12,sg*25,.92],[2050,TX,GR,sg*720,1],[2150,TX,GR-26,sg*720,1],[2300,TX,GR,sg*720,1],[DUR,0,0,sg*720,1]],
  ["linear","ease-out","ease-out","ease-in-out","cubic-bezier(.5,0,1,.6)","ease-out","ease-in","ease-in-out"]);
 const mA=a.animate(kA,{duration:DUR,fill:"forwards"}),mT=el.animate(kT,{duration:DUR,fill:"forwards"});
 /* ombre sombre + élan */
 fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at 50% 55%,#12002233,#07000fcc 88%)`,"",[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.88},{opacity:0}],{duration:DUR});
 tn(120,0,.35,"sawtooth",.05,500);
 for(let t=380;t<=680;t+=45)setTimeout(()=>ghost(a),t);
 /* 700 ms : uppercut */
 setTimeout(()=>{nz(0,.2,.4);tn(160,0,.25,"square",.25,50);flash(220,"#fff",.55);glow(P,230*s,"#ffd0f0",480);ring(P,"#fff",160*s,520,0,5,2.6);sparks(P,12,100*s,600,["#fff","#ff9ad0","#c070ff"]);
  for(let j=-2;j<=2;j++)fx(P.x+j*P.w*.13,P.y+P.h*.2,`width:5px;height:${UP+P.h*.4}px;background:linear-gradient(#fff,#ffb0e0,transparent);transform-origin:50% 100%`,"",[{transform:"translate(-50%,-100%) scaleY(0)",opacity:1},{transform:"translate(-50%,-100%) scaleY(1)",opacity:1,offset:.3},{transform:"translate(-50%,-100%) scaleY(1)",opacity:0}],{duration:520})},700);
 /* 760 → 1250 : Freezer suit sa cible dans les airs (lignes de vitesse) */
 for(let t=780;t<=1200;t+=70)setTimeout(()=>{const k=(t-760)/490,y=P.y-UP*k;fx(P.x+R(-.5,.5)*P.w,y+P.h*.4,`width:3px;height:${70*s}px;background:linear-gradient(transparent,#fff);transform-origin:50% 100%`,"",[{transform:"translate(-50%,-100%)",opacity:.8},{transform:"translate(-50%,-100%) translateY(70px)",opacity:0}],{duration:320})},t);
 /* 1250 → 1750 : la queue s'enroule autour de la cible */
 setTimeout(()=>{const bx=AA.x-sg*28*s,by=AA.y+36*s,vx=PA.x-bx,vy=PA.y-by,Lt=Math.hypot(vx,vy),an=Math.atan2(vy,vx)*180/Math.PI;
  fx(bx,by-9*s,`width:${Lt}px;height:${18*s}px;border-radius:${18*s}px;transform-origin:0 50%;background:linear-gradient(90deg,#e9b3d0,#c86aa8 65%,#7a2ea8);box-shadow:0 0 14px #c86aa8`,"",
   [{transform:`rotate(${an}deg) scale(0,1)`,opacity:1},{transform:`rotate(${an}deg) scale(1,1)`,opacity:1,offset:.25},{transform:`rotate(${an}deg) scale(1,1)`,opacity:1,offset:.9},{transform:`rotate(${an}deg) scale(1.3,.6)`,opacity:0}],{duration:520});
  [-1,0,1].forEach((k,i)=>fx(PA.x,PA.y+k*P.h*.26,`width:${P.w*1.1}px;height:${30*s}px;border-radius:50%;border:${8*s}px solid #e9a3c8;box-shadow:0 0 12px #c86aa8`,"",
   [{transform:at(0,0,1.7,-18),opacity:0},{transform:at(0,0,1,-18),opacity:1,offset:.3},{transform:at(0,0,.9,-18),opacity:1,offset:.85},{transform:at(0,0,.8,-18),opacity:0}],{duration:520-i*60,delay:i*110}));
  tn(300,0,.3,"sawtooth",.05,150);shk(T.z,6,420)},1250);
 /* 1750 → 2050 : lancer, Freezer pivote et la queue fouette l'air */
 setTimeout(()=>{nz(0,.25,.3);tn(500,0,.3,"sawtooth",.1,120);
  fx(AA.x,AA.y,`width:${260*s}px;height:${260*s}px;border-radius:50%;border:${12*s}px solid transparent;border-top-color:#f0b8d8;border-right-color:#c86aa8`,"",[{transform:at(0,0,.5,0),opacity:1},{transform:at(0,0,1.1,sg*320),opacity:0}],{duration:340});
  for(let i=0;i<6;i++)fx(P.x+TX*(i/6),PA.y+(G.y-PA.y)*Math.pow(i/6,2),`width:${60*s}px;height:6px;background:linear-gradient(90deg,transparent,#fff);border-radius:3px`,"",[{transform:at(0,0,1,sg*25),opacity:.8},{transform:at(0,0,.4,sg*25),opacity:0}],{duration:260,delay:i*30})},1750);
 /* 2050 : impact au sol */
 setTimeout(()=>{nz(0,.4,.5);tn(60,0,.6,"sine",.35,22);flash(300,"#fff",.4);glow(G,280*s,"#ffd0f0",600);
  fx(G.x,G.y,`width:${P.w*2.4}px;height:${P.h*.5}px;border-radius:50%;border:${10*s}px solid #fff;box-shadow:0 0 22px #c070ff`,"",[{transform:at(0,0,.2,0),opacity:1},{transform:at(0,0,1.6,0),opacity:0}],{duration:620});
  ring(G,"#c070ff",140*s,700,100,4,3);sparks(G,14,120*s,650,["#fff","#ffb0e0","#c070ff"]);
  for(let i=0;i<10;i++){const dir=i<5?-1:1;fx(G.x,G.y,`width:${34*s}px;height:${34*s}px;border-radius:50%;background:radial-gradient(#d9cfc4cc,transparent 70%)`,"",[{transform:at(0,0,.4,0),opacity:.8},{transform:at(dir*R(40,150)*s,-R(20,90)*s,1.6,0),opacity:0}],{duration:R(500,800)})}
  for(let i=0;i<7;i++){const r=i*25+10;fx(G.x,G.y,`width:4px;height:${110*s}px;transform-origin:50% 0;background:linear-gradient(#fff,#c070ff,transparent)`,"",[{transform:`translate(-50%,0) rotate(${r+90}deg) scaleY(0)`,opacity:1},{transform:`translate(-50%,0) rotate(${r+90}deg) scaleY(1)`,opacity:1,offset:.25},{transform:`translate(-50%,0) rotate(${r+90}deg) scaleY(1)`,opacity:0}],{duration:800})}
  shk(T.z,16,500);shk(u,8,400)},2050);
 try{await Promise.all([mA.finished,mT.finished])}catch(e){}
 finally{try{mA.cancel();mT.cancel()}catch(e){}a.style.zIndex=prevZ;el.style.zIndex=prevT}};

/* ---------- Supernova : sphère rouge-orangée géante, éclairs rouges, particules incandescentes, lancer, flash, explosion, onde de choc ---------- */
function bolts(svg){let h="";for(let i=0;i<7;i++){const a0=Math.random()*6.283,r0=Math.random()*38,a1=a0+(Math.random()-.5)*1.2,r1=50+Math.random()*10;
 let d=`M${(Math.cos(a0)*r0).toFixed(1)} ${(Math.sin(a0)*r0).toFixed(1)}`;
 for(let k=1;k<=6;k++){const f=k/6,r=r0+(r1-r0)*f,a=a0+(a1-a0)*f+(Math.random()-.5)*.35;d+=` L${(Math.cos(a)*r).toFixed(1)} ${(Math.sin(a)*r).toFixed(1)}`}
 h+=`<path d="${d}" stroke="#ff1a1a" stroke-width="1.8" fill="none" opacity=".9"/><path d="${d}" stroke="#ffd0b0" stroke-width=".6" fill="none"/>`}
 svg.innerHTML=h}
NV.fzSuper=async u=>{const a=uEl(u),T=tgOf(u,"fzSuper");if(!a||!T.length)return;
 const s=SC(),W=innerWidth,H=innerHeight,A=ctr(a),TP=T.map(o=>ctr(o.e)),M={x:TP.reduce((q,p)=>q+p.x,0)/TP.length,y:TP.reduce((q,p)=>q+p.y,0)/TP.length},
  RM=Math.min(W,H)*.34,S0={x:A.x,y:A.y-A.h*.5-RM*.85},HY=Math.hypot(W,H),light=lo(),prevZ=a.style.zIndex;
 let iv=null;a.style.zIndex=10;
 try{
  /* ambiance : l'écran rougeoie, Freezer lève le bras */
  fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at ${S0.x}px ${S0.y}px,#3a0800aa,#0a0100ee 85%)`,"",[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.9},{opacity:0}],{duration:6300});
  a.animate([{transform:"none",filter:"none"},{transform:"translateY(-14px) scale(1.06)",filter:"brightness(1.3) drop-shadow(0 0 18px #ff5a1a)",offset:.15},{transform:"translateY(-14px) scale(1.06)",filter:"brightness(1.5) drop-shadow(0 0 28px #ff3a00)",offset:.9},{transform:"none",filter:"none"}],{duration:2500,easing:"ease-in-out"});
  tn(50,0,2.3,"sawtooth",.06,220);nz(0,2.2,.07);
  /* la sphère : aura, texture de la supernova, éclairs, particules incandescentes en orbite */
  const sph=document.createElement("div");sph.className="fzfx";
  sph.style.cssText=`left:${S0.x}px;top:${S0.y}px;width:${RM*2}px;height:${RM*2}px`;
  sph.innerHTML=`<div style="position:absolute;inset:-32%;border-radius:50%;background:radial-gradient(circle,#ffb03088 0,#ff5a1a77 38%,#d0200055 55%,transparent 70%);filter:blur(10px)"></div>
<div class="fz-disc" style="position:absolute;inset:0;border-radius:50%;background:url(assets/images/supernova.webp) center/cover;filter:hue-rotate(-14deg) saturate(1.35);box-shadow:0 0 70px 24px #ff6a1a,inset 0 0 70px 20px #ff2a00"></div>
<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle,transparent 52%,#c01800d0 100%)"></div>
<svg viewBox="-60 -60 120 120" style="position:absolute;inset:-8%;width:116%;height:116%;overflow:visible;filter:drop-shadow(0 0 3px #ff1a1a)"></svg>
<div class="fz-orb" style="position:absolute;inset:0"></div>`;
  document.body.appendChild(sph);
  const orb=sph.querySelector(".fz-orb");
  for(let i=0;i<(light?14:30);i++){const sz=R(5,13)*s,dist=RM*R(1.02,1.45);
   const d=document.createElement("div");d.style.cssText=`position:absolute;left:50%;top:50%;width:${sz}px;height:${sz}px;margin:${-sz/2}px 0 0 ${-sz/2}px;border-radius:50%;background:radial-gradient(#fff,#ffb030 50%,transparent);box-shadow:0 0 10px #ff7a1a;transform:rotate(${R(0,360)}deg) translateX(${dist}px)`;orb.appendChild(d)}
  orb.animate([{transform:"rotate(0deg)"},{transform:"rotate(360deg)"}],{duration:3600,iterations:Infinity});
  sph.querySelector(".fz-disc").animate([{transform:"rotate(0deg)"},{transform:"rotate(360deg)"}],{duration:12000,iterations:Infinity});
  sph.animate([{filter:"brightness(1)"},{filter:"brightness(1.28)"}],{duration:280,iterations:Infinity,direction:"alternate"});
  const svg=sph.querySelector("svg");iv=setInterval(()=>bolts(svg),90);
  /* la boule grossit progressivement au-dessus de Freezer */
  sph.animate([{transform:at(0,0,.04,0),opacity:0},{transform:at(0,0,.35,0),opacity:1,offset:.2},{transform:at(0,0,1,0),opacity:1}],{duration:2000,easing:"cubic-bezier(.2,.7,.3,1)",fill:"forwards"});
  for(let i=0;i<(light?10:22);i++)fx(A.x+R(-.4,.4)*A.w,A.y+A.h*.3,`width:${R(4,9)*s}px;height:${R(4,9)*s}px;border-radius:50%;background:#ffb030;box-shadow:0 0 10px #ff5a1a`,"",
   [{transform:at(0,0,1,0),opacity:0},{opacity:1,offset:.2},{transform:at(R(-40,40),-R(80,200),.3,0),opacity:0}],{duration:R(1000,1700),delay:i*70});
  await wait(2300);
  /* projetée vers les cibles : elle grossit et envahit l'écran */
  tn(130,0,.9,"sawtooth",.1,1600);nz(0,.9,.3);
  sph.animate([{transform:at(0,0,1,0)},{transform:at(M.x-S0.x,M.y-S0.y,3.4,0)}],{duration:1000,easing:"cubic-bezier(.65,0,.9,.55)",fill:"forwards"});
  a.animate([{transform:"translateY(-14px) scale(1.06)"},{transform:`translate(${(M.x-A.x)*.06}px,${(M.y-A.y)*.06}px) scale(1.02)`,offset:.3},{transform:"none"}],{duration:700});
  await wait(980);
  /* impact : flash blanc, énorme explosion rouge-orangée, onde de choc sur tout l'écran, feu et fumée */
  fx(0,0,"width:100vw;height:100vh;background:#fff","",[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.35},{opacity:0}],{duration:1100});
  sph.remove();clearInterval(iv);iv=null;
  tn(45,0,1.6,"sine",.4,18);nz(0,1.9,.6);tn(1900,0,.3,"sawtooth",.18,90);
  fx(M.x,M.y,`width:${HY*1.1}px;height:${HY*1.1}px;border-radius:50%;background:radial-gradient(circle,#fff 0,#ffe27a 14%,#ff8a1a 34%,#d02000 58%,transparent 74%)`,"",
   [{transform:at(0,0,.05,0),opacity:1},{transform:at(0,0,.9,0),opacity:1,offset:.4},{transform:at(0,0,1.25,0),opacity:0}],{duration:2000});
  [[0,"#fff"],[130,"#ffb03a"],[260,"#ff4a1a"]].forEach(([dl,c],i)=>{const sz=Math.min(W,H)*.5;
   fx(M.x,M.y,`width:${sz}px;height:${sz}px;border-radius:50%;border:${24-i*6}px solid ${c};box-shadow:0 0 30px ${c}`,"",[{transform:at(0,0,.1,0),opacity:0},{transform:at(0,0,.25,0),opacity:1,offset:.1},{transform:at(0,0,HY*1.6/sz,0),opacity:0}],{duration:1500,delay:dl,easing:"cubic-bezier(.2,.6,.3,1)"})});
  for(let i=0;i<(light?36:70);i++){const an=R(0,6.283),dist=R(.1,.75)*HY,sz=R(40,120)*s;
   fx(M.x,M.y,`width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(#fff3b0,#ff9a2a 45%,#d02000 70%,transparent)`,"",[{transform:at(0,0,.3,0),opacity:1},{transform:at(Math.cos(an)*dist,Math.sin(an)*dist,1.3,0),opacity:0}],{duration:R(1200,2300),delay:R(0,250)})}
  for(let i=0;i<(light?14:26);i++){const sz=R(100,260)*s,x0=M.x+R(-.5,.5)*W*.7,y0=M.y+R(-.4,.4)*H*.5;
   fx(x0,y0,`width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(#3a3330cc,#1f1a18aa 55%,transparent)`,"",[{transform:at(0,0,.4,0),opacity:0},{transform:at(R(-40,40),-R(40,120),1,0),opacity:.7,offset:.3},{transform:at(R(-60,60),-R(160,300),1.7,0),opacity:0}],{duration:R(1800,2700),delay:R(200,600)})}
  for(let i=0;i<(light?20:50);i++){const an=R(0,6.283),dist=R(.15,.8)*HY;
   fx(M.x,M.y,`width:${R(4,9)*s}px;height:${R(4,9)*s}px;border-radius:50%;background:#ffc060;box-shadow:0 0 10px #ff5a1a`,"",[{transform:at(0,0,1,0),opacity:1},{transform:at(Math.cos(an)*dist,Math.sin(an)*dist+R(0,120),.4,0),opacity:0}],{duration:R(1000,2400)})}
  T.forEach((o,i)=>{const p=TP[i];glow(p,260*s,"#ff6a1a",900,i*80);ring(p,"#ffb03a",180*s,800,i*80,6,3);
   setTimeout(()=>{try{o.e.animate([{filter:"brightness(3) sepia(1) saturate(3) drop-shadow(0 0 22px #ff5a1a)"},{filter:"brightness(1.6) sepia(.6)",offset:.4},{filter:"none"}],{duration:1100});
    const dx=p.x-M.x,dy=p.y-M.y,l=Math.hypot(dx,dy)||1;o.e.animate([{transform:"none"},{transform:`translate(${dx/l*26}px,${dy/l*26}px)`,offset:.2},{transform:"none"}],{duration:700});shk(o.z,14,520)}catch(e){}},i*80)});
  shk(u,8,400);
  await wait(3100);
 }finally{if(iv)clearInterval(iv);a.style.zIndex=prevZ}};

/* ---------- aides pour les attaques de la 2e forme ---------- */
const kfs=(arr,DUR,ease)=>arr.map((q,i)=>({offset:q[0]/DUR,transform:tf(q[1],q[2],q[3],q[4]),easing:ease[i]||"ease-in-out"}));
const shakeScr=(amp,ms)=>{const w=document.getElementById("w");if(!w||!w.animate)return;const k=[];for(let i=0;i<9;i++)k.push({transform:`translate(${R(-amp,amp)}px,${R(-amp,amp)}px) rotate(${R(-amp,amp)/14}deg)`});k.push({transform:"none"});w.animate(k,{duration:ms||420,easing:"ease-out"})};
function cracksAt(p,s){for(let i=0;i<7;i++){const r=i*25+10;fx(p.x,p.y,`width:4px;height:${110*s}px;transform-origin:50% 0;background:linear-gradient(#fff,#c070ff,transparent)`,"",[{transform:`translate(-50%,0) rotate(${r+90}deg) scaleY(0)`,opacity:1},{transform:`translate(-50%,0) rotate(${r+90}deg) scaleY(1)`,opacity:1,offset:.25},{transform:`translate(-50%,0) rotate(${r+90}deg) scaleY(1)`,opacity:0}],{duration:800})}}
function dustAt(p,s,n){for(let i=0;i<n;i++){const dir=i%2?1:-1;fx(p.x,p.y,`width:${34*s}px;height:${34*s}px;border-radius:50%;background:radial-gradient(#d9cfc4cc,transparent 70%)`,"",[{transform:at(0,0,.4,0),opacity:.8},{transform:at(dir*R(40,150)*s,-R(20,90)*s,1.6,0),opacity:0}],{duration:R(500,800)})}}
function bolt(p0,p1,col,w,ms){const W=innerWidth,H=innerHeight,e=document.createElement("div");e.className="fzfx";
 e.style.cssText=`left:0;top:0;width:${W}px;height:${H}px;filter:drop-shadow(0 0 6px ${col}) drop-shadow(0 0 14px ${col})`;
 const seg=9,dx=p1.x-p0.x,dy=p1.y-p0.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,amp=L*.07+6,pts=[[p0.x,p0.y]];
 for(let i=1;i<seg;i++){const t=i/seg;pts.push([p0.x+dx*t+nx*R(-amp,amp),p0.y+dy*t+ny*R(-amp,amp)])}pts.push([p1.x,p1.y]);
 const pl=pts.map(q=>q.map(v=>v.toFixed(1)).join(",")).join(" ");
 e.innerHTML=`<svg width="${W}" height="${H}" style="display:block"><polyline points="${pl}" fill="none" stroke="${col}" stroke-width="${w*3}" opacity=".45" stroke-linejoin="round"/><polyline points="${pl}" fill="none" stroke="#fff" stroke-width="${w}" stroke-linejoin="round"/></svg>`;
 document.body.appendChild(e);e.animate([{opacity:0},{opacity:1,offset:.08},{opacity:.3,offset:.25},{opacity:1,offset:.4},{opacity:0}],{duration:ms||360}).onfinish=()=>e.remove()}

/* ---------- Death fork : propulsion fulgurante, flou de mouvement, empalement à la corne, la tête se relève puis s'abat, flash, projection au sol, onde de choc ---------- */
NV.fzFork=async u=>{const a=uEl(u),T=tgOf(u,"fzFork")[0];if(!a||!T)return;
 const s=SC(),el=T.e,A=ctr(a),P=ctr(el),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,sg=Math.sign(dx)||1,ang=Math.atan2(dy,dx)*180/Math.PI,
  DUR=2100,LIFT=Math.min(90*s,innerHeight*.14),TX=sg*210*s,GR=P.h*.15,HX=dx*.86,HY=dy*.86,G={x:P.x+TX,y:P.y+GR+P.h*.5},prevZ=a.style.zIndex,prevT=el.style.zIndex;
 a.style.zIndex=10;el.style.zIndex=9;
 const kA=kfs([[0,0,0,0,1],[230,-ux*16,-uy*16,-sg*5,.94],[400,HX,HY,0,1.08],[470,HX,HY,0,1.08],[740,HX,HY-LIFT,-sg*14,1.1],[880,HX,HY+8,sg*16,1.1],[1300,HX*.6,HY*.6,sg*6,1.04],[DUR,0,0,0,1]],DUR,
  ["ease-in-out","cubic-bezier(.95,0,1,.45)","linear","ease-out","cubic-bezier(.7,0,1,.4)","ease-out","ease-in-out"]);
 const kT=kfs([[0,0,0,0,1],[400,0,0,0,1],[470,sg*14,0,sg*8,.92],[740,sg*10,-LIFT,-sg*18,.95],[880,sg*10,8,sg*20,.95],[1010,TX,GR,sg*720,1],[1100,TX,GR-26,sg*720,1],[1230,TX,GR,sg*720,1],[DUR,0,0,sg*720,1]],DUR,
  ["linear","ease-out","ease-in-out","ease-in","cubic-bezier(.4,0,1,.6)","ease-out","ease-in","ease-in-out"]);
 const mA=a.animate(kA,{duration:DUR,fill:"forwards"}),mT=el.animate(kT,{duration:DUR,fill:"forwards"});
 fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at 50% 55%,#12002233,#07000fcc 88%)`,"",[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.9},{opacity:0}],{duration:DUR});
 tn(140,0,.3,"sawtooth",.05,700);
 /* 230 → 400 ms : propulsion, traînée de vitesse et flou de mouvement sur l'écran */
 setTimeout(()=>{nz(0,.25,.3);tn(300,0,.18,"sawtooth",.1,1400);
  for(let i=0;i<16;i++){const q=Math.random(),pp=R(-70,70)*s,Q0={x:A.x+dx*.86*q-uy*pp,y:A.y+dy*.86*q+ux*pp};
   fx(Q0.x,Q0.y,`width:${R(110,230)*s}px;height:${R(2,4)}px;border-radius:2px;background:linear-gradient(90deg,transparent,#fff)`,"",[{transform:`translate(-50%,-50%) rotate(${ang}deg) scaleX(.3)`,opacity:.95},{transform:`translate(-50%,-50%) translate(${-ux*90}px,${-uy*90}px) rotate(${ang}deg) scaleX(1)`,opacity:0}],{duration:260})}
  fx(0,0,`width:100vw;height:100vh;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);background:repeating-linear-gradient(${ang}deg,transparent 0 14px,#ffffff16 14px 16px)`,"",[{opacity:0},{opacity:1,offset:.3},{opacity:0}],{duration:360});
  for(let t=0;t<5;t++)setTimeout(()=>ghost(a),t*30)},230);
 /* 400 ms : la corne empale la cible */
 fx(A.x+ux*40*s,A.y+uy*40*s-13*s,`width:${112*s}px;height:${26*s}px;transform-origin:0 50%;clip-path:polygon(0 0,100% 50%,0 100%);background:linear-gradient(90deg,#8a7aa0,#f2eef8);filter:drop-shadow(0 0 6px #fff)`,"",
  [[0,0,0,0,0,0],[390,HX*.97,HY*.97,0,0,0],[400,HX,HY,0,.2,1],[470,HX,HY,0,1,1],[740,HX,HY-LIFT,-sg*14,1,1],[880,HX,HY+8,sg*16,1,1],[940,HX*.9,HY*.9,sg*16,.1,0]].map(q=>({offset:q[0]/940,transform:`translate(${q[1]}px,${q[2]}px) rotate(${ang+q[3]}deg) scaleX(${q[4]})`,opacity:q[5]})),{duration:940,easing:"linear"});
 setTimeout(()=>{nz(0,.2,.45);tn(120,0,.3,"square",.28,45);glow(P,210*s,"#ffd0f0",460);ring(P,"#fff",150*s,520,0,5,2.6);sparks(P,12,100*s,600,["#fff","#ff9ad0","#c070ff"]);shk(T.z,10,320)},400);
 /* 470 → 880 ms : la tête se relève (halo violet) puis s'abat violemment */
 setTimeout(()=>{tn(260,0,.28,"sawtooth",.08,900);glow({x:P.x+sg*10,y:P.y-LIFT*.4},170*s,"#b44bff",420)},500);
 setTimeout(()=>{nz(0,.2,.4);tn(70,0,.25,"square",.3,30);shk(T.z,14,300);shk(u,8,300);ring({x:P.x+sg*10,y:P.y+8},130*s,420,0,4,2.4)},880);
 /* 880 ms : flash blanc, puis la cible est projetée au sol */
 setTimeout(()=>{flash(260,"#fff",.9);
  for(let i=0;i<6;i++)fx(P.x+TX*(i/6),P.y+(G.y-P.y)*Math.pow(i/6,2),`width:${70*s}px;height:6px;background:linear-gradient(90deg,transparent,#fff);border-radius:3px`,"",[{transform:at(0,0,1,sg*20),opacity:.9},{transform:at(0,0,.4,sg*20),opacity:0}],{duration:240,delay:i*18})},880);
 /* 1010 ms : chute + onde de choc circulaire */
 setTimeout(()=>{nz(0,.45,.55);tn(55,0,.7,"sine",.4,20);flash(320,"#fff",.45);glow(G,300*s,"#ffd0f0",620);
  fx(G.x,G.y,`width:${P.w*2.6}px;height:${P.h*.55}px;border-radius:50%;border:${10*s}px solid #fff;box-shadow:0 0 24px #c070ff`,"",[{transform:at(0,0,.2,0),opacity:1},{transform:at(0,0,1.8,0),opacity:0}],{duration:700});
  [["#fff",0],["#c070ff",110],["#7a1fd0",220]].forEach(([c,dl])=>ring(G,c,200*s,900,dl,6,5));
  sparks(G,16,130*s,700,["#fff","#ffb0e0","#c070ff"]);dustAt(G,s,10);cracksAt(G,s);shk(T.z,18,520);shk(u,8,400)},1010);
 try{await Promise.all([mA.finished,mT.finished])}catch(e){}
 finally{try{mA.cancel();mT.cancel()}catch(e){}a.style.zIndex=prevZ;el.style.zIndex=prevT}};

/* ---------- Death storm : poing fermé puis main qui s'ouvre, onde violette, écran noir et blanc, colonne d'énergie vers le ciel, vagues de choc et éclairs ---------- */
NV.fzStorm=async u=>{const a=uEl(u),T=tgOf(u,"fzStorm");if(!a||!T.length)return;
 const s=SC(),W=innerWidth,H=innerHeight,A=ctr(a),HY=Math.hypot(W,H),FP={x:A.x,y:A.y-A.h*.62},prevZ=a.style.zIndex,TP=T.map(o=>ctr(o.e)),light=lo();
 a.style.zIndex=10;
 fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at ${A.x}px ${A.y}px,#1a003555,#05000fe0 85%)`,"",[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.9},{opacity:0}],{duration:4700});
 a.animate([{transform:"none",filter:"none"},{transform:"translateY(-12px) scale(1.05)",filter:"drop-shadow(0 0 14px #b44bff)",offset:.2},{transform:"translateY(-12px) scale(1.06)",filter:"brightness(1.3) drop-shadow(0 0 24px #e8c0ff)",offset:.38},{transform:"scale(1.04)",filter:"drop-shadow(0 0 18px #b44bff)",offset:.8},{transform:"none",filter:"none"}],{duration:4500,easing:"ease-in-out"});
 tn(48,0,1.4,"sawtooth",.05,120);nz(0,1.2,.05);
 /* le poing fermé luit au-dessus de lui, une énergie violette se concentre */
 fx(FP.x,FP.y,`font-size:${54*s}px;filter:drop-shadow(0 0 14px #b44bff) hue-rotate(250deg) saturate(1.6)`,"✊",[{transform:at(0,12,.3,0),opacity:0},{transform:at(0,-6,1,0),opacity:1,offset:.3},{transform:at(0,-6,1.14,0),opacity:1}],{duration:880,easing:"ease-out"});
 fx(FP.x,FP.y,`width:${120*s}px;height:${120*s}px;border-radius:50%;background:radial-gradient(#fff,#b44bff 40%,transparent 70%)`,"",[{transform:at(0,-6,.1,0),opacity:0},{transform:at(0,-6,1,0),opacity:.9,offset:.9},{transform:at(0,-6,1.15,0),opacity:1}],{duration:880});
 for(let i=0;i<(light?10:20);i++){const an=R(0,6.28),r=R(90,170)*s;fx(FP.x,FP.y,`width:8px;height:8px;border-radius:50%;background:#e8c0ff;box-shadow:0 0 10px #b44bff`,"",[{transform:at(Math.cos(an)*r,Math.sin(an)*r,1,0),opacity:0},{opacity:1,offset:.3},{transform:at(0,-6,.3,0),opacity:0}],{duration:560,delay:i*30})}
 await wait(900);
 /* il ouvre brusquement la main : écran noir et blanc, flash, onde d'énergie dans toutes les directions */
 nz(0,.5,.5);tn(60,0,.9,"sine",.45,22);tn(1700,0,.25,"sawtooth",.16,100);
 flash(160,"#fff",1);
 fx(0,0,"width:100vw;height:100vh;backdrop-filter:grayscale(1) contrast(1.6);-webkit-backdrop-filter:grayscale(1) contrast(1.6)","",[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.7},{opacity:0}],{duration:520});
 fx(FP.x,FP.y,`font-size:${54*s}px;filter:drop-shadow(0 0 18px #e8c0ff) hue-rotate(250deg) saturate(1.6)`,"🖐️",[{transform:at(0,-6,1.1,0),opacity:1},{transform:at(0,-10,2.8,0),opacity:0}],{duration:520});
 fx(A.x,A.y,`width:${HY*1.3}px;height:${HY*1.3}px;border-radius:50%;background:radial-gradient(circle,#fff 0,#e8c0ff 12%,#b44bff 34%,#6a1fb0 58%,transparent 72%)`,"",[{transform:at(0,0,.04,0),opacity:1},{transform:at(0,0,.8,0),opacity:.9,offset:.35},{transform:at(0,0,1.3,0),opacity:0}],{duration:1500});
 const sz=Math.min(W,H)*.5;
 [["#fff",0],["#e8c0ff",140],["#b44bff",280],["#7a1fd0",420]].forEach(([c,dl],i)=>fx(A.x,A.y,`width:${sz}px;height:${sz}px;border-radius:50%;border:${20-i*3}px solid ${c};box-shadow:0 0 30px ${c}`,"",[{transform:at(0,0,.1,0),opacity:0},{transform:at(0,0,.25,0),opacity:1,offset:.1},{transform:at(0,0,HY*1.7/sz,0),opacity:0}],{duration:1500,delay:dl,easing:"cubic-bezier(.2,.6,.3,1)"}));
 for(let i=0;i<(light?18:36);i++){const an=i/36*360*(light?2:1)+R(-3,3);fx(A.x,A.y,`width:${HY}px;height:3px;transform-origin:0 50%;background:linear-gradient(90deg,#fff,#b44bff 40%,transparent);border-radius:3px`,"",[{transform:`rotate(${an}deg) scaleX(0)`,opacity:1},{transform:`rotate(${an}deg) scaleX(1)`,opacity:1,offset:.3},{transform:`rotate(${an}deg) scaleX(1)`,opacity:0}],{duration:700})}
 await wait(260);
 /* 1150 ms : l'immense colonne d'énergie jaillit vers le ciel */
 const cw=170*s,ch=A.y+260;
 fx(A.x,A.y+60-ch,`width:${cw}px;height:${ch}px;transform-origin:50% 100%;background:linear-gradient(90deg,transparent,#5a0fa0 12%,#b44bff 30%,#f4e4ff 46%,#fff 50%,#f4e4ff 54%,#b44bff 70%,#5a0fa0 88%,transparent);box-shadow:0 0 60px 20px #9a2bff88`,"",
  [{transform:"translate(-50%,0) scaleY(0) scaleX(.4)",opacity:1},{transform:"translate(-50%,0) scaleY(1) scaleX(1)",opacity:1,offset:.1},{transform:"translate(-50%,0) scaleY(1) scaleX(1.25)",opacity:1,offset:.35},{transform:"translate(-50%,0) scaleY(1) scaleX(.9)",opacity:1,offset:.6},{transform:"translate(-50%,0) scaleY(1) scaleX(.5)",opacity:0}],{duration:2600,easing:"ease-out"});
 fx(A.x,A.y+60,`width:${cw*2.4}px;height:${cw*.7}px;border-radius:50%;background:radial-gradient(#fff,#b44bff 45%,transparent 72%)`,"",[{transform:at(0,0,.2,0),opacity:1},{transform:at(0,0,1,0),opacity:1,offset:.3},{transform:at(0,0,1.2,0),opacity:0}],{duration:2400});
 for(let i=0;i<(light?14:30);i++)fx(A.x+R(-.45,.45)*cw,A.y+40,`width:${R(5,11)*s}px;height:${R(5,11)*s}px;border-radius:50%;background:#e8c0ff;box-shadow:0 0 10px #b44bff`,"",[{transform:at(0,0,1,0),opacity:1},{transform:at(R(-30,30),-(A.y+R(120,300)),.4,0),opacity:0}],{duration:R(700,1500),delay:R(0,900)});
 shakeScr(14,900);flash(300,"#e8c0ff",.5);
 /* la vague atteint chaque ennemi : colonne destructrice, choc, immobilisation */
 T.forEach((o,i)=>{const p=TP[i],dist=Math.hypot(p.x-A.x,p.y-A.y),tw=250+dist/HY*520+i*50;
  setTimeout(()=>{const w=76*s,h=p.y+260;
   fx(p.x,p.y+50-h,`width:${w}px;height:${h}px;transform-origin:50% 100%;background:linear-gradient(90deg,transparent,#5a0fa0 12%,#b44bff 32%,#fff 50%,#b44bff 68%,#5a0fa0 88%,transparent);box-shadow:0 0 36px 12px #9a2bff77`,"",
    [{transform:"translate(-50%,0) scaleY(0) scaleX(.4)",opacity:1},{transform:"translate(-50%,0) scaleY(1) scaleX(1)",opacity:1,offset:.14},{transform:"translate(-50%,0) scaleY(1) scaleX(1.2)",opacity:1,offset:.5},{transform:"translate(-50%,0) scaleY(1) scaleX(.5)",opacity:0}],{duration:1500,easing:"ease-out"});
   glow(p,260*s,"#b44bff",800);ring(p,"#e8c0ff",170*s,800,0,5,3.2);sparks(p,10,110*s,700,["#fff","#c070ff"]);shk(o.z,16,520);
   try{o.e.animate([{filter:"brightness(3) saturate(.6) drop-shadow(0 0 16px #b44bff)"},{filter:"brightness(1.5)",offset:.4},{filter:"none"}],{duration:900})}catch(e){}
   if(o.z.imm>0)fx(p.x,p.y-p.h*.1,`font-size:${34*s}px;filter:drop-shadow(0 0 10px #b44bff)`,"⛓️",[{transform:at(0,10,.4,0),opacity:0},{transform:at(0,-6,1.2,0),opacity:1,offset:.35},{transform:at(0,-14,1,0),opacity:0}],{duration:1100,delay:420})},tw)});
 /* 1500 → 3400 ms : éclairs violets sur tout l'écran, vagues de choc répétées */
 const BL=light?9:16;
 for(let i=0;i<BL;i++)setTimeout(()=>{const top={x:A.x+R(-.5,.5)*cw,y:R(0,.2)*H},tp=T.length&&Math.random()<.65?TP[(Math.random()*TP.length)|0]:{x:R(.05,.95)*W,y:R(.3,.9)*H};
  bolt(top,tp,"#b44bff",R(2,4),R(300,460));if(Math.random()<.4)bolt({x:R(0,W),y:0},{x:R(0,W),y:R(.4,1)*H},"#e8c0ff",2,300);nz(0,.12,.25)},650+i*(1700/BL));
 for(let i=0;i<4;i++)setTimeout(()=>{ring(A,i%2?"#b44bff":"#e8c0ff",sz*.8,1100,0,10,HY*1.6/(sz*.8));tn(70,0,.5,"sine",.25,25)},800+i*520);
 for(let i=0;i<5;i++)setTimeout(()=>flash(180,"#b44bff",.28),900+i*420);
 await wait(3500);a.style.zIndex=prevZ};

/* ---------- Barrage et boule de ki : charge, barrage de coups, recul, grosse boule de ki rose ---------- */
NV.fzBarrage=async u=>{const a=uEl(u),T=tgOf(u,"fzBarrage")[0];if(!a||!T)return;
 const s=SC(),el=T.e,A=ctr(a),P=ctr(el),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,sg=Math.sign(dx)||1,ang=Math.atan2(dy,dx)*180/Math.PI,
  DUR=3400,HX=dx*.8,HY=dy*.8,SX=dx*.3,SY=dy*.3,prevZ=a.style.zIndex,prevT=el.style.zIndex,NB=14;
 a.style.zIndex=10;el.style.zIndex=9;
 const fa=[[0,0,0,0,1],[300,-ux*14,-uy*14,-sg*5,.95],[470,HX,HY,0,1.08]],ft=[[0,0,0,0,1],[470,0,0,0,1]];
 for(let i=0;i<NB;i++){const t=500+i*58;fa.push([t,HX+(i%2?-1:1)*R(4,10),HY+R(-6,6),(i%2?-1:1)*sg*R(2,5),1.08]);ft.push([t+10,(i%2?1:-1)*sg*R(4,9),R(-4,4),(i%2?1:-1)*R(1,3),.97])}
 fa.push([1380,HX,HY,0,1.1],[1500,HX,HY,0,1.08],[1800,SX,SY,-sg*4,1.04],[2300,SX,SY,sg*6,1.06],[2380,SX+ux*14,SY+uy*14,sg*10,1.1],[2900,0,0,0,1],[DUR,0,0,0,1]);
 ft.push([1390,sg*34,0,sg*7,.94],[1520,sg*14,0,0,1],[2640,0,0,0,1],[2700,sg*46,-10,sg*10,.94],[2900,sg*46,-10,sg*10,.94],[DUR,0,0,0,1]);
 const mA=a.animate(kfs(fa,DUR,[]),{duration:DUR,fill:"forwards"}),mT=el.animate(kfs(ft,DUR,[]),{duration:DUR,fill:"forwards"});
 fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at 50% 55%,#12002233,#07000fcc 88%)`,"",[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.92},{opacity:0}],{duration:DUR});
 tn(150,0,.3,"sawtooth",.05,700);
 /* 300 → 470 ms : charge fulgurante */
 setTimeout(()=>{nz(0,.25,.3);tn(300,0,.18,"sawtooth",.1,1400);
  for(let i=0;i<14;i++){const q=Math.random(),pp=R(-70,70)*s;fx(A.x+dx*.8*q-uy*pp,A.y+dy*.8*q+ux*pp,`width:${R(110,220)*s}px;height:${R(2,4)}px;border-radius:2px;background:linear-gradient(90deg,transparent,#fff)`,"",[{transform:`translate(-50%,-50%) rotate(${ang}deg) scaleX(.3)`,opacity:.95},{transform:`translate(-50%,-50%) translate(${-ux*90}px,${-uy*90}px) rotate(${ang}deg) scaleX(1)`,opacity:0}],{duration:260})}
  for(let t=0;t<4;t++)setTimeout(()=>ghost(a),t*30)},300);
 /* 500 → 1300 ms : barrage de coups */
 for(let i=0;i<NB;i++)setTimeout(()=>{const Q={x:P.x+R(-.32,.32)*P.w,y:P.y+R(-.32,.32)*P.h},side=i%2?-1:1;
  fx(A.x+HX-ux*20,A.y+HY-uy*20+side*18*s,`width:${R(90,150)*s}px;height:${R(5,9)*s}px;border-radius:5px;transform-origin:0 50%;background:linear-gradient(90deg,transparent,#fff,#ffb0e0);box-shadow:0 0 10px #ff9ad0`,"",
   [{transform:`rotate(${Math.atan2(Q.y-(A.y+HY),Q.x-(A.x+HX))*180/Math.PI}deg) scaleX(0)`,opacity:1},{transform:`rotate(${Math.atan2(Q.y-(A.y+HY),Q.x-(A.x+HX))*180/Math.PI}deg) scaleX(1)`,opacity:1,offset:.4},{transform:`rotate(${Math.atan2(Q.y-(A.y+HY),Q.x-(A.x+HX))*180/Math.PI}deg) scaleX(1)`,opacity:0}],{duration:150});
  glow(Q,100*s,i%3?"#ffd0f0":"#ff9ad0",220);sparks(Q,4,50*s,300,["#fff","#ff9ad0"]);
  if(i%2==0)ring(Q,"#fff",70*s,260,0,3,2.2);shk(T.z,5,140);tn(160+(i%4)*50,0,.05,"square",.12,60);if(i%3==0)nz(0,.06,.3)},500+i*58+30);
 /* 1380 ms : dernier coup, la cible recule */
 setTimeout(()=>{flash(200,"#fff",.55);glow(P,260*s,"#ffd0f0",460);ring(P,"#fff",180*s,520,0,5,2.8);sparks(P,12,110*s,600,["#fff","#ff9ad0","#c070ff"]);shk(T.z,16,420);nz(0,.2,.45);tn(110,0,.3,"square",.3,45)},1390);
 /* 1700 → 2300 ms : il s'arrête et rassemble une grosse boule de ki rose */
 const F2={x:A.x+SX,y:A.y+SY},BP={x:F2.x+ux*64*s,y:F2.y+uy*64*s-34*s},R0=230*s;let ball=null,sw=null;
 setTimeout(()=>{tn(260,0,.6,"sine",.08,1000);
  ball=document.createElement("div");ball.className="fzfx";
  ball.style.cssText=`left:${BP.x}px;top:${BP.y}px;width:${R0}px;height:${R0}px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0,#ffd0ec 18%,#ff7ac8 46%,#c0207e 78%,#7a0a4a 100%);box-shadow:0 0 60px 20px #ff5fb0aa,inset 0 0 40px #ffffff66;overflow:hidden`;
  sw=document.createElement("div");sw.style.cssText="position:absolute;inset:-20%;background:conic-gradient(from 0deg,#ffffff00,#ffffff55,#ffffff00 30%,#ff5fb055 55%,#ffffff00 80%)";ball.appendChild(sw);document.body.appendChild(ball);
  sw.animate([{transform:"rotate(0)"},{transform:"rotate(360deg)"}],{duration:700,iterations:Infinity});
  ball.animate([{transform:at(0,0,.06,0),opacity:0},{transform:at(0,0,1,0),opacity:1}],{duration:600,easing:"ease-out",fill:"forwards"});
  for(let i=0;i<16;i++){const an=R(0,6.28),r=R(90,170)*s;fx(BP.x,BP.y,`width:8px;height:8px;border-radius:50%;background:#ffb0e0;box-shadow:0 0 10px #ff5fb0`,"",[{transform:at(Math.cos(an)*r,Math.sin(an)*r,1,0),opacity:0},{opacity:1,offset:.3},{transform:at(0,0,.3,0),opacity:0}],{duration:520,delay:i*28})}},1700);
 /* 2300 ms : lancer de la boule, 2630 ms : impact rose */
 setTimeout(()=>{if(!ball)return;nz(0,.35,.3);tn(200,0,.35,"sawtooth",.1,1400);
  ball.animate([{transform:at(0,0,1,0)},{transform:at(P.x-BP.x,P.y-BP.y,1.25,0)}],{duration:330,easing:"cubic-bezier(.6,0,1,.5)",fill:"forwards"})},2300);
 setTimeout(()=>{if(ball){ball.remove();ball=null}
  nz(0,.6,.6);tn(55,0,.8,"sine",.45,20);flash(520,"#ffd0ec",.85);glow(P,460*s,"#ff5fb0",860);
  [["#fff",0],["#ff9ad0",110],["#c0207e",220]].forEach(([c,dl])=>ring(P,c,220*s,950,dl,7,5));
  sparks(P,18,160*s,760,["#fff","#ffb0e0","#ff5fb0"]);dustAt({x:P.x,y:P.y+P.h*.3},s,10);shakeScr(12,600);shk(T.z,22,560)},2640);
 try{await Promise.all([mA.finished,mT.finished])}catch(e){}
 finally{if(ball)ball.remove();try{mA.cancel();mT.cancel()}catch(e){}a.style.zIndex=prevZ;el.style.zIndex=prevT}};

/* ---------- Pluie de Death beams : sans charge, une rafale de petits rayons violets concentrés sur la cible, puis un dernier tir puissant et un flash blanc ---------- */
NV.fzRafale=async u=>{const a=uEl(u),T=tgOf(u,"fzRafale")[0];if(!a||!T)return;
 const s=SC(),el=T.e,A=ctr(a),P=ctr(el),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,px=-uy,py=ux,sg=ux>=0?1:-1,
  H1={x:A.x+ux*58*s+px*28*s,y:A.y+uy*58*s+py*28*s-8*s},H2={x:A.x+ux*58*s-px*28*s,y:A.y+uy*58*s-py*28*s-8*s},NS=50,GAP=36,T0=150,prevZ=a.style.zIndex,light=lo();
 a.style.zIndex=10;
 fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at ${A.x}px ${A.y}px,#12002244,#07000fcc 85%)`,"",[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.93},{opacity:0}],{duration:3700});
 /* les deux bras tendus vers l'adversaire, index et majeur pointés : deux points de lumière aux doigts */
 a.animate([{transform:"none"},{transform:`translate(${ux*14}px,${uy*14}px) scale(1.04)`,offset:.08},{transform:`translate(${ux*14}px,${uy*14}px) scale(1.04)`,offset:.78},{transform:"none"}],{duration:2700,easing:"ease-out"});
 [H1,H2].forEach(h=>glow(h,70*s,"#b44bff",2000));
 tn(1400,0,1.9,"square",.03,600);
 el.animate((()=>{const k=[];for(let i=0;i<22;i++)k.push({transform:`translate(${(i%2?-1:1)*R(1,5)}px,${R(-2,2)}px)`,filter:i%3?"brightness(1.6) drop-shadow(0 0 10px #b44bff)":"none"});k.push({transform:"none",filter:"none"});return k})(),{duration:NS*GAP+T0+200,delay:T0});
 /* la rafale : 50 petits rayons, tous dirigés vers la cible, si rapprochés qu'ils forment un flux continu */
 for(let i=0;i<NS;i++)setTimeout(()=>{const h=i%2?H1:H2,Q={x:P.x+R(-.26,.26)*P.w,y:P.y+R(-.26,.26)*P.h},vx=Q.x-h.x,vy=Q.y-h.y,L=Math.hypot(vx,vy),an=Math.atan2(vy,vx)*180/Math.PI,th=R(3,5)*s;
  fx(h.x,h.y-th/2,`width:${L}px;height:${th}px;border-radius:${th}px;transform-origin:0 50%;background:linear-gradient(90deg,#b44bff,#e8c0ff 50%,#fff);box-shadow:0 0 10px 2px #9a2bff`,"",
   [{transform:`rotate(${an}deg) scale(1,1)`,opacity:1},{transform:`rotate(${an}deg) scale(1,1)`,opacity:1,offset:.45},{transform:`rotate(${an}deg) scale(1,.2)`,opacity:0}],{duration:130,easing:"linear"});
  glow(Q,R(46,72)*s,"#c070ff",190);
  if(i%3==0){const E={x:P.x+R(-.45,.45)*P.w,y:P.y+R(-.4,.4)*P.h};glow(E,R(110,160)*s,"#9a2bff",360);ring(E,"#e8c0ff",R(70,100)*s,360,0,3,2.4)}
  if(i%5==0)sparks(Q,3,60*s,320,["#fff","#c070ff"]);
  if(i%4==0)shk(T.z,4,120);
  if(!light||i%2==0)tn(900+R(0,400),0,.035,"square",.045,500);if(i%6==0)nz(0,.05,.18)},T0+i*GAP);
 await wait(T0+NS*GAP+60);
 /* un dernier tir, plus puissant : bref silence lumineux aux doigts, puis rayon épais et flash blanc sur tout l'écran */
 const M={x:(H1.x+H2.x)/2,y:(H1.y+H2.y)/2},vx=P.x-M.x,vy=P.y-M.y,L=Math.hypot(vx,vy),an=Math.atan2(vy,vx)*180/Math.PI;
 glow(M,150*s,"#fff",260);tn(500,0,.25,"sawtooth",.12,200);
 await wait(230);
 const lay=(th,bg,sh,dur)=>fx(M.x,M.y-th/2,`width:${L}px;height:${th}px;border-radius:${th}px;transform-origin:0 50%;background:${bg};box-shadow:${sh}`,"",[{transform:`rotate(${an}deg) scale(0,1)`,opacity:1},{transform:`rotate(${an}deg) scale(1,1)`,opacity:1,offset:.12},{transform:`rotate(${an}deg) scale(1,1)`,opacity:1,offset:.5},{transform:`rotate(${an}deg) scale(1,0)`,opacity:0}],{duration:dur});
 lay(46*s,"linear-gradient(transparent,#7a1fd0aa 50%,transparent)","0 0 40px #7a1fd0",520);
 lay(22*s,"linear-gradient(transparent,#b44bff 45%,#fff 50%,#b44bff 55%,transparent)","0 0 26px #9a2bff",460);
 lay(7*s,"#fff","0 0 14px #fff",400);
 nz(0,.5,.55);tn(70,0,.7,"sine",.45,22);tn(2000,0,.2,"sawtooth",.16,150);
 glow(P,420*s,"#e8c0ff",760);[["#fff",0],["#c070ff",110],["#7a1fd0",220]].forEach(([c,dl])=>ring(P,c,200*s,900,dl,6,5));sparks(P,18,150*s,720,["#fff","#c070ff","#9a2bff"]);shk(T.z,22,560);shakeScr(10,520);
 fx(0,0,"width:100vw;height:100vh;background:#fff","",[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.4},{opacity:0}],{duration:900});
 await wait(1000);a.style.zIndex=prevZ};

/* ---------- aides pour les attaques de la forme finale ---------- */
function rockCss(sz){const pts=[];for(let i=0;i<9;i++){const a=i/9*6.283,r=R(.72,1)*50;pts.push(`${(50+Math.cos(a)*r).toFixed(1)}% ${(50+Math.sin(a)*r).toFixed(1)}%`)}
 return `width:${sz}px;height:${sz}px;clip-path:polygon(${pts.join(",")});background:radial-gradient(circle at 35% 30%,#c4b49a,#7d6c56 55%,#4a3f33)`}
function debris(p,n,s,dist,dur){for(let i=0;i<n;i++){const an=R(0,6.283),d=dist*R(.3,1),sz=R(10,34)*s;
 fx(p.x,p.y,rockCss(sz),"",[{transform:at(0,0,.5,0),opacity:1},{transform:at(Math.cos(an)*d,Math.sin(an)*d-R(20,90),1,R(-360,360)),opacity:1,offset:.6},{transform:at(Math.cos(an)*d*1.1,Math.sin(an)*d+R(10,60),.9,R(-540,540)),opacity:0}],{duration:dur*R(.7,1.2)})}}
function smoke(p,n,s,dur,col){for(let i=0;i<n;i++){const sz=R(60,150)*s;
 fx(p.x+R(-50,50)*s,p.y+R(-20,20)*s,`width:${sz}px;height:${sz}px;border-radius:50%;background:radial-gradient(${col||"#cdbfa8cc"},transparent 70%)`,"",[{transform:at(0,0,.4,0),opacity:0},{transform:at(R(-40,40),-R(30,110),1,0),opacity:.8,offset:.3},{transform:at(R(-60,60),-R(80,200),1.6,0),opacity:0}],{duration:dur*R(.8,1.2),delay:R(0,200)})}}
function fissure(y,s){const W=innerWidth,Hh=innerHeight,e=document.createElement("div");e.className="fzfx";e.style.cssText=`left:0;top:0;width:${W}px;height:${Hh}px`;
 let d=`M${W*.04} ${y}`,x=W*.04;while(x<W*.96){x+=R(30,70);d+=` L${x.toFixed(0)} ${(y+R(-26,26)).toFixed(0)}`}
 e.innerHTML=`<svg width="${W}" height="${Hh}"><path d="${d}" fill="none" stroke="#1a0828" stroke-width="${12*s}" stroke-linejoin="round" style="filter:drop-shadow(0 0 10px #b44bff)"/><path d="${d}" fill="none" stroke="#e8c0ff" stroke-width="${3*s}" stroke-linejoin="round"/></svg>`;
 document.body.appendChild(e);
 e.querySelectorAll("path").forEach(q=>{try{const L=q.getTotalLength();q.style.strokeDasharray=L;q.animate([{strokeDashoffset:L},{strokeDashoffset:0}],{duration:520,easing:"ease-out",fill:"forwards"})}catch(x){}});
 e.animate([{opacity:1},{opacity:1,offset:.7},{opacity:0}],{duration:2200}).onfinish=()=>e.remove()}

/* ---------- Psycho blast : un énorme rocher arraché au sol par la pensée, lancé sur l'adversaire ---------- */
NV.fzPsy=async u=>{const a=uEl(u),T=tgOf(u,"fzPsy")[0];if(!a||!T)return;
 const s=SC(),A=ctr(a),P=ctr(T.e),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,sg=ux>=0?1:-1,
  GP={x:A.x+ux*44*s,y:A.y+A.h*.42},HV={x:A.x+ux*70*s,y:A.y-A.h*.5-40*s},RS=170*s,prevZ=a.style.zIndex;
 a.style.zIndex=10;
 fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at ${A.x}px ${A.y}px,#12002233,#07000fcc 88%)`,"",[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.9},{opacity:0}],{duration:2900});
 /* la main s'abaisse légèrement vers le sol, puis un geste sec */
 a.animate([{transform:"none"},{transform:`translate(${ux*4}px,6px) rotate(${sg*3}deg)`,offset:.15},{transform:`translate(${ux*4}px,6px) rotate(${sg*3}deg)`,offset:.5},{transform:`translate(${ux*22}px,${uy*22}px) rotate(${-sg*6}deg)`,offset:.58},{transform:"none"}],{duration:2000});
 cracksAt(GP,s*.8);dustAt(GP,s,8);tn(60,0,.9,"sawtooth",.05,90);nz(0,.9,.08);
 /* le rocher sort du sol et s'élève lentement, enveloppé d'une aura de légères distorsions */
 const rk=document.createElement("div");rk.className="fzfx";rk.style.cssText=`left:${GP.x}px;top:${GP.y}px;${rockCss(RS)};filter:drop-shadow(0 6px 8px #0009)`;document.body.appendChild(rk);
 rk.animate([{transform:at(0,40,.3,0),opacity:0},{transform:at(0,0,.8,-10),opacity:1,offset:.25},{transform:at(HV.x-GP.x,HV.y-GP.y,1,12),opacity:1}],{duration:1200,easing:"ease-out",fill:"forwards"});
 debris(GP,10,s,90,1000);
 for(let i=0;i<3;i++)fx(HV.x,HV.y,`width:${RS*1.7}px;height:${RS*1.7}px;border-radius:50%;backdrop-filter:blur(2px) hue-rotate(35deg);-webkit-backdrop-filter:blur(2px) hue-rotate(35deg);border:2px solid #b44bff44`,"",[{transform:at(0,0,.6,0),opacity:0},{transform:at(0,0,1,0),opacity:.9,offset:.4},{transform:at(0,0,1.25,0),opacity:0}],{duration:700,delay:600+i*260});
 await wait(1300);
 /* il projette le rocher : traînée de poussière */
 nz(0,.3,.3);tn(200,0,.3,"sawtooth",.1,1200);
 rk.animate([{transform:at(HV.x-GP.x,HV.y-GP.y,1,12)},{transform:at(P.x-GP.x,P.y-GP.y,1.15,740)}],{duration:380,easing:"cubic-bezier(.6,0,1,.5)",fill:"forwards"});
 for(let i=0;i<10;i++)setTimeout(()=>{const k=i/10,q={x:HV.x+(P.x-HV.x)*k,y:HV.y+(P.y-HV.y)*k};smoke(q,1,s*.7,500)},i*38);
 await wait(370);rk.remove();
 /* impact : explosion de débris et de poussière */
 nz(0,.6,.6);tn(55,0,.8,"sine",.45,20);flash(260,"#fff",.5);glow(P,300*s,"#e8d8b8",600);
 [["#fff",0],["#c4b49a",110]].forEach(([c,dl])=>ring(P,c,200*s,800,dl,6,4));
 debris(P,24,s,230,1300);smoke({x:P.x,y:P.y+P.h*.2},12,s*1.2,1500);dustAt({x:P.x,y:P.y+P.h*.3},s,12);cracksAt({x:P.x,y:P.y+P.h*.4},s);
 shakeScr(12,600);shk(T.z,22,560);
 T.e.animate([{transform:"none",filter:"brightness(2.4)"},{transform:`translate(${ux*30}px,${uy*30}px)`,filter:"brightness(1.3)",offset:.3},{transform:"none",filter:"none"}],{duration:700});
 await wait(1200);a.style.zIndex=prevZ};

/* ---------- Death Wave : sphère aux deux doigts, large geste circulaire, lame violette en diagonale, entaille lumineuse, fissure du terrain ---------- */
NV.fzWave=async u=>{const a=uEl(u),T=tgOf(u,"fzWave");if(!a||!T.length)return;
 const s=SC(),W=innerWidth,H=innerHeight,A=ctr(a),TP=T.map(o=>ctr(o.e)),M={x:TP.reduce((q,p)=>q+p.x,0)/TP.length,y:TP.reduce((q,p)=>q+p.y,0)/TP.length},
  dx=M.x-A.x,dy=M.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,F={x:A.x+ux*58*s,y:A.y+uy*58*s-8*s},HY=Math.hypot(W,H),ANG=-32,prevZ=a.style.zIndex;
 a.style.zIndex=10;
 fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at ${A.x}px ${A.y}px,#12002244,#07000fcc 85%)`,"",[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.93},{opacity:0}],{duration:3600});
 /* index et majeur joints : une petite sphère d'énergie qui brille de plus en plus fort */
 fx(F.x,F.y,`width:${32*s}px;height:${32*s}px;border-radius:50%;background:radial-gradient(#fff,#b44bff 45%,transparent 70%);box-shadow:0 0 22px #b44bff`,"",[{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,1,0),opacity:1,offset:.5},{transform:at(0,0,2.4,0),opacity:1}],{duration:700});
 for(let i=0;i<14;i++){const an=R(0,6.28),r=R(60,130)*s;fx(F.x,F.y,`width:6px;height:6px;border-radius:50%;background:#e8c0ff;box-shadow:0 0 8px #b44bff`,"",[{transform:at(Math.cos(an)*r,Math.sin(an)*r,1,0),opacity:0},{opacity:1,offset:.3},{transform:at(0,0,.3,0),opacity:0}],{duration:520,delay:i*30})}
 tn(300,0,.7,"sine",.06,1600);
 await wait(700);
 /* large mouvement circulaire du bras : croissant lumineux autour de Freezer */
 a.animate([{transform:"none"},{transform:"rotate(-8deg) translateY(-6px)",offset:.4},{transform:"rotate(8deg) scale(1.06)",offset:.7},{transform:"none"}],{duration:900});
 fx(A.x,A.y,`width:${300*s}px;height:${300*s}px;border-radius:50%;border:${14*s}px solid transparent;border-top-color:#e8c0ff;border-right-color:#b44bff;filter:drop-shadow(0 0 14px #b44bff)`,"",[{transform:at(0,0,.6,-120),opacity:0},{transform:at(0,0,1,60),opacity:1,offset:.4},{transform:at(0,0,1.25,240),opacity:0}],{duration:450});
 nz(0,.3,.25);tn(500,0,.3,"sawtooth",.1,1500);
 await wait(430);
 /* la lame violette gigantesque fend l'écran en diagonale */
 const rad=ANG*Math.PI/180,n={x:-Math.sin(rad),y:Math.cos(rad)},C0={x:M.x-n.x*HY*.7,y:M.y-n.y*HY*.7},C1={x:M.x+n.x*HY*.7,y:M.y+n.y*HY*.7},BL=HY*1.25,BH=110*s;
 fx(C0.x,C0.y,`width:${BL}px;height:${BH}px;clip-path:polygon(0 50%,50% 0,100% 50%,50% 100%);background:linear-gradient(90deg,#7a1fd0,#e8c0ff 50%,#7a1fd0);filter:drop-shadow(0 0 24px #b44bff)`,"",
  [{transform:`translate(-50%,-50%) rotate(${ANG}deg)`,opacity:1},{transform:`translate(-50%,-50%) translate(${C1.x-C0.x}px,${C1.y-C0.y}px) rotate(${ANG}deg)`,opacity:1}],{duration:420,easing:"cubic-bezier(.4,0,.6,1)"});
 fx(0,0,"width:100vw;height:100vh;background:#fff","",[{opacity:0},{opacity:.7,offset:.5},{opacity:0}],{duration:420});
 nz(0,.4,.5);tn(2200,0,.2,"sawtooth",.18,150);
 /* l'entaille lumineuse reste derrière la lame, les ennemis sont tranchés */
 fx(M.x,M.y,`width:${BL}px;height:${8*s}px;background:linear-gradient(90deg,transparent,#fff 15%,#fff 85%,transparent);box-shadow:0 0 24px 8px #b44bff,0 0 60px 20px #7a1fd0aa`,"",
  [{transform:`translate(-50%,-50%) rotate(${ANG}deg) scaleX(0)`,opacity:1},{transform:`translate(-50%,-50%) rotate(${ANG}deg) scaleX(1)`,opacity:1,offset:.12},{transform:`translate(-50%,-50%) rotate(${ANG}deg) scaleX(1)`,opacity:1,offset:.55},{transform:`translate(-50%,-50%) rotate(${ANG}deg) scaleX(1) scaleY(.2)`,opacity:0}],{duration:1600,delay:200});
 setTimeout(()=>T.forEach((o,i)=>{const p=TP[i];glow(p,260*s,"#b44bff",700);ring(p,"#e8c0ff",170*s,700,0,5,3);sparks(p,12,120*s,650,["#fff","#c070ff"]);shk(o.z,20,520);
  try{o.e.animate([{filter:"brightness(3) drop-shadow(0 0 16px #b44bff)"},{filter:"none"}],{duration:700})}catch(x){}}),210);
 await wait(520);
 /* une immense fissure se creuse sur le terrain, roches et poussière */
 const GY=M.y+(TP[0]?ctr(T[0].e).h*.42:60);
 fissure(GY,s);shakeScr(14,900);nz(0,.6,.45);tn(48,0,.9,"sine",.4,18);
 for(let i=0;i<9;i++)setTimeout(()=>{const q={x:R(.08,.92)*W,y:GY+R(-10,14)};debris(q,3,s,120,1100);smoke(q,1,s,1100);dustAt(q,s,3)},i*90);
 await wait(1900);a.style.zIndex=prevZ};

/* ---------- Death ball : étincelle rouge violacée → sphère gigantesque, éclairs rouges, lancer, explosion rouge et violette, onde de choc ---------- */
NV.fzBall=async u=>{const a=uEl(u),T=tgOf(u,"fzBall");if(!a||!T.length)return;
 const s=SC(),W=innerWidth,H=innerHeight,A=ctr(a),TP=T.map(o=>ctr(o.e)),M={x:TP.reduce((q,p)=>q+p.x,0)/TP.length,y:TP.reduce((q,p)=>q+p.y,0)/TP.length},
  RM=Math.min(W,H)*.32,FP={x:A.x,y:A.y-A.h*.62},S0={x:A.x,y:A.y-A.h*.5-RM*.85},HY=Math.hypot(W,H),light=lo(),prevZ=a.style.zIndex;
 let iv=null;a.style.zIndex=10;
 try{
  fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at ${S0.x}px ${S0.y}px,#2a0820aa,#08000fee 85%)`,"",[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.9},{opacity:0}],{duration:6300});
  /* il lève l'index : une minuscule étincelle rouge violacée */
  a.animate([{transform:"none",filter:"none"},{transform:"translateY(-10px) scale(1.04)",filter:"drop-shadow(0 0 14px #ff2a55)",offset:.15},{transform:"translateY(-14px) scale(1.06)",filter:"brightness(1.4) drop-shadow(0 0 26px #b0107a)",offset:.9},{transform:"none",filter:"none"}],{duration:2500,easing:"ease-in-out"});
  tn(50,0,2.3,"sawtooth",.06,220);nz(0,2.2,.07);
  fx(FP.x,FP.y,`width:${14*s}px;height:${14*s}px;border-radius:50%;background:radial-gradient(#fff,#ff4a7a 40%,#b0107a 70%,transparent);box-shadow:0 0 16px #ff2a55`,"",[{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,1,0),opacity:1,offset:.5},{transform:at(0,0,1.4,0),opacity:1}],{duration:500});
  /* elle grossit progressivement : aura, éclairs rouges, particules en orbite */
  const sph=document.createElement("div");sph.className="fzfx";sph.style.cssText=`left:${S0.x}px;top:${S0.y}px;width:${RM*2}px;height:${RM*2}px`;
  sph.innerHTML=`<div style="position:absolute;inset:-32%;border-radius:50%;background:radial-gradient(circle,#ff2a5588 0,#b0107a77 38%,#5a0fa055 58%,transparent 72%);filter:blur(10px)"></div>
<div style="position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 38% 32%,#fff 0,#ffb0c8 8%,#ff3060 30%,#b0107a 62%,#4a0a6a 100%);box-shadow:0 0 80px 30px #ff2a55aa,0 0 200px 80px #7a1fd088,inset 0 0 70px 20px #ff2a55"></div>
<svg viewBox="-60 -60 120 120" style="position:absolute;inset:-8%;width:116%;height:116%;overflow:visible;filter:drop-shadow(0 0 3px #ff1a1a)"></svg>
<div class="fz-orb" style="position:absolute;inset:0"></div>`;
  document.body.appendChild(sph);
  const orb=sph.querySelector(".fz-orb");
  for(let i=0;i<(light?12:26);i++){const sz=R(5,13)*s,dist=RM*R(1.02,1.45);
   const e=document.createElement("div");e.style.cssText=`position:absolute;left:50%;top:50%;width:${sz}px;height:${sz}px;margin:${-sz/2}px 0 0 ${-sz/2}px;border-radius:50%;background:radial-gradient(#fff,#ff6a8a 50%,transparent);box-shadow:0 0 10px #ff2a55;transform:rotate(${R(0,360)}deg) translateX(${dist}px)`;orb.appendChild(e)}
  orb.animate([{transform:"rotate(0deg)"},{transform:"rotate(360deg)"}],{duration:3200,iterations:Infinity});
  sph.animate([{filter:"brightness(1)"},{filter:"brightness(1.3)"}],{duration:260,iterations:Infinity,direction:"alternate"});
  const svg=sph.querySelector("svg");iv=setInterval(()=>bolts(svg),90);
  sph.animate([{transform:at(0,0,.02,0),opacity:0},{transform:at(0,0,.3,0),opacity:1,offset:.25},{transform:at(0,0,1,0),opacity:1}],{duration:2100,easing:"cubic-bezier(.2,.7,.3,1)",fill:"forwards"});
  await wait(2400);
  /* il projette la sphère vers l'adversaire : elle grossit et envahit l'écran */
  tn(130,0,.9,"sawtooth",.1,1600);nz(0,.9,.3);
  sph.animate([{transform:at(0,0,1,0)},{transform:at(M.x-S0.x,M.y-S0.y,3.4,0)}],{duration:1000,easing:"cubic-bezier(.65,0,.9,.55)",fill:"forwards"});
  a.animate([{transform:"translateY(-14px) scale(1.06)"},{transform:`translate(${(M.x-A.x)*.06}px,${(M.y-A.y)*.06}px) scale(1.02)`,offset:.3},{transform:"none"}],{duration:700});
  await wait(980);
  /* impact : explosion colossale rouge et violette, onde de choc */
  fx(0,0,"width:100vw;height:100vh;background:#fff","",[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.35},{opacity:0}],{duration:1100});
  sph.remove();clearInterval(iv);iv=null;
  tn(45,0,1.6,"sine",.4,18);nz(0,1.9,.6);tn(1900,0,.3,"sawtooth",.18,90);
  fx(M.x,M.y,`width:${HY*1.1}px;height:${HY*1.1}px;border-radius:50%;background:radial-gradient(circle,#fff 0,#ffc0d4 12%,#ff3060 32%,#b0107a 56%,#4a0a6a 68%,transparent 76%)`,"",[{transform:at(0,0,.05,0),opacity:1},{transform:at(0,0,.9,0),opacity:1,offset:.4},{transform:at(0,0,1.25,0),opacity:0}],{duration:2000});
  const sz=Math.min(W,H)*.5;
  [["#fff",0],["#ff6a8a",130],["#b0107a",260],["#7a1fd0",390]].forEach(([c,dl],i)=>fx(M.x,M.y,`width:${sz}px;height:${sz}px;border-radius:50%;border:${24-i*4}px solid ${c};box-shadow:0 0 30px ${c}`,"",[{transform:at(0,0,.1,0),opacity:0},{transform:at(0,0,.25,0),opacity:1,offset:.1},{transform:at(0,0,HY*1.7/sz,0),opacity:0}],{duration:1600,delay:dl,easing:"cubic-bezier(.2,.6,.3,1)"}));
  for(let i=0;i<(light?30:60);i++){const an=R(0,6.283),dist=R(.1,.75)*HY,zz=R(40,120)*s;
   fx(M.x,M.y,`width:${zz}px;height:${zz}px;border-radius:50%;background:radial-gradient(#ffd0e0,#ff3060 45%,#7a1fd0 70%,transparent)`,"",[{transform:at(0,0,.3,0),opacity:1},{transform:at(Math.cos(an)*dist,Math.sin(an)*dist,1.3,0),opacity:0}],{duration:R(1200,2300),delay:R(0,250)})}
  for(let i=0;i<(light?12:22);i++){const zz=R(100,260)*s;
   fx(M.x+R(-.5,.5)*W*.7,M.y+R(-.4,.4)*H*.5,`width:${zz}px;height:${zz}px;border-radius:50%;background:radial-gradient(#2a1030cc,#140818aa 55%,transparent)`,"",[{transform:at(0,0,.4,0),opacity:0},{transform:at(R(-40,40),-R(40,120),1,0),opacity:.7,offset:.3},{transform:at(R(-60,60),-R(160,300),1.7,0),opacity:0}],{duration:R(1800,2700),delay:R(200,600)})}
  T.forEach((o,i)=>{const p=TP[i];glow(p,260*s,"#ff3060",900,i*80);ring(p,"#ff6a8a",180*s,800,i*80,6,3);
   setTimeout(()=>{try{o.e.animate([{filter:"brightness(3) saturate(.6) drop-shadow(0 0 22px #ff2a55)"},{filter:"brightness(1.5)",offset:.4},{filter:"none"}],{duration:1100});
    const dx=p.x-M.x,dy=p.y-M.y,l=Math.hypot(dx,dy)||1;o.e.animate([{transform:"none"},{transform:`translate(${dx/l*26}px,${dy/l*26}px)`,offset:.2},{transform:"none"}],{duration:700});shk(o.z,14,520)}catch(e){}},i*80)});
  shakeScr(16,900);shk(u,8,400);
  await wait(3100);
 }finally{if(iv)clearInterval(iv);a.style.zIndex=prevZ}};

/* ---------- Sphère de prison : Freezer apparaît derrière sa cible, la prisonnière d'une sphère dorée, la balade comme un ballon, la frappe au loin, implosion dorée ---------- */
NV.fzPrison=async u=>{const a=uEl(u),T=tgOf(u,"fzPrison")[0];if(!a||!T)return;
 const s=SC(),el=T.e,A=ctr(a),P=ctr(el),W=innerWidth,dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,sg=ux>=0?1:-1,
  BR=Math.max(P.w,P.h)*.72,GOLD="#ffd34a",DUR=4100,prevZ=a.style.zIndex,prevT=el.style.zIndex,
  BH={x:dx+ux*110*s,y:dy+uy*110*s},L={x:sg*Math.min(W*.3,320*s),y:P.h*.25};
 a.style.zIndex=10;el.style.zIndex=9;
 fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at ${P.x}px ${P.y}px,#2a1a0033,#0a0618dd 88%)`,"",[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.92},{opacity:0}],{duration:DUR});
 /* positions de la sphère (et de la cible prisonnière) : flottement, 5 rebonds, coup de pied, chute */
 const S=[[0,0,0],[700,0,0],[1100,0,-50*s]];
 for(let i=0;i<5;i++)S.push([1150+230*(i+1),(i%2?1:-1)*R(80,150)*s,-R(20,110)*s]);
 const tk=2300+300;S.push([tk,sg*40*s,-90*s],[tk+450,L.x,L.y],[tk+520,L.x,L.y-26*s],[tk+600,L.x,L.y]);
 /* la cible suit la sphère puis disparaît dans l'implosion et revient */
 const kT=S.map(q=>({offset:q[0]/DUR,transform:tf(q[1],q[2],0,1),opacity:1}));
 kT.push({offset:(tk+680)/DUR,transform:tf(L.x,L.y,0,.6),opacity:0},{offset:(tk+700)/DUR,transform:tf(0,0,0,1),opacity:0},{offset:(DUR-420)/DUR,transform:tf(0,0,0,1),opacity:0},{offset:1,transform:tf(0,0,0,1),opacity:1});
 kT[0].offset=0;
 /* Freezer : disparaît, réapparaît derrière la cible, suit la sphère et la frappe */
 const kA=[{offset:0,transform:tf(0,0,0,1),opacity:1},{offset:180/DUR,transform:tf(0,0,0,.6),opacity:0},{offset:181/DUR,transform:tf(BH.x,BH.y,0,1),opacity:0},{offset:420/DUR,transform:tf(BH.x,BH.y,0,1),opacity:1}];
 S.slice(3,8).forEach(q=>{kA.push({offset:(q[0]-70)/DUR,transform:tf(BH.x+q[1]*.35,BH.y+q[2]*.35,0,1),opacity:1},{offset:q[0]/DUR,transform:tf(BH.x+q[1]*.5,BH.y+q[2]*.5,sg*8,1.08),opacity:1})});
 kA.push({offset:(tk-60)/DUR,transform:tf(BH.x*.8,BH.y*.8,-sg*10,1),opacity:1},{offset:tk/DUR,transform:tf(BH.x*.5+sg*50*s,BH.y*.5,sg*18,1.12),opacity:1},{offset:(tk+300)/DUR,transform:tf(BH.x*.5+sg*50*s,BH.y*.5,0,1.04),opacity:1},{offset:(tk+420)/DUR,transform:tf(BH.x*.5+sg*50*s,BH.y*.5,0,1),opacity:0},{offset:(tk+421)/DUR,transform:tf(0,0,0,1),opacity:0},{offset:(DUR-300)/DUR,transform:tf(0,0,0,1),opacity:0},{offset:1,transform:tf(0,0,0,1),opacity:1});
 const mA=a.animate(kA,{duration:DUR,fill:"forwards"}),mT=el.animate(kT,{duration:DUR,fill:"forwards"});
 /* la sphère dorée se matérialise autour de la cible et la suit */
 const sp=document.createElement("div");sp.className="fzfx";
 sp.style.cssText=`left:${P.x}px;top:${P.y}px;width:${BR*2}px;height:${BR*2}px;border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff9 0,#ffe08a55 25%,#ffd34a44 60%,#b8860b66 100%);border:3px solid #ffe08a;box-shadow:0 0 40px 12px #ffd34a88,inset 0 0 40px #ffe08a88`;
 document.body.appendChild(sp);
 const spF=S.map(q=>({offset:q[0]/DUR,transform:`translate(-50%,-50%) translate(${q[1]}px,${q[2]}px) scale(${q[0]<700?.01:1})`,opacity:q[0]<700?0:1}));
 spF.splice(1,0,{offset:640/DUR,transform:`translate(-50%,-50%) translate(0px,0px) scale(.3)`,opacity:0});spF.splice(2,0,{offset:700/DUR,transform:`translate(-50%,-50%) translate(0px,0px) scale(1)`,opacity:1});
 spF[spF.length-1].transform=`translate(-50%,-50%) translate(${L.x}px,${L.y}px) scale(1)`;
 spF.push({offset:(tk+660)/DUR,transform:`translate(-50%,-50%) translate(${L.x}px,${L.y}px) scale(.55)`,opacity:1},{offset:(tk+700)/DUR,transform:`translate(-50%,-50%) translate(${L.x}px,${L.y}px) scale(.2)`,opacity:0},{offset:1,transform:`translate(-50%,-50%) translate(${L.x}px,${L.y}px) scale(.2)`,opacity:0});
 const mS=sp.animate(spF,{duration:DUR,fill:"forwards"});
 tn(900,0,.3,"sine",.06,300);
 setTimeout(()=>{glow(P,BR*3,GOLD,500);ring(P,"#fff",BR*2.4,500,0,5,2);nz(0,.2,.3)},700);
 /* les coups : flash à chaque rebond */
 S.slice(3,8).forEach(q=>setTimeout(()=>{const c={x:P.x+q[1],y:P.y+q[2]};glow(c,BR*2.2,GOLD,320);ring(c,"#fff",BR*1.6,380,0,4,2);sparks(c,6,70*s,380,["#fff",GOLD]);nz(0,.08,.35);tn(250+R(0,200),0,.07,"square",.2,60)},q[0]));
 /* le coup de pied */
 setTimeout(()=>{const c={x:P.x+sg*40*s,y:P.y-90*s};flash(200,"#fff3c0",.5);glow(c,BR*3,"#fff",420);ring(c,GOLD,BR*2.4,500,0,6,3.4);sparks(c,14,120*s,500,["#fff",GOLD]);nz(0,.3,.5);tn(120,0,.3,"square",.3,40)},tk);
 /* implosion dorée à l'impact au sol */
 setTimeout(()=>{const g={x:P.x+L.x,y:P.y+L.y};
  nz(0,.5,.5);tn(70,0,.8,"sine",.4,20);flash(240,"#ffe08a",.5);
  for(let i=0;i<4;i++)fx(g.x,g.y,`width:${BR*7}px;height:${BR*7}px;border-radius:50%;border:${8-i}px solid ${i%2?"#fff":GOLD};box-shadow:0 0 24px ${GOLD}`,"",[{transform:at(0,0,1,0),opacity:0},{opacity:1,offset:.2},{transform:at(0,0,.05,0),opacity:0}],{duration:650,delay:i*110,easing:"ease-in"});
  for(let i=0;i<30;i++){const an=R(0,6.283),r=R(160,420)*s;fx(g.x,g.y,i%3?`width:${R(6,12)}px;height:${R(6,12)}px;border-radius:50%;background:${GOLD};box-shadow:0 0 10px ${GOLD}`:rockCss(R(12,26)*s),"",[{transform:at(Math.cos(an)*r,Math.sin(an)*r,1,0),opacity:0},{opacity:1,offset:.25},{transform:at(0,0,.2,R(-360,360)),opacity:0}],{duration:R(500,800),delay:R(0,200),easing:"ease-in"})}
  fx(g.x,g.y,`width:${BR*3}px;height:${BR*3}px;border-radius:50%;background:radial-gradient(#000 0,#2a1a00 40%,transparent 70%)`,"",[{transform:at(0,0,.1,0),opacity:0},{transform:at(0,0,1.2,0),opacity:1,offset:.5},{transform:at(0,0,.1,0),opacity:0}],{duration:760,delay:200});
  fx(g.x,g.y,`width:${BR*5}px;height:${BR*5}px;border-radius:50%;background:radial-gradient(#fff,${GOLD} 40%,transparent 70%)`,"",[{transform:at(0,0,.05,0),opacity:0},{transform:at(0,0,1,0),opacity:1,offset:.7},{transform:at(0,0,1.4,0),opacity:0}],{duration:520,delay:620});
  shakeScr(10,700)},tk+450);
 try{await Promise.all([mA.finished,mT.finished,mS.finished])}catch(e){}
 finally{sp.remove();try{mA.cancel();mT.cancel()}catch(e){}a.style.zIndex=prevZ;el.style.zIndex=prevT}};

/* ---------- Exécution (télékinésie) : projectile quasi invisible, lévitation, distorsions, poing qui se referme, explosion interne ---------- */
async function execAnim(u,x){const a=uEl(u),el=uEl(x);if(!a||!el)return;
 const s=SC(),A=ctr(a),P=ctr(el),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,F={x:A.x+ux*58*s,y:A.y+uy*58*s-8*s},prevZ=a.style.zIndex,LH=Math.min(innerHeight*.34,230*s);
 a.style.zIndex=10;
 fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at ${P.x}px ${P.y}px,#12002233,#07000fcc 88%)`,"",[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.92},{opacity:0}],{duration:3900});
 /* l'index tendu : un projectile presque imperceptible se fixe sur la cible */
 fx(F.x,F.y,`width:5px;height:5px;border-radius:50%;background:#e8c0ff;box-shadow:0 0 6px #b44bff`,"",[{transform:at(0,0,1,0),opacity:.55},{transform:at(P.x-F.x,P.y-F.y,.8,0),opacity:.3}],{duration:320,easing:"linear"});
 tn(1700,0,.3,"sine",.02,1900);
 await wait(340);
 ring(P,"#b44bff55",70*s,500,0,2,1.8);
 /* le bras se lève lentement : la cible est soulevée toujours plus haut, des distorsions apparaissent autour d'elle */
 a.animate([{transform:"none"},{transform:"translateY(-10px) scale(1.04)",offset:.6},{transform:"translateY(-14px) scale(1.06)"}],{duration:1900,fill:"forwards"});
 el.animate([{transform:"none"},{transform:`translateY(${-LH*.3}px) rotate(-3deg)`,offset:.25},{transform:`translateY(${-LH*.7}px) rotate(4deg)`,offset:.6},{transform:`translateY(${-LH}px) rotate(-2deg) scale(.94)`}],{duration:1900,easing:"ease-in-out",fill:"forwards"});
 for(let i=0;i<6;i++)fx(P.x,P.y,`width:${P.w*1.9}px;height:${P.w*1.9}px;border-radius:50%;backdrop-filter:blur(2px) hue-rotate(40deg);-webkit-backdrop-filter:blur(2px) hue-rotate(40deg);border:2px solid #b44bff55`,"",
  [{transform:at(0,0,1.2,0),opacity:0},{transform:at(0,-LH*(.3+i*.1),.8,0),opacity:.9,offset:.5},{transform:at(0,-LH,.4,0),opacity:0}],{duration:1500,delay:i*260});
 for(let i=0;i<14;i++){const an=i/14*360;fx(P.x,P.y-LH*.5,`width:${70*s}px;height:3px;transform-origin:0 50%;background:linear-gradient(90deg,#e8c0ff,transparent)`,"",[{transform:`rotate(${an}deg) translateX(${120*s}px)`,opacity:0},{transform:`rotate(${an}deg) translateX(${60*s}px)`,opacity:.8,offset:.6},{transform:`rotate(${an}deg) translateX(${14*s}px)`,opacity:0}],{duration:1700,delay:300+i*30})}
 await wait(1950);
 /* il serre brutalement le poing : explosion interne, flash blanc et violet */
 const C={x:P.x,y:P.y-LH};nz(0,.5,.6);tn(60,0,.9,"sine",.45,22);tn(1500,0,.25,"sawtooth",.16,90);
 el.animate([{transform:`translateY(${-LH}px) scale(.94)`},{transform:`translateY(${-LH}px) scale(.55)`}],{duration:140,fill:"forwards"});
 await wait(150);
 el.style.visibility="hidden";
 fx(0,0,"width:100vw;height:100vh;background:#fff","",[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.4},{opacity:0}],{duration:900});
 fx(0,0,"width:100vw;height:100vh;background:radial-gradient(circle,#b44bff88,transparent 70%)","",[{opacity:0},{opacity:1,offset:.2},{opacity:0}],{duration:1100});
 glow(C,460*s,"#b44bff",900);[["#fff",0],["#e8c0ff",100],["#b44bff",200]].forEach(([c,dl])=>ring(C,c,240*s,900,dl,7,5));
 sparks(C,30,240*s,900,["#fff","#c070ff","#9a2bff"]);shakeScr(14,700);
 await wait(950);
 try{el.getAnimations().forEach(q=>q.cancel());a.getAnimations().forEach(q=>q.cancel())}catch(e){}
 el.style.visibility="";a.style.zIndex=prevZ}
/* riposte du passif « Orgueil de l'empereur » */
async function counterFx(x,t){const a=uEl(x),e=uEl(t);if(!a||!e)return;const A=ctr(a),P=ctr(e),s=SC(),dx=P.x-A.x,dy=P.y-A.y,L=Math.hypot(dx,dy),an=Math.atan2(dy,dx)*180/Math.PI;
 flash(220,"#e8c0ff",.5);glow(A,220*s,"#ff2a55",500);ring(A,"#ff2a55",160*s,600,0,5,3);nz(0,.3,.4);tn(90,0,.3,"square",.3,40);
 fx(A.x,A.y-6,`width:${L}px;height:12px;border-radius:6px;transform-origin:0 50%;background:linear-gradient(90deg,#fff,#b44bff);box-shadow:0 0 20px #b44bff`,"",[{transform:`rotate(${an}deg) scaleX(0)`,opacity:1},{transform:`rotate(${an}deg) scaleX(1)`,opacity:1,offset:.3},{transform:`rotate(${an}deg) scaleX(1)`,opacity:0}],{duration:420});
 glow(P,220*s,"#b44bff",500,200);shk(t,14,400);await wait(700)}

/* ---------- Barrage et coup de pied (100 %) : charge, barrage de coups, gros coup de pied qui envoie la cible au sol ---------- */
NV.fz100b=async u=>{const a=uEl(u),T=tgOf(u,"fz100b")[0];if(!a||!T)return;
 const s=SC(),el=T.e,A=ctr(a),P=ctr(el),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,sg=Math.sign(dx)||1,ang=Math.atan2(dy,dx)*180/Math.PI,
  DUR=3000,HX=dx*.82,HY=dy*.82,NB=16,TX=sg*260*s,GR=P.h*.14,G={x:P.x+TX,y:P.y+GR+P.h*.5},prevZ=a.style.zIndex,prevT=el.style.zIndex;
 a.style.zIndex=10;el.style.zIndex=9;
 const fa=[[0,0,0,0,1],[260,-ux*14,-uy*14,-sg*5,.94],[420,HX,HY,0,1.08]],ft=[[0,0,0,0,1],[420,0,0,0,1]];
 for(let i=0;i<NB;i++){const t=450+i*52;fa.push([t,HX+(i%2?-1:1)*R(4,10),HY+R(-6,6),(i%2?-1:1)*sg*R(2,5),1.08]);ft.push([t+10,(i%2?1:-1)*sg*R(4,9),R(-4,4),(i%2?1:-1)*R(1,3),.97])}
 fa.push([1330,HX,HY,0,1.08],[1480,HX-sg*34*s,HY,-sg*10,1.04],[1560,HX+sg*8,HY,sg*16,1.14],[1800,HX*.9,HY*.9,sg*6,1.08],[2300,HX*.4,HY*.4,0,1.02],[DUR,0,0,0,1]);
 ft.push([1340,0,0,0,1],[1560,0,0,0,1],[1660,TX*.6,-70*s,sg*300,.98],[1900,TX,GR,sg*720,1],[1990,TX,GR-24,sg*720,1],[2100,TX,GR,sg*720,1],[DUR,0,0,sg*720,1]);
 const mA=a.animate(kfs(fa,DUR,[]),{duration:DUR,fill:"forwards"}),mT=el.animate(kfs(ft,DUR,[]),{duration:DUR,fill:"forwards"});
 fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at 50% 55%,#12002233,#07000fcc 88%)`,"",[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.92},{opacity:0}],{duration:DUR});
 tn(140,0,.3,"sawtooth",.05,700);
 /* 260 → 420 ms : charge fulgurante */
 setTimeout(()=>{nz(0,.25,.3);tn(300,0,.18,"sawtooth",.1,1400);
  for(let i=0;i<14;i++){const q=Math.random(),pp=R(-70,70)*s;fx(A.x+dx*.82*q-uy*pp,A.y+dy*.82*q+ux*pp,`width:${R(110,220)*s}px;height:${R(2,4)}px;border-radius:2px;background:linear-gradient(90deg,transparent,#fff)`,"",[{transform:`translate(-50%,-50%) rotate(${ang}deg) scaleX(.3)`,opacity:.95},{transform:`translate(-50%,-50%) translate(${-ux*90}px,${-uy*90}px) rotate(${ang}deg) scaleX(1)`,opacity:0}],{duration:260})}
  for(let t=0;t<4;t++)setTimeout(()=>ghost(a),t*30)},260);
 /* 450 → 1300 ms : barrage de coups */
 for(let i=0;i<NB;i++)setTimeout(()=>{const Q={x:P.x+R(-.32,.32)*P.w,y:P.y+R(-.32,.32)*P.h};
  glow(Q,100*s,i%3?"#ffd0f0":"#ff9ad0",220);sparks(Q,4,50*s,300,["#fff","#ff9ad0"]);if(i%2==0)ring(Q,"#fff",70*s,260,0,3,2.2);shk(T.z,5,140);tn(160+(i%4)*50,0,.05,"square",.12,60);if(i%3==0)nz(0,.06,.3)},450+i*52+30);
 /* 1480 ms : il recule, 1560 ms : énorme coup de pied circulaire, la cible est projetée */
 setTimeout(()=>{tn(240,0,.3,"sawtooth",.08,900)},1480);
 setTimeout(()=>{nz(0,.3,.5);tn(110,0,.3,"square",.3,45);flash(240,"#fff",.7);glow(P,320*s,"#ffd0f0",520);ring(P,"#fff",200*s,560,0,6,3);sparks(P,16,150*s,650,["#fff","#ff9ad0","#c070ff"]);shk(T.z,20,460);
  fx(A.x+HX,A.y+HY+10*s,`width:${230*s}px;height:${230*s}px;border-radius:50%;border:${16*s}px solid transparent;border-top-color:#fff;border-right-color:#ff9ad0;filter:drop-shadow(0 0 14px #ff5fb0)`,"",[{transform:at(0,0,.5,sg>0?-110:70),opacity:0},{transform:at(0,0,1,sg>0?30:-30),opacity:1,offset:.4},{transform:at(0,0,1.25,sg>0?140:-140),opacity:0}],{duration:340});
  for(let i=0;i<6;i++)fx(P.x+TX*(i/6)*.7,P.y+(G.y-P.y)*Math.pow(i/6,2)*.7,`width:${70*s}px;height:6px;background:linear-gradient(90deg,transparent,#fff);border-radius:3px`,"",[{transform:at(0,0,1,sg*20),opacity:.9},{transform:at(0,0,.4,sg*20),opacity:0}],{duration:240,delay:i*20})},1560);
 /* 1900 ms : chute au sol et onde de choc */
 setTimeout(()=>{nz(0,.45,.55);tn(55,0,.7,"sine",.4,20);flash(300,"#fff",.4);glow(G,300*s,"#ffd0f0",620);
  fx(G.x,G.y,`width:${P.w*2.6}px;height:${P.h*.55}px;border-radius:50%;border:${10*s}px solid #fff;box-shadow:0 0 24px #ff7ac8`,"",[{transform:at(0,0,.2,0),opacity:1},{transform:at(0,0,1.8,0),opacity:0}],{duration:700});
  [["#fff",0],["#ff9ad0",110],["#c0207e",220]].forEach(([c,dl])=>ring(G,c,200*s,900,dl,6,5));
  sparks(G,16,130*s,700,["#fff","#ffb0e0","#ff7ac8"]);dustAt(G,s,10);cracksAt(G,s);shakeScr(12,600);shk(T.z,18,520)},1900);
 try{await Promise.all([mA.finished,mT.finished])}catch(e){}
 finally{try{mA.cancel();mT.cancel()}catch(e){}a.style.zIndex=prevZ;el.style.zIndex=prevT}};

/* ---------- Death saucer : deux disques de ki rose qui tranchent l'adversaire ; le disque peut revenir sur Freezer ou sur l'ennemi ---------- */
NV.fzSaucer=async u=>{const a=uEl(u),T=tgOf(u,"fzSaucer")[0];if(!a||!T)return;
 const s=SC(),el=T.e,A=ctr(a),P=ctr(el),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,sg=ux>=0?1:-1,
  HP={x:A.x+ux*30*s,y:A.y-A.h*.5-26*s},prevZ=a.style.zIndex,ret=u.fzRet,PK="#ff7ac8",DSZ=110*s;
 a.style.zIndex=10;
 fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at ${A.x}px ${A.y}px,#2a082a44,#07000fcc 88%)`,"",[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.93},{opacity:0}],{duration:2900});
 /* il lève la main : un disque de ki rose se forme, puis un second */
 a.animate([{transform:"none"},{transform:`translate(${ux*6}px,-8px) rotate(${-sg*4}deg)`,offset:.3},{transform:`translate(${ux*16}px,${uy*10}px) rotate(${sg*8}deg)`,offset:.55},{transform:"none"}],{duration:1500});
 const disc=(p,k)=>{const e=document.createElement("div");e.className="fzfx";
  e.style.cssText=`left:${p.x}px;top:${p.y}px;width:${DSZ}px;height:${DSZ*.3}px;border-radius:50%;background:radial-gradient(ellipse,#fff 0,#ffd0ec 30%,${PK} 62%,#b0107a 100%);box-shadow:0 0 24px 6px #ff5fb0`;document.body.appendChild(e);
  e.animate([{transform:`translate(-50%,-50%) rotate(${k}deg) scaleY(1)`},{transform:`translate(-50%,-50%) rotate(${k+10}deg) scaleY(.5)`}],{duration:90,iterations:Infinity,direction:"alternate"});return e};
 const flight=(e,pts,dur,ease)=>e.animate(pts.map((q,i)=>({offset:i/(pts.length-1),transform:`translate(-50%,-50%) translate(${q[0]-pts[0][0]}px,${q[1]-pts[0][1]}px) rotate(${i*180}deg) scale(${q[2]||1})`})),{duration:dur,easing:ease||"ease-in",fill:"forwards"});
 const slash=(p,an)=>{fx(p.x,p.y,`width:${P.w*2}px;height:${6*s}px;border-radius:4px;background:linear-gradient(90deg,transparent,#fff 20%,#fff 80%,transparent);box-shadow:0 0 18px 6px ${PK}`,"",
   [{transform:`translate(-50%,-50%) rotate(${an}deg) scaleX(0)`,opacity:1},{transform:`translate(-50%,-50%) rotate(${an}deg) scaleX(1)`,opacity:1,offset:.25},{transform:`translate(-50%,-50%) rotate(${an}deg) scaleX(1) scaleY(.3)`,opacity:0}],{duration:420});
  glow(p,200*s,PK,420);ring(p,"#fff",140*s,480,0,4,2.6);sparks(p,10,90*s,500,["#fff",PK]);shk(T.z,16,420);nz(0,.12,.4);tn(2200,0,.08,"sawtooth",.14,200);
  try{el.animate([{filter:"brightness(2.6) drop-shadow(0 0 14px #ff5fb0)"},{filter:"none"}],{duration:420})}catch(x){}};
 const discs=[];
 [0,1].forEach(i=>setTimeout(()=>{const d0=disc({x:HP.x+(i?28:-28)*s,y:HP.y},i*40);glow(HP,130*s,PK,420);tn(500+i*200,0,.3,"sine",.06,900);
  d0.animate([{transform:"translate(-50%,-50%) scale(.1)",opacity:0},{transform:"translate(-50%,-50%) scale(1)",opacity:1}],{duration:380,fill:"forwards"});discs[i]=d0},i*420));
 /* lancers : arcs légèrement différents, les disques tranchent la cible */
 const throwAt=(i,t0)=>setTimeout(()=>{const d0=discs[i];if(!d0)return;nz(0,.2,.3);tn(200,0,.25,"sawtooth",.08,1300);
  const S0={x:HP.x+(i?28:-28)*s,y:HP.y},mid={x:(S0.x+P.x)/2,y:Math.min(S0.y,P.y)-(i?90:20)*s};
  flight(d0,[[S0.x,S0.y,1],[mid.x,mid.y,1.1],[P.x,P.y,1.2]],380,"ease-in");
  for(let k=0;k<8;k++)setTimeout(()=>fx(S0.x+(P.x-S0.x)*k/8,S0.y+(P.y-S0.y)*k/8,`width:${DSZ*.7}px;height:${DSZ*.2}px;border-radius:50%;background:radial-gradient(ellipse,#fff,${PK} 60%,transparent)`,"",[{transform:at(0,0,1,0),opacity:.7},{transform:at(0,0,.4,0),opacity:0}],{duration:240}),k*45);
  setTimeout(()=>{slash(P,i?28:-28);d0.remove();discs[i]=null},380)},t0);
 throwAt(0,800);throwAt(1,1050);
 /* retour du disque (50 %) : sur l'ennemi ou sur Freezer lui-même */
 if(ret)setTimeout(()=>{nz(0,.2,.3);tn(300,0,.3,"sine",.08,700);
  const d2=disc(P,70);
  if(ret=="enemy"){flight(d2,[[P.x,P.y,1],[P.x+sg*120*s,P.y-110*s,1.1],[P.x,P.y,1.2]],520,"ease-in-out");setTimeout(()=>{slash(P,-60);d2.remove()},520)}
  else{flight(d2,[[P.x,P.y,1],[(P.x+A.x)/2,Math.min(P.y,A.y)-100*s,1.1],[A.x,A.y,1.2]],560,"ease-in-out");
   setTimeout(()=>{d2.remove();flash(220,"#ff2a55",.45);glow(A,240*s,"#ff2a55",500);ring(A,"#ff9ad0",160*s,550,0,5,3);sparks(A,10,100*s,500,["#fff",PK]);shk(u,14,420);nz(0,.2,.4)},560)}},1850);
 await wait(ret?2700:1900);a.style.zIndex=prevZ};

/* ---------- Attaque finale (sous 15 % de PV) : aura rose, rayon très grand et imposant, énorme explosion de fumée rose ---------- */
async function rageAnim(u,x){const a=uEl(u),el=uEl(x);if(!a||!el)return;
 const s=SC(),W=innerWidth,H=innerHeight,A=ctr(a),P=ctr(el),dx=P.x-A.x,dy=P.y-A.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,ang=Math.atan2(dy,dx)*180/Math.PI,HY=Math.hypot(W,H),
  F={x:A.x+ux*58*s,y:A.y+uy*58*s-6*s},len=d+HY,PK="#ff7ac8",prevZ=a.style.zIndex,light=lo();
 a.style.zIndex=10;
 fx(0,0,`width:100vw;height:100vh;background:radial-gradient(circle at ${A.x}px ${A.y}px,#3a0a3088,#0a0010ee 85%)`,"",[{opacity:0},{opacity:1,offset:.08},{opacity:1,offset:.9},{opacity:0}],{duration:5400});
 /* l'aura rose entoure Freezer */
 a.animate([{transform:"none",filter:"none"},{transform:"scale(1.05)",filter:"brightness(1.3) drop-shadow(0 0 20px #ff7ac8)",offset:.2},{transform:"scale(1.07)",filter:"brightness(1.6) drop-shadow(0 0 34px #ffd0ec)",offset:.6},{transform:"none",filter:"none"}],{duration:3000,easing:"ease-in-out"});
 fx(A.x,A.y,`width:${A.w*2.4}px;height:${A.h*2.2}px;border-radius:50%;background:radial-gradient(ellipse,#ffd0ec88 0,#ff7ac877 40%,#ff2a9c33 62%,transparent 72%);filter:blur(6px)`,"",[{transform:at(0,0,.4,0),opacity:0},{transform:at(0,0,1,0),opacity:1,offset:.2},{transform:at(0,-6,1.1,0),opacity:.9,offset:.8},{transform:at(0,-10,1.15,0),opacity:0}],{duration:2400});
 for(let i=0;i<(light?14:30);i++){const w=R(26,60)*s;fx(A.x+R(-.55,.55)*A.w,A.y+A.h*.4,`width:${w}px;height:${w*1.5}px;border-radius:50% 50% 50% 50%/60% 60% 40% 40%;background:radial-gradient(#fff,#ff9ad0 40%,transparent 70%)`,"",[{transform:at(0,0,.5,0),opacity:0},{transform:at(R(-20,20),-R(60,180)*s,1,0),opacity:.9,offset:.4},{transform:at(R(-30,30),-R(160,320)*s,.4,0),opacity:0}],{duration:R(900,1500),delay:R(0,1000)})}
 tn(55,0,1.5,"sawtooth",.06,260);nz(0,1.4,.07);
 fx(F.x,F.y,`width:${60*s}px;height:${60*s}px;border-radius:50%;background:radial-gradient(#fff,${PK} 45%,transparent 70%);box-shadow:0 0 40px ${PK}`,"",[{transform:at(0,0,.2,0),opacity:0},{transform:at(0,0,1.2,0),opacity:1,offset:.6},{transform:at(0,0,3,0),opacity:1}],{duration:1500});
 await wait(1500);
 /* un rayon rose très grand et imposant */
 const lay=(th,bg,sh,dur)=>fx(F.x,F.y-th/2,`width:${len}px;height:${th}px;border-radius:${th}px;transform-origin:0 50%;background:${bg};box-shadow:${sh}`,"",[{transform:`rotate(${ang}deg) scale(0,.3)`,opacity:1},{transform:`rotate(${ang}deg) scale(1,1.1)`,opacity:1,offset:.1},{transform:`rotate(${ang}deg) scale(1,.95)`,opacity:1,offset:.7},{transform:`rotate(${ang}deg) scale(1,0)`,opacity:0}],{duration:dur});
 lay(300*s,`linear-gradient(transparent,#c0207e88 28%,#ff5fb0cc 50%,#c0207e88 72%,transparent)`,"0 0 80px #ff5fb0",1700);
 lay(150*s,`linear-gradient(transparent,${PK} 28%,#fff 50%,${PK} 72%,transparent)`,`0 0 50px ${PK}`,1600);
 lay(54*s,"#fff","0 0 30px #fff",1500);
 nz(0,1.3,.55);tn(70,0,1,"sine",.45,22);tn(1800,0,.4,"sawtooth",.16,120);
 fx(0,0,"width:100vw;height:100vh;background:#ffd0ec","",[{opacity:0},{opacity:.85,offset:.08},{opacity:0}],{duration:500});
 glow(F,360*s,PK,900);ring(F,"#fff",240*s,800,0,6,4);
 shakeScr(14,1400);
 await wait(450);
 /* impact : grosse explosion de fumée rose */
 fx(0,0,"width:100vw;height:100vh;background:#fff","",[{opacity:0},{opacity:1,offset:.1},{opacity:1,offset:.35},{opacity:0}],{duration:1000});
 glow(P,560*s,PK,1200);[["#fff",0],["#ff9ad0",110],["#c0207e",220]].forEach(([c,dl])=>ring(P,c,240*s,1000,dl,7,5));
 fx(P.x,P.y,`width:${HY*.9}px;height:${HY*.9}px;border-radius:50%;background:radial-gradient(circle,#fff 0,#ffd0ec 14%,#ff7ac8 34%,#c0207e 56%,transparent 74%)`,"",[{transform:at(0,0,.05,0),opacity:1},{transform:at(0,0,.9,0),opacity:1,offset:.4},{transform:at(0,0,1.2,0),opacity:0}],{duration:1800});
 smoke(P,light?18:40,s*1.8,3200,"#ff9ad0dd");smoke({x:P.x,y:P.y+P.h*.2},light?10:22,s*2.4,3600,"#c0207ecc");
 sparks(P,26,240*s,1000,["#fff","#ffb0e0","#ff5fb0"]);shakeScr(16,900);shk(x,24,700);
 try{el.animate([{filter:"brightness(3) saturate(.6) drop-shadow(0 0 22px #ff5fb0)"},{filter:"brightness(1.5)",offset:.4},{filter:"none"}],{duration:1200})}catch(e){}
 await wait(2800);a.style.zIndex=prevZ}

/* =====================================================================
   Transformations (2e, 3e puis forme finale) : annonce animée, puis vidéo plein écran (sur mobile : un toucher lance la vidéo en plein écran), puis nouvelle illustration
   ===================================================================== */
const FORMS={2:{sub:"2e FORME",video:V_TRF},3:{sub:"3e FORME",video:V_TRF3},4:{sub:"FORME FINALE",video:V_TRF4,port:true},5:{sub:"100 %",video:V_TRF100},6:{sub:"ATTAQUE FINALE",video:V_RAGE,port:true,tap:"l’attaque finale"}};   /* port : vidéo en portrait (pas de rotation) */
const MOBILE=()=>{try{return/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&matchMedia("(pointer:coarse)").matches)}catch(e){return false}};
const inFs=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
/* plein écran : élément entier (Android, ordinateur, iPad) ; sur iPhone seul le lecteur vidéo natif peut passer en plein écran */
async function enterFs(root,vd,port){
 const rq=root.requestFullscreen||root.webkitRequestFullscreen;
 if(rq){try{const r=rq.call(root,{navigationUI:"hide"});if(r&&r.then)await r}catch(e){}
  try{const o=screen.orientation;if(o&&o.lock)o.lock(port?"portrait":"landscape").catch(()=>{})}catch(e){}
  if(inFs())return true}
 if(vd&&vd.webkitEnterFullscreen){try{vd.webkitEnterFullscreen();return true}catch(e){}}
 return false}
function openStage(f){const root=document.createElement("div");root.className="fz-root";
 root.innerHTML=`<div class="fz-bg"></div><div class="fz-t">FREEZER</div><div class="fz-s">${FORMS[f].sub}</div><div class="fz-f"></div>`;document.body.appendChild(root);
 enterFs(root,null,FORMS[f].port).catch(()=>{});return root}
function closeStage(root){
 try{if(inFs()){const x=document.exitFullscreen||document.webkitExitFullscreen;if(x)x.call(document)}}catch(e){}
 try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock()}catch(e){}
 try{root.remove()}catch(e){}}
function playVideo(root,src,port,label){return new Promise(res=>{
 root.innerHTML="";
 const box=document.createElement("div"),vd=document.createElement("video");let native=false,end=false,started=false,tm=0,pr=null;
 vd.src=src;vd.playsInline=true;vd.setAttribute("playsinline","");vd.setAttribute("webkit-playsinline","");vd.preload="auto";vd.controls=false;
 vd.style.cssText="width:100%;height:100%;object-fit:contain;background:#000;display:block";
 box.appendChild(vd);root.appendChild(box);
 /* écran en portrait : la vidéo (paysage) est tournée de 90° pour remplir l'écran, sauf dans le lecteur natif de l'iPhone */
 const fit=()=>{if(native||port){box.style.cssText="position:absolute;inset:0";return}const w=innerWidth,h=innerHeight;
  box.style.cssText=h>w?`position:absolute;top:0;left:${w}px;width:${h}px;height:${w}px;transform-origin:0 0;transform:rotate(90deg)`:"position:absolute;inset:0"};
 fit();addEventListener("resize",fit);
 const finish=()=>{if(end)return;end=true;clearTimeout(tm);removeEventListener("resize",fit);try{vd.pause()}catch(e){}res()};
 vd.onended=finish;vd.onerror=finish;vd.addEventListener("webkitendfullscreen",()=>{if(native)finish()});
 /* lecture + plein écran : appelé dans le geste du toucher pour que le navigateur l'accepte */
 const go=()=>{if(started||end)return;started=true;if(pr)pr.remove();
  const p=vd.play();if(p&&p.catch)p.catch(()=>{vd.muted=true;const r=vd.play();if(r&&r.catch)r.catch(finish)});
  enterFs(root,vd,port).then(ok=>{native=ok&&!inFs();fit()}).catch(()=>{});
  tm=setTimeout(finish,16000);setTimeout(()=>{root.onclick=finish},600)};
 if(MOBILE()&&!inFs()){
  pr=document.createElement("div");
  pr.style.cssText="position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:14px;padding:24px;text-align:center;background:radial-gradient(circle,#3a1366,#000);color:#fff;font:700 clamp(18px,5vw,30px) system-ui,sans-serif";
  pr.innerHTML='<div style="font-size:clamp(44px,13vw,76px)">👆</div><div>Touche l’écran pour lancer '+(label||'la transformation')+'</div><div style="font-weight:400;font-size:.55em;opacity:.8">(lecture en plein écran)</div>';
  pr.animate([{opacity:1},{opacity:.55},{opacity:1}],{duration:1200,iterations:Infinity});root.appendChild(pr);
  root.addEventListener("click",go,{once:true});
  tm=setTimeout(go,9000)                       /* sans toucher : la vidéo se lance quand même après 9 s */
 }else go()})}
async function scene(f){const root=openStage(f),q=s=>root.querySelector(s),bg=q(".fz-bg"),tx=q(".fz-t"),sb=q(".fz-s"),fl=q(".fz-f");
 try{
  tn(58,0,.25,"sine",.28,38);tn(58,.38,.25,"sine",.28,38);tn(58,.76,.25,"sine",.3,38);tn(120,0,1.1,"sawtooth",.035,900);nz(.05,1,.07);nz(1.05,.6,.3);tn(70,1.05,.9,"square",.14,30);
  bg.animate([{opacity:0},{opacity:1}],{duration:350,fill:"forwards"});
  tx.animate([{opacity:0,letterSpacing:"40px",transform:"scale(1.4)"},{opacity:1,letterSpacing:"8px",transform:"scale(1)"}],{duration:700,easing:"ease-out",fill:"forwards"});
  sb.animate([{opacity:0},{opacity:1}],{duration:600,delay:350,fill:"forwards"});
  fl.animate([{opacity:0},{opacity:.9,offset:.2},{opacity:0}],{duration:500,delay:300});
  await wait(1500);
  await new Promise(r=>{bg.animate([{background:"#000"},{background:"#000"}],{duration:300,fill:"forwards"});for(const e of[tx,sb])e.animate([{opacity:1},{opacity:0}],{duration:300,fill:"forwards"});setTimeout(r,320)});
  await playVideo(root,FORMS[f].video,FORMS[f].port,FORMS[f].tap);
  await new Promise(r=>{root.animate([{opacity:1},{opacity:0}],{duration:350,fill:"forwards"});setTimeout(r,360)});
 }catch(e){console.error("[freezer] transformation",e)}
 closeStage(root)}
/* +10 % dans toutes les stats (Attaque, Att. spé, Défense, Déf. spé, Vitesse) */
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
  u.ps=[...ps.filter(x=>x!="pfz2"),...["pfz3","pfz4"].filter(x=>!ps.includes(x))];
  u.fx="👹 2e forme";lg(`👹 ${u.n} se transforme en 2e forme (toutes les stats +10 %) : Death fork et Death storm`)}
 else if(f==3){u.artO=u.sh?ART3S:ART3;
  u.mv=u.mv.map((m,i)=>i==1?{...AD3}:i==2?{...UL3}:m);  /* Barrage et boule de ki + Pluie de Death beams */
  u.ps=[...ps.filter(x=>x!="pfz4"),...["pfz5","pfz6"].filter(x=>!ps.includes(x))];u.k3=1;
  u.fx="👹 3e forme";lg(`👹 ${u.n} se transforme en 3e forme (toutes les stats +10 %) : Barrage et boule de ki, Pluie de Death beams`)}
 else{u.artO=u.sh?ART4S:ART4;
  const kit=[{...PB},{...DW},{...DB}];kit[4]={...BTN};u.mv=kit;                      /* Psycho blast, Death Wave, Death ball + bouton « 100 % » */
  u.ps=[...ps.filter(x=>x!="pfz5"&&x!="pfz6"),...["pfz11","pfz7","pfz8","pfz9","pfz10"].filter(x=>!ps.includes(x))];u.k4=1;u.prs=0;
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
  if(a.f2&&a!==d&&hasRed(d)){cr=1;ch=true}                                              /* coup critique garanti contre une cible avec réduction de dégâts */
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
  Q({fn:()=>counterFx(x,t)});const prev=b.fzK;b.fzK=x;try{ko(t)}finally{b.fzK=prev}}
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
  /* 1re forme — Uppercut et lancer de queue : 130 % puis 20 % de l'attaque + immobilise 1 tour */
  if(mv&&mv.fzc&&isFz(u)){
   for(const x of[...(b.ht||[])]){if(x===u||!x||x.hp<=0||x.side===u.side)continue;
    const n=hit(u,x,{k:3,t:"p",nm:"Lancer de queue",pw:P(20),noTwo:1,chn:1,noCl:1});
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
  /* 3e forme — Barrage et boule de ki : 130 % de l'attaque puis 120 % de l'attaque spéciale */
  if(mv&&mv.fzb&&isFz(u)){
   for(const x of[...(b.ht||[])]){if(x===u||!x||x.hp<=0||x.side===u.side)continue;
    const n=hit(u,x,{k:3,t:"s",nm:"Boule de ki rose",pw:P(120),noTwo:1,chn:1,noCl:1});
    lg(`🌸 ${u.n} jette une grosse boule de ki rose sur ${x.n} (−${n})`)}}
  /* forme finale — Psycho blast / Death Wave : 1 stack de prison ; à 3 stacks : Sphère de prison sur l'ennemi le plus puissant */
  if(mv&&(mv.fzp||mv.fzw)&&isFz(u)&&u.hp>0){u.prs=(u.prs||0)+1;u.fx="⛓️ Prison "+u.prs+"/3";
   if(u.prs>=3){u.prs=0;const F=live(FO(u));
    if(F.length){const x=F.reduce((m,z)=>(z.atk+z.spa+z.mh)>(m.atk+m.spa+m.mh)?z:m);
     Q({u,k:3,t:x,txt:`${u.n} : 3 stacks de prison, il emprisonne ${x.n} dans une sphère dorée`,mvx:{...PR,k:3,noTwo:1,chn:1,auto:1}})}}}
  if(mv&&mv.fzpr&&isFz(u)){for(const x of[...(b.ht||[])]){if(x&&x.hp>0&&x.side!==u.side){x.imm=Math.max(x.imm||0,1);x.fx="⛓️ Immobilisé"}}}
  /* 100 % — Barrage et coup de pied : vitesse +10 % pendant 2 tours */
  if(mv&&mv.fz100b&&isFz(u)&&u.hp>0){addB(u,"spd",1.1,2);u.fx="⚡ Vitesse +10 %"}
  /* 100 % — Death saucer : 50 % de chances que le disque revienne (au hasard sur Freezer ou sur l'ennemi) pour 50 % de l'att. spé */
  if(mv&&mv.fzsc&&isFz(u)){u.fzRet=null;
   const x=[...(b.ht||[])].find(z=>z&&z!==u&&z.side!==u.side);
   if(x&&Math.random()<.5){const self=Math.random()<.5,tg=self?u:x;
    if(tg.hp>0){u.fzRet=self?"self":"enemy";const n=hit(u,tg,{k:3,t:"s",nm:"Retour du disque",pw:P(50),noTwo:1,chn:1,noCl:1});
     lg(`💿 Le disque revient sur ${self?u.n+" lui-même":x.n} (−${n})`)}}}
  /* un allié utilise son ultime : Freezer enchaîne avec son attaque de base */
  if(mv&&k==2&&!isFz(u)&&b&&!b.over){
   for(const fz of live(AL(u)).filter(isFz)){if(fz===u||fz.hp<=0||fz.imm>0||!fz.mv||!fz.mv[0])continue;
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
 if(x.hp>0){const n=hit(u,x,{k:3,t:"s",nm:"Rayon final",pw:P(400),noTwo:1,chn:1,noCl:1});lg(`🌸 ${u.n} balaie ${x.n} d'un rayon rose géant (−${n})`)}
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
  if(fz.k4){                                           /* forme finale : exécute les ennemis (hors boss) sous 20 % de PV */
   for(const x of F)if(x.hp<x.mh*.2&&!x.boss&&!x.fzExe){x.fzExe=1;const o=fz;Q({fn:()=>execute(o,x)})}
   continue}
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
