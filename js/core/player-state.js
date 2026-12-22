/* État joueur et sauvegarde — extrait sans réécriture de game.js. */
const K="sakura-gacha";
let S={d:1000,em:0,shop:null,sk:{},eq:{},col:{},sh:{},team:[null,null,null,null],pity:{},ur:{}},msg="";
try{const v=localStorage.getItem(K);if(v)S=Object.assign(S,JSON.parse(v))}catch(e){}
/* Les presets d'équipe (S.presets) partageaient S.tp avec les compteurs des tickets de pity : on les sépare. */
function tpMigrate(){if(!Array.isArray(S.tp))return;
 const a=Array.isArray(S.presets)?S.presets:[];
 S.presets=a.concat(S.tp.filter(p=>p&&p.id&&!a.some(q=>q.id==p.id)));S.tp={}}
tpMigrate();
S.em=+S.em||0;S.sk=S.sk||{};S.it=(S.it&&typeof S.it=="object")?S.it:{};S.eq=S.eq||{};S.tw=(S.tw&&typeof S.tw=="object")?S.tw:{};
try{for(const k of["pity","ur"])if(typeof S[k]!="object"||S[k]===null)S[k]={0:+S[k]||0}}catch(e){}
try{for(const o of[S.col,S.sh])if(o["Chibi Ninja"]){o["Luna"]=(o["Luna"]||0)+o["Chibi Ninja"];delete o["Chibi Ninja"]}S.team=S.team.map(t=>t&&t.n=="Chibi Ninja"?{...t,n:"Luna"}:t)}catch(e){}
try{const RN={"Lapin Lune":"Sena","Renarde Miko":"Grenouille géante","Apprenti Mage":"Keith","Mage Étoilé":"Dust","Golem Gardien":"Mitsurugi","Archère du Vent":"Beldia","Samouraï":"Yunyun","Valkyrie Éclat":"Chris","Oni Écarlate":"Eris","Dragon Sakura":"Vanir","Kitsune Ultime":"Darkness","Déesse Lune":"Wiz","Impératrice Astrale":"Aqua","Dieu du Cosmos":"Satou Kazuma","Roi du Néant":"Megumin","Ange Immaculé":"Wolbach","Petit Diablotin":"Scharf","Salamandre":"Ehre","Braise Vivante":"Richter","Moine Ardent":"Laufen","Forgeron Oni":"Kanne","Chien d’Enfer":"Lawine","Archer Cendré":"Methode","Chevalier Magma":"Land","Phénix Vermeil":"Wirbel","Sorcière Écarlate":"Denken","Dragon Pourpre":"Genau","Seigneur Démon":"Sense","Reine des Cendres":"Edel","Titan Solaire":"Fern","Empereur Volcan":"Ubel","Faucheur d’Enfer":"Frieren","Flamme Originelle":"Serie","Poisson Lune":"Mari Ishida","Petit Poulpe":"Minoru Hoshino","Crabe Sentinelle":"Atsushi Kumamoto","Sirène Timide":"Hanekawa","Harponneur":"Ippei Izawa","Tortue Ancienne":"Kei","Requin Spectral":"Akari Shimizu","Capitaine Fantôme":"Kenzo Tanaka","Prêtresse des Marées":"Tatsumi Fushijima","Kraken Mineur":"Min Byung-Gyu","Léviathan":"Ma Dongwook","Amiral des Glaces":"Choi Jong-in","Reine Corail":"Baek Yoonho","Poséidon Éternel":"Cha Hae-In","Déesse des Abysses":"Goto Ryuji","Gouffre Éternel":"Sung Jin Woo","Perle Divine":"Beru"};for(const o of[S.col,S.sh])for(const k in RN)if(o[k]){o[RN[k]]=(o[RN[k]]||0)+o[k];delete o[k]}S.team=S.team.map(t=>t&&RN[t.n]?{...t,n:RN[t.n]}:t)}catch(e){}
const skOf=(n,sh)=>{const id=S.eq&&S.eq[sh?n+"|sh":n];return id&&S.sk[id]?SKINS.find(k=>k.id==id):null};
function acl(n,sh){const k=skOf(n,sh);if(k)return sh&&k.s?k.s:k.n;const a=ART[n];return a?(sh&&a.s?a.s:a.n):""}

const itOf=id=>ITEMS.find(x=>x.id==id);
const itD=it=>{const st=it.only?`Toutes les stats +${it.s.mh} %`:Object.keys(it.s||{}).map(k=>`${STN[k]} +${it.s[k]} %`).join(" · ");return (it.d?(st?st+" · ":"")+it.d:st)+(it.only?` · Cartes ${it.only} uniquement`:"")};   /* it.d = description d'un effet spécial (objets à passif : items2.js, raid.js) */
const itOk=(it,n)=>{if(!it||!it.only)return true;const c=POOL.find(x=>x.n==n);return !!c&&c.r==it.only};
/* Rareté des objets : calculée d’après la puissance = somme des bonus (en %). Seuils du plus haut au plus bas : [puissance min, rareté]. Pour AJOUTER un palier, ajoute une ligne. */
const itP=it=>Object.keys(it.s).reduce((a,k)=>a+it.s[k],0);
const itR=it=>it.r||(IRT.find(x=>itP(it)>=x[0])||IRT[IRT.length-1])[1];
const itCol=it=>{const r=R[itR(it)];return r.p||r.c};
const itS=it=>`style="--rc:${itCol(it)}"`;
const itB=it=>`<em class="irb">${itR(it)}</em>`;
const itSort=(a,b)=>itP(b)-itP(a)||a.p-b.p;
/* Objets : équipés par CARTE (S.ci = {nom de la carte:[objet1,objet2]}) depuis la Collection, donc actifs dans tous les modes
   (combat libre, tours, raid, donjon, boss…) dès que la carte combat. Un objet peut être désactivé par un passif/mode précis. */
const ciOf=n=>{const a=S.ci&&S.ci[n];return a?[a[0]||null,a[1]||null]:[null,null]};
const itEq=id=>Object.keys(S.ci||{}).reduce((a,n)=>a+(S.ci[n]||[]).filter(x=>x==id).length,0);
const itFree=id=>(S.it[id]||0)-itEq(id);
function fixIt(){
 if(!S.ci||typeof S.ci!="object"||Array.isArray(S.ci)){S.ci={};   /* ancienne sauvegarde : on reprend les objets des cases de Team */
  (S.team||[]).forEach(t=>{if(t&&t.it&&(t.it[0]||t.it[1])&&!S.ci[t.n])S.ci[t.n]=[t.it[0]||null,t.it[1]||null]})}
 const used={};
 for(const n of Object.keys(S.ci)){const a=S.ci[n];
  if(!Array.isArray(a)||!(S.col[n]>0)){delete S.ci[n];continue}
  const r=[0,1].map(j=>{const id=a[j];if(!id||!itOf(id)||!itOk(itOf(id),n))return null;used[id]=(used[id]||0)+1;return used[id]<=(S.it[id]||0)?id:null});
  if(r[0]&&r[0]==r[1]){used[r[1]]--;r[1]=null}
  if(r[0]||r[1])S.ci[n]=r;else delete S.ci[n]}
 S.team=S.team.map(t=>t?{...t,it:ciOf(t.n)}:t)}   /* t.it = simple copie de lecture des objets de la carte */
function applyIt(u,ids){const tot={},nm=[];(ids||[]).forEach(id=>{const it=itOf(id);if(!it)return;nm.push(it.e+" "+it.name);for(const k in it.s)tot[k]=(tot[k]||0)+it.s[k]});
 for(const k in tot){const f=1+tot[k]/100;if(k=="mh"){u.mh=Math.round(u.mh*f);u.hp=u.mh}else u[k]=Math.round(u[k]*f)}
 u.itn=nm.join(" · ");return u}
let COLT="card",ITP=null;
fixIt();
const save=()=>{try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}};
