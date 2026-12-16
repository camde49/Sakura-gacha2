"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const mime = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg",
  ".mp4": "video/mp4",
  ".woff2": "font/woff2"
};

function startServer() {
  const server = http.createServer((req, res) => {
    let pathname;
    try {
      pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    } catch {
      res.writeHead(400).end("Bad request");
      return;
    }
    const requested = pathname === "/" ? "/index.html" : pathname;
    const file = path.resolve(root, "." + requested);
    if (!file.startsWith(root + path.sep) && file !== path.join(root, "index.html")) {
      res.writeHead(403).end("Forbidden");
      return;
    }
    fs.stat(file, (error, stat) => {
      if (error || !stat.isFile()) {
        res.writeHead(404).end("Not found");
        return;
      }
      res.writeHead(200, {
        "Content-Type": mime[path.extname(file).toLowerCase()] || "application/octet-stream",
        "Cache-Control": "no-store"
      });
      fs.createReadStream(file).pipe(res);
    });
  });
  return new Promise(resolve => server.listen(0, "127.0.0.1", () => {
    resolve({ server, url: `http://127.0.0.1:${server.address().port}/index.html` });
  }));
}

async function waitForGame(page) {
  await page.waitForFunction(() => {
    const manifest = window.SG_LOAD_MANIFEST;
    const root = document.getElementById("w");
    if (!manifest || !root || !root.innerHTML.trim()) return false;
    const loaded = performance.getEntriesByType("resource").map(entry => new URL(entry.name).pathname);
    return [...manifest.game, ...manifest.postLogin].every(file =>
      loaded.some(url => url.endsWith("/" + file))
    );
  }, null, { timeout: 180000 });
}

(async () => {
  const { server, url } = await startServer();
  let browser;
  const pageErrors = [];
  const failedScripts = [];

  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    page.on("pageerror", error => pageErrors.push(error.message));
    page.on("response", response => {
      if (response.url().includes("/js/") || response.url().includes("/assets/audio/")) {
        if (!response.ok()) failedScripts.push(`${response.status()} ${response.url()}`);
      }
    });

    console.log("1/3 — Ouverture de l'écran de connexion");
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#sgl");
    await page.locator("#sgn").fill("CI Regression");
    await page.getByRole("button", { name: /Créer et jouer/ }).click();

    console.log("2/3 — Vérification du premier démarrage du jeu");
    await waitForGame(page);
    if (await page.locator("#sgl").count()) {
      throw new Error("L'écran de connexion est encore affiché après la création du compte.");
    }
    const account = await page.evaluate(() => window.SG_ACCOUNT && window.SG_ACCOUNT.name);
    if (account !== "CI Regression") {
      throw new Error("Le compte de test n'est pas actif après la connexion.");
    }

    console.log("3/4 — Rechargement puis déconnexion contrôlée");
    await page.reload({ waitUntil: "domcontentloaded" });
    await waitForGame(page);
    const reloadedAccount = await page.evaluate(() => window.SG_ACCOUNT && window.SG_ACCOUNT.name);
    if (reloadedAccount !== "CI Regression") {
      throw new Error("La session du compte de test n'a pas survécu au rechargement.");
    }

    await page.evaluate(() => window.SGAccounts.logout());
    await page.waitForSelector("#sgl");
    if (await page.locator("#sgl").innerText().then(text => !text.includes("CI Regression"))) {
      throw new Error("Le compte créé n'apparaît pas dans la liste après déconnexion.");
    }

    console.log("4/4 — Vérification de la connexion manuelle et des doublons");
    await page.getByRole("button", { name: /CI Regression/ }).first().click();
    await page.getByRole("button", { name: /Jouer/ }).click();
    await waitForGame(page);
    const manuallyLoggedIn = await page.evaluate(() => window.SG_ACCOUNT && window.SG_ACCOUNT.name);
    if (manuallyLoggedIn !== "CI Regression") {
      throw new Error("La connexion manuelle à un compte existant a échoué.");
    }

    await page.evaluate(() => window.SGAccounts.logout());
    await page.waitForSelector("#sgl");
    await page.getByRole("button", { name: /Nouveau compte/ }).click();
    await page.locator("#sgn").fill("ci regression");
    await page.getByRole("button", { name: /Créer et jouer/ }).click();
    const duplicateError = await page.locator("#sge").innerText();
    if (!duplicateError.includes("déjà pris")) {
      throw new Error("La création d'un compte avec un pseudo déjà utilisé n'a pas été bloquée.");
    }

    if (failedScripts.length) {
      throw new Error("Échec du chargement de scripts :\n" + failedScripts.join("\n"));
    }
    if (pageErrors.length) {
      throw new Error("Erreurs JavaScript non interceptées :\n" + pageErrors.join("\n"));
    }

    console.log("✓ Démarrage du jeu validé.");
    console.log("✓ Chargement de tous les scripts game et postLogin validé.");
    console.log("✓ Création de compte, reconnexion automatique et connexion manuelle validées.");
    console.log("✓ Déconnexion et blocage des pseudos en doublon validés.");
    console.log("✓ Aucune erreur JavaScript non interceptée détectée.");
  } catch (error) {
    console.error("✗ Test navigateur de non-régression échoué.");
    console.error(error);
    process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    await new Promise(resolve => server.close(resolve));
  }
})();
