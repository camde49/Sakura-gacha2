/* Booster « Skins saison 1 » — 61 skins exclusifs (Konosuba, Frieren, Solo Leveling), tirés dans le portail « Skins S1 ».
   À charger dans la liste `game` du manifeste, après js/accounts/economy.js (voir js/loader-manifest.js) :
   ce module ajoute un booster à BN, enregistre les skins dans SKINS et enveloppe summon() / bc() / render().

   FONCTIONNEMENT
   - Chaque « carte » du booster est un SKIN : l'obtenir ajoute un exemplaire (S.sk[id] = nombre d'exemplaires, 1 = obtenu).
     Le skin s'équipe ensuite depuis la fiche du personnage (ou l'onglet Inventaire → Skins, js/ui/skins-inventory.js).
   - Aucune carte n'est ajoutée à la collection (S.col n'est pas touché) : ces cartes ne sont PAS dans POOL.
   - Les doublons sont GARDÉS (jamais vendus automatiquement) : ils se vendent à la main dans Inventaire → Skins,
     contre des 💚 selon la rareté (REFUND ci-dessous). Il reste toujours 1 exemplaire.
   - PRIX : 💚 75 (x1) / 💚 750 (x10). Le serveur applique les mêmes prix (sg_config.summon_em) : si tu changes COST1/COST10,
     change aussi le SQL, sinon le client affiche un prix différent de celui débité.
   - Côté serveur, le tirage vient de public.sg_pool (b = indice du booster dans BN, soit 4). Les noms de cartes ci-dessous
     doivent rester IDENTIQUES à ceux de supabase/migrations/*sg_skins_s1*.sql.
   - Images : assets/images/<classe>.webp (3:4). Les skins animés (a=1) sont des WebP animés.
   POUR AJOUTER UN SKIN : ajouter une ligne dans DEF, déposer son image assets/images/<classe>.webp, puis ajouter une ligne
   dans sg_pool (même nom, même rareté). */
(function(){
"use strict";
if(typeof BN=="undefined"||typeof SKINS=="undefined"||typeof ART=="undefined"||typeof S=="undefined"||typeof summon!="function")return;
if(BN.some(b=>b.sk))return;                                   /* déjà ajouté */

const COST1=75,COST10=750;                                    /* 💚 */
const REFUND={N:15,R:30,SR:75,SSR:200,UR:500,LR:1200,SEC:2500};   /* 💚 reçus pour la vente d'un DOUBLON, selon la rareté du skin */

/* [rareté, personnage (nom exact de la carte), id du skin, nom du skin, classe CSS / image, animé] */
const DEF=[
/* lot 1 */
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
["SSR","Aqua","aqua-plongee","Plongée Tropicale","skAq5",0],
/* lot 2 */
["SSR","Aqua","aqua-crise","Crise de Déesse","skAq6",1],
["SEC","Aqua","aqua-cri","Cri de la Déesse","skAq7",1],
["UR","Aqua","aqua-lumiere","Lumière Divine","skAq8",1],
["LR","Aqua","aqua-danse","Danse Triomphale","skAq9",1],
["UR","Megumin","megumin-etincelles","Étincelles Explosives","skMg1",0],
["SR","Megumin","megumin-chat","Sorcière au Chat","skMg2",0],
["R","Megumin","megumin-neige","Capuche des Neiges","skMg3",0],
["SSR","Megumin","megumin-moue","Moue Boudeuse","skMg4",1],
["UR","Megumin","megumin-chapeau","Chapeau Écarlate","skMg5",1],
["LR","Wolbach","wolbach-flammes","Flammes Rouges","skWb1",1],
["N","Laufen","laufen-gourmandise","Gourmandise","skLf1",0],
["R","Laufen","laufen-mauve","Robe Mauve","skLf2",0],
["R","Ehre","ehre-hexagone","Magie Hexagonale","skEh1",0],
["SR","Methode","methode-sourire","Sourire Maternel","skMt1",0],
["R","Methode","methode-hache","Hache Blanche","skMt2",0],
["LR","Methode","methode-canne","Main sur la Canne","skMt3",1],
["N","Lawine","lawine-manga","Portrait Manga","skLn1",0],
["SSR","Kanne","kanne-falaise","Falaise au Crépuscule","skKn1",1],
["R","Wirbel","wirbel-coin","Sourire en Coin","skWr1",0],
["SR","Edel","edel-estivale","Robe Estivale","skEd1",0],
/* lot 3 */
["LR","Edel","edel-silence","Ombre Silencieuse","skEd2",1],
["UR","Serie","serie-parasol","Parasol sous la Pluie","skSr1",1],
["SSR","Ubel","ubel-sourire","Sourire Tranchant","skUb1",1],
["UR","Ubel","ubel-cendres","Robe de Cendres","skUb2",0],
["R","Ubel","ubel-lance","Lance au Vent","skUb3",0],
["SR","Fern","fern-eclat","Éclat Magique","skFn1",0],
["SSR","Fern","fern-baton","Bâton de Bois","skFn2",0],
["UR","Fern","fern-nocturne","Promenade Nocturne","skFn3",1],
["LR","Frieren","frieren-bassin","Reflet du Bassin","skFr3",0],
["SEC","Frieren","frieren-argent","Argent Éclatant","skFr4",0],
["UR","Serie","serie-doree","Chevelure Dorée","skSr2",1],
["R","Baek Yoonho","baek-bras","Bras Blindés","skBk1",0],
["SSR","Baek Yoonho","baek-tigre","Regard de Tigre","skBk2",1],
["SR","Choi Jong-in","choi-dos","Dos Écarlate","skCj1",1],
["SSR","Choi Jong-in","choi-flammes","Flammes Ardentes","skCj2",0],
["R","Choi Jong-in","choi-mage","Mage Élégant","skCj3",0],
["N","Goto Ryuji","goto-costume","Président en Costume","skGt1",0],
["SR","Sung Jin Woo","jinwoo-lame","Lame Foudroyante","skJw1",0],
["SSR","Sung Jin Woo","jinwoo-ombres","Armée des Ombres","skJw2",0],
["LR","Megumin","megumin-chomusuke","Chomusuke sur le Chapeau","skMg6",1],
["SEC","Sung Jin Woo","jinwoo-eveil","Éveil du Chasseur","skJw3",1]];

BN.push({n:"Skins saison 1",e:"🎨",i:"bimgSk1",pk:"pimgSk1",c:["#ff8ac0","#7b5cff"],sk:1});
const SKB=BN.length-1;                                        /* indice du booster : doit valoir 4 (voir sg_pool côté serveur) */
if(SKB!==4)console.warn("[skins S1] indice de booster",SKB,"≠ 4 : mets à jour sg_pool et sg_config.summon_em côté serveur");

/* illustration du booster : ouverture du pack uniquement */
let css=".pimgSk1{background-image:url(assets/images/pack-skin1.webp)}"
;
const RARID={};
const CARDS=DEF.map(([r,c,id,nm,cls,an])=>{
 const n=c+" · "+nm;
 if(!SKINS.some(k=>k.id==id))SKINS.push(Object.assign({id,name:nm,c,n:cls,p:0,nb:1},an?{a:1}:{}));
 ART[n]={n:cls};RARID[id]=r;
 css+="."+cls+"{background-image:url(assets/images/"+cls+".webp)}";
 return{n,e:"🎨",r,a:0,h:0,b:SKB,s:"✨",sk:id}});
const st=document.createElement("style");st.id="skins-s1-css";st.textContent=css;document.head.appendChild(st);
const byN=n=>CARDS.find(c=>c.n==n);
const ORD=["N","R","SR","SSR","UR","LR","SEC"];
const OK=(cost)=>(S.em||0)>=cost;

/* Tirage local (comptes sans ☁️ et tests admin) : même pity que roll(), mais dans la liste de skins */
function skRoll(min){
 const fo=FORCE;let r=pickR(min);
 if(!fo){S.pity[BST]=["SSR","UR","LR","SEC"].includes(r)?0:(S.pity[BST]||0)+1;S.ur[BST]=["UR","LR","SEC"].includes(r)?0:(S.ur[BST]||0)+1}
 let i=ORD.indexOf(r);while(i>0&&!CARDS.some(c=>c.r==ORD[i]))i--;   /* rareté sans skin → rareté inférieure */
 const l=CARDS.filter(c=>c.r==ORD[Math.max(i,0)]);return l[Math.random()*l.length|0]}

/* Skins tirés côté serveur mais pas encore connus de cette version (sg_pool en avance sur DEF) :
   la carte reste affichée et l'exemplaire est gardé par son nom dans S.skw, puis crédité dès que DEF le contient. */
function claimWaiting(){
 const w=S&&S.skw;if(!w)return;let got=0;
 for(const n in w){const c=byN(n);if(c){S.sk=S.sk||{};S.sk[c.sk]=(+S.sk[c.sk]||0)+w[n];delete w[n];got=1}}
 if(got)save()}

/* Pour les skins du portail (qui ne s'obtiennent que par tirage), la collection serveur fait foi. */
let GEN=0;
async function pull(){
 if(!(window.SGE&&SGE.on&&SGE.cards))return;
 if(!SGCloud.synced())return setTimeout(pull,15000);   /* sauvegarde pas encore reprise par le serveur : ne rien retirer */
 const g=GEN;
 try{const rows=await SGE.cards();
  if(g!==GEN||!Array.isArray(rows))return pull();   /* un tirage a eu lieu entre-temps : on relit */
  const q={};rows.forEach(r=>q[r.n]=+r.qty||0);S.sk=S.sk||{};
  for(const c of CARDS){if(q[c.n])S.sk[c.sk]=q[c.n];else delete S.sk[c.sk]}
  save();if(!(typeof B!="undefined"&&B))render()}
 catch(e){console.warn("[skins S1] collection serveur injoignable, nouvel essai dans 15 s",e);setTimeout(pull,15000)}}

/* Fin de tirage : +1 exemplaire du skin (rien dans S.col), puis même annonce que summonFinish */
function skFinish(res){
 GEN++;claimWaiting();let waiting=0;
 res=res.map(c=>{
  if(c.wait){S.skw=S.skw||{};const n=+S.skw[c.n]||0;S.skw[c.n]=n+1;waiting++;return{...c,sh:false,nw:!n}}
  const n=+S.sk[c.sk]||0;S.sk[c.sk]=n+1;return{...c,sh:false,nw:!n}});
 save();msg=waiting?`${waiting} skin${waiting>1?"s":""} pas encore disponible${waiting>1?"s":""} dans cette version : mis de côté, crédité${waiting>1?"s":""} à la prochaine mise à jour.`:"";
 const b=res.reduce((m,c)=>RK.indexOf(c.r)>RK.indexOf(m)?c.r:m,"N"),fk=["UR","LR","SEC"].includes(b)&&(FAKEF||Math.random()<.1);
 FAKEF=0;sfx(b,fk,false);LASTR=[res,fk];render(res,fk)}

/* Tirage serveur (comptes ☁️) : sg_summon débite les 💚 et renvoie les noms de cartes de sg_pool (b = SKB) */
async function skSrv(n){
 if(SUMB)return;const cost=n==1?COST1:COST10;
 if(!OK(cost)){sfx("no");msg="Pas assez d’émeraudes 💚";return render()}
 SUMB=1;
 try{const r=await SGE.summon(n,BST,S.tp&&S.tp[BST]);
  if(!r||!r.ok){sfx("no");msg=r&&r.e=="poor"?"Pas assez d’émeraudes 💚":r&&r.e=="bst"?"Cette bannière n’est pas encore ouverte côté serveur":"Invocation refusée par le serveur";return render()}
  if(S.tp&&typeof S.tp=="object"){if(r.tp&&Object.keys(r.tp).length)S.tp[BST]=r.tp;else delete S.tp[BST]}
  const res=r.cards.map(o=>byN(o.n)||{n:String(o.n),e:"🎨",r:ORD.includes(o.r)?o.r:"N",a:0,h:0,b:SKB,s:"✨",sk:"?"+o.n,wait:1});
  if(!res.length){sfx("no");msg="Invocation refusée par le serveur";return render()}
  skFinish(res)}
 catch(e){console.warn("[skins S1] serveur injoignable",e);sfx("no");msg="Serveur injoignable : réessaie dans un instant.";render()}
 finally{SUMB=0}}

const _sm=summon;
summon=function(n,c0){
 if(BST!==SKB)return _sm.apply(this,arguments);
 if(window.SGE&&SGE.on&&!(typeof ADM=="function"&&ADM()&&(c0!=null||FORCE||FSH)))return skSrv(n);
 const cost=c0!=null?c0:n==1?COST1:COST10;
 if(!OK(cost)){sfx("no");msg="Pas assez d’émeraudes 💚";return render()}
 S.em=(S.em||0)-cost;FSH=0;const res=[];
 for(let i=0;i<n;i++){const need=n==10&&i==9&&!res.some(c=>c.r!="N"&&c.r!="R");res.push(skRoll(need))}
 skFinish(res)};

/* Écran Gacha : les boutons d'invocation de ce booster affichent le prix en 💚 (le HTML d'origine écrit 💎 50 / 450) */
const _rd=render;
render=function(){
 claimWaiting();   /* skins mis de côté par une version précédente */
 const r=_rd.apply(this,arguments);
 try{if(TAB=="gacha"&&BST===SKB)document.querySelectorAll('#w .row button[onclick^="summon("]').forEach(b=>{
  const x10=/summon\(10\)/.test(b.getAttribute("onclick")),c=x10?COST10:COST1;
  b.disabled=!OK(c);b.innerHTML=`Invoquer x${x10?10:1}<small>💚 ${c}</small>`})}catch(e){}
 return r};

/* « Contenu du booster » : la liste des skins par rareté (grisés tant qu'ils ne sont pas obtenus) */
const _bc=bc;
bc=function(){
 if(BST!==SKB)return _bc.apply(this,arguments);
 sfx("click");const b=BN[BST],f=w=>String(w).replace(".",",");
 box().innerHTML=`<div class="mb pm"><h2>${bi(b)} ${b.n}</h2><p class="hint">💚 ${COST1} l’invocation · 💚 ${COST10} les 10</p>`+["LR","UR","SSR","SR","R","N"].map(r=>{const l=CARDS.filter(c=>c.r==r);
  return l.length?`<h4 class="bh">${r} · ${f(R[r].w)} %</h4><div class="grid">${l.map(c=>kard(c,0,S.sk[c.sk]?"":"lock")).join("")}</div>`:""}).join("")
  +(CARDS.some(c=>c.r=="SEC")?`<h4 class="bh">SEC · ${f(R.SEC.w)} %</h4><p class="hint">❓ Skin secret : ???</p>`:"")
  +`<p class="hint">Chaque carte est un skin : il se débloque pour le personnage et s’équipe depuis sa fiche. Les doublons sont gardés : tu peux les vendre contre des 💚 dans Inventaire → Skins.</p><div class="fl"><button onclick="cm2()">Fermer</button></div></div>`};

setTimeout(pull,0);
window.SKINS_S1={pull,BST:SKB,CARDS,REFUND,COST1,COST10,rar:id=>RARID[id]||null};
})();
