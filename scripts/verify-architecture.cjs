const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const root = path.resolve(__dirname, "..");
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const fail = (message) => { console.error("✗ " + message); process.exitCode = 1; };
const pass = (message) => console.log("✓ " + message);

const manifestSource = read("js/loader-manifest.js");
const context = { window: {} };
vm.runInNewContext(manifestSource, context, { filename: "js/loader-manifest.js" });
const manifest = context.window.SG_LOAD_MANIFEST;
const gameSource = read("js/core/game.js");

if (!manifest || !Array.isArray(manifest.game) || !Array.isArray(manifest.postLogin) || !Array.isArray(manifest.skinAssets)) {
  fail("Le manifeste de chargement est absent ou incomplet.");
  process.exit(1);
}

for (const [name, files] of [["game", manifest.game], ["postLogin", manifest.postLogin], ["skinAssets", manifest.skinAssets]]) {
  if (new Set(files).size !== files.length) fail("Doublon dans le groupe " + name + ".");
  const missing = files.filter((file) => !fs.existsSync(path.join(root, file)));
  if (missing.length) fail("Fichiers absents dans " + name + " : " + missing.join(", "));
  else pass(name + " : " + files.length + " scripts présents, sans chemin manquant.");
}

if (!Number.isInteger(manifest.cacheVersion) || manifest.cacheVersion < 1) {
  fail("cacheVersion doit être un entier positif.");
} else pass("Version de cache valide : " + manifest.cacheVersion + ".");

const html = read("index.html");
const scriptTags = [...html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["'][^>]*>/gi)].map((m) => m[1].split("?")[0]);
const manifestIndex = scriptTags.indexOf("js/loader-manifest.js");
const accountsIndex = scriptTags.indexOf("js/accounts/accounts.js");
if (manifestIndex < 0 || accountsIndex < 0 || manifestIndex >= accountsIndex) {
  fail("loader-manifest.js doit être chargé avant accounts.js dans index.html.");
} else pass("Ordre de démarrage HTML valide.");


const gachaEngineSource = read("js/core/gacha-engine.js");
for (const declaration of ["function pickR(", "let FCARD=null;", "function roll(", "function summon("]) {
  if (!gachaEngineSource.includes(declaration)) fail("Déclaration absente de gacha-engine.js : " + declaration);
  if (gameSource.includes(declaration)) fail("Déclaration encore présente dans game.js : " + declaration);
}
if (!process.exitCode) pass("Probabilités, pity, tirages et invocation isolés du moteur principal.");

const darknessSource = read("js/characters/darkness.js");
for (const declaration of ["function dkRed(", "function dkSelf(", "function dkTick(", "function dkPos(", "function dkList(", "function dkOff("]) {
  if (!darknessSource.includes(declaration)) fail("Déclaration absente de darkness.js : " + declaration);
  if (gameSource.includes(declaration)) fail("Déclaration encore présente dans game.js : " + declaration);
}
if (!process.exitCode) pass("Mécaniques et disposition de Darkness isolées dans son module.");

const wolbachSource = read("js/characters/wolbach.js");
for (const declaration of ['KITS["Wolbach"]', "function wolDs(", "function wolKill(", "function wolTick(", "function wolGrief(", "async function wolSolo("]) {
  if (!wolbachSource.includes(declaration)) fail("Déclaration absente de wolbach.js : " + declaration);
  if (gameSource.includes(declaration)) fail("Déclaration encore présente dans game.js : " + declaration);
}
if (!process.exitCode) pass("Kit, passifs et mécaniques de Wolbach isolés dans son module.");
const combatEngineSource = read("js/core/combat-engine.js");
for (const declaration of ["function hs(s){", "function has(u,p)", "const BAL=", "function mkU(", "function mkU0(", "function hit(", "function doAct(", "function btAI(", "function btStart(", "function btRun(", "function btDo(", "function btMove(", "function duoPair(", "function duoCheck(", "function duoOK(", "function duoAct(", "async function btDuo(", "function tauntOf("]) {
  if (!combatEngineSource.includes(declaration)) fail("Déclaration absente de combat-engine.js : " + declaration);
  if (gameSource.includes(declaration)) fail("Déclaration encore présente dans game.js : " + declaration);
}
if (!process.exitCode) pass("Mécaniques, calculs et orchestration du combat isolés du fichier principal.");

const gameIndex = manifest.game.indexOf("js/core/game.js");
const gachaEngineIndex = manifest.game.indexOf("js/core/gacha-engine.js");
const combatEngineIndex = manifest.game.indexOf("js/core/combat-engine.js");
const darknessIndex = manifest.game.indexOf("js/characters/darkness.js");
const wolbachIndex = manifest.game.indexOf("js/characters/wolbach.js");
const collectionIndex = manifest.game.indexOf("js/ui/collection-ui.js");
const combatDetailIndex = manifest.game.indexOf("js/ui/combat-detail-ui.js");
const gachaUiIndex = manifest.game.indexOf("js/ui/gacha-ui.js");
const combatActionIndex = manifest.game.indexOf("js/ui/combat-action-effects.js");
const battleEffectsIndex = manifest.game.indexOf("js/ui/battle-effects.js");
const ultimateIndex = manifest.game.indexOf("js/ui/ultimate-intro.js");
const towersIndex = manifest.game.indexOf("js/modes/towers.js");
const hushIndex = manifest.game.indexOf("js/core/hush.js");
if (gameIndex < 0 || gachaEngineIndex !== gameIndex + 1 || combatEngineIndex !== gachaEngineIndex + 1 || darknessIndex !== combatEngineIndex + 1 || wolbachIndex !== darknessIndex + 1 || collectionIndex !== wolbachIndex + 1 || gachaUiIndex !== collectionIndex + 1 || combatDetailIndex !== gachaUiIndex + 1 || combatActionIndex !== combatDetailIndex + 1 || battleEffectsIndex !== combatActionIndex + 1 || ultimateIndex !== battleEffectsIndex + 1 || towersIndex !== ultimateIndex + 1 || hushIndex <= ultimateIndex) {
  fail("L'ordre des modules core, personnages, interfaces et effets de combat n'est pas respecté.");
} else pass("Ordre du moteur Gacha/combat, des personnages, des vues et des effets valide.");

if (gachaUiIndex !== collectionIndex + 1 || combatDetailIndex !== gachaUiIndex + 1) {
  fail("gacha-ui.js doit suivre collection-ui.js et précéder combat-detail-ui.js.");
} else pass("Ordre de chargement de l'interface Gacha valide.");

const gachaUiSource = read("js/ui/gacha-ui.js");
for (const declaration of ["function rv()", "const ADM=", "function kard(", "function bnr(", "function render(", "function tab(", "function hdr(", "function cl(", "function fl(", "function renderTab()", "function bi(b){", "function bs(d){", "function bc(){"]) {
  if (!gachaUiSource.includes(declaration)) fail("Déclaration absente de gacha-ui.js : " + declaration);
  if (gameSource.includes(declaration)) fail("Déclaration encore présente dans game.js : " + declaration);
}
if (!gachaUiSource.includes("\nrender();") && !gachaUiSource.endsWith("render();\n")) fail("Le rendu initial doit être déclenché à la fin de gacha-ui.js.");
if (!process.exitCode) pass("Interface Gacha, navigation et rendu initial séparés du moteur.");
const collectionSource = read("js/ui/collection-ui.js");
for (const declaration of ["function itemsHTML(", "function teamHTML(", "function doSell(", "function shopHTML(", "function pm(", "function ipm("]) {
  if (!collectionSource.includes(declaration)) fail("Déclaration absente de collection-ui.js : " + declaration);
  if (gameSource.includes(declaration)) fail("Déclaration encore présente dans game.js : " + declaration);
}
if (!process.exitCode) pass("Collection, boutique et sélection d’équipe séparées du moteur principal.");

const combatDetailSource = read("js/ui/combat-detail-ui.js");
for (const declaration of ["const ICO=", "function mi(", "function icoRow(", "function dbx(", "function stH(", "function stx(", "function fiche(", "function dt(", "function dc("]) {
  if (!combatDetailSource.includes(declaration)) fail("Déclaration absente de combat-detail-ui.js : " + declaration);
  if (gameSource.includes(declaration)) fail("Déclaration encore présente dans game.js : " + declaration);
}
if (!process.exitCode) pass("Fiches de combat, statistiques, états et détails de compétences séparés du moteur principal.");

if (battleEffectsIndex !== combatActionIndex + 1 || ultimateIndex !== battleEffectsIndex + 1) {
  fail("battle-effects.js doit suivre combat-action-effects.js et précéder ultimate-intro.js.");
} else pass("Ordre du module d'effets de combat valide.");

if (combatActionIndex !== combatDetailIndex + 1 || battleEffectsIndex !== combatActionIndex + 1) {
  fail("combat-action-effects.js doit suivre combat-detail-ui.js et précéder battle-effects.js.");
} else pass("Ordre des modules d'animations d'action et d'effets de combat valide.");

const combatActionSource = read("js/ui/combat-action-effects.js");
for (const declaration of ["const uEl=x=>", "const ctr=e=>", "function sfxSwing()", "function sfxThwack()", "async function castAnim()", "async function staffAnim(", "async function bombAnim(", "function megCastHTML()", "async function boomAnim(", "function stfx(", "const P2=", "async function fireAnim(", "function zig(", "async function boltAnim(", "async function saberAnim("]) {
  if (!combatActionSource.includes(declaration)) fail("Fonction d'animation absente de combat-action-effects.js : " + declaration);
  if (gameSource.includes(declaration)) fail("Fonction d'animation encore présente dans game.js : " + declaration);
}
if (!process.exitCode) pass("Animations d'action, helpers DOM et effets de statut séparés du moteur.");
const battleEffectsSource = read("js/ui/battle-effects.js");
for (const declaration of ["const nAncS=new Set();", "const nEl=", "const nA=", "const nT=", "const FAN=", "const NV={"]) {
  if (!battleEffectsSource.includes(declaration)) fail("Déclaration absente de battle-effects.js : " + declaration);
  if (gameSource.includes(declaration)) fail("Déclaration encore présente dans game.js : " + declaration);
}
if (!process.exitCode) pass("Infrastructure et animations visuelles de combat séparées du moteur principal.");
for (const declaration of ["NV.dkblind=async", "NV.dkadv=async", "NV.dkult=async", "const nU=", "const nShard=", "NV.wice=async", "NV.wcage=async", "NV.wrain=async", "NV.vray=async", "NV.vmind=async", "NV.vgaze=async", "NV.kzarrow=async", "NV.kzsteal=async", "const wShard=", "const wEmb=", "const wHue=", "NV.wfrz=async", "NV.winf=async", "function wolCastHTML()", "NV.wdiv=async"]) {
  if (!battleEffectsSource.includes(declaration)) fail("Effet visuel absent de battle-effects.js : " + declaration);
  if (gameSource.includes(declaration)) fail("Effet visuel encore présent dans game.js : " + declaration);
}
if (!process.exitCode) pass("Animations de Darkness, Wiz, Vanir, Kazuma et Wolbach centralisées dans battle-effects.js.");


const foundationIndex = manifest.game.indexOf("js/core/game-foundation.js");
const audioEngineIndex = manifest.game.indexOf("js/core/audio-engine.js");
const bannerEffectsIndex = manifest.game.indexOf("js/ui/gacha-banner-effects.js");
const catalogsIndex = manifest.game.indexOf("js/core/catalogs.js");
const playerStateIndex = manifest.game.indexOf("js/core/player-state.js");
if (foundationIndex < 0 || audioEngineIndex !== foundationIndex + 1 || bannerEffectsIndex !== audioEngineIndex + 1 || catalogsIndex !== bannerEffectsIndex + 1 || playerStateIndex !== catalogsIndex + 1 || gameIndex !== playerStateIndex + 1) {
  fail("L'ordre doit être game-foundation.js, audio-engine.js, gacha-banner-effects.js, catalogs.js, player-state.js puis game.js.");
} else pass("Ordre des fondations, audio, bannières, catalogues et état joueur valide.");

if (playerStateIndex !== catalogsIndex + 1 || gameIndex !== playerStateIndex + 1) {
  fail("player-state.js doit être chargé après catalogs.js et avant game.js.");
} else pass("Ordre d'initialisation de l'état joueur valide.");

const gameFoundationSource = read("js/core/game-foundation.js");
const audioEngineSource = read("js/core/audio-engine.js");
for (const declaration of ["const VOLV=.4;", "let FXV=1;", "function ac()", "const SRC=new Set();", "function reg(n)", "function stopSnd()", "function tone(", "function noise("]) {
  if (!audioEngineSource.includes(declaration)) fail("Déclaration audio absente de audio-engine.js : " + declaration);
  if (gameFoundationSource.includes(declaration)) fail("Déclaration audio encore présente dans game-foundation.js : " + declaration);
}
if (!process.exitCode) pass("Moteur audio partagé séparé des fondations.");

const bannerEffectsSource = read("js/ui/gacha-banner-effects.js");
for (const declaration of ["const TM=", "const WT=", "function wolHTML(", "function wsfx(", "const MT=", "function mpre(", "function mplay(", "function msfx(", "function megHTML("]) {
  if (!bannerEffectsSource.includes(declaration)) fail("Déclaration de bannière absente de gacha-banner-effects.js : " + declaration);
  if (gameFoundationSource.includes(declaration)) fail("Déclaration de bannière encore présente dans game-foundation.js : " + declaration);
}
if (!process.exitCode) pass("Rendus et effets sonores des bannières séparés des fondations.");
const playerStateSource = read("js/core/player-state.js");
for (const declaration of ['const K="sakura-gacha";', "let S=", "function fixIt()", "function applyIt(", "const save="]) {
  if (!playerStateSource.includes(declaration)) fail("Déclaration absente de player-state.js : " + declaration);
  if (gameSource.includes(declaration)) fail("Déclaration encore présente dans game.js : " + declaration);
}
if (!process.exitCode) pass("État joueur, migration de sauvegarde et helpers d'objets isolés du moteur.");

const catalogsSource = read("js/core/catalogs.js");
for (const declaration of ["const ART=", "const SKINS=", "const ITEMS=", "const STN=", "const IRT="]) {
  if (!catalogsSource.includes(declaration)) fail("Déclaration absente de catalogs.js : " + declaration);
}
for (const declaration of ["const ART=", "const SKINS=", "const ITEMS=", "const STN=", "const IRT="]) {
  if (gameSource.includes(declaration)) fail("Déclaration encore présente dans game.js : " + declaration);
}
if (!process.exitCode) pass("Les catalogues statiques sont centralisés dans catalogs.js.");
const ultimateSource = read("js/ui/ultimate-intro.js");
if (gameSource.includes("function ultIntro(") || !ultimateSource.includes("async function ultIntro(") || !ultimateSource.includes("async function duoSeq(")) {
  fail("Les animations d’ultime et d’attaque jointe doivent être uniquement dans ui/ultimate-intro.js.");
} else pass("Le module d’animations d’ultime est bien séparé du moteur principal.");

const shenronAssetsIndex = manifest.game.indexOf("js/summons/shenron-assets.js");
const shenronSummonIndex = manifest.game.indexOf("js/summons/shenron-summon.js");
if (shenronAssetsIndex + 1 !== shenronSummonIndex) fail("shenron-assets.js doit être chargé juste avant shenron-summon.js.");
else pass("Ordre de chargement de l'image Shenron avant l'animation valide.");
const shenronAssetSource = read("js/summons/shenron-assets.js");
const shenronSummonSource = read("js/summons/shenron-summon.js");
if (!shenronAssetSource.includes("window.SHENRON_IMAGE=") || !shenronSummonSource.includes("SHEN=window.SHENRON_IMAGE") || shenronSummonSource.includes("data:image/webp;base64,")) {
  fail("L'image Shenron doit être dans shenron-assets.js et référencée par shenron-summon.js.");
} else pass("Image Shenron isolée du scénario d'invocation.");
const frierenIndex = manifest.game.indexOf("js/characters/frieren.js");
const frierenAnimationsIndex = manifest.game.indexOf("js/characters/frieren-animations.js");
const frierenFxIndex = manifest.game.indexOf("js/characters/frieren-fx.js");
if (!(frierenIndex < frierenAnimationsIndex && frierenAnimationsIndex === manifest.game.indexOf("js/core/descriptions.js") + 1 && frierenFxIndex === frierenAnimationsIndex + 1 && frierenFxIndex < manifest.game.indexOf("js/characters/solo.js"))) {
  fail("frieren-animations.js doit suivre les descriptions et précéder frieren-fx.js.");
} else pass("Ordre de chargement des mécaniques, animations et correctifs Frieren valide.");

const frierenSource = read("js/characters/frieren.js");
const frierenAnimationsSource = read("js/characters/frieren-animations.js");
const frierenFxSource = read("js/characters/frieren-fx.js");
for (const declaration of ["const R_=(a,b)=>a+Math.random()*(b-a)", "const TGT=", "const shakeScreen=", "const flashScreen=", "const dimScreen=", "window.frShield=function(d)"]) {
  if (!frierenAnimationsSource.includes(declaration)) fail("Animation absente de frieren-animations.js : " + declaration);
  if (frierenSource.includes(declaration)) fail("Animation encore présente dans frieren.js : " + declaration);
}
if (!frierenSource.includes("window.FRIEREN_CORE={FX,ALLY,FOE,live,rainOn};") || !frierenAnimationsSource.includes("const {FX,ALLY,FOE,live,rainOn}=D;")) {
  fail("Le pont Frieren entre mécaniques et animations est incomplet.");
}
if (!process.exitCode) pass("Mécaniques et animations Frieren séparées avec leurs dépendances explicites.");
if (!frierenSource.includes("window.frShield") || !frierenAnimationsSource.includes("window.frShield=function(d)")) fail("Le pont frShield doit être publié par les animations et consommé par les mécaniques.");
for (const key of ["frdenform:async","frzol:async","frzolc:async","frzolb:async","frjudra:async","frvoll:async","frzolu:async","frrain:async","frheight:async"]) {
  if (!frierenFxSource.includes(key)) fail("Correctif/animation Frieren manquant dans frieren-fx.js : " + key);
}
if (!frierenFxSource.includes("const src=String(btRun),re=/kzTick\\(\\);\\s*chkOver\\(\\)/") || !frierenFxSource.includes("src.replace(re,\"kzTick();await kzChain();if(B!==b)return;chkOver()\"")) {
  fail("Le patch de séquence btRun de Frieren a changé : réévaluer les actions différées de fin de tour.");
}
if (!process.exitCode) pass("Correctifs, overrides NV et pont frShield de Frieren présents.");

const freezerIndex = manifest.game.indexOf("js/characters/freezer.js");
const freezerFxIndex = manifest.game.indexOf("js/characters/freezer-fx.js");
if (freezerFxIndex !== freezerIndex + 1) fail("freezer-fx.js doit être chargé immédiatement après freezer.js.");
else pass("Ordre de chargement des mécaniques et animations de Freezer valide.");

const freezerSource = read("js/characters/freezer.js");
const freezerFxSource = read("js/characters/freezer-fx.js");
for (const declaration of ["function boost(u,m)", "async function transform(u,f)", "function applyForm(u,f)", "function apply100(u)", "async function transform100(u)", "function autoCheck()"]) {
  if (!freezerSource.includes(declaration)) fail("Mécanique absente de freezer.js : " + declaration);
}
for (const declaration of ['const sty=document.createElement("style");', "function fx(", "function ring(", "async function execAnim(", "async function counterFx(", "async function rageAnim(", "async function scene("]) {
  if (!freezerFxSource.includes(declaration)) fail("Animation absente de freezer-fx.js : " + declaration);
  if (freezerSource.includes(declaration)) fail("Animation encore présente dans freezer.js : " + declaration);
}
if (!freezerFxSource.includes("window.FREEZER_FX={flash,execAnim,counterFx,rageAnim,scene};")) fail("Les fonctions visuelles de Freezer ne sont pas exposées au module de mécaniques.");
if (!freezerSource.includes("window.FREEZER_FX_DATA=") || !freezerFxSource.includes("const D=window.FREEZER_FX_DATA;") || !freezerFxSource.includes("const {FO}=window.SOLO;")) fail("Le pont FREEZER_FX_DATA / SOLO.FO est incomplet.");
if (!process.exitCode) pass("Mécaniques et animations de Freezer séparées avec un pont explicite.");
const raidIndex = manifest.game.indexOf("js/modes/raid.js");
const raidUiIndex = manifest.game.indexOf("js/modes/raid-ui.js");
if (raidUiIndex !== raidIndex + 1) fail("raid-ui.js doit être chargé immédiatement après raid.js.");
else pass("Ordre de chargement du moteur et de l'interface Raid valide.");

const raidSource = read("js/modes/raid.js");
const raidUiSource = read("js/modes/raid-ui.js");
for (const declaration of ["const CFG=", "function raidStart(", "function mkBoss(", "function purge(", "function fixDesc(", "window.RAID_CORE={"]) {
  if (!raidSource.includes(declaration)) fail("Mécanique absente de raid.js : " + declaration);
}
for (const declaration of ["function raidHTML()", "function raidShopHTML(", "window.raidView=function", "window.raidBack=function", "window.raidBuy=function", "const _render=render;", "let RDV="]) {
  if (!raidUiSource.includes(declaration)) fail("Interface absente de raid-ui.js : " + declaration);
  if (raidSource.includes(declaration)) fail("Interface encore présente dans raid.js : " + declaration);
}
if (!raidUiSource.includes("const {CFG,DK,cyc,curRaid,rById,rs,kOf,used,lockedCards,nextMs,fmt,esc}=C;")) fail("Le pont RAID_CORE est incomplet.");
if (!process.exitCode) pass("Mécaniques et interface du raid séparées avec un pont explicite.");
const dungeonIndex = manifest.game.indexOf("js/modes/dungeon.js");
const dungeonCombatIndex = manifest.game.indexOf("js/modes/dungeon-combat.js");
const dungeonUiIndex = manifest.game.indexOf("js/modes/dungeon-ui.js");
const dungeonShopIndex = manifest.game.indexOf("js/modes/dungeon-shop.js");
if (dungeonCombatIndex !== dungeonIndex + 1 || dungeonUiIndex !== dungeonCombatIndex + 1 || dungeonShopIndex !== dungeonUiIndex + 1) {
  fail("L'ordre doit être dungeon.js → dungeon-combat.js → dungeon-ui.js → dungeon-shop.js.");
} else pass("Ordre de chargement du moteur, du combat, de l'interface et de la boutique du donjon valide.");
const dungeonSource = read("js/modes/dungeon.js");
const dungeonCombatSource = read("js/modes/dungeon-combat.js");
const dungeonUiSource = read("js/modes/dungeon-ui.js");
for (const declaration of ["function fightStart(", "function resolve(", "function newRun(", "const EV={", "window.DJ_CORE=Object.freeze({"]) {
  if (!dungeonSource.includes(declaration)) fail("Mécanique de progression absente de dungeon.js : " + declaration);
}
for (const declaration of ["const _hit=hit;", "const _ko=ko;", "const _kzInit=kzInit;", "const _kzTick=kzTick;", "function bossCheck(", "function mechTick("]) {
  if (!dungeonCombatSource.includes(declaration)) fail("Extension de combat absente de dungeon-combat.js : " + declaration);
  if (dungeonSource.includes(declaration)) fail("Extension de combat encore présente dans dungeon.js : " + declaration);
}
for (const declaration of ["function djView(", "function viewHub(", "function viewTeam(", "function hudBattle(", "function resPanel(", "function post()", "const _render=render;"]) {
  if (!dungeonUiSource.includes(declaration)) fail("Interface absente de dungeon-ui.js : " + declaration);
  if (dungeonSource.includes(declaration)) fail("Interface encore présente dans dungeon.js : " + declaration);
}
if (!dungeonSource.includes("window.DJ_CORE=Object.freeze({") ||
    !dungeonSource.includes("FIGHT,EV,esc,clamp,cardOf") ||
    !dungeonUiSource.includes("FIGHT,EV,esc,clamp") ||
    !dungeonUiSource.includes("const e=EV[r.cur.k];")) {
  fail("Le catalogue EV doit être exporté par DJ_CORE et importé par dungeon-ui.js.");
} else pass("Pont des événements du Double Donjon exporté et consommé par l'interface.");
if (!dungeonCombatSource.includes("const {cardOf}=C;") || !dungeonUiSource.includes("const {CFG,BOSSES,BL,RARN,ITM,UPG,SHOP,RT,FIGHT,EV,esc,clamp,norm,guard,sv,rr,say,dS,run,bfOf,blTxt,invN,alive,dead,eligible,RANK}=C;") || !dungeonUiSource.includes("const V=C.V;") || !dungeonUiSource.includes("C.resolve(b)") || !dungeonSource.includes("clamp,cardOf,norm")) {
  fail("Le pont DJ_CORE entre le moteur, le combat et l'interface est incomplet.");
}
if (!process.exitCode) pass("Moteur, extensions de combat et interface du Double Donjon séparés.");
const tower100Index = manifest.game.indexOf("js/modes/tower100.js");
const tower100UiIndex = manifest.game.indexOf("js/modes/tower100-ui.js");
if (tower100UiIndex !== tower100Index + 1) {
  fail("tower100-ui.js doit être chargé immédiatement après tower100.js.");
} else pass("Ordre de chargement du moteur et de l'interface de la Tour du Défi valide.");
const tower100Source = read("js/modes/tower100.js");
const tower100UiSource = read("js/modes/tower100-ui.js");
for (const declaration of ["btStartTw=function(", "twWin=function(", "const ACH=[", "window.TOWER100_CORE=Object.freeze({RW,RWB,REPLAY});"]) {
  if (!tower100Source.includes(declaration)) fail("Mécanique absente de tower100.js : " + declaration);
}
for (const declaration of ["window.twMenu=function(", "window.twStep=function(", "towerHTML=function(){", "const css=document.createElement(\"style\");"]) {
  if (!tower100UiSource.includes(declaration)) fail("Interface absente de tower100-ui.js : " + declaration);
  if (tower100Source.includes(declaration)) fail("Interface encore présente dans tower100.js : " + declaration);
}
if (!tower100UiSource.includes("const {RW,RWB,REPLAY}=C;")) fail("Le pont TOWER100_CORE est incomplet.");
if (!process.exitCode) pass("Mécaniques et interface de la Tour du Défi séparées avec un pont explicite.");
const leihengIndex = manifest.game.indexOf("js/modes/leiheng.js");
const leihengFxIndex = manifest.game.indexOf("js/modes/leiheng-fx.js");
const cardMenuIndex = manifest.game.indexOf("js/ui/cardmenu.js");
if (leihengFxIndex !== leihengIndex + 1 || cardMenuIndex <= leihengFxIndex) {
  fail("leiheng-fx.js doit suivre leiheng.js et précéder cardmenu.js.");
} else pass("Ordre de chargement des mécaniques et animations de Lei Heng valide.");
const leihengSource = read("js/modes/leiheng.js");
const leihengFxSource = read("js/modes/leiheng-fx.js");
for (const declaration of ["function mkBoss(", "function pickTeam(", "btStart=function(", "window.LEI_CORE=Object.freeze({ARM});", "window.LEITEST="]) {
  if (!leihengSource.includes(declaration)) fail("Mécanique ou interface de sélection absente de leiheng.js : " + declaration);
}
for (const declaration of ["const R_=", "const fx=", "const ctx=", "Object.assign(NV,{", "async lh_ds(", "async lh_tc(", "async lh_rl("]) {
  if (!leihengFxSource.includes(declaration)) fail("Animation absente de leiheng-fx.js : " + declaration);
  if (leihengSource.includes(declaration)) fail("Animation encore présente dans leiheng.js : " + declaration);
}
if (!leihengFxSource.includes("const {ARM}=C;")) fail("Le pont LEI_CORE entre les mécaniques et les animations est incomplet.");
if (!process.exitCode) pass("Mécaniques et animations de Lei Heng séparées avec un pont explicite.");
const sasukeIndex = manifest.game.indexOf("js/characters/sasuke-fx.js");
const sasukePunchIndex = manifest.game.indexOf("js/characters/sasuke-punch-fx.js");
const chidoriIndex = manifest.game.indexOf("js/characters/chidori-fx.js");
const soloIndex = manifest.game.indexOf("js/characters/solo.js");
const permanentKitsIndex = manifest.game.indexOf("js/items/permanent-kits.js");
const byakuyaIndex = manifest.game.indexOf("js/characters/byakuya.js");
const namiIndex = manifest.game.indexOf("js/characters/nami.js");
const mikuIndexForCharacters = manifest.game.indexOf("js/characters/miku.js");
const gokuIndex = manifest.game.indexOf("js/characters/goku.js");
const frierenCharacterIndex = manifest.game.indexOf("js/characters/frieren.js");
const battleEffectsIndexForCharacters = manifest.game.indexOf("js/ui/battle-effects.js");
const combatActionIndexForCharacters = manifest.game.indexOf("js/ui/combat-action-effects.js");
const audioEngineIndexForCharacters = manifest.game.indexOf("js/core/audio-engine.js");
const skinsIndexForCharacters = manifest.game.indexOf("js/ui/skins.js");
if (!(soloIndex >= 0 && chidoriIndex >= 0 && permanentKitsIndex >= 0 &&
      chidoriIndex < sasukeIndex && soloIndex < sasukeIndex && permanentKitsIndex < sasukeIndex &&
      sasukePunchIndex === sasukeIndex + 1)) {
  fail("Sasuke doit suivre solo.js, chidori-fx.js et permanent-kits.js, puis précéder immédiatement sasuke-punch-fx.js.");
} else pass("Prérequis et ordre des extensions de Sasuke valides.");
if (!(soloIndex < byakuyaIndex && namiIndex < byakuyaIndex && mikuIndexForCharacters < byakuyaIndex &&
      battleEffectsIndexForCharacters < byakuyaIndex && combatActionIndexForCharacters < byakuyaIndex &&
      skinsIndexForCharacters < byakuyaIndex)) {
  fail("Byakuya doit être chargé après Solo, Nami, Miku (MKSKIN), les primitives FX et les données de skins.");
} else pass("Prérequis de chargement de Byakuya valides.");
if (!(permanentKitsIndex < gokuIndex && soloIndex < gokuIndex && frierenCharacterIndex < gokuIndex && mikuIndexForCharacters < gokuIndex &&
      battleEffectsIndexForCharacters < gokuIndex && combatActionIndexForCharacters < gokuIndex &&
      audioEngineIndexForCharacters < gokuIndex)) {
  fail("Goku doit être chargé après Permanent, Solo, Frieren, Miku (musique), les primitives FX et le moteur audio.");
} else pass("Prérequis de chargement de Goku valides.");



const soloKitIndex = manifest.game.indexOf("js/characters/solo.js");
const fxToolkitIndex = manifest.game.indexOf("js/ui/fx-toolkit.js");
const soloFxIndex = manifest.game.indexOf("js/characters/solo-fx.js");
const permanentKitsIndexForFx = manifest.game.indexOf("js/items/permanent-kits.js");
const sasukeCharacterIndexForFx = manifest.game.indexOf("js/characters/sasuke-fx.js");
const sasukePunchIndexForFx = manifest.game.indexOf("js/characters/sasuke-punch-fx.js");
const permanentFxIndex = manifest.game.indexOf("js/items/permanent-fx.js");
const narutoFxIndex = manifest.game.indexOf("js/characters/naruto-fx.js");
const narutoAuraFxIndex = manifest.game.indexOf("js/characters/naruto-aura-fx.js");
const chopperFxIndex = manifest.game.indexOf("js/characters/chopper.js");
const namiFxIndex = manifest.game.indexOf("js/characters/nami.js");
const freezerIndexForPerm = manifest.game.indexOf("js/characters/freezer.js");
const transformViewIndexForPerm = manifest.game.indexOf("js/ui/transform-view.js");
const fxToolkitSource = read("js/ui/fx-toolkit.js");
const soloFxSource = read("js/characters/solo-fx.js");
const permanentFxSource = read("js/items/permanent-fx.js");
const permanentKitsSource = read("js/items/permanent-kits.js");
const narutoFxSource = read("js/characters/naruto-fx.js");
const freezerSourceForPerm = read("js/characters/freezer.js");
const transformViewSourceForPerm = read("js/ui/transform-view.js");
if (!(soloKitIndex < fxToolkitIndex && fxToolkitIndex + 1 === soloFxIndex && soloFxIndex < permanentKitsIndexForFx &&
      permanentKitsIndexForFx < sasukeCharacterIndexForFx && sasukeCharacterIndexForFx < sasukePunchIndexForFx &&
      sasukePunchIndexForFx < permanentFxIndex && permanentFxIndex < narutoFxIndex && narutoFxIndex < narutoAuraFxIndex &&
      fxToolkitIndex < chopperFxIndex && fxToolkitIndex < namiFxIndex &&
      permanentKitsIndexForFx < freezerIndexForPerm && permanentKitsIndexForFx < transformViewIndexForPerm)) {
  fail("Ordre des bibliothèques SXH/PFX/PERM invalide : vérifier les fournisseurs et tous leurs consommateurs.");
} else pass("Ordre des bibliothèques SXH/PFX/PERM et de leurs consommateurs valide.");
const expectedSxhApi = "window.SXH={E,go,gone,full,wait,who,els,foesOf,alliesOf,shakeScr,hitS,swS,snd,nz,flash,rot,dist,glow,bump,slash,orb,beam,burst,sparks,smoke,shock,ring,circle,pillar,plus,gather,glowDisc,dim,bars,closeUp,vanish,N,R,ctrs,STAR4};";
if (!fxToolkitSource.includes(expectedSxhApi) || !fxToolkitSource.includes("const R=(a,b)=>") ||
    !fxToolkitSource.includes("const poly=(n,r,a0)=>") ||
    !fxToolkitSource.includes('typeof nEl!="function"||typeof nA!="function"||typeof uEl!="function"||typeof ctr!="function"') ||
    fxToolkitSource.includes("render=function()")) fail("fx-toolkit.js doit publier les 40 primitives SXH après leurs prérequis, sans envelopper render.");
if (!soloFxSource.includes("}=window.SXH;") || !soloFxSource.includes("const poly=(n,r,a0)=>") ||
    soloFxSource.includes("window.SXH={") || soloFxSource.includes("const R=(a,b)=>") ||
    !soloFxSource.includes("render=function()") || !soloFxSource.includes("${poly(3,40)}")) {
  fail("solo-fx.js doit consommer SXH, conserver son helper poly local pour le domaine Solo et garder render.");
}
if (!permanentFxSource.includes("window.PFX={") || !permanentFxSource.includes("const {E,go,gone,full,wait,who,els,foesOf,alliesOf,")) fail("permanent-fx.js doit publier PFX et consommer SXH.");
if (!permanentKitsSource.includes("window.PFX&&PFX[n]") || !permanentKitsSource.includes("window.PERM.T={fuse,doTransform,joint,freeOK,wishes,summonSoldiers}")) fail("permanent-kits.js doit conserver les ponts PFX et PERM.T.");
if (!narutoFxSource.includes('fxN("intercept"')) fail("naruto-fx.js doit conserver son appel à PFX.intercept.");
if (!freezerSourceForPerm.includes("PERM.T&&PERM.T.summonSoldiers") || !transformViewSourceForPerm.includes("PERM.SUPERZ")) fail("Les consommateurs externes du pont PERM ont été perdus.");
for (const key of ["trap","scroll","kunaiTrap","ropeHit","inoBoom","spawn","cloneIn","intercept","fuse","transform","joint","wish","shenronEnd","possess","absorb","ctl1","ball","radar"]) {
  if (!permanentFxSource.includes(key + ":")) fail("Événement PFX manquant : " + key);
}
if (!process.exitCode) pass("Ponts SXH, PFX et PERM présents et complets.");

const towersSource = read("js/modes/towers.js");
if (gameSource.includes("const TOWERS=[") || !towersSource.includes("const TOWERS=[")) {
  fail("Le bloc de données des Tours doit être uniquement dans modes/towers.js.");
} else pass("Le module Tours est bien séparé du moteur principal.");

const accountLoader = read("js/accounts/accounts.js");
const postLoginLoader = read("js/accounts/accounts-ui.js");
const skinLoader = read("js/ui/skins.js");
if (!accountLoader.includes("window.SG_LOAD_MANIFEST.game")) fail("Le chargeur principal n'utilise plus le manifeste.");
else pass("Le chargeur principal utilise le manifeste.");
if (!accountLoader.includes("window.SG_LOAD_MANIFEST.postLogin") ||
    !accountLoader.includes("function loadPostLogin(i)") ||
    !accountLoader.includes("s.onload=()=>loadPostLogin(i+1)") ||
    !accountLoader.includes("s.onerror=()=>{console.error(\"[comptes] échec de chargement :\",f);loadPostLogin(i+1)}") ||
    !accountLoader.includes(".then(()=>loadPostLogin(0))") ||
    postLoginLoader.includes("window.SG_LOAD_MANIFEST.postLogin")) {
  fail("Le chargeur post-login doit charger séquentiellement le manifeste depuis accounts.js, après les ressources de skins et sans double chargement dans accounts-ui.js.");
} else pass("Le chargeur post-login utilise le manifeste séquentiellement depuis accounts.js.");
if (!skinLoader.includes("window.SG_LOAD_MANIFEST.skinAssets")) fail("Le chargeur de ressources n'utilise plus le manifeste.");
else pass("Le chargeur de ressources utilise le manifeste.");

const guldoIndex = manifest.game.indexOf("js/characters/guldo.js");
const guldoFxIndex = manifest.game.indexOf("js/characters/guldo-fx.js");
const guldoPrereqs = ["js/items/permanent-r.js", "js/items/permanent-kits.js", "js/items/permanent-fx.js", "js/characters/solo.js", "js/ui/battle-effects.js", "js/ui/combat-action-effects.js"];
if (!(guldoIndex >= 0 && guldoFxIndex === guldoIndex + 1 &&
      guldoPrereqs.every((f) => manifest.game.indexOf(f) >= 0 && manifest.game.indexOf(f) < guldoIndex) &&
      guldoFxIndex < manifest.game.indexOf("js/core/buffs.js"))) {
  fail("guldo.js doit suivre les cartes R, Permanent, Solo et les primitives FX, être suivi immédiatement de guldo-fx.js et précéder buffs.js.");
} else pass("Ordre de chargement de Guldo valide.");
const guldoSource = read("js/characters/guldo.js");
const guldoFxSource = read("js/characters/guldo-fx.js");
for (const declaration of ["KITS[card.n]=mk(ST,true);", "KITS[FUSED]={mh:STF.mh,", "const _kzTick=kzTick;", "window.GULDO={"]) {
  if (!guldoSource.includes(declaration)) fail("Mécanique absente de guldo.js : " + declaration);
}
for (const declaration of ["NV.gldRock=async", "NV.gldPose=async", "NV.gldStop=async", "window.GULDO_FX={fuse,fuseEnd};"]) {
  if (!guldoFxSource.includes(declaration)) fail("Animation absente de guldo-fx.js : " + declaration);
  if (guldoSource.includes(declaration)) fail("Animation encore présente dans guldo.js : " + declaration);
}
if (!process.exitCode) pass("Mécaniques (guldo.js) et animations (guldo-fx.js) de Guldo séparées avec un pont GULDO_FX.");

if (process.exitCode) process.exit(process.exitCode);
console.log("\nArchitecture statique : OK.");
