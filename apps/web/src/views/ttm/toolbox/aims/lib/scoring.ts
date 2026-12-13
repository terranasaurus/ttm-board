import type {
  AimsScoreResult,
  Observations,
  Subscale,
  SubscaleScore,
} from "./types";
import { AIMS_ITEMS, SUBSCALE_INFO } from "./items";
import { computePercentile } from "./percentile";

const SUBSCALES: Subscale[] = ["prone", "supine", "sit", "stand"];

export function scoreSubscale(
  subscale: Subscale,
  observations: Observations,
): SubscaleScore {
  const items = AIMS_ITEMS.filter((i) => i.subscale === subscale).sort(
    (a, b) => a.index - b.index,
  );
  const observed = items
    .filter((i) => observations[i.id] === "observed")
    .map((i) => i.index);

  const leastMatureIndex = observed.length > 0 ? Math.min(...observed) : null;
  const mostMatureIndex = observed.length > 0 ? Math.max(...observed) : null;

  let previousCredited = 0;
  let windowCredited = 0;
  let windowSize = 0;
  const unresolvedInWindow: number[] = [];

  if (leastMatureIndex !== null && mostMatureIndex !== null) {
    previousCredited = leastMatureIndex - 1;
    for (const item of items) {
      if (item.index < leastMatureIndex || item.index > mostMatureIndex)
        continue;
      windowSize += 1;
      const status = observations[item.id];
      if (status === "observed") windowCredited += 1;
      else if (status === "unset" || status === undefined) {
        unresolvedInWindow.push(item.index);
      }
      // "not_observed" contributes 0 (already counted in windowSize).
    }
  }

  return {
    subscale,
    previousCredited,
    windowCredited,
    windowSize,
    leastMatureIndex,
    mostMatureIndex,
    subscaleScore: previousCredited + windowCredited,
    subscaleMax: SUBSCALE_INFO[subscale].count,
    unresolvedInWindow,
  };
}

export function scoreAims(
  observations: Observations,
  ageTotalMonths: number,
): AimsScoreResult {
  const subscales = SUBSCALES.map((s) => scoreSubscale(s, observations));
  const totalScore = subscales.reduce((acc, s) => acc + s.subscaleScore, 0);
  const unresolvedInWindowTotal = subscales.reduce(
    (acc, s) => acc + s.unresolvedInWindow.length,
    0,
  );
  const percentile = computePercentile(totalScore, ageTotalMonths);
  return {
    subscales,
    totalScore,
    totalMax: 58,
    percentile,
    unresolvedInWindowTotal,
  };
}
