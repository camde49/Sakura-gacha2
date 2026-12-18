/* =====================================================================
   DESCRIPTIONS — booster Konosuba + booster Frieren (textes uniquement)
   Chargé APRÈS game.js, balance.js et frieren.js (voir FILES dans accounts.js).
   Ce fichier ne change AUCUNE mécanique : il réécrit seulement les textes des passifs
   et des attaques pour qu’ils soient plus faciles à lire.
   Les textes sont affichés en HTML : « <br> » = retour à la ligne (1 idée par ligne).

   Vocabulaire commun :
   · « X % de son Attaque » / « X % de son Att. spé » : les dégâts sont calculés à partir de cette stat.
   · Immobilisé : la cible passe ses tours.            · Gelé : immobilisé 1 à 2 tours, puis vitesse −25 % pendant 1 tour.
   · Confus : 50 % de chances de ne pas attaquer.      · Paralysé : 50 % de chances de rater son prochain tour, vitesse −25 %.
   · Perforation (« ignore X % de la défense ») : ignore aussi X % des réductions de dégâts de la cible.
   · Coup critique : dégâts ×2.
   ===================================================================== */
(function(){

/* ---------- Passifs ---------- */
const PTXT={
 /* ===== Konosuba ===== */
 emp:"Toute l’équipe (elle comprise) gagne +5 % de Déf. spé<br>Tant que Luna est en vie.",
 aut:"Inflige +10 % de dégâts à un ennemi qui subit un malus<br>(ralentissement, immobilisation, brûlure, malédiction, défense réduite…).",
 exp:"Après chaque attaque, gagne +5 % d’Attaque<br>Cumulable 3 fois (+15 % au maximum).",
 mit:"+10 % de dégâts contre un boss.<br>Toute l’équipe (lui compris) gagne +10 % de chances de coup critique.",
 gbo:"Plus ses PV sont bas, plus son Attaque augmente<br>Jusqu’à +25 % quand il est presque à 0 PV.",
 cim:"Insensible au poison.<br>Se soigne de 5 % de ses PV max à chaque tour.",
 esq:"20 % de chances d’esquiver chaque attaque.",
 for:"La première fois qu’un allié passe sous 20 % de PV, il se soigne de 15 % de ses PV max.<br>1 fois par allié, tant qu’Eris est en vie.",
 aqp:"À chaque tour, soigne l’allié qui a le moins de PV : 15 % de ses PV max.<br>Si cet allié est du booster Konosuba ou une déesse : 30 % de soin et +5 % de vitesse (jusqu’à 3 fois).",
 kzd:"15 % de chances d’esquiver.<br>Quand il attire une attaque sur lui, +30 % d’esquive contre cette attaque.",
 kzm:"Si Megumin est dans l’équipe : +25 % de vitesse.<br>Après l’ultime de Megumin, son immobilisation est réduite de moitié.<br>Kazuma attire sur lui la première attaque qui la vise.",
 kzs:"Si Darkness est dans l’équipe : +25 % de Défense et de Déf. spé.<br>Si Aqua est dans l’équipe : +20 % dans toutes ses stats.<br>(Effets appliqués au début du combat.)",
 kzf:"Quand un autre allié lance son ultime :<br>Kazuma enchaîne aussitôt avec son attaque de base sur la même cible (ou sur l’ennemi qui a le moins de PV si elle est morte).<br>Il le fait même s’il n’a pas encore joué ce tour-ci.",
 kzr:"1 fois par combat, s’il a au moins 2 autres alliés du booster Konosuba :<br>il revient à la vie avec 30 % de ses PV au lieu de mourir.",
 lic:"Se soigne de 12 % des dégâts spéciaux qu’elle inflige.",
 mas:"Quand il subit une attaque ultime, il renvoie 20 % des dégâts à son auteur.",
 tal:"Après son attaque avancée, la prochaine attaque de son équipe inflige +10 % de dégâts.",
 riv:"Si Megumin est dans son équipe ou dans l’équipe adverse : +20 % dans chacune de ses stats.",
 duo:"Quand Yunyun et Megumin ont toutes les deux leur ultime prêt, leur illustration change.<br>Dès le tour suivant, si elles sont en vie et libres de leurs mouvements, l’une des deux peut lancer l’Attaque jointe (1 fois par combat) :<br>800 % de l’Att. spé de Megumin à tous les ennemis.<br>La jauge d’ultime des ennemis baisse de 15 %.<br>Ensuite, Yunyun et Megumin sont immobilisées 2 tours, et leur Défense et Déf. spé sont réduites de 50 %.",
 meg:"Chaque attaque qu’elle fait lui donne +10 % de dégâts spéciaux (cumulable).<br>Si son ultime est prêt et qu’elle joue autre chose, l’ultime est « retenu » : il inflige +50 % de dégâts et touche tous les ennemis.<br>Après son ultime, elle est immobilisée 5 tours.<br>À la fin de chaque tour : +25 % d’ultime. Une seule fois par combat, si elle devait mourir avec au moins 50 % d’ultime : elle survit à 1 PV, consomme 50 % de sa jauge, récupère 50 % de ses PV max et gagne définitivement +30 % de défense et de défense spéciale.",
 gre:"Chaque attaque réduit la Défense de la cible de 5 points<br>Cumulable 5 fois (−25 points au maximum).",
 dkp:"Réduit de 20 % les dégâts de chaque attaque subie.<br>Chaque attaque subie la soigne de 5 % de ses PV max.<br>Au 1er tour du combat, toutes les attaques ennemies la visent.<br>Cette réduction ne se cumule pas avec celles de ses attaques : seule la plus forte compte.",
 wlu:"Récupère 10 % de son ultime à chaque tour.",
 wsa:"Chaque fois qu’un allié meurt, elle se soigne de 20 % de ses PV max.",
 wso:"Quand elle est la seule survivante de son équipe :<br>elle utilise automatiquement son attaque avancée (1 seule fois),<br>puis toutes ses stats augmentent de 15 %.",

 /* ===== Frieren ===== */
 lfp:"Chaque bonus de vitesse reçu augmente :<br>ses dégâts (jusqu’à +50 %)<br>son esquive (jusqu’à 35 %)<br>Un bonus de +100 % de vitesse donne le maximum.",
 rip:"À la fin de chaque tour, une de ses stats au hasard gagne +10 % (+15 % si Denken est dans l’équipe).<br>Face à un adversaire qui utilise l’eau : toutes ses stats +5 % dès le début du combat.",
 ehp:"Quand elle a un bouclier et moins de 30 % de PV, elle passe son tour pour :<br>gagner un bouclier de 20 % de ses PV max<br>charger son ultime de 15 %<br>(au maximum tous les 2 tours)",
 sch:"25 % de chances de faire un coup critique.",
 mtd:"La première fois qu’un allié subit un statut (immobilisation, brûlure, paralysie…), il est annulé.<br>La barrière se réarme quand Methode utilise son attaque avancée ou son ultime.<br>Après 3 annulations, Methode renvoie la prochaine attaque qu’elle reçoit sur son auteur.",
 law:"Si Kanne est dans l’équipe : toutes ses stats +50 %.<br>Quand Kanne lance son ultime, Lawine enchaîne avec une attaque de base sur un ennemi au hasard (si elle n’est pas immobilisée).",
 kan:"Si Lawine est dans l’équipe : toutes ses stats +50 %.<br>Quand Lawine utilise son attaque avancée ou son ultime : +30 % de chances de coup critique pendant 2 tours (cumulable).<br>Sous la pluie : Att. spé +50 %, et ultime chargé de 50 % quand la pluie tombe.",
 den:"1 fois par combat, quand Denken passe sous 20 % de PV sans mourir :<br>il passe en corps à corps (autre illustration, autres attaques)<br>il se soigne de 30 % de ses PV max",
 wir:"+10 % de chances de coup critique à chaque tour où un adversaire est immobilisé (cumulable, max 50 %).<br>+100 % de dégâts contre un adversaire immobilisé.",
 lnd:"Si Land meurt alors que son double est en vie, c’est le double qui meurt à sa place.<br>Land se relève alors avec 15 % de ses PV max.<br>Si Ubel est dans l’équipe : il commence le combat avec 25 % d’ultime.",
 edp:"Quand un allié meurt alors que son ultime était prêt :<br>Edel lance une attaque en plus : 150 % de son Attaque sur 2 ennemis.",
 sen:"Chaque fois que « Mage passif » booste un allié, Sense gagne +5 % d’Attaque (jusqu’à 10 fois).<br>Si elle est la dernière en vie : son ultime se charge de 40 % à chaque tour.",
 gen:"Chaque esquive donne +10 % de perforation à son ultime (jusqu’à 3 fois, soit +30 %).<br>Quand Digardnacht est actif, elle a 10 % de chances d’esquiver une attaque à la place d’un allié.",
 mgb:"La première attaque qu’elle reçoit à chaque tour inflige 40 % de dégâts en moins<br>(réduit par la perforation de l’attaquant).",
 frn:"+20 % de perforation contre un boss.<br>Quand un ennemi gagne un bouclier, elle utilise aussitôt son attaque avancée sur lui (1 fois par tour).<br>Chaque attaque lui donne 1 stack de Zoltraak : à 5 stacks, elle lance automatiquement son ultime.",
 ubl:"Plus elle a de malus, plus ses stats augmentent (+5 % par malus, jusqu’à +25 %).<br>Elle copie une attaque ennemie dès que celle-ci a été utilisée 3 fois (1 copie par attaque ennemie), sur un ennemi au hasard.<br>Elle copie aussi automatiquement la dernière attaque quand l’équipe adverse la frappe 2 fois de suite : cette copie ne compte pas dans la limite précédente.<br>Jamais d’ultime ni d’attaque de soutien.",
 frp:"1) Face à un démon dans l’équipe adverse : toutes ses stats +100 %.<br>2) Avec au moins 3 autres alliés du booster Frieren : à la fin de chaque tour, attaque de base à 65 % sur un ennemi au hasard.<br>3) Chaque attaque de base donne 1 stack de Zoltraak : à 5 stacks, « Zoltraak ultime » (400 % de son Att. spé, ignore 40 % de la défense).<br>4) Si elle subit un coup mortel après avoir fait un ultime : « Height of the magic » renvoie 150 % des dégâts reçus à l’attaquant (effacé s’il meurt), puis Frieren s’éteint (1 fois).<br>5) Avec Kanne dans l’équipe : au bout de 2 tours, elle fait tomber la pluie pendant 4 tours.",
 ser:"À la fin de chaque tour, un allié au hasard reçoit un effet au hasard :<br>bouclier de 30 % de ses PV max<br>+15 % de perforation (2 tours)<br>soin de 25 % de ses PV max<br>+30 % de coup critique (2 tours)<br>Quand un allié tue un ennemi, toutes les stats de Serie +10 %."
};
for(const k in PTXT){if(!PS[k])continue;const n=PS[k][0];
 if(k=="ubl")Object.defineProperty(PS,"ubl",{configurable:true,enumerable:true,get:()=>[n,PTXT.ubl],set:()=>{}});
 else PS[k]=[n,PTXT[k]]}

/* ---------- Passifs Konosuba : 1 idée = 1 passif = 1 nom ---------- */
/* Les clés d'origine sont conservées pour ne toucher à aucune condition mécanique.
   Les clés supplémentaires servent uniquement à séparer visuellement les idées. */
PS.emp=["Employé dévoué","Toute l’équipe gagne +5 % de Déf. spé. (Luna comprise)."];
PS.aut=["Autorité judiciaire","Inflige +10 % de dégâts aux ennemis affectés par un malus."];
PS.exp=["Expérience d’aventurier","Après chaque attaque, gagne +5 % d’Attaque. Cumulable 3 fois (+15 % max)."];
PS.mit=["Chasseur de boss","Inflige +10 % de dégâts contre les boss."];
PS.mit2=["Aura du héros","Toute l’équipe gagne +10 % de chances de coup critique (Mitsurugi compris)."];
KITS.Mitsurugi.ps=["mit","mit2"];
PS.gbo=["Combattant acharné","Plus ses PV sont bas, plus son Attaque augmente (jusqu’à +25 %)."];
PS.cim=["Immunité au poison","Ne peut pas être empoisonné."];
PS.cim2=["Régénération des morts-vivants","Récupère 5 % de ses PV max à chaque tour."];
KITS.Beldia.ps=["cim","cim2"];
PS.esq=["Réflexes de voleuse","A 20 % de chances d’esquiver chaque attaque."];
PS.for=["Déesse de la fortune","La première fois qu’un allié passe sous 20 % de PV, il récupère 15 % de ses PV max. Une fois par allié, tant qu’Eris est en vie."];
PS.aqp=["Bénédiction d’Aqua","À chaque tour, soigne l’allié qui a le moins de PV : 15 % de ses PV max. Le soin passe à 30 % pour un allié Konosuba ou une divinité ; il gagne aussi +5 % de vitesse (3 fois max)."];
/* Les cinq passifs de Kazuma sont déjà indépendants et gardent leurs noms. */
PS.lic=["Absorption de la liche","Se soigne à hauteur de 12 % des dégâts spéciaux qu’elle inflige."];
PS.mas=["Masque de Vanir","Renvoie 20 % des dégâts des attaques ultimes reçues."];
PS.tal=["Talent exceptionnel","Après son attaque avancée, la prochaine attaque d’un allié inflige +10 % de dégâts."];
PS.riv=["Rivalité explosive","Si Megumin est dans son équipe ou dans l’équipe adverse, Yunyun gagne +20 % dans toutes ses stats."];
PS.duo=["Duo explosif","Quand Yunyun et Megumin ont toutes les deux leur ultime prêt, leur illustration change. Dès le tour suivant, si elles sont vivantes et libres, elles peuvent lancer une attaque jointe une fois par combat : 800 % de l’Att. spé de Megumin à tous les ennemis et −15 % de jauge d’ultime. Elles sont ensuite immobilisées 2 tours et perdent 50 % de Défense et de Déf. spé."];
PS.meg=["Passion de l’explosion","Chaque attaque de Megumin augmente ses dégâts spéciaux de 10 %. Cumulable."];
PS.meg2=["Recharge explosive","À la fin de chaque tour, Megumin récupère 25 % de sa jauge d’ultime."];
PS.meg3=["Dernier sursaut","Une fois par combat, si elle subit un coup mortel avec au moins 50 % d’ultime : survit à 1 PV, consomme 50 % de sa jauge, récupère 50 % de ses PV max et gagne définitivement +30 % de Défense et de Déf. spé."];
KITS.Megumin.ps=["meg","meg2","meg3"];
PS.gre=["Acide corrosif","Chaque attaque réduit la Défense de la cible de 5 points. Cumulable 5 fois (−25 points max)."];
PS.dkp=["Endurance de croisée","Réduit de 20 % les dégâts de chaque attaque reçue. Cette réduction ne se cumule pas avec celle de ses techniques : seule la plus forte s’applique."];
PS.dkp2=["Récupération de croisée","Chaque attaque reçue soigne Darkness de 5 % de ses PV max."];
PS.dkp3=["Provocation du premier tour","Au premier tour du combat, toutes les attaques ennemies sont dirigées vers Darkness."];
KITS.Darkness.ps=["dkp","dkp2","dkp3"];
PS.wlu=["Lune écarlate","Récupère automatiquement 10 % de sa jauge d’ultime à chaque tour."];
PS.wsa=["Deuil lunaire","Chaque fois qu’un allié meurt, Wolbach récupère 20 % de ses PV max."];
PS.wso=["Dernière survivante","Quand elle est la seule survivante de son équipe, utilise automatiquement son attaque avancée une fois."];
PS.wso2=["Pouvoir de la dernière lune","Après avoir déclenché son effet de dernière survivante, toutes ses stats augmentent de 15 %."];
KITS.Wolbach.ps=["wlu","wsa","wso","wso2"];

/* ---------- Passifs Frieren : 1 idée = 1 passif = 1 nom ---------- */
/* Les clés d'origine restent présentes pour préserver les déclencheurs du combat.
   Les nouvelles clés ne servent qu'à l'affichage et ne portent aucune mécanique. */
PS.lfp=["Vitesse transcendante","Chaque bonus de vitesse augmente ses dégâts (jusqu’à +50 %) et ses chances d’esquive (jusqu’à 35 %). Un bonus de +100 % de vitesse atteint les deux plafonds."];
PS.rip=["Évolution minérale","À la fin de chaque tour, une statistique aléatoire augmente de 10 % (+15 % si Denken est dans l’équipe)."];
PS.rip2=["Affinité aquatique","Face à un adversaire qui utilise l’eau, toutes ses stats augmentent de 5 % au début du combat."];
KITS.Richter.ps=["rip","rip2"];
PS.ehp=["Recharge défensive","Avec un bouclier et moins de 30 % de PV, passe son tour pour gagner un bouclier de 20 % de ses PV max et charger son ultime de 15 %. Peut se déclencher au maximum tous les 2 tours."];
PS.sch=["Œil de fleuriste","Possède 25 % de chances de faire un coup critique."];
PS.sch2=["Champ de fleur","Quand Champ de fleur est actif, ses alliés profitent aussi de son bonus de dégâts."];
KITS.Scharf.ps=["sch","sch2"];
PS.mtd=["Barrière anti-statut","La première fois qu’un allié subit un statut, celui-ci est annulé. La barrière se réarme quand Methode utilise son attaque avancée ou son ultime."];
PS.mtd2=["Miroir magique","Après 3 annulations de statut, Methode renvoie la prochaine attaque qu’elle reçoit sur son auteur."];
KITS.Methode.ps=["mtd","mtd2"];
PS.law=["Duo de glace et d’eau","Si Kanne est dans l’équipe, toutes les stats de Lawine augmentent de 50 %."];
PS.law2=["Enchaînement glacé","Quand Kanne lance son ultime, Lawine enchaîne avec une attaque de base sur un ennemi au hasard, si elle n’est pas immobilisée."];
KITS.Lawine.ps=["law","law2"];
PS.kan=["Duo d’eau et de glace","Si Lawine est dans l’équipe, toutes les stats de Kanne augmentent de 50 %."];
PS.kan2=["Coordination glaciale","Quand Lawine utilise son attaque avancée ou son ultime, Kanne gagne +30 % de chances de coup critique pendant 2 tours. Cumulable."];
PS.kan3=["Pluie bienfaitrice","Sous la pluie, l’Att. spé de Kanne augmente de 50 % et sa jauge d’ultime se charge de 50 % quand la pluie commence."];
KITS.Kanne.ps=["kan","kan2","kan3"];
PS.den=["Seconde forme","Une fois par combat, quand Denken passe sous 20 % de PV sans mourir, il passe en forme corps à corps et change d’illustration."];
PS.den2=["Volonté de fer","Lorsqu’il passe en forme corps à corps, Denken récupère 30 % de ses PV max."];
KITS.Denken.ps=["den","den2"];
PS.wir=["Instinct du chasseur","Chaque tour où au moins un adversaire est immobilisé, ses chances de coup critique augmentent de 10 %. Cumulable jusqu’à +50 %."];
PS.wir2=["Exécution des proies","Inflige +100 % de dégâts aux adversaires immobilisés."];
KITS.Wirbel.ps=["wir","wir2"];
PS.lnd=["Double sacrificiel","Si Land meurt alors que son double est encore en vie, le double meurt à sa place et Land se relève avec 15 % de ses PV max."];
PS.lnd2=["Lien avec Ubel","Si Ubel est dans l’équipe, Land commence le combat avec 25 % de sa jauge d’ultime."];
KITS.Land.ps=["lnd","lnd2"];
PS.edp=["Dernier souvenir","Quand un allié meurt alors que son ultime était prêt, Edel lance une attaque supplémentaire : 150 % de son Attaque sur 2 ennemis."];
PS.sen=["Mage de soutien","Chaque fois que Mage passif renforce un allié, Sense gagne +5 % d’Attaque. Cumulable jusqu’à 10 fois."];
PS.sen2=["Dernière mage debout","Si Sense est la dernière survivante de son équipe, sa jauge d’ultime se charge de 40 % à chaque tour."];
KITS.Sense.ps=["sen","sen2"];
PS.gen=["Plume noire","Chaque esquive augmente de 10 % la perforation de son ultime. Cumulable jusqu’à 3 fois (+30 %)."];
PS.gen2=["Protection ailée","Quand Digardnacht est actif, Genau a 10 % de chances d’esquiver une attaque à la place d’un allié."];
KITS.Genau.ps=["gen","gen2"];
PS.mgb=["Barrière magique","La première attaque reçue à chaque tour inflige 40 % de dégâts en moins. Cette réduction peut être diminuée par la perforation de l’attaquant."];
PS.frn=["Chasseur de boss","Inflige +20 % de dégâts perforants contre les boss."];
PS.frn2=["Réaction anti-bouclier","Quand un ennemi gagne un bouclier, Fern utilise immédiatement son attaque avancée contre lui (une fois par tour)."];
PS.frn3=["Zoltraak accumulé","Chaque attaque de Fern donne 1 stack de Zoltraak. À 5 stacks, elle lance automatiquement son ultime."];
KITS.Fern.ps=["frn","frn2","frn3","mgb"];
PS.ubl=["Adaptation aux malus","Chaque malus subi augmente toutes ses stats de 5 %, jusqu’à +25 %."];
PS.ubl2=["Copie de combat","Quand une attaque ennemie admissible a été utilisée plus de 3 fois, Ubel la copie sur un ennemi au hasard. Une copie maximum par attaque ennemie. Les ultimes et les attaques visant les alliés ne sont pas copiés."];
KITS.Ubel.ps=["ubl","ubl2"];
PS.frp=["Instinct anti-démon","Si l’équipe adverse contient un démon, toutes les stats de Frieren augmentent de 100 % au début du combat."];
PS.frp2=["Pression magique","Avec au moins 3 autres alliés du booster Frieren, Frieren lance une attaque de base à 65 % sur un ennemi au hasard à la fin de chaque tour."];
PS.frp3=["Zoltraak ultime","Chaque attaque de base donne 1 stack de Zoltraak. À 5 stacks, elle lance automatiquement Zoltraak ultime : 400 % de son Att. spé, en ignorant 40 % de la défense."];
PS.frp4=["Height of the magic","Après avoir lancé son ultime, si Frieren subit un coup mortel, elle renvoie 150 % des dégâts reçus à l’attaquant. Si celui-ci meurt, il est effacé. Une seule activation."];
PS.frp5=["Pluie annoncée","Si Kanne est dans l’équipe, Frieren déclenche la pluie après 2 tours. Elle dure 4 tours."];
KITS.Frieren.ps=["frp","frp2","frp3","frp4","frp5","mgb"];
PS.ser=["Grimoire de soutien","À la fin de chaque tour, un allié au hasard reçoit un effet aléatoire : bouclier de 30 % de ses PV max, +15 % de perforation, soin de 25 % de ses PV max ou +30 % de chances de coup critique."];
PS.ser2=["Puissance grandissante","Quand un allié élimine un ennemi, toutes les stats de Serie augmentent de 10 %."];
KITS.Serie.ps=["ser","ser2"];

/* ---------- Attaques : [base, avancée, ultime] ---------- */
const GEL="(immobilisé 1 à 2 tours, puis vitesse −25 % pendant 1 tour)";
const MV={
 /* ===== Konosuba ===== */
 "Luna":[
  "Inflige 100 % de son Att. spé à 1 ennemi.",
  "Donne à 1 allié un bouclier égal à 20 % de ses PV max.",
  "Donne à 1 allié un bouclier égal à 25 % de ses PV max<br>+20 % de Déf. spé pendant 2 tours."],
 "Mitsurugi":[
  "Inflige 110 % de son Attaque à 1 ennemi.",
  "Inflige 170 % de son Attaque<br>20 % de chances de coup critique (dégâts ×2).",
  "Inflige 260 % de son Attaque<br>Ignore 20 % de la défense et des réductions de dégâts de la cible."],
 "Dust":[
  "Inflige 110 % de son Attaque à 1 ennemi.",
  "Inflige 160 % de son Attaque<br>Sa Défense baisse de 10 % jusqu’à son prochain tour.",
  "Inflige 3 coups de 90 % de son Attaque (270 % au total)."],
 "Beldia":[
  "Inflige 110 % de son Attaque à 1 ennemi.",
  "Inflige 130 % de son Attaque<br>Maudit la cible pendant 2 tours : sa meilleure stat baisse de 20 %.",
  "Invoque 2 chevaliers morts-vivants.<br>Le 1er frappe la cible (80 % de son Attaque).<br>Le 2e frappe un ennemi au hasard (80 % de son Attaque)."],
 "Chris":[
  "Inflige 90 % de son Attaque<br>50 % de chances de frapper 2 fois.",
  "Inflige 100 % de son Attaque<br>Vole un bonus de la cible (bouclier, bonus de vitesse…).<br>Si elle n’en a aucun, vole 10 % d’une de ses stats au hasard.",
  "Inflige 220 % de son Attaque à 1 ennemi<br>Vole 5 % de la stat la plus faible de chaque ennemi."],
 "Eris":[
  "Inflige 95 % de son Att. spé à 1 ennemi.",
  "Soigne 1 allié de 30 % de ses PV max<br>Lui donne +15 % de vitesse pendant 2 tours.",
  "Ressuscite 1 allié avec 40 % de ses PV max<br>1 seule fois par combat."],
 "Aqua":[
  "Inflige 140 % de son Attaque à 1 ennemi.",
  "Toute l’équipe inflige +30 % de dégâts (attaques physiques et spéciales) pendant 2 tours.",
  "Inflige 400 % de son Attaque à 1 ennemi démon ou mort-vivant<br>(200 % si ce n’est pas le cas)."],
 "Satou Kazuma":[
  "Inflige 120 % de son Attaque<br>+50 % de dégâts si la cible est immobilisée.",
  "Inflige 100 % de son Att. spé<br>Vole 25 % de toutes les stats de la cible pendant 2 tours.",
  "Charge la jauge d’ultime d’un allié de 40 %<br>(60 % si c’est Megumin, Darkness ou Aqua)."],
 "Wiz":[
  "Inflige 120 % de son Att. spé<br>25 % de chances de geler la cible "+GEL+".",
  "Inflige 190 % de son Att. spé<br>Gèle la cible "+GEL+".",
  "Inflige 260 % de son Att. spé à 2 ennemis<br>40 % de chances de geler chacun."],
 "Vanir":[
  "Inflige 120 % de son Att. spé à 1 ennemi.",
  "Inflige 160 % de son Attaque<br>Révèle la cible pendant 2 tours : elle ne peut plus esquiver.",
  "Inflige 270 % de son Att. spé à 3 ennemis<br>Baisse leur Déf. spé de 20 % pendant 2 tours."],
 "Yunyun":[
  "Inflige 110 % de son Att. spé<br>20 % de chances de brûler la cible (10 % de ses PV max par tour pendant 2 tours).",
  "Inflige 150 % de son Att. spé<br>25 % de chances d’immobiliser la cible.",
  "Inflige 260 % de son Att. spé à 2 ennemis<br>La prochaine attaque d’un allié inflige +20 % de dégâts."],
 "Megumin":[
  "Inflige 100 % de son Attaque<br>35 % de chances d’immobiliser la cible 1 tour.",
  "Inflige 180 % de son Att. spé à 2 ennemis.",
  "Inflige 600 % de son Att. spé à 1 ennemi et 300 % aux ennemis qui l’entourent.<br>Si l’ultime a été retenu : +50 % de dégâts et tous les ennemis sont touchés.<br>Megumin est ensuite immobilisée 5 tours."],
 "Sena":[
  "Inflige 100 % de son Att. spé à 1 ennemi.",
  "Inflige 75 % de son Att. spé<br>Réduit la vitesse de la cible de 10 % pendant 2 tours.",
  "Inflige 175 % de son Att. spé<br>Immobilise la cible (elle passe son prochain tour)."],
 "Keith":[
  "Inflige 100 % de son Attaque à 1 ennemi.",
  "Inflige 150 % de son Attaque à 1 ennemi.",
  "Inflige 3 coups de 80 % de son Attaque (240 % au total)."],
 "Grenouille géante":[
  "Inflige 100 % de son Attaque à 1 ennemi.",
  "Ralentit tous les ennemis de 15 % pendant 2 tours.",
  "Inflige 70 % de son Attaque à 3 ennemis<br>30 % de chances d’immobiliser chacun."],
 "Darkness":[
  "N’inflige aucun dégât.<br>La prochaine attaque de la cible inflige 50 % de dégâts en moins.",
  "Pendant 2 tours :<br>dégâts subis −70 %<br>bouclier de 10 % de ses PV max à la fin de chaque tour",
  "Pendant 2 tours, toutes les attaques ennemies la visent.<br>1er tour : dégâts subis −70 %.<br>2e tour : dégâts subis −25 %, mais bouclier de 40 % de ses PV max.<br>À la fin, ce bouclier disparaît.<br>Si elle est en vie, l’allié qui a le plus d’Attaque gagne +10 % d’Attaque pendant 2 tours pour chaque attaque qu’elle a encaissée.<br>Pendant l’ultime, sa jauge d’ultime ne se charge pas."],
 "Wolbach":[
  "Inflige 110 % de son Attaque<br>Réduit la vitesse de la cible de 10 % pendant 2 tours<br>30 % de chances de la geler.",
  "Inflige 190 % de son Att. spé à tous les ennemis<br>Chaque ennemi tué la soigne de 20 % de ses PV actuels (pas de ses PV max).",
  null],   /* ultime : texte dynamique géré plus bas (wolDs) */

 /* ===== Frieren ===== */
 "Laufen":[
  "Inflige 100 % de son Attaque à 1 ennemi.",
  "Augmente sa vitesse de 100 % pendant 1 tour<br>(elle disparaît sur place puis réapparaît).",
  "Inflige 180 % de son Attaque<br>Elle disparaît, réapparaît derrière l’ennemi, le frappe et revient à sa place."],
 "Richter":[
  "Inflige 110 % de son Att. spé à 1 ennemi (il jette un rocher).",
  "Inflige 50 % de son Att. spé<br>Immobilise la cible pendant 2 tours.",
  "Donne à toute l’équipe un bouclier égal à 40 % des PV max de Richter."],
 "Ehre":[
  "Inflige 60 % de son Attaque à 3 ennemis.",
  "Charge son ultime d’autant de % que de PV perdus (maximum +50 %).<br>Exemple : à 70 % de PV, +30 %.",
  "Inflige 200 % de son Attaque à 1 ennemi<br>Gagne un bouclier égal à 50 % des dégâts infligés."],
 "Scharf":[
  "Inflige 110 % de son Att. spé à 1 ennemi.",
  "Pendant 3 tours, toute l’équipe (elle comprise) inflige +50 % de dégâts.",
  "Inflige 230 % de son Att. spé à 1 ennemi."],
 "Kanne":[
  "Inflige 70 % de son Att. spé à 1 ennemi.",
  "Inflige 140 % de son Att. spé à 1 ennemi.",
  "Inflige 240 % de son Att. spé à 1 ennemi<br>(une boule d’eau, puis une seconde 3 fois plus grosse)."],
 "Lawine":[
  "Inflige 110 % de son Att. spé à 1 ennemi.",
  "Sa Défense et sa Déf. spé augmentent de 40 % pendant 2 tours.",
  "Inflige 190 % de son Att. spé à 2 ennemis<br>50 % de chances de geler chacun "+GEL+"."],
 "Methode":[
  "Inflige 50 % de son Att. spé<br>Rend la cible confuse pendant 1 tour (60 % de chances de ne pas attaquer).",
  "Soigne 1 allié de 25 % de ses PV max.",
  "Inflige 220 % de son Att. spé à 3 ennemis."],
 "Land":[
  "Inflige 70 % de son Att. spé à 1 ennemi.",
  "Son double apparaît derrière la cible et la frappe : 160 % de son Attaque.",
  "Se dédouble (1 fois par combat).<br>Le double a 60 % des PV de Land et 75 % de ses stats.<br>Il n’a pas d’ultime."],
 "Wirbel":[
  "Inflige 110 % de son Attaque<br>Augmente sa vitesse de 10 % pendant 2 tours.",
  "Immobilise 1 ennemi pendant 2 tours<br>Wirbel est lui-même immobilisé 1 tour.",
  "Inflige 250 % de son Attaque à 1 ennemi."],
 "Denken":[
  "Inflige 120 % de son Att. spé<br>10 % de chances de paralyser la cible.",
  "Inflige 100 % de son Att. spé à tous les ennemis.",
  "Inflige 250 % de son Att. spé à 1 ennemi<br>L’immobilise 1 tour."],
 "Genau":[
  "Inflige 95 % de son Attaque à 1 ennemi.",
  "Des ailes noires apparaissent pendant 3 tours :<br>Attaque +100 %<br>25 % d’esquive",
  "Utilisable seulement quand Digardnacht est actif.<br>Inflige 330 % de son Attaque à 1 ennemi<br>Le tue s’il est sous 7 % de PV."],
 "Sense":[
  "Augmente de 10 % la stat la plus haute de 2 alliés au hasard pendant 2 tours.",
  "Soigne 1 allié de 70 % de ses PV max<br>Mais l’endort pendant 2 à 3 tours (il passe ses tours).",
  "Inflige 250 % de son Attaque à 1 ennemi<br>Ignore 30 % de sa défense et de ses réductions de dégâts."],
 "Edel":[
  "Inflige 90 % de son Attaque à 2 ennemis.",
  "Rend la cible confuse pendant 1 tour (50 % de chances de ne pas attaquer).",
  "Charge de 15 % l’ultime de tous ses alliés."],
 "Fern":[
  "Inflige 100 % de son Attaque<br>Ignore 20 % de la défense et des réductions de dégâts de la cible.",
  "Inflige 150 % de son Attaque à 3 ennemis<br>Ignore 30 % de leur défense et de leurs réductions de dégâts.",
  "Inflige 360 % de son Attaque à 1 ennemi<br>Ignore 30 % de sa défense et de ses réductions de dégâts."],
 "Ubel":[
  "Inflige 110 % de son Attaque à 1 ennemi.",
  "Inflige 140 % de son Attaque<br>Immobilise la cible 1 tour.",
  "Inflige 170 % de son Attaque<br>Ignore 100 % de la défense et des réductions de dégâts de la cible."],
 "Frieren":[
  "Inflige 130 % de son Att. spé<br>Ignore 20 % de la défense et des réductions de dégâts de la cible.",
  "Lance au hasard l’une de ces 2 attaques :<br>Judrajim : 170 % de son Att. spé à 3 ennemis, 50 % de chances de paralyser chacun<br>Vollzanbel : 230 % de son Att. spé à 1 ennemi, 50 % de chances de le brûler 3 tours",
  "Inflige 350 % de son Att. spé à tous les ennemis<br>35 % de chances d’immobiliser chacun 1 tour."],
 "Serie":[
  "Augmente de 45 % la stat la plus haute d’un allié pendant 1 tour.",
  "Retire tous les malus et statuts d’un allié.",
  "Donne à 1 allié un passif au hasard parmi 3 :<br>1) Il survit à un coup mortel puis se soigne de 20 %<br>2) Il gagne +25 % dans une stat au hasard à chaque tour<br>3) Il enchaîne avec son attaque de base après son ultime"]
};
for(const n in MV){const K=KITS[n];if(!K)continue;MV[n].forEach((t,i)=>{if(t&&K.mv[i])K.mv[i].ds=t})}

/* Attaques secondaires : forme corps à corps de Denken, et les 2 attaques de Mage polyvalente */
const DEN2=[
 "Inflige 100 % de son Attaque à 1 ennemi.",
 "Saute et inflige 3 coups<br>(170 % de son Attaque au total).",
 "Se soigne de 20 % de ses PV max<br>Puis retourne à sa forme « Denken »."];
if(KITS.Denken&&KITS.Denken.den2)KITS.Denken.den2.forEach((m,i)=>{m.ds=DEN2[i]});
if(KITS.Frieren&&KITS.Frieren.zv){
 KITS.Frieren.zv[0].ds="Inflige 170 % de son Att. spé à 3 ennemis<br>50 % de chances de paralyser chacun.";
 KITS.Frieren.zv[1].ds="Inflige 230 % de son Att. spé à 1 ennemi<br>50 % de chances de le brûler pendant 3 tours."}

/* Explosion divine de Wolbach : le texte change à chaque utilisation (la puissance baisse) */
const WOLU2=p=>(p==500?"Inflige 500 % de son Att. spé à 1 ennemi.":`Inflige ${p} % de son Att. spé à 1 ennemi (500 % à la 1re utilisation).`)+"<br>Chaque utilisation retire 100 % de puissance (minimum 100 %).<br>Si la cible est tuée, Wolbach récupère 85 % de son ultime au tour suivant.";
if(KITS.Wolbach)KITS.Wolbach.mv[2].ds=WOLU2(500);
wolDs=function(u){const m=u.mv[2];if(!m||!m.wdec)return;m.ds=WOLU2(Math.round(Math.max(m.wmin||60,m.pw-m.wdec*(u.wuse||0))/.6))};
})();
