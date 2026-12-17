/*
 * Tags des cartes — module chargé en dernier, après la création complète de POOL.
 * Chaque carte reçoit une liste de tags éditoriale (10 maximum).
 * Pour ajouter/modifier des tags : compléter CARD_TAGS ci-dessous.
 */
(function(){
"use strict";
const CARD_TAGS={
 /* Konosuba */
 "Luna":["Konosuba","Employée de guilde","Ninja","Support"],
 "Sena":["Konosuba","Employée de guilde","Justice","Support"],
 "Keith":["Konosuba","Aventurier","Épéiste"],
 "Grenouille géante":["Konosuba","Monstre","Amphibien"],
 "Yunyun":["Konosuba","Mage","Crimson Demon","Magie"],
 "Mitsurugi":["Konosuba","Aventurier","Épéiste","Héros"],
 "Beldia":["Konosuba","Démon","Général du Roi-Démon","Mort-vivant"],
 "Dust":["Konosuba","Aventurier","Combattant"],
 "Chris":["Konosuba","Voleuse","Aventurière","Agilité"],
 "Eris":["Konosuba","Déesse","Divinité","Soin"],
 "Vanir":["Konosuba","Démon","Masque","Général du Roi-Démon"],
 "Darkness":["Konosuba","Croisé","Chevalier","Tank","Équipe de Kazuma"],
 "Wiz":["Konosuba","Liche","Mage","Magie","Mort-vivant"],
 "Capitaine Fantôme":["Konosuba","Démon","Mort-vivant","Monstre"],
 "Requin Spectral":["Konosuba","Démon","Monstre","Aquatique"],
 "Aqua":["Konosuba","Déesse","Archiprêtresse","Soin","Eau","Équipe de Kazuma"],
 "Satou Kazuma":["Konosuba","Aventurier","Voleur","Stratège","Équipe de Kazuma"],
 "Megumin":["Konosuba","Mage","Crimson Demon","Équipe de Kazuma"],
 "Wolbach":["Konosuba","Déesse","Démon","Divinité"],
 /* Frieren */
 "Scharf":["Frieren","Mage","Examen de première classe"],
 "Ehre":["Frieren","Mage","Examen de première classe"],
 "Richter":["Frieren","Mage","Examen de première classe"],
 "Laufen":["Frieren","Mage","Examen de première classe","Magie"],
 "Kanne":["Frieren","Mage","Examen de première classe"],
 "Lawine":["Frieren","Mage","Examen de première classe"],
 "Methode":["Frieren","Mage","Examen de première classe"],
 "Land":["Frieren","Mage","Examen de première classe"],
 "Wirbel":["Frieren","Mage","Examen de première classe"],
 "Denken":["Frieren","Mage","Examen de première classe","Ancien"],
 "Genau":["Frieren","Mage","Examinateur","Première classe"],
 "Sense":["Frieren","Mage","Examinateur","Première classe"],
 "Edel":["Frieren","Mage","Examen de première classe"],
 "Fern":["Frieren","Mage","Apprentie de Frieren"],
 "Ubel":["Frieren","Mage","Examen de première classe"],
 "Frieren":["Frieren","Elfe","Mage","Grande mage"],
 "Serie":["Frieren","Elfe","Mage","Légende"],
 /* Solo Leveling */
 "Mari Ishida":["Solo Leveling","Chasseur"],
 "Minoru Hoshino":["Solo Leveling","Chasseur"],
 "Atsushi Kumamoto":["Solo Leveling","Chasseur"],
 "Hanekawa":["Solo Leveling","Chasseur"],
 "Ippei Izawa":["Solo Leveling","Chasseur"],
 "Kei":["Solo Leveling","Chasseur"],
 "Akari Shimizu":["Solo Leveling","Chasseur"],
 "Kenzo Tanaka":["Solo Leveling","Chasseur"],
 "Tatsumi Fushijima":["Solo Leveling","Chasseur"],
 "Min Byung-Gyu":["Solo Leveling","Chasseur","Soigneur"],
 "Ma Dongwook":["Solo Leveling","Chasseur","Tank"],
 "Choi Jong-in":["Solo Leveling","Chasseur","Mage"],
 "Baek Yoonho":["Solo Leveling","Chasseur","Rang S","Transformation"],
 "Cha Hae-In":["Solo Leveling","Chasseur","Rang S","Épéiste","Guilde des Chasseurs"],
 "Goto Ryuji":["Solo Leveling","Chasseur","Rang S","Japon","Épéiste"],
 "Sung Jin Woo":["Solo Leveling","Chasseur","Rang S","Monarque des ombres","Nécromancien","Invocation"],
 "Beru":["Solo Leveling","Fourmi magique","Ombre","Soldat d'ombre","Roi des fourmis"],
 /* Dragon Ball */
 "Dende":["Dragon Ball","Guérisseur","Soutien"],
 "Nail":["Dragon Ball","Guerrier namek"],
 "Cui":["Dragon Ball","Armée de Freezer","Soldat"],
 "Dodoria":["Dragon Ball","Armée de Freezer","Général"],
 "Zarbon":["Dragon Ball","Armée de Freezer","Officier","Transformation"],
 "Bulma":["Dragon Ball","Terrien","Inventrice","Capsule Corporation"],
 "Soldat de Freezer":["Dragon Ball","Armée de Freezer","Soldat"],
 "Saibamen":["Dragon Ball","Créature","Cellule"],
 "Chaozu":["Dragon Ball","Terrien","Guerrier Z"],
 "Yajirobe":["Dragon Ball","Terrien","Épéiste","Guerrier Z"],
 "Piccolo (Saga Namek)":["Dragon Ball","Guerrier Z","Ki"],
 "Jeice":["Dragon Ball","Force Ginyu","Armée de Freezer"],
 "Burta":["Dragon Ball","Force Ginyu","Armée de Freezer","Vitesse"],
 "Raditz":["Dragon Ball","Saiyan","Armée de Freezer"],
 "Nappa":["Dragon Ball","Saiyan","Armée de Vegeta"],
 "Guldo":["Dragon Ball","Force Ginyu","Armée de Freezer"],
 "Recoome":["Dragon Ball","Force Ginyu","Armée de Freezer"],
 "Krillin":["Dragon Ball","Terrien","Guerrier Z","Arts martiaux"],
 "Gohan (Saga Namek)":["Dragon Ball","Saiyan hybride","Guerrier Z"],
 "Tien":["Dragon Ball","Terrien","Guerrier Z","Arts martiaux"],
 "Yamcha":["Dragon Ball","Terrien","Guerrier Z","Arts martiaux"],
 "Goku (Namek Saga)":["Dragon Ball","Saiyan","Guerrier Z","Super Saiyan"],
 "Vegeta (Namek Saga)":["Dragon Ball","Saiyan","Prince des Saiyans"],
 "Freezer":["Dragon Ball","Race de Freezer","Empereur","Armée de Freezer","Transformation"],
 "Ginyu":["Dragon Ball","Force Ginyu","Capitaine","Armée de Freezer"],
 "Goku et Piccolo":["Dragon Ball","Guerrier Z","Duo","Saiyan"],
 "Vegeta (Saiyan Saga)":["Dragon Ball","Saiyan","Prince des Saiyans"],
 /* Naruto */
 "Haruno Sakura (PTS)":["Naruto","Konoha","Kunoichi","Équipe 7"],
 "Ino Yamanaka":["Naruto","Konoha","Kunoichi","Clan Yamanaka"],
 "Tenten":["Naruto","Konoha","Kunoichi"],
 "Naruto Uzumaki":["Naruto","Konoha","Jinchûriki","Kyûbi","Équipe 7"],
 "Sasuke Uchiha":["Naruto","Konoha","Uchiha","Shinobi","Sharingan","Équipe 7"],
 "Shino Aburame":["Naruto","Konoha","Clan Aburame","Shinobi","Insectes"],
 "Shikamaru Nara (PTS)":["Naruto","Konoha","Clan Nara","Shinobi","Stratège"],
 "Rock Lee (PTS)":["Naruto","Konoha","Taijutsu","Shinobi"],
 "Neji Hyuga (PTS)":["Naruto","Konoha","Clan Hyûga","Byakugan","Shinobi"],
 "Haku":["Naruto","Kirigakure","Shinobi","Kekkei Genkai","Glace"],
 "Zabuza Momochi":["Naruto","Kirigakure","Épéiste","Sept épéistes de la brume","Shinobi"],
 "Tayuya":["Naruto","Son","Quartet du Son","Genjutsu","Shinobi"],
 "Hinata Hyuga":["Naruto","Konoha","Clan Hyûga","Byakugan","Kunoichi"],
 "Kiba Inuzuka (PTS)":["Naruto","Konoha","Clan Inuzuka","Shinobi"],
 "Choji Akimichi (PTS)":["Naruto","Konoha","Clan Akimichi","Shinobi","Force"],
 "Temari":["Naruto","Suna","Kunoichi","Vent"],
 "Kankuro":["Naruto","Suna","Marionnettiste","Shinobi"],
 "Jirobo":["Naruto","Son","Quartet du Son","Force","Shinobi"],
 "Kabuto Yakushi":["Naruto","Shinobi","Espion","Médecine","Orochimaru"],
 "Ukon et Sakon":["Naruto","Son","Quartet du Son","Shinobi","Duo"],
 "Kidomaru":["Naruto","Son","Quartet du Son","Shinobi"],
 "Kakashi":["Naruto","Konoha","Jônin","Sharingan","Équipe 7"],
 "Gaara (PTS)":["Naruto","Suna","Kazekage","Jinchûriki","Sable"],
 /* One Piece */
 "Baggy le clown":["One Piece","Pirate","Capitaine","Fruit du démon","Buggy"],
 "Capitaine Kuro":["One Piece","Pirate","Capitaine","Black Cat Pirates","Assassin"],
 "Don Krieg":["One Piece","Pirate","Amiral de la flotte","Armes"],
 "Wapol":["One Piece","Pirate","Roi","Fruit du démon"],
 "Usopp (PTS)":["One Piece","Pirate","Équipage du Chapeau de paille","Tireur d'élite"],
 "Franky (PTS)":["One Piece","Pirate","Équipage du Chapeau de paille","Charpentier","Cyborg"],
 "Chopper (PTS)":["One Piece","Pirate","Équipage du Chapeau de paille","Médecin","Renne"],
 "Nami (PTS)":["One Piece","Pirate","Équipage du Chapeau de paille","Navigatrice"],
 "Octy":["One Piece","Homme-poisson","Pirate","Épéiste","Pirates d'Arlong"],
 "Alvida":["One Piece","Pirate","Capitaine","Fruit du démon"],
 "Smoker":["One Piece","Marine","Vice-amiral","Logia","Fumée"],
 "Mr.1":["One Piece","Baroque Works","Assassin","Fruit du démon"],
 "Mr.2":["One Piece","Baroque Works","Okama","Fruit du démon"],
 "Blueno":["One Piece","CP9","Gouvernement mondial","Fruit du démon"],
 "Kaku":["One Piece","CP9","Gouvernement mondial","Épéiste","Fruit du démon"],
 "Tashigi":["One Piece","Marine","Épéiste","Sabreuse"],
 "Jabura":["One Piece","CP9","Gouvernement mondial","Zoan"],
 "Mr.3":["One Piece","Baroque Works","Fruit du démon"],
 "Arlong":["One Piece","Homme-poisson","Pirate","Capitaine","Pirates d'Arlong"],
 "Nico Robin (PTS)":["One Piece","Pirate","Équipage du Chapeau de paille","Archéologue","Fruit du démon"],
 "Dracule Mihawk":["One Piece","Pirate","Grand Corsaire","Épéiste"],
 "Zoro (Enies Lobby)":["One Piece","Pirate","Équipage du Chapeau de paille","Épéiste"],
 "Sanji (Enies Lobby)":["One Piece","Pirate","Équipage du Chapeau de paille","Cuisinier"],
 "Luffy (Enies Lobby)":["One Piece","Pirate","Équipage du Chapeau de paille","Capitaine","Fruit du démon"],
 "Rob Lucci":["One Piece","CP9","Gouvernement mondial","Zoan"],
 /* Bleach */
 "Fishbone":["Bleach","Hollow","Monstre"],
 "Grand Fisher":["Bleach","Hollow","Arrancar","Monstre"],
 "Uryu Ishida (Soul Society)":["Bleach","Quincy","Archer"],
 "Ikkaku Madarame":["Bleach","Soul Reaper","11e Division","Shinigami","Épéiste"],
 "Menos Grande":["Bleach","Hollow","Menos","Monstre"],
 "Sado Yasutora (Chad)":["Bleach","Humain","Fullbringer","Combattant"],
 "Orihime Inoue":["Bleach","Humaine","Fullbringer","Soigneuse","Support"],
 "Ichigo (Soul Society)":["Bleach","Soul Reaper","Substitute Shinigami","Épéiste"],
 "Zaraki Kenpachi":["Bleach","Soul Reaper","Capitaine","11e Division","Épéiste","Gotei 13"],
 "Renji Abarai":["Bleach","Soul Reaper","Vice-capitaine","6e Division","Épéiste","Bankai"],
 "Tosen Kaname":["Bleach","Soul Reaper","Capitaine","9e Division","Gotei 13"],
 "Komamura":["Bleach","Soul Reaper","Capitaine","7e Division","Gotei 13"],
 "Mayuri":["Bleach","Soul Reaper","Capitaine","12e Division","Scientifique","Gotei 13"],
 "Yoruichi":["Bleach","Shinigami","Ancienne capitaine","2e Division"],
 "Byakuya Kuchiki":["Bleach","Soul Reaper","Capitaine","6e Division","Épéiste","Noble","Gotei 13"],
 /* Vocaloid */
 "Hatsune Miku":["Vocaloid","Chanteuse virtuelle","Musique","Idole"],
 "Kasane Teto":["Synthesizer V","Chanteuse virtuelle","Musique","Idole"]
};
const GROUPS=[
 ["Konosuba",["Luna","Sena","Keith","Grenouille géante","Yunyun","Mitsurugi","Beldia","Dust","Chris","Eris","Vanir","Darkness","Wiz","Aqua","Satou Kazuma","Megumin","Wolbach"]],
 ["Frieren",["Scharf","Ehre","Richter","Laufen","Kanne","Lawine","Methode","Land","Wirbel","Denken","Genau","Sense","Edel","Fern","Ubel","Frieren","Serie"]],
 ["Solo Leveling",["Mari Ishida","Minoru Hoshino","Atsushi Kumamoto","Hanekawa","Ippei Izawa","Kei","Akari Shimizu","Kenzo Tanaka","Tatsumi Fushijima","Min Byung-Gyu","Ma Dongwook","Choi Jong-in","Baek Yoonho","Cha Hae-In","Goto Ryuji","Sung Jin Woo","Beru"]],
 ["Dragon Ball",["Dende","Nail","Cui","Dodoria","Zarbon","Bulma","Soldat de Freezer","Saibamen","Chaozu","Yajirobe","Piccolo (Saga Namek)","Jeice","Burta","Raditz","Nappa","Guldo","Recoome","Krillin","Gohan (Saga Namek)","Tien","Yamcha","Goku (Namek Saga)","Vegeta (Namek Saga)","Freezer","Ginyu","Goku et Piccolo","Vegeta (Saiyan Saga)"]],
 ["Naruto",["Haruno Sakura (PTS)","Ino Yamanaka","Tenten","Naruto Uzumaki","Sasuke Uchiha","Shino Aburame","Shikamaru Nara (PTS)","Rock Lee (PTS)","Neji Hyuga (PTS)","Haku","Zabuza Momochi","Tayuya","Hinata Hyuga","Kiba Inuzuka (PTS)","Choji Akimichi (PTS)","Temari","Kankuro","Jirobo","Kabuto Yakushi","Ukon et Sakon","Kidomaru","Kakashi","Gaara (PTS)"]],
 ["One Piece",["Baggy le clown","Capitaine Kuro","Don Krieg","Wapol","Usopp (PTS)","Franky (PTS)","Chopper (PTS)","Nami (PTS)","Octy","Alvida","Smoker","Mr.1","Mr.2","Blueno","Kaku","Tashigi","Jabura","Mr.3","Arlong","Nico Robin (PTS)","Zoro (Enies Lobby)","Sanji (Enies Lobby)","Luffy (Enies Lobby)","Rob Lucci"]],
 ["Bleach",["Fishbone","Grand Fisher","Uryu Ishida (Soul Society)","Ikkaku Madarame","Menos Grande","Sado Yasutora (Chad)","Orihime Inoue","Ichigo (Soul Society)","Zaraki Kenpachi","Renji Abarai","Tosen Kaname","Komamura","Mayuri","Yoruichi","Byakuya Kuchiki"]],
 ["Vocaloid",["Hatsune Miku","Kasane Teto"]]
];
const GROUP_BY_NAME=new Map();
GROUPS.forEach(([series,names])=>names.forEach(n=>GROUP_BY_NAME.set(n,series)));
const cleanTags=tags=>{const out=[],seen=new Set();(tags||[]).filter(Boolean).forEach(x=>{let v=String(x).trim();if(!v)return;const alias={"crusader":"Croisé","shinigami":"Soul Reaper"};v=alias[v.toLowerCase()]||v;const k=v.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();if(!seen.has(k)){seen.add(k);out.push(v)}});return out.slice(0,10)};
function tagsFor(card){
 const explicit=CARD_TAGS[card.n]||[];
 const series=GROUP_BY_NAME.get(card.n)||(typeof BN!=="undefined"&&BN[card.b||0]&&BN[card.b||0].n)||"Sakura Gacha";
 const base=explicit.length?explicit:[series,"Personnage"];
 return cleanTags(base);
}
POOL.forEach(card=>{card.tags=tagsFor(card)});
const allTags=()=>[...new Set(POOL.flatMap(c=>c.tags||[]))].sort((a,b)=>a.localeCompare(b,"fr"));
window.SGCardTags={
 get(name){const c=POOL.find(x=>x.n===name);return c?(c.tags||[]).slice():[]},
 set(name,tags){const c=POOL.find(x=>x.n===name);if(!c)return false;c.tags=cleanTags(tags);return true},
 all:allTags,
 max:10
};
/* Affichage des tags dans la fiche d'une carte. */
if(typeof md==="function"){
 const _sgMd=md;
 md=function(){_sgMd();try{
  const c=SEL,body=document.querySelector("#md .mb.cm")||document.querySelector("#md .mb");if(!c||!body)return;
  const tags=cleanTags(c.tags);
  body.querySelectorAll(".sg-card-tags").forEach(x=>x.remove());
  if(!tags.length)return;
  const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  const block=document.createElement("div");block.className="sg-card-tags";
  block.innerHTML='<p class="hint">🏷️ Tags</p><div class="sg-tag-list">'+tags.map(t=>'<span class="sg-tag">'+esc(t)+'</span>').join("")+'</div>';
  const target=body.querySelector(".cm-id")||body;
  target.appendChild(block);
 }catch(e){console.warn("[card-tags] affichage fiche",e)}};
}
/* Filtre par tag dans la Collection. */
let SG_TAG_FILTER="",SG_TAG_QUERY="",SG_TAG_PANEL_OPEN=false;
if(typeof cl==="function"){
 const _sgCl=cl;
 cl=function(){const list=_sgCl();return SG_TAG_FILTER?list.filter(c=>(c.tags||[]).includes(SG_TAG_FILTER)):list};
}
if(typeof cfAct==="function"){
 const _sgCfAct=cfAct;
 cfAct=function(){return _sgCfAct()+(SG_TAG_FILTER?1:0)};
}
if(typeof cfPanel==="function"){
 const _sgCfPanel=cfPanel;
 cfPanel=function(){
  const html=_sgCfPanel(),tags=allTags();
  const esc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
  const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
  const visibleTags=tags.filter(t=>!SG_TAG_QUERY||norm(t).includes(norm(SG_TAG_QUERY))||t===SG_TAG_FILTER);
  const chips=visibleTags.map(t=>'<button type="button" class="cfc sg-tag-option'+(SG_TAG_FILTER===t?' on':'')+'" style="--rc:var(--ac)" data-tag="'+esc(t)+'" onclick="sgSetTag(this.dataset.tag)">'+esc(t)+'</button>').join("");
  const tagLabel=SG_TAG_FILTER?'Tags · '+SG_TAG_FILTER:'Filtrer par tags';
  const section='<div class="sg-tag-filter"><button type="button" class="sg-tag-toggle" aria-expanded="'+(SG_TAG_PANEL_OPEN?'true':'false')+'" onclick="sgToggleTagPanel()"><span>'+esc(tagLabel)+'</span><span class="sg-tag-toggle-icon">'+(SG_TAG_PANEL_OPEN?'−':'+')+'</span></button><div class="sg-tag-panel"'+(SG_TAG_PANEL_OPEN?'':' hidden')+'><input class="sg-tag-search" type="search" inputmode="search" autocomplete="off" placeholder="🔍 Rechercher un tag…" value="'+esc(SG_TAG_QUERY)+'" oninput="sgTagSearch(this.value)"><div class="cfr sg-tag-options">'+chips+'</div><div class="sg-tag-empty"'+(visibleTags.length?' hidden':'')+'>Aucun tag ne correspond à ta recherche.</div></div></div>';
  return html.replace(/<\/div>\s*$/,section+"</div>");
 };
}
window.sgToggleTagPanel=function(){
 SG_TAG_PANEL_OPEN=!SG_TAG_PANEL_OPEN;
 const root=document.querySelector(".sg-tag-filter");if(!root)return;
 const panel=root.querySelector(".sg-tag-panel"),button=root.querySelector(".sg-tag-toggle"),icon=root.querySelector(".sg-tag-toggle-icon");
 if(panel)panel.hidden=!SG_TAG_PANEL_OPEN;
 if(button)button.setAttribute("aria-expanded",SG_TAG_PANEL_OPEN?"true":"false");
 if(icon)icon.textContent=SG_TAG_PANEL_OPEN?"−":"+";
};
window.sgTagSearch=function(value){
 SG_TAG_QUERY=String(value||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
 const root=document.querySelector(".sg-tag-filter");if(!root)return;
 let shown=0;root.querySelectorAll(".sg-tag-option").forEach(el=>{
  const name=String(el.dataset.tag||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
  const visible=!SG_TAG_QUERY||name.includes(SG_TAG_QUERY)||el.dataset.tag===SG_TAG_FILTER;el.hidden=!visible;if(visible)shown++;
 });
 const empty=root.querySelector(".sg-tag-empty");if(empty)empty.hidden=shown>0;
};
window.sgSetTag=function(tag){
 const next=String(tag||"");SG_TAG_FILTER=SG_TAG_FILTER===next?"":next;
 try{sfx("click")}catch(e){}try{cfRe()}catch(e){try{render()}catch(x){}}
};
window.sgHasTag=function(unit,tag){
 if(!unit||!tag)return false;
 const card=POOL.find(c=>c.n===unit.n)||unit;
 const values=card.tags||[];
 const norm=s=>String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
 return values.some(value=>norm(value)===norm(tag));
};
if(typeof cfRz==="function"){
 const _sgCfRz=cfRz;
 cfRz=function(){SG_TAG_FILTER="";SG_TAG_QUERY="";_sgCfRz()};
}
const st=document.createElement("style");st.id="sg-card-tags-css";st.textContent=`
.sg-card-tags{margin:12px 0;padding:10px 0;border-top:1px solid #ffffff20}
.sg-card-tags .hint{margin:0 0 7px}
.sg-tag-list{display:flex;flex-wrap:wrap;gap:6px}
.sg-tag{display:inline-flex;align-items:center;padding:4px 9px;border-radius:999px;border:1px solid #d88bc455;background:linear-gradient(135deg,#d95b9a22,#8065d822);color:inherit;font-size:11px;line-height:1.35}
.sg-tag-filter{min-width:0}
.sg-tag-toggle{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;padding:9px 11px;margin:4px 0;border:1px solid var(--ac2);border-radius:10px;background:var(--cd);color:var(--tx);font:inherit;font-size:13px;font-weight:600;text-align:left;cursor:pointer}
.sg-tag-toggle-icon{font-size:18px;line-height:1;opacity:.8}
.sg-tag-panel[hidden]{display:none}
.sg-tag-panel{padding:7px 0 2px}
.sg-tag-search{display:block;width:100%;box-sizing:border-box;margin:0 0 7px;padding:8px 10px;border:1px solid var(--ac2);border-radius:10px;background:var(--cd);color:var(--tx);font:inherit;font-size:13px;outline:0}
.sg-tag-search:focus{border-color:var(--ac)}
.sg-tag-search::placeholder{color:var(--tx);opacity:.55}
.sg-tag-option{font:inherit;cursor:pointer}
.sg-tag-option[hidden]{display:none}
.sg-tag-empty{font-size:12px;opacity:.65;padding:4px 2px}
`;document.head.appendChild(st);
})();
