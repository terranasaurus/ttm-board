import type { AgeBinNorm } from "./norms";
import type { PercentileResult } from "./types";
import { normForAgeBin } from "./norms";

/**
 * Piecewise-linear interpolation: given (score, ageBin), return percentile rank.
 *
 * Anchor points used:
 *   (0, 0), (p5, 5), (p10, 10), (p25, 25), (p50, 50), (p75, 75), (p90, 90), (58, 100)
 *
 * Where multiple anchors have the same score (common at the ceiling for older ages),
 * we collapse them and flag `ceiling: true` so the UI can disclaim precision above
 * that point.
 */
function interpolate(
  score: number,
  norm: AgeBinNorm,
): { percentile: number; ceiling: boolean } {
  const anchors: { score: number; pct: number }[] = [
    { score: 0, pct: 0 },
    { score: norm.p5, pct: 5 },
    { score: norm.p10, pct: 10 },
    { score: norm.p25, pct: 25 },
    { score: norm.p50, pct: 50 },
    { score: norm.p75, pct: 75 },
    { score: norm.p90, pct: 90 },
    { score: 58, pct: 100 },
  ];

  // Collapse adjacent anchors with the same score so interpolation is monotone.
  const cleaned: typeof anchors = [];
  for (const a of anchors) {
    const prev = cleaned[cleaned.length - 1];
    if (!prev) {
      cleaned.push(a);
      continue;
    }
    if (a.score === prev.score) {
      // Keep the higher percentile for the same score (so a ceiling-hitting score reports the higher rank).
      prev.pct = Math.max(prev.pct, a.pct);
    } else if (a.score < prev.score) {
      // Norms should be monotonically non-decreasing; if not, skip the offending anchor.
      continue;
    } else {
      cleaned.push(a);
    }
  }

  const first = cleaned[0];
  const last = cleaned[cleaned.length - 1];
  if (!first || !last) return { percentile: 50, ceiling: false };
  if (score <= first.score) {
    return { percentile: first.pct, ceiling: false };
  }
  if (score >= last.score) {
    return { percentile: last.pct, ceiling: true };
  }

  for (let i = 0; i < cleaned.length - 1; i++) {
    const lo = cleaned[i];
    const hi = cleaned[i + 1];
    if (!lo || !hi) continue;
    if (score >= lo.score && score <= hi.score) {
      const span = hi.score - lo.score;
      const frac = span === 0 ? 0 : (score - lo.score) / span;
      const pct = lo.pct + frac * (hi.pct - lo.pct);
      // Flag ceiling if we landed in a region where the anchor reaches 58.
      const ceiling =
        hi.score === 58 && hi.pct < 100
          ? false
          : hi.score === 58 && score >= norm.p75;
      return { percentile: pct, ceiling };
    }
  }

  // Unreachable in practice; defensive fall-through.
  return { percentile: 50, ceiling: false };
}

function bandFor(pct: number): PercentileResult["band"] {
  if (pct < 5) return "<5th";
  if (pct < 10) return "5th–10th";
  if (pct < 25) return "10th–25th";
  if (pct < 50) return "25th–50th";
  if (pct < 75) return "50th–75th";
  if (pct < 90) return "75th–90th";
  return ">90th";
}

function cutoffFor(
  pct: number,
  ageMonths: number,
): PercentileResult["cutoffFlag"] {
  // Darrah et al. 1998 cutoffs (Ch.9/10).
  if (ageMonths <= 4 && pct < 10) return "below_cutoff_<=4mo";
  if (ageMonths >= 8 && pct < 5) return "below_cutoff_>=8mo";
  return null;
}

export function computePercentile(
  score: number,
  totalMonths: number,
): PercentileResult {
  if (totalMonths < 0) {
    return {
      percentile: null,
      band: "out-of-range",
      ceiling: false,
      cutoffFlag: null,
      ageBin: null,
    };
  }
  if (totalMonths >= 19) {
    return {
      percentile: null,
      band: "out-of-range",
      ceiling: false,
      cutoffFlag: null,
      ageBin: null,
    };
  }
  const bin = Math.floor(totalMonths);
  const norm = normForAgeBin(bin);
  if (!norm) {
    return {
      percentile: null,
      band: "out-of-range",
      ceiling: false,
      cutoffFlag: null,
      ageBin: bin,
    };
  }
  const { percentile, ceiling } = interpolate(score, norm);
  const rounded = Math.round(percentile * 10) / 10;
  return {
    percentile: rounded,
    band: bandFor(rounded),
    ceiling,
    cutoffFlag: cutoffFor(rounded, totalMonths),
    ageBin: bin,
  };
}
