/* Icônes des objets — dessinées à la main en SVG (aucun emoji).
   Chargé après game.js. Chaque icône est un SVG inline (viewBox 64×64) qui prend la taille
   du texte (1em) : il remplace l'emoji partout (collection, shop, team, choix d'objet, combat).
   Pour changer une icône : modifier ICONS[id_de_l_objet]. */
(function(){
"use strict";
const O='stroke="#1d1230" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"';
const star=(x,y,r,c)=>`<path d="M${x} ${y-r}L${x+r*.28} ${y-r*.28}L${x+r} ${y}L${x+r*.28} ${y+r*.28}L${x} ${y+r}L${x-r*.28} ${y+r*.28}L${x-r} ${y}L${x-r*.28} ${y-r*.28}Z" fill="${c}"/>`;
const blossom=(x,y,r)=>{let p="";for(let i=0;i<5;i++){const a=(i*72-90)*Math.PI/180;
 p+=`<circle cx="${(x+Math.cos(a)*r*.62).toFixed(1)}" cy="${(y+Math.sin(a)*r*.62).toFixed(1)}" r="${(r*.5).toFixed(1)}" fill="#ffc4da" stroke="#d3608e" stroke-width="1.1"/>`}
 return p+`<circle cx="${x}" cy="${y}" r="${(r*.26).toFixed(1)}" fill="#ffe27a" stroke="#c9972f" stroke-width=".8"/>`};
const ringPath='M15 40A17 16 0 1 0 49 40A17 16 0 1 0 15 40ZM22 40A10 9 0 1 0 42 40A10 9 0 1 0 22 40Z';

const ICONS={
/* Pierre de force : roc rouge à facettes gravé d'une épée */
force:`<polygon points="9,38 15,21 31,10 49,15 56,31 51,49 33,56 15,51" fill="#b5483a"/>
<polygon points="15,21 31,10 49,15 33,27" fill="#e8806b"/>
<polygon points="33,27 49,15 56,31 51,49 33,56" fill="#8a2f26"/>
<polygon points="9,38 15,21 33,27 33,56 15,51" fill="#a03c30"/>
<polygon points="9,38 15,21 31,10 49,15 56,31 51,49 33,56 15,51" fill="none" ${O}/>
<g fill="#ffe3a3" stroke="#7a2a20" stroke-width="1.2" stroke-linejoin="round"><path d="M32 19L36 24V38H28V24Z"/><rect x="22" y="38" width="20" height="4" rx="2"/><rect x="30" y="42" width="4" height="8" rx="1.5"/></g>`,
/* Orbe de magie : sphère violette sur son support, étoiles à l'intérieur */
magie:`<path d="M19 56L23 46H41L45 56Z" fill="#7a5230" ${O}/>
<rect x="16" y="53" width="32" height="6" rx="3" fill="#946a3e" ${O}/>
<circle cx="32" cy="29" r="19" fill="#7b3fd6"/>
<circle cx="35" cy="33" r="13" fill="#5a2aa6"/>
<circle cx="32" cy="29" r="19" fill="none" ${O}/>
<ellipse cx="23.5" cy="19" rx="6" ry="3.6" transform="rotate(-38 23.5 19)" fill="#e2c7ff"/>
${star(36,31,6,"#ffe66d")}<circle cx="44" cy="40" r="1.8" fill="#ffe66d"/><circle cx="26" cy="39" r="1.4" fill="#ffe66d"/>`,
/* Bouclier de fer : écu d'acier renforcé en croix */
fer:`<path d="M32 5L55 12V30C55 44 45 53 32 59C19 53 9 44 9 30V12Z" fill="#9aa6b6"/>
<path d="M32 5L55 12V30C55 44 45 53 32 59Z" fill="#74808f"/>
<path d="M32 11L49 16.5V30C49 41 42 48 32 53C22 48 15 41 15 30V16.5Z" fill="none" stroke="#dfe6ef" stroke-width="2"/>
<g fill="#dfe6ef" stroke="#4a5566" stroke-width="1.2" stroke-linejoin="round"><rect x="29" y="16" width="6" height="34" rx="2"/><rect x="18" y="27" width="28" height="6" rx="2"/></g>
<circle cx="32" cy="30" r="4" fill="#c9972f" stroke="#4a5566" stroke-width="1.2"/>
<circle cx="21" cy="19" r="1.8" fill="#4a5566"/><circle cx="43" cy="19" r="1.8" fill="#4a5566"/>
<path d="M32 5L55 12V30C55 44 45 53 32 59C19 53 9 44 9 30V12Z" fill="none" ${O}/>`,
/* Talisman runique : pendentif rond gravé d'une rune, sur son cordon */
rune:`<path d="M16 3C18 12 26 15 32 15C38 15 46 12 48 3" fill="none" stroke="#7a5230" stroke-width="3" stroke-linecap="round"/>
<circle cx="32" cy="17" r="4" fill="none" stroke="#d9a93c" stroke-width="3"/>
<circle cx="32" cy="39" r="18" fill="#2f8f97" ${O}/>
<circle cx="32" cy="39" r="13" fill="#1d5f68"/>
<circle cx="32" cy="39" r="13" fill="none" stroke="#8fe8ee" stroke-width="1.5" stroke-dasharray="3 3"/>
<path d="M32 48V30M32 38L24.5 30.5M32 38L39.5 30.5" fill="none" stroke="#c9fbff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="24" cy="28" r="2.6" fill="#d8fdff" opacity=".45"/>`,
/* Bottes du vent : botte de cuir ailée, avec des volutes de vent */
vent:`<path d="M12 30C4 31 2 22 5 14C7 19 10 21 14 21Z" fill="#f4f9ff" ${O}/>
<path d="M12 37C5 39 3 33 4 27C7 31 10 31 13 30Z" fill="#cfe6ff" ${O}/>
<path d="M16 8H34V33C34 38 38 40 46 42C53 44 57 47 57 52V55H14Q12 55 12 52V12Q12 8 16 8Z" fill="#b9733a"/>
<path d="M34 33C34 38 38 40 46 42C53 44 57 47 57 52V55H34Z" fill="#9a5c2b"/>
<path d="M12 49H57V56H14Q12 56 12 54Z" fill="#5a3a1e"/>
<path d="M16 8H34V33C34 38 38 40 46 42C53 44 57 47 57 52V55H14Q12 55 12 52V12Q12 8 16 8Z" fill="none" ${O}/>
<rect x="12" y="8" width="24" height="10" rx="3" fill="#ecc97f" ${O}/>
<path d="M19 25H29M19 31H29" stroke="#5a3a1e" stroke-width="2.2" stroke-linecap="round"/>
<path d="M40 14H52a4 4 0 1 0-4-4" fill="none" stroke="#7fd0ff" stroke-width="3" stroke-linecap="round"/>
<path d="M40 24H56a4 4 0 1 1-4 4" fill="none" stroke="#7fd0ff" stroke-width="3" stroke-linecap="round"/>`,
/* Cœur de vie : cœur rouge brillant marqué d'une croix de soin */
vie:`<path d="M32 57C10 41 6 29 6 21C6 12 13 7 20 7C26 7 30 10 32 14C34 10 38 7 44 7C51 7 58 12 58 21C58 29 54 41 32 57Z" fill="#e0344f"/>
<path d="M32 57C54 41 58 29 58 21C58 12 51 7 44 7C38 7 34 10 32 14Z" fill="#b8213a"/>
<path d="M32 57C10 41 6 29 6 21C6 12 13 7 20 7C26 7 30 10 32 14C34 10 38 7 44 7C51 7 58 12 58 21C58 29 54 41 32 57Z" fill="none" ${O}/>
<path d="M13 20C13 16 16 13 20 13" fill="none" stroke="#ffd0d8" stroke-width="3.5" stroke-linecap="round"/>
<path d="M32 26V42M24 34H40" stroke="#ffe3e8" stroke-width="4.4" stroke-linecap="round"/>`,
/* Anneau du guerrier : anneau d'or, rubis taillé et pointes d'acier */
guerrier:`<path fill-rule="evenodd" d="${ringPath}" fill="#e3b23c" ${O}/>
<path d="M18.5 36Q17.5 44 21.5 50" fill="none" stroke="#fff1b3" stroke-width="2.4" stroke-linecap="round"/>
<polygon points="22,15 11,9 19,22" fill="#cfd6e2" ${O}/><polygon points="42,15 53,9 45,22" fill="#cfd6e2" ${O}/>
<polygon points="32,5 43,15 32,27 21,15" fill="#d6283a" ${O}/>
<polygon points="32,5 43,15 32,15" fill="#ff8a96"/>`,
/* Anneau du mage : anneau d'argent, gemme bleue et étincelles magiques */
mage:`<path fill-rule="evenodd" d="${ringPath}" fill="#cdd6e6" ${O}/>
<path d="M18.5 36Q17.5 44 21.5 50" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round"/>
<polygon points="32,3 42,9 42,21 32,27 22,21 22,9" fill="#5b8cff" ${O}/>
<polygon points="32,3 42,9 32,15 22,9" fill="#b3ceff"/><polygon points="32,15 42,9 42,21 32,27" fill="#3f66d6"/>
${star(53,26,5,"#ffe66d")}${star(11,22,4,"#ffe66d")}`,
/* Cape de l'aventurier : cape à capuche fermée par une broche */
cape:`<path d="M32 6C24 6 19 12 19 19L8 52Q8 56 12 56H52Q56 56 56 52L45 19C45 12 40 6 32 6Z" fill="#2e8b6a"/>
<path d="M32 6C40 6 45 12 45 19L56 52Q56 56 52 56H38L36 24Z" fill="#226b52"/>
<path d="M24 56L23 41M41 56L42 41" fill="none" stroke="#1d5a45" stroke-width="2" stroke-linecap="round"/>
<path d="M10 49H54" fill="none" stroke="#e3b23c" stroke-width="3"/>
<path d="M32 6C24 6 19 12 19 19L8 52Q8 56 12 56H52Q56 56 56 52L45 19C45 12 40 6 32 6Z" fill="none" ${O}/>
<path d="M24 20C24 14 28 11 32 11C36 11 40 14 40 20C38 24 35 26 32 26C29 26 26 24 24 20Z" fill="#14382a" ${O}/>
<path d="M22 31C28 35 36 35 42 31" fill="none" stroke="#b9e7d2" stroke-width="2.5" stroke-linecap="round"/>
<circle cx="32" cy="34" r="4.2" fill="#e3b23c" ${O}/><circle cx="30.8" cy="32.8" r="1.2" fill="#fff3c0"/>`,
/* Pierre de force ancestrale : menhir moussu aux runes orange qui rougeoient */
force2:`<path d="M20 58L16 30L22 10L36 6L46 14L48 34L44 58Z" fill="#7d7468"/>
<path d="M22 10L36 6L34 21L19 25Z" fill="#a39a8c"/>
<path d="M36 6L46 14L48 34L44 58H34V21Z" fill="#5f574d"/>
<path d="M20 58L19 50Q24 45 28 51Q33 46 38 52L44 58Z" fill="#5c8f4a"/>
<path d="M20 58L16 30L22 10L36 6L46 14L48 34L44 58Z" fill="none" ${O}/>
<path d="M30 20V44M30 28L25 23M30 28L35 23M30 36L36 31M24 41H36" fill="none" stroke="#ff9a2f" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity=".3"/>
<path d="M30 20V44M30 28L25 23M30 28L35 23M30 36L36 31M24 41H36" fill="none" stroke="#ffc14d" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
<path d="M39 15L41 21L38 26" fill="none" stroke="#3d372f" stroke-width="1.4" stroke-linecap="round"/>`,
/* Couronne de Sakura : couronne d'or ornée de fleurs de cerisier */
sakura:`<path d="M10 50L9 27L21 36L32 19L43 36L55 27L54 50Z" fill="#e8b73a" ${O}/>
<path d="M32 19L43 36L54 50H32Z" fill="#c8922a" opacity=".55"/>
<rect x="10" y="46" width="44" height="10" rx="2" fill="#c8922a" ${O}/>
<circle cx="20" cy="51" r="2.3" fill="#ff7fae"/><circle cx="32" cy="51" r="2.3" fill="#ff7fae"/><circle cx="44" cy="51" r="2.3" fill="#ff7fae"/>
${blossom(9,26,6.5)}${blossom(32,17,8)}${blossom(55,26,6.5)}`,
/* Talismans : charme de papier orné d'un sceau à la lettre de la rareté */
"tal-n":`<path d="M32 3V9" fill="none" stroke="#c8922a" stroke-width="2.4" stroke-linecap="round"/>
<rect x="17" y="9" width="30" height="46" rx="4" fill="#f6ecd2" ${O}/>
<rect x="21" y="13" width="22" height="38" rx="2" fill="none" stroke="#c8922a" stroke-width="1.2"/>
<circle cx="32" cy="32" r="11.5" fill="#8d96a6" ${O}/>
<text x="32" y="37" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="16" fill="#fff" stroke="#3a4150" stroke-width=".8">N</text>
<path d="M27 55L25 62M32 55V63M37 55L39 62" fill="none" stroke="#d94a5a" stroke-width="2.4" stroke-linecap="round"/>
<path d="M25 18H39M25 46H39" stroke="#8d96a6" stroke-width="1.6" stroke-linecap="round"/>`,
"tal-r":`<path d="M32 3V9" fill="none" stroke="#c8922a" stroke-width="2.4" stroke-linecap="round"/>
<rect x="17" y="9" width="30" height="46" rx="4" fill="#f6ecd2" ${O}/>
<rect x="21" y="13" width="22" height="38" rx="2" fill="none" stroke="#c8922a" stroke-width="1.2"/>
<circle cx="32" cy="32" r="11.5" fill="#3f8cf0" ${O}/>
<text x="32" y="37" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="16" fill="#fff" stroke="#173a73" stroke-width=".8">R</text>
<path d="M27 55L25 62M32 55V63M37 55L39 62" fill="none" stroke="#d94a5a" stroke-width="2.4" stroke-linecap="round"/>
<path d="M25 18H39M25 46H39" stroke="#3f8cf0" stroke-width="1.6" stroke-linecap="round"/>`,
"tal-sr":`<path d="M32 3V9" fill="none" stroke="#c8922a" stroke-width="2.4" stroke-linecap="round"/>
<rect x="17" y="9" width="30" height="46" rx="4" fill="#f6ecd2" ${O}/>
<rect x="21" y="13" width="22" height="38" rx="2" fill="none" stroke="#c8922a" stroke-width="1.2"/>
<circle cx="32" cy="32" r="11.5" fill="#a455f0" ${O}/>
<text x="32" y="36" text-anchor="middle" font-family="Arial Black,Arial,sans-serif" font-weight="900" font-size="12" fill="#fff" stroke="#43157a" stroke-width=".8">SR</text>
<path d="M27 55L25 62M32 55V63M37 55L39 62" fill="none" stroke="#d94a5a" stroke-width="2.4" stroke-linecap="round"/>
<path d="M25 18H39M25 46H39" stroke="#a455f0" stroke-width="1.6" stroke-linecap="round"/>`
};

const svg=b=>`<svg class="ii" viewBox="0 0 64 64" aria-hidden="true" focusable="false">${b}</svg>`;
if(typeof ITEMS!="undefined")ITEMS.forEach(it=>{if(ICONS[it.id])it.e=svg(ICONS[it.id])});

const st=document.createElement("style");
st.textContent=".ii{width:1em;height:1em;display:inline-block;vertical-align:-.14em;overflow:visible;pointer-events:none}"
 +".its .is .ii{width:1.3em;height:1.3em;vertical-align:middle}"
 +".u span .ii{width:14px;height:14px;vertical-align:-3px}"
 +".dp p .ii,.itrow .ii,.mb p .ii{margin-right:.15em}";
document.head.appendChild(st);
window.ITEM_ICONS=ICONS;
})();
