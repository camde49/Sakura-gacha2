/* Battle Pass : objets Genshin, skins, cartes spéciales. Charger juste après bp-rewards.js. */
(function(){
"use strict";
if(typeof S=="undefined"||typeof ITEMS=="undefined"||typeof POOL=="undefined")return;
const A="assets/images/",CS=document.createElement("style");let css="";

/* ---------- Objets ---------- */
ITEMS.push({id:"oeuf_teyvat",name:"Œuf frit de Teyvat",e:"🍳",p:0,r:"LR",s:{},d:"Après un K.O. : revient au tour suivant avec 50 % des PV (1 fois par combat)"},
 {id:"delice_adepte",name:"Délice de l’Adepte",e:"🍲",p:0,r:"LR",s:{},d:"Les bonus d’ATK reçus sont 25 % plus efficaces"});
/* fixIt() a tourné avant l'ajout de ces objets : on les remet sur les cartes qui les portaient */
try{const old=JSON.parse(localStorage.getItem(K)).ci||{};for(const n in old)if((old[n]||[]).some(x=>x=="oeuf_teyvat"||x=="delice_adepte"))(S.ci=S.ci||{})[n]=old[n];fixIt()}catch(e){}
const _apply=applyIt;
applyIt=function(u,ids){const r=_apply.apply(this,arguments);if(ids&&ids.includes("oeuf_teyvat"))r.bpo=1;if(ids&&ids.includes("delice_adepte"))r.bpa=1;return r};
const _eatk=eatk;   /* u.o = stats de début de combat : tout ce qui dépasse est un bonus */
eatk=function(u){const v=_eatk(u),base=u.o&&u.o.atk;return u.bpa&&base&&v>base?v+(v-base)*.25:v};
const _ko=ko;
ko=function(u){const was=u.dead,r=_ko.apply(this,arguments);if(!was&&u.dead&&u.bpo&&!u.bpu)u.bpw=1;return r};
const _tick=kzTick;
kzTick=function(){const r=_tick.apply(this,arguments);
 if(B)[...B.P,...B.E].forEach(u=>{if(!u.bpw)return;u.bpw=0;if(!u.dead)return;u.bpu=1;u.dead=0;u.hp=Math.round(u.mh*.5);u.imm=u.frz=u.brn=0;u.fx="🍳 "+u.hp;B.log.push(`🍳 ${u.n} revient à la vie avec 50 % de ses PV`)});
 return r};

/* ---------- Cartes spéciales : STATS, ATTAQUES ET PASSIFS PROVISOIRES ---------- */
if(!R.Special)R.Special=Object.assign({},R.SEC,{w:0});   /* poids 0 : jamais tirée au gacha */
const PB=Math.max(0,BN.findIndex(b=>b.i=="bimg3"));
const CARDS={bennett:["Bennett","Bn","🔥","webp"],yelan:["Yelan","Ye","💧","webp"],arlecchino:["Arlecchino","Ar","🩸","gif"]};
Object.values(CARDS).forEach(([n,c,e,ext])=>{
 if(POOL.some(x=>x.n==n))return;
 POOL.push({n,e,r:"Special",a:8,h:8,b:PB,s:"✨",kit:1});
 KITS[n]={mh:100,atk:60,spa:60,def:60,sdf:60,spd:55,ps:[],mv:[{k:0,t:"p",nm:"Attaque (provisoire)",pw:45},{k:1,t:"s",nm:"Compétence (provisoire)",pw:80,cd:3},{k:2,t:"s",nm:"Ultime (provisoire)",pw:140}]};
 ART[n]={n:"perm"+c,s:"perm"+c+"s"};
 css+=`.perm${c}{background-image:url(${A}perm${c}.webp)}.perm${c}s{background-image:url(${A}perm${c}s.${ext})}`});

/* ---------- Skins ---------- */
const SK={vegeta:"Vegeta (Saiyan Saga)",goku:"Goku (Namek Saga)",zoro:"Zoro (Enies Lobby)"};
for(const id in SK){SKINS.push({id:"bp_"+id,c:SK[id],name:"Skin Battle Pass",n:"bpsk_"+id,p:2000,a:1,nb:1});css+=`.bpsk_${id}{background-image:url(${A}bp/skin-${id}.gif)}`}
CS.textContent=css;document.head.appendChild(CS);

/* ---------- Remise (récompenses déjà récupérées incluses) ---------- */
function give(){
 const st=window.BP&&BP.state;if(!st||!st.rewards)return;const done=S.bpDone||(S.bpDone={});let n=0;
 [["f",st.cf],["p",st.cp]].forEach(([t,a])=>(a||[]).forEach(l=>{const r=(st.rewards[l-1]||{})[t];if(!r||done[t+l])return;
  if(r.k=="item")S.it[r.id]=(S.it[r.id]||0)+1;
  else if(r.k=="skin")S.sk["bp_"+r.id]=1;
  else if((r.k=="card"||r.k=="shiny")&&CARDS[r.id]){const name=CARDS[r.id][0];
   if(r.k=="shiny"){S.sh[name]=(S.sh[name]||0)+1;S.col[name]=S.col[name]||1}else S.col[name]=(S.col[name]||0)+1}
  else return;
  done[t+l]=1;n++}));
 if(n)save()}
setInterval(give,1000);
})();
