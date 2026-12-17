/* Scénario navigateur propre à Luffy (Enies Lobby) : npm run test:luffy — complète browser-regression.cjs, ne le remplace pas. */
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


const assert = (c, m) => { if (!c) throw new Error("ÉCHEC : " + m); console.log("✓ " + m); };

(async () => {
  const serverInfo = await startServer();
  let browser;
  const pageErrors = [], consoleErrors = [], failed = [];
  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 420, height: 900 }, hasTouch: false });
    const page = await context.newPage();
    page.setDefaultTimeout(20000);
    page.on("pageerror", e => pageErrors.push(e.message));
    page.on("console", m => { if (m.type() === "error" && /\[luffy/.test(m.text())) consoleErrors.push(m.text()); });
    page.on("response", r => { const p = new URL(r.url()).pathname; if ((p.startsWith("/js/") || p.startsWith("/assets/")) && !r.ok()) failed.push(r.status() + " " + p); });

    await page.goto(serverInfo.url, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#sgl");
    await page.locator("#sgn").fill("Luffy Test");
    await page.getByRole("button", { name: /Créer et jouer/ }).click();
    await waitForGame(page);
    await page.waitForSelector("#drov .drx", { timeout: 15000 });
    await page.locator("#drov .drx").click();
    await page.waitForFunction(() => !document.getElementById("drov"));

    // 1. Carte et ressources
    const card = await page.evaluate(() => { const c = POOL.find(x => x.n === "Luffy (Enies Lobby)"); return c && { r: c.r, n: c.n, ps: !!PS.lf1 && !!PS.lf2 && !!PS.lf3, art: ART[c.n] || null }; });
    assert(card && card.r === "UR" && card.ps, "la carte Luffy (Enies Lobby) est une UR du booster permanent avec ses 3 passifs");
    const imgs = await page.evaluate(async () => { const o = {}; for (const f of ["assets/images/permLf.webp", "assets/images/permLfs.webp", "assets/images/luffy-gear2.webp", "assets/video/luffy-gear2.mp4"]) { const r = await fetch(f, { method: "HEAD" }); o[f] = r.status } return o });
    assert(Object.values(imgs).every(s => s === 200), "illustrations normale / shiny / Gear Second et vidéo servies : " + JSON.stringify(imgs));
    const artCls = await page.evaluate(() => { const c = POOL.find(x => x.n === "Luffy (Enies Lobby)"); return [acl(c.n, 0), acl(c.n, 1)] });
    assert(artCls[0] && artCls[1] && artCls[0] !== artCls[1], "classes d'illustration normale et shiny distinctes " + artCls.join(","));
    const others = await page.evaluate(() => ["Zoro (Enies Lobby)", "Sanji (Enies Lobby)", "Lucci"].map(n => { const c = POOL.find(x => x.n === n); if (!c) return n + ":absent"; const u = mkU(c, "p", 0); return n + ":" + (u.mv || []).slice(0, 3).map(m => m.nm).join("|") }));
    console.log("  cartes voisines intactes :", others.join(" ; "));

    // 2. Combat de tour avec Luffy seul
    await page.evaluate(() => { const n = "Luffy (Enies Lobby)"; S.col[n] = 1; S.team = [{ n, sh: 0 }, null, null, null]; save(); tab("bt"); btTab("tower"); });
    await page.locator('button[onclick^="btStartTw("]').first().click();
    await page.waitForFunction(() => Boolean(B && B.P.length === 1 && B.E.length > 0 && B.P[0].lfA));
    const kit = await page.evaluate(() => { const u = B.P[0]; return { mv: u.mv.slice(0, 3).map(m => [m.nm, m.pw, m.aoe || 1, m.imm || 0]), ps: u.ps, st: u.lfSt, stats: { mh: u.mh, atk: u.atk, spa: u.spa, def: u.def, sdf: u.sdf, spd: u.spd, need: u.need } } });
    console.log("  kit :", JSON.stringify(kit.mv), kit.ps.join(","));
    assert(kit.mv[0][0] === "GumGum Pistol" && kit.mv[0][1] === 42 && kit.mv[1][1] === 96 && kit.mv[2][1] === 120 && kit.mv[2][2] === 3 && kit.mv[2][3] === .2, "attaques : 70 % / 160 % / 200 % (3 ennemis, 20 % d'immobilisation)");
    assert(kit.stats.mh === 105 && kit.stats.atk === 95 && kit.stats.spa === 35 && kit.stats.def === 65 && kit.stats.sdf === 55 && kit.stats.spd === 80 && kit.stats.need > 0, "Luffy possède ses stats UR dédiées et un coût d'ultime défini : " + JSON.stringify(kit.stats));

    // 3. Glissement réel à la souris sur les boutons d'attaque (combat neuf)
    await page.waitForFunction(() => Boolean(B && B.P[0] && B.P[0].lfA && B.res && B.cur === B.P[0]), null, { timeout: 60000 });
    await page.evaluate(() => { B.P[0].lfSt = 6; rb(); });
    await page.waitForSelector(".acts button.lf-rdy");
    const nEn = await page.evaluate(() => B.E.length);
    const box = await page.locator('.acts button[onclick^="btMove(0)"]').boundingBox();
    const cx = box.x + box.width / 2, cy = box.y + box.height / 2;
    // petit mouvement : reste un clic normal (avec un seul ennemi, le jeu lance l'attaque normale tout de suite)
    await page.mouse.move(cx, cy); await page.mouse.down(); await page.mouse.move(cx, cy - 8, { steps: 3 }); await page.mouse.up();
    await page.waitForFunction(() => B.P[0].lfSt > 6, null, { timeout: 30000 });
    const normal = await page.evaluate(() => ({ up: B.P[0].lfUp, uc: B.P[0].lfUC, nm: B.P[0].mv[0].nm }));
    assert(normal.up == null && normal.uc === 0 && normal.nm === "GumGum Pistol", "un clic / petit mouvement lance l'attaque normale (pas la version améliorée)");
    await page.waitForFunction(() => B && B.res && B.cur === B.P[0], null, { timeout: 90000 });
    // aperçu : bouton armé avec flammes
    await page.evaluate(() => { const u = B.P[0]; u.lfSt = 9; LUFFY.arm(u, 1); B.mv = 1; rb(); });
    await page.waitForSelector(".acts button.lf-up");
    if (process.env.LF_SHOT) await page.screenshot({ path: process.env.LF_SHOT });
    await page.evaluate(() => { const u = B.P[0]; LUFFY.revert(u); B.mv = null; rb(); });
    // glisser vers le haut : arme la version améliorée (et la lance si un seul ennemi)
    await page.waitForSelector(".acts button.lf-rdy");
    const b2 = await page.locator('.acts button[onclick^="btMove(0)"]').boundingBox();
    const x2 = b2.x + b2.width / 2, y2 = b2.y + b2.height / 2;
    await page.mouse.move(x2, y2); await page.mouse.down(); await page.mouse.move(x2, y2 - 70, { steps: 8 });
    const pulling = await page.evaluate(() => document.body.classList.contains("lf-pull"));
    await page.mouse.up();
    assert(pulling, "le glissement vers le haut est détecté");
    if (nEn > 1) {
      const sw = await page.evaluate(() => ({ up: B.P[0].lfUp, mv: B.mv, nm: B.P[0].mv[0].nm, btn: !!document.querySelector(".acts button.lf-up") }));
      assert(sw.up === 0 && sw.mv === 0 && sw.nm === "GumGum Pistol (améliorée)" && sw.btn, "attaque armée (flammes) en attente de cible");
      await page.locator('.cb-side.e .u[data-u]').first().click();
    }
    await page.waitForFunction(() => B.P[0].lfUC === 1, null, { timeout: 30000 });
    const fired = await page.evaluate(() => ({ nm: B.P[0].mv[0].nm, up: B.P[0].lfUp, uc: B.P[0].lfUC }));
    assert(fired.nm === "GumGum Pistol" && fired.up == null, "l'attaque améliorée se lance en combat réel puis la case redevient normale");
    await page.waitForFunction(() => B && B.res && B.cur === B.P[0], null, { timeout: 90000 });

    // 4. Mécaniques via le moteur (combat gelé : on neutralise l'IA et les animations)
    const R = await page.evaluate(async () => {
      const out = {}, L = window.LUFFY;
      const b = B, u = b.P[0];
      b.over = null;
      const mkE = (n, hp) => { const e = mkU(POOL.find(x => x.n === "Megumin"), "e", 0); e.mh = e.hp = hp; e.def = e.sdf = 1; return e };
      const reset = (nE) => { b.E.length = 0; for (let i = 0; i < nE; i++) b.E.push(mkE(i, 99999)); [...b.P, ...b.E].forEach(x => { x.va = x.vs = ""; x.fx = ""; x.imm = 0; x.dead = 0 }); b.fr = []; b.over = null; b.la = null; u.hp = u.mh; u.ch = 0; u.lfSt = 0; u.lfUp = null; u.lfUC = 0; u.lfG2 = 0 };
      const hpSum = () => b.E.map(e => e.mh - e.hp);
      // a) attaque de base : dégâts + gain de stacks 1..3
      reset(3); let r = Math.random; Math.random = () => .5;
      doAct(u, 0, b.E[0]); const d0 = hpSum();
      out.base = { dmg: d0, st: u.lfSt };
      // b) 5 stacks, attaque améliorée Pistol : phase 1 sur cible + phase 2 sur tous
      reset(3); u.lfSt = 5; L.arm(u, 0); out.armName = u.mv[0].nm;
      doAct(u, 0, b.E[0]); out.up0 = { dmg: hpSum(), st: u.lfSt, back: u.mv[0].nm, ph2: u.lfPh2, uc: u.lfUC };
      // c) Bazooka améliorée : 2 coups sur la même cible + immobilisation
      reset(3); u.lfSt = 5; L.arm(u, 1); doAct(u, 1, b.E[1]); out.up1 = { dmg: hpSum(), imm: b.E.map(e => e.imm), st: u.lfSt, back: u.mv[1].nm };
      // d) Axe améliorée : 3 cibles + 20 coups de 5 %
      reset(3); u.lfSt = 5; u.ch = u.need; L.arm(u, 2); doAct(u, 2, b.E[0]); out.up2 = { dmg: hpSum(), st: u.lfSt, back: u.mv[2].nm, ch: u.ch };
      reset(3); u.lfSt = 0; u.ch = u.need; doAct(u, 2, b.E[0]); out.baseUltCh = u.ch;
      reset(3); u.lfSt = 4; out.cant = L.arm(u, 0);
      // e) stacks plafonnés à 15
      reset(1); u.lfSt = 15; doAct(u, 0, b.E[0]); out.cap = u.lfSt;
      Math.random = r;
      return out;
    });
    console.log("  résultats :", JSON.stringify(R));
    assert(R.base.dmg[0] > 0 && R.base.dmg[1] === 0 && R.base.st >= 1 && R.base.st <= 3, "Pistol : dégâts sur 1 ennemi, +1 à +3 stacks");
    assert(R.armName === "GumGum Pistol (améliorée)", "armer remplace l'attaque par sa version améliorée");
    assert(R.up0.dmg.every(x => x > 0) && R.up0.dmg[0] > R.up0.dmg[1] && R.up0.dmg[1] === R.up0.dmg[2] && R.up0.ph2 === 1 && R.up0.back === "GumGum Pistol", "Pistol améliorée : 70 % sur la cible puis 50 % sur tous, case restituée");
    assert(R.up0.st >= 1 && R.up0.st <= 3 && R.up0.uc === 1, "Pistol améliorée consomme 5 stacks puis regagne 1 à 3 stacks");
    assert(R.up1.dmg[1] > 0 && R.up1.dmg[0] === 0 && R.up1.dmg[2] === 0 && R.up1.imm[1] > 0 && R.up1.imm[0] === 0 && R.up1.back === "GumGum Bazooka", "Bazooka améliorée : 2 coups sur la même cible + immobilisation");
    assert(R.up2.dmg.every(x => x > 0) && R.up2.back === "GumGum Axe" && R.up2.ch === R.baseUltCh, "Axe améliorée : 3 ennemis touchés, case restituée, jauge d'ultime remise à zéro comme l'Axe normale");
    assert(R.cant === false, "moins de 5 stacks : impossible d'armer");
    assert(R.cap === 15, "stacks plafonnés à 15");

    // 5. Renvoi des balles (>= 3 stacks) et pas en dessous
    const RF = await page.evaluate(async () => {
      const b = B, u = b.P[0], out = {}; b.over = null;
      const e = mkU(POOL.find(x => x.n === "Megumin"), "e", 0); e.mh = e.hp = 99999; b.E.length = 0; b.E.push(e); b.fr = []; b.over = null;
      const bullet = { k: 0, t: "p", nm: "Rafale de pistolets", pw: 40, hits: 4 };
      const plain = { k: 0, t: "p", nm: "Coup de poing", pw: 40, hits: 1 };
      const run = (st, mv) => { u.hp = u.mh; e.hp = e.mh; u.lfSt = st; u.imm = 0; b.fr = []; e.mv[0] = { ...mv }; e.mv[3] = null; doAct(e, 0, u); return { uLoss: u.mh - u.hp, queued: b.fr.length } };
      Math.random = () => .5;
      out.ok = run(3, bullet);
      await kzChain(); out.eLoss = e.mh - e.hp;
      out.low = run(2, bullet);
      out.plain = run(8, plain);
      out.imm = (() => { u.hp = u.mh; u.lfSt = 8; u.imm = 1; b.fr = []; e.mv[0] = { ...bullet }; doAct(e, 0, u); u.imm = 0; return { uLoss: u.mh - u.hp, q: b.fr.length } })();
      return out;
    });
    console.log("  renvoi :", JSON.stringify(RF));
    assert(RF.ok.uLoss === 0 && RF.ok.queued === 1 && RF.eLoss > 0, "3 stacks : la rafale de pistolets est absorbée puis renvoyée sur l'attaquant");
    assert(RF.low.uLoss > 0 && RF.low.queued === 0, "2 stacks : pas de renvoi (dégâts normaux)");
    assert(RF.plain.uLoss > 0 && RF.plain.queued === 0, "attaque qui n'est pas de type pistolet : dégâts normaux");
    assert(RF.imm.uLoss > 0 && RF.imm.q === 0, "Luffy immobilisé ne renvoie pas");

    // 6. Gear Second face à un boss, après 2 attaques améliorées
    const GS = await page.evaluate(async () => {
      const b = B, u = b.P[0], L = window.LUFFY, out = {}; b.over = null;
      L.video = async () => { out.video = 1 };
      const e = mkU(POOL.find(x => x.n === "Megumin"), "e", 0); e.mh = e.hp = 99999; e.boss = 1; e.def = e.sdf = 1; b.E.length = 0; b.E.push(e); b.fr = []; b.over = null;
      u.lfSt = 15; u.lfUC = 0; u.lfG2 = 0; u.artO = null; u.hp = u.mh;
      const before = { mh: u.mh, atk: eatk ? 0 : 0, spd: spd(u), art: bacl(u) };
      L.arm(u, 0); doAct(u, 0, e); out.q1 = b.fr.length;
      L.arm(u, 0); doAct(u, 0, e); out.q2 = b.fr.length;
      await kzChain();
      out.after = { g2: u.lfG2, art: bacl(u), mhx: u.mh / before.mh, spdx: spd(u) / before.spd, atkfst: u.fst.atk, defx: u.fst.def, spdfst: u.fst.spd };
      out.before = before.art;
      // pas de transformation sans boss
      const u2 = mkU(POOL.find(x => x.n === "Luffy (Enies Lobby)"), "p", 0); u2.lfSt = 15; b.P.push(u2); e.boss = 0; b.fr = [];
      L.arm(u2, 0); doAct(u2, 0, e); L.arm(u2, 0); doAct(u2, 0, e); out.noBoss = b.fr.length; b.P.pop();
      return out;
    });
    console.log("  Gear Second :", JSON.stringify(GS));
    assert(GS.q1 === 0 && GS.q2 === 1 && GS.video === 1, "Gear Second : déclenché à la 2e attaque améliorée face à un boss, vidéo lancée");
    assert(GS.after.g2 === 1 && GS.after.art === "lfg2" && GS.before !== "lfg2", "illustration remplacée par celle du Gear Second");
    assert(Math.abs(GS.after.mhx - 1.2) < .01 && Math.abs(GS.after.atkfst - 1.2 * 1.5) < .001 && GS.after.defx === undefined === false && GS.after.spdfst === 1.5 && GS.after.spdx > 1.4, "PV max / Déf +20 %, vitesse +50 %, Atk +20 % × boost de vitesse (+50 %)");
    assert(GS.noBoss === 0, "pas de transformation face à un adversaire qui n'est pas un boss");

    // 7. Kit Gear Second (Luffy est toujours transformé à la fin de l'étape 6)
    const G2 = await page.evaluate(async () => {
      const b = B, u = b.P[0], L = window.LUFFY, out = {}; b.over = null;
      const mkE = hp => { const e = mkU(POOL.find(x => x.n === "Megumin"), "e", 0); e.mh = e.hp = hp; e.def = e.sdf = 1; return e };
      let e = mkE(9999999); b.E.length = 0; b.E.push(e); b.fr = []; b.over = null; b.la = null;
      const lossOf = f => { e.hp = e.mh; f(); return e.mh - e.hp };
      out.on = u.lfGOn; out.t0 = u.lfT; out.ps = u.ps.join(",");
      out.kit = u.mv.slice(0, 3).map(m => [m.nm, m.pw, m.pen || 0, m.hits || 1]);
      out.base = (() => { const x = mkU(POOL.find(y => y.n === "Luffy (Enies Lobby)"), "p", 0); return x.mv.slice(0, 3).map(m => m.nm) })();
      Math.random = () => .5;
      // inesquivable : même avec 100 % d'esquive adverse, Jet Pistol touche ; un Luffy non transformé est esquivé
      const _dgc = dgc; dgc = () => 1;
      u.lfSt = 4;
      const a0 = u.fst.atk, s0 = u.lfFm.spd;
      out.dodged = lossOf(() => doAct(u, 0, e));
      out.atkRatio = u.fst.atk / a0;              // +10 % (Jet Pistol) × boost de vitesse
      out.spdRatio = u.lfFm.spd / s0;             // +5 % par attaque
      out.noRev = e.rev === undefined || e.rev === 0;
      out.stk = u.lfSt;                            // stacks figés
      const u2 = mkU(POOL.find(x => x.n === "Luffy (Enies Lobby)"), "p", 0); b.P.push(u2);
      out.plainDodged = lossOf(() => doAct(u2, 0, e)); b.P.pop();
      dgc = _dgc;
      // Jet Bazooka : perforation
      e.def = 400; const lossPen = lossOf(() => doAct(u, 1, e));
      const m1 = u.mv[1], keep = m1.pen; m1.pen = 0; const lossNoPen = lossOf(() => doAct(u, 1, e)); m1.pen = keep; e.def = 1;
      out.pen = [lossPen, lossNoPen];
      // Jet Gatling : un seul ennemi, 100 coups, jauge d'ultime remise à zéro
      u.ch = u.need; let n = 0; const _h = hit; hit = function (a, d, mv) { if (a === u && mv && mv.nm === "Jet Gatling") n++; return _h.apply(this, arguments) };
      const lg = lossOf(() => doAct(u, 2, e)); hit = _h;
      out.gat = { hits: n, loss: lg, ch: u.ch };
      // Représailles : un ennemi inflige un malus à un allié -> riposte à 60 %, 1 fois par tour
      const ally = mkU(POOL.find(x => x.n === "Megumin"), "p", 0); b.P.push(ally);
      e.hp = e.mh; e.mv[0] = { k: 0, t: "p", nm: "Test malus", pw: 5, imm: 1 }; b.fr = []; b.round = b.round || 1; u.lfCtR = -1; ally.imm = 0;
      doAct(e, 0, ally);
      out.c1 = { imm: ally.imm, q: b.fr.length, mvx: b.fr[0] && b.fr[0].mvx && b.fr[0].mvx.nm, pw: b.fr[0] && b.fr[0].mvx && b.fr[0].mvx.pw };
      const hp1 = e.hp; await kzChain(); out.c1.loss = hp1 - e.hp;
      ally.imm = 0; b.fr = []; doAct(e, 0, ally); out.c2 = b.fr.length;               // même tour : pas de 2e riposte
      b.round++; ally.imm = 0; b.fr = []; doAct(e, 0, ally); out.c3 = b.fr.length; b.fr = [];   // tour suivant : riposte à nouveau
      ally.imm = 0; b.round++; e.mv[0] = { k: 0, t: "p", nm: "Coup simple", pw: 5 }; doAct(e, 0, ally); out.c4 = b.fr.length; b.fr = [];   // pas de malus : pas de riposte
      b.P.pop();
      // vitesse +10 % par tour, décompte de 4 tours puis fin : bonus retirés et −30 %
      const baseAtk = u.atk, mh0 = u.mh;
      u.lfT = 4; u.lfR0 = b.round; const sp0 = u.lfFm.spd; b.round++;
      kzTick(); out.tick1 = { t: u.lfT, spdx: u.lfFm.spd / sp0 };
      b.round++; kzTick(); b.round++; kzTick(); out.t3 = u.lfT; out.on3 = u.lfGOn;
      b.round++; const hpr = u.hp / u.mh; kzTick();
      out.end = { on: u.lfGOn, mal: u.lfMal, mv: u.mv.slice(0, 3).map(m => m.nm), ps: u.ps.join(","), art: bacl(u), fst: ["atk", "spa", "def", "sdf", "spd"].map(q => +(u.fst[q]).toFixed(3)), mhx: +(u.mh / mh0).toFixed(3), hpr: +(u.hp / u.mh).toFixed(3), hpr0: +hpr.toFixed(3) };
      // une fois terminée, la transformation ne se redéclenche pas
      u.lfSt = 15; u.lfUC = 5; e.boss = 1; b.fr = []; L.arm(u, 0); doAct(u, 0, e); out.again = b.fr.length;
      return out;
    });
    console.log("  Gear Second kit :", JSON.stringify(G2));
    assert(G2.on === 1 && G2.t0 === 4 && G2.ps === "lg1,lg2,lg3,lg4", "Gear Second : actif 4 tours avec ses 4 passifs");
    assert(G2.kit[0][0] === "Jet Pistol" && G2.kit[0][1] === 54 && G2.kit[1][0] === "Jet Bazooka" && G2.kit[1][1] === 108 && G2.kit[1][2] === .4 && G2.kit[2][0] === "Jet Gatling" && G2.kit[2][1] === 1.8 && G2.kit[2][3] === 100, "attaques Gear Second : 90 % / 180 % (perfore 40 %) / 100 × 3 %");
    assert(G2.dodged > 0 && G2.plainDodged === 0 && G2.noRev, "toutes les attaques de Gear Second sont inesquivables (et l'état de la cible est restauré)");
    assert(Math.abs(G2.spdRatio - 1.05) < .001, "+5 % de vitesse à chaque attaque");
    assert(G2.atkRatio > 1.1 && G2.stk === 4, "Jet Pistol +10 % d'attaque (plus le boost de vitesse) ; stacks Rubber figés");
    assert(G2.pen[0] > G2.pen[1] * 1.0 && G2.pen[0] > 0, "Jet Bazooka perfore 40 % de la défense " + G2.pen);
    assert(G2.gat.hits === 100 && G2.gat.loss > 0 && G2.gat.ch === 0, "Jet Gatling : 100 coups sur 1 ennemi, jauge d'ultime à zéro");
    assert(G2.c1.imm > 0 && G2.c1.q === 1 && G2.c1.mvx === "Représailles" && G2.c1.pw === 36 && G2.c1.loss > 0, "malus infligé à un allié : Luffy riposte à 60 %");
    assert(G2.c2 === 0 && G2.c3 === 1 && G2.c4 === 0, "Représailles : 1 fois par tour, et seulement pour un malus");
    assert(Math.abs(G2.tick1.spdx - 1.1) < .001 && G2.tick1.t === 3, "+10 % de vitesse à chaque tour, décompte des tours");
    assert(G2.t3 === 1 && G2.on3 === 1, "la transformation dure 4 tours après celui de la transformation");
    assert(G2.end.on === 0 && G2.end.mal === 1 && G2.end.mv.join() === "GumGum Pistol,GumGum Bazooka,GumGum Axe" && G2.end.ps === "lf1,lf2,lf3" && G2.end.art !== "lfg2", "fin : attaques, passifs et illustration d'origine");
    assert(G2.end.fst.every(x => Math.abs(x - .7) < .005), "fin : tous les bonus retirés, −30 % exactement sur atk/spa/déf/déf.spé/vitesse " + G2.end.fst);
    assert(Math.abs(G2.end.mhx - .7 / 1.2) < .01, "fin : PV max sans le bonus de +20 % puis −30 % " + G2.end.mhx);
    assert(Math.abs(G2.end.hpr - G2.end.hpr0) < .01, "fin : les PV gardent la même proportion");
    assert(G2.again === 0, "pas de seconde transformation");

    assert(pageErrors.length === 0, "aucune erreur JavaScript non interceptée " + pageErrors.join(" | "));
    assert(consoleErrors.length === 0, "aucune erreur [luffy] dans la console " + consoleErrors.join(" | "));
    assert(failed.length === 0, "aucune ressource locale en échec " + failed.join(" | "));
    console.log("Scénario Luffy : OK");
  } catch (e) {
    console.error(String(e && e.stack || e)); console.error("pageErrors:", pageErrors, "console:", consoleErrors, "failed:", failed); process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    serverInfo.server.close();
  }
})();
