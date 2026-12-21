/* =====================================================================
   ÉQUIPEMENTS — DONNÉES (sets, raretés, stats, économie, illustrations SVG dessinées)
   Fichier de données pur : aucun accès à l'état du jeu. Publie window.EQD.
   Pour AJOUTER un set : une entrée dans SETS + son id dans DUNGEONS.main.sets (ou un nouveau donjon).
   Set limité : renseigner lim:{from:"2027-01-01",until:"2027-02-01"} (dates ISO, UTC) → boîte vendue/lâchée seulement dans la fenêtre.
   Pour AJOUTER un donjon : une entrée dans DUNGEONS (sets, poids, chances de drop). Équilibrage : tout est dans CFG.
   ===================================================================== */
(function(){
"use strict";

/* ---------- Emplacements ---------- */
const SLOTS=[
 {id:"flower",n:"Fleur"},{id:"feather",n:"Plume"},{id:"hourglass",n:"Sablier"},
 {id:"goblet",n:"Coupe"},{id:"necklace",n:"Collier"},{id:"crown",n:"Couronne"}];

/* ---------- Statistiques : clé = stat du moteur (+ "%" pour pourcentage) ---------- */
const STAT={mh:"PV",atk:"ATK",spa:"ATK spé.",def:"Défense",sdf:"Déf. spé.",spd:"Vitesse"};
const STATS=["mh","atk","spa","def","sdf","spd"];
const isP=k=>k.endsWith("%"),baseK=k=>k.replace("%","");
const statName=k=>STAT[baseK(k)]+(isP(k)?" %":"");
const fmtV=(k,v)=>"+"+(isP(k)||baseK(k)=="spd"?(Math.round(v*10)/10):Math.round(v))+(isP(k)?" %":"");

/* ---------- Raretés ---------- (smax : sous-stats max · s0 : sous-stats au départ · mm : coeff. stat principale · rm : coeff. des jets) */
const RAR={
 R:  {n:"Rare",c:"#4da3ff",smax:3,s0:[2,2],mm:.70,rm:.75,lvl:.60,rec:30},
 SR: {n:"Épique",c:"#c36bff",smax:4,s0:[2,2],mm:.82,rm:.88,lvl:.80,rec:60},
 SSR:{n:"Légendaire",c:"#ffcf4a",smax:4,s0:[3,3],mm:.92,rm:1,lvl:1,rec:120},
 UR: {n:"Mythique",c:"#ff5ad1",smax:4,s0:[3,4],mm:1,rm:1.15,lvl:1.3,rec:220}};
const RK=["R","SR","SSR","UR"];

/* ---------- Stat principale : valeurs niveau 0 → niveau 15 (rareté UR), puis × RAR.mm ---------- */
const MAIN={
 mh:[70,520],atk:[10,95],spa:[10,95],def:[5,42],sdf:[5,42],spd:[3,15],
 "mh%":[4,26],"atk%":[4,26],"spa%":[4,26],"def%":[5,32],"sdf%":[5,32],"spd%":[3,16]};
const MAIN_OPT={   /* stats principales possibles par emplacement */
 flower:["mh"],feather:["atk","spa"],
 hourglass:["atk%","spa%","mh%","def%","sdf%"],goblet:["atk%","spa%","mh%","def%","sdf%"],
 necklace:["atk%","spa%","mh%","def%","sdf%"],crown:["spd","atk%","spa%","mh%","def%","sdf%"]};
/* ---------- Sous-stats : valeur d'un jet (rareté UR ×1) et poids de tirage ---------- */
const SUB={
 mh:[42,10],atk:[6,10],spa:[6,10],def:[3,10],sdf:[3,10],spd:[1.6,4],
 "mh%":[2.2,10],"atk%":[2.2,10],"spa%":[2.2,10],"def%":[2.8,10],"sdf%":[2.8,10],"spd%":[1.6,4]};

const CFG={
 nerf:.65,                                  /* coefficient global des stats de pièces (principale + sous-stats), appliqué aussi aux pièces déjà obtenues */
 maxLv:15,stepLv:3,                         /* amélioration d'une sous-stat tous les 3 niveaux */
 rollMin:.8,rollMax:1.2,                    /* variation aléatoire d'un jet */
 urFour:.25,                                /* chance qu'un UR démarre avec 4 sous-stats */
 upg:[30,45,60,80,100,130,160,200,240,290,350,420,500,600,720],   /* Éclats pour passer du niveau n à n+1 (× coeff. de rareté) */
 core:{3:1,6:1,9:2,12:2,15:3},              /* Noyaux de forge exigés pour atteindre ces niveaux (là où une sous-stat évolue) */
 refund:.5,                                 /* part des Éclats investis rendue au recyclage */
 coreRec:{R:0,SR:0,SSR:1,UR:2},             /* Noyaux rendus au recyclage selon la rareté */
 drop:{R:58,SR:30,SSR:10,UR:2},             /* poids de rareté : drops normaux du donjon */
 dropBoss:{R:28,SR:42,SSR:24,UR:6},         /* drops de boss */
 box:{R:48,SR:34,SSR:15,UR:3},              /* poids de rareté : boîtes de set */
 /* par type de salle : chance d'équipement, Éclats [min,max], chance de Noyau */
 room:{combat:{eq:.07,sh:[8,14],co:.03},mini:{eq:.22,sh:[18,26],co:.10},elite:{eq:.38,sh:[24,34],co:.16},
       boss:{eq:1,sh:[45,65],co:1},def:{eq:.07,sh:[8,14],co:.03}},
 bonusMul:2,                                /* salle bonus : récompenses ×2 */
 boxPrice:30,                               /* 🏅 par boîte de set */
 shop:[{id:"sh100",t:"shard",per:100,price:12},{id:"core1",t:"core",per:1,price:20}]   /* achats illimités en 🏅 */
};

/* ---------- Sets ---------- (pal : a principal · b ombre · c lumière · g halo · m : motif de l'emblème) */
const SETS={
 berserk:{n:"Berserker écarlate",theme:"Dégâts et agressivité",m:"flame",pal:{a:"#e0243b",b:"#4a0712",c:"#ffb0a0",g:"#ff3b3b"},
  b2:{txt:"+8 % ATK",mods:{atk:8}},
  b4:{txt:"+12 % de dégâts infligés quand les PV sont sous 50 %"},
  ps:{txt:"Première fois sous 30 % de PV dans un combat : +10 % ATK pendant 3 tours"}},
 predator:{n:"Prédateur silencieux",theme:"Vitesse et assassinats",m:"claws",pal:{a:"#22b894",b:"#06312c",c:"#a6f7e2",g:"#20e0b0"},
  b2:{txt:"+6 % Vitesse",mods:{spd:6}},
  b4:{txt:"+10 % de dégâts contre les ennemis sous 50 % de PV"},
  ps:{txt:"Après avoir éliminé un adversaire : +12 % Vitesse pendant 2 tours"}},
 arcane:{n:"Arcaniste suprême",theme:"Attaques spéciales",m:"star4",pal:{a:"#8a5cff",b:"#220f4d",c:"#dccaff",g:"#b48cff"},
  b2:{txt:"+9 % ATK spécial",mods:{spa:9}},
  b4:{txt:"+12 % de dégâts des attaques spéciales"},
  ps:{txt:"Après une attaque spéciale, la suivante inflige +15 % (une sur deux au maximum)"}},
 fortress:{n:"Forteresse éternelle",theme:"Tank et résistance",m:"shield",pal:{a:"#9fa9b8",b:"#262e3b",c:"#e4ebf5",g:"#7fb2ff"},
  b2:{txt:"+9 % PV",mods:{mh:9}},
  b4:{txt:"+9 % Défense et Défense spéciale",mods:{def:9,sdf:9}},
  ps:{txt:"Première fois sous 40 % de PV dans un combat : −12 % de dégâts reçus pendant 3 tours"}},
 celest:{n:"Régénération céleste",theme:"Survie et récupération",m:"leaf",pal:{a:"#4fd68a",b:"#0b3f27",c:"#d2ffe6",g:"#7dffb5"},
  b2:{txt:"+8 % PV",mods:{mh:8}},
  b4:{txt:"+10 % de soins reçus"},
  ps:{txt:"Quand le personnage se soigne lui-même : −5 % de dégâts reçus pendant 2 tours"}},
 sovereign:{n:"Souverain des ultimes",theme:"Attaques ultimes",m:"nova",pal:{a:"#2fa8ff",b:"#08305a",c:"#c4ecff",g:"#5fd0ff"},
  b2:{txt:"+8 % ATK",mods:{atk:8}},
  b4:{txt:"+12 % de dégâts des attaques ultimes"},
  ps:{txt:"Après une attaque ultime : +10 % de dégâts pendant 2 tours"}},
 void:{n:"Contre-attaque du néant",theme:"Riposte et punition",m:"void",pal:{a:"#7b3fd0",b:"#150a2e",c:"#f0a6ff",g:"#d23bff"},
  b2:{txt:"+8 % Défense",mods:{def:8}},
  b4:{txt:"+10 % ATK une fois que le personnage a subi des dégâts"},
  ps:{txt:"Après avoir reçu une attaque ennemie, la prochaine attaque inflige +15 % (recharge : 2 tours)"}},
 emperor:{n:"Empereur du champ de bataille",theme:"Polyvalence et longs combats",m:"laurel",pal:{a:"#e8b53a",b:"#52340a",c:"#fff0b3",g:"#ffd45a"},
  b2:{txt:"+5 % ATK et +5 % PV",mods:{atk:5,mh:5}},
  b4:{txt:"Après chaque tour complet : +2 % ATK cumulable (maximum +10 %)"},
  ps:{txt:"Les bonus cumulés disparaissent à la fin du combat"}}
};
/* Données propres à l'exécution : lim (set limité), src (origine). Un set sans lim est permanent. */
Object.keys(SETS).forEach(k=>{SETS[k].id=k;SETS[k].lim=SETS[k].lim||null});

/* ---------- Donjons : quels sets y tombent (un seul donjon pour l'instant) ---------- */
const DUNGEONS={main:{id:"main",n:"Double Donjon",sets:Object.keys(SETS),w:null}};   /* w : poids par set (null = uniforme) */

const nowOk=(lim,t)=>{if(!lim)return true;t=t||Date.now();const f=lim.from?Date.parse(lim.from):-Infinity,u=lim.until?Date.parse(lim.until):Infinity;return t>=f&&t<u};
const setActive=id=>{const s=SETS[id];return !!s&&nowOk(s.lim)};
/* Boîtes : une par set. exclusive/limited gèrent les boîtes temporaires (lim propre à la boîte, sinon celle du set). */
const boxes=()=>Object.keys(SETS).map(id=>({id:"box_"+id,set:id,price:(SETS[id].boxPrice||CFG.boxPrice),lim:SETS[id].boxLim||SETS[id].lim})).filter(b=>nowOk(b.lim));

/* =====================================================================
   ILLUSTRATIONS (SVG dessiné, aucun emoji)
   ===================================================================== */
let U=0;
const motif=(m,P,x,y,s)=>{
 const f=`fill="${P.c}" stroke="${P.b}" stroke-width="1.4" stroke-linejoin="round"`,L=`fill="none" stroke="${P.c}" stroke-width="2.4" stroke-linecap="round"`,t=`transform="translate(${x} ${y}) scale(${s})"`;
 const M={
  flame:`<path ${f} d="M0 -10 C4 -5 8 -2 7 4 C6 9 -6 9 -7 4 C-8 0 -4 -2 -2 -7 C-1 -5 0 -7 0 -10Z"/><path d="M0 0 C3 3 3 7 0 7 C-3 7 -3 3 0 0Z" fill="${P.a}"/>`,
  claws:`<path ${L} d="M-8 -9 L-4 9 M-1 -10 L3 10 M6 -9 L10 9"/>`,
  star4:`<path ${f} d="M0 -10 L2.4 -2.4 L10 0 L2.4 2.4 L0 10 L-2.4 2.4 L-10 0 L-2.4 -2.4Z"/><circle r="2" fill="${P.a}"/>`,
  shield:`<path ${f} d="M0 -10 L8.5 -6.5 V1 C8.5 6.5 3.5 9.5 0 11 C-3.5 9.5 -8.5 6.5 -8.5 1 V-6.5Z"/><path d="M0 -6 V8 M-5 0 H5" stroke="${P.a}" stroke-width="2"/>`,
  leaf:`<path ${f} d="M0 -10 C8 -6 9 3 0 10 C-9 3 -8 -6 0 -10Z"/><path d="M0 -6 V8" stroke="${P.a}" stroke-width="1.8"/>`,
  nova:`<path ${f} d="M0 -11 L2 -4 L9 -8 L5 -2 L11 0 L5 2 L9 8 L2 4 L0 11 L-2 4 L-9 8 L-5 2 L-11 0 L-5 -2 L-9 -8 L-2 -4Z"/><circle r="2.6" fill="${P.a}"/>`,
  void:`<circle r="7.5" fill="none" stroke="${P.c}" stroke-width="2.4"/><path ${L} d="M-6 7 L7 -7"/><circle r="2" fill="${P.c}"/>`,
  laurel:`<path ${L} d="M-8 5 C-11 -2 -8 -8 -3 -10 M8 5 C11 -2 8 -8 3 -10"/><circle cy="-1" r="3.6" ${f}/><path d="M-3 8 H3" stroke="${P.c}" stroke-width="2.4" stroke-linecap="round"/>`};
 return `<g ${t}>${M[m]||""}</g>`};

function slotBody(slot,P,g,st,sm){
 const mo=(x,y,s)=>motif(sm,P,x,y,s);
 switch(slot){
  case"flower":{let p="";for(let i=0;i<5;i++)p+=`<ellipse cx="32" cy="17.5" rx="8.5" ry="13" transform="rotate(${i*72} 32 32)" fill="${g}" ${st}/>`;
   return p+`<circle cx="32" cy="32" r="8" fill="${P.b}" stroke="${P.c}" stroke-width="1.6"/>`+mo(32,32,.5)}
  case"feather":return `<path d="M13 53 C8 31 27 7 53 9 C52 31 37 49 13 53Z" fill="${g}" ${st}/><path d="M13 53 L50 12" stroke="${P.c}" stroke-width="2.4" stroke-linecap="round"/><path d="M22 43 L31 39 M27 36 L38 31 M33 29 L43 24 M24 46 L33 46 M30 40 L40 38" stroke="${P.b}" stroke-width="1.5" stroke-linecap="round" opacity=".55"/><circle cx="16" cy="50" r="2.4" fill="${P.c}"/>`+mo(40,36,.45);
  case"hourglass":return `<path d="M18 14 H46 C46 26 36 29 36 32 C36 35 46 38 46 50 H18 C18 38 28 35 28 32 C28 29 18 26 18 14Z" fill="rgba(255,255,255,.13)" stroke="${P.c}" stroke-width="2"/><path d="M22 16 H42 C41 23 35 26 32 28 C29 26 23 23 22 16Z" fill="${g}"/><path d="M24 49 H40 C39 43 35 40 32 39 C29 40 25 43 24 49Z" fill="${g}"/><rect x="12" y="8" width="40" height="7" rx="3" fill="${g}" ${st}/><rect x="12" y="49" width="40" height="7" rx="3" fill="${g}" ${st}/>`+mo(32,32,.34);
  case"goblet":return `<path d="M15 10 H49 C49 29 41 37 32 37 C23 37 15 29 15 10Z" fill="${g}" ${st}/><rect x="13" y="7" width="38" height="6" rx="3" fill="${P.c}" ${st}/><rect x="28.5" y="36" width="7" height="12" fill="${g}" ${st}/><path d="M19 55 C19 49 26 48 32 48 C38 48 45 49 45 55Z" fill="${g}" ${st}/>`+mo(32,22,.85);
  case"necklace":return `<path d="M10 9 C12 36 23 42 32 42 C41 42 52 36 54 9" fill="none" stroke="${P.c}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="3.4 2.4"/><circle cx="32" cy="41" r="3.2" fill="${P.c}" ${st}/><path d="M32 40 L43 51 L32 62 L21 51Z" fill="${g}" ${st}/>`+mo(32,51,.5);
  default:return `<path d="M9 49 L7 19 L22 32 L32 13 L42 32 L57 19 L55 49Z" fill="${g}" ${st}/><rect x="9" y="46" width="46" height="9" rx="3" fill="${P.c}" ${st}/><circle cx="7" cy="19" r="3.2" fill="${P.c}" ${st}/><circle cx="32" cy="13" r="3.4" fill="${P.c}" ${st}/><circle cx="57" cy="19" r="3.2" fill="${P.c}" ${st}/>`+mo(32,35,.6)}}

/* icon(slot, setId, px) : illustration d'une pièce */
function icon(slot,setId,px){
 const S=SETS[setId]||SETS.berserk,P=S.pal,u="eq"+(++U);
 const g=`url(#${u}a)`,st=`stroke="${P.b}" stroke-width="1.7" stroke-linejoin="round"`;
 return `<svg class="eqi" viewBox="0 0 64 64" width="${px||48}" height="${px||48}" aria-hidden="true"><defs><linearGradient id="${u}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.c}"/><stop offset=".45" stop-color="${P.a}"/><stop offset="1" stop-color="${P.b}"/></linearGradient><radialGradient id="${u}g"><stop offset="0" stop-color="${P.g}" stop-opacity=".55"/><stop offset="1" stop-color="${P.g}" stop-opacity="0"/></radialGradient></defs><circle cx="32" cy="32" r="31" fill="url(#${u}g)"/>${slotBody(slot,P,g,st,S.m)}</svg>`}

/* emblème d'un set (pastille ronde) */
function setIcon(setId,px){
 const S=SETS[setId]||SETS.berserk,P=S.pal,u="es"+(++U);
 return `<svg class="eqi" viewBox="0 0 64 64" width="${px||36}" height="${px||36}" aria-hidden="true"><defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.a}"/><stop offset="1" stop-color="${P.b}"/></linearGradient></defs><circle cx="32" cy="32" r="29" fill="url(#${u})" stroke="${P.c}" stroke-width="2.5"/><circle cx="32" cy="32" r="23" fill="none" stroke="${P.c}" stroke-width="1" opacity=".5"/>${motif(S.m,P,32,32,1.55)}</svg>`}

/* boîte de set (coffret) */
function boxIcon(setId,px){
 const S=SETS[setId]||SETS.berserk,P=S.pal,u="eb"+(++U);
 return `<svg class="eqi" viewBox="0 0 64 64" width="${px||48}" height="${px||48}" aria-hidden="true"><defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${P.c}"/><stop offset=".4" stop-color="${P.a}"/><stop offset="1" stop-color="${P.b}"/></linearGradient></defs><ellipse cx="32" cy="57" rx="22" ry="4" fill="#000" opacity=".35"/><path d="M8 26 H56 V52 C56 54 54 56 52 56 H12 C10 56 8 54 8 52Z" fill="url(#${u})" stroke="${P.b}" stroke-width="1.8"/><path d="M6 26 C6 15 14 9 32 9 C50 9 58 15 58 26Z" fill="url(#${u})" stroke="${P.b}" stroke-width="1.8"/><rect x="5" y="24" width="54" height="5" rx="2" fill="${P.c}" stroke="${P.b}" stroke-width="1.4"/><rect x="28" y="22" width="8" height="13" rx="2" fill="${P.c}" stroke="${P.b}" stroke-width="1.4"/>${motif(S.m,P,32,43,.8)}</svg>`}

/* matériaux : shard (Éclat runique) · core (Noyau de forge) */
function matIcon(k,px){
 const u="em"+(++U);
 const D={shard:["#bfe8ff","#4aa8ff","#12356b",`<path d="M32 6 L48 22 L40 56 L24 56 L16 22Z" fill="url(#${u})" stroke="#0b2a58" stroke-width="1.8" stroke-linejoin="round"/><path d="M32 6 L32 56 M16 22 H48 M32 6 L40 22 L32 56 L24 22Z" stroke="#e8f6ff" stroke-width="1.2" fill="none" opacity=".7"/>`],
  core:["#ffe9a8","#ff9d2e","#5a2400",`<circle cx="32" cy="32" r="19" fill="url(#${u})" stroke="#4a1d00" stroke-width="1.8"/><ellipse cx="32" cy="32" rx="26" ry="8" transform="rotate(-24 32 32)" fill="none" stroke="#ffd27a" stroke-width="2.6"/><circle cx="32" cy="32" r="7" fill="#fff4d0" opacity=".85"/>`]}[k]||["#fff","#aaa","#333",""];
 return `<svg class="eqi" viewBox="0 0 64 64" width="${px||24}" height="${px||24}" aria-hidden="true"><defs><linearGradient id="${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${D[0]}"/><stop offset=".5" stop-color="${D[1]}"/><stop offset="1" stop-color="${D[2]}"/></linearGradient></defs>${D[3]}</svg>`}

window.EQD=Object.freeze({SLOTS,STAT,STATS,RAR,RK,MAIN,MAIN_OPT,SUB,CFG,SETS,DUNGEONS,isP,baseK,statName,fmtV,nowOk,setActive,boxes,icon,setIcon,boxIcon,matIcon,
 slotName:id=>(SLOTS.find(s=>s.id==id)||{}).n||id});
})();
