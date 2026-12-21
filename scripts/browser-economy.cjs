/* Économie côté serveur (phase 1) avec un FAUX serveur : npm run test:economy — le vrai Supabase n'est jamais contacté. */
"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".mp4": "video/mp4" };
function startServer() {
  const server = http.createServer((req, res) => {
    let p; try { p = decodeURIComponent(new URL(req.url, "http://localhost").pathname); } catch { res.writeHead(400).end(); return; }
    const file = path.resolve(root, "." + (p === "/" ? "/index.html" : p));
    if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    fs.stat(file, (e, s) => { if (e || !s.isFile()) { res.writeHead(404).end(); return; } res.writeHead(200, { "Content-Type": mime[path.extname(file).toLowerCase()] || "application/octet-stream", "Cache-Control": "no-store" }); fs.createReadStream(file).pipe(res); });
  });
  return new Promise(r => server.listen(0, "127.0.0.1", () => r({ server, url: "http://127.0.0.1:" + server.address().port + "/index.html" })));
}
async function waitForGame(page) {
  /* Condition indépendante du tampon de ressources du navigateur (limité à 250 entrées) : le dernier script post-connexion est inséré,
     le dernier script de jeu (équipements) est exécuté et l'écran principal est rendu. */
  await page.waitForFunction(() => {
    const m = window.SG_LOAD_MANIFEST, r = document.getElementById("w");
    if (!m || !r || !r.innerHTML.trim() || typeof EQUI === "undefined") return false;
    const last = m.postLogin[m.postLogin.length - 1];
    return [...document.scripts].some(s => s.src.includes(last)) && !!window.SG_ACCOUNT;
  }, null, { timeout: 180000 });
  await page.waitForTimeout(2500);
}
let fails = 0;
const assert = (c, m) => { if (!c) { fails++; console.log("✗ ÉCHEC : " + m); } else console.log("✓ " + m); };
const UID = "22222222-2222-2222-2222-222222222222";

/* Faux serveur : même contrat que les fonctions SQL sg_* (règles volontairement simples, plafond de gains réduit à 1000 💎). */
function makeServer() {
  const s = { w: null, calls: [], down: false, cap: 1000, week: 1000, saves: [] };
  const now = () => ({ d: s.w.d, em: s.w.em, med: s.w.med, rt: s.w.rt, pity: s.w.pity, ur: s.w.ur, own: {}, rsh: { w: s.week, b: s.w.b }, next: s.week + 604800000 });
  s.rpc = (fn, a) => {
    s.calls.push(fn);
    if (fn === "sg_wallet_sync") { if (!s.w) { const p = a.p; s.w = { d: p.d, em: p.em, med: p.med, rt: { ...p.rt }, pity: {}, ur: {}, b: {}, credited: 0 }; } return now(); }
    if (fn === "sg_apply") { const p = a.p; let clip = false; let dd = p.d;
      if (dd > 0 && s.w.credited + dd > s.cap) { dd = Math.max(0, s.cap - s.w.credited); clip = true; } if (dd > 0) s.w.credited += dd;
      s.w.d = Math.max(0, s.w.d + dd); s.w.em = Math.max(0, s.w.em + p.em); s.w.med = Math.max(0, s.w.med + p.med);
      for (const k of Object.keys(p.rt || {})) s.w.rt[k] = Math.max(0, (s.w.rt[k] || 0) + p.rt[k]);
      return { ...now(), clip }; }
    if (fn === "sg_summon") { const cost = a.p_n === 1 ? 50 : 450; if (s.w.d < cost) return { ok: false, e: "poor", w: now() };
      s.w.d -= cost; s.w.pity[a.p_bst] = (s.w.pity[a.p_bst] || 0) + 1;
      const cards = Array.from({ length: a.p_n }, () => ({ n: "Luna", r: "N", sh: false })); return { ok: true, cards, tp: null, w: now() }; }
    if (fn === "sg_raid_buy") { const price = { mimic: 40, dia: 1 }[a.p_item]; const tk = s.w.rt[a.p_raid] || 0;
      if (!price) return { ok: false, e: "item" }; if (a.p_item === "mimic" && (s.w.b.mimic || 0) >= 1) return { ok: false, e: "done", w: now() };
      if (tk < price) return { ok: false, e: "poor", w: now() };
      if (a.p_item === "mimic") { s.w.b.mimic = 1; s.w.rt[a.p_raid] = tk - price; return { ok: true, grant: { t: "item", ref: "mimic", n: 1 }, w: now() }; }
      const n = Math.min(tk, 10); s.w.b.dia = (s.w.b.dia || 0) + n; s.w.rt[a.p_raid] = tk - n; s.w.d += n * 450; return { ok: true, grant: { t: "dia", n: n * 450 }, w: now() }; }
    return false;
  };
  return s;
}

(async () => {
  const srv = await startServer();
  let browser; const pageErrors = [];
  try {
    browser = await chromium.launch({ headless: true, executablePath: fs.existsSync("/usr/bin/google-chrome") && !process.env.PW_DEFAULT ? "/usr/bin/google-chrome" : undefined });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    const page = await ctx.newPage(); page.setDefaultTimeout(30000);
    page.on("pageerror", e => pageErrors.push(e.message));
    const server = makeServer(); const save = { data: null, updated_at: null };
    await ctx.route("https://gbqrsuvshcpnmfenuovy.supabase.co/**", async route => {
      const rq = route.request(), p = new URL(rq.url()).pathname, m = rq.method();
      const json = (o, st) => route.fulfill({ status: st || 200, contentType: "application/json", body: JSON.stringify(o) });
      if (p.startsWith("/auth/v1/")) return json({ access_token: "t", refresh_token: "r", expires_in: 3600, user: { id: UID, user_metadata: { pseudo: "Eco Test" } } });
      if (p.startsWith("/rest/v1/rpc/sg_")) { if (server.down) return route.abort("failed"); const r = server.rpc(p.split("/").pop(), JSON.parse(rq.postData() || "{}")); return json(r); }
      if (p.startsWith("/rest/v1/rpc/")) return json(false);
      if (p.startsWith("/rest/v1/player_saves")) {
        if (m === "GET") return json(save.data ? [{ data: save.data, updated_at: save.updated_at }] : []);
        const b = JSON.parse(rq.postData() || "[]")[0]; if (b) { save.data = b.data; save.updated_at = b.updated_at; } return route.fulfill({ status: 201, body: "" });
      }
      return json({});
    });
    await page.goto(srv.url, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#sgl");
    await page.locator("#sgn").fill("Eco Test"); await page.locator("#sgp1").fill("Eco12345!");
    await page.getByRole("button", { name: /Créer un compte/ }).click();
    await waitForGame(page);
    await page.waitForSelector("#drov .drx", { timeout: 15000 }).then(() => page.locator("#drov .drx").click()).catch(() => {});
    await page.waitForTimeout(1500);

    // 1. Portefeuille créé et lu depuis le serveur
    const st = await page.evaluate(() => ({ on: !!(window.SGE && SGE.on), d: S.d }));
    assert(st.on, "module économie actif pour un compte ☁️");
    assert(server.w && server.calls.includes("sg_wallet_sync") && st.d === server.w.d, "portefeuille serveur créé, solde client = solde serveur (" + st.d + ")");

    // 2. Tricher en console : gain plafonné par le serveur, solde client recalé
    await page.evaluate(() => { S.d = 99999999; });
    await page.waitForTimeout(2500);
    const cheat = await page.evaluate(() => S.d);
    assert(server.w.d <= 1000 + 1000 && cheat === server.w.d, "S.d=99999999 en console : plafonné par le serveur (client " + cheat + " = serveur " + server.w.d + ")");

    // 3. Gain légitime petit puis dépense : le client et le serveur restent d'accord
    await page.evaluate(() => { S.d = 1500; });
    await page.evaluate(() => SGE.flush()); await page.waitForTimeout(500);
    const before = await page.evaluate(() => ({ d: S.d, lun: S.col.Luna || 0 }));
    assert(before.d === server.w.d, "solde synchronisé avant tirage");

    // 4. Tirage x1 : exécuté par le serveur (carte choisie par le serveur), coût débité côté serveur
    server.w.d = Math.max(server.w.d, 600); await page.evaluate(() => SGE.flush());
    await page.evaluate(() => { SGE.summon(1, 0).then(r => { window.__r = r; }); }); await page.waitForTimeout(800);
    const r1 = await page.evaluate(() => window.__r && window.__r.ok);
    assert(r1 === true && server.calls.includes("sg_summon"), "tirage x1 : appel serveur sg_summon");
    await page.evaluate(() => { window.summon(10); }); await page.waitForTimeout(1500);
    const after = await page.evaluate(() => ({ d: S.d, lun: S.col.Luna || 0, pity: S.pity[0] }));
    assert(after.lun >= before.lun + 10, "x10 : cartes du serveur ajoutées à la collection (" + after.lun + ")");
    assert(after.d === server.w.d, "solde client = solde serveur après tirage (" + after.d + ")");
    assert(after.pity === server.w.pity[0], "pity du client = pity du serveur (" + after.pity + ")");

    // 5. Tirage refusé si solde serveur insuffisant (même si le client triche sur son affichage)
    server.w.d = 10; await page.evaluate(() => SGE.flush());
    const colBefore = await page.evaluate(() => S.col.Luna || 0);
    await page.evaluate(() => { const o = Object.getOwnPropertyDescriptor(S, "d"); window.__setd = o.set; });
    await page.evaluate(() => { window.summon(1); }); await page.waitForTimeout(800);
    const colAfter = await page.evaluate(() => S.col.Luna || 0);
    assert(colAfter === colBefore, "solde serveur insuffisant : aucun tirage accordé");

    // 6. Serveur injoignable : pas de tirage local
    server.w.d = 5000; await page.evaluate(() => { S.d = S.d + 1; return SGE.flush(); }); server.down = true;
    const c2 = await page.evaluate(() => S.col.Luna || 0);
    await page.evaluate(() => { window.summon(1); }); await page.waitForTimeout(1500);
    const c3 = await page.evaluate(() => ({ c: S.col.Luna || 0, msg: msg }));
    assert(c3.c === c2 && /injoignable/i.test(c3.msg), "serveur injoignable : aucun tirage local, message affiché (« " + c3.msg + " »)");
    server.down = false;

    // 7. Boutique du raid : achat exécuté par le serveur, objet accordé, rachat refusé
    await page.evaluate(() => { S.rt.spiegel = 100; }); await page.evaluate(() => SGE.flush()); await page.waitForTimeout(400);
    const rt0 = await page.evaluate(() => S.rt.spiegel);
    assert(rt0 === server.w.rt.spiegel, "tokens de raid synchronisés (" + rt0 + ")");
    const itBefore = await page.evaluate(() => S.it.mimic || 0);
    await page.evaluate(() => { window.raidBuy("mimic"); }); await page.waitForTimeout(1000);
    const rb1 = await page.evaluate(() => ({ it: S.it.mimic || 0, rt: S.rt.spiegel }));
    assert(rb1.it === itBefore + 1 && rb1.rt === rt0 - 40 && rb1.rt === server.w.rt.spiegel, "boutique raid : objet accordé, 40 tokens débités côté serveur");
    await page.evaluate(() => { window.raidBuy("mimic"); }); await page.waitForTimeout(800);
    const rb2 = await page.evaluate(() => S.it.mimic || 0);
    assert(rb2 === rb1.it, "rachat la même semaine refusé par le serveur");
    await page.evaluate(() => { window.raidBuy("dia", 0); }); await page.waitForTimeout(1000);
    const rb3 = await page.evaluate(() => ({ d: S.d, rt: S.rt.spiegel }));
    assert(rb3.d === server.w.d && rb3.rt === server.w.rt.spiegel, "achat de diamants : solde et tokens = serveur");

    // 8. Sauvegarde en ligne : le client continue d'envoyer son blob (le trigger SQL réécrit les champs protégés côté base)
    await page.waitForTimeout(6500);
    assert(!!save.data, "sauvegarde en ligne toujours envoyée");

    assert(pageErrors.length === 0, "aucune erreur JavaScript" + (pageErrors.length ? " : " + pageErrors[0] : ""));
  } catch (e) { fails++; console.log("✗ EXCEPTION : " + e.message); }
  finally { if (browser) await browser.close(); srv.server.close(); }
  console.log(fails ? "\n" + fails + " échec(s)" : "\nTous les contrôles économie sont passés");
  process.exit(fails ? 1 : 0);
})();
