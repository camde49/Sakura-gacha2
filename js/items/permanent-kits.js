/* =====================================================================
   BOOSTER PERMANENT — kits, passifs, statuts et mécaniques spéciales
   (Dende, Nail, Cui, Dodoria, Zarbon, Bulma, Soldat de Freezer, Saibamen, Chaozu, Yajirobe,
    Fishbone, Haruno Sakura PTS, Ino Yamanaka, Tenten, Temari + cartes spéciales : Dodoria et Zarbon, Super Zarbon, Nappa et Vegeta (Tag), clones)
   Chargé APRÈS solo.js / solo-fx.js (voir FILES dans accounts.js). Les animations sont dans permanent-fx.js.

   Pour équilibrer : change les stats dans SD (PV, stats, coût d’ultime) ou les pourcentages dans les kits (K(...)).
   Convention : 100 % de l’attaque = pw 60 (P(100)), comme les autres boosters.
   Ce fichier ne modifie le moteur que par « enveloppes » (hit, doAct, ko, kzInit, kzTick, av, dgc, btMove, btAI, duoCheck, render).
   Cases de la fiche : mv[0] base · mv[1] avancée · mv[2] ultime · mv[4] action libre (Tag, Transformation, Attaque jointe).
   ===================================================================== */
(function(){
"use strict";
if(typeof KITS=="undefined"||typeof POOL=="undefined"||!window.SOLO)return;
const PBc=POOL.find(c=>c.n=="Dende");if(!PBc)return;          /* booster permanent absent : rien à faire */
const PB=PBc.b;
const P=p=>Math.round(p*.6);
const {AL,FO,live,rnd,STK}=window.SOLO;
const lg=s=>{if(B)B.log.push(s)};
const inB=()=>typeof B!="undefined"&&!!B&&Array.isArray(B.P)&&Array.isArray(B.E);   /* combat en cours (même test que baggy-fx.js, dont l'inB est local à son module) */
const Q=e=>{(B.fr=B.fr||[]).push(e)};
const SKN={atk:"Attaque",spa:"Att. spé",def:"Défense",sdf:"Déf. spé",spd:"Vitesse"};
const MAL=["imm","slt","brn","sdd","dfd","dft","rev","blk","cnf","par","slp","jd","bld","psn"];
const FXS=(u,mv,tg)=>{if(!mv.vfx)return;u.vs=mv.vfx;tg.forEach(x=>{x.va=mv.vfx});if(mv.pre)B.la={u,mv}};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const nm=(u,rx)=>rx.test(u.n);
const isFreezer=u=>/^Freezer/.test(u.n);
const hasAlly=(u,rx)=>live(AL(u)).some(z=>z!==u&&rx.test(z.n));
const HUMANS=/^(Bulma|Yajirobe|Krillin|Kuririn|Chaozu|Tien|Tenshinhan|Gohan|Haruno Sakura|Ino Yamanaka|Tenten|Naruto|Sasuke|Usopp|Nami|Franky|Sakura)/;
const wasted=u=>!u||u.hp<=0;
window.PERM={P,PB};

/* ---------- Bonus de stats (système de frieren.js : u.fbf temporaires, u.fst permanents) ---------- */
const addB=(u,k,m,t)=>window.SOLO.addB?window.SOLO.addB(u,k,m,t):((u.fbf=u.fbf||[]).push({k,m,t}));
function perm(u,k,m){u.fst=u.fst||{};u.fst[k]=(u.fst[k]||1)*m}
const permAll=(u,m)=>STK.forEach(k=>perm(u,k,m));
function heal(x,amt){if(!x||x.hp<=0||x.bld>0)return 0;const h=Math.max(0,Math.min(x.mh-x.hp,Math.round(amt)));if(h>0){x.hp+=h;x.fx="💚+"+h}return h}
function cleanse(x){for(const k of MAL)x[k]=0;x.frz=0;x.cur=null;x.accv=0;x.acct=0;x.fbf=(x.fbf||[]).filter(b=>b.m>=1)}
const strongest=a=>a.reduce((m,x)=>(x.atk+x.spa+x.mh)>(m.atk+m.spa+m.mh)?x:m);
const weakest=a=>a.reduce((m,x)=>x.hp<m.hp?x:m);

/* ---------- Passifs ---------- */
PS.pde=["Messager des dieux","Si Bulma est dans l’équipe, elle peut faire 3 vœux au lieu d’1 avec Shenron. Si Dende est là, Bulma se soigne aussi de 10 % de ses PV à chaque tour"];
PS.pna=["Corps de Namek","Récupère 5 % de ses PV à la fin de chaque tour. S’il meurt et que Piccolo est dans l’équipe : Piccolo l’absorbe et gagne +75 % dans toutes ses stats"];
PS.pcu=["Fidèle à Freezer","Avec Freezer dans l’équipe : commence le combat avec l’ultime prêt. Quand un ennemi est immobilisé, utilise automatiquement son attaque de base sur lui. Après 3 utilisations : invoque 2 soldats de Freezer niveau 50 (1 fois par combat). Ultime utilisable 1 seule fois"];
PS.pdo=["Garde rapprochée","Avec Freezer dans l’équipe : +20 % dans toutes ses stats. Avec Zarbon : quand Dodoria et Zarbon sont sous 50 % de PV et que Zarbon n’est pas transformé, le bouton Tag les fusionne en « Dodoria et Zarbon »"];
PS.pza=["Élite de Freezer","Avec Freezer dans l’équipe : +20 % dans toutes ses stats. Sa jauge de transformation se remplit de 33,5 % par tour : il peut alors se transformer en Super Zarbon (+35 % de stats) sans perdre son tour"];
PS.psz=["Forme monstrueuse","Seul en vie : +100 % dans toutes ses stats. 20 % de chances de coup critique. À chaque attaque encaissée : +5 % de défense (physique) ou de défense spéciale (spéciale)"];
PS.pdz=["Fusion maléfique","Au premier tour après son apparition : soigne 50 % de ses PV et −10 % de dégâts reçus. Avec Freezer dans l’équipe : +100 % dans toutes ses stats. Quand un ennemi est immobilisé : utilise son ultime automatiquement, sans consommer ni charger sa jauge (1 fois par tour, sans bonus)"];
PS.pbu=["Radar à Dragon Balls","Ne gagne l’ultime que par ce passif : à chaque tour, 10 % de chances d’obtenir une Dragon Ball (7 = ultime à 100 %). +15 % de chances avec Krillin, +15 % avec Gohan. Avec Dende : se soigne de 10 % de ses PV à chaque tour"];
PS.psf=["Soldat zélé","Avec Freezer dans l’équipe : toutes ses stats +10 %. Tous les 2 tours, un autre soldat de Freezer apparaît (5 maximum ; les soldats invoqués n’ont pas ce passif)"];
PS.psa=["Kamikaze","Sous 25 % de PV et encore en vie à la fin du tour : utilise automatiquement son ultime sur l’ennemi ayant le moins de PV. Si cet ultime tue un ennemi : toute l’équipe gagne 10 % de charge d’ultime"];
PS.pch=["Maître de la télékinésie","Avec Tien dans l’équipe : immobilise l’ennemi le plus faible au premier tour. Quand Tien utilise son attaque avancée : 50 % de chances d’enchaîner avec son ultime"];
PS.pya=["Courage du combattant","Gagne 10 % d’esquive par allié de race humaine dans l’équipe (3 maximum). Si un Saiyan reste trop longtemps en Oozaru, il lui coupe la queue et le ramène à sa forme de base"];
PS.pfi=["Instinct de chasseur","À chaque ennemi qu’il tue : toutes ses stats +20 % (cumulable)"];
PS.psk=["Kunoichi pièges","Chaque tour, Sakura pose 1 piège parmi 3 : corde (immobilise le prochain ennemi qui attaque), parchemin explosif (150 % d’att. spé sur 1 ennemi à la fin du tour), kunai (réutilise son attaque de base sur un ennemi aléatoire). Avec Sasuke : toutes ses stats +10 %. Avec Naruto et Sasuke, quand sa corde est posée : attaque jointe (1 fois)"];
PS.pin=["Possession","Sous 70 % de PV (1 fois) : prend le contrôle de l’ennemi le plus puissant, qui utilise son attaque de base sur un ennemi aléatoire (inefficace sur les boss et en combat solo)"];
PS.pte=["Maîtresse des armes","Les dégâts de tous les alliés qui utilisent des armes augmentent de 20 %. Quand un allié utilise une attaque à arme : Tenten enchaîne avec son attaque de base sur 1 seul ennemi (1 fois par tour)"];
PS.ptm=["Tempête de sable","Après son ultime, protège toute l’équipe des projectiles pendant 2 tours. Avec Kankuro dans l’équipe : commence le combat avec 30 % de sa jauge d’ultime. Avec Shikamaru Nara (PTS) : attaque spéciale +70 %"];

/* ---------- Kits ---------- */
const M=(k,t,n,pct,o)=>({k,t,nm:n,pw:P(pct),so:1,pre:1,...o});
const U=(k,n,o)=>({k,t:"s",nm:n,so:1,pre:1,sup:1,pk:"gen",...o});            /* sur un allié choisi */
const S=(k,n,o)=>U(k,n,{self:1,...o});                                     /* sur soi-même */
const SD={
 "Dende":{mh:55,atk:15,spa:38,def:35,sdf:45,spd:40,nd:70},
 "Nail":{mh:60,atk:30,spa:42,def:45,sdf:42,spd:40,nd:100},
 "Cui":{mh:48,atk:22,spa:40,def:28,sdf:28,spd:50,nd:90},
 "Dodoria":{mh:60,atk:40,spa:30,def:45,sdf:35,spd:28,nd:110},
 "Zarbon":{mh:55,atk:35,spa:38,def:35,sdf:32,spd:50,nd:110},
 "Bulma":{mh:48,atk:15,spa:28,def:30,sdf:38,spd:40,nd:100},
 "Soldat de Freezer":{mh:50,atk:32,spa:32,def:30,sdf:28,spd:40,nd:100},
 "Saibamen":{mh:42,atk:28,spa:32,def:25,sdf:25,spd:48,nd:100},
 "Chaozu":{mh:45,atk:18,spa:40,def:28,sdf:35,spd:45,nd:100},
 "Yajirobe":{mh:58,atk:35,spa:18,def:40,sdf:32,spd:38,nd:110},
 "Fishbone":{mh:55,atk:40,spa:28,def:32,sdf:32,spd:48,nd:110},
 "Haruno Sakura (PTS)":{mh:52,atk:35,spa:38,def:30,sdf:34,spd:48,nd:110},
 "Ino Yamanaka":{mh:48,atk:24,spa:38,def:28,sdf:36,spd:42,nd:100},
 "Tenten":{mh:45,atk:38,spa:16,def:28,sdf:28,spd:48,nd:110},
 "Temari":{mh:78,atk:38,spa:68,def:42,sdf:55,spd:62,nd:100},
 "Krillin":{mh:58,atk:38,spa:52,def:38,sdf:42,spd:58,nd:110},
 "Nappa":{mh:82,atk:58,spa:48,def:58,sdf:42,spd:32,nd:130},
 "Nappa et Vegeta (Tag)":{mh:110,atk:82,spa:76,def:66,sdf:60,spd:64,nd:160},
 "Dodoria et Zarbon":{mh:115,atk:72,spa:66,def:52,sdf:48,spd:50,nd:150}};
const K=(n,ps,mv)=>{const d=SD[n],f=mv.find(m=>m.fa);if(f){mv=mv.filter(m=>!m.fa);mv[4]=f}      /* action libre : case 4 (cases 0-2 = attaques) */
 KITS[n]={mh:d.mh,atk:d.atk,spa:d.spa,def:d.def,sdf:d.sdf,spd:d.spd,ps,mv}};
const TAG=(fa,n,sm,ds)=>({k:4,t:"s",nm:n,so:1,sup:1,self:1,fa,sm,ds});

K("Dende",["pde"],[
 S(0,"Soin mineur",{self:0,hl:25,rd:.1,vfx:"pDe0",ds:"Soigne 25 % des PV d’un allié et réduit ses dégâts reçus de 10 % pendant 1 tour"}),
 S(1,"Fuyard",{cd:2,dg:.5,vfx:"pDe1",ds:"Gagne 50 % d’esquive pendant 1 tour"}),
 S(2,"Soin important",{self:0,hl:75,vfx:"pDe2",ds:"Soigne 75 % des PV d’un allié"})]);
K("Nail",["pna"],[
 M(0,"s","Kikoha",100,{vfx:"pNa0",ds:"Inflige 100 % de l’attaque spéciale"}),
 S(1,"Corps de Namek",{cd:3,hl:50,vfx:"pNa1",ds:"Se soigne de 50 % de ses PV"}),
 M(2,"p","Combo de Namek",150,{vfx:"pNa2",two:{pct:250,t:"s",nm:"Combo de Namek (rayon)",vfx:"pNa2b",tg:"same"},ds:"Inflige 150 % de l’attaque puis 250 % de l’attaque spéciale"})]);
K("Cui",["pcu"],[
 M(0,"s","Kikoha",100,{vfx:"pCu0",ds:"Inflige 100 % de l’attaque spéciale"}),
 M(1,"s","Rafale de kikoha",150,{aoe:6,cd:2,vfx:"pCu1",ds:"Inflige 150 % de l’attaque spéciale à tous les ennemis"}),
 {k:2,t:"s",nm:"Freezer-sama ?",so:1,pre:1,pk:"cuiult",vfx:"pCu2",ds:"Immobilise tous les ennemis pendant 1 tour (1 seule fois par combat)"}]);
K("Dodoria",["pdo"],[
 M(0,"p","Coup de poing",100,{vfx:"pDo0",ds:"Inflige 100 % de l’attaque"}),
 S(1,"Scouter",{cd:3,dg:.35,dgt:2,cr:.2,crt:2,vfx:"pDo1",ds:"Gagne 35 % d’esquive et 20 % de coups critiques pendant 2 tours"}),
 M(2,"s","Exécutez les ordres",250,{vfx:"pDo2",ds:"Inflige 250 % de l’attaque spéciale"}),
 TAG("tag","Tag","Zarbon","Fusionne avec Zarbon (les deux sous 50 % de PV, Zarbon non transformé)")]);
K("Zarbon",["pza"],[
 M(0,"p","Coup de pied",100,{vfx:"pZa0",ds:"Inflige 100 % de l’attaque"}),
 M(1,"s","Kikoha destructeur",20,{hits:7,cd:2,vfx:"pZa1",ds:"Inflige 7 coups de 20 % de l’attaque spéciale"}),
 M(2,"s","Rayon de ki",250,{aoe:2,vfx:"pZa2",ds:"Inflige 250 % de l’attaque spéciale à 2 ennemis"}),
 TAG("trf","Transformation","0 %","Se transforme en Super Zarbon (+35 % de stats) sans perdre son tour. Disponible quand la jauge atteint 100 %")]);
const SUPERZ=[
 M(0,"p","Coup de poing",150,{vfx:"pSz0",ds:"Inflige 150 % de l’attaque"}),
 M(1,"p","Coup de tête",45,{hits:4,imm:1,cd:2,vfx:"pSz1",ds:"4 coups de tête : inflige 180 % de l’attaque en tout et immobilise 1 tour"}),
 M(2,"p","Tu vas mourir",250,{vfx:"pSz2",two:{pct:100,t:"s",nm:"Tu vas mourir (explosion)",vfx:"pSz2b",tg:"all"},ds:"Inflige 250 % de l’attaque à 1 ennemi puis 100 % de l’attaque spéciale à tous les ennemis"})];
K("Dodoria et Zarbon",["pdz"],[
 M(0,"p","Coup de pied et coup de poing",75,{hits:2,vfx:"pDz0",ds:"Inflige 150 % de l’attaque (2 coups)"}),
 M(1,"p","Dodoria head",36,{hits:4,imm:1,cd:2,vfx:"pDz1",ds:"4 coups de tête : inflige 145 % de l’attaque en tout et immobilise 1 tour"}),
 M(2,"s","Rayon maléfique",200,{sperm:["atk",1.25],vfx:"pDz2",ds:"Inflige 200 % de l’attaque spéciale et augmente son attaque de 25 % (permanent, cumulable)"})]);
K("Bulma",["pbu"],[
 M(0,"p","Claque",20,{vfx:"pBu0",ds:"Inflige 20 % de l’attaque"}),
 {k:1,t:"s",nm:"Dragon radar",so:1,pre:1,sup:1,self:1,cd:2,pk:"radar",vfx:"pBu1",ds:"Gagne 1 à 2 Dragon Balls"},
 {k:2,t:"s",nm:"Shenron !",so:1,pre:1,sup:1,self:1,pk:"shenron",vfx:"pBu2",ds:"Invoque Shenron : 1 vœu parmi 6 (3 vœux avec Dende) — ressusciter un allié, renforcer un allié, bouclier de 70 pour l’équipe, EXP ×3, ressources ×2, ou donner son ultime à un allié"}]);
K("Soldat de Freezer",["psf"],[
 M(0,"s","Tir de ki",80,{vfx:"pSo0",ds:"Inflige 80 % de l’attaque spéciale"}),
 S(1,"Confiance",{cd:3,bf:["atk",1.5,3],vfx:"pSo1",ds:"Augmente son attaque de 50 % pendant 3 tours"}),
 M(2,"p","Combo ki",150,{vfx:"pSo2",two:{pct:90,t:"s",nm:"Combo ki (boules de ki)",vfx:"pSo2b",tg:"same"},ds:"Inflige 150 % de l’attaque puis 90 % de l’attaque spéciale à 1 adversaire"})]);
K("Saibamen",["psa"],[
 M(0,"s","Kikoha",90,{vfx:"pSa0",ds:"Inflige 90 % de l’attaque spéciale"}),
 M(1,"s","Acide",120,{cd:2,ps:3,vfx:"pSa1",ds:"Inflige 120 % de l’attaque spéciale et empoisonne : la cible perd 5 % de ses PV à chaque attaque (3 attaques)"}),
 {k:2,t:"s",nm:"Explosion suicidaire",so:1,pre:1,pk:"suicide",vfx:"pSa2",ds:"Inflige (ses PV × le nombre de tours écoulés) à 1 ennemi, puis le Saibamen meurt"}]);
K("Chaozu",["pch"],[
 M(0,"s","Kikoha",100,{vfx:"pCh0",ds:"Inflige 100 % de l’attaque spéciale"}),
 {k:1,t:"s",nm:"Télékinésie",so:1,pre:1,cd:3,pk:"ctl",im:1,vfx:"pCh1",ds:"Immobilise l’adversaire pendant 1 tour"},
 M(2,"s","Dodonpa",200,{dd:1,vfx:"pCh2",ds:"Inflige 200 % de l’attaque spéciale. À chaque utilisation : récupère 20 % de sa jauge d’ultime et les dégâts de cette attaque augmentent de 20 %"})]);
K("Yajirobe",["pya"],[
 M(0,"p","Coup d’épée",80,{wp:1,vfx:"pYa0",ds:"Inflige 80 % de l’attaque (arme)"}),
 S(1,"Confiance du combattant",{cd:3,aa:1,spdA:1.1,vfx:"pYa1",ds:"Augmente la vitesse de tous ses alliés de 10 % (3 tours)"}),
 S(2,"Senzu bean",{self:0,hl:100,cln:1,vfx:"pYa2",ds:"Donne un senzu à un allié : soigne 100 % de ses PV et supprime tous ses effets de statut"})]);
K("Fishbone",["pfi"],[
 M(0,"p","Coup de griffe",80,{bl:1,vfx:"pFi0",ds:"Inflige 80 % de l’attaque et fait saigner pendant 1 tour"}),
 M(1,"s","Cri du hollow",50,{aoe:6,cd:2,db:["def",.8,2],vfx:"pFi1",ds:"Inflige 50 % de l’attaque spéciale à tous les ennemis et réduit leur défense de 20 %"}),
 M(2,"p","Combo du hollow",270,{bl:2,vfx:"pFi2",ds:"Inflige 270 % de l’attaque et fait saigner pendant 2 tours"})]);
K("Haruno Sakura (PTS)",["psk"],[
 M(0,"p","Kunai",80,{wp:1,vfx:"pSk0",ds:"Inflige 80 % de l’attaque (arme)"}),
 {k:1,t:"s",nm:"Shadow clone jutsu",so:1,pre:1,sup:1,self:1,cd:3,pk:"clone",vfx:"pSk1",ds:"Crée 2 clones (1 PV, attaque de base uniquement). 50 % de chances qu’un clone encaisse un coup à la place de Sakura. Ils disparaissent si Sakura meurt"},
 M(2,"s","Esprit de Sakura",200,{pen:.8,vfx:"pSk2",ds:"Inflige 200 % de l’attaque spéciale à 1 ennemi en ignorant 80 % de sa défense"}),
 TAG("jnt","Attaque jointe","1×","Avec Naruto et Sasuke et la corde posée : Sasuke 130 %, Naruto 120 %, Sakura 50 % + immobilise la cible 2 tours. Naruto perd 5 % de ses PV et est immobilisé 1 tour (1 fois)")]);
K("Ino Yamanaka",["pin"],[
 M(0,"p","Coup de poing",90,{vfx:"pIn0",ds:"Inflige 90 % de l’attaque"}),
 {k:1,t:"s",nm:"Piège explosif",so:1,pre:1,sup:1,self:1,cd:2,pk:"inotrap",vfx:"pIn1",ds:"Le prochain ennemi qui attaque subit 120 % de l’attaque spéciale d’Ino"},
 M(2,"s","Art ninja des fleurs",230,{aoe:2,vfx:"pIn2",ds:"Inflige 230 % de l’attaque spéciale à 2 ennemis"})]);
K("Tenten",["pte"],[
 M(0,"p","Kunai",60,{aoe:3,wp:1,vfx:"pTe0",ds:"Inflige 60 % de l’attaque à 3 ennemis (arme)"}),
 M(1,"p","Maîtrise des armes",120,{cd:2,wp:1,two:{pct:60,t:"p",nm:"Maîtrise des armes (kunais)",vfx:"pTe1b",tg:"same",wp:1},vfx:"pTe1",ds:"Inflige 120 % de l’attaque puis 60 % de l’attaque à 1 ennemi (arme)"}),
 M(2,"p","Nombre d’armes énorme",240,{aoe:6,wp:1,vfx:"pTe2",ds:"Inflige 240 % de l’attaque à tous les ennemis (arme)"})]);
K("Temari",["ptm"],[
 M(0,"s","Lames de vent",40,{hits:3,ds:"Inflige 3 coups de 40 % de l’attaque spéciale à 1 ennemi (120 % au total)"}),
 M(1,"s","Grande rafale",150,{ds:"Inflige 150 % de l’attaque spéciale à 1 ennemi"}),
 M(2,"s","Tempête dévastatrice",180,{two:{pct:120,t:"p",nm:"Impact de l’éventail",tg:"same"},ds:"Inflige 180 % de l’attaque spéciale puis 120 % de l’attaque à 1 ennemi"})]);

/* ---------- Krillin et Nappa ---------- */
PS.pkr=["Instinct protecteur","1 fois par combat, lorsqu’un allié passe sous 10 % de ses PV : le soigne entièrement et supprime tous ses malus et statuts. Avec Goku : si Goku subit un statut, Krillin annule l’effet et contre-attaque avec un Kamehameha (150 % d’attaque spéciale)."];
PS.pnp=["Fierté Saiyan","Avec Vegeta (Saiyan Saga) : Nappa gagne +50 % dans toutes ses stats et Vegeta devient invulnérable, mais ne peut plus attaquer. Sous 60 % de PV, Nappa peut fusionner avec Vegeta en une seule carte ; sous 50 %, il peut se sacrifier pour donner +100 % de stats à Vegeta. Sous 20 % de PV, Nappa lance automatiquement sa vague d’énergie sur un ennemi aléatoire ; s’il le met KO, il récupère 30 % de ses PV."];
PS.pnv=["Puissance combinée","Nappa et Vegeta ont fusionné : leurs stats sont réunies et augmentées de 50 %. Sous 20 % de PV, ils lancent automatiquement une vague d’énergie sur un ennemi aléatoire ; si elle le met KO, ils récupèrent 30 % de leurs PV."];
K("Krillin",["pkr"],[
 M(0,"s","Kienzan",130,{bl:1,vfx:"pKr0",ds:"Inflige 130 % de l’attaque spéciale et fait saigner pendant 1 tour"}),
 {k:1,t:"s",nm:"Taiyoken",so:1,pre:1,pk:"krillinFlash",vfx:"pKr1",ds:"50 % de chances d’immobiliser chaque ennemi (jet indépendant par ennemi)"},
 M(2,"s","Vague de ki déferlante",230,{vfx:"pKr2",ds:"Inflige 230 % de l’attaque spéciale. Si la cible esquive, inflige à la place 170 % de l’attaque spéciale à tous les ennemis",krillinDodge:1})
]);
K("Nappa",["pnp"],[
 M(0,"s","Vague d’énergie",150,{vfx:"pNp0",ds:"Inflige 150 % de l’attaque spéciale à 1 ennemi"}),
 M(1,"s","Explosion d’énergie",200,{aoe:6,cd:2,vfx:"pNp1",ds:"Inflige 200 % de l’attaque spéciale à tous les ennemis"}),
 {k:2,t:"s",nm:"Invasion des Saibamen",so:1,pre:1,pk:"nappaSaibamen",vfx:"pNp2",ds:"Invoque 1 à 3 Saibamen"},
 TAG("nappaTag","Tag","Vegeta (Saiyan Saga)","Disponible sous 60 % de PV. Sous 50 % : Nappa se sacrifie et Vegeta gagne +100 % de stats. Sinon, Nappa et Vegeta fusionnent en une seule carte, soignée entièrement et avec +50 % de stats.")
]);
K("Nappa et Vegeta (Tag)",["pnv"],KITS.Nappa.mv.slice(0,3).map((m,i)=>({...m,k:i})));

/* ---------- Cartes spéciales (non obtenables au gacha) ---------- */
const SPC={"Dodoria et Zarbon":{n:"Dodoria et Zarbon",e:"💥",r:"SR",a:5,h:5,b:PB,kit:1,s:""},"Nappa et Vegeta (Tag)":{n:"Nappa et Vegeta (Tag)",e:"💥",r:"SR",a:5,h:5,b:PB,kit:1,s:""}};
POOL.forEach(c=>{if(c.b==PB&&KITS[c.n]&&SD[c.n])c.kit=1});
const st=document.createElement("style");
st.textContent=".permDz{background-image:url(assets/images/permDz.webp)}.permSz{background-image:url(assets/images/permSz.webp)}.VegetaNappaTag{background-image:url(assets/images/VegetaNappaTag.jpg)}";
document.head.appendChild(st);
ART["Dodoria et Zarbon"]={n:"permDz",s:"permDz"};
ART["Super Zarbon"]={n:"permSz",s:"permSz"};
ART["Nappa et Vegeta (Tag)"]={n:"VegetaNappaTag",s:"VegetaNappaTag"};
const NAMES=new Set(Object.keys(SD));

/* ---------- Création des unités : coût de l’ultime ---------- */
const _mkU=mkU;
mkU=function(c,side,sh){const u=_mkU(c,side,sh),d=SD[c.n];
 if(d&&(c.b==PB)){u.need=Math.round(d.nd*NDM);u.ndr=u.need/u.mh;u.fbf=u.fbf||[];u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd}}
 return u};

/* niveau d’un invoqué (même formule que les ombres de Sung Jin Woo) */
function lvTo(u,L){
 try{const X=window.LEVELS,m=X&&typeof X.mult=="function"?X.mult(L):1;u.lv=L;
  if(m<1){u.mh=Math.max(1,Math.round(u.mh*m));u.hp=u.mh;for(const q of["atk","spa","def","sdf"])u[q]=Math.max(1,Math.round(u[q]*m));
   u.spd=Math.max(1,Math.round(u.spd*(1-(1-m)*.33)));if(u.need>0&&u.need<1e8)u.need=Math.max(1,Math.round(u.need*m));u.ndr=u.need/u.mh}
  u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd}}catch(e){console.error("[permanent] niveau",e)}}

/* ---------- Esquive / réduction de dégâts temporaires / humains ---------- */
const _dgc=dgc;
dgc=function(d){let v=_dgc(d);
 if(d.pdg>0)v+=d.pdv||0;
 if(has(d,"pya"))v+=.1*Math.min(3,live(AL(d)).filter(z=>z!==d&&HUMANS.test(z.n)).length);
 return Math.min(.85,v)};
/* ---------- Disponibilité des ultimes / actions libres ---------- */
const _av=av;
av=function(u){if(!u||u.hp<=0||u.dead||u.tagLocked)return [];const a=_av(u);
 if(has(u,"pcu")&&u.fzU){const i=a.indexOf(2);if(i>=0)a.splice(i,1)}
 if(has(u,"pbu")&&(u.dbn||0)<7){const i=a.indexOf(2);if(i>=0)a.splice(i,1)}
 if(u.mv[4]&&freeOK(u))a.push(4);
 return a};

/* ---------- Actions libres (Tag, Transformation, Attaque jointe) : mv[4] ---------- */
const mate=(u,n)=>live(AL(u)).find(z=>z.n==n&&!z.isCl);
const ropeOf=u=>B&&B.trp&&B.trp[u.side].find(t=>t.t=="rope"&&t.o.hp>0);
function freeOK(u){const m=u.mv[4],b=B;if(!m||!b||u.hp<=0||u.imm>0||u.isCl)return false;
 if(m.fa=="nappaTag"){const V=mate(u,"Vegeta (Saiyan Saga)");return !!(V&&u.hp<u.mh*.6&&V.hp>0&&!(V.imm>0))}
 if(m.fa=="tag"){const Z=AL(u).find(z=>z.hp>0&&z.n=="Zarbon");return !!(Z&&!Z.tfd&&!(Z.imm>0)&&u.hp<u.mh*.5&&Z.hp<Z.mh*.5)}
 if(m.fa=="trf")return !u.tfd&&(u.tg||0)>=100;
 if(m.fa=="jnt")return !(b.jnt&&b.jnt[u.side])&&!!ropeOf(u)&&!!mate(u,"Naruto Uzumaki")&&!!mate(u,"Sasuke Uchiha")&&live(FO(u)).length>0;
 return false}
const fxp=(n,...a)=>{try{return window.PFX&&PFX[n]?Promise.resolve(PFX[n](...a)):Promise.resolve()}catch(e){console.error(e);return Promise.resolve()}};
async function playLa(){const po=await castAnim();rb();po&&po()}

/* ---------- Pièges de Sakura / Ino ---------- */
function placeTrap(u){const b=B,T=b.trp[u.side],cnt=t=>T.filter(x=>x.t==t&&x.o.hp>0).length,cap={rope:1,scroll:2,kunai:2};
 const ok=["rope","scroll","kunai"].filter(t=>cnt(t)<cap[t]);if(!ok.length)return;const t=rnd(ok);T.push({t,o:u});
 const L={rope:"corde",scroll:"parchemin explosif",kunai:"kunai"};lg(`🪤 ${u.n} pose un piège : ${L[t]}`);u.fx="🪤 "+L[t];Q({fn:()=>fxp("trap",u,t)})}
function trapBoom(tr,x){const o=tr.o;if(o.hp<=0||x.hp<=0)return Promise.resolve();
 const mv=tr.t=="scroll"?{k:3,t:"s",nm:"Parchemin explosif",pw:P(150),noCl:1}:{...o.mv[0],k:3,wp:1,noCl:1};
 return fxp(tr.t=="scroll"?"scroll":"kunaiTrap",o,x).then(()=>{if(B.over||x.hp<=0)return;o.va="";const n=hit(o,x,mv);lg(`${o.n} : ${tr.t=="scroll"?"le parchemin explosif explose":"le kunai piégé part"} sur ${x.n} (−${n})`);rb();chkOver()})}
function trapTrigger(att){const b=B;if(!b||!b.trp||att.hp<=0)return;const T=b.trp[att.side=="p"?"e":"p"];
 for(const tr of[...T]){if(tr.o.hp<=0)continue;
  if(tr.t=="rope"){T.splice(T.indexOf(tr),1);att.imm=Math.max(att.imm||0,1);att.fx="⛓️ Corde";lg(`🪢 ${att.n} déclenche la corde de ${tr.o.n} : immobilisé 1 tour`);Q({fn:()=>fxp("ropeHit",tr.o,att)});break}
  if(tr.t=="ino"){T.splice(T.indexOf(tr),1);const o=tr.o;Q({fn:async()=>{if(att.hp<=0||o.hp<=0)return;await fxp("inoBoom",o,att);const n=hit(o,att,{k:3,t:"s",nm:"Piège explosif",pw:P(120),noCl:1});lg(`💥 ${att.n} déclenche le piège d’${o.n} (−${n})`);rb();chkOver()}});break}}}

/* ---------- Invocations : soldats de Freezer, clones ---------- */
function mkSoldier(o,L){const u=mkU(POOL.find(z=>z.n=="Soldat de Freezer"),o.side,0);u.ps=[];u.fbf=u.fbf||[];u.sbr=1;AL(o).push(u);if(B.order)B.order.push(u);if(L)lvTo(u,L);return u}
async function summonSoldiers(o,n,L){const out=[];for(let i=0;i<n;i++){if(live(AL(o)).length>=6)break;out.push(mkSoldier(o,L))}
 if(!out.length)return;lg(`🪖 ${o.n} : ${out.length>1?out.length+" soldats de Freezer apparaissent":"un soldat de Freezer apparaît"}${L?" (niveau "+L+")":""}`);rb();await fxp("spawn",o,out)}
function mkClone(s){const c=mkU(POOL.find(z=>z.n==s.n),s.side,s.sh);c.mh=c.hp=1;["atk","spa","def","sdf","spd"].forEach(q=>c[q]=s[q]);c.mv=[{...s.mv[0]}];c.ps=[];c.need=1e9;c.ch=0;c.cd=9999;
 c.clo=s;c.owner=s;c.isCl=1;c.fbf=[];c.fst=s.fst?{...s.fst}:null;AL(s).push(c);if(B.order)B.order.push(c);return c}
function sweep(){const b=B;if(!b)return;for(const A of[b.P,b.E])for(let i=A.length-1;i>=0;i--){const x=A[i];if(x.rmv&&x.hp<=0){A.splice(i,1)}}
 if(b.order)b.order=b.order.filter(x=>!(x.rmv&&x.hp<=0))}

/* ---------- Fusion Dodoria + Zarbon, transformation de Zarbon ---------- */
function fuse(D){const b=B,A=AL(D),Z=A.find(z=>z.hp>0&&z.n=="Zarbon");if(!Z)return null;
 const F=mkU(SPC["Dodoria et Zarbon"],D.side,D.sh),r=(D.mh+Z.mh)/(KITS.Dodoria.mh+KITS.Zarbon.mh),kd=KITS["Dodoria et Zarbon"];
 F.mh=Math.round(kd.mh*r);F.hp=Math.min(F.mh,Math.round(F.mh*((D.hp+Z.hp)/(D.mh+Z.mh))));
 ["atk","spa","def","sdf"].forEach(q=>F[q]=Math.round(kd[q]*r));F.spd=Math.round((D.spd+Z.spd)/2);F.fbf=[];
 F.need=Math.round(SD["Dodoria et Zarbon"].nd*NDM);F.ndr=F.need/F.mh;F.ch=Math.min(F.need,Math.round((D.ch+Z.ch)/2));F.o={atk:F.atk,spa:F.spa,def:F.def,sdf:F.sdf,spd:F.spd};
 if(A.some(z=>z!==D&&z!==Z&&isFreezer(z)))permAll(F,2);
 const h=heal(F,F.mh*.5);F.prd=2;F.prv=.1;F.fx="💚+"+h+" · fusion";
 A[A.indexOf(D)]=F;A.splice(A.indexOf(Z),1);
 [D,Z].forEach(x=>{x.hp=0;x.dead=1;x.fused=1;x.rmv=1});if(b.order)b.order.push(F);
 lg(`💥 ${D.n} et ${Z.n} fusionnent en « Dodoria et Zarbon » (+${h} PV, −10 % de dégâts reçus)`);return F}
function fuseNappa(D){const b=B,A=AL(D),V=A.find(z=>z.hp>0&&z.n=="Vegeta (Saiyan Saga)"&&!z.isCl);if(!V)return null;
 const F=mkU(SPC["Nappa et Vegeta (Tag)"],D.side,D.sh),bonus=1.5;
 F.mh=Math.round((D.mh+V.mh)/2*bonus);F.hp=F.mh;
 for(const k of STK){const d=D[k]*((D.fst&&D.fst[k])||1),v=V[k]*((V.fst&&V.fst[k])||1);F[k]=Math.round((d+v)/2*bonus)}
 F.fst={};F.fbf=[];F.need=Math.round(SD["Nappa et Vegeta (Tag)"].nd*NDM);F.ndr=F.need/F.mh;
 F.ch=Math.min(F.need,Math.round(((D.ch||0)+(V.ch||0))/2));F.o={atk:F.atk,spa:F.spa,def:F.def,sdf:F.sdf,spd:F.spd};
 A[A.indexOf(D)]=F;A.splice(A.indexOf(V),1);
 [D,V].forEach(x=>{x.hp=0;x.dead=1;x.fused=1;x.rmv=1});
 if(b.order){const i=b.order.indexOf(D);if(i>=0)b.order[i]=F;else b.order.push(F)}
 lg("💥 Nappa et Vegeta fusionnent en une seule carte ! Toutes les stats combinées +50 %, PV restaurés.");
 return F}
function doTransform(Z){Z.tfd=1;Z.tg=0;permAll(Z,1.35);Z.artO="permSz";Z.ps=[...Z.ps,"psz"];Z.mv=SUPERZ.map(m=>({...m}));Z.cd=0;Z.fx="+35 %";
 lg(`💜 ${Z.n} se transforme en Super Zarbon (toutes ses stats +35 %)`)}

/* ---------- Attaque jointe (Sakura + Naruto + Sasuke) ---------- */
async function joint(S){const b=B,N=mate(S,"Naruto Uzumaki"),Sa=mate(S,"Sasuke Uchiha"),F=live(FO(S));if(!N||!Sa||!F.length)return;
 const x=strongest(F);b.jnt=b.jnt||{};b.jnt[S.side]=1;const T=b.trp[S.side];const r=ropeOf(S);if(r)T.splice(T.indexOf(r),1);
 lg(`🌸 ${S.n}, ${N.n} et ${Sa.n} lancent l’attaque jointe sur ${x.n} !`);
 await fxp("joint",S,N,Sa,x);if(B!==b)return;
 const a=hit(Sa,x,{k:3,t:"p",nm:"Attaque jointe",pw:P(130),noCl:1}),c=x.hp>0?hit(N,x,{k:3,t:"p",nm:"Attaque jointe",pw:P(120),noCl:1}):0,d=x.hp>0?hit(S,x,{k:3,t:"p",nm:"Attaque jointe",pw:P(50),noCl:1}):0;
 if(x.hp>0){x.imm=Math.max(x.imm||0,2)}
 const loss=Math.max(1,Math.round(N.mh*.05));N.hp=Math.max(1,N.hp-loss);N.imm=Math.max(N.imm||0,1);N.fx="−"+loss+" ⛓️";
 lg(`💥 Attaque jointe : ${Sa.n} −${a}, ${N.n} −${c}, ${S.n} −${d}${x.hp>0?" · "+x.n+" immobilisé 2 tours":""} · ${N.n} perd ${loss} PV et est immobilisé 1 tour`);
 rb();chkOver()}

/* ---------- Souhaits de Shenron ---------- */
const WISH=[[1,"Ressuscite mon camarade !","Ressuscite 1 allié (60 % de ses PV)"],[2,"Rends mon camarade plus puissant","Augmente la stat la plus haute d’un allié de 30 %"],[3,"Je veux survivre !","70 de bouclier pour toute l’équipe"],[4,"Je veux progresser plus vite","EXP obtenue ×3 à la fin du combat"],[5,"Je veux la richesse","Gain de ressources ×2 à la fin du combat"],[6,"Redonne-lui tout son ki","Donne l’ultime chargé à 1 allié"]];
const deadAllies=u=>AL(u).filter(x=>x.hp<=0&&!x.isCl&&!x.fused&&!x.dbl);
function wishOK(u,i,used){if(used.includes(i)&&(i==4||i==5||i==1))return false;
 if(i==1)return deadAllies(u).length>0;if(i==6)return live(AL(u)).some(x=>x.ch<x.need&&!(x.ut>0)&&!has(x,"pbu"));return true}
function applyWish(u,i,t){const A=live(AL(u));
 if(i==1&&t){t.hp=Math.round(t.mh*.6);t.dead=0;t.fused=0;t.shd=0;t.ch=0;MAL.forEach(q=>t[q]=0);t.frz=0;t.cur=null;t.fx="✨ "+t.hp;lg(`🐉 Vœu : ${t.n} est ressuscité (${t.hp} PV)`)}
 else if(i==2&&t){const q=STK.reduce((m,k)=>t[k]*(t.fst&&t.fst[k]||1)>t[m]*(t.fst&&t.fst[m]||1)?k:m,STK[0]);perm(t,q,1.3);t.fx=SKN[q]+" +30 %";lg(`🐉 Vœu : ${t.n} gagne +30 % en ${SKN[q].toLowerCase()}`)}
 else if(i==3){A.forEach(x=>{x.shd=Math.round((x.shd||0)+70);x.fx="🛡️ 70"});lg("🐉 Vœu : 70 de bouclier pour toute l’équipe")}
 else if(i==4){B.wxp=Math.max(B.wxp||1,3);lg("🐉 Vœu : l’EXP obtenue à la fin du combat sera ×3")}
 else if(i==5){B.wrs=Math.max(B.wrs||1,2);lg("🐉 Vœu : les ressources gagnées à la fin du combat seront ×2")}
 else if(i==6&&t){t.ch=t.need;t.fx="⚡ Ultime prêt";lg(`🐉 Vœu : ${t.n} récupère tout son ki (ultime chargé)`)}}
function autoTarget(u,i){if(i==1)return deadAllies(u)[0];if(i==2)return strongest(live(AL(u)));
 if(i==6){const l=live(AL(u)).filter(x=>x.ch<x.need&&!(x.ut>0)&&!has(x,"pbu"));return l.length?l.reduce((m,x)=>x.need>m.need?x:m):null}return null}
function wishMenu(u,used,left){return new Promise(res=>{
 const o=document.createElement("div");o.className="pm-menu";document.body.appendChild(o);
 o.innerHTML=`<div class="pm-box"><h3>🐉 Shenron</h3><p>${left} vœu${left>1?"x":""} restant${left>1?"s":""}</p>`+WISH.map(([i,n,d])=>`<button class="pm-w" data-i="${i}" ${wishOK(u,i,used)?"":"disabled"}><b>${n}</b><small>${d}</small></button>`).join("")+`</div>`;
 o.querySelectorAll(".pm-w").forEach(bt=>bt.onclick=()=>{const i=+bt.dataset.i;sfx("click");
  if(![1,2,6].includes(i)){o.remove();res({i});return}
  const L=i==1?deadAllies(u):live(AL(u)).filter(x=>i!=6||(x.ch<x.need&&!(x.ut>0)&&!has(x,"pbu")));
  o.querySelector(".pm-box").innerHTML=`<h3>Choisis un allié</h3>`+L.map((x,j)=>`<button class="pm-w" data-j="${j}"><i class="ca ${bacl(x)}"></i><b>${x.n}</b><small>${x.hp>0?x.hp+"/"+x.mh+" PV":"KO"}</small></button>`).join("");
  o.querySelectorAll(".pm-w").forEach(b2=>b2.onclick=()=>{sfx("click");o.remove();res({i,t:L[+b2.dataset.j]})})})})}
async function wishes(u,n){const b=B,used=[];
 for(let l=n;l>0;l--){if(B!==b||b.over)return;
  let w;if(u.side=="p")w=await wishMenu(u,used,l);else{const ok=WISH.map(x=>x[0]).filter(i=>wishOK(u,i,used));const pr=ok.filter(i=>i==1||i==3||i==2||i==6);const i=rnd(pr.length?pr:ok);w={i,t:autoTarget(u,i)}}
  if(B!==b)return;used.push(w.i);await fxp("wish",u,w.i,w.t);applyWish(u,w.i,w.t);rb();await wait(350)}
 await fxp("shenronEnd",u);rb()}

/* ---------- Actions spéciales (sans dégâts classiques) ---------- */
const PK={
 krillinFlash(u,k,t,mv){u.cd=mv.cd||0;sfx("click");const F=live(FO(u));let n=0;F.forEach(x=>{if(Math.random()<.5){x.imm=Math.max(x.imm||0,1);x.fx="⛓️ Immobilisé";n++}});FXS(u,mv,F);lg(`🥋 ${u.n} → Taiyoken : ${n}/${F.length} ennemi(s) immobilisé(s)`)},
 nappaSaibamen(u,k,t,mv){u.ch=0;sfx("ult");const pool=POOL.find(c=>c.n=="Saibamen");let n=1+(Math.random()*3|0),out=[];while(n--&&pool&&live(AL(u)).length<6){const x=mkU(pool,u.side,u.sh);x.owner=u;x.isSummoned=1;AL(u).push(x);if(B.order)B.order.push(x);out.push(x)}FXS(u,mv,[u,...out]);lg(`🌱 ${u.n} invoque ${out.length} Saibamen !`);Q({fn:()=>fxp(window.PFX&&PFX.nappaSpawn?"nappaSpawn":"spawn",u,out)})},
 gen(u,k,t,mv){if(k==1&&mv.cd!=null)u.cd=mv.cd;if(k==2)u.ch=0;sfx(k==2?"ult":"click");
  const T=mv.aa?live(AL(u)):[(!mv.self&&t&&t.hp>0&&t.side==u.side)?t:u],p=[];
  T.forEach(x=>{
   if(mv.hl){const h=heal(x,x.mh*mv.hl/100);p.push("💚 +"+h+" PV")}
   if(mv.cln){cleanse(x);p.push("statuts supprimés");x.fx="✨ Purifié"}
   if(mv.rd){x.prd=2;x.prv=mv.rd;p.push("−"+Math.round(mv.rd*100)+" % de dégâts reçus")}
   if(mv.dg){x.pdg=(mv.dgt||1)+1;x.pdv=mv.dg;p.push("💨 esquive +"+Math.round(mv.dg*100)+" %");if(!mv.hl)x.fx="💨 Esquive +"+Math.round(mv.dg*100)+" %"}
   if(mv.cr){(x.kcs=x.kcs||[]).push({c:mv.cr,t:mv.crt||2});p.push("🎯 critique +"+Math.round(mv.cr*100)+" %")}
   if(mv.bf){addB(x,mv.bf[0],mv.bf[1],mv.bf[2]);p.push(SKN[mv.bf[0]]+" +"+Math.round((mv.bf[1]-1)*100)+" %");x.fx=SKN[mv.bf[0]]+" +"+Math.round((mv.bf[1]-1)*100)+" %"}
   if(mv.spdA){addB(x,"spd",mv.spdA,3);x.fx="Vitesse +"+Math.round((mv.spdA-1)*100)+" %"}});
  if(mv.spdA)p.push("vitesse +"+Math.round((mv.spdA-1)*100)+" % (3 tours)");
  FXS(u,mv,T);lg(`${u.e} ${u.n} → ${mv.nm} sur ${mv.aa?"toute l’équipe":T[0].e+" "+T[0].n} (${p.join(" · ")})`)},
 ctl(u,k,t,mv){if(k==1&&mv.cd!=null)u.cd=mv.cd;sfx("click");if(!t||t.hp<=0||t.side==u.side)t=rnd(live(FO(u)));if(!t)return;
  t.imm=Math.max(t.imm||0,mv.im||1);t.fx="⛓️ Immobilisé";FXS(u,mv,[t]);lg(`${u.e} ${u.n} → ${mv.nm} : ${t.e} ${t.n} est immobilisé ${mv.im||1} tour`)},
 cuiult(u,k,t,mv){u.ch=0;u.fzU=1;sfx("ult");const F=live(FO(u));F.forEach(x=>{x.imm=Math.max(x.imm||0,1);x.fx="⛓️ Immobilisé"});FXS(u,mv,F);lg(`${u.e} ${u.n} → ${mv.nm} : tous les ennemis sont immobilisés 1 tour`)},
 radar(u,k,t,mv){u.cd=mv.cd;sfx("click");const n=1+(Math.random()<.5?1:0);u.dbn=Math.min(7,(u.dbn||0)+n);u.ch=Math.min(u.need,Math.round(u.need*u.dbn/7));u.fx="🐉 +"+n;FXS(u,mv,[u]);lg(`${u.e} ${u.n} → ${mv.nm} : +${n} Dragon Ball (${u.dbn}/7)`)},
 shenron(u,k,t,mv){u.ch=0;u.dbn=0;sfx("ult");const n=hasAlly(u,/^Dende/)?3:1;FXS(u,mv,[u]);lg(`🐉 ${u.n} invoque Shenron : ${n} vœu${n>1?"x":""} !`);Q({fn:()=>wishes(u,n)})},
 suicide(u,k,t,mv){u.ch=0;sfx("ult");if(!t||t.hp<=0||t.side==u.side)t=weakest(live(FO(u)));if(!t)return;
  const dmg=Math.max(1,Math.round(u.hp*Math.max(1,B.round)));let n=dmg,ab=0;if(t.shd>0){ab=Math.min(Math.round(t.shd),n);t.shd=Math.max(0,t.shd-ab);n-=ab}
  t.hp-=n;dfx(t,n,ab,0);FXS(u,mv,[t]);lg(`💣 ${u.e} ${u.n} → ${mv.nm} sur ${t.e} ${t.n} (−${n}${ab?" · 🛡️ −"+ab:""}) — il se sacrifie`);
  const k0=t;ko(t);const killed=t.hp<=0;u.hp=0;u.rmv=1;ko(u);
  if(killed)live(AL(u)).forEach(x=>{if(!(x.ut>0)&&!has(x,"pbu"))x.ch=Math.min(x.need,x.ch+Math.round(x.need*.1))});
  if(killed)lg("⚡ Un ennemi est tombé : toute l’équipe gagne 10 % de charge d’ultime");
  Q({fn:()=>{sweep();rb()}});chkOver()},
 clone(u,k,t,mv){u.cd=mv.cd;sfx("click");const have=AL(u).filter(x=>x.clo===u&&x.hp>0).length;let n=0;
  while(have+n<2&&live(AL(u)).length<6){mkClone(u);n++}u.fx="💨 Clones";FXS(u,mv,[u]);lg(`${u.e} ${u.n} → ${mv.nm} : ${n} clone${n>1?"s":""} apparaît${n>1?"ent":""}`);
  Q({fn:()=>fxp("cloneIn",u)})},
 inotrap(u,k,t,mv){u.cd=mv.cd;sfx("click");const T=B.trp[u.side];if(!T.some(x=>x.t=="ino"&&x.o===u))T.push({t:"ino",o:u});u.fx="🪤 Piège";FXS(u,mv,[u]);lg(`🪤 ${u.e} ${u.n} → ${mv.nm} : le prochain ennemi qui attaque subira 120 % de son attaque spéciale`)}};

/* ---------- Coups : bonus, réductions, interceptions ---------- */
const TEMARI_PROJECTILE=/projectile|projectiles|tir|kikoha|boule|orbe|rayon|flèche|fleche|kunai|shuriken|balle|bille|boulet|canon|rafale|pistol|fusil|bullet|mitraill|gatling|revolver/i;
const isTemariProjectile=mv=>!!mv&&(!!mv.gun||!!mv.projectile||!!mv.proj||!!mv.prj||!!mv.nm&&TEMARI_PROJECTILE.test(mv.nm));
const _hit=hit;
hit=function(a,d,mv){
 try{if(inB()&&a&&d&&a.side!==d.side&&mv&&mv.pw>0&&isTemariProjectile(mv)){
  const tm=live(AL(d)).find(x=>has(x,"ptm")&&!x.isCl&&x.hp>0&&(x.tmProtUntil||0)>=B.round);
  if(tm){hit.ab=0;hit.crit=0;hit.dg=0;d.fx="🌪️ Protégé";tm.fx="🌪️";lg(`🌪️ ${tm.n} protège ${d.n} d’un projectile !`);return 0}
 }}catch(e){console.error("[permanent] protection Temari",e)}
 if(d.tagLocked){hit.ab=0;hit.crit=0;hit.dg=0;d.fx="🛡️ Invulnérable";return 0}
 let pw=mv.pw,cr=mv.crit||0;
 if(has(d,"psk")&&!d.isCl&&!mv.noCl&&d.hp>0&&Math.random()<.5){const c=live(AL(d)).find(x=>x.clo===d);if(c){lg(`💨 Un clone de ${d.n} encaisse le coup à sa place !`);Q({fn:()=>fxp("intercept",c,d)});d=c}}
 if(mv.wp&&live(AL(a)).some(z=>has(z,"pte")))pw*=1.2;
 if(mv.dd!=null)pw*=1+.2*(a.dd||0);
 if(has(a,"psz")){cr+=.2;if(live(AL(a)).length==1)pw*=2}
 if(has(d,"psz")&&live(AL(d)).length==1)pw*=.5;
 if(d.prd>0)pw*=1-(d.prv||.1);
 const n=_hit(a,d,{...mv,pw,crit:Math.min(1,cr)});if(d.hp>0&&d.hp<d.mh*.1)krillinSave(d);if(has(d,"pnp")||has(d,"pnv"))nappaRush(d);const dg=hit.dg,cc=hit.crit,ab=hit.ab;
 if(dg&&mv.krillinDodge&&a.n=="Krillin"){const F=live(FO(a));F.forEach(x=>{if(x.hp>0){const z=_hit(a,x,{...mv,pw:P(170),krillinDodge:0});lg(`☀️ La Vague de ki déferlante touche ${x.n} à la place (−${z})`)}});}
 if(!dg&&has(d,"psz")&&d.hp>0)perm(d,mv.t=="p"?"def":"sdf",1.05);
 if(d.hp>0&&has(d,"pin")&&!d.pinU)inoCheck(d);
 hit.dg=dg;hit.crit=cc;hit.ab=ab;return n};

/* Ino : sous 70 % de PV, contrôle l’ennemi le plus puissant */
function inoCheck(d){const b=B;if(d.hp>=d.mh*.7||live(AL(d)).length<2)return;const F=live(FO(d)).filter(x=>!x.boss);if(F.length<2)return;
 d.pinU=1;const x=strongest(F);lg(`🌼 ${d.n} passe sous 70 % de PV : elle prend le contrôle de ${x.n} !`);
 Q({fn:async()=>{if(B!==b||b.over||x.hp<=0||d.hp<=0)return;const al=live(AL(x)).filter(z=>z!==x);if(!al.length)return;
  await fxp("possess",d,x);if(B!==b)return;const tg=rnd(al);x.fx="🌼 Contrôlé";lg(`${x.e} ${x.n}, possédé, attaque ${tg.e} ${tg.n} !`);
  [...b.P,...b.E].forEach(z=>{z.va=z.vs=""});doAct(x,0,tg);await playLa();chkOver()}})}

/* ---------- Actions : effets après attaque, passifs d’équipe ---------- */
const KR_STATUS_KEYS=["imm","slt","brn","sdd","dfd","dft","rev","blk","cnf","par","slp","jd","bld","psn","frz"];
function krillinCounter(u,b,before){
 if(!b||B!==b)return;
 for(const [g,previous] of before){
  if(g.hp<=0)continue;
  const applied=KR_STATUS_KEYS.filter(q=>(g[q]||0)>(previous[q]||0));if(!applied.length)continue;
  const kr=live(AL(g)).find(x=>has(x,"pkr"));if(!kr)continue;
  applied.forEach(q=>g[q]=0);lg("🥋 Krillin annule le statut infligé à Goku et contre avec Kamehameha !");
  Q({fn:async()=>{if(B===b&&u.hp>0){await fxp("krKame",kr,u);if(B!==b||u.hp<=0)return;const n=hit(kr,u,{k:3,t:"s",pw:P(150)});lg(`💥 Kamehameha de Krillin : −${n}`);rb();chkOver()}}})
 }}
const _da=doAct;
doAct=function(u,k,t){
 if(!u||u.hp<=0||u.dead)return; /* une unité KO ne peut jamais exécuter une action, même si son tour était déjà ouvert */
 if(t&&t.tagLocked&&t.hp>0&&t.side!==u.side){const m0=u.mv[k];if(m0&&!m0.sup&&!m0.self&&!m0.all){const alt=live(FO(u)).filter(x=>!x.tagLocked);if(alt.length)t=rnd(alt)}}   /* Vegeta protégé par Nappa : non ciblable */
 const b=B,mv=u.mv[k],gokus=live(FO(u)).filter(x=>/^Goku/.test(x.n));
 const before=new Map(gokus.map(g=>[g,Object.fromEntries(KR_STATUS_KEYS.map(q=>[q,g[q]||0]))]));
 if(mv&&mv.pk&&PK[mv.pk]){b.la=null;b.ht=new Set();PK[mv.pk](u,k,t,mv);after(u,k,mv);krillinCounter(u,b,before);return}
 const c0=u.ch;
 const r=_da(u,k,t);
 if(has(u,"ptm")&&k==2&&u.hp>0){u.tmProtUntil=(b.round||1)+1;u.fx="🌪️ Protection";lg(`🌪️ ${u.n} déploie une barrière de vent : toute l’équipe est protégée des projectiles pendant 2 tours`)}
 if(mv){const tg=[...(b.ht||[])].filter(x=>x!==u);
  for(const x of tg){if(x.hp<=0)continue;if(mv.bl)x.bld=Math.max(x.bld||0,mv.bl);if(mv.ps)x.psn=mv.ps}
  if(mv.sperm&&!mv.auto)perm(u,mv.sperm[0],mv.sperm[1]);
  if(mv.dd!=null&&u.hp>0){u.dd=(u.dd||0)+1;u.ch=Math.min(u.need,Math.round(u.need*.2));u.fx="⚡ +20 % ultime"}
  if(mv.keepCh)u.ch=c0;
  after(u,k,mv)}
 krillinCounter(u,b,before);
 return r};
function after(u,k,mv){const b=B;if(!b)return;const atk=!mv.sup&&!mv.self&&!mv.pk;
 if(u.psn>0&&atk&&u.hp>0){u.psn--;const d=Math.max(1,Math.round(u.mh*.05));u.hp-=d;u.fx="☠️ −"+d;lg(`☠️ ${u.n} souffre du poison (−${d} PV)`);ko(u)}
 if(atk)trapTrigger(u);
 if(mv.wp&&!mv.chn)for(const z of live(AL(u)))if(z!==u&&has(z,"pte")&&z.tnR!==b.round&&!(z.imm>0)){const F=live(FO(z));if(!F.length)break;z.tnR=b.round;
  Q({u:z,k:3,t:rnd(F),txt:`${z.n} : ${u.n} utilise une arme, elle enchaîne avec son attaque de base`,mvx:{...z.mv[0],k:3,aoe:0,noTwo:1,chn:1}});break}
 if(k==1&&/Tien|Tenshinhan/.test(u.n)&&u.hp>0&&Math.random()<.5&&live(AL(u)).some(z=>has(z,"pch"))&&u.mv[2]){const F=live(FO(u));if(F.length)Q({u,k:3,t:rnd(F),txt:`${u.n} enchaîne avec son ultime (Chaozu)`,mvx:{...u.mv[2],k:3,cd:0,keepCh:1,auto:1}})}
 scanImm();fixCh()}
function scanImm(){const b=B;if(!b)return;
 for(const x of[...b.P,...b.E]){
  if(x.imm>0&&x.hp>0){if(!x.imS){x.imS=1;
   for(const c of live(FO(x))){if(c.imm>0)continue;
    if(has(c,"pcu")){c.cuC=(c.cuC||0)+1;Q({u:c,k:0,t:x,txt:`${c.n} : ${x.n} est immobilisé, il l’attaque aussitôt`});
     if(c.cuC>=3&&!c.cuS){c.cuS=1;Q({fn:()=>summonSoldiers(c,2,50)})}}
    if(has(c,"pdz")&&c.azR!==b.round&&c.mv[2]){c.azR=b.round;Q({u:c,k:3,t:x,txt:`${c.n} : ${x.n} est immobilisé, il lance son ultime aussitôt`,mvx:{...c.mv[2],k:3,cd:0,keepCh:1,auto:1,sperm:null}})}}}}
  else x.imS=0}}
function fixCh(){const b=B;if(!b)return;for(const u of[...b.P,...b.E])if(has(u,"pbu"))u.ch=Math.min(u.need,Math.round(u.need*(u.dbn||0)/7))}

/* ---------- Mort : Nail/Piccolo, clones, Fishbone, EXP bonus ---------- */
function krillinSave(ally){
 if(!ally||ally.hp>=ally.mh*.1)return false;
 const kr=live(AL(ally)).find(x=>x!==ally&&has(x,"pkr")&&!x.krSaveUsed);if(!kr)return false;
 kr.krSaveUsed=1;ally.hp=ally.mh;ally.dead=0;ally.rmv=0;cleanse(ally);ally.fx="💚 Sauvé";
 lg(`✨ Krillin sauve ${ally.n} : soin complet et statuts supprimés !`);return true}
function nappaRush(u){
 if(!u||(!has(u,"pnp")&&!has(u,"pnv"))||u.npRush||u.hp<=0||u.hp>=u.mh*.2)return;
 const F=live(FO(u));if(!F.length)return;u.npRush=1;const x=rnd(F);
 lg("💥 "+(has(u,"pnv")?"Nappa et Vegeta passent":"Nappa passe")+" sous 20 % : Vague d’énergie automatique !");
 Q({fn:()=>{if(u.hp>0&&x.hp>0){hit(u,x,{k:0,t:"s",pw:P(150)});if(x.hp<=0){heal(u,u.mh*.3);lg("💚 "+u.n+" élimine sa cible et récupère 30 % de ses PV.")}rb();chkOver()}}})}
const _ko=ko;
ko=function(u){const was=u.dead;if(!was&&u&&!u.noKrSave&&u.hp<=0&&B&&krillinSave(u))return;_ko(u);if(!was&&u.dead&&B)pDeath(u)};
function pDeath(u){const b=B,k=b.lhA;
 if(has(u,"pnp")){const v=AL(u).find(z=>z.tagNappa===u);if(v){v.tagLocked=0;v.inv=0;v.tagNappa=null;lg("🛡️ "+v.n+" retrouve sa liberté : Nappa n’est plus là.")}}
 if(has(u,"pna")){const pc=live(AL(u)).find(z=>/^Piccolo/.test(z.n));if(pc){permAll(pc,1.75);pc.fx="+75 %";lg(`🟢 ${pc.n} absorbe ${u.n} : toutes ses stats +75 %`);Q({fn:()=>fxp("absorb",u,pc)})}}
 if(has(u,"psk"))for(const c of AL(u))if(c.clo===u&&c.hp>0){c.hp=0;c.dead=1;c.rmv=1;lg(`💨 Un clone de ${u.n} disparaît`)}
 if(u.isCl)u.rmv=1;
 if(k&&k.side!=u.side&&k.hp>0&&has(k,"pfi")&&!u.isCl){permAll(k,1.2);k.fx="+20 %";lg(`🐟 ${k.n} : ennemi tué, toutes ses stats +20 %`)}
 if(u.side=="e"&&b.wxp>1&&!u.isSh&&!u.owner&&!u.isCl&&!u.bxp&&window.LEVELS){u.bxp=1;
  try{const X=window.LEVELS,xp=Math.round(X.CFG.kill*(typeof RAR!="undefined"&&RAR[u.r]||1)*(u.boss?X.CFG.boss:1))*(b.wxp-1),got=[];
   for(const p of b.P){if(p.hp<=0||p.isSh||p.owner||p.isCl||!POOL.some(x=>x.n==p.n)||got.includes(p.n))continue;got.push(p.n);X.lvAdd(p.n,xp)}
   if(got.length){lg(`🐉 Vœu : +${xp} EXP supplémentaires pour chacun de tes alliés`);save()}}catch(e){console.error("[permanent] exp",e)}}}
for(const fn of["frWin","twWin"]){if(typeof window[fn]!="function")continue;const o=window[fn];
 window[fn]=function(){const r=o.apply(this,arguments);try{if(B&&B.wrs>1&&B.gain>0&&!B.wrsD){B.wrsD=1;const ex=B.gain*(B.wrs-1);S.d+=ex;B.gain+=ex;B.log.push(`🐉 Vœu : ressources ×${B.wrs} (+${ex} 💎)`);save()}}catch(e){console.error(e)}return r}}

/* ---------- Début de combat ---------- */
const _kzInit=kzInit;
kzInit=function(b){_kzInit(b);b.trp={p:[],e:[]};b.jnt={};
 for(const A of[b.P,b.E]){const E=A===b.P?b.E:b.P;
  for(const u of[...A]){u.fbf=u.fbf||[];
   const fz=A.some(z=>z!==u&&isFreezer(z));
   if(fz){if(has(u,"pdo")||has(u,"pza"))permAll(u,1.2);if(has(u,"psf")&&!u.sbr)permAll(u,1.1);if(has(u,"pdz"))permAll(u,2);
    if(has(u,"pcu")){u.ch=u.need;lg(`${u.n} : Freezer est là, son ultime est prêt dès le début`)}}
   if(has(u,"psk")&&A.some(z=>z!==u&&z.n=="Sasuke Uchiha"))permAll(u,1.1);
   if(has(u,"pnp")&&A.some(z=>z!==u&&z.n=="Vegeta (Saiyan Saga)")){permAll(u,1.5);const v=A.find(z=>z!==u&&z.n=="Vegeta (Saiyan Saga)");v.inv=999;v.tagLocked=1;v.tagNappa=u;lg("💪 Nappa et Vegeta : Nappa gagne +50 % de stats ; Vegeta est invulnérable mais ne peut pas attaquer.")}
   if(has(u,"ptm")){
    if(A.some(z=>z!==u&&z.n=="Kankuro")){u.ch=Math.min(u.need,Math.round(u.need*.3));lg(`🌪️ ${u.n} commence avec 30 % de son ultime grâce à Kankuro`)}
    if(A.some(z=>z!==u&&z.n=="Shikamaru Nara (PTS)")){perm(u,"spa",1.7);lg(`🌪️ ${u.n} gagne +70 % d’attaque spéciale grâce à Shikamaru`)}
   }
   if(has(u,"pch")&&A.some(z=>/Tien|Tenshinhan/.test(z.n))){const F=E.filter(x=>x.hp>0);if(F.length){const x=weakest(F);x.imm=Math.max(x.imm||0,1);lg(`${u.n} immobilise ${x.n} (l’ennemi le plus faible)`);Q({fn:()=>fxp("ctl1",u,x)})}}
   if(has(u,"pbu")){u.dbn=0;u.ch=0}
   if(has(u,"psk"))placeTrap(u)}}};

/* ---------- Fin de tour ---------- */
const _kzTick=kzTick;
kzTick=function(){const b=B;_kzTick();if(!b||B!==b)return;
 const all=[...b.P,...b.E];
 for(const u of all){if(u.prd>0)u.prd--;if(u.pdg>0)u.pdg--}
 const solds=()=>all.concat(b.P,b.E).filter((x,i,a)=>a.indexOf(x)==i&&x.hp>0&&x.n=="Soldat de Freezer"&&x.side).length;
 for(const u of live(all)){
  if(u.tagVegeta&&u.hp>0){const v=mate(u,"Vegeta (Saiyan Saga)");if(v){v.inv=999;v.tagLocked=1;v.tagNappa=u}}
  if(has(u,"pkr")&&!u.krSaveUsed){const ally=live(AL(u)).find(x=>x!==u&&x.hp<x.mh*.1);if(ally){u.krSaveUsed=1;heal(ally,ally.mh);cleanse(ally);lg(`✨ Krillin sauve ${ally.n} : soin complet et statuts supprimés !`)}}
  if(has(u,"pnp")||has(u,"pnv"))nappaRush(u);
  if(has(u,"pna")){const h=heal(u,u.mh*.05);if(h)lg(`${u.n} récupère ${h} PV (corps de Namek)`)}
  if(has(u,"pbu")){if(hasAlly(u,/^Dende/)){const h=heal(u,u.mh*.1);if(h)lg(`💚 Dende soigne ${u.n} (+${h} PV)`)}
   const p=.1+(hasAlly(u,/Krillin|Kuririn/)?.15:0)+(hasAlly(u,/Gohan/)?.15:0);
   if((u.dbn||0)<7&&Math.random()<p){u.dbn++;fixCh();u.fx="🐉 "+u.dbn+"/7";lg(`🐉 ${u.n} trouve une Dragon Ball (${u.dbn}/7)`);Q({fn:()=>fxp("ball",u)})}else Q({fn:()=>fxp("radar",u)})}
  if(has(u,"pza")&&!u.tfd){u.tg=Math.min(100,(u.tg||0)+33.5);if(u.tg>=100)lg(`💜 ${u.n} : la jauge de transformation est pleine !`)}
  if(has(u,"psf")&&b.round%2==0&&solds()<5&&live(AL(u)).length<6){const o=u;Q({fn:()=>summonSoldiers(o,1)})}
  if(has(u,"psa")&&!u.kam&&u.hp<u.mh*.25){const F=live(FO(u));if(F.length){u.kam=1;const x=weakest(F),s=u;lg(`💣 ${u.n} est mourant : il utilise son ultime sur ${x.n} !`);
   Q({fn:async()=>{if(s.hp<=0||x.hp<=0)return;[...b.P,...b.E].forEach(z=>{z.va=z.vs=""});PK.suicide(s,2,x,s.mv[2]);await playLa()}})}}}
 /* pièges : parchemins et kunais explosent en fin de tour */
 for(const side of["p","e"]){const keep=[];for(const tr of b.trp[side]){
  if(tr.o.hp<=0)continue;
  if(tr.t=="scroll"||tr.t=="kunai"){const F=live(FO(tr.o));if(F.length){const x=rnd(F);Q({fn:()=>trapBoom(tr,x)})}}else keep.push(tr)}
  b.trp[side]=keep}
 for(const u of live(all))if(has(u,"psk"))placeTrap(u);
 fixCh()};

/* ---------- Début de chaque tour : vide la file d’événements, retire les unités parties ---------- */
if(typeof duoCheck=="function"){const _dc=duoCheck;
 duoCheck=async function(b){await _dc.apply(this,arguments);if(B!==b)return;sweep();if(b.fr&&b.fr.length&&!b.over){await kzChain();rb()}}}

/* ---------- Boutons : action libre (mv[4]) ---------- */
const _btDo=btDo;
btDo=function(i){const b=B;try{if(b&&b.res&&b.mv!=null&&b.cur){const mm=b.cur.mv[b.mv],t=mm&&!mm.sup&&!mm.self?b.E[i]:null;if(t&&t.tagLocked&&t.hp>0&&live(b.E).some(x=>!x.tagLocked)){sfx("no");return}}}catch(e){console.error("[permanent] ciblage",e)}return _btDo.apply(this,arguments)};
const _btMove=btMove;
btMove=function(k){const b=B;
 if(k!=4)return _btMove.apply(this,arguments);
 if(!b||!b.res||b.over||b.busy||!av(b.cur).includes(4))return;
 sfx("click");freeAct(b.cur)};
async function freeAct(u){if(!u||u.hp<=0||u.dead)return;const b=B,m=u.mv[4];b.busy=1;
 try{
  if(m.fa=="nappaTag"){const V=mate(u,"Vegeta (Saiyan Saga)");if(V){if(u.hp<u.mh*.5){permAll(V,2);V.hp=V.mh;u.noKrSave=1;u.hp=0;ko(u);lg("💥 Nappa se sacrifie : Vegeta gagne +100 % dans toutes ses stats et récupère tous ses PV !");rb();chkOver();if(B===b&&!b.over){await fxp("nappaSacrifice",V,u);rb()}}else{const F=fuseNappa(u);if(F){b.cur=F;b.info=F;rb();await fxp("fuse",F,u,V);rb()}}}}
  else if(m.fa=="trf"){doTransform(u);rb();await fxp("transform",u);rb()}
  else if(m.fa=="tag"){const Z=AL(u).find(z=>z.hp>0&&z.n=="Zarbon"),F=fuse(u);if(F){b.cur=F;b.info=F;rb();await fxp("fuse",F,u,Z);rb()}}
  else if(m.fa=="jnt"){const r=b.res;b.res=null;b.mv=null;await joint(u);if(B===b){rb();await kzChain();if(B===b)r&&r()}}}
 catch(e){console.error(e)}finally{if(B===b)b.busy=0;rb()}}
const _btAI=btAI;
btAI=function(u){
 if(u.mv&&u.mv[4]&&freeOK(u)){const f=u.mv[4].fa;
  if(f=="nappaTag"){Q({fn:()=>freeAct(u)});return}
  if(f=="jnt"){Q({fn:()=>joint(u)});return}
  if(f=="tag"){Q({fn:async()=>{const Z=AL(u).find(z=>z.hp>0&&z.n=="Zarbon"),F=fuse(u);if(F){rb();await fxp("fuse",F,u,Z);rb()}}});return}
  if(f=="trf"){doTransform(u);Q({fn:()=>fxp("transform",u)})}}
 return _btAI.apply(this,arguments)};

/* ---------- Affichage : libellés, clones automatiques, statuts ---------- */
function labels(){const b=B;if(!b)return;fixCh();
 for(const u of[...b.P,...b.E]){const m=u.mv&&u.mv[4];if(!m)continue;
  if(m.fa=="trf")m.sm=u.tfd?"":Math.min(100,Math.round(u.tg||0))+" %";
  else if(m.fa=="jnt")m.sm=b.jnt&&b.jnt[u.side]?"fait":ropeOf(u)?"prête":"corde ?";
  else if(m.fa=="tag")m.sm=freeOK(u)?"prêt":"Zarbon";else if(m.fa=="nappaTag")m.sm=freeOK(u)?"prêt":"< 60 % PV + Vegeta"}}
function autoClone(){const b=B;if(!b||!b.res||b.over||b.busy)return;const c=b.cur;if(!c||!c.isCl||c.side!="p"||b.mv!=null)return;
 const key=b.round+":"+b.P.indexOf(c);if(b.clK===key)return;b.clK=key;
 setTimeout(()=>{if(B!==b||b.cur!==c||!b.res||b.mv!=null)return;const F=live(b.E);if(!F.length)return;btMove(0);if(B===b&&b.mv==0)btDo(b.E.indexOf(rnd(F)))},650)}
if(typeof render=="function"){const _r=render;render=function(){try{labels()}catch(e){}const r=_r.apply(this,arguments);try{autoClone()}catch(e){}return r}}
const _stx=stx;
stx=function(u){let h=_stx(u);const bo=[],ma=[],t=n=>n+" tour"+(n>1?"s":"");
 if(u.prd>0)bo.push(`Dégâts subis −${Math.round((u.prv||.1)*100)} % (${t(u.prd)})`);
 if(u.pdg>0)bo.push(`Esquive +${Math.round((u.pdv||0)*100)} % (${t(u.pdg)})`);
 if(u.tfd)bo.push("Super Zarbon : toutes les stats +35 %");
 if(has(u,"pza")&&!u.tfd)bo.push(`Jauge de transformation : ${Math.round(u.tg||0)} %`);
 if(has(u,"pbu"))bo.push(`Dragon Balls : ${u.dbn||0}/7`);
 if(u.isCl)bo.push("Clone de Sakura (1 PV)");
 if(u.psn>0)ma.push(`Poison : −5 % de PV par attaque (${u.psn} attaque${u.psn>1?"s":""})`);
 if(!bo.length&&!ma.length)return h;
 const hint='<p class="hint" style="text-align:left">Aucun</p>',sp="<h4>⚠️ Malus actuels</h4>",li=a=>a.map(x=>`<p>${x}</p>`).join("");
 let i=h.indexOf(sp);if(i<0)return h;let A=h.slice(0,i),Bm=h.slice(i+sp.length);
 if(bo.length)A=A.replace(hint,"")+li(bo);
 if(ma.length){Bm=Bm.replace(hint,"");const j=Bm.lastIndexOf("</div>");Bm=(j>=0?Bm.slice(0,j)+li(ma)+Bm.slice(j):Bm+li(ma))}
 return A+sp+Bm};

window.PERM.T={fuse,doTransform,joint,freeOK,wishes,summonSoldiers};window.PERM.SD=SD;window.PERM.NAMES=NAMES;window.PERM.SUPERZ=SUPERZ;window.PERM.mate=mate;
})();
