/* =====================================================================
   BATTLE PASS (Combat en ligne) — 50 niveaux, piste Gratuite + piste Premium
   · Bouton « Battle Pass » sous RANKED (online.js → homeHTML → BP.open()).
   · Décor : assets/images/battlepass-bg.webp (design fourni, 1672×941). Une « scène » de 1672×941 px est mise à l'échelle
     de l'écran (en portrait elle pivote de 90°) et les éléments interactifs sont posés aux coordonnées exactes du design.
   · Illustration d'Arlecchino : assets/images/battlepass-arlecchino.webp, déformée en perspective dans l'emplacement de carte (QUAD).
   · Musique : assets/music/battlepass.mp3, jouée tant que le menu est ouvert (window.SG_BPMUSIC lu par js/ui/music.js).
   · TOUT CE QUI TOUCHE AUX RÉCOMPENSES EST CÔTÉ SUPABASE (table sg_battlepass, aucune policy : accès uniquement par
     les fonctions SQL bp_get / bp_buy / bp_claim / bp_claim_all). Niveau, Premium, récompenses déjà récupérées ET montants
     des récompenses (fonction SQL bp_reward) sont donc identiques sur tous les appareils d'un même compte : impossible
     de récupérer deux fois la même récompense en changeant d'appareil. Rien n'est stocké dans la sauvegarde locale.
   · Niveaux : +1 par victoire PvP CLASSÉE. Fonction SQL bp_add_level(uid, n) réservée au serveur (non appelable par le
     client) à brancher sur la future logique Ranked. Les parties privées ne comptent pas.
   · Prix : Premium 45 000 💚 · Premium + 10 niveaux 50 000 💚 (le débit des 💚 se fait dans la sauvegarde du jeu après
     validation serveur ; le serveur garantit un seul achat par compte).
   ===================================================================== */
(function(){
"use strict";
if(typeof S=="undefined"||typeof save!="function")return;

const W=1672,H=941,MAXL=50,PER=5,PRICE=45000,PRICE_B=50000,BONUS=10;
const ART="assets/images/battlepass-arlecchino.webp",BG="assets/images/battlepass-bg.webp";
const XS=[652,858,1062,1267,1472],SW=108,PY=469,PH=112,FY=651,FH=109;
const QUAD=[[30,188],[330,310],[422,820],[108,732]];           /* coins (HG, HD, BD, BG) de l'emplacement de carte dans le design */
const nf=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g," ");
const snd=k=>{try{sfx(k)}catch(e){}};
const tn=(...a)=>{try{tone(...a)}catch(e){}};
const ns=(...a)=>{try{noise(...a)}catch(e){}};
const arp=(l,step,d,ty,v,t0)=>l.forEach((f,i)=>tn(f,(t0||0)+i*step,d,ty,v));
const FX={
 reveal:()=>{arp([392,523,659,784],.07,.5,"triangle",.07);ns(0,.35,.08)},
 close:()=>{tn(620,0,.16,"triangle",.08,220);ns(0,.08,.05)},
 page:d=>{ns(0,.07,.14);tn(d>0?520:760,0,.1,"triangle",.07,d>0?820:470)},
 free:()=>{tn(880,0,.09,"triangle",.09);tn(1320,.06,.14,"triangle",.07)},
 prem:()=>{arp([988,1319,1760],.05,.2,"sine",.07);ns(0,.2,.05)},
 open:()=>{tn(220,0,.35,"sawtooth",.05,660);arp([784,1047],.1,.3,"triangle",.07,.12)},
 claim:()=>{ns(0,.06,.1);arp([988,1319,1976],.06,.22,"triangle",.09)},
 all:()=>{arp([784,988,1175,1568,1976,2349],.055,.25,"triangle",.08);ns(.3,.3,.08)},
 buy:()=>{tn(80,0,1,"sawtooth",.1,160);ns(0,.5,.18);arp([523,659,784,1047,1319],.09,.55,"triangle",.1,.1)},
 level:()=>arp([523,784,1047],.08,.25,"square",.05)};

const V={page:0,st:null,busy:false,msg:"",err:"",modal:false,loading:true};
const el=()=>document.getElementById("bp");

/* ---------- Icônes (SVG, sans emoji) ---------- */
const IC={
 d:`<svg viewBox="0 0 48 48"><defs><linearGradient id="bpg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#e8a0b0"/></linearGradient></defs><path d="M24 4 41 17 24 44 7 17Z" fill="url(#bpg1)" stroke="#fff" stroke-width="1.3"/><path d="M7 17h34M24 4 17 17l7 27 7-27Z" fill="none" stroke="#b3223d" stroke-width="1.3" stroke-linejoin="round"/></svg>`,
 em:`<svg viewBox="0 0 48 48"><defs><linearGradient id="bpg2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9dffc4"/><stop offset="1" stop-color="#119a58"/></linearGradient></defs><path d="M15 5h18l10 10v18L33 43H15L5 33V15Z" fill="url(#bpg2)" stroke="#d8ffe8" stroke-width="1.3"/><path d="M15 5l6 10h6l6-10M5 15h16M43 15H27M5 33h16M43 33H27M21 15v18M27 15v18M15 43l6-10h6l6 10" fill="none" stroke="#0c6e3e" stroke-width="1.1" stroke-linejoin="round"/></svg>`,
 lock:`<svg viewBox="0 0 24 24"><rect x="5" y="10.5" width="14" height="10" rx="2" fill="currentColor"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>`,
 ok:`<svg viewBox="0 0 24 24"><path d="M4 12.5 10 18 20 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
 star:`<svg viewBox="0 0 48 48"><path d="M24 3 28 20 45 24 28 28 24 45 20 28 3 24 20 20Z" fill="#f0e4e6" stroke="#fff" stroke-width="1.2"/></svg>`,
 chev:d=>`<svg viewBox="0 0 24 24"><path d="${d?"M9 5l7 7-7 7":"M15 5l-7 7 7 7"}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`};

/* ---------- Serveur (Supabase) ---------- */
async function rpc(fn,args){
 if(!window.SGCloud||typeof SGCloud.rpc!="function")throw new Error("offline");
 return SGCloud.rpc(fn,args||{})}
function errTxt(e){
 const m=String((e&&e.message)||e||"");
 if(/already_premium/.test(m))return"Le Pass Premium est déjà débloqué sur ce compte.";
 if(/already_claimed/.test(m))return"Récompense déjà récupérée.";
 if(/level_too_low/.test(m))return"Niveau pas encore atteint.";
 if(/not_premium/.test(m))return"Il faut le Pass Premium.";
 if(/offline|Failed to fetch|NetworkError/i.test(m))return"Connexion au serveur impossible. Réessaie dans un instant.";
 return"Erreur serveur : "+m.slice(0,80)}
function give(g){if(!g)return;if(+g.d)S.d=(+S.d||0)+ +g.d;if(+g.em)S.em=(+S.em||0)+ +g.em;save()}
async function load(){
 V.loading=true;V.err="";draw();
 try{V.st=await rpc("bp_get");if(V.st&&V.st.level>0)V.page=Math.max(0,Math.min(MAXL/PER-1,Math.floor((V.st.level-1)/PER)))}
 catch(e){V.err=errTxt(e);console.error("[battle pass]",e)}
 V.loading=false;draw()}
async function act(fn){            /* exécute une action serveur avec verrou anti double-clic */
 if(V.busy)return;V.busy=true;V.msg="";V.err="";draw();
 try{await fn()}catch(e){V.err=errTxt(e);snd("no");if(/already|too_low|not_premium/.test(String(e&&e.message)))try{V.st=await rpc("bp_get")}catch(_){}}
 V.busy=false;draw()}
const has=(a,l)=>Array.isArray(a)&&a.indexOf(l)>=0;
const claimOne=(tr,l)=>act(async()=>{
 const r=await rpc("bp_claim",{p_track:tr,p_lvl:l});V.st=r.state;give(r.grant);FX.claim()});
const claimAll=()=>act(async()=>{
 const r=await rpc("bp_claim_all");V.st=r.state;give(r.grant);
 V.msg=r.count?`${r.count} récompense${r.count>1?"s":""} récupérée${r.count>1?"s":""}`:"Rien à récupérer pour l’instant";
 if(r.count)FX.all();else snd("no")});
const buy=bundle=>act(async()=>{
 const price=bundle?PRICE_B:PRICE;
 if((+S.em||0)<price){V.msg=`Il te faut ${nf(price)} émeraudes (tu en as ${nf(+S.em||0)}).`;snd("no");return}
 const r=await rpc("bp_buy",{p_bundle:!!bundle});         /* le serveur valide l'achat unique … */
 S.em=(+S.em||0)-price;save();V.st=r;V.modal=false;       /* … puis on débite les émeraudes */
 V.msg=bundle?`Pass Premium débloqué + ${BONUS} niveaux`:"Pass Premium débloqué";FX.buy()});
const adminAdd=n=>act(async()=>{V.st=await rpc("bp_admin_add",{p_n:n});V.msg="Admin : niveaux ajoutés";FX.level()});
const page=d=>{const p=Math.max(0,Math.min(MAXL/PER-1,V.page+d));if(p!=V.page)FX.page(d);V.page=p;draw()};

/* ---------- Rendu de la scène ---------- */
function slot(l,pm,x,y,h){
 const st=V.st,lv=st?st.level:0,prem=st&&st.premium,rw=st&&st.rewards&&st.rewards[l-1];
 if(!rw)return`<div class="bp-s" style="left:${x}px;top:${y}px;height:${h}px"></div>`;
 const r=pm?rw.p:rw.f,got=has(pm?st.cp:st.cf,l),ok=l<=lv&&(!pm||prem)&&!got,lk=pm&&!prem;
 const cls=`bp-s${got?" got":""}${ok?" ok":""}${lk?" lk":""}${l>lv?" fut":""}`;
 return`<button class="${cls}" style="left:${x}px;top:${y}px;height:${h}px" ${ok&&!V.busy?`onclick="BP.claim('${pm?"p":"f"}',${l})"`:"disabled"} aria-label="Niveau ${l}">
  <span class="bp-ic">${IC[r.k]}</span><b>${nf(r.n)}</b>
  <em>${got?"Récupéré":ok?"Récupérer":lk?"Premium":"Niveau "+l}</em>
  ${got?`<u class="bp-ck">${IC.ok}</u>`:""}${lk?`<u class="bp-lkb">${IC.lock}</u>`:""}</button>`}
function ui(){
 const st=V.st,lv=st?st.level:0,prem=!!(st&&st.premium),m=MAXL/PER;
 const ls=[];for(let i=0;i<PER;i++)ls.push(V.page*PER+i+1);
 let pend=0;if(st)for(let l=1;l<=lv;l++){if(!has(st.cf,l))pend++;if(prem&&!has(st.cp,l))pend++}
 const lab=(l,y)=>`<span class="bp-lb${l<=lv?" on":""}" style="left:${XS[(l-1)%PER]+82}px;top:${y}px">${l}</span>`;
 return`
 <div class="bp-hit" style="left:1560px;top:14px;width:84px;height:84px" onclick="BP.close()" role="button" aria-label="Fermer"></div>
 <div class="bp-hit" style="left:520px;top:252px;width:200px;height:54px" onclick="BP.tab('f')" role="button" aria-label="Gratuit"></div>
 <div class="bp-hit" style="left:722px;top:252px;width:200px;height:54px" onclick="BP.tab('p')" role="button" aria-label="Premium"></div>
 ${prem?`<div class="bp-tl">${IC.star}</div><div class="bp-pb">${IC.star}</div>`:""}
 <div class="bp-bal"><span>${IC.d}${nf(+S.d||0)}</span><span>${IC.em}${nf(+S.em||0)}</span></div>
 ${ls.map(l=>slot(l,1,XS[(l-1)%PER],PY,PH)).join("")}${ls.map(l=>slot(l,0,XS[(l-1)%PER],FY,FH)).join("")}
 ${ls.map(l=>lab(l,596)).join("")}${ls.map(l=>lab(l,771)).join("")}
 <div class="bp-lvl"><small>NIVEAU</small><b>${lv}</b><small>/ ${MAXL}</small><div class="bp-bar"><div style="width:${lv/MAXL*100}%"></div></div></div>
 <div class="bp-nav"><button onclick="BP.page(-1)" ${V.page<=0?"disabled":""} aria-label="Page précédente">${IC.chev(0)}</button><span>Niveaux ${ls[0]} – ${ls[ls.length-1]}<small>${V.page+1} / ${m}</small></span><button onclick="BP.page(1)" ${V.page>=m-1?"disabled":""} aria-label="Page suivante">${IC.chev(1)}</button></div>
 <div class="bp-act">
  <button class="bp-btn" ${pend&&!V.busy?"":"disabled"} onclick="BP.claimAll()">Tout récupérer${pend?` <i>${pend}</i>`:""}</button>
  ${window.SG_ADMIN===true&&st?[1,10].map(n=>`<button class="bp-btn" ${V.busy||lv>=MAXL?"disabled":""} onclick="BP.adminAdd(${n})">Admin +${n} niv.</button>`).join(""):""}
  ${prem||!st?"":`<button class="bp-btn gold" ${V.busy?"disabled":""} onclick="BP.modal(1)">Pass Premium</button>`}
 </div>
 ${V.msg||V.err?`<div class="bp-msg${V.err?" er":""}">${V.err||V.msg}</div>`:""}
 ${V.loading?`<div class="bp-ld">Chargement…</div>`:""}
 ${V.modal&&st&&!prem?`<div class="bp-mod" onclick="if(event.target===this)BP.modal(0)"><div class="bp-mb">
  <h3>Pass Premium</h3><p>Débloque la piste Premium sur les ${MAXL} niveaux, y compris ceux déjà atteints. Lié à ton compte : valable sur tous tes appareils.</p>
  <button class="bp-opt" ${V.busy?"disabled":""} onclick="BP.buy(0)"><b>Pass Premium</b><span>${IC.em}${nf(PRICE)}</span></button>
  <button class="bp-opt hot" ${V.busy?"disabled":""} onclick="BP.buy(1)"><b>Pass Premium + ${BONUS} niveaux</b><span>${IC.em}${nf(PRICE_B)}</span></button>
  <button class="bp-cl" onclick="BP.modal(0)">Annuler</button></div></div>`:""}`}
function draw(){const e=el();if(!e)return;const u=e.querySelector(".bp-ui");if(u)u.innerHTML=ui()}

/* ---------- Mise à l'échelle de la scène ---------- */
function homography(s,d){      /* rect → quadrilatère, renvoie matrix3d CSS */
 const A=[],b=[];for(let i=0;i<4;i++){const[x,y]=s[i],[u,v]=d[i];
  A.push([x,y,1,0,0,0,-u*x,-u*y]);b.push(u);A.push([0,0,0,x,y,1,-v*x,-v*y]);b.push(v)}
 for(let i=0;i<8;i++){let p=i;for(let r=i+1;r<8;r++)if(Math.abs(A[r][i])>Math.abs(A[p][i]))p=r;
  [A[i],A[p]]=[A[p],A[i]];[b[i],b[p]]=[b[p],b[i]];
  for(let r=0;r<8;r++){if(r==i)continue;const f=A[r][i]/A[i][i];for(let c=i;c<8;c++)A[r][c]-=f*A[i][c];b[r]-=f*b[i]}}
 const h=b.map((v,i)=>v/A[i][i]);
 return`matrix3d(${h[0]},${h[3]},0,${h[6]},${h[1]},${h[4]},0,${h[7]},0,0,1,0,${h[2]},${h[5]},0,1)`}
/* Plein écran sans bandes : la scène est étirée pour remplir l'écran (30 % au maximum, pour ne pas la déformer). */
function fit(){
 const e=el();if(!e)return;const st=e.querySelector(".bp-stage");if(!st)return;
 const w=e.clientWidth||innerWidth,h=e.clientHeight||innerHeight,rot=h>w,L=rot?h:w,T=rot?w:h;
 const s=Math.min(L/W,T/H),sx=Math.min(L/W,s*1.3),sy=Math.min(T/H,s*1.3);
 st.style.transform=rot?`translate(${(w+H*sy)/2}px,${(h-W*sx)/2}px) rotate(90deg) scale(${sx},${sy})`
  :`translate(${(w-W*sx)/2}px,${(h-H*sy)/2}px) scale(${sx},${sy})`}
/* après une rotation, certains mobiles ne donnent la bonne taille qu'avec un léger retard */
function refit(){fit();setTimeout(fit,120);setTimeout(fit,400)}
function listen(on){const f=on?"addEventListener":"removeEventListener";window[f]("resize",refit);window[f]("orientationchange",refit);
 if(window.visualViewport)visualViewport[f]("resize",refit)}

/* ---------- Flammes rouge sombre à l'ouverture ---------- */
function flames(done){
 const c=document.createElement("canvas");c.className="bp-fire";const w=c.width=innerWidth,h=c.height=innerHeight,g=c.getContext("2d");
 el().appendChild(c);const P=[],T0=performance.now(),DUR=2100;let last=T0;
 function spawn(n){for(let i=0;i<n;i++)P.push({x:Math.random()*w,y:h+20,vx:(Math.random()-.5)*60,vy:-(180+Math.random()*320)*h/900,r:(40+Math.random()*90)*Math.min(1.4,w/900),l:0,m:.9+Math.random()*.9})}
 (function loop(t){
  const dt=Math.min(.05,(t-last)/1000);last=t;const k=(t-T0)/DUR;
  g.globalCompositeOperation="source-over";g.clearRect(0,0,w,h);
  const bg=g.createLinearGradient(0,h,0,0);const a=k<.7?Math.min(1,k/.5):Math.max(0,1-(k-.7)/.3);
  bg.addColorStop(0,`rgba(48,0,5,${.97*a})`);bg.addColorStop(.6,`rgba(20,0,3,${.7*a})`);bg.addColorStop(1,`rgba(8,0,2,${.9*a})`);g.fillStyle=bg;g.fillRect(0,0,w,h);
  if(k<.75)spawn(Math.round(10+k*22));
  g.globalCompositeOperation="source-over";
  for(let i=P.length-1;i>=0;i--){const p=P[i];p.l+=dt/p.m;if(p.l>=1){P.splice(i,1);continue}
   p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx+=(Math.random()-.5)*90*dt;
   const q=1-p.l,r=p.r*(.5+q*.8),gr=g.createRadialGradient(p.x,p.y,0,p.x,p.y,r);
   gr.addColorStop(0,`rgba(120,6,18,${.34*q})`);gr.addColorStop(.5,`rgba(70,2,10,${.26*q})`);gr.addColorStop(1,"rgba(30,0,4,0)");
   g.fillStyle=gr;g.beginPath();g.arc(p.x,p.y,r,0,7);g.fill()}
  if(k>.45&&!c._r){c._r=1;done()}
  if(k<1&&el())requestAnimationFrame(loop);else c.remove()})(T0)}

/* ---------- Ouverture / fermeture ---------- */
function open(){
 if(el())return;
 const e=document.createElement("div");e.id="bp";
 e.innerHTML=`<div class="bp-stage"><img class="bp-bg" src="${BG}" alt="" draggable="false"><div class="bp-card"><img src="${ART}" alt="Arlecchino" draggable="false"><i></i></div><div class="bp-ui"></div></div>`;
 document.body.appendChild(e);
 e.querySelector(".bp-card").style.transform=homography([[0,0],[423,0],[423,725],[0,725]],QUAD);
 V.page=0;V.msg="";V.err="";V.modal=false;V.busy=false;fit();listen(1);
 window.SG_BPMUSIC=true;try{setMUV(MUV())}catch(_){}
 const reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
 snd("click");
 if(reduce){e.classList.add("rv");load()}
 else{tn(90,0,1.4,"sawtooth",.05,40);try{noise(0,1.2,.12)}catch(_){}flames(()=>{e.classList.add("rv");FX.reveal();load()})}}
function close(){
 const e=el();if(e){e.remove();FX.close()}listen(0);
 window.SG_BPMUSIC=false;try{setMUV(MUV())}catch(_){}
 try{if(typeof render=="function")render()}catch(_){}}
function tab(t){const r=el();if(!r)return;
 if(t=="p"&&V.st&&!V.st.premium){V.modal=true;FX.open();draw();return}
 r.classList.remove("pf","pp");void r.offsetWidth;r.classList.add(t=="p"?"pp":"pf");t=="p"?FX.prem():FX.free()}

/* ---------- CSS ---------- */
const css=document.createElement("style");css.textContent=`
#bp{position:fixed;inset:0;z-index:9990;background:#0a0204;overflow:hidden;font-family:Georgia,"Times New Roman",serif;color:#f3e6e9;user-select:none;-webkit-user-select:none;touch-action:manipulation}
/* Fond étendu derrière la scène : remplit les ratios mobiles sans étirer ni rogner les commandes. */
#bp:before{content:"";position:absolute;inset:-24px;z-index:0;background:url(${BG}) center/cover no-repeat;filter:blur(22px) brightness(.42);transform:scale(1.08);pointer-events:none}
#bp .bp-stage{position:absolute;left:0;top:0;z-index:1;width:${W}px;height:${H}px;transform-origin:0 0;opacity:0;transition:opacity .9s}
#bp.rv .bp-stage{opacity:1}
.bp-bg{position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none}
.bp-fire{position:absolute;inset:0;z-index:5;pointer-events:none}
.bp-card{position:absolute;left:0;top:0;width:423px;height:725px;transform-origin:0 0;overflow:hidden;pointer-events:none}
.bp-card img{width:100%;height:100%;object-fit:cover;display:block;filter:saturate(1.05) contrast(1.04)}
.bp-card i{position:absolute;inset:0;background:linear-gradient(115deg,#ffffff40 0,#ffffff00 32%,#ffffff00 70%,#c1121f55 100%);box-shadow:inset 0 0 40px #3a000b}
.bp-ui{position:absolute;inset:0}
.bp-hit{position:absolute;cursor:pointer;z-index:3;border-radius:8px}
.bp-hit:hover{background:#ffffff12}
.bp-tl{position:absolute;left:754px;top:263px;width:32px;height:32px;background:#0e0002;border-radius:50%;padding:5px;pointer-events:none}
.bp-pb{position:absolute;left:504px;top:499px;width:56px;height:56px;border-radius:50%;background:radial-gradient(#4a0610,#14030a);padding:12px;pointer-events:none;filter:drop-shadow(0 0 8px #ff2d4d)}
.bp-bal{position:absolute;right:140px;top:42px;display:flex;gap:18px;font-size:26px;letter-spacing:.02em;text-shadow:0 2px 6px #000}
.bp-bal span{display:flex;align-items:center;gap:8px;padding:5px 16px 5px 10px;background:#12030799;border:1px solid #ffffff40;clip-path:polygon(12px 0,100% 0,calc(100% - 12px) 100%,0 100%)}
.bp-bal svg{width:28px;height:28px}
.bp-s{position:absolute;width:${SW}px;box-sizing:border-box;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px;border:0;background:transparent;color:#fff;font:inherit;cursor:default;z-index:2}
.bp-ic{width:54px;height:54px;display:block;filter:drop-shadow(0 3px 5px #000b)}
.bp-ic svg{width:100%;height:100%;display:block}
.bp-s b{font-size:24px;font-weight:600;line-height:1;text-shadow:0 2px 4px #000}
.bp-s em{font-style:normal;font-size:12px;letter-spacing:.1em;text-transform:uppercase;opacity:.65;line-height:1.1}
.bp-s.fut{opacity:.55}.bp-s.lk .bp-ic{filter:grayscale(.55) brightness(.75) drop-shadow(0 3px 5px #000b)}
.bp-s.ok{cursor:pointer;background:radial-gradient(ellipse at 50% 55%,#ff2d4d44,transparent 70%);animation:bpPulse 1.5s ease-in-out infinite}
.bp-s.ok em{opacity:1;color:#ffd9de;font-weight:700}
.bp-s.ok:hover{background:radial-gradient(ellipse at 50% 55%,#ff2d4d88,transparent 75%)}
.bp-s.got{opacity:.5}
@keyframes bpPulse{0%,100%{box-shadow:inset 0 0 0 1px #ff2d4d88,0 0 10px #ff2d4d66}50%{box-shadow:inset 0 0 0 1px #ff9aa8,0 0 26px #ff2d4dcc}}
.bp-ck{position:absolute;right:8px;top:8px;width:26px;height:26px;color:#7dffb0;filter:drop-shadow(0 1px 3px #000)}
.bp-lkb{position:absolute;right:7px;top:7px;width:22px;height:22px;color:#e8d5d9;opacity:.9}
.bp-ck svg,.bp-lkb svg{width:100%;height:100%;display:block}
.bp-lb{position:absolute;font-size:17px;letter-spacing:.06em;color:#ffffff77;pointer-events:none;text-shadow:0 1px 4px #000}
.bp-lb.on{color:#fff}
.bp-lvl{position:absolute;left:70px;top:848px;width:330px;display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;text-shadow:0 2px 6px #000}
.bp-lvl small{font-size:15px;letter-spacing:.3em;opacity:.8}.bp-lvl b{font-size:46px;font-weight:600;font-style:italic;line-height:1}
.bp-bar{flex:0 0 100%;height:8px;border-radius:9px;background:#0009;border:1px solid #ffffff40;overflow:hidden}
.bp-bar div{height:100%;background:linear-gradient(90deg,#8d0f22,#ff4a5f);box-shadow:0 0 10px #ff2d4d}
.bp-nav{position:absolute;left:650px;top:818px;width:980px;height:52px;display:flex;justify-content:center;align-items:center;gap:26px;font-size:20px;letter-spacing:.08em}
.bp-nav span{display:flex;flex-direction:column;align-items:center;min-width:240px;text-shadow:0 2px 6px #000}.bp-nav small{font-size:13px;opacity:.65;letter-spacing:.2em}
.bp-nav button{width:54px;height:44px;padding:9px 14px;border:1px solid #ff4d63aa;background:#14030999;color:#fff;clip-path:polygon(10px 0,100% 0,calc(100% - 10px) 100%,0 100%);cursor:pointer}
.bp-nav button:disabled{opacity:.3;cursor:default}.bp-nav svg{width:100%;height:100%;display:block}
.bp-act{position:absolute;left:650px;top:872px;width:980px;display:flex;justify-content:center;gap:22px}
.bp-btn{min-width:300px;padding:13px 30px;font:inherit;font-size:22px;font-style:italic;letter-spacing:.06em;color:#fff;border:1px solid #ff6b7d;cursor:pointer;
 background:linear-gradient(#b5122a,#5d0612);clip-path:polygon(16px 0,100% 0,calc(100% - 16px) 100%,0 100%);box-shadow:0 0 18px #ff2d4d55}
.bp-btn i{font-style:normal;margin-left:8px;padding:1px 9px;border-radius:99px;background:#fff;color:#8d0f22;font-size:17px;font-weight:700}
.bp-btn.gold{background:linear-gradient(#f0e0e3,#9c8388);color:#33060e;border-color:#fff}
.bp-btn:disabled{opacity:.4;cursor:default;box-shadow:none}
.bp-msg{position:absolute;left:522px;top:318px;width:760px;text-align:left;font-size:21px;font-style:italic;color:#ffe7ea;text-shadow:0 2px 8px #000;pointer-events:none}
.bp-msg.er{color:#ffb4bd}
.bp-ld{position:absolute;left:600px;top:420px;width:1000px;text-align:center;font-size:28px;font-style:italic;letter-spacing:.2em;opacity:.8;animation:bpPulse2 1.2s infinite}
@keyframes bpPulse2{50%{opacity:.3}}
.bp-mod{position:absolute;inset:0;z-index:6;background:#050103d0;display:flex;align-items:center;justify-content:center}
.bp-mb{width:760px;padding:40px 46px;background:linear-gradient(160deg,#3a0711,#12030a 70%);border:1px solid #ff4d63;box-shadow:0 0 60px #c1121f88;display:flex;flex-direction:column;gap:18px;text-align:center}
.bp-mb h3{margin:0;font-size:44px;font-style:italic;font-weight:600}.bp-mb p{margin:0;font-size:20px;opacity:.8;line-height:1.4}
.bp-opt{display:flex;justify-content:space-between;align-items:center;padding:20px 28px;font:inherit;font-size:26px;color:#fff;border:1px solid #ffffff66;background:#00000066;cursor:pointer}
.bp-opt span{display:flex;align-items:center;gap:10px}.bp-opt svg{width:32px;height:32px}
.bp-opt.hot{border-color:#ff4d63;background:linear-gradient(90deg,#8d0f22,#3a0711);box-shadow:0 0 24px #ff2d4d66}
.bp-opt:disabled{opacity:.45}
.bp-cl{background:none;border:0;color:#ffffff99;font:inherit;font-size:20px;cursor:pointer;text-decoration:underline}
#bp.pf .bp-s.fr-row,#bp.pp .bp-s{animation:none}
/* bouton d'entrée dans Combat en ligne (sous RANKED) */
.ol-bp{position:relative;display:flex;align-items:center;width:100%;min-height:92px;margin:0 0 14px;padding:0 18px;overflow:hidden;border-radius:22px;border:1px solid #ff4d63aa;color:#fff;text-align:left;cursor:pointer;
 background:linear-gradient(100deg,#0d0206 0,#3a0711 45%,#7d0f22 100%);box-shadow:0 8px 28px #c1121f66,inset 0 1px 0 #ffffff30;transition:transform .15s,box-shadow .2s}
.ol-bp:active{transform:scale(.985)}.ol-bp:hover{box-shadow:0 10px 36px #ff2d4d88,inset 0 1px 0 #ffffff40}
.ol-bp::before{content:"";position:absolute;right:0;top:0;bottom:0;width:58%;background:url(${ART}) 50% 12%/cover;opacity:.85;-webkit-mask-image:linear-gradient(90deg,transparent,#000 55%);mask-image:linear-gradient(90deg,transparent,#000 55%)}
.ol-bp::after{content:"";position:absolute;inset:0;background:repeating-linear-gradient(115deg,transparent 0 22px,#ffffff08 22px 23px);pointer-events:none}
.ol-bp>div{position:relative;z-index:1;padding:16px 0}
.ol-bp b{display:block;font:italic 600 26px/1.1 Georgia,"Times New Roman",serif;letter-spacing:.04em;text-shadow:0 2px 8px #000}
.ol-bp small{display:block;margin-top:5px;font-size:12px;letter-spacing:.14em;text-transform:uppercase;opacity:.8;text-shadow:0 1px 4px #000}
.ol-bp .bpa{position:relative;z-index:1;margin-left:auto;width:34px;height:34px;color:#fff;filter:drop-shadow(0 2px 6px #000)}
`;
document.head.appendChild(css);

window.BP={open,close,adminAdd,claim:claimOne,claimAll,buy,page,tab,modal:v=>{V.modal=!!v;v?FX.open():FX.close();draw()},async refresh(){V.st=await rpc("bp_get")},get state(){return V.st}};
})();
