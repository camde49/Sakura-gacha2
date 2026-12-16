const ART={"Luna":{n:"carL",s:"carLs"},"Sena":{n:"carS",s:"carSs"},"Grenouille géante":{n:"carG",s:"carGs"},"Keith":{n:"carK",s:"carKs"},"Dust":{n:"carD",s:"carDs"},"Mitsurugi":{n:"carM",s:"carMs"},"Beldia":{n:"carB",s:"carBs"},"Yunyun":{n:"carY",s:"carYs"},"Chris":{n:"carC",s:"carCs"},"Eris":{n:"carE",s:"carEs"},"Vanir":{n:"carV",s:"carVs"},"Darkness":{n:"carDk",s:"carDks"},"Wiz":{n:"carW",s:"carWs"},"Aqua":{n:"carA",s:"carAs"},"Satou Kazuma":{n:"carZ",s:"carZs"},"Megumin":{n:"carR",s:"carRs"},"Wolbach":{n:"carWo",s:"carWos"},"Scharf":{n:"carFSc",s:"carFScs"},"Ehre":{n:"carFEh",s:"carFEhs"},"Richter":{n:"carFRi",s:"carFRis"},"Laufen":{n:"carFLa",s:"carFLas"},"Kanne":{n:"carFKa",s:"carFKas"},"Lawine":{n:"carFLw",s:"carFLws"},"Methode":{n:"carFMe",s:"carFMes"},"Land":{n:"carFLa2",s:"carFLa2s"},"Wirbel":{n:"carFWi",s:"carFWis"},"Denken":{n:"carFDe",s:"carFDes"},"Genau":{n:"carFGe",s:"carFGes"},"Sense":{n:"carFSe",s:"carFSes"},"Edel":{n:"carFEd",s:"carFEds"},"Fern":{n:"carFFe",s:"carFFes"},"Ubel":{n:"carFUb",s:"carFUbs"},"Frieren":{n:"carFFr",s:"carFFrs"},"Serie":{n:"carFSr",s:"carFSrs"},"Mari Ishida":{n:"carSoMa",s:"carSoMas"},"Minoru Hoshino":{n:"carSoMi",s:"carSoMis"},"Atsushi Kumamoto":{n:"carSoAt",s:"carSoAts"},"Hanekawa":{n:"carSoHa",s:"carSoHas"},"Ippei Izawa":{n:"carSoIp",s:"carSoIps"},"Kei":{n:"carSoKe",s:"carSoKes"},"Akari Shimizu":{n:"carSoAk",s:"carSoAks"},"Kenzo Tanaka":{n:"carSoKz",s:"carSoKzs"},"Tatsumi Fushijima":{n:"carSoTa",s:"carSoTas"},"Min Byung-Gyu":{n:"carSoMb",s:"carSoMbs"},"Ma Dongwook":{n:"carSoMd",s:"carSoMds"},"Choi Jong-in":{n:"carSoCj",s:"carSoCjs"},"Baek Yoonho":{n:"carSoBy",s:"carSoBys"},"Cha Hae-In":{n:"carSoCh",s:"carSoChs"},"Goto Ryuji":{n:"carSoGr",s:"carSoGrs"},"Sung Jin Woo":{n:"carSoSj",s:"carSoSjs"},"Beru":{n:"carSoBe",s:"carSoBes"}};
/* Skins : { id:"megumin-xxx", name:"Nom", c:"Megumin", n:"classeCSSart", s:"classeCSSartShiny(optionnel)", p:prix en émeraudes } */
const SKINS=[
{id:"megumin-crepuscule",name:"Crépuscule Explosif",c:"Megumin",n:"skMeg",p:3000},
{id:"kazuma-archer",name:"Archer de la Forêt",c:"Satou Kazuma",n:"skKaz",p:2000},
{id:"aqua-eaux",name:"Déesse des Eaux",c:"Aqua",n:"skAqu",p:2000},
{id:"darkness-choux",name:"Tempête de Choux",c:"Darkness",n:"skDar",p:2000},
{id:"wiz-nuit",name:"Nuit Tranquille",c:"Wiz",n:"skWiz",p:2000},
{id:"wiz-reine",name:"Reine des Ténèbres",c:"Wiz",n:"skWi2",p:2500},
{id:"aqua-eclair",name:"Éclair Divin",c:"Aqua",n:"skAq2",p:12000,a:1},
{id:"kazuma-pensif",name:"Regard Pensif",c:"Satou Kazuma",n:"skKa3",p:10000,a:1},
{id:"yunyun-trio",name:"Trio de l’Académie",c:"Yunyun",n:"skYun",p:2000}];

/* Objets : { id, name, e:emoji, s:{stat:+%}, p:prix en émeraudes } — stats : mh (PV), atk, spa, def, sdf, spd */
const ITEMS=[
{id:"force",name:"Pierre de force",e:"💪",s:{atk:10},p:150},
{id:"magie",name:"Orbe de magie",e:"🔮",s:{spa:10},p:150},
{id:"fer",name:"Bouclier de fer",e:"🛡️",s:{def:10},p:150},
{id:"rune",name:"Talisman runique",e:"🧿",s:{sdf:10},p:150},
{id:"vent",name:"Bottes du vent",e:"👟",s:{spd:10},p:150},
{id:"vie",name:"Cœur de vie",e:"❤️",s:{mh:10},p:150},
{id:"guerrier",name:"Anneau du guerrier",e:"💍",s:{atk:6,def:6},p:280},
{id:"mage",name:"Anneau du mage",e:"💠",s:{spa:6,sdf:6},p:280},
{id:"cape",name:"Cape de l’aventurier",e:"🧣",s:{mh:6,spd:6},p:280},
{id:"force2",name:"Pierre de force ancestrale",e:"🗿",s:{atk:20},p:500},
{id:"sakura",name:"Couronne de Sakura",e:"🌸",s:{mh:5,atk:5,spa:5,def:5,sdf:5,spd:5},p:900},
/* Talismans : r = rareté forcée de l’objet, only = rareté des cartes qui peuvent l’équiper */
{id:"tal-n",name:"Talisman Normal",e:"N",s:{mh:100,atk:100,spa:100,def:100,sdf:100,spd:100},p:500,r:"UR",only:"N"},
{id:"tal-r",name:"Talisman Rare",e:"R",s:{mh:50,atk:50,spa:50,def:50,sdf:50,spd:50},p:1000,r:"UR",only:"R"},
{id:"tal-sr",name:"Talisman Super Rare",e:"SR",s:{mh:25,atk:25,spa:25,def:25,sdf:25,spd:25},p:1800,r:"UR",only:"SR"}];

const STN={mh:"❤️ PV",atk:"🗡️ ATK",spa:"✨ ATK Spé",def:"🛡️ DEF",sdf:"🔰 DEF Spé",spd:"💨 VIT"};

const IRT=[[70,"LR"],[45,"UR"],[30,"SSR"],[20,"SR"],[12,"R"],[0,"N"]];
