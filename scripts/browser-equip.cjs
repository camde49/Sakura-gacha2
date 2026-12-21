/* Scénarios navigateur du système d'équipement : npm run test:equip — complète browser-regression.cjs, ne le remplace pas.
   Variables : EQ_SHOT=<dossier> pour enregistrer des captures (ordinateur + mobile). */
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

(async () => {
  const srv = await startServer();
  let browser; const pageErrors = [], eqErrors = [], failed = [];
  try {
    browser = await chromium.launch({ headless: true, executablePath: fs.existsSync("/usr/bin/google-chrome") && !process.env.PW_DEFAULT ? "/usr/bin/google-chrome" : undefined });
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 860 } });
    const page = await ctx.newPage(); page.setDefaultTimeout(30000);
    page.on("pageerror", e => pageErrors.push(e.message));
    page.on("console", m => { if (m.type() === "error" && /équipements/.test(m.text())) eqErrors.push(m.text()); });
    page.on("response", r => { const p = new URL(r.url()).pathname; if ((p.startsWith("/js/") || p.startsWith("/assets/")) && !r.ok()) failed.push(r.status() + " " + p); });

    /* Serveur de sauvegarde SIMULÉ (aucun accès réseau réel) : même protocole que js/accounts/cloud.js (auth + table player_saves). */
    const fake = { data: null, updated_at: null, pushes: 0 };
    await ctx.route("https://gbqrsuvshcpnmfenuovy.supabase.co/**", route => {
      const rq = route.request(), p = new URL(rq.url()).pathname, m = rq.method();
      const json = (o, s) => route.fulfill({ status: s || 200, contentType: "application/json", body: JSON.stringify(o) });
      if (p.startsWith("/auth/v1/")) return json({ access_token: "t", refresh_token: "r", expires_in: 3600, user: { id: "11111111-1111-1111-1111-111111111111", user_metadata: { pseudo: "Equip Test" } } });
      if (p.startsWith("/rest/v1/rpc/")) return json(false);
      if (p.startsWith("/rest/v1/player_saves")) {
        if (m === "GET") return json(fake.data ? [{ data: fake.data, updated_at: fake.updated_at }] : []);
        const b = JSON.parse(rq.postData() || "[]")[0]; if (b) { fake.data = b.data; fake.updated_at = b.updated_at; fake.pushes++; }
        return route.fulfill({ status: 201, body: "" });
      }
      return json({});
    });
    await page.goto(srv.url, { waitUntil: "domcontentloaded" });
    await page.waitForSelector("#sgl");
    await page.locator("#sgn").fill("Equip Test");
    await page.locator("#sgp1").fill("Equip123!");
    await page.getByRole("button", { name: /Créer un compte/ }).click();
    await waitForGame(page);
    await page.waitForSelector("#drov .drx", { timeout: 15000 }).then(() => page.locator("#drov .drx").click()).catch(() => {});

    // ---------- 1. Chargement, données, sets ----------
    const base = await page.evaluate(() => ({ eq: typeof EQ, eqd: typeof EQD, ui: typeof EQUI, sets: Object.keys(EQD.SETS), slots: EQD.SLOTS.map(s => s.id), boxes: EQD.boxes().length }));
    assert(base.eq === "object" && base.eqd === "object" && base.ui === "object", "modules équipement chargés (EQD, EQ, EQUI)");
    assert(base.sets.length === 8 && base.slots.length === 6 && base.boxes === 8, "8 sets, 6 emplacements, 8 boîtes de set");

    // ---------- 2. Génération : rareté, sous-stats, variété ----------
    const gen = await page.evaluate(() => {
      const out = { ok: true, msg: [] }; const seen = new Set(); const subs = { R: [], SR: [], SSR: [], UR: [] };
      for (let i = 0; i < 60; i++) {
        for (const r of EQD.RK) { const p = EQ.gen("berserk", r, "feather"); const j = JSON.stringify(p.s); if (r === "UR") seen.add(j); subs[r].push(p.s.length);
          if (!EQD.MAIN_OPT.feather.includes(p.m) || p.set !== "berserk" || p.slot !== "feather" || p.lv !== 0) { out.ok = false; out.msg.push("pièce invalide " + JSON.stringify(p)); }
          if (new Set(p.s.map(x => x[0])).size !== p.s.length || p.s.some(x => x[0] === p.m)) { out.ok = false; out.msg.push("sous-stat dupliquée"); } }
      }
      out.varied = seen.size; out.range = Object.fromEntries(Object.entries(subs).map(([k, v]) => [k, [Math.min(...v), Math.max(...v)]]));
      return out;
    });
    assert(gen.ok, "pièces générées valides (set/emplacement/stat principale/sous-stats distinctes) " + gen.msg.slice(0, 2).join(";"));
    assert(gen.varied > 20, "les sous-stats varient d'une pièce à l'autre (" + gen.varied + " combinaisons distinctes sur 60 UR)");
    assert(gen.range.R[0] === 2 && gen.range.R[1] === 2 && gen.range.SR[1] === 2 && gen.range.SSR[0] === 3 && gen.range.UR[0] === 3 && gen.range.UR[1] === 4, "sous-stats de départ par rareté " + JSON.stringify(gen.range));

    // ---------- 3. Équiper 6 emplacements, stats, pas de double application ----------
    const st = await page.evaluate(() => {
      const A = POOL[0].n, Bn = POOL[1].n; S.col[A] = 1; S.col[Bn] = 1; EQ.G().inv = {}; EQ.G().w = {};
      const ids = []; for (const s of EQD.SLOTS) { const p = EQ.gen("berserk", "UR", s.id); EQ.grant(p); ids.push(p.id); EQ.equip(A, p.id); }
      const c = POOL.find(x => x.n === A), plain = mkU(c, "p", 0), u = applyIt(mkU(c, "p", 0), ciOf(A)), u2 = applyIt(u, ciOf(A));
      const T = EQ.totals(A), idle = applyIt(mkU(POOL.find(x => x.n === Bn), "p", 0), ciOf(Bn)), idle0 = mkU(POOL.find(x => x.n === Bn), "p", 0);
      return { A, ids, sets: T.sets, n: T.n, atkBase: plain.atk, atkEq: u.atk, atkTwice: u2.atk, mhBase: plain.mh, mhEq: u.mh, eqs: u.eqs, noEq: JSON.stringify([idle.mh, idle.atk, idle.def, idle.spd, idle.eqs]) === JSON.stringify([idle0.mh, idle0.atk, idle0.def, idle0.spd, undefined]), pctAtk: T.pct.atk };
    });
    assert(st.n === 6 && st.sets.berserk === 6, "6 emplacements équipés, set Berserker à 6 pièces");
    assert(st.atkEq > st.atkBase && st.mhEq > st.mhBase, `statistiques appliquées (ATK ${st.atkBase}→${st.atkEq}, PV ${st.mhBase}→${st.mhEq})`);
    assert(st.atkTwice === st.atkEq, "pas de double application si applyIt est rappelé sur la même unité");
    assert(st.noEq, "un personnage sans équipement garde exactement ses stats d'origine");
    assert(st.eqs && st.eqs.berserk === 6 && st.pctAtk >= 12, "bonus 2 pièces +12 % ATK compté dans les statistiques (" + st.pctAtk.toFixed(1) + " % ATK cumulés)");

    // bonus 2 pièces seul / 4 pièces
    const sb = await page.evaluate(() => {
      const A = POOL[0].n; const w = EQ.worn(A); const slots = Object.keys(w); const ids = slots.map(s => w[s].id);
      EQ.unequipAll(A); const r = {};
      for (const n of [1, 2, 3, 4]) { for (let i = 0; i < n; i++) EQ.equip(A, ids[i]); const u = applyIt(mkU(POOL.find(x => x.n === A), "p", 0), ciOf(A)); r[n] = u.eqs ? u.eqs.berserk || 0 : 0; }
      return r;
    });
    assert(sb[1] === 0 && sb[2] === 2 && sb[3] === 3 && sb[4] === 4, "set actif à 2 pièces puis 4 pièces (unité : " + JSON.stringify(sb) + ")");

    // ---------- 4. Amélioration ----------
    const up = await page.evaluate(() => {
      const g = EQ.G(); g.m.shard = 100000; g.m.core = 100; const p = EQ.gen("arcane", "SSR", "goblet"); EQ.grant(p); const r = { vals: [], subs: [], costs: [] };
      const mats0 = EQ.mats(); let prev = EQ.mainVal(p); r.mono = true;
      for (let i = 0; i < 15; i++) { const before = EQ.mats(), c = EQ.costOf(p), k = EQ.coreOf(p); const x = EQ.upgrade(p.id); if (!x.ok) { r.err = x.msg; break; } const a = EQ.mats(); r.costs.push([before.shard - a.shard === c, before.core - a.core === k]); const v = EQ.mainVal(p); if (v < prev) r.mono = false; prev = v; r.subs.push(p.s.length + (x.sub ? (x.sub[2] ? "+" : "↑") : "")); }
      r.lv = p.lv; r.final = p.s.length; r.main0 = null; r.over = EQ.upgrade(p.id); r.paid = JSON.stringify(r.costs.flat().every(Boolean)); r.sealOk = EQ.fix() === 0;
      const p2 = EQ.gen("arcane", "R", "flower"); EQ.grant(p2); g.m.shard = 0; r.poor = !EQ.upgrade(p2.id).ok && p2.lv === 0;
      return r;
    });
    assert(up.lv === 15 && !up.err, "amélioration jusqu'au niveau 15 " + (up.err || ""));
    assert(up.paid === "true", "les coûts d'amélioration (Éclats / Noyaux) sont exactement débités à chaque niveau");
    assert(up.mono && !up.over.ok, "stat principale croissante ; niveau 15 = maximum");
    assert(up.final === 4 && up.subs.filter(x => x.includes("+")).length >= 1 && up.subs.filter(x => x.includes("↑")).length >= 1, "tous les 3 niveaux : nouvelle sous-stat si place libre, sinon amélioration (" + up.subs.join(" ") + ")");
    assert(up.sealOk && up.poor, "pièce améliorée toujours valide (sceau) ; amélioration refusée sans matériaux");

    // ---------- 5. Recyclage ----------
    const rc = await page.evaluate(() => {
      const A = POOL[0].n, g = EQ.G(); g.m.shard = 0; g.m.core = 0; const worn = Object.values(EQ.worn(A))[0];
      const refused = EQ.recycle(worn.id); const free = EQ.gen("fortress", "UR", "crown"); EQ.grant(free); const exp = EQ.recVal(free); const ok = EQ.recycle(free.id);
      const hi = EQ.gen("fortress", "UR", "crown"); EQ.grant(hi); g.m.shard = 99999; g.m.core = 99; for (let i = 0; i < 6; i++) EQ.upgrade(hi.id); const after = EQ.mats(); const rv = EQ.recVal(hi); const sh0 = after.shard; EQ.recycle(hi.id); const refundOk = EQ.mats().shard - sh0 === rv.sh && rv.sh > 220;
      const bulkIds = []; for (let i = 0; i < 5; i++) { const q = EQ.gen("celest", "R", "flower"); EQ.grant(q); bulkIds.push(q.id); }
      EQ.equip(POOL[1].n, bulkIds[0]); const bm = EQ.recycleMany(bulkIds);
      return { refused: !refused.ok, stillThere: !!g.inv[worn.id], ok: ok.ok && !g.inv[free.id], gain: ok.sh === exp.sh && exp.sh >= 220, refund: refundOk, bulk: bm.n === 4 && !!g.inv[bulkIds[0]] };
    });
    assert(rc.refused && rc.stillThere, "une pièce équipée ne peut pas être recyclée");
    assert(rc.ok && rc.gain, "recyclage d'une pièce libre : retirée de l'inventaire, Éclats rendus");
    assert(rc.refund, "recyclage d'une pièce améliorée : remboursement partiel des Éclats investis");
    assert(rc.bulk, "recyclage en masse : ignore la pièce équipée (4 sur 5)");

    // ---------- 6. Boîtes de set (médaillons existants) ----------
    const bx = await page.evaluate(() => {
      S.dj = S.dj || {}; S.dj.med = 200; const res = []; let sets = true, price = true;
      for (const id of Object.keys(EQD.SETS)) { const m0 = S.dj.med; const r = EQ.buyBox(id); if (!r.ok || r.p.set !== id) sets = false; if (m0 - S.dj.med !== EQD.CFG.boxPrice) price = false; res.push(r.p && r.p.r); S.dj.med = 200; }
      S.dj.med = EQD.CFG.boxPrice - 1; const poor = EQ.buyBox("void"); const n0 = EQ.pieces().length; S.dj.med = 100; const ms = EQ.mats().shard; EQ.buyMat("sh100");
      return { sets, price, poor: !poor.ok, rare: res, mat: EQ.mats().shard - ms === 100 && S.dj.med === 100 - EQD.CFG.shop[0].price };
    });
    assert(bx.sets && bx.price, "chaque boîte donne une pièce du set choisi et coûte " + "30 médaillons");
    assert(bx.poor && bx.mat, "achat refusé sans médaillons ; achat de matériaux débite les médaillons");

    // ---------- 7. Butin du donjon : en attente puis validé au palier, perdu sinon ----------
    const dj = await page.evaluate(() => {
      const n0 = EQ.pieces().length, m0 = EQ.mats(); const r = { pend: { d: 0, em: 0, med: 0 }, bank: { d: 0, em: 0, med: 0 } }; let drops = 0;
      for (let i = 0; i < 80; i++) { const x = EQ.dungeonPend(r, i % 10 == 9 ? "boss" : (i % 4 ? "combat" : "elite"), 1 + i % 20, false, 1); drops += x.np; }
      const during = EQ.pieces().length === n0 && EQ.mats().shard === m0.shard;
      const pend = EQ.pendingOf(r); const res = { first: { d: 1, em: 1, med: 1 } }; EQ.dungeonBank(r, 10, res);
      const lost = { pend: {}, bank: {} }; EQ.dungeonPend(lost, "boss", 5, false, 1); lost.eqp = null;
      return { during, drops, pend, got: EQ.pieces().length - n0, sh: EQ.mats().shard - m0.shard, matches: res.eqb && res.eqb.p.length === drops + 1 && res.eqb.sh === pend.sh, rarity: res.eqb.p.map(p => p.r).includes("SR") || res.eqb.p.length > 1, lostKept: EQ.pieces().length - n0 === drops + 1 };
    });
    assert(dj.during && dj.drops > 0, "pendant la partie : butin d'équipement en attente (inventaire inchangé), " + dj.drops + " pièces sur 80 salles simulées");
    assert(dj.matches && dj.sh === dj.pend.sh && dj.lostKept, "au palier : pièces et Éclats ajoutés à l'inventaire ; un butin non validé est perdu");

    // ---------- 8. Intégrité / anciennes sauvegardes / persistance ----------
    const sv = await page.evaluate(() => {
      const g = EQ.G(); const p = EQ.pieces()[0]; const lv0 = p.lv; p.lv = Math.min(15, p.lv + 5); const bad = EQ.fix(); const gone = !g.inv[p.id];
      const forged = { id: "e9999", set: "berserk", slot: "crown", r: "UR", lv: 15, m: "atk%", s: [["atk%", 40]], g: "x" }; g.inv.e9999 = forged; const bad2 = EQ.fix();
      const old = JSON.parse(JSON.stringify(S)); delete old.eg; const keepsRest = typeof old.d === "number" && typeof old.col === "object";
      const A = POOL[0].n; const w0 = JSON.stringify(EQ.worn(A)); save();
      const re = JSON.parse(localStorage.getItem(K)); const same = JSON.stringify(Object.keys(re.eg.inv).sort()) === JSON.stringify(Object.keys(g.inv).sort()) && JSON.stringify(re.eg.w[A]) === JSON.stringify(g.w[A]);
      const saveKB = Math.round(localStorage.getItem(K).length / 1024);
      const tmp = S.eg; S.eg = undefined; const mk = applyIt(mkU(POOL[0], "p", 0), ciOf(A)); const noCrash = mk.mh > 0; S.eg = tmp;
      return { bad, gone, bad2, forged: !g.inv.e9999, keepsRest, same, noCrash, saveKB, n: Object.keys(g.inv).length };
    });
    assert(sv.bad >= 1 && sv.gone && sv.bad2 >= 1 && sv.forged, "pièce modifiée à la main / pièce fabriquée : mises en quarantaine au chargement");
    assert(sv.same, "inventaire et association pièces↔personnages conservés dans la sauvegarde existante (S.eg) après relecture");
    assert(sv.noCrash, "ancienne sauvegarde sans S.eg : le jeu fonctionne (état créé à la demande) — taille de sauvegarde " + sv.saveKB + " Ko");

    // ---------- 8b. Sauvegarde serveur (SIMULÉE) : envoi, puis restauration après rechargement ----------
    const before = await page.evaluate(async () => { const A = POOL[0].n; save(); await SGCloud.flush(false); const g = EQ.G(); return { ids: Object.keys(g.inv).sort(), w: JSON.stringify(g.w), m: JSON.stringify(g.m), lv: Object.values(g.inv).map(p => p.id + ":" + p.lv + ":" + p.g).sort() }; });
    const sent = fake.data ? JSON.parse(fake.data) : null;
    assert(fake.pushes > 0 && sent && sent.eg && Object.keys(sent.eg.inv).length === before.ids.length, "la sauvegarde envoyée au serveur contient S.eg (" + before.ids.length + " pièces) — aucune sauvegarde parallèle");
    await page.evaluate(() => {   /* « autre appareil » : copie locale sans équipement, plus ancienne que le serveur */
      const k = Object.keys(localStorage).find(x => { try { return JSON.parse(localStorage.getItem(x)).eg } catch (e) { return false } });
      const o = JSON.parse(localStorage.getItem(k)); delete o.eg; localStorage.setItem(k, JSON.stringify(o));
      Object.keys(localStorage).filter(x => x.startsWith("sg-cloud-ts:")).forEach(x => localStorage.removeItem(x));
    });
    await page.reload({ waitUntil: "domcontentloaded" });
    await waitForGame(page);
    await page.waitForSelector("#drov .drx", { timeout: 15000 }).then(() => page.locator("#drov .drx").click()).catch(() => {});
    const after = await page.evaluate(() => { const g = EQ.G(); return { ids: Object.keys(g.inv).sort(), w: JSON.stringify(g.w), m: JSON.stringify(g.m), lv: Object.values(g.inv).map(p => p.id + ":" + p.lv + ":" + p.g).sort(), bad: EQ.fix() }; });
    assert(JSON.stringify(after.ids) === JSON.stringify(before.ids) && after.w === before.w && after.m === before.m && JSON.stringify(after.lv) === JSON.stringify(before.lv) && after.bad === 0,
      "après reconnexion : inventaire, niveaux, porteurs et matériaux restaurés depuis le serveur, sans pièce rejetée");

    // ---------- 9. Passifs en vrai combat (Tour) ----------
    await page.evaluate(() => { const A = POOL[0].n; S.team = [{ n: A, sh: 0 }, null, null, null]; EQ.unequipAll(A); save(); });
    // multiplicateurs de dégâts via hit() (Math.random figé : pas d'esquive ni de critique)
    const mult = await page.evaluate(async () => {
      const out = {}; const A = POOL[0].n; const sets = ["berserk", "predator", "arcane", "sovereign", "void", "emperor", "fortress", "celest"];
      const r0 = Math.random; Math.random = () => .999;
      const dmgOf = (a, d, mv) => { d.hp = d.mh = 100000; const b = d.hp; hit(a, d, mv); return b - d.hp; };
      const mkSide = id => { EQ.unequipAll(A); for (const s of EQD.SLOTS.slice(0, 4)) { const p = EQ.gen(id, "R", s.id); EQ.grant(p); EQ.equip(A, p.id); } const u = applyIt(mkU(POOL.find(x => x.n == A), "p", 0), ciOf(A)); return u; };
      for (const id of sets) {
        const u = mkSide(id); u.hp = u.mh = 1e5; const e = mkU(POOL[2], "e", 0); const mp = { k: 0, t: "p", pw: 100 }, ms = { k: 1, t: "s", pw: 100 }, mu = { k: 2, t: "p", pw: 100 };
        const plain = JSON.parse(JSON.stringify(u)); delete plain.eqs; delete plain.eqT; const test = (a, d, mv, mod) => { const x = JSON.parse(JSON.stringify(a)); const y = JSON.parse(JSON.stringify(a)); delete y.eqs; delete y.eqT; if (mod) mod(x, y); B.P = [x]; B.E = [d]; const w = dmgOf(x, d, mv), wo = dmgOf(y, d, mv); return w / wo; };
        B = B || { P: [], E: [], log: [] };
        if (id === "berserk") { out[id] = [test(u, e, mp, (x) => { x.hp = Math.round(x.mh * .4) }), test(u, e, mp, (x) => { x.hp = x.mh }), test(u, e, mp, x => { x.eqT = { bz: 2 }; x.hp = x.mh })]; }
        if (id === "predator") out[id] = [(() => { const d1 = JSON.parse(JSON.stringify(e)); const x = JSON.parse(JSON.stringify(u)), y = JSON.parse(JSON.stringify(u)); delete y.eqs; B.P = [x]; B.E = [d1]; d1.mh = 1e5; d1.hp = 4e4; const w = (hit(x, d1, mp), 4e4 - d1.hp); d1.hp = 4e4; hit(y, d1, mp); return w / (4e4 - d1.hp); })()];
        if (id === "arcane") out[id] = [test(u, e, ms), test(u, e, mp), test(u, e, ms, x => { x.eqT = { arc: 1 } })];
        if (id === "sovereign") out[id] = [test(u, e, mu), test(u, e, mp), test(u, e, mp, x => { x.eqT = { sov: 2 } })];
        if (id === "void") out[id] = [test(u, e, mp, x => { x.eqH = 1 }), test(u, e, mp), test(u, e, mp, x => { x.eqT = { vp: 1 } })];
        if (id === "emperor") out[id] = [test(u, e, mp, x => { x.eqT = { em: 5 } }), test(u, e, mp, x => { x.eqT = { em: 2 } }), test(u, e, mp)];
        if (id === "fortress") out[id] = [(() => { const d = JSON.parse(JSON.stringify(u)); d.side = "p"; d.eqT = { fo: 3 }; d.hp = d.mh = 1e5; const a = mkU(POOL[2], "e", 0); const x = (B.P = [d], B.E = [a], dmgOf(a, d, mp)); d.eqT = {}; const y = dmgOf(a, d, mp); return x / y })()];
        if (id === "celest") out[id] = [(() => { const d = JSON.parse(JSON.stringify(u)); d.eqT = { ce: 2 }; d.hp = d.mh = 1e5; const a = mkU(POOL[2], "e", 0); B.P = [d]; B.E = [a]; const x = dmgOf(a, d, mp); d.eqT = {}; const y = dmgOf(a, d, mp); return x / y })()];
      }
      Math.random = r0; B = null; return out;
    }).catch(e => ({ err: String(e) }));
    console.log("  rapports de dégâts mesurés :", JSON.stringify(mult, (k, v) => typeof v === "number" ? Math.round(v * 1000) / 1000 : v));
    const near = (v, t) => Math.abs(v - t) < .03 * t + .01;
    if (mult.err) assert(false, "mesure des multiplicateurs : " + mult.err);
    else {
      assert(near(mult.berserk[0], 1.2) && near(mult.berserk[1], 1) && near(mult.berserk[2], 1.15), "Berserker : +20 % sous 50 % PV, rien au-dessus, passif +15 % actif");
      assert(near(mult.predator[0], 1.15), "Prédateur : +15 % contre un ennemi sous 50 % PV");
      assert(near(mult.arcane[0], 1.2) && near(mult.arcane[1], 1) && near(mult.arcane[2], 1.2 * 1.25), "Arcaniste : +20 % attaques spéciales uniquement ; passif +25 % supplémentaire");
      assert(near(mult.sovereign[0], 1.2) && near(mult.sovereign[1], 1) && near(mult.sovereign[2], 1.15), "Souverain : +20 % ultimes uniquement ; passif +15 %");
      assert(near(mult.void[0], 1.15) && near(mult.void[1], 1) && near(mult.void[2], 1.25), "Néant : +15 % ATK après dégâts subis ; riposte armée +25 %");
      assert(near(mult.emperor[0], 1.2) && near(mult.emperor[1], 1.08) && near(mult.emperor[2], 1), "Empereur : +4 % par cumul, plafonné à 5 (+20 %)");
      assert(near(mult.fortress[0], .8) && near(mult.celest[0], .92), "Forteresse −20 % de dégâts reçus ; Céleste −8 % de dégâts reçus");
    }

    // passifs à déclenchement par état : vrai combat de tour, actions réelles
    await page.evaluate(() => { const A = POOL[0].n; EQ.unequipAll(A); for (const id of ["berserk"]) for (const s of EQD.SLOTS.slice(0, 4)) { const p = EQ.gen(id, "UR", s.id); EQ.grant(p); EQ.equip(A, p.id); } S.team = [{ n: A, sh: 0 }, null, null, null]; save(); tab("bt"); btTab("tower"); });
    await page.locator('button[onclick^="btStartTw("]').first().click();
    await page.waitForFunction(() => Boolean(B && B.P[0] && B.P[0].eqs && B.res && B.cur === B.P[0]), null, { timeout: 90000 });
    const live0 = await page.evaluate(() => { const u = B.P[0]; u.hp = Math.max(1, Math.round(u.mh * .25)); return { hp: u.hp, mh: u.mh, eqs: u.eqs, eqT: u.eqT }; });
    await page.locator('.acts button[onclick^="btMove(0)"]').click();
    await page.waitForFunction(() => B.P[0].eqT && (B.P[0].eqT.bzU === 1), null, { timeout: 60000 }).catch(() => {});
    const live1 = await page.evaluate(() => ({ bzU: B.P[0].eqT && B.P[0].eqT.bzU, bz: B.P[0].eqT && B.P[0].eqT.bz, hp: B.P[0].hp, h: B.P[0].eqH }));
    assert(live1.bzU === 1 && live1.bz > 0, "Berserker (combat réel) : le passif se déclenche quand le personnage passe sous 30 % de PV " + JSON.stringify(live1));
    await page.waitForFunction(() => B && B.res && B.cur === B.P[0], null, { timeout: 90000 }).catch(() => {});
    const live2 = await page.evaluate(() => ({ em: B.P[0].eqT && B.P[0].eqT.em, bzU: B.P[0].eqT && B.P[0].eqT.bzU }));
    assert(live2.bzU === 1, "le passif à usage unique ne se redéclenche pas (pas de boucle) " + JSON.stringify(live2));
    // retour au menu : un nouveau combat repart sans bonus résiduel
    await page.evaluate(() => { B = null; });
    const fresh = await page.evaluate(() => { const u = applyIt(mkU(POOL[0], "p", 0), ciOf(POOL[0].n)); return { eqT: JSON.stringify(u.eqT), bz: u.eqT && u.eqT.bz, h: u.eqH }; });
    assert(!fresh.bz && !fresh.h, "les bonus temporaires disparaissent avec le combat (nouvelle unité : état vierge)");

    // ---------- 10. Interface : menu de carte, menu Équipement, boutique du donjon ----------
    const shot = async (name) => { if (process.env.EQ_SHOT) { fs.mkdirSync(process.env.EQ_SHOT, { recursive: true }); await page.screenshot({ path: path.join(process.env.EQ_SHOT, name) }); } };
    await page.evaluate(() => { EQ.G().m.shard = 5000; EQ.G().m.core = 12; EQ.unequipAll(POOL[0].n); });
    await page.evaluate(() => { const A = POOL[0].n; const sets = ["berserk", "predator", "arcane", "fortress", "celest", "sovereign", "void", "emperor"]; EQD.SLOTS.forEach((s, i) => { const p = EQ.gen(sets[i % 8], ["R", "SR", "SSR", "UR", "UR", "SSR"][i], s.id); EQ.grant(p); if (i < 5) EQ.equip(A, p.id); }); for (let i = 0; i < 16; i++) EQ.grant(EQ.gen(sets[i % 8], ["R", "SR", "SSR", "UR"][i % 4])); });
    await page.evaluate(() => { SEL = POOL[0]; md(); });
    await page.waitForSelector("#md .eq-sec");
    assert(await page.locator("#md .eq-sec .eqk .eqc").count() === 6 && await page.locator("#md .eq-sec svg").count() === 6, "menu de carte : section Équipement avec 6 emplacements dessinés (SVG)");
    await page.locator("#md .eq-sec button.cm-btn").click();
    await page.waitForSelector("#eqm .eqm-win");
    const ui = await page.evaluate(() => ({ slots: document.querySelectorAll("#eqm .eqm-col .eqc").length, emp: document.querySelectorAll("#eqm .eqm-col .eqc.emp").length, art: !!document.querySelector("#eqm .eqm-art .ca"), artCls: document.querySelector("#eqm .eqm-art .ca").className, inv: document.querySelectorAll("#eqm .eqm-grid .eqc").length, rows: document.querySelectorAll("#eqm .eqm-st tr").length, emoji: /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u.test(document.querySelector("#eqm .eqm-top").textContent) }));
    assert(ui.slots === 6 && ui.emp === 1 && ui.art && /\bca\b/.test(ui.artCls), "menu Équipement : illustration originale de la carte + 6 emplacements (1 vide, 5 équipés)");
    assert(ui.inv >= 16 && ui.rows === 7, "inventaire affiché (" + ui.inv + " pièces) et tableau des 6 statistiques");
    assert(!ui.emoji, "aucun emoji dans la zone des emplacements, sets et statistiques");
    await shot("equip-desktop.png");
    // interactions réelles
    await page.locator("#eqm .eqm-grid .eqc").nth(6).click();
    assert(await page.locator("#eqm .eqm-det").count() === 1, "sélection d'une pièce : fiche détaillée");
    const txt = await page.locator("#eqm").innerText();
    assert(/Améliorer/.test(txt) && /Recycler/.test(txt) && /Équiper|Retirer/.test(txt), "actions disponibles : équiper / améliorer / recycler");
    await page.getByRole("button", { name: /^Tout retirer/ }).click();
    assert(await page.locator("#eqm .eqm-col .eqc.emp").count() === 6, "« Tout retirer » vide les 6 emplacements");
    await page.locator("#eqm .eqm-grid .eqc").first().click();
    await page.getByRole("button", { name: /^Équiper/ }).click();
    assert(await page.locator("#eqm .eqm-col .eqc:not(.emp)").count() === 1, "équiper une pièce depuis l'inventaire");
    const comp = await page.evaluate(() => { const g = EQ.pieces(); const A = POOL[0].n; const cur = Object.values(EQ.worn(A))[0]; const other = g.find(p => p.slot === cur.slot && p.id !== cur.id) || null; return { cur: cur.id, other: other && other.id }; });
    if (comp.other) { await page.evaluate(id => EQUI.act("sel", id), comp.other); assert(await page.locator("#eqm .eqm-cmp").count() === 1, "comparaison de deux équipements du même emplacement"); }
    else console.log("  (pas de seconde pièce du même emplacement pour tester la comparaison)");
    const cfm = await page.evaluate(() => { const A = POOL[0].n; const w = Object.values(EQ.worn(A))[0]; EQUI.act("sel", w.id); EQUI.act("rec", w.id); const first = !!EQ.G().inv[w.id]; EQUI.act("rec", w.id); return first; });
    assert(cfm, "recyclage d'une pièce équipée via l'interface : refusé (bouton désactivé)");
    await page.locator("#eqm .eqm-x").click();
    assert(await page.locator("#eqm").count() === 0 && await page.locator("#md .eq-sec").count() === 1, "fermeture : retour au menu de la carte");
    await page.evaluate(() => cm2());

    // mobile
    await page.setViewportSize({ width: 390, height: 844 });
    await page.evaluate(() => { SEL = POOL[0]; md(); EQUI.open(); });
    await page.waitForSelector("#eqm .eqm-win");
    const mob = await page.evaluate(() => { const w = document.querySelector("#eqm .eqm-win"); return { overflowX: w.scrollWidth > w.clientWidth + 2, cols: getComputedStyle(document.querySelector("#eqm .eqm-top")).gridTemplateColumns.split(" ").length, slot: document.querySelector("#eqm .eqm-col .eqc").getBoundingClientRect().width }; });
    assert(!mob.overflowX && mob.cols === 1 && mob.slot >= 56, "mobile : pas de débordement horizontal, mise en colonne, emplacements tactiles (" + Math.round(mob.slot) + " px)");
    await shot("equip-mobile.png");
    await page.evaluate(() => { document.getElementById("eqm").scrollTop = 600 }); await shot("equip-mobile-bas.png");
    await page.evaluate(() => { EQUI.close(); cm2(); });
    await page.setViewportSize({ width: 1280, height: 860 });

    // boutique du donjon
    const shop = await page.evaluate(() => { S.dj = S.dj || {}; S.dj.med = 500; tab("bt"); try { btTab("dungeon"); } catch (e) { } try { djTab("shop"); } catch (e) { return { err: String(e) }; } return { ok: true }; });
    await page.waitForTimeout(400);
    const sh = await page.evaluate(() => ({ boxes: document.querySelectorAll(".eqshop-bx").length, svg: document.querySelectorAll(".eqshop-bx svg").length, txt: document.body.innerText.includes("Boîte : Berserker écarlate") }));
    assert(sh.boxes === 10 && sh.svg === 10 && sh.txt, "boutique du donjon : 8 boîtes de set + 2 lots de matériaux, tous avec une illustration dessinée " + JSON.stringify(shop));
    await page.locator(".eqshop-bx").first().scrollIntoViewIfNeeded(); await shot("equip-shop.png");
    const m0 = await page.evaluate(() => [S.dj.med, EQ.pieces().length]);
    await page.locator(".eqshop-bx button").first().click();
    const m1 = await page.evaluate(() => [S.dj.med, EQ.pieces().length, !!document.querySelector(".eqshop-got")]);
    assert(m0[0] - m1[0] === 30 && m1[1] === m0[1] + 1 && m1[2], "achat d'une boîte via la boutique : −30 médaillons, +1 pièce, pièce obtenue affichée");

    // régressions rapides : collection / gacha / combat de base toujours chargés
    const reg = await page.evaluate(() => { cm2 && 0; tab("gacha"); return { hasRender: typeof render === "function", pool: POOL.length > 50, bal: typeof BAL, kz: typeof kzTick }; });
    assert(reg.hasRender && reg.pool, "le jeu reste fonctionnel (onglets, catalogue)");
    assert(pageErrors.length === 0, "aucune erreur JavaScript non interceptée" + (pageErrors.length ? " : " + pageErrors.slice(0, 3).join(" | ") : ""));
    assert(eqErrors.length === 0, "aucune erreur signalée par les modules équipement" + (eqErrors.length ? " : " + eqErrors.slice(0, 3).join(" | ") : ""));
    assert(failed.length === 0, "aucun script/ressource local en échec" + (failed.length ? " : " + failed.slice(0, 3).join(", ") : ""));
  } catch (e) { fails++; console.log("✗ ERREUR DU TEST : " + (e && e.stack || e)); }
  finally { if (browser) await browser.close(); srv.server.close(); }
  console.log(fails ? "\n" + fails + " échec(s)." : "\nTests équipement : OK.");
  process.exit(fails ? 1 : 0);
})();
