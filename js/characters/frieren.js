/* =====================================================================
   BOOSTER FRIEREN — kits, passifs, statuts et animations
   Chargé APRÈS game.js (voir index.html). Ne modifie game.js que par
   quelques « crochets » (frSkip, BAL, classes CSS) : tout le reste est ici.
   Pour équilibrer : change les stats dans KITS.<Nom> et BAL.<Nom> ci-dessous.
   ===================================================================== */
(function(){
const P=pct=>Math.round(pct*.6);            /* 100 % de l’attaque = pw 60 (même échelle que Konosuba) */
const FX="assets/images/frieren-fx/";
["zoltraak","barrage","continu","vollzanbel","judrajim","zolult","rain","height"].forEach(n=>{const i=new Image();i.src=FX+n+".gif"});

/* ---------- Passifs (nom, description) ---------- */
PS.lfp=["Vif comme l’éclair","Plus sa vitesse est augmentée, plus elle inflige de dégâts (jusqu’à +50 %) et plus elle gagne de chances d’esquiver (jusqu’à 35 %)"];
PS.rip=["Croissance rocheuse","À chaque tour qui passe, +10 % dans une statistique aléatoire (+15 % si Denken est dans l’équipe). Face à un adversaire qui utilise l’eau : +5 % dans toutes ses stats au début du combat"];
PS.ehp=["Recharge défensive","Avec un bouclier et sous 30 % de PV, passe son tour pour regagner un bouclier de 20 % de ses PV max et charger son ultime de 15 % (au plus tous les 2 tours)"];
PS.sch=["Œil de fleuriste","25 % de chances de coup critique. Quand Champ de fleur est actif, ses alliés profitent aussi du bonus de dégâts"];
PS.mtd=["Barrière anti-statut","La première fois qu’un allié subit un statut, il est annulé. Se réarme à chaque utilisation de l’attaque avancée ou ultime. Après 3 annulations, renvoie la prochaine attaque reçue sur son auteur"];
PS.law=["Duo glace et eau","Quand Kanne est dans l’équipe : toutes ses stats +50 %. Quand Kanne lance son ultime, Lawine enchaîne avec son attaque de base sur un ennemi au hasard"];
PS.kan=["Duo eau et glace","Quand Lawine est dans l’équipe : toutes ses stats +50 %. Quand Lawine utilise son attaque avancée ou ultime : +30 % de coup critique pendant 2 tours (cumulable). Sous la pluie : ultime chargé de 50 % et +50 % d’attaque spéciale"];
PS.den=["Forme de combat","1 fois par combat, si Denken tombe sous 20 % de PV sans mourir, il passe en corps à corps (illustration différente) et se soigne de 30 %"];
PS.wir=["Chasseur de proies immobiles","+10 % de coup critique (cumulable) à chaque tour où un adversaire est immobilisé. +100 % de dégâts contre un adversaire immobilisé"];
PS.lnd=["Double sacrificiel","Si Land meurt alors que son double est en vie, le double meurt à sa place et Land se soigne de 15 % de ses PV. Avec Ubel dans l’équipe : commence le combat avec 25 % d’ultime chargé"];
PS.edp=["Rage des souvenirs","Quand un allié meurt alors que son ultime était prêt, Edel lance une attaque supplémentaire : 150 % de l’attaque sur 2 ennemis"];
PS.sen=["Mage de soutien","Chaque buff appliqué sur un allié : +5 % d’attaque (max 10 fois). Si elle est la dernière en vie : ultime chargé de 40 % à chaque tour"];
PS.gen=["Plume noire","Chaque esquive : +10 % de perforation sur son ultime (max 3 fois). Avec Digardnacht actif : 10 % de chances d’esquiver une attaque à la place d’un allié"];
PS.mgb=["Barrière magique","La première attaque reçue à chaque tour subit −40 % de dégâts"];
PS.frn=["Mage de combat","+20 % de perforation contre un boss. Quand un ennemi gagne un bouclier, utilise aussitôt son attaque avancée sur lui (1 fois par tour, prioritaire). Chaque attaque donne 1 stack de Zoltraak : à 5 stacks, lance son ultime automatiquement"];
PS.ubl=["Haine accumulée","Plus elle a de malus, plus ses stats augmentent (+5 % par malus, max 25 %). Quand une attaque ennemie a été utilisée plus de 3 fois, la copie sur un ennemi au hasard (1 fois par attaque ; ni ultimes ni attaques visant des alliés)"];
PS.frp=["Plus grande mage","Face à un démon dans l’équipe adverse : toutes ses stats +100 %. Avec plus de 2 alliés du booster Frieren : attaque de base à 65 % à chaque fin de tour (sans stack). Chaque attaque de base : 1 stack de Zoltraak ; à 5 stacks, « Zoltraak ultime » (400 % att. spé, −40 % de défense ennemie). Si elle subit un coup mortel après avoir fait son ultime : « Height of the magic » (150 % des dégâts reçus renvoyés, la cible est effacée si elle meurt). Avec Kanne : après 2 tours, active la pluie pendant 4 tours"];
PS.ser=["Mage légendaire","Chaque tour, un allié aléatoire reçoit un effet aléatoire : bouclier 30 %, +15 % de perforation, soin 25 % ou 30 % de coup critique. Quand un allié tue un ennemi, toutes ses stats +10 %"];

/* ---------- Kits : stats choisies selon la puissance du passif et la rareté ---------- */
const SEC_DEN=[
 {k:0,t:"p",nm:"Coup de poing",pw:P(100),vfx:"frfist",pre:1,ds:"Inflige 100 % de l’attaque"},
 {k:1,t:"p",nm:"Rafale de coups",pw:34,hits:3,cd:2,vfx:"frflurry",pre:1,ds:"Saute et inflige 3 coups pour un total de 170 % de l’attaque"},
 {k:2,t:"s",nm:"Changement de forme",sup:1,self:1,fid:"denback",vfx:"fraura",pre:1,ds:"Une aura blanche l’entoure : il se soigne de 20 % puis retourne à sa forme « Denken »"}];
KITS.Laufen={mh:70,atk:60,spa:20,def:40,sdf:40,spd:80,ps:["lfp"],mv:[
 {k:0,t:"p",nm:"Coup de bâton",pw:P(100),vfx:"frhit",pre:1,ds:"Inflige 100 % de l’attaque"},
 {k:1,t:"p",nm:"Jilwer",sup:1,self:1,fid:"jilwer",cd:2,vfx:"frvanish",pre:1,ds:"Augmente sa vitesse de 100 % pendant 1 tour (elle disparaît sur place puis réapparaît)"},
 {k:2,t:"p",nm:"Frappe éclair",pw:P(180),vfx:"frblitz",pre:1,ds:"Inflige 180 % de l’attaque : elle disparaît, réapparaît derrière l’ennemi, le frappe et revient à sa place"}]};
KITS.Richter={mh:85,atk:30,spa:60,def:60,sdf:55,spd:35,ps:["rip"],mv:[
 {k:0,t:"s",nm:"Éclat terrestre",pw:P(110),vfx:"frrock",pre:1,ds:"Jette un rocher : inflige 110 % de l’attaque spéciale"},
 {k:1,t:"s",nm:"Prison de roche",pw:P(50),cd:2,fp:"imm2",vfx:"frcage",pre:1,ds:"Inflige 50 % de l’attaque spéciale et immobilise l’ennemi pendant 2 tours"},
 {k:2,t:"s",nm:"Mur défensif",sup:1,wall:1,fid:"wall",vfx:"frwall",pre:1,ds:"Un mur de roche donne un bouclier de 35 % des PV max de Richter à toute l’équipe"}]};
KITS.Ehre={mh:80,atk:55,spa:25,def:55,sdf:45,spd:45,ps:["ehp"],mv:[
 {k:0,t:"p",nm:"Balle de roche",pw:P(60),aoe:3,vfx:"frbullets",pre:1,ds:"Inflige 60 % de l’attaque à 3 ennemis (rafale de balles de roche)"},
 {k:1,t:"s",nm:"High mana output",sup:1,self:1,fid:"hmo",cd:2,vfx:"fraura",pre:1,ds:"Charge son ultime selon les PV perdus (1 % par % de PV perdu, max 50 %)"},
 {k:2,t:"p",nm:"Magie défensive et offensive",pw:P(200),fp:"ehult",vfx:"frgiant",pre:1,ds:"Inflige 200 % de l’attaque à 1 ennemi et se donne un bouclier égal à 50 % des dégâts infligés"}]};
KITS.Scharf={mh:65,atk:25,spa:65,def:35,sdf:50,spd:60,ps:["sch"],mv:[
 {k:0,t:"s",nm:"Pétale de métal",pw:P(110),vfx:"frpetal",pre:1,ds:"Inflige 110 % de l’attaque spéciale"},
 {k:1,t:"s",nm:"Champ de fleur",sup:1,self:1,fid:"field",cd:2,vfx:"frfield",pre:1,ds:"Un champ de fleur augmente de 50 % les dégâts de Scharf et de ses alliés pendant 3 tours"},
 {k:2,t:"s",nm:"Jardin de lames",pw:P(230),vfx:"frblades",pre:1,ds:"Inflige 230 % de l’attaque spéciale à 1 ennemi encerclé de pétales de métal"}]};
KITS.Kanne={mh:70,atk:25,spa:85,def:40,sdf:60,spd:60,ps:["kan"],mv:[
 {k:0,t:"s",nm:"Jet d’eau",pw:P(70),vfx:"frwater",pre:1,ds:"Inflige 70 % de l’attaque spéciale"},
 {k:1,t:"s",nm:"Lame aquatique",pw:P(140),cd:2,vfx:"frwblade",pre:1,ds:"Inflige 140 % de l’attaque spéciale"},
 {k:2,t:"s",nm:"Déluge",pw:P(240),vfx:"frflood",pre:1,ds:"Inflige 240 % de l’attaque spéciale : une boule d’eau puis une seconde, 3 fois plus grosse"}]};
KITS.Lawine={mh:80,atk:30,spa:75,def:55,sdf:70,spd:50,ps:["law"],mv:[
 {k:0,t:"s",nm:"Pique de glace",pw:P(110),vfx:"fricespike",pre:1,ds:"Jette plusieurs piques de glace : 110 % de l’attaque spéciale"},
 {k:1,t:"s",nm:"Magie défensive",sup:1,self:1,fid:"lawdef",cd:2,vfx:"frbarrier",pre:1,ds:"Augmente sa défense et sa défense spéciale de 40 % pendant 2 tours"},
 {k:2,t:"s",nm:"Pilier de glace",pw:P(190),aoe:2,fz:.5,vfx:"friceP",pre:1,ds:"Inflige 190 % de l’attaque spéciale à 2 ennemis, avec 50 % de chances de les geler"}]};
KITS.Methode={mh:75,atk:25,spa:70,def:45,sdf:80,spd:55,ps:["mtd"],mv:[
 {k:0,t:"s",nm:"Confusion",pw:P(50),fp:"cnf",vfx:"frconf",pre:1,ds:"Inflige 50 % de l’attaque spéciale et rend l’adversaire confus 1 tour (50 % de chances de ne pas attaquer)"},
 {k:1,t:"s",nm:"Soin",sup:1,heal:20,cd:2,vfx:"frheal",pre:1,ds:"Soigne un allié de 20 % de ses PV max"},
 {k:2,t:"s",nm:"Orb attack",pw:P(200),aoe:3,vfx:"frorbs",pre:1,ds:"Fait grandir 8 orbes rouges autour d’elle puis inflige 200 % de l’attaque spéciale à 3 ennemis"}]};
KITS.Land={mh:90,atk:72,spa:66,def:50,sdf:55,spd:65,ps:["lnd"],mv:[
 {k:0,t:"s",nm:"Projectile magique",pw:P(70),vfx:"frmproj",pre:1,ds:"Inflige 70 % de l’attaque spéciale"},
 {k:1,t:"p",nm:"Frappe du double",pw:P(160),cd:3,vfx:"frdouble",pre:1,ds:"Un double apparaît derrière l’ennemi et le frappe : 160 % de l’attaque"},
 {k:2,t:"p",nm:"Multiplication",sup:1,self:1,fid:"mult",vfx:"frmult",pre:1,ds:"Se dédouble (1 seule fois par combat) : le double a 60 % des PV de Land et 75 % de ses stats, sans ultime"}]};
KITS.Wirbel={mh:75,atk:80,spa:25,def:50,sdf:45,spd:80,ps:["wir"],mv:[
 {k:0,t:"p",nm:"Poignard",pw:P(100),fp:"spd10",vfx:"frdagger",pre:1,ds:"Inflige 100 % de l’attaque et augmente sa vitesse de 10 % pendant 2 tours"},
 {k:1,t:"p",nm:"Sorganeil",sup:0,fid:"sorg",cd:3,vfx:"frsorg",pre:1,ds:"Immobilise un adversaire 2 tours, mais s’immobilise lui-même 1 tour"},
 {k:2,t:"p",nm:"Exécution",pw:P(230),vfx:"frexec",pre:1,ds:"Inflige 230 % de l’attaque à 1 ennemi"}]};
KITS.Denken={mh:95,atk:65,spa:85,def:60,sdf:65,spd:45,ps:["den"],mv:[
 {k:0,t:"s",nm:"Foudre",pw:P(120),fp:"par10",vfx:"frlight",pre:1,ds:"Inflige 120 % de l’attaque spéciale, avec 10 % de chances de paralyser"},
 {k:1,t:"s",nm:"Orage magique",pw:P(100),aoe:9,wall:1,cd:3,vfx:"frstorm",pre:1,ds:"Inflige 100 % de l’attaque spéciale à tous les adversaires"},
 {k:2,t:"s",nm:"Tornade",pw:P(250),imm:1,vfx:"frtornado",pre:1,ds:"Inflige 250 % de l’attaque spéciale à 1 ennemi et l’immobilise 1 tour"}]};
KITS.Genau={mh:90,atk:85,spa:30,def:60,sdf:50,spd:70,ps:["gen"],mv:[
 {k:0,t:"p",nm:"Coup de poing",pw:P(80),vfx:"frfist",pre:1,ds:"Inflige 80 % de l’attaque"},
 {k:1,t:"p",nm:"Digardnacht",sup:1,self:1,fid:"digard",cd:3,vfx:"frwings",pre:1,ds:"Des ailes noires apparaissent : attaque +100 % et 25 % d’esquive pendant 3 tours"},
 {k:2,t:"p",nm:"Lame de corbeau",pw:P(300),req:"dgn",fp:"exec7",vfx:"frwingslash",pre:1,ds:"Utilisable seulement si Digardnacht est actif. Inflige 300 % de l’attaque à 1 ennemi et l’exécute s’il est sous 7 % de PV"}]};
KITS.Sense={mh:95,atk:85,spa:55,def:62,sdf:70,spd:55,ps:["sen"],mv:[
 {k:0,t:"s",nm:"Mage passif",sup:1,wall:1,fid:"magep",vfx:"frbuff",pre:1,ds:"Augmente de 10 % la statistique la plus haute de 2 alliés aléatoires pendant 2 tours"},
 {k:1,t:"s",nm:"Sleep magic",sup:1,fid:"sleep",cd:3,vfx:"frsleep",pre:1,ds:"Soigne un allié de 70 % de ses PV max mais l’endort 2 à 3 tours"},
 {k:2,t:"p",nm:"Hair drill",pw:P(250),pen:.3,vfx:"frdrill",pre:1,ds:"Inflige 250 % de l’attaque à 1 ennemi en ignorant 30 % de sa défense"}]};
KITS.Edel={mh:90,atk:75,spa:45,def:60,sdf:60,spd:60,ps:["edp"],mv:[
 {k:0,t:"p",nm:"Télékinésie",pw:P(90),aoe:2,vfx:"frtelek",pre:1,ds:"Jette des débris : inflige 90 % de l’attaque à 2 ennemis"},
 {k:1,t:"s",nm:"Regard hypnotisant",fid:"hypno",cd:3,vfx:"frhypno",pre:1,ds:"Rend l’adversaire confus 1 tour (50 % de chances de ne pas attaquer)"},
 {k:2,t:"s",nm:"Cube de souvenir",sup:1,wall:1,fid:"cube",vfx:"frcube",pre:1,ds:"Charge de 15 % l’ultime de tous ses alliés"}]};
KITS.Fern={mh:90,atk:100,spa:40,def:55,sdf:75,spd:75,ps:["frn","mgb"],mv:[
 {k:0,t:"p",nm:"Zoltraak",pw:P(100),pen:.2,vfx:"frzol",pre:1,ds:"Inflige 100 % de l’attaque en ignorant 20 % de la défense"},
 {k:1,t:"p",nm:"Zoltraak continu",pw:P(140),pen:.3,aoe:3,cd:3,vfx:"frzolc",pre:1,ds:"Inflige 140 % de l’attaque à 3 ennemis en ignorant 30 % de la défense"},
 {k:2,t:"p",nm:"Barrage de Zoltraak",pw:P(350),pen:.3,vfx:"frzolb",pre:1,ds:"Une dizaine de cercles magiques tirent en même temps : 350 % de l’attaque en ignorant 30 % de la défense"}]};
KITS.Ubel={mh:85,atk:95,spa:35,def:50,sdf:50,spd:85,ps:["ubl"],mv:[
 {k:0,t:"p",nm:"Entaille",pw:P(100),vfx:"frslash",pre:1,ds:"S’approche lentement puis entaille : 100 % de l’attaque"},
 {k:1,t:"p",nm:"Sorganeil",pw:P(120),imm:1,cd:3,vfx:"frsorg",pre:1,ds:"Inflige 120 % de l’attaque et immobilise l’ennemi 1 tour"},
 {k:2,t:"p",nm:"Reelseiden",pw:P(150),pen:1,vfx:"frreel",pre:1,ds:"Découpe l’ennemi : 150 % de l’attaque en ignorant 100 % de sa défense"}]};
const ZV=[
 {k:1,t:"s",nm:"Judrajim",pw:P(170),aoe:3,fp:"par50",vfx:"frjudra",pre:1,ds:"Inflige 170 % de l’attaque spéciale à 3 ennemis, 50 % de chances de paralyser chacun"},
 {k:1,t:"s",nm:"Vollzanbel",pw:P(230),fp:"brn3",vfx:"frvoll",pre:1,ds:"Inflige 230 % de l’attaque spéciale à 1 ennemi, 50 % de chances de le brûler 3 tours"}];
KITS.Frieren={mh:95,atk:40,spa:115,def:50,sdf:90,spd:70,ps:["frp","mgb"],zv:ZV,mv:[
 {k:0,t:"s",nm:"Zoltraak",pw:P(130),pen:.2,vfx:"frfzol",pre:1,ds:"Lance 3 Zoltraak en volant autour de l’adversaire : 130 % de l’attaque spéciale en ignorant 20 % de la défense"},
 {k:1,t:"s",nm:"Mage polyvalente",fid:"poly",cd:3,vfx:"frpoly",pre:1,ds:"Utilise au hasard : Judrajim (170 % att. spé sur 3 ennemis, 50 % de paralysie) ou Vollzanbel (230 % att. spé, 50 % de brûlure 3 tours)"},
 {k:2,t:"s",nm:"Black hole",pw:P(350),aoe:9,wall:1,imm:.35,vfx:"frblackhole",pre:1,ds:"Un trou noir aspire tous les ennemis : 350 % de l’attaque spéciale à tous, 35 % de chances d’immobiliser 1 tour"}]};
KITS.Serie={mh:125,atk:55,spa:105,def:80,sdf:110,spd:80,ps:["ser"],mv:[
 {k:0,t:"s",nm:"Magie de soutien",sup:1,fid:"sbase",vfx:"frbuff",pre:1,ds:"Augmente de 45 % la statistique la plus haute d’un allié pendant 1 tour"},
 {k:1,t:"s",nm:"Purification",sup:1,fid:"sclean",cd:3,vfx:"frclean",pre:1,ds:"Retire les malus et statuts d’un allié"},
 {k:2,t:"s",nm:"Choix du grimoire",sup:1,ex:1,fid:"sgrim",vfx:"frgrim",pre:1,ds:"Choisit un allié et lui donne un passif aléatoire : 1) survit à une attaque mortelle puis se soigne de 20 % · 2) gagne 25 % dans une stat aléatoire à chaque tour · 3) après son ultime, enchaîne avec son attaque de base"}]};
KITS.Denken.den2=SEC_DEN;

/* Équilibrage : cd = recharge de l’attaque avancée · nd = dégâts nécessaires pour charger l’ultime (avant multiplicateur) */
Object.assign(BAL,{Laufen:{cd:2,nd:65},Richter:{cd:3,nd:80},Ehre:{cd:2,nd:70},Scharf:{cd:2,nd:80},Kanne:{cd:2,nd:105},Lawine:{cd:2,nd:110},Methode:{cd:2,nd:100},
 Land:{cd:3,nd:130},Wirbel:{cd:3,nd:120},Denken:{cd:3,nd:150},Genau:{cd:3,nd:160},Sense:{cd:2,nd:130},Edel:{cd:3,nd:140},Fern:{cd:3,nd:190},Ubel:{cd:3,nd:170},
 Frieren:{cd:4,nd:300},Serie:{cd:3,nd:100}});
POOL.forEach(c=>{if(c.b==1&&KITS[c.n])c.kit=1});
const _mkU=mkU;
mkU=function(c,side,sh){const u=_mkU(c,side,sh),Bl=c.b==1&&BAL[c.n];
 if(Bl){u.need=Math.round(Bl.nd*NDM);u.ndr=u.need/u.mh;if(u.mv[1])u.mv[1].cd=Bl.cd}
 return u};
const FRN=new Set(POOL.filter(c=>c.b==1).map(c=>c.n));
const isFR=u=>FRN.has(u.n);
const WATER=new Set(["Kanne","Aqua"]);
const isWater=u=>WATER.has(u.n)||(POOL.find(c=>c.n==u.n)||{}).b==2;

/* ---------- Utilitaires ---------- */
const ALLY=u=>u.side=="p"?B.P:B.E, FOE=u=>u.side=="p"?B.E:B.P;
const live=a=>a.filter(x=>x.hp>0);
const rnd=a=>a[Math.random()*a.length|0];
const STK=["atk","spa","def","sdf","spd"],SKL={atk:"Attaque",spa:"Att. spé",def:"Défense",sdf:"Déf. spé",spd:"Vitesse"};
const MALK=["imm","slt","brn","sdd","dfd","dft","rev","blk","cnf","par","slp"];
const nbMal=u=>MALK.filter(k=>u[k]>0).length+(u.cur&&u.cur.t>0?1:0)+(u.jd>0?1:0);
const best=u=>STK.reduce((m,q)=>u[q]*frm(u,q)>u[m]*frm(u,m)?q:m,STK[0]);
const lg=s=>B.log.push(s);
function sbonus(u){let s=(u.spt>0?u.spb||0:0)+5*(u.sps||0);for(const b of u.fbf||[])if(b.k=="spd"&&b.t>0&&b.m>1)s+=(b.m-1)*100;return Math.min(100,s)}
function frm(u,k){let m=1;for(const b of u.fbf||[])if(b.k==k&&b.t>0)m*=b.m;
 if(u.fst&&u.fst[k])m*=u.fst[k];
 if(k=="atk"&&u.sn)m*=1+.05*u.sn;
 if(has(u,"ubl"))m*=1+Math.min(.25,.05*nbMal(u));
 if(k=="spa"&&has(u,"kan")&&B&&B.rain>0)m*=1.5;
 if(k=="spd"&&u.par>0)m*=.75;
 return m}
function addBuff(u,k,m,t){(u.fbf=u.fbf||[]).push({k,m,t})}
function up(u,f){for(const q of["mh","atk","spa","def","sdf","spd"])u[q]=Math.round(u[q]*f);u.hp=u.mh;u.need=Math.round(u.mh*(u.ndr||.8))}
function cleanse(u){for(const k of["imm","slt","brn","sdd","dfd","dft","rev","blk","cnf","par","slp","jd"])u[k]=0;u.frz=0;u.cur=null;u.fbf=(u.fbf||[]).filter(b=>b.m>=1)}
function queue(e){(B.fr=B.fr||[]).push(e)}
function pushFx(u,txt){u.fx=txt}
function isBoss(d){return !!d.boss}

/* ---------- Stats : les multiplicateurs Frieren passent par les fonctions du moteur ---------- */
const _eatk=eatk,_edef=edef,_esdf=esdf,_spd=spd,_dgc=dgc,_av=av;
eatk=function(u){return _eatk(u)*frm(u,"atk")};
edef=function(u){return _edef(u)*frm(u,"def")};
esdf=function(u){return _esdf(u)*frm(u,"sdf")};
spd=function(u){return _spd(u)*frm(u,"spd")};
dgc=function(d){return _dgc(d)+(has(d,"lfp")?Math.min(.35,sbonus(d)/100*.35):0)+(has(d,"gen")&&d.dgn>0?.25:0)};
av=function(u){if(u.fskip)return[];const a=_av(u);return a.filter(k=>k!=2||!u.mv[2].req||u[u.mv[2].req]>0)};
const _duoCheck=duoCheck;
duoCheck=async function(b){const u=b.cur;if(u){u.fskip=0;if(!(u.imm>0)&&u.hp>0&&frSkip(u))u.fskip=1}return _duoCheck(b)};

/* ---------- Coups : bonus de dégâts, perforation, critique, réductions ---------- */
const _hit=hit;
hit=function(a,d,mv){
 const b=B;b.ht=b.ht||new Set();b.ht.add(d);
 /* Genau : esquive à la place d’un allié */
 const gu=ALLY(d).find(z=>z!==d&&z.hp>0&&has(z,"gen")&&z.dgn>0);
 if(gu&&!(d.rev>0)&&Math.random()<.1){hit.ab=0;hit.crit=0;hit.dg=1;d.fx="💨";gu.gp=Math.min(3,(gu.gp||0)+1);lg(`🪽 ${gu.e} ${gu.n} esquive l’attaque à la place de ${d.e} ${d.n} (perforation de l’ultime +${gu.gp*10} %)`);return 0}
 /* Méthode : renvoie l’attaque sur son auteur */
 if(has(d,"mtd")&&d.mrefl&&a!==d){d.mrefl=0;d.fx="🪞";lg(`🪞 ${d.e} ${d.n} renvoie l’attaque sur ${a.e} ${a.n} !`);const r=_hit(a,a,{...mv});hit.dg=0;return 0}
 const m2={...mv};let pw=m2.pw;
 if(m2.t=="s")pw*=frm(a,"spa");
 if(has(a,"lfp"))pw*=1+sbonus(a)/200;
 if(has(a,"wir")&&d.imm>0)pw*=2;
 if(has(d,"mgb")&&!d.mgu){d.mgu=1;pw*=.6;lg(`🛡️ ${d.e} ${d.n} : barrière magique (−40 % sur la 1re attaque du tour)`);if(window.frShield)setTimeout(()=>frShield(d),650)}
 let pen=m2.pen||0;
 if(has(a,"frn")&&d.boss)pen+=.2;
 if(has(a,"gen")&&mv.k==2)pen+=.1*(a.gp||0);
 if(a.fpen>0)pen+=.15;
 m2.pen=Math.min(1,pen);
 let cr=m2.crit||0;
 if(has(a,"sch"))cr+=.25;
 if(a.wc)cr+=a.wc;
 for(const c of a.kcs||[])if(c.t>0)cr+=c.c;
 if(a.fcr>0)cr+=.3;
 m2.crit=Math.min(1,cr);m2.pw=pw;
 b.lhA=a;b.lhD=d;b.lhHp=d.hp+Math.round(d.shd||0);
 const n=_hit(a,d,m2);
 b.fdm=(b.fdm||0)+n;
 if(hit.dg&&has(d,"gen"))d.gp=Math.min(3,(d.gp||0)+1);
 if(d.hp>0&&has(d,"den")&&!d.dfm&&d.hp<d.mh*.2)denForm(d);
 return n};

/* ---------- K.O. : double de Land, Height of the magic, grimoire, Edel, Serie ---------- */
const _ko=ko;
ko=function(u){
 const was=u.dead,b=B;
 if(u.hp<=0&&!u.dead){
  if(has(u,"lnd")&&!u.dbl){const dbl=ALLY(u).find(z=>z.dbl&&z.own===u&&z.hp>0);
   if(dbl){dbl.hp=0;dbl.dead=1;u.hp=Math.max(1,Math.round(u.mh*.15));u.fx="✨"+u.hp;lg(`✨ ${u.e} ${u.n} : son double meurt à sa place et il récupère ${u.hp} PV`);return}}
  if(u.gsv&&!u.gsu){u.gsu=1;u.gsv=0;u.hp=Math.max(1,Math.round(u.mh*.2));u.fx="📖"+u.hp;lg(`📖 ${u.e} ${u.n} survit à une attaque mortelle grâce au grimoire (${u.hp} PV)`);return}
  if(has(u,"frp")&&u.ultu&&!u.hom&&b.lhD===u&&b.lhA&&b.lhA.hp>0&&b.lhA.side!=u.side){
   u.hom=1;const a=b.lhA,dmg=Math.max(1,b.lhHp-(u.hp+Math.round(u.shd||0))),r=Math.round(dmg*1.5);
   a.hp-=r;a.fx="🌌−"+r;lg(`🌌 ${u.e} ${u.n} : « Height of the magic » ! ${a.e} ${a.n} subit ${r} dégâts (150 % de ${dmg}) puis ${u.n} s’éteint`);
   queue({fn:()=>NV.frheight(u,"frheight",a,a.hp<=0)});
   if(a.hp<=0){a.erased=1;a.noRez=1;a.hp=0}
   ko(a)}}
 _ko(u);
 if(!was&&u.dead)onDeath(u)};
function onDeath(u){const b=B;
 for(const z of live(ALLY(u)))if(z!==u&&has(z,"edp")&&u.ch>=u.need)queue({u:z,k:3,mvx:EDX,txt:`${z.e} ${z.n} se venge de la mort de ${u.n} !`});
 const kl=b.lhA;if(kl&&kl.side!=u.side&&kl.hp>0)for(const s of live(ALLY(kl)))if(has(s,"ser")){for(const q of["atk","spa","def","sdf","spd"])(s.fst=s.fst||{})[q]=(s.fst[q]||1)*1.1;lg(`🕯️ ${s.e} ${s.n} : un allié a tué un ennemi, toutes ses stats +10 %`)}}
const EDX={k:3,t:"p",nm:"Attaque de souvenir",pw:P(150),aoe:2,vfx:"frboulders",pre:1};

/* ---------- Denken : forme corps à corps ---------- */
function denForm(d){d.dfm=1;d.form="cac";d.mvS=d.mv;d.mv=KITS.Denken.den2.map((m,i)=>({...m,cd:i==1?d.mvS[1].cd:m.cd}));
 const h=Math.min(d.mh-d.hp,Math.round(d.mh*.3));d.hp+=h;d.fx="👊+"+h;lg(`👊 ${d.e} ${d.n} passe en corps à corps et se soigne de ${h} PV !`);
 queue({fn:()=>NV.frdenform(d)})}

/* ---------- Actions personnalisées (attaques sans dégâts classiques) ---------- */
const doneFx=(u,mv,tg)=>{u.vs=mv.vfx;tg.forEach(x=>{x.va=mv.vfx});if(mv.pre)B.la={u,mv}};
const FRM={
 jilwer(u,k,t,mv){u.spb=100;u.spt=2;u.fx="⚡+100 %";doneFx(u,mv,[u]);lg(`${u.e} ${u.n} → Jilwer (vitesse +100 % pendant 1 tour)`)},
 hmo(u,k,t,mv){const pc=Math.min(50,Math.round((u.mh-u.hp)/u.mh*100)),g=Math.round(u.need*pc/100);u.ch=Math.min(u.need,u.ch+g);u.fx="⚡+"+pc+" %";doneFx(u,mv,[u]);lg(`${u.e} ${u.n} → High mana output (ultime +${pc} %)`)},
 wall(u,k,t,mv){const A=live(ALLY(u));A.forEach(x=>{const g=Math.round(u.mh*.35);x.shd=Math.min(x.mh,Math.round((x.shd||0)+g));x.fx="🛡️+"+g});doneFx(u,mv,A);lg(`${u.e} ${u.n} → Mur défensif (bouclier de 35 % des PV de ${u.n} pour toute l’équipe)`)},
 field(u,k,t,mv){const A=live(ALLY(u));A.forEach(x=>{x.dgb=50;x.dgt=3;x.fx="⚔️+50 %"});u.fld=3;doneFx(u,mv,A);lg(`${u.e} ${u.n} → Champ de fleur (dégâts +50 % pour l’équipe, 3 tours)`)},
 lawdef(u,k,t,mv){addBuff(u,"def",1.4,2);addBuff(u,"sdf",1.4,2);u.fx="🛡️+40 %";doneFx(u,mv,[u]);lg(`${u.e} ${u.n} → Magie défensive (défenses +40 %, 2 tours)`)},
 denback(u,k,t,mv){const h=Math.min(u.mh-u.hp,Math.round(u.mh*.2));u.hp+=h;u.mv=u.mvS.map((m,i)=>({...m,cd:i==1?u.mv[1].cd:m.cd}));u.form=null;u.fx="💚+"+h;doneFx(u,mv,[u]);lg(`${u.e} ${u.n} → Changement de forme : retour à Denken (+${h} PV)`)},
 digard(u,k,t,mv){addBuff(u,"atk",2,3);u.dgn=3;u.fx="🪽";doneFx(u,mv,[u]);lg(`${u.e} ${u.n} → Digardnacht (attaque +100 % et 25 % d’esquive pendant 3 tours)`)},
 sorg(u,k,t,mv){t.imm=Math.max(t.imm||0,2);u.imm=Math.max(u.imm||0,1);t.fx="⛓️";doneFx(u,mv,[t]);lg(`${u.e} ${u.n} → Sorganeil : ${t.e} ${t.n} immobilisé 2 tours, ${u.n} s’immobilise 1 tour`)},
 hypno(u,k,t,mv){t.cnf=1;t.fx="😵";doneFx(u,mv,[t]);lg(`${u.e} ${u.n} → Regard hypnotisant : ${t.e} ${t.n} est confus (1 tour)`)},
 cube(u,k,t,mv){const A=live(ALLY(u));A.forEach(x=>{if(x.ut>0)return;x.ch=Math.min(x.need,x.ch+Math.round(x.need*.15));x.fx="⚡+15 %"});doneFx(u,mv,A);lg(`${u.e} ${u.n} → Cube de souvenir (ultime +15 % pour toute l’équipe)`)},
 magep(u,k,t,mv){const O=live(ALLY(u)).filter(x=>x!==u),c=O.sort(()=>Math.random()-.5).slice(0,2);if(!c.length)c.push(u);
  c.forEach(x=>{const q=best(x);addBuff(x,q,1.1,2);x.fx="⬆️"+SKL[q];if(x!==u)u.sn=Math.min(10,(u.sn||0)+1)});doneFx(u,mv,c);lg(`${u.e} ${u.n} → Mage passif (stat la plus haute +10 % sur ${c.map(x=>x.n).join(" et ")}) · attaque de ${u.n} +${5*(u.sn||0)} %`)},
 sleep(u,k,t,mv){const h=Math.min(t.mh-t.hp,Math.round(t.mh*.7));t.hp+=h;t.slp=2+(Math.random()<.5?1:0);t.fx="💤+"+h;doneFx(u,mv,[t]);lg(`${u.e} ${u.n} → Sleep magic : ${t.e} ${t.n} récupère ${h} PV mais dort ${t.slp} tours`)},
 sbase(u,k,t,mv){const q=best(t);addBuff(t,q,1.45,2);t.fx="⬆️"+SKL[q]+" +45 %";doneFx(u,mv,[t]);lg(`${u.e} ${u.n} → Magie de soutien : ${SKL[q]} de ${t.e} ${t.n} +45 %`)},
 sclean(u,k,t,mv){cleanse(t);t.fx="✨";doneFx(u,mv,[t]);lg(`${u.e} ${u.n} → Purification : malus et statuts de ${t.e} ${t.n} retirés`)},
 sgrim(u,k,t,mv){const r=Math.random()*3|0;let tx;
  if(r==0){t.gsv=1;t.gsu=0;tx="survit à une attaque mortelle puis se soigne de 20 %"}else if(r==1){t.gr25=1;tx="gagne 25 % dans une stat aléatoire à chaque tour"}else{t.gbase=1;tx="enchaîne avec son attaque de base après son ultime"}
  t.fx="📖";doneFx(u,mv,[t]);lg(`${u.e} ${u.n} → Choix du grimoire : ${t.e} ${t.n} ${tx}`)},
 mult(u,k,t,mv){if(u.dbl||u.mlt){u.fx="✖";lg(`${u.e} ${u.n} → Multiplication : déjà utilisée`);return}
  u.mlt=1;const c=POOL.find(q=>q.n==u.n),d=mkU(c,u.side,u.sh);for(const q of["atk","spa","def","sdf","spd"])d[q]=Math.round(u[q]*.75);
  d.mh=d.hp=Math.round(u.mh*.6);d.need=1e9;d.ps=[];d.dbl=1;d.own=u;d.fbf=[];d.bk=u.bk;d.ch=0;d.o={atk:d.atk,spa:d.spa,def:d.def,sdf:d.sdf,spd:d.spd};
  d.cd=0;d.bcd=0;const A=ALLY(u);A.splice(A.indexOf(u)+1,0,d);u.fx="👥";doneFx(u,mv,[u]);lg(`${u.e} ${u.n} → Multiplication : un double apparaît (${d.hp} PV)`)},
 poly(u,k,t,mv){const z=rnd(KITS.Frieren.zv),m={...z};u.mv[3]=m;const K=FOE(u);let tt=t;if(!tt||tt.hp<=0)tt=rnd(live(K));
  try{doAct(u,3,tt)}finally{delete u.mv[3]}}
};

/* ---------- Effets secondaires des attaques (fp) ---------- */
const FRP={
 par10(u,mv,tg){tg.forEach(x=>{if(x.hp>0&&Math.random()<.1){x.par=1;x.fx="⚡"}})},
 par50(u,mv,tg){tg.forEach(x=>{if(x.hp>0&&Math.random()<.5){x.par=1;x.fx="⚡"}})},
 brn3(u,mv,tg){tg.forEach(x=>{if(x.hp>0&&Math.random()<.5){x.brn=Math.max(x.brn||0,3);x.fx="🔥"}})},
 imm2(u,mv,tg){tg.forEach(x=>{if(x.hp>0){x.imm=Math.max(x.imm||0,2);x.fx="⛓️"}})},
 cnf(u,mv,tg){tg.forEach(x=>{if(x.hp>0){x.cnf=1;x.fx="😵"}})},
 spd10(u,mv,tg){u.spb=10;u.spt=2},
 ehult(u,mv,tg){const g=Math.round(B.fdm*.5);if(g>0){u.shd=Math.min(u.mh,Math.round((u.shd||0)+g));lg(`🛡️ ${u.e} ${u.n} se protège : bouclier de ${g} PV`)}},
 exec7(u,mv,tg){tg.forEach(x=>{if(x.hp>0&&(x.hp<x.mh*.07||x.ex7)){x.hp=0;lg(`⚔️ ${x.e} ${x.n} est exécuté !`);ko(x)}})}
};

/* Fern : détecte AUSSI les boucliers gagnés hors d'une attaque (début de tour, passifs, objets, terrains…) : on compare les boucliers à ceux du dernier contrôle */
function fernSnap(b){b.fsn=new Map([...b.P,...b.E].map(x=>[x,x.shd||0]))}
function fernScan(b){if(!b||b.over)return;if(!b.fsn){fernSnap(b);return}
 for(const x of[...b.P,...b.E])if(x.hp>0&&(x.shd||0)>(b.fsn.get(x)||0)+1)for(const f of live(FOE(x)))if(has(f,"frn")&&f.fau!==b.round&&!(f.imm>0)){f.fau=b.round;
  queue({u:f,k:3,mvx:{...KITS.Fern.mv[1],k:1,cd:0,auto:"adv"},t:x,txt:`🌀 ${x.e} ${x.n} gagne un bouclier : ${f.e} ${f.n} lance aussitôt Zoltraak continu !`,first:1})}
 fernSnap(b)}
/* ---------- doAct : crochets avant/après chaque action ---------- */
const _doAct=doAct;
doAct=function(u,k,t){
 const b=B,mv=u.mv[k];if(!mv)return _doAct(u,k,t);
 b.ht=new Set();b.fdm=0;b.lhA=null;b.lhD=null;
 const O=FOE(u),shd0=new Map([...b.P,...b.E].map(x=>[x,x.shd||0])),
  SN=new Map(O.map(x=>[x,{imm:x.imm||0,frz:x.frz||0,slt:x.slt||0,slw:x.slw||0,brn:x.brn||0,sdd:x.sdd||0,dfd:x.dfd||0,dft:x.dft||0,rev:x.rev||0,blk:x.blk||0,cnf:x.cnf||0,par:x.par||0,cur:x.cur?{...x.cur}:null}]));
 if(mv.k==2&&mv.fp=="exec7")O.forEach(x=>{x.ex7=x.hp>0&&x.hp<x.mh*.07});
 if(mv.fid&&FRM[mv.fid]){
  if(k==1)u.cd=mv.cd;if(k==2)u.ch=0;
  if(mv.fid!="poly")sfx(k==2?"ult":"click");
  FRM[mv.fid](u,k,t,mv)}
 else _doAct(u,k,t);
 const tg=[...b.ht].filter(x=>x!==u);
 if(mv.fp&&FRP[mv.fp])FRP[mv.fp](u,mv,tg);
 O.forEach(x=>{x.ex7=0});
 /* Passifs déclenchés par une action */
 if(has(u,"mtd")&&(k==1||k==2))u.marm=1;
 if(has(u,"frp")&&(k==2||mv.auto))u.ultu=1;
 if(has(u,"frp")&&k==0)u.zs=(u.zs||0)+1;
 if(has(u,"frn")&&!mv.zul&&(k!=3||mv.auto=="adv"))u.zs=(u.zs||0)+1;
 if(has(u,"frn")&&u.zs>=5&&!mv.zul){u.zs=0;const x=rnd(live(FOE(u)));if(x)queue({u,k:3,mvx:{...KITS.Fern.mv[2],k:2,auto:1,zul:1},t:x,txt:`${u.e} ${u.n} : 5 stacks de Zoltraak ! Barrage de Zoltraak automatique`})}
 if(has(u,"frp")&&u.zs>=5&&!mv.zul){u.zs=0;const x=rnd(live(FOE(u)));if(x)queue({u,k:3,mvx:{k:2,t:"s",nm:"Zoltraak ultime",pw:P(400),pen:.4,vfx:"frzolu",pre:1,auto:1,zul:1,ds:"Inflige 400 % de l’attaque spéciale à 1 ennemi et ignore 40 % de sa défense"},t:x,txt:`${u.e} ${u.n} : 5 stacks de Zoltraak ! Zoltraak ultime`})}
 /* Kanne ↔ Lawine */
 if(has(u,"kan")&&k==2)for(const z of live(ALLY(u)))if(has(z,"law")&&!(z.imm>0)){const x=rnd(live(FOE(u)));if(x)queue({u:z,k:0,t:x,txt:`${z.e} ${z.n} enchaîne après l’ultime de Kanne !`})}
 if(has(u,"law")&&(k==1||k==2))for(const z of live(ALLY(u)))if(has(z,"kan")){(z.kcs=z.kcs||[]).push({c:.3,t:2});z.fx="🎯+30 %"}
 /* Serie : grimoire n°3 */
 if(u.gbase&&k==2&&!mv.auto){const x=rnd(live(FOE(u)));if(x)queue({u,k:0,t:x,txt:`${u.e} ${u.n} enchaîne avec son attaque de base (grimoire)`})}
 /* Méthode : annule le premier statut subi par un allié */
 for(const m of O)if(m.hp>0&&has(m,"mtd")&&m.marm){const w=O.find(x=>{const s=SN.get(x);return x.hp>0&&s&&(x.imm>s.imm||x.slt>s.slt||x.brn>s.brn||x.sdd>s.sdd||x.dfd>s.dfd||x.dft>s.dft||x.rev>s.rev||x.blk>s.blk||x.cnf>s.cnf||x.par>s.par||(x.cur&&x.cur.t>0&&!(s.cur&&s.cur.t>0)))});
  if(w){const s=SN.get(w);Object.assign(w,s);w.cur=s.cur;w.fx="🚫";m.marm=0;m.mc=(m.mc||0)+1;lg(`🚫 ${m.e} ${m.n} annule le statut subi par ${w.e} ${w.n} (${m.mc}/3)`);if(m.mc>=3){m.mc=0;m.mrefl=1;lg(`🪞 ${m.e} ${m.n} renverra la prochaine attaque qu’elle subira`)}}break}
 /* Fern : un ennemi gagne un bouclier (action en cours, puis tout autre bouclier : début de tour, passifs, objets… voir fernScan) */
 for(const x of[...b.P,...b.E])if((x.shd||0)>(shd0.get(x)||0)+1)for(const f of live(FOE(x)))if(has(f,"frn")&&f.fau!==b.round&&!(f.imm>0)){f.fau=b.round;
  queue({u:f,k:3,mvx:{...KITS.Fern.mv[1],k:1,cd:0,auto:"adv"},t:x,txt:`🌀 ${x.e} ${x.n} gagne un bouclier : ${f.e} ${f.n} lance aussitôt Zoltraak continu !`,first:1})}
 fernSnap(b);
 /* Ubel : copie une attaque ennemie utilisée plus de 3 fois */
 if(mv.pw&&!mv.sup&&!mv.fid&&k!=2&&k!=3){b.uc=b.uc||{};for(const ub of live(FOE(u)))if(has(ub,"ubl")&&!(ub.imm>0)){const key=ub.side+u.n+"|"+mv.nm;b.uc[key]=(b.uc[key]||0)+1;
  if(b.uc[key]>3&&!b.uc[key+"c"]){b.uc[key+"c"]=1;const x=rnd(live(FOE(ub)));if(x)queue({u:ub,k:3,mvx:{...mv,k:3,cd:0,nm:"Copie : "+mv.nm,auto:"copy"},t:x,txt:`🦋 ${ub.e} ${ub.n} copie « ${mv.nm} » !`})}}}
 /* Wirbel : adversaire immobilisé ce tour */
 b.im=b.im||{p:0,e:0};if(O.some(x=>x.imm>0))b.im[O[0]&&O[0].side||"p"]=b.round;
 b.lhA=null;b.lhD=null;chkOver()};

/* ---------- Début de tour : sommeil, paralysie, confusion, Ehre ---------- */
function frSkip(u){const b=B;
 if(u.slp>0){u.slp--;u.fx="💤";lg(`💤 ${u.e} ${u.n} dort et passe son tour.`);return true}
 if(u.par>0){u.par--;if(Math.random()<.5){u.fx="⚡";lg(`⚡ ${u.e} ${u.n} est paralysé et ne peut pas agir.`);return true}lg(`⚡ ${u.e} ${u.n} résiste à la paralysie.`)}
 if(u.cnf>0){u.cnf--;if(Math.random()<.5){u.fx="😵";lg(`😵 ${u.e} ${u.n} est confus et n’attaque pas.`);return true}lg(`😵 ${u.e} ${u.n} se ressaisit.`)}
 if(has(u,"ehp")&&u.shd>0&&u.hp<u.mh*.3&&b.round-(u.ehr||-9)>=2){u.ehr=b.round;const g=Math.round(u.mh*.2);u.shd=Math.min(u.mh,Math.round(u.shd+g));u.ch=Math.min(u.need,u.ch+Math.round(u.need*.15));u.fx="🛡️+"+g;
  lg(`🪨 ${u.e} ${u.n} passe son tour pour recharger son bouclier (+${g}) et son ultime (+15 %)`);return true}
 return false}

/* ---------- Début de combat : synergies ---------- */
const _kzInit=kzInit;
kzInit=function(b){_kzInit(b);
 for(const A of[b.P,b.E]){const E=A===b.P?b.E:b.P,al=n=>A.some(z=>z.n==n&&z.hp>0);
  for(const u of A){
   u.fbf=[];
   if(has(u,"mtd")){u.marm=1;u.mc=0}
   if(has(u,"law")&&al("Kanne")){up(u,1.5);lg(`❄️ ${u.n} : Kanne est dans l’équipe (toutes les stats +50 %)`)}
   if(has(u,"kan")&&al("Lawine")){up(u,1.5);lg(`💧 ${u.n} : Lawine est dans l’équipe (toutes les stats +50 %)`)}
   if(has(u,"rip")&&E.some(isWater)){up(u,1.05);lg(`🔶 ${u.n} : adversaire utilisant l’eau (toutes les stats +5 %)`)}
   if(has(u,"frp")&&E.some(isDM)){up(u,2);lg(`🌙 ${u.n} : un démon est dans l’équipe adverse (toutes les stats +100 %) !`)}
   if(has(u,"lnd")&&al("Ubel")){u.ch=Math.round(u.need*.25);lg(`📚 ${u.n} : Ubel est dans l’équipe (ultime chargé à 25 %)`)}}}};

/* ---------- Fin de tour : durées, croissance, pluie, Serie, Frieren ---------- */
const _kzTick=kzTick;
function startRain(b,f){b.rain=4;b.rainDone=1;for(const k of live([...b.P,...b.E]))if(has(k,"kan")){k.ch=Math.min(k.need,k.ch+Math.round(k.need*.5));k.fx="🌧️"}
 lg(`🌧️ ${f.e} ${f.n} fait tomber la pluie pendant 4 tours ! (Kanne : ultime +50 % et attaque spéciale +50 %)`);rainOn();queue({fn:()=>NV.frrain(f)})}
kzTick=function(){_kzTick();const b=B;if(!b)return;
 const all=[...b.P,...b.E];
 for(const u of all){
  if(u.fbf)u.fbf=u.fbf.map(x=>({...x,t:x.t-1})).filter(x=>x.t>0);
  if(u.kcs)u.kcs=u.kcs.map(x=>({...x,t:x.t-1})).filter(x=>x.t>0);
  if(u.dgn>0)u.dgn--;if(u.fld>0)u.fld--;if(u.fpen>0)u.fpen--;if(u.fcr>0)u.fcr--;
  u.mgu=0}
 for(const u of live(all)){if(u.hp<=0)continue;const A=ALLY(u),E=FOE(u);
  if(has(u,"rip")){const q=rnd(["mh","atk","spa","def","sdf","spd"]),f=A.some(z=>z.hp>0&&z.n=="Denken")?1.15:1.1;
   if(q=="mh"){u.mh=Math.round(u.mh*f);u.hp=Math.min(u.mh,Math.round(u.hp*f))}else(u.fst=u.fst||{})[q]=(u.fst[q]||1)*f;
   lg(`🔶 ${u.e} ${u.n} : ${q=="mh"?"PV max":SKL[q]} +${Math.round((f-1)*100)} %`)}
  if(has(u,"wir")&&(b.im&&b.im[E[0]?E[0].side:"p"]==b.round||E.some(x=>x.hp>0&&x.imm>0))){u.wc=Math.min(.5,(u.wc||0)+.1);lg(`🗡️ ${u.e} ${u.n} : un adversaire est immobilisé, critique +10 % (${Math.round(u.wc*100)} %)`)}
  if(has(u,"sen")&&A.filter(z=>z.hp>0).length==1){u.ch=Math.min(u.need,u.ch+Math.round(u.need*.4));lg(`📖 ${u.e} ${u.n} est la dernière en vie : ultime +40 %`)}
  if(u.gr25){const q=rnd(["atk","spa","def","sdf","spd"]);(u.fst=u.fst||{})[q]=(u.fst[q]||1)*1.25;lg(`📖 ${u.e} ${u.n} (grimoire) : ${SKL[q]} +25 %`)}
  if(has(u,"ser")&&live(A).length){const z=rnd(live(A)),r=Math.random()*4|0;
   if(r==0){const g=Math.round(z.mh*.3);z.shd=Math.min(z.mh,Math.round((z.shd||0)+g));lg(`🕯️ ${u.e} ${u.n} accorde un bouclier de ${g} à ${z.e} ${z.n}`)}
   else if(r==1){z.fpen=2;lg(`🕯️ ${u.e} ${u.n} accorde +15 % de perforation à ${z.e} ${z.n}`)}
   else if(r==2){const h=Math.min(z.mh-z.hp,Math.round(z.mh*.25));z.hp+=h;lg(`🕯️ ${u.e} ${u.n} soigne ${z.e} ${z.n} de ${h} PV`)}
   else{z.fcr=2;lg(`🕯️ ${u.e} ${u.n} accorde +30 % de critique à ${z.e} ${z.n}`)}}
  if(has(u,"frp")&&u.hp>0&&A.filter(z=>z.hp>0&&z!==u&&isFR(z)).length>2&&E.some(x=>x.hp>0)){const x=rnd(live(E)),m=u.mv[0];lg(`🌙 ${u.e} ${u.n} : fin de tour, attaque de base à 65 % sur ${x.e} ${x.n}`);_doActBase(u,x)}
  if(has(u,"frp")&&!b.rainDone&&b.round>=2&&A.some(z=>z.hp>0&&z.n=="Kanne"))startRain(b,u)}
 if(b.rain>0){b.rain--;if(b.rain<=0){lg("🌤️ La pluie s’arrête.");rainOff()}}
 for(const u of all){if(u.dbl&&u.hp<=0)u.erased=0}};
function _doActBase(u,x){const m=u.mv[0],hp=hit(u,x,{...m,pw:Math.round(m.pw*.65)});if(hit.dg)lg(`💨 ${x.n} esquive`)}

/* ---------- File d’actions automatiques (Fern, Lawine, Edel, Ubel, Frieren…) ---------- */
const _kzChain=kzChain;
kzChain=async function(){await _kzChain();try{fernScan(B)}catch(e){console.error("[fern]",e)}await frChain()};
async function frChain(){const b=B;
 while(b&&b.fr&&b.fr.length&&!b.over&&B===b){
  const e=b.fr.shift();
  if(e.fn){try{await e.fn()}catch(x){console.error(x)}continue}
  const u=e.u;if(!u||u.hp<=0||u.imm>0||u.slp>0)continue;
  /* la cible prévue doit encore être vivante ET toujours un ennemi : un ennemi ressuscité en allié (ombre de Sung Jin Woo) change de camp entre-temps */
  const E=FOE(u);let t=e.t&&e.t.hp>0&&e.t.side!=u.side?e.t:rnd(live(E));if(!t)break;
  await sl(650);if(B!==b||b.over)return;
  [...b.P,...b.E].forEach(x=>{x.va=x.vs="";x.fx=""});
  if(e.txt)lg(e.txt);
  if(e.mvx)u.mv[e.k]=e.mvx;
  try{rb();doAct(u,e.k,t);const po=await castAnim();if(B!==b)return;rb();po&&po();await sl(500)}catch(x){console.error(x)}
  finally{if(e.mvx&&e.k==3)delete u.mv[3]}
 }
 if(b&&b.over)rb()}

/* ---------- Affichage : statuts et bonus détaillés, pluie, icônes ---------- */
const _stx=stx;
stx=function(u){let h=_stx(u);const bo=[],ma=[],t=n=>n+" tour"+(n>1?"s":"");
 for(const x of u.fbf||[])if(x.t>0)(x.m>=1?bo:ma).push(`${x.m>=1?"⬆️":"⬇️"} ${SKL[x.k]} ${x.m>=1?"+":"−"}${Math.round(Math.abs(x.m-1)*100)} % (${t(x.t)})`);
 for(const q in u.fst||{})if(u.fst[q]>1.001)bo.push(`⬆️ ${q=="mh"?"PV max":SKL[q]} +${Math.round((u.fst[q]-1)*100)} % (cumulé)`);
 if(u.sn)bo.push(`🗡️ Attaque +${5*u.sn} % (Mage de soutien ×${u.sn})`);
 if(has(u,"lfp")&&sbonus(u)>0)bo.push(`⚡ Vitesse boostée : dégâts +${Math.round(sbonus(u)/2)} % · esquive ${Math.round(Math.min(35,sbonus(u)*.35))} %`);
 if(u.dgn>0)bo.push(`🪽 Digardnacht : esquive +25 % (${t(u.dgn)})`);
 if(u.gp)bo.push(`🗡️ Perforation de l’ultime +${10*u.gp} %`);
 if(u.fld>0)bo.push(`🌸 Champ de fleur actif (${t(u.fld)})`);
 if(has(u,"sch"))bo.push("🎯 Coup critique +25 % (Œil de fleuriste)");
 if(u.wc)bo.push(`🎯 Coup critique +${Math.round(u.wc*100)} %`);
 for(const c of u.kcs||[])if(c.t>0)bo.push(`🎯 Coup critique +30 % (${t(c.t)})`);
 if(u.fcr>0)bo.push(`🎯 Coup critique +30 % (${t(u.fcr)})`);
 if(u.fpen>0)bo.push(`🗡️ Perforation +15 % (${t(u.fpen)})`);
 if(has(u,"mgb")&&B)bo.push(u.mgu?"🛡️ Barrière magique déjà utilisée ce tour":"🛡️ Barrière magique prête : −40 % sur la 1re attaque reçue");
 if(has(u,"mtd")&&B)bo.push(`🚫 Annulation de statut ${u.marm?"prête":"rechargeable (attaque avancée ou ultime)"} · ${u.mc||0}/3${u.mrefl?" · 🪞 renverra la prochaine attaque":""}`);
 if(u.zs)bo.push(`🌀 Stacks de Zoltraak : ${u.zs}/5`);
 if(u.gsv)bo.push("📖 Grimoire : survit à une attaque mortelle");
 if(u.gr25)bo.push("📖 Grimoire : +25 % dans une stat aléatoire à chaque tour");
 if(u.gbase)bo.push("📖 Grimoire : enchaîne avec son attaque de base après son ultime");
 if(u.form=="cac")bo.push("👊 Forme corps à corps");
 if(u.dbl)bo.push("👥 Double de Land");
 if(B&&B.rain>0)bo.push(`🌧️ Terrain : pluie (${t(B.rain)})`);
 if(has(u,"ubl")&&nbMal(u)>0)bo.push(`🦋 Toutes les stats +${Math.round(Math.min(25,5*nbMal(u)))} % (${nbMal(u)} malus)`);
 if(u.cnf>0)ma.push("😵 Confus : 50 % de chances de ne pas attaquer à son prochain tour");
 if(u.par>0)ma.push("⚡ Paralysé : 50 % de chances de ne pas agir et vitesse −25 % (prochain tour)");
 if(u.slp>0)ma.push(`💤 Endormi : passe ${u.slp} tour${u.slp>1?"s":""}`);
 const H="<h4>⚠️ Malus actuels</h4>",i=h.indexOf(H);if(i<0)return h;
 let b1=h.slice(0,i),b2=h.slice(i+H.length,h.lastIndexOf("</div>"));const NO='<p class="hint" style="text-align:left">Aucun</p>';
 if(bo.length)b1=b1.replace(NO,"")+bo.map(x=>`<p>${x}</p>`).join("");
 if(ma.length)b2=b2.replace(NO,"")+ma.map(x=>`<p>${x}</p>`).join("");
 return b1+H+b2+"</div>"};
const _stfx=stfx;
stfx=function(x){let h=_stfx(x);if(x.cnf>0)h+='<var class="sf sf-cnf">😵</var>';if(x.par>0)h+='<var class="sf sf-par">⚡</var>';if(x.slp>0)h+='<var class="sf sf-slp">💤</var>';if(x.form=="cac")h+='<var class="sf sf-den">👊</var>';if(x.dgn>0)h+='<var class="sf sf-gen">🪽</var>';return h};

const _render=render;
render=function(){const r=_render.apply(this,arguments);try{if(B)for(const u of[...B.P,...B.E]){if(!u.erased&&!u.dbl)continue;const e=uEl(u);if(e&&e.classList){if(u.erased)e.classList.add("erased");if(u.dbl)e.classList.add("dbl")}}}catch(x){}return r};
function rainOn(){if(document.getElementById("frrain"))return;const d=document.createElement("div");d.id="frrain";document.body.appendChild(d)}
function rainOff(){const d=document.getElementById("frrain");if(d)d.remove()}
const _btReset=btReset;btReset=function(){rainOff();_btReset()};
const _btAb=btAb;btAb=function(){rainOff();_btAb()};
setInterval(()=>{if(document.getElementById("frrain")&&(!B||B.over||!(B.rain>0)))rainOff()},1500);

const st=document.createElement("style");st.textContent=`
.u.erased{visibility:hidden}
.u.dbl{filter:hue-rotate(35deg) saturate(.85);opacity:.9}
.sf-cnf,.sf-par,.sf-slp,.sf-den,.sf-gen{font-size:12px;line-height:1}
#frrain{position:fixed;inset:0;pointer-events:none;z-index:40;opacity:.55;background:
 repeating-linear-gradient(105deg,transparent 0 9px,rgba(170,205,255,.55) 9px 10px,transparent 10px 22px),
 linear-gradient(rgba(40,70,120,.28),rgba(40,70,120,.12));background-size:90px 140px,100% 100%;animation:frrainmv .45s linear infinite}
@keyframes frrainmv{to{background-position:-30px 140px,0 0}}
.nfx.frwallfx{background:repeating-linear-gradient(90deg,#7a6a58 0 38px,#5b4d3e 38px 42px),linear-gradient(#9b8a76,#5b4d3e);border-radius:6px;box-shadow:0 0 18px #000a;transform-origin:50% 100%}
.nfx.frcagefx{background:repeating-linear-gradient(90deg,#8c8478 0 7px,transparent 7px 17px);border:3px solid #8c8478;border-radius:10px;box-shadow:0 0 12px #000a}
.nfx.frring{border:4px solid var(--c,#ffe27a);border-radius:50%;box-shadow:0 0 14px var(--c,#ffe27a),inset 0 0 12px var(--c,#ffe27a)}
.nfx.frhole{border-radius:50%;background:radial-gradient(circle,#000 0 38%,#1b1230 55%,#6b5b8a 72%,transparent 74%);box-shadow:0 0 40px #8a6bd6aa}
.nfx.frshield{border-radius:50%;background:radial-gradient(circle,rgba(120,210,255,.12),rgba(120,210,255,.45));border:3px solid #bff0ff;box-shadow:0 0 18px #7fd8ff}
.nfx.frgifbox{border-radius:12px;box-shadow:0 0 40px #000c;overflow:hidden;background:#000}
.nfx.frgifbox img{display:block;width:100%;height:100%;object-fit:cover}
`;document.head.appendChild(st);

/* ---------- Animations : boîte à outils (CSS / SVG, aucun emoji) ---------- */
const R_=(a,b)=>a+Math.random()*(b-a),PI=Math.PI,pick=a=>a[Math.random()*a.length|0];
let _gid=0;const gid=()=>"g"+(++_gid);
const done=(e,p)=>{p.then(()=>e.remove());return p};
const TGT=(u,v)=>{const{a,A,ts}=nT(u,v);return{a,A,ts:ts.filter(Boolean)}};
const SUP=(u,v)=>{const a=uEl(u),ts=ALLY(u).filter(x=>x.va==v).map(uEl).filter(Boolean);return{a,A:a&&ctr(a),ts}};
const NSV=(x,y,w,h,inner,st,cls)=>{const e=nEl(cls||"",x,y,w,h,st||"");e.innerHTML=`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="overflow:visible;display:block">${inner}</svg>`;return e};
const lerp=(a,b,t)=>a+(b-a)*t;

/* --- écran : tremblement, flash, assombrissement --- */
const shakeScreen=(amp,ms)=>{const w=document.getElementById("w");if(!w||!w.animate)return;const k=[];for(let i=0;i<9;i++)k.push({transform:`translate(${R_(-amp,amp)}px,${R_(-amp,amp)}px) rotate(${R_(-amp,amp)/14}deg)`});k.push({transform:"none"});w.animate(k,{duration:ms||420,easing:"ease-out"})};
const flashScreen=(col,peak,ms)=>{const e=nEl("",0,0,innerWidth,innerHeight,`background:radial-gradient(circle at 50% 45%,#fff 0,${col} 55%,transparent 100%);opacity:0;z-index:80`);done(e,nA(e,[{opacity:0},{opacity:peak||.8,offset:.18},{opacity:0}],{duration:ms||420,easing:"ease-out"}))};
const dimScreen=(op,inMs)=>{const e=nEl("",0,0,innerWidth,innerHeight,"background:radial-gradient(circle at 50% 50%,rgba(0,0,0,.45),rgba(0,0,10,.92));opacity:0;z-index:60");nA(e,[{opacity:0},{opacity:op||.8}],{duration:inMs||300});return{off:ms=>done(e,nA(e,[{opacity:op||.8},{opacity:0}],{duration:ms||350}))}};

/* --- impact : onde de choc, éclat, rayons, débris, poussière --- */
const shock=(T,col,sz,ms,dl)=>{const e=nEl("",T.x-sz/2,T.y-sz/2,sz,sz,`border-radius:50%;border:${Math.max(3,sz/26)}px solid ${col};box-shadow:0 0 ${sz/5}px ${col},inset 0 0 ${sz/6}px ${col};opacity:0`);done(e,nA(e,[{transform:"scale(.1)",opacity:1},{transform:"scale(1)",opacity:0}],{duration:ms||600,delay:dl||0,fill:"both",easing:"cubic-bezier(.1,.7,.3,1)"}))};
const core=(T,col,sz,ms)=>{const e=nEl("",T.x-sz/2,T.y-sz/2,sz,sz,`border-radius:50%;background:radial-gradient(circle,#fff 0,#fff 20%,${col} 50%,transparent 72%);opacity:0`);done(e,nA(e,[{transform:"scale(.2)",opacity:1},{transform:"scale(1.1)",opacity:.9,offset:.4},{transform:"scale(1.5)",opacity:0}],{duration:ms||380,easing:"ease-out"}))};
const rays=(T,col,n,len,ms)=>{for(let i=0;i<n;i++){const a=i/n*2*PI+R_(-.2,.2),L=len*R_(.6,1.2),e=nEl("",T.x,T.y-1.5,L,3,`transform-origin:0 50%;background:linear-gradient(90deg,#fff,${col} 45%,transparent);border-radius:3px;box-shadow:0 0 6px ${col};opacity:0`);
 done(e,nA(e,[{transform:`rotate(${a}rad) scaleX(0)`,opacity:1},{transform:`rotate(${a}rad) scaleX(1)`,opacity:1,offset:.3},{transform:`rotate(${a}rad) translateX(${L*.35}px) scaleX(.9)`,opacity:0}],{duration:ms||460,easing:"ease-out"}))}};
const parts=(T,cols,n,r,sz,ms,grav,shape)=>{for(let i=0;i<n;i++){const a=R_(0,2*PI),d=R_(.35,1)*r,s=R_(.5,1)*sz,c=pick(cols),dx=Math.cos(a)*d,dy=Math.sin(a)*d*.75-(grav?r*.35:0),
  e=nEl("",T.x-s/2,T.y-s/2,s,s,`background:${c};box-shadow:0 0 ${s}px ${c};border-radius:${shape||"50%"}`);
  done(e,nA(e,[{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${dx}px,${dy}px) rotate(${R_(-200,200)}deg)`,opacity:1,offset:.55},{transform:`translate(${dx*1.15}px,${dy+(grav||0)}px) rotate(${R_(-300,300)}deg) scale(.3)`,opacity:0}],{duration:(ms||700)*R_(.8,1.2),easing:"ease-out"}))}};
const dust=(T,col,n,sz,ms)=>{for(let i=0;i<n;i++){const s=R_(.6,1)*sz,dx=R_(-1,1)*sz*1.4,dy=R_(-.9,.1)*sz,e=nEl("",T.x-s/2+R_(-10,10),T.y-s/2,s,s,`border-radius:50%;background:radial-gradient(circle,${col},transparent 70%);filter:blur(3px);opacity:0`);
 done(e,nA(e,[{transform:"translate(0,0) scale(.3)",opacity:.9},{transform:`translate(${dx}px,${dy}px) scale(1.6)`,opacity:0}],{duration:(ms||800)*R_(.8,1.2),easing:"ease-out"}))}};
const hitFlash=(te,col)=>{if(te&&te.animate)te.animate([{filter:"none"},{filter:`brightness(2.4) drop-shadow(0 0 10px ${col||"#fff"})`,offset:.25},{filter:"none"}],{duration:380})};
/* impact complet : lvl 1 = base, 2 = avancée, 3 = ultime */
const impact=(te,col,lvl,alt)=>{const T=ctr(te);lvl=lvl||1;alt=alt||"#fff";
 core(T,col,60+lvl*34);shock(T,col,70+lvl*60,420+lvl*120);if(lvl>1)shock(T,alt,110+lvl*70,520+lvl*120,90);if(lvl>2)shock(T,col,260,800,200);
 rays(T,col,6+lvl*4,50+lvl*22);parts(T,[col,alt,"#fff"],6+lvl*6,40+lvl*24,5+lvl,500+lvl*150,lvl*12);
 hitFlash(te,col);nShake(te);if(lvl>=2)shakeScreen(2+lvl*2.5,260+lvl*140);if(lvl>=3)flashScreen(col,.55,420);sfxThwack();if(lvl>=2)tone(90,0,.35,"square",.12,40)};

/* --- vol d’un projectile avec traînée (rAF) --- */
const fly=(e,A,T,ms,o)=>new Promise(res=>{o=o||{};const t0=performance.now(),dx=T.x-A.x,dy=T.y-A.y,w=parseFloat(e.style.width)||0,h=parseFloat(e.style.height)||0,ease=o.ease||(t=>t*t);let last=0;
 const step=now=>{const t=(now-t0)/ms;if(t>=1||!e.isConnected){res();return}const q=ease(Math.max(0,t)),x=A.x+dx*q,y=A.y+dy*q-(o.arc||0)*Math.sin(PI*q);
  e.style.left=(x-w/2)+"px";e.style.top=(y-h/2)+"px";
  const an=Math.atan2(dy,dx)*180/PI;e.style.transform=`rotate(${o.face?an:(o.rot||0)*q}deg) scale(${lerp(1,o.sc||1,q)})`;
  if(o.trail&&now-last>(o.gap||26)){last=now;o.trail({x,y},q)}requestAnimationFrame(step)};requestAnimationFrame(step)});
const trailDot=(P,col,s,ms)=>{const e=nEl("",P.x-s/2,P.y-s/2,s,s,`border-radius:50%;background:radial-gradient(circle,#fff,${col} 55%,transparent 72%);opacity:.9`);done(e,nA(e,[{transform:"scale(1)",opacity:.9},{transform:"scale(.2)",opacity:0}],{duration:ms||360}))};

/* --- formes SVG --- */
const crystalEl=(x,y,w,h,lt,dk,mid)=>{const e=nEl("",x,y,w,h,"filter:drop-shadow(0 0 8px rgba(130,210,255,.9));transform-origin:50% 100%");const a=gid(),b=gid();lt=lt||"#f2fdff";dk=dk||"#2a7fd4";mid=mid||"#8ad4ff";
 e.innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none" width="${w}" height="${h}" style="display:block"><defs><linearGradient id="${a}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${lt}"/><stop offset="1" stop-color="${mid}"/></linearGradient><linearGradient id="${b}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${mid}"/><stop offset="1" stop-color="${dk}"/></linearGradient></defs><polygon points="50,0 6,28 18,100 50,100 50,32" fill="url(#${a})" stroke="#fff" stroke-width="1.2"/><polygon points="50,0 94,28 82,100 50,100 50,32" fill="url(#${b})" stroke="#e8fbff" stroke-width="1.2"/><polygon points="50,0 50,32 30,40 22,26" fill="#fff" opacity=".55"/><polyline points="30,40 34,92" stroke="#fff" stroke-width="2" opacity=".6" fill="none"/></svg>`;return e};
const rockEl=(x,y,s,pal)=>{pal=pal||["#b9a58c","#7a6a58","#3d3329"];const e=nEl("",x-s/2,y-s/2,s,s,"filter:drop-shadow(0 4px 6px rgba(0,0,0,.6))"),a=gid(),n=9,pts=[];
 for(let i=0;i<n;i++){const an=i/n*2*PI,r=R_(.62,1)*50;pts.push([50+Math.cos(an)*r,50+Math.sin(an)*r])}
 const P=pts.map(p=>p.join(",")).join(" "),f1=[pts[0],pts[1],pts[2],[50,50]].map(p=>p.join(",")).join(" "),f2=[pts[4],pts[5],pts[6],[50,50]].map(p=>p.join(",")).join(" ");
 e.innerHTML=`<svg viewBox="0 0 100 100" width="${s}" height="${s}" style="display:block"><defs><radialGradient id="${a}" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="${pal[0]}"/><stop offset=".55" stop-color="${pal[1]}"/><stop offset="1" stop-color="${pal[2]}"/></radialGradient></defs><polygon points="${P}" fill="url(#${a})" stroke="#2a2118" stroke-width="2.5" stroke-linejoin="round"/><polygon points="${f1}" fill="#fff" opacity=".16"/><polygon points="${f2}" fill="#000" opacity=".22"/><polyline points="${pts[7].join(",")} 50,50 ${pts[3].join(",")}" fill="none" stroke="#2a2118" stroke-width="1.6" opacity=".7"/></svg>`;return e};
const petalEl=(x,y,s,col)=>{col=col||"#e8eef8";const e=nEl("",x-s/2,y-s/2,s,s*1.6,"filter:drop-shadow(0 0 6px #cfe2ff)"),a=gid();
 e.innerHTML=`<svg viewBox="0 0 50 80" width="${s}" height="${s*1.6}" style="display:block"><defs><linearGradient id="${a}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="${col}"/><stop offset="1" stop-color="#7f8fb0"/></linearGradient></defs><path d="M25,0 C50,18 50,56 25,80 C0,56 0,18 25,0Z" fill="url(#${a})" stroke="#fff" stroke-width="1.2"/><path d="M25,6 L25,72" stroke="#7f8fb0" stroke-width="1" opacity=".7"/></svg>`;return e};
const circleSvg=(s,c1,c2)=>{let t="";for(let i=0;i<36;i++){const a=i*10*PI/180;t+=`<line x1="${Math.cos(a)*86}" y1="${Math.sin(a)*86}" x2="${Math.cos(a)*(i%3?92:98)}" y2="${Math.sin(a)*(i%3?92:98)}" stroke="${c1}" stroke-width="${i%3?1.2:2}"/>`}
 let g="";for(let i=0;i<8;i++){const a=i*45*PI/180;g+=`<rect x="${Math.cos(a)*66-4}" y="${Math.sin(a)*66-2}" width="8" height="4" fill="${c2}" transform="rotate(${i*45+90} ${Math.cos(a)*66} ${Math.sin(a)*66})"/>`}
 const tri=(r,o)=>`<polygon points="${[0,1,2].map(i=>`${Math.cos((i*120+o)*PI/180)*r},${Math.sin((i*120+o)*PI/180)*r}`).join(" ")}" fill="none" stroke="${c1}" stroke-width="1.6"/>`;
 return `<svg viewBox="-100 -100 200 200" width="${s}" height="${s}" style="display:block;overflow:visible"><circle r="97" fill="none" stroke="${c1}" stroke-width="3"/><circle r="82" fill="none" stroke="${c2}" stroke-width="1.5" stroke-dasharray="6 5"/><circle r="52" fill="none" stroke="${c1}" stroke-width="2"/>${t}${g}${tri(52,-90)}${tri(52,-30)}<circle r="14" fill="${c2}" opacity=".5"/><circle r="6" fill="#fff"/></svg>`};
const circleEl=(T,s,c1,c2,ms,spin)=>{const e=nEl("",T.x-s/2,T.y-s/2,s,s,`filter:drop-shadow(0 0 10px ${c1}) drop-shadow(0 0 22px ${c1})`);e.innerHTML=circleSvg(s,c1,c2||"#fff");
 const k=spin||1;return done(e,nA(e,[{transform:"scale(.2) rotate(0deg)",opacity:0},{transform:`scale(1) rotate(${60*k}deg)`,opacity:1,offset:.25},{transform:`scale(1) rotate(${200*k}deg)`,opacity:1,offset:.8},{transform:`scale(1.15) rotate(${260*k}deg)`,opacity:0}],{duration:ms||900,easing:"ease-out"}))};
const boltPts=(A,B,seg,amp)=>{const dx=B.x-A.x,dy=B.y-A.y,L=Math.hypot(dx,dy)||1,nx=-dy/L,ny=dx/L,p=[[A.x,A.y]];for(let i=1;i<seg;i++){const t=i/seg;p.push([A.x+dx*t+nx*R_(-amp,amp),A.y+dy*t+ny*R_(-amp,amp)])}p.push([B.x,B.y]);return p};
const boltFx=(A,B,col,w,ms,branches)=>{const e=nEl("",0,0,innerWidth,innerHeight,`filter:drop-shadow(0 0 6px ${col}) drop-shadow(0 0 14px ${col});z-index:75`);let s="";const pl=(p,sw,c,op)=>`<polyline points="${p.map(q=>q.join(",")).join(" ")}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" opacity="${op}"/>`;
 const main=boltPts(A,B,9,Math.hypot(B.x-A.x,B.y-A.y)*.07+6);s+=pl(main,w*3,col,.45)+pl(main,w,"#fff",1);
 for(let i=0;i<(branches==null?2:branches);i++){const o=main[2+i*2]||main[2],ang=R_(-1,1),L=R_(30,70),b=boltPts({x:o[0],y:o[1]},{x:o[0]+Math.cos(ang+1.2)*L,y:o[1]+Math.sin(ang+1.2)*L},4,8);s+=pl(b,w*1.8,col,.4)+pl(b,w*.6,"#fff",.9)}
 e.innerHTML=`<svg width="${innerWidth}" height="${innerHeight}" style="display:block">${s}</svg>`;
 return done(e,nA(e,[{opacity:0},{opacity:1,offset:.08},{opacity:.25,offset:.2},{opacity:1,offset:.32},{opacity:.4,offset:.55},{opacity:1,offset:.7},{opacity:0}],{duration:ms||420}))};
const slashFx=(T,ang,len,col,th,ms)=>{const L=len||160,H=th||44,a=gid(),e=nEl("",T.x-L/2,T.y-H/2,L,H,`filter:drop-shadow(0 0 8px ${col||"#fff"}) drop-shadow(0 0 16px ${col||"#fff"});transform:rotate(${ang}deg)`);
 e.innerHTML=`<svg viewBox="0 0 100 40" width="${L}" height="${H}" preserveAspectRatio="none" style="display:block"><defs><linearGradient id="${a}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${col||"#fff"}" stop-opacity="0"/><stop offset=".5" stop-color="#fff"/><stop offset="1" stop-color="${col||"#fff"}"/></linearGradient></defs><path d="M0,34 Q50,-16 100,30 Q52,10 0,34Z" fill="url(#${a})"/></svg>`;
 return done(e,nA(e,[{clipPath:"inset(0 100% 0 0)",opacity:1},{clipPath:"inset(0 0% 0 0)",opacity:1,offset:.45},{clipPath:"inset(0 0% 0 0)",opacity:0}],{duration:ms||340,easing:"ease-out"}))};
const hexShield=(T,s,c1,c2)=>{const a=gid(),b=gid();let h="";const r=13,dx=r*1.732,dy=r*1.5;for(let row=-7;row<=7;row++)for(let col=-7;col<=7;col++){const cx=col*dx+(row&1?dx/2:0),cy=row*dy;if(cx*cx+cy*cy>9000)continue;h+=`<polygon points="${[0,1,2,3,4,5].map(i=>`${(cx+Math.cos((i*60+30)*PI/180)*r).toFixed(1)},${(cy+Math.sin((i*60+30)*PI/180)*r).toFixed(1)}`).join(" ")}" fill="none" stroke="${c1||"#bff4ff"}" stroke-width="1.6" opacity=".9"/>`}
 const e=nEl("",T.x-s/2,T.y-s/2,s,s,`filter:drop-shadow(0 0 10px ${c1||"#7fe3ff"}) drop-shadow(0 0 22px ${c2||"#3aa0ff"})`);
 e.innerHTML=`<svg viewBox="-100 -100 200 200" width="${s}" height="${s}" style="display:block"><defs><radialGradient id="${a}"><stop offset=".55" stop-color="${c2||"#3aa0ff"}" stop-opacity=".05"/><stop offset="1" stop-color="${c1||"#7fe3ff"}" stop-opacity=".5"/></radialGradient><clipPath id="${b}"><circle r="96"/></clipPath></defs><circle r="96" fill="url(#${a})"/><g clip-path="url(#${b})">${h}</g><circle r="96" fill="none" stroke="#fff" stroke-width="3"/></svg>`;
 return done(e,nA(e,[{transform:"scale(.4)",opacity:0},{transform:"scale(1)",opacity:1,offset:.22},{transform:"scale(1.03)",opacity:1,offset:.78},{transform:"scale(1.18)",opacity:0}],{duration:900,easing:"ease-out"}))};
const waterOrb=(x,y,s)=>{const e=nEl("",x-s/2,y-s/2,s,s,`border-radius:50% 48% 52% 50%/50% 52% 48% 50%;background:radial-gradient(circle at 30% 26%,rgba(255,255,255,.95) 0 5%,rgba(200,240,255,.85) 9%,#5cbcff 34%,#1e76e6 64%,#0a3fa8 100%);box-shadow:inset -${s*.1}px -${s*.12}px ${s*.22}px rgba(0,25,110,.6),inset ${s*.08}px ${s*.1}px ${s*.16}px rgba(255,255,255,.5),0 0 ${s*.5}px ${s*.12}px rgba(60,160,255,.7)`);
 e.innerHTML=`<i style="position:absolute;left:18%;top:12%;width:34%;height:20%;border-radius:50%;background:rgba(255,255,255,.8);transform:rotate(-30deg);filter:blur(1px)"></i><i style="position:absolute;right:20%;bottom:16%;width:20%;height:11%;border-radius:50%;background:rgba(190,235,255,.55);filter:blur(2px)"></i>`;
 e.animate([{borderRadius:"50% 48% 52% 50%/50% 52% 48% 50%"},{borderRadius:"44% 56% 47% 53%/55% 45% 55% 45%"},{borderRadius:"50% 48% 52% 50%/50% 52% 48% 50%"}],{duration:480,iterations:Infinity});return e};
const drop=(P,s,ang)=>{const e=nEl("",P.x-s/2,P.y-s/2,s,s*1.3,`border-radius:50% 50% 50% 50%/62% 62% 38% 38%;background:radial-gradient(circle at 35% 30%,#fff,#8ad4ff 45%,#2a7fe0);box-shadow:0 0 ${s}px rgba(80,170,255,.8);transform:rotate(${ang||0}deg)`);return e};
const splash=(T,k)=>{k=k||1;for(let i=0;i<3;i++){const s=(70+i*46)*k,e=nEl("",T.x-s/2,T.y-s*.18+8*k,s,s*.36,`border-radius:50%;border:${Math.max(2,3*k)}px solid rgba(190,235,255,${.9-i*.2});box-shadow:0 0 ${10*k}px #4aa8ff,inset 0 0 ${8*k}px #4aa8ff`);done(e,nA(e,[{transform:"scale(.2)",opacity:1},{transform:"scale(1)",opacity:0}],{duration:620+i*120,delay:i*90,fill:"both",easing:"ease-out"}))}
 for(let i=0;i<10+6*k;i++){const an=-PI/2+R_(-1.1,1.1),sp=R_(.5,1)*(70+40*k),s=R_(5,11)*Math.sqrt(k),e=drop(T,s,an*180/PI+90);
  done(e,nA(e,[{transform:`translate(0,0) rotate(${an*180/PI+90}deg)`,opacity:1},{transform:`translate(${Math.cos(an)*sp}px,${Math.sin(an)*sp*1.3}px) rotate(${an*180/PI+90}deg)`,opacity:1,offset:.5},{transform:`translate(${Math.cos(an)*sp*1.3}px,${Math.sin(an)*sp*.4+50*k}px) rotate(${an*180/PI+180}deg)`,opacity:0}],{duration:R_(520,860),easing:"ease-out"}))}
 const c=nEl("",T.x-30*k,T.y-90*k,60*k,110*k,`background:linear-gradient(to top,rgba(255,255,255,.85),rgba(120,200,255,.55) 45%,transparent);border-radius:50% 50% 8% 8%;filter:blur(2px);transform-origin:50% 100%`);done(c,nA(c,[{transform:"scaleY(0) scaleX(.6)",opacity:1},{transform:"scaleY(1) scaleX(1)",opacity:.9,offset:.35},{transform:"scaleY(.9) scaleX(1.4)",opacity:0}],{duration:620,easing:"ease-out"}));
 dust(T,"rgba(200,235,255,.9)",5+3*k,40*k,700)};
const flameEl=(x,y,s,dark)=>{const e=nEl("",x-s/2,y-s,s,s*1.3,`border-radius:50% 50% 45% 45%/70% 70% 30% 30%;filter:blur(${Math.max(1,s/18)}px);background:radial-gradient(ellipse at 50% 85%,${dark?"#ffb07a 0,#e0201a 28%,#6a0010 55%,#000 80%":"#fff6b0 0,#ffb02e 28%,#ff4a1a 55%,#7a1000 80%"},transparent 82%);mix-blend-mode:normal`);return e};

/* --- panneaux GIF fournis --- */
const gif=async(name,ms,w,h,x,y)=>{w=w||360;h=h||Math.round(w*.565);x=x==null?innerWidth/2-w/2:x;y=y==null?Math.max(8,innerHeight*.1):y;
 const e=nEl("",x,y,w,h,"opacity:0;border-radius:12px;overflow:hidden;background:#000;box-shadow:0 0 40px #000c,0 0 0 2px rgba(255,255,255,.35)");const im=new Image();im.onerror=()=>{e.style.display="none"};im.src=FX+name;if(im.style)im.style.cssText="display:block;width:100%;height:100%;object-fit:cover";e.appendChild(im);
 await nA(e,[{opacity:0,transform:"scale(.9)"},{opacity:1,transform:"scale(1)",offset:.12},{opacity:1,offset:.88},{opacity:0}],{duration:ms});e.remove()};
const grow=(e,ms,from,ease)=>e.animate([{transform:`scale(${from||.1})`},{transform:"scale(1)"}],{duration:ms,easing:ease||"ease-out"}).finished.catch(()=>{});
const beamBar=(A,T,w,c1,c2,ms,glow)=>{const{e,g}=nLine("",A,T,w);e.style.background=`linear-gradient(180deg,transparent,${c2} 22%,${c1} 50%,${c2} 78%,transparent)`;e.style.boxShadow=`0 0 ${w*1.2}px ${w*.4}px ${glow||c2}`;e.style.borderRadius=w+"px";
 return done(e,nA(e,[{transform:`rotate(${g}deg) scaleX(0) scaleY(.4)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1) scaleY(1)`,opacity:1,offset:.28},{transform:`rotate(${g}deg) scaleX(1) scaleY(1.25)`,opacity:1,offset:.6},{transform:`rotate(${g}deg) scaleX(1) scaleY(.2)`,opacity:0}],{duration:ms||520,easing:"ease-out"}))};
const ghostOf=a=>{const c=a.cloneNode(true),r=a.getBoundingClientRect();c.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;pointer-events:none;z-index:68;opacity:0`;document.body.appendChild(c);return c};
const star=(P,s,col)=>{const e=nEl("",P.x-s/2,P.y-s/2,s,s,`filter:drop-shadow(0 0 ${s/3}px ${col})`);e.innerHTML=`<svg viewBox="0 0 10 10" width="${s}" height="${s}" style="display:block"><polygon points="5,0 6.2,3.8 10,5 6.2,6.2 5,10 3.8,6.2 0,5 3.8,3.8" fill="${col}"/><circle cx="5" cy="5" r="1.4" fill="#fff"/></svg>`;return e};
const icon=(kind,col,s)=>{const f={plus:`<rect x="4" y="0" width="2.2" height="10" rx="1" fill="${col}"/><rect x="0" y="4" width="10" height="2.2" rx="1" fill="${col}"/>`,chev:`<polyline points="1,7 5,3 9,7" stroke="${col}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/><polyline points="1,10 5,6 9,10" stroke="${col}" stroke-width="2" opacity=".6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  star:`<polygon points="5,0 6.2,3.8 10,5 6.2,6.2 5,10 3.8,6.2 0,5 3.8,3.8" fill="${col}"/>`,z:`<text x="1" y="9" font-size="10" font-weight="900" font-family="system-ui,sans-serif" fill="${col}">Z</text>`}[kind];return`<svg viewBox="0 0 10 10" width="${s}" height="${s}" style="display:block">${f}</svg>`};
const rise=(T,kind,col,n,h,sz)=>{for(let i=0;i<n;i++){const s=R_(.7,1)*sz,e=nEl("",T.x+R_(-26,26)-s/2,T.y+R_(-4,20),s,s,`filter:drop-shadow(0 0 5px ${col});opacity:0`);e.innerHTML=icon(kind,col,s);
 done(e,nA(e,[{transform:"translateY(0) scale(.5)",opacity:0},{opacity:1,offset:.25},{transform:`translateY(${-h*R_(.7,1.2)}px) scale(1) rotate(${R_(-25,25)}deg)`,opacity:0}],{duration:R_(800,1200),delay:i*70,fill:"both",easing:"ease-out"}))}};
const column=(T,col,w,h,ms)=>{const e=nEl("",T.x-w/2,T.y-h+30,w,h,`background:linear-gradient(to top,${col},transparent);filter:blur(3px);border-radius:${w}px ${w}px 0 0;opacity:0;transform-origin:50% 100%`);done(e,nA(e,[{transform:"scaleY(0)",opacity:0},{transform:"scaleY(1)",opacity:.85,offset:.3},{transform:"scaleY(1.05) scaleX(.6)",opacity:0}],{duration:ms||800,easing:"ease-out"}))};
const auraFx=(kind,col,lvl)=>async(u,v)=>{const{a,ts}=SUP(u,v);if(!a)return;const L=ts.length?ts:[a];tone(660,0,.5,"sine",.1,1100);
 L.forEach((te,i)=>{const T=ctr(te);column(T,col,60,120,900);shock(T,col,110,800,i*60);rise(T,kind,col,8,70,16);nGlow(te,col,700)});await sl(850)};
const melee=(col,lvl,o)=>async(u,v)=>{o=o||{};const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);sfxSwing();nDash(a,A,T,o.k||.8,o.dm||380);await sl((o.dm||380)*.55);const n=o.n||1;
 for(let i=0;i<n;i++){slashFx(T,o.ang!=null?o.ang+i*(o.step||0):R_(-35,-10),o.len||170,col,o.th||46);if(i<n-1){hitFlash(ts[0],col);rays(T,col,6,40);await sl(110)}}
 impact(ts[0],col,lvl,o.alt);await sl(320)};
const punch=(col,lvl)=>async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);sfxSwing();nDash(a,A,T,.82,360);await sl(210);
 const s=star(T,70+lvl*30,col);nA(s,[{transform:"scale(.2) rotate(0)",opacity:1},{transform:"scale(1.2) rotate(45deg)",opacity:1,offset:.4},{transform:"scale(1.5) rotate(60deg)",opacity:0}],{duration:360}).then(()=>s.remove());impact(ts[0],col,lvl);await sl(320)};
const SVGW='<path d="M0,64 C14,24 56,-6 100,6 C86,16 80,24 78,32 C88,30 97,32 106,38 C90,44 84,50 82,58 C92,58 100,62 108,70 C90,74 82,82 78,90 C60,82 28,82 0,64Z"';
const wingEl=(x,y,s,flip)=>{const a=gid(),e=nEl("",x,y,s,s*.9,`transform-origin:${flip?"100%":"0%"} 60%;filter:drop-shadow(0 0 8px #7a3cff) drop-shadow(0 0 16px #2a0a5a)`);
 e.innerHTML=`<svg viewBox="0 0 110 100" width="${s}" height="${s*.9}" style="display:block;transform:scaleX(${flip?-1:1})"><defs><linearGradient id="${a}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a2a8a"/><stop offset=".6" stop-color="#15082c"/><stop offset="1" stop-color="#05020c"/></linearGradient></defs>${SVGW} fill="url(#${a})" stroke="#b78cff" stroke-width="1.6"/><path d="M4,62 C30,40 60,22 98,10" stroke="#b78cff" stroke-width="1" fill="none" opacity=".6"/></svg>`;return e};
const feather=(P,col)=>{const e=nEl("",P.x-5,P.y-12,10,24,`border-radius:50% 50% 50% 50%/80% 80% 20% 20%;background:linear-gradient(90deg,#150a2e,${col||"#6a3cc0"});box-shadow:0 0 6px ${col||"#6a3cc0"}`);
 done(e,nA(e,[{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${R_(-60,60)}px,${R_(40,110)}px) rotate(${R_(-200,200)}deg)`,opacity:0}],{duration:R_(900,1400),easing:"ease-in-out"}))};

Object.assign(NV,{
 /* ---------- mêlée ---------- */
 frhit:melee("#fff",1),frdagger:melee("#cfd6ff",1,{n:2,ang:-30,step:40,len:150}),frslash:melee("#e8f0ff",1,{dm:520,len:190}),
 frexec:melee("#ff4a4a",3,{len:300,th:80,n:3,ang:-40,step:40,alt:"#ffd0d0",dm:420}),
 frfist:punch("#ffd9a0",1),
 frdouble:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]),g=ghostOf(a);sfxSwing();g.style.left=(T.x+70-g.offsetWidth/2)+"px";g.style.top=(T.y+10-g.offsetHeight/2)+"px";
  await nA(g,[{opacity:0,transform:"scale(.5)",filter:"brightness(2) hue-rotate(40deg)"},{opacity:.85,transform:"scale(1)",filter:"hue-rotate(40deg)"}],{duration:300});circleEl({x:T.x+70,y:T.y+10},90,"#c58cff","#fff",700);
  nDash(g,{x:T.x+70,y:T.y+10},T,.75,300);await sl(180);slashFx(T,-20,190,"#e8c8ff",50);impact(ts[0],"#c58cff",2);await nA(g,[{opacity:.85},{opacity:0}],{duration:300});g.remove();await sl(150)},
 frflurry:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);sfxSwing();a.animate([{transform:"none"},{transform:`translate(${(T.x-A.x)*.6}px,${(T.y-A.y)*.6-70}px) scale(1.1)`,offset:.4},{transform:`translate(${(T.x-A.x)*.7}px,${(T.y-A.y)*.7}px)`,offset:.8},{transform:"none"}],{duration:1000});await sl(380);
  for(let i=0;i<3;i++){slashFx(T,-50+i*45,150,"#ffd9a0",40,220);impact(ts[0],"#ffd9a0",i==2?2:1);await sl(170)}await sl(250)},
 frvanish:async(u)=>{const a=uEl(u);if(!a)return;const A=ctr(a);tone(900,0,.25,"sine",.1,300);
  for(let i=0;i<5;i++){const g=ghostOf(a);g.style.filter="hue-rotate(160deg) brightness(1.6)";nA(g,[{opacity:.7,transform:`translateX(${i*-14}px)`},{opacity:0,transform:`translateX(${i*-30}px)`}],{duration:520,delay:i*50,fill:"both"}).then(()=>g.remove())}
  for(let i=0;i<8;i++){const e=nEl("",A.x-90,A.y+R_(-30,30),R_(60,120),2,"background:linear-gradient(90deg,transparent,#bfe6ff);border-radius:2px");done(e,nA(e,[{transform:"translateX(60px)",opacity:.9},{transform:"translateX(-60px)",opacity:0}],{duration:420,delay:i*40,fill:"both"}))}
  a.animate([{opacity:1,filter:"none"},{opacity:0,filter:"blur(6px) brightness(2)",offset:.28},{opacity:0,offset:.7},{opacity:1,filter:"brightness(2)",offset:.82},{opacity:1,filter:"none"}],{duration:1000});await sl(700);shock(A,"#9fd8ff",120,500);core(A,"#9fd8ff",90);await sl(320)},
 frblitz:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]),B2={x:T.x,y:T.y-64};sfxSwing();
  a.animate([{opacity:1},{opacity:0,filter:"brightness(3)",offset:.12},{opacity:0,offset:.85},{opacity:1,filter:"brightness(2)",offset:.92},{opacity:1,filter:"none"}],{duration:1500});
  shock(A,"#bfe6ff",120,400);for(let i=0;i<7;i++){const g=ghostOf(a),q=i/6;g.style.left=(lerp(A.x,B2.x,q)-g.offsetWidth/2)+"px";g.style.top=(lerp(A.y,B2.y,q)-g.offsetHeight/2)+"px";g.style.filter="hue-rotate(160deg) brightness(1.8)";nA(g,[{opacity:0},{opacity:.7,offset:.3},{opacity:0}],{duration:420,delay:i*45,fill:"both"}).then(()=>g.remove())}
  await sl(520);const g2=ghostOf(a);g2.style.left=(B2.x-g2.offsetWidth/2)+"px";g2.style.top=(B2.y-g2.offsetHeight/2)+"px";g2.style.filter="brightness(1.6)";core(B2,"#bfe6ff",100);
  nA(g2,[{opacity:0,transform:"scale(.6)"},{opacity:1,transform:"scale(1)",offset:.25},{opacity:1,offset:.7},{opacity:0}],{duration:600,fill:"both"}).then(()=>g2.remove());await sl(220);
  slashFx(T,-30,260,"#bfe6ff",70);await sl(90);slashFx(T,28,240,"#fff",60);impact(ts[0],"#9fd8ff",3,"#fff");await sl(650)},
 /* ---------- projectiles ---------- */
 frrock:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;sfxSwing();const T=ctr(ts[0]),r=rockEl(A.x,A.y,34);r.style.zIndex=72;
  await fly(r,A,T,520,{arc:50,rot:540,ease:t=>t*t,trail:(P)=>dust(P,"rgba(170,150,125,.8)",1,16,420),gap:40});r.remove();dust(T,"rgba(150,130,105,.9)",9,46,800);impact(ts[0],"#a8896a",1,"#d8c09a");
  for(let i=0;i<5;i++){const s=rockEl(T.x,T.y,R_(8,14));done(s,nA(s,[{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${R_(-60,60)}px,${R_(-70,10)}px) rotate(${R_(-300,300)}deg)`,opacity:1,offset:.5},{transform:`translate(${R_(-80,80)}px,${R_(20,60)}px)`,opacity:0}],{duration:650,easing:"ease-out"}))}await sl(300)},
 frpetal:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;sfxSwing();const T=ctr(ts[0]);
  await Promise.all([0,1,2,3].map(async i=>{await sl(i*85);const p=petalEl(A.x,A.y,16,"#e6ecf8");p.style.zIndex=72;await fly(p,A,{x:T.x+R_(-14,14),y:T.y+R_(-10,10)},430,{arc:R_(-70,70),face:1,ease:t=>t,trail:P=>trailDot(P,"#cfe2ff",10,300),gap:22});p.remove();rays(T,"#e8f2ff",5,34,300);parts(T,["#fff","#cfe2ff"],5,34,5,420)}));
  impact(ts[0],"#cfe2ff",1,"#fff");await sl(250)},
 frwater:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;sfxSwing();const T=ctr(ts[0]),o=waterOrb(A.x,A.y,26);o.style.zIndex=72;await grow(o,160,.3);
  await fly(o,A,T,420,{arc:30,ease:t=>t*t,trail:P=>{const d=drop(P,R_(5,9),0);done(d,nA(d,[{opacity:.9,transform:"scale(1)"},{opacity:0,transform:"scale(.3)"}],{duration:380}))},gap:24});o.remove();splash(T,.8);impact(ts[0],"#4aa8ff",1,"#bfe6ff");await sl(250)},
 frmproj:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;sfxSwing();const T=ctr(ts[0]),o=nEl("",A.x-14,A.y-14,28,28,"border-radius:50%;background:radial-gradient(circle,#fff 0,#e8c8ff 28%,#a64bff 60%,transparent 74%);box-shadow:0 0 18px 6px #a64bff;z-index:72");
  await grow(o,150,.2);await fly(o,A,T,400,{ease:t=>t*t,trail:P=>trailDot(P,"#c58cff",16,320),gap:20});o.remove();impact(ts[0],"#c58cff",1,"#fff");await sl(250)},
 fricespike:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;sfxSwing();const T=ctr(ts[0]);shock(A,"#bfeaff",70,400);
  await Promise.all([-1,0,1].map(async i=>{await sl((i+1)*95);const c=crystalEl(A.x-9,A.y-26,18,52);c.style.zIndex=72;const an=Math.atan2(T.y-A.y,T.x-A.x)*180/PI+90;c.style.transform=`rotate(${an}deg)`;
   const T2={x:T.x+i*20,y:T.y+R_(-8,8)};
   await fly(c,A,T2,360,{ease:t=>t*t,trail:P=>trailDot(P,"#cfeeff",9,300),gap:22,rot:0});c.remove();
   for(let k=0;k<5;k++){const s=crystalEl(T2.x-5,T2.y-8,10,18);done(s,nA(s,[{transform:`translate(0,0) rotate(${R_(0,360)}deg)`,opacity:1},{transform:`translate(${R_(-50,50)}px,${R_(-50,30)}px) rotate(${R_(-200,200)}deg)`,opacity:0}],{duration:600,easing:"ease-out"}))}
   core(T2,"#bfeaff",60)}));
  impact(ts[0],"#8ad4ff",1,"#fff");await sl(250)},
 frbullets:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;sfxSwing();core(A,"#d8c09a",60);
  await Promise.all(ts.map(async(te,i)=>{const T=ctr(te);for(let j=0;j<7;j++){await sl(i*40+(j?55:0));const s=rockEl(A.x,A.y,15);s.style.zIndex=72;core(A,"#ffe0a0",26,180);
    fly(s,A,{x:T.x+R_(-16,16),y:T.y+R_(-12,12)},230,{ease:t=>t,face:1,trail:P=>trailDot(P,"#d8c09a",7,200),gap:20}).then(()=>{s.remove();dust(ctr(te),"rgba(170,150,125,.9)",2,24,420);parts(ctr(te),["#d8c09a","#fff"],3,24,4,350);hitFlash(te,"#d8c09a");nShake(te);tone(180+j*20,0,.08,"square",.08,90)})}}));
  await sl(480);ts.forEach(te=>impact(te,"#a8896a",1,"#d8c09a"));await sl(300)},
 frwblade:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;sfxSwing();const T=ctr(ts[0]),id=gid(),e=nEl("",A.x-40,A.y-22,80,44,"filter:drop-shadow(0 0 8px #4aa8ff) drop-shadow(0 0 16px #1e76e6);z-index:72");
  e.innerHTML=`<svg viewBox="0 0 100 40" width="80" height="44" preserveAspectRatio="none" style="display:block"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1e76e6" stop-opacity="0"/><stop offset=".5" stop-color="#bfe6ff"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><path d="M0,36 Q50,-18 100,22 Q54,8 0,36Z" fill="url(#${id})"/></svg>`;
  await fly(e,A,T,400,{ease:t=>t*t,face:1,trail:P=>{const d=drop(P,R_(6,10),0);done(d,nA(d,[{opacity:.9},{opacity:0,transform:"translateY(14px)"}],{duration:400}))},gap:20});e.remove();slashFx(T,-25,230,"#9fd8ff",60);splash(T,1.1);impact(ts[0],"#4aa8ff",2,"#bfe6ff");await sl(300)},
 frflood:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);
  /* gouttes aspirées autour de Kanne */
  for(let i=0;i<26;i++){const an=R_(0,2*PI),r=R_(80,130),P0={x:A.x+Math.cos(an)*r,y:A.y+Math.sin(an)*r*.8},d=drop(P0,R_(5,10),an*57);d.style.zIndex=71;
   done(d,nA(d,[{transform:`translate(0,0) rotate(${an*57}deg)`,opacity:0},{opacity:1,offset:.2},{transform:`translate(${A.x-P0.x}px,${A.y-P0.y}px) rotate(${an*57+240}deg) scale(.4)`,opacity:.9}],{duration:520,delay:i*22,fill:"both",easing:"ease-in"}))}
  circleEl(A,110,"#4aa8ff","#bfe6ff",1300);tone(220,0,.6,"sine",.1,500);await sl(300);
  const o1=waterOrb(A.x,A.y,34);o1.style.zIndex=72;await grow(o1,300,.1,"ease-out");
  await fly(o1,A,T,380,{arc:36,ease:t=>t*t,trail:P=>{const d=drop(P,R_(6,11),0);done(d,nA(d,[{opacity:.9},{opacity:0,transform:"translateY(16px)"}],{duration:400}))},gap:20});o1.remove();splash(T,1);impact(ts[0],"#4aa8ff",2,"#bfe6ff");await sl(380);
  /* seconde boule : 3 fois plus grosse */
  const o2=waterOrb(A.x,A.y,104);o2.style.zIndex=72;shock(A,"#7fd0ff",170,700);shakeScreen(3,500);tone(150,0,.8,"sine",.14,420);
  for(let i=0;i<3;i++)shock({x:A.x,y:A.y},"#bfe6ff",110+i*50,700,i*140);
  await o2.animate([{transform:"scale(.1)"},{transform:"scale(1.12)",offset:.7},{transform:"scale(1)"}],{duration:720,easing:"ease-out"}).finished.catch(()=>{});
  await fly(o2,A,T,520,{arc:50,ease:t=>t*t,trail:P=>{const d=drop(P,R_(10,20),0);done(d,nA(d,[{opacity:.9},{opacity:0,transform:"translateY(24px) scale(.4)"}],{duration:520}));if(Math.random()<.5)trailDot(P,"#7fd0ff",44,420)},gap:18});o2.remove();
  splash(T,3);column(T,"rgba(150,215,255,.95)",120,260,1000);flashScreen("#7fd0ff",.6,520);shakeScreen(16,800);
  const wv=nEl("",T.x-innerWidth*.45,T.y-26,innerWidth*.9,56,"border-radius:50%;background:linear-gradient(90deg,transparent,rgba(120,200,255,.9),rgba(255,255,255,.95) 50%,rgba(120,200,255,.9),transparent);filter:blur(2px)");done(wv,nA(wv,[{transform:"scaleX(.1)",opacity:1},{transform:"scaleX(1)",opacity:.8,offset:.5},{transform:"scaleX(1.1) translateY(10px)",opacity:0}],{duration:760,easing:"ease-out"}));
  impact(ts[0],"#2a8cff",3,"#bfe6ff");await sl(700)},
 friceP:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;tone(500,0,.6,"triangle",.1,1200);shock(A,"#bfeaff",160,800);
  const pw=54,ph=170,p=crystalEl(A.x-pw/2,A.y-ph+26,pw,ph);p.style.zIndex=72;nA(p,[{transform:"scaleY(0)"},{transform:"scaleY(1.06)",offset:.7},{transform:"scaleY(1)"}],{duration:480,easing:"cubic-bezier(.2,1.2,.4,1)"});
  for(let i=0;i<14;i++){const sx=A.x+R_(-70,70),c=crystalEl(sx-9,A.y-R_(30,60)+14,R_(14,24),R_(36,64));c.style.zIndex=71;nA(c,[{transform:"scaleY(0)"},{transform:"scaleY(1)"}],{duration:320,delay:i*28,fill:"both",easing:"cubic-bezier(.2,1.3,.4,1)"});done(c,nA(c,[{opacity:1},{opacity:1,offset:.7},{opacity:0}],{duration:1500,delay:0,fill:"both"}))}
  rise(A,"star","#e8fbff",10,90,14);await sl(560);nGlow(a,"#bfeaff",500);flashScreen("#bfeaff",.35,300);await sl(260);
  await Promise.all(ts.map(async(te,ti)=>{const T=ctr(te);await sl(ti*140);const n=8;
   for(let i=1;i<=n;i++){const q=i/n,x=lerp(A.x,T.x,q),y=lerp(A.y,T.y,q),w=R_(22,34)*(0.7+q),h=R_(50,90)*(.7+q*.6),c=crystalEl(x-w/2+R_(-14,14),y-h+24,w,h);c.style.zIndex=71;
    nA(c,[{transform:"scaleY(0)"},{transform:"scaleY(1)"}],{duration:230,delay:i*55,fill:"both",easing:"cubic-bezier(.2,1.3,.4,1)"});done(c,nA(c,[{opacity:1},{opacity:1,offset:.75},{opacity:0}],{duration:1200,fill:"both"}));sfxThwack()}
   await sl(n*55);for(let i=0;i<7;i++){const w=R_(34,56),h=R_(90,150),c=crystalEl(T.x-w/2+R_(-44,44),T.y-h+34+R_(-14,18),w,h);c.style.zIndex=73;nA(c,[{transform:"scaleY(0)"},{transform:"scaleY(1)"}],{duration:260,delay:i*30,fill:"both",easing:"cubic-bezier(.2,1.4,.4,1)"});
    done(c,nA(c,[{opacity:1,transform:"scale(1)"},{opacity:1,offset:.6},{opacity:0,transform:"scale(1.1)"}],{duration:1100,fill:"both"}))}
   await sl(240);const fr=nEl("",T.x-60,T.y-60,120,120,"border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.95),rgba(160,220,255,.6) 45%,transparent 72%)");done(fr,nA(fr,[{transform:"scale(.2)",opacity:1},{transform:"scale(1.6)",opacity:0}],{duration:600}));
   impact(te,"#8ad4ff",3,"#fff");for(let i=0;i<10;i++){const s=crystalEl(T.x-6,T.y-10,12,22);done(s,nA(s,[{transform:`translate(0,0) rotate(0)`,opacity:1},{transform:`translate(${R_(-110,110)}px,${R_(-110,40)}px) rotate(${R_(-400,400)}deg)`,opacity:0}],{duration:900,easing:"ease-out"}))}
   for(let i=0;i<12;i++){const sn=nEl("",T.x+R_(-70,70),T.y-90+R_(-20,20),6,6,"border-radius:50%;background:#fff;box-shadow:0 0 6px #bfeaff");done(sn,nA(sn,[{transform:"translateY(0)",opacity:1},{transform:`translateY(${R_(90,150)}px)`,opacity:0}],{duration:R_(900,1500),delay:i*40,fill:"both"}))}}));
  for(let i=0;i<10;i++){const sh=crystalEl(A.x-6,A.y-60,12,24);done(sh,nA(sh,[{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${R_(-90,90)}px,${R_(-120,20)}px) rotate(${R_(-300,300)}deg)`,opacity:0}],{duration:800,easing:"ease-out"}))}
  nA(p,[{opacity:1,transform:"scaleY(1)"},{opacity:0,transform:"scaleY(1.1) scaleX(1.3)"}],{duration:300}).then(()=>p.remove());shock(A,"#bfeaff",170,600);await sl(700)},
 /* ---------- Richter / Ehre / Edel ---------- */
 frwall:async(u)=>{const a=uEl(u);if(!a)return;const A=ctr(a),E=FOE(u).map(uEl).filter(Boolean),y=E.length?(A.y+ctr(E[0]).y)/2:A.y-120,w=innerWidth*.9,h=130,id=gid();tone(110,0,.7,"square",.14,60);shakeScreen(7,700);
  const e=nEl("",innerWidth*.05,y-h*.55,w,h,"filter:drop-shadow(0 8px 10px #000a);transform-origin:50% 100%;z-index:72");
  let br="";for(let r=0;r<5;r++)for(let c=0;c<16;c++){const ox=(r&1)?-.5:0,x=(c+ox)*w/15,ww=w/15-3,hh=h/5.4,sh=R_(0,40)|0;br+=`<rect x="${x}" y="${r*h/5.2+8}" width="${ww}" height="${hh}" rx="3" fill="rgb(${110+sh},${95+sh},${78+sh})" stroke="#2a2118" stroke-width="2"/>`}
  let top="M0,"+h;for(let i=0;i<=16;i++)top+=` L${i*w/16},${R_(0,16)}`;top+=` L${w},${h} Z`;
  e.innerHTML=`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" style="display:block"><defs><clipPath id="${id}"><path d="${top}"/></clipPath></defs><g clip-path="url(#${id})">${br}<rect width="${w}" height="${h}" fill="url(#${id}g)" opacity="0"/></g></svg>`;
  for(let i=0;i<8;i++)dust({x:R_(innerWidth*.1,innerWidth*.9),y:y+h*.4},"rgba(160,140,115,.9)",2,50,900);
  await nA(e,[{transform:"scaleY(0)",opacity:1},{transform:"scaleY(1.08)",opacity:1,offset:.35},{transform:"scaleY(1)",opacity:1,offset:.45},{transform:"scaleY(1)",opacity:1,offset:.85},{transform:"translateY(30px) scaleY(.9)",opacity:0}],{duration:1500,easing:"ease-out"});e.remove();
  const L=live(ALLY(u));L.forEach(x=>{const te=uEl(x);if(te){const T=ctr(te);shock(T,"#7fe3ff",100,700);rise(T,"star","#bff4ff",5,50,12)}});await sl(300)},
 frcage:async(u,v)=>{const{a,ts}=TGT(u,v);if(!ts.length)return;await Promise.all(ts.map(async te=>{const T=ctr(te);tone(140,0,.5,"square",.1,60);dust({x:T.x,y:T.y+30},"rgba(150,130,105,.9)",5,50,700);
  const n=9;for(let i=0;i<n;i++){const an=i/n*2*PI,rx=Math.cos(an)*44,ry=Math.sin(an)*20,h=R_(70,110),s=nEl("",T.x+rx-11,T.y+ry+24-h,22,h,"transform-origin:50% 100%;z-index:"+(ry>0?73:71)+";filter:drop-shadow(0 3px 4px #0008)");
   s.innerHTML=`<svg viewBox="0 0 22 100" preserveAspectRatio="none" width="22" height="${h}" style="display:block"><polygon points="11,0 22,100 0,100" fill="#8a7a66" stroke="#2a2118" stroke-width="2"/><polygon points="11,0 22,100 11,100" fill="#000" opacity=".25"/><polygon points="11,0 0,100 6,100" fill="#fff" opacity=".18"/></svg>`;
   done(s,nA(s,[{transform:`scaleY(0) rotate(${R_(-10,10)}deg)`},{transform:"scaleY(1.05)",offset:.2},{transform:"scaleY(1)",offset:.3},{transform:"scaleY(1)",offset:.8},{transform:"translateY(40px) scaleY(.5)",opacity:0}],{duration:1200,delay:i*40,fill:"both",easing:"ease-out"}))}
  await sl(440);impact(te,"#a8896a",2,"#d8c09a");parts(T,["#8a7a66","#b9a58c"],10,60,8,800,30,"30%")}));await sl(650)},
 frgiant:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);circleEl(A,120,"#d8b070","#fff3c0",1200);
  for(let i=0;i<24;i++){const an=R_(0,2*PI),r=R_(90,140),P0={x:A.x+Math.cos(an)*r,y:A.y-60+Math.sin(an)*r*.7},s=rockEl(P0.x,P0.y,R_(6,12));done(s,nA(s,[{opacity:0},{opacity:1,offset:.2},{transform:`translate(${A.x-P0.x}px,${A.y-60-P0.y}px) scale(.3)`,opacity:.9}],{duration:520,delay:i*24,fill:"both",easing:"ease-in"}))}
  const big=rockEl(A.x,A.y-60,26);big.style.zIndex=72;tone(120,0,.8,"sawtooth",.1,300);await big.animate([{transform:"scale(.3)"},{transform:"scale(3.4)"}],{duration:760,easing:"cubic-bezier(.2,1,.4,1)"}).finished.catch(()=>{});big.style.transform="scale(3.4)";
  await sl(120);sfxSwing();await fly(big,{x:A.x,y:A.y-60},T,430,{ease:t=>t*t,rot:260,sc:1.15,trail:P=>{dust(P,"rgba(170,150,125,.85)",1,40,500);trailDot(P,"#ffd9a0",34,300)},gap:22});big.remove();
  dust(T,"rgba(150,130,105,.9)",14,80,1000);impact(ts[0],"#c9a070",3,"#fff3c0");for(let i=0;i<8;i++){const s=rockEl(T.x,T.y,R_(12,26));done(s,nA(s,[{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${R_(-110,110)}px,${R_(-130,0)}px) rotate(${R_(-400,400)}deg)`,opacity:1,offset:.5},{transform:`translate(${R_(-140,140)}px,${R_(40,90)}px)`,opacity:0}],{duration:900,easing:"ease-out"}))}
  await sl(450);hexShield(A,150,"#bff4ff","#3aa0ff");tone(700,0,.5,"sine",.1,1200);await sl(700)},
 frtelek:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!ts.length)return;const R2=[];for(let i=0;i<6;i++){const s=rockEl(A.x+R_(-50,50),A.y+R_(-20,20),R_(14,22));s.style.zIndex=72;s.style.filter="drop-shadow(0 0 8px #c58cff) drop-shadow(0 0 14px #a64bff)";R2.push(s);nA(s,[{transform:"translateY(14px) scale(.5)",opacity:0},{transform:"translateY(-24px) scale(1)",opacity:1}],{duration:420,delay:i*40,fill:"both"})}
  circleEl(A,90,"#c58cff","#fff",900);tone(400,0,.5,"sine",.08,200);await sl(560);
  await Promise.all(R2.map(async(s,i)=>{const te=ts[i%ts.length],T=ctr(te),P=ctr(s);s.getAnimations().forEach(x=>x.cancel());await fly(s,{x:P.x,y:P.y-24},T,340,{ease:t=>t*t,rot:540,trail:Q=>trailDot(Q,"#c58cff",10,260),gap:24});s.remove();parts(T,["#c58cff","#fff"],4,30,5,400);hitFlash(te,"#c58cff");nShake(te);sfxThwack()}));
  ts.forEach(te=>impact(te,"#c58cff",1,"#fff"));await sl(300)},
 frhypno:async(u,v)=>{const{ts}=TGT(u,v);if(!ts.length)return;const T=ctr(ts[0]),id=gid();nGlow(ts[0],"#ff7ad9",1100);tone(400,0,.9,"sine",.08,200);
  const sp=nEl("",T.x-70,T.y-70,140,140,"opacity:0");let d="M0,0";for(let i=1;i<=120;i++){const an=i*.32,r=i*.55;d+=` L${(Math.cos(an)*r).toFixed(1)},${(Math.sin(an)*r).toFixed(1)}`}
  sp.innerHTML=`<svg viewBox="-70 -70 140 140" width="140" height="140" style="display:block;filter:drop-shadow(0 0 8px #ff7ad9)"><path d="${d}" fill="none" stroke="#ff9aea" stroke-width="3" stroke-linecap="round"/></svg>`;done(sp,nA(sp,[{transform:"scale(.3) rotate(0)",opacity:0},{transform:"scale(1) rotate(180deg)",opacity:.9,offset:.3},{transform:"scale(1.1) rotate(720deg)",opacity:.9,offset:.8},{opacity:0}],{duration:1100}));
  const eye=nEl("",T.x-34,T.y-62,68,40,"filter:drop-shadow(0 0 10px #ff4ad0);opacity:0");eye.innerHTML=`<svg viewBox="0 0 100 60" width="68" height="40" style="display:block"><defs><radialGradient id="${id}"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="#ff7ad9"/><stop offset="1" stop-color="#5a0a6a"/></radialGradient></defs><path d="M2,30 Q50,-12 98,30 Q50,72 2,30Z" fill="#fff" stroke="#ff4ad0" stroke-width="3"/><circle cx="50" cy="30" r="19" fill="url(#${id})"/><circle cx="50" cy="30" r="8" fill="#14001e"/><circle cx="44" cy="24" r="4" fill="#fff"/></svg>`;
  done(eye,nA(eye,[{transform:"scale(.2)",opacity:0},{transform:"scale(1.15)",opacity:1,offset:.25},{transform:"scale(1)",opacity:1,offset:.8},{opacity:0}],{duration:1100}));
  for(let i=0;i<3;i++)shock(T,"#ff7ad9",120,800,i*220);await sl(1000)},
 frcube:async(u,v)=>{const{a,ts}=SUP(u,v);if(!a)return;const L=ts.length?ts:[a],C=L.reduce((s,e)=>{const c=ctr(e);return{x:s.x+c.x/L.length,y:s.y+c.y/L.length}},{x:0,y:0}),id=gid();tone(560,0,.7,"sine",.1,1400);
  const cs=Math.min(150,innerWidth*.3),e=nEl("",C.x-cs/2,C.y-cs/2,cs,cs,"filter:drop-shadow(0 0 14px #7fd8ff) drop-shadow(0 0 30px #3aa0ff);z-index:72");
  e.innerHTML=`<svg viewBox="0 0 100 100" width="${cs}" height="${cs}" style="display:block"><defs><linearGradient id="${id}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f2fdff" stop-opacity=".9"/><stop offset="1" stop-color="#7fd8ff" stop-opacity=".6"/></linearGradient><linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fe0ff" stop-opacity=".75"/><stop offset="1" stop-color="#2a7fd4" stop-opacity=".7"/></linearGradient><linearGradient id="${id}c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5fb4ff" stop-opacity=".7"/><stop offset="1" stop-color="#1a4fa4" stop-opacity=".75"/></linearGradient></defs><polygon points="50,4 94,27 50,50 6,27" fill="url(#${id}a)" stroke="#fff" stroke-width="1.5"/><polygon points="6,27 50,50 50,96 6,73" fill="url(#${id}b)" stroke="#fff" stroke-width="1.5"/><polygon points="94,27 50,50 50,96 94,73" fill="url(#${id}c)" stroke="#fff" stroke-width="1.5"/><path d="M50,50 L50,96 M6,27 L50,50 L94,27" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/></svg>`;
  await nA(e,[{transform:"scale(.2) rotate(-40deg)",opacity:0},{transform:"scale(1) rotate(0deg)",opacity:1,offset:.35},{transform:"scale(1.15) rotate(20deg)",opacity:1,offset:.6},{transform:"scale(3.4) rotate(40deg)",opacity:.35,offset:.9},{transform:"scale(4) rotate(50deg)",opacity:0}],{duration:1300,easing:"ease-in-out"});e.remove();
  L.forEach((te,i)=>{const T=ctr(te);shock(T,"#7fd8ff",110,700,i*70);rise(T,"star","#bfeaff",7,70,14);nGlow(te,"#7fd8ff",600)});await sl(450)},
 frboulders:async(u,v)=>{const{ts}=TGT(u,v);if(!ts.length)return;await Promise.all(ts.map(async(te,i)=>{await sl(i*200);const T=ctr(te),sh=nEl("",T.x-10,T.y+10,20,10,"border-radius:50%;background:rgba(0,0,0,.55);filter:blur(3px)"),r=rockEl(T.x,T.y-300,86);r.style.zIndex=73;
  nA(sh,[{transform:"scale(.3)",opacity:.2},{transform:"scale(5)",opacity:.7}],{duration:620}).then(()=>sh.remove());tone(90,0,.5,"sawtooth",.1,40);await nA(r,[{transform:"translateY(0) rotate(0)"},{transform:"translateY(300px) rotate(220deg)"}],{duration:620,easing:"ease-in"});r.remove();dust(T,"rgba(150,130,105,.9)",10,60,900);impact(te,"#a8896a",3,"#d8c09a");shakeScreen(10,500);
  for(let k=0;k<6;k++){const s=rockEl(T.x,T.y,R_(10,20));done(s,nA(s,[{transform:"translate(0,0)",opacity:1},{transform:`translate(${R_(-90,90)}px,${R_(-100,0)}px) rotate(${R_(-300,300)}deg)`,opacity:1,offset:.5},{transform:`translate(${R_(-110,110)}px,${R_(30,70)}px)`,opacity:0}],{duration:800,easing:"ease-out"}))}}));await sl(400)},
 /* ---------- Scharf ---------- */
 frfield:async(u)=>{const a=uEl(u);if(!a)return;const A=ctr(a),L=live(ALLY(u)).map(uEl).filter(Boolean);tone(700,0,.7,"sine",.08,1200);
  for(let i=0;i<22;i++){const x=A.x+R_(-170,170),y=A.y+R_(-10,80),s=R_(18,30),f=nEl("",x-s/2,y-s/2,s,s,"transform-origin:50% 100%;filter:drop-shadow(0 0 6px #ffd0f0)"),id=gid(),c=pick(["#ff9ad1","#fff","#ffd24a","#c58cff"]);
   let pt="";for(let k=0;k<6;k++)pt+=`<ellipse cx="50" cy="22" rx="12" ry="22" fill="${c}" stroke="#fff" stroke-width="1.5" transform="rotate(${k*60} 50 50)"/>`;
   f.innerHTML=`<svg viewBox="0 0 100 100" width="${s}" height="${s}" style="display:block">${pt}<circle cx="50" cy="50" r="10" fill="#ffe27a" stroke="#fff" stroke-width="2"/></svg>`;
   done(f,nA(f,[{transform:"scale(0) rotate(-90deg)",opacity:0},{transform:"scale(1.15) rotate(10deg)",opacity:1,offset:.3},{transform:"scale(1) rotate(0)",opacity:1,offset:.8},{transform:"scale(1)",opacity:0}],{duration:1500,delay:i*38,fill:"both",easing:"ease-out"}))}
  for(let i=0;i<20;i++){const p=nEl("",A.x+R_(-150,150),A.y+R_(10,70),5,5,"border-radius:50%;background:#fff3a0;box-shadow:0 0 8px #ffe27a");done(p,nA(p,[{transform:"translateY(0)",opacity:0},{opacity:1,offset:.3},{transform:`translateY(${-R_(50,110)}px)`,opacity:0}],{duration:R_(900,1400),delay:i*50,fill:"both"}))}
  L.forEach((te,i)=>{const T=ctr(te);shock(T,"#ff9ad1",110,800,i*80);nGlow(te,"#ffb0e0",900);rise(T,"chev","#ffd0f0",4,60,14)});await sl(1300)},
 frblades:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!ts.length)return;const T=ctr(ts[0]);for(let r=0;r<3;r++){const n=11,rad=125-r*30;tone(800+r*200,0,.3,"triangle",.08,400);
   for(let i=0;i<n;i++){const an0=i/n*2*PI+r*.4,p=petalEl(T.x+Math.cos(an0)*rad,T.y+Math.sin(an0)*rad,16+r*2);p.style.zIndex=72;
    const dx=-Math.cos(an0)*rad,dy=-Math.sin(an0)*rad,sw=an0+PI*1.4;
    done(p,nA(p,[{transform:`translate(0,0) rotate(${an0*57+90}deg)`,opacity:0},{opacity:1,offset:.15},{transform:`translate(${dx*.5+Math.cos(sw)*30}px,${dy*.5+Math.sin(sw)*30}px) rotate(${an0*57+270}deg)`,opacity:1,offset:.6},{transform:`translate(${dx}px,${dy}px) rotate(${an0*57+450}deg)`,opacity:1}],{duration:480,delay:i*14,easing:"ease-in",fill:"both"}))}
   await sl(520);slashFx(T,R_(-60,60),200,"#e8f0ff",50,260);hitFlash(ts[0],"#cfe2ff");core(T,"#cfe2ff",70);shock(T,"#cfe2ff",110,400);nShake(ts[0]);sfxThwack();await sl(90)}
  for(let i=0;i<16;i++){const an=i/16*2*PI,p=petalEl(T.x,T.y,18,"#fff");p.style.zIndex=72;done(p,nA(p,[{transform:`translate(0,0) rotate(${an*57+90}deg) scale(.4)`,opacity:1},{transform:`translate(${Math.cos(an)*150}px,${Math.sin(an)*150}px) rotate(${an*57+260}deg) scale(1.2)`,opacity:0}],{duration:800,easing:"ease-out"}))}
  impact(ts[0],"#cfe2ff",3,"#fff");await sl(550)},
 /* ---------- Methode / Land ---------- */
 frconf:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);nDash(a,A,T,.75,380);await sl(220);slashFx(T,-20,120,"#9fd0ff",36,240);impact(ts[0],"#6aa8ff",1,"#fff");nGlow(ts[0],"#4da3ff",1000);
  for(let i=0;i<6;i++){const an=i/6*2*PI,s=star({x:T.x,y:T.y},14,"#9fd0ff");s.style.zIndex=72;const t0=performance.now();const step=now=>{const t=(now-t0)/900;if(t>1||!s.isConnected){s.remove();return}const q=an+t*7;s.style.left=(T.x+Math.cos(q)*34-7)+"px";s.style.top=(T.y-30+Math.sin(q)*10-7)+"px";s.style.opacity=1-t*.6;requestAnimationFrame(step)};requestAnimationFrame(step)}
  await sl(800)},
 frorbs:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const O=[],n=9;circleEl(A,120,"#ff4a4a","#ffd0d0",1400);tone(300,0,.8,"sine",.1,900);
  for(let i=0;i<n;i++){const an=i/n*2*PI,e=nEl("",A.x-13,A.y-13,26,26,"border-radius:50%;background:radial-gradient(circle at 32% 28%,#fff 0 8%,#ffb0b0 22%,#ff3a3a 55%,#7a0010 100%);box-shadow:0 0 16px 5px rgba(255,60,60,.8);z-index:72");O.push({e,an});
   nA(e,[{transform:"translate(0,0) scale(.2)",opacity:0},{transform:`translate(${Math.cos(an)*68}px,${Math.sin(an)*50-20}px) scale(1.3)`,opacity:1}],{duration:700,delay:i*40,fill:"both",easing:"ease-out"})}
  await sl(1000);await Promise.all(O.map(async(o,i)=>{const te=ts[i%ts.length],T=ctr(te),P={x:A.x+Math.cos(o.an)*68,y:A.y+Math.sin(o.an)*50-20};o.e.getAnimations().forEach(x=>x.cancel());o.e.style.left=(P.x-13*1.3)+"px";o.e.style.top=(P.y-13*1.3)+"px";o.e.style.width=o.e.style.height="34px";await sl(i*60);
   await fly(o.e,P,{x:T.x+R_(-14,14),y:T.y+R_(-10,10)},360,{ease:t=>t*t,trail:Q=>trailDot(Q,"#ff6a6a",18,300),gap:20});o.e.remove();core(ctr(te),"#ff5a5a",56);parts(ctr(te),["#ff6a6a","#fff"],4,34,5,420);hitFlash(te,"#ff5a5a");nShake(te);sfxThwack()}));
  ts.forEach(te=>impact(te,"#ff3a3a",3,"#ffd0d0"));await sl(500)},
 frmult:async(u)=>{const a=uEl(u);if(!a)return;const A=ctr(a),g=ghostOf(a);tone(500,0,.5,"sine",.1,900);circleEl(A,140,"#c58cff","#fff",1100);
  for(let i=0;i<4;i++){const gg=ghostOf(a);gg.style.filter="hue-rotate(40deg) brightness(1.5)";nA(gg,[{opacity:.7,transform:"translateX(0)"},{opacity:0,transform:`translateX(${(i+1)*30}px)`}],{duration:700,delay:i*70,fill:"both"}).then(()=>gg.remove())}
  a.animate([{transform:"none"},{transform:"translateX(-24px)"},{transform:"none"}],{duration:900});flashScreen("#d8b0ff",.4,500);g.style.filter="hue-rotate(40deg)";await nA(g,[{opacity:.9,transform:"translateX(0)"},{opacity:.9,transform:"translateX(30px)",offset:.6},{opacity:0,transform:"translateX(30px)"}],{duration:1000});g.remove();shock(A,"#c58cff",160,600);await sl(200)},
 /* ---------- Wirbel / Ubel ---------- */
 frsorg:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!ts.length)return;tone(740,0,.6,"triangle",.08,300);
  ts.forEach(te=>{const T=ctr(te);for(let i=0;i<2;i++){const e=nEl("",T.x-50,T.y-24,100,48,"filter:drop-shadow(0 0 8px #ffe27a) drop-shadow(0 0 16px #ffc400);z-index:72;opacity:0");e.innerHTML=`<svg viewBox="0 0 100 48" width="100" height="48" style="display:block"><ellipse cx="50" cy="24" rx="46" ry="20" fill="none" stroke="#fff6b0" stroke-width="4"/><ellipse cx="50" cy="24" rx="46" ry="20" fill="none" stroke="#ffd34a" stroke-width="8" opacity=".5"/></svg>`;
   done(e,nA(e,[{transform:`rotate(${i*65-30}deg) scale(.2)`,opacity:0},{transform:`rotate(${i*65+20}deg) scale(1.1)`,opacity:1,offset:.25},{transform:`rotate(${i*65+200}deg) scale(1)`,opacity:1,offset:.8},{transform:`rotate(${i*65+260}deg) scale(1.2)`,opacity:0}],{duration:1100,easing:"ease-out"}))}
   shock(T,"#ffe27a",120,700);rise(T,"star","#fff3a0",5,50,12)});await sl(1100);ts.forEach(te=>impact(te,"#ffd34a",1,"#fff"));await sl(200)},
 frreel:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);nDash(a,A,T,.7,480);await sl(300);
  for(let i=0;i<7;i++){slashFx({x:T.x+R_(-24,24),y:T.y+R_(-22,22)},-80+i*26+R_(-8,8),R_(150,230),i%2?"#ffd34a":"#bff4ff",R_(34,56),260);hitFlash(ts[0],"#ffd34a");rays(T,"#ffd34a",6,50,280);tone(700+i*80,0,.06,"square",.06,1200);await sl(85)}
  flashScreen("#ffffff",.6,400);impact(ts[0],"#ffd34a",3,"#bff4ff");await sl(550)},
 /* ---------- Denken ---------- */
 frlight:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);noise(0,.3,.25);tone(1200,0,.2,"sawtooth",.08,300);core(A,"#ffe84a",50);await boltFx(A,T,"#ffe84a",3,420,2);impact(ts[0],"#ffe84a",1,"#fff");await sl(200)},
 frstorm:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!ts.length)return;noise(0,.9,.3);
  for(let i=0;i<5;i++){const c=nEl("",innerWidth*(.05+i*.2),-30,innerWidth*.34,110,"border-radius:50%;background:radial-gradient(ellipse,rgba(60,60,90,.95),rgba(25,25,45,.8) 60%,transparent 75%);filter:blur(10px);z-index:61;opacity:0");done(c,nA(c,[{opacity:0},{opacity:1,offset:.2},{opacity:1,offset:.85},{opacity:0}],{duration:1500}))}
  await sl(300);await Promise.all(ts.map(async(te,i)=>{await sl(i*150);const T=ctr(te);await boltFx({x:T.x+R_(-40,40),y:0},T,"#ffe84a",4,460,3);flashScreen("#fff7b0",.35,220);impact(te,"#ffe84a",2,"#fff");noise(0,.25,.3)}));await sl(300)},
 frtornado:async(u,v)=>{const{ts}=TGT(u,v);if(!ts.length)return;const T=ctr(ts[0]);tone(200,0,1.2,"sawtooth",.08,500);noise(0,1.2,.25);const L=[];
  for(let i=0;i<9;i++){const w=34+i*16,h=22+i*3,e=nEl("",T.x-w/2,T.y+30-i*17-h/2,w,h,`border-radius:50%;border:3px solid rgba(220,235,255,${.85-i*.05});background:radial-gradient(ellipse,rgba(190,215,240,.35),rgba(140,170,210,.12));box-shadow:0 0 12px rgba(200,225,255,.6);z-index:${72+i}`);L.push(e);
   nA(e,[{transform:`translateX(${-6-i}px) scale(.2)`,opacity:0},{transform:`translateX(${8+i}px) scale(1)`,opacity:1,offset:.2},{transform:`translateX(${-8-i}px) scale(1)`,opacity:1,offset:.4},{transform:`translateX(${8+i}px) scale(1)`,opacity:1,offset:.6},{transform:`translateX(${-6-i}px) scale(1)`,opacity:1,offset:.85},{transform:"scale(1.2)",opacity:0}],{duration:1500,delay:i*35,fill:"both",easing:"ease-in-out"})}
  ts[0].animate([{transform:"none"},{transform:"translateY(-26px) rotate(-14deg)",offset:.3},{transform:"translateY(-30px) rotate(14deg)",offset:.6},{transform:"translateY(-20px) rotate(-8deg)",offset:.85},{transform:"none"}],{duration:1500});
  for(let i=0;i<20;i++){const s=R_(5,10),p=nEl("",T.x,T.y,s,s,"background:#cfd8e6;box-shadow:0 0 5px #fff;border-radius:30%");const t0=performance.now()+i*60,ph=R_(0,6.28),h=R_(20,150);const step=now=>{const t=(now-t0)/1200;if(t>1||!p.isConnected){p.remove();return}if(t<0){requestAnimationFrame(step);return}const q=ph+t*10;p.style.left=(T.x+Math.cos(q)*(30+h*.35))+"px";p.style.top=(T.y+30-h*t*1.2+Math.sin(q)*8)+"px";p.style.opacity=1-t*.5;requestAnimationFrame(step)};requestAnimationFrame(step)}
  await sl(1200);impact(ts[0],"#cfd8e6",3,"#fff");shakeScreen(9,500);L.forEach(e=>e.remove());await sl(400)},
 /* ---------- Genau ---------- */
 frwings:async(u)=>{const a=uEl(u);if(!a)return;const A=ctr(a),s=Math.max(110,a.getBoundingClientRect().width*1.5);tone(250,0,.7,"sine",.08,700);
  const wl=wingEl(A.x-s-6,A.y-s*.55,s,true),wr=wingEl(A.x+6,A.y-s*.55,s,false);wl.style.zIndex=wr.style.zIndex=69;
  [wl,wr].forEach(w=>done(w,nA(w,[{transform:"scaleX(0)",opacity:0},{transform:"scaleX(1.12)",opacity:1,offset:.3},{transform:"scaleX(1)",opacity:1,offset:.5},{transform:"scaleX(1.04)",opacity:1,offset:.8},{transform:"scaleX(1)",opacity:0}],{duration:1400,easing:"cubic-bezier(.2,1.2,.4,1)"})));
  nGlow(a,"#7a3cff",1200);shock(A,"#7a3cff",150,700);for(let i=0;i<14;i++){setTimeout(()=>feather({x:A.x+R_(-s,s),y:A.y+R_(-40,20)},"#7a3cff"),i*70)}await sl(1250)},
 frwingslash:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);sfxSwing();
  const wl=wingEl(A.x-130,A.y-60,120,true),wr=wingEl(A.x+10,A.y-60,120,false);[wl,wr].forEach(w=>{w.style.zIndex=69;done(w,nA(w,[{transform:"scaleX(0)",opacity:0},{transform:"scaleX(1)",opacity:1,offset:.3},{opacity:1,offset:.7},{opacity:0}],{duration:700}))});await sl(380);
  nDash(a,A,{x:T.x-40,y:T.y+20},.9,420);await sl(260);
  for(let i=0;i<2;i++){slashFx(T,-40+i*80,280,i?"#b78cff":"#e8d8ff",78,300);for(let k=0;k<6;k++)feather({x:T.x+R_(-50,50),y:T.y+R_(-30,30)},"#b78cff");await sl(130)}
  flashScreen("#3a1a70",.5,500);impact(ts[0],"#b66bff",3,"#fff");await sl(500)},
 /* ---------- Sense / Serie / soutiens ---------- */
 frdrill:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]),L0=150;tone(300,0,.8,"sawtooth",.07,900);circleEl(A,80,"#e8b890","#fff",800);
  const d=nEl("",A.x-L0/2,A.y-22,L0,44,"clip-path:polygon(0 30%,100% 50%,0 70%);background:repeating-linear-gradient(115deg,#f0d0a8 0 9px,#9a6a44 9px 18px);filter:drop-shadow(0 0 8px #ffcf9a);z-index:72;background-size:36px 36px");
  const bg=d.animate([{backgroundPosition:"0 0"},{backgroundPosition:"36px 0"}],{duration:140,iterations:Infinity});await grow(d,260,.2);
  await fly(d,A,T,420,{ease:t=>t*t,face:1,trail:P=>trailDot(P,"#e8b890",20,300),gap:20});bg.cancel();d.remove();
  for(let i=0;i<4;i++){const sp=star(T,40+i*14,"#ffd9a0");nA(sp,[{transform:`scale(.2) rotate(${i*40}deg)`,opacity:1},{transform:`scale(1.3) rotate(${i*40+120}deg)`,opacity:0}],{duration:480,delay:i*60,fill:"both"}).then(()=>sp.remove())}
  impact(ts[0],"#e8b890",3,"#fff");await sl(500)},
 frheal:auraFx("plus","#7dffa6"),frbuff:auraFx("chev","#ffe27a"),frclean:auraFx("star","#fff3a0"),frsleep:auraFx("z","#a8c8ff"),
 frgrim:async(u,v)=>{const{a,ts}=SUP(u,v);if(!a)return;const te=ts[0]||a,T=ctr(te),id=gid();tone(520,0,.9,"sine",.1,1300);circleEl(T,150,"#ffd34a","#fff3c0",1500);column(T,"rgba(255,225,120,.9)",90,200,1300);
  const bk=nEl("",T.x-32,T.y-100,64,44,"filter:drop-shadow(0 0 12px #ffd34a) drop-shadow(0 0 24px #fff3c0);z-index:73;opacity:0");bk.innerHTML=`<svg viewBox="0 0 100 70" width="64" height="44" style="display:block"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff8d8"/><stop offset="1" stop-color="#f0d890"/></linearGradient></defs><path d="M50,12 C34,2 14,4 2,10 L2,62 C14,56 34,56 50,66 C66,56 86,56 98,62 L98,10 C86,4 66,2 50,12Z" fill="url(#${id})" stroke="#a8782a" stroke-width="3"/><line x1="50" y1="12" x2="50" y2="66" stroke="#a8782a" stroke-width="3"/><g stroke="#c8a050" stroke-width="2" opacity=".8"><line x1="10" y1="22" x2="42" y2="24"/><line x1="10" y1="32" x2="42" y2="34"/><line x1="10" y1="42" x2="42" y2="44"/><line x1="58" y1="24" x2="90" y2="22"/><line x1="58" y1="34" x2="90" y2="32"/><line x1="58" y1="44" x2="90" y2="42"/></g></svg>`;
  done(bk,nA(bk,[{transform:"translateY(20px) scale(.3)",opacity:0},{transform:"translateY(0) scale(1.15)",opacity:1,offset:.3},{transform:"translateY(-8px) scale(1)",opacity:1,offset:.8},{transform:"translateY(-20px) scale(1.2)",opacity:0}],{duration:1400,easing:"ease-out"}));
  rise(T,"star","#ffe27a",12,100,16);nGlow(te,"#ffd34a",1000);await sl(500);flashScreen("#fff3c0",.4,500);shock(T,"#ffd34a",180,800);await sl(850)},
 fraura:async(u)=>{const a=uEl(u);if(!a)return;const T=ctr(a);tone(660,0,.5,"sine",.1,1100);column(T,"rgba(255,255,255,.8)",60,110,800);shock(T,"#fff",110,700);rise(T,"star","#fff",8,70,14);nGlow(a,"#fff",700);await sl(750)},
 frbarrier:async(u)=>{const a=uEl(u);if(!a)return;const T=ctr(a);tone(500,0,.6,"sine",.1,1000);hexShield(T,130,"#bfeaff","#3a9be0");
  for(let i=0;i<5;i++){const c=crystalEl(T.x-8,T.y-24,16,36);c.style.zIndex=73;const t0=performance.now()+i*60,ph=i/5*2*PI;const step=now=>{const t=(now-t0)/1000;if(t>1||!c.isConnected){c.remove();return}if(t<0){requestAnimationFrame(step);return}const q=ph+t*6;c.style.left=(T.x+Math.cos(q)*58-8)+"px";c.style.top=(T.y+Math.sin(q)*34-18)+"px";c.style.opacity=t>.8?1-(t-.8)*5:1;requestAnimationFrame(step)};requestAnimationFrame(step)}
  await sl(900)},
 /* ---------- Fern / Frieren (GIF fournis + effets) ---------- */
 frzol:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;gif("zoltraak.gif",1500,300);circleEl(A,110,"#9fd8ff","#fff",1300);tone(500,0,.9,"sawtooth",.06,1200);await sl(700);
  const T=ctr(ts[0]);await beamBar(A,T,16,"#fff","#7fc8ff",520,"#4aa8ff");impact(ts[0],"#7fc8ff",1,"#fff");await sl(450)},
 frzolc:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;gif("continu.gif",2300,300);circleEl(A,120,"#9fd8ff","#fff",2200);await sl(500);
  for(let r=0;r<3;r++){await Promise.all(ts.map(async(te,i)=>{await sl(i*70);const T=ctr(te);tone(600+i*80,0,.2,"sawtooth",.06,1200);beamBar(A,{x:T.x+R_(-12,12),y:T.y+R_(-10,10)},11,"#fff","#7fc8ff",360,"#4aa8ff");await sl(180);core(T,"#7fc8ff",54);hitFlash(te,"#7fc8ff");nShake(te)}));await sl(120)}
  ts.forEach(te=>impact(te,"#7fc8ff",2,"#fff"));await sl(600)},
 frzolb:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);gif("barrage.gif",1700,380);await sl(300);
  const n=10,Cs=[];for(let i=0;i<n;i++){const an=i/n*2*PI,P={x:T.x+Math.cos(an)*125,y:T.y+Math.sin(an)*88};Cs.push(P);circleEl(P,58,"#9fd8ff","#fff",1500,i%2?1:-1)}
  tone(300,0,1.2,"sawtooth",.07,1500);await sl(1000);Cs.forEach(P=>beamBar(P,T,8,"#fff","#7fc8ff",460,"#4aa8ff"));tone(900,0,.5,"sawtooth",.1,200);await sl(240);
  flashScreen("#bfe6ff",.7,500);impact(ts[0],"#7fc8ff",3,"#fff");core(T,"#fff",200);await sl(700)},
 frfzol:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);a.animate([{transform:"none"},{transform:"translate(18px,-22px) rotate(8deg)"},{transform:"translate(-18px,8px) rotate(-8deg)"},{transform:"none"}],{duration:1000});
  for(let i=0;i<3;i++){const an=i*2.1+R_(-.3,.3),P={x:T.x+Math.cos(an)*115,y:T.y+Math.sin(an)*80};circleEl(P,72,"#9fd8ff","#fff",700,i%2?1:-1);await sl(220);tone(700+i*100,0,.15,"sawtooth",.07,1300);beamBar(P,T,13,"#fff","#7fc8ff",380,"#4aa8ff");await sl(150);core(T,"#7fc8ff",60);hitFlash(ts[0],"#7fc8ff");nShake(ts[0])}
  impact(ts[0],"#7fc8ff",1,"#fff");await sl(350)},
 frpoly:async()=>{},
 frjudra:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a)return;gif("judrajim.gif",2300,300);circleEl(A,110,"#b46bff","#fff",1700);await sl(1000);
  await Promise.all(ts.map(async(te,i)=>{await sl(i*130);const T=ctr(te);await boltFx(A,T,"#b46bff",3,420,3);impact(te,"#b46bff",2,"#fff");noise(0,.2,.25)}));await sl(300)},
 frvoll:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a)return;gif("vollzanbel.gif",1500,280);await sl(650);if(!ts[0])return;const T=ctr(ts[0]);tone(110,0,1.2,"sawtooth",.12,300);noise(0,1.2,.3);
  for(let i=0;i<18;i++){const f=flameEl(T.x+R_(-60,60),T.y+40+R_(-10,20),R_(40,90),i%3!=0);f.style.zIndex=72;done(f,nA(f,[{transform:"translateY(20px) scale(.2)",opacity:0},{transform:"translateY(-20px) scale(1)",opacity:1,offset:.35},{transform:`translate(${R_(-30,30)}px,${-R_(60,140)}px) scale(1.3)`,opacity:0}],{duration:R_(800,1200),delay:i*35,fill:"both",easing:"ease-out"}))}
  const vg=nEl("",0,0,innerWidth,innerHeight,"background:radial-gradient(circle at 50% 40%,transparent 30%,rgba(120,0,10,.7));z-index:75;opacity:0");done(vg,nA(vg,[{opacity:0},{opacity:1,offset:.3},{opacity:0}],{duration:1000}));
  shakeScreen(8,700);impact(ts[0],"#c1121f",2,"#ff9a3a");for(let i=0;i<14;i++)parts(T,["#ffb02e","#ff4a1a","#fff"],1,70,6,1000,-20);await sl(800)},
 frzolu:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);gif("zolult.gif",1800,380);circleEl(A,200,"#9a6bff","#e8d8ff",1800);tone(120,0,1.4,"sawtooth",.1,500);await sl(1100);
  await beamBar(A,T,34,"#0a0014","#7a3cff",700,"#5a1fd0");flashScreen("#2a0a5a",.65,600);impact(ts[0],"#7a3cff",3,"#e8d8ff");shock(T,"#000",300,900);await sl(650)},
 frblackhole:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const C=ts.reduce((s,e)=>{const c=ctr(e);return{x:s.x+c.x/ts.length,y:s.y+c.y/ts.length}},{x:0,y:0});
  const S=190,disk=nEl("",C.x-S/2,C.y-S/2,S,S,"border-radius:50%;background:conic-gradient(from 0deg,#fff,#c9a8ff,#3a1a7a,#8a5cff,#fff,#c9a8ff,#3a1a7a,#8a5cff,#fff);-webkit-mask:radial-gradient(circle,transparent 30%,#000 34%,#000 64%,transparent 72%);mask:radial-gradient(circle,transparent 30%,#000 34%,#000 64%,transparent 72%);filter:blur(1.5px) drop-shadow(0 0 14px #8a5cff);z-index:73;opacity:0"),
   cr=nEl("",C.x-S*.32,C.y-S*.32,S*.64,S*.64,"border-radius:50%;background:#000;box-shadow:0 0 30px 14px #000,0 0 60px 22px rgba(138,92,255,.7);z-index:74;opacity:0"),D=dimScreen(.75,400);
  tone(120,0,2,"sine",.16,40);noise(0,1.6,.18);disk.animate([{transform:"rotate(0)"},{transform:"rotate(360deg)"}],{duration:900,iterations:Infinity});
  nA(disk,[{transform:"scale(0)",opacity:0},{transform:"scale(1)",opacity:1}],{duration:700,easing:"ease-out"});nA(cr,[{transform:"scale(0)",opacity:0},{transform:"scale(1)",opacity:1}],{duration:700,easing:"ease-out"});await sl(500);
  for(let i=0;i<40;i++){const p=nEl("",C.x,C.y,R_(3,7),R_(3,7),"border-radius:50%;background:#e8d8ff;box-shadow:0 0 8px #8a5cff;z-index:75"),t0=performance.now()+i*30,ph=R_(0,6.28),R0=R_(80,190);const step=now=>{const t=(now-t0)/1100;if(t>1||!p.isConnected){p.remove();return}if(t<0){requestAnimationFrame(step);return}const q=ph+t*9,r=R0*(1-t);p.style.left=(C.x+Math.cos(q)*r)+"px";p.style.top=(C.y+Math.sin(q)*r*.7)+"px";p.style.opacity=1-t*.4;requestAnimationFrame(step)};requestAnimationFrame(step)}
  const anims=ts.map(te=>{const T=ctr(te);return te.animate([{transform:"none",filter:"none"},{transform:`translate(${(C.x-T.x)*.7}px,${(C.y-T.y)*.7}px) rotate(540deg) scale(.5)`,offset:.4},{transform:`translate(${C.x-T.x}px,${C.y-T.y}px) rotate(1260deg) scale(.15)`,filter:"brightness(2)",offset:.75},{transform:"none",filter:"none"}],{duration:1900,easing:"ease-in-out"}).finished.catch(()=>{})});
  await sl(1350);flashScreen("#e8d8ff",.85,600);shakeScreen(18,800);for(let i=0;i<4;i++)shock(C,i%2?"#fff":"#b9a6e8",160+i*90,800,i*110);core(C,"#fff",300,600);disk.remove();cr.remove();
  await Promise.all(anims);ts.forEach(te=>impact(te,"#b9a6e8",3,"#fff"));D.off(500);await sl(600)},
 frrain:async(f)=>{rainOn();gif("rain.gif",2800,280);const A=f&&uEl(f)?ctr(uEl(f)):{x:innerWidth/2,y:innerHeight/2};tone(660,0,.8,"sine",.08,1300);column(A,"rgba(190,225,255,.9)",70,240,1500);rise(A,"star","#fff",14,120,14);shock(A,"#bfe0ff",200,1000);await sl(2400)},
 frheight:async(u,v,a,dead)=>{const D=dimScreen(.7,250);await gif("height.gif",1500,420);flashScreen("#ffffff",.9,500);shakeScreen(20,900);const e=a&&uEl(a);if(e){const T=ctr(e);noise(0,.8,.4);tone(70,0,.9,"square",.2,25);for(let i=0;i<4;i++)shock(T,"#fff",160+i*90,800,i*90);rays(T,"#fff",18,160,700);
   await e.animate([{transform:"none",opacity:1},{transform:`translate(${(Math.random()<.5?-1:1)*innerWidth*.8}px,-300px) rotate(900deg) scale(.3)`,opacity:dead?0:.8,offset:.7},{transform:"none",opacity:dead?0:1}],{duration:1100,easing:"ease-in"}).finished.catch(()=>{})}D.off(400);rb()},
 frdenform:async(d)=>{const e=uEl(d);if(!e)return;const T=ctr(e);nGlow(e,"#fff",900);flashScreen("#fff",.5,500);column(T,"rgba(255,255,255,.9)",80,160,900);for(let i=0;i<3;i++)shock(T,"#fff",110+i*50,700,i*100);rise(T,"star","#fff",10,80,14);tone(300,0,.6,"sine",.1,900);await sl(800);rb()}
});
/* assombrit l’écran pendant les attaques ultimes */
["frblitz","frwall","frgiant","frblades","frflood","friceP","frorbs","frmult","frtornado","frwingslash","frexec","frreel","frzolb","frcube","frgrim","frdrill","frzolu"].forEach(k=>{const f=NV[k];NV[k]=async(u,v)=>{const D=dimScreen(.42,240);try{await f(u,v)}finally{D.off(320)}}});
/* barrière magique : bulle hexagonale quand −40 % s’applique */
window.frShield=function(d){try{const e=uEl(d);if(e)hexShield(ctr(e),120,"#bff4ff","#3aa0ff")}catch(x){}};
})();
