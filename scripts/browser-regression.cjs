"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const mime = {
  ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg", ".webp": "image/webp", ".mp3": "audio/mpeg",
  ".ogg": "audio/ogg", ".mp4": "video/mp4", ".woff2": "font/woff2"
};

function startServer() {
  const server = http.createServer((req, res) => {
    let pathname;
    try { pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname); }
    catch { res.writeHead(400).end("Bad request"); return; }
    const requested = pathname === "/" ? "/index.html" : pathname;
    const file = path.resolve(root, "." + requested);
    if (!file.startsWith(root + path.sep) && file !== path.join(root, "index.html")) {
      res.writeHead(403).end("Forbidden"); return;
    }
    fs.stat(file, (error, stat) => {
      if (error || !stat.isFile()) { res.writeHead(404).end("Not found"); return; }
      res.writeHead(200, {
        "Content-Type": mime[path.extname(file).toLowerCase()] || "application/octet-stream",
        "Cache-Control": "no-store"
      });
      fs.createReadStream(file).pipe(res);
    });
  });
  return new Promise(resolve => server.listen(0, "127.0.0.1", () => {
    resolve({ server, url: "http://127.0.0.1:" + server.address().port + "/index.html" });
  }));
}

async function waitForGame(page) {
  await page.waitForFunction(() => {
    const manifest = window.SG_LOAD_MANIFEST;
    const root = document.getElementById("w");
    if (!manifest || !root || !root.innerHTML.trim()) return false;
    const loaded = performance.getEntriesByType("resource").map(entry => new URL(entry.name).pathname);
    return [...manifest.game, ...manifest.postLogin, ...manifest.skinAssets].every(file =>
      loaded.some(url => url.endsWith("/" + file))
    );
  }, null, { timeout: 180000 });
}

(async () => {
  const serverInfo = await startServer();
  const server = serverInfo.server;
  const url = serverInfo.url;
  let browser;
  const pageErrors = [];
  const failedLocalAssets = [];

  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext();
    const page = await context.newPage();
    // Supabase est simulé : le test ne crée jamais de vrai compte ni de donnée distante.
    await page.route("https://gbqrsuvshcpnmfenuovy.supabase.co/**", async route => {
      const request = route.request();
      const url = new URL(request.url());
      const headers = {
        "access-control-allow-origin": "*",
        "access-control-allow-methods": "GET,POST,PATCH,DELETE,OPTIONS",
        "access-control-allow-headers": "apikey,authorization,content-type,prefer",
        "content-type": "application/json"
      };
      if (request.method() === "OPTIONS") {
        await route.fulfill({ status: 204, headers, body: "" });
      } else if (url.pathname === "/auth/v1/signup") {
        await route.fulfill({ status: 200, headers, body: JSON.stringify({
          access_token: "ci-access-token",
          refresh_token: "ci-refresh-token",
          expires_in: 3600,
          user: { id: "00000000-0000-4000-8000-000000000001", user_metadata: { pseudo: "CI Regression" } }
        }) });
      } else if (url.pathname === "/rest/v1/player_saves") {
        await route.fulfill({ status: 200, headers, body: "[]" });
      } else if (url.pathname === "/rest/v1/rpc/is_admin") {
        await route.fulfill({ status: 200, headers, body: "false" });
      } else if (url.pathname === "/rest/v1/sg_profiles") {
        await route.fulfill({ status: 201, headers, body: "" });
      } else {
        await route.fulfill({ status: 200, headers, body: "[]" });
      }
    });
    page.setDefaultTimeout(20000);
    page.on("pageerror", error => pageErrors.push(error.message));
    page.on("response", response => {
      const pathname = new URL(response.url()).pathname;
      if ((pathname.startsWith("/js/") || pathname.startsWith("/assets/audio/")) && !response.ok()) {
        failedLocalAssets.push(response.status() + " " + pathname);
      }
    });

    console.log("1/5 — Démarrage et vérification du compte de test");
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#sgl");
    await page.locator("#sgn").fill("CI Regression");
    await page.locator("#sgp1").fill("Regression123!");
    await page.getByRole("button", { name: /Créer un compte/ }).click();
    await waitForGame(page);
    const featureSmoke = await page.evaluate(() => {
      const session = window.SGCloud && SGCloud.session && SGCloud.session();
      const market = typeof window.bmHTML === "function" ? window.bmHTML() : "";
      return {
        cloudSession: !!session && session.pseudo === "CI Regression",
        friends: !!window.SGNET && SGNET.ready(),
        profile: !!window.SGPUI && typeof SGPUI.main === "function",
        levels: !!window.SGLV && typeof SGLV.info === "function",
        marketOffers: (market.match(/class="itt bmc"/g) || []).length,
        portals: !!window.PORTALS
      };
    });
    if (!featureSmoke.cloudSession || !featureSmoke.friends || !featureSmoke.profile ||
        !featureSmoke.levels || featureSmoke.marketOffers !== 5 || !featureSmoke.portals) {
      throw new Error("Échec des modules Enies Lobby / profil / Black Market : " + JSON.stringify(featureSmoke));
    }
    const account = await page.evaluate(() => window.SG_ACCOUNT && window.SG_ACCOUNT.name);
    if (account !== "CI Regression") throw new Error("Le compte jetable n'est pas actif.");

    // Le module des récompenses quotidiennes ouvre volontairement une fenêtre après le chargement.
    await page.waitForSelector("#drov .drx", { timeout: 15000 });
    await page.locator("#drov .drx").click();
    await page.waitForFunction(() => !document.getElementById("drov"));

    await page.getByRole("button", { name: /Shop/ }).click();
    await page.getByRole("button", { name: /Black market/ }).click();
    await page.waitForSelector(".bmc");
    const visibleOffers = await page.locator(".bmc").count();
    if (visibleOffers !== 5) throw new Error("Le Black Market n'affiche pas exactement 5 offres : " + visibleOffers);

    await page.locator("#pbtn").click();
    await page.getByRole("button", { name: /Amis/ }).click();
    await page.waitForFunction(() => [...document.querySelectorAll(".pf-sec")].some(x => x.textContent.includes("Mes amis (0)")));
    await page.evaluate(() => cm2());

    console.log("2/6 — Vérification du kit UR de Sanji (Enies Lobby)");
    const sanjiKit = await page.evaluate(() => {
      const c = POOL.find(x => x.n === "Sanji (Enies Lobby)");
      if (!c) return null;
      const u = mkU(c, "p", 0);
      return { kit: !!u.sanjiKit, flames: u.sanjiFlames, moves: (u.mv || []).slice(0, 3).map(m => m.nm), passives: u.ps };
    });
    if (!sanjiKit || !sanjiKit.kit ||
        sanjiKit.moves[0] !== "Anti manner kick course" ||
        sanjiKit.moves[1] !== "Party table kick course" ||
        sanjiKit.moves[2] !== "Extra hachis" ||
        !sanjiKit.passives.includes("psanji1") ||
        !sanjiKit.passives.includes("psanji2") ||
        !sanjiKit.passives.includes("psanji3")) {
      throw new Error("Le kit UR de Sanji n'est pas appliqué : " + JSON.stringify(sanjiKit));
    }
    console.log("✓ Sanji possède ses 3 vraies attaques et ses 3 passifs.");

    console.log("3/6 — Vérification du calcul de dégâts de base");
    const damage = await page.evaluate(() => {
      const previousBattle = B;
      const previousRandom = Math.random;
      Math.random = () => 0.99;
      try {
        const attacker = mkU(POOL.find(c => c.n === "Megumin"), "p", 0);
        const defender = mkU(POOL.find(c => c.n === "Luna"), "e", 0);
        defender.rev = 1;
        B = { P: [attacker], E: [defender], log: [] };
        const before = defender.hp;
        const dealt = hit(attacker, defender, attacker.mv[0]);
        return { dealt, before, after: defender.hp };
      } finally {
        Math.random = previousRandom;
        B = previousBattle;
      }
    });
    if (!(damage.dealt > 0 && damage.after < damage.before)) {
      throw new Error("Le calcul de dégâts de base n'a pas réduit les PV de la cible.");
    }

    console.log("4/6 — Préparation d'une équipe isolée et lancement d'une tour");
    await page.evaluate(() => {
      S.col["Megumin"] = Math.max(1, +(S.col["Megumin"] || 0));
      S.team = [{ n: "Megumin", sh: 0 }, null, null, null];
      save();
      tab("bt");
      btTab("tower");
    });
    await page.locator('button[onclick^="btStartTw("]').first().click();
    await page.waitForFunction(() => Boolean(B && B.tw && B.tw.id === "defi" && B.P.length === 1 && B.E.length > 0));
    const towerState = await page.evaluate(() => ({ floor: B.tw.f, players: B.P.length, enemies: B.E.length }));
    if (towerState.floor !== 1 || towerState.players !== 1 || towerState.enemies < 1) {
      throw new Error("La tour n'a pas construit correctement son premier combat.");
    }
    await page.evaluate(() => { btAb(); btReset(); });

    console.log("5/6 — Ouverture du donjon et copie de l'équipe");
    await page.locator('button[onclick="btTab(\'dungeon\')"]').click();
    await page.locator('button[onclick="djTab(\'team\')"]').click();
    await page.locator('button[onclick="djCopy()"]').click();
    const copiedTeam = await page.evaluate(() => DJ_CORE.dS().team.filter(Boolean).map(x => x.n));
    if (copiedTeam[0] !== "Megumin") throw new Error("La copie de l'équipe vers le donjon a échoué.");

    await page.locator('button[onclick="djLaunch()"]').click();
    await page.waitForFunction(() => Boolean(DJ_CORE && DJ_CORE.run()));
    await page.waitForTimeout(2500);

    console.log("6/6 — Test réel d'un événement et de son bouton");
    await page.evaluate(() => {
      const run = DJ_CORE.run();
      run.rooms[run.room] = "event";
      run.cur = { k: "tresor" };
      run.ph = "event";
      DJ_CORE.rr();
    });
    await page.locator(".dj-o").first().click();
    await page.waitForFunction(() => DJ_CORE.run() && DJ_CORE.run().ph === "done");
    const eventResult = await page.locator(".dj-win").innerText();
    if (!eventResult.includes("SALLE TERMINÉE")) {
      throw new Error("Le bouton de l'événement n'a pas fait avancer l'état du donjon.");
    }

    console.log("7/7 — Passage à la salle suivante et nettoyage");
    await page.locator('button[onclick="djNext()"]').click();
    const nextRoom = await page.evaluate(() => DJ_CORE.run() && DJ_CORE.run().room);
    if (nextRoom !== 2) throw new Error("Le donjon n'est pas passé à la salle 2 (salle actuelle : " + nextRoom + ").");
    await page.evaluate(() => { window.confirm = () => true; djAbandon(); });
    const abandoned = await page.evaluate(() => DJ_CORE.run() && DJ_CORE.run().ph === "end");
    if (!abandoned) throw new Error("L'abandon du donjon n'a pas été enregistré.");
    await page.evaluate(() => djEnd());
    const cleaned = await page.evaluate(() => DJ_CORE.run() === null);
    if (!cleaned) throw new Error("Le donjon de test n'a pas été nettoyé correctement.");

    if (failedLocalAssets.length) {
      throw new Error("Échec du chargement de ressources locales :\n" + failedLocalAssets.join("\n"));
    }
    if (pageErrors.length) {
      throw new Error("Erreurs JavaScript non interceptées :\n" + pageErrors.join("\n"));
    }

    console.log("✓ Tous les scripts game, postLogin et skinAssets sont chargés.");
    console.log("✓ Le calcul de dégâts réduit bien les PV de la cible.");
    console.log("✓ Le premier combat de la tour est construit correctement.");
    console.log("✓ L'équipe est copiée dans le Double Donjon.");
    console.log("✓ Un choix d'événement fonctionne et fait avancer la salle.");
    console.log("✓ Le donjon se ferme proprement.");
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
