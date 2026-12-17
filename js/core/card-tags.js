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
 "Darkness":["Konosuba","Croisé","Chevalier","Tank","Crusader"],
 "Wiz":["Konosuba","Liche","Mage","Magie","Mort-vivant"],
 "Capitaine Fantôme":["Konosuba","Démon","Mort-vivant","Monstre"],
 "Requin Spectral":["Konosuba","Démon","Monstre","Aquatique"],
 "Aqua":["Konosuba","Déesse","Archiprêtresse","Soin","Eau"],
 "Satou Kazuma":["Konosuba","Aventurier","Voleur","Stratège","Groupe de Kazuma"],
 "Megumin":["Konosuba","Mage","Crimson Demon","Magie explosive","Explosion"],
 "Wolbach":["Konosuba","Déesse","Démon","Magie explosive","Divinité"],
 /* Frieren */
 "Scharf":["Frieren","Mage","Examen de première classe"],
 "Ehre":["Frieren","Mage","Examen de première classe"],
 "Richter":["Frieren","Mage","Examen de première classe"],
 "Laufen":["Frieren","Mage","Examen de première classe","Magie"],
 "Kanne":["Frieren","Mage","Examen de première classe","Magie de l'eau"],
 "Lawine":["Frieren","Mage","Examen de première classe","Magie de glace"],
 "Methode":["Frieren","Mage","Examen de première classe","Magie de soin"],
 "Land":["Frieren","Mage","Examen de première classe","Clones"],
 "Wirbel":["Frieren","Mage","Examen de première classe","Magie offensive"],
 "Denken":["Frieren","Mage","Examen de première classe","Ancien"],
 "Genau":["Frieren","Mage","Examinateur","Première classe"],
 "Sense":["Frieren","Mage","Examinateur","Première classe"],
 "Edel":["Frieren","Mage","Examen de première classe","Magie mentale"],
 "Fern":["Frieren","Mage","Apprentie de Frieren","Magie offensive"],
 "Ubel":["Frieren","Mage","Examen de première classe","Magie tranchante"],
 "Frieren":["Frieren","Elfe","Mage","Grande mage","Magie ancienne"],
 "Serie":["Frieren","Elfe","Mage","Fondatrice de l'Association des mages","Légende"],
 /* Solo Leveling */
 "Mari Ishida":["Solo Leveling","Chasseur","Île de Jeju"],
 "Minoru Hoshino":["Solo Leveling","Chasseur","Île de Jeju"],
 "Atsushi Kumamoto":["Solo Leveling","Chasseur","Île de Jeju"],
 "Hanekawa":["Solo Leveling","Chasseur","Île de Jeju"],
 "Ippei Izawa":["Solo Leveling","Chasseur","Île de Jeju"],
 "Kei":["Solo Leveling","Chasseur","Île de Jeju"],
 "Akari Shimizu":["Solo Leveling","Chasseur","Île de Jeju"],
 "Kenzo Tanaka":["Solo Leveling","Chasseur","Île de Jeju"],
 "Tatsumi Fushijima":["Solo Leveling","Chasseur","Île de Jeju"],
 "Min Byung-Gyu":["Solo Leveling","Chasseur","Soigneur","Île de Jeju"],
 "Ma Dongwook":["Solo Leveling","Chasseur","Tank","Île de Jeju"],
 "Choi Jong-in":["Solo Leveling","Chasseur","Mage","Île de Jeju"],
 "Baek Yoonho":["Solo Leveling","Chasseur","Rang S","Transformation","Île de Jeju"],
 "Cha Hae-In":["Solo Leveling","Chasseur","Rang S","Épéiste","Guilde des Chasseurs"],
 "Goto Ryuji":["Solo Leveling","Chasseur","Rang S","Japon","Épéiste"],
 "Sung Jin Woo":["Solo Leveling","Chasseur","Rang S","Monarque des ombres","Nécromancien","Invocation"],
 "Beru":["Solo Leveling","Fourmi magique","Ombre","Soldat d'ombre","Roi des fourmis"],
 /* Dragon Ball */
 "Dende":["Dragon Ball","Namek","Guérisseur","Soutien"],
 "Nail":["Dragon Ball","Namek","Guerrier namek"],
 "Cui":["Dragon Ball","Armée de Freezer","Soldat"],
 "Dodoria":["Dragon Ball","Armée de Freezer","Général","Namek"],
 "Zarbon":["Dragon Ball","Armée de Freezer","Officier","Transformation"],
 "Bulma":["Dragon Ball","Terrien","Inventrice","Capsule Corporation"],
 "Soldat de Freezer":["Dragon Ball","Armée de Freezer","Soldat"],
 "Saibamen":["Dragon Ball","Saiyan Saga","Créature","Cellule"],
 "Chaozu":["Dragon Ball","Terrien","Guerrier Z","Télékinésie"],
 "Yajirobe":["Dragon Ball","Terrien","Épéiste","Guerrier Z"],
 "Piccolo (Saga Namek)":["Dragon Ball","Namek","Guerrier Z","Ki"],
 "Jeice":["Dragon Ball","Force Ginyu","Armée de Freezer"],
 "Burta":["Dragon Ball","Force Ginyu","Armée de Freezer","Vitesse"],
 "Raditz":["Dragon Ball","Saiyan","Armée de Freezer"],
 "Nappa":["Dragon Ball","Saiyan","Armée de Vegeta"],
 "Guldo":["Dragon Ball","Force Ginyu","Armée de Freezer","Télékinésie"],
 "Recoome":["Dragon Ball","Force Ginyu","Armée de Freezer"],
 "Krillin":["Dragon Ball","Terrien","Guerrier Z","Arts martiaux"],
 "Gohan (Saga Namek)":["Dragon Ball","Saiyan hybride","Guerrier Z","Namek"],
 "Tien":["Dragon Ball","Terrien","Guerrier Z","Arts martiaux"],
 "Yamcha":["Dragon Ball","Terrien","Guerrier Z","Arts martiaux"],
 "Goku (Namek Saga)":["Dragon Ball","Saiyan","Guerrier Z","Super Saiyan","Namek"],
 "Vegeta (Namek Saga)":["Dragon Ball","Saiyan","Prince des Saiyans","Namek"],
 "Freezer":["Dragon Ball","Race de Freezer","Empereur","Armée de Freezer","Transformation"],
 "Ginyu":["Dragon Ball","Force Ginyu","Capitaine","Armée de Freezer","Échange de corps"],
 "Goku et Piccolo":["Dragon Ball","Guerrier Z","Duo","Saiyan","Namek"],
 "Vegeta (Saiyan Saga)":["Dragon Ball","Saiyan","Prince des Saiyans","Saiyan Saga"],
 /* Naruto */
 "Haruno Sakura (PTS)":["Naruto","Konoha","Kunoichi","Équipe 7"],
 "Ino Yamanaka":["Naruto","Konoha","Kunoichi","Clan Yamanaka","Techniques mentales"],
 "Tenten":["Naruto","Konoha","Kunoichi","Armes ninja"],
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
 "Kiba Inuzuka (PTS)":["Naruto","Konoha","Clan Inuzuka","Shinobi","Ninjutsu animal"],
 "Choji Akimichi (PTS)":["Naruto","Konoha","Clan Akimichi","Shinobi","Force"],
 "Temari":["Naruto","Suna","Kunoichi","Vent","Manipulation d'éventail"],
 "Kankuro":["Naruto","Suna","Marionnettiste","Shinobi"],
 "Jirobo":["Naruto","Son","Quartet du Son","Force","Shinobi"],
 "Kabuto Yakushi":["Naruto","Shinobi","Espion","Médecine","Orochimaru"],
 "Ukon et Sakon":["Naruto","Son","Quartet du Son","Shinobi","Duo"],
 "Kidomaru":["Naruto","Son","Quartet du Son","Shinobi","Toile"],
 "Kakashi":["Naruto","Konoha","Jônin","Sharingan","Équipe 7","Copieur"],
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
 "Octy":["One Piece","Homme-poisson","Pirate","Épéiste","Arlong"],
 "Alvida":["One Piece","Pirate","Capitaine","Fruit du démon"],
 "Smoker":["One Piece","Marine","Vice-amiral","Logia","Fumée"],
 "Mr.1":["One Piece","Baroque Works","Assassin","Fruit du démon","Lames"],
 "Mr.2":["One Piece","Baroque Works","Okama","Fruit du démon","Imitation"],
 "Blueno":["One Piece","CP9","Gouvernement mondial","Rokushiki","Fruit du démon"],
 "Kaku":["One Piece","CP9","Gouvernement mondial","Rokushiki","Épéiste","Fruit du démon"],
 "Tashigi":["One Piece","Marine","Épéiste","Sabreuse"],
 "Jabura":["One Piece","CP9","Gouvernement mondial","Rokushiki","Zoan"],
 "Mr.3":["One Piece","Baroque Works","Fruit du démon","Cire"],
 "Arlong":["One Piece","Homme-poisson","Pirate","Capitaine","Arlong Pirates"],
 "Nico Robin (PTS)":["One Piece","Pirate","Équipage du Chapeau de paille","Archéologue","Fruit du démon"],
 "Zoro (Enies Lobby)":["One Piece","Pirate","Équipage du Chapeau de paille","Épéiste","Santoryu"],
 "Sanji (Enies Lobby)":["One Piece","Pirate","Équipage du Chapeau de paille","Cuisinier","Diable Jambe"],
 "Luffy (Enies Lobby)":["One Piece","Pirate","Équipage du Chapeau de paille","Capitaine","Fruit du démon","Gear Second"],
 "Rob Lucci":["One Piece","CP9","Gouvernement mondial","Rokushiki","Zoan","Léopard"],
 /* Bleach */
 "Fishbone":["Bleach","Hollow","Monstre"],
 "Grand Fisher":["Bleach","Hollow","Arrancar","Monstre"],
 "Uryu Ishida (Soul Society)":["Bleach","Quincy","Archer","Soul Society"],
 "Ikkaku Madarame":["Bleach","Soul Reaper","11e Division","Shinigami","Épéiste"],
 "Menos Grande":["Bleach","Hollow","Menos","Monstre"],
 "Sado Yasutora (Chad)":["Bleach","Humain","Fullbringer","Combattant"],
 "Orihime Inoue":["Bleach","Humaine","Fullbringer","Soigneuse","Support"],
 "Ichigo (Soul Society)":["Bleach","Soul Reaper","Substitute Shinigami","Épéiste","Zangetsu"],
 "Zaraki Kenpachi":["Bleach","Soul Reaper","Capitaine","11e Division","Épéiste","Gotei 13"],
 "Renji Abarai":["Bleach","Soul Reaper","Vice-capitaine","6e Division","Épéiste","Bankai"],
 "Tosen Kaname":["Bleach","Soul Reaper","Capitaine","9e Division","Gotei 13"],
 "Komamura":["Bleach","Soul Reaper","Capitaine","7e Division","Gotei 13"],
 "Mayuri":["Bleach","Soul Reaper","Capitaine","12e Division","Scientifique","Gotei 13"],
 "Yoruichi":["Bleach","Shinigami","Ancienne capitaine","2e Division","Shunko","Hakuda"],
 "Byakuya Kuchiki":["Bleach","Soul Reaper","Capitaine","6e Division","Épéiste","Noble","Senbonzakura","Gotei 13"],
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
const cleanTags=tags=>[...new Set((tags||[]).filter(Boolean).map(x=>String(x).trim()).filter(Boolean))].slice(0,10);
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
let SG_TAG_FILTER="",SG_TAG_QUERY="";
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
  const section='<div class="sg-tag-filter"><div class="cfl">Tags</div><input class="sg-tag-search" type="search" inputmode="search" autocomplete="off" placeholder="🔍 Rechercher un tag…" value="'+esc(SG_TAG_QUERY)+'" oninput="sgTagSearch(this.value)"><div class="cfr sg-tag-options">'+chips+'</div><div class="sg-tag-empty"'+(visibleTags.length?' hidden':'')+'>Aucun tag ne correspond à ta recherche.</div></div>';
  return html.replace(/<\/div>\s*$/,section+"</div>");
 };
}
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
.sg-tag-search{display:block;width:100%;box-sizing:border-box;margin:0 0 7px;padding:8px 10px;border:1px solid var(--ac2);border-radius:10px;background:var(--cd);color:var(--tx);font:inherit;font-size:13px;outline:0}
.sg-tag-search:focus{border-color:var(--ac)}
.sg-tag-search::placeholder{color:var(--tx);opacity:.55}
.sg-tag-option{font:inherit;cursor:pointer}
.sg-tag-option[hidden]{display:none}
.sg-tag-empty{font-size:12px;opacity:.65;padding:4px 2px}
`;document.head.appendChild(st);
})();
