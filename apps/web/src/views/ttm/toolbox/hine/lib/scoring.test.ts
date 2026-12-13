import { assert, test } from "vitest";

import type { HineResponses } from ".";
import {
  applyParachuteRule,
  HINE_ITEMS,
  interpretHine,
  scoreHine,
  SECTION_INFO,
  SECTION_ORDER,
} from ".";

test("26 items, section maxima add to 78", () => {
  assert.strictEqual(HINE_ITEMS.length, 26);
  const total = SECTION_ORDER.reduce((s, id) => s + SECTION_INFO[id].max, 0);
  assert.strictEqual(total, 78);
  for (const id of SECTION_ORDER) {
    const n = HINE_ITEMS.filter((i) => i.section === id).length;
    assert.strictEqual(n * 3, SECTION_INFO[id].max, id);
  }
});

test("all items scored 3 gives 78", () => {
  const r: HineResponses = {};
  for (const i of HINE_ITEMS) r[i.id] = { asymmetric: false, score: 3 };
  const res = scoreHine(r);
  assert.strictEqual(res.globalScore, 78);
  assert.strictEqual(res.itemsMissing, 0);
  assert.strictEqual(res.asymmetryCount, 0);
});

test("asymmetric item scores the L/R mean and counts once", () => {
  const first = HINE_ITEMS[0];
  if (!first) throw new Error("no items");
  const res = scoreHine({
    [first.id]: { asymmetric: true, left: 2, right: 1 },
  });
  assert.strictEqual(res.globalScore, 1.5);
  assert.strictEqual(res.asymmetryCount, 1);
  assert.deepEqual(res.asymmetricItemIds, [first.id]);
});

test("asymmetric with equal sides is not counted as an asymmetry", () => {
  const first = HINE_ITEMS[0];
  if (!first) throw new Error("no items");
  const res = scoreHine({
    [first.id]: { asymmetric: true, left: 3, right: 3 },
  });
  assert.strictEqual(res.asymmetryCount, 0);
});

test("forward parachute is forced to 0 before 6 months corrected", () => {
  const p = HINE_ITEMS.find((i) => i.parachuteRule);
  if (!p) throw new Error("no parachute item");
  const r = applyParachuteRule(
    { [p.id]: { asymmetric: false, score: 3 } },
    4,
    true,
  );
  assert.strictEqual(r[p.id]?.score, 0);
  const later = applyParachuteRule(
    { [p.id]: { asymmetric: false, score: 3 } },
    7,
    true,
  );
  assert.strictEqual(later[p.id]?.score, 3);
});

test("interpretation flags a low score at 12 months", () => {
  const r: HineResponses = {};
  for (const i of HINE_ITEMS) r[i.id] = { asymmetric: false, score: 2 };
  const res = scoreHine(r); // 52
  const it = interpretHine(res, 12);
  assert.strictEqual(it.tone, "concern");
  assert.ok(it.notes.some((n) => n.includes("<66")));
});
