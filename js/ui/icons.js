/* Icônes des personnages (booster Konosuba + booster Frieren) : remplace les petits emojis par des dessins.
   Chargé en DERNIER (après game.js et les autres scripts). Les SVG sont dans assets/icons/ (un fichier par personnage).
   Principe : POOL[i].e (l'emoji du perso) devient la balise <ico-c class=i-nom></ico-c> (écrite sans guillemets pour ne rien casser
   si elle est insérée dans un attribut) qui s'affiche comme une image de la taille d'un emoji (voir icons.css).
   ALT[nom] (emoji de la version shiny) devient la même icône avec un ✨ (classe s-nom).
   Pour ajouter un perso : dessine assets/icons/<slug>.svg, ajoute-le dans MAP ici et ses 2 classes dans icons.css. */
(function(){
const MAP={"Megumin": "megumin", "Frieren": "frieren", "Aqua": "aqua", "Satou Kazuma": "satou-kazuma", "Darkness": "darkness", "Wiz": "wiz", "Luna": "luna", "Sena": "sena", "Keith": "keith", "Grenouille géante": "grenouille-geante", "Yunyun": "yunyun", "Mitsurugi": "mitsurugi", "Beldia": "beldia", "Dust": "dust", "Chris": "chris", "Eris": "eris", "Vanir": "vanir", "Wolbach": "wolbach", "Scharf": "scharf", "Ehre": "ehre", "Richter": "richter", "Laufen": "laufen", "Kanne": "kanne", "Lawine": "lawine", "Methode": "methode", "Land": "land", "Wirbel": "wirbel", "Denken": "denken", "Genau": "genau", "Sense": "sense", "Edel": "edel", "Fern": "fern", "Ubel": "ubel", "Serie": "serie"};
const mk=(n,sh)=>"<ico-c class="+(sh?"s-":"i-")+MAP[n]+"></ico-c>";
POOL.forEach(c=>{if(!MAP[c.n])return;c.e0=c.e;c.e=mk(c.n,0);if(c.s)c.s=mk(c.n,1)});
if(typeof ALT!="undefined")for(const n in MAP)ALT[n]=mk(n,1);
Object.values(MAP).forEach(s=>{const i=new Image();i.src="assets/icons/"+s+".svg"});
/* filet de sécurité : si un texte brut (textContent…) reçoit la balise, on la transforme en vraie icône */
const fix=root=>{if(!root)return;
 /* perf : test natif d'abord (cas courant : aucun texte brut « <ico-c »). Le parcours texte par texte en JS, relancé à chaque mutation du DOM pendant les combats, n'a lieu que si la balise est vraiment présente. */
 if(root.nodeType==3?root.nodeValue.indexOf("<ico-c")<0:(root.textContent||"").indexOf("<ico-c")<0)return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT),L=[];while(w.nextNode())if(w.currentNode.nodeValue.indexOf("<ico-c")>=0)L.push(w.currentNode);
 L.forEach(t=>{const p=t.parentNode;if(!p||p.nodeName=="SCRIPT"||p.nodeName=="STYLE"||p.nodeName=="TEXTAREA")return;const s=document.createElement("span");s.innerHTML=t.nodeValue;p.replaceChild(s,t)})};
new MutationObserver(ms=>{for(const m of ms){if(m.type=="characterData"){if(m.target.nodeValue.indexOf("<ico-c")>=0)fix(m.target.parentNode)}else m.addedNodes.forEach(n=>{if(n.nodeType==3){if(n.nodeValue.indexOf("<ico-c")>=0)fix(n.parentNode)}else if(n.nodeType==1)fix(n)})}}).observe(document.body,{childList:true,subtree:true,characterData:true});
})();
