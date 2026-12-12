/* =====================================================================
   daily.js — Récompense quotidienne (reset chaque jour à 12 h, heure locale)
   · 7 premières connexions : bonus de bienvenue · ensuite : cycle de 7 récompenses qui se répète
   · une récompense par « jour » (12 h → 12 h) ; si tu rates un jour, la série continue là où elle s'était arrêtée
   · état : S.dr = {n: nombre de récompenses déjà réclamées, last: identifiant du dernier jour réclamé}
   ===================================================================== */
(function(){
const WEL=[{d:500},{d:500},{card:"SSR"},{e:200},{e:300},{d:900},{shiny:["UR","SSR"]}];
const CYC=[{d:100},{e:50},{d:100},{e:50},{d:200},{e:100},{d:150,e:100}];
const pid=()=>{const t=new Date(Date.now()-12*36e5);return t.getFullYear()*10000+(t.getMonth()+1)*100+t.getDate()};
const nextReset=()=>{const d=new Date();d.setHours(12,0,0,0);if(d<=new Date())d.setDate(d.getDate()+1);return d.getTime()};
const dr=()=>{if(!S.dr||typeof S.dr!="object")S.dr={n:0,last:0};return S.dr};
const can=()=>dr().last!==pid();
const rew=n=>n<7?WEL[n]:CYC[(n-7)%7];
const txt=r=>r.card?"🃏 1 carte "+r.card+" aléatoire":r.shiny?"✨ 1 carte "+r.shiny.join(" ou ")+" shiny (50/50)":[r.d?"💎 "+r.d:"",r.e?"💚 "+r.e:""].filter(Boolean).join(" + ");
const dur=ms=>{const m=Math.max(0,Math.floor(ms/6e4));return Math.floor(m/60)+" h "+String(m%60).padStart(2,"0")};
let MSG="";

function grant(r){
 let out=txt(r);
 if(r.d)S.d=(S.d||0)+r.d;
 if(r.e)S.em=(S.em||0)+r.e;
 if(r.card||r.shiny){
  const rar=r.card||r.shiny[Math.random()*r.shiny.length|0],l=POOL.filter(c=>c.r==rar&&c.n!="Spiegel"),c=l[Math.random()*l.length|0];
  if(c){S.col[c.n]=(S.col[c.n]||0)+1;if(r.shiny)S.sh[c.n]=(S.sh[c.n]||0)+1;out=(r.shiny?"✨ ":"🃏 ")+c.e+" "+c.n+" ("+c.r+(r.shiny?" shiny":"")+")"}}
 return out}

window.drClaim=function(){
 if(!can())return;const d=dr(),r=rew(d.n);
 MSG="Reçu : "+grant(r);d.n++;d.last=pid();save();try{coin()}catch(e){}
 drOpen()};

window.drOpen=function(){
 const d=dr(),n=d.n,ok=can(),wel=n<7,base=wel?0:7+Math.floor((n-7)/7)*7,cur=wel?n:(n-7)%7,L=wel?WEL:CYC;
 let o=document.getElementById("drov");if(!o){o=document.createElement("div");o.id="drov";document.body.appendChild(o)}
 const cell=(r,i)=>{const done=wel?i<n:i<cur||(i==cur&&!ok),now=i==cur&&ok;
  return `<div class="drc${done?" done":""}${now?" now":""}${i==6?" last":""}"><small>Jour ${i+1}</small><span>${txt(r).replace(/ aléatoire| \(50\/50\)/g,"")}</span>${done?"<b>✓</b>":""}</div>`};
 o.innerHTML=`<div class="drb"><button class="drx" onclick="drClose()">✕</button>
  <h3>🎁 ${wel?"Bonus de bienvenue":"Récompense quotidienne"}</h3>
  <p class="hint">${wel?"7 jours de bonus pour bien démarrer":"Un cycle de 7 jours qui se répète"} · reset chaque jour à 12 h</p>
  <div class="drg">${L.map(cell).join("")}</div>
  ${MSG?`<p class="drm">${MSG}</p>`:""}
  ${ok?`<button class="shb drg1" onclick="drClaim()">Réclamer · ${txt(rew(n))}</button>`:`<p class="hint" style="text-align:center">✅ Récompense du jour réclamée · prochaine dans <b>${dur(nextReset()-Date.now())}</b></p>`}</div>`;
 o.className="drov";
 o.onclick=e=>{if(e.target===o)drClose()};
};
window.drClose=function(){const o=document.getElementById("drov");if(o)o.remove();MSG="";try{render()}catch(e){}};

const st=document.createElement("style");st.textContent=`
.drov{position:fixed;inset:0;z-index:9000;background:rgba(20,10,40,.6);display:flex;align-items:center;justify-content:center;padding:14px}
.drb{position:relative;background:#fff;color:#2a1b4a;border-radius:20px;padding:16px 14px;max-width:420px;width:100%;max-height:92vh;overflow:auto;box-shadow:0 10px 40px rgba(0,0,0,.4)}
.drb h3{margin:0 0 4px;text-align:center}.drx{position:absolute;top:8px;right:8px;border:0;background:none;font-size:20px;cursor:pointer}
.drg{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin:10px 0}
.drc{position:relative;border-radius:12px;padding:8px 4px;text-align:center;background:rgba(150,150,180,.15);border:2px solid transparent;font-size:12px;display:flex;flex-direction:column;gap:4px;min-height:74px;justify-content:center}
.drc small{opacity:.7}.drc span{font-weight:700}
.drc.last{grid-column:span 2}
.drc.done{opacity:.55}.drc.done b{position:absolute;top:2px;right:6px;color:#2a9d4f}
.drc.now{border-color:#ff6fa8;box-shadow:0 0 14px #ff6fa8;background:rgba(255,111,168,.18)}
.drm{text-align:center;font-weight:700;color:#2a9d4f}
.drg1{width:100%;padding:10px}
.drbtn{position:relative}.drbtn.dot::after{content:"";position:absolute;top:0;right:0;width:9px;height:9px;border-radius:50%;background:#ff3b3b}
`;document.head.appendChild(st);

let auto=false;
const oh=window.hdr||(typeof hdr=="function"?hdr:null);
if(oh){const nh=function(){let h=oh.apply(this,arguments);
 try{h=h.replace('<button onclick="bk()">','<button class="drbtn'+(can()?" dot":"")+'" onclick="drOpen()">🎁</button> <button onclick="bk()">');
  if(!auto&&can()&&!document.getElementById("drov")){auto=true;setTimeout(()=>{try{if(can())drOpen()}catch(e){}},600)}}catch(e){console.error("[daily]",e)}
 return h};
 try{hdr=nh}catch(e){window.hdr=nh}}
/* si le jeu est déjà affiché sans le bouton 🎁 (module chargé après le premier rendu), on réaffiche une fois */
const w=setInterval(()=>{try{if(document.querySelector(".top")){clearInterval(w);if(!document.querySelector(".drbtn"))render()}}catch(e){clearInterval(w)}},400);
setInterval(()=>{try{const o=document.getElementById("drov");if(o&&!can()&&!MSG)drOpen()}catch(e){}},60000);
})();
