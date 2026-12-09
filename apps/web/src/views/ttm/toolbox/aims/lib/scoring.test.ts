import { assert, test } from "vitest";

import type { Observations } from "./types";
import { ageBin, ageResult } from "./age";
import { computePercentile } from "./percentile";
import { scoreAims, scoreSubscale } from "./scoring";

/**
 * Build an observations map: observed items are listed by 1-indexed subscale index.
 * Items inside the resulting window that aren't listed are marked "not_observed"
 * (mirrors the manual's rule that any window item the examiner didn't see is NO).
 */
function obs(opts: {
  prone?: number[];
  supine?: number[];
  sit?: number[];
  stand?: number[];
}): Observations {
  const map: Observations = {};
  const subscales: [
    "prone" | "supine" | "sit" | "stand",
    number[] | undefined,
    number,
  ][] = [
    ["prone", opts.prone, 21],
    ["supine", opts.supine, 9],
    ["sit", opts.sit, 12],
    ["stand", opts.stand, 16],
  ];
  for (const [sub, observed, count] of subscales) {
    const o = observed ?? [];
    const least = o.length ? Math.min(...o) : Infinity;
    const most = o.length ? Math.max(...o) : -Infinity;
    for (let i = 1; i <= count; i++) {
      const id = `${sub}-${String(i).padStart(2, "0")}`;
      if (o.includes(i)) map[id] = "observed";
      else if (i >= least && i <= most) map[id] = "not_observed";
      else map[id] = "unset";
    }
  }
  return map;
}

// --- Manual Table 4.1: Sample Score Sheet 1 ---
// Prone: previous=3, window=3, subscale=6
// Supine: previous=3, window=2, subscale=5
// Sit:    previous=0, window=2, subscale=2
// Stand:  previous=1, window=1, subscale=2
// Total = 15
test("Manual Table 4.1 reproduces subscale + total scores", () => {
  // Prone: least mature at index 4 → previous=3; window of 4 items, 3 observed.
  // Choose observed indices: 4, 5, 6, 7 (window 4–7 = 4 items, mark 5 NO to give 3 observed).
  // We need 3 observed in a window: indices 4, 5, 7 with non-observed 6 → window size 4, observed 3.
  // Wait — count carefully: window = least..most inclusive = 4..7 = 4 items. Observed in window must be 3.
  // So observed: 4, 5, 7 (non-observed 6 inside window). Most mature = 7. ✓
  const prone = scoreSubscale("prone", obs({ prone: [4, 5, 7] }));
  assert.strictEqual(prone.previousCredited, 3);
  assert.strictEqual(prone.windowCredited, 3);
  assert.strictEqual(prone.subscaleScore, 6);
  assert.strictEqual(prone.windowSize, 4);

  // Supine: previous=3, window=2. Observed indices: 4 and 5 → least=4, most=5, window=2, both observed.
  // previous = 4-1 = 3. window observed = 2. subscale = 5. ✓
  const supine = scoreSubscale("supine", obs({ supine: [4, 5] }));
  assert.strictEqual(supine.previousCredited, 3);
  assert.strictEqual(supine.windowCredited, 2);
  assert.strictEqual(supine.subscaleScore, 5);

  // Sit: previous=0, window=2 → first item observed, plus one more (e.g. 1 and 2).
  const sit = scoreSubscale("sit", obs({ sit: [1, 2] }));
  assert.strictEqual(sit.previousCredited, 0);
  assert.strictEqual(sit.windowCredited, 2);
  assert.strictEqual(sit.subscaleScore, 2);

  // Stand: previous=1, window=1 → least=2, most=2 (single observed). previous=1, window=1, subscale=2.
  const stand = scoreSubscale("stand", obs({ stand: [2] }));
  assert.strictEqual(stand.previousCredited, 1);
  assert.strictEqual(stand.windowCredited, 1);
  assert.strictEqual(stand.subscaleScore, 2);

  const result = scoreAims(
    obs({ prone: [4, 5, 7], supine: [4, 5], sit: [1, 2], stand: [2] }),
    4.25,
  );
  assert.strictEqual(result.totalScore, 15);
});

// --- Manual Table 4.2: Sample Score Sheet 2 ---
// Prone: previous=15, window=3, subscale=18
// Supine: previous=8, window=1, subscale=9
// Sit: previous=8, window=2, subscale=10
// Stand: previous=4, window=3, subscale=7
// Total = 44
test("Manual Table 4.2 reproduces subscale + total scores", () => {
  // Prone: least=16 (previous=15), window=4 items (16..19), observed=3 → indices 16, 17, 19 (18 NO).
  const prone = scoreSubscale("prone", obs({ prone: [16, 17, 19] }));
  assert.strictEqual(prone.previousCredited, 15);
  assert.strictEqual(prone.windowCredited, 3);
  assert.strictEqual(prone.subscaleScore, 18);

  // Supine: previous=8 → least=9; only observed=9. window=1, observed=1. subscale=9. ✓
  const supine = scoreSubscale("supine", obs({ supine: [9] }));
  assert.strictEqual(supine.previousCredited, 8);
  assert.strictEqual(supine.windowCredited, 1);
  assert.strictEqual(supine.subscaleScore, 9);

  // Sit: previous=8 → least=9; window must have 2 observed. Indices 9 and 10 (no skipped). subscale=10.
  const sit = scoreSubscale("sit", obs({ sit: [9, 10] }));
  assert.strictEqual(sit.previousCredited, 8);
  assert.strictEqual(sit.windowCredited, 2);
  assert.strictEqual(sit.subscaleScore, 10);

  // Stand: previous=4 → least=5; window 3 observed. Indices 5, 6, 7 (consecutive). subscale=7.
  const stand = scoreSubscale("stand", obs({ stand: [5, 6, 7] }));
  assert.strictEqual(stand.previousCredited, 4);
  assert.strictEqual(stand.windowCredited, 3);
  assert.strictEqual(stand.subscaleScore, 7);

  const result = scoreAims(
    obs({ prone: [16, 17, 19], supine: [9], sit: [9, 10], stand: [5, 6, 7] }),
    9.0,
  );
  assert.strictEqual(result.totalScore, 44);
});

test("Empty observations yield zero scores and no window", () => {
  const r = scoreSubscale("prone", obs({}));
  assert.strictEqual(r.subscaleScore, 0);
  assert.strictEqual(r.leastMatureIndex, null);
  assert.strictEqual(r.mostMatureIndex, null);
  assert.strictEqual(r.windowSize, 0);
});

test("All items observed yields max subscale score", () => {
  const all = Array.from({ length: 21 }, (_, i) => i + 1);
  const r = scoreSubscale("prone", obs({ prone: all }));
  assert.strictEqual(r.subscaleScore, 21);
});

test("Unresolved (unset) items inside window are flagged", () => {
  // Observed 1 and 4 in prone, leave 2 and 3 unset → window = 1..4, observed=2, unresolved=2
  const observations: Observations = {};
  for (let i = 1; i <= 21; i++) {
    const id = `prone-${String(i).padStart(2, "0")}`;
    if (i === 1 || i === 4) observations[id] = "observed";
    else if (i === 2 || i === 3) observations[id] = "unset";
    else observations[id] = "unset";
  }
  const r = scoreSubscale("prone", observations);
  assert.strictEqual(r.leastMatureIndex, 1);
  assert.strictEqual(r.mostMatureIndex, 4);
  assert.strictEqual(r.windowSize, 4);
  assert.deepEqual(r.unresolvedInWindow.sort(), [2, 3]);
});

// --- Percentile math sanity ---
test("Score at the table's 50th-percentile point yields ~50th percentile", () => {
  // For 6-month bin, p50 = 28.3
  const r = computePercentile(28.3, 6.0);
  assert.ok(r.percentile !== null);
  assert.ok(Math.abs(r.percentile - 50) < 0.5, `got ${r.percentile}`);
});

test("Score below P5 yields band <5th and proper cutoff flag for 4-month-old", () => {
  // 4-month bin P5 = 11.1. A score of 5 should be well below.
  const r = computePercentile(5, 4.0);
  assert.strictEqual(r.band, "<5th");
  assert.strictEqual(r.cutoffFlag, "below_cutoff_<=4mo");
});

test("8-month-old below P5 triggers older-cutoff flag", () => {
  // 8-month bin P5 = 25.5. A score of 20 is below P5.
  const r = computePercentile(20, 8.0);
  assert.strictEqual(r.cutoffFlag, "below_cutoff_>=8mo");
});

test("Out-of-range age (>=19 months) returns null percentile", () => {
  const r = computePercentile(58, 19.5);
  assert.strictEqual(r.percentile, null);
  assert.strictEqual(r.band, "out-of-range");
});

// --- Age math ---
test("Chronological age uses 30-day-month convention", () => {
  // Manual Example 1: assess 2020-12-10, DOB 2020-04-05 → 8 months, 5 days.
  const r = ageResult({
    dobYear: 2020,
    dobMonth: 4,
    dobDay: 5,
    assessmentYear: 2020,
    assessmentMonth: 12,
    assessmentDay: 10,
    gestationalAgeWeeks: 40,
  });
  assert.strictEqual(r.chronological.years, 0);
  assert.strictEqual(r.chronological.months, 8);
  assert.strictEqual(r.chronological.days, 5);
});

test("Manual Example 2 (borrow across year + month boundaries)", () => {
  // Assess 2020-02-10, DOB 2019-09-30 → result: 4 months, 10 days.
  const r = ageResult({
    dobYear: 2019,
    dobMonth: 9,
    dobDay: 30,
    assessmentYear: 2020,
    assessmentMonth: 2,
    assessmentDay: 10,
    gestationalAgeWeeks: 40,
  });
  assert.strictEqual(r.chronological.years, 0);
  assert.strictEqual(r.chronological.months, 4);
  assert.strictEqual(r.chronological.days, 10);
});

test("Preterm correction subtracts days of prematurity", () => {
  // Born at 28 weeks → 12 weeks early = 84 days.
  // Assess at chrono 6m 0d → corrected = 6m 0d - 84d = 3m 6d.
  const r = ageResult({
    dobYear: 2024,
    dobMonth: 6,
    dobDay: 1,
    assessmentYear: 2024,
    assessmentMonth: 12,
    assessmentDay: 1,
    gestationalAgeWeeks: 28,
  });
  assert.strictEqual(r.isPreterm, true);
  assert.strictEqual(r.daysPremature, 84);
  assert.strictEqual(r.corrected.months, 3);
  assert.strictEqual(r.corrected.days, 6);
});

test("ageBin clamps to [0, 18]", () => {
  assert.strictEqual(ageBin(-1), 0);
  assert.strictEqual(ageBin(0), 0);
  assert.strictEqual(ageBin(4.9), 4);
  assert.strictEqual(ageBin(18.5), 18);
  assert.strictEqual(ageBin(99), 18);
});
