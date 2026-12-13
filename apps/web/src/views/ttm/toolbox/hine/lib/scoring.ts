import type {
  HineItemValue,
  HineResponses,
  HineResult,
  HineScore,
  HineSectionScore,
} from "./types";
import { HINE_ITEMS, SECTION_INFO, SECTION_ORDER } from "./items";

/** Resolve the numeric score for one recorded item (mean of L/R if asymmetric). */
export function itemScore(value: HineItemValue | undefined): number | null {
  if (!value) return null;
  if (value.asymmetric) {
    if (value.left == null || value.right == null) return null;
    return (value.left + value.right) / 2;
  }
  return value.score ?? null;
}

export function isAsymmetric(value: HineItemValue | undefined): boolean {
  return (
    !!value &&
    value.asymmetric &&
    value.left != null &&
    value.right != null &&
    value.left !== value.right
  );
}

export function scoreHine(responses: HineResponses): HineResult {
  const sections: HineSectionScore[] = SECTION_ORDER.map((sectionId) => {
    const items = HINE_ITEMS.filter((i) => i.section === sectionId);
    let score = 0;
    let scoredCount = 0;
    for (const item of items) {
      const s = itemScore(responses[item.id]);
      if (s != null) {
        score += s;
        scoredCount += 1;
      }
    }
    return {
      section: sectionId,
      label: SECTION_INFO[sectionId].label,
      max: SECTION_INFO[sectionId].max,
      assigned: score,
      score,
      itemsTotal: items.length,
      itemsScored: scoredCount,
    };
  });

  const globalScore = sections.reduce((sum, s) => sum + s.score, 0);
  const itemsScored = sections.reduce((sum, s) => sum + s.itemsScored, 0);
  const itemsTotal = HINE_ITEMS.length;

  const asymmetricItemIds = HINE_ITEMS.filter((i) =>
    isAsymmetric(responses[i.id]),
  ).map((i) => i.id);

  return {
    sections,
    globalScore: Math.round(globalScore * 10) / 10,
    globalMax: 78,
    itemsScored,
    itemsTotal,
    itemsMissing: itemsTotal - itemsScored,
    asymmetryCount: asymmetricItemIds.length,
    asymmetricItemIds,
  };
}

/**
 * Apply the forward-parachute rule: before 6 months corrected age the item
 * is scored 0 for all infants. Returns a (possibly) updated responses map.
 */
export function applyParachuteRule(
  responses: HineResponses,
  correctedMonths: number,
  ageReady: boolean,
): HineResponses {
  if (!ageReady) return responses;
  const item = HINE_ITEMS.find((i) => i.parachuteRule);
  if (!item) return responses;
  if (correctedMonths < 6) {
    const forced: HineItemValue = { asymmetric: false, score: 0 as HineScore };
    const cur = responses[item.id];
    if (cur && !cur.asymmetric && cur.score === 0) return responses;
    return { ...responses, [item.id]: forced };
  }
  return responses;
}
