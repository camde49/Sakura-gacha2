/* =====================================================================
   NIVEAU DU JOUEUR — XP, courbe de niveaux, récompenses par niveau
   Chargé dans postLogin AVANT profile.js (voir js/loader-manifest.js).
   Expose window.SGLV, utilisé par profile.js (bouton du haut) et profile-ui.js (fenêtres).

   COMMENT ÇA MARCHE
   • L'XP n'est PAS stockée : elle est recalculée à partir des compteurs de quêtes (S.q.st, voir quests.js)
     et du nombre de succès réclamés. Conséquences : aucune migration de sauvegarde, et tu peux rééquilibrer
     la courbe ou les gains en modifiant simplement CFG / SOURCES ci-dessous.
   • Seule donnée enregistrée : S.plv = { c:{ "12":1, … } (niveaux réclamés), seen:<dernier niveau annoncé> }.

   POUR RÉÉQUILIBRER
   • Vitesse de progression : CFG.base et CFG.step (XP pour passer du niveau L au suivant = base + step × L).
   • Gains d'XP : le champ xp de chaque ligne de SOURCES (k = compteur S.q.st émis par quests.js).
   • Récompenses : CFG.mult (multiplicateur global ×8), reward() pour le barème de base, SPECIAL pour les récompenses spéciales.

   AJOUTER UNE RÉCOMPENSE SPÉCIALE (au fil des mises à jour) :
     SPECIAL[10]={cu:["pf-chomu-dort"]};                    // une icône de profil
     SPECIAL[25]={cu:["pb-feu"],e:100};                      // une bannière + 100 💚 en plus
     SPECIAL[50]={sk:["megumin-punk"],d:500};                // un skin + 500 💎 en plus
   (d / e s'ajoutent au barème par défaut ; cu = ids d'icônes pf-… ou de bannières pb-… ; sk = ids de skins)
   ===================================================================== */
(function(){
"use strict";

const CFG={max:100,base:100,step:25,ach:60,mult:8};   /* mult = multiplicateur des récompenses de niveau (💎 et 💚) : 1 = barème de base */
/* XP nécessaire pour passer du niveau L au niveau L+1 : 125, 150, 175 … (niv. 50 → 51 : 1 350) */
const need=L=>CFG.base+CFG.step*L;

/* ---------- Gains d'XP : un compteur de quests.js = un type d'activité ----------
   Les paliers de rareté se cumulent : une carte LR compte aussi comme SR+, SSR+ et UR+ (d'où « en plus »). */
const SOURCES=[
 {k:"summon",  n:"Invocation",                          xp:4},
 {k:"summon10",n:"Invocation ×10 (en plus)",            xp:10},
 {k:"newcard", n:"Nouvelle carte découverte",           xp:2},
 {k:"srplus",  n:"Carte SR ou mieux obtenue",           xp:3},
 {k:"ssrplus", n:"Carte SSR ou mieux (en plus)",        xp:12},
 {k:"urplus",  n:"Carte UR ou mieux (en plus)",         xp:25},
 {k:"lrplus",  n:"Carte LR ou mieux (en plus)",         xp:60},
 {k:"sec",     n:"Carte Secrète (en plus)",             xp:200},
 {k:"shiny",   n:"Carte shiny obtenue",                 xp:100},
 {k:"battle",  n:"Combat lancé",                        xp:6},
 {k:"win",     n:"Combat gagné",                        xp:20},
 {k:"flawless",n:"Victoire sans perdre d’allié",        xp:12},
 {k:"tfloor",  n:"Nouvel étage de la Tour franchi",     xp:25},
 {k:"boss",    n:"Boss de la Tour vaincu",              xp:80},
 {k:"dqdone",  n:"Quête quotidienne terminée",          xp:30},
 {k:"dailyall",n:"Toutes les quêtes du jour terminées", xp:50},
 {k:"wqdone",  n:"Quête hebdomadaire terminée",         xp:120},
 {k:"@ach",    n:"Succès réclamé",                      xp:CFG.ach}
];

/* ---------- Titres affichés sous le pseudo (niveau minimum, titre) ---------- */
const TITLES=[[1,"Novice"],[5,"Apprenti invocateur"],[10,"Aventurier"],[20,"Invocateur confirmé"],[30,"Combattant aguerri"],
 [40,"Vétéran"],[50,"Maître invocateur"],[65,"Champion"],[80,"Légende vivante"],[100,"Souverain de Sakura"]];
const titleOf=L=>{let t=TITLES[0][1];for(const x of TITLES)if(L>=x[0])t=x[1];return t};

/* ---------- Récompenses ---------- */
const SPECIAL={};
function reward(L){
 const m=CFG.mult;
 const r={d:(30+2*L)*m,e:0,sk:[],cu:[],sp:0};             /* 💎 à chaque niveau : 256 au niv. 1, 1 840 au niv. 100 (avec mult = 8) */
 if(L%5==0)r.e=(10+L)*(L%10==0?2:1)*m;                    /* 💚 tous les 5 niveaux (doublées tous les 10) : 120 au niv. 5, 1 760 au niv. 100 */
 const s=SPECIAL[L];
 if(s){r.d+=+s.d||0;r.e+=+s.e||0;r.sk=[].concat(s.sk||[]);r.cu=[].concat(s.cu||[]);r.sp=1}
 return r}
const skName=id=>{try{const k=SKINS.find(x=>x.id==id);return k?k.name:id}catch(e){return id}};
const cuName=id=>{try{const b=SGCUS.banners.find(x=>x.id==id)||SGCUS.icons.find(x=>x.id==id);return b?b.n:id}catch(e){return id}};
const rewardText=r=>[r.d?"💎 "+r.d:"",r.e?"💚 "+r.e:"",...(r.sk||[]).map(id=>"🎨 Skin "+skName(id)),
 ...(r.cu||[]).map(id=>(/^pf-/.test(id)?"👤 Icône ":"🖼️ Bannière ")+cuName(id))].filter(Boolean).join(" · ");
const sum=l=>l.reduce((s,r)=>({d:s.d+(r.d||0),e:s.e+(r.e||0),sk:s.sk.concat(r.sk||[]),cu:s.cu.concat(r.cu||[])}),{d:0,e:0,sk:[],cu:[]});

/* ---------- XP et niveau ---------- */
const counters=()=>{const q=(typeof S!="undefined"&&S&&S.q)||null;return q&&q.st&&typeof q.st=="object"?q.st:{}};
function xp(){
 const s=counters(),q=(typeof S!="undefined"&&S&&S.q)||{};let t=0;
 for(const o of SOURCES){
  if(o.k=="@ach")t+=(q.ach&&typeof q.ach=="object"?Object.keys(q.ach).length:0)*o.xp;
  else t+=(+s[o.k]||0)*o.xp}
 return Math.max(0,Math.floor(t))}
function infoFor(x){
 x=Math.max(0,Math.floor(+x||0));let lv=1,rest=x;
 while(lv<CFG.max&&rest>=need(lv)){rest-=need(lv);lv++}
 const max=lv>=CFG.max,nd=max?0:need(lv);
 return{xp:x,lv,into:max?0:rest,need:nd,pct:max?100:Math.floor(rest/nd*100),max}}
const info=()=>infoFor(xp());
const cum=L=>{let t=0;for(let k=1;k<L;k++)t+=need(k);return t};   /* XP totale pour atteindre le niveau L */

/* ---------- Niveaux réclamés ---------- */
function ST(){if(!S.plv||typeof S.plv!="object")S.plv={};if(!S.plv.c||typeof S.plv.c!="object")S.plv.c={};return S.plv}
const claimed=L=>!!ST().c[L];
function give(r){
 S.d=(S.d||0)+(r.d||0);S.em=(S.em||0)+(r.e||0);
 (r.sk||[]).forEach(id=>{S.sk=S.sk||{};S.sk[id]=1});
 (r.cu||[]).forEach(id=>{S.cus=S.cus&&typeof S.cus=="object"?S.cus:{};S.cus[id]=1})}
function claim(L){
 L=+L;const i=info();
 if(!(L>=1&&L<=i.lv)||claimed(L))return null;
 const r=reward(L);ST().c[L]=1;give(r);try{save()}catch(e){}return r}
function claimAll(){const i=info(),got=[];for(let L=1;L<=i.lv;L++){const r=claim(L);if(r)got.push(r)}return got}
function claimable(){const i=info();let n=0;for(let L=1;L<=i.lv;L++)if(!claimed(L))n++;return n}

/* ---------- Annonce de passage de niveau (retenue pendant un combat) ---------- */
const busy=()=>{try{return typeof B!="undefined"&&!!B&&!B.over&&TAB=="bt"}catch(e){return false}};
let tt=0;
function toast(t,s){
 let e=document.getElementById("pl-toast");
 if(!e){e=document.createElement("div");e.id="pl-toast";document.body.appendChild(e)}
 e.innerHTML=`<i>🏅</i><div><b>${t}</b><span>${s}</span></div>`;e.className="show";
 clearTimeout(tt);tt=setTimeout(()=>{e.className=""},3400);
 try{tone(660,0,.1,"triangle",.09);tone(990,.09,.1,"triangle",.09);tone(1320,.18,.18,"triangle",.09)}catch(x){}}
function check(){
 try{
  const i=info(),p=ST();
  if(p.seen==null){p.seen=i.lv;save();return}                    /* première fois : pas de rafale d'annonces */
  if(i.lv>p.seen&&!busy()){
   const n=claimable();p.seen=i.lv;save();
   toast("Niveau "+i.lv+" !",n?n+" récompense"+(n>1?"s":"")+" à réclamer dans ton profil":"Bravo !")}
 }catch(e){}}
setInterval(check,4000);

const css=document.createElement("style");
css.textContent=`#pl-toast{position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom,0px) + 20px);transform:translate(-50%,170%);z-index:95;display:flex;gap:10px;align-items:center;max-width:min(92vw,420px);padding:10px 16px;border-radius:14px;background:var(--cd,#1d1530);color:var(--tx,#fff);border:2px solid #ffcf4a;box-shadow:0 8px 24px rgba(0,0,0,.45),0 0 16px rgba(255,207,74,.5);pointer-events:none;transition:transform .35s cubic-bezier(.2,1.2,.4,1)}
#pl-toast.show{transform:translate(-50%,0)}
#pl-toast i{font-style:normal;font-size:26px}
#pl-toast b{display:block;font-size:14px}
#pl-toast span{display:block;font-size:12px;opacity:.9}`;
document.head.appendChild(css);

window.SGLV={CFG,SOURCES,TITLES,SPECIAL,need,cum,xp,info,infoFor,reward,rewardText,sum,titleOf,claim,claimAll,claimable,claimed,check};
})();
