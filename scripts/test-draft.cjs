/* Test des règles du mode Draft (js/modes/draft-core.js). Aucune dépendance : node scripts/test-draft.cjs */
const assert = require("node:assert/strict");
const path = require("node:path");
const C = require(path.resolve(__dirname, "../js/modes/draft-core.js"));
let n = 0;
const ok = (name, f) => { f(); n++; console.log("✓ " + name); };
const mk = (p) => Array.from({ length: 12 }, (_, i) => p + i);
const A = mk("a"), B = mk("b");
const throws = (f, code) => assert.throws(f, (e) => e.message === code, "attendu : " + code);

function toSelect(s0) {
  let s = C.apply(s0, 1, { t: "preban", card: "b0" });
  s = C.apply(s, 2, { t: "preban", card: "a0" });
  return s;
}
/* Joue la sélection dans l'ordre J1 1, J2 2, J1 2, J2 2, J1 2, J2 1 avec les premières cartes disponibles */
function fullSelect(s) {
  const order = [];
  while (s.phase === "select") {
    const p = s.turn, card = C.avail(s, p)[0];
    order.push(p);
    s = C.apply(s, p, { t: "pick", card });
  }
  return { s, order };
}

ok("séquence de sélection : 1,2,2,1,1,2,2,1,1,2 (J1×1, J2×2, J1×2, J2×2, J1×2, J2×1)", () => {
  const { s, order } = fullSelect(toSelect(C.init(A, B)));
  assert.deepEqual(order, [1, 2, 2, 1, 1, 2, 2, 1, 1, 2]);
  assert.equal(s.picks[1].length, 5); assert.equal(s.picks[2].length, 5);
  assert.equal(s.phase, "ban"); assert.equal(s.turn, 1);
});

ok("preban : simultané, exclut la carte de la sélection adverse, ne passe en sélection qu'à deux", () => {
  let s = C.init(A, B);
  assert.deepEqual(C.pending(s), [1, 2]);
  s = C.apply(s, 1, { t: "preban", card: "b3" });
  assert.equal(s.phase, "preban"); assert.deepEqual(C.pending(s), [2]);
  throws(() => C.apply(s, 1, { t: "preban", card: "b4" }), "already");
  throws(() => C.apply(s, 2, { t: "preban", card: "a99" }), "unavailable");
  throws(() => C.apply(s, 2, { t: "preban", card: "b1" }), "unavailable"); /* sa propre carte */
  s = C.apply(s, 2, { t: "preban", card: "a5" });
  assert.equal(s.phase, "select");
  assert.ok(!C.avail(s, 2).includes("b3"), "b3 prébanni par J1 : J2 ne peut plus le choisir");
  assert.ok(!C.avail(s, 1).includes("a5"), "a5 prébanni par J2 : J1 ne peut plus le choisir");
  assert.ok(C.avail(s, 1).includes("a0") && C.avail(s, 2).includes("b0"));
});

ok("sélection : tour, doublon, carte indisponible, mauvaise phase", () => {
  let s = toSelect(C.init(A, B)); /* a0 et b0 prébannis */
  throws(() => C.apply(s, 2, { t: "pick", card: "b1" }), "turn");
  throws(() => C.apply(s, 1, { t: "pick", card: "a0" }), "unavailable"); /* prébanni */
  throws(() => C.apply(s, 1, { t: "pick", card: "b1" }), "unavailable"); /* carte adverse */
  throws(() => C.apply(s, 1, { t: "ban", card: "a1" }), "phase");
  s = C.apply(s, 1, { t: "pick", card: "a1" });
  throws(() => C.apply(s, 1, { t: "pick", card: "a2" }), "turn"); /* J2 doit jouer */
  s = C.apply(s, 2, { t: "pick", card: "b1" });
  throws(() => C.apply(s, 2, { t: "pick", card: "b1" }), "unavailable"); /* déjà choisi */
  s = C.apply(s, 2, { t: "pick", card: "b2" });
  assert.equal(s.turn, 1);
});

ok("3e emplacement = ANTI-BAN : jamais bannissable, les 4 autres le sont", () => {
  const { s } = fullSelect(toSelect(C.init(A, B)));
  const anti2 = s.picks[2][2], anti1 = s.picks[1][2];
  assert.equal(s.turn, 1);
  assert.ok(!C.banTargets(s, 1).includes(anti2)); assert.equal(C.banTargets(s, 1).length, 4);
  throws(() => C.apply(s, 1, { t: "ban", card: anti2 }), "anti");
  throws(() => C.apply(s, 2, { t: "ban", card: s.picks[1][0] }), "turn");
  throws(() => C.apply(s, 1, { t: "ban", card: s.picks[1][0] }), "unavailable"); /* sa propre carte */
  throws(() => C.apply(s, 1, { t: "ban", card: "zzz" }), "unavailable");
  const s2 = C.apply(s, 1, { t: "ban", card: s.picks[2][0] });
  assert.equal(s2.turn, 2);
  throws(() => C.apply(s2, 2, { t: "ban", card: anti1 }), "anti");
});

ok("équipes finales : 4 + 4, ni banni ni prébanni, ANTI-BAN conservés", () => {
  let { s } = fullSelect(toSelect(C.init(A, B)));
  const b1 = s.picks[2][0], b2 = s.picks[1][4];
  s = C.apply(s, 1, { t: "ban", card: b1 });
  s = C.apply(s, 2, { t: "ban", card: b2 });
  assert.equal(s.phase, "done"); assert.equal(s.turn, null);
  assert.equal(s.final[1].length, 4); assert.equal(s.final[2].length, 4);
  assert.ok(!s.final[2].includes(b1)); assert.ok(!s.final[1].includes(b2));
  for (const p of [1, 2]) {
    assert.ok(s.final[p].includes(s.picks[p][2]), "ANTI-BAN conservé");
    assert.ok(!s.final[p].includes(s.pre[C.opp(p)]), "preban absent");
    assert.equal(new Set(s.final[p]).size, 4);
    assert.ok(s.final[p].every((c) => s.pool[p].includes(c)), "uniquement des cartes de sa collection");
  }
  throws(() => C.apply(s, 1, { t: "ban", card: "a1" }), "phase");
});

ok("collection : < 6 cartes refusée, doublons fusionnés", () => {
  throws(() => C.cleanPool(["a", "b", "c"]), "pool");
  throws(() => C.cleanPool("x"), "pool");
  assert.deepEqual(C.cleanPool(["a", "a", " b ", "c", "d", "e", "f", ""]), ["a", "b", "c", "d", "e", "f"]);
});

ok("masque : le preban adverse reste caché jusqu'aux deux validations", () => {
  const s = C.apply(C.init(A, B), 1, { t: "preban", card: "b3" });
  assert.equal(C.mask(s, 2).pre[1], true); assert.equal(C.mask(s, 1).pre[2], null); assert.equal(C.mask(s, 1).pre[1], "b3");
});

ok("auto (délai dépassé) : coups toujours légaux, 2000 drafts complets aléatoires", () => {
  let seed = 7; const rng = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  for (let g = 0; g < 2000; g++) {
    const pa = A.slice(0, 6 + Math.floor(rng() * 7)), pb = B.slice(0, 6 + Math.floor(rng() * 7));
    let s = C.init(pa, pb), guard = 0;
    while (s.phase !== "done" && guard++ < 40) {
      const pend = C.pending(s), p = pend[Math.floor(rng() * pend.length)];
      s = C.apply(s, p, C.auto(s, p, rng));
    }
    assert.equal(s.phase, "done");
    for (const p of [1, 2]) {
      assert.equal(s.picks[p].length, 5); assert.equal(s.final[p].length, 4);
      assert.ok(!s.final[p].includes(s.pre[C.opp(p)]));
      assert.ok(!s.final[p].includes(s.ban[C.opp(p)]));
      assert.ok(s.final[p].includes(s.picks[p][2]));
    }
  }
});

ok("immutabilité : apply ne modifie pas l'état d'origine", () => {
  const s = C.init(A, B), snap = JSON.stringify(s);
  C.apply(s, 1, { t: "preban", card: "b1" });
  assert.equal(JSON.stringify(s), snap);
});

console.log("\n" + n + " groupes de tests réussis.");
