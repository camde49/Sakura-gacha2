/* =====================================================================
   ÉTOILES DES CARTES — chargé après levels.js, avant leiheng.js (voir FILES dans accounts.js)
   · Chaque carte a de 0 à 5 étoiles (S.st = {nom:étoiles}), communes à sa version normale et shiny.
   · Une étoile s'obtient en dépensant des DOUBLONS de la carte (depuis sa fiche dans la Collection → ⭐ Améliorer).
     Plus la carte est rare, moins elle demande de doublons (tableau COST).
     On garde toujours 1 exemplaire : seuls les doublons de la version normale sont utilisés
     (ceux de la version shiny seulement si tu n'as aucune version normale).
   · Chaque étoile change la bordure de la carte (visible partout où la carte est affichée) :
     ★ argent · ★★ or · ★★★ or brillant animé · ★★★★ arc-en-ciel animé · ★★★★★ bordure tournante + étincelles.
     Les étoiles s'affichent en colonne sous le niveau, en haut à droite de la carte.
   · BONUS DE STATS : désactivé (cosmétique seulement). Mets CFG.bonus à 0.03 pour +3 % de stats par étoile (max +15 %).
   ===================================================================== */
(function(){
"use strict";
const CFG={max:5,bonus:0};
/* doublons demandés pour obtenir l'étoile 1, 2, 3, 4, 5 selon la rareté (plus c'est rare, moins il en faut) */
const COST={
 N:[6,7,8,9,10],R:[5,6,7,8,9],SR:[4,5,6,7,8],SSR:[3,4,5,6,7],UR:[2,3,4,5,6],LR:[1,2,3,4,5],SEC:[1,1,2,2,3],Special:[1,1,1,2,2]};
if(!S.st||typeof S.st!="object"||Array.isArray(S.st))S.st={};
const owned=n=>(S.col[n]||0)>0;
const starsOf=n=>owned(n)?Math.min(CFG.max,Math.max(0,S.st[n]|0)):0;
const costOf=(c,s)=>{const a=COST[c.r]||COST.N;return a[Math.min(s,a.length-1)]};
/* doublons utilisables : on garde 1 exemplaire (normal d'abord ; shiny seulement s'il n'y a pas de normal) */
const dupOf=n=>{const nn=cnt(n,0),ss=S.sh[n]||0;return nn>0?nn-1:Math.max(0,ss-1)};

/* ---------- Bonus de stats (facultatif) ---------- */
const _mkU=mkU;
mkU=function(c,side,sh){
 const u=_mkU.apply(this,arguments);
 try{
  if(CFG.bonus>0&&side=="p"&&c&&u.lv&&POOL.some(x=>x.n==c.n)){
   const s=starsOf(c.n);u.st=s;
   if(s>0){const m=1+CFG.bonus*s;u.mh=Math.round(u.mh*m);u.hp=u.mh;
    for(const q of["atk","spa","def","sdf"])u[q]=Math.round(u[q]*m);
    if(u.need>0&&u.need<1e8)u.need=Math.round(u.need*m)}}
 }catch(e){console.error("[étoiles]",e)}
 return u};

/* ---------- Bordures et étoiles sur les cartes ---------- */
const st=document.createElement("style");st.textContent=`
@property --stA{syntax:"<angle>";inherits:false;initial-value:0deg}
@keyframes stSpin{to{--stA:360deg}}
@keyframes stSweep{to{background-position:300% 0}}
@keyframes stPulse{0%,100%{filter:drop-shadow(0 0 3px var(--sc))}50%{filter:drop-shadow(0 0 11px var(--sc))}}
@keyframes stTw{0%,100%{opacity:.15;transform:scale(.5) rotate(0)}50%{opacity:1;transform:scale(1.15) rotate(45deg)}}
.k .stw{position:absolute;inset:-3px;border-radius:13px;pointer-events:none;z-index:6;display:block;text-decoration:none}
.k .stf{position:absolute;inset:0;border-radius:inherit;box-sizing:border-box;display:block;text-decoration:none;
 -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;
 mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
.k .stw.st1{--sc:#cfe0ff;filter:drop-shadow(0 0 3px var(--sc))}
.k .stw.st1 .stf{padding:2px;background:linear-gradient(135deg,#f4f8ff,#8d9bb3 50%,#f4f8ff)}
.k .stw.st2{--sc:#ffd34a;filter:drop-shadow(0 0 5px var(--sc))}
.k .stw.st2 .stf{padding:3px;background:linear-gradient(135deg,#fff3b0,#d99a1c 50%,#fff3b0)}
.k .stw.st3{--sc:#ffe27a;animation:stPulse 2s ease-in-out infinite}
.k .stw.st3 .stf{padding:3px;background:linear-gradient(110deg,#d99a1c 0%,#fff6c8 25%,#d99a1c 50%,#fff6c8 75%,#d99a1c 100%);background-size:300% 100%;animation:stSweep 2.6s linear infinite}
.k .stw.st4{--sc:#8ee8ff;animation:stPulse 1.6s ease-in-out infinite}
.k .stw.st4 .stf{padding:4px;background:linear-gradient(120deg,#ff5ad1,#ffd84a,#5affb0,#5ab4ff,#ff5ad1);background-size:300% 100%;animation:stSweep 2.2s linear infinite}
.k .stw.st5{--sc:#ffffff;animation:stPulse 1.3s ease-in-out infinite}
.k .stw.st5 .stf{padding:5px;background:conic-gradient(from var(--stA),#fff,#ffd34a,#ff4a6a,#b05aff,#4ad1ff,#5affb0,#fff);animation:stSpin 3s linear infinite}
.k .stg{position:absolute;inset:-8px;pointer-events:none;z-index:7;display:block;text-decoration:none}
.k .stg i{position:absolute;font-size:12px;line-height:1;color:#fff;text-shadow:0 0 6px #ffd34a,0 0 10px #fff;animation:stTw 1.8s ease-in-out infinite}
.k .stg i:nth-child(1){left:0;top:0}.k .stg i:nth-child(2){right:0;top:0;animation-delay:.45s}.k .stg i:nth-child(3){right:0;bottom:0;animation-delay:.9s}.k .stg i:nth-child(4){left:0;bottom:0;animation-delay:1.35s}
.k .stv{position:absolute;top:17px;right:4px;z-index:5;font-style:normal;font-size:10px;line-height:1;text-align:center;color:#ffd34a;text-shadow:0 0 3px #000,0 0 5px #000;pointer-events:none}
.k .stv.s5{color:#fff;text-shadow:0 0 4px #ffb300,0 0 8px #ff5a1a,0 0 3px #000}
.big .k .stv{top:30px;right:6px;font-size:17px}
.big .k .stg i{font-size:20px}
.stx{width:100%;max-width:340px;display:flex;flex-direction:column;gap:3px;align-items:center;margin:2px 0}
.stx .stl{font-size:22px;letter-spacing:3px;color:#ffd34a;text-shadow:0 0 6px #ffb300}.stx .stl span{opacity:.3;color:#fff;text-shadow:none}
.stx small{opacity:.85}`;
document.head.appendChild(st);
const _kard=kard;
kard=function(c,i,x){
 const h=_kard.apply(this,arguments);
 try{
  if(!c||x=="res"||x=="lock"||typeof h!="string")return h;
  const s=starsOf(c.n);if(s<1)return h;
  const j=h.lastIndexOf("</div>");if(j<0)return h;
  const add=`<s class="stw st${s}"><s class="stf"></s></s>${s>=5?'<s class="stg"><i>✦</i><i>✦</i><i>✦</i><i>✦</i></s>':""}<var class="stv${s>=5?" s5":""}">${Array(s).fill("★").join("<br>")}</var>`;
  return h.slice(0,j)+add+h.slice(j)}
 catch(e){return h}};

/* ---------- Fiche d'une carte : étoiles et bouton Améliorer ---------- */
let SMS="";
function starHTML(c){
 if(!owned(c.n))return"";
 const s=starsOf(c.n),k=POOL.findIndex(x=>x.n==c.n),dup=dupOf(c.n),msg=SMS;SMS="";
 const stars="★".repeat(s)+`<span>${"★".repeat(CFG.max-s)}</span>`;
 if(s>=CFG.max)return `<div class="stx"><div class="stl">${stars}</div><small>Étoiles au maximum !</small>${msg?`<small class="sellmsg">${msg}</small>`:""}</div>`;
 const cost=costOf(c,s),ok=dup>=cost;
 return `<div class="stx"><div class="stl">${stars}</div><small>Doublons utilisables : ${dup} · prochaine étoile : ${cost} doublon${cost>1?"s":""} (${c.r})</small>
  <button onclick="starUp(${k})"${ok?"":" disabled"}>⭐ Améliorer · ${cost} doublon${cost>1?"s":""}</button>${msg?`<small class="sellmsg">${msg}</small>`:""}</div>`}
const _lv=window.lvHTML;
window.lvHTML=function(c){return (typeof _lv=="function"?_lv(c):"")+starHTML(c)};
window.starUp=function(k){
 const c=POOL[k];if(!c||!owned(c.n))return;
 const s=starsOf(c.n);if(s>=CFG.max)return;
 const cost=costOf(c,s);if(dupOf(c.n)<cost){sfx("no");return}
 if(cnt(c.n,0)>0)S.col[c.n]-=cost;else{S.col[c.n]-=cost;S.sh[c.n]=(S.sh[c.n]||0)-cost}
 S.st[c.n]=s+1;
 SMS=`⭐ ${c.n} passe à ${s+1} étoile${s+1>1?"s":""} !`;
 save();try{sfx("win")}catch(e){}
 render();if(typeof SEL!="undefined"&&SEL)md()};

window.STARS={CFG,COST,starsOf,costOf,dupOf};
})();
