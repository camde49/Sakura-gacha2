/* =====================================================================
   SERIE (SEC) — animation d'invocation cinématique
   Chargé APRÈS game.js et frieren*.js (voir la liste FILES de accounts.js).

   Intégration (aucun autre fichier du jeu n'est modifié) :
   - render() est enveloppée : si le tirage contient Serie, on remplace UNIQUEMENT l'animation
     de paquet par la scène ci-dessous. Wolbach, Megumin et tous les autres drops sont intacts ;
   - la carte, la grille, le meilleur tirage du x10 et le bouton « Continuer » sont ceux du
     système existant : leurs délais sont simplement recalés sur la durée de la scène ;
   - « Passer ⏩ » marche comme d'habitude (skp() → render avec SKIP=1 → la scène n'est pas jouée) ;
   - pas de faux-départ (fakeout) pour Serie : la scène est toujours jouée.

   Réglages : T (chronologie, en secondes ; tous les @keyframes en dépendent), CSS (couleurs, tailles).
   Chronologie :
     0.0 – 1.6   obscurité progressive, poussière d'or, bandes cinéma
     1.0 – 4.8   le cercle magique se dessine, puis les cercles concentriques et leurs inscriptions
     3.0 – 6.6   accumulation de mana (particules en spirale vers le centre), vibrations
     4.8 – 6.2   colonne de lumière, silhouette lumineuse au centre du cercle
     6.0 – 7.7   la lumière se dissipe : Serie apparaît (cheveux qui flottent)
     7.7 – 9.1   explosion de mana doré derrière elle : cercles géants, rayons, ondes, secousse
     9.1 – 9.9   tout se condense vers la carte
     9.9 – 10.0  dernier flash doré, la carte apparaît au premier plan

   OPTIMISATIONS (performances) :
   - le cercle magique central est découpé en 6 anneaux + 1 noyau, chacun sur sa propre couche GPU :
     la rotation ne repeint plus le SVG à chaque image (avant : 6 groupes SVG animés + 2 ombres portées
     recalculées en continu) ;
   - qualité adaptative : si l'appareil est lent (ou « économie d'animations » activée), la classe « srlo »
     coupe les mélanges (mix-blend-mode), les ombres portées, les plus gros calques et réduit les particules ;
   - particules : canvas en résolution 1x, 60 images/s max (écrans 120 Hz), retrait par échange (pas de splice),
     particules invisibles non dessinées, quantité réglée en direct selon la fluidité ;
   - son : un seul tampon de bruit blanc réutilisé ;
   - HTML de la scène mis en cache ; la scène est masquée (display:none) à la fin pour stopper
     toutes ses animations infinies pendant l'écran de résultat.
   ===================================================================== */
(function(){
if(typeof render!=="function"||typeof POOL==="undefined"||typeof ac!=="function"){console.warn("[serie-fx] game.js introuvable : animation non installée");return}

const T={ST:10,TR:4.8,EXP:7.7,CND:9.1,FIN:9.9};
const p=s=>+(s/T.ST*100).toFixed(2)+"%";
const isS=r=>!!(r&&r.some(c=>c.n=="Serie"));
const isOther=r=>(typeof isW=="function"&&isW(r))||(typeof isM=="function"&&isM(r));

/* Appareil faible / « réduire les animations » : on démarre directement en mode allégé (classe srlo) */
const WEAK=(()=>{try{return !!(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)||(navigator.hardwareConcurrency||8)<=4||(navigator.deviceMemory||8)<=4
 /* téléphones / petites tablettes tactiles : iOS n'expose pas deviceMemory et beaucoup d'Android affichent 6-8 cœurs, le test ci-dessus les rate */
 ||(!!window.matchMedia&&matchMedia("(pointer:coarse)").matches&&Math.min(screen.width||9999,screen.height||9999)<=820)}catch(e){return false}})();

/* ---------- Générateurs SVG : cercles magiques et runes (sans police, tout est dessiné) ---------- */
const rng=s=>()=>(s=s*16807%2147483647)/2147483647;
const f1=n=>n.toFixed(1),RAD=d=>d*Math.PI/180,PT=(r,a)=>[200+r*Math.cos(a),200+r*Math.sin(a)];
function runes(R,n,r,s){let d="";
 for(let i=0;i<n;i++){const a=RAD(i*360/n),er=[Math.cos(a),Math.sin(a)],et=[-Math.sin(a),Math.cos(a)],c=PT(r,a);
  const W=(u,v)=>f1(c[0]+et[0]*u*s+er[0]*v*s)+" "+f1(c[1]+et[1]*u*s+er[1]*v*s);
  d+="M"+W(0,-2)+"L"+W(0,2);
  const nb=1+(R()*2|0);
  for(let b=0;b<nb;b++){const v0=(R()*3|0)-1,sg=R()<.5?-1:1,v1=Math.max(-2,Math.min(2,v0+(R()<.5?-1:1)*(1+(R()*1.2|0))));d+="M"+W(0,v0)+"L"+W(sg*1.1,v1)}
  if(R()<.3)d+="M"+W(-.9,-2)+"L"+W(.9,-2)}
 return d}
function star(n,k,r,a0){let s="";for(let i=0;i<=n;i++){const q=PT(r,RAD(a0+360/n*((i*k)%n)));s+=(i?"L":"M")+f1(q[0])+" "+f1(q[1])}return s+"Z"}
const SVGH='<svg class="src%C" viewBox="0 0 400 400" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';

/* Cercle principal : plusieurs anneaux, runes, étoiles, hexagramme, fleur centrale.
   draw=true : les traits se dessinent un à un (--d = délai, --l = durée).
   draw=true  → 6 SVG empilés (un par anneau, chacun tourne comme un bloc sur sa couche GPU) + 1 SVG fixe (noyau)
   draw=false → un seul SVG statique (cercles géants de l'explosion) */
function circ(draw,seed){
 const R=rng(seed),dr=(l,d)=>draw?` class="dr" pathLength="1" style="--l:${l}s;--d:${d}s"`:"",fi=d=>draw?` class="fi" style="--d:${d}s"`:"";
 const ci=(r,w,l,d)=>`<circle cx="200" cy="200" r="${r}" stroke-width="${w}"${dr(l,d)}/>`;
 let tk="";for(let i=0;i<72;i++){const a=RAD(i*5),e=PT(190,a),s=PT(i%6?185:177,a);tk+="M"+f1(e[0])+" "+f1(e[1])+"L"+f1(s[0])+" "+f1(s[1])}
 let sm="";for(let i=0;i<6;i++){const c=PT(92,RAD(i*60));sm+=`<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="10" stroke-width="1.6"${dr(.7,3.6+i*.12)}/>`}
 let pt="";for(let i=0;i<8;i++){const a=RAD(i*45+22.5),s=PT(22,a),e=PT(52,a),c=PT(57,a);pt+="M"+f1(s[0])+" "+f1(s[1])+"L"+f1(e[0])+" "+f1(e[1])+`M${f1(c[0]+3)} ${f1(c[1])}A3 3 0 1 0 ${f1(c[0]-3)} ${f1(c[1])}A3 3 0 1 0 ${f1(c[0]+3)} ${f1(c[1])}`}
 const G=[
  `${ci(190,3,1.6,1)}${ci(183,1.2,1.4,1.3)}<path d="${tk}" stroke-width="1.3"${fi(1.8)}/>`,
  `<circle cx="200" cy="200" r="171" stroke-width="3" stroke-dasharray="1.2 7"${fi(1.9)}/>`,
  `${ci(160,1.6,1.3,2.1)}${ci(138,1.6,1.3,2.3)}<path d="${runes(R,44,149,3.1)}" stroke-width="1.35"${fi(2.6)}/>`,
  `<path d="${star(12,5,134,-90)}" stroke-width="1.3"${dr(1.6,2.8)}/><path d="${star(3,1,118,-90)}${star(3,1,118,90)}" stroke-width="2"${dr(1.4,3.1)}/>${ci(118,1.4,1.2,3.3)}`,
  `${ci(92,2.2,1.1,3.5)}${sm}<path d="${star(8,3,80,-90)}" stroke-width="1.4"${dr(1.4,3.7)}/>`,
  `${ci(58,1.8,1,3.9)}<path d="${pt}" stroke-width="1.5"${dr(1.2,4)}/>`];
 const mid=`<path d="M200 164L206 194L236 200L206 206L200 236L194 206L164 200L194 194Z" stroke-width="2"${dr(.9,4.3)}/>${ci(20,2,.7,4.2)}<circle class="srdot" cx="200" cy="200" r="5" fill="currentColor" stroke="none"/></svg>`;
 if(!draw)return SVGH.replace("%C","")+G.map((h,i)=>`<g class="rg g${i+1}">${h}</g>`).join("")+mid;
 return '<div class="srst">'+G.map((h,i)=>SVGH.replace("%C"," srdraw rs r"+(i+1))+h+"</svg>").join("")+SVGH.replace("%C"," srdraw")+mid+"</div>"}

/* Anneau d'inscriptions (cercles concentriques supplémentaires) */
function band(seed,draw,base){
 const R=rng(seed),b=base||0,dr=(l,d)=>draw?` class="dr" pathLength="1" style="--l:${l}s;--d:${(b+d).toFixed(2)}s"`:"",fi=d=>draw?` class="fi" style="--d:${(b+d).toFixed(2)}s"`:"";
 return SVGH.replace("%C",draw?" srdraw":"")+
 `<circle cx="200" cy="200" r="192" stroke-width="2.6"${dr(1.3,0)}/><circle cx="200" cy="200" r="168" stroke-width="1.2"${dr(1.3,.2)}/>`+
 `<path d="${runes(R,58,180,3.6)}" stroke-width="1.4"${fi(.5)}/><circle cx="200" cy="200" r="150" stroke-width="1" stroke-dasharray="3 6"${fi(.7)}/></svg>`}

/* Silhouette lumineuse (mêmes proportions que l'illustration de la carte : 362×483) */
const SIL='<svg class="srsil" viewBox="0 0 362 483" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="srsg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbe8"/><stop offset=".55" stop-color="#ffe7a0"/><stop offset="1" stop-color="#ffc24a"/></linearGradient></defs><g fill="url(#srsg)">'+
 '<path d="M150 46C186 44 214 70 220 118C226 168 216 214 208 240L188 234L178 192L124 198L116 262C110 284 84 292 66 280C56 232 58 152 76 106C90 66 118 48 150 46Z"/>'+
 '<path d="M96 118L72 134L100 146Z"/><path d="M204 98L228 88L212 122Z"/>'+
 '<path d="M102 168C132 156 190 154 224 176L240 272L214 304L108 304L94 238Z"/>'+
 '<path d="M216 176L254 188L266 142L250 116L234 128L238 168L222 158Z"/><circle cx="250" cy="116" r="15"/>'+
 '<path d="M106 220L94 176L112 146L130 156L122 192L130 226Z"/>'+
 '<path d="M104 296L148 214L172 230L162 332L118 334Z"/><path d="M150 214L196 204L222 300L164 336Z"/><path d="M126 302L304 290L314 332L150 356Z"/>'+
 '<path d="M28 354L130 340L140 366L42 376Z"/><path d="M134 354L206 358L218 462L150 466Z"/></g></svg>';

/* ---------- Styles (tout est préfixé « sr » : aucune règle existante n'est touchée) ---------- */
const E=T.EXP,C=T.CND,F=T.FIN;
const CSS=`
.srw{--m:min(100vw,100vh,700px);--cs:calc(var(--m)*.92);--fw:min(72vw,330px,43vh);--fh:calc(var(--fw)*1.334);
 position:absolute;inset:0;z-index:6;overflow:hidden;contain:strict;pointer-events:none;color:#ffd76a;
 background:radial-gradient(ellipse at 50% 55%,#0b0618 0%,#030108 62%,#010003 100%);
 opacity:0;animation:srIn 1.6s ease-in both,srOut .95s ${F+.05}s ease-in forwards}
.srw *{box-sizing:border-box}
#ov.sron .skip{z-index:30}
@keyframes srIn{from{opacity:0}to{opacity:1}}
@keyframes srOut{from{opacity:1}to{opacity:0}}
.srcam,.srcam2{position:absolute;inset:0}
.srcam{animation:srTr .07s ${T.TR}s 34 alternate}
@keyframes srTr{from{transform:translate(-1.1px,.7px)}to{transform:translate(1.1px,-.7px)}}
.srcam2{animation:srSh .85s ${E}s}
@keyframes srSh{0%,100%{transform:none}10%{transform:translate(-6px,4px) rotate(-.25deg)}22%{transform:translate(7px,-5px) rotate(.3deg)}36%{transform:translate(-5px,-4px) rotate(-.2deg)}50%{transform:translate(4px,5px)}66%{transform:translate(-2.5px,2px)}82%{transform:translate(1.5px,-1px)}}
.srcv{position:absolute;left:0;top:0;pointer-events:none}
/* fond de lumière */
.srbg{position:absolute;inset:0;opacity:0;transform-origin:var(--cx) var(--cy);
 background:radial-gradient(circle at var(--cx) var(--cy),rgba(255,238,176,.95) 0,rgba(255,196,86,.55) 12%,rgba(200,120,24,.28) 32%,rgba(120,60,10,.12) 48%,transparent 66%);animation:srBg ${T.ST}s linear both}
@keyframes srBg{0%,${p(2.8)}{opacity:0;transform:scale(.4)}${p(5)}{opacity:.35;transform:scale(.8)}${p(E-.05)}{opacity:.55;transform:scale(1)}${p(E+.15)}{opacity:1;transform:scale(1.55)}${p(E+1.3)}{opacity:.85;transform:scale(1.25)}${p(C)}{opacity:.8;transform:scale(1.15)}${p(F)}{opacity:.25;transform:scale(.3)}100%{opacity:0;transform:scale(.2)}}
/* cercles du centre (principal + anneaux concentriques) : pulsent à l'explosion, puis se condensent */
.srmg{position:absolute;left:var(--cx);top:var(--cy);width:0;height:0;animation:srMg ${T.ST}s linear both}
@keyframes srMg{0%,${p(E-.05)}{transform:scale(1);opacity:1}${p(E+.15)}{transform:scale(1.32)}${p(E+.5)}{transform:scale(1.06)}${p(C)}{transform:scale(1.06);opacity:1;animation-timing-function:cubic-bezier(.55,0,.9,.35)}${p(F-.05)}{transform:scale(.06);opacity:.9}${p(F)},100%{transform:scale(.04);opacity:0}}
.srcir{position:absolute;left:0;top:0;width:var(--cs);height:var(--cs);margin:calc(var(--cs)/-2) 0 0 calc(var(--cs)/-2);opacity:0;color:#ffdc82;
 filter:drop-shadow(0 0 7px rgba(255,185,70,.75));animation:srCir ${T.ST}s linear both}
@keyframes srCir{0%,${p(1)}{opacity:0;transform:scale(.6) rotate(0deg)}${p(1.8)}{opacity:1;transform:scale(.72) rotate(8deg)}${p(6.2)}{opacity:1;transform:scale(1) rotate(60deg)}100%{opacity:1;transform:scale(1.1) rotate(150deg)}}
.srbd{position:absolute;left:0;top:0;width:calc(var(--cs)*var(--k));height:calc(var(--cs)*var(--k));margin:calc(var(--cs)*var(--k)/-2) 0 0 calc(var(--cs)*var(--k)/-2);opacity:0;color:#ffcf5e;animation:srBd .9s var(--d) cubic-bezier(.2,.8,.2,1) forwards}
@keyframes srBd{from{opacity:0;transform:scale(.55)}to{opacity:.85;transform:scale(1)}}
.srbd svg{display:block;width:100%;height:100%;will-change:transform;animation:srRot var(--sp) linear infinite;animation-direction:var(--dr)}
.src{display:block;width:100%;height:100%}
.src .rg{transform-box:view-box;transform-origin:50% 50%;animation:srRot 60s linear infinite}
.src .g2{animation-duration:36s;animation-direction:reverse}.src .g3{animation-duration:80s}.src .g4{animation-duration:44s;animation-direction:reverse}.src .g5{animation-duration:28s}.src .g6{animation-duration:20s;animation-direction:reverse}
.srgc .src .rg{animation:none}
/* cercle central : un SVG par anneau, la rotation se fait sur la couche GPU (pas de repeinture du SVG) */
.srst{position:relative;width:100%;height:100%}
.srst>.src{position:absolute;left:0;top:0}
.rs{will-change:transform;animation:srRot 60s linear infinite}
.rs.r2{animation-duration:36s;animation-direction:reverse}.rs.r3{animation-duration:80s}.rs.r4{animation-duration:44s;animation-direction:reverse}.rs.r5{animation-duration:28s}.rs.r6{animation-duration:20s;animation-direction:reverse}
@keyframes srRot{to{transform:rotate(360deg)}}
.srdraw .dr{stroke-dasharray:1;stroke-dashoffset:1;animation:srDr var(--l) var(--d) ease-out forwards}
.srdraw .fi{opacity:0;animation:srFI .9s var(--d) ease-out forwards}
@keyframes srDr{to{stroke-dashoffset:0}}
@keyframes srFI{from{opacity:0}to{opacity:1}}
.srdot{animation:srDot .6s ease-in-out infinite alternate}
@keyframes srDot{from{opacity:.4}to{opacity:1}}
/* halo / accumulation de mana au centre */
.srcore{position:absolute;left:var(--cx);top:var(--cy);width:calc(var(--cs)*1.1);height:calc(var(--cs)*1.1);margin:calc(var(--cs)*-.55) 0 0 calc(var(--cs)*-.55);border-radius:50%;mix-blend-mode:screen;opacity:0;
 background:radial-gradient(circle,rgba(255,250,225,.95) 0,rgba(255,224,140,.6) 20%,rgba(255,176,60,.28) 46%,transparent 70%);animation:srCore ${T.ST}s linear both}
@keyframes srCore{0%,${p(3)}{opacity:0;transform:scale(.1)}${p(5)}{opacity:.55;transform:scale(.6)}${p(5.6)}{opacity:.85;transform:scale(.9)}${p(6.2)}{opacity:1;transform:scale(1.1)}${p(7)}{opacity:.5;transform:scale(.95)}${p(E)}{opacity:.6;transform:scale(1)}${p(E+.2)}{opacity:1;transform:scale(2.2)}${p(C)}{opacity:.5;transform:scale(1.2)}${p(F)}{opacity:.9;transform:scale(.25)}100%{opacity:0;transform:scale(.1)}}
/* explosion : rayons, cercles géants, ondes */
.srrays{--rs:calc(var(--m)*3.2);position:absolute;left:var(--cx);top:var(--cy);width:var(--rs);height:var(--rs);margin:calc(var(--rs)/-2) 0 0 calc(var(--rs)/-2);opacity:0;mix-blend-mode:screen;will-change:transform,opacity;
 background:repeating-conic-gradient(from 0deg,rgba(255,226,140,.7) 0 2.4deg,transparent 2.4deg 9deg);
 -webkit-mask-image:radial-gradient(circle,#000 0,rgba(0,0,0,.5) 30%,transparent 62%);mask-image:radial-gradient(circle,#000 0,rgba(0,0,0,.5) 30%,transparent 62%);animation:srRays ${T.ST}s linear both}
@keyframes srRays{0%,${p(E-.05)}{opacity:0;transform:scale(.2) rotate(0deg)}${p(E+.2)}{opacity:.95;transform:scale(.8) rotate(10deg)}${p(C)}{opacity:.55;transform:scale(1.4) rotate(55deg)}${p(F-.1)}{opacity:0;transform:scale(.2) rotate(95deg)}100%{opacity:0}}
.srgc{position:absolute;left:var(--cx);top:var(--cy);width:calc(var(--cs)*var(--k));height:calc(var(--cs)*var(--k));margin:calc(var(--cs)*var(--k)/-2) 0 0 calc(var(--cs)*var(--k)/-2);opacity:0;color:#ffd978;will-change:transform,opacity;animation:srGc ${T.ST}s linear both}
@keyframes srGc{0%{opacity:0;transform:scale(.1) rotate(0deg)}${p(E-.05)}{opacity:0;transform:scale(.1) rotate(0deg);animation-timing-function:cubic-bezier(.1,.8,.2,1)}${p(E+.15)}{opacity:1;transform:scale(.55) rotate(calc(var(--rt)*.12))}${p(E+1)}{opacity:.95;transform:scale(1) rotate(calc(var(--rt)*.5))}${p(C)}{opacity:.8;transform:scale(1.08) rotate(calc(var(--rt)*.8));animation-timing-function:cubic-bezier(.55,0,.9,.35)}${p(F-.05)}{opacity:.5;transform:scale(.06) rotate(var(--rt))}100%{opacity:0;transform:scale(.04) rotate(var(--rt))}}
.srwv{position:absolute;left:var(--cx);top:var(--cy);width:calc(var(--m)*.5);height:calc(var(--m)*.5);margin:calc(var(--m)*-.25) 0 0 calc(var(--m)*-.25);border-radius:50%;opacity:0;mix-blend-mode:screen;will-change:transform,opacity;
 background:radial-gradient(circle,transparent 50%,rgba(255,240,190,.9) 59%,rgba(255,190,70,.5) 66%,transparent 73%);animation:srWv 1.6s var(--d) cubic-bezier(.15,.7,.3,1) both}
@keyframes srWv{0%{opacity:0;transform:scale(.15)}8%{opacity:1}100%{opacity:0;transform:scale(7)}}
/* colonne de lumière (derrière la silhouette) */
.srcol{position:absolute;left:var(--cx);top:0;width:calc(var(--m)*.55);height:100%;margin-left:calc(var(--m)*-.275);opacity:0;mix-blend-mode:screen;
 background:linear-gradient(90deg,transparent,rgba(255,244,200,.55) 38%,rgba(255,255,255,.95) 50%,rgba(255,244,200,.55) 62%,transparent);animation:srCol ${T.ST}s linear both}
@keyframes srCol{0%,${p(4.7)}{opacity:0;transform:scaleX(0)}${p(5.4)}{opacity:.85;transform:scaleX(.7)}${p(6.1)}{opacity:.95;transform:scaleX(1)}${p(7.1)}{opacity:.35;transform:scaleX(.3)}${p(E)}{opacity:.4;transform:scaleX(.2)}${p(E+.15)}{opacity:1;transform:scaleX(2.4)}${p(E+.9)}{opacity:0;transform:scaleX(5)}100%{opacity:0}}
/* Serie : silhouette de lumière → illustration de la carte, cheveux qui flottent */
.srfig{position:absolute;left:var(--cx);top:var(--cy);width:var(--fw);height:var(--fh);margin:calc(var(--fh)/-2) 0 0 calc(var(--fw)/-2);animation:srFig ${T.ST}s linear both}
@keyframes srFig{0%,${p(E-.05)}{transform:scale(1);opacity:1}${p(E+.2)}{transform:scale(1.045)}${p(E+.8)}{transform:scale(1)}${p(C)}{transform:scale(1);opacity:1;animation-timing-function:cubic-bezier(.55,0,.9,.35)}${p(F-.05)}{transform:scale(.4);opacity:1}${p(F+.05)},100%{transform:scale(.34);opacity:0}}
.srfl{position:absolute;inset:0;animation:srFloat 5.2s ease-in-out infinite alternate}
@keyframes srFloat{from{transform:translateY(-4px)}to{transform:translateY(4px)}}
.srsil{position:absolute;inset:0;width:100%;height:100%;opacity:0;filter:drop-shadow(0 0 9px #fff4c8) drop-shadow(0 0 30px #ffb43a);animation:srSil ${T.ST}s linear both}
@keyframes srSil{0%,${p(4.9)}{opacity:0;transform:scale(.94)}${p(5.7)}{opacity:1;transform:scale(1)}${p(6.3)}{opacity:1}${p(7)}{opacity:.55;transform:scale(1.02)}${p(7.6)}{opacity:0;transform:scale(1.04)}100%{opacity:0}}
.srart,.srh{position:absolute;inset:0;background-size:100% 100%;background-repeat:no-repeat;background-position:center}
.srart{opacity:0;-webkit-mask-image:radial-gradient(ellipse 58% 60% at 50% 47%,#000 58%,transparent 100%);mask-image:radial-gradient(ellipse 58% 60% at 50% 47%,#000 58%,transparent 100%);animation:srArt ${T.ST}s linear both}
@keyframes srArt{0%,${p(6)}{opacity:0;filter:brightness(5) saturate(.1)}${p(6.9)}{opacity:.85;filter:brightness(2.4) saturate(.5)}${p(7.6)}{opacity:1;filter:brightness(1) saturate(1)}${p(E+.15)}{filter:brightness(1.35) saturate(1.05)}${p(E+.9)}{filter:brightness(1) saturate(1)}${p(C)}{opacity:1;filter:brightness(1) saturate(1)}${p(F-.05)}{opacity:1;filter:brightness(2.6) saturate(.6)}100%{opacity:1;filter:brightness(2.6) saturate(.6)}}
.srh{opacity:0;will-change:transform}
.srh.l{-webkit-mask-image:radial-gradient(ellipse 11% 30% at 25% 43%,#000 50%,transparent 100%);mask-image:radial-gradient(ellipse 11% 30% at 25% 43%,#000 50%,transparent 100%);transform-origin:44% 12%;animation:srHl 3.4s ease-in-out infinite alternate,srFI .8s ${E-.4}s forwards}
.srh.r{-webkit-mask-image:radial-gradient(ellipse 8% 24% at 57% 32%,#000 50%,transparent 100%);mask-image:radial-gradient(ellipse 8% 24% at 57% 32%,#000 50%,transparent 100%);transform-origin:52% 10%;animation:srHr 4.1s ease-in-out infinite alternate,srFI .8s ${E-.4}s forwards}
@keyframes srHl{from{transform:rotate(-1deg) translateX(-1.2px)}to{transform:rotate(1.2deg) translateX(1.4px)}}
@keyframes srHr{from{transform:rotate(1deg) translateX(1.2px)}to{transform:rotate(-1.3deg) translateX(-1.2px)}}
/* titre, vignette, flashs, bandes cinéma */
.srban{position:absolute;left:0;right:0;top:min(calc(var(--cy) + var(--fh)/2 - 6px),calc(100% - 96px));text-align:center;opacity:0;animation:srBn ${T.ST}s linear both}
@keyframes srBn{0%,${p(E+.2)}{opacity:0;transform:scale(.6)}${p(E+.7)}{opacity:1;transform:scale(1)}${p(C)}{opacity:1;transform:scale(1)}${p(C+.5)}{opacity:0;transform:scale(1.2)}100%{opacity:0}}
.srban small{display:block;font-size:12px;letter-spacing:6px;color:#ffe6a6;text-shadow:0 0 8px #ffb43a;margin-bottom:2px}
.srban b{display:block;font-size:clamp(28px,8vw,44px);font-weight:900;letter-spacing:.3em;margin-right:-.3em;background:linear-gradient(90deg,#ffe9a8,#fff,#ffcf5e);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 10px rgba(255,200,80,.8))}
.srvig{position:absolute;inset:0;background:radial-gradient(ellipse at 50% 50%,transparent 52%,rgba(0,0,0,.78) 100%)}
.srfx{position:absolute;inset:0;opacity:0}
.srfx.a{background:radial-gradient(circle at var(--cx) var(--cy),#fff 4%,rgba(255,226,140,.8) 26%,transparent 66%);animation:srFxA .6s ${E}s ease-out both}
.srfx.b{background:radial-gradient(circle at var(--cx) var(--cy),#fff 8%,#ffe6a0 36%,#ffb43a 72%,rgba(255,170,40,.6));animation:srFxB 1.1s ${F-.15}s ease-out both}
@keyframes srFxA{0%{opacity:0}12%{opacity:.85}100%{opacity:0}}
@keyframes srFxB{0%{opacity:0}14%{opacity:1}100%{opacity:0}}
.srbar{position:absolute;left:0;right:0;height:7vh;background:#000}
.srbar.t{top:0;animation:srBT .8s .7s ease-out both}.srbar.b{bottom:0;animation:srBB .8s .7s ease-out both}
@keyframes srBT{from{transform:translateY(-100%)}to{transform:none}}
@keyframes srBB{from{transform:translateY(100%)}to{transform:none}}
/* mode allégé (appareil lent, ou bascule automatique si la fluidité chute) :
   plus de mélanges de calques, moins d'ombres portées, plus petits calques, moins d'ondes et de cercles géants */
.srlo .srrays,.srlo .srcore,.srlo .srcol,.srlo .srwv{mix-blend-mode:normal}
.srlo .srrays{--rs:calc(var(--m)*2.4);will-change:auto}
.srlo .srwv.x,.srlo .srgc.z{display:none}
.srlo .srcir{filter:none}
.srlo .srsil{filter:drop-shadow(0 0 10px #ffb43a)}
.srlo .srban b{filter:none}
/* + mode allégé : on retire les calques les plus coûteux en mémoire GPU / repeinture
   - 3e bande d'inscriptions (la plus grande : 2× la taille du cercle), mèches de cheveux masquées (2 calques masqués animés en continu),
   - l'illustration n'anime plus filter:brightness/saturate (re-rasterisation d'un calque masqué à chaque image) : fondu d'opacité seul */
.srlo .srbd:nth-child(3),.srlo .srh{display:none}
.srlo .srart{animation-name:srArtLo}
@keyframes srArtLo{0%,${p(6)}{opacity:0}${p(7.6)}{opacity:1}100%{opacity:1}}
`;
const st=document.createElement("style");st.id="sr-style";st.textContent=CSS;document.head.appendChild(st);

/* ---------- Scène (HTML mis en cache : il ne dépend que de « shiny » et de l'illustration) ---------- */
const SC={};
function scene(sh,art){const k=(sh?1:0)+"|"+art;return SC[k]||(SC[k]=buildScene(sh,art))}
function buildScene(sh,art){
 return `<div class="srw${WEAK?" srlo":""}"><div class="srcam"><div class="srcam2">
  <div class="srbg"></div><div class="srrays"></div>
  <div class="srgc" style="--k:1.75;--rt:130deg">${circ(false,11)}</div>
  <div class="srgc" style="--k:2.6;--rt:-170deg">${circ(false,23)}</div>
  <div class="srgc z" style="--k:3.6;--rt:210deg">${band(41,false)}</div>
  <div class="srmg">
   <div class="srbd" style="--k:1.28;--d:3.6s;--sp:90s;--dr:normal">${band(5,true,3.6)}</div>
   <div class="srbd" style="--k:1.62;--d:3.95s;--sp:120s;--dr:reverse">${band(17,true,3.95)}</div>
   <div class="srbd" style="--k:2;--d:4.3s;--sp:150s;--dr:normal">${band(29,true,4.3)}</div>
   <div class="srcir">${circ(true,7)}</div>
  </div>
  <div class="srcore"></div>
  <canvas class="srcv"></canvas>
  <div class="srcol"></div>
  <div class="srfig"><div class="srfl">${SIL}<div class="srart ${art}"></div><div class="srh l ${art}"></div><div class="srh r ${art}"></div></div></div>
  <canvas class="srcv"></canvas>
  <div class="srwv" style="--d:${E}s"></div><div class="srwv x" style="--d:${E+.25}s"></div><div class="srwv x" style="--d:${E+.5}s"></div>
 </div></div>
 <div class="srvig"></div>
 <div class="srban"><small>◆ CARTE SECRÈTE ◆</small><b>SERIE</b></div>
 ${sh?`<div class="sban" style="--bd:${C-.4}s;--so:${F-.1}s"><b>✨ SHINY ✨</b></div>`:""}
 <div class="srfx a"></div><div class="srfx b"></div><div class="srbar t"></div><div class="srbar b"></div></div>`}

/* ---------- Particules (canvas) : poussière d'or, spirale de mana, explosion, condensation ---------- */
function particles(w,cx,cy){
 const cv=w.querySelectorAll("canvas.srcv");if(cv.length<2||!cv[0].getContext)return;
 /* résolution 1x : ce sont des lueurs floues, la netteté retina ne se voit pas et coûte 2 à 4 fois plus */
 const W=w.clientWidth||innerWidth,H=w.clientHeight||innerHeight;
 const X=[cv[0],cv[1]].map(c=>{c.width=Math.round(W);c.height=Math.round(H);c.style.width=W+"px";c.style.height=H+"px";return c.getContext("2d")});
 const mk=(a,b,c)=>{const s=document.createElement("canvas");s.width=s.height=64;const g=s.getContext("2d"),q=g.createRadialGradient(32,32,0,32,32,32);
  q.addColorStop(0,"rgba(255,255,255,1)");q.addColorStop(.2,a);q.addColorStop(.5,b);q.addColorStop(1,c);g.fillStyle=q;g.fillRect(0,0,64,64);return s};
 const SG=mk("rgba(255,244,196,.95)","rgba(255,200,90,.42)","rgba(255,170,40,0)"),SM=mk("rgba(214,255,226,.95)","rgba(150,240,190,.4)","rgba(120,230,170,0)");
 const S=Math.max(.55,Math.min(W,H)/700),rnd=(a,b)=>a+Math.random()*(b-a),PS=[],mx=Math.max(W,H);
 const spr=()=>Math.random()<.16?SM:SG;
 /* Q = quantité de particules (1 = plein, 0.3 = minimum) : baisse toute seule si l'appareil rame */
 let t0=0,last=0,a1=0,a2=0,a3=0,burst=0,cond=0,fin=0,done=0,Q=WEAK?.55:1,ema=16.7,lo=WEAK;
 const cnt=n=>Math.max(1,Math.round(n*Q));
 const rm=i=>{const l=PS.pop();if(i<PS.length)PS[i]=l};   /* retrait par échange : l'ordre n'a pas d'importance en mélange additif */
 for(let i=0,n=cnt(12);i<n;i++)PS.push({k:"bk",x:rnd(0,W),y:rnd(0,H),vx:rnd(-9,9),vy:rnd(-14,-3),s:rnd(16,46)*S,a:0,l:99,m:SG,f:1});
 const kill=()=>{done=1;cv.forEach(c=>c.remove())};
 function frame(now){
  if(done)return;if(!w.isConnected){done=1;return}
  if(!t0)t0=last=now;
  const raw=Math.min(100,now-last);
  if(raw<10){requestAnimationFrame(frame);return}      /* écrans 120/144 Hz : on plafonne à ~60 images/s */
  const t=(now-t0)/1000,dt=raw/1000;last=now;
  if(t>T.ST+1.3)return kill();
  /* qualité adaptative : si les images durent trop longtemps, on réduit les particules puis on passe en mode allégé */
  if(t>.6){ema=ema*.92+raw*.08;if(ema>25&&Q>.3)Q=Math.max(.3,Q*.985);if(!lo&&Q<.75){lo=true;w.classList.add("srlo")}}
  /* poussière d'or tout du long */
  if(t>.3&&t<C-.1){a1+=dt*26*Q;while(a1>=1){a1--;PS.push({k:"du",x:rnd(0,W),y:rnd(H*.3,H),vx:rnd(-8,8),vy:-rnd(10,36)*S,s:rnd(1.6,4.6)*S,a:0,l:rnd(3,6.5),m:spr(),f:0})}}
  /* accumulation de mana : spirale vers le centre */
  if(t>3&&t<6.6){a2+=dt*(30+(t-3)/3.6*190)*Q;while(a2>=1){a2--;PS.push({k:"in",an:rnd(0,6.283),R0:rnd(.5,.9)*mx,sp:rnd(1.4,3)*(Math.random()<.5?-1:1),x:cx,y:cy,s:rnd(1.8,4.6)*S,a:0,l:rnd(1.1,2.1),m:spr(),f:0})}}
  /* explosion de mana doré */
  if(!burst&&t>=E){burst=1;
   for(let i=0,n=cnt(300);i<n;i++){const an=rnd(0,6.283),v=rnd(160,1100)*S;PS.push({k:"sp",x:cx,y:cy,vx:Math.cos(an)*v,vy:Math.sin(an)*v,s:rnd(1.8,7)*S,a:0,l:rnd(.9,2.2),m:spr(),f:Math.random()<.22?1:0,dr:rnd(1.4,2.4)})}
   for(let i=0,n=cnt(70);i<n;i++){const an=rnd(0,6.283),v=rnd(40,260)*S;PS.push({k:"em",x:cx,y:cy,vx:Math.cos(an)*v,vy:Math.sin(an)*v-40*S,s:rnd(1.8,4)*S,a:0,l:rnd(1.8,3.4),m:SG,f:0,dr:.8})}
   for(let i=0,n=cnt(44);i<n;i++){const an=rnd(0,6.283),v=rnd(900,1800)*S;PS.push({k:"st",x:cx,y:cy,vx:Math.cos(an)*v,vy:Math.sin(an)*v,s:1,a:0,l:rnd(.4,.9),f:Math.random()<.3?1:0,dr:3})}}
  if(t>=E&&t<C-.2){a3+=dt*110*Q;while(a3>=1){a3--;const an=rnd(0,6.283),v=rnd(60,420)*S;PS.push({k:"sp",x:cx+Math.cos(an)*rnd(0,60)*S,y:cy+Math.sin(an)*rnd(0,60)*S,vx:Math.cos(an)*v,vy:Math.sin(an)*v-rnd(0,60)*S,s:rnd(1.6,5)*S,a:0,l:rnd(.9,1.8),m:spr(),f:Math.random()<.18?1:0,dr:1.2})}}
  /* condensation : tout est aspiré vers la carte */
  if(!cond&&t>=C){cond=1;
   for(const q of PS){if(q.k=="bk"||q.k=="st")continue;q.cd=1;q.x0=q.x;q.y0=q.y;q.ca=0;q.cl=rnd(.55,.8);q.sw=rnd(-60,60)*S;q.al0=Math.max(.5,q.al||.5)}
   for(let i=0,n=cnt(190);i<n;i++){const an=rnd(0,6.283),r=rnd(.25,.75)*mx;PS.push({k:"cn",cd:1,x:cx+Math.cos(an)*r,y:cy+Math.sin(an)*r,x0:cx+Math.cos(an)*r,y0:cy+Math.sin(an)*r,ca:-rnd(0,.45),cl:rnd(.45,.6),sw:rnd(-60,60)*S,s:rnd(1.8,4.6)*S,a:0,l:9,m:spr(),f:Math.random()<.2?1:0,al0:.9})}}
  /* dernier flash : gerbe d'étincelles */
  if(!fin&&t>=F){fin=1;for(let i=0,n=cnt(110);i<n;i++){const an=rnd(0,6.283),v=rnd(120,700)*S;PS.push({k:"sp",x:cx,y:cy,vx:Math.cos(an)*v,vy:Math.sin(an)*v,s:rnd(1.6,4.6)*S,a:0,l:rnd(.6,1.3),m:spr(),f:1,dr:2.2})}}
  const g0=X[0],g1=X[1];g0.clearRect(0,0,W,H);g1.clearRect(0,0,W,H);g0.globalCompositeOperation="lighter";g1.globalCompositeOperation="lighter";
  for(let i=PS.length-1;i>=0;i--){const q=PS[i];let al=0,s=q.s;
   if(q.cd){q.ca+=dt;if(q.ca<0)continue;const u=Math.min(1,q.ca/q.cl),e=u*u*u;
    q.x=q.x0+(cx-q.x0)*e+Math.sin(Math.PI*u)*q.sw*(1-u);q.y=q.y0+(cy-q.y0)*e;al=q.al0*(1-.12*u);s*=1-.55*u;if(u>=1){rm(i);continue}}
   else{q.a+=dt;const u=q.a/q.l;if(u>=1){rm(i);continue}
    if(q.k=="du"){q.x+=(q.vx+Math.sin(q.a*1.7+q.l)*6)*dt;q.y+=q.vy*dt;al=Math.pow(Math.sin(Math.PI*u),.8)*.85}
    else if(q.k=="in"){const r=q.R0*Math.pow(1-u,1.7),an=q.an+q.sp*u*u;q.x=cx+Math.cos(an)*r;q.y=cy+Math.sin(an)*r;al=Math.min(1,u*3)*.9;s*=1+u*.4}
    else if(q.k=="bk"){q.x+=q.vx*dt;q.y+=q.vy*dt;const k=t<3.5?0:t>C?Math.max(0,1-(t-C)/.6):Math.min(1,(t-3.5)/1.2);al=.17*k;if(q.y<-60)q.y=H+60;q.a=0}
    else{const dd=Math.exp(-(q.dr||1.5)*dt);q.vx*=dd;q.vy*=dd;if(q.k=="em")q.vy-=30*S*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;al=Math.pow(1-u,1.3)*(q.k=="em"?.7+.3*Math.sin(q.a*18):1)}}
   if(al<.02)continue;                                  /* invisible : on ne dessine pas */
   const g=q.f?g1:g0;g.globalAlpha=Math.min(1,al);
   if(q.k=="st"){g.strokeStyle="rgba(255,228,150,1)";g.lineWidth=1.4*S;g.beginPath();g.moveTo(q.x,q.y);g.lineTo(q.x-q.vx*.05,q.y-q.vy*.05);g.stroke()}
   else{const d=s*2.2;g.drawImage(q.m,q.x-d/2,q.y-d/2,d,d)}}
  /* point de lumière qui se concentre sur la carte */
  const tc=C+.3;if(t>tc&&t<F+.25){const u=Math.min(1,(t-tc)/(F-tc)),r=12+(Math.min(W,H)*.2-12)*u*u;g1.globalAlpha=Math.min(1,u*1.3);g1.drawImage(SG,cx-r,cy-r,2*r,2*r)}
  g0.globalAlpha=g1.globalAlpha=1;
  requestAnimationFrame(frame)}
 requestAnimationFrame(frame)}

/* ---------- Son : nappe, cloches, montée de mana, chœur, explosion, flash (même moteur audio que le jeu) ---------- */
let NBUF=null;   /* tampon de bruit blanc partagé (généré une seule fois) */
function sound(sh){
 const a=ac();if(!a||mute)return;const T0=a.currentTime,OUT=a.mg||a.destination;
 const osc=(f,t,d,v,ty,atk,f2)=>{const o=a.createOscillator(),g=a.createGain(),s=T0+t;o.type=ty||"sine";o.frequency.setValueAtTime(f,s);if(f2)o.frequency.exponentialRampToValueAtTime(f2,s+d);
  g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(v,s+Math.max(.01,atk||.01));g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g);g.connect(OUT);o.start(s);o.stop(s+d+.05);reg(o)};
 const nz=(t,d,v,f1,f2,q)=>{
  if(!NBUF||NBUF.sampleRate!==a.sampleRate){const n=Math.max(1,a.sampleRate*2|0),b=a.createBuffer(1,n,a.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=Math.random()*2-1;NBUF=b}
  const s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain(),st=T0+t;fl.type="bandpass";fl.Q.value=q||1.2;fl.frequency.setValueAtTime(f1,st);fl.frequency.exponentialRampToValueAtTime(f2,st+d);
  g.gain.setValueAtTime(.0001,st);g.gain.exponentialRampToValueAtTime(v,st+d*.8);g.gain.exponentialRampToValueAtTime(.0001,st+d);s.buffer=NBUF;s.loop=true;s.connect(fl);fl.connect(g);g.connect(OUT);s.start(st);s.stop(st+d+.05);reg(s)};
 osc(55,0,9.6,.075,"sine",3.2);osc(82.4,.4,9.2,.045,"sine",3.6);osc(110,1,8.8,.03,"triangle",4);
 [[1,1046.5],[1.5,1318.5],[2,1568],[2.5,1046.5],[3,1318.5],[3.5,2093],[3.9,1568],[4.3,2093]].forEach(([t,f])=>{tone(f,t,1.3,"sine",.045);tone(f*2.76,t,.5,"sine",.012)});
 nz(3,3.4,.1,300,5400,2.2);osc(130.8,3,3.5,.06,"triangle",3,392);osc(196,3.2,3.3,.045,"sine",3,587);
 for(let i=0;i<12;i++)tone(1500+i*190,3.4+i*.26,.28,"sine",.03+i*.003);
 [293.66,440,587.33,739.99,880].forEach((f,i)=>osc(f,5,2.8,.038,"sine",1.1+i*.05));osc(1174.7,5.4,2.4,.02,"sine",1);
 [587.33,739.99,880,1174.66,1479.98].forEach((f,i)=>tone(f,6.2+i*.17,1.1,"triangle",.05));
 noise(E,.9,.42);tone(70,E,2,"sine",.24,26);tone(55,E,2.6,"sawtooth",.09,27);
 [293.66,369.99,440,587.33,739.99].forEach((f,i)=>tone(f,E+.02+i*.03,2.2,"sawtooth",.028));
 nz(E,1.5,.14,1200,9000,.9);for(let i=0;i<7;i++)tone(1800+i*330,E+.2+i*.09,.5,"sine",.04);
 nz(C,.85,.12,400,7200,2);osc(220,C,.9,.06,"triangle",.8,2400);
 noise(F,.6,.42);tone(60,F,1.6,"sine",.2,30);
 [523.25,659.25,783.99,1046.5,1318.5].forEach((f,i)=>tone(f,F+.04+i*.07,1.5,"triangle",.08));
 tone(2637,F+.35,1.8,"sine",.08);tone(3136,F+.55,1.8,"sine",.06);tone(3951,F+.75,1.6,"sine",.04);
 if(sh)for(let i=0;i<8;i++)tone(2000+i*280,F+.4+i*.07,.2,"sine",.05)}

/* ---------- Branchement dans le système de drop existant ---------- */
function attach(res){
 const ov=document.getElementById("ov");if(!ov||ov.querySelector(".srw"))return;
 const sh=res.some(c=>c.sh),sc=res.find(c=>c.n=="Serie"),art=(typeof acl=="function"&&acl("Serie",!!(sc&&sc.sh)))||"carFSr";
 /* 1. on retire l'animation de paquet standard (le reste de l'écran de résultat est conservé) */
 ov.querySelectorAll(".pk,.ff,.sfl,.sban").forEach(e=>e.remove());
 /* 2. centre de la scène = emplacement de la carte (tirage x1 : la grille ; x10 : la carte « meilleur tirage ») */
 const tg=ov.querySelector(".spot .sk")||ov.querySelector(".grid"),r0=ov.getBoundingClientRect(),tr=tg&&tg.getBoundingClientRect();
 const cx=tr&&tr.width?tr.left+tr.width/2-r0.left:r0.width/2,cy=tr&&tr.height?tr.top+tr.height/2-r0.top:r0.height*.45;
 /* 3. les cartes / le meilleur tirage / « Continuer » apparaissent à la fin de la scène */
 ov.classList.add("sron");
 const sk=ov.querySelector(".skip");if(sk)sk.style.setProperty("--k",T.ST+"s");
 if(res.length==10){
  const sp=ov.querySelector(".spot");if(sp){sp.style.setProperty("--sd",T.ST+"s");const k=sp.querySelector(".k");if(k)k.style.animationDelay=T.ST+"s"}
  window.SPT=Date.now()+T.ST*1000}
 else{ov.querySelectorAll(".grid .k.res").forEach((e,i)=>{e.style.animationDelay=(T.ST+i*.12)+"s"});
  const bt=ov.querySelector(".bt");if(bt)bt.style.animationDelay=(T.ST+.5)+"s"}
 /* 4. la scène */
 ov.insertAdjacentHTML("afterbegin",scene(sh,art));
 const w=ov.querySelector(".srw");w.style.setProperty("--cx",cx+"px");w.style.setProperty("--cy",cy+"px");
 try{stopSnd()}catch(e){}
 sound(sh);particles(w,cx,cy);
 /* 5. scène terminée (fondu fini) : display:none arrête toutes ses animations infinies (rotations, cheveux…)
       qui continueraient sinon à tourner, invisibles, pendant tout l'écran de résultat */
 setTimeout(()=>{if(w.isConnected)w.style.display="none"},(F+.05+.95)*1000+250)}

const _render=render;
render=function(res,fake){
 let on=false;try{on=!!res&&TAB=="gacha"&&!SKIP&&isS(res)&&!isOther(res)}catch(e){}
 if(!on)return _render.apply(this,arguments);
 const r=_render.call(this,res,false);                 /* fake=false : pas de faux-départ pour Serie */
 try{attach(res)}catch(e){console.error("[serie-fx]",e)}
 seTst();return r};

/* bouton de test (admin), comme « 🧪 Frieren » */
window.tstSe=function(){if(!ADM())return;sfx("click");FCARD="Serie";summon(1,0)};
function seTst(){}
seTst();
})();
