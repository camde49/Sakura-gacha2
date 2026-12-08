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
KITS.Land={mh:80,atk:65,spa:60,def:50,sdf:55,spd:65,ps:["lnd"],mv:[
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
KITS.Sense={mh:85,atk:70,spa:55,def:55,sdf:70,spd:55,ps:["sen"],mv:[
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
KITS.Serie={mh:105,atk:55,spa:105,def:65,sdf:100,spd:80,ps:["ser"],mv:[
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
 if(has(d,"mgb")&&!d.mgu){d.mgu=1;pw*=.6;lg(`🛡️ ${d.e} ${d.n} : barrière magique (−40 % sur la 1re attaque du tour)`)}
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
 cube(u,k,t,mv){const A=live(ALLY(u));A.forEach(x=>{x.ch=Math.min(x.need,x.ch+Math.round(x.need*.15));x.fx="⚡+15 %"});doneFx(u,mv,A);lg(`${u.e} ${u.n} → Cube de souvenir (ultime +15 % pour toute l’équipe)`)},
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
 /* Fern : un ennemi gagne un bouclier */
 for(const x of[...b.P,...b.E])if((x.shd||0)>(shd0.get(x)||0)+1)for(const f of live(FOE(x)))if(has(f,"frn")&&f.fau!==b.round&&!(f.imm>0)){f.fau=b.round;
  queue({u:f,k:3,mvx:{...KITS.Fern.mv[1],k:1,cd:0,auto:"adv"},t:x,txt:`🌀 ${x.e} ${x.n} gagne un bouclier : ${f.e} ${f.n} lance aussitôt Zoltraak continu !`,first:1})}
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
kzChain=async function(){await _kzChain();await frChain()};
async function frChain(){const b=B;
 while(b&&b.fr&&b.fr.length&&!b.over&&B===b){
  const e=b.fr.shift();
  if(e.fn){try{await e.fn()}catch(x){console.error(x)}continue}
  const u=e.u;if(!u||u.hp<=0||u.imm>0||u.slp>0)continue;
  const E=FOE(u);let t=e.t&&e.t.hp>0?e.t:rnd(live(E));if(!t)break;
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

/* ---------- Animations (NV) ---------- */
const TGT=(u,v)=>{const{a,A,ts}=nT(u,v);return{a,A,ts:ts.filter(Boolean)}};
const SUP=(u,v)=>{const a=uEl(u),ts=ALLY(u).filter(x=>x.va==v).map(uEl).filter(Boolean);return{a,A:a&&ctr(a),ts}};
const gif=async(name,ms,w,h,x,y)=>{w=w||360;h=h||Math.round(w*.565);x=x==null?innerWidth/2-w/2:x;y=y==null?Math.max(8,innerHeight*.12):y;
 const e=nEl("frgifbox",x,y,w,h,"opacity:0");const im=new Image();im.onerror=()=>{e.style.display="none"};im.src=FX+name;e.appendChild(im);
 await nA(e,[{opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.88},{opacity:0}],{duration:ms});e.remove()};
const proj=(emo,col,o)=>async(u,v)=>{o=o||{};const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;sfxSwing();
 await Promise.all(ts.map(async(te,i)=>{const T=ctr(te),n=o.n||1;for(let j=0;j<n;j++){const e=nEl("emo",A.x-16,A.y-16,32,32,`font-size:${o.sz||28}px`);e.textContent=emo;
  await sl(i*90+j*(o.gap||70));await nA(e,[{transform:"scale(.5)",opacity:1},{transform:`translate(${T.x-A.x}px,${T.y-A.y}px) scale(1.2) rotate(${o.rot||360}deg)`,opacity:1}],{duration:o.dur||420,easing:"ease-in"});e.remove()}
  nRing(T,col);nShake(te);noise(0,.18,.2)}));sfxThwack();await sl(150)};
const beam=(col,th,o)=>async(u,v)=>{o=o||{};const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;tone(520,0,.5,"sawtooth",.06,1500);
 await Promise.all(ts.map(async(te,i)=>{await sl(i*120);const T=ctr(te),{e,g}=nLine("beam",A,T,th||10);e.style.background=`linear-gradient(90deg,transparent,${col},#fff)`;e.style.boxShadow=`0 0 14px ${col}`;
  await nA(e,[{transform:`rotate(${g}deg) scaleX(0)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1,offset:.35},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1,offset:.7},{transform:`rotate(${g}deg) scaleX(1)`,opacity:0}],{duration:o.dur||500});e.remove();nRing(T,col,3);nShake(te)}));sfxThwack();await sl(150)};
const drop=(emo,col,sz)=>async(u,v)=>{const{a,ts}=TGT(u,v);if(!ts.length)return;
 await Promise.all(ts.map(async(te,i)=>{await sl(i*140);const T=ctr(te),e=nEl("emo",T.x-sz/2,T.y-sz/2,sz,sz,`font-size:${sz*.85}px`);e.textContent=emo;
  await nA(e,[{transform:"translateY(-220px) scale(.6)",opacity:0},{transform:"translateY(0) scale(1.1)",opacity:1,offset:.7},{transform:"translateY(0) scale(1.5)",opacity:0}],{duration:560,easing:"ease-in"});e.remove();nRing(T,col,2.6);nShake(te);noise(0,.2,.25)}));sfxThwack();await sl(150)};
const auraS=(emo,col,sup)=>async(u,v)=>{const{a,A,ts}=(sup?SUP:TGT)(u,v);const L=sup?ts:[a];if(!a)return;tone(660,0,.4,"sine",.1,1100);
 L.forEach((e,i)=>{if(!e)return;const T=ctr(e);nGlow(e,col,600);nPop(T,emo,46,700,-24);nRing(T,col,2.2)});await sl(650)};
const dash=(col,len)=>async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);sfxSwing();nDash(a,A,T,.8,420);await sl(220);
 nSlC(T,-30,len||110,7,"");nRing(T,col);nShake(ts[0]);sfxThwack();await sl(260)};
const ghostOf=(a)=>{const c=a.cloneNode(true),r=a.getBoundingClientRect();c.style.cssText=`position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;pointer-events:none;z-index:60;opacity:0`;document.body.appendChild(c);return c};
const ringsAt=(T,col,n)=>{for(let i=0;i<n;i++){const e=nEl("frring",T.x-40,T.y-22,80,44,`--c:${col}`);nA(e,[{transform:`rotate(${i*60}deg) scale(.2)`,opacity:0},{transform:`rotate(${i*60+30}deg) scale(1)`,opacity:1,offset:.3},{transform:`rotate(${i*60+160}deg) scale(1)`,opacity:1,offset:.8},{transform:`rotate(${i*60+200}deg) scale(1.2)`,opacity:0}],{duration:900}).then(()=>e.remove())}};
const shieldAt=(T,s)=>{const e=nEl("frshield",T.x-s/2,T.y-s/2,s,s);nA(e,[{transform:"scale(.3)",opacity:0},{transform:"scale(1)",opacity:1,offset:.25},{transform:"scale(1.04)",opacity:1,offset:.75},{transform:"scale(1.15)",opacity:0}],{duration:700}).then(()=>e.remove())};

Object.assign(NV,{
 frhit:dash("#fff",90),frdagger:dash("#cfd6ff",120),frexec:dash("#ff6a6a",200),frslash:dash("#e8f0ff",140),frfist:dash("#ffd9a0",70),frdouble:async(u,v)=>{
  const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]),g=ghostOf(a);sfxSwing();
  await nA(g,[{opacity:0,transform:"scale(.6)"},{opacity:.8,transform:"scale(1)"}],{duration:260});g.style.left=(T.x+60-g.offsetWidth/2)+"px";g.style.top=(T.y-g.offsetHeight/2)+"px";
  nDash(g,{x:T.x+60,y:T.y},T,.7,380);await sl(200);nSlC(T,20,130,8,"");nRing(T,"#ffd34a");nShake(ts[0]);sfxThwack();await nA(g,[{opacity:.8},{opacity:0}],{duration:300});g.remove()},
 frflurry:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);a.animate([{transform:"none"},{transform:`translate(${(T.x-A.x)*.6}px,${(T.y-A.y)*.6-70}px)`,offset:.4},{transform:`translate(${(T.x-A.x)*.7}px,${(T.y-A.y)*.7}px)`,offset:.8},{transform:"none"}],{duration:900});
  await sl(380);for(let i=0;i<3;i++){nSlC(T,-30+i*30,100,7,"");nRing(T,"#fff");nShake(ts[0]);sfxThwack();await sl(160)}await sl(250)},
 frvanish:async(u,v)=>{const a=uEl(u);if(!a)return;const A=ctr(a);tone(900,0,.25,"sine",.1,300);
  await a.animate([{opacity:1,filter:"none"},{opacity:0,filter:"blur(6px)",offset:.3},{opacity:0,offset:.7},{opacity:1,filter:"none"}],{duration:1000}).finished.catch(()=>{});nRing(A,"#9fd8ff");await sl(120)},
 frblitz:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]),dx=T.x-A.x,dy=T.y-A.y;sfxSwing();
  await a.animate([{opacity:1},{opacity:0,offset:.15},{opacity:0,transform:`translate(${dx}px,${dy-70}px)`,offset:.45},{opacity:1,transform:`translate(${dx}px,${dy-70}px)`,offset:.5},{opacity:1,transform:`translate(${dx}px,${dy-70}px)`,offset:.72},{opacity:0,transform:`translate(${dx}px,${dy-70}px)`,offset:.78},{opacity:0,transform:"none",offset:.88},{opacity:1,transform:"none"}],{duration:1300}).finished.catch(()=>{});
  nSlC(T,-20,200,9,"");nFlash("#ffe9a0",.35);nRing(T,"#ffe27a",3);nShake(ts[0]);sfxThwack();await sl(220)},
 frrock:proj("🪨","#a8896a",{sz:34}),frpetal:proj("💠","#cfd8e6",{n:3,gap:80,dur:360}),frwater:proj("💧","#6ec3ff"),frmproj:proj("🔮","#c58cff"),fricespike:proj("🧊","#a8e6ff",{n:3,gap:80,dur:380}),
 frbullets:proj("🪨","#a8896a",{n:6,gap:55,dur:260,sz:20,rot:90}),
 frwblade:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!ts.length)return;const T=ctr(ts[0]);sfxSwing();const e=nEl("emo",A.x-22,A.y-22,44,44,"font-size:40px");e.textContent="🌊";
  await nA(e,[{transform:"scale(.4) rotate(0)",opacity:1},{transform:`translate(${T.x-A.x}px,${T.y-A.y}px) scale(1.6) rotate(180deg)`,opacity:1}],{duration:420,easing:"ease-in"});e.remove();nSlC(T,10,150,10,"");nRing(T,"#6ec3ff",3);nShake(ts[0]);sfxThwack();await sl(200)},
 frflood:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!ts.length)return;const T=ctr(ts[0]);
  for(const s of[1,3]){const e=nEl("emo",A.x-20*s,A.y-20*s,40*s,40*s,`font-size:${34*s}px`);e.textContent="💧";tone(300,0,.4,"sine",.1,s>1?900:600);
   await nA(e,[{transform:"scale(.2)",opacity:.6},{transform:"scale(1)",opacity:1,offset:.35},{transform:`translate(${T.x-A.x}px,${T.y-A.y}px) scale(1)`,opacity:1}],{duration:s>1?800:520,easing:"ease-in"});e.remove();nRing(T,"#3aa0ff",s>1?5:2.5);nShake(ts[0]);sfxThwack()}await sl(250)},
 friceP:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const e=nEl("emo",A.x-30,A.y-60,60,80,"font-size:64px");e.textContent="🧊";
  await nA(e,[{transform:"translateY(40px) scale(.2)",opacity:0},{transform:"translateY(0) scale(1.2)",opacity:1,offset:.5},{transform:"translateY(0) scale(1.2)",opacity:1}],{duration:500});
  await Promise.all(ts.map(async te=>{const T=ctr(te);nRing(T,"#bfeaff",3.4);nBurst(T,14,70);nPop(T,"❄️",54,600);nShake(te)}));e.remove();sfxThwack();await sl(300)},
 frheal:auraS("💚","#7dffa6",true),frbuff:auraS("⬆️","#ffe27a",true),frclean:auraS("✨","#fff3a0",true),frsleep:auraS("💤","#a8c8ff",true),frcube:auraS("🔷","#7fd8ff",true),frgrim:auraS("📖","#ffd9a0",true),fraura:auraS("✨","#fff","",false),
 frbarrier:async(u)=>{const a=uEl(u);if(!a)return;shieldAt(ctr(a),120);tone(500,0,.5,"sine",.1,1000);await sl(700)},
 frwall:async(u,v)=>{const a=uEl(u);if(!a)return;const A=ctr(a),E=FOE(u).map(uEl).filter(Boolean),y=E.length?(A.y+ctr(E[0]).y)/2:A.y-120,e=nEl("frwallfx",innerWidth*.08,y-26,innerWidth*.84,52);tone(110,0,.6,"square",.12,60);noise(0,.5,.25);
  await nA(e,[{transform:"scaleY(0)",opacity:1},{transform:"scaleY(1)",opacity:1,offset:.3},{transform:"scaleY(1)",opacity:1,offset:.85},{transform:"scaleY(1)",opacity:0}],{duration:1500});e.remove()},
 frcage:async(u,v)=>{const{a,ts}=TGT(u,v);if(!ts.length)return;await Promise.all(ts.map(async te=>{const T=ctr(te),e=nEl("frcagefx",T.x-40,T.y-55,80,110);noise(0,.3,.25);
  await nA(e,[{transform:"translateY(60px) scaleY(.1)",opacity:0},{transform:"translateY(0) scaleY(1)",opacity:1,offset:.3},{transform:"translateY(0) scaleY(1)",opacity:1,offset:.85},{opacity:0}],{duration:1100});e.remove()}))},
 frgiant:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]),e=nEl("emo",A.x-20,A.y-90,40,40,"font-size:36px");e.textContent="🪨";
  await nA(e,[{transform:"scale(.4)"},{transform:"scale(3.2)",offset:.6},{transform:"scale(3.2)"}],{duration:700});sfxSwing();
  const p=nA(e,[{transform:"scale(3.2)"},{transform:`translate(${T.x-A.x}px,${T.y-A.y+90}px) scale(3.4)`}],{duration:420,easing:"ease-in"});await p;e.remove();nRing(T,"#a8896a",4);nFlash("#d8c09a",.3);nShake(ts[0]);sfxThwack();shieldAt(A,110);await sl(500)},
 frfield:async(u,v)=>{const a=uEl(u);if(!a)return;const A=ctr(a);for(let i=0;i<14;i++){const e=nEl("emo",A.x-14+(Math.random()*240-120),A.y-14+(Math.random()*120-40),28,28,"font-size:24px");e.textContent=["🌸","🌼","💠","🌺"][i%4];nA(e,[{transform:"scale(0) rotate(0)",opacity:0},{transform:"scale(1.2) rotate(40deg)",opacity:1,offset:.35},{transform:"scale(1) rotate(60deg)",opacity:1,offset:.8},{opacity:0}],{duration:1100,delay:i*40}).then(()=>e.remove())}
  tone(700,0,.6,"sine",.08,1200);await sl(1000)},
 frblades:async(u,v)=>{const{ts}=TGT(u,v);if(!ts.length)return;const T=ctr(ts[0]);for(let r=0;r<3;r++){for(let i=0;i<8;i++){const an=i/8*Math.PI*2+r*.3,d=90-r*28,e=nEl("emo",T.x-12,T.y-12,24,24,"font-size:22px");e.textContent="💠";
   nA(e,[{transform:`translate(${Math.cos(an)*d}px,${Math.sin(an)*d}px) rotate(0)`,opacity:1},{transform:`translate(0,0) rotate(540deg)`,opacity:0}],{duration:520,easing:"ease-in"}).then(()=>e.remove())}
   await sl(300);nRing(T,"#cfd8e6",2);nShake(ts[0]);sfxThwack()}await sl(200)},
 frconf:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);nDash(a,A,T,.75,420);await sl(220);nGlow(ts[0],"#4da3ff",900);nPop(T,"💫",50,800,-20);nRing(T,"#4da3ff");sfxThwack();await sl(500)},
 frorbs:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const O=[];for(let i=0;i<8;i++){const an=i/8*Math.PI*2,e=nEl("emo",A.x-14,A.y-14,28,28,"font-size:26px");e.textContent="🔴";O.push(e);
   nA(e,[{transform:"translate(0,0) scale(.2)",opacity:0},{transform:`translate(${Math.cos(an)*70}px,${Math.sin(an)*50}px) scale(1.3)`,opacity:1}],{duration:600,easing:"ease-out"})}
  tone(300,0,.7,"sine",.1,900);await sl(750);await Promise.all(O.map(async(e,i)=>{const T=ctr(ts[i%ts.length]);await sl(i*60);await nA(e,[{transform:e.style.transform||"none"},{transform:`translate(${T.x-A.x}px,${T.y-A.y}px) scale(1.6)`,opacity:1}],{duration:380,easing:"ease-in"});e.remove();nRing(T,"#ff4a4a");}));ts.forEach(nShake);sfxThwack();await sl(250)},
 frmult:async(u)=>{const a=uEl(u);if(!a)return;const A=ctr(a);const g=ghostOf(a);tone(500,0,.5,"sine",.1,900);
  a.animate([{transform:"none"},{transform:"translateX(-24px)"},{transform:"none"}],{duration:700});g.style.opacity=".9";await nA(g,[{transform:"translateX(0)",opacity:.9},{transform:"translateX(26px)",opacity:.9,offset:.5},{transform:"translateX(26px)",opacity:0}],{duration:900});g.remove();nRing(A,"#c58cff",3);await sl(200)},
 frsorg:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!ts.length)return;tone(740,0,.5,"triangle",.08,300);ts.forEach(te=>{ringsAt(ctr(te),"#ffe27a",2)});await sl(950);ts.forEach(nShake);sfxThwack();await sl(150)},
 frlight:beam("#ffe84a",8,{dur:420}),frstorm:async(u,v)=>{const{ts}=TGT(u,v);if(!ts.length)return;noise(0,.7,.3);
  await Promise.all(ts.map(async(te,i)=>{await sl(i*130);const T=ctr(te),e=nEl("beam",T.x-5,0,10,T.y,"transform-origin:50% 0;background:linear-gradient(#fff,#ffe84a);box-shadow:0 0 16px #ffe84a");
   await nA(e,[{transform:"scaleY(0)",opacity:1},{transform:"scaleY(1)",opacity:1,offset:.3},{opacity:0}],{duration:420});e.remove();nRing(T,"#ffe84a",3);nShake(te);nFlash("#fff7b0",.2)}));sfxThwack();await sl(150)},
 frtornado:async(u,v)=>{const{ts}=TGT(u,v);if(!ts.length)return;const T=ctr(ts[0]),e=nEl("emo",T.x-40,T.y-50,80,100,"font-size:80px");e.textContent="🌪️";tone(200,0,.9,"sawtooth",.08,500);
  await nA(e,[{transform:"scale(.2) rotate(0)",opacity:0},{transform:"scale(1) rotate(360deg)",opacity:1,offset:.3},{transform:"scale(1.2) rotate(1080deg)",opacity:1,offset:.85},{transform:"scale(1.3) rotate(1260deg)",opacity:0}],{duration:1100});e.remove();nShake(ts[0]);await sl(150)},
 frwings:async(u)=>{const a=uEl(u);if(!a)return;const A=ctr(a);[-1,1].forEach(s=>{const e=nEl("emo",A.x-30+s*38,A.y-34,60,60,"font-size:54px");e.textContent="🪽";e.style.filter="brightness(.15)";nA(e,[{transform:`scale(.1) scaleX(${-s})`,opacity:0},{transform:`scale(1.3) scaleX(${-s})`,opacity:1,offset:.4},{transform:`scale(1.2) scaleX(${-s})`,opacity:1,offset:.85},{opacity:0}],{duration:1100}).then(()=>e.remove())});nGlow(a,"#2a2a40",900);tone(250,0,.7,"sine",.08,700);await sl(1000)},
 frwingslash:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);sfxSwing();nDash(a,A,{x:T.x-50,y:T.y},.9,520);await sl(260);for(let i=0;i<2;i++){nSlC(T,-35+i*70,170,9,"");await sl(120)}nFlash("#222",.3);nRing(T,"#444",3);nShake(ts[0]);sfxThwack();await sl(280)},
 frtelek:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!ts.length)return;await Promise.all(ts.map(async(te,i)=>{const T=ctr(te);for(let j=0;j<4;j++){const e=nEl("emo",A.x-12,A.y-12-j*8,24,24,"font-size:22px");e.textContent=["🪨","🧱","🪨","🔹"][j];nA(e,[{transform:"translate(0,0)",opacity:1},{transform:`translate(${(T.x-A.x)*.4}px,${(T.y-A.y)*.4-50}px) rotate(120deg)`,opacity:1,offset:.5},{transform:`translate(${T.x-A.x}px,${T.y-A.y}px) rotate(300deg)`,opacity:1}],{duration:560,delay:i*90+j*60,easing:"ease-in"}).then(()=>e.remove())}
  await sl(700+i*90);nRing(T,"#c58cff",2.6);nShake(te)}));sfxThwack();await sl(150)},
 frhypno:async(u,v)=>{const{ts}=TGT(u,v);if(!ts.length)return;const T=ctr(ts[0]);nPop(T,"👁️",70,1000,-10);ringsAt(T,"#ff7ad9",3);tone(400,0,.8,"sine",.08,200);await sl(1000)},
 frboulders:async(u,v)=>{const{ts}=TGT(u,v);if(!ts.length)return;await Promise.all(ts.map(async(te,i)=>{await sl(i*180);const T=ctr(te),e=nEl("emo",T.x-40,T.y-40,80,80,"font-size:76px");e.textContent="🪨";
  await nA(e,[{transform:"translateY(-300px) scale(1)",opacity:1},{transform:"translateY(0) scale(1.1)",opacity:1,offset:.8},{transform:"translateY(0) scale(1.6)",opacity:0}],{duration:640,easing:"ease-in"});e.remove();nRing(T,"#a8896a",4);nShake(te);noise(0,.35,.3)}));sfxThwack();await sl(200)},
 frdrill:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]),{e,g}=nLine("beam",A,T,16);e.style.background="repeating-linear-gradient(90deg,#c9a27a 0 10px,#8a6a4a 10px 20px)";
  tone(300,0,.6,"sawtooth",.07,900);await nA(e,[{transform:`rotate(${g}deg) scaleX(0)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1,offset:.5},{transform:`rotate(${g}deg) scaleX(1)`,opacity:0}],{duration:650});e.remove();nPop(T,"🌀",64,500);nRing(T,"#c9a27a",3);nShake(ts[0]);sfxThwack();await sl(200)},
 frreel:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);nDash(a,A,T,.7,500);await sl(300);for(let i=0;i<5;i++){nSlC(T,-60+i*30,140,6,"");await sl(70)}nRing(T,"#fff",3.4);nShake(ts[0]);sfxThwack();await sl(250)},
 /* GIF fournis : Zoltraak, continu, barrage, Judrajim, Vollzanbel, Zoltraak ultime */
 frzol:async(u,v)=>{await Promise.all([gif("zoltraak.gif",1500,330),beam("#bfe6ff",12,{dur:480})(u,v).then(()=>0)])},
 frzolc:async(u,v)=>{await Promise.all([gif("continu.gif",2200,330),(async()=>{await sl(500);for(let i=0;i<3;i++)await beam("#bfe6ff",8,{dur:380})(u,v)})()])},
 frzolb:async(u,v)=>{await gif("barrage.gif",1500,400,null,null);await beam("#e8f6ff",18,{dur:600})(u,v)},
 frfzol:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const T=ctr(ts[0]);nRune(A,90);a.animate([{transform:"none"},{transform:"translate(14px,-18px)"},{transform:"translate(-14px,10px)"},{transform:"none"}],{duration:900});await sl(300);
  for(let i=0;i<3;i++){const P0={x:T.x+Math.cos(i*2.1)*110,y:T.y+Math.sin(i*2.1)*80},{e,g}=nLine("beam",P0,T,9);e.style.background="linear-gradient(90deg,transparent,#bfe6ff,#fff)";
   nA(e,[{transform:`rotate(${g}deg) scaleX(0)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1,offset:.4},{opacity:0}],{duration:360}).then(()=>e.remove());nRune(P0,34);await sl(200);nRing(T,"#bfe6ff",2.4);nShake(ts[0]);tone(700,0,.15,"sine",.1,1400)}await sl(250)},
 frpoly:async()=>{},
 frjudra:async(u,v)=>{const{ts}=TGT(u,v);await Promise.all([gif("judrajim.gif",2200,330),(async()=>{await sl(900);await Promise.all(ts.map(async(te,i)=>{await sl(i*120);const T=ctr(te),e=nEl("beam",T.x-5,0,10,T.y,"transform-origin:50% 0;background:linear-gradient(#fff,#b46bff);box-shadow:0 0 16px #b46bff");await nA(e,[{transform:"scaleY(0)",opacity:1},{transform:"scaleY(1)",opacity:1,offset:.3},{opacity:0}],{duration:420});e.remove();nRing(T,"#b46bff",3);nShake(te)}));sfxThwack()})()])},
 frvoll:async(u,v)=>{const{ts}=TGT(u,v);await Promise.all([gif("vollzanbel.gif",1500,300),(async()=>{await sl(700);if(ts[0]){const T=ctr(ts[0]);nFlash("#7a0010",.6);nPop(T,"🔥",110,800,-30);nBurst(T,18,100);nRing(T,"#c1121f",4);nShake(ts[0]);sfxThwack()}})()])},
 frzolu:async(u,v)=>{const{a,A,ts}=TGT(u,v);await gif("zolult.gif",1800,400);if(a&&ts[0]){const T=ctr(ts[0]),{e,g}=nLine("beam",A,T,24);e.style.background="linear-gradient(90deg,#000,#222,#000)";e.style.boxShadow="0 0 20px #000,0 0 36px #6b5b8a";
  await nA(e,[{transform:`rotate(${g}deg) scaleX(0)`,opacity:1},{transform:`rotate(${g}deg) scaleX(1)`,opacity:1,offset:.4},{opacity:0}],{duration:600});e.remove();nFlash("#111",.5);nRing(T,"#000",4);nShake(ts[0]);sfxThwack()}},
 frblackhole:async(u,v)=>{const{a,A,ts}=TGT(u,v);if(!a||!ts.length)return;const C=ts.reduce((s,e)=>{const c=ctr(e);return{x:s.x+c.x/ts.length,y:s.y+c.y/ts.length}},{x:0,y:0}),h=nEl("frhole",C.x-10,C.y-10,20,20);
  tone(120,0,1.6,"sine",.14,40);await nA(h,[{transform:"scale(0) rotate(0)",opacity:0},{transform:"scale(8) rotate(180deg)",opacity:1}],{duration:700,easing:"ease-out"});
  const anims=ts.map(te=>{const T=ctr(te);return te.animate([{transform:"none"},{transform:`translate(${C.x-T.x}px,${C.y-T.y}px) rotate(540deg) scale(.3)`,offset:.45},{transform:`translate(${C.x-T.x}px,${C.y-T.y}px) rotate(1080deg) scale(.3)`,offset:.75},{transform:"none"}],{duration:1600,easing:"ease-in-out"}).finished.catch(()=>{})});
  await sl(1150);nFlash("#d8c8ff",.5);nRing(C,"#b9a6e8",6);ts.forEach(te=>nRing(ctr(te),"#fff",3));noise(0,.5,.35);await Promise.all(anims);nA(h,[{opacity:1},{transform:"scale(0)",opacity:0}],{duration:300}).then(()=>h.remove());await sl(150)},
 frrain:async(f)=>{rainOn();await gif("rain.gif",2600,300)},
 frheight:async(u,v,a,dead)=>{ /* appelé par la file : (Frieren, clé, victime, victime morte ?) */
  await gif("height.gif",1500,420);nFlash("#fff",.35);const e=a&&uEl(a);if(e){const T=ctr(e);noise(0,.6,.4);tone(80,0,.6,"square",.2,30);
   await e.animate([{transform:"none",opacity:1},{transform:`translate(${(Math.random()<.5?-1:1)*innerWidth*.7}px,-260px) rotate(720deg) scale(.4)`,opacity:dead?0:1,offset:.7},{transform:"none",opacity:dead?0:1}],{duration:1000,easing:"ease-in"}).finished.catch(()=>{});nRing(T,"#fff",3)}rb()},
 frdenform:async(d)=>{const e=uEl(d);if(!e)return;const T=ctr(e);nGlow(e,"#fff",900);nFlash("#fff",.5);nPop(T,"👊",64,900,-24);nRing(T,"#fff",3);tone(300,0,.6,"sine",.1,900);await sl(700);rb()}
});
})();
