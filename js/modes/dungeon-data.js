/* =====================================================================
   DOUBLE DONJON — DONNÉES (chargé juste avant dungeon.js, voir accounts.js)
   C'est ICI qu'on ajoute / règle du contenu, sans toucher à la logique :
     · CFG      : réglages (difficulté, récompenses…)
     · BOSSES   : les boss et mini-boss (voir le mode d'emploi juste au-dessus de la liste)
     · BL       : les bénédictions (améliorations temporaires de la partie)
     · ITM      : les objets du donjon
     · SHOP     : boutique du donjon (médaillons) — vide pour le moment
   Les événements (EV) sont dans dungeon.js car ils modifient directement la partie.
   ===================================================================== */
(function(){
"use strict";
const CFG={
 rooms:20,
 /* puissance des ennemis d'une salle : base + step × (salle − 1)   (même échelle que scU de game.js) */
 base:.6,step:.065,
 eliteK:1.45,                    /* multiplicateur du chef d'un combat d'élite */
 miles:[5,10,15,20],             /* salles de palier : les récompenses en attente y sont validées */
 /* récompenses « en attente » gagnées par salle vaincue (validées au prochain palier, perdues en cas de défaite avant) */
 pend:{combat:r=>5+r,elite:r=>10+2*r,mini:r=>25+2*r,boss:r=>50+3*r,treasure:r=>8+r,event:r=>0},
 pendEm:{elite:2,mini:6,boss:11},
 pendMed:{mini:2,boss:5},
 coins:{combat:r=>10+2*r,elite:r=>22+3*r,mini:r=>40+4*r,boss:r=>70+5*r},
 /* première victoire d'un palier (une seule fois par compte) : [💎, 💚, médaillons] */
 first:{5:[50,20,5],10:[100,40,10],15:[150,60,10],20:[300,160,40]},
 invCap:3,                       /* exemplaires max de chaque objet */
 invTotal:8,                     /* objets max au total */
 /* rareté des ennemis par salle (indices de RAR dans dungeon.js : 0 N · 1 R · 2 SR · 3 SSR · 4 UR · 5 LR) */
 rar:[0,0,0,1,1,1,2,2,2,3,3,3,3,4,4,4,4,4,4,4],
 /* rang affiché pour chaque salle (flavor Solo Leveling) */
 rank:["E","E","E","E","D","D","D","D","C","C","C","C","B","B","B","B","A","A","A","S"]
};

/* =====================================================================
   DIFFICULTÉS — "norm" reprend exactement les réglages de CFG (ancien donjon).
   rw : multiplicateur des 💎/💚 · mm : des 🏅 · gm : du butin d'équipement
   slots : salle de boss → liste de boss (champ room de BOSSES) dans laquelle tirer
   gear : palier → rareté mini de la pièce de 1re victoire (1 = SR, 2 = SSR)
   ===================================================================== */
const span=(...l)=>l.flatMap(([v,n])=>Array(n).fill(v));
const DIFFS={
 easy:{id:"easy",n:"Facile",ic:"🟢",rooms:10,base:.45,step:.045,miles:[5,10],rw:.5,mm:.5,gm:.6,
  first:{5:[20,10,2],10:[60,30,6]},gear:{},slots:{5:5,10:10},
  rar:span([0,4],[1,3],[2,3]),rank:span(["E",5],["D",4],["C",1])},
 norm:{id:"norm",n:"Normal",ic:"🔵",rooms:CFG.rooms,base:CFG.base,step:CFG.step,miles:CFG.miles,rw:1,mm:1,gm:1,
  first:CFG.first,gear:{10:1,20:2},slots:{5:5,10:10,15:15,20:20},rar:CFG.rar,rank:CFG.rank},
 hard:{id:"hard",n:"Difficile",ic:"🔴",rooms:50,base:.8,step:.055,miles:[5,10,15,20,25,30,35,40,45,50],rw:1.2,mm:1.2,gm:1.3,
  first:{10:[100,40,10],20:[200,80,20],30:[300,120,30],40:[400,160,40],50:[800,400,80]},gear:{20:1,40:2,50:2},
  slots:{5:5,10:10,15:15,20:10,25:5,30:15,35:15,40:10,45:5,50:20},
  rar:span([0,2],[1,3],[2,5],[3,10],[4,23],[5,7]),
  rank:span(["E",4],["D",4],["C",6],["B",6],["A",10],["S",10],["SS",9],["SSS",1])}
};
const diffOf=r=>DIFFS[r&&r.diff]||DIFFS.norm;

/* ---------- Pièges à éviter : cartes qui ne servent jamais d'ennemis normaux ---------- */
const NOMOB=new Set(["Sung Jin Woo","Beru","Goto Ryuji","Cha Hae-In","Wolbach","Serie","Spiegel","Megumin","Frieren"]);

/* ---------- Cartes supplémentaires (soldats d'ombre : absents du gacha, utilisables comme boss/escortes) ---------- */
const EXTRA={
 "Igris":{n:"Igris",e:"🗡️",r:"SR",a:5,h:5,b:2,kit:1,s:"🗡️"},
 "Iron":{n:"Iron",e:"🛡️",r:"SR",a:5,h:5,b:2,kit:1,s:"🛡️"},
 "Tank":{n:"Tank",e:"🐻",r:"SR",a:5,h:5,b:2,kit:1,s:"🐻"},
 "Tusk":{n:"Tusk",e:"🧙",r:"SR",a:5,h:5,b:2,kit:1,s:"🧙"},
 "Kaisel":{n:"Kaisel",e:"🐉",r:"SR",a:5,h:5,b:2,kit:1,s:"🐉"},
 "Fourmis de l’ombre":{n:"Fourmis de l’ombre",e:"🐜",r:"SR",a:5,h:5,b:2,kit:1,s:"🐜"}
};

/* =====================================================================
   BOSS — COMMENT EN AJOUTER UN
   Ajoute un objet dans BOSSES (ou appelle DJ.addBoss({...}) depuis un autre fichier) :
   {id:"mon-boss",            identifiant unique
    room:10,                  salle où il peut apparaître (5, 10, 15 ou 20 — un boss est tiré au hasard parmi ceux de la salle)
    t:"boss",                 "mini" (mini-boss) ou "boss"
    final:1,                  (facultatif) boss final de la salle 20
    nm:"Nom affiché", sub:"Sous-titre de l'intro", ic:"👑", col:"#ff3d6f",   couleur de l'intro
    pm:1.2,                   multiplicateur de puissance en plus de celui de la salle
    mx:{atk:1.5},             (facultatif) autres réglages
    team:[                    1er = le boss (marqué BOSS) ; les suivants = escorte
      {c:"Nom de carte", k:1.5, mech:[ … mécaniques … ], mv:{2:{aoe:6,imm:.3}} }
    ],
    rw:{d:0,em:0,med:0}}      (facultatif) récompenses exclusives en plus (en attente → validées au palier)
   c = nom d'une carte du jeu (POOL) ou d'une carte de EXTRA ci-dessus. mv = retouches des techniques du boss :
   {0:{…},1:{…},2:{…}} fusionné dans sa technique (champs du moteur : pw, aoe, hits, imm, sl, brn, crit, pen…).
   Mécaniques (mech) disponibles :
     {t:"enr",at:.5,atk:.3,spd:.15}                   fureur sous 50 % de PV (stats en hausse)
     {t:"pulse",every:3,start:2,pct:.1,nm:"…",col:""}  onde : retire pct % des PV max à toute l'équipe
     {t:"shd",every:2,pct:.06}                         bouclier de pct % des PV max tous les N tours
     {t:"sum",every:3,max:2,card:"…",k:.9}             invoque un sbire tous les N tours (max à la fois)
     {t:"ph2",at:.5,heal:.12,shd:.15,atk:.25,nm:"…"}   2e phase : soin, bouclier et bonus d'attaque
     {t:"reg",pct:.03}                                 regagne pct % de ses PV chaque tour
     {t:"slow",every:3,v:25,nm:"…"}                    ralentit toute l'équipe (v %) 2 tours
   ===================================================================== */
const BOSSES=[
 /* ---- Salle 5 : mini-boss ---- */
 {id:"igris",room:5,t:"mini",nm:"Igris, le Chevalier Rouge",sub:"Gardien du premier portail",ic:"🗡️",col:"#ff3d3d",pm:1.1,
  team:[{c:"Igris",k:1.5,mech:[{t:"enr",at:.5,atk:.3,spd:.2}]},{c:"Fourmis de l’ombre",k:1},{c:"Fourmis de l’ombre",k:1}]},
 {id:"tank",room:5,t:"mini",nm:"Tank, l’Ours des Glaces",sub:"Le froid du donjon",ic:"🐻",col:"#6fd3ff",pm:1.1,
  team:[{c:"Tank",k:1.5,mech:[{t:"slow",every:3,v:25,nm:"Souffle glacial"}]},{c:"Iron",k:1}]},
 /* ---- Salle 10 : boss intermédiaire ---- */
 {id:"goto",room:10,t:"boss",nm:"Ryuji Goto, Roi des Chasseurs",sub:"Le chasseur le plus craint du Japon",ic:"🐚",col:"#8a5cff",pm:1.2,
  team:[{c:"Goto Ryuji",k:1.5,mech:[{t:"shd",every:2,pct:.05},{t:"enr",at:.5,atk:.3,spd:.1}],mv:{2:{aoe:6}}},{c:"Ma Dongwook",k:1},{c:"Baek Yoonho",k:1}]},
 {id:"chahaein",room:10,t:"boss",nm:"Cha Hae-In, la Lame Éclair",sub:"Chasseuse de rang S",ic:"⚡",col:"#ffe84a",pm:1.2,
  team:[{c:"Cha Hae-In",k:1.5,mech:[{t:"pulse",every:3,start:2,pct:.08,nm:"Tempête de lames",col:"#ffe84a"},{t:"enr",at:.5,atk:.25,spd:.25}]},{c:"Choi Jong-in",k:1},{c:"Baek Yoonho",k:1}]},
 /* ---- Salle 15 : mini-boss (ou événement spécial) ---- */
 {id:"beru",room:15,t:"mini",nm:"Beru, le Roi des Fourmis",sub:"Le plus fidèle des soldats",ic:"🐜",col:"#b05aff",pm:1.15,
  team:[{c:"Beru",k:1.4,mech:[{t:"sum",every:3,max:2,card:"Fourmis de l’ombre",k:.9},{t:"enr",at:.5,atk:.3,spd:.15}]},{c:"Fourmis de l’ombre",k:1}]},
 {id:"garde",room:15,t:"mini",nm:"La Garde Royale des Ombres",sub:"Le trio du Monarque",ic:"🐉",col:"#5a7bff",pm:1.15,
  team:[{c:"Kaisel",k:1.45,mech:[{t:"pulse",every:3,start:3,pct:.07,nm:"Souffle des ténèbres",col:"#7a5cff"}]},{c:"Tusk",k:1.1},{c:"Igris",k:1.1}]},
 /* ---- Salle 20 : boss final ---- */
 {id:"sjw",room:20,t:"boss",final:1,nm:"Sung Jin-Woo, le Monarque des Ombres",sub:"Debout. Arise.",ic:"🌑",col:"#8a2bff",pm:1.25,
  team:[{c:"Sung Jin Woo",k:1.55,mech:[
   {t:"pulse",every:4,start:3,pct:.1,nm:"Domaine du Monarque",col:"#8a2bff"},
   {t:"ph2",at:.5,heal:.12,shd:.15,atk:.25,nm:"Éveil du Monarque"},
   {t:"shd",every:3,pct:.04}]}],
  rw:{med:10}}
];
function addBoss(b){if(b&&b.id&&!BOSSES.some(x=>x.id==b.id))BOSSES.push(b)}

/* =====================================================================
   BÉNÉDICTIONS — r : C commune · R rare · E épique · L légendaire (extrêmement rare)
   mx : niveau maximum · fx(f,s) : ajoute l'effet au tableau f pour s niveaux · d(s) : description du niveau s
   Champs de f lus par dungeon.js : dmg red regen hpp spd ultc crit critd lr vamp pen boss thorn bloodl sh0 ult start rev loot
   ===================================================================== */
const BL={
 force:{n:"Force du Monarque",ic:"🗡️",r:"C",mx:5,d:s=>`+${20*s} % de dégâts infligés`,fx:(f,s)=>{f.dmg+=.2*s}},
 aegis:{n:"Protection dimensionnelle",ic:"🛡️",r:"C",mx:4,d:s=>`−${15*s} % de dégâts reçus`,fx:(f,s)=>{f.red+=.15*s}},
 regen:{n:"Régénération",ic:"💚",r:"C",mx:4,d:s=>`Récupère ${5*s} % des PV max de l’équipe après chaque combat`,fx:(f,s)=>{f.regen+=.05*s}},
 vital:{n:"Vitalité du chasseur",ic:"❤️",r:"C",mx:4,d:s=>`+${15*s} % de PV max`,fx:(f,s)=>{f.hpp+=.15*s}},
 celer:{n:"Pas des ombres",ic:"💨",r:"C",mx:4,d:s=>`+${10*s} % de vitesse`,fx:(f,s)=>{f.spd+=.1*s}},
 energie:{n:"Énergie infinie",ic:"⚡",r:"R",mx:3,d:s=>`Jauge d’ultime nécessaire −${20*s} %`,fx:(f,s)=>{f.ultc+=.2*s}},
 instinct:{n:"Instinct meurtrier",ic:"💥",r:"R",mx:4,d:s=>`+${20*s} % de dégâts critiques et +${10*s} % de chances de critique`,fx:(f,s)=>{f.critd+=.2*s;f.crit+=.1*s}},
 rempart:{n:"Dernier rempart",ic:"🧱",r:"R",mx:3,d:s=>`Sous 20 % de PV : bouclier de ${25*s} % des PV max (1 fois par combat et par personnage)`,fx:(f,s)=>{f.lr+=.25*s}},
 morsure:{n:"Morsure d’ombre",ic:"🩸",r:"R",mx:3,d:s=>`Soigne ${8*s} % des dégâts infligés`,fx:(f,s)=>{f.vamp+=.08*s}},
 perfore:{n:"Lame perforante",ic:"🔱",r:"R",mx:3,d:s=>`Ignore ${15*s} % de la défense adverse`,fx:(f,s)=>{f.pen+=.15*s}},
 chasseur:{n:"Chasseur de boss",ic:"🎯",r:"R",mx:3,d:s=>`+${25*s} % de dégâts contre les boss et les élites`,fx:(f,s)=>{f.boss+=.25*s}},
 epines:{n:"Armure épineuse",ic:"🌵",r:"R",mx:3,d:s=>`Renvoie ${15*s} % des dégâts subis à l’attaquant`,fx:(f,s)=>{f.thorn+=.15*s}},
 soif:{n:"Soif de sang",ic:"🩸",r:"E",mx:2,d:s=>`Chaque ennemi vaincu : +${8*s} % de dégâts jusqu’à la fin du combat (cumulable)`,fx:(f,s)=>{f.bloodl+=.08*s}},
 voile:{n:"Voile d’ombre",ic:"🌫️",r:"E",mx:3,d:s=>`Bouclier de ${15*s} % des PV max au début de chaque combat`,fx:(f,s)=>{f.sh0+=.15*s}},
 tranchant:{n:"Double tranchant",ic:"⚔️",r:"E",mx:2,d:s=>`+${35*s} % de dégâts infligés mais +${15*s} % de dégâts reçus`,fx:(f,s)=>{f.dmg+=.35*s;f.red-=.15*s}},
 surcharge:{n:"Surcharge des ultimes",ic:"🌠",r:"E",mx:3,d:s=>`+${40*s} % de dégâts des ultimes`,fx:(f,s)=>{f.ult+=.4*s}},
 eveil:{n:"Éveil du chasseur",ic:"✨",r:"E",mx:3,d:s=>`Commence chaque combat avec ${40*s} % de jauge d’ultime`,fx:(f,s)=>{f.start+=.4*s}},
 domaine:{n:"Domaine du Monarque",ic:"👑",r:"L",mx:1,d:s=>`+40 % de dégâts infligés et −25 % de dégâts reçus`,fx:(f,s)=>{f.dmg+=.4;f.red+=.25}},
 souffle:{n:"Souffle de l’ombre",ic:"🌑",r:"L",mx:1,d:s=>`Un personnage qui tombe est ranimé une fois par combat avec 40 % de ses PV`,fx:(f,s)=>{f.rev=.4}},
 ouverture:{n:"Frappe d’ouverture",ic:"🏹",r:"C",mx:3,d:s=>`+${25*s} % de dégâts pendant le premier tour`,fx:(f,s)=>{f.open+=.25*s}},
 cupidite:{n:"Flair du pilleur",ic:"🪙",r:"C",mx:3,d:s=>`+${25*s} % de pièces gagnées dans le donjon`,fx:(f,s)=>{f.coin+=.25*s}},
 glaneur:{n:"Glaneur",ic:"🎒",r:"C",mx:3,d:s=>`+${15*s} % de chances de trouver un objet après un combat simple`,fx:(f,s)=>{f.drop+=.15*s}},
 executeur:{n:"Exécuteur",ic:"🪓",r:"R",mx:3,d:s=>`+${25*s} % de dégâts contre les ennemis sous 35 % de PV`,fx:(f,s)=>{f.exec+=.25*s}},
 sangfroid:{n:"Sang-froid",ic:"🧊",r:"R",mx:3,d:s=>`+${15*s} % de dégâts tant que le personnage est au-dessus de 80 % de PV`,fx:(f,s)=>{f.full+=.15*s}},
 bastion:{n:"Bastion",ic:"🏰",r:"R",mx:3,d:s=>`Sous 50 % de PV : −${12*s} % de dégâts reçus`,fx:(f,s)=>{f.low+=.12*s}},
 moisson:{n:"Moisson d’âmes",ic:"👻",r:"E",mx:2,d:s=>`Chaque ennemi vaincu soigne l’équipe de ${6*s} % des PV max`,fx:(f,s)=>{f.harv+=.06*s}},
 extraction:{n:"Extraction d’ombre",ic:"🫴",r:"E",mx:2,d:s=>`Après un mini-boss ou un boss : ${s==1?"un personnage K.O. revient":"tous les personnages K.O. reviennent"} avec 25 % de ses PV`,fx:(f,s)=>{f.raise+=s}},
 jugement:{n:"Jugement du Monarque",ic:"⚖️",r:"L",mx:1,d:s=>`+25 % de chances de critique et +50 % de dégâts critiques`,fx:(f,s)=>{f.crit+=.25;f.critd+=.5}},
 butin:{n:"Butin du Monarque",ic:"💰",r:"L",mx:1,d:s=>`+50 % de pièces, de diamants, d’émeraudes et de médaillons gagnés dans le donjon`,fx:(f,s)=>{f.loot+=.5}},
 roi:{n:"Roi des Ombres",ic:"🌌",r:"L",mx:1,d:s=>`+25 % de dégâts, +20 % de vitesse, jauge d’ultime −30 %`,fx:(f,s)=>{f.dmg+=.25;f.spd+=.2;f.ultc+=.3}}
};
/* probabilités de rareté selon l'origine de la proposition */
const BW={norm:{C:55,R:30,E:13,L:2},elite:{C:25,R:45,E:25,L:5},boss:{C:0,R:40,E:45,L:15},rare:{C:0,R:60,E:34,L:6},epic:{C:0,R:0,E:85,L:15}};
const RARN={C:"Commune",R:"Rare",E:"Épique",L:"Légendaire"};

/* =====================================================================
   OBJETS DU DONJON (inventaire limité, utilisables entre les salles)
   tg : "one" (choisir un personnage) · "all" (toute l'équipe) · "none"
   ===================================================================== */
const ITM={
 potion:{n:"Potion de soin",ic:"🧪",d:"Restaure 30 % des PV d’un personnage",tg:"one",cost:30,w:40},
 potion_g:{n:"Potion de groupe",ic:"⚗️",d:"Restaure 15 % des PV de toute l’équipe",tg:"all",cost:50,w:25},
 pierre:{n:"Pierre de résurrection",ic:"🔮",d:"Réanime un personnage K.O. avec 30 % de ses PV",tg:"one",cost:90,w:12},
 cristal:{n:"Cristal de puissance",ic:"💠",d:"+30 % de dégâts d’un personnage pendant 3 combats",tg:"one",cost:60,w:15},
 relique:{n:"Relique dimensionnelle",ic:"🌀",d:"Donne une bénédiction aléatoire",tg:"none",cost:120,w:8},
 ration:{n:"Ration de chasseur",ic:"🍖",d:"Restaure 30 % des PV de toute l’équipe",tg:"all",cost:85,w:12},
 elixir:{n:"Élixir royal",ic:"🏆",d:"Restaure tous les PV d’un personnage",tg:"one",cost:110,w:6},
 phenix:{n:"Plume de phénix",ic:"🪶",d:"Réanime tous les personnages K.O. avec 25 % de leurs PV",tg:"all",cost:170,w:4},
 talisman:{n:"Talisman de fureur",ic:"📿",d:"+20 % de dégâts pour l’équipe pendant 2 combats",tg:"all",cost:75,w:12,buff:{k:"dmg",v:.2,n:2}},
 parchemin:{n:"Parchemin de barrière",ic:"📜",d:"Bouclier de 30 % des PV max au prochain combat",tg:"all",cost:55,w:14,buff:{k:"sh0",v:.3,n:1}},
 sablier:{n:"Sablier brisé",ic:"⏳",d:"Jauge d’ultime à +60 % au début du prochain combat",tg:"all",cost:65,w:11,buff:{k:"start",v:.6,n:1}}
};

/* Améliorations vendues par le marchand (ciblent un personnage) */
const UPG={
 hp:{n:"Armure runique",ic:"🧿",d:"+12 % de PV max (un personnage, pour la partie)",cost:90},
 atk:{n:"Lame runique",ic:"🔪",d:"+12 % d’attaque et d’attaque spéciale (un personnage, pour la partie)",cost:90},
 spd:{n:"Bottes des ombres",ic:"👢",d:"+10 % de vitesse (un personnage, pour la partie)",cost:70}
};

/* Boutique du donjon (médaillons) : VIDE pour le moment. Format : {id,t:"item"|"skin"|"dia"|"em",ref,price,per?,cap?} */
const SHOP=[];

window.DJ={CFG,DIFFS,diffOf,BOSSES,BL,BW,RARN,ITM,UPG,SHOP,EXTRA,NOMOB,addBoss};
})();
