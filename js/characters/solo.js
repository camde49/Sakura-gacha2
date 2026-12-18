/* =====================================================================
   BOOSTER SOLO LEVELING — kits, passifs, statuts et mécaniques spéciales
   Chargé APRÈS frieren.js / frieren-fx.js (voir FILES dans accounts.js).
   Les animations (dessinées en CSS/SVG, sans emoji) sont dans solo-fx.js.

   Pour équilibrer : change les stats dans SD (PV, stats, coût d’ultime) ou les pourcentages dans KITS.<Nom>.
   Convention : 100 % de l’attaque = pw 60 (P(100)), comme les autres boosters.
   Ce fichier ne modifie le moteur que par « enveloppes » (hit, doAct, ko, kzTick, kzInit, spd, dgc, av, mkU, bacl).
   ===================================================================== */
(function(){
"use strict";
if(typeof KITS=="undefined"||typeof POOL=="undefined")return;
const P=p=>Math.round(p*.6);
const AL=u=>u.side=="p"?B.P:B.E, FO=u=>u.side=="p"?B.E:B.P;
const live=a=>a.filter(x=>x.hp>0), rnd=a=>a[Math.random()*a.length|0];
const lg=s=>{if(B)B.log.push(s)};
const Q=e=>{(B.fr=B.fr||[]).push(e)};
const STK=["atk","spa","def","sdf","spd"];
const SKN={atk:"Attaque",spa:"Att. spé",def:"Défense",sdf:"Déf. spé",spd:"Vitesse"};
const MAL=["imm","slt","brn","sdd","dfd","dft","rev","blk","cnf","par","slp","bld"];
const FXS=(u,mv,tg)=>{u.vs=mv.vfx;tg.forEach(x=>{x.va=mv.vfx});if(mv.pre)B.la={u,mv}};
window.SOLO={AL,FO,live,rnd,STK};

/* ---------- Buffs (utilisent le système de bonus de frieren.js : u.fbf = temporaires, u.fst = permanents) ---------- */
function addB(u,k,m,t){(u.fbf=u.fbf||[]).push({k,m,t});if(k=="spd"&&m>1)spdUp(u)}
function perm(u,k,m){u.fst=u.fst||{};u.fst[k]=(u.fst[k]||1)*m;if(k=="spd"&&m>1)spdUp(u)}
function heal(x,amt){if(!x||x.hp<=0||x.bld>0)return 0;const h=Math.max(0,Math.min(x.mh-x.hp,Math.round(amt)));if(h>0){x.hp+=h;x.fx="+"+h}return h}
function shield(x,pc){const g=Math.round(x.mh*pc/100);x.shd=Math.min(x.mh,Math.round((x.shd||0)+g));x.fx="Bouclier "+g;return g}
function lvl(u){if(has(u,"sjw"))Q({fn:()=>NV.sLvl(u)})}
/* Cha Hae-In : chaque hausse de vitesse déclenche son attaque de base (max 3 par tour) */
function spdUp(u){if(!B||!has(u,"scx")||u.hp<=0||(u.autoN||0)>=3||u.imm>0)return;u.autoN=(u.autoN||0)+1;
 const F=live(FO(u));if(!F.length)return;const x=F.find(z=>z.cmb)||rnd(F);
 Q({u,k:0,t:x,txt:`${u.n} : sa vitesse augmente, elle attaque aussitôt`})}
function rage(u){if(u.ragD||u.hp<=0)return;u.ragD=1;u.rgt=2;STK.forEach(k=>addB(u,k,1.5,2));
 lg(`${u.n} entre en mode rage (toutes ses stats +50 %, 2 tours)`);Q({fn:()=>NV.sRage(u)})}
function clearOne(x){const l=MAL.filter(k=>x[k]>0);if(x.cur&&x.cur.t>0)l.push("cur");if(x.accv>0)l.push("acc");
 const neg=(x.fbf||[]).filter(b=>b.m<1&&b.t>0);if(neg.length)l.push("neg");if(!l.length)return null;
 const k=rnd(l);if(k=="cur")x.cur=null;else if(k=="acc"){x.accv=0;x.acct=0}else if(k=="neg"){const b=rnd(neg);x.fbf.splice(x.fbf.indexOf(b),1)}else{x[k]=0;if(k=="imm")x.frz=0}return k}
const lowest=a=>a.reduce((m,x)=>x.hp/x.mh<m.hp/m.mh?x:m);

/* ---------- Passifs ---------- */
PS.smr=["Détermination","+50 % d’attaque à chaque ennemi qu’elle tue elle-même. Si un allié tue un ennemi : seulement +10 %"];
PS.smn=["Esprit d’équipe","Pour chaque allié vivant, sa vitesse augmente de 20 %"];
PS.sat=["Constitution robuste","20 % de chances de coup critique. Sous 50 % de PV : mode rage pendant 2 tours (aura rouge) : toutes ses stats +50 %"];
PS.shk=["Soutien défensif","Quand une attaque avancée est utilisée dans son équipe, la défense OU la défense spéciale de toute l’équipe augmente de 10 % (3 tours)"];
PS.sip=["Instinct offensif","20 % de chances d’esquiver · 20 % de taux de coup critique"];
PS.ske=["Ombre insaisissable","Esquive +30 %. Chaque attaque réduit la précision de l’adversaire de 10 % pendant 2 tours"];
PS.sak=["Énergie protectrice","Chaque fois qu’un allié utilise une attaque qui inflige des dégâts spéciaux, son attaque spéciale augmente de 5 % pendant 3 tours"];
PS.skz=["Expérience du terrain","À chaque tour, son attaque OU son attaque spéciale augmente de 50 % de sa valeur de base (cumulable)"];
PS.stf=["Chasseuse d’ombres","Attaquer un ennemi immobilisé ou qui saigne augmente de 30 % sa perforation"];
PS.smb=["Soutien vital","Quand un allié passe sous 30 % de PV, il reçoit un petit soin de 15 % de ses PV (1 fois par allié). Si Min meurt alors que Sung Jin Woo est sur le terrain : il ressuscite avec 50 % de ses PV et change d’illustration"];
PS.smd=["Corps de fer · Protecteur","Réduit les dégâts reçus de 10 %. Quand un allié est attaqué : 20 % de chances d’attirer l’attaque vers lui (s’il le fait, il se soigne de 10 % de ses PV après l’attaque)"];
PS.scj=["Maîtrise élémentaire · Combustion prolongée","Pour chaque ennemi qui brûle : +20 % d’attaque spéciale. Si un ennemi en invoque un autre (passif ou capacité), Choi réalise aussitôt son attaque de base sur l’invocateur"];
PS.sby=["Instinct animal · Prédateur","Quand il n’est pas transformé : −20 % de dégâts reçus. Transformé : chaque attaque a 25 % de chances d’infliger saignement (si la cible saigne déjà : +10 % de bouclier) ; sous 50 % de PV : mode rage"];
PS.scx=["Sens du mana · Épéiste prodigieuse","+20 % de critique, +10 % de dégâts critiques. Sur un ennemi avec l’effet combo : +50 % de critique et +30 % de dégâts critiques (attaquer 2 fois de suite le même ennemi). Chaque critique : vitesse +50 % (2 tours). Chaque hausse de vitesse : attaque de base automatique (priorité à l’ennemi avec l’effet combo)"];
PS.sgr=["Fierté du chasseur japonais · Maître épéiste","+50 % de dégâts contre un boss. Dernier en vie de son équipe : utilise son attaque avancée automatiquement et gagne 30 % d’ultime. S’il tue un ennemi avec une attaque : la réutilise sur un ennemi aléatoire (1 fois par tour)"];
PS.sjw=["Monarque des ombres","Chaque tour : +10 % dans une stat aléatoire. Chaque ennemi tué : +30 % dans une stat aléatoire. Soif de sang : au 1er tour, défenses de tous les ennemis −15 %. Mutilation : +20 % de critique. Commence avec 50 % d’ultime, utilisable dès 10 %. Un ennemi qui meurt a 30 % de chances d’être ressuscité en allié (si l’ultime est à plus de 50 %). Avec au moins 3 ombres : domaine du monarque (stats des ombres +50 %). Seul dans son équipe : invoque 3 ombres gratuitement"];
PS.sbe=["Régénération monstrueuse · Loyauté absolue","Récupère 10 % de ses PV à chaque fin de tour. 1 fois par combat, survit à 1 PV à une attaque fatale. Avec Sung Jin Woo dans l’équipe : il devient une ombre (stats −20 %, nouvelle illustration) et profite du domaine du monarque"];
PS.sig=["Maître de l’épée","25 % de chances de coup critique. Chaque critique : attaque de base automatique sur un ennemi aléatoire"];
PS.sir=["Corps indestructible","−25 % de dégâts reçus. Si un ennemi utilise un ultime sur un autre allié, cet allié gagne 20 % de bouclier et −10 % de dégâts reçus (2 tours)"];
PS.stk=["Instinct sauvage","Sous 50 % de PV : mode rage pendant 2 tours (toutes ses stats +50 %)"];
PS.stu=["Maîtrise des arcanes","Plus il est lent, plus son attaque spéciale augmente (jusqu’à +100 %). Chaque tour, il perd 20 % de vitesse"];
PS.ska=["Prédateur aérien","À chaque attaque avancée ou ultime : +10 % d’esquive et +30 % de vitesse"];
PS.sfo=["Supériorité numérique","Les dégâts infligés augmentent de 25 % par autre fourmi présente sur le terrain"];

/* ---------- Kits ---------- */
const M=(k,t,nm,pct,o)=>({k,t,nm,pw:P(pct),so:1,pre:1,...o});
const U=(k,nm,o)=>({k,t:"s",nm,so:1,pre:1,sup:1,self:1,...o});
/* SD : stats (PV, att, att. spé, déf, déf. spé, vitesse) + coût de l’ultime (nd) */
const SD={
 "Mari Ishida":{mh:70,atk:60,spa:20,def:40,sdf:40,spd:70,nd:70},
 "Minoru Hoshino":{mh:65,atk:20,spa:65,def:35,sdf:45,spd:50,nd:70},
 "Atsushi Kumamoto":{mh:85,atk:60,spa:20,def:55,sdf:35,spd:40,nd:75},
 "Hanekawa":{mh:70,atk:20,spa:60,def:45,sdf:55,spd:55,nd:75},
 "Ippei Izawa":{mh:75,atk:75,spa:25,def:45,sdf:40,spd:75,nd:100},
 "Kei":{mh:70,atk:70,spa:25,def:40,sdf:40,spd:85,nd:110},
 "Akari Shimizu":{mh:75,atk:20,spa:75,def:45,sdf:60,spd:60,nd:100},
 "Kenzo Tanaka":{mh:90,atk:45,spa:45,def:50,sdf:50,spd:60,nd:120},
 "Tatsumi Fushijima":{mh:80,atk:75,spa:25,def:50,sdf:45,spd:75,nd:130},
 "Min Byung-Gyu":{mh:90,atk:20,spa:70,def:55,sdf:75,spd:55,nd:130},
 "Ma Dongwook":{mh:110,atk:85,spa:20,def:80,sdf:55,spd:40,nd:150},
 "Choi Jong-in":{mh:90,atk:40,spa:90,def:50,sdf:65,spd:60,nd:160},
 "Baek Yoonho":{mh:105,atk:90,spa:45,def:65,sdf:60,spd:70,nd:145},
 "Cha Hae-In":{mh:95,atk:100,spa:30,def:55,sdf:55,spd:90,nd:190},
 "Goto Ryuji":{mh:105,atk:100,spa:30,def:65,sdf:55,spd:65,nd:190},
 "Sung Jin Woo":{mh:100,atk:90,spa:90,def:60,sdf:60,spd:75,nd:260},
 "Beru":{mh:115,atk:105,spa:65,def:60,sdf:55,spd:85,nd:220},
 "Igris":{mh:85,atk:85,spa:20,def:60,sdf:45,spd:75,nd:120},
 "Iron":{mh:100,atk:70,spa:15,def:80,sdf:55,spd:35,nd:110},
 "Tank":{mh:95,atk:80,spa:25,def:55,sdf:50,spd:60,nd:110},
 "Tusk":{mh:75,atk:20,spa:85,def:35,sdf:65,spd:50,nd:120},
 "Kaisel":{mh:80,atk:75,spa:70,def:45,sdf:50,spd:90,nd:130},
 "Fourmis de l’ombre":{mh:45,atk:55,spa:10,def:30,sdf:25,spd:60,nd:90}};
const K=(n,ps,mv)=>{const d=SD[n];KITS[n]={mh:d.mh,atk:d.atk,spa:d.spa,def:d.def,sdf:d.sdf,spd:d.spd,ps,mv}};

K("Mari Ishida",["smr"],[
 M(0,"p","Frappe rapide",100,{vfx:"sMa0",ds:"Inflige 100 % de l’attaque"}),
 M(1,"p","Enchaînement tranchant",70,{hits:3,cd:2,vfx:"sMa1",ds:"Inflige 3 coups de 70 % de l’attaque"}),
 M(2,"p","Danse de la lame",200,{sl:35,vfx:"sMa2",ds:"Inflige 200 % de l’attaque et ralentit la cible de 35 %"})]);
K("Minoru Hoshino",["smn"],[
 M(0,"s","Tir précis",100,{vfx:"sMi0",ds:"Inflige 100 % de l’attaque spéciale"}),
 M(1,"s","Projectile continu",130,{aoe:2,cd:2,vfx:"sMi1",ds:"Inflige 130 % de l’attaque spéciale à 2 ennemis"}),
 M(2,"s","Barrage concentré",200,{imm:.7,vfx:"sMi2",ds:"Inflige 200 % de l’attaque spéciale, 70 % de chances d’immobiliser"})]);
K("Atsushi Kumamoto",["sat"],[
 M(0,"p","Coup puissant",100,{vfx:"sAt0",ds:"Inflige 100 % de l’attaque"}),
 M(1,"p","Charge brutale",130,{imm:.3,cd:2,vfx:"sAt1",ds:"Inflige 130 % de l’attaque, 30 % de chances d’immobiliser"}),
 M(2,"p","Impact dévastateur",300,{vfx:"sAt2",ds:"Inflige 300 % de l’attaque"})]);
K("Hanekawa",["shk"],[
 M(0,"s","Trait magique",80,{vfx:"sHa0",ds:"Inflige 80 % de l’attaque spéciale"}),
 U(1,"Égide purificatrice",{self:0,cd:2,sf:"hkshield",vfx:"sHa1",ds:"Donne 30 % de bouclier à un allié et lui retire 1 malus aléatoire s’il en a un"}),
 U(2,"Relais de pouvoir",{self:0,ex:1,sf:"hkgrant",vfx:"sHa2",ds:"Un allié choisi peut attaquer juste après cette attaque, quelle que soit sa vitesse"})]);
K("Ippei Izawa",["sip"],[
 M(0,"p","Entaille",100,{po:"low10",vfx:"sIp0",ds:"Inflige 100 % de l’attaque et augmente sa stat la plus basse de 10 %"}),
 M(1,"p","Double entaille",80,{hits:2,cd:2,vfx:"sIp1",ds:"Inflige 2 coups de 80 % de l’attaque"}),
 M(2,"p","Frappe du chasseur",230,{po:"spd50",vfx:"sIp2",ds:"Inflige 230 % de l’attaque et augmente sa vitesse de 50 % jusqu’à la fin du combat"})]);
K("Kei",["ske"],[
 M(0,"p","Apparition fumée",100,{vfx:"sKe0",ds:"Inflige 100 % de l’attaque"}),
 M(1,"p","Pas fantôme",130,{po:"dg10",cd:2,vfx:"sKe1",ds:"Inflige 130 % de l’attaque et augmente de 10 % son taux d’esquive"}),
 M(2,"p","Exécution silencieuse",300,{xb:"exec",vfx:"sKe2",ds:"Inflige 300 % de l’attaque. Si l’ennemi a 50 % de PV ou moins : 50 % de chances de coup critique"})]);
K("Akari Shimizu",["sak"],[
 M(0,"s","Projectile lumineux",80,{ab:["spa",1.25,2],vfx:"sAk0",ds:"Inflige 80 % de l’attaque spéciale et augmente l’attaque spéciale des alliés de 25 % pendant 2 tours"}),
 M(1,"s","Sceau affaiblissant",110,{db:["def",.75,2],cd:2,vfx:"sAk1",ds:"Inflige 110 % de l’attaque spéciale et réduit de 25 % la défense de la cible pendant 2 tours"}),
 U(2,"Rayon purificateur",{sf:"akray",vfx:"sAk2",ds:"Donne 30 % de chances de coup critique et 15 % de perforation à toute l’équipe pendant 2 tours"})]);
K("Kenzo Tanaka",["skz"],[
 M(0,"p","Lame du chasseur",70,{vfx:"sKz0",ds:"Inflige 70 % de l’attaque"}),
 M(1,"p","Frappe ascendante",100,{cd:2,vfx:"sKz1",ds:"Inflige 100 % de l’attaque"}),
 M(2,"s","Croissant destructeur",150,{aoe:2,vfx:"sKz2",ds:"Inflige 150 % de l’attaque spéciale à 2 ennemis"})]);
K("Tatsumi Fushijima",["stf"],[
 M(0,"p","Tranchant énergétique",80,{vfx:"sTa0",ds:"Inflige 80 % de l’attaque"}),
 M(1,"p","Tranchant continu",140,{aoe:2,bld:1,cd:3,vfx:"sTa1",ds:"Inflige 140 % de l’attaque à 2 ennemis et leur inflige saignement (empêche le soin, −5 % de PV par tour, 3 tours)"}),
 M(2,"p","Tranchée instantanée",200,{imm:.7,vfx:"sTa2",ds:"Inflige 200 % de l’attaque, 70 % de chances d’immobiliser"})]);
K("Min Byung-Gyu",["smb"],[
 M(0,"s","Frappe lumineuse",70,{vfx:"sMb0",ds:"Inflige 70 % de l’attaque spéciale"}),
 U(1,"Bénédiction curative",{cd:3,sf:"mbheal",vfx:"sMb1",ds:"Soigne l’allié qui a le moins de PV (35 % de ses PV max)"}),
 U(2,"Miracle du guérisseur",{sf:"mbmiracle",vfx:"sMb2",ds:"Soigne toute l’équipe de 30 % et augmente leur défense et défense spéciale de 40 % (2 tours)"})]);
K("Ma Dongwook",["smd"],[
 M(0,"p","Poing d’acier",110,{vfx:"sMd0",ds:"Inflige 110 % de l’attaque"}),
 U(1,"Rempart humain",{cd:3,sf:"mdwall",vfx:"sMd1",ds:"Réduit les dégâts subis de 25 % pendant 1 tour et provoque les ennemis"}),
 M(2,"p","Séisme du colosse",120,{aoe:6,db:["atk",.8,2],vfx:"sMd2",ds:"Inflige 120 % de l’attaque à tous les ennemis et réduit leur attaque de 20 % (2 tours)"})]);
K("Choi Jong-in",["scj"],[
 M(0,"s","Projectile de flammes",120,{cb:[.2,2,3],vfx:"sCj0",ds:"Inflige 120 % de l’attaque spéciale, 20 % de chances de brûler 2 à 3 tours"}),
 M(1,"s","Cercle de combustion",170,{aoe:6,cb:[.75,2,3],cd:3,vfx:"sCj1",ds:"Inflige 170 % de l’attaque spéciale à tous les ennemis, 75 % de chances de brûler 2 à 3 tours"}),
 M(2,"p","Enfer incandescent",250,{aoe:6,xb:"burn2",vfx:"sCj2",ds:"Inflige 250 % de l’attaque à tous les ennemis. Un ennemi qui brûle perd sa brûlure : les dégâts qu’il subit sont doublés"})]);
K("Baek Yoonho",["sby"],[
 M(0,"p","Griffes bestiales",110,{bld:.45,vfx:"sBy0",ds:"Inflige 110 % de l’attaque, 45 % de chances d’infliger saignement"}),
 M(1,"s","Rugissement du tigre blanc",80,{aoe:6,two:{t:"p",nm:"Bond du tigre blanc",pct:140,vfx:"sBy1b",tg:"one"},cd:3,vfx:"sBy1",ds:"Inflige 80 % de l’attaque spéciale à tous les ennemis (rugissement), puis 140 % de l’attaque à 1 ennemi"}),
 U(2,"Transformation du tigre blanc",{sf:"bytrans",vfx:"sBy2",ds:"Se transforme (nouvelle illustration) : toutes ses stats +40 % (permanent)"})]);
K("Cha Hae-In",["scx"],[
 M(0,"p","Lame lumineuse",70,{vfx:"sCh0",ds:"Inflige 70 % de l’attaque"}),
 M(1,"p","Danse de l’épée",40,{hits:5,sb:["spd",1.3,2],cd:3,vfx:"sCh1",ds:"Inflige 5 coups de 40 % de l’attaque sur 1 ennemi et augmente sa vitesse de 30 % (2 tours)"}),
 M(2,"p","Éclat de la chasseuse",330,{vfx:"sCh2",ds:"Inflige 330 % de l’attaque à 1 ennemi"})]);
K("Goto Ryuji",["sgr"],[
 M(0,"p","Frappe du chef",120,{imm:.3,vfx:"sGr0",ds:"Inflige 120 % de l’attaque, 30 % de chances d’immobiliser 1 tour"}),
 M(1,"p","Pression du roi",170,{db:["def",.7,2],cd:3,vfx:"sGr1",ds:"Inflige 170 % de l’attaque et réduit de 30 % la défense de la cible (2 tours)"}),
 M(2,"p","Tranchant impérial",200,{vfx:"sGr2",ds:"Inflige 200 % de l’attaque à 1 ennemi"})]);
K("Sung Jin Woo",["sjw"],[
 M(0,"p","Frappe des ombres",90,{xb:"sstrike",vfx:"sSj0",ds:"Inflige 90 % de l’attaque, +25 % par allié vivant dans l’équipe"}),
 M(1,"s","Extraction des ombres",150,{imm:.5,cd:2,vfx:"sSj1",ds:"Inflige 150 % de l’attaque spéciale, 50 % de chances d’immobiliser"}),
 U(2,"Ombre",{sf:"sjwshadow",vfx:"",pre:0,ds:"Ouvre un menu : dépense un pourcentage de l’ultime pour invoquer des ombres (Igris 80 %, Iron 60 %, Tank 40 %, Tusk 40 %, Kaisel 70 %, Fourmis de l’ombre 10 %), 2 ombres maximum par tour. Utilisable dès 10 % d’ultime"})]);
K("Beru",["sbe"],[
 M(0,"p","Griffes du roi",140,{bld:.4,vfx:"sBe0",ds:"Inflige 140 % de l’attaque, 40 % de chances d’infliger saignement"}),
 M(1,"p","Dévoration",120,{ls:.4,cd:3,vfx:"sBe1",ds:"Inflige 120 % de l’attaque et se soigne de 40 % des dégâts infligés"}),
 M(2,"p","Roi des fourmis",250,{ls:.5,two:{t:"s",nm:"Explosion du roi",pct:100,vfx:"sBe2b",tg:"same"},vfx:"sBe2",ds:"Inflige 250 % de l’attaque puis 100 % de l’attaque spéciale, et récupère 50 % des dégâts infligés en PV"})]);
/* Ombres de Sung Jin Woo (invocations de l’ultime « Ombre ») */
K("Igris",["sig"],[
 M(0,"p","Entaille royale",80,{aoe:2,vfx:"sIg0",ds:"Inflige 80 % de l’attaque à 2 ennemis"}),
 M(1,"p","Danse du chevalier",150,{cd:2,vfx:"sIg1",ds:"Inflige 150 % de l’attaque à 1 ennemi"}),
 M(2,"p","Exécution du chevalier",170,{sk:[.3,4],vfx:"sIg2",ds:"Inflige 170 % de l’attaque et augmente ses chances de coup critique de 30 % pendant 4 tours"})]);
K("Iron",["sir"],[
 M(0,"p","Frappe brutale",100,{pen:.15,vfx:"sIr0",ds:"Inflige 100 % de l’attaque avec 15 % de perforation"}),
 U(1,"Mur d’acier",{cd:2,sf:"ironwall",vfx:"sIr1",ds:"Donne 15 % de bouclier à toute son équipe"}),
 M(2,"p","Écrasement colossal",150,{aoe:6,slp:[.6,30],vfx:"sIr2",ds:"Inflige 150 % de l’attaque à tous les ennemis, 60 % de chances de baisser leur vitesse"})]);
K("Tank",["stk"],[
 M(0,"p","Griffes glaciales",90,{fz:.2,vfx:"sTk0",ds:"Inflige 90 % de l’attaque, 20 % de chances de geler"}),
 M(1,"p","Charge bestiale",140,{imm:.8,cd:2,vfx:"sTk1",ds:"Inflige 140 % de l’attaque, 80 % de chances d’immobiliser (étourdir)"}),
 M(2,"p","Avalanche dévastatrice",170,{aoe:6,fz:.5,vfx:"sTk2",ds:"Inflige 170 % de l’attaque à tous les ennemis, 50 % de chances de geler"})]);
K("Tusk",["stu"],[
 M(0,"s","Projectile magique",100,{sb:["spa",1.1,3],vfx:"sTu0",ds:"Inflige 100 % de l’attaque spéciale et augmente son attaque spéciale de 10 % (3 tours)"}),
 M(1,"s","Prison gravitationnelle",60,{sl:60,cd:2,vfx:"sTu1",ds:"Inflige 60 % de l’attaque spéciale à 1 ennemi et baisse sa vitesse de 60 %"}),
 M(2,"s","Météore des ombres",230,{aoe:3,vfx:"sTu2",ds:"Inflige 230 % de l’attaque spéciale à 3 ennemis"})]);
K("Kaisel",["ska"],[
 M(0,"p","Serres aériennes",110,{bld:1,vfx:"sKa0",ds:"Inflige 110 % de l’attaque et inflige saignement"}),
 M(1,"s","Souffle des ténèbres",150,{aoe:6,cd:2,vfx:"sKa1",ds:"Inflige 150 % de l’attaque spéciale à tous les ennemis"}),
 M(2,"p","Tempête céleste",130,{aoe:6,two:{t:"s",nm:"Plongée d’ombre",pct:150,vfx:"sKa2b",tg:"all"},vfx:"sKa2",ds:"Inflige 130 % de l’attaque puis 150 % de l’attaque spéciale à tous les ennemis"})]);
K("Fourmis de l’ombre",["sfo"],[
 M(0,"p","Morsure collective",90,{vfx:"sFo0",ds:"Inflige 90 % de l’attaque"}),
 M(1,"p","Déferlement",100,{aoe:6,cd:2,vfx:"sFo1",ds:"Inflige 100 % de l’attaque à tous les ennemis"}),
 M(2,"p","Dévoration de l’essaim",150,{aoe:2,pen:.25,vfx:"sFo2",ds:"Inflige 150 % de l’attaque à 2 ennemis et perfore leur défense de 25 %"})]);

/* ---------- Passifs Solo Leveling : 1 idée = 1 passif = 1 nom ---------- */
/* Les clés historiques restent les clés de mécanique ; les clés ajoutées sont uniquement descriptives. */
function splitPassive(card,key,parts){
 const first=parts[0];PS[key]=[first[0],first[1]];const ids=[key];
 parts.slice(1).forEach((p,i)=>{const id=key+"v"+(i+2);PS[id]=[p[0],p[1]];ids.push(id)});
 if(KITS[card])KITS[card].ps=ids;
}
splitPassive("Mari Ishida","smr",[["Détermination du chasseur","Quand elle élimine elle-même un ennemi : +50 % d’Attaque."],["Instinct de meute","Quand un allié élimine un ennemi : +10 % d’Attaque."]]);
splitPassive("Atsushi Kumamoto","sat",[["Frappe critique","Possède 20 % de chances de coup critique."],["Rage du survivant","Sous 50 % de PV : déclenche le mode rage pendant 2 tours, toutes ses stats +50 %."]]);
splitPassive("Ippei Izawa","sip",[["Esquive instinctive","Possède 20 % de chances d’esquiver."],["Précision offensive","Possède 20 % de chances de coup critique."]]);
splitPassive("Kei","ske",[["Pas fantôme","Esquive +30 %."],["Brouillage de précision","Chaque attaque réduit la précision de l’adversaire de 10 % pendant 2 tours."]]);
splitPassive("Min Byung-Gyu","smb",[["Soutien vital","Quand un allié passe sous 30 % de PV, il récupère 15 % de ses PV. Une fois par allié."],["Dernier miracle","Si Min meurt alors que Sung Jin Woo est sur le terrain, il ressuscite avec 50 % de ses PV et devient une ombre."]]);
splitPassive("Ma Dongwook","smd",[["Corps de fer","Réduit les dégâts reçus de 10 %."],["Protecteur","Quand un allié est attaqué : 20 % de chances d’attirer l’attaque. S’il s’interpose, il récupère 10 % de ses PV après l’attaque."]]);
splitPassive("Choi Jong-in","scj",[["Maîtrise élémentaire","Pour chaque ennemi qui brûle : +20 % d’Att. spé."],["Combustion prolongée","Si un ennemi invoque une unité par passif ou capacité, Choi utilise immédiatement son attaque de base sur l’invocateur."]]);
splitPassive("Baek Yoonho","sby",[["Instinct animal","Quand il n’est pas transformé : dégâts reçus −20 %."],["Prédateur","Transformé : chaque attaque a 25 % de chances d’infliger Saignement. Si la cible saigne déjà, il gagne 10 % de bouclier."],["Rage bestiale","Sous 50 % de PV lorsqu’il est transformé : déclenche le mode rage."]]);
splitPassive("Cha Hae-In","scx",[["Sens du mana","Possède +20 % de chances de critique et +10 % de dégâts critiques."],["Combo meurtrier","Sur un ennemi avec l’effet Combo : +50 % de chances de critique et +30 % de dégâts critiques."],["Vitesse de l’épée","Chaque coup critique augmente sa vitesse de 50 % pendant 2 tours."],["Danse automatique","Chaque hausse de vitesse déclenche une attaque de base automatique (3 fois maximum par tour)."]]);
splitPassive("Goto Ryuji","sgr",[["Fierté du chasseur japonais","Inflige +50 % de dégâts contre les boss."],["Dernier rempart","Seul survivant de son équipe : utilise automatiquement son attaque avancée et récupère 30 % d’ultime."],["Exécution en chaîne","S’il élimine un ennemi avec une attaque, il la réutilise sur un ennemi aléatoire (1 fois par tour)."]]);
splitPassive("Sung Jin Woo","sjw",[["Monarque des ombres","Chaque tour : +10 % dans une statistique aléatoire."],["Croissance du monarque","Chaque ennemi éliminé : +30 % dans une statistique aléatoire."],["Soif de sang","Au premier tour, réduit de 15 % les défenses de tous les ennemis."],["Mutilation","Possède +20 % de chances de coup critique."],["Jauge du monarque","Commence avec 50 % d’ultime et peut utiliser son ultime dès 10 %."],["Extraction nécromantique","Un ennemi éliminé a 30 % de chances d’être ressuscité comme allié si la jauge d’ultime dépasse 50 %."],["Domaine du monarque","Avec au moins 3 ombres : les stats des ombres augmentent de 50 %."],["Armée des ombres","S’il est seul dans son équipe, invoque gratuitement 3 ombres au début du combat."]]);
splitPassive("Beru","sbe",[["Régénération monstrueuse","Récupère 10 % de ses PV à chaque fin de tour."],["Survie absolue","Une fois par combat, survit à une attaque fatale avec 1 PV."],["Loyauté absolue","Avec Sung Jin Woo dans l’équipe, devient une ombre (stats −20 %) et profite du Domaine du monarque."]]);
splitPassive("Iron","sir",[["Corps indestructible","Réduit les dégâts reçus de 25 %."],["Protection du monarque","Quand un ennemi utilise un ultime sur un autre allié, cet allié gagne 20 % de bouclier et subit 10 % de dégâts en moins pendant 2 tours."]]);
splitPassive("Tusk","stu",[["Maîtrise des arcanes","Plus il est lent, plus son Att. spé augmente (jusqu’à +100 %)."],["Lenteur accumulée","À chaque tour, sa vitesse diminue de 20 %."]]);
splitPassive("Kaisel","ska",[["Prédateur aérien","À chaque attaque avancée ou ultime : esquive +10 %."],["Vitesse céleste","À chaque attaque avancée ou ultime : vitesse +30 %."]]);
/* Cartes des ombres (non obtenables au gacha) */
const SHC={};
["Igris","Iron","Tank","Tusk","Kaisel","Fourmis de l’ombre"].forEach(n=>{SHC[n]={n,e:"",r:"SR",a:5,h:5,b:2,kit:1,s:""}});
POOL.forEach(c=>{if(c.b==2&&KITS[c.n]&&SD[c.n])c.kit=1});
const SOLO_NAMES=new Set(Object.keys(SD));

/* ---------- Illustrations ---------- */
Object.assign(ART,{"Igris":{n:"carSoIg"},"Iron":{n:"carSoIr"},"Tank":{n:"carSoTk"},"Tusk":{n:"carSoTu"},"Kaisel":{n:"carSoKa"},"Fourmis de l’ombre":{n:"carSoFo"}});
const _bacl=bacl;
bacl=function(x){return x.artO||_bacl(x)};

/* ---------- Création des unités : coût de l’ultime ---------- */
const _mkU=mkU;
mkU=function(c,side,sh){const u=_mkU(c,side,sh),d=SD[c.n];
 if(d&&(c.b==2||SHC[c.n])){u.need=Math.round(d.nd*NDM);u.ndr=u.need/u.mh;u.fbf=[];u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd}}
 return u};

/* ---------- Stats : vitesse (Minoru), esquive ---------- */
const _spd=spd;
spd=function(u){let v=_spd(u);if(has(u,"smn"))v*=1+.2*(live(AL(u)).filter(z=>z!==u).length);return v};
const _dgc=dgc;
dgc=function(d){let v=_dgc(d);if(has(d,"sip"))v+=.2;if(has(d,"ske"))v+=.3;if(d.dg2)v+=d.dg2;return Math.min(.85,v)};
/* Sung Jin Woo : ultime utilisable dès 10 % */
const _av=av;
av=function(u){const a=_av(u);if(has(u,"sjw")&&!a.includes(2)&&u.ch>=u.need*.1&&!u.fskip)a.push(2);return a};

/* ---------- Coups : bonus, réductions, critiques, effets de passifs ---------- */
function redF(d){let f=1;if(has(d,"smd"))f*=.9;if(d.rdt>0)f*=.75;if(has(d,"sir"))f*=.75;if(d.drt>0)f*=1-(d.drv||.1);if(has(d,"sby")&&!d.trf)f*=.8;return f}
const _hit=hit;
function hitCore(a,d,mv){
 const b=B;
 /* précision réduite (Kei) */
 if(a.acct>0&&a.accv>0&&Math.random()<a.accv){hit.ab=0;hit.crit=0;hit.dg=1;d.fx="Raté";return 0}
 const m2={...mv};let pw=m2.pw,cr=m2.crit||0,pen=m2.pen||0;
 if(has(a,"scx")){if(a.lastT===d)d.cmb=1;else{if(a.lastT)a.lastT.cmb=0;a.lastT=d}}
 if(has(a,"sgr")&&d.boss)pw*=1.5;
 if(has(a,"scj")&&m2.t=="s"){const nb=live(FO(a)).filter(x=>x.brn>0).length;if(nb)pw*=1+.2*nb}
 if(has(a,"stu")&&m2.t=="s"&&a.o){const r=Math.max(0,1-spd(a)/a.o.spd);pw*=1+Math.min(1,r)}
 if(has(a,"sfo")){const n=live(AL(a)).filter(z=>z!==a&&has(z,"sfo")).length;if(n)pw*=1+.25*n}
 if(m2.xb=="sstrike")pw*=1+.25*live(AL(a)).filter(z=>z!==a).length;
 if(m2.xb=="burn2"&&d.brn>0){pw*=2;d.brnC=1}
 if(m2.xb=="exec"&&d.hp<=d.mh*.5)cr+=.5;
 if(has(a,"stf")&&(d.imm>0||d.bld>0))pen+=.3;
 if(has(a,"sat"))cr+=.2;if(has(a,"sip"))cr+=.2;if(has(a,"sjw"))cr+=.2;if(has(a,"sig"))cr+=.25;
 if(has(a,"scx"))cr+=d.cmb?.5:.2;
 pw*=redF(d);
 m2.pw=pw;m2.crit=Math.min(1,cr);m2.pen=Math.min(1,pen);
 let n=_hit(a,d,m2);
 const cc=hit.crit,dg=hit.dg,ab=hit.ab;
 if(d.brnC){d.brnC=0;d.brn=0}
 if(!dg){
  if(cc&&has(a,"scx")&&n>0){const ex=Math.round(n*(d.cmb?.3:.1));if(ex>0){d.hp-=ex;n+=ex;dfx(d,ex,0,0);ko(d)}}
  if(cc&&has(a,"scx")){const had=(a.fbf||[]).some(x=>x.k=="spd"&&x.m==1.5&&x.t>0);if(!had)addB(a,"spd",1.5,2)}
  if(cc&&has(a,"sig")&&(a.igN||0)<2&&a.hp>0){a.igN=(a.igN||0)+1;const F=live(FO(a));if(F.length)Q({u:a,k:0,t:rnd(F),txt:`${a.n} : coup critique, il enchaîne avec son attaque de base`})}
  if(has(a,"ske")&&d.hp>0){d.accv=Math.min(.6,(d.accv||0)+.1);d.acct=2}
  if(a.trf&&has(a,"sby")&&d.hp>0&&a.hp>0&&Math.random()<.25){if(d.bld>0)shield(a,10);else d.bld=3}
 }
 /* modes rage et soins vitaux sur le défenseur */
 if(d.hp>0){
  if(has(d,"sat")&&d.hp<d.mh*.5)rage(d);
  if(has(d,"stk")&&d.hp<d.mh*.5)rage(d);
  if(has(d,"sby")&&d.trf&&d.hp<d.mh*.5)rage(d);
  if(d.hp<d.mh*.3&&!d.mbs&&AL(d).some(z=>z.hp>0&&has(z,"smb"))){d.mbs=1;const h=heal(d,d.mh*.15);if(h>0){lg(`${d.n} reçoit un soin de soutien vital (+${h} PV)`);Q({fn:()=>NV.sHeal(d)})}}}
 hit.crit=cc;hit.dg=dg;hit.ab=ab;return n}
hit=function(a,d,mv){
 if(!mv.noRd&&d.hp>0&&d!==a){
  const pz=AL(d).find(z=>z!==d&&z.hp>0&&has(z,"smd")&&!(z.imm>0)&&!(a.side==z.side));
  if(pz&&Math.random()<.2){lg(`${pz.n} s’interpose et reçoit l’attaque visant ${d.n}`);const n=hitCore(a,pz,{...mv,noRd:1}),cc=hit.crit,dg=hit.dg,ab=hit.ab;
   if(pz.hp>0){const h=heal(pz,pz.mh*.1);if(h)lg(`${pz.n} se soigne de ${h} PV`)}
   Q({fn:()=>NV.sGuard(pz)});hit.crit=cc;hit.dg=dg;hit.ab=ab;return n}}
 return hitCore(a,d,mv)};

/* ---------- Actions spéciales (sans dégâts classiques) ---------- */
const SF={
 hkshield(u,k,t,mv){if(!t||t.hp<=0)t=u;const g=shield(t,30),c=clearOne(t);FXS(u,mv,[t]);lg(`${u.n} → ${mv.nm} : ${t.n} gagne ${g} PV de bouclier${c?" et perd un malus":""}`)},
 hkgrant(u,k,t,mv){if(!t||t.hp<=0||t===u){const o=live(AL(u)).filter(z=>z!==u);if(!o.length){u.fx="Aucun allié";return}t=u.side=="p"?o[0]:o.reduce((m,x)=>Math.max(x.atk,x.spa)>Math.max(m.atk,m.spa)?x:m)}
  FXS(u,mv,[t]);t.fx="Joue juste après";lg(`${u.n} → ${mv.nm} : ${t.n} va attaquer aussitôt`);const x=t;Q({fn:()=>grantTurn(x)})},
 mbheal(u,k,t,mv){const x=lowest(live(AL(u))),h=heal(x,x.mh*.35);FXS(u,mv,[x]);lg(`${u.n} → ${mv.nm} : ${x.n} récupère ${h} PV`)},
 mbmiracle(u,k,t,mv){const A=live(AL(u));let tot=0;A.forEach(x=>{tot+=heal(x,x.mh*.3);addB(x,"def",1.4,2);addB(x,"sdf",1.4,2)});FXS(u,mv,A);lg(`${u.n} → ${mv.nm} : toute l’équipe est soignée (+${tot} PV) et gagne +40 % de défenses (2 tours)`)},
 mdwall(u,k,t,mv){u.rdt=2;u.tnt=2;u.fx="Rempart";FXS(u,mv,[u]);lg(`${u.n} → ${mv.nm} : dégâts subis −25 % et les ennemis sont provoqués`)},
 bytrans(u,k,t,mv){if(u.trf){u.fx="Déjà transformé";return}u.trf=1;STK.forEach(q=>perm(u,q,1.4));u.artO="carSoByT";u.fx="Transformé";FXS(u,mv,[u]);lg(`${u.n} → ${mv.nm} : toutes ses stats +40 % (permanent)`)},
 akray(u,k,t,mv){const A=live(AL(u));A.forEach(x=>{(x.kcs=x.kcs||[]).push({c:.3,t:2});x.fpen=2;x.fx="Critique +30 %"});FXS(u,mv,A);lg(`${u.n} → ${mv.nm} : l’équipe gagne +30 % de critique et +15 % de perforation (2 tours)`)},
 ironwall(u,k,t,mv){const A=live(AL(u));A.forEach(x=>shield(x,15));FXS(u,mv,A);lg(`${u.n} → ${mv.nm} : bouclier de 15 % pour toute l’équipe`)},
 sjwshadow(u,k,t,mv){u.fx="Invocation";lg(`${u.n} → Ombre : il ouvre le portail des ombres`);Q({fn:()=>shadowMenu(u)});
  }};

/* ---------- Effets après une attaque ---------- */
const PO={
 low10(u){const q=STK.reduce((m,x)=>u[x]*(u.fst&&u.fst[x]||1)<u[m]*(u.fst&&u.fst[m]||1)?x:m,STK[0]);perm(u,q,1.1);u.fx=SKN[q]+" +10 %"},
 spd50(u){perm(u,"spd",1.5);u.fx="Vitesse +50 %"},
 dg10(u){u.dg2=(u.dg2||0)+.1;u.fx="Esquive +10 %"}};
/* passifs d’équipe déclenchés par l’action de n’importe quel allié (Akari, Hanekawa) ou de l’ennemi (Iron) */
function actPassives(u,k,mv,tg){
 if(mv.t=="s"&&!mv.sup&&!mv.sf&&tg.length)for(const z of live(AL(u)))if(has(z,"sak")){addB(u,"spa",1.05,3);break}
 if(k==1&&!mv.noTwo&&!mv.reu)for(const z of live(AL(u)))if(has(z,"shk")){const q=Math.random()<.5?"def":"sdf";AL(u).forEach(x=>{if(x.hp>0)addB(x,q,1.1,3)});lg(`${z.n} : la ${SKN[q].toLowerCase()} de l’équipe augmente de 10 % (3 tours)`);break}
 if(k==2&&tg.length)for(const ir of live(FO(u)))if(has(ir,"sir"))for(const x of tg)if(x.hp>0&&x!==ir&&x.side==ir.side){shield(x,20);x.drt=2;x.drv=.1;lg(`${ir.n} protège ${x.n} : bouclier de 20 % et −10 % de dégâts reçus`)}}
const _da=doAct;
doAct=function(u,k,t){
 const b=B,mv=u.mv[k];
 if(!mv||!mv.so){const had=u.mlt;const r=_da(u,k,t);if(!had&&u.mlt)onSummon(u);actPassives(u,k,mv||{},[...(b.ht||[])].filter(x=>x!==u));return r}
 b.sAct={u,k,mv};
 const sn=new Map();[...b.P,...b.E].forEach(x=>{if(x.bld>0)sn.set(x,x.hp)});
 let tg=[];
 if(mv.sf){if(k==1&&mv.cd!=null)u.cd=mv.cd;if(k==2&&mv.sf!="sjwshadow")u.ch=0;if(mv.sf!="sjwshadow")sfx(k==2?"ult":"click");SF[mv.sf](u,k,t,mv)}
 else{_da(u,k,t);tg=[...(b.ht||[])].filter(x=>x!==u)}
 if(!mv.sf){
  if(mv.po&&PO[mv.po])PO[mv.po](u);
  if(mv.sb)addB(u,mv.sb[0],mv.sb[1],mv.sb[2]);
  if(mv.sk)(u.kcs=u.kcs||[]).push({c:mv.sk[0],t:mv.sk[1]});
  if(mv.ab)live(AL(u)).forEach(x=>addB(x,mv.ab[0],mv.ab[1],mv.ab[2]));
  for(const x of tg){if(x.hp<=0)continue;
   if(mv.db)addB(x,mv.db[0],mv.db[1],mv.db[2]);
   if(mv.bld&&Math.random()<mv.bld)x.bld=3;
   if(mv.cb&&Math.random()<mv.cb[0])x.brn=Math.max(x.brn||0,mv.cb[1]+(Math.random()<.5?0:mv.cb[2]-mv.cb[1]));
   if(mv.slp&&Math.random()<mv.slp[0]){x.slw=Math.max(x.slt>0?x.slw||0:0,mv.slp[1]);x.slt=2}}
  if(mv.ls&&b.fdm>0)heal(u,b.fdm*mv.ls);
  if(mv.two&&tg.length){const tw=mv.two,main=tg[0];
   const F=live(FO(u)),t2=tw.tg=="all"?(F.includes(main)?main:F[0]):tw.tg=="same"&&main.hp>0?main:rnd(F);
   if(t2)Q({u,k:3,t:t2,txt:`${u.n} enchaîne : ${tw.nm}`,mvx:{k:3,t:tw.t,nm:tw.nm,pw:P(tw.pct),so:1,pre:1,vfx:tw.vfx,aoe:tw.tg=="all"?6:0,ls:mv.ls,noTwo:1}})}}
 actPassives(u,k,mv,tg);
 if(has(u,"ska")&&(k==1||k==2)&&!mv.noTwo){u.dg2=(u.dg2||0)+.1;perm(u,"spd",1.3)}
 /* saignement : pas de soin */
 sn.forEach((v,x)=>{if(x.hp>v&&x.hp>0)x.hp=v});
 b.sAct=null;
 if(has(u,"scx")&&tg[0])u.lastT=tg[0]};

/* ---------- Mort : détermination, extase du monarque, résurrection de Min, maître épéiste ---------- */
const _ko=ko;
ko=function(u){
 if(u.hp<=0&&!u.dead&&has(u,"sbe")&&!u.sbeS){u.sbeS=1;u.hp=1;u.fx="1 PV";lg(`${u.n} survit à 1 PV (instinct du prédateur)`);return}
 const was=u.dead;_ko(u);if(!was&&u.dead)soDeath(u)};
function soDeath(u){const b=B,k=b.lhA;
 if(has(u,"sjw"))dismissShades(u);   /* Sung Jin Woo meurt : ses ombres disparaissent avec lui */
 if(has(u,"smb")&&!u.mbR){const j=live(AL(u)).find(z=>has(z,"sjw"));
  if(j){u.mbR=1;u.dead=0;u.hp=Math.round(u.mh*.5);["imm","frz","slt","brn","sdd","dfd","dft","rev","blk","cnf","par","slp","bld"].forEach(q=>u[q]=0);u.cur=null;u.shd=0;
   u.artO="carSoMbT";u.shade=1;u.isSh=1;u.owner=j;j.sc=(j.sc||0)+1;if(b.dom&&b.dom[j.side])boostSh(u);
   lg(`${j.n} ressuscite ${u.n} (50 % de ses PV)`);const x=u;Q({fn:()=>NV.sRez(x)});checkDomain(j);return}}
 if(k&&k.side!=u.side&&k.hp>0){
  for(const s of live(AL(k)))if(has(s,"smr"))perm(s,"atk",s===k?1.5:1.1);
  if(has(k,"sjw")){const q=rnd(STK);perm(k,q,1.3);k.fx=SKN[q]+" +30 %";lg(`${k.n} : ${SKN[q]} +30 % (ennemi tué)`);lvl(k)}
  if(has(k,"sgr")&&b.sAct&&b.sAct.u===k&&k.reuR!==b.round&&!b.sAct.mv.reu){k.reuR=b.round;const F=live(FO(k));
   if(F.length){const m=b.sAct.mv;Q({u:k,k:3,t:rnd(F),txt:`${k.n} : maître épéiste, il réutilise ${m.nm}`,mvx:{...m,k:3,cd:0,reu:1,two:null,nm:m.nm}})}}}
 /* Sung Jin Woo : résurrection d’un ennemi en ombre */
 const j=live(FO(u)).find(z=>has(z,"sjw")&&z.ch>z.need*.5);
 if(j&&!u.boss&&!u.dbl&&!u.isSh&&!u.erased&&!u.noRez&&Math.random()<.3)jwRez(j,u)}
/* Quand Sung Jin Woo meurt, toutes ses ombres meurent aussi (invoquées, ressuscitées, Min transformé, Beru…) */
function dismissShades(j){const b=B;if(!b)return;
 const autre=live(AL(j)).some(w=>w!==j&&has(w,"sjw"));
 const L=live(AL(j)).filter(z=>z!==j&&z.isSh&&(z.owner===j||(!z.owner&&!autre)));
 if(!L.length)return;
 const lh=b.lhA;b.lhA=null;                       /* ces morts ne comptent pas comme des victoires de l’ennemi */
 for(const x of L){x.sbeS=1;x.noRez=1;x.shd=0;x.hp=0;x.fx="Dissipée";ko(x)}
 b.lhA=lh;
 lg(`${j.n} tombe : ses ombres se dissipent avec lui`)}
/* Les ombres invoquées prennent le niveau de Sung Jin Woo (mêmes coefficients de stats que les cartes, voir levels.js) */
function lvShade(u,j){
 try{const X=window.LEVELS,L=Math.max(1,Math.round(+j.lv||100)),m=X&&typeof X.mult=="function"?X.mult(L):1;u.lv=L;
  if(m<1){u.mh=Math.max(1,Math.round(u.mh*m));u.hp=u.mh;
   for(const q of["atk","spa","def","sdf"])u[q]=Math.max(1,Math.round(u[q]*m));
   u.spd=Math.max(1,Math.round(u.spd*(1-(1-m)*.33)));
   if(u.need>0&&u.need<1e8)u.need=Math.max(1,Math.round(u.need*m));
   u.ndr=u.need/u.mh;u.o={atk:u.atk,spa:u.spa,def:u.def,sdf:u.sdf,spd:u.spd}}
 }catch(e){console.error("[solo] niveau des ombres",e)}}
function boostSh(x){if(x.dmb)return;x.dmb=1;STK.forEach(q=>{x[q]=Math.round(x[q]*1.5)})}
function checkDomain(j){const b=B;b.dom=b.dom||{p:0,e:0};if(b.dom[j.side]||(j.sc||0)<3)return;b.dom[j.side]=1;
 AL(j).forEach(x=>{if(x.isSh&&x.hp>0)boostSh(x)});lg(`${j.n} déploie le domaine du monarque : les stats de toutes les ombres augmentent de 50 %`);Q({fn:()=>NV.sDomain(j)})}
function jwRez(j,x){const b=B;FO(j).splice(FO(j).indexOf(x),1);x.side=j.side;AL(j).push(x);
 x.dead=0;x.hp=Math.max(1,Math.round(x.mh*.5));["imm","frz","slt","brn","sdd","dfd","dft","rev","blk","cnf","par","slp","bld"].forEach(q=>x[q]=0);x.cur=null;x.shd=0;x.fbf=[];x.fst=null;x.ch=0;
 STK.forEach(q=>{x[q]=Math.max(1,Math.round(x[q]*.5))});x.isSh=1;x.shade=1;x.owner=j;x.rzJ=1;
 j.ch=Math.max(0,j.ch-Math.round(j.need*.3));j.sc=(j.sc||0)+1;if(b.dom&&b.dom[j.side])boostSh(x);
 lg(`${j.n} ressuscite ${x.n} en ombre (50 % de ses PV et de ses stats, 30 % de son ultime dépensés)`);
 Q({fn:()=>NV.sRez(x,j)});checkDomain(j);onSummon(j)}
/* Choi Jong-in : un ennemi invoque -> attaque de base immédiate sur l’invocateur */
function onSummon(s){for(const c of live(FO(s)))if(has(c,"scj")&&!(c.imm>0)&&s.hp>0)Q({u:c,k:0,t:s,txt:`${c.n} : ${s.n} invoque un allié, Choi riposte aussitôt`})}

/* ---------- Invocation des ombres ---------- */
const SCOST={"Igris":80,"Iron":60,"Tank":40,"Tusk":40,"Kaisel":70,"Fourmis de l’ombre":10};
const SDESC={"Igris":"Chevalier : 2 cibles, critiques en chaîne","Iron":"Bouclier d’équipe, −25 % de dégâts","Tank":"Gel et immobilisation","Tusk":"Magie lente et puissante","Kaisel":"Souffle sur tous les ennemis","Fourmis de l’ombre":"Plus il y en a, plus elles frappent"};
function canSummon(j,n){const A=AL(j);if(n=="Fourmis de l’ombre")return A.filter(x=>x.n==n&&x.hp>0).length<6;return !A.some(x=>x.n==n&&x.isSh&&x.hp>0)}
function summon(j,n){const c=SHC[n],u=mkU(c,j.side,0);u.isSh=1;u.owner=j;u.e="";u.fbf=[];AL(j).push(u);lvShade(u,j);
 if(B.dom&&B.dom[j.side])boostSh(u);if(B.order)B.order.push(u);j.sc=(j.sc||0)+1;return u}
async function shadowMenu(j){const b=B;if(!b||j.hp<=0)return;const need=j.need,made=[];
 const pctNow=()=>Math.round(j.ch/need*100);
 if(j.side=="p"){
  await new Promise(res=>{
   const o=document.createElement("div");o.className="sol-menu";document.body.appendChild(o);
   const draw=()=>{const cur=pctNow();
    o.innerHTML=`<div class="sol-mbox"><h3>Ombre</h3><p class="sol-gauge"><span>Ultime disponible</span><b>${cur} %</b></p><div class="sol-gbar"><i style="width:${Math.min(100,cur)}%"></i></div>`+
     Object.keys(SCOST).map(n=>{const c=SCOST[n],ok=cur>=c&&canSummon(j,n)&&made.length<2;return `<button class="sol-sb" data-n="${n}" ${ok?"":"disabled"}><i class="ca ${ART[n].n}"></i><span><b>${n}</b><small>${SDESC[n]}</small></span><em>${c} %</em></button>`}).join("")+
     `<button class="sol-done">${made.length?"Terminer":"Annuler"}</button></div>`;
    o.querySelectorAll(".sol-sb").forEach(bt=>bt.onclick=async()=>{const n=bt.dataset.n,c=SCOST[n];if(made.length>=2||pctNow()<c||!canSummon(j,n))return;sfx("click");
     j.ch=Math.max(0,j.ch-Math.round(need*c/100));o.style.display="none";const u=summon(j,n);made.push(u);lg(`${j.n} invoque ${n} (${c} % de l’ultime)`);rb();await NV.sSummon(u,c);
     if(B!==b){o.remove();res();return}if(made.length>=2){o.remove();res();return}o.style.display="";draw()});
    o.querySelector(".sol-done").onclick=()=>{sfx("click");o.remove();res()}};
   draw()});
 }else{
  const opts=Object.keys(SCOST).sort(()=>Math.random()-.5);
  for(const n of opts){const c=SCOST[n];if(made.length<2&&pctNow()>=c&&canSummon(j,n)&&(n=="Fourmis de l’ombre"?Math.random()<.4:true)){j.ch=Math.max(0,j.ch-Math.round(need*c/100));const u=summon(j,n);made.push(u);lg(`${j.n} invoque ${n}`);rb();await NV.sSummon(u,c);if(B!==b)return}}}
 if(B!==b)return;
 if(!made.length&&j.side=="e"&&pctNow()>=10&&canSummon(j,"Fourmis de l’ombre")){j.ch=Math.max(0,j.ch-Math.round(need*.1));const u=summon(j,"Fourmis de l’ombre");made.push(u);lg(`${j.n} invoque Fourmis de l’ombre`);rb();await NV.sSummon(u,10);if(B!==b)return}
 if(made.length){j.sc=j.sc||0;checkDomain(j);onSummon(j)}
 else if(j.ch<need*.1){}
 rb()}

/* ---------- Tour supplémentaire accordé par Hanekawa ---------- */
async function grantTurn(x){const b=B;if(!b||b.over||!x||x.hp<=0||x.imm>0)return;
 lg(`${x.n} agit aussitôt grâce à Hanekawa`);[...b.P,...b.E].forEach(z=>{z.fx="";z.va=z.vs=""});
 const keep=b.cur;b.cur=x;b.mv=null;b.info=x;rb();
 if(x.side=="p"){if(av(x).length)await new Promise(r=>{b.res=r;rb()});else{lg(`${x.n} ne peut pas agir.`)}}
 else{await sl(700);if(B!==b||b.over)return;btAI(x);if(b.pend){const f=b.pend;b.pend=null;await ultIntro(x,x.mv[2]);if(B!==b)return;f()}const po=await castAnim();if(B!==b)return;rb();po&&po();await kzChain()}
 if(B===b)b.cur=keep}

/* ---------- Début de combat ---------- */
const _kzInit=kzInit;
kzInit=function(b){_kzInit(b);
 for(const A of[b.P,b.E]){const E=A===b.P?b.E:b.P;
  for(const u of A){
   u.fbf=u.fbf||[];
   if(has(u,"sjw")){u.ch=Math.round(u.need*.5);u.sc=0;
    E.forEach(x=>{addB(x,"def",.85,2);addB(x,"sdf",.85,2)});lg(`${u.n} : soif de sang, les défenses des ennemis baissent de 15 %`);const j=u;Q({fn:()=>NV.sBlood(j)});
    if(A.filter(z=>z.hp>0).length==1){const pool=Object.keys(SCOST).filter(n=>n!="Fourmis de l’ombre").sort(()=>Math.random()-.5).slice(0,3);
     pool.forEach(n=>summon(u,n));lg(`${u.n} est seul : il invoque 3 ombres gratuitement`);checkDomain(u);pool.forEach((n,i)=>{const s=A.find(z=>z.n==n&&z.isSh);if(s)Q({fn:()=>NV.sSummon(s,40)})})}}
   if(has(u,"sbe")&&A.some(z=>z.hp>0&&has(z,"sjw"))){u.isSh=1;u.artO="carSoBeT";STK.forEach(q=>{u[q]=Math.round(u[q]*.8)});lg(`${u.n} se transforme en ombre de Sung Jin Woo (stats −20 %)`)}}}};

/* ---------- Fin de tour ---------- */
const _kzTick=kzTick;
kzTick=function(){const b=B;
 const sn=new Map();if(b)[...b.P,...b.E].forEach(x=>{if(x.bld>0)sn.set(x,x.hp)});
 _kzTick();if(!b||B!==b)return;
 const all=[...b.P,...b.E];
 for(const u of all){if(u.hp<=0)continue;
  if(u.bld>0){const s=sn.get(u);if(s!=null&&u.hp>s)u.hp=s;const d=Math.max(1,Math.round(u.mh*.05));u.hp-=d;u.fx="Saignement −"+d;u.bld--;lg(`${u.n} saigne (−${d} PV)`);ko(u);if(u.hp<=0)continue}
  if(u.rgt>0)u.rgt--;if(u.rdt>0)u.rdt--;if(u.drt>0)u.drt--;if(u.acct>0){u.acct--;if(u.acct<=0)u.accv=0}u.autoN=0;u.igN=0}
 for(const u of live(all)){
  if(has(u,"sjw")){const q=rnd(STK);perm(u,q,1.1);lg(`${u.n} : ${SKN[q]} +10 %`);lvl(u)}
  if(has(u,"sbe")){const h=heal(u,u.mh*.1);if(h)lg(`${u.n} se régénère (+${h} PV)`)}
  if(has(u,"stu")){perm(u,"spd",.8)}
  if(has(u,"skz")){u.kn=u.kn||{atk:0,spa:0};const q=Math.random()<.5?"atk":"spa";u.kn[q]++;u.fst=u.fst||{};u.fst[q]=1+.5*u.kn[q];lg(`${u.n} : ${SKN[q]} +50 % de sa valeur de base (cumulé : +${50*u.kn[q]} %)`)}
  if(has(u,"sgr")&&live(AL(u)).length==1&&live(FO(u)).length){u.ch=Math.min(u.need,u.ch+Math.round(u.need*.3));
   Q({u,k:3,t:rnd(live(FO(u))),txt:`${u.n} est le dernier en vie : il utilise son attaque avancée`,mvx:{...u.mv[1],k:1,cd:0,reu:1,auto:"adv"}})}}};

/* ---------- Statuts affichés dans la fiche ---------- */
const _stx=stx;
stx=function(u){let h=_stx(u);const bo=[],ma=[],t=n=>n+" tour"+(n>1?"s":"");
 if(u.rgt>0)bo.push(`Mode rage : toutes les stats +50 % (${t(u.rgt)})`);
 if(u.rdt>0)bo.push(`Rempart : dégâts subis −25 % (${t(u.rdt)})`);
 if(u.drt>0)bo.push(`Dégâts subis −${Math.round((u.drv||.1)*100)} % (${t(u.drt)})`);
 if(u.dg2)bo.push(`Esquive +${Math.round(u.dg2*100)} %`);
 if(u.trf)bo.push("Forme transformée : toutes les stats +35 %");
 if(u.isSh)bo.push(u.owner?"Ombre de Sung Jin Woo":"Ombre");
 if(B&&B.dom&&B.dom[u.side]&&u.isSh)bo.push("Domaine du monarque : stats +50 %");
 if(u.cmb)ma.push("Effet combo (Cha Hae-In)");
 if(u.bld>0)ma.push(`Saignement : pas de soin, −5 % de PV par tour (${t(u.bld)})`);
 if(u.accv>0&&u.acct>0)ma.push(`Précision −${Math.round(u.accv*100)} % (${t(u.acct)})`);
 if(!bo.length&&!ma.length)return h;
 const hint='<p class="hint" style="text-align:left">Aucun</p>',sp="<h4>⚠️ Malus actuels</h4>",li=a=>a.map(x=>`<p>${x}</p>`).join("");
 let i=h.indexOf(sp);if(i<0)return h;let A=h.slice(0,i),Bm=h.slice(i+sp.length);
 if(bo.length){A=A.replace(hint,"")+li(bo)}
 if(ma.length){Bm=Bm.replace(hint,"");const j=Bm.lastIndexOf("</div>");Bm=(j>=0?Bm.slice(0,j)+li(ma)+Bm.slice(j):Bm+li(ma))}
 return A+sp+Bm};

window.SOLO.SD=SD;window.SOLO.SCOST=SCOST;window.SOLO.SOLO_NAMES=SOLO_NAMES;window.SOLO.addB=addB;
})();
