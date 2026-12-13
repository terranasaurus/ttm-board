import { assert, test } from "vitest";

import type { HelpCredit, HelpResponses, HelpStrand } from ".";
import {
  ALL_STRANDS,
  childAgeMonths,
  HELP_DOMAINS,
  markKey,
  scoreHelp,
  scoreStrand,
} from ".";

function strand(key: string): HelpStrand {
  const s = ALL_STRANDS.find((x) => x.key === key);
  if (!s) throw new Error(key);
  return s;
}

/** Credit the strand's scorable rows in order. */
function marks(s: HelpStrand, credits: (HelpCredit | null)[]): HelpResponses {
  const out: HelpResponses = {};
  s.rows
    .filter((r) => !r.header)
    .forEach((r, i) => {
      const c = credits[i];
      if (c) out[markKey(s, r)] = { credit: c };
    });
  return out;
}

// 1-2 Gestural Imitation: 7-8, 9-11, 11-14, 14-17, 17-20
const s12 = () => strand("1_2");

test("data matches the booklet's 62 strands and 742 rows", () => {
  assert.strictEqual(ALL_STRANDS.length, 62);
  const rows = ALL_STRANDS.reduce((n, s) => n + s.rows.length, 0);
  assert.strictEqual(rows, 742);
  assert.strictEqual(HELP_DOMAINS.length, 7);
});

test("plus, plus, minus, minus: OK when age is in the credited range", () => {
  const r = scoreStrand(s12(), marks(s12(), ["+", "+", "-", "-"]), 10);
  assert.strictEqual(r.dal, "OK");
});

test("plus, plus, minus, minus: range when the child is older", () => {
  const r = scoreStrand(s12(), marks(s12(), ["+", "+", "-", "-"]), 20);
  assert.strictEqual(r.dal, "9-11 mo.");
});

test("no age entered gives the range", () => {
  const r = scoreStrand(s12(), marks(s12(), ["+", "+", "-", "-"]), null);
  assert.strictEqual(r.dal, "9-11 mo.");
});

test("child in the age gap before the next skill is OK", () => {
  // anchor 9-11; next unaccomplished 11-14 has hi 14
  const r = scoreStrand(s12(), marks(s12(), ["+", "+", "-", "-"]), 12);
  assert.strictEqual(r.dal, "OK");
});

test("child younger than the highest credited skill", () => {
  const r = scoreStrand(s12(), marks(s12(), ["+", "+", "+", "-", "-"]), 8);
  assert.strictEqual(r.dal, "11 mo.");
});

test("aging out: all plus and within 3 months of the strand end is OK", () => {
  const all = marks(s12(), ["+", "+", "+", "+", "+"]);
  assert.strictEqual(scoreStrand(s12(), all, 22).dal, "OK");
  assert.strictEqual(scoreStrand(s12(), all, 25).dal, "17-20 mo.");
});

test("only minus credits report below the first skill", () => {
  const r = scoreStrand(s12(), marks(s12(), ["-", "-"]), 12);
  assert.strictEqual(r.dal, "<7 mo.");
});

test("all N/A and all A", () => {
  assert.strictEqual(
    scoreStrand(s12(), marks(s12(), ["N/A", "N/A"]), 12).dal,
    "N/A",
  );
  assert.strictEqual(scoreStrand(s12(), marks(s12(), ["A", "A"]), 12).dal, "A");
});

test("an A credit marks the age level", () => {
  const r = scoreStrand(s12(), marks(s12(), ["+", "A", "+", "-", "-"]), 30);
  assert.strictEqual(r.dal, "11-14 mo. A");
  assert.ok(r.flagged);
});

test("emerging credits break a minus run", () => {
  const r = scoreStrand(s12(), marks(s12(), ["+", "+", "-", "+/-", "-"]), 30);
  assert.strictEqual(r.dal, "9-11 mo.");
});

test("sleep strand assigns no age level", () => {
  const s = strand("6_4");
  assert.strictEqual(scoreStrand(s, marks(s, ["+", "+"]), 6).dal, "No DAL");
});

test("starred skill not achieved flags A", () => {
  const s = strand("4_5"); // 4.02* first
  const r = scoreStrand(s, marks(s, ["-", "+", "+", "-", "-"]), 40);
  assert.ok(r.flagged);
  assert.ok(r.dal.endsWith(" A"));
});

test("strand 1-3 combines left and right; a mismatch flags A", () => {
  const s = strand("1_3");
  const rows = s.rows.filter((r) => !r.header);
  const [a, b] = rows;
  if (!a || !b) throw new Error("rows");
  const r = scoreStrand(
    s,
    {
      [markKey(s, a)]: { left: "+", right: "+" },
      [markKey(s, b)]: { left: "+", right: "-" },
    },
    1,
  );
  assert.strictEqual(r.plus, 2);
  assert.ok(r.flagged);
});

test("sensory strand reports A+ and A- counts", () => {
  const s = strand("0_0");
  const res = scoreHelp(marks(s, ["A+", "+", "A-", "A+"]), 6);
  assert.strictEqual(res.hypersensitive, "2");
  assert.strictEqual(res.hyposensitive, "1");
  assert.strictEqual(res.strands["0_0"]?.dal, "");
});

test("age uses 30.4375-day months and subtracts prematurity under 24 months", () => {
  const ca = childAgeMonths("2026-01-01", "2026-07-01", 0);
  assert.ok(ca != null && Math.abs(ca - 181 / 30.4375) < 1e-9);
  const adj = childAgeMonths("2026-01-01", "2026-07-01", 2);
  assert.ok(adj != null && Math.abs(adj - (181 / 30.4375 - 2)) < 1e-9);
  assert.strictEqual(childAgeMonths("2026-07-01", "2026-01-01", 0), null);
});
