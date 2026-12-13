export type HineSectionId =
  | "cranial"
  | "posture"
  | "movements"
  | "tone"
  | "reflexes";

export type HineScore = 0 | 1 | 2 | 3;

export interface HineOption {
  /** Score column this descriptor belongs to. */
  score: HineScore;
  label: string;
}

export interface HineItem {
  id: string;
  section: HineSectionId;
  name: string;
  /** How to elicit / what to observe. */
  instruction?: string;
  /**
   * Printed descriptors. The proforma prints columns for 3 / (2) / 1 / 0;
   * not every item prints a score-2 descriptor, but a score of 2 is always
   * permitted ("not optimal but not poor enough to score 1").
   */
  options: HineOption[];
  /** Forward parachute is auto-scored 0 before 6 months corrected age. */
  parachuteRule?: boolean;
}

/**
 * A recorded value for one item. A symmetric finding stores a single score.
 * An asymmetric finding stores separate L/R scores; the item value is their
 * mean (per HINE guidance — e.g. (2+1)/2 = 1.5) and counts as one asymmetry.
 */
export interface HineItemValue {
  asymmetric: boolean;
  /** Used when symmetric. */
  score?: HineScore;
  left?: HineScore;
  right?: HineScore;
  comment?: string;
}

export type HineResponses = Record<string, HineItemValue>;

export interface HineSectionScore {
  section: HineSectionId;
  label: string;
  max: number;
  assigned: number;
  /** Sum of recorded item scores (may include halves from asymmetry). */
  score: number;
  itemsTotal: number;
  itemsScored: number;
}

export interface HineResult {
  sections: HineSectionScore[];
  globalScore: number;
  globalMax: 78;
  itemsScored: number;
  itemsTotal: number;
  itemsMissing: number;
  asymmetryCount: number;
  asymmetricItemIds: string[];
}

/** Optional, non-scored sections of the proforma. */
export interface HineMotorMilestone {
  id: string;
  label: string;
  /** Free-text age achieved or status. */
  observed: string;
  reported: string;
}

export interface HineBehaviour {
  consciousState: number | null; // 1–6
  emotionalState: number | null; // 1–5
  socialOrientation: number | null; // 1–4
}
