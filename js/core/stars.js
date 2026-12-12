/* =====================================================================
   ÉTOILES DES CARTES — chargé après levels.js, avant leiheng.js (voir FILES dans accounts.js)
   · Chaque carte a de 0 à 5 étoiles (S.st = {nom:étoiles}), communes à sa version normale et shiny.
   · Une étoile s'obtient en dépensant des DOUBLONS de la carte (depuis sa fiche dans la Collection → ⭐ Améliorer).
     Plus la carte est rare, moins elle demande de doublons (tableau COST).
     On garde toujours 1 exemplaire : seuls les doublons de la version normale sont utilisés
     (ceux de la version shiny seulement si tu n'as aucune version normale).
   · Les étoiles s'affichent en colonne sous le niveau, en haut à droite de la carte (partout où elle est affichée) :
     dorées de 1 à 4 étoiles, ARC-EN-CIEL animé à 5 étoiles. Pas de bordure spéciale.
   · BONUS DE STATS : +5 % de PV, attaque, att. spé, défense et déf. spé par étoile (max +25 % à 5 étoiles). Change CFG.bonus pour ajuster (0 = cosmétique seulement).
   ===================================================================== */
(function(){
"use strict";
const CFG={max:5,bonus:.05};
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

/* ---------- Étoiles sur les cartes (en haut à droite, en colonne sous le niveau) ---------- */
const st=document.createElement("style");st.textContent=`
@keyframes stRainbow{to{background-position:0 300%}}
@keyframes stRainbowH{to{background-position:300% 0}}
.k .stv{position:absolute;top:17px;right:4px;z-index:5;font-style:normal;font-size:10px;line-height:1;text-align:center;color:#ffd34a;text-shadow:0 0 3px #000,0 0 5px #000;pointer-events:none}
.k .stv.s5{text-shadow:none;filter:drop-shadow(0 0 1px #000) drop-shadow(0 0 3px #000);
 background:linear-gradient(180deg,#ff4a6a,#ffd34a,#5affb0,#4ad1ff,#b05aff,#ff4a6a,#ffd34a,#5affb0,#4ad1ff,#b05aff,#ff4a6a);background-size:100% 300%;
 -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;animation:stRainbow 3s linear infinite}
.big .k .stv{top:30px;right:6px;font-size:17px}
.stx{width:100%;max-width:340px;display:flex;flex-direction:column;gap:3px;align-items:center;margin:2px 0}
.stx .stl{font-size:22px;letter-spacing:3px;color:#ffd34a;text-shadow:0 0 6px #ffb300}.stx .stl span{opacity:.3;color:#fff;text-shadow:none}
.stx .stl.s5{text-shadow:none;background:linear-gradient(90deg,#ff4a6a,#ffd34a,#5affb0,#4ad1ff,#b05aff,#ff4a6a,#ffd34a,#5affb0,#4ad1ff,#b05aff,#ff4a6a);background-size:300% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;animation:stRainbowH 3s linear infinite}
.stx small{opacity:.85}`;
document.head.appendChild(st);
const _kard=kard;
kard=function(c,i,x){
 const h=_kard.apply(this,arguments);
 try{
  if(!c||x=="res"||x=="lock"||typeof h!="string")return h;
  const s=starsOf(c.n);if(s<1)return h;
  const j=h.lastIndexOf("</div>");if(j<0)return h;
  return h.slice(0,j)+`<var class="stv${s>=5?" s5":""}">${Array(s).fill("★").join("<br>")}</var>`+h.slice(j)}
 catch(e){return h}};

/* ---------- Fiche d'une carte : étoiles et bouton Améliorer ---------- */
let SMS="";
function starHTML(c){
 if(!owned(c.n))return"";
 const s=starsOf(c.n),k=POOL.findIndex(x=>x.n==c.n),dup=dupOf(c.n),msg=SMS;SMS="";
 const stars="★".repeat(s)+`<span>${"★".repeat(CFG.max-s)}</span>`;
 if(s>=CFG.max)return `<div class="stx"><div class="stl s5">${stars}</div><small>Étoiles au maximum !</small>${msg?`<small class="sellmsg">${msg}</small>`:""}</div>`;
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
 try{for(const q in PKC)delete PKC[q]}catch(e){}   /* cache des stats du sélecteur de cartes */
 SMS=`⭐ ${c.n} passe à ${s+1} étoile${s+1>1?"s":""} !`;
 save();try{sfx("win")}catch(e){}
 render();if(typeof SEL!="undefined"&&SEL)md()};

window.STARS={CFG,COST,starsOf,costOf,dupOf};
})();
