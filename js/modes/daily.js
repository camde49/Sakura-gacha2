/* =====================================================================
   daily.js — Récompense quotidienne (reset chaque jour à 12 h, heure locale)
   · 7 premières connexions : bonus de bienvenue · ensuite : cycle de 7 récompenses qui se répète
   · une récompense par « jour » (12 h → 12 h) ; si tu rates un jour, la série continue là où elle s'était arrêtée
   · état : S.dr = {n: nombre de récompenses déjà réclamées, last: identifiant du dernier jour réclamé}
   Menu refait : en-tête illustré, barre de progression, cartes de jours (à venir / à réclamer / réclamé),
   récompense du jour mise en avant, bouton doré animé et pluie d'étincelles à la réclamation.
   La logique (récompenses, reset de 12 h, sauvegarde) n'a pas changé : modifie WEL / CYC pour changer les gains.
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
/* éléments d'une récompense : icône + libellé court (pour les cartes de jours) */
const parts=r=>r.card?[{i:"🃏",t:"Carte "+r.card}]:r.shiny?[{i:"✨",t:r.shiny.join(" / ")+" shiny"}]:[r.d?{i:"💎",t:r.d}:null,r.e?{i:"💚",t:r.e}:null].filter(Boolean);
const dur=ms=>{const m=Math.max(0,Math.floor(ms/6e4));return Math.floor(m/60)+" h "+String(m%60).padStart(2,"0")};
let MSG="",BURST=0;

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
 BURST=1;drOpen()};

/* pluie d'étincelles / confettis dorés et roses au centre du menu */
function burst(o){
 const b=o.querySelector(".drb");if(!b||!b.animate)return;
 const R=b.getBoundingClientRect(),cx=R.left+R.width/2,cy=R.top+Math.min(R.height*.55,300),C=["#ffcf4a","#ff6fa8","#ffffff","#7be0ff","#b78cff","#6dffb4"];
 for(let i=0;i<34;i++){
  const e=document.createElement("i");e.className="drcf";const s=6+Math.random()*7,a=Math.random()*Math.PI*2,v=90+Math.random()*190;
  e.style.cssText=`left:${cx}px;top:${cy}px;width:${s}px;height:${s*(Math.random()<.5?1:.45)}px;background:${C[i%C.length]};border-radius:${Math.random()<.4?"50%":"2px"}`;
  o.appendChild(e);
  e.animate([{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${Math.cos(a)*v}px,${Math.sin(a)*v-80}px) rotate(${Math.random()*540-270}deg)`,opacity:1,offset:.55},{transform:`translate(${Math.cos(a)*v*1.25}px,${Math.sin(a)*v+150}px) rotate(${Math.random()*720-360}deg)`,opacity:0}],{duration:900+Math.random()*700,easing:"cubic-bezier(.2,.7,.4,1)",fill:"forwards"}).onfinish=()=>e.remove()}}

window.drOpen=function(){
 const d=dr(),n=d.n,ok=can(),
  idx=ok?n:Math.max(0,n-1),                      /* jour affiché : celui à réclamer, ou celui qui vient d'être réclamé */
  wel=idx<7,cur=wel?idx:(idx-7)%7,L=wel?WEL:CYC,
  doneN=cur+(ok?0:1),pct=Math.round(doneN/7*100);
 let o=document.getElementById("drov");if(!o){o=document.createElement("div");o.id="drov";document.body.appendChild(o)}
 const icons=(r,big)=>`<div class="dri${big?" big":""}">${parts(r).map(p=>`<span class="dre">${p.i}</span>`).join("")}</div>`;
 const cell=(r,i)=>{const done=i<cur||(i==cur&&!ok),now=i==cur&&ok,p=parts(r);
  return `<div class="drc${done?" done":""}${now?" now":""}${i==6?" last":""}">
   <small>Jour ${i+1}</small>
   <div class="dri">${p.map(x=>`<span class="dre">${x.i}</span>`).join("")}</div>
   <span class="drv">${p.map(x=>x.t).join(" · ")}</span>
   ${done?"<b>✓</b>":""}${now?"<em>À réclamer</em>":""}${i==6&&!done&&!now?"<em class=\"bn\">Bonus</em>":""}</div>`};
 const today=ok?`<div class="drt"><small>Récompense du jour</small>${icons(rew(n),1)}<b>${txt(rew(n)).replace(/ aléatoire| \(50\/50\)/g,"")}</b></div>`:"";
 o.innerHTML=`<div class="drb"><button class="drx" onclick="drClose()" aria-label="Fermer">✕</button>
  <div class="drh"><div class="drhi">🎁</div><h3>${wel?"Bonus de bienvenue":"Récompense quotidienne"}</h3>
   <p class="drs">${wel?"7 jours de bonus pour bien démarrer":"Un cycle de 7 jours qui se répète"} · reset chaque jour à 12 h</p></div>
  <div class="drp"><div class="drpb"><i style="width:${pct}%"></i></div><small>Jour ${cur+1} / 7 · ${n} récompense${n>1?"s":""} réclamée${n>1?"s":""}</small></div>
  <div class="drg">${L.map(cell).join("")}</div>
  ${today}
  ${MSG?`<p class="drm">🎉 ${MSG}</p>`:""}
  ${ok?`<button class="drcl" onclick="drClaim()"><span>🎁 Réclamer</span></button>`:`<div class="drw">✅ Récompense du jour réclamée<small>Prochaine dans <b>${dur(nextReset()-Date.now())}</b></small></div>`}</div>`;
 o.className="drov";
 o.onclick=e=>{if(e.target===o)drClose()};
 if(BURST){BURST=0;setTimeout(()=>{try{burst(o)}catch(e){}},60)}
};
window.drClose=function(){const o=document.getElementById("drov");if(o)o.remove();MSG="";try{render()}catch(e){}};

const st=document.createElement("style");st.id="drcss";st.textContent=`
.drov{position:fixed;inset:0;z-index:9000;display:flex;align-items:center;justify-content:center;padding:14px;background:radial-gradient(circle at 50% 28%,rgba(130,70,210,.5),rgba(10,5,26,.86));backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px);animation:drFade .25s both}
.drb{position:relative;width:100%;max-width:440px;max-height:94vh;overflow:auto;border-radius:22px;padding:0 14px 16px;background:linear-gradient(180deg,var(--cd,#2a1b4a),var(--pn,#1c1233));color:var(--tx,#fff);border:2px solid rgba(255,207,74,.55);box-shadow:0 14px 50px rgba(0,0,0,.6),0 0 34px -6px rgba(255,111,168,.55),inset 0 0 40px rgba(255,255,255,.04);animation:drPop .45s cubic-bezier(.2,1.25,.4,1) both}
.drx{position:absolute;top:10px;right:10px;z-index:3;width:30px;height:30px;border:0;border-radius:50%;background:rgba(0,0,0,.28);color:#fff;font-size:14px;cursor:pointer;line-height:30px;padding:0}
.drh{position:relative;margin:0 -14px 12px;padding:20px 14px 14px;text-align:center;overflow:hidden;background:linear-gradient(135deg,rgba(255,111,168,.4),rgba(255,207,74,.3));border-bottom:1px solid rgba(255,255,255,.14)}
.drh::before,.drh::after{content:"✦";position:absolute;color:#fff;opacity:.8;animation:drTw 2.2s ease-in-out infinite}
.drh::before{left:16%;top:16px;font-size:14px}.drh::after{right:18%;top:30px;font-size:10px;animation-delay:1s}
.drhi{display:inline-block;font-size:44px;line-height:1;animation:drFloat 2.4s ease-in-out infinite;filter:drop-shadow(0 4px 10px rgba(255,111,168,.75))}
.drh h3{margin:6px 0 2px;font-size:19px;letter-spacing:.02em;text-shadow:0 2px 8px rgba(0,0,0,.35)}
.drs{margin:0;font-size:12px;opacity:.9}
.drp{margin:0 2px 10px}
.drpb{height:9px;border-radius:6px;background:rgba(0,0,0,.3);overflow:hidden;border:1px solid rgba(255,255,255,.14)}
.drpb i{display:block;height:100%;border-radius:6px;background:linear-gradient(90deg,#ff6fa8,#ffcf4a);box-shadow:0 0 10px #ffcf4a;transition:width .5s}
.drp small{display:block;text-align:center;font-size:11px;opacity:.85;margin-top:4px}
.drg{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin:0 0 12px}
.drc{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:96px;padding:9px 4px;border-radius:14px;text-align:center;background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.03));border:2px solid rgba(255,255,255,.13)}
.drc small{font-size:10px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;opacity:.7}
.dri{display:flex;flex-wrap:wrap;justify-content:center;gap:2px;font-size:25px;line-height:1}
.dri.big{font-size:44px;gap:8px}
.drv{font-weight:800;font-size:12px;line-height:1.15}
.drc.last{grid-column:span 2;background:linear-gradient(135deg,rgba(255,207,74,.28),rgba(255,111,168,.2));border-color:rgba(255,207,74,.7)}
.drc.done{opacity:.6;border-color:rgba(47,191,107,.55)}
.drc.done .dre{filter:grayscale(.5)}
.drc b{position:absolute;top:-7px;right:-7px;width:21px;height:21px;border-radius:50%;background:#2fbf6b;color:#fff;font-size:12px;line-height:21px;box-shadow:0 2px 6px rgba(0,0,0,.4)}
.drc em{position:absolute;bottom:-8px;left:50%;transform:translateX(-50%);white-space:nowrap;font-style:normal;font-size:9.5px;font-weight:900;letter-spacing:.05em;text-transform:uppercase;padding:2px 8px;border-radius:9px;background:linear-gradient(135deg,#ffcf4a,#ff9a2f);color:#2a1b4a;box-shadow:0 2px 6px rgba(0,0,0,.4)}
.drc em.bn{background:linear-gradient(135deg,#ff6fa8,#b78cff);color:#fff}
.drc.now{border-color:#ffcf4a;background:linear-gradient(180deg,rgba(255,207,74,.28),rgba(255,111,168,.16));animation:drGlow 1.6s ease-in-out infinite}
.drc.now .dre{display:inline-block;animation:drFloat 1.6s ease-in-out infinite}
.drt{text-align:center;padding:12px 10px;margin:4px 0 12px;border-radius:16px;background:radial-gradient(circle at 50% 0,rgba(255,207,74,.3),rgba(255,111,168,.12) 70%);border:1px solid rgba(255,207,74,.45)}
.drt small{display:block;font-size:10.5px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;opacity:.8}
.drt .dre{display:inline-block;animation:drFloat 2s ease-in-out infinite;filter:drop-shadow(0 4px 10px rgba(255,207,74,.7))}
.drt b{display:block;margin-top:4px;font-size:15px}
.drm{text-align:center;font-weight:800;color:#6dffb4;margin:0 0 10px;animation:drPop .4s both}
.drcl{position:relative;display:block;width:100%;overflow:hidden;padding:14px;border:0;border-radius:15px;cursor:pointer;font-size:17px;font-weight:900;letter-spacing:.03em;color:#2a1b4a;background:linear-gradient(135deg,#ffe27a,#ffb02f);box-shadow:0 5px 0 #c27a12,0 10px 22px rgba(255,170,40,.45);animation:drBtn 1.4s ease-in-out infinite}
.drcl::after{content:"";position:absolute;top:0;left:-60%;width:40%;height:100%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.75),transparent);transform:skewX(-20deg);animation:drShine 2.2s ease-in-out infinite}
.drcl:active{transform:translateY(3px);box-shadow:0 2px 0 #c27a12}
.drw{text-align:center;padding:10px;border-radius:14px;background:rgba(47,191,107,.14);border:1px solid rgba(47,191,107,.5);font-weight:800}
.drw small{display:block;font-weight:600;font-size:12px;opacity:.9;margin-top:3px}
.drcf{position:fixed;z-index:9100;pointer-events:none}
.drbtn{position:relative}
.drbtn.dot{animation:drWig 2.4s ease-in-out infinite}
.drbtn.dot::after{content:"";position:absolute;top:0;right:0;width:9px;height:9px;border-radius:50%;background:#ff3b3b;box-shadow:0 0 8px #ff3b3b;animation:drPing 1.4s ease-out infinite}
@keyframes drFade{from{opacity:0}to{opacity:1}}
@keyframes drPop{from{opacity:0;transform:scale(.8) translateY(16px)}to{opacity:1;transform:none}}
@keyframes drFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-5px)}}
@keyframes drTw{0%,100%{opacity:.2;transform:scale(.7)}50%{opacity:1;transform:scale(1.25)}}
@keyframes drGlow{0%,100%{box-shadow:0 0 8px 0 rgba(255,207,74,.55)}50%{box-shadow:0 0 22px 3px rgba(255,207,74,.95)}}
@keyframes drBtn{0%,100%{transform:scale(1)}50%{transform:scale(1.02)}}
@keyframes drShine{0%{left:-60%}55%,100%{left:130%}}
@keyframes drWig{0%,86%,100%{transform:rotate(0)}90%{transform:rotate(-12deg)}94%{transform:rotate(10deg)}98%{transform:rotate(-6deg)}}
@keyframes drPing{0%{box-shadow:0 0 0 0 rgba(255,59,59,.8)}100%{box-shadow:0 0 0 9px rgba(255,59,59,0)}}
@media (prefers-reduced-motion:reduce){.drov *,.drb,.drbtn{animation:none!important}}
`;
if(!document.getElementById("drcss"))document.head.appendChild(st);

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
