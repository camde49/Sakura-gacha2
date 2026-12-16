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

if (!manifest || !Array.isArray(manifest.game) || !Array.isArray(manifest.postLogin) || !Array.isArray(manifest.skinAssets)) {
  fail("Le manifeste de chargement est absent ou incomplet.");
  process.exit(1);
}

const groups = [
  ["game", manifest.game],
  ["postLogin", manifest.postLogin],
  ["skinAssets", manifest.skinAssets],
];

for (const [name, files] of groups) {
  if (new Set(files).size !== files.length) fail("Doublon dans le groupe " + name + ".");
  const missing = files.filter((file) => !fs.existsSync(path.join(root, file)));
  if (missing.length) fail("Fichiers absents dans " + name + " : " + missing.join(", "));
  else pass(name + " : " + files.length + " scripts présents, sans chemin manquant.");
}

if (!Number.isInteger(manifest.cacheVersion) || manifest.cacheVersion < 1) {
  fail("cacheVersion doit être un entier positif.");
} else pass("Version de cache valide : " + manifest.cacheVersion + ".");

const html = read("index.html");
const scriptTags = [...html.matchAll(/<script\\b[^>]*\\bsrc=["']([^"']+)["'][^>]*>/gi)].map((m) => m[1]);
const manifestIndex = scriptTags.indexOf("js/loader-manifest.js");
const accountsIndex = scriptTags.indexOf("js/accounts/accounts.js");
if (manifestIndex < 0 || accountsIndex < 0 || manifestIndex >= accountsIndex) {
  fail("loader-manifest.js doit être chargé avant accounts.js dans index.html.");
} else pass("Ordre de démarrage HTML valide.");

const accountLoader = read("js/accounts/accounts.js");
const postLoginLoader = read("js/accounts/accounts-ui.js");
const skinLoader = read("js/ui/skins.js");
if (!accountLoader.includes("window.SG_LOAD_MANIFEST.game")) fail("Le chargeur principal n'utilise plus le manifeste.");
else pass("Le chargeur principal utilise le manifeste.");
if (!postLoginLoader.includes("window.SG_LOAD_MANIFEST.postLogin")) fail("Le chargeur post-login n'utilise plus le manifeste.");
else pass("Le chargeur post-login utilise le manifeste.");
if (!skinLoader.includes("window.SG_LOAD_MANIFEST.skinAssets")) fail("Le chargeur de ressources n'utilise plus le manifeste.");
else pass("Le chargeur de ressources utilise le manifeste.");

if (process.exitCode) process.exit(process.exitCode);
console.log("\\nArchitecture statique : OK.");
