/* =====================================================================
   ÉTOILES DES CARTES — chargé après levels.js, avant leiheng.js (voir FILES dans accounts.js)
   · Chaque carte a de 0 à 5 étoiles (S.st = {nom:étoiles}), communes à sa version normale et shiny.
   · Une étoile s'obtient en dépensant des DOUBLONS de la carte (depuis sa fiche dans la Collection → ⭐ Améliorer).
     Plus la carte est rare, moins elle demande de doublons (tableau COST).
     On garde toujours 1 exemplaire : seuls les doublons de la version normale sont utilisés
     (ceux de la version shiny seulement si tu n'as aucune version normale).
   · Chaque étoile change la bordure de la carte (visible partout où la carte est affichée) :
     Les étoiles s'affichent en colonne sous le niveau, en haut à droite de la carte.
     Effets animés par palier : ★ vagues + bulles · ★★ pétales de sakura · ★★★ flammes · ★★★★ foudre · ★★★★★ flammes dorées + astre en orbite.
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

/* ---------- Bordures animées et étoiles sur les cartes ----------
   ★ vagues + bulles · ★★ pétales de sakura · ★★★ flammes · ★★★★ foudre · ★★★★★ cadre divin (flammes dorées, étincelles, astre en orbite) */
const enc=t=>"url(\"data:image/svg+xml,"+encodeURIComponent(t)+"\")";
const WAVE=c=>enc(`<svg xmlns='http://www.w3.org/2000/svg' width='40' height='10' viewBox='0 0 40 10'><path d='M0 5 Q10 -1 20 5 T40 5 V10 H0Z' fill='${c}'/></svg>`);
const FLAME=enc(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 32'><defs><linearGradient id='g' x1='0' y1='1' x2='0' y2='0'><stop offset='0' stop-color='#c4161c'/><stop offset='.45' stop-color='#ff6a1a'/><stop offset='.8' stop-color='#ffc22a'/><stop offset='1' stop-color='#fff6b0'/></linearGradient></defs><path d='M12 0C14 9 23 13 21 23c-1 6-5 9-9 9s-8-3-9-9C1 14 9 12 12 0Z' fill='url(#g)'/><path d='M12 14c1 5 5 7 4 12-1 3-2 4-4 4s-3-1-4-4c-1-5 3-7 4-12Z' fill='#fff3a0' opacity='.85'/></svg>`);
const BOLT=enc(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 32'><path d='M10 0 3 14h5L4 32 14 11H8.5L12 0Z' fill='#e9f8ff'/><path d='M10 0 3 14h5L4 32 14 11H8.5L12 0Z' fill='none' stroke='#6fd8ff' stroke-width='1.4'/></svg>`);
const st=document.createElement("style");st.textContent=`
@property --stA{syntax:"<angle>";inherits:false;initial-value:0deg}
@keyframes stSpin{to{--stA:360deg}}
@keyframes stSweep{to{background-position:300% 0}}
@keyframes stPulse{0%,100%{filter:drop-shadow(0 0 3px var(--sc))}50%{filter:drop-shadow(0 0 11px var(--sc))}}
@keyframes stTw{0%,100%{opacity:.15;transform:scale(.5) rotate(0)}50%{opacity:1;transform:scale(1.15) rotate(45deg)}}
@keyframes stWaveA{to{background-position:40px 0}}
@keyframes stWaveB{to{background-position:-56px 0}}
@keyframes stRise{0%{bottom:6%;opacity:0;transform:translateX(0)}15%{opacity:.95}100%{bottom:92%;opacity:0;transform:translateX(5px)}}
@keyframes stFall{0%{top:-3%;opacity:0;transform:translateX(0) rotate(0)}12%{opacity:1}100%{top:98%;opacity:0;transform:translateX(calc(var(--r)*14px)) rotate(calc(var(--r)*420deg))}}
@keyframes stFlame{0%{transform:scale(.8,.72) skewX(-7deg);opacity:.82}50%{transform:scale(1,1.2) skewX(6deg);opacity:1}100%{transform:scale(.88,.9) skewX(-4deg);opacity:.92}}
@keyframes stEmber{0%{bottom:4%;opacity:0}20%{opacity:1}100%{bottom:70%;opacity:0;transform:translateX(calc(var(--r)*8px))}}
@keyframes stBolt{0%,100%{opacity:0}3%{opacity:1}6%{opacity:.1}9%{opacity:1}14%{opacity:0}}
@keyframes stZap{0%,100%{filter:drop-shadow(0 0 3px #6fd8ff) brightness(1)}8%{filter:drop-shadow(0 0 12px #b8f0ff) brightness(1.6)}16%{filter:drop-shadow(0 0 4px #6fd8ff) brightness(1)}22%{filter:drop-shadow(0 0 14px #fff) brightness(1.8)}30%{filter:drop-shadow(0 0 3px #6fd8ff) brightness(1)}}
@keyframes stOrbit{0%{left:0;top:0}25%{left:100%;top:0}50%{left:100%;top:100%}75%{left:0;top:100%}100%{left:0;top:0}}
.k{--u:1}.big .k{--u:1.9}
.k .stw{position:absolute;inset:-3px;border-radius:13px;pointer-events:none;z-index:6;display:block;text-decoration:none}
.k .stf{position:absolute;inset:0;border-radius:inherit;box-sizing:border-box;display:block;text-decoration:none;
 -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;
 mask:linear-gradient(#000 0 0) content-box exclude,linear-gradient(#000 0 0)}
.k .stfx{position:absolute;inset:3px;display:block;text-decoration:none;border-radius:9px}
.k .stfx i{position:absolute;display:block;pointer-events:none;font-style:normal;animation-fill-mode:backwards}
/* ★ vagues */
.k .stw.st1{--sc:#6fd8ff;animation:stPulse 2.6s ease-in-out infinite}
.k .stw.st1 .stf{padding:3px;background:linear-gradient(110deg,#2a7de1,#bff3ff 25%,#4fb8ff 50%,#bff3ff 75%,#2a7de1);background-size:300% 100%;animation:stSweep 3.4s linear infinite}
.k .stw.st1 .wv{left:0;right:0;bottom:0;height:calc(10px*var(--u));background:${WAVE("#5ad1ff")} repeat-x;background-size:calc(40px*var(--u)) 100%;opacity:.8;animation:stWaveA 2.6s linear infinite}
.k .stw.st1 .wv.b{bottom:calc(3px*var(--u));background-image:${WAVE("#bff3ff")};background-size:calc(56px*var(--u)) 100%;opacity:.5;animation:stWaveB 4.2s linear infinite}
.k .stw.st1 .bb{left:var(--x);bottom:6%;width:calc(var(--s)*var(--u));height:calc(var(--s)*var(--u));border-radius:50%;border:1px solid #e6fbff;background:radial-gradient(circle at 30% 30%,#fff9,#7fdcff33);animation:stRise 3.6s ease-in infinite;animation-delay:var(--d)}
/* ★★ pétales de sakura */
.k .stw.st2{--sc:#ff8fc2;animation:stPulse 2.4s ease-in-out infinite}
.k .stw.st2 .stf{padding:3px;background:linear-gradient(110deg,#ff7fb0,#fff0f6 25%,#ffb3d1 50%,#fff0f6 75%,#ff7fb0);background-size:300% 100%;animation:stSweep 3s linear infinite}
.k .stw.st2 .pt{top:-3%;left:var(--x);width:calc(7px*var(--u));height:calc(9px*var(--u));background:radial-gradient(circle at 30% 30%,#fff5f9,#ff9ac2 70%);border-radius:80% 0 80% 0;box-shadow:0 0 4px #ff9ac2;animation:stFall 5.2s linear infinite;animation-delay:var(--d)}
/* ★★★ flammes */
.k .stw.st3{--sc:#ff7a1a;animation:stPulse 1.1s ease-in-out infinite}
.k .stw.st3 .stf{padding:3px;background:linear-gradient(110deg,#c4161c,#ffd34a 22%,#ff6a1a 45%,#ffd34a 70%,#c4161c);background-size:300% 100%;animation:stSweep 1.6s linear infinite}
.k .fl{bottom:calc(-2px*var(--u));left:var(--x);width:calc(10px*var(--u));height:var(--h);margin-left:calc(-5px*var(--u));background:${FLAME} center/100% 100% no-repeat;transform-origin:50% 100%;animation:stFlame .75s ease-in-out infinite alternate;animation-delay:var(--d)}
.k .em{left:var(--x);bottom:4%;width:calc(3px*var(--u));height:calc(3px*var(--u));border-radius:50%;background:#ffd34a;box-shadow:0 0 5px 1px #ff8a1a;animation:stEmber 2.4s ease-out infinite;animation-delay:var(--d)}
/* ★★★★ foudre */
.k .stw.st4{--sc:#7a5cff;animation:stPulse .9s ease-in-out infinite}
.k .stw.st4 .stf{padding:4px;background:linear-gradient(110deg,#7a5cff,#e6f7ff 20%,#6fd8ff 40%,#e6f7ff 55%,#7a5cff 80%);background-size:300% 100%;animation:stSweep 1.3s linear infinite,stZap 2.6s steps(1) infinite}
.k .stw.st4 .bo{left:var(--x);top:var(--y);width:calc(13px*var(--u));height:calc(26px*var(--u));margin:calc(-13px*var(--u)) 0 0 calc(-6px*var(--u));background:${BOLT} center/100% 100% no-repeat;transform:rotate(var(--a));opacity:0;filter:drop-shadow(0 0 4px #6fd8ff) drop-shadow(0 0 8px #7a5cff);animation:stBolt 2.4s linear infinite;animation-delay:var(--d)}
/* ★★★★★ cadre divin */
.k .stw.st5{--sc:#ffffff;animation:stPulse 1.3s ease-in-out infinite}
.k .stw.st5 .stf{padding:5px;background:conic-gradient(from var(--stA),#fff,#ffd34a,#ff4a6a,#b05aff,#4ad1ff,#5affb0,#fff);animation:stSpin 3s linear infinite}
.k .stw.st5 .fl{filter:hue-rotate(18deg) brightness(1.3) saturate(1.2)}
.k .stw.st5 .orb{width:calc(7px*var(--u));height:calc(7px*var(--u));margin:calc(-3.5px*var(--u)) 0 0 calc(-3.5px*var(--u));border-radius:50%;background:#fff;box-shadow:0 0 8px 3px #ffd34a,0 0 18px 7px #ff9a1a;animation:stOrbit 3.6s linear infinite}
.k .stg{position:absolute;inset:-8px;pointer-events:none;z-index:7;display:block;text-decoration:none}
.k .stg i{position:absolute;font-size:12px;line-height:1;color:#fff;text-shadow:0 0 6px #ffd34a,0 0 10px #fff;animation:stTw 1.8s ease-in-out infinite}
.k .stg i:nth-child(1){left:0;top:0}.k .stg i:nth-child(2){right:0;top:0;animation-delay:.45s}.k .stg i:nth-child(3){right:0;bottom:0;animation-delay:.9s}.k .stg i:nth-child(4){left:0;bottom:0;animation-delay:1.35s}
.k .stv{position:absolute;top:17px;right:4px;z-index:5;font-style:normal;font-size:10px;line-height:1;text-align:center;color:#ffd34a;text-shadow:0 0 3px #000,0 0 5px #000;pointer-events:none}
.k .stv.s5{color:#fff;text-shadow:0 0 4px #ffb300,0 0 8px #ff5a1a,0 0 3px #000}
.big .k .stv{top:30px;right:6px;font-size:17px}
.big .k .stg i{font-size:20px}
@media (prefers-reduced-motion:reduce){.k .stw,.k .stw *{animation-duration:12s!important}}
.stx{width:100%;max-width:340px;display:flex;flex-direction:column;gap:3px;align-items:center;margin:2px 0}
.stx .stl{font-size:22px;letter-spacing:3px;color:#ffd34a;text-shadow:0 0 6px #ffb300}.stx .stl span{opacity:.3;color:#fff;text-shadow:none}
.stx small{opacity:.85}`;
document.head.appendChild(st);
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
const fl=(n,d0)=>rep(n,i=>`<i class="fl" style="--x:${(100/(n+1)*(i+1)).toFixed(1)}%;--d:${(d0+i*.19).toFixed(2)}s;--h:calc(${13+(i%3)*5}px*var(--u))"></i>`);
const ember=n=>rep(n,i=>`<i class="em" style="--x:${(14+i*24)%90}%;--d:${(i*.8).toFixed(1)}s;--r:${i%2?1:-1}"></i>`);
const FX={
 1:()=>`<i class="wv"></i><i class="wv b"></i>`+rep(5,i=>`<i class="bb" style="--x:${10+i*19}%;--d:${(i*.75).toFixed(2)}s;--s:${4+(i%3)*2}px"></i>`),
 2:()=>rep(8,i=>`<i class="pt" style="--x:${4+i*12}%;--d:${(i*.65).toFixed(2)}s;--r:${i%2?1:-1}"></i>`),
 3:()=>fl(9,0)+ember(3),
 4:()=>[[-2,22,-18,0],[102,40,20,.8],[30,-2,60,1.5],[68,102,-70,.3],[100,78,12,1.9]].map(([x,y,a,d])=>`<i class="bo" style="--x:${x}%;--y:${y}%;--a:${a}deg;--d:${d}s"></i>`).join(""),
 5:()=>fl(7,0)+ember(4)+`<i class="orb"></i>`};
const _kard=kard;
kard=function(c,i,x){
 const h=_kard.apply(this,arguments);
 try{
  if(!c||x=="res"||x=="lock"||typeof h!="string")return h;
  const s=starsOf(c.n);if(s<1)return h;
  const j=h.lastIndexOf("</div>");if(j<0)return h;
  const add=`<s class="stw st${s}"><s class="stf"></s><s class="stfx">${FX[s]()}</s></s>${s>=5?'<s class="stg"><i>✦</i><i>✦</i><i>✦</i><i>✦</i></s>':""}<var class="stv${s>=5?" s5":""}">${Array(s).fill("★").join("<br>")}</var>`;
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
