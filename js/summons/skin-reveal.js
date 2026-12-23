/* =====================================================================
   RÉVÉLATION DE SKIN — animation propre au booster « Skins saison 1 ».
   Ouverture du booster → fondu noir → attente → couleur de la rareté → carte de base
   au centre → elle brille → elle se transforme en skin obtenu.
   En invocation x10, seule la meilleure carte est jouée, puis la grille s'affiche.
   À charger après js/items/skins-s1.js (voir js/loader-manifest.js).
   ===================================================================== */
(function(){
"use strict";
if(typeof render!="function"||typeof kard!="function"||!window.SKINS_S1)return;

const css=document.createElement("style");css.textContent=`
#ov.skx .grid{grid-template-columns:repeat(5,minmax(0,1fr))}
#ov.skx .grid .k{min-width:0}
#ov.skx .grid .k span{font-size:8px;line-height:1.15;overflow-wrap:anywhere;hyphens:auto;max-width:100%}
#ov.skx .grid .k>small{text-shadow:0 0 3px #000,0 0 3px #000}
#ov.skr-on>.grid,#ov.skr-on>.bt{display:none!important}
.skr{position:fixed;inset:0;z-index:5;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:#000;overflow:hidden;animation:skrFade .6s ease-in both}
.skr-bg{position:absolute;inset:0;opacity:0;transition:opacity .9s;background:radial-gradient(circle at 50% 45%,var(--rc) 0,color-mix(in srgb,var(--rc) 45%,#000) 38%,#05020c 80%)}
.skr-rays{position:absolute;left:50%;top:45%;width:200vmax;height:200vmax;translate:-50% -50%;opacity:0;transition:opacity .8s;background:repeating-conic-gradient(#ffffff30 0 5deg,transparent 5deg 18deg);mask-image:radial-gradient(circle,#000,transparent 50%);-webkit-mask-image:radial-gradient(circle,#000,transparent 50%);animation:skrSpin 16s linear infinite}
.skr.color .skr-bg{opacity:1}.skr.done .skr-rays{opacity:1}
.skr-card{position:relative;width:min(58vw,240px);opacity:0;scale:.6}
.skr.card .skr-card{opacity:1;scale:1;transition:opacity .5s,scale .6s cubic-bezier(.2,1.4,.4,1)}
#ov .skr-card .k{width:100%;aspect-ratio:3/4;box-sizing:border-box;font-size:15px;animation:none;box-shadow:0 0 24px 4px var(--rc)}
.skr.shine .skr-card{animation:skrCharge 1.6s ease-in forwards}
.skr-card::after{content:"";position:absolute;inset:0;border-radius:10px;background:#fff;opacity:0;pointer-events:none;z-index:3}
.skr.shine .skr-card::after{animation:skrWhite 1.6s ease-in forwards}
.skr.done .skr-card{animation:skrPop .7s cubic-bezier(.2,1.4,.4,1)}
.skr.done .skr-card::after{animation:skrOut .8s ease-out forwards}
.skr-txt{position:relative;text-align:center;min-height:62px;opacity:0;transition:opacity .4s .25s;text-shadow:0 2px 8px #000}
.skr-txt b{display:block;font-size:22px}.skr-txt small{display:block;font-size:13px;font-weight:800;letter-spacing:.15em}
.skr.done .skr-txt{opacity:1}
.skr-go{position:relative;visibility:hidden;min-width:180px}.skr.done .skr-go{visibility:visible}
#ov>.skip{z-index:6}
@keyframes skrFade{from{opacity:0}}
@keyframes skrSpin{to{rotate:360deg}}
@keyframes skrCharge{0%{translate:0}30%{translate:-2px 1px}45%{translate:3px -1px}60%{translate:-4px 2px}72%{translate:5px -2px}84%{translate:-6px 2px}100%{translate:0;scale:1.14;filter:brightness(2.2) drop-shadow(0 0 40px #fff)}}
@keyframes skrWhite{35%{opacity:.1}100%{opacity:1}}
@keyframes skrPop{from{scale:1.14}60%{scale:1.08}to{scale:1}}
@keyframes skrOut{from{opacity:1}to{opacity:0}}
@media (prefers-reduced-motion:reduce){.skr-rays,.skr.shine .skr-card,.skr.done .skr-card{animation:none}}`;
document.head.appendChild(css);

const ORD=["N","R","SR","SSR","UR","LR","SEC"];
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const snd=f=>{try{f()}catch(e){}};

/* carte du personnage avec son illustration d'origine (sans skin équipé) */
function baseHTML(skin){
 const d=SKINS.find(k=>k.id==skin.sk),p=d&&POOL.find(c=>c.n==d.c);
 if(!p)return kard(skin,0,"");
 const t=document.createElement("div");t.innerHTML=kard({...p,sh:false},0,"");
 const art=t.querySelector("i.ca"),a=ART[p.n];
 if(art&&a)art.className="ca "+a.n;
 return t.innerHTML}

async function play(ov,res){
 const best=res.reduce((m,c)=>{const x=ORD.indexOf(c.r)-ORD.indexOf(m.r);return x>0||(x==0&&c.nw&&!m.nw)?c:m},res[0]);
 const o=document.createElement("div");o.className="skr";o.style.setProperty("--rc",R[best.r].p||R[best.r].c);
 const d=SKINS.find(k=>k.id==best.sk);
 o.innerHTML=`<div class="skr-bg"></div><div class="skr-rays"></div><div class="skr-card">${baseHTML(best)}</div>
  <div class="skr-txt"><small>${best.r} · ${best.nw?"NOUVEAU SKIN":"DOUBLON"}</small><b>${d?d.name:best.n}</b><span>${d?d.c:""}</span></div>
  <button class="skr-go">${res.length>1?"Voir mes cartes":"Continuer"}</button>`;
 const alive=()=>ov.isConnected&&o.isConnected;
 o.querySelector(".skr-go").onclick=()=>{snd(()=>sfx("click"));
  if(res.length>1){o.remove();ov.classList.remove("skr-on");ov.classList.add("rv")}else render()};
 ov.appendChild(o);                                                    /* 1) fondu noir */
 await wait(1300);if(!alive())return;                                  /* 2) temps d'attente */
 o.classList.add("color");snd(()=>tone(110,0,1.4,"sine",.12,330));     /* 3) couleur de la rareté */
 await wait(800);if(!alive())return;
 o.classList.add("card");snd(()=>tone(440,0,.35,"triangle",.1,880));   /* 4) carte de base */
 await wait(1300);if(!alive())return;
 o.classList.add("shine");                                             /* 5) elle brille */
 snd(()=>{tone(220,0,1.6,"sawtooth",.05,1760);for(let i=0;i<9;i++)tone(900+i*190,i*.16,.2,"sine",.05)});
 await wait(1600);if(!alive())return;
 o.querySelector(".skr-card").innerHTML=kard(best,0,"");               /* 6) transformation */
 o.classList.remove("shine");o.classList.add("done");
 snd(()=>{noise(0,.5,.22);[523,659,784,1047,1319].forEach((f,i)=>tone(f,i*.08,1.2,"triangle",.08))});
 const sk=ov.querySelector(":scope > .skip");if(sk)sk.remove()}

const prev=render;
render=function(res,fake){
 const mine=!SKIP&&TAB=="gacha"&&res&&res.length&&res.every(c=>c.sk);
 const r=prev.call(this,res,mine?false:fake);                          /* pas de faux-semblant sur les skins */
 if(res&&res.length&&res.every(c=>c.sk)){                             /* grille des skins (animation jouée OU passée) */
  const o=document.getElementById("ov");if(o)o.classList.add("skx");
  if(o&&res.length>1)o.querySelectorAll(":scope > .grid .k").forEach((k,i)=>{   /* grille de 10 : miniatures fixes et légères (≤ 20 Ko) */
   const a=res[i]&&ART[res[i].n],v=k.querySelector("i.ca");if(!a||!v)return;
   const src="assets/images/th/"+a.n+".webp";new Image().src=src;                /* chargées dès le début de l’ouverture */
   v.style.backgroundImage=`url(${src})`;k.style.animationDelay=(i*.04)+"s"})}
 if(mine)try{
  const ov=document.getElementById("ov");if(!ov)return r;
  ov.classList.add("skr-on");
  ov.querySelectorAll(":scope > .spot").forEach(e=>e.remove());
  const sk=ov.querySelector(":scope > .skip");if(sk)sk.style.setProperty("--k","60s");
  setTimeout(()=>{if(ov.isConnected)play(ov,res).catch(e=>{console.error("[skins] révélation",e);ov.classList.remove("skr-on")})},3000);   /* après l'ouverture du booster */
 }catch(e){console.error("[skins] révélation",e)}
 return r};
})();
