/* =====================================================================
   BATTLE PASS (Combat en ligne) — 50 niveaux, piste Gratuite + piste Premium
   · Bouton « Battle Pass » sous RANKED dans l'écran Combat en ligne (online.js → homeHTML → BP.open()).
   · Premium : 45 000 💚 · Skip de 10 niveaux : 50 000 💚.
   · 1 victoire PvP CLASSÉE = 1 niveau. Seul BP.onRankedWin() fait monter le niveau : il n'est appelé nulle part pour
     l'instant (Ranked pas encore disponible) et la Partie privée ne compte pas. À brancher dans online.js quand Ranked existe.
   · Sauvegarde : S.bp = {lv, pm, cf:{niveau:1}, cp:{niveau:1}} (clés de sauvegarde existantes inchangées).
   · RÉCOMPENSES : tout est dans RW() ci-dessous (provisoire : 💎 / 💚, à remplacer par les vraies récompenses).
   Chargé juste après online.js dans le manifeste.
   ===================================================================== */
(function(){
"use strict";
if(typeof S=="undefined"||typeof save!="function")return;

const MAXL=50,PER=5,PRICE=45000,SKIP_PRICE=50000,SKIP_LV=10;
const ART="assets/images/battlepass-arlecchino.jpg";
const nf=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g," ");

/* ---------- Récompenses (provisoires) ---------- */
function RW(l,pm){
 if(pm){const k=l%5==0?"em":"d";return k=="em"?{k:"em",n:2000+l*100}:{k:"d",n:400+l*30}}
 return l%5==0?{k:"d",n:800+l*20}:l%2?{k:"em",n:300+l*10}:{k:"d",n:150+l*8}}
const ICON={d:"💎",em:"💚"};

function st(){const b=S.bp=(S.bp&&typeof S.bp=="object")?S.bp:{};b.lv=Math.max(0,Math.min(MAXL,+b.lv||0));b.pm=b.pm?1:0;b.cf=b.cf||{};b.cp=b.cp||{};return b}
st();

const V={page:0,tab:"free",msg:""};
const tone2=(...a)=>{try{tone(...a)}catch(e){}};
const snd=k=>{try{sfx(k)}catch(e){}};

/* ---------- API publique ---------- */
function addLevels(n){const b=st();b.lv=Math.min(MAXL,b.lv+n);save();if(el())draw()}
function onRankedWin(){addLevels(1)}

/* ---------- Actions ---------- */
function give(r){S[r.k]=(+S[r.k]||0)+r.n}
function claim(track,l){
 const b=st(),pm=track=="p",bag=pm?b.cp:b.cf;
 if(l>b.lv||bag[l]||(pm&&!b.pm))return false;
 give(RW(l,pm));bag[l]=1;return true}
function claimOne(track,l){if(claim(track,l)){save();snd("coin");tone2(1250,0,.08,"triangle",.1);V.msg="";draw()}}
function claimAll(){let n=0;const b=st();for(let l=1;l<=b.lv;l++){if(claim("f",l))n++;if(claim("p",l))n++}
 if(n){save();tone2(1250,0,.08,"triangle",.1);tone2(1700,.07,.14,"triangle",.1)}V.msg=n?`${n} récompense${n>1?"s":""} récupérée${n>1?"s":""} !`:"Rien à récupérer pour l’instant.";draw()}
function buyPass(){
 const b=st();if(b.pm)return;
 if((+S.em||0)<PRICE){V.msg=`Il te faut ${nf(PRICE)} 💚 (tu as ${nf(+S.em||0)}).`;snd("no");draw();return}
 if(!confirm(`Acheter le Battle Pass Premium pour ${nf(PRICE)} 💚 ?`))return;
 S.em-=PRICE;b.pm=1;save();V.tab="prem";V.msg="Pass Premium débloqué !";tone2(1250,0,.08,"triangle",.1);draw()}
function skip(){
 const b=st();if(b.lv>=MAXL)return;
 if((+S.em||0)<SKIP_PRICE){V.msg=`Il te faut ${nf(SKIP_PRICE)} 💚 (tu as ${nf(+S.em||0)}).`;snd("no");draw();return}
 const n=Math.min(SKIP_LV,MAXL-b.lv);
 if(!confirm(`Payer ${nf(SKIP_PRICE)} 💚 pour passer ${n} niveau${n>1?"x":""} ?`))return;
 S.em-=SKIP_PRICE;b.lv+=n;save();V.page=Math.min(Math.ceil(MAXL/PER)-1,Math.floor((b.lv-1)/PER));V.msg=`+${n} niveaux !`;tone2(1250,0,.08,"triangle",.1);draw()}
function page(d){const m=Math.ceil(MAXL/PER)-1;V.page=Math.max(0,Math.min(m,V.page+d));draw()}
function tab(t){V.tab=t;V.msg="";draw()}

/* ---------- Rendu ---------- */
const el=()=>document.getElementById("bp");
function slot(l,pm){
 const b=st(),r=RW(l,pm),got=(pm?b.cp:b.cf)[l],ok=l<=b.lv&&(!pm||b.pm);
 const cls=`bp-s ${pm?"pm":"fr"}${got?" got":ok?" ok":""}${pm&&!b.pm?" lk":""}`;
 return `<button class="${cls}" ${ok&&!got?`onclick="BP.claim('${pm?"p":"f"}',${l})"`:"disabled"}>
  <i>${ICON[r.k]}</i><b>${nf(r.n)}</b><em>${got?"✓":pm&&!b.pm?"🔒":ok?"Récupérer":"Niv. "+l}</em></button>`}
function draw(){
 const e=el();if(!e)return;const b=st(),m=Math.ceil(MAXL/PER);
 const ls=[];for(let i=0;i<PER;i++){const l=V.page*PER+i+1;if(l<=MAXL)ls.push(l)}
 const pct=Math.round(b.lv/MAXL*100);
 const pend=[...Array(b.lv)].reduce((a,_,i)=>a+(!b.cf[i+1]?1:0)+(b.pm&&!b.cp[i+1]?1:0),0);
 e.querySelector(".bp-in").innerHTML=`
 <header class="bp-hd"><div class="bp-ti"><span class="bp-lg">✦</span><h2>Battle Pass</h2></div><button class="bp-x" onclick="BP.close()" aria-label="Fermer">✕</button></header>
 <div class="bp-bd">
  <aside class="bp-card"><div class="bp-fr"><img src="${ART}" alt="Arlecchino"></div>
   <div class="bp-lv"><b>Niveau ${b.lv}</b><small>/ ${MAXL}</small><div class="bp-bar"><div style="width:${pct}%"></div></div></div></aside>
  <main class="bp-mn">
   <div class="bp-tabs"><button class="${V.tab=="free"?"on":""}" onclick="BP.tab('free')">Gratuit</button><button class="${V.tab=="prem"?"on":""}" onclick="BP.tab('prem')">${b.pm?"":"🔒 "}Premium</button></div>
   ${V.tab=="prem"&&!b.pm?`<div class="bp-buy"><b>Pass Premium</b><small>Débloque la piste Premium (récompenses doubles, niveaux 1 à ${MAXL}, y compris ceux déjà atteints).</small><button class="bp-go" onclick="BP.buy()">Acheter · ${nf(PRICE)} 💚</button></div>`:""}
   <div class="bp-grid">
    <div class="bp-row pm"><div class="bp-bd2"><span>${b.pm?"✦":"🔒"}</span><small>Premium</small></div>${ls.map(l=>slot(l,1)).join("")}</div>
    <div class="bp-row fr"><div class="bp-bd2"><span>✦</span><small>Gratuit</small></div>${ls.map(l=>slot(l,0)).join("")}</div>
   </div>
   <div class="bp-nav"><button onclick="BP.page(-1)" ${V.page<=0?"disabled":""}>◀</button><span>Niveaux ${ls[0]}–${ls[ls.length-1]} · ${V.page+1}/${m}</span><button onclick="BP.page(1)" ${V.page>=m-1?"disabled":""}>▶</button></div>
   ${V.msg?`<div class="bp-msg">${V.msg}</div>`:""}
   <div class="bp-act"><button class="bp-go" ${pend?"":"disabled"} onclick="BP.claimAll()">Tout récupérer${pend?` (${pend})`:""}</button>
    <button class="bp-go alt" ${b.lv>=MAXL?"disabled":""} onclick="BP.skip()">+${SKIP_LV} niveaux · ${nf(SKIP_PRICE)} 💚</button></div>
   <p class="bp-hint">1 victoire en combat <b>classé</b> = 1 niveau. Les parties privées ne comptent pas. · 💚 ${nf(+S.em||0)}</p>
  </main></div>`}

/* ---------- Ouverture avec flammes rouge sombre ---------- */
function open(){
 if(el())return;
 const e=document.createElement("div");e.id="bp";
 const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 const fl=reduce?"":`<div class="bp-fire">${[...Array(14)].map((_,i)=>`<i style="left:${i*7.4-3}%;--d:${(i*.07).toFixed(2)}s;--h:${55+(i*37%40)}%"></i>`).join("")}</div>`;
 e.innerHTML=`${fl}<div class="bp-in"></div>`;
 document.body.appendChild(e);V.msg="";V.tab="free";
 const b=st();V.page=Math.max(0,Math.min(Math.ceil(MAXL/PER)-1,Math.floor((Math.max(1,b.lv)-1)/PER)));
 draw();snd("click");
 if(!reduce){e.classList.add("lit");tone2(110,0,1.1,"sawtooth",.05,40);try{noise(0,1,.12)}catch(_){}
  setTimeout(()=>e.classList.add("rv"),950);setTimeout(()=>{const f=e.querySelector(".bp-fire");if(f)f.remove()},1900)}
 else e.classList.add("rv")}
function close(){const e=el();if(e)e.remove()}

/* ---------- CSS ---------- */
const st2=document.createElement("style");st2.textContent=`
#bp{position:fixed;inset:0;z-index:9990;color:#f4e6ea;font-family:Georgia,"Times New Roman",serif;overflow:hidden;
 background:radial-gradient(ellipse at 75% 20%,#6a0f1f 0,#2b060e 45%,#0b0204 100%)}
#bp::before{content:"";position:absolute;inset:0;background:repeating-linear-gradient(45deg,transparent 0 38px,#ffffff06 38px 40px),radial-gradient(ellipse at 50% 120%,#c1121f55,transparent 60%);pointer-events:none}
#bp .bp-in{position:absolute;inset:0;overflow-y:auto;padding:14px 16px 22px;opacity:0;transition:opacity .7s}
#bp.rv .bp-in{opacity:1}
.bp-fire{position:absolute;inset:0;z-index:3;pointer-events:none;background:linear-gradient(#0000 30%,#3a050e 100%);animation:bpFade 1s .9s forwards}
.bp-fire i{position:absolute;bottom:-10%;width:12%;height:var(--h);border-radius:50% 50% 20% 20%/80% 80% 20% 20%;
 background:radial-gradient(ellipse at 50% 90%,#ff3b30 0,#a4081a 40%,#4a020c 75%,transparent 100%);filter:blur(10px);opacity:0;
 transform-origin:50% 100%;animation:bpFlame 1.4s var(--d) ease-out forwards}
@keyframes bpFlame{0%{opacity:0;transform:scaleY(.1)}35%{opacity:.95;transform:scaleY(1.15) translateY(-6%)}100%{opacity:.9;transform:scaleY(1.9) translateY(-30%)}}
@keyframes bpFade{to{opacity:0}}
.bp-hd{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}
.bp-ti{display:flex;align-items:center;gap:10px}.bp-lg{font-size:26px;color:#e8d5d9;text-shadow:0 0 10px #ff2d4d}
.bp-hd h2{margin:0;font-style:italic;font-weight:600;font-size:26px;letter-spacing:.02em;color:#ecdde0}
.bp-x{width:38px;height:38px;border-radius:10px;border:1px solid #ffffff44;background:#0006;color:#fff;font-size:18px}
.bp-bd{display:grid;grid-template-columns:minmax(120px,28%) 1fr;gap:16px;align-items:start}
.bp-card{display:flex;flex-direction:column;gap:10px}
.bp-fr{position:relative;aspect-ratio:3/4.2;border-radius:6px;padding:7px;background:linear-gradient(135deg,#ffffff55,#ffffff14);border:1px solid #ffffff77;box-shadow:0 0 22px #c1121f88,inset 0 0 18px #ffffff22;transform:perspective(700px) rotateY(10deg) rotateZ(-3deg)}
.bp-fr img{width:100%;height:100%;object-fit:cover;object-position:50% 20%;border-radius:3px;display:block}
.bp-lv{text-align:center}.bp-lv b{font-size:18px}.bp-lv small{opacity:.7;margin-left:4px}
.bp-bar{height:7px;margin-top:6px;border-radius:9px;background:#0007;border:1px solid #ffffff33;overflow:hidden}
.bp-bar div{height:100%;background:linear-gradient(90deg,#8d0f22,#ff3b4f)}
.bp-tabs{display:flex;gap:6px;margin-bottom:12px}
.bp-tabs button{padding:9px 22px;border:1px solid #c1121f;border-radius:4px;background:#1a0509;color:#cbb4ba;font:inherit;clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%)}
.bp-tabs button.on{background:linear-gradient(#a50d20,#6c0714);color:#fff;box-shadow:0 0 12px #ff2d4d77}
.bp-buy{display:flex;flex-direction:column;gap:6px;padding:12px;margin-bottom:12px;border:1px solid #c1121f99;border-radius:10px;background:#1b050a}
.bp-buy small{opacity:.8;font-size:12.5px}
.bp-grid{display:flex;flex-direction:column;gap:14px}
.bp-row{display:grid;grid-template-columns:70px repeat(5,minmax(0,1fr));gap:8px;align-items:center;padding-bottom:12px;border-bottom:2px solid;border-image:linear-gradient(90deg,var(--bc),transparent) 1}
.bp-row.pm{--bc:#ff2d4d}.bp-row.fr{--bc:#e8d5d9}
.bp-bd2{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:11px}.bp-bd2 span{font-size:30px;filter:drop-shadow(0 0 6px var(--bc))}
.bp-s{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;aspect-ratio:1;border-radius:4px;border:1.5px solid var(--bc);background:linear-gradient(#3a0a13,#12030614);color:#fff;font:inherit;padding:3px}
.bp-s i{font-style:normal;font-size:22px}.bp-s b{font-size:12.5px}.bp-s em{font-style:normal;font-size:10px;opacity:.8}
.bp-s.fr{background:linear-gradient(#2a2a2e,#0c0c0e)}
.bp-s.ok{box-shadow:0 0 14px var(--bc);animation:bpPulse 1.4s infinite}.bp-s.ok em{color:#ffd34a;opacity:1;font-weight:700}
.bp-s.got{opacity:.5}.bp-s.lk{filter:saturate(.4)}
@keyframes bpPulse{50%{box-shadow:0 0 22px var(--bc)}}
.bp-nav{display:flex;justify-content:center;align-items:center;gap:14px;margin:12px 0 6px;font-size:13px}
.bp-nav button{width:38px;height:34px;border-radius:8px;border:1px solid #c1121f;background:#1a0509;color:#fff}
.bp-nav button:disabled,.bp-go:disabled{opacity:.35}
.bp-act{display:flex;gap:8px;flex-wrap:wrap}
.bp-go{flex:1;min-width:150px;padding:11px;border-radius:8px;border:1px solid #ff4d63;background:linear-gradient(#b5122a,#6c0714);color:#fff;font:inherit;font-weight:700}
.bp-go.alt{background:linear-gradient(#2a2a2e,#111);border-color:#ffffff55}
.bp-msg{margin:6px 0;padding:8px;border-radius:8px;background:#0007;border:1px solid #c1121f;text-align:center;font-size:13px}
.bp-hint{font-size:11.5px;opacity:.7;margin:10px 0 0;text-align:center}
.ol-bp{display:flex;align-items:center;gap:12px;width:100%;margin:0 0 14px;padding:14px 16px;border-radius:18px;border:1px solid #ff4d63aa;color:#fff;text-align:left;cursor:pointer;
 background:linear-gradient(135deg,#6c0714,#1a0509 70%);box-shadow:0 6px 20px #c1121f55}
.ol-bp i{font-style:normal;font-size:30px}.ol-bp b{display:block;font-size:16px}.ol-bp small{opacity:.8;font-size:12px}
@media(max-width:640px){.bp-bd{grid-template-columns:1fr}.bp-card{flex-direction:row;align-items:center}.bp-fr{width:90px;flex:none;transform:none}.bp-lv{flex:1}
 .bp-row{grid-template-columns:48px repeat(5,minmax(0,1fr));gap:5px}.bp-s i{font-size:17px}.bp-s b{font-size:10.5px}.bp-s em{font-size:8.5px}}
`;
document.head.appendChild(st2);

window.BP={open,close,claim:claimOne,claimAll,buy:buyPass,skip,page,tab,addLevels,onRankedWin,
 get state(){return st()}};
})();
