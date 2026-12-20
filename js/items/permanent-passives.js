/* =========================================================================
   PASSIFS — présentation « 1 idée = 1 passif = 1 titre »
   Chargé après les kits du booster Permanent. Ce module ne touche qu'aux
   textes affichés dans la fiche de combat : aucun identifiant de mécanique,
   aucune condition et aucune formule de combat ne sont modifiés.
   ========================================================================= */
(function(){
"use strict";
if(typeof PS==="undefined")return;

/* Chaque entrée conserve l'identifiant d'origine pour les vérifications du
   moteur. Les idées supplémentaires reçoivent des identifiants d'affichage
   dédiés, ajoutés uniquement dans la fiche de passifs. */
const SPLITS={
 pde:[
  ["Vœux supplémentaires","Si Bulma est dans l’équipe, elle peut faire 3 vœux au lieu d’1 avec Shenron."],
  ["Soutien de Dende","Si Dende est dans l’équipe, Bulma se soigne aussi de 10 % de ses PV à chaque tour."]
 ],
 pna:[
  ["Régénération namek","Récupère 5 % de ses PV à la fin de chaque tour."],
  ["Absorption de Nail","S’il meurt et que Piccolo est dans l’équipe, Piccolo l’absorbe et gagne +75 % dans toutes ses stats."]
 ],
 pcu:[
  ["Fidélité à Freezer","Avec Freezer dans l’équipe, commence le combat avec l’ultime prêt."],
  ["Tir opportuniste","Quand un ennemi est immobilisé, utilise automatiquement son attaque de base sur lui."],
  ["Renforts du commando","Après 3 utilisations, invoque 2 soldats de Freezer niveau 50 (1 fois par combat)."],
  ["Ultime à usage unique","Son ultime ne peut être utilisé qu’une seule fois par combat."]
 ],
 pdo:[
  ["Garde rapprochée","Avec Freezer dans l’équipe, gagne +20 % dans toutes ses stats."],
  ["Fusion avec Zarbon","Avec Zarbon dans l’équipe, quand Dodoria et Zarbon sont tous les deux sous 50 % de PV et que Zarbon n’est pas transformé, le bouton Tag permet de les fusionner."]
 ],
 pza:[
  ["Élite de Freezer","Avec Freezer dans l’équipe, gagne +20 % dans toutes ses stats."],
  ["Transformation progressive","Sa jauge de transformation se remplit de 33,5 % par tour."],
  ["Super Zarbon","Quand sa jauge atteint 100 %, il peut se transformer en Super Zarbon et gagner +35 % de stats sans perdre son tour."]
 ],
 psz:[
  ["Dernier survivant","Lorsqu’il est le seul personnage encore en vie, gagne +100 % dans toutes ses stats."],
  ["Instinct monstrueux","Possède 20 % de chances de coup critique."],
  ["Adaptation défensive","À chaque attaque encaissée, gagne +5 % de défense physique ou de défense spéciale selon le type d’attaque."]
 ],
 pdz:[
  ["Régénération de fusion","Au premier tour après son apparition, récupère 50 % de ses PV et subit 10 % de dégâts en moins."],
  ["Puissance de Freezer","Avec Freezer dans l’équipe, gagne +100 % dans toutes ses stats."],
  ["Exécution automatique","Quand un ennemi est immobilisé, utilise automatiquement son ultime sur lui (1 fois par tour, sans consommer ni charger sa jauge et sans bonus)."]
 ],
 pbu:[
  ["Radar à Dragon Balls","À chaque tour, a 10 % de chances d’obtenir une Dragon Ball. À 7 Dragon Balls, son ultime est chargé à 100 %. Elle ne charge son ultime que grâce à ce passif."],
  ["Équipe de recherche","Avec Krillin dans l’équipe, gagne +15 % de chances d’obtenir une Dragon Ball. Avec Gohan, gagne encore +15 %."],
  ["Soutien de Dende","Avec Dende dans l’équipe, se soigne de 10 % de ses PV à chaque tour."]
 ],
 psf:[
  ["Soldat zélé","Avec Freezer dans l’équipe, gagne +10 % dans toutes ses stats."],
  ["Renforts réguliers","Tous les 2 tours, un autre soldat de Freezer apparaît (5 maximum). Les soldats invoqués ne possèdent pas ce passif."]
 ],
 psa:[
  ["Dernière attaque","Sous 25 % de PV et encore en vie à la fin du tour, utilise automatiquement son ultime sur l’ennemi ayant le moins de PV."],
  ["Explosion contagieuse","Si son ultime élimine un ennemi, toute l’équipe gagne 10 % de charge d’ultime."]
 ],
 pch:[
  ["Télékinésie préventive","Avec Tien dans l’équipe, immobilise l’ennemi le plus faible au premier tour."],
  ["Coordination avec Tien","Quand Tien utilise son attaque avancée, Chaozu a 50 % de chances d’enchaîner avec son ultime."]
 ],
 pya:[
  ["Esquive humaine","Gagne 10 % d’esquive par allié de race humaine dans l’équipe (3 maximum)."],
  ["Coupe-queue","Si un Saiyan reste trop longtemps en forme Oozaru, Yajirobe lui coupe la queue et le ramène à sa forme de base."]
 ],
 psk:[
  ["Préparation de kunoichi","À chaque tour, Sakura pose au hasard un piège parmi les trois pièges décrits ci-dessous."],
  ["Piège de corde","Lorsque le piège de corde est posé, il immobilise le prochain ennemi qui attaque."],
  ["Parchemin explosif","Lorsque le parchemin explosif est posé, il inflige 150 % de l’Att. spé à un ennemi à la fin du tour."],
  ["Kunai de rappel","Lorsque le piège kunai est posé, Sakura réutilise son attaque de base sur un ennemi aléatoire."],
  ["Complicité avec Sasuke","Avec Sasuke dans l’équipe, toutes ses stats augmentent de 10 %."],
  ["Attaque de la Team 7","Avec Naruto et Sasuke dans l’équipe, si le piège de corde est posé, ils peuvent lancer une attaque jointe (1 fois)."]
 ],
 pte:[
  ["Maîtresse des armes","Les dégâts de tous les alliés qui utilisent des armes augmentent de 20 %."],
  ["Enchaînement armé","Quand un allié utilise une attaque avec une arme, Tenten enchaîne avec son attaque de base sur un seul ennemi (1 fois par tour)."]
 ],
 ptm:[
  ["Protection contre les projectiles","Après son ultime, protège toute l’équipe des projectiles pendant 2 tours."],
  ["Coordination avec Kankuro","Avec Kankuro dans l’équipe, commence le combat avec 30 % de sa jauge d’ultime."],
  ["Coordination avec Shikamaru","Avec Shikamaru Nara (PTS) dans l’équipe, son attaque spéciale augmente de 70 %."]
 ],
 pkr:[
  ["Instinct protecteur","1 fois par combat, lorsqu’un allié passe sous 10 % de ses PV, le soigne entièrement et supprime tous ses malus et statuts."],
  ["Lien avec Goku","Avec Goku dans l’équipe, si Goku subit un statut, Krillin annule l’effet et contre-attaque avec un Kamehameha (150 % d’attaque spéciale)."]
 ],
 pnp:[
  ["Alliance du prince","Avec Vegeta (Saiyan Saga) dans l’équipe, Nappa gagne +50 % dans toutes ses stats. Vegeta devient invulnérable, mais ne peut plus attaquer."],
  ["Fusion d’urgence","Sous 60 % de PV, Nappa peut fusionner avec Vegeta en une seule carte."],
  ["Sacrifice du prince","Sous 50 % de PV, Nappa peut se sacrifier pour donner +100 % de stats à Vegeta."],
  ["Vague désespérée","Sous 20 % de PV, lance automatiquement sa vague d’énergie sur un ennemi aléatoire. S’il le met K.-O., il récupère 30 % de ses PV."]
 ],
 pnv:[
  ["Puissance combinée","Nappa et Vegeta ont fusionné : leurs stats sont réunies et augmentées de 50 %."],
  ["Dernière vague","Sous 20 % de PV, lance automatiquement une vague d’énergie sur un ennemi aléatoire. Si elle met l’ennemi K.-O., récupère 30 % de ses PV."]
 ],
 pfz:[
  ["Armée de Freezer","Tant qu’il n’est pas transformé, invoque un soldat de Freezer à la fin de chaque tour."],
  ["Ordre de l’empereur","Si Dodoria et Zarbon sont tous les deux dans son équipe, chaque ultime utilisé par un allié déclenche aussi une attaque de base de Freezer, s’il peut agir."]
 ],
 pfz3:[
  ["Chasseur implacable","En deuxième forme, attaquer un ennemi qui réduit les dégâts qu’il reçoit lui inflige un coup critique garanti."],
  ["Résistance du conquérant","Chaque ennemi éliminé lui donne 10 % de réduction de dégâts pour le reste du combat. Ce bonus est conservé lors des transformations suivantes."]
 ],
 pfz6:[
  ["Instinct de tueur","Possède 20 % de chances de coup critique."],
  ["Exécution opportuniste","Quand un ennemi passe sous 50 % de PV, utilise automatiquement son attaque de base sur lui (1 fois par tour)."],
  ["Exécution finale","Quand un ennemi passe sous 20 % de PV, utilise automatiquement son attaque ultime sur lui (1 fois par combat)."]
 ],
 pgi:[
  ["Renfort du commando","Si toute l’équipe fait partie du commando Ginyu, invoque les membres manquants."],
  ["Changement de corps","Sous 10 % de PV (1 fois), lance Body Change sur l’ennemi le plus fort, avec 60 % de chances de rater."]
 ],
 prco:[
  ["Défense adaptative","À chaque attaque physique reçue, gagne +20 % de défense. À chaque attaque spéciale reçue, gagne +20 % de défense spéciale."],
  ["Survivant du commando","S’il survit à une attaque ultime, récupère immédiatement sa jauge d’ultime et gagne +100 % d’attaque spéciale."]
 ],
 prg:[
  ["Résistance du duo","À chaque attaque reçue, gagne +20 % de défense et de défense spéciale."],
  ["Contre-attaque du commando","S’il survit à une attaque ultime, récupère sa jauge d’ultime et gagne +150 % d’attaque spéciale."],
  ["Esprit d’équipe","Quand il lance son ultime, toute son équipe gagne +20 % dans toutes ses stats."]
 ],
 pbur:[
  ["Vitesse du commando","Gagne +20 % de vitesse à chaque tour."],
  ["Résistance à l’immobilisation","La première immobilisation subie est annulée."]
 ],
 pjb:[
  ["Duo de choc","À chaque tour, gagne +20 % de vitesse et +10 % d’attaque spéciale."],
  ["Résistance du duo","La première immobilisation subie est annulée."]
 ],
 lu2:[
  ["Puissance léopard","À chaque tour pair (2, 4, 6…), gagne +30 % d’attaque et d’attaque spéciale ainsi que +10 % de défense et de défense spéciale (cumulable)."],
  ["Shigan accéléré","Dès le tour 2, change d’illustration et son attaque de base devient un barrage de Shigan."]
 ],
 pvs1:[
  ["Rage du prince","Lorsqu’il passe sous 20 % de ses PV, charge immédiatement 25 % de sa jauge d’ultime et remplace Oozaru par « Canon garlic »."],
  ["Rivalité avec Goku","Face à un Goku adverse, son ultime est toujours « Canon garlic »."]
 ],
 psanji1:[
  ["Instinct du cuisinier","Possède 40 % de chances de coup critique."],
  ["Enchaînement du cuisinier","Lorsqu’une attaque de Sanji inflige un coup critique, il augmente toutes ses stats de 10 % pendant 2 tours puis enchaîne automatiquement avec Concasser."]
 ],
 psanji2:[
  ["Flammes du Diable","Lorsque Concasser inflige un coup critique, Sanji gagne 1 Flame Stack. À 2 Flame Stacks, il se transforme en Diable Jambe."],
  ["Diable Jambe","En forme Diable Jambe, toutes ses stats augmentent de 40 % de façon permanente et chacune de ses attaques a 25 % de chances de brûler sa cible pendant 2 tours."]
 ],
 alv:[
  ["Corps glissant","Possède 70 % de chances de nullifier une attaque physique."],
  ["Esquive offensive","Chaque attaque esquivée lui donne +10 % d’attaque pendant 2 tours (cumulable 2 fois)."]
 ],
 pic1:[
  ["Instinct de Zangetsu","À chaque attaque, plus Ichigo a perdu de PV, plus il a de chances (80 % maximum) de faire apparaître Zangetsu."],
  ["Puissance de Zangetsu","Quand Zangetsu apparaît, les dégâts de cette attaque sont augmentés de 70 %."]
 ],
 pbk1:[
  ["Esquive du Bankai","Possède 40 % de chances d’esquive."],
  ["Contre-éclair","Quand il esquive une attaque de base, se déplace derrière l’ennemi, gagne 50 % de jauge d’ultime et +30 % d’Att. spé (cumulable)."],
  ["Riposte successive","Après 2 attaques esquivées d’affilée, lance gratuitement une attaque de base sur un ennemi au hasard."]
 ],
 psas:[
  ["Réaction du Sharingan","Quand un ennemi esquive une attaque de son équipe, Sasuke réagit aussitôt (1 fois par tour) sans pouvoir être esquivé. La réaction dépend du niveau de sa marque maudite : shuriken (125 % de l’attaque), bras brisé au niveau 1 (15 % des PV max, ou 200 % de l’attaque sur un boss et attaque −30 %), Chidori noir au niveau 2 (220 % de l’attaque sur 2 ennemis)."],
  ["Rivalité avec Naruto","Avec Naruto dans l’équipe adverse, gagne +50 % dans toutes ses stats et le Sharingan est disponible immédiatement."],
  ["Marque maudite","Sous 40 % de PV, gagne +40 % dans toutes ses stats et change d’apparence. S’il était en Sharingan, il agit aussitôt."],
  ["Évolution de la marque","S’il était en Sharingan, après avoir éliminé un ennemi (ou immédiatement si Naruto est dans l’équipe adverse), peut passer au niveau 2 de la marque maudite : +35 % de stats et attaque de base « Perceuse maudite »."],
  ["Chidori maudit","Son Chidori devient bleu-violet lorsqu’il utilise la marque maudite."]
 ]
};

/* Découpages calculés depuis les textes déjà construits par les kits :
   les valeurs de configuration (pourcentages, seuils et durées) restent exactes. */
if(PS.pnami&&PS.pnami[1]){
 const p=PS.pnami[1],i=p.indexOf("<br>");
 if(i>=0)SPLITS.pnami=[["Nuages de tempête",p.slice(0,i)],["Expérience de navigation",p.slice(i+4)]];
}
if(PS.pts&&PS.pts[1]){
 const p=PS.pts[1],i=p.indexOf(". Pour chaque allié");
 if(i>=0)SPLITS.pts=[["Sabreuse tactique",p.slice(0,i+1)],["Esprit de Marine",p.slice(i+2)]];
}
if(PS.pusp&&PS.pusp[1]){
 const p=PS.pusp[1],i=p.indexOf(". Sous 40 %");
 if(i>=0)SPLITS.pusp=[["Mensonges crédibles",p.slice(0,i+1)],["Dial d’urgence",p.slice(i+2)]];
}
if(PS.pcp&&PS.pcp[1]){
 const p=PS.pcp[1],i=p.indexOf(" En forme de base"),j=p.indexOf(" S’il a déjà");
 if(i>=0&&j>i)SPLITS.pcp=[["Rumble Ball",p.slice(0,i)],["Soin d’équipe",p.slice(i+1,j)],["Monster Point automatique",p.slice(j+1)]];
}
if(PS.pfz8&&PS.pfz8[1]){
 const p=PS.pfz8[1],i=p.indexOf(" et inflige");
 if(i>=0)SPLITS.pfz8=[["Orgueil de l’empereur","La première fois qu’il subirait des dégâts mortels, il survit avec 1 PV."],["Riposte impériale",p.slice(i+4)]];
}
if(PS.pfz9&&PS.pfz9[1]){
 const p=PS.pfz9[1],i=p.indexOf(", puis se soigne");
 if(i>=0)SPLITS.pfz9=[["Exécution télékinétique",p.slice(0,i)+"."],["Régénération après résurrection",p.slice(i+2)]];
}
if(PS.lf1&&PS.lf1[1]){
 const p=PS.lf1[1],i=p.indexOf(". Avec ");
 if(i>=0)SPLITS.lf1=[["Corps de caoutchouc",p.slice(0,i+1)],["Attaques améliorées",p.slice(i+2)]];
}
if(PS.lg2&&PS.lg2[1]){
 const p=PS.lg2[1],i=p.indexOf(" et ");
 if(i>=0)SPLITS.lg2=[["Accélération continue",p.slice(0,i)+"."],["Vitesse d’attaque",p.slice(i+4)]];
}
if(PS.pgs2&&PS.pgs2[1]){
 const p=PS.pgs2[1],i=p.indexOf(". À chaque coup critique");
 if(i>=0)SPLITS.pgs2=[["Instinct du guerrier","Chance de coup critique "+p.slice(0,i).replace(/^Chance de coup critique /,"")+"."],["Critiques grandissants",p.slice(i+2)]];
}
if(PS.pgk1&&PS.pgk1[1]){
 const p=PS.pgk1[1],i=p.indexOf(". Ensuite,"),j=p.indexOf(" et, pour chaque"),q=p.indexOf("pour chaque"),k=p.lastIndexOf(". Sa jauge d’ultime");
 if(i>=0&&j>i&&q>j&&k>q)SPLITS.pgk1=[
  ["Énergie de la nature",p.slice(0,i+1)],
  ["Absorption d’énergie",p.slice(i+2,j)+"."],
  ["Renforcement défensif","Pour "+p.slice(q+5,k+1)],
  ["Charge exclusive",p.slice(k+2)]
 ];
}
if(PS.pgk2&&PS.pgk2[1]){
 const p=PS.pgk2[1],i=p.indexOf(". Dès que"),j=p.indexOf(". Impossible en Kaioken");
 if(i>=0&&j>i)SPLITS.pgk2=[
  ["Pièges de ki",p.slice(0,i+1)],
  ["Décharge des pièges",p.slice(i+2,j+1)],
  ["Réserve en Kaioken",p.slice(j+2)]
 ];
}
if(PS.pnrg&&PS.pnrg[1]){
 const p=PS.pnrg[1],i=p.indexOf(". Quand il exécute");
 if(i>=0)SPLITS.pnrg=[["Chef des crapauds",p.slice(0,i+1)],["Bouclier d’exécution",p.slice(i+2)]];
}

const MAP={};
for(const [id,parts] of Object.entries(SPLITS)){
 if(!PS[id]||!Array.isArray(parts)||!parts.length)continue;
 const ids=[id];
 parts.forEach((part,i)=>{
  const key=i===0?id:"sgpp_"+id+"_"+(i+1);
  PS[key]=part;
  if(i>0)ids.push(key);
 });
 MAP[id]=ids;
}
window.SG_PERM_PASSIVES=function(u){
 const src=u&&Array.isArray(u.ps)?u.ps:[];
 const out=[];
 src.forEach(id=>(MAP[id]||[id]).forEach(key=>{if(!out.includes(key))out.push(key)}));
 return out;
};
})();