import type { HineResult } from "./types";

export interface HineInterpretation {
  /** Short headline, e.g. "Within optimal range for age". */
  headline: string;
  tone: "ok" | "watch" | "concern" | "neutral";
  /** Age-anchored optimality note. */
  optimality: string;
  /** Outcome-prediction notes drawn from published cut-offs. */
  notes: string[];
  /** Age basis used (corrected for preterm). */
  ageUsedMonths: number | null;
}

/**
 * Age-banded interpretation of the HINE global score, summarising the
 * published cut-offs (Haataja 1999; Romeo 2013/2016/2022; Hay 2018; the
 * Mac Keith Press guidance, June 2025). Outcome prediction in preterm
 * infants always uses CORRECTED age.
 *
 * This is decision support only — never a diagnosis.
 */
export function interpretHine(
  result: HineResult,
  correctedMonths: number | null,
): HineInterpretation {
  const score = result.globalScore;
  const notes: string[] = [];

  if (result.itemsMissing > 5) {
    notes.push(
      `${result.itemsMissing} items are unscored — with more than 5 missing items the global score cannot be reliably interpreted (study convention scores out of 63, not 78).`,
    );
  } else if (result.itemsMissing > 0) {
    notes.push(
      `${result.itemsMissing} item(s) unscored — note why; missing items may tip the balance.`,
    );
  }

  if (correctedMonths == null) {
    return {
      headline: "Enter dates to anchor interpretation by age",
      tone: "neutral",
      optimality:
        "Optimality and outcome cut-offs are age-dependent. Add the date of birth, assessment date and gestational age above.",
      notes,
      ageUsedMonths: null,
    };
  }

  // Approximate optimal thresholds across the validated 3–18 month range.
  // ~3 mo: ~65 (62–69); rising to ~70 by 6–7 mo; 12 mo (term) >72; 18 mo >73.
  let optimalThreshold: number;
  if (correctedMonths < 4.5) optimalThreshold = 65;
  else if (correctedMonths < 9) optimalThreshold = 70;
  else if (correctedMonths < 15) optimalThreshold = 72;
  else optimalThreshold = 73;

  const optimality =
    `At ~${correctedMonths.toFixed(0)} months corrected age, scores around ${optimalThreshold} or higher are considered optimal ` +
    `(about 65 at 3 mo, rising to >72 at 12 mo and >73 at 18 mo).`;

  // Outcome-prediction notes by age band.
  if (score < 40) {
    notes.push(
      "A score <40 at any age is almost always associated with severe cerebral palsy.",
    );
  }
  if (correctedMonths <= 4) {
    notes.push(
      "At ~3 months corrected age, a score <57 is highly predictive of bilateral CP (Romeo 2013). In extremely preterm infants the predictive cut-off may be lower.",
    );
  }
  if (correctedMonths >= 5) {
    notes.push(
      "After 5 months, a score <60 places a child at risk of CP — the lower the score, the more severe (Romeo 2013). Children developing unilateral CP (hemiplegia) may NOT have low global scores.",
    );
  }
  if (correctedMonths >= 11 && correctedMonths <= 13) {
    notes.push(
      "At ~12 months corrected age, a score <66 is highly predictive of bilateral CP.",
    );
  }
  if (correctedMonths >= 6 && correctedMonths <= 9) {
    notes.push(
      "At 6–9 months, scores >66 (term) / >60–64 (preterm) are associated with independent walking; scores of 40–60 are associated with independent sitting.",
    );
  }

  if (result.asymmetryCount > 5) {
    notes.push(
      `${result.asymmetryCount} asymmetric items — >5 asymmetries has been associated with unilateral (hemiplegic) CP, typically clinically obvious around 15 months (Hay 2018).`,
    );
  } else if (result.asymmetryCount > 0) {
    notes.push(
      `${result.asymmetryCount} asymmetric item(s) noted — small asymmetries are not uncommon in the early months.`,
    );
  }

  let tone: HineInterpretation["tone"] = "ok";
  let headline = "Within the optimal range for age";
  if (result.itemsMissing > 5) {
    tone = "neutral";
    headline = "Interpretation limited — too many unscored items";
  } else if (score < 40) {
    tone = "concern";
    headline = "Markedly low score";
  } else if (score < optimalThreshold - 5) {
    tone = "concern";
    headline = "Below the optimal range for age";
  } else if (score < optimalThreshold) {
    tone = "watch";
    headline = "Just below the optimal range for age";
  }

  return { headline, tone, optimality, notes, ageUsedMonths: correctedMonths };
}
