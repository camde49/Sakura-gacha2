/* =====================================================================
   PROFIL JOUEUR — bouton en haut à gauche, fenêtre de profil, customisation
   Chargé par accounts-ui.js (donc APRÈS game.js & co), qui réaffiche ensuite le jeu.
   Ne modifie game.js que par « enveloppes » : hdr() (barre du haut) et shopHTML() (onglet Customisation).
   Données du joueur : S.prof = { ic, bn, fav:{n,sh}, team:[4 × {n,sh}|null] } et S.cus = { idCustom:1 }
   (tout est dans S, donc enregistré par save() et inclus dans le code de sauvegarde 💾).

   AJOUTER UNE CUSTOM PLUS TARD (icône ou bannière) :
     SGCUS.icons.push({id:"sakura",n:"Sakura",bg:"url(assets/images/x.webp) center/cover",g:"",free:0});
     SGCUS.banners.push({id:"nuit",n:"Nuit",bg:"url(assets/images/y.webp) center/cover",free:0});
   Elle apparaît verrouillée 🔒 tant que S.cus["sakura"] n'est pas à 1 (à donner depuis le shop).
   ===================================================================== */
(function(){
const A=window.SG_ACCOUNT||{name:"Joueur"};
const esc=s=>String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
const clk=()=>{try{sfx("click")}catch(e){}};

/* ---------- Customisation : couleurs de base (gratuites) ---------- */
const PAL=[["red","Rouge","#d6383f"],["pink","Rose","#ff6fa8"],["orange","Orange","#ff9a3d"],["yellow","Jaune","#ffcf4a"],
 ["green","Vert","#2fbf71"],["blue","Bleu","#3d8bff"],["purple","Violet","#9b5cff"],["black","Noir","#2b2b3a"],["white","Blanc","#f2f2f7"]];
const dk=c=>`color-mix(in srgb,${c} 55%,#000)`;
const SGCUS=window.SGCUS={
 icons:PAL.map(([id,n,c])=>({id,n,bg:c,free:1})),
 banners:PAL.map(([id,n,c])=>({id,n,bg:`linear-gradient(135deg,${c},${dk(c)})`,free:1}))};
/* ---------- Icônes à acheter dans le shop (onglet Customisation) ----------
   f = fichier assets/images/<f>.webp · r = rareté · p = prix en 💚 émeraudes.
   Pour en ajouter une : copie l'image (carrée) dans assets/images/ et ajoute une ligne ici. */
const PICS=[
 {id:"pf-chomu-dort",n:"Chomusuke endormi",r:"N",p:150},
 {id:"pf-chomu-vol",n:"Chomusuke curieux",r:"N",p:150},
 {id:"pf-frieren-echarpe",n:"Frieren frileuse",r:"R",p:300},
 {id:"pf-fern-grr",n:"Fern boudeuse",r:"R",p:300},
 {id:"pf-frieren-nouilles",n:"Frieren gourmande",r:"R",p:300},
 {id:"pf-darkness",n:"Darkness chibi",r:"SR",p:600},
 {id:"pf-yunyun",n:"Yunyun chibi",r:"SR",p:600},
 {id:"pf-wiz",n:"Wiz chibi",r:"SR",p:600},
 {id:"pf-aqua",n:"Aqua chibi",r:"SSR",p:1200},
 {id:"pf-fern-sticker",n:"Fern étincelante",r:"SSR",p:1200},
 {id:"pf-frieren-coeur",n:"Frieren au cœur tendre",r:"SSR",p:1200},
 {id:"pf-megumin-chibi",n:"Megumin chibi",r:"UR",p:2500},
 {id:"pf-frieren-baton",n:"Frieren chibi",r:"UR",p:2500},
 {id:"pf-megumin-feu",n:"Megumin flamboyante",r:"LR",p:5000}];
PICS.forEach(x=>SGCUS.icons.push({id:x.id,n:x.n,bg:`url(assets/images/${x.f||x.id}.webp) center/cover`,g:"",free:0,r:x.r,p:x.p}));

/* Bannières à acheter (même principe que PICS). */
const BANS=[
 {id:"pb-feu",n:"Au coin du feu",r:"UR",p:3000},
 {id:"pb-konosuba",n:"Konosuba !",r:"SSR",p:1500,pos:"center 28%"},
 {id:"pb-marche",n:"En route !",r:"SR",p:800,pos:"center 36%"},
 {id:"pb-ko",n:"Après la bataille",r:"R",p:400,pos:"center 40%"},
 /* One Piece, Naruto, Dragon Ball */
 {id:"pb-op-poings",n:"Poings levés",r:"SSR",p:1500,pos:"center 45%"},
 {id:"pb-op-merry",n:"Cap sur la Grand Line",r:"SR",p:800},
 {id:"pb-op-soleil",n:"Coucher de soleil en mer",r:"R",p:400},
 {id:"pb-op-equipage",n:"Les Chapeaux de Paille",r:"SSR",p:1500,pos:"center 6%"},
 {id:"pb-op-calin",n:"Câlin de l’équipage",r:"SSR",p:1500,pos:"center 34%"},
 {id:"pb-op-zoro",n:"Sieste de Zoro",r:"SR",p:800,pos:"center 72%"},
 {id:"pb-na-balancoire",n:"Solitude de Naruto",r:"SR",p:800,pos:"center 60%"},
 {id:"pb-na-equipe7",n:"Équipe 7 en balade",r:"SSR",p:1500,pos:"center 34%"},
 {id:"pb-na-parchemin",n:"Parchemin de l’Équipe 7",r:"SSR",p:1500,pos:"center 22%"},
 {id:"pb-na-petit",n:"Petit Naruto",r:"R",p:400,pos:"center 32%"},
 {id:"pb-na-ichiraku",n:"Ramen d’Ichiraku",r:"SR",p:800},
 {id:"pb-na-statues",n:"Statues au crépuscule",r:"SR",p:800,pos:"center 16%"},
 {id:"pb-na-vallee",n:"Vallée de la Fin",r:"R",p:400},
 {id:"pb-na-dessous",n:"Équipe 7 vue d’en bas",r:"SSR",p:1500,pos:"center 60%"},
 {id:"pb-na-style",n:"Équipe 7 en action",r:"SSR",p:1500,pos:"center 8%"},
 {id:"pb-na-cerisiers",n:"Ramen sous les cerisiers",r:"SSR",p:1500,pos:"center 60%"},
 {id:"pb-db-saiyans",n:"Face-à-face de Saiyans",r:"SR",p:800,pos:"center 18%"},
 {id:"pb-db-namek",n:"Planète Namek",r:"R",p:400},
 {id:"pb-db-boules",n:"Dragon Balls sur la ville",r:"R",p:400},
 {id:"pb-db-freezer",n:"La puissance de Freezer",r:"UR",p:3000,pos:"center 68%"},
 /* Dragon Ball (suite) et Bleach */
 {id:"pb-db-bande",n:"La bande de Goku",r:"SSR",p:1500,pos:"center 20%"},
 {id:"pb-db-goku",n:"Goku sur fond orange",r:"SR",p:800,pos:"center 13%"},
 {id:"pb-bl-capitaines",n:"Réunion des capitaines",r:"SSR",p:1500,pos:"center 22%"},
 {id:"pb-bl-ichigo-assis",n:"Ichigo dans la poussière",r:"SR",p:800},
 {id:"pb-bl-ichigo-cape",n:"Cape déchirée",r:"SSR",p:1500,pos:"center 5%"},
 {id:"pb-bl-gotei",n:"Les treize divisions",r:"SSR",p:1500,pos:"center 18%"},
 {id:"pb-bl-equipe",n:"Les compagnons d’Ichigo",r:"SR",p:800,pos:"center 42%"},
 {id:"pb-bl-jaune",n:"Bleach pop",r:"R",p:400,pos:"center 25%"},
 {id:"pb-bl-rukia",n:"Rukia sous la lune",r:"SR",p:800,pos:"center 18%"}];
/* Bannières à débloquer avec des succès (jamais vendues au shop) : voir quests.js (cu:"id"). */
const REW=[
 {id:"pb-ac-bande",n:"Toute la bande",r:"LR",pos:"center 40%"},
 {id:"pb-ac-megumin",n:"Explosion étincelante",r:"UR",pos:"center 30%"},
 {id:"pb-ac-aqua",n:"Éventail divin",r:"UR",pos:"center 25%"},
 {id:"pb-ac-darkness",n:"Surprise de Darkness",r:"UR",pos:"center 22%"},
 {id:"pb-ac-kazuma",n:"Pouvoir de Kazuma",r:"UR",pos:"center 12%"},
 {id:"pb-ac-yunyun",n:"Feux d’artifice",r:"UR",pos:"center 15%"},
 {id:"pb-ac-chris",n:"Voleuse de la nuit",r:"UR",pos:"center 15%"},
 {id:"pb-ac-duo",n:"Explosion en duo",r:"UR",pos:"center 30%"},
 {id:"pb-ac-frieren",n:"Magie millénaire",r:"LR",pos:"center 30%"},
 {id:"pb-ac-fern",n:"Cercles magiques",r:"UR",pos:"72% 0%"},
 {id:"pb-ac-lawkan",n:"Lawine et Kanne",r:"UR",pos:"center 40%"},
 {id:"pb-ac-sense",n:"Boutique des miroirs",r:"UR"}];
REW.forEach(x=>SGCUS.banners.push({id:x.id,n:x.n,bg:`url(assets/images/${x.id}.webp) ${x.pos||"center"}/cover`,free:0,r:x.r,nb:1}));
BANS.forEach(x=>SGCUS.banners.push({id:x.id,n:x.n,bg:`url(assets/images/${x.id}.webp) ${x.pos||"center"}/cover`,free:0,r:x.r,p:x.p}));

const owned=x=>!!(x.free||(S.cus&&S.cus[x.id]));
const find=(l,id)=>l.find(x=>x.id==id&&owned(x))||l[0];
const DEF_IC="red",DEF_BN="pink";

/* ---------- Données du profil (toujours normalisées) ---------- */
function P(){
 const p=(S.prof&&typeof S.prof=="object")?S.prof:(S.prof={});
 p.ic=p.ic||DEF_IC;p.bn=p.bn||DEF_BN;
 if(!Array.isArray(p.team))p.team=[];
 while(p.team.length<4)p.team.push(null);p.team.length=4;
 if(!S.cus||typeof S.cus!="object")S.cus={};
 return p}
const card=x=>{if(!x||!x.n)return null;const c=POOL.find(q=>q.n==x.n);if(!c)return null;
 return(x.sh?(S.sh[c.n]||0)>0:cnt(c.n,0)>0)?{...c,sh:x.sh?1:0}:null};
const ic=()=>find(SGCUS.icons,P().ic),bn=()=>find(SGCUS.banners,P().bn);
const glyph=i=>i.g!==undefined?i.g:"👤";

/* ---------- Statistiques ---------- */
const W={N:1,R:2,SR:4,SSR:8,UR:15,LR:30,SEC:50,Special:80};
function stats(){
 const L=POOL.filter(c=>!["SEC","Special"].includes(c.r)||S.col[c.n]),own=L.filter(c=>S.col[c.n]>0),
  tot=POOL.reduce((s,c)=>s+(+S.col[c.n]||0),0),shT=POOL.reduce((s,c)=>s+(+S.sh[c.n]||0),0),shU=POOL.filter(c=>S.sh[c.n]>0).length,
  /* Niveau : chaque carte différente rapporte de l'XP selon sa rareté (×2 si tu la possèdes en shiny), 10 XP = 1 niveau */
  xp=own.reduce((s,c)=>s+(W[c.r]||1)*(S.sh[c.n]>0?2:1),0);
 return{tot,uni:own.length,all:L.length,shT,shU,xp,lv:1+Math.floor(xp/10),pr:xp%10*10}}

/* ---------- Barre du haut : bouton Profil à gauche, 🔊 et 💾 à droite ---------- */
const _hdr=hdr;
hdr=function(){
 const h=_hdr(),m=h.match(/^<div class="top"><span>([\s\S]*?)<\/span><span>([\s\S]*?)<\/span><\/div>([\s\S]*)$/);
 if(!m)return h;
 const i=ic(),dis=lk()?" disabled":"";
 return `<div class="top ptop"><button id="pbtn" class="pbtn" aria-label="Profil" onclick="profOpen()"${dis} style="background:${i.bg}">${glyph(i)}</button>`+
  `<div class="pcur"><small>${esc(A.name)}</small>${m[1]}</div><span class="pact">${m[2]}</span></div>${m[3]}`};
function pbtn(){const b=document.getElementById("pbtn");if(b){const i=ic();b.style.background=i.bg;b.textContent=glyph(i)}}

/* ---------- Fenêtre de profil ---------- */
const avatar=(i,cl)=>`<span class="pav ${cl||""}" style="background:${i.bg}">${glyph(i)}</span>`;
function head(){return `<div class="pbn" style="background:${bn().bg}">${avatar(ic())}</div>`}
function profOpen(){clk();draw()}
function draw(){
 const p=P(),s=stats(),f=card(p.fav);
 const tm=p.team.map((t,j)=>{const c=card(t);
  return c?`<div onclick="profPick(${j})">${kard(c,0,"")}</div>`:`<div class="slot" onclick="profPick(${j})">＋</div>`}).join("");
 box().innerHTML=`<div class="mb pm prof">${head()}
  <h2 class="pnm">${esc(A.name)}</h2>
  <div class="plv"><b>Niveau ${s.lv}</b><div class="pxb"><i style="width:${s.pr}%"></i></div><small>${s.xp%10}/10 XP vers le niveau ${s.lv+1}</small></div>
  <div class="pst"><span><b>${s.tot}</b>🃏 Cartes<small>${s.uni}/${s.all} différentes</small></span><span><b>${s.shT}</b>✨ Shiny<small>${s.shU} différent${s.shU>1?"s":""}</small></span></div>
  <h3>⭐ Carte préférée</h3>
  ${f?`<div class="big pfav" onclick="profPick('f')">${kard(f,0,"")}</div>`:`<div class="slot pfav0" onclick="profPick('f')">＋<small>Choisir ma carte préférée</small></div>`}
  <h3>⚔️ Mon équipe <small class="hint">(affichage uniquement)</small></h3>
  <div class="team">${tm}</div>
  <div class="fl"><button onclick="profCus()">🎨 Personnaliser</button><button onclick="sgAcc()">⚙️ Compte</button></div>
  <div class="fl"><button onclick="cm2()">Fermer</button></div></div>`}

/* ---------- Choix d'une carte (favorite = 'f', équipe = 0..3) ---------- */
let PRS=null,PRL=[];
function plist(slot){
 const o=["Special","SEC","LR","UR","SSR","SR","R","N"],t=P().team,
  used=new Set(slot=="f"?[]:t.map((x,j)=>x&&j!==slot?x.n+"|"+(x.sh?1:0):null).filter(Boolean)),l=[];
 POOL.forEach(c=>{if(cnt(c.n,0)>0&&!used.has(c.n+"|0"))l.push({...c,sh:0});if(cnt(c.n,1)>0&&!used.has(c.n+"|1"))l.push({...c,sh:1})});
 return l.sort((a,b)=>o.indexOf(a.r)-o.indexOf(b.r)||(a.b||0)-(b.b||0)||b.sh-a.sh)}
function profPick(slot){clk();PRS=slot;PRL=plist(slot);const cur=slot=="f"?P().fav:P().team[slot];
 box().innerHTML=`<div class="mb pm"><h2>${slot=="f"?"⭐ Carte préférée":"⚔️ Équipe · emplacement "+(slot+1)}</h2>
  ${PRL.length?`<p class="hint">Touche une carte pour la choisir</p><div class="grid pgr">${PRL.map((c,i)=>`<div onclick="profSet(${i})">${kard(c,0,"")}</div>`).join("")}</div>`:`<p class="hint">Tu ne possèdes aucune carte disponible pour l’instant.</p>`}
  <div class="fl">${cur?`<button onclick="profClr()">Retirer</button>`:""}<button onclick="profOpen()">← Retour</button></div></div>`}
function profSet(i){const c=PRL[i];if(!c)return;const v={n:c.n,sh:c.sh?1:0},p=P();
 if(PRS=="f")p.fav=v;else p.team[PRS]=v;save();clk();draw()}
function profClr(){const p=P();if(PRS=="f")p.fav=null;else p.team[PRS]=null;save();clk();draw()}

/* ---------- Personnalisation de l'icône et de la bannière ---------- */
function sw(kind,l,cur){return l.map(x=>owned(x)
 ?`<button class="sw${x.id==cur?" on":""}" title="${esc(x.n)}" aria-label="${esc(x.n)}" style="background:${x.bg}" onclick="profCh('${kind}','${x.id}')">${kind=="ic"?glyph(x):""}</button>`
 :"").join("")}   /* seules les icônes / bannières possédées sont affichées */
function profCus(){clk();
 box().innerHTML=`<div class="mb pm prof">${head()}<h2>🎨 Personnaliser</h2>
  <h3>Icône</h3><div class="psw">${sw("ic",SGCUS.icons,ic().id)}</div>
  <h3>Bannière</h3><div class="psw bnr">${sw("bn",SGCUS.banners,bn().id)}</div>
  <p class="hint">Seules tes icônes et bannières sont affichées : achète-en dans le shop (onglet Customisation) ou gagne des bannières avec les succès.</p>
  <div class="fl"><button onclick="profOpen()">← Retour</button></div></div>`}
function profCh(kind,id){const p=P();if(kind=="ic")p.ic=id;else p.bn=id;save();clk();pbtn();profCus()}

Object.assign(window,{profOpen,profPick,profSet,profClr,profCus,profCh});

/* ---------- Shop : nouvel onglet « Customisation » (vide pour le moment) ---------- */
const _shop=shopHTML;
shopHTML=function(){
 const cus=SHT=="cus",tb=`<button class="${cus?"on":""}" onclick="shSub('cus')">🖌️<br>Customisation</button>`;
 let h;
 if(cus){SHT="skin";try{h=_shop()}finally{SHT="cus"}}else h=_shop();
 const K='</div><p class="hint">',a=h.indexOf(K);
 if(a<0)return h;
 let hd=h.slice(0,a);
 if(cus)hd=hd.replace(/class="on"/g,'class=""');
 hd+=tb;
 if(!cus)return hd+h.slice(a);
 const e=h.indexOf("</p>",a),f=h.lastIndexOf('<div class="fl">');
 return hd+h.slice(a,e+4)+cusHTML()+(f>e?h.slice(f):"")};

/* ---------- Shop : 4 icônes + 4 bannières tirées au hasard, renouvelées toutes les 12 h comme le reste du shop ----------
   (tirage enregistré dans S.shop.cus : il est remis à zéro avec le shop). La plus rare de chaque liste est mise en valeur. */
const RO=["LR","UR","SSR","SR","R","N"],NIC=5,NBN=4;   /* 5 icônes (1 en grand + 4 en grille) et 4 bannières à chaque rotation */
const bySort=(a,b)=>RO.indexOf(a.r)-RO.indexOf(b.r)||b.p-a.p;
function cusPick(){
 const sh=shopGen();
 if(!sh.cus||!Array.isArray(sh.cus.ic)||!Array.isArray(sh.cus.bn)){
  sh.cus={ic:shuf(PICS.map(x=>x.id)).slice(0,NIC),bn:shuf(BANS.map(x=>x.id)).slice(0,NBN)};save()}
 const get=(ids,l)=>ids.map(id=>l.find(i=>i.id==id)).filter(Boolean).sort(bySort);
 return{ic:get(sh.cus.ic,SGCUS.icons),bn:get(sh.cus.bn,SGCUS.banners)}}
const tag='<em class="shtag">⭐ La plus rare du shop</em>';
function cusHTML(){
 const{ic:li,bn:lb}=cusPick(),cur=P().ic,curB=P().bn,col=x=>R[x.r].p||R[x.r].c;
 const icons=li.map((x,ix)=>{const own=owned(x),eq=cur==x.id;
  return `<div class="itt ${x.r}${ix==0?" top":""}" style="--rc:${col(x)}">${ix==0?tag:""}<em class="irb">${x.r}</em><i><span class="cuic" style="background:${x.bg}"></span></i><b>${esc(x.n)}</b>`+
   (own?`<small class="own">Possédée</small><button class="shb${eq?" done":""}" ${eq?"disabled":""} onclick="cusEq('ic','${x.id}')">${eq?"Équipée ✓":"Équiper"}</button>`
       :`<small class="own">Icône de profil</small><button class="shb" ${S.em<x.p?"disabled":""} onclick="cusBuy('${x.id}')">💚 ${x.p}</button>`)+`</div>`}).join("");
 const bans=lb.map((x,ix)=>{const own=owned(x),eq=curB==x.id;
  return `<div class="cubn ${x.r}${ix==0?" top":""}" style="--rc:${col(x)}">${ix==0?tag:""}<div class="im" style="background:${x.bg}"><em class="irb">${x.r}</em></div>`+
   `<div class="bd"><b>${esc(x.n)}</b>`+
   (own?`<button class="shb${eq?" done":""}" ${eq?"disabled":""} onclick="cusEq('bn','${x.id}')">${eq?"Équipée ✓":"Équiper"}</button>`
       :`<button class="shb" ${S.em<x.p?"disabled":""} onclick="cusBuy('${x.id}')">💚 ${x.p}</button>`)+`</div></div>`}).join("");
 return `<h4 class="bh">🖼️ Icônes de profil</h4><div class="shg it3">${icons}</div><h4 class="bh">🎞️ Bannières de profil</h4><div class="cubl">${bans}</div>`}
const cusFind=id=>SGCUS.icons.find(i=>i.id==id)||SGCUS.banners.find(i=>i.id==id);
function cusBuy(id){const x=cusFind(id);if(!x||x.free||owned(x))return;if((S.em||0)<x.p){try{sfx("no")}catch(e){}return}
 S.em-=x.p;P();S.cus[id]=1;save();try{coin()}catch(e){}try{window.SGQ&&SGQ.emit("buy")}catch(e){}render()}
function cusEq(kind,id){const x=cusFind(id);if(!x||!owned(x))return;const p=P();if(kind=="bn")p.bn=id;else p.ic=id;save();clk();render()}
Object.assign(window,{cusBuy,cusEq});

/* ---------- Inventaire complet du compte administrateur ---------- */
/* Réappliqué à chaque connexion : ne concerne que les comptes ADM (camde49 en local, ou compte en ligne avec la clé admin).
   Le statut admin Supabase arrive après un appel réseau : s'il tombe après le chargement du jeu, l'évènement « sg-admin » rejoue l'attribution. */
function grantAdminEverything(){
 if(typeof ADM!=="function"||!ADM())return;
 try{
  S.col=S.col&&typeof S.col==="object"?S.col:{};
  S.sh=S.sh&&typeof S.sh==="object"?S.sh:{};
  S.lv=S.lv&&typeof S.lv==="object"?S.lv:{};
  S.sk=S.sk&&typeof S.sk==="object"?S.sk:{};
  S.it=S.it&&typeof S.it==="object"?S.it:{};
  S.cus=S.cus&&typeof S.cus==="object"?S.cus:{};
  (POOL||[]).forEach(c=>{
   if(!c||!c.n)return;
   S.sh[c.n]=Math.max(1,+S.sh[c.n]||0);
   /* S.col compte le stock total, shiny inclus : +1 garantit une version normale. */
   S.col[c.n]=Math.max(2,+S.col[c.n]||0,S.sh[c.n]+1);
   S.lv[c.n]={l:100,x:0};
  });
  (SKINS||[]).forEach(k=>{if(k&&k.id)S.sk[k.id]=1});
  (ITEMS||[]).forEach(i=>{if(i&&i.id)S.it[i.id]=99});
  [...SGCUS.icons,...SGCUS.banners].forEach(x=>{if(x&&x.id)S.cus[x.id]=1});
  S.d=999999999;
  S.em=999999999;
  if(S.rt&&typeof S.rt==="object")Object.keys(S.rt).forEach(k=>S.rt[k]=999999);
  if(typeof save==="function")save();
  if(typeof window.qAdmin==="function")window.qAdmin();
 }catch(e){console.error("[admin] attribution des contenus",e)}
}
grantAdminEverything();
window.addEventListener("sg-admin",()=>{grantAdminEverything();try{render()}catch(e){}});

})();
