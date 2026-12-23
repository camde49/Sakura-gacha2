/* Ranked à deux joueurs (matchmaking → salon → Draft → combat → points) avec un FAUX serveur et un faux temps réel :
   npm run test:ranked — le vrai Supabase n'est jamais contacté. */
"use strict";

const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { chromium } = require("playwright");

const root = path.resolve(__dirname, "..");
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".webp": "image/webp", ".mp3": "audio/mpeg", ".mp4": "video/mp4", ".webm": "video/webm" };
const core = (() => { const w = {}; vm.runInNewContext(fs.readFileSync(path.join(root, "js/modes/draft-core.js"), "utf8"), { window: w }); return w.SG_DRAFT_CORE; })();

let fails = 0;
const assert = (c, m) => { if (!c) { fails++; console.log("✗ ÉCHEC : " + m); } else console.log("✓ " + m); };

function startServer() {
  const server = http.createServer((req, res) => {
    const p = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    const file = path.resolve(root, "." + (p === "/" ? "/index.html" : p));
    if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return; }
    fs.stat(file, (e, s) => { if (e || !s.isFile()) { res.writeHead(404).end(); return; } res.writeHead(200, { "Content-Type": mime[path.extname(file).toLowerCase()] || "application/octet-stream" }); fs.createReadStream(file).pipe(res); });
  });
  return new Promise(r => server.listen(0, "127.0.0.1", () => r({ server, url: "http://127.0.0.1:" + server.address().port + "/index.html" })));
}

/* Même contrat que les fonctions SQL rk_* et sg_draft_* (le Draft applique les vraies règles de draft-core.js). */
const db = { pts: {}, hist: [], matches: [], drafts: [], queue: {} };
const NAMES = { A: "Alice", B: "Bruno" };
function view(d, u) {
  const me = u === d.p1 ? 1 : 2, state = d.state ? JSON.parse(JSON.stringify(d.state)) : null;
  if (state && state.phase === "preban") { const o = 3 - me; state.pre[o] = state.pre[o] === null ? null : true; }
  return { id: d.id, code: d.code, status: d.status, reason: null, me, rev: d.rev, deadline: Date.now() + 30000, now: Date.now(), players: { 1: { name: NAMES[d.p1] }, 2: { name: NAMES[d.p2] || null } }, miss: { 1: 0, 2: 0 }, state };
}
function rpc(u, fn, a) {
  const match = () => db.matches.find(m => m.id === a.p_match);
  if (fn === "rk_home") return { season: 1, admin: false, ends: Date.now() + 9e8, me: db.pts[u] || { pts: 0, w: 0, l: 0 }, reward: null,
    board: Object.entries(db.pts).map(([k, v]) => ({ n: NAMES[k], pts: v.pts, w: v.w, me: k === u })).sort((x, y) => y.pts - x.pts),
    history: db.hist.filter(h => h.u === u).map(h => h.row).reverse() };
  if (fn === "rk_search") {
    const q = db.queue;
    if (!q[u] || !q[u].m) {
      const o = Object.keys(q).find(k => k !== u && !q[k].m);
      if (!o) { q[u] = { m: null }; return {}; }
      const m = { id: "m" + (db.matches.length + 1), p1: o, p2: u, code: null, done: false };
      db.matches.push(m); q[o].m = m.id; q[u] = { m: m.id };
    }
    const m = db.matches.find(x => x.id === q[u].m);
    return { match: m.id, host: m.p1 === u, foe: NAMES[m.p1 === u ? m.p2 : m.p1] };
  }
  if (fn === "rk_ping") { db.pings = (db.pings || 0) + 1; return null; }
  if (fn === "rk_cancel") { delete db.queue[u]; return null; }
  if (fn === "rk_room") { const m = match(); if (a.p_code && u === m.p1) m.code = a.p_code; return m.code; }
  if (fn === "rk_report") {
    const m = match(); if (m.done) return null;
    if (!db.drafts.some(d => d.p1 === m.p1 && d.p2 === m.p2 && d.status === "done")) return null;
    m["r" + u] = a.p_won;
    if (!a.p_won) { m.done = true; const w = u === m.p1 ? m.p2 : m.p1;
      for (const [k, won] of [[w, true], [u, false]]) { const s = db.pts[k] || (db.pts[k] = { pts: 0, w: 0, l: 0 }); if (won) { s.pts += 25; s.w++; } else s.l++;
        db.hist.push({ u: k, row: { id: m.id, foe: NAMES[k === w ? u : w], won, gain: won ? 25 : 0, at: new Date().toISOString() } }); } }
    return null;
  }
  if (fn === "sg_draft_create") { const d = { id: "d" + (db.drafts.length + 1), code: "DRF" + (100 + db.drafts.length), p1: u, p2: null, pool1: a.p_pool, status: "waiting", state: null, rev: 0 }; db.drafts.push(d); return view(d, u); }
  if (fn === "sg_draft_join") { const d = db.drafts.find(x => x.code === a.p_code); d.p2 = u; d.status = "active"; d.rev++; d.state = core.init(d.pool1, a.p_pool); return view(d, u); }
  if (fn === "sg_draft_get") return view(db.drafts.find(x => x.id === a.p_id), u);
  if (fn === "sg_draft_act") { const d = db.drafts.find(x => x.id === a.p_id); const r = core.apply(d.state, u === d.p1 ? 1 : 2, a.p_act); d.state = r.state || r; d.rev++; if (d.state.phase === "done") d.status = "done"; return view(d, u); }
  if (fn === "sg_draft_leave") { const d = db.drafts.find(x => x.id === a.p_id); if (d.status !== "done") { d.status = "cancelled"; d.rev++; } return view(d, u); }
  if (fn === "sg_wallet_sync") return { d: 1000, em: 0, med: 0, rt: {}, pity: {}, ur: {}, own: {}, rsh: { w: 0, b: {} } };
  if (fn === "sg_apply") return { d: 1000, em: 0, med: 0, rt: {}, pity: {}, ur: {} };
  if (fn === "sg_load") return { ok: true, data: null };
  if (fn === "sg_save") return { ok: true };
  return false;
}

/* Faux Supabase Realtime : les diffusions passent par Node vers l'autre page. */
const FAKE_RT = () => {
  const chans = new Set();
  window.__rt = m => { for (const c of chans) if (c.name === m.name) for (const h of c.h) if (h.type === m.type && (m.type !== "broadcast" || h.event === m.event)) h.cb(m.body); };
  window.supabase = { createClient: () => ({
    channel(name, o) {
      const key = o && o.config && o.config.presence && o.config.presence.key;
      const c = { name, h: [], role: "", on(type, f, cb) { c.h.push({ type, event: f.event, cb }); return c; },
        subscribe(cb) { chans.add(c); setTimeout(() => cb("SUBSCRIBED"), 50); return c; },
        send(m) { window.__rtSend({ name, type: "broadcast", event: m.event, body: { payload: m.payload } }); return Promise.resolve("ok"); },
        track(x) { c.role = x.role; }, presenceState: () => ({}),
        leave() { chans.delete(c); window.__rtSend({ name, type: "presence", event: "leave", body: { key, leftPresences: [{ role: c.role }] } }); } };
      return c;
    },
    removeChannel(c) { c.leave(); }
  }) };
};

async function player(browser, url, id, others, errors) {
  const ctx = await browser.newContext({ viewport: { width: 420, height: 860 } });
  await ctx.addInitScript(FAKE_RT);
  await ctx.route("https://gbqrsuvshcpnmfenuovy.supabase.co/**", async route => {
    const rq = route.request(), p = new URL(rq.url()).pathname;
    const json = o => route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify(o) });
    if (p.startsWith("/auth/v1/")) return json({ access_token: "t", refresh_token: "r", expires_in: 3600, user: { id, user_metadata: { pseudo: NAMES[id] } } });
    if (p.startsWith("/rest/v1/rpc/")) {
      try { return json(rpc(id, p.split("/").pop(), JSON.parse(rq.postData() || "{}"))); }
      catch (e) { return route.fulfill({ status: 400, contentType: "application/json", body: JSON.stringify({ message: String(e.message) }) }); }
    }
    return json([]);
  });
  const page = await ctx.newPage(); page.setDefaultTimeout(60000);
  page.on("pageerror", e => errors.push(id + " : " + e.message));
  await page.exposeFunction("__rtSend", m => { for (const o of others()) if (o !== page) o.evaluate(x => window.__rt(x), m).catch(() => {}); });
  await page.goto(url, { waitUntil: "domcontentloaded" });
  await page.waitForSelector("#sgl");
  await page.locator("#sgn").fill(NAMES[id]); await page.locator("#sgp1").fill("Test12345!");
  await page.getByRole("button", { name: /Créer un compte/ }).click();
  await page.waitForFunction(() => window.SGRANK && window.SGDRAFT && window.OL && typeof EQUI !== "undefined", null, { timeout: 180000 });
  await page.waitForTimeout(2500);
  await page.evaluate(() => { document.querySelectorAll("#drov").forEach(e => e.remove()); POOL.slice(0, 20).forEach(c => { S.col[c.n] = 1; }); save(); tab("bt"); btTab("online"); });
  return page;
}

async function playDraft(pages) {
  const end = Date.now() + 90000;
  while (Date.now() < end) {
    let done = 0;
    for (const p of pages) {
      done += await p.evaluate(() => {
        if (typeof B !== "undefined" && B && B.pvp) return 1;
        const t = document.querySelector("#sgdr .dr-t.ok:not(.hide)");
        if (t) { SGDRAFT.sel(t.dataset.n); SGDRAFT.ok(); }
        return 0;
      });
    }
    if (done === pages.length) return true;
    await pages[0].waitForTimeout(350);
  }
  return false;
}

(async () => {
  const srv = await startServer(); let browser; const errors = []; const pages = [];
  try {
    browser = await chromium.launch({ headless: true, executablePath: fs.existsSync("/usr/bin/google-chrome") && !process.env.PW_DEFAULT ? "/usr/bin/google-chrome" : undefined });
    for (const id of ["A", "B"]) pages.push(await player(browser, srv.url, id, () => pages, errors));
    const [a, b] = pages;

    await a.locator("#olrk").click();
    await a.waitForSelector("#sgrk .rk-me");
    assert((await a.locator("#sgrk .rk-me h3").innerText()).includes("Bronze I"), "écran Ranked : rang de départ Bronze I");
    await b.locator("#olrk").click(); await b.waitForSelector("#sgrk .rk-me");
    if (process.env.SHOTS) await a.screenshot({ path: path.join(process.env.SHOTS, "ranked-rang.png") });

    /* Deux matchs d'affilée : l'invité abandonne puis l'hôte abandonne. */
    for (const [quitter, winner, label] of [[1, 0, "match 1 (l'invité abandonne)"], [0, 1, "match 2 (l'hôte abandonne)"]]) {
      await a.locator("#sgrk nav button").first().click();
      await a.getByRole("button", { name: /Jouer en classé/ }).click();
      await a.waitForTimeout(600);
      await b.getByRole("button", { name: /Jouer en classé/ }).click();
      await a.waitForFunction(() => SGDRAFT.state.open); await b.waitForFunction(() => SGDRAFT.state.open);
      assert(true, label + " : adversaire trouvé, Draft ouvert chez les deux");
      assert(await playDraft(pages), label + " : Draft terminé, combat lancé chez les deux");
      await a.waitForTimeout(2500);
      const before = (db.pts[["A", "B"][winner]] || { pts: 0 }).pts;
      await pages[quitter].evaluate(() => btAb());
      await pages[winner].waitForFunction(() => B && B.over, null, { timeout: 30000 });
      await a.waitForTimeout(2000);
      assert((db.pts[["A", "B"][winner]] || {}).pts === before + 25, label + " : +25 points au vainqueur");
      for (const p of pages) await p.evaluate(() => { if (B) btReset(); });
      for (const p of pages) await p.waitForSelector("#sgrk .rk-res", { state: "visible" });
      const res = await Promise.all(pages.map(p => p.locator("#sgrk .rk-res b").innerText()));
      assert(res[winner].includes("VICTOIRE") && res[quitter].includes("DÉFAITE"), label + " : résultat affiché chez les deux");
      await pages[winner].waitForFunction(() => /\+25 points/.test(document.querySelector("#sgrk .rk-res small").textContent));
      await a.waitForTimeout(5500);
      assert((await Promise.all(pages.map(p => p.evaluate(() => OL.peek().room)))).every(x => !x), label + " : salon fermé après le match");
    }
    assert(db.pings >= 4, "signal de présence envoyé pendant les matchs");
    await a.locator("#sgrk nav button", { hasText: "Classement" }).click();
    assert(await a.locator("#sgrk .rk-row").count() === 2, "classement : les 2 joueurs");
    await a.locator("#sgrk nav button", { hasText: "Historique" }).click();
    assert(await a.locator("#sgrk .rk-row").count() === 2, "historique : les 2 combats");
    if (process.env.SHOTS) await a.screenshot({ path: path.join(process.env.SHOTS, "ranked-historique.png") });
    await a.locator("#sgrk nav button", { hasText: "Récompenses" }).click();
    assert(await a.locator("#sgrk .rk-row").count() === 14, "récompenses : les 14 rangs");
    if (process.env.SHOTS) await a.screenshot({ path: path.join(process.env.SHOTS, "ranked-recompenses.png") });
    await a.locator("#sgrk header button").click();
    assert(await a.locator("#sgrk").isHidden(), "retour au combat en ligne");
    assert(errors.length === 0, "aucune erreur JavaScript" + (errors.length ? " : " + errors.slice(0, 5).join(" | ") : ""));
  } catch (e) {
    fails++; console.log("✗ " + e.message.split("\n").slice(0, 6).join("\n"));
    console.log(errors.slice(0, 8));
    for (let i = 0; i < pages.length; i++) {
      console.log(await pages[i].evaluate(() => JSON.stringify({ ol: OL.peek(), draft: SGDRAFT.state.open, scr: SGDRAFT.state.screen, err: SGDRAFT.state.err, rk: SGRANK.state.V.msg, m: SGRANK.state.M, b: !!B, over: B && B.over })).catch(x => x.message));
      if (process.env.SHOTS) await pages[i].screenshot({ path: path.join(process.env.SHOTS, "echec-" + i + ".png") }).catch(() => {});
    }
  } finally { if (browser) await browser.close(); srv.server.close(); }
  console.log(fails ? "\n" + fails + " échec(s)." : "\nRanked : tout est bon."); process.exit(fails ? 1 : 0);
})();
