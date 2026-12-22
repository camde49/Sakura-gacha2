/* Booster « Skins saison 1 » — 20 skins exclusifs (Konosuba), tirés dans le portail « Skins S1 ».
   À charger dans la liste `game` du manifeste, après js/accounts/economy.js (voir js/loader-manifest.js) :
   ce module ajoute un booster à BN, enregistre les skins dans SKINS et enveloppe summon() / bc().

   FONCTIONNEMENT
   - Chaque « carte » du booster est un SKIN : l'obtenir débloque le skin (S.sk[id]=1), il s'équipe ensuite depuis la
     fiche du personnage comme les autres skins. Aucune carte n'est ajoutée à la collection (S.col n'est pas touché).
   - Ces cartes ne sont PAS dans POOL : elles ne peuvent donc ni apparaître dans la collection, ni entrer dans une équipe.
   - Un doublon ne donne rien pour l'instant (le skin est déjà débloqué).
   - Côté serveur, le tirage vient de public.sg_pool (b = indice du booster dans BN, soit 4). Les noms de cartes ci-dessous
     doivent rester IDENTIQUES à ceux de supabase/migrations/20261222000000_sg_skins_s1.sql.
   - Images : assets/images/<classe>.webp (3:4). Les 4 skins animés (Wiz LR, Darkness LR, Kazuma UR et LR) sont des WebP animés.
   POUR AJOUTER UN SKIN : ajouter une ligne dans DEF, déposer son image assets/images/<classe>.webp, puis ajouter une ligne dans sg_pool (même nom, même rareté). */
(function(){
"use strict";
if(typeof BN=="undefined"||typeof SKINS=="undefined"||typeof ART=="undefined"||typeof S=="undefined"||typeof summon!="function")return;
if(BN.some(b=>b.sk))return;                                   /* déjà ajouté */

/* [rareté, personnage (nom exact de la carte), id du skin, nom du skin, classe CSS / image, animé] */
const DEF=[
["R","Luna","luna-soir","Étoile du Soir","skLu1",0],
["N","Eris","eris-bouderie","Petite Bouderie","skEr1",0],
["SSR","Chris","chris-servante","Servante Cambrioleuse","skCs1",0],
["UR","Chris","chris-masque","Bal Masqué","skCs2",0],
["N","Yunyun","yunyun-clin","Clin Complice","skYu1",0],
["SR","Yunyun","yunyun-android","Androïde Mystère","skYu2",0],
["LR","Wiz","wiz-marchande","Marchande Joyeuse","skWz1",1],
["UR","Wiz","wiz-liche","Liche Souveraine","skWz2",0],
["SSR","Wiz","wiz-potions","Potions Renversées","skWz3",0],
["SR","Darkness","darkness-croisee","Croisée Printanière","skDk1",0],
["R","Darkness","darkness-archere","Archère Cuirassée","skDk2",0],
["UR","Darkness","darkness-plage","Plage et Tentacules","skDk3",0],
["SSR","Darkness","darkness-sources","Sources Chaudes","skDk4",0],
["LR","Darkness","darkness-reve","Croisée Rêveuse","skDk5",1],
["UR","Satou Kazuma","kazuma-cape","Cape Verte","skKz1",1],
["LR","Satou Kazuma","kazuma-danse","Danse du Village","skKz2",1],
["SR","Satou Kazuma","kazuma-steal","Vol à la Tire","skKz3",0],
["R","Aqua","aqua-sourire","Sourire Malicieux","skAq3",0],
["SR","Aqua","aqua-abysses","Reflet des Abysses","skAq4",0],
["SSR","Aqua","aqua-plongee","Plongée Tropicale","skAq5",0]];

BN.push({n:"Skins saison 1",e:"🎨",i:"bimgSk1",c:["#ff8ac0","#7b5cff"],sk:1});
const SKB=BN.length-1;                                        /* indice du booster : doit valoir 4 (voir sg_pool côté serveur) */
if(SKB!==4)console.warn("[skins S1] indice de booster",SKB,"≠ 4 : mets à jour sg_pool (colonne b) côté serveur");

let css="";
const CARDS=DEF.map(([r,c,id,nm,cls,an])=>{
 const n=c+" · "+nm;
 if(!SKINS.some(k=>k.id==id))SKINS.push(Object.assign({id,name:nm,c,n:cls,p:0,nb:1},an?{a:1}:{}));
 ART[n]={n:cls};
 css+="."+cls+"{background-image:url(assets/images/"+cls+".webp)}";
 return{n,e:"🎨",r,a:0,h:0,b:SKB,s:"✨",sk:id}});
const st=document.createElement("style");st.id="skins-s1-css";st.textContent=css;document.head.appendChild(st);
const byN=n=>CARDS.find(c=>c.n==n);
const ORD=["N","R","SR","SSR","UR","LR","SEC"];

/* Tirage local (comptes sans ☁️ et tests admin) : même pity que roll(), mais dans la liste de skins */
function skRoll(min){
 const fo=FORCE;let r=pickR(min);
 if(!fo){S.pity[BST]=["SSR","UR","LR","SEC"].includes(r)?0:(S.pity[BST]||0)+1;S.ur[BST]=["UR","LR","SEC"].includes(r)?0:(S.ur[BST]||0)+1}
 let i=ORD.indexOf(r);while(i>0&&!CARDS.some(c=>c.r==ORD[i]))i--;   /* rareté sans skin → rareté inférieure */
 const l=CARDS.filter(c=>c.r==ORD[Math.max(i,0)]);return l[Math.random()*l.length|0]}

/* Fin de tirage : débloque les skins (rien dans S.col), puis même annonce que summonFinish */
function skFinish(res){
 res=res.map(c=>{const own=!!S.sk[c.sk];if(!own)S.sk[c.sk]=1;return{...c,sh:false,nw:!own}});
 save();msg="";
 const b=res.reduce((m,c)=>RK.indexOf(c.r)>RK.indexOf(m)?c.r:m,"N"),fk=["UR","LR","SEC"].includes(b)&&(FAKEF||Math.random()<.1);
 FAKEF=0;sfx(b,fk,false);LASTR=[res,fk];render(res,fk)}

/* Tirage serveur (comptes ☁️) : sg_summon renvoie les noms de cartes de sg_pool (b = SKB) */
async function skSrv(n){
 if(SUMB)return;const cost=n==1?50:450;
 if(S.d<cost){sfx("no");msg="Pas assez de diamants 💎";return render()}
 SUMB=1;
 try{const r=await SGE.summon(n,BST,S.tp&&S.tp[BST]);
  if(!r||!r.ok){sfx("no");msg=r&&r.e=="poor"?"Pas assez de diamants 💎":r&&r.e=="bst"?"Cette bannière n’est pas encore ouverte côté serveur":"Invocation refusée par le serveur";return render()}
  if(S.tp&&typeof S.tp=="object"){if(r.tp&&Object.keys(r.tp).length)S.tp[BST]=r.tp;else delete S.tp[BST]}
  const res=[];for(const o of r.cards){const c=byN(o.n);if(c)res.push(c)}
  if(!res.length){sfx("no");msg="Tirage reçu mais aucun skin reconnu (liste serveur à synchroniser)";return render()}
  skFinish(res)}
 catch(e){console.warn("[skins S1] serveur injoignable",e);sfx("no");msg="Serveur injoignable : réessaie dans un instant.";render()}
 finally{SUMB=0}}

const _sm=summon;
summon=function(n,c0){
 if(BST!==SKB)return _sm.apply(this,arguments);
 if(window.SGE&&SGE.on&&!(typeof ADM=="function"&&ADM()&&(c0!=null||FORCE||FSH)))return skSrv(n);
 const cost=c0!=null?c0:n==1?50:450;
 if(S.d<cost){sfx("no");msg="Pas assez de diamants 💎";return render()}
 S.d-=cost;FSH=0;const res=[];
 for(let i=0;i<n;i++){const need=n==10&&i==9&&!res.some(c=>c.r!="N"&&c.r!="R");res.push(skRoll(need))}
 skFinish(res)};

/* « Contenu du booster » : la liste des skins par rareté (grisés tant qu'ils ne sont pas débloqués) */
const _bc=bc;
bc=function(){
 if(BST!==SKB)return _bc.apply(this,arguments);
 sfx("click");const b=BN[BST],f=w=>String(w).replace(".",",");
 box().innerHTML=`<div class="mb pm"><h2>${bi(b)} ${b.n}</h2>`+["LR","UR","SSR","SR","R","N"].map(r=>{const l=CARDS.filter(c=>c.r==r);
  return l.length?`<h4 class="bh">${r} · ${f(R[r].w)} %</h4><div class="grid">${l.map(c=>kard(c,0,S.sk[c.sk]?"":"lock")).join("")}</div>`:""}).join("")
  +`<p class="hint">Chaque carte est un skin : il se débloque pour le personnage et s’équipe depuis sa fiche. Doublon : rien de plus pour l’instant.</p><div class="fl"><button onclick="cm2()">Fermer</button></div></div>`};

window.SKINS_S1={BST:SKB,CARDS};
})();
