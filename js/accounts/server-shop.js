/* Boutique de cartes tenue par le serveur — version /test/ uniquement (window.SG_TEST).
   Le serveur choisit les 7 offres du créneau, fixe les prix, débite les 💚 et enregistre la carte (sg_shop / sg_shop_buy).
   À charger en dernier (postLogin) : après quests.js, raid.js et dungeon-shop.js, qui enveloppent shopGen / buyCard. */
(function(){
"use strict";
if(!(window.SG_TEST&&window.SGE&&SGE.on&&SGE.shop)||typeof shopGen!="function"||typeof buyCard!="function")return;
let SV=null,busy=0,loading=0,retryAt=0;
const paint=()=>{if(TAB=="shop"&&!(typeof B!="undefined"&&B))render()};

/* recopie les offres du serveur dans le shop local (les autres rayons ne changent pas) */
function apply(sh){
 if(!sh||!SV||SV.slot!==sh.slot)return;
 sh.cards=SV.cards.map(o=>o.n);sh.bought=sh.bought||{};
 SV.cards.forEach((o,i)=>{if(o.b)sh.bought["c"+i]=1;else delete sh.bought["c"+i]})}

async function load(){
 if(loading||Date.now()<retryAt)return;loading=1;
 try{const r=await SGE.shop();if(r&&r.ok){SV=r;save();paint()}
  retryAt=Date.now()+15000}                      /* évite de reboucler si l'horloge du téléphone est décalée */
 catch(e){console.warn("[boutique serveur] injoignable",e);retryAt=Date.now()+15000}
 finally{loading=0}}

const _gen=shopGen;
shopGen=function(){const sh=_gen.apply(this,arguments);
 if(SV&&SV.slot===sh.slot)apply(sh);else load();
 return sh};

buyCard=async function(i){
 const sh=shopGen();
 if(busy)return;
 if(!SV||SV.slot!==sh.slot){sfx("no");load();return}   /* offres pas encore reçues : pas d'achat au prix local */
 const o=SV.cards[i];if(!o||o.b)return;
 if((S.em||0)<o.p){sfx("no");return}
 busy=1;
 try{const r=await SGE.shopBuy(SV.slot,i);
  if(r&&r.ok){o.b=true;S.col[r.n]=(S.col[r.n]||0)+1;apply(shopGen());save();coin();
   try{window.SGQ&&(SGQ.emit("buy"),SGQ.emit("buycard"))}catch(e){}}
  else{sfx("no");SV=null;retryAt=0;load()}}
 catch(e){console.warn("[boutique serveur] achat impossible",e);sfx("no")}
 finally{busy=0;paint()}};

load();
})();
